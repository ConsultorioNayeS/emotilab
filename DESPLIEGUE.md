# Despliegue de EmotiLab en GitHub Pages

## Publicar (método 1: desde tu computadora)

```bash
npm install
npm run build
npm run deploy
```

`npm run deploy` publica el contenido de `dist/` en la rama `gh-pages`.
La URL es `https://consultorionayes.github.io/emotilab/`.

Antes del primer deploy, sube el código a GitHub (ver abajo) y en el
repo ve a Settings → Pages → "Build and deployment > Source" y elige
"Deploy from a branch", rama `gh-pages`, carpeta `/ (root)`.

## Publicar (método 2: automático al hacer push)

El proyecto ya trae `.github/workflows/deploy.yml`. Con este método
no necesitas correr `npm run deploy` cada vez:

1. Sube el código a GitHub.
2. En el repo: Settings → Pages → "Build and deployment > Source"
   y elige **GitHub Actions**.
3. Haz push a `main`: GitHub compila y publica solo. Puedes ver el
   avance en la pestaña Actions del repo.

Elige un solo método: o `gh-pages` (método 1) o GitHub Actions
(método 2), no los dos a la vez.

## Subir el código a GitHub por primera vez

Desde la carpeta del proyecto:

```bash
git init
git add .
git commit -m "EmotiLab v23 sin Google"
git branch -M main
git remote add origin https://github.com/consultorionayes/emotilab.git
git push -u origin main
```

Si el repo ya existe y te pide usuario/contraseña, usa un Personal
Access Token como contraseña (GitHub ya no acepta la contraseña
normal para push por HTTPS).

Para actualizar después, solo:

```bash
git add .
git commit -m "Describe tu cambio"
git push
# + npm run deploy, solo si usas el método 1
```

## Por qué fallaba Google (y por qué ya no importa)

El acceso con Google necesitaba que coincidieran tres cosas:

1. Proveedor Google activado en Supabase Auth, con Client ID/Secret
   de Google Cloud.
2. En Google Cloud, la URL de retorno autorizada:
   `https://TU-PROYECTO.supabase.co/auth/v1/callback`.
3. En Supabase, Site URL y Redirect URLs con la URL publicada.
4. Las llaves `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`
   incrustadas **al compilar** (`npm run build`).

Si fallaba una sola, `LoginGateScreen` bloqueaba toda la app.

En la v23 se eliminó ese bloqueo: la app entra directo y guarda
todo en el dispositivo. No hay que configurar nada de Google.

## Supabase opcional (solo sincronización por correo)

Si algún día quieres sincronizar entre dispositivos:

1. En el repositorio de GitHub: Settings → Secrets and variables →
   Actions → New repository secret, crea:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
2. En el workflow / comando de build, pásalas como variables de
   entorno antes de `npm run build`. Con `gh-pages` desde tu
   computadora basta con tenerlas en `.env.local` al compilar.
3. En Supabase Auth → Providers, deja **solo Email** activado.
   No actives Google.

Sin esos secretos, el build funciona igual y la app sigue local.

## Probar la PWA / offline

1. Publica y abre la app una vez con internet.
2. Activa modo avión y recarga: debe abrir (service worker
   `emotilab-v23`).
3. En Chrome → Instalar app, o en el móvil → Añadir a pantalla
   de inicio. Los iconos son `public/icon-192.png` e
   `icon-512.png`.

Si tras un despliegue ves la versión vieja, es caché del service
worker: cierra la pestaña y vuelve a abrir, o sube la versión en
`public/sw.js` (`CACHE_NAME`).
