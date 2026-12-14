import type { StorySceneOverlay } from '../index';

/**
 * Spanish overlay for OPENING_PROLOGUE_SCENE (`story_opening_prologue`).
 * Follows GEMINI.md narrative rules: Míster, first names, punchy 12yo cadence, minimal em-dashes.
 */
export const PROLOGUE_STORY_ES: StorySceneOverlay = {
  chapterLabel: 'PRÓLOGO',
  title: 'Zapatillas gastadas y primer silbato',
  unlockHint: 'Inicio de temporada • Antes de elegir capitana',
  beats: {
    op_1: {
      location: 'Gimnasio • Entrada',
      text: 'Después de cómo terminó todo en las divisiones de arriba, vengo cubriendo turnos de comida rápida para pagar el alquiler. Cuando llegó un mensaje de emergencia buscando técnico para un sub-12 femenino a las cuatro, miré la boleta de la luz sobre la mesa y dije que sí. El orgullo no paga las cuentas.',
    },
    op_2: {
      location: 'Gimnasio • Puerta',
      text: '¿Usted es el nuevo Míster? Menos mal que vino. Tome un café antes de que se enfríe.',
    },
    op_2b: {
      location: 'Gimnasio • Puerta',
      text: 'Bueno, la vida no puede ser tan mala con una asistente linda.',
    },
    op_2c: {
      location: 'Gimnasio • Puerta',
      text: 'La vieja comisión dejó de atender el teléfono el mes pasado, el portero se fue antes y nadie dirige una práctica en serio desde entonces. Antes de entrar a la cancha, la planilla de la liga todavía necesita el nombre del club.',
    },
    op_3_name: {
      location: 'Gimnasio • Puerta',
      text: 'Amelia me acerca una planilla de inscripción gastada con la línea del club en blanco arriba.',
      inputPrompt: {
        label: 'NOMBRAR AL EQUIPO',
        placeholder: 'Northstar Futsal 5',
        presets: ['Northstar Futsal 5', 'Northstar FC', 'Valkyrie 5'],
      },
    },
    op_4: {
      location: 'Gimnasio • Cancha principal',
      text: 'Adentro, cinco chicas deambulan sobre madera polvorienta con camisetas distintas, sin conos y con pelotas medio desinfladas. A los diez segundos, la 9 frena una pelota suelta de taco, se la pica por encima a su compañera y la empuja al arco vacío.',
    },
    op_11: {
      location: 'Gimnasio • Entrada en calor',
      text: 'Muy lenta otra vez, Mara. Avísame cuando alguien en esta cancha intente jugar en serio.',
    },
    op_12: {
      location: 'Gimnasio • Entrada en calor',
      text: 'Haz eso otra vez y te parto la espinilla en dos.',
    },
    op_13: {
      location: 'Gimnasio • Entrada en calor',
      text: 'Uy, qué miedo. ¡Primero alcánzame, tortuga!',
    },
    op_14: {
      location: 'Gimnasio • Banco de suplentes',
      text: '¡Ah, M-Míster! Perdón, nadie nos avisó a qué hora empezaba, me estaba atando los—',
    },
    op_15: {
      location: 'Gimnasio • Círculo central',
      text: 'La práctica empezaba a las cuatro. Son las 4:03, Míster.',
    },
    op_16: {
      location: 'Gimnasio • Área',
      text: 'Dos sombras en la entrada y cero cerrojos delante de mí, Míster. ¿Vino a cerrar esta puerta o a verla pudrirse?',
    },
    op_17: {
      location: 'Gimnasio • Centro de la cancha',
      text: 'En el área, Nastya termina de vendarse los guantes junto a un viejo perchero con el número 1 borroneado. Cinco chicas tirando cada una para su lado a cinco días del debut del domingo.',
    },
    op_18: {
      location: 'Gimnasio • Mesa de control',
      text: 'Talento no falta, Míster. Lo difícil es que tiren todas para el mismo lado. Aquí tiene los informes. Ahora dígame: ¿quién lleva el brazalete de capitana primero?',
    },
  },
};
