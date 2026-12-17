import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import process from 'node:process'
import { defineConfig } from 'vite'

const cibleApi = process.env.API_PROXY_TARGET || 'http://localhost:3001'
const proxyApi = {
  '/api': {
    target: cibleApi,
    changeOrigin: true,
  },
}

export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: { proxy: proxyApi },
  preview: { proxy: proxyApi },
})
