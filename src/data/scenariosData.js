export const SCENARIOS = [
  {
    id: 'teamwork',
    title: 'El compañero fantasma antes de la entrega',
    tag: 'Trabajo en equipo',
    iconName: 'Users',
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
]
