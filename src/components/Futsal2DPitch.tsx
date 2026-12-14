import { memo, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { FastForward, Gauge } from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';
import { useViewportMode } from '../hooks/useViewportMode';
import { tr, useLanguage } from '../i18n';
import { stripDisplayEmojis } from './uiPrimitives';
import { hasCustomCharacterSprite } from './CharacterStage';
import giovannaChibiUrl from '../characters/giovanna/giovanna_chibi.webp';
import naraChibiUrl from '../characters/nara/nara_chibi.webp';
import maraChibiUrl from '../characters/Mara/mara_chibi.webp';
import sofiaChibiUrl from '../characters/sofia/sofia_chibi.webp';
import nastyaChibiUrl from '../characters/Nastya/nastya_chibi.webp';
import luciaMobEmojiUrl from '../characters/Mobs/LuciaMobEmoji.webp';
import letiziaMobEmojiUrl from '../characters/Mobs/LetiziaMobEmoji.webp';
import vittoriaMobEmojiUrl from '../characters/Mobs/VittoriaMobEmoji.webp';
import chloeMobEmojiUrl from '../characters/Mobs/ChloeMobEmoji.webp';
import gretaMobEmojiUrl from '../characters/Mobs/GretaMobEmoji.webp';

const HOME_CHIBI_FACE_MAP: Record<string, string> = {
  avatar_vance_fwd: giovannaChibiUrl,
  avatar_silva_fwd: naraChibiUrl,
  avatar_aoyama_def: maraChibiUrl,
  avatar_sofia_def: sofiaChibiUrl,
  avatar_takahashi_def: sofiaChibiUrl,
  avatar_lindqvist_gk: nastyaChibiUrl,
};

function resolveBossMobEmojiUrl(eventName: string): string | null {
  const lower = eventName.toLowerCase();
  if (lower.includes('san telmo')) return luciaMobEmojiUrl;
  if (lower.includes('estrela')) return letiziaMobEmojiUrl;
  if (lower.includes('bastione')) return vittoriaMobEmojiUrl;
  if (lower.includes('clairmont')) return chloeMobEmojiUrl;
  if (lower.includes('kronstadt')) return gretaMobEmojiUrl;
  return null;
}
import type {
  FormationType,
  OpponentZoneRatings,
  Player,
  PlayerTraitId,
  TacticalStyle,
} from '../types';
import {
  assignPlayersToAnchors,
  formatLiveScheduledShotBubble,
  formatMatchClock,
  getFormationAnchors,
  getLatestMatchFeed,
  hashSeed,
  isLiveMatchSystemLog,
  MAX_VISIBLE_MATCH_BUBBLES,
  moveToward,
  normalizeFutsalFormation,
  SPEED_OPTIONS,
  type ActiveFutsalPlay,
  type AttackCutPattern,
  type CageWallHit,
  type DefenderRunLane,
  type DribbleIntent,
  type FeedEntry,
  type FutsalFormationKey,
  type FutsalPlayType,
  type OneTouchIntent,
  type ScheduledLogEvent,
  type SpeedMultiplier,
} from './futsal/pitchTypes';
import {
  buildPitchSlotProfiles,
  buildScheduledEvents,
  computeLivePlayerMatchRating,
  computeSquadCirculationChemistry,
  createInitialHomePlayerStats,
  getChemistryLookaheadTicks,
  getSlotTraitTier,
  isClutchMomentActive,
  NEUTRAL_PITCH_PERSONALITY,
  resolvePlayerArchetype,
  resolvePlayerPitchPersonality,
  TRAIT_VISUAL_META,
  type PitchPersonalityProfile,
  type PitchSlotProfile,
  type PlayerMatchStatLine,
} from './futsal/pitchPersonality';
import {
  applyPassExecutionVariance,
  CAGE_BOUNDS,
  computeBallLaunchVelocity,
  computeCarrierBallPosition,
  computeFrontalEscapeTarget,
  computePassFlightDuration,
  computePassLaneMargin,
  computeTargetSpellPasses,
  evaluateOneTouchWindow,
  evaluatePassFlightSafety,
  evaluateShotZone,
  findBoxExtraPassSlot,
  isCarrierThroughOnGoal,
  isPassLaneBlocked,
  isTeammateBetterPositionedForGoal,
  pickKickoffReceiverSlot,
  PLAYER_COURT_BOUNDS,
  resolveAutonomousShotEvent,
  resolveCarrierFrontalCollision,
  resolveFrontalDispossession,
  selectLooseBallChaserSlot,
  stepCageBallPhysics,
  steerWithInertia,
} from './futsal/pitchPhysics';
import {
  chooseUtilityPassOrCarry,
  computeCarrierLaneOpeningDribble,
  computeGkAttackBuildUpPos,
  computeReceptionDecisionCooldown,
  detectPivotBackToGoal,
  evaluateBestDribbleOption,
  findLeadingPassIntoSpace,
  pickBestGkDistributionSlot,
  resolve1v1FeintDuel,
  scorePassCandidate,
  selectBestClearanceTarget,
  selectOpenPassTarget,
  shouldPassBackToGk,
  unmarkToOpenPassingLane,
  type DribbleOptionResult,
  type Duel1v1Resolution,
} from './futsal/pitchPassing';
import {
  applyFutsalRotationSwap,
  assignDynamicAttackZones,
  assignDynamicDefenseZones,
  assignDynamicManMarks,
  assignOffBallIntents,
  chooseDefenderRunLane,
  classifyAttackingCutPattern,
  computeAngledAttackTarget,
  computeFarPostTapInTarget,
  computeFutsalAttackTarget,
  computeFutsalDefenseTarget,
  computePlayRoleTarget,
  computeTrapEscapeTarget,
  detectTouchlineTrapEscape,
  findBestOffBallPocket,
  initiateFutsalPlay,
  pickDefenseCoverSlot,
  pickEnemyHalfCirculationCut,
  pickMostAdvancedTeammate,
  scoreOffBallSpace,
  type OffBallIntent,
  type TouchlineTrapEscapeState,
} from './futsal/pitchTactics';

export {
  MAX_VISIBLE_MATCH_BUBBLES,
  getLatestMatchFeed,
  isLiveMatchSystemLog,
  formatLiveScheduledShotBubble,
  normalizeFutsalFormation,
  TRAIT_VISUAL_META,
  NEUTRAL_PITCH_PERSONALITY,
  resolvePlayerPitchPersonality,
  getSlotTraitTier,
  isClutchMomentActive,
  resolvePlayerArchetype,
  buildPitchSlotProfiles,
  computeSquadCirculationChemistry,
  getChemistryLookaheadTicks,
  computeLivePlayerMatchRating,
  createInitialHomePlayerStats,
  buildScheduledEvents,
  computeTargetSpellPasses,
  isPassLaneBlocked,
  computePassLaneMargin,
  computePassFlightDuration,
  evaluatePassFlightSafety,
  computeCarrierBallPosition,
  CAGE_BOUNDS,
  PLAYER_COURT_BOUNDS,
  stepCageBallPhysics,
  computeBallLaunchVelocity,
  resolveCarrierFrontalCollision,
  resolveFrontalDispossession,
  computeFrontalEscapeTarget,
  selectLooseBallChaserSlot,
  evaluateShotZone,
  pickKickoffReceiverSlot,
  findBoxExtraPassSlot,
  resolveAutonomousShotEvent,
  applyPassExecutionVariance,
  evaluateOneTouchWindow,
  steerWithInertia,
  pickMostAdvancedTeammate,
  pickDefenseCoverSlot,
  computeFutsalDefenseTarget,
  classifyAttackingCutPattern,
  applyFutsalRotationSwap,
  pickEnemyHalfCirculationCut,
  initiateFutsalPlay,
  computePlayRoleTarget,
  resolve1v1FeintDuel,
  type Duel1v1Resolution,
  assignDynamicAttackZones,
  assignDynamicDefenseZones,
  assignDynamicManMarks,
  findLeadingPassIntoSpace,
  selectOpenPassTarget,
  detectPivotBackToGoal,
  computeReceptionDecisionCooldown,
  scorePassCandidate,
  evaluateBestDribbleOption,
  chooseUtilityPassOrCarry,
  unmarkToOpenPassingLane,
  computeCarrierLaneOpeningDribble,
  isCarrierThroughOnGoal,
  isTeammateBetterPositionedForGoal,
  detectTouchlineTrapEscape,
  computeTrapEscapeTarget,
  computeGkAttackBuildUpPos,
  shouldPassBackToGk,
  pickBestGkDistributionSlot,
  selectBestClearanceTarget,
  chooseDefenderRunLane,
  assignOffBallIntents,
  scoreOffBallSpace,
  findBestOffBallPocket,
  computeFarPostTapInTarget,
  computeAngledAttackTarget,
  computeFutsalAttackTarget,
};

export type {
  FutsalFormationKey,
  PitchPersonalityProfile,
  PitchSlotProfile,
  PlayerMatchStatLine,
  CageWallHit,
  OneTouchIntent,
  AttackCutPattern,
  FutsalPlayType,
  ActiveFutsalPlay,
  DribbleIntent,
  DribbleOptionResult,
  DefenderRunLane,
  TouchlineTrapEscapeState,
  OffBallIntent,
};

interface SimEngineState {
  progress: number;
  clockMinutes: number;
  homePos: { x: number; y: number }[];
  awayPos: { x: number; y: number }[];
  homeVel: { vx: number; vy: number }[];
  awayVel: { vx: number; vy: number }[];
  homeRoleMap: number[];
  awayRoleMap: number[];
  closestHomeDefIdx: number;
  closestAwayDefIdx: number;
  ball: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    mode: 'carry' | 'pass' | 'loose' | 'shot' | 'celebrate';
    ownerSide: 'home' | 'away';
    ownerSlot: number;
    targetSide: 'home' | 'away';
    targetSlot: number;
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    flightT: number;
    flightDurationSecs: number;
    passAgeSecs: number;
    wallBounced: boolean;
    looseGraceSide: 'home' | 'away';
    looseGraceSlot: number;
    looseGraceSecs: number;
    loosePickupLockSecs: number;
    looseAgeSecs: number;
    shotOutcome: 'none' | 'home_goal' | 'opp_goal' | 'save' | 'parry' | 'wide';
    pendingLogEvent: ScheduledLogEvent | null;
    clearTarget: { x: number; y: number } | null;
    faceX: number;
    faceY: number;
  };
  frontalContactSecs: number;
  frontalImmunitySecs: number;
  attackAdvance: number; // 0 = build-up from back, 0.5 = midfield, 1.0 = final third
  spellPassCount: number;
  targetSpellPasses: number;
  rotationPhase: number;
  lastPasserSlot: number;
  lastPasserSide: 'home' | 'away' | null;
  overlapBoostSecs: number;
  counterBreakSecs: number;
  defTransitionSecs: number;
  lastOwnerSide: 'home' | 'away';
  homeMarkMap: number[];
  awayMarkMap: number[];
  buildUpSecs: number;
  gkTouchedInOwnHalf: boolean;
  cierreSurgeSlot: number | null;
  cierreSurgeSecs: number;
  cierreSurgeLane: DefenderRunLane;
  oneTwoPasserSlot: number | null;
  oneTwoSecs: number;
  cutPattern: AttackCutPattern;
  cutOriginY: number;
  activePlay: ActiveFutsalPlay | null;
  playCooldownSecs: number;
  carrierDribbleTarget: { x: number; y: number } | null;
  carrierDribbleIntent: DribbleIntent;
  carrierDribbleSpeedMult: number;
  carrierDribbleSecs: number;
  duelWrongFootSide: 'home' | 'away' | null;
  duelWrongFootSlot: number;
  duelWrongFootTarget: { x: number; y: number } | null;
  duelWrongFootSecs: number;
  duelDefReadSecs: number;
  duelCooldownSecs: number;
  rivalDialogueCooldownSecs: number;
  pendingRivalSkipEvent: {
    playerId: string;
    trigger: 'rival_skip' | 'rival_ignored' | 'open_net_ignored' | 'duo_pass';
    key: number;
  } | null;
  shotMissDialogueCooldownSecs: number;
  pendingShotMissEvent: {
    playerId: string;
    key: number;
  } | null;
  dribbleWinDialogueCooldownSecs: number;
  pendingDribbleWinEvent: {
    playerId: string;
    key: number;
  } | null;
  tackleWinDialogueCooldownSecs: number;
  pendingTackleWinEvent: {
    playerId: string;
    key: number;
  } | null;
  keeperSaveDialogueCooldownSecs: number;
  pendingKeeperSaveEvent: {
    playerId: string;
    key: number;
  } | null;
  pivotLayoffPending: boolean;
  oneTouchPending: OneTouchIntent;
  decisionCooldownSecs: number;
  celebrationSecs: number;
  callout: { text: string; cls: string; ttlSecs: number } | null;
  liveGoalsFor: number;
  liveGoalsAgainst: number;
  triggeredEventIds: Set<string>;
  feed: FeedEntry[];
  stepCounter: number;
  lastAutoLogMinute: number;
  simTimeSecs: number;
  carrySecs: number;
  dueEventId: string | null;
  dueEventWaitSecs: number;
  offBallCacheKey: string;
  offBallCacheTime: number;
  offBallTargets: Record<
    number,
    { targetX: number; targetY: number; speedMult: number }
  >;
  homeTraitPulse: { color: string; ttlSecs: number; maxTtl: number }[];
  awayTraitPulse: { color: string; ttlSecs: number; maxTtl: number }[];
  passLineColor: string;
  stats: LiveMatchStats;
}

export interface LiveMatchStats {
  homePossessionTicks: number;
  awayPossessionTicks: number;
  homeShots: number;
  awayShots: number;
  homeSaves: number;
  awaySaves: number;
  homePasses: number;
  awayPasses: number;
  homeInterceptions: number;
  awayInterceptions: number;
  playerStats?: Record<string, PlayerMatchStatLine>;
}

type AssignedAnchorList = ReturnType<typeof assignPlayersToAnchors>;
type AwayAnchorList = ReturnType<typeof getFormationAnchors>;

const SLOT_INDICES = [0, 1, 2, 3, 4] as const;
const TURF_STRIPES = [0, 1, 2, 3, 4, 5, 6, 7] as const;

const PitchCourtSvg = memo(function PitchCourtSvg({
  eventName,
  homeAnchors,
  awayAnchors,
  homeProfiles,
  passLineRef,
  ballGroupRef,
  awayGroupRefs,
  awayTraitRingRefs,
  awayRingRefs,
  homeGroupRefs,
  homeTraitRingRefs,
  homeRingRefs,
  vertical = false,
}: {
  eventName: string;
  homeAnchors: AssignedAnchorList;
  awayAnchors: AwayAnchorList;
  homeProfiles: PitchSlotProfile[];
  passLineRef: MutableRefObject<SVGLineElement | null>;
  ballGroupRef: MutableRefObject<SVGGElement | null>;
  awayGroupRefs: MutableRefObject<(SVGGElement | null)[]>;
  awayTraitRingRefs: MutableRefObject<(SVGCircleElement | null)[]>;
  awayRingRefs: MutableRefObject<(SVGCircleElement | null)[]>;
  homeGroupRefs: MutableRefObject<(SVGGElement | null)[]>;
  homeTraitRingRefs: MutableRefObject<(SVGCircleElement | null)[]>;
  homeRingRefs: MutableRefObject<(SVGCircleElement | null)[]>;
  vertical?: boolean;
}) {
  const awayEmojiUrl = resolveBossMobEmojiUrl(eventName);

  return (
    <svg
      viewBox={vertical ? '0 0 260 520' : '0 0 520 260'}
      className="w-full h-full block select-none"
      role="img"
      aria-label="Live 2D futsal match view"
    >
      <g transform={vertical ? 'translate(0, 520) rotate(-90)' : undefined}>
      {/* Futsal Turf & Alternating Stripes */}
      <rect width="520" height="260" fill="#064e3b" />
      {TURF_STRIPES.map((i) => (
        <rect
          key={i}
          x={i * 65}
          y={0}
          width={65}
          height={260}
          fill={i % 2 === 0 ? '#065f46' : '#047857'}
          fillOpacity={0.35}
        />
      ))}

      {/* Court Lines */}
      <rect
        x="18"
        y="14"
        width="484"
        height="232"
        rx="6"
        fill="none"
        stroke="#d1fae5"
        strokeOpacity="0.65"
        strokeWidth="2"
      />
      <line
        x1="260"
        y1="14"
        x2="260"
        y2="246"
        stroke="#d1fae5"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <circle
        cx="260"
        cy="130"
        r="34"
        fill="none"
        stroke="#d1fae5"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <circle cx="260" cy="130" r="3" fill="#d1fae5" fillOpacity="0.8" />

      {/* Penalty Arcs & Goals */}
      <path
        d="M 18 72 A 58 58 0 0 1 18 188"
        fill="none"
        stroke="#d1fae5"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <path
        d="M 502 72 A 58 58 0 0 0 502 188"
        fill="none"
        stroke="#d1fae5"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <rect
        x="6"
        y="102"
        width="12"
        height="56"
        fill="#10b981"
        fillOpacity="0.25"
        stroke="#f8fafc"
        strokeWidth="2"
      />
      <rect
        x="502"
        y="102"
        width="12"
        height="56"
        fill="#f43f5e"
        fillOpacity="0.25"
        stroke="#f8fafc"
        strokeWidth="2"
      />

      {/* Pass / Shot Trajectory Line */}
      <line
        ref={passLineRef}
        stroke="#fef08a"
        strokeOpacity="0.45"
        strokeWidth="1.75"
        strokeDasharray="4 4"
      />

      {/* Away Players */}
      {SLOT_INDICES.map((idx) => {
        const role = awayAnchors[idx]?.role ?? 'MID';
        return (
          <g
            key={`away-${idx}`}
            ref={(el) => {
              awayGroupRefs.current[idx] = el;
            }}
          >
            <circle
              ref={(el) => {
                awayTraitRingRefs.current[idx] = el;
              }}
              r={awayEmojiUrl ? '15.5' : '13'}
              fill="none"
              stroke="#fde047"
              strokeWidth="2"
              style={{ display: 'none' }}
            />
            <circle
              ref={(el) => {
                awayRingRefs.current[idx] = el;
              }}
              r={awayEmojiUrl ? '16.5' : '12.5'}
              fill="none"
              stroke="#fef08a"
              strokeOpacity="0.85"
              strokeWidth="1.5"
            />
            {awayEmojiUrl ? (
              <g transform={vertical ? 'rotate(90)' : undefined}>
                <ellipse
                  cx="0"
                  cy="12.5"
                  rx="9.5"
                  ry="3"
                  fill="#000000"
                  fillOpacity="0.32"
                />
                <image
                  href={awayEmojiUrl}
                  x="-14"
                  y="-14"
                  width="28"
                  height="28"
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            ) : (
              <g transform={vertical ? 'rotate(90)' : undefined}>
                <circle
                  r="9.5"
                  fill={role === 'GK' ? '#7c3aed' : '#e11d48'}
                  stroke="#ffe4e6"
                  strokeWidth="1.75"
                />
                <text
                  y="3"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="800"
                  fill="#ffffff"
                >
                  {idx === 0 ? 1 : idx + 5}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Home Players */}
      {SLOT_INDICES.map((idx) => {
        const anchor = homeAnchors[idx]!;
        const prof = homeProfiles[idx]!;
        const archMeta = TRAIT_VISUAL_META[prof.archetype];
        const chibiUrl = HOME_CHIBI_FACE_MAP[anchor.player.avatarKey ?? ''];
        const lastName = anchor.player.name.split(' ').pop() ?? anchor.player.name;
        return (
          <g
            key={anchor.player.id}
            ref={(el) => {
              homeGroupRefs.current[idx] = el;
            }}
          >
            <title>{`#${anchor.player.shirtNumber ?? '?'} ${anchor.player.name}`}</title>
            <circle
              ref={(el) => {
                homeTraitRingRefs.current[idx] = el;
              }}
              r={chibiUrl ? '15.5' : '13'}
              fill="none"
              stroke="#fde047"
              strokeWidth="2.2"
              style={{ display: 'none' }}
            />
            <circle
              ref={(el) => {
                homeRingRefs.current[idx] = el;
              }}
              r={chibiUrl ? '16.5' : '14'}
              fill="none"
              stroke="#fef08a"
              strokeOpacity="0.9"
              strokeWidth="1.75"
            />
            {anchor.player.isCaptain && (
              <circle
                r={chibiUrl ? '14.5' : '12'}
                fill="none"
                stroke="#fbbf24"
                strokeOpacity="0.85"
                strokeWidth="1.5"
                strokeDasharray="3 2"
              />
            )}
            {chibiUrl ? (
              <g transform={vertical ? 'rotate(90)' : undefined}>
                <ellipse
                  cx="0"
                  cy="12.5"
                  rx="9.5"
                  ry="3"
                  fill="#000000"
                  fillOpacity="0.32"
                />
                <image
                  href={chibiUrl}
                  x="-14"
                  y="-14"
                  width="28"
                  height="28"
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            ) : (
              <g transform={vertical ? 'rotate(90)' : undefined}>
                <circle
                  r="10"
                  fill={anchor.role === 'GK' ? '#d97706' : '#0ea5e9'}
                  stroke="#f8fafc"
                  strokeWidth="2"
                />
                <circle
                  cx="8"
                  cy="-8"
                  r="3.2"
                  fill={archMeta.color}
                  stroke="#0c120f"
                  strokeWidth="1"
                />
                <text
                  y="3"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="900"
                  fill="#ffffff"
                >
                  {anchor.player.shirtNumber ?? '?'}
                </text>
                <text
                  y="20"
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="700"
                  fill="#ecfdf5"
                  stroke="#022c22"
                  strokeWidth="2.5"
                  paintOrder="stroke"
                >
                  {lastName}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Futsal Ball */}
      <g ref={ballGroupRef}>
        <circle r="6.5" fill="#000000" fillOpacity="0.35" cy="2" />
        <circle
          r="5.5"
          fill="#fef08a"
          stroke="#0f172a"
          strokeWidth="1.5"
        />
      </g>
      </g>
    </svg>
  );
});

export function Futsal2DPitch({
  half,
  eventName,
  teamName,
  players,
  seenStorySceneIds = [],
  week = 1,
  ourFormation,
  ourTactic,
  oppFormation,
  oppTactic,
  ourZones,
  oppZones,
  startGoalsFor,
  startGoalsAgainst,
  endGoalsFor,
  endGoalsAgainst,
  logs,
  instantSkip,
  onToggleInstantSkip,
  onSelectFeaturedPlayer,
  onGoalScored,
  onOpponentGoal,
  onKeeperSave,
  onRivalPassSkipped,
  onShotMissed,
  onDribbleWon,
  onTackleWon,
  initialStats,
  onComplete,
}: {
  half: 1 | 2;
  eventName: string;
  teamName: string;
  players: Player[];
  seenStorySceneIds?: string[];
  week?: number;
  ourFormation: FormationType;
  ourTactic: TacticalStyle | string;
  oppFormation?: FormationType;
  oppTactic: TacticalStyle;
  ourZones?: OpponentZoneRatings;
  oppZones?: OpponentZoneRatings;
  startGoalsFor: number;
  startGoalsAgainst: number;
  endGoalsFor: number;
  endGoalsAgainst: number;
  logs: string[];
  instantSkip: boolean;
  onToggleInstantSkip: () => void;
  onSelectFeaturedPlayer?: (playerId: string) => void;
  onGoalScored?: (scorerId: string) => void;
  onOpponentGoal?: () => void;
  onKeeperSave?: (keeperId: string) => void;
  onRivalPassSkipped?: (event: {
    playerId: string;
    trigger: 'rival_skip' | 'rival_ignored' | 'open_net_ignored' | 'duo_pass';
  }) => void;
  onShotMissed?: (playerId: string) => void;
  onDribbleWon?: (playerId: string) => void;
  onTackleWon?: (playerId: string) => void;
  initialStats?: LiveMatchStats;
  onComplete: (stats: LiveMatchStats) => void;
}) {
  const [speedMultiplier, setSpeedMultiplier] = useState<SpeedMultiplier>(1);
  const lastFeedCountRef = useRef<number>(0);
  const lastRivalSkipKeyRef = useRef<number>(0);
  const lastShotMissKeyRef = useRef<number>(0);
  const lastDribbleWinKeyRef = useRef<number>(0);
  const lastTackleWinKeyRef = useRef<number>(0);
  const lastKeeperSaveKeyRef = useRef<number>(0);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onSelectFeaturedRef = useRef(onSelectFeaturedPlayer);
  onSelectFeaturedRef.current = onSelectFeaturedPlayer;
  const onGoalScoredRef = useRef(onGoalScored);
  onGoalScoredRef.current = onGoalScored;
  const onOpponentGoalRef = useRef(onOpponentGoal);
  onOpponentGoalRef.current = onOpponentGoal;
  const onKeeperSaveRef = useRef(onKeeperSave);
  onKeeperSaveRef.current = onKeeperSave;
  const onRivalPassSkippedRef = useRef(onRivalPassSkipped);
  onRivalPassSkippedRef.current = onRivalPassSkipped;
  const onShotMissedRef = useRef(onShotMissed);
  onShotMissedRef.current = onShotMissed;
  const onDribbleWonRef = useRef(onDribbleWon);
  onDribbleWonRef.current = onDribbleWon;
  const onTackleWonRef = useRef(onTackleWon);
  onTackleWonRef.current = onTackleWon;

  const homeAnchors = useMemo(
    () =>
      assignPlayersToAnchors(
        players.slice(0, 5),
        getFormationAnchors(ourFormation, 'home', ourTactic)
      ),
    [players, ourFormation, ourTactic]
  );

  const awayAnchors = useMemo(
    () => getFormationAnchors(oppFormation, 'away', oppTactic),
    [oppFormation, oppTactic]
  );

  const scheduledEvents = useMemo(
    () => buildScheduledEvents(logs, half),
    [logs, half]
  );

  const baseSeed = useMemo(
    () => hashSeed(`${eventName}_${half}_${logs.join('|')}`),
    [eventName, half, logs]
  );

  const cleanOppName = useMemo(
    () => eventName.replace(/^.*?\bvs\s+/i, '').trim() || eventName,
    [eventName]
  );

  const startClock = half === 1 ? 0 : 45;
  const endClock = half === 1 ? 45 : 90;

  const resolvedHomeZones = useMemo<OpponentZoneRatings>(() => {
    if (ourZones) return ourZones;
    return { attack: 48, midfield: 48, defense: 48, pace: 48 };
  }, [ourZones]);

  const resolvedAwayZones = useMemo<OpponentZoneRatings>(() => {
    if (oppZones) return oppZones;
    return { attack: 45, midfield: 45, defense: 45, pace: 45 };
  }, [oppZones]);

  const homeProfiles = useMemo(
    () =>
      buildPitchSlotProfiles({
        side: 'home',
        anchors: homeAnchors,
        zones: resolvedHomeZones,
        seenStorySceneIds,
        week,
      }),
    [homeAnchors, resolvedHomeZones, seenStorySceneIds, week]
  );

  const awayProfiles = useMemo(
    () =>
      buildPitchSlotProfiles({
        side: 'away',
        anchors: awayAnchors,
        zones: resolvedAwayZones,
      }),
    [awayAnchors, resolvedAwayZones]
  );

  const homeChemistry = useMemo(
    () => computeSquadCirculationChemistry(homeProfiles),
    [homeProfiles]
  );

  const awayChemistry = useMemo(
    () => computeSquadCirculationChemistry(awayProfiles),
    [awayProfiles]
  );

  // Initialize continuous physics state
  const simRef = useRef<SimEngineState | null>(null);
  if (!simRef.current) {
    const kickSide: 'home' | 'away' = half === 1 ? 'home' : 'away';
    const initialHomePos = homeAnchors.map((a, idx) => {
      if (idx === 0) return { x: a.defX, y: a.y };
      if (kickSide === 'home' && idx === 4) return { x: 256, y: 130 };
      const maxHomeX = kickSide === 'home' ? 236 : 220;
      return {
        x: Math.min(maxHomeX, Math.round(a.defX + (a.midX - a.defX) * 0.55)),
        y: a.y,
      };
    });
    const initialAwayPos = awayAnchors.map((a, idx) => {
      if (idx === 0) return { x: a.defX, y: a.y };
      if (kickSide === 'away' && idx === 4) return { x: 264, y: 130 };
      const minAwayX = kickSide === 'away' ? 284 : 300;
      return {
        x: Math.max(minAwayX, Math.round(a.defX + (a.midX - a.defX) * 0.55)),
        y: a.y,
      };
    });
    const initialKickoffSlot = pickKickoffReceiverSlot(
      kickSide === 'home' ? homeProfiles : awayProfiles,
      4
    );
    const initialRecv =
      (kickSide === 'home' ? initialHomePos : initialAwayPos)[
      initialKickoffSlot
      ] ?? (kickSide === 'home' ? initialHomePos : initialAwayPos)[1]!;
    const kickOffMidDiff =
      kickSide === 'home'
        ? resolvedHomeZones.midfield - resolvedAwayZones.midfield
        : resolvedAwayZones.midfield - resolvedHomeZones.midfield;

    const kickoffEvents = scheduledEvents.filter(
      (e) => e.triggerClock <= startClock + 0.05
    );
    const triggered = new Set<string>(kickoffEvents.map((e) => e.id));
    const initialFeed: FeedEntry[] = kickoffEvents
      .filter((e) => isLiveMatchSystemLog(e.text))
      .map((e) => ({
        id: e.id,
        minute: e.displayMinute,
        text: e.text,
        kind: e.kind,
      }));

    const initialKickVel = computeBallLaunchVelocity(
      { x: 260, y: 130 },
      initialRecv,
      0.54,
      0.72,
      115,
      480
    );

    const basePlayerStats = createInitialHomePlayerStats(homeProfiles);
    if (kickSide === 'home') {
      const kickPid = homeProfiles[4]?.playerId;
      if (kickPid && basePlayerStats[kickPid]) {
        basePlayerStats[kickPid].passesAttempted = 1;
      }
    }
    if (initialStats?.playerStats) {
      for (const [pid, line] of Object.entries(initialStats.playerStats)) {
        basePlayerStats[pid] = {
          ...line,
          liveStaminaPct: basePlayerStats[pid]?.liveStaminaPct ?? line.liveStaminaPct,
        };
      }
    }

    simRef.current = {
      progress: 0,
      clockMinutes: startClock,
      homePos: initialHomePos,
      awayPos: initialAwayPos,
      homeVel: Array.from({ length: 5 }, () => ({ vx: 0, vy: 0 })),
      awayVel: Array.from({ length: 5 }, () => ({ vx: 0, vy: 0 })),
      homeRoleMap: [0, 1, 2, 3, 4],
      awayRoleMap: [0, 1, 2, 3, 4],
      closestHomeDefIdx: 4,
      closestAwayDefIdx: 4,
      ball: {
        x: 260,
        y: 130,
        vx: initialKickVel.vx,
        vy: initialKickVel.vy,
        mode: 'pass',
        ownerSide: kickSide,
        ownerSlot: 4,
        targetSide: kickSide,
        targetSlot: initialKickoffSlot,
        fromX: 260,
        fromY: 130,
        toX: initialRecv.x,
        toY: initialRecv.y,
        flightT: 0,
        flightDurationSecs: 0.54,
        passAgeSecs: 0,
        wallBounced: false,
        looseGraceSide: kickSide,
        looseGraceSlot: 4,
        looseGraceSecs: 0.14,
        loosePickupLockSecs: 0,
        looseAgeSecs: 0,
        shotOutcome: 'none',
        pendingLogEvent: null,
        clearTarget: null,
        faceX: kickSide === 'home' ? 1 : -1,
        faceY: 0,
      },
      frontalContactSecs: 0,
      frontalImmunitySecs: 0,
      attackAdvance: 0.28,
      spellPassCount: 1,
      targetSpellPasses: computeTargetSpellPasses(
        kickSide === 'home' ? ourTactic : oppTactic,
        kickSide === 'home' ? oppTactic : ourTactic,
        false,
        baseSeed % 100,
        kickOffMidDiff
      ),
      rotationPhase: 0,
      lastPasserSide: kickSide,
      lastPasserSlot: 4,
      overlapBoostSecs: 0,
      counterBreakSecs: 0,
      defTransitionSecs: 0,
      lastOwnerSide: kickSide,
      homeMarkMap: [0, 4, 3, 2, 1],
      awayMarkMap: [0, 4, 3, 2, 1],
      buildUpSecs: 0,
      gkTouchedInOwnHalf: false,
      cierreSurgeSlot: null,
      cierreSurgeSecs: 0,
      cierreSurgeLane: 'none',
      oneTwoPasserSlot: null,
      oneTwoSecs: 0,
      cutPattern: 'none',
      cutOriginY: 130,
      activePlay: null,
      playCooldownSecs: 0,
      carrierDribbleTarget: null,
      carrierDribbleIntent: 'none',
      carrierDribbleSpeedMult: 1,
      carrierDribbleSecs: 0,
      duelWrongFootSide: null,
      duelWrongFootSlot: -1,
      duelWrongFootTarget: null,
      duelWrongFootSecs: 0,
      duelDefReadSecs: 0,
      duelCooldownSecs: 0,
      rivalDialogueCooldownSecs: 2,
      pendingRivalSkipEvent: null,
      shotMissDialogueCooldownSecs: 1,
      pendingShotMissEvent: null,
      dribbleWinDialogueCooldownSecs: 2,
      pendingDribbleWinEvent: null,
      tackleWinDialogueCooldownSecs: 2,
      pendingTackleWinEvent: null,
      keeperSaveDialogueCooldownSecs: 0,
      pendingKeeperSaveEvent: null,
      pivotLayoffPending: false,
      oneTouchPending: 'none',
      decisionCooldownSecs: 0.45,
      celebrationSecs: 0,
      callout: null,
      liveGoalsFor: startGoalsFor,
      liveGoalsAgainst: startGoalsAgainst,
      triggeredEventIds: triggered,
      feed: initialFeed,
      stepCounter: 1,
      lastAutoLogMinute: half === 1 ? 1 : 46,
      simTimeSecs: 0,
      carrySecs: 0,
      dueEventId: null,
      dueEventWaitSecs: 0,
      offBallCacheKey: '',
      offBallCacheTime: -1,
      offBallTargets: {},
      homeTraitPulse: Array.from({ length: 5 }, () => ({
        color: '#fde047',
        ttlSecs: 0,
        maxTtl: 0.7,
      })),
      awayTraitPulse: Array.from({ length: 5 }, () => ({
        color: '#fde047',
        ttlSecs: 0,
        maxTtl: 0.7,
      })),
      passLineColor: '#fef08a',
      stats: initialStats
        ? { ...initialStats, playerStats: basePlayerStats }
        : {
          homePossessionTicks: 1,
          awayPossessionTicks: 1,
          homeShots: 0,
          awayShots: 0,
          homeSaves: 0,
          awaySaves: 0,
          homePasses: 0,
          awayPasses: 0,
          homeInterceptions: 0,
          awayInterceptions: 0,
          playerStats: basePlayerStats,
        },
    };
  }

  const [, setRenderTick] = useState(0);
  const awayGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const awayRingRefs = useRef<(SVGCircleElement | null)[]>([]);
  const awayTraitRingRefs = useRef<(SVGCircleElement | null)[]>([]);
  const homeGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const homeRingRefs = useRef<(SVGCircleElement | null)[]>([]);
  const homeTraitRingRefs = useRef<(SVGCircleElement | null)[]>([]);
  const ballGroupRef = useRef<SVGGElement | null>(null);
  const passLineRef = useRef<SVGLineElement | null>(null);
  const paramsRef = useRef({
    speedMultiplier,
    homeAnchors,
    awayAnchors,
    homeProfiles,
    awayProfiles,
    ourFormation,
    ourTactic,
    oppFormation,
    oppTactic,
    resolvedHomeZones,
    resolvedAwayZones,
    scheduledEvents,
    baseSeed,
    startClock,
    endClock,
    endGoalsFor,
    endGoalsAgainst,
    half,
    cleanOppName,
    players,
  });
  paramsRef.current = {
    speedMultiplier,
    homeAnchors,
    awayAnchors,
    homeProfiles,
    awayProfiles,
    ourFormation,
    ourTactic,
    oppFormation,
    oppTactic,
    resolvedHomeZones,
    resolvedAwayZones,
    scheduledEvents,
    baseSeed,
    startClock,
    endClock,
    endGoalsFor,
    endGoalsAgainst,
    half,
    cleanOppName,
    players,
  };

  // Continuous 60fps fixed-timestep physics + direct SVG DOM interpolation (zero VDOM churn)
  useEffect(() => {
    let rafId = 0;
    let lastNow: number | null = null;
    let accumSecs = 0;
    let hudElapsedSecs = 0;
    let cancelled = false;
    const FIXED_REAL_DT = 1 / 60;

    const initState = simRef.current;
    let prevHomeRender = initState ? initState.homePos.map((p) => ({ ...p })) : [];
    let prevAwayRender = initState ? initState.awayPos.map((p) => ({ ...p })) : [];
    let prevBallRender = initState
      ? { x: initState.ball.x, y: initState.ball.y }
      : { x: 260, y: 130 };
    let lastHudFeedLen = initState ? initState.feed.length : 0;
    let lastHudGf = initState ? initState.liveGoalsFor : 0;
    let lastHudGa = initState ? initState.liveGoalsAgainst : 0;
    let lastHudCallout = initState?.callout?.text ?? '';

    const runFixedStep = (realDt: number) => {
      const s = simRef.current;
      if (!s || s.progress >= 1) return;

      const {
        speedMultiplier: curSpeed,
        homeAnchors,
        awayAnchors,
        homeProfiles,
        awayProfiles,
        ourFormation,
        ourTactic,
        oppFormation,
        oppTactic,
        resolvedHomeZones,
        resolvedAwayZones,
        scheduledEvents,
        baseSeed,
        startClock,
        endClock,
        endGoalsFor,
        endGoalsAgainst,
        cleanOppName,
      } = paramsRef.current;

      const recordHomeStat = (
        slot: number,
        updater: (line: PlayerMatchStatLine) => void
      ) => {
        const pid = homeProfiles[slot]?.playerId;
        const line = pid ? s.stats.playerStats?.[pid] : undefined;
        if (line) {
          updater(line);
        }
      };

      const recordHomeTackleWin = (slot: number) => {
        if (slot <= 0 || s.tackleWinDialogueCooldownSecs > 0) return;
        const pid = homeProfiles[slot]?.playerId;
        if (!pid) return;
        s.tackleWinDialogueCooldownSecs = 4.2;
        s.pendingTackleWinEvent = { playerId: pid, key: s.stepCounter };
      };

      const duoPassUnlocked =
        (week ?? 1) >= 5 ||
        seenStorySceneIds.includes('story_gio_ch3_turning_point') ||
        seenStorySceneIds.includes('story_mara_ch3_lindqvist');

      const recordHomeGioMaraDuoPass = (
        passerSlot: number,
        receiverSlot: number
      ) => {
        if (
          !duoPassUnlocked ||
          s.rivalDialogueCooldownSecs > 0 ||
          passerSlot <= 0 ||
          receiverSlot <= 0
        )
          return;
        const passerPid = homeProfiles[passerSlot]?.playerId;
        const recvPid = homeProfiles[receiverSlot]?.playerId;
        if (!passerPid || !recvPid) return;
        const isGioMaraPair =
          (passerPid === 'player_01' && recvPid === 'player_04') ||
          (passerPid === 'player_04' && recvPid === 'player_01');
        if (!isGioMaraPair) return;
        s.rivalDialogueCooldownSecs = 6;
        s.pendingRivalSkipEvent = {
          playerId: recvPid,
          trigger: 'duo_pass',
          key: s.stepCounter,
        };
      };

      const triggerTraitPulse = (
        side: 'home' | 'away',
        slot: number,
        traitId: PlayerTraitId,
        duration = 0.7
      ) => {
        const arr = side === 'home' ? s.homeTraitPulse : s.awayTraitPulse;
        const entry = arr[slot];
        if (entry) {
          entry.color = TRAIT_VISUAL_META[traitId].color;
          entry.ttlSecs = duration;
          entry.maxTtl = duration;
        }
      };

      const totalHalfDurationSecs = 90 / curSpeed;
      const progressStep = realDt / totalHalfDurationSecs;
      const simDt =
        realDt *
        (curSpeed === 1
          ? 0.5
          : curSpeed === 2
            ? 0.75
            : curSpeed === 5
              ? 1.2
              : 2.0);

      for (let k = 0; k < 5; k++) {
        const hp = s.homeTraitPulse[k];
        if (hp && hp.ttlSecs > 0) hp.ttlSecs = Math.max(0, hp.ttlSecs - simDt);
        const ap = s.awayTraitPulse[k];
        if (ap && ap.ttlSecs > 0) ap.ttlSecs = Math.max(0, ap.ttlSecs - simDt);
      }

      const homeClutchSlot = homeProfiles.findIndex(
        (p) => getSlotTraitTier(p, 'clutch_leader') > 0
      );
      const awayClutchSlot = awayProfiles.findIndex(
        (p) => getSlotTraitTier(p, 'clutch_leader') > 0
      );
      const homeClutchActive =
        homeClutchSlot !== -1 &&
        isClutchMomentActive(
          s.clockMinutes,
          half,
          s.liveGoalsFor,
          s.liveGoalsAgainst
        );
      const awayClutchActive =
        awayClutchSlot !== -1 &&
        isClutchMomentActive(
          s.clockMinutes,
          half,
          s.liveGoalsAgainst,
          s.liveGoalsFor
        );

      const helperName = (slot: number) => {
        const p = homeAnchors[slot]?.player;
        if (!p) return 'Player';
        const last = p.name.split(' ').pop() ?? p.name;
        return `#${p.shirtNumber ?? '?'} ${last}`;
      };

      s.progress = Math.min(1, s.progress + progressStep);
      s.clockMinutes = startClock + s.progress * 45;
      const displayMin = Math.min(
        endClock,
        Math.max(half === 1 ? 1 : 46, Math.ceil(s.clockMinutes))
      );

      if (s.callout) {
        s.callout.ttlSecs -= realDt;
        if (s.callout.ttlSecs <= 0) {
          s.callout = null;
        }
      }

      // 1. Check due non-goal / non-save scheduled logs (or whistle at progress === 1)
      scheduledEvents.forEach((ev) => {
        if (s.triggeredEventIds.has(ev.id)) return;
        if (ev.kind === 'whistle') {
          if (s.progress >= 1) {
            s.triggeredEventIds.add(ev.id);
            s.feed = [
              ...s.feed,
              {
                id: ev.id,
                minute: ev.displayMinute,
                text: ev.text,
                kind: 'whistle',
              },
            ];
            s.liveGoalsFor = endGoalsFor;
            s.liveGoalsAgainst = endGoalsAgainst;
            s.callout = {
              text: half === 1 ? "45' HALFTIME" : "90' FULL TIME",
              cls: 'bg-amber-400 text-slate-950 border-amber-200',
              ttlSecs: 4,
            };
          }
          return;
        }

        // Non-shot logs unlock when clock reaches triggerClock; only system/state notices enter live bubbles
        if (
          ev.kind !== 'home_goal' &&
          ev.kind !== 'opp_goal' &&
          ev.kind !== 'save' &&
          s.clockMinutes >= ev.triggerClock
        ) {
          s.triggeredEventIds.add(ev.id);
          if (isLiveMatchSystemLog(ev.text)) {
            s.feed = [
              ...s.feed,
              {
                id: ev.id,
                minute: ev.displayMinute,
                text: ev.text,
                kind: ev.kind,
              },
            ];
          }
        }
      });

      // 2. Check if a scheduled Goal or Save log is upcoming (~1.5m lookahead) or due right now
      const getEventWantSide = (ev: ScheduledLogEvent): 'home' | 'away' =>
        ev.kind === 'home_goal'
          ? 'home'
          : ev.kind === 'opp_goal'
            ? 'away'
            : ev.text.toLowerCase().includes('parried wide')
              ? 'home'
              : 'away';
      const upcomingActionEvent = scheduledEvents.find(
        (ev) =>
          !s.triggeredEventIds.has(ev.id) &&
          (ev.kind === 'home_goal' ||
            ev.kind === 'opp_goal' ||
            ev.kind === 'save') &&
          s.clockMinutes >= ev.triggerClock - 3.2
      );
      const dueActionEvent =
        upcomingActionEvent && s.clockMinutes >= upcomingActionEvent.triggerClock - 0.15
          ? upcomingActionEvent
          : undefined;
      if (!dueActionEvent) {
        s.dueEventId = null;
        s.dueEventWaitSecs = 0;
      } else if (s.dueEventId !== dueActionEvent.id) {
        s.dueEventId = dueActionEvent.id;
        s.dueEventWaitSecs = 0;
      } else if (
        s.ball.mode !== 'shot' ||
        s.ball.pendingLogEvent?.id !== dueActionEvent.id
      ) {
        s.dueEventWaitSecs += simDt;
      }
      if (
        dueActionEvent &&
        s.dueEventWaitSecs >= 2.2 &&
        s.ball.ownerSide !== getEventWantSide(dueActionEvent)
      ) {
        s.targetSpellPasses = Math.min(s.targetSpellPasses, 2);
      }

      // 3. Update target player positions smoothly (Futsal Rotations & Tactical Pressing Shapes)
      s.simTimeSecs += simDt;
      if (s.ball.mode !== 'celebrate' && s.ball.ownerSide !== s.lastOwnerSide) {
        s.lastOwnerSide = s.ball.ownerSide;
        s.defTransitionSecs = 1.85;
        s.activePlay = null;
      } else if (s.ball.mode === 'celebrate') {
        s.lastOwnerSide = s.ball.ownerSide;
        s.defTransitionSecs = 0;
        s.activePlay = null;
      }
      s.defTransitionSecs = Math.max(0, s.defTransitionSecs - simDt);
      s.overlapBoostSecs = Math.max(0, s.overlapBoostSecs - simDt);
      s.counterBreakSecs = Math.max(0, s.counterBreakSecs - simDt);
      s.buildUpSecs = Math.max(0, s.buildUpSecs - simDt);
      s.playCooldownSecs = Math.max(0, s.playCooldownSecs - simDt);
      s.carrierDribbleSecs = Math.max(0, s.carrierDribbleSecs - simDt);
      s.frontalImmunitySecs = Math.max(0, s.frontalImmunitySecs - simDt);
      s.duelWrongFootSecs = Math.max(0, s.duelWrongFootSecs - simDt);
      s.duelDefReadSecs = Math.max(0, s.duelDefReadSecs - simDt);
      s.duelCooldownSecs = Math.max(0, s.duelCooldownSecs - simDt);
      s.rivalDialogueCooldownSecs = Math.max(
        0,
        s.rivalDialogueCooldownSecs - simDt
      );
      s.shotMissDialogueCooldownSecs = Math.max(
        0,
        s.shotMissDialogueCooldownSecs - simDt
      );
      s.dribbleWinDialogueCooldownSecs = Math.max(
        0,
        s.dribbleWinDialogueCooldownSecs - simDt
      );
      s.tackleWinDialogueCooldownSecs = Math.max(
        0,
        s.tackleWinDialogueCooldownSecs - simDt
      );
      s.keeperSaveDialogueCooldownSecs = Math.max(
        0,
        s.keeperSaveDialogueCooldownSecs - simDt
      );
      if (s.ball.mode !== 'carry' || s.duelWrongFootSecs <= 0) {
        s.duelWrongFootSide = null;
        s.duelWrongFootSlot = -1;
        s.duelWrongFootTarget = null;
        s.duelWrongFootSecs = 0;
      }
      if (s.ball.mode !== 'carry' || s.carrierDribbleSecs <= 0) {
        s.carrierDribbleTarget = null;
        s.carrierDribbleIntent = 'none';
        s.carrierDribbleSpeedMult = 1;
        s.carrierDribbleSecs = 0;
      }
      if (s.activePlay) {
        const playCanonBallX =
          s.activePlay.side === 'home' ? s.ball.x : 520 - s.ball.x;
        if (
          s.activePlay.side !== s.ball.ownerSide ||
          s.buildUpSecs > 0 ||
          s.counterBreakSecs > 0 ||
          s.ball.ownerSlot === 0 ||
          playCanonBallX > 336 ||
          (s.activePlay.phase === 1 &&
            s.ball.ownerSlot === s.activePlay.ruptureSlot)
        ) {
          s.activePlay = null;
          s.playCooldownSecs = 1.15;
        } else {
          s.activePlay.elapsedSecs += simDt;
          const playAtkArr =
            s.activePlay.side === 'home' ? s.homePos : s.awayPos;
          const decoyPos = playAtkArr[s.activePlay.decoySlot];
          const decoyNearBall =
            decoyPos !== undefined &&
            Math.hypot(decoyPos.x - s.ball.x, decoyPos.y - s.ball.y) <= 68;
          if (
            s.activePlay.phase === 0 &&
            (s.activePlay.elapsedSecs >= 0.9 ||
              s.ball.ownerSlot === s.activePlay.decoySlot ||
              decoyNearBall)
          ) {
            s.activePlay.phase = 1;
          }
          if (s.activePlay.elapsedSecs >= s.activePlay.durationSecs) {
            s.activePlay = null;
            s.playCooldownSecs = 1.15;
          }
        }
      }
      s.oneTwoSecs = Math.max(0, s.oneTwoSecs - simDt);
      if (s.oneTwoSecs <= 0) {
        s.oneTwoPasserSlot = null;
        s.cutPattern = 'none';
      }
      s.cierreSurgeSecs = Math.max(0, s.cierreSurgeSecs - simDt);
      if (s.cierreSurgeSecs <= 0) {
        s.cierreSurgeSlot = null;
        s.cierreSurgeLane = 'none';
      }
      const atkCrossedHalfway =
        s.ball.ownerSide === 'home' ? s.ball.x > 266 : s.ball.x < 254;
      if (atkCrossedHalfway && s.gkTouchedInOwnHalf) {
        s.gkTouchedInOwnHalf = false;
      }

      const stepPhase = s.simTimeSecs * 1.0;
      const homeAttacking = s.ball.ownerSide === 'home';

      const homeSkillEdge =
        (resolvedHomeZones.midfield +
          resolvedHomeZones.attack -
          (resolvedAwayZones.midfield + resolvedAwayZones.defense)) *
        0.0025;
      const clampedEdge = Math.max(-0.08, Math.min(0.08, homeSkillEdge));
      const homePhaseT = homeAttacking
        ? Math.min(1, 0.1 + s.attackAdvance * 0.9 + clampedEdge)
        : Math.max(0.04, 0.44 - s.attackAdvance * 0.4 + clampedEdge * 0.5);
      const awayPhaseT = !homeAttacking
        ? Math.min(1, 0.1 + s.attackAdvance * 0.9 - clampedEdge)
        : Math.max(0.04, 0.44 - s.attackAdvance * 0.4 - clampedEdge * 0.5);

      const basePlayerStep = 3.55 * (simDt / 0.05);
      const isHomePivotShape =
        ourFormation === '1-1-2-1' || ourFormation === '1-2-1-1';
      const isAwayPivotShape =
        oppFormation === '1-1-2-1' || oppFormation === '1-2-1-1';

      const prevHomePos = s.homePos;
      const prevAwayPos = s.awayPos;

      // Identify any attacker sitting in or receiving in the central corridor (y: 84..176)
      const atkPositionsForLane = homeAttacking ? prevHomePos : prevAwayPos;
      let centralAtkTarget: { x: number; y: number } | null = null;
      let bestCentralScore = Infinity;
      for (let k = 1; k <= 4; k++) {
        const p = atkPositionsForLane[k]!;
        if (Math.abs(p.y - 130) <= 48) {
          const distToDefGoal = homeAttacking ? 482 - p.x : p.x - 38;
          if (distToDefGoal < bestCentralScore) {
            bestCentralScore = distToDefGoal;
            centralAtkTarget = p;
          }
        }
      }
      const ballInMiddleCorridor = Math.abs(s.ball.y - 130) <= 46;

      if (s.ball.mode === 'celebrate') {
        s.homeRoleMap = [0, 1, 2, 3, 4];
        s.awayRoleMap = [0, 1, 2, 3, 4];
      }

      // Identify the single closest zonal defender to press the ball with 12px hysteresis to prevent presser ping-pong
      let closestHomeDefIdx = s.closestHomeDefIdx || 1;
      let minHomeDist = Infinity;
      for (let k = 1; k <= 4; k++) {
        const p = prevHomePos[k]!;
        const d =
          Math.hypot(p.x - s.ball.x, p.y - s.ball.y) -
          (k === s.closestHomeDefIdx ? 12 : 0);
        if (d < minHomeDist) {
          minHomeDist = d;
          closestHomeDefIdx = k;
        }
      }
      s.closestHomeDefIdx = closestHomeDefIdx;

      let closestAwayDefIdx = s.closestAwayDefIdx || 1;
      let minAwayDist = Infinity;
      for (let k = 1; k <= 4; k++) {
        const p = prevAwayPos[k]!;
        const d =
          Math.hypot(p.x - s.ball.x, p.y - s.ball.y) -
          (k === s.closestAwayDefIdx ? 12 : 0);
        if (d < minAwayDist) {
          minAwayDist = d;
          closestAwayDefIdx = k;
        }
      }
      s.closestAwayDefIdx = closestAwayDefIdx;

      const coverHomeDefIdx = !homeAttacking
        ? pickDefenseCoverSlot(prevHomePos, closestHomeDefIdx, s.ball, 'home')
        : null;
      const coverAwayDefIdx = homeAttacking
        ? pickDefenseCoverSlot(prevAwayPos, closestAwayDefIdx, s.ball, 'away')
        : null;

      const prevHomeVel = s.homeVel.map((v) => ({ vx: v.vx, vy: v.vy }));
      const prevAwayVel = s.awayVel.map((v) => ({ vx: v.vx, vy: v.vy }));
      let isAtkTrapEscape = false;

      if (s.ball.mode !== 'celebrate') {
        const atkSide: 'home' | 'away' = homeAttacking ? 'home' : 'away';
        const atkPos = homeAttacking ? prevHomePos : prevAwayPos;
        const atkVel = homeAttacking ? prevHomeVel : prevAwayVel;
        const defPos = homeAttacking ? prevAwayPos : prevHomePos;
        const defVel = homeAttacking ? prevAwayVel : prevHomeVel;
        const atkChemistry = homeAttacking ? homeChemistry : awayChemistry;
        const defChemistry = homeAttacking ? awayChemistry : homeChemistry;
        const atkAnchors = homeAttacking ? homeAnchors : awayAnchors;
        const atkPhaseT = homeAttacking ? homePhaseT : awayPhaseT;
        const atkTactic = homeAttacking ? ourTactic : oppTactic;
        const atkDefTactic = homeAttacking ? oppTactic : ourTactic;
        const atkFormation = homeAttacking ? ourFormation : oppFormation;
        const defFormation = homeAttacking ? oppFormation : ourFormation;
        const isAtkPivot = homeAttacking ? isHomePivotShape : isAwayPivotShape;
        const closestDef = homeAttacking ? closestAwayDefIdx : closestHomeDefIdx;
        const activeTrapState = detectTouchlineTrapEscape({
          side: atkSide,
          ball: s.ball,
          ownPositions: atkPos,
          oppPositions: defPos,
          counterBreakSecs: s.counterBreakSecs,
        });
        isAtkTrapEscape = activeTrapState.active;

        const cacheKey = `${atkSide}:${atkFormation ?? ''}:${s.ball.ownerSlot}:${s.ball.mode}:${s.stepCounter}:${s.rotationPhase}:${s.cutPattern}:${s.buildUpSecs > 0 ? 1 : 0}:${s.counterBreakSecs > 0 ? 1 : 0}:${s.cierreSurgeSlot ?? 'n'}:${s.cierreSurgeLane}:${atkDefTactic}:${s.activePlay ? `${s.activePlay.type}_${s.activePlay.phase}` : 'np'}:${s.carrierDribbleIntent}:${isAtkTrapEscape ? 1 : 0}`;
        if (
          cacheKey !== s.offBallCacheKey ||
          s.simTimeSecs - s.offBallCacheTime >= 0.18
        ) {
          // Fluid spatial zone assignment refreshed on the 0.18s tactical cadence to prevent 60Hz role-swap jitter
          const dynAtkRoles = assignDynamicAttackZones({
            side: atkSide,
            ownPositions: atkPos,
            ownVelocities: atkVel,
            chemistry: atkChemistry,
            ball: s.ball,
            isPivotShape: isAtkPivot,
            formation: atkFormation,
            preferredRoleMap: homeAttacking ? s.homeRoleMap : s.awayRoleMap,
            oneTwoPasserSlot: s.oneTwoPasserSlot,
            oneTwoSecs: s.oneTwoSecs,
            cierreSurgeSlot: s.cierreSurgeSlot,
            cierreSurgeSecs: s.cierreSurgeSecs,
            cierreSurgeLane: s.cierreSurgeLane,
          });
          const dynDefRoles = assignDynamicDefenseZones({
            side: homeAttacking ? 'away' : 'home',
            ownPositions: defPos,
            ownVelocities: defVel,
            chemistry: defChemistry,
            ball: s.ball,
            tactic: atkDefTactic,
            formation: defFormation,
            preferredRoleMap: homeAttacking ? s.awayRoleMap : s.homeRoleMap,
          });
          const dynDefMarks = assignDynamicManMarks({
            side: homeAttacking ? 'away' : 'home',
            defPositions: defPos,
            atkPositions: atkPos,
            atkVelocities: homeAttacking ? prevHomeVel : prevAwayVel,
            ball: s.ball,
            preferredMarkMap: homeAttacking ? s.awayMarkMap : s.homeMarkMap,
          });
          if (homeAttacking) {
            s.homeRoleMap = dynAtkRoles;
            s.awayRoleMap = dynDefRoles;
            s.awayMarkMap = dynDefMarks;
          } else {
            s.awayRoleMap = dynAtkRoles;
            s.homeRoleMap = dynDefRoles;
            s.homeMarkMap = dynDefMarks;
          }
          const atkRoleMap = dynAtkRoles;

          const canonAtkPos = atkPos.map((p) =>
            atkSide === 'home' ? p : { x: 520 - p.x, y: 260 - p.y }
          );
          const intents = assignOffBallIntents({
            ballOwnerSlot: s.ball.ownerSlot,
            roleMap: atkRoleMap,
            isPivotShape: isAtkPivot,
            oneTwoSecs: s.oneTwoSecs,
            oneTwoPasserSlot: s.oneTwoPasserSlot,
            canonOwnPos: canonAtkPos,
            cierreSurgeSlot: s.cierreSurgeSlot,
            cierreSurgeSecs: s.cierreSurgeSecs,
            formation: atkFormation,
          });
          const priorityRank = (slotIdx: number) => {
            if (slotIdx === s.ball.ownerSlot) return -1;
            if (s.oneTwoSecs > 0 && s.oneTwoPasserSlot === slotIdx) return 0;
            const intent = intents[slotIdx];
            return intent === 'safety' ? 1 : intent === 'rupture' ? 2 : 3;
          };
          const orderedSlots = [1, 2, 3, 4].sort(
            (aIdx, bIdx) => priorityRank(aIdx) - priorityRank(bIdx)
          );

          const claimedWorldTargets: { x: number; y: number }[] = [];
          if (
            s.ball.mode === 'pass' &&
            s.ball.targetSide === atkSide &&
            s.ball.targetSlot > 0 &&
            s.ball.targetSlot !== s.ball.ownerSlot
          ) {
            const recvPos = atkPos[s.ball.targetSlot];
            if (recvPos) {
              claimedWorldTargets.push({ x: recvPos.x, y: recvPos.y });
            }
          }
          const nextCache: Record<
            number,
            { targetX: number; targetY: number; speedMult: number }
          > = {};
          const sameSidePrev = s.offBallCacheKey.startsWith(`${atkSide}:`);

          for (let o = 0; o < orderedSlots.length; o++) {
            const slotIdx = orderedSlots[o]!;
            const activeRole = atkRoleMap[slotIdx] ?? slotIdx;
            const anchor = atkAnchors[activeRole]!;
            const baseX =
              atkPhaseT <= 0.5
                ? anchor.defX + (anchor.midX - anchor.defX) * (atkPhaseT / 0.5)
                : anchor.midX +
                (anchor.atkX - anchor.midX) * ((atkPhaseT - 0.5) / 0.5);
            const baseY = anchor.y;
            const prevCached = sameSidePrev
              ? s.offBallTargets[slotIdx]
              : undefined;

            const res = computeFutsalAttackTarget({
              side: atkSide,
              slotIdx,
              activeRole,
              anchorAtkX: anchor.atkX,
              baseTargetX: baseX,
              baseTargetY: baseY,
              anchorY: anchor.y,
              tactic: atkTactic,
              isPivotShape: isAtkPivot,
              ball: s.ball,
              pos: atkPos[slotIdx]!,
              ownPositions: atkPos,
              ownVelocities: atkVel,
              chemistry: atkChemistry,
              oppPositions: defPos,
              oppVelocities: defVel,
              claimedTargets: claimedWorldTargets,
              offBallIntent: intents[slotIdx],
              prevTarget: prevCached
                ? { x: prevCached.targetX, y: prevCached.targetY }
                : null,
              roleMap: atkRoleMap,
              closestOppDefIdx: closestDef,
              attackAdvance: s.attackAdvance,
              buildUpSecs: s.buildUpSecs,
              counterBreakSecs: s.counterBreakSecs,
              oneTwoSecs: s.oneTwoSecs,
              oneTwoPasserSlot: s.oneTwoPasserSlot,
              cutPattern: s.cutPattern,
              cutOriginY: s.cutOriginY,
              overlapBoostSecs: s.overlapBoostSecs,
              lastPasserSlot: s.lastPasserSlot,
              rotationPhase: s.rotationPhase,
              stepPhase,
              wantScheduledAttackHere:
                dueActionEvent !== undefined &&
                getEventWantSide(dueActionEvent) === atkSide,
              defTactic: atkDefTactic,
              cierreSurgeSlot: s.cierreSurgeSlot,
              cierreSurgeSecs: s.cierreSurgeSecs,
              cierreSurgeLane: s.cierreSurgeLane,
              formation: atkFormation,
              activePlay: s.activePlay,
              carrierDribbleTarget: s.carrierDribbleTarget,
              carrierDribbleIntent: s.carrierDribbleIntent,
              carrierDribbleSpeedMult: s.carrierDribbleSpeedMult,
              attackCampBias:
                (atkSide === 'home' ? homeProfiles : awayProfiles)[slotIdx]
                  ?.personality.attackCampBias ?? 0,
            });
            nextCache[slotIdx] = res;
            claimedWorldTargets.push({ x: res.targetX, y: res.targetY });
          }

          s.offBallTargets = nextCache;
          s.offBallCacheKey = cacheKey;
          s.offBallCacheTime = s.simTimeSecs;
        }
      }

      const looseSpeed = Math.hypot(s.ball.vx, s.ball.vy);
      const looseRawX =
        looseSpeed < 15 ? s.ball.x : s.ball.x + s.ball.vx * 0.16;
      const looseRawY =
        looseSpeed < 15 ? s.ball.y : s.ball.y + s.ball.vy * 0.16;
      const looseTarget = {
        x: Math.max(
          PLAYER_COURT_BOUNDS.minX,
          Math.min(PLAYER_COURT_BOUNDS.maxX, looseRawX)
        ),
        y: Math.max(
          PLAYER_COURT_BOUNDS.minY,
          Math.min(PLAYER_COURT_BOUNDS.maxY, looseRawY)
        ),
      };
      let homeLooseChaserSlot: number | null = null;
      let awayLooseChaserSlot: number | null = null;
      if (s.ball.mode === 'loose') {
        homeLooseChaserSlot = selectLooseBallChaserSlot({
          side: 'home',
          ballPos: s.ball,
          looseTarget,
          ownPositions: prevHomePos,
          looseGraceSide: s.ball.looseGraceSide,
          looseGraceSlot: s.ball.looseGraceSlot,
          looseGraceSecs: s.ball.looseGraceSecs,
          slotProfiles: homeProfiles,
        });
        awayLooseChaserSlot = selectLooseBallChaserSlot({
          side: 'away',
          ballPos: s.ball,
          looseTarget,
          ownPositions: prevAwayPos,
          looseGraceSide: s.ball.looseGraceSide,
          looseGraceSlot: s.ball.looseGraceSlot,
          looseGraceSecs: s.ball.looseGraceSecs,
          slotProfiles: awayProfiles,
        });
      }

      // Precompute coordinated defensive targets in priority order (presser -> cover -> balancers)
      // so weak-side defenders never converge onto the exact same cover seam.
      const precomputeDefTargets = (
        sideKey: 'home' | 'away'
      ): Record<number, { targetX: number; targetY: number; speedMult: number }> => {
        const isHomeDef = sideKey === 'home';
        const closestIdx = isHomeDef ? closestHomeDefIdx : closestAwayDefIdx;
        const coverIdx = isHomeDef ? coverHomeDefIdx : coverAwayDefIdx;
        const ownDefPos = isHomeDef ? prevHomePos : prevAwayPos;
        const oppAtkPos = isHomeDef ? prevAwayPos : prevHomePos;
        const oppAtkVel = isHomeDef ? prevAwayVel : prevHomeVel;
        const roleMap = isHomeDef ? s.homeRoleMap : s.awayRoleMap;
        const markMap = isHomeDef ? s.homeMarkMap : s.awayMarkMap;
        const defProfiles = isHomeDef ? homeProfiles : awayProfiles;
        const tacticKey = isHomeDef ? ourTactic : oppTactic;
        const fmtKey = isHomeDef ? ourFormation : oppFormation;
        const chemVal = isHomeDef ? homeChemistry : awayChemistry;

        const order = [
          closestIdx,
          ...(coverIdx && coverIdx !== closestIdx ? [coverIdx] : []),
          ...[1, 2, 3, 4].filter((k) => k !== closestIdx && k !== coverIdx),
        ];
        const claimedDefTargets: { x: number; y: number }[] = [];
        const out: Record<number, { targetX: number; targetY: number; speedMult: number }> = {};

        for (const slotIdx of order) {
          const dt = computeFutsalDefenseTarget({
            side: sideKey,
            slotIdx,
            activeRole: roleMap[slotIdx] ?? slotIdx,
            tactic: tacticKey,
            ball: s.ball,
            atkPositions: oppAtkPos,
            closestDefIdx: closestIdx,
            coverDefIdx: coverIdx,
            centralAtkTarget,
            ballInMiddleCorridor,
            formation: fmtKey,
            ownPos: ownDefPos[slotIdx],
            atkVelocities: oppAtkVel,
            clearTarget: s.ball.mode === 'pass' ? s.ball.clearTarget : null,
            ballMode: s.ball.mode,
            attackAdvance: s.attackAdvance,
            defTransitionSecs: s.defTransitionSecs,
            markedAtkSlot: markMap[slotIdx],
            defensiveWorkrate: defProfiles[slotIdx]?.personality.defensiveWorkrate,
            claimedDefTargets,
            chemistry: chemVal,
          });
          out[slotIdx] = dt;
          claimedDefTargets.push({ x: dt.targetX, y: dt.targetY });
        }
        return out;
      };

      const homeDefTargets =
        s.ball.mode !== 'celebrate' && !homeAttacking
          ? precomputeDefTargets('home')
          : null;
      const awayDefTargets =
        s.ball.mode !== 'celebrate' && homeAttacking
          ? precomputeDefTargets('away')
          : null;

      s.homePos = prevHomePos.map((pos, idx) => {
        const activeRole = idx === 0 ? 0 : (s.homeRoleMap[idx] ?? idx);
        const a = homeAnchors[activeRole]!;
        let targetX =
          homePhaseT <= 0.5
            ? a.defX + (a.midX - a.defX) * (homePhaseT / 0.5)
            : a.midX + (a.atkX - a.midX) * ((homePhaseT - 0.5) / 0.5);
        let targetY = a.y;
        const prof = homeProfiles[idx]!;
        const homeStanceDrain =
          ourTactic === 'Attacking' ? 16 : ourTactic === 'Counter' ? 7 : 11;
        const liveStam = Math.max(
          10,
          prof.baseStamina - s.progress * homeStanceDrain * prof.staminaDrainMult
        );
        const statsLine = s.stats.playerStats?.[prof.playerId];
        if (statsLine) {
          statsLine.liveStaminaPct = Math.round(liveStam);
        }
        const fatigueMult =
          liveStam >= 65
            ? 1.0
            : liveStam >= 40
              ? 0.94 + ((liveStam - 40) / 25) * 0.06
              : 0.85 + (Math.max(10, liveStam - 10) / 30) * 0.09;
        const paceMult =
          Math.max(0.85, Math.min(1.24, 0.84 + (prof.pace / 100) * 0.42)) *
          fatigueMult;
        let stepSpeed = basePlayerStep * paceMult;

        if (s.ball.mode === 'celebrate') {
          stepSpeed = basePlayerStep * 1.45;
          if (idx === 0) {
            targetX = a.defX;
            targetY = 130;
          } else if (s.ball.ownerSide === 'home' && idx === 4) {
            // Conceding team's striker stands on the center spot to take the kickoff
            targetX = 256;
            targetY = 130;
          } else {
            const maxHomeX = s.ball.ownerSide === 'home' ? 234 : 218;
            targetX = Math.min(maxHomeX, a.defX + (a.midX - a.defX) * 0.55);
            targetY = a.y;
          }
        } else if (idx === 0) {
          const gkSweeperTier = getSlotTraitTier(prof, 'sweeper_keeper');
          if (
            s.ball.mode === 'pass' &&
            s.ball.targetSide === 'home' &&
            s.ball.targetSlot === 0
          ) {
            // 4+1 build-up pass reception: hold/step onto incoming pass rather than retreating prematurely
            const passDest = s.ball.clearTarget ?? {
              x: s.ball.toX,
              y: s.ball.toY,
            };
            targetX = passDest.x;
            targetY = passDest.y;
            stepSpeed *= 1.18;
          } else if (s.ball.mode === 'loose' && homeLooseChaserSlot === 0) {
            targetX = Math.max(
              PLAYER_COURT_BOUNDS.minX,
              Math.min(96 + gkSweeperTier * 20, looseTarget.x)
            );
            targetY = Math.max(70, Math.min(190, looseTarget.y));
            stepSpeed *= 1.3 + gkSweeperTier * 0.08;
            if (
              gkSweeperTier > 0 &&
              (s.homeTraitPulse[0]?.ttlSecs ?? 0) <= 0.08
            ) {
              triggerTraitPulse('home', 0, 'sweeper_keeper', 0.35);
            }
          } else if (homeAttacking) {
            const gkBuild = computeGkAttackBuildUpPos({
              side: 'home',
              baseHomeX: a.defX,
              ball: s.ball,
              attackAdvance: s.attackAdvance,
              buildUpSecs: s.buildUpSecs,
              gkTouchedInOwnHalf: s.gkTouchedInOwnHalf,
              atkTactic: ourTactic,
              defTactic: oppTactic,
              isTrapEscape: isAtkTrapEscape,
            });
            targetX = gkBuild.targetX;
            targetY = gkBuild.targetY;
            stepSpeed *= gkBuild.speedMult;
          } else {
            // Goalkeeper tracks ball Y and narrows 1v1 angle scaled by individual positioning
            const gkPosScale = 0.82 + (prof.positioning / 100) * 0.42;
            const angleCutX =
              s.ball.x <= 195
                ? Math.min(24, Math.max(0, (195 - s.ball.x) * 0.16 * gkPosScale))
                : 0;
            const yTrackFactor = 0.42 * Math.min(1.15, gkPosScale);
            targetX = a.defX + angleCutX;
            targetY = Math.max(
              96,
              Math.min(164, 130 + (s.ball.y - 130) * yTrackFactor)
            );
          }
        } else if (
          s.ball.mode === 'loose' &&
          homeLooseChaserSlot === idx
        ) {
          targetX = looseTarget.x;
          targetY = looseTarget.y;
          stepSpeed *=
            dueActionEvent && getEventWantSide(dueActionEvent) === 'home'
              ? 1.36
              : 1.3;
        } else if (
          s.ball.mode === 'pass' &&
          s.ball.targetSide === 'home' &&
          s.ball.targetSlot === idx
        ) {
          const passDest = s.ball.clearTarget ?? {
            x: s.ball.toX,
            y: s.ball.toY,
          };
          targetX = passDest.x;
          targetY = passDest.y;
          stepSpeed *= s.ball.clearTarget ? 1.32 : 1.18;
        } else if (homeAttacking) {
          // Home Futsal Attacking Rotations (Coordinated Off-Ball & Carrier Dribble Space Cache)
          const cached = s.offBallTargets[idx];
          const atkTarget =
            cached ??
            computeFutsalAttackTarget({
              side: 'home',
              slotIdx: idx,
              activeRole,
              anchorAtkX: a.atkX,
              baseTargetX: targetX,
              baseTargetY: targetY,
              anchorY: a.y,
              tactic: ourTactic,
              isPivotShape: isHomePivotShape,
              ball: s.ball,
              pos,
              ownPositions: prevHomePos,
              ownVelocities: prevHomeVel,
              chemistry: homeChemistry,
              oppPositions: prevAwayPos,
              oppVelocities: prevAwayVel,
              roleMap: s.homeRoleMap,
              closestOppDefIdx: closestAwayDefIdx,
              attackAdvance: s.attackAdvance,
              buildUpSecs: s.buildUpSecs,
              counterBreakSecs: s.counterBreakSecs,
              oneTwoSecs: s.oneTwoSecs,
              oneTwoPasserSlot: s.oneTwoPasserSlot,
              cutPattern: s.cutPattern,
              cutOriginY: s.cutOriginY,
              overlapBoostSecs: s.overlapBoostSecs,
              lastPasserSlot: s.lastPasserSlot,
              rotationPhase: s.rotationPhase,
              stepPhase,
              wantScheduledAttackHere:
                dueActionEvent !== undefined &&
                getEventWantSide(dueActionEvent) === 'home',
              defTactic: oppTactic,
              cierreSurgeSlot: s.cierreSurgeSlot,
              cierreSurgeSecs: s.cierreSurgeSecs,
              cierreSurgeLane: s.cierreSurgeLane,
              formation: ourFormation,
              activePlay: s.activePlay,
              carrierDribbleTarget: s.carrierDribbleTarget,
              carrierDribbleIntent: s.carrierDribbleIntent,
              carrierDribbleSpeedMult: s.carrierDribbleSpeedMult,
              attackCampBias: prof.personality.attackCampBias,
            });
          targetX = atkTarget.targetX;
          targetY = atkTarget.targetY;
          stepSpeed *= atkTarget.speedMult;
        } else {
          // Home Futsal Defense (Basculación, 1st-Line Orientación, Diagonal Cobertura, Cambios de Marca & Repliegue)
          const defTarget =
            homeDefTargets?.[idx] ??
            computeFutsalDefenseTarget({
              side: 'home',
              slotIdx: idx,
              activeRole,
              tactic: ourTactic,
              ball: s.ball,
              atkPositions: prevAwayPos,
              closestDefIdx: closestHomeDefIdx,
              coverDefIdx: coverHomeDefIdx,
              centralAtkTarget,
              ballInMiddleCorridor,
              formation: ourFormation,
              ownPos: pos,
              atkVelocities: prevAwayVel,
              clearTarget: s.ball.mode === 'pass' ? s.ball.clearTarget : null,
              ballMode: s.ball.mode,
              attackAdvance: s.attackAdvance,
              defTransitionSecs: s.defTransitionSecs,
              markedAtkSlot: s.homeMarkMap[idx],
              defensiveWorkrate: prof.personality.defensiveWorkrate,
              chemistry: homeChemistry,
            });
          targetX = defTarget.targetX;
          targetY = defTarget.targetY;
          stepSpeed *= defTarget.speedMult;
          if (
            s.duelWrongFootSecs > 0 &&
            s.duelWrongFootSide === 'home' &&
            s.duelWrongFootSlot === idx &&
            s.duelWrongFootTarget
          ) {
            targetX = s.duelWrongFootTarget.x;
            targetY = s.duelWrongFootTarget.y;
            stepSpeed *= 0.72;
          } else if (idx === closestHomeDefIdx) {
            const brickWallTier = getSlotTraitTier(prof, 'brick_wall');
            stepSpeed *=
              (0.9 + (prof.defending / 100) * 0.22) *
              (1 + brickWallTier * 0.065);
          }

          if (
            upcomingActionEvent &&
            getEventWantSide(upcomingActionEvent) === 'home' &&
            idx === closestHomeDefIdx
          ) {
            targetX = Math.max(
              PLAYER_COURT_BOUNDS.minX,
              Math.min(PLAYER_COURT_BOUNDS.maxX, s.ball.x)
            );
            targetY = s.ball.y;
            stepSpeed *= 1.32;
          }
        }

        if (s.ball.mode !== 'celebrate') {
          const turboTier = getSlotTraitTier(prof, 'turbo_engine');
          const isTurboActive =
            turboTier > 0 &&
            (homeLooseChaserSlot === idx ||
              (homeAttacking &&
                (s.counterBreakSecs > 0 ||
                  (s.ball.ownerSlot === idx && s.carrierDribbleSecs > 0))));
          if (isTurboActive) {
            stepSpeed *= 1 + turboTier * 0.075;
            if ((s.homeTraitPulse[idx]?.ttlSecs ?? 0) <= 0.08) {
              triggerTraitPulse('home', idx, 'turbo_engine', 0.25);
            }
          }
          if (homeClutchActive && homeClutchSlot !== -1) {
            const clutchLeaderPos = prevHomePos[homeClutchSlot];
            const clutchTier = getSlotTraitTier(
              homeProfiles[homeClutchSlot],
              'clutch_leader'
            );
            if (idx === homeClutchSlot) {
              stepSpeed *= 1 + clutchTier * 0.04;
              if ((s.homeTraitPulse[idx]?.ttlSecs ?? 0) <= 0.08) {
                triggerTraitPulse('home', idx, 'clutch_leader', 0.3);
              }
            } else if (
              clutchLeaderPos &&
              Math.hypot(pos.x - clutchLeaderPos.x, pos.y - clutchLeaderPos.y) <=
              140
            ) {
              stepSpeed *= 1 + clutchTier * 0.04;
            }
          }
        }

        const vel = s.homeVel[idx] ?? { vx: 0, vy: 0 };
        const accelAlpha = Math.min(0.6, 0.22 * (simDt / 0.05));
        return steerWithInertia(
          pos.x,
          pos.y,
          vel,
          targetX,
          targetY,
          stepSpeed,
          accelAlpha,
          PLAYER_COURT_BOUNDS.minX,
          PLAYER_COURT_BOUNDS.maxX,
          PLAYER_COURT_BOUNDS.minY,
          PLAYER_COURT_BOUNDS.maxY
        );
      });

      s.awayPos = prevAwayPos.map((pos, idx) => {
        const activeRole = idx === 0 ? 0 : (s.awayRoleMap[idx] ?? idx);
        const a = awayAnchors[activeRole]!;
        let targetX =
          awayPhaseT <= 0.5
            ? a.defX + (a.midX - a.defX) * (awayPhaseT / 0.5)
            : a.midX + (a.atkX - a.midX) * ((awayPhaseT - 0.5) / 0.5);
        let targetY = a.y;
        const prof = awayProfiles[idx]!;
        const awayStanceDrain =
          oppTactic === 'Attacking' ? 16 : oppTactic === 'Counter' ? 7 : 11;
        const awayLiveStam = Math.max(
          10,
          prof.baseStamina - s.progress * awayStanceDrain * prof.staminaDrainMult
        );
        const awayFatigueMult =
          awayLiveStam >= 65
            ? 1.0
            : awayLiveStam >= 40
              ? 0.94 + ((awayLiveStam - 40) / 25) * 0.06
              : 0.85 + (Math.max(10, awayLiveStam - 10) / 30) * 0.09;
        const awayPaceMult =
          Math.max(0.85, Math.min(1.24, 0.84 + (prof.pace / 100) * 0.42)) *
          awayFatigueMult;
        let stepSpeed = basePlayerStep * awayPaceMult;

        if (s.ball.mode === 'celebrate') {
          stepSpeed = basePlayerStep * 1.45;
          if (idx === 0) {
            targetX = a.defX;
            targetY = 130;
          } else if (s.ball.ownerSide === 'away' && idx === 4) {
            // Conceding team's striker stands on the center spot to take the kickoff
            targetX = 264;
            targetY = 130;
          } else {
            const minAwayX = s.ball.ownerSide === 'away' ? 286 : 302;
            targetX = Math.max(minAwayX, a.defX + (a.midX - a.defX) * 0.55);
            targetY = a.y;
          }
        } else if (idx === 0) {
          const gkSweeperTier = getSlotTraitTier(prof, 'sweeper_keeper');
          if (
            s.ball.mode === 'pass' &&
            s.ball.targetSide === 'away' &&
            s.ball.targetSlot === 0
          ) {
            // 4+1 build-up pass reception (180° symmetric): meet incoming pass instead of retreating early
            const passDest = s.ball.clearTarget ?? {
              x: s.ball.toX,
              y: s.ball.toY,
            };
            targetX = passDest.x;
            targetY = passDest.y;
            stepSpeed *= 1.18;
          } else if (s.ball.mode === 'loose' && awayLooseChaserSlot === 0) {
            targetX = Math.max(
              424 - gkSweeperTier * 20,
              Math.min(PLAYER_COURT_BOUNDS.maxX, looseTarget.x)
            );
            targetY = Math.max(70, Math.min(190, looseTarget.y));
            stepSpeed *= 1.3 + gkSweeperTier * 0.08;
            if (
              gkSweeperTier > 0 &&
              (s.awayTraitPulse[0]?.ttlSecs ?? 0) <= 0.08
            ) {
              triggerTraitPulse('away', 0, 'sweeper_keeper', 0.35);
            }
          } else if (!homeAttacking) {
            const gkBuild = computeGkAttackBuildUpPos({
              side: 'away',
              baseHomeX: a.defX,
              ball: s.ball,
              attackAdvance: s.attackAdvance,
              buildUpSecs: s.buildUpSecs,
              gkTouchedInOwnHalf: s.gkTouchedInOwnHalf,
              atkTactic: oppTactic,
              defTactic: ourTactic,
              isTrapEscape: isAtkTrapEscape,
            });
            targetX = gkBuild.targetX;
            targetY = gkBuild.targetY;
            stepSpeed *= gkBuild.speedMult;
          } else {
            const gkPosScale = 0.82 + (prof.positioning / 100) * 0.42;
            const angleCutX =
              s.ball.x >= 325
                ? Math.min(24, Math.max(0, (s.ball.x - 325) * 0.16 * gkPosScale))
                : 0;
            const yTrackFactor = 0.42 * Math.min(1.15, gkPosScale);
            targetX = a.defX - angleCutX;
            targetY = Math.max(
              96,
              Math.min(164, 130 + (s.ball.y - 130) * yTrackFactor)
            );
          }
        } else if (
          s.ball.mode === 'loose' &&
          awayLooseChaserSlot === idx
        ) {
          targetX = looseTarget.x;
          targetY = looseTarget.y;
          stepSpeed *=
            dueActionEvent && getEventWantSide(dueActionEvent) === 'away'
              ? 1.36
              : 1.3;
        } else if (
          s.ball.mode === 'pass' &&
          s.ball.targetSide === 'away' &&
          s.ball.targetSlot === idx
        ) {
          const passDest = s.ball.clearTarget ?? {
            x: s.ball.toX,
            y: s.ball.toY,
          };
          targetX = passDest.x;
          targetY = passDest.y;
          stepSpeed *= s.ball.clearTarget ? 1.32 : 1.18;
        } else if (!homeAttacking) {
          // Away Futsal Attacking Rotations (Coordinated Off-Ball & Carrier Dribble Space Cache)
          const cached = s.offBallTargets[idx];
          const atkTarget =
            cached ??
            computeFutsalAttackTarget({
              side: 'away',
              slotIdx: idx,
              activeRole,
              anchorAtkX: a.atkX,
              baseTargetX: targetX,
              baseTargetY: targetY,
              anchorY: a.y,
              tactic: oppTactic,
              isPivotShape: isAwayPivotShape,
              ball: s.ball,
              pos,
              ownPositions: prevAwayPos,
              ownVelocities: prevAwayVel,
              chemistry: awayChemistry,
              oppPositions: prevHomePos,
              oppVelocities: prevHomeVel,
              roleMap: s.awayRoleMap,
              closestOppDefIdx: closestHomeDefIdx,
              attackAdvance: s.attackAdvance,
              buildUpSecs: s.buildUpSecs,
              counterBreakSecs: s.counterBreakSecs,
              oneTwoSecs: s.oneTwoSecs,
              oneTwoPasserSlot: s.oneTwoPasserSlot,
              cutPattern: s.cutPattern,
              cutOriginY: s.cutOriginY,
              overlapBoostSecs: s.overlapBoostSecs,
              lastPasserSlot: s.lastPasserSlot,
              rotationPhase: s.rotationPhase,
              stepPhase,
              wantScheduledAttackHere:
                dueActionEvent !== undefined &&
                getEventWantSide(dueActionEvent) === 'away',
              defTactic: ourTactic,
              cierreSurgeSlot: s.cierreSurgeSlot,
              cierreSurgeSecs: s.cierreSurgeSecs,
              cierreSurgeLane: s.cierreSurgeLane,
              formation: oppFormation,
              activePlay: s.activePlay,
              carrierDribbleTarget: s.carrierDribbleTarget,
              carrierDribbleIntent: s.carrierDribbleIntent,
              carrierDribbleSpeedMult: s.carrierDribbleSpeedMult,
              attackCampBias: prof.personality.attackCampBias,
            });
          targetX = atkTarget.targetX;
          targetY = atkTarget.targetY;
          stepSpeed *= atkTarget.speedMult;
        } else {
          // Away Futsal Defense (Symmetric 180-degree mirrored Basculación, Cobertura, Cambios de Marca & Repliegue)
          const defTarget =
            awayDefTargets?.[idx] ??
            computeFutsalDefenseTarget({
              side: 'away',
              slotIdx: idx,
              activeRole,
              tactic: oppTactic,
              ball: s.ball,
              atkPositions: prevHomePos,
              closestDefIdx: closestAwayDefIdx,
              coverDefIdx: coverAwayDefIdx,
              centralAtkTarget,
              ballInMiddleCorridor,
              formation: oppFormation,
              ownPos: pos,
              atkVelocities: prevHomeVel,
              clearTarget: s.ball.mode === 'pass' ? s.ball.clearTarget : null,
              ballMode: s.ball.mode,
              attackAdvance: s.attackAdvance,
              defTransitionSecs: s.defTransitionSecs,
              markedAtkSlot: s.awayMarkMap[idx],
              defensiveWorkrate: prof.personality.defensiveWorkrate,
              chemistry: awayChemistry,
            });
          targetX = defTarget.targetX;
          targetY = defTarget.targetY;
          stepSpeed *= defTarget.speedMult;
          if (
            s.duelWrongFootSecs > 0 &&
            s.duelWrongFootSide === 'away' &&
            s.duelWrongFootSlot === idx &&
            s.duelWrongFootTarget
          ) {
            targetX = s.duelWrongFootTarget.x;
            targetY = s.duelWrongFootTarget.y;
            stepSpeed *= 0.72;
          } else if (idx === closestAwayDefIdx) {
            const brickWallTier = getSlotTraitTier(prof, 'brick_wall');
            stepSpeed *=
              (0.9 + (prof.defending / 100) * 0.22) *
              (1 + brickWallTier * 0.065);
          }

          if (
            upcomingActionEvent &&
            getEventWantSide(upcomingActionEvent) === 'away' &&
            idx === closestAwayDefIdx
          ) {
            targetX = Math.max(
              PLAYER_COURT_BOUNDS.minX,
              Math.min(PLAYER_COURT_BOUNDS.maxX, s.ball.x)
            );
            targetY = s.ball.y;
            stepSpeed *= 1.32;
          }
        }

        if (s.ball.mode !== 'celebrate') {
          const turboTier = getSlotTraitTier(prof, 'turbo_engine');
          const isTurboActive =
            turboTier > 0 &&
            (awayLooseChaserSlot === idx ||
              (!homeAttacking &&
                (s.counterBreakSecs > 0 ||
                  (s.ball.ownerSlot === idx && s.carrierDribbleSecs > 0))));
          if (isTurboActive) {
            stepSpeed *= 1 + turboTier * 0.075;
            if ((s.awayTraitPulse[idx]?.ttlSecs ?? 0) <= 0.08) {
              triggerTraitPulse('away', idx, 'turbo_engine', 0.25);
            }
          }
          if (awayClutchActive && awayClutchSlot !== -1) {
            const clutchLeaderPos = prevAwayPos[awayClutchSlot];
            const clutchTier = getSlotTraitTier(
              awayProfiles[awayClutchSlot],
              'clutch_leader'
            );
            if (idx === awayClutchSlot) {
              stepSpeed *= 1 + clutchTier * 0.04;
              if ((s.awayTraitPulse[idx]?.ttlSecs ?? 0) <= 0.08) {
                triggerTraitPulse('away', idx, 'clutch_leader', 0.3);
              }
            } else if (
              clutchLeaderPos &&
              Math.hypot(pos.x - clutchLeaderPos.x, pos.y - clutchLeaderPos.y) <=
              140
            ) {
              stepSpeed *= 1 + clutchTier * 0.04;
            }
          }
        }

        const vel = s.awayVel[idx] ?? { vx: 0, vy: 0 };
        const accelAlpha = Math.min(0.6, 0.22 * (simDt / 0.05));
        return steerWithInertia(
          pos.x,
          pos.y,
          vel,
          targetX,
          targetY,
          stepSpeed,
          accelAlpha,
          PLAYER_COURT_BOUNDS.minX,
          PLAYER_COURT_BOUNDS.maxX,
          PLAYER_COURT_BOUNDS.minY,
          PLAYER_COURT_BOUNDS.maxY
        );
      });

      // Smooth velocity-damped soft repulsion so close players never micro-stutter against steering inertia
      const sepScale = Math.min(1.5, simDt / 0.05);
      const maxSamePush = 0.85 * sepScale;
      const maxOppPush = 0.65 * sepScale;
      const minOppTeamDist = 21;
      const minGkDist = 26;

      // 1. Same-team separation (Home & Away outfielders)
      for (const [sideKey, teamPos, teamVel, teamChem] of [
        ['home', s.homePos, s.homeVel, homeChemistry],
        ['away', s.awayPos, s.awayVel, awayChemistry],
      ] as const) {
        const isAtkTeam = s.ball.ownerSide === sideKey;
        for (let i = 1; i <= 4; i++) {
          for (let j = i + 1; j <= 4; j++) {
            const pi = teamPos[i]!;
            const pj = teamPos[j]!;
            const dx = pj.x - pi.x;
            const dy = pj.y - pi.y;
            const dist = Math.hypot(dx, dy);

            // Allow 2 players to cross closely during an active 1-2/overlap run
            const isOverlapPair =
              isAtkTeam &&
              ((i === s.ball.ownerSlot &&
                (j === s.oneTwoPasserSlot ||
                  (s.overlapBoostSecs > 0 && j === s.lastPasserSlot))) ||
                (j === s.ball.ownerSlot &&
                  (i === s.oneTwoPasserSlot ||
                    (s.overlapBoostSecs > 0 && i === s.lastPasserSlot))));
            const viSep = teamVel[i];
            const vjSep = teamVel[j];
            const isCrossingPair = Boolean(
              isAtkTeam &&
              !isOverlapPair &&
              viSep &&
              vjSep &&
              viSep.vx * vjSep.vx + viSep.vy * vjSep.vy < -0.15
            );
            const minSameTeamDist = isOverlapPair
              ? 36
              : isCrossingPair
                ? Math.round(66 - teamChem * 12)
                : isAtkTeam
                  ? 70
                  : 56;

            if (dist < minSameTeamDist) {
              const overlap = Math.min(
                maxSamePush,
                (minSameTeamDist - dist) * 0.14 * sepScale
              );
              const nx = dist > 0.01 ? dx / dist : 0;
              const ny = dist > 0.01 ? dy / dist : 1;
              pi.x = Math.max(
                PLAYER_COURT_BOUNDS.minX,
                Math.min(PLAYER_COURT_BOUNDS.maxX, pi.x - nx * overlap)
              );
              pi.y = Math.max(
                PLAYER_COURT_BOUNDS.minY,
                Math.min(PLAYER_COURT_BOUNDS.maxY, pi.y - ny * overlap)
              );
              pj.x = Math.max(
                PLAYER_COURT_BOUNDS.minX,
                Math.min(PLAYER_COURT_BOUNDS.maxX, pj.x + nx * overlap)
              );
              pj.y = Math.max(
                PLAYER_COURT_BOUNDS.minY,
                Math.min(PLAYER_COURT_BOUNDS.maxY, pj.y + ny * overlap)
              );

              const vi = teamVel[i];
              const vj = teamVel[j];
              if (vi && vj) {
                const relVn = (vj.vx - vi.vx) * nx + (vj.vy - vi.vy) * ny;
                if (relVn < 0) {
                  const damp = relVn * 0.35;
                  vi.vx += nx * damp;
                  vi.vy += ny * damp;
                  vj.vx -= nx * damp;
                  vj.vy -= ny * damp;
                }
              }
            }
          }
        }
      }

      // 2. Opponent separation & solid frontal carrier collision (prevents bulldozing defenders)
      let hadFrontalBlockThisTick = false;
      let frontalCarrierPos: { x: number; y: number } | null = null;
      let frontalCarrierVel: { vx: number; vy: number } | null = null;
      let frontalDefPos: { x: number; y: number } | null = null;
      let frontalDefVel: { vx: number; vy: number } | null = null;
      let frontalDefSide: 'home' | 'away' = 'away';
      let frontalDefSlot = -1;
      let frontalPenetration = 0;
      let frontalClosingSpeed = 0;

      for (let i = 1; i <= 4; i++) {
        for (let j = 1; j <= 4; j++) {
          const h = s.homePos[i]!;
          const a = s.awayPos[j]!;
          const vh = s.homeVel[i];
          const va = s.awayVel[j];
          const isHomeCarrierPair =
            s.ball.mode === 'carry' &&
            s.ball.ownerSide === 'home' &&
            s.ball.ownerSlot === i;
          const isAwayCarrierPair =
            s.ball.mode === 'carry' &&
            s.ball.ownerSide === 'away' &&
            s.ball.ownerSlot === j;

          if ((isHomeCarrierPair || isAwayCarrierPair) && vh && va) {
            const carrierPos = isHomeCarrierPair ? h : a;
            const carrierVel = isHomeCarrierPair ? vh : va;
            const defPos = isHomeCarrierPair ? a : h;
            const defVel = isHomeCarrierPair ? va : vh;
            const cSide: 'home' | 'away' = isHomeCarrierPair ? 'home' : 'away';
            const pairDefSide: 'home' | 'away' = isHomeCarrierPair ? 'away' : 'home';
            const pairDefSlot = isHomeCarrierPair ? j : i;
            if (
              s.duelWrongFootSecs > 0 &&
              s.duelWrongFootSide === pairDefSide &&
              s.duelWrongFootSlot === pairDefSlot
            ) {
              continue;
            }
            const frontalRes = resolveCarrierFrontalCollision({
              carrierSide: cSide,
              carrierPos,
              carrierVel,
              defPos,
              defVel,
              minDist: 22,
            });
            if (frontalRes.blockedFrontally) {
              hadFrontalBlockThisTick = true;
              frontalCarrierPos = carrierPos;
              frontalCarrierVel = carrierVel;
              frontalDefPos = defPos;
              frontalDefVel = defVel;
              frontalDefSide = isHomeCarrierPair ? 'away' : 'home';
              frontalDefSlot = isHomeCarrierPair ? j : i;
              frontalPenetration = Math.max(
                frontalPenetration,
                frontalRes.penetration
              );
              frontalClosingSpeed = Math.max(
                frontalClosingSpeed,
                frontalRes.closingSpeed
              );
              if (
                s.carrierDribbleIntent !== 'turn_back' ||
                s.carrierDribbleSecs <= 0.12
              ) {
                const esc = computeFrontalEscapeTarget({
                  carrierSide: cSide,
                  carrierPos,
                  defPos,
                  stepCounter: s.stepCounter,
                });
                s.carrierDribbleTarget = esc;
                s.carrierDribbleIntent = 'turn_back';
                s.carrierDribbleSpeedMult = 1.12;
                s.carrierDribbleSecs = 0.55;
              }
              s.decisionCooldownSecs = Math.min(s.decisionCooldownSecs, 0.08);
              continue;
            }
          }

          const dx = a.x - h.x;
          const dy = a.y - h.y;
          const dist = Math.hypot(dx, dy);
          if (dist < minOppTeamDist) {
            const push = Math.min(
              maxOppPush,
              (minOppTeamDist - dist) * 0.14 * sepScale
            );
            const nx = dist > 0.01 ? dx / dist : 1;
            const ny = dist > 0.01 ? dy / dist : i % 2 === 0 ? 1 : -1;
            h.x = Math.max(
              PLAYER_COURT_BOUNDS.minX,
              Math.min(PLAYER_COURT_BOUNDS.maxX, h.x - nx * push)
            );
            h.y = Math.max(
              PLAYER_COURT_BOUNDS.minY,
              Math.min(PLAYER_COURT_BOUNDS.maxY, h.y - ny * push)
            );
            a.x = Math.max(
              PLAYER_COURT_BOUNDS.minX,
              Math.min(PLAYER_COURT_BOUNDS.maxX, a.x + nx * push)
            );
            a.y = Math.max(
              PLAYER_COURT_BOUNDS.minY,
              Math.min(PLAYER_COURT_BOUNDS.maxY, a.y + ny * push)
            );

            if (vh && va) {
              const relVn = (va.vx - vh.vx) * nx + (va.vy - vh.vy) * ny;
              if (relVn < 0) {
                const damp = relVn * 0.4;
                vh.vx += nx * damp;
                vh.vy += ny * damp;
                va.vx -= nx * damp;
                va.vy -= ny * damp;
              }
            }
          }
        }
      }

      if (
        hadFrontalBlockThisTick &&
        s.ball.mode === 'carry' &&
        s.frontalImmunitySecs <= 0
      ) {
        s.frontalContactSecs += simDt;
        const canPopLoose =
          s.ball.ownerSlot > 0 &&
          (!dueActionEvent || s.ball.ownerSide !== getEventWantSide(dueActionEvent));
        const frontalCarrierProf =
          (s.ball.ownerSide === 'home' ? homeProfiles : awayProfiles)[
          s.ball.ownerSlot
          ];
        const frontalDefProf =
          (frontalDefSide === 'home' ? homeProfiles : awayProfiles)[
          frontalDefSlot
          ];
        const carrierHoldStr = frontalCarrierProf?.physical ?? 48;
        const defTackleStr = frontalDefProf
          ? frontalDefProf.defending * 0.55 + frontalDefProf.physical * 0.45
          : 48;
        const frontalBrickTier = getSlotTraitTier(frontalDefProf, 'brick_wall');
        const frontalContactThreshold = Math.max(
          0.12,
          Math.min(
            0.3,
            0.22 +
            (carrierHoldStr - defTackleStr) * 0.0022 -
            frontalBrickTier * 0.025 -
            (s.duelDefReadSecs > 0 ? 0.035 : 0)
          )
        );
        if (
          canPopLoose &&
          frontalCarrierPos &&
          frontalCarrierVel &&
          frontalDefPos &&
          frontalDefVel &&
          (s.frontalContactSecs >= frontalContactThreshold ||
            (frontalPenetration >= 4.5 && frontalClosingSpeed >= 1.3))
        ) {
          const bRef = s.ball;
          const prevOwnerSide = bRef.ownerSide;
          const prevOwnerSlot = bRef.ownerSlot;
          s.lastPasserSide = null;
          if (frontalBrickTier > 0) {
            triggerTraitPulse(frontalDefSide, frontalDefSlot, 'brick_wall', 0.75);
          }
          if (frontalDefSide === 'home') {
            recordHomeStat(frontalDefSlot, (l) => {
              l.interceptions += 1;
            });
            recordHomeTackleWin(frontalDefSlot);
          }
          const pop = resolveFrontalDispossession({
            carrierSide: prevOwnerSide,
            carrierPos: frontalCarrierPos,
            carrierVel: frontalCarrierVel,
            defPos: frontalDefPos,
            defVel: frontalDefVel,
            stepCounter: s.stepCounter,
          });
          bRef.x = pop.ballX;
          bRef.y = pop.ballY;
          bRef.mode = 'loose';
          bRef.clearTarget = null;
          bRef.shotOutcome = 'none';
          bRef.vx = pop.ballVx;
          bRef.vy = pop.ballVy;
          bRef.looseAgeSecs = 0;
          bRef.looseGraceSide = prevOwnerSide;
          bRef.looseGraceSlot = prevOwnerSlot;
          bRef.looseGraceSecs = 0.34;
          bRef.loosePickupLockSecs = 0.08;
          bRef.ownerSide = frontalDefSide;
          bRef.ownerSlot = frontalDefSlot;
          s.frontalImmunitySecs = 0.42;
          s.frontalContactSecs = 0;
          s.carrySecs = 0;
          s.pivotLayoffPending = false;
          s.oneTouchPending = 'none';
          s.oneTwoPasserSlot = null;
          s.oneTwoSecs = 0;
          s.carrierDribbleTarget = null;
          s.carrierDribbleIntent = 'none';
          s.carrierDribbleSecs = 0;
          s.callout = {
            text: 'STOPPED!',
            cls: 'bg-amber-400 text-slate-950 border-amber-200',
            ttlSecs: 1.1,
          };
          if (displayMin > s.lastAutoLogMinute) {
            s.lastAutoLogMinute = displayMin;
            s.feed = [
              ...s.feed,
              {
                id: `stop-${s.stepCounter}`,
                minute: displayMin,
                text:
                  frontalDefSide === 'home'
                    ? `${String(displayMin).padStart(2, '0')}' - 🛡️ ${helperName(frontalDefSlot)} steps in solidly and knocks the ball loose!`
                    : `${String(displayMin).padStart(2, '0')}' - 🛡️ ${cleanOppName} stands ${helperName(prevOwnerSlot)} up and pokes it free!`,
                kind: 'info',
              },
            ];
          }
        }
      } else {
        s.frontalContactSecs = 0;
      }

      // 3. Goalkeeper clearance (outfielders gently clear 26px around either keeper)
      for (const gk of [s.homePos[0]!, s.awayPos[0]!]) {
        for (const teamPos of [s.homePos, s.awayPos]) {
          for (let i = 1; i <= 4; i++) {
            const p = teamPos[i]!;
            if (
              s.ball.mode === 'loose' &&
              Math.hypot(p.x - s.ball.x, p.y - s.ball.y) <= 24
            ) {
              continue;
            }
            const dx = p.x - gk.x;
            const dy = p.y - gk.y;
            const dist = Math.hypot(dx, dy);
            if (dist < minGkDist) {
              const push = Math.min(
                0.9 * sepScale,
                (minGkDist - dist) * 0.22 * sepScale
              );
              const nx = dist > 0.01 ? dx / dist : gk.x < 260 ? 1 : -1;
              const ny = dist > 0.01 ? dy / dist : 0;
              p.x = Math.max(
                PLAYER_COURT_BOUNDS.minX,
                Math.min(PLAYER_COURT_BOUNDS.maxX, p.x + nx * push)
              );
              p.y = Math.max(
                PLAYER_COURT_BOUNDS.minY,
                Math.min(PLAYER_COURT_BOUNDS.maxY, p.y + ny * push)
              );
            }
          }
        }
      }

      // 4. Advance Ball State Machine (free-flight indoor cage physics)
      const launchFreeBall = (
        toX: number,
        toY: number,
        durationSecs: number,
        opts?: {
          frictionPerSec?: number;
          minSpeed?: number;
          maxSpeed?: number;
          graceSide?: 'home' | 'away';
          graceSlot?: number;
          graceSecs?: number;
          lineColor?: string;
        }
      ) => {
        s.passLineColor = opts?.lineColor ?? '#fef08a';
        const bRef = s.ball;
        bRef.fromX = bRef.x;
        bRef.fromY = bRef.y;
        bRef.toX = toX;
        bRef.toY = toY;
        bRef.flightT = 0;
        bRef.flightDurationSecs = durationSecs;
        bRef.passAgeSecs = 0;
        bRef.wallBounced = false;
        bRef.looseAgeSecs = 0;
        bRef.looseGraceSide = opts?.graceSide ?? bRef.ownerSide;
        bRef.looseGraceSlot = opts?.graceSlot ?? bRef.ownerSlot;
        bRef.looseGraceSecs = opts?.graceSecs ?? 0.12;
        bRef.loosePickupLockSecs = 0;
        const vel = computeBallLaunchVelocity(
          { x: bRef.x, y: bRef.y },
          { x: toX, y: toY },
          durationSecs,
          opts?.frictionPerSec ?? 0.72,
          opts?.minSpeed ?? 115,
          opts?.maxSpeed ?? 480
        );
        bRef.vx = vel.vx;
        bRef.vy = vel.vy;
      };

      const startGkBuildUpFor = (defSide: 'home' | 'away') => {
        const atkSide = defSide === 'home' ? 'away' : 'home';
        const defSideTactic = defSide === 'home' ? ourTactic : oppTactic;
        const atkSideTactic = atkSide === 'home' ? ourTactic : oppTactic;
        const defGkProf = (defSide === 'home' ? homeProfiles : awayProfiles)[0];
        const gkSweeperTier = getSlotTraitTier(defGkProf, 'sweeper_keeper');
        const saveMidDiff =
          defSide === 'home'
            ? resolvedHomeZones.midfield - resolvedAwayZones.midfield
            : resolvedAwayZones.midfield - resolvedHomeZones.midfield;
        const bRef = s.ball;
        bRef.mode = 'carry';
        bRef.vx = 0;
        bRef.vy = 0;
        bRef.loosePickupLockSecs = 0;
        bRef.clearTarget = null;
        bRef.ownerSide = defSide;
        bRef.ownerSlot = 0;
        bRef.targetSide = defSide;
        bRef.targetSlot = 0;
        s.carrySecs = 0;
        s.spellPassCount = 0;
        s.targetSpellPasses = computeTargetSpellPasses(
          defSideTactic,
          atkSideTactic,
          defSideTactic === 'Counter',
          s.stepCounter,
          saveMidDiff
        );
        s.counterBreakSecs = 0;
        s.buildUpSecs = defSideTactic === 'Counter' ? 1.3 : 3.2;
        s.gkTouchedInOwnHalf = false;
        s.cierreSurgeSlot = null;
        s.cierreSurgeSecs = 0;
        s.cierreSurgeLane = 'none';
        s.oneTwoPasserSlot = null;
        s.oneTwoSecs = 0;
        s.attackAdvance = 0.04;
        s.decisionCooldownSecs = Math.max(0.45, 0.85 - gkSweeperTier * 0.16);
      };

      const b = s.ball;
      if (b.mode !== 'loose') {
        b.loosePickupLockSecs = 0;
      }
      if (b.mode !== 'celebrate' && b.mode !== 'loose') {
        const tickWeight = realDt / 0.05;
        if (b.ownerSide === 'home') {
          s.stats.homePossessionTicks += tickWeight;
        } else {
          s.stats.awayPossessionTicks += tickWeight;
        }
      }
      if (b.mode === 'celebrate') {
        s.celebrationSecs -= simDt;
        b.x = moveToward(b.x, 260, 16 * (simDt / 0.05));
        b.y = moveToward(b.y, 130, 16 * (simDt / 0.05));
        b.vx = 0;
        b.vy = 0;
        if (s.celebrationSecs <= 0) {
          const kickOffSide = b.ownerSide;
          const kickOffTactic = kickOffSide === 'home' ? ourTactic : oppTactic;
          const defKickOffTactic = kickOffSide === 'home' ? oppTactic : ourTactic;
          const kickOffMidDiff =
            kickOffSide === 'home'
              ? resolvedHomeZones.midfield - resolvedAwayZones.midfield
              : resolvedAwayZones.midfield - resolvedHomeZones.midfield;
          const recvArr = kickOffSide === 'home' ? s.homePos : s.awayPos;
          const kickOffTargetSlot = pickKickoffReceiverSlot(
            kickOffSide === 'home' ? homeProfiles : awayProfiles,
            4
          );
          const recv = recvArr[kickOffTargetSlot] ?? recvArr[1]!;

          s.homeRoleMap = [0, 1, 2, 3, 4];
          s.awayRoleMap = [0, 1, 2, 3, 4];
          s.spellPassCount = 1;
          s.targetSpellPasses = computeTargetSpellPasses(
            kickOffTactic,
            defKickOffTactic,
            false,
            s.stepCounter,
            kickOffMidDiff
          );
          s.counterBreakSecs = 0;
          s.gkTouchedInOwnHalf = false;
          s.cierreSurgeSlot = null;
          s.cierreSurgeSecs = 0;
          s.cierreSurgeLane = 'none';
          s.pivotLayoffPending = false;
          s.oneTouchPending = 'none';
          s.attackAdvance = 0.28;

          s.lastPasserSide = kickOffSide;
          s.lastPasserSlot = 4;
          if (kickOffSide === 'home') {
            recordHomeStat(4, (l) => {
              l.passesAttempted += 1;
            });
          }
          b.mode = 'pass';
          b.ownerSide = kickOffSide;
          b.ownerSlot = 4;
          b.targetSide = kickOffSide;
          b.targetSlot = kickOffTargetSlot;
          b.clearTarget = null;
          launchFreeBall(recv.x, recv.y, 0.46, {
            graceSide: kickOffSide,
            graceSlot: 4,
            graceSecs: 0.14,
          });
        }
      } else if (b.mode === 'pass') {
        const passStep = stepCageBallPhysics({
          x: b.x,
          y: b.y,
          vx: b.vx,
          vy: b.vy,
          dt: simDt,
          frictionPerSec: 0.72,
          wallRestitution: 0.78,
          endWallRestitution: 0.75,
          allowGoalEntry: 'none',
        });
        b.x = passStep.x;
        b.y = passStep.y;
        b.vx = passStep.vx;
        b.vy = passStep.vy;
        b.passAgeSecs += simDt;
        b.looseGraceSecs = Math.max(0, b.looseGraceSecs - simDt);
        b.flightT = Math.min(
          1,
          b.passAgeSecs / Math.max(0.15, b.flightDurationSecs)
        );

        if (passStep.bounced) {
          b.wallBounced = true;
          b.mode = 'loose';
          b.clearTarget = null;
          b.looseAgeSecs = 0;
        } else {
          // Check in-flight interception with any adversary so passes never phase through opponents
          let hitOppIdx = -1;
          if (
            (!dueActionEvent || b.targetSide !== getEventWantSide(dueActionEvent)) &&
            b.passAgeSecs >= 0.05
          ) {
            const defSide: 'home' | 'away' =
              b.targetSide === 'home' ? 'away' : 'home';
            const defPosArr = defSide === 'home' ? s.homePos : s.awayPos;
            const defProfiles = defSide === 'home' ? homeProfiles : awayProfiles;
            const atkProfiles =
              b.ownerSide === 'home' ? homeProfiles : awayProfiles;
            const atkPassVal =
              atkProfiles[b.ownerSlot]?.passing ??
              (defSide === 'home'
                ? resolvedAwayZones.midfield
                : resolvedHomeZones.midfield);
            let hitDefVal =
              defSide === 'home'
                ? resolvedHomeZones.defense
                : resolvedAwayZones.defense;
            const sideDefZone = hitDefVal;
            for (let k = 0; k < defPosArr.length; k++) {
              const opp = defPosArr[k]!;
              const defProf = defProfiles[k];
              const indivDef = defProf
                ? k === 0
                  ? defProf.positioning * 0.65 + defProf.reflexes * 0.35
                  : defProf.defending
                : sideDefZone;
              const brickWallTier = getSlotTraitTier(defProf, 'brick_wall');
              const slotDefVal = indivDef * 0.55 + sideDefZone * 0.45;
              const interceptRadius = Math.max(
                10.0,
                Math.min(
                  16.2,
                  12.2 +
                  (slotDefVal - atkPassVal) * 0.055 +
                  brickWallTier * 1.25
                )
              );
              if (Math.hypot(b.x - opp.x, b.y - opp.y) <= interceptRadius) {
                hitOppIdx = k;
                hitDefVal = slotDefVal;
                break;
              }
            }

            if (hitOppIdx !== -1) {
              s.stepCounter += 1;
              b.clearTarget = null;
              s.lastPasserSide = null;
              if (getSlotTraitTier(defProfiles[hitOppIdx], 'brick_wall') > 0) {
                triggerTraitPulse(defSide, hitOppIdx, 'brick_wall', 0.75);
              }
              if (defSide === 'home') {
                s.stats.homeInterceptions += 1;
                recordHomeStat(hitOppIdx, (l) => {
                  l.interceptions += 1;
                });
                recordHomeTackleWin(hitOppIdx);
              } else {
                s.stats.awayInterceptions += 1;
              }
              const interceptRoll =
                hashSeed(`${baseSeed}_int_${s.stepCounter}`) % 100;
              const defSideTactic = defSide === 'home' ? ourTactic : oppTactic;
              const atkSideTactic = defSide === 'home' ? oppTactic : ourTactic;
              const defMidDiff =
                defSide === 'home'
                  ? resolvedHomeZones.midfield - resolvedAwayZones.midfield
                  : resolvedAwayZones.midfield - resolvedHomeZones.midfield;
              const passerSlot = b.ownerSlot;

              s.pivotLayoffPending = false;
              s.gkTouchedInOwnHalf = false;
              s.cierreSurgeSlot = null;
              s.cierreSurgeSecs = 0;
              s.cierreSurgeLane = 'none';
              s.spellPassCount = 1;
              s.targetSpellPasses = computeTargetSpellPasses(
                defSideTactic,
                atkSideTactic,
                defSideTactic === 'Counter',
                interceptRoll,
                defMidDiff
              );
              s.counterBreakSecs = defSideTactic === 'Counter' ? 2.8 : 0.9;
              s.attackAdvance = defSideTactic === 'Counter' ? 0.52 : 0.28;

              const cleanInterceptCutoff = Math.max(
                55,
                Math.min(88, 70 + Math.round((hitDefVal - atkPassVal) * 0.4))
              );
              if (hitOppIdx === 0 || interceptRoll < cleanInterceptCutoff) {
                b.mode = 'carry';
                b.vx = 0;
                b.vy = 0;
                s.carrySecs = 0;
                b.ownerSide = defSide;
                b.ownerSlot = hitOppIdx;
                b.targetSide = defSide;
                b.targetSlot = hitOppIdx;
                s.decisionCooldownSecs = 0.36;

                if (defSide === 'home') {
                  s.callout = {
                    text:
                      ourTactic === 'Counter'
                        ? '3-LANE FAST BREAK!'
                        : 'INTERCEPTED!',
                    cls: 'bg-cyan-400 text-slate-950 border-cyan-200',
                    ttlSecs: 1.4,
                  };
                } else {
                  s.callout = {
                    text: 'INTERCEPTED!',
                    cls: 'bg-amber-400 text-slate-950 border-amber-200',
                    ttlSecs: 1.2,
                  };
                }

                if (displayMin > s.lastAutoLogMinute) {
                  s.lastAutoLogMinute = displayMin;
                  s.feed = [
                    ...s.feed,
                    {
                      id: `int-${s.stepCounter}`,
                      minute: displayMin,
                      text:
                        defSide === 'home'
                          ? `${String(displayMin).padStart(2, '0')}' - ⚡ ${helperName(hitOppIdx)} reads the passing lane and intercepts the ball!`
                          : `${String(displayMin).padStart(2, '0')}' - ⚡ Misplaced pass by ${helperName(passerSlot)} is cut out by ${cleanOppName}!`,
                      kind: 'info',
                    },
                  ];
                }
              } else {
                // 30% Missed Pass / Deflection: physical ricochet into live loose ball
                const blocker = defPosArr[hitOppIdx]!;
                const rdx = b.x - blocker.x;
                const rdy = b.y - blocker.y;
                const rLen = Math.hypot(rdx, rdy);
                const rAngle = s.stepCounter % 2 === 0 ? 0.55 : -0.55;
                const bSpd = Math.hypot(b.vx, b.vy) || 160;
                const defSpd = Math.max(120, Math.min(220, bSpd * 0.68));
                const baseUx = rLen > 0.5 ? rdx / rLen : -b.vx / bSpd;
                const baseUy = rLen > 0.5 ? rdy / rLen : -b.vy / bSpd;
                b.mode = 'loose';
                b.clearTarget = null;
                b.ownerSide = defSide;
                b.ownerSlot = hitOppIdx;
                b.vx =
                  (baseUx * Math.cos(rAngle) - baseUy * Math.sin(rAngle)) *
                  defSpd;
                b.vy =
                  (baseUx * Math.sin(rAngle) + baseUy * Math.cos(rAngle)) *
                  defSpd;
                b.looseAgeSecs = 0;
                b.looseGraceSide = defSide;
                b.looseGraceSlot = hitOppIdx;
                b.looseGraceSecs = 0.14;

                if (displayMin > s.lastAutoLogMinute) {
                  s.lastAutoLogMinute = displayMin;
                  s.feed = [
                    ...s.feed,
                    {
                      id: `deflect-${s.stepCounter}`,
                      minute: displayMin,
                      text: `${String(displayMin).padStart(2, '0')}' - ❌ Pass deflected in midfield—loose ball scramble!`,
                      kind: 'info',
                    },
                  ];
                }
              }
            }
          }

          if (hitOppIdx === -1 && b.mode === 'pass' && b.passAgeSecs >= 0.04) {
            const receiverArr = b.targetSide === 'home' ? s.homePos : s.awayPos;
            const trapOrder = [
              b.targetSlot,
              1,
              2,
              3,
              4,
              ...(b.targetSlot === 0 || b.passAgeSecs >= 0.2 ? [0] : []),
            ];
            let trappedSlot = -1;
            let bestTrapD = 15.5;
            const seen = new Set<number>();
            for (let t = 0; t < trapOrder.length; t++) {
              const slotIdx = trapOrder[t]!;
              if (seen.has(slotIdx)) continue;
              seen.add(slotIdx);
              if (
                b.looseGraceSecs > 0 &&
                b.looseGraceSide === b.targetSide &&
                b.looseGraceSlot === slotIdx
              ) {
                continue;
              }
              const candP = receiverArr[slotIdx];
              if (!candP) continue;
              const d = Math.hypot(b.x - candP.x, b.y - candP.y);
              if (d <= bestTrapD) {
                bestTrapD = d;
                trappedSlot = slotIdx;
                if (slotIdx === b.targetSlot) break;
              }
            }

            if (trappedSlot !== -1) {
              const possessionFlipped = b.ownerSide !== b.targetSide;
              const prevPasserSide = b.ownerSide;
              const prevPasserSlot = b.ownerSlot;
              const wasClearance = Boolean(b.clearTarget);
              b.mode = 'carry';
              b.vx = 0;
              b.vy = 0;
              s.carrySecs = 0;
              b.clearTarget = null;
              b.ownerSide = b.targetSide;
              b.ownerSlot = trappedSlot;
              b.targetSlot = trappedSlot;
              if (possessionFlipped) {
                s.lastPasserSide = null;
                s.spellPassCount = 1;
                s.gkTouchedInOwnHalf = false;
                s.cierreSurgeSlot = null;
                s.cierreSurgeSecs = 0;
                s.cierreSurgeLane = 'none';
                if (b.targetSide === 'home') {
                  s.stats.homeInterceptions += 1;
                  recordHomeStat(trappedSlot, (l) => {
                    l.interceptions += 1;
                  });
                  recordHomeTackleWin(trappedSlot);
                } else {
                  s.stats.awayInterceptions += 1;
                }
              } else {
                if (b.targetSide === 'home') {
                  s.stats.homePasses += 1;
                  if (
                    !wasClearance &&
                    prevPasserSide === 'home' &&
                    prevPasserSlot !== trappedSlot
                  ) {
                    recordHomeStat(prevPasserSlot, (l) => {
                      l.passesCompleted += 1;
                    });
                  }
                } else {
                  s.stats.awayPasses += 1;
                }
              }
              const ownerTactic = b.targetSide === 'home' ? ourTactic : oppTactic;
              const defTactic = b.targetSide === 'home' ? oppTactic : ourTactic;
              const recvOppArr = b.targetSide === 'home' ? s.awayPos : s.homePos;
              const recvProfiles =
                b.targetSide === 'home' ? homeProfiles : awayProfiles;
              const markerProfiles =
                b.targetSide === 'home' ? awayProfiles : homeProfiles;
              const recvRoleMap =
                b.targetSide === 'home' ? s.homeRoleMap : s.awayRoleMap;
              const recvIsPivot =
                b.targetSide === 'home' ? isHomePivotShape : isAwayPivotShape;
              const recvFmt = b.targetSide === 'home' ? ourFormation : oppFormation;
              const recvPos = receiverArr[trappedSlot] ?? receiverArr[0]!;
              const recvRole = recvRoleMap[trappedSlot] ?? trappedSlot;
              const recvPivotCheck = detectPivotBackToGoal({
                side: b.targetSide,
                carrierSlot: trappedSlot,
                carrierRole: recvRole,
                formation: recvFmt,
                isPivotShape: recvIsPivot,
                carrierPos: recvPos,
                oppPositions: recvOppArr,
              });
              const recvTrap = detectTouchlineTrapEscape({
                side: b.targetSide,
                ball: {
                  x: recvPos.x,
                  y: recvPos.y,
                  ownerSlot: trappedSlot,
                  mode: 'carry',
                },
                ownPositions: receiverArr,
                oppPositions: recvOppArr,
                counterBreakSecs: s.counterBreakSecs,
              });
              if (trappedSlot === 0) {
                s.gkTouchedInOwnHalf = true;
              }
              let nearestRecvMarkerSlot = 1;
              let nearestRecvMarkerDist = Infinity;
              for (let mk = 1; mk < recvOppArr.length; mk++) {
                const mOpp = recvOppArr[mk]!;
                const md = Math.hypot(mOpp.x - recvPos.x, mOpp.y - recvPos.y);
                if (md < nearestRecvMarkerDist) {
                  nearestRecvMarkerDist = md;
                  nearestRecvMarkerSlot = mk;
                }
              }
              const recvProfile = recvProfiles[trappedSlot];
              const recvRivalId =
                recvProfile && recvProfile.personality.rivalPassPenalty >= 60
                  ? recvProfile.personality.rivalPlayerId
                  : undefined;
              const recvRivalSlot = recvRivalId
                ? recvProfiles.findIndex(
                  (prof, idx) =>
                    idx > 0 &&
                    idx !== trappedSlot &&
                    prof.playerId === recvRivalId
                )
                : -1;
              const oneTouchActive =
                s.oneTwoSecs > 0 &&
                s.oneTwoPasserSlot !== null &&
                s.oneTwoPasserSlot !== prevPasserSlot &&
                s.oneTwoPasserSlot !== recvRivalSlot;
              const oneTouchRoll =
                hashSeed(`${baseSeed}_ot_${s.stepCounter}_${trappedSlot}`) % 100;
              const oneTouchMode = evaluateOneTouchWindow({
                side: b.targetSide,
                receiverSlot: trappedSlot,
                receiverPos: recvPos,
                oppPositions: recvOppArr,
                oneTwoActiveForReceiver: oneTouchActive,
                pivotLayoffPending: s.pivotLayoffPending,
                isTrapEscape: recvTrap.active,
                isPivotBackToGoal: recvPivotCheck.isBackToGoal,
                counterBreakSecs: s.counterBreakSecs,
                receiverPassing: recvProfile?.passing,
                receiverShooting: recvProfile?.shooting,
                playmakerTier: getSlotTraitTier(recvProfile, 'deep_playmaker'),
                finisherTier: getSlotTraitTier(
                  recvProfile,
                  'clinical_finisher'
                ),
                shotAggression: recvProfile?.personality.shotAggression ?? 0,
                pressComposureDelta:
                  recvProfile?.personality.pressComposureDelta ?? 0,
                roll: oneTouchRoll,
              });
              if (oneTouchMode !== 'none') {
                s.oneTouchPending = oneTouchMode;
                s.decisionCooldownSecs = 0;
              } else {
                const recvCanonX =
                  b.targetSide === 'home' ? recvPos.x : 520 - recvPos.x;
                const recvCanonY =
                  b.targetSide === 'home' ? recvPos.y : 260 - recvPos.y;
                const recvClearBoxShot =
                  trappedSlot > 0 &&
                  recvCanonX >= 368 &&
                  Math.abs(recvCanonY - 130) <= 58 &&
                  isCarrierThroughOnGoal({
                    side: b.targetSide,
                    carrierPos: recvPos,
                    oppPositions: recvOppArr,
                  }).hasClearShotLane;
                s.oneTouchPending = 'none';
                s.decisionCooldownSecs = computeReceptionDecisionCooldown({
                  receiverSlot: trappedSlot,
                  receiverPos: recvPos,
                  oppPositions: recvOppArr,
                  ownerTactic,
                  defTactic,
                  oneTwoActiveForReceiver: oneTouchActive,
                  counterBreakSecs: s.counterBreakSecs,
                  pivotLayoffPending: s.pivotLayoffPending,
                  isTrapEscape: recvTrap.active,
                  isPivotBackToGoal: recvPivotCheck.isBackToGoal,
                  receiverPassing: recvProfile?.passing,
                  markerDefending:
                    markerProfiles[nearestRecvMarkerSlot]?.defending,
                  playmakerTier: getSlotTraitTier(
                    recvProfile,
                    'deep_playmaker'
                  ),
                  clutchActive:
                    b.targetSide === 'home' ? homeClutchActive : awayClutchActive,
                  pressComposureDelta:
                    recvProfile?.personality.pressComposureDelta ?? 0,
                  hasClearBoxShot: recvClearBoxShot,
                  stepCounter: s.stepCounter,
                });
              }
            } else if (
              b.passAgeSecs >= b.flightDurationSecs * 1.18 ||
              passStep.speed < 44
            ) {
              b.mode = 'loose';
              b.clearTarget = null;
              b.looseAgeSecs = 0;
            }
          }
        }
      } else if (b.mode === 'loose') {
        const looseStep = stepCageBallPhysics({
          x: b.x,
          y: b.y,
          vx: b.vx,
          vy: b.vy,
          dt: simDt,
          frictionPerSec: 0.92,
          wallRestitution: 0.78,
          endWallRestitution: 0.75,
          allowGoalEntry: 'none',
        });
        b.x = looseStep.x;
        b.y = looseStep.y;
        b.vx = looseStep.vx;
        b.vy = looseStep.vy;
        b.looseAgeSecs += simDt;
        b.looseGraceSecs = Math.max(0, b.looseGraceSecs - simDt);
        b.loosePickupLockSecs = Math.max(0, b.loosePickupLockSecs - simDt);

        let winSide: 'home' | 'away' | null = null;
        let winSlot = -1;
        if (b.loosePickupLockSecs <= 0) {
          let bestTrapDist =
            b.looseAgeSecs >= 0.9 && looseStep.speed < 28
              ? Math.min(20.5, 15.5 + (b.looseAgeSecs - 0.9) * 5)
              : 15.5;
          for (const sideKey of ['home', 'away'] as const) {
            const arr = sideKey === 'home' ? s.homePos : s.awayPos;
            const sideProfs = sideKey === 'home' ? homeProfiles : awayProfiles;
            const allowGk =
              (sideKey === 'home' ? b.x <= 108 : b.x >= 412) ||
              (b.targetSide === sideKey &&
                b.targetSlot === 0 &&
                (sideKey === 'home' ? b.x <= 220 : b.x >= 300));
            for (let k = allowGk ? 0 : 1; k <= 4; k++) {
              if (
                b.looseGraceSecs > 0 &&
                b.looseGraceSide === sideKey &&
                b.looseGraceSlot === k
              ) {
                continue;
              }
              const p = arr[k]!;
              const prof = sideProfs[k];
              const physBonus = prof ? (prof.physical - 50) * 0.025 : 0;
              const candTrapDist = bestTrapDist + physBonus;
              const d = Math.hypot(b.x - p.x, b.y - p.y);
              if (d <= candTrapDist) {
                bestTrapDist = d;
                winSide = sideKey;
                winSlot = k;
              }
            }
          }
        }

        if (winSide !== null && winSlot !== -1) {
          const possessionFlipped = b.ownerSide !== winSide;
          b.mode = 'carry';
          b.loosePickupLockSecs = 0;
          b.clearTarget = null;
          b.shotOutcome = 'none';
          b.ownerSide = winSide;
          b.ownerSlot = winSlot;
          b.targetSide = winSide;
          b.targetSlot = winSlot;
          b.vx = 0;
          b.vy = 0;
          s.carrySecs = 0;
          s.pivotLayoffPending = false;
          s.oneTouchPending = 'none';
          s.carrierDribbleTarget = null;
          s.carrierDribbleIntent = 'none';
          s.carrierDribbleSecs = 0;

          if (possessionFlipped) {
            s.lastPasserSide = null;
            s.spellPassCount = 1;
            s.gkTouchedInOwnHalf = false;
            s.cierreSurgeSlot = null;
            s.cierreSurgeSecs = 0;
            s.cierreSurgeLane = 'none';
            s.oneTwoPasserSlot = null;
            s.oneTwoSecs = 0;
            const winTactic = winSide === 'home' ? ourTactic : oppTactic;
            const loseTactic = winSide === 'home' ? oppTactic : ourTactic;
            const winMidDiff =
              winSide === 'home'
                ? resolvedHomeZones.midfield - resolvedAwayZones.midfield
                : resolvedAwayZones.midfield - resolvedHomeZones.midfield;
            s.targetSpellPasses = computeTargetSpellPasses(
              winTactic,
              loseTactic,
              winTactic === 'Counter',
              s.stepCounter,
              winMidDiff
            );
            s.counterBreakSecs = winTactic === 'Counter' ? 2.4 : 0.7;
            s.attackAdvance = winTactic === 'Counter' ? 0.52 : 0.28;
            if (winSide === 'home') {
              s.stats.homeInterceptions += 1;
              recordHomeStat(winSlot, (l) => {
                l.interceptions += 1;
              });
              recordHomeTackleWin(winSlot);
            } else {
              s.stats.awayInterceptions += 1;
            }
          } else {
            if (winSide === 'home') {
              s.stats.homePasses += 1;
            } else {
              s.stats.awayPasses += 1;
            }
          }

          const winOppArr = winSide === 'home' ? s.awayPos : s.homePos;
          const winOwnArr = winSide === 'home' ? s.homePos : s.awayPos;
          const winPos = winOwnArr[winSlot] ?? winOwnArr[0]!;
          let winMinOpp = Infinity;
          let nearestOpp: { x: number; y: number } | null = null;
          for (let k = 1; k < winOppArr.length; k++) {
            const opp = winOppArr[k]!;
            const d = Math.hypot(winPos.x - opp.x, winPos.y - opp.y);
            if (d < winMinOpp) {
              winMinOpp = d;
              nearestOpp = opp;
            }
          }
          const winCanonX =
            winSide === 'home' ? winPos.x : 520 - winPos.x;
          const winCanonY =
            winSide === 'home' ? winPos.y : 260 - winPos.y;
          const winBoxReboundShot =
            winSlot > 0 &&
            winCanonX >= 372 &&
            Math.abs(winCanonY - 130) <= 56 &&
            isCarrierThroughOnGoal({
              side: winSide,
              carrierPos: winPos,
              oppPositions: winOppArr,
            }).hasClearShotLane;

          if (winBoxReboundShot) {
            // Loose rebound right in front of goal with a clear lane: face net and snap immediately
            b.faceX = winSide === 'home' ? 1 : -1;
            b.faceY = 0;
            s.oneTouchPending = 'shot';
            s.decisionCooldownSecs = 0.05;
          } else {
            if (nearestOpp && winMinOpp <= 32) {
              const awayDist = Math.max(0.01, winMinOpp);
              b.faceX = (winPos.x - nearestOpp.x) / awayDist;
              b.faceY = (winPos.y - nearestOpp.y) / awayDist;
              if (winSlot > 0 && winMinOpp <= 28) {
                s.carrierDribbleTarget = computeFrontalEscapeTarget({
                  carrierSide: winSide,
                  carrierPos: winPos,
                  defPos: nearestOpp,
                  stepCounter: s.stepCounter,
                });
                s.carrierDribbleIntent = 'turn_back';
                s.carrierDribbleSpeedMult = 1.12;
                s.carrierDribbleSecs = 0.42;
              }
            }
            if (winSlot === 0) {
              s.gkTouchedInOwnHalf = true;
              s.decisionCooldownSecs = winMinOpp <= 58 ? 0.26 : 0.36;
            } else {
              s.decisionCooldownSecs = winMinOpp <= 42 ? 0.18 : 0.26;
            }
          }
        }
      } else if (b.mode === 'shot') {
        if (b.pendingLogEvent !== null) {
          b.flightT = Math.min(1, b.flightT + simDt / b.flightDurationSecs);
          b.x = b.fromX + (b.toX - b.fromX) * b.flightT;
          b.y = b.fromY + (b.toY - b.fromY) * b.flightT;

          if (b.flightT >= 1) {
            const ev = b.pendingLogEvent;
            const shooterSlot = b.ownerSlot > 0 ? b.ownerSlot : 4;
            s.triggeredEventIds.add(ev.id);
            s.lastAutoLogMinute = Math.max(s.lastAutoLogMinute, displayMin);

            if (b.shotOutcome === 'home_goal') {
              s.liveGoalsFor = Math.min(endGoalsFor, s.liveGoalsFor + 1);
              recordHomeStat(shooterSlot, (l) => {
                l.goals += 1;
              });
              if (
                s.lastPasserSide === 'home' &&
                s.lastPasserSlot >= 0 &&
                s.lastPasserSlot !== shooterSlot
              ) {
                recordHomeStat(s.lastPasserSlot, (l) => {
                  l.assists += 1;
                });
              }
              s.lastPasserSide = null;
              s.callout = {
                text: 'GOAL!!',
                cls: 'bg-emerald-400 text-slate-950 border-emerald-200',
                ttlSecs: 2.6,
              };
              s.feed = [
                ...s.feed,
                {
                  id: ev.id,
                  minute: displayMin,
                  text: formatLiveScheduledShotBubble({
                    outcome: 'home_goal',
                    minute: displayMin,
                    atkSide: 'home',
                    shooterName: helperName(shooterSlot),
                    homeGkName: helperName(0),
                    oppTeamName: cleanOppName,
                    liveGoalsFor: s.liveGoalsFor,
                    liveGoalsAgainst: s.liveGoalsAgainst,
                  }),
                  kind: 'home_goal',
                },
              ];
              b.mode = 'celebrate';
              b.ownerSide = 'away';
              b.ownerSlot = 4;
              b.targetSide = 'away';
              b.targetSlot = 4;
              b.vx = 0;
              b.vy = 0;
              s.celebrationSecs = 1.8;
            } else if (b.shotOutcome === 'opp_goal') {
              s.lastPasserSide = null;
              s.liveGoalsAgainst = Math.min(
                endGoalsAgainst,
                s.liveGoalsAgainst + 1
              );
              s.callout = {
                text: 'OPP GOAL!',
                cls: 'bg-rose-500 text-white border-rose-300',
                ttlSecs: 2.6,
              };
              s.feed = [
                ...s.feed,
                {
                  id: ev.id,
                  minute: displayMin,
                  text: formatLiveScheduledShotBubble({
                    outcome: 'opp_goal',
                    minute: displayMin,
                    atkSide: 'away',
                    shooterName: cleanOppName,
                    homeGkName: helperName(0),
                    oppTeamName: cleanOppName,
                    liveGoalsFor: s.liveGoalsFor,
                    liveGoalsAgainst: s.liveGoalsAgainst,
                  }),
                  kind: 'opp_goal',
                },
              ];
              b.mode = 'celebrate';
              b.ownerSide = 'home';
              b.ownerSlot = 4;
              b.targetSide = 'home';
              b.targetSlot = 4;
              b.vx = 0;
              b.vy = 0;
              s.celebrationSecs = 1.8;
            } else {
              const atkSide = b.ownerSide;
              const defSide: 'home' | 'away' =
                atkSide === 'home' ? 'away' : 'home';
              s.lastPasserSide = null;
              if (defSide === 'home') {
                s.stats.homeSaves += 1;
                recordHomeStat(0, (l) => {
                  l.saves += 1;
                });
                const gkPid = homeProfiles[0]?.playerId;
                if (gkPid && s.keeperSaveDialogueCooldownSecs <= 0) {
                  s.keeperSaveDialogueCooldownSecs = 3.5;
                  s.pendingKeeperSaveEvent = {
                    playerId: gkPid,
                    key: s.stepCounter,
                  };
                }
              } else {
                s.stats.awaySaves += 1;
              }
              startGkBuildUpFor(defSide);
              s.callout = {
                text: 'BIG SAVE!',
                cls: 'bg-sky-400 text-slate-950 border-sky-200',
                ttlSecs: 1.8,
              };
              s.feed = [
                ...s.feed,
                {
                  id: ev.id,
                  minute: displayMin,
                  text: formatLiveScheduledShotBubble({
                    outcome: 'save',
                    minute: displayMin,
                    atkSide,
                    shooterName: helperName(shooterSlot),
                    homeGkName: helperName(0),
                    oppTeamName: cleanOppName,
                    liveGoalsFor: s.liveGoalsFor,
                    liveGoalsAgainst: s.liveGoalsAgainst,
                  }),
                  kind: 'save',
                },
              ];
            }
            b.pendingLogEvent = null;
            b.shotOutcome = 'none';
          }
        } else {
          // Autonomous shot: free-flight physics, zero point-blank block blindspot, cage wall rebounds & live GK parries
          const shotStep = stepCageBallPhysics({
            x: b.x,
            y: b.y,
            vx: b.vx,
            vy: b.vy,
            dt: simDt,
            frictionPerSec: 0.32,
            wallRestitution: 0.78,
            endWallRestitution: 0.75,
            allowGoalEntry: 'none',
          });
          b.x = shotStep.x;
          b.y = shotStep.y;
          b.vx = shotStep.vx;
          b.vy = shotStep.vy;
          b.passAgeSecs += simDt;
          b.flightT = Math.min(
            1,
            b.passAgeSecs / Math.max(0.15, b.flightDurationSecs)
          );

          const atkSide = b.ownerSide;
          const defSide: 'home' | 'away' =
            atkSide === 'home' ? 'away' : 'home';
          const defPosArr = defSide === 'home' ? s.homePos : s.awayPos;
          const defProfiles = defSide === 'home' ? homeProfiles : awayProfiles;
          const shooterSlot = b.ownerSlot > 0 ? b.ownerSlot : 4;
          const recordHomeShotMiss = () => {
            if (atkSide !== 'home' || s.shotMissDialogueCooldownSecs > 0) return;
            const pid = homeProfiles[shooterSlot]?.playerId;
            if (!pid) return;
            s.shotMissDialogueCooldownSecs = 4.5;
            s.pendingShotMissEvent = { playerId: pid, key: s.stepCounter };
          };
          const recordHomeKeeperSave = () => {
            if (defSide !== 'home' || s.keeperSaveDialogueCooldownSecs > 0) return;
            const gkPid = homeProfiles[0]?.playerId;
            if (!gkPid) return;
            s.keeperSaveDialogueCooldownSecs = 3.5;
            s.pendingKeeperSaveEvent = { playerId: gkPid, key: s.stepCounter };
          };

          let blockedBySlot = -1;
          if (b.passAgeSecs >= 0.02 && b.flightT <= 0.88) {
            for (let k = 1; k < defPosArr.length; k++) {
              const defP = defPosArr[k]!;
              const defProf = defProfiles[k];
              const blkBrickTier = getSlotTraitTier(defProf, 'brick_wall');
              const blkRadius = defProf
                ? Math.max(
                  11.5,
                  Math.min(
                    16.5,
                    13.5 +
                    ((defProf.defending * 0.7 + defProf.physical * 0.3) - 48) *
                    0.045 +
                    blkBrickTier * 1.3
                  )
                )
                : 13.5;
              if (Math.hypot(b.x - defP.x, b.y - defP.y) <= blkRadius) {
                blockedBySlot = k;
                break;
              }
            }
          }

          if (blockedBySlot !== -1) {
            recordHomeShotMiss();
            s.lastPasserSide = null;
            if (getSlotTraitTier(defProfiles[blockedBySlot], 'brick_wall') > 0) {
              triggerTraitPulse(defSide, blockedBySlot, 'brick_wall', 0.75);
            }
            if (defSide === 'home') {
              s.stats.homeInterceptions += 1;
              recordHomeStat(blockedBySlot, (l) => {
                l.interceptions += 1;
              });
              recordHomeTackleWin(blockedBySlot);
            } else {
              s.stats.awayInterceptions += 1;
            }
            const defP = defPosArr[blockedBySlot]!;
            const rdx = b.x - defP.x;
            const rdy = b.y - defP.y;
            const rLen = Math.hypot(rdx, rdy);
            const rAngle = s.stepCounter % 2 === 0 ? 0.42 : -0.42;
            const spd = Math.max(135, Math.min(245, shotStep.speed * 0.56));
            const fallbackDir = defSide === 'home' ? 1 : -1;
            const ux = rLen > 0.5 ? rdx / rLen : fallbackDir;
            const uy = rLen > 0.5 ? rdy / rLen : 0.25;
            b.mode = 'loose';
            b.clearTarget = null;
            b.shotOutcome = 'none';
            b.ownerSide = defSide;
            b.ownerSlot = blockedBySlot;
            b.vx = (ux * Math.cos(rAngle) - uy * Math.sin(rAngle)) * spd;
            b.vy = (ux * Math.sin(rAngle) + uy * Math.cos(rAngle)) * spd;
            b.looseAgeSecs = 0;
            b.looseGraceSide = defSide;
            b.looseGraceSlot = blockedBySlot;
            b.looseGraceSecs = 0.14;
            s.pivotLayoffPending = false;
            s.oneTwoPasserSlot = null;
            s.oneTwoSecs = 0;
            s.callout = {
              text: 'SHOT BLOCKED!',
              cls: 'bg-amber-400 text-slate-950 border-amber-200',
              ttlSecs: 1.4,
            };
            if (displayMin > s.lastAutoLogMinute) {
              s.lastAutoLogMinute = displayMin;
              s.feed = [
                ...s.feed,
                {
                  id: `blk-${s.stepCounter}`,
                  minute: displayMin,
                  text:
                    defSide === 'home'
                      ? `${String(displayMin).padStart(2, '0')}' - 🛡️ ${helperName(blockedBySlot)} throws in front of the shot and blocks it!`
                      : `${String(displayMin).padStart(2, '0')}' - 🛡️ ${helperName(shooterSlot)}'s strike is blocked by ${cleanOppName}!`,
                  kind: 'info',
                },
              ];
            }
          } else if (b.shotOutcome === 'wide' && shotStep.bounced) {
            recordHomeShotMiss();
            s.lastPasserSide = null;
            b.mode = 'loose';
            b.clearTarget = null;
            b.shotOutcome = 'none';
            b.looseAgeSecs = 0;
            b.looseGraceSecs = 0.06;
            s.pivotLayoffPending = false;
            s.oneTwoPasserSlot = null;
            s.oneTwoSecs = 0;
            s.callout = {
              text: 'OFF THE WALL!',
              cls: 'bg-slate-800 text-amber-200 border-amber-400/50',
              ttlSecs: 1.2,
            };
            if (displayMin > s.lastAutoLogMinute) {
              s.lastAutoLogMinute = displayMin;
              s.feed = [
                ...s.feed,
                {
                  id: `wall-${s.stepCounter}`,
                  minute: displayMin,
                  text:
                    atkSide === 'home'
                      ? `${String(displayMin).padStart(2, '0')}' - 🧱 ${helperName(shooterSlot)}'s effort rattles off the cage wall—live rebound!`
                      : `${String(displayMin).padStart(2, '0')}' - 🧱 ${cleanOppName}'s strike ricochets off the wall back into play!`,
                  kind: 'info',
                },
              ];
            }
          } else {
            const gkPos = defPosArr[0]!;
            const gkProf = defProfiles[0];
            const gkSweeperTier = getSlotTraitTier(gkProf, 'sweeper_keeper');
            const gkReach = gkProf
              ? Math.max(
                14.5,
                Math.min(
                  19.5,
                  16.0 +
                  ((gkProf.reflexes * 0.6 + gkProf.positioning * 0.4) - 48) *
                  0.055 +
                  gkSweeperTier * 1.1
                )
              )
              : 16;
            const hitGk =
              Math.hypot(b.x - gkPos.x, b.y - gkPos.y) <= gkReach ||
              shotStep.bounced ||
              b.flightT >= 1 ||
              shotStep.speed < 48;
            if (hitGk) {
              s.lastPasserSide = null;
              if (b.shotOutcome === 'wide') {
                recordHomeShotMiss();
                b.mode = 'loose';
                b.clearTarget = null;
                b.shotOutcome = 'none';
                b.looseAgeSecs = 0;
                b.looseGraceSecs = 0.06;
              } else if (b.shotOutcome === 'parry') {
                recordHomeShotMiss();
                if (gkSweeperTier > 0) {
                  triggerTraitPulse(defSide, 0, 'sweeper_keeper', 0.75);
                }
                if (defSide === 'home') {
                  s.stats.homeSaves += 1;
                  recordHomeStat(0, (l) => {
                    l.saves += 1;
                  });
                  recordHomeKeeperSave();
                } else {
                  s.stats.awaySaves += 1;
                }
                const parryX =
                  defSide === 'home'
                    ? 122 + (s.stepCounter % 48)
                    : 398 - (s.stepCounter % 48);
                const parryY =
                  s.stepCounter % 2 === 0
                    ? 34 + (s.stepCounter % 26)
                    : 226 - (s.stepCounter % 26);
                b.mode = 'loose';
                b.clearTarget = { x: parryX, y: parryY };
                b.shotOutcome = 'none';
                b.ownerSide = defSide;
                b.ownerSlot = 0;
                launchFreeBall(parryX, parryY, 0.52, {
                  frictionPerSec: 0.86,
                  minSpeed: 175,
                  maxSpeed: 260,
                  graceSide: defSide,
                  graceSlot: 0,
                  graceSecs: 0.16,
                });
                s.pivotLayoffPending = false;
                s.gkTouchedInOwnHalf = false;
                s.cierreSurgeSlot = null;
                s.cierreSurgeSecs = 0;
                s.cierreSurgeLane = 'none';
                s.oneTwoPasserSlot = null;
                s.oneTwoSecs = 0;
                s.callout = {
                  text: 'PARRIED!',
                  cls: 'bg-sky-400 text-slate-950 border-sky-200',
                  ttlSecs: 1.5,
                };
                if (displayMin > s.lastAutoLogMinute + 1) {
                  s.lastAutoLogMinute = displayMin;
                  s.feed = [
                    ...s.feed,
                    {
                      id: `parry-${s.stepCounter}`,
                      minute: displayMin,
                      text:
                        defSide === 'home'
                          ? `${String(displayMin).padStart(2, '0')}' - 🧤 ${helperName(0)} parries the effort away into the wide channel!`
                          : `${String(displayMin).padStart(2, '0')}' - 🧤 ${cleanOppName}'s keeper pushes ${helperName(shooterSlot)}'s strike wide—scramble for the rebound!`,
                      kind: 'save',
                    },
                  ];
                }
              } else {
                recordHomeShotMiss();
                if (gkSweeperTier > 0) {
                  triggerTraitPulse(defSide, 0, 'sweeper_keeper', 0.75);
                }
                if (defSide === 'home') {
                  s.stats.homeSaves += 1;
                  recordHomeStat(0, (l) => {
                    l.saves += 1;
                  });
                  recordHomeKeeperSave();
                } else {
                  s.stats.awaySaves += 1;
                }
                startGkBuildUpFor(defSide);
                b.shotOutcome = 'none';
                s.callout = {
                  text: 'BIG SAVE!',
                  cls: 'bg-sky-400 text-slate-950 border-sky-200',
                  ttlSecs: 1.8,
                };
                if (displayMin > s.lastAutoLogMinute + 1) {
                  s.lastAutoLogMinute = displayMin;
                  s.feed = [
                    ...s.feed,
                    {
                      id: `save-${s.stepCounter}`,
                      minute: displayMin,
                      text:
                        defSide === 'home'
                          ? `${String(displayMin).padStart(2, '0')}' - 🧤 ${helperName(0)} parries away a fierce strike from ${cleanOppName}!`
                          : `${String(displayMin).padStart(2, '0')}' - 🧤 ${helperName(shooterSlot)} fires on target—stopped by the ${cleanOppName} keeper!`,
                      kind: 'save',
                    },
                  ];
                }
              }
            }
          }
        }
      } else {
        // b.mode === 'carry'
        const prevCarrySecs = s.carrySecs;
        s.carrySecs += simDt;
        if (
          b.ownerSlot > 0 &&
          s.buildUpSecs <= 0 &&
          s.counterBreakSecs <= 0 &&
          s.activePlay === null &&
          s.playCooldownSecs <= 0 &&
          (s.attackAdvance >= 0.34 ||
            (b.ownerSide === 'home' ? b.x >= 230 : b.x <= 290))
        ) {
          const atkArr = b.ownerSide === 'home' ? s.homePos : s.awayPos;
          const carryRoleMap =
            b.ownerSide === 'home' ? s.homeRoleMap : s.awayRoleMap;
          const carryIsPivot =
            b.ownerSide === 'home' ? isHomePivotShape : isAwayPivotShape;
          const carryFmt = b.ownerSide === 'home' ? ourFormation : oppFormation;
          s.activePlay = initiateFutsalPlay({
            side: b.ownerSide,
            formation: carryFmt,
            isPivotShape: carryIsPivot,
            ownerSlot: b.ownerSlot,
            ownPositions: atkArr,
            roleMap: carryRoleMap,
            ballPos: s.ball,
            stepCounter: s.stepCounter,
          });
        }
        if (
          b.ownerSlot > 0 &&
          s.buildUpSecs <= 0 &&
          s.counterBreakSecs <= 0 &&
          s.activePlay === null &&
          s.oneTwoSecs <= 0 &&
          s.cierreSurgeSecs <= 0 &&
          s.carrySecs >= 0.35 &&
          (s.attackAdvance >= 0.36 ||
            (b.ownerSide === 'home' ? b.x >= 235 : b.x <= 285))
        ) {
          const atkArr = b.ownerSide === 'home' ? s.homePos : s.awayPos;
          const carryRoleMap =
            b.ownerSide === 'home' ? s.homeRoleMap : s.awayRoleMap;
          const carryIsPivot =
            b.ownerSide === 'home' ? isHomePivotShape : isAwayPivotShape;
          const circCut = pickEnemyHalfCirculationCut({
            side: b.ownerSide,
            ownerSlot: b.ownerSlot,
            ownPositions: atkArr,
            roleMap: carryRoleMap,
            ballPos: s.ball,
            isPivotShape: carryIsPivot,
            stepCounter: s.stepCounter,
          });
          if (circCut) {
            const carryProfs =
              b.ownerSide === 'home' ? homeProfiles : awayProfiles;
            const carryPers = carryProfs[b.ownerSlot]?.personality;
            const cutterIsRival =
              Boolean(carryPers?.rivalPlayerId) &&
              (carryPers?.rivalPassPenalty ?? 0) >= 60 &&
              carryProfs[circCut.cutterSlot]?.playerId ===
              carryPers?.rivalPlayerId;
            if (!cutterIsRival) {
              s.oneTwoPasserSlot = circCut.cutterSlot;
              s.oneTwoSecs = 2.05;
              s.cutPattern = circCut.cutPattern;
              s.cutOriginY = circCut.cutOriginY;
              s.rotationPhase = (s.rotationPhase + 1) % 4;
              s.overlapBoostSecs = Math.max(s.overlapBoostSecs, 1.2);
            }
          }
        }
        if (
          b.ownerSlot > 0 &&
          s.buildUpSecs <= 0 &&
          s.counterBreakSecs <= 0 &&
          Math.floor(prevCarrySecs / 1.1) < Math.floor(s.carrySecs / 1.1)
        ) {
          // Trigger periodic off-ball rotation/circulation even when the carrier delays a pass
          s.rotationPhase = (s.rotationPhase + 1) % 4;
          s.overlapBoostSecs = Math.max(s.overlapBoostSecs, 1.0);
          const carryRoleMap =
            b.ownerSide === 'home' ? s.homeRoleMap : s.awayRoleMap;
          const carryIsPivot =
            b.ownerSide === 'home' ? isHomePivotShape : isAwayPivotShape;
          const offSlots = [1, 2, 3, 4].filter(
            (slotIdx) =>
              slotIdx !== b.ownerSlot &&
              (!carryIsPivot || (carryRoleMap[slotIdx] ?? slotIdx) <= 3)
          );
          if (offSlots.length >= 2) {
            const a = offSlots[0]!;
            const c = offSlots[offSlots.length - 1]!;
            const tmpRole = carryRoleMap[a] ?? a;
            carryRoleMap[a] = carryRoleMap[c] ?? c;
            carryRoleMap[c] = tmpRole;
          }
        }
        const carrierArr = b.ownerSide === 'home' ? s.homePos : s.awayPos;
        const carrier = carrierArr[b.ownerSlot] ?? carrierArr[0]!;
        const carrierVelArr = b.ownerSide === 'home' ? s.homeVel : s.awayVel;
        const cVel = carrierVelArr[b.ownerSlot] ?? { vx: 0, vy: 0 };
        const ballUpdate = computeCarrierBallPosition({
          side: b.ownerSide,
          carrierPos: carrier,
          carrierVel: cVel,
          prevBallPos: b,
          prevFace: { x: b.faceX, y: b.faceY },
          stepPhase,
          simDt,
        });
        b.x = ballUpdate.x;
        b.y = ballUpdate.y;
        b.faceX = ballUpdate.faceX;
        b.faceY = ballUpdate.faceY;

        const carryDefTactic = b.ownerSide === 'home' ? oppTactic : ourTactic;
        const isProbing =
          s.spellPassCount < s.targetSpellPasses && s.counterBreakSecs <= 0;
        const maxCarryAdv =
          carryDefTactic === 'Counter' && b.ownerSlot > 0
            ? isProbing
              ? 0.88
              : 1.0
            : isProbing
              ? 0.72
              : 1.0;
        const advRate =
          s.buildUpSecs > 0
            ? carryDefTactic === 'Counter' && b.ownerSlot > 0
              ? 0.045
              : 0.025
            : s.counterBreakSecs > 0
              ? 0.12
              : isProbing
                ? carryDefTactic === 'Counter' && b.ownerSlot > 0
                  ? 0.065
                  : 0.035
                : carryDefTactic === 'Counter' && b.ownerSlot > 0
                  ? 0.085
                  : 0.065;
        s.attackAdvance = Math.min(maxCarryAdv, s.attackAdvance + simDt * advRate);
        s.decisionCooldownSecs -= simDt;
        if (b.ownerSlot > 0 && s.decisionCooldownSecs > 0.14) {
          const carryOppArr = b.ownerSide === 'home' ? s.awayPos : s.homePos;
          let minCarryOppDist = Infinity;
          for (let k = 1; k < carryOppArr.length; k++) {
            const opp = carryOppArr[k]!;
            const d = Math.hypot(carrier.x - opp.x, carrier.y - opp.y);
            if (d < minCarryOppDist) minCarryOppDist = d;
          }
          if (minCarryOppDist <= 36) {
            s.decisionCooldownSecs = Math.min(s.decisionCooldownSecs, 0.14);
          }
        }
        if (s.carrySecs >= 2.6 && s.decisionCooldownSecs > 0) {
          s.decisionCooldownSecs = 0;
        }
        if (
          dueActionEvent &&
          getEventWantSide(dueActionEvent) === b.ownerSide &&
          b.ownerSlot > 0
        ) {
          s.attackAdvance = Math.max(s.attackAdvance, 0.62);
        }

        // If a scheduled goal/save is due and normal play hasn't produced a shot yet, steer into the box
        const dueWantSide = dueActionEvent ? getEventWantSide(dueActionEvent) : null;
        if (
          dueActionEvent &&
          dueWantSide &&
          !(b.ownerSide !== dueWantSide && b.ownerSlot === 0) &&
          s.decisionCooldownSecs <= 0.1 &&
          ((b.ownerSide !== dueWantSide &&
            (s.dueEventWaitSecs >= 1.2 || s.progress >= 0.95)) ||
            s.dueEventWaitSecs >= 3.0 ||
            s.progress >= 0.96)
        ) {
          s.stepCounter += 1;
          const wantSide: 'home' | 'away' = dueWantSide;
          const schedOppArr = wantSide === 'home' ? s.awayPos : s.homePos;
          const schedBreakaway = isCarrierThroughOnGoal({
            side: wantSide,
            carrierPos: carrier,
            oppPositions: schedOppArr,
          });
          const schedZone = evaluateShotZone({
            side: wantSide,
            carrierPos: carrier,
            isThroughOnGoal: schedBreakaway.isThrough,
            hasClearShotLane: schedBreakaway.hasClearShotLane,
            hasTightGoalSideMarker: schedBreakaway.hasTightGoalSideMarker,
            minGoalSideDefDist: schedBreakaway.minGoalSideDefDist,
          });
          const inSchedShotRange = schedZone.inSchedShotRange;

          if (b.ownerSide !== wantSide) {
            // Earned pressing tackle instead of a gift pass
            const presserSlot =
              wantSide === 'home' ? closestHomeDefIdx : closestAwayDefIdx;
            const presserPos =
              (wantSide === 'home' ? s.homePos : s.awayPos)[presserSlot]!;
            const presserDist = Math.hypot(
              presserPos.x - carrier.x,
              presserPos.y - carrier.y
            );
            if (presserDist <= 44) {
              s.lastPasserSide = null;
              if (wantSide === 'home') {
                s.stats.homeInterceptions += 1;
                recordHomeStat(presserSlot, (l) => {
                  l.interceptions += 1;
                });
                recordHomeTackleWin(presserSlot);
              } else {
                s.stats.awayInterceptions += 1;
              }
              b.mode = 'carry';
              s.carrySecs = 0;
              b.clearTarget = null;
              b.ownerSide = wantSide;
              b.ownerSlot = presserSlot;
              b.targetSide = wantSide;
              b.targetSlot = presserSlot;
              s.attackAdvance = 0.55;
              s.counterBreakSecs = 2.0;
              s.decisionCooldownSecs = 0.26;
              s.gkTouchedInOwnHalf = false;
              s.cierreSurgeSlot = null;
              s.cierreSurgeSecs = 0;
              s.cierreSurgeLane = 'none';
              s.oneTwoPasserSlot = null;
              s.oneTwoSecs = 0;
              s.callout = {
                text: 'WON BACK!',
                cls: 'bg-cyan-400 text-slate-950 border-cyan-200',
                ttlSecs: 1.2,
              };
            } else if (
              s.dueEventWaitSecs >= 1.4 ||
              s.carrySecs >= 1.8 ||
              s.progress >= 0.96
            ) {
              s.lastPasserSide = null;
              if (wantSide === 'home') {
                s.stats.homeInterceptions += 1;
                recordHomeStat(presserSlot, (l) => {
                  l.interceptions += 1;
                });
                recordHomeTackleWin(presserSlot);
              } else {
                s.stats.awayInterceptions += 1;
              }
              const prevSide = b.ownerSide;
              const prevSlot = b.ownerSlot;
              b.mode = 'pass';
              b.clearTarget = { x: presserPos.x, y: presserPos.y };
              b.ownerSide = wantSide;
              b.targetSide = wantSide;
              b.targetSlot = presserSlot;
              launchFreeBall(presserPos.x, presserPos.y, 0.32, {
                graceSide: prevSide,
                graceSlot: prevSlot,
                graceSecs: 0.12,
              });
              s.attackAdvance = 0.65;
              s.counterBreakSecs = 2.0;
              s.gkTouchedInOwnHalf = false;
              s.cierreSurgeSlot = null;
              s.cierreSurgeSecs = 0;
              s.cierreSurgeLane = 'none';
              s.oneTwoPasserSlot = null;
              s.oneTwoSecs = 0;
              s.callout = {
                text: 'WON BACK!',
                cls: 'bg-cyan-400 text-slate-950 border-cyan-200',
                ttlSecs: 1.2,
              };
            } else {
              // Pressing defender is still closing in — let pressure close the gap
              s.decisionCooldownSecs = 0.16;
            }
          } else {
            const schedOppVelArr = wantSide === 'home' ? s.awayVel : s.homeVel;
            const schedVelArr = wantSide === 'home' ? s.homeVel : s.awayVel;
            const schedProfiles =
              wantSide === 'home' ? homeProfiles : awayProfiles;
            const schedCarrierPers =
              schedProfiles[b.ownerSlot]?.personality ??
              NEUTRAL_PITCH_PERSONALITY;
            const schedRivalSlot = schedCarrierPers.rivalPlayerId
              ? schedProfiles.findIndex(
                (prof, idx) =>
                  idx > 0 &&
                  idx !== b.ownerSlot &&
                  prof.playerId === schedCarrierPers.rivalPlayerId
              )
              : -1;
            const canonCarrierX =
              wantSide === 'home' ? carrier.x : 520 - carrier.x;
            const safeFwdSlots = [1, 2, 3, 4]
              .filter((slot) => {
                if (slot === b.ownerSlot) return false;
                if (
                  b.ownerSlot > 0 &&
                  schedRivalSlot > 0 &&
                  slot === schedRivalSlot &&
                  schedCarrierPers.rivalPassPenalty >= 60 &&
                  s.progress < 0.96
                ) {
                  return false;
                }
                const tm = carrierArr[slot]!;
                const canonX = wantSide === 'home' ? tm.x : 520 - tm.x;
                if (
                  b.ownerSlot > 0 &&
                  canonX <= canonCarrierX + 18 &&
                  canonX < 365
                ) {
                  return false;
                }
                if (
                  schedBreakaway.isThrough &&
                  !isTeammateBetterPositionedForGoal({
                    side: wantSide,
                    carrierPos: carrier,
                    teammatePos: tm,
                    oppPositions: schedOppArr,
                  })
                ) {
                  return false;
                }
                return evaluatePassFlightSafety({
                  from: b,
                  to: tm,
                  receiverVel: schedVelArr[slot],
                  oppPositions: schedOppArr,
                  oppVelocities: schedOppVelArr,
                  flightDurationSecs: computePassFlightDuration(
                    b,
                    tm,
                    1,
                    'quick'
                  ),
                  interceptRadius: 12.5,
                }).safe;
              })
              .sort((sa, sb) => {
                const ta = carrierArr[sa]!;
                const tb = carrierArr[sb]!;
                const caX = wantSide === 'home' ? ta.x : 520 - ta.x;
                const cbX = wantSide === 'home' ? tb.x : 520 - tb.x;
                const saPen =
                  schedRivalSlot > 0 && sa === schedRivalSlot
                    ? schedCarrierPers.rivalPassPenalty
                    : 0;
                const sbPen =
                  schedRivalSlot > 0 && sb === schedRivalSlot
                    ? schedCarrierPers.rivalPassPenalty
                    : 0;
                const saScore = caX - Math.abs(ta.y - 130) * 0.35 - saPen;
                const sbScore = cbX - Math.abs(tb.y - 130) * 0.35 - sbPen;
                return sbScore - saScore;
              });
            const bestFwdSlot =
              safeFwdSlots[0] ??
              (b.ownerSlot === 0
                ? pickMostAdvancedTeammate(carrierArr, b.ownerSlot, wantSide)
                : null);
            const forceShootNow =
              b.ownerSlot > 0 &&
              ((s.progress >= 0.985 && canonCarrierX >= 275) ||
                (s.dueEventWaitSecs >= 4.2 && canonCarrierX >= 332));

            const schedExtraPass =
              inSchedShotRange &&
                !forceShootNow &&
                !s.pivotLayoffPending &&
                s.dueEventWaitSecs < 4.2
                ? findBoxExtraPassSlot({
                  side: wantSide,
                  carrierSlot: b.ownerSlot,
                  carrierPos: carrier,
                  ownPositions: carrierArr,
                  ownVelocities: schedVelArr,
                  oppPositions: schedOppArr,
                  oppVelocities: schedOppVelArr,
                  interceptRadius: 12.2,
                  rivalSlot: schedRivalSlot,
                  rivalPassPenalty: schedCarrierPers.rivalPassPenalty,
                })
                : null;

            if (schedExtraPass) {
              s.pivotLayoffPending = true;
              s.lastPasserSide = wantSide;
              s.lastPasserSlot = b.ownerSlot;
              if (wantSide === 'home') {
                recordHomeStat(b.ownerSlot, (l) => {
                  l.passesAttempted += 1;
                });
              }
              b.mode = 'pass';
              b.clearTarget = null;
              b.targetSide = wantSide;
              b.targetSlot = schedExtraPass.slot;
              const schedExtraDur = computePassFlightDuration(
                b,
                { x: schedExtraPass.targetX, y: schedExtraPass.targetY },
                1,
                'quick'
              );
              launchFreeBall(
                schedExtraPass.targetX,
                schedExtraPass.targetY,
                schedExtraDur,
                {
                  graceSide: wantSide,
                  graceSlot: b.ownerSlot,
                  graceSecs: 0.12,
                }
              );
              s.attackAdvance = 0.98;
            } else if (!forceShootNow && (b.ownerSlot === 0 || !inSchedShotRange)) {
              const supportSlot =
                bestFwdSlot ??
                (b.ownerSlot > 0 && s.carrySecs >= 1.5
                  ? ([1, 2, 3, 4]
                    .filter((slot) => {
                      if (slot === b.ownerSlot) return false;
                      const tm = carrierArr[slot]!;
                      const canonX = wantSide === 'home' ? tm.x : 520 - tm.x;
                      if (canonX < Math.max(200, canonCarrierX - 45)) {
                        return false;
                      }
                      return evaluatePassFlightSafety({
                        from: b,
                        to: tm,
                        receiverVel: schedVelArr[slot],
                        oppPositions: schedOppArr,
                        oppVelocities: schedOppVelArr,
                        flightDurationSecs: computePassFlightDuration(
                          b,
                          tm,
                          1,
                          'quick'
                        ),
                        interceptRadius: 12.0,
                      }).safe;
                    })
                    .sort((sa, sb) => {
                      const ta = carrierArr[sa]!;
                      const tb = carrierArr[sb]!;
                      const caX = wantSide === 'home' ? ta.x : 520 - ta.x;
                      const cbX = wantSide === 'home' ? tb.x : 520 - tb.x;
                      return cbX - caX;
                    })[0] ?? null)
                  : null);
              if (supportSlot !== null) {
                const fwdTarget = carrierArr[supportSlot]!;
                s.lastPasserSide = wantSide;
                s.lastPasserSlot = b.ownerSlot;
                if (wantSide === 'home') {
                  recordHomeStat(b.ownerSlot, (l) => {
                    l.passesAttempted += 1;
                  });
                }
                b.mode = 'pass';
                b.clearTarget = null;
                b.targetSide = wantSide;
                b.targetSlot = supportSlot;
                const fwdPassDur = computePassFlightDuration(
                  b,
                  fwdTarget,
                  1,
                  'quick'
                );
                launchFreeBall(fwdTarget.x, fwdTarget.y, fwdPassDur, {
                  graceSide: wantSide,
                  graceSlot: b.ownerSlot,
                  graceSecs: 0.12,
                });
                s.attackAdvance = 0.96;
              } else {
                // Push the block forward while letting normal circulation handle tight pressure
                s.attackAdvance = 0.98;
                if (s.carrySecs < 1.6) {
                  s.decisionCooldownSecs = 0.2;
                }
              }
            } else {
              // Fire the scheduled shot!
              const schedShooterProf =
                (b.ownerSide === 'home' ? homeProfiles : awayProfiles)[
                b.ownerSlot
                ];
              const schedFinisherTier = getSlotTraitTier(
                schedShooterProf,
                'clinical_finisher'
              );
              if (schedFinisherTier > 0) {
                s.passLineColor = TRAIT_VISUAL_META.clinical_finisher.color;
                triggerTraitPulse(
                  b.ownerSide,
                  b.ownerSlot,
                  'clinical_finisher',
                  0.8
                );
              } else {
                s.passLineColor = '#fef08a';
              }
              if (b.ownerSide === 'home') {
                s.stats.homeShots += 1;
                recordHomeStat(b.ownerSlot > 0 ? b.ownerSlot : 4, (l) => {
                  l.shots += 1;
                });
              } else {
                s.stats.awayShots += 1;
              }
              b.mode = 'shot';
              s.carrySecs = 0;
              s.dueEventWaitSecs = 0;
              b.fromX = b.x;
              b.fromY = b.y;
              b.flightT = 0;
              b.flightDurationSecs = schedFinisherTier > 0 ? 0.38 : 0.5;
              b.pendingLogEvent = dueActionEvent;

              if (dueActionEvent.kind === 'home_goal') {
                b.shotOutcome = 'home_goal';
                b.toX = 508;
                b.toY = 124 + (s.stepCounter % 3) * 6;
              } else if (dueActionEvent.kind === 'opp_goal') {
                b.shotOutcome = 'opp_goal';
                b.toX = 12;
                b.toY = 124 + (s.stepCounter % 3) * 6;
              } else {
                b.shotOutcome = 'save';
                const gkPos =
                  wantSide === 'home' ? s.awayPos[0]! : s.homePos[0]!;
                b.toX = gkPos.x;
                b.toY = gkPos.y;
              }
            }
          }
        } else if (s.decisionCooldownSecs <= 0) {
          // Autonomous futsal possession spell, ball circulation & tactical transition engine
          const oneTouchMode = s.oneTouchPending;
          s.oneTouchPending = 'none';
          const isOneTouchShot = oneTouchMode === 'shot';
          const isOneTouchPass = oneTouchMode === 'pass';
          s.stepCounter += 1;
          const roll = hashSeed(`${baseSeed}_${s.stepCounter}`) % 100;

          const atkTactic = b.ownerSide === 'home' ? ourTactic : oppTactic;
          const defTactic = b.ownerSide === 'home' ? oppTactic : ourTactic;
          const roleMap = b.ownerSide === 'home' ? s.homeRoleMap : s.awayRoleMap;
          const carrierRole = roleMap[b.ownerSlot] ?? b.ownerSlot;
          const atkProfiles =
            b.ownerSide === 'home' ? homeProfiles : awayProfiles;
          const defProfiles =
            b.ownerSide === 'home' ? awayProfiles : homeProfiles;
          const carrierProf = atkProfiles[b.ownerSlot];
          const carrierPersonality =
            carrierProf?.personality ?? NEUTRAL_PITCH_PERSONALITY;
          const carrierPartnerSlot = carrierPersonality.partnerPlayerId
            ? atkProfiles.findIndex(
              (prof, idx) =>
                idx > 0 &&
                idx !== b.ownerSlot &&
                prof.playerId === carrierPersonality.partnerPlayerId
            )
            : -1;
          const carrierRivalSlot = carrierPersonality.rivalPlayerId
            ? atkProfiles.findIndex(
              (prof, idx) =>
                idx > 0 &&
                idx !== b.ownerSlot &&
                prof.playerId === carrierPersonality.rivalPlayerId
            )
            : -1;
          const carrierFinisherTier = getSlotTraitTier(
            carrierProf,
            'clinical_finisher'
          );
          const carrierPlaymakerTier = getSlotTraitTier(
            carrierProf,
            'deep_playmaker'
          );
          const carrierTurboTier = getSlotTraitTier(
            carrierProf,
            'turbo_engine'
          );
          const carrierPassing =
            carrierProf?.passing ??
            (b.ownerSide === 'home'
              ? resolvedHomeZones.midfield
              : resolvedAwayZones.midfield);
          const carrierShooting =
            carrierProf?.shooting ??
            (b.ownerSide === 'home'
              ? resolvedHomeZones.attack
              : resolvedAwayZones.attack);
          const carrierPace =
            carrierProf?.pace ??
            (b.ownerSide === 'home'
              ? resolvedHomeZones.pace
              : resolvedAwayZones.pace);
          const defDefense =
            b.ownerSide === 'home'
              ? resolvedAwayZones.defense
              : resolvedHomeZones.defense;
          const defMidfield =
            b.ownerSide === 'home'
              ? resolvedAwayZones.midfield
              : resolvedHomeZones.midfield;
          const activeMidDiff =
            (b.ownerSide === 'home'
              ? resolvedHomeZones.midfield
              : resolvedAwayZones.midfield) -
            (defMidfield * 0.6 + defDefense * 0.4);
          const passLaneClearance = Math.max(
            10.5,
            Math.min(
              18,
              16 -
              (carrierPassing - defDefense) * 0.08 -
              carrierPlaymakerTier * 1.4
            )
          );
          const passSpeedMult =
            Math.max(
              0.72,
              Math.min(1.18, 1.12 - (carrierPassing - 28) * 0.006)
            ) *
            (carrierPlaymakerTier === 2
              ? 0.84
              : carrierPlaymakerTier === 1
                ? 0.91
                : 1.0);
          const pressTurnoverThreshold = Math.max(
            74,
            Math.min(95, 88 - Math.round((defDefense - carrierPassing) * 0.35))
          );

          const oppFullArr =
            b.ownerSide === 'home' ? s.awayPos : s.homePos;
          const oppOutfielders = oppFullArr.slice(1);
          const trigger1v1FeintDuelIfEligible = (targetPt: {
            x: number;
            y: number;
          }) => {
            if (s.duelCooldownSecs > 0 || b.ownerSlot <= 0) return;
            let mSlot = 1;
            let mDist = Infinity;
            for (let k = 1; k < oppFullArr.length; k++) {
              const d = Math.hypot(
                oppFullArr[k]!.x - carrier.x,
                oppFullArr[k]!.y - carrier.y
              );
              if (d < mDist) {
                mDist = d;
                mSlot = k;
              }
            }
            if (mDist > 46) return;
            const mProf = defProfiles[mSlot];
            const fallbackZones =
              b.ownerSide === 'home' ? resolvedAwayZones : resolvedHomeZones;
            const duel = resolve1v1FeintDuel({
              side: b.ownerSide,
              carrierPos: carrier,
              markerPos: oppFullArr[mSlot]!,
              dribbleTarget: targetPt,
              carrierPace,
              carrierPassing,
              carrierShooting,
              dribbleBias: carrierPersonality.dribbleBias,
              turboTier: carrierTurboTier,
              markerDefending: mProf?.defending ?? fallbackZones.defense,
              markerPace: mProf?.pace ?? fallbackZones.pace,
              markerPhysical: mProf?.physical ?? fallbackZones.defense,
              brickTier: getSlotTraitTier(mProf, 'brick_wall'),
              stepCounter: s.stepCounter,
            });
            s.duelCooldownSecs = 0.75;
            if (duel.attackerWins) {
              s.duelWrongFootSide = b.ownerSide === 'home' ? 'away' : 'home';
              s.duelWrongFootSlot = mSlot;
              s.duelWrongFootTarget = duel.wrongFootTarget;
              s.duelWrongFootSecs = duel.wrongFootSecs;
              s.duelDefReadSecs = 0;
              s.carrierDribbleSpeedMult = Math.max(
                s.carrierDribbleSpeedMult,
                1.28
              );
              if (
                b.ownerSide === 'home' &&
                b.ownerSlot > 0 &&
                s.dribbleWinDialogueCooldownSecs <= 0
              ) {
                const pid = homeProfiles[b.ownerSlot]?.playerId;
                if (pid) {
                  s.dribbleWinDialogueCooldownSecs = 5;
                  s.pendingDribbleWinEvent = {
                    playerId: pid,
                    key: s.stepCounter,
                  };
                }
              }
            } else {
              s.duelWrongFootSide = null;
              s.duelWrongFootSlot = -1;
              s.duelWrongFootTarget = null;
              s.duelWrongFootSecs = 0;
              s.duelDefReadSecs = 0.65;
            }
          };
          const breakaway = isCarrierThroughOnGoal({
            side: b.ownerSide,
            carrierPos: carrier,
            oppPositions: oppFullArr,
          });
          const hasClearShotLane = breakaway.hasClearShotLane;
          const hasTightGoalSideMarker = breakaway.hasTightGoalSideMarker;
          const isThroughOnGoal = b.ownerSlot > 0 && breakaway.isThrough;
          const shotZone = evaluateShotZone({
            side: b.ownerSide,
            carrierPos: carrier,
            isThroughOnGoal,
            hasClearShotLane,
            hasTightGoalSideMarker,
            minGoalSideDefDist: breakaway.minGoalSideDefDist,
            carrierShooting,
            roll,
            finisherTier: carrierFinisherTier,
            shotAggression: carrierPersonality.shotAggression,
          });
          const inShootingRange = shotZone.inShootingRange;
          const inDeepBox = shotZone.inDeepBox;
          const isUnmarkedInFrontOfGoal =
            inShootingRange && (hasClearShotLane || !hasTightGoalSideMarker);
          const readyToPenetrate =
            inShootingRange &&
            ((isOneTouchShot && hasClearShotLane) ||
              s.spellPassCount >= s.targetSpellPasses ||
              s.pivotLayoffPending ||
              inDeepBox ||
              isThroughOnGoal ||
              isUnmarkedInFrontOfGoal);

          if (b.ownerSlot === 0) {
            // Branch 1: GK Distribution (flight-predicted into wide unmarked build-up outlets)
            const arr = b.ownerSide === 'home' ? s.homePos : s.awayPos;
            const oppArr = b.ownerSide === 'home' ? s.awayPos : s.homePos;
            const oppVelArr = b.ownerSide === 'home' ? s.awayVel : s.homeVel;
            const velArr = b.ownerSide === 'home' ? s.homeVel : s.awayVel;
            const gkSweeperTier = getSlotTraitTier(
              carrierProf,
              'sweeper_keeper'
            );
            const gkPassKind: 'quick' | 'gk' =
              (atkTactic === 'Counter' && s.buildUpSecs <= 0.4) ||
                (gkSweeperTier >= 1 && s.carrySecs <= 0.95)
                ? 'quick'
                : 'gk';
            let advanceAfterGk = atkTactic === 'Counter' ? 0.34 : 0.22;
            if (atkTactic === 'Counter' && s.buildUpSecs <= 0.4) {
              advanceAfterGk = 0.48;
            }
            if (defTactic === 'Counter') {
              advanceAfterGk = Math.max(advanceAfterGk, 0.62);
            }
            const gkCanonX = b.ownerSide === 'home' ? b.x : 520 - b.x;
            if (atkTactic === 'Attacking' || gkCanonX > 100) {
              advanceAfterGk = Math.max(
                advanceAfterGk,
                Math.min(0.74, Math.max(s.attackAdvance, 0.56))
              );
            }
            const gkCandidates = [1, 2, 3, 4];
            const openGkCandidates = gkCandidates.filter((idx) => {
              const cand = arr[idx]!;
              return evaluatePassFlightSafety({
                from: b,
                to: cand,
                receiverVel: velArr[idx],
                oppPositions: oppArr,
                oppVelocities: oppVelArr,
                flightDurationSecs: computePassFlightDuration(
                  b,
                  cand,
                  passSpeedMult,
                  'gk'
                ),
                interceptRadius: Math.max(10.5, passLaneClearance - 2.5),
              }).safe;
            });
            if (
              (openGkCandidates.length === 0 && s.carrySecs < 1.5) ||
              (s.buildUpSecs > 1.8 &&
                s.carrySecs < 1.15 &&
                openGkCandidates.length < 2 &&
                atkTactic !== 'Counter')
            ) {
              s.decisionCooldownSecs = 0.24;
            } else {
              if (gkPassKind === 'quick') {
                s.counterBreakSecs = 2.2;
              }
              const nextSlot = pickBestGkDistributionSlot({
                side: b.ownerSide,
                gkPos: arr[0]!,
                ownPositions: arr,
                oppPositions: oppArr,
                oppVelocities: oppVelArr,
                openSlots: openGkCandidates,
                roleMap,
                defTactic,
              });
              const recv = arr[nextSlot]!;
              s.lastPasserSide = b.ownerSide;
              s.lastPasserSlot = 0;
              if (b.ownerSide === 'home') {
                recordHomeStat(0, (l) => {
                  l.passesAttempted += 1;
                });
              }
              b.mode = 'pass';
              b.clearTarget = null;
              b.targetSide = b.ownerSide;
              b.targetSlot = nextSlot;
              const gkDistDur = computePassFlightDuration(
                b,
                recv,
                passSpeedMult,
                gkPassKind
              );
              launchFreeBall(recv.x, recv.y, gkDistDur, {
                graceSide: b.ownerSide,
                graceSlot: 0,
                graceSecs: 0.14,
              });
              s.buildUpSecs = 0;
              s.attackAdvance = advanceAfterGk;
              s.spellPassCount = 1;
              s.pivotLayoffPending = false;
              s.oneTwoPasserSlot = null;
              s.oneTwoSecs = 0;
            }
          } else if (isThroughOnGoal && !inShootingRange && s.carrySecs < 3.8) {
            // Clean through 1v1 on the keeper: keep carrying forward to shoot instead of passing to a worse-positioned teammate
            s.attackAdvance = Math.min(1, s.attackAdvance + 0.28);
            s.decisionCooldownSecs = 0.22;
          } else if (!readyToPenetrate && !inDeepBox) {
            // Branch 2: Probing, Pressure Clearances, Counter Through-Balls & Positional Rotations
            const candidates = [1, 2, 3, 4].filter(
              (idx) => idx !== b.ownerSlot
            );
            const arr = b.ownerSide === 'home' ? s.homePos : s.awayPos;
            const oppArr = b.ownerSide === 'home' ? s.awayPos : s.homePos;
            const oppVelArr = b.ownerSide === 'home' ? s.awayVel : s.homeVel;
            const velArr = b.ownerSide === 'home' ? s.homeVel : s.awayVel;
            const flightInterceptRef = Math.max(
              10.5,
              Math.min(14.5, 12.2 + (defDefense - carrierPassing) * 0.055)
            );
            const spaceLeadTargets: Record<number, { x: number; y: number }> = {};
            const openCandidates = candidates.filter((idx) => {
              const cand = arr[idx]!;
              const feetSafety = evaluatePassFlightSafety({
                from: b,
                to: cand,
                receiverVel: velArr[idx],
                isSpacePass: false,
                oppPositions: oppArr,
                oppVelocities: oppVelArr,
                flightDurationSecs: computePassFlightDuration(
                  b,
                  cand,
                  passSpeedMult,
                  'normal'
                ),
                interceptRadius: flightInterceptRef,
              });
              const offBallRef = s.offBallTargets[idx];
              const spaceLead = findLeadingPassIntoSpace({
                side: b.ownerSide,
                passerPos: { x: b.x, y: b.y },
                receiverPos: cand,
                receiverVel: velArr[idx],
                receiverTarget: offBallRef
                  ? { x: offBallRef.targetX, y: offBallRef.targetY }
                  : null,
                oppPositions: oppArr,
                oppVelocities: oppVelArr,
                passSpeedMult,
                clearanceRadius: passLaneClearance,
                feetOpen: feetSafety.safe,
                chemistry: b.ownerSide === 'home' ? homeChemistry : awayChemistry,
              });
              if (spaceLead.isSpacePass) {
                spaceLeadTargets[idx] = { x: spaceLead.x, y: spaceLead.y };
              }
              return feetSafety.safe || spaceLead.isSpacePass;
            });
            let nearestMarker = oppOutfielders[0]!;
            let nearestMarkerSlot = 1;
            let minMarkerDist = Infinity;
            for (let i = 0; i < oppOutfielders.length; i++) {
              const opp = oppOutfielders[i]!;
              const d = Math.hypot(opp.x - carrier.x, opp.y - carrier.y);
              if (d < minMarkerDist) {
                minMarkerDist = d;
                nearestMarker = opp;
                nearestMarkerSlot = i + 1;
              }
            }
            const markerPace =
              defProfiles[nearestMarkerSlot]?.pace ??
              (b.ownerSide === 'away'
                ? resolvedHomeZones.pace
                : resolvedAwayZones.pace);
            const canonCarrierPosX =
              b.ownerSide === 'home' ? carrier.x : 520 - carrier.x;
            const inOwnDefensiveEmergency = canonCarrierPosX < 175;

            const trustedOutfieldOpenCount =
              carrierRivalSlot > 0 && carrierPersonality.rivalPassPenalty >= 60
                ? openCandidates.filter((idx) => idx !== carrierRivalSlot).length
                : openCandidates.length;

            const gkBackSafe =
              b.ownerSlot > 0 &&
              shouldPassBackToGk({
                side: b.ownerSide,
                carrierPos: carrier,
                gkPos: arr[0]!,
                oppPositions: oppArr,
                openOutfieldCount: trustedOutfieldOpenCount,
                minMarkerDist,
                gkTouchedInOwnHalf: s.gkTouchedInOwnHalf,
                inShootingRange,
                counterBreakSecs: s.counterBreakSecs,
                defTactic,
                clearanceCautiousness: carrierPersonality.clearanceCautiousness,
              }) &&
              evaluatePassFlightSafety({
                from: b,
                to: arr[0]!,
                receiverVel: { vx: 0, vy: 0 },
                oppPositions: oppArr,
                oppVelocities: oppVelArr,
                flightDurationSecs: computePassFlightDuration(
                  b,
                  arr[0]!,
                  passSpeedMult,
                  'quick'
                ),
                interceptRadius: flightInterceptRef,
              }).safe;

            if (gkBackSafe) {
              // 4+1 GK Outlet: recycle under pressure to keeper so outfielders open wide & unmarked
              const gkTarget = arr[0]!;
              s.lastPasserSide = b.ownerSide;
              s.lastPasserSlot = b.ownerSlot;
              if (b.ownerSide === 'home') {
                recordHomeStat(b.ownerSlot, (l) => {
                  l.passesAttempted += 1;
                });
              }
              s.gkTouchedInOwnHalf = true;
              s.buildUpSecs = 1.4;
              s.pivotLayoffPending = false;
              s.oneTwoPasserSlot = null;
              s.oneTwoSecs = 0;
              s.cutPattern = 'none';
              s.cierreSurgeSlot = null;
              s.cierreSurgeSecs = 0;
              s.cierreSurgeLane = 'none';
              b.mode = 'pass';
              b.clearTarget = null;
              b.targetSide = b.ownerSide;
              b.targetSlot = 0;
              const gkBackDur = computePassFlightDuration(
                b,
                gkTarget,
                passSpeedMult,
                'quick'
              );
              launchFreeBall(gkTarget.x, gkTarget.y, gkBackDur, {
                graceSide: b.ownerSide,
                graceSlot: b.ownerSlot,
                graceSecs: 0.12,
              });
              const gkBackCanonX =
                b.ownerSide === 'home' ? gkTarget.x : 520 - gkTarget.x;
              s.attackAdvance =
                gkBackCanonX >= 88
                  ? Math.max(0.48, Math.min(s.attackAdvance, 0.68))
                  : Math.min(s.attackAdvance, 0.24);
              if (
                b.ownerSide === 'home' &&
                displayMin > s.lastAutoLogMinute &&
                s.stepCounter % 2 === 0
              ) {
                s.lastAutoLogMinute = displayMin;
                s.feed = [
                  ...s.feed,
                  {
                    id: `gkback-${s.stepCounter}`,
                    minute: displayMin,
                    text: `${String(displayMin).padStart(2, '0')}' - ${helperName(b.ownerSlot)} plays back to ${helperName(0)} to reset the build-up angles!`,
                    kind: 'midfield',
                  },
                ];
              }
            } else if (
              inOwnDefensiveEmergency &&
              !inShootingRange &&
              b.ownerSlot > 0 &&
              openCandidates.length === 0 &&
              minMarkerDist <= 28 &&
              roll <
              Math.max(
                45,
                Math.min(78, 64 + Math.round(carrierPersonality.clearanceCautiousness))
              )
            ) {
              // Under heavy pressure in own defensive third: clear toward open touchline channel
              const { clearX, clearY, chaseSide, chaseSlot } =
                selectBestClearanceTarget({
                  side: b.ownerSide,
                  ballPos: b,
                  carrierPos: carrier,
                  ownerSlot: b.ownerSlot,
                  nearestMarker,
                  homePositions: s.homePos,
                  awayPositions: s.awayPos,
                  roll,
                });

              s.lastPasserSide = null;
              if (b.ownerSide === 'home') {
                recordHomeStat(b.ownerSlot, (l) => {
                  l.passesAttempted += 1;
                });
              }
              b.mode = 'pass';
              b.clearTarget = { x: clearX, y: clearY };
              b.targetSide = chaseSide;
              b.targetSlot = chaseSlot;
              const clrDur = computePassFlightDuration(
                b,
                { x: clearX, y: clearY },
                1,
                'quick'
              );
              launchFreeBall(clearX, clearY, clrDur, {
                graceSide: b.ownerSide,
                graceSlot: b.ownerSlot,
                graceSecs: 0.14,
              });
              s.pivotLayoffPending = false;
              s.oneTwoPasserSlot = null;
              s.oneTwoSecs = 0;
              s.callout = {
                text: 'CLEARED!',
                cls: 'bg-sky-400 text-slate-950 border-sky-200',
                ttlSecs: 1.1,
              };
              if (displayMin > s.lastAutoLogMinute) {
                s.lastAutoLogMinute = displayMin;
                s.feed = [
                  ...s.feed,
                  {
                    id: `clr-${s.stepCounter}`,
                    minute: displayMin,
                    text:
                      b.ownerSide === 'home'
                        ? `${String(displayMin).padStart(2, '0')}' - ${helperName(b.ownerSlot)} clears into open space under heavy pressure!`
                        : `${String(displayMin).padStart(2, '0')}' - ${cleanOppName} clears away toward the sideline under heavy pressing!`,
                    kind: 'info',
                  },
                ];
              }
            } else if (
              defTactic === 'Attacking' &&
              s.counterBreakSecs <= 0 &&
              s.spellPassCount >= 3 &&
              minMarkerDist <= 38 &&
              roll >= pressTurnoverThreshold
            ) {
              // Attacking man-to-man high press forces an early turnover to closest defender
              const newSide = b.ownerSide === 'home' ? 'away' : 'home';
              s.lastPasserSide = null;
              if (newSide === 'home') {
                s.stats.homeInterceptions += 1;
                recordHomeStat(closestHomeDefIdx, (l) => {
                  l.interceptions += 1;
                });
                recordHomeTackleWin(closestHomeDefIdx);
              } else {
                s.stats.awayInterceptions += 1;
              }
              const newSideTactic = newSide === 'home' ? ourTactic : oppTactic;
              const defArr = newSide === 'home' ? s.homePos : s.awayPos;
              const interceptorSlot =
                newSide === 'home' ? closestHomeDefIdx : closestAwayDefIdx;
              const interceptor = defArr[interceptorSlot]!;
              const prevSide = b.ownerSide;
              const prevSlot = b.ownerSlot;

              if (Math.hypot(interceptor.x - b.x, interceptor.y - b.y) <= 32) {
                b.mode = 'carry';
                b.vx = 0;
                b.vy = 0;
                b.clearTarget = null;
                b.ownerSide = newSide;
                b.ownerSlot = interceptorSlot;
                b.targetSide = newSide;
                b.targetSlot = interceptorSlot;
                s.carrySecs = 0;
              } else {
                b.mode = 'loose';
                b.clearTarget = null;
                b.ownerSide = newSide;
                b.ownerSlot = interceptorSlot;
                launchFreeBall(interceptor.x, interceptor.y, 0.34, {
                  frictionPerSec: 0.72,
                  minSpeed: 135,
                  maxSpeed: 240,
                  graceSide: prevSide,
                  graceSlot: prevSlot,
                  graceSecs: 0.16,
                });
              }
              s.pivotLayoffPending = false;
              s.gkTouchedInOwnHalf = false;
              s.cierreSurgeSlot = null;
              s.cierreSurgeSecs = 0;
              s.cierreSurgeLane = 'none';
              s.spellPassCount = 0;
              s.targetSpellPasses = computeTargetSpellPasses(
                newSideTactic,
                atkTactic,
                newSideTactic === 'Counter',
                roll,
                -activeMidDiff
              );
              s.counterBreakSecs = newSideTactic === 'Counter' ? 2.8 : 0.9;
              s.attackAdvance = newSideTactic === 'Counter' ? 0.52 : 0.28;

              if (newSide === 'home' && ourTactic === 'Counter' && !s.callout) {
                s.callout = {
                  text: '3-LANE FAST BREAK!',
                  cls: 'bg-cyan-400 text-slate-950 border-cyan-200',
                  ttlSecs: 1.5,
                };
              }
            } else {
              const pivotBackCheck = detectPivotBackToGoal({
                side: b.ownerSide,
                carrierSlot: b.ownerSlot,
                carrierRole,
                formation: b.ownerSide === 'home' ? ourFormation : oppFormation,
                isPivotShape:
                  b.ownerSide === 'home' ? isHomePivotShape : isAwayPivotShape,
                carrierPos: carrier,
                oppPositions: oppArr,
              });
              const pivotLayoffDec =
                pivotBackCheck.isBackToGoal &&
                  !s.pivotLayoffPending &&
                  openCandidates.length > 0 &&
                  s.carrySecs <= 0.75
                  ? chooseUtilityPassOrCarry({
                    side: b.ownerSide,
                    carrierPos: carrier,
                    openCandidates,
                    ownPositions: arr,
                    ownVelocities: velArr,
                    oppPositions: oppArr,
                    oppVelocities: oppVelArr,
                    passSpeedMult,
                    atkTactic,
                    defTactic,
                    carrierPassing,
                    carrierShooting,
                    carrierPace,
                    markerPace,
                    oneTwoPasserSlot: s.oneTwoPasserSlot,
                    oneTwoSecs: s.oneTwoSecs,
                    cierreSurgeSlot: s.cierreSurgeSlot,
                    cierreSurgeSecs: s.cierreSurgeSecs,
                    lastPasserSlot: s.lastPasserSlot,
                    counterBreakSecs: s.counterBreakSecs,
                    buildUpSecs: s.buildUpSecs,
                    carrySecs: s.carrySecs,
                    spellPassCount: s.spellPassCount,
                    targetSpellPasses: s.targetSpellPasses,
                    roll,
                    isPivotLayoff: true,
                    finisherTier: carrierFinisherTier,
                    turboTier: carrierTurboTier,
                    playmakerTier: carrierPlaymakerTier,
                    dribbleBias: carrierPersonality.dribbleBias,
                    shotAggression: carrierPersonality.shotAggression,
                    progressivePassBias:
                      carrierPersonality.progressivePassBias,
                    partnerAffinitySlot: carrierPartnerSlot,
                    partnerAffinityBonus:
                      carrierPersonality.partnerAffinityBonus,
                    rivalSlot: carrierRivalSlot,
                    rivalPassPenalty: carrierPersonality.rivalPassPenalty,
                  })
                  : null;
              if (
                pivotLayoffDec &&
                pivotLayoffDec.targetSlot !== null &&
                pivotLayoffDec.bestPassScore >= 95
              ) {
                const wingSlot = pivotLayoffDec.targetSlot;
                const winger = arr[wingSlot]!;
                s.lastPasserSide = b.ownerSide;
                s.lastPasserSlot = b.ownerSlot;
                if (b.ownerSide === 'home') {
                  recordHomeStat(b.ownerSlot, (l) => {
                    l.passesAttempted += 1;
                  });
                  recordHomeGioMaraDuoPass(b.ownerSlot, wingSlot);
                }
                s.overlapBoostSecs = 1.2;
                s.pivotLayoffPending = true;
                s.spellPassCount += 1;
                s.rotationPhase = (s.rotationPhase + 1) % 4;
                s.carrierDribbleTarget = null;
                s.carrierDribbleIntent = 'none';
                s.carrierDribbleSpeedMult = 1;
                s.carrierDribbleSecs = 0;
                s.oneTwoPasserSlot = b.ownerSlot;
                s.oneTwoSecs = 1.6;
                s.cutPattern = 'diagonal';
                s.cutOriginY = carrier.y;
                b.mode = 'pass';
                b.clearTarget = null;
                b.targetSide = b.ownerSide;
                b.targetSlot = wingSlot;
                const pivDur = computePassFlightDuration(
                  b,
                  winger,
                  passSpeedMult,
                  'quick'
                );
                launchFreeBall(winger.x, winger.y, pivDur, {
                  graceSide: b.ownerSide,
                  graceSlot: b.ownerSlot,
                  graceSecs: 0.12,
                });
                s.attackAdvance = Math.max(s.attackAdvance, 0.82);
              } else {
                // Utility-Based Possession Decision: Compare open passes vs. carry-forward to fix defenders
                const decision = chooseUtilityPassOrCarry({
                  side: b.ownerSide,
                  carrierPos: carrier,
                  openCandidates,
                  ownPositions: arr,
                  ownVelocities: velArr,
                  oppPositions: oppArr,
                  oppVelocities: oppVelArr,
                  passSpeedMult,
                  spaceLeadTargets,
                  atkTactic,
                  defTactic,
                  carrierPassing,
                  carrierShooting,
                  carrierPace,
                  markerPace,
                  oneTwoPasserSlot: s.oneTwoPasserSlot,
                  oneTwoSecs: s.oneTwoSecs,
                  cierreSurgeSlot: s.cierreSurgeSlot,
                  cierreSurgeSecs: s.cierreSurgeSecs,
                  lastPasserSlot: s.lastPasserSlot,
                  counterBreakSecs: s.counterBreakSecs,
                  buildUpSecs: s.buildUpSecs,
                  carrySecs: s.carrySecs,
                  spellPassCount: s.spellPassCount,
                  targetSpellPasses: s.targetSpellPasses,
                  roll,
                  activePlay: s.activePlay,
                  prevDribbleTarget: s.carrierDribbleTarget,
                  finisherTier: carrierFinisherTier,
                  turboTier: carrierTurboTier,
                  playmakerTier: carrierPlaymakerTier,
                  dribbleBias: carrierPersonality.dribbleBias,
                  shotAggression: carrierPersonality.shotAggression,
                  progressivePassBias: carrierPersonality.progressivePassBias,
                  partnerAffinitySlot: carrierPartnerSlot,
                  partnerAffinityBonus: carrierPersonality.partnerAffinityBonus,
                  rivalSlot: carrierRivalSlot,
                  rivalPassPenalty: carrierPersonality.rivalPassPenalty,
                });
                const canReturnOneTwo =
                  s.oneTwoSecs > 0 &&
                  s.oneTwoPasserSlot !== null &&
                  decision.targetSlot === s.oneTwoPasserSlot;
                const candidateSlot =
                  decision.targetSlot ?? openCandidates[0] ?? candidates[0]!;
                const carrierInAtkHalf =
                  b.ownerSide === 'home' ? carrier.x >= 275 : carrier.x <= 245;
                const carrierHasOpenGoalDrive =
                  carrierInAtkHalf &&
                  hasClearShotLane &&
                  !hasTightGoalSideMarker &&
                  minMarkerDist >= 36 &&
                  !isTeammateBetterPositionedForGoal({
                    side: b.ownerSide,
                    carrierPos: carrier,
                    teammatePos: arr[candidateSlot]!,
                    oppPositions: oppArr,
                  });
                if (
                  openCandidates.length === 0 ||
                  decision.targetSlot === null
                ) {
                  if (
                    inOwnDefensiveEmergency &&
                    minMarkerDist <= 30 &&
                    s.carrySecs >= 1.5
                  ) {
                    const { clearX, clearY, chaseSide, chaseSlot } =
                      selectBestClearanceTarget({
                        side: b.ownerSide,
                        ballPos: b,
                        carrierPos: carrier,
                        ownerSlot: b.ownerSlot,
                        nearestMarker,
                        homePositions: s.homePos,
                        awayPositions: s.awayPos,
                        roll,
                      });
                    s.lastPasserSide = null;
                    if (b.ownerSide === 'home') {
                      recordHomeStat(b.ownerSlot, (l) => {
                        l.passesAttempted += 1;
                      });
                    }
                    b.mode = 'pass';
                    b.clearTarget = { x: clearX, y: clearY };
                    b.targetSide = chaseSide;
                    b.targetSlot = chaseSlot;
                    const clrDur2 = computePassFlightDuration(
                      b,
                      { x: clearX, y: clearY },
                      1,
                      'quick'
                    );
                    launchFreeBall(clearX, clearY, clrDur2, {
                      graceSide: b.ownerSide,
                      graceSlot: b.ownerSlot,
                      graceSecs: 0.14,
                    });
                    s.pivotLayoffPending = false;
                    s.oneTwoPasserSlot = null;
                    s.oneTwoSecs = 0;
                    s.carrierDribbleTarget = null;
                    s.carrierDribbleIntent = 'none';
                    s.carrierDribbleSpeedMult = 1;
                    s.carrierDribbleSecs = 0;
                  } else {
                    if (decision.dribbleTarget) {
                      s.carrierDribbleTarget = decision.dribbleTarget;
                      s.carrierDribbleIntent =
                        decision.dribbleIntent ?? 'lane_open';
                      s.carrierDribbleSpeedMult =
                        decision.dribbleSpeedMult ?? 1.22;
                      s.carrierDribbleSecs = 0.65;
                      if (
                        s.carrierDribbleIntent === 'take_on_1v1' ||
                        s.carrierDribbleIntent === 'cut_inside'
                      ) {
                        trigger1v1FeintDuelIfEligible(decision.dribbleTarget);
                      }
                    } else if (!inOwnDefensiveEmergency) {
                      const retreatX =
                        b.ownerSide === 'home'
                          ? Math.max(110, carrier.x - 44)
                          : Math.min(410, carrier.x + 44);
                      const retreatY = Math.max(
                        32,
                        Math.min(
                          228,
                          carrier.y + (carrier.y >= nearestMarker.y ? 20 : -20)
                        )
                      );
                      s.carrierDribbleTarget = { x: retreatX, y: retreatY };
                      s.carrierDribbleIntent = 'turn_back';
                      s.carrierDribbleSpeedMult = 1.18;
                      s.carrierDribbleSecs = 0.55;
                    }
                    if (s.carrierDribbleIntent === 'turn_back') {
                      s.attackAdvance = Math.max(0.42, s.attackAdvance - 0.1);
                    } else if (carrierHasOpenGoalDrive || minMarkerDist >= 34) {
                      s.attackAdvance = Math.min(1, s.attackAdvance + 0.14);
                    }
                    s.decisionCooldownSecs = 0.18;
                  }
                } else if (
                  !(
                    isOneTouchPass &&
                    openCandidates.length > 0 &&
                    decision.targetSlot !== null &&
                    !(
                      carrierRivalSlot > 0 &&
                      decision.targetSlot === carrierRivalSlot &&
                      carrierPersonality.rivalPassPenalty >= 60
                    ) &&
                    !carrierHasOpenGoalDrive
                  ) &&
                  ((decision.action === 'carry' && s.carrySecs < 2.2) ||
                    (carrierHasOpenGoalDrive && s.carrySecs < 2.6))
                ) {
                  // Keep carrying forward into open space or drive to fix a defender / unlock a lane
                  if (decision.dribbleTarget) {
                    s.carrierDribbleTarget = decision.dribbleTarget;
                    s.carrierDribbleIntent =
                      decision.dribbleIntent ?? 'space_drive';
                    s.carrierDribbleSpeedMult = decision.dribbleSpeedMult ?? 1.23;
                    s.carrierDribbleSecs = 0.65;
                    if (
                      s.carrierDribbleIntent === 'take_on_1v1' ||
                      s.carrierDribbleIntent === 'cut_inside'
                    ) {
                      trigger1v1FeintDuelIfEligible(decision.dribbleTarget);
                    }
                  }
                  if (carrierHasOpenGoalDrive || decision.carryUtility > 0) {
                    s.attackAdvance = Math.min(1, s.attackAdvance + 0.16);
                  }
                  if (
                    decision.skippedRivalPass &&
                    decision.targetSlot === null &&
                    b.ownerSide === 'home' &&
                    carrierProf?.playerId &&
                    s.rivalDialogueCooldownSecs <= 0
                  ) {
                    s.rivalDialogueCooldownSecs = 5;
                    s.pendingRivalSkipEvent = {
                      playerId: carrierProf.playerId,
                      trigger: 'rival_skip',
                      key: s.stepCounter,
                    };
                  }
                  s.decisionCooldownSecs = 0.22;
                } else {
                  s.carrierDribbleTarget = null;
                  s.carrierDribbleIntent = 'none';
                  s.carrierDribbleSpeedMult = 1;
                  s.carrierDribbleSecs = 0;
                  s.pivotLayoffPending = false;
                  s.spellPassCount += 1;
                  const resolvedSlot = decision.targetSlot;
                  if (b.ownerSide === 'home') {
                    if (
                      decision.skippedRivalPass &&
                      resolvedSlot !== carrierRivalSlot &&
                      carrierProf?.playerId &&
                      s.rivalDialogueCooldownSecs <= 0
                    ) {
                      const ignoredRivalId =
                        carrierRivalSlot > 0
                          ? homeProfiles[carrierRivalSlot]?.playerId
                          : undefined;
                      const useIgnored = Boolean(
                        ignoredRivalId && s.stepCounter % 2 === 0
                      );
                      s.rivalDialogueCooldownSecs = 5;
                      s.pendingRivalSkipEvent = {
                        playerId: useIgnored
                          ? ignoredRivalId!
                          : carrierProf.playerId,
                        trigger: useIgnored ? 'rival_ignored' : 'rival_skip',
                        key: s.stepCounter,
                      };
                    } else {
                      recordHomeGioMaraDuoPass(b.ownerSlot, resolvedSlot);
                    }
                  }
                  const recv = arr[resolvedSlot]!;
                  const canonCarrierX =
                    b.ownerSide === 'home' ? carrier.x : 520 - carrier.x;
                  const canonRecvX =
                    b.ownerSide === 'home' ? recv.x : 520 - recv.x;
                  let nextAdvance: number;
                  if (s.counterBreakSecs > 0) {
                    nextAdvance = Math.min(0.92, s.attackAdvance + 0.22);
                  } else if (canonRecvX > canonCarrierX + 16) {
                    nextAdvance = Math.min(
                      0.88,
                      Math.max(0.62, s.attackAdvance + 0.08)
                    );
                  } else if (canonRecvX < canonCarrierX - 16) {
                    nextAdvance = Math.max(0.56, s.attackAdvance - 0.04);
                  } else {
                    nextAdvance = Math.min(
                      0.82,
                      Math.max(0.6, s.attackAdvance + 0.04)
                    );
                  }

                  if (atkTactic === 'Counter') {
                    s.counterBreakSecs = Math.max(s.counterBreakSecs, 2.2);
                    nextAdvance = Math.min(
                      0.92,
                      Math.max(0.76, s.attackAdvance + 0.28)
                    );
                  }

                  const nextCutPattern = classifyAttackingCutPattern(
                    carrier,
                    recv,
                    b.ownerSide === 'home' ? isHomePivotShape : isAwayPivotShape,
                    s.stepCounter % 2 === 0
                  );

                  if (s.counterBreakSecs <= 0 && !canReturnOneTwo) {
                    applyFutsalRotationSwap(
                      roleMap,
                      b.ownerSlot,
                      resolvedSlot,
                      b.ownerSide === 'home' ? isHomePivotShape : isAwayPivotShape,
                      nextCutPattern
                    );
                  }

                  if (canReturnOneTwo) {
                    s.oneTwoPasserSlot = null;
                    s.oneTwoSecs = 0;
                    s.cutPattern = 'none';
                    nextAdvance = Math.min(0.92, nextAdvance + 0.14);
                  } else if (
                    s.counterBreakSecs <= 0 &&
                    s.attackAdvance >= 0.22 &&
                    roll < 78
                  ) {
                    // Trigger a futsal Paralela or Diagonal cut sprint for the passer
                    s.oneTwoPasserSlot = b.ownerSlot;
                    s.oneTwoSecs = 2.1;
                    s.cutPattern = nextCutPattern;
                    s.cutOriginY = carrier.y;
                  } else {
                    s.oneTwoPasserSlot = null;
                    s.oneTwoSecs = 0;
                    s.cutPattern = 'none';
                  }

                  if (defTactic === 'Counter' && s.buildUpSecs <= 0) {
                    nextAdvance = Math.max(0.78, nextAdvance);
                  }

                  const atkFmtKey = normalizeFutsalFormation(
                    b.ownerSide === 'home' ? ourFormation : oppFormation,
                    b.ownerSide === 'home' ? isHomePivotShape : isAwayPivotShape
                  );
                  const cierreSlot =
                    [1, 2, 3, 4].find((idx) => (roleMap[idx] ?? idx) === 1) ?? null;
                  const isBaseDefenderSurge =
                    (atkFmtKey === '1-2-1-1' || atkFmtKey === '1-2-2') &&
                    (carrierRole === 1 || carrierRole === 2) &&
                    roll < (atkFmtKey === '1-2-1-1' ? 66 : 58);
                  const surgeRunnerSlot =
                    (isBaseDefenderSurge || (carrierRole === 1 && roll < 62)) &&
                      s.attackAdvance >= 0.3
                      ? b.ownerSlot
                      : cierreSlot !== null &&
                        cierreSlot !== b.ownerSlot &&
                        cierreSlot !== resolvedSlot &&
                        (defTactic === 'Counter' || s.attackAdvance >= 0.56) &&
                        roll < (defTactic === 'Counter' ? 46 : 32)
                        ? cierreSlot
                        : null;
                  if (
                    s.counterBreakSecs <= 0 &&
                    !canReturnOneTwo &&
                    surgeRunnerSlot !== null
                  ) {
                    s.cierreSurgeSlot = surgeRunnerSlot;
                    s.cierreSurgeSecs = 2.6;
                    s.cierreSurgeLane = chooseDefenderRunLane({
                      side: b.ownerSide,
                      runnerPos: arr[surgeRunnerSlot]!,
                      ballPos: recv,
                      oppPositions: oppArr,
                      ownPositions: arr,
                      defTactic,
                    });
                    if (surgeRunnerSlot === b.ownerSlot) {
                      s.oneTwoPasserSlot = null;
                      s.oneTwoSecs = 0;
                      s.cutPattern = 'none';
                    }
                  }

                  const leadTarget = !canReturnOneTwo
                    ? spaceLeadTargets[resolvedSlot] ?? null
                    : null;
                  const rawToX = leadTarget ? leadTarget.x : recv.x;
                  const rawToY = leadTarget ? leadTarget.y : recv.y;
                  const passVar = applyPassExecutionVariance({
                    side: b.ownerSide,
                    from: b,
                    to: { x: rawToX, y: rawToY },
                    carrierPassing,
                    defDefense,
                    minMarkerDist,
                    seed: s.stepCounter * 31 + resolvedSlot,
                    isGkPass: false,
                    isOneTouch: isOneTouchPass,
                  });
                  s.lastPasserSide = b.ownerSide;
                  s.lastPasserSlot = b.ownerSlot;
                  if (b.ownerSide === 'home') {
                    recordHomeStat(b.ownerSlot, (l) => {
                      l.passesAttempted += 1;
                    });
                  }
                  s.overlapBoostSecs = 1.5;
                  s.rotationPhase = (s.rotationPhase + 1) % 4;
                  b.mode = 'pass';
                  b.clearTarget = leadTarget
                    ? { x: leadTarget.x, y: leadTarget.y }
                    : null;
                  b.targetSide = b.ownerSide;
                  b.targetSlot = resolvedSlot;
                  const passDur =
                    computePassFlightDuration(
                      b,
                      { x: passVar.toX, y: passVar.toY },
                      passSpeedMult,
                      isOneTouchPass || canReturnOneTwo || s.counterBreakSecs > 0
                        ? 'quick'
                        : 'normal'
                    ) * passVar.durationMult;
                  const isMaestroPass =
                    carrierPlaymakerTier > 0 &&
                    (Boolean(leadTarget) || canonRecvX > canonCarrierX + 42);
                  if (isMaestroPass) {
                    triggerTraitPulse(
                      b.ownerSide,
                      b.ownerSlot,
                      'deep_playmaker',
                      0.65
                    );
                  }
                  launchFreeBall(passVar.toX, passVar.toY, passDur, {
                    graceSide: b.ownerSide,
                    graceSlot: b.ownerSlot,
                    graceSecs: 0.12,
                    lineColor: isMaestroPass
                      ? TRAIT_VISUAL_META.deep_playmaker.color
                      : '#fef08a',
                  });
                  s.attackAdvance = nextAdvance;

                  if (
                    b.ownerSide === 'home' &&
                    nextAdvance >= 0.8 &&
                    displayMin > s.lastAutoLogMinute &&
                    s.stepCounter % 4 === 0
                  ) {
                    s.lastAutoLogMinute = displayMin;
                    s.feed = [
                      ...s.feed,
                      {
                        id: `pass-${s.stepCounter}`,
                        minute: displayMin,
                        text: `${String(displayMin).padStart(2, '0')}' - ${helperName(b.ownerSlot)} rotates the ball to ${helperName(resolvedSlot)} and probes the space.`,
                        kind: 'midfield',
                      },
                    ];
                  }
                }
              }
            }
          } else {
            // Branch 3: Penetration Phase — Shoot (wide/parry/save), Pivot Layoff, or Zonal Block Turnover
            const baseShotThresh = defTactic === 'Counter' ? 78 : 88;
            const shotThreshold = Math.max(
              62,
              Math.min(
                98,
                baseShotThresh +
                Math.round((carrierShooting - defDefense) * 0.38) +
                carrierFinisherTier * 7 +
                Math.round(carrierPersonality.shotAggression * 0.6)
              )
            );
            const launchAutonomousShot = (isOneTouch = false) => {
              const claimedEvent = resolveAutonomousShotEvent({
                side: b.ownerSide,
                upcomingEvent: upcomingActionEvent,
                getWantSide: getEventWantSide,
                inShootingRange,
                inDeepBox,
                isThroughOnGoal,
                isPivotLayoffFinish: s.pivotLayoffPending,
              });
              const shotLineColor =
                carrierFinisherTier > 0
                  ? TRAIT_VISUAL_META.clinical_finisher.color
                  : '#fef08a';
              if (carrierFinisherTier > 0) {
                s.passLineColor = shotLineColor;
                triggerTraitPulse(
                  b.ownerSide,
                  b.ownerSlot,
                  'clinical_finisher',
                  0.8
                );
              } else {
                s.passLineColor = '#fef08a';
              }
              if (b.ownerSide === 'home') {
                s.stats.homeShots += 1;
                recordHomeStat(b.ownerSlot > 0 ? b.ownerSlot : 4, (l) => {
                  l.shots += 1;
                });
              } else {
                s.stats.awayShots += 1;
              }
              s.pivotLayoffPending = false;
              b.mode = 'shot';
              b.fromX = b.x;
              b.fromY = b.y;
              const gkPos =
                b.ownerSide === 'home' ? s.awayPos[0]! : s.homePos[0]!;
              if (claimedEvent) {
                b.pendingLogEvent = claimedEvent;
                s.dueEventWaitSecs = 0;
                b.flightT = 0;
                b.flightDurationSecs = carrierFinisherTier > 0 ? 0.38 : 0.5;
                if (claimedEvent.kind === 'home_goal') {
                  b.shotOutcome = 'home_goal';
                  b.toX = 508;
                  b.toY = 124 + (s.stepCounter % 3) * 6;
                } else if (claimedEvent.kind === 'opp_goal') {
                  b.shotOutcome = 'opp_goal';
                  b.toX = 12;
                  b.toY = 124 + (s.stepCounter % 3) * 6;
                } else {
                  b.shotOutcome = 'save';
                  b.toX = gkPos.x;
                  b.toY = gkPos.y;
                }
                return;
              }
              const shotOutcomeRoll = (roll * 7 + s.stepCounter * 13) % 100;
              const oneTouchWidePenalty = isOneTouch
                ? Math.max(
                  6,
                  Math.round(
                    16 - (carrierShooting - 40) * 0.16 - carrierFinisherTier * 3
                  )
                )
                : 0;
              const wideCutoff = Math.max(
                18,
                Math.min(
                  64,
                  38 -
                  Math.round((carrierShooting - defDefense) * 0.3) -
                  carrierFinisherTier * 6 +
                  oneTouchWidePenalty
                )
              );
              const defGkHandling =
                defProfiles[0]?.handling ??
                (b.ownerSide === 'away'
                  ? resolvedHomeZones.defense
                  : resolvedAwayZones.defense);
              const parrySpan = Math.max(
                10,
                Math.min(
                  38,
                  28 - Math.round((defGkHandling - carrierShooting) * 0.28)
                )
              );
              const shotDur =
                (carrierFinisherTier > 0 ? 0.36 : 0.44) *
                (isOneTouch ? 0.88 : 1);
              const shotMinSpd = carrierFinisherTier > 0 ? 350 : 295;
              const shotMaxSpd = carrierFinisherTier > 0 ? 500 : 460;
              if (shotOutcomeRoll < wideCutoff) {
                b.shotOutcome = 'wide';
                const targetWideX = b.ownerSide === 'home' ? 502 : 18;
                const targetWideY =
                  s.stepCounter % 2 === 0
                    ? 84 - (roll % 14)
                    : 176 + (roll % 14);
                launchFreeBall(targetWideX, targetWideY, shotDur, {
                  frictionPerSec: 0.32,
                  minSpeed: Math.max(310, shotMinSpd),
                  maxSpeed: shotMaxSpd,
                  graceSide: b.ownerSide,
                  graceSlot: b.ownerSlot,
                  graceSecs: 0.08,
                  lineColor: shotLineColor,
                });
              } else if (shotOutcomeRoll < wideCutoff + parrySpan) {
                b.shotOutcome = 'parry';
                const parryTargetY =
                  gkPos.y + (s.stepCounter % 2 === 0 ? -7 : 7);
                launchFreeBall(gkPos.x, parryTargetY, shotDur, {
                  frictionPerSec: 0.3,
                  minSpeed: shotMinSpd,
                  maxSpeed: shotMaxSpd,
                  graceSide: b.ownerSide,
                  graceSlot: b.ownerSlot,
                  graceSecs: 0.08,
                  lineColor: shotLineColor,
                });
              } else {
                b.shotOutcome = 'save';
                launchFreeBall(gkPos.x, gkPos.y, shotDur, {
                  frictionPerSec: 0.3,
                  minSpeed: shotMinSpd,
                  maxSpeed: shotMaxSpd,
                  graceSide: b.ownerSide,
                  graceSlot: b.ownerSlot,
                  graceSecs: 0.08,
                  lineColor: shotLineColor,
                });
              }
            };

            const branch3Fmt = normalizeFutsalFormation(
              b.ownerSide === 'home' ? ourFormation : oppFormation,
              b.ownerSide === 'home' ? isHomePivotShape : isAwayPivotShape
            );
            let handledPivotLayoff = false;
            if (
              isOneTouchShot &&
              hasClearShotLane &&
              (inDeepBox ||
                !hasTightGoalSideMarker ||
                breakaway.minGoalSideDefDist > 26)
            ) {
              launchAutonomousShot(true);
              handledPivotLayoff = true;
            }
            const rawBoxExtraPass =
              !handledPivotLayoff && !s.pivotLayoffPending && !shotZone.isRareLongShot
                ? findBoxExtraPassSlot({
                  side: b.ownerSide,
                  carrierSlot: b.ownerSlot,
                  carrierPos: carrier,
                  ownPositions: b.ownerSide === 'home' ? s.homePos : s.awayPos,
                  ownVelocities: b.ownerSide === 'home' ? s.homeVel : s.awayVel,
                  oppPositions: oppFullArr,
                  oppVelocities: b.ownerSide === 'home' ? s.awayVel : s.homeVel,
                  passSpeedMult,
                  interceptRadius: Math.max(
                    10.5,
                    Math.min(14.5, 12.2 + (defDefense - carrierPassing) * 0.055)
                  ),
                  rivalSlot: carrierRivalSlot,
                  rivalPassPenalty: carrierPersonality.rivalPassPenalty,
                })
                : null;
            const rivalSkipExtraPass =
              Boolean(rawBoxExtraPass) &&
              carrierRivalSlot > 0 &&
              rawBoxExtraPass!.slot === carrierRivalSlot &&
              carrierPersonality.rivalPassPenalty > 0 &&
              hasClearShotLane;
            const unfilteredOpenNetRivalPass =
              !handledPivotLayoff &&
                !s.pivotLayoffPending &&
                !shotZone.isRareLongShot &&
                carrierRivalSlot > 0 &&
                carrierPersonality.rivalPassPenalty > 0 &&
                hasClearShotLane
                ? findBoxExtraPassSlot({
                  side: b.ownerSide,
                  carrierSlot: b.ownerSlot,
                  carrierPos: carrier,
                  ownPositions: b.ownerSide === 'home' ? s.homePos : s.awayPos,
                  ownVelocities: b.ownerSide === 'home' ? s.homeVel : s.awayVel,
                  oppPositions: oppFullArr,
                  oppVelocities: b.ownerSide === 'home' ? s.awayVel : s.homeVel,
                  passSpeedMult,
                  interceptRadius: Math.max(
                    10.5,
                    Math.min(14.5, 12.2 + (defDefense - carrierPassing) * 0.055)
                  ),
                  rivalSlot: -1,
                  rivalPassPenalty: 0,
                })
                : null;
            const isRivalOpenNetIgnored = Boolean(
              (rivalSkipExtraPass && rawBoxExtraPass?.isOpenNetTapIn) ||
              (!rawBoxExtraPass &&
                unfilteredOpenNetRivalPass?.slot === carrierRivalSlot &&
                unfilteredOpenNetRivalPass.isOpenNetTapIn)
            );
            if (
              (rivalSkipExtraPass || isRivalOpenNetIgnored) &&
              b.ownerSide === 'home' &&
              carrierProf?.playerId &&
              s.rivalDialogueCooldownSecs <= 0
            ) {
              const ignoredRivalId =
                carrierRivalSlot > 0
                  ? homeProfiles[carrierRivalSlot]?.playerId
                  : undefined;
              const useIgnored = Boolean(
                ignoredRivalId && (isRivalOpenNetIgnored || s.stepCounter % 2 === 0)
              );
              s.rivalDialogueCooldownSecs = 5;
              s.pendingRivalSkipEvent = {
                playerId: useIgnored ? ignoredRivalId! : carrierProf.playerId,
                trigger: isRivalOpenNetIgnored && ignoredRivalId
                  ? 'open_net_ignored'
                  : useIgnored
                    ? 'rival_ignored'
                    : 'rival_skip',
                key: s.stepCounter,
              };
            }
            const confidentDeepShooterSkip =
              Boolean(rawBoxExtraPass) &&
              !rawBoxExtraPass!.isOpenNetTapIn &&
              inDeepBox &&
              hasClearShotLane &&
              roll <
              36 +
              Math.max(0, carrierPersonality.shotAggression) * 2 +
              carrierFinisherTier * 14;
            const selfishSkipExtraPass =
              rivalSkipExtraPass ||
              confidentDeepShooterSkip ||
              (Boolean(rawBoxExtraPass) &&
                carrierPersonality.extraPassWillingness < 0 &&
                hasClearShotLane &&
                !hasTightGoalSideMarker &&
                roll <
                Math.round(
                  Math.abs(carrierPersonality.extraPassWillingness) * 75
                ));
            const boxExtraPass = selfishSkipExtraPass ? null : rawBoxExtraPass;
            let committedCutInside = false;
            if (
              !boxExtraPass &&
              !s.pivotLayoffPending &&
              !shotZone.isRareLongShot &&
              shotZone.isWideTightAngle &&
              !inDeepBox &&
              s.carrySecs < 0.9 &&
              roll >= 40 &&
              !isThroughOnGoal
            ) {
              const cutArr = b.ownerSide === 'home' ? s.homePos : s.awayPos;
              const cutOppVel = b.ownerSide === 'home' ? s.awayVel : s.homeVel;
              const cutOpt = evaluateBestDribbleOption({
                side: b.ownerSide,
                carrierPos: carrier,
                ownPositions: cutArr,
                oppPositions: oppFullArr,
                oppVelocities: cutOppVel,
                atkTactic,
                defTactic,
                carrierPace,
                carrierShooting,
                carrierPassing,
                carrySecs: s.carrySecs,
                activePlay: s.activePlay,
                oneTwoPasserSlot: s.oneTwoPasserSlot,
                oneTwoSecs: s.oneTwoSecs,
                prevTarget: s.carrierDribbleTarget,
                finisherTier: carrierFinisherTier,
                turboTier: carrierTurboTier,
                dribbleBias: carrierPersonality.dribbleBias,
                shotAggression: carrierPersonality.shotAggression,
              });
              const curCanonAbsY = Math.abs(
                (b.ownerSide === 'home' ? carrier.y : 260 - carrier.y) - 130
              );
              const targetCanonAbsY = Math.abs(
                (b.ownerSide === 'home'
                  ? cutOpt.targetY
                  : 260 - cutOpt.targetY) - 130
              );
              if (
                cutOpt.intent === 'cut_inside' &&
                targetCanonAbsY + 18 < curCanonAbsY
              ) {
                s.carrierDribbleTarget = {
                  x: cutOpt.targetX,
                  y: cutOpt.targetY,
                };
                s.carrierDribbleIntent = 'cut_inside';
                s.carrierDribbleSpeedMult = cutOpt.speedMult;
                s.carrierDribbleSecs = 0.55;
                trigger1v1FeintDuelIfEligible(s.carrierDribbleTarget);
                s.decisionCooldownSecs = 0.2;
                committedCutInside = true;
                handledPivotLayoff = true;
              }
            }
            if (boxExtraPass) {
              s.lastPasserSide = b.ownerSide;
              s.lastPasserSlot = b.ownerSlot;
              if (b.ownerSide === 'home') {
                recordHomeStat(b.ownerSlot, (l) => {
                  l.passesAttempted += 1;
                });
                recordHomeGioMaraDuoPass(b.ownerSlot, boxExtraPass.slot);
              }
              s.overlapBoostSecs = 1.1;
              s.pivotLayoffPending = true;
              b.mode = 'pass';
              b.clearTarget = null;
              b.targetSide = b.ownerSide;
              b.targetSlot = boxExtraPass.slot;
              const sqDur = computePassFlightDuration(
                b,
                { x: boxExtraPass.targetX, y: boxExtraPass.targetY },
                passSpeedMult,
                'quick'
              );
              launchFreeBall(boxExtraPass.targetX, boxExtraPass.targetY, sqDur, {
                graceSide: b.ownerSide,
                graceSlot: b.ownerSlot,
                graceSecs: 0.12,
              });
              s.attackAdvance = 0.95;
              handledPivotLayoff = true;
              if (
                b.ownerSide === 'home' &&
                displayMin > s.lastAutoLogMinute &&
                s.stepCounter % 2 === 0
              ) {
                s.lastAutoLogMinute = displayMin;
                s.feed = [
                  ...s.feed,
                  {
                    id: `sq-${s.stepCounter}`,
                    minute: displayMin,
                    text: `${String(displayMin).padStart(2, '0')}' - ${helperName(b.ownerSlot)} squares across the box for ${helperName(boxExtraPass.slot)}!`,
                    kind: 'midfield',
                  },
                ];
              }
            } else if (
              !committedCutInside &&
              (hasClearShotLane ||
                (inDeepBox && breakaway.minGoalSideDefDist > 20)) &&
              (inDeepBox ||
                !hasTightGoalSideMarker ||
                breakaway.minGoalSideDefDist > 24) &&
              (s.pivotLayoffPending ||
                isThroughOnGoal ||
                isUnmarkedInFrontOfGoal ||
                breakaway.minGoalSideDefDist >= 34 ||
                (inDeepBox && roll < 95))
            ) {
              launchAutonomousShot();
              handledPivotLayoff = true;
            } else if (
              !committedCutInside &&
              (carrierRole === 4 ||
                (branch3Fmt === '1-1-1-2' && carrierRole === 3))
            ) {
              const candidates = [1, 2, 3, 4].filter(
                (idx) => idx !== b.ownerSlot
              );
              const arr = b.ownerSide === 'home' ? s.homePos : s.awayPos;
              const oppArr = b.ownerSide === 'home' ? s.awayPos : s.homePos;
              const oppVelArr = b.ownerSide === 'home' ? s.awayVel : s.homeVel;
              const velArr = b.ownerSide === 'home' ? s.homeVel : s.awayVel;
              const layoffInterceptRef = Math.max(
                10.5,
                Math.min(14.5, 12.2 + (defDefense - carrierPassing) * 0.055)
              );
              const openCandidates = candidates.filter((idx) => {
                const cand = arr[idx]!;
                return evaluatePassFlightSafety({
                  from: b,
                  to: cand,
                  receiverVel: velArr[idx],
                  oppPositions: oppArr,
                  oppVelocities: oppVelArr,
                  flightDurationSecs: computePassFlightDuration(
                    b,
                    cand,
                    passSpeedMult,
                    'quick'
                  ),
                  interceptRadius: layoffInterceptRef,
                }).safe;
              });
              let layoffMarkerSlot = 1;
              let layoffMarkerDist = Infinity;
              for (let mk = 1; mk < oppArr.length; mk++) {
                const md = Math.hypot(
                  oppArr[mk]!.x - carrier.x,
                  oppArr[mk]!.y - carrier.y
                );
                if (md < layoffMarkerDist) {
                  layoffMarkerDist = md;
                  layoffMarkerSlot = mk;
                }
              }
              const layoffMarkerPace =
                defProfiles[layoffMarkerSlot]?.pace ??
                (b.ownerSide === 'away'
                  ? resolvedHomeZones.pace
                  : resolvedAwayZones.pace);
              const layoffDecision = chooseUtilityPassOrCarry({
                side: b.ownerSide,
                carrierPos: carrier,
                openCandidates,
                ownPositions: arr,
                ownVelocities: velArr,
                oppPositions: oppArr,
                oppVelocities: oppVelArr,
                passSpeedMult,
                atkTactic,
                defTactic,
                carrierPassing,
                carrierShooting,
                carrierPace,
                markerPace: layoffMarkerPace,
                oneTwoPasserSlot: s.oneTwoPasserSlot,
                oneTwoSecs: s.oneTwoSecs,
                cierreSurgeSlot: s.cierreSurgeSlot,
                cierreSurgeSecs: s.cierreSurgeSecs,
                lastPasserSlot: s.lastPasserSlot,
                counterBreakSecs: s.counterBreakSecs,
                carrySecs: s.carrySecs,
                spellPassCount: s.spellPassCount,
                targetSpellPasses: s.targetSpellPasses,
                roll,
                isPivotLayoff: true,
                finisherTier: carrierFinisherTier,
                turboTier: carrierTurboTier,
                playmakerTier: carrierPlaymakerTier,
                dribbleBias: carrierPersonality.dribbleBias,
                shotAggression: carrierPersonality.shotAggression,
                progressivePassBias: carrierPersonality.progressivePassBias,
                partnerAffinitySlot: carrierPartnerSlot,
                partnerAffinityBonus: carrierPersonality.partnerAffinityBonus,
                rivalSlot: carrierRivalSlot,
                rivalPassPenalty: carrierPersonality.rivalPassPenalty,
              });
              if (
                layoffDecision.targetSlot !== null &&
                layoffDecision.bestPassScore >= 115
              ) {
                const wingSlot = layoffDecision.targetSlot;
                const winger = arr[wingSlot]!;
                s.lastPasserSide = b.ownerSide;
                s.lastPasserSlot = b.ownerSlot;
                if (b.ownerSide === 'home') {
                  recordHomeStat(b.ownerSlot, (l) => {
                    l.passesAttempted += 1;
                  });
                  recordHomeGioMaraDuoPass(b.ownerSlot, wingSlot);
                }
                s.overlapBoostSecs = 1.2;
                s.pivotLayoffPending = true;
                b.mode = 'pass';
                b.clearTarget = null;
                b.targetSide = b.ownerSide;
                b.targetSlot = wingSlot;
                const pivDur = computePassFlightDuration(
                  b,
                  winger,
                  passSpeedMult,
                  'quick'
                );
                launchFreeBall(winger.x, winger.y, pivDur, {
                  graceSide: b.ownerSide,
                  graceSlot: b.ownerSlot,
                  graceSecs: 0.12,
                  lineColor:
                    carrierPlaymakerTier > 0
                      ? TRAIT_VISUAL_META.deep_playmaker.color
                      : '#fef08a',
                });
                s.attackAdvance = 0.88;
                handledPivotLayoff = true;

                if (
                  b.ownerSide === 'home' &&
                  displayMin > s.lastAutoLogMinute &&
                  s.stepCounter % 2 === 0
                ) {
                  s.lastAutoLogMinute = displayMin;
                  s.feed = [
                    ...s.feed,
                    {
                      id: `piv-${s.stepCounter}`,
                      minute: displayMin,
                      text: `${String(displayMin).padStart(2, '0')}' - ${helperName(b.ownerSlot)} holds up on the pivot and lays it off for ${helperName(wingSlot)}!`,
                      kind: 'midfield',
                    },
                  ];
                }
              } else if (openCandidates.length === 0 && s.carrySecs < 2.0) {
                // Pivot shields and shifts slightly before firing the layoff or shooting
                s.decisionCooldownSecs = 0.22;
                handledPivotLayoff = true;
              }
            }
            const canonGoalLineX =
              b.ownerSide === 'home' ? carrier.x : 520 - carrier.x;
            const deepAngleAttemptAllowed =
              (inDeepBox || canonGoalLineX >= 428) &&
              (hasClearShotLane ||
                breakaway.minGoalSideDefDist > 20 ||
                roll < 55);
            const frontalShotBlocked =
              !deepAngleAttemptAllowed &&
              (!hasClearShotLane ||
                (!inDeepBox &&
                  hasTightGoalSideMarker &&
                  breakaway.minGoalSideDefDist <= 24));
            if (
              !handledPivotLayoff &&
              !frontalShotBlocked &&
              (roll < shotThreshold || inDeepBox || isUnmarkedInFrontOfGoal)
            ) {
              launchAutonomousShot();
            } else if (!handledPivotLayoff) {
              let handledBlockedReset = false;
              if (!frontalShotBlocked && s.carrySecs < 1.6) {
                // Edge-of-box hesitation with an open lane: take a quick step into a cleaner angle instead of gifting a turnover
                s.attackAdvance = Math.min(1, s.attackAdvance + 0.14);
                s.decisionCooldownSecs = 0.16;
                handledBlockedReset = true;
              } else if (frontalShotBlocked && s.carrySecs < 2.2) {
                const b3Arr = b.ownerSide === 'home' ? s.homePos : s.awayPos;
                const b3OppVel = b.ownerSide === 'home' ? s.awayVel : s.homeVel;
                let b3MarkerSlot = 1;
                let b3MarkerDist = Infinity;
                for (let mk = 1; mk < oppFullArr.length; mk++) {
                  const md = Math.hypot(
                    oppFullArr[mk]!.x - carrier.x,
                    oppFullArr[mk]!.y - carrier.y
                  );
                  if (md < b3MarkerDist) {
                    b3MarkerDist = md;
                    b3MarkerSlot = mk;
                  }
                }
                const b3MarkerPace =
                  defProfiles[b3MarkerSlot]?.pace ??
                  (b.ownerSide === 'away'
                    ? resolvedHomeZones.pace
                    : resolvedAwayZones.pace);
                const escapeDribble = evaluateBestDribbleOption({
                  side: b.ownerSide,
                  carrierPos: carrier,
                  ownPositions: b3Arr,
                  oppPositions: oppFullArr,
                  oppVelocities: b3OppVel,
                  atkTactic,
                  defTactic,
                  carrierPace,
                  markerPace: b3MarkerPace,
                  carrierShooting,
                  carrierPassing,
                  carrySecs: s.carrySecs,
                  activePlay: s.activePlay,
                  oneTwoPasserSlot: s.oneTwoPasserSlot,
                  oneTwoSecs: s.oneTwoSecs,
                  prevTarget: s.carrierDribbleTarget,
                  currentOpenCount: 0,
                  finisherTier: carrierFinisherTier,
                  turboTier: carrierTurboTier,
                });
                if (escapeDribble.intent !== 'none') {
                  s.carrierDribbleTarget = {
                    x: escapeDribble.targetX,
                    y: escapeDribble.targetY,
                  };
                  s.carrierDribbleIntent = escapeDribble.intent;
                  s.carrierDribbleSpeedMult = escapeDribble.speedMult;
                  s.carrierDribbleSecs = 0.5;
                  if (escapeDribble.intent === 'turn_back') {
                    s.attackAdvance = Math.max(0.55, s.attackAdvance - 0.1);
                  }
                  s.decisionCooldownSecs = 0.18;
                  handledBlockedReset = true;
                }
              }

              if (!handledBlockedReset) {
                // Zonal Block / Interception & Tactical Transition (to closest defender)
                const newSide = b.ownerSide === 'home' ? 'away' : 'home';
                s.lastPasserSide = null;
                if (newSide === 'home') {
                  s.stats.homeInterceptions += 1;
                  recordHomeStat(closestHomeDefIdx, (l) => {
                    l.interceptions += 1;
                  });
                  recordHomeTackleWin(closestHomeDefIdx);
                } else {
                  s.stats.awayInterceptions += 1;
                }
                const newSideTactic = newSide === 'home' ? ourTactic : oppTactic;
                const interceptorSlot =
                  newSide === 'home' ? closestHomeDefIdx : closestAwayDefIdx;
                const defArr = newSide === 'home' ? s.homePos : s.awayPos;
                const interceptor = defArr[interceptorSlot]!;
                const prevSide = b.ownerSide;
                const prevSlot = b.ownerSlot;

                if (Math.hypot(interceptor.x - b.x, interceptor.y - b.y) <= 32) {
                  b.mode = 'carry';
                  b.vx = 0;
                  b.vy = 0;
                  b.clearTarget = null;
                  b.ownerSide = newSide;
                  b.ownerSlot = interceptorSlot;
                  b.targetSide = newSide;
                  b.targetSlot = interceptorSlot;
                  s.carrySecs = 0;
                } else {
                  b.mode = 'loose';
                  b.clearTarget = null;
                  b.ownerSide = newSide;
                  b.ownerSlot = interceptorSlot;
                  launchFreeBall(interceptor.x, interceptor.y, 0.36, {
                    frictionPerSec: 0.72,
                    minSpeed: 135,
                    maxSpeed: 240,
                    graceSide: prevSide,
                    graceSlot: prevSlot,
                    graceSecs: 0.16,
                  });
                }
                s.pivotLayoffPending = false;
                s.gkTouchedInOwnHalf = false;
                s.cierreSurgeSlot = null;
                s.cierreSurgeSecs = 0;
                s.cierreSurgeLane = 'none';
                s.spellPassCount = 0;
                s.targetSpellPasses = computeTargetSpellPasses(
                  newSideTactic,
                  atkTactic,
                  newSideTactic === 'Counter',
                  roll,
                  -activeMidDiff
                );
                s.counterBreakSecs = newSideTactic === 'Counter' ? 2.8 : 0.9;
                s.attackAdvance = newSideTactic === 'Counter' ? 0.52 : 0.26;

                if (newSide === 'home' && ourTactic === 'Counter' && !s.callout) {
                  s.callout = {
                    text: '⚡ 3-LANE FAST BREAK!',
                    cls: 'bg-cyan-400 text-slate-950 border-cyan-200',
                    ttlSecs: 1.5,
                  };
                }

                if (displayMin > s.lastAutoLogMinute && s.stepCounter % 3 === 0) {
                  s.lastAutoLogMinute = displayMin;
                  s.feed = [
                    ...s.feed,
                    {
                      id: `turn-${s.stepCounter}`,
                      minute: displayMin,
                      text:
                        newSide === 'home'
                          ? `${String(displayMin).padStart(2, '0')}' - ${helperName(interceptorSlot)} steps out of the block to intercept and spring the break!`
                          : `${String(displayMin).padStart(2, '0')}' - ${cleanOppName} shuts down the shooting lane and breaks the other way.`,
                      kind: 'info',
                    },
                  ];
                }
              }
            }
          }
        }
      }

      if (s.stats.playerStats) {
        for (const line of Object.values(s.stats.playerStats)) {
          // Player ratings are refreshed on HUD/end ticks rather than every 60Hz sub-step
          void line;
        }
      }
    };

    const syncSvgDom = (alpha: number) => {
      const s = simRef.current;
      if (!s) return;
      const lerp = (a: number, b: number) => a + (b - a) * alpha;
      const bx = lerp(prevBallRender.x, s.ball.x);
      const by = lerp(prevBallRender.y, s.ball.y);

      if (ballGroupRef.current) {
        ballGroupRef.current.setAttribute(
          'transform',
          `translate(${bx.toFixed(1)}, ${by.toFixed(1)})`
        );
      }
      if (passLineRef.current) {
        if (s.ball.mode === 'pass' || s.ball.mode === 'shot') {
          passLineRef.current.style.display = '';
          passLineRef.current.setAttribute('stroke', s.passLineColor);
          passLineRef.current.setAttribute('x1', bx.toFixed(1));
          passLineRef.current.setAttribute('y1', by.toFixed(1));
          passLineRef.current.setAttribute('x2', s.ball.toX.toFixed(1));
          passLineRef.current.setAttribute('y2', s.ball.toY.toFixed(1));
        } else {
          passLineRef.current.style.display = 'none';
        }
      }

      for (let i = 0; i < 5; i++) {
        const ap = s.awayPos[i]!;
        const apPrev = prevAwayRender[i] ?? ap;
        const ax = lerp(apPrev.x, ap.x);
        const ay = lerp(apPrev.y, ap.y);
        const ag = awayGroupRefs.current[i];
        if (ag) {
          ag.setAttribute('transform', `translate(${ax.toFixed(1)}, ${ay.toFixed(1)})`);
        }
        const ar = awayRingRefs.current[i];
        if (ar) {
          ar.style.display =
            s.ball.mode !== 'loose' &&
              s.ball.mode !== 'celebrate' &&
              s.ball.ownerSide === 'away' &&
              s.ball.ownerSlot === i
              ? ''
              : 'none';
        }
        const atr = awayTraitRingRefs.current[i];
        const aPulse = s.awayTraitPulse[i];
        if (atr) {
          if (aPulse && aPulse.ttlSecs > 0) {
            const frac = Math.min(1, aPulse.ttlSecs / Math.max(0.1, aPulse.maxTtl));
            atr.style.display = '';
            atr.setAttribute('r', (12.5 + (1 - frac) * 6.5).toFixed(1));
            atr.setAttribute('stroke', aPulse.color);
            atr.setAttribute('stroke-opacity', Math.min(0.95, frac * 0.95).toFixed(2));
          } else {
            atr.style.display = 'none';
          }
        }

        const hp = s.homePos[i]!;
        const hpPrev = prevHomeRender[i] ?? hp;
        const hx = lerp(hpPrev.x, hp.x);
        const hy = lerp(hpPrev.y, hp.y);
        const hg = homeGroupRefs.current[i];
        if (hg) {
          hg.setAttribute('transform', `translate(${hx.toFixed(1)}, ${hy.toFixed(1)})`);
        }
        const hr = homeRingRefs.current[i];
        if (hr) {
          hr.style.display =
            s.ball.mode !== 'loose' &&
              s.ball.mode !== 'celebrate' &&
              s.ball.ownerSide === 'home' &&
              s.ball.ownerSlot === i
              ? ''
              : 'none';
        }
        const htr = homeTraitRingRefs.current[i];
        const hPulse = s.homeTraitPulse[i];
        if (htr) {
          if (hPulse && hPulse.ttlSecs > 0) {
            const frac = Math.min(1, hPulse.ttlSecs / Math.max(0.1, hPulse.maxTtl));
            htr.style.display = '';
            htr.setAttribute('r', (13 + (1 - frac) * 7).toFixed(1));
            htr.setAttribute('stroke', hPulse.color);
            htr.setAttribute('stroke-opacity', Math.min(0.95, frac * 0.95).toFixed(2));
          } else {
            htr.style.display = 'none';
          }
        }
      }
    };

    const stepFrame = (now: number) => {
      if (cancelled) return;
      const s = simRef.current;
      if (!s || s.progress >= 1) return;

      const frameDt =
        lastNow === null
          ? FIXED_REAL_DT
          : Math.min(0.08, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      accumSecs += frameDt;
      hudElapsedSecs += frameDt;

      let steps = 0;
      const prevMode = s.ball.mode;
      const prevOwnerKey = `${s.ball.ownerSide}:${s.ball.ownerSlot}`;
      while (accumSecs >= FIXED_REAL_DT && s.progress < 1 && steps < 5) {
        for (let i = 0; i < 5; i++) {
          const hp = s.homePos[i]!;
          const ap = s.awayPos[i]!;
          const hr = prevHomeRender[i];
          const ar = prevAwayRender[i];
          if (hr) {
            hr.x = hp.x;
            hr.y = hp.y;
          } else {
            prevHomeRender[i] = { x: hp.x, y: hp.y };
          }
          if (ar) {
            ar.x = ap.x;
            ar.y = ap.y;
          } else {
            prevAwayRender[i] = { x: ap.x, y: ap.y };
          }
        }
        prevBallRender.x = s.ball.x;
        prevBallRender.y = s.ball.y;
        runFixedStep(FIXED_REAL_DT);
        accumSecs -= FIXED_REAL_DT;
        steps += 1;
      }
      if (steps >= 5 && accumSecs >= FIXED_REAL_DT) {
        accumSecs = 0;
      }

      if (steps > 0) {
        const nextMode = s.ball.mode;
        const nextOwnerKey = `${s.ball.ownerSide}:${s.ball.ownerSlot}`;
        if (nextMode !== prevMode) {
          if (nextMode === 'pass') {
            audioEngine.playSfx('ball_touch');
          } else if (nextMode === 'shot') {
            audioEngine.playSfx('kick');
          } else if (nextMode === 'carry') {
            audioEngine.playSfx('ball_receive');
          }
        } else if (nextMode === 'carry' && nextOwnerKey !== prevOwnerKey) {
          audioEngine.playSfx('ball_receive');
        }
      }

      const alpha = s.progress >= 1 ? 1 : Math.min(1, Math.max(0, accumSecs / FIXED_REAL_DT));
      syncSvgDom(alpha);

      const curCallout = s.callout?.text ?? '';
      const hudUrgent =
        s.progress >= 1 ||
        s.feed.length !== lastHudFeedLen ||
        s.liveGoalsFor !== lastHudGf ||
        s.liveGoalsAgainst !== lastHudGa ||
        curCallout !== lastHudCallout;

      if (hudUrgent || hudElapsedSecs >= 0.2) {
        if (s.stats.playerStats) {
          for (const line of Object.values(s.stats.playerStats)) {
            line.rating = computeLivePlayerMatchRating(line);
          }
        }
        if (s.liveGoalsFor > lastHudGf || s.liveGoalsAgainst > lastHudGa) {
          audioEngine.playSfx('goal');
        } else if (curCallout && curCallout !== lastHudCallout) {
          if (curCallout.includes('HALFTIME') || curCallout.includes('FULL TIME')) {
            audioEngine.playSfx('whistle');
          } else if (
            curCallout.includes('SAVE') ||
            curCallout.includes('POST') ||
            curCallout.includes('PARRY')
          ) {
            audioEngine.playSfx('post_clank');
          }
        }
        hudElapsedSecs = 0;
        lastHudFeedLen = s.feed.length;
        lastHudGf = s.liveGoalsFor;
        lastHudGa = s.liveGoalsAgainst;
        lastHudCallout = curCallout;
        setRenderTick((t) => t + 1);
      }

      if (s.progress < 1 && !cancelled) {
        rafId = window.requestAnimationFrame(stepFrame);
      }
    };

    syncSvgDom(1);
    rafId = window.requestAnimationFrame(stepFrame);

    return () => {
      cancelled = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [half, baseSeed]);

  const snap = simRef.current!;

  // Hold briefly at 45:00 / 90:00 whistle then auto-continue
  useEffect(() => {
    if (snap.progress < 1 || completedRef.current) return;
    const holdTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current(snap.stats);
      }
    }, 1500);
    return () => window.clearTimeout(holdTimer);
  }, [snap.progress, snap.stats]);

  // Trigger rival pass-skip character reaction when detected
  useEffect(() => {
    const ev = snap.pendingRivalSkipEvent;
    if (!ev || ev.key === lastRivalSkipKeyRef.current) return;
    lastRivalSkipKeyRef.current = ev.key;
    onRivalPassSkippedRef.current?.({
      playerId: ev.playerId,
      trigger: ev.trigger,
    });
  }, [snap.pendingRivalSkipEvent?.key]);

  // Trigger attacker shot-miss / saved-shot reaction when detected
  useEffect(() => {
    const ev = snap.pendingShotMissEvent;
    if (!ev || ev.key === lastShotMissKeyRef.current) return;
    lastShotMissKeyRef.current = ev.key;
    onShotMissedRef.current?.(ev.playerId);
  }, [snap.pendingShotMissEvent?.key]);

  // Trigger attacker 1v1 dribble-win reaction when detected
  useEffect(() => {
    const ev = snap.pendingDribbleWinEvent;
    if (!ev || ev.key === lastDribbleWinKeyRef.current) return;
    lastDribbleWinKeyRef.current = ev.key;
    onDribbleWonRef.current?.(ev.playerId);
  }, [snap.pendingDribbleWinEvent?.key]);

  // Trigger defender tackle-win reaction when detected
  useEffect(() => {
    const ev = snap.pendingTackleWinEvent;
    if (!ev || ev.key === lastTackleWinKeyRef.current) return;
    lastTackleWinKeyRef.current = ev.key;
    onTackleWonRef.current?.(ev.playerId);
  }, [snap.pendingTackleWinEvent?.key]);

  // Trigger goalkeeper save/parry reaction when detected
  useEffect(() => {
    const ev = snap.pendingKeeperSaveEvent;
    if (!ev || ev.key === lastKeeperSaveKeyRef.current) return;
    lastKeeperSaveKeyRef.current = ev.key;
    onKeeperSaveRef.current?.(ev.playerId);
  }, [snap.pendingKeeperSaveEvent?.key]);

  // Spotlight featured player on new feed goal or save line
  useEffect(() => {
    if (snap.feed.length > lastFeedCountRef.current) {
      lastFeedCountRef.current = snap.feed.length;
      const latest = snap.feed[snap.feed.length - 1];
      if (!latest) return;
      if (latest.kind === 'home_goal' || latest.kind === 'save') {
        const lower = latest.text.toLowerCase();
        const mentioned = paramsRef.current.players.find((p) => {
          const full = p.name.toLowerCase();
          const last = p.name.split(' ').pop()?.toLowerCase() ?? full;
          return lower.includes(full) || lower.includes(last);
        });
        if (mentioned && hasCustomCharacterSprite(mentioned.avatarKey)) {
          onSelectFeaturedRef.current?.(mentioned.id);
        }
        if (latest.kind === 'home_goal') {
          const fallbackScorer = paramsRef.current.players.find((p) =>
            hasCustomCharacterSprite(p.avatarKey)
          );
          const scorer = mentioned ?? fallbackScorer;
          if (scorer) {
            onGoalScoredRef.current?.(scorer.id);
          }
        }
      } else if (latest.kind === 'opp_goal') {
        onOpponentGoalRef.current?.();
      }
    }
  }, [snap.feed.length]);

  const { language } = useLanguage();
  const { isPhonePortrait } = useViewportMode();
  const [mobileHudTab, setMobileHudTab] = useState<'stats' | 'ratings' | 'feed'>('stats');
  const cycleSpeed = () => {
    setSpeedMultiplier((curr) => {
      const idx = SPEED_OPTIONS.indexOf(curr);
      return SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length] ?? 1;
    });
  };
  const visibleFeed = getLatestMatchFeed(snap.feed);
  const latestFeedEntry = visibleFeed[visibleFeed.length - 1] ?? null;

  return (
    <div
      aria-live="polite"
      className={`flex-1 min-h-0 flex flex-col gap-2 ${
        isPhonePortrait
          ? 'h-full px-1 py-1 bg-transparent'
          : 'rounded-md bg-[#36302b] border border-[#524942] p-4 gap-2.5'
      }`}
    >
      {/* Clean Broadcast Scoreboard Header */}
      <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-[#524942]/60">
        <span className="text-xs font-bold tabular-nums text-[#86efac] shrink-0">
          {half === 1
            ? tr(language, '1st Half', '1.º T', '前半')
            : tr(language, '2nd Half', '2.º T', '後半')}{' '}
          · {formatMatchClock(snap.clockMinutes)}
        </span>

        <div className="font-display text-sm font-extrabold text-[#f4efe6] flex items-center justify-center gap-2 tabular-nums min-w-0 flex-1">
          <span className="text-[#86efac] truncate max-w-[96px] sm:max-w-[220px]">
            {teamName}
          </span>
          <span className="px-2 py-0.5 rounded bg-[#1e1b18] text-[#f4efe6] font-black shrink-0">
            {snap.liveGoalsFor} - {snap.liveGoalsAgainst}
          </span>
          <span className="text-[#fda4af] truncate max-w-[96px] sm:max-w-[220px]">
            {cleanOppName}
          </span>
        </div>

        <button
          type="button"
          onClick={cycleSpeed}
          title="Cycle playback speed (1x = 90s, 2x = 45s, 5x = 18s, 15x = 6s)"
          className="px-2.5 py-1 rounded-md bg-[#1e1b18] hover:bg-[#3d3630] border border-[#524942] text-xs font-bold text-[#fde68a] inline-flex items-center gap-1 cursor-pointer transition-[background-color] duration-150 ease-out shrink-0 tabular-nums"
        >
          <Gauge className="w-3.5 h-3.5" />
          <span>{speedMultiplier}x</span>
        </button>
      </div>

      {/* 2D Top-Down Futsal Court (Vertical 1:2 on phone portrait for 2.5x larger pitch, Horizontal 2:1 on desktop) */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <div
          style={{ containerType: 'size' }}
          className={`w-full flex items-center justify-center ${
            isPhonePortrait
              ? 'h-full min-h-0'
              : 'aspect-[2/1] lg:aspect-auto lg:h-full lg:min-h-0'
          }`}
        >
          <div
            style={
              isPhonePortrait
                ? {
                    width: 'min(100cqw, 50cqh)',
                    height: 'min(200cqw, 100cqh)',
                  }
                : {
                    width: 'min(100cqw, 200cqh)',
                    height: 'min(50cqw, 100cqh)',
                  }
            }
            className="relative rounded-md overflow-hidden border border-[#0c120f] bg-emerald-950 shadow-inner"
          >
            {snap.callout && (
              <div
                className={`absolute top-2 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-full border text-xs font-extrabold shadow-lg whitespace-nowrap ${snap.callout.cls}`}
              >
                {snap.callout.text}
              </div>
            )}

            <PitchCourtSvg
              eventName={eventName}
              homeAnchors={homeAnchors}
              awayAnchors={awayAnchors}
              homeProfiles={homeProfiles}
              passLineRef={passLineRef}
              ballGroupRef={ballGroupRef}
              awayGroupRefs={awayGroupRefs}
              awayTraitRingRefs={awayTraitRingRefs}
              awayRingRefs={awayRingRefs}
              homeGroupRefs={homeGroupRefs}
              homeTraitRingRefs={homeTraitRingRefs}
              homeRingRefs={homeRingRefs}
              vertical={isPhonePortrait}
            />
          </div>
        </div>
      </div>

      {/* Mobile: 1-line live commentary ticker + compact fixed-height 3-tab HUD */}
      {isPhonePortrait ? (
        <div className="shrink-0 space-y-2">
          {latestFeedEntry && (
            <div
              className={`px-3 py-1.5 rounded-lg text-xs leading-snug truncate ${
                latestFeedEntry.kind === 'home_goal'
                  ? 'bg-[#14532d]/60 text-[#bbf7d0] font-bold'
                  : latestFeedEntry.kind === 'opp_goal'
                    ? 'bg-[#4c0519]/60 text-[#fecdd3] font-bold'
                    : latestFeedEntry.kind === 'save'
                      ? 'bg-[#1e3a8a]/50 text-[#bfdbfe] font-semibold'
                      : 'bg-[#1e1b18] text-[#f4efe6] font-medium'
              }`}
            >
              {stripDisplayEmojis(latestFeedEntry.text)}
            </div>
          )}

          <div
            role="tablist"
            aria-label={tr(language, 'Match stats view', 'Vista de estadísticas', '試合データ表示')}
            className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#1e1b18] border border-[#524942]/80"
          >
            {(
              [
                ['stats', tr(language, 'Stats', 'Datos', 'スタッツ')],
                ['ratings', tr(language, 'Ratings', 'Notas', '評価')],
                ['feed', tr(language, 'Play-by-Play', 'Relato', '実況')],
              ] as const
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={mobileHudTab === tabId}
                onClick={() => setMobileHudTab(tabId)}
                className={`py-1 rounded-md text-xs font-bold transition-[background-color,color] duration-150 ease-out cursor-pointer ${
                  mobileHudTab === tabId
                    ? 'bg-[#fde68a] text-[#161e29]'
                    : 'text-[#c4bab0]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="h-[84px] rounded-lg bg-[#1e1b18] border border-[#524942]/70 px-3 py-2 overflow-y-auto flex flex-col justify-center">
            {mobileHudTab === 'stats' && (() => {
              const st = snap.stats;
              const totalPoss = Math.max(1, st.homePossessionTicks + st.awayPossessionTicks);
              const homePossPct = Math.round((st.homePossessionTicks / totalPoss) * 100);
              const awayPossPct = 100 - homePossPct;
              return (
                <div className="space-y-2.5">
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
                  <div className="grid grid-cols-4 divide-x divide-[#524942]/60 text-center tabular-nums">
                    {[
                      [tr(language, 'Shots', 'Tiros', 'シュート'), st.homeShots, st.awayShots],
                      [tr(language, 'Saves', 'Atajadas', 'セーブ'), st.homeSaves, st.awaySaves],
                      [tr(language, 'Passes', 'Pases', 'パス'), st.homePasses, st.awayPasses],
                      [tr(language, 'Steals', 'Robos', '奪取'), st.homeInterceptions, st.awayInterceptions],
                    ].map(([label, homeVal, awayVal]) => (
                      <div key={String(label)} className="px-1">
                        <div className="text-[10px] text-[#c4bab0] leading-none">{label}</div>
                        <div className="text-xs font-bold mt-1 leading-none">
                          <span className="text-[#86efac]">{homeVal}</span>
                          <span className="text-[#64748b] mx-1">-</span>
                          <span className="text-[#fda4af]">{awayVal}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {mobileHudTab === 'ratings' && snap.stats.playerStats && (
              <div className="grid grid-cols-5 gap-1 text-center">
                {homeProfiles.map((prof) => {
                  const ps = snap.stats.playerStats?.[prof.playerId];
                  if (!ps) return null;
                  const ratingColor =
                    ps.rating >= 7.5
                      ? 'text-[#fde68a]'
                      : ps.rating >= 6.8
                        ? 'text-[#86efac]'
                        : 'text-[#f4efe6]';
                  return (
                    <button
                      key={ps.playerId}
                      type="button"
                      onClick={() => onSelectFeaturedPlayer?.(ps.playerId)}
                      className="rounded-md bg-[#2b2724] px-1 py-1.5 cursor-pointer"
                    >
                      <div className="text-[10px] font-semibold text-[#ded6cc] truncate">
                        {ps.shortName}
                      </div>
                      <div className={`text-xs font-extrabold tabular-nums mt-0.5 ${ratingColor}`}>
                        {ps.rating.toFixed(1)}
                      </div>
                      <div className="text-[10px] text-[#c4bab0] tabular-nums">
                        {ps.liveStaminaPct}%
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {mobileHudTab === 'feed' && (
              <div className="space-y-1 text-xs">
                {visibleFeed.map((entry) => (
                  <div
                    key={entry.id}
                    className={`truncate ${
                      entry.kind === 'home_goal'
                        ? 'text-[#86efac] font-bold'
                        : entry.kind === 'opp_goal'
                          ? 'text-[#fda4af] font-bold'
                          : 'text-[#ded6cc]'
                    }`}
                  >
                    {stripDisplayEmojis(entry.text)}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop: Clean Live Match Stats Strip Directly Below 2D Court */}
          {(() => {
            const st = snap.stats;
            const totalPoss = Math.max(
              1,
              st.homePossessionTicks + st.awayPossessionTicks
            );
            const homePossPct = Math.round(
              (st.homePossessionTicks / totalPoss) * 100
            );
            const awayPossPct = 100 - homePossPct;
            return (
              <div className="shrink-0 rounded-md bg-[#1e1b18] border border-[#524942]/80 px-3 py-2 space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[140px] space-y-1">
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

                  <div className="w-full sm:w-auto grid grid-cols-4 divide-x divide-[#524942]/60 text-center shrink-0 tabular-nums">
                    {[
                      [tr(language, 'Shots', 'Tiros', 'シュート'), st.homeShots, st.awayShots],
                      [tr(language, 'Saves', 'Atajadas', 'セーブ'), st.homeSaves, st.awaySaves],
                      [tr(language, 'Passes', 'Pases', 'パス'), st.homePasses, st.awayPasses],
                      [tr(language, 'Steals', 'Robos', 'スティール'), st.homeInterceptions, st.awayInterceptions],
                    ].map(([label, homeVal, awayVal]) => (
                      <div key={String(label)} className="px-2.5">
                        <div className="text-[10px] text-[#c4bab0] font-medium leading-none">
                          {label}
                        </div>
                        <div className="text-xs font-bold flex items-center justify-center gap-1 leading-tight mt-0.5">
                          <span className="text-[#86efac]">{homeVal}</span>
                          <span className="text-[#64748b]">-</span>
                          <span className="text-[#fda4af]">{awayVal}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {st.playerStats && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-2 border-t border-[#524942]/60">
                    {homeProfiles.map((prof) => {
                      const ps = st.playerStats?.[prof.playerId];
                      if (!ps) return null;
                      const ratingColor =
                        ps.rating >= 7.5
                          ? 'text-[#fde68a]'
                          : ps.rating >= 6.8
                            ? 'text-[#86efac]'
                            : 'text-[#e2e8f0]';
                      const statTag =
                        ps.role === 'GK'
                          ? `${ps.saves}SV`
                          : ps.goals > 0 || ps.assists > 0
                            ? `${ps.goals}G ${ps.assists}A`
                            : `${ps.passesCompleted}P ${ps.interceptions}I`;
                      const archMeta = TRAIT_VISUAL_META[prof.archetype];
                      const extraIcons = prof.masteryTraits
                        .filter((id) => id !== prof.archetype)
                        .map((id) => TRAIT_VISUAL_META[id].icon)
                        .join('');
                      const traitTooltip = [
                        `Style: ${archMeta.label}`,
                        prof.masteryTraits.length > 0
                          ? `Mastery: ${prof.masteryTraits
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
                          title={traitTooltip}
                          onClick={() => onSelectFeaturedPlayer?.(ps.playerId)}
                          className="rounded bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942]/60 px-2 py-1 text-left transition-[background-color] duration-150 ease-out cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-1 text-[11px] leading-tight">
                            <span className="truncate font-semibold text-[#f4efe6]">
                              <span aria-hidden="true">{archMeta.icon}{extraIcons} </span>
                              #{ps.shirtNumber} {ps.shortName}
                            </span>
                            <span className={`font-extrabold tabular-nums ${ratingColor}`}>
                              {ps.rating.toFixed(1)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-[#c4bab0] tabular-nums mt-0.5">
                            <span>{statTag}</span>
                            <span>{ps.liveStaminaPct}%</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Desktop: Clean 3-line Commentary Feed */}
          <div className="shrink-0 grid grid-rows-3 gap-1 h-[5.75rem] overflow-hidden rounded-md bg-[#1e1b18] border border-[#524942]/80 px-2.5 py-1.5">
            {visibleFeed.map((entry, idx) => {
              const isLatest = idx === visibleFeed.length - 1;
              return (
                <div
                  key={entry.id}
                  className={`px-2 py-0.5 rounded text-xs leading-tight flex items-center overflow-hidden ${entry.kind === 'home_goal'
                    ? 'bg-[#14532d]/55 text-[#bbf7d0] font-bold'
                    : entry.kind === 'opp_goal'
                      ? 'bg-[#4c0519]/55 text-[#fecdd3] font-bold'
                      : entry.kind === 'save'
                        ? 'bg-[#1e3a8a]/45 text-[#bfdbfe] font-semibold'
                        : entry.kind === 'whistle'
                          ? 'bg-[#fef3c7] text-[#161e29] font-bold'
                          : isLatest
                            ? 'text-[#f4efe6] font-semibold'
                            : 'text-[#c4bab0]'
                    }`}
                >
                  <span className="truncate">{stripDisplayEmojis(entry.text)}</span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Footer Pacing & Skip Controls */}
      <div className="shrink-0 flex items-center justify-between gap-2 pt-0.5">
        <button
          type="button"
          onClick={onToggleInstantSkip}
          className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-[background-color,color] duration-150 ease-out cursor-pointer ${instantSkip
            ? 'bg-[#14532d] border-[#22c55e]/60 text-[#bbf7d0]'
            : 'bg-[#1e1b18] border-[#524942] text-[#ded6cc] hover:border-[#c4bab0]'
            }`}
        >
          {tr(language, 'Quick Sim:', 'Sim rápida:', '高速シム:')}{' '}
          {instantSkip ? tr(language, 'On', 'Sí', 'ON') : tr(language, 'Off', 'No', 'OFF')}
        </button>

        <button
          type="button"
          onClick={() => {
            if (!completedRef.current) {
              completedRef.current = true;
              onComplete(snap.stats);
            }
          }}
          className="px-4 py-1.5 rounded-md bg-[#fde68a] hover:bg-[#fef3c7] text-[#161e29] font-display text-xs sm:text-sm font-extrabold border border-[#0c120f] shadow-[0_2px_0_#0c120f] flex items-center gap-1.5 cursor-pointer transition-[background-color,transform] duration-150 ease-out active:translate-y-px"
        >
          <FastForward className="w-3.5 h-3.5" />
          {snap.progress >= 1
            ? half === 1
              ? tr(language, 'Go to Halftime ▶', 'Ir al descanso ▶', 'ハーフタイムへ ▶')
              : tr(language, 'View Full-Time ▶', 'Ver final ▶', '試合終了へ ▶')
            : half === 1
              ? tr(language, 'Skip to Halftime ▶', 'Saltar al descanso ▶', 'ハーフタイムへ ▶')
              : tr(language, 'Skip to Full-Time ▶', 'Saltar al final ▶', '試合終了へ ▶')}
        </button>
      </div>
    </div>
  );
}

