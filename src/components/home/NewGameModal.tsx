import { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, Crosshair, X, type LucideIcon } from 'lucide-react';
import { tr, useLanguage } from '../../i18n';
import type { GameDifficulty } from '../../GameSettingsContext';

/**
 * New Game flow: step 1 chooses Story or Tactical; step 2 (only when a save would be
 * overwritten) asks for confirmation.
 */
export function NewGameModal({
  hasExistingSave,
  onConfirm,
  onClose,
}: {
  hasExistingSave: boolean;
  onConfirm: (mode: GameDifficulty) => void;
  onClose: () => void;
}) {
  const { language } = useLanguage();
  const [mode, setMode] = useState<GameDifficulty>('story');
  const [step, setStep] = useState<'mode' | 'confirm'>('mode');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const choose = () => {
    if (hasExistingSave) setStep('confirm');
    else onConfirm(mode);
  };

  const cards = [
    {
      id: 'story' as const,
      title: tr(language, 'Story Mode', 'Modo Historia', 'ストーリー'),
      body: tr(
        language,
        'Guided training, 1-click tactics, gentler rivals.',
        'Guía simple, táctica en 1 clic y rivales suaves.',
        'ガイド付き育成・1クリック戦術・優しい難易度。'
      ),
      Icon: BookOpen as LucideIcon,
      accent: '#fde68a',
    },
    {
      id: 'tactical' as const,
      title: tr(language, 'Tactical Mode', 'Modo Táctico', 'タクティカル'),
      body: tr(
        language,
        'Only for players with strong Football Manager skills who want a ruthless challenge. No hints, injuries on, 18-pt cut.',
        'Solo para jugadores con buen nivel de Football Manager que buscan un desafío despiadado. Sin pistas, lesiones y corte 18.',
        'Football Manager系の腕に自信があり、容赦ない難関を求める上級者向け。ヒントなし・怪我あり・18点突破。'
      ),
      Icon: Crosshair as LucideIcon,
      accent: '#fb7185',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr(language, 'New Game', 'Nueva partida', 'はじめから')}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0d10]/80 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-2xl border-2 border-[#0c120f] bg-[#1e1b18] p-4 shadow-[5px_5px_0_#0c120f] sm:p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={tr(language, 'Close', 'Cerrar', '閉じる')}
          className="absolute right-3 top-3 cursor-pointer rounded-lg p-1 text-[#f4efe6]/80 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {step === 'mode' ? (
          <>
            <h2 className="mb-4 font-display text-xl font-black uppercase tracking-wide text-[#fffdf8]">
              {tr(language, 'Choose your mode', 'Elige tu modo', 'モードを選択')}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {cards.map((card) => {
                const active = mode === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMode(card.id)}
                    className={`flex cursor-pointer flex-col overflow-hidden rounded-xl border-2 text-left transition ${
                      active
                        ? 'border-[#fde68a] bg-[#2b2724] shadow-[0_4px_0_#0c120f]'
                        : 'border-[#524942] bg-[#110c14] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div
                      className="relative h-28 overflow-hidden sm:h-36"
                      style={{ background: card.accent }}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 200 100"
                        preserveAspectRatio="xMidYMid slice"
                        className="absolute inset-0 h-full w-full opacity-25"
                      >
                        <g fill="none" stroke="#0d0d10" strokeWidth="1.5" strokeDasharray="4 5">
                          <circle cx="100" cy="50" r="34" />
                          <line x1="100" y1="0" x2="100" y2="100" />
                          <rect x="6" y="6" width="188" height="88" />
                        </g>
                      </svg>
                      <card.Icon
                        aria-hidden="true"
                        strokeWidth={2.25}
                        className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 text-[#0d0d10] sm:h-20 sm:w-20"
                      />
                    </div>
                    <div className="space-y-1.5 p-3">
                      <div className="flex items-center gap-2 font-display text-base font-black uppercase tracking-wide text-[#fffdf8]">
                        {card.id === 'tactical' && (
                          <AlertTriangle className="h-4 w-4 text-[#f59e0b]" />
                        )}
                        {card.title}
                      </div>
                      <p className="font-mono text-[11px] leading-snug text-[#f4efe6]/85">
                        {card.body}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={choose}
              className="mt-4 w-full cursor-pointer rounded-xl border-2 border-[#0c120f] bg-[#fde68a] px-5 py-3 font-display text-base font-black uppercase tracking-wide text-[#161e29] shadow-[0_4px_0_#0c120f] transition hover:bg-[#fef3c7] active:translate-y-0.5"
            >
              {tr(language, 'Start', 'Empezar', 'スタート')}
            </button>
          </>
        ) : (
          <div className="space-y-4 pt-2 text-center">
            <p className="font-sans text-sm font-semibold text-[#fecdd3]">
              {tr(
                language,
                'Replace your current Auto-Save and start fresh?',
                '¿Reemplazar tu autoguardado actual y empezar de cero?',
                '現在のオートセーブを上書きして最初から始めますか？'
              )}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => onConfirm(mode)}
                className="cursor-pointer rounded-lg bg-[#e11d48] px-4 py-2 font-mono text-xs font-bold uppercase text-white hover:bg-[#be123c]"
              >
                {tr(language, 'Start Fresh', 'Empezar de cero', '最初から始める')}
              </button>
              <button
                type="button"
                onClick={() => setStep('mode')}
                className="cursor-pointer rounded-lg border border-[#524942] bg-[#2b2724] px-4 py-2 font-mono text-xs font-bold uppercase text-[#f4efe6] hover:bg-[#36302b]"
              >
                {tr(language, 'Back', 'Atrás', '戻る')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
