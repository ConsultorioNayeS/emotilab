import { createHash } from 'node:crypto'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { buildServiceWorker } from './src/sw-template.js'
import { OG_IMAGE_BASE64 } from './src/og-image.js'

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
      // Portada para compartir el enlace (WhatsApp/redes): se escribe
      // desde el texto en src/og-image.js; no entra al precache offline.
      this.emitFile({
        type: 'asset',
        fileName: 'og-image.png',
        source: Buffer.from(OG_IMAGE_BASE64, 'base64'),
      })
      const assets = Object.keys(bundle)
        .filter((file) => !file.endsWith('.map') && file !== 'og-image.png')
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
