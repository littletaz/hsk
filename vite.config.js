import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // Relative, so the build works under the /hsk/ path of GitHub Pages.
  base: './',
  plugins: [vue()],
})
