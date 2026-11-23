import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// In dev, the React app talks to the Spring Boot server through this proxy (no CORS needed).
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
      '/uploads': 'http://localhost:8080',
    },
  },
})
