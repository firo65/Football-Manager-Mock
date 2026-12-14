import { normalizePosition } from '../../simulationEngine';
import type { FormationType, Player, TacticalStyle } from '../../types';

export type EventKind =
  | 'home_goal'
  | 'opp_goal'
  | 'save'
  | 'midfield'
  | 'whistle'
  | 'info';

export interface ScheduledLogEvent {
  id: string;
  triggerClock: number;
  displayMinute: number;
  text: string;
  kind: EventKind;
}

export interface FeedEntry {
  id: string;
  minute: number;
  text: string;
  kind: EventKind;
}

export const SPEED_OPTIONS = [1, 2, 5, 15] as const;
export type SpeedMultiplier = (typeof SPEED_OPTIONS)[number];

export const MAX_VISIBLE_MATCH_BUBBLES = 3;

export function getLatestMatchFeed<T>(feed: T[]): T[] {
  return feed.slice(-MAX_VISIBLE_MATCH_BUBBLES);
}

export interface SlotAnchor {
  role: 'GK' | 'DEF' | 'MID' | 'FWD';
  defX: number;
  midX: number;
  atkX: number;
  y: number;
}

export function parseMatchMinute(line: string, defaultMinute: number): number {
  const match = /^(\d{1,2})'/.exec(line.trim());
  return match ? Number(match[1]) : defaultMinute;
}

export function classifyLogKind(text: string): EventKind {
  if (/⚽\s*GOAL!|^\d+'\s*-\s*GOAL!/i.test(text)) return 'home_goal';
  if (/🚨\s*OPP GOAL!/i.test(text)) return 'opp_goal';
  if (/🧤|save|parried|keeper|door|blocks|fingertip/i.test(text)) return 'save';
  if (/HALFTIME WHISTLE|FULL TIME/i.test(text)) return 'whistle';
  if (/Midfield|passes|channel|final third|threads/i.test(text)) return 'midfield';
  return 'info';
}

export function isLiveMatchSystemLog(text: string): boolean {
  return /Kickoff|Second half|\[BOSS PERK ALERT\]|FRESH BOUNCE|DILEMMA EDGE|\[HALFTIME ADJUSTMENT\]|HALFTIME WHISTLE|FULL TIME|PENALTY SHOOTOUT|SHOOTOUT/i.test(
    text
  );
}

export function formatLiveScheduledShotBubble(params: {
  outcome: 'home_goal' | 'opp_goal' | 'save';
  minute: number;
  atkSide: 'home' | 'away';
  shooterName: string;
  homeGkName: string;
  oppTeamName: string;
  liveGoalsFor: number;
  liveGoalsAgainst: number;
}): string {
  const minPad = String(params.minute).padStart(2, '0');
  if (params.outcome === 'home_goal') {
    return `${minPad}' - ⚽ GOAL! ${params.shooterName} buries the finish! (${params.liveGoalsFor}-${params.liveGoalsAgainst})`;
  }
  if (params.outcome === 'opp_goal') {
    return `${minPad}' - 🚨 OPP GOAL! ${params.oppTeamName} finds the net! (${params.liveGoalsFor}-${params.liveGoalsAgainst})`;
  }
  if (params.atkSide === 'home') {
    return `${minPad}' - 🧤 ${params.shooterName}'s strike is turned away by the ${params.oppTeamName} keeper!`;
  }
  return `${minPad}' - 🧤 ${params.homeGkName} denies a close-range effort from ${params.oppTeamName}!`;
}

export function formatMatchClock(exactMinutes: number): string {
  const totalSeconds = Math.max(0, Math.round(exactMinutes * 60));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type FutsalFormationKey = '1-2-2' | '1-1-2-1' | '1-2-1-1' | '1-1-1-2';

/**
 * Normalizes a squad formation into one of the four 5-a-side tactical shape keys.
 */
export function normalizeFutsalFormation(
  formation?: FormationType | string,
  isPivotShapeFallback = false
): FutsalFormationKey {
  if (
    formation === '1-1-2-1' ||
    formation === '1-2-1-1' ||
    formation === '1-1-1-2' ||
    formation === '1-2-2'
  ) {
    return formation;
  }
  return isPivotShapeFallback ? '1-1-2-1' : '1-2-2';
}

/**
 * Returns full-pitch tactical anchors for each 5-a-side slot across 3 phases:
 * - `defX`: deep defensive block in own half
 * - `midX`: contested midfield build-up straddling the halfway line (`x = 260`)
 * - `atkX`: attacking third penetration deep inside the opponent's half
 */
export function getFormationAnchors(
  formation: FormationType | undefined,
  side: 'home' | 'away',
  tactic: TacticalStyle | string
): SlotAnchor[] {
  const tacticBias =
    tactic === 'Attacking' ? 22 : tactic === 'Counter' ? -18 : 0;

  let homeAnchors: SlotAnchor[];
  switch (formation) {
    case '1-1-2-1':
      homeAnchors = [
        { role: 'GK', defX: 36, midX: 44, atkX: 56, y: 130 },
        { role: 'DEF', defX: 92, midX: 154, atkX: 228, y: 130 },
        { role: 'MID', defX: 146, midX: 254, atkX: 344, y: 28 },
        { role: 'MID', defX: 146, midX: 254, atkX: 344, y: 232 },
        { role: 'FWD', defX: 228, midX: 364, atkX: 416, y: 130 },
      ];
      break;
    case '1-2-1-1':
      homeAnchors = [
        { role: 'GK', defX: 36, midX: 44, atkX: 54, y: 130 },
        { role: 'DEF', defX: 96, midX: 162, atkX: 236, y: 74 },
        { role: 'DEF', defX: 96, midX: 162, atkX: 236, y: 186 },
        { role: 'MID', defX: 162, midX: 266, atkX: 344, y: 130 },
        { role: 'FWD', defX: 228, midX: 362, atkX: 414, y: 130 },
      ];
      break;
    case '1-1-1-2':
      homeAnchors = [
        { role: 'GK', defX: 36, midX: 46, atkX: 58, y: 130 },
        { role: 'DEF', defX: 90, midX: 152, atkX: 226, y: 130 },
        { role: 'MID', defX: 154, midX: 262, atkX: 338, y: 130 },
        { role: 'FWD', defX: 214, midX: 346, atkX: 406, y: 58 },
        { role: 'FWD', defX: 214, midX: 346, atkX: 406, y: 202 },
      ];
      break;
    default:
      // '1-2-2'
      homeAnchors = [
        { role: 'GK', defX: 36, midX: 44, atkX: 54, y: 130 },
        { role: 'DEF', defX: 96, midX: 164, atkX: 238, y: 66 },
        { role: 'DEF', defX: 96, midX: 164, atkX: 238, y: 194 },
        { role: 'FWD', defX: 204, midX: 344, atkX: 406, y: 38 },
        { role: 'FWD', defX: 204, midX: 344, atkX: 406, y: 222 },
      ];
      break;
  }

  return homeAnchors.map((a) => {
    const bias = a.role === 'GK' ? 0 : tacticBias;
    const defX = Math.max(34, Math.min(486, a.defX + bias * 0.5));
    const midX = Math.max(38, Math.min(482, a.midX + bias));
    const atkX = Math.max(44, Math.min(406, a.atkX + bias * 0.7));
    if (side === 'home') {
      return { role: a.role, defX, midX, atkX, y: a.y };
    }
    return {
      role: a.role,
      defX: 520 - defX,
      midX: 520 - midX,
      atkX: 520 - atkX,
      y: 260 - a.y,
    };
  });
}

export function assignPlayersToAnchors(
  players: Player[],
  anchors: SlotAnchor[]
): (SlotAnchor & { player: Player })[] {
  const remaining = [...players];
  return anchors.map((anchor) => {
    let idx = remaining.findIndex(
      (p) => normalizePosition(p.assignedPosition ?? p.position) === anchor.role
    );
    if (idx === -1 && anchor.role === 'MID') {
      idx = remaining.findIndex(
        (p) => normalizePosition(p.assignedPosition ?? p.position) === 'FWD'
      );
    }
    if (idx === -1 && anchor.role !== 'GK') {
      idx = remaining.findIndex(
        (p) => normalizePosition(p.assignedPosition ?? p.position) !== 'GK'
      );
    }
    if (idx === -1) idx = 0;
    const picked = remaining.splice(idx, 1)[0] ?? players[0]!;
    return { player: picked, ...anchor };
  });
}


export function moveToward(curr: number, target: number, maxStep: number): number {
  const diff = target - curr;
  if (Math.abs(diff) <= maxStep) return target;
  return curr + Math.sign(diff) * maxStep;
}

export type CageWallHit = 'top' | 'bottom' | 'left' | 'right' | null;

export type OneTouchIntent = 'none' | 'pass' | 'shot';

export type AttackCutPattern = 'none' | 'paralela' | 'diagonal' | 'center_drag';

export type FutsalPlayType =
  | 'pivot_drop_space_rupture'
  | 'pass_cut_and_rotate_3'
  | 'box_4_0_blindside_cut'
  | 'double_pivot_scissors_layoff';

export interface ActiveFutsalPlay {
  type: FutsalPlayType;
  side: 'home' | 'away';
  elapsedSecs: number;
  durationSecs: number;
  phase: 0 | 1;
  originSideSign: -1 | 1;
  decoySlot: number;
  ruptureSlot: number;
  supportSlot: number;
}

export type DribbleIntent =
  | 'space_drive'
  | 'cut_inside'
  | 'lane_open'
  | 'take_on_1v1'
  | 'turn_back'
  | 'none';

export interface DribbleOptionResult {
  targetX: number;
  targetY: number;
  score: number;
  intent: DribbleIntent;
  speedMult: number;
  opensNewLane: boolean;
  unlocksShot: boolean;
}

export type DefenderRunLane = 'none' | 'middle' | 'flank';

export interface TouchlineTrapEscapeState {
  active: boolean;
  minPresserDist: number;
  nearestPresserCanon: { x: number; y: number } | null;
  ballSideSlot: number | null;
  bounceSlot: number | null;
  weakStretchSlot: number | null;
}

export type OffBallIntent = 'safety' | 'rupture' | 'width';
