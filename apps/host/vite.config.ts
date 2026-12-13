import { federation } from '@module-federation/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// Build-time remote origins; Vite bakes them into the host bundle.
const remoteVueUrl = process.env.REMOTE_VUE_URL || 'http://localhost:5174'
const remoteReactUrl = process.env.REMOTE_REACT_URL || 'http://localhost:5175'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'host',
      remotes: {
        remoteVue: {
          type: 'module',
          name: 'remoteVue',
          entry: `${remoteVueUrl}/remoteEntry.js`,
        },
        remoteReact: {
          type: 'module',
          name: 'remoteReact',
          entry: `${remoteReactUrl}/remoteEntry.js`,
        },
      },
      shared: { vue: { singleton: true } },
      dts: false,
    }),
  ],
  server: { port: 5173, strictPort: true, origin: 'http://localhost:5173' },
})
