import { describe, expect, it } from 'vitest';
import {
  gameReducer,
  INITIAL_GAME_STATE,
  type GameState,
} from '../GameStateContext';
import { FACILITY_CATALOG, getScheduledFixtureForWeek } from '../mockData';
import {
  computeSquadZonePreview,
  getRecommendedWeeklyCamp,
  getSquadEnergySummary,
} from '../simulationEngine';
import type { FormationType, SquadCampId, TacticalStyle } from '../types';

type StrategyId =
  | 'optimal_counter'
  | 'balanced_casual'
  | 'one_trick_spam'
  | 'spotlight_chaser'
  | 'auto_sim_only'
  | 'no_scout_rush';

interface SimSummary {
  strategy: StrategyId;
  runs: number;
  qualifiedTourneyPct: number;
  reachedFinalePct: number;
  championPct: number;
  runnerUpPct: number;
  avgLeaguePoints: number;
  avgFinalFunds: number;
  avgCaptainOvr: number;
  avgTraitsUnlocked: number;
  avgFacilitiesBought: number;
  avgShootoutsPlayed: number;
  avgSlumpsPerRun: number;
  avgInjuriesOccurred: number;
}

function pickBestFormation(
  state: GameState,
  oppTactic?: TacticalStyle,
  oppFormation?: FormationType
): FormationType {
  const candidates: FormationType[] = [
    '1-2-2',
    '1-1-2-1',
    '1-2-1-1',
    '1-1-1-2',
  ];
  let best: FormationType = '1-2-2';
  let bestScore = -Infinity;
  for (const f of candidates) {
    const prev = computeSquadZonePreview(
      state.team.players,
      f,
      state.team.tacticalStyle,
      {
        unlockedFacilities: state.team.unlockedFacilities,
        opponentTactic: oppTactic,
        opponentFormation: oppFormation,
        activeMatchPrep: state.activeMatchPrep,
        freshBounce: state.freshBounceActive,
      }
    );
    const score = prev.attack + prev.midfield + prev.defense + prev.pace;
    if (score > bestScore) {
      bestScore = score;
      best = f;
    }
  }
  return best;
}

function runSimulatedCampaign(strategy: StrategyId): {
  finalState: GameState;
  slumps: number;
  injuriesSeen: number;
  shootouts: number;
} {
  let state: GameState = { ...INITIAL_GAME_STATE };
  let slumps = 0;
  let injuriesSeen = 0;
  let shootouts = 0;

  while (state.campaignStatus === 'in_progress' && state.week <= 12) {
    const week = state.week;
    const fixture = getScheduledFixtureForWeek(week);
    const energy = getSquadEnergySummary(state.team.players);

    // Resolve any triggered Captain Event before next turn if pending
    if (state.activeCaptainEvent) {
      const choice = state.activeCaptainEvent.choices[0]!;
      state = gameReducer(state, {
        type: 'RESOLVE_CAPTAIN_EVENT',
        payload: { choiceId: choice.id },
      });
    }

    if (strategy === 'auto_sim_only') {
      state = gameReducer(state, { type: 'COMPLETE_WEEK_TURN' });
      if (state.lastCampOutcome === 'slump') slumps += 1;
      for (const p of state.team.players) {
        if ((p.injuryWeeksRemaining ?? 0) > 0) injuriesSeen += 1;
      }
      if (state.matchHistory[0]?.week === week && state.matchHistory[0]?.penaltyShootout) {
        shootouts += 1;
      }
      continue;
    }

    // 1. Decide Facilities (Optimal unlocks Tier-1 & Tier-2; Casual/Spotlight buy core mid-tier only)
    if (strategy === 'optimal_counter') {
      const priorityIds = [
        'tactical_analysis_suite',
        'strength_gym',
        'medical_rehab_center',
        'sports_science_lab',
        'championship_war_room',
        'training_pitch_2',
        'youth_academy',
      ] as const;
      for (const fid of priorityIds) {
        if (!state.team.unlockedFacilities.includes(fid)) {
          const def = FACILITY_CATALOG.find((f) => f.id === fid);
          if (def && state.team.funds >= def.cost + 2600) {
            state = gameReducer(state, {
              type: 'UNLOCK_FACILITY',
              payload: { facilityId: fid, cost: def.cost },
            });
          }
        }
      }
    } else if (
      strategy === 'balanced_casual' ||
      strategy === 'spotlight_chaser' ||
      strategy === 'one_trick_spam'
    ) {
      const priorityIds = [
        'tactical_analysis_suite',
        'strength_gym',
        'medical_rehab_center',
        'youth_academy',
      ] as const;
      for (const fid of priorityIds) {
        if (!state.team.unlockedFacilities.includes(fid)) {
          const def = FACILITY_CATALOG.find((f) => f.id === fid);
          if (def && state.team.funds >= def.cost + 2800) {
            state = gameReducer(state, {
              type: 'UNLOCK_FACILITY',
              payload: { facilityId: fid, cost: def.cost },
            });
          }
        }
      }
    }

    // 2. Heal injured starters via ¥800 Physio Rehab if playing Optimal/Balanced/Spotlight
    if (strategy !== 'no_scout_rush') {
      for (const p of state.team.players) {
        if ((p.injuryWeeksRemaining ?? 0) > 0 && state.team.funds >= 800) {
          state = gameReducer(state, {
            type: 'HEAL_PLAYER_REHAB',
            payload: { playerId: p.id },
          });
        }
      }
    }

    // 3. Choose 3 Mandatory Training / Recovery Slots across Mon–Fri
    for (let slot = 0; slot < 3; slot++) {
      const slotEnergy = getSquadEnergySummary(state.team.players);
      const unclaimedSpotlights = state.weeklySpotlights.filter(
        (sp) => !(state.usedSpotlightCampIdsThisWeek ?? []).includes(sp.campId)
      );

      let campId: SquadCampId = 'camp_scrimmage';
      if (strategy === 'no_scout_rush') {
        campId = 'camp_attack';
      } else if (strategy === 'one_trick_spam') {
        // Spams only Attack drills while resting cleanly on Slot 3 (tests one-dimensional training)
        campId =
          slot === 2 || slotEnergy.avgStamina < 52
            ? 'camp_recovery'
            : 'camp_attack';
      } else if (strategy === 'spotlight_chaser') {
        const spaSpotlight = unclaimedSpotlights.find(
          (s) => s.campId === 'camp_recovery'
        );
        if (slotEnergy.avgStamina < 48 || slotEnergy.minStamina < 38) {
          campId = 'camp_recovery';
        } else if (spaSpotlight && slotEnergy.avgStamina < 72) {
          campId = 'camp_recovery';
        } else if (unclaimedSpotlights.length > 0) {
          campId = unclaimedSpotlights[0]!.campId;
        } else {
          campId = 'camp_scrimmage';
        }
      } else if (strategy === 'optimal_counter') {
        const currentZones = computeSquadZonePreview(
          state.team.players,
          state.team.formation,
          state.team.tacticalStyle,
          {
            unlockedFacilities: state.team.unlockedFacilities,
            opponentTactic: fixture.favoredTactic,
            opponentFormation: fixture.opponentFormation,
            activeMatchPrep: state.activeMatchPrep,
            freshBounce: state.freshBounceActive,
          }
        );
        if (
          slotEnergy.avgStamina < 55 ||
          slotEnergy.minStamina < 44 ||
          slotEnergy.avgStress > 58 ||
          (slot === 2 && !state.freshBounceActive && slotEnergy.avgStamina < 70)
        ) {
          campId = 'camp_recovery';
        } else {
          campId = getRecommendedWeeklyCamp({
            players: state.team.players,
            ourZones: currentZones,
            opponentZones: fixture.zoneRatings,
            weeklySpotlights: unclaimedSpotlights,
            funds: state.team.funds,
            completedCampsThisWeek: state.completedCampsThisWeek,
          }).campId;
        }
      } else {
        // balanced_casual
        if (slotEnergy.avgStamina < 52) {
          campId = 'camp_recovery';
        } else {
          const rotation: SquadCampId[] = [
            'camp_scrimmage',
            'camp_attack',
            'camp_defense',
            'camp_possession_gk',
          ];
          campId = rotation[((week - 1) * 3 + slot) % rotation.length]!;
        }
      }

      state = gameReducer(state, {
        type: 'SELECT_SQUAD_CAMP',
        payload: { campId },
      });
      state = gameReducer(state, { type: 'RUN_WEEKLY_CAMP' });
      if (state.lastCampOutcome === 'slump') slumps += 1;
      for (const p of state.team.players) {
        if ((p.injuryWeeksRemaining ?? 0) > 0) injuriesSeen += 1;
      }

      // Resolve any triggered Captain Event immediately before the next slot
      if (state.activeCaptainEvent) {
        const choiceIdx = strategy === 'optimal_counter' ? 2 : 0;
        const choice =
          state.activeCaptainEvent.choices[choiceIdx] ??
          state.activeCaptainEvent.choices[0]!;
        state = gameReducer(state, {
          type: 'RESOLVE_CAPTAIN_EVENT',
          payload: { choiceId: choice.id },
        });
      }
    }

    // 4. Optional Scouting
    if (
      strategy === 'optimal_counter' ||
      ((strategy === 'balanced_casual' || strategy === 'spotlight_chaser') &&
        week >= 6)
    ) {
      if (state.team.funds >= 400) {
        state = gameReducer(state, {
          type: 'SCOUT_WEEK_OPPONENT',
          payload: { week },
        });
      }
    }

    // 4b. Optional Matchday Prep Cash Sinks (Optimal buys Video Brief / Cryo-Gel on hard ties)
    if (strategy === 'optimal_counter' && state.activeMatchPrep === 'none') {
      const postCampEnergy = getSquadEnergySummary(state.team.players);
      if (week >= 8 || fixture.bossPerk) {
        if (postCampEnergy.avgStamina < 62 && week < 12 && state.team.funds >= 3200) {
          state = gameReducer(state, {
            type: 'ACTIVATE_MATCH_PREP',
            payload: { prepId: 'cryo_gel' },
          });
        } else if (state.team.funds >= 3200) {
          state = gameReducer(state, {
            type: 'ACTIVATE_MATCH_PREP',
            payload: { prepId: 'video_brief' },
          });
        }
      } else if (week <= 5 && state.team.funds >= 5500) {
        state = gameReducer(state, {
          type: 'ACTIVATE_MATCH_PREP',
          payload: { prepId: 'media_hype' },
        });
      }
    }

    // 5. Pre-Match Tactics & 2-Half Match (Formation RPS + Boss Perk awareness)
    const isScouted = state.scoutedWeeks.includes(week);
    let chosenTactic: TacticalStyle = isScouted
      ? fixture.recommendedCounter
      : strategy === 'no_scout_rush'
        ? 'Attacking'
        : 'Balanced';
    if (
      strategy === 'optimal_counter' &&
      fixture.bossPerk?.id === 'cobra_counter' &&
      chosenTactic === 'Attacking'
    ) {
      chosenTactic = 'Balanced';
    }
    if (strategy === 'optimal_counter' && chosenTactic === 'Attacking') {
      const postCampEnergy = getSquadEnergySummary(state.team.players);
      if (postCampEnergy.avgStamina < 56) {
        chosenTactic =
          fixture.favoredTactic === 'Attacking' ? 'Counter' : 'Balanced';
      }
    }
    const chosenFormation: FormationType =
      strategy === 'optimal_counter'
        ? pickBestFormation(
          state,
          isScouted ? fixture.favoredTactic : undefined,
          isScouted ? fixture.opponentFormation : undefined
        )
        : '1-2-2';

    state = gameReducer(state, {
      type: 'SET_TACTICS',
      payload: { tacticalStyle: chosenTactic, formation: chosenFormation },
    });

    state = gameReducer(state, { type: 'START_HALFTIME_MATCH' });

    const ht = state.halftimeState;
    const trailingOrTiedImportant =
      ht && ht.halftimeGoalsFor <= ht.halftimeGoalsAgainst && week >= 6;
    const useRally =
      strategy === 'optimal_counter' &&
      Boolean(trailingOrTiedImportant) &&
      energy.avgStamina >= 48;

    state = gameReducer(state, {
      type: 'FINISH_HALFTIME_MATCH',
      payload: {
        tactic: chosenTactic,
        formation: chosenFormation,
        captainRally: useRally,
      },
    });

    if (state.matchHistory[0]?.penaltyShootout) {
      shootouts += 1;
    }

    // 6. Advance Week
    state = gameReducer(state, { type: 'ADVANCE_WEEK' });
  }

  return { finalState: state, slumps, injuriesSeen, shootouts };
}

function runMonteCarlo(strategy: StrategyId, runs = 300): SimSummary {
  let qualifiedTourney = 0;
  let reachedFinale = 0;
  let champions = 0;
  let runnerUps = 0;
  let totalPts = 0;
  let totalFunds = 0;
  let totalTraits = 0;
  let totalFacilities = 0;
  let totalShootouts = 0;
  let totalSlumps = 0;
  let totalInjuries = 0;
  let totalCapOvr = 0;

  for (let i = 0; i < runs; i++) {
    const { finalState, slumps, injuriesSeen, shootouts } =
      runSimulatedCampaign(strategy);
    const reachedWeek = finalState.week;
    if (
      reachedWeek > 10 ||
      (reachedWeek === 10 && finalState.campaignStatus !== 'eliminated')
    ) {
      qualifiedTourney += 1;
    }
    if (
      finalState.campaignStatus === 'champion' ||
      finalState.campaignStatus === 'runner_up'
    ) {
      reachedFinale += 1;
    }
    if (finalState.campaignStatus === 'champion') champions += 1;
    if (finalState.campaignStatus === 'runner_up') runnerUps += 1;

    totalPts += finalState.leaguePoints;
    totalFunds += finalState.team.funds;
    totalTraits += finalState.team.players.reduce(
      (s, p) => s + (p.traits?.length ?? 0),
      0
    );
    totalFacilities += finalState.team.unlockedFacilities.length - 1;
    totalShootouts += shootouts;
    totalSlumps += slumps;
    totalInjuries += injuriesSeen;
    const cap = finalState.team.players.find((p) => p.isCaptain);
    const capAvg = cap
      ? 'shooting' in cap.attributes
        ? Math.round(
          (cap.attributes.shooting +
            cap.attributes.pace +
            cap.attributes.passing) /
          3
        )
        : 30
      : 30;
    totalCapOvr += capAvg;
  }

  return {
    strategy,
    runs,
    qualifiedTourneyPct: Math.round((qualifiedTourney / runs) * 100),
    reachedFinalePct: Math.round((reachedFinale / runs) * 100),
    championPct: Math.round((champions / runs) * 100),
    runnerUpPct: Math.round((runnerUps / runs) * 100),
    avgLeaguePoints: Math.round((totalPts / runs) * 10) / 10,
    avgFinalFunds: Math.round(totalFunds / runs),
    avgCaptainOvr: Math.round((totalCapOvr / runs) * 10) / 10,
    avgTraitsUnlocked: Math.round((totalTraits / runs) * 10) / 10,
    avgFacilitiesBought: Math.round((totalFacilities / runs) * 10) / 10,
    avgShootoutsPlayed: Math.round((totalShootouts / runs) * 100) / 100,
    avgSlumpsPerRun: Math.round((totalSlumps / runs) * 100) / 100,
    avgInjuriesOccurred: Math.round((totalInjuries / runs) * 100) / 100,
  };
}

describe('12-Week Campaign Monte Carlo Playability Simulation', () => {
  it('verifies strategy differentiation, economy balance, and progression curve across 300 runs per strategy', () => {
    const optimal = runMonteCarlo('optimal_counter', 300);
    const casual = runMonteCarlo('balanced_casual', 300);
    const oneTrickSpam = runMonteCarlo('one_trick_spam', 300);
    const spotlightChaser = runMonteCarlo('spotlight_chaser', 300);
    const autoSimOnly = runMonteCarlo('auto_sim_only', 300);
    const rush = runMonteCarlo('no_scout_rush', 300);

    console.log('\n=== 12-WEEK MONTE CARLO BALANCE REPORT (300 RUNS EACH) ===');
    console.table([
      optimal,
      casual,
      oneTrickSpam,
      spotlightChaser,
      autoSimOnly,
      rush,
    ]);

    // 1. Optimal tactical management should meaningfully outperform casual, one-trick spamming & no-rest/no-scout play
    expect(optimal.qualifiedTourneyPct).toBeGreaterThan(rush.qualifiedTourneyPct);
    expect(optimal.avgLeaguePoints).toBeGreaterThan(rush.avgLeaguePoints);
    expect(optimal.avgLeaguePoints).toBeGreaterThan(oneTrickSpam.avgLeaguePoints);
    expect(optimal.championPct).toBeGreaterThan(oneTrickSpam.championPct);
    expect(optimal.avgLeaguePoints).toBeGreaterThan(casual.avgLeaguePoints);
    expect(optimal.avgLeaguePoints).toBeGreaterThan(autoSimOnly.avgLeaguePoints);

    // 1b. Mindless one-trick spam should NOT sleepwalk to the championship, and optimal play should be rewarded
    expect(oneTrickSpam.championPct).toBeLessThanOrEqual(12);
    expect(optimal.championPct).toBeGreaterThanOrEqual(30);
    expect(optimal.championPct).toBeGreaterThan(casual.championPct + 15);
    expect(optimal.avgFinalFunds).toBeLessThan(30000);

    // 2. Traits should actually unlock during a 12-week run for smart managers
    expect(optimal.avgTraitsUnlocked).toBeGreaterThanOrEqual(1);

    // 3. No-rest rushing should suffer notably more slumps than energy-managed play
    expect(rush.avgSlumpsPerRun).toBeGreaterThan(optimal.avgSlumpsPerRun);
  }, 20000);
});

