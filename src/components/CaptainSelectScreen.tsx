import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Crown,
  Lock,
  Play,
  RotateCcw,
} from 'lucide-react';
import { tr, useLanguage } from '../i18n';
import { useViewportMode } from '../hooks/useViewportMode';
import { calculatePlayerPositionalRating } from '../simulationEngine';
import type { Player } from '../types';
import { CourtLineworkBackdrop, getStatLetterGrade } from './uiPrimitives';
import { SQUAD_ART } from '../characters/squadArt';
import type { SquadId } from './home/homeFeatured';
import naraMugshot from '../characters/nara/naramugshothd.webp';
import giovannaMugshot from '../characters/giovanna/giovannamugshot.webp';
import maraMugshot from '../characters/Mara/maramugshothd.webp';
import sofiaMugshot from '../characters/sofia/sofiamugshothd.webp';
import nastyaMugshot from '../characters/Nastya/nastyamugshothd.webp';

export interface CaptainSelectScreenProps {
  teamName?: string;
  players: Player[];
  onSelectCaptain: (playerId: string) => void;
  onReplayPrologue?: () => void;
}

interface RouteCandidateConfig {
  playerId: string;
  shirtNum: string;
  avatarKey: string;
  mugshotSrc: string;
  fallbackName: string;
  shortTabName: string;
  roleTag: string;
  bio: string;
  scoutingNote: string;
  vitalsLabel: string;
  accentHex: string;
  isPlayable: boolean;
}

const CAPTAIN_ROUTE_CANDIDATES: RouteCandidateConfig[] = [
  {
    playerId: 'player_02',
    shirtNum: '10',
    avatarKey: 'avatar_silva_fwd',
    mugshotSrc: naraMugshot,
    fallbackName: 'Nara Giannini',
    shortTabName: 'Nara',
    roleTag: '#10 MID/DEF • Playmaker & Pivot',
    bio: 'Quiet, sharp-eyed organizer who reads every passing lane before the ball moves. Keeps her head down off the court, but sees angles nobody else in the gym spots.',
    scoutingNote:
      'Elite passing & ball security. Ideal for calm 1-2 tempo and Charisma stress relief.',
    vitalsLabel: 'Age: 12 years old · Height: 142cm · Weight: 34kg · 68-52-73',
    accentHex: '#15803d',
    isPlayable: true,
  },
  {
    playerId: 'player_01',
    shirtNum: '09',
    avatarKey: 'avatar_vance_fwd',
    mugshotSrc: giovannaMugshot,
    fallbackName: 'Giovanna Soares',
    shortTabName: 'Giovanna',
    roleTag: '#9 FWD • Explosive Dribbler',
    bio: 'Bratty street-court prodigy with lethal 1v1 pace and zero patience for boring drills. Loves the spotlight, hates tracking back—until someone holds her to account.',
    scoutingNote:
      'Top attacking threat & Confidence aura. High upside if you channel her ego into pressing.',
    vitalsLabel: 'Age: 12 years old · Height: 140cm · Weight: 30kg · 65-50-70',
    accentHex: '#c92a54',
    isPlayable: true,
  },
  {
    playerId: 'player_04',
    shirtNum: '05',
    avatarKey: 'avatar_aoyama_def',
    mugshotSrc: maraMugshot,
    fallbackName: 'Mara Laurent',
    shortTabName: 'Mara',
    roleTag: '#5 FWD • Clinical Striker',
    bio: 'Composed, status-conscious finisher who expects the whole five to orbit her boots. Wants the glory of the #5 shirt without doing the ugly off-ball work.',
    scoutingNote:
      'Clinical striker built for twin-forward pairs. Strong Pace & Shooting with room to sharpen work rate.',
    vitalsLabel: 'Age: 13 years old · Height: 145cm · Weight: 39kg · 72-53-75',
    accentHex: '#4f46e5',
    isPlayable: true,
  },
  {
    playerId: 'player_03',
    shirtNum: '04',
    avatarKey: 'avatar_sofia_def',
    mugshotSrc: sofiaMugshot,
    fallbackName: 'Sofia Varga',
    shortTabName: 'Sofia',
    roleTag: '#4 DEF • Fixo Anchor',
    bio: 'Sharp-tongued defensive anchor who organizes the back two, tracks counters early, and refuses to cover for teammates who jog back.',
    scoutingNote:
      'Highest Defending & Physical base in the squad—the backbone of the team’s 4-man block.',
    vitalsLabel: 'Age: 14 years old · Height: 165cm · Weight: 43kg · 79-52-78',
    accentHex: '#0d9488',
    isPlayable: true,
  },
  {
    playerId: 'player_05',
    shirtNum: '01',
    avatarKey: 'avatar_lindqvist_gk',
    mugshotSrc: nastyaMugshot,
    fallbackName: 'Nastya Abramović',
    shortTabName: 'Nastya',
    roleTag: '#1 GK • Shot-Stopper',
    bio: 'Quietly unflappable goalkeeper with fast reaction hands and steady box positioning when 2v1 counters break loose.',
    scoutingNote:
      'True natural #1 keeper. Crucial for surviving high-volume shooting teams in Weeks 4–12.',
    vitalsLabel: 'Age: 15 years old · Height: 170cm · Weight: 55kg · 92-65-87',
    accentHex: '#1c7ed6',
    isPlayable: true,
  },
];

const CAPTAIN_ES_TRANSLATIONS: Record<
  string,
  { roleTag: string; bio: string; scoutingNote: string; vitalsLabel: string }
> = {
  player_02: {
    roleTag: '#10 MED/DEF • Conductora y Pívot',
    bio: 'Organizadora callada y de mirada aguda que lee cada línea de pase antes de que ruede la pelota. Fuera de la cancha baja la vista, pero ve ángulos que nadie más en el gimnasio detecta.',
    scoutingNote:
      'Pase de élite y seguridad con la pelota. Ideal para ritmo 1-2 y alivio de estrés por Carisma.',
    vitalsLabel: 'Edad: 12 años · Altura: 142cm · Peso: 34kg · 68-52-73',
  },
  player_01: {
    roleTag: '#9 DEL • Regateadora explosiva',
    bio: 'Prodigio callejera y contestataria con 1v1 letal y cero paciencia para ejercicios aburridos. Ama los reflectores y odia bajar a marcar, hasta que alguien le marca los límites.',
    scoutingNote:
      'Máximo peligro en ataque y aura de Confianza. Techo enorme si canalizas su ego en la presión.',
    vitalsLabel: 'Edad: 12 años · Altura: 140cm · Peso: 30kg · 65-50-70',
  },
  player_04: {
    roleTag: '#5 DEL • Definidora letal',
    bio: 'Goleadora fría y orgullosa que espera que el quinteto gire alrededor de sus botines. Quiere la gloria de la 5 sin hacer el trabajo sucio sin pelota.',
    scoutingNote:
      'Delantera clínica ideal para dupla ofensiva. Gran Ritmo y Tiro con margen para pulir entrega.',
    vitalsLabel: 'Edad: 13 años · Altura: 145cm · Peso: 39kg · 72-53-75',
  },
  player_03: {
    roleTag: '#4 DEF • Cierre / Fijo',
    bio: 'Fijo de lengua filosa que ordena la dupla defensiva, corta contragolpes temprano y se niega a cubrir a compañeras que vuelven trotando.',
    scoutingNote:
      'La mayor base defensiva y física del plantel: la columna vertebral del bloque de 4.',
    vitalsLabel: 'Edad: 14 años · Altura: 165cm · Peso: 43kg · 79-52-78',
  },
  player_05: {
    roleTag: '#1 ARQ • Guardameta',
    bio: 'Arquera serena e imperturbable, con manos rapidísimas y gran ubicación en el área cuando se escapan contragolpes 2v1.',
    scoutingNote:
      'Arquera natural número 1. Clave para resistir rivales de alto volumen de tiro en semanas 4–12.',
    vitalsLabel: 'Edad: 15 años · Altura: 170cm · Peso: 55kg · 92-65-87',
  },
};

const CAPTAIN_JA_TRANSLATIONS: Record<
  string,
  { roleTag: string; bio: string; scoutingNote: string; vitalsLabel: string }
> = {
  player_02: {
    roleTag: '#10 MID/DEF • ゲームメーカー＆ピヴォ',
    bio: '口数は少ないが鋭い目を持つ司令塔。ボールが動く前にすべてのパスコースを読み切る。コート外では俯きがちだが、体育館の誰よりも角度が見えている。',
    scoutingNote:
      '極上のパス精度とボールキープ力。落ち着いたワンツーのテンポと「カリスマ」によるストレス軽減に最適。',
    vitalsLabel: '年齢: 12歳 · 身長: 142cm · 体重: 34kg · 68-52-73',
  },
  player_01: {
    roleTag: '#9 FWD • 爆発的ドリブラー（アラ）',
    bio: '退屈な基礎練習を嫌う、生意気なストリート仕込みの天才肌。1対1のスピードは致命的。注目の的になるのは大好きで守備の戻りは大嫌いだが、誰かに釘を刺されれば別。',
    scoutingNote:
      'チーム最大の攻撃的脅威と「自信」のオーラ。プライドを前線からのプレスに繋げられれば伸びしろは特大。',
    vitalsLabel: '年齢: 12歳 · 身長: 140cm · 体重: 30kg · 65-50-70',
  },
  player_04: {
    roleTag: '#5 FWD • 冷徹な点取り屋（ピヴォ）',
    bio: '冷静かつプライドの高いフィニッシャー。5人全員が自分の足元を中心に回るのを当然と思っている。背番号5の栄光は欲しいが、泥臭いオフ・ザ・ボールの動きは避けがち。',
    scoutingNote:
      '2トップ向けの決定力あるストライカー。スピードとシュートが優秀で、運動量を磨けばさらに化ける。',
    vitalsLabel: '年齢: 13歳 · 身長: 145cm · 体重: 39kg · 72-53-75',
  },
  player_03: {
    roleTag: '#4 DEF • 守備の要（フィクソ）',
    bio: '毒舌な守備の要。後ろの2枚を統率し、カウンターの芽を早めに摘み取る。ジョギングで戻る味方の尻拭いは断固拒否するタイプ。',
    scoutingNote:
      'チーム最高のディフェンス＆フィジカル値。4人ブロックの背骨となる存在。',
    vitalsLabel: '年齢: 14歳 · 身長: 165cm · 体重: 43kg · 79-52-78',
  },
  player_05: {
    roleTag: '#1 GK • 守護神（ゴレイラ）',
    bio: '動じない静かな守護神。素早い反応の手と、2対1のカウンターを浴びても崩れない安定したポジショニングが持ち味。',
    scoutingNote:
      '生粋の正ゴレイラ。中盤戦から終盤にかけて、シュート数の多い強豪を凌ぎ切るための生命線。',
    vitalsLabel: '年齢: 15歳 · 身長: 170cm · 体重: 55kg · 92-65-87',
  },
};

function getAllCandidateStats(
  player: Player | undefined,
  language: 'en' | 'es' | 'ja' = 'en'
): Array<{ label: string; value: number }> {
  if (!player) return [];
  if ('reflexes' in player.attributes) {
    return [
      { label: tr(language, 'REFLEXES', 'REFLEJOS', '反射神経'), value: player.attributes.reflexes },
      { label: tr(language, 'HANDLING', 'MANOS', 'キャッチング'), value: player.attributes.handling },
      { label: tr(language, 'POSITION', 'UBICACIÓN', 'ポジショニング'), value: player.attributes.positioning },
      { label: tr(language, 'AERIAL', 'AÉREO', 'ハイボール'), value: player.attributes.aerial },
    ];
  }
  if ('pace' in player.attributes) {
    return [
      { label: tr(language, 'PACE', 'RITMO', 'スピード'), value: player.attributes.pace },
      { label: tr(language, 'SHOOT', 'TIRO', 'シュート'), value: player.attributes.shooting },
      { label: tr(language, 'PASS', 'PASE', 'パス'), value: player.attributes.passing },
      { label: tr(language, 'DEFEND', 'DEFENSA', 'ディフェンス'), value: player.attributes.defending },
      { label: tr(language, 'PHYS', 'FÍSICO', 'フィジカル'), value: player.attributes.physical },
    ];
  }
  return [];
}

function MetallicPaperclipSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 68"
      className="w-7 h-12 drop-shadow-[1px_2px_2px_rgba(0,0,0,0.45)] select-none"
      fill="none"
    >
      <path
        d="M12 18V48C12 54.6274 17.3726 60 24 60C30.6274 60 34 54.6274 34 48V15C34 7.8203 28.1797 2 21 2C13.8203 2 8 7.8203 8 15V46C8 49.866 11.134 53 15 53C18.866 53 22 49.866 22 46V19"
        stroke="#475569"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M12 18V48C12 54.6274 17.3726 60 24 60C30.6274 60 34 54.6274 34 48V15C34 7.8203 28.1797 2 21 2C13.8203 2 8 7.8203 8 15V46C8 49.866 11.134 53 15 53C18.866 53 22 49.866 22 46V19"
        stroke="#e2e8f0"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CaptainSelectScreen({
  teamName = 'Northstar',
  players,
  onSelectCaptain,
  onReplayPrologue,
}: CaptainSelectScreenProps) {
  const { language } = useLanguage();
  const { isPhonePortrait } = useViewportMode();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mobileTab, setMobileTab] = useState<'profile' | 'stats'>('profile');
  const touchStartXRef = useRef<number | null>(null);

  const activeCandidate =
    CAPTAIN_ROUTE_CANDIDATES[selectedIndex] ?? CAPTAIN_ROUTE_CANDIDATES[0]!;
  const activeLocalized =
    language === 'ja'
      ? CAPTAIN_JA_TRANSLATIONS[activeCandidate.playerId]
      : language === 'es'
      ? CAPTAIN_ES_TRANSLATIONS[activeCandidate.playerId]
      : undefined;
  const activePlayer = players.find(
    (p) => p.id === activeCandidate.playerId
  );
  const displayName = activePlayer?.name ?? activeCandidate.fallbackName;
  const allStats = getAllCandidateStats(activePlayer, language);
  const positionalOvr = activePlayer
    ? Math.round(calculatePlayerPositionalRating(activePlayer))
    : 30;
  const ovrGrade = getStatLetterGrade(positionalOvr);

  const selectFolder = (idx: number) => {
    const clamped =
      (idx + CAPTAIN_ROUTE_CANDIDATES.length) % CAPTAIN_ROUTE_CANDIDATES.length;
    setSelectedIndex(clamped);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        selectFolder(selectedIndex + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        selectFolder(selectedIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex]);

  const deskBackgroundStyle = {
    backgroundColor: '#1a1512',
    backgroundImage:
      'radial-gradient(ellipse at 50% 35%, rgba(62, 49, 38, 0.72), rgba(16, 12, 10, 0.96)), repeating-linear-gradient(90deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 2px, transparent 2px, transparent 18px)',
  };

  const renderAppointButton = (compact = false) => {
    if (activeCandidate.isPlayable) {
      return (
        <button
          type="button"
          onClick={() => onSelectCaptain(activeCandidate.playerId)}
          className={`font-display w-full rounded-xl bg-[#161e29] hover:bg-[#243040] border border-[#0c120f] shadow-[0_3px_0_#0c120f] text-[#f5f0e6] font-extrabold tracking-tight flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-out cursor-pointer active:translate-y-px ${
            compact ? 'py-2 px-3 text-sm min-h-[40px]' : 'py-3 px-4 text-[15px] min-h-[44px]'
          }`}
        >
          <Play className="w-4 h-4 fill-current text-[#fde68a] shrink-0" />
          <span className="truncate">
            {tr(
              language,
              `Appoint ${displayName.split(' ')[0]} as Captain ▶`,
              `Nombrar capitana a ${displayName.split(' ')[0]} ▶`,
              `${displayName.split(' ')[0]}をキャプテンに任命 ▶`
            )}
          </span>
        </button>
      );
    }
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        className={`font-display w-full rounded-xl bg-[#ebe3d3] border border-[#94a3b8] text-[#64748b] font-bold flex items-center justify-center gap-2 cursor-not-allowed ${
          compact ? 'py-2 px-3 text-xs min-h-[40px]' : 'py-3 px-4 text-sm min-h-[44px]'
        }`}
      >
        <Lock className="w-4 h-4 shrink-0" />
        <span className="truncate">
          {displayName.split(' ')[0]}&apos;s story route coming soon
        </span>
      </button>
    );
  };

  if (isPhonePortrait) {
    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
      touchStartXRef.current = e.touches[0]?.clientX ?? null;
    };
    const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
      const startX = touchStartXRef.current;
      const endX = e.changedTouches[0]?.clientX ?? null;
      touchStartXRef.current = null;
      if (startX === null || endX === null) return;
      const dx = endX - startX;
      if (Math.abs(dx) >= 44) {
        selectFolder(dx < 0 ? selectedIndex + 1 : selectedIndex - 1);
      }
    };

    return (
      <div
        className="fixed inset-0 z-20 overflow-hidden text-[#f4efe6] flex flex-col safe-p-top"
        style={deskBackgroundStyle}
      >
        {/* Top Bar + Chibi Avatar Selector */}
        <div className="shrink-0 px-3 pt-2.5 pb-2 space-y-2.5 border-b border-[#524942]/50 bg-[#161210]/90 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-sm font-extrabold text-[#f4efe6] flex items-center gap-1.5 truncate">
              <ClipboardCheck className="w-4 h-4 text-[#fde68a] shrink-0" />
              <span className="truncate">
                {tr(language, 'Choose Captain', 'Elegir capitana', 'キャプテン選択')}
              </span>
            </h1>

            <div className="flex items-center gap-1.5 shrink-0">
              {onReplayPrologue && (
                <button
                  type="button"
                  onClick={onReplayPrologue}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] text-xs font-semibold text-[#f4efe6] cursor-pointer transition-[background-color] duration-150 ease-out"
                >
                  <RotateCcw className="w-3 h-3 text-[#fde68a]" />
                  {tr(language, 'Prologue', 'Prólogo', 'プロローグ')}
                </button>
              )}
              <button
                type="button"
                onClick={() => selectFolder(selectedIndex - 1)}
                aria-label="Previous Candidate"
                className="p-1 rounded-md bg-[#2b2724] border border-[#524942] text-[#fde68a] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold tabular-nums text-[#ded6cc] px-0.5">
                {selectedIndex + 1}/{CAPTAIN_ROUTE_CANDIDATES.length}
              </span>
              <button
                type="button"
                onClick={() => selectFolder(selectedIndex + 1)}
                aria-label="Next Candidate"
                className="p-1 rounded-md bg-[#2b2724] border border-[#524942] text-[#fde68a] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 5-Girl Chibi Avatar Selector */}
          <div
            role="tablist"
            aria-label="Captain Candidates"
            className="grid grid-cols-5 gap-1.5"
          >
            {CAPTAIN_ROUTE_CANDIDATES.map((cand, idx) => {
              const isSelected = idx === selectedIndex;
              const chibiSrc = (SQUAD_ART as Partial<Record<SquadId, { chibi: string }>>)[
                cand.playerId as SquadId
              ]?.chibi;
              return (
                <button
                  key={cand.playerId}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => selectFolder(idx)}
                  className={`flex flex-col items-center gap-1 py-0.5 transition-transform duration-150 ease-out cursor-pointer focus:outline-none ${
                    isSelected ? '-translate-y-0.5 scale-105' : 'opacity-75 active:scale-95'
                  }`}
                >
                  <span
                    className={`w-11 h-11 rounded-full overflow-hidden border-2 flex items-center justify-center shadow-sm transition-[border-color,box-shadow] duration-150 ease-out ${
                      isSelected
                        ? 'bg-[#fef3c7] shadow-[0_2px_10px_rgba(253,230,138,0.35)]'
                        : 'bg-[#2b2724] border-[#524942]'
                    }`}
                    style={isSelected ? { borderColor: cand.accentHex } : undefined}
                  >
                    {chibiSrc ? (
                      <img
                        src={chibiSrc}
                        alt=""
                        aria-hidden="true"
                        decoding="async"
                        className="w-full h-full object-cover pointer-events-none select-none"
                      />
                    ) : (
                      <span className="text-xs font-bold">#{cand.shirtNum}</span>
                    )}
                  </span>
                  <span
                    className={`text-[11px] leading-none font-bold truncate max-w-full ${
                      isSelected ? 'text-[#fde68a]' : 'text-[#c4bab0]'
                    }`}
                  >
                    {cand.shortTabName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Zero-Scroll Swipeable Dossier Stage */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="flex-1 min-h-0 px-3 py-2 flex flex-col gap-2 overflow-hidden"
        >
          <div
            key={activeCandidate.playerId}
            className="animate-dossier-open flex-1 min-h-0 rounded-xl bg-[#f5f0e6] text-[#161e29] border-[1.5px] border-[#161e29] shadow-[0_6px_20px_rgba(0,0,0,0.45)] p-3 flex flex-col gap-2.5 overflow-hidden"
          >
            {/* Large Flexible Hero Portrait Stage (fills available height, zero dead space) */}
            <div className="relative flex-1 min-h-[140px] w-full rounded-lg overflow-hidden bg-gradient-to-b from-[#4a423b] via-[#36302b] to-[#1e1b18] border border-[#161e29]/80 flex items-end justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 42%, ${activeCandidate.accentHex}44 0%, transparent 68%)`,
                }}
              />
              <CourtLineworkBackdrop className="opacity-[0.14]" />
              <img
                src={activeCandidate.mugshotSrc}
                alt={`${displayName} mugshot`}
                decoding="async"
                className="relative z-10 h-full w-auto max-w-full object-contain object-bottom pointer-events-none select-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
              />

              {/* Top-left OVR + Shirt Number */}
              <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
                <span
                  className="px-2 py-0.5 rounded-md text-xs font-extrabold text-white shadow-sm tabular-nums"
                  style={{ backgroundColor: activeCandidate.accentHex }}
                >
                  OVR {positionalOvr} ({ovrGrade.grade})
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#14110f]/75 backdrop-blur-sm text-xs font-bold text-[#f4efe6] tabular-nums">
                  #{activeCandidate.shirtNum}
                </span>
              </div>

              {/* Bottom Identity Overlay over soft gradient */}
              <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#14110f]/92 via-[#14110f]/55 to-transparent px-3.5 pt-8 pb-2.5 text-[#f4efe6]">
                <div
                  className="text-xs font-bold leading-tight drop-shadow-sm"
                  style={{ color: '#fde68a' }}
                >
                  {activeLocalized?.roleTag ?? activeCandidate.roleTag}
                </div>
                <h2 className="font-display text-2xl font-extrabold leading-tight truncate">
                  {displayName}
                </h2>
              </div>
            </div>

            {/* Connected Segmented Toggle: Profile & Bio | Stats */}
            <div
              role="tablist"
              aria-label={tr(language, 'Candidate details', 'Detalles de candidata', '選手詳細')}
              className="shrink-0 grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#e6decb] border border-[#161e29]/15"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileTab === 'profile'}
                onClick={() => setMobileTab('profile')}
                className={`py-1.5 rounded-md text-xs font-bold transition-[background-color,color] duration-150 ease-out cursor-pointer ${
                  mobileTab === 'profile'
                    ? 'bg-[#161e29] text-[#fde68a]'
                    : 'text-[#475569] hover:text-[#161e29]'
                }`}
              >
                {tr(language, 'Profile & Bio', 'Perfil y bio', 'プロフィール')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileTab === 'stats'}
                onClick={() => setMobileTab('stats')}
                className={`py-1.5 rounded-md text-xs font-bold transition-[background-color,color] duration-150 ease-out cursor-pointer ${
                  mobileTab === 'stats'
                    ? 'bg-[#161e29] text-[#fde68a]'
                    : 'text-[#475569] hover:text-[#161e29]'
                }`}
              >
                {tr(language, 'Stats', 'Estadísticas', '能力値')}
              </button>
            </div>

            {/* Compact Tab Content (Zero dead space, balanced 2x3 grid) */}
            {mobileTab === 'stats' ? (
              <div
                key={`stats-${activeCandidate.playerId}`}
                className="animate-dossier-open shrink-0 grid grid-cols-2 gap-1.5"
              >
                {allStats.map((st) => {
                  const grade = getStatLetterGrade(st.value);
                  return (
                    <div
                      key={st.label}
                      className="bg-white/90 border border-[#161e29]/12 rounded-lg px-2.5 py-1.5 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#334155] truncate">{st.label}</span>
                        <span className="flex items-center gap-1 tabular-nums font-bold text-[#161e29] shrink-0">
                          <span>{Math.round(st.value)}</span>
                          <span className="text-[#475569]">{grade.grade}</span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#ebe3d3] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-[width] duration-300 ease-out"
                          style={{
                            width: `${Math.min(100, st.value)}%`,
                            backgroundColor: activeCandidate.accentHex,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
                {activePlayer?.captainStats && (
                  <div className="bg-[#fef3c7]/90 border border-[#d97706]/40 rounded-lg px-2.5 py-1.5 flex flex-col justify-center">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#92400e] leading-tight">
                      <Crown className="w-3 h-3 shrink-0" />
                      {tr(language, 'Aura', 'Aura', 'オーラ')}
                    </div>
                    <div className="text-[11px] font-bold text-[#78350f] tabular-nums leading-tight mt-0.5">
                      C {activePlayer.captainStats.confidence} · P{' '}
                      {activePlayer.captainStats.passion} · Ch{' '}
                      {activePlayer.captainStats.charisma}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                key={`profile-${activeCandidate.playerId}`}
                className="animate-dossier-open shrink-0 max-h-[190px] overflow-y-auto space-y-2 pr-0.5 pb-1"
              >
                <p className="text-xs text-[#1e293b] leading-relaxed">
                  {activeLocalized?.bio ?? activeCandidate.bio}
                </p>
                <p className="text-xs text-[#334155] bg-[#ebe3d3]/80 border-l-2 border-[#161e29]/40 rounded-r px-2.5 py-1.5 leading-relaxed">
                  <strong className="text-[#161e29]">
                    {tr(language, 'Coach note:', 'Nota del Míster:', 'ミスターのメモ：')}
                  </strong>{' '}
                  {activeLocalized?.scoutingNote ?? activeCandidate.scoutingNote}
                </p>
                <div className="text-[11px] text-[#475569] tabular-nums">
                  {activeLocalized?.vitalsLabel ?? activeCandidate.vitalsLabel}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pinned Bottom CTA Footer */}
        <div className="shrink-0 px-3 pt-2.5 pb-4 bg-[#1a1512]/95 border-t border-[#524942]/50 safe-p-bottom">
          {renderAppointButton(false)}
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen text-[#f4efe6] flex flex-col justify-center px-4 sm:px-6 py-5"
      style={deskBackgroundStyle}
    >
      <div className="max-w-[1180px] w-full mx-auto space-y-4">
        {/* Compact Desk Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="font-mono inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#fde68a] border-2 border-[#0c120f] shadow-[2px_2px_0_#0c120f] text-[11px] font-bold uppercase text-[#161e29]">
              <ClipboardCheck className="w-3.5 h-3.5 text-[#161e29]" />
              {tr(language, 'Captain Selection', 'Selección de capitana', 'キャプテン選択')}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-black tracking-tight text-[#f4efe6] uppercase">
              {teamName} {tr(language, 'Player Dossiers', 'Informes del plantel', '選手ファイル')}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {onReplayPrologue && (
              <button
                type="button"
                onClick={onReplayPrologue}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] text-xs font-semibold text-[#f4efe6] cursor-pointer transition-[background-color,transform] duration-150 ease-out active:translate-y-px"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#fde68a]" />
                {tr(language, 'Prologue', 'Prólogo', 'プロローグ')}
              </button>
            )}
            <button
              type="button"
              onClick={() => selectFolder(selectedIndex - 1)}
              aria-label="Previous Folder"
              className="p-1.5 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] text-[#fde68a] cursor-pointer transition-[background-color] duration-150 ease-out"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold tabular-nums px-1.5 text-[#ded6cc]">
              {selectedIndex + 1}/{CAPTAIN_ROUTE_CANDIDATES.length}
            </span>
            <button
              type="button"
              onClick={() => selectFolder(selectedIndex + 1)}
              aria-label="Next Folder"
              className="p-1.5 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] text-[#fde68a] cursor-pointer transition-[background-color] duration-150 ease-out"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Compact Notches (shown only below md) */}
        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1">
          {CAPTAIN_ROUTE_CANDIDATES.map((cand, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={cand.playerId}
                type="button"
                onClick={() => selectFolder(idx)}
                className={`shrink-0 font-mono px-2.5 py-1.5 rounded-sm border-2 border-[#0c120f] text-xs font-bold uppercase cursor-pointer ${isSelected
                  ? 'bg-[#e6decb] text-[#161e29]'
                  : 'bg-[#8f836f] text-[#161e29]/80'
                  }`}
              >
                #{cand.shirtNum} {cand.shortTabName}
              </button>
            );
          })}
        </div>

        {/* DESK STAGE: Physical Manila Folder Dropping & Opening + Side Index Notches */}
        <div className="animate-folder-drop relative flex items-stretch">
          {/* Open Manila Folder Two-Page Spread */}
          <div className="relative flex-1 rounded-l-md rounded-br-md md:rounded-tr-none bg-[#d8ccb4] border-2 border-[#0c120f] shadow-[10px_14px_28px_rgba(0,0,0,0.65)] overflow-hidden">
            {/* Folder Spine Crease (Center Fold Line) */}
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-gradient-to-r from-black/0 via-black/15 to-black/0 z-20"
            />

            {/* Animated Swinging Front Cover Flap (plays on folder drop/switch) */}
            <div
              key={`flap-${activeCandidate.playerId}`}
              aria-hidden="true"
              className="animate-folder-cover-flap pointer-events-none absolute inset-0 z-30 bg-[#cbbba0] border-r-2 border-[#0c120f] flex items-center justify-center"
            >
              <div className="border-4 border-[#9f1239]/50 px-6 py-3 -rotate-6 font-mono text-xl font-black uppercase tracking-[0.25em] text-[#9f1239]/60">
                {teamName} Dossier #{activeCandidate.shirtNum}
              </div>
            </div>

            {/* Active Character Two-Page Content */}
            <div
              key={activeCandidate.playerId}
              className="animate-dossier-open grid grid-cols-1 lg:grid-cols-12 min-h-[540px] lg:h-[630px]"
            >
              {/* LEFT INSIDE PAGE: Mugshot Photo Hanging by a Clip */}
              <div className="lg:col-span-6 bg-[#dfd4be] border-b lg:border-b-0 lg:border-r border-[#b8aa90] p-5 sm:p-7 flex flex-col items-center justify-center relative">
                <div className="animate-clip-sway hover:rotate-0 transition-transform duration-300 relative w-full max-w-[360px] bg-white border-[1.5px] border-[#161e29] shadow-[6px_10px_16px_rgba(12,18,15,0.38)] p-3 pb-4">
                  {/* Metallic Paperclip Holding Photo */}
                  <div className="absolute -top-6 left-8 z-20 pointer-events-none">
                    <MetallicPaperclipSvg />
                  </div>

                  {/* Masking Tape Corner */}
                  <div
                    aria-hidden="true"
                    className="absolute -top-2 right-6 w-12 h-4 bg-[#fde68a]/85 border border-[#0c120f]/35 rotate-6 pointer-events-none"
                  />

                  {/* Player Mugshot (4608x6144 = 3:4 exact fit) */}
                  <div className="relative aspect-[3/4] w-full bg-gradient-to-b from-[#4a423b] via-[#36302b] to-[#1e1b18] border border-[#161e29] overflow-hidden flex items-end justify-center">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 stage-warm-halo"
                    />
                    <CourtLineworkBackdrop className="opacity-[0.12]" />

                    <img
                      src={activeCandidate.mugshotSrc}
                      alt={`${displayName} mugshot`}
                      decoding="async"
                      className="relative z-10 h-full w-full object-cover object-bottom pointer-events-none select-none"
                    />
                  </div>

                  {/* Polaroid Caption */}
                  <div className="pt-2.5 flex items-center justify-between gap-2 text-xs font-bold text-[#161e29] tabular-nums">
                    <span className="truncate">
                      #{activeCandidate.shirtNum} {displayName}
                    </span>
                    <span
                      className="font-extrabold shrink-0"
                      style={{ color: activeCandidate.accentHex }}
                    >
                      OVR {positionalOvr} ({ovrGrade.grade})
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT INSIDE PAGE: Scouting Profile Sheet, Bio, Stats & Appoint */}
              <div className="lg:col-span-6 p-4 sm:p-6 flex flex-col justify-between bg-[#e6decb]">
                <div className="flex-1 rounded-md bg-[#f5f0e6] border-[1.5px] border-[#161e29] shadow-[3px_3px_0_rgba(12,18,15,0.2)] p-4 sm:p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-4">
                    {/* Sheet Header */}
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#161e29]/15 pb-3">
                      <div className="space-y-0.5">
                        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#161e29] leading-tight">
                          {displayName}
                        </h2>
                        <div
                          className="text-xs font-bold"
                          style={{ color: activeCandidate.accentHex }}
                        >
                          {activeLocalized?.roleTag ?? activeCandidate.roleTag}
                        </div>
                        <span className="text-xs text-[#475569] block tabular-nums">
                          {activeLocalized?.vitalsLabel ?? activeCandidate.vitalsLabel}
                        </span>
                      </div>

                      <span className="text-xs font-bold text-[#9f1239]">
                        {activeCandidate.isPlayable
                          ? tr(language, 'Cleared', 'Habilitada', '承認済')
                          : tr(language, 'Classified', 'Clasificado', '機密')}
                      </span>
                    </div>

                    {/* Bio & Scouting Note */}
                    <div className="space-y-2">
                      <p className="text-sm text-[#1e293b] leading-relaxed">
                        {activeLocalized?.bio ?? activeCandidate.bio}
                      </p>
                      <p className="text-xs text-[#334155] bg-[#ebe3d3]/75 border-l-2 border-[#161e29]/40 rounded-r px-3 py-2 leading-relaxed">
                        <strong className="text-[#161e29]">
                          {tr(language, 'Coach note:', 'Nota del Míster:', 'ミスターのメモ：')}
                        </strong>{' '}
                        {activeLocalized?.scoutingNote ?? activeCandidate.scoutingNote}
                      </p>
                    </div>

                    {/* Captaincy Aura */}
                    {activePlayer?.captainStats && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold bg-[#fef3c7]/80 border border-[#d97706]/50 rounded-md px-3 py-2 text-[#92400e] tabular-nums">
                        <span className="flex items-center gap-1.5 font-bold">
                          <Crown className="w-3.5 h-3.5 shrink-0" />
                          {tr(language, 'Captaincy aura', 'Aura de capitanía', 'キャプテンオーラ')}
                        </span>
                        <span>
                          CONF {activePlayer.captainStats.confidence} · PAS{' '}
                          {activePlayer.captainStats.passion} · CHA{' '}
                          {activePlayer.captainStats.charisma}
                        </span>
                      </div>
                    )}

                    {/* Full Attribute Breakdown */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:min-h-[144px] content-start">
                      {allStats.map((st) => {
                        const grade = getStatLetterGrade(st.value);
                        return (
                          <div
                            key={st.label}
                            className="bg-white/80 border border-[#161e29]/15 rounded-md px-2.5 py-1.5 space-y-1"
                          >
                            <div className="flex items-center justify-between text-xs font-semibold">
                              <span className="text-[#334155]">{st.label}</span>
                              <span className="flex items-center gap-1.5 tabular-nums text-[#161e29] font-bold">
                                <span>{Math.round(st.value)}</span>
                                <span className="text-[#475569]">
                                  {grade.grade}
                                </span>
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-[#ebe3d3] overflow-hidden">
                              <div
                                className="h-full rounded-full transition-[width] duration-200 ease-out"
                                style={{
                                  width: `${Math.min(100, st.value)}%`,
                                  backgroundColor: activeCandidate.accentHex,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Appoint Captain CTA */}
                  <div className="pt-1">
                    {activeCandidate.isPlayable ? (
                      <button
                        type="button"
                        onClick={() => onSelectCaptain(activeCandidate.playerId)}
                        className="font-display w-full py-3 px-4 rounded-md bg-[#161e29] hover:bg-[#243040] border border-[#0c120f] shadow-[0_3px_0_#0c120f] text-[#f5f0e6] text-[15px] font-extrabold tracking-tight flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-out cursor-pointer active:translate-y-px"
                      >
                        <Play className="w-4 h-4 fill-current text-[#fde68a]" />
                        {tr(
                          language,
                          `Appoint ${displayName.split(' ')[0]} as Captain ▶`,
                          `Nombrar capitana a ${displayName.split(' ')[0]} ▶`,
                          `${displayName.split(' ')[0]}をキャプテンに任命 ▶`
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="font-display w-full py-3 px-4 rounded-md bg-[#ebe3d3] border border-[#94a3b8] text-[#64748b] text-sm font-bold flex items-center justify-center gap-2 cursor-not-allowed"
                      >
                        <Lock className="w-4 h-4" />
                        {displayName.split(' ')[0]}&apos;s story route coming soon
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT-EDGE SIDE INDEX NOTCHES (Classic Manila Divider Tabs) */}
          <div
            role="tablist"
            aria-label="Player Dossier Tabs"
            className="hidden md:flex flex-col justify-start gap-1.5 pt-4 -ml-[2px] z-20 shrink-0 w-32"
          >
            {CAPTAIN_ROUTE_CANDIDATES.map((cand, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={cand.playerId}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => selectFolder(idx)}
                  className={`relative rounded-r-md border-2 border-[#0c120f] px-3 py-3 text-left transition cursor-pointer ${isSelected
                    ? 'bg-[#e6decb] text-[#161e29] border-l-0 shadow-[4px_4px_0_rgba(0,0,0,0.45)] translate-x-1 font-black'
                    : cand.isPlayable
                      ? 'bg-[#b5a68e] hover:bg-[#cbbba0] text-[#161e29] opacity-90'
                      : 'bg-[#847967] hover:bg-[#9c907c] text-[#1e1b18] opacity-80'
                    }`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-semibold tabular-nums">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full inline-block"
                        style={{ backgroundColor: cand.accentHex }}
                      />
                      #{cand.shirtNum}
                    </span>
                    {!cand.isPlayable && <Lock className="w-3 h-3 opacity-70" />}
                  </div>
                  <div className="font-display text-sm font-extrabold tracking-tight truncate mt-0.5">
                    {cand.shortTabName}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
