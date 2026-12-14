import { describe, expect, it } from 'vitest';
import {
  areSameSongGroup,
  areSameSongStems,
  CAPTAIN_PLAYLISTS,
  getCaptainFinalFollowups,
  getFilteredJukeboxPlaylist,
  getFilteredRotationTracks,
  getRouteEligibleRotationTracks,
  HUB_ROTATION_TRACK_IDS,
  isTrackEligibleForPool,
  JUKEBOX_PLAYLIST_ORDER,
  MATCH_ROTATION_TRACK_IDS,
  pickNextFromRandomBag,
  pickRandomSofiaTake,
  pickVibeMatchedMatchTrack,
  resolveCaptainTrackId,
  resolveMoodToTrack,
  ROTATION_TRACK_IDS,
  SOFIA_PIZZO_NERO_VARIANTS,
  type OstTrackId,
} from '../audio/ostCatalog';
import { inferStoryAudioCue } from '../audio/moodDirector';
import {
  COURT_CONDITIONS_CATALOG,
  exportSavePayloadJson,
  gameReducer,
  generateRunFixtureCalendar,
  getScheduledFixtureForWeek,
  INITIAL_GAME_STATE,
  listChampionTrophyIds,
  parseImportedSavePayload,
  recordChampionTrophy,
  resolveCampaignCaptainId,
  rollWeeklyCourtCondition,
  type GameState,
} from '../GameStateContext';
import {
  applyBossMatchPerkModifier,
  calculateCampFailureChance,
  calculateDiminishingStatGain,
  calculatePlayerPositionalRating,
  computeSquadZonePreview,
  extractMatchHighlightBeats,
  getCampRolePreview,
  getDifficultyConfig,
  getFormationMatchupMultiplier,
  getFormationTraitResonance,
  getPlayerRoleFit,
  getRecommendedWeeklyCamp,
  getRoleTrainingMultiplier,
  getSquadEnergySummary,
  PLAYER_TRAIT_CATALOG,
  resolvePenaltyShootout,
  rollWeeklyCampSpotlights,
  rollWeeklyCaptainEvent,
} from '../simulationEngine';
import {
  CAPTAIN_EVENTS_POOL,
  FACILITY_CATALOG,
  SEASON_FIXTURE_CALENDAR,
  SQUAD_CAMP_OPTIONS,
} from '../mockData';
import {
  buildAmeliaPostMatchDebrief,
  pickCharacterLine,
} from '../dialogueEngine';
import {
  getPillarDisplayPoints,
  getStatGradeProgress,
  getStatLetterGrade,
} from '../components/uiPrimitives';
import { CHAMPION_EPILOGUE_SCENES } from '../story/championEpilogues';
import { GIOVANNA_ROUTE_SCENES } from '../story/giovannaStory';
import { MARA_ROUTE_SCENES } from '../story/maraStory';
import { NARA_ROUTE_SCENES } from '../story/naraStory';
import { NASTYA_ROUTE_SCENES } from '../story/nastyaStory';
import { OPENING_PROLOGUE_SCENE } from '../story/prologueStory';
import { SOFIA_ROUTE_SCENES } from '../story/sofiaStory';
import {
  getPendingPreMatchEncounter,
  getPreMatchEncounterScene,
  RIVAL_BOSS_PROFILES,
} from '../story/preMatchEncounters';
import {
  rollBetweenTrainingMicroSkit,
  TRAINING_MICRO_SKITS,
} from '../story/trainingMicroSkits';
import {
  getActiveRouteInfo,
  getPendingGameOverScene,
  getPendingRouteStoryScene,
} from '../story/routeRegistry';
import { GAME_OVER_SCENES } from '../story/gameOverStories';

describe('State-Machine & Chronological Integrity Rules', () => {
  it('auto-resolves 3 mandatory Mon-Fri training slots before Sunday Kickoff if match starts first', () => {
    const start: GameState = { ...INITIAL_GAME_STATE };
    expect(start.hasRunCampThisWeek).toBe(false);
    expect(start.trainingSlotsUsedThisWeek).toBe(0);

    const atHalftime = gameReducer(start, { type: 'START_HALFTIME_MATCH' });
    expect(atHalftime.hasRunCampThisWeek).toBe(true);
    expect(atHalftime.trainingSlotsUsedThisWeek).toBe(3);
    expect(atHalftime.halftimeState).not.toBeNull();
    expect(atHalftime.team.funds).toBeLessThan(start.team.funds);
  });

  it('requires 3 training slots per week, charges fixed weekly overhead once on Slot 1, and consumes spotlights once', () => {
    let s: GameState = { ...INITIAL_GAME_STATE };
    const startFunds = s.team.funds;

    // Slot 1 uses spotlighted camp_attack (cost ¥450 + overhead)
    s = gameReducer(s, {
      type: 'SELECT_SQUAD_CAMP',
      payload: { campId: 'camp_attack' },
    });
    s = gameReducer(s, { type: 'RUN_WEEKLY_CAMP' });
    expect(s.trainingSlotsUsedThisWeek).toBe(1);
    expect(s.hasRunCampThisWeek).toBe(false);
    expect(s.usedSpotlightCampIdsThisWeek).toContain('camp_attack');
    const fundsAfterSlot1 = s.team.funds;
    expect(startFunds - fundsAfterSlot1).toBeGreaterThan(450);

    // Slot 2 charges only session monetaryCost (¥450) — no duplicate wages/upkeep
    s = gameReducer(s, {
      type: 'SELECT_SQUAD_CAMP',
      payload: { campId: 'camp_defense' },
    });
    s = gameReducer(s, { type: 'RUN_WEEKLY_CAMP' });
    expect(s.trainingSlotsUsedThisWeek).toBe(2);
    expect(s.hasRunCampThisWeek).toBe(false);
    expect(fundsAfterSlot1 - s.team.funds).toBe(113);

    // Slot 3 completes the week's training slots and opens Matchday
    s = gameReducer(s, {
      type: 'SELECT_SQUAD_CAMP',
      payload: { campId: 'camp_recovery' },
    });
    s = gameReducer(s, { type: 'RUN_WEEKLY_CAMP' });
    expect(s.trainingSlotsUsedThisWeek).toBe(3);
    expect(s.hasRunCampThisWeek).toBe(true);
    expect(s.freshBounceActive).toBe(true);
    expect(s.completedCampsThisWeek).toEqual([
      'camp_attack',
      'camp_defense',
      'camp_recovery',
    ]);

    // A 4th training call in the same week is blocked
    const fundsAfterSlot3 = s.team.funds;
    const afterExtra = gameReducer(s, { type: 'RUN_WEEKLY_CAMP' });
    expect(afterExtra.trainingSlotsUsedThisWeek).toBe(3);
    expect(afterExtra.team.funds).toBe(fundsAfterSlot3);
  });

  it('locks camp, rehab, scouting, and week advancement during 45m Halftime', () => {
    const atHalftime = gameReducer(INITIAL_GAME_STATE, {
      type: 'START_HALFTIME_MATCH',
    });
    expect(atHalftime.halftimeState).not.toBeNull();

    // Selecting another camp is blocked mid-match
    const afterSelectCamp = gameReducer(atHalftime, {
      type: 'SELECT_SQUAD_CAMP',
      payload: { campId: 'camp_recovery' },
    });
    expect(afterSelectCamp.selectedCampId).toBe(atHalftime.selectedCampId);

    // Scouting is blocked mid-match
    const afterScout = gameReducer(atHalftime, {
      type: 'SCOUT_WEEK_OPPONENT',
      payload: { week: 1 },
    });
    expect(afterScout.scoutedWeeks).toEqual(atHalftime.scoutedWeeks);
    expect(afterScout.team.funds).toBe(atHalftime.team.funds);

    // Physio rehab is blocked mid-match
    const afterRehab = gameReducer(atHalftime, {
      type: 'HEAL_PLAYER_REHAB',
      payload: { playerId: 'player_01' },
    });
    expect(afterRehab.team.funds).toBe(atHalftime.team.funds);

    // Week advancement is blocked mid-match
    const afterAdvance = gameReducer(atHalftime, { type: 'ADVANCE_WEEK' });
    expect(afterAdvance.week).toBe(1);
    expect(afterAdvance.halftimeState).not.toBeNull();

    // Completing 2nd half clears halftimeState and records official match
    const fullTime = gameReducer(atHalftime, {
      type: 'FINISH_HALFTIME_MATCH',
      payload: {
        tactic: 'Balanced',
        formation: '1-2-2',
        captainRally: false,
      },
    });
    expect(fullTime.halftimeState).toBeNull();
    expect(fullTime.hasPlayedMatchThisWeek).toBe(true);
    expect(fullTime.matchHistory.length).toBe(1);
    expect(fullTime.matchHistory[0]?.isOfficial).toBe(true);
  });

  it('blocks running a second camp after Sunday match is played in the same week', () => {
    const afterMatch = gameReducer(INITIAL_GAME_STATE, {
      type: 'RUN_PERFORMANCE',
      payload: {
        targetDifficulty: 27,
        eventName: 'Week 1 Opener',
        isOfficial: true,
        disableWeekScaling: true,
      },
    });
    expect(afterMatch.hasRunCampThisWeek).toBe(true);
    expect(afterMatch.hasPlayedMatchThisWeek).toBe(true);

    const fundsSnapshot = afterMatch.team.funds;
    const afterExtraCamp = gameReducer(afterMatch, { type: 'RUN_WEEKLY_CAMP' });
    expect(afterExtraCamp.team.funds).toBe(fundsSnapshot);
  });

  it('isolates post-match exhibitions: 0 league points and 0 official prize funds', () => {
    const afterOfficial = gameReducer(INITIAL_GAME_STATE, {
      type: 'RUN_PERFORMANCE',
      payload: {
        targetDifficulty: 27,
        eventName: 'Week 1 Official',
        isOfficial: true,
        disableWeekScaling: true,
      },
    });
    const ptsAfterOfficial = afterOfficial.leaguePoints;
    const fundsAfterOfficial = afterOfficial.team.funds;
    const officialCount = afterOfficial.matchHistory.length;

    const afterExhibition = gameReducer(afterOfficial, {
      type: 'RUN_PERFORMANCE',
      payload: {
        targetDifficulty: 20,
        eventName: 'Friendly',
        isOfficial: false,
      },
    });

    expect(afterExhibition.leaguePoints).toBe(ptsAfterOfficial);
    expect(afterExhibition.team.funds).toBe(fundsAfterOfficial);
    expect(afterExhibition.matchHistory.length).toBe(officialCount);
    expect(afterExhibition.performanceHistory.length).toBe(officialCount + 1);
  });

  it('applies positional camp multipliers and severe off-role penalties cleanly', () => {
    const atkFwd = getCampRolePreview('camp_attack', 'FWD');
    const atkDef = getCampRolePreview('camp_attack', 'DEF');
    expect(atkFwd.campMultiplier).toBe(1.4);
    expect(atkDef.campMultiplier).toBe(0.6);

    const defInDef = getCampRolePreview('camp_defense', 'DEF');
    const defFwd = getCampRolePreview('camp_defense', 'FWD');
    expect(defInDef.campMultiplier).toBe(1.4);
    expect(defFwd.campMultiplier).toBe(0.6);

    expect(getRoleTrainingMultiplier('DEF', 'shooting')).toBe(0.1);
    expect(getRoleTrainingMultiplier('GK', 'shooting')).toBe(0.05);
    expect(calculateDiminishingStatGain(2, 50, 1.0, 0.05)).toBe(0);
  });

  it('resolves Week 12 penalty shootouts with a strict winner (never tied)', () => {
    for (let i = 0; i < 30; i++) {
      const res = resolvePenaltyShootout(INITIAL_GAME_STATE.team.players, 50);
      expect(res.ourScore).not.toBe(res.oppScore);
      expect(res.won).toBe(res.ourScore > res.oppScore);
    }
  });

  it('penalizes 52-63% stamina as Tired (-9%) and grants Fresh Bounce after Recovery Camp', () => {
    const tiredPlayers = INITIAL_GAME_STATE.team.players.map((p) => ({
      ...p,
      status: { ...p.status, stamina: 54, stress: 25 },
    }));
    const freshPlayers = INITIAL_GAME_STATE.team.players.map((p) => ({
      ...p,
      status: { ...p.status, stamina: 65, stress: 25 },
    }));

    const tiredSummary = getSquadEnergySummary(tiredPlayers);
    expect(tiredSummary.matchModifierPct).toBe(-9);
    expect(tiredSummary.matchConditionLabel).toContain('Tired');
    expect(calculatePlayerPositionalRating(tiredPlayers[1]!)).toBeLessThan(
      calculatePlayerPositionalRating(freshPlayers[1]!)
    );

    const recSelected = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_SQUAD_CAMP',
      payload: { campId: 'camp_recovery' },
    });
    const afterRec = gameReducer(recSelected, { type: 'RUN_WEEKLY_CAMP' });
    expect(afterRec.freshBounceActive).toBe(true);

    const baseZones = computeSquadZonePreview(
      afterRec.team.players,
      '1-2-2',
      'Balanced',
      { freshBounce: false }
    );
    const bounceZones = computeSquadZonePreview(
      afterRec.team.players,
      '1-2-2',
      'Balanced',
      { freshBounce: true }
    );
    expect(bounceZones.pace).toBeGreaterThanOrEqual(baseZones.pace);
  });

  it('applies symmetric Formation Counter RPS and enforces Match Prep locks & bonuses', () => {
    expect(getFormationMatchupMultiplier('1-1-2-1', '1-2-2').multiplier).toBe(
      1.09
    );
    expect(getFormationMatchupMultiplier('1-2-2', '1-1-2-1').multiplier).toBe(
      0.93
    );
    expect(getFormationMatchupMultiplier('1-2-1-1', '1-1-2-1').multiplier).toBe(
      1.09
    );
    expect(getFormationMatchupMultiplier('1-2-2', '1-2-2').multiplier).toBe(1.0);

    const start: GameState = {
      ...INITIAL_GAME_STATE,
      team: {
        ...INITIAL_GAME_STATE.team,
        funds: 5000,
      },
    };
    const armedMedia = gameReducer(start, {
      type: 'ACTIVATE_MATCH_PREP',
      payload: { prepId: 'media_hype' },
    });
    expect(armedMedia.activeMatchPrep).toBe('media_hype');
    expect(armedMedia.team.funds).toBe(start.team.funds - 1800);
    // Media Hype is pure economy/fans; it must not alter captain stats
    const mediaCap = armedMedia.team.players.find((p) => p.isCaptain);
    const startCap = start.team.players.find((p) => p.isCaptain);
    expect(mediaCap?.captainStats?.confidence).toBe(
      startCap?.captainStats?.confidence
    );

    // Switching prep in the same week refunds previous cost & reverts instant bonuses before arming the new choice
    const armedCryo = gameReducer(armedMedia, {
      type: 'ACTIVATE_MATCH_PREP',
      payload: { prepId: 'cryo_gel' },
    });
    expect(armedCryo.activeMatchPrep).toBe('cryo_gel');
    expect(armedCryo.team.funds).toBe(start.team.funds - 2800);

    const switchedPrep = gameReducer(armedCryo, {
      type: 'ACTIVATE_MATCH_PREP',
      payload: { prepId: 'video_brief' },
    });
    expect(switchedPrep.activeMatchPrep).toBe('video_brief');
    expect(switchedPrep.team.funds).toBe(start.team.funds - 2400);
    expect(switchedPrep.team.players[0]!.status.stamina).toBe(
      start.team.players[0]!.status.stamina
    );

    // Clicking the currently armed prep disarms it and restores original funds
    const disarmedPrep = gameReducer(switchedPrep, {
      type: 'ACTIVATE_MATCH_PREP',
      payload: { prepId: 'video_brief' },
    });
    expect(disarmedPrep.activeMatchPrep).toBe('none');
    expect(disarmedPrep.team.funds).toBe(start.team.funds);

    // Match Prep is blocked during Halftime and resets on ADVANCE_WEEK
    const atHalftime = gameReducer(start, { type: 'START_HALFTIME_MATCH' });
    const prepDuringHt = gameReducer(atHalftime, {
      type: 'ACTIVATE_MATCH_PREP',
      payload: { prepId: 'cryo_gel' },
    });
    expect(prepDuringHt.activeMatchPrep).toBe('none');

    const nextWeek = gameReducer(armedMedia, { type: 'ADVANCE_WEEK' });
    expect(nextWeek.activeMatchPrep).toBe('none');
    expect(nextWeek.freshBounceActive).toBe(false);
  });

  it('triggers Boss Fixture Perks only under their punish conditions', () => {
    const oppZones = { attack: 50, midfield: 50, defense: 50, pace: 50 };

    const cobraHit = applyBossMatchPerkModifier(oppZones, 'cobra_counter', {
      team: INITIAL_GAME_STATE.team.players,
      tactic: 'Attacking',
    });
    expect(cobraHit.triggeredNote).not.toBeNull();
    expect(cobraHit.adjustedOppZones.attack).toBeGreaterThan(50);

    const cobraSafe = applyBossMatchPerkModifier(oppZones, 'cobra_counter', {
      team: INITIAL_GAME_STATE.team.players,
      tactic: 'Balanced',
    });
    expect(cobraSafe.triggeredNote).toBeNull();
    expect(cobraSafe.adjustedOppZones.attack).toBe(50);

    const vanguardHit = applyBossMatchPerkModifier(oppZones, 'vanguard_vice', {
      team: INITIAL_GAME_STATE.team.players,
      tactic: 'Balanced',
      unlockedFacilities: ['training_pitch_1'],
      activeMatchPrep: 'none',
    });
    expect(vanguardHit.triggeredNote).not.toBeNull();
    expect(vanguardHit.adjustedOppZones.midfield).toBe(53);

    const vanguardAvoided = applyBossMatchPerkModifier(
      oppZones,
      'vanguard_vice',
      {
        team: INITIAL_GAME_STATE.team.players,
        tactic: 'Balanced',
        unlockedFacilities: ['training_pitch_1'],
        activeMatchPrep: 'video_brief',
      }
    );
    expect(vanguardAvoided.triggeredNote).toBeNull();
  });

  it('enforces exact preset formation roles, applies Giovanna secondary MID fit, and blocks manual position overrides', () => {
    // 1-2-2 (default): Sofia & Nara DEF, Mara & Giovanna FWD, Nastya GK
    const boxRoles = Object.fromEntries(
      INITIAL_GAME_STATE.team.players.map((p) => [
        p.id,
        p.assignedPosition ?? p.position,
      ])
    );
    expect(boxRoles).toEqual({
      player_01: 'FWD',
      player_02: 'DEF',
      player_03: 'DEF',
      player_04: 'FWD',
      player_05: 'GK',
    });

    // 1-1-2-1: Sofia DEF, Giovanna & Nara MID, Mara FWD, Nastya GK
    const diamondState = gameReducer(INITIAL_GAME_STATE, {
      type: 'SET_TACTICS',
      payload: { formation: '1-1-2-1' },
    });
    expect(
      Object.fromEntries(
        diamondState.team.players.map((p) => [p.id, p.assignedPosition])
      )
    ).toEqual({
      player_01: 'MID',
      player_02: 'MID',
      player_03: 'DEF',
      player_04: 'FWD',
      player_05: 'GK',
    });

    // 1-2-1-1: Sofia & Nara DEF, Giovanna MID, Mara FWD, Nastya GK
    const pyramidState = gameReducer(diamondState, {
      type: 'SET_TACTICS',
      payload: { formation: '1-2-1-1' },
    });
    expect(
      Object.fromEntries(
        pyramidState.team.players.map((p) => [p.id, p.assignedPosition])
      )
    ).toEqual({
      player_01: 'MID',
      player_02: 'DEF',
      player_03: 'DEF',
      player_04: 'FWD',
      player_05: 'GK',
    });

    // 1-1-1-2: Sofia DEF, Nara MID, Giovanna & Mara FWD, Nastya GK
    const twinState = gameReducer(pyramidState, {
      type: 'SET_TACTICS',
      payload: { formation: '1-1-1-2' },
    });
    expect(
      Object.fromEntries(
        twinState.team.players.map((p) => [p.id, p.assignedPosition])
      )
    ).toEqual({
      player_01: 'FWD',
      player_02: 'MID',
      player_03: 'DEF',
      player_04: 'FWD',
      player_05: 'GK',
    });

    // Giovanna holds MID as a secondary role at slightly lower capability (97% fit + FWD->MID tilt)
    const gioMid = diamondState.team.players.find((p) => p.id === 'player_01')!;
    const gioMidFit = getPlayerRoleFit(gioMid, 'MID');
    expect(gioMidFit.tier).toBe('secondary');
    expect(gioMidFit.fitPct).toBe(97);
    expect(gioMidFit.statTilt.passing).toBe(1.12);
    expect(gioMidFit.statTilt.shooting).toBe(0.85);

    // Adjacent vs distant flex calculation remains accurate
    const sofiaDef = diamondState.team.players.find((p) => p.id === 'player_03')!;
    const distantFit = getPlayerRoleFit(
      { ...sofiaDef, secondaryPositions: undefined },
      'FWD'
    );
    expect(distantFit.tier).toBe('distant');
    expect(distantFit.fitPct).toBe(72);

    // Manual position overrides and swaps are disabled
    const afterSet = gameReducer(diamondState, {
      type: 'SET_PLAYER_POSITION',
      payload: { playerId: 'player_02', assignedPosition: 'FWD' },
    });
    expect(
      afterSet.team.players.find((p) => p.id === 'player_02')?.assignedPosition
    ).toBe('MID');

    const afterSwap = gameReducer(diamondState, {
      type: 'SWAP_PLAYER_POSITIONS',
      payload: { playerAId: 'player_02', playerBId: 'player_03' },
    });
    expect(
      afterSwap.team.players.find((p) => p.id === 'player_02')?.assignedPosition
    ).toBe('MID');
    expect(
      afterSwap.team.players.find((p) => p.id === 'player_03')?.assignedPosition
    ).toBe('DEF');
  });

  it('prevents halftime facility/tactics/captain exploits and auto-fits halftime formation switches', () => {
    const atHalftime = gameReducer(INITIAL_GAME_STATE, {
      type: 'START_HALFTIME_MATCH',
    });

    const afterFacility = gameReducer(atHalftime, {
      type: 'UNLOCK_FACILITY',
      payload: { facilityId: 'strength_gym', cost: 5200 },
    });
    expect(afterFacility.team.unlockedFacilities).toEqual(
      atHalftime.team.unlockedFacilities
    );

    const afterTactics = gameReducer(atHalftime, {
      type: 'SET_TACTICS',
      payload: { formation: '1-1-2-1', tacticalStyle: 'Counter' },
    });
    expect(afterTactics.team.formation).toBe(atHalftime.team.formation);

    const afterCaptain = gameReducer(atHalftime, {
      type: 'SET_CAPTAIN',
      payload: { playerId: 'player_01' },
    });
    expect(
      afterCaptain.team.players.find((p) => p.isCaptain)?.id
    ).toBe(atHalftime.team.players.find((p) => p.isCaptain)?.id);

    // Switching to 1-1-2-1 at halftime re-fits assigned positions cleanly
    const fullTime = gameReducer(atHalftime, {
      type: 'FINISH_HALFTIME_MATCH',
      payload: {
        tactic: 'Counter',
        formation: '1-1-2-1',
        captainRally: false,
      },
    });
    expect(fullTime.team.formation).toBe('1-1-2-1');
    expect(
      fullTime.team.players.filter(
        (p) => (p.assignedPosition ?? p.position) === 'MID'
      )
    ).toHaveLength(2);
  });

  it('blocks zero-budget free camp exploit and zero-supporter/4v5 official lineup cheese', () => {
    // Spending to ¥0 incurs debt on camp rather than running camp + wages for free
    const brokeState: GameState = {
      ...INITIAL_GAME_STATE,
      team: {
        ...INITIAL_GAME_STATE.team,
        funds: 0,
      },
    };
    const afterBrokeCamp = gameReducer(brokeState, { type: 'RUN_WEEKLY_CAMP' });
    expect(afterBrokeCamp.team.funds).toBeLessThan(0);

    // Official match deploys all 5 starters even if fewer IDs are passed
    const afterOfficial = gameReducer(INITIAL_GAME_STATE, {
      type: 'RUN_PERFORMANCE',
      payload: {
        targetDifficulty: 27,
        eventName: 'Week 1 Official',
        participatingIdolIds: ['player_01', 'player_02'],
        isOfficial: true,
        disableWeekScaling: true,
      },
    });
    expect(afterOfficial.matchHistory[0]?.participatingPlayerIds).toHaveLength(
      5
    );

    // Post-match Exhibition grants 0 fans and 0 league points
    const fansBefore = afterOfficial.team.players.reduce(
      (s, p) => s + p.fanbase,
      0
    );
    const afterEx = gameReducer(afterOfficial, {
      type: 'RUN_PERFORMANCE',
      payload: {
        targetDifficulty: 15,
        eventName: 'Friendly',
        isOfficial: false,
      },
    });
    const fansAfter = afterEx.team.players.reduce((s, p) => s + p.fanbase, 0);
    expect(fansAfter).toBe(fansBefore);
    expect(afterEx.performanceHistory[0]?.rewards.fansGained).toBe(0);
  });

  it('rolls distinct weekly camp spotlights and applies scout/cryo/dilemma effects cleanly', () => {
    const rolled = rollWeeklyCampSpotlights(3);
    expect(rolled).toHaveLength(2);
    expect(rolled[0]!.campId).not.toBe(rolled[1]!.campId);

    // Cryo pop-up spotlight reduces camp failure risk cleanly
    const lowStaminaTeam = INITIAL_GAME_STATE.team.players.map((p) => ({
      ...p,
      status: { ...p.status, stamina: 40 },
    }));
    const attackCamp = {
      id: 'camp_attack' as const,
      title: 'Attacking',
      subtitle: '',
      emoji: '⚽',
      description: '',
      energyCost: 24,
      stressDelta: 12,
      monetaryCost: 1200,
      baseFailureRate: 0.04,
      targetSummary: '',
      accentClass: '',
    };
    const baseRisk = calculateCampFailureChance(lowStaminaTeam, attackCamp, []);
    const cryoSpotlight = {
      campId: 'camp_attack' as const,
      kind: 'cryo_popup' as const,
      badge: '❄️ Cryo Pop-up',
      title: 'Cryo',
      effectSummary: '',
      gainMultiplier: 1,
      energyCostMultiplier: 0.6,
      extraEnergyCost: 0,
      extraFailureChance: 0,
      failureChanceMultiplier: 0.75,
      bonusPrimaryStat: 0,
      bonusFunds: 0,
      bonusFans: 0,
      bonusMorale: 0,
      autoScoutWeek: false,
    };
    const cryoRisk = calculateCampFailureChance(
      lowStaminaTeam,
      attackCamp,
      [],
      cryoSpotlight
    );
    expect(cryoRisk).toBeLessThan(baseRisk);

    // Dilemma with funds/fans/primary boost + Sunday match bonus applies & resets at week end
    const rivalEvent = CAPTAIN_EVENTS_POOL.find(
      (e) => e.id === 'cap_event_rival_call_out'
    )!;
    const withDilemma: GameState = {
      ...INITIAL_GAME_STATE,
      activeCaptainEvent: rivalEvent,
    };
    const baseAtk = computeSquadZonePreview(
      withDilemma.team.players,
      withDilemma.team.formation,
      withDilemma.team.tacticalStyle
    ).attack;
    const afterResolve = gameReducer(withDilemma, {
      type: 'RESOLVE_CAPTAIN_EVENT',
      payload: { choiceId: rivalEvent.choices[0]!.id },
    });
    expect(afterResolve.activeCaptainEvent).toBeNull();
    expect(afterResolve.activeEventMatchBonus?.attackPct).toBe(5);

    const boostedAtk = computeSquadZonePreview(
      afterResolve.team.players,
      afterResolve.team.formation,
      afterResolve.team.tacticalStyle,
      { eventMatchBonus: afterResolve.activeEventMatchBonus }
    ).attack;
    expect(boostedAtk).toBeGreaterThan(baseAtk);

    // Advancing week clears Sunday dilemma buff & rolls new spotlights
    const nextWeek = gameReducer(afterResolve, { type: 'ADVANCE_WEEK' });
    expect(nextWeek.activeEventMatchBonus).toBeNull();
    expect(nextWeek.weeklySpotlights).toHaveLength(2);

    // Anti-repeat filter skips already seen events while pool has unseen events
    const seenIds = CAPTAIN_EVENTS_POOL.slice(0, -1).map((e) => e.id);
    const lastRemaining = rollWeeklyCaptainEvent(
      () => 0,
      1.0,
      CAPTAIN_EVENTS_POOL,
      seenIds
    );
    expect(lastRemaining?.id).toBe(
      CAPTAIN_EVENTS_POOL[CAPTAIN_EVENTS_POOL.length - 1]!.id
    );
  });

  it('picks contextual character menu dialogue and updates featured player cleanly', () => {
    // Switching featured speaker validates roster membership
    const switched = gameReducer(INITIAL_GAME_STATE, {
      type: 'SET_FEATURED_PLAYER',
      payload: { playerId: 'player_05' },
    });
    expect(switched.featuredPlayerId).toBe('player_05');

    const ignored = gameReducer(switched, {
      type: 'SET_FEATURED_PLAYER',
      payload: { playerId: 'nonexistent' },
    });
    expect(ignored.featuredPlayerId).toBe('player_05');

    const keeper = switched.team.players.find((p) => p.id === 'player_05')!;
    const tiredKeeper = {
      ...keeper,
      status: { ...keeper.status, stamina: 38 },
    };

    // Tired player surfaces tired expression and low_energy dialogue
    const lowEnergyLine = pickCharacterLine(tiredKeeper, {
      week: 2,
      players: switched.team.players.map((p) =>
        p.id === keeper.id ? tiredKeeper : p
      ),
      hasRunCampThisWeek: false,
      hasPlayedMatchThisWeek: false,
      lastCampOutcome: null,
      weeklySpotlights: switched.weeklySpotlights,
      latestMatch: null,
    });
    expect(lowEnergyLine.trigger).toBe('low_energy');
    expect(lowEnergyLine.expression).toBe('tired');

    // Tap mode avoids immediately repeating the same line when alternatives exist
    const firstTap = pickCharacterLine(
      keeper,
      {
        week: 2,
        players: switched.team.players,
        hasRunCampThisWeek: false,
        hasPlayedMatchThisWeek: false,
        lastCampOutcome: null,
        weeklySpotlights: switched.weeklySpotlights,
        latestMatch: null,
      },
      { mode: 'tap', rng: () => 0 }
    );
    const secondTap = pickCharacterLine(
      keeper,
      {
        week: 2,
        players: switched.team.players,
        hasRunCampThisWeek: false,
        hasPlayedMatchThisWeek: false,
        lastCampOutcome: null,
        weeklySpotlights: switched.weeklySpotlights,
        latestMatch: null,
      },
      { mode: 'tap', excludeLineId: firstTap.lineId, rng: () => 0 }
    );
    expect(secondTap.lineId).not.toBe(firstTap.lineId);
  });

  it('applies Stance Energy & Risk trade-offs (Fresh Press, Tired Press penalty, Counter energy save, and split-half stamina drain)', () => {
    const freshTeam = INITIAL_GAME_STATE.team.players.map((p) => ({
      ...p,
      status: { ...p.status, stamina: 82, stress: 20 },
    }));
    const tiredTeam = INITIAL_GAME_STATE.team.players.map((p) => ({
      ...p,
      status: { ...p.status, stamina: 50, stress: 20 },
    }));

    const freshAtkPreview = computeSquadZonePreview(
      freshTeam,
      '1-2-2',
      'Attacking'
    );
    const tiredAtkPreview = computeSquadZonePreview(
      tiredTeam,
      '1-2-2',
      'Attacking'
    );
    expect(freshAtkPreview.attack).toBeGreaterThan(tiredAtkPreview.attack);

    const freshStart: GameState = {
      ...INITIAL_GAME_STATE,
      hasRunCampThisWeek: true,
      team: { ...INITIAL_GAME_STATE.team, players: freshTeam },
      agency: { ...INITIAL_GAME_STATE.team, players: freshTeam },
    };

    const fullAttack = gameReducer(
      gameReducer(freshStart, {
        type: 'SET_TACTICS',
        payload: { tacticalStyle: 'Attacking' },
      }),
      { type: 'START_HALFTIME_MATCH' }
    );
    const afterFullAttack = gameReducer(fullAttack, {
      type: 'FINISH_HALFTIME_MATCH',
      payload: {
        tactic: 'Attacking',
        formation: '1-2-2',
        captainRally: false,
      },
    });

    const splitHalfStart = gameReducer(
      gameReducer(freshStart, {
        type: 'SET_TACTICS',
        payload: { tacticalStyle: 'Attacking' },
      }),
      { type: 'START_HALFTIME_MATCH' }
    );
    const afterSplitHalf = gameReducer(splitHalfStart, {
      type: 'FINISH_HALFTIME_MATCH',
      payload: {
        tactic: 'Counter',
        formation: '1-2-2',
        captainRally: false,
      },
    });

    const fullCounter = gameReducer(
      gameReducer(freshStart, {
        type: 'SET_TACTICS',
        payload: { tacticalStyle: 'Counter' },
      }),
      { type: 'START_HALFTIME_MATCH' }
    );
    const afterFullCounter = gameReducer(fullCounter, {
      type: 'FINISH_HALFTIME_MATCH',
      payload: {
        tactic: 'Counter',
        formation: '1-2-2',
        captainRally: false,
      },
    });

    const fullAtkAvgStam =
      afterFullAttack.team.players.reduce((s, p) => s + p.status.stamina, 0) /
      afterFullAttack.team.players.length;
    const splitAvgStam =
      afterSplitHalf.team.players.reduce((s, p) => s + p.status.stamina, 0) /
      afterSplitHalf.team.players.length;
    const fullCounterAvgStam =
      afterFullCounter.team.players.reduce((s, p) => s + p.status.stamina, 0) /
      afterFullCounter.team.players.length;

    expect(fullCounterAvgStam).toBeGreaterThan(splitAvgStam);
    expect(splitAvgStam).toBeGreaterThan(fullAtkAvgStam);
  });

  it('activates Formation × Trait Resonance bonuses when matching player traits are unlocked', () => {
    const basePlayers = INITIAL_GAME_STATE.team.players.map((p) => ({
      ...p,
      traits: [],
    }));
    expect(getFormationTraitResonance(basePlayers, '1-1-1-2').active).toBe(false);

    const withFinisher = basePlayers.map((p, idx) =>
      idx === 0 ? { ...p, traits: [PLAYER_TRAIT_CATALOG.clinical_finisher] } : p
    );
    const pressResonance = getFormationTraitResonance(withFinisher, '1-1-1-2');
    expect(pressResonance.active).toBe(true);
    expect(pressResonance.bonusPct).toBe(5);
    expect(getFormationTraitResonance(withFinisher, '1-2-2').active).toBe(false);

    const basePressAtk = computeSquadZonePreview(
      basePlayers,
      '1-1-1-2',
      'Balanced'
    ).attack;
    const resonatedPressAtk = computeSquadZonePreview(
      withFinisher,
      '1-1-1-2',
      'Balanced'
    ).attack;
    const baseBoxAtk = computeSquadZonePreview(
      basePlayers,
      '1-2-2',
      'Balanced'
    ).attack;
    const unresonatedBoxAtk = computeSquadZonePreview(
      withFinisher,
      '1-2-2',
      'Balanced'
    ).attack;
    expect(resonatedPressAtk - basePressAtk).toBeGreaterThan(
      unresonatedBoxAtk - baseBoxAtk
    );

    const withFortressTraits = basePlayers.map((p) =>
      p.position === 'DEF'
        ? { ...p, traits: [PLAYER_TRAIT_CATALOG.brick_wall] }
        : p.position === 'GK'
        ? { ...p, traits: [PLAYER_TRAIT_CATALOG.sweeper_keeper] }
        : p
    );
    const fortressResonance = getFormationTraitResonance(
      withFortressTraits,
      '1-2-1-1'
    );
    expect(fortressResonance.active).toBe(true);
    expect(fortressResonance.bonusPct).toBe(8);
    expect(fortressResonance.defenseMult).toBe(1.08);
    expect(fortressResonance.midfieldMult).toBe(1.03);
  });

  it('recommends recovery when squad energy is low and targets opponent zone gaps when fresh', () => {
    const freshPlayers = INITIAL_GAME_STATE.team.players.map((p) => ({
      ...p,
      status: { ...p.status, stamina: 88, stress: 10 },
      isBurnedOut: false,
    }));
    const tiredPlayers = freshPlayers.map((p) => ({
      ...p,
      status: { ...p.status, stamina: 45, stress: 40 },
    }));

    expect(
      getRecommendedWeeklyCamp({
        players: tiredPlayers,
        ourZones: { attack: 35, midfield: 35, defense: 35, pace: 35 },
        opponentZones: { attack: 45, midfield: 35, defense: 35, pace: 35 },
        funds: 5000,
      }).campId
    ).toBe('camp_recovery');

    expect(
      getRecommendedWeeklyCamp({
        players: freshPlayers,
        ourZones: { attack: 30, midfield: 35, defense: 30, pace: 35 },
        opponentZones: { attack: 32, midfield: 34, defense: 48, pace: 34 },
        funds: 5000,
      }).campId
    ).toBe('camp_attack');

    expect(
      getRecommendedWeeklyCamp({
        players: freshPlayers,
        ourZones: { attack: 40, midfield: 36, defense: 26, pace: 36 },
        opponentZones: { attack: 46, midfield: 35, defense: 35, pace: 35 },
        funds: 5000,
      }).campId
    ).toBe('camp_defense');
  });

  it('computes grade progress, extracts 3 match highlight beats, and applies Legacy Sparks on reset', () => {
    const midProg = getStatGradeProgress(39);
    expect(midProg.currentGrade).toBe('C');
    expect(midProg.nextGrade).toBe('B');
    expect(midProg.nextThreshold).toBe(42);
    expect(midProg.pointsToNext).toBe(3);
    expect(midProg.progressPct).toBe(50);

    const maxProg = getStatGradeProgress(80);
    expect(maxProg.nextGrade).toBeNull();
    expect(maxProg.progressPct).toBe(100);
    expect(maxProg.shortLabel).toBe('MAX (SS)');

    const day1Zones = computeSquadZonePreview(
      INITIAL_GAME_STATE.team.players,
      INITIAL_GAME_STATE.team.formation,
      INITIAL_GAME_STATE.team.tacticalStyle,
      {
        unlockedFacilities: INITIAL_GAME_STATE.team.unlockedFacilities,
        courtConditionId: INITIAL_GAME_STATE.weeklyCourtCondition,
        tacticalDisplayScale: 0.5,
      }
    );
    const day1Tec = Math.round((day1Zones.midfield + day1Zones.pace) / 2);
    const cap = INITIAL_GAME_STATE.team.players.find((p) => p.isCaptain);
    const day1Cap = cap?.captainStats
      ? Math.round(
          (cap.captainStats.confidence +
            cap.captainStats.passion +
            cap.captainStats.charisma) /
            3
        )
      : 0;
    for (const val of [day1Zones.attack, day1Zones.defense, day1Tec, day1Cap]) {
      expect(getStatLetterGrade(val).grade).toBe('E');
      const pts = getPillarDisplayPoints(val);
      expect(pts.displayCap).toBe(100);
      expect(pts.displayValue).toBeGreaterThanOrEqual(20);
      expect(pts.displayValue).toBeLessThan(100);
    }

    // Switching strategies/formations in stat-card mode shifts pillars gently (never C → S)
    const midSquad = INITIAL_GAME_STATE.team.players.map((p) =>
      p.position !== 'GK'
        ? {
            ...p,
            attributes: {
              shooting: 36,
              passing: 36,
              defending: 36,
              pace: 36,
              physical: 36,
            },
          }
        : p
    );
    const balBox = computeSquadZonePreview(midSquad, '1-2-2', 'Balanced', {
      tacticalDisplayScale: 0.5,
    });
    const atkPress = computeSquadZonePreview(midSquad, '1-1-1-2', 'Attacking', {
      tacticalDisplayScale: 0.5,
    });
    expect(getStatLetterGrade(balBox.attack).grade).toBe('C');
    expect(['C', 'B']).toContain(getStatLetterGrade(atkPress.attack).grade);

    const beats = extractMatchHighlightBeats(
      [
        "05' Kickoff underway",
        "18' Quiet possession",
        "32' ⚽ GOAL! Vance slots it home!",
        "45' Halftime whistle",
      ],
      "45' Halftime"
    );
    expect(beats).toHaveLength(3);
    expect(beats[1]).toContain('GOAL');

    const paddedBeats = extractMatchHighlightBeats([], "45' Halftime");
    expect(paddedBeats).toHaveLength(3);
    expect(paddedBeats[2]).toBe("45' Halftime");

    const restarted = gameReducer(
      {
        ...INITIAL_GAME_STATE,
        week: 8,
        hasCompletedOpeningPrologue: true,
        hasSelectedRouteCaptain: true,
        routeCaptainId: 'player_01',
      },
      { type: 'RESET_GAME' }
    );
    expect(restarted.week).toBe(1);
    expect(restarted.activeLegacySpark).toBeNull();
    expect(restarted.hasCompletedOpeningPrologue).toBe(false);
    expect(restarted.hasSelectedRouteCaptain).toBe(false);
  });

  it('routes story chapters cleanly between Giovanna Soares, Nara Giannini, and Mara Laurent', () => {
    const gioSelected = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_ROUTE_CAPTAIN',
      payload: { playerId: 'player_01' },
    });
    expect(gioSelected.routeCaptainId).toBe('player_01');
    expect(getActiveRouteInfo(gioSelected).scenes).toHaveLength(10);
    expect(getActiveRouteInfo(gioSelected).scenes[0]?.id).toBe(
      GIOVANNA_ROUTE_SCENES[0]!.id
    );
    expect(getPendingRouteStoryScene(gioSelected)?.id).toBe(
      'story_gio_prologue'
    );

    const naraSelected = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_ROUTE_CAPTAIN',
      payload: { playerId: 'player_02' },
    });
    expect(naraSelected.routeCaptainId).toBe('player_02');
    expect(getActiveRouteInfo(naraSelected).scenes[0]?.id).toBe(
      NARA_ROUTE_SCENES[0]!.id
    );
    expect(getPendingRouteStoryScene(naraSelected)?.id).toBe(
      'story_prologue_ep1'
    );

    const maraSelected = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_ROUTE_CAPTAIN',
      payload: { playerId: 'player_04' },
    });
    expect(maraSelected.routeCaptainId).toBe('player_04');
    expect(getActiveRouteInfo(maraSelected).scenes).toHaveLength(10);
    expect(getActiveRouteInfo(maraSelected).scenes[0]?.id).toBe(
      MARA_ROUTE_SCENES[0]!.id
    );
    expect(getPendingRouteStoryScene(maraSelected)?.id).toBe(
      'story_mara_prologue'
    );

    const sofiaSelected = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_ROUTE_CAPTAIN',
      payload: { playerId: 'player_03' },
    });
    expect(sofiaSelected.routeCaptainId).toBe('player_03');
    expect(getActiveRouteInfo(sofiaSelected).scenes).toHaveLength(10);
    expect(getActiveRouteInfo(sofiaSelected).scenes[0]?.id).toBe(
      SOFIA_ROUTE_SCENES[0]!.id
    );
    expect(getPendingRouteStoryScene(sofiaSelected)?.id).toBe(
      'story_sofia_prologue'
    );
    const sofiaSpoken = SOFIA_ROUTE_SCENES.flatMap((sc) => sc.beats)
      .filter(
        (b) => b.speakerName !== 'Coach' && b.speakerName !== 'Coach (Narrator)'
      )
      .map((b) => b.text)
      .join('\n');
    expect(sofiaSpoken).toContain('Míster');
    expect(sofiaSpoken).not.toContain('Soares');

    const keeper = INITIAL_GAME_STATE.team.players.find(
      (p) => p.id === 'player_05'
    );
    expect(keeper?.name).toBe('Nastya Abramovic');

    const gioDialogue = pickCharacterLine(
      gioSelected.team.players[0]!,
      {
        week: 1,
        players: gioSelected.team.players,
        hasRunCampThisWeek: false,
        hasPlayedMatchThisWeek: false,
        lastCampOutcome: null,
        weeklySpotlights: [],
        latestMatch: null,
      },
      { mode: 'auto' }
    );
    expect(gioDialogue.text).toContain('Míster');
  });

  it('locks the shared opening prologue before captain selection and resets cleanly', () => {
    expect(INITIAL_GAME_STATE.hasCompletedOpeningPrologue).toBe(false);
    expect(INITIAL_GAME_STATE.hasSelectedRouteCaptain).toBe(false);
    expect(OPENING_PROLOGUE_SCENE.shouldTrigger(INITIAL_GAME_STATE)).toBe(true);

    const startMorale = INITIAL_GAME_STATE.team.players[0]!.status.morale;
    const afterPrologue = gameReducer(INITIAL_GAME_STATE, {
      type: 'COMPLETE_OPENING_PROLOGUE',
      payload: { moraleDelta: 2 },
    });
    expect(afterPrologue.hasCompletedOpeningPrologue).toBe(true);
    expect(afterPrologue.hasSelectedRouteCaptain).toBe(false);
    expect(afterPrologue.seenStorySceneIds).toEqual([]);
    expect(afterPrologue.team.players[0]!.status.morale).toBe(startMorale + 2);
    expect(OPENING_PROLOGUE_SCENE.shouldTrigger(afterPrologue)).toBe(false);

    // Replaying the opening prologue does not double-apply morale
    const afterReplay = gameReducer(afterPrologue, {
      type: 'COMPLETE_OPENING_PROLOGUE',
      payload: { moraleDelta: 2 },
    });
    expect(afterReplay.team.players[0]!.status.morale).toBe(startMorale + 2);

    const afterReset = gameReducer(afterPrologue, { type: 'RESET_GAME' });
    expect(afterReset.hasCompletedOpeningPrologue).toBe(false);
    expect(afterReset.hasSelectedRouteCaptain).toBe(false);

    const allSpoken = OPENING_PROLOGUE_SCENE.beats
      .filter(
        (b) => b.speakerName !== 'Coach' && b.speakerName !== 'Coach (Narrator)'
      )
      .map((b) => b.text)
      .join('\n');
    expect(allSpoken).toContain('Míster');
    expect(allSpoken).not.toContain('Giannini');
    expect(allSpoken).not.toContain('Soares');
  });

  it('provides 60 unique route-tailored micro-skits (14 per core captain + 4 for Nastya) with valid branches, rewards/penalties, and no Week X phrasing', () => {
    expect(TRAINING_MICRO_SKITS).toHaveLength(60);
    const seenIds = new Set<string>();

    for (const captainId of [
      'player_01',
      'player_02',
      'player_03',
      'player_04',
    ] as const) {
      const pool = TRAINING_MICRO_SKITS.filter((e) => e.captainId === captainId);
      expect(pool).toHaveLength(14);

      let safeCount = 0;
      let riskyCount = 0;

      for (const entry of pool) {
        const { scene } = entry;
        expect(seenIds.has(scene.id)).toBe(false);
        seenIds.add(scene.id);
        expect(scene.isMicroSkit).toBe(true);
        expect(scene.kind).toBe('skit');

        const beatIds = new Set(scene.beats.map((b) => b.id));
        const choiceBeats = scene.beats.filter(
          (b) => b.choices && b.choices.length > 0
        );
        expect(choiceBeats.length).toBeGreaterThanOrEqual(1);

        let hasPenaltyChoice = false;
        for (const beat of scene.beats) {
          expect(beat.text).not.toMatch(/\bWeek\s+\d+\b/i);
          for (const choice of beat.choices ?? []) {
            expect(choice.label).not.toMatch(/\bWeek\s+\d+\b/i);
            expect(choice.microSkitOutcome).toBeDefined();
            if (choice.nextBeatId) {
              expect(beatIds.has(choice.nextBeatId)).toBe(true);
              const target = scene.beats.find((b) => b.id === choice.nextBeatId);
              expect(target?.endsScene).toBe(true);
            }
            if (choice.microSkitOutcome?.outcomeTone === 'penalty') {
              hasPenaltyChoice = true;
            }
          }
        }
        if (hasPenaltyChoice) riskyCount += 1;
        else safeCount += 1;
      }

      expect(riskyCount).toBeGreaterThanOrEqual(4);
      expect(safeCount).toBeGreaterThanOrEqual(2);
    }

    // Slot boundary, weekly cap, and non-repetition checks
    const pickedSlot1 = rollBetweenTrainingMicroSkit({
      captainId: 'player_03',
      week: 2,
      slotsCompletedThisWeek: 1,
      campId: 'camp_defense',
      seenMicroSkitIds: [],
      microSkitTriggeredWeek: null,
      rng: () => 0.1,
    });
    expect(pickedSlot1).not.toBeNull();
    expect(pickedSlot1?.isMicroSkit).toBe(true);

    // Slot 3 -> Matchday transition must never roll a between-training skit
    expect(
      rollBetweenTrainingMicroSkit({
        captainId: 'player_03',
        week: 2,
        slotsCompletedThisWeek: 3,
        campId: 'camp_defense',
        seenMicroSkitIds: [],
        microSkitTriggeredWeek: null,
        rng: () => 0.1,
      })
    ).toBeNull();

    // Weekly cap blocks a second micro-skit in the same week
    expect(
      rollBetweenTrainingMicroSkit({
        captainId: 'player_03',
        week: 2,
        slotsCompletedThisWeek: 2,
        campId: 'camp_defense',
        seenMicroSkitIds: pickedSlot1 ? [pickedSlot1.id] : [],
        microSkitTriggeredWeek: 2,
        rng: () => 0.1,
      })
    ).toBeNull();

    // Never repeats an already-seen skit
    const sofiaIds = TRAINING_MICRO_SKITS.filter(
      (e) => e.captainId === 'player_03'
    ).map((e) => e.scene.id);
    expect(
      rollBetweenTrainingMicroSkit({
        captainId: 'player_03',
        week: 4,
        slotsCompletedThisWeek: 1,
        campId: 'camp_defense',
        seenMicroSkitIds: sofiaIds,
        microSkitTriggeredWeek: null,
        rng: () => 0.1,
      })
    ).toBeNull();

    // Reducer applies captain attribute reward and clears activeMicroSkit cleanly
    const sofiaStart = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_ROUTE_CAPTAIN',
      payload: { playerId: 'player_03' },
    });
    const rewardChoice = pickedSlot1!.beats
      .flatMap((b) => b.choices ?? [])
      .find((c) => c.microSkitOutcome?.outcomeTone === 'reward')!;
    const withActive: GameState = {
      ...sofiaStart,
      activeMicroSkit: pickedSlot1,
      microSkitTriggeredWeek: sofiaStart.week,
    };
    const sofiaBefore = sofiaStart.team.players.find((p) => p.id === 'player_03')!;
    if (sofiaBefore.position !== 'GK') {
      const expectedDefDelta =
        rewardChoice.microSkitOutcome?.captainAttributes?.defending ?? 0;
      const expectedStamDelta =
        rewardChoice.microSkitOutcome?.captainStaminaDelta ?? 0;
      const resolved = gameReducer(withActive, {
        type: 'COMPLETE_STORY_SCENE',
        payload: {
          sceneId: pickedSlot1!.id,
          outcome: rewardChoice.microSkitOutcome,
        },
      });
      expect(resolved.activeMicroSkit).toBeNull();
      expect(resolved.seenMicroSkitIds).toContain(pickedSlot1!.id);
      const sofiaAfter = resolved.team.players.find((p) => p.id === 'player_03')!;
      if (sofiaAfter.position !== 'GK') {
        expect(sofiaAfter.attributes.defending).toBe(
          sofiaBefore.attributes.defending + expectedDefDelta
        );
      }
      expect(sofiaAfter.status.stamina).toBe(
        Math.min(100, Math.max(0, sofiaBefore.status.stamina + expectedStamDelta))
      );
    }
  });

  it('triggers captain-specific Game Over scenes for mid-season elimination and late/runner-up losses', () => {
    expect(GAME_OVER_SCENES).toHaveLength(10);
    const ids = new Set(GAME_OVER_SCENES.map((e) => e.scene.id));
    expect(ids.size).toBe(10);

    for (const entry of GAME_OVER_SCENES) {
      const lastBeat = entry.scene.beats[entry.scene.beats.length - 1];
      expect(lastBeat?.endsScene).toBe(true);
      for (const beat of entry.scene.beats) {
        expect(beat.text).not.toMatch(/\bWeek\s+\d+\b/i);
      }
    }

    const maraBase = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_ROUTE_CAPTAIN',
      payload: { playerId: 'player_04' },
    });

    expect(getPendingGameOverScene(maraBase)).toBeNull();
    expect(
      getPendingGameOverScene({ ...maraBase, campaignStatus: 'champion', week: 13 })
    ).toBeNull();

    const midCut = getPendingGameOverScene({
      ...maraBase,
      campaignStatus: 'eliminated',
      week: 7,
    });
    expect(midCut?.id).toBe('gameover_mara_midseason');

    const lateRunnerUp = getPendingGameOverScene({
      ...maraBase,
      campaignStatus: 'runner_up',
      week: 13,
    });
    expect(lateRunnerUp?.id).toBe('gameover_mara_late');

    const afterSeen = gameReducer(
      { ...maraBase, campaignStatus: 'runner_up', week: 13 },
      {
        type: 'COMPLETE_STORY_SCENE',
        payload: { sceneId: 'gameover_mara_late' },
      }
    );
    expect(getPendingGameOverScene(afterSeen)).toBeNull();
  });

  it('blocks completing locked future chapters early via COMPLETE_STORY_SCENE', () => {
    const gioStart = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_ROUTE_CAPTAIN',
      payload: { playerId: 'player_01' },
    });
    const moraleBefore = gioStart.team.players.map((p) => p.status.morale);

    // Attempt to complete a late-season locked chapter on Week 1
    const afterAttempt = gameReducer(gioStart, {
      type: 'COMPLETE_STORY_SCENE',
      payload: { sceneId: 'gio_ch4_final_stage', moraleDelta: 10 },
    });

    expect(afterAttempt.seenStorySceneIds).not.toContain('gio_ch4_final_stage');
    expect(afterAttempt.team.players.map((p) => p.status.morale)).toEqual(
      moraleBefore
    );
  });

  it('caps Physio Rehab to once per player per week, resets on advance, and blocks post-campaign', () => {
    const tiredPlayers = INITIAL_GAME_STATE.team.players.map((p) =>
      p.id === 'player_01'
        ? { ...p, status: { stamina: 20, stress: 75, morale: 50 } }
        : p
    );
    const baseState: GameState = {
      ...INITIAL_GAME_STATE,
      team: { ...INITIAL_GAME_STATE.team, funds: 5000, players: tiredPlayers },
      agency: { ...INITIAL_GAME_STATE.team, funds: 5000, players: tiredPlayers },
    };

    const afterFirst = gameReducer(baseState, {
      type: 'HEAL_PLAYER_REHAB',
      payload: { playerId: 'player_01' },
    });
    expect(afterFirst.team.funds).toBe(4200);
    expect(afterFirst.rehabUsedPlayerIdsThisWeek).toContain('player_01');

    // Second rehab on same player in same week is blocked
    const afterSecond = gameReducer(afterFirst, {
      type: 'HEAL_PLAYER_REHAB',
      payload: { playerId: 'player_01' },
    });
    expect(afterSecond.team.funds).toBe(4200);

    // Post-campaign rehab is blocked
    const afterEliminated = gameReducer(
      { ...baseState, campaignStatus: 'eliminated' },
      { type: 'HEAL_PLAYER_REHAB', payload: { playerId: 'player_01' } }
    );
    expect(afterEliminated.team.funds).toBe(5000);

    // Advancing week clears per-week rehab lock
    const nextWeek = gameReducer(
      { ...afterFirst, hasRunCampThisWeek: true, trainingSlotsUsedThisWeek: 3 },
      { type: 'ADVANCE_WEEK' }
    );
    expect(nextWeek.rehabUsedPlayerIdsThisWeek).toEqual([]);
  });

  it('enforces canonical facility cost, valid scout weeks, and halftime lineup selection', () => {
    const richState: GameState = {
      ...INITIAL_GAME_STATE,
      team: { ...INITIAL_GAME_STATE.team, funds: 10000 },
      agency: { ...INITIAL_GAME_STATE.team, funds: 10000 },
    };

    // Forged cost 0 or negative still charges canonical catalog cost (4200 for tactical_analysis_suite)
    const afterUnlock = gameReducer(richState, {
      type: 'UNLOCK_FACILITY',
      payload: { facilityId: 'tactical_analysis_suite', cost: -9999 },
    });
    expect(afterUnlock.team.unlockedFacilities).toContain(
      'tactical_analysis_suite'
    );
    expect(afterUnlock.team.funds).toBe(10000 - 4200);

    // Invalid scout weeks and negative scout costs cannot mint funds
    const afterBadWeek = gameReducer(richState, {
      type: 'SCOUT_WEEK_OPPONENT',
      payload: { week: 99, cost: -500 },
    });
    expect(afterBadWeek.team.funds).toBe(10000);
    expect(afterBadWeek.scoutedWeeks).toEqual([]);

    const afterNegCost = gameReducer(richState, {
      type: 'SCOUT_WEEK_OPPONENT',
      payload: { week: 1, cost: -500 },
    });
    expect(afterNegCost.team.funds).toBe(10000);
    expect(afterNegCost.scoutedWeeks).toContain(1);

    // START_HALFTIME_MATCH honors requested participatingIdolIds
    const customIds = ['player_01', 'player_02', 'player_05'];
    const halftime = gameReducer(richState, {
      type: 'START_HALFTIME_MATCH',
      payload: { participatingIdolIds: customIds },
    });
    expect(halftime.halftimeState?.participatingPlayerIds).toEqual(customIds);
  });

  it('eliminates popup captaincy events during camp and applies merged micro-skit captaincy rewards', () => {
    const start = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_ROUTE_CAPTAIN',
      payload: { playerId: 'player_01' },
    });

    // Running all 3 weekly camp slots never spawns the old activeCaptainEvent modal
    let working = start;
    for (let i = 0; i < 3; i++) {
      working = gameReducer(working, { type: 'RUN_WEEKLY_CAMP' });
      expect(working.activeCaptainEvent).toBeNull();
    }

    const rivalMicroSkit = TRAINING_MICRO_SKITS.find(
      (e) => e.scene.id === 'ms_gio_cap_corridor'
    )!.scene;
    const rewardChoice = rivalMicroSkit.beats
      .flatMap((b) => b.choices ?? [])
      .find((c) => c.microSkitOutcome?.nextMatchBonus)!;

    const capBefore = start.team.players.find((p) => p.id === 'player_01')!;
    const resolved = gameReducer(
      {
        ...start,
        activeMicroSkit: rivalMicroSkit,
        microSkitTriggeredWeek: 1,
      },
      {
        type: 'COMPLETE_STORY_SCENE',
        payload: {
          sceneId: rivalMicroSkit.id,
          outcome: rewardChoice.microSkitOutcome,
        },
      }
    );

    expect(resolved.activeMicroSkit).toBeNull();
    expect(resolved.activeEventMatchBonus?.attackPct).toBe(5);
    const capAfter = resolved.team.players.find((p) => p.id === 'player_01')!;
    expect(capAfter.captainStats?.confidence).toBe(
      (capBefore.captainStats?.confidence ?? 0) +
        (rewardChoice.microSkitOutcome?.confidence ?? 0)
    );

    const sponsorMicroSkit = TRAINING_MICRO_SKITS.find(
      (e) => e.scene.id === 'ms_gio_cap_flyers'
    )!.scene;
    const cashChoice = sponsorMicroSkit.beats
      .flatMap((b) => b.choices ?? [])
      .find((c) => (c.microSkitOutcome?.fundsDelta ?? 0) > 0)!;
    const afterSponsor = gameReducer(
      {
        ...resolved,
        activeMicroSkit: sponsorMicroSkit,
      },
      {
        type: 'COMPLETE_STORY_SCENE',
        payload: {
          sceneId: sponsorMicroSkit.id,
          outcome: cashChoice.microSkitOutcome,
        },
      }
    );
    expect(afterSponsor.team.funds).toBe(
      resolved.team.funds + (cashChoice.microSkitOutcome?.fundsDelta ?? 0)
    );
  });

  it('exports, migrates, and safely validates imported JSON campaign backups', () => {
    const customState: GameState = {
      ...INITIAL_GAME_STATE,
      week: 5,
      leaguePoints: 10,
      hasCompletedOpeningPrologue: true,
      hasSelectedRouteCaptain: true,
      routeCaptainId: 'player_04',
      team: { ...INITIAL_GAME_STATE.team, funds: 6400 },
    };
    const json = exportSavePayloadJson(customState);
    const ok = parseImportedSavePayload(json);
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.state.week).toBe(5);
      expect(ok.state.leaguePoints).toBe(10);
      expect(ok.state.routeCaptainId).toBe('player_04');
      expect(ok.state.team.funds).toBe(6400);
    }

    const badSyntax = parseImportedSavePayload('{not json');
    expect(badSyntax.ok).toBe(false);

    const incomplete = parseImportedSavePayload(JSON.stringify({ week: 3 }));
    expect(incomplete.ok).toBe(false);

    // Champion trophy resolution works deterministically across routeCaptainId & captain fallback
    expect(
      resolveCampaignCaptainId({
        ...INITIAL_GAME_STATE,
        routeCaptainId: 'player_03',
      })
    ).toBe('player_03');
    expect(Array.isArray(listChampionTrophyIds())).toBe(true);
    expect(recordChampionTrophy('')).toEqual([]);
  });

  it('wires Nastya Abramovic (player_05) route, micro-skits, and Game Over scenes cleanly', () => {
    expect(NASTYA_ROUTE_SCENES).toHaveLength(10);
    const afterSelect = gameReducer(
      { ...INITIAL_GAME_STATE, hasCompletedOpeningPrologue: true },
      { type: 'SELECT_ROUTE_CAPTAIN', payload: { playerId: 'player_05' } }
    );
    expect(afterSelect.routeCaptainId).toBe('player_05');
    const route = getActiveRouteInfo(afterSelect);
    expect(route.captainId).toBe('player_05');
    expect(route.scenes).toHaveLength(10);

    const nastyaSkits = TRAINING_MICRO_SKITS.filter(
      (e) => e.captainId === 'player_05'
    );
    expect(nastyaSkits.length).toBeGreaterThanOrEqual(4);
    const rolledSkit = rollBetweenTrainingMicroSkit({
      captainId: 'player_05',
      week: 2,
      slotsCompletedThisWeek: 1,
      campId: 'camp_defense',
      seenMicroSkitIds: [],
      microSkitTriggeredWeek: null,
      rng: () => 0.1,
    });
    expect(rolledSkit).not.toBeNull();

    const midGameOver = getPendingGameOverScene({
      ...afterSelect,
      week: 6,
      campaignStatus: 'eliminated',
    });
    expect(midGameOver?.id).toBe('gameover_nastya_midseason');

    const lateGameOver = getPendingGameOverScene({
      ...afterSelect,
      week: 12,
      campaignStatus: 'runner_up',
    });
    expect(lateGameOver?.id).toBe('gameover_nastya_late');
  });

  it('holds Week 12 Chapter 4 finale scenes until after final training so they lead directly into the Final matchday', () => {
    const preFinaleState = {
      ...INITIAL_GAME_STATE,
      hasCompletedOpeningPrologue: true,
      hasSelectedRouteCaptain: true,
      routeCaptainId: 'player_01',
      week: 12,
      hasRunCampThisWeek: false,
      seenStorySceneIds: GIOVANNA_ROUTE_SCENES.slice(0, 9).map((s) => s.id),
    };
    expect(getPendingRouteStoryScene(preFinaleState)).toBeNull();

    const postCampFinale = getPendingRouteStoryScene({
      ...preFinaleState,
      hasRunCampThisWeek: true,
    });
    expect(postCampFinale?.id).toBe('story_gio_finale');
  });

  it('enforces the Week 9 League 18+ point deadline and single-elimination knockouts in Weeks 10-12', () => {
    const baseCampaign: GameState = {
      ...INITIAL_GAME_STATE,
      hasCompletedOpeningPrologue: true,
      hasSelectedRouteCaptain: true,
      routeCaptainId: 'player_01',
      hasRunCampThisWeek: true,
      hasPlayedMatchThisWeek: true,
    };
    const makeOfficialMatch = (week: number, won: boolean) => ({
      id: `match_w${week}`,
      eventName: `Week ${week} Opponent`,
      week,
      participatingPlayerIds: INITIAL_GAME_STATE.team.players.map((p) => p.id),
      opponentRating: 45,
      tactic: 'Balanced' as const,
      formation: '1-2-2' as const,
      teamRating: 48,
      goalsFor: won ? 2 : 0,
      goalsAgainst: won ? 0 : 2,
      pointsEarned: (won ? 3 : 0) as 0 | 3,
      score: won ? 78 : 42,
      crowdReaction: won ? ('warm' as const) : ('lukewarm' as const),
      statChecks: [],
      mvpPlayerId: 'player_01',
      playerNotes: [],
      logMessages: [],
      rewards: {
        fundsEarned: 500,
        fansGained: 20,
        reputationDelta: won ? 2 : 0,
        pointsEarned: (won ? 3 : 0) as 0 | 3,
      },
      isOfficial: true,
    });

    // Week 6 stays in progress when 18 points is still mathematically reachable (9 + 3*3 = 18)
    const afterWk6Possible = gameReducer(
      {
        ...baseCampaign,
        week: 6,
        leaguePoints: 9,
        matchHistory: [makeOfficialMatch(6, false)],
      },
      { type: 'ADVANCE_WEEK' }
    );
    expect(afterWk6Possible.campaignStatus).toBe('in_progress');
    expect(afterWk6Possible.week).toBe(7);

    // Week 6 eliminates immediately when 18 points is mathematically impossible (6 + 3*3 = 15 < 18)
    const afterWk6Impossible = gameReducer(
      {
        ...baseCampaign,
        week: 6,
        leaguePoints: 6,
        matchHistory: [makeOfficialMatch(6, false)],
      },
      { type: 'ADVANCE_WEEK' }
    );
    expect(afterWk6Impossible.campaignStatus).toBe('eliminated');

    // Clearing 18+ points early still plays remaining League fixtures through Week 9
    const afterWk8Qualified = gameReducer(
      {
        ...baseCampaign,
        week: 8,
        leaguePoints: 21,
        matchHistory: [makeOfficialMatch(8, true)],
      },
      { type: 'ADVANCE_WEEK' }
    );
    expect(afterWk8Qualified.campaignStatus).toBe('in_progress');
    expect(afterWk8Qualified.week).toBe(9);

    // Failing 18+ points at the Week 9 League deadline eliminates the team
    const failedWk9Cutoff = gameReducer(
      {
        ...baseCampaign,
        week: 9,
        leaguePoints: 17,
        matchHistory: [makeOfficialMatch(9, false)],
      },
      { type: 'ADVANCE_WEEK' }
    );
    expect(failedWk9Cutoff.campaignStatus).toBe('eliminated');

    // Clearing 18+ at Week 9 qualifies for the Week 10 Quarter-Final
    const qualifiedForTourney = gameReducer(
      {
        ...baseCampaign,
        week: 9,
        leaguePoints: 18,
        matchHistory: [makeOfficialMatch(9, true)],
      },
      { type: 'ADVANCE_WEEK' }
    );
    expect(qualifiedForTourney.campaignStatus).toBe('in_progress');
    expect(qualifiedForTourney.week).toBe(10);

    // Losing in Week 10 Quarter-Final OR Week 11 Semi-Final immediately ends the run regardless of League Points
    const lostQf = gameReducer(
      {
        ...baseCampaign,
        week: 10,
        leaguePoints: 27,
        matchHistory: [makeOfficialMatch(10, false)],
      },
      { type: 'ADVANCE_WEEK' }
    );
    expect(lostQf.campaignStatus).toBe('eliminated');

    const lostSf = gameReducer(
      {
        ...baseCampaign,
        week: 11,
        leaguePoints: 27,
        matchHistory: [makeOfficialMatch(11, false)],
      },
      { type: 'ADVANCE_WEEK' }
    );
    expect(lostSf.campaignStatus).toBe('eliminated');

    // Winning Week 10 and Week 11 advances cleanly to Week 12 Grand Finale
    const wonSf = gameReducer(
      {
        ...baseCampaign,
        week: 11,
        leaguePoints: 27,
        matchHistory: [makeOfficialMatch(11, true)],
      },
      { type: 'ADVANCE_WEEK' }
    );
    expect(wonSf.campaignStatus).toBe('in_progress');
    expect(wonSf.week).toBe(12);
  });

  it('builds number-free post-match debrief with zone meters, 2H shifts, film notes, and player callouts', () => {
    const debrief = buildAmeliaPostMatchDebrief(
      {
        id: 'match_test_debrief',
        eventName: 'Apex United',
        week: 5,
        participatingPlayerIds: INITIAL_GAME_STATE.team.players.map((p) => p.id),
        opponentRating: 45,
        tactic: 'Balanced',
        formation: '1-1-2-1',
        halftimeTactic: 'Attacking',
        halftimeFormation: '1-2-2',
        teamRating: 48,
        goalsFor: 2,
        goalsAgainst: 1,
        pointsEarned: 3,
        score: 71,
        crowdReaction: 'warm',
        firstHalfStatChecks: [
          {
            attribute: 'passing',
            requiredValue: 50,
            actualValue: 46,
            passed: false,
            label: 'Midfield Progression',
          },
          {
            attribute: 'shooting',
            requiredValue: 48,
            actualValue: 51,
            passed: true,
            label: 'Final-Third Finishing',
          },
          {
            attribute: 'defending',
            requiredValue: 45,
            actualValue: 52,
            passed: true,
            label: 'Defensive Shape',
          },
          {
            attribute: 'pace',
            requiredValue: 54,
            actualValue: 42,
            passed: false,
            label: 'Transition Pace',
          },
        ],
        statChecks: [
          {
            attribute: 'passing',
            requiredValue: 50,
            actualValue: 55,
            passed: true,
            label: 'Midfield Progression',
          },
          {
            attribute: 'shooting',
            requiredValue: 48,
            actualValue: 54,
            passed: true,
            label: 'Final-Third Finishing',
          },
          {
            attribute: 'defending',
            requiredValue: 45,
            actualValue: 56,
            passed: true,
            label: 'Defensive Shape',
          },
          {
            attribute: 'pace',
            requiredValue: 54,
            actualValue: 46,
            passed: false,
            label: 'Transition Pace',
          },
        ],
        logMessages: ['22\' - GOAL!'],
        rewards: {
          fundsEarned: 1500,
          fansGained: 250,
          reputationDelta: 2,
          pointsEarned: 3,
        },
      },
      null,
      {
        homePossessionTicks: 62,
        awayPossessionTicks: 38,
        homeShots: 7,
        awayShots: 5,
        homeSaves: 4,
        awaySaves: 5,
        homePasses: 52,
        awayPasses: 34,
        homeInterceptions: 8,
        awayInterceptions: 4,
        playerStats: {
          player_01: {
            playerId: 'player_01',
            name: 'Giovanna Soares',
            shortName: 'Soares',
            role: 'FWD',
            goals: 2,
            assists: 0,
            shots: 4,
            passesCompleted: 11,
            passesAttempted: 13,
            interceptions: 1,
            saves: 0,
            rating: 8.6,
          },
          player_03: {
            playerId: 'player_03',
            name: 'Sofia Varga',
            shortName: 'Varga',
            role: 'DEF',
            goals: 0,
            assists: 1,
            shots: 1,
            passesCompleted: 14,
            passesAttempted: 16,
            interceptions: 4,
            saves: 0,
            rating: 7.7,
          },
          player_05: {
            playerId: 'player_05',
            name: 'Nastya Abramovic',
            shortName: 'Abramovic',
            role: 'GK',
            goals: 0,
            assists: 0,
            shots: 0,
            passesCompleted: 9,
            passesAttempted: 10,
            interceptions: 0,
            saves: 4,
            rating: 7.5,
          },
        },
      },
      INITIAL_GAME_STATE.team.players
    );

    expect(debrief.zoneMeters).toHaveLength(4);
    expect(debrief.zoneMeters[0]?.attribute).toBe('passing');
    expect(debrief.zoneMeters[0]?.halftimeShift).toBe('flipped_for');
    expect(debrief.zoneMeters[0]?.verdict).toBe('Edge Ours');
    expect(debrief.zoneMeters[2]?.verdict).toBe('Dominant');
    expect(debrief.zoneMeters[3]?.verdict).toBe('Exposed');
    expect(debrief.halftimeShiftNote).toContain('midfield');
    expect(debrief.filmNotes.length).toBeGreaterThanOrEqual(2);
    expect(debrief.playerCallouts.some((c) => c.includes('Giovanna'))).toBe(true);
    expect(debrief.playerCallouts.some((c) => c.includes('Sofia'))).toBe(true);
    expect(debrief.playerCallouts.some((c) => c.includes('Nastya'))).toBe(true);

    const combinedText = [
      debrief.headline,
      debrief.halftimeShiftNote ?? '',
      ...debrief.filmNotes,
      ...debrief.playerCallouts,
      debrief.nextPracticeFocus,
    ].join(' ');

    expect(combinedText).not.toMatch(/\/100|\bvs\s+\d+|\(\-\d+|\b\d+\s+of\s+\d+\b/);
  });

  it('shuffles non-boss fixtures per run and applies weekly court condition modifiers', () => {
    const makeSeededRng = (seedStart: number) => {
      let s = seedStart;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 0xffffffff;
      };
    };

    const runA = generateRunFixtureCalendar(makeSeededRng(101));
    const runB = generateRunFixtureCalendar(makeSeededRng(2029));

    expect(runA).toHaveLength(12);
    expect(runB).toHaveLength(12);
    // Story & board boss milestones stay anchored in Weeks 2, 4, 6, 11, and 12
    expect(getScheduledFixtureForWeek(2, runA).opponentName).toBe('Instituto San Telmo');
    expect(getScheduledFixtureForWeek(4, runA).opponentName).toBe('Atlético Estrela');
    expect(getScheduledFixtureForWeek(6, runA).opponentName).toBe('Accademia Bastione');
    expect(getScheduledFixtureForWeek(11, runA).opponentName).toBe('Académie Clairmont');
    expect(getScheduledFixtureForWeek(12, runA).opponentName).toBe('Kronstadt');
    expect(getScheduledFixtureForWeek(2, runB).opponentName).toBe('Instituto San Telmo');
    expect(getScheduledFixtureForWeek(12, runB).opponentName).toBe('Kronstadt');

    // Different run seeds vary opponent order/clubs
    const namesA = runA.map((f) => `${f.opponentName}:${f.favoredTactic}`).join('|');
    const namesB = runB.map((f) => `${f.opponentName}:${f.favoredTactic}`).join('|');
    expect(namesA).not.toBe(namesB);

    // Court conditions avoid back-to-back repeats and always spotlight Week 12 Finale
    const wk2Cond = rollWeeklyCourtCondition(2, () => 0.25, 'slick_hardwood');
    expect(wk2Cond in COURT_CONDITIONS_CATALOG).toBe(true);
    expect(wk2Cond).not.toBe('slick_hardwood');
    expect(rollWeeklyCourtCondition(12, () => 0.1)).toBe('tv_spotlight');

    // Court conditions affect tactical zone preview cleanly
    const baseZones = computeSquadZonePreview(
      INITIAL_GAME_STATE.team.players,
      '1-2-2',
      'Balanced',
      { courtConditionId: 'standard_hardwood' }
    );
    const slickZones = computeSquadZonePreview(
      INITIAL_GAME_STATE.team.players,
      '1-2-2',
      'Balanced',
      { courtConditionId: 'slick_hardwood' }
    );
    expect(slickZones.midfield).toBeGreaterThanOrEqual(baseZones.midfield);
    expect(slickZones.pace).toBeGreaterThanOrEqual(baseZones.pace);
  });

  it('defaults the CharacterStage featuredPlayerId back to the active captain across training, matches, week advances, captain swaps, and loads', () => {
    // Select Nara (player_02) as route captain
    let state = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_ROUTE_CAPTAIN',
      payload: { playerId: 'player_02' },
    });
    expect(state.featuredPlayerId).toBe('player_02');

    // Player temporarily inspects Nastya (player_05) mid-week
    state = gameReducer(state, {
      type: 'SET_FEATURED_PLAYER',
      payload: { playerId: 'player_05' },
    });
    expect(state.featuredPlayerId).toBe('player_05');

    // Completing final training slot into Sunday Matchday Prep snaps visualizer back to captain
    state = gameReducer(state, { type: 'RUN_WEEKLY_CAMP' });
    state = gameReducer(state, { type: 'RUN_WEEKLY_CAMP' });
    state = gameReducer(state, { type: 'RUN_WEEKLY_CAMP' });
    expect(state.hasRunCampThisWeek).toBe(true);
    expect(state.featuredPlayerId).toBe('player_02');

    // Inspecting Sofia in pre-match prep resets back to captain at Sunday Kickoff
    state = gameReducer(state, {
      type: 'SET_FEATURED_PLAYER',
      payload: { playerId: 'player_03' },
    });
    state = gameReducer(state, { type: 'START_HALFTIME_MATCH' });
    expect(state.featuredPlayerId).toBe('player_02');

    // Finish match, inspect Mara in post-match, then advance to next Training week -> snaps to captain
    state = gameReducer(state, {
      type: 'FINISH_HALFTIME_MATCH',
      payload: {
        tactic: 'Balanced',
        formation: '1-2-2',
        captainRally: false,
      },
    });
    state = gameReducer(state, {
      type: 'SET_FEATURED_PLAYER',
      payload: { playerId: 'player_04' },
    });
    state = gameReducer(state, { type: 'ADVANCE_WEEK' });
    expect(state.week).toBe(2);
    expect(state.featuredPlayerId).toBe('player_02');

    // Appointing a new captain in Roster also focuses that captain
    state = gameReducer(state, {
      type: 'SET_CAPTAIN',
      payload: { playerId: 'player_03' },
    });
    expect(state.featuredPlayerId).toBe('player_03');

    // Loading an older save that left a non-captain featured still defaults to the active captain
    const loaded = gameReducer(INITIAL_GAME_STATE, {
      type: 'LOAD_GAME_STATE',
      payload: {
        state: {
          ...state,
          featuredPlayerId: 'player_05',
        },
      },
    });
    expect(loaded.featuredPlayerId).toBe('player_03');
  });

  it('draws random non-repeating tracks without playing the previous song, stem twin, or fixed jukebox order', () => {
    const rotBag = { current: [] as OstTrackId[] };
    const picks: OstTrackId[] = [];
    let avoid: OstTrackId = 'giovanna_inst';

    for (let i = 0; i < ROTATION_TRACK_IDS.length; i++) {
      const next = pickNextFromRandomBag(rotBag, ROTATION_TRACK_IDS, avoid);
      expect(next).not.toBe(avoid);
      expect(areSameSongStems(next, avoid)).toBe(false);
      picks.push(next);
      avoid = next;
    }

    // All tracks in the rotation pool are distinct choices (bag never repeats mid-cycle)
    expect(new Set(picks).size).toBeGreaterThanOrEqual(ROTATION_TRACK_IDS.length - 1);

    // Same-song vocal/instrumental stems are excluded when advancing Jukebox bag
    const jukeboxBag = { current: ['giovanna_vocal'] as OstTrackId[] };
    const afterInst = pickNextFromRandomBag(
      jukeboxBag,
      JUKEBOX_PLAYLIST_ORDER,
      'giovanna_inst'
    );
    expect(afterInst).not.toBe('giovanna_inst');
    expect(afterInst).not.toBe('giovanna_vocal');

    // Jukebox progression across a full cycle does not follow fixed JUKEBOX_PLAYLIST_ORDER
    const multiBag = { current: [] as OstTrackId[] };
    const jukeboxDraws: OstTrackId[] = [];
    let prevTrack: OstTrackId = JUKEBOX_PLAYLIST_ORDER[0]!;
    for (let i = 0; i < JUKEBOX_PLAYLIST_ORDER.length; i++) {
      const drawn = pickNextFromRandomBag(
        multiBag,
        JUKEBOX_PLAYLIST_ORDER,
        prevTrack
      );
      expect(drawn).not.toBe(prevTrack);
      expect(areSameSongGroup(drawn, prevTrack)).toBe(false);
      jukeboxDraws.push(drawn);
      prevTrack = drawn;
    }
    expect(jukeboxDraws).not.toEqual(JUKEBOX_PLAYLIST_ORDER);
    expect(new Set(jukeboxDraws).size).toBeGreaterThanOrEqual(
      JUKEBOX_PLAYLIST_ORDER.length - 2
    );

    // Sofia's 4 takes occupy only 1 slot in both Jukebox & auto-rotation bags and roll 25% each
    expect(
      JUKEBOX_PLAYLIST_ORDER.filter((id) =>
        SOFIA_PIZZO_NERO_VARIANTS.includes(id)
      )
    ).toHaveLength(1);
    expect(
      ROTATION_TRACK_IDS.filter((id) => SOFIA_PIZZO_NERO_VARIANTS.includes(id))
    ).toHaveLength(1);
    expect(ROTATION_TRACK_IDS).toEqual(
      expect.arrayContaining([
        'nara_buenos_aires',
        'giovanna_caixinha',
        'mara_strobos',
        'sofia_black_lace_1111',
        'nastya_luchshaya_glupost',
      ])
    );
    expect(
      areSameSongGroup('sofia_black_lace_1111', 'sofia_pizzo_nero_2222')
    ).toBe(true);
    expect(
      areSameSongStems('sofia_black_lace_1111', 'sofia_pizzo_nero_2222')
    ).toBe(false);

    const sofiaRolls = [0.05, 0.3, 0.55, 0.8].map((r) => {
      const bag = { current: ['sofia_black_lace_1111'] as OstTrackId[] };
      return pickNextFromRandomBag(
        bag,
        ['sofia_black_lace_1111'],
        'risen_angel',
        () => r
      );
    });
    expect(sofiaRolls).toEqual([
      'sofia_black_lace_1111',
      'sofia_pizzo_nero_1111',
      'sofia_pizzo_nero_2222',
      'sofia_pizzo_nero_3333',
    ]);
    expect(pickRandomSofiaTake(() => 0.76)).toBe('sofia_pizzo_nero_3333');
  });

  it('keeps Giovanna instrumental theme through captain select and transitions into each chosen captain theme in Chapter 1', () => {
    const endOfPrologueCue = inferStoryAudioCue(
      OPENING_PROLOGUE_SCENE,
      OPENING_PROLOGUE_SCENE.beats.length - 1
    );
    expect(endOfPrologueCue.trackId).toBe('giovanna_inst');

    const routeOpeners: Array<[string, (typeof NARA_ROUTE_SCENES)[number], OstTrackId]> = [
      ['player_01', GIOVANNA_ROUTE_SCENES[0]!, 'giovanna_inst'],
      ['player_02', NARA_ROUTE_SCENES[0]!, 'nara_inst'],
      ['player_03', SOFIA_ROUTE_SCENES[0]!, 'sofia_inst'],
      ['player_04', MARA_ROUTE_SCENES[0]!, 'mara_inst'],
      ['player_05', NASTYA_ROUTE_SCENES[0]!, 'nastya_inst'],
    ];

    for (const [captainId, openingScene, expectedTrack] of routeOpeners) {
      const cue = inferStoryAudioCue(openingScene, 0);
      expect(cue.mood).toBe('character_inst');
      expect(resolveMoodToTrack(cue.mood, captainId)).toBe(expectedTrack);
    }

    // Context-aware BGM rotation splits soft chill hub songs from upbeat/aggressive match hype songs
    expect(HUB_ROTATION_TRACK_IDS).toEqual(
      expect.arrayContaining([
        'seamless',
        'nara_vocal',
        'mara_vocal',
        'sofia_vocal',
        'nara_buenos_aires',
        'giovanna_caixinha',
        'rosario',
        'boulevard',
      ])
    );
    expect(HUB_ROTATION_TRACK_IDS).not.toContain('nastya_vocal');
    expect(HUB_ROTATION_TRACK_IDS).not.toContain('selfconsciousness');

    expect(MATCH_ROTATION_TRACK_IDS).toEqual(
      expect.arrayContaining([
        'giovanna_vocal',
        'nastya_vocal',
        'mara_strobos',
        'sofia_black_lace_1111',
        'nastya_luchshaya_glupost',
        'risen_angel',
        'ponto_de_virada',
      ])
    );
    for (const slowOrDarkTrack of [
      'nara_vocal',
      'sofia_vocal',
      'mara_vocal',
      'rosario',
      'selfconsciousness',
      'seamless',
      'boulevard',
    ] as OstTrackId[]) {
      expect(MATCH_ROTATION_TRACK_IDS).not.toContain(slowOrDarkTrack);
      expect(isTrackEligibleForPool(slowOrDarkTrack, MATCH_ROTATION_TRACK_IDS)).toBe(false);
      for (const captainId of [
        'player_01',
        'player_02',
        'player_03',
        'player_04',
        'player_05',
      ]) {
        const matchPool = getFilteredRotationTracks(captainId, false, 'match');
        expect(matchPool).not.toContain(slowOrDarkTrack);
        expect(isTrackEligibleForPool(slowOrDarkTrack, matchPool)).toBe(false);
      }
    }
    expect(
      isTrackEligibleForPool('sofia_pizzo_nero_2222', MATCH_ROTATION_TRACK_IDS)
    ).toBe(true);
    expect(
      isTrackEligibleForPool('nara_no_se_mira_atras', HUB_ROTATION_TRACK_IDS)
    ).toBe(true);
    expect(
      isTrackEligibleForPool('giovanna_inst', MATCH_ROTATION_TRACK_IDS)
    ).toBe(false);

    // Each captain uses an exclusive curated playlist (vocal themes + route-fit tracks, keeping instrumentals out of rotation)
    const gioFilteredHub = getFilteredRotationTracks('player_01', false, 'daily');
    const gioFilteredMatch = getFilteredRotationTracks('player_01', false, 'match');
    const naraRoutePool = getRouteEligibleRotationTracks('player_02');
    const sofiaRoutePool = getRouteEligibleRotationTracks('player_03');
    const maraRoutePool = getRouteEligibleRotationTracks('player_04');
    const nastyaFilteredMatch = getFilteredRotationTracks('player_05', false, 'match');

    expect(gioFilteredHub).toEqual(CAPTAIN_PLAYLISTS.player_01.daily);
    expect(gioFilteredMatch).toEqual(CAPTAIN_PLAYLISTS.player_01.match);
    expect(gioFilteredHub).toContain('giovanna_vocal');
    expect(gioFilteredHub).not.toContain('giovanna_inst');
    expect(gioFilteredMatch).toContain('giovanna_vocal');
    expect(gioFilteredMatch).not.toContain('nastya_vocal');

    expect(naraRoutePool).not.toContain('nara_inst');
    expect(naraRoutePool).toContain('nara_vocal');
    expect(naraRoutePool).toContain('nara_buenos_aires');
    expect(naraRoutePool).not.toContain('mara_strobos');
    expect(naraRoutePool).not.toContain('sofia_black_lace_1111');

    expect(sofiaRoutePool).not.toContain('seamless');
    expect(sofiaRoutePool).toContain('boulevard');
    expect(sofiaRoutePool).toContain('selfconsciousness');
    expect(isTrackEligibleForPool('sofia_pizzo_nero_2222', sofiaRoutePool)).toBe(true);

    expect(maraRoutePool).toContain('mara_strobos');
    expect(isTrackEligibleForPool('mara_under_neon_skies', maraRoutePool)).toBe(true);
    expect(maraRoutePool).not.toContain('seamless');

    expect(nastyaFilteredMatch).toContain('nastya_vocal');
    expect(nastyaFilteredMatch).toContain('nastya_luchshaya_glupost');
    expect(getCaptainFinalFollowups('player_03')).toEqual(CAPTAIN_PLAYLISTS.player_03.match);
    expect(resolveMoodToTrack('tense', 'player_03')).toBe('selfconsciousness');
    expect(getFilteredJukeboxPlaylist('player_01', false)).toEqual(JUKEBOX_PLAYLIST_ORDER);

    // Epilogues resolve to each chosen captain's vocal theme
    for (const entry of CHAMPION_EPILOGUE_SCENES) {
      const cue = inferStoryAudioCue(entry.scene, 0);
      expect(cue.mood).toBe('character_vocal');
      expect(resolveMoodToTrack(cue.mood, entry.captainId)).toBe(
        resolveCaptainTrackId(entry.captainId, 'vocal')
      );
    }

    // Pre-match to Match transition selects a vibe-matched track in the active Match pool (e.g. Rosario -> Risen Angel)
    const matchBag = { current: [] as OstTrackId[] };
    expect(
      pickVibeMatchedMatchTrack(matchBag, MATCH_ROTATION_TRACK_IDS, 'rosario')
    ).toBe('risen_angel');
    for (const cid of ['player_01', 'player_02', 'player_03', 'player_04', 'player_05']) {
      const capMatch = getFilteredRotationTracks(cid, false, 'match');
      expect(capMatch).not.toContain('rosario');
      expect(
        pickVibeMatchedMatchTrack({ current: [] }, capMatch, 'rosario')
      ).toBe('risen_angel');
    }
    expect(
      pickVibeMatchedMatchTrack(
        { current: [] },
        getFilteredRotationTracks('player_04', false, 'match'),
        'boulevard',
        () => 0
      )
    ).toBe('mara_strobos');
    expect(
      pickVibeMatchedMatchTrack(
        { current: [] },
        getFilteredRotationTracks('player_02', false, 'match'),
        'nara_buenos_aires'
      )
    ).toBe('ponto_de_virada');
  });

  it('marks pending champion epilogue scenes as seen when COMPLETE_STORY_SCENE is dispatched', () => {
    const championState = {
      ...INITIAL_GAME_STATE,
      week: 12,
      campaignStatus: 'champion' as const,
      hasCompletedOpeningPrologue: true,
      hasSelectedRouteCaptain: true,
      routeCaptainId: 'player_01',
      seenStorySceneIds: [],
    };
    const after = gameReducer(championState, {
      type: 'COMPLETE_STORY_SCENE',
      payload: { sceneId: 'epilogue_gio_champion', moraleDelta: 5 },
    });
    expect(after.seenStorySceneIds).toContain('epilogue_gio_champion');
  });

  it('starts below the cheapest facility upgrade cost and keeps Week 1 opener forgiving', () => {
    const cheapestUpgradeCost = Math.min(
      ...FACILITY_CATALOG.filter((f) => f.cost > 0).map((f) => f.cost)
    );
    expect(INITIAL_GAME_STATE.team.funds).toBeLessThan(cheapestUpgradeCost);

    const wk1 = SEASON_FIXTURE_CALENDAR.find((f) => f.week === 1);
    expect(wk1).toBeDefined();
    expect(wk1!.opponentRating).toBeLessThanOrEqual(22);
  });

  it('pairs each boss exclusively with her own mob + captain banter, and uses Amelia matchup briefings for coachless teams', () => {
    const explicitTacticLeak = /\b(Attacking|Counter|Balanced|1-2-2|1-1-2-1|1-2-1-1|1-1-1-2)\b/;
    const captainIds = ['player_01', 'player_02', 'player_03', 'player_04', 'player_05'];
    const captainRepliesByCaptain: Record<string, string[]> = {
      player_01: [],
      player_02: [],
      player_03: [],
      player_04: [],
      player_05: [],
    };

    for (let wk = 1; wk <= 12; wk += 1) {
      const fixture = getScheduledFixtureForWeek(wk, INITIAL_GAME_STATE.seasonFixtures);
      const expectedBoss = RIVAL_BOSS_PROFILES[wk];

      if (expectedBoss) {
        for (const capId of captainIds) {
          const players = INITIAL_GAME_STATE.team.players.map((p) => ({
            ...p,
            isCaptain: p.id === capId,
          }));
          const scene = getPreMatchEncounterScene(
            {
              ...INITIAL_GAME_STATE,
              week: wk,
              routeCaptainId: capId,
              team: { ...INITIAL_GAME_STATE.team, players },
            },
            fixture
          )!;
          const beats = scene.beats;
          expect(scene.title).toContain(expectedBoss.name);
          expect(scene.trackId).toBe(expectedBoss.trackId);
          expect(inferStoryAudioCue(scene, 0).trackId).toBe(expectedBoss.trackId);
          expect(inferStoryAudioCue(scene, 0).mood).not.toBe('rotation');
          expect(beats[0]!.speakerName).toBe('Coach (Narrator)');
          expect(
            beats.some((b) => b.avatarKey === expectedBoss.avatarKey)
          ).toBe(true);

          const narratorBeat = beats.find((b) => b.speakerName === 'Coach (Narrator)');
          expect(narratorBeat).toBeDefined();
          expect(explicitTacticLeak.test(narratorBeat!.text)).toBe(false);

          // Mob matches ONLY this boss and banters directly with the active captain after coaches finish
          const mobBeat = beats[beats.length - 2]!;
          const capBeat = beats[beats.length - 1]!;
          const cap = players.find((p) => p.id === capId)!;
          expect(mobBeat.avatarKey).toBe(expectedBoss.mobAvatarKey);
          expect(beats.indexOf(mobBeat)).toBeGreaterThan(beats.indexOf(narratorBeat!));
          expect(capBeat.speakerName).toBe(cap.name);
          expect(capBeat.avatarKey).toBe(cap.avatarKey);
          captainRepliesByCaptain[capId]!.push(capBeat.text);

          for (const beat of beats) {
            expect(beat.text).not.toContain('—');
            expect(/\bWeek\s+\d+\b/i.test(beat.text)).toBe(false);
          }
        }
      } else {
        const scene = getPreMatchEncounterScene(
          { ...INITIAL_GAME_STATE, week: wk },
          fixture
        )!;
        const beats = scene.beats;
        expect(beats[0]!.speakerName).toBe('Amelia');
        expect(beats[0]!.avatarKey).toBe('avatar_amelia_advisor');
        expect(beats.some((b) => Boolean(b.avatarKey?.startsWith('avatar_mob_')))).toBe(false);
        const narratorBeat = beats.find((b) => b.speakerName === 'Coach (Narrator)');
        expect(narratorBeat).toBeDefined();
        expect(explicitTacticLeak.test(narratorBeat!.text)).toBe(false);
        for (const beat of beats) {
          expect(beat.text).not.toContain('—');
          expect(/\bWeek\s+\d+\b/i.test(beat.text)).toBe(false);
        }
      }
    }

    for (const capId of captainIds) {
      expect(new Set(captainRepliesByCaptain[capId]).size).toBe(5);
    }

    // Triggers before Match Prep once Mon-Fri training completes, and clears once seen
    const beforeCampDone: GameState = {
      ...INITIAL_GAME_STATE,
      hasCompletedOpeningPrologue: true,
      hasSelectedRouteCaptain: true,
      hasRunCampThisWeek: false,
    };
    expect(getPendingPreMatchEncounter(beforeCampDone)).toBeNull();

    const beforeMatchPrep: GameState = {
      ...beforeCampDone,
      hasRunCampThisWeek: true,
      hasPlayedMatchThisWeek: false,
    };
    const pendingWk1 = getPendingPreMatchEncounter(beforeMatchPrep);
    expect(pendingWk1).not.toBeNull();

    const completed = gameReducer(beforeMatchPrep, {
      type: 'COMPLETE_STORY_SCENE',
      payload: { sceneId: pendingWk1!.id },
    });
    expect(completed.seenStorySceneIds).toContain(pendingWk1!.id);
    expect(getPendingPreMatchEncounter(completed)).toBeNull();
  });

  it('handles pre-season onboarding save migration, 1-drill friendly flow, and clean Week 1 reset', () => {
    // 1. Older saves without onboardingStep default cleanly to 'done'
    const legacySave = { ...INITIAL_GAME_STATE };
    delete (legacySave as Partial<GameState>).onboardingStep;
    const parsedLegacy = parseImportedSavePayload(JSON.stringify(legacySave));
    expect(parsedLegacy.ok).toBe(true);
    if (parsedLegacy.ok) {
      expect(parsedLegacy.state.onboardingStep).toBe('done');
    }

    // 2. Starting tutorial snapshots baseline and advances to scout_preview, then steps through training tour
    let s = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_ROUTE_CAPTAIN',
      payload: { playerId: 'player_02' },
    });
    const baselineFunds = s.team.funds;
    const baselineStamina = s.team.players.map((p) => p.status.stamina);

    s = gameReducer(s, { type: 'START_ONBOARDING_TUTORIAL' });
    expect(s.onboardingStep).toBe('scout_preview');
    expect(s.onboardingBaseline).not.toBeNull();

    const expectedTrainingTour = [
      'stat_attack',
      'stat_defense',
      'stat_technique',
      'stat_captaincy_1',
      'stat_captaincy_2',
      'drill_pick',
      'drill_energy_1',
      'drill_energy_2',
      'drill_ready',
    ] as const;
    for (const nextStep of expectedTrainingTour) {
      s = gameReducer(s, { type: 'ADVANCE_ONBOARDING_STEP' });
      expect(s.onboardingStep).toBe(nextStep);
    }

    // 3. Running 1 warm-up drill advances directly to friendly_stance without requiring 3 slots
    s = gameReducer(s, { type: 'RUN_WEEKLY_CAMP' });
    expect(s.onboardingStep).toBe('friendly_stance');
    expect(s.trainingSlotsUsedThisWeek).toBe(1);

    // 4. Switching formation & starting friendly match skips official slots and sets Attacking for 2nd half
    s = gameReducer(s, {
      type: 'SET_TACTICS',
      payload: { tacticalStyle: 'Attacking', formation: '1-1-2-1' },
    });
    s = gameReducer(s, {
      type: 'START_HALFTIME_MATCH',
      payload: { isFriendlyTutorial: true },
    });
    expect(s.onboardingStep).toBe('friendly_ht');
    expect(s.halftimeState?.isOfficial).toBe(false);
    expect(s.halftimeState?.isFriendlyTutorial).toBe(true);
    expect(s.halftimeState?.opponentTactic).toBe('Attacking');

    // 5. Finishing friendly transitions to friendly_ft, then friendly_ft_2, awards 0 league points, and does not touch matchHistory
    s = gameReducer(s, {
      type: 'FINISH_HALFTIME_MATCH',
      payload: { tactic: 'Counter', formation: '1-1-2-1', captainRally: false },
    });
    expect(s.onboardingStep).toBe('friendly_ft');
    s = gameReducer(s, { type: 'ADVANCE_ONBOARDING_STEP' });
    expect(s.onboardingStep).toBe('friendly_ft_2');
    expect(s.leaguePoints).toBe(0);
    expect(s.matchHistory).toHaveLength(0);
    expect(s.performanceHistory).toHaveLength(1);
    expect(s.hasPlayedMatchThisWeek).toBe(false);

    // 6. Finishing tutorial restores Week 1 funds/stamina/slots while keeping captain & formation and resetting stage focus to captain
    s = gameReducer(s, {
      type: 'SET_FEATURED_PLAYER',
      payload: { playerId: 'player_04' },
    });
    s = gameReducer(s, { type: 'FINISH_ONBOARDING_TUTORIAL' });
    expect(s.onboardingStep).toBe('done');
    expect(s.featuredPlayerId).toBe('player_02');
    expect(s.onboardingBaseline).toBeNull();
    expect(s.week).toBe(1);
    expect(s.trainingSlotsUsedThisWeek).toBe(0);
    expect(s.hasRunCampThisWeek).toBe(false);
    expect(s.hasPlayedMatchThisWeek).toBe(false);
    expect(s.team.funds).toBe(baselineFunds);
    expect(s.team.formation).toBe('1-1-2-1');
    expect(s.routeCaptainId).toBe('player_02');
    expect(s.team.players.map((p) => p.status.stamina)).toEqual(baselineStamina);

    // 7. Regression: Nastya's Week 1 skit (which triggers on trainingSlotsUsedThisWeek >= 1)
    // must NOT hijack the pre-season onboarding match before FINISH_ONBOARDING_TUTORIAL
    let nastya = gameReducer(INITIAL_GAME_STATE, {
      type: 'SELECT_ROUTE_CAPTAIN',
      payload: { playerId: 'player_05' },
    });
    expect(getPendingRouteStoryScene(nastya)?.id).toBe('story_nastya_prologue');
    nastya = gameReducer(nastya, {
      type: 'COMPLETE_STORY_SCENE',
      payload: { sceneId: 'story_nastya_prologue' },
    });
    nastya = gameReducer(nastya, { type: 'START_ONBOARDING_TUTORIAL' });
    nastya = gameReducer(nastya, {
      type: 'ADVANCE_ONBOARDING_STEP',
      payload: { step: 'drill_ready' },
    });
    nastya = gameReducer(nastya, { type: 'RUN_WEEKLY_CAMP' });
    expect(nastya.onboardingStep).toBe('friendly_stance');
    expect(nastya.trainingSlotsUsedThisWeek).toBe(1);
    expect(getPendingRouteStoryScene(nastya)).toBeNull();

    // Once onboarding finishes, real Week 1 training unlocks Nastya's skit normally
    nastya = gameReducer(nastya, { type: 'FINISH_ONBOARDING_TUTORIAL' });
    expect(getPendingRouteStoryScene(nastya)).toBeNull();
    nastya = gameReducer(nastya, { type: 'RUN_WEEKLY_CAMP' });
    expect(getPendingRouteStoryScene(nastya)?.id).toBe('story_nastya_skit_w1_blackwing7');
  });

  it('applies Story vs Tactical difficulty modifiers and Week 9 cutoff thresholds cleanly', () => {
    const storyCfg = getDifficultyConfig('story');
    const tacticalCfg = getDifficultyConfig('tactical');
    expect(storyCfg.cutoffPoints).toBe(12);
    expect(tacticalCfg.cutoffPoints).toBe(18);
    expect(storyCfg.opponentScale).toBe(0.88);
    expect(tacticalCfg.opponentScale).toBe(1.0);
    expect(storyCfg.injuryEnabled).toBe(false);
    expect(tacticalCfg.injuryEnabled).toBe(true);
    expect(storyCfg.statGainMult).toBe(1.25);
    expect(tacticalCfg.statGainMult).toBe(1.0);

    const tiredPlayers = INITIAL_GAME_STATE.team.players.map((p) => ({
      ...p,
      status: { ...p.status, stamina: 42 },
    }));
    const atkCamp = SQUAD_CAMP_OPTIONS.find((c) => c.id === 'camp_attack')!;
    const storyFail = calculateCampFailureChance(tiredPlayers, atkCamp, [], null, 'story');
    const tacticalFail = calculateCampFailureChance(tiredPlayers, atkCamp, [], null, 'tactical');
    expect(storyFail).toBeLessThan(tacticalFail);

    const week9Seed: GameState = {
      ...INITIAL_GAME_STATE,
      week: 9,
      leaguePoints: 14,
      hasRunCampThisWeek: true,
      hasPlayedMatchThisWeek: true,
      matchHistory: [INITIAL_GAME_STATE.performanceHistory[0]!].filter(Boolean).length > 0
        ? INITIAL_GAME_STATE.performanceHistory
        : [
            {
              id: 'm_w9',
              eventName: 'Week 9',
              week: 9,
              participatingPlayerIds: [],
              opponentRating: 45,
              tactic: 'Balanced',
              formation: '1-2-2',
              teamRating: 50,
              goalsFor: 2,
              goalsAgainst: 1,
              pointsEarned: 3,
              score: 75,
              crowdReaction: 'electric',
              statChecks: [],
              logMessages: [],
              rewards: {
                fundsEarned: 5000,
                fansGained: 50,
                reputationDelta: 3,
                pointsEarned: 3,
              },
            },
          ],
    };

    const advancedStory = gameReducer(week9Seed, {
      type: 'ADVANCE_WEEK',
      payload: { difficulty: 'story' },
    });
    expect(advancedStory.campaignStatus).toBe('in_progress');
    expect(advancedStory.week).toBe(10);

    const advancedTactical = gameReducer(week9Seed, {
      type: 'ADVANCE_WEEK',
      payload: { difficulty: 'tactical' },
    });
    expect(advancedTactical.campaignStatus).toBe('eliminated');
    expect(advancedTactical.campaignOutcomeReason).toContain('18+');
  });

  it('stores difficulty per save, enforces one-way step-down to Story, and reads state.difficulty by default', () => {
    const storyRun = gameReducer(INITIAL_GAME_STATE, {
      type: 'RESET_GAME',
      payload: { difficulty: 'story' },
    });
    expect(storyRun.difficulty).toBe('story');

    const tacticalRun = gameReducer(INITIAL_GAME_STATE, {
      type: 'RESET_GAME',
      payload: { difficulty: 'tactical' },
    });
    expect(tacticalRun.difficulty).toBe('tactical');

    // One-way step-down: Tactical -> Story works; Story -> Story is a no-op
    const steppedDown = gameReducer(tacticalRun, {
      type: 'STEP_DOWN_TO_STORY',
    });
    expect(steppedDown.difficulty).toBe('story');
    expect(gameReducer(steppedDown, { type: 'STEP_DOWN_TO_STORY' })).toBe(
      steppedDown
    );

    // Save migration preserves explicit difficulty and defaults legacy saves to 'tactical'
    const loadedStory = gameReducer(INITIAL_GAME_STATE, {
      type: 'LOAD_GAME_STATE',
      payload: { state: storyRun },
    });
    expect(loadedStory.difficulty).toBe('story');

    const legacyWithoutDifficulty = { ...storyRun } as Partial<GameState>;
    delete legacyWithoutDifficulty.difficulty;
    const loadedLegacy = gameReducer(INITIAL_GAME_STATE, {
      type: 'LOAD_GAME_STATE',
      payload: { state: legacyWithoutDifficulty as GameState },
    });
    expect(loadedLegacy.difficulty).toBe('tactical');

    // ADVANCE_WEEK without explicit payload.difficulty respects state.difficulty
    const week9Base: GameState = {
      ...INITIAL_GAME_STATE,
      week: 9,
      leaguePoints: 14,
      hasRunCampThisWeek: true,
      hasPlayedMatchThisWeek: true,
      matchHistory: [
        {
          id: 'm_w9_cutoff_test',
          eventName: 'Week 9',
          week: 9,
          participatingPlayerIds: [],
          opponentRating: 45,
          tactic: 'Balanced',
          formation: '1-2-2',
          teamRating: 50,
          goalsFor: 2,
          goalsAgainst: 1,
          pointsEarned: 3,
          score: 75,
          crowdReaction: 'electric',
          statChecks: [],
          logMessages: [],
          rewards: {
            fundsEarned: 5000,
            fansGained: 50,
            reputationDelta: 3,
            pointsEarned: 3,
          },
        },
      ],
    };
    const storyWeek10 = gameReducer(
      { ...week9Base, difficulty: 'story' },
      { type: 'ADVANCE_WEEK' }
    );
    expect(storyWeek10.campaignStatus).toBe('in_progress');
    expect(storyWeek10.week).toBe(10);

    const tacticalElim = gameReducer(
      { ...week9Base, difficulty: 'tactical' },
      { type: 'ADVANCE_WEEK' }
    );
    expect(tacticalElim.campaignStatus).toBe('eliminated');
    expect(tacticalElim.campaignOutcomeReason).toContain('18+');
  });
});

