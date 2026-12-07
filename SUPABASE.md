# Supabase en EmotiLab (opcional)

EmotiLab funciona sin cuenta y sin Google. Supabase solo sirve para
sincronizar bitácora y termómetro entre dispositivos con correo y
contraseña. No actives la sincronización hasta completar esta guía y
probar con dos cuentas.

## 1. Crear el esquema seguro

1. En Supabase Dashboard → **SQL Editor**, ejecuta completo
   [`supabase/schema.sql`](supabase/schema.sql).
2. Verifica en **Table Editor** que existan `sos_logs`, `user_moods` y
   `user_preferences`, todas con RLS activado.
3. Si `sos_logs` ya existía con `id` numérico, haz respaldo y migra ese
   `id` a `uuid` antes de sincronizar.

La clave `anon` es pública por diseño y viaja en el navegador. La
protección real son las políticas RLS: cada cuenta solo accede a filas
con su propio `user_id`. **Nunca** pongas la clave `service_role` en la
app, en GitHub Pages ni en variables `VITE_*`.

## 2. Configurar Auth por correo

En **Authentication → URL Configuration**:

- Site URL: `https://consultorionayes.github.io/emotilab/`
- Redirect URLs: la misma URL y, para desarrollo,
  `http://localhost:5173/emotilab/`.

En **Authentication → Providers → Email**:

- Activa correo/contraseña.
- Decide si exiges confirmación de correo. La app ya maneja ambos casos,
  reenvío de confirmación y recuperación de contraseña.
- No actives Google: el producto entra directo y la cuenta es opcional.

## 3. Variables

Local (`.env.local`, nunca se sube a Git):

```bash
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU-LLAVE-ANONIMA
```

GitHub Pages: crea los secretos `VITE_SUPABASE_URL` y
`VITE_SUPABASE_ANON_KEY` en **Settings → Secrets and variables →
Actions**. El workflow ya los pasa al build. Sin secretos, el sitio se
publica en modo local.

## 4. Prueba obligatoria con dos cuentas

1. Crea la cuenta A, registra una pausa y un termómetro.
2. Cierra sesión: la bitácora de A **no** debe verse como invitado.
3. Crea la cuenta B: no debe ver datos de A.
4. Vuelve a A en otro navegador/dispositivo: debe descargar su bitácora
   y termómetro.
5. Borra una pausa en A y sincroniza: no debe reaparecer.
6. Prueba borrar datos sincronizados y eliminar una cuenta de prueba.
7. Guarda el contacto de confianza sin marcar la casilla: no debe
   aparecer en `user_preferences`. Márcala y guarda: ahora sí.

Si algo falla, la app muestra error de sincronización y conserva los
datos en el dispositivo; no afirmes a estudiantes que sincroniza hasta
que esta prueba pase completa.
