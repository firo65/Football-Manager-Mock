import type { TacticalStyle } from '../../types';
import {
  type CageWallHit,
  type OneTouchIntent,
  type ScheduledLogEvent,
} from './pitchTypes';
import { getSlotTraitTier, type PitchSlotProfile } from './pitchPersonality';

export type { CageWallHit, OneTouchIntent };

export function computeTargetSpellPasses(
  atkTactic: TacticalStyle | string,
  defTactic: TacticalStyle | string,
  isCounterBreak: boolean,
  seedVal: number,
  midDiff = 0
): number {
  const skillBonus = Math.max(-2, Math.min(4, Math.round(midDiff / 7)));
  if (isCounterBreak && atkTactic === 'Counter') {
    return 2 + (seedVal % 2); // 2-3 fast vertical passes on a counter break
  }
  if (atkTactic === 'Counter') {
    return Math.max(2, 3 + (seedVal % 2) + Math.round(skillBonus * 0.5));
  }
  if (defTactic === 'Counter') {
    if (atkTactic === 'Attacking') {
      return Math.max(4, 5 + (seedVal % 3) + skillBonus);
    }
    return Math.max(5, 6 + (seedVal % 4) + skillBonus);
  }
  if (atkTactic === 'Attacking') {
    return Math.max(4, 7 + (seedVal % 4) + skillBonus);
  }
  return Math.max(4, 6 + (seedVal % 4) + skillBonus);
}

export function isPassLaneBlocked(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opponents: { x: number; y: number }[],
  clearanceRadius = 16
): boolean {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1) return false;
  for (let i = 0; i < opponents.length; i++) {
    const opp = opponents[i]!;
    // Project opponent center onto pass segment (ignore endpoints where passer/receiver stand)
    const t = ((opp.x - x1) * dx + (opp.y - y1) * dy) / lenSq;
    if (t < 0.12 || t > 0.92) continue;
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    if (Math.hypot(opp.x - projX, opp.y - projY) < clearanceRadius) {
      return true;
    }
  }
  return false;
}

/**
 * Returns the minimum perpendicular distance (px) from any projected opposing player
 * to the pass segment, ignoring endpoints around passer/receiver.
 */
export function computePassLaneMargin(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opponents: { x: number; y: number }[]
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1) return 120;
  let minDist = 120;
  for (let i = 0; i < opponents.length; i++) {
    const opp = opponents[i]!;
    const t = ((opp.x - x1) * dx + (opp.y - y1) * dy) / lenSq;
    if (t < 0.12 || t > 0.92) continue;
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    const d = Math.hypot(opp.x - projX, opp.y - projY);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

/**
 * Computes distance-scaled pass flight time (seconds) so short/medium passes travel
 * crisply (~395-455 px/s) instead of loitering for defenders to intercept.
 */
export function computePassFlightDuration(
  from: { x: number; y: number },
  to: { x: number; y: number },
  passSpeedMult = 1,
  kind: 'normal' | 'quick' | 'gk' = 'normal'
): number {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const baseSpeed = kind === 'quick' ? 455 : kind === 'gk' ? 365 : 395;
  const raw = (dist / baseSpeed) * passSpeedMult;
  const minDur = kind === 'gk' ? 0.24 : kind === 'quick' ? 0.18 : 0.2;
  const maxDur = kind === 'gk' ? 0.5 : kind === 'quick' ? 0.42 : 0.48;
  return Math.max(minDur, Math.min(maxDur, raw));
}

/**
 * Simulates 7 in-flight checkpoints against predicted defender and receiver trajectories
 * so carriers do not pass into closing defenders or tightly contested receptions.
 */
export function evaluatePassFlightSafety(params: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  receiverVel?: { vx: number; vy: number };
  isSpacePass?: boolean;
  oppPositions: { x: number; y: number }[];
  oppVelocities?: { vx: number; vy: number }[];
  flightDurationSecs: number;
  interceptRadius?: number;
  excludeOppGk?: boolean;
}): {
  safe: boolean;
  minDynamicMargin: number;
  minStaticMargin: number;
  receiverMarkerDistAtArrival: number;
} {
  const {
    from,
    to,
    receiverVel,
    isSpacePass = false,
    oppPositions,
    oppVelocities,
    flightDurationSecs,
    interceptRadius = 12.5,
    excludeOppGk = false,
  } = params;

  const startOppIdx = excludeOppGk ? 1 : 0;
  const staticOpps = excludeOppGk ? oppPositions.slice(1) : oppPositions;
  const minStaticMargin = computePassLaneMargin(
    from.x,
    from.y,
    to.x,
    to.y,
    staticOpps
  );

  const ticksTotal = flightDurationSecs / 0.05;
  let safe = true;
  let minDynamicMargin = 120;

  for (let step = 0; step < 7; step++) {
    const t = 0.14 + (step / 6) * 0.78;
    const endX =
      isSpacePass || !receiverVel
        ? to.x
        : to.x + receiverVel.vx * (t * ticksTotal * 0.72);
    const endY =
      isSpacePass || !receiverVel
        ? to.y
        : to.y + receiverVel.vy * (t * ticksTotal * 0.72);
    const bx = from.x + (endX - from.x) * t;
    const by = from.y + (endY - from.y) * t;
    const reactionBuffer = Math.min(7.5, t * flightDurationSecs * 14);

    for (let k = startOppIdx; k < oppPositions.length; k++) {
      const opp = oppPositions[k]!;
      const ov = oppVelocities?.[k];
      const ox = opp.x + (ov ? ov.vx * (t * ticksTotal * 0.85) : 0);
      const oy = opp.y + (ov ? ov.vy * (t * ticksTotal * 0.85) : 0);
      const d = Math.hypot(bx - ox, by - oy);
      const dynMargin = d - reactionBuffer;
      if (dynMargin < minDynamicMargin) {
        minDynamicMargin = dynMargin;
      }
      if (d < interceptRadius + 1.5 + reactionBuffer) {
        safe = false;
      }
    }
  }

  const arrX =
    isSpacePass || !receiverVel
      ? to.x
      : to.x + receiverVel.vx * (ticksTotal * 0.72);
  const arrY =
    isSpacePass || !receiverVel
      ? to.y
      : to.y + receiverVel.vy * (ticksTotal * 0.72);
  let receiverMarkerDistAtArrival = Infinity;
  for (let k = 1; k < oppPositions.length; k++) {
    const opp = oppPositions[k]!;
    const ov = oppVelocities?.[k];
    const ox = opp.x + (ov ? ov.vx * (ticksTotal * 0.85) : 0);
    const oy = opp.y + (ov ? ov.vy * (ticksTotal * 0.85) : 0);
    const d = Math.hypot(arrX - ox, arrY - oy);
    if (d < receiverMarkerDistAtArrival) {
      receiverMarkerDistAtArrival = d;
    }
  }
  if (receiverMarkerDistAtArrival < (isSpacePass ? 20 : 18)) {
    safe = false;
  }

  return {
    safe,
    minDynamicMargin,
    minStaticMargin,
    receiverMarkerDistAtArrival,
  };
}

/**
 * Keeps the dribbled ball pushed cleanly in front of the carrier along their travel vector,
 * using velocity feed-forward and a front-hemisphere guard so it never drags behind.
 */
export function computeCarrierBallPosition(params: {
  side: 'home' | 'away';
  carrierPos: { x: number; y: number };
  carrierVel: { vx: number; vy: number };
  prevBallPos: { x: number; y: number };
  prevFace: { x: number; y: number };
  stepPhase: number;
  simDt: number;
}): { x: number; y: number; faceX: number; faceY: number } {
  const {
    side,
    carrierPos,
    carrierVel,
    prevBallPos,
    prevFace,
    stepPhase,
    simDt,
  } = params;
  const defaultDirX = side === 'home' ? 1 : -1;
  const cSpeed = Math.hypot(carrierVel.vx, carrierVel.vy);
  let wantFaceX = defaultDirX;
  let wantFaceY = 0;
  if (cSpeed > 0.25) {
    wantFaceX = carrierVel.vx / cSpeed;
    wantFaceY = carrierVel.vy / cSpeed;
  }
  const faceBlend = Math.min(0.85, 0.38 + 0.25 * (simDt / 0.05));
  let faceX = prevFace.x + (wantFaceX - prevFace.x) * faceBlend;
  let faceY = prevFace.y + (wantFaceY - prevFace.y) * faceBlend;
  const fLen = Math.hypot(faceX, faceY) || 1;
  faceX /= fLen;
  faceY /= fLen;

  const dribbleTap = Math.sin(stepPhase * 2.2) * 1.4;
  const leadDist = 11.2 + Math.min(2.6, cSpeed * 0.85) + dribbleTap;
  const targetX = carrierPos.x + faceX * leadDist + carrierVel.vx * 0.65;
  const targetY = carrierPos.y + faceY * leadDist + carrierVel.vy * 0.65;
  const ballEase = Math.min(0.92, 0.62 + 0.2 * (simDt / 0.05));
  let nx = prevBallPos.x + (targetX - prevBallPos.x) * ballEase;
  let ny = prevBallPos.y + (targetY - prevBallPos.y) * ballEase;

  const relX = nx - carrierPos.x;
  const relY = ny - carrierPos.y;
  const fwdProj = relX * faceX + relY * faceY;
  if (Math.hypot(relX, relY) < 26 && fwdProj < 9.0) {
    const nudge = 9.0 - fwdProj;
    nx += faceX * nudge;
    ny += faceY * nudge;
  }
  nx = Math.max(CAGE_BOUNDS.minX, Math.min(CAGE_BOUNDS.maxX, nx));
  ny = Math.max(CAGE_BOUNDS.minY, Math.min(CAGE_BOUNDS.maxY, ny));
  return { x: nx, y: ny, faceX, faceY };
}

export const CAGE_BOUNDS = {
  minX: 23,
  maxX: 497,
  minY: 19,
  maxY: 241,
  goalMinY: 102,
  goalMaxY: 158,
} as const;

export const PLAYER_COURT_BOUNDS = {
  minX: 28,
  maxX: 492,
  minY: 22,
  maxY: 238,
} as const;


/**
 * Advances a free-traveling ball with exponential turf friction and full 4-wall indoor
 * cage reflections (sidelines and end walls outside the goal mouth).
 */
export function stepCageBallPhysics(params: {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dt: number;
  frictionPerSec?: number;
  wallRestitution?: number;
  endWallRestitution?: number;
  allowGoalEntry?: 'none' | 'home_goal' | 'opp_goal';
}): {
  x: number;
  y: number;
  vx: number;
  vy: number;
  speed: number;
  bounced: boolean;
  wallHit: CageWallHit;
  enteredGoal: 'none' | 'home_goal' | 'opp_goal';
} {
  const {
    x,
    y,
    vx,
    vy,
    dt,
    frictionPerSec = 0.72,
    wallRestitution = 0.78,
    endWallRestitution = 0.75,
    allowGoalEntry = 'none',
  } = params;
  const { minX, maxX, minY, maxY, goalMinY, goalMaxY } = CAGE_BOUNDS;
  const stepDt = Math.max(0, dt);
  const decay = Math.exp(-frictionPerSec * stepDt);

  let nx = x + vx * stepDt;
  let ny = y + vy * stepDt;
  let nvx = vx * decay;
  let nvy = vy * decay;
  let bounced = false;
  let wallHit: CageWallHit = null;
  let enteredGoal: 'none' | 'home_goal' | 'opp_goal' = 'none';

  if (ny < minY) {
    ny = minY + (minY - ny);
    nvy = Math.abs(nvy) * wallRestitution;
    bounced = true;
    wallHit = 'top';
  } else if (ny > maxY) {
    ny = maxY - (ny - maxY);
    nvy = -Math.abs(nvy) * wallRestitution;
    bounced = true;
    wallHit = 'bottom';
  }

  if (nx < minX) {
    if (allowGoalEntry === 'opp_goal' && ny >= goalMinY && ny <= goalMaxY) {
      enteredGoal = 'opp_goal';
    } else {
      nx = minX + (minX - nx);
      nvx = Math.abs(nvx) * endWallRestitution;
      bounced = true;
      wallHit = 'left';
    }
  } else if (nx > maxX) {
    if (allowGoalEntry === 'home_goal' && ny >= goalMinY && ny <= goalMaxY) {
      enteredGoal = 'home_goal';
    } else {
      nx = maxX - (nx - maxX);
      nvx = -Math.abs(nvx) * endWallRestitution;
      bounced = true;
      wallHit = 'right';
    }
  }

  if (enteredGoal === 'none') {
    nx = Math.max(minX, Math.min(maxX, nx));
    ny = Math.max(minY, Math.min(maxY, ny));
  }

  return {
    x: nx,
    y: ny,
    vx: nvx,
    vy: nvy,
    speed: Math.hypot(nvx, nvy),
    bounced,
    wallHit,
    enteredGoal,
  };
}

/**
 * Computes initial launch velocity `(vx, vy)` so a ball launched with exponential turf friction
 * reaches `to` in `durationSecs` without any mid-flight homing.
 */
export function computeBallLaunchVelocity(
  from: { x: number; y: number },
  to: { x: number; y: number },
  durationSecs: number,
  frictionPerSec = 0.72,
  minSpeed = 115,
  maxSpeed = 480
): { vx: number; vy: number; speed: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.01) {
    return { vx: 0, vy: 0, speed: 0 };
  }
  const dur = Math.max(0.12, durationSecs);
  const denom =
    frictionPerSec > 0.001
      ? (1 - Math.exp(-frictionPerSec * dur)) / frictionPerSec
      : dur;
  const rawSpeed = dist / Math.max(0.05, denom);
  const speed = Math.max(minSpeed, Math.min(maxSpeed, rawSpeed));
  return {
    vx: (dx / dist) * speed,
    vy: (dy / dist) * speed,
    speed,
  };
}

/**
 * Resolves physical body-on-body contact when a ball carrier drives frontally into a defender,
 * preventing the carrier from bulldozing backward through a planted goal-side opponent.
 */
export function resolveCarrierFrontalCollision(params: {
  carrierSide: 'home' | 'away';
  carrierPos: { x: number; y: number };
  carrierVel: { vx: number; vy: number };
  defPos: { x: number; y: number };
  defVel: { vx: number; vy: number };
  minDist?: number;
}): { blockedFrontally: boolean; penetration: number; closingSpeed: number } {
  const {
    carrierSide,
    carrierPos,
    carrierVel,
    defPos,
    defVel,
    minDist = 22,
  } = params;
  const dx = defPos.x - carrierPos.x;
  const dy = defPos.y - carrierPos.y;
  const dist = Math.hypot(dx, dy);
  if (dist >= minDist) {
    return { blockedFrontally: false, penetration: 0, closingSpeed: 0 };
  }

  const goalDir = carrierSide === 'home' ? 1 : -1;
  const nx = dist > 0.01 ? dx / dist : goalDir;
  const ny = dist > 0.01 ? dy / dist : 0;
  const cSpeed = Math.hypot(carrierVel.vx, carrierVel.vy);
  const velAlongNormal =
    cSpeed > 0.25 ? (carrierVel.vx * nx + carrierVel.vy * ny) / cSpeed : 0;
  const isFrontal = nx * goalDir >= 0.45 || velAlongNormal >= 0.55;
  if (!isFrontal) {
    return { blockedFrontally: false, penetration: 0, closingSpeed: 0 };
  }

  const penetration = minDist - dist;
  const carrierPush = penetration;

  carrierPos.x = Math.max(
    PLAYER_COURT_BOUNDS.minX,
    Math.min(PLAYER_COURT_BOUNDS.maxX, carrierPos.x - nx * carrierPush)
  );
  carrierPos.y = Math.max(
    PLAYER_COURT_BOUNDS.minY,
    Math.min(PLAYER_COURT_BOUNDS.maxY, carrierPos.y - ny * carrierPush)
  );

  const carrierVn = carrierVel.vx * nx + carrierVel.vy * ny;
  if (carrierVn > 0) {
    carrierVel.vx -= nx * carrierVn;
    carrierVel.vy -= ny * carrierVn;
  }
  const defVn = defVel.vx * nx + defVel.vy * ny;
  if (defVn < 0) {
    defVel.vx -= nx * defVn * 0.45;
    defVel.vy -= ny * defVn * 0.45;
  }

  return {
    blockedFrontally: true,
    penetration,
    closingSpeed: Math.max(0, carrierVn),
  };
}

/**
 * Separates two frontally collided players and pops the loose ball cleanly past
 * both trap radii along an inward-safe diagonal angle, avoiding corner pinball loops.
 */
export function resolveFrontalDispossession(params: {
  carrierSide: 'home' | 'away';
  carrierPos: { x: number; y: number };
  carrierVel: { vx: number; vy: number };
  defPos: { x: number; y: number };
  defVel: { vx: number; vy: number };
  stepCounter: number;
}): {
  ballX: number;
  ballY: number;
  ballVx: number;
  ballVy: number;
  exitSign: number;
} {
  const {
    carrierSide,
    carrierPos,
    carrierVel,
    defPos,
    defVel,
    stepCounter,
  } = params;
  const goalDir = carrierSide === 'home' ? 1 : -1;
  const dx = defPos.x - carrierPos.x;
  const dy = defPos.y - carrierPos.y;
  const dist = Math.hypot(dx, dy);
  const nx = dist > 0.01 ? dx / dist : goalDir;
  const ny = dist > 0.01 ? dy / dist : 0;

  const minExitDist = 26;
  if (dist < minExitDist) {
    const gap = minExitDist - dist;
    carrierPos.x = Math.max(
      PLAYER_COURT_BOUNDS.minX,
      Math.min(PLAYER_COURT_BOUNDS.maxX, carrierPos.x - nx * gap * 0.65)
    );
    carrierPos.y = Math.max(
      PLAYER_COURT_BOUNDS.minY,
      Math.min(PLAYER_COURT_BOUNDS.maxY, carrierPos.y - ny * gap * 0.65)
    );
    defPos.x = Math.max(
      PLAYER_COURT_BOUNDS.minX,
      Math.min(PLAYER_COURT_BOUNDS.maxX, defPos.x + nx * gap * 0.35)
    );
    defPos.y = Math.max(
      PLAYER_COURT_BOUNDS.minY,
      Math.min(PLAYER_COURT_BOUNDS.maxY, defPos.y + ny * gap * 0.35)
    );
  }

  const carrierVn = carrierVel.vx * nx + carrierVel.vy * ny;
  if (carrierVn > 0) {
    carrierVel.vx -= nx * carrierVn;
    carrierVel.vy -= ny * carrierVn;
  }
  const defVn = defVel.vx * nx + defVel.vy * ny;
  if (defVn < 0) {
    defVel.vx -= nx * defVn * 0.45;
    defVel.vy -= ny * defVn * 0.45;
  }
  // Small backward recoil stops the dispossessed carrier from immediately driving back in
  carrierVel.vx -= nx * 0.8;
  carrierVel.vy -= ny * 0.8;

  const midX = (carrierPos.x + defPos.x) * 0.5;
  const midY = (carrierPos.y + defPos.y) * 0.5;
  const rawSign = stepCounter % 2 === 0 ? 1 : -1;
  const exitSign =
    midY < 56
      ? 1
      : midY > 204
      ? -1
      : carrierSide === 'home'
      ? rawSign
      : -rawSign;

  const dirX = -goalDir * 0.45;
  const dirY = exitSign * 0.893;
  const ballX = Math.max(
    CAGE_BOUNDS.minX + 6,
    Math.min(CAGE_BOUNDS.maxX - 6, midX + dirX * 10)
  );
  const ballY = Math.max(
    CAGE_BOUNDS.minY + 6,
    Math.min(CAGE_BOUNDS.maxY - 6, midY + exitSign * 22)
  );
  const popSpd = 175 + (stepCounter % 35);

  return {
    ballX,
    ballY,
    ballVx: dirX * popSpd,
    ballVy: dirY * popSpd,
    exitSign,
  };
}

/**
 * Computes an immediate lateral/retreat escape dribble target away from a frontal
 * defender and nearby cage walls, keeping Home and Away 180-degree symmetric.
 */
export function computeFrontalEscapeTarget(params: {
  carrierSide: 'home' | 'away';
  carrierPos: { x: number; y: number };
  defPos: { x: number; y: number };
  stepCounter: number;
}): { x: number; y: number } {
  const { carrierSide, carrierPos, defPos, stepCounter } = params;
  const toCanonX = (x: number) => (carrierSide === 'home' ? x : 520 - x);
  const toCanonY = (y: number) => (carrierSide === 'home' ? y : 260 - y);
  const c = { x: toCanonX(carrierPos.x), y: toCanonY(carrierPos.y) };
  const d = { x: toCanonX(defPos.x), y: toCanonY(defPos.y) };

  const latSign =
    c.y < 60
      ? 1
      : c.y > 200
      ? -1
      : Math.abs(c.y - d.y) >= 3
      ? c.y >= d.y
        ? 1
        : -1
      : stepCounter % 2 === 0
      ? 1
      : -1;

  const tx = Math.max(
    PLAYER_COURT_BOUNDS.minX + 10,
    Math.min(PLAYER_COURT_BOUNDS.maxX - 10, c.x - (c.x < 72 ? 6 : 28))
  );
  const ty = Math.max(
    PLAYER_COURT_BOUNDS.minY + 10,
    Math.min(PLAYER_COURT_BOUNDS.maxY - 10, c.y + latSign * 38)
  );

  return {
    x: carrierSide === 'home' ? tx : 520 - tx,
    y: carrierSide === 'home' ? ty : 260 - ty,
  };
}

/**
 * Selects the closest eligible teammate to chase a loose ball, restricting GK
 * sweeps to inside the penalty area and falling back to outfielders if all eligible
 * candidates are on post-contact pickup grace.
 */
export function selectLooseBallChaserSlot(params: {
  side: 'home' | 'away';
  ballPos: { x: number; y: number };
  looseTarget: { x: number; y: number };
  ownPositions: { x: number; y: number }[];
  looseGraceSide: 'home' | 'away';
  looseGraceSlot: number;
  looseGraceSecs: number;
  slotProfiles?: PitchSlotProfile[];
}): number | null {
  const {
    side,
    ballPos,
    looseTarget,
    ownPositions,
    looseGraceSide,
    looseGraceSlot,
    looseGraceSecs,
    slotProfiles,
  } = params;
  const canonBallX = side === 'home' ? ballPos.x : 520 - ballPos.x;
  const gkSweeperTier = getSlotTraitTier(slotProfiles?.[0], 'sweeper_keeper');
  const allowGk =
    canonBallX <= 92 + gkSweeperTier * 22 &&
    Math.abs(ballPos.y - 130) <= 58 + gkSweeperTier * 10;

  const effectiveChaseDist = (k: number, rawDist: number) => {
    const prof = slotProfiles?.[k];
    if (!prof) return rawDist;
    const turboTier = getSlotTraitTier(prof, 'turbo_engine');
    const sweeperBoost = k === 0 ? 1 + gkSweeperTier * 0.08 : 1;
    const speedFactor =
      (0.92 + ((prof.pace * 0.65 + prof.physical * 0.35) / 100) * 0.22) *
      (1 + turboTier * 0.08) *
      sweeperBoost;
    return rawDist / speedFactor;
  };

  let bestSlot: number | null = null;
  let bestDist = Infinity;
  for (let k = allowGk ? 0 : 1; k <= 4; k++) {
    if (
      looseGraceSecs > 0 &&
      looseGraceSide === side &&
      looseGraceSlot === k
    ) {
      continue;
    }
    const p = ownPositions[k];
    if (!p) continue;
    const d = effectiveChaseDist(
      k,
      Math.hypot(p.x - looseTarget.x, p.y - looseTarget.y)
    );
    if (d < bestDist) {
      bestDist = d;
      bestSlot = k;
    }
  }

  if (bestSlot === null) {
    for (let k = 1; k <= 4; k++) {
      const p = ownPositions[k];
      if (!p) continue;
      const d = effectiveChaseDist(
        k,
        Math.hypot(p.x - looseTarget.x, p.y - looseTarget.y)
      );
      if (d < bestDist) {
        bestDist = d;
        bestSlot = k;
      }
    }
  }

  return bestSlot;
}

/**
 * Classifies whether a ball carrier has entered realistic futsal shooting territory
 * rather than launching routine shots from midfield.
 */
export function evaluateShotZone(params: {
  side: 'home' | 'away';
  carrierPos: { x: number; y: number };
  isThroughOnGoal: boolean;
  hasClearShotLane: boolean;
  hasTightGoalSideMarker: boolean;
  minGoalSideDefDist: number;
  carrierShooting?: number;
  roll?: number;
  finisherTier?: 0 | 1 | 2;
  shotAggression?: number;
}): {
  inShootingRange: boolean;
  inDeepBox: boolean;
  inSchedShotRange: boolean;
  isRareLongShot: boolean;
  isWideTightAngle: boolean;
} {
  const {
    side,
    carrierPos,
    isThroughOnGoal,
    hasClearShotLane,
    hasTightGoalSideMarker,
    minGoalSideDefDist,
    carrierShooting = 50,
    roll = 99,
    finisherTier = 0,
    shotAggression = 0,
  } = params;
  const canonX = side === 'home' ? carrierPos.x : 520 - carrierPos.x;
  const canonY = side === 'home' ? carrierPos.y : 260 - carrierPos.y;
  const absY = Math.abs(canonY - 130);

  const inTightGoalLineAngle = canonX >= 428 && absY <= 84;
  const inDeepBox =
    (canonX >= 394 && absY <= 62) || (canonX >= 434 && absY <= 78);
  const inSchedShotRange =
    (canonX >= 374 && absY <= 64) ||
    inTightGoalLineAngle ||
    (isThroughOnGoal && canonX >= 358 && absY <= 52);
  const isEarlyFinisherSnap =
    finisherTier >= 1 &&
    canonX >= 338 &&
    absY <= 52 &&
    hasClearShotLane &&
    !hasTightGoalSideMarker &&
    minGoalSideDefDist >= 32 &&
    roll < (finisherTier === 2 ? 48 : 28);
  const isRareLongShot =
    (canonX >= 328 &&
      absY <= 48 &&
      hasClearShotLane &&
      !hasTightGoalSideMarker &&
      minGoalSideDefDist >= 42 &&
      carrierShooting >= 72 &&
      roll < 12) ||
    isEarlyFinisherSnap;
  const aggressionRangeShift = Math.max(-4, Math.min(10, shotAggression * 0.8));
  const inShootingRange =
    (canonX >= 368 - finisherTier * 10 - aggressionRangeShift &&
      absY <= 60 + finisherTier * 4) ||
    ((isThroughOnGoal ||
      (hasClearShotLane &&
        !hasTightGoalSideMarker &&
        minGoalSideDefDist >= 38)) &&
      canonX >= 348 &&
      absY <= 52) ||
    inTightGoalLineAngle ||
    isRareLongShot;
  const isWideTightAngle = absY > 44 && canonX < 442;

  return {
    inShootingRange,
    inDeepBox,
    inSchedShotRange,
    isRareLongShot,
    isWideTightAngle,
  };
}

export function pickKickoffReceiverSlot(
  profiles: PitchSlotProfile[],
  kickerSlot = 4
): number {
  const kickerPers = profiles[kickerSlot]?.personality;
  const rivalId =
    kickerPers && kickerPers.rivalPassPenalty > 0
      ? kickerPers.rivalPlayerId
      : undefined;
  const preferredOrder = [2, 3, 1];
  for (const slot of preferredOrder) {
    if (slot === kickerSlot) continue;
    const prof = profiles[slot];
    if (!prof) continue;
    if (rivalId && prof.playerId === rivalId) continue;
    return slot;
  }
  return 2;
}

/**
 * Inside the attacking zone, identifies a safe square or far-post extra pass to an open
 * teammate with a better finishing angle instead of blasting from a wide/tight angle.
 */
export function findBoxExtraPassSlot(params: {
  side: 'home' | 'away';
  carrierSlot: number;
  carrierPos: { x: number; y: number };
  ownPositions: { x: number; y: number }[];
  ownVelocities?: { vx: number; vy: number }[];
  oppPositions: { x: number; y: number }[];
  oppVelocities?: { vx: number; vy: number }[];
  passSpeedMult?: number;
  interceptRadius?: number;
  rivalSlot?: number;
  rivalPassPenalty?: number;
}): {
  slot: number;
  targetX: number;
  targetY: number;
  isOpenNetTapIn: boolean;
} | null {
  const {
    side,
    carrierSlot,
    carrierPos,
    ownPositions,
    ownVelocities,
    oppPositions,
    oppVelocities,
    passSpeedMult = 1,
    interceptRadius = 12.2,
    rivalSlot = -1,
    rivalPassPenalty = 0,
  } = params;
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonCarrier = toCanon(carrierPos);
  const canonOppOutfielders = oppPositions.slice(1).map(toCanon);
  const canonOppGk = oppPositions[0] ? toCanon(oppPositions[0]) : null;

  let bestSlot: number | null = null;
  let bestScore = -Infinity;
  let bestOpenNet = false;

  for (let slot = 1; slot <= 4; slot++) {
    if (slot === carrierSlot) continue;
    const isRival =
      rivalSlot > 0 && slot === rivalSlot && rivalPassPenalty > 0;
    if (isRival && rivalPassPenalty >= 60) continue;
    const rawTm = ownPositions[slot];
    if (!rawTm) continue;
    const canonTm = toCanon(rawTm);
    if (canonTm.x < 362 || Math.abs(canonTm.y - 130) > 68) continue;

    const safe = evaluatePassFlightSafety({
      from: carrierPos,
      to: rawTm,
      receiverVel: ownVelocities?.[slot],
      oppPositions,
      oppVelocities,
      flightDurationSecs: computePassFlightDuration(
        carrierPos,
        rawTm,
        passSpeedMult,
        'quick'
      ),
      interceptRadius,
    }).safe;
    if (!safe) continue;

    if (
      isPassLaneBlocked(
        canonTm.x,
        canonTm.y,
        502,
        130,
        canonOppOutfielders,
        14
      )
    ) {
      continue;
    }

    let minOppDist = Infinity;
    for (let k = 0; k < canonOppOutfielders.length; k++) {
      const opp = canonOppOutfielders[k]!;
      const d = Math.hypot(canonTm.x - opp.x, canonTm.y - opp.y);
      if (d < minOppDist) minOppDist = d;
    }
    if (minOppDist < 22) continue;

    const isCarrierWide = Math.abs(canonCarrier.y - 130) > 38;
    const isMoreCentral =
      isCarrierWide &&
      Math.abs(canonTm.y - 130) + 12 < Math.abs(canonCarrier.y - 130);
    const isFurtherForward = canonTm.x >= canonCarrier.x + 16;
    const isFarPostTapIn =
      (canonCarrier.y - 130) * (canonTm.y - 130) < 0 && canonTm.x >= 378;
    if (!isMoreCentral && !isFurtherForward && !isFarPostTapIn) continue;

    // 2vGK open-net tap-in check (canonical 180-deg symmetric):
    // GK is guarding the carrier's angle/post while the teammate is free in front of an unguarded net
    const isGkGuardingCarrierOrOffPost =
      canonOppGk !== null &&
      canonOppGk.x >= 455 &&
      (Math.abs(canonOppGk.y - canonCarrier.y) <= 28 ||
        Math.abs(canonOppGk.y - canonTm.y) >= 26);
    const isOpenNetTapIn =
      isGkGuardingCarrierOrOffPost &&
      canonTm.x >= 385 &&
      Math.abs(canonTm.y - 130) <= 50 &&
      minOppDist >= 26;

    const score =
      (canonTm.x - 350) * 1.4 -
      Math.abs(canonTm.y - 130) * 0.9 +
      Math.min(minOppDist, 60) * 0.7 +
      (isFarPostTapIn ? 18 : 0) +
      (isOpenNetTapIn ? 24 : 0) -
      (isRival ? rivalPassPenalty : 0);
    if (isRival && score < 0) continue;
    if (score > bestScore) {
      bestScore = score;
      bestSlot = slot;
      bestOpenNet = isOpenNetTapIn;
    }
  }

  if (bestSlot === null) return null;
  const chosen = ownPositions[bestSlot]!;
  return {
    slot: bestSlot,
    targetX: chosen.x,
    targetY: chosen.y,
    isOpenNetTapIn: bestOpenNet,
  };
}

/**
 * Lets an organic Branch 3 box chance claim an upcoming scheduled goal/save on that side
 * so goals come from genuine possession sequences rather than clock overrides.
 */
export function resolveAutonomousShotEvent(params: {
  side: 'home' | 'away';
  upcomingEvent: ScheduledLogEvent | undefined;
  getWantSide: (ev: ScheduledLogEvent) => 'home' | 'away';
  inShootingRange: boolean;
  inDeepBox: boolean;
  isThroughOnGoal: boolean;
  isPivotLayoffFinish: boolean;
}): ScheduledLogEvent | null {
  const {
    side,
    upcomingEvent,
    getWantSide,
    inShootingRange,
    inDeepBox,
    isThroughOnGoal,
    isPivotLayoffFinish,
  } = params;
  if (
    upcomingEvent &&
    getWantSide(upcomingEvent) === side &&
    (inDeepBox || isThroughOnGoal || isPivotLayoffFinish || inShootingRange)
  ) {
    return upcomingEvent;
  }
  return null;
}

/**
 * Applies deterministic, stat-scaled pass inaccuracy and slight flight drag on long or pressed
 * passes while keeping short unpressured distribution crisp and 180-degree symmetric.
 */
export function applyPassExecutionVariance(params: {
  side: 'home' | 'away';
  from: { x: number; y: number };
  to: { x: number; y: number };
  carrierPassing: number;
  defDefense: number;
  minMarkerDist: number;
  seed: number;
  isGkPass?: boolean;
  isOneTouch?: boolean;
}): { toX: number; toY: number; durationMult: number; underhit: boolean } {
  const {
    side,
    from,
    to,
    carrierPassing,
    defDefense,
    minMarkerDist,
    seed,
    isGkPass = false,
    isOneTouch = false,
  } = params;
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const cFrom = toCanon(from);
  const cTo = toCanon(to);
  const dx = cTo.x - cFrom.x;
  const dy = cTo.y - cFrom.y;
  const dist = Math.hypot(dx, dy);
  if (isGkPass || dist < 1 || (!isOneTouch && dist <= 75 && minMarkerDist >= 46)) {
    return { toX: to.x, toY: to.y, durationMult: 1, underhit: false };
  }

  const roll =
    (Math.imul((seed ^ 0x9e3779b9) >>> 0, 0x85ebca6b) >>> 0) % 100;
  const pressureFactor =
    minMarkerDist < 32 ? 1.0 : minMarkerDist < 46 ? 0.55 : 0.15;
  const distFactor = Math.max(0, Math.min(1, (dist - 75) / 140));
  const skillScale = Math.max(
    0.25,
    Math.min(1.65, 1.0 + (defDefense - carrierPassing) * 0.018)
  );
  const baseErrChance =
    14 * skillScale * (0.35 + 0.65 * pressureFactor + 0.55 * distFactor);
  const oneTouchPenalty = isOneTouch ? 16 * skillScale : 0;
  const errChance = Math.min(62, Math.round(baseErrChance + oneTouchPenalty));

  if (roll < errChance) {
    const perpX = -dy / dist;
    const perpY = dx / dist;
    const sign = ((seed >>> 3) & 1) === 0 ? 1 : -1;
    const mag = isOneTouch
      ? 10 + (Math.abs(seed) % 9)
      : 7 + (Math.abs(seed) % 7);
    const cx = Math.max(48, Math.min(472, cTo.x + perpX * sign * mag));
    const cy = Math.max(26, Math.min(234, cTo.y + perpY * sign * mag));
    const durationMult = isOneTouch
      ? 0.96 + (Math.abs(seed) % 5) * 0.04
      : 1.18 + (Math.abs(seed) % 5) * 0.04;
    return {
      toX: side === 'home' ? cx : 520 - cx,
      toY: side === 'home' ? cy : 260 - cy,
      durationMult,
      underhit: !isOneTouch,
    };
  }

  return { toX: to.x, toY: to.y, durationMult: 1, underhit: false };
}


/**
 * Evaluates whether a pass receiver executes an immediate zero-delay one-touch shot or
 * one-touch pass on arrival (fast tempo beating closing defenders, at the cost of accuracy).
 */
export function evaluateOneTouchWindow(params: {
  side: 'home' | 'away';
  receiverSlot: number;
  receiverPos: { x: number; y: number };
  oppPositions: { x: number; y: number }[];
  oneTwoActiveForReceiver: boolean;
  pivotLayoffPending: boolean;
  isTrapEscape: boolean;
  isPivotBackToGoal: boolean;
  counterBreakSecs: number;
  receiverPassing?: number;
  receiverShooting?: number;
  playmakerTier?: 0 | 1 | 2;
  finisherTier?: 0 | 1 | 2;
  shotAggression?: number;
  pressComposureDelta?: number;
  roll: number;
}): OneTouchIntent {
  const {
    side,
    receiverSlot,
    receiverPos,
    oppPositions,
    oneTwoActiveForReceiver,
    pivotLayoffPending,
    isTrapEscape,
    isPivotBackToGoal,
    counterBreakSecs,
    receiverPassing = 50,
    receiverShooting = 50,
    playmakerTier = 0,
    finisherTier = 0,
    shotAggression = 0,
    pressComposureDelta = 0,
    roll,
  } = params;
  if (receiverSlot <= 0) return 'none';

  const canonX = side === 'home' ? receiverPos.x : 520 - receiverPos.x;
  const canonY = side === 'home' ? receiverPos.y : 260 - receiverPos.y;
  const absY = Math.abs(canonY - 130);

  let minOppDist = Infinity;
  for (let i = 1; i < oppPositions.length; i++) {
    const opp = oppPositions[i]!;
    const d = Math.hypot(receiverPos.x - opp.x, receiverPos.y - opp.y);
    if (d < minOppDist) minOppDist = d;
  }

  // 1. One-touch shot window (box layoff / square tap-in, prime central box look, or pressured open look)
  const inPrimeCentralBox = canonX >= 384 && absY <= 46;
  let hasPrimeCentralShotLook = false;
  if (canonX >= 358 && absY <= 58) {
    const goalCheck = isCarrierThroughOnGoal({
      side,
      carrierPos: receiverPos,
      oppPositions,
    });
    if (
      goalCheck.hasClearShotLane &&
      (!goalCheck.hasTightGoalSideMarker ||
        inPrimeCentralBox ||
        goalCheck.minGoalSideDefDist > 26)
    ) {
      hasPrimeCentralShotLook =
        inPrimeCentralBox && !goalCheck.hasTightGoalSideMarker;
      const baseShotChance = pivotLayoffPending
        ? 76
        : inPrimeCentralBox
        ? 66
        : minOppDist <= 42 || counterBreakSecs > 0
        ? 48
        : 30;
      const shotChance = Math.max(
        18,
        Math.min(
          92,
          Math.round(
            baseShotChance +
              finisherTier * 10 +
              (receiverShooting - 45) * 0.35 +
              shotAggression * 1.2
          )
        )
      );
      if (roll < shotChance) {
        return 'shot';
      }
    }
  }

  // Never reflexively one-touch pass away from a clean central look in front of goal;
  // if the receiver chooses not to shoot first-time, let her take a quick touch to finish.
  if (hasPrimeCentralShotLook) {
    return 'none';
  }

  // 2. One-touch pass window (1-2 wall pass, back-to-goal pivot layoff, trap escape, or tight press)
  if (pressComposureDelta < -0.025) {
    return 'none';
  }
  const hasComboTrigger =
    oneTwoActiveForReceiver || isPivotBackToGoal || isTrapEscape;
  const hasTempoTrigger = minOppDist <= 34 || counterBreakSecs > 0;
  if (hasComboTrigger || hasTempoTrigger) {
    const basePassChance = hasComboTrigger ? 52 : 28;
    const passChance = Math.max(
      10,
      Math.min(
        82,
        Math.round(
          basePassChance +
            playmakerTier * 14 +
            (receiverPassing - 45) * 0.45 +
            pressComposureDelta * 180
        )
      )
    );
    if (roll < passChance) {
      return 'pass';
    }
  }

  return 'none';
}

export function steerWithInertia(
  currX: number,
  currY: number,
  vel: { vx: number; vy: number },
  targetX: number,
  targetY: number,
  maxStep: number,
  accelAlpha: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number
): { x: number; y: number } {
  const dx = targetX - currX;
  const dy = targetY - currY;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.75) {
    vel.vx = 0;
    vel.vy = 0;
    return {
      x: Math.max(minX, Math.min(maxX, targetX)),
      y: Math.max(minY, Math.min(maxY, targetY)),
    };
  }

  const arriveRadius = Math.max(18, maxStep * 1.5);
  const desiredSpeed = Math.min(
    dist,
    dist < arriveRadius ? maxStep * (dist / arriveRadius) : maxStep
  );
  const desiredVx = (dx / dist) * desiredSpeed;
  const desiredVy = (dy / dist) * desiredSpeed;

  const baseAlpha = Math.max(0.15, Math.min(0.85, accelAlpha));
  const alpha = dist < arriveRadius ? Math.max(baseAlpha, 0.72) : baseAlpha;
  vel.vx = vel.vx * (1 - alpha) + desiredVx * alpha;
  vel.vy = vel.vy * (1 - alpha) + desiredVy * alpha;

  const stepDist = Math.hypot(vel.vx, vel.vy);
  if (stepDist > dist && stepDist > 0.001) {
    const scale = dist / stepDist;
    vel.vx *= scale;
    vel.vy *= scale;
  }

  const nextX = Math.max(minX, Math.min(maxX, currX + vel.vx));
  const nextY = Math.max(minY, Math.min(maxY, currY + vel.vy));
  return { x: nextX, y: nextY };
}

/**
 * Evaluates whether the ball carrier has an unobstructed breakaway / 1v1 lane to goal
 * (ignoring beaten defenders or weak-side markers far outside the carrier-to-goal cone).
 */
export function isCarrierThroughOnGoal(params: {
  side: 'home' | 'away';
  carrierPos: { x: number; y: number };
  oppPositions: { x: number; y: number }[];
}): {
  isThrough: boolean;
  hasClearShotLane: boolean;
  hasTightGoalSideMarker: boolean;
  minGoalSideDefDist: number;
} {
  const { side, carrierPos, oppPositions } = params;
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonCarrier = toCanon(carrierPos);
  const canonOppOutfielders = oppPositions.slice(1).map(toCanon);

  const hasClearShotLane = !isPassLaneBlocked(
    canonCarrier.x,
    canonCarrier.y,
    484,
    130,
    canonOppOutfielders,
    16
  );

  let hasTightGoalSideMarker = false;
  let blockerInCone = false;
  let minGoalSideDefDist = Infinity;
  const dxGoal = Math.max(1, 484 - canonCarrier.x);
  const dyGoal = 130 - canonCarrier.y;
  const carrierDistToGoal = Math.hypot(dxGoal, dyGoal);
  const minZoneY = Math.min(canonCarrier.y, 130) - 28;
  const maxZoneY = Math.max(canonCarrier.y, 130) + 28;

  for (let i = 0; i < canonOppOutfielders.length; i++) {
    const opp = canonOppOutfielders[i]!;
    const dxOpp = opp.x - canonCarrier.x;
    const dyOpp = opp.y - canonCarrier.y;
    const dist = Math.hypot(dxOpp, dyOpp);
    const oppDistToGoal = Math.hypot(484 - opp.x, 130 - opp.y);
    const dotToGoal =
      (dxOpp * dxGoal + dyOpp * dyGoal) / Math.max(1, carrierDistToGoal);
    const perpToGoal =
      Math.abs(dxOpp * dyGoal - dyOpp * dxGoal) /
      Math.max(1, carrierDistToGoal);
    // Only count a defender as goal-side shot pressure if she is ahead in the
    // goal-facing direction or tight to the carrier->goal line (not purely off to the side).
    const isGoalSide =
      opp.x >= canonCarrier.x - 2 && (dotToGoal >= 6 || perpToGoal <= 16);
    if (isGoalSide) {
      if (dist < minGoalSideDefDist) {
        minGoalSideDefDist = dist;
      }
      if (dist <= 32) {
        hasTightGoalSideMarker = true;
      }
    }
    if (opp.x >= canonCarrier.x + 8 && opp.x <= 486) {
      const t = Math.max(0, Math.min(1, (opp.x - canonCarrier.x) / dxGoal));
      const laneY = canonCarrier.y + dyGoal * t;
      const coneHalfWidth = 26 + t * 24;
      const inInterceptZone =
        opp.x >= canonCarrier.x + 18 &&
        oppDistToGoal <= carrierDistToGoal - 8 &&
        opp.y >= minZoneY &&
        opp.y <= maxZoneY;
      if (Math.abs(opp.y - laneY) <= coneHalfWidth || inInterceptZone) {
        blockerInCone = true;
      }
    }
  }

  const isThrough =
    canonCarrier.x >= 235 &&
    hasClearShotLane &&
    !blockerInCone &&
    !hasTightGoalSideMarker;

  return {
    isThrough,
    hasClearShotLane,
    hasTightGoalSideMarker,
    minGoalSideDefDist,
  };
}

/**
 * Checks whether a candidate pass receiver is in a strictly better goal-scoring position
 * than a carrier who already has an open lane toward goal.
 */
export function isTeammateBetterPositionedForGoal(params: {
  side: 'home' | 'away';
  carrierPos: { x: number; y: number };
  teammatePos: { x: number; y: number };
  oppPositions: { x: number; y: number }[];
}): boolean {
  const { side, carrierPos, teammatePos, oppPositions } = params;
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonCarrier = toCanon(carrierPos);
  const canonTm = toCanon(teammatePos);

  const carrierGoalDist = Math.hypot(484 - canonCarrier.x, 130 - canonCarrier.y);
  const tmGoalDist = Math.hypot(484 - canonTm.x, 130 - canonTm.y);
  if (canonTm.x < canonCarrier.x + 14 || tmGoalDist > carrierGoalDist - 18) {
    return false;
  }

  const tmEval = isCarrierThroughOnGoal({
    side,
    carrierPos: teammatePos,
    oppPositions,
  });
  return (
    tmEval.hasClearShotLane &&
    !tmEval.hasTightGoalSideMarker &&
    tmEval.minGoalSideDefDist >= 38
  );
}
