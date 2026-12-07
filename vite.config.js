import { createHash } from 'node:crypto'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { buildServiceWorker } from './src/sw-template.js'

const PUBLIC_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './icon-192.png',
  './icon-512.png',
]

// Precache real: todos los assets del build + archivos públicos.
// El nombre de caché cambia con el contenido, así una versión nueva
// nunca se mezcla con la anterior (incluido el bundle viejo con Google).
function emotilabPwa() {
  return {
    name: 'emotilab-pwa',
    apply: 'build',
    generateBundle(_options, bundle) {
      const assets = Object.keys(bundle)
        .filter((file) => !file.endsWith('.map'))
        .map((file) => `./${file}`)
      const precache = [...new Set([...PUBLIC_FILES, ...assets])].sort()
      const hash = createHash('sha256').update(precache.join('\n')).digest('hex').slice(0, 10)
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: buildServiceWorker({ cacheName: `emotilab-${hash}`, precache }),
      })
    },
  }
}

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/emotilab/' : '/',
  plugins: [react(), tailwindcss(), emotilabPwa()],
}))
