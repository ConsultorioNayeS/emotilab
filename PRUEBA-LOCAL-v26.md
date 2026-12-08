# Cómo probar EmotiLab v26 en tu computadora (Windows)

Esta versión **no está subida a GitHub**. Es solo para probarla localmente.

## Pasos

1. Descomprime el ZIP. Queda una carpeta `emotilab-v26`.
2. Abre CMD dentro de esa carpeta (clic derecho → «Abrir en Terminal», o
   escribe `cmd` en la barra de direcciones del Explorador).
3. Ejecuta, uno por uno:

```bat
npm ci
npm run dev
```

4. Abre en tu navegador la dirección que muestra la terminal
   (normalmente `http://localhost:5173/`).
5. Para detenerlo: `Ctrl + C` en la terminal.

Si prefieres probar la versión compilada tal como se publicaría:

```bat
npm run build
npm run preview
```

## Qué probar, punto por punto

- **Inicio**: el splash dura 3 segundos; el termómetro sigue igual; aparecen
  los botones «Check-in de 20 segundos», «Mi plan de calma» y «Mi espacio».
- **Check-in**: elige energía/agrado, 1–2 palabras, cuerpo y contexto;
  prueba también guardar con solo una parte y cerrar con «Ahora no».
- **Mi espacio → Revisión semanal**: con menos de 5 check-ins debe pedir
  más registros sin culpa; haz 5 check-ins y revisa que resuma con «n = 5».
- **Diario**: escribe con el prompt del día, prueba «otro prompt»,
  «escribir sin guardar» y «hoy no»; borra una entrada.
- **Mi plan de calma**: llénalo, guárdalo, ciérralo y ábrelo desde el SOS
  (botón «Mi plan de calma»); verifica Línea de la Vida y 911.
- **Semana de exámenes**: empieza el programa, marca un día, pausa y retoma.
- **Dormir**: registra una noche, prueba los sonidos (ruido rosa / lluvia),
  el temporizador y el botón de parar.
- **Recordatorios**: descarga el aviso y ábrelo con tu calendario;
  programa una «próxima pausa» y luego bórrala.
- **Jardín**: elige una micro-meta, márcala hecha y prueba «hoy descanso»;
  el conteo nunca debe bajar.
- **Personalización**: elige un objetivo y favoritas; revisa que los
  accesos de Inicio se reordenan.
- **Microcápsulas**: abre una, revisa fuente/autoría y prueba «escuchar».
- **Informe para terapia**: elige qué incluir y fechas, imprime o guarda
  PDF; confirma que nada se envía solo.
- **Privacidad y mis datos**: revisa conteos y borra una categoría.
- **NIP y código de recuperación** (flujo completo):
  1. Pon un NIP en Privacidad: debe mostrarte un código tipo `K7M2-9QX4`
     una sola vez, con botón para copiarlo; no debe dejarte cerrar hasta
     marcar «ya lo guardé». Guárdalo fuera de la app.
  2. Cierra y reabre la app: debe pedir el NIP para tus registros, pero el
     SOS y la Ayuda urgente deben abrir sin NIP.
  3. Pulsa «Olvidé mi NIP» y escribe el código en minúsculas y sin guión:
     debe aceptarlo, pedirte un NIP nuevo y mostrarte un código nuevo.
     El código anterior ya no debe servir si repites el flujo.
  4. Prueba un código equivocado 3 veces: debe pedirte esperar unos
     segundos antes de reintentar.
  5. Solo si quieres probar el último recurso (borra tus datos locales de
     prueba): «Olvidé mi NIP» → «Reinicio seguro» → confirma dos veces.
     La app debe abrir sin NIP y sin tus registros locales; tus ajustes de
     sonido/vibración se conservan.
  6. Si tu NIP ya existía de una prueba anterior sin código, entra con él
     y genera tu código desde Privacidad con tu NIP actual.
- **Escenarios (ahora 10)**: revisa la lista completa; entra a uno nuevo
  (por ejemplo el del celular o el de lejos de casa), recorre una decisión,
  prueba una ruta de recuperación y llega al cierre: debe traer aprendizaje,
  una práctica para tu semana y la fuente citada. El encabezado ya no debe
  llevar puntos encima del texto.
- **Pie de página**: baja hasta el final en cualquier pantalla; tu nombre
  y la línea de abajo deben leerse sobre una franja blanca, sin puntos.
- **Animaciones**: recorre Inicio, Escenarios, Mi espacio y Bitácora; las
  tarjetas deben entrar con vida, los botones responder al toque y el jardín
  brotar. Luego activa «menos movimiento» en los ajustes de la app (o en tu
  teléfono) y confirma que todo se aquieta.
- **Palabras simples**: en ninguna pantalla debe decir «servidor», «base de
  datos», «sincronizar» ni cosas parecidas; todo debe entenderse a la primera.
- **Microcápsulas**: ahora son 12; abre una de las nuevas (extrañar casa,
  trabajar y estudiar, compararte en redes, café y energéticas).
- **Lo de siempre**: SOS completo, bitácora, Red de Apoyo con la tarjeta
  profesional y los mensajes de WhatsApp con emojis, respaldo desde Bitácora
  (también acepta respaldos anteriores).

## Si algo se ve raro

Anota en qué pantalla y con qué ancho de ventana, y me lo pasas. Nada de
esto afecta el sitio publicado: sigue en la versión anterior hasta que tú
decidas subirlo.
