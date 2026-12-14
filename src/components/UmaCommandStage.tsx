import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useGameAudio } from '../audio/AudioContext';
import { audioEngine } from '../audio/audioEngine';
import { useGameSettings } from '../GameSettingsContext';
import { useViewportMode } from '../hooks/useViewportMode';
import ameliaIdleUrl from '../characters/Amelia/ameliaidlehd.webp';
import {
  localizeCamp,
  localizeMatchLogMessage,
  localizeTactic,
  tr,
} from '../i18n';
import videoNaraImg from '../assets/prep/video_nara.jpg';
import cryoSofiaImg from '../assets/prep/cryo_sofia.jpg';
import hypeMaraImg from '../assets/prep/hype_mara.jpg';
import drillAttackImg from '../assets/drills/drill_attack.webp';
import drillDefenseImg from '../assets/drills/drill_defense.webp';
import drillPlaymakingImg from '../assets/drills/drill_playmaking.webp';
import drillPracticeImg from '../assets/drills/drill_practice.webp';
import {
  Building2,
  ChevronDown,
  ClipboardList,
  Compass,
  FastForward,
  Flame,
  Play,
  Shield,
  Swords,
  Target,
  X,
  Zap,
} from 'lucide-react';
import {
  COURT_CONDITIONS_CATALOG,
  MATCH_PREP_OPTIONS,
  SQUAD_CAMP_OPTIONS,
} from '../mockData';
import {
  buildAmeliaPostMatchDebrief,
} from '../dialogueEngine';
import {
  calculateCampFailureChance,
  computeSquadZonePreview,
  estimateMatchWinProbability,
  getCaptainBuffMultipliers,
  getCaptainRallyBoostMultiplier,
  getDifficultyConfig,
  getFormationMatchupMultiplier,
  getFormationProfile,
  getFormationTraitResonance,
  getPlayerTraitProgress,
  getSquadEnergySummary,
  getTacticalStanceEnergyProfile,
  normalizePosition,
  processSquadCampWeek,
} from '../simulationEngine';
import {
  WEEKLY_SLOT_LABELS,
  WEEKLY_TRAINING_SLOTS,
  type BossFixturePerk,
  type CourtConditionId,
  type EventMatchBonus,
  type FormationType,
  type GameDifficulty,
  type HalftimeMatchState,
  type MatchPrepId,
  type MatchResult,
  type OnboardingStepId,
  type Player,
  type SquadCampDefinition,
  type SquadCampId,
  type TacticalStyle,
  type Team,
  type WeeklyCampSpotlight,
  type WeeklyFixtureDefinition,
  type WeeklyTurnSummary,
} from '../types';
import type { MicroSkitOutcome, StoryScene } from '../story/naraStory';
import { CharacterStage, type TrainingReactionState } from './CharacterStage';
import {
  AmeliaSpeechBubble,
  AmeliaTutorialGuide,
  type TutorialBubbleTail,
} from './AmeliaTutorialGuide';
import { CoachTipBanner } from './CoachTutorial';
import type { LiveMatchStats } from './Futsal2DPitch';
import { TRAIT_VISUAL_META } from './futsal/pitchPersonality';

const LazyFutsal2DPitch = lazy(() =>
  import('./Futsal2DPitch').then((m) => ({
    default: m.Futsal2DPitch,
  }))
);
import {
  StoryConversationCanvas,
  type StoryBeatJumpTarget,
  useStoryPlayback,
} from './StoryConversationCanvas';
import {
  FORMATIONS,
  getCampStatChevrons,
  getPillarDisplayPoints,
  getStatGradeProgress,
  getStatLetterGrade,
  getUnifiedMoodPill,
  stripDisplayEmojis,
} from './uiPrimitives';

const STANCE_CARDS: {
  id: TacticalStyle;
  emoji: string;
  label: string;
  description: string;
}[] = [
    {
      id: 'Attacking',
      emoji: '⚔️',
      label: 'Attacking',
      description:
        'Girls will push forward and press the adversary inside their own half as much as possible. Requires stamina.',
    },
    {
      id: 'Balanced',
      emoji: '⚖️',
      label: 'Balanced',
      description:
        'Girls keep their spacing steady, share the ball patiently, and pick their moments to step up or drop back. Easy on the legs.',
    },
    {
      id: 'Counter',
      emoji: '⚡',
      label: 'Counter',
      description:
        'Girls tuck in tight near our box, soak up pressure, and spring fast breaks the moment we win the ball. Saves stamina.',
    },
  ];

const BOSS_PERK_SHORT_RULES: Record<BossFixturePerk['id'], string> = {
  apex_blitz: 'Low stamina → Opp press surges',
  vanguard_vice: 'Balanced w/o Video/Suite → Opp controls midfield',
  cobra_counter: 'Attacking → Walks into counter trap',
};

type MatchupTone = 'adv' | 'even' | 'dis';

type PillarKey = 'atk' | 'def' | 'tec' | 'cap';

const GRADE_ORDER = ['E', 'D', 'C', 'B', 'A', 'S', 'SS'] as const;

interface PillarFeedback {
  delta: number;
  displayDelta?: number;
  gradeUpFrom?: string;
  gradeUpTo?: string;
  gradeDownFrom?: string;
  gradeDownTo?: string;
  isDrop?: boolean;
  isSlump?: boolean;
  animKey: number;
}

interface ActiveMatchPlayback {
  half: 1 | 2;
  runId: number;
}

const TACTIC_CARD_SELECTED_CLASS =
  'bg-[#f5f0e6] border-[#161e29] text-[#161e29] shadow-[0_1px_0_#0c120f]';
const TACTIC_CARD_IDLE_CLASS =
  'bg-[#221e1b] border-transparent text-[#ded6cc] hover:bg-[#2b2724] hover:text-[#f4efe6]';

function StanceCounterSelector({
  selectedTactic,
  opponentTactic,
  avgStamina,
  hasStrengthGym,
  hasCryoGel,
  showClues,
  isSecondHalf = false,
  highlightButtons = false,
  onSelectTactic,
}: {
  selectedTactic: TacticalStyle | string;
  opponentTactic?: TacticalStyle;
  avgStamina: number;
  hasStrengthGym: boolean;
  hasCryoGel: boolean;
  showClues: boolean;
  isSecondHalf?: boolean;
  highlightButtons?: boolean;
  onSelectTactic: (tactic: TacticalStyle) => void;
}) {
  const { settings } = useGameSettings();
  const language = settings.language;
  const counterTarget: Record<TacticalStyle, TacticalStyle> = {
    Attacking: 'Counter',
    Balanced: 'Attacking',
    Counter: 'Balanced',
  };
  const recommendedStance = opponentTactic ? counterTarget[opponentTactic] : undefined;
  const stanceHint: Record<TacticalStyle, string> = {
    Attacking: tr(language, 'High press', 'Presión alta', 'ハイプレス'),
    Balanced: tr(language, 'Steady shape', 'Orden táctico', 'バランス陣形'),
    Counter: tr(language, 'Fast break', 'Contragolpe', 'カウンター'),
  };

  return (
    <div
      role="radiogroup"
      aria-label={tr(language, 'Tactical stance', 'Postura táctica', '戦術スタンス')}
      className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#1e1b18] border border-[#524942] w-full h-full"
    >
      {STANCE_CARDS.map((st) => {
        const isCurrent = selectedTactic === st.id;
        const energyProfile = getTacticalStanceEnergyProfile(st.id, avgStamina, {
          hasStrengthGym,
          hasCryoGel,
        });
        const displayCost = isSecondHalf
          ? Math.max(1, Math.round(energyProfile.effectiveStaminaCost * 0.5))
          : energyProfile.effectiveStaminaCost;
        const isAttackingTrap = showClues && st.id === 'Attacking' && avgStamina < 58;
        const isCounterPick = showClues && recommendedStance === st.id && !isAttackingTrap;
        const costTextTone =
          energyProfile.conditionTone === 'rose'
            ? isCurrent
              ? 'text-[#be123c]'
              : 'text-[#fda4af]'
            : energyProfile.conditionTone === 'amber'
              ? isCurrent
                ? 'text-[#b45309]'
                : 'text-[#fde68a]'
              : isCurrent
                ? 'text-[#15803d]'
                : 'text-[#86efac]';

        return (
          <button
            key={st.id}
            type="button"
            role="radio"
            aria-checked={isCurrent}
            title={`${st.description}${isAttackingTrap
              ? tr(language, ' (Squad is already tired!)', ' (¡El plantel ya está cansado!)', ' (チームはすでに疲労しています！)')
              : ''
              }`}
            onClick={() => onSelectTactic(st.id)}
            className={`relative px-2 py-2 rounded-lg border text-center transition-[background-color,color,border-color,transform] duration-150 ease-out cursor-pointer flex flex-col items-center justify-center gap-0.5 active:translate-y-px ${isCurrent ? TACTIC_CARD_SELECTED_CLASS : TACTIC_CARD_IDLE_CLASS} ${highlightButtons ? 'relative z-10 ring-2 ring-[#fde68a] animate-tutorial-spotlight' : ''}`}
          >
            {isCounterPick && (
              <span className={`text-[10px] font-bold leading-none ${isCurrent ? 'text-[#15803d]' : 'text-[#86efac]'}`}>
                ★ {tr(language, 'Best', 'Mejor', '最適')}
              </span>
            )}
            {isAttackingTrap && (
              <span className={`text-[10px] font-bold leading-none ${isCurrent ? 'text-[#be123c]' : 'text-[#fda4af]'}`}>
                {tr(language, 'Tired', 'Fatiga', '疲労')}
              </span>
            )}
            <span className="font-display text-sm font-extrabold tracking-tight leading-tight">
              {localizeTactic(st.id, language)}
            </span>
            <div
              className={`text-[11px] leading-tight truncate max-w-full ${isCurrent ? 'text-[#475569]' : 'text-[#c4bab0]'}`}
            >
              {stanceHint[st.id]}
            </div>
            <div className={`text-xs font-semibold tabular-nums leading-tight ${costTextTone}`}>
              -{displayCost} STA
            </div>
          </button>
        );
      })}
    </div>
  );
}

const FORMATION_MINI_DOTS: Partial<
  Record<FormationType, Array<{ x: number; y: number; gk?: boolean }>>
> = {
  '1-2-2': [
    { x: 8, y: 18, gk: true },
    { x: 26, y: 9.5 },
    { x: 26, y: 26.5 },
    { x: 52, y: 9.5 },
    { x: 52, y: 26.5 },
  ],
  '1-1-2-1': [
    { x: 8, y: 18, gk: true },
    { x: 24, y: 18 },
    { x: 40, y: 7 },
    { x: 40, y: 29 },
    { x: 58, y: 18 },
  ],
  '1-2-1-1': [
    { x: 8, y: 18, gk: true },
    { x: 25, y: 9.5 },
    { x: 25, y: 26.5 },
    { x: 42, y: 18 },
    { x: 58, y: 18 },
  ],
  '1-1-1-2': [
    { x: 8, y: 18, gk: true },
    { x: 23, y: 18 },
    { x: 39, y: 18 },
    { x: 56, y: 9.5 },
    { x: 56, y: 26.5 },
  ],
};

function FormationMiniPitch({
  formation,
  active,
  compact = false,
}: {
  formation: FormationType;
  active: boolean;
  compact?: boolean;
}) {
  const dots = FORMATION_MINI_DOTS[formation] ?? FORMATION_MINI_DOTS['1-2-2']!;
  return (
    <svg
      viewBox="0 0 72 36"
      className={`${compact ? 'w-[78px] h-[40px]' : 'w-full h-[78px]'
        } rounded-[3px] border border-[#0c120f] bg-[#064e3b] shrink-0`}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="70"
        height="34"
        fill="none"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="1"
      />
      <line
        x1="36"
        y1="1"
        x2="36"
        y2="35"
        stroke="rgba(255,255,255,0.32)"
        strokeWidth="0.9"
      />
      <circle
        cx="36"
        cy="18"
        r="5"
        fill="none"
        stroke="rgba(255,255,255,0.32)"
        strokeWidth="0.9"
      />
      <rect
        x="1"
        y="10.5"
        width="7.5"
        height="15"
        fill="none"
        stroke="rgba(255,255,255,0.32)"
        strokeWidth="0.9"
      />
      <rect
        x="63.5"
        y="10.5"
        width="7.5"
        height="15"
        fill="none"
        stroke="rgba(255,255,255,0.32)"
        strokeWidth="0.9"
      />
      {dots.map((d, idx) => (
        <circle
          key={idx}
          cx={d.x}
          cy={d.y}
          r={d.gk ? 3.1 : 3.3}
          fill={d.gk ? '#f59e0b' : active ? '#fde68a' : '#38bdf8'}
          stroke="#0c120f"
          strokeWidth="0.95"
        />
      ))}
    </svg>
  );
}

function FormationCounterSelector({
  players,
  selectedFormation,
  opponentFormation,
  recommendedFormation,
  showClues,
  onSelectFormation,
  compact = false,
  highlightButtons = false,
}: {
  players: Player[];
  selectedFormation: FormationType;
  opponentFormation?: FormationType;
  recommendedFormation?: FormationType;
  showClues: boolean;
  onSelectFormation: (formation: FormationType) => void;
  compact?: boolean;
  highlightButtons?: boolean;
}) {
  const { settings } = useGameSettings();
  const language = settings.language;
  const activeResonance = getFormationTraitResonance(players, selectedFormation);
  return (
    <div className={compact ? 'h-full w-full' : 'space-y-1.5'}>
      <div
        role="radiogroup"
        aria-label={tr(language, 'Formation', 'Formación', 'フォーメーション')}
        className={
          compact
            ? 'grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#1e1b18] border border-[#524942] w-full h-full'
            : 'grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-md bg-[#1e1b18] border border-[#524942] w-full'
        }
      >
        {FORMATIONS.map((f) => {
          const active = selectedFormation === f.id;
          const res = getFormationTraitResonance(players, f.id);
          const prof = getFormationProfile(f.id);
          const matchup = opponentFormation
            ? getFormationMatchupMultiplier(f.id, opponentFormation)
            : null;
          const matchupPct = matchup
            ? Math.round((matchup.multiplier - 1) * 100)
            : 0;
          const isRecommended = recommendedFormation === f.id;
          const shapeModHint: Partial<Record<FormationType, string>> = {
            '1-2-2': tr(language, 'Even · No MID', 'Pareja · Sin MED', '均等 · MID無'),
            '1-1-2-1': tr(language, 'TEC ↑ · DEF ↓', 'TÉC ↑ · DEF ↓', '技術↑ · 守備↓'),
            '1-2-1-1': tr(language, 'DEF ↑ · ATK ↓', 'DEF ↑ · ATQ ↓', '守備↑ · 攻撃↓'),
            '1-1-1-2': tr(language, 'ATK ↑ · DEF ↓', 'ATQ ↑ · DEF ↓', '攻撃↑ · 守備↓'),
          };
          return (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${prof.label} (${f.id})`}
              title={`${prof.label}: ${prof.summary}${showClues && matchup && matchupPct !== 0 ? ` • ${matchup.edgeLabel}` : ''}${res.active ? ` • ${stripDisplayEmojis(res.activeLabel)}` : ''}`}
              onClick={() => onSelectFormation(f.id)}
              className={`${compact ? 'px-1 py-1.5 text-[11px]' : 'px-2.5 py-2 text-xs'} rounded-lg font-bold border transition-[background-color,color,border-color] duration-150 ease-out cursor-pointer flex flex-col items-center justify-center gap-1 tabular-nums min-w-0 ${active ? TACTIC_CARD_SELECTED_CLASS : TACTIC_CARD_IDLE_CLASS} ${highlightButtons ? 'relative z-10 ring-2 ring-[#fde68a] animate-tutorial-spotlight' : ''}`}
            >
              <FormationMiniPitch
                formation={f.id}
                active={active}
                compact={compact}
              />
              <div className="flex items-center justify-center gap-1 leading-none flex-wrap">
                <span className="font-display font-extrabold">{f.id}</span>
                {showClues && !compact && (isRecommended || matchup?.hasAdvantage) && (
                  <span className={`text-xs font-bold ${active ? 'text-[#15803d]' : 'text-[#86efac]'}`}>
                    · {tr(language, 'Edge', 'Ventaja', '有利')}
                  </span>
                )}
                {res.active && (
                  <span
                    className={
                      active
                        ? 'text-[#b45309] font-black'
                        : 'text-[#fde68a] font-black'
                    }
                  >
                    ★
                  </span>
                )}
              </div>
              {!compact && (
                <span
                  className={`text-[11px] font-medium leading-tight ${active ? 'text-[#475569]' : 'text-[#c4bab0]'}`}
                >
                  {shapeModHint[f.id] ?? ''}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {!compact && (() => {
        const selectedProf = getFormationProfile(selectedFormation);
        const roleNoteMap: Partial<Record<FormationType, string>> = {
          '1-2-2': tr(language, '2 DEF · 2 FWD', '2 DEF · 2 DEL', 'DEF2 · FWD2'),
          '1-1-2-1': tr(language, '1 DEF · 2 MID · 1 FWD', '1 DEF · 2 MED · 1 DEL', 'DEF1 · MID2 · FWD1'),
          '1-2-1-1': tr(language, '2 DEF · 1 MID · 1 FWD', '2 DEF · 1 MED · 1 DEL', 'DEF2 · MID1 · FWD1'),
          '1-1-1-2': tr(language, '1 DEF · 1 MID · 2 FWD', '1 DEF · 1 MED · 2 DEL', 'DEF1 · MID1 · FWD2'),
        };
        const roleNote = roleNoteMap[selectedFormation] ?? '';
        const quickTradeoff: Partial<Record<FormationType, string>> = {
          '1-2-2': tr(
            language,
            'Balanced box · Beats 1-2-1-1 · Vulnerable to 1-1-2-1',
            'Caja equilibrada · Supera 1-2-1-1 · Sufre vs 1-1-2-1',
            'バランス型 · 1-2-1-1に有利 · 1-1-2-1に不利'
          ),
          '1-1-2-1': tr(
            language,
            'High MID control · Beats 1-2-2 · Thin 1-Fixo back',
            'Control en medio · Supera 1-2-2 · 1 solo cierre',
            '中盤支配 · 1-2-2に有利 · 守備1枚で薄め'
          ),
          '1-2-1-1': tr(
            language,
            'Twin-Fixo wall · Beats 1-1-2-1 & 1-1-1-2 · Solo striker',
            'Muro de 2 cierres · Supera 1-1-2-1 y 1-1-1-2 · Punta solo',
            '2枚壁で堅守 · 1-1-2-1/1-1-1-2に有利 · 孤立1トップ'
          ),
          '1-1-1-2': tr(
            language,
            'Twin-striker attack · Beats 1-2-2 & 1-1-2-1 · Exposed back',
            'Doble punta · Supera 1-2-2 y 1-1-2-1 · Fondo expuesto',
            '2トップ猛攻 · 1-2-2/1-1-2-1に有利 · 背後が薄め'
          ),
        };
        return (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-0.5 text-xs text-[#ded6cc]">
            <span>
              <strong className="font-semibold text-[#fde68a]">{selectedProf.label}:</strong>{' '}
              {quickTradeoff[selectedFormation] ?? selectedProf.summary}
            </span>
            <span className="text-[#bae6fd] font-semibold tabular-nums shrink-0">
              {roleNote}
            </span>
          </div>
        );
      })()}
      {activeResonance.active && (
        <span className="inline-block font-mono px-2 py-0.5 rounded-sm bg-[#fde68a] border border-[#0c120f] text-[#161e29] font-bold text-[10px]">
          ★ {stripDisplayEmojis(activeResonance.activeLabel)}
        </span>
      )}
    </div>
  );
}

const SHORT_CAMP_TITLES_ES: Record<SquadCampId, string> = {
  camp_attack: 'Ataque',
  camp_defense: 'Defensa',
  camp_possession_gk: 'Creación',
  camp_scrimmage: 'Práctica',
  camp_recovery: 'Descanso',
};

const SHORT_CAMP_TITLES_JA: Record<SquadCampId, string> = {
  camp_attack: '攻撃',
  camp_defense: '守備',
  camp_possession_gk: 'ゲームメイク',
  camp_scrimmage: '紅白戦',
  camp_recovery: '休養',
};

const PREP_VISUAL_META_ES: Record<
  Exclude<MatchPrepId, 'none'>,
  { name: string; effect: string }
> = {
  video_brief: {
    name: 'Análisis video',
    effect: 'Lectura rival',
  },
  cryo_gel: {
    name: 'Baño de hielo',
    effect: 'Cuida energía',
  },
  media_hype: {
    name: 'Prensa y hype',
    effect: '+45% Taquilla',
  },
};

const PREP_VISUAL_META_JA: Record<
  Exclude<MatchPrepId, 'none'>,
  { name: string; effect: string }
> = {
  video_brief: {
    name: 'ビデオ分析',
    effect: '相手の動きを予測',
  },
  cryo_gel: {
    name: 'アイスバス',
    effect: 'スタミナ消費軽減',
  },
  media_hype: {
    name: 'メディアPR',
    effect: '入場料収入 +45%',
  },
};

const SHORT_CAMP_TITLES: Record<SquadCampId, string> = {
  camp_attack: 'Attack',
  camp_defense: 'Defense',
  camp_possession_gk: 'Playmaking',
  camp_scrimmage: 'Practice',
  camp_recovery: 'Rest',
};

const DRILL_CHIBI_IMAGES: Partial<Record<SquadCampId, string>> = {
  camp_attack: drillAttackImg,
  camp_defense: drillDefenseImg,
  camp_possession_gk: drillPlaymakingImg,
  camp_scrimmage: drillPracticeImg,
};

const PREP_VISUAL_META: Record<
  Exclude<MatchPrepId, 'none'>,
  { name: string; effect: string; src: string; alt: string }
> = {
  video_brief: {
    name: 'Video Review',
    effect: 'Sharper Match Read',
    src: videoNaraImg,
    alt: 'Nara smiling nervously holding a video camera',
  },
  cryo_gel: {
    name: 'Cryo Bath',
    effect: 'Saves Stamina',
    src: cryoSofiaImg,
    alt: 'Sofia relaxing in an ice-filled bathtub',
  },
  media_hype: {
    name: 'Media Hype',
    effect: '+45% Gate Cash',
    src: hypeMaraImg,
    alt: 'Mara in fancy clothes, sunglasses, and jewelry with a smug smirk',
  },
};

function getCampEnergyDelta(
  camp: SquadCampDefinition,
  spotlight: WeeklyCampSpotlight | null | undefined,
  hasRehab: boolean
): number {
  if (camp.id === 'camp_recovery') {
    return -(
      Math.abs(camp.energyCost) +
      (hasRehab ? 4 : 0) +
      (spotlight?.kind === 'miracle_spa' ? 6 : 0)
    );
  }
  return Math.max(
    3,
    Math.round(camp.energyCost * (spotlight?.energyCostMultiplier ?? 1)) +
    (spotlight?.extraEnergyCost ?? 0) -
    (hasRehab ? 2 : 0)
  );
}

export function UmaCommandStage({
  team,
  difficulty,
  hasAffordableFacility = false,
  onOpenClubDrawer,
  featuredPlayerId,
  displayWeek,
  seasonLength,
  leaguePoints,
  matchHistoryCount: _matchHistoryCount,
  selectedCampId,
  activeCamp,
  lastCampOutcome,
  lastWeekSummary = null,
  weeklySpotlights,
  squadEnergy,
  currentScheduledFixture,
  weeklyCourtCondition = 'standard_hardwood',
  activeMatchPrep,
  freshBounceActive,
  activeEventMatchBonus,
  halftimeState,
  halftimeTactic,
  halftimeFormation,
  halftimeRally,
  selectedLineupIds,
  latestMatch,
  isCampaignOver,
  trainingSlotsUsed = 0,
  completedCampsThisWeek = [],
  usedSpotlightCampIdsThisWeek = [],
  hasRunCampThisWeek,
  hasPlayedMatchThisWeek,
  onSelectFeaturedPlayer,
  onSelectCamp,
  onRunWeeklyCamp,
  onSetTactics,
  onActivateMatchPrep,
  onStartHalftimeMatch,
  onFinishHalftimeMatch,
  onSetHalftimeTactic,
  onSetHalftimeFormation,
  onToggleHalftimeRally,
  onAdvanceWeek,
  seenStorySceneIds = [],
  activeStoryScene = null,
  storyBeatJump = null,
  isPendingStoryTransition = false,
  onCompleteStoryScene,
  onboardingStep = 'done',
  onStartOnboarding,
  onAdvanceOnboarding,
  onFinishOnboarding,
}: {
  team: Team;
  difficulty: GameDifficulty;
  featuredPlayerId: string;
  displayWeek: number;
  seasonLength: number;
  leaguePoints: number;
  matchHistoryCount: number;
  selectedCampId: SquadCampId;
  activeCamp: SquadCampDefinition;
  lastCampOutcome: WeeklyTurnSummary['campOutcome'] | null;
  lastWeekSummary?: WeeklyTurnSummary | null;
  weeklySpotlights: WeeklyCampSpotlight[];
  squadEnergy: ReturnType<typeof getSquadEnergySummary>;
  currentScheduledFixture: WeeklyFixtureDefinition;
  weeklyCourtCondition?: CourtConditionId;
  activeMatchPrep: MatchPrepId;
  freshBounceActive: boolean;
  activeEventMatchBonus: EventMatchBonus | null;
  halftimeState: HalftimeMatchState | null;
  halftimeTactic: TacticalStyle;
  halftimeFormation: FormationType;
  halftimeRally: boolean;
  selectedLineupIds: string[];
  latestMatch: MatchResult | undefined;
  isCampaignOver: boolean;
  trainingSlotsUsed?: number;
  completedCampsThisWeek?: SquadCampId[];
  usedSpotlightCampIdsThisWeek?: SquadCampId[];
  hasRunCampThisWeek: boolean;
  hasPlayedMatchThisWeek: boolean;
  hasAffordableFacility?: boolean;
  onOpenClubDrawer?: () => void;
  onSelectFeaturedPlayer: (playerId: string) => void;
  onSelectCamp: (campId: SquadCampId) => void;
  onRunWeeklyCamp: () => void;
  onSetTactics: (patch: {
    formation?: FormationType;
    tacticalStyle?: TacticalStyle;
  }) => void;
  onActivateMatchPrep: (prepId: MatchPrepId) => void;
  onStartHalftimeMatch: (opts: {
    participatingPlayerIds: string[];
    isFriendlyTutorial?: boolean;
  }) => void;
  onFinishHalftimeMatch: (opts: {
    tactic: TacticalStyle;
    formation: FormationType;
    captainRally: boolean;
  }) => void;
  onSetHalftimeTactic: (tactic: TacticalStyle) => void;
  onSetHalftimeFormation: (formation: FormationType) => void;
  onToggleHalftimeRally: () => void;
  onAdvanceWeek: () => void;
  seenStorySceneIds?: string[];
  activeStoryScene?: StoryScene | null;
  storyBeatJump?: StoryBeatJumpTarget | null;
  isPendingStoryTransition?: boolean;
  onCompleteStoryScene?: (
    sceneId: string,
    moraleDelta?: number,
    outcome?: MicroSkitOutcome
  ) => void;
  onboardingStep?: OnboardingStepId;
  onStartOnboarding?: () => void;
  onAdvanceOnboarding?: (step?: OnboardingStepId) => void;
  onFinishOnboarding?: () => void;
}) {
  const storyPlayback = useStoryPlayback(
    activeStoryScene ?? null,
    (sceneId, moraleDelta, outcome) =>
      onCompleteStoryScene?.(sceneId, moraleDelta, outcome),
    storyBeatJump,
    team.name
  );
  const [previewAnimKey, setPreviewAnimKey] = useState<number>(0);
  const prevSelectedCampRef = useRef<SquadCampId | null>(null);
  useEffect(() => {
    if (prevSelectedCampRef.current === null) {
      prevSelectedCampRef.current = selectedCampId;
      return;
    }
    if (prevSelectedCampRef.current !== selectedCampId) {
      prevSelectedCampRef.current = selectedCampId;
      setPreviewAnimKey((k) => k + 1);
    }
  }, [selectedCampId]);
  const [showPostMatchDebrief, setShowPostMatchDebrief] = useState<boolean>(false);
  const [showPortraitScoutSheet, setShowPortraitScoutSheet] = useState<boolean>(false);
  const [portraitMatchTab, setPortraitMatchTab] = useState<'stance' | 'shape' | 'prep'>('stance');
  const [mobileHtReportTab, setMobileHtReportTab] = useState<'stats' | 'ratings'>('stats');
  const [mobileHtPlanTab, setMobileHtPlanTab] = useState<'stance' | 'shape'>('stance');
  const { isPhonePortrait } = useViewportMode();

  useEffect(() => {
    if (!isPhonePortrait || !onboardingStep) return;
    if (onboardingStep === 'friendly_stance') {
      setPortraitMatchTab('stance');
    } else if (onboardingStep === 'friendly_shape') {
      setPortraitMatchTab('shape');
    } else if (
      onboardingStep === 'friendly_prep_video' ||
      onboardingStep === 'friendly_prep_cryo' ||
      onboardingStep === 'friendly_prep_media'
    ) {
      setPortraitMatchTab('prep');
    } else if (onboardingStep === 'friendly_ht') {
      setMobileHtPlanTab('stance');
    }
  }, [isPhonePortrait, onboardingStep]);
  const [revealedStatKey, setRevealedStatKey] = useState<PillarKey | null>(
    null
  );
  const statHoverTimerRef = useRef<number | null>(null);

  const scheduleRevealStat = (key: PillarKey) => {
    if (statHoverTimerRef.current !== null) {
      window.clearTimeout(statHoverTimerRef.current);
    }
    statHoverTimerRef.current = window.setTimeout(() => {
      setRevealedStatKey(key);
    }, 450);
  };

  const clearRevealStat = () => {
    if (statHoverTimerRef.current !== null) {
      window.clearTimeout(statHoverTimerRef.current);
      statHoverTimerRef.current = null;
    }
    setRevealedStatKey(null);
  };

  useEffect(() => {
    return () => {
      if (statHoverTimerRef.current !== null) {
        window.clearTimeout(statHoverTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    clearRevealStat();
  }, [onboardingStep]);
  const { setIsMatchActive } = useGameAudio();
  const { settings, setMatchPlayback } = useGameSettings();
  const language = settings.language;
  const isStoryMode = difficulty === 'story';
  const diffCfg = getDifficultyConfig(difficulty);
  const instantSkip = settings.matchPlayback === 'quick_sim';
  const [activeMatchPlayback, setActiveMatchPlayback] =
    useState<ActiveMatchPlayback | null>(null);

  useEffect(() => {
    return () => {
      setIsMatchActive(false);
    };
  }, [setIsMatchActive]);
  const [matchStats, setMatchStats] = useState<LiveMatchStats | null>(null);
  const [goalCelebration, setGoalCelebration] = useState<{
    playerId: string;
    key: number;
  } | null>(null);
  const goalCelebrationTimerRef = useRef<number | null>(null);
  const [goalConceded, setGoalConceded] = useState<{
    playerId: string;
    key: number;
  } | null>(null);
  const goalConcededTimerRef = useRef<number | null>(null);
  const [gkSaveReaction, setGkSaveReaction] = useState<{
    playerId: string;
    key: number;
  } | null>(null);
  const gkSaveTimerRef = useRef<number | null>(null);
  const [rivalSkipReaction, setRivalSkipReaction] = useState<{
    playerId: string;
    trigger: 'rival_skip' | 'rival_ignored' | 'open_net_ignored' | 'duo_pass';
    key: number;
  } | null>(null);
  const rivalSkipTimerRef = useRef<number | null>(null);
  const [shotMissReaction, setShotMissReaction] = useState<{
    playerId: string;
    key: number;
  } | null>(null);
  const shotMissTimerRef = useRef<number | null>(null);
  const [dribbleWinReaction, setDribbleWinReaction] = useState<{
    playerId: string;
    key: number;
  } | null>(null);
  const dribbleWinTimerRef = useRef<number | null>(null);
  const [tackleWinReaction, setTackleWinReaction] = useState<{
    playerId: string;
    key: number;
  } | null>(null);
  const tackleWinTimerRef = useRef<number | null>(null);
  const reactionSeqRef = useRef<number>(0);
  const reactionLockUntilRef = useRef<number>(0);
  const lastFirstHalfGoalsRef = useRef<{ gf: number; ga: number }>({
    gf: 0,
    ga: 0,
  });
  const prevHalftimeRef = useRef<boolean>(Boolean(halftimeState));
  const prevPlayedMatchRef = useRef<boolean>(hasPlayedMatchThisWeek);
  const [pillarFeedback, setPillarFeedback] = useState<
    Partial<Record<PillarKey, PillarFeedback>>
  >({});
  const pillarFeedbackTimerRef = useRef<number | null>(null);
  const pillarFeedbackSeqRef = useRef<number>(0);
  useEffect(() => {
    return () => {
      if (pillarFeedbackTimerRef.current !== null) {
        window.clearTimeout(pillarFeedbackTimerRef.current);
      }
    };
  }, []);
  const prevPillarsRef = useRef<Record<
    PillarKey,
    { value: number; grade: string }
  > | null>(null);
  const [trainingReaction, setTrainingReaction] =
    useState<TrainingReactionState | null>(null);
  const prevTrainingSlotRef = useRef<{ week: number; slotsUsed: number }>({
    week: displayWeek,
    slotsUsed: trainingSlotsUsed,
  });
  const prevPillarCampRef = useRef<{ week: number; slotsUsed: number }>({
    week: displayWeek,
    slotsUsed: trainingSlotsUsed,
  });
  const prevPillarFixtureRef = useRef<string>(currentScheduledFixture.id);
  const wasStoryActiveRef = useRef<boolean>(Boolean(activeStoryScene));

  useEffect(() => {
    const prev = prevTrainingSlotRef.current;
    prevTrainingSlotRef.current = {
      week: displayWeek,
      slotsUsed: trainingSlotsUsed,
    };

    if (
      displayWeek === prev.week &&
      trainingSlotsUsed > prev.slotsUsed &&
      lastCampOutcome
    ) {
      if (lastCampOutcome === 'breakthrough') {
        audioEngine.playSfx('training_breakthrough');
      } else if (lastCampOutcome === 'slump') {
        audioEngine.playSfx('training_fail');
      } else {
        audioEngine.playSfx('training_chime');
      }
      const reactionKey = Date.now();
      setTrainingReaction({ outcome: lastCampOutcome, key: reactionKey });
      const timer = window.setTimeout(() => {
        setTrainingReaction((curr) =>
          curr?.key === reactionKey ? null : curr
        );
      }, 1850);
      return () => window.clearTimeout(timer);
    }
  }, [displayWeek, lastCampOutcome, trainingSlotsUsed]);

  const toggleInstantSkip = () => {
    const nextSkip = !instantSkip;
    setMatchPlayback(nextSkip ? 'quick_sim' : 'live_2d');
    if (nextSkip) {
      setActiveMatchPlayback(null);
    }
  };

  const isFriendlyPreMatch =
    onboardingStep === 'friendly_stance' ||
    onboardingStep === 'friendly_shape' ||
    onboardingStep === 'friendly_prep_video' ||
    onboardingStep === 'friendly_prep_cryo' ||
    onboardingStep === 'friendly_prep_media';
  const isFriendlyFullTime =
    onboardingStep === 'friendly_ft' || onboardingStep === 'friendly_ft_2';

  const isTrainingPhase =
    !isCampaignOver &&
    !isFriendlyPreMatch &&
    !isFriendlyFullTime &&
    (!hasRunCampThisWeek || isPendingStoryTransition) &&
    !halftimeState &&
    !hasPlayedMatchThisWeek;
  const isMatchdayPhase =
    !isCampaignOver &&
    (isFriendlyPreMatch || (hasRunCampThisWeek && !isPendingStoryTransition)) &&
    !isFriendlyFullTime &&
    !halftimeState &&
    !hasPlayedMatchThisWeek;
  const pendingSecondHalfPlayback = Boolean(
    hasPlayedMatchThisWeek &&
    !prevPlayedMatchRef.current &&
    !halftimeState &&
    latestMatch &&
    !instantSkip
  );

  useEffect(() => {
    setIsMatchActive(
      Boolean(
        isMatchdayPhase ||
        halftimeState ||
        activeMatchPlayback ||
        pendingSecondHalfPlayback
      )
    );
  }, [
    activeMatchPlayback,
    halftimeState,
    isMatchdayPhase,
    pendingSecondHalfPlayback,
    setIsMatchActive,
  ]);

  // Preload 2D match engine during idle time on Matchday Chalkboard so Kickoff opens immediately
  useEffect(() => {
    if (!isMatchdayPhase || instantSkip) return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const preload = () => {
      void import('./Futsal2DPitch');
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(preload, { timeout: 1500 });
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(preload, 400);
    return () => window.clearTimeout(timer);
  }, [instantSkip, isMatchdayPhase]);

  const activeLineup = useMemo(
    () => team.players.filter((p) => selectedLineupIds.includes(p.id)),
    [team.players, selectedLineupIds]
  );
  const captain = team.players.find((p) => p.isCaptain) ?? team.players[0];
  const captaincyAvg = captain?.captainStats
    ? Math.round(
      (captain.captainStats.confidence +
        captain.captainStats.passion +
        captain.captainStats.charisma) /
      3
    )
    : 25;

  const zonePreview = useMemo(
    () =>
      computeSquadZonePreview(
        activeLineup,
        team.formation,
        team.tacticalStyle,
        {
          unlockedFacilities: team.unlockedFacilities,
          opponentTactic: currentScheduledFixture.favoredTactic,
          opponentFormation: currentScheduledFixture.opponentFormation,
          activeMatchPrep,
          freshBounce: freshBounceActive,
          eventMatchBonus: activeEventMatchBonus,
          courtConditionId: weeklyCourtCondition,
        }
      ),
    [
      activeLineup,
      team.formation,
      team.tacticalStyle,
      team.unlockedFacilities,
      currentScheduledFixture.favoredTactic,
      currentScheduledFixture.opponentFormation,
      activeMatchPrep,
      freshBounceActive,
      activeEventMatchBonus,
      weeklyCourtCondition,
    ]
  );

  const secondHalfLogs = useMemo(() => {
    if (!latestMatch) return [];
    return latestMatch.logMessages
      .filter((l) => {
        const m = /^(\d{1,2})'/.exec(l.trim());
        return !m || Number(m[1]) >= 46;
      })
      .map((l) => stripDisplayEmojis(localizeMatchLogMessage(l, language)));
  }, [language, latestMatch]);

  const estOppRating = Math.round(
    currentScheduledFixture.opponentRating * diffCfg.opponentScale
  );
  const prediction = useMemo(
    () =>
      estimateMatchWinProbability(
        activeLineup,
        currentScheduledFixture.opponentRating,
        team.formation,
        team.tacticalStyle,
        currentScheduledFixture.favoredTactic,
        {
          opponentZones: currentScheduledFixture.zoneRatings,
          unlockedFacilities: team.unlockedFacilities,
          opponentFormation: currentScheduledFixture.opponentFormation,
          bossPerkId: currentScheduledFixture.bossPerk?.id,
          activeMatchPrep,
          freshBounce: freshBounceActive,
          eventMatchBonus: activeEventMatchBonus,
          courtConditionId: weeklyCourtCondition,
          difficulty,
        }
      ),
    [
      activeEventMatchBonus,
      activeLineup,
      activeMatchPrep,
      currentScheduledFixture,
      freshBounceActive,
      difficulty,
      team.formation,
      team.tacticalStyle,
      team.unlockedFacilities,
      weeklyCourtCondition,
    ]
  );
  const courtConditionMeta = COURT_CONDITIONS_CATALOG[weeklyCourtCondition];

  const availableSpotlights = weeklySpotlights.filter(
    (s) => !usedSpotlightCampIdsThisWeek.includes(s.campId)
  );
  const previewCampId = selectedCampId;
  const previewSpotlight = availableSpotlights.find(
    (s) => s.campId === previewCampId
  );
  const chevrons = isTrainingPhase
    ? getCampStatChevrons(previewCampId, Boolean(previewSpotlight))
    : { atk: '', def: '', tec: '', cap: '' };

  const oppTecValue = Math.round(
    ((currentScheduledFixture.zoneRatings.midfield +
      currentScheduledFixture.zoneRatings.pace) /
      2) *
    diffCfg.opponentScale
  );

  const baseStatPillars: {
    key: PillarKey;
    label: string;
    value: number;
    oppVal: number | null;
    oppShortLabel: string | null;
    oppStatName: string | null;
  }[] = [
      {
        key: 'atk',
        label: tr(language, 'Attack', 'Ataque', '攻撃'),
        value: zonePreview.attack,
        oppVal: Math.round(
          currentScheduledFixture.zoneRatings.defense * diffCfg.opponentScale
        ),
        oppShortLabel: tr(language, 'vs DEF', 'vs DEF', '対守備'),
        oppStatName: tr(language, 'Defense', 'Defensa', '守備'),
      },
      {
        key: 'def',
        label: tr(language, 'Defense', 'Defensa', '守備'),
        value: zonePreview.defense,
        oppVal: Math.round(
          currentScheduledFixture.zoneRatings.attack * diffCfg.opponentScale
        ),
        oppShortLabel: tr(language, 'vs ATK', 'vs ATQ', '対攻撃'),
        oppStatName: tr(language, 'Attack', 'Ataque', '攻撃'),
      },
      {
        key: 'tec',
        label: tr(language, 'Technique', 'Técnica', '技術'),
        value: Math.round((zonePreview.midfield + zonePreview.pace) / 2),
        oppVal: oppTecValue,
        oppShortLabel: tr(language, 'vs TEC', 'vs TÉC', '対技術'),
        oppStatName: tr(language, 'Technique', 'Técnica', '技術'),
      },
      {
        key: 'cap',
        label: tr(language, 'Captaincy', 'Capitanía', '主将力'),
        value: captaincyAvg,
        oppVal: null,
        oppShortLabel: null,
        oppStatName: null,
      },
    ];

  const statPillars = baseStatPillars.map((item) => {
    if (item.oppVal === null) {
      return {
        ...item,
        oppGrade: null,
        edgeTone: null as MatchupTone | null,
        edgeArrow: null as string | null,
      };
    }
    const diff = item.value - item.oppVal;
    const edgeTone: MatchupTone =
      diff >= 3 ? 'adv' : diff <= -3 ? 'dis' : 'even';
    return {
      ...item,
      oppGrade: getStatLetterGrade(item.oppVal),
      edgeTone,
      edgeArrow: edgeTone === 'adv' ? '▲' : edgeTone === 'dis' ? '▼' : '●',
    };
  });

  const atkVal = statPillars[0]!.value;
  const defVal = statPillars[1]!.value;
  const tecVal = statPillars[2]!.value;
  const capVal = statPillars[3]!.value;

  const projectedCampPreview = useMemo(() => {
    if (!isTrainingPhase || selectedCampId === 'camp_recovery') {
      return null;
    }
    const selectedCamp = SQUAD_CAMP_OPTIONS.find((c) => c.id === selectedCampId);
    if (!selectedCamp) return null;

    const repeatCountThisWeek = completedCampsThisWeek.filter(
      (id) => id === selectedCampId
    ).length;

    let rngCall = 0;
    const dryRunRng = () => {
      const idx = rngCall++;
      if (idx === 0) return 0.999;
      if (idx === 1) return 0.5;
      return 0.5;
    };

    const dryResult = processSquadCampWeek(team.players, selectedCamp, dryRunRng, {
      unlockedFacilities: team.unlockedFacilities,
      spotlight: previewSpotlight ?? null,
      seenEventIds: [],
      captainEventChance: 0,
      repeatCountThisWeek,
      difficulty,
    });

    const dryLineup = dryResult.updatedPlayers.filter((p) =>
      selectedLineupIds.includes(p.id)
    );
    const afterZone = computeSquadZonePreview(
      dryLineup,
      team.formation,
      team.tacticalStyle,
      {
        unlockedFacilities: team.unlockedFacilities,
        opponentTactic: currentScheduledFixture.favoredTactic,
        opponentFormation: currentScheduledFixture.opponentFormation,
        activeMatchPrep,
        freshBounce: freshBounceActive,
        eventMatchBonus: activeEventMatchBonus,
        courtConditionId: weeklyCourtCondition,
      }
    );
    const dryCaptain =
      dryResult.updatedPlayers.find((p) => p.isCaptain) ??
      dryResult.updatedPlayers[0];
    const afterCapAvg = dryCaptain?.captainStats
      ? Math.round(
        (dryCaptain.captainStats.confidence +
          dryCaptain.captainStats.passion +
          dryCaptain.captainStats.charisma) /
        3
      )
      : 25;

    const beforeValues: Record<PillarKey, number> = {
      atk: atkVal,
      def: defVal,
      tec: tecVal,
      cap: capVal,
    };
    const afterValues: Record<PillarKey, number> = {
      atk: afterZone.attack,
      def: afterZone.defense,
      tec: Math.round((afterZone.midfield + afterZone.pace) / 2),
      cap: afterCapAvg,
    };

    const out = {} as Record<
      PillarKey,
      { displayDelta: number; nextGrade: string; isRankUp: boolean }
    >;
    (['atk', 'def', 'tec', 'cap'] as const).forEach((key) => {
      const bVal = beforeValues[key];
      const aVal = afterValues[key];
      const bDisp = getPillarDisplayPoints(bVal).displayValue;
      const aDisp = getPillarDisplayPoints(aVal).displayValue;
      const bGrade = getStatLetterGrade(bVal).grade;
      const aGrade = getStatLetterGrade(aVal).grade;
      out[key] = {
        displayDelta: Math.max(0, aDisp - bDisp),
        nextGrade: aGrade,
        isRankUp: aGrade !== bGrade && aVal > bVal,
      };
    });
    return out;
  }, [
    activeEventMatchBonus,
    activeMatchPrep,
    atkVal,
    capVal,
    completedCampsThisWeek,
    currentScheduledFixture.favoredTactic,
    currentScheduledFixture.opponentFormation,
    defVal,
    freshBounceActive,
    isTrainingPhase,
    previewSpotlight,
    selectedCampId,
    selectedLineupIds,
    difficulty,
    team.formation,
    team.players,
    team.tacticalStyle,
    team.unlockedFacilities,
    tecVal,
    weeklyCourtCondition,
  ]);

  useEffect(() => {
    const nextSnapshot: Record<PillarKey, { value: number; grade: string }> = {
      atk: { value: atkVal, grade: getStatLetterGrade(atkVal).grade },
      def: { value: defVal, grade: getStatLetterGrade(defVal).grade },
      tec: { value: tecVal, grade: getStatLetterGrade(tecVal).grade },
      cap: { value: capVal, grade: getStatLetterGrade(capVal).grade },
    };

    const isStoryActive = Boolean(activeStoryScene);
    const wasStoryActive = wasStoryActiveRef.current;
    wasStoryActiveRef.current = isStoryActive;

    const prevCamp = prevPillarCampRef.current;
    prevPillarCampRef.current = { week: displayWeek, slotsUsed: trainingSlotsUsed };
    const isFixtureSwitch =
      prevPillarFixtureRef.current !== currentScheduledFixture.id;
    prevPillarFixtureRef.current = currentScheduledFixture.id;
    const isSlumpOutcome = Boolean(
      displayWeek === prevCamp.week &&
      trainingSlotsUsed > prevCamp.slotsUsed &&
      lastCampOutcome === 'slump'
    );

    const prev = prevPillarsRef.current;
    prevPillarsRef.current = nextSnapshot;
    if (!prev || isStoryActive || wasStoryActive || isFixtureSwitch) {
      if (isFixtureSwitch || isStoryActive) {
        if (pillarFeedbackTimerRef.current !== null) {
          window.clearTimeout(pillarFeedbackTimerRef.current);
          pillarFeedbackTimerRef.current = null;
        }
        setPillarFeedback({});
      }
      return;
    }

    const animKey = ++pillarFeedbackSeqRef.current;
    const updates: Partial<Record<PillarKey, PillarFeedback>> = {};
    let hasUpdate = false;

    (['atk', 'def', 'tec', 'cap'] as PillarKey[]).forEach((key) => {
      const delta =
        Math.round((nextSnapshot[key].value - prev[key].value) * 10) / 10;
      const displayDelta =
        getPillarDisplayPoints(nextSnapshot[key].value).displayValue -
        getPillarDisplayPoints(prev[key].value).displayValue;
      const prevIdx = GRADE_ORDER.indexOf(
        prev[key].grade as (typeof GRADE_ORDER)[number]
      );
      const nextIdx = GRADE_ORDER.indexOf(
        nextSnapshot[key].grade as (typeof GRADE_ORDER)[number]
      );
      const gradedUp = nextIdx > prevIdx;
      const gradedDown = nextIdx < prevIdx;
      const isDrop = delta < 0 || gradedDown;
      const isSlump = isSlumpOutcome && delta < 0;

      if (delta > 0 || gradedUp || isDrop || isSlump) {
        hasUpdate = true;
        updates[key] = {
          delta,
          displayDelta,
          gradeUpFrom: gradedUp ? prev[key].grade : undefined,
          gradeUpTo: gradedUp ? nextSnapshot[key].grade : undefined,
          gradeDownFrom: gradedDown ? prev[key].grade : undefined,
          gradeDownTo: gradedDown ? nextSnapshot[key].grade : undefined,
          isDrop,
          isSlump,
          animKey,
        };
      }
    });

    if (!hasUpdate) {
      if (pillarFeedbackTimerRef.current !== null) {
        window.clearTimeout(pillarFeedbackTimerRef.current);
        pillarFeedbackTimerRef.current = null;
      }
      setPillarFeedback({});
      return;
    }

    if (pillarFeedbackTimerRef.current !== null) {
      window.clearTimeout(pillarFeedbackTimerRef.current);
    }
    setPillarFeedback(updates);

    pillarFeedbackTimerRef.current = window.setTimeout(() => {
      pillarFeedbackTimerRef.current = null;
      setPillarFeedback((curr) => {
        const next = { ...curr };
        (Object.keys(updates) as PillarKey[]).forEach((k) => {
          if (next[k]?.animKey === animKey) {
            delete next[k];
          }
        });
        return next;
      });
    }, 2300);
  }, [
    activeStoryScene,
    atkVal,
    defVal,
    tecVal,
    capVal,
    currentScheduledFixture.id,
    displayWeek,
    lastCampOutcome,
    team.formation,
    team.tacticalStyle,
    trainingSlotsUsed,
  ]);

  useEffect(() => {
    const nowHalftime = Boolean(halftimeState);
    const prevHalftime = prevHalftimeRef.current;
    prevHalftimeRef.current = nowHalftime;

    if (halftimeState) {
      lastFirstHalfGoalsRef.current = {
        gf: halftimeState.halftimeGoalsFor,
        ga: halftimeState.halftimeGoalsAgainst,
      };
    }

    if (nowHalftime && !prevHalftime && halftimeState) {
      setMatchStats(null);
      if (!instantSkip) {
        setActiveMatchPlayback({ half: 1, runId: Date.now() });
      }
    }
  }, [halftimeState, instantSkip]);

  useEffect(() => {
    const nowPlayed = hasPlayedMatchThisWeek;
    const prevPlayed = prevPlayedMatchRef.current;
    prevPlayedMatchRef.current = nowPlayed;

    if (nowPlayed && !prevPlayed && !halftimeState && latestMatch && !instantSkip) {
      setActiveMatchPlayback({ half: 2, runId: Date.now() });
    }
  }, [hasPlayedMatchThisWeek, halftimeState, latestMatch, instantSkip]);

  useEffect(() => {
    return () => {
      if (goalCelebrationTimerRef.current !== null) {
        window.clearTimeout(goalCelebrationTimerRef.current);
      }
      if (goalConcededTimerRef.current !== null) {
        window.clearTimeout(goalConcededTimerRef.current);
      }
      if (gkSaveTimerRef.current !== null) {
        window.clearTimeout(gkSaveTimerRef.current);
      }
      if (rivalSkipTimerRef.current !== null) {
        window.clearTimeout(rivalSkipTimerRef.current);
      }
      if (shotMissTimerRef.current !== null) {
        window.clearTimeout(shotMissTimerRef.current);
      }
      if (dribbleWinTimerRef.current !== null) {
        window.clearTimeout(dribbleWinTimerRef.current);
      }
      if (tackleWinTimerRef.current !== null) {
        window.clearTimeout(tackleWinTimerRef.current);
      }
    };
  }, []);

  const clearNonGoalReactions = () => {
    if (gkSaveTimerRef.current !== null) {
      window.clearTimeout(gkSaveTimerRef.current);
      gkSaveTimerRef.current = null;
    }
    if (rivalSkipTimerRef.current !== null) {
      window.clearTimeout(rivalSkipTimerRef.current);
      rivalSkipTimerRef.current = null;
    }
    if (shotMissTimerRef.current !== null) {
      window.clearTimeout(shotMissTimerRef.current);
      shotMissTimerRef.current = null;
    }
    if (dribbleWinTimerRef.current !== null) {
      window.clearTimeout(dribbleWinTimerRef.current);
      dribbleWinTimerRef.current = null;
    }
    if (tackleWinTimerRef.current !== null) {
      window.clearTimeout(tackleWinTimerRef.current);
      tackleWinTimerRef.current = null;
    }
    setGkSaveReaction(null);
    setRivalSkipReaction(null);
    setShotMissReaction(null);
    setDribbleWinReaction(null);
    setTackleWinReaction(null);
  };

  const REACTION_LINGER_MS = 3200;

  const isReactionLocked = () =>
    Boolean(goalCelebration || goalConceded) ||
    Date.now() < reactionLockUntilRef.current;

  const triggerKeeperSave = (playerId: string) => {
    if (isReactionLocked()) return;
    clearNonGoalReactions();
    reactionLockUntilRef.current = Date.now() + REACTION_LINGER_MS;
    onSelectFeaturedPlayer(playerId);
    setGkSaveReaction({ playerId, key: ++reactionSeqRef.current });
    gkSaveTimerRef.current = window.setTimeout(() => {
      setGkSaveReaction(null);
      gkSaveTimerRef.current = null;
    }, 4200);
  };

  const triggerRivalPassSkipped = (event: {
    playerId: string;
    trigger: 'rival_skip' | 'rival_ignored' | 'open_net_ignored' | 'duo_pass';
  }) => {
    if (goalCelebration || goalConceded) return;
    clearNonGoalReactions();
    reactionLockUntilRef.current = Date.now() + REACTION_LINGER_MS;
    onSelectFeaturedPlayer(event.playerId);
    setRivalSkipReaction({
      playerId: event.playerId,
      trigger: event.trigger,
      key: ++reactionSeqRef.current,
    });
    rivalSkipTimerRef.current = window.setTimeout(() => {
      setRivalSkipReaction(null);
      rivalSkipTimerRef.current = null;
    }, 4200);
  };

  const triggerShotMiss = (playerId: string) => {
    if (isReactionLocked()) return;
    clearNonGoalReactions();
    reactionLockUntilRef.current = Date.now() + REACTION_LINGER_MS;
    onSelectFeaturedPlayer(playerId);
    setShotMissReaction({ playerId, key: ++reactionSeqRef.current });
    shotMissTimerRef.current = window.setTimeout(() => {
      setShotMissReaction(null);
      shotMissTimerRef.current = null;
    }, 4200);
  };

  const triggerDribbleWin = (playerId: string) => {
    if (isReactionLocked()) return;
    clearNonGoalReactions();
    reactionLockUntilRef.current = Date.now() + REACTION_LINGER_MS;
    onSelectFeaturedPlayer(playerId);
    setDribbleWinReaction({ playerId, key: ++reactionSeqRef.current });
    dribbleWinTimerRef.current = window.setTimeout(() => {
      setDribbleWinReaction(null);
      dribbleWinTimerRef.current = null;
    }, 4200);
  };

  const triggerTackleWin = (playerId: string) => {
    if (isReactionLocked()) return;
    clearNonGoalReactions();
    reactionLockUntilRef.current = Date.now() + REACTION_LINGER_MS;
    onSelectFeaturedPlayer(playerId);
    setTackleWinReaction({ playerId, key: ++reactionSeqRef.current });
    tackleWinTimerRef.current = window.setTimeout(() => {
      setTackleWinReaction(null);
      tackleWinTimerRef.current = null;
    }, 4200);
  };

  const triggerGoalCelebration = (playerId: string) => {
    clearNonGoalReactions();
    reactionLockUntilRef.current = Date.now() + 4500;
    if (goalCelebrationTimerRef.current !== null) {
      window.clearTimeout(goalCelebrationTimerRef.current);
    }
    if (goalConcededTimerRef.current !== null) {
      window.clearTimeout(goalConcededTimerRef.current);
      goalConcededTimerRef.current = null;
    }
    setGoalConceded(null);
    onSelectFeaturedPlayer(playerId);
    setGoalCelebration({ playerId, key: ++reactionSeqRef.current });
    goalCelebrationTimerRef.current = window.setTimeout(() => {
      setGoalCelebration(null);
      goalCelebrationTimerRef.current = null;
    }, 4500);
  };

  const triggerGoalConceded = () => {
    const gk =
      team.players.find((p) => p.avatarKey === 'avatar_lindqvist_gk') ??
      team.players.find((p) => normalizePosition(p.position) === 'GK');
    if (!gk) return;
    clearNonGoalReactions();
    reactionLockUntilRef.current = Date.now() + 4500;
    if (goalCelebrationTimerRef.current !== null) {
      window.clearTimeout(goalCelebrationTimerRef.current);
      goalCelebrationTimerRef.current = null;
    }
    if (goalConcededTimerRef.current !== null) {
      window.clearTimeout(goalConcededTimerRef.current);
    }
    setGoalCelebration(null);
    onSelectFeaturedPlayer(gk.id);
    setGoalConceded({ playerId: gk.id, key: ++reactionSeqRef.current });
    goalConcededTimerRef.current = window.setTimeout(() => {
      setGoalConceded(null);
      goalConcededTimerRef.current = null;
    }, 4500);
  };

  useEffect(() => {
    if (isTrainingPhase) {
      reactionLockUntilRef.current = 0;
      if (goalCelebrationTimerRef.current !== null) {
        window.clearTimeout(goalCelebrationTimerRef.current);
        goalCelebrationTimerRef.current = null;
      }
      if (goalConcededTimerRef.current !== null) {
        window.clearTimeout(goalConcededTimerRef.current);
        goalConcededTimerRef.current = null;
      }
      if (gkSaveTimerRef.current !== null) {
        window.clearTimeout(gkSaveTimerRef.current);
        gkSaveTimerRef.current = null;
      }
      if (rivalSkipTimerRef.current !== null) {
        window.clearTimeout(rivalSkipTimerRef.current);
        rivalSkipTimerRef.current = null;
      }
      if (shotMissTimerRef.current !== null) {
        window.clearTimeout(shotMissTimerRef.current);
        shotMissTimerRef.current = null;
      }
      if (dribbleWinTimerRef.current !== null) {
        window.clearTimeout(dribbleWinTimerRef.current);
        dribbleWinTimerRef.current = null;
      }
      if (tackleWinTimerRef.current !== null) {
        window.clearTimeout(tackleWinTimerRef.current);
        tackleWinTimerRef.current = null;
      }
      setActiveMatchPlayback(null);
      setMatchStats(null);
      setShowPostMatchDebrief(false);
      setGoalCelebration(null);
      setGoalConceded(null);
      setGkSaveReaction(null);
      setRivalSkipReaction(null);
      setShotMissReaction(null);
      setDribbleWinReaction(null);
      setTackleWinReaction(null);
    }
  }, [isTrainingPhase]);

  useEffect(() => {
    setShowPostMatchDebrief(false);
  }, [latestMatch?.id]);

  const captainTraitProgress = captain ? getPlayerTraitProgress(captain) : [];
  const nextLockedTrait =
    captainTraitProgress.find((t) => !t.unlocked) ?? null;

  const bossPerk = currentScheduledFixture.bossPerk;
  const isBossTrapTriggered = Boolean(prediction.bossPerkTriggeredNote);

  const hasRehab = team.unlockedFacilities.includes('medical_rehab_center');
  const selectedSpotlight =
    availableSpotlights.find((s) => s.campId === selectedCampId) ?? null;
  const selectedEnergyDelta = getCampEnergyDelta(
    activeCamp,
    selectedSpotlight,
    hasRehab
  );
  const projectedEnergy = Math.max(
    0,
    Math.min(100, squadEnergy.avgStamina - selectedEnergyDelta)
  );
  const projectedMood = getUnifiedMoodPill(projectedEnergy, squadEnergy.avgStress, language);

  const oppGrade = getStatLetterGrade(estOppRating);
  const ourGrade = getStatLetterGrade(prediction.teamEffectiveRating);
  const recTactic = currentScheduledFixture.recommendedCounter;
  const recFormation = currentScheduledFixture.recommendedFormation;
  const isFullCounterArmed =
    team.tacticalStyle === recTactic &&
    (!recFormation || team.formation === recFormation);
  const starText = prediction.stars > 0 ? `${prediction.stars}★` : '';
  const rallyPct = getCaptainRallyBoostMultiplier(team.players).boostPct;

  const characterDialogueContext = useMemo(
    () => ({
      week: displayWeek,
      players: team.players,
      hasRunCampThisWeek,
      hasPlayedMatchThisWeek: activeMatchPlayback
        ? false
        : hasPlayedMatchThisWeek,
      isMatchLive: Boolean(activeMatchPlayback || halftimeState),
      lastCampOutcome,
      weeklySpotlights,
      latestMatch: activeMatchPlayback ? null : latestMatch ?? null,
      completedCampsThisWeek,
      ourZones: zonePreview,
      opponentZones: currentScheduledFixture.zoneRatings,
      fixture: currentScheduledFixture,
      seenStorySceneIds,
    }),
    [
      activeMatchPlayback,
      completedCampsThisWeek,
      currentScheduledFixture,
      displayWeek,
      halftimeState,
      hasPlayedMatchThisWeek,
      hasRunCampThisWeek,
      lastCampOutcome,
      latestMatch,
      seenStorySceneIds,
      team.players,
      weeklySpotlights,
      zonePreview,
    ]
  );

  const isTutorialFocusActive = Boolean(
    onboardingStep &&
    onboardingStep !== 'done' &&
    onboardingStep !== 'invite' &&
    onboardingStep !== 'drill_ready' &&
    !activeStoryScene &&
    !activeMatchPlayback
  );
  const spotlightCls = (active: boolean) =>
    !isTutorialFocusActive || active ? '' : 'opacity-45 transition-opacity';
  const btnSpotlightCls = (active: boolean) =>
    isTutorialFocusActive && active
      ? 'relative z-30 ring-2 ring-[#fde68a] animate-tutorial-spotlight'
      : '';
  const isStatTourStep =
    onboardingStep === 'stat_attack' ||
    onboardingStep === 'stat_defense' ||
    onboardingStep === 'stat_technique' ||
    onboardingStep === 'stat_captaincy_1' ||
    onboardingStep === 'stat_captaincy_2';
  const activeStatTourKey: 'atk' | 'def' | 'tec' | 'cap' | null =
    onboardingStep === 'stat_attack'
      ? 'atk'
      : onboardingStep === 'stat_defense'
        ? 'def'
        : onboardingStep === 'stat_technique'
          ? 'tec'
          : onboardingStep === 'stat_captaincy_1' || onboardingStep === 'stat_captaincy_2'
            ? 'cap'
            : null;
  const isEnergyTourStep =
    onboardingStep === 'drill_energy_1' || onboardingStep === 'drill_energy_2';

  const renderAmeliaBubble = (
    targetStep: OnboardingStepId,
    tail: TutorialBubbleTail,
    positionClass: string
  ) => {
    if (
      !isTutorialFocusActive ||
      !onboardingStep ||
      onboardingStep !== targetStep
    ) {
      return null;
    }
    return (
      <AmeliaSpeechBubble
        key={targetStep}
        step={onboardingStep}
        selectedFormation={halftimeState ? halftimeFormation : team.formation}
        avgStamina={squadEnergy.avgStamina}
        opponentName={currentScheduledFixture.opponentName}
        opponentTactic={currentScheduledFixture.favoredTactic}
        opponentFormation={currentScheduledFixture.opponentFormation}
        onNext={(next) => onAdvanceOnboarding?.(next)}
        onSkip={() => onFinishOnboarding?.()}
        tail={tail}
        className={`hidden lg:block absolute z-50 ${positionClass}`}
      />
    );
  };

  const renderStatPillarGrid = (
    showEnemyComparison: boolean,
    gridClassName: string
  ) => (
    <div className={gridClassName}>
      {statPillars.map((pillar) => {
        const gradeInfo = getStatLetterGrade(pillar.value);
        const gradeProg = getStatGradeProgress(pillar.value);
        const chevron = chevrons[pillar.key];
        const feedback = pillarFeedback[pillar.key];
        const isSlumpDrop = Boolean(feedback?.isSlump);
        const isStatDrop = Boolean(
          feedback && !isSlumpDrop && (feedback.isDrop || feedback.delta < 0 || feedback.gradeDownTo)
        );
        const isAnyDrop = isSlumpDrop || isStatDrop;
        const isRevealed = revealedStatKey === pillar.key;
        const { displayValue, displayCap } = getPillarDisplayPoints(
          pillar.value
        );

        const isGainPop = Boolean(
          feedback && !isAnyDrop && (feedback.delta > 0 || feedback.gradeUpTo)
        );
        const isPreviewPop = Boolean(
          chevron && previewAnimKey > 0 && !isGainPop && !isAnyDrop
        );
        const isHighlightedTourPillar =
          isTutorialFocusActive && activeStatTourKey === pillar.key;
        const statTourDimClass =
          isTutorialFocusActive && isStatTourStep && !isHighlightedTourPillar
            ? 'opacity-40'
            : '';
        const edgeTextClass =
          pillar.edgeTone === 'adv'
            ? 'text-[#15803d]'
            : pillar.edgeTone === 'dis'
              ? 'text-[#dc2626]'
              : 'text-[#475569]';
        const showOpp = Boolean(showEnemyComparison && pillar.oppGrade);

        return (
          <div
            key={pillar.key}
            tabIndex={0}
            aria-label={
              showOpp && pillar.oppShortLabel
                ? `${pillar.label}: Rank ${gradeInfo.grade} ${pillar.oppShortLabel} ${pillar.oppGrade!.grade}`
                : `${pillar.label}: Rank ${gradeInfo.grade}`
            }
            onMouseEnter={() => {
              if (!isHighlightedTourPillar) {
                scheduleRevealStat(pillar.key);
              }
            }}
            onMouseLeave={clearRevealStat}
            onFocus={(e) => {
              if (e.target === e.currentTarget && !isHighlightedTourPillar) {
                setRevealedStatKey(pillar.key);
              }
            }}
            onBlur={clearRevealStat}
            className={`relative overflow-visible rounded-md border px-2.5 py-2 flex flex-col justify-between gap-1 transition-colors duration-150 cursor-help focus:outline-none focus:ring-2 focus:ring-[#fde68a] ${btnSpotlightCls(isHighlightedTourPillar)} ${statTourDimClass} ${isSlumpDrop
              ? 'bg-[#fee2e2] border-[#dc2626] text-[#991b1b] animate-stat-slump-shake'
              : isStatDrop
                ? 'bg-[#fee2e2] border-[#dc2626] text-[#991b1b] animate-stat-drop-pop'
                : isGainPop
                  ? `bg-[#bbf7d0] ${feedback?.gradeUpTo ? 'border-[#15803d]' : 'border-[#161e29]/40'} text-[#161e29] animate-stat-gain-pop`
                  : chevron
                    ? `${previewSpotlight ? 'bg-[#fef3c7] border-[#d97706]/70' : 'bg-[#dcfce7] border-[#15803d]/60'} text-[#161e29] ${isPreviewPop ? 'animate-stat-preview-pop' : ''}`
                    : `${showEnemyComparison ? 'bg-white/65 hover:bg-white border-[#161e29]/15' : 'bg-[#f5f0e6] hover:bg-white border-[#161e29]/25'} text-[#161e29]`
              }`}
          >
            {isAnyDrop ? (
              feedback?.gradeDownTo ? (
                <span
                  key={`grade-down-${feedback.animKey}`}
                  className="font-mono pointer-events-none absolute -top-3 right-2 z-20 px-2 py-0.5 rounded-sm bg-[#dc2626] border-2 border-[#161e29] text-white text-[10px] font-black shadow-[2px_2px_0_#0c120f] animate-stat-delta-float"
                >
                  {feedback.gradeDownFrom} ➔ {feedback.gradeDownTo}
                </span>
              ) : (
                <span
                  key={`drop-${feedback!.animKey}`}
                  className="font-mono pointer-events-none absolute -top-3 right-2 z-20 px-2 py-0.5 rounded-sm bg-[#dc2626] border-2 border-[#161e29] text-white text-[11px] font-black shadow-[2px_2px_0_#0c120f] animate-stat-delta-float"
                >
                  ▼ {(feedback?.displayDelta ?? 0) < 0 ? `-${Math.abs(feedback!.displayDelta!)}` : `${feedback!.delta}`}
                </span>
              )
            ) : feedback?.gradeUpTo ? (
              <span
                key={`grade-${feedback.animKey}`}
                className="font-mono pointer-events-none absolute -top-3 right-2 z-20 px-2 py-0.5 rounded-sm bg-[#15803d] border-2 border-[#161e29] text-white text-[10px] font-black shadow-[2px_2px_0_#0c120f] animate-grade-fanfare"
              >
                {feedback.gradeUpFrom} ➔ {feedback.gradeUpTo}!
              </span>
            ) : feedback && feedback.delta > 0 ? (
              <span
                key={`delta-${feedback.animKey}`}
                className="font-mono pointer-events-none absolute -top-3 right-2 z-20 px-2 py-0.5 rounded-sm bg-[#15803d] border-2 border-[#161e29] text-white text-[11px] font-black shadow-[2px_2px_0_#0c120f] animate-stat-delta-float"
              >
                ▲{(feedback.displayDelta ?? 0) > 0 ? ` +${feedback.displayDelta}` : ''}
              </span>
            ) : null}

            {isRevealed && !isHighlightedTourPillar && (
              <div
                role="tooltip"
                className={`pointer-events-none absolute top-full mt-2 z-40 rounded border-2 border-[#0c120f] bg-[#1e1b18] text-[#f4efe6] p-2.5 shadow-[4px_4px_0_#14110f] space-y-1.5 ${pillar.key === 'cap'
                  ? 'right-0 w-60'
                  : 'left-1/2 -translate-x-1/2 w-48'
                  }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#d8cfc4]">
                    {pillar.label}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-[#fde68a]">
                    {displayValue}/{displayCap}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="flex-1 h-1.5 rounded-sm bg-[#14110f] border border-[#524942] overflow-hidden">
                    <div
                      className="h-full bg-[#4ade80]"
                      style={{ width: `${gradeProg.progressPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] font-bold tabular-nums text-[#86efac] shrink-0">
                    {gradeProg.shortLabel}
                  </span>
                </div>
                {showOpp && pillar.oppStatName && (
                  <p className="font-mono text-[10px] font-semibold text-[#e2e8f0] leading-snug">
                    {tr(
                      language,
                      `Our ${pillar.label} (${gradeInfo.grade}) vs ${currentScheduledFixture.opponentName} ${pillar.oppStatName} (${pillar.oppGrade!.grade})`,
                      `Nuestro ${pillar.label} (${gradeInfo.grade}) vs ${pillar.oppStatName} rival (${pillar.oppGrade!.grade})`,
                      `自軍${pillar.label} (${gradeInfo.grade}) 対 相手${pillar.oppStatName} (${pillar.oppGrade!.grade})`
                    )}{' '}
                    {pillar.edgeArrow}
                  </p>
                )}
                {pillar.key === 'tec' && (
                  <p className="font-mono text-[10px] text-[#bae6fd] font-semibold leading-snug">
                    {tr(
                      language,
                      'Midfield passing & pace. Feeds chances to Attack and steadies Defense.',
                      'Pase y ritmo en el medio. Nutre al Ataque y ordena la Defensa.',
                      '中盤のパスと機動力。攻撃の好機を作り守備も支えます。'
                    )}
                  </p>
                )}
                {pillar.key === 'cap' && (() => {
                  const capStats = captain?.captainStats ?? {
                    confidence: 20,
                    passion: 20,
                    charisma: 20,
                  };
                  return (
                    <div className="space-y-1.5 pt-1 border-t border-[#524942]/70">
                      <div className="grid grid-cols-3 gap-1 font-mono text-[10px]">
                        <div className="rounded-sm bg-[#2b2724] border border-[#524942] px-1.5 py-1 text-center">
                          <div className="text-[9px] text-[#b5aba0] truncate">
                            {tr(language, 'Confidence', 'Confianza', '自信')}
                          </div>
                          <div className="font-black text-[#fde68a] tabular-nums">
                            {Math.round(capStats.confidence)}
                          </div>
                        </div>
                        <div className="rounded-sm bg-[#2b2724] border border-[#524942] px-1.5 py-1 text-center">
                          <div className="text-[9px] text-[#b5aba0] truncate">
                            {tr(language, 'Passion', 'Pasión', '情熱')}
                          </div>
                          <div className="font-black text-[#fca5a5] tabular-nums">
                            {Math.round(capStats.passion)}
                          </div>
                        </div>
                        <div className="rounded-sm bg-[#2b2724] border border-[#524942] px-1.5 py-1 text-center">
                          <div className="text-[9px] text-[#b5aba0] truncate">
                            {tr(language, 'Charisma', 'Carisma', 'カリスマ')}
                          </div>
                          <div className="font-black text-[#93c5fd] tabular-nums">
                            {Math.round(capStats.charisma)}
                          </div>
                        </div>
                      </div>
                      <p className="font-mono text-[10px] text-[#fde68a] font-semibold leading-snug">
                        {nextLockedTrait
                          ? `NEXT: ${nextLockedTrait.trait.name} (${nextLockedTrait.progressText})`
                          : 'ALL TRAITS UNLOCKED'}
                      </p>
                    </div>
                  );
                })()}
              </div>
            )}

            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-semibold text-[#475569] truncate">
                {pillar.label}
              </span>
              {chevron ? (
                <span
                  className={`text-xs font-extrabold tracking-tight shrink-0 leading-none ${previewSpotlight
                    ? 'text-[#b45309]'
                    : 'text-[#15803d]'
                    } ${isPreviewPop ? 'animate-stat-chevron-bounce' : ''}`}
                >
                  {chevron}
                </span>
              ) : showOpp && pillar.oppShortLabel && pillar.edgeArrow ? (
                <span
                  className={`text-xs font-bold shrink-0 leading-none tabular-nums ${edgeTextClass}`}
                >
                  {pillar.oppShortLabel} {pillar.edgeArrow}
                </span>
              ) : pillar.key === 'cap' ? (
                <span className="text-xs font-medium text-[#64748b] shrink-0 leading-none">
                  {tr(language, 'Aura', 'Aura', '補正')}
                </span>
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-baseline gap-1 min-w-0">
                <span
                  className={`font-mono text-xs font-black tabular-nums leading-tight ${isAnyDrop
                    ? 'text-[#dc2626]'
                    : chevron
                      ? previewSpotlight
                        ? 'text-[#b45309]'
                        : 'text-[#15803d]'
                      : 'text-[#161e29]'
                    }`}
                >
                  {displayValue}/{displayCap}
                </span>
                {isTrainingPhase &&
                  !feedback &&
                  projectedCampPreview &&
                  projectedCampPreview[pillar.key].displayDelta > 0 &&
                  (() => {
                    const proj = projectedCampPreview[pillar.key];
                    return proj.isRankUp ? (
                      <span className="font-mono text-[10px] font-black px-1 py-0.5 rounded-sm bg-[#15803d] text-white leading-none shrink-0 tabular-nums">
                        +{proj.displayDelta} → {proj.nextGrade}!
                      </span>
                    ) : (
                      <span
                        className={`font-mono text-[10px] font-black leading-none shrink-0 tabular-nums ${previewSpotlight ? 'text-[#b45309]' : 'text-[#15803d]'
                          }`}
                      >
                        +{proj.displayDelta}
                      </span>
                    );
                  })()}
              </div>

              {showOpp ? (
                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className={`font-mono w-7 h-7 rounded-sm border-2 flex items-center justify-center text-xs font-black ${gradeInfo.badgeClass}`}
                  >
                    {gradeInfo.grade}
                  </span>
                  <span className="font-mono text-[9px] font-black text-[#64748b] uppercase">
                    v
                  </span>
                  <span
                    className={`font-mono w-6 h-6 rounded-sm border flex items-center justify-center text-[11px] font-black opacity-90 ${pillar.oppGrade!.badgeClass}`}
                  >
                    {pillar.oppGrade!.grade}
                  </span>
                </div>
              ) : (
                <span
                  className={`font-mono w-7 h-7 rounded-sm border-2 flex items-center justify-center text-xs font-black shrink-0 ${gradeInfo.badgeClass}`}
                >
                  {gradeInfo.grade}
                </span>
              )}
            </div>
            {showEnemyComparison &&
              isHighlightedTourPillar &&
              onboardingStep &&
              renderAmeliaBubble(
                onboardingStep,
                pillar.key === 'atk'
                  ? 'top-left'
                  : pillar.key === 'cap'
                    ? 'top-right'
                    : 'top-center',
                pillar.key === 'atk'
                  ? 'top-full left-0 mt-2.5 w-[330px]'
                  : pillar.key === 'cap'
                    ? 'top-full right-0 mt-2.5 w-[340px]'
                    : 'top-full left-1/2 -translate-x-1/2 mt-2.5 w-[340px]'
              )}
          </div>
        );
      })}
    </div>
  );

  if (isPhonePortrait && !activeMatchPlayback && !halftimeState) {
    const portraitCampItems: Array<{
      id: SquadCampId;
      shortLabel: string;
      imgSrc?: string;
      isRest?: boolean;
      iconToneClass: string;
    }> = [
        {
          id: 'camp_attack',
          shortLabel: tr(language, 'Attack', 'Ataque', '攻撃'),
          imgSrc: drillAttackImg,
          iconToneClass: 'text-[#e11d48]',
        },
        {
          id: 'camp_possession_gk',
          shortLabel: tr(language, 'Passing', 'Pase', 'パス'),
          imgSrc: drillPlaymakingImg,
          iconToneClass: 'text-[#0284c7]',
        },
        {
          id: 'camp_defense',
          shortLabel: tr(language, 'Defense', 'Defensa', '守備'),
          imgSrc: drillDefenseImg,
          iconToneClass: 'text-[#0d9488]',
        },
        {
          id: 'camp_scrimmage',
          shortLabel: tr(language, 'Practice', 'Práctica', '実践'),
          imgSrc: drillPracticeImg,
          iconToneClass: 'text-[#b45309]',
        },
        {
          id: 'camp_recovery',
          shortLabel: tr(language, 'Rest', 'Descanso', '休養'),
          isRest: true,
          iconToneClass: 'text-[#15803d]',
        },
      ];
    const selectedPortraitItem =
      portraitCampItems.find((item) => item.id === selectedCampId) ?? portraitCampItems[0]!;

    const gapCandidatesPortrait = statPillars
      .filter(
        (p): p is typeof p & { oppVal: number } =>
          (p.key === 'atk' || p.key === 'def' || p.key === 'tec') &&
          p.oppVal !== null &&
          p.edgeTone === 'dis'
      )
      .sort((a, b) => a.value - a.oppVal - (b.value - b.oppVal));
    const campByKeyPortrait: Record<'atk' | 'def' | 'tec', SquadCampId> = {
      atk: 'camp_attack',
      def: 'camp_defense',
      tec: 'camp_possession_gk',
    };
    const portraitBestCampId: SquadCampId =
      squadEnergy.avgStamina < 58
        ? 'camp_recovery'
        : gapCandidatesPortrait.length > 0
          ? campByKeyPortrait[gapCandidatesPortrait[0]!.key as 'atk' | 'def' | 'tec']
          : availableSpotlights.length > 0
            ? availableSpotlights[0]!.campId
            : 'camp_scrimmage';

    const selectedCampObj =
      SQUAD_CAMP_OPTIONS.find((c) => c.id === selectedCampId) ?? activeCamp;
    const selectedPortraitSpotlight = availableSpotlights.find(
      (s) => s.campId === selectedCampId
    );
    const portraitRunLabel = (() => {
      if (isPendingStoryTransition) {
        return tr(
          language,
          'Training Complete · Next Scene...',
          'Práctica completa · Siguiente escena...',
          '練習完了 · 次のシーンへ...'
        );
      }
      const slotIdx = trainingSlotsUsed;
      const enSlots = ['Mon–Tue', 'Wed–Thu', 'Fri–Sat'];
      const esSlots = ['Lun–Mar', 'Mié–Jue', 'Vie–Sáb'];
      const jaSlots = ['月・火', '水・木', '金・土'];
      const slotLabel =
        language === 'ja'
          ? jaSlots[slotIdx] ?? `枠 ${slotIdx + 1}`
          : language === 'es'
            ? esSlots[slotIdx] ?? `Turno ${slotIdx + 1}`
            : enSlots[slotIdx] ?? WEEKLY_SLOT_LABELS[slotIdx] ?? `Slot ${slotIdx + 1}`;
      const isFinalSlot = slotIdx + 1 >= WEEKLY_TRAINING_SLOTS;
      const actionWord =
        activeCamp.id === 'camp_recovery'
          ? tr(language, 'Rest & Recover', 'Descansar', '休養する')
          : language === 'ja'
            ? `${SHORT_CAMP_TITLES_JA[activeCamp.id]}を実施`
            : language === 'es'
              ? `Entrenar ${SHORT_CAMP_TITLES_ES[activeCamp.id]}`
              : `Run ${SHORT_CAMP_TITLES[activeCamp.id]}`;
      const costText =
        onboardingStep && onboardingStep !== 'done'
          ? tr(language, 'Free', 'Gratis', '無料')
          : `¥${activeCamp.monetaryCost.toLocaleString()}`;
      return `${actionWord} · ${slotLabel}${isFinalSlot ? ' → Match' : ''} · ${costText}`;
    })();

    const bestMatchStance: TacticalStyle =
      currentScheduledFixture.recommendedCounter === 'Attacking' &&
        squadEnergy.avgStamina < 58
        ? 'Balanced'
        : currentScheduledFixture.recommendedCounter;
    const bestMatchFormation: FormationType =
      currentScheduledFixture.recommendedFormation ??
      FORMATIONS.reduce(
        (best, f) =>
          getFormationMatchupMultiplier(f.id, currentScheduledFixture.opponentFormation)
            .multiplier >
            getFormationMatchupMultiplier(best.id, currentScheduledFixture.opponentFormation)
              .multiplier
            ? f
            : best,
        FORMATIONS[0]!
      ).id;
    const isBestMatchSet =
      team.tacticalStyle === bestMatchStance && team.formation === bestMatchFormation;

    return (
      <div className="relative w-full h-full flex-1 min-h-0 overflow-hidden bg-[#14110f]">
        {/* Full-Bleed Edge-to-Edge Uma Musume Character Stage */}
        <div className="absolute inset-0">
          <CharacterStage
            players={team.players}
            featuredPlayerId={featuredPlayerId}
            onSelectFeaturedPlayer={onSelectFeaturedPlayer}
            storyOverride={activeStoryScene ? storyPlayback.activeStageFocus : null}
            pauseLiveVideo={false}
            hideCharacter={isTutorialFocusActive}
            suppressDialogueBlip={Boolean(
              onboardingStep &&
              onboardingStep !== 'done' &&
              onboardingStep !== 'drill_ready' &&
              !activeStoryScene
            )}
            trainingReaction={trainingReaction}
            goalCelebration={goalCelebration}
            goalConceded={goalConceded}
            gkSaveReaction={gkSaveReaction}
            rivalSkipReaction={rivalSkipReaction}
            shotMissReaction={shotMissReaction}
            dribbleWinReaction={dribbleWinReaction}
            tackleWinReaction={tackleWinReaction}
            dialogueContext={characterDialogueContext}
            portraitFrameless
            hideBuiltInDialogueCard={Boolean(
              activeStoryScene || isMatchdayPhase || isTutorialFocusActive
            )}
            dialogueBottomClass={isTrainingPhase ? 'bottom-[216px]' : 'bottom-[138px]'}
          />
        </div>

        {/* Mobile Onboarding Tutorial (VN Invite + Full-Bleed Amelia + Smart Floating Card) */}
        {onboardingStep && onboardingStep !== 'done' && !activeStoryScene && (
          <AmeliaTutorialGuide
            variant="mobile-stage"
            step={onboardingStep}
            selectedFormation={team.formation}
            selectedTactic={team.tacticalStyle}
            avgStamina={squadEnergy.avgStamina}
            opponentName={currentScheduledFixture.opponentName}
            opponentTactic={currentScheduledFixture.favoredTactic}
            opponentFormation={currentScheduledFixture.opponentFormation}
            focusActive={isTutorialFocusActive}
            onStart={() => onStartOnboarding?.()}
            onNext={(next) => onAdvanceOnboarding?.(next)}
            onSkip={() => onFinishOnboarding?.()}
          />
        )}

        {/* Active Story Scene: Full-Bleed Uma-Style Portrait VN Overlay */}
        {activeStoryScene && (
          <div className="absolute inset-0 z-30">
            <StoryConversationCanvas
              variant="mobile-vn"
              scene={activeStoryScene}
              history={storyPlayback.history}
              currentBeatIdx={storyPlayback.currentBeatIdx}
              isTerminalBeat={storyPlayback.isTerminalBeat}
              pendingOutcome={storyPlayback.pendingOutcome}
              teamName={team.name}
              onAdvance={storyPlayback.handleAdvance}
              onSelectChoice={storyPlayback.handleSelectChoice}
              onSkip={storyPlayback.handleSkip}
            />
          </div>
        )}

        {/* Top Floating Matchup & Stat Chip (Training & Matchday) */}
        {!activeStoryScene && (isTrainingPhase || isMatchdayPhase) && (
          <div
            className={`absolute top-2 inset-x-2.5 ${
              isTutorialFocusActive &&
              (onboardingStep === 'scout_preview' || isStatTourStep)
                ? 'z-40'
                : 'z-20'
            } ${spotlightCls(
              onboardingStep === 'scout_preview' ||
                onboardingStep === 'drill_pick' ||
                isStatTourStep
            )}`}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={() => setShowPortraitScoutSheet(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setShowPortraitScoutSheet(true);
                }
              }}
              aria-label="Open Opponent Scouting & Team Stats"
              className={`w-full rounded-xl bg-[#161e29]/82 backdrop-blur-md border border-[#fde68a]/40 px-2.5 py-1.5 shadow-[0_4px_14px_rgba(0,0,0,0.45)] space-y-1 cursor-pointer ${btnSpotlightCls(onboardingStep === 'scout_preview')}`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1 min-w-0">
                  <span
                    className={`font-mono w-5 h-5 rounded-sm border flex items-center justify-center text-[10px] font-black shrink-0 ${ourGrade.badgeClass}`}
                  >
                    {ourGrade.grade}
                  </span>
                  <span className="font-mono text-[9px] font-black text-[#fda4af] uppercase shrink-0">
                    vs
                  </span>
                  <span
                    className={`font-mono w-5 h-5 rounded-sm border flex items-center justify-center text-[10px] font-black shrink-0 ${oppGrade.badgeClass}`}
                  >
                    {oppGrade.grade}
                  </span>
                  <span className="font-display text-xs font-black text-[#f4efe6] truncate">
                    {currentScheduledFixture.opponentName}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {isStoryMode && !isFullCounterArmed && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSetTactics({
                          tacticalStyle: recTactic,
                          formation: recFormation ?? team.formation,
                        });
                      }}
                      className="font-mono px-1.5 py-0.5 rounded bg-[#fde68a] text-[#161e29] border border-[#0c120f] text-[9px] font-black uppercase cursor-pointer"
                    >
                      Auto
                    </button>
                  )}
                  <span
                    className={`font-mono px-1.5 py-0.5 rounded border text-[10px] font-black tabular-nums ${prediction.winPct >= 62
                        ? 'bg-[#142e20]/90 border-[#22c55e]/60 text-[#86efac]'
                        : prediction.winPct >= 42
                          ? 'bg-[#3b2f13]/90 border-[#f59e0b]/60 text-[#fde68a]'
                          : 'bg-[#4c0519]/90 border-[#fb7185]/60 text-[#fecdd3]'
                      }`}
                  >
                    {prediction.winPct}%
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#d8cfc4]" />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1 font-mono text-[9px] font-bold">
                {statPillars.map((p) => {
                  const gradeInfo = getStatLetterGrade(p.value);
                  const arrowColor =
                    p.edgeTone === 'adv'
                      ? 'text-[#4ade80]'
                      : p.edgeTone === 'dis'
                        ? 'text-[#fb7185]'
                        : 'text-[#d8cfc4]';
                  const isHighlightedStat =
                    isTutorialFocusActive && activeStatTourKey === p.key;
                  const isDimmedStat =
                    isTutorialFocusActive && isStatTourStep && !isHighlightedStat;
                  return (
                    <div
                      key={p.key}
                      className={`flex items-center justify-between px-1.5 py-0.5 rounded bg-[#0c120f]/60 border text-[#f4efe6] transition-opacity ${
                        isHighlightedStat
                          ? 'border-[#fde68a] ring-2 ring-[#fde68a] animate-tutorial-spotlight bg-[#2b2416]'
                          : 'border-[#524942]/60'
                      } ${isDimmedStat ? 'opacity-35' : ''}`}
                    >
                      <span className="text-[#b5aba0] uppercase">
                        {p.key.toUpperCase()}
                      </span>
                      <span className="flex items-center gap-0.5 tabular-nums">
                        <span>{gradeInfo.grade}</span>
                        {p.edgeArrow && <span className={arrowColor}>{p.edgeArrow}</span>}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Right-Edge Floating Club Shortcut (Training Phase) */}
        {!activeStoryScene && isTrainingPhase && (
          <div className="absolute right-2.5 top-[88px] z-20 flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenClubDrawer}
              title={tr(language, 'Club Facilities', 'Instalaciones del club', 'クラブ施設')}
              className="relative w-10 h-10 rounded-full bg-[#161e29]/82 backdrop-blur-md border border-[#fde68a]/45 text-[#fde68a] shadow-[0_3px_10px_rgba(0,0,0,0.45)] flex items-center justify-center cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              {hasAffordableFacility && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#4ade80] border border-[#0c120f] animate-pulse"
                />
              )}
            </button>
          </div>
        )}

        {/* Bottom Floating Training Dock (Training Phase) */}
        {!activeStoryScene && isTrainingPhase && (
          <div
            className={`absolute bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#14110f]/95 via-[#14110f]/75 to-transparent pt-6 px-2.5 pb-3 safe-p-bottom space-y-2 ${spotlightCls(
              onboardingStep === 'drill_pick' || isEnergyTourStep
            )}`}
          >
            {/* Row 1: 5 Crisp Icon Training Buttons with Full Labels */}
            <div className="grid grid-cols-5 gap-1 items-end">
              {portraitCampItems.map((item) => {
                const camp = SQUAD_CAMP_OPTIONS.find((c) => c.id === item.id);
                if (!camp) return null;
                const isSelected = selectedCampId === camp.id;
                const spotlight = availableSpotlights.find((s) => s.campId === camp.id);
                const isBestPick = isStoryMode && portraitBestCampId === camp.id;
                const failChance = item.isRest
                  ? 0
                  : Math.round(
                    calculateCampFailureChance(
                      team.players,
                      camp,
                      team.unlockedFacilities,
                      spotlight,
                      difficulty
                    ) * 100
                  );

                const renderCampIcon = () => {
                  const iconClass = `w-5 h-5 ${isSelected ? 'text-[#161e29]' : item.iconToneClass}`;
                  switch (item.id) {
                    case 'camp_attack':
                      return <Swords className={iconClass} />;
                    case 'camp_possession_gk':
                      return <Compass className={iconClass} />;
                    case 'camp_defense':
                      return <Shield className={iconClass} />;
                    case 'camp_scrimmage':
                      return <Target className={iconClass} />;
                    default:
                      return <Zap className={iconClass} />;
                  }
                };

                const isTutorialHighlightedDrill =
                  isTutorialFocusActive &&
                  ((onboardingStep === 'drill_pick' && !item.isRest) ||
                    (isEnergyTourStep && Boolean(item.isRest)));
                const isTutorialDimmedDrill =
                  isTutorialFocusActive &&
                  (onboardingStep === 'drill_pick' || isEnergyTourStep) &&
                  !isTutorialHighlightedDrill;

                return (
                  <button
                    key={camp.id}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isPendingStoryTransition}
                    onClick={() => {
                      if (!isPendingStoryTransition) onSelectCamp(camp.id);
                    }}
                    className={`relative flex flex-col items-center gap-1 transition-transform duration-150 ease-out cursor-pointer focus:outline-none ${isSelected ? '-translate-y-1' : 'opacity-90 active:scale-95'
                      } ${isTutorialDimmedDrill ? 'opacity-35' : ''}`}
                  >
                    {/* Floating Top Corner Tag */}
                    {isBestPick ? (
                      <span className="absolute -top-2 z-20 px-1.5 py-0.5 rounded-full bg-[#15803d] text-white text-[9px] font-bold shadow-sm">
                        ★ {tr(language, 'Best', 'Mejor', '最適')}
                      </span>
                    ) : spotlight ? (
                      <span className="absolute -top-2 z-20 px-1.5 py-0.5 rounded-full bg-[#0e7490] text-white text-[9px] font-bold shadow-sm">
                        ★ {tr(language, 'Bonus', 'Bonus', '特典')}
                      </span>
                    ) : failChance >= 15 ? (
                      <span className="absolute -top-2 z-20 px-1.5 py-0.5 rounded-full bg-[#be123c] text-white text-[9px] font-bold tabular-nums shadow-sm">
                        {failChance}%
                      </span>
                    ) : null}

                    {/* Circular Crisp Icon Disc (glows on special Bonus / Best addons) */}
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center border transition-[background-color,border-color,box-shadow] duration-150 ease-out ${
                        isTutorialHighlightedDrill
                          ? 'ring-2 ring-[#fde68a] animate-tutorial-spotlight '
                          : ''
                      }${
                        spotlight
                          ? isSelected
                            ? 'bg-[#fde68a] border-[#22d3ee] ring-2 ring-[#22d3ee]/85 shadow-[0_0_18px_rgba(34,211,238,0.75),0_4px_12px_rgba(0,0,0,0.45)]'
                            : 'bg-[#fef3c7] border-[#22d3ee] ring-2 ring-[#22d3ee]/70 shadow-[0_0_16px_rgba(34,211,238,0.6),0_4px_12px_rgba(0,0,0,0.45)]'
                          : isBestPick
                            ? isSelected
                              ? 'bg-[#fde68a] border-[#4ade80] ring-2 ring-[#4ade80]/85 shadow-[0_0_18px_rgba(74,222,128,0.7),0_4px_12px_rgba(0,0,0,0.45)]'
                              : 'bg-[#ecfdf5] border-[#22c55e] ring-2 ring-[#4ade80]/65 shadow-[0_0_14px_rgba(74,222,128,0.55),0_4px_12px_rgba(0,0,0,0.45)]'
                            : isSelected
                              ? 'bg-[#fde68a] border-[#161e29] ring-2 ring-[#fde68a]/60 shadow-[0_4px_12px_rgba(0,0,0,0.45)]'
                              : item.isRest
                                ? 'bg-[#dcfce7] border-[#15803d] shadow-[0_4px_12px_rgba(0,0,0,0.45)]'
                                : 'bg-[#f5f0e6] border-[#161e29]/40 shadow-[0_4px_12px_rgba(0,0,0,0.45)]'
                      }`}
                    >
                      {renderCampIcon()}
                    </div>

                    {/* Full Readable Label */}
                    <span
                      className={`text-[11px] leading-none font-bold truncate max-w-full ${isSelected
                          ? 'text-[#fde68a]'
                          : 'text-[#f4efe6]'
                        }`}
                    >
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Row 2: Selected Drill Preview Card (with Large Chibi Art) + Primary Run CTA */}
            <div className="space-y-1.5">
              <div className="rounded-xl bg-[#181512]/90 backdrop-blur-md border border-[#524942]/80 px-3 py-1.5 flex items-center gap-2.5">
                {selectedPortraitItem.imgSrc ? (
                  <img
                    src={selectedPortraitItem.imgSrc}
                    alt=""
                    aria-hidden="true"
                    className="w-14 h-14 -my-1 object-contain shrink-0 pointer-events-none select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#dcfce7]/15 border border-[#22c55e]/35 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-[#4ade80]" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#f4efe6] truncate">
                    {selectedCampObj.id === 'camp_recovery'
                      ? tr(language, 'Rest & Recovery', 'Descanso y recuperación', '休養＆リカバリー')
                      : localizeCamp(selectedCampObj, language).title}
                  </div>
                  <div className="text-[11px] text-[#ded6cc] truncate">
                    {(() => {
                      const primaryStatLabel: Record<SquadCampId, string> = {
                        camp_attack: tr(language, 'Attack', 'Ataque', '攻撃'),
                        camp_possession_gk: tr(language, 'Passing', 'Pase', 'パス'),
                        camp_defense: tr(language, 'Defense', 'Defensa', '守備'),
                        camp_scrimmage: tr(language, 'Captain', 'Capitanía', '主将力'),
                        camp_recovery: tr(language, 'Stamina', 'Energía', 'スタミナ'),
                      };
                      if (selectedCampObj.id === 'camp_recovery') {
                        return tr(
                          language,
                          '+Stamina · -Stress',
                          '+Energía · -Estrés',
                          '+スタミナ · -ストレス'
                        );
                      }
                      const statName = primaryStatLabel[selectedCampObj.id];
                      if (selectedPortraitSpotlight) {
                        const cues: string[] = [];
                        if (
                          selectedPortraitSpotlight.gainMultiplier > 1 ||
                          selectedPortraitSpotlight.bonusPrimaryStat > 0
                        ) {
                          cues.push(
                            `${selectedPortraitSpotlight.gainMultiplier >= 1.25 ? '++' : '+'}${statName}`
                          );
                        } else {
                          cues.push(`+${statName}`);
                        }
                        if (selectedPortraitSpotlight.bonusFunds > 0) {
                          cues.push(tr(language, '+Money', '+Dinero', '+資金'));
                        }
                        if (
                          selectedCampObj.id !== 'camp_scrimmage' &&
                          selectedPortraitSpotlight.captainBonus &&
                          Object.values(selectedPortraitSpotlight.captainBonus).some(
                            (v) => (v ?? 0) > 0
                          )
                        ) {
                          cues.push(tr(language, '+Captain', '+Capitanía', '+主将力'));
                        }
                        if (selectedPortraitSpotlight.autoScoutWeek) {
                          cues.push(tr(language, '+Scout', '+Ojeo', '+偵察'));
                        }
                        if (
                          selectedPortraitSpotlight.energyCostMultiplier < 1 ||
                          selectedPortraitSpotlight.extraEnergyCost < 0
                        ) {
                          cues.push(tr(language, '+Stamina', '+Energía', '+スタミナ'));
                        }
                        return `★ ${cues.join(' · ')}`;
                      }
                      const drillCues: Record<SquadCampId, string> = {
                        camp_attack: tr(language, '+Attack · +Finishing', '+Ataque · +Definición', '+攻撃 · +決定力'),
                        camp_possession_gk: tr(language, '+Passing · +Technique', '+Pase · +Técnica', '+パス · +技術'),
                        camp_defense: tr(language, '+Defense · +Physical', '+Defensa · +Físico', '+守備 · +フィジカル'),
                        camp_scrimmage: tr(language, '+Attack · +Defense · +Captain', '+Ataque · +Defensa · +Capitanía', '+攻撃 · +守備 · +主将力'),
                        camp_recovery: tr(language, '+Stamina · -Stress', '+Energía · -Estrés', '+スタミナ · -ストレス'),
                      };
                      return drillCues[selectedCampObj.id] ?? `+${statName}`;
                    })()}
                  </div>
                </div>
                <span
                  className={`text-xs font-bold shrink-0 ${
                    selectedEnergyDelta <= 0
                      ? 'text-[#86efac]'
                      : selectedEnergyDelta >= 16
                        ? 'text-[#fda4af]'
                        : 'text-[#fde68a]'
                  }`}
                >
                  {selectedEnergyDelta <= 0
                    ? Math.abs(selectedEnergyDelta) >= 20
                      ? tr(language, '++Stamina', '++Energía', '++体力')
                      : tr(language, '+Stamina', '+Energía', '+体力')
                    : selectedEnergyDelta >= 16
                      ? tr(language, '--Stamina', '--Energía', '--体力')
                      : tr(language, '-Stamina', '-Energía', '-体力')}
                </span>
              </div>

              <button
                type="button"
                disabled={isPendingStoryTransition}
                onClick={() => {
                  if (!isPendingStoryTransition) onRunWeeklyCamp();
                }}
                className={`font-display w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#fde68a] hover:bg-[#fef3c7] border border-[#0c120f] shadow-[0_3px_0_#0c120f] text-[#161e29] font-extrabold text-sm tracking-tight flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-out active:translate-y-px tabular-nums ${isPendingStoryTransition ? 'opacity-80 cursor-wait' : 'cursor-pointer'
                  }`}
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span className="truncate">{portraitRunLabel}</span>
              </button>
            </div>
          </div>
        )}

        {/* Sunday Matchday Compact Tabbed Floating Dock (keeps character visible) */}
        {!activeStoryScene && isMatchdayPhase && (
          <div className="absolute bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#14110f]/95 via-[#14110f]/82 to-transparent pt-8 px-2.5 pb-3 safe-p-bottom space-y-2">
            {/* Row 1: Compact 3-Tab Switcher (Stance | Shape | Boosts) + Story Auto-Set */}
            <div className="flex items-center gap-1.5">
              <div
                role="tablist"
                aria-label={tr(language, 'Matchday setup', 'Preparación del partido', '試合準備')}
                className="flex-1 grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#181512]/90 backdrop-blur-md border border-[#524942]/80"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={portraitMatchTab === 'stance'}
                  onClick={() => setPortraitMatchTab('stance')}
                  className={`py-1.5 px-1 rounded-lg text-xs font-bold transition-[background-color,color] duration-150 ease-out cursor-pointer truncate ${
                    portraitMatchTab === 'stance'
                      ? 'bg-[#fde68a] text-[#161e29]'
                      : 'text-[#ded6cc]'
                  }`}
                >
                  {tr(language, 'Stance', 'Postura', '戦術')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={portraitMatchTab === 'shape'}
                  onClick={() => setPortraitMatchTab('shape')}
                  className={`py-1.5 px-1 rounded-lg text-xs font-bold transition-[background-color,color] duration-150 ease-out cursor-pointer truncate ${
                    portraitMatchTab === 'shape'
                      ? 'bg-[#fde68a] text-[#161e29]'
                      : 'text-[#ded6cc]'
                  }`}
                >
                  {team.formation}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={portraitMatchTab === 'prep'}
                  onClick={() => setPortraitMatchTab('prep')}
                  className={`py-1.5 px-1 rounded-lg text-xs font-bold transition-[background-color,color] duration-150 ease-out cursor-pointer truncate ${
                    portraitMatchTab === 'prep'
                      ? 'bg-[#fde68a] text-[#161e29]'
                      : activeMatchPrep !== 'none'
                        ? 'text-[#86efac]'
                        : 'text-[#ded6cc]'
                  }`}
                >
                  {activeMatchPrep !== 'none'
                    ? `✓ ${tr(language, 'Boost', 'Bono', '強化')}`
                    : tr(language, 'Boosts', 'Bonos', '強化')}
                </button>
              </div>

              {isStoryMode && (
                <button
                  type="button"
                  onClick={() =>
                    onSetTactics({
                      tacticalStyle: bestMatchStance,
                      formation: bestMatchFormation,
                    })
                  }
                  title={tr(
                    language,
                    `Auto-set ${localizeTactic(bestMatchStance, language)} + ${bestMatchFormation}`,
                    `Auto-ajustar ${localizeTactic(bestMatchStance, language)} + ${bestMatchFormation}`,
                    `おすすめ設定: ${localizeTactic(bestMatchStance, language)} + ${bestMatchFormation}`
                  )}
                  className={`shrink-0 h-[38px] px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 transition-[background-color,color] duration-150 ease-out cursor-pointer ${
                    isBestMatchSet
                      ? 'bg-[#142e20]/90 border-[#22c55e]/60 text-[#86efac]'
                      : 'bg-[#fde68a] border-[#0c120f] text-[#161e29]'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  {isBestMatchSet
                    ? tr(language, 'Ready', 'Listo', '済')
                    : tr(language, 'Auto', 'Auto', '自動')}
                </button>
              )}
            </div>

            {/* Row 2: Active Tab Panel (fixed height so tabs never wobble when switching) */}
            <div className="h-[96px] w-full flex items-stretch">
              {portraitMatchTab === 'stance' && (
                <StanceCounterSelector
                  selectedTactic={team.tacticalStyle}
                  opponentTactic={currentScheduledFixture.favoredTactic}
                  avgStamina={squadEnergy.avgStamina}
                  hasStrengthGym={team.unlockedFacilities.includes('strength_gym')}
                  hasCryoGel={activeMatchPrep === 'cryo_gel'}
                  showClues={isStoryMode}
                  highlightButtons={isTutorialFocusActive && onboardingStep === 'friendly_stance'}
                  onSelectTactic={(tacticalStyle) => onSetTactics({ tacticalStyle })}
                />
              )}

              {portraitMatchTab === 'shape' && (
                <FormationCounterSelector
                  players={activeLineup}
                  selectedFormation={team.formation}
                  opponentFormation={currentScheduledFixture.opponentFormation}
                  recommendedFormation={currentScheduledFixture.recommendedFormation}
                  showClues={isStoryMode}
                  compact
                  highlightButtons={isTutorialFocusActive && onboardingStep === 'friendly_shape'}
                  onSelectFormation={(formation) => onSetTactics({ formation })}
                />
              )}

              {portraitMatchTab === 'prep' && (
                <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-[#1e1b18] border border-[#524942] w-full h-full">
                  {MATCH_PREP_OPTIONS.map((prep) => {
                    const isArmed = activeMatchPrep === prep.id;
                    const armedPrepCost =
                      activeMatchPrep === 'none'
                        ? 0
                        : (MATCH_PREP_OPTIONS.find((p) => p.id === activeMatchPrep)?.cost ?? 0);
                    const disabled = !isArmed && team.funds + armedPrepCost < prep.cost;
                    const meta = PREP_VISUAL_META[prep.id];
                    const prepStep: OnboardingStepId =
                      prep.id === 'video_brief'
                        ? 'friendly_prep_video'
                        : prep.id === 'cryo_gel'
                          ? 'friendly_prep_cryo'
                          : 'friendly_prep_media';
                    const isPrepSpotlight =
                      isTutorialFocusActive && onboardingStep === prepStep;
                    const isPrepDimmed =
                      isTutorialFocusActive &&
                      (onboardingStep === 'friendly_prep_video' ||
                        onboardingStep === 'friendly_prep_cryo' ||
                        onboardingStep === 'friendly_prep_media') &&
                      !isPrepSpotlight;
                    const prepName =
                      language === 'ja'
                        ? PREP_VISUAL_META_JA[prep.id].name
                        : language === 'es'
                          ? PREP_VISUAL_META_ES[prep.id].name
                          : meta.name;
                    const prepEffect =
                      language === 'ja'
                        ? PREP_VISUAL_META_JA[prep.id].effect
                        : language === 'es'
                          ? PREP_VISUAL_META_ES[prep.id].effect
                          : meta.effect;
                    return (
                      <button
                        key={prep.id}
                        type="button"
                        aria-pressed={isArmed}
                        disabled={disabled}
                        onClick={() => onActivateMatchPrep(prep.id)}
                        className={`rounded-lg border px-2 py-2 text-left transition-[background-color,border-color] duration-150 ease-out flex flex-col justify-between h-full ${
                          isPrepSpotlight
                            ? 'relative z-10 ring-2 ring-[#fde68a] animate-tutorial-spotlight '
                            : ''
                        }${isPrepDimmed ? 'opacity-40 ' : ''}${
                          isArmed
                            ? 'bg-[#fde68a] border-[#161e29] text-[#161e29]'
                            : disabled
                              ? 'bg-[#2b2724]/50 border-[#524942]/40 text-[#787067] opacity-55 cursor-not-allowed'
                              : 'bg-[#2b2724] border-[#524942] text-[#f4efe6] cursor-pointer'
                        }`}
                      >
                        <span className="text-xs font-bold truncate w-full leading-tight">
                          {prepName}
                        </span>
                        <span
                          className={`text-[11px] font-medium truncate w-full leading-tight ${
                            isArmed ? 'text-[#78350f]' : 'text-[#fde68a]'
                          }`}
                        >
                          {prepEffect}
                        </span>
                        <span
                          className={`text-[11px] font-bold tabular-nums ${
                            isArmed ? 'text-[#15803d]' : 'text-[#ded6cc]'
                          }`}
                        >
                          {isArmed
                            ? tr(language, '✓ Armed', '✓ Listo', '✓ 準備済')
                            : `¥${prep.cost.toLocaleString()}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Row 3: Primary Kickoff CTA */}
            <button
              type="button"
              onClick={() =>
                onStartHalftimeMatch({
                  participatingPlayerIds: selectedLineupIds,
                  isFriendlyTutorial: isFriendlyPreMatch,
                })
              }
              className={`font-display w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#e11d48] hover:bg-[#be123c] border border-[#0c120f] shadow-[0_3px_0_#0c120f] text-white font-extrabold text-sm tracking-tight flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-out cursor-pointer active:translate-y-px ${btnSpotlightCls(onboardingStep === 'friendly_prep_media')}`}
            >
              <Swords className="w-4 h-4" />
              {isFriendlyPreMatch
                ? tr(language, 'Kickoff Practice Friendly ▶', 'Iniciar amistoso ▶', '練習試合キックオフ ▶')
                : tr(language, `Kickoff Week ${displayWeek} ▶`, `Iniciar Semana ${displayWeek} ▶`, `第${displayWeek}週 キックオフ ▶`)}
            </button>
          </div>
        )}

        {/* Post-Match Floating Footer Bar */}
        {!activeStoryScene && !isTrainingPhase && !isMatchdayPhase && (
          <div className="absolute bottom-0 inset-x-0 z-30 px-3 pb-3 safe-p-bottom space-y-2">
            {latestMatch && (
              <div className="rounded-xl bg-[#161e29]/88 backdrop-blur-md border border-[#fde68a]/40 px-3 py-2 flex items-center justify-between gap-2 font-mono text-xs">
                <span className="font-black text-[#f4efe6] truncate">
                  {team.name} {latestMatch.goalsFor} - {latestMatch.goalsAgainst}{' '}
                  {currentScheduledFixture.opponentName}
                </span>
                <span className="text-[#86efac] font-bold shrink-0">
                  +{latestMatch.pointsEarned} PTS · +¥{latestMatch.rewards.fundsEarned.toLocaleString()}
                </span>
              </div>
            )}
            {!isCampaignOver && (
              <button
                type="button"
                onClick={() => {
                  if (isFriendlyFullTime) {
                    onFinishOnboarding?.();
                  } else {
                    onAdvanceWeek();
                  }
                }}
                className="font-display w-full min-h-[44px] py-2.5 px-4 rounded-full bg-[#fde68a] hover:bg-[#fef3c7] border-2 border-[#0c120f] shadow-[0_3px_0_#0c120f] text-[#161e29] font-black text-sm uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer active:translate-y-0.5"
              >
                <FastForward className="w-4 h-4" />
                {isFriendlyFullTime
                  ? tr(language, 'Start Season ▶', 'Iniciar temporada ▶', 'シーズン開始 ▶')
                  : displayWeek >= seasonLength
                    ? tr(language, 'Finish Season', 'Cerrar temporada', 'シーズン終了')
                    : tr(
                      language,
                      `Next Week (Wk ${displayWeek + 1})`,
                      `Siguiente semana (Sem ${displayWeek + 1})`,
                      `次の週へ (第${displayWeek + 1}週)`
                    )}
              </button>
            )}
          </div>
        )}

        {/* Expandable Scouting & Full Stats Overlay Sheet */}
        {showPortraitScoutSheet && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Opponent Scouting and Squad Stats"
            onClick={() => setShowPortraitScoutSheet(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end p-2.5"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[80dvh] overflow-y-auto rounded-2xl bg-[#f5f0e6] text-[#161e29] border-2 border-[#0c120f] shadow-[0_8px_28px_rgba(0,0,0,0.65)] p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#94a3b8] pb-2">
                <div className="min-w-0">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#475569]">
                    {currentScheduledFixture.favoredTactic} · {currentScheduledFixture.opponentFormation}
                  </div>
                  <h3 className="font-display text-base font-black uppercase truncate">
                    vs {currentScheduledFixture.opponentName} ({prediction.winPct}% WIN)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPortraitScoutSheet(false)}
                  aria-label="Close Scouting Sheet"
                  className="p-1.5 rounded-lg bg-[#ebe3d3] border border-[#161e29] text-[#161e29] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {(weeklyCourtCondition !== 'standard_hardwood' || bossPerk) && (
                <div className="space-y-1.5 font-mono text-[10px]">
                  {bossPerk && (
                    <div
                      className={`px-2.5 py-1.5 rounded border ${isBossTrapTriggered
                          ? 'bg-[#ffe4e6] border-[#e11d48] text-[#9f1239]'
                          : 'bg-[#dcfce7] border-[#15803d] text-[#166534]'
                        }`}
                    >
                      <strong>{bossPerk.name}:</strong> {bossPerk.summary}
                    </div>
                  )}
                  {weeklyCourtCondition !== 'standard_hardwood' && (
                    <div className="px-2.5 py-1.5 rounded bg-[#fef3c7] border border-[#d97706] text-[#78350f]">
                      <strong>{courtConditionMeta.name}:</strong> {courtConditionMeta.effectSummary}
                    </div>
                  )}
                </div>
              )}

              {renderStatPillarGrid(true, 'grid grid-cols-2 gap-2')}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={
        isPhonePortrait
          ? activeMatchPlayback
            ? 'h-full overflow-hidden p-1.5 bg-[#1e1b18] flex flex-col'
            : 'h-full overflow-y-auto p-2.5 bg-[#1e1b18] flex flex-col gap-2.5'
          : 'space-y-2.5 lg:flex-1 lg:min-h-0 flex flex-col'
      }
    >
      {!isCampaignOver && !activeStoryScene && displayWeek === 8 && leaguePoints < 18 && (
        <CoachTipBanner
          hintId="hint_week8_cutoff"
          title="Week 9 League Cutoff"
          body={`Need 18+ PTS next week (${leaguePoints} now).`}
          tone="amber"
          guideSection="season"
        />
      )}

      {/* MAIN WORKSPACE: Viewport-Locked Sprite Window (Left) + Next Match, Letter Stats & Club Stage OR Story Canvas (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 xl:gap-4 items-stretch flex-1 min-h-0">
        {!isPhonePortrait && (
          <div className="lg:col-span-5 relative flex flex-col gap-2 min-h-0">
            {onboardingStep &&
              onboardingStep !== 'done' &&
              !activeStoryScene &&
              !activeMatchPlayback && (
                <AmeliaTutorialGuide
                  step={onboardingStep}
                  selectedFormation={
                    halftimeState ? halftimeFormation : team.formation
                  }
                  selectedTactic={
                    halftimeState ? halftimeTactic : team.tacticalStyle
                  }
                  avgStamina={squadEnergy.avgStamina}
                  opponentName={currentScheduledFixture.opponentName}
                  opponentTactic={currentScheduledFixture.favoredTactic}
                  opponentFormation={currentScheduledFixture.opponentFormation}
                  focusActive={isTutorialFocusActive}
                  onStart={() => onStartOnboarding?.()}
                  onNext={(next) => onAdvanceOnboarding?.(next)}
                  onSkip={() => onFinishOnboarding?.()}
                />
              )}
            <CharacterStage
              players={team.players}
              featuredPlayerId={featuredPlayerId}
              onSelectFeaturedPlayer={onSelectFeaturedPlayer}
              storyOverride={activeStoryScene ? storyPlayback.activeStageFocus : null}
              pauseLiveVideo={Boolean(activeMatchPlayback)}
              hideCharacter={isTutorialFocusActive}
              suppressDialogueBlip={Boolean(
                onboardingStep &&
                onboardingStep !== 'done' &&
                onboardingStep !== 'drill_ready' &&
                !activeStoryScene &&
                !activeMatchPlayback
              )}
              trainingReaction={trainingReaction}
              goalCelebration={goalCelebration}
              goalConceded={goalConceded}
              gkSaveReaction={gkSaveReaction}
              rivalSkipReaction={rivalSkipReaction}
              shotMissReaction={shotMissReaction}
              dribbleWinReaction={dribbleWinReaction}
              tackleWinReaction={tackleWinReaction}
              dialogueContext={characterDialogueContext}
            />
          </div>
        )}

        <div className="lg:col-span-7 flex flex-col gap-2.5 min-h-0">
          {activeStoryScene ? (
            <StoryConversationCanvas
              scene={activeStoryScene}
              history={storyPlayback.history}
              currentBeatIdx={storyPlayback.currentBeatIdx}
              isTerminalBeat={storyPlayback.isTerminalBeat}
              pendingOutcome={storyPlayback.pendingOutcome}
              teamName={team.name}
              onAdvance={storyPlayback.handleAdvance}
              onSelectChoice={storyPlayback.handleSelectChoice}
              onSkip={storyPlayback.handleSkip}
            />
          ) : (
            <>
              {/* 1. UNIFIED MATCHUP & TEAM STATS MODULE */}
              {(isTrainingPhase || isMatchdayPhase) && (
                <div
                  className={`relative rounded-md bg-[#f5f0e6] text-[#161e29] border-[1.5px] border-[#161e29] shadow-[3px_3px_0_#0c120f] px-3.5 py-2.5 space-y-2.5 ${spotlightCls(onboardingStep === 'scout_preview' || onboardingStep === 'drill_pick' || isStatTourStep)} ${btnSpotlightCls(onboardingStep === 'scout_preview')}`}
                >
                  <div
                    className={`relative flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 transition-opacity ${isTutorialFocusActive && onboardingStep !== 'scout_preview' ? 'opacity-55' : ''}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        title={`Our Rating: ${prediction.teamEffectiveRating}`}
                        className={`w-7 h-7 rounded border flex items-center justify-center text-xs font-black shrink-0 tabular-nums ${ourGrade.badgeClass}`}
                      >
                        {ourGrade.grade}
                      </span>
                      <span className="text-xs font-bold text-[#be123c] shrink-0">
                        vs
                      </span>
                      <span
                        title={`Opponent Rating: ${oppGrade.grade}`}
                        className={`w-7 h-7 rounded border flex items-center justify-center text-xs font-black shrink-0 tabular-nums ${oppGrade.badgeClass}`}
                      >
                        {oppGrade.grade}
                      </span>
                      <p className="font-display text-base font-extrabold text-[#161e29] truncate">
                        {currentScheduledFixture.opponentName}
                      </p>
                      {isFriendlyPreMatch && (
                        <span className="text-xs font-semibold text-[#92400e] shrink-0 whitespace-nowrap">
                          · {tr(language, 'Friendly', 'Amistoso', '練習試合')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 flex-wrap sm:flex-nowrap">
                      <span className="text-xs font-medium text-[#475569] whitespace-nowrap tabular-nums">
                        {localizeTactic(currentScheduledFixture.favoredTactic, language)} · {currentScheduledFixture.opponentFormation}
                      </span>
                      {isStoryMode &&
                        (isFullCounterArmed ? (
                          <span className="text-xs font-bold text-[#15803d] whitespace-nowrap">
                            ✓ {tr(language, 'Counter ready', 'Listo', '対策済')}
                          </span>
                        ) : (
                          <button
                            type="button"
                            title={`Auto-set ${recTactic}${recFormation ? ` + ${recFormation}` : ''}`}
                            onClick={() =>
                              onSetTactics({
                                tacticalStyle: recTactic,
                                formation: recFormation ?? team.formation,
                              })
                            }
                            className="px-2.5 py-1 rounded bg-[#fde68a] hover:bg-[#fcd34d] border border-[#161e29] shadow-[1px_1px_0_#0c120f] text-[#161e29] font-bold text-xs cursor-pointer transition-[background-color,transform] duration-150 ease-out active:translate-y-px whitespace-nowrap"
                          >
                            Auto-Counter
                          </button>
                        ))}
                      <span
                        title={tr(
                          language,
                          'Estimated win probability based on your current stats, stance, and formation vs this opponent',
                          'Probabilidad estimada de victoria según tus estadísticas, postura y formación ante este rival',
                          '現在の能力・戦術・陣形から算出した対この相手の予想勝率'
                        )}
                        className={`text-xs font-extrabold tabular-nums cursor-help whitespace-nowrap ${prediction.winPct >= 62
                          ? 'text-[#15803d]'
                          : prediction.winPct >= 42
                            ? 'text-[#b45309]'
                            : 'text-[#be123c]'
                          }`}
                      >
                        {starText ? `${prediction.stars}★ ` : ''}
                        {prediction.winPct}% {tr(language, 'win', 'vic.', '勝率')}
                      </span>
                    </div>
                    {renderAmeliaBubble(
                      'scout_preview',
                      'top-left',
                      'top-full left-4 mt-2.5 w-[360px]'
                    )}
                  </div>

                  {(weeklyCourtCondition !== 'standard_hardwood' || bossPerk) && (
                    <div
                      className={`flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0 text-xs transition-opacity ${isTutorialFocusActive && onboardingStep !== 'scout_preview' ? 'opacity-55' : ''}`}
                    >
                      {bossPerk && (
                        <span
                          title={bossPerk.summary}
                          className={`inline-flex items-center gap-1 font-semibold shrink-0 whitespace-nowrap ${isBossTrapTriggered
                            ? 'text-[#be123c]'
                            : 'text-[#15803d]'
                            }`}
                        >
                          {isBossTrapTriggered ? 'Trap:' : 'Habit:'}{' '}
                          {BOSS_PERK_SHORT_RULES[bossPerk.id]}
                        </span>
                      )}
                      {weeklyCourtCondition !== 'standard_hardwood' && (
                        <span
                          title={`${courtConditionMeta.name}: ${courtConditionMeta.effectSummary}`}
                          className="text-[#78350f] truncate min-w-0"
                        >
                          <span className="font-semibold">
                            {courtConditionMeta.name}:
                          </span>{' '}
                          {courtConditionMeta.effectSummary}
                        </span>
                      )}
                    </div>
                  )}

                  {renderStatPillarGrid(
                    true,
                    `pt-2 border-t border-[#161e29]/15 grid grid-cols-2 sm:grid-cols-4 gap-2 transition-opacity ${isTutorialFocusActive && onboardingStep === 'scout_preview' ? 'opacity-45' : ''}`
                  )}
                </div>
              )}

              {/* Compact 4-Card Stats Strip in Post-Match / Full-Time only */}
              {!activeMatchPlayback && !halftimeState && !isTrainingPhase && !isMatchdayPhase &&
                renderStatPillarGrid(
                  false,
                  `grid grid-cols-2 sm:grid-cols-4 gap-2 ${spotlightCls(onboardingStep === 'drill_pick' || isStatTourStep)}`
                )}

              {/* 3. TRAINING / MATCHDAY / HALFTIME / PITCH STAGE */}
              <div className="flex-1 min-h-0 flex flex-col">
                {/* LIVE 2D FUTSAL MATCH VIEW + COMMENTARY BELOW */}
                {activeMatchPlayback?.half === 1 && halftimeState && (
                  <Suspense
                    fallback={
                      <div className="flex-1 min-h-[280px] rounded bg-[#36302b] border-2 border-[#0c120f] flex items-center justify-center font-mono text-xs font-bold uppercase tracking-widest text-[#fde68a]">
                        {tr(language, 'Loading 2D Pitch...', 'Cargando cancha 2D...', '2Dピッチ読み込み中...')}
                      </div>
                    }
                  >
                    <LazyFutsal2DPitch
                      key={`pitch-h1-${activeMatchPlayback.runId}`}
                      half={1}
                      eventName={halftimeState.eventName}
                      teamName={team.name}
                      players={activeLineup}
                      seenStorySceneIds={seenStorySceneIds}
                      week={displayWeek}
                      ourFormation={halftimeState.formation}
                      ourTactic={halftimeState.tactic}
                      oppFormation={halftimeState.opponentFormation}
                      oppTactic={
                        halftimeState.isFriendlyTutorial
                          ? 'Balanced'
                          : halftimeState.opponentTactic
                      }
                      ourZones={zonePreview}
                      oppZones={halftimeState.scaledOpponentZones}
                      startGoalsFor={0}
                      startGoalsAgainst={0}
                      endGoalsFor={halftimeState.halftimeGoalsFor}
                      endGoalsAgainst={halftimeState.halftimeGoalsAgainst}
                      logs={halftimeState.firstHalfLogs}
                      instantSkip={instantSkip}
                      onToggleInstantSkip={toggleInstantSkip}
                      onSelectFeaturedPlayer={onSelectFeaturedPlayer}
                      onGoalScored={triggerGoalCelebration}
                      onOpponentGoal={triggerGoalConceded}
                      onKeeperSave={triggerKeeperSave}
                      onRivalPassSkipped={triggerRivalPassSkipped}
                      onShotMissed={triggerShotMiss}
                      onDribbleWon={triggerDribbleWin}
                      onTackleWon={triggerTackleWin}
                      onComplete={(st) => {
                        setMatchStats(st);
                        setActiveMatchPlayback(null);
                      }}
                    />
                  </Suspense>
                )}

                {activeMatchPlayback?.half === 2 && latestMatch && (
                  <Suspense
                    fallback={
                      <div className="flex-1 min-h-[280px] rounded bg-[#36302b] border-2 border-[#0c120f] flex items-center justify-center font-mono text-xs font-bold uppercase tracking-widest text-[#fde68a]">
                        {tr(language, 'Loading 2D Pitch...', 'Cargando cancha 2D...', '2Dピッチ読み込み中...')}
                      </div>
                    }
                  >
                    <LazyFutsal2DPitch
                      key={`pitch-h2-${activeMatchPlayback.runId}`}
                      half={2}
                      eventName={latestMatch.eventName}
                      teamName={team.name}
                      players={activeLineup}
                      seenStorySceneIds={seenStorySceneIds}
                      week={displayWeek}
                      ourFormation={latestMatch.formation ?? halftimeFormation}
                      ourTactic={latestMatch.tactic}
                      oppFormation={currentScheduledFixture.opponentFormation}
                      oppTactic={currentScheduledFixture.favoredTactic}
                      ourZones={zonePreview}
                      oppZones={currentScheduledFixture.zoneRatings}
                      startGoalsFor={lastFirstHalfGoalsRef.current.gf}
                      startGoalsAgainst={lastFirstHalfGoalsRef.current.ga}
                      endGoalsFor={latestMatch.goalsFor}
                      endGoalsAgainst={latestMatch.goalsAgainst}
                      logs={secondHalfLogs}
                      instantSkip={instantSkip}
                      onToggleInstantSkip={toggleInstantSkip}
                      onSelectFeaturedPlayer={onSelectFeaturedPlayer}
                      onGoalScored={triggerGoalCelebration}
                      onOpponentGoal={triggerGoalConceded}
                      onKeeperSave={triggerKeeperSave}
                      onRivalPassSkipped={triggerRivalPassSkipped}
                      onShotMissed={triggerShotMiss}
                      onDribbleWon={triggerDribbleWin}
                      onTackleWon={triggerTackleWin}
                      initialStats={matchStats ?? undefined}
                      onComplete={(st) => {
                        setMatchStats(st);
                        setActiveMatchPlayback(null);
                      }}
                    />
                  </Suspense>
                )}

                {/* PHASE A: MON–FRI 3-SLOT TRAINING STAGE (Compact Board + Clean Cards) */}
                {isTrainingPhase && (
                  <div className="flex-1 min-h-0 rounded-md bg-[#36302b] text-[#f4efe6] border border-[#524942] p-3.5 sm:p-4 flex flex-col gap-2.5">
                    {/* 3-Slot Weekly Training Track */}
                    <div className={`grid grid-cols-3 rounded-md overflow-hidden border border-[#524942] divide-x divide-[#524942]/70 bg-[#221e1b] shrink-0 ${spotlightCls(false)}`}>
                      {WEEKLY_SLOT_LABELS.map((slotLabel, idx) => {
                        const enSlotLabels = ['Mon–Tue', 'Wed–Thu', 'Fri–Sat'];
                        const esSlotLabels = ['Lun–Mar', 'Mié–Jue', 'Vie–Sáb'];
                        const jaSlotLabels = ['月・火', '水・木', '金・土'];
                        const shownSlot =
                          language === 'ja'
                            ? jaSlotLabels[idx] ?? slotLabel
                            : language === 'es'
                              ? esSlotLabels[idx] ?? slotLabel
                              : enSlotLabels[idx] ?? slotLabel;
                        const doneCampId = completedCampsThisWeek[idx];
                        const isDone = idx < trainingSlotsUsed;
                        const isCurrent = idx === trainingSlotsUsed;
                        return (
                          <div
                            key={slotLabel}
                            className={`px-3 py-1.5 flex items-center justify-between gap-1.5 text-xs font-semibold tabular-nums ${isCurrent
                              ? 'bg-[#fde68a] text-[#161e29]'
                              : isDone
                                ? 'bg-[#142e20]/80 text-[#86efac]'
                                : 'text-[#c4bab0]'
                              }`}
                          >
                            <span className="truncate">
                              {isDone ? '✓ ' : ''}
                              {idx + 1}. {shownSlot}
                            </span>
                            <span className="shrink-0 truncate text-[11px] opacity-85">
                              {isDone && doneCampId
                                ? (language === 'ja'
                                  ? SHORT_CAMP_TITLES_JA[doneCampId]
                                  : language === 'es'
                                    ? SHORT_CAMP_TITLES_ES[doneCampId]
                                    : SHORT_CAMP_TITLES[doneCampId])
                                : isCurrent
                                  ? tr(language, 'Now', 'Ahora', '現在')
                                  : tr(language, 'Next', 'Luego', '予定')}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {lastWeekSummary &&
                      lastWeekSummary.week === displayWeek &&
                      trainingSlotsUsed > 0 &&
                      (() => {
                        const outcome = lastWeekSummary.campOutcome;
                        const badgeMeta =
                          outcome === 'breakthrough'
                            ? {
                              label: '✦ BREAKTHROUGH',
                              wrap: 'bg-[#2e2412] border-[#f59e0b]/70 text-[#fde68a]',
                              pill: 'bg-[#f59e0b] text-[#161e29]',
                            }
                            : outcome === 'slump'
                              ? {
                                label: 'SLUMP',
                                wrap: 'bg-[#3b1219] border-[#fb7185]/70 text-[#ffe4e6]',
                                pill: 'bg-[#e11d48] text-white',
                              }
                              : outcome === 'recovery'
                                ? {
                                  label: '✚ RECOVERY',
                                  wrap: 'bg-[#132a1d] border-[#22c55e]/60 text-[#dcfce7]',
                                  pill: 'bg-[#22c55e] text-[#052e16]',
                                }
                                : {
                                  label: '✓ COMPLETE',
                                  wrap: 'bg-[#1e1b18] border-[#524942] text-[#e2e8f0]',
                                  pill: 'bg-[#15803d] text-white',
                                };
                        const reports = lastWeekSummary.playerReports ?? [];
                        const firstName = (name: string) => name.split(' ')[0] ?? name;
                        const injured = reports.find((r) => Boolean(r.injuredReason));
                        const unlockedTraitReport = reports.find(
                          (r) => r.newTraits.length > 0
                        );
                        const spotlightReport =
                          reports.find(
                            (r) =>
                              r.playerId === featuredPlayerId &&
                              r.statGains.length > 0
                          ) ?? reports.find((r) => r.statGains.length > 0);
                        const summaryParts: string[] = [];
                        if (injured?.injuredReason) {
                          summaryParts.push(
                            `${firstName(injured.playerName)}: ${injured.injuredReason}`
                          );
                        }
                        if (unlockedTraitReport) {
                          summaryParts.push(
                            `★ ${firstName(unlockedTraitReport.playerName)}: ${unlockedTraitReport.newTraits[0]!.name}`
                          );
                        }
                        if (spotlightReport) {
                          summaryParts.push(
                            `${firstName(spotlightReport.playerName)}: ${spotlightReport.statGains.slice(0, 3).join(', ')}`
                          );
                        }
                        const headline =
                          summaryParts.length > 0
                            ? summaryParts.join(' · ')
                            : lastWeekSummary.campTitle;
                        const fullTitle = reports
                          .map((r) => {
                            const items = [
                              ...r.statGains,
                              ...r.newTraits.map((t) => `★ ${t.name}`),
                              ...(r.injuredReason ? [r.injuredReason] : []),
                            ];
                            return `${r.playerName}: ${items.length > 0 ? items.join(', ') : `${r.energyDelta >= 0 ? '+' : ''}${r.energyDelta} STA`}`;
                          })
                          .join('\n');

                        return (
                          <div
                            role="status"
                            aria-live="polite"
                            title={fullTitle || headline}
                            className={`shrink-0 rounded-sm border px-2.5 py-1 flex items-center justify-between gap-2 text-[11px] font-mono ${badgeMeta.wrap}`}
                          >
                            <span
                              className={`px-1.5 py-0.5 rounded-sm text-[9px] font-black uppercase tracking-wider shrink-0 ${badgeMeta.pill}`}
                            >
                              {badgeMeta.label}
                            </span>
                            <span className="truncate min-w-0 font-semibold">
                              {headline}
                            </span>
                          </div>
                        );
                      })()}

                    {/* Compact Session Condition & Energy Preview Bar */}
                    <div
                      className={`shrink-0 rounded-md border px-3 py-2 space-y-1.5 overflow-hidden transition-[background-color,border-color] duration-150 ease-out ${spotlightCls(isEnergyTourStep)} ${selectedSpotlight
                        ? 'bg-[#fef3c7] text-[#161e29] border-[#0e7490]'
                        : 'bg-[#2b2724] text-[#f4efe6] border-[#524942]'
                        } ${isTutorialFocusActive && isEnergyTourStep
                          ? btnSpotlightCls(true)
                          : ''
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          {(() => {
                            const capBuffs = getCaptainBuffMultipliers(team.players);
                            const gainsPct = Math.round((capBuffs.statGainMultiplier - 1) * 100);
                            const drainPct = Math.round((1 - capBuffs.staminaLossFactor) * 100);
                            const stressPct = Math.round((1 - capBuffs.stressGainFactor) * 100);
                            const summaryText = `+${gainsPct}% gains · -${drainPct}% drain · -${stressPct}% stress`;
                            return (
                              <span
                                title={`Captaincy Aura: Confidence (+${gainsPct}% stat gains) · Passion (-${drainPct}% stamina drain) · Charisma (-${stressPct}% stress)`}
                                className={`text-xs font-medium truncate min-w-0 tabular-nums ${selectedSpotlight ? 'text-[#161e29]' : 'text-[#ded6cc]'}`}
                              >
                                {isPendingStoryTransition
                                  ? tr(language, 'Session complete', 'Sesión completa', '練習完了')
                                  : summaryText}
                              </span>
                            );
                          })()}
                          {selectedSpotlight && (
                            <span
                              title={selectedSpotlight.effectSummary}
                              className="text-xs font-bold text-[#0e7490] truncate max-w-[230px] shrink-0"
                            >
                              · ★ {selectedSpotlight.effectSummary}
                            </span>
                          )}
                        </div>

                        <span className="text-xs font-bold tabular-nums shrink-0 whitespace-nowrap">
                          {squadEnergy.avgStamina}% → {projectedEnergy}% STA (
                          {selectedEnergyDelta > 0
                            ? `-${selectedEnergyDelta}`
                            : `+${Math.abs(selectedEnergyDelta)}`}
                          )
                        </span>
                      </div>

                      <div
                        className={`h-1.5 w-full rounded-full overflow-hidden ${selectedSpotlight
                          ? 'bg-[#ebe3d3]'
                          : 'bg-[#14110f]'
                          }`}
                      >
                        <div
                          className={`h-full transition-[width] duration-200 ease-out ${projectedMood.barClass}`}
                          style={{ width: `${projectedEnergy}%` }}
                        />
                      </div>
                    </div>

                    {/* Amelia's 1-Line Coach's Read + Guided Recommendation */}
                    {(() => {
                      const gapCandidates = statPillars
                        .filter(
                          (p): p is typeof p & { oppVal: number } =>
                            (p.key === 'atk' || p.key === 'def' || p.key === 'tec') &&
                            p.oppVal !== null &&
                            p.edgeTone === 'dis'
                        )
                        .sort((a, b) => a.value - a.oppVal - (b.value - b.oppVal));

                      const campByKey: Record<'atk' | 'def' | 'tec', SquadCampId> = {
                        atk: 'camp_attack',
                        def: 'camp_defense',
                        tec: 'camp_possession_gk',
                      };

                      const recommendedCampId: SquadCampId =
                        squadEnergy.avgStamina < 58
                          ? 'camp_recovery'
                          : gapCandidates.length > 0
                            ? campByKey[gapCandidates[0]!.key as 'atk' | 'def' | 'tec']
                            : availableSpotlights.length > 0
                              ? availableSpotlights[0]!.campId
                              : 'camp_scrimmage';

                      const getLocalizedCampName = (campId: SquadCampId) =>
                        language === 'ja'
                          ? SHORT_CAMP_TITLES_JA[campId]
                          : language === 'es'
                            ? SHORT_CAMP_TITLES_ES[campId]
                            : SHORT_CAMP_TITLES[campId];

                      let readText: string;
                      if (squadEnergy.avgStamina < 58) {
                        readText = tr(
                          language,
                          'Míster, their legs are heavy. Run Squad Recovery before anyone slumps.',
                          'Míster, tienen las piernas pesadas. Meté Recuperación antes de que caigan en bajón.',
                          'ミスター、みんなの足が重いです。スランプになる前にリカバリーを入れましょう。'
                        );
                      } else if (gapCandidates.length > 0) {
                        const worst = gapCandidates[0]!;
                        const drillName = getLocalizedCampName(
                          campByKey[worst.key as 'atk' | 'def' | 'tec']
                        );
                        const zoneName = worst.label;
                        readText = tr(
                          language,
                          `Míster, our ${zoneName} trails Sunday's rival. ${drillName} closes that gap fastest.`,
                          `Míster, nuestra ${zoneName} está abajo contra el rival del domingo. ${drillName} cierra esa brecha más rápido.`,
                          `ミスター、日曜の相手に対して${zoneName}が劣っています。${drillName}で差を縮めましょう。`
                        );
                      } else if (availableSpotlights.length > 0) {
                        const spotDrillName = getLocalizedCampName(
                          availableSpotlights[0]!.campId
                        );
                        readText = tr(
                          language,
                          `Míster, our matchups look solid. Good window to grab the bonus event on ${spotDrillName}.`,
                          `Míster, los duelos están parejos. Buen momento para aprovechar el evento bonus en ${spotDrillName}.`,
                          `ミスター、相性は悪くありません。${spotDrillName}のボーナスイベントを狙いましょう。`
                        );
                      } else {
                        readText = tr(
                          language,
                          'Míster, we match up well for Sunday. Run Practice for Captaincy or press your strongest zone.',
                          'Míster, llegamos bien al domingo. Podés meter Práctica para Capitanía o reforzar tu mejor zona.',
                          'ミスター、日曜に向けていい状態です。紅白戦で主将力を伸ばすか、得意分野をさらに磨きましょう。'
                        );
                      }

                      const drillCamps = SQUAD_CAMP_OPTIONS.filter(
                        (c) => c.id !== 'camp_recovery'
                      );
                      const recoveryCamp = SQUAD_CAMP_OPTIONS.find(
                        (c) => c.id === 'camp_recovery'
                      );

                      const getCampCardClasses = (
                        isSelected: boolean,
                        hasSpotlight: boolean,
                        isBestPick: boolean
                      ) => {
                        if (isSelected) {
                          return hasSpotlight
                            ? 'bg-[#fef3c7] border-[#0e7490] text-[#161e29] ring-2 ring-[#0e7490]/40 shadow-[2px_2px_0_#0c120f]'
                            : 'bg-[#fde68a] border-[#161e29] text-[#161e29] shadow-[2px_2px_0_#0c120f]';
                        }
                        if (hasSpotlight) {
                          return 'bg-[#fef9e7] border-[#0e7490]/75 text-[#161e29] hover:bg-[#fef3c7]';
                        }
                        if (isBestPick) {
                          return 'bg-[#f2fbf5] border-[#15803d]/75 text-[#161e29] hover:bg-[#e7f8ed]';
                        }
                        return 'bg-[#f5f0e6] border-[#161e29]/30 text-[#161e29] hover:bg-white hover:border-[#161e29]/60';
                      };

                      return (
                        <>
                          {isStoryMode && isTrainingPhase && !isPendingStoryTransition && (
                            <div className="shrink-0 bg-[#221e1b] border border-[#524942]/80 rounded-md px-3 py-1.5 flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full overflow-hidden border border-[#fde68a]/70 bg-[#2b2724] shrink-0">
                                <img
                                  src={ameliaIdleUrl}
                                  alt="Amelia"
                                  className="w-full h-full object-cover object-[52%_14%] scale-[2.65] origin-[52%_16%]"
                                />
                              </div>
                              <p className="text-[13px] text-[#f4efe6] leading-snug min-w-0 truncate">
                                <strong className="font-semibold text-[#fde68a] mr-1.5">Amelia:</strong>
                                {readText}
                              </p>
                            </div>
                          )}

                          <div className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 pt-1.5">
                            <div className={`relative grid grid-cols-2 gap-2.5 flex-1 min-h-0 rounded-sm ${isTutorialFocusActive && onboardingStep === 'drill_pick' ? 'z-30' : ''} ${spotlightCls(onboardingStep === 'drill_pick')}`}>
                              {renderAmeliaBubble(
                                'drill_pick',
                                'bottom-center',
                                'bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-[390px]'
                              )}
                              {drillCamps.map((camp) => {
                                const isSelected = selectedCampId === camp.id;
                                const isBestPick =
                                  isStoryMode && recommendedCampId === camp.id;
                                const spotlight = availableSpotlights.find(
                                  (s) => s.campId === camp.id
                                );
                                const cleanSpotlightBadge = spotlight?.badge
                                  ? stripDisplayEmojis(spotlight.badge)
                                  : null;
                                const cleanRoleSummary = stripDisplayEmojis(
                                  camp.subtitle
                                );
                                const energyDelta = getCampEnergyDelta(
                                  camp,
                                  spotlight,
                                  hasRehab
                                );
                                const failPct = Math.round(
                                  calculateCampFailureChance(
                                    team.players,
                                    camp,
                                    team.unlockedFacilities,
                                    spotlight,
                                    difficulty
                                  ) * 100
                                );
                                const shortName =
                                  language === 'ja'
                                    ? SHORT_CAMP_TITLES_JA[camp.id]
                                    : language === 'es'
                                      ? SHORT_CAMP_TITLES_ES[camp.id]
                                      : SHORT_CAMP_TITLES[camp.id];
                                const locCamp = localizeCamp(camp, language);
                                const campPrimaryKey: 'atk' | 'def' | 'tec' | null =
                                  camp.id === 'camp_attack'
                                    ? 'atk'
                                    : camp.id === 'camp_defense'
                                      ? 'def'
                                      : camp.id === 'camp_possession_gk'
                                        ? 'tec'
                                        : null;
                                const isPatchNeeded = Boolean(
                                  isStoryMode &&
                                  campPrimaryKey &&
                                  statPillars.find((p) => p.key === campPrimaryKey)
                                    ?.edgeTone === 'dis'
                                );
                                const patchBadgeText =
                                  campPrimaryKey === 'atk'
                                    ? tr(language, 'Patches ATK', 'Cubre ATQ', '攻撃補強')
                                    : campPrimaryKey === 'def'
                                      ? tr(language, 'Patches DEF', 'Cubre DEF', '守備補強')
                                      : campPrimaryKey === 'tec'
                                        ? tr(language, 'Patches TEC', 'Cubre TÉC', '技術補強')
                                        : null;

                                const chibiSrc = DRILL_CHIBI_IMAGES[camp.id];
                                const titleBadgesNode = (
                                  <div className="flex items-baseline gap-2 min-w-0 flex-wrap">
                                    <div className="font-display text-base sm:text-[17px] font-extrabold text-[#161e29] leading-tight truncate min-w-0">
                                      {shortName}
                                    </div>
                                    {isBestPick && (
                                      <span className="text-xs font-bold text-[#15803d] shrink-0">
                                        ★ {tr(language, 'Recommended', 'Recomendada', 'おすすめ')}
                                      </span>
                                    )}
                                    {!isBestPick && isPatchNeeded && patchBadgeText && (
                                      <span className="text-xs font-bold text-[#be123c] shrink-0">
                                        {patchBadgeText}
                                      </span>
                                    )}
                                  </div>
                                );
                                const costRiskNode = (
                                  <div className="flex items-center gap-2 shrink-0 text-xs font-semibold tabular-nums">
                                    <span className="text-[#475569]">
                                      {onboardingStep && onboardingStep !== 'done'
                                        ? tr(language, 'Free', 'Gratis', '無料')
                                        : `¥${camp.monetaryCost.toLocaleString()}`}
                                    </span>
                                    <span
                                      title={`${failPct}% slump risk`}
                                      className={failPct >= 30
                                        ? 'text-[#be123c] font-bold'
                                        : failPct >= 15
                                          ? 'text-[#b45309] font-bold'
                                          : 'text-[#15803d]'
                                        }
                                    >
                                      {failPct}% {tr(language, 'risk', 'riesgo', '失敗率')}
                                    </span>
                                  </div>
                                );
                                const focusPillNode =
                                  spotlight && cleanSpotlightBadge ? (
                                    <div
                                      title={`${cleanSpotlightBadge}: ${spotlight.effectSummary}`}
                                      className={`mt-auto shrink-0 text-xs font-semibold text-[#0e7490] leading-snug ${isStoryMode ? 'line-clamp-2' : 'truncate'}`}
                                    >
                                      ★ {tr(language, 'Bonus:', 'Bonus:', 'ボーナス:')} {spotlight.effectSummary}
                                    </div>
                                  ) : (
                                    <div
                                      className={`mt-auto shrink-0 text-xs font-medium text-[#475569] leading-snug ${isStoryMode ? 'line-clamp-2' : 'truncate'}`}
                                    >
                                      {locCamp.targetSummary}
                                    </div>
                                  );

                                return (
                                  <button
                                    key={camp.id}
                                    type="button"
                                    aria-pressed={isSelected}
                                    disabled={isPendingStoryTransition}
                                    title={`${cleanRoleSummary} — ${locCamp.targetSummary}`}
                                    onClick={() => {
                                      if (isPendingStoryTransition) return;
                                      if (selectedCampId === camp.id) {
                                        setPreviewAnimKey((k) => k + 1);
                                      }
                                      onSelectCamp(camp.id);
                                    }}
                                    className={`relative min-h-0 rounded-md border-[1.5px] p-3 sm:p-3.5 flex flex-col justify-between gap-2 text-left transition-[background-color,border-color,transform] duration-150 ease-out ${btnSpotlightCls(onboardingStep === 'drill_pick')} ${isPendingStoryTransition ? 'opacity-80 cursor-wait' : 'cursor-pointer active:translate-y-px'} ${getCampCardClasses(
                                      isSelected,
                                      Boolean(spotlight),
                                      isBestPick
                                    )}`}
                                  >
                                    {isStoryMode ? (
                                      <div className="flex-1 min-h-0 flex items-stretch justify-between gap-2.5 w-full">
                                        {/* Left Info Column */}
                                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                                          <div className="space-y-1">
                                            {titleBadgesNode}
                                            {costRiskNode}
                                          </div>
                                          {focusPillNode}
                                        </div>

                                        {/* Right Chibi Stage */}
                                        {chibiSrc && (
                                          <div className="w-[44%] max-w-[190px] shrink-0 flex items-center justify-center self-stretch overflow-visible">
                                            <img
                                              src={chibiSrc}
                                              alt=""
                                              aria-hidden="true"
                                              className="h-full max-h-[136px] sm:max-h-[152px] w-auto max-w-full object-contain object-center drop-shadow-[0_3px_4px_rgba(12,18,15,0.22)] pointer-events-none select-none"
                                            />
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <>
                                        {/* Top Header: Larger Exercise Title vs Cost & Risk */}
                                        <div className="flex items-start justify-between gap-2 w-full shrink-0">
                                          {titleBadgesNode}
                                          {costRiskNode}
                                        </div>

                                        {/* Middle Body: Description + Right Chibi & Focus/Spotlight Pill */}
                                        <div className="flex-1 min-h-0 flex flex-col justify-between gap-1.5 w-full pt-0.5">
                                          <div className="flex-1 min-h-0 flex items-center justify-between gap-2">
                                            <p className="font-sans text-xs sm:text-[13px] leading-snug text-[#334155] min-w-0">
                                              {locCamp.description}
                                            </p>
                                            {chibiSrc && (
                                              <img
                                                src={chibiSrc}
                                                alt=""
                                                aria-hidden="true"
                                                className="h-20 sm:h-24 w-auto shrink-0 object-contain drop-shadow-[0_2px_3px_rgba(12,18,15,0.2)] pointer-events-none select-none"
                                              />
                                            )}
                                          </div>
                                          {focusPillNode}
                                        </div>
                                      </>
                                    )}

                                    {/* Footer Strip: Energy & Stress Cost */}
                                    <div className="flex items-center justify-between gap-2 w-full pt-1.5 border-t border-[#161e29]/12 text-xs font-semibold tabular-nums shrink-0">
                                      <div className="flex items-center gap-2 text-[#475569]">
                                        <span className="font-bold text-[#161e29]">
                                          -{energyDelta} STA
                                        </span>
                                        <span>
                                          +{camp.stressDelta} {tr(language, 'stress', 'estrés', 'ストレス')}
                                        </span>
                                      </div>
                                      {isSelected && (
                                        <span className="font-bold text-[#161e29]">
                                          ✓ {tr(language, 'Selected', 'Elegida', '選択中')}
                                        </span>
                                      )}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>

                            {recoveryCamp &&
                              (() => {
                                const isSelected = selectedCampId === recoveryCamp.id;
                                const isBestPick =
                                  isStoryMode && recommendedCampId === recoveryCamp.id;
                                const spotlight = availableSpotlights.find(
                                  (s) => s.campId === recoveryCamp.id
                                );
                                const cleanSpotlightBadge = spotlight?.badge
                                  ? stripDisplayEmojis(spotlight.badge)
                                  : null;
                                const energyGainDisplay = Math.abs(
                                  getCampEnergyDelta(recoveryCamp, spotlight, hasRehab)
                                );

                                return (
                                  <div
                                    key={recoveryCamp.id}
                                    className={`relative shrink-0 ${isTutorialFocusActive && isEnergyTourStep ? 'z-30' : ''}`}
                                  >
                                    {isTutorialFocusActive &&
                                      isEnergyTourStep &&
                                      onboardingStep &&
                                      renderAmeliaBubble(
                                        onboardingStep,
                                        'bottom-center',
                                        'bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-[400px]'
                                      )}
                                    <button
                                      type="button"
                                      aria-pressed={isSelected}
                                      disabled={isPendingStoryTransition}
                                      title={recoveryCamp.description}
                                      onClick={() => {
                                        if (isPendingStoryTransition) return;
                                        onSelectCamp(recoveryCamp.id);
                                      }}
                                      className={`relative shrink-0 w-full rounded-md border-[1.5px] px-4 py-2.5 flex items-center justify-between gap-3 transition-[background-color,border-color,transform] duration-150 ease-out ${btnSpotlightCls(isEnergyTourStep)} ${spotlightCls(isEnergyTourStep)} ${isPendingStoryTransition ? 'opacity-80 cursor-wait' : 'cursor-pointer active:translate-y-px'} ${getCampCardClasses(
                                        isSelected,
                                        Boolean(spotlight),
                                        isBestPick
                                      )}`}
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <Zap className="w-4 h-4 text-[#15803d] shrink-0" />
                                        <span className="font-display text-sm font-extrabold text-[#161e29] shrink-0">
                                          {tr(language, 'Rest & Recovery', 'Descanso y recuperación', '休養＆リカバリー')}
                                        </span>
                                        {isBestPick && (
                                          <span className="text-xs font-bold text-[#15803d] shrink-0">
                                            ★ {tr(language, 'Recommended', 'Recomendada', 'おすすめ')}
                                          </span>
                                        )}
                                        <span className="text-xs text-[#475569] truncate hidden sm:inline">
                                          {tr(
                                            language,
                                            'Fresh legs · -18 stress · Clears burnout',
                                            'Piernas frescas · -18 estrés · Limpia fatiga',
                                            '疲労回復 · ストレス-18 · バーンアウト解除'
                                          )}
                                        </span>
                                        {spotlight && cleanSpotlightBadge && (
                                          <span className="text-xs font-semibold text-[#0e7490] truncate">
                                            · {cleanSpotlightBadge}: {spotlight.effectSummary}
                                          </span>
                                        )}
                                      </div>

                                      <div className="flex items-center gap-2.5 shrink-0 text-xs font-semibold tabular-nums">
                                        <span className="font-bold text-[#15803d]">
                                          +{energyGainDisplay} STA
                                        </span>
                                        <span className="text-[#475569]">
                                          {onboardingStep && onboardingStep !== 'done'
                                            ? tr(language, 'Free', 'Gratis', '無料')
                                            : `¥${recoveryCamp.monetaryCost.toLocaleString()}`}
                                        </span>
                                        {isSelected && (
                                          <span className="font-bold text-[#161e29]">
                                            ✓
                                          </span>
                                        )}
                                      </div>
                                    </button>
                                  </div>
                                );
                              })()}
                          </div>
                        </>
                      );
                    })()}

                    <button
                      type="button"
                      disabled={isPendingStoryTransition}
                      onClick={() => {
                        if (!isPendingStoryTransition) onRunWeeklyCamp();
                      }}
                      className={`font-display mt-auto w-full py-3 px-5 rounded-md bg-[#161e29] border border-[#0c120f] shadow-[0_3px_0_#0c120f] text-[#fde68a] font-extrabold text-[15px] tracking-tight flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-out tabular-nums ${spotlightCls(false)} ${isPendingStoryTransition
                        ? 'opacity-85 cursor-wait'
                        : 'hover:bg-[#243040] cursor-pointer active:translate-y-px'
                        }`}
                    >
                      <Play className="w-4 h-4 fill-current" />
                      {isPendingStoryTransition
                        ? tr(
                          language,
                          'Training Complete · Next Scene...',
                          'Práctica completa · Siguiente escena...',
                          '練習完了 · 次のシーンへ...'
                        )
                        : (() => {
                          const slotIdx = trainingSlotsUsed;
                          const esSlots = ['LUN-MAR', 'MIÉ-JUE', 'VIE-SÁB'];
                          const jaSlots = ['月・火', '水・木', '金・土'];
                          const slotLabel =
                            language === 'ja'
                              ? jaSlots[slotIdx] ?? `枠 ${slotIdx + 1}`
                              : language === 'es'
                                ? esSlots[slotIdx] ?? `Turno ${slotIdx + 1}`
                                : WEEKLY_SLOT_LABELS[slotIdx] ?? `Slot ${slotIdx + 1}`;
                          const isFinalSlot = slotIdx + 1 >= WEEKLY_TRAINING_SLOTS;
                          const actionWord =
                            activeCamp.id === 'camp_recovery'
                              ? tr(language, 'Run Recovery', 'Descansar', '休養する')
                              : language === 'ja'
                                ? `${SHORT_CAMP_TITLES_JA[activeCamp.id]}を実施`
                                : language === 'es'
                                  ? `Entrenar ${SHORT_CAMP_TITLES_ES[activeCamp.id]}`
                                  : `Run ${SHORT_CAMP_TITLES[activeCamp.id]}`;
                          const costText =
                            onboardingStep && onboardingStep !== 'done'
                              ? tr(language, 'FREE', 'GRATIS', '無料')
                              : `¥${activeCamp.monetaryCost.toLocaleString()}`;
                          return `${actionWord} · ${slotLabel} (${slotIdx + 1}/${WEEKLY_TRAINING_SLOTS})${isFinalSlot ? tr(language, ' → Matchday', ' → Partido', ' → 試合日') : ''
                            } · ${costText}`;
                        })()}
                    </button>
                  </div>
                )}

                {/* PHASE B: SUNDAY MATCHDAY CHALKBOARD */}
                {!activeMatchPlayback && isMatchdayPhase && (
                  <div className="flex-1 min-h-0 rounded-md bg-[#36302b] text-[#f4efe6] border border-[#524942] p-3.5 sm:p-4 flex flex-col gap-3">
                    {isStoryMode &&
                      !isTutorialFocusActive &&
                      (() => {
                        const bestStance: TacticalStyle =
                          currentScheduledFixture.recommendedCounter === 'Attacking' &&
                            squadEnergy.avgStamina < 58
                            ? 'Balanced'
                            : currentScheduledFixture.recommendedCounter;
                        const bestFormation: FormationType =
                          currentScheduledFixture.recommendedFormation ??
                          FORMATIONS.reduce((best, f) =>
                            getFormationMatchupMultiplier(
                              f.id,
                              currentScheduledFixture.opponentFormation
                            ).multiplier >
                              getFormationMatchupMultiplier(
                                best.id,
                                currentScheduledFixture.opponentFormation
                              ).multiplier
                              ? f
                              : best
                            , FORMATIONS[0]!).id;
                        const isBestSet =
                          team.tacticalStyle === bestStance &&
                          team.formation === bestFormation;
                        return (
                          <div className="flex items-center justify-between gap-2 rounded-md bg-[#221e1b] border border-[#524942]/80 px-3 py-1.5 shrink-0">
                            <span className="text-xs font-medium text-[#ded6cc] truncate">
                              {tr(
                                language,
                                `Story Assist: Counter with ${localizeTactic(bestStance, language)} + ${bestFormation}`,
                                `Asistencia: Contrarrestá con ${localizeTactic(bestStance, language)} + ${bestFormation}`,
                                `ストーリー補助: ${localizeTactic(bestStance, language)} + ${bestFormation}`
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onSetTactics({
                                  tacticalStyle: bestStance,
                                  formation: bestFormation,
                                })
                              }
                              className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-bold transition-[background-color,transform] duration-150 ease-out cursor-pointer active:translate-y-px ${isBestSet
                                  ? 'bg-[#dcfce7] border-[#15803d] text-[#166534]'
                                  : 'bg-[#fde68a] hover:bg-[#fef3c7] border-[#0c120f] text-[#161e29]'
                                }`}
                            >
                              <Zap className="w-3.5 h-3.5" />
                              {isBestSet
                                ? tr(language, 'Best tactics set', 'Táctica óptima lista', 'おすすめ適用済み')
                                : tr(language, 'Auto-set tactics', 'Auto-ajustar táctica', 'おすすめ戦術を設定')}
                            </button>
                          </div>
                        );
                      })()}

                    {/* 1. Tactical Stance Cards */}
                    <div
                      className={`relative ${isTutorialFocusActive && onboardingStep === 'friendly_stance' ? 'z-30' : ''} ${spotlightCls(onboardingStep === 'friendly_stance')}`}
                    >
                      <StanceCounterSelector
                        selectedTactic={team.tacticalStyle}
                        opponentTactic={currentScheduledFixture.favoredTactic}
                        avgStamina={squadEnergy.avgStamina}
                        hasStrengthGym={team.unlockedFacilities.includes('strength_gym')}
                        hasCryoGel={activeMatchPrep === 'cryo_gel'}
                        showClues={isStoryMode}
                        highlightButtons={isTutorialFocusActive && onboardingStep === 'friendly_stance'}
                        onSelectTactic={(tacticalStyle) => {
                          onSetTactics({ tacticalStyle });
                          if (onboardingStep === 'friendly_stance') {
                            onAdvanceOnboarding?.('friendly_shape');
                          }
                        }}
                      />
                      {renderAmeliaBubble(
                        'friendly_stance',
                        'top-center',
                        'top-full left-1/2 -translate-x-1/2 mt-2.5 w-[390px]'
                      )}
                    </div>

                    {/* 2. Formation & Shape Selector */}
                    <div
                      className={`relative ${isTutorialFocusActive && onboardingStep === 'friendly_shape' ? 'z-30' : ''} ${spotlightCls(onboardingStep === 'friendly_shape')}`}
                    >
                      {renderAmeliaBubble(
                        'friendly_shape',
                        'bottom-center',
                        'bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-[410px]'
                      )}
                      <FormationCounterSelector
                        players={activeLineup}
                        selectedFormation={team.formation}
                        opponentFormation={currentScheduledFixture.opponentFormation}
                        recommendedFormation={currentScheduledFixture.recommendedFormation}
                        showClues={isStoryMode}
                        highlightButtons={isTutorialFocusActive && onboardingStep === 'friendly_shape'}
                        onSelectFormation={(formation) => onSetTactics({ formation })}
                      />
                    </div>

                    {/* 3. Active Boss Perk Alert (when scheduled) */}
                    {bossPerk && (
                      <div
                        className={`text-xs px-3 py-1.5 rounded-md border ${isBossTrapTriggered
                          ? 'bg-[#4c0519]/50 border-[#e11d48]/70 text-[#fecdd3]'
                          : 'bg-[#221e1b] border-[#524942] text-[#fde68a]'
                          }`}
                      >
                        <span className="font-bold">{bossPerk.name}:</span>{' '}
                        {bossPerk.summary}
                      </div>
                    )}

                    {/* 4. Pre-Match Boosts & Kickoff CTA */}
                    <div className="flex-1 min-h-0 flex flex-col gap-2.5">
                      <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
                        {MATCH_PREP_OPTIONS.map((prep) => {
                          const isArmed = activeMatchPrep === prep.id;
                          const armedPrepCost =
                            activeMatchPrep === 'none'
                              ? 0
                              : (MATCH_PREP_OPTIONS.find(
                                (p) => p.id === activeMatchPrep
                              )?.cost ?? 0);
                          const disabled =
                            !isArmed && team.funds + armedPrepCost < prep.cost;
                          const meta = PREP_VISUAL_META[prep.id];
                          const prepStep: OnboardingStepId =
                            prep.id === 'video_brief'
                              ? 'friendly_prep_video'
                              : prep.id === 'cryo_gel'
                                ? 'friendly_prep_cryo'
                                : 'friendly_prep_media';
                          const isPrepTourActive =
                            isTutorialFocusActive && onboardingStep === prepStep;
                          const prepBubbleTail =
                            prep.id === 'video_brief'
                              ? 'bottom-center'
                              : prep.id === 'cryo_gel'
                                ? 'bottom-center'
                                : 'bottom-center';
                          const prepBubblePos =
                            prep.id === 'video_brief'
                              ? 'bottom-full left-0 mb-2.5 w-[340px]'
                              : prep.id === 'cryo_gel'
                                ? 'bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-[350px]'
                                : 'bottom-full right-0 mb-2.5 w-[360px]';
                          return (
                            <div
                              key={prep.id}
                              className={`relative flex-1 min-h-0 flex flex-col ${isPrepTourActive ? 'z-30' : ''
                                }`}
                            >
                              {isPrepTourActive &&
                                renderAmeliaBubble(
                                  prepStep,
                                  prepBubbleTail,
                                  prepBubblePos
                                )}
                              <button
                                type="button"
                                aria-pressed={isArmed}
                                disabled={disabled}
                                title={
                                  isArmed
                                    ? `${prep.title}: Armed (click to disarm & refund)`
                                    : `${prep.title}: ${prep.summary}`
                                }
                                onClick={() => onActivateMatchPrep(prep.id)}
                                className={`rounded-md border overflow-hidden transition-[background-color,border-color,transform] duration-150 ease-out flex flex-col items-stretch justify-between min-h-0 h-full ${btnSpotlightCls(onboardingStep === prepStep)} ${spotlightCls(onboardingStep === prepStep)} ${isArmed
                                  ? 'bg-[#fde68a] border-[#161e29] text-[#161e29] shadow-[2px_2px_0_#0c120f]'
                                  : disabled
                                    ? 'bg-[#2b2724]/50 border-[#524942]/40 text-[#787067] cursor-not-allowed opacity-60'
                                    : 'bg-[#2b2724] border-[#524942] hover:border-[#fde68a]/80 text-[#f4efe6] cursor-pointer active:translate-y-px'
                                  }`}
                              >
                                <div className="flex-1 min-h-[72px] w-full overflow-hidden bg-[#161616]">
                                  <img
                                    src={meta.src}
                                    alt={meta.alt}
                                    className="w-full h-full object-cover object-center block"
                                  />
                                </div>
                                <div className="w-full shrink-0 flex items-center justify-between gap-2 px-2.5 py-2 border-t border-[#0c120f]/40">
                                  <div className="flex flex-col items-start min-w-0 text-left leading-snug">
                                    <span className="text-xs font-bold truncate w-full">
                                      {language === 'ja'
                                        ? PREP_VISUAL_META_JA[prep.id].name
                                        : language === 'es'
                                          ? PREP_VISUAL_META_ES[prep.id].name
                                          : meta.name}
                                    </span>
                                    <span
                                      className={`text-[11px] font-medium truncate w-full ${isArmed ? 'text-[#78350f]' : 'text-[#fde68a]'
                                        }`}
                                    >
                                      {language === 'ja'
                                        ? PREP_VISUAL_META_JA[prep.id].effect
                                        : language === 'es'
                                          ? PREP_VISUAL_META_ES[prep.id].effect
                                          : meta.effect}
                                    </span>
                                  </div>
                                  <span
                                    className={`text-xs font-bold tabular-nums shrink-0 ${isArmed
                                      ? 'text-[#161e29]'
                                      : 'text-[#ded6cc]'
                                      }`}
                                  >
                                    {isArmed
                                      ? `✓ ${tr(language, 'Armed', 'Listo', '準備済')}`
                                      : `¥${prep.cost.toLocaleString()}`}
                                  </span>
                                </div>
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onStartHalftimeMatch({
                            participatingPlayerIds: selectedLineupIds,
                            isFriendlyTutorial: isFriendlyPreMatch,
                          })
                        }
                        className={`font-display shrink-0 w-full py-3 px-5 rounded-md bg-[#e11d48] hover:bg-[#be123c] border border-[#0c120f] shadow-[0_3px_0_#0c120f] text-white font-extrabold text-[15px] tracking-tight flex items-center justify-center gap-2 cursor-pointer transition-[background-color,transform] duration-150 ease-out active:translate-y-px ${btnSpotlightCls(onboardingStep === 'friendly_prep_media')} ${spotlightCls(onboardingStep === 'friendly_prep_media')}`}
                      >
                        <Swords className="w-4 h-4" />
                        {isFriendlyPreMatch
                          ? tr(
                            language,
                            'Kickoff Practice Friendly ▶',
                            'Iniciar amistoso ▶',
                            '練習試合キックオフ ▶'
                          )
                          : tr(
                            language,
                            `Kickoff Week ${displayWeek} ▶`,
                            `Iniciar Semana ${displayWeek} ▶`,
                            `第${displayWeek}週 キックオフ ▶`
                          )}
                      </button>
                    </div>
                  </div>
                )}

                {/* PHASE C: 45' HALFTIME LOCKER ROOM */}
                {!activeMatchPlayback && halftimeState && (
                  <div className="flex-1 min-h-0 rounded-md bg-[#2b2724] sm:bg-[#36302b] text-[#f4efe6] border border-[#524942] p-3 sm:p-4 flex flex-col gap-2.5 overflow-y-auto">
                    {isPhonePortrait &&
                      onboardingStep === 'friendly_ht' &&
                      isTutorialFocusActive && (
                        <AmeliaTutorialGuide
                          variant="mobile-halftime"
                          step={onboardingStep}
                          selectedFormation={halftimeFormation}
                          selectedTactic={halftimeTactic}
                          avgStamina={squadEnergy.avgStamina}
                          opponentName={currentScheduledFixture.opponentName}
                          opponentTactic={halftimeState.opponentTactic}
                          opponentFormation={halftimeState.opponentFormation}
                          focusActive={isTutorialFocusActive}
                          onStart={() => onStartOnboarding?.()}
                          onNext={(next) => onAdvanceOnboarding?.(next)}
                          onSkip={() => onFinishOnboarding?.()}
                        />
                      )}
                    {/* 1. Clean 2-Line Broadcast Scoreboard */}
                    <div className={`shrink-0 rounded-lg bg-[#1e1b18] border border-[#524942]/80 px-3 py-2.5 space-y-2 ${spotlightCls(false)}`}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#ded6cc] font-semibold truncate">
                          <span className="text-[#fde68a] font-bold">
                            {tr(language, 'Halftime', 'Descanso', 'ハーフタイム')}
                          </span>
                          {' · '}
                          {tr(language, 'Rival:', 'Rival:', '相手:')}{' '}
                          {localizeTactic(halftimeState.opponentTactic, language)}
                          {halftimeState.opponentFormation ? ` ${halftimeState.opponentFormation}` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={toggleInstantSkip}
                          title={tr(
                            language,
                            'Toggle live 2D match playback',
                            'Alternar partido 2D en vivo',
                            '2Dライブ再生を切り替え'
                          )}
                          className={`shrink-0 px-2 py-0.5 rounded border text-[11px] font-semibold transition-[background-color,color] duration-150 ease-out cursor-pointer ${instantSkip
                            ? 'bg-[#14532d] border-[#22c55e]/60 text-[#bbf7d0]'
                            : 'bg-[#2b2724] border-[#524942] text-[#ded6cc] hover:border-[#c4bab0]'
                            }`}
                        >
                          {tr(language, 'Quick Sim:', 'Sim:', '高速:')}{' '}
                          {instantSkip ? tr(language, 'On', 'Sí', 'ON') : tr(language, 'Off', 'No', 'OFF')}
                        </button>
                      </div>

                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                        <span className="text-right font-display text-sm sm:text-base font-extrabold text-[#86efac] truncate">
                          {team.name}
                        </span>
                        <span className="px-3 py-0.5 rounded-md bg-[#f5f0e6] text-[#161e29] text-lg font-black tabular-nums leading-tight">
                          {halftimeState.halftimeGoalsFor} - {halftimeState.halftimeGoalsAgainst}
                        </span>
                        <span className="text-left font-display text-sm sm:text-base font-extrabold text-[#fda4af] truncate">
                          {currentScheduledFixture.opponentName}
                        </span>
                      </div>
                    </div>

                    {/* 2. 1st Half Match Report (Tabbed compact on mobile, expanded on desktop) */}
                    {(() => {
                      const oppMid =
                        halftimeState.scaledOpponentZones?.midfield ??
                        currentScheduledFixture.zoneRatings.midfield;
                      const estHomePoss = Math.max(
                        35,
                        Math.min(
                          68,
                          Math.round(50 + (zonePreview.midfield - oppMid) * 0.45)
                        )
                      );
                      const totalPoss = matchStats
                        ? Math.max(
                          1,
                          matchStats.homePossessionTicks +
                          matchStats.awayPossessionTicks
                        )
                        : 100;
                      const homePossPct = matchStats
                        ? Math.round(
                          (matchStats.homePossessionTicks / totalPoss) * 100
                        )
                        : estHomePoss;
                      const awayPossPct = 100 - homePossPct;
                      const homeShots = matchStats
                        ? Math.max(halftimeState.halftimeGoalsFor, matchStats.homeShots)
                        : halftimeState.halftimeGoalsFor + 3;
                      const awayShots = matchStats
                        ? Math.max(
                          halftimeState.halftimeGoalsAgainst,
                          matchStats.awayShots
                        )
                        : halftimeState.halftimeGoalsAgainst + 2;
                      const homeSaves = matchStats ? matchStats.homeSaves : 2;
                      const awaySaves = matchStats ? matchStats.awaySaves : 3;
                      const homePasses = matchStats ? matchStats.homePasses : 24;
                      const awayPasses = matchStats ? matchStats.awayPasses : 21;
                      const playerList = matchStats?.playerStats
                        ? Object.values(matchStats.playerStats)
                        : [];
                      const topRating = playerList.reduce(
                        (best, item) => Math.max(best, item.rating),
                        0
                      );

                      if (isPhonePortrait) {
                        return (
                          <div className="shrink-0 space-y-1.5">
                            {playerList.length > 0 && (
                              <div
                                role="tablist"
                                className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#1e1b18] border border-[#524942]/80"
                              >
                                <button
                                  type="button"
                                  role="tab"
                                  aria-selected={mobileHtReportTab === 'stats'}
                                  onClick={() => setMobileHtReportTab('stats')}
                                  className={`py-1 rounded-md text-xs font-bold transition-[background-color,color] duration-150 ease-out cursor-pointer ${
                                    mobileHtReportTab === 'stats'
                                      ? 'bg-[#fde68a] text-[#161e29]'
                                      : 'text-[#c4bab0]'
                                  }`}
                                >
                                  {tr(language, '1st Half Stats', 'Datos 1.ª mitad', '前半スタッツ')}
                                </button>
                                <button
                                  type="button"
                                  role="tab"
                                  aria-selected={mobileHtReportTab === 'ratings'}
                                  onClick={() => setMobileHtReportTab('ratings')}
                                  className={`py-1 rounded-md text-xs font-bold transition-[background-color,color] duration-150 ease-out cursor-pointer ${
                                    mobileHtReportTab === 'ratings'
                                      ? 'bg-[#fde68a] text-[#161e29]'
                                      : 'text-[#c4bab0]'
                                  }`}
                                >
                                  {tr(language, 'Player Ratings', 'Notas', '選手評価')}
                                </button>
                              </div>
                            )}

                            <div className="h-[80px] rounded-lg bg-[#1e1b18] border border-[#524942]/70 px-3 py-2 flex flex-col justify-center">
                              {mobileHtReportTab === 'stats' || playerList.length === 0 ? (
                                <div className="space-y-2">
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between text-xs font-semibold tabular-nums leading-none">
                                      <span className="text-[#86efac]">{homePossPct}%</span>
                                      <span className="text-[11px] text-[#c4bab0]">
                                        {tr(language, 'Possession', 'Posesión', 'ポゼッション')}
                                      </span>
                                      <span className="text-[#fda4af]">{awayPossPct}%</span>
                                    </div>
                                    <div className="h-1.5 w-full rounded-full bg-[#e11d48]/80 overflow-hidden flex">
                                      <div
                                        className="h-full bg-[#22c55e] transition-[width] duration-200 ease-out"
                                        style={{ width: `${homePossPct}%` }}
                                      />
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-3 divide-x divide-[#524942]/60 text-center tabular-nums">
                                    {[
                                      [tr(language, 'Shots', 'Tiros', 'シュート'), homeShots, awayShots],
                                      [tr(language, 'Saves', 'Atajadas', 'セーブ'), homeSaves, awaySaves],
                                      [tr(language, 'Passes', 'Pases', 'パス'), homePasses, awayPasses],
                                    ].map(([label, hv, av]) => (
                                      <div key={String(label)} className="px-2">
                                        <span className="text-[10px] text-[#c4bab0] block leading-none">{label}</span>
                                        <div className="text-xs font-bold mt-1 leading-none">
                                          <span className="text-[#86efac]">{hv}</span>
                                          <span className="text-[#64748b] mx-1">-</span>
                                          <span className="text-[#fda4af]">{av}</span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <div className="grid grid-cols-5 gap-1 text-center">
                                  {playerList.map((ps) => {
                                    const isTopPerformer = ps.rating === topRating && topRating >= 6.8;
                                    return (
                                      <button
                                        key={ps.playerId}
                                        type="button"
                                        onClick={() => onSelectFeaturedPlayer(ps.playerId)}
                                        className={`rounded-md px-1 py-1.5 cursor-pointer ${
                                          isTopPerformer ? 'bg-[#2e2412] border border-[#f59e0b]/60' : 'bg-[#2b2724]'
                                        }`}
                                      >
                                        <div className="text-[10px] font-semibold text-[#ded6cc] truncate">
                                          {ps.shortName}
                                        </div>
                                        <div className={`text-xs font-extrabold tabular-nums mt-0.5 ${isTopPerformer ? 'text-[#fde68a]' : 'text-[#86efac]'}`}>
                                          {ps.rating.toFixed(1)}
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div className="shrink-0 rounded-md bg-[#2b2724] text-[#f4efe6] border border-[#524942] p-3 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-3">
                            <div className="flex-1 min-w-[200px] space-y-1">
                              <div className="flex items-center justify-between text-xs font-semibold leading-none tabular-nums">
                                <span className="text-[#86efac]">{homePossPct}%</span>
                                <span className="text-[#c4bab0]">
                                  {tr(language, '1st half possession', 'Posesión 1.ª mitad', '前半ポゼッション')}
                                </span>
                                <span className="text-[#fda4af]">{awayPossPct}%</span>
                              </div>
                              <div className="h-2 w-full rounded-full bg-[#e11d48]/80 overflow-hidden flex">
                                <div
                                  className="h-full bg-[#22c55e] transition-[width] duration-200 ease-out"
                                  style={{ width: `${homePossPct}%` }}
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-3 divide-x divide-[#524942]/70 text-center shrink-0 tabular-nums">
                              <div className="px-3">
                                <span className="text-[#c4bab0] text-[11px] font-medium block leading-none">
                                  {tr(language, 'Shots', 'Tiros', 'シュート')}
                                </span>
                                <div className="text-xs font-bold mt-1 leading-none">
                                  <span className="text-[#86efac]">{homeShots}</span>
                                  <span className="text-[#64748b] mx-1">-</span>
                                  <span className="text-[#fda4af]">{awayShots}</span>
                                </div>
                              </div>
                              <div className="px-3">
                                <span className="text-[#c4bab0] text-[11px] font-medium block leading-none">
                                  {tr(language, 'Saves', 'Atajadas', 'セーブ')}
                                </span>
                                <div className="text-xs font-bold mt-1 leading-none">
                                  <span className="text-[#86efac]">{homeSaves}</span>
                                  <span className="text-[#64748b] mx-1">-</span>
                                  <span className="text-[#fda4af]">{awaySaves}</span>
                                </div>
                              </div>
                              <div className="px-3">
                                <span className="text-[#c4bab0] text-[11px] font-medium block leading-none">
                                  {tr(language, 'Passes', 'Pases', 'パス')}
                                </span>
                                <div className="text-xs font-bold mt-1 leading-none">
                                  <span className="text-[#86efac]">{homePasses}</span>
                                  <span className="text-[#64748b] mx-1">-</span>
                                  <span className="text-[#fda4af]">{awayPasses}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {playerList.length > 0 && (
                            <div className="grid grid-cols-5 gap-1.5 pt-2 border-t border-[#524942]/70">
                              {playerList.map((ps) => {
                                const isTopPerformer =
                                  ps.rating === topRating && topRating >= 6.8;
                                const icons = [
                                  ps.archetype ? TRAIT_VISUAL_META[ps.archetype].icon : '',
                                  ...(ps.masteryTraits ?? [])
                                    .filter((id) => id !== ps.archetype)
                                    .map((id) => TRAIT_VISUAL_META[id].icon),
                                ]
                                  .filter(Boolean)
                                  .join('');
                                const tooltip = [
                                  ps.archetype
                                    ? `Style: ${TRAIT_VISUAL_META[ps.archetype].label}`
                                    : null,
                                  ps.masteryTraits?.length
                                    ? `Traits: ${ps.masteryTraits
                                      .map((id) => TRAIT_VISUAL_META[id].label)
                                      .join(', ')}`
                                    : null,
                                ]
                                  .filter(Boolean)
                                  .join(' | ');
                                return (
                                  <button
                                    key={ps.playerId}
                                    type="button"
                                    title={tooltip || undefined}
                                    onClick={() => onSelectFeaturedPlayer(ps.playerId)}
                                    className={`rounded border px-2 py-1.5 text-[11px] text-left transition-[background-color] duration-150 ease-out cursor-pointer ${isTopPerformer
                                      ? 'bg-[#2e2412] border-[#f59e0b]/75 text-[#f4efe6]'
                                      : 'bg-[#1e1b18] hover:bg-[#25211d] border-[#524942]/70 text-[#f4efe6]'
                                      }`}
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="truncate font-semibold">
                                        #{ps.shirtNumber} {ps.shortName}
                                        {icons ? ` ${icons}` : ''}
                                      </span>
                                      <span
                                        className={`font-extrabold tabular-nums ${isTopPerformer
                                          ? 'text-[#fde68a]'
                                          : 'text-[#86efac]'
                                          }`}
                                      >
                                        {ps.rating.toFixed(1)}
                                      </span>
                                    </div>
                                    <div className="text-[10px] font-medium text-[#c4bab0] tabular-nums mt-0.5">
                                      {ps.role === 'GK'
                                        ? `${ps.saves}SV · ${ps.passesCompleted}P`
                                        : `${ps.goals}G ${ps.assists}A · ${ps.passesCompleted}P`}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* 3. Unified 2nd Half Locker Room Strategy Deck */}
                    {isPhonePortrait ? (
                      <div className="shrink-0 space-y-2">
                        <div
                          role="tablist"
                          aria-label={tr(language, '2nd half gameplan', 'Plan 2.ª mitad', '後半ゲームプラン')}
                          className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#1e1b18] border border-[#524942]/80"
                        >
                          <button
                            type="button"
                            role="tab"
                            aria-selected={mobileHtPlanTab === 'stance'}
                            onClick={() => setMobileHtPlanTab('stance')}
                            className={`py-1 rounded-md text-xs font-bold transition-[background-color,color] duration-150 ease-out cursor-pointer ${
                              mobileHtPlanTab === 'stance'
                                ? 'bg-[#fde68a] text-[#161e29]'
                                : 'text-[#c4bab0]'
                            }`}
                          >
                            {tr(language, 'Stance', 'Postura', '戦術')} · {localizeTactic(halftimeTactic, language)}
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={mobileHtPlanTab === 'shape'}
                            onClick={() => setMobileHtPlanTab('shape')}
                            className={`py-1 rounded-md text-xs font-bold transition-[background-color,color] duration-150 ease-out cursor-pointer tabular-nums ${
                              mobileHtPlanTab === 'shape'
                                ? 'bg-[#fde68a] text-[#161e29]'
                                : 'text-[#c4bab0]'
                            }`}
                          >
                            {tr(language, 'Shape', 'Forma', '陣形')} · {halftimeFormation}
                          </button>
                        </div>

                        <div className="h-[96px] w-full flex items-stretch">
                          {mobileHtPlanTab === 'stance' ? (
                            <StanceCounterSelector
                              selectedTactic={halftimeTactic}
                              opponentTactic={halftimeState.opponentTactic}
                              avgStamina={squadEnergy.avgStamina}
                              hasStrengthGym={team.unlockedFacilities.includes('strength_gym')}
                              hasCryoGel={halftimeState.activeMatchPrep === 'cryo_gel'}
                              showClues={isStoryMode}
                              isSecondHalf={true}
                              highlightButtons={isTutorialFocusActive && onboardingStep === 'friendly_ht'}
                              onSelectTactic={onSetHalftimeTactic}
                            />
                          ) : (
                            <FormationCounterSelector
                              players={activeLineup}
                              selectedFormation={halftimeFormation}
                              opponentFormation={halftimeState.opponentFormation}
                              showClues={isStoryMode}
                              compact
                              onSelectFormation={onSetHalftimeFormation}
                            />
                          )}
                        </div>

                        <button
                          type="button"
                          aria-pressed={halftimeRally}
                          onClick={onToggleHalftimeRally}
                          className={`w-full px-3 py-2 rounded-lg text-xs font-semibold border flex items-center justify-between gap-2 transition-[background-color,border-color,color] duration-150 ease-out cursor-pointer ${
                            halftimeRally
                              ? 'bg-[#fde68a] text-[#161e29] border-[#161e29]'
                              : 'bg-[#1e1b18] text-[#f4efe6] border-[#524942]'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0 truncate">
                            <Flame className={`w-4 h-4 shrink-0 ${halftimeRally ? 'text-[#b45309]' : 'text-[#fde68a]'}`} />
                            <span className="truncate font-bold">
                              {tr(language, 'Captain Rally', 'Charla capitana', '主将の鼓舞')}
                            </span>
                            <span className={`text-[11px] shrink-0 ${halftimeRally ? 'text-[#78350f]' : 'text-[#c4bab0]'}`}>
                              +{rallyPct}% · -Stamina
                            </span>
                          </span>
                          <span className={`font-bold shrink-0 ${halftimeRally ? 'text-[#161e29]' : 'text-[#fde68a]'}`}>
                            {halftimeRally
                              ? tr(language, '✓ Armed', '✓ Activa', '✓ 済')
                              : tr(language, 'Activate', 'Activar', '発動')}
                          </span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex-1 min-h-0 rounded-md bg-[#2b2724] border border-[#524942] p-3.5 flex flex-col justify-between gap-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#ded6cc]">
                          <span>{tr(language, '2nd half gameplan', 'Plan 2.ª mitad', '後半ゲームプラン')}</span>
                          <span className="text-[#fde68a] tabular-nums">
                            {localizeTactic(halftimeTactic, language)} · {halftimeFormation}
                          </span>
                        </div>

                        <div
                          className={`relative ${isTutorialFocusActive && onboardingStep === 'friendly_ht' ? 'z-30' : ''} ${spotlightCls(onboardingStep === 'friendly_ht')}`}
                        >
                          <StanceCounterSelector
                            selectedTactic={halftimeTactic}
                            opponentTactic={halftimeState.opponentTactic}
                            avgStamina={squadEnergy.avgStamina}
                            hasStrengthGym={team.unlockedFacilities.includes('strength_gym')}
                            hasCryoGel={halftimeState.activeMatchPrep === 'cryo_gel'}
                            showClues={isStoryMode}
                            isSecondHalf={true}
                            highlightButtons={isTutorialFocusActive && onboardingStep === 'friendly_ht'}
                            onSelectTactic={onSetHalftimeTactic}
                          />
                          {renderAmeliaBubble(
                            'friendly_ht',
                            'top-center',
                            'top-full left-1/2 -translate-x-1/2 mt-2.5 w-[390px]'
                          )}
                        </div>

                        <div className={spotlightCls(false)}>
                          <FormationCounterSelector
                            players={activeLineup}
                            selectedFormation={halftimeFormation}
                            opponentFormation={halftimeState.opponentFormation}
                            showClues={isStoryMode}
                            onSelectFormation={onSetHalftimeFormation}
                          />
                        </div>

                        <button
                          type="button"
                          aria-pressed={halftimeRally}
                          onClick={onToggleHalftimeRally}
                          className={`w-full px-3.5 py-2.5 rounded-md text-xs font-semibold border flex items-center justify-between gap-3 transition-[background-color,border-color,color,transform] duration-150 ease-out cursor-pointer active:translate-y-px ${spotlightCls(false)} ${halftimeRally
                            ? 'bg-[#fde68a] text-[#161e29] border-[#161e29]'
                            : 'bg-[#1e1b18] text-[#f4efe6] border-[#524942] hover:border-[#fde68a]/80'
                            }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 text-left">
                            <Flame
                              className={`w-4 h-4 shrink-0 ${halftimeRally ? 'text-[#b45309]' : 'text-[#fde68a]'
                                }`}
                            />
                            <div className="min-w-0">
                              <span className="text-[13px] font-bold block leading-tight">
                                {tr(language, "Captain's halftime rally talk", 'Charla de capitana', 'キャプテンのハーフタイム鼓舞')}
                              </span>
                              <span
                                className={`text-xs font-normal block leading-snug ${halftimeRally ? 'text-[#78350f]' : 'text-[#c4bab0]'
                                  }`}
                              >
                                {tr(
                                  language,
                                  `Trigger a +${rallyPct}% second-half surge across the squad · Costs -8 stamina`,
                                  `Activa un +${rallyPct}% en la segunda mitad para el plantel · Cuesta -8 de energía`,
                                  `後半のチーム全体を +${rallyPct}% 強化 · 消費スタミナ -8`
                                )}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`text-xs font-bold shrink-0 ${halftimeRally
                              ? 'text-[#161e29]'
                              : 'text-[#fde68a]'
                              }`}
                          >
                            {halftimeRally
                              ? tr(language, '✓ Armed', '✓ Activa', '✓ 準備済')
                              : tr(language, 'Activate', 'Activar', '発動する')}
                          </span>
                        </button>
                      </div>
                    )}

                    {/* 4. Start 2nd Half CTA */}
                    <button
                      type="button"
                      onClick={() =>
                        onFinishHalftimeMatch({
                          tactic: halftimeTactic,
                          formation: halftimeFormation,
                          captainRally: halftimeRally,
                        })
                      }
                      className={`mt-auto shrink-0 font-display w-full py-3 px-5 rounded-xl bg-[#e11d48] hover:bg-[#be123c] border border-[#0c120f] shadow-[0_3px_0_#0c120f] text-white font-extrabold text-[15px] tracking-tight cursor-pointer transition-[background-color,transform] duration-150 ease-out active:translate-y-px ${btnSpotlightCls(onboardingStep === 'friendly_ht')} ${spotlightCls(onboardingStep === 'friendly_ht')}`}
                    >
                      {tr(language, '2nd Half ▶', '2.º Tiempo ▶', '後半開始 ▶')}
                    </button>
                  </div>
                )}

                {/* PHASE D: FULL-TIME CLIPBOARD REPORT / POST-CAMPAIGN */}
                {!activeMatchPlayback && (hasPlayedMatchThisWeek || isCampaignOver || isFriendlyFullTime) && !halftimeState && (
                  <div className="flex-1 min-h-0 rounded-md bg-[#36302b] text-[#f4efe6] border border-[#524942] p-4 sm:p-5 flex flex-col justify-between gap-4">
                    {latestMatch ? (
                      <div className="flex-1 flex flex-col justify-between gap-3.5">
                        <div className="flex items-center justify-between gap-2 border-b border-[#524942]/70 pb-2.5">
                          <span className="text-[13px] font-semibold text-[#ded6cc]">
                            {tr(language, `Week ${latestMatch.week} report`, `Informe · Semana ${latestMatch.week}`, `第${latestMatch.week}週 試合レポート`)} · {latestMatch.eventName}
                          </span>
                          <span
                            className={`text-xs font-extrabold ${latestMatch.pointsEarned === 3
                              ? 'text-[#86efac]'
                              : latestMatch.pointsEarned === 1
                                ? 'text-[#fde68a]'
                                : 'text-[#fda4af]'
                              }`}
                          >
                            {latestMatch.pointsEarned === 3
                              ? tr(language, 'Victory', 'Victoria', '勝利')
                              : latestMatch.pointsEarned === 1
                                ? tr(language, 'Draw', 'Empate', '引き分け')
                                : tr(language, 'Loss', 'Derrota', '敗戦')}
                          </span>
                        </div>

                        {/* Full-Time Scoreboard Card */}
                        <div className="p-4 rounded-md bg-[#1e1b18] text-[#f4efe6] border border-[#524942] grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                          <div>
                            <span className="text-xs font-semibold text-[#86efac] block truncate">
                              {team.name}
                            </span>
                            <span className="font-display text-4xl font-black tabular-nums text-white">
                              {latestMatch.goalsFor}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-[#fde68a] tabular-nums">
                            FT
                            {latestMatch.penaltyShootout
                              ? ` (${latestMatch.penaltyShootout.ourScore}-${latestMatch.penaltyShootout.oppScore} P)`
                              : ''}
                          </span>
                          <div>
                            <span className="text-xs font-semibold text-[#fda4af] block truncate">
                              {tr(language, 'Opponent', 'Rival', '相手')}
                            </span>
                            <span className="font-display text-4xl font-black tabular-nums text-[#e2e8f0]">
                              {latestMatch.goalsAgainst}
                            </span>
                          </div>
                        </div>

                        {/* Full-Time Match Stats Box Score */}
                        {(() => {
                          const oppMid = currentScheduledFixture.zoneRatings.midfield;
                          const estHomePoss = Math.max(
                            35,
                            Math.min(
                              68,
                              Math.round(50 + (zonePreview.midfield - oppMid) * 0.45)
                            )
                          );
                          const totalPoss = matchStats
                            ? Math.max(
                              1,
                              matchStats.homePossessionTicks +
                              matchStats.awayPossessionTicks
                            )
                            : 100;
                          const homePossPct = matchStats
                            ? Math.round(
                              (matchStats.homePossessionTicks / totalPoss) * 100
                            )
                            : estHomePoss;
                          const awayPossPct = 100 - homePossPct;
                          const homeShots = matchStats
                            ? Math.max(latestMatch.goalsFor, matchStats.homeShots)
                            : latestMatch.goalsFor + 5;
                          const awayShots = matchStats
                            ? Math.max(latestMatch.goalsAgainst, matchStats.awayShots)
                            : latestMatch.goalsAgainst + 4;
                          const homeSaves = matchStats ? matchStats.homeSaves : 4;
                          const awaySaves = matchStats ? matchStats.awaySaves : 5;
                          const homePasses = matchStats ? matchStats.homePasses : 48;
                          const awayPasses = matchStats ? matchStats.awayPasses : 42;
                          const homeInts = matchStats
                            ? matchStats.homeInterceptions
                            : 6;
                          const awayInts = matchStats
                            ? matchStats.awayInterceptions
                            : 5;
                          const statList = matchStats?.playerStats
                            ? Object.values(matchStats.playerStats)
                            : [];
                          const bestRating = statList.reduce(
                            (best, item) => Math.max(best, item.rating),
                            0
                          );
                          return (
                            <div className="rounded-sm bg-[#2b2724] border border-[#524942] px-3.5 py-3 space-y-3">
                              <div className="space-y-1">
                                <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                                  <span className="text-[#86efac]">
                                    {homePossPct}%
                                  </span>
                                  <span className="text-[10px] tracking-wider text-[#b5aba0]">
                                    {tr(language, 'POSSESSION SPLIT', 'POSESIÓN', 'ポゼッション')}
                                  </span>
                                  <span className="text-[#fda4af]">{awayPossPct}%</span>
                                </div>
                                <div className="h-2 w-full rounded-sm bg-[#e11d48]/75 overflow-hidden flex border border-[#0c120f]">
                                  <div
                                    className="h-full bg-[#22c55e]"
                                    style={{ width: `${homePossPct}%` }}
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-4 gap-2 text-center font-mono text-xs">
                                <div className="rounded-sm bg-[#1e1b18] border border-[#524942] py-1.5">
                                  <span className="text-[#94a3b8] text-[9px] font-bold tracking-wider block">
                                    {tr(language, 'SHOTS', 'TIROS', 'シュート')}
                                  </span>
                                  <span className="font-black text-[#86efac]">
                                    {homeShots}
                                  </span>
                                  <span className="text-[#64748b] mx-1">-</span>
                                  <span className="font-black text-[#fda4af]">
                                    {awayShots}
                                  </span>
                                </div>
                                <div className="rounded-sm bg-[#1e1b18] border border-[#524942] py-1.5">
                                  <span className="text-[#94a3b8] text-[9px] font-bold tracking-wider block">
                                    {tr(language, 'SAVES', 'ATAJADAS', 'セーブ')}
                                  </span>
                                  <span className="font-black text-[#86efac]">
                                    {homeSaves}
                                  </span>
                                  <span className="text-[#64748b] mx-1">-</span>
                                  <span className="font-black text-[#fda4af]">
                                    {awaySaves}
                                  </span>
                                </div>
                                <div className="rounded-sm bg-[#1e1b18] border border-[#524942] py-1.5">
                                  <span className="text-[#94a3b8] text-[9px] font-bold tracking-wider block">
                                    {tr(language, 'PASSES', 'PASES', 'パス')}
                                  </span>
                                  <span className="font-black text-[#86efac]">
                                    {homePasses}
                                  </span>
                                  <span className="text-[#64748b] mx-1">-</span>
                                  <span className="font-black text-[#fda4af]">
                                    {awayPasses}
                                  </span>
                                </div>
                                <div className="rounded-sm bg-[#1e1b18] border border-[#524942] py-1.5">
                                  <span className="text-[#94a3b8] text-[9px] font-bold tracking-wider block">
                                    {tr(language, 'STEALS', 'ROBOS', 'インターセプト')}
                                  </span>
                                  <span className="font-black text-[#86efac]">
                                    {homeInts}
                                  </span>
                                  <span className="text-[#64748b] mx-1">-</span>
                                  <span className="font-black text-[#fda4af]">
                                    {awayInts}
                                  </span>
                                </div>
                              </div>

                              {statList.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-2 border-t border-[#524942]/70">
                                  {statList.map((ps) => {
                                    const isMvp =
                                      ps.rating === bestRating && bestRating >= 6.8;
                                    const tooltip = [
                                      ps.archetype
                                        ? `Style: ${TRAIT_VISUAL_META[ps.archetype].label}`
                                        : null,
                                      ps.masteryTraits?.length
                                        ? `Traits: ${ps.masteryTraits
                                          .map((id) => TRAIT_VISUAL_META[id].label)
                                          .join(', ')}`
                                        : null,
                                    ]
                                      .filter(Boolean)
                                      .join(' | ');
                                    return (
                                      <button
                                        key={ps.playerId}
                                        type="button"
                                        title={tooltip || undefined}
                                        onClick={() => onSelectFeaturedPlayer(ps.playerId)}
                                        className={`rounded-sm border px-2 py-1.5 font-mono text-[10px] text-left transition cursor-pointer ${isMvp
                                          ? 'bg-[#2e2412] border-[#f59e0b]/75 text-[#f4efe6]'
                                          : 'bg-[#1e1b18] hover:bg-[#25211d] border-[#524942] text-[#f4efe6]'
                                          }`}
                                      >
                                        <div className="flex items-center justify-between gap-1">
                                          <span className="truncate font-bold">
                                            #{ps.shirtNumber} {ps.shortName}
                                          </span>
                                          <span
                                            className={`font-black tabular-nums ${isMvp
                                              ? 'text-[#fde68a]'
                                              : 'text-[#86efac]'
                                              }`}
                                          >
                                            {ps.rating.toFixed(1)}
                                          </span>
                                        </div>
                                        <div className="text-[9px] text-[#b5aba0] tabular-nums mt-0.5">
                                          {ps.role === 'GK'
                                            ? `${ps.saves}SV · ${ps.passesCompleted}/${ps.passesAttempted}P`
                                            : `${ps.goals}G ${ps.assists}A · ${ps.passesCompleted}P ${ps.interceptions}I`}
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* Collapsible Technical Match Debrief Dropdown */}
                        <div className="rounded-sm bg-[#2b2724] border border-[#524942] overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              setShowPostMatchDebrief((prev) => !prev)
                            }
                            aria-expanded={showPostMatchDebrief}
                            className="w-full px-3.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-[#36302b] transition cursor-pointer"
                          >
                            <span className="font-mono text-[11px] font-bold uppercase text-[#fde68a] flex items-center gap-2">
                              <ClipboardList className="w-3.5 h-3.5" />
                              Amelia&apos;s Technical Match Debrief
                            </span>
                            <span className="font-mono text-[10px] font-bold text-[#d8cfc4]">
                              {showPostMatchDebrief ? '▲ Hide' : '▼ Details'}
                            </span>
                          </button>

                          {showPostMatchDebrief && (() => {
                            const debrief = buildAmeliaPostMatchDebrief(
                              latestMatch,
                              currentScheduledFixture,
                              matchStats,
                              team.players,
                              language
                            );
                            return (
                              <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#524942] bg-[#1e1b18] space-y-3">
                                <p className="font-sans text-xs font-medium text-[#f4efe6] leading-relaxed">
                                  {debrief.headline}
                                </p>

                                {debrief.zoneMeters.length > 0 && (
                                  <div className="space-y-1.5">
                                    <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-[#94a3b8] px-0.5">
                                      <span className="text-[#fda4af]">← Opponent Edge</span>
                                      <span>Zone Control</span>
                                      <span className="text-[#86efac]">{team.name} Edge →</span>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                      {debrief.zoneMeters.map((zm) => {
                                        const barPct = Math.round(
                                          Math.abs(zm.tiltRatio) * 50
                                        );
                                        return (
                                          <div
                                            key={zm.attribute}
                                            className={`px-2.5 py-2 rounded-sm border space-y-1.5 ${zm.passed
                                              ? 'bg-[#142e20]/55 border-[#22c55e]/45'
                                              : 'bg-[#4c0519]/55 border-[#e11d48]/45'
                                              }`}
                                          >
                                            <div className="flex items-center justify-between gap-1.5 font-mono text-[10px]">
                                              <span className="truncate font-bold text-[#f4efe6]">
                                                {zm.zoneLabel}
                                              </span>
                                              <div className="flex items-center gap-1 shrink-0">
                                                {zm.halftimeShift === 'flipped_for' && (
                                                  <span className="px-1 py-0.2 rounded-sm bg-[#14532d] text-[#86efac] text-[9px] font-bold">
                                                    ↑ 2H
                                                  </span>
                                                )}
                                                {zm.halftimeShift === 'flipped_against' && (
                                                  <span className="px-1 py-0.2 rounded-sm bg-[#881337] text-[#fecdd3] text-[9px] font-bold">
                                                    ↓ 2H
                                                  </span>
                                                )}
                                                <span
                                                  className={`font-black uppercase tracking-wide ${zm.passed
                                                    ? 'text-[#bbf7d0]'
                                                    : 'text-[#fecdd3]'
                                                    }`}
                                                >
                                                  {zm.verdict} {zm.passed ? '✓' : '✕'}
                                                </span>
                                              </div>
                                            </div>
                                            <div className="relative h-2 w-full rounded-sm bg-[#12100e] border border-[#3d3630] overflow-hidden">
                                              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#94a3b8]/70 z-10" />
                                              {zm.passed ? (
                                                <div
                                                  className="absolute top-0 bottom-0 left-1/2 bg-[#22c55e] rounded-r-sm transition-[width] duration-200 ease-out"
                                                  style={{ width: `${barPct}%` }}
                                                />
                                              ) : (
                                                <div
                                                  className="absolute top-0 bottom-0 right-1/2 bg-[#e11d48] rounded-l-sm transition-[width] duration-200 ease-out"
                                                  style={{ width: `${barPct}%` }}
                                                />
                                              )}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                {debrief.halftimeShiftNote && (
                                  <div className="rounded-sm bg-[#25211d] border border-[#524942] px-2.5 py-1.5 text-[11px] font-sans text-[#fde68a] leading-snug">
                                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#f59e0b] mr-1.5">
                                      2H Read:
                                    </span>
                                    {debrief.halftimeShiftNote}
                                  </div>
                                )}

                                {debrief.filmNotes.length > 0 && (
                                  <div className="space-y-1">
                                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#94a3b8] block">
                                      Court Film Notes
                                    </span>
                                    <ul className="space-y-1 text-xs font-sans text-[#e2e8f0] leading-snug">
                                      {debrief.filmNotes.map((note, idx) => (
                                        <li key={idx} className="flex items-start gap-1.5">
                                          <span className="text-[#fde68a] font-bold mt-0.5">•</span>
                                          <span>{note}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {debrief.playerCallouts.length > 0 && (
                                  <div className="space-y-1">
                                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#94a3b8] block">
                                      On-Court Callouts
                                    </span>
                                    <ul className="space-y-1 text-xs font-sans text-[#d8cfc4] leading-snug">
                                      {debrief.playerCallouts.map((callout, idx) => (
                                        <li key={idx} className="flex items-start gap-1.5">
                                          <span className="text-[#86efac] font-bold mt-0.5">›</span>
                                          <span>{callout}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                <div className="rounded-sm bg-[#16202a] border border-[#38bdf8]/40 px-2.5 py-1.5 text-[11px] font-sans text-[#bae6fd] leading-snug">
                                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#38bdf8] mr-1.5">
                                    Next Week Cue:
                                  </span>
                                  {debrief.nextPracticeFocus}
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-2.5 font-mono text-xs font-bold tabular-nums">
                          <span className="px-3 py-1 rounded-sm bg-[#2e2412] text-[#fde68a] border border-[#f59e0b]/60">
                            +{latestMatch.pointsEarned} PTS
                          </span>
                          <span className="px-3 py-1 rounded-sm bg-[#142e20] text-[#86efac] border border-[#22c55e]/60">
                            +¥{latestMatch.rewards.fundsEarned.toLocaleString()}
                          </span>
                          <span className="px-3 py-1 rounded-sm bg-[#132636] text-[#bae6fd] border border-[#38bdf8]/60">
                            +{latestMatch.rewards.fansGained.toLocaleString()}{' '}
                            {tr(language, 'SUPPORTERS', 'HINCHAS', 'サポーター')}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="font-mono text-center py-8 text-sm text-[#d8cfc4]">
                        {tr(language, 'SEASON COMPLETE', 'TEMPORADA COMPLETA', 'シーズン終了')}
                      </div>
                    )}

                    {!isCampaignOver && (
                      <div
                        className={`relative shrink-0 ${isTutorialFocusActive && isFriendlyFullTime ? 'z-30' : ''}`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (isFriendlyFullTime) {
                              onFinishOnboarding?.();
                            } else {
                              onAdvanceWeek();
                            }
                          }}
                          className={`shrink-0 font-display w-full py-3.5 px-5 rounded bg-[#1e1b18] hover:bg-[#2b2724] border-2 border-[#0c120f] shadow-[3px_3px_0_#0c120f] text-[#fde68a] font-black text-base uppercase flex items-center justify-center gap-2 cursor-pointer transition active:translate-y-0.5 ${btnSpotlightCls(isFriendlyFullTime)} ${spotlightCls(isFriendlyFullTime)}`}
                        >
                          <FastForward className="w-4 h-4" />
                          {isFriendlyFullTime
                            ? tr(language, 'Start Season ▶', 'Iniciar temporada ▶', 'シーズン開始 ▶')
                            : displayWeek >= seasonLength
                              ? tr(language, 'Finish Season', 'Cerrar temporada', 'シーズン終了')
                              : tr(
                                language,
                                `Next Week (Wk ${displayWeek + 1})`,
                                `Siguiente semana (Sem ${displayWeek + 1})`,
                                `次の週へ (第${displayWeek + 1}週)`
                              )}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
