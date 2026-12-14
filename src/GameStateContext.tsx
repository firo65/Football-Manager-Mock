import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from 'react';
import {
  AttributeKey,
  CampaignStatus,
  CaptainEvent,
  CaptainMilestone,
  CourtConditionId,
  DAYS_OF_WEEK,
  DayOfWeek,
  DrillRiskTier,
  EventMatchBonus,
  FacilityId,
  FormationType,
  GameDifficulty,
  HalftimeMatchState,
  isGoalkeeperPlayer,
  LegacySpark,
  MatchPrepId,
  MatchResult,
  OnboardingStepId,
  OpponentZoneRatings,
  Player,
  PlayerPosition,
  PlayerStatus,
  ScheduleTask,
  SEASON_LENGTH,
  SquadCampId,
  TacticalStyle,
  Team,
  TrainingRegimeId,
  WEEKLY_SLOT_LABELS,
  WEEKLY_TRAINING_SLOTS,
  WeeklyCampSpotlight,
  WeeklyDaySchedule,
  WeeklyFixtureDefinition,
  WeeklyTurnSummary,
} from './types';
import { useGameSettings } from './GameSettingsContext';
import type { MicroSkitOutcome, StoryScene } from './story/naraStory';
import { getPreMatchEncounterScene } from './story/preMatchEncounters';
import {
  getActiveRouteInfo,
  getPendingChampionEpilogueScene,
  getPendingGameOverScene,
  resolveRouteCaptainId,
} from './story/routeRegistry';
import { rollBetweenTrainingMicroSkit } from './story/trainingMicroSkits';
import {
  COURT_CONDITIONS_CATALOG,
  DEFAULT_SCHEDULE_TASKS,
  derivePlayerMood,
  FACILITY_CATALOG,
  generateRunFixtureCalendar,
  getScheduledFixtureForWeek,
  INITIAL_CAPTAIN_MILESTONES,
  INITIAL_MATCH_HISTORY,
  INITIAL_TEAM,
  MATCH_PREP_OPTIONS,
  PRESEASON_FRIENDLY_FIXTURE,
  rollWeeklyCourtCondition,
  SEASON_FIXTURE_CALENDAR,
  SQUAD_CAMP_OPTIONS,
} from './mockData';
import {
  applyCaptainEventChoice,
  applyPrimaryAttributeBoost,
  applyTrainingFailurePenalty,
  autoAssignPlayersToFormation,
  buildScheduleFromRegime,
  calculateCampFailureChance,
  calculateDiminishingStatGain,
  calculateEffectiveFailureChance,
  calculateExpectedOpponentRating,
  calculatePlayerPositionalRating,
  calculateScaledOpponentRating,
  clamp0To100,
  DEFAULT_WEEK1_SPOTLIGHTS,
  detectPlayerRegime,
  estimateMatchWinProbability,
  evaluateCampaignRun,
  evaluateMilestones,
  evaluatePerformance,
  evaluatePlayerTraits,
  evaluateTacticalSynergy,
  getCaptainBuffMultipliers,
  getDifficultyConfig,
  getFormationMatchupMultiplier,
  getPlayerConditionSummary,
  getRoleTrainingMultiplier,
  getSquadEnergySummary,
  getTacticalStanceEnergyProfile,
  hasPlayerTrait,
  PLAYER_TRAIT_CATALOG,
  processSquadCampWeek,
  processWeeklySchedule,
  resolveCourtConditionModifiers,
  resolveSecondHalf,
  rollWeeklyCampSpotlights,
  simulateFirstHalf,
  simulateMatch,
} from './simulationEngine';

export {
  applyCaptainEventChoice,
  applyTrainingFailurePenalty,
  buildScheduleFromRegime,
  calculateCampFailureChance,
  calculateDiminishingStatGain,
  calculateEffectiveFailureChance,
  calculateExpectedOpponentRating,
  calculatePlayerPositionalRating,
  calculateScaledOpponentRating,
  clamp0To100,
  COURT_CONDITIONS_CATALOG,
  detectPlayerRegime,
  estimateMatchWinProbability,
  evaluateCampaignRun,
  evaluateMilestones,
  evaluatePerformance,
  evaluatePlayerTraits,
  evaluateTacticalSynergy,
  generateRunFixtureCalendar,
  getCaptainBuffMultipliers,
  getDifficultyConfig,
  getFormationMatchupMultiplier,
  getPlayerConditionSummary,
  getRoleTrainingMultiplier,
  getScheduledFixtureForWeek,
  getSquadEnergySummary,
  hasPlayerTrait,
  MATCH_PREP_OPTIONS,
  PLAYER_TRAIT_CATALOG,
  processSquadCampWeek,
  processWeeklySchedule,
  resolveCourtConditionModifiers,
  resolveSecondHalf,
  rollWeeklyCourtCondition,
  SEASON_FIXTURE_CALENDAR,
  simulateFirstHalf,
  simulateMatch,
  SQUAD_CAMP_OPTIONS,
  WEEKLY_SLOT_LABELS,
  WEEKLY_TRAINING_SLOTS,
};

export interface GameState {
  difficulty: GameDifficulty;
  week: number;
  seasonLength: number;
  campaignStatus: CampaignStatus;
  campaignOutcomeReason: string | null;
  selectedCampId: SquadCampId;
  lastCampOutcome: 'recovery' | 'breakthrough' | 'success' | 'slump' | null;
  scoutedWeeks: number[];
  halftimeState: HalftimeMatchState | null;
  activeMatchPrep: MatchPrepId;
  preMatchPrepBaseline?: { funds: number; players: Player[] } | null;
  freshBounceActive: boolean;
  activeEventMatchBonus: EventMatchBonus | null;
  weeklySpotlights: WeeklyCampSpotlight[];
  usedSpotlightCampIdsThisWeek?: SquadCampId[];
  seenCaptainEventIds: string[];
  seenStorySceneIds: string[];
  activeMicroSkit: StoryScene | null;
  seenMicroSkitIds: string[];
  microSkitTriggeredWeek: number | null;
  hasCompletedOpeningPrologue: boolean;
  hasSelectedRouteCaptain: boolean;
  routeCaptainId?: string;
  featuredPlayerId: string;
  agency: Team;
  team: Team;
  availableTasks: ScheduleTask[];
  performanceHistory: MatchResult[];
  matchHistory: MatchResult[];
  weeklySummaryLogs: string[];
  leaguePoints: number;
  activeCaptainEvent: CaptainEvent | null;
  milestones: CaptainMilestone[];
  trainingSlotsUsedThisWeek: number;
  completedCampsThisWeek: SquadCampId[];
  hasRunCampThisWeek: boolean;
  hasPlayedMatchThisWeek: boolean;
  rehabUsedPlayerIdsThisWeek: string[];
  lastWeekSummary: WeeklyTurnSummary | null;
  activeLegacySpark?: LegacySpark | null;
  seasonFixtures?: WeeklyFixtureDefinition[];
  weeklyCourtCondition?: CourtConditionId;
  onboardingStep?: OnboardingStepId;
  onboardingBaseline?: {
    funds: number;
    reputation: number;
    players: Player[];
    weeklySpotlights: WeeklyCampSpotlight[];
  } | null;
}

const VALID_ONBOARDING_STEPS: readonly OnboardingStepId[] = [
  'invite',
  'scout_preview',
  'stat_attack',
  'stat_defense',
  'stat_technique',
  'stat_captaincy_1',
  'stat_captaincy_2',
  'drill_pick',
  'drill_energy_1',
  'drill_energy_2',
  'drill_ready',
  'friendly_stance',
  'friendly_shape',
  'friendly_prep_video',
  'friendly_prep_cryo',
  'friendly_prep_media',
  'friendly_ht',
  'friendly_ft',
  'friendly_ft_2',
  'done',
];

const SAVE_STORAGE_KEY = 'futsal_manager_save_v1';
const SAVE_SLOTS_STORAGE_KEY = 'northstar_save_slots_v1';
const CHAMPION_TROPHIES_STORAGE_KEY = 'northstar_champion_trophies_v1';

export type SaveSlotId = 1 | 2 | 3;

export function resolveCampaignCaptainId(state: GameState): string {
  if (state.routeCaptainId) return state.routeCaptainId;
  const cap = state.team?.players?.find((p) => p.isCaptain);
  return cap?.id ?? 'player_01';
}

export function listChampionTrophyIds(): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(CHAMPION_TROPHIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export function recordChampionTrophy(captainId: string): string[] {
  const existing = listChampionTrophyIds();
  if (!captainId || existing.includes(captainId)) return existing;
  const next = [...existing, captainId];
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(
        CHAMPION_TROPHIES_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}

export interface SaveSlotSummary {
  slotId: SaveSlotId;
  savedAt: string;
  week: number;
  leaguePoints: number;
  funds: number;
  teamName: string;
  captainName: string;
  campaignStatus: CampaignStatus;
  state: GameState;
}

export const INITIAL_GAME_STATE: GameState = {
  difficulty: 'tactical',
  week: 1,
  seasonLength: SEASON_LENGTH,
  campaignStatus: 'in_progress',
  campaignOutcomeReason: null,
  selectedCampId: 'camp_scrimmage',
  lastCampOutcome: null,
  scoutedWeeks: [],
  halftimeState: null,
  activeMatchPrep: 'none',
  preMatchPrepBaseline: null,
  freshBounceActive: false,
  activeEventMatchBonus: null,
  weeklySpotlights: DEFAULT_WEEK1_SPOTLIGHTS,
  usedSpotlightCampIdsThisWeek: [],
  seenCaptainEventIds: [],
  seenStorySceneIds: [],
  activeMicroSkit: null,
  seenMicroSkitIds: [],
  microSkitTriggeredWeek: null,
  hasCompletedOpeningPrologue: false,
  hasSelectedRouteCaptain: false,
  featuredPlayerId: 'player_01',
  agency: INITIAL_TEAM,
  team: INITIAL_TEAM,
  availableTasks: DEFAULT_SCHEDULE_TASKS,
  performanceHistory: INITIAL_MATCH_HISTORY,
  matchHistory: INITIAL_MATCH_HISTORY,
  weeklySummaryLogs: [
    'Welcome to the 12-Week National Futsal Campaign! 1) Complete 3 Mon–Fri Training Slots (Mon–Tue, Wed–Thu, Fri Prep) before kickoff, 2) Scout & play Sunday’s Match with Halftime Tactics, 3) Advance Week. Earn 18+ League Points across Weeks 1–9 to qualify for the Knockout Tournament (Weeks 10–12)—once in the tournament, any defeat ends the run!',
  ],
  leaguePoints: 0,
  activeCaptainEvent: null,
  milestones: INITIAL_CAPTAIN_MILESTONES,
  trainingSlotsUsedThisWeek: 0,
  completedCampsThisWeek: [],
  hasRunCampThisWeek: false,
  hasPlayedMatchThisWeek: false,
  rehabUsedPlayerIdsThisWeek: [],
  lastWeekSummary: null,
  activeLegacySpark: null,
  seasonFixtures: SEASON_FIXTURE_CALENDAR,
  weeklyCourtCondition: 'standard_hardwood',
  onboardingStep: 'invite',
  onboardingBaseline: null,
};

function resolveCaptainPlayerId(
  players: Player[],
  fallbackId = 'player_01'
): string {
  return players.find((p) => p.isCaptain)?.id ?? players[0]?.id ?? fallbackId;
}

function migrateLoadedGameState(
  parsed: Partial<GameState>,
  fallback: GameState
): GameState {
  if (!parsed || typeof parsed.week !== 'number' || !parsed.team?.players) {
    return fallback;
  }
  const migratedPlayersRaw: Player[] = parsed.team.players.map((p): Player => {
    if (p.id === 'player_01') {
      const updatedName = p.name === 'Lucas Vance' ? 'Giovanna Soares' : p.name;
      const hasMidSecondary = Boolean(p.secondaryPositions?.includes('MID'));
      if (updatedName !== p.name || !hasMidSecondary) {
        return {
          ...p,
          name: updatedName,
          secondaryPositions: hasMidSecondary
            ? p.secondaryPositions
            : ['MID'],
        };
      }
    }
    if (p.id === 'player_02' && p.position !== 'GK') {
      const updatedName = p.name === 'Mateo Silva' ? 'Nara Giannini' : p.name;
      if (p.position === 'FWD' || updatedName !== p.name) {
        return {
          ...p,
          name: updatedName,
          position: p.position === 'FWD' ? ('MID' as const) : p.position,
          assignedPosition:
            p.assignedPosition === 'FWD' ? ('MID' as const) : p.assignedPosition,
        };
      }
    }
    if (p.id === 'player_04' && p.name === 'Sora Aoyama') {
      return { ...p, name: 'Mara Laurent' };
    }
    if (p.id === 'player_04' && p.position !== 'GK') {
      const updatedName =
        p.name === 'Sora Aoyama' ? 'Mara Laurent' : p.name;
      if (p.position === 'DEF' || updatedName !== p.name) {
        return {
          ...p,
          name: updatedName,
          position: p.position === 'DEF' ? ('FWD' as const) : p.position,
          assignedPosition:
            p.assignedPosition === 'DEF' ? ('FWD' as const) : p.assignedPosition,
        };
      }
    }
    return p;
  });
  const migratedFormation = parsed.team.formation ?? fallback.team.formation;
  const migratedPlayers = autoAssignPlayersToFormation(
    migratedPlayersRaw,
    migratedFormation
  );
  const migratedTeam = {
    ...parsed.team,
    formation: migratedFormation,
    players: migratedPlayers,
    idols: migratedPlayers,
  };
  return {
    ...fallback,
    ...parsed,
    team: migratedTeam,
    agency: migratedTeam,
    halftimeState: parsed.halftimeState ?? null,
    activeMatchPrep: parsed.activeMatchPrep ?? 'none',
    freshBounceActive: Boolean(parsed.freshBounceActive),
    activeEventMatchBonus: parsed.activeEventMatchBonus ?? null,
    weeklySpotlights:
      Array.isArray(parsed.weeklySpotlights) && parsed.weeklySpotlights.length > 0
        ? parsed.weeklySpotlights
        : DEFAULT_WEEK1_SPOTLIGHTS,
    seenCaptainEventIds: Array.isArray(parsed.seenCaptainEventIds)
      ? parsed.seenCaptainEventIds
      : [],
    seenStorySceneIds: Array.isArray(parsed.seenStorySceneIds)
      ? parsed.seenStorySceneIds
      : [],
    activeMicroSkit: parsed.activeMicroSkit ?? null,
    activeCaptainEvent: null,
    seenMicroSkitIds: Array.isArray(parsed.seenMicroSkitIds)
      ? parsed.seenMicroSkitIds
      : [],
    microSkitTriggeredWeek:
      typeof parsed.microSkitTriggeredWeek === 'number'
        ? parsed.microSkitTriggeredWeek
        : null,
    hasCompletedOpeningPrologue:
      typeof parsed.hasCompletedOpeningPrologue === 'boolean'
        ? parsed.hasCompletedOpeningPrologue
        : Boolean(parsed.hasSelectedRouteCaptain),
    hasSelectedRouteCaptain: Boolean(parsed.hasSelectedRouteCaptain),
    routeCaptainId:
      typeof parsed.routeCaptainId === 'string'
        ? parsed.routeCaptainId
        : Boolean(parsed.hasSelectedRouteCaptain)
          ? migratedPlayers.find((p) => p.isCaptain)?.id
          : undefined,
    featuredPlayerId: resolveCaptainPlayerId(migratedPlayers),
    usedSpotlightCampIdsThisWeek: Array.isArray(parsed.usedSpotlightCampIdsThisWeek)
      ? parsed.usedSpotlightCampIdsThisWeek
      : [],
    trainingSlotsUsedThisWeek:
      typeof parsed.trainingSlotsUsedThisWeek === 'number'
        ? Math.max(0, Math.min(WEEKLY_TRAINING_SLOTS, parsed.trainingSlotsUsedThisWeek))
        : parsed.hasRunCampThisWeek
          ? WEEKLY_TRAINING_SLOTS
          : 0,
    completedCampsThisWeek: Array.isArray(parsed.completedCampsThisWeek)
      ? parsed.completedCampsThisWeek
      : [],
    hasRunCampThisWeek:
      typeof parsed.trainingSlotsUsedThisWeek === 'number'
        ? parsed.trainingSlotsUsedThisWeek >= WEEKLY_TRAINING_SLOTS
        : Boolean(parsed.hasRunCampThisWeek),
    hasPlayedMatchThisWeek: Boolean(parsed.hasPlayedMatchThisWeek),
    rehabUsedPlayerIdsThisWeek: Array.isArray(parsed.rehabUsedPlayerIdsThisWeek)
      ? parsed.rehabUsedPlayerIdsThisWeek
      : [],
    seasonFixtures:
      Array.isArray(parsed.seasonFixtures) &&
        parsed.seasonFixtures.length === SEASON_LENGTH
        ? parsed.seasonFixtures
        : fallback.seasonFixtures,
    weeklyCourtCondition:
      parsed.weeklyCourtCondition &&
        parsed.weeklyCourtCondition in COURT_CONDITIONS_CATALOG
        ? parsed.weeklyCourtCondition
        : fallback.weeklyCourtCondition,
    difficulty:
      parsed.difficulty === 'story' || parsed.difficulty === 'tactical'
        ? parsed.difficulty
        : fallback.difficulty,
    onboardingStep:
      parsed.onboardingStep &&
        VALID_ONBOARDING_STEPS.includes(parsed.onboardingStep)
        ? parsed.onboardingStep
        : 'done',
    onboardingBaseline: parsed.onboardingBaseline ?? null,
  };
}

function loadSavedGameState(fallback: GameState): GameState {
  const createFreshRunFallback = (): GameState => ({
    ...fallback,
    seasonFixtures: generateRunFixtureCalendar(Math.random),
    weeklyCourtCondition: rollWeeklyCourtCondition(1, Math.random),
  });
  if (typeof window === 'undefined') return createFreshRunFallback();
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createFreshRunFallback();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return migrateLoadedGameState(parsed, createFreshRunFallback());
  } catch {
    return createFreshRunFallback();
  }
}

export function hasStoredAutoSave(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return Boolean(parsed && typeof parsed.week === 'number' && parsed.team?.players);
  } catch {
    return false;
  }
}

export function listSaveSlots(): (SaveSlotSummary | null)[] {
  const empty: (SaveSlotSummary | null)[] = [null, null, null];
  if (typeof window === 'undefined' || !window.localStorage) return empty;
  try {
    const raw = window.localStorage.getItem(SAVE_SLOTS_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Record<string, SaveSlotSummary | null>;
    return ([1, 2, 3] as SaveSlotId[]).map((id) => parsed[String(id)] ?? null);
  } catch {
    return empty;
  }
}

export function saveGameStateToSlot(slotId: SaveSlotId, state: GameState): SaveSlotSummary[] {
  const current = listSaveSlots();
  const captain = state.team.players.find((p) => p.isCaptain) ?? state.team.players[0];
  const entry: SaveSlotSummary = {
    slotId,
    savedAt: new Date().toISOString(),
    week: state.week,
    leaguePoints: state.leaguePoints,
    funds: state.team.funds,
    teamName: state.team.name,
    captainName: captain?.name ?? 'Northstar',
    campaignStatus: state.campaignStatus,
    state,
  };
  const nextObj: Record<string, SaveSlotSummary | null> = {
    '1': current[0] ?? null,
    '2': current[1] ?? null,
    '3': current[2] ?? null,
    [String(slotId)]: entry,
  };
  try {
    window.localStorage.setItem(SAVE_SLOTS_STORAGE_KEY, JSON.stringify(nextObj));
  } catch {
    // Ignore storage errors
  }
  return ([1, 2, 3] as SaveSlotId[]).map((id) => nextObj[String(id)]!);
}

export function deleteSaveSlotById(slotId: SaveSlotId): void {
  const current = listSaveSlots();
  const nextObj: Record<string, SaveSlotSummary | null> = {
    '1': current[0] ?? null,
    '2': current[1] ?? null,
    '3': current[2] ?? null,
    [String(slotId)]: null,
  };
  try {
    window.localStorage.setItem(SAVE_SLOTS_STORAGE_KEY, JSON.stringify(nextObj));
  } catch {
    // Ignore storage errors
  }
}

export interface ExportedSaveFile {
  app: 'northstar-futsal-5';
  version: 1;
  exportedAt: string;
  state: GameState;
}

/**
 * Serializes the active campaign state into a versioned JSON backup string.
 */
export function exportSavePayloadJson(state: GameState): string {
  const payload: ExportedSaveFile = {
    app: 'northstar-futsal-5',
    version: 1,
    exportedAt: new Date().toISOString(),
    state,
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Parses and migrates an imported JSON save string (either wrapped ExportedSaveFile
 * or raw GameState), rejecting malformed or incomplete save files safely.
 */
export function parseImportedSavePayload(
  rawJson: string,
  fallback: GameState = INITIAL_GAME_STATE
): { ok: true; state: GameState } | { ok: false; error: string } {
  if (!rawJson || !rawJson.trim()) {
    return { ok: false, error: 'Empty save file.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax in save file.' };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Save file does not contain a valid object.' };
  }
  const obj = parsed as Record<string, unknown>;
  const candidate = (
    obj.state && typeof obj.state === 'object' ? obj.state : obj
  ) as Partial<GameState>;
  if (
    typeof candidate.week !== 'number' ||
    !Number.isFinite(candidate.week) ||
    candidate.week < 1 ||
    !candidate.team ||
    !Array.isArray(candidate.team.players) ||
    candidate.team.players.length < 5
  ) {
    return { ok: false, error: 'Missing required campaign week or squad roster.' };
  }
  const migrated = migrateLoadedGameState(candidate, fallback);
  return { ok: true, state: migrated };
}

export type GameAction =
  | { type: 'SELECT_SQUAD_CAMP'; payload: { campId: SquadCampId } }
  | { type: 'SCOUT_WEEK_OPPONENT'; payload?: { week?: number; cost?: number } }
  | {
    type: 'ACTIVATE_MATCH_PREP';
    payload: { prepId: Exclude<MatchPrepId, 'none'> };
  }
  | {
    type: 'START_HALFTIME_MATCH';
    payload?: {
      participatingIdolIds?: string[];
      targetDifficulty?: number;
      eventName?: string;
      opponentTactic?: TacticalStyle;
      isFriendlyTutorial?: boolean;
      difficulty?: GameDifficulty;
    };
  }
  | { type: 'START_ONBOARDING_TUTORIAL' }
  | {
    type: 'ADVANCE_ONBOARDING_STEP';
    payload?: { step?: OnboardingStepId };
  }
  | { type: 'FINISH_ONBOARDING_TUTORIAL' }
  | {
    type: 'FINISH_HALFTIME_MATCH';
    payload: {
      tactic: TacticalStyle;
      formation: FormationType;
      captainRally: boolean;
    };
  }
  | { type: 'ASSIGN_TASK'; payload: { idolId: string; taskId: string } }
  | {
    type: 'ASSIGN_DAY_TASK';
    payload: { idolId: string; day: DayOfWeek; taskId: string };
  }
  | {
    type: 'FILL_WEEK_SCHEDULE';
    payload: { idolId: string; taskId: string };
  }
  | {
    type: 'SET_PLAYER_REGIME';
    payload: {
      playerId: string;
      regime: Exclude<TrainingRegimeId, 'custom'>;
    };
  }
  | {
    type: 'AUTO_MANAGE_SQUAD';
  }
  | {
    type: 'SET_TACTICS';
    payload: { formation?: FormationType; tacticalStyle?: TacticalStyle };
  }
  | {
    type: 'SET_PLAYER_POSITION';
    payload: { playerId: string; assignedPosition: PlayerPosition };
  }
  | {
    type: 'SWAP_PLAYER_POSITIONS';
    payload: { playerAId: string; playerBId: string };
  }
  | { type: 'AUTO_FIT_FORMATION' }
  | {
    type: 'SET_CAPTAIN';
    payload: { playerId: string };
  }
  | {
    type: 'RESOLVE_CAPTAIN_EVENT';
    payload: { choiceId: string };
  }
  | {
    type: 'COMPLETE_OPENING_PROLOGUE';
    payload?: { moraleDelta?: number; teamName?: string };
  }
  | {
    type: 'COMPLETE_STORY_SCENE';
    payload: { sceneId: string; moraleDelta?: number; outcome?: MicroSkitOutcome };
  }
  | {
    type: 'SELECT_ROUTE_CAPTAIN';
    payload: { playerId: string };
  }
  | { type: 'EXECUTE_TASK_FOR_IDOL'; payload: { idolId: string; taskId: string } }
  | { type: 'RUN_WEEKLY_CAMP'; payload?: { difficulty?: GameDifficulty } }
  | { type: 'ADVANCE_WEEK'; payload?: { difficulty?: GameDifficulty } }
  | {
    type: 'COMPLETE_WEEK_TURN';
    payload?: { participatingIdolIds?: string[]; difficulty?: GameDifficulty };
  }
  | {
    type: 'RUN_PERFORMANCE';
    payload: {
      targetDifficulty: number;
      participatingIdolIds?: string[];
      eventName?: string;
      tactic?: TacticalStyle | string;
      opponentTactic?: TacticalStyle;
      opponentZones?: OpponentZoneRatings;
      disableWeekScaling?: boolean;
      isOfficial?: boolean;
      difficulty?: GameDifficulty;
    };
  }
  | { type: 'UPDATE_FUNDS'; payload: { amount: number } }
  | { type: 'UNLOCK_FACILITY'; payload: { facilityId: FacilityId; cost: number } }
  | { type: 'RECORD_PERFORMANCE'; payload: { result: MatchResult } }
  | { type: 'ADD_IDOL'; payload: { idol: Player; signingCost?: number } }
  | { type: 'HEAL_PLAYER_REHAB'; payload: { playerId: string } }
  | { type: 'DISMISS_WEEK_SUMMARY' }
  | { type: 'SET_FEATURED_PLAYER'; payload: { playerId: string } }
  | { type: 'STEP_DOWN_TO_STORY' }
  | { type: 'RESET_GAME'; payload?: { difficulty?: GameDifficulty } }
  | { type: 'LOAD_GAME_STATE'; payload: { state: GameState } };

export function applyScheduleTaskToIdol(
  player: Player,
  task: ScheduleTask,
  rng?: () => number
): { updatedIdol: Player; costIncurred: number; summaryLogs: string[] } {
  const taskMap = new Map<string, ScheduleTask>([[player.id, task]]);
  const { updatedPlayers, summaryLogs } = processWeeklySchedule(
    [player],
    taskMap,
    rng
  );
  return {
    updatedIdol: updatedPlayers[0] ?? player,
    costIncurred: task.monetaryCost ?? 0,
    summaryLogs,
  };
}

export function buildEffectiveWeeklyTaskForPlayer(
  player: Player,
  availableTasks: ScheduleTask[]
): ScheduleTask | undefined {
  if (!player.weeklySchedule) {
    return availableTasks.find((t) => t.id === player.assignedTaskId);
  }

  const dayTasks = DAYS_OF_WEEK.map((day) =>
    availableTasks.find((t) => t.id === player.weeklySchedule?.[day])
  ).filter((t): t is ScheduleTask => Boolean(t));

  if (dayTasks.length === 0) {
    return availableTasks.find((t) => t.id === player.assignedTaskId);
  }

  const counts = new Map<string, { task: ScheduleTask; count: number }>();
  for (const t of dayTasks) {
    const existing = counts.get(t.id);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(t.id, { task: t, count: 1 });
    }
  }

  let dominantEntry = Array.from(counts.values())[0]!;
  for (const entry of counts.values()) {
    if (entry.count > dominantEntry.count) {
      dominantEntry = entry;
    }
  }

  const avgStaminaCost = Math.round(
    dayTasks.reduce((sum, t) => sum + t.staminaCost, 0) / dayTasks.length
  );
  const avgStressCost = Math.round(
    dayTasks.reduce((sum, t) => sum + t.stressCost, 0) / dayTasks.length
  );
  const avgMultiplier =
    Math.round(
      (dayTasks.reduce((sum, t) => sum + t.statGainMultiplier, 0) /
        dayTasks.length) *
      100
    ) / 100;
  const avgFailureRate =
    Math.round(
      (dayTasks.reduce((sum, t) => sum + t.baseFailureRate, 0) /
        dayTasks.length) *
      100
    ) / 100;
  const avgStatPenalty = Math.max(
    1,
    Math.min(
      3,
      Math.round(
        dayTasks.reduce((sum, t) => sum + t.statPenaltyOnFail, 0) /
        dayTasks.length
      )
    )
  );
  const effectiveRiskTier: DrillRiskTier =
    avgFailureRate >= 0.25
      ? 'HIGH'
      : avgFailureRate >= 0.12
        ? 'MEDIUM'
        : 'LOW';
  const totalWeekCost = Math.round(
    dayTasks.reduce((sum, t) => sum + (t.monetaryCost ?? 0), 0) / 3
  );

  const uniqueTaskCount = counts.size;
  const displayName =
    uniqueTaskCount === 1
      ? dominantEntry.task.name
      : `${dominantEntry.task.name} (${dominantEntry.count}d + ${7 - dominantEntry.count}d mix)`;

  return {
    id: dominantEntry.task.id,
    name: displayName,
    description: dominantEntry.task.description,
    targetAttribute: dominantEntry.task.targetAttribute,
    staminaCost: avgStaminaCost,
    stressCost: avgStressCost,
    statGainMultiplier: avgMultiplier,
    baseFailureRate: avgFailureRate,
    statPenaltyOnFail: avgStatPenalty,
    riskTier: effectiveRiskTier,
    monetaryCost: totalWeekCost,
    dailyBreakdown: Array.from(counts.values()).map((entry) => ({
      task: entry.task,
      days: entry.count,
    })),
  };
}

function syncTeamState(state: GameState, nextTeam: Team): GameState {
  const synced: Team = {
    ...nextTeam,
    players: nextTeam.players,
    idols: nextTeam.players,
  };
  return {
    ...state,
    agency: synced,
    team: synced,
  };
}

function clampAttribute(value: number): number {
  return Math.max(1, Math.min(100, Math.round(value)));
}

function applyMicroSkitOutcomeToPlayers(
  players: Player[],
  captainId: string,
  outcome: MicroSkitOutcome,
  extraMoraleDelta: number
): Player[] {
  const teamMorale = (outcome.teamMoraleDelta ?? 0) + extraMoraleDelta;
  const teamStamina = outcome.teamStaminaDelta ?? 0;
  const teamStress = outcome.teamStressDelta ?? 0;
  const fansDelta = outcome.fansDelta ?? 0;
  const fansPerPlayer =
    players.length > 0 && fansDelta !== 0
      ? Math.round(fansDelta / players.length)
      : 0;
  const primaryBoost = outcome.squadPrimaryBoost ?? 0;

  return players.map((player) => {
    const isTargetCaptain = player.id === captainId;
    const moraleGain =
      teamMorale + (isTargetCaptain ? outcome.captainMoraleDelta ?? 0 : 0);
    const staminaGain =
      teamStamina + (isTargetCaptain ? outcome.captainStaminaDelta ?? 0 : 0);

    const nextStatus = {
      stamina: clamp0To100(player.status.stamina + staminaGain),
      stress: clamp0To100(player.status.stress + teamStress),
      morale: clamp0To100(player.status.morale + moraleGain),
    };

    const primaryBoosted =
      primaryBoost > 0
        ? applyPrimaryAttributeBoost(player, primaryBoost).updatedPlayer
        : player;

    const nextFanbase = Math.max(0, primaryBoosted.fanbase + fansPerPlayer);

    const nextCaptainStats =
      isTargetCaptain &&
        (outcome.confidence || outcome.passion || outcome.charisma)
        ? {
          confidence: clamp0To100(
            (primaryBoosted.captainStats?.confidence ?? 16) +
            (outcome.confidence ?? 0)
          ),
          passion: clamp0To100(
            (primaryBoosted.captainStats?.passion ?? 14) +
            (outcome.passion ?? 0)
          ),
          charisma: clamp0To100(
            (primaryBoosted.captainStats?.charisma ?? 16) +
            (outcome.charisma ?? 0)
          ),
        }
        : primaryBoosted.captainStats;

    const attrDeltas = isTargetCaptain ? outcome.captainAttributes : undefined;
    if (!attrDeltas) {
      return {
        ...primaryBoosted,
        fanbase: nextFanbase,
        captainStats: nextCaptainStats,
        status: nextStatus,
        currentMood: primaryBoosted.isBurnedOut
          ? ('burnout' as const)
          : derivePlayerMood(nextStatus),
      };
    }

    if (isGoalkeeperPlayer(primaryBoosted)) {
      const attrs = { ...primaryBoosted.attributes };
      for (const key of ['reflexes', 'handling', 'positioning', 'aerial'] as const) {
        const delta = attrDeltas[key as AttributeKey];
        if (typeof delta === 'number' && delta !== 0) {
          attrs[key] = clampAttribute(attrs[key] + delta);
        }
      }
      return {
        ...primaryBoosted,
        fanbase: nextFanbase,
        captainStats: nextCaptainStats,
        attributes: attrs,
        status: nextStatus,
        currentMood: primaryBoosted.isBurnedOut
          ? ('burnout' as const)
          : derivePlayerMood(nextStatus),
      };
    }

    const attrs = { ...primaryBoosted.attributes };
    for (const key of ['pace', 'shooting', 'passing', 'defending', 'physical'] as const) {
      const delta = attrDeltas[key as AttributeKey];
      if (typeof delta === 'number' && delta !== 0) {
        attrs[key] = clampAttribute(attrs[key] + delta);
      }
    }
    return {
      ...primaryBoosted,
      fanbase: nextFanbase,
      captainStats: nextCaptainStats,
      attributes: attrs,
      status: nextStatus,
      currentMood: primaryBoosted.isBurnedOut
        ? ('burnout' as const)
        : derivePlayerMood(nextStatus),
    };
  });
}

function evaluateSquadTraits(players: Player[]): {
  updatedPlayers: Player[];
  traitLogs: string[];
} {
  const traitLogs: string[] = [];
  const updatedPlayers = players.map((p) => {
    const { updatedPlayer, newlyUnlocked } = evaluatePlayerTraits(p);
    for (const t of newlyUnlocked) {
      traitLogs.push(
        `[TRAIT UNLOCKED] ${p.name} unlocked ${t.icon} ${t.name} (${t.summary})`
      );
    }
    return updatedPlayer;
  });
  return { updatedPlayers, traitLogs };
}

const REHAB_PHYSIO_COST = 800;

function applyCompletedMatchToState(
  state: GameState,
  rawResult: MatchResult,
  isExhibition: boolean,
  activeTactic: TacticalStyle | string,
  extraRallyStaminaCost: number = 0,
  firstHalfTactic?: TacticalStyle | string,
  difficulty: GameDifficulty = 'tactical'
): GameState {
  const diffCfg = getDifficultyConfig(difficulty);
  const hasYouthAcademy =
    state.team.unlockedFacilities.includes('youth_academy');
  const hasStrengthGym =
    state.team.unlockedFacilities.includes('strength_gym');
  const hasCryoGel = !isExhibition && state.activeMatchPrep === 'cryo_gel';
  const hasMediaHype = !isExhibition && state.activeMatchPrep === 'media_hype';
  const courtCondition =
    rawResult.courtCondition ?? state.weeklyCourtCondition ?? 'standard_hardwood';
  const courtMods = resolveCourtConditionModifiers(courtCondition);

  const fundsEarned = isExhibition
    ? 0
    : Math.round(
      rawResult.rewards.fundsEarned *
      (hasYouthAcademy ? 1.15 : 1.0) *
      (hasMediaHype ? 1.45 : 1.0) *
      courtMods.rewardMult *
      diffCfg.economyMult
    );
  const fansGained = isExhibition
    ? 0
    : Math.round(
      rawResult.rewards.fansGained *
      (hasYouthAcademy ? 1.25 : 1.0) *
      (hasMediaHype ? 1.45 : 1.0) *
      courtMods.rewardMult
    );
  const pointsAwarded: 0 | 1 | 3 = isExhibition ? 0 : rawResult.pointsEarned;
  const reputationDelta = isExhibition ? 0 : rawResult.rewards.reputationDelta;

  const result: MatchResult = {
    ...rawResult,
    isOfficial: !isExhibition,
    pointsEarned: pointsAwarded,
    rewards: {
      fundsEarned,
      fansGained,
      reputationDelta,
      pointsEarned: pointsAwarded,
    },
  };

  const participantCount = Math.max(1, result.participatingPlayerIds.length);
  const fansPerPlayer = Math.floor(fansGained / participantCount);

  const captainBuffs = getCaptainBuffMultipliers(state.team.players);
  const participantsBefore = state.team.players.filter((p) =>
    result.participatingPlayerIds.includes(p.id)
  );
  const staminaPool =
    participantsBefore.length > 0 ? participantsBefore : state.team.players;
  const avgStaminaBeforeMatch =
    staminaPool.length > 0
      ? staminaPool.reduce((sum, p) => sum + p.status.stamina, 0) /
      staminaPool.length
      : 70;
  const secondHalfProfile = getTacticalStanceEnergyProfile(
    activeTactic,
    avgStaminaBeforeMatch
  );
  const firstHalfProfile = firstHalfTactic
    ? getTacticalStanceEnergyProfile(firstHalfTactic, avgStaminaBeforeMatch)
    : null;
  const rawStaminaCost = firstHalfProfile
    ? (firstHalfProfile.baseStaminaCost + secondHalfProfile.baseStaminaCost) / 2
    : secondHalfProfile.baseStaminaCost;
  const rawStressCost = firstHalfProfile
    ? Math.round(
      (firstHalfProfile.baseStressCost + secondHalfProfile.baseStressCost) / 2
    )
    : secondHalfProfile.baseStressCost;

  const baseMatchStaminaCost =
    rawStaminaCost * (hasStrengthGym ? 0.85 : 1.0) +
    extraRallyStaminaCost +
    courtMods.staminaDrainDelta;
  const baseMatchStressCost =
    rawStressCost + (extraRallyStaminaCost > 0 ? 4 : 0);
  const matchMoraleDelta = isExhibition
    ? 0
    : rawResult.pointsEarned === 3
      ? 4
      : rawResult.pointsEarned === 1
        ? 1
        : -3;

  const postMatchInjuryLogs: string[] = [];
  const nextPlayers = state.team.players.map((player) => {
    if (!result.participatingPlayerIds.includes(player.id)) {
      return player;
    }
    const isTeammate =
      Boolean(captainBuffs.captain) && player.id !== captainBuffs.captain?.id;
    const turboTraitFactor = hasPlayerTrait(player, 'turbo_engine') ? 0.85 : 1.0;
    const stamCost = Math.round(
      baseMatchStaminaCost *
      (isTeammate ? captainBuffs.staminaLossFactor : 1.0) *
      turboTraitFactor *
      (hasCryoGel ? 0.35 : 1.0)
    );
    const stressCost = Math.round(
      baseMatchStressCost *
      (isTeammate ? captainBuffs.stressGainFactor : 1.0) *
      (hasCryoGel ? 0.35 : 1.0)
    );
    const nextStatus = {
      stamina: clamp0To100(
        player.status.stamina - stamCost + (hasCryoGel ? 4 : 0)
      ),
      stress: clamp0To100(player.status.stress + stressCost),
      morale: clamp0To100(player.status.morale + matchMoraleDelta),
    };
    const redlineStrainTriggered =
      activeTactic === 'Attacking'
        ? nextStatus.stamina < 24 && nextStatus.stress > 72
        : nextStatus.stamina < 20 && nextStatus.stress > 75;
    const sufferedRedlineStrain =
      diffCfg.injuryEnabled &&
      !isExhibition &&
      !(player.injuryWeeksRemaining && player.injuryWeeksRemaining > 0) &&
      redlineStrainTriggered;
    if (sufferedRedlineStrain) {
      postMatchInjuryLogs.push(
        `[INJURY ALERT] ${player.name} pulled a hamstring playing into the red zone (1 wk at -38% eff — Physio Rehab ¥800 available).`
      );
    }
    return {
      ...player,
      fanbase: player.fanbase + fansPerPlayer,
      status: nextStatus,
      injuryWeeksRemaining: sufferedRedlineStrain
        ? 1
        : player.injuryWeeksRemaining ?? 0,
      injuryReason: sufferedRedlineStrain
        ? 'Post-match hamstring strain'
        : player.injuryReason,
      currentMood: player.isBurnedOut
        ? ('burnout' as const)
        : derivePlayerMood(nextStatus),
    };
  });

  const nextHistory = isExhibition
    ? state.matchHistory
    : [result, ...state.matchHistory];
  const nextPerformanceHistory = [result, ...state.performanceHistory];
  const nextLeaguePoints = state.leaguePoints + pointsAwarded;

  const milestoneCheck = isExhibition
    ? {
      updatedMilestones: state.milestones,
      updatedPlayers: nextPlayers,
      milestoneLogs: [] as string[],
    }
    : evaluateMilestones({
      ...state,
      players: nextPlayers,
      team: {
        ...state.team,
        players: nextPlayers,
        idols: nextPlayers,
      },
      matchHistory: nextHistory,
      leaguePoints: nextLeaguePoints,
    });

  const traitEval = evaluateSquadTraits(milestoneCheck.updatedPlayers);

  const nextState = syncTeamState(state, {
    ...state.team,
    funds: state.team.funds + fundsEarned,
    reputation: Math.max(
      0,
      Math.min(100, state.team.reputation + reputationDelta)
    ),
    players: traitEval.updatedPlayers,
  });

  const matchTag = isExhibition
    ? '[Exhibition — 0 League Pts / 0 Prize]'
    : `[Week ${state.week} Official Match]`;
  const penText = result.penaltyShootout
    ? ` (${result.penaltyShootout.ourScore}-${result.penaltyShootout.oppScore} P)`
    : '';

  let nextLastWeekSummary = state.lastWeekSummary;
  if (!isExhibition) {
    const matchSummary = {
      eventName: result.eventName,
      goalsFor: result.goalsFor,
      goalsAgainst: result.goalsAgainst,
      pointsEarned: pointsAwarded,
      fundsEarned,
      penaltyText: result.penaltyShootout
        ? `${result.penaltyShootout.ourScore}-${result.penaltyShootout.oppScore} P`
        : undefined,
    };
    const extraNotes = [...milestoneCheck.milestoneLogs, ...traitEval.traitLogs, ...postMatchInjuryLogs];
    nextLastWeekSummary =
      state.lastWeekSummary && state.lastWeekSummary.week === state.week
        ? {
          ...state.lastWeekSummary,
          matchSummary,
          notes: [...state.lastWeekSummary.notes, ...extraNotes],
        }
        : {
          week: state.week,
          campTitle: 'Matchday Turn',
          campOutcome: 'success',
          totalOutflow: 0,
          playerReports: [],
          matchSummary,
          notes: extraNotes,
        };
  }

  return {
    ...nextState,
    hasPlayedMatchThisWeek: isExhibition ? state.hasPlayedMatchThisWeek : true,
    halftimeState: null,
    performanceHistory: nextPerformanceHistory,
    matchHistory: nextHistory,
    leaguePoints: nextLeaguePoints,
    milestones: milestoneCheck.updatedMilestones,
    lastWeekSummary: nextLastWeekSummary,
    weeklySummaryLogs: [
      `${matchTag} ${result.eventName}: ${result.goalsFor} - ${result.goalsAgainst}${penText} (+${pointsAwarded} pts, Rating ${result.score}/100, +¥${fundsEarned.toLocaleString()}).`,
      ...postMatchInjuryLogs,
      ...traitEval.traitLogs,
      ...milestoneCheck.milestoneLogs,
      ...state.weeklySummaryLogs,
    ],
  };
}

/**
 * Executes 1 mandatory Mon-Fri Squad Training Slot (out of WEEKLY_TRAINING_SLOTS = 3)
 * before Sunday's fixture. Fixed weekly club overhead (wages + upkeep - sponsor stipend)
 * is settled once on Slot 1 so running 3 slots does not triple fixed costs.
 */
function applyWeeklyCampToState(
  state: GameState,
  options?: {
    skipMicroSkits?: boolean;
    freeSession?: boolean;
    difficulty?: GameDifficulty;
  }
): GameState {
  const diffCfg = getDifficultyConfig(options?.difficulty ?? state.difficulty);
  const slotsUsed = state.trainingSlotsUsedThisWeek ?? (state.hasRunCampThisWeek ? WEEKLY_TRAINING_SLOTS : 0);
  if (
    state.hasRunCampThisWeek ||
    slotsUsed >= WEEKLY_TRAINING_SLOTS ||
    state.halftimeState !== null ||
    state.hasPlayedMatchThisWeek ||
    state.campaignStatus !== 'in_progress'
  ) {
    return state;
  }

  const slotLabel = WEEKLY_SLOT_LABELS[slotsUsed] ?? `Slot ${slotsUsed + 1}`;
  const isFirstSlotOfWeek = slotsUsed === 0;
  const isFreeSession = Boolean(options?.freeSession);

  const selectedCamp =
    SQUAD_CAMP_OPTIONS.find((c) => c.id === state.selectedCampId) ??
    SQUAD_CAMP_OPTIONS[0]!;
  const sessionCost = isFreeSession ? 0 : selectedCamp.monetaryCost;

  const facilityUpkeep =
    !isFreeSession && isFirstSlotOfWeek
      ? state.team.unlockedFacilities.reduce((sum, facId) => {
        const def = FACILITY_CATALOG.find((f) => f.id === facId);
        return sum + (def?.weeklyUpkeep ?? 180);
      }, 0)
      : 0;
  const squadWages = !isFreeSession && isFirstSlotOfWeek ? 1300 + state.week * 125 : 0;
  const totalFans = state.team.players.reduce((s, p) => s + p.fanbase, 0);
  const sponsorStipend =
    !isFreeSession && isFirstSlotOfWeek
      ? Math.round(
          (400 + state.team.reputation * 14 + totalFans * 0.55) *
            diffCfg.economyMult
        )
      : 0;
  const totalSessionOutflow = isFreeSession
    ? 0
    : Math.max(0, sessionCost + facilityUpkeep + squadWages - sponsorStipend);

  const usedSpotlights = state.usedSpotlightCampIdsThisWeek ?? [];
  const activeSpotlight =
    !usedSpotlights.includes(state.selectedCampId)
      ? state.weeklySpotlights.find((s) => s.campId === state.selectedCampId) ?? null
      : null;

  const repeatCountThisWeek = (state.completedCampsThisWeek ?? []).filter(
    (id) => id === selectedCamp.id
  ).length;
  const {
    updatedPlayers,
    summaryLogs,
    campOutcome,
    playerReports,
  } = processSquadCampWeek(state.team.players, selectedCamp, Math.random, {
    unlockedFacilities: state.team.unlockedFacilities,
    spotlight: activeSpotlight,
    seenEventIds: state.seenCaptainEventIds,
    captainEventChance: 0,
    repeatCountThisWeek,
    difficulty: options?.difficulty,
  });

  const spotlightBonusFunds =
    campOutcome !== 'slump' && activeSpotlight
      ? activeSpotlight.bonusFunds
      : 0;
  let nextScoutedWeeks = state.scoutedWeeks;
  let scoutClinicRebate = 0;
  const spotlightNotes: string[] = [];
  if (campOutcome !== 'slump' && activeSpotlight) {
    spotlightNotes.push(
      `${activeSpotlight.badge}: ${activeSpotlight.effectSummary}`
    );
    if (activeSpotlight.autoScoutWeek) {
      if (!nextScoutedWeeks.includes(state.week)) {
        nextScoutedWeeks = [...nextScoutedWeeks, state.week];
        const fixture = getScheduledFixtureForWeek(state.week, state.seasonFixtures);
        spotlightNotes.push(
          `📋 Video Clinic Scouted Wk ${state.week}: ${fixture.opponentName} plays ${fixture.favoredTactic} (${fixture.opponentFormation}) — Counter: ${fixture.recommendedCounter}`
        );
      } else {
        scoutClinicRebate = 400;
        spotlightNotes.push('📋 Video Clinic Scout Rebate (+¥400)');
      }
    }
  }

  const overheadSuffix = isFirstSlotOfWeek
    ? ` + Wages/Upkeep: ¥${(facilityUpkeep + squadWages).toLocaleString()} - Sponsor Stipend: +¥${sponsorStipend.toLocaleString()} = Net -¥${totalSessionOutflow.toLocaleString()}`
    : ` = -¥${totalSessionOutflow.toLocaleString()}`;
  const headerLog = `=== Week ${state.week} ${slotLabel} (${slotsUsed + 1}/${WEEKLY_TRAINING_SLOTS}): ${selectedCamp.title} (Session: ¥${sessionCost.toLocaleString()}${overheadSuffix}${spotlightBonusFunds + scoutClinicRebate > 0
      ? ` + Spotlight +¥${(spotlightBonusFunds + scoutClinicRebate).toLocaleString()}`
      : ''
    }) ===`;

  const milestoneCheck = evaluateMilestones({
    ...state,
    players: updatedPlayers,
    team: {
      ...state.team,
      players: updatedPlayers,
      idols: updatedPlayers,
    },
  });

  const traitEval = evaluateSquadTraits(milestoneCheck.updatedPlayers);

  const nextState = syncTeamState(state, {
    ...state.team,
    funds:
      state.team.funds -
      totalSessionOutflow +
      spotlightBonusFunds +
      scoutClinicRebate,
    players: traitEval.updatedPlayers,
  });

  const nextSlotsUsed = slotsUsed + 1;
  const nextCompletedCamps = [...(state.completedCampsThisWeek ?? []), selectedCamp.id];
  const nextUsedSpotlights = activeSpotlight
    ? [...usedSpotlights, activeSpotlight.campId]
    : usedSpotlights;

  // Interactive between-session micro-skits (slots 1 -> 2, 2 -> 3) now unify
  // captaincy dilemmas, stat rewards/penalties, and squad story moments.
  const triggeredMicroSkit =
    !options?.skipMicroSkits &&
      !state.activeMicroSkit &&
      state.hasSelectedRouteCaptain
      ? rollBetweenTrainingMicroSkit({
        captainId: resolveRouteCaptainId(nextState),
        week: state.week,
        slotsCompletedThisWeek: nextSlotsUsed,
        campId: selectedCamp.id,
        seenMicroSkitIds: state.seenMicroSkitIds ?? [],
        microSkitTriggeredWeek: state.microSkitTriggeredWeek ?? null,
        rng: Math.random,
      })
      : null;

  const summaryNotes = [
    ...spotlightNotes,
    ...milestoneCheck.milestoneLogs,
    ...traitEval.traitLogs,
    ...(triggeredMicroSkit ? [`Training Break: ${triggeredMicroSkit.title}`] : []),
  ];

  return {
    ...nextState,
    scoutedWeeks: nextScoutedWeeks,
    seenCaptainEventIds: state.seenCaptainEventIds,
    activeMicroSkit: triggeredMicroSkit ?? state.activeMicroSkit ?? null,
    microSkitTriggeredWeek: triggeredMicroSkit
      ? state.week
      : state.microSkitTriggeredWeek ?? null,
    trainingSlotsUsedThisWeek: nextSlotsUsed,
    completedCampsThisWeek: nextCompletedCamps,
    usedSpotlightCampIdsThisWeek: nextUsedSpotlights,
    hasRunCampThisWeek: nextSlotsUsed >= WEEKLY_TRAINING_SLOTS,
    featuredPlayerId:
      nextSlotsUsed >= WEEKLY_TRAINING_SLOTS
        ? resolveCaptainPlayerId(traitEval.updatedPlayers, state.featuredPlayerId)
        : state.featuredPlayerId,
    lastCampOutcome: campOutcome,
    freshBounceActive: state.freshBounceActive || campOutcome === 'recovery',
    milestones: milestoneCheck.updatedMilestones,
    activeCaptainEvent: null,
    lastWeekSummary: {
      week: state.week,
      campTitle: selectedCamp.title,
      campOutcome,
      totalOutflow: totalSessionOutflow,
      playerReports,
      notes: summaryNotes,
    },
    weeklySummaryLogs: [
      headerLog,
      ...spotlightNotes,
      ...traitEval.traitLogs,
      ...milestoneCheck.milestoneLogs,
      ...summaryLogs,
      ...state.weeklySummaryLogs,
    ],
  };
}

/**
 * Resolves any remaining mandatory Mon-Fri training slots for the active week
 * (used when auto-simming a week or kicking off directly).
 */
function completeRemainingTrainingSlots(
  state: GameState,
  difficulty?: GameDifficulty
): GameState {
  let working = state;
  while (
    !working.hasRunCampThisWeek &&
    (working.trainingSlotsUsedThisWeek ?? 0) < WEEKLY_TRAINING_SLOTS &&
    working.campaignStatus === 'in_progress' &&
    !working.hasPlayedMatchThisWeek &&
    working.halftimeState === null
  ) {
    const next = applyWeeklyCampToState(working, {
      skipMicroSkits: true,
      difficulty,
    });
    if (next === working) break;
    working = next;
  }
  return working;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SELECT_SQUAD_CAMP': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      return {
        ...state,
        selectedCampId: action.payload.campId,
      };
    }

    case 'SCOUT_WEEK_OPPONENT': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      const targetWeek = action.payload?.week ?? state.week;
      const cost = Math.max(0, action.payload?.cost ?? 400);
      if (
        !Number.isInteger(targetWeek) ||
        targetWeek < 1 ||
        targetWeek > state.seasonLength ||
        state.scoutedWeeks.includes(targetWeek) ||
        state.team.funds < cost
      ) {
        return state;
      }
      const fixture = getScheduledFixtureForWeek(targetWeek, state.seasonFixtures);
      const nextState = syncTeamState(state, {
        ...state.team,
        funds: state.team.funds - cost,
      });
      const z = fixture.zoneRatings;
      return {
        ...nextState,
        scoutedWeeks: [...state.scoutedWeeks, targetWeek],
        weeklySummaryLogs: [
          `[SCOUT REPORT • Week ${targetWeek}] ${fixture.opponentName} plays ${fixture.favoredTactic} (${fixture.opponentFormation}) • Counter: ${fixture.recommendedCounter}${fixture.recommendedFormation
            ? ` / ${fixture.recommendedFormation}`
            : ''
          } • Zones: Atk ${z.attack} | Mid ${z.midfield} | Def ${z.defense} | Pace ${z.pace}${fixture.bossPerk ? ` • ⚠️ ${fixture.bossPerk.name}` : ''
          }. (-¥${cost})`,
          ...state.weeklySummaryLogs,
        ],
      };
    }

    case 'ACTIVATE_MATCH_PREP': {
      if (
        state.campaignStatus !== 'in_progress' ||
        state.halftimeState !== null ||
        state.hasPlayedMatchThisWeek
      ) {
        return state;
      }

      const prevPrepId = state.activeMatchPrep;
      const prevPrepDef =
        prevPrepId !== 'none'
          ? MATCH_PREP_OPTIONS.find((p) => p.id === prevPrepId)
          : undefined;
      const baseFunds =
        state.preMatchPrepBaseline?.funds ??
        state.team.funds + (prevPrepDef?.cost ?? 0);
      const basePlayers = state.preMatchPrepBaseline?.players ?? state.team.players;

      // Clicking the already-armed card disarms & refunds cleanly
      if (action.payload.prepId === prevPrepId) {
        const revertedState = syncTeamState(state, {
          ...state.team,
          funds: baseFunds,
          players: basePlayers,
        });
        return {
          ...revertedState,
          activeMatchPrep: 'none',
          preMatchPrepBaseline: null,
          weeklySummaryLogs: [
            `[MATCH PREP • Week ${state.week}] Cancelled ${prevPrepDef?.title ?? prevPrepId} (+¥${(prevPrepDef?.cost ?? 0).toLocaleString()} refunded).`,
            ...state.weeklySummaryLogs,
          ],
        };
      }

      const prepDef = MATCH_PREP_OPTIONS.find(
        (p) => p.id === action.payload.prepId
      );
      if (!prepDef || baseFunds < prepDef.cost) {
        return state;
      }

      let nextPlayers = basePlayers;
      if (prepDef.id === 'cryo_gel') {
        nextPlayers = nextPlayers.map((p) => {
          const nextStatus: PlayerStatus = {
            ...p.status,
            stamina: clamp0To100(p.status.stamina + 10),
            stress: clamp0To100(p.status.stress - 6),
          };
          return {
            ...p,
            status: nextStatus,
            currentMood: derivePlayerMood(nextStatus),
          };
        });
      }
      const traitEval = evaluateSquadTraits(nextPlayers);
      const nextState = syncTeamState(state, {
        ...state.team,
        funds: baseFunds - prepDef.cost,
        players: traitEval.updatedPlayers,
      });
      return {
        ...nextState,
        activeMatchPrep: prepDef.id,
        preMatchPrepBaseline: { funds: baseFunds, players: basePlayers },
        weeklySummaryLogs: [
          `[MATCH PREP • Week ${state.week}] ${prepDef.emoji} ${prepDef.title} armed (-¥${prepDef.cost.toLocaleString()}): ${prepDef.summary}.`,
          ...traitEval.traitLogs,
          ...state.weeklySummaryLogs,
        ],
      };
    }

    case 'START_HALFTIME_MATCH': {
      if (
        state.campaignStatus !== 'in_progress' ||
        state.hasPlayedMatchThisWeek ||
        state.halftimeState !== null ||
        state.activeCaptainEvent !== null
      ) {
        return state;
      }
      const difficulty = action.payload?.difficulty ?? state.difficulty;
      const isFriendlyTutorial = Boolean(action.payload?.isFriendlyTutorial);
      // Enforce chronological week order: all 3 Mon-Fri training slots resolve before Sunday Kickoff
      const preMatchState =
        isFriendlyTutorial || state.hasRunCampThisWeek
          ? state
          : completeRemainingTrainingSlots(state, difficulty);

      const scheduledFixture = isFriendlyTutorial
        ? PRESEASON_FRIENDLY_FIXTURE
        : getScheduledFixtureForWeek(
          preMatchState.week,
          preMatchState.seasonFixtures
        );
      // Official 5-a-side fixtures honor selected participating players when provided, else default starting 5
      const requestedIds = action.payload?.participatingIdolIds;
      const requestedLineup =
        requestedIds && requestedIds.length > 0
          ? preMatchState.team.players.filter((p) => requestedIds.includes(p.id))
          : [];
      const lineup =
        requestedLineup.length > 0
          ? requestedLineup.slice(0, 5)
          : preMatchState.team.players.slice(0, 5);

      const rawHalftimeState = simulateFirstHalf(
        lineup,
        action.payload?.targetDifficulty ?? scheduledFixture.opponentRating,
        preMatchState.team.tacticalStyle,
        {
          eventName: action.payload?.eventName ?? scheduledFixture.name,
          week: isFriendlyTutorial ? 0 : preMatchState.week,
          formation: preMatchState.team.formation,
          opponentTactic:
            action.payload?.opponentTactic ?? scheduledFixture.favoredTactic,
          opponentFormation: scheduledFixture.opponentFormation,
          bossPerkId: scheduledFixture.bossPerk?.id,
          courtConditionId: isFriendlyTutorial
            ? 'standard_hardwood'
            : preMatchState.weeklyCourtCondition,
          activeMatchPrep: isFriendlyTutorial ? 'none' : preMatchState.activeMatchPrep,
          freshBounce: isFriendlyTutorial ? false : preMatchState.freshBounceActive,
          eventMatchBonus: isFriendlyTutorial
            ? null
            : preMatchState.activeEventMatchBonus,
          opponentZones: scheduledFixture.zoneRatings,
          unlockedFacilities: preMatchState.team.unlockedFacilities,
          disableWeekScaling: true,
          difficulty,
        }
      );

      const halftimeState: HalftimeMatchState = {
        ...rawHalftimeState,
        // Friendly rival adapts from Balanced (1st half) to Attacking (2nd half) so Amelia's halftime tip matches
        opponentTactic: isFriendlyTutorial ? 'Attacking' : rawHalftimeState.opponentTactic,
        isOfficial: !isFriendlyTutorial,
        isFriendlyTutorial,
      };

      return {
        ...preMatchState,
        halftimeState,
        preMatchPrepBaseline: null,
        onboardingStep: isFriendlyTutorial ? 'friendly_ht' : preMatchState.onboardingStep,
        featuredPlayerId: resolveCaptainPlayerId(
          preMatchState.team.players,
          preMatchState.featuredPlayerId
        ),
      };
    }

    case 'FINISH_HALFTIME_MATCH': {
      if (!state.halftimeState) return state;
      const { tactic, formation, captainRally } = action.payload;
      const isFriendlyTutorial = Boolean(state.halftimeState.isFriendlyTutorial);
      const isExhibition =
        !state.halftimeState.isOfficial || state.hasPlayedMatchThisWeek;
      const fittedPlayers = autoAssignPlayersToFormation(
        state.team.players,
        formation
      );
      const lineup = fittedPlayers.filter((p) =>
        state.halftimeState?.participatingPlayerIds.includes(p.id)
      );

      const rawResult = resolveSecondHalf(
        lineup.length > 0 ? lineup : fittedPlayers,
        state.halftimeState,
        { tactic, formation, captainRally },
        { unlockedFacilities: state.team.unlockedFacilities }
      );

      const stateWithNewTactics = syncTeamState(state, {
        ...state.team,
        tacticalStyle: tactic,
        formation,
        players: fittedPlayers,
      });

      const completedState = applyCompletedMatchToState(
        stateWithNewTactics,
        rawResult,
        isExhibition,
        tactic,
        captainRally ? 8 : 0,
        state.halftimeState.tactic,
        state.halftimeState.difficulty
      );

      return isFriendlyTutorial
        ? { ...completedState, onboardingStep: 'friendly_ft' }
        : completedState;
    }

    case 'SET_TACTICS': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      const { formation, tacticalStyle } = action.payload;
      const nextFormation = formation ?? state.team.formation;
      const nextPlayers = formation
        ? autoAssignPlayersToFormation(state.team.players, nextFormation)
        : state.team.players;
      return syncTeamState(state, {
        ...state.team,
        formation: nextFormation,
        tacticalStyle: tacticalStyle ?? state.team.tacticalStyle,
        players: nextPlayers,
      });
    }

    case 'SET_PLAYER_POSITION':
    case 'SWAP_PLAYER_POSITIONS': {
      // Positions are fixed presets per active formation; manual overrides are disabled.
      return state;
    }

    case 'AUTO_FIT_FORMATION': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      const nextPlayers = autoAssignPlayersToFormation(
        state.team.players,
        state.team.formation
      );
      return syncTeamState(state, { ...state.team, players: nextPlayers });
    }

    case 'SET_CAPTAIN': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      const { playerId } = action.payload;
      const nextPlayers = state.team.players.map((p) => ({
        ...p,
        isCaptain: p.id === playerId,
        captainStats: p.captainStats ?? {
          confidence: 16,
          passion: 14,
          charisma: 16,
        },
      }));
      const newCap = nextPlayers.find((p) => p.id === playerId);
      const nextState = syncTeamState(state, {
        ...state.team,
        players: nextPlayers,
      });
      return {
        ...nextState,
        featuredPlayerId: newCap ? playerId : state.featuredPlayerId,
        weeklySummaryLogs: [
          `[CAPTAINCY] ${newCap?.name ?? 'Player'} has been appointed as the 5-a-side Team Captain!`,
          ...state.weeklySummaryLogs,
        ],
      };
    }

    case 'RESOLVE_CAPTAIN_EVENT': {
      const { choiceId } = action.payload;
      if (!state.activeCaptainEvent) return state;

      const {
        updatedPlayers,
        outcomeLog,
        fundsDelta,
        reputationDelta,
        nextMatchBonus,
      } = applyCaptainEventChoice(
        state.team.players,
        state.activeCaptainEvent,
        choiceId
      );
      const traitEval = evaluateSquadTraits(updatedPlayers);
      const nextState = syncTeamState(state, {
        ...state.team,
        funds: state.team.funds + fundsDelta,
        reputation: Math.max(
          0,
          Math.min(100, state.team.reputation + reputationDelta)
        ),
        players: traitEval.updatedPlayers,
      });
      return {
        ...nextState,
        activeCaptainEvent: null,
        activeEventMatchBonus: nextMatchBonus ?? state.activeEventMatchBonus,
        weeklySummaryLogs: [
          outcomeLog,
          ...traitEval.traitLogs,
          ...state.weeklySummaryLogs,
        ],
      };
    }

    case 'ASSIGN_TASK': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      const { idolId, taskId } = action.payload;
      const nextPlayers = state.team.players.map((player) => {
        if (player.id !== idolId) return player;
        const fullWeek: WeeklyDaySchedule = {
          Mon: taskId,
          Tue: taskId,
          Wed: taskId,
          Thu: taskId,
          Fri: taskId,
          Sat: taskId,
          Sun: player.weeklySchedule?.Sun ?? 'task_rest_recovery',
        };
        return {
          ...player,
          assignedTaskId: taskId,
          weeklySchedule: fullWeek,
        };
      });
      return syncTeamState(state, { ...state.team, players: nextPlayers });
    }

    case 'ASSIGN_DAY_TASK': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      const { idolId, day, taskId } = action.payload;
      const nextPlayers = state.team.players.map((player) => {
        if (player.id !== idolId) return player;
        const defaultTask = player.assignedTaskId ?? 'task_passing_rondos';
        const baseSchedule: WeeklyDaySchedule = player.weeklySchedule ?? {
          Mon: defaultTask,
          Tue: defaultTask,
          Wed: defaultTask,
          Thu: defaultTask,
          Fri: defaultTask,
          Sat: defaultTask,
          Sun: 'task_rest_recovery',
        };
        return {
          ...player,
          assignedTaskId: taskId,
          weeklySchedule: {
            ...baseSchedule,
            [day]: taskId,
          },
        };
      });
      return syncTeamState(state, { ...state.team, players: nextPlayers });
    }

    case 'FILL_WEEK_SCHEDULE': {
      const { idolId, taskId } = action.payload;
      const nextPlayers = state.team.players.map((player) => {
        if (player.id !== idolId) return player;
        return {
          ...player,
          assignedTaskId: taskId,
          weeklySchedule: {
            Mon: taskId,
            Tue: taskId,
            Wed: taskId,
            Thu: taskId,
            Fri: taskId,
            Sat: taskId,
            Sun: taskId,
          },
        };
      });
      return syncTeamState(state, { ...state.team, players: nextPlayers });
    }

    case 'SET_PLAYER_REGIME': {
      const { playerId, regime } = action.payload;
      const nextPlayers = state.team.players.map((player) => {
        if (player.id !== playerId) return player;
        const { schedule, primaryTaskId } = buildScheduleFromRegime(
          player,
          regime
        );
        return {
          ...player,
          assignedTaskId: primaryTaskId,
          weeklySchedule: schedule,
        };
      });
      return syncTeamState(state, { ...state.team, players: nextPlayers });
    }

    case 'AUTO_MANAGE_SQUAD': {
      const restedNames: string[] = [];
      const trainedNames: string[] = [];
      const nextPlayers = state.team.players.map((player) => {
        const needsRest =
          player.isBurnedOut ||
          player.status.stamina < 40 ||
          player.status.stress > 62;
        const targetRegime: Exclude<TrainingRegimeId, 'custom'> = needsRest
          ? 'full_rest'
          : 'skill_focus';
        const { schedule, primaryTaskId } = buildScheduleFromRegime(
          player,
          targetRegime
        );
        if (needsRest) {
          restedNames.push(player.name);
        } else {
          trainedNames.push(player.name);
        }
        return {
          ...player,
          assignedPosition: player.position,
          assignedTaskId: primaryTaskId,
          weeklySchedule: schedule,
        };
      });

      const nextState = syncTeamState(state, {
        ...state.team,
        players: nextPlayers,
      });

      const autoCoachLog =
        restedNames.length > 0
          ? `[AUTO-COACH] Assigned Full Recovery Rest to tired players (${restedNames.join(', ')}) and Role Focus drills to fresh players (${trainedNames.join(', ') || 'none'}).`
          : `[AUTO-COACH] All 5 players are fresh! Assigned optimal Role Focus training regimes across the squad.`;

      return {
        ...nextState,
        weeklySummaryLogs: [autoCoachLog, ...state.weeklySummaryLogs],
      };
    }

    case 'EXECUTE_TASK_FOR_IDOL': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      const { idolId, taskId } = action.payload;
      const task = state.availableTasks.find((t) => t.id === taskId);
      if (!task) return state;

      const targetPlayer = state.team.players.find((p) => p.id === idolId);
      if (!targetPlayer) return state;

      const { updatedIdol, costIncurred, summaryLogs } =
        applyScheduleTaskToIdol(targetPlayer, task);

      const nextPlayers = state.team.players.map((p) =>
        p.id === idolId ? updatedIdol : p
      );
      const nextState = syncTeamState(state, {
        ...state.team,
        funds: Math.max(0, state.team.funds - costIncurred),
        players: nextPlayers,
      });

      return {
        ...nextState,
        weeklySummaryLogs: [...summaryLogs, ...state.weeklySummaryLogs],
      };
    }

    case 'RUN_WEEKLY_CAMP': {
      const trainingTutorialSteps: OnboardingStepId[] = [
        'scout_preview',
        'stat_attack',
        'stat_defense',
        'stat_technique',
        'stat_captaincy_1',
        'stat_captaincy_2',
        'drill_pick',
        'drill_energy_1',
        'drill_energy_2',
        'drill_ready',
      ];
      if (
        state.onboardingStep &&
        trainingTutorialSteps.includes(state.onboardingStep)
      ) {
        const next = applyWeeklyCampToState(state, {
          skipMicroSkits: true,
          freeSession: true,
          difficulty: action.payload?.difficulty ?? state.difficulty,
        });
        if (next === state) return state;
        return {
          ...next,
          onboardingStep: 'friendly_stance',
        };
      }
      return applyWeeklyCampToState(state, {
        difficulty: action.payload?.difficulty ?? state.difficulty,
      });
    }

    case 'START_ONBOARDING_TUTORIAL': {
      if (state.onboardingStep === 'done') return state;
      return {
        ...state,
        onboardingBaseline: state.onboardingBaseline ?? {
          funds: state.team.funds,
          reputation: state.team.reputation,
          players: state.team.players,
          weeklySpotlights: state.weeklySpotlights,
        },
        onboardingStep: 'scout_preview',
      };
    }

    case 'ADVANCE_ONBOARDING_STEP': {
      const ORDER: OnboardingStepId[] = [
        'invite',
        'scout_preview',
        'stat_attack',
        'stat_defense',
        'stat_technique',
        'stat_captaincy_1',
        'stat_captaincy_2',
        'drill_pick',
        'drill_energy_1',
        'drill_energy_2',
        'drill_ready',
        'friendly_stance',
        'friendly_shape',
        'friendly_prep_video',
        'friendly_prep_cryo',
        'friendly_prep_media',
        'friendly_ht',
        'friendly_ft',
        'friendly_ft_2',
        'done',
      ];
      const current = state.onboardingStep ?? 'done';
      if (current === 'done') return state;
      const targetStep =
        action.payload?.step ??
        ORDER[Math.min(ORDER.length - 1, ORDER.indexOf(current) + 1)] ??
        'done';
      return {
        ...state,
        onboardingStep: targetStep,
      };
    }

    case 'FINISH_ONBOARDING_TUTORIAL': {
      const baseline = state.onboardingBaseline;
      if (!baseline) {
        return {
          ...state,
          featuredPlayerId: resolveCaptainPlayerId(
            state.team.players,
            state.featuredPlayerId
          ),
          onboardingStep: 'done',
          onboardingBaseline: null,
          halftimeState: state.halftimeState?.isFriendlyTutorial
            ? null
            : state.halftimeState,
        };
      }

      const rawRestoredPlayers = baseline.players.map((basePlayer) => {
        const live = state.team.players.find((p) => p.id === basePlayer.id);
        return {
          ...basePlayer,
          isCaptain: live?.isCaptain ?? basePlayer.isCaptain,
          captainStats: live?.captainStats ?? basePlayer.captainStats,
          secondaryPositions:
            basePlayer.secondaryPositions ?? live?.secondaryPositions,
          assignedPosition: live?.assignedPosition ?? basePlayer.assignedPosition,
        };
      });
      const restoredPlayers = autoAssignPlayersToFormation(
        rawRestoredPlayers,
        state.team.formation
      );

      const restoredState = syncTeamState(state, {
        ...state.team,
        funds: baseline.funds,
        reputation: baseline.reputation,
        players: restoredPlayers,
      });

      return {
        ...restoredState,
        featuredPlayerId: resolveCaptainPlayerId(
          restoredPlayers,
          restoredState.featuredPlayerId
        ),
        weeklySpotlights: baseline.weeklySpotlights,
        trainingSlotsUsedThisWeek: 0,
        completedCampsThisWeek: [],
        usedSpotlightCampIdsThisWeek: [],
        hasRunCampThisWeek: false,
        hasPlayedMatchThisWeek: false,
        halftimeState: null,
        activeMatchPrep: 'none',
        preMatchPrepBaseline: null,
        lastCampOutcome: null,
        lastWeekSummary: null,
        freshBounceActive: false,
        onboardingBaseline: null,
        onboardingStep: 'done',
      };
    }

    case 'COMPLETE_WEEK_TURN': {
      if (
        state.campaignStatus !== 'in_progress' ||
        state.halftimeState !== null
      ) {
        return state;
      }

      const participatingIds = action.payload?.participatingIdolIds;
      const difficulty = action.payload?.difficulty ?? state.difficulty;
      // Enforce chronological weekly order: 3 Mon-Fri Training Slots -> Sunday Match -> Advance Week
      let workingState = state.hasRunCampThisWeek
        ? state
        : completeRemainingTrainingSlots(state, difficulty);

      if (!workingState.hasPlayedMatchThisWeek) {
        const scheduledFixture = getScheduledFixtureForWeek(
          workingState.week,
          workingState.seasonFixtures
        );
        workingState = gameReducer(workingState, {
          type: 'RUN_PERFORMANCE',
          payload: {
            targetDifficulty: scheduledFixture.opponentRating,
            participatingIdolIds: participatingIds,
            eventName: scheduledFixture.name,
            tactic: workingState.team.tacticalStyle,
            opponentTactic: scheduledFixture.favoredTactic,
            opponentZones: scheduledFixture.zoneRatings,
            disableWeekScaling: true,
            isOfficial: true,
            difficulty,
          },
        });
      }

      return gameReducer(workingState, {
        type: 'ADVANCE_WEEK',
        payload: { difficulty },
      });
    }

    case 'ADVANCE_WEEK': {
      if (
        state.campaignStatus !== 'in_progress' ||
        state.halftimeState !== null ||
        state.activeCaptainEvent !== null
      ) {
        return state;
      }
      const advanceDifficulty = action.payload?.difficulty ?? state.difficulty;
      const diffCfg = getDifficultyConfig(advanceDifficulty);
      const postCampState = state.hasRunCampThisWeek
        ? state
        : completeRemainingTrainingSlots(state, advanceDifficulty);
      const nextWeek = postCampState.week + 1;

      const injuryRecoveryLogs: string[] = [];
      const healedPlayers = postCampState.team.players.map((p) => {
        const rem = p.injuryWeeksRemaining ?? 0;
        const nextRem = rem > 0 ? Math.max(0, rem - 1) : 0;
        if (rem > 0 && nextRem === 0) {
          injuryRecoveryLogs.push(
            `[MEDICAL CLEARANCE] ${p.name} recovered from injury and is back at 100% match fitness.`
          );
        }
        const restedStatus = {
          ...p.status,
          stamina: clamp0To100(p.status.stamina + 6),
          stress: clamp0To100(p.status.stress - 4),
        };
        return {
          ...p,
          status: restedStatus,
          currentMood: p.isBurnedOut
            ? ('burnout' as const)
            : derivePlayerMood(restedStatus),
          injuryWeeksRemaining: nextRem,
          injuryReason: nextRem === 0 ? undefined : p.injuryReason,
        };
      });

      const milestoneCheck = evaluateMilestones({
        ...postCampState,
        week: nextWeek,
        players: healedPlayers,
        team: {
          ...postCampState.team,
          players: healedPlayers,
          idols: healedPlayers,
        },
      });
      const traitEval = evaluateSquadTraits(milestoneCheck.updatedPlayers);

      const nextState = syncTeamState(postCampState, {
        ...postCampState.team,
        players: traitEval.updatedPlayers,
      });

      // Evaluate 12-Week Campaign Checkpoints when official matches are played
      let nextCampaignStatus: CampaignStatus = postCampState.campaignStatus;
      let nextOutcomeReason: string | null = postCampState.campaignOutcomeReason;
      const campaignLogs: string[] = [];
      const hasCampaignMatches = postCampState.matchHistory.length > 0;

      if (nextCampaignStatus === 'in_progress' && hasCampaignMatches) {
        const weeksLeftToCutoff = Math.max(0, 9 - postCampState.week);
        const maxPossiblePointsAtCutoff =
          postCampState.leaguePoints + weeksLeftToCutoff * 3;
        if (postCampState.week === 9) {
          if (postCampState.leaguePoints < diffCfg.cutoffPoints) {
            nextCampaignStatus = 'eliminated';
            nextOutcomeReason = `Missed the Week 9 League Qualification Cutoff (Needed ${diffCfg.cutoffPoints}+ League Points across Weeks 1–9, finished with ${postCampState.leaguePoints} pts).`;
            campaignLogs.push(`[CAMPAIGN OVER] ${nextOutcomeReason}`);
          } else {
            campaignLogs.push(
              `[TOURNAMENT QUALIFIED] ${postCampState.team.name} cleared ${postCampState.leaguePoints} League Points and enters the Week 10 National Quarter-Final!`
            );
          }
        } else if (
          postCampState.week < 9 &&
          maxPossiblePointsAtCutoff < diffCfg.cutoffPoints
        ) {
          nextCampaignStatus = 'eliminated';
          nextOutcomeReason = `Mathematically eliminated from the Week 9 League Qualification Cutoff (Finished Week ${postCampState.week} with ${postCampState.leaguePoints} pts; max possible by Week 9 is ${maxPossiblePointsAtCutoff} pts, needed ${diffCfg.cutoffPoints}).`;
          campaignLogs.push(`[CAMPAIGN OVER] ${nextOutcomeReason}`);
        } else if (postCampState.week === 10 || postCampState.week === 11) {
          const knockoutMatch = postCampState.matchHistory.find(
            (m) => m.week === postCampState.week && m.isOfficial !== false
          );
          const wonKnockout = knockoutMatch?.pointsEarned === 3;
          const roundLabel =
            postCampState.week === 10
              ? 'Week 10 National Quarter-Final'
              : 'Week 11 National Semi-Final';
          if (!wonKnockout) {
            nextCampaignStatus = 'eliminated';
            nextOutcomeReason = `Eliminated in the ${roundLabel} (Single-elimination tournament: any defeat ends the run).`;
            campaignLogs.push(`[CAMPAIGN OVER] ${nextOutcomeReason}`);
          } else {
            campaignLogs.push(
              postCampState.week === 10
                ? `[SEMI-FINAL QUALIFIED] ${postCampState.team.name} won the Quarter-Final and advances to the Week 11 National Semi-Final!`
                : `[GRAND FINALE QUALIFIED] ${postCampState.team.name} won the Semi-Final and advances to the Week 12 Grand Masters Finale vs Kronstadt!`
            );
          }
        } else if (postCampState.week >= postCampState.seasonLength) {
          const finaleMatch = postCampState.matchHistory.find(
            (m) => m.week === postCampState.week && m.isOfficial !== false
          );
          const wonFinale = finaleMatch?.pointsEarned === 3;
          const penText = finaleMatch?.penaltyShootout
            ? ` (${finaleMatch.penaltyShootout.ourScore}-${finaleMatch.penaltyShootout.oppScore} P)`
            : '';
          nextCampaignStatus = wonFinale ? 'champion' : 'runner_up';
          nextOutcomeReason = wonFinale
            ? `Defeated Kronstadt (${finaleMatch.goalsFor}-${finaleMatch.goalsAgainst}${penText}) in the Week 12 Grand Masters Finale to become National Champions!`
            : `Completed the 12-Week Campaign as National Grand Finalists${penText ? ` after shootout (${finaleMatch?.goalsFor}-${finaleMatch?.goalsAgainst}${penText})` : ''} (${postCampState.leaguePoints} League Points).`;
          campaignLogs.push(
            wonFinale
              ? `🏆 [CHAMPIONS!] ${nextOutcomeReason}`
              : `[SEASON COMPLETE] ${nextOutcomeReason}`
          );
        }
      }

      return {
        ...nextState,
        week: nextWeek,
        halftimeState: null,
        activeMatchPrep: 'none',
        preMatchPrepBaseline: null,
        freshBounceActive: false,
        activeEventMatchBonus: null,
        activeMicroSkit: null,
        weeklySpotlights: rollWeeklyCampSpotlights(nextWeek, Math.random),
        weeklyCourtCondition: rollWeeklyCourtCondition(
          nextWeek,
          Math.random,
          postCampState.weeklyCourtCondition
        ),
        usedSpotlightCampIdsThisWeek: [],
        featuredPlayerId: resolveCaptainPlayerId(
          traitEval.updatedPlayers,
          nextState.featuredPlayerId
        ),
        campaignStatus: nextCampaignStatus,
        campaignOutcomeReason: nextOutcomeReason,
        trainingSlotsUsedThisWeek: 0,
        completedCampsThisWeek: [],
        hasRunCampThisWeek: false,
        hasPlayedMatchThisWeek: false,
        rehabUsedPlayerIdsThisWeek: [],
        milestones: milestoneCheck.updatedMilestones,
        weeklySummaryLogs: [
          ...campaignLogs,
          ...injuryRecoveryLogs,
          ...traitEval.traitLogs,
          ...milestoneCheck.milestoneLogs,
          ...postCampState.weeklySummaryLogs,
        ],
      };
    }

    case 'RUN_PERFORMANCE': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      const {
        targetDifficulty,
        participatingIdolIds,
        eventName,
        tactic,
        opponentTactic,
        opponentZones,
        disableWeekScaling,
        isOfficial,
        difficulty: rawDifficulty,
      } = action.payload;
      const difficulty = rawDifficulty ?? state.difficulty;
      const isExhibition = !isOfficial || state.hasPlayedMatchThisWeek;
      const workingState =
        !isExhibition && !state.hasRunCampThisWeek
          ? completeRemainingTrainingSlots(state, difficulty)
          : state;

      const lineup =
        isExhibition && participatingIdolIds && participatingIdolIds.length > 0
          ? workingState.team.players.filter((p) =>
            participatingIdolIds.includes(p.id)
          )
          : workingState.team.players.slice(0, 5);

      const scheduledFixture = getScheduledFixtureForWeek(
        workingState.week,
        workingState.seasonFixtures
      );
      const activeTactic = tactic ?? workingState.team.tacticalStyle;
      const rawResult = simulateMatch(lineup, targetDifficulty, activeTactic, {
        eventName: isExhibition
          ? `[Exhibition] ${eventName ?? 'Friendly Scrimmage'}`
          : eventName,
        week: workingState.week,
        formation: workingState.team.formation,
        opponentTactic,
        opponentFormation: !isExhibition
          ? scheduledFixture.opponentFormation
          : undefined,
        bossPerkId: !isExhibition ? scheduledFixture.bossPerk?.id : undefined,
        courtConditionId: !isExhibition
          ? workingState.weeklyCourtCondition
          : undefined,
        activeMatchPrep: !isExhibition ? workingState.activeMatchPrep : 'none',
        freshBounce: !isExhibition ? workingState.freshBounceActive : false,
        eventMatchBonus: !isExhibition ? workingState.activeEventMatchBonus : null,
        opponentZones,
        unlockedFacilities: workingState.team.unlockedFacilities,
        disableWeekScaling,
        isKnockoutFinale:
          !isExhibition && workingState.week >= 10,
        difficulty,
      });

      return applyCompletedMatchToState(
        workingState,
        rawResult,
        isExhibition,
        activeTactic,
        0,
        undefined,
        difficulty
      );
    }

    case 'UPDATE_FUNDS': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      return syncTeamState(state, {
        ...state.team,
        funds: Math.max(0, state.team.funds + action.payload.amount),
      });
    }

    case 'UNLOCK_FACILITY': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      const { facilityId } = action.payload;
      const facDef = FACILITY_CATALOG.find((f) => f.id === facilityId);
      if (!facDef) {
        return state;
      }
      const effectiveCost = facDef.cost;
      if (
        state.team.unlockedFacilities.includes(facilityId) ||
        state.team.funds < effectiveCost
      ) {
        return state;
      }
      const nextState = syncTeamState(state, {
        ...state.team,
        funds: state.team.funds - effectiveCost,
        unlockedFacilities: [...state.team.unlockedFacilities, facilityId],
      });
      return {
        ...nextState,
        weeklySummaryLogs: [
          `[FACILITY UNLOCKED] Built "${facDef.name}" for ¥${effectiveCost.toLocaleString()} (${facDef.perkSummary})!`,
          ...state.weeklySummaryLogs,
        ],
      };
    }

    case 'RECORD_PERFORMANCE': {
      const { result } = action.payload;
      const fundsEarned = result.rewards.fundsEarned;
      const fansGained = result.rewards.fansGained;
      const reputationDelta = result.rewards.reputationDelta;

      const participantCount = Math.max(1, result.participatingPlayerIds.length);
      const fansPerPlayer = Math.floor(fansGained / participantCount);

      const nextPlayers = state.team.players.map((player) =>
        result.participatingPlayerIds.includes(player.id)
          ? { ...player, fanbase: player.fanbase + fansPerPlayer }
          : player
      );

      const nextHistory = [result, ...state.matchHistory];
      const nextLeaguePoints = state.leaguePoints + result.pointsEarned;

      const milestoneCheck = evaluateMilestones({
        ...state,
        players: nextPlayers,
        team: {
          ...state.team,
          players: nextPlayers,
          idols: nextPlayers,
        },
        matchHistory: nextHistory,
        leaguePoints: nextLeaguePoints,
      });

      const nextState = syncTeamState(state, {
        ...state.team,
        funds: state.team.funds + fundsEarned,
        reputation: Math.max(
          0,
          Math.min(100, state.team.reputation + reputationDelta)
        ),
        players: milestoneCheck.updatedPlayers,
      });

      return {
        ...nextState,
        performanceHistory: nextHistory,
        matchHistory: nextHistory,
        leaguePoints: nextLeaguePoints,
        milestones: milestoneCheck.updatedMilestones,
        weeklySummaryLogs: [
          ...milestoneCheck.milestoneLogs,
          ...state.weeklySummaryLogs,
        ],
      };
    }

    case 'ADD_IDOL': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      const { idol, signingCost = 0 } = action.payload;
      const effectiveCost = Math.max(0, signingCost);
      if (state.team.funds < effectiveCost) return state;
      const nextPlayers = [...state.team.players, idol];
      return syncTeamState(state, {
        ...state.team,
        funds: state.team.funds - effectiveCost,
        players: nextPlayers,
      });
    }

    case 'HEAL_PLAYER_REHAB': {
      if (state.campaignStatus !== 'in_progress' || state.halftimeState !== null) {
        return state;
      }
      const { playerId } = action.payload;
      const usedRehabIds = state.rehabUsedPlayerIdsThisWeek ?? [];
      if (usedRehabIds.includes(playerId)) return state;
      if (state.team.funds < REHAB_PHYSIO_COST) return state;
      const target = state.team.players.find((p) => p.id === playerId);
      if (!target) return state;

      const needsRehab =
        (target.injuryWeeksRemaining ?? 0) > 0 ||
        target.isBurnedOut ||
        target.status.stamina < 75 ||
        target.status.stress > 30;
      if (!needsRehab) return state;

      const nextPlayers = state.team.players.map((player) => {
        if (player.id !== playerId) return player;
        const nextStatus = {
          stamina: clamp0To100(player.status.stamina + 22),
          stress: clamp0To100(player.status.stress - 18),
          morale: clamp0To100(player.status.morale + 6),
        };
        return {
          ...player,
          injuryWeeksRemaining: 0,
          injuryReason: undefined,
          isBurnedOut: false,
          status: nextStatus,
          currentMood: derivePlayerMood(nextStatus),
        };
      });

      const nextState = syncTeamState(state, {
        ...state.team,
        funds: state.team.funds - REHAB_PHYSIO_COST,
        players: nextPlayers,
      });

      return {
        ...nextState,
        rehabUsedPlayerIdsThisWeek: [...usedRehabIds, playerId],
        weeklySummaryLogs: [
          `[PHYSIO REHAB] Treated ${target.name} for ¥${REHAB_PHYSIO_COST.toLocaleString()} — cleared injury/burnout, +22 Stamina, -18 Stress!`,
          ...state.weeklySummaryLogs,
        ],
      };
    }

    case 'DISMISS_WEEK_SUMMARY': {
      return {
        ...state,
        lastWeekSummary: null,
      };
    }

    case 'SET_FEATURED_PLAYER': {
      if (state.featuredPlayerId === action.payload.playerId) return state;
      const exists = state.team.players.some(
        (p) => p.id === action.payload.playerId
      );
      if (!exists) return state;
      return {
        ...state,
        featuredPlayerId: action.payload.playerId,
      };
    }

    case 'COMPLETE_STORY_SCENE': {
      const { sceneId, moraleDelta = 0, outcome } = action.payload;
      const isActiveMicroSkit = state.activeMicroSkit?.id === sceneId;
      const alreadySeenStory = state.seenStorySceneIds.includes(sceneId);
      const alreadySeenMicro = (state.seenMicroSkitIds ?? []).includes(sceneId);

      if (!isActiveMicroSkit && !alreadySeenStory) {
        const isUnlockedRouteScene = getActiveRouteInfo(state).scenes.some(
          (scene) => scene.id === sceneId && scene.shouldTrigger(state)
        );
        const isPendingGameOver = getPendingGameOverScene(state)?.id === sceneId;
        const isPendingChampionEpilogue =
          getPendingChampionEpilogueScene(state)?.id === sceneId;
        const currentFixture = getScheduledFixtureForWeek(
          Math.min(state.week, state.seasonLength),
          state.seasonFixtures
        );
        const isPendingPreMatch =
          state.hasRunCampThisWeek &&
          !state.hasPlayedMatchThisWeek &&
          getPreMatchEncounterScene(state, currentFixture)?.id === sceneId;
        if (
          !isUnlockedRouteScene &&
          !isPendingGameOver &&
          !isPendingChampionEpilogue &&
          !isPendingPreMatch
        ) {
          return state;
        }
      }

      const captainId = resolveCaptainPlayerId(
        state.team.players,
        state.featuredPlayerId
      );
      let nextState: GameState = isActiveMicroSkit
        ? {
          ...state,
          featuredPlayerId: captainId,
          activeMicroSkit: null,
          seenMicroSkitIds: alreadySeenMicro
            ? state.seenMicroSkitIds ?? []
            : [...(state.seenMicroSkitIds ?? []), sceneId],
        }
        : {
          ...state,
          featuredPlayerId: captainId,
          seenStorySceneIds: alreadySeenStory
            ? state.seenStorySceneIds
            : [...state.seenStorySceneIds, sceneId],
        };

      if (isActiveMicroSkit && !alreadySeenMicro && outcome) {
        const targetCaptainId = resolveRouteCaptainId(state);
        const updatedPlayers = applyMicroSkitOutcomeToPlayers(
          state.team.players,
          targetCaptainId,
          outcome,
          moraleDelta
        );
        const traitEval = evaluateSquadTraits(updatedPlayers);
        const synced = syncTeamState(nextState, {
          ...state.team,
          funds: Math.max(0, state.team.funds + (outcome.fundsDelta ?? 0)),
          reputation: Math.max(
            0,
            Math.min(100, state.team.reputation + (outcome.reputationDelta ?? 0))
          ),
          players: traitEval.updatedPlayers,
        });
        return {
          ...synced,
          activeEventMatchBonus:
            outcome.nextMatchBonus ?? synced.activeEventMatchBonus,
          weeklySummaryLogs: [
            `[TRAINING BREAK] ${state.activeMicroSkit!.title}: ${outcome.outcomeTag}`,
            ...traitEval.traitLogs,
            ...synced.weeklySummaryLogs,
          ],
        };
      }

      if (!alreadySeenStory && moraleDelta !== 0) {
        const updatedPlayers = state.team.players.map((p) => {
          const nextStatus = {
            ...p.status,
            morale: clamp0To100(p.status.morale + moraleDelta),
          };
          return {
            ...p,
            status: nextStatus,
            currentMood: derivePlayerMood(nextStatus),
          };
        });
        nextState = syncTeamState(nextState, {
          ...state.team,
          players: updatedPlayers,
        });
      }

      return {
        ...nextState,
        featuredPlayerId: resolveCaptainPlayerId(
          nextState.team.players,
          nextState.featuredPlayerId
        ),
      };
    }

    case 'COMPLETE_OPENING_PROLOGUE': {
      const moraleDelta = action.payload?.moraleDelta ?? 0;
      const rawTeamName = action.payload?.teamName?.trim().slice(0, 30);
      const alreadyCompleted = state.hasCompletedOpeningPrologue;
      let nextState: GameState = {
        ...state,
        hasCompletedOpeningPrologue: true,
      };

      const nextName =
        rawTeamName && rawTeamName.length > 0 ? rawTeamName : state.team.name;
      const shouldUpdateMorale = !alreadyCompleted && moraleDelta !== 0;

      if (shouldUpdateMorale || nextName !== state.team.name) {
        const updatedPlayers = shouldUpdateMorale
          ? state.team.players.map((p) => {
            const nextStatus = {
              ...p.status,
              morale: clamp0To100(p.status.morale + moraleDelta),
            };
            return {
              ...p,
              status: nextStatus,
              currentMood: derivePlayerMood(nextStatus),
            };
          })
          : state.team.players;
        nextState = syncTeamState(nextState, {
          ...state.team,
          name: nextName,
          players: updatedPlayers,
        });
      }

      return {
        ...nextState,
        featuredPlayerId: resolveCaptainPlayerId(
          nextState.team.players,
          nextState.featuredPlayerId
        ),
      };
    }

    case 'SELECT_ROUTE_CAPTAIN': {
      const { playerId } = action.payload;
      const selected = state.team.players.find((p) => p.id === playerId);
      if (!selected) return state;

      const nextPlayers = state.team.players.map((p) => ({
        ...p,
        isCaptain: p.id === playerId,
        captainStats: p.captainStats ?? {
          confidence: 16,
          passion: 14,
          charisma: 16,
        },
      }));

      const nextState = syncTeamState(state, {
        ...state.team,
        players: nextPlayers,
      });

      const resetInitialStory =
        state.week === 1 &&
        !state.hasRunCampThisWeek &&
        (state.trainingSlotsUsedThisWeek ?? 0) === 0 &&
        !state.hasPlayedMatchThisWeek;

      return {
        ...nextState,
        hasCompletedOpeningPrologue: true,
        hasSelectedRouteCaptain: true,
        routeCaptainId: playerId,
        featuredPlayerId: playerId,
        seenStorySceneIds: resetInitialStory ? [] : state.seenStorySceneIds,
        activeMicroSkit: null,
        seenMicroSkitIds: resetInitialStory ? [] : state.seenMicroSkitIds ?? [],
        microSkitTriggeredWeek: resetInitialStory
          ? null
          : state.microSkitTriggeredWeek ?? null,
        weeklySummaryLogs: [
          `[CAPTAINCY] ${selected.name} appointed as Team Captain — Story Route unlocked!`,
          ...state.weeklySummaryLogs,
        ],
      };
    }

    case 'STEP_DOWN_TO_STORY': {
      if (state.difficulty === 'story') return state;
      return {
        ...state,
        difficulty: 'story',
      };
    }

    case 'RESET_GAME': {
      return {
        ...INITIAL_GAME_STATE,
        difficulty: action.payload?.difficulty ?? INITIAL_GAME_STATE.difficulty,
        activeLegacySpark: null,
        seasonFixtures: generateRunFixtureCalendar(Math.random),
        weeklyCourtCondition: rollWeeklyCourtCondition(1, Math.random),
        weeklySpotlights: rollWeeklyCampSpotlights(1, Math.random),
        seenCaptainEventIds: [],
        seenStorySceneIds: [],
        hasCompletedOpeningPrologue: false,
        hasSelectedRouteCaptain: false,
        routeCaptainId: undefined,
      };
    }

    case 'LOAD_GAME_STATE': {
      return migrateLoadedGameState(action.payload.state, INITIAL_GAME_STATE);
    }

    default:
      return state;
  }
}

export interface GameStateContextValue {
  state: GameState;
  selectSquadCamp: (campId: SquadCampId) => void;
  scoutWeekOpponent: (week?: number) => void;
  activateMatchPrep: (prepId: Exclude<MatchPrepId, 'none'>) => void;
  startHalftimeMatch: (options?: {
    participatingPlayerIds?: string[];
    targetDifficulty?: number;
    eventName?: string;
    opponentTactic?: TacticalStyle;
    isFriendlyTutorial?: boolean;
  }) => void;
  startOnboardingTutorial: () => void;
  advanceOnboardingStep: (step?: OnboardingStepId) => void;
  finishOnboardingTutorial: () => void;
  finishHalftimeMatch: (decision: {
    tactic: TacticalStyle;
    formation: FormationType;
    captainRally: boolean;
  }) => void;
  assignTask: (idolId: string, taskId: string) => void;
  assignDayTask: (idolId: string, day: DayOfWeek, taskId: string) => void;
  fillWeekSchedule: (idolId: string, taskId: string) => void;
  setPlayerRegime: (
    playerId: string,
    regime: Exclude<TrainingRegimeId, 'custom'>
  ) => void;
  autoManageSquad: () => void;
  setTactics: (options: {
    formation?: FormationType;
    tacticalStyle?: TacticalStyle;
  }) => void;
  setPlayerPosition: (
    playerId: string,
    assignedPosition: PlayerPosition
  ) => void;
  setCaptain: (playerId: string) => void;
  selectRouteCaptain: (playerId: string) => void;
  resolveCaptainEvent: (choiceId: string) => void;
  completeOpeningPrologue: (moraleDelta?: number, teamName?: string) => void;
  completeStoryScene: (
    sceneId: string,
    moraleDelta?: number,
    outcome?: MicroSkitOutcome
  ) => void;
  executeTaskForIdol: (idolId: string, taskId: string) => void;
  runWeeklyCamp: () => void;
  advanceWeek: () => void;
  completeWeekTurn: (participatingPlayerIds?: string[]) => void;
  playScheduledMatch: (participatingPlayerIds?: string[]) => void;
  runPerformance: (
    targetDifficulty: number,
    participatingIdolIds?: string[],
    eventName?: string,
    tactic?: TacticalStyle | string,
    opponentTactic?: TacticalStyle
  ) => void;
  runMatch: (
    opponentRating: number,
    participatingPlayerIds?: string[],
    eventName?: string,
    tactic?: TacticalStyle | string,
    opponentTactic?: TacticalStyle
  ) => void;
  updateFunds: (amount: number) => void;
  unlockFacility: (facilityId: FacilityId, cost: number) => void;
  recordPerformance: (result: MatchResult) => void;
  addIdol: (idol: Player, signingCost?: number) => void;
  healPlayerRehab: (playerId: string) => void;
  dismissWeekSummary: () => void;
  setFeaturedPlayer: (playerId: string) => void;
  swapPlayerPositions: (playerAId: string, playerBId: string) => void;
  autoFitFormation: () => void;
  stepDownToStory: () => void;
  loadGameState: (state: GameState) => void;
  resetGame: (difficulty?: GameDifficulty) => void;
}

export const GameStateContext = createContext<GameStateContextValue | undefined>(
  undefined
);

export function GameStateProvider({ children }: { children: ReactNode }) {
  const { settings } = useGameSettings();
  const [state, dispatch] = useReducer(
    gameReducer,
    INITIAL_GAME_STATE,
    loadSavedGameState
  );

  useEffect(() => {
    if (state.campaignStatus === 'champion') {
      recordChampionTrophy(resolveCampaignCaptainId(state));
    }
    let idleId: number | null = null;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const persistState = () => {
      try {
        window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignore storage quota / private-browsing errors
      }
    };
    const timer = window.setTimeout(() => {
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(persistState, { timeout: 1000 });
      } else {
        persistState();
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      if (idleId !== null) {
        win.cancelIdleCallback?.(idleId);
      }
    };
  }, [state]);

  const runMatchFn = (
    opponentRating: number,
    participatingPlayerIds?: string[],
    eventName?: string,
    tactic?: TacticalStyle | string,
    opponentTactic?: TacticalStyle
  ) =>
    dispatch({
      type: 'RUN_PERFORMANCE',
      payload: {
        targetDifficulty: opponentRating,
        participatingIdolIds: participatingPlayerIds,
        eventName,
        tactic,
        opponentTactic,
        isOfficial: false,
        difficulty: state.difficulty,
      },
    });

  const value: GameStateContextValue = {
    state,
    selectSquadCamp: (campId) =>
      dispatch({ type: 'SELECT_SQUAD_CAMP', payload: { campId } }),
    scoutWeekOpponent: (week) =>
      dispatch({ type: 'SCOUT_WEEK_OPPONENT', payload: { week } }),
    activateMatchPrep: (prepId) =>
      dispatch({ type: 'ACTIVATE_MATCH_PREP', payload: { prepId } }),
    startHalftimeMatch: (options) =>
      dispatch({
        type: 'START_HALFTIME_MATCH',
        payload: {
          participatingIdolIds: options?.participatingPlayerIds,
          targetDifficulty: options?.targetDifficulty,
          eventName: options?.eventName,
          opponentTactic: options?.opponentTactic,
          isFriendlyTutorial: options?.isFriendlyTutorial,
          difficulty: state.difficulty,
        },
      }),
    startOnboardingTutorial: () =>
      dispatch({ type: 'START_ONBOARDING_TUTORIAL' }),
    advanceOnboardingStep: (step) =>
      dispatch({ type: 'ADVANCE_ONBOARDING_STEP', payload: { step } }),
    finishOnboardingTutorial: () =>
      dispatch({ type: 'FINISH_ONBOARDING_TUTORIAL' }),
    finishHalftimeMatch: (decision) =>
      dispatch({ type: 'FINISH_HALFTIME_MATCH', payload: decision }),
    assignTask: (idolId, taskId) =>
      dispatch({ type: 'ASSIGN_TASK', payload: { idolId, taskId } }),
    assignDayTask: (idolId, day, taskId) =>
      dispatch({ type: 'ASSIGN_DAY_TASK', payload: { idolId, day, taskId } }),
    fillWeekSchedule: (idolId, taskId) =>
      dispatch({ type: 'FILL_WEEK_SCHEDULE', payload: { idolId, taskId } }),
    setPlayerRegime: (playerId, regime) =>
      dispatch({
        type: 'SET_PLAYER_REGIME',
        payload: { playerId, regime },
      }),
    autoManageSquad: () => dispatch({ type: 'AUTO_MANAGE_SQUAD' }),
    setTactics: (options) =>
      dispatch({ type: 'SET_TACTICS', payload: options }),
    setPlayerPosition: (playerId, assignedPosition) =>
      dispatch({
        type: 'SET_PLAYER_POSITION',
        payload: { playerId, assignedPosition },
      }),
    setCaptain: (playerId) =>
      dispatch({ type: 'SET_CAPTAIN', payload: { playerId } }),
    selectRouteCaptain: (playerId) =>
      dispatch({ type: 'SELECT_ROUTE_CAPTAIN', payload: { playerId } }),
    resolveCaptainEvent: (choiceId) =>
      dispatch({ type: 'RESOLVE_CAPTAIN_EVENT', payload: { choiceId } }),
    completeOpeningPrologue: (moraleDelta, teamName) =>
      dispatch({
        type: 'COMPLETE_OPENING_PROLOGUE',
        payload: { moraleDelta, teamName },
      }),
    completeStoryScene: (sceneId, moraleDelta, outcome) =>
      dispatch({
        type: 'COMPLETE_STORY_SCENE',
        payload: { sceneId, moraleDelta, outcome },
      }),
    executeTaskForIdol: (idolId, taskId) =>
      dispatch({ type: 'EXECUTE_TASK_FOR_IDOL', payload: { idolId, taskId } }),
    runWeeklyCamp: () =>
      dispatch({
        type: 'RUN_WEEKLY_CAMP',
        payload: { difficulty: state.difficulty },
      }),
    advanceWeek: () =>
      dispatch({
        type: 'ADVANCE_WEEK',
        payload: { difficulty: state.difficulty },
      }),
    completeWeekTurn: (participatingPlayerIds) =>
      dispatch({
        type: 'COMPLETE_WEEK_TURN',
        payload: {
          participatingIdolIds: participatingPlayerIds,
          difficulty: state.difficulty,
        },
      }),
    playScheduledMatch: (participatingPlayerIds) => {
      const scheduledFixture = getScheduledFixtureForWeek(
        state.week,
        state.seasonFixtures
      );
      dispatch({
        type: 'RUN_PERFORMANCE',
        payload: {
          targetDifficulty: scheduledFixture.opponentRating,
          participatingIdolIds: participatingPlayerIds,
          eventName: scheduledFixture.name,
          tactic: state.team.tacticalStyle,
          opponentTactic: scheduledFixture.favoredTactic,
          opponentZones: scheduledFixture.zoneRatings,
          disableWeekScaling: true,
          isOfficial: true,
          difficulty: state.difficulty,
        },
      });
    },
    runPerformance: runMatchFn,
    runMatch: runMatchFn,
    updateFunds: (amount) =>
      dispatch({ type: 'UPDATE_FUNDS', payload: { amount } }),
    unlockFacility: (facilityId, cost) =>
      dispatch({ type: 'UNLOCK_FACILITY', payload: { facilityId, cost } }),
    recordPerformance: (result) =>
      dispatch({ type: 'RECORD_PERFORMANCE', payload: { result } }),
    addIdol: (idol, signingCost) =>
      dispatch({ type: 'ADD_IDOL', payload: { idol, signingCost } }),
    healPlayerRehab: (playerId) =>
      dispatch({ type: 'HEAL_PLAYER_REHAB', payload: { playerId } }),
    dismissWeekSummary: () => dispatch({ type: 'DISMISS_WEEK_SUMMARY' }),
    setFeaturedPlayer: (playerId) =>
      dispatch({ type: 'SET_FEATURED_PLAYER', payload: { playerId } }),
    swapPlayerPositions: (playerAId, playerBId) =>
      dispatch({
        type: 'SWAP_PLAYER_POSITIONS',
        payload: { playerAId, playerBId },
      }),
    autoFitFormation: () => dispatch({ type: 'AUTO_FIT_FORMATION' }),
    stepDownToStory: () => dispatch({ type: 'STEP_DOWN_TO_STORY' }),
    loadGameState: (loadedState: GameState) => {
      try {
        window.localStorage.setItem(
          SAVE_STORAGE_KEY,
          JSON.stringify(loadedState)
        );
      } catch {
        // Ignore storage errors
      }
      dispatch({ type: 'LOAD_GAME_STATE', payload: { state: loadedState } });
    },
    resetGame: (difficulty?: GameDifficulty) => {
      try {
        window.localStorage.removeItem(SAVE_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      dispatch({
        type: 'RESET_GAME',
        payload: { difficulty: difficulty ?? settings.difficulty },
      });
    },
  };

  return (
    <GameStateContext.Provider value={value}>
      {children}
    </GameStateContext.Provider>
  );
}

export function useGameState(): GameStateContextValue {
  const context = useContext(GameStateContext);
  if (!context) {
    throw new Error('useGameState must be used within a GameStateProvider');
  }
  return context;
}
