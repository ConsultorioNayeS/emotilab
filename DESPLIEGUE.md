# Despliegue de EmotiLab en GitHub Pages

URL publicada: `https://consultorionayes.github.io/emotilab/`

Elige **un solo método**: GitHub Actions (recomendado) o `gh-pages`
desde tu computadora. No uses ambos a la vez.

## Método recomendado: GitHub Actions

1. Copia el contenido de esta carpeta sobre tu repositorio (sin
   `node_modules/` ni `dist/`).
2. En GitHub: **Settings → Pages → Build and deployment → Source**:
   elige **GitHub Actions**.
3. Haz commit y push a `main`. El workflow `.github/workflows/deploy.yml`
   ejecuta `npm ci`, lint, pruebas y build, y publica `dist/`.
4. Revisa la pestaña **Actions** hasta que el despliegue termine en verde.
5. Abre la URL, entra directo (sin Google) y prueba SOS, Ayuda urgente
   y Bitácora. Si ves una versión anterior, acepta el aviso de
   actualización o recarga una vez: la caché nueva se genera por
   contenido en cada build.

```bash
git add .
git commit -m "EmotiLab v25: todas las fases de la auditoría"
git push
```

## Método alternativo: desde tu computadora

```bash
npm ci
npm run lint
npm test
npm run build
npm run deploy
```

`npm run deploy` publica `dist/` en la rama `gh-pages`. En ese caso,
Pages debe estar en **Deploy from a branch → `gh-pages` → / (root)**.

## Supabase opcional (solo sincronización por correo)

Sin Supabase, la app funciona completa en el dispositivo. Para activar
sincronización sigue [`SUPABASE.md`](SUPABASE.md) completa: ejecutar
`supabase/schema.sql`, configurar Auth por correo, crear los secretos
`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en GitHub Actions y
probar con dos cuentas antes de anunciarlo. No actives Google y nunca
uses la clave `service_role` en la app.

## Probar PWA / offline

1. Publica y abre la app una vez con internet.
2. Activa modo avión y recarga: debe abrir con ejercicios, bitácora y
   red de apoyo (los enlaces de WhatsApp/teléfono necesitan red o señal).
3. Instala desde Chrome o “Añadir a pantalla de inicio”.
