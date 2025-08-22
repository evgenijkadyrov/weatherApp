import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  define: {
    'import.meta.env.VITE_GEMINI_API_KEY': JSON.stringify(
      'AIzaSyA-UySkxiQ2xiUAFPupLUokXj7PqrFGmIM',
    ),
    'import.meta.env.VITE_WEATHER_API_KEY': JSON.stringify('60b5ad43512b48a29ad175637252807'),
  },
})
