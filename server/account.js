import { findSessionUser, readJson } from './auth.js'
import { isValidEmail, normalizePhone } from '../src/contactValidation.js'

const profileFields = `
  first_name AS "firstName", COALESCE(last_name, '') AS "lastName",
  email, COALESCE(phone, '') AS phone, COALESCE(city, '') AS city
`

const petFields = `
  p.id, p.name, t.name AS species,
  COALESCE(trim_scale(p.reported_age_years)::text,
           EXTRACT(YEAR FROM age(p.birth_date))::text, '') AS age
`

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

export function createAccountHandler(pool) {
  return async function handleAccount(path, request, response, send) {
    response.setHeader('Cache-Control', 'no-store')
    const petMatch = /^\/api\/account\/pets\/([1-9]\d{0,18})$/.exec(path)
    const methods = petMatch ? ['PUT', 'DELETE']
      : path === '/api/account/pets' ? ['POST']
        : path === '/api/account' ? ['GET', 'PUT'] : []
    if (!methods.length) return send(404, { error: 'Страница не найдена' })
    if (!methods.includes(request.method)) {
      response.setHeader('Allow', methods.join(', '))
      return send(405, { error: 'Метод не поддерживается' })
    }
    if (request.method !== 'GET' && request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
      return send(415, { error: 'Ожидается запрос в формате JSON' })
    }

    try {
      const user = await findSessionUser(pool, request)
      if (!user) return send(401, { error: 'Войдите в личный кабинет снова' })

      if (request.method === 'GET') {
        const profile = await pool.query(`SELECT ${profileFields} FROM public.users WHERE id = $1`, [user.id])
        const pets = await pool.query(
          `SELECT ${petFields} FROM public.pets AS p
           JOIN public.pet_types AS t ON t.id = p.pet_type_id
           WHERE p.user_id = $1 ORDER BY p.id`, [user.id],
        )
        return send(200, { profile: profile.rows[0], pets: pets.rows })
      }

      const petId = petMatch?.[1]
      if (petId && BigInt(petId) > 9223372036854775807n) {
        return send(404, { error: 'Питомец не найден' })
      }
      if (request.method === 'DELETE') {
        const result = await pool.query(
          'DELETE FROM public.pets WHERE id = $1 AND user_id = $2', [petId, user.id],
        )
        return result.rowCount
          ? send(200, { id: petId })
          : send(404, { error: 'Питомец не найден' })
      }

      const data = await readJson(request)
      if (path === '/api/account') {
        const firstName = text(data?.firstName)
        const lastName = text(data?.lastName)
        const email = text(data?.email).toLowerCase()
        const enteredPhone = text(data?.phone)
        const phone = normalizePhone(enteredPhone)
        const city = text(data?.city)
        if (!firstName || firstName.length > 100 || lastName.length > 100 || city.length > 100) {
          return send(400, { error: 'Проверьте имя и длину полей профиля' })
        }
        if (!isValidEmail(email)) {
          return send(400, { error: 'Введите корректную электронную почту' })
        }
        if (enteredPhone && !phone) return send(400, { error: 'Проверьте номер телефона' })
        const { rows: [profile] } = await pool.query(
          `UPDATE public.users SET first_name = $2, last_name = $3, email = $4, phone = $5, city = $6
           WHERE id = $1 RETURNING ${profileFields}`,
          [user.id, firstName, lastName || null, email, phone || null, city || null],
        )
        return send(200, { profile })
      }

      const name = text(data?.name)
      const species = text(data?.species)
      const age = text(data?.age).replace(',', '.')
      if (!name || name.length > 100 || !species || species.length > 100) {
        return send(400, { error: 'Укажите кличку и вид питомца' })
      }
      if (age && (!/^\d{1,3}(?:\.\d{1,2})?$/.test(age) || Number(age) > 150)) {
        return send(400, { error: 'Укажите возраст от 0 до 150 лет, например 2,5' })
      }

      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        if (petId) {
          const pet = await client.query(
            'SELECT id FROM public.pets WHERE id = $1 AND user_id = $2 FOR UPDATE', [petId, user.id],
          )
          if (!pet.rowCount) {
            await client.query('ROLLBACK')
            return send(404, { error: 'Питомец не найден' })
          }
        }
        await client.query('INSERT INTO public.pet_types (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [species])
        const values = [user.id, species, name, age || null]
        const { rows: [pet] } = petId
          ? await client.query(
            `UPDATE public.pets
             SET pet_type_id = (SELECT id FROM public.pet_types WHERE name = $2),
                 name = $3, reported_age_years = $4
             WHERE user_id = $1 AND id = $5 RETURNING id`, [...values, petId],
          )
          : await client.query(
            `INSERT INTO public.pets (user_id, pet_type_id, name, reported_age_years)
             VALUES ($1, (SELECT id FROM public.pet_types WHERE name = $2), $3, $4) RETURNING id`, values,
          )
        const { rows: [updated] } = await client.query(
          `SELECT ${petFields} FROM public.pets AS p
           JOIN public.pet_types AS t ON t.id = p.pet_type_id WHERE p.id = $1`, [pet.id],
        )
        await client.query('COMMIT')
        return send(petId ? 200 : 201, { pet: updated })
      } catch (error) {
        await client.query('ROLLBACK')
        throw error
      } finally {
        client.release()
      }
    } catch (error) {
      if (error.code === '23505' && error.constraint === 'users_email_unique') {
        return send(409, { error: 'Аккаунт с такой почтой уже есть' })
      }
      console.error('Account error:', error.code ?? error.name)
      return send(500, { error: 'Не удалось сохранить или загрузить данные аккаунта' })
    }
  }
}
