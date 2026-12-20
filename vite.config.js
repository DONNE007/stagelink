import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: '/stagelink/',
  build: { outDir: 'docs', emptyOutDir: true, chunkSizeWarningLimit: 1500 },
})
