export const SCENARIOS = [
  {
    id: 'teamwork',
    title: 'El compañero fantasma antes de la entrega',
    tag: 'Trabajo en equipo',
    iconName: 'Users',
    intro: 'Faltan 24 horas para entregar y un compañero desapareció. Practica poner límites sin explotar ni cargar todo tú.',
    practice: 'La próxima vez que trabajes en equipo, acuerda desde el inicio fechas visibles y qué pasa si alguien se atrasa.',
    source: {
      text: 'En equipos de estudiantes, el conflicto por quién aporta qué se relaciona con peor desempeño; sentirse seguro para hablar ayuda a resolverlo.',
      label: 'Estudio con 199 equipos de estudiantes, 2025',
      url: 'https://www.tandfonline.com/doi/full/10.1080/03075079.2025.2509148',
    },
    startNode: 'start',
    nodes: {
      start: {
        sceneTitle: 'Viñeta 1 • Faltan 24 horas',
        story:
          'Mañana entregan el proyecto final. Falta la parte de un compañero y no contesta desde ayer. Sientes presión en el pecho pensando en tu calificación.',
        thoughtBubble: '“¿Y si por su culpa reprobamos todos?”',
        choices: [
          {
            label: 'Mandar reclamo enojado al grupo: “Si no lo subes hoy te sacamos.”',
            nextNode: 'conflict_escalation',
          },
          {
            label: 'No decir nada y hacer su parte de madrugada para evitar problemas.',
            nextNode: 'silent_burnout',
          },
          {
            label: 'Respirar y mandar mensaje claro con hora límite: “Cerramos a las 8 p.m., ¿lo alcanzas o dividimos lo básico?”',
            nextNode: 'assertive_check',
          },
        ],
      },
      conflict_escalation: {
        sceneTitle: 'Viñeta 2 • El chat arde',
        story:
          'Tu compañero responde a la defensiva: “Yo también tengo otras materias, no exageres”. Ahora todos están tensos y nadie avanza.',
        thoughtBubble: '“Esto se salió de control…”',
        choices: [
          {
            label: 'Seguir discutiendo por mensajes hasta demostrar que tienes razón.',
            nextNode: 'end_tense',
          },
          {
            label: 'Pausar 5 minutos, bajar el tono y proponer llamada de 10 min para repartir lo urgente.',
            nextNode: 'end_recovered',
          },
        ],
      },
      silent_burnout: {
        sceneTitle: 'Viñeta 2 • Son las 2:15 a.m.',
        story:
          'Llevas horas haciendo su sección solo. Estás agotado, te arden los ojos y sientes mucho coraje guardado.',
        thoughtBubble: '“Siempre termino cargando todo yo…”',
        choices: [
          {
            label: 'Seguir despierto hasta las 5 a.m. para dejarlo perfecto.',
            nextNode: 'end_burnout',
          },
          {
            label: 'Escribir al resto del equipo temprano para dividir esa parte y dormir al menos 5 horas.',
            nextNode: 'end_balanced',
          },
        ],
      },
      assertive_check: {
        sceneTitle: 'Viñeta 2 • Límite claro sin agresión',
        story:
          'A la hora responde apenado: tuvo un problema familiar, pero alcanza a subir un borrador a las 7 p.m. para que lo integren.',
        thoughtBubble: '“Qué alivio haber preguntado con calma antes de explotar.”',
        choices: [
          {
            label: 'Agradecer el aviso, revisar juntos lo esencial y cerrar a tiempo.',
            nextNode: 'end_optimal',
          },
        ],
      },
      end_tense: {
        isEnding: true,
        outcomeType: 'tense',
        badge: 'Desgaste alto',
        title: 'El pleito consumió más energía que el trabajo',
        summary:
          'Entregaron a las carreras y la relación del equipo quedó tensa; repararla después puede costar más.',
        takeaway:
          'Cuando respondemos desde el pico de enojo, el otro se defiende y se pierde el foco en la solución.',
        impact: { calma: '-3', comunicacion: '-2', energia: '-2' },
      },
      end_recovered: {
        isEnding: true,
        outcomeType: 'recovered',
        badge: 'Rescate a tiempo',
        title: 'Frenaste la bola de nieve',
        summary:
          'Aunque hubo fricción al inicio, hacer una pausa evitó que el conflicto arruinara la entrega.',
        takeaway:
          'Nunca es tarde para bajarle dos rayitas al tono y mover la conversación a soluciones concretas.',
        impact: { calma: '+1', comunicacion: '+2', energia: '0' },
      },
      end_burnout: {
        isEnding: true,
        outcomeType: 'tense',
        badge: 'Sobrecarga evitable',
        title: 'Cumpliste, pero a costa de tu salud',
        summary:
          'Entregaste todo, pero llegaste sin dormir, irritable y reforzando que otros deleguen en ti.',
        takeaway:
          'Sacrificarte en silencio no enseña límites; pedir apoyo a tiempo protege tu descanso.',
        impact: { calma: '-1', comunicacion: '-2', energia: '-3' },
      },
      end_balanced: {
        isEnding: true,
        outcomeType: 'recovered',
        badge: 'Cuidado inteligente',
        title: 'Repartiste la carga antes de colapsar',
        summary:
          'Pediste ayuda al resto del grupo y lograron cerrar lo indispensable sin destruir tu sueño.',
        takeaway:
          'Un equipo es para repartir el peso, incluso en emergencias.',
        impact: { calma: '+2', comunicacion: '+1', energia: '+1' },
      },
      end_optimal: {
        isEnding: true,
        outcomeType: 'optimal',
        badge: 'Un camino que cuidó varias cosas',
        title: 'Asertividad + Límite Sano',
        summary:
          'Comunicaste la urgencia con respeto y pusiste una hora límite clara. Todos colaboraron sin drama.',
        takeaway:
          'Ser amable no quita firmeza: los límites claros bajan la ansiedad de todo el equipo.',
        impact: { calma: '+3', comunicacion: '+3', energia: '+2' },
      },
    },
  },
  {
    id: 'presentation',
    title: 'Mente en blanco frente al salón',
    tag: 'Exposición oral',
    iconName: 'Mic',
    intro: 'Te toca exponer y la mente se pone en blanco. Practica recuperar el hilo sin pelear con tus nervios.',
    practice: 'Prepara tres palabras clave en una tarjeta para tu próxima exposición; no todo el texto, solo el mapa.',
    source: {
      text: 'Sentir ansiedad ante exámenes y exposiciones es frecuente: un metaanálisis la encontró en cerca de la mitad de los estudiantes estudiados.',
      label: 'Ansari e Iqbal, 2025',
      url: 'https://psycnet.apa.org/doi/10.1037/cbs0000473',
    },
    startNode: 'start',
    nodes: {
      start: {
        sceneTitle: 'Viñeta 1 • Sigue tu turno',
        story:
          'Estás parado frente al grupo. El profe dice tu nombre, te tiemblan un poco las manos y sientes que se te olvidó cómo empezar.',
        thoughtBubble: '“Todos van a notar que estoy nervioso…”',
        choices: [
          {
            label: 'Intentar repasar toda tu presentación en la cabeza a mil por hora.',
            nextNode: 'cram_panic',
          },
          {
            label: 'Apoyar bien ambos pies en el piso, soltar una exhalación larga y recordar solo tu primera frase.',
            nextNode: 'grounded_start',
          },
        ],
      },
      cram_panic: {
        sceneTitle: 'Viñeta 2 • Saturación mental',
        story:
          'Al tratar de recordar 15 diapositivas juntas, tu mente se bloquea todavía más y empiezas hablando rapidísimo.',
        thoughtBubble: '“Me estoy trabando…”',
        choices: [
          {
            label: 'Disculparte nervioso y leer toda la pantalla mirando al piso.',
            nextNode: 'end_tense',
          },
          {
            label: 'Frenar 2 segundos, tomar aire y apoyarte en 3 palabras clave de tus notas.',
            nextNode: 'end_recovered',
          },
        ],
      },
      grounded_start: {
        sceneTitle: 'Viñeta 2 • Pregunta sorpresa',
        story:
          'Arrancaste con buen ritmo y ya te sientes más cómodo. A mitad de la expo, alguien hace una pregunta difícil que no esperabas.',
        thoughtBubble: '“¡Ay! Ese dato exacto no lo traigo.”',
        choices: [
          {
            label: 'Inventar una respuesta rápida por miedo a decir que no lo sabes.',
            nextNode: 'end_balanced',
          },
          {
            label: 'Responder con seguridad: “Buen punto, justo lo que investigamos fue X, y ese detalle lo validamos al cierre.”',
            nextNode: 'end_optimal',
          },
        ],
      },
      end_tense: {
        isEnding: true,
        outcomeType: 'tense',
        badge: 'Bloqueo por prisa',
        title: 'La prisa alimentó los nervios',
        summary:
          'Terminaste rápido por querer huir del frente, sintiendo frustración aunque sí sabías el tema.',
        takeaway:
          'Hablar despacio y hacer pausas de 2 segundos se ve seguro ante el público, no como un error.',
        impact: { calma: '-2', comunicacion: '-1', energia: '-1' },
      },
      end_recovered: {
        isEnding: true,
        outcomeType: 'recovered',
        badge: 'Recuperación en vivo',
        title: 'Retomaste el volante en pleno vuelo',
        summary:
          'Darte permiso de frenar 2 segundos te devolvió la voz y cerraste con claridad.',
        takeaway:
          'Tener notas de apoyo con palabras clave es una herramienta inteligente, no debilidad.',
        impact: { calma: '+2', comunicacion: '+2', energia: '+1' },
      },
      end_balanced: {
        isEnding: true,
        outcomeType: 'recovered',
        badge: 'Aprendizaje honesto',
        title: 'Saliste del paso, pero con tensión extra',
        summary:
          'Improvisar bajo presión te puso alerta por si el profe te corregía.',
        takeaway:
          'No necesitas saberlo todo: reconocer qué parte sí investigaste da mucha más credibilidad.',
        impact: { calma: '0', comunicacion: '+1', energia: '0' },
      },
      end_optimal: {
        isEnding: true,
        outcomeType: 'optimal',
        badge: 'Un camino que cuidó varias cosas',
        title: 'Presencia serena y auténtica',
        summary:
          'Controlaste tu cuerpo al inicio y manejaste la pregunta con honestidad profesional. El grupo conectó contigo.',
        takeaway:
          'Darle una pausa al cuerpo puede ayudarte a recuperar el hilo mejor que forzarte a recordar todo de golpe.',
        impact: { calma: '+3', comunicacion: '+3', energia: '+2' },
      },
    },
  },
  {
    id: 'overload',
    title: 'Domingo de 3 parciales y 2 tareas',
    tag: 'Saturación académica',
    iconName: 'Calendar',
    intro: 'Tres parciales, dos tareas y un domingo que no alcanza. Practica salir de la parálisis con micro-pasos.',
    practice: 'Elige hoy una sola prioridad y trabaja en ella 25 minutos; luego pausa 5 sin culpa.',
    source: {
      text: 'El agotamiento emocional es frecuente en universitarios: una revisión de estudios, muchos latinoamericanos, lo estimó en más de la mitad de los estudiantes.',
      label: 'Rosales-Ricardo et al., 2021',
      url: 'https://www.scielo.org.mx/scielo.php?pid=S0185-33252021000200091&script=sci_arttext_plus&tlng=en',
    },
    startNode: 'start',
    nodes: {
      start: {
        sceneTitle: 'Viñeta 1 • Parálisis total',
        story:
          'Abres tu agenda el domingo en la tarde y ves todo acumulado. Te abrumas tanto que terminas 40 minutos en el celular sintiendo culpa.',
        thoughtBubble: '“Es imposible terminar todo esto…”',
        choices: [
          {
            label: 'Hacer una lista de 18 pendientes y exigirte terminar todo hoy sin parar.',
            nextNode: 'perfection_trap',
          },
          {
            label: 'Elegir solo la entrega más próxima y poner un bloque de 2 minutos para abrir el archivo.',
            nextNode: 'momentum_gain',
          },
        ],
      },
      perfection_trap: {
        sceneTitle: 'Viñeta 2 • 11:30 p.m.',
        story:
          'Solo tachaste 2 cosas de las 18 y sientes que fracasaste. Estás pensando en tomar café y seguir hasta las 4 a.m.',
        thoughtBubble: '“Si me duermo siento que no hice nada.”',
        choices: [
          {
            label: 'Seguir de largo toda la noche estudiando cansado.',
            nextNode: 'end_burnout',
          },
          {
            label: 'Cerrar el día eligiendo solo 1 prioridad para mañana temprano y descansar.',
            nextNode: 'end_recovered',
          },
        ],
      },
      momentum_gain: {
        sceneTitle: 'Viñeta 2 • Ya arrancaste',
        story:
          'Esos 2 minutos rompieron el hielo: ya tienes un esquema inicial y la tarea se siente un poco más abordable.',
        thoughtBubble: '“Oye, ya no se ve tan monstruoso.”',
        choices: [
          {
            label: 'Seguir de corrido 4 horas sin tomar agua ni estirarte para aprovechar.',
            nextNode: 'end_balanced',
          },
          {
            label: 'Avanzar en bloques cortos de 25 min con pausas de 5 min para cuidar tu foco.',
            nextNode: 'end_optimal',
          },
        ],
      },
      end_burnout: {
        isEnding: true,
        outcomeType: 'tense',
        badge: 'Agotamiento',
        title: 'Desvelo improductivo',
        summary:
          'El cansancio te dejó con poca claridad y el lunes el examen se sintió mucho más pesado.',
        takeaway:
          'Dormir ayuda a consolidar lo estudiado; desvelarte suele cobrar factura en claridad y energía.',
        impact: { calma: '-2', comunicacion: '0', energia: '-3' },
      },
      end_recovered: {
        isEnding: true,
        outcomeType: 'recovered',
        badge: 'Priorización sana',
        title: 'Soltaste la lista imposible',
        summary:
          'Aceptaste avanzar por bloques reales y dormiste lo suficiente para pensar claro el lunes.',
        takeaway:
          'Hacer 3 cosas importantes bien vale más que sufrir por 18 a medias.',
        impact: { calma: '+2', comunicacion: '+1', energia: '+1' },
      },
      end_balanced: {
        isEnding: true,
        outcomeType: 'recovered',
        badge: 'Buen impulso',
        title: 'Avanzaste mucho, pero olvidaste pausar',
        summary:
          'Terminaste la entrega principal, aunque terminaste con dolor de espalda y ojos cansados.',
        takeaway:
          'Micro-pausas de 5 minutos multiplican tu resistencia mental.',
        impact: { calma: '+2', comunicacion: '+1', energia: '0' },
      },
      end_optimal: {
        isEnding: true,
        outcomeType: 'optimal',
        badge: 'Un camino que cuidó varias cosas',
        title: 'Micro-pasos + Ritmo Sostenible',
        summary:
          'Rompiste la parálisis en 2 minutos y avanzaste por bloques sin quemarte. Llegas descansado a la semana.',
        takeaway:
          'La acción pequeña vence a la perfección paralizante.',
        impact: { calma: '+3', comunicacion: '+2', energia: '+3' },
      },
    },
  },
  {
    id: 'bad_grade',
    title: 'Recibí una calificación más baja de lo esperado',
    tag: 'Calificaciones',
    iconName: 'FileText',
    intro: 'Una calificación baja puede sentirse como un veredicto. Practica leerla como información, no como tu valor.',
    practice: 'En tu próximo examen, revisa la rúbrica y marca un solo tema para reforzar; pide asesoría de 10 minutos.',
    source: {
      text: 'En una universidad pública mexicana, siete de cada diez mujeres y tres de cada diez hombres reportaron mucha ansiedad, según un estudio de la UNAM. No eres la única persona que se siente así.',
      label: 'Jaen-Cortés et al. (UNAM), 2020',
      url: 'https://revistas.unam.mx/index.php/rlmc/article/download/79745/70322/',
    },
    startNode: 'start',
    nodes: {
      start: {
        sceneTitle: 'Viñeta 1 • El golpe en la plataforma',
        story:
          'Abres la plataforma y ves un 5.8 en una materia que sentías que habías estudiado. Sientes un nudo en el estómago y ganas de rendirte.',
        thoughtBubble: '“No sirvo para esta carrera…”',
        choices: [
          {
            label: 'Cerrar la computadora enojado y darte por vencido con la materia.',
            nextNode: 'self_attack',
          },
          {
            label: 'Hacer una pausa para respirar y revisar en qué sección perdiste puntos.',
            nextNode: 'review_calm',
          },
        ],
      },
      self_attack: {
        sceneTitle: 'Viñeta 2 • Rumiación nocturna',
        story:
          'Llevas toda la tarde comparándote con tus compañeros y evitando estudiar para la siguiente clase.',
        thoughtBubble: '“Todos van mejor que yo.”',
        choices: [
          {
            label: 'Aislarte y no preguntar nada en clase por vergüenza.',
            nextNode: 'end_tense',
          },
          {
            label: 'Escribirle a un amigo de confianza o tutor para revisar qué falló.',
            nextNode: 'end_recovered',
          },
        ],
      },
      review_calm: {
        sceneTitle: 'Viñeta 2 • Datos reales vs. culpa',
        story:
          'Al revisar la rúbrica notas que el 70% de los errores fueron en un solo tema práctico y aún queda el proyecto final.',
        thoughtBubble: '“Ok, sí tiene arreglo si ataco este tema.”',
        choices: [
          {
            label: 'Intentar recuperar todo solo en silencio sin preguntar dudas.',
            nextNode: 'end_balanced',
          },
          {
            label: 'Pedir 10 minutos de asesoría al profe para validar tus dudas de ese tema.',
            nextNode: 'end_optimal',
          },
        ],
      },
      end_tense: {
        isEnding: true,
        outcomeType: 'tense',
        badge: 'Autocrítica dura',
        title: 'Confundiste una nota con tu valor',
        summary:
          'El miedo a volver a fallar te paralizó dos semanas más y se acumuló el temario.',
        takeaway:
          'Una calificación mide un examen específico en un día específico, nunca tu capacidad completa.',
        impact: { calma: '-3', comunicacion: '-1', energia: '-2' },
      },
      end_recovered: {
        isEnding: true,
        outcomeType: 'recovered',
        badge: 'Reencuadre apoyado',
        title: 'Saliste del aislamiento a tiempo',
        summary:
          'Hablarlo te ayudó a notar que no eras el único batallando con ese tema y retomaste el plan.',
        takeaway:
          'Compartir dudas académicas quita la vergüenza y acelera soluciones.',
        impact: { calma: '+2', comunicacion: '+2', energia: '+1' },
      },
      end_balanced: {
        isEnding: true,
        outcomeType: 'recovered',
        badge: 'Resiliencia práctica',
        title: 'Enfocaste el esfuerzo donde tocaba',
        summary:
          'Identificaste el tema débil y mejoraste tu método, aunque te costó un poco más de tiempo solo.',
        takeaway:
          'Separar emoción de retroalimentación convierte un tropiezo en mapa.',
        impact: { calma: '+2', comunicacion: '0', energia: '+1' },
      },
      end_optimal: {
        isEnding: true,
        outcomeType: 'optimal',
        badge: 'Un camino que cuidó varias cosas',
        title: 'Mentalidad de crecimiento en acción',
        summary:
          'Regulaste la frustración inicial, leíste la rúbrica con cabeza fría y pediste asesoría puntual.',
        takeaway:
          'La retroalimentación duele un rato, pero pedir orientación a tiempo cambia todo el semestre.',
        impact: { calma: '+3', comunicacion: '+3', energia: '+2' },
      },
    },
  },
  {
    id: 'thesis_block',
    title: 'Bloqueo con la tesis o proyecto largo',
    tag: 'Proyecto largo',
    iconName: 'BookOpen',
    intro: 'La hoja en blanco lleva semanas mirándote. Practica vencer el perfeccionismo con un borrador feo y breve.',
    practice: 'Escribe hoy cinco renglones sin corregir nada. Mañana, otros cinco. Así se construye.',
    source: {
      text: 'Postergar rara vez es flojera: suele relacionarse con miedo a hacerlo mal y con la incomodidad de la tarea, según la Asociación Americana de Psicología.',
      label: 'APA, procrastinación',
      url: 'https://www.apa.org/monitor/2010/09/procrastination',
    },
    startNode: 'start',
    nodes: {
      start: {
        sceneTitle: 'Viñeta 1 • La hoja en blanco',
        story:
          'Tienes que avanzar en tu tesis o protocolo. Llevas 3 semanas posponiéndolo porque sientes que debe quedar perfecto desde el primer párrafo.',
        thoughtBubble: '“Si no me siento inspirado, mejor ni lo abro.”',
        choices: [
          {
            label: 'Esperar a tener un sábado entero libre y con mucha inspiración.',
            nextNode: 'all_or_nothing',
          },
          {
            label: 'Escribir un “borrador feo” de 5 renglones en 2 minutos sin corregir nada.',
            nextNode: 'tiny_outline',
          },
        ],
      },
      all_or_nothing: {
        sceneTitle: 'Viñeta 2 • Otra semana sin avance',
        story:
          'El sábado perfecto nunca llegó y tu asesor te pide avances para el martes. Ahora sientes culpa y pánico.',
        thoughtBubble: '“Voy a quedar fatal con mi asesor…”',
        choices: [
          {
            label: 'Cancelar la asesoría inventando una excusa para ganar tiempo.',
            nextNode: 'end_burnout',
          },
          {
            label: 'Aceptar llevar un índice incompleto y 3 dudas concretas a la cita.',
            nextNode: 'end_recovered',
          },
        ],
      },
      tiny_outline: {
        sceneTitle: 'Viñeta 2 • El hielo se rompió',
        story:
          'Esos 5 renglones desordenados destrabaron tu mente y ya llevas media página escrita.',
        thoughtBubble: '“Editar algo imperfecto es mil veces más fácil que mirar la hoja en blanco.”',
        choices: [
          {
            label: 'Dejarlo guardado sin fecha para la siguiente sesión.',
            nextNode: 'end_balanced',
          },
          {
            label: 'Agendar 20 minutos diarios fijos de borrador + enviar avance al asesor.',
            nextNode: 'end_optimal',
          },
        ],
      },
      end_burnout: {
        isEnding: true,
        outcomeType: 'tense',
        badge: 'Ciclo de evitación',
        title: 'Evitar calma hoy, pero multiplica el miedo mañana',
        summary:
          'Cancelar la cita alivió un momento, pero la preocupación puede volver más fuerte la semana siguiente.',
        takeaway:
          'La procrastinación rara vez es flojera; casi siempre es miedo a no hacerlo perfecto.',
        impact: { calma: '-3', comunicacion: '-2', energia: '-1' },
      },
      end_recovered: {
        isEnding: true,
        outcomeType: 'recovered',
        badge: 'Valentía imperfecta',
        title: 'Fuiste con lo que tenías y avanzaste',
        summary:
          'Tu asesor agradeció ver dudas reales y te ayudó a ordenar los siguientes pasos.',
        takeaway:
          'Muchas personas asesoras pueden orientar mejor con un esquema incompleto que sin ninguna señal.',
        impact: { calma: '+2', comunicacion: '+2', energia: '+1' },
      },
      end_balanced: {
        isEnding: true,
        outcomeType: 'recovered',
        badge: 'Primer paso dado',
        title: 'Rompiste la hoja en blanco',
        summary:
          'Ya viste que el truco del borrador feo funciona; solo falta darle continuidad.',
        takeaway:
          'La acción crea motivación, casi nunca al revés.',
        impact: { calma: '+2', comunicacion: '+1', energia: '+1' },
      },
      end_optimal: {
        isEnding: true,
        outcomeType: 'optimal',
        badge: 'Un camino que cuidó varias cosas',
        title: 'Constancia ligera vence al perfeccionismo',
        summary:
          'Soltaste la presión de hacerlo perfecto a la primera y convertiste un monstruo en bloques de 20 minutos.',
        takeaway:
          'Primero existe el borrador imperfecto; después se pule.',
        impact: { calma: '+3', comunicacion: '+3', energia: '+2' },
      },
    },
  },
  {
    id: 'sleep_debt',
    title: 'Dormir o seguir: la noche antes del parcial',
    tag: 'Sueño y desvelo',
    iconName: 'MoonStar',
    intro: 'Son las 11:40 p.m., mañana hay parcial y tu cuerpo ya pide cama. ¿Qué haces con la última hora?',
    practice: 'Esta semana prueba una hora de acostarte parecida dos noches seguidas y nota cómo amanece tu energía.',
    source: {
      text: 'Cuidar el sueño en la universidad también puede ayudar al ánimo y a la ansiedad, según una revisión de estudios con estudiantes de 18 a 24 años.',
      label: 'Chandler et al., 2022',
      url: 'https://wrap.warwick.ac.uk/id/eprint/169915/',
    },
    startNode: 'start',
    nodes: {
      start: {
        sceneTitle: 'Viñeta 1 • 11:40 p.m.',
        story:
          'Llevas dos noches durmiendo poco. Te falta repasar un tema del parcial de mañana y los ojos ya se te cierran. En la cocina hay café y una bebida energética que compraste “por si acaso”.',
        thoughtBubble: '“Si me duermo, siento que estoy perdiendo tiempo de estudio…”',
        choices: [
          { label: 'Tomar la bebida energética y seguir hasta las 3 a.m. repasando todo.', nextNode: 'energy_drink' },
          { label: 'Repasar solo los puntos clave 25 minutos, dejar todo listo y dormir.', nextNode: 'key_points' },
          { label: 'Quedarte en la cama viendo videos “para relajarme” sin hora de parar.', nextNode: 'scroll_bed' },
        ],
      },
      energy_drink: {
        sceneTitle: 'Viñeta 2 • 2:30 a.m.',
        story:
          'La cafeína te mantuvo despierta o despierto, pero ahora el corazón va rápido, relees el mismo párrafo tres veces y retienes poco. El parcial es en cinco horas.',
        thoughtBubble: '“Estoy despierto, pero mi cabeza ya no da…”',
        choices: [
          { label: 'Tomar otro café al amanecer y entrar directo al examen sin dormir nada.', nextNode: 'end_tense' },
          { label: 'Cerrar todo, dormir lo que queda y repasar tus notas clave al despertar.', nextNode: 'end_recovered' },
        ],
      },
      key_points: {
        sceneTitle: 'Viñeta 2 • Mañana del parcial',
        story:
          'Dormiste unas seis horas. No repasaste el último tema a fondo, pero llegas con la mente más clara y recuerdas bien lo que sí estudiaste en la semana.',
        thoughtBubble: '“No sé todo, pero lo que sé, lo sé con claridad.”',
        choices: [
          { label: 'Antes de entrar, compararte con quien dice que estudió toda la noche y angustiarte.', nextNode: 'end_balanced' },
          { label: 'Respirar lento, leer el examen completo primero y empezar por lo que dominas.', nextNode: 'end_optimal' },
        ],
      },
      scroll_bed: {
        sceneTitle: 'Viñeta 2 • 1:50 a.m.',
        story:
          '“Solo un video más” se convirtió en dos horas. No estudiaste ni descansaste, y la culpa te tiene dando vueltas en la cama.',
        thoughtBubble: '“Ni una cosa ni la otra…”',
        choices: [
          { label: 'Seguir scrolleando hasta quedarte dormido con el celular en la mano.', nextNode: 'end_burnout' },
          { label: 'Dejar el celular lejos, anotar en un papel tu plan de repaso de mañana y apagar la luz.', nextNode: 'end_recovered' },
        ],
      },
      end_tense: {
        isEnding: true, outcomeType: 'tense', badge: 'Desgaste alto',
        title: 'Llegaste despierto, pero sin claridad',
        summary: 'En el examen te costó concentrarte y recordar, aunque habías pasado la noche frente a los apuntes.',
        takeaway: 'Estar despierto no es lo mismo que estar listo: dormir ayuda a fijar lo aprendido y a pensar con claridad.',
        impact: { calma: '-2', comunicacion: '0', energia: '-3' },
      },
      end_burnout: {
        isEnding: true, outcomeType: 'tense', badge: 'Ni descanso ni estudio',
        title: 'La pantalla se quedó con tu noche',
        summary: 'Amaneciste cansado y con la sensación de haber perdido la noche, lo que sube la ansiedad antes del parcial.',
        takeaway: 'Si vas a descansar, descansa de verdad: celular lejos y luz apagada cuidan más que “relajarte” scrolleando.',
        impact: { calma: '-2', comunicacion: '0', energia: '-2' },
      },
      end_recovered: {
        isEnding: true, outcomeType: 'recovered', badge: 'Rescate a tiempo',
        title: 'Cortaste la noche antes de que te cortara a ti',
        summary: 'Dormir aunque sea unas horas te dio más claridad que seguir forzando el repaso.',
        takeaway: 'Nunca es tarde para proteger el sueño que queda: incluso una noche corta rinde más que cero descanso.',
        impact: { calma: '+1', comunicacion: '0', energia: '+2' },
      },
      end_balanced: {
        isEnding: true, outcomeType: 'recovered', badge: 'Buen descanso, comparación dura',
        title: 'Dormiste bien, pero te comparaste',
        summary: 'Tu cuerpo llegó listo; la comparación con otros te robó un poco de calma al entrar.',
        takeaway: 'Cada quien estudia distinto. Tu descanso también fue parte de tu preparación.',
        impact: { calma: '0', comunicacion: '0', energia: '+2' },
      },
      end_optimal: {
        isEnding: true, outcomeType: 'optimal', badge: 'Un camino que cuidó varias cosas',
        title: 'Repaso clave + sueño protegido',
        summary: 'Priorizaste lo importante, dormiste y entraste con estrategia: primero lo que dominas.',
        takeaway: 'Dormir también es estudiar: tu cerebro ordena lo aprendido mientras descansas.',
        impact: { calma: '+3', comunicacion: '+1', energia: '+3' },
      },
    },
  },
  {
    id: 'phone_scroll',
    title: 'El celular no me suelta y la tarea espera',
    tag: 'Procrastinación y redes',
    iconName: 'Smartphone',
    intro: 'Ibas a empezar la tarea hace una hora. El celular ganó esa ronda; la siguiente la decides tú.',
    practice: 'Prueba un bloque de 15 minutos con el celular en otro cuarto y nota qué pasa con tu concentración.',
    source: {
      text: 'Cuando el uso del celular se vuelve difícil de soltar, también es más probable postergar las tareas, según un metaanálisis con miles de estudiantes. No es falta de carácter: es un hábito que se puede entrenar.',
      label: 'Hidalgo-Fuentes, 2022',
      url: 'https://eric.ed.gov/?id=EJ1358862',
    },
    startNode: 'start',
    nodes: {
      start: {
        sceneTitle: 'Viñeta 1 • “Solo reviso un mensaje”',
        story:
          'Te sentaste a hacer la tarea que vence mañana. Revisaste un mensaje “rapidísimo” y, sin darte cuenta, pasó una hora entre videos, memes y perfiles. La hoja sigue en blanco y la culpa ya llegó.',
        thoughtBubble: '“Ya perdí la tarde, ¿para qué empiezo?”',
        choices: [
          { label: 'Seguir en el celular un rato más para “ahora sí” concentrarte después.', nextNode: 'more_scroll' },
          { label: 'Castigarte: nada de descanso hasta terminar todo, aunque sean las 2 a.m.', nextNode: 'punish' },
          { label: 'Dejar el celular en otro cuarto y trabajar 15 minutos solo en la primera parte.', nextNode: 'small_block' },
        ],
      },
      more_scroll: {
        sceneTitle: 'Viñeta 2 • Ya es de noche',
        story:
          'La hora se hizo tres. Ahora la tarea se siente enorme, estás cansado y cada video te deja más inquieto que el anterior.',
        thoughtBubble: '“Mañana voy a sufrir por esto…”',
        choices: [
          { label: 'Darte por vencido hoy y entregar lo que salga mañana a la carrera.', nextNode: 'end_tense' },
          { label: 'Rescatar la noche: 25 minutos de avance real y luego a dormir.', nextNode: 'end_recovered' },
        ],
      },
      punish: {
        sceneTitle: 'Viñeta 2 • Modo castigo',
        story:
          'Llevas dos horas sin moverte ni tomar agua, avanzando a la fuerza. Terminas algo, pero odiando la materia y con la cabeza explotando.',
        thoughtBubble: '“Así aprendo… ¿o solo me estoy quemando?”',
        choices: [
          { label: 'Seguir sin pausas hasta terminar perfecto, aunque amanezca.', nextNode: 'end_burnout' },
          { label: 'Pausar 10 minutos, comer algo y cerrar con una versión suficiente por hoy.', nextNode: 'end_balanced' },
        ],
      },
      small_block: {
        sceneTitle: 'Viñeta 2 • 15 minutos después',
        story:
          'Sin el celular cerca, los primeros minutos costaron, pero ya tienes el esquema y media introducción. La tarea ya no se ve imposible.',
        thoughtBubble: '“Oye… sí pude. ¿Otro bloque?”',
        choices: [
          { label: 'Premiarte revisando el celular “sin límite” y perder el ritmo otra vez.', nextNode: 'end_balanced' },
          { label: 'Otro bloque de 25 minutos y una pausa programada para revisar mensajes.', nextNode: 'end_optimal' },
        ],
      },
      end_tense: {
        isEnding: true, outcomeType: 'tense', badge: 'La culpa ganó la noche',
        title: 'Entregar a la carrera también cuesta calma',
        summary: 'La tarea salió a medias y la mañana siguiente empezó con prisa y vergüenza.',
        takeaway: 'Postergar alivia un momento, pero la presión regresa más grande. Un bloque chiquito rompe el ciclo.',
        impact: { calma: '-2', comunicacion: '0', energia: '-2' },
      },
      end_burnout: {
        isEnding: true, outcomeType: 'tense', badge: 'Castigo que quema',
        title: 'Terminaste, pero a costa de ti',
        summary: 'La entrega quedó, pero el cansancio y el enojo contigo te acompañaron días.',
        takeaway: 'Castigarte no te hace más constante; te hace temerle más a la próxima tarea.',
        impact: { calma: '-2', comunicacion: '-1', energia: '-3' },
      },
      end_recovered: {
        isEnding: true, outcomeType: 'recovered', badge: 'Rescate a tiempo',
        title: '25 minutos cambiaron la noche',
        summary: 'No terminaste todo, pero avanzaste lo esencial y dormiste sin la culpa completa.',
        takeaway: 'Un avance pequeño y real vale más que esperar el momento perfecto.',
        impact: { calma: '+1', comunicacion: '0', energia: '+1' },
      },
      end_balanced: {
        isEnding: true, outcomeType: 'recovered', badge: 'Avance con tropiezo',
        title: 'Arrancaste, aunque el celular volvió',
        summary: 'Comprobaste que puedes concentrarte; solo falta cuidar también las pausas.',
        takeaway: 'Las pausas con hora de regreso ayudan más que las pausas sin límite.',
        impact: { calma: '+1', comunicacion: '0', energia: '0' },
      },
      end_optimal: {
        isEnding: true, outcomeType: 'optimal', badge: 'Un camino que cuidó varias cosas',
        title: 'Bloques cortos, celular lejos, pausas con plan',
        summary: 'Avanzaste en serio sin castigarte y el celular dejó de mandar en tu tarde.',
        takeaway: 'No necesitas fuerza de voluntad infinita: necesitas fricción a tu favor, como dejar el celular en otro cuarto.',
        impact: { calma: '+3', comunicacion: '+1', energia: '+2' },
      },
    },
  },
  {
    id: 'work_study',
    title: 'Trabajo, clases y la renta: no alcanza el día',
    tag: 'Dinero y trabajo-estudio',
    iconName: 'Wallet',
    intro: 'Tu jefe pide horas extra justo en semana de parciales y la renta no espera. ¿Cómo cuidas tu dinero y tu salud?',
    practice: 'Anota tus horas reales de trabajo y estudio de esta semana; ver el mapa completo ayuda a negociar.',
    source: {
      text: 'Trabajar muchas horas se ha relacionado con peor sueño y más síntomas depresivos en universitarios, sobre todo cuando hay tensión por el dinero. No es solo organizarse mejor.',
      label: 'Peltz et al., 2020',
      url: 'https://www.researchgate.net/publication/338630067_The_role_of_financial_strain_in_college_students%27_work_hours_sleep_and_mental_health',
    },
    startNode: 'start',
    nodes: {
      start: {
        sceneTitle: 'Viñeta 1 • El mensaje del jefe',
        story:
          'Trabajas medio tiempo para pagar renta y transporte. Justo en semana de parciales, tu jefe te pide cubrir turnos extra “solo esta semana”. El dinero hace falta, pero ya duermes poco.',
        thoughtBubble: '“Si digo que no, ¿me corren? Si digo que sí, ¿reprobo?”',
        choices: [
          { label: 'Aceptar todo sin decir nada y estudiar de madrugada como puedas.', nextNode: 'accept_all' },
          { label: 'Renunciar en caliente por mensaje, sin plan para la renta.', nextNode: 'quit_hot' },
          { label: 'Explicar tu semana de parciales y negociar: menos horas esta semana, repongo la siguiente.', nextNode: 'negotiate' },
        ],
      },
      accept_all: {
        sceneTitle: 'Viñeta 2 • Jueves, 1 a.m.',
        story:
          'Saliste del trabajo a las 11, estudiaste con café y dormiste tres horas. En clase no retienes nada y te sientes irritable con todos.',
        thoughtBubble: '“Estoy cumpliendo en todo… a medias y agotado.”',
        choices: [
          { label: 'Seguir así el resto del semestre, total “así es la vida adulta”.', nextNode: 'end_burnout' },
          { label: 'Buscar apoyos: comedor universitario, beca o tutoría para bajar la carga un poco.', nextNode: 'end_recovered' },
        ],
      },
      quit_hot: {
        sceneTitle: 'Viñeta 2 • Sin ingreso',
        story:
          'Renunciaste y sentiste alivio un día. Al tercero, la renta y el transporte te tienen más ansioso que antes, buscando trabajo a la carrera.',
        thoughtBubble: '“Salí de un problema y entré a otro…”',
        choices: [
          { label: 'Aceptar el primer trabajo que aparezca, aunque pague menos y quede lejos.', nextNode: 'end_tense' },
          { label: 'Hablar con tu familia o amistades y armar un plan puente mientras buscas con calma.', nextNode: 'end_balanced' },
        ],
      },
      negotiate: {
        sceneTitle: 'Viñeta 2 • La respuesta',
        story:
          'Tu jefe acepta bajar tus horas esta semana si cubres un turno el fin de semana siguiente. No es perfecto, pero respiras: podrás estudiar y dormir algo.',
        thoughtBubble: '“Pedir no me costó el trabajo. Qué alivio.”',
        choices: [
          { label: 'Usar el tiempo libre para agarrar otro trabajo temporal “por si acaso”.', nextNode: 'end_balanced' },
          { label: 'Proteger esas horas para estudiar y dormir, y anotar el acuerdo por mensaje.', nextNode: 'end_optimal' },
        ],
      },
      end_burnout: {
        isEnding: true, outcomeType: 'tense', badge: 'Sobrecarga sostenida',
        title: 'Cumplir en todo, a costa de tu salud',
        summary: 'El dinero llegó, pero el agotamiento empezó a cobrar en notas, ánimo y cuerpo.',
        takeaway: 'Trabajar y estudiar es admirable, pero sin descanso el cuerpo pasa la factura.',
        impact: { calma: '-2', comunicacion: '-1', energia: '-3' },
      },
      end_tense: {
        isEnding: true, outcomeType: 'tense', badge: 'Decisión en caliente',
        title: 'La urgencia decidió por ti',
        summary: 'El nuevo trabajo te deja menos tiempo y dinero que el anterior.',
        takeaway: 'En temas de dinero y trabajo, una pausa para pensar protege más que reaccionar en el pico de enojo.',
        impact: { calma: '-2', comunicacion: '-1', energia: '-1' },
      },
      end_recovered: {
        isEnding: true, outcomeType: 'recovered', badge: 'Apoyos que alivian',
        title: 'Pedir apoyo también es estrategia',
        summary: 'El comedor y una beca parcial bajaron tu gasto y pudiste recortar horas sin quedarte sin renta.',
        takeaway: 'Usar los apoyos de tu universidad no es debilidad: están para estudiantes como tú.',
        impact: { calma: '+2', comunicacion: '+2', energia: '+1' },
      },
      end_balanced: {
        isEnding: true, outcomeType: 'recovered', badge: 'Puente construido',
        title: 'No fue perfecto, pero hubo plan',
        summary: 'Con ayuda cercana y acuerdos claros, la semana pesada no se convirtió en crisis.',
        takeaway: 'Contar tu situación a tiempo abre opciones que en silencio no existen.',
        impact: { calma: '+1', comunicacion: '+2', energia: '0' },
      },
      end_optimal: {
        isEnding: true, outcomeType: 'optimal', badge: 'Un camino que cuidó varias cosas',
        title: 'Negociaste sin soltar tu salud',
        summary: 'Comunicaste tu límite con tiempo, protegiste estudio y sueño, y el trabajo siguió.',
        takeaway: 'Pedir un ajuste concreto y temporal suele funcionar mejor que aguantar en silencio.',
        impact: { calma: '+3', comunicacion: '+3', energia: '+2' },
      },
    },
  },
  {
    id: 'homesick',
    title: 'Lejos de casa: todos parecen ya tener su grupo',
    tag: 'Soledad y adaptación',
    iconName: 'Home',
    intro: 'Llegaste de otra ciudad y el grupo ya se conoce. Extrañar casa no te hace débil: es parte de adaptarte.',
    practice: 'Esta semana saluda a una persona de tu clase por su nombre o quédate 10 minutos después de una actividad.',
    source: {
      text: 'Extrañar casa puede incluir tristeza, pensamientos constantes sobre tu familia y ganas de aislarte; adaptarse suele tomar tiempo.',
      label: 'Stroebe et al., 2015',
      url: 'https://services.unimelb.edu.au/counsel/resources/life-transitions/homesickness',
    },
    startNode: 'start',
    nodes: {
      start: {
        sceneTitle: 'Viñeta 1 • Viernes en el cuarto rentado',
        story:
          'Es tu primer semestre lejos de casa. Tus compañeros salieron en grupo y nadie te invitó; en redes, tus amigos de tu ciudad se ven felices. Llevas tres fines de semana encerrado viendo series.',
        thoughtBubble: '“Quizá elegí mal al venirme… aquí no encajo.”',
        choices: [
          { label: 'Quedarte encerrado todo el fin de semana y no contestar mensajes.', nextNode: 'isolate' },
          { label: 'Regresar a casa cada fin de semana, aunque sean 5 horas de camión.', nextNode: 'go_home' },
          { label: 'Ir 30 minutos a la actividad del taller que te llamó la atención, sin obligarte a quedarte.', nextNode: 'small_step' },
        ],
      },
      isolate: {
        sceneTitle: 'Viñeta 2 • Lunes otra vez',
        story:
          'El encierro te dejó más triste y en clase te cuesta acercarte. Cada día que pasa, hablar con alguien se siente más difícil.',
        thoughtBubble: '“Entre menos salgo, menos quiero salir…”',
        choices: [
          { label: 'Seguir así y esperar a que “se te pase” solo con el tiempo.', nextNode: 'end_tense' },
          { label: 'Contarle a tu familia o a una amistad cómo te sientes y pedir ideas para salir esta semana.', nextNode: 'end_recovered' },
        ],
      },
      go_home: {
        sceneTitle: 'Viñeta 2 • Domingo en el camión',
        story:
          'En casa te sientes querido y comes rico, pero el regreso cada domingo duele igual y en tu nueva ciudad no has construido nada todavía.',
        thoughtBubble: '“En casa soy yo; aquí sigo siendo visita.”',
        choices: [
          { label: 'Seguir yendo cada semana y no intentar nada en tu ciudad nueva.', nextNode: 'end_balanced' },
          { label: 'Alternar: un fin en casa, otro para crear tu rutina y conocer un lugar nuevo.', nextNode: 'end_optimal' },
        ],
      },
      small_step: {
        sceneTitle: 'Viñeta 2 • En el taller',
        story:
          'Fuiste media hora. No hiciste “tu grupo” de golpe, pero una compañera te preguntó tu nombre y te contó de un café cerca de la facultad.',
        thoughtBubble: '“No fue magia, pero fue un comienzo.”',
        choices: [
          { label: 'No volver porque “no pasó nada especial” la primera vez.', nextNode: 'end_balanced' },
          { label: 'Volver la próxima semana y proponer ese café después de clase.', nextNode: 'end_optimal' },
        ],
      },
      end_tense: {
        isEnding: true, outcomeType: 'tense', badge: 'Aislamiento que crece',
        title: 'El encierro hizo más grande la soledad',
        summary: 'Sin darte cuenta, las semanas pasaron y la universidad se siente cada vez más ajena.',
        takeaway: 'La soledad se alimenta del aislamiento; un paso chiquito hacia afuera puede frenarla.',
        impact: { calma: '-3', comunicacion: '-2', energia: '-1' },
      },
      end_recovered: {
        isEnding: true, outcomeType: 'recovered', badge: 'Hablarlo ayudó',
        title: 'Nombrarlo te sacó del cuarto',
        summary: 'Contarlo no resolvió todo, pero te dio compañía y un plan para la semana.',
        takeaway: 'Extrañar casa es humano. Decirlo en voz alta suele abrir puertas.',
        impact: { calma: '+2', comunicacion: '+2', energia: '+1' },
      },
      end_balanced: {
        isEnding: true, outcomeType: 'recovered', badge: 'Adaptación en proceso',
        title: 'Un pie en cada lugar, por ahora',
        summary: 'Sigues extrañando, pero ya hay pequeñas señales de que tu nueva ciudad también puede ser tuya.',
        takeaway: 'Adaptarse no es de un día para otro: es ir sumando lugares y personas conocidas.',
        impact: { calma: '+1', comunicacion: '+1', energia: '0' },
      },
      end_optimal: {
        isEnding: true, outcomeType: 'optimal', badge: 'Un camino que cuidó varias cosas',
        title: 'Raíces nuevas sin soltar las de casa',
        summary: 'Mantuviste el vínculo con tu familia y empezaste a construir el tuyo aquí, paso a paso.',
        takeaway: 'Pertenecer se construye con repetición amable: volver, saludar, quedarte un rato más.',
        impact: { calma: '+3', comunicacion: '+3', energia: '+2' },
      },
    },
  },
  {
    id: 'comparison',
    title: 'Todos avanzan menos yo: redes y perfeccionismo',
    tag: 'Comparación social',
    iconName: 'Sparkles',
    intro: 'Ves logros ajenos en redes justo después de un mal día. Tu mente compara tu detrás de cámaras con su mejor foto.',
    practice: 'Anota tres hechos concretos de tu semana, sin compararlos con nadie. Tu avance también cuenta.',
    source: {
      text: 'Cada vez más estudiantes sienten que los demás esperan perfección de ellos, según un análisis de más de 40 mil universitarios entre 1989 y 2016. Una calificación no resume tu valor.',
      label: 'Curran y Hill, 2019',
      url: 'https://researchonline.lse.ac.uk/id/eprint/101352/',
    },
    startNode: 'start',
    nodes: {
      start: {
        sceneTitle: 'Viñeta 1 • Scroll después de un mal día',
        story:
          'Te fue regular en un examen. Abres redes y ves a una compañera con beca, otro con pasantía, otra viajando. Tu semana, en comparación, se siente como un fracaso total.',
        thoughtBubble: '“Todos tienen su vida resuelta menos yo…”',
        choices: [
          { label: 'Seguir revisando perfiles una hora, comparando cada logro con tu vida.', nextNode: 'deep_scroll' },
          { label: 'Exigirte rehacer tu plan completo hoy para “alcanzarlos” sin descansar.', nextNode: 'overplan' },
          { label: 'Silenciar esas cuentas por hoy y escribir tres hechos reales de tu semana.', nextNode: 'facts' },
        ],
      },
      deep_scroll: {
        sceneTitle: 'Viñeta 2 • Una hora después',
        story:
          'Ahora no solo te sientes atrás en la escuela: también en dinero, cuerpo y vida social. La comparación se expandió a todo.',
        thoughtBubble: '“¿En qué momento me quedé tan atrás?”',
        choices: [
          { label: 'Seguir hasta dormirte con esa sensación y despertar igual.', nextNode: 'end_tense' },
          { label: 'Cerrar la app, salir a caminar y mandarle mensaje a una amistad real.', nextNode: 'end_recovered' },
        ],
      },
      overplan: {
        sceneTitle: 'Viñeta 2 • Plan imposible',
        story:
          'Hiciste una lista de 20 metas para “ponerte al nivel” esta semana. Solo verla te abruma y no empiezas ninguna.',
        thoughtBubble: '“Si no es todo, no es nada…”',
        choices: [
          { label: 'Abandonar el plan completo y sentirte peor por no cumplirlo.', nextNode: 'end_burnout' },
          { label: 'Quedarte con una sola meta chiquita y posible para mañana.', nextNode: 'end_balanced' },
        ],
      },
      facts: {
        sceneTitle: 'Viñeta 2 • Tu semana, en hechos',
        story:
          'Escribiste: entregué el proyecto, ayudé a mi mamá, dormí mejor dos noches. No es la vida de nadie en redes, pero es tu avance real.',
        thoughtBubble: '“No estoy donde quiero, pero tampoco estoy en cero.”',
        choices: [
          { label: 'Volver a abrir redes “solo para ver” y compararte otra vez.', nextNode: 'end_balanced' },
          { label: 'Elegir tu siguiente paso según tu propio punto de partida, no el de otros.', nextNode: 'end_optimal' },
        ],
      },
      end_tense: {
        isEnding: true, outcomeType: 'tense', badge: 'Comparación que duele',
        title: 'Su mejor foto contra tu peor día',
        summary: 'La comparación te robó el descanso y la confianza, sin darte ningún plan útil.',
        takeaway: 'En redes ves versiones editadas. Comparar tu proceso con eso casi siempre sale injusto.',
        impact: { calma: '-3', comunicacion: '-1', energia: '-2' },
      },
      end_burnout: {
        isEnding: true, outcomeType: 'tense', badge: 'Perfeccionismo que paraliza',
        title: 'El plan perfecto que no empezó',
        summary: 'Exigirte todo de golpe te dejó sin avanzar en nada y con más culpa.',
        takeaway: '“Suficientemente bueno y hecho” avanza más que “perfecto y pospuesto”.',
        impact: { calma: '-2', comunicacion: '0', energia: '-2' },
      },
      end_recovered: {
        isEnding: true, outcomeType: 'recovered', badge: 'Rescate a tiempo',
        title: 'Cerraste la app y volviste a tu vida',
        summary: 'Caminar y hablar con alguien real te devolvió perspectiva.',
        takeaway: 'Cuando la comparación duele, el antídoto suele estar fuera de la pantalla.',
        impact: { calma: '+2', comunicacion: '+2', energia: '+1' },
      },
      end_balanced: {
        isEnding: true, outcomeType: 'recovered', badge: 'Avance honesto',
        title: 'Un paso posible vale más que veinte perfectos',
        summary: 'Bajaste la exigencia a algo real y empezaste a moverte otra vez.',
        takeaway: 'Tu ritmo no tiene que parecerse al de nadie para ser válido.',
        impact: { calma: '+1', comunicacion: '+1', energia: '+1' },
      },
      end_optimal: {
        isEnding: true, outcomeType: 'optimal', badge: 'Un camino que cuidó varias cosas',
        title: 'Tu punto de partida, tu siguiente paso',
        summary: 'Miraste tus hechos, soltaste la comparación y elegiste avanzar a tu manera.',
        takeaway: 'Compararte con tu yo de antes informa; compararte con redes casi siempre castiga.',
        impact: { calma: '+3', comunicacion: '+2', energia: '+2' },
      },
    },
  },
]
