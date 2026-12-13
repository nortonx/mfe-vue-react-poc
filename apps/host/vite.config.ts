import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'host',
      remotes: {
        remoteVue: {
          type: 'module',
          name: 'remoteVue',
          entry: 'http://localhost:5174/remoteEntry.js',
        },
        remoteReact: {
          type: 'module',
          name: 'remoteReact',
          entry: 'http://localhost:5175/remoteEntry.js',
        },
      },
      shared: { vue: { singleton: true } },
      dts: false,
    }),
  ],
  server: { port: 5173, strictPort: true, origin: 'http://localhost:5173' },
})
