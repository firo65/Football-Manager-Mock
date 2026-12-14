import type { StorySceneOverlay } from '../index';

const MICRO_SKIT_CHAPTER_LABEL = 'DESCANSO DE PRÁCTICA • MICROESCENA';
const MICRO_SKIT_UNLOCK_HINT = 'Entre turnos de práctica lun–vie';

export const TRAINING_MICRO_SKITS_A_ES: Record<string, StorySceneOverlay> = {
  // =========================================================================
  // GIOVANNA SOARES (#9 DEL)
  // =========================================================================
  ms_gio_cone_skip: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Tres conos de menos',
    beats: {
      mg1_1: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Giovanna cortó por dentro del cono naranja en cada giro.',
      },
      mg1_2: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Chismosa! Vamos, Míster, esos últimos dos metros eran puro adorno~',
        choices: {
          mg1_c1: {
            label: '«A que no le ganas a Sofia limpio por la línea de afuera.»',
            outcomeTag: '+2 Ritmo • +4 Moral',
          },
          mg1_c2: {
            label: '«Reinicia toda la serie de piques desde cero.»',
            outcomeTag: '-8 Energía • -6 Moral',
          },
          mg1_c3: {
            label: '«Déjalo y toma agua. No lo cortes la próxima.»',
            outcomeTag: '+2 Moral',
          },
        },
      },
      mg1_win: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Uy, ahora sí, vincha. Mira bien la línea del córner, Sofia. ¡Te dejo atrás por un cuerpo!',
      },
      mg1_lose: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Ay… ¿en serio, Míster? Bueno. Diez pasadas inútiles más mientras Sofia mira como guardia de cárcel.',
      },
      mg1_safe: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Je. Sí, sí, ojo de halcón, Míster. La próxima sale limpia.',
      },
    },
  },

  ms_gio_nutmeg_miss: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Bronca del palo',
    beats: {
      mg2_1: {
        location: 'Gimnasio Northstar • Área del arco',
        text: 'Cerré la puerta. La punta dio en el palo.',
      },
      mg2_2: {
        location: 'Gimnasio Northstar • Área del arco',
        text: '¡Cállate, Nastya! Ese travesaño se corrió cinco centímetros a la izquierda, Míster. Acomoda los balones que clavo diez seguidos.',
        choices: {
          mg2_c1: {
            label: '«A un toque nada más. Sin amagues antes de patear.»',
            outcomeTag: '+2 Tiro',
          },
          mg2_c2: {
            label: '«Estás cansada. Siéntate a ver terminar a Mara.»',
            outcomeTag: '-7 Moral',
          },
        },
      },
      mg2_win: {
        location: 'Gimnasio Northstar • Área del arco',
        text: '¿Un toque? Regalado. No parpadees, Nastya. ¡Ya vas a escuchar cómo suena este empeine!',
      },
      mg2_lose: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Como sea. Igual ni quería otro turno.',
      },
    },
  },

  ms_gio_energy_soda: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Gas antes del físico',
    beats: {
      mg3_1: {
        location: 'Gimnasio Northstar • Pasillo de las máquinas',
        text: 'Giovanna vuelve del pasillo escondiendo una gaseosa verde flúor detrás de la pantorrilla.',
      },
      mg3_2: {
        location: 'Gimnasio Northstar • Pasillo de las máquinas',
        text: '¿Qué? ¡Tiene limón, Míster! ¡Es casi ciencia deportiva!',
        choices: {
          mg3_c1: {
            label: '«Cámbiala por agua fría y te saltas la plancha extra.»',
            outcomeTag: '+7 Energía • +3 Moral',
          },
          mg3_c2: {
            label: '«Tómala si quieres. Si te acalambras, problema tuyo.»',
            outcomeTag: '-8 Energía',
          },
        },
      },
      mg3_win: {
        location: 'Gimnasio Northstar • Pasillo de las máquinas',
        text: '¡Trato hecho! Quédate la plancha. ¡Ahora mismo el agua sabe a gloria!',
      },
      mg3_lose: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Ugh… vale, mala idea. Siento burbujas en las costillas…',
      },
    },
  },

  ms_gio_mara_dare: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Lujo a dos toques',
    beats: {
      mg4_1: {
        location: 'Gimnasio Northstar • Círculo central',
        text: 'Si Gio pasa a dos sin mirarse los botines, yo cargo el bolsón de pelotas.',
      },
      mg4_2: {
        location: 'Gimnasio Northstar • Círculo central',
        text: '¡Míreme, Míster! Bicicleta, elástica—',
        choices: {
          mg4_c1: {
            label: '«Levanta la cabeza y apóyate en Nara. Eso también cuenta.»',
            outcomeTag: '+2 Pase • +4 Moral del equipo',
          },
          mg4_c2: {
            label: '«Dale, mete tres bicicletas y déjala pagando.»',
            outcomeTag: '-6 Energía • -6 Moral',
          },
        },
      },
      mg4_win: {
        location: 'Gimnasio Northstar • Círculo central',
        text: '¡Ja! Pared directa contra el pie de Nara. ¡Te toca cargar el bolso, Mara! Hasta yo vi ese ángulo, Míster~',
      },
      mg4_lose: {
        location: 'Gimnasio Northstar • Círculo central',
        text: 'Se tropieza en la segunda bicicleta mientras Mara aplaude lento. Giovanna patea la colchoneta de la pared en silencio.',
      },
    },
  },

  ms_gio_lace_knot: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Doble nudo',
    beats: {
      mg5_1: {
        location: 'Gimnasio Northstar • Banco',
        text: 'En la pausa, Giovanna se sienta fingiendo atarse un cordón ya apretado mientras se frota la canilla.',
      },
      mg5_2: {
        location: 'Gimnasio Northstar • Banco',
        text: '¿Qué mira, Míster? Se soltó el cordón. Todo bien.',
        choices: {
          mg5_c1: {
            label: 'Tirarle la bolsa fría de Sofia sin exponerla.',
            outcomeTag: '+6 Energía • +5 Moral',
          },
          mg5_c2: {
            label: '«Apúrate, no tenemos todo el día para los zapatos.»',
            outcomeTag: '-7 Energía • -5 Moral',
          },
        },
      },
      mg5_win: {
        location: 'Gimnasio Northstar • Banco',
        text: '…Tsk. Gracias, Míster. Que quede entre nosotros antes de que Sofia me dé sermón.',
      },
      mg5_lose: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡Dije que estoy bien! No me apure.',
      },
    },
  },

  ms_gio_music_warmup: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Parlante en el banco',
    beats: {
      mg6_1: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Míster! Pausa de cinco minutos. Elija tema antes del próximo bloque: ¿ritmo rápido o lo-fi tranqui?',
        choices: {
          mg6_c1: {
            label: '«Ritmo rápido. Que los pies no paren de rebotar.»',
            outcomeTag: '+1 Ritmo • +4 Moral',
          },
          mg6_c2: {
            label: '«Algo tranqui. Que todas bajen un cambio y respiren.»',
            outcomeTag: '+5 Energía del equipo • +3 Moral del equipo',
          },
        },
      },
      mg6_opt1: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Siii! Hasta el Míster sabe. ¡Con este ritmo no camina nadie!',
      },
      mg6_opt2: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Uy, Nara hasta dejó de temblar por una vez. Buena decisión, Míster~',
      },
    },
  },

  ms_gio_pineapple_snack: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Naranja a medio pelar',
    beats: {
      mg7_1: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Mire lo que me mandó mi tía: ¡gajos de naranja! ¿Se roba uno, Míster, o dejamos el resto para Nara y Mara?',
        choices: {
          mg7_c1: {
            label: '«Repártelos entre las cinco. Merienda de equipo.»',
            outcomeTag: '+5 Moral del equipo',
          },
          mg7_c2: {
            label: '«Quédatelos tú. Hoy corriste kilómetros de más.»',
            outcomeTag: '+8 Energía',
          },
        },
      },
      mg7_opt1: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡G-gracias, Gio…! ¡Hasta Mara agarró dos!',
      },
      mg7_opt2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Je, por fin notó que me maté corriendo, ¿eh, Míster? ¡Míreme volar en el próximo bloque!',
      },
    },
  },

  // =========================================================================
  // NARA GIANNINI (#10 MED)
  // =========================================================================
  ms_nara_hidden_notebook: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Esquema rayado en la esquina',
    beats: {
      mn1_1: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Durante la pausa de agua, Nara cierra de golpe su cuaderno espiral apenas mi sombra cruza las gradas.',
      },
      mn1_2: {
        location: 'Gimnasio Northstar • Gradas',
        text: '¡N-nada, Míster! Solo apuntes de mate… no estaba holgazaneando—',
        choices: {
          mn1_c1: {
            label: '«Muéstrame un ángulo que dibujaste. Sin nota, pura curiosidad.»',
            outcomeTag: '+2 Pase • +5 Moral',
          },
          mn1_c2: {
            label: '«¡Léeselo en voz alta al equipo ahora mismo!»',
            outcomeTag: '-8 Moral',
          },
        },
      },
      mn1_win: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'B-bueno… mire acá: ¡si Mara se abre medio metro más, el pase con pique de Sofia supera a las dos marcas!',
      },
      mn1_lose: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Yo… se me cerró la garganta. Perdón, Míster, no debía escribir en el descanso…',
      },
    },
  },

  ms_nara_coffee_cup: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Café prestado',
    beats: {
      mn2_1: {
        location: 'Gimnasio Northstar • Puerta de oficina',
        text: 'Nara ronda la mesa de descanso mirando una lata de café negro amargo que dejó Amelia.',
      },
      mn2_2: {
        location: 'Gimnasio Northstar • Puerta de oficina',
        text: 'Míster… si tomo esto, ¿voy a estar más despierta para el siguiente bloque?',
        choices: {
          mn2_c1: {
            label: '«Tienes doce años, Na. Toma agua fría y estira los gemelos.»',
            outcomeTag: '+8 Energía',
          },
          mn2_c2: {
            label: '«Claro, media lata despierta a cualquiera.»',
            outcomeTag: '-7 Energía • -4 Moral',
          },
        },
      },
      mn2_win: {
        location: 'Gimnasio Northstar • Banco',
        text: 'C-cierto… el agua fría se siente mucho mejor que hacerse la de veinte.',
      },
      mn2_lose: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Puaj, el corazón me late muy rápido y me tiemblan las manos…',
      },
    },
  },

  ms_nara_sorry_loop: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'La manía de pedir perdón',
    beats: {
      mn3_1: {
        location: 'Gimnasio Northstar • Círculo central',
        text: '¡Perdón, Míster! Mandé esa diagonal medio tiempo tarde otra vez. Perdón, Gio, perdón—',
      },
      mn3_2: {
        location: 'Gimnasio Northstar • Círculo central',
        text: 'Dijo perdón cuatro veces antes de que la pelota dejara de rodar.',
        choices: {
          mn3_c1: {
            label: '«Di “Mía” o “Gira” si fallas. Prohibido pedir perdón.»',
            outcomeTag: '+1 Pase • +1 Ritmo • +4 Moral',
          },
          mn3_c2: {
            label: '«¡Ten confianza y ya! ¡Deja de darle vueltas!»',
            outcomeTag: '-7 Moral',
          },
        },
      },
      mn3_win: {
        location: 'Gimnasio Northstar • Círculo central',
        text: '«¡Gira, Gio!» ¡Oh, funcionó! ¡Decir la palabra que sigue es mil veces más fácil que intentar frenar!',
      },
      mn3_lose: {
        location: 'Gimnasio Northstar • Círculo central',
        text: 'Tener confianza… claro. Perdón, ¡ay! Lo dije otra vez…',
      },
    },
  },

  ms_nara_glasses_strap: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Lentes torcidos',
    beats: {
      mn4_1: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Nara se acomoda los lentes con la muñeca en plena presión en vez de cubrir la pelota.',
      },
      mn4_2: {
        location: 'Gimnasio Northstar • Banda',
        text: 'El sudor hace que el puente se me resbale cada vez que giro…',
        choices: {
          mn4_c1: {
            label: '«Usa esta banda elástica de repuesto. Ajústalos antes de presionar.»',
            outcomeTag: '+2 Defensa',
          },
          mn4_c2: {
            label: '«Quítatelos del todo para la próxima serie.»',
            outcomeTag: '-5 Energía • -6 Moral',
          },
        },
      },
      mn4_win: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Guau, ni se movieron! ¡Ahora sí puedo meter el pie al corte sin achicarme!',
      },
      mn4_lose: {
        location: 'Gimnasio Northstar • Banda',
        text: 'S-se ve todo borroso, Míster… me llevé puesto el cono de frente.',
      },
    },
  },

  ms_nara_first_call: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Silbato bajito',
    beats: {
      mn5_1: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'Nara es nuestra capitana, Míster, y Mara ni la oyó cantar el cambio a dos metros.',
      },
      mn5_2: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'Es que se me quiebra la voz cuando el gimnasio hace eco…',
        choices: {
          mn5_c1: {
            label: '«Ponte enfrente mío de arco a arco y grita UNA sola palabra: “¡CAMBIO!”»',
            outcomeTag: '+1 Pase • +5 Moral del equipo',
          },
          mn5_c2: {
            label: '«Que Sofia cante los cambios en su lugar.»',
            outcomeTag: '-8 Moral',
          },
        },
      },
      mn5_win: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '«¡CAMBIO!» …¡Esperá, Nastya lo escuchó hasta desde el arco!',
      },
      mn5_lose: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'Claro… igual a Sofia le sale mucho más firme que a mí.',
      },
    },
  },

  ms_nara_chalkboard_marker: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Marcador azul',
    beats: {
      mn6_1: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Ehm, ¡Míster! Limpié la pizarra y encontré dos marcadores nuevos. ¿Quiere que dibuje nuestros triángulos o ayudo a llenar las botellas?',
        choices: {
          mn6_c1: {
            label: '«Dibuja los triángulos. Probemos tu lectura.»',
            outcomeTag: '+2 Pase',
          },
          mn6_c2: {
            label: '«Primero las botellas. Descansa la cabeza un minuto.»',
            outcomeTag: '+6 Energía • +3 Moral del equipo',
          },
        },
      },
      mn6_opt1: {
        location: 'Gimnasio Northstar • Pizarra',
        text: '¡Sí! ¡Mire, si la Fixo se abre tres pasos, la pared queda totalmente limpia!',
      },
      mn6_opt2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Gracias, Míster. ¡Ya están frías las botellas de todas!',
      },
    },
  },

  ms_nara_rice_cracker: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Pausa tranquila en la grada',
    beats: {
      mn7_1: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Amelia dejó una banana extra y una galleta de arroz sobre la heladera. ¿Qué viene mejor antes del próximo turno, Míster?',
        choices: {
          mn7_c1: {
            label: '«Agarra la banana. Buen potasio para las piernas.»',
            outcomeTag: '+8 Energía',
          },
          mn7_c2: {
            label: '«Parte la galleta en cinco. Reparte la suerte.»',
            outcomeTag: '+5 Moral del equipo',
          },
        },
      },
      mn7_opt1: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Ya siento los gemelos mucho más livianos. ¡Lista cuando sople el silbato, Míster!',
      },
      mn7_opt2: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Ofrenda crocante de paz. Buena capitana.',
      },
    },
  },

  // =========================================================================
  // SOFIA VARGA (#4 DEF)
  // =========================================================================
  ms_sofia_ribbon_drop: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Cinta roja en el piso',
    beats: {
      ms1_1: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Una de las cintas rojas de Sofia se suelta en una barrida. Giovanna se agacha a recogerla en tono de burla.',
      },
      ms1_2: {
        location: 'Gimnasio Northstar • Banda',
        text: 'No la toques, Gio.',
        choices: {
          ms1_c1: {
            label: 'Recogerla prolijo por la punta y devolvérsela sin chistes.',
            outcomeTag: '+2 Defensa • +4 Moral',
          },
          ms1_c2: {
            label: '«Deja las cintas para después. En la práctica estorban.»',
            outcomeTag: '-9 Moral',
          },
        },
      },
      ms1_win: {
        location: 'Gimnasio Northstar • Banda',
        text: '…Gracias, Míster. Deme diez segundos para atarla y volver a ordenar la línea.',
      },
      ms1_lose: {
        location: 'Gimnasio Northstar • Banda',
        text: 'No estorban. No se meta.',
      },
    },
  },

  ms_sofia_dark_chocolate: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Envoltorio 70%',
    beats: {
      ms2_1: {
        location: 'Gimnasio Northstar • Banco del vestuario',
        text: 'Sola tras repetir quites extra, Sofia mira sus rodillas frotándose la frente. No hay compañeras cerca.',
      },
      ms2_2: {
        location: 'Gimnasio Northstar • Banco del vestuario',
        text: 'No pedí ningún descanso, Míster.',
        choices: {
          ms2_c1: {
            label: 'Dejar dos cuadros de chocolate amargo en el banco y salir.',
            outcomeTag: '+7 Energía • +5 Moral',
          },
          ms2_c2: {
            label: '«Dime qué te pasa. Te guardas demasiadas cosas.»',
            outcomeTag: '-7 Moral',
          },
        },
      },
      ms2_win: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Cinco pasos pasillo abajo, oigo el aluminio crujir suave una vez. Cuando Sofia vuelve trotando a la cancha, ya soltó la mandíbula.',
      },
      ms2_lose: {
        location: 'Gimnasio Northstar • Banco del vestuario',
        text: 'Tengo doce años, Míster, no soy un caso clínico. La próxima serie espera.',
      },
    },
  },

  ms_sofia_shin_bruise: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Cinta de botiquín',
    beats: {
      ms3_1: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Ay, me sangra el talón otra vez. ¡Alguien tíreme una curita!',
      },
      ms3_2: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Quédate quieta, Mara. Sácate la media antes de manchar el botín.',
        choices: {
          ms3_c1: {
            label: '«Sofia, encárgate de la venda. Las demás estiren dos minutos.»',
            outcomeTag: '+2 Físico • +4 Moral del equipo',
          },
          ms3_c2: {
            label: '«Dame ese rollo, Sofia. Deja de hacer de mamá.»',
            outcomeTag: '-7 Moral',
          },
        },
      },
      ms3_win: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Listo. Doble vuelta sobre el tendón de Aquiles para que no roce al frenar.',
      },
      ms3_lose: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Bien. Véndela floja usted entonces.',
      },
    },
  },

  ms_sofia_nastya_riddle: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Cuervo y tiza',
    beats: {
      ms4_1: {
        location: 'Gimnasio Northstar • Área del arco',
        text: 'Dos campanas suenan dentro de un bolsillo vacío, pero el tercer cuervo espera en el palo lejano.',
      },
      ms4_2: {
        location: 'Gimnasio Northstar • Área del arco',
        text: 'Claro. Nadie cerró el segundo palo en esa rotación. ¿Quiere que lo corrija, Míster?',
        choices: {
          ms4_c1: {
            label: '«Confía en tu lectura. Ciérrate al segundo palo y baja a Mara.»',
            outcomeTag: '+2 Defensa',
          },
          ms4_c2: {
            label: '«¡Nastya, deja los acertijos y señala dónde la quieres!»',
            outcomeTag: '-5 Moral • -4 Moral del equipo',
          },
        },
      },
      ms4_win: {
        location: 'Gimnasio Northstar • Área del arco',
        text: 'Bien. Nastya vigila el primer hueco, yo cubro el segundo palo.',
      },
      ms4_lose: {
        location: 'Gimnasio Northstar • Área del arco',
        text: 'Le acaba de decir dónde, Míster. No importa.',
      },
    },
  },

  ms_sofia_cannon_pass: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Demasiada fuerza',
    beats: {
      ms5_1: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Sofia mete un pase bombeado a la altura del pecho por un hueco, demasiado fuerte para que Nara lo controle.',
      },
      ms5_2: {
        location: 'Gimnasio Northstar • Banda',
        text: 'El carril estaba abierto. Debió pararla.',
        choices: {
          ms5_c1: {
            label: '«Toca al pie de apoyo que pueda controlar, no solo al hueco.»',
            outcomeTag: '+2 Pase',
          },
          ms5_c2: {
            label: '«No patees hacia adelante si hay riesgo. Reviéntala afuera.»',
            outcomeTag: '-7 Moral',
          },
        },
      },
      ms5_win: {
        location: 'Gimnasio Northstar • Banda',
        text: '…Cierto. Bajarle fuerza al ras hacia el empeine de Nara. Déjeme tirar otra.',
      },
      ms5_lose: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Bien. Seguridad ante todo y a la tribuna entonces.',
      },
    },
  },

  ms_sofia_locker_broom: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Barriendo el polvo',
    beats: {
      ms6_1: {
        location: 'Gimnasio Northstar • Banda',
        text: 'El polvo junto al córner norte se pone resbaloso. ¿Quiere que barra rápido la línea de fondo o revise los vendajes de tobillo?',
        choices: {
          ms6_c1: {
            label: '«Barre el córner. Buen agarre salva rodillas.»',
            outcomeTag: '+5 Energía del equipo',
          },
          ms6_c2: {
            label: '«Revisa los vendajes. Construyamos fuerza sin golpes.»',
            outcomeTag: '+2 Físico',
          },
        },
      },
      ms6_opt1: {
        location: 'Gimnasio Northstar • Córner norte',
        text: 'La madera vuelve a agarrar bien. Sin excusas en los frenos ahora.',
      },
      ms6_opt2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Todas vendadas firme. Listas para el bloque de choque, Míster.',
      },
    },
  },

  ms_sofia_watch_timing: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Control de cronómetro',
    beats: {
      ms7_1: {
        location: 'Gimnasio Northstar • Banco',
        text: 'La pausa dura cuatro minutos, Míster. ¿Usamos el tiempo para tomar agua o repasamos la señal de presión conmigo?',
        choices: {
          ms7_c1: {
            label: '«Repasemos la señal de presión, dos pases nada más.»',
            outcomeTag: '+1 Defensa • +1 Pase',
          },
          ms7_c2: {
            label: '«Tómate los cuatro minutos sin pisar la cancha.»',
            outcomeTag: '+8 Energía',
          },
        },
      },
      ms7_opt1: {
        location: 'Gimnasio Northstar • Círculo central',
        text: 'Salir al control, tapar adentro, encerrar contra la línea. Limpio.',
      },
      ms7_opt2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Recibido, Míster. Aire parejo.',
      },
    },
  },

  // =========================================================================
  // MARA LAURENT (#5 DEL)
  // =========================================================================
  ms_mara_left_foot: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Control con la zurda',
    beats: {
      mm1_1: {
        location: 'Gimnasio Northstar • Zona de tiro',
        text: 'Mara manda a las nubes tres voleas seguidas cuando la obligan a perfilarse de zurda, fulminando con la mirada el carro de pelotas.',
      },
      mm1_2: {
        location: 'Gimnasio Northstar • Zona de tiro',
        text: 'Esta pelota está desinflada, Míster. Cambie esta porquería antes de la próxima serie.',
        choices: {
          mm1_c1: {
            label: '«Adelanta un poco el pie de apoyo primero. Tu remate está bien.»',
            outcomeTag: '+2 Tiro',
          },
          mm1_c2: {
            label: '«Deja de culpar a la pelota solo porque Giovanna metió la suya.»',
            outcomeTag: '-8 Moral',
          },
        },
      },
      mm1_win: {
        location: 'Gimnasio Northstar • Zona de tiro',
        text: 'Tsk, sí, bueno, el pie de apoyo estaba torcido. ¡Mande otra que la clavo al ángulo!',
      },
      mm1_lose: {
        location: 'Gimnasio Northstar • Zona de tiro',
        text: 'No meta el nombre de Gio en mi práctica, Míster.',
      },
    },
  },

  ms_mara_bad_pass: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Medio metro corta',
    beats: {
      mm2_1: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Perdón, Mara, otra vez muy suave!',
      },
      mm2_2: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Entonces dejen de mandar pases comprometidos, Míster. ¿Por qué tengo que correr pelotas a medio hacer?',
        choices: {
          mm2_c1: {
            label: '«La delantera que ataca el pase corto mete el doble de goles.»',
            outcomeTag: '+2 Ritmo • +4 Moral del equipo',
          },
          mm2_c2: {
            label: '«Bien, quédate en tu línea y dile a Nara que patee más fuerte.»',
            outcomeTag: '-5 Moral • -5 Moral del equipo',
          },
        },
      },
      mm2_win: {
        location: 'Gimnasio Northstar • Banda',
        text: '…Tsk. ¿El doble de goles si salgo a buscarla? Bueno. Tírala cerca mío la próxima, Na.',
      },
      mm2_lose: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Genial. Cuatro que corren y una estatua.',
      },
    },
  },

  ms_mara_vip_towel: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Toalla con iniciales',
    beats: {
      mm3_1: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Mara rechaza las toallas gastadas del club y saca una gruesa con monograma de su bolso de marca, justo cuando ve a Giovanna empapada sin nada.',
      },
      mm3_2: {
        location: 'Gimnasio Northstar • Banco',
        text: '¿Qué? Traje dos limpias. Siga mirando, Míster.',
        choices: {
          mm3_c1: {
            label: 'No decir nada. Señalar con la cabeza la toalla extra y dejar que elija.',
            outcomeTag: '+4 Moral • +5 Moral del equipo',
          },
          mm3_c2: {
            label: '«Usa las toallas baratas del club como todas, princesita.»',
            outcomeTag: '-8 Moral',
          },
        },
      },
      mm3_win: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Ugh, ¡toma, Gio, agarra! ¡No mojes el parqué como perro callejero!',
      },
      mm3_lose: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Dígame princesita una vez más y me voy directo a mi auto, Míster.',
      },
    },
  },

  ms_mara_phantom_foul: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Sin silbato',
    beats: {
      mm4_1: {
        location: 'Gimnasio Northstar • Área',
        text: 'Sofia desplaza a Mara hombro con hombro de forma limpia; Mara cae agarrándose la canilla y me mira exigiendo falta.',
      },
      mm4_2: {
        location: 'Gimnasio Northstar • Área',
        text: '¡Míster! ¡Cobre eso! ¡Me llevó puesta la cadera!',
        choices: {
          mm4_c1: {
            label: '«Siga. En los Nacionales no te van a regalar nada. Aguanta más firme.»',
            outcomeTag: '+2 Físico',
          },
          mm4_c2: {
            label: 'Tocar el silbato: «Falta de Sofia, tómense un respiro.»',
            outcomeTag: '-6 Moral • -4 Moral del equipo',
          },
        },
      },
      mm4_win: {
        location: 'Gimnasio Northstar • Área',
        text: '…¡Bueno! La próxima bajo el hombro primero, Sofia. ¡A ver si me mueves ahí!',
      },
      mm4_lose: {
        location: 'Gimnasio Northstar • Área',
        text: 'Se tiró antes de que la tocara, Míster. Increíble.',
      },
    },
  },

  ms_mara_late_ice: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Orgullo y hielo',
    beats: {
      mm5_1: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Mara insiste en correr piques extra aunque arrastra la punta derecha en cada giro.',
      },
      mm5_2: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Ni se le ocurra dejarme en el banco el segundo turno, Míster. Estoy bien.',
        choices: {
          mm5_c1: {
            label: '«Tres minutos de hielo no es debilidad. Las pros cuidan sus tobillos.»',
            outcomeTag: '+8 Energía • +4 Moral',
          },
          mm5_c2: {
            label: '«Si te duele, deja de hacerte la dura.»',
            outcomeTag: '-8 Energía • -6 Moral',
          },
        },
      },
      mm5_win: {
        location: 'Gimnasio Northstar • Banco',
        text: '…Las pros, eh. Tres minutos exactos, Míster. Tómelo con reloj.',
      },
      mm5_lose: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Míreme terminar los piques igual.',
      },
    },
  },

  ms_mara_corner_bet: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Al ángulo',
    beats: {
      mm6_1: {
        location: 'Gimnasio Northstar • Área del arco',
        text: 'Quedan cinco pelotas en el carro, Míster. ¿Clavo bombazos al ángulo o hacemos paredes a un toque con Nara?',
        choices: {
          mm6_c1: {
            label: '«Al ángulo. Mete cinco seguidas.»',
            outcomeTag: '+2 Tiro',
          },
          mm6_c2: {
            label: '«Paredes con Nara. Afinen la conexión.»',
            outcomeTag: '+2 Pase • +3 Moral del equipo',
          },
        },
      },
      mm6_opt1: {
        location: 'Gimnasio Northstar • Área del arco',
        text: 'Cinco de cinco, la red sigue temblando. Me debe elogios el domingo, Míster.',
      },
      mm6_opt2: {
        location: 'Gimnasio Northstar • Área del arco',
        text: '¡Guau, cada descarga llegó directo a mi pie!',
      },
    },
  },

  ms_mara_protein_bar: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'Barrita importada',
    beats: {
      mm7_1: {
        location: 'Gimnasio Northstar • Banco',
        text: 'El chofer dejó barritas energéticas de almendra en mi casillero. ¿Me como una antes de entrenar o tiro la caja al medio?',
        choices: {
          mm7_c1: {
            label: '«Tómate una tú. Carga energía para el turno de piques.»',
            outcomeTag: '+8 Energía',
          },
          mm7_c2: {
            label: '«Tira la caja. Que agarren todas.»',
            outcomeTag: '+4 Energía del equipo • +4 Moral del equipo',
          },
        },
      },
      mm7_opt1: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Inteligente. Nadie mete quinta marcha con el tanque vacío.',
      },
      mm7_opt2: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡Espera, esto sabe caro! ¡Bueno, la niña rica suma un punto hoy!',
      },
    },
  },
};
