import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { PETCARE_API_PORT = '3001' } = loadEnv(mode, process.cwd(), 'PETCARE_API_')

  return {
    plugins: [react()],
    server: { proxy: { '/api': `http://127.0.0.1:${PETCARE_API_PORT}` } },
  }
})
