import type { StorySceneOverlay } from '../index';
import { ENDINGS_STORY_ES } from './endings.es';
import { GIOVANNA_STORY_ES } from './giovannaStory.es';
import { MARA_STORY_ES } from './maraStory.es';
import { NARA_STORY_ES } from './naraStory.es';
import { NASTYA_STORY_ES } from './nastyaStory.es';
import { PROLOGUE_STORY_ES } from './prologueStory.es';
import { SOFIA_STORY_ES } from './sofiaStory.es';
import { TRAINING_MICRO_SKITS_A_ES } from './trainingMicroSkitsA.es';
import { TRAINING_MICRO_SKITS_B_ES } from './trainingMicroSkitsB.es';

export const ES_STORY_OVERLAYS: Record<string, StorySceneOverlay> = {
  story_opening_prologue: PROLOGUE_STORY_ES,
  ...GIOVANNA_STORY_ES,
  ...MARA_STORY_ES,
  ...NARA_STORY_ES,
  ...NASTYA_STORY_ES,
  ...SOFIA_STORY_ES,
  ...ENDINGS_STORY_ES,
  ...TRAINING_MICRO_SKITS_A_ES,
  ...TRAINING_MICRO_SKITS_B_ES,
};
