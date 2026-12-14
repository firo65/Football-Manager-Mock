import type { BgmMood, OstTrackId } from './ostCatalog';
import type { StoryScene } from '../story/naraStory';

export interface StoryAudioCue {
  mood: BgmMood;
  trackId?: OstTrackId;
  hardCut?: boolean;
}

/**
 * Resolves the active StoryAudioCue for the current beat inside a StoryScene:
 * 1. Walks backward from beatIndex to honor the most recent explicit `beat.trackId` or `beat.mood`
 *    (applying `hardCut` only when entering the beat that itself specifies `hardCut: true`).
 * 2. Falls back to explicit `scene.trackId` / `scene.mood`.
 * 3. Uses `bad_ending` (`expected_outcome`) for Game Over scenes, otherwise keeps `'character_inst'`.
 */
export function inferStoryAudioCue(
  scene: StoryScene,
  beatIndex: number
): StoryAudioCue {
  const safeIdx = Math.max(0, Math.min(beatIndex, scene.beats.length - 1));
  const exactBeat = scene.beats[safeIdx];

  for (let i = safeIdx; i >= 0; i--) {
    const beat = scene.beats[i];
    if (!beat) continue;
    if (beat.trackId || beat.mood) {
      return {
        mood: beat.mood ?? scene.mood ?? 'character_inst',
        trackId: beat.trackId,
        hardCut: i === safeIdx ? Boolean(exactBeat?.hardCut) : false,
      };
    }
  }

  if (scene.trackId || scene.mood) {
    return {
      mood: scene.mood ?? 'character_inst',
      trackId: scene.trackId,
      hardCut: safeIdx === 0 ? Boolean(scene.hardCut) : false,
    };
  }

  if (scene.id.startsWith('gameover_')) {
    return {
      mood: 'bad_ending',
      trackId: 'expected_outcome',
    };
  }

  return { mood: 'character_inst' };
}

/** Backwards-compatible mood-only helper for tests and callers. */
export function inferStoryBeatMood(
  scene: StoryScene,
  beatIndex: number
): BgmMood {
  return inferStoryAudioCue(scene, beatIndex).mood;
}
