import { normalizePosition } from '../../simulationEngine';
import type { FormationType, OpponentZoneRatings, Player, PlayerTraitId } from '../../types';
import {
  assignPlayersToAnchors,
  classifyLogKind,
  getFormationAnchors,
  normalizeFutsalFormation,
  parseMatchMinute,
  type ScheduledLogEvent,
  type SlotAnchor,
} from './pitchTypes';

export const TRAIT_VISUAL_META: Record<
  PlayerTraitId,
  { icon: string; label: string; color: string }
> = {
  clinical_finisher: { icon: '⚡', label: 'Clinical Finisher', color: '#fde047' },
  deep_playmaker: { icon: '🎯', label: 'Tempo Maestro', color: '#38bdf8' },
  brick_wall: { icon: '🧱', label: 'Brick Wall', color: '#f59e0b' },
  turbo_engine: { icon: '💨', label: 'Turbo Engine', color: '#4ade80' },
  sweeper_keeper: { icon: '🧤', label: 'Sweeper Keeper', color: '#a78bfa' },
  clutch_leader: { icon: '👑', label: 'Clutch Leader', color: '#fbbf24' },
};

export interface PitchPersonalityProfile {
  /** Subtle carry / 1v1 take-on nudge in evaluateBestDribbleOption (-10..+12) */
  dribbleBias: number;
  /** Subtle shot range & shot threshold nudge in evaluateShotZone / Branch 3 (-8..+10) */
  shotAggression: number;
  /** Box extra-pass willingness (-1..+1): negative = shoots borderline chances herself; positive = squares eagerly */
  extraPassWillingness: number;
  /** Press composure shift under tight press (<=38px) in seconds (-0.05..+0.06): negative = hesitates, positive = faster */
  pressComposureDelta: number;
  /** Forward/line-breaking pass score nudge in scorePassCandidate (-10..+15) */
  progressivePassBias: number;
  /** Own-half clearance & GK back-pass cautiousness (-6..+14) */
  clearanceCautiousness: number;
  /** Optional bonded teammate playerId for subtle open-lane pass preference */
  partnerPlayerId?: string;
  /** Open-lane pass score bonus for partnerPlayerId (0..12) */
  partnerAffinityBonus: number;
  /** Optional rival teammate playerId avoided in passing/box combos until reconciled */
  rivalPlayerId?: string;
  /** Pass-scoring penalty applied when targeting `rivalPlayerId` (0..150) */
  rivalPassPenalty: number;
  /** Defensive tracking commitment (0..1): 1 = full tracking; lower = reluctant slow jog back */
  defensiveWorkrate: number;
  /** Off-ball attacking camping bias (0..1): 0 = normal rotation/build-up; higher = lingers high */
  attackCampBias: number;
}

export const NEUTRAL_PITCH_PERSONALITY: PitchPersonalityProfile = {
  dribbleBias: 0,
  shotAggression: 0,
  extraPassWillingness: 0,
  pressComposureDelta: 0,
  progressivePassBias: 0,
  clearanceCautiousness: 0,
  partnerAffinityBonus: 0,
  rivalPassPenalty: 0,
  defensiveWorkrate: 1,
  attackCampBias: 0,
};

/**
 * Resolves a player's on-court decision personality from her identity, trained attributes,
 * completed story chapters (`seenStorySceneIds`), and campaign `week`.
 * Early habits (including Gio & Mara camping high / refusing to track back) soften smoothly
 * as the season progresses & stats grow, and fully resolve upon Chapter 3 breakthroughs.
 */
export function resolvePlayerPitchPersonality(
  player: Player | undefined,
  seenStorySceneIds: string[] = [],
  week = 1
): PitchPersonalityProfile {
  if (!player) return NEUTRAL_PITCH_PERSONALITY;
  const seen = new Set(seenStorySceneIds);
  const attrs = player.attributes;
  const isGk = 'reflexes' in attrs;
  const passing = isGk ? (attrs.handling + attrs.aerial) * 0.5 : attrs.passing;
  const defending = isGk ? attrs.positioning : attrs.defending;
  const physical = isGk ? attrs.aerial : attrs.physical;
  const statMaturity = (val: number) => Math.max(0, Math.min(1, (val - 32) / 34));
  const passMat = statMaturity(passing);
  const defPassMat = statMaturity((passing + defending) * 0.5);
  const weekGrowth = Math.max(0, Math.min(1, (week - 1) / 8));
  const workrateGrowth = Math.max(
    weekGrowth,
    statMaturity((defending + physical + passing) / 3)
  );

  if (player.id === 'player_01') {
    // Giovanna Soares (#9 FWD): frequent 1v1 dribbler, avoids Mara early, jogs back reluctantly -> two-way leader after Ch. 3
    if (seen.has('story_gio_ch3_turning_point')) {
      return {
        dribbleBias: 18,
        shotAggression: 4,
        extraPassWillingness: 0.25,
        pressComposureDelta: 0.02,
        progressivePassBias: 7,
        clearanceCautiousness: 0,
        partnerPlayerId: 'player_02',
        partnerAffinityBonus: 12,
        rivalPassPenalty: 0,
        defensiveWorkrate: 1,
        attackCampBias: 0,
      };
    }
    return {
      dribbleBias: 24,
      shotAggression: 4,
      extraPassWillingness: Number((-0.35 * (1 - passMat * 0.65)).toFixed(3)),
      pressComposureDelta: 0,
      progressivePassBias: 0,
      clearanceCautiousness: -4,
      partnerPlayerId: 'player_02',
      partnerAffinityBonus: 12,
      rivalPlayerId: 'player_04',
      rivalPassPenalty: Number((135 * (1 - workrateGrowth * 0.55)).toFixed(1)),
      defensiveWorkrate: Number((0.28 + 0.72 * workrateGrowth).toFixed(3)),
      attackCampBias: Number((0.55 * (1 - workrateGrowth)).toFixed(3)),
    };
  }

  if (player.id === 'player_04') {
    // Mara Laurent (#5 FWD): pace-driving space hunter & clinical shooter, avoids Gio early, jogs back reluctantly -> team striker after Ch. 3
    if (seen.has('story_mara_ch3_lindqvist')) {
      return {
        dribbleBias: 12,
        shotAggression: 12,
        extraPassWillingness: 0.3,
        pressComposureDelta: 0.03,
        progressivePassBias: 6,
        clearanceCautiousness: 0,
        partnerAffinityBonus: 0,
        rivalPassPenalty: 0,
        defensiveWorkrate: 1,
        attackCampBias: 0,
      };
    }
    return {
      dribbleBias: 14,
      shotAggression: 12,
      extraPassWillingness: Number((-0.45 * (1 - passMat * 0.65)).toFixed(3)),
      pressComposureDelta: 0,
      progressivePassBias: Number((-3 * (1 - passMat * 0.65)).toFixed(2)),
      clearanceCautiousness: -3,
      partnerAffinityBonus: 0,
      rivalPlayerId: 'player_01',
      rivalPassPenalty: Number((150 * (1 - workrateGrowth * 0.55)).toFixed(1)),
      defensiveWorkrate: Number((0.22 + 0.78 * workrateGrowth).toFixed(3)),
      attackCampBias: Number((0.62 * (1 - workrateGrowth)).toFixed(3)),
    };
  }

  if (player.id === 'player_02') {
    // Nara Giannini (#10 MID): elite vision, tight-press hesitation -> calm 1-touch maestro after Ch. 3
    if (seen.has('story_nara_pivot')) {
      return {
        dribbleBias: 0,
        shotAggression: -2,
        extraPassWillingness: 0.35,
        pressComposureDelta: 0.04,
        progressivePassBias: 14,
        clearanceCautiousness: 0,
        partnerPlayerId: 'player_01',
        partnerAffinityBonus: 10,
        rivalPassPenalty: 0,
        defensiveWorkrate: 1,
        attackCampBias: 0,
      };
    }
    return {
      dribbleBias: Number((-8 * (1 - passMat * 0.5)).toFixed(2)),
      shotAggression: -6,
      extraPassWillingness: 0.25,
      pressComposureDelta: Number((-0.045 * (1 - passMat * 0.65)).toFixed(4)),
      progressivePassBias: 10,
      clearanceCautiousness: 4,
      partnerPlayerId: 'player_01',
      partnerAffinityBonus: 10,
      rivalPassPenalty: 0,
      defensiveWorkrate: 1,
      attackCampBias: 0,
    };
  }

  if (player.id === 'player_03') {
    // Sofia Varga (#4 DEF): rigid safety-first -> Ch. 2 "playing not to break" dip -> tailored progressive Fixo after Ch. 3
    if (seen.has('story_sofia_ch3_tailored')) {
      return {
        dribbleBias: 3,
        shotAggression: 0,
        extraPassWillingness: 0.2,
        pressComposureDelta: 0.035,
        progressivePassBias: 8,
        clearanceCautiousness: 2,
        partnerPlayerId: 'player_05',
        partnerAffinityBonus: 8,
        rivalPassPenalty: 0,
        defensiveWorkrate: 1,
        attackCampBias: 0,
      };
    }
    if (seen.has('story_sofia_ch2_nobody_checks')) {
      return {
        dribbleBias: Number((-8 * (1 - defPassMat * 0.5)).toFixed(2)),
        shotAggression: -4,
        extraPassWillingness: 0.15,
        pressComposureDelta: -0.015,
        progressivePassBias: Number((-8 * (1 - defPassMat * 0.6)).toFixed(2)),
        clearanceCautiousness: Number((12 * (1 - defPassMat * 0.5)).toFixed(2)),
        partnerPlayerId: 'player_05',
        partnerAffinityBonus: 10,
        rivalPassPenalty: 0,
        defensiveWorkrate: 1,
        attackCampBias: 0,
      };
    }
    return {
      dribbleBias: Number((-7 * (1 - defPassMat * 0.5)).toFixed(2)),
      shotAggression: -3,
      extraPassWillingness: 0.15,
      pressComposureDelta: 0.01,
      progressivePassBias: Number((-4 * (1 - defPassMat * 0.6)).toFixed(2)),
      clearanceCautiousness: Number((8 * (1 - defPassMat * 0.5)).toFixed(2)),
      partnerPlayerId: 'player_05',
      partnerAffinityBonus: 10,
      rivalPassPenalty: 0,
      defensiveWorkrate: 1,
      attackCampBias: 0,
    };
  }

  if (player.id === 'player_05') {
    // Nastya Abramovic (#1 GK): ice-calm sweeper-keeper -> vocal 5th attacker after Ch. 3
    if (seen.has('story_nastya_ch3_one_word')) {
      return {
        dribbleBias: 0,
        shotAggression: 0,
        extraPassWillingness: 0.28,
        pressComposureDelta: 0.065,
        progressivePassBias: 11,
        clearanceCautiousness: 2,
        partnerPlayerId: 'player_03',
        partnerAffinityBonus: 10,
        rivalPassPenalty: 0,
        defensiveWorkrate: 1,
        attackCampBias: 0,
      };
    }
    return {
      dribbleBias: 0,
      shotAggression: 0,
      extraPassWillingness: 0.2,
      pressComposureDelta: 0.05,
      progressivePassBias: 7,
      clearanceCautiousness: 2,
      partnerPlayerId: 'player_03',
      partnerAffinityBonus: 8,
      rivalPassPenalty: 0,
      defensiveWorkrate: 1,
      attackCampBias: 0,
    };
  }

  return NEUTRAL_PITCH_PERSONALITY;
}

export interface PitchSlotProfile {
  slotIdx: number;
  playerId: string;
  name: string;
  shortName: string;
  shirtNumber: number;
  role: 'GK' | 'DEF' | 'MID' | 'FWD';
  archetype: PlayerTraitId;
  masteryTraits: PlayerTraitId[];
  personality: PitchPersonalityProfile;
  pace: number;
  shooting: number;
  passing: number;
  defending: number;
  physical: number;
  reflexes: number;
  handling: number;
  positioning: number;
  aerial: number;
  baseStamina: number;
  staminaDrainMult: number;
  conditionMult: number;
}

export interface PlayerMatchStatLine {
  playerId: string;
  name: string;
  shortName: string;
  shirtNumber: number;
  role: 'GK' | 'DEF' | 'MID' | 'FWD';
  archetype?: PlayerTraitId;
  masteryTraits?: PlayerTraitId[];
  goals: number;
  assists: number;
  shots: number;
  passesCompleted: number;
  passesAttempted: number;
  interceptions: number;
  saves: number;
  liveStaminaPct: number;
  rating: number;
}

export function clampStat(val: number, min = 15, max = 99): number {
  return Math.max(min, Math.min(max, Math.round(val * 10) / 10));
}

export function getSlotTraitTier(
  profile: PitchSlotProfile | undefined,
  traitId: PlayerTraitId
): 0 | 1 | 2 {
  if (!profile) return 0;
  if (profile.masteryTraits.includes(traitId)) return 2;
  if (profile.archetype === traitId) return 1;
  return 0;
}

export function isClutchMomentActive(
  clockMinutes: number,
  half: 1 | 2,
  ownGoals: number,
  oppGoals: number
): boolean {
  return clockMinutes >= (half === 1 ? 35 : 80) || ownGoals <= oppGoals;
}

export function resolvePlayerArchetype(player: Player): PlayerTraitId {
  const attrs = player.attributes;
  if ('reflexes' in attrs) return 'sweeper_keeper';
  if (
    attrs.defending >= attrs.shooting &&
    attrs.defending >= attrs.passing &&
    attrs.defending >= attrs.pace
  ) {
    return 'brick_wall';
  }
  if (attrs.passing >= attrs.shooting && attrs.passing >= attrs.pace) {
    return 'deep_playmaker';
  }
  if (attrs.pace > attrs.shooting) return 'turbo_engine';
  return 'clinical_finisher';
}

/**
 * Builds normalized per-slot effective attributes & condition scalars for all 5
 * starters on either side (direct personal stats + natural archetype/mastery traits
 * for Home; role-specialized symmetric profiles + archetypes derived from zones for Away).
 */
export function buildPitchSlotProfiles(params: {
  side: 'home' | 'away';
  anchors: (SlotAnchor & { player?: Player })[];
  zones: OpponentZoneRatings;
  seenStorySceneIds?: string[];
  week?: number;
}): PitchSlotProfile[] {
  const { side, anchors, zones, seenStorySceneIds = [], week = 1 } = params;
  return anchors.map((anchor, slotIdx) => {
    const p = anchor.player;
    if (side === 'home' && p) {
      const assignedRole = normalizePosition(p.assignedPosition ?? p.position);
      const naturalRole = normalizePosition(p.position);
      let conditionMult = 1 + ((p.form - 50) / 50) * 0.06;
      if (assignedRole !== naturalRole) {
        conditionMult *= 0.82;
      }
      if ((p.injuryWeeksRemaining ?? 0) > 0) {
        conditionMult *= 0.68;
      }
      if (p.isBurnedOut) {
        conditionMult *= 0.78;
      } else if (p.status.stress > 80) {
        conditionMult *= 0.9;
      }
      conditionMult = Math.max(0.55, Math.min(1.12, conditionMult));

      const masteryTraits = (p.traits ?? []).map((t) => t.id);
      const traitIds = new Set(masteryTraits);
      const clutchBonus = traitIds.has('clutch_leader') ? 2 : 0;
      const staminaDrainMult = traitIds.has('turbo_engine') ? 0.78 : 1.0;

      const attrs = p.attributes;
      const isGkAttrs = 'reflexes' in attrs;
      const archetype = resolvePlayerArchetype(p);

      const rawPace = isGkAttrs ? 42 + attrs.aerial * 0.15 : attrs.pace;
      const rawShooting = isGkAttrs
        ? 25
        : attrs.shooting + (traitIds.has('clinical_finisher') ? 5 : 0);
      const rawPassing = isGkAttrs
        ? attrs.handling * 0.6 + attrs.aerial * 0.4
        : attrs.passing + (traitIds.has('deep_playmaker') ? 5 : 0);
      const rawDefending = isGkAttrs
        ? attrs.positioning * 0.65 + attrs.reflexes * 0.35
        : attrs.defending + (traitIds.has('brick_wall') ? 5 : 0);
      const rawPhysical = isGkAttrs
        ? attrs.aerial * 0.6 + attrs.handling * 0.4
        : attrs.physical + (traitIds.has('brick_wall') ? 3 : 0);
      const rawReflexes = isGkAttrs
        ? attrs.reflexes + (traitIds.has('sweeper_keeper') ? 5 : 0)
        : 25;
      const rawHandling = isGkAttrs
        ? attrs.handling + (traitIds.has('sweeper_keeper') ? 5 : 0)
        : 25;
      const rawPositioning = isGkAttrs ? attrs.positioning : attrs.defending;
      const rawAerial = isGkAttrs ? attrs.aerial : attrs.physical;
      const paceBonus = !isGkAttrs && traitIds.has('turbo_engine') ? 4 : 0;

      const lastName = p.name.split(' ').pop() ?? p.name;
      return {
        slotIdx,
        playerId: p.id,
        name: p.name,
        shortName: lastName,
        shirtNumber: p.shirtNumber ?? slotIdx + 1,
        role: anchor.role,
        archetype,
        masteryTraits,
        personality: resolvePlayerPitchPersonality(p, seenStorySceneIds, week),
        pace: clampStat((rawPace + paceBonus + clutchBonus) * conditionMult),
        shooting: clampStat((rawShooting + clutchBonus) * conditionMult),
        passing: clampStat((rawPassing + clutchBonus) * conditionMult),
        defending: clampStat((rawDefending + clutchBonus) * conditionMult),
        physical: clampStat((rawPhysical + clutchBonus) * conditionMult),
        reflexes: clampStat((rawReflexes + clutchBonus) * conditionMult),
        handling: clampStat((rawHandling + clutchBonus) * conditionMult),
        positioning: clampStat((rawPositioning + clutchBonus) * conditionMult),
        aerial: clampStat((rawAerial + clutchBonus) * conditionMult),
        baseStamina: Math.max(20, Math.min(100, p.status.stamina)),
        staminaDrainMult,
        conditionMult: Math.round(conditionMult * 1000) / 1000,
      };
    }

    // Away / synthetic role-specialized profile scaled cleanly around `zones`
    const r = anchor.role;
    const roleDeltas =
      r === 'GK'
        ? { pace: -6, sho: -18, pas: -2, def: 4, phy: 2 }
        : r === 'DEF'
        ? { pace: -1, sho: -6, pas: 2, def: 5, phy: 3 }
        : r === 'MID'
        ? { pace: 4, sho: 1, pas: 5, def: 0, phy: -1 }
        : { pace: 2, sho: 5, pas: -1, def: -4, phy: 4 };
    const archetype: PlayerTraitId =
      r === 'GK'
        ? 'sweeper_keeper'
        : r === 'DEF'
        ? 'brick_wall'
        : r === 'MID'
        ? slotIdx % 2 === 0
          ? 'deep_playmaker'
          : 'turbo_engine'
        : slotIdx === 4
        ? 'clinical_finisher'
        : 'turbo_engine';

    return {
      slotIdx,
      playerId: `${side}_slot_${slotIdx}`,
      name: `${side === 'home' ? 'Home' : 'Away'} #${slotIdx + 1}`,
      shortName: r,
      shirtNumber: slotIdx === 0 ? 1 : slotIdx + 1,
      role: r,
      archetype,
      masteryTraits: [],
      personality: NEUTRAL_PITCH_PERSONALITY,
      pace: clampStat(zones.pace + roleDeltas.pace),
      shooting: clampStat(zones.attack + roleDeltas.sho),
      passing: clampStat(zones.midfield + roleDeltas.pas),
      defending: clampStat(zones.defense + roleDeltas.def),
      physical: clampStat((zones.defense + zones.attack) * 0.5 + roleDeltas.phy),
      reflexes: clampStat(zones.defense + (r === 'GK' ? 4 : -15)),
      handling: clampStat(
        zones.defense * 0.7 + zones.midfield * 0.3 + (r === 'GK' ? 3 : -15)
      ),
      positioning: clampStat(zones.defense + (r === 'GK' ? 3 : 0)),
      aerial: clampStat((zones.defense + zones.pace) * 0.5),
      baseStamina: 78,
      staminaDrainMult: 1.0,
      conditionMult: 1.0,
    };
  });
}

/**
 * Computes a normalized squad circulation chemistry scalar (`0.15 .. 1.0`) symmetrically
 * from either side's 5-player `PitchSlotProfile[]`. Combines passing/positioning IQ,
 * playmaker/leader traits, bonded partner affinities, and active rivalry/camping friction.
 */
export function computeSquadCirculationChemistry(
  profiles: readonly PitchSlotProfile[]
): number {
  const outfield = profiles.slice(1);
  if (outfield.length === 0) return 0.5;

  const avgPassing =
    outfield.reduce((sum, p) => sum + p.passing, 0) / outfield.length;
  const avgPositioning =
    outfield.reduce((sum, p) => sum + p.positioning, 0) / outfield.length;
  const statBase = Math.max(
    0,
    Math.min(1, (avgPassing * 0.6 + avgPositioning * 0.4 - 28) / 48)
  );

  const hasPlaymaker = outfield.some(
    (p) =>
      p.archetype === 'deep_playmaker' ||
      p.masteryTraits.includes('deep_playmaker')
  );
  const hasLeader = profiles.some(
    (p) =>
      p.archetype === 'clutch_leader' ||
      p.masteryTraits.includes('clutch_leader')
  );
  const traitBoost = (hasPlaymaker ? 0.08 : 0) + (hasLeader ? 0.06 : 0);

  const partnerSum = profiles.reduce(
    (sum, p) => sum + (p.personality.partnerAffinityBonus ?? 0),
    0
  );
  const partnerBonus = Math.min(0.1, partnerSum / 260);

  const rivalrySum = outfield.reduce(
    (sum, p) => sum + (p.personality.rivalPassPenalty ?? 0),
    0
  );
  const campBiasSum = outfield.reduce(
    (sum, p) => sum + (p.personality.attackCampBias ?? 0),
    0
  );
  const frictionPenalty = Math.min(
    0.24,
    rivalrySum / 1400 + campBiasSum * 0.06
  );

  const raw =
    0.18 + statBase * 0.68 + traitBoost + partnerBonus - frictionPenalty;
  return Math.max(0.15, Math.min(1, Math.round(raw * 1000) / 1000));
}

/**
 * Converts squad circulation chemistry (`0..1`) into the teammate trajectory lookahead
 * window in simulation ticks (`3.0 .. 7.5` ticks ≈ `0.15s .. 0.375s`). Even low-chemistry
 * squads keep baseline 3-tick anticipation to prevent mid-run collisions/bounces.
 */
export function getChemistryLookaheadTicks(chemistry = 0.5): number {
  const c = Math.max(0, Math.min(1, chemistry));
  return 3.0 + c * 4.5;
}

export interface SquadChemistrySummary {
  score: number;
  pct: number;
  tier: 'High' | 'Steady' | 'Building';
  activeBonds: string[];
  frictionNotes: string[];
}

const DEFAULT_HOME_ZONES: OpponentZoneRatings = {
  attack: 50,
  midfield: 50,
  defense: 50,
  pace: 50,
};

/**
 * Computes a UI-friendly summary of the home lineup's live circulation chemistry,
 * including normalized score (`0.15..1.0`), percentage, tier, active bonds, and friction notes.
 */
export function computeHomeSquadChemistrySummary(
  players: Player[],
  formation: FormationType,
  seenStorySceneIds: string[] = [],
  week = 1
): SquadChemistrySummary {
  const fKey = normalizeFutsalFormation(formation);
  const anchors = assignPlayersToAnchors(
    players.slice(0, 5),
    getFormationAnchors(fKey, 'home', 'Balanced')
  );
  const profiles = buildPitchSlotProfiles({
    side: 'home',
    anchors,
    zones: DEFAULT_HOME_ZONES,
    seenStorySceneIds,
    week,
  });
  const score = computeSquadCirculationChemistry(profiles);
  const pct = Math.round(score * 100);
  const tier: SquadChemistrySummary['tier'] =
    score >= 0.72 ? 'High' : score >= 0.48 ? 'Steady' : 'Building';

  const byId = new Map(profiles.map((p) => [p.playerId, p]));
  const seenPairs = new Set<string>();
  const activeBonds: string[] = [];
  const frictionNotes: string[] = [];

  for (const p of profiles) {
    const partnerId = p.personality.partnerPlayerId;
    if (partnerId && (p.personality.partnerAffinityBonus ?? 0) > 0 && byId.has(partnerId)) {
      const partner = byId.get(partnerId)!;
      const pairKey = [p.playerId, partnerId].sort().join(':');
      if (!seenPairs.has(pairKey)) {
        seenPairs.add(pairKey);
        activeBonds.push(`${p.shortName} ↔ ${partner.shortName}`);
      }
    }
    const rivalId = p.personality.rivalPlayerId;
    if (rivalId && (p.personality.rivalPassPenalty ?? 0) > 25 && byId.has(rivalId)) {
      const rival = byId.get(rivalId)!;
      frictionNotes.push(`${p.shortName} avoids ${rival.shortName}`);
    }
    if ((p.personality.attackCampBias ?? 0) >= 0.3) {
      frictionNotes.push(`${p.shortName} camps high`);
    }
  }

  return { score, pct, tier, activeBonds, frictionNotes };
}

export function computeLivePlayerMatchRating(
  line: Omit<PlayerMatchStatLine, 'rating'>
): number {
  const missedPasses = Math.max(0, line.passesAttempted - line.passesCompleted);
  const raw =
    6.2 +
    line.goals * 1.15 +
    line.assists * 0.75 +
    line.saves * 0.45 +
    line.interceptions * 0.28 +
    line.passesCompleted * 0.08 +
    line.shots * 0.12 -
    missedPasses * 0.06;
  return Math.max(5.5, Math.min(10.0, Math.round(raw * 10) / 10));
}

export function createInitialHomePlayerStats(
  homeProfiles: PitchSlotProfile[]
): Record<string, PlayerMatchStatLine> {
  const out: Record<string, PlayerMatchStatLine> = {};
  for (const prof of homeProfiles) {
    const base: Omit<PlayerMatchStatLine, 'rating'> = {
      playerId: prof.playerId,
      name: prof.name,
      shortName: prof.shortName,
      shirtNumber: prof.shirtNumber,
      role: prof.role,
      archetype: prof.archetype,
      masteryTraits: [...prof.masteryTraits],
      goals: 0,
      assists: 0,
      shots: 0,
      passesCompleted: 0,
      passesAttempted: 0,
      interceptions: 0,
      saves: 0,
      liveStaminaPct: Math.round(prof.baseStamina),
    };
    out[prof.playerId] = {
      ...base,
      rating: computeLivePlayerMatchRating(base),
    };
  }
  return out;
}

export function buildScheduledEvents(
  logs: string[],
  half: 1 | 2
): ScheduledLogEvent[] {
  const startClock = half === 1 ? 0 : 45;
  const endClock = half === 1 ? 45 : 90;
  const minStart = half === 1 ? 1 : 46;

  const usedClocks = new Map<number, number>();
  return logs.map((raw, idx) => {
    const kind = classifyLogKind(raw);
    const parsedMin = parseMatchMinute(raw, idx === 0 ? minStart : endClock);
    let baseClock: number;
    if (kind === 'whistle') {
      baseClock = endClock;
    } else if (idx === 0 && parsedMin <= minStart) {
      baseClock = startClock;
    } else {
      baseClock = Math.max(
        startClock + 0.4,
        Math.min(endClock - 1.2, parsedMin - 0.5)
      );
    }

    const count = usedClocks.get(baseClock) ?? 0;
    usedClocks.set(baseClock, count + 1);
    const triggerClock =
      kind === 'whistle'
        ? endClock
        : Math.min(endClock - 0.6, baseClock + count * 0.35);

    return {
      id: `sched-${half}-${idx}`,
      triggerClock,
      displayMinute: parsedMin,
      text: raw,
      kind,
    };
  });
}
