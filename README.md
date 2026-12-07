# EmotiLab — Regulación Emocional Universitaria

Herramienta psicoeducativa para estudiantes: pausas guiadas ante la
ansiedad académica (SOS), entrenamiento preventivo con viñetas
universitarias, bitácora visual y red de apoyo.

Creado por **Psic. Nayely M. Stamatio Contreras**.

> No sustituye acompañamiento profesional ni atención de urgencia.
> El botón **Ayuda urgente** lleva directo a la Línea de la Vida
> (800 911 2000, México) y a la red de apoyo.

## Qué hace

- **Auxilio SOS**: respiración guiada (con pausa y opción sin
  retenciones), anclaje 5-4-3-2-1 con pasos saltables, revisión de
  pensamientos sin invalidarlos y micro-acción con o sin temporizador.
  La ansiedad se registra antes/después **sin valores preseleccionados**.
- **Viñetas Preventivas**: 5 escenarios universitarios sin respuesta
  perfecta; el progreso se guarda en el dispositivo.
- **Bitácora de Bolsillo**: pausas con fecha completa, cambio registrado
  por la persona, termómetro diario y últimos 7 días, sin gamificar el
  malestar.
- **Red de Apoyo**: urgencia primero, contacto de confianza con mensajes
  listos para WhatsApp y terapia separada de la emergencia.
- **Modo Demo**: acelera ejercicios para exponer en clase; las demos no
  se guardan ni cuentan en estadísticas.
- **Accesibilidad**: modales con foco/Escape, estados anunciados,
  objetivos táctiles de 44px y sonido/vibración/movimiento por separado.

## Acceso: sin Google, sin bloqueo

La app **entra directo**. No hay login obligatorio ni inicio con Google.

Los datos locales están **separados por identidad**: el espacio invitado
y cada cuenta tienen claves distintas, así cerrar sesión no deja visible
la bitácora de otra persona en un dispositivo compartido. Si hay datos
sin cuenta y luego inicias sesión, la app pregunta antes de mezclarlos.

La cuenta con correo es **opcional** y solo sincroniza bitácora y
termómetro cuando Supabase está configurado y probado (ver
[`SUPABASE.md`](SUPABASE.md)). El contacto de confianza solo se sube si
la persona marca expresamente la casilla.

### Respaldo y borrado

En **Bitácora** puedes exportar/importar un respaldo JSON validado
(formato v2: bitácora, termómetro, escenarios y preferencias; sin
contacto de confianza ni contraseña). El archivo contiene historial
emocional legible: guárdalo en un lugar privado.

También puedes borrar solo la bitácora, todos los datos de este
dispositivo y, con cuenta, los datos sincronizados o la cuenta completa.

## Desarrollo

Requiere Node 22 o superior (ver `.nvmrc`).

```bash
npm ci
npm run dev
npm run lint
npm test
npm run build
```

## Build y despliegue (GitHub Pages)

La app se publica en `https://consultorionayes.github.io/emotilab/`
(`base: '/emotilab/'`). El workflow de GitHub Actions instala con
`npm ci`, ejecuta lint y pruebas, compila y publica. Ver
[`DESPLIEGUE.md`](DESPLIEGUE.md).

## PWA

Instalable y offline tras la primera visita: el build genera
`dist/sw.js` con precache real de JS, CSS, fuentes autoalojadas e
iconos, con nombre de caché por contenido. Cuando hay versión nueva,
la app avisa y la persona decide cuándo actualizar. Sin fuentes ni
rastreadores de Google.

## Estructura

- `src/App.jsx` — entrada directa, identidad, sincronización y navegación.
- `src/components/sos/` — triaje y ejercicios SOS.
- `src/components/scenarios/` — viñetas preventivas.
- `src/components/journal/PocketJournal.jsx` — bitácora, respaldo y borrado.
- `src/components/layout/` — TopBar, Splash, Auth, Support y Privacy.
- `src/utils/storage.js` — persistencia validada por identidad.
- `src/utils/backup.js` — respaldo v2 validado.
- `src/utils/sync.js` — sincronización observable con Supabase.
- `supabase/schema.sql` — esquema, RLS y borrado de cuenta.
