// Capa de datos/lógica de bienestar de EmotiLab v26.
// Todo es local y descriptivo: nada aquí diagnostica ni afirma causas.
// Los normalizadores devuelven null si el valor guardado no es válido,
// para que loadScoped pueda descartarlo sin romper la app.

export const EMOTION_WORDS = [
  'calma', 'alegría', 'tristeza', 'enojo', 'miedo', 'ansiedad', 'vergüenza',
  'culpa', 'orgullo', 'gratitud', 'esperanza', 'frustración', 'aburrimiento',
  'cansancio', 'agobio', 'alivio', 'cariño', 'soledad', 'confusión',
  'irritación', 'entusiasmo', 'serenidad', 'preocupación', 'inseguridad',
  'satisfacción', 'nostalgia', 'impaciencia', 'ternura', 'apatía',
  'motivación', 'tensión', 'curiosidad',
]

export const BODY_SENSATIONS = [
  'tensión en hombros', 'nudo en el estómago', 'mandíbula apretada',
  'pecho apretado', 'respiración corta', 'dolor de cabeza',
  'cansancio en los ojos', 'manos inquietas', 'piernas pesadas',
  'sin sensación clara',
]

export const CONTEXT_TAGS = [
  { id: 'dormi_mal', label: 'Dormí mal' },
  { id: 'examen', label: 'Examen' },
  { id: 'cafe', label: 'Café' },
  { id: 'conflicto', label: 'Conflicto' },
  { id: 'ejercicio', label: 'Ejercicio' },
  { id: 'menstruacion', label: 'Menstruación' },
  { id: 'entrega', label: 'Entrega' },
  { id: 'familia', label: 'Familia' },
  { id: 'dinero', label: 'Dinero' },
  { id: 'transporte', label: 'Transporte' },
]

export const DIARY_PROMPTS = [
  '¿Qué momento de hoy te gustaría guardar, aunque haya sido breve?',
  '¿Qué necesitaste hoy y cómo lo notaste?',
  'Escribe tres cosas que sí salieron, por pequeñas que sean.',
  '¿Qué le dirías con cariño a una amistad que vivió tu día?',
  '¿Qué parte del día se sintió más ligera? ¿Qué estabas haciendo?',
  'Si tu energía de hoy tuviera un color, ¿cuál sería y por qué?',
  '¿Qué aprendiste hoy, dentro o fuera de clase?',
  '¿Qué puedes soltar por esta noche y retomar mañana?',
  'Describe un lugar donde te sientas a gusto, con todo detalle.',
  '¿Qué gesto amable recibiste o diste hoy?',
  '¿Qué te gustaría pedir o decir, en una frase tranquila?',
  'Escribe una carta breve a tu yo de dentro de un mes.',
  '¿Qué canción, sabor u olor te acompañó hoy?',
  '¿Qué paso chiquito podrías dar mañana para cuidarte?',
]

export const EXAM_PROGRAM = [
  {
    day: 1, title: 'Llegar y respirar', minutes: 3, tool: 'breathing',
    steps: [
      'Siéntate con los pies apoyados en el piso.',
      'Respira lento contando 4 al inhalar y 6 al exhalar, cinco veces.',
      'Nota cómo se siente tu cuerpo, sin juzgarlo.',
    ],
  },
  {
    day: 2, title: 'Aterrizar en el presente', minutes: 4, tool: 'grounding',
    steps: [
      'Nombra 5 cosas que ves y 4 que puedes tocar.',
      'Nombra 3 sonidos y 2 olores a tu alrededor.',
      'Termina con una respiración lenta y larga.',
    ],
  },
  {
    day: 3, title: 'Revisar un pensamiento', minutes: 5, tool: 'reframe',
    steps: [
      'Escribe el pensamiento que más se repite sobre el examen.',
      'Pregúntate qué dirías a una amistad con ese pensamiento.',
      'Escribe una versión más amable y realista.',
    ],
  },
  {
    day: 4, title: 'Pausa breve en movimiento', minutes: 5, tool: 'micro',
    steps: [
      'Levántate y estira cuello, hombros y espalda.',
      'Camina unos pasos y toma agua.',
      'Vuelve a tu lugar y elige una sola tarea pequeña.',
    ],
  },
  {
    day: 5, title: 'Registrar cómo estás', minutes: 3, tool: 'checkin',
    steps: [
      'Elige dos palabras para cómo te sientes hoy.',
      'Nota una sensación en tu cuerpo.',
      'Marca el contexto que acompaña tu día.',
    ],
  },
  {
    day: 6, title: 'Escribir para soltar', minutes: 5, tool: 'diary',
    steps: [
      'Lee el prompt de hoy sin prisa.',
      'Escribe lo que salga durante unos minutos, sin corregir.',
      'Cierra con una frase amable para ti.',
    ],
  },
  {
    day: 7, title: 'Cerrar el día y dormir', minutes: 5, tool: 'sleep',
    steps: [
      'Anota a qué hora planeas acostarte y despertar.',
      'Deja el celular fuera de la cama un rato antes.',
      'Respira lento y suelta la lista de pendientes hasta mañana.',
    ],
  },
]

const CAPSULE_AUTHOR = 'Psic. Nayely M. Stamatio Contreras'
const CAPSULE_DATE = 'diciembre 2026'

export const CAPSULES = [
  {
    id: 'ansiedad-y-cuerpo',
    title: 'La ansiedad también se siente en el cuerpo',
    body: 'Cuando aparece la ansiedad, no solo cambia lo que pensamos: también cambia el cuerpo. Puede sentirse tensión en los hombros, nudo en el estómago, respiración corta o manos inquietas. Notar estas señales no significa que algo esté mal contigo; es información útil sobre cómo estás en ese momento. Una forma sencilla de empezar es nombrar lo que sientes, por ejemplo: «tengo los hombros tensos y la respiración rápida». Ponerle palabras a la sensación puede hacerla un poco más manejable. Después, prueba soltar los hombros, apoyar bien los pies y exhalar más lento de lo que inhalas, unas cuantas veces. No se trata de eliminar la ansiedad de golpe, sino de acompañarte mientras baja su intensidad. Si estas sensaciones son muy frecuentes o interfieren con tu vida diaria, vale la pena platicarlo con una profesional o un profesional de la salud mental.',
    source: 'National Institute of Mental Health (NIMH)',
    sourceUrl: 'https://www.nimh.nih.gov/health/topics/anxiety-disorders',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
  {
    id: 'dormir-mejor',
    title: 'Dormir también es parte de estudiar',
    body: 'Dormir bien no es un premio después de terminar todo: es parte de lo que ayuda a aprender, concentrarse y regular las emociones al día siguiente. Cuando dormimos poco, es más fácil sentir irritación, cansancio y dificultad para recordar lo estudiado. No necesitas una rutina perfecta; pequeños ajustes ayudan. Intenta acostarte y despertar a horas parecidas, bajar la luz un rato antes de dormir y dejar el celular fuera de la cama. Si tomas café, procura que sea temprano, porque su efecto puede durar varias horas. También ayuda cerrar el día escribiendo los pendientes de mañana, para no repasarlos ya acostada o acostado. Si una noche duermes mal, no pasa nada: retoma tu horario al día siguiente sin castigarte. Y si el insomnio se repite por semanas, coméntalo con personal de salud.',
    source: 'Centers for Disease Control and Prevention (CDC)',
    sourceUrl: 'https://www.cdc.gov/sleep/about/index.html',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
  {
    id: 'procrastinacion',
    title: 'Procrastinar no te hace floja ni flojo',
    body: 'Dejar una tarea para después es muy común en la universidad, y rara vez se explica solo por flojera. A veces la tarea se siente enorme, aburrida o cargada de miedo a hacerlo mal, y aplazarla da un alivio momentáneo. El problema es que ese alivio dura poco y la presión crece conforme se acerca la entrega. Una estrategia amable es achicar el primer paso hasta que parezca casi demasiado fácil: abrir el documento, escribir el título o leer una sola página. También ayuda trabajar en bloques cortos, por ejemplo quince minutos, y luego tomar una pausa breve sin culpa. Otra idea es quitar fricción: dejar el material listo, silenciar notificaciones y decirle a alguien qué vas a avanzar hoy. No busques el momento perfecto; busca un comienzo pequeño y posible.',
    source: 'American Psychological Association (APA)',
    sourceUrl: 'https://www.apa.org/monitor/2010/09/procrastination',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
  {
    id: 'respirar-lento',
    title: 'Respirar lento, sin complicarse',
    body: 'Respirar es algo que hacemos todo el día sin pensar, pero también puede convertirse en una herramienta breve para pausar. Cuando estamos tensas o tensos, la respiración suele volverse rápida y corta; alargarla un poco, sobre todo la exhalación, puede acompañar una sensación de mayor calma. Prueba esto: inhala contando hasta cuatro y exhala contando hasta seis, sin forzar el aire, durante un minuto. Si contar te distrae, solo busca que la salida del aire sea más larga que la entrada. Puedes hacerlo sentada o sentado, con los pies apoyados y los hombros sueltos. No es magia ni funciona igual para todas las personas, y si te mareas, detente y respira normal. Es una pausa pequeña que puedes usar antes de un examen, en el transporte o al cerrar el día.',
    source: 'American Psychological Association (APA)',
    sourceUrl: 'https://www.apa.org/topics/stress/manage',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
  {
    id: 'pensamientos',
    title: 'Un pensamiento no siempre es un hecho',
    body: 'La mente produce pensamientos todo el día, y algunos llegan con mucha fuerza: «voy a reprobar», «seguro hice el ridículo», «no soy suficiente». Que un pensamiento aparezca no significa que sea un hecho comprobado. Una forma de relacionarte distinto con él es notarlo como pensamiento: «estoy teniendo el pensamiento de que voy a reprobar». Ese pequeño cambio de frase crea un poco de distancia. Después puedes preguntarte con curiosidad: ¿qué evidencia tengo a favor y en contra?, ¿qué le diría a una amistad que pensara esto?, ¿hay una versión más equilibrada? No se trata de obligarte a pensar positivo ni de discutir contigo misma o contigo mismo durante horas. Se trata de darte la oportunidad de responder con más amabilidad y de elegir el siguiente paso, aunque el pensamiento siga ahí un rato.',
    source: 'American Psychological Association (APA)',
    sourceUrl: 'https://www.apa.org/topics/psychotherapy/understanding',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
  {
    id: 'pedir-ayuda',
    title: 'Pedir ayuda también es una fortaleza',
    body: 'Pedir ayuda no significa que no puedas sola o solo; significa reconocer que, como todas las personas, a veces necesitamos acompañamiento. En la universidad puede haber momentos de mucho agobio, tristeza o ansiedad, y guardarlos en silencio suele hacerlos más pesados. Hablar con una amistad, con familia o con una profesional o un profesional de la salud mental puede abrir opciones que no veíamos. Si no sabes por dónde empezar, una frase sencilla basta: «últimamente me he sentido mal y me gustaría platicarlo». También puedes acercarte a los servicios de apoyo psicológico de tu universidad o a tu centro de salud. Pedir ayuda temprano suele facilitar las cosas, igual que atender cualquier otro tema de salud. Y si alguna vez sientes que puedes hacerte daño, busca ayuda inmediata con personas de confianza o servicios de emergencia de tu localidad.',
    source: 'Organización Mundial de la Salud (OMS)',
    sourceUrl: 'https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
  {
    id: 'antes-de-un-examen',
    title: 'Antes de un examen: menos es más',
    body: 'La noche anterior a un examen es tentador repasar hasta muy tarde, pero llegar con sueño suele costar más de lo que ayuda. Tu cerebro también consolida lo aprendido mientras duermes, así que proteger tu descanso es parte de la preparación. Una tarde antes, haz un repaso breve y ordenado: revisa tus resúmenes, marca dos o tres ideas clave y deja listo lo que necesitas llevar. Evita estrenar temas enormes a última hora y reduce el café si te pone más inquieta o inquieto. El día del examen, desayuna algo, llega con tiempo y, antes de empezar, respira lento unas cuantas veces. Si una pregunta te bloquea, márcala y sigue con otra; puedes volver después. Un examen mide un momento, no tu valor como persona ni todo lo que sabes. Al terminar, reconoce tu esfuerzo y date un descanso merecido.',
    source: 'Universidad Nacional Autónoma de México (UNAM)',
    sourceUrl: 'https://dgcs.unam.mx/boletin/bdboletin/',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
  {
    id: 'autocuidado-realista',
    title: 'Autocuidado realista para días ocupados',
    body: 'El autocuidado no tiene que ser caro, largo ni perfecto para contar. En días de clases, trabajo y entregas, cuidarte puede ser tomar agua, comer a tus horas, caminar unos minutos, estirarte entre lecturas o mandar un mensaje a alguien que quieres. También cuenta descansar sin sentir culpa: pausar no es perder el tiempo, es parte de sostener tu energía. Una forma práctica de empezar es elegir una sola cosa pequeña y repetirla, en lugar de intentar cambiar todo de golpe. Pregúntate: ¿qué necesito hoy, en versión mínima? Tal vez dormir un poco más temprano, salir a que te dé el sol o decir que no a un compromiso extra. Escuchar esas señales y responder con gestos sencillos, día con día, también es cuidar tu salud mental. No necesitas hacerlo todo hoy: un gesto amable y posible ya es un buen comienzo para ti.',
    source: 'National Institute of Mental Health (NIMH)',
    sourceUrl: 'https://www.nimh.nih.gov/health/topics/caring-for-your-mental-health',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
  {
    id: 'lejos-de-casa',
    title: 'Extrañar casa también es parte de adaptarte',
    body: 'Si llegaste de otra ciudad, es posible que algunos días extrañes tu casa con fuerza: tu comida, tu cuarto, las voces conocidas. Eso tiene nombre y es más común de lo que parece en el primer semestre. Extrañar no significa que elegiste mal ni que seas débil; significa que dejaste vínculos importantes y tu mente todavía se está acomodando. A veces aparece tristeza, pensamientos constantes sobre tu familia o ganas de encerrarte, y eso puede hacer más difícil acercarte a personas nuevas. Una forma amable de atravesarlo es combinar dos cosas: mantener el contacto con casa, sin que sea tu único refugio, y construir poquito a poco tu vida aquí. Saluda a alguien por su nombre, quédate diez minutos después de una actividad, conoce un lugar que te guste. Adaptarse suele tomar tiempo, y cada paso chiquito cuenta como raíz nueva.',
    source: 'Stroebe, Schut y Nauta (2015), vía Universidad de Melbourne',
    sourceUrl: 'https://services.unimelb.edu.au/counsel/resources/life-transitions/homesickness',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
  {
    id: 'trabajar-y-estudiar',
    title: 'Trabajar y estudiar: no es solo organizarte mejor',
    body: 'Si trabajas para pagar renta, transporte o comida mientras estudias, tu cansancio tiene una explicación real y no se resuelve solo con “echarle ganas”. La preocupación por el dinero consume atención, y trabajar muchas horas suele quitar horas de sueño, justo lo que tu cerebro necesita para aprender y regular tus emociones. Por eso, si algunos días rindes menos, no concluyas que eres floja o flojo: estás sosteniendo dos jornadas. Ayuda mirar tu semana completa, con horas reales de trabajo, clases y descanso, para decidir dónde sí puedes ajustar. También vale usar los apoyos de tu universidad, como comedor, becas o tutorías, y negociar con tiempo cuando venga una semana de exámenes. Pedir un ajuste concreto no te hace menos responsable; es una forma de cuidar tu salud y tu carrera al mismo tiempo.',
    source: 'Peltz et al. (2020), trabajo, sueño y salud mental en universitarios',
    sourceUrl: 'https://www.researchgate.net/publication/338630067_The_role_of_financial_strain_in_college_students%27_work_hours_sleep_and_mental_health',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
  {
    id: 'compararte-en-redes',
    title: 'Tu detrás de cámaras contra su mejor foto',
    body: 'En redes casi nadie publica su semana completa: se publican logros, viajes, calificaciones bonitas y momentos elegidos. Cuando te comparas con eso en un mal día, la comparación nace injusta, porque pones tu detrás de cámaras contra la mejor foto de otra persona. Además, cada vez más estudiantes sienten que los demás esperan perfección de ellos, y esa presión puede hacer que cualquier tropiezo se sienta como fracaso total. Una calificación, una pasantía que no salió o un semestre lento no resumen tu valor ni tu futuro. Si notas que revisar perfiles te deja peor, silencia esas cuentas un tiempo y vuelve a tus hechos: qué entregaste, qué aprendiste, qué paso sigue para ti. Compararte con tu propio punto de partida informa; compararte con redes casi siempre castiga. Tu ritmo también es un ritmo válido.',
    source: 'Curran y Hill (2019), perfeccionismo en universitarios',
    sourceUrl: 'https://researchonline.lse.ac.uk/id/eprint/101352/',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
  {
    id: 'cafe-y-energeticas',
    title: 'Café y energéticas: alerta prestada',
    body: 'El café y las bebidas energéticas pueden darte alerta por un rato, y por eso son tan comunes en semana de exámenes. El detalle es que esa alerta es prestada: en dosis altas o cerca de la hora de dormir, la cafeína puede favorecer inquietud, palpitaciones y un sueño más ligero, justo cuando necesitas descansar para fijar lo estudiado. Incluso una dosis moderada antes de acostarte puede alterar el sueño de algunas personas. No se trata de prohibirte el café, sino de usarlo a tu favor: tómalo temprano, cuenta también el de refrescos y energéticas, y evita usarlo para sustituir dormir varios días seguidos. Si notas que sin cafeína no funcionas o que tu ansiedad sube mucho después de tomarla, vale la pena bajar poco a poco y platicarlo con personal de salud. Dormir bien sigue siendo el mejor aliado de tu memoria.',
    source: 'Autoridad Europea de Seguridad Alimentaria (EFSA, 2015)',
    sourceUrl: 'https://www.efsa.europa.eu/sites/default/files/corporate_publications/files/efsaexplainscaffeine150527es.pdf',
    author: CAPSULE_AUTHOR, date: CAPSULE_DATE,
  },
]

export const PERSONAL_GOALS = [
  { id: 'examenes', label: 'Prepararme para exámenes' },
  { id: 'sueno', label: 'Dormir mejor' },
  { id: 'ansiedad_social', label: 'Sentirme más a gusto con otras personas' },
  { id: 'concentracion', label: 'Concentrarme al estudiar' },
  { id: 'animo', label: 'Cuidar mi ánimo' },
  { id: 'calma', label: 'Tener más momentos de calma' },
]

export const MICRO_GOALS = [
  { id: 'descansar', label: 'Descansar un rato sin culpa', kind: 'descanso' },
  { id: 'respirar_un_minuto', label: 'Respirar lento un minuto', kind: 'calma' },
  { id: 'tomar_agua', label: 'Tomar un vaso de agua', kind: 'cuerpo' },
  { id: 'caminar_cinco', label: 'Caminar cinco minutos', kind: 'cuerpo' },
  { id: 'estirarte', label: 'Estirar cuello y hombros', kind: 'cuerpo' },
  { id: 'escribir_una_linea', label: 'Escribir una línea en mi diario', kind: 'mente' },
  { id: 'mandar_mensaje', label: 'Mandar un mensaje a alguien querido', kind: 'conexion' },
  { id: 'ordenar_escritorio', label: 'Ordenar un rincón de mi escritorio', kind: 'orden' },
  { id: 'pausa_pantalla', label: 'Pausar pantallas diez minutos', kind: 'descanso' },
  { id: 'agradecer_algo', label: 'Anotar algo que agradezco hoy', kind: 'mente' },
]

// --- Utilidades internas ---

const TAG_IDS = new Set(CONTEXT_TAGS.map((tag) => tag.id))
const GOAL_IDS = new Set(PERSONAL_GOALS.map((goal) => goal.id))
const LIST_LIMIT = 1000

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function validDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
}

function validISODateTime(value) {
  if (typeof value !== 'string' || !value) return null
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString()
}

function validId(value) {
  return typeof value === 'string' && value.trim() !== '' && value.length <= 120
    ? value
    : null
}

function scoreOrNull(value) {
  if (value === null || value === undefined) return null
  return Number.isInteger(value) && value >= 1 && value <= 5 ? value : undefined
}

function timeOrNull(value) {
  if (value === null || value === undefined) return null
  if (typeof value !== 'string') return undefined
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value)
  return match ? value : undefined
}

function cleanString(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : null
}

// Filtra inválidos, deduplica por id (gana la primera aparición tras
// ordenar por fecha descendente) y limita el tamaño de la lista.
function normalizeList(value, normalizeOne, sortKey) {
  if (!Array.isArray(value)) return null
  const items = []
  for (const raw of value) {
    const item = normalizeOne(raw)
    if (item) items.push(item)
  }
  items.sort((a, b) => String(b[sortKey]).localeCompare(String(a[sortKey])))
  const seen = new Set()
  const result = []
  for (const item of items) {
    if (seen.has(item.id)) continue
    seen.add(item.id)
    result.push(item)
    if (result.length >= LIST_LIMIT) break
  }
  return result
}

// --- Normalizadores ---

function normalizeCheckin(raw) {
  if (!isObject(raw)) return null
  const id = validId(raw.id)
  const createdAt = validISODateTime(raw.createdAt)
  if (!id || !createdAt) return null
  const date = raw.date === undefined || raw.date === null
    ? createdAt.slice(0, 10)
    : (validDateString(raw.date) ? raw.date : null)
  if (!date) return null
  const energy = scoreOrNull(raw.energy)
  const pleasantness = scoreOrNull(raw.pleasantness)
  if (energy === undefined || pleasantness === undefined) return null
  if (raw.words !== undefined && !Array.isArray(raw.words)) return null
  if (raw.tags !== undefined && !Array.isArray(raw.tags)) return null
  const words = [...new Set((raw.words || []).filter((w) => EMOTION_WORDS.includes(w)))].slice(0, 2)
  const tags = [...new Set((raw.tags || []).filter((t) => TAG_IDS.has(t)))]
  let body = null
  if (raw.body !== null && raw.body !== undefined) {
    body = cleanString(raw.body, 80)
    if (body === null) return null
    body = body || null
  }
  return { id, createdAt, date, energy, pleasantness, words, body, tags }
}

export function normalizeCheckins(value) {
  return normalizeList(value, normalizeCheckin, 'createdAt')
}

function normalizeDiaryEntry(raw) {
  if (!isObject(raw)) return null
  const id = validId(raw.id)
  const createdAt = validISODateTime(raw.createdAt)
  if (!id || !createdAt) return null
  const date = raw.date === undefined || raw.date === null
    ? createdAt.slice(0, 10)
    : (validDateString(raw.date) ? raw.date : null)
  if (!date) return null
  const prompt = raw.prompt === undefined || raw.prompt === null
    ? ''
    : cleanString(raw.prompt, 200)
  const text = cleanString(raw.text, 4000)
  if (prompt === null || !text) return null
  return { id, createdAt, date, prompt, text }
}

export function normalizeDiaryEntries(value) {
  return normalizeList(value, normalizeDiaryEntry, 'createdAt')
}

function normalizeSleepLog(raw) {
  if (!isObject(raw)) return null
  const id = validId(raw.id)
  if (!id || !validDateString(raw.date)) return null
  const bedtime = timeOrNull(raw.bedtime)
  const wake = timeOrNull(raw.wake)
  const quality = scoreOrNull(raw.quality)
  if (bedtime === undefined || wake === undefined || quality === undefined) return null
  return { id, date: raw.date, bedtime, wake, quality }
}

export function normalizeSleepLogs(value) {
  return normalizeList(value, normalizeSleepLog, 'date')
}

export function normalizeCopingPlan(value) {
  if (!isObject(value)) return null
  const signals = value.signals === undefined ? '' : cleanString(value.signals, 600)
  const peoplePlaces = value.peoplePlaces === undefined ? '' : cleanString(value.peoplePlaces, 600)
  const meansSafety = value.meansSafety === undefined ? '' : cleanString(value.meansSafety, 600)
  if (signals === null || peoplePlaces === null || meansSafety === null) return null
  if (value.strategies !== undefined && !Array.isArray(value.strategies)) return null
  const strategies = (value.strategies || [])
    .map((item) => cleanString(item, 200))
    .filter((item) => item)
    .slice(0, 3)
  let updatedAt = null
  if (value.updatedAt !== null && value.updatedAt !== undefined) {
    updatedAt = validISODateTime(value.updatedAt)
    if (!updatedAt) return null
  }
  return { signals, strategies, peoplePlaces, meansSafety, updatedAt }
}

export function normalizeWellnessPrefs(value) {
  if (!isObject(value)) return null
  const goal = value.goal === undefined ? null : value.goal
  if (goal !== null && !GOAL_IDS.has(goal)) return null
  if (value.favorites !== undefined && !Array.isArray(value.favorites)) return null
  const favorites = [...new Set(
    (value.favorites || []).map((item) => cleanString(item, 80)).filter((item) => item),
  )].slice(0, 50)
  return { goal, favorites }
}

export function normalizeExamProgress(value) {
  if (!isObject(value)) return null
  let startedAt = null
  if (value.startedAt !== null && value.startedAt !== undefined) {
    startedAt = validISODateTime(value.startedAt)
    if (!startedAt) return null
  }
  if (value.completedDays !== undefined && !Array.isArray(value.completedDays)) return null
  const completedDays = [...new Set(
    (value.completedDays || []).filter((d) => Number.isInteger(d) && d >= 1 && d <= 7),
  )].sort((a, b) => a - b)
  if (value.paused !== undefined && typeof value.paused !== 'boolean') return null
  return { startedAt, completedDays, paused: value.paused === true }
}

export function normalizeGoalsState(value) {
  if (!isObject(value)) return null
  let activeGoalId = null
  if (value.activeGoalId !== null && value.activeGoalId !== undefined) {
    activeGoalId = cleanString(value.activeGoalId, 80)
    if (!activeGoalId) return null
  }
  if (value.completed !== undefined && !Array.isArray(value.completed)) return null
  if (value.restDays !== undefined && !Array.isArray(value.restDays)) return null
  const seen = new Set()
  const completed = []
  for (const raw of value.completed || []) {
    if (!isObject(raw)) continue
    const id = cleanString(raw.id, 80)
    if (!id || !validDateString(raw.date)) continue
    const key = `${id}|${raw.date}`
    if (seen.has(key)) continue
    seen.add(key)
    completed.push({ id, date: raw.date })
  }
  completed.sort((a, b) => b.date.localeCompare(a.date))
  const restDays = [...new Set((value.restDays || []).filter(validDateString))]
    .sort((a, b) => b.localeCompare(a))
  return { activeGoalId, completed: completed.slice(0, LIST_LIMIT), restDays: restDays.slice(0, LIST_LIMIT) }
}

export function normalizeReminders(value) {
  if (!isObject(value)) return null
  let nextPause = null
  if (value.nextPause !== null && value.nextPause !== undefined) {
    nextPause = validISODateTime(value.nextPause)
    if (!nextPause) return null
  }
  const icsTime = timeOrNull(value.icsTime)
  if (icsTime === undefined) return null
  if (value.icsDays !== undefined && !Array.isArray(value.icsDays)) return null
  const icsDays = [...new Set(
    (value.icsDays || []).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6),
  )].sort((a, b) => a - b)
  return { nextPause, icsTime, icsDays }
}

// --- Revisión semanal (descriptiva, nunca causal ni diagnóstica) ---

function toDateString(today) {
  if (validDateString(today)) return today
  const date = today instanceof Date && !Number.isNaN(today.getTime()) ? today : new Date()
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function minusDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d - days))
  return date.toISOString().slice(0, 10)
}

function average(values) {
  const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v))
  if (!nums.length) return null
  return Math.round((nums.reduce((sum, v) => sum + v, 0) / nums.length) * 10) / 10
}

function topCounts(items, key) {
  const counts = new Map()
  for (const item of items) counts.set(item, (counts.get(item) || 0) + 1)
  return [...counts.entries()]
    .map(([value, count]) => ({ [key]: value, count }))
    .sort((a, b) => b.count - a.count || String(a[key]).localeCompare(String(b[key])))
    .slice(0, 3)
}

export function weeklyReview({ checkins = [], moods = {}, logs = [], sleep = [] } = {}, today) {
  void moods // reservado para contexto futuro; la revisión se basa en check-ins
  const end = toDateString(today)
  const start = minusDays(end, 6)
  const inWindow = (date) => validDateString(date) && date >= start && date <= end

  const weekCheckins = (Array.isArray(checkins) ? checkins : [])
    .filter((item) => isObject(item) && inWindow(item.date))
  const weekLogs = (Array.isArray(logs) ? logs : []).filter((item) => {
    if (!isObject(item) || item.demo === true) return false
    const date = validDateString(item.date)
      ? item.date
      : (typeof item.createdAt === 'string' ? item.createdAt.slice(0, 10) : null)
    return inWindow(date)
  })
  const weekSleep = (Array.isArray(sleep) ? sleep : [])
    .filter((item) => isObject(item) && inWindow(item.date))

  const n = weekCheckins.length
  const enoughData = n >= 5
  const topWords = topCounts(weekCheckins.flatMap((item) => item.words || []), 'word')
  const topTags = topCounts(weekCheckins.flatMap((item) => item.tags || []), 'tag')

  let message
  if (!enoughData) {
    message = `Esta semana llevas ${n} ${n === 1 ? 'registro' : 'registros'} de 5 para ver un resumen. ` +
      'No pasa nada si son pocos: cada registro cuenta y puedes agregar uno cuando quieras, sin presión.'
  } else {
    const parts = [`Esta semana registraste ${n} momentos.`]
    if (topWords.length) {
      parts.push(`La palabra que más apareció fue «${topWords[0].word}» (${topWords[0].count} ${topWords[0].count === 1 ? 'vez' : 'veces'}).`)
    }
    if (topTags.length) {
      const label = CONTEXT_TAGS.find((tag) => tag.id === topTags[0].tag)?.label || topTags[0].tag
      parts.push(`El contexto más frecuente en tus registros fue «${label}».`)
    }
    parts.push('Son patrones para observar con curiosidad, sin conclusiones definitivas.')
    message = parts.join(' ')
  }

  return {
    n,
    enoughData,
    topWords,
    topTags,
    avgEnergy: average(weekCheckins.map((item) => item.energy)),
    avgPleasantness: average(weekCheckins.map((item) => item.pleasantness)),
    pauses: weekLogs.length,
    sleepNights: weekSleep.length,
    avgSleepQuality: average(weekSleep.map((item) => item.quality)),
    message,
  }
}

// --- Prompt del diario, determinista por día ---

export function promptForDate(dateStr) {
  if (!validDateString(dateStr)) return DIARY_PROMPTS[0]
  const [y, m, d] = dateStr.split('-').map(Number)
  const days = Math.floor(Date.UTC(y, m - 1, d) / 86400000)
  const index = ((days % DIARY_PROMPTS.length) + DIARY_PROMPTS.length) % DIARY_PROMPTS.length
  return DIARY_PROMPTS[index]
}

// --- Recordatorio .ics (texto neutro) ---

const ICS_DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']

function escapeICS(text) {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

function icsDateTime(date) {
  const pad = (num) => String(num).padStart(2, '0')
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `T${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
}

export function buildICS({
  title = 'Pausa EmotiLab',
  time = '18:00',
  days = [1, 2, 3, 4, 5],
  description = 'Una pausa breve para respirar y registrar cómo estás.',
} = {}) {
  const validTime = timeOrNull(time) || '18:00'
  const [hours, minutes] = validTime.split(':').map(Number)
  let validDays = [...new Set((Array.isArray(days) ? days : [])
    .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b)
  if (!validDays.length) validDays = [1, 2, 3, 4, 5]

  const start = new Date()
  start.setHours(hours, minutes, 0, 0)
  while (!validDays.includes(start.getDay()) || start.getTime() <= Date.now()) {
    start.setDate(start.getDate() + 1)
    start.setHours(hours, minutes, 0, 0)
  }
  const end = new Date(start.getTime() + 5 * 60000)
  const stamp = `${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`
  const byDay = validDays.map((d) => ICS_DAYS[d]).join(',')

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EmotiLab//Pausa//ES',
    'BEGIN:VEVENT',
    'UID:pausa-emotilab@emotilab',
    `DTSTAMP:${stamp}`,
    `DTSTART:${icsDateTime(start)}`,
    `DTEND:${icsDateTime(end)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
    `SUMMARY:${escapeICS(title)}`,
    `DESCRIPTION:${escapeICS(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

// --- Jardín: contador que solo crece con cada registro ---

function countOf(value) {
  return Array.isArray(value) ? value.length : 0
}

export function gardenCount({ checkins, diary, diaryEntries, logs, exam, goals } = {}) {
  const pauses = (Array.isArray(logs) ? logs : [])
    .filter((item) => !(isObject(item) && item.demo === true)).length
  const examDays = isObject(exam) && Array.isArray(exam.completedDays)
    ? new Set(exam.completedDays.filter((d) => Number.isInteger(d) && d >= 1 && d <= 7)).size
    : 0
  const completed = isObject(goals) ? countOf(goals.completed) : 0
  const restDays = isObject(goals) && Array.isArray(goals.restDays)
    ? new Set(goals.restDays.filter(validDateString)).size
    : 0
  const total = countOf(checkins) + countOf(diary ?? diaryEntries) + pauses +
    examDays + completed + restDays
  return Math.max(0, Math.floor(total))
}

// --- Estado del programa de exámenes ---

export function examDayStatus(exam) {
  const normalized = normalizeExamProgress(exam)
  const completedDays = normalized ? normalized.completedDays : []
  const completedCount = completedDays.length
  const done = completedCount >= 7
  let nextDay = null
  if (!done) {
    nextDay = [1, 2, 3, 4, 5, 6, 7].find((day) => !completedDays.includes(day)) ?? null
  }
  return { nextDay, done, completedCount }
}
