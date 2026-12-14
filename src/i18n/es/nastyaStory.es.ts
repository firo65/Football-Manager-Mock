import type { StorySceneOverlay } from '../index';

/**
 * Spanish overlay for NASTYA_ROUTE_SCENES (`src/story/nastyaStory.ts`).
 * Follows GEMINI.md narrative rules: Míster, first names, punchy 12yo cadence, minimal em-dashes.
 */
export const NASTYA_STORY_ES: Record<string, StorySceneOverlay> = {
  // =========================================================================
  // 1. KEY CHAPTER 1 • DAY ONE (Week 1 • Captaincy)
  // =========================================================================
  story_nastya_prologue: {
    chapterLabel: 'CAPÍTULO 1 • CAPITANÍA',
    title: 'Guantes, seis palabras y “cero drama”',
    unlockHint: 'Semana 1 • Inicio de temporada',
    beats: {
      na1_1: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Dos delanteras ya se fulminan con la mirada a través del círculo central, una 10 se encoge contra la pared y una defensora clava la vista en el parqué. Solo una jugadora de la lista de Amelia no ha levantado la voz ni una vez: cuelga su bolso en la percha 2 para dejar libre el viejo gancho 1 de David Lindqvist.',
      },
      na1_2: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Quinteto titular, atención. Nastya lleva el brazalete esta temporada. Ve toda la cancha desde el arco.',
      },
      na1_3: {
        location: 'Gimnasio Northstar • Día 1',
        text: '¿¡Espera, la arquera?! ¡Si dijo como cuatro palabras en toda la mañana!',
      },
      na1_4: {
        location: 'Gimnasio Northstar • Área',
        text: 'Los ojos ven más desde atrás, Míster.',
      },
      na1_5: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Por mí está bien. Al menos no va a gastar aire dándome sermones.',
      },
      na1_6: {
        location: 'Gimnasio Northstar • Picado',
        text: 'A los diez minutos de picado, Nastya embolsa un remate a quemarropa sin dar rebote, se levanta rápido y saca con la mano directo al pie de Nara. Limpio, silencioso, cero ego. Tal vez por fin elegí una temporada tranquila.',
      },
      na1_7: {
        location: 'Gimnasio Northstar • Picado',
        text: 'Entonces cambia la presión. Dos atacantes rotan rápido hacia nuestra área. Sofia sale a la pelota, Giovanna sigue por dentro y una tercera rival se escapa sola por la espalda rumbo al segundo palo.',
      },
      na1_8: {
        location: 'Gimnasio Northstar • Borde del área',
        text: '¿¡Cambio o me quedo, Nastya?!',
      },
      na1_9: {
        location: 'Gimnasio Northstar • Área',
        text: 'Portal. ¡Atrás! ...¡Sombra, izquierda!',
      },
      na1_10: {
        location: 'Gimnasio Northstar • Área',
        text: 'Las dos defensoras se congelan medio segundo, se quedan pegadas a la pelota y dejan sola a la que entra por el segundo palo para que la empuje sin marca.',
      },
      na1_11: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¿¡QUÉ PORTAL?! ¡Solo di “segundo palo”, rara!!',
      },
      na1_12: {
        location: 'Gimnasio Northstar • Borde del área',
        text: 'Quiso decir lado débil. Mira sobre tu propio hombro.',
      },
      na1_13: {
        location: 'Gimnasio Northstar • Área',
        text: '...Dije portal.',
      },
      na1_14: {
        location: 'Gimnasio Northstar • Línea de banda',
        text: 'Las arqueras hablan con las manos. Corríjanlo en la siguiente jugada, Capitana.',
      },
      na1_15: {
        location: 'Gimnasio Northstar • Línea de banda',
        text: 'Toco el silbato y hago como si no fuera nada, mientras Nastya se queda mirando fijo sus guantes y Giovanna refunfuña por lo bajo. Cero drama, ¿no?',
      },
      na1_16: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Capitana silenciosa, delanteras ruidosas y nadie habla el mismo idioma. Van a ser doce semanas muy tranquilas, Míster.',
        choices: {
          na1_trust_style: {
            label: '“Se mantiene fría bajo los tiros. Las indicaciones se acomodarán cuando entiendan su estilo.” (+4 Moral)',
          },
          na1_note_calls: {
            label: '“Nota mental: hacer que grite indicaciones claras antes del debut del domingo.” (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 2. SHORT SKIT 1 • WEEK 1 (After Training Camp)
  // =========================================================================
  story_nastya_skit_w1_blackwing7: {
    chapterLabel: 'ESCENA CORTA 1 • SEMANA 1',
    title: 'Usuario: BlackWing7',
    unlockHint: 'Semana 1 • Después de la concentración',
    beats: {
      nas1_1: {
        location: 'Parada del distrito • Atardecer',
        text: 'Yendo hacia el tren de la tarde después de la concentración, veo a Sofia sentada bajo su sombrilla de encaje negro en el banco de la esquina, con Nastya parada tranquila a su lado, sin una pizca de incomodidad entre ellas.',
      },
      nas1_2: {
        location: 'Parada del distrito • Atardecer',
        text: 'El cielo gotea hierro esta noche. Un hilo en tu hombro pide clemencia.',
      },
      nas1_2b: {
        location: 'Parada del distrito • Atardecer',
        text: '...Espera. ¿Hierro? ¿Quién pide clemencia?',
      },
      nas1_3: {
        location: 'Parada del distrito • Atardecer',
        text: 'Quiere decir que va a llover, Míster, y que la correa de mi bolso se está deshilachando. La cosí en la estación. Oye, ¿borraste tu avatar de PolyBlock o sigues rondando aquel servidor gótico?',
      },
      nas1_4: {
        location: 'Parada del distrito • Atardecer',
        text: 'Un momento, ¿ustedes dos ya se conocían antes de las pruebas? ¿Y encima entendiste eso?',
      },
      nas1_5: {
        location: 'Parada del distrito • Atardecer',
        text: '...Apenas. Una sala gótica en PolyBlock el año pasado. Yo hacía vestidos personalizados; ella se paraba en la esquina con unas alas enormes de plumas negras atravesando el banco.',
      },
      nas1_6: {
        location: 'Parada del distrito • Atardecer',
        text: 'Las alas recortadas del juicio no se inclinan ante la geometría de madera.',
      },
      nas1_6b: {
        location: 'Parada del distrito • Atardecer',
        text: 'Sus alas se bugeaban en todas las sillas.',
      },
      nas1_7: {
        location: 'Parada del distrito • Atardecer',
        text: 'Espera, ¿también tenías un avatar entero de ángel caído? ¿Cuál era tu nombre de usuario?',
      },
      nas1_8: {
        location: 'Parada del distrito • Atardecer',
        text: 'BlackWing7. Forjada en pena de obsidiana, arrojada bajo los reflectores, portadora de la pluma solitaria que rechaza el cielo—',
      },
      nas1_8b: {
        location: 'Parada del distrito • Atardecer',
        text: '...¿Y el 7 qué significa?',
      },
      nas1_9: {
        location: 'Parada del distrito • Atardecer',
        text: '...Los demás estaban ocupados.',
      },
      nas1_9b: {
        location: 'Parada del distrito • Atardecer',
        text: 'Y unas alas negras gigantes se enganchan en el travesaño, Míster.',
      },
      nas1_10: {
        location: 'Parada del distrito • Atardecer',
        text: 'Sofia cierra la sombrilla de golpe como si eso lo explicara todo, mientras Nastya asiente una vez sin el menor rastro de vergüenza. De golpe, la mitad de la mañana empieza a tener sentido.',
        choices: {
          nas1_leave_to_it: {
            label: 'Dejarlas en lo suyo. Al menos dos titulares de este equipo ya hablan el mismo idioma. (+4 Moral)',
          },
          nas1_tease_log: {
            label: '“Bien, ‘BlackWing7’. Mañana deja las alas de ángel caído lejos del travesaño.” (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 3. SHORT SKIT 2 • WEEK 2
  // =========================================================================
  story_nastya_skit_w2_index_cards: {
    chapterLabel: 'ESCENA CORTA 2 • SEMANA 2',
    title: 'Fichas y pánico elevado',
    unlockHint: 'Semana 2 • División Base',
    beats: {
      nas2_1: {
        location: 'Gimnasio Northstar • Práctica entre semana',
        text: 'Preparación de División Base. Entre ejercicios, Nara pifia un pase lateral fácil y lo manda afuera; al instante encoge los hombros.',
      },
      nas2_2: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '¡P-perdón, chicas! Apuré el pie otra vez—',
      },
      nas2_3: {
        location: 'Gimnasio Northstar • Área',
        text: 'Antes de que pueda intervenir, Nastya sale trotando del área, se frena cinco centímetros demasiado cerca de Nara y se le queda mirando sin parpadear.',
      },
      nas2_4: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'El viento en tu pecho golpea como un gorrión atrapado. El pánico es un huésped sin invitación en la casa de la precisión. No le abras la puerta.',
      },
      nas2_5: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '¿¡Eh?! ¡S-sí, Nastya! ¡Perdón, esperá, voy a dejar de abrir la puerta!',
      },
      nas2_5b: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Quiere decir que respires y no entres en pánico, Nara. Creo. ...Espera, ¿qué es lo del gorrión?',
      },
      nas2_6: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Aaah! ¡La estás asustando, galleta de la suerte! ¡Di “sacúdete” como una capitana normal!',
      },
      nas2_7: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '...Espera.',
      },
      nas2_8: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'Nastya mete la mano en el bolsillo del short y saca una ficha de cartulina doblada con prolijidad, entrecerrando los ojos para leer su propia letra.',
      },
      nas2_9: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'El artículo decía “reconocer la ansiedad sin validar la derrota”. ¿Mi redacción fue incorrecta?',
      },
      nas2_10: {
        location: 'Gimnasio Northstar • Bidón de agua',
        text: 'Guarda esa ficha, Nastya. Solo pásale una botella de agua.',
        choices: {
          nas2_grin: {
            label: 'Disimular la sonrisa. De verdad está intentando aprender a liderar, fichas incluidas. (+5 Moral)',
          },
          nas2_two_words: {
            label: '“La próxima déjalo en dos palabras, Capitana. Con ‘siguiente jugada’ alcanza.” (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 4. SHORT SKIT 3 • WEEK 3
  // =========================================================================
  story_nastya_skit_w3_iron_gate: {
    chapterLabel: 'ESCENA CORTA 3 • SEMANA 3',
    title: 'Olvidado en el banco',
    unlockHint: 'Semana 3 • Golpe de realidad en División Base',
    beats: {
      nas3_1: {
        location: 'Gimnasio Northstar • Cancha',
        text: 'Última repetición del día. Nara calcula mal un pase con pique sobre la banda y la pelota pasa de largo justo bajo la bota de Mara.',
      },
      nas3_2: {
        location: 'Gimnasio Northstar • Línea de banda',
        text: 'Increíble. Con todo este tiempo y sigues pasando como si te diera miedo la pelota.',
      },
      nas3_2b: {
        location: 'Gimnasio Northstar • Línea de banda',
        text: 'Se acabó el tiempo. Enfríen y guarden todo. Y Mara, cuida el tono en mi cancha.',
      },
      nas3_3: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Mara no responde. Se saca los botines de un tirón, agarra su bolso y sale directo por las puertas del gimnasio, olvidando su cárdigan azul marino doblado en la punta del banco.',
      },
      nas3_4: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡Qué bueno! ¡Quédate allá afuera, princesa! Vamos, Nara, tomemos un helado camino a la estación.',
      },
      nas3_5: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Cuando el resto del plantel se va, el gimnasio queda envuelto en el zumbido de las luces del techo. Mientras apilo los conos, Nastya se acerca sin decir palabra, dobla una vez el cárdigan de Mara y lo guarda en su bolso de arquera.',
      },
      nas3_6: {
        location: 'Gimnasio Northstar • Banco',
        text: '¿Se lo vas a devolver? Puedo guardarlo en la oficina hasta mañana.',
      },
      nas3_7: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Un sabueso de lengua afilada igual tiembla cuando la tarde se enfría. Nuestros portones comparten el mismo muro de piedra.',
      },
      nas3_8: {
        location: 'Gimnasio Northstar • Banco',
        text: '...Espera. ¿El mismo muro de piedra? ¿Ustedes dos son vecinas? ¿Y el sabueso es Mara?',
      },
      nas3_9: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Una vez ahuyentó a bestias más ruidosas de un cuervo perdido. Una deuda de sombra no caduca porque cambie el clima.',
      },
      nas3_10: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Deuda de sombra... bueno, ya me perdí con lo del clima, Capitana. ¿Quieres decir que te cubrió la espalda una vez y le estás devolviendo el favor?',
      },
      nas3_11: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Nastya cierra la cremallera de su bolso de arquera y se cuelga la correa de un hombro, mirando el parqué gastado.',
      },
      nas3_12: {
        location: 'Gimnasio Northstar • Banco',
        text: 'La casa alta sigue iluminada de noche, Míster, pero no responden pasos desde el pasillo.',
      },
      nas3_13: {
        location: 'Gimnasio Northstar • Banco',
        text: 'El pestillo de hierro detrás del seto olvida cerrarse. El manto volverá a su trono antes del anochecer.',
      },
      nas3_14: {
        location: 'Gimnasio Northstar • Banco',
        text: '¿Qué diablos significa todo eso, señorita Abramovic?',
      },
      nas3_15: {
        location: 'Gimnasio Northstar • Banco',
        text: 'De nada.',
        choices: {
          nas3_nod: {
            label: 'Quedarme mirando la puerta cinco segundos. Solo Dios sabe qué pasa por esa cabeza. (+5 Moral)',
          },
          nas3_locker: {
            label: '“Claro. Gracias. Dile a Mara que mañana empezamos de cero, y no te metas en propiedad ajena.” (+4 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 5. SHORT SKIT 4 • WEEK 4 (Film & Chalkboard Session)
  // =========================================================================
  story_nastya_skit_w4_ledger: {
    chapterLabel: 'ESCENA CORTA 4 • SEMANA 4',
    title: 'El registro de BlackWing7',
    unlockHint: 'Semana 4 • Semana de la Final Base',
    beats: {
      nas4_1: {
        location: 'Gimnasio Northstar • Video y pizarra',
        text: 'Preparación de video entre semana para la Final de División Base. Pauso el proyector en medio de un contragolpe y doy un golpe seco a la pizarra detrás de mí.',
      },
      nas4_2: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Frenen ahí. Abramovic, estás mirando de frente esta corrida desde el área. ¿Qué lees antes del tiro?',
      },
      nas4_3: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Nastya ni siquiera levanta la vista hacia la pantalla. Abre sobre las rodillas un cuaderno negro grueso, lleno de borde a borde de diagramas diminutos e impecables.',
      },
      nas4_4: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Su 9 orbita la banda izquierda como un satélite inquieto. Cuando la puerta de hierro se abre detrás del palo débil—',
      },
      nas4_5: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Diagonal hacia la izquierda, se abre el carril del segundo palo. Buen ojo, sigue.',
      },
      nas4_6: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡Ey, alto ahí! ¿Por qué volvimos a hablar de puertas y planetas? ¿Y desde cuándo USTED entiende eso, Míster?!',
      },
      nas4_7: {
        location: 'Gimnasio Northstar • Banco',
        text: 'En serio. Solo señala el imán y di por qué carril corre, Nastya. Nadie está leyendo tu fanfic.',
      },
      nas4_8: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Giovanna resopla; el tono de Mara corta seco. La lapicera de Nastya se detiene en seco sobre la hoja, y sus dedos se crispan hasta cerrar el cuaderno negro de un golpe.',
      },
      nas4_9: {
        location: 'Gimnasio Northstar • Banco',
        text: 'M-Mara, esperá, ella de verdad dibujó todos los ángulos de tiro acá—',
      },
      nas4_10: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Tiene razón con la diagonal izquierda. Ustedes dos ni miraron la pizarra.',
      },
      nas4_11: {
        location: 'Gimnasio Northstar • Banco',
        text: '...El registro se cierra. Responderán los guantes.',
      },
      nas4_12: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Mete el cuaderno al fondo de su bolso y camina de vuelta hacia los tres palos sin decir otra palabra.',
      },
      nas4_13: {
        location: 'Gimnasio Northstar • Pizarra',
        text: 'Basta. Cuiden la boca. Ella vio esa diagonal antes que nadie en esta sala. A la cancha, ya.',
      },
      nas4_14: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Ve toda la cancha mejor que cualquiera aquí adentro, Míster. Solo espera que se rían en cuanto abre la boca.',
        choices: {
          nas4_space: {
            label: 'Dejar el cuaderno tranquilo esta noche. Que Sofia se siente primero con ella junto al área. (+4 Moral)',
          },
          nas4_validate: {
            label: 'Dibujar yo mismo en la pizarra su lectura exacta de la diagonal y mostrarle al equipo que tenía razón. (+5 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 6. KEY CHAPTER 2 • REGIONALS (Week 5)
  // =========================================================================
  story_nastya_ch2_silent_box: {
    chapterLabel: 'CAPÍTULO 2 • ASPIRANTES REGIONALES',
    title: 'Área en silencio',
    unlockHint: 'Semana 5 • Entrada a Aspirantes Regionales',
    beats: {
      na2_1: {
        location: 'Gimnasio Northstar • Prep. Regionales',
        text: 'Llegan los Regionales con el corte de mitad de temporada respirándonos en la nuca. Tras el estallido del cuaderno de la semana pasada, Nastya resuelve el problema de la única forma que conoce: deja de hablar por completo.',
      },
      na2_2: {
        location: 'Gimnasio Northstar • Borde del área',
        text: 'Picado con presión en toda la cancha. Nastya mete cuatro voladas absurdas, sin quejas y sin un solo grito. En el quinto ataque, Mara retrocede esperando una indicación sobre su lado ciego.',
      },
      na2_3: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Oye, izquierda o derecha, Nastya?!',
      },
      na2_4: {
        location: 'Gimnasio Northstar • Área',
        text: 'Nastya hace apenas un gesto rígido y mudo con el guante. Mara lo lee al revés, deja abierto el pasillo central y el tiro pasa silbando junto a la oreja de Nastya directo al rincón.',
      },
      na2_5: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡Ni siquiera abrió la boca! ¿Ahora jugamos a las señas?!',
      },
      na2_6: {
        location: 'Gimnasio Northstar • Área',
        text: 'Señalé la izquierda. La próxima atajo el tiro yo sola.',
      },
      na2_7: {
        location: 'Gimnasio Northstar • Borde del área',
        text: 'No puedes tapar dos contra uno para siempre, Nastya.',
      },
      na2_8: {
        location: 'Gimnasio Northstar • Oficina del Míster',
        text: 'Después de la práctica, Amelia deja caer mi planilla sobre el escritorio con un golpe seco.',
      },
      na2_9: {
        location: 'Gimnasio Northstar • Oficina del Míster',
        text: 'Cero indicaciones verbales en cuarenta minutos. Está tratando de aguantar cada contra a puro reflejo para que nadie se burle de su voz.',
      },
      na2_10: {
        location: 'Gimnasio Northstar • Oficina del Míster',
        text: 'Al menos no arma peleas en el vestuario. Se traba cuando cinco le gritan al mismo tiempo.',
      },
      na2_11: {
        location: 'Gimnasio Northstar • Oficina del Míster',
        text: 'Elegiste a la chica callada para no tener que lidiar con el ruido, Míster. Y ahora ella se está tragando toda la cancha sola.',
      },
      na2_12: {
        location: 'Departamento en la capital • Noche',
        text: 'Frotando linimento en mi rodilla mala a medianoche, la voz de Amelia no se va de la pieza. Dieciocho meses escondido detrás de un cronómetro desde aquella pelea en el túnel, y ahora veo a mi arquera esconderse dentro de un área de seis metros igual que yo.',
        choices: {
          na2_plain_commands: {
            label: '“Amelia dio en el clavo. Quitarle presión y entrenar órdenes cortas y simples de una sola palabra.” (+5 Moral)',
          },
          na2_survive_cut: {
            label: '“Primero pasar el corte de mitad de temporada a pura garra, y después sacarla de esa área.” (+5 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 7. KEY CHAPTER 3 • BREAKTHROUGH (Week 7)
  // =========================================================================
  story_nastya_ch3_one_word: {
    chapterLabel: 'CAPÍTULO 3 • QUIEBRE DE MITAD DE TEMPORADA',
    title: 'Órdenes de una palabra',
    unlockHint: 'Semana 7 • Punto de inflexión tras el corte',
    beats: {
      na3_1: {
        location: 'Gimnasio Northstar • 3:40 PM',
        text: 'Llego al gimnasio veinte minutos antes esperando encontrar la cancha vacía, pero Amelia ya abrió la puerta lateral. El bolso de Nastya cuelga en la percha 2 junto al gancho 1 vacío mientras ella estrella rebotes contra la pared de concreto y se tira en silencio tras cada uno.',
      },
      na3_2: {
        location: 'Gimnasio Northstar • Área',
        text: 'Llegaste temprano, Abramovic. ¿Ya con los guantes puestos?',
      },
      na3_3: {
        location: 'Gimnasio Northstar • Área',
        text: 'Un escudo agrietado debe martillarse antes de la próxima tormenta, Míster. El concreto no se ríe cuando la arquera falla.',
      },
      na3_4: {
        location: 'Gimnasio Northstar • Área',
        text: 'Agarro una pelota suelta y la piso limpio con la suela. Creo que ya le estoy agarrando la mano a su forma de hablar; hasta tiene su gracia.',
      },
      na3_5: {
        location: 'Gimnasio Northstar • Área',
        text: 'Deja de culpar a tus manos. Te estás escondiendo contra la pared porque se rieron de tu cuaderno, y yo te dejé quedarte callada.',
      },
      na3_6: {
        location: 'Gimnasio Northstar • Área',
        text: 'Nastya se congela en plena postura, bajando la vista al cuero gastado de sus pulgares.',
      },
      na3_7: {
        location: 'Gimnasio Northstar • Área',
        text: 'Cuando el viento corre rápido, la lengua se enreda. El acero simple suena feo en voz alta, como un cuervo fingiendo ser halcón.',
      },
      na3_8: {
        location: 'Gimnasio Northstar • Área',
        text: 'A nadie en una cancha de futsal le importa qué tan bonito suene un grito, Capitana. Y eso corre por mi cuenta. Te di el brazalete buscando una temporada tranquila para no tener que alzar la voz yo tampoco. Los dos dejamos de escondernos hoy.',
      },
      na3_9: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Veinte minutos después, las puertas del gimnasio golpean al abrirse y entra el resto del equipo. Antes de que terminen de atarse los botines, le tiro una pechera a Nastya y señalo más allá de la línea central.',
      },
      na3_10: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Ejercicio de arquera-jugadora. Nastya cruza la mitad como nuestra quinta atacante. Regla uno: órdenes rápidas solamente: sal, baja, cambio, marca, mía. ¿Entendido?',
      },
      na3_11: {
        location: 'Gimnasio Northstar • Banda',
        text: '¿¡Espera, Nastya va a jugar afuera?! ¡No te vayas a tropezar con la pelota, Arquera~!',
      },
      na3_12: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Primera repetición. Nastya pasa limpia la mitad de cancha; una descarga imprecisa se pierde y arma la contra, dejando el arco vacío detrás de Sofia y Nara. Dos rivales saltan a presionar; Nastya ve a la atacante colarse por detrás de Nara, titubea apenas y susurra “Cambio…” demasiado bajo.',
      },
      na3_13: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'La rival entra tranquila por el carril abierto y la empuja al arco vacío.',
      },
      na3_14: {
        location: 'Gimnasio Northstar • Borde del área',
        text: 'Más fuerte, Nastya. Nadie se está riendo. Solo grítalo.',
      },
      na3_15: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Nastya toma aire despacio, suelta los hombros y vuelve a tocar la pelota en juego.',
      },
      na3_16: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'Segunda repetición. Misma pérdida arriba pasando la mitad. La pelota sale suelta hacia una contra; Nastya detecta temprano el corte al segundo palo, clava los talones y brama hasta hacer vibrar el techo:',
      },
      na3_17: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '¡MARA, BAJA! ¡SOFIA, SAL!',
      },
      na3_18: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'Todo el gimnasio parpadea por el volumen. Mara retrocede limpia sin pensarlo, corta el pase y abre para Giovanna, que define fácil.',
      },
      na3_19: {
        location: 'Gimnasio Northstar • Banda',
        text: '¿¡OPA?! ¡Bueno, Arquera ruidosa, haz ESO otra vez!!',
      },
      na3_20: {
        location: 'Gimnasio Northstar • Borde del área',
        text: '...Por fin. Al menos esta vez te pude escuchar.',
      },
      na3_21: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '...El trueno raspa la garganta, Míster.',
        choices: {
          na3_water_bottle: {
            label: 'Tirarle una botella de agua: “Fuerte, directo y claro. Esa es tu voz, Capitana.” (+7 Moral)',
          },
          na3_run_again: {
            label: 'Dejar que la repitan. Ver a Nastya salir de su línea con cuatro compañeras cubriéndole la espalda vale todo el ruido. (+6 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 8. SHORT SKIT 5 • WEEK 9
  // =========================================================================
  story_nastya_skit_w9_thermos: {
    chapterLabel: 'ESCENA CORTA 5 • SEMANA 9',
    title: 'Té en termo y cinta',
    unlockHint: 'Semana 9 • Etapa del Campeonato Nacional',
    beats: {
      nas5_1: {
        location: 'Gimnasio Northstar • Prep. Nacionales',
        text: 'Los Nacionales ya están en marcha. Lluvia fría de tarde afuera, y Nastya está sentada en el banco sirviendo té caliente de miel y limón desde un viejo termo de acero en vasitos de papel para el equipo.',
      },
      nas5_2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Mm... está tan calentito, Nastya. ¿Lo hiciste vos misma?',
      },
      nas5_3: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Un elixir antiguo de néctar dorado y sol ácido. Repara el trueno en la garganta.',
      },
      nas5_4: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Hablando de truenos, ¿quién cuida nuestro lado ciego el domingo, oh gran BlackWing7~?',
      },
      nas5_4b: {
        location: 'Gimnasio Northstar • Banco',
        text: '...! ¿Quién rompió el sello de ese nombre?! Sofia, habías jurado.',
      },
      nas5_4c: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Literalmente lo escribiste en la tapa de tu cuaderno de análisis.',
      },
      nas5_5: {
        location: 'Gimnasio Northstar • Banco',
        text: '...Hmph. Su centinela central atrae nuestras bandas hacia la jaula estrecha en mitad de cancha. Cuidado con las fauces que se cierran.',
      },
      nas5_6: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡Yyy volvimos a los acertijos espaciales! ¡En español claro, Capi!',
      },
      nas5_7: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Su Fixo arma una trampa de presión cerca de la mitad. No conduzcan contra la banda. Descarguen rápido con Nara.',
      },
      nas5_7b: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡Espera, Míster, ni siquiera parpadeaste!',
      },
      nas5_8: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Copiado.',
      },
      nas5_9: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Dame la mano. Te vendas los nudillos como una nena con los ojos vendados. No te rompas los dedos el domingo, rara.',
      },
      nas5_10: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Mara se sienta a su lado, corta una tira de cinta deportiva y venda los nudillos de Nastya con vueltas sorprendentemente prolijas y firmes. Nastya observa en silencio y luego empuja un vaso humeante hacia Mara con la mano libre.',
      },
      nas5_10b: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Bebe, leona. Volviste a olvidar tu pestillo anoche.',
      },
      nas5_10c: {
        location: 'Gimnasio Northstar • Banco',
        text: '¿Q-qué? ¡Deja de espiar por mi seto, Nastya! ...Espera. ¿De verdad lo cerraste?',
      },
      nas5_10d: {
        location: 'Gimnasio Northstar • Banco',
        text: 'El hierro resiste. Y el suéter no se congeló.',
      },
      nas5_10e: {
        location: 'Gimnasio Northstar • Banco',
        text: '...Cállate. Quédate quieta que te vendo el pulgar. Y perdón por lo de tu cuaderno el mes pasado, ¿sí? Listo. ¿Contenta?',
      },
      nas5_10f: {
        location: 'Gimnasio Northstar • Banco',
        text: 'El registro perdona. Ahora bebe antes de que se enfríe el néctar.',
      },
      nas5_11: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Además, Míster. Los pergaminos sagrados del liderazgo han vuelto a las cenizas.',
        choices: {
          nas5_tea: {
            label: 'Tomar un vasito del termo. Qué bueno que al fin tiró esas fichas. (+5 Moral)',
          },
          nas5_warmups: {
            label: '“Bien. Ahora a tomar todo, satélites y sombras, que en dos minutos calentamos.” (+5 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 9. SHORT SKIT 6 • WEEK 11
  // =========================================================================
  story_nastya_skit_w11_leaving_line: {
    chapterLabel: 'ESCENA CORTA 6 • SEMANA 11',
    title: 'Salir de la línea de gol',
    unlockHint: 'Semana 11 • Semana de Semifinal Nacional',
    beats: {
      nas6_1: {
        location: 'Gimnasio Northstar • Prep. Semifinal',
        text: 'Preparación de Semifinal Nacional. Ejercicio de cierre ensayando nuestra jugada de emergencia con arquera-jugadora, con Nastya subiendo alto para generar superioridad cinco contra cuatro mientras Nara y Sofia cubren atrás.',
      },
      nas6_2: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '¡NARA, ABRE! ¡SOFIA, AGUANTA!',
      },
      nas6_3: {
        location: 'Gimnasio Northstar • Borde del área',
        text: 'Pared limpia, rotación precisa, y entonces un tiro desviado sale disparado hacia el arco vacío. Nastya corre hacia atrás y la desvía por encima del travesaño con una mano extendida, cayendo fuerte sobre la palma izquierda.',
      },
      nas6_4: {
        location: 'Gimnasio Northstar • Área',
        text: 'Se quita el guante izquierdo y flexiona dos dedos rígidos y enrojecidos, dudando medio segundo. La versión vieja de ella habría metido la mano de nuevo en el guante sin decir nada.',
      },
      nas6_5: {
        location: 'Gimnasio Northstar • Área',
        text: '...Pausa el reloj, Míster. Dos garras dobladas contra la tormenta. Cinta.',
      },
      nas6_6: {
        location: 'Gimnasio Northstar • Área',
        text: 'Por fin hablas. Siéntate un minuto.',
      },
      nas6_7: {
        location: 'Gimnasio Northstar • Banda',
        text: '¡Ey, cuidado ahí, necesitamos esas manos el domingo, Capi!',
      },
      nas6_8: {
        location: 'Gimnasio Northstar • Borde del área',
        text: 'Quédate quieta, rara. Déjame vendártelos juntos antes de que te ates los dedos al revés. Nara y yo podemos ensayar definición sin tirarte a esa mano.',
      },
      nas6_9: {
        location: 'Gimnasio Northstar • Área',
        text: '...Dos giros del reloj de arena bastan. Custodien la puerta lejana hasta que regrese.',
      },
      nas6_10: {
        location: 'Gimnasio Northstar • Banda',
        text: 'De verdad pidió cinta en vez de esconder los dedos golpeados en el guante toda la semana. Todo un avance, Míster.',
        choices: {
          nas6_tape: {
            label: 'Dejar que Mara le vende bien los dedos. Confiar en tu equipo también es dejar que te cuiden. (+6 Moral)',
          },
          nas6_two_min: {
            label: 'Sonar el silbato para las series de definición: “Dos minutos, Capitana. Te cubrimos.” (+6 Moral)',
          },
        },
      },
    },
  },

  // =========================================================================
  // 10. KEY CHAPTER 4 • GRAND FINALE (Week 12)
  // =========================================================================
  story_nastya_ch4_finale: {
    chapterLabel: 'CAPÍTULO 4 • GRAN FINAL',
    title: 'Alas cortadas, cancha abierta',
    unlockHint: 'Semana 12 • Gran Final Grand Masters',
    beats: {
      na4_1: {
        location: 'Estadio Grand Masters • Vestuario',
        text: 'Gran Final de Grand Masters. El informe de Kronstadt está armado para asfixiar a nuestras cuatro de campo, apostando a que nuestra arquera callada se quedará pegada a su línea de seis metros toda la noche.',
      },
      na4_2: {
        location: 'Estadio Grand Masters • Vestuario',
        text: 'Cuentan con que te quedes clavada en el área, Capitana. Tú decides.',
      },
      na4_3: {
        location: 'Estadio Grand Masters • Vestuario',
        text: 'Nastya se ajusta bien las correas de los guantes, cuelga su toalla de repuesto en la percha 2 para que el gancho 1 del estadio quede libre igual que en Northstar, y mira directo a cada compañera.',
      },
      na4_4: {
        location: 'Estadio Grand Masters • Vestuario',
        text: 'Sofia: sella el abismo central. Si la tormenta rompe mientras la arquera vuela alto, frena su filo hasta que regresen las alas.',
      },
      na4_5: {
        location: 'Estadio Grand Masters • Vestuario',
        text: 'Dalo por hecho.',
      },
      na4_6: {
        location: 'Estadio Grand Masters • Vestuario',
        text: 'Nara: cuando se cierren las fauces del rincón, da un paso a la luz y devuelve el orbe a un solo toque.',
      },
      na4_7: {
        location: 'Estadio Grand Masters • Vestuario',
        text: '¡Justo detrás de vos, Nastya!',
      },
      na4_8: {
        location: 'Estadio Grand Masters • Vestuario',
        text: 'Fuego salvaje, leona: estiren su muro hasta los bordes de la cancha. Sostengan arriba hasta oír el trueno.',
      },
      na4_9: {
        location: 'Estadio Grand Masters • Vestuario',
        text: '¡Alto y claro, Capi! ¡Solo danos el pase cuando salgas!',
      },
      na4_10: {
        location: 'Estadio Grand Masters • Túnel',
        text: 'No dejes el arco vacío de regalo, bicho raro.',
      },
      na4_11: {
        location: 'Estadio Grand Masters • Túnel',
        text: 'La séptima ala nunca duerme. Y vigila la puerta lejana, leona.',
      },
      na4_12: {
        location: 'Estadio Grand Masters • Túnel',
        text: 'Costuras cerradas, BlackWing7.',
      },
      na4_13: {
        location: 'Estadio Grand Masters • Túnel',
        text: 'Cada una de ellas entendió todo sin parpadear. Nada mal para un “cero drama”, Míster.',
      },
      na4_14: {
        location: 'Estadio Grand Masters • Entrada a la cancha',
        text: 'Hace doce semanas me escondí detrás de un cronómetro esperando que una chica callada mantuviera la paz. Esta noche sale de la línea de gol con cuatro compañeras pegadas a ella, y ninguno de los dos se esconde más.',
        choices: {
          na4_lead_out: {
            label: '¡Mandar a Nastya y al quinteto titular a la cancha de Grand Masters! (+8 Moral)',
          },
          na4_tap_armband: {
            label: 'Tocarle el brazalete en la manga: “Extiende la séptima ala, Capitana. Sácalas a la cancha.” (+8 Moral)',
          },
        },
      },
    },
  },
};
