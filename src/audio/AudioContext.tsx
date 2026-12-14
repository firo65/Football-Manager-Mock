import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { audioEngine } from './audioEngine';
import type { StoryAudioCue } from './moodDirector';
import {
  getCaptainFinalFollowups,
  getFilteredJukeboxPlaylist,
  getFilteredRotationTracks,
  getRouteEligibleRotationTracks,
  HUB_ROTATION_TRACK_IDS,
  isTrackEligibleForPool,
  pickNextFromRandomBag,
  pickVibeMatchedMatchTrack,
  type BgmMood,
  type OstTrackId,
  type RotationPoolMode,
} from './ostCatalog';

interface AudioContextValue {
  autoTrackId: OstTrackId | null;
  manualTrackId: OstTrackId | null;
  activeTrackId: OstTrackId | null;
  activeMood: BgmMood;
  storyBeatMood: BgmMood | null;
  storyAudioCue: StoryAudioCue | null;
  isMatchActive: boolean;
  isPaused: boolean;
  isAudioUnlocked: boolean;
  setAutoTrackId: (
    trackId: OstTrackId | null,
    options?: { hardCut?: boolean; keepIfInCaptainPlaylist?: boolean }
  ) => void;
  setAutoRotation: (enabled: boolean, mode?: RotationPoolMode) => void;
  setRotationCaptainContext: (
    captainId: string | null | undefined,
    allowCaptainTheme: boolean
  ) => void;
  setActiveMood: (mood: BgmMood) => void;
  setStoryBeatMood: (mood: BgmMood | null) => void;
  setStoryAudioCue: (cue: StoryAudioCue | null) => void;
  setIsMatchActive: (active: boolean) => void;
  setManualTrackId: (trackId: OstTrackId | null) => void;
  nextTrack: () => void;
  togglePause: () => void;
  resumePlayback: () => void;
}

const noop = () => {};

const AudioContext = createContext<AudioContextValue>({
  autoTrackId: null,
  manualTrackId: null,
  activeTrackId: null,
  activeMood: 'silence',
  storyBeatMood: null,
  storyAudioCue: null,
  isMatchActive: false,
  isPaused: false,
  isAudioUnlocked: false,
  setAutoTrackId: noop,
  setAutoRotation: noop,
  setRotationCaptainContext: noop,
  setActiveMood: noop,
  setStoryBeatMood: noop,
  setStoryAudioCue: noop,
  setIsMatchActive: noop,
  setManualTrackId: noop,
  nextTrack: noop,
  togglePause: noop,
  resumePlayback: noop,
});

export function GameAudioProvider({ children }: { children: ReactNode }) {
  const rotationBagRef = useRef<OstTrackId[]>([]);
  const jukeboxBagRef = useRef<OstTrackId[]>([]);
  const finalMatchBagRef = useRef<OstTrackId[]>([]);
  const finalMatchSequenceActiveRef = useRef(false);
  const captainContextRef = useRef<{
    captainId: string | null | undefined;
    allowCaptainTheme: boolean;
  }>({ captainId: null, allowCaptainTheme: false });
  const [currentRotationTrack, setCurrentRotationTrack] = useState<OstTrackId>(
    () =>
      pickNextFromRandomBag(
        { current: [] as OstTrackId[] },
        HUB_ROTATION_TRACK_IDS
      )
  );
  const rotationTrackRef = useRef<OstTrackId>(currentRotationTrack);
  const rotationModeRef = useRef<RotationPoolMode>('daily');
  const lastAutoTrackRef = useRef<OstTrackId | null>(null);
  const activeTrackRef = useRef<OstTrackId | null>(null);
  const [isAutoRotation, setIsAutoRotation] = useState(false);
  const isAutoRotationRef = useRef(false);
  const wasInRotationRef = useRef(false);
  const [autoTrackIdState, setAutoTrackIdState] = useState<OstTrackId | null>(null);
  const [autoHardCut, setAutoHardCut] = useState(false);
  const [autoFastCrossfade, setAutoFastCrossfade] = useState(false);
  const [manualTrackId, setManualTrackId] = useState<OstTrackId | null>(null);
  const manualTrackIdRef = useRef<OstTrackId | null>(null);
  const [activeMood, setActiveMood] = useState<BgmMood>('silence');
  const [storyBeatMood, setStoryBeatMood] = useState<BgmMood | null>(null);
  const [storyAudioCue, setStoryAudioCue] = useState<StoryAudioCue | null>(null);
  const [isMatchActive, setIsMatchActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isAudioUnlocked, setIsAudioUnlocked] = useState(() =>
    audioEngine.isAudioUnlocked()
  );

  const advanceRotationRandom = useCallback(
    (avoidTrackId?: OstTrackId | null, modeOverride?: RotationPoolMode): OstTrackId => {
      const mode = modeOverride ?? rotationModeRef.current;
      const pool = getFilteredRotationTracks(
        captainContextRef.current.captainId,
        captainContextRef.current.allowCaptainTheme,
        mode
      );
      const nextTrack = pickNextFromRandomBag(
        rotationBagRef,
        pool,
        avoidTrackId ?? activeTrackRef.current ?? rotationTrackRef.current
      );
      rotationTrackRef.current = nextTrack;
      setCurrentRotationTrack(nextTrack);
      return nextTrack;
    },
    []
  );

    const setRotationCaptainContext = useCallback(
    (captainId: string | null | undefined, allowCaptainTheme: boolean) => {
      captainContextRef.current = { captainId, allowCaptainTheme };
      const allowedRotationList = getFilteredRotationTracks(
        captainId,
        allowCaptainTheme,
        rotationModeRef.current
      );
      const routeEligibleList = getRouteEligibleRotationTracks(captainId);
      const allowedPlaylist = new Set(
        getFilteredJukeboxPlaylist(captainId, allowCaptainTheme)
      );
      rotationBagRef.current = rotationBagRef.current.filter((id) =>
        isTrackEligibleForPool(id, allowedRotationList)
      );
      jukeboxBagRef.current = jukeboxBagRef.current.filter((id) =>
        allowedPlaylist.has(id)
      );
      if (
        isAutoRotationRef.current &&
        !isTrackEligibleForPool(rotationTrackRef.current, routeEligibleList)
      ) {
        advanceRotationRandom(rotationTrackRef.current);
      }
    },
    [advanceRotationRandom]
  );

  const resolvedAutoTrack = isAutoRotation
    ? currentRotationTrack
    : autoTrackIdState;
  const activeTrackId = manualTrackId ?? resolvedAutoTrack;
  activeTrackRef.current = activeTrackId;

  useEffect(() => {
    return audioEngine.subscribeUnlockState((unlocked) => {
      setIsAudioUnlocked(unlocked);
    });
  }, []);

  useEffect(() => {
    const shouldLoopFixedTrack =
      (activeTrackId === 'main_menu' || Boolean(activeTrackId?.endsWith('_vocal'))) &&
      manualTrackId === null &&
      !isAutoRotation;
    audioEngine.playBgm(activeTrackId, {
      hardCut: manualTrackId === null && autoHardCut,
      fastCrossfade: manualTrackId === null && autoFastCrossfade,
      loop: shouldLoopFixedTrack,
    });
  }, [activeTrackId, autoFastCrossfade, autoHardCut, isAutoRotation, manualTrackId]);

  useEffect(() => {
    return audioEngine.subscribeTrackEnded((endedId) => {
      if (
        endedId === 'main_menu' &&
        manualTrackIdRef.current === null &&
        !isAutoRotationRef.current
      ) {
        audioEngine.playBgm('main_menu', { hardCut: true, loop: true });
        return;
      }
      // Advance Jukebox or hub/regular-match rotation randomly instead of looping or stepping sequentially
      if (manualTrackIdRef.current !== null) {
        const playlist = getFilteredJukeboxPlaylist(
          captainContextRef.current.captainId,
          captainContextRef.current.allowCaptainTheme
        );
        const nextManual = pickNextFromRandomBag(
          jukeboxBagRef,
          playlist,
          endedId
        );
        manualTrackIdRef.current = nextManual;
        setManualTrackId(nextManual);
        return;
      }
      if (isAutoRotationRef.current) {
        advanceRotationRandom(endedId);
        return;
      }
      const finalFollowups = getCaptainFinalFollowups(
        captainContextRef.current.captainId
      );
      if (
        finalMatchSequenceActiveRef.current &&
        (endedId === 'the_court' || finalFollowups.includes(endedId))
      ) {
        const nextFollowup = pickNextFromRandomBag(
          finalMatchBagRef,
          finalFollowups,
          endedId
        );
        lastAutoTrackRef.current = nextFollowup;
        setAutoTrackIdState(nextFollowup);
      }
    });
  }, [advanceRotationRandom]);

  const setAutoTrackId = useCallback(
    (
      trackId: OstTrackId | null,
      options?: { hardCut?: boolean; keepIfInCaptainPlaylist?: boolean }
    ) => {
      if (
        options?.keepIfInCaptainPlaylist &&
        !options.hardCut &&
        trackId !== null
      ) {
        const current = activeTrackRef.current;
        const routePool = getRouteEligibleRotationTracks(
          captainContextRef.current.captainId
        );
        if (current && isTrackEligibleForPool(current, routePool)) {
          return;
        }
      }
      if (trackId === 'the_court' && finalMatchSequenceActiveRef.current) {
        isAutoRotationRef.current = false;
        setIsAutoRotation(false);
        setAutoHardCut(Boolean(options?.hardCut));
        return;
      }
      finalMatchSequenceActiveRef.current = trackId === 'the_court';
      if (trackId) {
        lastAutoTrackRef.current = trackId;
      }
      isAutoRotationRef.current = false;
      setIsAutoRotation(false);
      setAutoHardCut(Boolean(options?.hardCut));
      setAutoFastCrossfade(false);
      setAutoTrackIdState(trackId);
    },
    []
  );

  const setAutoRotation = useCallback(
    (enabled: boolean, mode: RotationPoolMode = 'daily') => {
      setAutoHardCut(false);
      if (enabled) {
        const prevMode = rotationModeRef.current;
        const modeChanged = prevMode !== mode;
        rotationModeRef.current = mode;
        if (modeChanged) {
          rotationBagRef.current = [];
        }
        finalMatchSequenceActiveRef.current = false;
        // Transition swiftly into the match rotation when kicking off (matching pre-match vibe),
        // and ensure tracks outside the active mode pool switch cleanly on mode transitions.
        if (
          !isAutoRotationRef.current ||
          modeChanged ||
          wasInRotationRef.current ||
          lastAutoTrackRef.current !== null
        ) {
          const currentOrLast =
            activeTrackRef.current ?? lastAutoTrackRef.current;
          const activeModePool = getFilteredRotationTracks(
            captainContextRef.current.captainId,
            captainContextRef.current.allowCaptainTheme,
            mode
          );
          if (mode === 'match' && modeChanged) {
            setAutoFastCrossfade(true);
            const nextTrack = pickVibeMatchedMatchTrack(
              rotationBagRef,
              activeModePool,
              currentOrLast
            );
            rotationTrackRef.current = nextTrack;
            setCurrentRotationTrack(nextTrack);
          } else if (
            currentOrLast &&
            isTrackEligibleForPool(currentOrLast, activeModePool)
          ) {
            setAutoFastCrossfade(false);
            rotationTrackRef.current = currentOrLast;
            setCurrentRotationTrack(currentOrLast);
          } else {
            setAutoFastCrossfade(mode === 'match');
            advanceRotationRandom(currentOrLast, mode);
          }
          lastAutoTrackRef.current = null;
        }
        wasInRotationRef.current = true;
      } else {
        setAutoFastCrossfade(false);
      }
      isAutoRotationRef.current = enabled;
      setIsAutoRotation(enabled);
    },
    [advanceRotationRandom]
  );

  const handleSetStoryAudioCue = useCallback((cue: StoryAudioCue | null) => {
    setStoryAudioCue((prev) => {
      if (prev === cue) return prev;
      if (
        prev &&
        cue &&
        prev.mood === cue.mood &&
        prev.trackId === cue.trackId &&
        prev.hardCut === cue.hardCut
      ) {
        return prev;
      }
      return cue;
    });
    setStoryBeatMood((prev) => {
      const next = cue?.mood ?? null;
      return prev === next ? prev : next;
    });
  }, []);

  const handleSetManualTrackId = useCallback((trackId: OstTrackId | null) => {
    manualTrackIdRef.current = trackId;
    setManualTrackId(trackId);
    if (trackId !== null) {
      setIsPaused(false);
      audioEngine.setPaused(false);
    }
  }, []);

  const nextTrack = useCallback(() => {
    setIsPaused(false);
    audioEngine.setPaused(false);
    const playlist = getFilteredJukeboxPlaylist(
      captainContextRef.current.captainId,
      captainContextRef.current.allowCaptainTheme
    );
    if (manualTrackIdRef.current !== null) {
      const nextManual = pickNextFromRandomBag(
        jukeboxBagRef,
        playlist,
        manualTrackIdRef.current
      );
      manualTrackIdRef.current = nextManual;
      setManualTrackId(nextManual);
      return;
    }
    if (isAutoRotationRef.current) {
      advanceRotationRandom(activeTrackRef.current);
      return;
    }
    const nextManual = pickNextFromRandomBag(
      jukeboxBagRef,
      playlist,
      activeTrackRef.current
    );
    manualTrackIdRef.current = nextManual;
    setManualTrackId(nextManual);
  }, [advanceRotationRandom]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => {
      const next = !prev;
      audioEngine.setPaused(next);
      return next;
    });
  }, []);

  const resumePlayback = useCallback(() => {
    setIsPaused(false);
    audioEngine.setPaused(false);
  }, []);

  return (
    <AudioContext.Provider
      value={{
        autoTrackId: resolvedAutoTrack,
        manualTrackId,
        activeTrackId,
        activeMood,
        storyBeatMood,
        storyAudioCue,
        isMatchActive,
        isPaused,
        isAudioUnlocked,
        setAutoTrackId,
        setAutoRotation,
        setRotationCaptainContext,
        setActiveMood,
        setStoryBeatMood,
        setStoryAudioCue: handleSetStoryAudioCue,
        setIsMatchActive,
        setManualTrackId: handleSetManualTrackId,
        nextTrack,
        togglePause,
        resumePlayback,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useGameAudio(): AudioContextValue {
  return useContext(AudioContext);
}
