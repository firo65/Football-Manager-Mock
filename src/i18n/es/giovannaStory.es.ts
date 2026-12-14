import type { StorySceneOverlay } from '../index';

/**
 * Spanish overlay for GIOVANNA_ROUTE_SCENES (`src/story/giovannaStory.ts`).
 * Follows GEMINI.md narrative rules: Míster, first names, punchy 12yo cadence, minimal em-dashes.
 */
export const GIOVANNA_STORY_ES: Record<string, StorySceneOverlay> = {
  // =========================================================================
  // 1. KEY CHAPTER 1 • DAY ONE (Week 1 • Captaincy)
  // =========================================================================
  story_gio_prologue: {
    chapterLabel: 'CAPÍTULO 1 • CAPITANÍA',
    title: 'El brazalete y “Siiiií, Míster~”',
    unlockHint: 'Semana 1 • Inicio de temporada',
    beats: {
      gp7: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Dos delanteras ya se buscan pelea apenas termina la entrada en calor. Detrás, Nara se encoge hacia la banca como una hermanita nerviosa, mientras nuestra 4, Sofia, mira su reloj en silencio total.',
      },
      gp8: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Bueno, ya basta. Todo equipo necesita chispa arriba. Soares lleva el brazalete. En fila para pasadas de presión.',
      },
      gp9: {
        location: 'Gimnasio Northstar • Día 1',
        text: '¡¿Ella?! ¡Míster, ni siquiera cruza la mitad de la cancha para defender!',
      },
      gp10: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Llora más fuerte, Mara. Tranquilo, Míster, solo dígale a Nara que me la filtre rápido y disfrute el espectáculo.',
      },
      gp11: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Está bien, Gio… voy a intentar levantar la cabeza más rápido…',
      },
      gp12: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Ayer te quedaste parada en tres pérdidas.',
      },
      gp13: {
        location: 'Gimnasio Northstar • Día 1',
        text: '¡Nossa, sí habla! Qué lindos moños, Sofia. ¿Jugamos futsal o vinimos a tomar el té?',
      },
      gp14: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Sofia ni parpadea. Clava sus ojos verdes helados en Giovanna durante tres segundos eternos hasta que Gio tose y se mira las agujetas.',
      },
      gp15: {
        location: 'Gimnasio Northstar • Ejercicio de transición',
        text: 'Suficiente, capitana. Detrás del cono. Pasadas a cancha completa.',
      },
      gp16: {
        location: 'Gimnasio Northstar • Ejercicio de transición',
        text: '“Siiiií, Míster~” Aunque mire esas zapatillas despegadas. ¿Corrió alguna vez en esta década?',
      },
      gp17: {
        location: 'Gimnasio Northstar • Pasillo tras la práctica',
        text: 'Se salta el último pique en la línea cada vez que cree que no miro, y aun así mete dos goles en el picado. Después de la práctica, Amelia me pilla sobándome la rodilla junto a los casilleros.',
      },
      gp18: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Vaya talento. Entre sus delanteras tirándose cuchillos con la mirada y usted mirando el reloj cada diez minutos, van a ser doce semanas entretenidas, Míster.',
        choices: {
          gp_firm: {
            label: '“Dos delanteras egoístas, y una es mi capitana insolente. Mañana apretamos las tuercas.” (+4 Moral)',
          },
          gp_watch: {
            label: '“Callar y cobrar el cheque. A ver cuánto le dura la soberbia.” (+5 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 2. SHORT SKIT 1 • Week 1 Post-Camp
  // =========================================================================
  story_gio_skit_bleachers: {
    chapterLabel: 'ESCENA CORTA 1 • SEMANA 1',
    title: 'Excusas en las gradas y búsqueda en Google',
    unlockHint: 'Semana 1 • Tras el entrenamiento',
    beats: {
      gs1_1: {
        location: 'Gimnasio Northstar • Vuelta de enfriamiento',
        text: 'Físico de cierre de semana. Sofia marca un ritmo de metrónomo, Mara esprinta solo por ganarles a todas y Nara resopla atrás. Giovanna no está.',
      },
      gs1_2: {
        location: 'Gimnasio Northstar • Detrás de las gradas',
        text: 'La encuentro tirada detrás de las gradas plegables, con las espinilleras botadas a un lado y mirando el celular.',
      },
      gs1_3: {
        location: 'Gimnasio Northstar • Gradas',
        text: '¿Nuevo ejercicio de recuperación, Soares? ¿O se te cayeron las piernas?',
      },
      gs1_4: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Correr vueltas es para los que no saben gambetear, Míster~ ¡Oiga, mire a quién encontré en Google!',
      },
      gs1_5: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Gira la pantalla estrellada hacia mí. De hace dieciocho meses: “Técnico de Segunda División suspendido tras altercado en el túnel.”',
      },
      gs1_6: {
        location: 'Gimnasio Northstar • Gradas',
        text: '¡Hasta mi papá lo conocía! Dijo que se peleó con un dirigente y lo borraron de todos los clubes. Con razón terminó gritándole a niñas con un cronómetro.',
      },
      gs1_7: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Se me traba la mandíbula.',
      },
      gs1_8: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Uy, ¿le toqué una fibra? Mírese viendo el reloj. Tiene tantas ganas de irse a casa como yo, Míster~',
        choices: {
          gs1_jog: {
            label: 'No morder el anzuelo. Tirarle las espinilleras y hacerla terminar la vuelta. (+4 Moral)',
          },
          gs1_note: {
            label: 'Volver a la pizarra en silencio, odiando que una niña de doce años me sacara de quicio. (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 3. SHORT SKIT 2 • Week 2
  // =========================================================================
  story_gio_skit_home: {
    chapterLabel: 'ESCENA CORTA 2 • SEMANA 2',
    title: 'Cómics de papá, helados en la parada y Nara',
    unlockHint: 'Semana 2 • División Barrial',
    beats: {
      gs2_1: {
        location: 'Esquina del barrio • Parada al atardecer',
        text: 'Camino al tren después de cubrir un turno de tarde en comida rápida, veo a Giovanna junto a la banca de la parada escondiendo un cómic brillante bajo la chamarra deportiva. Nara está a su lado con una paleta de hielo.',
      },
      gs2_2: {
        location: 'Esquina del barrio • Parada al atardecer',
        text: '¡¿Qué—?! ¡¿Míster?! ¡¿Por qué anda espiando nuestra parada?!',
      },
      gs2_3: {
        location: 'Esquina del barrio • Parada al atardecer',
        text: 'Ah, buenas tardes, Míster. Gio solo estaba… comprando algo de comer…',
      },
      gs2_4: {
        location: 'Esquina del barrio • Parada al atardecer',
        text: 'El cierre se le atasca con una portada de zombis. Asoma una nota adhesiva: “¡Escóndelo antes de que llegue mamá! -Papá.”',
      },
      gs2_5: {
        location: 'Esquina del barrio • Parada al atardecer',
        text: '¡No vio nada! Mi mamá odia los cómics, el celular, el futsal. ¡Si no es tarea, es basura! Mi papá solo me pasa números los viernes, ¿okay?!',
      },
      gs2_6: {
        location: 'Esquina del barrio • Parada al atardecer',
        text: 'Tiene sentido. Reglas duras en casa, cero frenos en la cancha. Aunque no sabía que eras guardaespaldas de Nara.',
      },
      gs2_7: {
        location: 'Esquina del barrio • Parada al atardecer',
        text: 'Gio siempre me acompaña hasta el tren… para que nadie me empuje. Aunque hable fuerte.',
      },
      gs2_8: {
        location: 'Esquina del barrio • Parada al atardecer',
        text: 'Bueno, ¡alguien tiene que evitar que Na le pida perdón a los postes! …Si le dice algo a mi mamá, cuento que anda siguiendo escolares al quiosco, Míster~',
        choices: {
          gs2_keep: {
            label: 'Caminar a la estación sin delatarla. Verla cuidar a Nara explica muchas cosas. (+5 Moral)',
          },
          gs2_push: {
            label: '“El secreto está seguro si mañana le pasas la pelota a Mara. ¿Trato?” (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 4. SHORT SKIT 3 • Week 3
  // =========================================================================
  story_gio_skit_miles: {
    chapterLabel: 'ESCENA CORTA 3 • SEMANA 3',
    title: 'Nadie va a limpiar tus desastres',
    unlockHint: 'Semana 3 • Golpe de realidad barrial',
    beats: {
      gs3_1: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Repaso en video del picado de mitad de semana junto a la banca. Pauso la laptop dos veces: las dos delanteras amontonadas en la misma banda, negándose a mirar al otro lado del área.',
      },
      gs3_2: {
        location: 'Gimnasio Northstar • Banca',
        text: '¡Minuto catorce del picado, Míster! Estoy solísima y se pone a intentar un taco absurdo.',
      },
      gs3_3: {
        location: 'Gimnasio Northstar • Banca',
        text: '¡¿Ah, como si TÚ pasaras, Mara?! ¡Solo agachas la cabeza y revientas el arco!',
      },
      gs3_4: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Mara tiene razón con la pérdida. Caminaste diez segundos después de perderla. Otra vez.',
      },
      gs3_5: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Sofia tiene razón, Soares. Mara tuvo que cruzar toda la cancha corriendo para cortar la contra que regalaste. La capitana hace el trabajo sucio primero.',
      },
      gs3_6: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Sí. Ya me cansé de quemarme las piernas limpiando sus desastres, Míster.',
      },
      gs3_7: {
        location: 'Gimnasio Northstar • Banca',
        text: '¡Se me están echando encima, Na! ¡Diles que yo fabrico la mitad de nuestros tiros!',
      },
      gs3_8: {
        location: 'Gimnasio Northstar • Banca',
        text: '…Perdón, Gio. Esta vez no puedo. Mara de verdad bajó dos veces corriendo por nosotras… y me dio miedo que nadie cubriera.',
      },
      gs3_9: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Nara clava la vista en sus zapatillas, temblando un poco: es la primera vez que no respalda a Giovanna a ciegas. Gio parpadea, atónita, y patea su mochila hacia la esquina.',
        choices: {
          gs3_sofia: {
            label: 'Respaldar a Nara en voz baja. Cuando tu mejor amiga te frena, escuchas. (+5 Moral)',
          },
          gs3_self: {
            label: 'Nota mental: dejar de forzar que Gio y Mara sean amigas; entrenar ocupación de espacios. (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 5. SHORT SKIT 4 • Week 4
  // =========================================================================
  story_gio_skit_cage: {
    chapterLabel: 'ESCENA CORTA 4 • SEMANA 4',
    title: 'Jaula a dos toques y mirada helada',
    unlockHint: 'Semana 4 • Cierre de División Barrial',
    beats: {
      gs4_1: {
        location: 'Gimnasio Northstar • Ejercicio 2v2 en media cancha',
        text: 'Un último intento de forzar química entre la 9 y la 5: límite de dos toques, puntos extra solo si la otra delantera toca la asistencia.',
      },
      gs4_2: {
        location: 'Gimnasio Northstar • Jaula de media cancha',
        text: '¡Mire esto, Míster, facilito!',
      },
      gs4_3: {
        location: 'Gimnasio Northstar • Jaula de media cancha',
        text: 'Mara pica sola al segundo palo gritando por la pelota. Giovanna la ignora, intenta un sombrerito entre Sofia y Nara, y la estrella directo en el hombro de Sofia hacia la banda.',
      },
      gs4_4: {
        location: 'Gimnasio Northstar • Jaula de media cancha',
        text: '¿Estás ciega o simplemente eres alérgica a pasármela, Giovanna?!',
      },
      gs4_5: {
        location: 'Gimnasio Northstar • Jaula de media cancha',
        text: '¡Cállate! ¡Se me trabó la zapatilla en la junta! ¡Y Sofia me hizo falta!',
      },
      gs4_6: {
        location: 'Gimnasio Northstar • Jaula de media cancha',
        text: 'Hombro con hombro. Pierdes el equilibrio cuando te luces de más.',
      },
      gs4_7: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Ash! Si todo lo que hago es darle pases cortos a Mara, ¿para qué juego? ¡Suena igual que mi mamá, Míster!',
        choices: {
          gs4_flair: {
            label: '“No quiero un robot de pases. Supera a una marca y, ENTONCES, fíltrala cuando salga la segunda.” (+5 Moral)',
          },
          gs4_pass: {
            label: '“No tienen que caerse bien. Solo aprovechen los desmarques de la otra.” (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 6. KEY CHAPTER 2 • Week 5 (Regional Contenders Clash & The Mirror)
  // =========================================================================
  story_gio_ch2_clash: {
    chapterLabel: 'CAPÍTULO 2 • ASPIRANTES REGIONALES',
    title: 'Dos tercos orgullosos y el fantasma de Segunda',
    unlockHint: 'Semana 5 • Rumbo a Regionales',
    beats: {
      gc2_1: {
        location: 'Gimnasio Northstar • Previa de Regionales',
        text: 'Ya estamos en los Regionales, y el control de mitad de temporada de la directiva me respira en la nuca. Llego directo de cinco horas volteando hamburguesas y aprieto el repliegue defensivo más que nunca.',
      },
      gc2_2: {
        location: 'Gimnasio Northstar • Ejercicio de presión',
        text: 'A Giovanna le roban la pelota por intentar una pisada floja en el círculo central, se pone las manos en la cintura y se queda mirando cómo Nara y Sofia corren desesperadas a cubrir.',
      },
      gc2_3: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡ALTO! Soares, ¡¿qué diablos fue eso?!',
      },
      gc2_4: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Cálmese, Míster! Nara llegó a tiempo. ¡¿Por qué grita por un ejercicio?!',
      },
      gc2_5: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Porque si aflojas así como estrella consentida en los Regionales, nos barren antes del descanso! ¿Crees que hacer regates bonitos te da pase libre?',
      },
      gc2_6: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡¡DEJE DE GRITARME!! ¡Al menos yo sí quiero estar aquí! ¡Usted tiene cara de amargado todos los malditos días!',
      },
      gc2_7: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Silencio sepulcral. Mara se frena en seco. Sofia ni pestañea. Nara da medio paso hacia Giovanna, pero Gio manotea su mochila.',
      },
      gc2_8: {
        location: 'Gimnasio Northstar • Puerta del pasillo',
        text: '…Es igual que mamá. Gritar reglas, culparme, nunca escuchar. Déjelo así. Me tomo el autobús temprano.',
      },
      gc2_9: {
        location: 'Gimnasio Northstar • Puerta del pasillo',
        text: '¡Gio, esperá—! …Míster, ¿se terminó la práctica?!',
      },
      gc2_10: {
        location: 'Gimnasio Northstar • Oficina del entrenador',
        text: 'Pito el final antes de tiempo y mando a las demás a recoger. Diez minutos después, Amelia se apoya en el marco de mi oficina con dos vasos de café negro tibio.',
      },
      gc2_11: {
        location: 'Gimnasio Northstar • Oficina del entrenador',
        text: 'Gran victoria, Míster. Gritarle a una niña de doce años hasta que se va por la puerta.',
      },
      gc2_12: {
        location: 'Gimnasio Northstar • Oficina del entrenador',
        text: 'No empieces, Amelia. Le faltó el respeto a todo el equipo—',
      },
      gc2_13: {
        location: 'Gimnasio Northstar • Oficina del entrenador',
        text: 'Yo también leí ese expediente de Segunda División, Míster. “Táctico agudo, temperamento frágil. Vetado tras negarse a escuchar o pedir disculpas.” ¿Le suena?',
      },
      gc2_14: {
        location: 'Gimnasio Northstar • Oficina del entrenador',
        text: 'Ella está mal por relajarse, claro. Pero tal vez usted no está llegando a ellas como líder, Míster. Gritarle solo levanta más el muro.',
      },
      gc2_15: {
        location: 'Departamento en la capital • Noche',
        text: 'Sentado en mi escritorio a medianoche, por fin lo entiendo. Entrar a esa cancha con cara de amargado todos los días no es liderar. Con razón Gio saltó cuando le ladré.',
        choices: {
          gc2_reflect: {
            label: '“Amelia tiene razón. Dejar de imponer jerarquía. Ganarme su respeto en la cancha.” (+5 Moral)',
          },
          gc2_plan: {
            label: '“Escribirle a su papá tras el corte de mitad de temporada. Prueba real 1v1, sin sermones, solo la pelota.” (+5 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 7. KEY CHAPTER 3 • Week 7 (Mid-Season Turning Point)
  // =========================================================================
  story_gio_ch3_turning_point: {
    chapterLabel: 'CAPÍTULO 3 • QUIEBRE DE MITAD DE TEMPORADA',
    title: '1v1 a las 5:30 PM y los kilómetros sucios',
    unlockHint: 'Semana 7 • Prueba vespertina de práctica',
    beats: {
      gc3_1: {
        location: 'Gimnasio Northstar • 5:30 PM (Post-práctica)',
        text: 'La práctica cierra a las 5:30, y el papá de Giovanna aceptó encantado dejarla veinticinco minutos extra. Dijo que entrenar en serio le gana a más hojas de matemáticas. Amelia espera en las gradas con cronómetro mientras una chica de la academia de Míster Cardona pisa el parqué.',
      },
      gc3_2: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Soares, ella es Elena. Catorce años, de la academia de Míster Cardona. Duelos 1v1 de cuarenta segundos: si la pasas, defines; si la pierdes, ella ataca el arco libre.',
      },
      gc3_2b: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Buenas tardes. Mucho gusto, Giovanna.',
      },
      gc3_2c: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'E-espere, Míster… ¡¿de dónde sigue sacando chicas tan intimidantes?!',
      },
      gc3_3: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Soares! Ya basta. Cuida esa boca cuando alguien nos está haciendo un favor.',
      },
      gc3_3b: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Je, no se preocupe, Míster. Ya estoy acostumbrada. De hecho, muero por enseñarle cómo se hace.',
      },
      gc3_4: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…No llores cuando te deje atrás con un giro.',
      },
      gc3_5: {
        location: 'Gimnasio Northstar • Media cancha 1v1',
        text: 'Pitido. Giovanna amaga con el hombro y tira una elástica. Elena no cae ni un milímetro. Mantiene la cadera firme, puntea limpio y se va.',
      },
      gc3_6: {
        location: 'Gimnasio Northstar • Media cancha 1v1',
        text: 'Cuarto turno: Giovanna al fin logra puntearla medio metro más allá de la bota de Elena, sonríe sobrada, y se congela cuando Elena agacha la cabeza, esprinta a fondo y se barre para sacarla sobre la línea.',
      },
      gc3_7: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Agh… ¡¿cómo?! Ya es más rápida con la pelota… ¡¿para qué se tira de cabeza así para volver?!',
      },
      gc3_8: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Amelia frena el cronómetro y charla con Elena junto a la salida mientras Giovanna se sienta con las piernas cruzadas en el piso, colorada y callada. Me suelto el silbato, me ajusto mis zapatillas baratas y salgo a la cancha.',
      },
      gc3_9: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…Adelante, Míster. Ríase. Dígame débil.',
      },
      gc3_10: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Levántate. Te voy a mostrar cómo leyó Elena tu cadera. Márcame treinta segundos.',
      },
      gc3_11: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'El primer giro me clava una aguja caliente directo bajo la rótula. Me mantengo abajo igual, cubro limpio dos veces y luego me dejo caer al parqué junto a ella, respirando fuerte.',
      },
      gc3_12: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡¿Está tonto, Míster?! ¡Le está temblando la pierna! ¡¿Para qué anda cojeando a las seis menos veinte por mí?!',
      },
      gc3_13: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Porque hace un par de semanas tenías razón. Llevo meses enfurruñado desde aquella pelea en el túnel. Me creí intocable, solté un golpe cuando un directivo me cruzó y quemé mi carrera.',
      },
      gc3_14: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…Papá dijo que gritó. No sabía que de verdad había tirado un golpe. Qué tonto, Míster.',
      },
      gc3_14b: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Esta mocosa…',
      },
      gc3_15: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Muy tonto. Escucha: el talento te abre la puerta, nada más. Siempre hay alguien más filosa, como Elena. Si te saltas el trabajo feo, terminas mirando desde afuera. La capitana corre más que nadie. Empezando por mí dejando la lástima de lado.',
      },
      gc3_16: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…Tch. Ahórrese el discurso, Míster. La próxima vez que venga Elena, enséñeme primero eso del ángulo de cadera. Y vaya a ponerse hielo en la pierna. Yo sola hago la serie extra de piques.',
        choices: {
          gc3_respect: {
            label: 'Tirarle una toalla y sonreír. Su papá pasa por ella a las seis y, por primera vez, ninguno de los dos está paseando. (+7 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 8. SHORT SKIT 5 • Week 9 (National Championship Arrival)
  // =========================================================================
  story_gio_skit_press: {
    chapterLabel: 'ESCENA CORTA 5 • SEMANA 9',
    title: 'Conos de Nacionales y un pase milagroso',
    unlockHint: 'Semana 9 • Fase de Nacionales',
    beats: {
      gs5_1: {
        location: 'Gimnasio Northstar • 3:40 PM (Temprano)',
        text: 'Cuadro de Nacionales. Curioso: ya no me pesa subir las escaleras al gimnasio. Gasté mi descanso del café dibujando trampas de presión en servilletas y me compré zapatillas de cancha reales con las horas extra del mes pasado.',
      },
      gs5_2: {
        location: 'Gimnasio Northstar • Conos',
        text: 'Cuatro… cinco… giro. ¡Ay! ¡Llegó temprano, Míster! ¡No mire, traigo el pelo hecho un desastre!',
      },
      gs5_3: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Hola, Míster! Amelia abrió el gimnasio veinte minutos antes para que Gio entrenara pases y repliegue… ¡hasta me deja tomarle el tiempo de los giros!',
      },
      gs5_4: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡¡Oiga!! Solo bajo a marcar para robarla y meter el doble de goles, ¿sí?! No se vaya a desgarrar intentando seguirme el ritmo, Míster~',
      },
      gs5_5: {
        location: 'Gimnasio Northstar • Puerta',
        text: 'Sigue siendo insoportable, aunque ayer en el picado sí filtraste ese pase de primera a la esquina en vez de girar contra tres defensoras.',
      },
      gs5_6: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Sí, y tú casi fallas a puerta vacía, princesa~ …Espere, Míster, ¡¿de verdad tiró esas zapatillas muertas?!',
        choices: {
          gs5_drive: {
            label: '“Zapatillas nuevas, capitana filosa, Mara y Gio casi pasándose la pelota. ¡A entrenar Nacionales!” (+5 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 9. SHORT SKIT 6 • Week 11 (Semi-Final Eve)
  // =========================================================================
  story_gio_skit_semifinal: {
    chapterLabel: 'ESCENA CORTA 6 • SEMANA 11',
    title: 'Una bolsa de hielo y el carril compartido',
    unlockHint: 'Semana 11 • Semana de Semifinal Nacional',
    beats: {
      gs6_1: {
        location: 'Gimnasio Northstar • Previa de Semifinal',
        text: 'Ensayo general para Académie Clairmont. Dos minutos después de un pique brutal de cierre a cancha completa, Giovanna se deja caer contra la colchoneta de la pared apretándose el tobillo golpeado.',
      },
      gs6_2: {
        location: 'Gimnasio Northstar • Banca',
        text: '…Toma.',
      },
      gs6_3: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Sin sermón, sin sonrisa. Sofia solo apoya una bolsa fría sobre el tobillo de Giovanna, deja una botella de agua de repuesto y vuelve directo a sus conos.',
      },
      gs6_4: {
        location: 'Gimnasio Northstar • Banca',
        text: '…Nossa. La muñeca embrujada no está tan mal.',
      },
      gs6_5: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Sofia siempre nos cuida en silencio… ¡Ah! El domingo, si Clairmont te hace doble marca como vimos en el video, ¿me la devolvés de primera?',
      },
      gs6_6: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Obvio, Na. A un toque contigo, Mara corta por la espalda y, si Mara la falla, yo soy la primera en volver corriendo. …Bueno, Míster, la pizarra es suya. ¿Cuál es la jugada?',
      },
      gs6_7: {
        location: 'Gimnasio Northstar • Banda',
        text: '¿Acaba de pedir la pizarra sin llamarlo fósil? Mañana seguro nieva, Míster.',
        choices: {
          gs6_ready: {
            label: 'Pisar el parqué con fuego real. ¡El equipo está conectado! (+6 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 10. KEY CHAPTER 4 • FINALE (Week 12 • Grand Masters Finale vs Kronstadt)
  // =========================================================================
  story_gio_finale: {
    chapterLabel: 'CAPÍTULO 4 • GRAN FINAL',
    title: 'Descaro con respaldo y brazalete ganado',
    unlockHint: 'Semana 12 • Gran Final de Maestros',
    beats: {
      gf1: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Noche de final. Hace tres meses me arrastré hasta una cancha polvorienta de escuela, amargado y escondido detrás de un cronómetro. Esta noche nuestras cinco titulares esperan bajo las luces del estadio frente a Kronstadt.',
      },
      gf2: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Oiga, Míster. Véndeme el tobillo más apretado, se siente flojo.',
      },
      gf3: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Quédate quieta. ¿Lista para Kronstadt, capitana?',
      },
      gf4: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Obvio~ ¿Sabe, Míster? Dejó de parecer un zombi hace como un mes. Qué bueno, porque Kronstadt es demasiado rápido para una banca dormida.',
      },
      gf5: {
        location: 'Arena Grand Masters • Vestuario',
        text: '…Mi mamá sigue enojada de que esté aquí en vez de encerrada estudiando. Hace un mes habría intentado hacerles un caño a las cinco solo por demostrar algo.',
      },
      gf6: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¿Ahora? Sofia está enchufadísima, Nastya lo tapa todo sin pestañear, Na ve cada pase y Mara… sigue siendo pesada. Nadie nos va a ganar corriendo. El primer pique de vuelta es mío.',
      },
      gf7: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Bien. Supera a la primera marca. Nosotras te cubrimos.',
      },
      gf8: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Pónmela al pie derecho si te doblan la marca, Giovanna. No pienso perder la tabla de goleo ni contigo ni con Kronstadt.',
      },
      gf9: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Estaré pegada a tu hombro, Gio! ¡Hagamos nuestras paredes!',
      },
      gf10: {
        location: 'Arena Grand Masters • Túnel del estadio',
        text: '¡¿Oyó eso, Míster?! Cuando ganemos, usted carga TODAS nuestras maletas hasta el tren. ¡Órdenes de la capitana!',
      },
      gf11: {
        location: 'Arena Grand Masters • Túnel del estadio',
        text: 'Mírese sonriendo como un técnico novato, Míster. ¿Todavía piensa que el futsal sub-12 era bajar de categoría?',
      },
      gf12: {
        location: 'Arena Grand Masters • Entrada a la cancha',
        text: 'Ni cerca. Lograr que una chica terca cambiara la soberbia vacía por garra de verdad también me obligó a soltar mi propio ego herido. Las puertas del túnel se abren sobre el parqué brillante, y nuestra capitana sale al frente.',
        choices: {
          gf_kickoff: {
            label: '¡Mandar a Giovanna y al equipo a la cancha de la Gran Final de Maestros! (+8 Moral)',
          },
        },
      },
    },
  },
};
