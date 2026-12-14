import { describe, expect, it } from 'vitest';
import {
  applyFutsalRotationSwap,
  applyPassExecutionVariance,
  assignDynamicAttackZones,
  assignDynamicDefenseZones,
  assignDynamicManMarks,
  assignOffBallIntents,
  chooseDefenderRunLane,
  chooseUtilityPassOrCarry,
  classifyAttackingCutPattern,
  computeFutsalAttackTarget,
  computeFutsalDefenseTarget,
  computeGkAttackBuildUpPos,
  computePassFlightDuration,
  computeTargetSpellPasses,
  evaluatePassFlightSafety,
  findLeadingPassIntoSpace,
  initiateFutsalPlay,
  isCarrierThroughOnGoal,
  pickBestGkDistributionSlot,
  pickDefenseCoverSlot,
  pickEnemyHalfCirculationCut,
  shouldPassBackToGk,
  steerWithInertia,
  type ActiveFutsalPlay,
  type AttackCutPattern,
  type DefenderRunLane,
  type DribbleIntent,
} from '../components/Futsal2DPitch';
import type { FormationType, TacticalStyle } from '../types';

interface MatchupTelemetry {
  matchup: string;
  spells: number;
  enemyHalfBallPct: number;
  avgAtkInEnemyHalf: number;
  avgWidthSpread: number;
  clumpTicksPct: number;
  avgOpenOutlets: number;
  gkBackPasses: number;
  gkCleanOutletsPct: number;
  cierreMidRuns: number;
  cierreFlankRuns: number;
  offBallPxPerSec: number;
  flankRuns: number;
  threeInLinePct: number;
  spacePasses: number;
  midLaneCuts: number;
  playPasses: number;
  shotsReached: number;
  breakawaysAllowedPct: number;
  avgGoalSideDefenders: number;
  passLanesScreenedPct: number;
  passesAttempted: number;
  passCompletionPct: number;
  aggressiveDribbles: number;
  laneOpenDribbles: number;
  cutInsideDribbles: number;
}

const HOME_ANCHORS = [
  { defX: 40, midX: 44, atkX: 52, y: 130 },
  { defX: 112, midX: 196, atkX: 256, y: 130 },
  { defX: 146, midX: 258, atkX: 344, y: 30 },
  { defX: 146, midX: 258, atkX: 344, y: 230 },
  { defX: 205, midX: 318, atkX: 392, y: 130 },
];

const FORMATION_ANCHORS: Record<FormationType, typeof HOME_ANCHORS> = {
  '1-1-2-1': [
    { defX: 36, midX: 44, atkX: 56, y: 130 },
    { defX: 92, midX: 154, atkX: 228, y: 130 },
    { defX: 146, midX: 254, atkX: 344, y: 28 },
    { defX: 146, midX: 254, atkX: 344, y: 232 },
    { defX: 228, midX: 364, atkX: 416, y: 130 },
  ],
  '1-2-1-1': [
    { defX: 36, midX: 44, atkX: 54, y: 130 },
    { defX: 96, midX: 162, atkX: 236, y: 74 },
    { defX: 96, midX: 162, atkX: 236, y: 186 },
    { defX: 162, midX: 266, atkX: 344, y: 130 },
    { defX: 228, midX: 362, atkX: 414, y: 130 },
  ],
  '1-1-1-2': [
    { defX: 36, midX: 46, atkX: 58, y: 130 },
    { defX: 90, midX: 152, atkX: 226, y: 130 },
    { defX: 154, midX: 262, atkX: 338, y: 130 },
    { defX: 214, midX: 346, atkX: 406, y: 58 },
    { defX: 214, midX: 346, atkX: 406, y: 202 },
  ],
  '1-2-2': [
    { defX: 36, midX: 44, atkX: 54, y: 130 },
    { defX: 96, midX: 164, atkX: 238, y: 66 },
    { defX: 96, midX: 164, atkX: 238, y: 194 },
    { defX: 204, midX: 344, atkX: 406, y: 38 },
    { defX: 204, midX: 344, atkX: 406, y: 222 },
  ],
  '4-4-2': HOME_ANCHORS,
  '4-3-3': HOME_ANCHORS,
  '3-5-2': HOME_ANCHORS,
  '4-2-3-1': HOME_ANCHORS,
};

function deterministicRoll(seed: number): number {
  let x = (seed ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) % 100;
}

function simulateMatchup(
  atkTactic: TacticalStyle,
  defTactic: TacticalStyle,
  spells = 18,
  atkFormation?: FormationType,
  defFormation?: FormationType
): MatchupTelemetry {
  const simDt = 0.05;
  const ticksPerSpell = 240; // 12 simulated seconds per possession spell
  const basePlayerStep = 3.55;

  let totalTicks = 0;
  let enemyHalfBallTicks = 0;
  let totalAtkInEnemyHalf = 0;
  let totalWidthSpread = 0;
  let clumpTicks = 0;
  let decisionTicks = 0;
  let totalOpenOutlets = 0;
  let gkBackPasses = 0;
  let gkDistributions = 0;
  let gkCleanDistributions = 0;
  let cierreMidRuns = 0;
  let cierreFlankRuns = 0;
  let totalOffBallSpeedPx = 0;
  let totalOffBallSamples = 0;
  let flankRuns = 0;
  let threeInLineTicks = 0;
  let spacePasses = 0;
  let midLaneCuts = 0;
  let playPasses = 0;
  let shotsReached = 0;
  let breakawayTicks = 0;
  let totalGoalSideDefenders = 0;
  let passesAttempted = 0;
  let passesIntercepted = 0;
  let aggressiveDribbles = 0;
  let laneOpenDribbles = 0;
  let cutInsideDribbles = 0;

  for (let spell = 0; spell < spells; spell++) {
    const startWithGk = spell % 3 === 0;
    const isPivotShape = atkFormation
      ? atkFormation === '1-1-2-1' || atkFormation === '1-2-1-1'
      : spell % 2 === 0;

    const homePos = [
      { x: 48, y: 130 },
      { x: 128, y: 130 + (spell % 2 === 0 ? -18 : 18) },
      { x: 174, y: 34 },
      { x: 174, y: 226 },
      { x: 256, y: 130 },
    ];
    const awayPos =
      defTactic === 'Counter'
        ? [
            { x: 480, y: 130 },
            { x: 356, y: 92 },
            { x: 356, y: 168 },
            { x: 404, y: 78 },
            { x: 404, y: 182 },
          ]
        : defTactic === 'Attacking'
        ? [
            { x: 480, y: 130 },
            { x: 158, y: 128 },
            { x: 202, y: 48 },
            { x: 202, y: 212 },
            { x: 288, y: 130 },
          ]
        : [
            { x: 480, y: 130 },
            { x: 255, y: 100 },
            { x: 285, y: 55 },
            { x: 285, y: 205 },
            { x: 345, y: 130 },
          ];

    const homeVel = homePos.map(() => ({ vx: 0, vy: 0 }));
    const awayVel = awayPos.map(() => ({ vx: 0, vy: 0 }));
    let roleMap = [0, 1, 2, 3, 4];
    let awayRoleMap = [0, 1, 2, 3, 4];
    let awayMarkMap = [0, 4, 3, 2, 1];

    let ownerSlot = startWithGk ? 0 : 1;
    let mode: 'carry' | 'pass' = 'carry';
    let targetSlot = ownerSlot;
    let clearTarget: { x: number; y: number } | null = null;
    let fromX = homePos[ownerSlot]!.x;
    let fromY = homePos[ownerSlot]!.y;
    let toX = fromX;
    let toY = fromY;
    let flightT = 0;
    let flightDurationSecs = 0.5;
    let passInterceptedThisFlight = false;
    let ballX = fromX;
    let ballY = fromY;

    let attackAdvance = startWithGk ? 0.08 : 0.34;
    let spellPassCount = startWithGk ? 0 : 1;
    const targetSpellPasses = computeTargetSpellPasses(
      atkTactic,
      defTactic,
      false,
      spell * 17 + 5,
      0
    );
    let buildUpSecs = startWithGk ? 1.0 : 0;
    let gkTouchedInOwnHalf = false;
    let cierreSurgeSlot: number | null = null;
    let cierreSurgeSecs = 0;
    let cierreSurgeLane: DefenderRunLane = 'none';
    let oneTwoPasserSlot: number | null = null;
    let oneTwoSecs = 0;
    let cutPattern: AttackCutPattern = 'none';
    let cutOriginY = 130;
    let activePlay: ActiveFutsalPlay | null = null;
    let playCooldownSecs = 0;
    let carrierDribbleTarget: { x: number; y: number } | null = null;
    let carrierDribbleIntent: DribbleIntent = 'none';
    let carrierDribbleSpeedMult = 1;
    let carrierDribbleSecs = 0;
    let overlapBoostSecs = 0;
    let lastPasserSlot = 1;
    let rotationPhase = 0;
    let decisionCooldownSecs = 0.4;
    let carrySecs = 0;
    let stepCounter = spell * 500 + 1;
    let spellShotReached = false;

    for (let tick = 0; tick < ticksPerSpell; tick++) {
      const simTimeSecs = tick * simDt;
      overlapBoostSecs = Math.max(0, overlapBoostSecs - simDt);
      buildUpSecs = Math.max(0, buildUpSecs - simDt);
      playCooldownSecs = Math.max(0, playCooldownSecs - simDt);
      carrierDribbleSecs = Math.max(0, carrierDribbleSecs - simDt);
      if (mode !== 'carry' || carrierDribbleSecs <= 0) {
        carrierDribbleTarget = null;
        carrierDribbleIntent = 'none';
        carrierDribbleSpeedMult = 1;
        carrierDribbleSecs = 0;
      }
      if (activePlay) {
        if (
          buildUpSecs > 0 ||
          ownerSlot === 0 ||
          ballX > 336 ||
          (activePlay.phase === 1 && ownerSlot === activePlay.ruptureSlot)
        ) {
          activePlay = null;
          playCooldownSecs = 1.15;
        } else {
          activePlay.elapsedSecs += simDt;
          const decoyP = homePos[activePlay.decoySlot];
          const decoyNear =
            decoyP !== undefined &&
            Math.hypot(decoyP.x - ballX, decoyP.y - ballY) <= 68;
          if (
            activePlay.phase === 0 &&
            (activePlay.elapsedSecs >= 0.9 ||
              ownerSlot === activePlay.decoySlot ||
              decoyNear)
          ) {
            activePlay.phase = 1;
          }
          if (activePlay.elapsedSecs >= activePlay.durationSecs) {
            activePlay = null;
            playCooldownSecs = 1.15;
          }
        }
      }
      oneTwoSecs = Math.max(0, oneTwoSecs - simDt);
      if (oneTwoSecs <= 0) {
        oneTwoPasserSlot = null;
        cutPattern = 'none';
      }
      cierreSurgeSecs = Math.max(0, cierreSurgeSecs - simDt);
      if (cierreSurgeSecs <= 0) {
        cierreSurgeSlot = null;
        cierreSurgeLane = 'none';
      }
      if (ballX > 266 && gkTouchedInOwnHalf) {
        gkTouchedInOwnHalf = false;
      }

      const prevHomePos = homePos.map((p) => ({ ...p }));
      const prevAwayPos = awayPos.map((p) => ({ ...p }));
      const prevHomeVel = homeVel.map((v) => ({ ...v }));
      const prevAwayVel = awayVel.map((v) => ({ ...v }));
      const homePhaseT = Math.min(1, 0.1 + attackAdvance * 0.9);

      let closestAwayDefIdx = 1;
      let minAwayDist = Infinity;
      for (let k = 1; k <= 4; k++) {
        const d = Math.hypot(prevAwayPos[k]!.x - ballX, prevAwayPos[k]!.y - ballY);
        if (d < minAwayDist) {
          minAwayDist = d;
          closestAwayDefIdx = k;
        }
      }
      const coverAwayDefIdx = pickDefenseCoverSlot(
        prevAwayPos,
        closestAwayDefIdx,
        { x: ballX, y: ballY },
        'away'
      );

      let centralAtkTarget: { x: number; y: number } | null = null;
      let bestCentral = Infinity;
      for (let k = 1; k <= 4; k++) {
        const p = prevHomePos[k]!;
        if (Math.abs(p.y - 130) <= 48 && 482 - p.x < bestCentral) {
          bestCentral = 482 - p.x;
          centralAtkTarget = p;
        }
      }
      const ballInMiddleCorridor = Math.abs(ballY - 130) <= 46;

      // Update Home GK & Outfielders using dynamic fluid spatial zone assignment
      roleMap = assignDynamicAttackZones({
        side: 'home',
        ownPositions: prevHomePos,
        ball: { x: ballX, y: ballY, ownerSlot },
        isPivotShape,
        formation: atkFormation,
        preferredRoleMap: roleMap,
        oneTwoPasserSlot,
        oneTwoSecs,
        cierreSurgeSlot,
        cierreSurgeSecs,
        cierreSurgeLane,
      });
      awayRoleMap = assignDynamicDefenseZones({
        side: 'away',
        ownPositions: prevAwayPos,
        ball: { x: ballX, y: ballY },
        tactic: defTactic,
        formation: defFormation,
        preferredRoleMap: awayRoleMap,
      });
      awayMarkMap = assignDynamicManMarks({
        side: 'away',
        defPositions: prevAwayPos,
        atkPositions: prevHomePos,
        atkVelocities: prevHomeVel,
        ball: { x: ballX, y: ballY, ownerSlot },
        preferredMarkMap: awayMarkMap,
      });
      const intents = assignOffBallIntents({
        ballOwnerSlot: ownerSlot,
        roleMap,
        isPivotShape,
        oneTwoSecs,
        oneTwoPasserSlot,
        canonOwnPos: prevHomePos,
        cierreSurgeSlot,
        cierreSurgeSecs,
        formation: atkFormation,
      });
      const claimedTargets: { x: number; y: number }[] = [];
      if (mode === 'pass' && targetSlot > 0 && targetSlot !== ownerSlot) {
        const recvPos = prevHomePos[targetSlot];
        if (recvPos) claimedTargets.push({ x: recvPos.x, y: recvPos.y });
      }

      const gkTarget =
        mode === 'pass' && targetSlot === 0
          ? { targetX: toX, targetY: toY, speedMult: 1.18 }
          : computeGkAttackBuildUpPos({
              side: 'home',
              baseHomeX: HOME_ANCHORS[0]!.defX,
              ball: { x: ballX, y: ballY, ownerSlot },
              attackAdvance,
              buildUpSecs,
              gkTouchedInOwnHalf,
              atkTactic,
              defTactic,
            });
      homePos[0] = steerWithInertia(
        prevHomePos[0]!.x,
        prevHomePos[0]!.y,
        homeVel[0]!,
        gkTarget.targetX,
        gkTarget.targetY,
        basePlayerStep * gkTarget.speedMult,
        0.34,
        28,
        160,
        70,
        190
      );

      const activeAnchors = atkFormation
        ? FORMATION_ANCHORS[atkFormation] ?? HOME_ANCHORS
        : HOME_ANCHORS;
      for (let idx = 1; idx <= 4; idx++) {
        const activeRole = roleMap[idx] ?? idx;
        const a = activeAnchors[activeRole]!;
        const baseX =
          homePhaseT <= 0.5
            ? a.defX + (a.midX - a.defX) * (homePhaseT / 0.5)
            : a.midX + (a.atkX - a.midX) * ((homePhaseT - 0.5) / 0.5);
        const res = computeFutsalAttackTarget({
          side: 'home',
          slotIdx: idx,
          activeRole,
          anchorAtkX: a.atkX,
          baseTargetX: baseX,
          baseTargetY: a.y,
          anchorY: a.y,
          tactic: atkTactic,
          defTactic,
          isPivotShape,
          ball: { x: ballX, y: ballY, ownerSlot, mode },
          pos: prevHomePos[idx]!,
          ownPositions: prevHomePos,
          oppPositions: prevAwayPos,
          oppVelocities: prevAwayVel,
          claimedTargets: idx === ownerSlot ? undefined : claimedTargets,
          offBallIntent: intents[idx],
          roleMap,
          closestOppDefIdx: closestAwayDefIdx,
          attackAdvance,
          buildUpSecs,
          counterBreakSecs: 0,
          oneTwoSecs,
          oneTwoPasserSlot,
          cutPattern,
          cutOriginY,
          overlapBoostSecs,
          lastPasserSlot,
          rotationPhase,
          stepPhase: simTimeSecs,
          wantScheduledAttackHere: false,
          cierreSurgeSlot,
          cierreSurgeSecs,
          cierreSurgeLane,
          formation: atkFormation,
          activePlay,
          carrierDribbleTarget,
          carrierDribbleIntent,
          carrierDribbleSpeedMult,
        });
        const isReceivingSpacePass =
          mode === 'pass' && clearTarget !== null && targetSlot === idx;
        const moveTargetX = isReceivingSpacePass ? clearTarget!.x : res.targetX;
        const moveTargetY = isReceivingSpacePass ? clearTarget!.y : res.targetY;
        const moveMult = isReceivingSpacePass ? 1.32 : res.speedMult;
        if (idx !== ownerSlot) {
          claimedTargets.push({ x: moveTargetX, y: moveTargetY });
        }
        homePos[idx] = steerWithInertia(
          prevHomePos[idx]!.x,
          prevHomePos[idx]!.y,
          homeVel[idx]!,
          moveTargetX,
          moveTargetY,
          basePlayerStep * moveMult,
          0.34,
          44,
          476,
          24,
          236
        );
      }

      // Update Away Defenders
      for (let idx = 1; idx <= 4; idx++) {
        const defRes = computeFutsalDefenseTarget({
          side: 'away',
          slotIdx: idx,
          activeRole: awayRoleMap[idx] ?? idx,
          tactic: defTactic,
          ball: { x: ballX, y: ballY, ownerSlot },
          atkPositions: prevHomePos,
          closestDefIdx: closestAwayDefIdx,
          coverDefIdx: coverAwayDefIdx,
          centralAtkTarget,
          ballInMiddleCorridor,
          formation: defFormation,
          ownPos: prevAwayPos[idx],
          atkVelocities: prevHomeVel,
          clearTarget: mode === 'pass' ? clearTarget : null,
          ballMode: mode,
          attackAdvance,
          markedAtkSlot: awayMarkMap[idx],
        });
        awayPos[idx] = steerWithInertia(
          prevAwayPos[idx]!.x,
          prevAwayPos[idx]!.y,
          awayVel[idx]!,
          defRes.targetX,
          defRes.targetY,
          basePlayerStep * defRes.speedMult,
          0.34,
          44,
          476,
          24,
          236
        );
      }

      // Mirror Futsal2DPitch smooth velocity-damped separation pass
      for (const [isAtkTeam, teamPos, teamVel] of [
        [true, homePos, homeVel],
        [false, awayPos, awayVel],
      ] as const) {
        for (let i = 1; i <= 4; i++) {
          for (let j = i + 1; j <= 4; j++) {
            const pi = teamPos[i]!;
            const pj = teamPos[j]!;
            const dx = pj.x - pi.x;
            const dy = pj.y - pi.y;
            const dist = Math.hypot(dx, dy);
            const isOverlapPair =
              isAtkTeam &&
              ((i === ownerSlot &&
                (j === oneTwoPasserSlot ||
                  (overlapBoostSecs > 0 && j === lastPasserSlot))) ||
                (j === ownerSlot &&
                  (i === oneTwoPasserSlot ||
                    (overlapBoostSecs > 0 && i === lastPasserSlot))));
            const minSameTeamDist = isOverlapPair
              ? 36
              : isAtkTeam
              ? 70
              : 56;
            if (dist < minSameTeamDist) {
              const overlap = Math.min(0.85, (minSameTeamDist - dist) * 0.14);
              const nx = dist > 0.01 ? dx / dist : 0;
              const ny = dist > 0.01 ? dy / dist : 1;
              pi.x = Math.max(48, Math.min(472, pi.x - nx * overlap));
              pi.y = Math.max(26, Math.min(234, pi.y - ny * overlap));
              pj.x = Math.max(48, Math.min(472, pj.x + nx * overlap));
              pj.y = Math.max(26, Math.min(234, pj.y + ny * overlap));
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

      // Advance Ball State
      if (mode === 'pass') {
        flightT = Math.min(1, flightT + simDt / flightDurationSecs);
        const recv = homePos[targetSlot]!;
        if (clearTarget) {
          toX = clearTarget.x;
          toY = clearTarget.y;
        } else {
          toX = recv.x + 6;
          toY = recv.y;
        }
        ballX = fromX + (toX - fromX) * flightT;
        ballY = fromY + (toY - fromY) * flightT;
        if (
          !passInterceptedThisFlight &&
          flightT >= 0.12 &&
          flightT <= 0.92
        ) {
          for (let k = 0; k < awayPos.length; k++) {
            const opp = awayPos[k]!;
            if (Math.hypot(ballX - opp.x, ballY - opp.y) <= 12.2) {
              passInterceptedThisFlight = true;
              passesIntercepted += 1;
              break;
            }
          }
        }
        if (flightT >= 1) {
          mode = 'carry';
          clearTarget = null;
          ownerSlot = targetSlot;
          carrySecs = 0;
          if (ownerSlot === 0) {
            gkTouchedInOwnHalf = true;
            decisionCooldownSecs = 0.42;
          } else {
            decisionCooldownSecs = 0.56;
          }
        }
      } else {
        const prevCarrySecs = carrySecs;
        carrySecs += simDt;
        if (
          ownerSlot > 0 &&
          buildUpSecs <= 0 &&
          activePlay === null &&
          playCooldownSecs <= 0 &&
          (attackAdvance >= 0.34 || ballX >= 230)
        ) {
          activePlay = initiateFutsalPlay({
            side: 'home',
            formation: atkFormation,
            isPivotShape,
            ownerSlot,
            ownPositions: homePos,
            roleMap,
            ballPos: { x: ballX, y: ballY },
            stepCounter,
          });
        }
        if (
          ownerSlot > 0 &&
          buildUpSecs <= 0 &&
          activePlay === null &&
          oneTwoSecs <= 0 &&
          cierreSurgeSecs <= 0 &&
          carrySecs >= 0.35 &&
          (attackAdvance >= 0.36 || ballX >= 235)
        ) {
          const circCut = pickEnemyHalfCirculationCut({
            side: 'home',
            ownerSlot,
            ownPositions: homePos,
            roleMap,
            ballPos: { x: ballX, y: ballY },
            isPivotShape,
            stepCounter,
          });
          if (circCut) {
            oneTwoPasserSlot = circCut.cutterSlot;
            oneTwoSecs = 2.05;
            cutPattern = circCut.cutPattern;
            cutOriginY = circCut.cutOriginY;
            rotationPhase = (rotationPhase + 1) % 4;
            overlapBoostSecs = Math.max(overlapBoostSecs, 1.2);
            if (cutPattern === 'center_drag') midLaneCuts += 1;
          }
        }
        if (
          ownerSlot > 0 &&
          buildUpSecs <= 0 &&
          Math.floor(prevCarrySecs / 1.1) < Math.floor(carrySecs / 1.1)
        ) {
          rotationPhase = (rotationPhase + 1) % 4;
          overlapBoostSecs = Math.max(overlapBoostSecs, 1.0);
          const offSlots = [1, 2, 3, 4].filter(
            (slotIdx) =>
              slotIdx !== ownerSlot &&
              (!isPivotShape || (roleMap[slotIdx] ?? slotIdx) <= 3)
          );
          if (offSlots.length >= 2) {
            const a = offSlots[0]!;
            const c = offSlots[offSlots.length - 1]!;
            const tmpRole = roleMap[a] ?? a;
            roleMap[a] = roleMap[c] ?? c;
            roleMap[c] = tmpRole;
          }
        }
        const carrier = homePos[ownerSlot]!;
        ballX += (carrier.x + 6 - ballX) * 0.35;
        ballY += (carrier.y - ballY) * 0.35;

        const isProbing = spellPassCount < targetSpellPasses;
        const maxCarryAdv =
          defTactic === 'Counter' && ownerSlot > 0
            ? isProbing
              ? 0.88
              : 1.0
            : isProbing
            ? 0.72
            : 1.0;
        const advRate =
          buildUpSecs > 0
            ? defTactic === 'Counter' && ownerSlot > 0
              ? 0.045
              : 0.025
            : isProbing
            ? defTactic === 'Counter' && ownerSlot > 0
              ? 0.065
              : 0.035
            : defTactic === 'Counter' && ownerSlot > 0
            ? 0.085
            : 0.065;
        attackAdvance = Math.min(maxCarryAdv, attackAdvance + simDt * advRate);
        decisionCooldownSecs -= simDt;

        if (ownerSlot > 0 && carrier.x >= 365) {
          spellShotReached = true;
        }

        if (decisionCooldownSecs <= 0) {
          stepCounter += 1;
          const roll = deterministicRoll(stepCounter);
          const carrierRole = roleMap[ownerSlot] ?? ownerSlot;
          const inShootingRange = ownerSlot > 0 && carrier.x >= 365;

          if (ownerSlot === 0) {
            const openGkSlots = [1, 2, 3, 4].filter((s) =>
              evaluatePassFlightSafety({
                from: { x: ballX, y: ballY },
                to: homePos[s]!,
                receiverVel: homeVel[s],
                oppPositions: awayPos,
                oppVelocities: awayVel,
                flightDurationSecs: computePassFlightDuration(
                  { x: ballX, y: ballY },
                  homePos[s]!,
                  1,
                  'gk'
                ),
                interceptRadius: 12.5,
              }).safe
            );
            const nextSlot = pickBestGkDistributionSlot({
              side: 'home',
              gkPos: homePos[0]!,
              ownPositions: homePos,
              oppPositions: awayPos,
              oppVelocities: awayVel,
              openSlots: openGkSlots,
              roleMap,
              defTactic,
            });
            gkDistributions += 1;
            if (openGkSlots.includes(nextSlot)) {
              gkCleanDistributions += 1;
            }
            passesAttempted += 1;
            passInterceptedThisFlight = false;
            mode = 'pass';
            targetSlot = nextSlot;
            fromX = ballX;
            fromY = ballY;
            toX = homePos[nextSlot]!.x;
            toY = homePos[nextSlot]!.y;
            flightT = 0;
            flightDurationSecs = computePassFlightDuration(
              { x: ballX, y: ballY },
              { x: toX, y: toY },
              1,
              'gk'
            );
            buildUpSecs = 0;
            attackAdvance = defTactic === 'Counter' ? 0.62 : 0.24;
            spellPassCount = 1;
          } else {
            const candidates = [1, 2, 3, 4].filter((s) => s !== ownerSlot);
            const spaceLeadTargets: Record<number, { x: number; y: number }> = {};
            const openCandidates = candidates.filter((s) => {
              const p = homePos[s]!;
              const feetSafety = evaluatePassFlightSafety({
                from: { x: ballX, y: ballY },
                to: p,
                receiverVel: homeVel[s],
                oppPositions: awayPos,
                oppVelocities: awayVel,
                flightDurationSecs: computePassFlightDuration(
                  { x: ballX, y: ballY },
                  p,
                  1,
                  'normal'
                ),
                interceptRadius: 12.2,
              });
              const spaceLead = findLeadingPassIntoSpace({
                side: 'home',
                passerPos: { x: ballX, y: ballY },
                receiverPos: p,
                receiverVel: homeVel[s],
                oppPositions: awayPos,
                oppVelocities: awayVel,
                clearanceRadius: 16,
                feetOpen: feetSafety.safe,
              });
              if (spaceLead.isSpacePass) {
                spaceLeadTargets[s] = { x: spaceLead.x, y: spaceLead.y };
              }
              return feetSafety.safe || spaceLead.isSpacePass;
            });
            decisionTicks += 1;
            totalOpenOutlets += openCandidates.length;

            let minMarkerDist = Infinity;
            for (let k = 1; k <= 4; k++) {
              const d = Math.hypot(
                awayPos[k]!.x - carrier.x,
                awayPos[k]!.y - carrier.y
              );
              if (d < minMarkerDist) minMarkerDist = d;
            }

            const gkBackSafe =
              shouldPassBackToGk({
                side: 'home',
                carrierPos: carrier,
                gkPos: homePos[0]!,
                oppPositions: awayPos,
                openOutfieldCount: openCandidates.length,
                minMarkerDist,
                gkTouchedInOwnHalf,
                inShootingRange,
                counterBreakSecs: 0,
                defTactic,
              }) &&
              evaluatePassFlightSafety({
                from: { x: ballX, y: ballY },
                to: homePos[0]!,
                receiverVel: { vx: 0, vy: 0 },
                oppPositions: awayPos,
                oppVelocities: awayVel,
                flightDurationSecs: computePassFlightDuration(
                  { x: ballX, y: ballY },
                  homePos[0]!,
                  1,
                  'quick'
                ),
                interceptRadius: 12.2,
              }).safe;

            if (gkBackSafe) {
              gkBackPasses += 1;
              passesAttempted += 1;
              passInterceptedThisFlight = false;
              lastPasserSlot = ownerSlot;
              gkTouchedInOwnHalf = true;
              buildUpSecs = 1.4;
              oneTwoPasserSlot = null;
              oneTwoSecs = 0;
              cutPattern = 'none';
              cierreSurgeSlot = null;
              cierreSurgeSecs = 0;
              cierreSurgeLane = 'none';
              mode = 'pass';
              targetSlot = 0;
              fromX = ballX;
              fromY = ballY;
              toX = homePos[0]!.x;
              toY = homePos[0]!.y;
              flightT = 0;
              flightDurationSecs = computePassFlightDuration(
                { x: ballX, y: ballY },
                homePos[0]!,
                1,
                'quick'
              );
              attackAdvance = Math.min(attackAdvance, 0.24);
            } else {
              const decision = chooseUtilityPassOrCarry({
                side: 'home',
                carrierPos: carrier,
                openCandidates,
                ownPositions: homePos,
                ownVelocities: homeVel,
                oppPositions: awayPos,
                oppVelocities: awayVel,
                spaceLeadTargets,
                atkTactic,
                defTactic,
                oneTwoPasserSlot,
                oneTwoSecs,
                cierreSurgeSlot,
                cierreSurgeSecs,
                lastPasserSlot,
                buildUpSecs,
                carrySecs,
                spellPassCount,
                targetSpellPasses,
                roll,
                activePlay,
                prevDribbleTarget: carrierDribbleTarget,
              });
              const canReturnOneTwo =
                oneTwoSecs > 0 &&
                oneTwoPasserSlot !== null &&
                decision.targetSlot === oneTwoPasserSlot;

              if (
                openCandidates.length === 0 ||
                decision.targetSlot === null
              ) {
                if (decision.dribbleTarget) {
                  carrierDribbleTarget = decision.dribbleTarget;
                  carrierDribbleIntent = decision.dribbleIntent ?? 'lane_open';
                  carrierDribbleSpeedMult = decision.dribbleSpeedMult ?? 1.22;
                  carrierDribbleSecs = 0.65;
                  if (carrierDribbleIntent === 'lane_open') {
                    laneOpenDribbles += 1;
                  } else {
                    aggressiveDribbles += 1;
                    if (carrierDribbleIntent === 'cut_inside') {
                      cutInsideDribbles += 1;
                    }
                  }
                }
                if (minMarkerDist >= 32) {
                  attackAdvance = Math.min(1, attackAdvance + 0.14);
                } else if (defTactic === 'Counter') {
                  attackAdvance = Math.max(0.48, attackAdvance - 0.06);
                }
                decisionCooldownSecs = 0.2;
              } else if (decision.action === 'carry' && carrySecs < 2.2) {
                if (decision.dribbleTarget) {
                  carrierDribbleTarget = decision.dribbleTarget;
                  carrierDribbleIntent =
                    decision.dribbleIntent ?? 'space_drive';
                  carrierDribbleSpeedMult = decision.dribbleSpeedMult ?? 1.23;
                  carrierDribbleSecs = 0.65;
                  if (carrierDribbleIntent === 'lane_open') {
                    laneOpenDribbles += 1;
                  } else {
                    aggressiveDribbles += 1;
                    if (carrierDribbleIntent === 'cut_inside') {
                      cutInsideDribbles += 1;
                    }
                  }
                }
                if (decision.carryUtility > 0) {
                  attackAdvance = Math.min(1, attackAdvance + 0.16);
                }
                decisionCooldownSecs = 0.22;
              } else {
                carrierDribbleTarget = null;
                carrierDribbleIntent = 'none';
                carrierDribbleSpeedMult = 1;
                carrierDribbleSecs = 0;
                spellPassCount += 1;
                const resolvedSlot = decision.targetSlot;
                if (
                  activePlay &&
                  ((activePlay.phase === 0 &&
                    resolvedSlot === activePlay.decoySlot) ||
                    (activePlay.phase === 1 &&
                      resolvedSlot === activePlay.ruptureSlot))
                ) {
                  playPasses += 1;
                }
                const recv = homePos[resolvedSlot]!;
                const nextCut = classifyAttackingCutPattern(
                  carrier,
                  recv,
                  isPivotShape,
                  stepCounter % 2 === 0
                );
                if (!canReturnOneTwo) {
                  applyFutsalRotationSwap(
                    roleMap,
                    ownerSlot,
                    resolvedSlot,
                    isPivotShape,
                    nextCut
                  );
                }
                if (canReturnOneTwo) {
                  oneTwoPasserSlot = null;
                  oneTwoSecs = 0;
                  cutPattern = 'none';
                } else if (attackAdvance >= 0.22 && roll < 78) {
                  oneTwoPasserSlot = ownerSlot;
                  oneTwoSecs = 2.1;
                  cutPattern = nextCut;
                  cutOriginY = carrier.y;
                  if (nextCut === 'center_drag') midLaneCuts += 1;
                } else {
                  oneTwoPasserSlot = null;
                  oneTwoSecs = 0;
                  cutPattern = 'none';
                }

                const cierreSlot =
                  [1, 2, 3, 4].find((s) => (roleMap[s] ?? s) === 1) ?? null;
                const surgeRunnerSlot =
                  carrierRole === 1 && attackAdvance >= 0.3 && roll < 62
                    ? ownerSlot
                    : cierreSlot !== null &&
                      cierreSlot !== ownerSlot &&
                      cierreSlot !== resolvedSlot &&
                      (defTactic === 'Counter' || attackAdvance >= 0.56) &&
                      roll < (defTactic === 'Counter' ? 46 : 32)
                    ? cierreSlot
                    : null;
                if (!canReturnOneTwo && surgeRunnerSlot !== null) {
                  cierreSurgeSlot = surgeRunnerSlot;
                  cierreSurgeSecs = 2.6;
                  cierreSurgeLane = chooseDefenderRunLane({
                    side: 'home',
                    runnerPos: homePos[surgeRunnerSlot]!,
                    ballPos: recv,
                    oppPositions: awayPos,
                    ownPositions: homePos,
                    defTactic,
                  });
                  if (cierreSurgeLane === 'middle') cierreMidRuns += 1;
                  if (cierreSurgeLane === 'flank') cierreFlankRuns += 1;
                  if (surgeRunnerSlot === ownerSlot) {
                    oneTwoPasserSlot = null;
                    oneTwoSecs = 0;
                    cutPattern = 'none';
                  }
                }

                const leadTarget = !canReturnOneTwo
                  ? spaceLeadTargets[resolvedSlot] ?? null
                  : null;
                if (leadTarget) spacePasses += 1;
                const rawToX = leadTarget ? leadTarget.x : recv.x;
                const rawToY = leadTarget ? leadTarget.y : recv.y;
                const passVar = applyPassExecutionVariance({
                  side: 'home',
                  from: { x: ballX, y: ballY },
                  to: { x: rawToX, y: rawToY },
                  carrierPassing: 55,
                  defDefense: 55,
                  minMarkerDist,
                  seed: stepCounter * 31 + resolvedSlot,
                  isGkPass: false,
                });
                lastPasserSlot = ownerSlot;
                overlapBoostSecs = 1.5;
                rotationPhase = (rotationPhase + 1) % 4;
                passesAttempted += 1;
                passInterceptedThisFlight = false;
                mode = 'pass';
                clearTarget = passVar.underhit
                  ? { x: passVar.toX, y: passVar.toY }
                  : leadTarget;
                targetSlot = resolvedSlot;
                fromX = ballX;
                fromY = ballY;
                toX = passVar.toX;
                toY = passVar.toY;
                flightT = 0;
                flightDurationSecs =
                  computePassFlightDuration(
                    { x: fromX, y: fromY },
                    { x: toX, y: toY },
                    1,
                    canReturnOneTwo ? 'quick' : 'normal'
                  ) * passVar.durationMult;
                attackAdvance = Math.min(
                  0.92,
                  defTactic === 'Counter'
                    ? Math.max(0.78, attackAdvance + 0.08)
                    : Math.max(0.56, attackAdvance + 0.06)
                );
              }
            }
          }
        }
      }

      // Sample telemetry after the initial 1.5s settling window
      if (tick >= 30) {
        totalTicks += 1;
        if (ballX > 260) enemyHalfBallTicks += 1;
        let inEnemyHalf = 0;
        let minY = Infinity;
        let maxY = -Infinity;
        let clumped = false;
        for (let i = 1; i <= 4; i++) {
          const p = homePos[i]!;
          if (i !== ownerSlot) {
            const v = homeVel[i]!;
            const tickSpeed = Math.hypot(v.vx, v.vy);
            totalOffBallSpeedPx += tickSpeed / simDt;
            totalOffBallSamples += 1;
            if (
              p.x > ballX + 35 &&
              (p.y < 52 || p.y > 208) &&
              tickSpeed > 2.0
            ) {
              flankRuns += 1;
            }
          }
          if (p.x > 255) inEnemyHalf += 1;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
          for (let j = i + 1; j <= 4; j++) {
            const q = homePos[j]!;
            if (Math.hypot(p.x - q.x, p.y - q.y) < 50) {
              clumped = true;
            }
          }
        }
        totalAtkInEnemyHalf += inEnemyHalf;
        totalWidthSpread += maxY - minY;
        if (clumped) clumpTicks += 1;
        const ys = [
          homePos[1]!.y,
          homePos[2]!.y,
          homePos[3]!.y,
          homePos[4]!.y,
        ].sort((a, b) => a - b);
        if (ys[2]! - ys[0]! < 36 || ys[3]! - ys[1]! < 36) {
          threeInLineTicks += 1;
        }
        let goalSideDefs = 0;
        for (let k = 1; k <= 4; k++) {
          if (awayPos[k]!.x >= ballX - 8) goalSideDefs += 1;
        }
        totalGoalSideDefenders += goalSideDefs;
        if (
          mode === 'carry' &&
          ownerSlot > 0 &&
          isCarrierThroughOnGoal({
            side: 'home',
            carrierPos: homePos[ownerSlot]!,
            oppPositions: awayPos,
          }).isThrough
        ) {
          breakawayTicks += 1;
        }
      }
    }

    if (spellShotReached) shotsReached += 1;
  }

  const avgOpenOutletsVal = decisionTicks > 0 ? totalOpenOutlets / decisionTicks : 0;

  return {
    matchup: atkFormation
      ? `${atkTactic} ${atkFormation} vs ${defTactic} ${defFormation ?? ''}`.trim()
      : `${atkTactic} vs ${defTactic}`,
    spells,
    enemyHalfBallPct: Number(((enemyHalfBallTicks / totalTicks) * 100).toFixed(1)),
    avgAtkInEnemyHalf: Number((totalAtkInEnemyHalf / totalTicks).toFixed(2)),
    avgWidthSpread: Number((totalWidthSpread / totalTicks).toFixed(1)),
    clumpTicksPct: Number(((clumpTicks / totalTicks) * 100).toFixed(1)),
    avgOpenOutlets: Number(avgOpenOutletsVal.toFixed(2)),
    gkBackPasses,
    gkCleanOutletsPct: Number(
      (
        gkDistributions > 0 ? (gkCleanDistributions / gkDistributions) * 100 : 100
      ).toFixed(1)
    ),
    cierreMidRuns,
    cierreFlankRuns,
    offBallPxPerSec: Number(
      (totalOffBallSamples > 0
        ? totalOffBallSpeedPx / totalOffBallSamples
        : 0
      ).toFixed(1)
    ),
    flankRuns,
    threeInLinePct: Number(((threeInLineTicks / totalTicks) * 100).toFixed(1)),
    spacePasses,
    midLaneCuts,
    playPasses,
    shotsReached,
    breakawaysAllowedPct: Number(((breakawayTicks / totalTicks) * 100).toFixed(1)),
    avgGoalSideDefenders: Number((totalGoalSideDefenders / totalTicks).toFixed(2)),
    passLanesScreenedPct: Number((((3 - avgOpenOutletsVal) / 3) * 100).toFixed(1)),
    passesAttempted,
    passCompletionPct: Number(
      (passesAttempted > 0
        ? ((passesAttempted - passesIntercepted) / passesAttempted) * 100
        : 100
      ).toFixed(1)
    ),
    aggressiveDribbles,
    laneOpenDribbles,
    cutInsideDribbles,
  };
}

describe('Futsal 2D Pitch Headless Tactical Telemetry', () => {
  it('benchmarks enemy-half occupancy, pitch width, GK relief, and Cierre surges across tactics', () => {
    const matchups: [TacticalStyle, TacticalStyle][] = [
      ['Balanced', 'Counter'],
      ['Attacking', 'Counter'],
      ['Balanced', 'Attacking'],
      ['Counter', 'Attacking'],
      ['Balanced', 'Balanced'],
      ['Attacking', 'Balanced'],
    ];

    const report = matchups.map(([atk, def]) => simulateMatchup(atk, def, 18));

    console.log('\n=== FUTSAL 2D PITCH HEADLESS TELEMETRY (18 SPELLS / MATCHUP) ===');
    console.table(report);

    const balancedVsCounter = report[0]!;
    const attackingVsCounter = report[1]!;

    // Verify attacking teams populate enemy half against Counter low blocks
    expect(balancedVsCounter.enemyHalfBallPct).toBeGreaterThanOrEqual(45);
    expect(balancedVsCounter.avgAtkInEnemyHalf).toBeGreaterThanOrEqual(2.2);
    expect(attackingVsCounter.enemyHalfBallPct).toBeGreaterThanOrEqual(45);

    // Verify full-width court utilization & minimal teammate clumping across all matchups
    for (const row of report) {
      expect(row.avgWidthSpread).toBeGreaterThanOrEqual(125);
      expect(row.clumpTicksPct).toBeLessThan(10);
      expect(row.threeInLinePct).toBeLessThan(12);
      expect(row.gkCleanOutletsPct).toBeGreaterThanOrEqual(80);
      expect(row.offBallPxPerSec).toBeGreaterThanOrEqual(30);
      expect(row.avgGoalSideDefenders).toBeGreaterThanOrEqual(2.0);
      const minPassCompletion = row.matchup.endsWith('Attacking') ? 72 : 80;
      expect(row.passCompletionPct).toBeGreaterThanOrEqual(minPassCompletion);
    }

    const totalFlankBursts = report.reduce((acc, r) => acc + r.flankRuns, 0);
    expect(totalFlankBursts).toBeGreaterThan(20);
    const totalSpacePasses = report.reduce((acc, r) => acc + r.spacePasses, 0);
    expect(totalSpacePasses).toBeGreaterThan(0);
    const totalMidLaneCuts = report.reduce((acc, r) => acc + r.midLaneCuts, 0);
    expect(totalMidLaneCuts).toBeGreaterThan(0);
    const totalPlayPasses = report.reduce((acc, r) => acc + r.playPasses, 0);
    expect(totalPlayPasses).toBeGreaterThan(0);
    const totalAggressiveDribbles = report.reduce(
      (acc, r) => acc + r.aggressiveDribbles,
      0
    );
    expect(totalAggressiveDribbles).toBeGreaterThan(0);
    const totalCutInsideDribbles = report.reduce(
      (acc, r) => acc + r.cutInsideDribbles,
      0
    );
    expect(totalCutInsideDribbles).toBeGreaterThan(0);

    // Verify Cierre offensive runs trigger in both middle and flank lanes across the suite
    const totalMidRuns = report.reduce((acc, r) => acc + r.cierreMidRuns, 0);
    const totalFlankRuns = report.reduce((acc, r) => acc + r.cierreFlankRuns, 0);
    expect(totalMidRuns).toBeGreaterThan(0);
    expect(totalFlankRuns).toBeGreaterThan(0);
  });

  it('benchmarks distinct tactical profiles across all 4 futsal formations', () => {
    const formations: FormationType[] = ['1-2-2', '1-1-2-1', '1-2-1-1', '1-1-1-2'];
    const formationReport = formations.map((fmt) =>
      simulateMatchup('Balanced', 'Balanced', 18, fmt, '1-1-2-1')
    );

    console.log('\n=== FUTSAL 4-FORMATION TELEMETRY BENCHMARK (Balanced vs Balanced 1-1-2-1) ===');
    console.table(formationReport);

    for (const row of formationReport) {
      expect(row.avgWidthSpread).toBeGreaterThanOrEqual(125);
      expect(row.clumpTicksPct).toBeLessThan(10);
      expect(row.threeInLinePct).toBeLessThan(12);
      expect(row.offBallPxPerSec).toBeGreaterThanOrEqual(30);
      expect(row.gkCleanOutletsPct).toBeGreaterThanOrEqual(80);
      expect(row.passCompletionPct).toBeGreaterThanOrEqual(80);
    }
  });
});
