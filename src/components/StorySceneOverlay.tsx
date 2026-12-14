import { useCallback, useEffect, useState } from 'react';
import { FastForward, FileText, MapPin } from 'lucide-react';
import { useGameAudio } from '../audio/AudioContext';
import { inferStoryBeatMood } from '../audio/moodDirector';
import { useGameSettings } from '../GameSettingsContext';
import { useViewportMode } from '../hooks/useViewportMode';
import { formatSpeakerDisplayName, tr, useLanguage } from '../i18n';
import { getCharacterMedia } from './CharacterStage';
import { CourtLineworkBackdrop, getSpeakerBadgeStyle } from './uiPrimitives';
import type { MicroSkitOutcome, StoryChoice, StoryScene } from '../story/naraStory';

function getLocationBackdropClass(location: string): string {
  const lower = location.toLowerCase();
  if (
    lower.includes('bookstore') ||
    lower.includes('librería') ||
    lower.includes('library') ||
    lower.includes('café') ||
    lower.includes('galleria') ||
    lower.includes('comics') ||
    lower.includes('cómics') ||
    lower.includes('書店') ||
    lower.includes('本屋') ||
    lower.includes('カフェ')
  ) {
    return 'bg-gradient-to-b from-[#29221d] via-[#1f1c18] to-[#141715]';
  }
  if (
    lower.includes('train') ||
    lower.includes('tren') ||
    lower.includes('apartment') ||
    lower.includes('departamento') ||
    lower.includes('night') ||
    lower.includes('noche') ||
    lower.includes('street') ||
    lower.includes('calle') ||
    lower.includes('esquina') ||
    lower.includes('arcade') ||
    lower.includes('dusk') ||
    lower.includes('atardecer') ||
    lower.includes('電車') ||
    lower.includes('アパート') ||
    lower.includes('夜') ||
    lower.includes('通り') ||
    lower.includes('角') ||
    lower.includes('夕暮れ')
  ) {
    return 'bg-gradient-to-b from-[#172026] via-[#131a1d] to-[#0f1613]';
  }
  return 'bg-gradient-to-b from-[#5e554d] via-[#4a433d] to-[#36302b]';
}

export function StorySceneOverlay({
  scene,
  onComplete,
}: {
  scene: StoryScene;
  onComplete: (moraleDelta?: number, outcome?: MicroSkitOutcome) => void;
}) {
  const { language } = useLanguage();
  const { settings } = useGameSettings();
  const { setStoryBeatMood } = useGameAudio();
  const { isPhonePortrait } = useViewportMode();
  const [beatIdx, setBeatIdx] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [pendingOutcome, setPendingOutcome] = useState<MicroSkitOutcome | null>(
    null
  );

  useEffect(() => {
    if (scene.isMicroSkit) {
      setStoryBeatMood(null);
      return;
    }
    setStoryBeatMood(inferStoryBeatMood(scene, beatIdx));
  }, [beatIdx, scene, setStoryBeatMood]);

  useEffect(() => {
    return () => {
      setStoryBeatMood(null);
    };
  }, [setStoryBeatMood]);

  useEffect(() => {
    setBeatIdx(0);
    setTypedCount(0);
    setPendingOutcome(null);
  }, [scene.id]);

  const beat = scene.beats[beatIdx] ?? scene.beats[scene.beats.length - 1]!;
  const isTerminalBeat = Boolean(
    !beat.nextBeatId && (beat.endsScene || beatIdx + 1 >= scene.beats.length)
  );
  const fullText = beat.text;
  const isTyping = typedCount < fullText.length;

  useEffect(() => {
    if (!isTyping) return;
    const timer = window.setTimeout(() => {
      setTypedCount((prev) => Math.min(fullText.length, prev + 4));
    }, 36);
    return () => window.clearTimeout(timer);
  }, [fullText, isTyping, typedCount]);

  const finishScene = useCallback(
    (moraleDelta?: number, outcomeOverride?: MicroSkitOutcome | null) => {
      onComplete(moraleDelta, outcomeOverride ?? pendingOutcome ?? undefined);
    },
    [onComplete, pendingOutcome]
  );

  const handleAdvance = useCallback(() => {
    if (isTyping) {
      setTypedCount(fullText.length);
      return;
    }
    if (beat.choices && beat.choices.length > 0) {
      return;
    }
    if (beat.nextBeatId) {
      const nextIdx = scene.beats.findIndex((b) => b.id === beat.nextBeatId);
      if (nextIdx !== -1) {
        setBeatIdx(nextIdx);
        setTypedCount(0);
        return;
      }
    }
    if (!beat.endsScene && beatIdx + 1 < scene.beats.length) {
      setBeatIdx(beatIdx + 1);
      setTypedCount(0);
    } else {
      finishScene();
    }
  }, [
    beat.choices,
    beat.endsScene,
    beat.nextBeatId,
    beatIdx,
    finishScene,
    fullText.length,
    isTyping,
    scene.beats,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter' && e.key !== 'ArrowRight') {
        return;
      }
      if (
        (e.key === ' ' || e.key === 'Enter') &&
        e.target instanceof HTMLElement &&
        e.target.tagName === 'BUTTON'
      ) {
        return;
      }
      e.preventDefault();
      handleAdvance();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAdvance]);

  const handleChoice = (choice: StoryChoice) => {
    const nextOutcome = choice.microSkitOutcome ?? pendingOutcome;
    if (choice.microSkitOutcome) {
      setPendingOutcome(choice.microSkitOutcome);
    }
    if (choice.nextBeatId) {
      const nextIdx = scene.beats.findIndex((b) => b.id === choice.nextBeatId);
      if (nextIdx !== -1) {
        setBeatIdx(nextIdx);
        setTypedCount(0);
        return;
      }
    }
    finishScene(choice.moraleDelta, nextOutcome);
  };

  const resolvedAvatarKey =
    beat.avatarKey ??
    (beat.speakerName.toLowerCase().includes('amelia')
      ? 'avatar_amelia_advisor'
      : undefined);
  const media = resolvedAvatarKey
    ? getCharacterMedia(resolvedAvatarKey, beat.expression ?? 'neutral')
    : null;
  const backdropClass = getLocationBackdropClass(beat.location);
  const speakerStyle = getSpeakerBadgeStyle(beat.speakerName, beat.avatarKey);
  const isNarrator = beat.speakerName.toLowerCase().includes('narrator');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${scene.chapterLabel}: ${scene.title}`}
      className={
        isPhonePortrait
          ? 'fixed inset-0 z-50 flex flex-col bg-[#14110f]'
          : 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#14110f]/92'
      }
    >
      <div
        className={`relative w-full ${
          isPhonePortrait
            ? 'h-dvh rounded-none border-0'
            : 'max-w-4xl h-[610px] sm:h-[650px] max-h-[92dvh] rounded border-2 border-[#0c120f] shadow-[6px_6px_0_#14110f]'
        } ${backdropClass} overflow-hidden flex flex-col`}
      >
        {/* Top Story Clipboard Header */}
        <div
          className={`relative z-20 shrink-0 flex items-center justify-between gap-2.5 border-b-2 border-[#0c120f] bg-[#1e1b18] ${
            isPhonePortrait ? 'px-3 py-2 safe-p-top' : 'px-4 sm:px-5 py-3'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`font-mono inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm border text-[11px] font-bold uppercase shrink-0 ${
                scene.kind === 'skit'
                  ? 'bg-[#fde68a] border-[#0c120f] text-[#161e29]'
                  : 'bg-[#f5f0e6] border-[#0c120f] text-[#161e29]'
              }`}
            >
              <FileText className="w-3 h-3" />
              {scene.chapterLabel}
            </span>
            <h2 className="font-display text-base font-bold text-[#f4efe6] truncate">
              {scene.title}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="font-mono hidden sm:inline px-2.5 py-0.5 rounded-sm bg-[#2c2723] border border-[#695f56] text-[11px] font-semibold text-[#d8cfc4] uppercase">
              {beat.location}
            </span>
            <button
              type="button"
              onClick={() => finishScene()}
              className="font-mono inline-flex items-center gap-1 px-3 py-1 rounded bg-[#3d3630] hover:bg-[#4a423b] border-2 border-[#0c120f] text-xs font-bold text-[#f4efe6] cursor-pointer transition active:translate-y-0.5"
            >
              <FastForward className="w-3 h-3 text-[#fde68a]" />
              {tr(language, 'Skip', 'Saltar', 'スキップ')}
            </button>
          </div>
        </div>

        {/* Visual Novel Character Stage with Subtle Futsal Court Linework */}
        <div
          onClick={handleAdvance}
          className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden cursor-pointer select-none px-4 pt-4"
        >
          <CourtLineworkBackdrop />

          {media ? (
            <div className="relative z-10 w-full h-full flex items-start justify-center overflow-hidden">
              {settings.portraitMotion === 'animated' && media.webm ? (
                <video
                  key={media.webm}
                  src={media.webm}
                  poster={media.staticImageSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-label={beat.speakerName}
                  className={`${
                    isPhonePortrait ? 'h-[112dvh] min-h-[740px]' : media.heightClass
                  } w-auto max-w-none object-contain object-top -translate-y-1 pointer-events-none`}
                />
              ) : (
                <img
                  key={`${beat.avatarKey}-${beat.expression ?? 'neutral'}`}
                  src={media.imageSrc ?? media.staticImageSrc}
                  alt={beat.speakerName}
                  decoding="async"
                  className={`${
                    isPhonePortrait ? 'h-[112dvh] min-h-[740px]' : media.heightClass
                  } w-auto max-w-none object-contain object-top -translate-y-1 pointer-events-none`}
                />
              )}
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center justify-center text-center space-y-2.5">
              <div className="w-11 h-11 rounded bg-[#f5f0e6] border-2 border-[#161e29] shadow-[3px_3px_0_#0c120f] flex items-center justify-center">
                <MapPin className="w-5 h-5 text-[#e11d48]" />
              </div>
              <span className="font-mono px-3 py-1 rounded-sm bg-[#f5f0e6] border-2 border-[#161e29] shadow-[2px_2px_0_#0c120f] text-xs font-bold uppercase text-[#161e29]">
                {beat.location}
              </span>
            </div>
          )}
        </div>

        {/* Bottom Manila Scouting-Paper Dialogue & Choices Card */}
        <div
          className={`relative z-20 shrink-0 ${
            isPhonePortrait
              ? 'min-h-[14rem] max-h-[46dvh] mx-2 mb-2.5 px-4 pt-4 pb-3 safe-p-bottom'
              : 'h-[15.5rem] sm:h-[13rem] mx-3 sm:mx-5 mb-4 px-5 pt-5 pb-4'
          } rounded bg-[#f5f0e6] text-[#161e29] border-2 border-[#161e29] border-l-[6px] ${speakerStyle.accentBorderClass} shadow-[4px_4px_0_#0c120f] flex flex-col justify-between gap-2`}
        >
          {/* Floating Character-Coded Name Tab */}
          <div className="absolute -top-3.5 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
            <span
              className={`font-mono inline-flex items-center gap-1.5 px-3 py-0.5 rounded-sm border-2 text-xs font-bold shadow-[2px_2px_0_#0c120f] ${speakerStyle.tagClass}`}
            >
              {speakerStyle.shirtLabel && (
                <span className="opacity-85">{speakerStyle.shirtLabel}</span>
              )}
              <span>{formatSpeakerDisplayName(beat.speakerName, language)}</span>
            </span>
            <span className="font-mono px-2.5 py-0.5 rounded-sm bg-[#ebe3d3] border border-[#161e29] text-[10px] font-bold text-[#334155]">
              {isPhonePortrait
                ? `${tr(language, 'TAP', 'TOCAR', 'タップ')} • ${beatIdx + 1}/${scene.beats.length}`
                : `${tr(language, 'SPACE / CLICK', 'ESPACIO / CLIC', 'SPACE / クリック')} • ${beatIdx + 1} / ${scene.beats.length}`}
            </span>
          </div>

          <p
            onClick={handleAdvance}
            className={`flex-1 min-h-0 text-sm sm:text-[15px] text-[#161e29] font-medium leading-relaxed overflow-y-auto cursor-pointer pr-1 ${
              isNarrator ? 'italic text-[#334155]' : ''
            }`}
          >
            {fullText.slice(0, typedCount)}
            {isTyping && (
              <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-[#e11d48] animate-pulse" />
            )}
          </p>

          <div className="shrink-0 min-h-[2.75rem] flex items-center">
            {!isTyping && beat.choices && beat.choices.length > 0 ? (
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {beat.choices.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleChoice(choice)}
                    className="px-4 py-2.5 rounded bg-[#fef3c7] hover:bg-[#fde68a] border-2 border-[#161e29] shadow-[2px_2px_0_#0c120f] text-left text-xs font-bold text-[#161e29] transition cursor-pointer active:translate-y-0.5"
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="w-full flex items-center justify-between gap-2">
                {isTerminalBeat && !isTyping && pendingOutcome ? (
                  <span className="font-mono px-2.5 py-1 rounded-sm bg-[#161e29] text-[#fde68a] border border-[#0c120f] text-xs font-bold">
                    {pendingOutcome.outcomeTag}
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={handleAdvance}
                  className="font-display px-4 py-1.5 rounded bg-[#161e29] hover:bg-[#243040] border-2 border-[#0c120f] shadow-[2px_2px_0_#0c120f] text-xs font-bold text-[#f5f0e6] cursor-pointer transition active:translate-y-0.5"
                >
                  {isTyping
                    ? tr(language, 'Show All', 'Mostrar todo', 'すべて表示')
                    : !isTerminalBeat
                    ? tr(language, 'Continue ▶', 'Continuar ▶', '続ける ▶')
                    : scene.kind === 'skit'
                    ? tr(language, 'Finish Skit ✓', 'Terminar escena ✓', 'スキット終了 ✓')
                    : tr(language, 'Finish Chapter ✓', 'Terminar capítulo ✓', 'チャプター終了 ✓')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
