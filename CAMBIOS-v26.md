# EmotiLab v26 — Paquete «primero + rápidas» (0.5.0)

Implementación local del paquete completo «primero + rápidas» del sondeo de
apps de salud mental. **No se subió nada a GitHub**: esta versión es para
probarla en la computadora antes de decidir el despliegue.

## Lo nuevo (pestaña «Mi espacio» + accesos desde Inicio y SOS)

1. **Check-in de 20 segundos**: energía × agrado (1–5), 1–2 palabras de una
   lista de 32 en español mexicano, sensación corporal opcional y contexto
   (dormí mal, examen, café, conflicto, ejercicio, menstruación opcional…).
   Sin preselección, todo saltable; complementa el termómetro sin tocar los
   datos existentes.
2. **Diario guiado de 2 minutos**: prompts seguros rotativos, guardar /
   escribir sin guardar / «hoy no» sin culpa, borrado individual.
3. **Plan personal de calma**: señales propias, 3 estrategias enlazadas a
   SOS/anclaje/micro-acción, personas y lugares de distracción, paso de
   alejamiento de medios dañinos, Línea de la Vida 800 911 2000 y 911.
   Accesible en un toque desde el SOS. No sustituye ayuda urgente.
4. **Revisión semanal local**: descriptiva, con n mínimo de 5 check-ins,
   muestra n y usa lenguaje de asociación («coincidió con»), nunca causal
   ni diagnóstico.
5. **Informe imprimible para terapia**: la persona elige qué incluir y el
   rango de fechas; se genera en el dispositivo (imprimir / guardar PDF del
   navegador), sin envío automático, con aviso de que al compartirlo sale
   del dispositivo.
6. **Programa 7 días «Semana de exámenes»**: ≤5 min/día secuenciando las
   herramientas existentes, progreso local, pausar/retomar sin perder,
   salida visible a SOS y Red de Apoyo. Lenguaje de autocuidado, no terapia.
7. **Dormir**: rutina de desconexión, registro simple de sueño
   (acostarse/despertar, calidad 1–5) y sonidos generados en el dispositivo
   con WebAudio (ruido rosa / lluvia sintetizada), temporizador con
   desvanecimiento, volumen bajo seguro y parada automática. Sin afirmar
   que trata el insomnio.
8. **Recordatorios sin servidor**: exportar un archivo `.ics` para el
   calendario que la persona elija + «próxima pausa» dentro de la app.
   Texto neutro y apagado fácil.
9. **Jardín amable y micro-metas**: el progreso solo crece (sin rachas que
   se pierden ni contadores que bajan); descansar también suma.
10. **Personalización local transparente**: objetivo opcional y saltable y
    herramientas favoritas que reordenan los accesos. No infiere diagnósticos.
11. **Microcápsulas psicoeducativas** de 60–90 s con fuente citada, autoría
    (Psic. Nayely M. Stamatio Contreras) y fecha visibles, con lectura en
    voz alta opcional usando la voz del dispositivo.
12. **Privacidad visible**: pantalla «qué datos hay y dónde están», borrado
    granular por categoría y NIP local opcional (4–6 dígitos, guardado solo
    como hash con sal) **con código de recuperación** tipo `K7M2-9QX4`
    (alfabeto sin caracteres ambiguos, generado con `crypto`, guardado solo
    como hash con sal y mostrado una sola vez con confirmación de «ya lo
    guardé»). En la pantalla de bloqueo, «Olvidé mi NIP» acepta el código
    con/sin guión y en minúsculas, crea un NIP nuevo y un código nuevo (el
    anterior deja de servir), con espera breve tras 3 intentos fallidos.
    Como último recurso, el **reinicio seguro** (doble confirmación que
    enumera lo que se borra) quita el NIP/código y borra los datos
    personales locales de esa identidad en el dispositivo; no toca otras
    identidades, las preferencias sensoriales, la cuenta ni la nube (con
    cuenta conserva solo los ids de pausas borradas para que la
    sincronización no las resucite). Quien ya tenía NIP sin código puede
    generarlo desde Privacidad con su NIP actual. **El SOS y la Ayuda
    urgente nunca quedan bloqueados por el NIP.**

## Mejoras tras la primera prueba local

A petición de la usuaria, sobre el paquete anterior:

- **Texto sin puntos encima**: el pie de página («EmotiLab • Creado por
  Psic. Nayely M. Stamatio Contreras» y la línea psicoeducativa) va
  centrado sobre una franja blanca sólida, sin el fondo de puntos detrás.
  El mismo tratamiento llevan los encabezados de Escenarios y Bitácora y
  el aviso al final de cada escenario.
- **Escenarios de 5 a 10**, fundamentados en información sobre qué afecta
  a los estudiantes y cómo les afecta. Nuevos: «Dormir o seguir: la noche
  antes del parcial» (sueño y desvelo), «El celular no me suelta y la
  tarea espera» (procrastinación y redes), «Trabajo, clases y la renta:
  no alcanza el día» (dinero y trabajo-estudio), «Lejos de casa: todos
  parecen ya tener su grupo» (soledad y adaptación) y «Todos avanzan
  menos yo: redes y perfeccionismo» (comparación social). Cada escenario,
  nuevo y anterior, trae introducción en su tarjeta, decisiones con
  consecuencias matizadas y rutas de recuperación, cierre con aprendizaje,
  una práctica para llevar a la semana, fuente citada con enlace y salida
  a SOS, Red de Apoyo y Mi plan de calma. Sin puntajes punitivos ni
  porcentajes inventados; lenguaje de asociación, amable y preciso.
  Fuentes citadas incluyen, entre otras: seguridad psicológica en
  equipos (2025), Ansari e Iqbal (2025) sobre ansiedad ante exámenes,
  Rosales-Ricardo et al. (2021) sobre agotamiento en estudios
  latinoamericanos, Jaen-Cortés et al. UNAM (2020) sobre ansiedad en
  universitarios mexicanos, APA sobre procrastinación, Chandler et al.
  (2022) sobre sueño, Hidalgo-Fuentes (2022) sobre celular y
  procrastinación, Peltz et al. (2020) sobre trabajo, sueño y dinero,
  Stroebe et al. (2015) sobre extrañar casa y Curran y Hill (2019) sobre
  perfeccionismo.
- **Microcápsulas de 8 a 12**: nuevas sobre extrañar casa, trabajar y
  estudiar, compararte en redes y café/energéticas (EFSA, 2015), con
  fuente, autoría y fecha visibles.
- **Lenguaje sin tecnicismos en toda la interfaz**: fuera «servidor»,
  «sincronizar/sincronización», «nube», «identidad», «invitado», «JSON»,
  «Supabase», «PWA», «dispositivo», «demo», «.ics» y
  «exportar/importar» de lo que ve la persona. Ejemplos: «Solo en tu
  celular», «Mi cuenta», «lo guardado en mi cuenta», «Tú decides si
  agregas un aviso a tu calendario: EmotiLab no te manda mensajes ni
  avisos por su cuenta». La privacidad se explica en palabras simples
  («se guarda solo en tu celular», «nadie más los ve», «si compartes el
  informe, sale de tu celular») sin perder honestidad sobre la cuenta
  opcional, el respaldo legible y WhatsApp. Los documentos técnicos
  internos conservan sus términos.
- **Animaciones y micro-interacciones en toda la app**: entrada
  escalonada del Inicio, tarjetas que se levantan con iconos que giran al
  pasar el cursor, botones con rebote suave, termómetro y semana que
  brotan, secciones de Mi espacio que entran al bajar con iconos que
  respiran, jardín cuyas flores brotan escalonadas, barras animadas del
  programa de 7 días y de escenarios explorados, tarjetas y opciones de
  escenarios en cascada, burbuja de pensamiento que brota, celebración
  sobria con estrellitas al terminar un escenario, bitácora escalonada,
  check-in con respuesta al tacto y cierre tranquilo de la pausa SOS.
  Todo respeta el ajuste de menos movimiento del teléfono y el control
  de movimiento de la app: con movimiento reducido no hay animaciones.
  Sin pulsos infinitos ni distracciones en el SOS.

## Decisiones y omisiones

- **Todo lo nuevo queda solo en el dispositivo**, separado por identidad
  (invitado/cuenta), y **no se sube a Supabase** aunque haya cuenta: son
  datos sensibles y no hay consentimiento específico para sincronizarlos.
- **Respaldo v3**: el JSON ahora incluye check-ins, diario, sueño, plan,
  programa y metas (nunca el NIP, el código de recuperación ni el contacto de confianza). La
  importación sigue aceptando respaldos v1 y v2.
- **Modo discreto omitido**: cambiar nombre/icono de la app rompería la
  identidad de instalación de la PWA (manifest) y podría duplicar la app
  instalada. En su lugar, el NIP protege los registros y la pantalla de
  privacidad explica qué hay guardado.
- **CSP**: se añadió solo `frame-src 'self'` para el iframe local del
  informe imprimible; no se abrió ningún dominio externo.
- Se conserva todo lo anterior: entrada directa sin Google, splash de
  3 segundos, SOS, escenarios, bitácora, termómetro, Red de Apoyo con
  Línea de la Vida y 911 primero, tarjeta profesional con su texto
  original y mensajes de WhatsApp con emojis.

## Verificación

- `npm run lint`: 0 errores, 0 avisos.
- `npm test`: 33/33 (incluye lógica nueva de check-in, revisión semanal,
  programa, respaldo, código de recuperación, rotación, reinicio seguro y
  los 10 escenarios con introducción, práctica, fuente y caminos sin
  lenguaje de puntaje).
- `npm run build`: correcto, con precache PWA.
- QA visual móvil a 320/360/390/430 px (inicio, escenarios —lista y un
  escenario completo—, Mi espacio, bitácora, SOS y pie de página) y
  capturas de escritorio: sin desbordamiento horizontal, sin texto sobre
  los puntos y animaciones sin romper la pantalla.
- Verificado además desde el ZIP limpio: `npm ci`, lint, tests, build y
  preview con respuesta 200.

## Vista previa al compartir (WhatsApp / redes)

- Nueva imagen de portada 1200×630 (`og-image.png` al compilar, desde
  `src/og-image.js`): logo, «EmotiLab», «Regulación emocional
  universitaria», «Pausas guiadas ante la ansiedad académica» y autoría.
- Descripción amable en la vista previa: «Pausas guiadas ante la
  ansiedad académica. Gratis, sin registro y directo en tu celular.»,
  con etiquetas completas para WhatsApp, Facebook, Telegram y X.
- Nota: WhatsApp guarda la vista previa anterior un tiempo; si se ve la
  vieja, compartir el enlace con `?v=2` al final fuerza la nueva.

- Reintento de publicación: el primer despliegue de esta mejora falló en el paso final de GitHub Pages pese a compilar bien.

- Portada simplificada a petición de la autora: solo el logo de EmotiLab
  grande y centrado, y debajo «Creado por Psic. Nayely M. Stamatio
  Contreras» sobre franja blanca limpia. Título y descripción de la
  vista previa se conservan. Si WhatsApp muestra la anterior por caché,
  compartir con `?v=3` al final fuerza la nueva.

- Corrección de encuadre: en WhatsApp la vista previa se muestra como
  miniatura cuadrada y la portada 1200×630 se recortaba, cortando el
  nombre. La imagen ahora es cuadrada (1200×1200): solo el logo grande
  centrado arriba y, abajo dentro de la misma imagen, «Creado por /
  Psic. Nayely M. Stamatio Contreras» completo sobre franja blanca, sin
  cortarse en la miniatura. Si WhatsApp muestra la anterior por caché,
  compartir con `?v=4` al final fuerza la nueva.
