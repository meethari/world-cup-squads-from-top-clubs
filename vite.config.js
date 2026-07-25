import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Vitest bundles its own Vite, which transforms JSX with esbuild rather than
  // the Oxc pipeline @vitejs/plugin-react configures.
  esbuild: { jsx: 'automatic' },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{js,jsx}', 'scripts/**/*.js'],
      exclude: ['src/main.jsx', 'src/test/**'],
    },
  },
})
