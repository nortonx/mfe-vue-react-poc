import { federation } from '@module-federation/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'remoteReact',
      filename: 'remoteEntry.js',
      exposes: { './mount': './src/mount.tsx' },
      shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
      dts: false,
    }),
  ],
  server: { port: 5175, strictPort: true, origin: 'http://localhost:5175' },
})
