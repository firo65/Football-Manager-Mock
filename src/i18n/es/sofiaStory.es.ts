import type { StorySceneOverlay } from '../index';

/**
 * Spanish overlay for SOFIA_ROUTE_SCENES (`src/story/sofiaStory.ts`).
 * Follows GEMINI.md narrative rules: Míster, first names, punchy 12yo cadence, minimal em-dashes.
 */
export const SOFIA_STORY_ES: Record<string, StorySceneOverlay> = {
  // =========================================================================
  // 1. KEY CHAPTER 1 • DAY ONE (Week 1 • Captaincy)
  // =========================================================================
  story_sofia_prologue: {
    chapterLabel: 'CAPÍTULO 1 • CAPITANÍA',
    title: 'Cintas rojas y líneas de manual',
    unlockHint: 'Semana 1 • Inicio de temporada',
    beats: {
      sp1: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Si quieres un equipo de cinco que no se doble bajo presión, armas todo alrededor de la Fixo que mete las costillas primero frente al disparo. Sofia Varga casi ni parpadea en el calentamiento.',
      },
      sp2: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Cinco iniciales, atención. Sofia lleva el brazalete esta temporada. Ella ordena el fondo y manda la presión.',
      },
      sp3: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Lindas cintas, Sofia. ¿De quién es el funeral?',
      },
      sp4: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'El tuyo.',
      },
      sp5: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'No sube la voz ni un milímetro. Solo clava sus ojos verde oscuro directo en Giovanna durante tres segundos impasibles, hasta que Gio tose y se mira los cordones.',
      },
      sp6: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Elonga los gemelos antes del saque. Arrastraste el talón de atrás en las últimas tres pasadas.',
      },
      sp7: {
        location: 'Gimnasio Northstar • Picado',
        text: 'A los diez minutos de picado, Sofia se barre en el semicírculo de seis metros, bloquea un remate a quemarropa con la canilla sin inmutarse, se levanta y mete una diagonal de diez metros por la banda derecha.',
      },
      sp8: {
        location: 'Gimnasio Northstar • Picado',
        text: 'En una pizarra, el ángulo es de manual de Segunda División. Giovanna duda medio tiempo y la pelota muere contra la pared.',
      },
      sp9: {
        location: 'Gimnasio Northstar • Picado',
        text: '¡¿Qué clase de piedra fue esa, Sofia?! ¡Estoy aquí al lado!',
      },
      sp10: {
        location: 'Gimnasio Northstar • Picado',
        text: 'El carril estaba abierto. Arranca cuando corto la pelota, no después.',
      },
      sp11: {
        location: 'Gimnasio Northstar • Picado',
        text: '¿Qué pasa, Giovanna, muy lenta para un pase simple?',
      },
      sp12: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡El carril ESTABA abierto! Buen peso del pase, Varga. ¡Delanteras, empiecen a anticipar cuando ella recupere!',
      },
      sp13: {
        location: 'Gimnasio Northstar • Picado',
        text: 'Lo escuchaste, Mara. Muévete antes de que la robe.',
      },
      sp14: {
        location: 'Gimnasio Northstar • Área',
        text: 'Buen muro. Los pájaros no alcanzan al trueno, Sofia.',
      },
      sp14b: {
        location: 'Gimnasio Northstar • Picado',
        text: '…Entonces que vuelen antes.',
      },
      sp15: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'De algún modo, Sofia responde ese acertijo sin pestañear y enfila directo al vestuario. Al terminar, Amelia se apoya junto a la jaula de materiales mientras yo marco las intercepciones de Sofia.',
      },
      sp16: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Piernas tiene, eso no se lo quito. Aunque Giovanna ya tiene cara de preferir dar vueltas a la cancha antes que recibir otro pase suyo.',
        choices: {
          sp_standards: {
            label: '“La exigencia empieza desde atrás. Que las delanteras suban su ritmo para alcanzarla.” (+4 Moral)',
          },
          sp_watch: {
            label: '“Tiene doce años y ya ve líneas de profesional. Se van a adaptar apenas empecemos a ganar.” (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 2. SHORT SKIT 1 • Week 1 Post-Camp
  // =========================================================================
  story_sofia_skit_w1_supernova: {
    chapterLabel: 'ESCENA CORTA 1 • SEMANA 1',
    title: 'Negro supernova y tres milímetros',
    unlockHint: 'Semana 1 • Después del campamento',
    beats: {
      ss1_1: {
        location: 'Estación del barrio • Tarde cálida',
        text: 'Casi treinta grados y un sol fuerte después del campamento, y ahí está Sofia en el banco de la estación con un vestido gótico negro de cuello alto, puños con volados, botas y una sombrilla oscura de encaje.',
      },
      ss1_2: {
        location: 'Estación del barrio • Cruce peatonal',
        text: '¿Varga? Te vas a asar aquí afuera con cinco capas de negro.',
      },
      ss1_3: {
        location: 'Estación del barrio • Cruce peatonal',
        text: 'El sol no va a explotar en supernova, Míster. La sombrilla bloquea los rayos UV.',
      },
      ss1_4: {
        location: 'Estación del barrio • Banco',
        text: 'Guarda rápido un cuadrito de chocolate amargo envuelto en papel aluminio dentro de su bolsito y abre una lata diminuta de costura para coser una tira deshilachada del bolso de canilleras.',
      },
      ss1_5: {
        location: 'Estación del barrio • Banco',
        text: '…¿Tengo algo en el vestido?',
      },
      ss1_6: {
        location: 'Estación del barrio • Banco',
        text: 'No, solo no esperaba que una chica de doce años trajera aguja e hilo al campamento de futsal.',
      },
      ss1_7: {
        location: 'Estación del barrio • Banco',
        text: 'Si una costura queda tres milímetros corrida del hombro, se rasga con el peso. Mejor arreglarla bien a la primera.',
      },
      ss1_8: {
        location: 'Estación del barrio • Andén',
        text: 'Parada bajo el sol de la tarde en encaje negro, cortando el hilo limpio con los dientes. Todo en su mundo tiene que calzar al milímetro.',
      },
      ss1_9: {
        location: 'Estación del barrio • Andén',
        text: 'Tiene sentido. Toma agua antes del domingo, Capitana.',
        choices: {
          ss1_grit: {
            label: 'Respetar esa disciplina. Ese nivel de precisión gana partidos feos en Regionales. (+4 Moral)',
          },
          ss1_armor: {
            label: 'Preguntarme en silencio qué pasa cuando una chica tan exigente topa con una costura que no puede coser sola. (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 3. SHORT SKIT 2 • Week 2
  // =========================================================================
  story_sofia_skit_w2_hospital_pass: {
    chapterLabel: 'ESCENA CORTA 2 • SEMANA 2',
    title: 'El pase suicida y la compresa fría',
    unlockHint: 'Semana 2 • División Barrial',
    beats: {
      ss2_1: {
        location: 'Gimnasio Northstar • Práctica de salida de presión',
        text: 'Práctica de salida de presión a mitad de semana. Sofia intercepta limpio en lo alto del área, ve un hueco de medio metro hacia Nara en el pívot y mete un balazo raso directo a los pies de Nara.',
      },
      ss2_2: {
        location: 'Gimnasio Northstar • Media cancha',
        text: 'Lo que Sofia ignora es que dos marcas ya cierran el lado ciego de Nara. Nara apenas la controla antes de quedar en un sándwich y caer de cadera contra el parqué.',
      },
      ss2_3: {
        location: 'Gimnasio Northstar • Media cancha',
        text: 'Mira por encima del hombro antes de recibir, Nara. Te quedaste congelada en el primer toque.',
      },
      ss2_4: {
        location: 'Gimnasio Northstar • Media cancha',
        text: 'P-perdón, Sofia… no escuché venir a la segunda…',
      },
      ss2_5: {
        location: 'Gimnasio Northstar • Media cancha',
        text: '¡OYE! ¡Tenía dos defensoras pegadas a la espalda, muñeca embrujada! ¡La mandaste al matadero!',
      },
      ss2_6: {
        location: 'Gimnasio Northstar • Media cancha',
        text: 'La ventana central estuvo abierta medio segundo. Una 10 gira en espacios chicos.',
      },
      ss2_7: {
        location: 'Gimnasio Northstar • Media cancha',
        text: '¡¿Sí?! ¡Prueba darle la mano en vez de retarla en el suelo! Ven, Na, siéntate.',
      },
      ss2_8: {
        location: 'Gimnasio Northstar • Banco de suplentes',
        text: 'Cinco minutos después, en la pausa para hidratar, Nara se frota la cadera golpeada en el banco. Sofia pasa sin mirar abajo y deja una compresa fría instantánea y un rollo de cinta blanca a quince centímetros de la mano de Nara.',
      },
      ss2_9: {
        location: 'Gimnasio Northstar • Banco de suplentes',
        text: '¿Eh…? ¿Sofia?',
      },
      ss2_10: {
        location: 'Gimnasio Northstar • Banco de suplentes',
        text: 'Aplícatela diez minutos en la cadera para que no se te hinche antes del domingo.',
      },
      ss2_11: {
        location: 'Gimnasio Northstar • Banco de suplentes',
        text: '¡¿Por qué la tiras así?! ¡¿Qué te pasa, muñeca tenebrosa?!',
      },
      ss2_12: {
        location: 'Gimnasio Northstar • Banco de suplentes',
        text: 'Sofia frena en seco. Se gira y mira directo a los ojos a Giovanna con una mirada pesada, sin parpadear. Giovanna se queda rígida, claramente sacudida, aunque planta los talones para cubrir a Nara.',
      },
      ss2_13: {
        location: 'Gimnasio Northstar • Banco de suplentes',
        text: 'Entonces la mirada de Sofia se corre un poco y ve a Nara esconderse detrás del hombro de Giovanna como si se ocultara de un monstruo.',
      },
      ss2_14: {
        location: 'Gimnasio Northstar • Banco de suplentes',
        text: 'A Sofia se le cierra la garganta. De golpe le brotan lágrimas en los ojos, pero antes de que caiga una sola, gira sobre los talones y camina directo hacia el vestuario.',
      },
      ss2_15: {
        location: 'Gimnasio Northstar • Área',
        text: 'El frío que quema no es maldad. Hay manos que solo saben sostener hielo.',
      },
      ss2_16: {
        location: 'Gimnasio Northstar • Banco de suplentes',
        text: '¡Aaah! ¡Nastya, nunca entiendo ni una palabra de lo que dices! Igual, no puede mandarnos así. A Mara pase, pero tratar así a Nara no está bien.',
      },
      ss2_17: {
        location: 'Gimnasio Northstar • Banda',
        text: '¿Ah? ¿Y yo por qué? Solo estás ardida porque nuestra capitana no te soporta. Tampoco la culpo si nunca entiendes su nivel de juego.',
      },
      ss2_18: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡¿QUÉ NIVEL DE JUEGO?!',
      },
      ss2_19: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Las dos delanteras se plantan nariz con nariz mientras Nara tira de la manga de Gio, obligándome a pegar un silbatazo fuerte en todo el gimnasio.',
      },
      ss2_20: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡BASTA! ¡Sepárense las dos! ¡De vuelta a los conos!',
        choices: {
          ss2_tough: {
            label: 'Respaldar la visión de Sofia. Si Nara aprende a girar bajo esa presión, nuestro mediocampo se vuelve imparable. (+4 Moral)',
          },
          ss2_note: {
            label: 'Anotar una advertencia en la libreta: las compresas frías después del silbato no arreglan los pases comprometidos durante el juego. (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 4. SHORT SKIT 3 • Week 3
  // =========================================================================
  story_sofia_skit_w3_overtime_bento: {
    chapterLabel: 'ESCENA CORTA 3 • SEMANA 3',
    title: 'Al cierre y el cuaderno de bocetos',
    unlockHint: 'Semana 3 • Golpe de realidad en la Barrial',
    beats: {
      ss3_1: {
        location: 'Gimnasio Northstar • 6:45 PM',
        text: 'Al volver por la carpeta que me olvidé, escucho una pelota golpear suave contra la pared del fondo. La mitad de las luces están apagadas y Sofia sigue ahí practicando el control con la zurda.',
      },
      ss3_2: {
        location: 'Gimnasio Northstar • Puerta',
        text: 'La práctica terminó hace más de una hora, Varga. ¿Qué sigues haciendo aquí?',
      },
      ss3_3: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Míster. No escuché la puerta. Hoy pifié varios despejes con la zurda y papá igual está en el turno tarde, así que le pedí a Amelia diez minutos extra antes de cerrar.',
      },
      ss3_4: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Valoro las ganas de trabajar, Sofia, de verdad. Pero descansar importa tanto como repetir. Ve a casa, cena, o sal un rato con algunas amigas.',
      },
      ss3_5: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…Claro. Amigas.',
      },
      ss3_6: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Baja la vista hacia sus botines y se queda demasiado callada, enfurruñada bajo el flequillo. Espera, ¿dije algo malo?',
      },
      ss3_7: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Abro la boca para corregirme y me quedo en blanco. Espera… ¿de verdad no tiene amigas? La verdad es que SÍ da bastante miedo cuando clava esa mirada, y de golpe me pregunto si los chicos de mi viejo plantel de Segunda sentían ese mismo nudo cada vez que les exigía más.',
      },
      ss3_8: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Mientras Sofia va a apilar los conos y cerrar la bolsa de pelotas, veo su libreta negra sobre el banco. Pensando que son sus apuntes tácticos de la práctica, la tomo y la abro por detrás.',
      },
      ss3_9: {
        location: 'Gimnasio Northstar • Banco',
        text: 'No hay ni una sola flecha de futsal en la página. Está llena de bocetos prolijos y detallados de vestidos: casi todos de encaje gótico oscuro, más un par de diseños tiernos y coloridos escondidos en las esquinas.',
      },
      ss3_10: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Antes de que pueda pasar otra hoja, me arrancan la libreta de las manos. La cara de Sofia está tan roja como uno de los vestidos del margen: furiosa, muerta de vergüenza e intentando sostener su cara de póker.',
      },
      ss3_11: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Deja eso. ¿Quién te dijo que lo abrieras?',
      },
      ss3_12: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Eh, tranquila, Varga. Esos bocetos están buenísimos. Sobre todo los de colores.',
      },
      ss3_13: {
        location: 'Gimnasio Northstar • Puertas de salida',
        text: 'Ciérralo y olvida que viste una sola página, Míster.',
      },
      ss3_14: {
        location: 'Gimnasio Northstar • Cancha vacía',
        text: 'Aprieta el cuaderno contra el pecho, agarra su bolso y sale disparada por las puertas del gimnasio. Parado ahí sin palabras, suelto una risa baja al encontrar por fin una grieta en esa coraza.',
        choices: {
          ss3_space: {
            label: 'Cerrar con llave detrás de ella. No es un robot frío, es una chica que solo quiere que las cosas calcen. (+5 Moral)',
          },
          ss3_perfection: {
            label: 'Fingir mañana que no vi nada. Las chicas como Sofia se abren a su propio ritmo. (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 5. SHORT SKIT 4 • Week 4
  // =========================================================================
  story_sofia_skit_w4_wrong_foot: {
    chapterLabel: 'ESCENA CORTA 4 • SEMANA 4',
    title: 'Codazo, sangre y puertas vacías',
    unlockHint: 'Semana 4 • Semana de la Final Barrial',
    beats: {
      ss4_1: {
        location: 'Gimnasio Northstar • Práctica de definición',
        text: 'Preparación para la Final Barrial. Sofia intercepta limpio, avanza por el centro y filtra un pase seco al área, sobre la zurda de Mara. Mara se enreda con el recorte y el tiro se va ancho.',
      },
      ss4_2: {
        location: 'Gimnasio Northstar • Media cancha',
        text: 'Tienes que terminar esas, Mara.',
      },
      ss4_3: {
        location: 'Gimnasio Northstar • Borde del área',
        text: 'Soy diestra. Métetelo en ese cráneo de porcelana.',
      },
      ss4_4: {
        location: 'Gimnasio Northstar • Media cancha',
        text: '…¿Cómo dijiste?',
      },
      ss4_5: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'El aire del gimnasio se vuelve hielo. Mara se queda parada con una sonrisa sobrada, filosa como navaja, clavando el cuchillo más hondo.',
      },
      ss4_6: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡¿Qué pasa, Mara?! ¡Una buena delantera resuelve la jugada venga como venga la pelota!',
      },
      ss4_7: {
        location: 'Gimnasio Northstar • Borde del área',
        text: '¡¿Quién está hablando contigo, enana gritona?!',
      },
      ss4_8: {
        location: 'Gimnasio Northstar • Borde del área',
        text: '¡¿AH?! ¡¿A QUIÉN llamas enana, princesa consentida, filha da—',
      },
      ss4_9: {
        location: 'Gimnasio Northstar • Borde del área',
        text: 'Antes de que Giovanna termine la palabra, Mara se le tira encima y las dos caen al piso tirándose del pelo. Sofia se mete en medio antes de que yo llegue al área y se lleva un codazo perdido de Mara directo en el puente de la nariz.',
      },
      ss4_10: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Por fin logro separar a las dos delanteras y empiezo a retarlas, cuando un sonido bajito y raro me corta desde atrás.',
      },
      ss4_11: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Sofia está sentada en el suelo llorando en silencio, con sangre y lágrimas corriéndole por la mejilla. Nara se arrodilla a su lado muerta de miedo mientras Nastya se apura con una toalla limpia.',
      },
      ss4_12: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¿S-Sofia…? ¿Fue mi culpa…?',
      },
      ss4_13: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'No debió meterse donde no la llaman.',
      },
      ss4_14: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Me agacho a revisar la nariz de Sofia: apenas un corte chico, nada roto. Entonces la oigo susurrar casi sin aire.',
      },
      ss4_15: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…Perdón, Míster.',
      },
      ss4_16: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¿Perdón por qué?',
      },
      ss4_17: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'La pregunta solo hace que los hombros de Sofia tiemblen más fuerte y le broten más lágrimas.',
      },
      ss4_18: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Oye, Mara! ¿Por qué eres tan mala con ella?! ¡Tenemos que pedirle perdón!',
      },
      ss4_19: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Fue un accidente, no voy a pedir perdón por eso. Además, ¿no decías que era una “muñeca tenebrosa”?',
      },
      ss4_20: {
        location: 'Gimnasio Northstar • Puertas de salida',
        text: '¡TE ODIO, MARA! ¡¡POR ESO NADIE AQUÍ TE SOPORTA!!',
      },
      ss4_21: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Giovanna sale disparada por las puertas. Me vuelvo hacia Mara. Al principio parece intocable, hasta que noto sus mejillas encendidas, los ojos húmedos y el leve temblor en sus puños.',
      },
      ss4_22: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'N-no es que me caigas mal, Mara… p-pero sos… muy mala a veces…',
      },
      ss4_23: {
        location: 'Gimnasio Northstar • Puertas de salida',
        text: '¡COMO SI ME IMPORTARA! ¡Solo son compañeras de equipo! ¡¡NO SON MIS AMIGAS!!',
      },
      ss4_24: {
        location: 'Gimnasio Northstar • Cancha vacía',
        text: 'Toco el silbato para terminar la práctica y les grito que frenen, pero Mara agarra su bolso y sale dando un portazo al patio detrás de Gio. Me quedo ahí con Sofia apretándose una toalla húmeda contra la nariz y Nara llorando a su lado.',
      },
      ss4_25: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'No lo dijo en serio, Nara, solo está enojada…',
      },
      ss4_26: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Ni a mí me suena convincente. Amelia entra corriendo con el botiquín, pálida de preocupación. La mando afuera a ver a Gio y a Mara en el portón y avisar al papá de Gio y al chofer de Mara mientras curo el corte de Sofia.',
      },
      ss4_27: {
        location: 'Gimnasio Northstar • Área',
        text: 'Cinco filos en la misma funda se cortan entre sí primero. Sin vaina, se quiebran antes del domingo.',
      },
      ss4_28: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Alcanzo a oír la voz de Nastya, aunque como siempre no termino de descifrar el acertijo. En el banco, los dedos de Sofia aprietan la toalla húmeda apenas caen esas palabras, y su cabeza baja un poco más hacia el suelo.',
        choices: {
          ss4_silence: {
            label: 'Concentrarme primero en limpiar el corte de Sofia. Arreglar este vestuario va a llevar más que ejercicios. (-2 Moral)',
          },
          ss4_whistle: {
            label: 'Acompañar a Nara hasta la puerta. Si el plantel se parte antes de Regionales, la táctica no nos salva. (-2 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 6. KEY CHAPTER 2 • REGIONAL CONTENDERS (Week 5)
  // =========================================================================
  story_sofia_ch2_nobody_checks: {
    chapterLabel: 'CAPÍTULO 2 • ASPIRANTES REGIONALES',
    title: 'Jugar a no romperse',
    unlockHint: 'Semana 5 • Rumbo a Aspirantes Regionales',
    beats: {
      sc2_1: {
        location: 'Gimnasio Northstar • Previa de Regionales',
        text: 'Nadie soltó una palabra en todo el partido del domingo ni después del pleito de la semana pasada. La única razón por la que hoy vinieron las cinco es porque les avisé que perdíamos el cupo en Regionales si faltaba alguna. Los rivales de esta ronda muerden con presión alta feroz, y el corte de mitad de temporada ya está encima.',
      },
      sc2_2: {
        location: 'Gimnasio Northstar • Semicírculo defensivo',
        text: 'A los cinco minutos de picado con presión total, noto algo raro. Sofia recupera limpio atrás, no grita una sola orden y, en vez de filtrar el pase largo a Giovanna, da un toque horizontal seguro.',
      },
      sc2_3: {
        location: 'Gimnasio Northstar • Media cancha',
        text: 'En la posesión siguiente, Nara baja a mostrarse al pívot. Mientras dos rivales cierran encima, Sofia la mira de frente, duda por miedo a forzar otra pérdida y revienta la pelota directo al lateral.',
      },
      sc2_4: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Oye, Sofia! ¡Tenía tres metros libres por la banda! ¡¿Por qué la jugaste para el costado?!',
      },
      sc2_5: {
        location: 'Gimnasio Northstar • Borde del área',
        text: '¡Y la tiraste afuera sin motivo! ¡Hasta yo estaba sola por la derecha!',
      },
      sc2_6: {
        location: 'Gimnasio Northstar • Banda',
        text: '¿Sofia…? ¿Bajé tarde?',
      },
      sc2_7: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…No. Opción segura. Culpa mía.',
      },
      sc2_8: {
        location: 'Gimnasio Northstar • Semicírculo defensivo',
        text: 'Encerradas dentro de nuestra propia área de seis metros por los despejes seguros de Sofia, la presión nos traga enteras y la pelota termina en el fondo del arco. Sofia no clava la mirada ni discute; solo vuelve al centro con los ojos apagados.',
      },
      sc2_9: {
        location: 'Gimnasio Northstar • Oficina del Míster',
        text: 'Míster, ¿vio a Sofia ahí adentro? Nunca la había visto jugar tan tímida. Capaz ese codazo la dejó más sacudida de lo que creíamos… o sigue castigándose por la pelea de la semana pasada.',
      },
      sc2_10: {
        location: 'Gimnasio Northstar • Oficina del Míster',
        text: 'No, físicamente es dura. Solo está jugando todo a lo seguro para que nadie vuelva a gritarse.',
      },
      sc2_11: {
        location: 'Gimnasio Northstar • Oficina del Míster',
        text: 'No sé… capaz le pesa el brazalete, o cree que un mal pase va a hacer explotar otra vez a Mara y a Giovanna. Como sea, no podemos ir al corte de la próxima semana con nuestra Fixo escondiéndose así.',
      },
      sc2_12: {
        location: 'Departamento en la capital • Noche',
        text: 'Frotándome la rodilla mala a medianoche no me lo saco de encima: primero la empujé a exigir perfección, y ahora que el vestuario explotó, la dejé tratando de no pisar a nadie.',
        choices: {
          sc2_amelia: {
            label: '“Amelia tiene razón. Basta de dejarla esconderse detrás de despejes seguros. El lunes hablan las cinco.” (+5 Moral)',
          },
          sc2_rebuild: {
            label: '“Pasar el corte a pura garra primero, y después reconstruir su pase según quiénes son de verdad.” (+5 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 7. KEY CHAPTER 3 • MID-SEASON BREAKTHROUGH (Week 7)
  // =========================================================================
  story_sofia_ch3_tailored: {
    chapterLabel: 'CAPÍTULO 3 • QUIEBRE DE MITAD DE TEMPORADA',
    title: 'Hecho a medida',
    unlockHint: 'Semana 7 • Punto de giro tras el corte',
    beats: {
      sc3_1: {
        location: 'Gimnasio Northstar • 5:35 PM (Post-práctica)',
        text: 'Superamos el corte de mitad de temporada, pero en la cancha de entrenamiento Sofia sigue reventando despejes seguros al lateral antes que arriesgar otro choque. Al terminar la práctica, dejo a las cinco titulares en la cancha.',
      },
      sc3_2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Si es por los despejes en el picado de hoy, doy las vueltas extra, Míster.',
      },
      sc3_3: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Siéntate un segundo, Varga. ¿Te acuerdas de esa tira del bolso que cosiste a tres milímetros en la estación aquella primera semana?',
      },
      sc3_4: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Porque si el corte no calza con el hombro que lo carga, la costura se rasga.',
      },
      sc3_5: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Exacto. Primero aplaudí mientras tirabas cañonazos pensados para profesionales; después, cuando estalló esa pelea, te dio miedo rasgar la costura y dejaste de pasar hacia adelante. Las dos cosas son culpa mía.',
      },
      sc3_6: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Sofia se tensa y aprieta los dedos alrededor de la cinta negra de sus muñecas.',
      },
      sc3_7: {
        location: 'Gimnasio Northstar • Banco',
        text: '…No tengo los pies de Gio ni el ritmo de Mara, Míster. Si las apuro, explota todo. Si la reviento afuera, nadie sangra.',
      },
      sc3_8: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Eres la Fixo que lee toda la cancha dos tiempos antes, Sofia. No te escondas detrás de despejes seguros ni le pases a fantasmas de mi pizarra. Cose el pase a la medida de la chica que tienes enfrente.',
      },
      sc3_9: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Salida de presión 4 contra 2 frente a Amelia y yo! Regla uno: Sofia, no puedes patear hasta mirar a la receptora y cantar en voz alta el pie que prefiere. Mejor aún, pregúntaselo antes.',
      },
      sc3_10: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'En la primera repetición, Sofia controla, duda intentando adivinar el giro de Nara mientras la chocan, aguanta un tiempo de más y la puntea torcida afuera.',
      },
      sc3_11: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Tch, muy lenta. …Nara. Cuando la tengo en el medio y alguien te marca pegada, ¿dónde la quieres de verdad?',
      },
      sc3_12: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Ah, a mi suela izquierda, Sofia! ¡Y un poco más suave para que no pique alto y pueda girar de una!',
      },
      sc3_13: {
        location: 'Gimnasio Northstar • Borde del área',
        text: 'Y deja de tirármela hacia el cono del córner. Ponla un metro hacia adentro, a mis cordones derechos, para pegarle de primera.',
      },
      sc3_14: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Directo al pie de adelante cuando freno en seco! Déjame bailar sola frente a la marca.',
      },
      sc3_15: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Suela izquierda, suave. Un metro adentro, cordones derechos. Pie de adelante. …Saca otra vez, Nastya.',
      },
      sc3_16: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Nastya la saca rodando con la mano. Sofia aguanta una carga de hombro, retiene la pelota medio segundo para desequilibrar a la marca de Nara y canta claro: “¡Nara, suela izquierda!”',
      },
      sc3_17: {
        location: 'Gimnasio Northstar • Borde del área',
        text: 'Amortiguada al milímetro. Nara mira el hombro, se la deja de cara a Sofia a un toque y Sofia cruza una diagonal rasa: “¡Mara, pie derecho!” Un metro adentro del palo. ¡Al ángulo!',
      },
      sc3_18: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡¡Uff!! ¡Eso sí que vino amortiguado, muñeca embrujada! ¡Ahora dámela a mí!',
      },
      sc3_19: {
        location: 'Gimnasio Northstar • Borde del área',
        text: '…Ni tuve que frenar la carrera. Sigue poniéndola ahí y el domingo meto tres.',
      },
      sc3_20: {
        location: 'Gimnasio Northstar • Área',
        text: 'Por fin la marea encajó con la orilla.',
      },
      sc3_21: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '…Mantén los guantes calientes, Nastya. Vamos ahora con el desmarque de Giovanna por banda.',
        choices: {
          sc3_run_set: {
            label: 'Dejar que ella cante la siguiente jugada. Por primera vez en toda la temporada, cinco chicas juegan al mismo deporte. (+7 Moral)',
          },
          sc3_nod: {
            label: 'Tirarle la bolsa de pelotas: “Tres milímetros más cerca, Capitana. Sigue cantando el pie.” (+6 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 8. SHORT SKIT 5 • Week 9
  // =========================================================================
  story_sofia_skit_w9_extending_hand: {
    chapterLabel: 'ESCENA CORTA 5 • SEMANA 9',
    title: 'Cintas rojas y chocolate amargo',
    unlockHint: 'Semana 9 • Etapa del Campeonato Nacional',
    beats: {
      ss5_1: {
        location: 'Gimnasio Northstar • Previa de Nacionales',
        text: 'Arrancaron los Nacionales. Sofia sigue llegando veinte minutos antes con el equipo impecable, pero ahora se sienta junto a Nara en el banco antes de entrar en calor, anotando señas de partido en una libretita.',
      },
      ss5_2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Su Fixo sale fuerte al segundo toque. ¿Quieres otra vez el pase picado a tu suela izquierda, o abierto hacia Giovanna?',
      },
      ss5_3: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡Suela izquierda si estiro el brazo! Esperá… ¿anotaste mi seña de mano en tu planilla?',
      },
      ss5_4: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Nos ahorra dos pérdidas por tiempo. Nada del otro mundo.',
      },
      ss5_5: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Espera, ¡¿la muñeca embrujada acepta pedidos Y comparte su libreta táctica?! ¡¿De verdad cayó una supernova?!',
      },
      ss5_6: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Quédate quieta, Giovanna. Ayer se te metió el flequillo en los ojos en dos cortes al segundo palo.',
      },
      ss5_7: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Sofia saca una cinta de satén roja de repuesto de su estuche de primeros auxilios y ata el flequillo de Giovanna hacia atrás con velocidad quirúrgica.',
      },
      ss5_8: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡O-oye! ¡Cuidado con la frente, mami gótica! …Espera, ¿de verdad me queda bien el rojo?',
      },
      ss5_9: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Te deja los ojos en la pelota. Tomen, un cuadrito cada una de mi tableta. No pidan repetición.',
      },
      ss5_10: {
        location: 'Gimnasio Northstar • Bidón de agua',
        text: '¿Cacao amargo al 70%? Nada mal, Capitana. Eso sí, sigue metiendo esa diagonal a mis cordones derechos.',
        choices: {
          ss5_smile: {
            label: 'Sonreír detrás de la carpeta. El muro de hielo por fin tiene puerta. (+5 Moral)',
          },
          ss5_whistle: {
            label: 'Tocar el silbato: “Cinta atada, Gio. Muéstrame ese freno de frente en el rondo. Nara, trabaja ese giro con suela izquierda.” (+5 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 9. SHORT SKIT 6 • Week 11
  // =========================================================================
  story_sofia_skit_w11_umbrella: {
    chapterLabel: 'ESCENA CORTA 6 • SEMANA 11',
    title: 'Cuatro bajo una sombrilla',
    unlockHint: 'Semana 11 • Semana de Semifinal Nacional',
    beats: {
      ss6_1: {
        location: 'Gimnasio Northstar • Lluvia de Semifinal',
        text: 'Previa de Semifinal. Un aguacero frío de tarde golpea el patio justo al salir, con todas calladas sabiendo que el domingo se juega el pase.',
      },
      ss6_2: {
        location: 'Gimnasio Northstar • Escalones de entrada',
        text: 'Hace dos meses, Sofia habría abierto su sombrilla negra de encaje y habría salido sola bajo la tormenta. Esta noche frena en el escalón de arriba y golpea el mango contra el cemento.',
      },
      ss6_3: {
        location: 'Gimnasio Northstar • Escalones de entrada',
        text: 'Nara. Métete aquí abajo antes de pescarte un resfrío antes del domingo.',
      },
      ss6_4: {
        location: 'Gimnasio Northstar • Escalones de entrada',
        text: 'Gracias, Sofia, se me estaba por empapar el cuaderno.',
      },
      ss6_5: {
        location: 'Gimnasio Northstar • Escalones de entrada',
        text: 'Mara, agarra. Hay una toalla extra en la bolsa con cierre, y no cargues peso en el tobillo derecho bajando las escaleras mojadas.',
      },
      ss6_6: {
        location: 'Gimnasio Northstar • Escalones de entrada',
        text: 'El tobillo está bien, Capitana. Solo no dejes que Giovanna se acapare todo el techo.',
      },
      ss6_7: {
        location: 'Gimnasio Northstar • Escalones de entrada',
        text: '¡Oye! ¡Corre la carpa gótica cinco centímetros a la izquierda, Sofia, que se me ahogan las zapatillas!',
      },
      ss6_8: {
        location: 'Gimnasio Northstar • Escalones de entrada',
        text: 'Caminen al paso o las dos nadan hasta la estación.',
      },
      ss6_9: {
        location: 'Cruce del barrio • Anochecer',
        text: 'Hasta mañana, Míster. Papá sale temprano hoy; por fin vamos a sentarnos a cenar juntos.',
      },
      ss6_10: {
        location: 'Cruce del barrio • Anochecer',
        text: 'Ve y disfrútalo, Capitana. Dile que tu quinteto está listo para Semifinales.',
        choices: {
          ss6_watch: {
            label: 'Mirar a las cuatro amontonadas bajo una misma sombrilla negra: peleándose, apretadas y moviéndose en bloque. (+6 Moral)',
          },
          ss6_wave: {
            label: 'Despedirlas hacia la estación: “Cuídense de la lluvia, chicas. Partidazo el domingo.” (+6 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 10. KEY CHAPTER 4 • GRAND FINALE (Week 12)
  // =========================================================================
  story_sofia_ch4_finale: {
    chapterLabel: 'CAPÍTULO 4 • GRAN FINAL',
    title: 'Cinco cortes a medida contra Kronstadt',
    unlockHint: 'Semana 12 • Gran Final Masters',
    beats: {
      sc4_1: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'La Gran Final. El informe de Kronstadt gira alrededor de un solo gatillo brutal: encerrar arriba a la 4 en salida, taparle los apoyos fáciles y obligar a Sofia a rifar pases de pánico al tráfico.',
      },
      sc4_2: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Te van a morder el primer toque toda la noche, Capitana. ¿Cómo rompemos esa trampa?',
      },
      sc4_3: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Sofia termina de vendarse la cinta negra en las muñecas, alineada al milímetro, se pone de pie y mira directo a los ojos a cada compañera en vez de mirar la pizarra táctica.',
      },
      sc4_4: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Nara: cuando dos salten a mi cadera, la cubro dos tiempos enteros. No entres a ciegas. Marca con la mano izquierda cuando tengas la espalda libre, y te cae en la suela izquierda.',
      },
      sc4_5: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Entendido, Sofia! ¡A un toque y te abro el medio!',
      },
      sc4_6: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Giovanna: directo al pie de adelante por la banda, sin piques de sobra. Supera a la primera que presione y arrastra a su Fixo hacia afuera.',
      },
      sc4_7: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Jeje, hoy hasta me até la cinta roja de la suerte, muñeca embrujada~ ¡Ponmela en la punta y míralas marearse!',
      },
      sc4_8: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Mara: segundo palo, un metro adentro a tus cordones derechos. No frenes la carrera, solo mándala a guardar.',
      },
      sc4_9: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Ponla a esa medida y les rompo la red, Capitana.',
      },
      sc4_10: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Trata de no tropezarte con tu propio ego en la carrera, Mara~',
      },
      sc4_11: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Cállate, Giovanna, y suelta el pase a tiempo por una vez.',
      },
      sc4_12: {
        location: 'Arena Grand Masters • Túnel',
        text: 'Nastya, adelántate como mi quinto apoyo si nos cierran las dos bandas. ¿Cuidas toda la cancha detrás de mí?',
      },
      sc4_13: {
        location: 'Arena Grand Masters • Túnel',
        text: 'La quinta sombra nunca duerme. Guíalas afuera.',
      },
      sc4_14: {
        location: 'Arena Grand Masters • Túnel',
        text: 'Corre el reloj, Míster. El estadio ruge ahí afuera.',
      },
      sc4_15: {
        location: 'Arena Grand Masters • Túnel',
        text: 'Las costuras están firmes, Míster. Salimos a la cancha.',
        choices: {
          sc4_floor: {
            label: '¡Mandar a Sofia y al quinteto inicial a la cancha de Grand Masters! (+8 Moral)',
          },
          sc4_tap: {
            label: 'Tocarle el brazalete en la manga a Sofia: “Corte a medida, Capitana. Trae la copa a casa.” (+8 Moral)',
          },
        },
      },
    },
  },
};
