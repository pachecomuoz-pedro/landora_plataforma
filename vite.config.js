import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@components': resolve(__dirname, 'src/components'),
      '@pages': resolve(__dirname, 'src/pages'),
      '@store': resolve(__dirname, 'src/store'),
      '@hooks': resolve(__dirname, 'src/hooks'),
      '@services': resolve(__dirname, 'src/services'),
      '@utils': resolve(__dirname, 'src/utils'),
      '@theme': resolve(__dirname, 'src/theme'),
      '@assets': resolve(__dirname, 'src/assets'),
      '@router': resolve(__dirname, 'src/router'),
      '@api': resolve(__dirname, 'src/api'),
      '@helper': resolve(__dirname, 'src/helper'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
        rollupOptions: {
            output: {
                globals: {
                    leaflet: 'L'
                }
            }
        }
    }
})