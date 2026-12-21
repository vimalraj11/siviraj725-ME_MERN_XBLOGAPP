import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Crio tests expect the app on port 3000.
export default defineConfig({
  plugins: [react()],
  server: { port: 3000, strictPort: true },
  preview: { port: 3000 },
})
