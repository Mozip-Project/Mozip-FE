import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), svgr({ include: '**/src/assets/icons/*.svg' })],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    passWithNoTests: true,
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
})
