import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/Happy-Birthday-To-You/', 
  plugins: [react()],
  server: {
    host: true,
    port: 42703,
  },
})
