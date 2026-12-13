import { federation } from '@module-federation/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'remoteVue',
      filename: 'remoteEntry.js',
      exposes: { './ProductCard': './src/components/ProductCard.vue' },
      shared: { vue: { singleton: true } },
      dts: false,
    }),
  ],
  server: { port: 5174, strictPort: true, origin: 'http://localhost:5174' },
})
