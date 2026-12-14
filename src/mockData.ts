import {
  CaptainEvent,
  CaptainMilestone,
  CourtConditionDefinition,
  CourtConditionId,
  FacilityDefinition,
  FormationType,
  MatchPrepDefinition,
  MatchResult,
  Player,
  PlayerMood,
  PlayerStatus,
  ScheduleTask,
  SeasonPhase,
  SquadCampDefinition,
  TacticalStyle,
  Team,
  WeeklyFixtureDefinition,
} from './types';

export const SQUAD_CAMP_OPTIONS: SquadCampDefinition[] = [
  {
    id: 'camp_attack',
    title: 'Attacking & Finishing Drill',
    subtitle: '🚀 FWD 1.4x • 👍 MID 1.1x • 🔹 DEF/GK 0.6x',
    emoji: '⚽',
    description:
      'High-tempo 1v1 finishing and sprint gates. Attackers surge in Shooting & Pace; Defenders & GK get light transition work.',
    energyCost: 11,
    stressDelta: 5,
    monetaryCost: 113,
    baseFailureRate: 0.04,
    targetSummary: 'FWD/MID Shooting & Pace (+2 Cap Confidence)',
    accentClass:
      'bg-rose-500/15 border-rose-500/60 text-rose-200 shadow-rose-500/15',
  },
  {
    id: 'camp_defense',
    title: 'Defensive Block & Pressing',
    subtitle: '🚀 DEF/GK 1.4x • 👍 MID 1.05x • 🔹 FWD 0.6x',
    emoji: '🛡️',
    description:
      'Compact 2-defender zonal traps, physical shielding, and GK box command. Defenders & GK surge; Forwards get light pressing.',
    energyCost: 11,
    stressDelta: 5,
    monetaryCost: 113,
    baseFailureRate: 0.04,
    targetSummary: 'DEF/GK Defending & Physical (+2 Cap Passion)',
    accentClass:
      'bg-sky-500/15 border-sky-500/60 text-sky-200 shadow-sky-500/15',
  },
  {
    id: 'camp_possession_gk',
    title: 'Playmaking & GK Clinic',
    subtitle: '🚀 MID/GK 1.4x • 👍 FWD/DEF 0.95x',
    emoji: '🎯',
    description:
      'One-touch passing triangles that raise Technique to feed forwards cleanly, paired with GK reflexes.',
    energyCost: 9,
    stressDelta: 4,
    monetaryCost: 100,
    baseFailureRate: 0.03,
    targetSummary: 'Squad Technique (Pass/Build-up) & GK (+2 Cap Charisma)',
    accentClass:
      'bg-indigo-500/15 border-indigo-500/60 text-indigo-200 shadow-indigo-500/15',
  },
  {
    id: 'camp_scrimmage',
    title: 'Full-Throttle 5v5 Scrimmage',
    subtitle: '⚖️ All Roles 1.1x + Form & Full Cap Aura',
    emoji: '🔥',
    description:
      'Demanding full-intensity intra-squad match prep. Every position trains its natural specialty evenly plus Form & full Captaincy growth.',
    energyCost: 13,
    stressDelta: 7,
    monetaryCost: 138,
    baseFailureRate: 0.05,
    targetSummary: 'All Roles + Form +2 & +2 All Cap Stats',
    accentClass:
      'bg-amber-500/15 border-amber-500/60 text-amber-200 shadow-amber-500/15',
  },
  {
    id: 'camp_recovery',
    title: 'Squad Recovery Session',
    subtitle: '+21 Energy • Fresh Bounce • 0% Fail Risk',
    emoji: '🛌',
    description:
      'Cryotherapy, massage, and light film study. Restores fresh legs, arms Sunday Fresh Bounce (+4% Pace, +2% Attack/Defense), and clears burnout.',
    energyCost: -21,
    stressDelta: -16,
    monetaryCost: 0,
    baseFailureRate: 0.0,
    targetSummary: '+21 Stamina, -16 Stress, +5 Form & Fresh Bounce',
    accentClass:
      'bg-emerald-500/15 border-emerald-500/60 text-emerald-200 shadow-emerald-500/15',
  },
];

export const FACILITY_CATALOG: FacilityDefinition[] = [
  {
    id: 'training_pitch_1',
    name: 'Main School Gym Court',
    description: 'Scuffed neighborhood hardwood court with squeaky lines for core shooting, sprint, and defensive drills.',
    cost: 0,
    weeklyUpkeep: 150,
    perkSummary: 'Starting indoor court',
  },
  {
    id: 'tactical_analysis_suite',
    name: 'AV Room & Tactics Whiteboard',
    description: 'Rolling TV cart, camcorder tape, and magnetic futsal whiteboard for drilling passing triangles and pressing triggers.',
    cost: 4200,
    weeklyUpkeep: 180,
    perkSummary: '+15% Pass/Vision Gains • +4% Synergy',
  },
  {
    id: 'strength_gym',
    name: 'P.E. Conditioning & Agility Room',
    description: 'Agility ladders, medicine balls, resistance bands, and hurdle boxes built for U-12 speed and endurance.',
    cost: 5200,
    weeklyUpkeep: 200,
    perkSummary: '+15% Phys/Def Gains • -15% Match Fatigue',
  },
  {
    id: 'medical_rehab_center',
    name: 'Nurse’s Ice-Bath & Taping Room',
    description: 'First-aid cots, zinc tape, stretching mats, and cold-tub ice buckets to prevent after-school knocks and slumps.',
    cost: 5800,
    weeklyUpkeep: 200,
    perkSummary: '-25% Slump Risk • +8 Rest STA • -3 Drain',
  },
  {
    id: 'youth_academy',
    name: 'Neighborhood Booster & Flyer Booth',
    description: 'Poster boards, local shop flyers, and weekend open-court clinics that turn classmates and neighbors into supporters.',
    cost: 6200,
    weeklyUpkeep: 220,
    perkSummary: '+25% Fan Growth • +15% Gate Cash',
  },
  {
    id: 'training_pitch_2',
    name: 'Floodlit Rooftop Cage Court',
    description: 'Chain-link fenced court with crisp 5v5 chalk boxes and evening floodlights for non-stop full-intensity scrimmages.',
    cost: 6800,
    weeklyUpkeep: 250,
    perkSummary: '+10% Scrimmage & Attack Gains',
  },
  {
    id: 'sports_science_lab',
    name: 'Renovated Conditioning & Drill Wing',
    description: 'Refurbished school annex with reaction light cones, hydration station, and timed agility lanes for sharpening every drill.',
    cost: 9500,
    weeklyUpkeep: 340,
    perkSummary: '+10% All Camp Gains • +6% All Zones',
  },
  {
    id: 'championship_war_room',
    name: 'Nationals Prep & Film Clubroom',
    description: 'Dedicated clubroom lined with scouted opponent playbooks, corkboards, and tournament match tape for the Nationals run.',
    cost: 11500,
    weeklyUpkeep: 420,
    perkSummary: '+7% Match Attack & Defense',
  },
];

export const MATCH_PREP_OPTIONS: MatchPrepDefinition[] = [
  {
    id: 'video_brief',
    title: 'Opponent Video Brief',
    cost: 2400,
    emoji: '📹',
    summary: '+8% All Zones • Neutralizes Boss Perk',
  },
  {
    id: 'cryo_gel',
    title: 'Matchday Cryo-Gel & Physio',
    cost: 2800,
    emoji: '❄️',
    summary: '+10 Pre-Match STA • -65% Fatigue • Blocks Stamina Trap',
  },
  {
    id: 'media_hype',
    title: 'Prime-Time Media Blitz',
    cost: 1800,
    emoji: '📣',
    summary: '+45% Gate Cash & Fans',
  },
];

export const DEFAULT_SCHEDULE_TASKS: ScheduleTask[] = [
  {
    id: 'task_pace_sprints',
    name: 'Explosive Sprint & Agility Drills',
    description: 'High-intensity shuttle runs and acceleration gates (Fast for FWD/MID, slow for GK).',
    targetAttribute: 'pace',
    staminaCost: 16,
    stressCost: 10,
    statGainMultiplier: 1.25,
    baseFailureRate: 0.08,
    statPenaltyOnFail: 1,
    riskTier: 'MEDIUM',
    requiredFacility: 'training_pitch_1',
    monetaryCost: 280,
  },
  {
    id: 'task_shooting_finishing',
    name: 'Clinical Finishing & Shooting Practice',
    description: '1v1 finishing and strike power (1.4x for FWD, 0.1x for DEF, 0.05x for GK).',
    targetAttribute: 'shooting',
    staminaCost: 15,
    stressCost: 9,
    statGainMultiplier: 1.3,
    baseFailureRate: 0.07,
    statPenaltyOnFail: 1,
    riskTier: 'MEDIUM',
    requiredFacility: 'training_pitch_1',
    monetaryCost: 320,
  },
  {
    id: 'task_passing_rondos',
    name: 'Tactical Rondo & Vision Clinic',
    description: 'One-touch futsal triangles and progressive through-ball drills.',
    targetAttribute: 'passing',
    staminaCost: 12,
    stressCost: 8,
    statGainMultiplier: 1.25,
    baseFailureRate: 0.04,
    statPenaltyOnFail: 1,
    riskTier: 'LOW',
    requiredFacility: 'tactical_analysis_suite',
    monetaryCost: 280,
  },
  {
    id: 'task_defending_shape',
    name: 'Defensive Block & Pressing Traps',
    description: 'Zonal marking discipline and 1v1 tackling (1.4x for DEF, 0.15x for FWD).',
    targetAttribute: 'defending',
    staminaCost: 17,
    stressCost: 10,
    statGainMultiplier: 1.3,
    baseFailureRate: 0.08,
    statPenaltyOnFail: 1,
    riskTier: 'MEDIUM',
    requiredFacility: 'training_pitch_1',
    monetaryCost: 300,
  },
  {
    id: 'task_physical_gym',
    name: 'Strength & Core Conditioning',
    description: 'Resistance training, shielding power, and high-press endurance (1.35x for DEF).',
    targetAttribute: 'physical',
    staminaCost: 20,
    stressCost: 12,
    statGainMultiplier: 1.35,
    baseFailureRate: 0.11,
    statPenaltyOnFail: 2,
    riskTier: 'HIGH',
    requiredFacility: 'strength_gym',
    monetaryCost: 340,
  },
  {
    id: 'task_gk_reflexes',
    name: 'Goalkeeper Reflex & Shot-Stopping Clinic',
    description: 'Point-blank reaction saves, 1v1 handling, and angle positioning (1.4x for GK).',
    targetAttribute: 'reflexes',
    staminaCost: 15,
    stressCost: 9,
    statGainMultiplier: 1.35,
    baseFailureRate: 0.07,
    statPenaltyOnFail: 1,
    riskTier: 'MEDIUM',
    requiredFacility: 'training_pitch_1',
    monetaryCost: 300,
  },
  {
    id: 'task_gk_command',
    name: 'Goalkeeper Handling, Positioning & Aerials',
    description: 'Full goalkeeper box command, clean handling, and high-ball claiming (GK specialist).',
    targetAttribute: 'gk_all',
    staminaCost: 17,
    stressCost: 10,
    statGainMultiplier: 1.15,
    baseFailureRate: 0.09,
    statPenaltyOnFail: 1,
    riskTier: 'MEDIUM',
    requiredFacility: 'training_pitch_1',
    monetaryCost: 320,
  },
  {
    id: 'task_all_scrimmage',
    name: 'Full 5v5 Tactical Scrimmage',
    description: 'High-tempo 5-a-side match simulation training role-appropriate attributes.',
    targetAttribute: 'all',
    staminaCost: 22,
    stressCost: 14,
    statGainMultiplier: 0.9,
    baseFailureRate: 0.13,
    statPenaltyOnFail: 2,
    riskTier: 'HIGH',
    monetaryCost: 450,
  },
  {
    id: 'task_rest_recovery',
    name: 'Cryotherapy & Active Recovery',
    description: 'Scheduled rest, sports massage, and hydrotherapy to clear fatigue.',
    targetAttribute: 'recovery',
    staminaCost: -55,
    stressCost: -40,
    statGainMultiplier: 0,
    baseFailureRate: 0.0,
    statPenaltyOnFail: 1,
    riskTier: 'LOW',
    requiredFacility: 'medical_rehab_center',
    monetaryCost: 120,
  },
];

export const PRESEASON_FRIENDLY_FIXTURE: WeeklyFixtureDefinition = {
  week: 0,
  id: 'wk_00_friendly',
  name: 'Pre-Season Practice Friendly vs Riverside 5',
  opponentName: 'Riverside 5',
  stage: 'Grassroots Division',
  opponentRating: 19,
  zoneRatings: { attack: 18, midfield: 20, defense: 19, pace: 18 },
  favoredTactic: 'Balanced',
  recommendedCounter: 'Attacking',
  opponentFormation: '1-2-2',
  recommendedFormation: '1-1-2-1',
  strongZone: 'Tidy Box Shape',
  weakZone: 'Midfield Overloads',
  scoutingClue:
    'Practice scrimmage: Riverside 5 keeps a balanced 1-2-2 box so you can test tactics with zero stakes.',
  description: 'A light practice scrimmage before the league opens.',
};

/**
 * 12-Week Season Campaign Calendar:
 * - Weeks 1–4: Grassroots Division (Learn tactics & build early League Points)
 * - Weeks 5–9: Regional & National League Phase (Finish remaining league games; 18+ League Pts by Week 9 qualifies for the Knockout Tournament)
 * - Weeks 10–11: Single-Elimination Knockout Stage (Quarter-Final & Semi-Final—any loss ends the run)
 * - Week 12: The Grand Masters Finale vs Kronstadt (Win to become National Champions!)
 */
export const SEASON_FIXTURE_CALENDAR: WeeklyFixtureDefinition[] = [
  {
    week: 1,
    id: 'wk_01_dockside',
    name: 'Grassroots Cup Opener vs Dockside 5',
    opponentName: 'Dockside 5',
    stage: 'Grassroots Division',
    opponentRating: 21,
    zoneRatings: { attack: 18, midfield: 23, defense: 21, pace: 18 },
    favoredTactic: 'Balanced',
    recommendedCounter: 'Attacking',
    opponentFormation: '1-2-2',
    recommendedFormation: '1-1-2-1',
    strongZone: 'Midfield Structure',
    weakZone: 'Slow Lateral Shifts',
    scoutingClue: 'Dockside sits in a disciplined 1-2-2 low block—probe patiently or commit extra numbers forward to crack their shell.',
    description:
      'Dockside 5 keeps a disciplined shape and waits for mistakes in midfield.',
  },
  {
    week: 2,
    id: 'wk_02_harbor',
    name: 'Harbor Gym Clash vs Instituto San Telmo',
    opponentName: 'Instituto San Telmo',
    stage: 'Grassroots Division',
    opponentRating: 30,
    zoneRatings: { attack: 31, midfield: 29, defense: 25, pace: 33 },
    favoredTactic: 'Attacking',
    recommendedCounter: 'Counter',
    opponentFormation: '1-1-1-2',
    recommendedFormation: '1-2-1-1',
    strongZone: 'Aggressive Wing Pressing',
    weakZone: 'Space Behind Fullbacks',
    scoutingClue: 'Instituto San Telmo throws 4 players forward—leave space behind for quick breaks.',
    description:
      'Instituto San Telmo presses high with relentless forward runs—test your backline discipline or hit them on the break.',
  },
  {
    week: 3,
    id: 'wk_03_southside',
    name: 'Urban Futsal Derby vs Southside Athletic',
    opponentName: 'Southside Athletic',
    stage: 'Grassroots Division',
    opponentRating: 32,
    zoneRatings: { attack: 34, midfield: 27, defense: 30, pace: 37 },
    favoredTactic: 'Counter',
    recommendedCounter: 'Balanced',
    opponentFormation: '1-2-1-1',
    recommendedFormation: '1-2-2',
    strongZone: 'Fast Breakaways',
    weakZone: 'Low Possession Stamina',
    scoutingClue: 'Southside lures opponents forward and springs rapid 2v1 breaks.',
    description:
      'Southside waits deep and punishes careless turnovers with blistering transitions.',
  },
  {
    week: 4,
    id: 'wk_04_ironworks',
    name: 'Grassroots Division Finale vs Atlético Estrela',
    opponentName: 'Atlético Estrela',
    stage: 'Grassroots Division',
    opponentRating: 35,
    zoneRatings: { attack: 41, midfield: 34, defense: 28, pace: 36 },
    favoredTactic: 'Attacking',
    recommendedCounter: 'Counter',
    opponentFormation: '1-2-2',
    recommendedFormation: '1-1-2-1',
    strongZone: 'Heavy Shooting Volume',
    weakZone: 'Exposed Keeper 1v1s',
    scoutingClue: 'Atlético Estrela pushes both defenders high up court—protect your box first and strike into the vacated half.',
    description:
      'Final Grassroots tie before Regional promotion! Expect high-scoring chaos.',
    gateNote: 'Grassroots Stage Finale',
  },
  {
    week: 5,
    id: 'wk_05_metro',
    name: 'Regional League Opener vs Metro Five',
    opponentName: 'Metro Five',
    stage: 'Regional Contenders',
    opponentRating: 37,
    zoneRatings: { attack: 36, midfield: 43, defense: 33, pace: 36 },
    favoredTactic: 'Balanced',
    recommendedCounter: 'Attacking',
    opponentFormation: '1-1-2-1',
    recommendedFormation: '1-2-1-1',
    strongZone: 'One-Touch Passing',
    weakZone: 'Passive Box Marking',
    scoutingClue: 'Metro Five prioritizes neat passing triangles—overloading their box forces errors.',
    description:
      'First Regional Contenders clash against a well-drilled possession side.',
  },
  {
    week: 6,
    id: 'wk_06_apex',
    name: 'Mid-Season Clash vs Accademia Bastione',
    opponentName: 'Accademia Bastione',
    stage: 'Regional Contenders',
    opponentRating: 40,
    zoneRatings: { attack: 43, midfield: 36, defense: 38, pace: 44 },
    favoredTactic: 'Attacking',
    recommendedCounter: 'Counter',
    opponentFormation: '1-1-1-2',
    recommendedFormation: '1-2-1-1',
    bossPerk: {
      id: 'apex_blitz',
      name: 'Bastione Stamina Blitz',
      summary: 'If your squad enters with < 55% avg stamina, Accademia Bastione gains +6% Attack & Pace on turnovers.',
    },
    strongZone: 'Lethal Transition Pace',
    weakZone: 'Leaves Space Behind High Press',
    scoutingClue: 'Accademia Bastione presses relentlessly with twin forwards—stay fresh and punish their high line on the counter.',
    description:
      'A dangerous mid-league test against twin-forward pressing—three points here go a long way toward the Week 9 cutoff.',
  },
  {
    week: 7,
    id: 'wk_07_crimson',
    name: 'Regional Showdown vs Crimson Star',
    opponentName: 'Crimson Star',
    stage: 'Regional Contenders',
    opponentRating: 42,
    zoneRatings: { attack: 47, midfield: 41, defense: 35, pace: 44 },
    favoredTactic: 'Attacking',
    recommendedCounter: 'Counter',
    opponentFormation: '1-1-1-2',
    recommendedFormation: '1-2-1-1',
    strongZone: 'Relentless High Press',
    weakZone: 'High Defensive Line',
    scoutingClue: 'Crimson Star blitzes from minute one—absorb pressure and punish the space behind.',
    description:
      'Crimson Star’s forwards blitz forward relentlessly in search of early goals.',
  },
  {
    week: 8,
    id: 'wk_08_velocity',
    name: 'Regional Trophy Decider vs Velocity 5',
    opponentName: 'Velocity 5',
    stage: 'Regional Contenders',
    opponentRating: 47,
    zoneRatings: { attack: 45, midfield: 53, defense: 49, pace: 44 },
    favoredTactic: 'Balanced',
    recommendedCounter: 'Attacking',
    opponentFormation: '1-1-2-1',
    recommendedFormation: '1-2-1-1',
    strongZone: 'Compact 5-Man Unit',
    weakZone: 'Fatigues Under High Tempo',
    scoutingClue: 'Velocity 5 relies on steady midfield control—raising the tempo forces hurried decisions.',
    description:
      'Regional Division title decider before the National Masters!',
    gateNote: 'Regional Contenders Finale',
  },
  {
    week: 9,
    id: 'wk_09_solaria',
    name: 'National Masters Group Tie vs Solaria Futsal',
    opponentName: 'Solaria Futsal',
    stage: 'National Championship',
    opponentRating: 51,
    zoneRatings: { attack: 46, midfield: 51, defense: 57, pace: 50 },
    favoredTactic: 'Counter',
    recommendedCounter: 'Balanced',
    opponentFormation: '1-2-2',
    recommendedFormation: '1-1-2-1',
    bossPerk: {
      id: 'cobra_counter',
      name: 'Cobra Counter Trap',
      summary: 'Attacking tactics walk into Solaria’s deep trap (+8% Opponent Attack & Pace on transitions).',
    },
    strongZone: 'Tight Low Block & Traps',
    weakZone: 'Short on Creative Spark',
    scoutingClue: 'Solaria sets pressing traps near halfway—keep patient shape and don’t force passes.',
    description:
      'Final League Phase match! Reach 18+ League Points by full-time to qualify for the Weeks 10–12 Knockout Tournament.',
    gateNote: 'League Deadline: 18+ League Pts Required After Week 9',
  },
  {
    week: 10,
    id: 'wk_10_olympian',
    name: 'National Quarter-Final vs Olympian Five',
    opponentName: 'Olympian Five',
    stage: 'National Championship',
    opponentRating: 55,
    zoneRatings: { attack: 61, midfield: 55, defense: 49, pace: 55 },
    favoredTactic: 'Attacking',
    recommendedCounter: 'Counter',
    opponentFormation: '1-1-1-2',
    recommendedFormation: '1-2-1-1',
    strongZone: 'Elite Finishing Firepower',
    weakZone: 'Leaves Backdoor Open',
    scoutingClue: 'Olympian Five commits heavy numbers into the final third—stay compact and punish open lanes.',
    description:
      'Single-elimination Quarter-Final! Win (or prevail on penalties) to advance—any defeat ends the run.',
    gateNote: 'Knockout Quarter-Final: Win to Advance (Loss Eliminates)',
  },
  {
    week: 11,
    id: 'wk_11_vanguards',
    name: 'National Masters Semi-Final vs Académie Clairmont',
    opponentName: 'Académie Clairmont',
    stage: 'National Championship',
    opponentRating: 59,
    zoneRatings: { attack: 58, midfield: 64, defense: 56, pace: 58 },
    favoredTactic: 'Balanced',
    recommendedCounter: 'Attacking',
    opponentFormation: '1-1-2-1',
    recommendedFormation: '1-2-1-1',
    bossPerk: {
      id: 'vanguard_vice',
      name: 'Clairmont Tactical Vice',
      summary: 'Playing Balanced without AV Room & Tactics Whiteboard or Video Briefing lets Académie Clairmont gain +6% Midfield control.',
    },
    strongZone: 'Ironclad Midfield Discipline',
    weakZone: 'Vulnerable to Bold Overloads',
    scoutingClue: 'Académie Clairmont rarely makes mistakes unless forced into uncomfortable high-tempo duels.',
    description:
      'Single-elimination Semi-Final! Win to punch your ticket to the Grand Masters Finale—any defeat ends the run.',
    gateNote: 'Knockout Semi-Final: Win to Reach Finale (Loss Eliminates)',
  },
  {
    week: 12,
    id: 'wk_12_real_crown',
    name: '🏆 GRAND MASTERS FINALE vs Kronstadt',
    opponentName: 'Kronstadt',
    stage: 'Grand Finale',
    opponentRating: 65,
    zoneRatings: { attack: 67, midfield: 64, defense: 64, pace: 68 },
    favoredTactic: 'Attacking',
    recommendedCounter: 'Counter',
    opponentFormation: '1-1-1-2',
    recommendedFormation: '1-2-1-1',
    bossPerk: {
      id: 'apex_blitz',
      name: 'Kronstadt Championship Blitz',
      summary: 'If your squad enters with < 55% avg stamina, Kronstadt’s high press surges (+6% Opp Attack & Pace).',
    },
    strongZone: 'Championship-Caliber High Press',
    weakZone: 'Vulnerable to Disciplined Pyramid Counters',
    scoutingClue: 'Kronstadt pins passive boxes deep—lock down in a 1-2-1-1 Pyramid and hit them on the Counter.',
    description:
      'The Championship Match! Defeat reigning champions Kronstadt in the Week 12 Finale to win the campaign!',
    gateNote: '🏆 Win to Be Crowned National 5-a-Side Champions!',
  },
];

export const COURT_CONDITIONS_CATALOG: Record<
  CourtConditionId,
  CourtConditionDefinition
> = {
  standard_hardwood: {
    id: 'standard_hardwood',
    name: 'Standard Clinic Court',
    emoji: '🏟️',
    effectSummary: 'Balanced regulation court',
    description:
      'Clean regulation hardwood with steady grip and an even bounce across the whole court.',
  },
  slick_hardwood: {
    id: 'slick_hardwood',
    name: 'Freshly Waxed Hardwood',
    emoji: '✨',
    effectSummary: 'Faster passes and sprints, extra leg drain',
    description:
      'Fresh floor polish speeds up quick passing triangles and breakaways, though it wears legs down a bit faster.',
  },
  tight_cage: {
    id: 'tight_cage',
    name: 'Narrow Practice Cage',
    emoji: '🧱',
    effectSummary: 'Tighter box defense, rewards central passing',
    description:
      'Narrower touchlines squeeze wide wing lanes, helping compact defenses and tidy central combinations.',
  },
  high_humidity: {
    id: 'high_humidity',
    name: 'Humid Evening Gym',
    emoji: '💧',
    effectSummary: 'Heavy air drains stamina; fresh legs shine late',
    description:
      'Muggy indoor air drains energy faster. Well-rested legs pull ahead late while tired players slow down.',
  },
  tv_spotlight: {
    id: 'tv_spotlight',
    name: 'Broadcast Cup Night',
    emoji: '📺',
    effectSummary: 'Sparks attacking play and bigger matchday crowds',
    description:
      'Cameras and packed bleachers fire up bold attacking runs and bring in extra gate support.',
  },
  echoing_acoustics: {
    id: 'echoing_acoustics',
    name: 'Echoing Brick Gym',
    emoji: '📣',
    effectSummary: 'Boosts backline callouts with a natural keeper and anchor',
    description:
      'Crisp hall acoustics carry goalkeeper and anchor callouts across the court when natural defenders hold the back.',
  },
};

const COURT_CONDITION_POOL: CourtConditionId[] = [
  'standard_hardwood',
  'slick_hardwood',
  'tight_cage',
  'high_humidity',
  'tv_spotlight',
  'echoing_acoustics',
];

export function rollWeeklyCourtCondition(
  week: number,
  rng: () => number = Math.random,
  previousCondition?: CourtConditionId
): CourtConditionId {
  if (week >= 12) return 'tv_spotlight';
  const candidates = COURT_CONDITION_POOL.filter(
    (id) => id !== previousCondition
  );
  const idx = Math.floor(rng() * candidates.length);
  return candidates[idx] ?? 'standard_hardwood';
}

interface ClubArchetypeTemplate {
  baseId: string;
  opponentName: string;
  stage: SeasonPhase;
  zoneWeights: { attack: number; midfield: number; defense: number; pace: number };
  favoredTactic: TacticalStyle;
  opponentFormation: FormationType;
  strongZone: string;
  weakZone: string;
  scoutingClue: string;
  description: string;
  bossPerk?: WeeklyFixtureDefinition['bossPerk'];
}

const EXTRA_GRASSROOTS_CLUBS: ClubArchetypeTemplate[] = [
  {
    baseId: 'canal_street',
    opponentName: 'Canal Street 5',
    stage: 'Grassroots Division',
    zoneWeights: { attack: 0.96, midfield: 0.92, defense: 1.08, pace: 1.08 },
    favoredTactic: 'Counter',
    opponentFormation: '1-2-2',
    strongZone: 'Deep Touchline Traps',
    weakZone: 'Leaves Central Pockets',
    scoutingClue:
      'Canal Street funnels wingers to the boards and breaks fast—work triangles through the middle.',
    description:
      'Tough street-smart side that baits wide dribbles into double teams.',
  },
  {
    baseId: 'brickyard',
    opponentName: 'Brickyard Futsal',
    stage: 'Grassroots Division',
    zoneWeights: { attack: 1.04, midfield: 1.06, defense: 0.94, pace: 0.96 },
    favoredTactic: 'Balanced',
    opponentFormation: '1-1-2-1',
    strongZone: 'Patient Pivot Layoffs',
    weakZone: 'Slow Tracking Wingers',
    scoutingClue:
      'Brickyard builds patiently through their #9 pivot—press high to force mistakes.',
    description:
      'Methodical neighborhood club that slows matches into half-court sets.',
  },
];

const EXTRA_REGIONAL_CLUBS: ClubArchetypeTemplate[] = [
  {
    baseId: 'westgate',
    opponentName: 'Westgate Futsal',
    stage: 'Regional Contenders',
    zoneWeights: { attack: 1.08, midfield: 0.96, defense: 0.92, pace: 1.08 },
    favoredTactic: 'Attacking',
    opponentFormation: '1-1-1-2',
    strongZone: 'Relentless Twin-Ala Blitz',
    weakZone: 'Exposed 1v1 Rest Defense',
    scoutingClue:
      'Westgate throws both alas forward at kickoff—soak the storm and hit their empty backline.',
    description:
      'Aggressive regional flyers built on speed down both flanks.',
  },
  {
    baseId: 'copperfield',
    opponentName: 'Copperfield 5',
    stage: 'Regional Contenders',
    zoneWeights: { attack: 0.93, midfield: 1.04, defense: 1.12, pace: 0.95 },
    favoredTactic: 'Counter',
    opponentFormation: '1-2-1-1',
    strongZone: 'Disciplined Diamond Screen',
    weakZone: 'Low Finishing Volume',
    scoutingClue:
      'Copperfield locks the box and waits for loose touches—stay patient and rotate cleanly.',
    description:
      'Compact defensive unit that makes every goal feel earned.',
  },
];

const EXTRA_NATIONAL_CLUBS: ClubArchetypeTemplate[] = [
  {
    baseId: 'valiant',
    opponentName: 'Valiant Five',
    stage: 'National Championship',
    zoneWeights: { attack: 1.06, midfield: 1.08, defense: 0.94, pace: 0.98 },
    favoredTactic: 'Balanced',
    opponentFormation: '1-1-2-1',
    strongZone: 'Third-Man Diagonal Cuts',
    weakZone: 'Susceptible to High Tempo',
    scoutingClue:
      'Valiant Five picks defenses apart slowly unless overwhelmed in attacking numbers.',
    description:
      'Technical national contenders with crisp diagonal rotations.',
  },
  {
    baseId: 'aegis',
    opponentName: 'Aegis Futsal',
    stage: 'National Championship',
    zoneWeights: { attack: 0.98, midfield: 0.96, defense: 1.1, pace: 1.06 },
    favoredTactic: 'Counter',
    opponentFormation: '1-2-1-1',
    strongZone: 'Shot-Blocking & Breakouts',
    weakZone: 'Midfield Outnumbers',
    scoutingClue:
      'Aegis protects the penalty arc fiercely before springing crisp vertical counters.',
    description:
      'Steely knockout veterans who thrive in tight one-goal ties.',
  },
];

const COUNTER_TACTIC_MAP: Record<TacticalStyle, TacticalStyle> = {
  Attacking: 'Counter',
  Balanced: 'Attacking',
  Counter: 'Balanced',
};

const COUNTER_FORMATION_MAP: Partial<Record<FormationType, FormationType>> = {
  '1-1-1-2': '1-2-1-1',
  '1-2-2': '1-1-2-1',
  '1-2-1-1': '1-2-2',
  '1-1-2-1': '1-2-1-1',
};

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

function buildFixtureForWeekSlot(
  template: ClubArchetypeTemplate,
  targetWeek: number,
  baseSlot: WeeklyFixtureDefinition,
  rng: () => number
): WeeklyFixtureDefinition {
  const rating = baseSlot.opponentRating;
  let favoredTactic = template.favoredTactic;
  let opponentFormation = template.opponentFormation;

  // Give non-boss weeks occasional tactical twists so scouting changes across runs
  if (!template.bossPerk && rng() < 0.35) {
    const tactics: TacticalStyle[] = ['Attacking', 'Balanced', 'Counter'];
    favoredTactic = tactics[Math.floor(rng() * tactics.length)] ?? favoredTactic;
  }
  if (!template.bossPerk && rng() < 0.35) {
    const fmts: FormationType[] = ['1-2-2', '1-1-2-1', '1-2-1-1', '1-1-1-2'];
    opponentFormation = fmts[Math.floor(rng() * fmts.length)] ?? opponentFormation;
  }

  const prefix = baseSlot.gateNote
    ? baseSlot.gateNote.includes('Stage Finale')
      ? `${baseSlot.stage} Finale`
      : baseSlot.gateNote.includes('Regional')
      ? 'Regional Trophy Decider'
      : baseSlot.name.split(' vs ')[0]
    : baseSlot.name.split(' vs ')[0] || `${baseSlot.stage} Tie`;

  return {
    week: targetWeek,
    id: `wk_${String(targetWeek).padStart(2, '0')}_${template.baseId}`,
    name: `${prefix} vs ${template.opponentName}`,
    opponentName: template.opponentName,
    stage: baseSlot.stage,
    opponentRating: rating,
    zoneRatings: {
      attack: Math.round(rating * template.zoneWeights.attack),
      midfield: Math.round(rating * template.zoneWeights.midfield),
      defense: Math.round(rating * template.zoneWeights.defense),
      pace: Math.round(rating * template.zoneWeights.pace),
    },
    favoredTactic,
    recommendedCounter: COUNTER_TACTIC_MAP[favoredTactic],
    opponentFormation,
    recommendedFormation: COUNTER_FORMATION_MAP[opponentFormation] ?? '1-2-1-1',
    bossPerk: template.bossPerk,
    strongZone: template.strongZone,
    weakZone: template.weakZone,
    scoutingClue: template.scoutingClue,
    description: template.description,
    gateNote: baseSlot.gateNote,
  };
}

function fixtureToArchetype(f: WeeklyFixtureDefinition): ClubArchetypeTemplate {
  const r = Math.max(1, f.opponentRating);
  return {
    baseId: f.id.replace(/^wk_\d+_/, ''),
    opponentName: f.opponentName,
    stage: f.stage,
    zoneWeights: {
      attack: f.zoneRatings.attack / r,
      midfield: f.zoneRatings.midfield / r,
      defense: f.zoneRatings.defense / r,
      pace: f.zoneRatings.pace / r,
    },
    favoredTactic: f.favoredTactic,
    opponentFormation: f.opponentFormation,
    strongZone: f.strongZone ?? 'Balanced Structure',
    weakZone: f.weakZone ?? 'Transition Seams',
    scoutingClue: f.scoutingClue ?? f.description,
    description: f.description,
    bossPerk: f.bossPerk,
  };
}

/**
 * Generates a fresh 12-week league calendar per run by shuffling opponent clubs and
 * tactical setups across Grassroots (W1, W3), Regional (W5,7,8), and National (W9–10)
 * while anchoring the 5 rival boss checkpoints in Weeks 2, 4, 6, 11, and 12.
 */
export function generateRunFixtureCalendar(
  rng: () => number = Math.random
): WeeklyFixtureDefinition[] {
  const grassrootsPool = shuffleWithRng(
    [
      fixtureToArchetype(SEASON_FIXTURE_CALENDAR[0]!),
      fixtureToArchetype(SEASON_FIXTURE_CALENDAR[2]!),
      ...EXTRA_GRASSROOTS_CLUBS,
    ],
    rng
  );
  const regionalPool = shuffleWithRng(
    [
      fixtureToArchetype(SEASON_FIXTURE_CALENDAR[4]!),
      fixtureToArchetype(SEASON_FIXTURE_CALENDAR[6]!),
      fixtureToArchetype(SEASON_FIXTURE_CALENDAR[7]!),
      ...EXTRA_REGIONAL_CLUBS,
    ],
    rng
  );
  const nationalPool = shuffleWithRng(
    [
      fixtureToArchetype(SEASON_FIXTURE_CALENDAR[8]!),
      fixtureToArchetype(SEASON_FIXTURE_CALENDAR[9]!),
      ...EXTRA_NATIONAL_CLUBS,
    ],
    rng
  );

  let gIdx = 0;
  let rIdx = 0;
  let nIdx = 0;

  return SEASON_FIXTURE_CALENDAR.map((baseSlot) => {
    if (baseSlot.week === 1 || baseSlot.week === 3) {
      return buildFixtureForWeekSlot(
        grassrootsPool[gIdx++]!,
        baseSlot.week,
        baseSlot,
        rng
      );
    }
    if (baseSlot.week === 5 || baseSlot.week === 7 || baseSlot.week === 8) {
      return buildFixtureForWeekSlot(
        regionalPool[rIdx++]!,
        baseSlot.week,
        baseSlot,
        rng
      );
    }
    if (baseSlot.week === 9 || baseSlot.week === 10) {
      return buildFixtureForWeekSlot(
        nationalPool[nIdx++]!,
        baseSlot.week,
        baseSlot,
        rng
      );
    }
    return {
      ...baseSlot,
      zoneRatings: { ...baseSlot.zoneRatings },
      bossPerk: baseSlot.bossPerk ? { ...baseSlot.bossPerk } : undefined,
    };
  });
}

export function getScheduledFixtureForWeek(
  week: number,
  customCalendar?: WeeklyFixtureDefinition[]
): WeeklyFixtureDefinition {
  const calendar =
    customCalendar && customCalendar.length > 0
      ? customCalendar
      : SEASON_FIXTURE_CALENDAR;
  const clampedWeek = Math.max(1, Math.min(calendar.length, week));
  return (
    calendar.find((f) => f.week === clampedWeek) ??
    calendar[calendar.length - 1]!
  );
}

/**
 * Initial Captain Career Milestones Pool
 */
export const INITIAL_CAPTAIN_MILESTONES: CaptainMilestone[] = [
  {
    id: 'milestone_win_matches',
    title: 'Grassroots Winning Streak',
    description: 'Lead the 5-a-side squad to 3 match victories by Week 5.',
    deadlineWeek: 5,
    conditionType: 'WIN_MATCHES',
    targetValue: 3,
    currentValue: 0,
    isCompleted: false,
    isFailed: false,
    rewardPerk: {
      type: 'CONFIDENCE',
      amount: 12,
    },
  },
  {
    id: 'milestone_goal_contributions',
    title: 'Spearhead the Attack',
    description: 'Contribute to 10 total squad goals with the Captain on the court by Week 7.',
    deadlineWeek: 7,
    conditionType: 'GOAL_CONTRIBUTIONS',
    targetValue: 10,
    currentValue: 2,
    isCompleted: false,
    isFailed: false,
    rewardPerk: {
      type: 'PASSION',
      amount: 12,
    },
  },
  {
    id: 'milestone_captain_rating',
    title: 'Talismanic Standard',
    description: 'Raise the Captain’s positional rating to 44 OVR or higher by Week 8.',
    deadlineWeek: 8,
    conditionType: 'CAPTAIN_RATING',
    targetValue: 44,
    currentValue: 29,
    isCompleted: false,
    isFailed: false,
    rewardPerk: {
      type: 'CHARISMA',
      amount: 14,
    },
  },
  {
    id: 'milestone_top_rank',
    title: 'National Tournament Qualification',
    description: 'Reach 18+ League Points by Week 9 to qualify for the National Knockout Tournament.',
    deadlineWeek: 9,
    conditionType: 'TOP_RANK',
    targetValue: 18,
    currentValue: 0,
    isCompleted: false,
    isFailed: false,
    rewardPerk: {
      type: 'CONFIDENCE',
      amount: 16,
    },
  },
];

/**
 * Uma Musume-style Captain Events Pool (with meaningful tactical trade-offs)
 */
export const CAPTAIN_EVENTS_POOL: CaptainEvent[] = [
  {
    id: 'cap_event_late_practice',
    title: 'Floodlights After Dusk',
    eventText:
      'Long after evening training ended, the Captain noticed two teammates still struggling to sync their 1-2 give-and-go timing on the 5-a-side pitch.',
    choices: [
      {
        id: 'choice_demo',
        label: 'Run an intense 45-minute precision passing clinic (+10 Confidence, +5 Stress)',
        outcomeText:
          'The extra tactical repetition sharpened the squad’s belief, though the late finish added mental fatigue. (+10 Confidence, +5 Team Stress)',
        rewards: { confidence: 10, teamStressDelta: 5 },
      },
      {
        id: 'choice_sprint',
        label: 'Challenge them to an all-out competitive shuttle relay (+11 Passion, -6 Stamina)',
        outcomeText:
          'The Captain’s competitive fire electrified the session, burning extra energy in exchange for grit! (+11 Passion, -6 Team Stamina, +3 Morale)',
        rewards: { passion: 11, teamStaminaDelta: -6, teamMoraleDelta: 3 },
      },
      {
        id: 'choice_tea',
        label: 'Call a break, bring warm drinks, and talk through their nerves (+8 Charisma, -8 Stress)',
        outcomeText:
          'The tension melted away in the locker room as the Captain listened to everyone’s concerns. (+8 Charisma, -8 Team Stress)',
        rewards: { charisma: 8, teamStressDelta: -8 },
      },
    ],
  },
  {
    id: 'cap_event_press_huddle',
    title: 'Pre-Match Tunnel Nerves',
    eventText:
      'Media cameras flashed outside the dressing room ahead of a high-stakes 5-a-side showcase, leaving the younger defenders visibly tense.',
    choices: [
      {
        id: 'choice_bold_claim',
        label: 'Step in front of the mic and boldly guarantee victory (+12 Confidence, +6 Stress)',
        outcomeText:
          'The Captain’s bold guarantee raised the stakes and swagger across the dressing room! (+12 Confidence, +6 Team Stress)',
        rewards: { confidence: 12, teamStressDelta: 6 },
      },
      {
        id: 'choice_huddle_roar',
        label: 'Deliver a fierce locker-room battle cry (+10 Passion, +4 Morale, -4 Stamina)',
        outcomeText:
          'Adrenaline surged through the squad—everyone burned nervous energy warming up at full tilt! (+10 Passion, +4 Morale, -4 Team Stamina)',
        rewards: { passion: 10, teamMoraleDelta: 4, teamStaminaDelta: -4 },
      },
      {
        id: 'choice_crack_joke',
        label: 'Crack a lighthearted inside joke to shield the squad (+9 Charisma, -6 Stress)',
        outcomeText:
          'Laughter echoed down the tunnel, keeping the dressing room relaxed. (+9 Charisma, -6 Team Stress)',
        rewards: { charisma: 9, teamStressDelta: -6 },
      },
    ],
  },
  {
    id: 'cap_event_tactical_debate',
    title: 'Whiteboard Disagreement',
    eventText:
      'During video analysis of the 1-2-2 formation, the forwards and defenders disagreed on how high to press on opposition kick-ins.',
    choices: [
      {
        id: 'choice_blueprint',
        label: 'Enforce a strict, demanding pressing blueprint (+10 Confidence, -3 Morale)',
        outcomeText:
          'The uncompromising tactical standard raised execution discipline despite some bruised egos. (+10 Confidence, -3 Team Morale)',
        rewards: { confidence: 10, teamMoraleDelta: -3 },
      },
      {
        id: 'choice_vow_cover',
        label: 'Promise to cover the extra sprinting yards personally (+10 Passion, -5 Stamina)',
        outcomeText:
          'The Captain’s selfless work ethic inspired the whole 5-a-side unit! (+10 Passion, -5 Team Stamina)',
        rewards: { passion: 10, teamStaminaDelta: -5 },
      },
      {
        id: 'choice_team_dinner',
        label: 'Host a team dinner to unite both halves of the pitch (+8 Charisma, +6 Morale)',
        outcomeText:
          'Bonding over dinner strengthened the squad’s chemistry and eased mental strain. (+8 Charisma, +6 Team Morale)',
        rewards: { charisma: 8, teamMoraleDelta: 6 },
      },
    ],
  },
  {
    id: 'cap_event_rainy_court',
    title: 'Downpour on the Rooftop Court',
    eventText:
      'A sudden torrential rainstorm soaked the outdoor training court halfway through the week’s conditioning block.',
    choices: [
      {
        id: 'choice_precision_wet',
        label: 'Drill high-speed one-touch ball control on the slick surface (+9 Confidence, +4 Stress)',
        outcomeText:
          'Mastering the wet turf sharpened technical authority under tough conditions! (+9 Confidence, +4 Team Stress)',
        rewards: { confidence: 9, teamStressDelta: 4 },
      },
      {
        id: 'choice_embrace_rain',
        label: 'Power through the storm with full-pitch pressing reps (+12 Passion, -8 Stamina)',
        outcomeText:
          'Pure grit turned a miserable afternoon into a grueling badge of honor! (+12 Passion, -8 Team Stamina)',
        rewards: { passion: 12, teamStaminaDelta: -8 },
      },
      {
        id: 'choice_sauna_video',
        label: 'Move inside early for recovery stretching and film study (+8 Charisma, -9 Stress, +5 Stamina)',
        outcomeText:
          'The squad appreciated the smart call, avoiding colds and recovering fresh legs. (+8 Charisma, -9 Team Stress, +5 Team Stamina)',
        rewards: { charisma: 8, teamStressDelta: -9, teamStaminaDelta: 5 },
      },
    ],
  },
  {
    id: 'cap_event_shady_sponsor',
    title: 'Underground Energy Drink Offer',
    category: 'Club',
    eventText:
      'A flashy, unverified energy drink brand offered immediate cash to sponsor the squad bibs for Sunday—if your players pose with their cans right now.',
    choices: [
      {
        id: 'choice_take_bag',
        label: 'Sign the quick promo deal for immediate transfer cash (+¥2,400 Funds, -15 Fans, -4 Morale)',
        outcomeText:
          'The club bank balance jumped overnight, though hardcore supporters roasted the gimmicky ad. (+¥2,400 Funds, -15 Fans, -4 Team Morale)',
        rewards: { fundsDelta: 2400, fansDelta: -15, teamMoraleDelta: -4 },
      },
      {
        id: 'choice_negotiate_clean',
        label: 'Negotiate a watered-down stadium banner clause instead (+¥1,000 Funds, +6 Confidence)',
        outcomeText:
          'Smart boardroom composure secured solid cash without forcing players to chug mystery caffeine. (+¥1,000 Funds, +6 Confidence)',
        rewards: { fundsDelta: 1000, confidence: 6 },
      },
      {
        id: 'choice_reject_clean',
        label: 'Turn it down publicly to protect club integrity (+18 Fans, +7 Charisma, +4 Morale)',
        outcomeText:
          'Local supporters applauded the club’s standards and the dressing room rallied behind the Captain. (+18 Fans, +7 Charisma, +4 Team Morale)',
        rewards: { fansDelta: 18, charisma: 7, teamMoraleDelta: 4 },
      },
    ],
  },
  {
    id: 'cap_event_pro_scrimmage',
    title: 'Midnight Cage Match vs Ex-Pros',
    category: 'Training',
    eventText:
      'Former national 5-a-side veterans invited your starters to a secret closed-door cage match tonight. It will be brutal on the legs—or pure tactical gold.',
    choices: [
      {
        id: 'choice_full_cage_intensity',
        label: 'Play 40 minutes at breakneck pace (+2 Primary Stat, +8 Passion, -12 Stamina, +7 Stress)',
        outcomeText:
          'Testing themselves against seasoned vets forced rapid breakthroughs across every position! (+2 Primary Stat per starter, +8 Passion, -12 Stamina, +7 Stress)',
        rewards: {
          squadPrimaryBoost: 2,
          passion: 8,
          teamStaminaDelta: -12,
          teamStressDelta: 7,
        },
      },
      {
        id: 'choice_controlled_halves',
        label: 'Play one crisp tactical 15-minute spell (+1 Primary Stat, +7 Confidence, -5 Stamina)',
        outcomeText:
          'Short, focused reps let the starters absorb pro angles without emptying Sunday’s tank. (+1 Primary Stat, +7 Confidence, -5 Stamina)',
        rewards: { squadPrimaryBoost: 1, confidence: 7, teamStaminaDelta: -5 },
      },
      {
        id: 'choice_watch_and_rest',
        label: 'Watch from the touchline with notebooks & stretch (+5 Charisma, +9 Stamina, -7 Stress)',
        outcomeText:
          'Studying their movement with fresh legs kept everyone energized and sharp for Sunday. (+5 Charisma, +9 Stamina, -7 Stress)',
        rewards: { charisma: 5, teamStaminaDelta: 9, teamStressDelta: -7 },
      },
    ],
  },
  {
    id: 'cap_event_rival_call_out',
    title: 'Rival Coach Calls Out Your Squad',
    category: 'Media',
    eventText:
      'In a spicy pre-match podcast interview, this week’s rival manager claimed your 5-a-side unit folds whenever pressed in transition.',
    choices: [
      {
        id: 'choice_derby_vow',
        label: 'Vow to blitz them from minute one (+5% ATK & +4% PAC Sunday Buff, +6 Confidence, +6 Stress)',
        outcomeText:
          'The bold counter-call lit an intense fire under the forwards for Sunday! (Sunday Buff: +5% Attack & +4% Pace, +6 Confidence, +6 Stress)',
        rewards: {
          confidence: 6,
          teamStressDelta: 6,
          nextMatchBonus: {
            label: 'Fiery Press Vow (+5% ATK, +4% PAC)',
            attackPct: 5,
            pacePct: 4,
          },
        },
      },
      {
        id: 'choice_trap_setup',
        label: 'Quietly drill mid-block counter traps (+5% MID & +4% DEF Sunday Buff, +7 Passion, -4 Stamina)',
        outcomeText:
          'The squad tuned their spacing in silence, determined to answer on the scoreboard! (Sunday Buff: +5% Midfield & +4% Defense, +7 Passion, -4 Stamina)',
        rewards: {
          passion: 7,
          teamStaminaDelta: -4,
          nextMatchBonus: {
            label: 'Counter-Trap Prep (+5% MID, +4% DEF)',
            midfieldPct: 5,
            defensePct: 4,
          },
        },
      },
      {
        id: 'choice_smile_brush_off',
        label: 'Smile for the cameras and keep the locker room calm (+8 Charisma, +6 Morale, -6 Stress)',
        outcomeText:
          'Calm confidence deflated the mind games and lifted dressing room spirits. (+8 Charisma, +6 Team Morale, -6 Stress)',
        rewards: { charisma: 8, teamMoraleDelta: 6, teamStressDelta: -6 },
      },
    ],
  },
  {
    id: 'cap_event_rooftop_clinic',
    title: 'Neighborhood Youth Futsal Clinic',
    category: 'Club',
    eventText:
      'Local kids crowded the perimeter fence after practice hoping for autographs and a mini-clinic from the starting 5.',
    choices: [
      {
        id: 'choice_full_shootout_show',
        label: 'Run a high-energy 3v3 & shootout showcase (+26 Fans, +7 Passion, -7 Stamina)',
        outcomeText:
          'Word spread across the district—dozens of new supporters promised to pack Sunday’s stands! (+26 Fans, +7 Passion, -7 Stamina)',
        rewards: { fansDelta: 26, passion: 7, teamStaminaDelta: -7 },
      },
      {
        id: 'choice_merch_popup',
        label: 'Open a spontaneous club scarf booth & Q&A (+¥950 Funds, +12 Fans, +5 Confidence, -4 Stamina)',
        outcomeText:
          'Community engagement and tidy merch sales gave both budget and swagger a nice bump. (+¥950 Funds, +12 Fans, +5 Confidence, -4 Stamina)',
        rewards: {
          fundsDelta: 950,
          fansDelta: 12,
          confidence: 5,
          teamStaminaDelta: -4,
        },
      },
      {
        id: 'choice_quick_photos',
        label: 'Sign shirts calmly before sending starters to rest (+7 Charisma, +8 Fans, +5 Morale)',
        outcomeText:
          'Warm smiles and disciplined rest balance left fans beaming and players fresh. (+7 Charisma, +8 Fans, +5 Morale)',
        rewards: { charisma: 7, fansDelta: 8, teamMoraleDelta: 5 },
      },
    ],
  },
  {
    id: 'cap_event_keeper_drill',
    title: 'Sweeper-Keeper High-Line Trial',
    category: 'Training',
    eventText:
      'Your goalkeeping coach wants to experiment with stepping 5 meters higher to launch instant counter-attacks after saves.',
    choices: [
      {
        id: 'choice_aggressive_sweeper',
        label: 'Commit to aggressive high-line counters (+4% PAC & +4% ATK Sunday Buff, +8 Confidence, -6 Stamina)',
        outcomeText:
          'Rapid keeper throws triggered blistering breaks in practice! (Sunday Buff: +4% Pace & +4% Attack, +8 Confidence, -6 Stamina)',
        rewards: {
          confidence: 8,
          teamStaminaDelta: -6,
          nextMatchBonus: {
            label: 'Sweeper Launch (+4% PAC, +4% ATK)',
            pacePct: 4,
            attackPct: 4,
          },
        },
      },
      {
        id: 'choice_reaction_gauntlet',
        label: 'Turn it into a rapid close-range shooting gauntlet (+1 Primary Stat, +8 Passion, -8 Stamina, +5 Stress)',
        outcomeText:
          'Forwards and keeper pushed each other to razor-sharp reactions! (+1 Primary Stat, +8 Passion, -8 Stamina, +5 Stress)',
        rewards: {
          squadPrimaryBoost: 1,
          passion: 8,
          teamStaminaDelta: -8,
          teamStressDelta: 5,
        },
      },
      {
        id: 'choice_safe_box',
        label: 'Keep standard box positioning and focus on communication (+6 Charisma, +6 Stamina, -6 Stress)',
        outcomeText:
          'Clear defensive calls calmed the backline without burning extra energy. (+6 Charisma, +6 Stamina, -6 Stress)',
        rewards: { charisma: 6, teamStaminaDelta: 6, teamStressDelta: -6 },
      },
    ],
  },
  {
    id: 'cap_event_curfew_clash',
    title: 'Late-Night Console Tournament',
    category: 'Dilemma',
    eventText:
      'Two starters stayed up past curfew playing football sims in the dorm lounge ahead of a busy training block.',
    choices: [
      {
        id: 'choice_dawn_shuttles',
        label: 'Enforce 6 AM shuttle sprints as discipline (+10 Passion, -8 Stamina, -3 Morale, +5 Stress)',
        outcomeText:
          'Nobody loved the dawn whistle, but fierce accountability locked in camp focus. (+10 Passion, -8 Stamina, -3 Morale, +5 Stress)',
        rewards: {
          passion: 10,
          teamStaminaDelta: -8,
          teamMoraleDelta: -3,
          teamStressDelta: 5,
        },
      },
      {
        id: 'choice_tactical_quiz',
        label: 'Turn their match sim obsession into a whiteboard duel (+9 Confidence, +4% MID Sunday Buff)',
        outcomeText:
          'Using video clips to debate passing angles sharpened the whole midfield unit! (+9 Confidence, Sunday Buff: +4% Midfield)',
        rewards: {
          confidence: 9,
          nextMatchBonus: {
            label: 'Video Angle Sync (+4% MID)',
            midfieldPct: 4,
          },
        },
      },
      {
        id: 'choice_ramen_truce',
        label: 'Call lights out calmly and share warm broth next morning (+8 Charisma, +6 Morale, -6 Stress)',
        outcomeText:
          'Good-humored leadership kept team chemistry high while clearing lingering tension. (+8 Charisma, +6 Morale, -6 Stress)',
        rewards: { charisma: 8, teamMoraleDelta: 6, teamStressDelta: -6 },
      },
    ],
  },
  {
    id: 'cap_event_viral_clip',
    title: 'Training Nutmeg Goes Viral',
    category: 'Media',
    eventText:
      'A clipped 5-second video of an outrageous backheel nutmeg from Monday practice hit 120,000 views overnight.',
    choices: [
      {
        id: 'choice_trick_challenge',
        label: 'Film an extra freestyle challenge with local creators (+28 Fans, +¥1,100 Funds, -6 Stamina, +4 Stress)',
        outcomeText:
          'Sponsors and followers flooded in as the clip snowballed! (+28 Fans, +¥1,100 Funds, -6 Stamina, +4 Stress)',
        rewards: {
          fansDelta: 28,
          fundsDelta: 1100,
          teamStaminaDelta: -6,
          teamStressDelta: 4,
        },
      },
      {
        id: 'choice_analyst_breakdown',
        label: 'Post a tactical breakdown of the off-ball run (+1 Primary Stat, +7 Confidence, -4 Stamina)',
        outcomeText:
          'Reviewing the spacing frame-by-frame cemented smarter movement across the squad. (+1 Primary Stat, +7 Confidence, -4 Stamina)',
        rewards: { squadPrimaryBoost: 1, confidence: 7, teamStaminaDelta: -4 },
      },
      {
        id: 'choice_stay_humble',
        label: 'Mute notifications and keep the dressing room humble (+8 Charisma, +6 Morale, -5 Stress)',
        outcomeText:
          'Staying grounded kept egos in check and pressure off the squad. (+8 Charisma, +6 Morale, -5 Stress)',
        rewards: { charisma: 8, teamMoraleDelta: 6, teamStressDelta: -5 },
      },
    ],
  },
  {
    id: 'cap_event_physio_gamble',
    title: 'Sports Recovery Pop-Up Van',
    category: 'Dilemma',
    eventText:
      'A traveling pro physio crew parked outside your court with compression boots and spare time before evening drills.',
    choices: [
      {
        id: 'choice_paid_pro_boots',
        label: 'Pay for full squad compression session (-¥900 Funds, +16 Stamina, -11 Stress, +5 Morale)',
        outcomeText:
          'Freshly flushed legs and deep recovery left the whole 5-a-side unit buzzing! (-¥900 Funds, +16 Stamina, -11 Stress, +5 Morale)',
        rewards: {
          fundsDelta: -900,
          teamStaminaDelta: 16,
          teamStressDelta: -11,
          teamMoraleDelta: 5,
        },
      },
      {
        id: 'choice_demo_plus_drills',
        label: 'Take the free tape samples & squeeze in bonus drills (+2 Primary Stat, +6 Passion, -7 Stamina)',
        outcomeText:
          'Extra ankle support gave starters confidence to attack 1v1s at full speed! (+2 Primary Stat, +6 Passion, -7 Stamina)',
        rewards: { squadPrimaryBoost: 2, passion: 6, teamStaminaDelta: -7 },
      },
      {
        id: 'choice_ice_baths',
        label: 'Stick to the club’s classic ice bath routine (+7 Stamina, -7 Stress, +5 Charisma)',
        outcomeText:
          'Free, steady recovery kept budgets intact and stress dropping. (+7 Stamina, -7 Stress, +5 Charisma)',
        rewards: { teamStaminaDelta: 7, teamStressDelta: -7, charisma: 5 },
      },
    ],
  },
];

/**
 * 5-a-side Squad (1 GK, 2 DEF, 2 FWD) in a 1-2-2 formation:
 * - Campaign starts at grassroots rookie level with low initial stats (12-29 range)
 *   and starting Captaincy aura stats (20-23 range, ~E 30-40/100) so progression feels earned.
 * - Outfield players use `OutfieldAttributes` (`pace`, `shooting`, `passing`, `defending`, `physical`).
 * - Goalkeeper (`position === 'GK'`) uses `GoalkeeperAttributes` (`reflexes`, `handling`, `positioning`, `aerial`).
 */
export const INITIAL_PLAYERS: Player[] = [
  {
    id: 'player_01',
    name: 'Giovanna Soares',
    shirtNumber: 9,
    age: 12,
    position: 'FWD',
    assignedPosition: 'FWD',
    secondaryPositions: ['MID'],
    isCaptain: true,
    captainStats: {
      confidence: 23,
      passion: 21,
      charisma: 22,
    },
    attributes: {
      pace: 27,
      shooting: 28,
      passing: 20,
      defending: 12,
      physical: 21,
    },
    status: {
      stamina: 90,
      stress: 12,
      morale: 75,
    },
    form: 65,
    fanbase: 45,
    currentMood: 'motivated',
    avatarKey: 'avatar_vance_fwd',
    assignedTaskId: 'task_shooting_finishing',
    weeklySchedule: {
      Mon: 'task_shooting_finishing',
      Tue: 'task_pace_sprints',
      Wed: 'task_rest_recovery',
      Thu: 'task_passing_rondos',
      Fri: 'task_shooting_finishing',
      Sat: 'task_pace_sprints',
      Sun: 'task_rest_recovery',
    },
  },
  {
    id: 'player_02',
    name: 'Nara Giannini',
    shirtNumber: 10,
    age: 12,
    position: 'MID',
    assignedPosition: 'DEF',
    secondaryPositions: ['DEF'],
    isCaptain: false,
    captainStats: {
      confidence: 21,
      passion: 20,
      charisma: 23,
    },
    attributes: {
      pace: 24,
      shooting: 15,
      passing: 29,
      defending: 24,
      physical: 21,
    },
    status: {
      stamina: 88,
      stress: 14,
      morale: 72,
    },
    form: 64,
    fanbase: 52,
    currentMood: 'composed',
    avatarKey: 'avatar_silva_fwd',
    assignedTaskId: 'task_passing_rondos',
    weeklySchedule: {
      Mon: 'task_passing_rondos',
      Tue: 'task_shooting_finishing',
      Wed: 'task_rest_recovery',
      Thu: 'task_pace_sprints',
      Fri: 'task_passing_rondos',
      Sat: 'task_shooting_finishing',
      Sun: 'task_rest_recovery',
    },
  },
  {
    id: 'player_03',
    name: 'Sofia Varga',
    shirtNumber: 4,
    age: 12,
    position: 'DEF',
    assignedPosition: 'DEF',
    secondaryPositions: ['MID'],
    isCaptain: false,
    captainStats: {
      confidence: 22,
      passion: 23,
      charisma: 21,
    },
    attributes: {
      pace: 22,
      shooting: 14,
      passing: 24,
      defending: 28,
      physical: 25,
    },
    status: {
      stamina: 92,
      stress: 10,
      morale: 76,
    },
    form: 66,
    fanbase: 38,
    currentMood: 'motivated',
    avatarKey: 'avatar_sofia_def',
    assignedTaskId: 'task_defending_shape',
    weeklySchedule: {
      Mon: 'task_defending_shape',
      Tue: 'task_passing_rondos',
      Wed: 'task_rest_recovery',
      Thu: 'task_passing_rondos',
      Fri: 'task_defending_shape',
      Sat: 'task_physical_gym',
      Sun: 'task_rest_recovery',
    },
  },
  {
    id: 'player_04',
    name: 'Mara Laurent',
    shirtNumber: 5,
    age: 12,
    position: 'FWD',
    assignedPosition: 'FWD',
    isCaptain: false,
    captainStats: {
      confidence: 20,
      passion: 22,
      charisma: 22,
    },
    attributes: {
      pace: 27,
      shooting: 26,
      passing: 20,
      defending: 14,
      physical: 20,
    },
    status: {
      stamina: 89,
      stress: 13,
      morale: 74,
    },
    form: 63,
    fanbase: 34,
    currentMood: 'motivated',
    avatarKey: 'avatar_aoyama_def',
    assignedTaskId: 'task_shooting_finishing',
    weeklySchedule: {
      Mon: 'task_shooting_finishing',
      Tue: 'task_pace_sprints',
      Wed: 'task_rest_recovery',
      Thu: 'task_passing_rondos',
      Fri: 'task_shooting_finishing',
      Sat: 'task_physical_gym',
      Sun: 'task_rest_recovery',
    },
  },
  // #1 GK Nastya Abramovic (replaces David Lindqvist — forever honored via Lindqvist chocolates & club peg)
  {
    id: 'player_05',
    name: 'Nastya Abramovic',
    shirtNumber: 1,
    age: 12,
    position: 'GK',
    assignedPosition: 'GK',
    isCaptain: false,
    captainStats: {
      confidence: 23,
      passion: 21,
      charisma: 21,
    },
    attributes: {
      reflexes: 28,
      handling: 25,
      positioning: 27,
      aerial: 24,
    },
    status: {
      stamina: 95,
      stress: 10,
      morale: 75,
    },
    form: 65,
    fanbase: 31,
    currentMood: 'motivated',
    avatarKey: 'avatar_lindqvist_gk',
    assignedTaskId: 'task_gk_reflexes',
    weeklySchedule: {
      Mon: 'task_gk_reflexes',
      Tue: 'task_gk_command',
      Wed: 'task_rest_recovery',
      Thu: 'task_gk_command',
      Fri: 'task_gk_reflexes',
      Sat: 'task_gk_command',
      Sun: 'task_rest_recovery',
    },
  },
];

export const INITIAL_IDOLS = INITIAL_PLAYERS;

export const INITIAL_TEAM: Team = {
  name: 'Northstar Futsal 5',
  funds: 2200,
  reputation: 15,
  formation: '1-2-2',
  tacticalStyle: 'Balanced',
  unlockedFacilities: ['training_pitch_1'],
  players: INITIAL_PLAYERS,
  idols: INITIAL_PLAYERS,
};

export const INITIAL_AGENCY = INITIAL_TEAM;

export const INITIAL_MATCH_HISTORY: MatchResult[] = [];

export const INITIAL_PERFORMANCE_HISTORY = INITIAL_MATCH_HISTORY;

/**
 * Helper to derive a Player's mood from their current status metrics (0-100).
 */
export function derivePlayerMood(status: PlayerStatus): PlayerMood {
  if (status.stress >= 85 || status.stamina <= 10) {
    return 'burnout';
  }
  if (status.stress >= 65 || status.stamina <= 25) {
    return 'stressed';
  }
  if (status.morale >= 85 && status.stress < 30 && status.stamina >= 60) {
    return 'ecstatic';
  }
  if (status.morale >= 65 && status.stress < 50) {
    return 'motivated';
  }
  return 'composed';
}

export const deriveIdolMood = derivePlayerMood;
