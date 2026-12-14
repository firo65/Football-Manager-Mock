import {
  generateRunFixtureCalendar,
  INITIAL_GAME_STATE,
  rollWeeklyCourtCondition,
  type GameState,
} from '../GameStateContext';
import { derivePlayerMood } from '../mockData';
import { rollWeeklyCampSpotlights } from '../simulationEngine';
import type { CampaignStatus } from '../types';
import { CHAMPION_EPILOGUE_SCENES } from '../story/championEpilogues';
import { GAME_OVER_SCENES } from '../story/gameOverStories';
import { GIOVANNA_ROUTE_SCENES } from '../story/giovannaStory';
import { MARA_ROUTE_SCENES } from '../story/maraStory';
import { NARA_ROUTE_SCENES, type StoryScene } from '../story/naraStory';
import { NASTYA_ROUTE_SCENES } from '../story/nastyaStory';
import { OPENING_PROLOGUE_SCENE } from '../story/prologueStory';
import { getActiveRouteInfo } from '../story/routeRegistry';
import { SOFIA_ROUTE_SCENES } from '../story/sofiaStory';
import { TRAINING_MICRO_SKITS } from '../story/trainingMicroSkits';

export type DevCaptainId =
  | 'player_01'
  | 'player_02'
  | 'player_03'
  | 'player_04'
  | 'player_05';

export const DEV_CAPTAIN_OPTIONS: Array<{
  id: DevCaptainId;
  shortLabel: string;
  fullName: string;
}> = [
  { id: 'player_01', shortLabel: '#9 Giovanna', fullName: 'Giovanna Soares' },
  { id: 'player_02', shortLabel: '#10 Nara', fullName: 'Nara Giannini' },
  { id: 'player_03', shortLabel: '#7 Sofia', fullName: 'Sofia Varga' },
  { id: 'player_04', shortLabel: '#4 Mara', fullName: 'Mara Laurent' },
  { id: 'player_05', shortLabel: '#1 Nastya', fullName: 'Nastya Abramovic' },
];

export type DevSceneCategory =
  | 'prologue'
  | 'route'
  | 'micro_skit'
  | 'ending';

export interface DevSceneCatalogEntry {
  key: string;
  category: DevSceneCategory;
  captainId?: DevCaptainId;
  captainLabel: string;
  scene: StoryScene;
}

const CAPTAIN_LABELS: Record<DevCaptainId, string> = {
  player_01: 'Giovanna',
  player_02: 'Nara',
  player_03: 'Sofia',
  player_04: 'Mara',
  player_05: 'Nastya',
};

export function getDevSceneCatalog(): DevSceneCatalogEntry[] {
  const entries: DevSceneCatalogEntry[] = [
    {
      key: `prologue:${OPENING_PROLOGUE_SCENE.id}`,
      category: 'prologue',
      captainLabel: 'Shared Prologue',
      scene: OPENING_PROLOGUE_SCENE,
    },
  ];

  const routeLists: Array<{ captainId: DevCaptainId; scenes: StoryScene[] }> = [
    { captainId: 'player_01', scenes: GIOVANNA_ROUTE_SCENES },
    { captainId: 'player_02', scenes: NARA_ROUTE_SCENES },
    { captainId: 'player_03', scenes: SOFIA_ROUTE_SCENES },
    { captainId: 'player_04', scenes: MARA_ROUTE_SCENES },
    { captainId: 'player_05', scenes: NASTYA_ROUTE_SCENES },
  ];

  for (const route of routeLists) {
    for (const scene of route.scenes) {
      entries.push({
        key: `route:${route.captainId}:${scene.id}`,
        category: 'route',
        captainId: route.captainId,
        captainLabel: CAPTAIN_LABELS[route.captainId],
        scene,
      });
    }
  }

  for (const ep of CHAMPION_EPILOGUE_SCENES) {
    entries.push({
      key: `ending:${ep.scene.id}`,
      category: 'ending',
      captainId: ep.captainId,
      captainLabel: CAPTAIN_LABELS[ep.captainId],
      scene: ep.scene,
    });
  }

  for (const go of GAME_OVER_SCENES) {
    entries.push({
      key: `ending:${go.scene.id}`,
      category: 'ending',
      captainId: go.captainId,
      captainLabel: CAPTAIN_LABELS[go.captainId],
      scene: go.scene,
    });
  }

  for (const ms of TRAINING_MICRO_SKITS) {
    entries.push({
      key: `micro:${ms.scene.id}`,
      category: 'micro_skit',
      captainId: ms.captainId,
      captainLabel: CAPTAIN_LABELS[ms.captainId],
      scene: ms.scene,
    });
  }

  return entries;
}

export type DevWeekPhase = 'start' | 'post_camp' | 'post_match';
export type DevEnergyPreset = 'keep' | 'fresh' | 'tired';
export type DevStorySuppression = 'all_triggered' | 'prior_weeks' | 'none';

export interface DevJumpStateOptions {
  target: 'prologue' | 'captain_select' | 'campaign';
  week: number;
  captainId: DevCaptainId;
  phase: DevWeekPhase;
  leaguePoints: number;
  campaignStatus: CampaignStatus;
  energyPreset: DevEnergyPreset;
  storySuppression: DevStorySuppression;
}

export function buildDevJumpState(
  currentState: GameState,
  options: DevJumpStateOptions
): GameState {
  if (options.target === 'prologue') {
    return {
      ...INITIAL_GAME_STATE,
      seasonFixtures:
        (currentState.seasonFixtures?.length ?? 0) > 0 && currentState.seasonFixtures
          ? currentState.seasonFixtures
          : generateRunFixtureCalendar(Math.random),
      weeklyCourtCondition: rollWeeklyCourtCondition(1, Math.random),
      weeklySpotlights: rollWeeklyCampSpotlights(1, Math.random),
      hasCompletedOpeningPrologue: false,
      hasSelectedRouteCaptain: false,
      seenStorySceneIds: [],
      seenMicroSkitIds: [],
      seenCaptainEventIds: [],
    };
  }

  const clampedWeek = Math.max(1, Math.min(12, Math.round(options.week)));
  const players = currentState.team.players.map((p) => {
    const isCaptain = p.id === options.captainId;
    let nextStatus = p.status;
    if (options.energyPreset === 'fresh') {
      nextStatus = { ...p.status, stamina: 100, stress: 5, morale: 92 };
    } else if (options.energyPreset === 'tired') {
      nextStatus = { ...p.status, stamina: 35, stress: 70, morale: 45 };
    }
    return {
      ...p,
      isCaptain,
      captainStats: p.captainStats ?? {
        confidence: 16,
        passion: 14,
        charisma: 16,
      },
      status: nextStatus,
      currentMood: derivePlayerMood(nextStatus),
    };
  });

  const nextTeam = {
    ...currentState.team,
    players,
  };

  if (options.target === 'captain_select') {
    return {
      ...currentState,
      week: 1,
      campaignStatus: 'in_progress',
      campaignOutcomeReason: null,
      halftimeState: null,
      activeCaptainEvent: null,
      activeMicroSkit: null,
      hasCompletedOpeningPrologue: true,
      hasSelectedRouteCaptain: false,
      team: nextTeam,
      agency: nextTeam,
    };
  }

  const hasRunCampThisWeek =
    options.phase === 'post_camp' || options.phase === 'post_match';
  const hasPlayedMatchThisWeek = options.phase === 'post_match';
  const trainingSlotsUsedThisWeek = hasRunCampThisWeek ? 3 : 0;

  const baseState: GameState = {
    ...currentState,
    week: clampedWeek,
    campaignStatus: options.campaignStatus,
    campaignOutcomeReason:
      options.campaignStatus === 'champion'
        ? 'Dev Jump: National Champions'
        : options.campaignStatus === 'eliminated'
          ? 'Dev Jump: Eliminated'
          : null,
    leaguePoints: Math.max(0, Math.round(options.leaguePoints)),
    hasCompletedOpeningPrologue: true,
    hasSelectedRouteCaptain: true,
    routeCaptainId: options.captainId,
    featuredPlayerId: options.captainId,
    halftimeState: null,
    activeCaptainEvent: null,
    activeMicroSkit: null,
    trainingSlotsUsedThisWeek,
    completedCampsThisWeek: hasRunCampThisWeek ? [currentState.selectedCampId] : [],
    hasRunCampThisWeek,
    hasPlayedMatchThisWeek,
    microSkitTriggeredWeek: null,
    weeklyCourtCondition: rollWeeklyCourtCondition(clampedWeek, Math.random),
    weeklySpotlights: rollWeeklyCampSpotlights(clampedWeek, Math.random),
    team: nextTeam,
    agency: nextTeam,
  };

  const { scenes } = getActiveRouteInfo(baseState);
  let seenStorySceneIds: string[] = [];

  if (options.storySuppression === 'all_triggered') {
    seenStorySceneIds = scenes
      .filter((scene) => scene.shouldTrigger(baseState))
      .map((scene) => scene.id);
    if (options.campaignStatus === 'champion') {
      seenStorySceneIds.push(
        ...CHAMPION_EPILOGUE_SCENES.filter(
          (e) => e.captainId === options.captainId
        ).map((e) => e.scene.id)
      );
    } else if (options.campaignStatus === 'eliminated') {
      seenStorySceneIds.push(
        ...GAME_OVER_SCENES.filter(
          (g) =>
            g.captainId === options.captainId && g.scene.shouldTrigger(baseState)
        ).map((g) => g.scene.id)
      );
    }
  } else if (options.storySuppression === 'prior_weeks' && clampedWeek > 1) {
    const priorWeekState: GameState = {
      ...baseState,
      week: clampedWeek - 1,
      hasRunCampThisWeek: true,
      hasPlayedMatchThisWeek: true,
    };
    seenStorySceneIds = scenes
      .filter((scene) => scene.shouldTrigger(priorWeekState))
      .map((scene) => scene.id);
  }

  return {
    ...baseState,
    seenStorySceneIds,
  };
}
