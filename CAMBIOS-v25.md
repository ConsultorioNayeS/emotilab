# Cambios v25 — Fases 2 a 5 de la auditoría

Fecha: 2026-12-07 · Versión del paquete: 0.4.0

## Fase 2 · Seguridad emocional y medición honesta

- Ayuda urgente visible en splash, barra superior, inicio, SOS y pie;
  Línea de la Vida y 911 primero en Red de Apoyo.
- Splash sin bloquear SOS/ayuda y más breve en visitas repetidas.
- Escalas antes/después sin preselección (ya no 7→4); no se guarda sin
  elegir y el modo demo no contamina bitácora ni estadísticas.
- Guardar antes de abrir apoyo; aviso temprano si la ansiedad es 9-10.
- Lenguaje condicional y neutral; reencuadre con “podría ser real”,
  “no lo sé” y “necesito ayuda”; respiración con pausa/sin retenciones;
  anclaje con pasos saltables; micro-acción con hora límite real y
  opción sin temporizador; escenarios sin “regulación óptima” ni puntajes.

## Fase 3 · Privacidad y datos

- Datos locales separados por identidad (invitado y cada cuenta);
  migración única de claves antiguas al espacio invitado y pregunta
  antes de mover datos sin cuenta a una cuenta.
- Validación de persistencia con copia de recuperación, errores de
  guardado visibles, fecha completa, orden cronológico, medianoche y
  sincronización entre pestañas.
- Respaldo v2 estricto con límite de tamaño, deduplicación, conflictos
  de termómetro conservando el registro actual y sin contacto/contraseña.
- Borrado separado: bitácora, dispositivo, datos sincronizados y cuenta.
- Aviso de privacidad dentro de la app.

## Fase 4 · Supabase seguro y observable

- `supabase/schema.sql`: tablas `sos_logs`, `user_moods`,
  `user_preferences`, restricciones, índices, RLS por cuenta, sin acceso
  anónimo y función `delete_my_account`.
- `SUPABASE.md`: configuración Auth por correo, secretos y prueba
  obligatoria con dos cuentas antes de activar sincronización.
- Auth completa: registro con consentimiento, confirmación y reenvío,
  recuperación y nueva contraseña, errores en español, mostrar contraseña.
- Sincronización de bitácora + termómetro con estado visible, reintento,
  tombstones de borrado y contacto en nube solo con autorización expresa.
  La interfaz ya no afirma éxito si Supabase devuelve error.

## Fase 5 · Accesibilidad, PWA y rendimiento

- Modales accesibles (diálogo, foco, trampa, Escape, retorno, scroll),
  `aria-pressed`/`aria-current`, etiquetas asociadas, objetivos de 44px,
  foco visible y contraste reforzado.
- Sonido, vibración y movimiento por separado; respeta
  `prefers-reduced-motion`; SOS sin pulso infinito ni vibración de alerta.
- Fuentes autoalojadas (sin Google Fonts), CSP y `referrer` restrictivos.
- Service worker generado con precache real y caché por contenido;
  aviso de actualización; limpieza solo de cachés propias.
- Carga diferida de modales, escenarios, bitácora y SDK de Supabase;
  ErrorBoundary con ruta urgente; archivos muertos retirados.
- Pruebas automatizadas (`npm test`) de datos, respaldo y grafo de
  escenarios; CI ejecuta lint + pruebas antes de compilar.

## Verificación

```bash
npm ci
npm run lint   # 0 errores, 0 avisos
npm test       # 9 pruebas
npm run build  # correcto, con dist/sw.js y precache
```

Pendiente fuera del código: subir al repositorio real, desplegar y, si
se quiere sincronización, ejecutar el SQL y la prueba de dos cuentas en
el proyecto Supabase real.
