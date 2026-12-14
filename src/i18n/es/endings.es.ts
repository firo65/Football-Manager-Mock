import type { StorySceneOverlay } from '../index';

/**
 * Spanish overlays for CHAMPION_EPILOGUE_SCENES (`championEpilogues.ts`)
 * and GAME_OVER_SCENES (`gameOverStories.ts`).
 */
export const ENDINGS_STORY_ES: Record<string, StorySceneOverlay> = {
  // =========================================================================
  // CHAMPION EPILOGUES
  // =========================================================================
  epilogue_gio_champion: {
    chapterLabel: 'EPÍLOGO • CAMPEONAS NACIONALES',
    title: 'Los cinco bolsos y el tren de vuelta',
    unlockHint: 'Gana la final del Grand Masters con Giovanna',
    beats: {
      gep_1: {
        location: 'Arena Grand Masters • Túnel',
        text: 'La chicharra final todavía me zumba en los oídos. El confeti se pega a la cera del piso y el trofeo queda torcido sobre una mesa plegable mientras cinco chicas agotadas se niegan a dejar de gritar.',
      },
      gep_2: {
        location: 'Arena Grand Masters • Túnel',
        text: '¡Atrape, Míster!',
      },
      gep_3: {
        location: 'Arena Grand Masters • Túnel',
        text: 'Antes de que pueda reaccionar, me suelta su bolso gigante directo al pecho y enseguida me cuelga las correas de Mara y de Nara encima del hombro.',
      },
      gep_4: {
        location: 'Arena Grand Masters • Túnel',
        text: 'Oye. ¿No estabas bromeando con lo de los bolsos?',
      },
      gep_5: {
        location: 'Arena Grand Masters • Túnel',
        text: '¡Órdenes de la capitana, Míster! Un trato es un trato. Mira a Sofia, ya te está pasando el suyo.',
      },
      gep_6: {
        location: 'Arena Grand Masters • Túnel',
        text: 'Lo prometiste antes del pitazo inicial, Míster. Le tomé el tiempo.',
      },
      gep_7: {
        location: 'Arena Grand Masters • Túnel',
        text: 'No dejes caer mis botines. Y Giovanna, ese pase atrás sobre la hora por fin llegó a tiempo.',
      },
      gep_8: {
        location: 'Arena Grand Masters • Túnel',
        text: '¡Ey! ¿Todos escucharon eso? ¡Mara me tiró un cumplido! ¡Nara, anótalo antes de que se arrepienta!',
      },
      gep_9: {
        location: 'Arena Grand Masters • Túnel',
        text: '¡Ya puse la fecha en la hoja, Gio!',
      },
      gep_10: {
        location: 'Estación del Distrito • Andén',
        text: 'Afuera, junto a los molinetes, vibra el teléfono de Giovanna. Lee la pantalla una vez, parpadea fuerte y se lo guarda rápido en el bolsillo del buzo.',
      },
      gep_11: {
        location: 'Estación del Distrito • Andén',
        text: '…Escribió papá. Dice que mamá vio todo el partido en la tablet de la cocina. Ni siquiera le sacó el sonido.',
      },
      gep_12: {
        location: 'Estación del Distrito • Andén',
        text: 'Parece que te ganaste tu lugar en la cancha, Capitana.',
      },
      gep_13: {
        location: 'Estación del Distrito • Andén',
        text: '¡Obvio! ¡Ahora apúrese, Míster, que cierran las puertas del tren y todavía lleva el bolso del trofeo!',
      },
    },
  },

  epilogue_nara_champion: {
    chapterLabel: 'EPÍLOGO • CAMPEONAS NACIONALES',
    title: 'La última página en blanco',
    unlockHint: 'Gana la final del Grand Masters con Nara',
    beats: {
      nep_1: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Las luces de la arena empiezan a bajar en la cancha principal. Adentro del vestuario, Nara sigue sentada en la banca sosteniendo su medalla de oro con las dos manos, como si temiera que se resbalara de la cinta.',
      },
      nep_2: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Míster… me dejaron de temblar las manos. Incluso cuando sonó la chicharra, no temblaron.',
      },
      nep_3: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Manejaste toda la cancha ahí afuera, Capitana. Nadie más vio esos carriles.',
      },
      nep_4: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Mío! Pasa el cuaderno, Capi. ¡La última hoja está vacía!',
      },
      nep_5: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Gio! Esperá, esa es mi lapicera buena, no apretés tanto—',
      },
      nep_6: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Giovanna garabatea "CAMPEONAS NACIONALES" con letras enormes y torcidas en la última página y luego pasa el cuaderno. Sofia firma prolija en una esquina, Nastya dibuja una pequeña ala negra y Mara cierra el bolígrafo con una media sonrisa.',
      },
      nep_7: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'No pierdas esa hoja, Nara. Primera buena capitana que tenemos.',
      },
      nep_8: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'La voz tranquila movió toda la tormenta. Bien jugado, Nara.',
      },
      nep_9: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'El autobús ya espera encendido afuera, Míster. Y sí, ya le pedí a la panadería de la librería que nos guarde una bandeja de flan.',
      },
      nep_10: {
        location: 'Arena Grand Masters • Túnel',
        text: '¿Míster? El lunes a la misma hora, ¿verdad? Solo toques suaves, para que nadie se oxide.',
      },
      nep_11: {
        location: 'Arena Grand Masters • Túnel',
        text: 'Tú eres la capitana. A las cuatro en punto.',
      },
    },
  },

  epilogue_sofia_champion: {
    chapterLabel: 'EPÍLOGO • CAMPEONAS NACIONALES',
    title: 'Cortado a medida',
    unlockHint: 'Gana la final del Grand Masters con Sofia',
    beats: {
      sep_1: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Diez minutos después de levantar la copa, el vestuario es un caos total: botellas vacías, confeti en el tacho de vendas y Sofia despegándose con calma la cinta negra de la muñeca en una sola tira recta.',
      },
      sep_2: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'El cordón de su silbato está torcido, Míster. Quédese quieto.',
      },
      sep_3: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¿Acabamos de ganar los Nacionales y me estás acomodando el cuello?',
      },
      sep_4: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Alguien tiene que salir presentable en la foto del equipo.',
      },
      sep_5: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Te dije que la cinta roja daba suerte, muñeca embrujada! ¡No se soltó ni una costura en toda la noche!',
      },
      sep_6: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Ese pase al segundo palo quedó medio centímetro abierto, Sofia.',
      },
      sep_7: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Y aun así la mandaste adentro, Mara. Se ve que la costura aguantó.',
      },
      sep_8: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Toma, Sofia, la cinta de tu medalla también estaba torcida! Ahora estamos a mano.',
      },
      sep_9: {
        location: 'Arena Grand Masters • Túnel',
        text: 'Sofia baja la vista al disco dorado que cae recto sobre su camiseta, saca del bolsillo un cuadrito de chocolate amargo envuelto en aluminio y me lo deja en la palma.',
      },
      sep_10: {
        location: 'Arena Grand Masters • Túnel',
        text: 'El autobús sale en nueve minutos, Míster. No me haga dejarlo en la vereda.',
      },
    },
  },

  epilogue_mara_champion: {
    chapterLabel: 'EPÍLOGO • CAMPEONAS NACIONALES',
    title: 'Cinco sillas en la mesa',
    unlockHint: 'Gana la final del Grand Masters con Mara',
    beats: {
      mep_1: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Los reporteros pidieron una foto en solitario de la camiseta #5 junto al túnel, pero Mara pasó de largo directo al vestuario. Ahora su medalla de oro descansa junto a cinco botellas rayadas sobre la banca.',
      },
      mep_2: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¿Te saltaste la cámara en solitario? Poco VIP de tu parte, Capitana.',
      },
      mep_3: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Les dije que las cinco o ninguna. Igual tengo las piernas muertas.',
      },
      mep_4: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Ay, mira quién se puso tímida ahora! ¡Sonríe para tu club de fans, Mara!',
      },
      mep_5: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Saca el codo de mis costillas antes de que te vuelque este balde de hielo en la cabeza, Giovanna.',
      },
      mep_6: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'La leona comparte el banquete. La séptima ala aprueba.',
      },
      mep_7: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Cero piscinazos, repliegues a fondo. Te ganaste el brazalete, Mara.',
      },
      mep_8: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Amelia trajo otra vez ese pastel barato con glaseado! ¡Vamos, Mara, te toca la primera porción!',
      },
      mep_9: {
        location: 'Arena Grand Masters • Túnel',
        text: 'Mara toma su bolso, se detiene en el umbral y me mira sin nada de guardia arriba.',
      },
      mep_10: {
        location: 'Arena Grand Masters • Túnel',
        text: '¿La próxima temporada, Míster? Sin cláusulas VIP. Solo cinco puestos, y vamos a defender esto.',
      },
    },
  },

  epilogue_nastya_champion: {
    chapterLabel: 'EPÍLOGO • CAMPEONAS NACIONALES',
    title: 'El gancho número uno',
    unlockHint: 'Gana la final del Grand Masters con Nastya',
    beats: {
      naep_1: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'El rugido de la cancha principal por fin baja hasta volverse un murmullo. Nastya se sienta sola en la punta de la banca, quitándose la cinta gastada de las muñecas y acomodando sus guantes de arquera prolijamente lado a lado.',
      },
      naep_2: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Saliste de tu línea toda la noche, Capitana. ¿Todavía quieres esconderte en el área?',
      },
      naep_3: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'El área es silenciosa. La cancha suena más fuerte. …El ruido está bien, cuando son ellas.',
      },
      naep_4: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Cuelga con cuidado su medalla de campeona en el gancho #2 junto a su toalla, dejando libre el gancho #1 sin decir una palabra.',
      },
      naep_5: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Ey, BlackWing7! ¡Amelia compró chocolate caliente y Mara está acaparando los malvaviscos! ¡Muévete!',
      },
      naep_6: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Le estoy sosteniendo el vaso para que no se derrame, idiota! Toma, Nastya, ponte la chaqueta.',
      },
      naep_7: {
        location: 'Arena Grand Masters • Vestuario',
        text: 'Vamos, Capitana. El autobús sale en cinco.',
      },
      naep_8: {
        location: 'Arena Grand Masters • Vestuario',
        text: '¡Te guardamos el asiento de la ventana, Nastya!',
      },
      naep_9: {
        location: 'Arena Grand Masters • Túnel',
        text: 'Antes de salir al pasillo, Nastya desenrosca la tapa de su termo, sirve un vasito de té tibio y me lo entrega.',
      },
      naep_10: {
        location: 'Arena Grand Masters • Túnel',
        text: 'La séptima ala descansa esta noche. El martes a la misma hora, Míster.',
      },
    },
  },

  // =========================================================================
  // GAME OVER / RUNNER-UP SCENES
  // =========================================================================
  gameover_gio_midseason: {
    chapterLabel: 'FINAL MALO • CORTE DE MITAD DE TEMPORADA',
    title: 'Zapatillas despegadas y puertas cerradas',
    unlockHint: 'Eliminación a mitad de temporada',
    beats: {
      gogm1: {
        location: 'Gimnasio Northstar • Cancha a oscuras',
        text: 'La directiva cierra la carpeta del presupuesto al mediodía. La mitad de las luces del gimnasio quedan apagadas mientras las chicas guardan sus bolsos en silencio.',
      },
      gogm2: {
        location: 'Gimnasio Northstar • Puerta',
        text: 'Cortaron los fondos, Míster. Sin apelaciones. Lo siento.',
      },
      gogm3: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Ja. Supongo que mis domingos volvieron a quedar libres, ¿no, Míster?',
      },
      gogm4: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Gio… no hables así. Si recién estábamos empezando…',
      },
      gogm5: {
        location: 'Gimnasio Northstar • Banca',
        text: '…Sí. Pensé que me bastaba con gambetear a todas y ya estaba.',
      },
      gogm6: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Es culpa mía, Gio. No las preparé a tiempo.',
      },
      gogm7: {
        location: 'Gimnasio Northstar • Pasillo',
        text: 'Cállese, Míster. Cuídese esa rodilla mala, ¿sí? Vamos, Nara. Salgamos de aquí antes de que rompa un cono.',
      },
    },
  },

  gameover_gio_late: {
    chapterLabel: 'FINAL AMARGO • A UN PASO',
    title: 'Cinta en el piso del túnel',
    unlockHint: 'Eliminación en la recta final o derrota en la final',
    beats: {
      gogl1: {
        location: 'Arena Nacional • Túnel',
        text: 'Los festejos del otro lado traspasan la pared de concreto. Giovanna sigue sentada en la banca metálica con las canilleras todavía bien apretadas.',
      },
      gogl2: {
        location: 'Arena Nacional • Túnel',
        text: '…Un paso más en ese último contragolpe y la metía, Míster.',
      },
      gogl3: {
        location: 'Arena Nacional • Túnel',
        text: 'Basta. Te dejaste la piel por las dos bandas toda la noche.',
      },
      gogl4: {
        location: 'Arena Nacional • Túnel',
        text: 'Llevaste a este equipo más lejos de lo que nadie creyó posible, Capitana.',
      },
      gogl5: {
        location: 'Arena Nacional • Túnel',
        text: 'No me dé el discurso de consuelo, Míster. Llevaba el brazalete, así que la derrota también es mía.',
      },
      gogl6: {
        location: 'Arena Nacional • Túnel',
        text: '…La próxima vez nadie me alcanza en ese último giro. Cuente con eso.',
      },
    },
  },

  gameover_nara_midseason: {
    chapterLabel: 'FINAL MALO • CORTE DE MITAD DE TEMPORADA',
    title: 'Cuaderno a medio llenar',
    unlockHint: 'Eliminación a mitad de temporada',
    beats: {
      gonm1: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Nara se sienta sola en el último escalón de las gradas, apretando su cuaderno espiralado contra el pecho mientras la notificación queda sobre mi escritorio.',
      },
      gonm2: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Míster… perdón. Si no me hubiera congelado cuando me presionaron, si hubiera cantado los cambios más fuerte—',
      },
      gonm3: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Cierra el cuaderno, Nara. Estás aplastando el lomo.',
      },
      gonm4: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Sí, deja de decir eso. No vas a cargar con la culpa de las cinco.',
      },
      gonm5: {
        location: 'Gimnasio Northstar • Gradas',
        text: 'Guarda los apuntes, Na. Nada de ese trabajo fue en vano.',
      },
      gonm6: {
        location: 'Gimnasio Northstar • Pasillo',
        text: '…Gracias, Míster. Por no gritarme nunca cuando perdía la pelota.',
      },
    },
  },

  gameover_nara_late: {
    chapterLabel: 'FINAL AMARGO • A UN PASO',
    title: 'La última página',
    unlockHint: 'Eliminación en la recta final o derrota en la final',
    beats: {
      gonl1: {
        location: 'Arena Nacional • Vestuario',
        text: 'Nadie revolea botines ni grita después del pitazo final. Solo respiraciones quietas y el sonido de velcros soltándose.',
      },
      gonl2: {
        location: 'Arena Nacional • Vestuario',
        text: 'Vi los espacios ahí afuera, Míster… solo que no pude sostener nuestro ritmo hasta el final.',
      },
      gonl3: {
        location: 'Arena Nacional • Vestuario',
        text: 'Cuatro cuerdas siguieron tocando. Nadie se bajó.',
      },
      gonl4: {
        location: 'Arena Nacional • Vestuario',
        text: 'Manejaste la cancha en el escenario más grande que pisamos nunca, Na. Levanta la cabeza.',
      },
      gonl5: {
        location: 'Arena Nacional • Vestuario',
        text: '…Todavía me da miedo perder, Míster. Pero ya no me da miedo jugar.',
      },
    },
  },

  gameover_sofia_midseason: {
    chapterLabel: 'FINAL MALO • CORTE DE MITAD DE TEMPORADA',
    title: 'Piso barrido, gimnasio cerrado',
    unlockHint: 'Eliminación a mitad de temporada',
    beats: {
      gosm1: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Incluso después de que Amelia cierra la oficina con llave, Sofia se queda atrás empujando el escobillón ancho por la línea de fondo norte.',
      },
      gosm2: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Déjalo, Sofia. La directiva cerró el gimnasio por el resto de la temporada.',
      },
      gosm3: {
        location: 'Gimnasio Northstar • Banda',
        text: 'Dejar polvo en el rincón es descuidado, Míster.',
      },
      gosm4: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Apoya la escoba contra la pared, mete la mano en el bolsillo del abrigo y deja un cuadrito de chocolate amargo al 70% sobre mi carpeta.',
      },
      gosm5: {
        location: 'Gimnasio Northstar • Banca',
        text: 'Se ve peor que nosotras. No cuelgue el silbato por esto, Míster.',
      },
    },
  },

  gameover_sofia_late: {
    chapterLabel: 'FINAL AMARGO • A UN PASO',
    title: 'Cintas rojas desatadas',
    unlockHint: 'Eliminación en la recta final o derrota en la final',
    beats: {
      gosl1: {
        location: 'Arena Nacional • Vestuario',
        text: 'Sofia está sentada con una venda enrollada en dos nudillos, mirando su reflejo en la puerta oscura del casillero.',
      },
      gosl2: {
        location: 'Arena Nacional • Vestuario',
        text: 'Mantuvimos la forma, Míster. Casi.',
      },
      gosl3: {
        location: 'Arena Nacional • Vestuario',
        text: 'El sastre midió dos veces. Igual faltó tela.',
      },
      gosl4: {
        location: 'Arena Nacional • Vestuario',
        text: '…Lo sé, Nastya. Igual duele más de lo que esperaba.',
      },
      gosl5: {
        location: 'Arena Nacional • Vestuario',
        text: 'La próxima temporada no voy a jugar solo para no romperme, Míster. Tenga el silbato listo.',
      },
    },
  },

  gameover_mara_midseason: {
    chapterLabel: 'FINAL MALO • CORTE DE MITAD DE TEMPORADA',
    title: 'Sedán encendido afuera',
    unlockHint: 'Eliminación a mitad de temporada',
    beats: {
      gomm1: {
        location: 'Gimnasio Northstar • Escalones de entrada',
        text: 'Unas luces esperan en la acera antes de que termine de apagarse el último silbato. Mara se cuelga su bolso de marca al hombro con la mandíbula apretada.',
      },
      gomm2: {
        location: 'Gimnasio Northstar • Escalones de entrada',
        text: 'Da igual. Todo este proyecto estaba condenado desde el primer día, Míster.',
      },
      gomm3: {
        location: 'Gimnasio Northstar • Puerta',
        text: 'La casa vacía espera de todos modos, Mara.',
      },
      gomm4: {
        location: 'Gimnasio Northstar • Escalones de entrada',
        text: '…Cállate, Nastya.',
      },
      gomm5: {
        location: 'Gimnasio Northstar • Escalones de entrada',
        text: 'Abre la puerta del auto, duda medio segundo mirando atrás hacia el gimnasio a oscuras y la cierra de un golpe sin decir más.',
      },
    },
  },

  gameover_mara_late: {
    chapterLabel: 'FINAL AMARGO • A UN PASO',
    title: 'Polvo de tiza en las rodillas',
    unlockHint: 'Eliminación en la recta final o derrota en la final',
    beats: {
      goml1: {
        location: 'Arena Nacional • Vestuario',
        text: 'Mara está sentada en el piso junto a su bolso raspado, con las rodillas quemadas por el parqué y sin molestarse en secarse los ojos.',
      },
      goml2: {
        location: 'Arena Nacional • Vestuario',
        text: 'Corrí hasta que se me acalambraron las pantorrillas, Míster… Pasé cuando Gio quedó libre. ¿Por qué no alcanzó?',
      },
      goml3: {
        location: 'Arena Nacional • Vestuario',
        text: 'Ey. No dejaste de pelear ni una sola pelota esta noche, Mara.',
      },
      goml4: {
        location: 'Arena Nacional • Vestuario',
        text: 'Te ganaste cada centímetro de esa camiseta, Mara. Nadie aquí duda de ti.',
      },
      goml5: {
        location: 'Arena Nacional • Vestuario',
        text: '…No desaparezca después de esta noche, Míster. Avíseme cuándo volvemos a la cancha.',
      },
    },
  },

  gameover_nastya_midseason: {
    chapterLabel: 'FINAL MALO • CORTE DE MITAD DE TEMPORADA',
    title: 'Dos guantes en la banca',
    unlockHint: 'Eliminación a mitad de temporada',
    beats: {
      gonam1: {
        location: 'Gimnasio Northstar • Vestuario',
        text: 'Las luces del gimnasio zumban sobre bancas vacías. Nastya está sentada junto a su casillero abierto, quitándose la cinta de los pulgares tira a tira, despacio.',
      },
      gonam2: {
        location: 'Gimnasio Northstar • Vestuario',
        text: 'Los guantes atajaron las flechas que alcanzaron, Míster. Igual no salió ningún trueno del área.',
      },
      gonam3: {
        location: 'Gimnasio Northstar • Vestuario',
        text: 'No cargues todo eso en tu área, BlackWing7. No salimos a taparlas delante de ti.',
      },
      gonam4: {
        location: 'Gimnasio Northstar • Vestuario',
        text: 'Ese corte es culpa mía, Nastya. Te dejé cargando cinco voces sola.',
      },
      gonam5: {
        location: 'Gimnasio Northstar • Vestuario',
        text: '…Deje vacío el primer gancho hasta el próximo invierno, Míster. La séptima ala todavía debe una deuda.',
      },
    },
  },

  gameover_nastya_late: {
    chapterLabel: 'FINAL AMARGO • A UN PASO',
    title: 'Arco vacío detrás de ella',
    unlockHint: 'Eliminación en la recta final o derrota en la final',
    beats: {
      gonal1: {
        location: 'Arena Nacional • Vestuario',
        text: 'La camiseta de Nastya está empapada de sudor y polvo de cancha de tanto gritar órdenes y volar por el área todo el segundo tiempo. Mira sus guantes sin parpadear.',
      },
      gonal2: {
        location: 'Arena Nacional • Vestuario',
        text: 'El trueno se me quebró en la garganta al sonar el silbato, Míster. Perdóneme.',
      },
      gonal3: {
        location: 'Arena Nacional • Vestuario',
        text: 'Cállate, Capi. Literalmente te dejaste la voz sosteniendo nuestra defensa. Nadie más tuvo las agallas.',
      },
      gonal4: {
        location: 'Arena Nacional • Vestuario',
        text: 'Las guiaste desde la línea de gol, Abramovic. La próxima vez terminamos el trabajo.',
      },
      gonal5: {
        location: 'Arena Nacional • Vestuario',
        text: '…Entendido, Míster. La próxima temporada prepararé néctar dorado fresco para la banca.',
      },
    },
  },
};
