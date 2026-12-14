import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { audioEngine } from './audio/audioEngine';
import { VALID_UI_THEME_IDS, type UiThemeId } from './themes/uiThemes';
import type { GameDifficulty } from './types';

export type TextSpeed = 'slow' | 'normal' | 'fast' | 'instant';
export type MatchPlaybackMode = 'live_2d' | 'quick_sim';
export type PortraitMotionMode = 'animated' | 'static';
export type GameLanguage = 'en' | 'es' | 'ja';
export type { GameDifficulty, UiThemeId };

export interface GameSettings {
  difficulty: GameDifficulty;
  language: GameLanguage;
  uiTheme: UiThemeId;
  textSpeed: TextSpeed;
  matchPlayback: MatchPlaybackMode;
  portraitMotion: PortraitMotionMode;
  masterVolume: number;
  bgmVolume: number;
  sfxVolume: number;
  isMuted: boolean;
}

const SETTINGS_STORAGE_KEY = 'northstar_settings_v1';
export const INSTANT_SKIP_STORAGE_KEY = 'futsal_instant_skip_v1';

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  difficulty: 'story',
  language: 'en',
  uiTheme: 'default',
  textSpeed: 'normal',
  matchPlayback: 'live_2d',
  portraitMotion: 'static',
  masterVolume: 0.7,
  bgmVolume: 0.1,
  sfxVolume: 0.15,
  isMuted: false,
};

function clampVolume(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.max(0, Math.min(1, value));
}

function readStoredSettings(): GameSettings {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_GAME_SETTINGS;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    const legacyInstantSkip =
      window.localStorage.getItem(INSTANT_SKIP_STORAGE_KEY) === 'true';
    if (!raw) {
      return {
        ...DEFAULT_GAME_SETTINGS,
        matchPlayback: legacyInstantSkip ? 'quick_sim' : 'live_2d',
      };
    }
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      difficulty:
        parsed.difficulty === 'tactical'
          ? 'tactical'
          : 'story',
      language:
        parsed.language === 'es'
          ? 'es'
          : parsed.language === 'ja'
          ? 'ja'
          : 'en',
      uiTheme:
        typeof parsed.uiTheme === 'string' &&
        VALID_UI_THEME_IDS.has(parsed.uiTheme as UiThemeId)
          ? (parsed.uiTheme as UiThemeId)
          : DEFAULT_GAME_SETTINGS.uiTheme,
      textSpeed:
        parsed.textSpeed === 'slow' ||
        parsed.textSpeed === 'normal' ||
        parsed.textSpeed === 'fast' ||
        parsed.textSpeed === 'instant'
          ? parsed.textSpeed
          : 'normal',
      matchPlayback:
        parsed.matchPlayback === 'live_2d' ||
        parsed.matchPlayback === 'quick_sim'
          ? parsed.matchPlayback
          : legacyInstantSkip
          ? 'quick_sim'
          : 'live_2d',
      portraitMotion:
        parsed.portraitMotion === 'animated' ||
        parsed.portraitMotion === 'static'
          ? parsed.portraitMotion
          : 'static',
      masterVolume: clampVolume(parsed.masterVolume, DEFAULT_GAME_SETTINGS.masterVolume),
      bgmVolume: clampVolume(parsed.bgmVolume, DEFAULT_GAME_SETTINGS.bgmVolume),
      sfxVolume: clampVolume(parsed.sfxVolume, DEFAULT_GAME_SETTINGS.sfxVolume),
      // Keep mute session-only so a page refresh never starts unexpectedly silent.
      isMuted: false,
    };
  } catch {
    return DEFAULT_GAME_SETTINGS;
  }
}

export function getTypewriterConfig(textSpeed: TextSpeed): {
  chunkSize: number;
  intervalMs: number;
  instant: boolean;
} {
  switch (textSpeed) {
    case 'slow':
      return { chunkSize: 2, intervalMs: 42, instant: false };
    case 'fast':
      return { chunkSize: 8, intervalMs: 14, instant: false };
    case 'instant':
      return { chunkSize: 9999, intervalMs: 0, instant: true };
    case 'normal':
    default:
      return { chunkSize: 4, intervalMs: 28, instant: false };
  }
}

interface GameSettingsContextValue {
  settings: GameSettings;
  setDifficulty: (difficulty: GameDifficulty) => void;
  setLanguage: (language: GameLanguage) => void;
  setUiTheme: (uiTheme: UiThemeId) => void;
  setTextSpeed: (speed: TextSpeed) => void;
  setMatchPlayback: (mode: MatchPlaybackMode) => void;
  setPortraitMotion: (mode: PortraitMotionMode) => void;
  setMasterVolume: (vol: number) => void;
  setBgmVolume: (vol: number) => void;
  setSfxVolume: (vol: number) => void;
  setIsMuted: (muted: boolean) => void;
  resetSettings: () => void;
}

const noop = () => {};

const FALLBACK_SETTINGS_CONTEXT: GameSettingsContextValue = {
  settings: DEFAULT_GAME_SETTINGS,
  setDifficulty: noop,
  setLanguage: noop,
  setUiTheme: noop,
  setTextSpeed: noop,
  setMatchPlayback: noop,
  setPortraitMotion: noop,
  setMasterVolume: noop,
  setBgmVolume: noop,
  setSfxVolume: noop,
  setIsMuted: noop,
  resetSettings: noop,
};

const GameSettingsContext = createContext<GameSettingsContextValue>(
  FALLBACK_SETTINGS_CONTEXT
);

export function GameSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<GameSettings>(readStoredSettings);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = settings.language;
      document.documentElement.dataset.theme = settings.uiTheme;
    }
    audioEngine.updateVolumes({
      masterVolume: settings.masterVolume,
      bgmVolume: settings.bgmVolume,
      sfxVolume: settings.sfxVolume,
      isMuted: settings.isMuted,
    });
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const persistedSettings: GameSettings = {
          ...settings,
          isMuted: false,
        };
        window.localStorage.setItem(
          SETTINGS_STORAGE_KEY,
          JSON.stringify(persistedSettings)
        );
        window.localStorage.setItem(
          INSTANT_SKIP_STORAGE_KEY,
          String(settings.matchPlayback === 'quick_sim')
        );
      }
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const setDifficulty = useCallback((difficulty: GameDifficulty) => {
    setSettings((prev) => ({ ...prev, difficulty }));
  }, []);

  const setLanguage = useCallback((language: GameLanguage) => {
    setSettings((prev) => ({ ...prev, language }));
  }, []);

  const setUiTheme = useCallback((uiTheme: UiThemeId) => {
    setSettings((prev) => ({ ...prev, uiTheme }));
  }, []);

  const setTextSpeed = useCallback((textSpeed: TextSpeed) => {
    setSettings((prev) => ({ ...prev, textSpeed }));
  }, []);

  const setMatchPlayback = useCallback((matchPlayback: MatchPlaybackMode) => {
    setSettings((prev) => ({ ...prev, matchPlayback }));
  }, []);

  const setPortraitMotion = useCallback((portraitMotion: PortraitMotionMode) => {
    setSettings((prev) => ({ ...prev, portraitMotion }));
  }, []);

  const setMasterVolume = useCallback((masterVolume: number) => {
    setSettings((prev) => ({
      ...prev,
      masterVolume: clampVolume(masterVolume, prev.masterVolume),
    }));
  }, []);

  const setBgmVolume = useCallback((bgmVolume: number) => {
    setSettings((prev) => ({
      ...prev,
      bgmVolume: clampVolume(bgmVolume, prev.bgmVolume),
    }));
  }, []);

  const setSfxVolume = useCallback((sfxVolume: number) => {
    setSettings((prev) => ({
      ...prev,
      sfxVolume: clampVolume(sfxVolume, prev.sfxVolume),
    }));
  }, []);

  const setIsMuted = useCallback((isMuted: boolean) => {
    setSettings((prev) => ({ ...prev, isMuted }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_GAME_SETTINGS);
  }, []);

  return (
    <GameSettingsContext.Provider
      value={{
        settings,
        setDifficulty,
        setLanguage,
        setUiTheme,
        setTextSpeed,
        setMatchPlayback,
        setPortraitMotion,
        setMasterVolume,
        setBgmVolume,
        setSfxVolume,
        setIsMuted,
        resetSettings,
      }}
    >
      {children}
    </GameSettingsContext.Provider>
  );
}

export function useGameSettings(): GameSettingsContextValue {
  return useContext(GameSettingsContext);
}
