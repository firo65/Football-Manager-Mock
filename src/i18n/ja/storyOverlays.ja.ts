import type { StorySceneOverlay } from '../index';
import { ENDINGS_STORY_JA } from './endings.ja';
import { GIOVANNA_STORY_JA } from './giovannaStory.ja';
import { MARA_STORY_JA } from './maraStory.ja';
import { NARA_STORY_JA } from './naraStory.ja';
import { NASTYA_STORY_JA } from './nastyaStory.ja';
import { PROLOGUE_STORY_JA } from './prologueStory.ja';
import { SOFIA_STORY_JA } from './sofiaStory.ja';
import { TRAINING_MICRO_SKITS_A_JA } from './trainingMicroSkitsA.ja';
import { TRAINING_MICRO_SKITS_B_JA } from './trainingMicroSkitsB.ja';

export const JA_STORY_OVERLAYS: Record<string, StorySceneOverlay> = {
  story_opening_prologue: PROLOGUE_STORY_JA,
  ...GIOVANNA_STORY_JA,
  ...MARA_STORY_JA,
  ...NARA_STORY_JA,
  ...NASTYA_STORY_JA,
  ...SOFIA_STORY_JA,
  ...ENDINGS_STORY_JA,
  ...TRAINING_MICRO_SKITS_A_JA,
  ...TRAINING_MICRO_SKITS_B_JA,
};
