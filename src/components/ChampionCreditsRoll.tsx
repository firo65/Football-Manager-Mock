import { useEffect, useState } from 'react';
import { Disc3, FastForward, Heart, Maximize2, X } from 'lucide-react';
import { OST_TRACKS, resolveCaptainTrackId } from '../audio/ostCatalog';
import { useViewportMode } from '../hooks/useViewportMode';
import { tr, useLanguage } from '../i18n';
import type { CampaignRunEvaluation, Player } from '../types';
import coverWideUrl from '../assets/scenes/Coverwide.jpg';

const CUTE_FONT = "'Plus Jakarta Sans', 'Noto Sans JP', system-ui, sans-serif";
const SCRIPT_FONT = "'Archivo', 'Plus Jakarta Sans', system-ui, sans-serif";

const IN_MEMORIAM_PLAYERS = [
  'Lucas Vance',
  'Mateo Silva',
  'Kenji Takahashi',
  'Sora Aoyama',
  'David Lindqvist',
];

/**
 * Full-screen "Thank you for playing" credits scene shown after the endings,
 * with a fade-out/fade-in curtain reveal over Coverwide.jpg while keeping the girls visible.
 */
export function ChampionCreditsRoll({
  captainId,
  campaignEvaluation,
  leaguePoints,
  totalFans,
  onClose,
}: {
  teamName?: string;
  captain?: Player | undefined;
  captainId: string;
  campaignEvaluation: CampaignRunEvaluation;
  leaguePoints: number;
  totalFans: number;
  unlockedFacilitiesCount?: number;
  onClose: () => void;
}) {
  const { language } = useLanguage();
  const { isPhonePortrait } = useViewportMode();
  const vocalTrackId = resolveCaptainTrackId(captainId, 'vocal');
  const vocalTrack = OST_TRACKS[vocalTrackId];

  // Start fully covered by black curtain so the transition fades smoothly IN to Coverwide.jpg.
  const [curtainOpaque, setCurtainOpaque] = useState(true);
  const [contentVisible, setContentVisible] = useState(false);
  const [isPhotoFullscreen, setIsPhotoFullscreen] = useState(false);

  useEffect(() => {
    const inTimer = window.setTimeout(() => {
      setCurtainOpaque(false);
      setContentVisible(true);
    }, 120);
    return () => {
      window.clearTimeout(inTimer);
    };
  }, []);

  if (isPhonePortrait) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tr(language, 'Thank You For Playing', 'Gracias por jugar', 'プレイありがとうございました')}
        className="fixed inset-0 z-50 flex flex-col justify-between text-[#fff7ed] overflow-hidden bg-[#0c0a09]"
        style={{ fontFamily: CUTE_FONT }}
      >
        {/* Warm blurred ambient backdrop */}
        <img
          src={coverWideUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover object-center scale-110 blur-xl opacity-35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#0c0a09]/80 via-[#0c0a09]/55 to-[#0c0a09]/92"
        />

        {/* Top: Thank-you Heading + Run Summary + Compact Credits */}
        <div
          className={`relative z-10 px-4 pt-4 safe-p-top text-center space-y-1.5 transition-opacity duration-1000 ${
            contentVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <h1
            className="text-2xl font-extrabold leading-tight text-[#fde68a]"
            style={{
              fontFamily: SCRIPT_FONT,
              textShadow: '0 2px 10px rgba(0,0,0,0.9)',
            }}
          >
            {tr(language, 'Thank you for playing our game!', '¡Gracias por jugar nuestro juego!', '遊んでくれてありがとう！')}
          </h1>
          <p className="text-xs font-semibold text-[#fbcfe8]">
            {campaignEvaluation.title} · {campaignEvaluation.wins}
            {tr(language, 'W', 'G', '勝')}-{campaignEvaluation.draws}
            {tr(language, 'D', 'E', '分')}-{campaignEvaluation.losses}
            {tr(language, 'L', 'P', '敗')} ({leaguePoints} pts) ·{' '}
            {totalFans.toLocaleString()} {tr(language, 'supporters', 'hinchas', 'サポーター')}
          </p>
          <p className="text-[11px] font-semibold text-[#ded6cc] pt-0.5">
            <span className="uppercase tracking-[0.18em] text-[#fda4af] mr-1.5">
              {tr(language, 'Created by', 'Creado por', '制作')}
            </span>
            <span className="text-[#fff7ed]">Seance Haver</span>
            {' · '}
            <span className="text-[#bae6fd]">Gemini Hydrogen</span>
            {' · '}
            <span className="text-[#bbf7d0]">Gemini Neon</span>
          </p>
        </div>

        {/* Center: Full Uncropped Framed Team Photo (Tap for Rotated Fullscreen) */}
        <div
          className={`relative z-10 flex-1 min-h-0 flex items-center justify-center px-3 py-3 transition-opacity duration-1000 ${
            contentVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <button
            type="button"
            onClick={() => setIsPhotoFullscreen(true)}
            aria-label={tr(language, 'View full team photo fullscreen', 'Ver foto completa en pantalla completa', '集合写真をフルスクリーンで表示')}
            className="relative group w-full max-h-full rounded-2xl overflow-hidden border border-[#fde68a]/45 bg-[#14110f] shadow-[0_14px_36px_rgba(0,0,0,0.75)] cursor-pointer focus:outline-none active:scale-[0.99] transition-transform"
          >
            <img
              src={coverWideUrl}
              alt="Northstar Futsal 5"
              className="w-full h-auto max-h-[48dvh] object-contain block"
            />
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#14110f]/82 backdrop-blur-xs border border-[#fde68a]/40 text-[10px] font-bold text-[#fde68a]">
              <Maximize2 className="w-3 h-3" />
              {tr(language, 'Full View', 'Ver grande', '拡大')}
            </span>
          </button>
        </div>

        {/* Bottom: In Memoriam + Song Pill + Continue CTA */}
        <div
          className={`relative z-10 px-4 pt-1 safe-p-bottom space-y-3 transition-opacity duration-1000 ${
            contentVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="text-center space-y-0.5">
            <p className="inline-flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#fda4af]">
              <Heart className="w-3 h-3 fill-[#fb7185] text-[#fb7185]" />
              {tr(language, 'In Memoriam', 'En memoria', '追悼')}
              <Heart className="w-3 h-3 fill-[#fb7185] text-[#fb7185]" />
            </p>
            <p className="text-[11px] font-semibold text-[#fff7ed] leading-snug">
              {IN_MEMORIAM_PLAYERS.join(' · ')}
            </p>
            <p className="text-[10px] italic text-[#fde68a]/85 leading-snug">
              {tr(
                language,
                'Rest easy, boys. Thanks for surviving all those early balance simulations and 2D pitch tests.',
                'Descansen en paz, muchachos. Gracias por sobrevivir a todas esas primeras simulaciones de balance y pruebas de cancha 2D.',
                '安らかに、みんな。初期のバランス調整シミュレーションと2Dピッチテストを生き抜いてくれてありがとう。'
              )}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1.5 min-w-0 px-3 py-2 rounded-full bg-[#181512]/90 border border-[#fde68a]/40">
              <Disc3 className="w-4 h-4 text-[#fda4af] animate-spin [animation-duration:6s] shrink-0" />
              <span className="text-xs font-semibold text-[#fde68a] truncate">
                ♪ {vocalTrack.title}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#fde68a] hover:bg-[#fef3c7] border border-[#0c120f] shadow-[0_3px_0_#0c120f] text-[#161e29] text-xs font-extrabold cursor-pointer active:translate-y-px"
            >
              {tr(language, 'Continue', 'Continuar', '続ける')}
              <FastForward className="w-3.5 h-3.5 text-[#e11d48]" />
            </button>
          </div>
        </div>

        {/* Fullscreen 90° Rotated CG Viewer */}
        {isPhotoFullscreen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={tr(language, 'Fullscreen Team Photo', 'Foto completa', '集合写真フルスクリーン')}
            onClick={() => setIsPhotoFullscreen(false)}
            className="fixed inset-0 z-[60] bg-[#0c0a09] flex items-center justify-center overflow-hidden cursor-pointer"
          >
            <img
              src={coverWideUrl}
              alt="Northstar Futsal 5"
              className="rotate-90 w-[100dvh] h-[100vw] max-w-none object-contain select-none"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsPhotoFullscreen(false);
              }}
              aria-label={tr(language, 'Close fullscreen photo', 'Cerrar foto', '閉じる')}
              className="fixed top-3 right-3 z-10 w-10 h-10 rounded-full bg-[#14110f]/85 border border-[#fde68a]/50 text-[#f4efe6] flex items-center justify-center shadow-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Fade-in Transition Curtain */}
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-30 bg-[#0c0a09] transition-opacity duration-1000 ${
            curtainOpaque ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr(language, 'Thank You For Playing', 'Gracias por jugar', 'プレイありがとうございました')}
      className="fixed inset-0 z-50 flex flex-col justify-between text-[#fff7ed] overflow-hidden bg-[#0c0a09]"
      style={{ fontFamily: CUTE_FONT }}
    >
      {/* Background artwork & edge gradients (kept clear in the center so all 5 girls shine) */}
      <img
        src={coverWideUrl}
        alt="Northstar Futsal 5"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-r from-[#0c0a09]/70 via-[#0c0a09]/10 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0c0a09]/92 via-[#0c0a09]/60 to-transparent"
      />

      {/* Top Row: Left floating Thank-you + Credits, Right Song Pill + Single Continue Button */}
      <div
        className={`relative z-10 flex flex-col md:flex-row items-start justify-between gap-3 sm:gap-4 px-4 sm:px-8 pt-4 sm:pt-5 safe-p-top transition-opacity duration-1000 ${
          contentVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Top-Left Credits Block (frameless over the bookshelf/pennants area, away from faces) */}
        <div className="max-w-sm sm:max-w-md space-y-3 drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)]">
          <h1
            className="text-2xl sm:text-4xl leading-snug text-[#fde68a]"
            style={{
              fontFamily: SCRIPT_FONT,
              textShadow: '0 3px 12px rgba(0,0,0,0.95), 0 2px 0 #0c120f',
            }}
          >
            {tr(language, 'Thank you for playing our game!', '¡Gracias por jugar nuestro juego!', '遊んでくれてありがとう！')}
          </h1>
          <p
            className="text-xs sm:text-sm font-semibold text-[#fbcfe8]"
            style={{ textShadow: '0 2px 8px rgba(0,0,0,0.95)' }}
          >
            {campaignEvaluation.title} · {campaignEvaluation.wins}
            {tr(language, 'W', 'G', '勝')}-{campaignEvaluation.draws}
            {tr(language, 'D', 'E', '分')}-{campaignEvaluation.losses}
            {tr(language, 'L', 'P', '敗')} ({leaguePoints} pts) ·{' '}
            {totalFans.toLocaleString()} {tr(language, 'supporters', 'hinchas', 'サポーター')}
          </p>

          <div
            className="pt-1 space-y-1 text-sm sm:text-base font-semibold"
            style={{ textShadow: '0 2px 8px rgba(0,0,0,0.98)' }}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#fda4af]">
              {tr(language, 'Created by', 'Creado por', '制作')}
            </p>
            <ul className="space-y-0.5 leading-snug">
              <li className="text-lg sm:text-xl text-[#fff7ed]">Seance Haver</li>
              <li className="text-[#bae6fd]">Gemini Hydrogen</li>
              <li className="text-[#bbf7d0]">Gemini Neon</li>
            </ul>
          </div>
        </div>

        {/* Top-Right Controls */}
        <div className="flex items-center gap-2.5 self-end md:self-start shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#14110f]/88 border border-[#fde68a]/45">
            <Disc3 className="w-4 h-4 text-[#fda4af] animate-spin [animation-duration:6s] shrink-0" />
            <span className="text-xs font-semibold tracking-wide text-[#fde68a] truncate max-w-[200px]">
              ♪ {vocalTrack.title}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#fde68a] hover:bg-[#fef3c7] border-2 border-[#0c120f] shadow-[0_3px_0_#0c120f] text-[#161e29] text-xs font-bold cursor-pointer active:translate-y-0.5"
          >
            {tr(language, 'Continue', 'Continuar', '続ける')}
            <FastForward className="w-3.5 h-3.5 text-[#e11d48]" />
          </button>
        </div>
      </div>

      {/* Bottom In Memoriam Strip (stays low along the bottom edge so the artwork remains visible) */}
      <div
        className={`relative z-10 px-5 pb-4 pt-6 text-center transition-opacity duration-1000 ${
          contentVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ textShadow: '0 2px 8px rgba(0,0,0,0.98)' }}
      >
        <p className="inline-flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#fda4af] mb-1">
          <Heart className="w-3 h-3 fill-[#fb7185] text-[#fb7185]" />
          {tr(language, 'In Memoriam', 'En memoria', '追悼')}
          <Heart className="w-3 h-3 fill-[#fb7185] text-[#fb7185]" />
        </p>
        <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-0.5 text-xs sm:text-sm font-semibold text-[#fff7ed]">
          {IN_MEMORIAM_PLAYERS.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        <p className="mt-1 text-[11px] sm:text-xs italic text-[#fde68a]/90">
          {tr(
            language,
            'Rest easy, boys. Thanks for surviving all those early balance simulations and 2D pitch tests.',
            'Descansen en paz, muchachos. Gracias por sobrevivir a todas esas primeras simulaciones de balance y pruebas de cancha 2D.',
            '安らかに、みんな。初期のバランス調整シミュレーションと2Dピッチテストを生き抜いてくれてありがとう。'
          )}
        </p>
      </div>

      {/* Fade-in Transition Curtain */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-30 bg-[#0c0a09] transition-opacity duration-1000 ${
          curtainOpaque ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
