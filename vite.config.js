import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Allow external connections
    allowedHosts: [
      'safeguard-undercoat-lid.ngrok-free.dev',
      '08eb3c174ae8.ngrok-free.app',
      '.ngrok-free.app', // Allow all ngrok free subdomains
      '.ngrok-free.dev', // Allow all ngrok free dev subdomains
      '.ngrok.io', // Allow all ngrok.io subdomains
      'localhost',
      '127.0.0.1',
    ],
    // Alternatively, you can use a function to dynamically allow hosts
    // allowedHosts: (host) => {
    //   return host.includes('ngrok') || host === 'localhost' || host === '127.0.0.1';
    // },
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
