# EmotiLab — Regulación Emocional Universitaria

Herramienta psicoeducativa para estudiantes: calma inmediata ante la
ansiedad (SOS), entrenamiento preventivo con viñetas universitarias y
bitácora visual de progreso.

Creado por **Psic. Nayely M. Stamatio Contreras**.

> No sustituye acompañamiento profesional. En crisis, usa la Red de
> Apoyo dentro de la app.

## Qué hace

- **Auxilio SOS**: Respiración Box, Anclaje 5-4-3-2-1, Sin Catastrofismo
  y Micro-Acción de 2 min, con medición antes/después.
- **Viñetas Preventivas**: 5 escenarios universitarios (equipo,
  exposiciones, notas bajas, tesis).
- **Bitácora de Bolsillo**: pausas SOS, alivio promedio, termómetro
  diario con racha y últimos 7 días.
- **Red de Apoyo**: contacto de confianza por WhatsApp y agendar
  terapia con la psicóloga.
- **Modo Demo**: acelera los ejercicios a 5-8 segundos para exponer
  en clase.

## Acceso: sin Google, sin bloqueo

Desde la v23 la app **entra directo**. No hay pantalla de login
obligatoria ni inicio con Google.

Todo se guarda por defecto **en este dispositivo** (`localStorage`):
bitácora (`emotilab_logs`), termómetro (`emotilab_moods`) y contacto
de confianza (`emotilab_trusted_contact`).

La cuenta con correo es **opcional** y solo sirve para sincronizar
entre dispositivos cuando Supabase está configurado (ver abajo).
Si Supabase no está configurado, el botón de sincronizar ni siquiera
aparece.

### Respaldo

En **Bitácora → Exportar respaldo** se descarga un JSON
(`emotilab-respaldo-AAAA-MM-DD.json`) con la bitácora y el
termómetro. En **Importar respaldo** se restaura sin duplicar
pausas. Haz un respaldo antes de borrar caché o cambiar de móvil.

## Desarrollo

```bash
npm install
npm run dev
```

## Build y despliegue (GitHub Pages)

```bash
npm run build
npm run deploy
```

La app se publica en `https://consultorionayes.github.io/emotilab/`
(`base: '/emotilab/'` en `vite.config.js`).

### Supabase (opcional)

Copia `.env.example` a `.env.local` y pon tus llaves:

```bash
cp .env.example .env.local
```

```env
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU-LLAVE-ANONIMA
```

- Las variables de Vite se incrustan **al compilar**: en GitHub Pages
  hay que ponerlas como secretos del repositorio y pasarlas al build
  (ver `DESPLIEGUE.md`); un `.env.local` local nunca se publica.
- No se necesita ningún proveedor de Google en Supabase.
- Sin estas llaves la app funciona igual, solo en local.

## PWA

La app es instalable: tiene `manifest.webmanifest`, iconos PNG
192/512 y un service worker (`public/sw.js`, caché `emotilab-v23`)
que permite abrirla sin conexión después de la primera visita.
Al cambiar la versión del caché, la vieja se borra sola.

## Scripts

| Comando | Para qué |
| --- | --- |
| `npm run dev` | Desarrollo local |
| `npm run build` | Build de producción |
| `npm run deploy` | Publicar `dist/` en GitHub Pages |
| `npm run lint` | Revisión con Oxlint |

## Estructura

- `src/App.jsx` — entrada directa, termómetro persistente, bitácora local.
- `src/components/sos/` — ejercicios SOS y triaje.
- `src/components/scenarios/` — simulador de viñetas.
- `src/components/journal/PocketJournal.jsx` — bitácora, respaldo y racha.
- `src/components/layout/` — TopBar, Splash, AuthModal (correo opcional), SupportModal.
- `src/utils/backup.js` — exportar/importar, racha del termómetro.
- `src/utils/supabaseClient.js` — cliente opcional de Supabase.
