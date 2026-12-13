import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// Separate from vite.config.ts so the federation plugin stays out of unit tests.
export default defineConfig({
  plugins: [vue()],
  test: { environment: 'happy-dom' },
})
