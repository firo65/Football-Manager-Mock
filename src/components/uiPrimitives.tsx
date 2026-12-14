import { useState } from 'react';
import { CheckCircle2, FastForward, XCircle } from 'lucide-react';
import { getIdolAvatar } from '../AssetManager';
import type { GameLanguage } from '../GameSettingsContext';
import {
  localizeCamp,
  localizeMatchLogMessage,
  localizePenaltyShootoutSummary,
  tr,
  useLanguage,
} from '../i18n';
import { SQUAD_CAMP_OPTIONS } from '../mockData';
import { normalizePosition } from '../simulationEngine';
import type {
  FormationType,
  MatchResult,
  Player,
  PlayerPosition,
  SquadCampId,
  TacticalStyle,
  WeeklyCampSpotlight,
} from '../types';

export function stripDisplayEmojis(text: string): string {
  return text
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export type ActiveTab = 'dashboard' | 'roster' | 'schedule' | 'matches' | 'club';

export const FORMATIONS: { id: FormationType; label: string }[] = [
  { id: '1-2-2', label: '1-2-2 (1 GK, 2 DEF, 2 FWD)' },
  { id: '1-1-2-1', label: '1-1-2-1 Diamond (1 GK, 1 DEF, 2 MID, 1 FWD)' },
  { id: '1-2-1-1', label: '1-2-1-1 Pyramid (1 GK, 2 DEF, 1 MID, 1 FWD)' },
  { id: '1-1-1-2', label: '1-1-1-2 Press (1 GK, 1 DEF, 1 MID, 2 FWD)' },
];

export const TACTICS: TacticalStyle[] = ['Balanced', 'Attacking', 'Counter'];

export function formatCalendarDate(
  week: number,
  language: GameLanguage = 'en'
): string {
  const startDate = new Date(2026, 7, 10);
  startDate.setDate(startDate.getDate() + (week - 1) * 7);
  const locale =
    language === 'ja' ? 'ja-JP' : language === 'es' ? 'es-ES' : 'en-US';
  return startDate.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getPositionBadgeClasses(pos: PlayerPosition): string {
  const norm = normalizePosition(pos);
  switch (norm) {
    case 'FWD':
      return 'bg-[#ffe4e6] text-[#9f1239] border-[#e11d48]';
    case 'MID':
      return 'bg-[#dcfce7] text-[#166534] border-[#15803d]';
    case 'DEF':
      return 'bg-[#e0f2fe] text-[#075985] border-[#0284c7]';
    case 'GK':
      return 'bg-[#fef3c7] text-[#92400e] border-[#d97706]';
  }
}

export interface SpeakerBadgeStyle {
  tagClass: string;
  accentBorderClass: string;
  shirtLabel?: string;
}

/**
 * Consistent character-coded colors for dialogue cards, matching our script sheets
 * (Crimson #9 Gio, Forest #10 Nara, Indigo #5 Mara, Teal #4 Sofia, Slate #1 Nastya, Amber Amelia).
 */
export function getSpeakerBadgeStyle(
  speakerName: string,
  avatarKey?: string
): SpeakerBadgeStyle {
  const lower = speakerName.toLowerCase();
  if (avatarKey === 'avatar_vance_fwd' || lower.includes('giovanna')) {
    return {
      tagClass: 'bg-[#c92a54] text-white border-[#161e29]',
      accentBorderClass: 'border-l-[#c92a54]',
      shirtLabel: '#9',
    };
  }
  if (avatarKey === 'avatar_silva_fwd' || lower.includes('nara')) {
    return {
      tagClass: 'bg-[#15803d] text-white border-[#161e29]',
      accentBorderClass: 'border-l-[#15803d]',
      shirtLabel: '#10',
    };
  }
  if (avatarKey === 'avatar_aoyama_def' || lower.includes('mara')) {
    return {
      tagClass: 'bg-[#4f46e5] text-white border-[#161e29]',
      accentBorderClass: 'border-l-[#4f46e5]',
      shirtLabel: '#5',
    };
  }
  if (
    avatarKey === 'avatar_sofia_def' ||
    avatarKey === 'avatar_takahashi_def' ||
    lower.includes('sofia')
  ) {
    return {
      tagClass: 'bg-[#0c8599] text-white border-[#161e29]',
      accentBorderClass: 'border-l-[#0c8599]',
      shirtLabel: '#4',
    };
  }
  if (avatarKey === 'avatar_lindqvist_gk' || lower.includes('nastya')) {
    return {
      tagClass: 'bg-[#334155] text-white border-[#161e29]',
      accentBorderClass: 'border-l-[#334155]',
      shirtLabel: '#1',
    };
  }
  if (lower.includes('amelia')) {
    return {
      tagClass: 'bg-[#d97706] text-white border-[#161e29]',
      accentBorderClass: 'border-l-[#d97706]',
    };
  }
  if (avatarKey === 'avatar_elena_mob' || lower.includes('elena')) {
    return {
      tagClass: 'bg-[#1e293b] text-[#e2e8f0] border-[#161e29]',
      accentBorderClass: 'border-l-[#475569]',
    };
  }
  if (avatarKey === 'avatar_boss_lucia' || lower.includes('lucia')) {
    return {
      tagClass: 'bg-[#e11d48] text-white border-[#161e29]',
      accentBorderClass: 'border-l-[#e11d48]',
    };
  }
  if (avatarKey === 'avatar_boss_letizia' || lower.includes('letizia')) {
    return {
      tagClass: 'bg-[#059669] text-white border-[#161e29]',
      accentBorderClass: 'border-l-[#059669]',
    };
  }
  if (avatarKey === 'avatar_boss_vittoria' || lower.includes('vittoria')) {
    return {
      tagClass: 'bg-[#b91c1c] text-[#fef2f2] border-[#161e29]',
      accentBorderClass: 'border-l-[#b91c1c]',
    };
  }
  if (avatarKey === 'avatar_boss_chloe' || lower.includes('chloé') || lower.includes('chloe')) {
    return {
      tagClass: 'bg-[#3730a3] text-[#e0e7ff] border-[#161e29]',
      accentBorderClass: 'border-l-[#3730a3]',
    };
  }
  if (avatarKey === 'avatar_boss_greta' || lower.includes('greta')) {
    return {
      tagClass: 'bg-[#18181b] text-[#fde047] border-[#161e29]',
      accentBorderClass: 'border-l-[#ca8a04]',
    };
  }
  if (avatarKey === 'avatar_coach_generic') {
    return {
      tagClass: 'bg-[#27272a] text-[#e4e4e7] border-[#161e29]',
      accentBorderClass: 'border-l-[#52525b]',
    };
  }
  if (avatarKey?.startsWith('avatar_mob_')) {
    return {
      tagClass: 'bg-[#334155] text-[#f1f5f9] border-[#161e29]',
      accentBorderClass: 'border-l-[#475569]',
    };
  }
  if (lower.includes('narrator')) {
    return {
      tagClass: 'bg-[#475569] text-[#f8fafc] border-[#161e29]',
      accentBorderClass: 'border-l-[#64748b]',
    };
  }
  if (lower.includes('coach')) {
    return {
      tagClass: 'bg-[#161e29] text-[#fde68a] border-[#161e29]',
      accentBorderClass: 'border-l-[#161e29]',
    };
  }
  return {
    tagClass: 'bg-[#64748b] text-white border-[#161e29]',
    accentBorderClass: 'border-l-[#64748b]',
  };
}

/**
 * Subtle futsal court chalk linework SVG replacing generic glow/sparkle backdrops behind character art.
 */
export function CourtLineworkBackdrop({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 440 660"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 w-full h-full opacity-[0.13] ${className}`}
    >
      <rect
        x="22"
        y="22"
        width="396"
        height="616"
        stroke="#f4efe6"
        strokeWidth="2"
      />
      <line
        x1="22"
        y1="330"
        x2="418"
        y2="330"
        stroke="#f4efe6"
        strokeWidth="2"
        strokeDasharray="6 6"
      />
      <circle cx="220" cy="330" r="76" stroke="#f4efe6" strokeWidth="2" />
      <circle cx="220" cy="330" r="4" fill="#f4efe6" />
      <path d="M126 22 A94 94 0 0 0 314 22" stroke="#f4efe6" strokeWidth="2" />
      <path d="M126 638 A94 94 0 0 1 314 638" stroke="#f4efe6" strokeWidth="2" />
    </svg>
  );
}

export function getConditionToneClasses(
  tone: 'emerald' | 'sky' | 'amber' | 'rose'
): { pill: string; bar: string } {
  switch (tone) {
    case 'emerald':
      return {
        pill: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30',
        bar: 'bg-emerald-400',
      };
    case 'sky':
      return {
        pill: 'bg-sky-500/12 text-sky-300 border-sky-500/30',
        bar: 'bg-sky-400',
      };
    case 'amber':
      return {
        pill: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
        bar: 'bg-amber-400',
      };
    case 'rose':
      return {
        pill: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
        bar: 'bg-rose-500',
      };
  }
}

export function StatProgressBar({
  label,
  value,
  colorClass,
}: {
  label: string;
  value: number;
  colorClass: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-[#d8cfc4] font-medium">{label}</span>
        <span className="font-mono tabular-nums font-semibold text-[#f4efe6]">
          {clamped}/100
        </span>
      </div>
      <div
        className="h-2 w-full rounded-sm bg-[#221e1b] border border-[#524942] overflow-hidden"
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full transition-[width] duration-200 ease-out ${colorClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function PlayerAvatar({
  player,
  size = 'md',
}: {
  player: Player;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [fallbackSrc, setFallbackSrc] = useState<string | null>(null);
  const src =
    fallbackSrc ?? getIdolAvatar(player.id, player.currentMood, player.name);

  const dims =
    size === 'lg'
      ? 'w-16 h-16 rounded-sm'
      : size === 'sm'
      ? 'w-10 h-10 rounded-sm'
      : 'w-14 h-14 rounded-sm';

  return (
    <img
      src={src}
      alt={`${player.name} (${player.currentMood})`}
      className={`${dims} object-cover border-2 border-[#0c120f] bg-[#1e1b18] shrink-0`}
      onError={() => {
        if (!fallbackSrc) {
          setFallbackSrc(getIdolAvatar(player.id, player.currentMood, player.name));
        }
      }}
    />
  );
}

export function QuickCampStrip({
  selectedCampId,
  weeklySpotlights,
  avgStamina,
  onSelectCamp,
  compact = false,
}: {
  selectedCampId: string;
  weeklySpotlights: WeeklyCampSpotlight[];
  avgStamina: number;
  onSelectCamp: (campId: SquadCampId) => void;
  compact?: boolean;
}) {
  const { language } = useLanguage();
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {SQUAD_CAMP_OPTIONS.map((camp) => {
        const isCurrent = selectedCampId === camp.id;
        const campSpotlight = weeklySpotlights.find(
          (s) => s.campId === camp.id
        );
        const locCamp = localizeCamp(camp, language);
        const shortLabel =
          camp.id === 'camp_attack'
            ? tr(language, 'Attack', 'Ataque', '攻撃')
            : camp.id === 'camp_defense'
            ? tr(language, 'Defense', 'Defensa', '守備')
            : camp.id === 'camp_possession_gk'
            ? tr(language, 'Playmaking', 'Creación', '展開力')
            : camp.id === 'camp_scrimmage'
            ? tr(language, 'Scrimmage', 'Picado', '紅白戦')
            : tr(language, 'Recovery', 'Descanso', '休養');

        return (
          <button
            key={camp.id}
            type="button"
            onClick={() => onSelectCamp(camp.id)}
            title={`${locCamp.title}${
              campSpotlight
                ? ` • ${tr(language, 'SPOTLIGHT', 'DESTACADO', '注目')} (${campSpotlight.badge}): ${campSpotlight.effectSummary}`
                : ` — ${locCamp.targetSummary}`
            }`}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
              isCurrent
                ? camp.id === 'camp_recovery'
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                  : 'bg-indigo-500/20 text-indigo-200 border-indigo-400/60'
                : campSpotlight
                ? 'bg-amber-950/30 text-amber-100 border-amber-400/50 hover:border-amber-300'
                : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-slate-600'
            }`}
          >
            <span>{shortLabel}</span>
            {campSpotlight && (
              <span className="text-[11px] font-medium px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-200">
                {stripDisplayEmojis(campSpotlight.badge)}
              </span>
            )}
            {!compact && camp.id === 'camp_recovery' && avgStamina < 60 && (
              <span className="text-[11px] font-bold text-amber-300">!</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function LatestMatchReportCard({
  latestMatch,
  formation,
  hasPlayedMatchThisWeek,
  isCampaignOver,
  displayWeek,
  seasonLength,
  onAdvanceWeek,
}: {
  latestMatch: MatchResult | undefined;
  formation: FormationType;
  hasPlayedMatchThisWeek: boolean;
  isCampaignOver: boolean;
  displayWeek: number;
  seasonLength: number;
  onAdvanceWeek: () => void;
}) {
  const { language } = useLanguage();
  if (!latestMatch) return null;

  return (
    <div className="bg-slate-900/75 border border-slate-800/70 rounded-2xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/70">
        <div className="space-y-0.5">
          <span className="text-xs uppercase tracking-wide text-emerald-400 font-semibold">
            {tr(language, 'Full-Time Report', 'Informe final', '試合結果レポート')} •{' '}
            {tr(language, `Week ${latestMatch.week}`, `Semana ${latestMatch.week}`, `第${latestMatch.week}週`)} •{' '}
            {latestMatch.formation ?? formation} ({latestMatch.tactic})
          </span>
          <h3 className="text-lg font-bold text-white">
            {latestMatch.eventName}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-slate-950/60 border border-slate-800/70 text-center">
            <span className="text-[11px] text-slate-400 block">{tr(language, 'Score', 'Marcador', 'スコア')}</span>
            <span className="text-xl font-bold tabular-nums text-white">
              {latestMatch.goalsFor} - {latestMatch.goalsAgainst}
              {latestMatch.penaltyShootout && (
                <span className="text-xs text-amber-300 ml-1.5">
                  ({latestMatch.penaltyShootout.ourScore}-
                  {latestMatch.penaltyShootout.oppScore} P)
                </span>
              )}
            </span>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-slate-950/60 border border-slate-800/70 text-center">
            <span className="text-[11px] text-slate-400 block">{tr(language, 'Points', 'Puntos', '勝ち点')}</span>
            <span className="text-xl font-bold tabular-nums text-emerald-400">
              +{latestMatch.pointsEarned}{' '}
              <span className="text-xs font-medium text-slate-400">
                ({latestMatch.score}/100)
              </span>
            </span>
          </div>

          {hasPlayedMatchThisWeek && !isCampaignOver && (
            <button
              type="button"
              onClick={onAdvanceWeek}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm transition cursor-pointer"
            >
              <FastForward className="w-4 h-4" />
              {displayWeek >= seasonLength
                ? tr(language, 'Finish Season & View Rank', 'Cerrar temporada y ver puesto', 'シーズン終了・順位を見る')
                : tr(language, `Proceed to Week ${displayWeek + 1}`, `Avanzar a Semana ${displayWeek + 1}`, `第${displayWeek + 1}週へ進む`)}
            </button>
          )}
        </div>
      </div>

      {latestMatch.penaltyShootout && (
        <div
          className={`p-3 rounded-xl border text-xs font-medium ${
            latestMatch.penaltyShootout.won
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
          }`}
        >
          {localizePenaltyShootoutSummary(latestMatch.penaltyShootout.summary, language)}
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex flex-wrap justify-between gap-2 text-xs">
          <span className="text-slate-400 tabular-nums">
            {tr(language, 'Team Rating', 'Nivel equipo', 'チーム総合値')} {latestMatch.teamRating} vs {tr(language, 'Opp', 'Rival', '相手')} {latestMatch.opponentRating}
          </span>
          <span className="text-emerald-400 font-semibold tabular-nums">
            {latestMatch.score}/100 • +¥
            {latestMatch.rewards.fundsEarned.toLocaleString()} • +
            {latestMatch.rewards.fansGained.toLocaleString()} {tr(language, 'Supporters', 'Hinchas', 'サポーター')}
          </span>
        </div>
        <div
          className="h-2.5 w-full rounded-full bg-slate-950/80 overflow-hidden"
          role="progressbar"
          aria-label={tr(language, 'Match Performance Score Meter', 'Medidor de rendimiento del partido', '試合パフォーマンススコア')}
          aria-valuenow={Math.round(latestMatch.score)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-400 transition-[width] duration-300 ease-out"
            style={{
              width: `${Math.max(0, Math.min(100, latestMatch.score))}%`,
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {latestMatch.statChecks.map((check) => (
          <div
            key={check.attribute}
            className={`p-3 rounded-xl border ${
              check.passed
                ? 'bg-emerald-950/20 border-emerald-500/25'
                : 'bg-rose-950/20 border-rose-500/25'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-slate-200">
                {check.attribute}
              </span>
              {check.passed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-rose-400" />
              )}
            </div>
            <p className="text-sm tabular-nums font-bold text-white">
              {check.actualValue}{' '}
              <span className="text-xs font-normal text-slate-400">
                vs {check.requiredValue}
              </span>
            </p>
            {check.label && (
              <p className="text-[11px] text-slate-400 mt-0.5 truncate" title={check.label}>
                {check.label}
              </p>
            )}
          </div>
        ))}
      </div>

      <details className="group rounded-xl bg-slate-950/55 border border-slate-800/60 p-3">
        <summary className="cursor-pointer list-none flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-emerald-300">
          <span>
            {tr(language, 'Match Commentary Feed', 'Crónica del partido', '試合実況ログ')} ({latestMatch.logMessages.length} {tr(language, 'events', 'eventos', '件')})
          </span>
          <span className="text-xs text-slate-400 group-open:rotate-180 transition-transform">
            ▼
          </span>
        </summary>
        <div className="max-h-56 overflow-y-auto space-y-1.5 pt-3 mt-2.5 border-t border-slate-800/70 text-xs">
          {latestMatch.logMessages.map((msg, idx) => {
            const isGoal = msg.includes('GOAL!');
            const isConceded =
              msg.includes('Opposition Goal!') || msg.includes('Late setback!');
            const isFullTime = msg.includes('FULL TIME');
            return (
              <div
                key={idx}
                className={`px-2.5 py-1.5 rounded-lg ${
                  isGoal
                    ? 'text-emerald-300 bg-emerald-950/35 font-semibold'
                    : isConceded
                    ? 'text-rose-300 bg-rose-950/35'
                    : isFullTime
                    ? 'text-sky-300 bg-sky-950/35 font-semibold'
                    : 'text-slate-300'
                }`}
              >
                {stripDisplayEmojis(localizeMatchLogMessage(msg, language))}
              </div>
            );
          })}
        </div>
      </details>
    </div>
  );
}

export interface StatLetterGradeInfo {
  grade: 'SS' | 'S' | 'A' | 'B' | 'C' | 'D' | 'E';
  badgeClass: string;
  textClass: string;
}

export function getStatLetterGrade(value: number): StatLetterGradeInfo {
  if (value >= 62) {
    return {
      grade: 'SS',
      badgeClass:
        'bg-[#fde68a] text-[#161e29] border-[#161e29] font-black',
      textClass: 'text-[#b45309]',
    };
  }
  if (value >= 55) {
    return {
      grade: 'S',
      badgeClass:
        'bg-[#fef3c7] text-[#92400e] border-[#d97706] font-black',
      textClass: 'text-[#d97706]',
    };
  }
  if (value >= 48) {
    return {
      grade: 'A',
      badgeClass:
        'bg-[#ffe4e6] text-[#9f1239] border-[#e11d48] font-extrabold',
      textClass: 'text-[#e11d48]',
    };
  }
  if (value >= 42) {
    return {
      grade: 'B',
      badgeClass:
        'bg-[#dcfce7] text-[#166534] border-[#15803d] font-extrabold',
      textClass: 'text-[#15803d]',
    };
  }
  if (value >= 36) {
    return {
      grade: 'C',
      badgeClass: 'bg-[#e0f2fe] text-[#075985] border-[#0284c7] font-bold',
      textClass: 'text-[#0284c7]',
    };
  }
  if (value >= 30) {
    return {
      grade: 'D',
      badgeClass:
        'bg-[#e0e7ff] text-[#3730a3] border-[#4f46e5] font-bold',
      textClass: 'text-[#4f46e5]',
    };
  }
  return {
    grade: 'E',
    badgeClass: 'bg-[#e2e8f0] text-[#334155] border-[#64748b] font-bold',
    textClass: 'text-[#475569]',
  };
}

export interface StatGradeProgressInfo {
  currentGrade: StatLetterGradeInfo['grade'];
  nextGrade: StatLetterGradeInfo['grade'] | null;
  nextThreshold: number | null;
  pointsToNext: number;
  progressPct: number;
  shortLabel: string;
}

const GRADE_TIERS: {
  grade: StatLetterGradeInfo['grade'];
  min: number;
  displayFloor: number;
  displayCap: number;
}[] = [
  { grade: 'E', min: 18, displayFloor: 0, displayCap: 100 },
  { grade: 'D', min: 30, displayFloor: 100, displayCap: 150 },
  { grade: 'C', min: 36, displayFloor: 150, displayCap: 200 },
  { grade: 'B', min: 42, displayFloor: 200, displayCap: 300 },
  { grade: 'A', min: 48, displayFloor: 300, displayCap: 400 },
  { grade: 'S', min: 55, displayFloor: 400, displayCap: 500 },
  { grade: 'SS', min: 62, displayFloor: 500, displayCap: 750 },
];

export function getPillarDisplayPoints(value: number): {
  displayValue: number;
  displayCap: number;
} {
  const currentGrade = getStatLetterGrade(value).grade;
  const currentIdx = GRADE_TIERS.findIndex((t) => t.grade === currentGrade);
  const tier = GRADE_TIERS[currentIdx] ?? GRADE_TIERS[0]!;
  const nextTier = GRADE_TIERS[currentIdx + 1];
  const rawFloor = tier.min;
  const rawCap = nextTier ? nextTier.min : 100;
  const ratio = Math.max(
    0,
    Math.min(1, (value - rawFloor) / Math.max(1, rawCap - rawFloor))
  );
  const displayValue = Math.round(
    tier.displayFloor + ratio * (tier.displayCap - tier.displayFloor)
  );
  return {
    displayValue,
    displayCap: tier.displayCap,
  };
}

export function getStatGradeProgress(value: number): StatGradeProgressInfo {
  const currentGrade = getStatLetterGrade(value).grade;
  const currentIdx = GRADE_TIERS.findIndex((t) => t.grade === currentGrade);
  const tierFloor = GRADE_TIERS[currentIdx]?.min ?? 0;
  const nextTier = GRADE_TIERS[currentIdx + 1];

  if (!nextTier) {
    return {
      currentGrade: 'SS',
      nextGrade: null,
      nextThreshold: null,
      pointsToNext: 0,
      progressPct: 100,
      shortLabel: 'MAX (SS)',
    };
  }

  const nextThreshold = nextTier.min;
  const span = Math.max(1, nextThreshold - tierFloor);
  const progressPct = Math.max(
    0,
    Math.min(100, Math.round(((value - tierFloor) / span) * 100))
  );
  const pointsToNext = Math.max(1, Math.ceil(nextThreshold - value));

  return {
    currentGrade,
    nextGrade: nextTier.grade,
    nextThreshold,
    pointsToNext,
    progressPct,
    shortLabel: `${Math.round(value)}/${nextThreshold} → ${nextTier.grade}`,
  };
}

export interface UnifiedMoodPillInfo {
  icon: string;
  label: string;
  pillClass: string;
  barClass: string;
}

export function getUnifiedMoodPill(
  stamina: number,
  stress: number,
  language: GameLanguage = 'en'
): UnifiedMoodPillInfo {
  if (stamina >= 75 && stress <= 35) {
    return {
      icon: '●',
      label: tr(language, 'Peak', 'Tope', '絶好調'),
      pillClass: 'bg-[#14532d] text-[#bbf7d0] border-[#22c55e]',
      barClass: 'bg-[#22c55e]',
    };
  }
  if (stamina >= 58 && stress <= 60) {
    return {
      icon: '▲',
      label: tr(language, 'Steady', 'Firme', '安定'),
      pillClass: 'bg-[#1e3a8a] text-[#bfdbfe] border-[#3b82f6]',
      barClass: 'bg-[#38bdf8]',
    };
  }
  if (stamina >= 42) {
    return {
      icon: '▼',
      label: tr(language, 'Tired', 'Cansada', '疲労'),
      pillClass: 'bg-[#78350f] text-[#fde68a] border-[#f59e0b]',
      barClass: 'bg-[#f59e0b]',
    };
  }
  return {
    icon: '!',
    label: tr(language, 'Gassed', 'Agotada', '限界'),
    pillClass: 'bg-[#881337] text-[#fecdd3] border-[#e11d48]',
    barClass: 'bg-[#e11d48]',
  };
}

export function getCampStatChevrons(
  campId: SquadCampId,
  hasSpotlight: boolean
): Record<'atk' | 'def' | 'tec' | 'cap', '' | '▲' | '▲▲' | '▲▲▲'> {
  switch (campId) {
    case 'camp_attack':
      return {
        atk: hasSpotlight ? '▲▲▲' : '▲▲',
        def: '',
        tec: '▲',
        cap: '▲',
      };
    case 'camp_defense':
      return {
        atk: '',
        def: hasSpotlight ? '▲▲▲' : '▲▲',
        tec: '',
        cap: '▲',
      };
    case 'camp_possession_gk':
      return {
        atk: '',
        def: '▲',
        tec: hasSpotlight ? '▲▲▲' : '▲▲',
        cap: '▲',
      };
    case 'camp_scrimmage':
      return {
        atk: '▲',
        def: '▲',
        tec: '▲',
        cap: hasSpotlight ? '▲▲▲' : '▲▲',
      };
    case 'camp_recovery':
      return { atk: '', def: '', tec: '', cap: '' };
  }
}
