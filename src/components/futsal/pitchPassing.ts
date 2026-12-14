import type { FormationType, TacticalStyle } from '../../types';
import {
  normalizeFutsalFormation,
  type ActiveFutsalPlay,
  type DribbleIntent,
  type DribbleOptionResult,
} from './pitchTypes';
import {
  computePassFlightDuration,
  computePassLaneMargin,
  evaluatePassFlightSafety,
  isCarrierThroughOnGoal,
  isPassLaneBlocked,
} from './pitchPhysics';

export type { DribbleIntent, DribbleOptionResult };

/**
 * Evaluates leading pass targets into open space ahead of a receiver's run direction.
 * Allows passers to thread passes into space even when static feet are screened, and
 * lets receivers sprint onto the ball in stride via `b.clearTarget`.
 */
export function findLeadingPassIntoSpace(params: {
  side: 'home' | 'away';
  passerPos: { x: number; y: number };
  receiverPos: { x: number; y: number };
  receiverVel?: { vx: number; vy: number };
  receiverTarget?: { x: number; y: number } | null;
  oppPositions: { x: number; y: number }[];
  oppVelocities?: { vx: number; vy: number }[];
  passSpeedMult?: number;
  clearanceRadius?: number;
  feetOpen?: boolean;
  chemistry?: number;
}): { x: number; y: number; isSpacePass: boolean } {
  const {
    side,
    passerPos,
    receiverPos,
    receiverVel,
    receiverTarget,
    oppPositions,
    oppVelocities,
    passSpeedMult = 1,
    clearanceRadius = 16,
    feetOpen = false,
    chemistry = 0.5,
  } = params;
  const chemClamped = Math.max(0, Math.min(1, chemistry));

  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const toCanonVel = (v: { vx: number; vy: number }) =>
    side === 'home' ? v : { vx: -v.vx, vy: -v.vy };

  const canonPasser = toCanon(passerPos);
  const canonRecv = toCanon(receiverPos);
  const canonOpp = oppPositions.map(toCanon);
  const canonOppVel = oppVelocities ? oppVelocities.map(toCanonVel) : undefined;
  const canonTarget = receiverTarget ? toCanon(receiverTarget) : null;
  const canonVel = receiverVel ? toCanonVel(receiverVel) : null;

  let ux = 1;
  let uy = 0;
  if (canonTarget) {
    const tdx = canonTarget.x - canonRecv.x;
    const tdy = canonTarget.y - canonRecv.y;
    const tLen = Math.hypot(tdx, tdy);
    if (tLen >= 12) {
      ux = tdx / tLen;
      uy = tdy / tLen;
    } else if (canonVel && Math.hypot(canonVel.vx, canonVel.vy) >= 0.35) {
      const vLen = Math.hypot(canonVel.vx, canonVel.vy);
      ux = canonVel.vx / vLen;
      uy = canonVel.vy / vLen;
    }
  } else if (canonVel && Math.hypot(canonVel.vx, canonVel.vy) >= 0.35) {
    const vLen = Math.hypot(canonVel.vx, canonVel.vy);
    ux = canonVel.vx / vLen;
    uy = canonVel.vy / vLen;
  }

  // Never play a pass into space for a teammate retreating toward own goal or sitting deep behind the ball
  if (ux < -0.1 || canonRecv.x < canonPasser.x - 24) {
    return { x: receiverPos.x, y: receiverPos.y, isSpacePass: false };
  }
  if (feetOpen && ux < 0.25) {
    return { x: receiverPos.x, y: receiverPos.y, isSpacePass: false };
  }

  const fwdUx = Math.max(0.35, ux);
  const clampPt = (x: number, y: number, maxX = 418) => ({
    x: Math.max(54, Math.min(maxX, x)),
    y: Math.max(28, Math.min(232, y)),
  });

  const borderY = canonRecv.y <= 130 ? 30 : 230;
  const nearBorder = Math.abs(canonRecv.y - borderY) <= 44;
  const headingToBorder =
    (canonRecv.y <= 130 ? uy <= -0.22 : uy >= 0.22) &&
    Math.abs(canonRecv.y - borderY) <= 68;
  const passerOnSameBorder =
    Math.abs(canonPasser.y - borderY) <= 34 &&
    Math.abs(canonRecv.y - borderY) <= 58;

  const candidates = [
    clampPt(canonRecv.x + fwdUx * 36, canonRecv.y + uy * 36),
    clampPt(canonRecv.x + fwdUx * 58, canonRecv.y + uy * 58),
    clampPt(canonRecv.x + 42, canonRecv.y),
    clampPt(
      canonRecv.x + 48,
      canonRecv.y <= 130
        ? Math.max(28, canonRecv.y - 16)
        : Math.min(232, canonRecv.y + 16)
    ),
    clampPt(canonRecv.x + 54, 130 + (canonRecv.y - 130) * 0.7),
  ];

  // Parallel touchline border passes (upper/lower borders) so wingers can sprint onto the ball
  if (nearBorder || headingToBorder || passerOnSameBorder) {
    candidates.push(clampPt(canonRecv.x + 48, borderY, 444));
    candidates.push(clampPt(canonRecv.x + 70, borderY, 448));
  }
  // Attacking corner pockets so receivers can run into the corners behind/outside packed defenders
  if (
    (canonRecv.x >= 305 || canonPasser.x >= 265) &&
    canonPasser.x < 395 &&
    (nearBorder || headingToBorder || Math.abs(canonRecv.y - 130) >= 48)
  ) {
    candidates.push(clampPt(Math.max(canonRecv.x + 42, 424), borderY, 450));
    candidates.push(
      clampPt(
        Math.min(448, Math.max(canonRecv.x + 34, 412)),
        canonRecv.y <= 130 ? 44 : 216,
        450
      )
    );
    if (canonRecv.x >= 360) {
      candidates.push(clampPt(Math.min(448, canonRecv.x + 14), borderY, 450));
    }
  }

  let bestCand: { x: number; y: number } | null = null;
  let bestScore = -Infinity;

  for (let i = 0; i < candidates.length; i++) {
    const lead = candidates[i]!;
    const isBorderOrCorner =
      (lead.y <= 48 || lead.y >= 212) &&
      (lead.x >= 340 ||
        Math.abs(lead.y - canonRecv.y) <= 22 ||
        Math.abs(lead.y - 130) > Math.abs(canonRecv.y - 130) + 14);
    // Space pass must advance toward opponent goal (with smaller dx threshold for wide corner stretches)
    if (
      lead.x <
      canonRecv.x + (isBorderOrCorner ? 12 : feetOpen ? 24 : 18)
    ) {
      continue;
    }
    if (lead.x < canonPasser.x + 8) continue;

    const rdx = lead.x - canonRecv.x;
    const rdy = lead.y - canonRecv.y;
    const recvDist = Math.hypot(rdx, rdy);
    if (recvDist < 18 || recvDist > (isBorderOrCorner ? 80 : 76)) continue;

    const align = (rdx * ux + rdy * uy) / recvDist;
    const minAlign = feetOpen
      ? 0.55 - (chemClamped - 0.5) * 0.14
      : 0.15 - (chemClamped - 0.5) * 0.1;
    if (align < minAlign) continue;

    if (
      isPassLaneBlocked(
        canonPasser.x,
        canonPasser.y,
        lead.x,
        lead.y,
        canonOpp,
        clearanceRadius
      )
    ) {
      continue;
    }

    let minOppDist = Infinity;
    for (let k = 1; k < canonOpp.length; k++) {
      const opp = canonOpp[k]!;
      const d = Math.hypot(lead.x - opp.x, lead.y - opp.y);
      if (d < minOppDist) minOppDist = d;
    }
    if (minOppDist < 22) continue;
    if (recvDist > minOppDist * 0.92 + 8) continue;
    if (feetOpen && minOppDist < 34) continue;

    if (canonOppVel) {
      const flightDur = computePassFlightDuration(
        canonPasser,
        lead,
        passSpeedMult,
        'normal'
      );
      const safety = evaluatePassFlightSafety({
        from: canonPasser,
        to: lead,
        isSpacePass: true,
        oppPositions: canonOpp,
        oppVelocities: canonOppVel,
        flightDurationSecs: flightDur,
        interceptRadius: Math.max(10.5, clearanceRadius - 3.5),
      });
      if (!safety.safe) continue;
      if (recvDist > safety.receiverMarkerDistAtArrival * 0.95 + 6) continue;
    }

    const score =
      Math.min(minOppDist, 95) * 1.35 +
      (rdx * ux + rdy * uy) * 0.65 +
      (lead.x - canonRecv.x) * 0.45 +
      (align >= 0.45 ? (chemClamped - 0.5) * 14 : 0) +
      (isBorderOrCorner && minOppDist >= 34 ? 4 : 0) -
      recvDist * 0.2;
    if (score > bestScore) {
      bestScore = score;
      bestCand = lead;
    }
  }

  if (!bestCand) {
    return { x: receiverPos.x, y: receiverPos.y, isSpacePass: false };
  }

  return {
    x: side === 'home' ? bestCand.x : 520 - bestCand.x,
    y: side === 'home' ? bestCand.y : 260 - bestCand.y,
    isSpacePass: true,
  };
}

/**
 * Selects an unblocked pass target strictly from `openCandidates`.
 * Returns `null` when all teammates are screened so the carrier dribbles to open a passing lane
 * instead of forcing a pass through defenders.
 */
export function selectOpenPassTarget(params: {
  openCandidates: number[];
  preferredSlot: number;
  oneTwoPasserSlot: number | null;
  canReturnOneTwo: boolean;
  counterRunnerSlot: number | null;
  roll: number;
}): number | null {
  const {
    openCandidates,
    preferredSlot,
    oneTwoPasserSlot,
    canReturnOneTwo,
    counterRunnerSlot,
    roll,
  } = params;
  if (openCandidates.length === 0) return null;
  if (
    canReturnOneTwo &&
    oneTwoPasserSlot !== null &&
    openCandidates.includes(oneTwoPasserSlot)
  ) {
    return oneTwoPasserSlot;
  }
  if (counterRunnerSlot !== null && openCandidates.includes(counterRunnerSlot)) {
    return counterRunnerSlot;
  }
  if (openCandidates.includes(preferredSlot)) {
    return preferredSlot;
  }
  return openCandidates[roll % openCandidates.length] ?? null;
}

/**
 * Detects whether a high attacking reference (Pívot or front pair) has received
 * with a defender pinning their back-to-goal channel, triggering a de cara layoff.
 */
export function detectPivotBackToGoal(params: {
  side: 'home' | 'away';
  carrierSlot: number;
  carrierRole: number;
  formation?: FormationType | string;
  isPivotShape: boolean;
  carrierPos: { x: number; y: number };
  oppPositions: { x: number; y: number }[];
}): { isBackToGoal: boolean; markerDist: number } {
  const {
    side,
    carrierSlot,
    carrierRole,
    formation,
    isPivotShape,
    carrierPos,
    oppPositions,
  } = params;
  if (carrierSlot <= 0) {
    return { isBackToGoal: false, markerDist: Infinity };
  }
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonCarrier = toCanon(carrierPos);
  const fmt = normalizeFutsalFormation(formation, isPivotShape);
  const isHighRefRole =
    fmt === '1-1-2-1' || fmt === '1-2-1-1'
      ? carrierRole === 4
      : carrierRole >= 3;
  if (
    !isHighRefRole ||
    canonCarrier.x < 285 ||
    canonCarrier.x > 405 ||
    Math.abs(canonCarrier.y - 130) > 68
  ) {
    return { isBackToGoal: false, markerDist: Infinity };
  }

  let markerDist = Infinity;
  for (let i = 1; i < oppPositions.length; i++) {
    const opp = toCanon(oppPositions[i]!);
    if (
      opp.x >= canonCarrier.x - 10 &&
      opp.x <= canonCarrier.x + 42 &&
      Math.abs(opp.y - canonCarrier.y) <= 32
    ) {
      const d = Math.hypot(opp.x - canonCarrier.x, opp.y - canonCarrier.y);
      if (d <= 44 && d < markerDist) {
        markerDist = d;
      }
    }
  }

  return {
    isBackToGoal: markerDist <= 44,
    markerDist,
  };
}

/**
 * Sets 1-2 touch reception decision cadence scaled by live defensive pressure,
 * trap escapes, back-to-goal pivot hold-ups, and active wall-pass combinations.
 */
export function computeReceptionDecisionCooldown(params: {
  receiverSlot: number;
  receiverPos: { x: number; y: number };
  oppPositions: { x: number; y: number }[];
  ownerTactic: TacticalStyle | string;
  defTactic: TacticalStyle | string;
  oneTwoActiveForReceiver: boolean;
  counterBreakSecs: number;
  pivotLayoffPending: boolean;
  isTrapEscape: boolean;
  isPivotBackToGoal: boolean;
  stepCounter: number;
  receiverPassing?: number;
  markerDefending?: number;
  playmakerTier?: 0 | 1 | 2;
  clutchActive?: boolean;
  pressComposureDelta?: number;
  hasClearBoxShot?: boolean;
}): number {
  const {
    receiverSlot,
    receiverPos,
    oppPositions,
    ownerTactic,
    defTactic,
    oneTwoActiveForReceiver,
    counterBreakSecs,
    pivotLayoffPending,
    isTrapEscape,
    isPivotBackToGoal,
    stepCounter,
    receiverPassing,
    markerDefending,
    playmakerTier = 0,
    clutchActive = false,
    pressComposureDelta = 0,
    hasClearBoxShot = false,
  } = params;
  let minOppDist = Infinity;
  for (let i = 1; i < oppPositions.length; i++) {
    const opp = oppPositions[i]!;
    const d = Math.hypot(receiverPos.x - opp.x, receiverPos.y - opp.y);
    if (d < minOppDist) minOppDist = d;
  }

  const skillDelta =
    receiverPassing !== undefined || markerDefending !== undefined
      ? Math.max(
          -0.1,
          Math.min(
            0.12,
            ((markerDefending ?? 50) - (receiverPassing ?? 50)) * 0.0022
          )
        )
      : 0;
  const traitReduction =
    playmakerTier * 0.065 +
    (clutchActive ? 0.03 : 0) +
    (minOppDist <= 38 ? pressComposureDelta : 0);

  let base: number;
  if (receiverSlot === 0) {
    base = minOppDist <= 58 ? 0.26 : 0.36;
  } else if (hasClearBoxShot) {
    base = 0.14;
  } else if (
    isPivotBackToGoal ||
    pivotLayoffPending ||
    oneTwoActiveForReceiver ||
    isTrapEscape
  ) {
    base = 0.18;
  } else if (minOppDist <= 38) {
    base = 0.22;
  } else if (minOppDist <= 56 || counterBreakSecs > 0) {
    base = 0.3;
  } else if (defTactic === 'Attacking' || ownerTactic === 'Attacking') {
    base = 0.42;
  } else {
    base = 0.48 + (stepCounter % 3) * 0.08;
  }

  return Math.max(
    0.1,
    Math.min(0.55, Math.round((base + skillDelta - traitReduction) * 1000) / 1000)
  );
}

/**
 * Scores a single open pass destination by spatial utility:
 * progression, bypassed defenders, receiver separation, pass lane safety margin,
 * goal-scoring threat, active tactical runs, weak-side switches, and passer skill.
 */
export function scorePassCandidate(params: {
  side: 'home' | 'away';
  passerPos: { x: number; y: number };
  receiverSlot: number;
  receiverPos: { x: number; y: number };
  receiverVel?: { vx: number; vy: number };
  isSpacePass?: boolean;
  oppPositions: { x: number; y: number }[];
  oppVelocities?: { vx: number; vy: number }[];
  flightDurationSecs?: number;
  dynamicLaneMargin?: number;
  receiverMarkerDistAtArrival?: number;
  atkTactic: TacticalStyle | string;
  defTactic?: TacticalStyle | string;
  carrierPassing?: number;
  oneTwoPasserSlot?: number | null;
  oneTwoSecs?: number;
  cierreSurgeSlot?: number | null;
  cierreSurgeSecs?: number;
  lastPasserSlot?: number;
  counterBreakSecs?: number;
  spellPassCount?: number;
  targetSpellPasses?: number;
  isPivotLayoff?: boolean;
  activePlay?: ActiveFutsalPlay | null;
  playmakerTier?: 0 | 1 | 2;
  progressivePassBias?: number;
  partnerAffinitySlot?: number;
  partnerAffinityBonus?: number;
  rivalSlot?: number;
  rivalPassPenalty?: number;
}): number {
  const {
    side,
    passerPos,
    receiverSlot,
    receiverPos,
    receiverVel,
    isSpacePass = false,
    oppPositions,
    oppVelocities,
    flightDurationSecs,
    dynamicLaneMargin,
    receiverMarkerDistAtArrival,
    atkTactic,
    defTactic = '',
    carrierPassing = 50,
    oneTwoPasserSlot = null,
    oneTwoSecs = 0,
    cierreSurgeSlot = null,
    cierreSurgeSecs = 0,
    lastPasserSlot = -1,
    counterBreakSecs = 0,
    spellPassCount = 1,
    targetSpellPasses = 5,
    isPivotLayoff = false,
    activePlay = null,
    playmakerTier = 0,
    progressivePassBias = 0,
    partnerAffinitySlot = -1,
    partnerAffinityBonus = 0,
    rivalSlot = -1,
    rivalPassPenalty = 0,
  } = params;

  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const toCanonVel = (v: { vx: number; vy: number }) =>
    side === 'home' ? v : { vx: -v.vx, vy: -v.vy };
  const canonPasser = toCanon(passerPos);
  const canonRecv = toCanon(receiverPos);
  const canonOpp = oppPositions.map(toCanon);
  const canonOppVel = oppVelocities ? oppVelocities.map(toCanonVel) : undefined;
  const canonVel = receiverVel ? toCanonVel(receiverVel) : { vx: 0, vy: 0 };

  const passSkillFactor =
    0.8 + (Math.max(10, Math.min(99, carrierPassing)) / 100) * 0.45;
  const isCounter = atkTactic === 'Counter' || counterBreakSecs > 0;
  const isAttacking = atkTactic === 'Attacking';
  const isPenetrating = spellPassCount >= targetSpellPasses || isCounter;

  let score = 0;

  // 1. Progressive gain or de-cara Pivot layoff pocket
  const dxGain = canonRecv.x - canonPasser.x;
  if (isPivotLayoff) {
    if (
      canonRecv.x >= Math.max(210, canonPasser.x - 115) &&
      canonRecv.x <= canonPasser.x - 8
    ) {
      score += 40;
    }
    if (canonVel.vx > 0) {
      score += Math.min(35, canonVel.vx * 14);
    }
  } else if (dxGain >= 0) {
    score +=
      Math.min(180, dxGain) *
      (isCounter ? 0.58 : isAttacking ? 0.44 : isPenetrating ? 0.48 : 0.34);
  } else {
    score +=
      dxGain * (canonPasser.x < 175 ? 0.16 : isCounter ? 0.48 : 0.32);
  }

  // 2. Lines broken & receiver defender separation
  const midY = (canonPasser.y + canonRecv.y) * 0.5;
  let linesBroken = 0;
  let minDefDist = Infinity;
  let ballSideDefCount = 0;
  for (let k = 1; k < canonOpp.length; k++) {
    const opp = canonOpp[k]!;
    if (
      opp.x > canonPasser.x + 8 &&
      opp.x < canonRecv.x - 8 &&
      Math.abs(opp.y - midY) <= 85
    ) {
      linesBroken += 1;
    }
    const d = Math.hypot(canonRecv.x - opp.x, canonRecv.y - opp.y);
    if (d < minDefDist) minDefDist = d;
    if (
      (canonPasser.y < 130 && opp.y < 130) ||
      (canonPasser.y >= 130 && opp.y >= 130)
    ) {
      ballSideDefCount += 1;
    }
  }
  score +=
    linesBroken *
    (isCounter || isAttacking ? 32 : 26) *
    passSkillFactor *
    (1 + playmakerTier * 0.25);
  if (isSpacePass || dxGain >= 48) {
    score += playmakerTier * 14;
  }
  if (!isPivotLayoff && (dxGain > 16 || linesBroken > 0) && progressivePassBias !== 0) {
    score += progressivePassBias;
  }
  if (partnerAffinitySlot > 0 && receiverSlot === partnerAffinitySlot && partnerAffinityBonus > 0) {
    score += partnerAffinityBonus;
  }
  const isRivalTarget =
    rivalSlot > 0 && receiverSlot === rivalSlot && rivalPassPenalty > 0;
  if (isRivalTarget) {
    score -= rivalPassPenalty;
  }
  score += Math.min(minDefDist, 85) * 1.15;
  if (minDefDist < 24) {
    score -= 35;
  }

  // 3. Continuous & dynamic flight safety margin
  let effectiveMargin: number;
  let arrivalDefDist = receiverMarkerDistAtArrival;
  if (dynamicLaneMargin !== undefined) {
    effectiveMargin = dynamicLaneMargin;
  } else if (canonOppVel) {
    const flightSafety = evaluatePassFlightSafety({
      from: canonPasser,
      to: canonRecv,
      receiverVel: canonVel,
      isSpacePass,
      oppPositions: canonOpp,
      oppVelocities: canonOppVel,
      flightDurationSecs:
        flightDurationSecs ??
        computePassFlightDuration(canonPasser, canonRecv, 1, 'normal'),
    });
    effectiveMargin = flightSafety.minDynamicMargin;
    if (arrivalDefDist === undefined) {
      arrivalDefDist = flightSafety.receiverMarkerDistAtArrival;
    }
  } else {
    effectiveMargin = computePassLaneMargin(
      canonPasser.x,
      canonPasser.y,
      canonRecv.x,
      canonRecv.y,
      canonOpp
    );
  }
  if (effectiveMargin < 24) {
    score -= (24 - effectiveMargin) * 4.5;
  } else {
    score +=
      Math.min(28, (effectiveMargin - 24) * 1.15) +
      Math.min(24, Math.max(0, effectiveMargin - 48) * 0.5);
  }
  if (arrivalDefDist !== undefined && arrivalDefDist < 24) {
    score -= (24 - arrivalDefDist) * 2.2;
  }

  // 4. Goal-scoring threat at reception
  const recvGoal = isCarrierThroughOnGoal({
    side: 'home',
    carrierPos: canonRecv,
    oppPositions: canonOpp,
  });
  if (
    canonRecv.x >= 340 &&
    recvGoal.hasClearShotLane &&
    !recvGoal.hasTightGoalSideMarker
  ) {
    score +=
      45 +
      (canonRecv.x >= 376 ? 35 : 0) +
      (Math.abs(canonRecv.y - 130) <= 58 ? 20 : 0) +
      (recvGoal.isThrough ? 45 : 0);
  }
  if (
    !isPivotLayoff &&
    canonPasser.x >= 280 &&
    canonRecv.x >= 360 &&
    dxGain >= 25 &&
    effectiveMargin >= 22
  ) {
    score += 22;
  }
  if (
    isPivotLayoff &&
    recvGoal.hasClearShotLane &&
    !recvGoal.hasTightGoalSideMarker
  ) {
    score += 45;
  }

  // 5. Active tactical runs (1-2 tabela, Cierre surge, leading space pass, playbook plays)
  const riskBonusScale = effectiveMargin < 24 ? 0.35 : 1.0;
  if (!isRivalTarget && oneTwoSecs > 0 && receiverSlot === oneTwoPasserSlot) {
    score += (dxGain > 15 ? 72 : 58) * riskBonusScale;
  }
  if (!isRivalTarget && cierreSurgeSecs > 0 && receiverSlot === cierreSurgeSlot) {
    score += 52;
  }
  if (!isRivalTarget && isSpacePass) {
    score += 34 * passSkillFactor;
  }
  if (!isRivalTarget && activePlay && activePlay.side === side && !isPivotLayoff) {
    if (activePlay.phase === 0 && receiverSlot === activePlay.decoySlot) {
      score += 58 * riskBonusScale;
    } else if (
      activePlay.phase === 1 &&
      receiverSlot === activePlay.ruptureSlot
    ) {
      score += 78 * riskBonusScale;
    } else if (
      activePlay.phase === 1 &&
      receiverSlot === activePlay.decoySlot
    ) {
      score += 24 * riskBonusScale;
    }
  }

  // 6. Weak-side switch away from congested ball wing
  if (
    !isRivalTarget &&
    !isPivotLayoff &&
    Math.abs(canonRecv.y - canonPasser.y) >= 75 &&
    minDefDist >= 32 &&
    ballSideDefCount >= 2
  ) {
    score += atkTactic === 'Balanced' || defTactic === 'Counter' ? 48 : 36;
  }

  // 7. Anti-ping-pong penalty
  if (
    !isPivotLayoff &&
    receiverSlot === lastPasserSlot &&
    !(oneTwoSecs > 0 && receiverSlot === oneTwoPasserSlot)
  ) {
    score -= 24;
  }

  return score;
}

export interface Duel1v1Resolution {
  attackerWins: boolean;
  margin: number;
  wrongFootSecs: number;
  wrongFootTarget: { x: number; y: number };
  defenderTackleBonusSecs: number;
}

/**
 * Resolves a symmetric 1v1 feint-vs-read duel between an attacking carrier and an isolated marker.
 * If the attacker wins, the defender over-commits to the feinted shoulder (`wrongFootTarget`)
 * for a short lag window so the carrier can burst into space. If the defender wins, she stays
 * locked on and gains a tighter tackle window.
 */
export function resolve1v1FeintDuel(params: {
  side: 'home' | 'away';
  carrierPos: { x: number; y: number };
  markerPos: { x: number; y: number };
  dribbleTarget: { x: number; y: number };
  carrierPace: number;
  carrierPassing: number;
  carrierShooting: number;
  dribbleBias?: number;
  turboTier?: 0 | 1 | 2;
  markerDefending: number;
  markerPace: number;
  markerPhysical: number;
  brickTier?: 0 | 1 | 2;
  stepCounter: number;
}): Duel1v1Resolution {
  const {
    side,
    carrierPos,
    markerPos,
    dribbleTarget,
    carrierPace,
    carrierPassing,
    carrierShooting,
    dribbleBias = 0,
    turboTier = 0,
    markerDefending,
    markerPace,
    markerPhysical,
    brickTier = 0,
    stepCounter,
  } = params;

  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const toWorld = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };

  const cCarrier = toCanon(carrierPos);
  const cMarker = toCanon(markerPos);
  const cTarget = toCanon(dribbleTarget);

  const atkScore =
    carrierPace * 0.48 +
    carrierPassing * 0.3 +
    carrierShooting * 0.22 +
    dribbleBias * 0.55 +
    turboTier * 6;
  const defScore =
    markerDefending * 0.58 +
    markerPace * 0.24 +
    markerPhysical * 0.18 +
    brickTier * 6;
  const deterministicJitter = ((Math.abs(stepCounter) * 37 + 17) % 15) - 7;
  const margin = Number((atkScore - defScore + deterministicJitter).toFixed(2));
  const attackerWins = margin >= 0;

  const realCutSign =
    Math.abs(cTarget.y - cCarrier.y) >= 4
      ? Math.sign(cTarget.y - cCarrier.y)
      : cMarker.y >= cCarrier.y
      ? -1
      : 1;
  const feintSign = -realCutSign;
  const canonWrongFoot = {
    x: Math.max(46, Math.min(474, cMarker.x - 10)),
    y: Math.max(24, Math.min(236, cMarker.y + feintSign * 26)),
  };

  return {
    attackerWins,
    margin,
    wrongFootSecs: attackerWins
      ? Math.max(0.48, Math.min(0.78, Number((0.52 + margin * 0.011).toFixed(3))))
      : 0,
    wrongFootTarget: toWorld(canonWrongFoot),
    defenderTackleBonusSecs: attackerWins ? 0 : 0.035,
  };
}

/**
 * Evaluates space-attacking, 1v1 take-on, lane-opening, and backward turn/shield dribble
 * destinations around the carrier so ball handlers drive into open court, turn back to a
 * support partner when outpaced or blocked ahead, or shift angles to unlock teammates.
 */
export function evaluateBestDribbleOption(params: {
  side: 'home' | 'away';
  carrierPos: { x: number; y: number };
  ownPositions: { x: number; y: number }[];
  oppPositions: { x: number; y: number }[];
  oppVelocities?: { vx: number; vy: number }[];
  atkTactic: TacticalStyle | string;
  defTactic?: TacticalStyle | string;
  carrierPace?: number;
  markerPace?: number;
  carrierShooting?: number;
  carrierPassing?: number;
  carrySecs?: number;
  buildUpSecs?: number;
  isPivotLayoff?: boolean;
  activePlay?: ActiveFutsalPlay | null;
  oneTwoPasserSlot?: number | null;
  oneTwoSecs?: number;
  prevTarget?: { x: number; y: number } | null;
  currentOpenCount?: number;
  finisherTier?: 0 | 1 | 2;
  turboTier?: 0 | 1 | 2;
  dribbleBias?: number;
  shotAggression?: number;
  rivalSlot?: number;
  rivalPassPenalty?: number;
}): DribbleOptionResult {
  const {
    side,
    carrierPos,
    ownPositions,
    oppPositions,
    oppVelocities,
    atkTactic,
    defTactic = '',
    carrierPace = 50,
    markerPace = 55,
    carrierShooting = 50,
    carrierPassing = 50,
    carrySecs = 0,
    buildUpSecs = 0,
    isPivotLayoff = false,
    activePlay = null,
    oneTwoPasserSlot = null,
    oneTwoSecs = 0,
    prevTarget = null,
    currentOpenCount,
    finisherTier = 0,
    turboTier = 0,
    dribbleBias = 0,
    shotAggression = 0,
    rivalSlot = -1,
    rivalPassPenalty = 0,
  } = params;

  if (isPivotLayoff || buildUpSecs > 0) {
    return {
      targetX: carrierPos.x,
      targetY: carrierPos.y,
      score: -Infinity,
      intent: 'none',
      speedMult: 1,
      opensNewLane: false,
      unlocksShot: false,
    };
  }

  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const toCanonVel = (v: { vx: number; vy: number }) =>
    side === 'home' ? v : { vx: -v.vx, vy: -v.vy };
  const canonCarrier = toCanon(carrierPos);
  const canonOwn = ownPositions.map(toCanon);
  const canonOpp = oppPositions.map(toCanon);
  const canonOppVel = oppVelocities ? oppVelocities.map(toCanonVel) : undefined;
  const canonPrevTarget = prevTarget ? toCanon(prevTarget) : null;

  let hasFrontalBlocker = false;
  for (let k = 1; k < canonOpp.length; k++) {
    const opp = canonOpp[k]!;
    const dist = Math.hypot(opp.x - canonCarrier.x, opp.y - canonCarrier.y);
    if (
      opp.x >= canonCarrier.x - 4 &&
      opp.x <= canonCarrier.x + 48 &&
      Math.abs(opp.y - canonCarrier.y) <= 28 &&
      dist <= 40
    ) {
      hasFrontalBlocker = true;
      break;
    }
  }

  if (
    (canonCarrier.x >= 388 &&
      ((currentOpenCount ?? 1) > 0 || !hasFrontalBlocker)) ||
    (carrySecs >= 1.85 && (currentOpenCount ?? 1) > 0)
  ) {
    return {
      targetX: carrierPos.x,
      targetY: carrierPos.y,
      score: -Infinity,
      intent: 'none',
      speedMult: 1,
      opensNewLane: false,
      unlocksShot: false,
    };
  }

  const teammates: { slot: number; pos: { x: number; y: number } }[] = [];
  for (let k = 1; k < canonOwn.length; k++) {
    const tm = canonOwn[k]!;
    if (Math.hypot(tm.x - canonCarrier.x, tm.y - canonCarrier.y) > 10) {
      teammates.push({ slot: k, pos: tm });
    }
  }

  const avoidRivalLane = rivalSlot > 0 && rivalPassPenalty >= 60;
  const prioritySlots = new Set<number>();
  if (activePlay && activePlay.side === side) {
    const playSlot =
      activePlay.phase === 1 ? activePlay.ruptureSlot : activePlay.decoySlot;
    if (!avoidRivalLane || playSlot !== rivalSlot) {
      prioritySlots.add(playSlot);
    }
  }
  if (
    oneTwoSecs > 0 &&
    oneTwoPasserSlot !== null &&
    (!avoidRivalLane || oneTwoPasserSlot !== rivalSlot)
  ) {
    prioritySlots.add(oneTwoPasserSlot);
  }

  let curOpen = 0;
  let curBestMargin = 0;
  const curMarginsBySlot: Record<number, number> = {};
  for (const tm of teammates) {
    const m = computePassLaneMargin(
      canonCarrier.x,
      canonCarrier.y,
      tm.pos.x,
      tm.pos.y,
      canonOpp
    );
    curMarginsBySlot[tm.slot] = m;
    if (avoidRivalLane && tm.slot === rivalSlot) continue;
    if (m >= 20) curOpen += 1;
    if (m > curBestMargin) curBestMargin = m;
  }

  let nearestMarkerIdx = 1;
  let nearestMarker = canonOpp[1] ?? { x: 400, y: 130 };
  let minMarkerDist = Infinity;
  for (let k = 1; k < canonOpp.length; k++) {
    const opp = canonOpp[k]!;
    const d = Math.hypot(opp.x - canonCarrier.x, opp.y - canonCarrier.y);
    if (d < minMarkerDist) {
      minMarkerDist = d;
      nearestMarker = opp;
      nearestMarkerIdx = k;
    }
  }

  const curGoal = isCarrierThroughOnGoal({
    side: 'home',
    carrierPos: canonCarrier,
    oppPositions: canonOpp,
  });

  const clampCand = (x: number, y: number) => ({
    x: Math.max(54, Math.min(416, x)),
    y: Math.max(26, Math.min(234, y)),
  });
  const offsets: [number, number][] = [
    [56, 0],
    [78, 0],
    [54, 36],
    [54, -36],
    [48, 42],
    [48, -42],
    [62, 20],
    [62, -20],
    [0, 56],
    [0, -56],
    [10, 66],
    [10, -66],
    [-10, 56],
    [-10, -56],
    [14, 46],
    [14, -46],
    [30, 48],
    [30, -48],
    [-22, 44],
    [-22, -44],
    [-40, 0],
    [-56, 0],
    [-38, 28],
    [-38, -28],
    [-52, 22],
    [-52, -22],
  ];

  const passPlaymakerFactor =
    0.85 + (Math.max(10, Math.min(99, carrierPassing)) / 100) * 0.45;
  const needLane =
    curOpen === 0 ||
    (currentOpenCount !== undefined && currentOpenCount === 0) ||
    curBestMargin < 24;
  const paceDisadvantage = carrierPace <= markerPace + 4;
  const frontalPressured =
    hasFrontalBlocker &&
    (paceDisadvantage ||
      minMarkerDist <= 34 ||
      needLane ||
      curGoal.hasTightGoalSideMarker);
  const paceShootBonus = (carrierPace * 0.65 + carrierShooting * 0.35 - 48) * 0.9;
  const tacticDrive =
    atkTactic === 'Attacking' ? 18 : atkTactic === 'Counter' ? 14 : 6;

  let bestCanon: {
    x: number;
    y: number;
    score: number;
    intent: DribbleIntent;
    speedMult: number;
    opensNewLane: boolean;
    unlocksShot: boolean;
  } | null = null;

  for (let i = 0; i < offsets.length; i++) {
    const [oxOff, oyOff] = offsets[i]!;
    const cand = clampCand(canonCarrier.x + oxOff, canonCarrier.y + oyOff);
    if (Math.hypot(cand.x - canonCarrier.x, cand.y - canonCarrier.y) < 16) {
      continue;
    }
    let minMateDist = Infinity;
    let minMidMateDist = Infinity;
    for (const tm of teammates) {
      const md = Math.hypot(cand.x - tm.pos.x, cand.y - tm.pos.y);
      if (md < minMateDist) minMateDist = md;
      const midMd = Math.hypot(
        (canonCarrier.x + cand.x) * 0.5 - tm.pos.x,
        (canonCarrier.y + cand.y) * 0.5 - tm.pos.y
      );
      if (midMd < minMidMateDist) minMidMateDist = midMd;
    }
    const minGap = oxOff <= 16 ? 50 : 50;
    if (minMateDist < minGap) {
      continue;
    }
    const mateCrowdPenalty =
      (minMateDist < 62 ? (62 - minMateDist) * 1.45 : 0) +
      (minMidMateDist < 42 ? (42 - minMidMateDist) * 0.8 : 0) +
      (teammates.filter((tm) => Math.abs(tm.pos.y - cand.y) < 34).length >= 2
        ? 26
        : 0);

    let minPathOppDist = Infinity;
    let destMinOppDist = Infinity;
    for (let step = 0; step < 3; step++) {
      const t = step === 0 ? 0.35 : step === 1 ? 0.7 : 1.0;
      const px = canonCarrier.x + (cand.x - canonCarrier.x) * t;
      const py = canonCarrier.y + (cand.y - canonCarrier.y) * t;
      for (let k = 1; k < canonOpp.length; k++) {
        const opp = canonOpp[k]!;
        const ov = canonOppVel?.[k];
        const ox = opp.x + (ov ? ov.vx * (t * 8.4 * 0.55) : 0);
        const oy = opp.y + (ov ? ov.vy * (t * 8.4 * 0.55) : 0);
        const d = Math.hypot(px - ox, py - oy);
        if (d < minPathOppDist) minPathOppDist = d;
        if (step === 2 && d < destMinOppDist) destMinOppDist = d;
      }
    }
    if (minPathOppDist < 16.5 || destMinOppDist < 20) continue;

    let candOpen = 0;
    let candBestMargin = 0;
    let playUnlockBonus = 0;
    let hasTrailingPartnerLane = false;
    for (const tm of teammates) {
      if (avoidRivalLane && tm.slot === rivalSlot) continue;
      const m = computePassLaneMargin(
        cand.x,
        cand.y,
        tm.pos.x,
        tm.pos.y,
        canonOpp
      );
      if (m >= 20) candOpen += 1;
      if (m > candBestMargin) candBestMargin = m;
      if (tm.pos.x <= canonCarrier.x - 14 && m >= 20) {
        hasTrailingPartnerLane = true;
      }
      if (
        prioritySlots.has(tm.slot) &&
        (curMarginsBySlot[tm.slot] ?? 0) < 22 &&
        m >= 24
      ) {
        playUnlockBonus += 32;
      }
    }

    const opensNewLane =
      candOpen > curOpen ||
      (curBestMargin < 24 && candBestMargin >= curBestMargin + 12);
    const marginGain = Math.max(
      0,
      Math.min(70, candBestMargin) - Math.min(70, curBestMargin)
    );
    const laneOpenScore = needLane
      ? ((candOpen - curOpen) * 44 + marginGain * 1.15 + playUnlockBonus) *
        passPlaymakerFactor
      : marginGain * 0.35 + playUnlockBonus * 0.5;

    const dx = cand.x - canonCarrier.x;
    const destGoal = isCarrierThroughOnGoal({
      side: 'home',
      carrierPos: cand,
      oppPositions: canonOpp,
    });
    const unlocksShot =
      cand.x >= 364 &&
      Math.abs(cand.y - 130) <= 68 &&
      destGoal.hasClearShotLane &&
      !destGoal.hasTightGoalSideMarker;

    let coverCount = 0;
    if (
      nearestMarker.x >= canonCarrier.x - 6 &&
      nearestMarker.x <= canonCarrier.x + 56 &&
      minMarkerDist <= 52
    ) {
      for (let k = 1; k < canonOpp.length; k++) {
        if (k === nearestMarkerIdx) continue;
        const opp = canonOpp[k]!;
        if (
          opp.x > nearestMarker.x + 8 &&
          opp.x < cand.x + 115 &&
          Math.abs(opp.y - cand.y) <= 78
        ) {
          coverCount += 1;
        }
      }
    } else {
      coverCount = 1;
    }
    const canChallenge1v1 =
      carrierPace >= markerPace - 4 || dribbleBias >= 6 || turboTier > 0;
    const frontalTakeOnBlocked =
      hasFrontalBlocker &&
      (minPathOppDist < 16.5 ||
        (!canChallenge1v1 && (coverCount > 0 || minMarkerDist <= 26)) ||
        (coverCount > 0 && minPathOppDist < 19.5));
    const isTakeOn1v1 =
      !frontalTakeOnBlocked &&
      coverCount === 0 &&
      canChallenge1v1 &&
      cand.x > nearestMarker.x + 8 &&
      minPathOppDist >= 16.5 &&
      destMinOppDist >= 24 &&
      minMarkerDist >= 20;

    let shotAngleOpeningBonus = 0;
    if (cand.x >= 325 && Math.abs(cand.y - 130) <= 68 && dx >= 8) {
      const gkCanon = canonOpp[0] ?? { x: 484, y: 130 };
      const curGkSep = Math.abs(canonCarrier.y - gkCanon.y);
      const candGkSep = Math.abs(cand.y - gkCanon.y);
      if (candGkSep > curGkSep + 8 && Math.abs(cand.y - 130) >= 20) {
        shotAngleOpeningBonus += Math.min(22, (candGkSep - curGkSep) * 0.55);
      }
      if (
        nearestMarker.x >= canonCarrier.x - 4 &&
        Math.abs(cand.y - nearestMarker.y) >
          Math.abs(canonCarrier.y - nearestMarker.y) + 12
      ) {
        shotAngleOpeningBonus += 14;
      }
    }

    const lowBlockDrive =
      defTactic === 'Counter' && canonCarrier.x < 305 && dx >= 28 ? 24 : 0;
    const curAbsY = Math.abs(canonCarrier.y - 130);
    const candAbsY = Math.abs(cand.y - 130);
    const inwardGain = curAbsY - candAbsY;
    const isCutInsideMove =
      canonCarrier.x >= 320 &&
      curAbsY >= 46 &&
      inwardGain >= 26 &&
      cand.x >= 312 &&
      candAbsY <= 64 &&
      dx <= 34;

    let cutInsideScore = 0;
    if (isCutInsideMove) {
      cutInsideScore =
        inwardGain * 1.15 +
        (candAbsY <= 48 && cand.x >= 340 ? 34 : 0) +
        (candAbsY <= 48 && cand.x >= 364 ? 22 : 0) +
        (unlocksShot && (curAbsY > 48 || !curGoal.hasClearShotLane)
          ? 52
          : unlocksShot
          ? 24
          : 0) +
        (destGoal.isThrough ? 45 : 0) +
        Math.min(34, Math.max(0, destMinOppDist - 24) * 0.85) +
        tacticDrive * 0.75 +
        paceShootBonus * 0.9 +
        finisherTier * 14 +
        (unlocksShot ? finisherTier * 10 + Math.max(0, shotAggression) * 1.4 : 0) +
        Math.max(0, shotAggression) * 0.9;
      if (minMarkerDist < 30 && !needLane && !isTakeOn1v1 && !unlocksShot) {
        cutInsideScore -= 45;
      } else if (
        minMarkerDist < 42 &&
        !needLane &&
        !isTakeOn1v1 &&
        !unlocksShot
      ) {
        cutInsideScore -= 16;
      }
    }

    let spaceDriveScore = 0;
    if (dx > 12) {
      const diagonalInwardBonus =
        canonCarrier.x >= 295 && curAbsY >= 46 && inwardGain > 12
          ? inwardGain * 0.45
          : 0;
      const flankDeadEndPenalty =
        canonCarrier.x >= 325 &&
        curAbsY >= 58 &&
        candAbsY >= curAbsY - 6 &&
        cand.x >= 365
          ? -28
          : 0;
      spaceDriveScore =
        dx *
          (atkTactic === 'Attacking'
            ? 0.85
            : atkTactic === 'Counter'
            ? 0.78
            : 0.62) +
        Math.min(42, Math.max(0, destMinOppDist - 26) * 0.9) +
        (cand.x >= 260 && cand.x <= 386 ? 16 : 0) +
        tacticDrive +
        lowBlockDrive +
        paceShootBonus +
        diagonalInwardBonus +
        flankDeadEndPenalty +
        turboTier * 16 +
        (isTakeOn1v1 ? turboTier * 12 : 0) +
        (unlocksShot && !curGoal.hasClearShotLane
          ? 46 + Math.max(0, shotAggression) * 1.5
          : unlocksShot
          ? 24 + Math.max(0, shotAggression) * 1.1
          : 0) +
        (destGoal.isThrough ? 55 + Math.max(0, shotAggression) * 1.2 : 0) +
        (isTakeOn1v1
          ? 44 + Math.max(0, carrierPace - 48) * 0.55 + dribbleBias * 1.25
          : 0) +
        shotAngleOpeningBonus -
        (frontalTakeOnBlocked ? 48 : 0);
    }

    if (minMarkerDist < 34 && !needLane && !isTakeOn1v1 && !unlocksShot) {
      spaceDriveScore -= 55;
    } else if (
      minMarkerDist < 46 &&
      !needLane &&
      !isTakeOn1v1 &&
      !unlocksShot
    ) {
      spaceDriveScore -= 20;
    }

    let turnBackScore = 0;
    if (
      dx <= -18 &&
      (canonCarrier.x >= 210 || minMarkerDist <= 28) &&
      frontalPressured &&
      needLane
    ) {
      const sepGain = Math.max(0, destMinOppDist - minMarkerDist);
      turnBackScore =
        Math.min(36, sepGain * 1.45) +
        (hasTrailingPartnerLane ? 42 : 0) +
        (needLane ? 34 : 0) +
        (paceDisadvantage ? 28 : 0) +
        (minMarkerDist <= 32 ? 26 : 0) +
        (canonCarrier.x >= 290 ? 14 : 0);
    }

    let continuity = 0;
    if (canonPrevTarget) {
      const distPrev = Math.hypot(
        cand.x - canonPrevTarget.x,
        cand.y - canonPrevTarget.y
      );
      continuity = -distPrev * 0.45 + (distPrev <= 30 ? 34 : 0);
    }

    const bestAttackMoveScore = Math.max(
      spaceDriveScore,
      cutInsideScore,
      turnBackScore
    );
    const totalScore =
      64 +
      dribbleBias +
      bestAttackMoveScore +
      laneOpenScore +
      Math.min(26, (destMinOppDist - 22) * 0.45) +
      continuity -
      mateCrowdPenalty -
      carrySecs * 36;

    const intent: DribbleIntent = isTakeOn1v1
      ? 'take_on_1v1'
      : dx <= -18 &&
        turnBackScore > 0 &&
        turnBackScore >= Math.max(spaceDriveScore, cutInsideScore)
      ? 'turn_back'
      : isCutInsideMove &&
        cutInsideScore >= spaceDriveScore &&
        (!needLane || cutInsideScore >= laneOpenScore)
      ? 'cut_inside'
      : needLane && laneOpenScore >= bestAttackMoveScore
      ? 'lane_open'
      : dx > 16
      ? 'space_drive'
      : isCutInsideMove
      ? 'cut_inside'
      : 'lane_open';
    const speedMult =
      (intent === 'take_on_1v1' || unlocksShot
        ? 1.27
        : intent === 'cut_inside'
        ? 1.24
        : intent === 'space_drive'
        ? 1.23
        : intent === 'turn_back'
        ? 1.18
        : 1.2) +
      turboTier * 0.06;

    if (!bestCanon || totalScore > bestCanon.score) {
      bestCanon = {
        x: cand.x,
        y: cand.y,
        score: totalScore,
        intent,
        speedMult,
        opensNewLane,
        unlocksShot,
      };
    }
  }

  if (!bestCanon) {
    return {
      targetX: carrierPos.x,
      targetY: carrierPos.y,
      score: -Infinity,
      intent: 'none',
      speedMult: 1,
      opensNewLane: false,
      unlocksShot: false,
    };
  }

  return {
    targetX: side === 'home' ? bestCanon.x : 520 - bestCanon.x,
    targetY: side === 'home' ? bestCanon.y : 260 - bestCanon.y,
    score: bestCanon.score,
    intent: bestCanon.intent,
    speedMult: bestCanon.speedMult,
    opensNewLane: bestCanon.opensNewLane,
    unlocksShot: bestCanon.unlocksShot,
  };
}

/**
 * Evaluates all open pass destinations against aggressive space/lane-opening dribbles,
 * returning either the highest-utility receiver or `'carry'` with the winning dribble target.
 */
export function chooseUtilityPassOrCarry(params: {
  side: 'home' | 'away';
  carrierPos: { x: number; y: number };
  openCandidates: number[];
  ownPositions: { x: number; y: number }[];
  ownVelocities?: { vx: number; vy: number }[];
  oppPositions: { x: number; y: number }[];
  oppVelocities?: { vx: number; vy: number }[];
  passSpeedMult?: number;
  spaceLeadTargets?: Record<number, { x: number; y: number }>;
  atkTactic: TacticalStyle | string;
  defTactic?: TacticalStyle | string;
  carrierPassing?: number;
  carrierShooting?: number;
  carrierPace?: number;
  markerPace?: number;
  oneTwoPasserSlot?: number | null;
  oneTwoSecs?: number;
  cierreSurgeSlot?: number | null;
  cierreSurgeSecs?: number;
  lastPasserSlot?: number;
  counterBreakSecs?: number;
  buildUpSecs?: number;
  carrySecs?: number;
  spellPassCount?: number;
  targetSpellPasses?: number;
  roll?: number;
  isPivotLayoff?: boolean;
  activePlay?: ActiveFutsalPlay | null;
  prevDribbleTarget?: { x: number; y: number } | null;
  finisherTier?: 0 | 1 | 2;
  turboTier?: 0 | 1 | 2;
  playmakerTier?: 0 | 1 | 2;
  dribbleBias?: number;
  shotAggression?: number;
  progressivePassBias?: number;
  partnerAffinitySlot?: number;
  partnerAffinityBonus?: number;
  rivalSlot?: number;
  rivalPassPenalty?: number;
}): {
  action: 'pass' | 'carry';
  targetSlot: number | null;
  bestPassScore: number;
  carryUtility: number;
  dribbleTarget?: { x: number; y: number } | null;
  dribbleIntent?: DribbleIntent;
  dribbleSpeedMult?: number;
  skippedRivalPass?: boolean;
} {
  const {
    side,
    carrierPos,
    openCandidates,
    ownPositions,
    ownVelocities,
    oppPositions,
    oppVelocities,
    passSpeedMult = 1,
    spaceLeadTargets,
    atkTactic,
    defTactic = '',
    carrierPassing = 50,
    carrierShooting = 50,
    carrierPace = 50,
    markerPace = 55,
    oneTwoPasserSlot = null,
    oneTwoSecs = 0,
    cierreSurgeSlot = null,
    cierreSurgeSecs = 0,
    lastPasserSlot = -1,
    counterBreakSecs = 0,
    buildUpSecs = 0,
    carrySecs = 0,
    spellPassCount = 1,
    targetSpellPasses = 5,
    roll = 0,
    isPivotLayoff = false,
    activePlay = null,
    prevDribbleTarget = null,
    finisherTier = 0,
    turboTier = 0,
    playmakerTier = 0,
    dribbleBias = 0,
    shotAggression = 0,
    progressivePassBias = 0,
    partnerAffinitySlot = -1,
    partnerAffinityBonus = 0,
    rivalSlot = -1,
    rivalPassPenalty = 0,
  } = params;

  const activeRivalAvoidance = rivalSlot > 0 && rivalPassPenalty >= 60;
  const trustedOpenCount = activeRivalAvoidance
    ? openCandidates.filter((slot) => slot !== rivalSlot).length
    : openCandidates.length;

  const bestDribble = evaluateBestDribbleOption({
    side,
    carrierPos,
    ownPositions,
    oppPositions,
    oppVelocities,
    atkTactic,
    defTactic,
    carrierPace,
    markerPace,
    carrierShooting,
    carrierPassing,
    carrySecs,
    buildUpSecs,
    isPivotLayoff,
    activePlay,
    oneTwoPasserSlot,
    oneTwoSecs,
    prevTarget: prevDribbleTarget,
    currentOpenCount: trustedOpenCount,
    finisherTier,
    turboTier,
    dribbleBias,
    shotAggression,
    rivalSlot,
    rivalPassPenalty,
  });
  const carryUtility = bestDribble.intent !== 'none' ? bestDribble.score : -Infinity;
  const resolvedDribbleTarget =
    bestDribble.intent !== 'none'
      ? { x: bestDribble.targetX, y: bestDribble.targetY }
      : null;

  if (openCandidates.length === 0) {
    return {
      action: 'carry',
      targetSlot: null,
      bestPassScore: -Infinity,
      carryUtility,
      dribbleTarget: resolvedDribbleTarget,
      dribbleIntent: bestDribble.intent,
      dribbleSpeedMult: bestDribble.speedMult,
    };
  }

  let bestSlot: number | null = null;
  let bestPassScore = -Infinity;
  let bestNonRivalSlot: number | null = null;
  let bestNonRivalScore = -Infinity;
  for (let i = 0; i < openCandidates.length; i++) {
    const slot = openCandidates[i]!;
    const leadPt = spaceLeadTargets?.[slot];
    const dest = leadPt ?? ownPositions[slot]!;
    const flightDurationSecs = computePassFlightDuration(
      carrierPos,
      dest,
      passSpeedMult,
      isPivotLayoff || counterBreakSecs > 0 ? 'quick' : 'normal'
    );
    const baseScore = scorePassCandidate({
      side,
      passerPos: carrierPos,
      receiverSlot: slot,
      receiverPos: dest,
      receiverVel: ownVelocities?.[slot],
      isSpacePass: Boolean(leadPt),
      oppPositions,
      oppVelocities,
      flightDurationSecs,
      atkTactic,
      defTactic,
      carrierPassing,
      oneTwoPasserSlot,
      oneTwoSecs,
      cierreSurgeSlot,
      cierreSurgeSecs,
      lastPasserSlot,
      counterBreakSecs,
      spellPassCount,
      targetSpellPasses,
      isPivotLayoff,
      activePlay,
      playmakerTier,
      progressivePassBias,
      partnerAffinitySlot,
      partnerAffinityBonus,
      rivalSlot,
      rivalPassPenalty,
    });
    const tieBreaker = ((roll + slot * 17) % 9) * 0.5;
    const totalScore = baseScore + tieBreaker;
    if (totalScore > bestPassScore) {
      bestPassScore = totalScore;
      bestSlot = slot;
    }
    if (slot !== rivalSlot && totalScore > bestNonRivalScore) {
      bestNonRivalScore = totalScore;
      bestNonRivalSlot = slot;
    }
  }

  // Under active early-season rivalry, always pick a safe non-rival teammate over the rival
  let rivalSkippedForOther = false;
  if (
    activeRivalAvoidance &&
    bestSlot === rivalSlot &&
    bestNonRivalSlot !== null &&
    bestNonRivalScore >= -15
  ) {
    bestSlot = bestNonRivalSlot;
    bestPassScore = bestNonRivalScore;
    rivalSkippedForOther = true;
  }

  const onlyRivalOpen =
    activeRivalAvoidance && bestSlot === rivalSlot && bestNonRivalSlot === null;
  const skippedRivalPass = rivalSkippedForOther || onlyRivalOpen;

  if (
    bestDribble.intent !== 'none' &&
    (carryUtility > bestPassScore ||
      onlyRivalOpen ||
      (bestPassScore < 22 && bestDribble.opensNewLane))
  ) {
    return {
      action: 'carry',
      targetSlot: null,
      bestPassScore,
      carryUtility,
      dribbleTarget: resolvedDribbleTarget,
      dribbleIntent: bestDribble.intent,
      dribbleSpeedMult: bestDribble.speedMult,
      skippedRivalPass,
    };
  }

  return {
    action: 'pass',
    targetSlot: bestSlot,
    bestPassScore,
    carryUtility,
    dribbleTarget: null,
    dribbleIntent: 'none',
    dribbleSpeedMult: 1,
    skippedRivalPass,
  };
}

/**
 * Moves an off-ball attacker out of a defender's cover shadow into the widest/cleanest
 * unblocked passing line from `ballPos`.
 */
export function unmarkToOpenPassingLane(
  ballPos: { x: number; y: number },
  desiredTarget: { x: number; y: number },
  oppPositions: { x: number; y: number }[],
  minClearance = 18
): { x: number; y: number } {
  const clampPt = (x: number, y: number) => ({
    x: Math.max(48, Math.min(416, x)),
    y: Math.max(26, Math.min(234, y)),
  });
  const nearestOppDist = (pt: { x: number; y: number }) => {
    let best = Infinity;
    for (let i = 1; i < oppPositions.length; i++) {
      const opp = oppPositions[i]!;
      const d = Math.hypot(pt.x - opp.x, pt.y - opp.y);
      if (d < best) best = d;
    }
    return best;
  };

  const baseBlocked =
    isPassLaneBlocked(
      ballPos.x,
      ballPos.y,
      desiredTarget.x,
      desiredTarget.y,
      oppPositions,
      minClearance
    ) || nearestOppDist(desiredTarget) < 20;

  if (!baseBlocked) return desiredTarget;

  const wideSign = desiredTarget.y <= 130 ? -1 : 1;
  const candidates = [
    clampPt(desiredTarget.x, wideSign < 0 ? 28 : 232),
    clampPt(desiredTarget.x - 32, desiredTarget.y + wideSign * 40),
    clampPt(desiredTarget.x + 28, desiredTarget.y + wideSign * 42),
    clampPt(desiredTarget.x - 38, desiredTarget.y - wideSign * 42),
    clampPt(desiredTarget.x + 24, desiredTarget.y - wideSign * 40),
    clampPt(desiredTarget.x, wideSign < 0 ? 232 : 28),
  ];

  let bestPt = candidates[0]!;
  let bestScore = -Infinity;
  for (const cand of candidates) {
    const clear = !isPassLaneBlocked(
      ballPos.x,
      ballPos.y,
      cand.x,
      cand.y,
      oppPositions,
      minClearance
    );
    const sep = nearestOppDist(cand);
    const widthBonus = Math.abs(cand.y - 130) * 0.22;
    const score = (clear ? 150 : 0) + sep + widthBonus;
    if (score > bestScore) {
      bestScore = score;
      bestPt = cand;
    }
  }
  return bestPt;
}

/**
 * When the ball carrier's passing lanes are screened or pressured, picks a lateral/diagonal
 * dribble target that separates from the nearest defender and unblocks a teammate's pass lane.
 */
export function computeCarrierLaneOpeningDribble(
  carrierPos: { x: number; y: number },
  markerPos: { x: number; y: number },
  teammates: { x: number; y: number }[],
  oppPositions: { x: number; y: number }[],
  fallbackTarget: { x: number; y: number },
  prevTarget: { x: number; y: number } | null = null
): { x: number; y: number; active: boolean } {
  const laneStatsAt = (pt: { x: number; y: number }) => {
    let count = 0;
    let bestMargin = 0;
    for (let i = 0; i < teammates.length; i++) {
      const tm = teammates[i]!;
      const margin = computePassLaneMargin(
        pt.x,
        pt.y,
        tm.x,
        tm.y,
        oppPositions
      );
      if (margin > bestMargin) bestMargin = margin;
      if (!isPassLaneBlocked(pt.x, pt.y, tm.x, tm.y, oppPositions, 18)) {
        count += 1;
      }
    }
    return { count, bestMargin };
  };
  const defDist = Math.hypot(markerPos.x - carrierPos.x, markerPos.y - carrierPos.y);
  const currentStats = laneStatsAt(carrierPos);
  if (currentStats.count >= 2 && defDist > 42) {
    return { x: fallbackTarget.x, y: fallbackTarget.y, active: false };
  }

  const dyMarker = carrierPos.y - markerPos.y;
  const awayFactor = Math.max(-1, Math.min(1, dyMarker / 18));
  const clampPt = (x: number, y: number) => ({
    x: Math.max(54, Math.min(416, x)),
    y: Math.max(28, Math.min(232, y)),
  });
  const candidates = [
    clampPt(carrierPos.x + 12, carrierPos.y + 42),
    clampPt(carrierPos.x + 12, carrierPos.y - 42),
    clampPt(carrierPos.x + 26, carrierPos.y + 34),
    clampPt(carrierPos.x + 26, carrierPos.y - 34),
    clampPt(carrierPos.x - 24, carrierPos.y + 40),
    clampPt(carrierPos.x - 24, carrierPos.y - 40),
    clampPt(carrierPos.x + 32, carrierPos.y),
    clampPt(carrierPos.x + 48, carrierPos.y + 26),
    clampPt(carrierPos.x + 48, carrierPos.y - 26),
    clampPt(carrierPos.x + 56, carrierPos.y),
    ...(carrierPos.x >= 290
      ? [
          clampPt(carrierPos.x, carrierPos.y + 52),
          clampPt(carrierPos.x, carrierPos.y - 52),
        ]
      : []),
    ...(carrierPos.x >= 240 && markerPos.x >= carrierPos.x - 4 && defDist <= 34
      ? [
          clampPt(carrierPos.x - 42, carrierPos.y),
          clampPt(carrierPos.x - 36, carrierPos.y + 28),
          clampPt(carrierPos.x - 36, carrierPos.y - 28),
        ]
      : []),
  ];

  let best = fallbackTarget;
  let bestScore = -Infinity;
  for (const cand of candidates) {
    const { count: open, bestMargin } = laneStatsAt(cand);
    let minOpp = Infinity;
    for (let i = 1; i < oppPositions.length; i++) {
      const opp = oppPositions[i]!;
      const d = Math.hypot(cand.x - opp.x, cand.y - opp.y);
      if (d < minOpp) minOpp = d;
    }
    let minMate = Infinity;
    for (let i = 0; i < teammates.length; i++) {
      const tm = teammates[i]!;
      const md = Math.hypot(cand.x - tm.x, cand.y - tm.y);
      if (md < minMate) minMate = md;
    }
    const mateCrowdPenalty = minMate < 58 ? (58 - minMate) * 2.2 : 0;
    const advanceBonus = (cand.x - carrierPos.x) * 0.25;
    const centralOrWidthBonus =
      carrierPos.x >= 290
        ? (110 - Math.abs(cand.y - 130)) * 0.24
        : Math.abs(cand.y - 130) * 0.15;
    const awayMarkerBonus = awayFactor * (cand.y - carrierPos.y) * 0.25;
    let continuityBonus = 0;
    if (prevTarget) {
      const distPrev = Math.hypot(cand.x - prevTarget.x, cand.y - prevTarget.y);
      continuityBonus = -distPrev * 0.85 + (distPrev <= 28 ? 55 : 0);
    }
    const score =
      open * 120 +
      Math.min(bestMargin, 55) * 0.7 +
      minOpp * 1.4 +
      advanceBonus +
      centralOrWidthBonus +
      awayMarkerBonus +
      continuityBonus -
      mateCrowdPenalty;
    if (score > bestScore) {
      bestScore = score;
      best = cand;
    }
  }
  return { x: best.x, y: best.y, active: true };
}

/**
 * Positions the attacking goalkeeper during 4+1 build-up to create an extra
 * passing angle behind/beside pressed defenders while obeying own-half touch rules.
 */
export function computeGkAttackBuildUpPos(params: {
  side: 'home' | 'away';
  baseHomeX: number;
  ball: { x: number; y: number; ownerSlot: number };
  attackAdvance: number;
  buildUpSecs: number;
  gkTouchedInOwnHalf?: boolean;
  atkTactic?: TacticalStyle | string;
  defTactic?: TacticalStyle | string;
  isTrapEscape?: boolean;
}): { targetX: number; targetY: number; speedMult: number } {
  const {
    side,
    baseHomeX,
    ball,
    attackAdvance,
    buildUpSecs,
    gkTouchedInOwnHalf = false,
    atkTactic = '',
    defTactic = '',
    isTrapEscape = false,
  } = params;
  const toCanonX = (x: number) => (side === 'home' ? x : 520 - x);
  const toCanonY = (y: number) => (side === 'home' ? y : 260 - y);
  const canonBallX = toCanonX(ball.x);
  const canonBallY = toCanonY(ball.y);

  let targetX = toCanonX(baseHomeX);
  let targetY = Math.max(92, Math.min(168, 130 + (canonBallY - 130) * 0.28));
  let speedMult = 1.0;

  if (
    isTrapEscape &&
    ball.ownerSlot > 0 &&
    !gkTouchedInOwnHalf &&
    canonBallX < 215
  ) {
    targetX = Math.max(54, Math.min(74, canonBallX - 52));
    const ballSideDir = canonBallY < 130 ? -1 : 1;
    targetY = Math.max(88, Math.min(172, 130 + ballSideDir * 36));
    speedMult = 1.22;
  } else if (ball.ownerSlot === 0) {
    // GK has possession:
    // - If she received an open-play pass up the pitch (canonBallX >= 88), hold on the central axis
    //   and distribute instead of retreating to her penalty box (even if buildUpSecs > 0).
    // - If she caught a shot or deep ball in/near her box (canonBallX < 88), stay anchored at x=56
    //   while teammates open passing lanes.
    if (canonBallX >= 88) {
      targetX = Math.min(205, canonBallX);
      targetY = Math.max(108, Math.min(152, 130 + (canonBallY - 130) * 0.2));
      speedMult = 0.65;
    } else {
      targetX = 56;
      targetY = Math.max(98, Math.min(162, 130 + (canonBallY - 130) * 0.28));
      speedMult = 1.05;
    }
  } else if (buildUpSecs > 0) {
    // Outfielder has the ball during deep build-up reset: GK anchors at top of penalty box
    targetX = 56;
    targetY = Math.max(98, Math.min(162, 130 + (canonBallY - 130) * 0.28));
    speedMult = 1.05;
  } else if (
    atkTactic === 'Attacking' &&
    !gkTouchedInOwnHalf &&
    canonBallX >= 255
  ) {
    // Offensive 4+1 (ball in opponent half): GK pushes onto central axis as 5th distributor
    targetX = Math.min(182, Math.max(115, canonBallX - 130));
    targetY = Math.max(112, Math.min(148, 130 + (canonBallY - 130) * 0.22));
    speedMult = 1.15;
  } else if (
    defTactic === 'Counter' &&
    !gkTouchedInOwnHalf &&
    canonBallX >= 210 &&
    canonBallX <= 345
  ) {
    targetX = Math.min(148, Math.max(108, canonBallX - 135));
    targetY = Math.max(94, Math.min(166, 130 + (canonBallY < 130 ? 28 : -28)));
    speedMult = 1.16;
  } else if (
    !gkTouchedInOwnHalf &&
    canonBallX < 248 &&
    attackAdvance < 0.72
  ) {
    // Anchor inside/at the top of the penalty arc (arc edge x=76) as a clean build-up outlet
    targetX = canonBallX < 165 ? 58 : 68;
    const oppYDir = canonBallY < 130 ? 1 : -1;
    targetY = Math.max(96, Math.min(164, 130 + oppYDir * 22));
    speedMult = 1.08;
  }

  return {
    targetX: side === 'home' ? targetX : 520 - targetX,
    targetY: side === 'home' ? targetY : 260 - targetY,
    speedMult,
  };
}

/**
 * Decides whether a pressed own-half outfielder should recycle back to the goalkeeper
 * as a 4+1 pressure-release valve (subject to the single own-half back-pass rule).
 */
export function shouldPassBackToGk(params: {
  side: 'home' | 'away';
  carrierPos: { x: number; y: number };
  gkPos: { x: number; y: number };
  oppPositions: { x: number; y: number }[];
  openOutfieldCount: number;
  minMarkerDist: number;
  gkTouchedInOwnHalf: boolean;
  inShootingRange: boolean;
  counterBreakSecs: number;
  defTactic?: TacticalStyle | string;
  clearanceCautiousness?: number;
}): boolean {
  const {
    side,
    carrierPos,
    gkPos,
    oppPositions,
    openOutfieldCount,
    minMarkerDist,
    gkTouchedInOwnHalf,
    inShootingRange,
    counterBreakSecs,
    defTactic = '',
    clearanceCautiousness = 0,
  } = params;
  if (inShootingRange || counterBreakSecs > 0 || gkTouchedInOwnHalf) {
    return false;
  }
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const canonCarrier = toCanon(carrierPos);
  const canonGk = toCanon(gkPos);
  const canonOpp = oppPositions.slice(1).map(toCanon);

  const maxBackPassX = defTactic === 'Counter' ? 315 : 254;
  if (canonCarrier.x >= maxBackPassX) return false;
  if (Math.hypot(canonCarrier.x - canonGk.x, canonCarrier.y - canonGk.y) < 38) {
    return false;
  }
  if (
    isPassLaneBlocked(
      canonCarrier.x,
      canonCarrier.y,
      canonGk.x,
      canonGk.y,
      canonOpp,
      15
    )
  ) {
    return false;
  }

  if (defTactic === 'Counter') {
    return (
      (openOutfieldCount <= 1 && minMarkerDist < 54) ||
      openOutfieldCount === 0
    );
  }
  const inTouchlineTrap =
    canonCarrier.x < 215 &&
    Math.abs(canonCarrier.y - 130) >= 58 &&
    minMarkerDist < 44 + clearanceCautiousness * 0.5 &&
    openOutfieldCount <= 1;
  return (
    (openOutfieldCount === 0 && minMarkerDist < 48 + clearanceCautiousness * 0.6) ||
    (canonCarrier.x < 195 &&
      minMarkerDist < 34 + clearanceCautiousness * 0.4 &&
      openOutfieldCount <= 1) ||
    inTouchlineTrap
  );
}

/**
 * Selects the best unmarked outlet when the goalkeeper distributes out of build-up.
 */
export function pickBestGkDistributionSlot(params: {
  side: 'home' | 'away';
  gkPos: { x: number; y: number };
  ownPositions: { x: number; y: number }[];
  oppPositions: { x: number; y: number }[];
  oppVelocities?: { vx: number; vy: number }[];
  openSlots: number[];
  roleMap: number[];
  defTactic: TacticalStyle | string;
}): number {
  const {
    side,
    gkPos,
    ownPositions,
    oppPositions,
    oppVelocities,
    openSlots,
    roleMap,
    defTactic,
  } = params;
  const toCanon = (pt: { x: number; y: number }) =>
    side === 'home' ? pt : { x: 520 - pt.x, y: 260 - pt.y };
  const toCanonVel = (v: { vx: number; vy: number }) =>
    side === 'home' ? v : { vx: -v.vx, vy: -v.vy };
  const canonGk = toCanon(gkPos);
  const canonOwn = ownPositions.map(toCanon);
  const canonOpp = oppPositions.slice(1).map(toCanon);
  const canonOppVel = oppVelocities
    ? oppVelocities.slice(1).map(toCanonVel)
    : undefined;

  const candidates = openSlots.length > 0 ? openSlots : [1, 2, 3, 4];
  let bestSlot = candidates[0] ?? 1;
  let bestScore = -Infinity;

  for (const s of candidates) {
    const pt = canonOwn[s];
    if (!pt) continue;
    let nearestOpp = Infinity;
    for (const opp of canonOpp) {
      const d = Math.hypot(pt.x - opp.x, pt.y - opp.y);
      if (d < nearestOpp) nearestOpp = d;
    }
    const blocked = isPassLaneBlocked(
      canonGk.x,
      canonGk.y,
      pt.x,
      pt.y,
      canonOpp,
      15
    );
    const laneMargin = computePassLaneMargin(
      canonGk.x,
      canonGk.y,
      pt.x,
      pt.y,
      canonOpp
    );
    const flightUnsafe =
      canonOppVel !== undefined &&
      !evaluatePassFlightSafety({
        from: canonGk,
        to: pt,
        oppPositions: canonOpp,
        oppVelocities: canonOppVel,
        flightDurationSecs: computePassFlightDuration(canonGk, pt, 1, 'gk'),
        interceptRadius: 12,
      }).safe;
    const role = roleMap[s] ?? s;
    const roleBonus =
      defTactic === 'Counter'
        ? role === 2 || role === 3
          ? 24
          : role === 4
          ? 18
          : 8
        : role === 1
        ? 22
        : role === 2 || role === 3
        ? 18
        : 8;
    const widthBonus = Math.abs(pt.y - 130) * 0.28;
    const progressBonus =
      defTactic === 'Counter' ? (pt.x - 100) * 0.24 : (pt.x - 80) * 0.08;
    const score =
      Math.min(nearestOpp, 90) * 1.45 +
      Math.min(laneMargin, 60) * 0.85 +
      roleBonus +
      widthBonus +
      progressBonus +
      (blocked ? -140 : 12) +
      (flightUnsafe ? -110 : 0);
    if (score > bestScore) {
      bestScore = score;
      bestSlot = s;
    }
  }

  return bestSlot;
}

/**
 * Chooses the widest-margin touchline/forward clearance target and closest chaser when
 * a pressed carrier has no safe pass option.
 */
export function selectBestClearanceTarget(params: {
  side: 'home' | 'away';
  ballPos: { x: number; y: number };
  carrierPos: { x: number; y: number };
  ownerSlot: number;
  nearestMarker: { x: number; y: number };
  homePositions: { x: number; y: number }[];
  awayPositions: { x: number; y: number }[];
  roll: number;
}): {
  clearX: number;
  clearY: number;
  chaseSide: 'home' | 'away';
  chaseSlot: number;
} {
  const {
    side,
    ballPos,
    carrierPos,
    ownerSlot,
    nearestMarker,
    homePositions,
    awayPositions,
    roll,
  } = params;
  const oppArr = side === 'home' ? awayPositions : homePositions;
  const rawDy = carrierPos.y - nearestMarker.y;
  const fallbackSide = side === 'home' ? carrierPos.y < 130 : carrierPos.y > 130;
  const awayNy =
    Math.abs(rawDy) > 4 ? Math.sign(rawDy) : fallbackSide ? 1 : -1;
  const fwdX = side === 'home' ? 1 : -1;
  const clearDirs = [
    { dx: fwdX * 0.65, dy: -1 },
    { dx: fwdX * 0.65, dy: 1 },
    { dx: fwdX * 0.9, dy: -0.7 },
    { dx: fwdX * 0.9, dy: 0.7 },
    { dx: fwdX * 0.75, dy: awayNy * 0.9 },
  ];
  const clearDist = 105 + (roll % 56);
  let clearX = ballPos.x;
  let clearY = ballPos.y;
  let bestMargin = -Infinity;
  for (let i = 0; i < clearDirs.length; i++) {
    const dir = clearDirs[i]!;
    const len = Math.hypot(dir.dx, dir.dy) || 1;
    const cx = Math.max(54, Math.min(466, ballPos.x + (dir.dx / len) * clearDist));
    const cy = Math.max(26, Math.min(234, ballPos.y + (dir.dy / len) * clearDist));
    const margin = computePassLaneMargin(ballPos.x, ballPos.y, cx, cy, oppArr);
    if (margin > bestMargin) {
      bestMargin = margin;
      clearX = cx;
      clearY = cy;
    }
  }

  let chaseSide: 'home' | 'away' = side;
  let chaseSlot = ownerSlot === 2 ? 3 : 2;
  let bestChaseDist = Infinity;
  for (const sideKey of ['home', 'away'] as const) {
    const sideArr = sideKey === 'home' ? homePositions : awayPositions;
    for (let slotIdx = 1; slotIdx <= 4; slotIdx++) {
      if (sideKey === side && slotIdx === ownerSlot) continue;
      const p = sideArr[slotIdx]!;
      const d = Math.hypot(p.x - clearX, p.y - clearY);
      if (d < bestChaseDist) {
        bestChaseDist = d;
        chaseSide = sideKey;
        chaseSlot = slotIdx;
      }
    }
  }

  return { clearX, clearY, chaseSide, chaseSlot };
}
