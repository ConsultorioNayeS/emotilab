# Cambios v24 — Fase 1: fuera Google, build reparado

Fecha: 2026-12-07

## Problema encontrado

El código fuente v23 ya había eliminado el inicio de sesión con Google,
pero `index.html` era la salida compilada de una versión anterior y
cargaba `assets/index-D27UaBer.js`. Ese bundle antiguo todavía contenía
“Continuar con Google”, así que la app publicada seguía mostrando el
login que fallaba y `npm run build` no podía reconstruir el proyecto.

## Correcciones

- `index.html` vuelve a ser la entrada fuente de Vite y carga
  `/src/main.jsx`. Favicon, manifest e icono Apple usan `%BASE_URL%`.
- Retirados de la raíz los duplicados obsoletos `favicon.svg`,
  `icons.svg` y `manifest.webmanifest`; la única fuente de estáticos
  PWA es `public/`. Los artefactos compilados ya no forman parte del
  árbol fuente y `/assets/` quedó ignorado en Git.
- Regenerados `public/icon-192.png` y `public/icon-512.png` desde la
  identidad del favicon, porque el paquete Repomix no incluía los PNG.
- Caché PWA subida a `emotilab-v24` para que los dispositivos con la
  versión antigua dejen de abrir el bundle con Google tras desplegar.
- Creado `.env.example` (Supabase opcional, cuenta solo por correo) y
  `.gitignore` ahora protege `.env*` excepto el ejemplo.
- Node fijado en 22 (`.nvmrc`, `engines` y GitHub Actions), porque las
  dependencias resueltas ya no son compatibles con Node 20.
- `package-lock.json` incluido para instalaciones reproducibles con
  `npm ci`.
- El workflow de GitHub Pages ahora ejecuta lint antes de compilar y
  pasa los secretos opcionales de Supabase al build. Sin secretos, la
  app se publica en modo local, sin sincronización.
- Lint limpio: 0 errores y 0 avisos. Se separó el contexto sensorial
  del Provider y se eliminaron `setState` dentro de efectos en el
  modal SOS y el temporizador de micro-acción, sin cambiar el flujo.
- Versión del paquete subida a `0.3.0`.

## Verificación

```bash
npm ci
npm run lint   # 0 errores, 0 avisos
npm run build  # termina correctamente
```

- El bundle generado ya no contiene “Continuar con Google”,
  “Conectar con Google” ni `signInWithOAuth`.
- La app entra directo; la cuenta por correo sigue siendo opcional y
  solo aparece si Supabase está configurado.
- `dist/` incluye manifest, service worker e iconos 192/512.

## Pendiente (fases siguientes de la auditoría)

Ayuda urgente más visible, escalas sin valores preseleccionados,
separación de datos por cuenta y verificación de RLS en Supabase antes
de activar sincronización.
