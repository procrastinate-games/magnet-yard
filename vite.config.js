import { defineConfig } from 'vite'
import pkg from './package.json' with { type: 'json' }
export default defineConfig({
  base: './',
  server: { port: 3000 },
  define: { __VERSION__: JSON.stringify(process.env.VITE_GAME_VERSION || pkg.version) },
  build: { target: 'es2020', assetsInlineLimit: 100000, chunkSizeWarningLimit: 650 },
})
