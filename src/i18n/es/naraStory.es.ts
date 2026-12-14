import type { StorySceneOverlay } from '../index';

/**
 * Spanish overlay for NARA_ROUTE_SCENES (`src/story/naraStory.ts`).
 * Follows GEMINI.md narrative rules: Míster, first names, punchy 12yo cadence,
 * natural Latin American Spanish (`tú` baseline), and minimal em-dashes.
 */
export const NARA_STORY_ES: Record<string, StorySceneOverlay> = {
  // =========================================================================
  // 1. KEY CHAPTER 1 • DAY ONE (Week 1 • Captaincy)
  // =========================================================================
  story_prologue_ep1: {
    chapterLabel: 'CAPÍTULO 1 • CAPITANÍA',
    title: 'El brazalete y la armadora silenciosa',
    unlockHint: 'Semana 1 • Inicio de temporada',
    beats: {
      p4: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Los informes de Amelia apuntan directo a Nara Giannini: buenas notas, poca resistencia, pero pase milimétrico y un control en corto que parece imán. Una armadora cerebral, igual que como jugaba yo.',
      },
      p5: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Mantiene a casi todo el mundo a distancia por pura timidez. Darle el brazalete de entrada es jugársela, aunque ninguna de las más ruidosas parece mucho más firme.',
      },
      p6: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Listo, el quinteto titular está armado. Giannini, da un paso al frente. Eres nuestra capitana esta temporada.',
      },
      p7: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Nara se queda helada mientras el plantel cruza miradas de duda. Cuando le hago seña de que se acerque, se encoge de hombros como si quisiera desaparecer, pálida como una tiza.',
      },
      p8: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Bueno… darle la cinta a nuestra jugadora más callada puede salir mal. Espera, ¿está hablando? Apenas se le escucha.',
      },
      p9: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Eh… mucho gusto—',
      },
      p10: {
        location: 'Gimnasio Northstar • Día 1',
        text: '¡Habla más fuerte, Na! Si sigues susurrando así te vas a terminar fundiendo con las tablas del piso.',
      },
      p11: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Soares. Trae ese mismo volumen para el debut del domingo. ¿Entendido?',
      },
      p12: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Síiii, Míster~',
      },
      p13: {
        location: 'Gimnasio Northstar • Cierre',
        text: 'Alarga cada sílaba. Noventa minutos caóticos de ejercicios después, toco el silbato final. Todas encaran al vestuario, menos Nara, clavada en la mitad de la cancha.',
      },
      p14: {
        location: 'Gimnasio Northstar • Cierre',
        text: 'Oye… ¿Giannini? ¿Todo bien?',
      },
      p15: {
        location: 'Gimnasio Northstar • Cierre',
        text: '¡Perdón, Míster! Tengo que tomar el tren—!',
      },
      p16: {
        location: 'Gimnasio Northstar • Cierre',
        text: 'Uf, ¿por qué siempre sale corriendo así…?',
      },
      p17: {
        location: 'Gimnasio Northstar • Cierre',
        text: 'Ponerla en evidencia no ayuda, Soares. ¿Por qué la molestas?',
      },
      p18: {
        location: 'Gimnasio Northstar • Cierre',
        text: '¡¿Y a ti qué te importa?! ¡Métete en lo tuyo!',
      },
      p18a: {
        location: 'Gimnasio Northstar • Cierre',
        text: 'Manotea su bolso del banco y sale disparada por las puertas detrás de Nara.',
      },
      p19: {
        location: 'Gimnasio Northstar • Cierre',
        text: 'No me mire a mí, Míster. Todavía no entiendo cómo esas dos son amigas.',
      },
      p20: {
        location: 'Gimnasio Northstar • Después de la práctica',
        text: 'Mírele el lado bueno: al menos esperó a que terminara la práctica para salir furiosa. Le dejo mis notas físicas de todas antes de la concentración de mañana.',
      },
      p21: {
        location: 'Gimnasio Northstar → Departamento en la capital',
        text: 'Me quedo solo juntando pelotas raspadas y conos partidos; el piso tiene tanto polvo que ni refleja la luz. Doce semanas para la Gran Final de Maestros. Hora de limpiar este lugar y ganarse su confianza.',
        choices: {
          pro_patient: {
            label:
              '"Solo necesita tiempo. Mañana dejamos brillando el gimnasio y construimos confianza." (+4 Moral)',
          },
          pro_discipline: {
            label:
              '"Cada titular tiene chispa de verdad. Mi trabajo es convertir cinco piezas sueltas en un bloque." (+5 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 2. SHORT SKIT 1 • Week 1 Post-Camp
  // =========================================================================
  story_nara_ch1_part1: {
    chapterLabel: 'ESCENA CORTA 1 • SEMANA 1',
    title: 'El piso lustrado y La guerra de los mundos',
    unlockHint: 'Semana 1 • Después de la concentración',
    beats: {
      c1_1: {
        location: 'Patio de Northstar • Pausa de concentración del sábado',
        text: 'Horas de fregona después, la cancha por fin brilla, aunque un vidrio rajado deja claro cuánto falta por arreglar. Afuera en el pasto, Nara lee mientras Giovanna habla sin parar a su lado. Diez minutos después, unos pasos frenan en la puerta de mi oficina.',
      },
      c1_2: {
        location: 'Oficina del Míster • Puerta',
        text: '¡¿Ah, Míster?! Perdón, no sabía que estaba acá. ¡Ya voy a atarme los botines!',
      },
      c1_3: {
        location: 'Oficina del Míster',
        text: 'Está todo bien, Giannini. Te vi leyendo afuera hace un rato. ¿Qué libro te tiene tan enganchada?',
      },
      c1_4: {
        location: 'Oficina del Míster',
        text: 'Saca de su bolso deportivo una edición de bolsillo bastante gastada de La guerra de los mundos.',
      },
      c1_5: {
        location: 'Oficina del Míster',
        text: 'Buena elección. ¿Sabías que antes las radios la actuaban en vivo al aire y la mitad de la gente creyó que de verdad bajaron marcianos?',
      },
      c1_6: {
        location: 'Oficina del Míster',
        text: '…¿Esperá, actuaban libros en radio AM? ¿Como un pódcast con efectos de sonido?',
      },
      c1_7: {
        location: 'Oficina del Míster',
        text: 'Ay, me haces sentir prehistórico. Cuéntame qué te parece el final cuando lo termines, ¿trato hecho?',
      },
      c1_8: {
        location: 'Oficina del Míster',
        text: '¡Sí, Míster! Me quedan solo dos capítulos.',
      },
      c1_8a: {
        location: 'Oficina del Míster • Atardecer',
        text: 'Oye, Amelia. Los papás de Giannini preguntaron si hay algún lugar tranquilo cerca de la estación para repasar apuntes del equipo antes del domingo. ¿Tienes idea de dónde suele leer?',
      },
      c1_9: {
        location: 'Oficina del Míster • Atardecer',
        text: 'El café librería a tres cuadras. Igual, suerte logrando que grite en la cancha el domingo. Apenas le alcanza la voz para pedir en un quiosco.',
      },
      c1_10: {
        location: 'Oficina del Míster • Atardecer',
        text: '¡Es mi capitana! Solo quiero hablar de táctica en un lugar donde no entre en pánico.',
      },
      c1_11: {
        location: 'Oficina del Míster • Atardecer',
        text: 'Tiene razón. Les mando mensaje a sus padres antes de que pase por un café mañana, Míster~',
        choices: {
          ch1_book_visit: {
            label:
              'Tragarme el orgullo y pasar por esa librería mañana. (+4 Moral)',
          },
          ch1_patience: {
            label:
              'Mantener todo simple para el partido del domingo. La confianza crece pase a pase. (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 3. SHORT SKIT 2 • Week 2
  // =========================================================================
  story_nara_ch1_library1: {
    chapterLabel: 'ESCENA CORTA 2 • SEMANA 2',
    title: 'Flan con dulce de leche y el café librería',
    unlockHint: 'Semana 2 • División Barrial',
    beats: {
      lib1_1: {
        location: 'Café librería de tres pisos • Tarde',
        text: 'Con el visto bueno de sus padres, paso por la librería entre turnos para buscar un café y, dicho y hecho, Nara está metida en una mesa del rincón de arriba junto a un flan con dulce de leche a medio terminar.',
      },
      lib1_2: {
        location: 'Café librería • 2.º piso',
        text: 'Buenas tardes, Giannini. Qué cara seria. ¿Te decepcionó el final?',
      },
      lib1_3: {
        location: 'Café librería • 2.º piso',
        text: 'El final es medio raro… esperá, mejor no te hago spoiler—',
      },
      lib1_4: {
        location: 'Café librería • 2.º piso',
        text: 'Salió en 1898, Nara. Creo que los spoilers ya caducaron. Déjame adivinar: ¿los extraterrestres invencibles mueren de un resfrío?',
      },
      lib1_5: {
        location: 'Café librería • 2.º piso',
        text: '¡Sí! ¡¿Por qué no se enfermaron el primer día?! Me parece una forma muy barata de cerrar una invasión.',
      },
      lib1_6: {
        location: 'Café librería • 2.º piso',
        text: 'Mírate, cero nervios cuando el tema te importa de verdad. Tráeme una recomendación mejor la próxima vez.',
      },
      lib1_7: {
        location: 'Café librería • 2.º piso',
        text: '¿En serio? Bueno… ¡voy a traer una lista!',
      },
      lib1_8: {
        location: 'Café librería • 2.º piso',
        text: 'SABÍA que ibas a estar metida aquí. ¡¿MÍSTER?! ¡¿Por qué estás acorralando a Nara en su café?!',
      },
      lib1_9: {
        location: 'Café librería • 2.º piso',
        text: 'Cálmate, Soares. Mañana trotas diez minutos extra por entrar gritando.',
      },
      lib1_10: {
        location: 'Café librería • 2.º piso',
        text: 'Pff, solo extrañas verme pasar por encima a todas~ ¡Vamos, Nara, tomemos el autobús antes de que llueva!',
        choices: {
          lib1_bond: {
            label:
              'Verlas discutir cuadra abajo. Se equilibran solas de forma natural. (+4 Moral)',
          },
          lib1_plan: {
            label:
              'Anotar el dato: juntar a Nara con Giovanna destraba su confianza. (+5 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 4. SHORT SKIT 3 • Week 3
  // =========================================================================
  story_nara_ch1_interlude: {
    chapterLabel: 'ESCENA CORTA 3 • SEMANA 3',
    title: '"No estoy lista…" y la sabiduría de la tía',
    unlockHint: 'Semana 3 • Ronda en División Barrial',
    beats: {
      int1: {
        location: 'Gimnasio Northstar • Ronda del equipo',
        text: 'Tras dos semanas en Liga Barrial, nuestras cinco titulares por fin empiezan a engranar: Varga ordenando atrás, Abramovic soltando advertencias crípticas y serias desde el arco, Mara rompiendo por las bandas, Giovanna buscando espacios y Nara filtrando pases cuando se anima a pedirla.',
      },
      int2: {
        location: 'Gimnasio Northstar • Ronda del equipo',
        text: 'Buen trabajo hoy. Antes de cerrar pensando en el domingo, Capitana, danos dos palabras para despedir la práctica.',
      },
      int3: {
        location: 'Gimnasio Northstar • Ronda del equipo',
        text: '¡¿Qué?! ¿Y-yo?!',
      },
      int4: {
        location: 'Gimnasio Northstar • Ronda del equipo',
        text: 'Ahórrate el discurso, Míster. Ya sabemos qué jugar el domingo.',
      },
      int5: {
        location: 'Gimnasio Northstar • Ronda del equipo',
        text: 'Yo… todavía no estoy lista para liderar una ronda…',
      },
      int6: {
        location: 'Gimnasio Northstar • Ronda del equipo',
        text: 'Nadie se siente listo al principio, Giannini. Esperar a que se vayan los nervios significa no dar el paso nunca.',
      },
      int7: {
        location: 'Gimnasio Northstar • Ronda del equipo',
        text: 'Pff, mi tía sube esa misma frase encima de fotos de atardeceres en Facebook, Míster~',
      },
      int8: {
        location: 'Gimnasio Northstar • Cierre',
        text: 'Todo el plantel estalla de risa y Nara esconde una sonrisa detrás de su cuaderno. Que te gaste una chica de doce años pica un poco, aunque Amelia tiene razón después en el pasillo: "Pasos más chicos primero, Míster."',
        choices: {
          int_accept: {
            label:
              'Reírme de la gastada. Cabezas más livianas hacen piernas más rápidas el domingo. (+4 Moral)',
          },
          int_gentle: {
            label:
              'Tomar el consejo de Amelia: construir la voz de Nara sin apurarla. (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 5. SHORT SKIT 4 • Week 4
  // =========================================================================
  story_nara_library: {
    chapterLabel: 'ESCENA CORTA 4 • SEMANA 4',
    title: 'El secreto de Giovanna en el pasillo de cómics',
    unlockHint: 'Semana 4 • Cierre de División Barrial',
    beats: {
      lib2_1: {
        location: 'Librería de tres pisos • 1.º piso',
        text: 'Antes de que cierre Barrial, propongo una pausa de estudio del equipo en el café librería e invito especialmente a Giovanna junto con Nara. Al doblar por el pasillo de novelas gráficas, veo una campera conocida.',
      },
      lib2_2: {
        location: 'Librería • Pasillo de cómics',
        text: '¡¿M-Míster?! ¡Llegaste temprano! ¡No estaba leyendo, solo hacía tiempo!',
      },
      lib2_3: {
        location: 'Librería • Pasillo de cómics',
        text: 'Esconde un tomo detrás de la espalda; el pulgar le engancha la tapa y un volumen grueso de The Walking Dead resbala directo al piso.',
      },
      lib2_4: {
        location: 'Librería • Pasillo de cómics',
        text: '¡Dices una palabra y grito que llamen a seguridad! …Es el cómic de mi papá. Mi mamá no me deja leerlo, así que él me pasa los números a escondidas.',
      },
      lib2_5: {
        location: 'Librería • Pasillo de cómics',
        text: 'No tiene nada de malo. ¿Nara sabe que a ti también te gustan las historias de apocalipsis?',
      },
      lib2_6: {
        location: 'Librería • Pasillo de cómics',
        text: 'No, ¡y ni se lo digas! Ella lee ladrillos gigantes de puro texto sin un solo dibujo… Yo me aburro si no hay arte. Va a pensar que soy una tonta.',
      },
      lib2_7: {
        location: 'Librería • Pasillo de cómics',
        text: 'Burlarse de lo que lee alguien suena mucho más a algo tuyo que de ella. Bueno, agarramos mesa arriba la semana que viene cuando dejes de entrar en pánico.',
        choices: {
          comic_trust: {
            label:
              'Levantar las dos manos y guardarle el secreto mientras sale corriendo al autobús. (+4 Moral)',
          },
          comic_tease: {
            label:
              'Aguantar la sonrisa. Estas dos tienen mucho más en común de lo que creen. (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 6. KEY CHAPTER 2 • Week 5 (Regional Contenders Kickoff)
  // =========================================================================
  story_nara_ch2_legend: {
    chapterLabel: 'CAPÍTULO 2 • CONTENDIENTES REGIONALES',
    title: 'Soy leyenda y empanadas para tres',
    unlockHint: 'Semana 5 • Entrada a Contendientes Regionales',
    beats: {
      leg1: {
        location: 'Café librería • 2.º piso',
        text: 'Contendientes Regionales trae presiones más bravas y el objetivo de mitad de temporada de la directiva se acerca rápido. Una semana después, arriba en el café, Nara está con Soy leyenda de Richard Matheson y parpadea al ver llegar a Giovanna detrás de mí.',
      },
      leg2: {
        location: 'Café librería • 2.º piso',
        text: 'Hola, Míster… ¿y Giovanna? Pensé que odiabas las librerías…',
      },
      leg3: {
        location: 'Café librería • 2.º piso',
        text: '¡SOLO vine porque el Míster no dejaba de insistir con eso de unir al equipo!',
      },
      leg4: {
        location: 'Café librería • 2.º piso',
        text: 'El barista nos fulmina con la mirada desde la máquina de café. Ver a Giovanna encogerse al instante mientras Nara la hace explotar sin querer no tiene precio.',
      },
      leg5: {
        location: 'Café librería • 2.º piso',
        text: 'Pregunta rápida, Giannini: con tus notas y tu lista de lectura, ¿cómo terminaste en el futsal? Esa visión al primer toque no es casualidad.',
      },
      leg6: {
        location: 'Café librería • 2.º piso',
        text: 'Mis papás me anotaron para que no me quedara encerrada en mi cuarto todo el fin de semana… Solo paso rápido porque chicas como Gio saben definir. Yo la verdad no—',
      },
      leg7: {
        location: 'Café librería • 2.º piso',
        text: '¡Ay, cállate, Nara! ¡Pasas la escalera de agilidad a la misma velocidad que yo, y mis goles solo salen porque me la pones directo en los cordones!',
      },
      leg8: {
        location: 'Café librería • 2.º piso',
        text: 'Perdón… solo tuve suerte con los ángulos…',
      },
      leg9: {
        location: 'Café librería • 2.º piso',
        text: '¡¿Por qué pides perdón por TODO?! ¡Me saca de quicio!',
      },
      leg10: {
        location: 'Café librería • 2.º piso',
        text: 'Tranqui, Soares. Medialunas para ustedes dos, empanadas para mí. Cuéntanos de qué trata el libro, Nara.',
      },
      leg11: {
        location: 'Café librería • 2.º piso',
        text: 'Trata del último sobreviviente después de que una plaga transforma a todo el resto en criaturas nocturnas…',
      },
      leg12: {
        location: 'Café librería • 2.º piso',
        text: 'Ajá, ¿sobrevivir a un brote en una ciudad vacía? Soares, ¿eso no se parece bastante a—? ¡UY, llaman del mostrador!',
      },
      leg12b: {
        location: 'Café librería • 2.º piso',
        text: '¡Oye, cállate, Míster! ¡¡Los zombis ni siquiera son lo mismo que los vampiros!!',
      },
      leg13: {
        location: 'Café librería • 2.º piso',
        text: '¿Esperá, también te gustan las historias postapocalípticas, Giovanna?! Dejame contarte cómo se adapta el protagonista. ¡Yo conocí el libro por una noche de películas viejas!',
      },
      leg14: {
        location: 'Café librería • 2.º piso',
        text: 'Tomarme mi tiempo con la bandeja funciona de maravilla: Nara desarma toda la trama sin dudar ni una vez y Giovanna se inclina sobre la mesa totalmente enganchada.',
      },
      leg15: {
        location: 'Café librería • 2.º piso',
        text: 'Bueno, capaz te presto el número uno si prometes no darme cátedra de biología. …Espera, ¡¿por qué sonríes así, Míster?!',
      },
      leg16: {
        location: 'Departamento en la capital • Noche',
        text: 'Dos mensajes vibran esa noche. Nara: "¡Gracias, Míster! La pasé muy bien hoy. Voy a dar todo este fin de semana." Giovanna: "Sigo pensando que eres raro por forzar unión de equipo en un café. Igual gracias. Por Nara."',
        choices: {
          leg_proud: {
            label:
              'Sonreír frente a los mensajes. Por fin bajaron la guardia entre ellas. (+5 Moral)',
          },
          leg_focus: {
            label:
              '¡Volcar esta confianza fuera de la cancha directo en la preparación de Regionales! (+6 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 7. KEY CHAPTER 3 • Week 7 (Mid-Season Turning Point)
  // =========================================================================
  story_nara_pivot: {
    chapterLabel: 'CAPÍTULO 3 • QUIEBRE DE MITAD DE TEMPORADA',
    title: 'Enfrentar a los fantasmas de pívot',
    unlockHint: 'Semana 7 • Punto de quiebre tras el corte',
    beats: {
      piv1: {
        location: 'Gimnasio Northstar • Preparación de mitad de temporada',
        text: 'Superar el corte de mitad de temporada les sacó un peso de encima a todas. Nara ya charla suelta con el equipo e incluso bromea con Mara, pero hay una costumbre bajo presión alta que no se le va.',
      },
      piv2: {
        location: 'Gimnasio Northstar • Ejercicio de transición',
        text: '¡Atentas! Giannini, métete en la zona central. Varga te la da al pie mientras Laurent y yo te tapamos la espalda. Regla del ejercicio: las defensas aguantan sin barrer, ¡solo tapan el pase de vuelta!',
      },
      piv3: {
        location: 'Gimnasio Northstar • Ejercicio de transición',
        text: 'Suena el silbato. Nara se congela entre dos marcas. "¡Pide el pase en el carril, Nara!" En la siguiente repetición controla limpio, entra en pánico y revienta un pelotazo a ciegas afuera de la cancha.',
      },
      piv4: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Soares, ven aquí. Próxima serie, quédate arriba como pívot delante de Nara, y NO bajes antes a salvarla. Oblígala a aguantar la pelota y elegir el pase sola.',
      },
      piv5: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Va a volver a entrar en pánico si no le doy la pared corta, Míster.',
      },
      piv6: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Confía en ella. No se va a quebrar.',
      },
      piv7: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'No puedo, Míster… apenas aguanto la pelota siento que se me vienen encima y que voy a arruinar toda la jugada…',
      },
      piv8: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '¿Te acuerdas de La guerra de los mundos? ¿De Soy leyenda? Los monstruos solo parecen invencibles mientras huyes de ellos. No pueden atravesarte el cuerpo si la cubres bien. Deja de achicarte ante sombras.',
      },
      piv9: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'A Nara se le humedecen los ojos. Giovanna trota hasta ella, dejando toda la pose atrás.',
      },
      piv10: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'Tiene razón, Na. Yo escondía mis cómics para que no te rieras de mí. Cuando salió a la luz no daba ni miedo.',
      },
      piv11: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '¡Así que date vuelta y juega TU futsal! ¡Demuéstrales quién manda en nuestro mediocampo!',
      },
      piv12: {
        location: 'Gimnasio Northstar • Picado',
        text: 'Siguiente jugada: Nara amortigua el pase fuerte de Varga, siente la marca en la espalda y resiste firme. La pisa con la suela, gira limpia saliendo de la presión y pica un pase suave de zurda para la volea de Giovanna. ¡AL ÁNGULO!',
      },
      piv13: {
        location: 'Gimnasio Northstar • Picado',
        text: '¡La aguanté! ¡¡LO LOGRÉ, MÍSTER!!',
      },
      piv14: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Mientras el plantel se le tira encima, Amelia pasa por el costado con su planilla.',
      },
      piv14b: {
        location: 'Gimnasio Northstar • Banda',
        text: 'No lo tenía por un mentor tan perceptivo, Míster.',
      },
      piv14c: {
        location: 'Gimnasio Northstar • Banda',
        text: 'El viejo Míster Cardona me obligaba a aprenderme las manías de cada jugador fuera de la cancha también. Que en paz descanse.',
      },
      piv15: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Espere… ¿Míster Cardona FALLECIÓ?!',
      },
      piv16: {
        location: 'Gimnasio Northstar • Banda',
        text: 'No, son las cuatro de la tarde, así que seguro está durmiendo la siesta en su sillón.',
        choices: {
          piv_praise: {
            label:
              'Bancarse la mirada helada de Amelia. ¡Nara por fin es dueña de la cancha! (+7 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 8. SHORT SKIT 5 • Week 9 (National Championship Arrival)
  // =========================================================================
  story_nara_skit_nationals: {
    chapterLabel: 'ESCENA CORTA 5 • SEMANA 9',
    title: 'Luces de Nacionales y el cuaderno táctico',
    unlockHint: 'Semana 9 • Etapa de Campeonato Nacional',
    beats: {
      nat1: {
        location: 'Sala de video de Northstar • Lunes',
        text: 'Por fin llegan los Nacionales. El cuadro en la pared muestra academias potencia que antes solo veíamos por transmisión.',
      },
      nat2: {
        location: 'Sala de video de Northstar',
        text: 'La presión es rápida, Míster. Hay que moverla al toque o nadie va a poder patear.',
      },
      nat3: {
        location: 'Sala de video de Northstar',
        text: 'Pero miren a sus alas. Siempre se pasan de largo por afuera. Si Nastya encuentra rápido a Mara y rebotamos en diagonal hacia adentro, el medio queda regalado.',
      },
      nat4: {
        location: 'Sala de video de Northstar',
        text: '¡Guau, miren a la Capitana Cerebrito dibujando jugadas como profesional!',
      },
      nat5: {
        location: 'Sala de video de Northstar',
        text: 'Bueno, alguien tiene que calcular adónde va el pase antes de que salgas corriendo directo a una doble marca, ¡Gio!',
      },
      nat6: {
        location: 'Sala de video de Northstar',
        text: 'Hace dos meses no podía decir su nombre por encima de un susurro. Ahora desmenuza videos de Nacionales y le contesta a nuestra delantera. Nada mal.',
        choices: {
          nat_film: {
            label:
              'Respaldar el análisis rival de Nara. ¡El futsal inteligente le gana a los nervios! (+5 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 9. SHORT SKIT 6 • Week 11 (Semi-Final Eve)
  // =========================================================================
  story_nara_skit_semifinal: {
    chapterLabel: 'ESCENA CORTA 6 • SEMANA 11',
    title: 'Víspera de semifinal: cantar las jugadas',
    unlockHint: 'Semana 11 • Semana de Semifinal Nacional',
    beats: {
      semi1: {
        location: 'Gimnasio Northstar • Preparación de semifinal',
        text: 'La Semifinal Nacional es lo único que nos separa de la Gran Final de Maestros. Antes de que siquiera agarre el marcador, Nara camina al círculo central con el suyo.',
      },
      semi2: {
        location: 'Gimnasio Northstar • Ronda del equipo',
        text: '¡Júntense un segundo! Sofia, Mara, cierren bien en pelota parada. Gio, atenta a mi perfil; si su pívot sale, te la filtro al segundo palo.',
      },
      semi3: {
        location: 'Gimnasio Northstar • Ronda del equipo',
        text: '¡Recibido, Capi! ¡Tú ponla donde le pueda pegar!',
      },
      semi4: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Parece que se quedó sin trabajo en las charlas previas, Míster.',
      },
      semi5: {
        location: 'Gimnasio Northstar • Banda',
        text: 'No tuvo que volverse alguien gritona para hacerlo. Solo tuvo que dejar de pedir perdón por estar en la cancha.',
        choices: {
          semi_ready: {
            label:
              '¡Dejar que la Capitana Nara guíe al plantel directo a la semana de Semifinal! (+6 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 10. KEY CHAPTER 4 • FINALE (Week 12 • Grand Masters Finale vs Kronstadt)
  // =========================================================================
  story_nara_finale: {
    chapterLabel: 'CAPÍTULO 4 • GRAN FINAL',
    title: 'Tú puedes, Nara, y las luces del estadio',
    unlockHint: 'Semana 12 • Gran Final de Maestros',
    beats: {
      fin1: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Noche de final. Tres meses después de pisar una cancha escolar llena de polvo con pelotas gastadas y cero expectativas, nuestro escudo figura en la llave de la Gran Final de Maestros frente al campeón vigente, Kronstadt.',
      },
      fin2: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Bien. Se acabaron las eliminatorias y los cortes. Cuarenta minutos contra Kronstadt, y el trofeo es nuestro.',
      },
      fin3: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Kronstadt no pierde una final hace tres años, Míster. No es que me preocupe. Sofia y Nastya tienen el fondo cerrado, así que pasen a mi lado y dejen que una definidora de verdad lo gane.',
      },
      fin4: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Piensen en el primer día. Conos rotos, piernas muertas, dudas por todos lados. Se ganaron cada centímetro para pararse aquí, y si hoy les tiemblan las rodillas, apóyense en mí y apóyense entre ustedes.',
      },
      fin5: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Un silencio pesado cae sobre el banco, hasta que Giovanna le da un codazo suave a quien tiene al lado y habla bajito, sin una gota de sarcasmo.',
      },
      fin6: {
        location: 'Arena Grand Masters • Vestuario',
        text: '…Tú puedes, Nara.',
      },
      fin7: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Nara toma una respiración lenta y mira a todas a los ojos: Varga, Abramovic, Mara, Giovanna. Después habla claro.',
      },
      fin8: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Cuando entré, me congelaba cada vez que me miraban. La verdad, todavía me tiemblan un poco las manos…',
      },
      fin9: {
        location: 'Arena Grand Masters • Vestuario',
        text: '…Pero ahora sé hacia dónde corre cada una de ustedes. ¡Pase firme, cabeza fría y vamos a ganarle a Kronstadt!',
      },
      fin10: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Medio plantel se le abalanza en un abrazo grupal mientras finjo atarme los cordones para que nadie me note los ojos vidriosos, hasta que Giovanna arruina el momento.',
      },
      fin11: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Cuidado, Capi. Si hablas así, Mara va a pensar que nuestras tardes de estudio en el café te ablandaron~',
      },
      fin12: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡¡Gio!! ¡¡Vos estabas ahí mismo comiendo medialunas con nosotras!! …Esperá, ¿te acabo de gritar delante de todas?!',
      },
      fin13: {
        location: 'Túnel del estadio • Previa del saque inicial',
        text: 'Eso fue realmente emocionante, Míster. Doce semanas, y armó un equipo de verdad pieza por pieza. Vaya a buscar lo que se ganó.',
      },
      fin14: {
        location: 'Arena Grand Masters • Entrada a la cancha',
        text: 'Hace doce semanas, en aquel tren nocturno, me pasé cada kilómetro culpando a la mala suerte: mi rodilla rota, las puertas que se cerraron. Cada desvío llevó directo a estas cinco chicas superando sus límites. Las puertas del túnel se abren al parqué iluminado y nuestra Capitana sale al frente.',
        choices: {
          fin_go: {
            label:
              '¡Llevar esa convicción a la cancha de la Gran Final de Maestros! (+8 Moral)',
          },
        },
      },
    },
  },
};
