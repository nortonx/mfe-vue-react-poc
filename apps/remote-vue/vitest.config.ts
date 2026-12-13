import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// Separate from vite.config.ts so the federation plugin stays out of unit tests.
export default defineConfig({
  plugins: [vue()],
  test: { environment: 'happy-dom' },
})
