import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { useViewportMode } from './hooks/useViewportMode';
import { useGameAudio } from './audio/AudioContext';
import { inferStoryAudioCue } from './audio/moodDirector';
import {
  resolveCaptainTrackId,
  resolveMoodToTrack,
  type BgmMood,
  type OstTrackId,
} from './audio/ostCatalog';
import { CoachTipsProvider, useCoachTips } from './CoachTipsContext';
import { useGameSettings } from './GameSettingsContext';
import { localizeStoryScene, tr, useLanguage } from './i18n';
import {
  hasStoredAutoSave,
  INITIAL_GAME_STATE,
  useGameState,
  type SaveSlotSummary,
} from './GameStateContext';
import {
  HomeScreen,
  SaveLoadModal,
  SettingsModal,
} from './components/HomeScreen';
import {
  evaluateCampaignRun,
  getCaptainBuffMultipliers,
  getSquadEnergySummary,
} from './simulationEngine';
import {
  FACILITY_CATALOG,
  getScheduledFixtureForWeek,
  PRESEASON_FRIENDLY_FIXTURE,
  SQUAD_CAMP_OPTIONS,
} from './mockData';
import type {
  CourtConditionId,
  FormationType,
  GameDifficulty,
  MatchPrepId,
  TacticalStyle,
} from './types';
import type { DevCaptainId } from './dev/devJumpTools';
import type { StoryBeatJumpTarget } from './components/StoryConversationCanvas';
import { type StoryScene } from './story/naraStory';
import { OPENING_PROLOGUE_SCENE } from './story/prologueStory';
import {
  getActiveRouteInfo,
  getPendingChampionEpilogueScene,
  getPendingGameOverScene,
  getPendingRouteStoryScene,
} from './story/routeRegistry';
import { getPendingPreMatchEncounter } from './story/preMatchEncounters';
import ameliaIdleUrl from './characters/Amelia/ameliaidlehd.webp';
import { NowPlayingToast } from './components/NowPlayingToast';
import { ChampionCreditsRoll } from './components/ChampionCreditsRoll';
import { GameOverDebriefModal } from './components/GameOverDebriefModal';

const UmaCommandStage = lazy(() =>
  import('./components/UmaCommandStage').then((m) => ({
    default: m.UmaCommandStage,
  }))
);
const ClubFacilitiesView = lazy(() =>
  import('./components/ClubFacilitiesView').then((m) => ({
    default: m.ClubFacilitiesView,
  }))
);
const PrologueStoryView = lazy(() =>
  import('./components/StoryConversationCanvas').then((m) => ({
    default: m.PrologueStoryView,
  }))
);
const CaptainSelectScreen = lazy(() =>
  import('./components/CaptainSelectScreen').then((m) => ({
    default: m.CaptainSelectScreen,
  }))
);
const JukeboxModal = lazy(() =>
  import('./components/JukeboxModal').then((m) => ({
    default: m.JukeboxModal,
  }))
);
const TopHeader = lazy(() =>
  import('./components/TopHeader').then((m) => ({
    default: m.TopHeader,
  }))
);
const CampaignFinaleBanner = lazy(() =>
  import('./components/CampaignBanners').then((m) => ({
    default: m.CampaignFinaleBanner,
  }))
);
const FieldManualModal = lazy(() =>
  import('./components/CoachTutorial').then((m) => ({
    default: m.FieldManualModal,
  }))
);
const DevJumpModal = import.meta.env.DEV
  ? lazy(() =>
    import('./components/DevJumpModal').then((m) => ({
      default: m.DevJumpModal,
    }))
  )
  : null;

function StageLoadingFallback({ message = 'Loading stage...' }: { message?: string }) {
  return (
    <div className="min-h-[240px] w-full flex items-center justify-center bg-[#2b2724] text-[#fde68a] font-mono text-xs font-bold uppercase tracking-[0.18em]">
      {message}
    </div>
  );
}

type ActiveDrawer = 'none' | 'club' | 'story';

function AppContent() {
  const { clearDismissedHints } = useCoachTips();
  const { isPhonePortrait, isRotatedPhone } = useViewportMode();
  const [dismissedRotateNotice, setDismissedRotateNotice] = useState(false);
  const {
    state,
    setTactics,
    selectRouteCaptain,
    completeOpeningPrologue,
    completeStoryScene,
    selectSquadCamp,
    runWeeklyCamp,
    activateMatchPrep,
    startHalftimeMatch,
    finishHalftimeMatch,
    completeWeekTurn,
    unlockFacility,
    setFeaturedPlayer,
    startOnboardingTutorial,
    advanceOnboardingStep,
    finishOnboardingTutorial,
    stepDownToStory,
    loadGameState,
    resetGame,
  } = useGameState();

  const {
    storyAudioCue,
    isMatchActive,
    setAutoTrackId,
    setAutoRotation,
    setRotationCaptainContext,
    setActiveMood,
    setStoryAudioCue,
    setIsMatchActive,
    setManualTrackId,
    resumePlayback,
  } = useGameAudio();
  const { setIsMuted, setMatchPlayback } = useGameSettings();
  const { language, esOverlaysReady } = useLanguage();
  const [screenMode, setScreenMode] = useState<'home' | 'playing'>('home');
  const [hasContinueSave, setHasContinueSave] = useState<boolean>(() =>
    hasStoredAutoSave()
  );
  const [activeModal, setActiveModal] = useState<
    'none' | 'save' | 'settings' | 'jukebox'
  >('none');
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>('none');
  const [manualStoryScene, setManualStoryScene] = useState<StoryScene | null>(
    null
  );
  const [holdStoryAfterCamp, setHoldStoryAfterCamp] = useState(false);
  const campHoldTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (campHoldTimerRef.current !== null) {
        window.clearTimeout(campHoldTimerRef.current);
      }
    };
  }, []);
  const [replayOpeningPrologue, setReplayOpeningPrologue] = useState(false);
  const [showChampionCredits, setShowChampionCredits] = useState(false);
  const [showGameOverRestartScreen, setShowGameOverRestartScreen] =
    useState(false);
  const [creditsFadeOutActive, setCreditsFadeOutActive] = useState(false);
  const creditsFadeTimerRef = useRef<number | null>(null);
  const [showDevJump, setShowDevJump] = useState(false);
  const [devBeatJump, setDevBeatJump] = useState<StoryBeatJumpTarget | null>(null);
  const [creditsShownForRun, setCreditsShownForRun] = useState(false);
  const [selectedLineupIds, setSelectedLineupIds] = useState<string[]>(
    state.team.players.map((p) => p.id)
  );
  const [halftimeTactic, setHalftimeTactic] =
    useState<TacticalStyle>('Balanced');
  const [halftimeFormation, setHalftimeFormation] =
    useState<FormationType>('1-2-2');
  const [halftimeRally, setHalftimeRally] = useState<boolean>(false);

  useEffect(() => {
    if (
      activeModal === 'none' &&
      !showChampionCredits &&
      activeDrawer === 'none'
    ) {
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (activeModal !== 'none') {
        setActiveModal('none');
      } else if (showChampionCredits) {
        setShowChampionCredits(false);
      } else if (activeDrawer !== 'none') {
        setActiveDrawer('none');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDrawer, activeModal, showChampionCredits]);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const handleDevKey = (e: KeyboardEvent) => {
      const keyLower = e.key.toLowerCase();
      if ((e.ctrlKey && e.shiftKey && keyLower === 'd') || (e.altKey && keyLower === 'd')) {
        e.preventDefault();
        setShowDevJump((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleDevKey);
    return () => window.removeEventListener('keydown', handleDevKey);
  }, []);

  const {
    week,
    seasonLength,
    campaignStatus,
    campaignOutcomeReason,
    selectedCampId,
    lastCampOutcome,
    halftimeState,
    activeMatchPrep,
    freshBounceActive,
    activeEventMatchBonus,
    weeklySpotlights,
    featuredPlayerId,
    team,
    matchHistory,
    leaguePoints,
    activeCaptainEvent,
    trainingSlotsUsedThisWeek,
    completedCampsThisWeek,
    usedSpotlightCampIdsThisWeek,
    hasRunCampThisWeek,
    hasPlayedMatchThisWeek,
  } = state;

  const displayWeek = Math.min(week, seasonLength);
  const onboardingStep = state.onboardingStep ?? 'done';
  const isFriendlyFixtureActive =
    onboardingStep !== 'invite' && onboardingStep !== 'done';
  const currentScheduledFixture = isFriendlyFixtureActive
    ? PRESEASON_FRIENDLY_FIXTURE
    : getScheduledFixtureForWeek(displayWeek, state.seasonFixtures);
  const currentCourtCondition: CourtConditionId =
    state.weeklyCourtCondition ?? 'standard_hardwood';
  const isCampaignOver = campaignStatus !== 'in_progress';
  const activeRoute = getActiveRouteInfo(state);
  const needsOpeningPrologue =
    (!state.hasCompletedOpeningPrologue &&
      !state.hasSelectedRouteCaptain &&
      !isCampaignOver) ||
    replayOpeningPrologue;
  const needsCaptainSelect =
    state.hasCompletedOpeningPrologue &&
    !state.hasSelectedRouteCaptain &&
    !isCampaignOver;
  const pendingGameOverScene =
    !needsOpeningPrologue &&
      !needsCaptainSelect &&
      isCampaignOver &&
      !activeCaptainEvent &&
      !halftimeState
      ? getPendingGameOverScene(state)
      : null;
  const pendingChampionEpilogueScene =
    !needsOpeningPrologue &&
      !needsCaptainSelect &&
      campaignStatus === 'champion' &&
      !activeCaptainEvent &&
      !halftimeState
      ? getPendingChampionEpilogueScene(state)
      : null;
  const preMatchEligible =
    !needsOpeningPrologue &&
    !needsCaptainSelect &&
    !isFriendlyFixtureActive &&
    !isCampaignOver &&
    !activeCaptainEvent &&
    !halftimeState;
  const pendingPreMatchScene = useMemo(
    () => (preMatchEligible ? getPendingPreMatchEncounter(state, language) : null),
    [preMatchEligible, state, language]
  );
  const pendingStoryScene =
    !needsOpeningPrologue &&
      !needsCaptainSelect &&
      !isFriendlyFixtureActive &&
      !isCampaignOver &&
      !activeCaptainEvent &&
      !halftimeState
      ? getPendingRouteStoryScene(state) ??
      state.activeMicroSkit ??
      pendingPreMatchScene ??
      null
      : pendingChampionEpilogueScene ?? pendingGameOverScene;
  const completedRouteSceneCount = activeRoute.scenes.filter((s) =>
    state.seenStorySceneIds.includes(s.id)
  ).length;
  const isPendingStoryTransition = Boolean(
    !manualStoryScene && holdStoryAfterCamp && pendingStoryScene
  );
  const activeStoryScene =
    showChampionCredits || showGameOverRestartScreen
      ? null
      : manualStoryScene ?? (holdStoryAfterCamp ? null : pendingStoryScene);
  const localizedPrologueScene = useMemo(
    () => localizeStoryScene(OPENING_PROLOGUE_SCENE, language),
    [esOverlaysReady, language]
  );
  const localizedActiveStoryScene = useMemo(
    () => (activeStoryScene ? localizeStoryScene(activeStoryScene, language) : null),
    [activeStoryScene, esOverlaysReady, language]
  );
  const squadEnergy = getSquadEnergySummary(team.players, language);
  const activeCamp =
    SQUAD_CAMP_OPTIONS.find((c) => c.id === selectedCampId) ??
    SQUAD_CAMP_OPTIONS[0]!;
  const campaignEvaluation = evaluateCampaignRun(
    {
      status: campaignStatus,
      players: team.players,
      matchHistory,
      leaguePoints,
      unlockedFacilitiesCount: team.unlockedFacilities.length,
    },
    language
  );

  useEffect(() => {
    return () => {
      if (creditsFadeTimerRef.current !== null) {
        window.clearTimeout(creditsFadeTimerRef.current);
      }
    };
  }, []);

  const totalFans = team.players.reduce((sum, p) => sum + p.fanbase, 0);
  const latestMatch = isFriendlyFixtureActive
    ? state.performanceHistory[0] && !state.performanceHistory[0].isOfficial
      ? state.performanceHistory[0]
      : undefined
    : matchHistory[0];
  const captainBuffs = getCaptainBuffMultipliers(team.players);
  const activeCaptain = captainBuffs.captain;

  useEffect(() => {
    if (
      campaignStatus === 'champion' &&
      !creditsShownForRun &&
      !activeStoryScene &&
      !activeCaptainEvent &&
      !halftimeState
    ) {
      setCreditsShownForRun(true);
      setShowChampionCredits(true);
    } else if (campaignStatus === 'in_progress' && creditsShownForRun && !showChampionCredits) {
      setCreditsShownForRun(false);
    }
  }, [
    activeCaptainEvent,
    activeStoryScene,
    campaignStatus,
    creditsShownForRun,
    halftimeState,
    showChampionCredits,
  ]);

  useEffect(() => {
    let targetMood: BgmMood = 'daily';
    let targetTrack: OstTrackId | null = null;
    let useRotation = false;
    let rotationMode: 'daily' | 'match' = 'daily';
    let hardCut = false;
    let keepIfInCaptainPlaylist = false;

    if (screenMode === 'home') {
      targetMood = 'main_menu';
      targetTrack = 'main_menu';
    } else if (showChampionCredits) {
      targetMood = 'character_vocal';
      targetTrack = resolveCaptainTrackId(activeRoute.captainId, 'vocal');
    } else if (showGameOverRestartScreen) {
      targetMood = 'bad_ending';
      targetTrack = 'expected_outcome';
    } else if (needsOpeningPrologue) {
      const cue = storyAudioCue ?? inferStoryAudioCue(OPENING_PROLOGUE_SCENE, 0);
      targetMood = cue.mood;
      targetTrack =
        cue.trackId ?? resolveMoodToTrack(cue.mood, activeRoute.captainId);
      hardCut = Boolean(cue.hardCut);
    } else if (needsCaptainSelect) {
      targetMood = 'character_inst';
      targetTrack = 'giovanna_inst';
    } else if (
      activeStoryScene?.isMicroSkit &&
      !(storyAudioCue?.trackId ?? activeStoryScene.trackId)
    ) {
      return;
    } else if (activeStoryScene) {
      const cue = storyAudioCue ?? inferStoryAudioCue(activeStoryScene, 0);
      if (activeStoryScene.id.startsWith('gameover_') || cue.mood === 'bad_ending') {
        targetMood = 'bad_ending';
        targetTrack = 'expected_outcome';
      } else if (cue.trackId) {
        targetMood = cue.mood;
        targetTrack = cue.trackId;
        hardCut = Boolean(cue.hardCut);
      } else if (cue.mood === 'daily' || cue.mood === 'rotation') {
        targetMood = 'daily';
        useRotation = true;
      } else {
        targetMood = cue.mood;
        targetTrack = resolveMoodToTrack(cue.mood, activeRoute.captainId);
        hardCut = Boolean(cue.hardCut);
        keepIfInCaptainPlaylist = Boolean(
          !hardCut &&
          cue.mood !== 'silence' &&
          cue.mood !== 'character_vocal' &&
          cue.mood !== 'final_match'
        );
      }
    } else if (campaignStatus === 'champion') {
      targetMood = 'daily';
      useRotation = true;
    } else if (campaignStatus === 'runner_up') {
      targetMood = 'character_inst';
      targetTrack = resolveCaptainTrackId(
        activeRoute.captainId,
        'instrumental'
      );
    } else if (campaignStatus === 'eliminated') {
      targetMood = 'bad_ending';
      targetTrack = 'expected_outcome';
    } else if (
      displayWeek >= seasonLength &&
      (isMatchActive || halftimeState || !hasPlayedMatchThisWeek)
    ) {
      targetMood = 'final_match';
      targetTrack = 'the_court';
    } else if (isMatchActive || halftimeState) {
      targetMood = 'match';
      useRotation = true;
      rotationMode = 'match';
    } else {
      targetMood = 'daily';
      useRotation = true;
    }

    setActiveMood(targetMood);
    if (useRotation) {
      setAutoRotation(true, rotationMode);
    } else {
      setAutoTrackId(targetTrack, { hardCut, keepIfInCaptainPlaylist });
    }
  }, [
    activeRoute.captainId,
    activeStoryScene,
    campaignStatus,
    displayWeek,
    halftimeState,
    hasPlayedMatchThisWeek,
    isMatchActive,
    needsCaptainSelect,
    needsOpeningPrologue,
    screenMode,
    seasonLength,
    setActiveMood,
    setAutoRotation,
    setAutoTrackId,
    showChampionCredits,
    storyAudioCue,
  ]);

  useEffect(() => {
    const selectedCaptainId = state.hasSelectedRouteCaptain
      ? activeRoute.captainId
      : null;
    const allowCaptainTheme = Boolean(
      campaignStatus === 'champion' ||
      showChampionCredits ||
      activeStoryScene?.id.startsWith('epilogue_')
    );
    setRotationCaptainContext(selectedCaptainId, allowCaptainTheme);
  }, [
    activeRoute.captainId,
    activeStoryScene?.id,
    campaignStatus,
    setRotationCaptainContext,
    showChampionCredits,
    state.hasSelectedRouteCaptain,
  ]);

  const hasAffordableFacility = FACILITY_CATALOG.some(
    (f) => !team.unlockedFacilities.includes(f.id) && team.funds >= f.cost
  );
  const clubSpotlightEligible =
    !activeStoryScene &&
    !activeCaptainEvent &&
    !halftimeState &&
    !isMatchActive &&
    activeDrawer === 'none' &&
    activeModal === 'none' &&
    !isCampaignOver &&
    !isPendingStoryTransition &&
    onboardingStep === 'done' &&
    matchHistory.length >= 1 &&
    team.unlockedFacilities.length <= 1 &&
    hasAffordableFacility;

  const isTrainingView =
    screenMode === 'playing' &&
    !needsOpeningPrologue &&
    !needsCaptainSelect &&
    !isCampaignOver &&
    !activeStoryScene &&
    !activeCaptainEvent &&
    !halftimeState &&
    !isMatchActive &&
    activeDrawer === 'none' &&
    activeModal === 'none' &&
    onboardingStep !== 'friendly_stance' &&
    onboardingStep !== 'friendly_shape' &&
    onboardingStep !== 'friendly_prep_video' &&
    onboardingStep !== 'friendly_prep_cryo' &&
    onboardingStep !== 'friendly_prep_media' &&
    onboardingStep !== 'friendly_ht' &&
    onboardingStep !== 'friendly_ft' &&
    onboardingStep !== 'friendly_ft_2' &&
    (!hasRunCampThisWeek || isPendingStoryTransition) &&
    !hasPlayedMatchThisWeek;
  const wasTrainingViewRef = useRef(false);
  const featuredPlayerIdRef = useRef(featuredPlayerId);
  featuredPlayerIdRef.current = featuredPlayerId;

  useEffect(() => {
    const wasTraining = wasTrainingViewRef.current;
    wasTrainingViewRef.current = isTrainingView;
    const captainId = activeCaptain?.id;
    if (
      !wasTraining &&
      isTrainingView &&
      captainId &&
      featuredPlayerIdRef.current !== captainId
    ) {
      setFeaturedPlayer(captainId);
    }
  }, [activeCaptain?.id, isTrainingView, setFeaturedPlayer]);

  const handleRestartGame = (nextDifficulty?: GameDifficulty) => {
    if (campHoldTimerRef.current !== null) {
      window.clearTimeout(campHoldTimerRef.current);
      campHoldTimerRef.current = null;
    }
    setHoldStoryAfterCamp(false);
    resetGame(nextDifficulty);
    clearDismissedHints();
    setManualTrackId(null);
    resumePlayback();
    setIsMuted(false);
    setStoryAudioCue(null);
    setIsMatchActive(false);
    setHalftimeTactic('Balanced');
    setHalftimeFormation('1-2-2');
    setHalftimeRally(false);
    setSelectedLineupIds(INITIAL_GAME_STATE.team.players.map((p) => p.id));
    setActiveModal('none');
    setActiveDrawer('none');
    setManualStoryScene(null);
    setReplayOpeningPrologue(false);
    setShowChampionCredits(false);
    setShowGameOverRestartScreen(false);
    setCreditsFadeOutActive(false);
    setHasContinueSave(true);
    setScreenMode('playing');
  };

  const handleLoadSlot = (slot: SaveSlotSummary) => {
    if (campHoldTimerRef.current !== null) {
      window.clearTimeout(campHoldTimerRef.current);
      campHoldTimerRef.current = null;
    }
    setHoldStoryAfterCamp(false);
    loadGameState(slot.state);
    setManualTrackId(null);
    setStoryAudioCue(null);
    setIsMatchActive(false);
    const restoredTactic =
      (slot.state.halftimeState?.tactic as TacticalStyle | undefined) ??
      slot.state.team.tacticalStyle ??
      'Balanced';
    setHalftimeTactic(restoredTactic);
    setHalftimeFormation(
      slot.state.halftimeState?.formation ?? slot.state.team.formation ?? '1-2-2'
    );
    setHalftimeRally(false);
    setSelectedLineupIds(slot.state.team.players.map((p) => p.id));
    setActiveModal('none');
    setActiveDrawer('none');
    setManualStoryScene(null);
    setReplayOpeningPrologue(false);
    setShowChampionCredits(false);
    setShowGameOverRestartScreen(false);
    setCreditsFadeOutActive(false);
    setHasContinueSave(true);
    setScreenMode('playing');
  };

  const devCurrentScene = needsOpeningPrologue
    ? OPENING_PROLOGUE_SCENE
    : activeStoryScene;

  const handleApplyDevState = (
    nextState: Parameters<typeof loadGameState>[0],
    opts?: {
      screenMode?: 'home' | 'playing';
      replayPrologue?: boolean;
      clearManualScene?: boolean;
    }
  ) => {
    loadGameState(nextState);
    setSelectedLineupIds(nextState.team.players.map((p) => p.id));
    setActiveModal('none');
    setActiveDrawer('none');
    setShowChampionCredits(false);
    setHoldStoryAfterCamp(false);
    setDevBeatJump(null);
    if (opts?.clearManualScene !== false) {
      setManualStoryScene(null);
    }
    setReplayOpeningPrologue(Boolean(opts?.replayPrologue));
    if (opts?.screenMode) {
      if (opts.screenMode === 'playing') setHasContinueSave(true);
      setScreenMode(opts.screenMode);
    }
  };

  const handleLaunchSceneAtBeat = (
    scene: StoryScene,
    beatIdx: number,
    captainId?: string
  ) => {
    setActiveDrawer('none');
    setActiveModal('none');
    setShowChampionCredits(false);
    setHoldStoryAfterCamp(false);
    setHasContinueSave(true);
    setScreenMode('playing');

    if (scene.id === OPENING_PROLOGUE_SCENE.id) {
      setManualStoryScene(null);
      setReplayOpeningPrologue(true);
      setDevBeatJump({ sceneId: scene.id, beatIdx, nonce: Date.now() });
      return;
    }

    setReplayOpeningPrologue(false);
    const nextPlayers = captainId
      ? state.team.players.map((p) => ({ ...p, isCaptain: p.id === captainId }))
      : state.team.players;
    const resolvedCapId =
      captainId ?? state.routeCaptainId ?? activeRoute.captainId;
    loadGameState({
      ...state,
      hasCompletedOpeningPrologue: true,
      hasSelectedRouteCaptain: true,
      routeCaptainId: resolvedCapId,
      featuredPlayerId: resolvedCapId,
      team: { ...state.team, players: nextPlayers },
      agency: { ...state.team, players: nextPlayers },
    });
    setManualStoryScene(scene);
    setDevBeatJump({ sceneId: scene.id, beatIdx, nonce: Date.now() });
  };

  interface TrailerCaptureApi {
    goHome: () => void;
    goMatchPrep: (week?: number, captainId?: DevCaptainId) => void;
    activatePrep: (prepId: Exclude<MatchPrepId, 'none'>) => void;
    setPlaybackMode: (mode: 'live_2d' | 'quick_sim') => void;
    startLive1stHalf: () => void;
    setHalftimeGameplan: (formation: FormationType, tactic: TacticalStyle) => void;
    startLive2ndHalf: (
      formation?: FormationType,
      tactic?: TacticalStyle,
      captainRally?: boolean
    ) => void;
    goDialogueBeat: (
      captainId?: DevCaptainId,
      routeSceneIndex?: number,
      beatIdx?: number
    ) => void;
    getDebugState: () => {
      screenMode: 'home' | 'playing';
      week: number;
      hasHalftime: boolean;
      hasPlayedMatch: boolean;
      hasStory: boolean;
      hasPitchSvg: boolean;
    };
  }

  const captureApiRef = useRef<TrailerCaptureApi | null>(null);
  captureApiRef.current = import.meta.env.DEV
    ? {
      goHome: () => {
        setActiveDrawer('none');
        setActiveModal('none');
        setShowChampionCredits(false);
        setManualStoryScene(null);
        setReplayOpeningPrologue(false);
        setScreenMode('home');
      },
      goMatchPrep: (week = 6, captainId = 'player_01') => {
        void import('./dev/devJumpTools').then(({ buildDevJumpState }) => {
          const nextState = buildDevJumpState(state, {
            target: 'campaign',
            week,
            captainId,
            phase: 'post_camp',
            leaguePoints: Math.max(0, (week - 1) * 3),
            campaignStatus: 'in_progress',
            energyPreset: 'fresh',
            storySuppression: 'all_triggered',
          });
          handleApplyDevState(nextState, { screenMode: 'playing' });
        });
      },
      activatePrep: (prepId) => {
        activateMatchPrep(prepId);
      },
      setPlaybackMode: (mode) => {
        setMatchPlayback(mode);
      },
      startLive1stHalf: () => {
        startHalftimeMatch({
          participatingPlayerIds: state.team.players.map((p) => p.id),
        });
      },
      setHalftimeGameplan: (formation, tactic) => {
        setHalftimeFormation(formation);
        setHalftimeTactic(tactic);
      },
      startLive2ndHalf: (
        formation = '1-1-2-1',
        tactic = 'Attacking',
        captainRally = true
      ) => {
        finishHalftimeMatch({ formation, tactic, captainRally });
      },
      goDialogueBeat: (
        captainId = 'player_01',
        routeSceneIndex = 1,
        beatIdx = 2
      ) => {
        void import('./dev/devJumpTools').then(({ getDevSceneCatalog }) => {
          const routeScenes = getDevSceneCatalog().filter(
            (entry) =>
              entry.category === 'route' && entry.captainId === captainId
          );
          const entry = routeScenes[routeSceneIndex] ?? routeScenes[0];
          if (!entry) return;
          handleLaunchSceneAtBeat(entry.scene, beatIdx, captainId);
        });
      },
      getDebugState: () => ({
        screenMode,
        week: state.week,
        hasHalftime: Boolean(state.halftimeState),
        hasPlayedMatch: state.hasPlayedMatchThisWeek,
        hasStory: Boolean(activeStoryScene),
        hasPitchSvg: Boolean(document.querySelector('svg[viewBox]')),
      }),
    }
    : null;

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const win = window as Window & { __TRAILER_CAPTURE__?: TrailerCaptureApi };
    win.__TRAILER_CAPTURE__ = {
      goHome: () => captureApiRef.current?.goHome(),
      goMatchPrep: (week, captainId) =>
        captureApiRef.current?.goMatchPrep(week, captainId),
      activatePrep: (prepId) => captureApiRef.current?.activatePrep(prepId),
      setPlaybackMode: (mode) => captureApiRef.current?.setPlaybackMode(mode),
      startLive1stHalf: () => captureApiRef.current?.startLive1stHalf(),
      setHalftimeGameplan: (formation, tactic) =>
        captureApiRef.current?.setHalftimeGameplan(formation, tactic),
      startLive2ndHalf: (formation, tactic, captainRally) =>
        captureApiRef.current?.startLive2ndHalf(
          formation,
          tactic,
          captainRally
        ),
      goDialogueBeat: (captainId, routeSceneIndex, beatIdx) =>
        captureApiRef.current?.goDialogueBeat(
          captainId,
          routeSceneIndex,
          beatIdx
        ),
      getDebugState: () =>
        captureApiRef.current?.getDebugState() ?? {
          screenMode: 'home',
          week: 1,
          hasHalftime: false,
          hasPlayedMatch: false,
          hasStory: false,
          hasPitchSvg: false,
        },
    };
    return () => {
      delete win.__TRAILER_CAPTURE__;
    };
  }, []);

  const renderDevOverlay = () => {
    if (!import.meta.env.DEV || !DevJumpModal || !showDevJump) return null;
    return (
      <Suspense fallback={null}>
        <DevJumpModal
          state={state}
          screenMode={screenMode}
          currentScene={devCurrentScene}
          currentBeatJump={devBeatJump}
          onApplyState={handleApplyDevState}
          onLaunchSceneAtBeat={handleLaunchSceneAtBeat}
          onJumpBeatInCurrentScene={(beatIdx) => {
            if (!devCurrentScene) return;
            setDevBeatJump({
              sceneId: devCurrentScene.id,
              beatIdx,
              nonce: Date.now(),
            });
          }}
          onOpenHome={() => setScreenMode('home')}
          onOpenCredits={() => {
            setScreenMode('playing');
            setReplayOpeningPrologue(false);
            setManualStoryScene(null);
            setShowChampionCredits(true);
          }}
          onClose={() => setShowDevJump(false)}
        />
      </Suspense>
    );
  };

  const renderActiveScreen = () => {
    if (screenMode === 'home') {
      return (
        <HomeScreen
          currentState={state}
          hasContinueSave={
            hasContinueSave ||
            state.hasCompletedOpeningPrologue ||
            state.week > 1
          }
          onContinue={() => {
            setHasContinueSave(true);
            setScreenMode('playing');
          }}
          onNewGame={(difficulty) => handleRestartGame(difficulty)}
          onLoadSlot={handleLoadSlot}
        />
      );
    }

    if (needsOpeningPrologue) {
      return (
        <Suspense
          fallback={
            <div className="vn-embroidered-bg min-h-dvh flex items-center justify-center">
              <StageLoadingFallback message="Loading opening prologue..." />
            </div>
          }
        >
          <PrologueStoryView
            key={localizedPrologueScene.id}
            scene={localizedPrologueScene}
            players={team.players}
            featuredPlayerId={featuredPlayerId}
            onSelectFeaturedPlayer={setFeaturedPlayer}
            storyBeatJump={devBeatJump}
            onComplete={(moraleDelta, teamName) => {
              completeOpeningPrologue(moraleDelta, teamName);
              setReplayOpeningPrologue(false);
              setDevBeatJump(null);
            }}
          />
        </Suspense>
      );
    }

    if (needsCaptainSelect) {
      return (
        <Suspense
          fallback={
            <div className="vn-embroidered-bg min-h-dvh flex items-center justify-center">
              <StageLoadingFallback message="Opening scouting dossiers..." />
            </div>
          }
        >
          <CaptainSelectScreen
            teamName={team.name}
            players={team.players}
            onSelectCaptain={selectRouteCaptain}
            onReplayPrologue={() => setReplayOpeningPrologue(true)}
          />
        </Suspense>
      );
    }

    return (
      <>
        <div
          className={
            isPhonePortrait
              ? 'h-dvh overflow-hidden flex flex-col bg-[#14110f] text-[#f4efe6]'
              : 'min-h-screen lg:h-dvh lg:overflow-hidden flex flex-col bg-[#2b2724] text-[#f4efe6]'
          }
        >
          <Suspense
            fallback={
              <div className="h-14 w-full bg-[#1e1b18] border-b-2 border-[#0c120f] shrink-0" />
            }
          >
            <TopHeader
              teamName={team.name}
              displayWeek={displayWeek}
              seasonLength={seasonLength}
              trainingSlotsUsed={trainingSlotsUsedThisWeek}
              hasRunCampThisWeek={hasRunCampThisWeek}
              hasPlayedMatchThisWeek={hasPlayedMatchThisWeek}
              funds={team.funds}
              leaguePoints={leaguePoints}
              avgStamina={squadEnergy.avgStamina}
              avgStress={squadEnergy.avgStress}
              hasAffordableFacility={hasAffordableFacility}
              clubSpotlightEligible={clubSpotlightEligible}
              activeDrawer={activeDrawer}
              storyProgressLabel={`${completedRouteSceneCount}/${activeRoute.scenes.length}`}
              isCampaignOver={isCampaignOver}
              onToggleDrawer={(drawer) =>
                setActiveDrawer((prev) => (prev === drawer ? 'none' : drawer))
              }
              onOpenSaveModal={() => setActiveModal('save')}
              onOpenSettings={() => setActiveModal('settings')}
              onOpenJukebox={() => setActiveModal('jukebox')}
              onGoHome={() => {
                setActiveDrawer('none');
                setHasContinueSave(true);
                setScreenMode('home');
              }}
              onRestart={() => handleRestartGame(state.difficulty)}
            />
          </Suspense>

          <main
            className={
              isPhonePortrait
                ? 'flex-1 min-h-0 relative overflow-hidden'
                : 'flex-1 min-h-0 overflow-y-auto'
            }
          >
            <div
              className={
                isPhonePortrait
                  ? 'h-full w-full flex flex-col'
                  : 'max-w-[1760px] w-full mx-auto px-3 sm:px-5 xl:px-6 py-2.5 sm:py-3 space-y-2.5 lg:h-full lg:flex lg:flex-col'
              }
            >
              {!activeStoryScene && campaignStatus !== 'in_progress' && (
                <Suspense fallback={null}>
                  <CampaignFinaleBanner
                    campaignStatus={campaignStatus}
                    campaignOutcomeReason={campaignOutcomeReason}
                    campaignEvaluation={campaignEvaluation}
                    leaguePoints={leaguePoints}
                    activeCaptainName={activeCaptain?.name}
                    totalFans={totalFans}
                    unlockedFacilitiesCount={team.unlockedFacilities.length}
                    onReplayCredits={() => setShowChampionCredits(true)}
                    onResetGame={() => handleRestartGame(state.difficulty)}
                  />
                </Suspense>
              )}

              <Suspense fallback={<StageLoadingFallback message="Preparing command stage..." />}>
                <UmaCommandStage
                  team={team}
                  difficulty={state.difficulty}
                  hasAffordableFacility={hasAffordableFacility}
                  onOpenClubDrawer={() => setActiveDrawer('club')}
                  featuredPlayerId={featuredPlayerId}
                  displayWeek={displayWeek}
                  seasonLength={seasonLength}
                  leaguePoints={leaguePoints}
                  matchHistoryCount={matchHistory.length}
                  selectedCampId={selectedCampId}
                  activeCamp={activeCamp}
                  lastCampOutcome={lastCampOutcome}
                  lastWeekSummary={state.lastWeekSummary}
                  weeklySpotlights={weeklySpotlights}
                  squadEnergy={squadEnergy}
                  currentScheduledFixture={currentScheduledFixture}
                  weeklyCourtCondition={currentCourtCondition}
                  activeMatchPrep={activeMatchPrep}
                  freshBounceActive={freshBounceActive}
                  activeEventMatchBonus={activeEventMatchBonus}
                  halftimeState={halftimeState}
                  halftimeTactic={halftimeTactic}
                  halftimeFormation={halftimeFormation}
                  halftimeRally={halftimeRally}
                  selectedLineupIds={selectedLineupIds}
                  latestMatch={latestMatch}
                  isCampaignOver={isCampaignOver}
                  trainingSlotsUsed={trainingSlotsUsedThisWeek}
                  completedCampsThisWeek={completedCampsThisWeek}
                  usedSpotlightCampIdsThisWeek={usedSpotlightCampIdsThisWeek}
                  hasRunCampThisWeek={hasRunCampThisWeek}
                  hasPlayedMatchThisWeek={hasPlayedMatchThisWeek}
                  onSelectFeaturedPlayer={setFeaturedPlayer}
                  onSelectCamp={selectSquadCamp}
                  onRunWeeklyCamp={() => {
                    setHoldStoryAfterCamp(true);
                    if (campHoldTimerRef.current !== null) {
                      window.clearTimeout(campHoldTimerRef.current);
                    }
                    campHoldTimerRef.current = window.setTimeout(() => {
                      campHoldTimerRef.current = null;
                      setHoldStoryAfterCamp(false);
                    }, 1150);
                    runWeeklyCamp();
                  }}
                  onSetTactics={setTactics}
                  onActivateMatchPrep={(prepId) => {
                    if (prepId !== 'none') {
                      activateMatchPrep(prepId);
                    }
                  }}
                  onStartHalftimeMatch={(opts) => {
                    if (campHoldTimerRef.current !== null) {
                      window.clearTimeout(campHoldTimerRef.current);
                      campHoldTimerRef.current = null;
                    }
                    setHoldStoryAfterCamp(false);
                    setHalftimeTactic(team.tacticalStyle);
                    setHalftimeFormation(team.formation);
                    setHalftimeRally(false);
                    startHalftimeMatch(opts);
                  }}
                  onFinishHalftimeMatch={finishHalftimeMatch}
                  onSetHalftimeTactic={setHalftimeTactic}
                  onSetHalftimeFormation={setHalftimeFormation}
                  onToggleHalftimeRally={() => setHalftimeRally((prev) => !prev)}
                  onAdvanceWeek={() => {
                    if (campHoldTimerRef.current !== null) {
                      window.clearTimeout(campHoldTimerRef.current);
                      campHoldTimerRef.current = null;
                    }
                    setHoldStoryAfterCamp(false);
                    completeWeekTurn(selectedLineupIds);
                  }}
                  onboardingStep={onboardingStep}
                  onStartOnboarding={startOnboardingTutorial}
                  onAdvanceOnboarding={advanceOnboardingStep}
                  onFinishOnboarding={finishOnboardingTutorial}
                  seenStorySceneIds={state.seenStorySceneIds}
                  activeStoryScene={localizedActiveStoryScene}
                  storyBeatJump={devBeatJump}
                  isPendingStoryTransition={isPendingStoryTransition}
                  onCompleteStoryScene={(sceneId, moraleDelta, outcome) => {
                    const isEpilogue = sceneId.startsWith('epilogue_');
                    const isGameOver = sceneId.startsWith('gameover_');
                    if (isEpilogue || isGameOver) {
                      if (creditsFadeTimerRef.current !== null) {
                        window.clearTimeout(creditsFadeTimerRef.current);
                      }
                      setCreditsFadeOutActive(true);
                      creditsFadeTimerRef.current = window.setTimeout(() => {
                        creditsFadeTimerRef.current = null;
                        completeStoryScene(sceneId, moraleDelta, outcome);
                        setManualStoryScene(null);
                        setDevBeatJump(null);
                        if (isEpilogue) {
                          setCreditsShownForRun(true);
                          setShowChampionCredits(true);
                        } else {
                          setShowGameOverRestartScreen(true);
                        }
                        setCreditsFadeOutActive(false);
                      }, 480);
                      return;
                    }
                    completeStoryScene(sceneId, moraleDelta, outcome);
                    setManualStoryScene(null);
                    setDevBeatJump(null);
                  }}
                />
              </Suspense>
            </div>
          </main>

          {activeDrawer !== 'none' && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={
                activeDrawer === 'club'
                  ? 'Club Facilities'
                  : activeRoute.routeTitle
              }
              className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#14110f]/85"
              onClick={() => setActiveDrawer('none')}
            >
              <div
                className={`w-full ${activeDrawer === 'club'
                  ? 'max-w-6xl flex items-center justify-center gap-4 lg:gap-8 pointer-events-none'
                  : 'max-w-5xl'
                  }`}
              >
                {activeDrawer === 'club' && (
                  <div
                    className="hidden md:flex flex-col items-center justify-end shrink-0 w-[260px] lg:w-[340px] select-none pointer-events-none"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="pointer-events-auto relative z-20 w-[250px] lg:w-[290px] rounded border-2 border-[#0c120f] bg-[#fef3c7] text-[#161e29] p-3.5 shadow-[4px_4px_0_#0c120f]">
                      <p className="text-xs font-medium leading-relaxed text-[#2b2724]">
                        “Improving our club facilities pays off on the court, Míster. Better gear and recovery setups bring sharper match results every Sunday.”
                      </p>
                      <span
                        aria-hidden="true"
                        className="block absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-[#fef3c7] border-r-2 border-b-2 border-[#0c120f]"
                      />
                    </div>
                    <img
                      src={ameliaIdleUrl}
                      alt="Amelia"
                      className="relative z-10 h-[min(78vh,680px)] lg:h-[min(88vh,840px)] w-auto max-w-none object-contain object-bottom -mt-20 lg:-mt-28 pointer-events-none"
                    />
                  </div>
                )}

                <div
                  className={`pointer-events-auto relative w-full ${activeDrawer === 'club' ? 'max-w-2xl lg:max-w-3xl' : 'max-w-5xl'
                    } max-h-[90dvh] flex flex-col bg-[#2b2724] border-2 border-[#0c120f] rounded shadow-[6px_6px_0_#14110f] overflow-hidden`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between px-3.5 py-3 sm:px-5 sm:py-3.5 border-b-2 border-[#0c120f] bg-[#1e1b18]">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-base font-black uppercase text-[#f4efe6]">
                        {activeDrawer === 'club'
                          ? 'Club Facilities'
                          : activeRoute.routeTitle.replace(/^[^\w\s]+\s*/u, '')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveDrawer('none')}
                      aria-label="Close popup"
                      className="p-1.5 rounded-sm bg-[#3d3630] hover:bg-[#4a423b] border border-[#0c120f] text-[#f4efe6] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
                    {activeDrawer === 'club' && (
                      <Suspense fallback={<StageLoadingFallback message="Loading facilities..." />}>
                        <ClubFacilitiesView
                          team={team}
                          halftimeState={halftimeState}
                          isCampaignOver={isCampaignOver}
                          onUnlockFacility={unlockFacility}
                        />
                      </Suspense>
                    )}

                    {activeDrawer === 'story' && (
                      <div className="space-y-3">
                        <p className="font-mono text-xs text-[#d8cfc4]">
                          {tr(
                            language,
                            'KEY CHAPTERS TRIGGER AT SEASON MILESTONES. REPLAY ANY UNLOCKED SCENE ANYTIME.',
                            'LOS CAPÍTULOS CLAVE SE ACTIVAN EN HITOS DE TEMPORADA. PUEDES REPETIR CUALQUIER ESCENA DESBLOQUEADA.',
                            '主要チャプターはシーズンの節目で発生します。解放済みのシーンはいつでも再生できます。'
                          )}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          {activeRoute.scenes.map((rawEp) => {
                            const ep = localizeStoryScene(rawEp, language);
                            const isRead = state.seenStorySceneIds.includes(rawEp.id);
                            const isUnlocked = rawEp.shouldTrigger(state);
                            const isSkit = rawEp.kind === 'skit';
                            return (
                              <div
                                key={ep.id}
                                className={`rounded border-2 border-[#161e29] shadow-[3px_3px_0_#0c120f] p-4 flex flex-col justify-between gap-3 ${isRead
                                  ? 'bg-[#ebe3d3] text-[#161e29]'
                                  : isUnlocked
                                    ? isSkit
                                      ? 'bg-[#fef3c7] text-[#161e29]'
                                      : 'bg-[#f5f0e6] text-[#161e29]'
                                    : 'bg-[#1e1b18] border-[#0c120f] text-[#94a3b8]'
                                  }`}
                              >
                                <div className="space-y-1.5">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span
                                      className={`font-mono text-[11px] font-bold uppercase ${!isUnlocked && !isRead
                                        ? 'text-[#94a3b8]'
                                        : isSkit
                                          ? 'text-[#b45309]'
                                          : 'text-[#15803d]'
                                        }`}
                                    >
                                      {ep.chapterLabel}
                                    </span>
                                    <span
                                      className={`font-mono px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase border ${isRead
                                        ? 'bg-[#dcfce7] border-[#15803d] text-[#166534]'
                                        : isUnlocked
                                          ? 'bg-[#e11d48] border-[#161e29] text-white'
                                          : 'bg-[#2b2724] border-[#695f56] text-[#94a3b8]'
                                        }`}
                                    >
                                      {isRead
                                        ? tr(language, '✓ READ', '✓ LEÍDO', '✓ 既読')
                                        : isUnlocked
                                          ? tr(language, 'READY', 'LISTO', '視聴可能')
                                          : ep.unlockHint}
                                    </span>
                                  </div>
                                  <h3
                                    className={`font-display text-base font-black ${!isUnlocked && !isRead
                                      ? 'text-[#d8cfc4]'
                                      : 'text-[#161e29]'
                                      }`}
                                  >
                                    {ep.title}
                                  </h3>
                                  <p
                                    className={`font-mono text-[11px] ${!isUnlocked && !isRead
                                      ? 'text-[#7f91ad]'
                                      : 'text-[#475569]'
                                      }`}
                                  >
                                    {isSkit
                                      ? tr(language, 'SHORT SKIT', 'ESCENA CORTA', 'ショートスキット')
                                      : tr(language, 'KEY CHAPTER', 'CAPÍTULO CLAVE', '主要チャプター')}{' '}
                                    • {ep.unlockHint} • {ep.beats.length}{' '}
                                    {tr(language, 'BEATS', 'LÍNEAS', 'ビート')}
                                  </p>
                                </div>

                                <div className="flex justify-end">
                                  <button
                                    type="button"
                                    disabled={!isUnlocked && !isRead}
                                    onClick={() => {
                                      if (!isUnlocked && !isRead) return;
                                      setActiveDrawer('none');
                                      setManualStoryScene(ep);
                                    }}
                                    className={`font-mono px-3 py-1.5 rounded-sm text-xs font-bold border-2 transition ${!isUnlocked && !isRead
                                      ? 'bg-[#2b2724] border-[#524942] text-[#64748b] cursor-not-allowed'
                                      : isRead
                                        ? 'bg-[#f5f0e6] hover:bg-white text-[#161e29] border-[#161e29] shadow-[2px_2px_0_#0c120f] cursor-pointer active:translate-y-0.5'
                                        : 'bg-[#161e29] hover:bg-[#243040] text-[#fde68a] border-[#161e29] shadow-[2px_2px_0_#0c120f] cursor-pointer active:translate-y-0.5'
                                      }`}
                                  >
                                    {!isUnlocked && !isRead
                                      ? 'LOCKED'
                                      : isRead
                                        ? '↻ REPLAY'
                                        : 'PLAY CHAPTER'}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <Suspense fallback={null}>
          <FieldManualModal />
        </Suspense>
        {activeModal === 'save' && (
          <SaveLoadModal
            currentState={state}
            canSaveCurrent={
              !halftimeState &&
              !activeCaptainEvent &&
              !state.activeMicroSkit &&
              !isCampaignOver
            }
            onSaveToSlot={() => { }}
            onLoadSlot={handleLoadSlot}
            onClose={() => setActiveModal('none')}
          />
        )}
        {activeModal === 'settings' && (
          <SettingsModal
            activeRunDifficulty={state.difficulty}
            onStepDownToStory={stepDownToStory}
            onClose={() => setActiveModal('none')}
          />
        )}
        {activeModal === 'jukebox' && (
          <Suspense fallback={null}>
            <JukeboxModal onClose={() => setActiveModal('none')} />
          </Suspense>
        )}
        {creditsFadeOutActive && (
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[70] bg-[#0c0a09] animate-[spotlight-backdrop-in_450ms_ease-out_forwards]"
          />
        )}
        {showGameOverRestartScreen && (
          <GameOverDebriefModal
            team={team}
            difficulty={state.difficulty}
            displayWeek={displayWeek}
            leaguePoints={leaguePoints}
            matchHistory={matchHistory}
            squadEnergy={squadEnergy}
            campaignEvaluation={campaignEvaluation}
            campaignOutcomeReason={state.campaignOutcomeReason}
            lastWeekSummary={state.lastWeekSummary}
            onRestartSeason={() => handleRestartGame(state.difficulty)}
            onReturnHome={() => {
              setShowGameOverRestartScreen(false);
              setScreenMode('home');
            }}
          />
        )}
        {showChampionCredits && (
          <ChampionCreditsRoll
            teamName={team.name}
            captain={activeCaptain}
            captainId={activeRoute.captainId}
            campaignEvaluation={campaignEvaluation}
            leaguePoints={leaguePoints}
            totalFans={totalFans}
            unlockedFacilitiesCount={team.unlockedFacilities.length}
            onClose={() => {
              setShowChampionCredits(false);
              setScreenMode('home');
            }}
          />
        )}
      </>
    );
  };

  const showNowPlayingToast =
    screenMode === 'playing' &&
    !needsOpeningPrologue &&
    !needsCaptainSelect &&
    !activeStoryScene &&
    !activeCaptainEvent &&
    !showChampionCredits &&
    !showGameOverRestartScreen;

  return (
    <>
      {renderActiveScreen()}
      {renderDevOverlay()}
      <NowPlayingToast suppressed={!showNowPlayingToast} />
      {isRotatedPhone && !dismissedRotateNotice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Portrait Mode Recommended"
          className="fixed inset-0 z-[100] bg-[#14110f]/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center gap-3 text-[#f4efe6]"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#2b2724] border-2 border-[#fde68a] flex items-center justify-center shadow-[0_4px_0_#0c120f]">
            <Smartphone className="w-7 h-7 text-[#fde68a]" />
          </div>
          <h2 className="font-display text-lg font-black uppercase tracking-wide text-[#fde68a]">
            {tr(
              language,
              'Rotate to Portrait Mode',
              'Girá el teléfono en vertical',
              '縦画面に回転してください'
            )}
          </h2>
          <p className="font-sans text-xs text-[#d8cfc4] max-w-xs leading-relaxed">
            {tr(
              language,
              'Girls Can\'t Play! is designed for upright portrait play on mobile screens.',
              'Girls Can\'t Play! está pensado para jugarse en vertical en teléfonos.',
              'スマートフォンでは縦画面でのプレイに最適化されています。'
            )}
          </p>
          <button
            type="button"
            onClick={() => setDismissedRotateNotice(true)}
            className="mt-1 font-mono text-[11px] font-bold uppercase px-3.5 py-1.5 rounded-lg bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] text-[#d8cfc4] cursor-pointer"
          >
            {tr(language, 'Continue Anyway', 'Continuar igual', 'このまま続ける')}
          </button>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <CoachTipsProvider>
      <AppContent />
    </CoachTipsProvider>
  );
}
