import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FastForward, MapPin, Pause, Play, ScrollText, X } from 'lucide-react';
import { useGameAudio } from '../audio/AudioContext';
import { audioEngine } from '../audio/audioEngine';
import { inferStoryAudioCue } from '../audio/moodDirector';
import { getTypewriterConfig, useGameSettings, type GameLanguage } from '../GameSettingsContext';
import { useViewportMode } from '../hooks/useViewportMode';
import { formatSpeakerDisplayName, tr, useLanguage } from '../i18n';
import type { CharacterExpression, Player } from '../types';
import type {
  MicroSkitOutcome,
  StoryBeat,
  StoryChoice,
  StoryScene,
} from '../story/naraStory';
import { CharacterStage } from './CharacterStage';
import { getSpeakerBadgeStyle } from './uiPrimitives';

export interface StoryHistoryEntry {
  beatIdx: number;
  chosenLabel?: string;
}

function isCoachOrNarratorSpeaker(speakerName?: string | null): boolean {
  if (!speakerName) return true;
  const lower = speakerName.toLowerCase();
  return (
    lower.includes('narrator') ||
    lower.includes('coach') ||
    lower.includes('narrador') ||
    lower === 'míster' ||
    lower.includes('ミスター') ||
    lower.includes('語り')
  );
}

export interface StoryCharacterFocus {
  avatarKey?: string;
  expression: CharacterExpression;
  speakerName: string;
  location: string;
  rawLocation?: string;
  chapterLabel: string;
  rawChapterLabel?: string;
  isDirectlySpeaking: boolean;
}

export interface StoryBeatJumpTarget {
  sceneId: string;
  beatIdx: number;
  nonce: number;
}

export function formatStoryTeamText(
  text: string,
  teamName = 'Northstar Futsal 5'
): string {
  const resolved = teamName.trim() || 'Northstar Futsal 5';
  return text.replace(/\{TEAM\}/g, resolved);
}

export function useStoryPlayback(
  scene: StoryScene | null,
  onComplete: (
    sceneId: string,
    moraleDelta?: number,
    outcome?: MicroSkitOutcome,
    teamName?: string
  ) => void,
  beatJumpTarget?: StoryBeatJumpTarget | null,
  _teamName = 'Northstar Futsal 5'
) {
  const [history, setHistory] = useState<StoryHistoryEntry[]>([{ beatIdx: 0 }]);
  const [pendingMoraleDelta, setPendingMoraleDelta] = useState(0);
  const [pendingOutcome, setPendingOutcome] = useState<MicroSkitOutcome | null>(
    null
  );
  const [pendingTeamName, setPendingTeamName] = useState<string | undefined>(
    undefined
  );
  const sceneId = scene?.id ?? null;
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const lastJumpNonceRef = useRef<number | null>(null);

  useEffect(() => {
    const hasMatchingJump = Boolean(
      scene &&
        beatJumpTarget &&
        beatJumpTarget.sceneId === scene.id
    );
    const targetIdx =
      hasMatchingJump && scene && beatJumpTarget
        ? Math.max(
            0,
            Math.min(beatJumpTarget.beatIdx, Math.max(0, scene.beats.length - 1))
          )
        : 0;
    if (hasMatchingJump && beatJumpTarget) {
      lastJumpNonceRef.current = beatJumpTarget.nonce;
    }
    setHistory(
      Array.from({ length: targetIdx + 1 }, (_, i) => ({ beatIdx: i }))
    );
    setPendingMoraleDelta(0);
    setPendingOutcome(null);
    setPendingTeamName(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneId]);

  useEffect(() => {
    if (!scene || !beatJumpTarget) return;
    if (beatJumpTarget.sceneId !== scene.id) return;
    if (lastJumpNonceRef.current === beatJumpTarget.nonce) return;
    lastJumpNonceRef.current = beatJumpTarget.nonce;
    const targetIdx = Math.max(
      0,
      Math.min(beatJumpTarget.beatIdx, Math.max(0, scene.beats.length - 1))
    );
    setHistory(
      Array.from({ length: targetIdx + 1 }, (_, i) => ({ beatIdx: i }))
    );
  }, [beatJumpTarget, scene]);

  const currentEntry = history[history.length - 1] ?? { beatIdx: 0 };
  const currentBeatIdx = scene
    ? Math.min(currentEntry.beatIdx, Math.max(0, scene.beats.length - 1))
    : 0;
  const currentBeat: StoryBeat | null = scene
    ? scene.beats[currentBeatIdx] ?? scene.beats[scene.beats.length - 1] ?? null
    : null;
  const isTerminalBeat = Boolean(
    scene &&
      currentBeat &&
      !currentBeat.nextBeatId &&
      (currentBeat.endsScene || currentBeatIdx + 1 >= scene.beats.length)
  );
  const { setStoryAudioCue } = useGameAudio();

  useEffect(() => {
    const activeScene = sceneRef.current;
    if (!sceneId || !activeScene) {
      setStoryAudioCue(null);
      return;
    }
    const cue = inferStoryAudioCue(activeScene, currentBeatIdx);
    if (activeScene.isMicroSkit && !cue.trackId) {
      setStoryAudioCue(null);
      return;
    }
    setStoryAudioCue(cue);
  }, [currentBeatIdx, sceneId, setStoryAudioCue]);

  useEffect(() => {
    return () => {
      setStoryAudioCue(null);
    };
  }, [setStoryAudioCue]);

  const finishScene = useCallback(
    (
      extraDelta?: number,
      outcomeOverride?: MicroSkitOutcome | null,
      teamNameOverride?: string
    ) => {
      if (!scene) return;
      const total = pendingMoraleDelta + (extraDelta ?? 0);
      const finalOutcome = outcomeOverride ?? pendingOutcome ?? undefined;
      const finalTeamName = teamNameOverride ?? pendingTeamName;
      onCompleteRef.current(
        scene.id,
        total !== 0 ? total : undefined,
        finalOutcome,
        finalTeamName
      );
    },
    [pendingMoraleDelta, pendingOutcome, pendingTeamName, scene]
  );

  const handleAdvance = useCallback(() => {
    if (!scene || !currentBeat) return;
    if (
      (currentBeat.choices && currentBeat.choices.length > 0) ||
      currentBeat.inputPrompt
    ) {
      return;
    }
    audioEngine.playSfx('ui_click');
    if (currentBeat.nextBeatId) {
      const nextIdx = scene.beats.findIndex((b) => b.id === currentBeat.nextBeatId);
      if (nextIdx !== -1) {
        setHistory((prev) => [...prev, { beatIdx: nextIdx }]);
        return;
      }
    }
    if (!currentBeat.endsScene && currentBeatIdx + 1 < scene.beats.length) {
      setHistory((prev) => [...prev, { beatIdx: currentBeatIdx + 1 }]);
    } else {
      finishScene();
    }
  }, [currentBeat, currentBeatIdx, finishScene, scene]);

  const handleSelectChoice = useCallback(
    (choice: StoryChoice) => {
      if (!scene) return;
      audioEngine.playSfx('ui_click');
      const nextOutcome = choice.microSkitOutcome ?? pendingOutcome;
      if (choice.microSkitOutcome) {
        setPendingOutcome(choice.microSkitOutcome);
      }
      if (choice.nextBeatId) {
        const nextIdx = scene.beats.findIndex((b) => b.id === choice.nextBeatId);
        if (nextIdx !== -1) {
          if (choice.moraleDelta) {
            setPendingMoraleDelta((prev) => prev + (choice.moraleDelta ?? 0));
          }
          setHistory((prev) => {
            const copy = [...prev];
            if (copy.length > 0) {
              copy[copy.length - 1] = {
                ...copy[copy.length - 1]!,
                chosenLabel: choice.label,
              };
            }
            return [...copy, { beatIdx: nextIdx }];
          });
          return;
        }
      }
      finishScene(choice.moraleDelta, nextOutcome);
    },
    [finishScene, pendingOutcome, scene]
  );

  const handleSubmitInput = useCallback(
    (rawValue: string) => {
      if (!scene || !currentBeat?.inputPrompt) return;
      audioEngine.playSfx('ui_click');
      const maxLen = currentBeat.inputPrompt.maxLength ?? 30;
      const trimmed = rawValue.trim().slice(0, maxLen);
      const resolvedName =
        trimmed.length > 0 ? trimmed : currentBeat.inputPrompt.defaultValue;
      setPendingTeamName(resolvedName);
      if (currentBeatIdx + 1 < scene.beats.length) {
        setHistory((prev) => {
          const copy = [...prev];
          if (copy.length > 0) {
            copy[copy.length - 1] = {
              ...copy[copy.length - 1]!,
              chosenLabel: `Registered Club: ${resolvedName}`,
            };
          }
          return [...copy, { beatIdx: currentBeatIdx + 1 }];
        });
      } else {
        finishScene(undefined, undefined, resolvedName);
      }
    },
    [currentBeat, currentBeatIdx, finishScene, scene]
  );

  const handleSkip = useCallback(() => {
    if (!scene) return;
    if (scene.isMicroSkit && !pendingOutcome) {
      const choiceIdx = scene.beats.findIndex(
        (b, idx) => idx >= currentBeatIdx && b.choices && b.choices.length > 0
      );
      if (choiceIdx !== -1) {
        if (choiceIdx > currentBeatIdx) {
          setHistory((prev) => [...prev, { beatIdx: choiceIdx }]);
        }
        return;
      }
    }
    finishScene();
  }, [currentBeatIdx, finishScene, pendingOutcome, scene]);

  const activeStageFocus: StoryCharacterFocus | null = useMemo(() => {
    if (!scene || !currentBeat) return null;

    const isCoachBeat = (speakerName: string) => {
      const lower = speakerName.toLowerCase();
      return lower.includes('narrator') || lower === 'coach';
    };
    const clearsRoomText = (text: string) =>
      /\bleft alone\b|\balone in\b|\bbolts out\b|\bstorms out\b|\bwalks out\b|\bslamming the door\b/i.test(
        text
      );

    const rawCurrentLocation = currentBeat.rawLocation ?? currentBeat.location;
    const rawChapterLabel = scene.rawChapterLabel ?? scene.chapterLabel;

    if (currentBeat.avatarKey) {
      return {
        avatarKey: currentBeat.avatarKey,
        expression: currentBeat.expression ?? 'neutral',
        speakerName: currentBeat.speakerName,
        location: currentBeat.location,
        rawLocation: rawCurrentLocation,
        chapterLabel: scene.chapterLabel,
        rawChapterLabel,
        isDirectlySpeaking: true,
      };
    }

    // Amelia & Supporting NPCs without an avatarKey clear any lingering squad character
    if (!isCoachBeat(currentBeat.speakerName)) {
      return {
        avatarKey: undefined,
        expression: 'neutral',
        speakerName: currentBeat.speakerName,
        location: currentBeat.location,
        rawLocation: rawCurrentLocation,
        chapterLabel: scene.chapterLabel,
        rawChapterLabel,
        isDirectlySpeaking: true,
      };
    }

    let focusBeat: StoryBeat | undefined;
    if (!clearsRoomText(currentBeat.rawText ?? currentBeat.text)) {
      for (let i = history.length - 1; i >= 0; i--) {
        const candidate = scene.beats[history[i]!.beatIdx];
        if (!candidate) continue;
        if ((candidate.rawLocation ?? candidate.location) !== rawCurrentLocation) {
          break;
        }
        if (candidate.avatarKey) {
          focusBeat = candidate;
          break;
        }
        if (
          !isCoachBeat(candidate.speakerName) ||
          clearsRoomText(candidate.rawText ?? candidate.text)
        ) {
          break;
        }
      }
    }

    return {
      avatarKey: focusBeat?.avatarKey,
      expression: focusBeat?.expression ?? 'neutral',
      speakerName: currentBeat.speakerName,
      location: currentBeat.location,
      rawLocation: rawCurrentLocation,
      chapterLabel: scene.chapterLabel,
      rawChapterLabel,
      isDirectlySpeaking: false,
    };
  }, [currentBeat, history, scene]);

  return {
    history,
    currentBeatIdx,
    currentBeat,
    isTerminalBeat,
    pendingOutcome,
    activeStageFocus,
    handleAdvance,
    handleSelectChoice,
    handleSubmitInput,
    handleSkip,
  };
}

function getOutcomeBadgeClass(tone: MicroSkitOutcome['outcomeTone']): string {
  switch (tone) {
    case 'reward':
      return 'bg-[#dcfce7] border-[#15803d] text-[#166534]';
    case 'penalty':
      return 'bg-[#ffe4e6] border-[#be123c] text-[#9f1239]';
    case 'mixed':
      return 'bg-[#fef3c7] border-[#b45309] text-[#92400e]';
    default:
      return 'bg-[#e2e8f0] border-[#334155] text-[#1e293b]';
  }
}

function cleanChoiceBubbleText(label: string): string {
  return label.replace(/\s*\([+-]\d+\s*Morale\)\s*$/i, '').trim();
}

const StoryBubbleItem = memo(function StoryBubbleItem({
  beat,
  locationChanged,
  chosenLabel,
  isLatest,
  renderedText,
  isTyping,
  teamName,
  language,
}: {
  beat: StoryBeat;
  locationChanged: boolean;
  chosenLabel?: string;
  isLatest: boolean;
  renderedText: string;
  isTyping: boolean;
  teamName: string;
  language: GameLanguage;
}) {
  const lowerName = beat.speakerName.toLowerCase();
  const isNarrator = lowerName.includes('narrator');
  const isCoachSide = !isNarrator && lowerName.includes('coach');
  const speakerStyle = getSpeakerBadgeStyle(beat.speakerName, beat.avatarKey);

  return (
    <div className="space-y-3">
      {locationChanged && (
        <div className="flex items-center justify-center py-0.5">
          <span className="font-mono inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-[#1e1b18] border border-[#695f56] text-[10px] font-bold uppercase tracking-wider text-[#b5aba0]">
            <MapPin className="w-3 h-3 text-[#e11d48]" />
            {beat.location}
          </span>
        </div>
      )}

      {isNarrator ? (
        <div className="flex flex-col items-end space-y-1.5">
          <span
            className={`font-mono inline-flex items-center px-2.5 py-0.5 rounded-sm border text-[10px] font-bold uppercase tracking-wider ${speakerStyle.tagClass}`}
          >
            {formatSpeakerDisplayName(beat.speakerName, language)}
          </span>
          <div
            className={`max-w-[90%] sm:max-w-[82%] rounded border-2 border-dashed px-4 py-3 text-sm leading-relaxed italic text-right ${
              isLatest
                ? 'bg-[#61584f] border-[#fde68a] text-[#f4efe6] shadow-[3px_3px_0_#0c120f]'
                : 'bg-[#292421] border-[#695f56] text-[#d8cfc4] opacity-85'
            }`}
          >
            {renderedText}
            {isLatest && isTyping && (
              <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-[#fde68a] animate-pulse" />
            )}
          </div>
        </div>
      ) : (
        <div
          className={`flex flex-col ${
            isCoachSide ? 'items-end' : 'items-start'
          } space-y-1.5`}
        >
          {/* Character Name Above Speech Bubble */}
          <div
            className={`flex items-center gap-1.5 ${
              isCoachSide ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <span
              className={`font-mono inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm border-2 text-[11px] font-bold shadow-[2px_2px_0_#0c120f] ${speakerStyle.tagClass}`}
            >
              {speakerStyle.shirtLabel && (
                <span className="opacity-85">{speakerStyle.shirtLabel}</span>
              )}
              <span>{formatSpeakerDisplayName(beat.speakerName, language)}</span>
            </span>
            {isLatest && (
              <span className="font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm bg-[#fde68a] text-[#161e29] border border-[#0c120f]">
                {tr(language, 'LIVE', 'EN VIVO', 'LIVE')}
              </span>
            )}
          </div>

          {/* Speech Bubble */}
          <div
            className={`relative max-w-[90%] sm:max-w-[82%] rounded border-2 border-[#161e29] px-4 py-3 text-sm sm:text-[14.5px] font-medium leading-relaxed ${
              isCoachSide
                ? isLatest
                  ? 'bg-[#fef3c7] text-[#161e29] shadow-[3px_3px_0_#0c120f]'
                  : 'bg-[#f5e7b2] text-[#161e29] opacity-90'
                : isLatest
                ? `bg-[#f5f0e6] text-[#161e29] border-l-[5px] ${speakerStyle.accentBorderClass} shadow-[3px_3px_0_#0c120f]`
                : `bg-[#ebe3d3] text-[#161e29] border-l-[5px] ${speakerStyle.accentBorderClass} opacity-90`
            }`}
          >
            {/* Upward Bubble Tail Toward Character Name */}
            <span
              aria-hidden="true"
              className={`absolute -top-[7px] w-3 h-3 rotate-45 border-t-2 border-l-2 border-[#161e29] ${
                isCoachSide
                  ? isLatest
                    ? 'right-5 bg-[#fef3c7]'
                    : 'right-5 bg-[#f5e7b2]'
                  : isLatest
                  ? 'left-5 bg-[#f5f0e6]'
                  : 'left-5 bg-[#ebe3d3]'
              }`}
            />
            <span className="relative z-10">
              {renderedText}
              {isLatest && isTyping && (
                <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-[#e11d48] animate-pulse" />
              )}
            </span>
          </div>
        </div>
      )}

      {chosenLabel && (
        <div className="flex flex-col items-end space-y-1">
          <span className="font-mono inline-flex items-center px-2.5 py-0.5 rounded-sm border-2 bg-[#161e29] text-[#fde68a] border-[#161e29] text-[10px] font-bold">
            Coach
          </span>
          <div className="max-w-[85%] rounded border-2 border-[#161e29] bg-[#fef3c7] text-[#161e29] px-3.5 py-2 text-xs font-bold shadow-[2px_2px_0_#0c120f]">
            {formatStoryTeamText(cleanChoiceBubbleText(chosenLabel), teamName)}
          </div>
        </div>
      )}
    </div>
  );
});

export function StoryConversationCanvas({
  scene,
  history,
  currentBeatIdx,
  isTerminalBeat = false,
  pendingOutcome = null,
  teamName = 'Northstar Futsal 5',
  onAdvance,
  onSelectChoice,
  onSubmitInput,
  onSkip,
  variant = 'panel',
  className = '',
}: {
  scene: StoryScene;
  history: StoryHistoryEntry[];
  currentBeatIdx: number;
  isTerminalBeat?: boolean;
  pendingOutcome?: MicroSkitOutcome | null;
  teamName?: string;
  onAdvance: () => void;
  onSelectChoice: (choice: StoryChoice) => void;
  onSubmitInput?: (value: string) => void;
  onSkip: () => void;
  variant?: 'panel' | 'mobile-vn';
  className?: string;
}) {
  const { language } = useLanguage();
  const { settings } = useGameSettings();
  const typewriter = getTypewriterConfig(settings.textSpeed);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const prevScrollHeightRef = useRef(0);
  const prevBeatKeyRef = useRef('');
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [showMobileLog, setShowMobileLog] = useState(false);
  const currentBeat =
    scene.beats[currentBeatIdx] ?? scene.beats[scene.beats.length - 1]!;
  const beatKey = `${scene.id}:${history.length}:${currentBeatIdx}`;
  const fullText = formatStoryTeamText(currentBeat.text, teamName);
  const initialCount =
    currentBeat.inputPrompt || typewriter.instant ? fullText.length : 0;
  const [typingState, setTypingState] = useState<{ key: string; count: number }>({
    key: beatKey,
    count: initialCount,
  });
  const typedCount =
    typingState.key === beatKey ? typingState.count : initialCount;
  const isTyping = !typewriter.instant && typedCount < fullText.length;

  const hasChoices = Boolean(currentBeat.choices && currentBeat.choices.length > 0);
  const hasInputPrompt = Boolean(currentBeat.inputPrompt);
  const [inputDraft, setInputDraft] = useState('');

  useEffect(() => {
    setAutoAdvance(false);
    setShowMobileLog(false);
  }, [scene.id]);

  useEffect(() => {
    if (currentBeat.inputPrompt) {
      setInputDraft('');
    }
  }, [currentBeat.id, currentBeat.inputPrompt]);

  useEffect(() => {
    if (!isTyping) return;
    const timer = window.setTimeout(() => {
      if (!isCoachOrNarratorSpeaker(currentBeat.speakerName)) {
        audioEngine.playSfx('dialogue_blip');
      }
      setTypingState((prev) => {
        const base = prev.key === beatKey ? prev.count : initialCount;
        return {
          key: beatKey,
          count: Math.min(fullText.length, base + typewriter.chunkSize),
        };
      });
    }, typewriter.intervalMs);
    return () => window.clearTimeout(timer);
  }, [
    beatKey,
    currentBeat.speakerName,
    fullText.length,
    initialCount,
    isTyping,
    typedCount,
    typewriter.chunkSize,
    typewriter.intervalMs,
  ]);

  const handleCanvasAdvance = useCallback(() => {
    if (isTyping) {
      audioEngine.playSfx('ui_click');
      setTypingState({ key: beatKey, count: fullText.length });
      return;
    }
    onAdvance();
  }, [beatKey, fullText.length, isTyping, onAdvance]);

  const handleCanvasSkip = useCallback(() => {
    if (scene.isMicroSkit && !pendingOutcome && hasChoices && isTyping) {
      audioEngine.playSfx('ui_click');
      setTypingState({ key: beatKey, count: fullText.length });
      return;
    }
    onSkip();
  }, [beatKey, fullText.length, hasChoices, isTyping, onSkip, pendingOutcome, scene.isMicroSkit]);

  const handleCanvasAdvanceRef = useRef(handleCanvasAdvance);
  handleCanvasAdvanceRef.current = handleCanvasAdvance;

  useEffect(() => {
    if (!autoAdvance || showMobileLog || isTyping || hasChoices || hasInputPrompt || isTerminalBeat)
      return;
    const delayMs = Math.min(3400, Math.max(1200, currentBeat.text.length * 32));
    const timer = window.setTimeout(() => {
      handleCanvasAdvance();
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [
    autoAdvance,
    showMobileLog,
    currentBeat.text.length,
    handleCanvasAdvance,
    hasChoices,
    hasInputPrompt,
    isTerminalBeat,
    isTyping,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter' && e.key !== 'ArrowRight') {
        return;
      }
      if (
        (e.key === ' ' || e.key === 'Enter') &&
        e.target instanceof HTMLElement &&
        (e.target.tagName === 'BUTTON' ||
          e.target.tagName === 'INPUT' ||
          e.target.tagName === 'SELECT')
      ) {
        return;
      }
      e.preventDefault();
      handleCanvasAdvanceRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useLayoutEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (showMobileLog) {
      el.scrollTop = el.scrollHeight;
      prevScrollHeightRef.current = el.scrollHeight;
      return;
    }
    if (prevBeatKeyRef.current !== beatKey) {
      prevBeatKeyRef.current = beatKey;
      el.scrollTop = el.scrollHeight;
      prevScrollHeightRef.current = el.scrollHeight;
    } else if (el.scrollHeight !== prevScrollHeightRef.current) {
      prevScrollHeightRef.current = el.scrollHeight;
      el.scrollTop = el.scrollHeight;
    }
  }, [beatKey, typedCount, showMobileLog]);

  const inputPromptOverlay =
    !isTyping && currentBeat.inputPrompt && onSubmitInput ? (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={currentBeat.inputPrompt.label}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 pointer-events-auto"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitInput(inputDraft);
          }}
          className="w-full max-w-md rounded-lg border border-[#524942] bg-[#1e1b18] p-5 shadow-2xl space-y-4"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#3a332e] pb-2.5">
            <span className="font-display text-sm font-extrabold text-[#fde68a]">
              {currentBeat.inputPrompt.label}
            </span>
            <span className="text-xs font-semibold text-[#c4bab0] tabular-nums">
              {inputDraft.length}/{currentBeat.inputPrompt.maxLength ?? 30}
            </span>
          </div>

          <p className="text-xs text-[#ded6cc] leading-relaxed">
            {currentBeat.text}
          </p>

          <input
            type="text"
            autoFocus
            maxLength={currentBeat.inputPrompt.maxLength ?? 30}
            value={inputDraft}
            onChange={(e) => setInputDraft(e.target.value)}
            placeholder={currentBeat.inputPrompt.placeholder}
            className="w-full px-3 py-2.5 rounded-md bg-[#f5f0e6] border border-[#161e29] text-sm font-bold text-[#161e29] focus:outline-none focus:ring-2 focus:ring-[#fde68a]"
          />

          {currentBeat.inputPrompt.presets &&
            currentBeat.inputPrompt.presets.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-[#c4bab0] mr-1">
                  {tr(language, 'Presets:', 'Sugerencias:', '候補:')}
                </span>
                {currentBeat.inputPrompt.presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setInputDraft(preset)}
                    className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] text-[#f4efe6] cursor-pointer transition-[background-color] duration-150 ease-out"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            )}

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="font-display px-5 py-2 rounded-md bg-[#fde68a] hover:bg-[#fcd34d] border border-[#0c120f] text-sm font-extrabold text-[#161e29] cursor-pointer transition-[background-color,transform] duration-150 ease-out active:translate-y-px"
            >
              {tr(language, 'Confirm Name ▶', 'Confirmar nombre ▶', '名前を確定 ▶')}
            </button>
          </div>
        </form>
      </div>
    ) : null;

  if (variant === 'mobile-vn') {
    const isNarrator = currentBeat.speakerName.toLowerCase().includes('narrator');
    const speakerStyle = getSpeakerBadgeStyle(
      currentBeat.speakerName,
      currentBeat.avatarKey
    );
    const displaySpeaker = formatSpeakerDisplayName(
      currentBeat.speakerName,
      language
    );
    const renderedCurrentText = fullText.slice(0, typedCount);
    const canSkipNow =
      !scene.isMicroSkit ||
      Boolean(pendingOutcome) ||
      !currentBeat.choices ||
      currentBeat.choices.length === 0;
    const canTapAdvance = !showMobileLog && (!hasChoices || isTyping) && !hasInputPrompt;

    return (
      <div
        role="region"
        aria-label={`${scene.chapterLabel}: ${scene.title}`}
        className={`relative w-full h-full flex flex-col justify-between pointer-events-none ${className}`}
      >
        {/* Full-screen tap target to advance dialogue */}
        {canTapAdvance && (
          <button
            type="button"
            aria-label={tr(language, 'Advance dialogue', 'Avanzar diálogo', '会話を進める')}
            onClick={handleCanvasAdvance}
            className="absolute inset-0 z-0 pointer-events-auto cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
          />
        )}

        {/* Top-Right Floating Controls (Log / Auto / Skip) */}
        <div className="relative z-20 flex items-center justify-end gap-1.5 px-2.5 pt-2.5 safe-p-top pointer-events-none">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              audioEngine.playSfx('ui_click');
              setShowMobileLog(true);
            }}
            className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#14110f]/75 backdrop-blur-md border border-[#f4efe6]/18 text-[#f4efe6] text-xs font-semibold cursor-pointer active:scale-95 transition-[background-color,transform] duration-150 ease-out"
          >
            <ScrollText className="w-3.5 h-3.5 text-[#fde68a]" />
            {tr(language, 'Log', 'Log', 'ログ')}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              audioEngine.playSfx('ui_click');
              setAutoAdvance((prev) => !prev);
            }}
            aria-pressed={autoAdvance}
            className={`pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full backdrop-blur-md border text-xs font-semibold cursor-pointer active:scale-95 transition-[background-color,color,transform] duration-150 ease-out ${
              autoAdvance
                ? 'bg-[#fde68a] border-[#fde68a] text-[#161e29]'
                : 'bg-[#14110f]/75 border-[#f4efe6]/18 text-[#f4efe6]'
            }`}
          >
            {autoAdvance ? (
              <Pause className="w-3 h-3 fill-current" />
            ) : (
              <Play className="w-3 h-3 fill-current text-[#fde68a]" />
            )}
            Auto
          </button>

          {canSkipNow && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCanvasSkip();
              }}
              className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#14110f]/75 backdrop-blur-md border border-[#f4efe6]/18 text-[#f4efe6] text-xs font-semibold cursor-pointer active:scale-95 transition-[background-color,transform] duration-150 ease-out"
            >
              <FastForward className="w-3 h-3 text-[#fde68a]" />
              {tr(language, 'Skip', 'Saltar', 'スキップ')}
            </button>
          )}
        </div>

        {/* Bottom Soft Gradient + Floating Choices + Compact Single-Line Dialogue Card */}
        <div className="relative z-20 mt-auto bg-gradient-to-t from-[#14110f]/92 via-[#14110f]/52 to-transparent pt-14 pb-3 px-3 safe-p-bottom space-y-2.5 pointer-events-none">
          {/* Floating Choice Stack (only when choices are active) */}
          {!isTyping && currentBeat.choices && currentBeat.choices.length > 0 && (
            <div className="space-y-2 pointer-events-auto pb-1">
              {currentBeat.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => onSelectChoice(choice)}
                  className="w-full px-4 py-3 rounded-xl bg-[#fef3c7]/95 hover:bg-[#fde68a] border border-[#0c120f] shadow-[0_3px_12px_rgba(0,0,0,0.4)] text-left text-[13px] font-bold text-[#161e29] leading-snug transition-[background-color,transform] duration-150 ease-out cursor-pointer active:scale-[0.99]"
                >
                  {formatStoryTeamText(choice.label, teamName)}
                </button>
              ))}
            </div>
          )}

          {/* Compact Floating Dialogue Box */}
          <div
            onClick={canTapAdvance ? handleCanvasAdvance : undefined}
            className={`relative rounded-2xl bg-[#181512]/88 backdrop-blur-md border border-[#f4efe6]/18 shadow-[0_8px_24px_rgba(0,0,0,0.45)] px-4 pt-3.5 pb-3 min-h-[108px] flex flex-col justify-between pointer-events-auto ${
              canTapAdvance ? 'cursor-pointer' : ''
            }`}
          >
            {!isNarrator && (
              <div className="absolute -top-3 left-3.5 flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-xs font-extrabold shadow-sm ${speakerStyle.tagClass}`}
                >
                  {speakerStyle.shirtLabel && (
                    <span className="opacity-85">{speakerStyle.shirtLabel}</span>
                  )}
                  <span>{displaySpeaker}</span>
                </span>
              </div>
            )}

            <p
              className={`text-[15px] leading-relaxed ${
                isNarrator
                  ? 'italic text-[#ebe3d3]'
                  : 'text-[#f4efe6] font-medium pt-1'
              }`}
            >
              {renderedCurrentText}
              {isTyping && (
                <span className="inline-block w-1.5 h-3.5 bg-[#fde68a] ml-1 align-middle" />
              )}
            </p>

            {/* Minimal Bottom-Right Status / Advance Cue */}
            <div className="flex items-center justify-between gap-2 pt-1.5 mt-auto">
              <span className="text-[11px] font-medium text-[#c4bab0]/80 tabular-nums">
                {scene.isMicroSkit
                  ? ''
                  : `${currentBeatIdx + 1} / ${scene.beats.length}`}
              </span>

              <div className="flex items-center gap-2">
                {isTerminalBeat && !isTyping && pendingOutcome && (
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold border ${getOutcomeBadgeClass(
                      pendingOutcome.outcomeTone
                    )}`}
                  >
                    {pendingOutcome.outcomeTag}
                  </span>
                )}

                {(!hasChoices || isTyping) && (
                  <span className="text-xs font-bold text-[#fde68a]">
                    {isTyping
                      ? '•••'
                      : !isTerminalBeat
                      ? '▸'
                      : scene.kind === 'skit'
                      ? tr(language, 'Finish ✓', 'Terminar ✓', '完了 ✓')
                      : tr(language, 'Continue ✓', 'Continuar ✓', '次へ ✓')}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* On-Demand Backlog (Log) Drawer */}
        {showMobileLog && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={tr(language, 'Dialogue Log', 'Historial de diálogo', '会話ログ')}
            className="fixed inset-0 z-50 bg-[#14110f]/94 backdrop-blur-md flex flex-col pointer-events-auto safe-p-top safe-p-bottom"
          >
            <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-[#524942]/70 bg-[#1e1b18]">
              <div className="min-w-0">
                <h2 className="font-display text-sm font-extrabold text-[#f4efe6] truncate">
                  {scene.title}
                </h2>
                <p className="text-xs text-[#c4bab0] truncate">
                  {currentBeat.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileLog(false)}
                aria-label={tr(language, 'Close Log', 'Cerrar historial', 'ログを閉じる')}
                className="p-1.5 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] text-[#f4efe6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div
              ref={scrollContainerRef}
              className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-4"
            >
              {history.map((entry, idx) => {
                const beat = scene.beats[entry.beatIdx];
                if (!beat) return null;
                const isLatest = idx === history.length - 1;
                const prevBeat = idx > 0 ? scene.beats[history[idx - 1]!.beatIdx] : null;
                const locationChanged = !prevBeat || prevBeat.location !== beat.location;
                const formattedBeatText = formatStoryTeamText(beat.text, teamName);
                const renderedText = isLatest
                  ? formattedBeatText.slice(0, typedCount)
                  : formattedBeatText;

                return (
                  <StoryBubbleItem
                    key={`${entry.beatIdx}-${idx}`}
                    beat={beat}
                    locationChanged={locationChanged}
                    chosenLabel={entry.chosenLabel}
                    isLatest={isLatest}
                    renderedText={renderedText}
                    isTyping={isLatest && isTyping}
                    teamName={teamName}
                    language={language}
                  />
                );
              })}
            </div>
          </div>
        )}

        {inputPromptOverlay}
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={`${scene.chapterLabel}: ${scene.title}`}
      className={`rounded border-2 border-[#0c120f] bg-[#1e1b18] shadow-[4px_4px_0_#0c120f] flex flex-col overflow-hidden h-[560px] lg:h-full lg:flex-1 lg:min-h-0 ${className}`}
    >
      {/* Top Story Clipboard Header */}
      <div className="shrink-0 border-b-2 border-[#0c120f] bg-[#1e1b18]">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <h2
              title={scene.title}
              className="font-display text-sm sm:text-base font-black text-[#f4efe6] truncate min-w-0"
            >
              {scene.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono min-w-[3.75rem] text-center px-2 py-0.5 rounded-sm bg-[#ebe3d3] border border-[#0c120f] text-[10px] font-bold text-[#161e29] tabular-nums">
              {scene.isMicroSkit
                ? isTerminalBeat
                  ? tr(language, 'RESOLVED', 'RESUELTO', '解決')
                  : tr(language, 'BREAK', 'PAUSA', 'ブレイク')
                : `${currentBeatIdx + 1} / ${scene.beats.length}`}
            </span>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('ui_click');
                setAutoAdvance((prev) => !prev);
              }}
              aria-pressed={autoAdvance}
              title={
                autoAdvance
                  ? tr(
                      language,
                      'Auto-Advance ON (pauses at choices & scene end)',
                      'Avance automático ACTIVO (se detiene en opciones y al final)',
                      'オート進行 ON（選択肢・シーン終了で一時停止）'
                    )
                  : tr(language, 'Enable Auto-Advance', 'Activar avance automático', 'オート進行を有効にする')
              }
              className={`font-mono inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border-2 border-[#0c120f] text-[11px] font-bold cursor-pointer transition active:translate-y-0.5 shrink-0 ${
                autoAdvance
                  ? 'bg-[#fde68a] text-[#161e29] shadow-[2px_2px_0_#0c120f]'
                  : 'bg-[#3d3630] hover:bg-[#4a423b] text-[#f4efe6]'
              }`}
            >
              {autoAdvance ? (
                <Pause className="w-3 h-3 fill-current" />
              ) : (
                <Play className="w-3 h-3 fill-current text-[#fde68a]" />
              )}
              Auto
            </button>
            {(!scene.isMicroSkit ||
              pendingOutcome ||
              !currentBeat.choices ||
              currentBeat.choices.length === 0) && (
              <button
                type="button"
                onClick={handleCanvasSkip}
                className="font-mono inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#3d3630] hover:bg-[#4a423b] border-2 border-[#0c120f] text-[11px] font-bold text-[#f4efe6] cursor-pointer transition active:translate-y-0.5 shrink-0"
              >
                <FastForward className="w-3 h-3 text-[#fde68a]" />
                {tr(language, 'Skip', 'Saltar', 'スキップ')}
              </button>
            )}
          </div>
        </div>

        <div className="px-4 py-1.5 border-t border-[#0c120f]/70 bg-[#25211d] flex items-center gap-1.5">
          <MapPin className="w-3 h-3 text-[#fde68a] shrink-0" />
          <span className="font-mono text-[10px] font-semibold text-[#d8cfc4] uppercase truncate">
            {currentBeat.location}
          </span>
        </div>
      </div>

      {/* Scrollable Conversation Speech-Bubble Canvas */}
      <div
        ref={scrollContainerRef}
        onClick={handleCanvasAdvance}
        className="relative flex-1 min-h-0 overflow-y-auto bg-gradient-to-b from-[#3b352f] via-[#322c27] to-[#231f1c] px-4 sm:px-5 py-4 space-y-4 cursor-pointer select-text"
      >
        <div className="relative z-10 space-y-4">
          {history.map((entry, idx) => {
            const beat = scene.beats[entry.beatIdx];
            if (!beat) return null;
            const isLatest = idx === history.length - 1;
            const prevBeat = idx > 0 ? scene.beats[history[idx - 1]!.beatIdx] : null;
            const locationChanged = !prevBeat || prevBeat.location !== beat.location;
            const formattedBeatText = formatStoryTeamText(beat.text, teamName);
            const renderedText = isLatest
              ? formattedBeatText.slice(0, typedCount)
              : formattedBeatText;

            return (
              <StoryBubbleItem
                key={`${entry.beatIdx}-${idx}`}
                beat={beat}
                locationChanged={locationChanged}
                chosenLabel={entry.chosenLabel}
                isLatest={isLatest}
                renderedText={renderedText}
                isTyping={isLatest && isTyping}
                teamName={teamName}
                language={language}
              />
            );
          })}
          <div className="h-1" />
        </div>
      </div>

      {/* Bottom Controls / Choice Tray */}
      <div className="shrink-0 border-t-2 border-[#0c120f] bg-[#1e1b18] px-4 py-3">
        {!isTyping && currentBeat.choices && currentBeat.choices.length > 0 ? (
          <div className="space-y-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#fde68a] block">
              {tr(
                language,
                'COACH RESPONSE — SELECT ONE TO CONTINUE',
                'RESPUESTA DEL MÍSTER: ELIGE UNA PARA CONTINUAR',
                '監督の返答 — 1つ選んで続ける'
              )}
            </span>
            <div
              className={`grid grid-cols-1 gap-2.5 ${
                currentBeat.choices.length >= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
              }`}
            >
              {currentBeat.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => onSelectChoice(choice)}
                  className="px-3.5 py-2.5 rounded-sm bg-[#fef3c7] hover:bg-[#fde68a] border-2 border-[#0c120f] shadow-[2px_2px_0_#0c120f] text-left text-xs font-bold text-[#161e29] transition cursor-pointer active:translate-y-0.5"
                >
                  {formatStoryTeamText(choice.label, teamName)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            {isTerminalBeat && !isTyping && pendingOutcome ? (
              <span
                className={`font-mono inline-flex items-center px-3 py-1 rounded-sm border-2 text-xs font-black uppercase tracking-wide shadow-[2px_2px_0_#0c120f] ${getOutcomeBadgeClass(
                  pendingOutcome.outcomeTone
                )}`}
              >
                {pendingOutcome.outcomeTag}
              </span>
            ) : (
              <span className="font-mono text-[11px] text-[#b5aba0]">
                {tr(
                  language,
                  'SPACE / ENTER / CLICK CANVAS',
                  'ESPACIO / ENTER / CLIC EN PANTALLA',
                  'SPACE / ENTER / 画面クリック'
                )}
              </span>
            )}
            <button
              type="button"
              onClick={handleCanvasAdvance}
              className={`font-display px-5 py-2 rounded-sm border-2 border-[#0c120f] shadow-[3px_3px_0_#0c120f] text-xs sm:text-sm font-black uppercase tracking-wide cursor-pointer transition active:translate-y-0.5 ${
                !isTyping && isTerminalBeat
                  ? 'bg-[#15803d] hover:bg-[#16a34a] text-white'
                  : 'bg-[#fde68a] hover:bg-[#fcd34d] text-[#161e29]'
              }`}
            >
              {isTyping
                ? tr(language, 'Show All', 'Mostrar todo', 'すべて表示')
                : !isTerminalBeat
                ? tr(language, 'Next ▶', 'Siguiente ▶', '次へ ▶')
                : scene.kind === 'skit'
                ? tr(language, 'Finish Skit ✓', 'Terminar escena ✓', 'スキット終了 ✓')
                : tr(language, 'Finish Chapter ✓', 'Terminar capítulo ✓', 'チャプター終了 ✓')}
            </button>
          </div>
        )}
      </div>

      {/* Dedicated Team Naming Overlay */}
      {inputPromptOverlay}
    </div>
  );
}

/**
 * Full-screen split view used solely for the opening prologue before the weekly dashboard mounts.
 * Renders the exact same left Character Window + right Speech-Bubble Canvas with zero modal overlay.
 */
export function PrologueStoryView({
  scene,
  players,
  featuredPlayerId,
  onSelectFeaturedPlayer,
  onComplete,
  storyBeatJump = null,
}: {
  scene: StoryScene;
  players: Player[];
  featuredPlayerId: string;
  onSelectFeaturedPlayer: (playerId: string) => void;
  onComplete: (moraleDelta?: number, teamName?: string) => void;
  storyBeatJump?: StoryBeatJumpTarget | null;
}) {
  const playback = useStoryPlayback(
    scene,
    (_id, delta, _outcome, teamName) => onComplete(delta, teamName),
    storyBeatJump
  );
  const { isPhonePortrait } = useViewportMode();

  const prologueDialogueContext = useMemo(
    () => ({
      week: 1,
      players,
      hasRunCampThisWeek: false,
      hasPlayedMatchThisWeek: false,
      lastCampOutcome: null,
      weeklySpotlights: [],
      latestMatch: null,
    }),
    [players]
  );

  if (isPhonePortrait) {
    return (
      <div className="relative h-dvh w-full overflow-hidden bg-[#14110f] text-[#f4efe6]">
        <div className="absolute inset-0">
          <CharacterStage
            players={players}
            featuredPlayerId={featuredPlayerId}
            onSelectFeaturedPlayer={onSelectFeaturedPlayer}
            storyOverride={playback.activeStageFocus}
            dialogueContext={prologueDialogueContext}
            portraitFrameless
            hideBuiltInDialogueCard
          />
        </div>
        <div className="absolute inset-0 z-30">
          <StoryConversationCanvas
            variant="mobile-vn"
            scene={scene}
            history={playback.history}
            currentBeatIdx={playback.currentBeatIdx}
            isTerminalBeat={playback.isTerminalBeat}
            onAdvance={playback.handleAdvance}
            onSelectChoice={playback.handleSelectChoice}
            onSubmitInput={playback.handleSubmitInput}
            onSkip={playback.handleSkip}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh lg:h-dvh lg:overflow-hidden bg-[#2b2724] text-[#f4efe6] flex items-center justify-center p-4 sm:p-5">
      <div className="max-w-[1440px] w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch lg:h-[min(88dvh,760px)]">
        <div className="lg:col-span-5 flex flex-col min-h-0">
          <CharacterStage
            players={players}
            featuredPlayerId={featuredPlayerId}
            onSelectFeaturedPlayer={onSelectFeaturedPlayer}
            storyOverride={playback.activeStageFocus}
            dialogueContext={prologueDialogueContext}
          />
        </div>
        <div className="lg:col-span-7 flex flex-col min-h-0">
          <StoryConversationCanvas
            scene={scene}
            history={playback.history}
            currentBeatIdx={playback.currentBeatIdx}
            onAdvance={playback.handleAdvance}
            onSelectChoice={playback.handleSelectChoice}
            onSubmitInput={playback.handleSubmitInput}
            onSkip={playback.handleSkip}
          />
        </div>
      </div>
    </div>
  );
}
