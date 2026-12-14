import { useEffect, useState } from 'react';
import { useGameSettings, type GameLanguage } from '../GameSettingsContext';
import type { StoryBeat, StoryChoice, StoryInputPrompt, StoryScene } from '../story/naraStory';

export {
  localizeCamp,
  localizeCourtCondition,
  localizeFacility,
  localizeMatchLogMessage,
  localizeMatchPrep,
  localizeMoodLabel,
  localizePenaltyShootoutSummary,
  localizePositionShort,
  localizeTactic,
  localizeTrait,
} from './es/gameData.es';

export interface StoryChoiceOverlay {
  label: string;
  outcomeTag?: string;
}

export interface StoryBeatOverlay {
  location?: string;
  text?: string;
  choices?: Record<string, StoryChoiceOverlay>;
  inputPrompt?: Partial<StoryInputPrompt>;
}

export interface StorySceneOverlay {
  chapterLabel?: string;
  title?: string;
  unlockHint?: string;
  beats: Record<string, StoryBeatOverlay>;
}

let cachedEsStoryOverlays: Record<string, StorySceneOverlay> | null = null;
let esLoadPromise: Promise<Record<string, StorySceneOverlay>> | null = null;
const esOverlayListeners = new Set<() => void>();

let cachedJaStoryOverlays: Record<string, StorySceneOverlay> | null = null;
let jaLoadPromise: Promise<Record<string, StorySceneOverlay>> | null = null;
const jaOverlayListeners = new Set<() => void>();

export function ensureSpanishStoryOverlays(): Promise<Record<string, StorySceneOverlay>> {
  if (cachedEsStoryOverlays) {
    return Promise.resolve(cachedEsStoryOverlays);
  }
  if (!esLoadPromise) {
    esLoadPromise = import('./es/storyOverlays.es').then((m) => {
      cachedEsStoryOverlays = m.ES_STORY_OVERLAYS;
      esOverlayListeners.forEach((cb) => cb());
      return cachedEsStoryOverlays;
    });
  }
  return esLoadPromise;
}

export function ensureJapaneseStoryOverlays(): Promise<Record<string, StorySceneOverlay>> {
  if (cachedJaStoryOverlays) {
    return Promise.resolve(cachedJaStoryOverlays);
  }
  if (!jaLoadPromise) {
    jaLoadPromise = import('./ja/storyOverlays.ja').then((m) => {
      cachedJaStoryOverlays = m.JA_STORY_OVERLAYS;
      jaOverlayListeners.forEach((cb) => cb());
      return cachedJaStoryOverlays;
    });
  }
  return jaLoadPromise;
}

export function useLanguage() {
  const { settings, setLanguage } = useGameSettings();
  const [esOverlaysReady, setEsOverlaysReady] = useState(() =>
    settings.language === 'ja'
      ? Boolean(cachedJaStoryOverlays)
      : settings.language === 'es'
      ? Boolean(cachedEsStoryOverlays)
      : true
  );

  useEffect(() => {
    if (settings.language === 'en') {
      setEsOverlaysReady(true);
      return;
    }
    if (settings.language === 'ja') {
      if (cachedJaStoryOverlays) {
        setEsOverlaysReady(true);
        return;
      }
      setEsOverlaysReady(false);
      const listener = () => setEsOverlaysReady(true);
      jaOverlayListeners.add(listener);
      void ensureJapaneseStoryOverlays();
      return () => {
        jaOverlayListeners.delete(listener);
      };
    }
    if (cachedEsStoryOverlays) {
      setEsOverlaysReady(true);
      return;
    }
    setEsOverlaysReady(false);
    const listener = () => setEsOverlaysReady(true);
    esOverlayListeners.add(listener);
    void ensureSpanishStoryOverlays();
    return () => {
      esOverlayListeners.delete(listener);
    };
  }, [settings.language]);

  return {
    language: settings.language,
    setLanguage,
    esOverlaysReady,
  };
}

export function tr(
  language: GameLanguage,
  en: string,
  es: string,
  ja: string
): string {
  if (language === 'ja') return ja;
  return language === 'es' ? es : en;
}

const SPEAKER_NAME_JA: Record<string, string> = {
  Coach: 'ミスター',
  'Coach (Narrator)': 'ミスター（語り）',
  Amelia: 'アメリア',
  'Giovanna Soares': 'ジョヴァンナ・ソアレス',
  'Nara Giannini': 'ナラ・ジャンニーニ',
  'Sofia Varga': 'ソフィア・ヴァルガ',
  'Mara Laurent': 'マーラ・ローラン',
  'Nastya Abramovic': 'ナスチャ・アブラモヴィッチ',
  Elena: 'エレナ',
  'Lucia Pignolo': 'ルチア・ピニョーロ',
  'Letizia Fernandes': 'レティシア・フェルナンデス',
  'Vittoria Benedetta': 'ヴィットリア・ベネデッタ',
  'Chloé Moré': 'クロエ・モレ',
  'Greta Fliek': 'グレータ・フリーク',
};

export function formatSpeakerDisplayName(
  speakerName: string,
  language: GameLanguage
): string {
  if (language === 'ja') {
    return SPEAKER_NAME_JA[speakerName] ?? speakerName;
  }
  if (language !== 'es') return speakerName;
  if (speakerName === 'Coach') return 'Míster';
  if (speakerName === 'Coach (Narrator)') return 'Míster (Narrador)';
  return speakerName;
}

function localizeChoice(
  choice: StoryChoice,
  overlay?: StoryChoiceOverlay
): StoryChoice {
  if (!overlay) return choice;
  return {
    ...choice,
    label: overlay.label,
    microSkitOutcome:
      choice.microSkitOutcome && overlay.outcomeTag
        ? {
            ...choice.microSkitOutcome,
            outcomeTag: overlay.outcomeTag,
          }
        : choice.microSkitOutcome,
  };
}

function localizeBeat(beat: StoryBeat, overlay?: StoryBeatOverlay): StoryBeat {
  const rawLocation = beat.rawLocation ?? beat.location;
  const rawText = beat.rawText ?? beat.text;
  if (!overlay) {
    return {
      ...beat,
      rawLocation,
      rawText,
    };
  }
  return {
    ...beat,
    rawLocation,
    rawText,
    location: overlay.location ?? beat.location,
    text: overlay.text ?? beat.text,
    choices: beat.choices
      ? beat.choices.map((c) => localizeChoice(c, overlay.choices?.[c.id]))
      : undefined,
    inputPrompt: beat.inputPrompt
      ? {
          ...beat.inputPrompt,
          ...overlay.inputPrompt,
        }
      : undefined,
  };
}

export function localizeStoryScene(
  scene: StoryScene,
  language: GameLanguage
): StoryScene {
  if (language === 'en') return scene;
  let overlayMap: Record<string, StorySceneOverlay> | null = null;
  if (language === 'ja') {
    if (!cachedJaStoryOverlays) {
      void ensureJapaneseStoryOverlays();
      return scene;
    }
    overlayMap = cachedJaStoryOverlays;
  } else {
    if (!cachedEsStoryOverlays) {
      void ensureSpanishStoryOverlays();
      return scene;
    }
    overlayMap = cachedEsStoryOverlays;
  }
  const overlay = overlayMap[scene.id];
  if (!overlay) return scene;

  return {
    ...scene,
    rawChapterLabel: scene.rawChapterLabel ?? scene.chapterLabel,
    chapterLabel: overlay.chapterLabel ?? scene.chapterLabel,
    title: overlay.title ?? scene.title,
    unlockHint: overlay.unlockHint ?? scene.unlockHint,
    beats: scene.beats.map((beat) => localizeBeat(beat, overlay.beats[beat.id])),
  };
}
