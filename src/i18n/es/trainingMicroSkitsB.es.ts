import type { StorySceneOverlay } from '../index';

const CHAPTER_LABEL = 'DESCANSO DE PRÁCTICA • MICROESCENA';
const UNLOCK_HINT = 'Entre turnos de práctica lun–vie';

/**
 * Spanish overlays for captaincy-dilemma training micro-skits
 * (`src/story/trainingMicroSkits.ts` lines 1778–4534).
 */
export const TRAINING_MICRO_SKITS_B_ES: Record<string, StorySceneOverlay> = {
  // =========================================================================
  // GIOVANNA SOARES (player_01)
  // =========================================================================
  ms_gio_cap_lockup: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Las llaves del portero a las 5:50',
    unlockHint: UNLOCK_HINT,
    beats: {
      mgc1_1: {
        location: 'Gimnasio Northstar • Puerta',
        text: '¡El portero ya suena las llaves, Míster! Ya cuenta como práctica terminada, ¿no? Vámonos~',
      },
      mgc1_2: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Tú llevas el brazalete, Giovanna. Nara todavía falla el ángulo de salida y medio cono sigue tirado. ¿Qué hacemos, Míster?',
        choices: {
          mgc1_c1: {
            label: '«Diez minutos exactos. Gio hace las salidas a 1-2 con Nara hasta que salga limpio.»',
            outcomeTag: '+9 Confianza • +5 Estrés',
          },
          mgc1_c2: {
            label: '«Relevo de piques antes de cerrar. La que pierda carga la bolsa de balones hasta el tren.»',
            outcomeTag: '+10 Pasión • -6 Energía • +3 Moral',
          },
          mgc1_c3: {
            label: '«Recojan temprano, Gio. Ayuda a Nara con los conos y repasen ángulos junto al bidón.»',
            outcomeTag: '+8 Carisma • -8 Estrés',
          },
        },
      },
      mgc1_conf: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Uf, bueno, impuesto de capitana. ¡Dale, Na, dámela fuerte al pie de adelante!',
      },
      mgc1_pas: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Hecho! ¡Mara va a subir veinte balones mojados por las escaleras del metro!',
      },
      mgc1_cha: {
        location: 'Gimnasio Northstar • Banco',
        text: 'G-gracias por quedarte cinco minutos a explicarme ese desmarque, Gio…',
      },
    },
  },

  ms_gio_cap_bleachers: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Gradas llenas',
    unlockHint: UNLOCK_HINT,
    beats: {
      mgc2_1: {
        location: 'Gimnasio Northstar • Mesa de control',
        text: 'Los equipos escolares mayores llenaron las gradas en la entrada en calor, Míster. Nara se quedó helada y nuestra capitana les sonríe.',
      },
      mgc2_2: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Eh, público gratis, Míster! Mire cómo clavo un arcoíris en pleno calentamiento—',
        choices: {
          mgc2_c1: {
            label: '«Guarda los lujos. Dirige un rondo a ritmo de partido para que vean velocidad real.»',
            outcomeTag: '+11 Confianza • +5 Estrés',
          },
          mgc2_c2: {
            label: '«Sube la intensidad del cierre. Que las gradas escuchen cada cruce.»',
            outcomeTag: '+10 Pasión • +4 Moral • -4 Energía',
          },
          mgc2_c3: {
            label: '«Dale el primer toque a Nara y guíala. Tranquiliza a tu 10.»',
            outcomeTag: '+9 Carisma • -6 Estrés',
          },
        },
      },
      mgc2_conf: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Buena esa, Míster. ¡Escuche cómo suenan los pases a un toque!',
      },
      mgc2_pas: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Bien. Al menos la capitana hace ruido por el motivo correcto.',
      },
      mgc2_cha: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Cabeza arriba, Na. ¡Nadie en esa grada te frena el giro igual!',
      },
    },
  },

  ms_gio_cap_chalkboard: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Choque en la pizarra',
    unlockHint: UNLOCK_HINT,
    beats: {
      mgc3_1: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Si la capitana se queda acampando cerca del arco rival en cada jugada, no se sorprendan cuando nos agarren 2 contra 1.',
      },
      mgc3_2: {
        location: 'Gimnasio Northstar • Pizarra',
        text: '¡Oye, estoy fijando a su Fixo! ¡Y Mara también se planta al lado mío, Míster! ¿Por qué siempre me regañan a mí?!',
        choices: {
          mgc3_c1: {
            label: '«El brazalete marca el piso, Gio. Si pierden la pelota, pisas la raya de mitad de cancha.»',
            outcomeTag: '+10 Confianza • -3 Moral',
          },
          mgc3_c2: {
            label: '«Quédate arriba, pero si la pierdes vuelves a todo pique más rápido que Mara.»',
            outcomeTag: '+10 Pasión • -5 Energía',
          },
          mgc3_c3: {
            label: '«Cinco minutos de 2v2 en espacio corto. Gio y Sofia contra Mara y Nara.»',
            outcomeTag: '+8 Carisma • +6 Moral',
          },
        },
      },
      mgc3_conf: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Tch… bueno, Míster. Mitad de cancha. ¿Contenta ahora, vinchita?',
      },
      mgc3_pas: {
        location: 'Gimnasio Northstar • Pizarra',
        text: '¡Trato hecho! ¡Mira cómo le gano el pique de ida y vuelta a Mara!',
      },
      mgc3_cha: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…La verdad, esa cobertura tuya no estuvo tan mal, Gio.',
      },
    },
  },

  ms_gio_cap_window_leak: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Gotera de la ventana rota',
    unlockHint: UNLOCK_HINT,
    beats: {
      mgc4_1: {
        location: 'Gimnasio Northstar • Rincón izquierdo',
        text: 'El vidrio alto vuelve a llorar lluvia de hierro. La banda izquierda se ahoga.',
      },
      mgc4_2: {
        location: 'Gimnasio Northstar • Rincón izquierdo',
        text: '¡Uy, tobogán gratis! Vamos, Míster, nadie me alcanza sobre madera mojada—',
        choices: {
          mgc4_c1: {
            label: '«Aísla la gotera con conos, Gio. Rondas rápidas a un toque en la mitad seca.»',
            outcomeTag: '+9 Confianza • +4 Estrés',
          },
          mgc4_c2: {
            label: '«¡Sequen rápido y metan presión en media cancha a tope!»',
            outcomeTag: '+11 Pasión • -7 Energía',
          },
          mgc4_c3: {
            label: 'Hacer que la capitana reparta toallas secas y repasen video en su lugar.',
            outcomeTag: '+8 Carisma • +5 Energía • -8 Estrés',
          },
        },
      },
      mgc4_conf: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Bueno, jefa de seguridad. ¡Espacio corto, a un toque!',
      },
      mgc4_pas: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'La mitad seca es mía. Intenta seguirme el ritmo, Gio.',
      },
      mgc4_cha: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Buena decisión. Nadie se dobla un tobillo por un pestillo roto.',
      },
    },
  },

  ms_gio_cap_flyers: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Volantes de Kato Sports',
    unlockHint: UNLOCK_HINT,
    beats: {
      mgc5_1: {
        location: 'Gimnasio Northstar • Mesa de control',
        text: 'Kato Sports nos ofreció plata para balones si las chicas usan petos amarillos de la tienda sobre la camiseta y reparten cupones en el hall el domingo, Míster.',
      },
      mgc5_2: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡¿Petos amarillos ENCIMA de nuestra ropa roja?! Mara va a explotar… espera, ¿yo también me veo tonta de amarillo, Míster?',
        choices: {
          mgc5_c1: {
            label: '«Úsenlos en el hall antes del pitazo. Estamos justos con la renta y los balones.»',
            outcomeTag: '+¥2,400 • -150 Hinchas • -4 Moral',
          },
          mgc5_c2: {
            label: '«Pídele al Sr. Kato solo una lona en la mesa y descuento en cinta, sin petos.»',
            outcomeTag: '+¥1,000 • +6 Confianza',
          },
          mgc5_c3: {
            label: '«Nada de cupones. Quédense diez minutos después a pelotear con los chicos de la puerta.»',
            outcomeTag: '+180 Hinchas • +7 Carisma • +4 Moral',
          },
        },
      },
      mgc5_cash: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Diez minutos con esos chalecos neón, Gio, y vuelven directo a la caja de Amelia.',
      },
      mgc5_mid: {
        location: 'Gimnasio Northstar • Puerta',
        text: 'El Sr. Kato aceptó poner solo la lona en la mesa y darnos cinta médica, Míster. Buen arreglo.',
      },
      mgc5_clean: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡¿Vio a los chiquitos intentando mi taquito en la puerta, Míster?! ¡La mitad de sus mamás vienen el domingo!',
      },
    },
  },

  ms_gio_cap_u15_test: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Prueba sub-15 después de clases',
    unlockHint: UNLOCK_HINT,
    beats: {
      mgc6_1: {
        location: 'Gimnasio Northstar • Línea de banda',
        text: 'Su viejo ayudante de Segunda División trajo a los suplentes de su academia sub-15 después de clases, Míster. A puerta cerrada. Más grandes, más rápidos.',
      },
      mgc6_2: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Que vengan, Míster! Nadie me toca los tobillos. ¡Mire cómo bailo a su Fixo!',
        choices: {
          mgc6_c1: {
            label: '«Jueguen la prueba completa de 30 minutos. Que sientan la velocidad real en carne propia.»',
            outcomeTag: '+2 Stats del equipo • +8 Pasión • -10 Energía',
          },
          mgc6_c2: {
            label: '«Un bloque intenso de 15 minutos. Gio descarga en máximo dos toques.»',
            outcomeTag: '+1 Stat del equipo • +7 Confianza • -5 Energía',
          },
          mgc6_c3: {
            label: 'Hacer que las chicas estudien sus rotaciones sin pelota desde el banco y estiren.',
            outcomeTag: '+5 Carisma • +8 Energía • -6 Estrés',
          },
        },
      },
      mgc6_full: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Uf… bueno, su ala no se comió NI UNA bicicleta… ¡pero igual lo pasé una vez con una pared!',
      },
      mgc6_short: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡Guau, soltarla rápido de verdad congeló a su Fixo gigante! ¡No estuvo nada mal!',
      },
      mgc6_study: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Mirá qué rápido corta su ala después de pasarla, Gio. ¿Lo probamos el lunes?',
      },
    },
  },

  ms_gio_cap_corridor: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Burla en el pasillo',
    unlockHint: UNLOCK_HINT,
    beats: {
      mgc7_1: {
        location: 'Polideportivo del distrito • Pasillo',
        text: '¡¡Míster!! ¡La capitana rival del domingo le acaba de decir a su técnico que la 9 de {TEAM} solo juega para la foto cuando nadie la choca!',
      },
      mgc7_2: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Ignórala y junta los conos, Giovanna. Díganos cómo respondemos el domingo, Míster.',
        choices: {
          mgc7_c1: {
            label: '«Arranque relámpago. Gio encara directo a su Fixo desde el primer minuto.»',
            outcomeTag: 'Domingo +5% ATQ/+4% RIT • +6 Confianza',
          },
          mgc7_c2: {
            label: '«Cerramos nuestra mitad. Gio baja primero y encierra a su ala.»',
            outcomeTag: 'Domingo +6% DEF • +6 Pasión',
          },
          mgc7_c3: {
            label: '«Ríete y sigue. Practiquen salidas limpias a un toque contra su presión.»',
            outcomeTag: 'Domingo +5% MED/+4% DEF • +6 Carisma',
          },
        },
      },
      mgc7_atk: {
        location: 'Gimnasio Northstar • Pasillo',
        text: '¿Para la foto? ¡Que mire lo que pasa cuando no freno hasta el pitazo!',
      },
      mgc7_def: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Si la capitana de verdad cierra esa banda, no pisan el área.',
      },
      mgc7_mid: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Dos toques y chau presión~ ¡Espérate a que corra detrás de sombras!',
      },
    },
  },

  // =========================================================================
  // NARA GIANNINI (player_02)
  // =========================================================================
  ms_nara_cap_lockup: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Las llaves del portero a las 5:50',
    unlockHint: UNLOCK_HINT,
    beats: {
      mnc1_1: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'P-perdón a todas… el portero espera en la puerta y todavía fallé dos descargas en diagonal… las estoy atrasando como capitana…',
      },
      mnc1_2: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Tú marcas el ritmo, Nara. Quedan diez minutos antes de cerrar. ¿Qué ordena, Míster?',
        choices: {
          mnc1_c1: {
            label: '«Diez minutos exactos. Nara canta en voz alta cada pase diagonal.»',
            outcomeTag: '+9 Confianza • +5 Estrés',
          },
          mnc1_c2: {
            label: '«Pique de cierre. La última arrastra la bolsa de balones hasta el portón.»',
            outcomeTag: '+10 Pasión • -6 Energía • +3 Moral',
          },
          mnc1_c3: {
            label: '«Recojan temprano. Tomen aire junto al bidón y repasen espacios.»',
            outcomeTag: '+8 Carisma • -8 Estrés',
          },
        },
      },
      mnc1_conf: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡S-sí! «¡GIO, BANDA OPUESTA!» …Bien, ¡esta va limpia!',
      },
      mnc1_pas: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Sin piedad ni para la capitana tímida! ¡Mueve esas piernas, Na!',
      },
      mnc1_cha: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Uf… me dejaron de temblar las manos en cuanto dejamos de apurarnos. Gracias, Míster.',
      },
    },
  },

  ms_nara_cap_bleachers: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Gradas llenas',
    unlockHint: UNLOCK_HINT,
    beats: {
      mnc2_1: {
        location: 'Gimnasio Northstar • Mesa de control',
        text: 'Padres y equipos escolares mayores llenaron las gradas de madera para la entrada en calor, Míster. Nara aprieta el brazalete como una pelota antiestrés.',
      },
      mnc2_2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'M-mucha gente está mirando directo a nuestro banco… ¡¿y si me olvido la voz de la entrada en calor?!',
        choices: {
          mnc2_c1: {
            label: '«Pasa al círculo central, Nara. Canta el ejercicio una vez, fuerte y claro.»',
            outcomeTag: '+11 Confianza • +5 Estrés',
          },
          mnc2_c2: {
            label: '«Sin discursos. ¡Suban el ritmo del calentamiento para que nadie piense de más!»',
            outcomeTag: '+10 Pasión • +4 Moral • -4 Energía',
          },
          mnc2_c3: {
            label: 'Decirle a Nara que solo esperan que Gio se enrede en una bicicleta: «Respira.»',
            outcomeTag: '+9 Carisma • -6 Estrés',
          },
        },
      },
      mnc2_conf: {
        location: 'Gimnasio Northstar • Círculo central',
        text: '¡T-trenza de tres a dos toques! …Eh, ¡nadie se rió! ¡Vamos!',
      },
      mnc2_pas: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Bien. El ruido deja de importar cuando corre la pelota.',
      },
      mnc2_cha: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡¡Oiga!! Míster, ¡¿por qué siempre ligo yo?! Espera, ¿de verdad hiciste reír a Na?',
      },
    },
  },

  ms_nara_cap_chalkboard: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Choque en la pizarra',
    unlockHint: UNLOCK_HINT,
    beats: {
      mnc3_1: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Diles a tus dos delanteras que dejen de acampar en el córner rival, capitana, o me dejan otra vez 1 contra 2.',
      },
      mnc3_2: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'E-eh… si Gio y Mara bajan mucho me quedo sin salidas, p-pero si se quedan arriba a Sofia la rodean… ¿Míster?',
        choices: {
          mnc3_c1: {
            label: '«Se respeta la línea de Nara en la pizarra. Todas bajan hasta su marca de mitad de cancha.»',
            outcomeTag: '+10 Confianza • -3 Moral',
          },
          mnc3_c2: {
            label: '«Quédense arriba. Quien pierda la pelota vuelve primero a toda carrera junto a Sofia.»',
            outcomeTag: '+10 Pasión • -5 Energía',
          },
          mnc3_c3: {
            label: '«Dejen de discutir sobre tiza. Nara arma parejas para 5 minutos de 2v2.»',
            outcomeTag: '+8 Carisma • +6 Moral',
          },
        },
      },
      mnc3_conf: {
        location: 'Gimnasio Northstar • Pizarra',
        text: '…Bueno. Línea de mitad cuando la perdamos. No te quejes si mi contra es más corta, Nara.',
      },
      mnc3_pas: {
        location: 'Gimnasio Northstar • Pizarra',
        text: '¡Justo! ¡Pero ponla limpia adelante, Capi!',
      },
      mnc3_cha: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Uf… jugar cinco minutos calmó a todas mucho más rápido que discutir…',
      },
    },
  },

  ms_nara_cap_window_leak: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Gotera de la ventana rota',
    unlockHint: UNLOCK_HINT,
    beats: {
      mnc4_1: {
        location: 'Gimnasio Northstar • Rincón izquierdo',
        text: '¡M-Míster! Entró lluvia por la ventana rota de arriba. ¡Hay un charco resbaloso justo en la banda izquierda!',
      },
      mnc4_2: {
        location: 'Gimnasio Northstar • Rincón izquierdo',
        text: 'Solo falta que Mara corte por ahí a toda carrera. Buen ojo, Nara. ¿Qué entrenamos en cambio, Míster?',
        choices: {
          mnc4_c1: {
            label: '«Conos en la franja mojada. Nara dirige trabajo rápido a un toque en el carril seco.»',
            outcomeTag: '+9 Confianza • +4 Estrés',
          },
          mnc4_c2: {
            label: '«¡Sequen rápido y metan series intensas de presión en media cancha!»',
            outcomeTag: '+11 Pasión • -7 Energía',
          },
          mnc4_c3: {
            label: '«Baldes abajo, toallas afuera. Estiren y repasen marcas con los cuadernos.»',
            outcomeTag: '+8 Carisma • +5 Energía • -8 Estrés',
          },
        },
      },
      mnc4_conf: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Ángulos cortos, primer toque suave… ¡esta serie sí la puedo cantar!',
      },
      mnc4_pas: {
        location: 'Gimnasio Northstar • Banda derecha',
        text: 'Buen aviso antes de calentar, Nara. Con el lado seco alcanza.',
      },
      mnc4_cha: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Qué alivio revisar antes de que alguien se cayera… ¡además todas leyeron mis notas!',
      },
    },
  },

  ms_nara_cap_flyers: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Volantes de Kato Sports',
    unlockHint: UNLOCK_HINT,
    beats: {
      mnc5_1: {
        location: 'Gimnasio Northstar • Mesa de control',
        text: 'Kato Sports nos ofreció plata para balones y alquiler si las chicas usan petos llamativos de la tienda sobre su ropa y reparten cupones en el hall el domingo, Míster.',
      },
      mnc5_2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Soy pésima acercándome a desconocidos con volantes… p-pero si {TEAM} necesita la plata de los balones, me pongo el peto…',
        choices: {
          mnc5_c1: {
            label: '«Repártanlos antes del partido. De verdad necesitamos ese dinero para material.»',
            outcomeTag: '+¥2,400 • -150 Hinchas • -4 Moral',
          },
          mnc5_c2: {
            label: '«Pídele al Sr. Kato solo una lona en la mesa y descuento en cinta. No ensucien las camisetas.»',
            outcomeTag: '+¥1,000 • +6 Confianza',
          },
          mnc5_c3: {
            label: '«Nada de cupones. Deja que los chicos de la puerta hagan pases con Nara tras la práctica.»',
            outcomeTag: '+180 Hinchas • +7 Carisma • +4 Moral',
          },
        },
      },
      mnc5_cash: {
        location: 'Gimnasio Northstar • Banco',
        text: 'E-eh… «Oferta en Kato Sports…» Nadie agarró los míos salvo el primito de Gio…',
      },
      mnc5_mid: {
        location: 'Gimnasio Northstar • Puerta',
        text: 'Cuando Nara preguntó con educación si servía una lona en la mesa, el Sr. Kato aceptó enseguida: ¡¥1,000 y descuento en cinta!',
      },
      mnc5_clean: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Los chicos de primaria solo querían alguien que les devolviera la pelota! ¡Todos sus papás dijeron que vienen a alentar el domingo!',
      },
    },
  },

  ms_nara_cap_u15_test: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Prueba sub-15 después de clases',
    unlockHint: UNLOCK_HINT,
    beats: {
      mnc6_1: {
        location: 'Gimnasio Northstar • Línea de banda',
        text: 'Su viejo ayudante de Segunda División trajo a los suplentes de su academia sub-15 después de clases, Míster. Más grandes, más rápidos, sin marcador.',
      },
      mnc6_2: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'E-esos mediocampistas de academia cierran los pases el doble de rápido que los equipos del domingo… ¿p-podemos seguirles el ritmo, Míster?',
        choices: {
          mnc6_c1: {
            label: '«Prueba completa de 30 minutos. Que Nara sienta presión real y la aguante.»',
            outcomeTag: '+2 Stats del equipo • +8 Pasión • -10 Energía',
          },
          mnc6_c2: {
            label: '«Un bloque intenso de 15 minutos. Nara mira por encima del hombro antes de cada control.»',
            outcomeTag: '+1 Stat del equipo • +7 Confianza • -5 Energía',
          },
          mnc6_c3: {
            label: '«Miren sus triángulos en cancha partida con el cuaderno de Nara y estiren.»',
            outcomeTag: '+5 Carisma • +8 Energía • -6 Estrés',
          },
        },
      },
      mnc6_full: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Uf… me la quitaron tres veces al principio… ¡p-pero al final metí dos paredes a un toque y los pasé!',
      },
      mnc6_short: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡Mirar antes de que llegue me quitó todas sus entradas de encima! ¡Sí funcionó!',
      },
      mnc6_study: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Muéstrame esa página sobre su rotación al segundo palo, Nara.',
      },
    },
  },

  ms_nara_cap_corridor: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Burla en el pasillo',
    unlockHint: UNLOCK_HINT,
    beats: {
      mnc7_1: {
        location: 'Polideportivo del distrito • Pasillo',
        text: 'M-Míster… la capitana rival del domingo vio mi cuaderno en el pasillo y le dijo a su banco que la 10 de {TEAM} suelta la pelota apenas alguien le grita cerca…',
      },
      mnc7_2: {
        location: 'Gimnasio Northstar • Pasillo',
        text: '¡¿Ah, no?! ¡A nuestra Capi no le habla así! ¡Díganos que les pasamos por encima el domingo, Míster!',
        choices: {
          mnc7_c1: {
            label: '«Arranque relámpago. Suelten los pases filtrados de Nara desde el pitazo inicial.»',
            outcomeTag: 'Domingo +5% ATQ/+4% RIT • +6 Confianza',
          },
          mnc7_c2: {
            label: '«Cerramos nuestra mitad. Protejan a Nara y desafíenlas a romper a Sofia y Nastya.»',
            outcomeTag: 'Domingo +6% DEF • +6 Pasión',
          },
          mnc7_c3: {
            label: '«Ni caso, Nara. Practiquen triángulos serenos a un toque bajo presión.»',
            outcomeTag: 'Domingo +5% MED/+4% DEF • +6 Carisma',
          },
        },
      },
      mnc7_atk: {
        location: 'Gimnasio Northstar • Pasillo',
        text: '¡N-no me voy a congelar el domingo! ¡Les voy a partir el medio entero!',
      },
      mnc7_def: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Nadie toca a nuestra capitana sin chocar primero conmigo.',
      },
      mnc7_mid: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Un toque lejos de la presión… pueden gritar todo el partido y ni la van a oler.',
      },
    },
  },

  // =========================================================================
  // SOFIA VARGA (player_03)
  // =========================================================================
  ms_sofia_cap_lockup: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Las llaves del portero a las 5:50',
    unlockHint: UNLOCK_HINT,
    beats: {
      msc1_1: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Diez minutos para que el portero cierre el portón, Míster. Mi salida con pierna mala sigue saliendo medio metro abierta. Vuelvo a armar los conos.',
      },
      msc1_2: {
        location: 'Gimnasio Northstar • Área',
        text: 'La sastre ya alineó esos altares naranjas desde las cinco y treinta y cinco, Míster.',
        choices: {
          msc1_c1: {
            label: '«Diez minutos exactos. Sofia mete cinco pases limpios a Nara y cerramos.»',
            outcomeTag: '+9 Confianza • +5 Estrés',
          },
          msc1_c2: {
            label: '«Pique final en equipo. La última carga la bolsa pesada hasta el tren.»',
            outcomeTag: '+10 Pasión • -6 Energía • +3 Moral',
          },
          msc1_c3: {
            label: '«Corta aquí, Sofia. Toma agua con las chicas y cuida las piernas.»',
            outcomeTag: '+8 Carisma • -8 Estrés',
          },
        },
      },
      msc1_conf: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Cinco pases limpios y barremos. Lista, Nara.',
      },
      msc1_pas: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Bien. Nadie me gana en piques.',
      },
      msc1_cha: {
        location: 'Gimnasio Northstar • Banco',
        text: '…Claro. Toma, Nara. Botella fría de mi bolso.',
      },
    },
  },

  ms_sofia_cap_bleachers: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Gradas llenas',
    unlockHint: UNLOCK_HINT,
    beats: {
      msc2_1: {
        location: 'Gimnasio Northstar • Mesa de control',
        text: 'Chicos mayores llenaron la baranda de madera en el calentamiento, Míster. Un par susurraron que la capitana de {TEAM} parece una muñeca embrujada. Sofia ni parpadeó.',
      },
      msc2_2: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Que susurren. Solo dígame si seguimos con el calentamiento normal o subimos la marcha, Míster.',
        choices: {
          msc2_c1: {
            label: '«Fría, Sofia. Posesión filosa pasando justo delante de la baranda.»',
            outcomeTag: '+11 Confianza • +5 Estrés',
          },
          msc2_c2: {
            label: '«Sube el ritmo. Que tus quites retumben por todo el gimnasio.»',
            outcomeTag: '+10 Pasión • +4 Moral • -4 Energía',
          },
          msc2_c3: {
            label: '«Revisa primero cómo está Nara. Reparte cinta extra y afloja el banco.»',
            outcomeTag: '+9 Carisma • -6 Estrés',
          },
        },
      },
      msc2_conf: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Las caras dejan de importar en cuanto movemos la pelota.',
      },
      msc2_pas: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Acérquense a la baranda y escuchen cómo suena un cruce limpio.',
      },
      msc2_cha: {
        location: 'Gimnasio Northstar • Banco',
        text: '…Nara. Toma un trago y deja de mirar la tribuna. Estoy justo detrás de ti.',
      },
    },
  },

  ms_sofia_cap_chalkboard: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Choque en la pizarra',
    unlockHint: UNLOCK_HINT,
    beats: {
      msc3_1: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Dibujé tres líneas claras, Míster, ¡y las dos delanteras siguen paradas en el punto penal rival!',
      },
      msc3_2: {
        location: 'Gimnasio Northstar • Pizarra',
        text: '¡Será porque tus reglas de capitana suenan a guardia de prisión, Sofia! Míster, ¿la respalda a ella o a nosotras?',
        choices: {
          msc3_c1: {
            label: '«La línea defensiva de Sofia se respeta. Todas bajan a su marca de tiza.»',
            outcomeTag: '+10 Confianza • -3 Moral',
          },
          msc3_c2: {
            label: '«Presionen arriba. Quien la regale corre detrás de Sofia para proteger a Nastya.»',
            outcomeTag: '+10 Pasión • -5 Energía',
          },
          msc3_c3: {
            label: '«Suelta la tiza, Sofia. Pregúntale a cada una dónde quiere la pelota en un 2v2.»',
            outcomeTag: '+8 Carisma • +6 Moral',
          },
        },
      },
      msc3_conf: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Bien. Entonces dejen de quejarse y pisen la línea al perderla.',
      },
      msc3_pas: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Está bien, pero si fallan, no troten.',
      },
      msc3_cha: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…Espera. ¿Pedirles su perfil bueno de verdad frenó dos peleas en una sola serie?',
      },
    },
  },

  ms_sofia_cap_window_leak: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Gotera de la ventana rota',
    unlockHint: UNLOCK_HINT,
    beats: {
      msc4_1: {
        location: 'Gimnasio Northstar • Rincón izquierdo',
        text: 'Se cuela lluvia por el vidrio alto rajado, Míster. Ya puse dos baldes. La madera de la esquina izquierda patina.',
      },
      msc4_2: {
        location: 'Gimnasio Northstar • Rincón izquierdo',
        text: 'Vamos, muñeca embrujada, déjanos correr la banda igual. Nadie resbala si va en puntas de pie~',
        choices: {
          msc4_c1: {
            label: '«Conos dentro del carril seco. Solo triángulos rápidos a un toque.»',
            outcomeTag: '+9 Confianza • +4 Estrés',
          },
          msc4_c2: {
            label: '«¡Pasen el trapo dos veces y metan presión intensa en la mitad seca!»',
            outcomeTag: '+11 Pasión • -7 Energía',
          },
          msc4_c3: {
            label: '«Toallas afuera. Analicen los duelos del domingo cuidando las piernas.»',
            outcomeTag: '+8 Carisma • +5 Energía • -8 Estrés',
          },
        },
      },
      msc4_conf: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Igual la cancha chica nos vuelve más precisas.',
      },
      msc4_pas: {
        location: 'Gimnasio Northstar • Banda derecha',
        text: 'La mitad seca está libre. Presionan cuando yo cante.',
      },
      msc4_cha: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Bien. Mejor que vendar cuatro esguinces el sábado.',
      },
    },
  },

  ms_sofia_cap_flyers: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Volantes de Kato Sports',
    unlockHint: UNLOCK_HINT,
    beats: {
      msc5_1: {
        location: 'Gimnasio Northstar • Mesa de control',
        text: 'Kato Sports ofreció plata para el club si el equipo usa petos amarillos de la tienda sobre las camisetas y reparte cupones en el hall el domingo, Míster.',
      },
      msc5_2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Nos faltan conos y cinta médica, Míster. Si pararme en la puerta con peto amarillo paga la cuenta, lo hago, salvo que tenga un plan más limpio.',
        choices: {
          msc5_c1: {
            label: '«Úsenlos en el hall antes del inicio. El alquiler del gimnasio va primero.»',
            outcomeTag: '+¥2,400 • -150 Hinchas • -4 Moral',
          },
          msc5_c2: {
            label: 'Mandar a Sofia a negociar solo una lona en la mesa y stock de cinta.',
            outcomeTag: '+¥1,000 • +6 Confianza',
          },
          msc5_c3: {
            label: '«Sin cupones. Saca una pelota para que Sofia les enseñe a los chicos a atar los cordones.»',
            outcomeTag: '+180 Hinchas • +7 Carisma • +4 Moral',
          },
        },
      },
      msc5_cash: {
        location: 'Gimnasio Northstar • Banco',
        text: '…Solo antes del pitazo. Nada de fotos, Mara.',
      },
      msc5_mid: {
        location: 'Gimnasio Northstar • Puerta',
        text: '¡Sofia miró fijo al Sr. Kato hasta que soltó ¥1,000 y dos cajas de cinta de zinc solo por una lona en la mesa!',
      },
      msc5_clean: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…Una defensora chiquita esperó callada a que le acomodara bien la canillera antes de salir corriendo.',
      },
    },
  },

  ms_sofia_cap_u15_test: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Prueba sub-15 después de clases',
    unlockHint: UNLOCK_HINT,
    beats: {
      msc6_1: {
        location: 'Gimnasio Northstar • Línea de banda',
        text: 'Su viejo ayudante de Segunda División trajo a los suplentes de su academia sub-15 después de clases, Míster. Más grandes, más rápidos. A puerta cerrada.',
      },
      msc6_2: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Buena prueba para nuestra última línea, si todas me ayudan a defender en vez de mirar desde mitad de cancha.',
        choices: {
          msc6_c1: {
            label: '«Prueba completa de 30 minutos. Que Sofia ordene todo el bloque bajo fuego.»',
            outcomeTag: '+2 Stats del equipo • +8 Pasión • -10 Energía',
          },
          msc6_c2: {
            label: '«Un bloque intenso de 15 minutos. Salidas rápidas a dos toques ante la presión.»',
            outcomeTag: '+1 Stat del equipo • +7 Confianza • -5 Energía',
          },
          msc6_c3: {
            label: '«Anoten sus ángulos de presión desde el banco con los cuadernos y estiren.»',
            outcomeTag: '+5 Carisma • +8 Energía • -6 Estrés',
          },
        },
      },
      msc6_full: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Uf… no pude frenar sola a su 9. Menos mal que Nara bajó a tapar el hueco.',
      },
      msc6_short: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Quince minutos bastaron. Cada pase llegó a destino antes de que cerraran.',
      },
      msc6_study: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Runas filosas, Sofia. Vigila la sombra que se cuela por la banda débil el domingo.',
      },
    },
  },

  ms_sofia_cap_corridor: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Burla en el pasillo',
    unlockHint: UNLOCK_HINT,
    beats: {
      msc7_1: {
        location: 'Polideportivo del distrito • Pasillo',
        text: 'La capitana rival del domingo les decía recién junto a los bebederos que presionen sin parar a nuestra Fixo porque no sé salir de una trampa a velocidad, Míster.',
      },
      msc7_2: {
        location: 'Gimnasio Northstar • Pasillo',
        text: '¡¡Ja!! ¿La provocó a Sofia?! ¿Qué tan duro les damos el domingo, Míster?!',
        choices: {
          msc7_c1: {
            label: '«Arranque relámpago. Que su defensa entre en pánico antes de poder presionar a Sofia.»',
            outcomeTag: 'Domingo +5% ATQ/+4% RIT • +6 Confianza',
          },
          msc7_c2: {
            label: '«Cerramos el centro. Que intenten pasar por encima de la capitana Sofia.»',
            outcomeTag: 'Domingo +6% DEF • +6 Pasión',
          },
          msc7_c3: {
            label: '«Cabeza fría. Pulimos salidas a un toque para que su presión pegue al aire.»',
            outcomeTag: 'Domingo +5% MED/+4% DEF • +6 Carisma',
          },
        },
      },
      msc7_atk: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Que corran detrás de mis talones en vez de los de Sofia.',
      },
      msc7_def: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Que venga a presionarme de frente. A ver quién rebota.',
      },
      msc7_mid: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Triángulos limpios dejan a las bocazas corriendo en círculos.',
      },
    },
  },

  // =========================================================================
  // MARA LAURENT (player_04)
  // =========================================================================
  ms_mara_cap_lockup: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Las llaves del portero a las 5:50',
    unlockHint: UNLOCK_HINT,
    beats: {
      mmc1_1: {
        location: 'Gimnasio Northstar • Puerta',
        text: 'Mi chofer espera afuera, Míster. Se terminó la práctica. Otra puede juntar esos conos.',
      },
      mmc1_2: {
        location: 'Gimnasio Northstar • Área',
        text: 'Quien porta el brazalete cierra el portón al final, leona.',
        choices: {
          mmc1_c1: {
            label: '«Diez minutos exactos primero. La capitana Mara dirige entradas 1-2 al área.»',
            outcomeTag: '+9 Confianza • +5 Estrés',
          },
          mmc1_c2: {
            label: '«Pique final. La que llegue última saca la bolsa de balones.»',
            outcomeTag: '+10 Pasión • -6 Energía • +3 Moral',
          },
          mmc1_c3: {
            label: '«Cierren juntas junto al bidón. Repartan la carga y cuiden las piernas.»',
            outcomeTag: '+8 Carisma • -8 Estrés',
          },
        },
      },
      mmc1_conf: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Bueno. Diez minutos más, a fondo. No me tires una descarga floja, Nara.',
      },
      mmc1_pas: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Hecho. Cero chances de que toque esa bolsa sucia.',
      },
      mmc1_cha: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡G-gracias por ayudarme a cerrar la bolsa de balones, Mara…!',
      },
    },
  },

  ms_mara_cap_bleachers: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Gradas llenas',
    unlockHint: UNLOCK_HINT,
    beats: {
      mmc2_1: {
        location: 'Gimnasio Northstar • Mesa de control',
        text: 'Padres y algunos alumnos de la academia privada de Mara entraron a las gradas durante el calentamiento, Míster.',
      },
      mmc2_2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Tch, ¡¿qué hacen chicos de mi colegio sentados en este gimnasio polvoriento?! ¡No me hagan pasar vergüenza allá adentro!',
        choices: {
          mmc2_c1: {
            label: '«Muéstrenles el nivel real de {TEAM}. Mara lidera definición a ritmo de partido.»',
            outcomeTag: '+11 Confianza • +5 Estrés',
          },
          mmc2_c2: {
            label: '«¡Suban la intensidad del cierre! ¡Que retumben las tablas del piso!»',
            outcomeTag: '+10 Pasión • +4 Moral • -4 Energía',
          },
          mmc2_c3: {
            label: 'Olvida quién mira. Haz que Mara arme pases suaves en pareja para soltar a Nara.',
            outcomeTag: '+9 Carisma • -6 Estrés',
          },
        },
      },
      mmc2_conf: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Miren el ángulo superior. A ver si el equipo de su colegio patea así.',
      },
      mmc2_pas: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Al menos el orgullo de Mara calla la tribuna.',
      },
      mmc2_cha: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…Saca los ojos de la grada, Nara. Solo pónmela en el pie derecho.',
      },
    },
  },

  ms_mara_cap_chalkboard: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Choque en la pizarra',
    unlockHint: UNLOCK_HINT,
    beats: {
      mmc3_1: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Tú llevas el brazalete, Mara. Deja de mirar el partido cuando perdemos la pelota.',
      },
      mmc3_2: {
        location: 'Gimnasio Northstar • Pizarra',
        text: '¡Yo hago los goles! ¡¿Por qué voy a gastar piernas bajando detrás de Giovanna?! ¡Dígale, Míster!',
        choices: {
          mmc3_c1: {
            label: '«La capitana baja hasta la marca de mitad de cancha al perderla. Sin excepciones.»',
            outcomeTag: '+10 Confianza • -3 Moral',
          },
          mmc3_c2: {
            label: '«Quédate arriba. Quien la pierda corre atrás con todo hasta alcanzar a su marca.»',
            outcomeTag: '+10 Pasión • -5 Energía',
          },
          mmc3_c3: {
            label: '«Cinco minutos de 2v2 en espacio corto. Mara y Sofia defienden juntas.»',
            outcomeTag: '+8 Carisma • +6 Moral',
          },
        },
      },
      mmc3_conf: {
        location: 'Gimnasio Northstar • Pizarra',
        text: '…Bueno. Mitad de cancha. Más vale que estén listas cuando la recupere.',
      },
      mmc3_pas: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Trato hecho. Igual nadie le gana a mi pique de regreso.',
      },
      mmc3_cha: {
        location: 'Gimnasio Northstar • Área',
        text: 'Dos senderos se cerraron limpios en cuanto calló el trueno.',
      },
    },
  },

  ms_mara_cap_window_leak: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Gotera de la ventana rota',
    unlockHint: UNLOCK_HINT,
    beats: {
      mmc4_1: {
        location: 'Gimnasio Northstar • Rincón izquierdo',
        text: 'La tormenta vuelve a colarse por el vidrio alto roto. El sendero izquierdo se vuelve traicionero.',
      },
      mmc4_2: {
        location: 'Gimnasio Northstar • Rincón izquierdo',
        text: '¡¿Qué clase de gimnasio venido a menos ni siquiera arregla un pestillo?! Igual no me cancele los piques, Míster.',
        choices: {
          mmc4_c1: {
            label: '«Conos alrededor del charco. Definición rápida a un toque en la mitad seca.»',
            outcomeTag: '+9 Confianza • +4 Estrés',
          },
          mmc4_c2: {
            label: '«¡Pasen el trapo dos veces y metan series de presión a tope en el lado seco!»',
            outcomeTag: '+11 Pasión • -7 Energía',
          },
          mmc4_c3: {
            label: '«Baldes abajo, toallas afuera. Estiren y repasen marcas con piernas frescas.»',
            outcomeTag: '+8 Carisma • +5 Energía • -8 Estrés',
          },
        },
      },
      mmc4_conf: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Bien. Media cancha sobra para definir de primera.',
      },
      mmc4_pas: {
        location: 'Gimnasio Northstar • Banda derecha',
        text: 'Por fin nadie frena por una simple gotera.',
      },
      mmc4_cha: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Gracias por traer las toallas extra, Mara.',
      },
    },
  },

  ms_mara_cap_flyers: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Volantes de Kato Sports',
    unlockHint: UNLOCK_HINT,
    beats: {
      mmc5_1: {
        location: 'Gimnasio Northstar • Mesa de control',
        text: 'Kato Sports ofreció plata para el alquiler del club si las chicas usan petos amarillos de la tienda sobre su camiseta y reparten cupones en el hall antes de que llegue la gente el domingo, Míster.',
      },
      mmc5_2: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡¿Petos neón de tienda encima de nuestro uniforme?! ¡¿Sabe quién de mi colegio puede entrar a esas gradas?!',
        choices: {
          mmc5_c1: {
            label: '«Repártanlos antes del partido. {TEAM} anda justo con el alquiler y necesita esa plata.»',
            outcomeTag: '+¥2,400 • -150 Hinchas • -4 Moral',
          },
          mmc5_c2: {
            label: 'Mandar a Mara a negociar una lona en la mesa y descuento en cinta, sin petos.',
            outcomeTag: '+¥1,000 • +6 Confianza',
          },
          mmc5_c3: {
            label: '«Nada de cupones. Quédense diez minutos tras la práctica para que los chicos de la puerta pateen al arco.»',
            outcomeTag: '+180 Hinchas • +7 Carisma • +4 Moral',
          },
        },
      },
      mmc5_cash: {
        location: 'Gimnasio Northstar • Banco',
        text: '…Bueno. Apenas suene el silbato de calentamiento, ese chaleco amarillo feo se va al fondo de mi bolso.',
      },
      mmc5_mid: {
        location: 'Gimnasio Northstar • Puerta',
        text: '¡Mara encaró al Sr. Kato como presidenta de club y cerró ¥1,000 solo por una lona en la mesa, Míster!',
      },
      mmc5_clean: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…Bueno, el zurdazo de ese nene de tercero no estuvo tan mal.',
      },
    },
  },

  ms_mara_cap_u15_test: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Prueba sub-15 después de clases',
    unlockHint: UNLOCK_HINT,
    beats: {
      mmc6_1: {
        location: 'Gimnasio Northstar • Línea de banda',
        text: 'Su viejo ayudante de Segunda División trajo a los suplentes de su academia sub-15 después de clases, Míster. Más grandes, más rápidos. A puerta cerrada.',
      },
      mmc6_2: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¿Chicos de academia? ¡Bien, por fin alguien más rápido que las defensas de la liga para transpirar en serio!',
        choices: {
          mmc6_c1: {
            label: '«Partido completo de 30 minutos. Veamos cómo responde tu ritmo contra piernas sub-15.»',
            outcomeTag: '+2 Stats del equipo • +8 Pasión • -10 Energía',
          },
          mmc6_c2: {
            label: '«Un bloque intenso de 15 minutos. Mara define o descarga en máximo dos toques.»',
            outcomeTag: '+1 Stat del equipo • +7 Confianza • -5 Energía',
          },
          mmc6_c3: {
            label: '«Estudien sus trampas de presión desde la baranda con los cuadernos y estiren.»',
            outcomeTag: '+5 Carisma • +8 Energía • -6 Estrés',
          },
        },
      },
      mmc6_full: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Uf… bueno, su Fixo no me dejó girar ni una vez sola… tuve que apoyarme en Nara.',
      },
      mmc6_short: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Descarga rápida y pique al espacio. ¡Dejamos clavada a su defensa más alta!',
      },
      mmc6_study: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Mira cómo su Pívot bloquea a la marca antes de tocarla… bueno, muéstreme eso el lunes.',
      },
    },
  },

  ms_mara_cap_corridor: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Burla en el pasillo',
    unlockHint: UNLOCK_HINT,
    beats: {
      mmc7_1: {
        location: 'Polideportivo del distrito • Pasillo',
        text: '¡Míster! ¡La capitana rival del domingo se rio en la puerta diciendo que la 5 de {TEAM} es una niña rica inflanúmeros que se borra apenas la marcan encima!',
      },
      mmc7_2: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'No pierdas la cabeza por una provocación barata, Mara. ¿Cómo respondemos el domingo, Míster?',
        choices: {
          mmc7_c1: {
            label: '«Arranque relámpago. Mara rompe directo su última línea desde el primer minuto.»',
            outcomeTag: 'Domingo +5% ATQ/+4% RIT • +6 Confianza',
          },
          mmc7_c2: {
            label: '«Cerramos nuestra mitad. Mara tapa el carril y castiga cada pérdida.»',
            outcomeTag: 'Domingo +6% DEF • +6 Pasión',
          },
          mmc7_c3: {
            label: '«Olviden el duelo de egos. Pulimos escapes a un toque contra su doble marca.»',
            outcomeTag: 'Domingo +5% MED/+4% DEF • +6 Carisma',
          },
        },
      },
      mmc7_atk: {
        location: 'Gimnasio Northstar • Pasillo',
        text: '¿Marca encima? Mira cómo la dejo comiendo polvo antes de los cinco minutos.',
      },
      mmc7_def: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Bueno. Corto yo misma su salida y después liquido la contra.',
      },
      mmc7_mid: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Si me doblan la marca, otra entra sola al arco vacío. Cuenta fácil.',
      },
    },
  },

  // =========================================================================
  // NASTYA ABRAMOVIC (player_05)
  // =========================================================================
  ms_nastya_cap_calls: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Ejercicio en dos palabras',
    unlockHint: UNLOCK_HINT,
    beats: {
      ms_na_calls_1: {
        location: 'Gimnasio Northstar • Área',
        text: 'Entre series, Nastya se arrodilla junto al palo murmurando «Paso, bajo, cambio» por lo bajo, como si memorizara códigos de juego.',
      },
      ms_na_calls_2: {
        location: 'Gimnasio Northstar • Área',
        text: 'Tres respiraciones o menos, Míster. Los conjuros largos se quiebran cuando gira la tormenta.',
        choices: {
          ms_na_calls_drill: {
            label: '«Haz diez repeticiones rápidas de voces con Sofia y Nara. Fijen el reflejo.»',
            outcomeTag: '+3 Moral, +2 Confianza Cap.',
          },
          ms_na_calls_edge: {
            label: '«Hazlo simple: grita “Mía” en cada pelota suelta dentro del área.»',
            outcomeTag: '+2 Moral, Domingo +4% DEF',
          },
        },
      },
      ms_na_calls_3: {
        location: 'Gimnasio Northstar • Área',
        text: 'El juramento está sellado, Míster.',
      },
    },
  },

  ms_nastya_cap_outlets: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Salida rodando la pelota',
    unlockHint: UNLOCK_HINT,
    beats: {
      ms_na_out_1: {
        location: 'Gimnasio Northstar • Área',
        text: 'Nastya sostiene dos balones a la vez, esperando que Nara mire atrás antes de rodar una salida limpia directo a su pie de apoyo.',
      },
      ms_na_out_2: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '¡Guau, rodó justo a mi carrera sin dar ni un bote!',
      },
      ms_na_out_3: {
        location: 'Gimnasio Northstar • Área',
        text: 'Vista antes del paso, Nara. ¿Qué carril recibe la primera flecha el domingo, Míster?',
        choices: {
          ms_na_out_atk: {
            label: '«Busca rápido a Giovanna y Mara. Convierte cada atajada en contragolpe.»',
            outcomeTag: '+2 Moral, Domingo +4% ATQ',
          },
          ms_na_out_charisma: {
            label: '«Sigue saliendo corto con Nara. Que las cuatro se asienten con la pelota.»',
            outcomeTag: '+3 Moral, +2 Carisma Cap.',
          },
        },
      },
      ms_na_out_4: {
        location: 'Gimnasio Northstar • Área',
        text: 'La brújula está fijada, Míster.',
      },
    },
  },

  ms_nastya_cap_thermos: {
    chapterLabel: CHAPTER_LABEL,
    title: 'Vaso extra del termo',
    unlockHint: UNLOCK_HINT,
    beats: {
      ms_na_th_1: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Durante la elongación, Nastya desenrosca su termo de acero y apoya en silencio un vaso de papel humeante junto a la botella de Mara.',
      },
      ms_na_th_2: {
        location: 'Gimnasio Northstar • Banco',
        text: '…¿Qué es esto, rara? ¿Veneno?',
      },
      ms_na_th_3: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Néctar dorado y sol ácido. Tus pulmones silbaron dos veces en las pasadas, leona.',
        choices: {
          ms_na_th_rest: {
            label: '«Tomen todas, las cinco. Guarden piernas para el domingo.»',
            outcomeTag: '+4 Moral, +2 Pasión Cap.',
          },
          ms_na_th_cash: {
            label: '«Buen ojo, capitana. Que Amelia lleve las cuentas del lavadero mientras descansan.»',
            outcomeTag: '+2 Moral, +¥150 Presupuesto',
          },
        },
      },
      ms_na_th_4: {
        location: 'Gimnasio Northstar • Banco',
        text: '…Tch. Gracias, Nastya.',
      },
    },
  },

  ms_nastya_cap_pegs: {
    chapterLabel: CHAPTER_LABEL,
    title: 'El perchero #1',
    unlockHint: UNLOCK_HINT,
    beats: {
      ms_na_peg_1: {
        location: 'Gimnasio Northstar • Vestuario',
        text: 'Después de la práctica de tiro, Nastya limpia sus guantes y los cuelga prolijos en el gancho #2, dejando intacto el perchero #1 de David Lindqvist.',
      },
      ms_na_peg_2: {
        location: 'Gimnasio Northstar • Vestuario',
        text: 'El gancho del antiguo guardián queda intacto, Míster. Un cuervo no necesita la percha de un halcón para cuidar el portón.',
        choices: {
          ms_na_peg_conf: {
            label: '«Gánate tu propio perchero, capitana. Tienes a todo el equipo detrás.»',
            outcomeTag: '+3 Moral, +2 Confianza Cap.',
          },
          ms_na_peg_atk: {
            label: '«Entonces demos series extra a las delanteras para que no tengas que salvarnos sola.»',
            outcomeTag: '+2 Moral, Domingo +3% ATQ',
          },
        },
      },
      ms_na_peg_3: {
        location: 'Gimnasio Northstar • Vestuario',
        text: 'El pacto se mantiene, Míster.',
      },
    },
  },
};
