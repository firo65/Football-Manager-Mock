import type { StorySceneOverlay } from '../index';

/**
 * Spanish overlay for MARA_ROUTE_SCENES (`src/story/maraStory.ts`).
 * Follows GEMINI.md narrative rules: Míster, first names, natural LatAm `tú` baseline, minimal em-dashes.
 */
export const MARA_STORY_ES: Record<string, StorySceneOverlay> = {
  story_mara_prologue: {
    chapterLabel: 'CAPÍTULO 1 • CAPITANÍA',
    title: 'El brazalete y la cláusula VIP',
    unlockHint: 'Semana 1 • Inicio de temporada',
    beats: {
      mp1: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'La planilla de Amelia tiene dos delanteras arriba: Giovanna tiene magia y cero disciplina; Mara Laurent tiene velocidad letal y definición a la altura.',
      },
      mp2: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Cinco titulares, escuchen. Necesitamos goles el domingo. Mara lleva el brazalete. Lidera el ataque.',
      },
      mp3: {
        location: 'Gimnasio Northstar • Día 1',
        text: 'Bien elegido. Déjenmela en la derecha, ábranme el carril y sigan el ritmo si pueden.',
      },
      mp4: {
        location: 'Gimnasio Northstar • Día 1',
        text: '¡¿O sea que es capitana solo por pedir la pelota?!',
      },
      mp5: {
        location: 'Gimnasio Northstar • Ejercicio de pases',
        text: 'Diez minutos de práctica y Nara manda un pase medio metro atrás de la carrera de Mara. Mara se clava en seco, manos en la cintura, y espera.',
      },
      mp6: {
        location: 'Gimnasio Northstar • Ejercicio de pases',
        text: '¡P-perdón, Mara! Se me fue el pie—',
      },
      mp7: {
        location: 'Gimnasio Northstar • Ejercicio de pases',
        text: 'No pidas perdón, corrígelo. No pienso gastar piernas en pases flojos.',
      },
      mp8: {
        location: 'Gimnasio Northstar • Ejercicio de pases',
        text: 'Pasó a medio metro de tu botín, Mara. Mueve las piernas y búscala.',
      },
      mp9: {
        location: 'Gimnasio Northstar • Ejercicio de pases',
        text: 'Las defensas barren. Las delanteras esperan donde caen los goles. ¿Verdad, Míster?',
      },
      mp10: {
        location: 'Gimnasio Northstar • Área',
        text: 'Los ídolos de piedra cuidan altares vacíos, Mara.',
      },
      mp11: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Igual clava cuatro definiciones brutales en el picado: palo izquierdo, palo derecho, fría como el hielo. Al terminar, Amelia golpea su carpeta.',
      },
      mp12: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Es buena, Míster. Y lo sabe. Le dejó pasar esa escena del pase bastante rápido.',
        choices: {
          mp_results: {
            label: '“Primero necesitamos puntos el domingo. Ajusto las tuercas cuando se asiente.” (+4 Moral)',
          },
          mp_firm: {
            label: '“Talentosa, pesada y arrogante. No le quites el ojo a la #5.” (+4 Moral)',
          },
        },
      },
    },
  },

  story_mara_skit_entourage: {
    chapterLabel: 'ESCENA CORTA 1 • SEMANA 1',
    title: 'Halagos dulces y esquinas frías',
    unlockHint: 'Semana 1 • Tras la sesión de entrenamiento',
    beats: {
      ms1_1: {
        location: 'Cruce de la avenida • Atardecer',
        text: 'Camino al tren después del entrenamiento con mi chaqueta gastada y reconozco un blazer escolar azul impecable bajo el toldo de la panadería.',
      },
      ms1_2: {
        location: 'Cruce de la avenida • Panadería',
        text: '¡Mara, en serio, esa chaqueta te queda increíble! Ah, te compré el broche que te gustó ayer, ¡toma!',
      },
      ms1_3: {
        location: 'Cruce de la avenida • Panadería',
        text: '¡Espera, déjame llevarte el bolso hasta la esquina! ¡No deberías cargarte los hombros antes del partido!',
      },
      ms1_4: {
        location: 'Cruce de la avenida • Panadería',
        text: 'Mételo en el bolsillo de afuera. Igual tengo que irme. Escríbeme mañana.',
      },
      ms1_5: {
        location: 'Esquina • Cruce peatonal',
        text: 'Apenas las despacha, la sonrisa brillante se le borra de golpe. Dobla la esquina y casi choca directo conmigo.',
      },
      ms1_6: {
        location: 'Esquina • Cruce peatonal',
        text: 'No lo vi ahí, Míster. ¿Me está siguiendo?',
      },
      ms1_7: {
        location: 'Esquina • Cruce peatonal',
        text: 'Voy al tren de las 6:15. Bastante popular tu séquito.',
      },
      ms1_8: {
        location: 'Esquina • Cruce peatonal',
        text: 'Aquí afuera la gente sabe tratar a una estrella. Tome nota antes del domingo, Míster.',
        choices: {
          ms1_bite: {
            label: 'Verla subir a un sedán negro impecable, irritado por lo fácil que parece todo para ella. (+4 Moral)',
          },
          ms1_cool: {
            label: 'Subir al tren, preguntándome si alguien en ese grupo la conoce de verdad. (+4 Moral)',
          },
        },
      },
    },
  },

  story_mara_skit_dive: {
    chapterLabel: 'ESCENA CORTA 2 • SEMANA 2',
    title: 'Premio al teatro y quiebre con la 10',
    unlockHint: 'Semana 2 • División Base',
    beats: {
      ms2_1: {
        location: 'Gimnasio Northstar • Picado entre semana',
        text: 'Picado entre semana. Mara cruza el borde del área, roza el hombro de una defensora de reserva y se tira de frente al piso.',
      },
      ms2_2: {
        location: 'Gimnasio Northstar • Borde del área',
        text: '¡¡Falta!! ¡Míster, abra los ojos! ¡¡Me trabó!!',
      },
      ms2_3: {
        location: 'Gimnasio Northstar • Línea lateral',
        text: 'Quitada limpia. ¡Siga!',
      },
      ms2_4: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Con esa actuación hasta te dan un premio, Mara~',
      },
      ms2_5: {
        location: 'Gimnasio Northstar • Área',
        text: 'En vez de levantarse, Mara sigue gritándome mientras Sofia y Nastya corren atrás a apagar la contra. Nastya la frena limpio y mira al frente.',
      },
      ms2_6: {
        location: 'Gimnasio Northstar • Área chica',
        text: 'La madera no guarda deudas. La tormenta ya cruzó mitad de cancha.',
      },
      ms2_7: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'Con las mejillas ardiendo, Mara se niega a pasársela a una Giovanna sola en la jugada siguiente, patea contra el tráfico y explota en la salida cuando Nara apura una diagonal atrás suyo.',
      },
      ms2_8: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '¡¿SIQUIERA MIRAS ANTES DE PATEAR, NARA?! ¡Lado izquierdo, línea recta! ¡¿Cómo fallas un pase a tres metros?!',
      },
      ms2_9: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '¡Ay, vi que cerraba la marca y me apuré! P-perdón, Mara…',
      },
      ms2_10: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '¡Deja de pedir perdón cada cinco segundos y pasa como una #10 de verdad! ¡Nadie gana cargando a una 10 que se hace pis apenas le hacen sombra!',
      },
      ms2_11: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'Deja en paz a Nara de una vez. Tu clavado regaló la pelota justo antes.',
      },
      ms2_12: {
        location: 'Gimnasio Northstar • Línea lateral',
        text: 'Nara mira sus botines temblando. Toco el silbato para tomar agua y llamo a Nastya junto al bidón antes de que el grupo se rompa del todo.',
      },
      ms2_13: {
        location: 'Gimnasio Northstar • Bidón de agua',
        text: 'Nastya, ni pestañeaste cuando estalló. ¿La conoces bien? Necesito que juegue con las demás.',
      },
      ms2_14: {
        location: 'Gimnasio Northstar • Bidón de agua',
        text: 'Nuestros portones comparten el mismo muro de piedra desde los seis años.',
      },
      ms2_15: {
        location: 'Gimnasio Northstar • Bidón de agua',
        text: '¿Amigas de la infancia? ¿Alguna idea de cómo llegarle?',
      },
      ms2_16: {
        location: 'Gimnasio Northstar • Bidón de agua',
        text: 'Difícil. Sus mayores viven entre las nubes. La casa grande siempre tiene luz, pero nadie responde en el pasillo.',
      },
      ms2_17: {
        location: 'Gimnasio Northstar • Bidón de agua',
        text: 'O sea, ¿pasa sola en casa?',
      },
      ms2_18: {
        location: 'Gimnasio Northstar • Bidón de agua',
        text: 'Sombras a sueldo cuidan los cuartos, no su sangre. Incluso cuando se prenda su próxima vela esta temporada.',
        choices: {
          ms2_justify: {
            label: '“Mantener fina a Mara para el domingo primero; revisar a Nara y la química después.” (+4 Moral)',
          },
          ms2_guilt: {
            label: '“La casa vacía explica la coraza… pero dejarla descargarse con Nara estuvo mal.” (+4 Moral)',
          },
        },
      },
    },
  },

  story_mara_skit_chocolate_blowup: {
    chapterLabel: 'ESCENA CORTA 3 • SEMANA 3',
    title: 'Un chocolate de disculpa y el gimnasio vacío',
    unlockHint: 'Semana 3 • Crisis en División Base',
    beats: {
      ms3_1: {
        location: 'Gimnasio Northstar • Antes de la práctica',
        text: 'Siguiente práctica. Nara llega temprano, todavía con los ojos hinchados de la semana pasada, sosteniendo una barra chica de chocolate con las dos manos.',
      },
      ms3_2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Eh… ¿Mara? Por el pase del otro día… te traje esto. Hoy voy a levantar la cabeza antes, te lo prometo.',
      },
      ms3_3: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Mara parpadea una vez, totalmente descolocada. Después levanta el mentón.',
      },
      ms3_4: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Bien. Al menos sabes quién falló. Déjalo en el banco.',
      },
      ms3_4a: {
        location: 'Gimnasio Northstar • Banco',
        text: 'La cara de Nara se desarma por completo. Al verla ahí temblando, a Giovanna le hierve la sangre tanto que ni su bronceado tapa lo roja que se pone.',
      },
      ms3_5: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡¿Te crees mejor que nosotras solo porque tu papá tiene dinero?! ¡Nadie aquí te soporta!',
      },
      ms3_6: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: '¡¿Ja?! ¡Soy de las más populares del colegio! ¡¿Qué me importa si no le caigo bien a un grupo de perdedoras sin un peso?!',
      },
      ms3_7: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Un silencio helado cae sobre el gimnasio. Hasta Mara se congela apenas le sale de la boca, pero mantiene la cabeza en alto.',
      },
      ms3_8: {
        location: 'Gimnasio Northstar • Puertas de salida',
        text: 'Nara rompe a llorar y sale corriendo por las puertas laterales; Giovanna va detrás al instante, también herida.',
      },
      ms3_9: {
        location: 'Gimnasio Northstar • Puerta',
        text: '¿Y qué haces metida aquí con unas perdedoras, entonces?',
      },
      ms3_10: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Sofia le clava una mirada fría y se marcha. Nastya guarda sus guantes despacio sin levantar la vista.',
      },
      ms3_11: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Nastya… yo—',
      },
      ms3_12: {
        location: 'Gimnasio Northstar • Puertas de salida',
        text: 'La corona se quiebra, pero la espina sigue igual.',
      },
      ms3_13: {
        location: 'Gimnasio Northstar • Cancha vacía',
        text: 'La puerta se cierra. La única amiga real que tenía se va, dejando a Mara tiesa mientras lágrimas silenciosas caen sobre la madera.',
      },
      ms3_14: {
        location: 'Gimnasio Northstar • Línea lateral',
        text: 'La mitad de mí piensa que se lo buscó todo. Pero recuerdo aquel pasillo hace dieciocho meses donde un arrebato me costó todo. Nadie me dio chance de arreglarlo. Los chicos cometen errores feos. Cruzo la mirada con Amelia y nos acercamos juntos.',
      },
      ms3_15: {
        location: 'Gimnasio Northstar • Banco',
        text: '¿Por qué dijiste eso, Mara? Eso fue cruel.',
      },
      ms3_16: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡¿Y qué importa?! ¡Igual todas me odian! ¡Estoy mejor sola, como siempre!',
      },
      ms3_16a: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Se me cierra el pecho. Dejarle pasar cualquier cosa solo porque metía goles la trajo directo aquí. Fallar como guía de mi propia jugadora y guardar tanto rencor contra una chica perdida me hace sentir peor que ella.',
      },
      ms3_17: {
        location: 'Gimnasio Northstar • Banco',
        text: 'No hace mucho dejé que mi bronca explotara y arruiné todo lo que había construido. Hoy dijiste algo horrible, Mara. Están dolidas, no te odian por deporte. Arréglalo, gánate su respeto otra vez y déjanos ayudarte.',
      },
      ms3_18: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡¿Pero cómo?! Nara estaba llorando… fue buena conmigo y dije una estupidez y ni siquiera sé por qué la dije.',
      },
      ms3_19: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Amelia abraza suave a Mara. Mara se queda rígida un segundo y después hunde la cara en la camiseta de Amelia.',
      },
      ms3_20: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Creo que Nara será la primera en aceptar tu disculpa.',
      },
      ms3_21: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Mara por fin se larga a llorar de verdad. Me pongo de pie con una sonrisa suave, cruzo un gesto con Amelia y salgo en silencio por la puerta.',
        choices: {
          ms3_trust: {
            label: 'Dejar a Amelia con ella. Mañana empezamos el largo camino de vuelta en limpio. (-2 Moral)',
          },
        },
      },
    },
  },

  story_mara_skit_cold_shoulder: {
    chapterLabel: 'ESCENA CORTA 4 • SEMANA 4',
    title: 'Dos mundos',
    unlockHint: 'Semana 4 • Cierre de División Base',
    beats: {
      ms4_1: {
        location: 'Portón de academia privada • 3:30 PM',
        text: '¡Mara, en serio, ese broche te queda increíble hoy! ¿Me guardas lugar en el almuerzo mañana?',
      },
      ms4_2: {
        location: 'Portón de academia privada • 3:30 PM',
        text: 'Claro. Me tengo que ir.',
      },
      ms4_3: {
        location: 'Gimnasio Northstar • 4:00 PM',
        text: 'Treinta minutos después pisa la madera de Northstar y choca contra un silencio total.',
      },
      ms4_4: {
        location: 'Gimnasio Northstar • Ejercicio de pases',
        text: 'Nara no despega la vista de sus cordones. Giovanna mira a través de ella. A mitad del ejercicio, un pase de Sofia sale un poco abierto; la vieja costumbre frena a Mara una fracción de segundo antes de que suene mi silbato.',
      },
      ms4_5: {
        location: 'Gimnasio Northstar • Línea lateral',
        text: 'Laurent. Vueltas por la banda. La misma vara para todas.',
      },
      ms4_6: {
        location: 'Gimnasio Northstar • Centro de la cancha',
        text: 'Mi pase salió malo, sí. Igual no te da derecho a quedarte parada viéndola salir.',
      },
      ms4_7: {
        location: 'Gimnasio Northstar • Área chica',
        text: 'Paga los kilómetros, leona.',
      },
      ms4_8: {
        location: 'Gimnasio Northstar • Banda lateral',
        text: 'Por primera vez, Mara se traga la queja, baja la cabeza y corre cada vuelta sin mirar atrás.',
        choices: {
          ms4_hold: {
            label: 'Cero atajos desde hoy. Que se gane cada centímetro en la cancha. (+3 Moral)',
          },
        },
      },
    },
  },

  story_mara_ch2_isolation: {
    chapterLabel: 'CAPÍTULO 2 • ASPIRANTES REGIONALES',
    title: 'Pedestal vacío',
    unlockHint: 'Semana 5 • Rumbo a Regionales',
    beats: {
      mc2_1: {
        location: 'Gimnasio Northstar • Previa de Regionales',
        text: 'Llegan los Regionales con el corte de mitad de temporada respirándonos en la nuca. El hielo sigue sin romperse: Mara corre cada ejercicio en silencio, pero nadie le cruza una palabra fuera del silbato.',
      },
      mc2_2: {
        location: 'Gimnasio Northstar • Ejercicio de transición',
        text: 'Marcas más duras la sacan de la pelota contra la línea de fondo. La vieja Mara habría levantado los brazos pidiendo falta; en cambio se frena, se levanta sin ruido y vuelve a defender.',
      },
      mc2_3: {
        location: 'Gimnasio Northstar • Área chica',
        text: 'Se abre la puerta izquierda, Sofia.',
      },
      mc2_4: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'Voy. Cúbreme la derecha. No dejo que nos armen un dos contra uno atrás.',
      },
      mc2_5: {
        location: 'Galería comercial • Atardecer',
        text: 'Volviendo a casa bajo la lluvia después de practicar, veo a Mara sentada sola bajo el techo de una galería mirando una pantalla apagada; apuesto a que las chicas que elogiaban su chaqueta no mandan un solo mensaje cuando termina el colegio.',
      },
      mc2_6: {
        location: 'Gimnasio Northstar • Sábado por la mañana',
        text: 'Míster.',
      },
      mc2_7: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Buen día, Nastya. ¿Sigue la ley del hielo?',
      },
      mc2_8: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Ella forjó su propio invierno. Igual vuelve a un fuego apagado.',
      },
      mc2_9: {
        location: 'Gimnasio Northstar • Pasillo',
        text: '…Ayer parecía que quería decirle algo a Nara y se trabó.',
      },
      mc2_10: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Un perro orgulloso olvida cómo abrir el pestillo. Empuje un poco el portón, Míster.',
      },
      mc2_11: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Una frase filosa y ya volvió al área. El esfuerzo empieza en Mara. Mi trabajo es tener la puerta abierta cuando toque.',
        choices: {
          mc2_fair: {
            label: 'Reconocer sus piques tras la práctica; seguir empujándola hacia Nara. (+4 Moral)',
          },
          mc2_work: {
            label: 'Mantener firme al grupo hasta que la #5 dé ese primer paso sola. (+4 Moral)',
          },
        },
      },
    },
  },

  story_mara_ch3_lindqvist: {
    chapterLabel: 'CAPÍTULO 3 • GIRO DE MITAD DE TEMPORADA',
    title: 'Kilómetros duros y oro Lindqvist',
    unlockHint: 'Semana 7 • Punto de quiebre',
    beats: {
      mc3_1: {
        location: 'Gimnasio Northstar • Práctica de mitad de temporada',
        text: 'Después de pasar el corte a puro pulmón, llegando temprano, corriendo pelotas perdidas y dejando atrás los clavados, Mara cruza en silencio el gimnasio tras el estiramiento con una cajita dorada en las manos.',
      },
      mc3_2: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Nara. Lo que dije el mes pasado fue horrible. No te merecías nada de eso, y quedarme parada fue culpa mía. Perdón.',
      },
      mc3_3: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡¿Ah—?! ¡No pasa nada, Mara! E-esperá, ¿eso es…',
      },
      mc3_4: {
        location: 'Gimnasio Northstar • Banco',
        text: 'El papel dorado brilla bajo las luces del techo: LINDQVIST: Chocolate Artesanal de Avellana.',
      },
      mc3_5: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡¿LINDQVIST?! ¡¡No puede ser!! ¡Esperá, esto cuesta una fortuna!!',
      },
      mc3_6: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Toda la timidez se borra de la cara de Nara: pura obsesión chocolatosa radiante mientras abraza fuerte la caja.',
      },
      mc3_7: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Oye, Nara. Dame un pedazo, tengo las piernas muertas después de esos piques.',
      },
      mc3_8: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡¡No!! ¡¡Esta caja es mía, Sofia!!',
      },
      mc3_9: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡Solo un cuadrito de la esquina! Vamos, no te puedes comer toda esa caja dorada tú sola.',
      },
      mc3_10: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡¡No!! ¡¡Ni el envoltorio!!',
      },
      mc3_11: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Sofia se sienta tiesa al lado, brazos cruzados, haciendo el puchero más grande que alguien le haya visto jamás.',
      },
      mc3_12: {
        location: 'Gimnasio Northstar • Banco',
        text: '¡Na, dale un cuadrito de una vez o nos va a penar por el vestuario toda la semana!',
      },
      mc3_13: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Uf… está bien, ¡UNA esquina, Sofia! ¡¡Muchas gracias, Mara!!',
      },
      mc3_14: {
        location: 'Gimnasio Northstar • Banda lateral',
        text: 'Hasta la nieve se derrite cuando cambia el viento.',
      },
      mc3_15: {
        location: 'Gimnasio Northstar • Banda lateral',
        text: 'Tch, no hagas un circo de esto, Nastya. Se lo debía, eso es todo.',
      },
      mc3_16: {
        location: 'Gimnasio Northstar • Banda lateral',
        text: 'El deshielo ya tocaba, leona.',
        choices: {
          mc3_earned: {
            label: 'Sonreír desde la línea: kilómetros duros y una disculpa real devolvieron al vestuario. (+7 Moral)',
          },
        },
      },
    },
  },

  story_mara_skit_birthday: {
    chapterLabel: 'ESCENA CORTA 5 • SEMANA 9',
    title: 'Glaseado barato y velitas merecidas',
    unlockHint: 'Semana 9 • Etapa Nacional',
    beats: {
      ms5_1: {
        location: 'Gimnasio Northstar • Vestuario de Nacionales',
        text: 'Llegaron los Nacionales. Mara lleva semanas siendo la primera en los piques y la primera en levantar a sus compañeras, así que cuando Nastya soltó dos palabras el lunes sobre la fecha del jueves, todas pusieron su parte.',
      },
      ms5_2: {
        location: 'Gimnasio Northstar • Vestuario',
        text: 'Cuando Mara abre la puerta después de buscar los conos, las luces se encienden de golpe.',
      },
      ms5_3: {
        location: 'Gimnasio Northstar • Vestuario',
        text: '¡¡Felices trece, princesa!!',
      },
      ms5_4: {
        location: 'Gimnasio Northstar • Vestuario',
        text: 'Revisé la etiqueta y la fecha de vencimiento yo misma, así que deja de mirar y agarra un plato.',
      },
      ms5_5: {
        location: 'Gimnasio Northstar • Vestuario',
        text: 'Sobre una silla plegable hay un pastel de supermercado de ¥900 pagado con mi turno extra, con glaseado torcido que dice “#5 EX-DICTADORA”, cortesía de Giovanna.',
      },
      ms5_6: {
        location: 'Gimnasio Northstar • Vestuario',
        text: '¿Pastel de supermercado? Ni siquiera pudiste escribir recto, Giovanna…',
      },
      ms5_7: {
        location: 'Gimnasio Northstar • Vestuario',
        text: 'Toma el cuchillo antes de que la lluvia te llegue a los ojos, leona.',
      },
      ms5_8: {
        location: 'Gimnasio Northstar • Vestuario',
        text: '¡El Míster eligió la esquina de chocolate! ¡Pedí un deseo!',
      },
      ms5_9: {
        location: 'Gimnasio Northstar • Vestuario',
        text: '…Está bien. La primera porción es para Sofia. Y Míster, gracias.',
        choices: {
          ms5_warm: {
            label: 'Pasarle el cuchillo de plástico. Casa vacía esperándola afuera, y aquí aparecieron todas. (+6 Moral)',
          },
        },
      },
    },
  },

  story_mara_skit_dirty_work: {
    chapterLabel: 'ESCENA CORTA 6 • SEMANA 11',
    title: 'Cero clavados y mensajes ignorados',
    unlockHint: 'Semana 11 • Semifinal Nacional',
    beats: {
      ms6_1: {
        location: 'Gimnasio Northstar • Previa de Semifinal',
        text: 'Práctica previa a la Semifinal. Una defensora golpea duro a Mara en la canilla contra el rincón, excusa perfecta para tirarse y gritar. Mara aprieta los dientes, se levanta de un salto, quita limpio y descarga para Sofia.',
      },
      ms6_2: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: 'Buen quite, Mara. De verdad pensé que te ibas a quedar tirada gritando otra vez. Qué bueno que no.',
      },
      ms6_3: {
        location: 'Gimnasio Northstar • Mitad de cancha',
        text: '¡Sube, Gio! ¡Está libre el carril largo!',
      },
      ms6_4: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Después de practicar, su teléfono vibra dos veces. Mara lee la pantalla y suelta una risa seca para que la escuche todo el banco: “¿Pases VIP gratis para el domingo? Qué descaro.”',
      },
      ms6_5: {
        location: 'Gimnasio Northstar • Banco',
        text: '¿Campanas huecas desde tu antigua corte?',
      },
      ms6_6: {
        location: 'Gimnasio Northstar • Banco',
        text: 'Que compren entrada como todo el mundo. Vamos, repasemos las marcas de córner.',
        choices: {
          ms6_ready: {
            label: 'Apagar el cronómetro, listos para la semana de Semifinal con un equipo de verdad. (+6 Moral)',
          },
        },
      },
    },
  },

  story_mara_finale: {
    chapterLabel: 'CAPÍTULO 4 • GRAN FINAL',
    title: 'Cinco iguales contra Kronstadt',
    unlockHint: 'Semana 12 • Final Grand Masters',
    beats: {
      mf1: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'La Gran Final. Kronstadt planea doblar la marca sobre la #5 por la banda, apostando a que Mara Laurent se va a fastidiar cuando desaparezcan los tiros fáciles.',
      },
      mf2: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Te van a encerrar el carril esta noche, Capitana. Tú mandas.',
      },
      mf3: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Que me doblen la marca. Me llevo a las dos pegadas a la banda. Nara, filtra a Giovanna directo por el hueco. Sofia sube, yo bajo y cubro.',
      },
      mf4: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Hecho! ¡Tú arrastras dos, yo clavo uno, y después te ponemos uno directo al pie!',
      },
      mf5: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Solo mantente firme en su área esta noche, ¿sí? Juega limpio y nosotras cerramos atrás.',
      },
      mf6: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Mantén los colmillos afilados, Capitana. La séptima ala cuida el portón de atrás.',
      },
      mf7: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Aunque hoy un pase mío salga abierto, sé que vas a correr a buscarlo, Mara!',
      },
      mf8: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Cuenta con eso, Nara. Vamos a ganarlo, Míster.',
      },
      mf9: {
        location: 'Arena Grand Masters • Túnel',
        text: 'Los dos dejamos atrás un orgullo feo para llegar aquí. Adelante espera la madera brillante, y cinco chicas listas para compartirla.',
        choices: {
          mf_win: {
            label: '¡Salir con Mara y todo el plantel a la cancha de la Grand Masters! (+8 Moral)',
          },
        },
      },
    },
  },
};
