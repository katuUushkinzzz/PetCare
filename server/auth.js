import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(scrypt)
const scryptOptions = { N: 2 ** 17, r: 8, p: 1, maxmem: 160 * 1024 ** 2 }
const cookieName = 'petcare_session'
const cookieFlags = 'Path=/; HttpOnly; SameSite=Strict' +
  (process.env.NODE_ENV === 'production' ? '; Secure' : '')
const userFields = 'id, first_name AS "firstName", email, role'
const routes = new Map([
  ['/api/auth/register', 'POST'],
  ['/api/auth/login', 'POST'],
  ['/api/auth/logout', 'POST'],
  ['/api/auth/session', 'GET'],
])

function tokenHash(token) {
  return createHash('sha256').update(token).digest('hex')
}

function getToken(request) {
  const cookies = request.headers.cookie?.split(';') ?? []
  return cookies.map(cookie => cookie.trim()).find(cookie => cookie.startsWith(cookieName + '='))?.slice(cookieName.length + 1)
}

export async function readJson(request) {
  let length = 0
  const chunks = []
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    length += chunk.length
    if (length > 4096) {
      request.resume()
      return null
    }
    chunks.push(chunk)
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) }
  catch { return null }
}

function getSessionHash(request) {
  const token = getToken(request)
  return /^[\w-]{43}$/.test(token ?? '') ? tokenHash(token) : null
}

export async function findSessionUser(pool, request) {
  const hash = getSessionHash(request)
  if (!hash) return null

  const { rows: [user] } = await pool.query(
    `SELECT u.id, u.first_name AS "firstName", u.last_name AS "lastName",
            u.email, u.phone, u.city, u.role
     FROM public.auth_sessions AS s JOIN public.users AS u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now() AND u.is_active`, [hash],
  )
  return user ?? null
}

async function passwordHash(password) {
  const salt = randomBytes(16)
  const hash = await derive(password, salt, 64, scryptOptions)
  return `scrypt-v1:${salt.toString('hex')}:${hash.toString('hex')}`
}

async function verifyPassword(password, storedHash) {
  const match = /^scrypt-v1:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(storedHash ?? '')
  const salt = match ? Buffer.from(match[1], 'hex') : Buffer.alloc(16)
  const hash = await derive(password, salt, 64, scryptOptions)
  return Boolean(match && timingSafeEqual(hash, Buffer.from(match[2], 'hex')))
}

function sessionDetails(remember) {
  const token = randomBytes(32).toString('base64url')
  const seconds = remember ? 30 * 24 * 60 * 60 : 24 * 60 * 60
  return {
    hash: tokenHash(token),
    expires: new Date(Date.now() + seconds * 1000),
    cookie: `${cookieName}=${token}; ${cookieFlags}${remember ? `; Max-Age=${seconds}` : ''}`,
  }
}

export function createAuthHandler(pool) {
  let windowStart = 0
  let attempts = 0
  let pending = 0

  return async function handleAuth(path, request, response, send) {
    response.setHeader('Cache-Control', 'no-store')
    const method = routes.get(path)
    if (!method) return send(404, { error: 'Страница не найдена' })
    if (request.method !== method) {
      response.setHeader('Allow', method)
      return send(405, { error: 'Метод не поддерживается' })
    }
    if (method === 'POST' && request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
      return send(415, { error: 'Ожидается запрос в формате JSON' })
    }

    try {
      if (path === '/api/auth/session') {
        return send(200, { user: await findSessionUser(pool, request) })
      }

      if (path === '/api/auth/logout') {
        const hash = getSessionHash(request)
        if (hash) await pool.query('DELETE FROM public.auth_sessions WHERE token_hash = $1', [hash])
        response.setHeader('Set-Cookie', `${cookieName}=; ${cookieFlags}; Max-Age=0`)
        return send(200, { user: null })
      }

      const data = await readJson(request)
      const email = typeof data?.email === 'string' ? data.email.trim().toLowerCase() : ''
      const password = typeof data?.password === 'string' ? data.password : ''
      const registering = path === '/api/auth/register'
      const firstName = typeof data?.firstName === 'string' ? data.firstName.trim() : ''
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        return send(400, { error: 'Введите корректную электронную почту' })
      }
      if (!password || password.length > 128 || (registering && password.length < 8)) {
        return send(400, { error: 'Пароль должен содержать от 8 до 128 символов' })
      }
      if (registering && (!firstName || firstName.length > 100)) {
        return send(400, { error: 'Введите имя длиной до 100 символов' })
      }

      const now = Date.now()
      if (now - windowStart >= 60_000) {
        windowStart = now
        attempts = 0
      }
      if (attempts >= 20 || pending >= 2) {
        return send(429, { error: 'Слишком много попыток. Попробуйте через минуту' })
      }
      attempts++
      pending++
      try {
        const session = sessionDetails(!registering && data.remember === true)
        let user
        if (registering) {
          const storedHash = await passwordHash(password)
          const result = await pool.query(
            `WITH new_user AS (
               INSERT INTO public.users (first_name, email, password_hash) VALUES ($1, $2, $3)
               ON CONFLICT (lower(trim(email))) DO NOTHING RETURNING ${userFields}
             ), new_session AS (
               INSERT INTO public.auth_sessions (token_hash, user_id, expires_at)
               SELECT $4, id, $5 FROM new_user RETURNING user_id
             )
             SELECT new_user.* FROM new_user JOIN new_session ON new_user.id = new_session.user_id`,
            [firstName, email, storedHash, session.hash, session.expires],
          )
          user = result.rows[0]
          if (!user) return send(409, { error: 'Аккаунт с такой почтой уже есть' })
        } else {
          const { rows: [account] } = await pool.query(
            `SELECT ${userFields}, password_hash, is_active FROM public.users WHERE lower(trim(email)) = $1`,
            [email],
          )
          if (!await verifyPassword(password, account?.password_hash) || !account.is_active) {
            return send(401, { error: 'Неверная почта или пароль' })
          }
          user = { id: account.id, firstName: account.firstName, email: account.email, role: account.role }
          await pool.query(
            'INSERT INTO public.auth_sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
            [session.hash, user.id, session.expires],
          )
        }
        response.setHeader('Set-Cookie', session.cookie)
        return send(registering ? 201 : 200, { user })
      } finally {
        pending--
      }
    } catch (error) {
      console.error('Auth error:', error.code ?? error.name)
      return send(500, { error: 'Не удалось подключиться к аккаунту. Попробуйте ещё раз' })
    }
  }
}
