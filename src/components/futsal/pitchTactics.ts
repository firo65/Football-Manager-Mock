import type { FormationType, TacticalStyle } from '../../types';
import {
  normalizeFutsalFormation,
  type ActiveFutsalPlay,
  type AttackCutPattern,
  type DefenderRunLane,
  type DribbleIntent,
  type FutsalPlayType,
  type OffBallIntent,
  type TouchlineTrapEscapeState,
} from './pitchTypes';
import {
  computePassLaneMargin,
  isCarrierThroughOnGoal,
  isPassLaneBlocked,
} from './pitchPhysics';
import {
  computeCarrierLaneOpeningDribble,
  unmarkToOpenPassingLane,
} from './pitchPassing';
import { getChemistryLookaheadTicks } from './pitchPersonality';

export type {
  ActiveFutsalPlay,
  AttackCutPattern,
  DefenderRunLane,
  FutsalPlayType,
  OffBallIntent,
  TouchlineTrapEscapeState,
};

export function pickMostAdvancedTeammate(
  positions: { x: number; y: number }[],
  ownerSlot: number,
  side: 'home' | 'away'
): number | null {
  let bestSlot: number | null = null;
  let bestScore = -Infinity;
  for (let slot = 1; slot < positions.length; slot++) {
    if (slot === ownerSlot) continue;
    const p = positions[slot];
    if (!p) continue;
    const score = side === 'home' ? p.x : 520 - p.x;
    if (score > bestScore) {
      bestScore = score;
      bestSlot = slot;
    }
  }
  return bestSlot;
}

/**
 * Picks the 2nd-line defensive cover ("cobertura") outfield slot behind the 1st-line presser.
 * Prefers the teammate closest to the goal-side diagonal cover point behind the ball.
 */
export function pickDefenseCoverSlot(
  positions: { x: number; y: number }[],
  closestDefIdx: number,
  ballPos: { x: number; y: number },
  side: 'home' | 'away'
): number | null {
  const goalX = side === 'home' ? 24 : 496;
  const gx = goalX - ballPos.x;
  const gy = 130 - ballPos.y;
  const gLen = Math.hypot(gx, gy) || 1;
  const idealCoverX = Math.max(54, Math.min(466, ballPos.x + (gx / gLen) * 58));
  const idealCoverY = Math.max(52, Math.min(208, ballPos.y + (gy / gLen) * 58));

  let bestSlot: number | null = null;
  let bestScore = Infinity;
  for (let slot = 1; slot <= 4; slot++) {
    if (slot === closestDefIdx) continue;
    const p = positions[slot];
    if (!p) continue;
    const distToCover = Math.hypot(p.x - idealCoverX, p.y - idealCoverY);
    const goalSidePenalty =
      side === 'home'
        ? p.x > ballPos.x
          ? 65
          : 0
        : p.x < ballPos.x
        ? 65
        : 0;
    const score = distToCover + goalSidePenalty;
    if (score < bestScore) {
      bestScore = score;
      bestSlot = slot;
    }
  }
  return bestSlot;
}

/**
 * Computes a single defender's target using UEFA/FIFA futsal defensive principles:
 * 1) First-line press angled slightly inside ("orientación defensiva") to funnel play wide
 * 2) Diagonal second-line cover ("cobertura interior") behind the presser
 * 3) Synchronized lateral shifting ("basculación") + weak-side back-post pinch ("ala débil")
 * Uses 180-degree canonical mirroring so home (left goal) and away (right goal) behave identically.
 */
export function computeFutsalDefenseTarget(params: {
  side: 'home' | 'away';
  slotIdx: number;
  activeRole: number;
  tactic: TacticalStyle | string;
  ball: { x: number; y: number; ownerSlot: number };
  atkPositions: { x: number; y: number }[];
  closestDefIdx: number;
  coverDefIdx: number | null;
  centralAtkTarget: { x: number; y: number } | null;
  ballInMiddleCorridor: boolean;
  formation?: FormationType | string;
  ownPos?: { x: number; y: number };
  atkVelocities?: { vx: number; vy: number }[];
  clearTarget?: { x: number; y: number } | null;
  ballMode?: 'carry' | 'pass' | 'loose' | 'shot' | 'celebrate';
  attackAdvance?: number;
  defTransitionSecs?: number;
  markedAtkSlot?: number;
  defensiveWorkrate?: number;
  claimedDefTargets?: { x: number; y: number }[];
  chemistry?: number;
}): { targetX: number; targetY: number; speedMult: number } {
  const {
    side,
    slotIdx,
    activeRole,
    tactic,
    ball,
    atkPositions,
    closestDefIdx,
    coverDefIdx,
    centralAtkTarget,
    ballInMiddleCorridor,
    formation,
    ownPos,
    atkVelocities,
    clearTarget = null,
    ballMode = 'carry',
    attackAdvance = 0,
    defTransitionSecs = 0,
    markedAtkSlot,
    defensiveWorkrate = 1,
    claimedDefTargets,
  } = params;

  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const toCanonVel = (v: { vx: number; vy: number }) =>
    side === 'home' ? v : { vx: -v.vx, vy: -v.vy };

  const canonBallRaw = toCanon(ball);
  const canonOwn = ownPos ? toCanon(ownPos) : null;
  const canonCentral = centralAtkTarget ? toCanon(centralAtkTarget) : null;
  const carrierVelRaw =
    ball.ownerSlot > 0 && atkVelocities?.[ball.ownerSlot]
      ? toCanonVel(atkVelocities[ball.ownerSlot]!)
      : { vx: 0, vy: 0 };

  const hasActiveSpacePass =
    (ballMode === 'pass' || ballMode === 'loose') && clearTarget !== null;
  const canonBall = hasActiveSpacePass
    ? toCanon(clearTarget!)
    : {
        x: Math.max(48, Math.min(472, canonBallRaw.x + carrierVelRaw.vx * 4)),
        y: Math.max(24, Math.min(236, canonBallRaw.y + carrierVelRaw.vy * 4)),
      };

  const gx = 24 - canonBall.x;
  const gy = 130 - canonBall.y;
  const gLen = Math.hypot(gx, gy) || 1;
  const ux = gx / gLen;
  const uy = gy / gLen;

  const latDelta = canonBall.y - 130;
  const latMag = Math.min(1, Math.abs(latDelta) / 96);
  const ballSide = canonBall.y < 118 ? -1 : canonBall.y > 142 ? 1 : 0;
  const isTouchlinePin = canonBall.y < 56 || canonBall.y > 204;
  let touchlineTrapTarget: { x: number; y: number } | null = null;
  if (isTouchlinePin && canonBall.x < 310 && tactic !== 'Counter') {
    let bestSupport: { x: number; y: number } | null = null;
    let bestDist = Infinity;
    for (let k = 1; k < atkPositions.length; k++) {
      if (k === ball.ownerSlot) continue;
      const aPos = toCanon(atkPositions[k]!);
      if (
        aPos.x > canonBall.x + 12 &&
        aPos.x < canonBall.x + 125 &&
        Math.abs(aPos.y - canonBall.y) < 115
      ) {
        const d = Math.hypot(aPos.x - canonBall.x, aPos.y - canonBall.y);
        if (d < bestDist) {
          bestDist = d;
          bestSupport = aPos;
        }
      }
    }
    if (bestSupport) {
      touchlineTrapTarget = {
        x: Math.max(58, Math.min(280, (canonBall.x + bestSupport.x) * 0.52)),
        y: Math.max(36, Math.min(224, (canonBall.y + bestSupport.y) * 0.52)),
      };
    }
  }
  // Angle presser toward the midline to close inside passing lanes ("orientación defensiva")
  // Sharper inside-shade when trapping a carrier near the touchline ("2v1 en banda")
  const insideShadeY =
    Math.abs(latDelta) > 18
      ? (latDelta > 0 ? -1 : 1) * (isTouchlinePin ? 11.5 : 6.0) * latMag
      : 0;

  const coverStandOff = isTouchlinePin && canonBall.x < 235 ? 44 : 58;
  const rawCoverX = Math.max(54, Math.min(238, canonBall.x + ux * coverStandOff));
  let rawCoverY = Math.max(
    44,
    Math.min(216, (canonBall.y + uy * coverStandOff) * 0.8 + 130 * 0.2)
  );
  if (canonCentral) {
    rawCoverY = rawCoverY * 0.75 + canonCentral.y * 0.25;
  }

  // Anticipate projected weak-side back-door runners ("segundo palo") using attacker velocities
  let backDoorThreat: { x: number; y: number } | null = null;
  if (atkVelocities && ballSide !== 0) {
    let bestThreatX = 195;
    for (let k = 1; k < atkPositions.length; k++) {
      if (k === ball.ownerSlot) continue;
      const aPos = toCanon(atkPositions[k]!);
      const aVel = atkVelocities[k] ? toCanonVel(atkVelocities[k]!) : { vx: 0, vy: 0 };
      const projX = Math.max(48, Math.min(472, aPos.x + aVel.vx * 6));
      const projY = Math.max(24, Math.min(236, aPos.y + aVel.vy * 6));
      const isWeakSideSlash = (projY - 130) * ballSide < -10;
      if (isWeakSideSlash && aVel.vx < -0.7 && projX < bestThreatX) {
        bestThreatX = projX;
        backDoorThreat = { x: projX, y: projY };
      }
    }
  }

  const carrierAdvancing =
    (ball.ownerSlot > 0 && carrierVelRaw.vx < -0.5) ||
    attackAdvance >= 0.48 ||
    hasActiveSpacePass;

  let targetX: number;
  let targetY: number;
  let speedMult = 1.12;
  let isPressingActive = false;

  if (tactic === 'Attacking') {
    // Full-court man-to-man press with dynamic "cambios de marca", velocity projection & cover
    const matchedOppIdx =
      markedAtkSlot ??
      (activeRole === 1 ? 4 : activeRole === 2 ? 3 : activeRole === 3 ? 2 : 1);
    const rawMark = toCanon(atkPositions[matchedOppIdx] ?? atkPositions[3]!);
    const markVel = atkVelocities?.[matchedOppIdx]
      ? toCanonVel(atkVelocities[matchedOppIdx]!)
      : { vx: 0, vy: 0 };
    const markTarget = {
      x: Math.max(48, Math.min(472, rawMark.x + markVel.vx * 5)),
      y: Math.max(24, Math.min(236, rawMark.y + markVel.vy * 5)),
    };
    speedMult = 1.18;
    const isCarrierMarker =
      ball.ownerSlot === matchedOppIdx || slotIdx === closestDefIdx;
    const goalSideGap = isCarrierMarker ? 24 : 36;
    targetX = Math.max(54, markTarget.x - goalSideGap);
    targetY = markTarget.y * 0.92 + 130 * 0.08;

    if (slotIdx === closestDefIdx && hasActiveSpacePass) {
      targetX = Math.max(54, canonBall.x + ux * 20);
      targetY = Math.max(32, Math.min(228, canonBall.y + uy * 20 + insideShadeY));
      speedMult = 1.26;
      isPressingActive = true;
    } else if (isCarrierMarker) {
      targetY += insideShadeY;
      isPressingActive = true;
    } else if (ballSide !== 0 && (markTarget.y - 130) * ballSide < -14) {
      // Weak-side defender tucks inward into an open visual triangle to guard back-door cuts
      targetY += (targetY > 130 ? -1 : 1) * 24 * latMag;
      targetX = Math.max(54, targetX - 8 * latMag);
      if (backDoorThreat) {
        targetX = targetX * 0.55 + Math.max(54, backDoorThreat.x - 16) * 0.45;
        targetY = targetY * 0.55 + (backDoorThreat.y * 0.8 + 130 * 0.2) * 0.45;
        speedMult = Math.max(speedMult, 1.22);
      }
    }

    if (
      coverDefIdx === slotIdx &&
      slotIdx !== closestDefIdx &&
      canonBall.x < 245
    ) {
      if (touchlineTrapTarget) {
        targetX = rawCoverX * 0.45 + touchlineTrapTarget.x * 0.55;
        targetY = rawCoverY * 0.45 + touchlineTrapTarget.y * 0.55;
        speedMult = Math.max(speedMult, 1.24);
      } else {
        targetX = targetX * 0.65 + rawCoverX * 0.35;
        targetY = targetY * 0.65 + rawCoverY * 0.35;
      }
    }
  } else if (formation !== undefined) {
    // Formation-specific zonal shell (2-2 box, 1-2-1 diamond, 2-1-1 Y-funnel, or 1-1-2 recovery)
    const fmt = normalizeFutsalFormation(formation);
    const isCounterDef = tactic === 'Counter';
    const depthShift = isCounterDef ? -34 : 0;
    const zShiftX = isCounterDef
      ? Math.max(-10, Math.min(18, (canonBall.x - 175) * 0.12))
      : Math.max(-24, Math.min(26, (canonBall.x - 235) * 0.18));
    const zShiftY = Math.max(
      isCounterDef ? -24 : -32,
      Math.min(isCounterDef ? 24 : 32, latDelta * (isCounterDef ? 0.32 : 0.36))
    );

    let baseX: number;
    let baseY: number;
    let isWeakSidePinch = false;
    let pinchSign = 1;
    let centralScreenRole = 4;

    if (fmt === '1-2-2') {
      baseX = (activeRole <= 2 ? 106 + depthShift : 174 + depthShift) + zShiftX;
      baseY =
        (activeRole === 1
          ? 82
          : activeRole === 2
          ? 178
          : activeRole === 3
          ? 68
          : 192) + zShiftY;
      isWeakSidePinch =
        (ballSide === 1 && (activeRole === 1 || activeRole === 3)) ||
        (ballSide === -1 && (activeRole === 2 || activeRole === 4));
      pinchSign = activeRole === 1 || activeRole === 3 ? 1 : -1;
      centralScreenRole = 4;
    } else if (fmt === '1-2-1-1') {
      baseX =
        (activeRole === 1
          ? 98 + depthShift * 0.6
          : activeRole === 2
          ? 152 + depthShift * 0.8
          : 210 + depthShift) +
        zShiftX * (activeRole === 1 ? 0.6 : 1);
      baseY =
        activeRole <= 2
          ? 130 + zShiftY * (activeRole === 1 ? 0.45 : 0.6)
          : (activeRole === 3 ? 64 : 196) + zShiftY;
      isWeakSidePinch =
        (activeRole === 3 && ballSide === 1) ||
        (activeRole === 4 && ballSide === -1);
      pinchSign = activeRole === 3 ? 1 : -1;
      centralScreenRole = 2;
    } else if (fmt === '1-1-1-2') {
      baseX =
        (activeRole === 1
          ? 104 + depthShift * 0.6
          : activeRole === 2
          ? 162 + depthShift * 0.85
          : activeRole === 3
          ? 194 + depthShift
          : (isCounterDef ? 172 : 226) + depthShift * 0.6) +
        zShiftX * 0.8;
      baseY =
        activeRole <= 2
          ? 130 + zShiftY * (activeRole === 1 ? 0.45 : 0.6)
          : activeRole === 3
          ? (ballSide <= 0 ? 70 : 190) + zShiftY * 0.5
          : (ballSide <= 0 ? 186 : 74) + zShiftY * 0.5;
      isWeakSidePinch = activeRole === 4 && ballSide !== 0;
      pinchSign = baseY > 130 ? -1 : 1;
      centralScreenRole = 2;
    } else {
      // '1-1-2-1' diamond
      baseX =
        (activeRole === 1
          ? 108 + depthShift * 0.6
          : activeRole <= 3
          ? 166 + depthShift
          : 222 + depthShift) + zShiftX * (activeRole === 1 ? 0.6 : 1);
      baseY =
        activeRole === 1
          ? 130 + zShiftY * 0.45
          : activeRole === 2
          ? 62 + zShiftY
          : activeRole === 3
          ? 198 + zShiftY
          : 130 + zShiftY * 0.6;
      isWeakSidePinch =
        (activeRole === 2 && ballSide === 1) ||
        (activeRole === 3 && ballSide === -1);
      pinchSign = activeRole === 2 ? 1 : -1;
      centralScreenRole = 4;
    }

    const minSafeX = isCounterDef ? 54 : 56;
    targetX = Math.max(minSafeX, Math.min(baseX, canonBall.x - 32));
    targetY = baseY;

    if (isWeakSidePinch) {
      targetY += pinchSign * (isCounterDef ? 26 : 36) * latMag;
      targetX = Math.max(minSafeX, targetX - (isCounterDef ? 10 : 12) * latMag);
      if (backDoorThreat) {
        targetX = targetX * 0.45 + Math.max(minSafeX, backDoorThreat.x - 16) * 0.55;
        targetY = targetY * 0.45 + (backDoorThreat.y * 0.78 + 130 * 0.22) * 0.55;
        speedMult = Math.max(speedMult, 1.22);
      }
    }

    if (
      canonCentral &&
      activeRole === centralScreenRole &&
      slotIdx !== closestDefIdx &&
      canonBall.x > (isCounterDef ? 165 : 135)
    ) {
      const laneX = (canonBall.x + canonCentral.x) * 0.5 - 10;
      const laneY = (canonBall.y + canonCentral.y) * 0.5;
      targetX =
        targetX * 0.5 +
        Math.max(isCounterDef ? 92 : 135, Math.min(isCounterDef ? 186 : 248, laneX)) * 0.5;
      targetY = targetY * 0.4 + laneY * 0.6;
    }

    isPressingActive = isCounterDef
      ? canonBall.x <= (carrierAdvancing ? 235 : 195) ||
        (canonBall.x <= (carrierAdvancing ? 275 : 255) && ballInMiddleCorridor)
      : canonBall.x <= (carrierAdvancing ? 320 : 275) ||
        (canonBall.x <= 332 && ballInMiddleCorridor);
    if (slotIdx === closestDefIdx && isPressingActive) {
      const pressMaxX = isCounterDef
        ? carrierAdvancing
          ? 224
          : 192
        : carrierAdvancing
        ? Math.max(baseX + 36, Math.min(286, canonBall.x + ux * 20))
        : baseX + 26;
      targetX = Math.max(minSafeX, Math.min(pressMaxX, canonBall.x + ux * 24));
      targetY = Math.max(32, Math.min(228, canonBall.y + uy * 24 + insideShadeY));
      speedMult = hasActiveSpacePass ? 1.26 : isCounterDef ? 1.18 : 1.2;
    } else if (
      coverDefIdx === slotIdx &&
      slotIdx !== closestDefIdx &&
      isPressingActive
    ) {
      if (!isCounterDef && touchlineTrapTarget) {
        targetX = rawCoverX * 0.45 + touchlineTrapTarget.x * 0.55;
        targetY = rawCoverY * 0.45 + touchlineTrapTarget.y * 0.55;
        speedMult = Math.max(speedMult, 1.24);
      } else {
        targetX = targetX * 0.32 + rawCoverX * 0.68;
        targetY = targetY * 0.32 + rawCoverY * 0.68;
        speedMult = Math.max(speedMult, 1.2);
      }
    }
  } else if (tactic === 'Counter') {
    // Compact 2x2 low-block zonal shell with synchronized basculación, dynamic step-up & weak-side pinch
    const zShiftX = Math.max(-10, Math.min(18, (canonBall.x - 175) * 0.12));
    const zShiftY = Math.max(-24, Math.min(24, latDelta * 0.32));
    const baseX = (activeRole <= 2 ? 76 : 134) + zShiftX;
    const baseY =
      (activeRole === 1
        ? 82
        : activeRole === 2
        ? 178
        : activeRole === 3
        ? 68
        : 192) + zShiftY;

    targetX = Math.max(54, Math.min(baseX, canonBall.x - 32));
    targetY = baseY;

    // Weak-side defenders pinch inward to seal central gaps and far-post runs
    if (ballSide !== 0 && (baseY - zShiftY - 130) * ballSide < -10) {
      targetY += (targetY > 130 ? -1 : 1) * 24 * latMag;
      targetX = Math.max(54, targetX - 8 * latMag);
      if (backDoorThreat) {
        targetX = targetX * 0.45 + Math.max(54, backDoorThreat.x - 16) * 0.55;
        targetY = targetY * 0.45 + (backDoorThreat.y * 0.78 + 130 * 0.22) * 0.55;
        speedMult = Math.max(speedMult, 1.22);
      }
    }

    // Front blocker screens central pivot/link lane when ball sits wide or outside block
    if (
      canonCentral &&
      activeRole === 4 &&
      canonBall.x > 165 &&
      slotIdx !== closestDefIdx
    ) {
      const laneX = (canonBall.x + canonCentral.x) * 0.5 - 12;
      const laneY = (canonBall.y + canonCentral.y) * 0.5;
      targetX = targetX * 0.5 + Math.max(92, Math.min(186, laneX)) * 0.5;
      targetY = targetY * 0.4 + laneY * 0.6;
    }

    isPressingActive =
      canonBall.x <= (carrierAdvancing ? 235 : 195) ||
      (canonBall.x <= (carrierAdvancing ? 275 : 255) && ballInMiddleCorridor);
    if (slotIdx === closestDefIdx && isPressingActive) {
      const pressMaxX = carrierAdvancing ? 224 : 192;
      targetX = Math.max(54, Math.min(pressMaxX, canonBall.x + ux * 24));
      targetY = Math.max(32, Math.min(228, canonBall.y + uy * 24 + insideShadeY));
      speedMult = hasActiveSpacePass ? 1.26 : 1.18;
    } else if (
      coverDefIdx === slotIdx &&
      slotIdx !== closestDefIdx &&
      isPressingActive
    ) {
      targetX = targetX * 0.32 + rawCoverX * 0.68;
      targetY = targetY * 0.32 + rawCoverY * 0.68;
      speedMult = Math.max(speedMult, 1.2);
    }
  } else {
    // Balanced half-court 1-2-1 diamond with basculación, dynamic step-up, weak-side pinch & diagonal cover
    const zShiftX = Math.max(-24, Math.min(26, (canonBall.x - 235) * 0.18));
    const zShiftY = Math.max(-32, Math.min(32, latDelta * 0.36));
    let baseX: number;
    let baseY: number;
    if (activeRole === 1) {
      baseX = 96 + zShiftX * 0.6;
      baseY = 130 + zShiftY * 0.45;
    } else if (activeRole === 2) {
      baseX = 160 + zShiftX;
      baseY = 62 + zShiftY;
    } else if (activeRole === 3) {
      baseX = 160 + zShiftX;
      baseY = 198 + zShiftY;
    } else {
      baseX = 222 + zShiftX;
      baseY = 130 + zShiftY * 0.6;
    }

    targetX = Math.max(56, Math.min(baseX, canonBall.x - 32));
    targetY = baseY;

    // Weak-side ala ("ala débil") pinches inward & drops deeper to close the far-post diagonal
    const isWeakSideAla =
      (activeRole === 2 && ballSide === 1) ||
      (activeRole === 3 && ballSide === -1);
    if (isWeakSideAla) {
      targetY += (activeRole === 2 ? 1 : -1) * 36 * latMag;
      targetX = Math.max(56, targetX - 12 * latMag);
      if (backDoorThreat) {
        targetX = targetX * 0.45 + Math.max(56, backDoorThreat.x - 16) * 0.55;
        targetY = targetY * 0.45 + (backDoorThreat.y * 0.78 + 130 * 0.22) * 0.55;
        speedMult = Math.max(speedMult, 1.22);
      }
    }

    if (canonCentral && activeRole === 4 && slotIdx !== closestDefIdx) {
      const laneX = (canonBall.x + canonCentral.x) * 0.5 - 10;
      const laneY = (canonBall.y + canonCentral.y) * 0.5;
      targetX = targetX * 0.5 + Math.max(135, Math.min(248, laneX)) * 0.5;
      targetY = targetY * 0.4 + laneY * 0.6;
    }

    isPressingActive =
      canonBall.x <= (carrierAdvancing ? 320 : 275) ||
      (canonBall.x <= 332 && ballInMiddleCorridor);
    if (slotIdx === closestDefIdx && isPressingActive) {
      const pressMaxX = carrierAdvancing
        ? Math.max(baseX + 36, Math.min(286, canonBall.x + ux * 20))
        : baseX + 26;
      targetX = Math.max(56, Math.min(pressMaxX, canonBall.x + ux * 24));
      targetY = Math.max(32, Math.min(228, canonBall.y + uy * 24 + insideShadeY));
      speedMult = hasActiveSpacePass ? 1.26 : 1.2;
    } else if (
      coverDefIdx === slotIdx &&
      slotIdx !== closestDefIdx &&
      isPressingActive
    ) {
      if (touchlineTrapTarget) {
        targetX = rawCoverX * 0.45 + touchlineTrapTarget.x * 0.55;
        targetY = rawCoverY * 0.45 + touchlineTrapTarget.y * 0.55;
        speedMult = Math.max(speedMult, 1.24);
      } else {
        targetX = targetX * 0.32 + rawCoverX * 0.68;
        targetY = targetY * 0.32 + rawCoverY * 0.68;
        speedMult = Math.max(speedMult, 1.2);
      }
    }
  }

  // Turnover transition recovery sprint ("repliegue"): any defender caught ball-side sprints goal-side into the central funnel
  if (
    defTransitionSecs > 0 &&
    canonOwn &&
    slotIdx !== closestDefIdx &&
    canonOwn.x > canonBall.x + 8
  ) {
    targetX = Math.min(targetX, Math.max(66, canonBall.x - 42));
    targetY = targetY * 0.65 + 130 * 0.35;
    speedMult = Math.max(speedMult, 1.34);
  }

  // Reluctant slow defensive tracking (early-season Gio/Mara): still comes back to defend, but lags and jogs slowly
  if (defensiveWorkrate < 0.99 && slotIdx > 0) {
    const laziness = Math.max(0, Math.min(1, 1 - defensiveWorkrate));
    if (slotIdx !== closestDefIdx || canonBall.x < 190) {
      targetX = Math.min(340, targetX + laziness * 44);
      speedMult = Math.max(0.54, speedMult * (1 - laziness * 0.44));
    } else {
      speedMult = Math.max(0.7, speedMult * (1 - laziness * 0.24));
    }
  }

  // Reserve prior defenders' target spaces so weak-side / cover defenders don't converge on the exact same seam
  if (slotIdx !== closestDefIdx && claimedDefTargets && claimedDefTargets.length > 0) {
    const minDefSep = 42;
    for (let i = 0; i < claimedDefTargets.length; i++) {
      const claimed = toCanon(claimedDefTargets[i]!);
      const tdx = targetX - claimed.x;
      const tdy = targetY - claimed.y;
      const tDist = Math.hypot(tdx, tdy);
      if (tDist < minDefSep) {
        const nx = tDist > 0.5 ? tdx / tDist : -0.35;
        const ny = tDist > 0.5 ? tdy / tDist : targetY >= claimed.y ? 1 : -1;
        targetX = Math.max(52, Math.min(340, claimed.x + nx * 44));
        targetY = Math.max(26, Math.min(234, claimed.y + ny * 44));
      }
    }
  }

  return {
    targetX: side === 'home' ? targetX : 520 - targetX,
    targetY: side === 'home' ? targetY : 260 - targetY,
    speedMult,
  };
}

/**
 * Classifies a futsal pass-and-cut action:
 * - 'paralela': pass travels up the same touchline flank -> vertical sideline burst behind marker
 * - 'center_drag': pass-and-cut slicing through the central corridor to drag markers out of shape
 * - 'diagonal': lateral/central pass -> diagonal corte across the court opening third-man lanes
 */
export function classifyAttackingCutPattern(
  passerPos: { x: number; y: number },
  receiverPos: { x: number; y: number },
  isPivotShape: boolean,
  preferCenterDrag = false
): AttackCutPattern {
  const passerWide = Math.abs(passerPos.y - 130) >= 42;
  const sameFlank = (passerPos.y - 130) * (receiverPos.y - 130) > 0;
  const dy = Math.abs(receiverPos.y - passerPos.y);
  if (passerWide && sameFlank && dy <= 56) {
    return preferCenterDrag ? 'center_drag' : 'paralela';
  }
  if (dy >= 46 || (!passerWide && isPivotShape) || !sameFlank) {
    return preferCenterDrag && Math.abs(passerPos.y - 130) >= 34
      ? 'center_drag'
      : 'diagonal';
  }
  return preferCenterDrag ? 'center_drag' : 'paralela';
}

/**
 * Advances futsal positional role rotations coherently:
 * - In 3-1 Diamond (`isPivotShape`), keeps the Pívot (role 4) anchored upfield while cycling Fixo/Alas (1-2-3)
 * - In 4-0 / 2-2 Circulation (`!isPivotShape`), cycles the passer into the forward/opposite pocket while a teammate balances
 */
export function applyFutsalRotationSwap(
  roleMap: number[],
  passerSlot: number,
  receiverSlot: number,
  isPivotShape: boolean,
  cutPattern: AttackCutPattern
): void {
  const passerRole = roleMap[passerSlot] ?? passerSlot;
  if (passerSlot <= 0 || receiverSlot <= 0 || passerSlot === receiverSlot) return;

  if (isPivotShape) {
    if (passerRole >= 4 || cutPattern === 'none') return;
    // Rotate only among the back triangle (roles 1, 2, 3) on diagonal/center cuts so the Pívot keeps depth
    if (cutPattern === 'diagonal' || cutPattern === 'center_drag') {
      const balancePartner = [1, 2, 3, 4].find(
        (slot) =>
          slot !== passerSlot &&
          slot !== receiverSlot &&
          (roleMap[slot] ?? slot) <= 3
      );
      if (balancePartner !== undefined) {
        const tmp = roleMap[passerSlot] ?? passerSlot;
        roleMap[passerSlot] = roleMap[balancePartner] ?? balancePartner;
        roleMap[balancePartner] = tmp;
      }
    }
    return;
  }

  // 4-0 / 2-2 Fluid rotation: swap passer with adjacent non-receiver teammate so 4 lanes stay balanced
  const swapPartner = [1, 2, 3, 4].find(
    (slot) => slot !== passerSlot && slot !== receiverSlot
  );
  if (swapPartner !== undefined) {
    const tmp = roleMap[passerSlot] ?? passerSlot;
    roleMap[passerSlot] = roleMap[swapPartner] ?? swapPartner;
    roleMap[swapPartner] = tmp;
  }
}

/**
 * Selects an off-ball attacker in enemy territory to make an active decoy run
 * through the middle ("center_drag") or diagonally across the box to drag markers
 * and spark circular 3-man/4-man rotations even while the ball carrier probes.
 */
export function pickEnemyHalfCirculationCut(params: {
  side: 'home' | 'away';
  ownerSlot: number;
  ownPositions: { x: number; y: number }[];
  roleMap: number[];
  ballPos: { x: number; y: number };
  isPivotShape: boolean;
  stepCounter: number;
}): {
  cutterSlot: number;
  cutPattern: AttackCutPattern;
  cutOriginY: number;
} | null {
  const {
    side,
    ownerSlot,
    ownPositions,
    roleMap,
    ballPos,
    isPivotShape,
    stepCounter,
  } = params;
  if (ownerSlot <= 0) return null;

  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonBall = toCanon(ballPos);

  let bestSlot: number | null = null;
  let bestScore = -Infinity;
  for (let slot = 1; slot <= 4; slot++) {
    if (slot === ownerSlot) continue;
    const role = roleMap[slot] ?? slot;
    if (isPivotShape && role === 4) continue;
    const canonP = toCanon(ownPositions[slot]!);
    const sameSideBonus = Math.abs(canonP.y - canonBall.y) <= 95 ? 35 : 0;
    const rolePenalty = role === 1 ? -32 : 12;
    const widthBonus = Math.abs(canonP.y - 130) * 0.35;
    const score = canonP.x * 0.28 + sameSideBonus + rolePenalty + widthBonus;
    if (score > bestScore) {
      bestScore = score;
      bestSlot = slot;
    }
  }
  if (bestSlot === null) return null;

  const cutPattern: AttackCutPattern =
    stepCounter % 3 === 0 ? 'diagonal' : 'center_drag';
  return {
    cutterSlot: bestSlot,
    cutPattern,
    cutOriginY: ownPositions[bestSlot]!.y,
  };
}

/**
 * Initiates a synchronized 3-player futsal tactical play ("jugada") tailored to the
 * attacking team's formation:
 * - `pivot_drop_space_rupture`: Pivot drops low to draw the central defender while a base/weak player bursts into the vacated space behind.
 * - `pass_cut_and_rotate_3`: Strong-side cutter slashes through the middle while a teammate climbs the emptied flank.
 * - `box_4_0_blindside_cut`: High wing checks short into the elbow while the trailing back player attacks the blind-side channel.
 * - `double_pivot_scissors_layoff`: Ball-side Pivot drops to the arc while the second Pivot crosses diagonally behind onto the far post.
 */
export function initiateFutsalPlay(params: {
  side: 'home' | 'away';
  formation?: FormationType | string;
  isPivotShape: boolean;
  ownerSlot: number;
  ownPositions: { x: number; y: number }[];
  roleMap: number[];
  ballPos: { x: number; y: number };
  stepCounter: number;
}): ActiveFutsalPlay | null {
  const {
    side,
    formation,
    isPivotShape,
    ownerSlot,
    ownPositions,
    roleMap,
    ballPos,
    stepCounter,
  } = params;
  if (ownerSlot <= 0) return null;
  const nonCarrier = [1, 2, 3, 4].filter((s) => s !== ownerSlot);
  if (nonCarrier.length < 3) return null;

  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonBall = toCanon(ballPos);
  if (canonBall.x > 308) return null;
  const canonOwn = ownPositions.map(toCanon);
  const originSideSign: -1 | 1 = canonBall.y < 130 ? -1 : 1;
  const fmt = normalizeFutsalFormation(formation, isPivotShape);

  let type: FutsalPlayType;
  if (fmt === '1-2-2') {
    type = 'box_4_0_blindside_cut';
  } else if (fmt === '1-1-1-2') {
    type =
      stepCounter % 2 === 0
        ? 'double_pivot_scissors_layoff'
        : 'pivot_drop_space_rupture';
  } else {
    type =
      stepCounter % 2 === 0
        ? 'pivot_drop_space_rupture'
        : 'pass_cut_and_rotate_3';
  }

  let decoySlot = nonCarrier[0]!;
  let ruptureSlot = nonCarrier[1]!;
  let supportSlot = nonCarrier[2]!;

  if (type === 'pivot_drop_space_rupture') {
    const pivotSlot = nonCarrier.find((s) => (roleMap[s] ?? s) === 4);
    decoySlot =
      pivotSlot ??
      [...nonCarrier].sort((a, b) => canonOwn[b]!.x - canonOwn[a]!.x)[0]!;
    const rem = nonCarrier.filter((s) => s !== decoySlot);
    const baseSlot = rem.find((s) => (roleMap[s] ?? s) === 1);
    ruptureSlot =
      baseSlot ??
      [...rem].sort(
        (a, b) =>
          Math.abs(canonOwn[b]!.y - canonBall.y) -
          Math.abs(canonOwn[a]!.y - canonBall.y)
      )[0]!;
    supportSlot = rem.find((s) => s !== ruptureSlot) ?? rem[0]!;
  } else if (type === 'pass_cut_and_rotate_3') {
    const pivotSlot = nonCarrier.find((s) => (roleMap[s] ?? s) === 4);
    supportSlot =
      pivotSlot ??
      [...nonCarrier].sort((a, b) => canonOwn[b]!.x - canonOwn[a]!.x)[0]!;
    const rem = nonCarrier.filter((s) => s !== supportSlot);
    decoySlot = [...rem].sort((a, b) => {
      const scoreA =
        canonOwn[a]!.x - Math.abs(canonOwn[a]!.y - canonBall.y) * 0.55;
      const scoreB =
        canonOwn[b]!.x - Math.abs(canonOwn[b]!.y - canonBall.y) * 0.55;
      return scoreB - scoreA;
    })[0]!;
    ruptureSlot = rem.find((s) => s !== decoySlot) ?? rem[0]!;
  } else if (type === 'box_4_0_blindside_cut') {
    decoySlot = [...nonCarrier].sort((a, b) => {
      const scoreA =
        canonOwn[a]!.x - Math.abs(canonOwn[a]!.y - canonBall.y) * 0.45;
      const scoreB =
        canonOwn[b]!.x - Math.abs(canonOwn[b]!.y - canonBall.y) * 0.45;
      return scoreB - scoreA;
    })[0]!;
    const rem = nonCarrier.filter((s) => s !== decoySlot);
    ruptureSlot = [...rem].sort(
      (a, b) =>
        Math.abs(canonOwn[a]!.y - canonBall.y) -
        Math.abs(canonOwn[b]!.y - canonBall.y)
    )[0]!;
    supportSlot = rem.find((s) => s !== ruptureSlot) ?? rem[0]!;
  } else {
    // 'double_pivot_scissors_layoff'
    const highPivots = nonCarrier.filter(
      (s) => (roleMap[s] ?? s) === 3 || (roleMap[s] ?? s) === 4
    );
    if (highPivots.length >= 2) {
      decoySlot = [...highPivots].sort(
        (a, b) =>
          Math.abs(canonOwn[a]!.y - canonBall.y) -
          Math.abs(canonOwn[b]!.y - canonBall.y)
      )[0]!;
      ruptureSlot = highPivots.find((s) => s !== decoySlot) ?? nonCarrier[1]!;
      supportSlot =
        nonCarrier.find((s) => s !== decoySlot && s !== ruptureSlot) ??
        nonCarrier[2]!;
    } else {
      const sorted = [...nonCarrier].sort(
        (a, b) => canonOwn[b]!.x - canonOwn[a]!.x
      );
      decoySlot = sorted[0]!;
      ruptureSlot = sorted[1]!;
      supportSlot = sorted[2]!;
    }
  }

  return {
    type,
    side,
    elapsedSecs: 0,
    durationSecs: 2.85,
    phase: 0,
    originSideSign,
    decoySlot,
    ruptureSlot,
    supportSlot,
  };
}

/**
 * Computes the synchronized target coordinate for an off-ball attacker participating in
 * an `ActiveFutsalPlay` (Phase 0 = check/pull to offer a passing option and drag markers;
 * Phase 1 = burst into the vacated space behind the dragged defender).
 */
export function computePlayRoleTarget(params: {
  play: ActiveFutsalPlay;
  slotIdx: number;
  ballPos: { x: number; y: number };
  claimedTargets?: { x: number; y: number }[];
}): {
  targetX: number;
  targetY: number;
  speedMult: number;
  roleInPlay: 'decoy' | 'rupture' | 'support';
} | null {
  const { play, slotIdx, ballPos, claimedTargets = [] } = params;
  const roleInPlay: 'decoy' | 'rupture' | 'support' | null =
    slotIdx === play.decoySlot
      ? 'decoy'
      : slotIdx === play.ruptureSlot
      ? 'rupture'
      : slotIdx === play.supportSlot
      ? 'support'
      : null;
  if (!roleInPlay) return null;

  const toCanon = (pt: { x: number; y: number }) =>
    play.side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonBall = toCanon(ballPos);
  const canonClaimed = claimedTargets.map(toCanon);
  const s = play.originSideSign;

  let tx = canonBall.x;
  let ty = 130;
  let speedMult = 1.15;

  if (play.type === 'pivot_drop_space_rupture') {
    if (play.phase === 0) {
      if (roleInPlay === 'decoy') {
        // Pivot checks low into an angled passing pocket (~58-68px ahead) to draw central defender out
        tx = Math.max(266, Math.min(346, canonBall.x + 60));
        ty = 130 + s * 26;
        speedMult = 1.24;
      } else if (roleInPlay === 'rupture') {
        // Base/Fixo coils in the base launchpad (no cross-pitch swap) ready to burst behind the Pivot's marker
        tx = Math.max(182, Math.min(274, canonBall.x - 52));
        ty = 130 - s * 36;
        speedMult = 1.15;
      } else {
        // Weak-side wing holds wide touchline width without crossing teammates
        tx = Math.max(226, Math.min(324, canonBall.x + 14));
        ty = 130 - s * 96;
        speedMult = 1.1;
      }
    } else {
      if (roleInPlay === 'decoy') {
        // Pivot peels wide on the ball flank to keep their defender dragged away from the central slot
        tx = Math.max(264, Math.min(340, canonBall.x + 36));
        ty = 130 + s * 92;
        speedMult = 1.16;
      } else if (roleInPlay === 'rupture') {
        // Base/Fixo explodes straight from the base into the vacated central space behind the dragged marker!
        tx = Math.min(410, Math.max(372, canonBall.x + 98));
        ty = 130 - s * 18;
        speedMult = 1.34;
      } else {
        // Weak-side wing holds wide touchline safety & far-side balance
        tx = Math.max(204, Math.min(302, canonBall.x - 14));
        ty = 130 - s * 96;
        speedMult = 1.12;
      }
    }
  } else if (play.type === 'pass_cut_and_rotate_3') {
    if (play.phase === 0) {
      if (roleInPlay === 'decoy') {
        // Strong wing checks short into angled passing lane to draw marker tight
        tx = Math.max(258, Math.min(344, canonBall.x + 56));
        ty = 130 + s * 46;
        speedMult = 1.2;
      } else if (roleInPlay === 'rupture') {
        // Trailing teammate widens on the strong touchline to climb behind the cutter
        tx = Math.max(192, Math.min(286, canonBall.x - 44));
        ty = 130 + s * 98;
        speedMult = 1.16;
      } else {
        // Pivot opens weak half-space to clear central lane
        tx = Math.min(406, Math.max(348, canonBall.x + 86));
        ty = 130 - s * 74;
        speedMult = 1.12;
      }
    } else {
      if (roleInPlay === 'decoy') {
        // Strong cutter slashes through the middle corridor to drag marker
        tx = Math.min(404, Math.max(344, canonBall.x + 84));
        ty = 130 - s * 18;
        speedMult = 1.32;
      } else if (roleInPlay === 'rupture') {
        // Teammate climbs the vacated strong touchline as an unmarked outlet
        tx = Math.min(392, Math.max(306, canonBall.x + 64));
        ty = 130 + s * 98;
        speedMult = 1.26;
      } else {
        // Pivot attacks weak far post
        tx = Math.min(410, Math.max(358, canonBall.x + 92));
        ty = 130 - s * 92;
        speedMult = 1.16;
      }
    }
  } else if (play.type === 'box_4_0_blindside_cut') {
    if (play.phase === 0) {
      if (roleInPlay === 'decoy') {
        // High wing checks short into the central elbow to offer feet option
        tx = Math.max(262, Math.min(348, canonBall.x + 58));
        ty = 130 + s * 34;
        speedMult = 1.22;
      } else if (roleInPlay === 'rupture') {
        // Strong-side back player steps wide to launch blind-side overlap
        tx = Math.max(202, Math.min(298, canonBall.x - 36));
        ty = 130 + s * 96;
        speedMult = 1.16;
      } else {
        // Weak-side wing pins the opposite touchline
        tx = Math.min(394, Math.max(315, canonBall.x + 64));
        ty = 130 - s * 96;
        speedMult = 1.14;
      }
    } else {
      if (roleInPlay === 'decoy') {
        // Checker peels back toward opposite central elbow completing the 4-0 clockwork swap
        tx = Math.max(218, Math.min(308, canonBall.x - 42));
        ty = 130 - s * 32;
        speedMult = 1.18;
      } else if (roleInPlay === 'rupture') {
        // Back player explodes blind-side into the vacated seam!
        tx = Math.min(408, Math.max(355, canonBall.x + 96));
        ty = 130 + s * 78;
        speedMult = 1.34;
      } else {
        // Weak wing attacks opposite far post
        tx = Math.min(406, Math.max(348, canonBall.x + 88));
        ty = 130 - s * 96;
        speedMult = 1.22;
      }
    }
  } else {
    // 'double_pivot_scissors_layoff' (staggered across all 4 vertical corridors: -96, -44, +18, +75)
    if (play.phase === 0) {
      if (roleInPlay === 'decoy') {
        // Ball-side Pivot drops to top of arc (~60px ahead) to draw central defender up
        tx = Math.max(272, Math.min(348, canonBall.x + 60));
        ty = 130 + s * 22;
        speedMult = 1.24;
      } else if (roleInPlay === 'rupture') {
        // Second Pivot holds wide blind-side before cutting diagonally behind
        tx = Math.min(404, Math.max(342, canonBall.x + 86));
        ty = 130 - s * 98;
        speedMult = 1.16;
      } else {
        // Distributor/Fixo holds staggered opposite-central safety support
        tx = Math.max(195, Math.min(282, canonBall.x - 64));
        ty = 130 - s * 44;
        speedMult = 1.1;
      }
    } else {
      if (roleInPlay === 'decoy') {
        // First Pivot peels wide to open the central scissors channel
        tx = Math.max(284, Math.min(356, canonBall.x + 44));
        ty = 130 + s * 94;
        speedMult = 1.16;
      } else if (roleInPlay === 'rupture') {
        // Second Pivot slashes diagonally behind the pulled central defender!
        tx = Math.min(410, Math.max(370, canonBall.x + 102));
        ty = 130 - s * 22;
        speedMult = 1.34;
      } else {
        // Distributor holds diagonal weak-side support without crossing the scissors runner
        tx = Math.max(198, Math.min(288, canonBall.x - 36));
        ty = 130 - s * 96;
        speedMult = 1.16;
      }
    }
  }

  // Enforce clean passing spacing from the ball carrier (>=72px) and already-claimed off-ball teammates (>=72px)
  const bdx = tx - canonBall.x;
  const bdy = ty - canonBall.y;
  const bDist = Math.hypot(bdx, bdy);
  if (bDist < 72) {
    const nx = bDist > 0.5 ? bdx / bDist : 1;
    const ny = bDist > 0.5 ? bdy / bDist : s;
    tx = canonBall.x + nx * 74;
    ty = canonBall.y + ny * 74;
    if (roleInPlay === 'decoy' && play.phase === 0) {
      tx = Math.min(354, tx);
    }
  }
  tx = Math.max(54, Math.min(414, tx));
  ty = Math.max(28, Math.min(232, ty));
  for (let i = 0; i < canonClaimed.length; i++) {
    const c = canonClaimed[i]!;
    const cdx = tx - c.x;
    const cdy = ty - c.y;
    const cDist = Math.hypot(cdx, cdy);
    if (cDist < 72) {
      const cnx = cDist > 0.5 ? cdx / cDist : 0;
      const cny = cDist > 0.5 ? cdy / cDist : ty >= c.y ? 1 : -1;
      tx = Math.max(54, Math.min(414, c.x + cnx * 74));
      ty = Math.max(28, Math.min(232, c.y + cny * 74));
    }
  }
  // Prevent 3 attackers from aligning in the same 36px horizontal Y corridor
  const yPeers = [canonBall.y, ...canonClaimed.map((c) => c.y)];
  const sameBandCount = yPeers.filter((py) => Math.abs(py - ty) < 34).length;
  if (sameBandCount >= 2) {
    const upY = Math.max(28, ty - 42);
    const dnY = Math.min(232, ty + 42);
    const upMinGap = Math.min(...yPeers.map((py) => Math.abs(py - upY)));
    const dnMinGap = Math.min(...yPeers.map((py) => Math.abs(py - dnY)));
    ty = upMinGap >= dnMinGap ? upY : dnY;
  }

  return {
    targetX: play.side === 'home' ? tx : 520 - tx,
    targetY: play.side === 'home' ? ty : 260 - ty,
    speedMult,
    roleInPlay,
  };
}

const FOUR_ROLE_PERMS: [number, number, number, number][] = [
  [1, 2, 3, 4], [1, 2, 4, 3], [1, 3, 2, 4], [1, 3, 4, 2], [1, 4, 2, 3], [1, 4, 3, 2],
  [2, 1, 3, 4], [2, 1, 4, 3], [2, 3, 1, 4], [2, 3, 4, 1], [2, 4, 1, 3], [2, 4, 3, 1],
  [3, 1, 2, 4], [3, 1, 4, 2], [3, 2, 1, 4], [3, 2, 4, 1], [3, 4, 1, 2], [3, 4, 2, 1],
  [4, 1, 2, 3], [4, 1, 3, 2], [4, 2, 1, 3], [4, 2, 3, 1], [4, 3, 1, 2], [4, 3, 2, 1],
];

function solveBestFourRolePerm(
  canonPos: { x: number; y: number }[],
  zoneTargets: Record<number, { x: number; y: number }>,
  preferredRoleMap?: number[],
  hysteresisBonus = 10,
  roleCostAdjust?: (slotIdx: number, roleIdx: number) => number
): number[] {
  let bestPerm = FOUR_ROLE_PERMS[0]!;
  let bestCost = Infinity;
  for (let p = 0; p < FOUR_ROLE_PERMS.length; p++) {
    const perm = FOUR_ROLE_PERMS[p]!;
    let cost = 0;
    for (let s = 1; s <= 4; s++) {
      const r = perm[s - 1]!;
      const pos = canonPos[s]!;
      const zone = zoneTargets[r]!;
      cost += Math.hypot(pos.x - zone.x, pos.y - zone.y);
      if (preferredRoleMap && preferredRoleMap[s] === r) {
        cost -= hysteresisBonus;
      }
      if (roleCostAdjust) {
        cost += roleCostAdjust(s, r);
      }
    }
    if (cost < bestCost) {
      bestCost = cost;
      bestPerm = perm;
    }
  }
  return [0, bestPerm[0], bestPerm[1], bestPerm[2], bestPerm[3]];
}

/**
 * Dynamically assigns the 4 structural futsal attacking roles (1=Safety, 2=Top Flank,
 * 3=Bottom Flank, 4=Depth/Pívot) to whichever players already occupy or cut toward
 * those spaces—removing rigid role lock-in so players circulate fluidly across lanes.
 */
export function assignDynamicAttackZones(params: {
  side: 'home' | 'away';
  ownPositions: { x: number; y: number }[];
  ownVelocities?: { vx: number; vy: number }[];
  chemistry?: number;
  ball: { x: number; y: number; ownerSlot: number };
  isPivotShape: boolean;
  formation?: FormationType | string;
  preferredRoleMap?: number[];
  oneTwoPasserSlot?: number | null;
  oneTwoSecs?: number;
  cierreSurgeSlot?: number | null;
  cierreSurgeSecs?: number;
  cierreSurgeLane?: DefenderRunLane;
}): number[] {
  const {
    side,
    ownPositions,
    ownVelocities,
    chemistry = 0.5,
    ball,
    isPivotShape,
    formation,
    preferredRoleMap,
    oneTwoPasserSlot = null,
    oneTwoSecs = 0,
    cierreSurgeSlot = null,
    cierreSurgeSecs = 0,
    cierreSurgeLane = 'none',
  } = params;
  const fmt = normalizeFutsalFormation(formation, isPivotShape);
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const toCanonVel = (v: { vx: number; vy: number }) =>
    side === 'home' ? v : { vx: -v.vx, vy: -v.vy };
  const lookahead = getChemistryLookaheadTicks(chemistry);
  const projectedOwn = ownPositions.map((pt, idx) => {
    const cPt = toCanon(pt);
    const v = idx > 0 && ownVelocities?.[idx] ? toCanonVel(ownVelocities[idx]!) : null;
    if (!v) return cPt;
    return {
      x: Math.max(48, Math.min(472, cPt.x + v.vx * lookahead)),
      y: Math.max(24, Math.min(236, cPt.y + v.vy * lookahead)),
    };
  });
  const canonBall = toCanon(ball);

  let zoneTargets: Record<number, { x: number; y: number }>;
  if (fmt === '1-2-2') {
    // 2-2 Square: staggered back-2 creators behind wide front-2 pair
    zoneTargets = {
      1: { x: Math.max(115, Math.min(290, canonBall.x - 52)), y: 72 },
      2: { x: Math.max(115, Math.min(290, canonBall.x - 52)), y: 188 },
      3: { x: Math.max(255, Math.min(404, canonBall.x + 82)), y: 38 },
      4: { x: Math.max(255, Math.min(404, canonBall.x + 82)), y: 222 },
    };
  } else if (fmt === '1-2-1-1') {
    // 2-1-1 Pyramid / Y-Shape: wide base defenders flanking central Enganche & high Pívot
    zoneTargets = {
      1: { x: Math.max(125, Math.min(295, canonBall.x - 36)), y: 44 },
      2: { x: Math.max(125, Math.min(295, canonBall.x - 36)), y: 216 },
      3: {
        x: Math.max(225, Math.min(348, canonBall.x + 32)),
        y: 130 + (canonBall.y < 130 ? 22 : -22),
      },
      4: {
        x: Math.max(295, Math.min(408, canonBall.x + 92)),
        y: 130 + (canonBall.y < 130 ? -24 : 24),
      },
    };
  } else if (fmt === '1-1-1-2') {
    // 1-1-2 Double-Pívot: single Fixo, central connector, dual high forwards
    zoneTargets = {
      1: {
        x: Math.max(105, Math.min(278, canonBall.x - 62)),
        y: 130 + (canonBall.y < 130 ? 34 : -34),
      },
      2: {
        x: Math.max(195, Math.min(336, canonBall.x + 18)),
        y: 130 + (canonBall.y < 130 ? -36 : 36),
      },
      3: { x: Math.max(285, Math.min(406, canonBall.x + 86)), y: 58 },
      4: { x: Math.max(285, Math.min(406, canonBall.x + 86)), y: 202 },
    };
  } else {
    // 1-1-2-1 Diamond (3-1)
    zoneTargets = {
      1: {
        x: Math.max(105, Math.min(285, canonBall.x - 56)),
        y: canonBall.y < 130 ? 174 : 86,
      },
      2: {
        x: Math.max(185, Math.min(358, canonBall.x + 28)),
        y: 32,
      },
      3: {
        x: Math.max(185, Math.min(358, canonBall.x + 28)),
        y: 228,
      },
      4: {
        x: Math.max(isPivotShape ? 290 : 255, Math.min(406, canonBall.x + 86)),
        y: canonBall.y < 130 ? 148 : 112,
      },
    };
  }

  return solveBestFourRolePerm(projectedOwn, zoneTargets, preferredRoleMap, 14, (s, r) => {
    let adj = 0;
    const isSafetyRole =
      fmt === '1-2-2' || fmt === '1-2-1-1' ? r === 1 || r === 2 : r === 1;
    if (s === ball.ownerSlot && canonBall.x > 295 && isSafetyRole) {
      adj += 45;
    }
    if (oneTwoSecs > 0 && oneTwoPasserSlot === s && (r === 4 || (fmt !== '1-1-2-1' && fmt !== '1-2-1-1' && r === 3))) {
      adj -= 54;
    }
    if (cierreSurgeSecs > 0 && cierreSurgeSlot === s) {
      const flankMatch =
        fmt === '1-1-2-1'
          ? r === 2 || r === 3
          : fmt === '1-2-2' || fmt === '1-1-1-2'
          ? r === 3 || r === 4
          : r === 3 || r === 4;
      if (cierreSurgeLane === 'flank' && flankMatch) adj -= 32;
      if (cierreSurgeLane !== 'flank' && (r === 4 || (fmt === '1-2-1-1' && r === 3))) adj -= 32;
    }
    return adj;
  });
}

/**
 * Dynamically assigns the 4 defensive zone roles by minimum transition distance
 * so defenders recover into the nearest zonal slot after attacking rotations.
 */
export function assignDynamicDefenseZones(params: {
  side: 'home' | 'away';
  ownPositions: { x: number; y: number }[];
  ownVelocities?: { vx: number; vy: number }[];
  chemistry?: number;
  ball: { x: number; y: number };
  tactic: TacticalStyle | string;
  formation?: FormationType | string;
  preferredRoleMap?: number[];
}): number[] {
  const {
    side,
    ownPositions,
    ownVelocities,
    chemistry = 0.5,
    ball,
    tactic,
    formation,
    preferredRoleMap,
  } = params;
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const toCanonVel = (v: { vx: number; vy: number }) =>
    side === 'home' ? v : { vx: -v.vx, vy: -v.vy };
  const defLookahead = getChemistryLookaheadTicks(chemistry) * 0.85;
  const projectedOwn = ownPositions.map((pt, idx) => {
    const cPt = toCanon(pt);
    const v = idx > 0 && ownVelocities?.[idx] ? toCanonVel(ownVelocities[idx]!) : null;
    if (!v) return cPt;
    return {
      x: Math.max(48, Math.min(472, cPt.x + v.vx * defLookahead)),
      y: Math.max(24, Math.min(236, cPt.y + v.vy * defLookahead)),
    };
  });
  const canonBall = toCanon(ball);
  const shiftY = Math.max(-28, Math.min(28, (canonBall.y - 130) * 0.3));

  let zoneTargets: Record<number, { x: number; y: number }>;
  if (formation === undefined) {
    zoneTargets =
      tactic === 'Counter'
        ? {
            1: { x: 82, y: 82 + shiftY },
            2: { x: 82, y: 178 + shiftY },
            3: { x: 142, y: 68 + shiftY },
            4: { x: 142, y: 192 + shiftY },
          }
        : {
            1: { x: Math.max(84, canonBall.x - 110), y: 130 + shiftY * 0.5 },
            2: { x: Math.max(120, canonBall.x - 45), y: 62 + shiftY },
            3: { x: Math.max(120, canonBall.x - 45), y: 198 + shiftY },
            4: { x: Math.max(155, canonBall.x + 10), y: 130 + shiftY * 0.6 },
          };
  } else {
    const fmt = normalizeFutsalFormation(formation);
    const depthShift = tactic === 'Counter' ? -32 : 0;
    if (fmt === '1-2-2') {
      zoneTargets = {
        1: { x: Math.max(72, 104 + depthShift), y: 82 + shiftY },
        2: { x: Math.max(72, 104 + depthShift), y: 178 + shiftY },
        3: { x: Math.max(124, 172 + depthShift), y: 68 + shiftY },
        4: { x: Math.max(124, 172 + depthShift), y: 192 + shiftY },
      };
    } else if (fmt === '1-2-1-1') {
      zoneTargets = {
        1: { x: Math.max(76, 98 + depthShift * 0.6), y: 130 + shiftY * 0.45 },
        2: { x: Math.max(114, 152 + depthShift * 0.8), y: 130 + shiftY * 0.6 },
        3: { x: Math.max(145, 206 + depthShift), y: 64 + shiftY },
        4: { x: Math.max(145, 206 + depthShift), y: 196 + shiftY },
      };
    } else if (fmt === '1-1-1-2') {
      zoneTargets = {
        1: { x: Math.max(78, 104 + depthShift * 0.6), y: 130 + shiftY * 0.45 },
        2: { x: Math.max(118, 162 + depthShift * 0.85), y: 130 + shiftY * 0.6 },
        3: {
          x: Math.max(140, 192 + depthShift),
          y: canonBall.y < 130 ? 74 + shiftY * 0.5 : 186 + shiftY * 0.5,
        },
        4: {
          x: Math.max(156, (tactic === 'Counter' ? 172 : 226) + depthShift * 0.6),
          y: canonBall.y < 130 ? 186 : 74,
        },
      };
    } else {
      // '1-1-2-1'
      zoneTargets = {
        1: { x: Math.max(82, canonBall.x - 110 + depthShift * 0.5), y: 130 + shiftY * 0.5 },
        2: { x: Math.max(116, canonBall.x - 45 + depthShift * 0.8), y: 62 + shiftY },
        3: { x: Math.max(116, canonBall.x - 45 + depthShift * 0.8), y: 198 + shiftY },
        4: { x: Math.max(148, canonBall.x + 10 + depthShift), y: 130 + shiftY * 0.6 },
      };
    }
  }

  return solveBestFourRolePerm(projectedOwn, zoneTargets, preferredRoleMap, 16);
}

/**
 * Dynamically pairs the 4 defending outfielders to the 4 attacking outfielders
 * ("cambios de marca") by minimum goal-side transition cost, using hysteresis
 * so man-markers smoothly pass off crossing cutters instead of chasing across court.
 */
export function assignDynamicManMarks(params: {
  side: 'home' | 'away';
  defPositions: { x: number; y: number }[];
  atkPositions: { x: number; y: number }[];
  atkVelocities?: { vx: number; vy: number }[];
  ball: { x: number; y: number; ownerSlot: number };
  preferredMarkMap?: number[];
}): number[] {
  const {
    side,
    defPositions,
    atkPositions,
    atkVelocities,
    ball,
    preferredMarkMap,
  } = params;
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const toCanonVel = (v: { vx: number; vy: number }) =>
    side === 'home' ? v : { vx: -v.vx, vy: -v.vy };
  const canonDef = defPositions.map(toCanon);
  const markTargets: Record<number, { x: number; y: number }> = {};
  const projAtkX: Record<number, number> = {};

  for (let a = 1; a <= 4; a++) {
    const rawAtk = toCanon(atkPositions[a] ?? { x: 260, y: 130 });
    const vel = atkVelocities?.[a]
      ? toCanonVel(atkVelocities[a]!)
      : { vx: 0, vy: 0 };
    const px = Math.max(48, Math.min(472, rawAtk.x + vel.vx * 5));
    const py = Math.max(24, Math.min(236, rawAtk.y + vel.vy * 5));
    projAtkX[a] = px;
    const goalSideGap = a === ball.ownerSlot ? 24 : 36;
    markTargets[a] = { x: Math.max(54, px - goalSideGap), y: py };
  }

  return solveBestFourRolePerm(
    canonDef,
    markTargets,
    preferredMarkMap,
    20,
    (defSlot, atkSlot) => {
      const defP = canonDef[defSlot]!;
      const atkX = projAtkX[atkSlot] ?? 260;
      // Penalize assigning a defender who is already beaten ball-side behind the attacker
      return defP.x > atkX + 12 ? 40 : 0;
    }
  );
}

/**
 * Detects an own-half touchline/corner pressing trap and assigns the 3 off-ball
 * outfielders into an immediate release triangle (ball-side angle, central bounce, weak stretch).
 */
export function detectTouchlineTrapEscape(params: {
  side: 'home' | 'away';
  ball: { x: number; y: number; ownerSlot: number; mode: string };
  ownPositions: { x: number; y: number }[];
  oppPositions: { x: number; y: number }[];
  counterBreakSecs?: number;
}): TouchlineTrapEscapeState {
  const { side, ball, ownPositions, oppPositions, counterBreakSecs = 0 } = params;
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonBall = toCanon(ball);

  let minPresserDist = Infinity;
  let nearestPresserCanon: { x: number; y: number } | null = null;
  for (let i = 1; i < oppPositions.length; i++) {
    const opp = toCanon(oppPositions[i]!);
    const d = Math.hypot(opp.x - canonBall.x, opp.y - canonBall.y);
    if (d < minPresserDist) {
      minPresserDist = d;
      nearestPresserCanon = opp;
    }
  }

  const active =
    ball.mode === 'carry' &&
    ball.ownerSlot > 0 &&
    counterBreakSecs <= 0 &&
    canonBall.x < 215 &&
    Math.abs(canonBall.y - 130) >= 58 &&
    minPresserDist <= 48;

  if (!active) {
    return {
      active: false,
      minPresserDist,
      nearestPresserCanon,
      ballSideSlot: null,
      bounceSlot: null,
      weakStretchSlot: null,
    };
  }

  const canonOwn = ownPositions.map(toCanon);
  const offBallSlots = [1, 2, 3, 4].filter(
    (s) => s !== ball.ownerSlot && canonOwn[s] !== undefined
  );
  if (offBallSlots.length === 0) {
    return {
      active: false,
      minPresserDist,
      nearestPresserCanon,
      ballSideSlot: null,
      bounceSlot: null,
      weakStretchSlot: null,
    };
  }

  let ballSideSlot = offBallSlots[0]!;
  let bestBallSideScore = Infinity;
  for (const s of offBallSlots) {
    const p = canonOwn[s]!;
    const sameHalfTie = (p.y < 130) === (canonBall.y < 130) ? -8 : 0;
    const score = Math.hypot(p.x - canonBall.x, p.y - canonBall.y) + sameHalfTie;
    if (score < bestBallSideScore) {
      bestBallSideScore = score;
      ballSideSlot = s;
    }
  }

  const remaining = offBallSlots.filter((s) => s !== ballSideSlot);
  let bounceSlot: number | null = null;
  let weakStretchSlot: number | null = null;
  if (remaining.length > 0) {
    const bounceHubX = Math.max(108, canonBall.x + 28);
    bounceSlot = remaining[0]!;
    let bestHubDist = Infinity;
    for (const s of remaining) {
      const p = canonOwn[s]!;
      const d = Math.hypot(p.x - bounceHubX, p.y - 130);
      if (d < bestHubDist) {
        bestHubDist = d;
        bounceSlot = s;
      }
    }
    weakStretchSlot = remaining.find((s) => s !== bounceSlot) ?? null;
  }

  return {
    active: true,
    minPresserDist,
    nearestPresserCanon,
    ballSideSlot,
    bounceSlot,
    weakStretchSlot,
  };
}

/**
 * Computes coordinated off-ball support coordinates during an own-half touchline trap
 * so a cornered carrier always has a clean cover-shadow-escaping triangle + GK outlet.
 */
export function computeTrapEscapeTarget(params: {
  side: 'home' | 'away';
  slotIdx: number;
  ball: { x: number; y: number; ownerSlot: number; mode: string };
  ownPositions: { x: number; y: number }[];
  oppPositions: { x: number; y: number }[];
  trapState?: TouchlineTrapEscapeState;
}): { targetX: number; targetY: number; speedMult: number } | null {
  const { side, slotIdx, ball, ownPositions, oppPositions, trapState } = params;
  const trap =
    trapState ??
    detectTouchlineTrapEscape({
      side,
      ball,
      ownPositions,
      oppPositions,
    });
  if (!trap.active || slotIdx === ball.ownerSlot || slotIdx === 0) {
    return null;
  }

  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const toWorld = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonBall = toCanon(ball);
  const canonOpp = oppPositions.map(toCanon);
  const canonOppOutfield = canonOpp.slice(1);
  const sideSign = canonBall.y < 130 ? -1 : 1;

  let canonTarget: { x: number; y: number };
  let speedMult = 1.18;

  if (slotIdx === trap.ballSideSlot) {
    const candidates = [
      {
        x: Math.min(268, canonBall.x + 76),
        y: sideSign < 0 ? 34 : 226,
      },
      {
        x: Math.min(256, canonBall.x + 62),
        y: 130 + sideSign * 44,
      },
      {
        x: Math.max(84, canonBall.x - 42),
        y: 130 + sideSign * 36,
      },
    ];
    let bestCand = candidates[0]!;
    let bestScore = -Infinity;
    for (const c of candidates) {
      const laneOpen = !isPassLaneBlocked(
        canonBall.x,
        canonBall.y,
        c.x,
        c.y,
        canonOppOutfield,
        16
      );
      const laneMargin = Math.min(
        48,
        computePassLaneMargin(
          canonBall.x,
          canonBall.y,
          c.x,
          c.y,
          canonOppOutfield
        )
      );
      let minOpp = Infinity;
      for (const opp of canonOppOutfield) {
        const d = Math.hypot(c.x - opp.x, c.y - opp.y);
        if (d < minOpp) minOpp = d;
      }
      const dBall = Math.hypot(c.x - canonBall.x, c.y - canonBall.y);
      const distBonus =
        dBall >= 62 && dBall <= 105 ? 24 : -Math.abs(dBall - 82) * 0.4;
      let coverShadowPenalty = 0;
      if (trap.nearestPresserCanon && dBall > 8) {
        const ux = (c.x - canonBall.x) / dBall;
        const uy = (c.y - canonBall.y) / dBall;
        const proj =
          (trap.nearestPresserCanon.x - canonBall.x) * ux +
          (trap.nearestPresserCanon.y - canonBall.y) * uy;
        if (proj > 4 && proj < dBall - 4) {
          const perpDist = Math.hypot(
            trap.nearestPresserCanon.x - (canonBall.x + ux * proj),
            trap.nearestPresserCanon.y - (canonBall.y + uy * proj)
          );
          if (perpDist < 22) coverShadowPenalty = 48;
        }
      }
      const score =
        (laneOpen ? 65 : -50) +
        laneMargin * 1.1 +
        Math.min(64, minOpp) +
        distBonus -
        coverShadowPenalty;
      if (score > bestScore) {
        bestScore = score;
        bestCand = c;
      }
    }
    if (
      isPassLaneBlocked(
        canonBall.x,
        canonBall.y,
        bestCand.x,
        bestCand.y,
        canonOppOutfield,
        16
      )
    ) {
      bestCand = unmarkToOpenPassingLane(canonBall, bestCand, canonOpp, 16);
    }
    canonTarget = bestCand;
    speedMult = 1.24;
  } else if (slotIdx === trap.bounceSlot) {
    const base = {
      x: Math.max(115, Math.min(248, canonBall.x + 26)),
      y: 130 - sideSign * 14,
    };
    canonTarget = unmarkToOpenPassingLane(canonBall, base, canonOpp, 16);
    speedMult = 1.18;
  } else if (slotIdx === trap.weakStretchSlot) {
    canonTarget = {
      x: Math.max(210, Math.min(318, canonBall.x + 115)),
      y: sideSign < 0 ? 222 : 38,
    };
    speedMult = 1.12;
  } else {
    return null;
  }

  const worldPt = toWorld(canonTarget);
  return {
    targetX: worldPt.x,
    targetY: worldPt.y,
    speedMult,
  };
}

/**
 * Chooses whether an attacking defender (Cierre) should surge through the central
 * corridor ('middle') or overlap along the open weak-side touchline ('flank').
 */
export function chooseDefenderRunLane(params: {
  side: 'home' | 'away';
  runnerPos: { x: number; y: number };
  ballPos: { x: number; y: number };
  oppPositions: { x: number; y: number }[];
  ownPositions: { x: number; y: number }[];
  defTactic: TacticalStyle | string;
}): DefenderRunLane {
  const { side, runnerPos, ballPos, oppPositions, ownPositions, defTactic } =
    params;
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonRunner = toCanon(runnerPos);
  const canonBall = toCanon(ballPos);
  const canonOpp = oppPositions.slice(1).map(toCanon);
  const canonOwn = ownPositions.slice(1).map(toCanon);

  const midTarget = {
    x: Math.min(362, Math.max(236, canonBall.x + 74)),
    y: 130 + (canonBall.y < 130 ? 22 : -22),
  };
  const flankTarget = {
    x: Math.min(376, Math.max(252, canonBall.x + 86)),
    y: canonBall.y < 130 ? 226 : 34,
  };

  const evalTarget = (target: { x: number; y: number }) => {
    let minOpp = Infinity;
    for (const opp of canonOpp) {
      const d = Math.hypot(target.x - opp.x, target.y - opp.y);
      if (d < minOpp) minOpp = d;
    }
    let minMate = Infinity;
    for (const mate of canonOwn) {
      if (Math.hypot(mate.x - canonRunner.x, mate.y - canonRunner.y) < 10) {
        continue;
      }
      const d = Math.hypot(target.x - mate.x, target.y - mate.y);
      if (d < minMate) minMate = d;
    }
    const laneOpen = !isPassLaneBlocked(
      canonBall.x,
      canonBall.y,
      target.x,
      target.y,
      canonOpp,
      14
    );
    return (
      Math.min(minOpp, 68) * 1.2 +
      Math.min(minMate, 65) * 0.85 +
      (laneOpen ? 44 : -24)
    );
  };

  let midScore = evalTarget(midTarget);
  let flankScore = evalTarget(flankTarget);

  // When the ball sits wide on a touchline, defenders shift ball-side and open the central gap.
  const midLaneOpen = !isPassLaneBlocked(
    canonBall.x,
    canonBall.y,
    midTarget.x,
    midTarget.y,
    canonOpp,
    14
  );
  if (Math.abs(canonBall.y - 130) >= 50 && midLaneOpen) {
    midScore += 18;
  }
  if (defTactic === 'Counter' && Math.abs(canonBall.y - 130) < 40) {
    flankScore += 6;
  }
  const matesNearWings = canonOwn.filter(
    (m) =>
      Math.hypot(m.x - canonRunner.x, m.y - canonRunner.y) >= 10 &&
      (m.y < 62 || m.y > 198)
  ).length;
  if (matesNearWings >= 2) {
    midScore += 8;
  }

  return flankScore > midScore ? 'flank' : 'middle';
}

/**
 * Coordinates the 3 off-ball attacking outfielders into complementary roles
 * ('safety' behind/beside ball, 'rupture' attacking depth, 'width' stretching far flank).
 */
export function assignOffBallIntents(params: {
  ballOwnerSlot: number;
  roleMap: number[];
  isPivotShape: boolean;
  oneTwoSecs: number;
  oneTwoPasserSlot: number | null;
  canonOwnPos: { x: number; y: number }[];
  cierreSurgeSlot?: number | null;
  cierreSurgeSecs?: number;
  formation?: FormationType | string;
}): Record<number, OffBallIntent> {
  const {
    ballOwnerSlot,
    roleMap,
    isPivotShape,
    oneTwoSecs,
    oneTwoPasserSlot,
    canonOwnPos,
    cierreSurgeSlot = null,
    cierreSurgeSecs = 0,
    formation,
  } = params;
  const fmt = normalizeFutsalFormation(formation, isPivotShape);

  const offBallSlots = [1, 2, 3, 4].filter((s) => s !== ballOwnerSlot);
  const intents: Record<number, OffBallIntent> = {};
  if (offBallSlots.length === 0) return intents;

  let ruptureSlot: number | undefined;
  if (
    cierreSurgeSecs > 0 &&
    cierreSurgeSlot !== null &&
    cierreSurgeSlot !== ballOwnerSlot &&
    offBallSlots.includes(cierreSurgeSlot)
  ) {
    ruptureSlot = cierreSurgeSlot;
  } else if (
    oneTwoSecs > 0 &&
    oneTwoPasserSlot !== null &&
    oneTwoPasserSlot !== ballOwnerSlot &&
    offBallSlots.includes(oneTwoPasserSlot)
  ) {
    ruptureSlot = oneTwoPasserSlot;
  } else if (fmt === '1-1-2-1' || fmt === '1-2-1-1') {
    ruptureSlot = offBallSlots.find((s) => (roleMap[s] ?? s) === 4);
  } else {
    // '1-1-1-2' or '1-2-2': pick most advanced of the front pair (roles 3 & 4)
    const frontCandidates = offBallSlots.filter((s) => (roleMap[s] ?? s) >= 3);
    if (frontCandidates.length > 0) {
      ruptureSlot = frontCandidates.reduce((best, s) =>
        (canonOwnPos[s]?.x ?? 0) > (canonOwnPos[best]?.x ?? 0) ? s : best
      , frontCandidates[0]!);
    }
  }
  if (ruptureSlot === undefined) {
    ruptureSlot = offBallSlots.reduce((best, s) =>
      (canonOwnPos[s]?.x ?? 0) > (canonOwnPos[best]?.x ?? 0) ? s : best
    , offBallSlots[0]!);
  }
  intents[ruptureSlot] = 'rupture';

  const remainingAfterRupture = offBallSlots.filter((s) => s !== ruptureSlot);
  if (remainingAfterRupture.length > 0) {
    let safetySlot: number | undefined;
    if (fmt === '1-2-1-1' || fmt === '1-2-2') {
      const backCandidates = remainingAfterRupture.filter((s) => (roleMap[s] ?? s) <= 2);
      if (backCandidates.length > 0) {
        safetySlot = backCandidates.reduce((best, s) =>
          (canonOwnPos[s]?.x ?? Infinity) < (canonOwnPos[best]?.x ?? Infinity) ? s : best
        , backCandidates[0]!);
      }
    } else {
      safetySlot = remainingAfterRupture.find((s) => (roleMap[s] ?? s) === 1);
    }
    if (safetySlot === undefined) {
      safetySlot = remainingAfterRupture.reduce((best, s) =>
        (canonOwnPos[s]?.x ?? Infinity) < (canonOwnPos[best]?.x ?? Infinity) ? s : best
      , remainingAfterRupture[0]!);
    }
    intents[safetySlot] = 'safety';

    for (const s of remainingAfterRupture) {
      if (s !== safetySlot) {
        intents[s] = 'width';
      }
    }
  }

  return intents;
}

/**
 * Evaluates a candidate off-ball pocket in canonical left-to-right attacking space
 * using passing-lane clarity, Voronoi margin, defender velocity contrapié,
 * teammate target reservation, and intent-specific threat value.
 */
export function scoreOffBallSpace(params: {
  cand: { x: number; y: number };
  runnerPos: { x: number; y: number };
  anchorTarget: { x: number; y: number };
  ballPos: { x: number; y: number };
  oppPositions: { x: number; y: number }[];
  oppVelocities?: { vx: number; vy: number }[];
  claimedTargets: { x: number; y: number }[];
  intent: OffBallIntent;
  prevTarget?: { x: number; y: number } | null;
  minClearance?: number;
}): number {
  const {
    cand,
    runnerPos,
    anchorTarget,
    ballPos,
    oppPositions,
    oppVelocities,
    claimedTargets,
    intent,
    prevTarget,
    minClearance = 18,
  } = params;

  const clear = !isPassLaneBlocked(
    ballPos.x,
    ballPos.y,
    cand.x,
    cand.y,
    oppPositions,
    minClearance
  );
  let score = clear ? 140 : -40;

  const distBall = Math.hypot(cand.x - ballPos.x, cand.y - ballPos.y);
  if (distBall < 55) {
    score -= (55 - distBall) * 2.2;
  } else if (distBall <= 215) {
    score += 24;
  } else if (distBall > 250) {
    score -= (distBall - 250) * 0.8;
  }

  let minDefDist = Infinity;
  let markerIdx = -1;
  let minMarkerToRunner = Infinity;
  for (let i = 1; i < oppPositions.length; i++) {
    const opp = oppPositions[i]!;
    const dc = Math.hypot(cand.x - opp.x, cand.y - opp.y);
    if (dc < minDefDist) minDefDist = dc;
    const dr = Math.hypot(runnerPos.x - opp.x, runnerPos.y - opp.y);
    if (dr < minMarkerToRunner) {
      minMarkerToRunner = dr;
      markerIdx = i;
    }
  }
  if (!Number.isFinite(minDefDist)) minDefDist = 95;

  const runnerDist = Math.hypot(cand.x - runnerPos.x, cand.y - runnerPos.y);
  const runnerPenaltyScale = intent === 'safety' ? 0.4 : 0.2;
  const voronoi = Math.min(95, minDefDist) - Math.min(90, runnerDist) * runnerPenaltyScale;
  score += voronoi * 1.55;
  if (minDefDist < 24) {
    score -= 90;
  }

  // Defender momentum contrapié & 10-tick lookahead separation
  if (markerIdx >= 1 && oppPositions[markerIdx] && oppVelocities?.[markerIdx]) {
    const opp = oppPositions[markerIdx]!;
    const mv = oppVelocities[markerIdx]!;
    const mSpeed = Math.hypot(mv.vx, mv.vy);
    if (mSpeed > 0.25 && runnerDist > 4) {
      const mvx = mv.vx / mSpeed;
      const mvy = mv.vy / mSpeed;
      const rx = (cand.x - runnerPos.x) / runnerDist;
      const ry = (cand.y - runnerPos.y) / runnerDist;
      const align = mvx * rx + mvy * ry;
      score += -align * 34;
    }
    const projX = opp.x + mv.vx * 10;
    const projY = opp.y + mv.vy * 10;
    score += Math.min(70, Math.hypot(cand.x - projX, cand.y - projY)) * 0.45;
  }

  // Teammate reservation, pass corridor clearance & anti-3-in-a-line staggering
  let sameYAsBallAndMate = 0;
  for (let i = 0; i < claimedTargets.length; i++) {
    const claimed = claimedTargets[i]!;
    const d = Math.hypot(cand.x - claimed.x, cand.y - claimed.y);
    if (d < 82) {
      score -= (82 - d) * 2.4;
    }
    if (Math.abs(cand.y - claimed.y) < 34) {
      score -= 48;
      if (Math.abs(ballPos.y - claimed.y) < 42) {
        sameYAsBallAndMate += 1;
      }
    }
    if (isPassLaneBlocked(ballPos.x, ballPos.y, claimed.x, claimed.y, [cand], 16)) {
      score -= 45;
    }
  }
  if (sameYAsBallAndMate > 0 && Math.abs(cand.y - ballPos.y) < 38) {
    // Prevent 3 attackers lining up along the exact same touchline corridor
    score -= 145;
  } else {
    const offBallYPeers = [ballPos.y, ...claimedTargets.map((c) => c.y)];
    let createsThreeInBand = false;
    for (let a = 0; a < offBallYPeers.length && !createsThreeInBand; a++) {
      for (let b = a + 1; b < offBallYPeers.length; b++) {
        const yMin = Math.min(cand.y, offBallYPeers[a]!, offBallYPeers[b]!);
        const yMax = Math.max(cand.y, offBallYPeers[a]!, offBallYPeers[b]!);
        if (yMax - yMin < 38) {
          createsThreeInBand = true;
          break;
        }
      }
    }
    if (createsThreeInBand) {
      score -= 135;
    }
  }

  // Anchor cohesion & continuity hysteresis (lighter for rupture/width so attackers burst into open space)
  score -=
    Math.hypot(cand.x - anchorTarget.x, cand.y - anchorTarget.y) *
    (intent === 'safety' ? 0.28 : 0.14);
  if (prevTarget && Math.hypot(cand.x - prevTarget.x, cand.y - prevTarget.y) <= 22) {
    score += intent === 'safety' ? 14 : 6;
  }

  // Intent & spatial threat value (keep diagonal futsal triangles when ball is wide)
  const ballWide = Math.abs(ballPos.y - 130) >= 52;
  if (intent === 'safety') {
    score += cand.x <= ballPos.x + 25 ? 26 : -(cand.x - ballPos.x - 25) * 0.45;
    if (distBall >= 65 && distBall <= 155) {
      score += 20;
    }
    if (ballWide) {
      const yDiagSep = Math.abs(cand.y - ballPos.y);
      if (yDiagSep >= 48) {
        score += 32;
      } else if (yDiagSep < 28) {
        score -= 42;
      }
    }
  } else if (intent === 'rupture') {
    score += (cand.x - 160) * 0.24;
    if (cand.x > ballPos.x + 35) score += 22;
    if (cand.x >= 355 && Math.abs(cand.y - 130) <= 95) score += 16;
    if (
      cand.x >= 355 &&
      Math.abs(cand.y - 130) <= 58 &&
      !isPassLaneBlocked(
        cand.x,
        cand.y,
        502,
        130,
        oppPositions.slice(1),
        14
      )
    ) {
      score += 26;
    }
    if (ballWide && Math.abs(cand.y - 130) <= 68) {
      score += 18;
    }
  } else {
    // 'width'
    score += Math.abs(cand.y - 130) * 0.45;
    if ((cand.y - 130) * (ballPos.y - 130) < 0) {
      score += 28;
      if (
        ballPos.x >= 340 &&
        Math.abs(ballPos.y - 130) >= 54 &&
        cand.x >= 355 &&
        Math.abs(cand.y - 130) >= 52 &&
        Math.abs(cand.y - 130) <= 95
      ) {
        score += 22;
      }
    }
  }

  return score;
}

/**
 * Samples 13 tactical candidates around an off-ball attacker's anchor and picks
 * the highest-scoring open futsal pocket via `scoreOffBallSpace`.
 */
export function findBestOffBallPocket(params: {
  runnerPos: { x: number; y: number };
  anchorTarget: { x: number; y: number };
  ballPos: { x: number; y: number };
  oppPositions: { x: number; y: number }[];
  oppVelocities?: { vx: number; vy: number }[];
  claimedTargets: { x: number; y: number }[];
  intent: OffBallIntent;
  prevTarget?: { x: number; y: number } | null;
  minClearance?: number;
  minClampX?: number;
}): { x: number; y: number } {
  const {
    runnerPos,
    anchorTarget,
    ballPos,
    oppPositions,
    oppVelocities,
    claimedTargets,
    intent,
    prevTarget,
    minClearance = 18,
    minClampX = 48,
  } = params;

  const clampPt = (x: number, y: number) => ({
    x: Math.max(minClampX, Math.min(416, x)),
    y: Math.max(26, Math.min(234, y)),
  });

  let nearestMarker: { x: number; y: number } = oppPositions[1] ?? {
    x: anchorTarget.x + 30,
    y: anchorTarget.y,
  };
  let bestMarkerD = Infinity;
  for (let i = 1; i < oppPositions.length; i++) {
    const opp = oppPositions[i]!;
    const d = Math.hypot(opp.x - runnerPos.x, opp.y - runnerPos.y);
    if (d < bestMarkerD) {
      bestMarkerD = d;
      nearestMarker = opp;
    }
  }
  const awayY = runnerPos.y >= nearestMarker.y ? 1 : -1;

  const clampedAnchor = clampPt(anchorTarget.x, anchorTarget.y);
  const candidates: { cand: { x: number; y: number }; bonus: number }[] = [
    { cand: clampedAnchor, bonus: 8 },
    { cand: clampPt(anchorTarget.x + 42, anchorTarget.y), bonus: 0 },
    { cand: clampPt(anchorTarget.x - 42, anchorTarget.y), bonus: 0 },
    { cand: clampPt(anchorTarget.x, anchorTarget.y + 44), bonus: 0 },
    { cand: clampPt(anchorTarget.x, anchorTarget.y - 44), bonus: 0 },
    { cand: clampPt(anchorTarget.x + 34, anchorTarget.y + 38), bonus: 0 },
    { cand: clampPt(anchorTarget.x + 34, anchorTarget.y - 38), bonus: 0 },
    { cand: clampPt(anchorTarget.x - 34, anchorTarget.y + 38), bonus: 0 },
    { cand: clampPt(anchorTarget.x - 34, anchorTarget.y - 38), bonus: 0 },
    { cand: clampPt(anchorTarget.x, 28), bonus: 0 },
    { cand: clampPt(anchorTarget.x, 232), bonus: 0 },
    { cand: clampPt(Math.max(anchorTarget.x + 48, ballPos.x + 88), 28), bonus: 4 },
    { cand: clampPt(Math.max(anchorTarget.x + 48, ballPos.x + 88), 232), bonus: 4 },
    {
      cand: clampPt(
        Math.max(365, ballPos.x + 96),
        runnerPos.y <= 130 ? 32 : 228
      ),
      bonus: 2,
    },
    {
      cand: clampPt(
        Math.max(anchorTarget.x + 28, ballPos.x + 56),
        ballPos.y <= 130 ? 156 : 104
      ),
      bonus: 0,
    },
    {
      cand: clampPt(
        Math.max(165, ballPos.x - 42),
        ballPos.y <= 130 ? 164 : 96
      ),
      bonus: 0,
    },
    { cand: clampPt(runnerPos.x + 56, runnerPos.y + awayY * 28), bonus: 0 },
    {
      cand: clampPt(
        (ballPos.x + runnerPos.x) * 0.5,
        runnerPos.y + (runnerPos.y <= 130 ? -36 : 36)
      ),
      bonus: 0,
    },
    ...(ballPos.x >= 265
      ? [
          {
            cand: clampPt(
              Math.max(356, Math.min(406, ballPos.x + 28)),
              ballPos.y <= 130 ? 148 : 112
            ),
            bonus: 2,
          },
          {
            cand: clampPt(
              Math.max(384, ballPos.x + 48),
              ballPos.y <= 130 ? 174 : 86
            ),
            bonus: 2,
          },
        ]
      : []),
  ];

  let bestCand = clampedAnchor;
  let bestScore = -Infinity;
  for (let i = 0; i < candidates.length; i++) {
    const item = candidates[i]!;
    const total =
      scoreOffBallSpace({
        cand: item.cand,
        runnerPos,
        anchorTarget: clampedAnchor,
        ballPos,
        oppPositions,
        oppVelocities,
        claimedTargets,
        intent,
        prevTarget,
        minClearance,
      }) + item.bonus;
    if (total > bestScore) {
      bestScore = total;
      bestCand = item.cand;
    }
  }

  return bestCand;
}

/**
 * Coordinates the second forward (or opposite attacker when the sole pivot breaks through)
 * to sprint toward the opposite back post for a tap-in once a teammate beats her marker
 * or drives deep down a flank in the attacking third.
 */
export function computeFarPostTapInTarget(params: {
  side: 'home' | 'away';
  slotIdx: number;
  activeRole: number;
  formation?: FormationType | string;
  isPivotShape?: boolean;
  ball: { x: number; y: number; ownerSlot: number; mode: string };
  ownPositions: { x: number; y: number }[];
  oppPositions: { x: number; y: number }[];
  roleMap: number[];
  carrierDribbleIntent?: DribbleIntent;
}): { targetX: number; targetY: number; speedMult: number } | null {
  const {
    side,
    slotIdx,
    formation,
    isPivotShape,
    ball,
    ownPositions,
    oppPositions,
    roleMap,
    carrierDribbleIntent = 'none',
  } = params;
  if (
    ball.ownerSlot <= 0 ||
    slotIdx === ball.ownerSlot ||
    (ball.mode !== 'carry' && ball.mode !== 'pass')
  ) {
    return null;
  }

  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonBall = toCanon(ball);
  if (canonBall.x < 318 || Math.abs(canonBall.y - 130) < 22) return null;

  const canonOwn = ownPositions.map(toCanon);
  const canonOpp = oppPositions.map(toCanon);

  let hasTightFrontalMarker = false;
  let hasBeatenDefenderBehind = false;
  for (let k = 1; k < canonOpp.length; k++) {
    const opp = canonOpp[k]!;
    if (
      opp.x >= canonBall.x - 4 &&
      Math.abs(opp.y - canonBall.y) <= 32 &&
      Math.hypot(opp.x - canonBall.x, opp.y - canonBall.y) <= 26
    ) {
      hasTightFrontalMarker = true;
    }
    if (
      opp.x >= canonBall.x - 45 &&
      opp.x < canonBall.x - 4 &&
      Math.abs(opp.y - canonBall.y) <= 44
    ) {
      hasBeatenDefenderBehind = true;
    }
  }
  const hasBrokenThrough =
    !hasTightFrontalMarker &&
    (carrierDribbleIntent === 'take_on_1v1' ||
      (hasBeatenDefenderBehind && canonBall.x >= 320) ||
      canonBall.x >= 336);
  if (!hasBrokenThrough) return null;

  const fmt = normalizeFutsalFormation(formation, isPivotShape);
  if (
    fmt === '1-1-2-1' &&
    !hasBeatenDefenderBehind &&
    carrierDribbleIntent !== 'take_on_1v1' &&
    canonBall.x < 362
  ) {
    return null;
  }
  const weakAlaRole = canonBall.y < 130 ? 3 : 2;
  const isTwoFwdFmt = fmt === '1-2-2' || fmt === '1-1-1-2';
  const farSideTwoFwdRole = canonBall.y < 130 ? 4 : 3;

  let bestSlot: number | null = null;
  let bestScore = -Infinity;
  for (let k = 1; k <= 4; k++) {
    if (k === ball.ownerSlot) continue;
    const r = roleMap[k] ?? k;
    const p = canonOwn[k];
    if (!p) continue;
    if (r === 1 && p.x < 300) continue;
    let roleBonus = 0;
    if (fmt === '1-1-2-1') {
      roleBonus = r === weakAlaRole ? 160 : r === 4 || r === 2 || r === 3 ? 80 : 0;
    } else if (isTwoFwdFmt) {
      roleBonus = r === 3 || r === 4 ? 140 + (r === farSideTwoFwdRole ? 30 : 0) : r === 2 ? 65 : 0;
    } else {
      roleBonus = r === 4 ? 140 : r === 2 || r === 3 ? 65 : 0;
    }
    const oppSideBonus =
      (canonBall.y < 130 && p.y >= 115) || (canonBall.y >= 130 && p.y <= 145)
        ? 25
        : 0;
    const score = roleBonus + oppSideBonus + p.x * 0.4;
    if (score > bestScore) {
      bestScore = score;
      bestSlot = k;
    }
  }
  if (slotIdx !== bestSlot) return null;

  const farPostY = canonBall.y < 130 ? 156 : 104;
  const farPostX = Math.min(436, Math.max(384, canonBall.x + 26));
  return {
    targetX: side === 'home' ? farPostX : 520 - farPostX,
    targetY: side === 'home' ? farPostY : 260 - farPostY,
    speedMult: 1.26,
  };
}

/**
 * Computes an angled final-third carry destination in canonical home coordinates (`0..520, 0..260`)
 * so attackers curve around the nearest blocker and away from the GK's shade to open a shooting
 * angle instead of beelining straight into `(408, 130)`.
 */
export function computeAngledAttackTarget(params: {
  canonPos: { x: number; y: number };
  canonOppArr: { x: number; y: number }[];
  isThrough1v1: boolean;
}): { targetX: number; targetY: number } {
  const { canonPos, canonOppArr, isThrough1v1 } = params;
  const gkPos = canonOppArr[0] ?? { x: 484, y: 130 };
  const targetX = Math.min(
    422,
    Math.max(canonPos.x + 28, isThrough1v1 ? 416 : 408)
  );

  const candidateYs = [90, 110, 130, 150, 170];
  let bestY = 130 + (canonPos.y - 130) * 0.45;
  let bestScore = -Infinity;

  for (const cy of candidateYs) {
    const gkAngleSep = Math.min(52, Math.abs(cy - gkPos.y));
    let minGoalSideDef = Infinity;
    for (let k = 1; k < canonOppArr.length; k++) {
      const opp = canonOppArr[k]!;
      if (opp.x < canonPos.x - 10) continue;
      const d = Math.hypot(targetX - opp.x, cy - opp.y);
      if (d < minGoalSideDef) minGoalSideDef = d;
    }
    const blockerClearance = Number.isFinite(minGoalSideDef)
      ? Math.min(72, minGoalSideDef)
      : 72;
    const travelPenalty = Math.abs(cy - canonPos.y) * 0.28;
    const centerShootingQuality = Math.max(0, 20 - Math.abs(cy - 130) * 0.2);
    const score =
      gkAngleSep * 0.85 +
      blockerClearance * 0.95 +
      centerShootingQuality -
      travelPenalty;
    if (score > bestScore) {
      bestScore = score;
      bestY = cy;
    }
  }

  return { targetX, targetY: bestY };
}

/**
 * Computes a single attacker's target using UEFA/FIFA futsal attacking mechanics:
 * 1) 3-1 Diamond (Pívot holding ball-side lane, wide Alas hugging touchlines, de-cara layoff & far-post runs)
 * 2) 4-0 / 2-2 Fluid Circulation (full-width staggered circulation across both sidelines and half-spaces)
 * 3) Paralela / Diagonal cuts, Tercer Hombre support, lane-opening dribble & coordinated off-ball space scoring
 * Uses 180-degree canonical mirroring so home (attacking right) and away (attacking left) behave identically.
 */
export function computeFutsalAttackTarget(params: {
  side: 'home' | 'away';
  slotIdx: number;
  activeRole: number;
  anchorAtkX: number;
  baseTargetX: number;
  baseTargetY: number;
  anchorY: number;
  tactic: TacticalStyle | string;
  isPivotShape: boolean;
  ball: { x: number; y: number; ownerSlot: number; mode: string };
  pos: { x: number; y: number };
  ownPositions: { x: number; y: number }[];
  ownVelocities?: { vx: number; vy: number }[];
  chemistry?: number;
  oppPositions: { x: number; y: number }[];
  oppVelocities?: { vx: number; vy: number }[];
  claimedTargets?: { x: number; y: number }[];
  offBallIntent?: OffBallIntent;
  prevTarget?: { x: number; y: number } | null;
  roleMap: number[];
  closestOppDefIdx: number;
  attackAdvance: number;
  buildUpSecs: number;
  counterBreakSecs: number;
  oneTwoSecs: number;
  oneTwoPasserSlot: number | null;
  cutPattern: AttackCutPattern;
  cutOriginY: number;
  overlapBoostSecs: number;
  lastPasserSlot: number;
  rotationPhase: number;
  stepPhase: number;
  wantScheduledAttackHere: boolean;
  defTactic?: TacticalStyle | string;
  cierreSurgeSlot?: number | null;
  cierreSurgeSecs?: number;
  cierreSurgeLane?: DefenderRunLane;
  formation?: FormationType | string;
  activePlay?: ActiveFutsalPlay | null;
  carrierDribbleTarget?: { x: number; y: number } | null;
  carrierDribbleIntent?: DribbleIntent;
  carrierDribbleSpeedMult?: number;
  attackCampBias?: number;
}): { targetX: number; targetY: number; speedMult: number } {
  const {
    side,
    slotIdx,
    activeRole,
    anchorAtkX,
    baseTargetX,
    baseTargetY,
    anchorY,
    tactic,
    isPivotShape,
    ball,
    pos,
    ownPositions,
    ownVelocities,
    chemistry = 0.5,
    oppPositions,
    oppVelocities,
    claimedTargets,
    offBallIntent,
    prevTarget,
    roleMap,
    closestOppDefIdx,
    attackAdvance,
    buildUpSecs,
    counterBreakSecs,
    oneTwoSecs,
    oneTwoPasserSlot,
    cutPattern,
    cutOriginY,
    overlapBoostSecs,
    lastPasserSlot,
    rotationPhase,
    stepPhase,
    wantScheduledAttackHere,
    defTactic = '',
    cierreSurgeSlot = null,
    cierreSurgeSecs = 0,
    cierreSurgeLane = 'none',
    formation,
    activePlay = null,
    carrierDribbleTarget = null,
    carrierDribbleIntent = 'none',
    carrierDribbleSpeedMult = 1.22,
    attackCampBias = 0,
  } = params;

  const fmt = normalizeFutsalFormation(formation, isPivotShape);
  const isAgainstLowBlock = defTactic === 'Counter';
  const isAttackingTactic = tactic === 'Attacking';
  const isHighPressDef = defTactic === 'Attacking';
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const toCanonVel = (v: { vx: number; vy: number }) =>
    side === 'home' ? v : { vx: -v.vx, vy: -v.vy };
  const toCanonX = (x: number) => (side === 'home' ? x : 520 - x);
  const toCanonY = (y: number) => (side === 'home' ? y : 260 - y);

  const canonBall = toCanon(ball);
  const canonPos = toCanon(pos);
  const canonOppArr = oppPositions.map(toCanon);
  const canonOwnArr = ownPositions.map(toCanon);
  const canonOwnVel = ownVelocities ? ownVelocities.map(toCanonVel) : undefined;
  const chemLookahead = getChemistryLookaheadTicks(chemistry);
  const getProjectedMate = (k: number) => {
    const rawMate = canonOwnArr[k]!;
    const vel = canonOwnVel?.[k];
    if (!vel) return rawMate;
    return {
      x: Math.max(48, Math.min(472, rawMate.x + vel.vx * chemLookahead)),
      y: Math.max(24, Math.min(236, rawMate.y + vel.vy * chemLookahead)),
    };
  };
  const canonOppVel = oppVelocities ? oppVelocities.map(toCanonVel) : undefined;
  const canonClaimed = claimedTargets ? claimedTargets.map(toCanon) : [];
  const canonPrevTarget = prevTarget ? toCanon(prevTarget) : null;
  const canonDribbleTarget = carrierDribbleTarget
    ? toCanon(carrierDribbleTarget)
    : null;
  const canonAnchorAtkX = toCanonX(anchorAtkX);
  const canonCutOriginY = toCanonY(cutOriginY);
  let targetX = toCanonX(baseTargetX);
  let targetY = toCanonY(baseTargetY);
  let speedMult = 1.0;

  const ownerRole = roleMap[ball.ownerSlot] ?? ball.ownerSlot;
  const sinWave = Math.sin(stepPhase * 0.65);
  let isCheckingVCut = false;

  if (buildUpSecs > 0 || (ball.ownerSlot === 0 && attackAdvance < 0.36)) {
    // 4+1 GK Build-up tailored to each formation
    if (fmt === '1-2-1-1') {
      if (activeRole <= 2) {
        targetX = isAgainstLowBlock ? 156 : 132;
        targetY = activeRole === 1 ? 58 : 202;
      } else if (activeRole === 3) {
        targetX = isAgainstLowBlock ? 250 : 216;
        targetY = 130 + sinWave * 30;
      } else {
        targetX = isAgainstLowBlock ? 328 : 276;
        targetY = 130 - sinWave * 24;
      }
    } else if (fmt === '1-2-2') {
      if (activeRole <= 2) {
        targetX = isAgainstLowBlock ? 162 : 136;
        targetY = activeRole === 1 ? 62 : 198;
      } else {
        targetX = isAgainstLowBlock ? 276 : 238;
        targetY = activeRole === 3 ? 30 : 230;
      }
    } else if (fmt === '1-1-1-2') {
      if (activeRole === 1) {
        targetX = isAgainstLowBlock ? 152 : 132;
        targetY = canonBall.y < 130 ? 190 : 70;
      } else if (activeRole === 2) {
        targetX = isAgainstLowBlock ? 228 : 196;
        targetY = 130 + sinWave * 28;
      } else {
        targetX = isAgainstLowBlock ? 316 : 268;
        targetY = activeRole === 3 ? 52 : 208;
      }
    } else {
      // '1-1-2-1'
      if (activeRole === 1) {
        targetX = isAgainstLowBlock ? 156 : 132;
        targetY = canonBall.y < 130 ? 198 : 62;
      } else if (activeRole === 2) {
        targetX = isAgainstLowBlock ? 216 : 174;
        targetY = 28;
      } else if (activeRole === 3) {
        targetX = isAgainstLowBlock ? 216 : 174;
        targetY = 232;
      } else {
        targetX = isAgainstLowBlock ? 314 : 268;
        targetY = 130 + sinWave * 28;
      }
    }
  } else if (counterBreakSecs > 0) {
    speedMult *= 1.32;
    if (activeRole === 1) {
      targetX = 248;
      targetY = 130;
    } else {
      const breakLanes = [34, 226, 130];
      targetX = Math.min(404, canonAnchorAtkX + 20);
      targetY = breakLanes[(activeRole - 2) % 3] ?? toCanonY(anchorY);
    }
  } else if (
    fmt === '1-1-2-1' &&
    (attackAdvance >= 0.45 ||
      (attackAdvance >= 0.36 && ownerRole === 4 && canonBall.x >= 285))
  ) {
    // 3-1 Diamond: Fixo pushes higher vs Counter low block, Alas hold touchlines, Pívot anchors depth
    if (activeRole === 4) {
      const pivotLaneY =
        canonBall.y < 95 ? 104 : canonBall.y > 165 ? 156 : 130;
      targetX = Math.min(
        416,
        Math.max(isAgainstLowBlock ? 372 : 358, canonBall.x + 84)
      );
      targetY = pivotLaneY + sinWave * 14;
    } else if (activeRole === 2 || activeRole === 3) {
      const wingSign = activeRole === 2 ? -1 : 1;
      const isStrongSideAla =
        (activeRole === 2 && canonBall.y < 130) ||
        (activeRole === 3 && canonBall.y >= 130);
      if (ownerRole === 4 && ball.ownerSlot !== slotIdx) {
        if (isStrongSideAla) {
          // Ball-side Ala offers an angled "de cara" layoff pocket without crowding center
          targetX = Math.max(295, Math.min(358, canonBall.x - 42));
          targetY = 130 + wingSign * 68;
        } else {
          // Weak-side Ala keeps width before slashing toward the far post
          targetX = 388;
          targetY = 130 + wingSign * 86;
        }
        speedMult *= 1.16;
      } else {
        const rotSign = rotationPhase % 2 === 0 ? 1 : -1;
        const wingDartX =
          Math.sin(stepPhase * 1.2 + activeRole * 1.7 + rotationPhase * 0.6) * 34;
        const wingCheckY =
          Math.cos(stepPhase * 1.1 + activeRole * 1.4) * 20;
        targetX = Math.min(
          isAttackingTactic && isAgainstLowBlock ? 404 : 394,
          (isAgainstLowBlock
            ? Math.max(
                isAttackingTactic ? 324 : 308,
                canonAnchorAtkX + (isAttackingTactic ? 42 : 34)
              )
            : canonAnchorAtkX + (isAttackingTactic ? 16 : 0)) + wingDartX
        );
        const wingWidth =
          (isHighPressDef
            ? 102
            : isAttackingTactic && isAgainstLowBlock
            ? 84
            : 94) -
          ((isStrongSideAla && rotSign > 0) || (!isStrongSideAla && rotSign < 0)
            ? 14
            : 0);
        targetY = Math.max(
          26,
          Math.min(234, 130 + wingSign * wingWidth - wingSign * Math.max(0, wingCheckY))
        );
      }
    } else {
      targetX = isAgainstLowBlock
        ? Math.max(
            isAttackingTactic ? 268 : 256,
            Math.min(
              isAttackingTactic ? 324 : 312,
              Math.max(canonBall.x - 36, isAttackingTactic ? 284 : 272)
            )
          )
        : isAttackingTactic
        ? Math.max(198, Math.min(276, canonBall.x - 46))
        : Math.max(96, Math.min(248, canonBall.x - 68));
      targetY =
        (canonBall.y < 130 ? 182 : 78) +
        Math.sin(stepPhase * 0.9 + rotationPhase) * 18;
    }
  } else if (fmt === '1-2-1-1' && attackAdvance >= 0.38) {
    // 2-1-1 Pyramid: wide base defenders flanking staggered interior Enganche & high Pívot
    const offsetSign = canonBall.y < 130 ? 1 : -1;
    if (activeRole === 4) {
      targetX = Math.min(
        416,
        Math.max(isAgainstLowBlock ? 372 : 360, canonBall.x + 90)
      );
      targetY = 130 - offsetSign * 26 + sinWave * 12;
    } else if (activeRole === 3) {
      // Central Enganche checks deep as false defender or arrives on de-cara layoff
      const midWave = Math.sin(stepPhase * 0.95);
      if (ownerRole === 4 && ball.ownerSlot !== slotIdx) {
        targetX = Math.max(292, Math.min(358, canonBall.x - 36));
        targetY = 130 + offsetSign * 28;
        speedMult *= 1.18;
      } else {
        targetX = Math.max(
          isAgainstLowBlock ? 276 : 230,
          Math.min(isAttackingTactic ? 358 : 348, canonBall.x + 36 + midWave * 22)
        );
        targetY = Math.max(
          54,
          Math.min(206, 130 + offsetSign * 22 + Math.cos(stepPhase * 0.85) * 12)
        );
      }
    } else {
      const isTopBase = activeRole === 1;
      const isBallSideBase =
        (isTopBase && canonBall.y < 130) || (!isTopBase && canonBall.y >= 130);
      if (isBallSideBase && ball.ownerSlot !== slotIdx) {
        targetX = isAgainstLowBlock
          ? Math.max(274, Math.min(344, canonBall.x + 14))
          : Math.max(210, Math.min(336, canonBall.x + 14));
        targetY = isTopBase ? 32 : 228;
      } else {
        targetX = isAgainstLowBlock
          ? Math.max(256, Math.min(308, canonBall.x - 36))
          : Math.max(130, Math.min(268, canonBall.x - 42));
        targetY = isTopBase ? 58 : 202;
      }
    }
  } else if (fmt === '1-1-1-2' && attackAdvance >= 0.38) {
    // 1-1-2 Double-Pívot: wide touchline checks & far-post slashes create cut-inside & box triangles
    if (activeRole === 3 || activeRole === 4) {
      const isTopPivot = activeRole === 3;
      const pPhase = Math.sin(stepPhase * 1.15) * (isTopPivot ? 1 : -1);
      const partnerHasBall =
        ball.ownerSlot !== slotIdx && (ownerRole === 3 || ownerRole === 4);
      if (partnerHasBall) {
        targetX = 402;
        targetY = isTopPivot ? 82 : 178;
        speedMult *= 1.24;
      } else if (pPhase < 0) {
        // V-cut short check onto touchline to pull central marker out and set up cut-inside angles
        isCheckingVCut = true;
        targetX = Math.max(
          isAgainstLowBlock ? 284 : 260,
          Math.min(355, canonBall.x + 58)
        );
        targetY = isTopPivot ? 30 : 230;
      } else {
        // Opposite Pívot darts blind-side into depth behind the pulled marker
        targetX = Math.max(345, Math.min(412, canonBall.x + 105));
        targetY = isTopPivot
          ? canonBall.y > 130
            ? 40
            : 66
          : canonBall.y < 130
          ? 220
          : 194;
        speedMult *= 1.18;
      }
    } else if (activeRole === 2) {
      const diagSign = canonBall.y < 130 ? 1 : -1;
      if ((ownerRole === 3 || ownerRole === 4) && ball.ownerSlot !== slotIdx) {
        targetX = Math.max(288, Math.min(356, canonBall.x - 36));
        targetY = 130 + diagSign * 24;
        speedMult *= 1.18;
      } else {
        const linkWide = Math.abs(canonBall.y - 130) >= 44;
        targetX = isAgainstLowBlock
          ? Math.max(286, Math.min(358, canonBall.x + 18))
          : Math.max(210, Math.min(336, canonBall.x + 22));
        targetY = linkWide
          ? canonBall.y < 130
            ? 102
            : 158
          : 130 + diagSign * 26 + sinWave * 10;
      }
    } else {
      targetX = isAgainstLowBlock
        ? Math.max(256, Math.min(308, canonBall.x - 40))
        : isAttackingTactic
        ? Math.max(198, Math.min(270, canonBall.x - 48))
        : Math.max(100, Math.min(248, canonBall.x - 66));
      targetY = canonBall.y < 130 ? 174 : 86;
    }
  } else {
    // '1-2-2' Square/Box & early build-up: continuous figure-8 circulation with staggered pairs
    const circAngle =
      stepPhase * 0.95 + ((activeRole + rotationPhase) * Math.PI) / 2;
    targetX += Math.sin(circAngle) * 34;
    targetY += Math.cos(circAngle * 0.85) * 24;
    if (isAgainstLowBlock && attackAdvance >= 0.36) {
      targetX = Math.max(targetX, isAttackingTactic ? 302 : 286);
    } else if (isAttackingTactic && attackAdvance >= 0.36) {
      targetX = Math.max(targetX, 246);
    }
    if (fmt === '1-2-2') {
      const boxPhase = stepPhase * 1.15 + (rotationPhase * Math.PI) / 2;
      if ((activeRole === 1 || activeRole === 2) && ball.ownerSlot !== slotIdx) {
        const isTopBack = activeRole === 1;
        const stepFwd = Math.sin(boxPhase + (isTopBack ? 0 : Math.PI)) * 28;
        const midCheck = Math.max(0, stepFwd) * 0.65;
        targetX = isAgainstLowBlock
          ? Math.max(256, Math.min(324, canonBall.x - 32 + stepFwd))
          : Math.max(108, Math.min(296, canonBall.x - 44 + stepFwd));
        targetY = isTopBack
          ? (canonBall.y < 100 ? 64 : 84) + midCheck
          : (canonBall.y > 160 ? 196 : 176) - midCheck;
      } else if (activeRole === 3) {
        const fwdWave = Math.sin(boxPhase) * 28;
        const insidePinch = Math.max(0, Math.cos(boxPhase)) * 34;
        targetX = Math.min(
          410,
          Math.max(isAgainstLowBlock ? 344 : targetX, canonBall.x + 68) + fwdWave
        );
        targetY = Math.min(82, (isHighPressDef ? 28 : 36) + insidePinch);
      } else if (activeRole === 4) {
        const fwdWave = -Math.sin(boxPhase) * 28;
        const insidePinch = Math.max(0, -Math.cos(boxPhase)) * 34;
        targetX = Math.min(
          410,
          Math.max(isAgainstLowBlock ? 344 : targetX, canonBall.x + 68) + fwdWave
        );
        targetY = Math.max(178, (isHighPressDef ? 232 : 224) - insidePinch);
      }
    } else if (activeRole === 1 && ball.ownerSlot !== slotIdx) {
      targetX = isAgainstLowBlock
        ? Math.max(
            isAttackingTactic ? 268 : 254,
            Math.min(isAttackingTactic ? 320 : 308, canonBall.x - 36)
          )
        : isAttackingTactic
        ? Math.max(198, Math.min(276, canonBall.x - 46))
        : Math.max(92, Math.min(targetX, canonBall.x - 64));
      targetY = canonBall.y < 130 ? 182 : 78;
    } else if (activeRole === 2) {
      if (isAgainstLowBlock) {
        targetX = Math.max(targetX, isAttackingTactic ? 310 : 294);
      }
      targetY = Math.min(targetY, isHighPressDef ? 28 : 34);
    } else if (activeRole === 3) {
      if (isAgainstLowBlock) {
        targetX = Math.max(targetX, isAttackingTactic ? 310 : 294);
      }
      targetY = Math.max(targetY, isHighPressDef ? 232 : 226);
    } else if (activeRole === 4 && ball.ownerSlot !== slotIdx) {
      targetX = Math.min(
        412,
        Math.max(isAgainstLowBlock ? 356 : targetX, canonBall.x + 74)
      );
      targetY = canonBall.y < 130 ? 196 : 64;
    }
    if (overlapBoostSecs > 0 && slotIdx === lastPasserSlot) {
      speedMult *= 1.24;
    }
  }

  if (ball.ownerSlot === slotIdx && ball.mode === 'carry') {
    const marker = toCanon(oppPositions[closestOppDefIdx]!);
    const defDist = Math.hypot(marker.x - canonPos.x, marker.y - canonPos.y);
    const breakaway = isCarrierThroughOnGoal({
      side: 'home',
      carrierPos: canonPos,
      oppPositions: canonOppArr,
    });
    const isThrough1v1 = breakaway.isThrough;
    if (
      canonDribbleTarget &&
      carrierDribbleIntent === 'turn_back' &&
      Math.hypot(
        canonDribbleTarget.x - canonPos.x,
        canonDribbleTarget.y - canonPos.y
      ) > 10
    ) {
      // Honor frontal collision escape even during scheduled attacks so carriers never bulldoze planted defenders
      targetX = canonDribbleTarget.x;
      targetY = canonDribbleTarget.y;
      speedMult *= carrierDribbleSpeedMult;
    } else if (wantScheduledAttackHere) {
      if (!isThrough1v1 && marker.x >= canonPos.x - 4 && defDist < 36) {
        const sidestepSign =
          canonPos.y >= marker.y
            ? canonPos.y > 205
              ? -1
              : 1
            : canonPos.y < 55
            ? 1
            : -1;
        targetX = Math.min(416, Math.max(canonPos.x + 12, marker.x + 16));
        targetY = Math.max(30, Math.min(230, marker.y + sidestepSign * 44));
      } else if (canonPos.x >= 368 && Math.abs(canonPos.y - 130) > 54) {
        targetX = Math.min(416, Math.max(canonPos.x + 8, 396));
        targetY = 130 + (canonPos.y - 130) * 0.25;
      } else {
        const angled = computeAngledAttackTarget({
          canonPos,
          canonOppArr,
          isThrough1v1,
        });
        targetX = angled.targetX;
        targetY = angled.targetY;
      }
      speedMult *= 1.25;
    } else if (isThrough1v1) {
      const angled = computeAngledAttackTarget({
        canonPos,
        canonOppArr,
        isThrough1v1: true,
      });
      targetX = Math.min(414, angled.targetX);
      targetY = angled.targetY;
      speedMult *= 1.26;
    } else if (
      canonDribbleTarget &&
      carrierDribbleIntent !== 'none' &&
      Math.hypot(
        canonDribbleTarget.x - canonPos.x,
        canonDribbleTarget.y - canonPos.y
      ) > 10
    ) {
      targetX = canonDribbleTarget.x;
      targetY = canonDribbleTarget.y;
      speedMult *= carrierDribbleSpeedMult;
    } else {
      const teammates = canonOwnArr.filter(
        (_, i) => i >= 1 && i !== slotIdx
      );
      const carryFallbackX = isAgainstLowBlock
        ? Math.min(
            396,
            Math.max(
              targetX + (isAttackingTactic ? 42 : 34),
              canonPos.x + (isAttackingTactic ? 64 : 56)
            )
          )
        : isAttackingTactic
        ? Math.min(392, targetX + (defDist > 42 ? 30 : 14))
        : Math.min(386, targetX + (defDist > 42 ? 20 : 8));
      const carryFallbackY =
        canonPos.x >= 310 && Math.abs(canonPos.y - 130) > 46
          ? Math.max(
              78,
              Math.min(182, canonPos.y + (canonPos.y < 130 ? 44 : -44))
            )
          : targetY + Math.sin(stepPhase * 1.4 + slotIdx) * 10;
      const laneDribble = computeCarrierLaneOpeningDribble(
        canonPos,
        marker,
        teammates,
        canonOppArr,
        {
          x: carryFallbackX,
          y: carryFallbackY,
        },
        canonPrevTarget
      );
      targetX =
        defDist > 52 && (isAgainstLowBlock || activeRole === 1) && canonPos.x < 310
          ? Math.max(laneDribble.x, carryFallbackX)
          : laneDribble.x;
      targetY = laneDribble.y;
      if (laneDribble.active || defDist > 42) {
        speedMult *= 1.16;
      }
    }
    if (!wantScheduledAttackHere && !isThrough1v1 && buildUpSecs <= 0) {
      for (let k = 1; k <= 4; k++) {
        if (k === slotIdx) continue;
        const mate = getProjectedMate(k);
        const tdx = targetX - mate.x;
        const tdy = targetY - mate.y;
        const tDist = Math.hypot(tdx, tdy);
        if (tDist < 58) {
          const nx = tDist > 0.5 ? tdx / tDist : 0;
          const ny = tDist > 0.5 ? tdy / tDist : targetY >= 130 ? -1 : 1;
          targetX = mate.x + nx * 60;
          targetY = mate.y + ny * 60;
        }
        const moveDx = targetX - canonPos.x;
        const moveDy = targetY - canonPos.y;
        const moveLen = Math.hypot(moveDx, moveDy);
        if (
          moveLen > 16 &&
          Math.hypot(canonPos.x - mate.x, canonPos.y - mate.y) < 82
        ) {
          const ux = moveDx / moveLen;
          const uy = moveDy / moveLen;
          const proj = (mate.x - canonPos.x) * ux + (mate.y - canonPos.y) * uy;
          if (proj > -8 && proj < Math.min(moveLen, 96)) {
            const perpX = mate.x - (canonPos.x + ux * proj);
            const perpY = mate.y - (canonPos.y + uy * proj);
            const perpDist = Math.hypot(perpX, perpY);
            if (perpDist < 54) {
              const sidestep = ((54 - perpDist) / 54) * 50;
              const sx = perpDist > 0.5 ? -perpX / perpDist : -uy;
              const sy = perpDist > 0.5 ? -perpY / perpDist : ux;
              targetX += sx * sidestep;
              targetY += sy * sidestep;
            }
          }
        }
      }
      targetX = Math.max(52, Math.min(412, targetX));
      targetY = Math.max(26, Math.min(234, targetY));
    }
  } else if (ball.ownerSlot !== slotIdx) {
    // Clear the lane for an aggressively driving carrier instead of standing in their dribble corridor
    const applyDribbleCorridorClear = (tx: number, ty: number) => {
      if (
        !canonDribbleTarget ||
        (carrierDribbleIntent !== 'space_drive' &&
          carrierDribbleIntent !== 'cut_inside' &&
          carrierDribbleIntent !== 'take_on_1v1')
      ) {
        return { x: tx, y: ty };
      }
      const ddx = canonDribbleTarget.x - canonBall.x;
      const ddy = canonDribbleTarget.y - canonBall.y;
      const dLen = Math.hypot(ddx, ddy);
      if (dLen <= 12) return { x: tx, y: ty };
      const ux = ddx / dLen;
      const uy = ddy / dLen;
      const proj = (tx - canonBall.x) * ux + (ty - canonBall.y) * uy;
      if (proj > 10 && proj < 115) {
        const perpX = tx - (canonBall.x + ux * proj);
        const perpY = ty - (canonBall.y + uy * proj);
        const perpDist = Math.hypot(perpX, perpY);
        if (perpDist < 54) {
          const push = ((54 - perpDist) / 54) * 50;
          const sx = perpDist > 0.5 ? perpX / perpDist : -uy;
          const sy =
            perpDist > 0.5
              ? perpY / perpDist
              : ty >= canonBall.y
              ? 1
              : -1;
          return {
            x: Math.max(54, Math.min(414, tx + sx * push)),
            y: Math.max(28, Math.min(232, ty + sy * push)),
          };
        }
      }
      return { x: tx, y: ty };
    };
    const isCutRunner = oneTwoSecs > 0 && oneTwoPasserSlot === slotIdx;
    const isCierreSurgeRunner =
      cierreSurgeSecs > 0 && cierreSurgeSlot === slotIdx && !isCutRunner;
    const trapState =
      !wantScheduledAttackHere && attackCampBias < 0.35
        ? detectTouchlineTrapEscape({
          side,
          ball,
          ownPositions,
          oppPositions,
          counterBreakSecs,
        })
      : null;
    if (trapState?.active) {
      const trapMove = computeTrapEscapeTarget({
        side,
        slotIdx,
        ball,
        ownPositions,
        oppPositions,
        trapState,
      });
      if (trapMove) {
        let teX = toCanonX(trapMove.targetX);
        let teY = toCanonY(trapMove.targetY);
        for (let k = 1; k <= 4; k++) {
          if (k === slotIdx || k === ball.ownerSlot) continue;
          const mate = canonOwnArr[k]!;
          const tdx = teX - mate.x;
          const tdy = teY - mate.y;
          const tDist = Math.hypot(tdx, tdy);
          if (tDist < 48) {
            const nx = tDist > 0.5 ? tdx / tDist : 0;
            const ny = tDist > 0.5 ? tdy / tDist : teY >= 130 ? -1 : 1;
            teX = mate.x + nx * 50;
            teY = mate.y + ny * 50;
          }
        }
        teX = Math.max(52, Math.min(420, teX));
        teY = Math.max(26, Math.min(234, teY));
        return {
          targetX: side === 'home' ? teX : 520 - teX,
          targetY: side === 'home' ? teY : 260 - teY,
          speedMult: trapMove.speedMult,
        };
      }
    }
    const farPostTapIn =
      !isCutRunner &&
      !isCierreSurgeRunner &&
      !wantScheduledAttackHere &&
      buildUpSecs <= 0 &&
      counterBreakSecs <= 0
        ? computeFarPostTapInTarget({
            side,
            slotIdx,
            activeRole,
            formation,
            isPivotShape,
            ball,
            ownPositions,
            oppPositions,
            roleMap,
            carrierDribbleIntent,
          })
        : null;
    if (farPostTapIn) {
      let fpX = toCanonX(farPostTapIn.targetX);
      let fpY = toCanonY(farPostTapIn.targetY);
      for (let k = 1; k <= 4; k++) {
        if (k === slotIdx || k === ball.ownerSlot) continue;
        const mate = canonOwnArr[k]!;
        const tdx = fpX - mate.x;
        const tdy = fpY - mate.y;
        const tDist = Math.hypot(tdx, tdy);
        if (tDist < 42) {
          const nx = tDist > 0.5 ? tdx / tDist : 0;
          const ny = tDist > 0.5 ? tdy / tDist : fpY >= 130 ? 1 : -1;
          fpX = mate.x + nx * 44;
          fpY = mate.y + ny * 44;
        }
      }
      fpX = Math.max(360, Math.min(442, fpX));
      fpY = Math.max(88, Math.min(172, fpY));
      const fpYPeers = [canonBall.y, ...canonClaimed.map((c) => c.y)];
      if (fpYPeers.filter((py) => Math.abs(py - fpY) < 38).length >= 2) {
        const yDir = fpY >= 130 ? -1 : 1;
        const cands = [
          fpY,
          Math.max(88, Math.min(172, fpY + yDir * 18)),
          Math.max(88, Math.min(172, fpY + yDir * 30)),
          Math.max(88, Math.min(172, fpY - yDir * 16)),
        ];
        let bestFpY = fpY;
        let bestFpScore = -Infinity;
        for (const cy of cands) {
          if (Math.abs(cy - canonBall.y) < 52) continue;
          const sorted = [...fpYPeers, cy].sort((a, b) => a - b);
          const minSpan =
            sorted.length >= 4
              ? Math.min(sorted[2]! - sorted[0]!, sorted[3]! - sorted[1]!)
              : sorted.length === 3
              ? sorted[2]! - sorted[0]!
              : 100;
          const candScore = minSpan - Math.abs(cy - fpY) * 0.05;
          if (candScore > bestFpScore) {
            bestFpScore = candScore;
            bestFpY = cy;
          }
        }
        fpY = bestFpY;
      }
      return {
        targetX: side === 'home' ? fpX : 520 - fpX,
        targetY: side === 'home' ? fpY : 260 - fpY,
        speedMult: farPostTapIn.speedMult,
      };
    }
    if (
      activePlay &&
      activePlay.side === side &&
      buildUpSecs <= 0 &&
      counterBreakSecs <= 0 &&
      ball.ownerSlot !== 0
    ) {
      const playMove = computePlayRoleTarget({
        play: activePlay,
        slotIdx,
        ballPos: ball,
        claimedTargets,
      });
      if (playMove) {
        const rawPtx =
          side === 'home' ? playMove.targetX : 520 - playMove.targetX;
        const rawPty =
          side === 'home' ? playMove.targetY : 260 - playMove.targetY;
        const clearedPlay = applyDribbleCorridorClear(rawPtx, rawPty);
        let ptx = clearedPlay.x;
        let pty = clearedPlay.y;
        for (let k = 1; k <= 4; k++) {
          if (k === slotIdx) continue;
          const mate = getProjectedMate(k);
          // 1. Keep target at least 68px from projected teammate trajectory positions
          const tdx = ptx - mate.x;
          const tdy = pty - mate.y;
          const tDist = Math.hypot(tdx, tdy);
          if (tDist < 68) {
            const nx = tDist > 0.5 ? tdx / tDist : 0;
            const ny = tDist > 0.5 ? tdy / tDist : pty >= 130 ? -1 : 1;
            ptx = mate.x + nx * 70;
            pty = mate.y + ny * 70;
          }
          // 2. Orthogonal arc around any teammate directly blocking our travel corridor (never stalls velocity)
          const moveDx = ptx - canonPos.x;
          const moveDy = pty - canonPos.y;
          const moveLen = Math.hypot(moveDx, moveDy);
          if (
            moveLen > 16 &&
            Math.hypot(canonPos.x - mate.x, canonPos.y - mate.y) < 84
          ) {
            const ux = moveDx / moveLen;
            const uy = moveDy / moveLen;
            const proj = (mate.x - canonPos.x) * ux + (mate.y - canonPos.y) * uy;
            if (proj > -12 && proj < Math.min(moveLen, 105)) {
              const perpX = mate.x - (canonPos.x + ux * proj);
              const perpY = mate.y - (canonPos.y + uy * proj);
              const perpDist = Math.hypot(perpX, perpY);
              if (perpDist < 56) {
                const sidestep = ((56 - perpDist) / 56) * 58;
                const sx = perpDist > 0.5 ? -perpX / perpDist : -uy;
                const sy = perpDist > 0.5 ? -perpY / perpDist : ux;
                ptx += sx * sidestep;
                pty += sy * sidestep;
              }
            }
          }
        }
        if (canonDribbleTarget && carrierDribbleIntent !== 'none') {
          const cdx = ptx - canonDribbleTarget.x;
          const cdy = pty - canonDribbleTarget.y;
          const cDist = Math.hypot(cdx, cdy);
          if (cDist < 60) {
            const nx = cDist > 0.5 ? cdx / cDist : 0;
            const ny = cDist > 0.5 ? cdy / cDist : pty >= 130 ? -1 : 1;
            ptx = canonDribbleTarget.x + nx * 62;
            pty = canonDribbleTarget.y + ny * 62;
          }
        }
        ptx = Math.max(54, Math.min(426, ptx));
        pty = Math.max(28, Math.min(232, pty));
        const playYPeers = [canonBall.y, ...canonClaimed.map((c) => c.y)];
        if (playYPeers.filter((py) => Math.abs(py - pty) < 38).length >= 2) {
          const upY = Math.max(28, pty - 44);
          const dnY = Math.min(232, pty + 44);
          const upGap = Math.min(...playYPeers.map((py) => Math.abs(py - upY)));
          const dnGap = Math.min(...playYPeers.map((py) => Math.abs(py - dnY)));
          pty = upGap >= dnGap ? upY : dnY;
        }
        return {
          targetX: side === 'home' ? ptx : 520 - ptx,
          targetY: side === 'home' ? pty : 260 - pty,
          speedMult: playMove.speedMult,
        };
      }
    }
    const farPostTopTrigger = canonBall.y > 166 && activeRole === 2;
    const farPostBotTrigger = canonBall.y < 94 && activeRole === 3;
    const canAttackFlank =
      !isCheckingVCut &&
      offBallIntent !== 'safety' &&
      (fmt === '1-2-2' ? activeRole >= 3 : activeRole >= 2);
    const wingSideY =
      fmt === '1-1-2-1'
        ? activeRole === 2
          ? 30
          : activeRole === 3
          ? 230
          : canonPos.y <= 130
          ? 30
          : 230
        : fmt === '1-2-2' || fmt === '1-1-1-2'
        ? activeRole === 3
          ? 30
          : activeRole === 4
          ? 230
          : canonPos.y <= 130
          ? 30
          : 230
        : activeRole === 1
        ? 30
        : activeRole === 2
        ? 230
        : canonPos.y <= 130
        ? 30
        : 230;
    const flankBurstX = Math.max(
      canonPos.x + 52,
      Math.min(406, canonBall.x + 96)
    );
    let flankSpaceClear = false;
    if (
      canAttackFlank &&
      buildUpSecs <= 0 &&
      counterBreakSecs <= 0 &&
      ball.ownerSlot !== 0 &&
      attackAdvance >= 0.34
    ) {
      let minFlankDefDist = Infinity;
      for (let k = 1; k < canonOppArr.length; k++) {
        const opp = canonOppArr[k]!;
        const d = Math.hypot(opp.x - flankBurstX, opp.y - wingSideY);
        if (d < minFlankDefDist) minFlankDefDist = d;
      }
      const flankAlreadyClaimed = canonClaimed.some(
        (c) => Math.hypot(c.x - flankBurstX, c.y - wingSideY) < 65
      );
      const sameCorridorCount =
        canonClaimed.filter((c) => Math.abs(c.y - wingSideY) < 38).length +
        (Math.abs(canonBall.y - wingSideY) < 38 ? 1 : 0);
      flankSpaceClear =
        !flankAlreadyClaimed &&
        sameCorridorCount < 2 &&
        minFlankDefDist >= 44 &&
        !isPassLaneBlocked(
          canonBall.x,
          canonBall.y,
          flankBurstX,
          wingSideY,
          canonOppArr.slice(1),
          15
        );
    }
    const isFlankBurst = flankSpaceClear && canonPos.x < 378;

    if (isCutRunner) {
      if (cutPattern === 'center_drag') {
        // Middle-corridor decoy cut ("corte por el centro"): slash centrally to drag markers & vacate the wing
        targetX = Math.min(
          404,
          Math.max(305, canonPos.x + 78, canonBall.x + 68)
        );
        targetY = canonCutOriginY < 130 ? 148 : 112;
      } else if (cutPattern === 'diagonal') {
        // Diagonal "corte": slice from passer flank across court toward opposite wide pocket
        targetX = Math.min(402, canonPos.x + 74);
        targetY = canonCutOriginY < 130 ? 196 : 64;
      } else {
        // "Paralela": sprint straight down the touchline channel behind the wing defender
        targetX = Math.min(406, canonPos.x + 76);
        targetY =
          canonCutOriginY < 90
            ? 30
            : canonCutOriginY > 170
            ? 230
            : canonCutOriginY < 130
            ? 56
            : 204;
      }
      speedMult *= 1.28;
    } else if (isCierreSurgeRunner) {
      // Defender offensive run ("subida del cierre"): split central lane or overlap weak flank
      if (cierreSurgeLane === 'flank') {
        targetX = Math.min(
          396,
          Math.max(292, canonPos.x + 88, canonBall.x + 68)
        );
        targetY = canonBall.y < 130 ? 228 : 32;
      } else {
        const shiftY = canonBall.y < 130 ? 20 : -20;
        targetX = Math.min(
          388,
          Math.max(284, canonPos.x + 82, canonBall.x + 64)
        );
        targetY = 130 + shiftY;
      }
      speedMult *= 1.28;
    } else if (
      oneTwoSecs > 0 &&
      oneTwoPasserSlot !== null &&
      !isCheckingVCut &&
      (cutPattern === 'diagonal' || cutPattern === 'center_drag') &&
      activeRole !== 1 &&
      activeRole !== 4 &&
      (fmt !== '1-1-1-2' || activeRole === 2)
    ) {
      // "Tercer Hombre": rotate into the vacated touchline lane opened by the middle/diagonal cutter (if unclaimed)
      const terX = Math.max(220, Math.min(368, canonBall.x + 42));
      const terY = canonCutOriginY < 130 ? 32 : 228;
      if (
        !canonClaimed.some(
          (c) => Math.abs(c.y - terY) < 42 || Math.hypot(c.x - terX, c.y - terY) < 68
        )
      ) {
        targetX = terX;
        targetY = terY;
        speedMult *= 1.15;
      }
    } else if (
      tactic === 'Counter' &&
      buildUpSecs <= 0.3 &&
      activeRole >= 2
    ) {
      let nearestDef = canonOppArr[1]!;
      let bestD = Infinity;
      for (let k = 1; k <= 4; k++) {
        const opp = canonOppArr[k]!;
        const d = Math.hypot(opp.x - canonPos.x, opp.y - canonPos.y);
        if (d < bestD) {
          bestD = d;
          nearestDef = opp;
        }
      }
      const yShift = canonPos.y >= nearestDef.y ? 34 : -34;
      targetY = Math.max(28, Math.min(232, targetY + yShift));
      targetX = Math.min(412, Math.max(targetX + 46, canonBall.x + 92));
      speedMult *= 1.28;
    } else if (isFlankBurst) {
      // Autonomous open-flank depth burst along the empty touchline corridor ahead of the ball
      targetX = flankBurstX;
      targetY = wingSideY;
      speedMult *= 1.24;
    } else if (
      canAttackFlank &&
      buildUpSecs <= 0 &&
      counterBreakSecs <= 0 &&
      ball.ownerSlot !== 0 &&
      canonPos.x >= 378 &&
      Math.abs(canonBall.x - canonPos.x) > 40
    ) {
      // Reached deep corner without ball: curl inward toward half-space so rotation never stalls on touchline
      const curlSign = wingSideY < 130 ? -1 : 1;
      targetX = 334;
      targetY = 130 + curlSign * 54;
      speedMult *= 1.18;
    } else if (
      attackAdvance >= 0.5 &&
      (farPostTopTrigger || farPostBotTrigger)
    ) {
      targetX = 406;
      targetY = canonBall.y < 94 ? 196 : 64;
      speedMult *= 1.22;
    } else if (
      cierreSurgeSecs > 0 &&
      offBallIntent === 'safety' &&
      activeRole !== 1
    ) {
      // Teammate drops into rest-defense safety cover behind the surging Cierre
      targetX = Math.max(176, Math.min(282, canonBall.x - 58));
      targetY = canonBall.y < 130 ? 174 : 86;
    }

    if (
      !isCutRunner &&
      !isCierreSurgeRunner &&
      !isFlankBurst &&
      !isCheckingVCut &&
      buildUpSecs <= 0 &&
      counterBreakSecs <= 0 &&
      ball.ownerSlot !== 0
    ) {
      const resolvedIntent: OffBallIntent =
        offBallIntent ??
        (activeRole === 1 ? 'safety' : activeRole === 4 ? 'rupture' : 'width');
      const pocket = findBestOffBallPocket({
        runnerPos: canonPos,
        anchorTarget: { x: targetX, y: targetY },
        ballPos: canonBall,
        oppPositions: canonOppArr,
        oppVelocities: canonOppVel,
        claimedTargets:
          canonDribbleTarget && carrierDribbleIntent !== 'none'
            ? [...canonClaimed, canonDribbleTarget]
            : canonClaimed,
        intent: resolvedIntent,
        prevTarget: canonPrevTarget,
        minClearance: 18,
        minClampX:
          isAgainstLowBlock && attackAdvance >= 0.45
            ? 256
            : isAttackingTactic && attackAdvance >= 0.45
            ? 220
            : 48,
      });
      targetX = pocket.x;
      targetY = pocket.y;
    } else if (!(isCutRunner && cutPattern === 'center_drag')) {
      // Actively unmark out of defender cover shadows whenever our lane from the ball is blocked
      // (skip for intentional middle-corridor 'center_drag' decoy runs so they keep dragging markers centrally)
      const unmarked = unmarkToOpenPassingLane(
        canonBall,
        { x: targetX, y: targetY },
        canonOppArr,
        18
      );
      targetX = unmarked.x;
      targetY = unmarked.y;
    }

    const clearedOffBall = applyDribbleCorridorClear(targetX, targetY);
    targetX = clearedOffBall.x;
    targetY = clearedOffBall.y;

    // Curved-run avoidance for off-ball attackers using projected teammate trajectories so crossing runs arc cleanly
    if (buildUpSecs <= 0 && ball.ownerSlot > 0) {
      for (let k = 1; k <= 4; k++) {
        if (k === slotIdx) continue;
        const mate = getProjectedMate(k);
        if (!isCutRunner) {
          const tdx = targetX - mate.x;
          const tdy = targetY - mate.y;
          const tDist = Math.hypot(tdx, tdy);
          if (tDist < 62) {
            const nx = tDist > 0.5 ? tdx / tDist : 0;
            const ny = tDist > 0.5 ? tdy / tDist : targetY >= 130 ? -1 : 1;
            targetX = mate.x + nx * 64;
            targetY = mate.y + ny * 64;
          }
        }
        const moveDx = targetX - canonPos.x;
        const moveDy = targetY - canonPos.y;
        const moveLen = Math.hypot(moveDx, moveDy);
        if (
          moveLen > 16 &&
          Math.hypot(canonPos.x - mate.x, canonPos.y - mate.y) < 82
        ) {
          const ux = moveDx / moveLen;
          const uy = moveDy / moveLen;
          const proj = (mate.x - canonPos.x) * ux + (mate.y - canonPos.y) * uy;
          if (proj > -10 && proj < Math.min(moveLen, 96)) {
            const perpX = mate.x - (canonPos.x + ux * proj);
            const perpY = mate.y - (canonPos.y + uy * proj);
            const perpDist = Math.hypot(perpX, perpY);
            if (perpDist < 54) {
              const sidestep = ((54 - perpDist) / 54) * 52;
              const sx = perpDist > 0.5 ? -perpX / perpDist : -uy;
              const sy = perpDist > 0.5 ? -perpY / perpDist : ux;
              targetX += sx * sidestep;
              targetY += sy * sidestep;
            }
          }
        }
      }
      if (!isCutRunner && canonDribbleTarget && carrierDribbleIntent !== 'none') {
        const cdx = targetX - canonDribbleTarget.x;
        const cdy = targetY - canonDribbleTarget.y;
        const cDist = Math.hypot(cdx, cdy);
        if (cDist < 60) {
          const nx = cDist > 0.5 ? cdx / cDist : 0;
          const ny = cDist > 0.5 ? cdy / cDist : targetY >= 130 ? -1 : 1;
          targetX = canonDribbleTarget.x + nx * 62;
          targetY = canonDribbleTarget.y + ny * 62;
        }
      }
      targetX = Math.max(48, Math.min(426, targetX));
      targetY = Math.max(26, Math.min(234, targetY));
      if (!isCutRunner) {
        const yPeers = [canonBall.y, ...canonClaimed.map((c) => c.y)];
        if (yPeers.filter((py) => Math.abs(py - targetY) < 38).length >= 2) {
          const upY = Math.max(28, targetY - 44);
          const dnY = Math.min(232, targetY + 44);
          const upGap = Math.min(...yPeers.map((py) => Math.abs(py - upY)));
          const dnGap = Math.min(...yPeers.map((py) => Math.abs(py - dnY)));
          targetY = upGap >= dnGap ? upY : dnY;
        }
      }
    }
  }

  // Off-ball high lingering (early-season Gio/Mara): stays higher upfield instead of dropping deep to build up
  if (attackCampBias > 0.01 && ball.ownerSlot !== slotIdx && slotIdx > 0) {
    const campFloorX = Math.min(404, 285 + attackCampBias * 70);
    if (targetX < campFloorX) {
      targetX = campFloorX;
      const defaultCampY =
        activeRole % 2 === 0
          ? 76 + Math.sin(stepPhase * 0.55) * 14
          : 184 - Math.sin(stepPhase * 0.55) * 14;
      targetY =
        targetY * (1 - attackCampBias * 0.65) +
        defaultCampY * (attackCampBias * 0.65);
      // Keep two high campers spread across opposite sides of the box
      for (const claimed of canonClaimed) {
        if (Math.hypot(targetX - claimed.x, targetY - claimed.y) < 56) {
          targetY = claimed.y < 130 ? Math.max(targetY, 178) : Math.min(targetY, 82);
        }
      }
      targetY = Math.max(30, Math.min(230, targetY));
      speedMult = Math.max(0.75, speedMult * (1 - attackCampBias * 0.18));
    }
  }

  if (ball.ownerSlot !== slotIdx && slotIdx > 0) {
    const chemClamped = Math.max(0, Math.min(1, chemistry));
    speedMult *= 1 + (chemClamped - 0.5) * 0.08;
  }

  return {
    targetX: side === 'home' ? targetX : 520 - targetX,
    targetY: side === 'home' ? targetY : 260 - targetY,
    speedMult,
  };
}
