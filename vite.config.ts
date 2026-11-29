import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from https://<user>.github.io/NoBroker-Design-Task/
export default defineConfig({
  base: '/NoBroker-Design-Task/',
  plugins: [react()],
})
