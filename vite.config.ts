import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
const API_TARGET = process.env.VITE_PROXY_TARGET || 'https://api.cloopapp.com'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3005,
    host: true,
    allowedHosts: [
      'english.cloopapp.com',
      '.cloopapp.com',
      'localhost',
      '127.0.0.1'
    ],
    open: false,
    // Dev requests stay same-origin (localhost:3005) and are proxied here, so the
    // browser never issues a cross-origin preflight. Without this, the deployed
    // API rejects the preflight (it only allows its own production origins) and
    // every REST call fails with a CORS error.
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
        secure: true,
      },
      '/ws': {
        target: API_TARGET.replace(/^http/i, 'ws'),
        changeOrigin: true,
        secure: true,
        ws: true,
      },
    },
  },
})

