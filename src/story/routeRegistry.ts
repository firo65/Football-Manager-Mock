import type { GameState } from '../GameStateContext';
import { GIOVANNA_ROUTE_SCENES } from './giovannaStory';
import { MARA_ROUTE_SCENES } from './maraStory';
import { NARA_ROUTE_SCENES, type StoryScene } from './naraStory';
import { NASTYA_ROUTE_SCENES } from './nastyaStory';
import { SOFIA_ROUTE_SCENES } from './sofiaStory';
export {
  CHAMPION_EPILOGUE_SCENES,
  getPendingChampionEpilogueScene,
} from './championEpilogues';
export { getPendingGameOverScene } from './gameOverStories';

export interface ActiveRouteInfo {
  captainId: string;
  routeTitle: string;
  scenes: StoryScene[];
}

export function resolveRouteCaptainId(state: GameState): string {
  if (state.routeCaptainId) return state.routeCaptainId;
  const activeCaptain = state.team.players.find((p) => p.isCaptain);
  if (
    activeCaptain?.id === 'player_01' ||
    activeCaptain?.id === 'player_02' ||
    activeCaptain?.id === 'player_03' ||
    activeCaptain?.id === 'player_04' ||
    activeCaptain?.id === 'player_05'
  ) {
    return activeCaptain.id;
  }
  return 'player_02';
}

export function getActiveRouteInfo(state: GameState): ActiveRouteInfo {
  const captainId = resolveRouteCaptainId(state);
  if (captainId === 'player_01') {
    return {
      captainId: 'player_01',
      routeTitle: '📖 Giovanna Soares Route — Story Chapters',
      scenes: GIOVANNA_ROUTE_SCENES,
    };
  }
  if (captainId === 'player_03') {
    return {
      captainId: 'player_03',
      routeTitle: '📖 Sofia Varga Route — Story Chapters',
      scenes: SOFIA_ROUTE_SCENES,
    };
  }
  if (captainId === 'player_04') {
    return {
      captainId: 'player_04',
      routeTitle: '📖 Mara Laurent Route — Story Chapters',
      scenes: MARA_ROUTE_SCENES,
    };
  }
  if (captainId === 'player_05') {
    return {
      captainId: 'player_05',
      routeTitle: '📖 Nastya Abramovic Route — Story Chapters',
      scenes: NASTYA_ROUTE_SCENES,
    };
  }
  return {
    captainId: 'player_02',
    routeTitle: '📖 Nara Giannini Route — Story Chapters',
    scenes: NARA_ROUTE_SCENES,
  };
}

export function getPendingRouteStoryScene(state: GameState): StoryScene | null {
  if (
    state.onboardingStep &&
    state.onboardingStep !== 'invite' &&
    state.onboardingStep !== 'done'
  ) {
    return null;
  }
  const seen = state.seenStorySceneIds ?? [];
  const { scenes } = getActiveRouteInfo(state);
  return (
    scenes.find((scene) => !seen.includes(scene.id) && scene.shouldTrigger(state)) ??
    null
  );
}
