import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'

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
