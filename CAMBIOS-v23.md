# Cambios v23 — Sin Google + mejoras rápidas

Fecha: 2026-12-03

## 1. Google eliminado, acceso directo

- **Eliminado** `src/components/layout/LoginGateScreen.jsx`
  (botón “Continuar con Google” y `signInWithOAuth({ provider: 'google' })`).
- `src/App.jsx`: ya no hay puerta de login. No hay `guestMode`,
  `authReady` ni detección de regreso de OAuth. Solo queda la Splash
  Screen (2,7 s, con botón “Entrar ahora”).
- La cuenta con correo sigue existiendo, pero es **opcional** y solo
  para sincronizar: `AuthModal` ahora se abre desde TopBar con el
  botón “Sincronizar” y solo aparece si Supabase está configurado.
  Sin llaves, TopBar muestra “Solo en este dispositivo”.
- En la portada, el botón “Conectar con Google” se cambió por la
  insignia “Guardado en este dispositivo”.
- `src/utils/supabaseClient.js`: documentado como opcional, sin Google.
- Búsqueda final: no queda `signInWithOAuth`, `LoginGateScreen` ni
  login de Google en `src/`. Solo queda `fonts.googleapis.com`
  (la tipografía, no es autenticación).

## 2. Bitácora con respaldo

- Nuevo `src/utils/backup.js`: exportar/importar JSON, validar
  respaldos, fusionar sin duplicar, racha del termómetro.
- `PocketJournal`: botones **Exportar respaldo** e **Importar
  respaldo**, con mensajes en pantalla (sin `alert()`).
- La bitácora local es ahora la fuente de verdad: si hay cuenta,
  la nube se fusiona sin borrar lo local (antes, al entrar con
  cuenta, lo local se sustituía).

## 3. Termómetro diario guardado

- `src/App.jsx`: el estado de ánimo se guarda por fecha en
  `localStorage` (`emotilab_moods`), ya no se pierde al recargar.
- Se muestra la **racha** de días consecutivos y los **últimos 7 días**
  en Inicio, y un resumen de racha en la Bitácora.

## 4. PWA instalable y offline

- Nuevos `public/icon-192.png` e `public/icon-512.png` (matraz
  EmotiLab, derivados del `favicon.svg`).
- `public/manifest.webmanifest`: iconos PNG 192/512 + maskable.
- Nuevo `public/sw.js` (caché `emotilab-v23`): app shell + recursos
  visitados, navegación con respaldo offline.
- `src/main.jsx`: registra el service worker solo en producción.
- `index.html`: `apple-touch-icon` apunta al PNG 192.

## 5. Limpieza

- `PocketJournal`: eliminado el `alert()` del resumen. Si el
  portapapeles falla, el texto se muestra en pantalla para copiarlo.
- “Limpiar” ahora pide confirmación (dos toques).
- `README.md` nuevo, propio de EmotiLab (antes era el de Vite).
- Nuevos `.env.example` y `DESPLIEGUE.md` (por qué fallaba Google
  y cómo publicar con o sin Supabase).
- `package.json`: versión `0.2.0` y script `npm run lint`.

## Cómo probarlo

```bash
cd emotilab
npm install
npm run build   # debe terminar sin errores
npm run dev     # abre http://localhost:5173
```

- Entra directo, sin login.
- Elige un estado en el termómetro, recarga: sigue ahí.
- Haz una pausa SOS, ve a Bitácora, exporta el respaldo e
  impórtalo: no se duplica.
- Publica con `npm run deploy` y prueba offline tras la primera visita.
