import type { GameLanguage } from '../../GameSettingsContext';
import {
  localizeCampJa,
  localizeCourtConditionJa,
  localizeFacilityJa,
  localizeMatchLogMessageJa,
  localizeMatchPrepJa,
  localizeMoodLabelJa,
  localizePenaltyShootoutSummaryJa,
  localizePositionShortJa,
  localizeTacticJa,
  localizeTraitJa,
} from '../ja/gameData.ja';
import type {
  CourtConditionDefinition,
  CourtConditionId,
  FacilityDefinition,
  FacilityId,
  MatchPrepDefinition,
  MatchPrepId,
  PlayerTrait,
  PlayerTraitId,
  SquadCampDefinition,
  SquadCampId,
  TacticalStyle,
} from '../../types';

export function localizeTactic(
  tactic: TacticalStyle | string,
  language: GameLanguage
): string {
  if (language === 'ja') return localizeTacticJa(tactic);
  if (language !== 'es') return tactic;
  switch (tactic) {
    case 'Attacking':
      return 'Ofensivo';
    case 'Balanced':
      return 'Equilibrado';
    case 'Counter':
      return 'Contraataque';
    default:
      return tactic;
  }
}

export function localizePositionShort(
  pos: string,
  language: GameLanguage
): string {
  if (language === 'ja') return localizePositionShortJa(pos);
  if (language !== 'es') return pos;
  switch (pos) {
    case 'GK':
      return 'ARQ';
    case 'DEF':
      return 'DEF';
    case 'MID':
      return 'MED';
    case 'FWD':
      return 'DEL';
    default:
      return pos;
  }
}

export function localizeMoodLabel(
  label: string,
  language: GameLanguage
): string {
  if (language === 'ja') return localizeMoodLabelJa(label);
  if (language !== 'es') return label;
  const upper = label.toUpperCase();
  const map: Record<string, string> = {
    PEAK: 'TOPE',
    FRESH: 'FRESCA',
    STEADY: 'ESTABLE',
    TIRED: 'CANSADA',
    EXHAUSTED: 'AGOTADA',
    SLUMP: 'BAJÓN',
    INJURED: 'LESIONADA',
    HYPED: 'MOTIVADA',
    HAPPY: 'CONTENTA',
    NEUTRAL: 'NEUTRA',
    STRESSED: 'TENSA',
  };
  return map[upper] ?? label;
}

const FACILITY_ES: Record<
  FacilityId,
  { name: string; perkSummary: string; description: string }
> = {
  training_pitch_1: {
    name: 'Cancha principal del gimnasio',
    perkSummary: 'Cancha cubierta inicial',
    description:
      'Parqué gastado de barrio con líneas que chirrían para entrenar tiro, pique y defensa.',
  },
  tactical_analysis_suite: {
    name: 'Sala AV y pizarra táctica',
    perkSummary: '+15% Pase/Visión • +4% Sinergia',
    description:
      'Carro de TV, cámara y pizarra magnética de futsal para pulir triángulos de pase y presión.',
  },
  strength_gym: {
    name: 'Sala de físico y agilidad',
    perkSummary: '+15% Físico/Defensa • -15% Fatiga en partido',
    description:
      'Escaleras de coordinación, balones medicinales, bandas y vallas para velocidad sub-12.',
  },
  medical_rehab_center: {
    name: 'Enfermería, hielo y vendajes',
    perkSummary: '-25% Riesgo de bajón • +8 NRG descanso • -3 Desgaste',
    description:
      'Camillas, cinta de zinc, colchonetas y tinas frías para evitar golpes y bajones.',
  },
  youth_academy: {
    name: 'Puesto de difusión y volantes',
    perkSummary: '+25% Hinchas • +15% Taquilla',
    description:
      'Carteles, volantes por el barrio y clínicas de fin de semana que suman gente a la tribuna.',
  },
  training_pitch_2: {
    name: 'Jaula iluminada en la terraza',
    perkSummary: '+10% Picados y Ataque',
    description:
      'Cancha enrejada con cajas de 5v5 bien marcadas y reflectores para picados intensos.',
  },
  sports_science_lab: {
    name: 'Ala renovada de físico y técnica',
    perkSummary: '+10% Mejoras en práctica • +6% Todas las zonas',
    description:
      'Anexo renovado con conos de reacción, hidratación y carriles cronometrados.',
  },
  championship_war_room: {
    name: 'Sala de análisis y Nacionales',
    perkSummary: '+7% Ataque y Defensa en partido',
    description:
      'Sala exclusiva con informes rivales, corchos tácticos y videos para la recta final.',
  },
};

export function localizeFacility(
  fac: FacilityDefinition,
  language: GameLanguage
): { name: string; perkSummary: string; description: string } {
  if (language === 'ja') return localizeFacilityJa(fac);
  if (language !== 'es') {
    return {
      name: fac.name,
      perkSummary: fac.perkSummary,
      description: fac.description,
    };
  }
  return FACILITY_ES[fac.id] ?? {
    name: fac.name,
    perkSummary: fac.perkSummary,
    description: fac.description,
  };
}

const CAMP_ES: Record<
  SquadCampId,
  { title: string; subtitle: string; description: string; targetSummary: string }
> = {
  camp_attack: {
    title: 'Ataque y definición',
    subtitle: '🚀 DEL 1.4x • 👍 MED 1.1x • 🔹 DEF/ARQ 0.6x',
    description:
      'Definición 1v1 a ritmo alto y puertas de velocidad. Las delanteras suben Tiro y Ritmo; defensa y arco hacen transiciones suaves.',
    targetSummary: 'DEL/MED Tiro y Ritmo (+2 Confianza Cap.)',
  },
  camp_defense: {
    title: 'Bloque defensivo y presión',
    subtitle: '🚀 DEF/ARQ 1.4x • 👍 MED 1.05x • 🔹 DEL 0.6x',
    description:
      'Trampas zonales compactas de 2 defensoras, cobertura física y orden en el área. Defensa y arco crecen fuerte.',
    targetSummary: 'DEF/ARQ Defensa y Físico (+2 Pasión Cap.)',
  },
  camp_possession_gk: {
    title: 'Creación y clínica de arco',
    subtitle: '🚀 MED/ARQ 1.4x • 👍 DEL/DEF 0.95x',
    description:
      'Triángulos a un toque que suben Técnica para abastecer al ataque, más reflejos bajo los tres palos.',
    targetSummary: 'Técnica de pase (salida) y ARQ Reflejos (+2 Carisma Cap.)',
  },
  camp_scrimmage: {
    title: 'Picado 5v5 a fondo',
    subtitle: '⚖️ Todos 1.1x + Forma y Aura Cap.',
    description:
      'Picado interno de máxima intensidad. Cada puesto entrena su especialidad más Forma y liderazgo completo.',
    targetSummary: 'Todos los puestos + Forma +2 y +2 Aura Cap.',
  },
  camp_recovery: {
    title: 'Sesión de recuperación',
    subtitle: '+21 Energía • Piernas frescas • 0% Riesgo',
    description:
      'Crioterapia, masajes y video liviano. Recupera piernas, activa Impulso Fresco el domingo y limpia el agotamiento.',
    targetSummary: '+21 Energía, -16 Estrés, +5 Forma e Impulso',
  },
};

export function localizeCamp(
  camp: SquadCampDefinition,
  language: GameLanguage
): { title: string; subtitle: string; description: string; targetSummary: string } {
  if (language === 'ja') return localizeCampJa(camp);
  if (language !== 'es') {
    return {
      title: camp.title,
      subtitle: camp.subtitle,
      description: camp.description,
      targetSummary: camp.targetSummary,
    };
  }
  return CAMP_ES[camp.id] ?? {
    title: camp.title,
    subtitle: camp.subtitle,
    description: camp.description,
    targetSummary: camp.targetSummary,
  };
}

const MATCH_PREP_ES: Record<
  Exclude<MatchPrepId, 'none'>,
  { title: string; summary: string }
> = {
  video_brief: {
    title: 'Análisis de video rival',
    summary: '+8% Todas las zonas • Anula rasgo rival',
  },
  cryo_gel: {
    title: 'Baño de hielo y fisio',
    summary: '+10 RES inicial • -65% Fatiga • Evita desgaste',
  },
  media_hype: {
    title: 'Prensa y movida previa',
    summary: '+35% Taquilla • +150% Hinchas • +3 Moral',
  },
};

export function localizeMatchPrep(
  prep: MatchPrepDefinition,
  language: GameLanguage
): { title: string; summary: string } {
  if (language === 'ja') return localizeMatchPrepJa(prep);
  if (language !== 'es') {
    return { title: prep.title, summary: prep.summary };
  }
  return MATCH_PREP_ES[prep.id] ?? { title: prep.title, summary: prep.summary };
}

const TRAIT_ES: Record<PlayerTraitId, { name: string; summary: string }> = {
  clinical_finisher: {
    name: 'Definición letal',
    summary: '+6% Ataque en área rival (42+ TIR)',
  },
  deep_playmaker: {
    name: 'Dueña del ritmo',
    summary: '+6% Control de medio (42+ PAS)',
  },
  brick_wall: {
    name: 'Muralla',
    summary: '+6% Línea defensiva (42+ DEF)',
  },
  turbo_engine: {
    name: 'Motor turbo',
    summary: '+5% Ritmo y -15% Fatiga (42+ RIT, 38+ FIS)',
  },
  sweeper_keeper: {
    name: 'Arquera líbero',
    summary: '+8% Atajadas y penales (42+ REF, 40+ POS)',
  },
  clutch_leader: {
    name: 'Líder decisiva',
    summary: '+4% Todas las zonas y +12% Penales (105+ Aura)',
  },
};

export function localizeTrait(
  trait: PlayerTrait,
  language: GameLanguage
): { name: string; summary: string } {
  if (language === 'ja') return localizeTraitJa(trait);
  if (language !== 'es') {
    return { name: trait.name, summary: trait.summary };
  }
  return TRAIT_ES[trait.id] ?? { name: trait.name, summary: trait.summary };
}

const COURT_CONDITION_ES: Record<
  CourtConditionId,
  { name: string; effectSummary: string; description: string }
> = {
  standard_hardwood: {
    name: 'Parqué reglamentario',
    effectSummary: 'Cancha equilibrada',
    description:
      'Parqué limpio con agarre parejo y pique uniforme en toda la cancha.',
  },
  slick_hardwood: {
    name: 'Parqué recién encerado',
    effectSummary: 'Pases y piques rápidos, más desgaste',
    description:
      'El brillo nuevo acelera triángulos y contragolpes, aunque cansa un poco más las piernas.',
  },
  tight_cage: {
    name: 'Jaula angosta',
    effectSummary: 'Cierra bandas y premia el pase central',
    description:
      'Líneas laterales más estrechas que cierran las bandas y favorecen defensas compactas.',
  },
  high_humidity: {
    name: 'Gimnasio húmedo',
    effectSummary: 'El aire pesado drena energía; piernas frescas brillan al final',
    description:
      'Aire pesado bajo techo que cansa rápido. Quien llega fresca domina el cierre.',
  },
  tv_spotlight: {
    name: 'Noche de copa televisada',
    effectSummary: 'Impulsa el juego ofensivo y llena la tribuna',
    description:
      'Cámaras y gradas llenas animan los ataques valientes y suman taquilla.',
  },
  echoing_acoustics: {
    name: 'Gimnasio de ladrillo',
    effectSummary: 'Potencia órdenes de arco y Fixo',
    description:
      'Acústica clara que multiplica las indicaciones de la arquera y la defensa.',
  },
};

export function localizeCourtCondition(
  cond: CourtConditionDefinition,
  language: GameLanguage
): { name: string; effectSummary: string; description: string } {
  if (language === 'ja') return localizeCourtConditionJa(cond);
  if (language !== 'es') {
    return {
      name: cond.name,
      effectSummary: cond.effectSummary,
      description: cond.description,
    };
  }
  return COURT_CONDITION_ES[cond.id] ?? {
    name: cond.name,
    effectSummary: cond.effectSummary,
    description: cond.description,
  };
}

export function localizePenaltyShootoutSummary(
  summary: string,
  language: GameLanguage
): string {
  if (language === 'ja') return localizePenaltyShootoutSummaryJa(summary);
  if (language !== 'es' || !summary) return summary;

  let m = summary.match(
    /^Penalties won (\d+)-(\d+)! (.+?) pulled off a decisive stop and (.+?) buried the winner\.$/
  );
  if (m) {
    const keeper = m[3] === 'the keeper' ? 'la arquera' : m[3];
    const hero = m[4] === 'The captain' ? 'La capitana' : m[4];
    return `¡Penales ganados ${m[1]}-${m[2]}! ${keeper} metió una atajada decisiva y ${hero} clavó el penal ganador.`;
  }

  m = summary.match(
    /^Heartbreak on penalties \((\d+)-(\d+)\) — (ruthless spot-kicks|narrow margins) denied (.+?)\.$/
  );
  if (m) {
    const reason =
      m[3] === 'ruthless spot-kicks'
        ? 'la precisión rival desde los doce pasos'
        : 'un margen mínimo';
    const keeper = m[4] === 'the keeper' ? 'la arquera' : m[4];
    return `Dura derrota por penales (${m[1]}-${m[2]}): ${reason} le negó el triunfo a ${keeper}.`;
  }

  return summary;
}

export function localizeMatchLogMessage(
  msg: string,
  language: GameLanguage
): string {
  if (language === 'ja') return localizeMatchLogMessageJa(msg);
  if (language !== 'es' || !msg) return msg;

  let m: RegExpMatchArray | null;

  m = msg.match(/^(\d{1,2})' - Kickoff! (.+?) \(([^)]+)\) vs (.+?) \(Scaled ~(\d+) OVR\)\.$/);
  if (m) {
    return `${m[1]}' - ¡Saque inicial! ${m[2]} (${m[3]}) vs ${m[4]} (Nivel ~${m[5]} MED).`;
  }

  if (msg.includes('[BOSS PERK ALERT]')) {
    return msg.replace('[BOSS PERK ALERT]', '[ALERTA RIVAL]');
  }

  m = msg.match(
    /^(\d{1,2})' - ⚡ FRESH BOUNCE: (?:Rested legs fly out of the tunnel|Rested squad speed boost active) \(([^)]+)\)!$/
  );
  if (m) {
    return `${m[1]}' - ⚡ IMPULSO FRESCO: ¡Piernas descansadas aceleran desde el arranque (+4% Ritmo, +2% ATQ/DEF)!`;
  }

  m = msg.match(/^(\d{1,2})' - 🎯 DILEMMA EDGE: (.+?) kicks in!$/);
  if (m) {
    return `${m[1]}' - 🎯 VENTAJA DE CHARLA: ¡Se activa ${m[2]}!`;
  }

  m = msg.match(
    /^(\d{1,2})' - \[TACTICAL ALARM\] No natural Goalkeeper in the GK slot! Defensive rating tanked to (\d+)\/100\.$/
  );
  if (m) {
    return `${m[1]}' - [ALARMA TÁCTICA] ¡Sin arquera natural en el arco! La defensa cayó a ${m[2]}/100.`;
  }

  m = msg.match(/^(\d{1,2})' - Midfield edge won by (.+?) \((\d+) vs (\d+)\)\.$/);
  if (m) {
    return `${m[1]}' - Ventaja en el medio ganada por ${m[2]} (${m[3]} vs ${m[4]}).`;
  }

  m = msg.match(/^(\d{1,2})' - Tight midfield press forces (.+?) deep \((\d+) vs (\d+)\)\.$/);
  if (m) {
    return `${m[1]}' - La presión rival empuja atrás a ${m[2]} (${m[3]} vs ${m[4]}).`;
  }

  m = msg.match(
    /^(\d{1,2})' - Midfield battle won! (.+?) dictates the tempo with crisp one-touch distribution \((\d+) vs (\d+)\)\.$/
  );
  if (m) {
    return `${m[1]}' - ¡Duelo ganado en el medio! ${m[2]} marca el ritmo a un toque (${m[3]} vs ${m[4]}).`;
  }

  m = msg.match(
    /^(\d{1,2})' - Midfield overrun! The opposition press forces (.+?) into hurried clearances \((\d+) vs (\d+)\)\.$/
  );
  if (m) {
    return `${m[1]}' - ¡Medio superado! La presión rival fuerza despejes apurados de ${m[2]} (${m[3]} vs ${m[4]}).`;
  }

  m = msg.match(/^(\d{1,2})' - Sharp combination frees (.+?) in the final third\.$/);
  if (m) {
    return `${m[1]}' - Buena pared deja libre a ${m[2]} en el último tercio.`;
  }

  m = msg.match(/^(\d{1,2})' - (.+?) tests the edge of the box under heavy marking\.$/);
  if (m) {
    return `${m[1]}' - ${m[2]} prueba desde el borde del área bajo marca cerrada.`;
  }

  m = msg.match(/^(\d{1,2})' - Shot by (.+?) parried wide after a sharp combination\.$/);
  if (m) {
    return `${m[1]}' - Remate de ${m[2]} desviado afuera tras una buena combinación.`;
  }

  m = msg.match(
    /^(\d{1,2})' - ⚽ GOAL! (.+?) finishes a clinical move! \((\d+-\d+)\)$/
  );
  if (m) {
    return `${m[1]}' - ⚽ ¡GOL! ¡${m[2]} define una jugada limpia! (${m[3]})`;
  }

  m = msg.match(/^(\d{1,2})' - ⚽ GOAL! (.+?) strikes in the second half!$/);
  if (m) {
    return `${m[1]}' - ⚽ ¡GOL! ¡${m[2]} convierte en el segundo tiempo!`;
  }

  m = msg.match(
    /^(\d{1,2})' - GOAL! (.+?) slips a clinical through-ball into space and (.+?) fires a low strike past the keeper! \((\d+-\d+)\)$/
  );
  if (m) {
    return `${m[1]}' - ¡GOL! ¡${m[2]} filtra un pase al hueco y ${m[3]} la cruza abajo! (${m[4]})`;
  }

  m = msg.match(
    /^(\d{1,2})' - GOAL! Blistering counter-attack finished emphatically by (.+?) into the top corner! \((\d+-\d+)\)$/
  );
  if (m) {
    return `${m[1]}' - ¡GOL! ¡Contragolpe letal que ${m[2]} clava al ángulo! (${m[3]})`;
  }

  m = msg.match(/^(\d{1,2})' - 🚨 OPP GOAL! (.+?) finds a gap and scores!$/);
  if (m) {
    return `${m[1]}' - 🚨 ¡GOL RIVAL! ¡${m[2]} encuentra un hueco y convierte!`;
  }

  m = msg.match(/^(\d{1,2})' - 🚨 OPP GOAL! (.+?) pulls one back on the break!$/);
  if (m) {
    return `${m[1]}' - 🚨 ¡GOL RIVAL! ¡${m[2]} descuenta de contragolpe!`;
  }

  m = msg.match(
    /^(\d{1,2})' - Opposition Goal! Their pivot breaks through the defensive line and beats (.+?)\. \((\d+-\d+)\)$/
  );
  if (m) {
    const gk = m[2] === 'the unguarded net' ? 'el arco vacío' : m[2];
    return `${m[1]}' - ¡Gol rival! Su pívot rompe la línea y supera a ${gk}. (${m[3]})`;
  }

  m = msg.match(
    /^(\d{1,2})' - Brilliant through-ball by (.+?), but (.+?)'s powerful angled drive is parried wide by the keeper!$/
  );
  if (m) {
    return `${m[1]}' - Gran pase filtrado de ${m[2]}, pero la arquera desvía el bombazo cruzado de ${m[3]}.`;
  }

  m = msg.match(/^(\d{1,2})' - 🧤 (.+?) & (.+?) slam the door on a counterattack!$/);
  if (m) {
    const gk = m[3] === 'Keeper' ? 'la arquera' : m[3];
    return `${m[1]}' - 🧤 ¡${m[2]} y ${gk} cierran la puerta a una contra!`;
  }

  m = msg.match(/^(\d{1,2})' - (.+?) scrambles back as (.+?) palms away a low strike\.$/);
  if (m) {
    const gk = m[3] === 'Keeper' ? 'la arquera' : m[3];
    return `${m[1]}' - ${m[2]} vuelve a tiempo mientras ${gk} manotea un tiro bajo.`;
  }

  m = msg.match(
    /^(\d{1,2})' - Rock-solid defending! (.+?) times a crucial block, backed up by elite reflex saves from (.+?) \(Def\/GK Check (\d+) vs (\d+)\)\.$/
  );
  if (m) {
    const gk = m[3] === 'the keeper' ? 'la arquera' : m[3];
    return `${m[1]}' - ¡Defensa firme! ${m[2]} cruza justo a tiempo junto a grandes reflejos de ${gk} (Def/ARQ ${m[4]} vs ${m[5]}).`;
  }

  m = msg.match(
    /^(\d{1,2})' - High-intensity counter-press! (.+?)'s pace \((\d+)\) pins the opponent's defenders deep in their own half\.$/
  );
  if (m) {
    return `${m[1]}' - ¡Presión tras pérdida! El ritmo de ${m[2]} (${m[3]}) encierra a su defensa en campo propio.`;
  }

  m = msg.match(
    /^(\d{1,2})' - Heavy legs showing in transition as the opponent exploits space on the flanks\.$/
  );
  if (m) {
    return `${m[1]}' - Se sienten las piernas pesadas en la transición y el rival aprovecha espacios por las bandas.`;
  }

  m = msg.match(
    /^(\d{1,2})' - Late setback! The opponent capitalizes on defensive disorganization to add another goal\. \((\d+-\d+)\)$/
  );
  if (m) {
    return `${m[1]}' - ¡Golpe al final! El rival aprovecha un desajuste defensivo y marca otro gol. (${m[2]})`;
  }

  m = msg.match(
    /^(\d{1,2})' - Nerve-wracking final minutes as (.+?) claims a dangerous high ball under heavy pressure!$/
  );
  if (m) {
    const who = m[2] === 'the defense' ? 'la defensa' : m[2];
    return `${m[1]}' - ¡Minutos finales tensos! ${who} controla una pelota aérea peligrosa bajo presión.`;
  }

  if (msg.startsWith("46' - [HALFTIME ADJUSTMENT]")) {
    return msg
      .replace("46' - [HALFTIME ADJUSTMENT] Switched to", "46' - [AJUSTE EN EL DESCANSO] Cambio a")
      .replace('CAPTAIN RALLY', 'ARENGA DE CAPITANA')
      .replace('All Zones', 'Todas las zonas')
      .replace('Squad Energy', 'Energía');
  }

  m = msg.match(/^54' - (.+?) threads crisp second-half passes through the press\.$/);
  if (m) {
    return `54' - ${m[1]} filtra pases limpios superando la presión en el segundo tiempo.`;
  }

  m = msg.match(/^54' - (.+?) battles for midfield space as tempo rises\.$/);
  if (m) {
    return `54' - ${m[1]} pelea cada metro en el medio mientras sube el ritmo.`;
  }

  m = msg.match(/^63' - (.+?) breaks into the channel, forcing a fingertip save\.$/);
  if (m) {
    return `63' - ${m[1]} rompe por el carril y exige una atajada con la punta de los dedos.`;
  }

  m = msg.match(
    /^78' - Halftime tweak pays off! Your 5-a-side unit outscores (.+?) (\d+-\d+) in the second half\.$/
  );
  if (m) {
    return `78' - ¡El ajuste del descanso rinde frutos! Tu equipo supera ${m[2]} a ${m[1]} en el segundo tiempo.`;
  }

  m = msg.match(
    /^81' - Tough second half as the opposition adapts and nets (\d+) goal\(s\) after the break\.$/
  );
  if (m) {
    return `81' - Segundo tiempo difícil: el rival se acomoda y marca ${m[1]} gol(es) tras el descanso.`;
  }

  m = msg.match(/^76' - Tight, tactical second half \((\d+-\d+)\) down to the wire\.$/);
  if (m) {
    return `76' - Segundo tiempo cerrado y táctico (${m[1]}) hasta el final.`;
  }

  m = msg.match(/^84' - 🧤 (.+?) stands tall under late pressure!$/);
  if (m) {
    return `84' - 🧤 ¡${m[1]} aguanta firme bajo la presión final!`;
  }

  m = msg.match(/^84' - (.+?) & (.+?) absorb a frantic late surge\.$/);
  if (m) {
    const gk = m[2] === 'Keeper' ? 'la arquera' : m[2];
    return `84' - ${m[1]} y ${gk} resisten el empuje frenético del final.`;
  }

  if (msg.startsWith("90' - FULL TIME")) {
    return msg
      .replace("90' - FULL TIME", "90' - FINAL")
      .replace('[WIN]', '[VICTORIA]')
      .replace('[DRAW]', '[EMPATE]')
      .replace('[LOSS]', '[DERROTA]')
      .replace('[SHOOTOUT WIN]', '[VICTORIA EN PENALES]')
      .replace('[SHOOTOUT LOSS]', '[DERROTA EN PENALES]')
      .replace('Match Rating:', 'Nota:')
      .replace('Live Form Roll', 'Forma en vivo')
      .replace('Gate & Prize:', 'Taquilla y premio:')
      .replace('Supporters!', '¡Hinchas!');
  }

  return localizePenaltyShootoutSummary(msg, language);
}
