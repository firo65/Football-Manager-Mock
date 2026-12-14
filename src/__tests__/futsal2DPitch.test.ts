import { describe, expect, it } from 'vitest';
import type { GoalkeeperPlayer, OutfieldPlayer } from '../types';
import {
  applyFutsalRotationSwap,
  applyPassExecutionVariance,
  assignDynamicAttackZones,
  assignDynamicDefenseZones,
  assignDynamicManMarks,
  assignOffBallIntents,
  buildPitchSlotProfiles,
  buildScheduledEvents,
  CAGE_BOUNDS,
  chooseDefenderRunLane,
  chooseUtilityPassOrCarry,
  classifyAttackingCutPattern,
  computeAngledAttackTarget,
  computeBallLaunchVelocity,
  computeCarrierBallPosition,
  computeCarrierLaneOpeningDribble,
  computeFarPostTapInTarget,
  computeFutsalAttackTarget,
  computeFutsalDefenseTarget,
  computeGkAttackBuildUpPos,
  computeLivePlayerMatchRating,
  computePassFlightDuration,
  computePassLaneMargin,
  computePlayRoleTarget,
  computeReceptionDecisionCooldown,
  computeSquadCirculationChemistry,
  computeTrapEscapeTarget,
  createInitialHomePlayerStats,
  detectPivotBackToGoal,
  detectTouchlineTrapEscape,
  evaluateBestDribbleOption,
  evaluateOneTouchWindow,
  evaluatePassFlightSafety,
  evaluateShotZone,
  findBestOffBallPocket,
  findBoxExtraPassSlot,
  findLeadingPassIntoSpace,
  formatLiveScheduledShotBubble,
  getChemistryLookaheadTicks,
  getLatestMatchFeed,
  getSlotTraitTier,
  initiateFutsalPlay,
  isCarrierThroughOnGoal,
  isClutchMomentActive,
  isLiveMatchSystemLog,
  isTeammateBetterPositionedForGoal,
  MAX_VISIBLE_MATCH_BUBBLES,
  normalizeFutsalFormation,
  pickBestGkDistributionSlot,
  pickDefenseCoverSlot,
  pickEnemyHalfCirculationCut,
  pickKickoffReceiverSlot,
  pickMostAdvancedTeammate,
  PLAYER_COURT_BOUNDS,
  resolve1v1FeintDuel,
  resolveAutonomousShotEvent,
  resolveCarrierFrontalCollision,
  resolveFrontalDispossession,
  resolvePlayerPitchPersonality,
  scoreOffBallSpace,
  scorePassCandidate,
  selectLooseBallChaserSlot,
  selectOpenPassTarget,
  computeFrontalEscapeTarget,
  shouldPassBackToGk,
  stepCageBallPhysics,
  steerWithInertia,
  TRAIT_VISUAL_META,
  unmarkToOpenPassingLane,
} from '../components/Futsal2DPitch';

describe('Futsal2DPitch physics & scheduling helpers', () => {
  it('converges monotonically at 15x speed without overshooting or jiggling', () => {
    for (const maxStep of [14.2, 16.5, 18.7]) {
      let pos = { x: 200, y: 130 };
      const vel = { vx: maxStep, vy: 0 };
      const xs: number[] = [pos.x];

      for (let tick = 0; tick < 25; tick++) {
        pos = steerWithInertia(
          pos.x,
          pos.y,
          vel,
          250,
          130,
          maxStep,
          0.6,
          28,
          484,
          24,
          236
        );
        xs.push(pos.x);
      }

      for (let i = 1; i < xs.length; i++) {
        expect(xs[i]!).toBeGreaterThanOrEqual(xs[i - 1]!);
        expect(xs[i]!).toBeLessThanOrEqual(250);
      }
      expect(pos.x).toBe(250);
      expect(vel.vx).toBe(0);
      expect(vel.vy).toBe(0);
    }
  });

  it('gives 45th and 90th minute goals/saves runway before the whistle', () => {
    const firstHalf = buildScheduledEvents(
      [
        "01' - Kickoff under the lights!",
        "45' - ⚽ GOAL! Giannini fires into the top corner!",
        "45' - 🧤 Keeper parries a late volley!",
        "45' - HALFTIME WHISTLE: Tied 1 - 1!",
      ],
      1
    );
    expect(firstHalf[1]!.triggerClock).toBeLessThanOrEqual(44.4);
    expect(firstHalf[2]!.triggerClock).toBeLessThanOrEqual(44.4);
    expect(firstHalf[3]!.kind).toBe('whistle');
    expect(firstHalf[3]!.triggerClock).toBe(45);

    const secondHalf = buildScheduledEvents(
      [
        "46' - Second half begins.",
        "90' - 🚨 OPP GOAL! Last-gasp counter strike!",
        "90' - FULL TIME: 2 - 2 draw!",
      ],
      2
    );
    expect(secondHalf[1]!.triggerClock).toBeLessThanOrEqual(89.4);
    expect(secondHalf[2]!.kind).toBe('whistle');
    expect(secondHalf[2]!.triggerClock).toBe(90);
  });

  it('picks the most advanced outfield teammate regardless of slot rotations', () => {
    const rotatedHome = [
      { x: 40, y: 130 },
      { x: 350, y: 120 }, // slot 1 rotated upfield
      { x: 240, y: 50 },
      { x: 220, y: 200 },
      { x: 235, y: 130 }, // slot 4 rotated deep with ball
    ];
    expect(pickMostAdvancedTeammate(rotatedHome, 4, 'home')).toBe(1);
    expect(pickMostAdvancedTeammate(rotatedHome, 1, 'home')).toBe(2);

    const rotatedAway = [
      { x: 480, y: 130 },
      { x: 290, y: 130 },
      { x: 170, y: 70 }, // slot 2 closest to left goal
      { x: 260, y: 210 },
      { x: 310, y: 130 },
    ];
    expect(pickMostAdvancedTeammate(rotatedAway, 4, 'away')).toBe(2);
    expect(pickMostAdvancedTeammate(rotatedAway, 2, 'away')).toBe(3);
  });

  it('caps visible live commentary bubbles to the latest 3 entries', () => {
    expect(MAX_VISIBLE_MATCH_BUBBLES).toBe(3);
    expect(getLatestMatchFeed(['a', 'b'])).toEqual(['a', 'b']);
    expect(getLatestMatchFeed(['a', 'b', 'c', 'd', 'e'])).toEqual([
      'c',
      'd',
      'e',
    ]);
  });

  it('applies futsal basculación, weak-side pinch, inside-shade press, and 180-deg symmetry', () => {
    const homeDef = [
      { x: 36, y: 130 },
      { x: 96, y: 130 },
      { x: 160, y: 52 },
      { x: 160, y: 190 },
      { x: 222, y: 130 },
    ];
    const awayAtk = [
      { x: 484, y: 130 },
      { x: 380, y: 130 },
      { x: 205, y: 40 },
      { x: 230, y: 210 },
      { x: 175, y: 120 },
    ];
    const ballTopWing = { x: 205, y: 40, ownerSlot: 2 };

    const coverSlot = pickDefenseCoverSlot(homeDef, 2, ballTopWing, 'home');
    expect(coverSlot).toBe(1);

    // 1st-line presser shades inside toward y=130 rather than hugging outside touchline
    const presser = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 2,
      activeRole: 2,
      tactic: 'Balanced',
      ball: ballTopWing,
      atkPositions: awayAtk,
      closestDefIdx: 2,
      coverDefIdx: coverSlot,
      centralAtkTarget: { x: 175, y: 120 },
      ballInMiddleCorridor: false,
    });
    expect(presser.targetX).toBeLessThan(ballTopWing.x);
    expect(presser.targetY).toBeGreaterThan(ballTopWing.y);

    // Weak-side ala (bottom wing, activeRole 3) pinches inward toward midline instead of staying wide at ~198
    const weakAla = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 3,
      activeRole: 3,
      tactic: 'Balanced',
      ball: ballTopWing,
      atkPositions: awayAtk,
      closestDefIdx: 2,
      coverDefIdx: coverSlot,
      centralAtkTarget: { x: 175, y: 120 },
      ballInMiddleCorridor: false,
    });
    expect(weakAla.targetY).toBeLessThan(150);

    // 180-degree rotated away state produces exact mirrored coordinates
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const mirroredPresser = computeFutsalDefenseTarget({
      side: 'away',
      slotIdx: 2,
      activeRole: 2,
      tactic: 'Balanced',
      ball: { ...rot180(ballTopWing), ownerSlot: 2 },
      atkPositions: awayAtk.map(rot180),
      closestDefIdx: 2,
      coverDefIdx: 1,
      centralAtkTarget: rot180({ x: 175, y: 120 }),
      ballInMiddleCorridor: false,
    });
    expect(mirroredPresser.targetX).toBeCloseTo(520 - presser.targetX, 5);
    expect(mirroredPresser.targetY).toBeCloseTo(260 - presser.targetY, 5);
  });

  it('triggers paralela, diagonal cuts, pivot anchoring, and 180-deg attack symmetry', () => {
    expect(
      classifyAttackingCutPattern({ x: 200, y: 42 }, { x: 310, y: 48 }, true)
    ).toBe('paralela');
    expect(
      classifyAttackingCutPattern({ x: 200, y: 42 }, { x: 260, y: 190 }, false)
    ).toBe('diagonal');

    // 3-1 Diamond keeps Pívot (role 4) anchored upfield on diagonal cuts
    const diamondRoles = [0, 1, 2, 3, 4];
    applyFutsalRotationSwap(diamondRoles, 2, 3, true, 'diagonal');
    expect(diamondRoles[4]).toBe(4);
    expect(diamondRoles[2]).toBe(1);
    expect(diamondRoles[1]).toBe(2);

    // Diagonal runner cuts across midline toward opposite wide pocket
    const homePos = [
      { x: 40, y: 130 },
      { x: 210, y: 130 },
      { x: 235, y: 44 },
      { x: 290, y: 215 },
      { x: 385, y: 120 },
    ];
    const oppPos = [
      { x: 480, y: 130 },
      { x: 410, y: 130 },
      { x: 340, y: 65 },
      { x: 340, y: 195 },
      { x: 290, y: 130 },
    ];
    const diagonalCut = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 2,
      activeRole: 2,
      anchorAtkX: 344,
      baseTargetX: 280,
      baseTargetY: 44,
      anchorY: 44,
      tactic: 'Balanced',
      isPivotShape: true,
      ball: { x: 290, y: 215, ownerSlot: 3, mode: 'carry' },
      pos: homePos[2]!,
      ownPositions: homePos,
      oppPositions: oppPos,
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 3,
      attackAdvance: 0.6,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 1.5,
      oneTwoPasserSlot: 2,
      cutPattern: 'diagonal',
      cutOriginY: 44,
      overlapBoostSecs: 1.0,
      lastPasserSlot: 2,
      rotationPhase: 1,
      stepPhase: 2.0,
      wantScheduledAttackHere: false,
    });
    expect(diagonalCut.targetX).toBeGreaterThan(homePos[2]!.x);
    expect(diagonalCut.targetY).toBeGreaterThanOrEqual(190);

    // 180-degree rotated away attack produces exact mirrored coordinates
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const mirroredCut = computeFutsalAttackTarget({
      side: 'away',
      slotIdx: 2,
      activeRole: 2,
      anchorAtkX: 520 - 344,
      baseTargetX: 520 - 280,
      baseTargetY: 260 - 44,
      anchorY: 260 - 44,
      tactic: 'Balanced',
      isPivotShape: true,
      ball: { ...rot180({ x: 290, y: 215 }), ownerSlot: 3, mode: 'carry' },
      pos: rot180(homePos[2]!),
      ownPositions: homePos.map(rot180),
      oppPositions: oppPos.map(rot180),
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 3,
      attackAdvance: 0.6,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 1.5,
      oneTwoPasserSlot: 2,
      cutPattern: 'diagonal',
      cutOriginY: 260 - 44,
      overlapBoostSecs: 1.0,
      lastPasserSlot: 2,
      rotationPhase: 1,
      stepPhase: 2.0,
      wantScheduledAttackHere: false,
    });
    expect(mirroredCut.targetX).toBeCloseTo(520 - diagonalCut.targetX, 5);
    expect(mirroredCut.targetY).toBeCloseTo(260 - diagonalCut.targetY, 5);
  });

  it('refuses forced passes through defenders and unmarks/dribbles to open pass lines', () => {
    expect(
      selectOpenPassTarget({
        openCandidates: [],
        preferredSlot: 4,
        oneTwoPasserSlot: 2,
        canReturnOneTwo: true,
        counterRunnerSlot: 3,
        roll: 12,
      })
    ).toBeNull();

    // Defender directly screening the ball -> desiredTarget line forces off-ball teammate wide to unmark
    const ball = { x: 180, y: 130 };
    const blockedTarget = { x: 300, y: 130 };
    const screeners = [
      { x: 480, y: 130 },
      { x: 240, y: 130 },
      { x: 240, y: 145 },
      { x: 340, y: 130 },
      { x: 290, y: 110 },
    ];
    const unmarked = unmarkToOpenPassingLane(ball, blockedTarget, screeners, 18);
    expect(Math.abs(unmarked.y - 130)).toBeGreaterThan(45);

    // Carrier screened centrally dribbles laterally away from marker to open passing lanes
    const dribble = computeCarrierLaneOpeningDribble(
      { x: 200, y: 130 },
      { x: 224, y: 130 },
      [
        { x: 120, y: 130 },
        { x: 290, y: 32 },
        { x: 290, y: 228 },
      ],
      [
        { x: 480, y: 130 },
        { x: 224, y: 130 },
        { x: 240, y: 95 },
        { x: 240, y: 165 },
        { x: 340, y: 130 },
      ],
      { x: 220, y: 130 }
    );
    expect(dribble.active).toBe(true);
    expect(Math.abs(dribble.y - 130)).toBeGreaterThanOrEqual(25);
  });

  it('coordinates off-ball roles, respects contrapié momentum, avoids clumping, and preserves symmetry', () => {
    const canonOwnPos = [
      { x: 40, y: 130 },
      { x: 165, y: 120 }, // role 1 Fixo (slot 1)
      { x: 240, y: 40 },  // role 2 carrier (slot 2)
      { x: 255, y: 220 }, // role 3 weak wing (slot 3)
      { x: 350, y: 130 }, // role 4 Pívot (slot 4)
    ];

    // 1. assignOffBallIntents assigns all 3 distinct roles cleanly
    const diamondIntents = assignOffBallIntents({
      ballOwnerSlot: 2,
      roleMap: [0, 1, 2, 3, 4],
      isPivotShape: true,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      canonOwnPos,
    });
    expect(diamondIntents[1]).toBe('safety');
    expect(diamondIntents[3]).toBe('width');
    expect(diamondIntents[4]).toBe('rupture');
    expect(new Set(Object.values(diamondIntents)).size).toBe(3);

    // Active cut runner overrides rupture role
    const cutterIntents = assignOffBallIntents({
      ballOwnerSlot: 2,
      roleMap: [0, 1, 2, 3, 4],
      isPivotShape: true,
      oneTwoSecs: 1.5,
      oneTwoPasserSlot: 3,
      canonOwnPos,
    });
    expect(cutterIntents[3]).toBe('rupture');

    // 2. Contrapié: pressing marker (vx = -2.4) favors breaking behind into depth over checking short into defender
    const ballPos = { x: 200, y: 130 };
    const runnerPos = { x: 270, y: 160 };
    const anchorTarget = { x: 280, y: 180 };
    const oppPositions = [
      { x: 480, y: 130 },
      { x: 310, y: 155 }, // nearest marker
      { x: 230, y: 70 },
      { x: 390, y: 90 },
      { x: 260, y: 110 },
    ];
    const pressingVel = [
      { vx: 0, vy: 0 },
      { vx: -2.4, vy: -0.4 },
      { vx: 0, vy: 0 },
      { vx: 0, vy: 0 },
      { vx: 0, vy: 0 },
    ];
    const droppingVel = [
      { vx: 0, vy: 0 },
      { vx: 2.4, vy: 0.2 },
      { vx: 0, vy: 0 },
      { vx: 0, vy: 0 },
      { vx: 0, vy: 0 },
    ];

    const pocketVsPress = findBestOffBallPocket({
      runnerPos,
      anchorTarget,
      ballPos,
      oppPositions,
      oppVelocities: pressingVel,
      claimedTargets: [],
      intent: 'rupture',
      minClearance: 18,
    });
    expect(pocketVsPress.x).toBeGreaterThan(runnerPos.x);

    const shortCheck = { x: 235, y: 196 };
    const deepBreak = { x: 326, y: 188 };
    const shortVsDrop = scoreOffBallSpace({
      cand: shortCheck,
      runnerPos,
      anchorTarget,
      ballPos,
      oppPositions,
      oppVelocities: droppingVel,
      claimedTargets: [],
      intent: 'rupture',
    });
    const deepVsDrop = scoreOffBallSpace({
      cand: deepBreak,
      runnerPos,
      anchorTarget,
      ballPos,
      oppPositions,
      oppVelocities: droppingVel,
      claimedTargets: [],
      intent: 'rupture',
    });
    expect(shortVsDrop).toBeGreaterThan(deepVsDrop);

    // 3. Target reservation prevents two teammates from clumping into the same pocket
    const firstPocket = findBestOffBallPocket({
      runnerPos: { x: 260, y: 90 },
      anchorTarget: { x: 310, y: 90 },
      ballPos,
      oppPositions,
      oppVelocities: pressingVel,
      claimedTargets: [],
      intent: 'width',
    });
    const secondPocket = findBestOffBallPocket({
      runnerPos: { x: 265, y: 100 },
      anchorTarget: { x: 310, y: 95 },
      ballPos,
      oppPositions,
      oppVelocities: pressingVel,
      claimedTargets: [firstPocket],
      intent: 'width',
    });
    expect(
      Math.hypot(secondPocket.x - firstPocket.x, secondPocket.y - firstPocket.y)
    ).toBeGreaterThanOrEqual(55);

    // 4. 180-deg home/away symmetry with velocities, claimedTargets, and offBallIntent
    const homePos = [
      { x: 40, y: 130 },
      { x: 180, y: 100 },
      { x: 220, y: 40 },
      { x: 260, y: 205 },
      { x: 350, y: 120 },
    ];
    const awayOpp = oppPositions;
    const awayVel = pressingVel;
    const claimed = [{ x: 185, y: 80 }];

    const homeRes = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 3,
      activeRole: 3,
      anchorAtkX: 344,
      baseTargetX: 300,
      baseTargetY: 215,
      anchorY: 232,
      tactic: 'Balanced',
      isPivotShape: true,
      ball: { x: 220, y: 40, ownerSlot: 2, mode: 'carry' },
      pos: homePos[3]!,
      ownPositions: homePos,
      oppPositions: awayOpp,
      oppVelocities: awayVel,
      claimedTargets: claimed,
      offBallIntent: 'width',
      prevTarget: { x: 300, y: 220 },
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 2,
      attackAdvance: 0.6,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 1,
      rotationPhase: 0,
      stepPhase: 1.2,
      wantScheduledAttackHere: false,
    });

    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const negVel = (v: { vx: number; vy: number }) => ({
      vx: -v.vx,
      vy: -v.vy,
    });
    const awayRes = computeFutsalAttackTarget({
      side: 'away',
      slotIdx: 3,
      activeRole: 3,
      anchorAtkX: 520 - 344,
      baseTargetX: 520 - 300,
      baseTargetY: 260 - 215,
      anchorY: 260 - 232,
      tactic: 'Balanced',
      isPivotShape: true,
      ball: { ...rot180({ x: 220, y: 40 }), ownerSlot: 2, mode: 'carry' },
      pos: rot180(homePos[3]!),
      ownPositions: homePos.map(rot180),
      oppPositions: awayOpp.map(rot180),
      oppVelocities: awayVel.map(negVel),
      claimedTargets: claimed.map(rot180),
      offBallIntent: 'width',
      prevTarget: rot180({ x: 300, y: 220 }),
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 2,
      attackAdvance: 0.6,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 260 - 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 1,
      rotationPhase: 0,
      stepPhase: 1.2,
      wantScheduledAttackHere: false,
    });

    expect(awayRes.targetX).toBeCloseTo(520 - homeRes.targetX, 5);
    expect(awayRes.targetY).toBeCloseTo(260 - homeRes.targetY, 5);
  });

  it('supports 4+1 GK build-up pass-backs with own-half reset and clean distribution selection', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    // GK anchors inside/at the top of his penalty area (x <= 76) as an angled support option during own-half build-up
    const gkSupport = computeGkAttackBuildUpPos({
      side: 'home',
      baseHomeX: 40,
      ball: { x: 140, y: 78, ownerSlot: 1 },
      attackAdvance: 0.4,
      buildUpSecs: 0,
      gkTouchedInOwnHalf: false,
    });
    expect(gkSupport.targetX).toBeGreaterThan(40);
    expect(gkSupport.targetX).toBeLessThanOrEqual(74);
    expect(gkSupport.targetY).toBeGreaterThan(145);

    const gkSupportAway = computeGkAttackBuildUpPos({
      side: 'away',
      baseHomeX: 520 - 40,
      ball: { ...rot180({ x: 140, y: 78 }), ownerSlot: 1 },
      attackAdvance: 0.4,
      buildUpSecs: 0,
      gkTouchedInOwnHalf: false,
    });
    expect(gkSupportAway.targetX).toBeCloseTo(520 - gkSupport.targetX, 5);
    expect(gkSupportAway.targetY).toBeCloseTo(260 - gkSupport.targetY, 5);

    // Once own-half touch is spent, GK drops back into goal-guarding position
    const gkLocked = computeGkAttackBuildUpPos({
      side: 'home',
      baseHomeX: 40,
      ball: { x: 140, y: 78, ownerSlot: 1 },
      attackAdvance: 0.4,
      buildUpSecs: 0,
      gkTouchedInOwnHalf: true,
    });
    expect(gkLocked.targetX).toBe(40);

    // Pressed own-half defender passes back to GK when outfield lanes are shut and lane to GK is clear
    const gkPos = { x: 70, y: 150 };
    const carrierPos = { x: 150, y: 92 };
    const oppsOpenGk = [
      { x: 480, y: 130 },
      { x: 175, y: 92 },
      { x: 225, y: 40 },
      { x: 235, y: 215 },
      { x: 300, y: 130 },
    ];
    expect(
      shouldPassBackToGk({
        side: 'home',
        carrierPos,
        gkPos,
        oppPositions: oppsOpenGk,
        openOutfieldCount: 0,
        minMarkerDist: 25,
        gkTouchedInOwnHalf: false,
        inShootingRange: false,
        counterBreakSecs: 0,
      })
    ).toBe(true);

    // Enforces single own-half back-pass restriction and midfield restriction
    expect(
      shouldPassBackToGk({
        side: 'home',
        carrierPos,
        gkPos,
        oppPositions: oppsOpenGk,
        openOutfieldCount: 0,
        minMarkerDist: 25,
        gkTouchedInOwnHalf: true,
        inShootingRange: false,
        counterBreakSecs: 0,
      })
    ).toBe(false);
    expect(
      shouldPassBackToGk({
        side: 'home',
        carrierPos: { x: 280, y: 92 },
        gkPos,
        oppPositions: oppsOpenGk,
        openOutfieldCount: 0,
        minMarkerDist: 25,
        gkTouchedInOwnHalf: false,
        inShootingRange: false,
        counterBreakSecs: 0,
      })
    ).toBe(false);

    // GK distribution selects unmarked wide teammate over screened/marked one
    const chosenSlot = pickBestGkDistributionSlot({
      side: 'home',
      gkPos: { x: 56, y: 130 },
      ownPositions: [
        { x: 56, y: 130 },
        { x: 140, y: 118 }, // heavily marked by opp 1
        { x: 215, y: 30 }, // wide open touchline outlet
        { x: 195, y: 220 }, // screened
        { x: 320, y: 130 },
      ],
      oppPositions: [
        { x: 480, y: 130 },
        { x: 146, y: 118 },
        { x: 290, y: 95 },
        { x: 120, y: 175 },
        { x: 340, y: 135 },
      ],
      openSlots: [1, 2],
      roleMap: [0, 1, 2, 3, 4],
      defTactic: 'Counter',
    });
    expect(chosenSlot).toBe(2);
  });

  it('pushes attackers into opponent half against Counter low block and executes Cierre runs with safety cover and 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const ownHome = [
      { x: 64, y: 130 },
      { x: 225, y: 130 }, // Cierre
      { x: 270, y: 36 },
      { x: 275, y: 224 },
      { x: 355, y: 120 },
    ];
    const oppLowBlock = [
      { x: 482, y: 130 },
      { x: 348, y: 110 },
      { x: 368, y: 58 },
      { x: 368, y: 202 },
      { x: 405, y: 130 },
    ];

    // Against Counter low block, even the nominal defender (role 1) advances into enemy territory
    const cierreVsCounter = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 1,
      activeRole: 1,
      anchorAtkX: 240,
      baseTargetX: 200,
      baseTargetY: 130,
      anchorY: 130,
      tactic: 'Balanced',
      defTactic: 'Counter',
      isPivotShape: true,
      ball: { x: 270, y: 36, ownerSlot: 2, mode: 'carry' },
      pos: ownHome[1]!,
      ownPositions: ownHome,
      oppPositions: oppLowBlock,
      offBallIntent: 'safety',
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 2,
      attackAdvance: 0.78,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 1,
      rotationPhase: 0,
      stepPhase: 0.5,
      wantScheduledAttackHere: false,
    });
    expect(cierreVsCounter.targetX).toBeGreaterThanOrEqual(256);

    // assignOffBallIntents promotes surging Cierre to 'rupture' and reassigns deepest teammate to 'safety'
    const surgeIntents = assignOffBallIntents({
      ballOwnerSlot: 2,
      roleMap: [0, 1, 2, 3, 4],
      isPivotShape: true,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      canonOwnPos: ownHome,
      cierreSurgeSlot: 1,
      cierreSurgeSecs: 2.2,
    });
    expect(surgeIntents[1]).toBe('rupture');
    expect(surgeIntents[3]).toBe('safety');

    // chooseDefenderRunLane picks 'flank' when weak touchline is open and center is congested,
    // and picks 'middle' when touchlines are occupied while central corridor is open
    const laneFlank = chooseDefenderRunLane({
      side: 'home',
      runnerPos: { x: 220, y: 130 },
      ballPos: { x: 255, y: 50 },
      oppPositions: [
        { x: 482, y: 130 },
        { x: 325, y: 148 },
        { x: 335, y: 112 },
        { x: 360, y: 80 },
        { x: 390, y: 130 },
      ],
      ownPositions: [
        { x: 64, y: 130 },
        { x: 220, y: 130 },
        { x: 255, y: 50 },
        { x: 295, y: 120 },
        { x: 375, y: 115 },
      ],
      defTactic: 'Counter',
    });
    expect(laneFlank).toBe('flank');

    const laneMiddle = chooseDefenderRunLane({
      side: 'home',
      runnerPos: { x: 220, y: 130 },
      ballPos: { x: 270, y: 38 },
      oppPositions: [
        { x: 482, y: 130 },
        { x: 355, y: 226 }, // marking bottom flank
        { x: 290, y: 55 },
        { x: 385, y: 85 },
        { x: 405, y: 185 },
      ],
      ownPositions: [
        { x: 64, y: 130 },
        { x: 220, y: 130 },
        { x: 270, y: 38 },
        { x: 310, y: 225 }, // teammate already on far touchline
        { x: 390, y: 135 },
      ],
      defTactic: 'Balanced',
    });
    expect(laneMiddle).toBe('middle');

    // Verify middle Cierre surge target stays symmetric between home and away
    const surgeHome = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 1,
      activeRole: 1,
      anchorAtkX: 240,
      baseTargetX: 200,
      baseTargetY: 130,
      anchorY: 130,
      tactic: 'Balanced',
      defTactic: 'Counter',
      isPivotShape: true,
      ball: { x: 270, y: 36, ownerSlot: 2, mode: 'carry' },
      pos: ownHome[1]!,
      ownPositions: ownHome,
      oppPositions: oppLowBlock,
      offBallIntent: 'rupture',
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 2,
      attackAdvance: 0.78,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 1,
      rotationPhase: 0,
      stepPhase: 0.5,
      wantScheduledAttackHere: false,
      cierreSurgeSlot: 1,
      cierreSurgeSecs: 2.0,
      cierreSurgeLane: 'middle',
    });
    expect(surgeHome.targetX).toBeGreaterThanOrEqual(284);
    expect(Math.abs(surgeHome.targetY - 130)).toBeLessThanOrEqual(45);

    const surgeAway = computeFutsalAttackTarget({
      side: 'away',
      slotIdx: 1,
      activeRole: 1,
      anchorAtkX: 520 - 240,
      baseTargetX: 520 - 200,
      baseTargetY: 260 - 130,
      anchorY: 260 - 130,
      tactic: 'Balanced',
      defTactic: 'Counter',
      isPivotShape: true,
      ball: { ...rot180({ x: 270, y: 36 }), ownerSlot: 2, mode: 'carry' },
      pos: rot180(ownHome[1]!),
      ownPositions: ownHome.map(rot180),
      oppPositions: oppLowBlock.map(rot180),
      offBallIntent: 'rupture',
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 2,
      attackAdvance: 0.78,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 260 - 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 1,
      rotationPhase: 0,
      stepPhase: 0.5,
      wantScheduledAttackHere: false,
      cierreSurgeSlot: 1,
      cierreSurgeSecs: 2.0,
      cierreSurgeLane: 'middle',
    });
    expect(surgeAway.targetX).toBeCloseTo(520 - surgeHome.targetX, 5);
    expect(surgeAway.targetY).toBeCloseTo(260 - surgeHome.targetY, 5);
  });

  it('dynamically reassigns attacking & defensive court zones by spatial proximity with 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    // Suppose slots rotated wildly: slot 2 drifted deep center, slot 4 dropped behind ball,
    // slot 1 pushed onto top touchline, and slot 3 holds the bottom wing
    const rotatedAtk = [
      { x: 64, y: 130 },
      { x: 295, y: 32 },  // slot 1 in top flank
      { x: 380, y: 125 }, // slot 2 in deep pivot zone
      { x: 295, y: 228 }, // slot 3 in bottom flank
      { x: 205, y: 155 }, // slot 4 in safety cover behind ball
    ];
    const dynAtkHome = assignDynamicAttackZones({
      side: 'home',
      ownPositions: rotatedAtk,
      ball: { x: 270, y: 40, ownerSlot: 1 },
      isPivotShape: true,
    });
    expect(dynAtkHome[1]).toBe(2); // top flank
    expect(dynAtkHome[2]).toBe(4); // deep pivot
    expect(dynAtkHome[3]).toBe(3); // bottom flank
    expect(dynAtkHome[4]).toBe(1); // safety cover

    const dynAtkAway = assignDynamicAttackZones({
      side: 'away',
      ownPositions: rotatedAtk.map(rot180),
      ball: { ...rot180({ x: 270, y: 40 }), ownerSlot: 1 },
      isPivotShape: true,
    });
    expect(dynAtkAway).toEqual(dynAtkHome);

    // On defensive transition, players claim the nearest defensive zone rather than scrambling across pitch
    const rotatedDef = [
      { x: 48, y: 130 },
      { x: 145, y: 188 }, // slot 1 near bottom-front
      { x: 84, y: 80 },   // slot 2 near top-back
      { x: 145, y: 70 },  // slot 3 near top-front
      { x: 84, y: 176 },  // slot 4 near bottom-back
    ];
    const dynDefHome = assignDynamicDefenseZones({
      side: 'home',
      ownPositions: rotatedDef,
      ball: { x: 240, y: 130 },
      tactic: 'Counter',
    });
    expect(dynDefHome[2]).toBe(1);
    expect(dynDefHome[4]).toBe(2);
    expect(dynDefHome[3]).toBe(3);
    expect(dynDefHome[1]).toBe(4);

    const dynDefAway = assignDynamicDefenseZones({
      side: 'away',
      ownPositions: rotatedDef.map(rot180),
      ball: rot180({ x: 240, y: 130 }),
      tactic: 'Counter',
    });
    expect(dynDefAway).toEqual(dynDefHome);
  });

  it('prevents 3 attackers from lining up on the same touchline corridor and staggers a diagonal triangle', () => {
    // Ball sits on bottom touchline (y=220) and a wide teammate already claimed the forward bottom touchline (380, 228).
    // The 3rd off-ball attacker ('safety') must stagger inside/diagonally rather than forming a 3-player bottom line!
    const ballOnBotWing = { x: 250, y: 220 };
    const wideRunnerClaim = { x: 380, y: 228 };
    const runnerPos = { x: 195, y: 215 };
    const oppDefs = [
      { x: 482, y: 130 },
      { x: 310, y: 120 },
      { x: 245, y: 95 },
      { x: 360, y: 165 },
      { x: 280, y: 180 },
    ];

    const pocket = findBestOffBallPocket({
      runnerPos,
      anchorTarget: { x: 185, y: 225 },
      ballPos: ballOnBotWing,
      oppPositions: oppDefs,
      claimedTargets: [wideRunnerClaim],
      intent: 'safety',
      minClearance: 18,
    });
    expect(pocket.y).toBeLessThan(190);

    // Same-line penalty explicitly rejects a third touchline target vs an interior diagonal triangle pocket
    const flatLineScore = scoreOffBallSpace({
      cand: { x: 180, y: 228 },
      runnerPos,
      anchorTarget: { x: 185, y: 225 },
      ballPos: ballOnBotWing,
      oppPositions: oppDefs,
      claimedTargets: [wideRunnerClaim],
      intent: 'safety',
    });
    const diagTriangleScore = scoreOffBallSpace({
      cand: { x: 190, y: 138 },
      runnerPos,
      anchorTarget: { x: 185, y: 225 },
      ballPos: ballOnBotWing,
      oppPositions: oppDefs,
      claimedTargets: [wideRunnerClaim],
      intent: 'safety',
    });
    expect(diagTriangleScore).toBeGreaterThan(flatLineScore);
  });

  it('implements distinct movement, build-up, V-cuts, and defensive shapes across all 4 formations with 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    expect(normalizeFutsalFormation('1-2-2')).toBe('1-2-2');
    expect(normalizeFutsalFormation('1-1-2-1')).toBe('1-1-2-1');
    expect(normalizeFutsalFormation('1-2-1-1')).toBe('1-2-1-1');
    expect(normalizeFutsalFormation('1-1-1-2')).toBe('1-1-1-2');
    expect(normalizeFutsalFormation('4-4-2', true)).toBe('1-1-2-1');
    expect(normalizeFutsalFormation('4-4-2', false)).toBe('1-2-2');

    const oppDefs = [
      { x: 482, y: 130 },
      { x: 315, y: 95 },
      { x: 315, y: 165 },
      { x: 380, y: 80 },
      { x: 380, y: 180 },
    ];

    // 1. 1-2-1-1 Pyramid GK Build-up splits twin base defenders wide on opposite flanks
    const pyramidOwn = [
      { x: 52, y: 130 },
      { x: 132, y: 60 },
      { x: 132, y: 200 },
      { x: 220, y: 130 },
      { x: 280, y: 130 },
    ];
    const pyrD1 = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 1,
      activeRole: 1,
      anchorAtkX: 236,
      baseTargetX: 140,
      baseTargetY: 74,
      anchorY: 74,
      tactic: 'Balanced',
      isPivotShape: true,
      formation: '1-2-1-1',
      ball: { x: 52, y: 130, ownerSlot: 0, mode: 'carry' },
      pos: pyramidOwn[1]!,
      ownPositions: pyramidOwn,
      oppPositions: oppDefs,
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 1,
      attackAdvance: 0.18,
      buildUpSecs: 1.0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 1,
      rotationPhase: 0,
      stepPhase: 0.8,
      wantScheduledAttackHere: false,
    });
    const pyrD2 = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 2,
      activeRole: 2,
      anchorAtkX: 236,
      baseTargetX: 140,
      baseTargetY: 186,
      anchorY: 186,
      tactic: 'Balanced',
      isPivotShape: true,
      formation: '1-2-1-1',
      ball: { x: 52, y: 130, ownerSlot: 0, mode: 'carry' },
      pos: pyramidOwn[2]!,
      ownPositions: pyramidOwn,
      oppPositions: oppDefs,
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 2,
      attackAdvance: 0.18,
      buildUpSecs: 1.0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 1,
      rotationPhase: 0,
      stepPhase: 0.8,
      wantScheduledAttackHere: false,
    });
    expect(pyrD1.targetY).toBeLessThan(85);
    expect(pyrD2.targetY).toBeGreaterThan(175);

    const pyrD1Away = computeFutsalAttackTarget({
      side: 'away',
      slotIdx: 1,
      activeRole: 1,
      anchorAtkX: 520 - 236,
      baseTargetX: 520 - 140,
      baseTargetY: 260 - 74,
      anchorY: 260 - 74,
      tactic: 'Balanced',
      isPivotShape: true,
      formation: '1-2-1-1',
      ball: { ...rot180({ x: 52, y: 130 }), ownerSlot: 0, mode: 'carry' },
      pos: rot180(pyramidOwn[1]!),
      ownPositions: pyramidOwn.map(rot180),
      oppPositions: oppDefs.map(rot180),
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 1,
      attackAdvance: 0.18,
      buildUpSecs: 1.0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 260 - 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 1,
      rotationPhase: 0,
      stepPhase: 0.8,
      wantScheduledAttackHere: false,
    });
    expect(pyrD1Away.targetX).toBeCloseTo(520 - pyrD1.targetX, 5);
    expect(pyrD1Away.targetY).toBeCloseTo(260 - pyrD1.targetY, 5);

    // 2. 1-1-1-2 Double-Pívot: opposing V-cuts separate the two high strikers in X
    const dblOwn = [
      { x: 58, y: 130 },
      { x: 185, y: 165 },
      { x: 255, y: 80 },
      { x: 350, y: 60 },
      { x: 355, y: 200 },
    ];
    const pivotA = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 3,
      activeRole: 3,
      anchorAtkX: 406,
      baseTargetX: 346,
      baseTargetY: 58,
      anchorY: 58,
      tactic: 'Balanced',
      isPivotShape: false,
      formation: '1-1-1-2',
      ball: { x: 255, y: 80, ownerSlot: 2, mode: 'carry' },
      pos: dblOwn[3]!,
      ownPositions: dblOwn,
      oppPositions: oppDefs,
      offBallIntent: 'width',
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 1,
      attackAdvance: 0.65,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 1,
      rotationPhase: 0,
      stepPhase: 1.0, // sin(1.15) > 0 => role 3 breaks deep while role 4 checks short
      wantScheduledAttackHere: false,
    });
    const pivotB = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 4,
      activeRole: 4,
      anchorAtkX: 406,
      baseTargetX: 346,
      baseTargetY: 202,
      anchorY: 202,
      tactic: 'Balanced',
      isPivotShape: false,
      formation: '1-1-1-2',
      ball: { x: 255, y: 80, ownerSlot: 2, mode: 'carry' },
      pos: dblOwn[4]!,
      ownPositions: dblOwn,
      oppPositions: oppDefs,
      offBallIntent: 'rupture',
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 2,
      attackAdvance: 0.65,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 1,
      rotationPhase: 0,
      stepPhase: 1.0,
      wantScheduledAttackHere: false,
    });
    expect(pivotA.targetX).toBeGreaterThan(pivotB.targetX + 25);

    // 3. Formation-specific dynamic attack & defense zones + 180-deg symmetry
    const atkZonesPyr = assignDynamicAttackZones({
      side: 'home',
      ownPositions: pyramidOwn,
      ball: { x: 230, y: 80, ownerSlot: 1 },
      isPivotShape: true,
      formation: '1-2-1-1',
    });
    const atkZonesPyrAway = assignDynamicAttackZones({
      side: 'away',
      ownPositions: pyramidOwn.map(rot180),
      ball: { ...rot180({ x: 230, y: 80 }), ownerSlot: 1 },
      isPivotShape: true,
      formation: '1-2-1-1',
    });
    expect(atkZonesPyrAway).toEqual(atkZonesPyr);

    // Defense: 1-2-1-1 Y-funnel keeps sweeper central (role 2) while 1-2-2 places role 3/4 wide ahead
    const defHome = [
      { x: 40, y: 130 },
      { x: 100, y: 90 },
      { x: 130, y: 170 },
      { x: 190, y: 65 },
      { x: 190, y: 195 },
    ];
    const defPyrY = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 2,
      activeRole: 2,
      tactic: 'Balanced',
      formation: '1-2-1-1',
      ball: { x: 290, y: 130, ownerSlot: 2 },
      atkPositions: oppDefs,
      closestDefIdx: 3,
      coverDefIdx: 2,
      centralAtkTarget: null,
      ballInMiddleCorridor: true,
    });
    const defBoxRole2 = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 2,
      activeRole: 2,
      tactic: 'Balanced',
      formation: '1-2-2',
      ball: { x: 290, y: 130, ownerSlot: 2 },
      atkPositions: oppDefs,
      closestDefIdx: 3,
      coverDefIdx: 1,
      centralAtkTarget: null,
      ballInMiddleCorridor: true,
    });
    expect(Math.abs(defPyrY.targetY - 130)).toBeLessThan(20);
    expect(defBoxRole2.targetY).toBeGreaterThan(160);

    const defPyrYAway = computeFutsalDefenseTarget({
      side: 'away',
      slotIdx: 2,
      activeRole: 2,
      tactic: 'Balanced',
      formation: '1-2-1-1',
      ball: { ...rot180({ x: 290, y: 130 }), ownerSlot: 2 },
      atkPositions: oppDefs.map(rot180),
      closestDefIdx: 3,
      coverDefIdx: 2,
      centralAtkTarget: null,
      ballInMiddleCorridor: true,
    });
    expect(defPyrYAway.targetX).toBeCloseTo(520 - defPyrY.targetX, 5);
    expect(defPyrYAway.targetY).toBeCloseTo(260 - defPyrY.targetY, 5);
    expect(defHome.length).toBe(5);
  });

  it('finds leading passes into space ahead of screened runners with 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const negVel = (v: { vx: number; vy: number }) => ({
      vx: -v.vx,
      vy: -v.vy,
    });

    // Direct lane to receiver (250, 42) is blocked by defender at (215, 62),
    // while forward touchline space around (298..310, 32) is wide open!
    const passerPos = { x: 175, y: 85 };
    const receiverPos = { x: 250, y: 42 };
    const receiverVel = { vx: 2.2, vy: -0.2 };
    const receiverTarget = { x: 325, y: 32 };
    const oppPositions = [
      { x: 482, y: 130 },
      { x: 215, y: 62 }, // blocks direct passer -> receiverPos line
      { x: 245, y: 150 },
      { x: 380, y: 110 },
      { x: 365, y: 195 },
    ];

    const leadHome = findLeadingPassIntoSpace({
      side: 'home',
      passerPos,
      receiverPos,
      receiverVel,
      receiverTarget,
      oppPositions,
      clearanceRadius: 16,
      feetOpen: false,
    });
    expect(leadHome.isSpacePass).toBe(true);
    expect(leadHome.x).toBeGreaterThan(receiverPos.x + 20);
    expect(leadHome.y).toBeLessThan(80);

    const leadAway = findLeadingPassIntoSpace({
      side: 'away',
      passerPos: rot180(passerPos),
      receiverPos: rot180(receiverPos),
      receiverVel: negVel(receiverVel),
      receiverTarget: rot180(receiverTarget),
      oppPositions: oppPositions.map(rot180),
      clearanceRadius: 16,
      feetOpen: false,
    });
    expect(leadAway.isSpacePass).toBe(true);
    expect(leadAway.x).toBeCloseTo(520 - leadHome.x, 5);
    expect(leadAway.y).toBeCloseTo(260 - leadHome.y, 5);

    // When defenders sit ahead of every forward pocket, do not force a space pass
    const crowdedOpps = [
      { x: 482, y: 130 },
      { x: 270, y: 42 },
      { x: 295, y: 36 },
      { x: 310, y: 65 },
      { x: 280, y: 95 },
    ];
    const blockedLead = findLeadingPassIntoSpace({
      side: 'home',
      passerPos,
      receiverPos,
      receiverVel,
      receiverTarget,
      oppPositions: crowdedOpps,
      clearanceRadius: 16,
      feetOpen: false,
    });
    expect(blockedLead.isSpacePass).toBe(false);

    // Never lead into space toward own goal when receiver is retreating or dropping behind the ball
    const retreatingLead = findLeadingPassIntoSpace({
      side: 'home',
      passerPos: { x: 260, y: 130 },
      receiverPos: { x: 220, y: 80 },
      receiverVel: { vx: -2.0, vy: 0 },
      receiverTarget: { x: 170, y: 80 },
      oppPositions,
      clearanceRadius: 16,
      feetOpen: true,
    });
    expect(retreatingLead.isSpacePass).toBe(false);

    // Parallel pass along the lower border & deep corner-pocket pass with 180-deg symmetry
    const cornerPasser = { x: 320, y: 145 };
    const cornerRecv = { x: 375, y: 214 };
    const cornerOpps = [
      { x: 482, y: 130 },
      { x: 350, y: 186 }, // blocks direct feet pass (320,145)->(375,214) while leaving corner lane open
      { x: 365, y: 120 },
      { x: 390, y: 155 },
      { x: 320, y: 95 },
    ];
    const cornerLeadHome = findLeadingPassIntoSpace({
      side: 'home',
      passerPos: cornerPasser,
      receiverPos: cornerRecv,
      receiverVel: { vx: 2.0, vy: 0.6 },
      receiverTarget: { x: 440, y: 232 },
      oppPositions: cornerOpps,
      clearanceRadius: 16,
      feetOpen: false,
    });
    expect(cornerLeadHome.isSpacePass).toBe(true);
    expect(cornerLeadHome.x).toBeGreaterThanOrEqual(416);
    expect(cornerLeadHome.y).toBeGreaterThanOrEqual(212);

    const cornerLeadAway = findLeadingPassIntoSpace({
      side: 'away',
      passerPos: rot180(cornerPasser),
      receiverPos: rot180(cornerRecv),
      receiverVel: negVel({ vx: 2.0, vy: 0.6 }),
      receiverTarget: rot180({ x: 440, y: 232 }),
      oppPositions: cornerOpps.map(rot180),
      clearanceRadius: 16,
      feetOpen: false,
    });
    expect(cornerLeadAway.isSpacePass).toBe(true);
    expect(cornerLeadAway.x).toBeCloseTo(520 - cornerLeadHome.x, 5);
    expect(cornerLeadAway.y).toBeCloseTo(260 - cornerLeadHome.y, 5);
  });

  it('prevents close-proximity dribble target oscillation when a pressing defender crosses carrier Y', () => {
    const carrierPos = { x: 230, y: 130 };
    const teammates = [
      { x: 170, y: 80 },
      { x: 290, y: 46 },
      { x: 315, y: 196 },
    ];
    const oppPositions = [
      { x: 482, y: 130 },
      { x: 252, y: 130.5 }, // pressing defender 22px away, nearly level in Y
      { x: 300, y: 90 },
      { x: 330, y: 175 },
      { x: 375, y: 130 },
    ];
    const fallback = { x: 256, y: 130 };

    const first = computeCarrierLaneOpeningDribble(
      carrierPos,
      oppPositions[1]!,
      teammates,
      oppPositions,
      fallback,
      null
    );
    expect(first.active).toBe(true);

    // Marker jitters by 1px across carrierPos.y (from 130.5 to 129.5); prevTarget continuity must prevent a wild 80px Y flip
    const jitteredMarker = { x: 252, y: 129.5 };
    const second = computeCarrierLaneOpeningDribble(
      carrierPos,
      jitteredMarker,
      teammates,
      [oppPositions[0]!, jitteredMarker, ...oppPositions.slice(2)],
      fallback,
      { x: first.x, y: first.y }
    );
    expect(second.active).toBe(true);
    expect(Math.hypot(second.x - first.x, second.y - first.y)).toBeLessThan(15);
  });

  it('recognizes breakaways when far-side defenders are outside the goal cone and refuses passes to worse-positioned teammates', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    // Carrier at (300, 72) has beaten nearby defenders; 2 defenders remain ahead in X at (340, 205) and (360, 222)
    // on the far opposite touchline, completely outside the carrier -> (484, 130) goal cone!
    const carrierPos = { x: 300, y: 72 };
    const oppPositions = [
      { x: 482, y: 130 }, // GK
      { x: 255, y: 80 },  // beaten behind carrier
      { x: 270, y: 140 }, // beaten behind carrier
      { x: 340, y: 205 }, // far opposite wing
      { x: 360, y: 222 }, // far opposite corner
    ];

    const homeBreak = isCarrierThroughOnGoal({
      side: 'home',
      carrierPos,
      oppPositions,
    });
    expect(homeBreak.isThrough).toBe(true);
    expect(homeBreak.hasClearShotLane).toBe(true);
    expect(homeBreak.hasTightGoalSideMarker).toBe(false);

    // 180-degree away symmetry
    const awayBreak = isCarrierThroughOnGoal({
      side: 'away',
      carrierPos: rot180(carrierPos),
      oppPositions: oppPositions.map(rot180),
    });
    expect(awayBreak.isThrough).toBe(true);
    expect(awayBreak.hasClearShotLane).toBe(true);

    // Teammate behind or marked on the far flank is NOT better positioned than the breakaway carrier
    expect(
      isTeammateBetterPositionedForGoal({
        side: 'home',
        carrierPos,
        teammatePos: { x: 265, y: 110 },
        oppPositions,
      })
    ).toBe(false);
    expect(
      isTeammateBetterPositionedForGoal({
        side: 'home',
        carrierPos,
        teammatePos: { x: 345, y: 208 }, // marked by opp at (340, 205)
        oppPositions,
      })
    ).toBe(false);

    // Unmarked central teammate deeper inside the box (370, 124) IS better positioned for a 2-on-0 tap-in
    expect(
      isTeammateBetterPositionedForGoal({
        side: 'home',
        carrierPos,
        teammatePos: { x: 370, y: 124 },
        oppPositions,
      })
    ).toBe(true);
  });

  it('scores passes by spatial utility, active runs, carry-to-fix, Pivot de cara layoffs, player attributes, and 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const negVel = (v: { vx: number; vy: number }) => ({
      vx: -v.vx,
      vy: -v.vy,
    });

    // 1. Pass lane safety margin returns perpendicular distance to projected defender
    const tightMargin = computePassLaneMargin(200, 100, 320, 100, [
      { x: 260, y: 118 },
    ]);
    const wideMargin = computePassLaneMargin(200, 100, 320, 100, [
      { x: 260, y: 158 },
    ]);
    expect(tightMargin).toBeCloseTo(18, 4);
    expect(wideMargin).toBeCloseTo(58, 4);

    // 2. Spatial utility beats role randomness regardless of roll (0..99) + 180-deg symmetry
    const ownPositions = [
      { x: 56, y: 130 },
      { x: 145, y: 130 }, // slot 1 Fixo safety option behind ball
      { x: 225, y: 60 },  // slot 2 carrier (pressed near sideline)
      { x: 210, y: 210 }, // slot 3 marked opposite wing
      { x: 350, y: 128 }, // slot 4 unmarked Pívot in front of goal!
    ];
    const oppPositions = [
      { x: 482, y: 130 },
      { x: 248, y: 74 },  // presser near carrier so carry-to-fix is disabled
      { x: 215, y: 188 }, // tight near slot 3
      { x: 290, y: 195 },
      { x: 270, y: 62 },  // mid-line bypassed by pass to slot 4
    ];
    for (const r of [5, 22, 44, 73, 98]) {
      const dec = chooseUtilityPassOrCarry({
        side: 'home',
        carrierPos: ownPositions[2]!,
        openCandidates: [1, 3, 4],
        ownPositions,
        oppPositions,
        atkTactic: 'Balanced',
        roll: r,
      });
      expect(dec.action).toBe('pass');
      expect(dec.targetSlot).toBe(4);
    }

    const decHome = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: ownPositions[2]!,
      openCandidates: [1, 3, 4],
      ownPositions,
      oppPositions,
      atkTactic: 'Balanced',
      roll: 12,
    });
    const decAway = chooseUtilityPassOrCarry({
      side: 'away',
      carrierPos: rot180(ownPositions[2]!),
      openCandidates: [1, 3, 4],
      ownPositions: ownPositions.map(rot180),
      oppPositions: oppPositions.map(rot180),
      atkTactic: 'Balanced',
      roll: 12,
    });
    expect(decAway.action).toBe(decHome.action);
    expect(decAway.targetSlot).toBe(decHome.targetSlot);
    expect(decAway.bestPassScore).toBeCloseTo(decHome.bestPassScore, 5);

    // 3. Active runs (cierreSurgeSlot / isSpacePass) raise utility above static flat pass
    const baseStaticScore = scorePassCandidate({
      side: 'home',
      passerPos: { x: 210, y: 90 },
      receiverSlot: 1,
      receiverPos: { x: 250, y: 170 },
      oppPositions,
      atkTactic: 'Balanced',
    });
    const surgeSpaceScore = scorePassCandidate({
      side: 'home',
      passerPos: { x: 210, y: 90 },
      receiverSlot: 1,
      receiverPos: { x: 250, y: 170 },
      isSpacePass: true,
      cierreSurgeSlot: 1,
      cierreSurgeSecs: 1.5,
      oppPositions,
      atkTactic: 'Balanced',
    });
    expect(surgeSpaceScore).toBeGreaterThan(baseStaticScore + 75);

    // 4. Conducción para fijar: carry forward when open court is ahead and only backward pass exists
    const fixOwn = [
      { x: 56, y: 130 },
      { x: 130, y: 145 }, // backward safety teammate
      { x: 215, y: 130 }, // carrier with clean lane ahead
      { x: 185, y: 65 },
      { x: 190, y: 195 },
    ];
    const openAheadOpp = [
      { x: 482, y: 130 },
      { x: 320, y: 128 }, // >100px ahead
      { x: 300, y: 65 },
      { x: 310, y: 195 },
      { x: 365, y: 130 },
    ];
    const carryDecision = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: fixOwn[2]!,
      openCandidates: [1],
      ownPositions: fixOwn,
      oppPositions: openAheadOpp,
      atkTactic: 'Balanced',
      carrySecs: 0.2,
    });
    expect(carryDecision.action).toBe('carry');

    // Once a defender steps up within <=35px ahead, carrier passes instead of running into the tackle
    const closingOpp = [
      { x: 482, y: 130 },
      { x: 247, y: 130 }, // 32px ahead!
      { x: 300, y: 65 },
      { x: 310, y: 195 },
      { x: 365, y: 130 },
    ];
    const fixPassDecision = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: fixOwn[2]!,
      openCandidates: [1],
      ownPositions: fixOwn,
      oppPositions: closingOpp,
      atkTactic: 'Balanced',
      carrySecs: 0.2,
    });
    expect(fixPassDecision.action).toBe('pass');
    expect(fixPassDecision.targetSlot).toBe(1);

    // 5. Pivot de cara layoff prefers arriving teammate with clean shooting lane & forward momentum
    const pivOwn = [
      { x: 56, y: 130 },
      { x: 250, y: 185 }, // slot 1: marked near flank
      { x: 320, y: 105 }, // slot 2: arriving de cara with clear shot lane
      { x: 265, y: 50 },
      { x: 372, y: 130 }, // slot 4: Pivot holding ball with back to goal
    ];
    const pivVel = [
      { vx: 0, vy: 0 },
      { vx: -0.4, vy: 0 },
      { vx: 2.2, vy: 0.2 },
      { vx: 0.2, vy: 0 },
      { vx: 0, vy: 0 },
    ];
    const pivOpp = [
      { x: 482, y: 130 },
      { x: 386, y: 130 }, // tight behind Pivot
      { x: 268, y: 182 }, // marking slot 1 tightly
      { x: 335, y: 190 },
      { x: 365, y: 60 },
    ];
    const pivLayoff = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: pivOwn[4]!,
      openCandidates: [1, 2],
      ownPositions: pivOwn,
      ownVelocities: pivVel,
      oppPositions: pivOpp,
      atkTactic: 'Balanced',
      isPivotLayoff: true,
    });
    expect(pivLayoff.action).toBe('pass');
    expect(pivLayoff.targetSlot).toBe(2);

    const pivLayoffAway = chooseUtilityPassOrCarry({
      side: 'away',
      carrierPos: rot180(pivOwn[4]!),
      openCandidates: [1, 2],
      ownPositions: pivOwn.map(rot180),
      ownVelocities: pivVel.map(negVel),
      oppPositions: pivOpp.map(rot180),
      atkTactic: 'Balanced',
      isPivotLayoff: true,
    });
    expect(pivLayoffAway.targetSlot).toBe(2);
    expect(pivLayoffAway.bestPassScore).toBeCloseTo(pivLayoff.bestPassScore, 5);

    // 6. Attribute sensitivity: higher passing boosts space pass utility; higher pace/shooting boosts carry utility
    const lowPassScore = scorePassCandidate({
      side: 'home',
      passerPos: { x: 180, y: 100 },
      receiverSlot: 4,
      receiverPos: { x: 320, y: 110 },
      isSpacePass: true,
      oppPositions,
      atkTactic: 'Balanced',
      carrierPassing: 30,
    });
    const highPassScore = scorePassCandidate({
      side: 'home',
      passerPos: { x: 180, y: 100 },
      receiverSlot: 4,
      receiverPos: { x: 320, y: 110 },
      isSpacePass: true,
      oppPositions,
      atkTactic: 'Balanced',
      carrierPassing: 85,
    });
    expect(highPassScore).toBeGreaterThan(lowPassScore);

    const lowAttrCarry = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: fixOwn[2]!,
      openCandidates: [1],
      ownPositions: fixOwn,
      oppPositions: openAheadOpp,
      atkTactic: 'Balanced',
      carrierPace: 35,
      carrierShooting: 35,
      carrySecs: 0.2,
    });
    const highAttrCarry = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: fixOwn[2]!,
      openCandidates: [1],
      ownPositions: fixOwn,
      oppPositions: openAheadOpp,
      atkTactic: 'Balanced',
      carrierPace: 85,
      carrierShooting: 85,
      carrySecs: 0.2,
    });
    expect(highAttrCarry.carryUtility).toBeGreaterThan(lowAttrCarry.carryUtility);
  });

  it('executes dynamic man-marking switches, step-up pressing, space-pass & back-door anticipation, and turnover repliegue with 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const negVel = (v: { vx: number; vy: number }) => ({
      vx: -v.vx,
      vy: -v.vy,
    });

    // 1. Dynamic cambios de marca: defenders switch onto crossing cutters nearest their zone + 180-deg symmetry
    const defPos = [
      { x: 36, y: 130 },
      { x: 110, y: 130 }, // deep Fixo
      { x: 165, y: 55 },  // top defender
      { x: 165, y: 205 }, // bottom defender
      { x: 225, y: 130 }, // high defender
    ];
    const crossingAtk = [
      { x: 484, y: 130 },
      { x: 265, y: 130 }, // slot 1 high central
      { x: 205, y: 205 }, // slot 2 crossed to bottom flank!
      { x: 205, y: 55 },  // slot 3 crossed to top flank!
      { x: 148, y: 130 }, // slot 4 Pivot deep central
    ];
    const atkVel = [
      { vx: 0, vy: 0 },
      { vx: -0.5, vy: 0 },
      { vx: -1.5, vy: 0.4 },
      { vx: -1.5, vy: -0.4 },
      { vx: -0.2, vy: 0 },
    ];
    const ball = { x: 265, y: 130, ownerSlot: 1 };

    const homeMarks = assignDynamicManMarks({
      side: 'home',
      defPositions: defPos,
      atkPositions: crossingAtk,
      atkVelocities: atkVel,
      ball,
    });
    // Top defender (slot 2) takes top cutter (atk 3); bottom defender (slot 3) takes bottom cutter (atk 2)
    expect(homeMarks[2]).toBe(3);
    expect(homeMarks[3]).toBe(2);
    expect(homeMarks[1]).toBe(4);
    expect(homeMarks[4]).toBe(1);

    const awayMarks = assignDynamicManMarks({
      side: 'away',
      defPositions: defPos.map(rot180),
      atkPositions: crossingAtk.map(rot180),
      atkVelocities: atkVel.map(negVel),
      ball: { ...rot180(ball), ownerSlot: 1 },
    });
    expect(awayMarks).toEqual(homeMarks);

    // 2. Dynamic step-up press ("saltar a la presión"): advancing carrier at x=298 triggers presser step-up
    const advancingBall = { x: 298, y: 95, ownerSlot: 1 };
    const advancingAtk = [
      { x: 484, y: 130 },
      { x: 298, y: 95 },
      { x: 240, y: 215 },
      { x: 210, y: 50 },
      { x: 175, y: 130 },
    ];
    const advancingVel = [
      { vx: 0, vy: 0 },
      { vx: -2.4, vy: 0.3 }, // driving toward home goal (left)
      { vx: -0.5, vy: 0 },
      { vx: -0.5, vy: 0 },
      { vx: 0, vy: 0 },
    ];
    const staticPress = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 4,
      activeRole: 4,
      tactic: 'Balanced',
      ball: advancingBall,
      atkPositions: advancingAtk,
      closestDefIdx: 4,
      coverDefIdx: 2,
      centralAtkTarget: advancingAtk[4]!,
      ballInMiddleCorridor: false,
      attackAdvance: 0.2,
    });
    const dynamicStepUp = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 4,
      activeRole: 4,
      tactic: 'Balanced',
      ball: advancingBall,
      atkPositions: advancingAtk,
      atkVelocities: advancingVel,
      closestDefIdx: 4,
      coverDefIdx: 2,
      centralAtkTarget: advancingAtk[4]!,
      ballInMiddleCorridor: false,
      attackAdvance: 0.6,
    });
    expect(dynamicStepUp.targetX).toBeGreaterThan(staticPress.targetX + 20);
    expect(dynamicStepUp.speedMult).toBeGreaterThan(staticPress.speedMult);

    // 3. Leading space-pass anticipation: defender shifts immediately toward clearTarget
    const spaceClearTarget = { x: 190, y: 38 };
    const spaceCover = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 2,
      activeRole: 2,
      tactic: 'Balanced',
      ball: { x: 295, y: 130, ownerSlot: 1 },
      atkPositions: advancingAtk,
      closestDefIdx: 2,
      coverDefIdx: 1,
      centralAtkTarget: advancingAtk[4]!,
      ballInMiddleCorridor: true,
      clearTarget: spaceClearTarget,
      ballMode: 'pass',
    });
    expect(spaceCover.targetY).toBeLessThan(80);
    expect(spaceCover.targetX).toBeLessThan(205);

    // 4. Weak-side back-door runner anticipation ("segundo palo")
    const backDoorAtk = [
      { x: 484, y: 130 },
      { x: 230, y: 45 },  // carrier on top flank
      { x: 155, y: 210 }, // weak-side runner slashing deep toward bottom far post!
      { x: 260, y: 120 },
      { x: 210, y: 125 },
    ];
    const backDoorVel = [
      { vx: 0, vy: 0 },
      { vx: 0, vy: 0 },
      { vx: -2.6, vy: -0.4 }, // sprinting toward left goal
      { vx: 0, vy: 0 },
      { vx: 0, vy: 0 },
    ];
    const weakDefNoVel = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 3,
      activeRole: 3,
      tactic: 'Balanced',
      ball: { x: 230, y: 45, ownerSlot: 1 },
      atkPositions: backDoorAtk,
      closestDefIdx: 2,
      coverDefIdx: 1,
      centralAtkTarget: backDoorAtk[4]!,
      ballInMiddleCorridor: false,
    });
    const weakDefWithVel = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 3,
      activeRole: 3,
      tactic: 'Balanced',
      ball: { x: 230, y: 45, ownerSlot: 1 },
      atkPositions: backDoorAtk,
      atkVelocities: backDoorVel,
      closestDefIdx: 2,
      coverDefIdx: 1,
      centralAtkTarget: backDoorAtk[4]!,
      ballInMiddleCorridor: false,
    });
    expect(weakDefWithVel.targetX).toBeLessThan(weakDefNoVel.targetX);
    expect(weakDefWithVel.speedMult).toBeGreaterThanOrEqual(1.22);

    // 5. Turnover recovery sprint ("repliegue") + 180-deg symmetry
    const caughtOwnPos = { x: 320, y: 40 }; // caught ball-side ahead of ball at x=240
    const repliegueHome = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 3,
      activeRole: 3,
      tactic: 'Balanced',
      ball: { x: 240, y: 110, ownerSlot: 1 },
      atkPositions: advancingAtk,
      closestDefIdx: 4,
      coverDefIdx: 1,
      centralAtkTarget: advancingAtk[4]!,
      ballInMiddleCorridor: true,
      ownPos: caughtOwnPos,
      defTransitionSecs: 1.4,
    });
    expect(repliegueHome.speedMult).toBeGreaterThanOrEqual(1.34);
    expect(repliegueHome.targetX).toBeLessThanOrEqual(200);

    const repliegueAway = computeFutsalDefenseTarget({
      side: 'away',
      slotIdx: 3,
      activeRole: 3,
      tactic: 'Balanced',
      ball: { ...rot180({ x: 240, y: 110 }), ownerSlot: 1 },
      atkPositions: advancingAtk.map(rot180),
      closestDefIdx: 4,
      coverDefIdx: 1,
      centralAtkTarget: rot180(advancingAtk[4]!),
      ballInMiddleCorridor: true,
      ownPos: rot180(caughtOwnPos),
      defTransitionSecs: 1.4,
    });
    expect(repliegueAway.targetX).toBeCloseTo(520 - repliegueHome.targetX, 5);
    expect(repliegueAway.targetY).toBeCloseTo(260 - repliegueHome.targetY, 5);
    expect(repliegueAway.speedMult).toBeCloseTo(repliegueHome.speedMult, 5);
  });

  it('drives enemy-territory circulation and middle-corridor marker-dragging decoy cuts with 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    const ownPos = [
      { x: 56, y: 130 },
      { x: 255, y: 175 }, // slot 1 Fixo (bottom half)
      { x: 285, y: 40 },  // slot 2 top flank cutter
      { x: 305, y: 215 }, // slot 3 carrier
      { x: 385, y: 125 }, // slot 4 Pivot
    ];
    const oppPos = [
      { x: 482, y: 130 },
      { x: 325, y: 185 },
      { x: 330, y: 60 },
      { x: 360, y: 125 },
      { x: 395, y: 140 },
    ];

    // 1. pickEnemyHalfCirculationCut selects an off-ball wing/creator for a center_drag decoy cut
    const cutHome = pickEnemyHalfCirculationCut({
      side: 'home',
      ownerSlot: 3,
      ownPositions: ownPos,
      roleMap: [0, 1, 2, 3, 4],
      ballPos: { x: 305, y: 215 },
      isPivotShape: true,
      stepCounter: 4, // % 3 !== 0 -> 'center_drag'
    });
    expect(cutHome).not.toBeNull();
    expect(cutHome!.cutPattern).toBe('center_drag');
    expect(cutHome!.cutterSlot).not.toBe(3);
    expect(cutHome!.cutterSlot).not.toBe(4);

    // 2. Active 'center_drag' runner from top flank (y=40) slices through central corridor (y=112..148)
    const centerRunnerHome = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 2,
      activeRole: 2,
      anchorAtkX: 344,
      baseTargetX: 295,
      baseTargetY: 40,
      anchorY: 40,
      tactic: 'Balanced',
      isPivotShape: true,
      formation: '1-1-2-1',
      ball: { x: 305, y: 215, ownerSlot: 3, mode: 'carry' },
      pos: ownPos[2]!,
      ownPositions: ownPos,
      oppPositions: oppPos,
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 1,
      attackAdvance: 0.65,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 1.6,
      oneTwoPasserSlot: 2,
      cutPattern: 'center_drag',
      cutOriginY: 40,
      overlapBoostSecs: 1.0,
      lastPasserSlot: 2,
      rotationPhase: 1,
      stepPhase: 2.0,
      wantScheduledAttackHere: false,
    });
    expect(centerRunnerHome.targetX).toBeGreaterThanOrEqual(360);
    expect(centerRunnerHome.targetY).toBeGreaterThanOrEqual(110);
    expect(centerRunnerHome.targetY).toBeLessThanOrEqual(155);

    const centerRunnerAway = computeFutsalAttackTarget({
      side: 'away',
      slotIdx: 2,
      activeRole: 2,
      anchorAtkX: 520 - 344,
      baseTargetX: 520 - 295,
      baseTargetY: 260 - 40,
      anchorY: 260 - 40,
      tactic: 'Balanced',
      isPivotShape: true,
      formation: '1-1-2-1',
      ball: { ...rot180({ x: 305, y: 215 }), ownerSlot: 3, mode: 'carry' },
      pos: rot180(ownPos[2]!),
      ownPositions: ownPos.map(rot180),
      oppPositions: oppPos.map(rot180),
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 1,
      attackAdvance: 0.65,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 1.6,
      oneTwoPasserSlot: 2,
      cutPattern: 'center_drag',
      cutOriginY: 260 - 40,
      overlapBoostSecs: 1.0,
      lastPasserSlot: 2,
      rotationPhase: 1,
      stepPhase: 2.0,
      wantScheduledAttackHere: false,
    });
    expect(centerRunnerAway.targetX).toBeCloseTo(520 - centerRunnerHome.targetX, 5);
    expect(centerRunnerAway.targetY).toBeCloseTo(260 - centerRunnerHome.targetY, 5);
  });

  it('executes synchronized Playbook plays (Pivot drop + base space rupture, 3-man rotation, 4-0 box, double-pivot scissors) with 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    const ownPos = [
      { x: 56, y: 130 },
      { x: 225, y: 165 }, // slot 1 Fixo (base)
      { x: 270, y: 42 },  // slot 2 carrier on top wing
      { x: 275, y: 220 }, // slot 3 weak wing
      { x: 385, y: 125 }, // slot 4 Pivot high
    ];
    const oppPos = [
      { x: 482, y: 130 },
      { x: 295, y: 60 },
      { x: 300, y: 175 },
      { x: 345, y: 120 },
      { x: 395, y: 130 },
    ];
    const ballPos = { x: 270, y: 42 };

    // 1. 1-1-2-1 initiates 'pivot_drop_space_rupture' (Pivot = decoySlot 4, Fixo = ruptureSlot 1)
    const playHome = initiateFutsalPlay({
      side: 'home',
      formation: '1-1-2-1',
      isPivotShape: true,
      ownerSlot: 2,
      ownPositions: ownPos,
      roleMap: [0, 1, 2, 3, 4],
      ballPos,
      stepCounter: 4, // even -> pivot_drop_space_rupture
    });
    expect(playHome).not.toBeNull();
    expect(playHome!.type).toBe('pivot_drop_space_rupture');
    expect(playHome!.decoySlot).toBe(4);
    expect(playHome!.ruptureSlot).toBe(1);

    // Phase 0: Pivot drops low toward ball (x < 340, pulling central defender) while carrier sees +58 pass bonus to Pivot
    const pivotDropHome = computePlayRoleTarget({
      play: playHome!,
      slotIdx: 4,
      ballPos,
    });
    expect(pivotDropHome).not.toBeNull();
    expect(pivotDropHome!.targetX).toBeLessThan(ownPos[4]!.x - 35);

    // Phase 1: Base player (ruptureSlot 1) explodes deep into vacated central space behind Pivot's marker!
    const phase1Play = { ...playHome!, phase: 1 as const, elapsedSecs: 1.1 };
    const baseRuptureHome = computePlayRoleTarget({
      play: phase1Play,
      slotIdx: 1,
      ballPos,
    });
    expect(baseRuptureHome).not.toBeNull();
    expect(baseRuptureHome!.targetX).toBeGreaterThanOrEqual(365);
    expect(Math.abs(baseRuptureHome!.targetY - 130)).toBeLessThanOrEqual(30);
    expect(baseRuptureHome!.speedMult).toBeGreaterThanOrEqual(1.3);

    // Pass decision engine actively prioritizes the play's Phase 1 rupture runner
    const phase1Positions = [
      ownPos[0]!,
      { x: 365, y: 145 }, // slot 1 bursting into vacated central pocket
      ownPos[2]!,
      { x: 220, y: 215 }, // slot 3 safety support
      { x: 296, y: 78 },  // slot 4 Pivot peeled wide after drop
    ];
    const phase1OppPos = [
      oppPos[0]!,
      { x: 292, y: 34 }, // outside presser on carrier shoulder (keeps central diagonal lane clear)
      oppPos[2]!,
      { x: 342, y: 65 }, // central defender dragged wide toward decoy Pivot
      oppPos[4]!,
    ];
    const passDecision = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: ownPos[2]!,
      openCandidates: [1, 3, 4],
      ownPositions: phase1Positions,
      oppPositions: phase1OppPos,
      atkTactic: 'Balanced',
      activePlay: phase1Play,
    });
    expect(passDecision.action).toBe('pass');
    expect(passDecision.targetSlot).toBe(1);

    // 2. Exact 180-degree Away symmetry for initiation & Phase 1 rupture target
    const playAway = initiateFutsalPlay({
      side: 'away',
      formation: '1-1-2-1',
      isPivotShape: true,
      ownerSlot: 2,
      ownPositions: ownPos.map(rot180),
      roleMap: [0, 1, 2, 3, 4],
      ballPos: rot180(ballPos),
      stepCounter: 4,
    });
    expect(playAway).not.toBeNull();
    expect(playAway!.type).toBe(playHome!.type);
    expect(playAway!.decoySlot).toBe(playHome!.decoySlot);
    expect(playAway!.ruptureSlot).toBe(playHome!.ruptureSlot);

    const baseRuptureAway = computePlayRoleTarget({
      play: { ...playAway!, phase: 1 as const, elapsedSecs: 1.1 },
      slotIdx: 1,
      ballPos: rot180(ballPos),
    });
    expect(baseRuptureAway!.targetX).toBeCloseTo(520 - baseRuptureHome!.targetX, 5);
    expect(baseRuptureAway!.targetY).toBeCloseTo(260 - baseRuptureHome!.targetY, 5);

    // 3. Formation-specific plays cover 1-2-2 and 1-1-1-2 cleanly
    const boxPlay = initiateFutsalPlay({
      side: 'home',
      formation: '1-2-2',
      isPivotShape: false,
      ownerSlot: 1,
      ownPositions: ownPos,
      roleMap: [0, 1, 2, 3, 4],
      ballPos: ownPos[1]!,
      stepCounter: 2,
    });
    expect(boxPlay?.type).toBe('box_4_0_blindside_cut');

    const dblPivotPlay = initiateFutsalPlay({
      side: 'home',
      formation: '1-1-1-2',
      isPivotShape: false,
      ownerSlot: 2,
      ownPositions: ownPos,
      roleMap: [0, 1, 2, 3, 4],
      ballPos,
      stepCounter: 2,
    });
    expect(dblPivotPlay?.type).toBe('double_pivot_scissors_layoff');
  });

  it('predicts moving-defender interceptions, scales pass flight speed by distance, and avoids risky contested passes with 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const negVel = (v: { vx: number; vy: number }) => ({
      vx: -v.vx,
      vy: -v.vy,
    });

    // 1. Short/quick passes fly faster in seconds than long normal passes
    const shortDur = computePassFlightDuration(
      { x: 180, y: 100 },
      { x: 255, y: 100 },
      1,
      'normal'
    );
    const longDur = computePassFlightDuration(
      { x: 120, y: 60 },
      { x: 330, y: 180 },
      1,
      'normal'
    );
    const quickLongDur = computePassFlightDuration(
      { x: 120, y: 60 },
      { x: 330, y: 180 },
      1,
      'quick'
    );
    expect(shortDur).toBeLessThan(longDur);
    expect(quickLongDur).toBeLessThan(longDur);

    // 2. Dynamic flight safety catches a defender stepping sideways into the lane mid-flight
    const passer = { x: 160, y: 130 };
    const receiver = { x: 310, y: 130 };
    const closingOpp = [
      { x: 482, y: 130 },
      { x: 235, y: 106 }, // 24px north of static lane
      { x: 380, y: 60 },
      { x: 380, y: 200 },
      { x: 340, y: 180 },
    ];
    const closingVel = [
      { vx: 0, vy: 0 },
      { vx: 0, vy: 3.2 }, // stepping directly down across the pass lane!
      { vx: 0, vy: 0 },
      { vx: 0, vy: 0 },
      { vx: 0, vy: 0 },
    ];
    const awayVel = [
      { vx: 0, vy: 0 },
      { vx: 0, vy: -3.2 }, // moving away from the lane
      { vx: 0, vy: 0 },
      { vx: 0, vy: 0 },
      { vx: 0, vy: 0 },
    ];

    const unsafeHome = evaluatePassFlightSafety({
      from: passer,
      to: receiver,
      oppPositions: closingOpp,
      oppVelocities: closingVel,
      flightDurationSecs: longDur,
    });
    expect(unsafeHome.safe).toBe(false);

    const safeHome = evaluatePassFlightSafety({
      from: passer,
      to: receiver,
      oppPositions: closingOpp,
      oppVelocities: awayVel,
      flightDurationSecs: longDur,
    });
    expect(safeHome.safe).toBe(true);

    // Exact 180-deg symmetry for Away
    const unsafeAway = evaluatePassFlightSafety({
      from: rot180(passer),
      to: rot180(receiver),
      oppPositions: closingOpp.map(rot180),
      oppVelocities: closingVel.map(negVel),
      flightDurationSecs: longDur,
    });
    expect(unsafeAway.safe).toBe(unsafeHome.safe);
    expect(unsafeAway.minDynamicMargin).toBeCloseTo(unsafeHome.minDynamicMargin, 5);

    // 3. Risk-aware decision engine refuses to force a narrow 16px-margin play pass when a safe outlet exists,
    //    and carries when the only open outlet sits in a low-score dangerous lane
    const carrierPos = { x: 220, y: 65 };
    const ownPos = [
      { x: 56, y: 130 },
      { x: 280, y: 120 }, // slot 1 rupture runner: tightly screened (~16px margin)
      carrierPos,
      { x: 185, y: 205 }, // slot 3 wide-open safe outlet
      { x: 315, y: 45 },
    ];
    const oppRisk = [
      { x: 482, y: 130 },
      { x: 258, y: 84 },  // presser near carrier so carry is disabled
      { x: 256, y: 82 },  // ~16px off carrier -> slot 1 lane!
      { x: 350, y: 180 },
      { x: 370, y: 100 },
    ];
    const forcedPlay = initiateFutsalPlay({
      side: 'home',
      formation: '1-1-2-1',
      isPivotShape: true,
      ownerSlot: 2,
      ownPositions: ownPos,
      roleMap: [0, 1, 2, 3, 4],
      ballPos: carrierPos,
      stepCounter: 4,
    })!;
    const safeDecision = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos,
      openCandidates: [1, 3],
      ownPositions: ownPos,
      oppPositions: oppRisk,
      atkTactic: 'Balanced',
      activePlay: { ...forcedPlay, phase: 1, elapsedSecs: 1.0 },
    });
    expect(safeDecision.action).toBe('pass');
    expect(safeDecision.targetSlot).toBe(3);

    // When only a risky tightly-contested backward/marginal option exists and carrier has room, carry instead
    const dangerOnlyOwn = [
      { x: 56, y: 130 },
      { x: 205, y: 162 }, // slot 1 behind carrier with tiny margin & defender tight
      { x: 220, y: 95 },
      { x: 180, y: 40 },
      { x: 360, y: 130 },
    ];
    const dangerOpp = [
      { x: 482, y: 130 },
      { x: 206, y: 132 }, // ~39px from carrier while sitting ~6px off pass lane to slot 1
      { x: 215, y: 175 }, // right on slot 1 at ~16px
      { x: 340, y: 85 },
      { x: 360, y: 150 },
    ];
    const carryOverRisk = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: dangerOnlyOwn[2]!,
      openCandidates: [1],
      ownPositions: dangerOnlyOwn,
      oppPositions: dangerOpp,
      atkTactic: 'Balanced',
      carrySecs: 0.4,
    });
    expect(carryOverRisk.action).toBe('carry');
  });

  it('makes aggressive space-drive, 1v1 take-on, and lane-opening dribble decisions with attribute sensitivity and 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    // 1. Attacking-third space drive & shot unlock beats safe backward pass
    const atkThirdOwn = [
      { x: 56, y: 130 },
      { x: 200, y: 120 }, // safe backward outlet
      { x: 305, y: 78 },  // carrier in right-upper channel with diagonal pocket inside
      { x: 280, y: 218 },
      { x: 398, y: 188 },
    ];
    const atkThirdOpp = [
      { x: 482, y: 130 },
      { x: 258, y: 76 }, // beaten behind carrier, leaving interior (359, 114) open to drive & shoot
      { x: 382, y: 205 },
      { x: 335, y: 215 },
      { x: 260, y: 130 },
    ];
    const atkDriveHome = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: atkThirdOwn[2]!,
      openCandidates: [1],
      ownPositions: atkThirdOwn,
      oppPositions: atkThirdOpp,
      atkTactic: 'Attacking',
      carrySecs: 0.2,
    });
    expect(atkDriveHome.action).toBe('carry');
    expect(atkDriveHome.dribbleIntent).toBe('space_drive');
    expect(atkDriveHome.dribbleTarget).not.toBeNull();
    expect(atkDriveHome.dribbleTarget!.x).toBeGreaterThan(335);

    const atkDriveAway = chooseUtilityPassOrCarry({
      side: 'away',
      carrierPos: rot180(atkThirdOwn[2]!),
      openCandidates: [1],
      ownPositions: atkThirdOwn.map(rot180),
      oppPositions: atkThirdOpp.map(rot180),
      atkTactic: 'Attacking',
      carrySecs: 0.2,
    });
    expect(atkDriveAway.action).toBe('carry');
    expect(atkDriveAway.dribbleIntent).toBe(atkDriveHome.dribbleIntent);
    expect(atkDriveAway.carryUtility).toBeCloseTo(atkDriveHome.carryUtility, 5);
    expect(atkDriveAway.dribbleTarget!.x).toBeCloseTo(
      520 - atkDriveHome.dribbleTarget!.x,
      5
    );
    expect(atkDriveAway.dribbleTarget!.y).toBeCloseTo(
      260 - atkDriveHome.dribbleTarget!.y,
      5
    );

    // 2. When passing lanes are blocked, carrier dribbles to open new passing lanes
    const blockedOwn = [
      { x: 56, y: 130 },
      { x: 145, y: 130 },
      { x: 200, y: 130 },
      { x: 285, y: 42 },
      { x: 285, y: 218 },
    ];
    const blockedOpps = [
      { x: 482, y: 130 },
      { x: 240, y: 112 },
      { x: 240, y: 148 },
      { x: 175, y: 130 },
      { x: 340, y: 130 },
    ];
    const laneOpenRes = evaluateBestDribbleOption({
      side: 'home',
      carrierPos: blockedOwn[2]!,
      ownPositions: blockedOwn,
      oppPositions: blockedOpps,
      atkTactic: 'Balanced',
      currentOpenCount: 0,
    });
    expect(laneOpenRes.intent).toBe('lane_open');
    expect(laneOpenRes.opensNewLane).toBe(true);
    expect(Math.hypot(laneOpenRes.targetX - 200, laneOpenRes.targetY - 130)).toBeGreaterThanOrEqual(20);

    // 3. 1v1 isolation take-on & pace/shooting attribute sensitivity
    const isoOwn = [
      { x: 56, y: 130 },
      { x: 165, y: 160 },
      { x: 220, y: 130 },
      { x: 290, y: 36 },
      { x: 370, y: 215 },
    ];
    const isoOpps = [
      { x: 482, y: 130 },
      { x: 252, y: 130 }, // isolated 1v1 defender
      { x: 210, y: 215 },
      { x: 200, y: 45 },
      { x: 170, y: 130 },
    ];
    const lowAttrIso = evaluateBestDribbleOption({
      side: 'home',
      carrierPos: isoOwn[2]!,
      ownPositions: isoOwn,
      oppPositions: isoOpps,
      atkTactic: 'Balanced',
      carrierPace: 35,
      carrierShooting: 35,
    });
    const highAttrIso = evaluateBestDribbleOption({
      side: 'home',
      carrierPos: isoOwn[2]!,
      ownPositions: isoOwn,
      oppPositions: isoOpps,
      atkTactic: 'Balanced',
      carrierPace: 88,
      carrierShooting: 85,
    });
    expect(highAttrIso.intent).toBe('take_on_1v1');
    expect(highAttrIso.score).toBeGreaterThan(lowAttrIso.score + 20);
    expect(highAttrIso.speedMult).toBeGreaterThanOrEqual(1.25);
  });

  it('pushes dribbled ball ahead of carrier, restricts shots from midfield, and finds box tap-in passes with 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const negVel = (v: { vx: number; vy: number }) => ({
      vx: -v.vx,
      vy: -v.vy,
    });

    // 1. Dribbling ball position stays strictly in front of carrier at 1x (0.025) and 2x (0.0375)
    for (const simDt of [0.025, 0.0375]) {
      let cPos = { x: 200, y: 130 };
      const cVel = { vx: 2.2, vy: 0.6 };
      let bPos = { x: 194, y: 129 }; // even starting behind carrier!
      let face = { x: 1, y: 0 };
      for (let tick = 0; tick < 6; tick++) {
        cPos = { x: cPos.x + cVel.vx, y: cPos.y + cVel.vy };
        const nextHome = computeCarrierBallPosition({
          side: 'home',
          carrierPos: cPos,
          carrierVel: cVel,
          prevBallPos: bPos,
          prevFace: face,
          stepPhase: tick * 0.4,
          simDt,
        });
        const speed = Math.hypot(cVel.vx, cVel.vy);
        const velProj =
          ((nextHome.x - cPos.x) * cVel.vx + (nextHome.y - cPos.y) * cVel.vy) /
          speed;
        expect(velProj).toBeGreaterThanOrEqual(8.5);
        bPos = { x: nextHome.x, y: nextHome.y };
        face = { x: nextHome.faceX, y: nextHome.faceY };
      }

      // 180-deg Away symmetry check
      const hRes = computeCarrierBallPosition({
        side: 'home',
        carrierPos: { x: 240, y: 110 },
        carrierVel: { vx: 2.1, vy: -0.9 },
        prevBallPos: { x: 248, y: 106 },
        prevFace: { x: 0.9, y: -0.4 },
        stepPhase: 1.1,
        simDt,
      });
      const aRes = computeCarrierBallPosition({
        side: 'away',
        carrierPos: rot180({ x: 240, y: 110 }),
        carrierVel: negVel({ vx: 2.1, vy: -0.9 }),
        prevBallPos: rot180({ x: 248, y: 106 }),
        prevFace: { x: -0.9, y: 0.4 },
        stepPhase: 1.1,
        simDt,
      });
      expect(aRes.x).toBeCloseTo(520 - hRes.x, 5);
      expect(aRes.y).toBeCloseTo(260 - hRes.y, 5);
      expect(aRes.faceX).toBeCloseTo(-hRes.faceX, 5);
      expect(aRes.faceY).toBeCloseTo(-hRes.faceY, 5);
    }

    // 2. Shot zone gates out midfield shots except rare high-shooting open strikes
    const midFieldHome = evaluateShotZone({
      side: 'home',
      carrierPos: { x: 305, y: 130 },
      isThroughOnGoal: false,
      hasClearShotLane: true,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 55,
      carrierShooting: 65,
      roll: 10,
    });
    expect(midFieldHome.inShootingRange).toBe(false);
    expect(midFieldHome.inSchedShotRange).toBe(false);

    const avgMid340 = evaluateShotZone({
      side: 'home',
      carrierPos: { x: 340, y: 130 },
      isThroughOnGoal: false,
      hasClearShotLane: true,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 55,
      carrierShooting: 65,
      roll: 10,
    });
    expect(avgMid340.inShootingRange).toBe(false);

    const rareLong = evaluateShotZone({
      side: 'home',
      carrierPos: { x: 340, y: 130 },
      isThroughOnGoal: false,
      hasClearShotLane: true,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 52,
      carrierShooting: 85,
      roll: 2,
    });
    expect(rareLong.isRareLongShot).toBe(true);
    expect(rareLong.inShootingRange).toBe(true);

    const boxArcHome = evaluateShotZone({
      side: 'home',
      carrierPos: { x: 385, y: 130 },
      isThroughOnGoal: false,
      hasClearShotLane: true,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 45,
    });
    expect(boxArcHome.inShootingRange).toBe(true);
    expect(boxArcHome.inSchedShotRange).toBe(true);

    const boxArcAway = evaluateShotZone({
      side: 'away',
      carrierPos: rot180({ x: 385, y: 130 }),
      isThroughOnGoal: false,
      hasClearShotLane: true,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 45,
    });
    expect(boxArcAway).toEqual(boxArcHome);

    // 3. Box extra-pass square tap-in detection & lane-block safety
    const boxOwn = [
      { x: 56, y: 130 },
      { x: 260, y: 130 },
      { x: 392, y: 68 },  // carrier wide in upper box
      { x: 295, y: 205 },
      { x: 404, y: 145 }, // open central/far-post tap-in teammate
    ];
    const boxOpp = [
      { x: 482, y: 130 },
      { x: 408, y: 80 },  // closing on carrier
      { x: 350, y: 185 },
      { x: 340, y: 95 },
      { x: 300, y: 130 },
    ];
    const tapInHome = findBoxExtraPassSlot({
      side: 'home',
      carrierSlot: 2,
      carrierPos: boxOwn[2]!,
      ownPositions: boxOwn,
      oppPositions: boxOpp,
    });
    expect(tapInHome).not.toBeNull();
    expect(tapInHome!.slot).toBe(4);

    const tapInAway = findBoxExtraPassSlot({
      side: 'away',
      carrierSlot: 2,
      carrierPos: rot180(boxOwn[2]!),
      ownPositions: boxOwn.map(rot180),
      oppPositions: boxOpp.map(rot180),
    });
    expect(tapInAway).not.toBeNull();
    expect(tapInAway!.slot).toBe(4);
    expect(tapInAway!.targetX).toBeCloseTo(520 - tapInHome!.targetX, 5);
    expect(tapInAway!.targetY).toBeCloseTo(260 - tapInHome!.targetY, 5);

    const blockedBoxOpp = [
      { x: 482, y: 130 },
      { x: 398, y: 106 }, // blocking the square pass lane!
      { x: 350, y: 185 },
      { x: 340, y: 95 },
      { x: 300, y: 130 },
    ];
    const blockedTapIn = findBoxExtraPassSlot({
      side: 'home',
      carrierSlot: 2,
      carrierPos: boxOwn[2]!,
      ownPositions: boxOwn,
      oppPositions: blockedBoxOpp,
    });
    expect(blockedTapIn).toBeNull();

    // 2vGK open-net tap-in: GK covers carrier's near post while teammate is free at far post (180-deg symmetric)
    const openNetOwn = [
      { x: 50, y: 130 },
      { x: 250, y: 130 },
      { x: 435, y: 82 }, // carrier at top post
      { x: 310, y: 130 },
      { x: 440, y: 162 }, // teammate open at far post
    ];
    const openNetOpp = [
      { x: 486, y: 96 }, // GK pulled toward carrier's near post
      { x: 360, y: 90 },
      { x: 350, y: 195 },
      { x: 320, y: 120 },
      { x: 290, y: 145 },
    ];
    const openNetHome = findBoxExtraPassSlot({
      side: 'home',
      carrierSlot: 2,
      carrierPos: openNetOwn[2]!,
      ownPositions: openNetOwn,
      oppPositions: openNetOpp,
    });
    expect(openNetHome?.slot).toBe(4);
    expect(openNetHome?.isOpenNetTapIn).toBe(true);

    const openNetAway = findBoxExtraPassSlot({
      side: 'away',
      carrierSlot: 2,
      carrierPos: rot180(openNetOwn[2]!),
      ownPositions: openNetOwn.map(rot180),
      oppPositions: openNetOpp.map(rot180),
    });
    expect(openNetAway?.slot).toBe(4);
    expect(openNetAway?.isOpenNetTapIn).toBe(true);
  });

  it('cuts inside parallel to goal from wide attacking positions and moves off-ball runners into central shooting pockets with 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    // 1. Wide attacking-third carrier cuts inside parallel to the goal line toward center
    const flankOwn = [
      { x: 56, y: 130 },
      { x: 255, y: 112 },
      { x: 368, y: 44 },  // carrier wide near upper touchline in final third
      { x: 280, y: 210 },
      { x: 395, y: 205 },
    ];
    const flankOpps = [
      { x: 482, y: 130 },
      { x: 405, y: 66 },  // blocking straight-line touchline progress
      { x: 382, y: 185 },
      { x: 300, y: 155 },
      { x: 245, y: 60 },
    ];
    const cutHome = evaluateBestDribbleOption({
      side: 'home',
      carrierPos: flankOwn[2]!,
      ownPositions: flankOwn,
      oppPositions: flankOpps,
      atkTactic: 'Attacking',
      carrierPace: 76,
      carrierShooting: 78,
    });
    expect(cutHome.intent).toBe('cut_inside');
    expect(Math.abs(cutHome.targetY - 130)).toBeLessThan(48);
    expect(Math.abs(cutHome.targetX - 368)).toBeLessThanOrEqual(36);

    const cutAway = evaluateBestDribbleOption({
      side: 'away',
      carrierPos: rot180(flankOwn[2]!),
      ownPositions: flankOwn.map(rot180),
      oppPositions: flankOpps.map(rot180),
      atkTactic: 'Attacking',
      carrierPace: 76,
      carrierShooting: 78,
    });
    expect(cutAway.intent).toBe('cut_inside');
    expect(cutAway.targetX).toBeCloseTo(520 - cutHome.targetX, 5);
    expect(cutAway.targetY).toBeCloseTo(260 - cutHome.targetY, 5);

    // 2. Wide flank position is rejected for immediate shooting so carrier cuts inside or passes first
    const wideShotZone = evaluateShotZone({
      side: 'home',
      carrierPos: { x: 382, y: 54 }, // absY = 76 > 58
      isThroughOnGoal: false,
      hasClearShotLane: true,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 50,
    });
    expect(wideShotZone.inShootingRange).toBe(false);
    expect(wideShotZone.inDeepBox).toBe(false);

    const centralShotZone = evaluateShotZone({
      side: 'home',
      carrierPos: { x: 382, y: 102 }, // absY = 28 <= 58
      isThroughOnGoal: false,
      hasClearShotLane: true,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 50,
    });
    expect(centralShotZone.inShootingRange).toBe(true);

    const tightGoalLineHome = evaluateShotZone({
      side: 'home',
      carrierPos: { x: 444, y: 56 }, // deep tight angle near goal line (absY = 74 <= 84)
      isThroughOnGoal: false,
      hasClearShotLane: false,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 30,
    });
    const tightGoalLineAway = evaluateShotZone({
      side: 'away',
      carrierPos: { x: 520 - 444, y: 260 - 56 },
      isThroughOnGoal: false,
      hasClearShotLane: false,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 30,
    });
    expect(tightGoalLineHome.inShootingRange).toBe(true);
    expect(tightGoalLineHome.inDeepBox).toBe(true);
    expect(tightGoalLineHome.isWideTightAngle).toBe(false);
    expect(tightGoalLineAway).toEqual(tightGoalLineHome);

    // 3. Off-ball 'rupture' runner slides into open central top-of-arc shooting pocket when ball is wide
    const rupturePocket = findBestOffBallPocket({
      runnerPos: { x: 315, y: 82 },
      anchorTarget: { x: 345, y: 60 },
      ballPos: { x: 365, y: 42 },
      oppPositions: [
        { x: 482, y: 130 },
        { x: 392, y: 58 }, // defending the wide ball carrier
        { x: 370, y: 205 },
        { x: 300, y: 190 },
        { x: 250, y: 95 },
      ],
      claimedTargets: [],
      intent: 'rupture',
    });
    expect(rupturePocket.x).toBeGreaterThanOrEqual(345);
    expect(Math.abs(rupturePocket.y - 130)).toBeLessThanOrEqual(52);
  });

  it('claims autonomous shot events, springs touchline pressing traps, adds pass skill variance, and steps GK forward against Counter low blocks with 180-deg symmetry', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    // 1. resolveAutonomousShotEvent connects upcoming events to real open-play shooting chances
    const upcomingGoal = {
      id: 'g-1',
      triggerClock: 20,
      displayMinute: 20,
      text: 'Goal!',
      kind: 'home_goal' as const,
    };
    const wantSideFn = (ev: { kind: string }) =>
      ev.kind === 'home_goal' ? 'home' : 'away';
    expect(
      resolveAutonomousShotEvent({
        side: 'home',
        upcomingEvent: upcomingGoal,
        getWantSide: wantSideFn,
        inShootingRange: true,
        inDeepBox: false,
        isThroughOnGoal: false,
        isPivotLayoffFinish: false,
      })
    ).toBe(upcomingGoal);
    expect(
      resolveAutonomousShotEvent({
        side: 'away',
        upcomingEvent: upcomingGoal,
        getWantSide: wantSideFn,
        inShootingRange: true,
        inDeepBox: true,
        isThroughOnGoal: true,
        isPivotLayoffFinish: false,
      })
    ).toBeNull();

    // 2. Touchline pressing trap pinches the support outlet behind a sideline-pinned carrier + 180-deg symmetry
    const trapAtk = [
      { x: 465, y: 130 },
      { x: 170, y: 34 },  // Away carrier attacking left (x=24), pinned near top touchline
      { x: 255, y: 82 },  // backward support outlet inside half-space
      { x: 245, y: 185 },
      { x: 340, y: 130 },
    ];
    const trapHome = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 2,
      activeRole: 2,
      tactic: 'Attacking',
      ball: { x: 170, y: 34, ownerSlot: 1 },
      atkPositions: trapAtk,
      closestDefIdx: 1,
      coverDefIdx: 2,
      centralAtkTarget: null,
      ballInMiddleCorridor: false,
      attackAdvance: 0.4,
    });
    const trapAway = computeFutsalDefenseTarget({
      side: 'away',
      slotIdx: 2,
      activeRole: 2,
      tactic: 'Attacking',
      ball: { ...rot180({ x: 170, y: 34 }), ownerSlot: 1 },
      atkPositions: trapAtk.map(rot180),
      closestDefIdx: 1,
      coverDefIdx: 2,
      centralAtkTarget: null,
      ballInMiddleCorridor: false,
      attackAdvance: 0.4,
    });
    expect(trapHome.targetX).toBeGreaterThan(150);
    expect(trapHome.targetY).toBeLessThan(110);
    expect(trapHome.speedMult).toBeGreaterThanOrEqual(1.24);
    expect(trapAway.targetX).toBeCloseTo(520 - trapHome.targetX, 5);
    expect(trapAway.targetY).toBeCloseTo(260 - trapHome.targetY, 5);

    // 3. Pass execution variance: exact short unpressured pass, 180-deg symmetry, and elite vs weak pass accuracy
    const shortSafe = applyPassExecutionVariance({
      side: 'home',
      from: { x: 200, y: 120 },
      to: { x: 255, y: 140 },
      carrierPassing: 30,
      defDefense: 90,
      minMarkerDist: 60,
      seed: 17,
    });
    expect(shortSafe.underhit).toBe(false);
    expect(shortSafe.durationMult).toBe(1);
    expect(shortSafe.toX).toBe(255);

    let weakErrs = 0;
    let eliteErrs = 0;
    for (let s = 1; s <= 100; s++) {
      const w = applyPassExecutionVariance({
        side: 'home',
        from: { x: 180, y: 50 },
        to: { x: 345, y: 195 },
        carrierPassing: 30,
        defDefense: 78,
        minMarkerDist: 28,
        seed: s,
      });
      const wAway = applyPassExecutionVariance({
        side: 'away',
        from: rot180({ x: 180, y: 50 }),
        to: rot180({ x: 345, y: 195 }),
        carrierPassing: 30,
        defDefense: 78,
        minMarkerDist: 28,
        seed: s,
      });
      expect(wAway.underhit).toBe(w.underhit);
      expect(wAway.toX).toBeCloseTo(520 - w.toX, 5);
      expect(wAway.toY).toBeCloseTo(260 - w.toY, 5);
      if (w.underhit) weakErrs += 1;

      const e = applyPassExecutionVariance({
        side: 'home',
        from: { x: 180, y: 50 },
        to: { x: 345, y: 195 },
        carrierPassing: 90,
        defDefense: 40,
        minMarkerDist: 28,
        seed: s,
      });
      if (e.underhit) eliteErrs += 1;
    }
    expect(weakErrs).toBeGreaterThan(eliteErrs);

    // 4. GK Counter low-block release valve steps forward and opens mid-court 4-out back-pass with 180-deg symmetry
    const gkLowBlock = computeGkAttackBuildUpPos({
      side: 'home',
      baseHomeX: 40,
      ball: { x: 270, y: 70, ownerSlot: 2 },
      attackAdvance: 0.68,
      buildUpSecs: 0,
      gkTouchedInOwnHalf: false,
      defTactic: 'Counter',
    });
    const gkLowBlockAway = computeGkAttackBuildUpPos({
      side: 'away',
      baseHomeX: 520 - 40,
      ball: { ...rot180({ x: 270, y: 70 }), ownerSlot: 2 },
      attackAdvance: 0.68,
      buildUpSecs: 0,
      gkTouchedInOwnHalf: false,
      defTactic: 'Counter',
    });
    expect(gkLowBlock.targetX).toBeGreaterThan(105);
    expect(gkLowBlockAway.targetX).toBeCloseTo(520 - gkLowBlock.targetX, 5);
    expect(gkLowBlockAway.targetY).toBeCloseTo(260 - gkLowBlock.targetY, 5);

    const lowBlockBackPass = shouldPassBackToGk({
      side: 'home',
      carrierPos: { x: 280, y: 92 },
      gkPos: { x: gkLowBlock.targetX, y: gkLowBlock.targetY },
      oppPositions: [
        { x: 480, y: 130 },
        { x: 322, y: 88 },
        { x: 350, y: 170 },
        { x: 390, y: 70 },
        { x: 400, y: 130 },
      ],
      openOutfieldCount: 1,
      minMarkerDist: 42,
      gkTouchedInOwnHalf: false,
      inShootingRange: false,
      counterBreakSecs: 0,
      defTactic: 'Counter',
    });
    expect(lowBlockBackPass).toBe(true);
  });

  it('turns blocked/outpaced forwards back toward trailing support instead of forcing forward or clearing', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    const fwdPos = { x: 332, y: 82 };
    const ownPositions = [
      { x: 56, y: 130 },
      { x: 220, y: 118 }, // trailing partner behind carrier
      fwdPos,
      { x: 345, y: 205 }, // far lane screened
      { x: 392, y: 120 }, // screened by covering defenders
    ];
    const oppPositions = [
      { x: 482, y: 130 },
      { x: 358, y: 84 }, // frontal defender well-positioned 26px ahead
      { x: 368, y: 116 }, // cover + screening inside passes
      { x: 340, y: 152 }, // screening diagonal switch
      { x: 295, y: 92 },
    ];

    const turnHome = evaluateBestDribbleOption({
      side: 'home',
      carrierPos: fwdPos,
      ownPositions,
      oppPositions,
      atkTactic: 'Balanced',
      carrierPace: 42,
      markerPace: 76,
      currentOpenCount: 0,
    });
    expect(turnHome.intent).toBe('turn_back');
    expect(turnHome.targetX).toBeLessThan(fwdPos.x - 15);

    const turnAway = evaluateBestDribbleOption({
      side: 'away',
      carrierPos: rot180(fwdPos),
      ownPositions: ownPositions.map(rot180),
      oppPositions: oppPositions.map(rot180),
      atkTactic: 'Balanced',
      carrierPace: 42,
      markerPace: 76,
      currentOpenCount: 0,
    });
    expect(turnAway.intent).toBe('turn_back');
    expect(turnAway.targetX).toBeCloseTo(520 - turnHome.targetX, 5);
    expect(turnAway.targetY).toBeCloseTo(260 - turnHome.targetY, 5);

    const utilityTurn = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: fwdPos,
      openCandidates: [],
      ownPositions,
      oppPositions,
      atkTactic: 'Balanced',
      carrierPace: 42,
      markerPace: 76,
    });
    expect(utilityTurn.action).toBe('carry');
    expect(utilityTurn.dribbleIntent).toBe('turn_back');
    expect(utilityTurn.dribbleTarget!.x).toBeLessThan(fwdPos.x);
  });

  it('simulates free-flight passes and 4-wall indoor cage rebounds with 180-deg symmetry and no magnetism', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    // 1. Overhit space pass / loose ball bounces off top sideline with restitution instead of halting out of bounds
    const topBounce = stepCageBallPhysics({
      x: 240,
      y: CAGE_BOUNDS.minY + 1,
      vx: 150,
      vy: -140,
      dt: 0.05,
    });
    expect(topBounce.bounced).toBe(true);
    expect(topBounce.wallHit).toBe('top');
    expect(topBounce.y).toBeGreaterThanOrEqual(CAGE_BOUNDS.minY);
    expect(topBounce.vy).toBeGreaterThan(0);

    const botBounce = stepCageBallPhysics({
      x: 520 - 240,
      y: 260 - (CAGE_BOUNDS.minY + 1),
      vx: -150,
      vy: 140,
      dt: 0.05,
    });
    expect(botBounce.bounced).toBe(true);
    expect(botBounce.wallHit).toBe('bottom');
    expect(botBounce.x).toBeCloseTo(520 - topBounce.x, 5);
    expect(botBounce.y).toBeCloseTo(260 - topBounce.y, 5);
    expect(botBounce.vy).toBeCloseTo(-topBounce.vy, 5);

    // 2. Wide shot hitting end wall outside the goal mouth (y=70 < goalMinY=102) bounces back live into play
    const wideRebound = stepCageBallPhysics({
      x: CAGE_BOUNDS.maxX - 2,
      y: 70,
      vx: 320,
      vy: -20,
      dt: 0.05,
      allowGoalEntry: 'home_goal',
    });
    expect(wideRebound.bounced).toBe(true);
    expect(wideRebound.wallHit).toBe('right');
    expect(wideRebound.enteredGoal).toBe('none');
    expect(wideRebound.vx).toBeLessThan(0);

    // 3. Shot on target inside goal mouth [102..158] scores cleanly without end-wall bounce
    const goalShot = stepCageBallPhysics({
      x: CAGE_BOUNDS.maxX - 2,
      y: 130,
      vx: 320,
      vy: 0,
      dt: 0.05,
      allowGoalEntry: 'home_goal',
    });
    expect(goalShot.bounced).toBe(false);
    expect(goalShot.enteredGoal).toBe('home_goal');

    // 4. Launch velocity reaches space-pass target on straight trajectory without receiver homing
    const start = { x: 160, y: 120 };
    const spaceSpot = { x: 270, y: 65 };
    const dur = 0.45;
    const launch = computeBallLaunchVelocity(start, spaceSpot, dur, 0.72, 115, 480);
    let bx = start.x;
    let by = start.y;
    let bvx = launch.vx;
    let bvy = launch.vy;
    const dt = 0.025;
    for (let i = 0; i < Math.round(dur / dt); i++) {
      const st = stepCageBallPhysics({
        x: bx,
        y: by,
        vx: bvx,
        vy: bvy,
        dt,
        frictionPerSec: 0.72,
      });
      bx = st.x;
      by = st.y;
      bvx = st.vx;
      bvy = st.vy;
    }
    expect(Math.hypot(bx - spaceSpot.x, by - spaceSpot.y)).toBeLessThan(3);

    const rotLaunch = computeBallLaunchVelocity(
      rot180(start),
      rot180(spaceSpot),
      dur,
      0.72,
      115,
      480
    );
    expect(rotLaunch.vx).toBeCloseTo(-launch.vx, 5);
    expect(rotLaunch.vy).toBeCloseTo(-launch.vy, 5);
  });

  it('sends the second forward to the opposite far post for a tap-in and blocks frontal carrier bulldozing', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const negVel = (v: { vx: number; vy: number }) => ({
      vx: -v.vx,
      vy: -v.vy,
    });

    // 1. 4a: FWD #1 (slot 3) beats marker on upper wing at (352, 54); FWD #2 (slot 4) locks onto opposite far post (~156)
    const boxOwn = [
      { x: 56, y: 130 },
      { x: 245, y: 95 },
      { x: 255, y: 175 },
      { x: 352, y: 54 }, // FWD carrier past marker
      { x: 330, y: 145 }, // Second FWD (role 4) must run to far post, NOT toward (352, 54)
    ];
    const boxOpp = [
      { x: 482, y: 130 },
      { x: 312, y: 58 }, // beaten behind carrier
      { x: 365, y: 125 },
      { x: 390, y: 165 },
      { x: 300, y: 185 },
    ];
    const farHome = computeFarPostTapInTarget({
      side: 'home',
      slotIdx: 4,
      activeRole: 4,
      formation: '1-2-2',
      isPivotShape: false,
      ball: { x: 352, y: 54, ownerSlot: 3, mode: 'carry' },
      ownPositions: boxOwn,
      oppPositions: boxOpp,
      roleMap: [0, 1, 2, 3, 4],
      carrierDribbleIntent: 'space_drive',
    });
    expect(farHome).not.toBeNull();
    expect(farHome!.targetX).toBeGreaterThanOrEqual(378);
    expect(farHome!.targetY).toBeGreaterThanOrEqual(148);
    expect(farHome!.targetY).toBeLessThanOrEqual(170);

    const farAway = computeFarPostTapInTarget({
      side: 'away',
      slotIdx: 4,
      activeRole: 4,
      formation: '1-2-2',
      isPivotShape: false,
      ball: { ...rot180({ x: 352, y: 54 }), ownerSlot: 3, mode: 'carry' },
      ownPositions: boxOwn.map(rot180),
      oppPositions: boxOpp.map(rot180),
      roleMap: [0, 1, 2, 3, 4],
      carrierDribbleIntent: 'space_drive',
    });
    expect(farAway).not.toBeNull();
    expect(farAway!.targetX).toBeCloseTo(520 - farHome!.targetX, 5);
    expect(farAway!.targetY).toBeCloseTo(260 - farHome!.targetY, 5);

    const atkFarTarget = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 4,
      activeRole: 4,
      anchorAtkX: 406,
      baseTargetX: 380,
      baseTargetY: 160,
      anchorY: 222,
      tactic: 'Balanced',
      isPivotShape: false,
      formation: '1-2-2',
      ball: { x: 352, y: 54, ownerSlot: 3, mode: 'carry' },
      pos: boxOwn[4]!,
      ownPositions: boxOwn,
      oppPositions: boxOpp,
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 2,
      attackAdvance: 0.85,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 1,
      rotationPhase: 0,
      stepPhase: 1.5,
      wantScheduledAttackHere: false,
      carrierDribbleIntent: 'space_drive',
    });
    expect(atkFarTarget.targetX).toBeGreaterThanOrEqual(375);
    expect(atkFarTarget.targetY).toBeGreaterThanOrEqual(140);

    // 2. 4b: Carrier driving head-on into planted defender cannot push defender backward or keep forward speed
    const hCarrier = { x: 340, y: 130 };
    const hVel = { vx: 3.4, vy: 0.1 };
    const aDef = { x: 356, y: 130.5 };
    const aDefVel = { vx: 0, vy: 0 };
    const colHome = resolveCarrierFrontalCollision({
      carrierSide: 'home',
      carrierPos: hCarrier,
      carrierVel: hVel,
      defPos: aDef,
      defVel: aDefVel,
      minDist: 22,
    });
    expect(colHome.blockedFrontally).toBe(true);
    expect(hCarrier.x).toBeLessThan(340);
    expect(aDef.x - 356).toBeLessThanOrEqual(0.35);
    expect(hVel.vx).toBeLessThanOrEqual(0.05);

    const aCarrier = rot180({ x: 340, y: 130 });
    const aVel = negVel({ vx: 3.4, vy: 0.1 });
    const hDef = rot180({ x: 356, y: 130.5 });
    const hDefVel = { vx: 0, vy: 0 };
    const colAway = resolveCarrierFrontalCollision({
      carrierSide: 'away',
      carrierPos: aCarrier,
      carrierVel: aVel,
      defPos: hDef,
      defVel: hDefVel,
      minDist: 22,
    });
    expect(colAway.blockedFrontally).toBe(true);
    expect(aCarrier.x).toBeCloseTo(520 - hCarrier.x, 5);
    expect(aCarrier.y).toBeCloseTo(260 - hCarrier.y, 5);
    expect(hDef.x).toBeCloseTo(520 - aDef.x, 5);
    expect(aVel.vx).toBeCloseTo(-hVel.vx, 5);
  });

  it('prevents frontal dispossession ping-pong, coordinates trap-escape triangles + GK outlet, speeds pressed 1-2 touch tempo, and triggers universal pivot de-cara layoffs', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const negVel = (v: { vx: number; vy: number }) => ({
      vx: -v.vx,
      vy: -v.vy,
    });

    // 1. resolveFrontalDispossession separates bodies, pops inward away from wall & outside trap radii, with 180-deg symmetry
    const cPosH = { x: 122, y: 224 };
    const cVelH = { vx: 3.0, vy: 0.4 };
    const dPosH = { x: 138, y: 223 };
    const dVelH = { vx: -1.8, vy: 0.1 };
    const popH = resolveFrontalDispossession({
      carrierSide: 'home',
      carrierPos: cPosH,
      carrierVel: cVelH,
      defPos: dPosH,
      defVel: dVelH,
      stepCounter: 4,
    });
    expect(Math.hypot(dPosH.x - cPosH.x, dPosH.y - cPosH.y)).toBeGreaterThanOrEqual(
      25.9
    );
    expect(
      Math.hypot(popH.ballX - cPosH.x, popH.ballY - cPosH.y)
    ).toBeGreaterThan(16);
    expect(
      Math.hypot(popH.ballX - dPosH.x, popH.ballY - dPosH.y)
    ).toBeGreaterThan(16);
    expect(popH.exitSign).toBe(-1);
    expect(popH.ballY).toBeLessThan(223);
    expect(popH.ballVy).toBeLessThan(0);

    const cPosA = rot180({ x: 122, y: 224 });
    const cVelA = negVel({ vx: 3.0, vy: 0.4 });
    const dPosA = rot180({ x: 138, y: 223 });
    const dVelA = negVel({ vx: -1.8, vy: 0.1 });
    const popA = resolveFrontalDispossession({
      carrierSide: 'away',
      carrierPos: cPosA,
      carrierVel: cVelA,
      defPos: dPosA,
      defVel: dVelA,
      stepCounter: 4,
    });
    expect(popA.ballX).toBeCloseTo(520 - popH.ballX, 5);
    expect(popA.ballY).toBeCloseTo(260 - popH.ballY, 5);
    expect(popA.ballVx).toBeCloseTo(-popH.ballVx, 5);
    expect(popA.ballVy).toBeCloseTo(-popH.ballVy, 5);

    const popMidH = resolveFrontalDispossession({
      carrierSide: 'home',
      carrierPos: { x: 240, y: 130 },
      carrierVel: { vx: 2.5, vy: 0 },
      defPos: { x: 256, y: 130 },
      defVel: { vx: -1.5, vy: 0 },
      stepCounter: 4,
    });
    const popMidA = resolveFrontalDispossession({
      carrierSide: 'away',
      carrierPos: rot180({ x: 240, y: 130 }),
      carrierVel: negVel({ vx: 2.5, vy: 0 }),
      defPos: rot180({ x: 256, y: 130 }),
      defVel: negVel({ vx: -1.5, vy: 0 }),
      stepCounter: 4,
    });
    expect(popMidA.exitSign).toBe(-popMidH.exitSign);
    expect(popMidA.ballY).toBeCloseTo(260 - popMidH.ballY, 5);
    expect(popMidA.ballVy).toBeCloseTo(-popMidH.ballVy, 5);

    // 2. Touchline trap-escape support triangle + angled 4+1 GK release + back-pass permission + 180-deg symmetry
    const trapOwn = [
      { x: 48, y: 130 },
      { x: 175, y: 118 },
      { x: 128, y: 222 }, // trapped carrier near bottom corner
      { x: 112, y: 186 }, // nearest teammate
      { x: 245, y: 55 },
    ];
    const trapOpp = [
      { x: 480, y: 130 },
      { x: 152, y: 212 }, // presser
      { x: 185, y: 145 },
      { x: 205, y: 80 },
      { x: 158, y: 176 },
    ];
    const trapBall = { x: 128, y: 222, ownerSlot: 2, mode: 'carry' };
    const trapHome = detectTouchlineTrapEscape({
      side: 'home',
      ball: trapBall,
      ownPositions: trapOwn,
      oppPositions: trapOpp,
    });
    expect(trapHome.active).toBe(true);
    expect(trapHome.ballSideSlot).not.toBeNull();
    expect(trapHome.bounceSlot).not.toBeNull();
    expect(trapHome.weakStretchSlot).not.toBeNull();
    expect(
      new Set([
        trapHome.ballSideSlot,
        trapHome.bounceSlot,
        trapHome.weakStretchSlot,
      ]).size
    ).toBe(3);

    const tBallSide = computeTrapEscapeTarget({
      side: 'home',
      slotIdx: trapHome.ballSideSlot!,
      ball: trapBall,
      ownPositions: trapOwn,
      oppPositions: trapOpp,
      trapState: trapHome,
    });
    const tBounce = computeTrapEscapeTarget({
      side: 'home',
      slotIdx: trapHome.bounceSlot!,
      ball: trapBall,
      ownPositions: trapOwn,
      oppPositions: trapOpp,
      trapState: trapHome,
    });
    const tWeak = computeTrapEscapeTarget({
      side: 'home',
      slotIdx: trapHome.weakStretchSlot!,
      ball: trapBall,
      ownPositions: trapOwn,
      oppPositions: trapOpp,
      trapState: trapHome,
    });
    expect(tBallSide).not.toBeNull();
    expect(tBounce).not.toBeNull();
    expect(tWeak).not.toBeNull();
    const ballSideDist = Math.hypot(
      tBallSide!.targetX - trapBall.x,
      tBallSide!.targetY - trapBall.y
    );
    expect(ballSideDist).toBeGreaterThanOrEqual(55);
    expect(ballSideDist).toBeLessThanOrEqual(120);
    expect(Math.abs(tBounce!.targetY - 130)).toBeLessThanOrEqual(55);
    expect(tWeak!.targetY).toBeLessThanOrEqual(60);

    const trapAway = detectTouchlineTrapEscape({
      side: 'away',
      ball: { ...rot180(trapBall), ownerSlot: 2, mode: 'carry' },
      ownPositions: trapOwn.map(rot180),
      oppPositions: trapOpp.map(rot180),
    });
    expect(trapAway.active).toBe(true);
    expect(trapAway.ballSideSlot).toBe(trapHome.ballSideSlot);
    expect(trapAway.bounceSlot).toBe(trapHome.bounceSlot);
    expect(trapAway.weakStretchSlot).toBe(trapHome.weakStretchSlot);
    const tBallSideAway = computeTrapEscapeTarget({
      side: 'away',
      slotIdx: trapAway.ballSideSlot!,
      ball: { ...rot180(trapBall), ownerSlot: 2, mode: 'carry' },
      ownPositions: trapOwn.map(rot180),
      oppPositions: trapOpp.map(rot180),
      trapState: trapAway,
    });
    expect(tBallSideAway!.targetX).toBeCloseTo(520 - tBallSide!.targetX, 5);
    expect(tBallSideAway!.targetY).toBeCloseTo(260 - tBallSide!.targetY, 5);

    const gkEscapeHome = computeGkAttackBuildUpPos({
      side: 'home',
      baseHomeX: 40,
      ball: trapBall,
      attackAdvance: 0.25,
      buildUpSecs: 1.5,
      gkTouchedInOwnHalf: false,
      isTrapEscape: true,
    });
    expect(gkEscapeHome.targetX).toBeLessThanOrEqual(74);
    expect(gkEscapeHome.targetY).toBeGreaterThanOrEqual(158);
    const gkEscapeAway = computeGkAttackBuildUpPos({
      side: 'away',
      baseHomeX: 520 - 40,
      ball: { ...rot180(trapBall), ownerSlot: 2 },
      attackAdvance: 0.25,
      buildUpSecs: 1.5,
      gkTouchedInOwnHalf: false,
      isTrapEscape: true,
    });
    expect(gkEscapeAway.targetX).toBeCloseTo(520 - gkEscapeHome.targetX, 5);
    expect(gkEscapeAway.targetY).toBeCloseTo(260 - gkEscapeHome.targetY, 5);

    expect(
      shouldPassBackToGk({
        side: 'home',
        carrierPos: trapBall,
        gkPos: { x: gkEscapeHome.targetX, y: gkEscapeHome.targetY },
        oppPositions: trapOpp,
        openOutfieldCount: 1,
        minMarkerDist: 26,
        gkTouchedInOwnHalf: false,
        inShootingRange: false,
        counterBreakSecs: 0,
      })
    ).toBe(true);

    // 3. computeReceptionDecisionCooldown speeds up under pressure, trap escape, one-two, and back-to-goal pivot hold-ups
    const pressedCd = computeReceptionDecisionCooldown({
      receiverSlot: 2,
      receiverPos: { x: 190, y: 130 },
      oppPositions: [
        { x: 480, y: 130 },
        { x: 222, y: 130 },
        { x: 320, y: 60 },
        { x: 320, y: 200 },
        { x: 380, y: 130 },
      ],
      ownerTactic: 'Balanced',
      defTactic: 'Balanced',
      oneTwoActiveForReceiver: false,
      counterBreakSecs: 0,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      stepCounter: 5,
    });
    expect(pressedCd).toBeLessThanOrEqual(0.22);

    const trapCd = computeReceptionDecisionCooldown({
      receiverSlot: 2,
      receiverPos: { x: 140, y: 215 },
      oppPositions: trapOpp,
      ownerTactic: 'Balanced',
      defTactic: 'Balanced',
      oneTwoActiveForReceiver: false,
      counterBreakSecs: 0,
      pivotLayoffPending: false,
      isTrapEscape: true,
      isPivotBackToGoal: false,
      stepCounter: 5,
    });
    expect(trapCd).toBe(0.18);

    const unpressedCd = computeReceptionDecisionCooldown({
      receiverSlot: 2,
      receiverPos: { x: 190, y: 130 },
      oppPositions: [
        { x: 480, y: 130 },
        { x: 310, y: 130 },
        { x: 330, y: 60 },
        { x: 330, y: 200 },
        { x: 390, y: 130 },
      ],
      ownerTactic: 'Balanced',
      defTactic: 'Balanced',
      oneTwoActiveForReceiver: false,
      counterBreakSecs: 0,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      stepCounter: 5,
    });
    expect(unpressedCd).toBeGreaterThanOrEqual(0.48);

    expect(
      computeReceptionDecisionCooldown({
        receiverSlot: 0,
        receiverPos: { x: 56, y: 130 },
        oppPositions: [
          { x: 480, y: 130 },
          { x: 102, y: 130 },
          { x: 250, y: 60 },
          { x: 250, y: 200 },
          { x: 350, y: 130 },
        ],
        ownerTactic: 'Balanced',
        defTactic: 'Balanced',
        oneTwoActiveForReceiver: false,
        counterBreakSecs: 0,
        pivotLayoffPending: false,
        isTrapEscape: false,
        isPivotBackToGoal: false,
        stepCounter: 5,
      })
    ).toBe(0.26);

    // 4. detectPivotBackToGoal identifies pinned Pívot outside shooting range with 180-deg symmetry
    const pivotOppPinned = [
      { x: 480, y: 130 },
      { x: 344, y: 132 }, // pinning goal-side defender
      { x: 310, y: 60 },
      { x: 315, y: 200 },
      { x: 255, y: 130 },
    ];
    const pivHome = detectPivotBackToGoal({
      side: 'home',
      carrierSlot: 4,
      carrierRole: 4,
      formation: '1-1-2-1',
      isPivotShape: true,
      carrierPos: { x: 320, y: 130 },
      oppPositions: pivotOppPinned,
    });
    expect(pivHome.isBackToGoal).toBe(true);
    expect(pivHome.markerDist).toBeLessThanOrEqual(25);

    const pivAway = detectPivotBackToGoal({
      side: 'away',
      carrierSlot: 4,
      carrierRole: 4,
      formation: '1-1-2-1',
      isPivotShape: true,
      carrierPos: rot180({ x: 320, y: 130 }),
      oppPositions: pivotOppPinned.map(rot180),
    });
    expect(pivAway.isBackToGoal).toBe(true);
    expect(pivAway.markerDist).toBeCloseTo(pivHome.markerDist, 5);

    expect(
      detectPivotBackToGoal({
        side: 'home',
        carrierSlot: 4,
        carrierRole: 4,
        formation: '1-1-2-1',
        isPivotShape: true,
        carrierPos: { x: 320, y: 130 },
        oppPositions: [
          { x: 480, y: 130 },
          { x: 390, y: 132 },
          { x: 310, y: 60 },
          { x: 315, y: 200 },
          { x: 255, y: 130 },
        ],
      }).isBackToGoal
    ).toBe(false);

    expect(
      detectPivotBackToGoal({
        side: 'home',
        carrierSlot: 4,
        carrierRole: 4,
        formation: '1-1-2-1',
        isPivotShape: true,
        carrierPos: { x: 180, y: 130 },
        oppPositions: [
          { x: 480, y: 130 },
          { x: 204, y: 132 },
          { x: 310, y: 60 },
          { x: 315, y: 200 },
          { x: 255, y: 130 },
        ],
      }).isBackToGoal
    ).toBe(false);
  });

  it('reaches cage endline loose balls without clamping players short and computes symmetric frontal escapes', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const negVel = (v: { vx: number; vy: number }) => ({
      vx: -v.vx,
      vy: -v.vy,
    });

    // 1. All 4 cage corners remain within the 15.5px trap radius from PLAYER_COURT_BOUNDS
    const corners = [
      { x: CAGE_BOUNDS.minX, y: CAGE_BOUNDS.minY },
      { x: CAGE_BOUNDS.minX, y: CAGE_BOUNDS.maxY },
      { x: CAGE_BOUNDS.maxX, y: CAGE_BOUNDS.minY },
      { x: CAGE_BOUNDS.maxX, y: CAGE_BOUNDS.maxY },
    ];
    for (const c of corners) {
      const cx = Math.max(
        PLAYER_COURT_BOUNDS.minX,
        Math.min(PLAYER_COURT_BOUNDS.maxX, c.x)
      );
      const cy = Math.max(
        PLAYER_COURT_BOUNDS.minY,
        Math.min(PLAYER_COURT_BOUNDS.maxY, c.y)
      );
      expect(Math.hypot(c.x - cx, c.y - cy)).toBeLessThan(15.5);
    }

    // 2. Collision/dispossession separation preserves endline positions near x=488 / x=32 with 180-deg symmetry
    const endCarrierH = { x: 472, y: 195 };
    const endCarrierVelH = { vx: 2.0, vy: 0 };
    const endDefH = { x: 488, y: 195 };
    const endDefVelH = { vx: 0, vy: 0 };
    const endColH = resolveCarrierFrontalCollision({
      carrierSide: 'home',
      carrierPos: endCarrierH,
      carrierVel: endCarrierVelH,
      defPos: endDefH,
      defVel: endDefVelH,
      minDist: 22,
    });
    expect(endColH.blockedFrontally).toBe(true);
    expect(endDefH.x).toBeGreaterThan(480);

    const endCarrierA = rot180({ x: 472, y: 195 });
    const endCarrierVelA = negVel({ vx: 2.0, vy: 0 });
    const endDefA = rot180({ x: 488, y: 195 });
    const endDefVelA = { vx: 0, vy: 0 };
    resolveCarrierFrontalCollision({
      carrierSide: 'away',
      carrierPos: endCarrierA,
      carrierVel: endCarrierVelA,
      defPos: endDefA,
      defVel: endDefVelA,
      minDist: 22,
    });
    expect(endDefA.x).toBeLessThan(40);
    expect(endDefA.x).toBeCloseTo(520 - endDefH.x, 5);
    expect(endCarrierA.x).toBeCloseTo(520 - endCarrierH.x, 5);

    const dispDefH = { x: 486, y: 195 };
    resolveFrontalDispossession({
      carrierSide: 'home',
      carrierPos: { x: 472, y: 195 },
      carrierVel: { vx: 2.0, vy: 0 },
      defPos: dispDefH,
      defVel: { vx: 0, vy: 0 },
      stepCounter: 2,
    });
    expect(dispDefH.x).toBeGreaterThan(485);

    const dispDefA = rot180({ x: 486, y: 195 });
    resolveFrontalDispossession({
      carrierSide: 'away',
      carrierPos: rot180({ x: 472, y: 195 }),
      carrierVel: negVel({ vx: 2.0, vy: 0 }),
      defPos: dispDefA,
      defVel: { vx: 0, vy: 0 },
      stepCounter: 2,
    });
    expect(dispDefA.x).toBeCloseTo(520 - dispDefH.x, 5);

    // 3. selectLooseBallChaserSlot keeps GK out of wide endline chases, allows GK inside the box, with 180-deg parity
    const wideEndBall = { x: 491, y: 195 };
    const awayCornerTeam = [
      { x: 486, y: 175 }, // GK very close to wide corner ball, outside box Y threshold
      { x: 468, y: 188 }, // closest outfielder
      { x: 410, y: 120 },
      { x: 400, y: 70 },
      { x: 350, y: 150 },
    ];
    const awayWideSlot = selectLooseBallChaserSlot({
      side: 'away',
      ballPos: wideEndBall,
      looseTarget: wideEndBall,
      ownPositions: awayCornerTeam,
      looseGraceSide: 'home',
      looseGraceSlot: 1,
      looseGraceSecs: 0,
    });
    expect(awayWideSlot).toBe(1);

    const homeWideBall = rot180(wideEndBall);
    const homeWideSlot = selectLooseBallChaserSlot({
      side: 'home',
      ballPos: homeWideBall,
      looseTarget: homeWideBall,
      ownPositions: awayCornerTeam.map(rot180),
      looseGraceSide: 'away',
      looseGraceSlot: 1,
      looseGraceSecs: 0,
    });
    expect(homeWideSlot).toBe(awayWideSlot);

    const boxBallAway = { x: 465, y: 135 };
    const boxTeamAway = [
      { x: 472, y: 132 }, // GK inside box closest to ball
      { x: 430, y: 185 },
      { x: 410, y: 120 },
      { x: 400, y: 70 },
      { x: 350, y: 150 },
    ];
    const awayBoxSlot = selectLooseBallChaserSlot({
      side: 'away',
      ballPos: boxBallAway,
      looseTarget: boxBallAway,
      ownPositions: boxTeamAway,
      looseGraceSide: 'home',
      looseGraceSlot: 1,
      looseGraceSecs: 0,
    });
    expect(awayBoxSlot).toBe(0);

    const boxBallHome = rot180(boxBallAway);
    const homeBoxSlot = selectLooseBallChaserSlot({
      side: 'home',
      ballPos: boxBallHome,
      looseTarget: boxBallHome,
      ownPositions: boxTeamAway.map(rot180),
      looseGraceSide: 'away',
      looseGraceSlot: 1,
      looseGraceSecs: 0,
    });
    expect(homeBoxSlot).toBe(0);

    // 4. computeFrontalEscapeTarget pivots away from bottom corner & defender with exact 180-deg symmetry
    const escHome = computeFrontalEscapeTarget({
      carrierSide: 'home',
      carrierPos: { x: 90, y: 215 },
      defPos: { x: 108, y: 205 },
      stepCounter: 4,
    });
    expect(escHome.y).toBeLessThan(200);
    expect(escHome.x).toBeGreaterThanOrEqual(PLAYER_COURT_BOUNDS.minX);
    expect(escHome.x).toBeLessThanOrEqual(PLAYER_COURT_BOUNDS.maxX);
    expect(escHome.y).toBeGreaterThanOrEqual(PLAYER_COURT_BOUNDS.minY);
    expect(escHome.y).toBeLessThanOrEqual(PLAYER_COURT_BOUNDS.maxY);

    const escAway = computeFrontalEscapeTarget({
      carrierSide: 'away',
      carrierPos: rot180({ x: 90, y: 215 }),
      defPos: rot180({ x: 108, y: 205 }),
      stepCounter: 4,
    });
    expect(escAway.x).toBeCloseTo(520 - escHome.x, 5);
    expect(escAway.y).toBeCloseTo(260 - escHome.y, 5);

    const escCenterH = computeFrontalEscapeTarget({
      carrierSide: 'home',
      carrierPos: { x: 240, y: 130 },
      defPos: { x: 256, y: 130 },
      stepCounter: 4,
    });
    const escCenterA = computeFrontalEscapeTarget({
      carrierSide: 'away',
      carrierPos: rot180({ x: 240, y: 130 }),
      defPos: rot180({ x: 256, y: 130 }),
      stepCounter: 4,
    });
    expect(escCenterA.x).toBeCloseTo(520 - escCenterH.x, 5);
    expect(escCenterA.y).toBeCloseTo(260 - escCenterH.y, 5);
  });

  it('filters pre-scripted play-by-play filler from live bubbles and formats goals/saves using real pitch actors', () => {
    expect(isLiveMatchSystemLog("01' - Kickoff! 1-1-2-1 vs Aurora FC")).toBe(true);
    expect(isLiveMatchSystemLog("03' - [BOSS PERK ALERT] High-press trigger")).toBe(true);
    expect(isLiveMatchSystemLog("04' - ⚡ FRESH BOUNCE: Rested squad")).toBe(true);
    expect(isLiveMatchSystemLog("05' - 🎯 DILEMMA EDGE: Quick start")).toBe(true);
    expect(isLiveMatchSystemLog("46' - [HALFTIME ADJUSTMENT] Switched to 1-2-2")).toBe(true);
    expect(isLiveMatchSystemLog("45' - HALFTIME WHISTLE: Score stands 1 - 0.")).toBe(true);
    expect(isLiveMatchSystemLog("90' - FULL TIME [WIN]: 2 - 1")).toBe(true);

    expect(
      isLiveMatchSystemLog("14' - Midfield edge won by Nakamura (62 vs 58).")
    ).toBe(false);
    expect(
      isLiveMatchSystemLog("22' - Sharp combination frees Giannini in the final third.")
    ).toBe(false);
    expect(
      isLiveMatchSystemLog("54' - Nakamura threads crisp second-half passes through the press.")
    ).toBe(false);
    expect(
      isLiveMatchSystemLog("78' - Halftime tweak pays off! Your 5-a-side unit outscores Aurora FC 2-0.")
    ).toBe(false);
    expect(
      isLiveMatchSystemLog("84' - Costa & Keeper absorb a frantic late surge.")
    ).toBe(false);

    expect(
      formatLiveScheduledShotBubble({
        outcome: 'home_goal',
        minute: 21,
        atkSide: 'home',
        shooterName: '#10 Giannini',
        homeGkName: '#1 Takahashi',
        oppTeamName: 'Aurora FC',
        liveGoalsFor: 2,
        liveGoalsAgainst: 1,
      })
    ).toBe("21' - ⚽ GOAL! #10 Giannini buries the finish! (2-1)");

    expect(
      formatLiveScheduledShotBubble({
        outcome: 'opp_goal',
        minute: 34,
        atkSide: 'away',
        shooterName: 'Aurora FC',
        homeGkName: '#1 Takahashi',
        oppTeamName: 'Aurora FC',
        liveGoalsFor: 2,
        liveGoalsAgainst: 2,
      })
    ).toBe("34' - 🚨 OPP GOAL! Aurora FC finds the net! (2-2)");

    expect(
      formatLiveScheduledShotBubble({
        outcome: 'save',
        minute: 39,
        atkSide: 'home',
        shooterName: '#9 Soares',
        homeGkName: '#1 Takahashi',
        oppTeamName: 'Aurora FC',
        liveGoalsFor: 2,
        liveGoalsAgainst: 2,
      })
    ).toBe("39' - 🧤 #9 Soares's strike is turned away by the Aurora FC keeper!");

    expect(
      formatLiveScheduledShotBubble({
        outcome: 'save',
        minute: 42,
        atkSide: 'away',
        shooterName: 'Aurora FC',
        homeGkName: '#1 Takahashi',
        oppTeamName: 'Aurora FC',
        liveGoalsFor: 2,
        liveGoalsAgainst: 2,
      })
    ).toBe("42' - 🧤 #1 Takahashi denies a close-range effort from Aurora FC!");
  });
});

describe('Personal player stats & box-score helpers', () => {
  const makeOutfield = (
    id: string,
    name: string,
    pos: 'DEF' | 'MID' | 'FWD',
    overrides: Partial<OutfieldPlayer> = {}
  ): OutfieldPlayer => ({
    id,
    name,
    shirtNumber: pos === 'DEF' ? 4 : pos === 'MID' ? 8 : 9,
    position: pos,
    assignedPosition: pos,
    avatarKey: 'default',
    fanbase: 100,
    currentMood: 'composed',
    form: 50,
    status: { stamina: 85, stress: 15, morale: 70 },
    attributes: {
      pace: 60,
      shooting: 60,
      passing: 60,
      defending: 60,
      physical: 60,
    },
    ...overrides,
  });

  const makeGk = (
    id: string,
    name: string,
    overrides: Partial<GoalkeeperPlayer> = {}
  ): GoalkeeperPlayer => ({
    id,
    name,
    shirtNumber: 1,
    position: 'GK',
    assignedPosition: 'GK',
    avatarKey: 'default',
    fanbase: 100,
    currentMood: 'composed',
    form: 50,
    status: { stamina: 90, stress: 10, morale: 75 },
    attributes: {
      reflexes: 62,
      handling: 60,
      positioning: 64,
      aerial: 58,
    },
    ...overrides,
  });

  it('builds personal slot profiles reflecting attributes, traits, and condition penalties', () => {
    const baseAnchors = [
      { role: 'GK' as const, defX: 36, midX: 44, atkX: 56, y: 130, player: makeGk('gk1', 'Aoi Mori', { traits: [{ id: 'sweeper_keeper', name: 'Sweeper Keeper', icon: '🧤', summary: '' }] }) },
      { role: 'DEF' as const, defX: 92, midX: 154, atkX: 228, y: 130, player: makeOutfield('d1', 'Mei Sato', 'DEF', { traits: [{ id: 'brick_wall', name: 'Brick Wall', icon: '🧱', summary: '' }] }) },
      { role: 'MID' as const, defX: 146, midX: 254, atkX: 344, y: 28, player: makeOutfield('m1', 'Nara Lin', 'MID', { traits: [{ id: 'deep_playmaker', name: 'Deep Playmaker', icon: '🎯', summary: '' }, { id: 'turbo_engine', name: 'Turbo Engine', icon: '⚡', summary: '' }], form: 100 }) },
      { role: 'MID' as const, defX: 146, midX: 254, atkX: 344, y: 232, player: makeOutfield('m2', 'Mara Laurent', 'MID', { assignedPosition: 'DEF' }) },
      { role: 'FWD' as const, defX: 228, midX: 364, atkX: 416, y: 130, player: makeOutfield('f1', 'Gio Silva', 'FWD', { traits: [{ id: 'clinical_finisher', name: 'Clinical Finisher', icon: '🔥', summary: '' }, { id: 'clutch_leader', name: 'Clutch Leader', icon: '👑', summary: '' }], injuryWeeksRemaining: 2 }) },
    ];
    const zones = { attack: 55, midfield: 55, defense: 55, pace: 55 };
    const homeProfs = buildPitchSlotProfiles({ side: 'home', anchors: baseAnchors, zones });
    const awayProfs = buildPitchSlotProfiles({
      side: 'away',
      anchors: baseAnchors.map(({ role, defX, midX, atkX, y }) => ({ role, defX, midX, atkX, y })),
      zones,
    });

    expect(homeProfs).toHaveLength(5);
    expect(awayProfs).toHaveLength(5);
    expect(homeProfs[0]!.reflexes).toBe(67);
    expect(homeProfs[1]!.defending).toBe(65);
    expect(homeProfs[2]!.staminaDrainMult).toBe(0.78);
    expect(homeProfs[2]!.passing).toBeGreaterThan(68);
    expect(homeProfs[3]!.conditionMult).toBeCloseTo(0.82, 2);
    expect(homeProfs[4]!.conditionMult).toBeCloseTo(0.68, 2);
    expect(homeProfs[4]!.shooting).toBeLessThan(67 * 0.72);
    expect(awayProfs[0]!.reflexes).toBeGreaterThan(awayProfs[4]!.reflexes);
    expect(awayProfs[4]!.shooting).toBeGreaterThan(awayProfs[1]!.shooting);
  });

  it('scales reception cooldown by receiver passing and close-marking defending', () => {
    const baseArgs = {
      receiverSlot: 2,
      receiverPos: { x: 240, y: 130 },
      oppPositions: [
        { x: 484, y: 130 },
        { x: 270, y: 130 },
        { x: 310, y: 80 },
        { x: 310, y: 180 },
        { x: 200, y: 130 },
      ],
      ownerTactic: 'Balanced' as const,
      defTactic: 'Balanced' as const,
      oneTwoActiveForReceiver: false,
      counterBreakSecs: 0,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      stepCounter: 3,
    };

    const elitePasserCd = computeReceptionDecisionCooldown({
      ...baseArgs,
      receiverPassing: 92,
      markerDefending: 40,
    });
    const pressuredWeakPasserCd = computeReceptionDecisionCooldown({
      ...baseArgs,
      receiverPassing: 25,
      markerDefending: 90,
    });

    expect(elitePasserCd).toBeLessThan(pressuredWeakPasserCd);
  });

  it('breaks near-distance loose ball chaser ties using pace & physical profiles', () => {
    const slowProfile = buildPitchSlotProfiles({
      side: 'home',
      anchors: [
        { role: 'GK', defX: 36, midX: 44, atkX: 56, y: 130, player: makeGk('g', 'GK') },
        { role: 'DEF', defX: 92, midX: 154, atkX: 228, y: 130, player: makeOutfield('slow', 'Slow', 'DEF', { attributes: { pace: 25, shooting: 40, passing: 40, defending: 60, physical: 30 } }) },
        { role: 'MID', defX: 146, midX: 254, atkX: 344, y: 28, player: makeOutfield('fast', 'Fast', 'MID', { attributes: { pace: 95, shooting: 50, passing: 60, defending: 50, physical: 90 } }) },
        { role: 'MID', defX: 146, midX: 254, atkX: 344, y: 232, player: makeOutfield('m2', 'M2', 'MID') },
        { role: 'FWD', defX: 228, midX: 364, atkX: 416, y: 130, player: makeOutfield('f1', 'F1', 'FWD') },
      ],
      zones: { attack: 50, midfield: 50, defense: 50, pace: 50 },
    });

    const winner = selectLooseBallChaserSlot({
      side: 'home',
      ballPos: { x: 250, y: 130 },
      looseTarget: { x: 250, y: 130 },
      ownPositions: [
        { x: 40, y: 130 },
        { x: 220, y: 130 }, // slightly closer in raw px (30px away)
        { x: 284, y: 130 }, // slightly farther (34px away), but much faster + stronger
        { x: 400, y: 220 },
        { x: 420, y: 40 },
      ],
      looseGraceSide: 'away',
      looseGraceSlot: 1,
      looseGraceSecs: 0,
      slotProfiles: slowProfile,
    });

    expect(winner).toBe(2);
  });

  it('computes initial player stat lines and live match ratings cleanly', () => {
    const profs = buildPitchSlotProfiles({
      side: 'home',
      anchors: [
        { role: 'GK', defX: 36, midX: 44, atkX: 56, y: 130, player: makeGk('gk1', 'Aoi Mori') },
        { role: 'DEF', defX: 92, midX: 154, atkX: 228, y: 130, player: makeOutfield('d1', 'Mei Sato', 'DEF') },
        { role: 'MID', defX: 146, midX: 254, atkX: 344, y: 28, player: makeOutfield('m1', 'Nara Lin', 'MID') },
        { role: 'MID', defX: 146, midX: 254, atkX: 344, y: 232, player: makeOutfield('m2', 'Mara Laurent', 'MID') },
        { role: 'FWD', defX: 228, midX: 364, atkX: 416, y: 130, player: makeOutfield('f1', 'Gio Silva', 'FWD') },
      ],
      zones: { attack: 50, midfield: 50, defense: 50, pace: 50 },
    });

    const initial = createInitialHomePlayerStats(profs);
    expect(initial['gk1']!.rating).toBe(6.2);
    expect(initial['f1']!.liveStaminaPct).toBe(85);

    const starForwardRating = computeLivePlayerMatchRating({
      ...initial['f1']!,
      goals: 2,
      assists: 1,
      shots: 4,
      passesCompleted: 12,
      passesAttempted: 14,
      interceptions: 2,
    });
    const sloppyRating = computeLivePlayerMatchRating({
      ...initial['d1']!,
      passesCompleted: 1,
      passesAttempted: 20,
    });

    expect(starForwardRating).toBeGreaterThan(9.0);
    expect(starForwardRating).toBeLessThanOrEqual(10.0);
    expect(sloppyRating).toBe(5.5);
  });

  it('derives distinct Week-1 archetypes, mastery tiers, and symmetric away traits', () => {
    const squadAnchors = [
      { role: 'GK' as const, defX: 36, midX: 44, atkX: 56, y: 130, player: makeGk('gk', 'Nastya Abramovic') },
      { role: 'DEF' as const, defX: 92, midX: 154, atkX: 228, y: 130, player: makeOutfield('def', 'Sofia Varga', 'DEF', { attributes: { pace: 26, shooting: 16, passing: 28, defending: 32, physical: 29 } }) },
      { role: 'MID' as const, defX: 146, midX: 254, atkX: 344, y: 28, player: makeOutfield('mid', 'Nara Giannini', 'MID', { attributes: { pace: 28, shooting: 27, passing: 33, defending: 18, physical: 22 } }) },
      { role: 'FWD' as const, defX: 146, midX: 254, atkX: 344, y: 232, player: makeOutfield('wing', 'Mara Laurent', 'FWD', { attributes: { pace: 31, shooting: 30, passing: 24, defending: 17, physical: 23 } }) },
      { role: 'FWD' as const, defX: 228, midX: 364, atkX: 416, y: 130, player: makeOutfield('st', 'Giovanna Soares', 'FWD', { attributes: { pace: 31, shooting: 32, passing: 24, defending: 14, physical: 25 }, traits: [{ id: 'clinical_finisher', name: 'Clinical Finisher', icon: '⚡', summary: '' }] }) },
    ];
    const zones = { attack: 40, midfield: 40, defense: 40, pace: 40 };
    const homeProfs = buildPitchSlotProfiles({ side: 'home', anchors: squadAnchors, zones });
    const awayProfs = buildPitchSlotProfiles({
      side: 'away',
      anchors: squadAnchors.map(({ role, defX, midX, atkX, y }) => ({ role, defX, midX, atkX, y })),
      zones,
    });

    expect(homeProfs.map((p) => p.archetype)).toEqual([
      'sweeper_keeper',
      'brick_wall',
      'deep_playmaker',
      'turbo_engine',
      'clinical_finisher',
    ]);
    expect(awayProfs[0]!.archetype).toBe('sweeper_keeper');
    expect(awayProfs[1]!.archetype).toBe('brick_wall');
    expect(getSlotTraitTier(homeProfs[1], 'brick_wall')).toBe(1);
    expect(getSlotTraitTier(homeProfs[4], 'clinical_finisher')).toBe(2);
    expect(getSlotTraitTier(homeProfs[2], 'clinical_finisher')).toBe(0);
    expect(TRAIT_VISUAL_META.deep_playmaker.icon).toBe('🎯');
    expect(isClutchMomentActive(38, 1, 2, 0)).toBe(true);
    expect(isClutchMomentActive(20, 1, 0, 1)).toBe(true);
    expect(isClutchMomentActive(20, 1, 2, 0)).toBe(false);
  });

  it('applies finisherTier, playmakerTier, turboTier, and sweeper_keeper behavioral bonuses', () => {
    // 1. Finisher tier expands shot zone range
    const baseShot = evaluateShotZone({
      side: 'home',
      carrierPos: { x: 368, y: 192 },
      isThroughOnGoal: false,
      hasClearShotLane: false,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 38,
      finisherTier: 0,
    });
    const finisherShot = evaluateShotZone({
      side: 'home',
      carrierPos: { x: 368, y: 192 },
      isThroughOnGoal: false,
      hasClearShotLane: false,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 38,
      finisherTier: 2,
    });
    expect(baseShot.inShootingRange).toBe(false);
    expect(finisherShot.inShootingRange).toBe(true);

    // 2. Playmaker tier & clutch state speed up 1-touch release
    const cdBase = computeReceptionDecisionCooldown({
      receiverSlot: 2,
      receiverPos: { x: 250, y: 130 },
      oppPositions: [{ x: 484, y: 130 }, { x: 320, y: 130 }],
      ownerTactic: 'Balanced',
      defTactic: 'Balanced',
      oneTwoActiveForReceiver: false,
      counterBreakSecs: 0,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      stepCounter: 1,
      playmakerTier: 0,
      clutchActive: false,
    });
    const cdMaestroClutch = computeReceptionDecisionCooldown({
      receiverSlot: 2,
      receiverPos: { x: 250, y: 130 },
      oppPositions: [{ x: 484, y: 130 }, { x: 320, y: 130 }],
      ownerTactic: 'Balanced',
      defTactic: 'Balanced',
      oneTwoActiveForReceiver: false,
      counterBreakSecs: 0,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      stepCounter: 1,
      playmakerTier: 2,
      clutchActive: true,
    });
    expect(cdMaestroClutch).toBeLessThan(cdBase - 0.1);

    // 3. Playmaker boosts progressive line-breaking pass score
    const passArgs = {
      side: 'home' as const,
      passerPos: { x: 180, y: 130 },
      receiverSlot: 4,
      receiverPos: { x: 310, y: 120 },
      isSpacePass: true,
      oppPositions: [
        { x: 484, y: 130 },
        { x: 240, y: 100 },
        { x: 260, y: 170 },
      ],
      atkTactic: 'Balanced' as const,
    };
    const passBase = scorePassCandidate({ ...passArgs, playmakerTier: 0 });
    const passMaestro = scorePassCandidate({ ...passArgs, playmakerTier: 2 });
    expect(passMaestro).toBeGreaterThan(passBase);

    // 4. Turbo Engine boosts forward dribble utility and sprint speed
    const dribbleArgs = {
      side: 'home' as const,
      carrierPos: { x: 220, y: 60 },
      ownPositions: [
        { x: 40, y: 130 },
        { x: 140, y: 130 },
        { x: 220, y: 60 },
        { x: 250, y: 220 },
        { x: 360, y: 160 },
      ],
      oppPositions: [
        { x: 484, y: 130 },
        { x: 270, y: 120 },
        { x: 310, y: 65 },
        { x: 350, y: 190 },
        { x: 410, y: 130 },
      ],
      atkTactic: 'Counter' as const,
      carrierPace: 60,
      markerPace: 55,
    };
    const driBase = evaluateBestDribbleOption({ ...dribbleArgs, turboTier: 0 });
    const driTurbo = evaluateBestDribbleOption({ ...dribbleArgs, turboTier: 2 });
    expect(driTurbo.score).toBeGreaterThan(driBase.score);
    expect(driTurbo.speedMult).toBeGreaterThan(driBase.speedMult);

    // 5. Sweeper Keeper claims loose balls further outside the box
    const archOnlyGkProfiles = buildPitchSlotProfiles({
      side: 'home',
      anchors: [
        { role: 'GK', defX: 36, midX: 44, atkX: 56, y: 130, player: makeGk('gk', 'Keeper') },
        { role: 'DEF', defX: 92, midX: 154, atkX: 228, y: 130, player: makeOutfield('d1', 'Def', 'DEF') },
        { role: 'MID', defX: 146, midX: 254, atkX: 344, y: 28, player: makeOutfield('m1', 'Mid1', 'MID') },
        { role: 'MID', defX: 146, midX: 254, atkX: 344, y: 232, player: makeOutfield('m2', 'Mid2', 'MID') },
        { role: 'FWD', defX: 228, midX: 364, atkX: 416, y: 130, player: makeOutfield('f1', 'Fwd', 'FWD') },
      ],
      zones: { attack: 50, midfield: 50, defense: 50, pace: 50 },
    });
    const masteryGkProfiles = buildPitchSlotProfiles({
      side: 'home',
      anchors: [
        { role: 'GK', defX: 36, midX: 44, atkX: 56, y: 130, player: makeGk('gk', 'Keeper', { traits: [{ id: 'sweeper_keeper', name: 'Sweeper Keeper', icon: '🧤', summary: '' }] }) },
        { role: 'DEF', defX: 92, midX: 154, atkX: 228, y: 130, player: makeOutfield('d1', 'Def', 'DEF') },
        { role: 'MID', defX: 146, midX: 254, atkX: 344, y: 28, player: makeOutfield('m1', 'Mid1', 'MID') },
        { role: 'MID', defX: 146, midX: 254, atkX: 344, y: 232, player: makeOutfield('m2', 'Mid2', 'MID') },
        { role: 'FWD', defX: 228, midX: 364, atkX: 416, y: 130, player: makeOutfield('f1', 'Fwd', 'FWD') },
      ],
      zones: { attack: 50, midfield: 50, defense: 50, pace: 50 },
    });
    const sweepPos = [
      { x: 106, y: 130 },
      { x: 152, y: 130 },
      { x: 240, y: 40 },
      { x: 240, y: 220 },
      { x: 350, y: 130 },
    ];
    const baseGkChaser = selectLooseBallChaserSlot({
      side: 'home',
      ballPos: { x: 124, y: 130 },
      looseTarget: { x: 124, y: 130 },
      ownPositions: sweepPos,
      looseGraceSide: 'away',
      looseGraceSlot: 1,
      looseGraceSecs: 0,
      slotProfiles: archOnlyGkProfiles,
    });
    const masterySweepChaser = selectLooseBallChaserSlot({
      side: 'home',
      ballPos: { x: 124, y: 130 },
      looseTarget: { x: 124, y: 130 },
      ownPositions: sweepPos,
      looseGraceSide: 'away',
      looseGraceSlot: 1,
      looseGraceSecs: 0,
      slotProfiles: masteryGkProfiles,
    });
    expect(baseGkChaser).toBe(1);
    expect(masterySweepChaser).toBe(0);
  });

  it('scales character pitch personalities with trained stats and story chapters while preserving 180° symmetry', () => {
    const baseNara = makeOutfield('player_02', 'Nara Giannini', 'MID', {
      attributes: { pace: 35, shooting: 30, passing: 34, defending: 30, physical: 28 },
    });
    const trainedNara = makeOutfield('player_02', 'Nara Giannini', 'MID', {
      attributes: { pace: 48, shooting: 40, passing: 64, defending: 42, physical: 38 },
    });
    const naraEarly = resolvePlayerPitchPersonality(baseNara, []);
    const naraTrained = resolvePlayerPitchPersonality(trainedNara, []);
    const naraCh3 = resolvePlayerPitchPersonality(trainedNara, ['story_nara_pivot']);

    // Training passing visibly softens Nara's early press hesitation even before Ch. 3
    expect(naraEarly.pressComposureDelta).toBeLessThan(0);
    expect(naraTrained.pressComposureDelta).toBeGreaterThan(
      naraEarly.pressComposureDelta
    );
    expect(naraTrained.pressComposureDelta).toBeLessThan(0);
    // Chapter 3 flips Nara into calm 1-touch composure
    expect(naraCh3.pressComposureDelta).toBeGreaterThan(0);
    expect(naraCh3.progressivePassBias).toBeGreaterThan(
      naraEarly.progressivePassBias
    );

    // Sofia shows Ch. 2 "playing not to break" dip and Ch. 3 tailored recovery
    const baseSofia = makeOutfield('player_03', 'Sofia Varga', 'DEF', {
      attributes: { pace: 35, shooting: 26, passing: 36, defending: 40, physical: 38 },
    });
    const sofiaEarly = resolvePlayerPitchPersonality(baseSofia, []);
    const sofiaCh2 = resolvePlayerPitchPersonality(baseSofia, [
      'story_sofia_ch2_nobody_checks',
    ]);
    const sofiaCh3 = resolvePlayerPitchPersonality(baseSofia, [
      'story_sofia_ch2_nobody_checks',
      'story_sofia_ch3_tailored',
    ]);
    expect(sofiaCh2.clearanceCautiousness).toBeGreaterThan(
      sofiaEarly.clearanceCautiousness
    );
    expect(sofiaCh2.progressivePassBias).toBeLessThan(
      sofiaEarly.progressivePassBias
    );
    expect(sofiaCh3.progressivePassBias).toBeGreaterThan(0);
    expect(sofiaCh3.clearanceCautiousness).toBeLessThan(
      sofiaEarly.clearanceCautiousness
    );

    // Mara softens selfish box habits with passing training, then turns team-first in Ch. 3
    const baseMara = makeOutfield('player_04', 'Mara Laurent', 'FWD', {
      attributes: { pace: 42, shooting: 45, passing: 32, defending: 24, physical: 34 },
    });
    const trainedMara = makeOutfield('player_04', 'Mara Laurent', 'FWD', {
      attributes: { pace: 55, shooting: 62, passing: 60, defending: 34, physical: 44 },
    });
    const maraEarly = resolvePlayerPitchPersonality(baseMara, []);
    const maraTrained = resolvePlayerPitchPersonality(trainedMara, []);
    const maraCh3 = resolvePlayerPitchPersonality(trainedMara, [
      'story_mara_ch3_lindqvist',
    ]);
    expect(maraEarly.extraPassWillingness).toBeLessThan(0);
    expect(maraTrained.extraPassWillingness).toBeGreaterThan(
      maraEarly.extraPassWillingness
    );
    expect(maraCh3.extraPassWillingness).toBeGreaterThan(0);

    // Exact 180° symmetry for personality-biased scoring helpers
    const mirror = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const homeCarrier = { x: 250, y: 92 };
    const homeRecv = { x: 342, y: 170 };
    const homeOpp = [
      { x: 494, y: 130 },
      { x: 295, y: 100 },
      { x: 350, y: 80 },
      { x: 390, y: 165 },
      { x: 210, y: 150 },
    ];
    const homeScore = scorePassCandidate({
      side: 'home',
      passerPos: homeCarrier,
      receiverSlot: 2,
      receiverPos: homeRecv,
      oppPositions: homeOpp,
      atkTactic: 'Balanced',
      progressivePassBias: 10,
      partnerAffinitySlot: 2,
      partnerAffinityBonus: 10,
    });
    const awayScore = scorePassCandidate({
      side: 'away',
      passerPos: mirror(homeCarrier),
      receiverSlot: 2,
      receiverPos: mirror(homeRecv),
      oppPositions: homeOpp.map(mirror),
      atkTactic: 'Balanced',
      progressivePassBias: 10,
      partnerAffinitySlot: 2,
      partnerAffinityBonus: 10,
    });
    expect(homeScore).toBeCloseTo(awayScore, 5);

    const homeShot = evaluateShotZone({
      side: 'home',
      carrierPos: { x: 372, y: 120 },
      isThroughOnGoal: false,
      hasClearShotLane: true,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 36,
      shotAggression: 8,
    });
    const awayShot = evaluateShotZone({
      side: 'away',
      carrierPos: mirror({ x: 372, y: 120 }),
      isThroughOnGoal: false,
      hasClearShotLane: true,
      hasTightGoalSideMarker: false,
      minGoalSideDefDist: 36,
      shotAggression: 8,
    });
    expect(homeShot).toEqual(awayShot);
  });

  it('keeps early-season Giovanna and Mara camping high and lazy on defense, then fades out as the run progresses (with 180° symmetry)', () => {
    const baseMara = makeOutfield('player_04', 'Mara Laurent', 'FWD', {
      attributes: { pace: 42, shooting: 45, passing: 32, defending: 24, physical: 32 },
    });
    const baseGio = makeOutfield('player_01', 'Giovanna Soares', 'FWD', {
      attributes: { pace: 44, shooting: 43, passing: 33, defending: 24, physical: 30 },
    });

    const maraWk1 = resolvePlayerPitchPersonality(baseMara, [], 1);
    const maraWk5 = resolvePlayerPitchPersonality(baseMara, [], 5);
    const maraCh3 = resolvePlayerPitchPersonality(
      baseMara,
      ['story_mara_ch3_lindqvist'],
      5
    );
    const gioWk1 = resolvePlayerPitchPersonality(baseGio, [], 1);
    const gioCh3 = resolvePlayerPitchPersonality(
      baseGio,
      ['story_gio_ch3_turning_point'],
      5
    );

    expect(maraWk1.attackCampBias).toBeGreaterThan(0.5);
    expect(maraWk1.defensiveWorkrate).toBeLessThan(0.3);
    expect(maraWk1.rivalPlayerId).toBe('player_01');
    expect(maraWk1.rivalPassPenalty).toBeGreaterThan(35);
    expect(maraWk5.attackCampBias).toBeLessThan(maraWk1.attackCampBias);
    expect(maraWk5.defensiveWorkrate).toBeGreaterThan(maraWk1.defensiveWorkrate);
    expect(maraCh3.attackCampBias).toBe(0);
    expect(maraCh3.defensiveWorkrate).toBe(1);
    expect(maraCh3.rivalPassPenalty).toBe(0);
    expect(gioWk1.attackCampBias).toBeGreaterThan(0.45);
    expect(gioWk1.defensiveWorkrate).toBeLessThan(0.35);
    expect(gioWk1.dribbleBias).toBeGreaterThanOrEqual(20);
    expect(gioWk1.rivalPlayerId).toBe('player_04');
    expect(gioWk1.rivalPassPenalty).toBeGreaterThan(35);
    expect(gioCh3.attackCampBias).toBe(0);
    expect(gioCh3.defensiveWorkrate).toBe(1);
    expect(gioCh3.rivalPassPenalty).toBe(0);

    // Reluctant slow defensive tracking still drops back into own half (no halfway wall), just lags & jogs slowly
    const ownArr = [
      { x: 36, y: 130 },
      { x: 110, y: 120 },
      { x: 145, y: 60 },
      { x: 145, y: 200 },
      { x: 260, y: 150 },
    ];
    const oppArr = [
      { x: 484, y: 130 },
      { x: 190, y: 130 },
      { x: 155, y: 70 },
      { x: 155, y: 190 },
      { x: 120, y: 130 },
    ];
    const normalDef = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 4,
      activeRole: 4,
      tactic: 'Balanced',
      ball: { x: 130, y: 120, ownerSlot: 4 },
      atkPositions: oppArr,
      closestDefIdx: 1,
      coverDefIdx: 2,
      centralAtkTarget: oppArr[4]!,
      ballInMiddleCorridor: true,
      ownPos: ownArr[4],
      defensiveWorkrate: 1,
    });
    const lazyDef = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 4,
      activeRole: 4,
      tactic: 'Balanced',
      ball: { x: 130, y: 120, ownerSlot: 4 },
      atkPositions: oppArr,
      closestDefIdx: 1,
      coverDefIdx: 2,
      centralAtkTarget: oppArr[4]!,
      ballInMiddleCorridor: true,
      ownPos: ownArr[4],
      defensiveWorkrate: 0.22,
    });
    expect(lazyDef.targetX).toBeGreaterThan(normalDef.targetX + 20);
    expect(lazyDef.targetX).toBeLessThan(260); // Still drops back into own half to help defend
    expect(lazyDef.speedMult).toBeLessThan(normalDef.speedMult);

    // Rival pass penalty makes Gio/Mara avoid passing to each other when another teammate is open
    const rivalPassScore = scorePassCandidate({
      side: 'home',
      passerPos: { x: 270, y: 90 },
      receiverSlot: 4,
      receiverPos: { x: 350, y: 170 },
      oppPositions: oppArr,
      atkTactic: 'Balanced',
      rivalSlot: 4,
      rivalPassPenalty: 42,
    });
    const normalPassScore = scorePassCandidate({
      side: 'home',
      passerPos: { x: 270, y: 90 },
      receiverSlot: 4,
      receiverPos: { x: 350, y: 170 },
      oppPositions: oppArr,
      atkTactic: 'Balanced',
      rivalSlot: -1,
      rivalPassPenalty: 0,
    });
    expect(normalPassScore - rivalPassScore).toBeCloseTo(42, 4);

    // Exact 180° mirror symmetry for lazy defense
    const mirror = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const lazyDefAway = computeFutsalDefenseTarget({
      side: 'away',
      slotIdx: 4,
      activeRole: 4,
      tactic: 'Balanced',
      ball: { ...mirror({ x: 130, y: 120 }), ownerSlot: 4 },
      atkPositions: oppArr.map(mirror),
      closestDefIdx: 1,
      coverDefIdx: 2,
      centralAtkTarget: mirror(oppArr[4]!),
      ballInMiddleCorridor: true,
      ownPos: mirror(ownArr[4]!),
      defensiveWorkrate: 0.22,
    });
    expect(lazyDefAway.targetX).toBeCloseTo(520 - lazyDef.targetX, 4);
    expect(lazyDefAway.targetY).toBeCloseTo(260 - lazyDef.targetY, 4);

    // High-lingering off-ball attacker stays higher during build-up instead of dropping deep
    const normalBuildUp = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 4,
      activeRole: 4,
      anchorAtkX: 400,
      baseTargetX: 240,
      baseTargetY: 130,
      anchorY: 130,
      tactic: 'Balanced',
      isPivotShape: true,
      ball: { x: 64, y: 130, ownerSlot: 0, mode: 'carry' },
      pos: { x: 260, y: 130 },
      ownPositions: ownArr,
      oppPositions: oppArr,
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 1,
      attackAdvance: 0.2,
      buildUpSecs: 1.0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: -1,
      rotationPhase: 0,
      stepPhase: 0,
      wantScheduledAttackHere: false,
      attackCampBias: 0,
    });
    const lazyBuildUp = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 4,
      activeRole: 4,
      anchorAtkX: 400,
      baseTargetX: 240,
      baseTargetY: 130,
      anchorY: 130,
      tactic: 'Balanced',
      isPivotShape: true,
      ball: { x: 64, y: 130, ownerSlot: 0, mode: 'carry' },
      pos: { x: 260, y: 130 },
      ownPositions: ownArr,
      oppPositions: oppArr,
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 1,
      attackAdvance: 0.2,
      buildUpSecs: 1.0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: -1,
      rotationPhase: 0,
      stepPhase: 0,
      wantScheduledAttackHere: false,
      attackCampBias: 0.62,
    });
    expect(lazyBuildUp.targetX).toBeGreaterThan(320);
    expect(lazyBuildUp.targetX).toBeGreaterThan(normalBuildUp.targetX + 50);

    // Scheduled attack carrier sidesteps around a planted frontal defender instead of bulldozing her
    const carrierPos = { x: 260, y: 130 };
    const plantedDef = { x: 282, y: 130 };
    const schedSidestepHome = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 4,
      activeRole: 4,
      anchorAtkX: 400,
      baseTargetX: 380,
      baseTargetY: 130,
      anchorY: 130,
      tactic: 'Balanced',
      isPivotShape: true,
      ball: { x: 260, y: 130, ownerSlot: 4, mode: 'carry' },
      pos: carrierPos,
      ownPositions: [ownArr[0]!, ownArr[1]!, ownArr[2]!, ownArr[3]!, carrierPos],
      oppPositions: [oppArr[0]!, plantedDef, oppArr[2]!, oppArr[3]!, oppArr[4]!],
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 1,
      attackAdvance: 0.7,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: -1,
      rotationPhase: 0,
      stepPhase: 0,
      wantScheduledAttackHere: true,
    });
    expect(Math.abs(schedSidestepHome.targetY - plantedDef.y)).toBeGreaterThanOrEqual(
      36
    );
  });

  it('triggers one-touch passes and shots with accuracy scatter and exact 180° symmetry', () => {
    const mirror = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const oppBox = [
      { x: 494, y: 130 },
      { x: 350, y: 185 },
      { x: 365, y: 65 },
      { x: 320, y: 130 },
      { x: 260, y: 120 },
    ];
    const boxReceiver = { x: 405, y: 122 };
    const otShotHome = evaluateOneTouchWindow({
      side: 'home',
      receiverSlot: 4,
      receiverPos: boxReceiver,
      oppPositions: oppBox,
      oneTwoActiveForReceiver: false,
      pivotLayoffPending: true,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      counterBreakSecs: 0,
      receiverShooting: 72,
      finisherTier: 1,
      roll: 18,
    });
    const otShotAway = evaluateOneTouchWindow({
      side: 'away',
      receiverSlot: 4,
      receiverPos: mirror(boxReceiver),
      oppPositions: oppBox.map(mirror),
      oneTwoActiveForReceiver: false,
      pivotLayoffPending: true,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      counterBreakSecs: 0,
      receiverShooting: 72,
      finisherTier: 1,
      roll: 18,
    });
    expect(otShotHome).toBe('shot');
    expect(otShotAway).toBe('shot');

    const wallReceiver = { x: 260, y: 78 };
    const otPassHome = evaluateOneTouchWindow({
      side: 'home',
      receiverSlot: 2,
      receiverPos: wallReceiver,
      oppPositions: oppBox,
      oneTwoActiveForReceiver: true,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      counterBreakSecs: 0,
      receiverPassing: 68,
      playmakerTier: 1,
      roll: 22,
    });
    const otPassAway = evaluateOneTouchWindow({
      side: 'away',
      receiverSlot: 2,
      receiverPos: mirror(wallReceiver),
      oppPositions: oppBox.map(mirror),
      oneTwoActiveForReceiver: true,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      counterBreakSecs: 0,
      receiverPassing: 68,
      playmakerTier: 1,
      roll: 22,
    });
    expect(otPassHome).toBe('pass');
    expect(otPassAway).toBe('pass');

    // Settled short unpressured pass has 0 variance; one-touch introduces scatter across seeds & mirrors cleanly
    const fromPt = { x: 220, y: 90 };
    const toPt = { x: 270, y: 120 };
    const settled = applyPassExecutionVariance({
      side: 'home',
      from: fromPt,
      to: toPt,
      carrierPassing: 45,
      defDefense: 55,
      minMarkerDist: 65,
      seed: 101,
      isOneTouch: false,
    });
    expect(settled.toX).toBe(toPt.x);
    expect(settled.toY).toBe(toPt.y);

    let otHomeErrs = 0;
    let firstDeviatedHome: { toX: number; toY: number } | null = null;
    let firstDeviatedSeed = -1;
    for (let sd = 1; sd <= 40; sd++) {
      const otVar = applyPassExecutionVariance({
        side: 'home',
        from: fromPt,
        to: toPt,
        carrierPassing: 45,
        defDefense: 55,
        minMarkerDist: 65,
        seed: sd,
        isOneTouch: true,
      });
      if (otVar.toX !== toPt.x || otVar.toY !== toPt.y) {
        otHomeErrs += 1;
        if (!firstDeviatedHome) {
          firstDeviatedHome = { toX: otVar.toX, toY: otVar.toY };
          firstDeviatedSeed = sd;
        }
      }
    }
    expect(otHomeErrs).toBeGreaterThan(0);
    expect(firstDeviatedHome).not.toBeNull();
    const otAwayMatch = applyPassExecutionVariance({
      side: 'away',
      from: mirror(fromPt),
      to: mirror(toPt),
      carrierPassing: 45,
      defDefense: 55,
      minMarkerDist: 65,
      seed: firstDeviatedSeed,
      isOneTouch: true,
    });
    expect(otAwayMatch.toX).toBeCloseTo(520 - firstDeviatedHome!.toX, 4);
    expect(otAwayMatch.toY).toBeCloseTo(260 - firstDeviatedHome!.toY, 4);
  });

  it('prevents early-season Mara/Giovanna rival passes from being overrun by box threat, plays, layoffs, or kickoffs (with 180° symmetry)', () => {
    const mirror = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const baseMara = makeOutfield('player_04', 'Mara Laurent', 'FWD', {
      attributes: { pace: 31, shooting: 30, passing: 24, defending: 17, physical: 23 },
    });
    const baseGio = makeOutfield('player_01', 'Giovanna Soares', 'FWD', {
      attributes: { pace: 31, shooting: 32, passing: 24, defending: 14, physical: 25 },
    });
    const baseNara = makeOutfield('player_02', 'Nara Giannini', 'MID', {
      attributes: { pace: 28, shooting: 27, passing: 33, defending: 18, physical: 22 },
    });
    const baseSofia = makeOutfield('player_03', 'Sofia Varga', 'DEF', {
      attributes: { pace: 26, shooting: 16, passing: 28, defending: 32, physical: 29 },
    });
    const baseNastya = makeGk('player_05', 'Nastya Abramovic', {
      attributes: { reflexes: 33, handling: 30, positioning: 31, aerial: 28 },
    });

    const maraWk1 = resolvePlayerPitchPersonality(baseMara, [], 1);
    const maraCh3 = resolvePlayerPitchPersonality(
      baseMara,
      ['story_mara_ch3_lindqvist'],
      5
    );
    expect(maraWk1.rivalPassPenalty).toBeGreaterThanOrEqual(130);
    expect(maraCh3.rivalPassPenalty).toBe(0);

    // 1. Even with Gio camping wide open in the box + activePlay rupture + 1-2 + weak-side switch,
    // early-season Mara picks Nara (slot 2) instead of Giovanna (slot 3).
    const ownPositions = [
      { x: 46, y: 130 },
      { x: 205, y: 145 }, // Sofia
      { x: 245, y: 68 },  // Nara (deeper than Mara)
      { x: 392, y: 196 }, // Giovanna (camping wide open in box on opposite wing!)
      { x: 295, y: 74 },  // Mara (carrier)
    ];
    const oppPositions = [
      { x: 482, y: 130 },
      { x: 328, y: 92 },
      { x: 342, y: 58 },
      { x: 365, y: 145 },
      { x: 428, y: 130 },
    ];
    const activePlay = {
      type: 'pivot_drop_space_rupture' as const,
      side: 'home' as const,
      elapsedSecs: 1.2,
      durationSecs: 2.85,
      phase: 1 as const,
      originSideSign: -1 as const,
      decoySlot: 2,
      ruptureSlot: 3, // Giovanna!
      supportSlot: 1,
    };

    const decEarlyHome = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: ownPositions[4]!,
      openCandidates: [1, 2, 3],
      ownPositions,
      oppPositions,
      atkTactic: 'Balanced',
      carrierPassing: 24,
      carrierShooting: 30,
      carrierPace: 31,
      oneTwoPasserSlot: 3,
      oneTwoSecs: 1.4,
      activePlay,
      rivalSlot: 3,
      rivalPassPenalty: maraWk1.rivalPassPenalty,
    });
    expect(decEarlyHome.targetSlot).not.toBe(3);

    // Exact 180° symmetry for away side
    const decEarlyAway = chooseUtilityPassOrCarry({
      side: 'away',
      carrierPos: mirror(ownPositions[4]!),
      openCandidates: [1, 2, 3],
      ownPositions: ownPositions.map(mirror),
      oppPositions: oppPositions.map(mirror),
      atkTactic: 'Balanced',
      carrierPassing: 24,
      carrierShooting: 30,
      carrierPace: 31,
      oneTwoPasserSlot: 3,
      oneTwoSecs: 1.4,
      activePlay: { ...activePlay, side: 'away' },
      rivalSlot: 3,
      rivalPassPenalty: maraWk1.rivalPassPenalty,
    });
    expect(decEarlyAway.action).toBe(decEarlyHome.action);
    expect(decEarlyAway.targetSlot).toBe(decEarlyHome.targetSlot);

    // After Ch. 3 reconciliation (rivalPassPenalty = 0), Mara happily plays Gio through!
    const decReconciled = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: ownPositions[4]!,
      openCandidates: [1, 2, 3],
      ownPositions,
      oppPositions,
      atkTactic: 'Balanced',
      carrierPassing: 55,
      carrierShooting: 55,
      carrierPace: 55,
      oneTwoPasserSlot: 3,
      oneTwoSecs: 1.4,
      activePlay,
      rivalSlot: 3,
      rivalPassPenalty: maraCh3.rivalPassPenalty,
    });
    expect(decReconciled.action).toBe('pass');
    expect(decReconciled.targetSlot).toBe(3);

    // 2. When ONLY rival (slot 3) is open, Mara prefers to carry/dribble instead of passing to Gio
    const onlyRivalDec = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: ownPositions[4]!,
      openCandidates: [3],
      ownPositions,
      oppPositions,
      atkTactic: 'Balanced',
      carrierPassing: 24,
      carrierShooting: 30,
      carrierPace: 31,
      rivalSlot: 3,
      rivalPassPenalty: maraWk1.rivalPassPenalty,
    });
    expect(onlyRivalDec.action).toBe('carry');
    expect(onlyRivalDec.targetSlot).toBeNull();

    // 3. Pivot layoff respects rival avoidance (does not lay off to Giovanna)
    const pivotPos = [
      { x: 46, y: 130 },
      { x: 260, y: 130 },
      { x: 350, y: 62 },  // Nara
      { x: 360, y: 190 }, // Giovanna
      { x: 398, y: 130 }, // Mara holding pivot
    ];
    const pivotOpp = [
      { x: 482, y: 130 },
      { x: 414, y: 130 },
      { x: 390, y: 66 },
      { x: 395, y: 205 },
      { x: 310, y: 130 },
    ];
    const layoffEarly = chooseUtilityPassOrCarry({
      side: 'home',
      carrierPos: pivotPos[4]!,
      openCandidates: [2, 3],
      ownPositions: pivotPos,
      oppPositions: pivotOpp,
      atkTactic: 'Balanced',
      isPivotLayoff: true,
      rivalSlot: 3,
      rivalPassPenalty: maraWk1.rivalPassPenalty,
    });
    expect(layoffEarly.targetSlot).toBe(2);

    // 4. Box extra pass skips rival even when rival is wide open at the far post (with 180° symmetry)
    const boxOwn = [
      { x: 46, y: 130 },
      { x: 240, y: 130 },
      { x: 270, y: 80 },  // Nara outside box
      { x: 412, y: 174 }, // Giovanna wide open far-post tap-in!
      { x: 396, y: 64 },  // Mara wide right
    ];
    const boxOpp = [
      { x: 482, y: 130 },
      { x: 422, y: 84 },
      { x: 350, y: 120 },
      { x: 330, y: 185 },
      { x: 290, y: 130 },
    ];
    const boxPassEarly = findBoxExtraPassSlot({
      side: 'home',
      carrierSlot: 4,
      carrierPos: boxOwn[4]!,
      ownPositions: boxOwn,
      oppPositions: boxOpp,
      rivalSlot: 3,
      rivalPassPenalty: maraWk1.rivalPassPenalty,
    });
    expect(boxPassEarly).toBeNull();

    const boxPassEarlyAway = findBoxExtraPassSlot({
      side: 'away',
      carrierSlot: 4,
      carrierPos: mirror(boxOwn[4]!),
      ownPositions: boxOwn.map(mirror),
      oppPositions: boxOpp.map(mirror),
      rivalSlot: 3,
      rivalPassPenalty: maraWk1.rivalPassPenalty,
    });
    expect(boxPassEarlyAway).toBeNull();

    const boxPassReconciled = findBoxExtraPassSlot({
      side: 'home',
      carrierSlot: 4,
      carrierPos: boxOwn[4]!,
      ownPositions: boxOwn,
      oppPositions: boxOpp,
      rivalSlot: 3,
      rivalPassPenalty: maraCh3.rivalPassPenalty,
    });
    expect(boxPassReconciled?.slot).toBe(3);

    // 5. Kickoff receiver avoids Mara (slot 4) passing directly to Giovanna (slot 2) in 1-2-1-1
    const profiles1211Wk1 = buildPitchSlotProfiles({
      side: 'home',
      anchors: [
        { role: 'GK', defX: 36, midX: 44, atkX: 54, y: 130, player: baseNastya },
        { role: 'DEF', defX: 96, midX: 162, atkX: 236, y: 74, player: baseSofia },
        { role: 'DEF', defX: 96, midX: 162, atkX: 236, y: 186, player: baseGio },
        { role: 'MID', defX: 162, midX: 266, atkX: 344, y: 130, player: baseNara },
        { role: 'FWD', defX: 228, midX: 362, atkX: 414, y: 130, player: baseMara },
      ],
      zones: { attack: 35, midfield: 35, defense: 35, pace: 35 },
      seenStorySceneIds: [],
      week: 1,
    });
    expect(pickKickoffReceiverSlot(profiles1211Wk1, 4)).toBe(3); // Nara, not Gio!

    const profiles1211Ch3 = buildPitchSlotProfiles({
      side: 'home',
      anchors: [
        { role: 'GK', defX: 36, midX: 44, atkX: 54, y: 130, player: baseNastya },
        { role: 'DEF', defX: 96, midX: 162, atkX: 236, y: 74, player: baseSofia },
        { role: 'DEF', defX: 96, midX: 162, atkX: 236, y: 186, player: baseGio },
        { role: 'MID', defX: 162, midX: 266, atkX: 344, y: 130, player: baseNara },
        { role: 'FWD', defX: 228, midX: 362, atkX: 414, y: 130, player: baseMara },
      ],
      zones: { attack: 55, midfield: 55, defense: 55, pace: 55 },
      seenStorySceneIds: ['story_mara_ch3_lindqvist'],
      week: 6,
    });
    expect(pickKickoffReceiverSlot(profiles1211Ch3, 4)).toBe(2);
  });

  it('prevents side defenders, silent turnovers, or panic one-touch passes from suppressing clear box shots (with 180° symmetry)', () => {
    const mirror = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    // 1. Defender standing 25px off to the side of a central box shooter does NOT trigger hasTightGoalSideMarker
    const sideOpp = [
      { x: 482, y: 130 },
      { x: 410, y: 155 }, // 25px off to the side, shot lane to goal is completely open
      { x: 340, y: 65 },
      { x: 340, y: 195 },
      { x: 260, y: 130 },
    ];
    const sideHome = isCarrierThroughOnGoal({
      side: 'home',
      carrierPos: { x: 410, y: 130 },
      oppPositions: sideOpp,
    });
    const sideAway = isCarrierThroughOnGoal({
      side: 'away',
      carrierPos: mirror({ x: 410, y: 130 }),
      oppPositions: sideOpp.map(mirror),
    });
    expect(sideHome.hasClearShotLane).toBe(true);
    expect(sideHome.hasTightGoalSideMarker).toBe(false);
    expect(sideAway.hasClearShotLane).toBe(true);
    expect(sideAway.hasTightGoalSideMarker).toBe(false);

    // True goal-side defender 20px directly ahead DOES trigger hasTightGoalSideMarker
    const frontOpp = [
      { x: 482, y: 130 },
      { x: 430, y: 132 },
      { x: 340, y: 65 },
      { x: 340, y: 195 },
      { x: 260, y: 130 },
    ];
    const frontHome = isCarrierThroughOnGoal({
      side: 'home',
      carrierPos: { x: 410, y: 130 },
      oppPositions: frontOpp,
    });
    const frontAway = isCarrierThroughOnGoal({
      side: 'away',
      carrierPos: mirror({ x: 410, y: 130 }),
      oppPositions: frontOpp.map(mirror),
    });
    expect(frontHome.hasTightGoalSideMarker).toBe(true);
    expect(frontAway.hasTightGoalSideMarker).toBe(true);

    // 2. Prime central box reception: high-finishing striker snaps 'shot', while cautious playmaker holds ('none') instead of panic one-touch 'pass'
    const openBoxOpp = [
      { x: 482, y: 130 },
      { x: 376, y: 158 }, // 38px behind/beside shooter — clear goal lane
      { x: 345, y: 60 },
      { x: 345, y: 200 },
      { x: 280, y: 130 },
    ];
    const strikerShotHome = evaluateOneTouchWindow({
      side: 'home',
      receiverSlot: 4,
      receiverPos: { x: 402, y: 130 },
      oppPositions: openBoxOpp,
      oneTwoActiveForReceiver: false,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      counterBreakSecs: 0,
      receiverShooting: 32,
      shotAggression: 12,
      roll: 55,
    });
    const strikerShotAway = evaluateOneTouchWindow({
      side: 'away',
      receiverSlot: 4,
      receiverPos: mirror({ x: 402, y: 130 }),
      oppPositions: openBoxOpp.map(mirror),
      oneTwoActiveForReceiver: false,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      counterBreakSecs: 0,
      receiverShooting: 32,
      shotAggression: 12,
      roll: 55,
    });
    expect(strikerShotHome).toBe('shot');
    expect(strikerShotAway).toBe('shot');

    const cautiousBoxHome = evaluateOneTouchWindow({
      side: 'home',
      receiverSlot: 2,
      receiverPos: { x: 402, y: 130 },
      oppPositions: openBoxOpp,
      oneTwoActiveForReceiver: true,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      counterBreakSecs: 1.5,
      receiverPassing: 68,
      receiverShooting: 24,
      shotAggression: -6,
      roll: 68,
    });
    expect(cautiousBoxHome).toBe('none');

    // 3. computeReceptionDecisionCooldown speeds up on clear box shot vs open midfield
    const clearBoxCd = computeReceptionDecisionCooldown({
      receiverSlot: 4,
      receiverPos: { x: 402, y: 130 },
      oppPositions: openBoxOpp,
      ownerTactic: 'Balanced',
      defTactic: 'Balanced',
      oneTwoActiveForReceiver: false,
      counterBreakSecs: 0,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      hasClearBoxShot: true,
      stepCounter: 5,
    });
    const midfieldCd = computeReceptionDecisionCooldown({
      receiverSlot: 4,
      receiverPos: { x: 200, y: 130 },
      oppPositions: openBoxOpp,
      ownerTactic: 'Balanced',
      defTactic: 'Balanced',
      oneTwoActiveForReceiver: false,
      counterBreakSecs: 0,
      pivotLayoffPending: false,
      isTrapEscape: false,
      isPivotBackToGoal: false,
      hasClearBoxShot: false,
      stepCounter: 5,
    });
    expect(clearBoxCd).toBeLessThanOrEqual(0.18);
    expect(midfieldCd).toBeGreaterThanOrEqual(0.48);
  });

  it('delivers back-passes accurately when the GK pushes up into 4+1 support (180° symmetric)', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    const carrier = { x: 265, y: 185 };
    const pushedGkHome = computeGkAttackBuildUpPos({
      side: 'home',
      baseHomeX: 40,
      ball: { x: carrier.x, y: carrier.y, ownerSlot: 2 },
      attackAdvance: 0.45,
      buildUpSecs: 0,
      gkTouchedInOwnHalf: false,
      defTactic: 'Counter',
    });
    const pushedGkAway = computeGkAttackBuildUpPos({
      side: 'away',
      baseHomeX: 480,
      ball: { ...rot180(carrier), ownerSlot: 2 },
      attackAdvance: 0.45,
      buildUpSecs: 0,
      gkTouchedInOwnHalf: false,
      defTactic: 'Counter',
    });

    expect(pushedGkHome.targetX).toBeGreaterThan(108);
    expect(pushedGkAway.targetX).toBeCloseTo(520 - pushedGkHome.targetX, 5);
    expect(pushedGkAway.targetY).toBeCloseTo(260 - pushedGkHome.targetY, 5);

    const gkTarget = { x: pushedGkHome.targetX, y: pushedGkHome.targetY };
    const dur = computePassFlightDuration(carrier, gkTarget, 1, 'quick');
    const launch = computeBallLaunchVelocity(carrier, gkTarget, dur, 0.72, 115, 480);

    // Simulate ball flight with 0.05s ticks and verify it enters the 15.5px trap zone at gkTarget
    let bx = carrier.x;
    let by = carrier.y;
    let bvx = launch.vx;
    let bvy = launch.vy;
    let trapped = false;
    for (let tick = 0; tick < 20; tick++) {
      const step = stepCageBallPhysics({
        x: bx,
        y: by,
        vx: bvx,
        vy: bvy,
        dt: 0.05,
        frictionPerSec: 0.72,
        wallRestitution: 0.78,
        endWallRestitution: 0.75,
        allowGoalEntry: 'none',
      });
      bx = step.x;
      by = step.y;
      bvx = step.vx;
      bvy = step.vy;
      if (Math.hypot(bx - gkTarget.x, by - gkTarget.y) <= 15.5) {
        trapped = true;
        break;
      }
    }
    expect(trapped).toBe(true);

    // Contrast: if buildUpSecs > 0 were allowed to pull the GK back to x=56 mid-flight,
    // she would run far outside trap range before the ball ever arrives
    const prematureRetreat = computeGkAttackBuildUpPos({
      side: 'home',
      baseHomeX: 40,
      ball: { x: carrier.x, y: carrier.y, ownerSlot: 2 },
      attackAdvance: 0.24,
      buildUpSecs: 1.4,
      gkTouchedInOwnHalf: true,
      defTactic: 'Counter',
    });
    expect(gkTarget.x - prematureRetreat.targetX).toBeGreaterThan(45);
  });

  it('keeps the GK on the central axis in Attacking build-up and prevents retreating when receiving high (180° symmetric)', () => {
    const rot180 = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    // In Attacking tactic with ball in opponent half, GK steps onto the central axis to act as 5th distributor
    const atkGkHome = computeGkAttackBuildUpPos({
      side: 'home',
      baseHomeX: 40,
      ball: { x: 295, y: 195, ownerSlot: 2 },
      attackAdvance: 0.6,
      buildUpSecs: 0,
      gkTouchedInOwnHalf: false,
      atkTactic: 'Attacking',
      defTactic: 'Balanced',
    });
    const atkGkAway = computeGkAttackBuildUpPos({
      side: 'away',
      baseHomeX: 480,
      ball: { ...rot180({ x: 295, y: 195 }), ownerSlot: 2 },
      attackAdvance: 0.6,
      buildUpSecs: 0,
      gkTouchedInOwnHalf: false,
      atkTactic: 'Attacking',
      defTactic: 'Balanced',
    });
    expect(atkGkHome.targetX).toBeGreaterThanOrEqual(115);
    expect(atkGkHome.targetX).toBeLessThanOrEqual(182);
    expect(atkGkHome.targetY).toBeGreaterThanOrEqual(112);
    expect(atkGkHome.targetY).toBeLessThanOrEqual(148);
    expect(atkGkAway.targetX).toBeCloseTo(520 - atkGkHome.targetX, 5);
    expect(atkGkAway.targetY).toBeCloseTo(260 - atkGkHome.targetY, 5);

    // When GK catches a shot in her box (buildUpSecs > 0), she holds at x=56 and does NOT run upfield with the ball
    const saveHoldHome = computeGkAttackBuildUpPos({
      side: 'home',
      baseHomeX: 40,
      ball: { x: 40, y: 130, ownerSlot: 0 },
      attackAdvance: 0.04,
      buildUpSecs: 3.2,
      gkTouchedInOwnHalf: false,
      atkTactic: 'Attacking',
      defTactic: 'Balanced',
    });
    expect(saveHoldHome.targetX).toBe(56);

    // Once GK receives an open-play back-pass up the pitch (even with buildUpSecs > 0 set by the back-pass),
    // she holds on the central axis rather than retreating to x=56
    const holdGkHome = computeGkAttackBuildUpPos({
      side: 'home',
      baseHomeX: 40,
      ball: { x: 145, y: 155, ownerSlot: 0 },
      attackAdvance: 0.6,
      buildUpSecs: 1.2,
      gkTouchedInOwnHalf: true,
      atkTactic: 'Attacking',
      defTactic: 'Balanced',
    });
    const holdGkAway = computeGkAttackBuildUpPos({
      side: 'away',
      baseHomeX: 480,
      ball: { ...rot180({ x: 145, y: 155 }), ownerSlot: 0 },
      attackAdvance: 0.6,
      buildUpSecs: 1.2,
      gkTouchedInOwnHalf: true,
      atkTactic: 'Attacking',
      defTactic: 'Balanced',
    });
    expect(holdGkHome.targetX).toBe(145);
    expect(holdGkHome.targetY).toBeGreaterThanOrEqual(108);
    expect(holdGkHome.targetY).toBeLessThanOrEqual(152);
    expect(holdGkAway.targetX).toBeCloseTo(520 - holdGkHome.targetX, 5);
    expect(holdGkAway.targetY).toBeCloseTo(260 - holdGkHome.targetY, 5);
  });

  it('scales predictive teammate anticipation via squad chemistry with 180-deg symmetry', () => {
    const mirror = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });
    const mirrorVel = (v: { vx: number; vy: number }) => ({
      vx: -v.vx,
      vy: -v.vy,
    });

    // 1. Squad chemistry rewards reconciled playmaking/bonding and penalizes early friction cleanly
    const synAnchors = [
      { role: 'GK' as const, defX: 36, midX: 44, atkX: 56, y: 130 },
      { role: 'DEF' as const, defX: 92, midX: 154, atkX: 228, y: 130 },
      { role: 'MID' as const, defX: 146, midX: 254, atkX: 344, y: 28 },
      { role: 'MID' as const, defX: 146, midX: 254, atkX: 344, y: 232 },
      { role: 'FWD' as const, defX: 228, midX: 364, atkX: 416, y: 130 },
    ];
    const zones55 = { attack: 55, midfield: 55, defense: 55, pace: 55 };
    const awayA = buildPitchSlotProfiles({ side: 'away', anchors: synAnchors, zones: zones55 });
    const awayB = buildPitchSlotProfiles({ side: 'away', anchors: synAnchors, zones: zones55 });
    expect(computeSquadCirculationChemistry(awayA)).toBe(
      computeSquadCirculationChemistry(awayB)
    );

    const mkOutfield = (id: string, pos: 'DEF' | 'MID' | 'FWD', passing: number, defending: number): OutfieldPlayer => ({
      id,
      name: id,
      shirtNumber: 9,
      age: 12,
      position: pos,
      assignedPosition: pos,
      attributes: { pace: 55, shooting: 55, passing, defending, physical: 55 },
      status: { stamina: 88, stress: 15, morale: 75 },
      currentMood: 'composed',
      avatarKey: '',
      form: 60,
      fanbase: 100,
      isCaptain: id === 'player_02',
      captainStats: { confidence: 55, passion: 55, charisma: 55 },
    });
    const mkGk = (id: string): GoalkeeperPlayer => ({
      id,
      name: id,
      shirtNumber: 1,
      age: 12,
      position: 'GK',
      assignedPosition: 'GK',
      attributes: { reflexes: 60, handling: 60, positioning: 60, aerial: 60 },
      status: { stamina: 90, stress: 10, morale: 80 },
      currentMood: 'composed',
      avatarKey: '',
      form: 60,
      fanbase: 100,
      isCaptain: false,
    });

    const wk1Profs = buildPitchSlotProfiles({
      side: 'home',
      anchors: [
        { ...synAnchors[0]!, player: mkGk('player_05') },
        { ...synAnchors[1]!, player: mkOutfield('player_03', 'DEF', 42, 60) },
        { ...synAnchors[2]!, player: mkOutfield('player_02', 'MID', 58, 45) },
        { ...synAnchors[3]!, player: mkOutfield('player_01', 'FWD', 44, 34) },
        { ...synAnchors[4]!, player: mkOutfield('player_04', 'FWD', 40, 32) },
      ],
      zones: zones55,
      seenStorySceneIds: [],
      week: 1,
    });
    const ch3Profs = buildPitchSlotProfiles({
      side: 'home',
      anchors: [
        { ...synAnchors[0]!, player: mkGk('player_05') },
        { ...synAnchors[1]!, player: mkOutfield('player_03', 'DEF', 62, 74) },
        { ...synAnchors[2]!, player: mkOutfield('player_02', 'MID', 78, 62) },
        { ...synAnchors[3]!, player: mkOutfield('player_01', 'FWD', 68, 56) },
        { ...synAnchors[4]!, player: mkOutfield('player_04', 'FWD', 66, 56) },
      ],
      zones: { attack: 72, midfield: 72, defense: 72, pace: 72 },
      seenStorySceneIds: [
        'story_gio_ch3_turning_point',
        'story_mara_ch3_lindqvist',
        'story_nara_pivot',
        'story_sofia_ch3_tailored',
        'story_nastya_ch3_one_word',
      ],
      week: 8,
    });
    const lowChem = computeSquadCirculationChemistry(wk1Profs);
    const highChem = computeSquadCirculationChemistry(ch3Profs);
    expect(highChem).toBeGreaterThan(lowChem);
    expect(getChemistryLookaheadTicks(highChem)).toBeGreaterThan(
      getChemistryLookaheadTicks(lowChem)
    );

    // 2. Predictive assignDynamicAttackZones: runner already sprinting into top Ala claims role 2 early
    //    (exact 180° symmetry between Home & Away)
    const swapOwn = [
      { x: 48, y: 130 },
      { x: 185, y: 120 }, // safety
      { x: 255, y: 140 }, // slot 2 currently central-bottom, but sprinting hard toward top wing!
      { x: 255, y: 120 }, // slot 3 currently central-top, sprinting toward bottom wing!
      { x: 355, y: 130 }, // pivot
    ];
    const swapVel = [
      { vx: 0, vy: 0 },
      { vx: 0, vy: 0 },
      { vx: 1.5, vy: -13 }, // moving fast up toward y=32
      { vx: 1.5, vy: 13 },  // moving fast down toward y=228
      { vx: 0, vy: 0 },
    ];
    const swapBall = { x: 185, y: 120, ownerSlot: 1 };
    const homeRoles = assignDynamicAttackZones({
      side: 'home',
      ownPositions: swapOwn,
      ownVelocities: swapVel,
      chemistry: 0.9,
      ball: swapBall,
      isPivotShape: true,
      formation: '1-1-2-1',
    });
    const awayRoles = assignDynamicAttackZones({
      side: 'away',
      ownPositions: swapOwn.map(mirror),
      ownVelocities: swapVel.map(mirrorVel),
      chemistry: 0.9,
      ball: { ...mirror(swapBall), ownerSlot: 1 },
      isPivotShape: true,
      formation: '1-1-2-1',
    });
    expect(homeRoles[2]).toBe(2); // Top wing claimed by slot 2 moving toward it
    expect(homeRoles[3]).toBe(3); // Bottom wing claimed by slot 3 moving toward it
    expect(awayRoles).toEqual(homeRoles);

    // 3. Predictive computeFutsalAttackTarget avoids where a teammate is arriving & preserves 180° symmetry
    const atkPos = [
      { x: 52, y: 130 },
      { x: 200, y: 125 }, // ball carrier
      { x: 315, y: 105 }, // slot 2 (runner) moving near middle
      { x: 325, y: 165 }, // slot 3 surging up toward (325, 110)
      { x: 392, y: 125 }, // pivot
    ];
    const atkVel = [
      { vx: 0, vy: 0 },
      { vx: 0.5, vy: 0 },
      { vx: 0, vy: 0 },
      { vx: 0, vy: -8 }, // slot 3 moving quickly toward slot 2's top lane!
      { vx: 0, vy: 0 },
    ];
    const oppDef = [
      { x: 472, y: 130 },
      { x: 270, y: 125 },
      { x: 345, y: 58 },
      { x: 345, y: 198 },
      { x: 410, y: 130 },
    ];
    const zeroVel = atkVel.map(() => ({ vx: 0, vy: 0 }));
    const atkStatic = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 2,
      activeRole: 2,
      anchorAtkX: 344,
      baseTargetX: 344,
      baseTargetY: 32,
      anchorY: 32,
      tactic: 'Balanced',
      isPivotShape: true,
      ball: { x: 200, y: 125, ownerSlot: 1, mode: 'carry' },
      pos: atkPos[2]!,
      ownPositions: atkPos,
      ownVelocities: zeroVel,
      chemistry: 0.9,
      oppPositions: oppDef,
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 1,
      attackAdvance: 0.7,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 0,
      rotationPhase: 0,
      stepPhase: 0.5,
      wantScheduledAttackHere: false,
      formation: '1-1-2-1',
    });
    const atkPredictedHome = computeFutsalAttackTarget({
      side: 'home',
      slotIdx: 2,
      activeRole: 2,
      anchorAtkX: 344,
      baseTargetX: 344,
      baseTargetY: 32,
      anchorY: 32,
      tactic: 'Balanced',
      isPivotShape: true,
      ball: { x: 200, y: 125, ownerSlot: 1, mode: 'carry' },
      pos: atkPos[2]!,
      ownPositions: atkPos,
      ownVelocities: atkVel,
      chemistry: 0.9,
      oppPositions: oppDef,
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 1,
      attackAdvance: 0.7,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 0,
      rotationPhase: 0,
      stepPhase: 0.5,
      wantScheduledAttackHere: false,
      formation: '1-1-2-1',
    });
    const atkPredictedAway = computeFutsalAttackTarget({
      side: 'away',
      slotIdx: 2,
      activeRole: 2,
      anchorAtkX: 520 - 344,
      baseTargetX: 520 - 344,
      baseTargetY: 260 - 32,
      anchorY: 260 - 32,
      tactic: 'Balanced',
      isPivotShape: true,
      ball: { ...mirror({ x: 200, y: 125 }), ownerSlot: 1, mode: 'carry' },
      pos: mirror(atkPos[2]!),
      ownPositions: atkPos.map(mirror),
      ownVelocities: atkVel.map(mirrorVel),
      chemistry: 0.9,
      oppPositions: oppDef.map(mirror),
      roleMap: [0, 1, 2, 3, 4],
      closestOppDefIdx: 1,
      attackAdvance: 0.7,
      buildUpSecs: 0,
      counterBreakSecs: 0,
      oneTwoSecs: 0,
      oneTwoPasserSlot: null,
      cutPattern: 'none',
      cutOriginY: 260 - 130,
      overlapBoostSecs: 0,
      lastPasserSlot: 0,
      rotationPhase: 0,
      stepPhase: 0.5,
      wantScheduledAttackHere: false,
      formation: '1-1-2-1',
    });
    expect(atkPredictedHome.speedMult).toBeGreaterThan(atkStatic.speedMult * 0.95);
    expect(atkPredictedAway.targetX).toBeCloseTo(520 - atkPredictedHome.targetX, 4);
    expect(atkPredictedAway.targetY).toBeCloseTo(260 - atkPredictedHome.targetY, 4);

    // 4. Defensive target reservation keeps non-pressing defenders separated (>= 42px) & symmetric
    const defClaimed = [{ x: 140, y: 145 }];
    const defBall = { x: 210, y: 165, ownerSlot: 1 };
    const defHome = computeFutsalDefenseTarget({
      side: 'home',
      slotIdx: 3,
      activeRole: 3,
      tactic: 'Balanced',
      ball: defBall,
      atkPositions: oppDef,
      closestDefIdx: 1,
      coverDefIdx: 2,
      centralAtkTarget: null,
      ballInMiddleCorridor: false,
      formation: '1-1-2-1',
      ownPos: { x: 140, y: 145 },
      claimedDefTargets: defClaimed,
      chemistry: 0.85,
    });
    const defAway = computeFutsalDefenseTarget({
      side: 'away',
      slotIdx: 3,
      activeRole: 3,
      tactic: 'Balanced',
      ball: { ...mirror(defBall), ownerSlot: 1 },
      atkPositions: oppDef.map(mirror),
      closestDefIdx: 1,
      coverDefIdx: 2,
      centralAtkTarget: null,
      ballInMiddleCorridor: false,
      formation: '1-1-2-1',
      ownPos: mirror({ x: 140, y: 145 }),
      claimedDefTargets: defClaimed.map(mirror),
      chemistry: 0.85,
    });
    expect(
      Math.hypot(defHome.targetX - defClaimed[0]!.x, defHome.targetY - defClaimed[0]!.y)
    ).toBeGreaterThanOrEqual(41.5);
    expect(defAway.targetX).toBeCloseTo(520 - defHome.targetX, 4);
    expect(defAway.targetY).toBeCloseTo(260 - defHome.targetY, 4);
  });

  it('resolves symmetric 1v1 feint duels and angles shooting runs away from GK and blockers', () => {
    const mirror = (pt: { x: number; y: number }) => ({
      x: 520 - pt.x,
      y: 260 - pt.y,
    });

    // 1. High-dribble attacker wins 1v1 duel -> defender wrong-footed onto opposite shoulder & symmetric
    const carrierPos = { x: 310, y: 80 };
    const markerPos = { x: 334, y: 86 };
    const dribbleTarget = { x: 364, y: 116 };
    const winHome = resolve1v1FeintDuel({
      side: 'home',
      carrierPos,
      markerPos,
      dribbleTarget,
      carrierPace: 74,
      carrierPassing: 62,
      carrierShooting: 68,
      dribbleBias: 18,
      turboTier: 1,
      markerDefending: 44,
      markerPace: 46,
      markerPhysical: 44,
      stepCounter: 10,
    });
    const winAway = resolve1v1FeintDuel({
      side: 'away',
      carrierPos: mirror(carrierPos),
      markerPos: mirror(markerPos),
      dribbleTarget: mirror(dribbleTarget),
      carrierPace: 74,
      carrierPassing: 62,
      carrierShooting: 68,
      dribbleBias: 18,
      turboTier: 1,
      markerDefending: 44,
      markerPace: 46,
      markerPhysical: 44,
      stepCounter: 10,
    });
    expect(winHome.attackerWins).toBe(true);
    expect(winHome.wrongFootSecs).toBeGreaterThanOrEqual(0.48);
    expect(winHome.wrongFootTarget.y).toBeLessThan(markerPos.y);
    expect(winAway.wrongFootTarget.x).toBeCloseTo(520 - winHome.wrongFootTarget.x, 4);
    expect(winAway.wrongFootTarget.y).toBeCloseTo(260 - winHome.wrongFootTarget.y, 4);

    // 2. Elite defender wins 1v1 read -> zero wrong-foot + tightened tackle threshold bonus
    const defWin = resolve1v1FeintDuel({
      side: 'home',
      carrierPos,
      markerPos,
      dribbleTarget,
      carrierPace: 46,
      carrierPassing: 44,
      carrierShooting: 44,
      markerDefending: 78,
      markerPace: 68,
      markerPhysical: 70,
      brickTier: 2,
      stepCounter: 10,
    });
    expect(defWin.attackerWins).toBe(false);
    expect(defWin.wrongFootSecs).toBe(0);
    expect(defWin.defenderTackleBonusSecs).toBeGreaterThan(0);

    // 3. computeAngledAttackTarget curves away from GK shade & central blocker instead of straight center beeline
    const angled = computeAngledAttackTarget({
      canonPos: { x: 340, y: 120 },
      canonOppArr: [
        { x: 484, y: 112 },
        { x: 396, y: 122 },
        { x: 380, y: 65 },
        { x: 290, y: 80 },
        { x: 280, y: 200 },
      ],
      isThrough1v1: true,
    });
    expect(angled.targetX).toBeGreaterThan(360);
    expect(angled.targetY).toBeGreaterThanOrEqual(150);

    // 4. Isolated 1v1 high-dribble winger chooses forward/angled take-on rather than forced turn_back
    const isolatedTakeOn = evaluateBestDribbleOption({
      side: 'home',
      carrierPos: { x: 280, y: 74 },
      ownPositions: [
        { x: 40, y: 130 },
        { x: 280, y: 74 },
        { x: 185, y: 140 },
        { x: 235, y: 220 },
        { x: 355, y: 195 },
      ],
      oppPositions: [
        { x: 484, y: 130 },
        { x: 308, y: 80 },
        { x: 330, y: 205 },
        { x: 220, y: 195 },
        { x: 180, y: 95 },
      ],
      atkTactic: 'Attacking',
      carrierPace: 68,
      markerPace: 56,
      dribbleBias: 18,
      turboTier: 1,
    });
    expect(isolatedTakeOn.intent).not.toBe('turn_back');
    expect(isolatedTakeOn.targetX).toBeGreaterThan(280);
  });
});
