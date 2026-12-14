import type { GameLanguage } from './GameSettingsContext';
import { localizeCamp, localizeTactic } from './i18n/es/gameData.es';
import { CHARACTER_DIALOGUE_ES } from './i18n/es/dialogueEngine.es';
import { CHARACTER_DIALOGUE_JA } from './i18n/ja/dialogueEngine.ja';
import { getScheduledFixtureForWeek, SQUAD_CAMP_OPTIONS } from './mockData';
import { getSquadEnergySummary } from './simulationEngine';
import type {
  CharacterDialogueLine,
  CharacterExpression,
  DialogueTrigger,
  MatchResult,
  OpponentZoneRatings,
  Player,
  SquadCampId,
  WeeklyCampSpotlight,
  WeeklyFixtureDefinition,
} from './types';

export interface DialogueContextSnapshot {
  week: number;
  players: Player[];
  hasRunCampThisWeek: boolean;
  hasPlayedMatchThisWeek: boolean;
  isMatchLive?: boolean;
  lastCampOutcome: 'recovery' | 'breakthrough' | 'success' | 'slump' | null;
  weeklySpotlights: WeeklyCampSpotlight[];
  latestMatch: MatchResult | null;
  completedCampsThisWeek?: SquadCampId[];
  ourZones?: OpponentZoneRatings;
  opponentZones?: OpponentZoneRatings;
  fixture?: WeeklyFixtureDefinition | null;
  seenStorySceneIds?: string[];
}

/**
 * Uma Musume-style character dialogue pool keyed by player `avatarKey` (with `'any'` fallback).
 * Supports placeholders: `{name}`, `{firstName}`, `{week}`, `{opponent}`, `{spotlightBadge}`, `{spotlightCamp}`.
 */
export const CHARACTER_DIALOGUE_POOL: CharacterDialogueLine[] = [
  // =========================================================
  // GIOVANNA SOARES (#9, FWD — Bratty, Talented Dribbler)
  // =========================================================
  {
    id: 'vance_idle_1',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'menu_idle',
    expression: 'neutral',
    text: 'Morning, Míster~ Lace those peeling sneakers up tight—Week {week} against {opponent} is basically my highlight reel.',
  },
  {
    id: 'vance_idle_2',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'menu_idle',
    expression: 'neutral',
    text: 'Just tell Sofia and Nara to roll it to my feet, Míster. You sit on your folding chair and let talent handle the rest.',
  },
  {
    id: 'vance_tap_1',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'tap',
    expression: 'fired_up',
    text: 'Watch the ankles, defenders! One body-feint on Sunday and {opponent}’s backline will be chasing shadows!',
  },
  {
    id: 'vance_tap_2',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'tap',
    expression: 'neutral',
    text: 'Wait—stop glaring at my defending rating, Míster! Running backward messes up my finishing legs… mostly.',
  },
  {
    id: 'vance_tap_3',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'tap',
    expression: 'serious',
    text: 'What? Fine—I’ll cover the first outlet pass if Sofia stops lecturing me. Happy now, old man?',
  },
  {
    id: 'vance_low_energy',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'low_energy',
    expression: 'tired',
    text: 'Uuuugh… my legs feel like wet concrete, Míster! Five days of drills and you still don’t know how to take it easy!',
  },
  {
    id: 'vance_spotlight',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'spotlight_tip',
    expression: 'neutral',
    text: 'Hey Míster, wake up! {spotlightBadge} popped up at {spotlightCamp} this week—even I know skipping free gains is dumb.',
  },
  {
    id: 'vance_breakthrough',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'camp_breakthrough',
    expression: 'fired_up',
    text: 'Heh—did you see that first touch in camp?! Ball’s glued to my boot today, {opponent} doesn’t stand a chance!',
  },
  {
    id: 'vance_slump',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'camp_slump',
    expression: 'tired',
    text: 'Tch… brutal week. Even my feet feel heavy. Better fix our spacing before Sunday kickoff, Míster.',
  },
  {
    id: 'vance_recovery',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'camp_recovery',
    expression: 'happy',
    text: 'See?! Told you rest beats useless laps! Fresh Bounce is humming—let me loose on Sunday!',
  },
  {
    id: 'vance_pre_boss',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'pre_boss',
    expression: 'fired_up',
    text: 'Week {week} against {opponent}—real spotlight tonight, Míster! Don’t freeze up on the whiteboard, I’ll bring the fireworks!',
  },
  {
    id: 'vance_win',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'post_win',
    expression: 'neutral',
    text: 'Three points easy! Admit it, Míster—even a stubborn old tactician smiles when I cook their fullbacks~',
  },
  {
    id: 'vance_loss',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'post_loss',
    expression: 'sad',
    text: '…Tch. Shut up, don’t say a word. I lost the ball twice trying to be cute and left the back open. Set up the cones tomorrow, Míster.',
  },
  {
    id: 'vance_rival_skip_1',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'rival_skip',
    expression: 'serious',
    text: 'Don’t look at me, Míster. Mara’s lane was dead anyway. I had the angle.',
  },
  {
    id: 'vance_rival_skip_2',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'rival_skip',
    expression: 'serious',
    text: 'I’m not feeding Mara just so she can yell at my touch. Watch me finish it.',
  },
  {
    id: 'vance_rival_ignored_1',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'rival_ignored',
    expression: 'serious',
    text: 'Hey! I was wide open on the wing, Míster! Mara looked right at me and turned away!',
  },
  {
    id: 'vance_rival_ignored_2',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'rival_ignored',
    expression: 'serious',
    text: 'Tell Mara to pass the ball instead of pretending I’m invisible, Míster!',
  },
  {
    id: 'vance_open_net_ignored_1',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'open_net_ignored',
    expression: 'serious',
    text: 'Mara!! That net was literally empty! Why didn’t you square it?!',
  },
  {
    id: 'vance_open_net_ignored_2',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'open_net_ignored',
    expression: 'serious',
    text: 'I had an open goal, Míster! Mara stared right at me and shot into the keeper anyway!',
  },
  {
    id: 'vance_open_net_ignored_3',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'open_net_ignored',
    expression: 'serious',
    text: 'You’re blind, Mara! Tap that across and it’s a free goal!',
  },
  {
    id: 'vance_duo_pass_1',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'duo_pass',
    expression: 'happy',
    text: 'Whoa, clean pass, Mara! See how easy it is when you trust me?',
  },
  {
    id: 'vance_duo_pass_2',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'duo_pass',
    expression: 'celebrate',
    text: 'Thank you, Mara! That ball had eyes on it, Míster!',
  },
  {
    id: 'vance_duo_pass_3',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'duo_pass',
    expression: 'happy',
    text: 'Right on my stride! Good look, Mara, I owe you one!',
  },
  {
    id: 'vance_shot_miss_1',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'shot_miss',
    expression: 'serious',
    text: 'Tch. That keeper just got lucky with her fingertips, Míster. Next one is going straight through her.',
  },
  {
    id: 'vance_shot_miss_2',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'shot_miss',
    expression: 'confused',
    text: 'My shoe slipped right on the plant! These court floors are way too slick today.',
  },
  {
    id: 'vance_shot_miss_3',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'shot_miss',
    expression: 'fired_up',
    text: 'Hey, I didn’t choke. That keeper just guessed right. Give me the ball back and watch.',
  },
  {
    id: 'vance_dribble_win_1',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'dribble_win',
    expression: 'happy',
    text: 'Hey, the ball is over here! Did you see her spin around, Míster?',
  },
  {
    id: 'vance_dribble_win_2',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'dribble_win',
    expression: 'fired_up',
    text: 'Where are you going? Buy a ticket if you wanna watch me go past!',
  },
  {
    id: 'vance_dribble_win_3',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'dribble_win',
    expression: 'happy',
    text: 'Left her looking at the floor. Too easy, Míster.',
  },
  {
    id: 'vance_tackle_win_1',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'tackle_win',
    expression: 'happy',
    text: 'Read her like a book! She telegraphed that cut from halfway, didn’t she, Míster?',
  },
  {
    id: 'vance_tackle_win_2',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'tackle_win',
    expression: 'fired_up',
    text: 'Too obvious! Try hiding your eyes next time you wanna go inside.',
  },
  {
    id: 'vance_tackle_win_3',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'tackle_win',
    expression: 'happy',
    text: 'Mine! Don’t look so shocked, you practically handed it to me.',
  },
  {
    id: 'vance_goal_scored_1',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'goal_scored',
    expression: 'celebrate',
    text: 'Boom! Right into the corner, Míster! Did you see that?!',
  },
  {
    id: 'vance_goal_scored_2',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'goal_scored',
    expression: 'fired_up',
    text: 'Try marking that one! Keep the highlights rolling, Míster~',
  },
  {
    id: 'vance_goal_scored_3',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'goal_scored',
    expression: 'celebrate',
    text: 'Haha, too clean! Nobody’s catching me today!',
  },

  // =========================================================
  // NARA GIANNINI (#10, MID — Shy, Soft-Spoken Playmaker)
  // =========================================================
  {
    id: 'silva_idle_1',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'menu_idle',
    expression: 'neutral',
    text: 'U-um… I jotted down {opponent}’s passing lanes for Week {week}, Míster… if you want to look…',
  },
  {
    id: 'silva_idle_2',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'menu_idle',
    expression: 'happy',
    text: 'G-good morning, Míster… Sorry, did I get in the way? I was just practicing one-touch turns…',
  },
  {
    id: 'silva_tap_1',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'tap',
    expression: 'happy',
    text: 'Gio likes the ball straight in behind, and Sofia wants clean angles… I just try not to mess up their timing…',
  },
  {
    id: 'silva_tap_2',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'tap',
    expression: 'confused',
    text: 'U-um… maybe a 1-1-2-1 Diamond could open space? S-sorry if that sounds presumptuous, Míster…',
  },
  {
    id: 'silva_tap_3',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'tap',
    expression: 'surprised',
    text: 'E-eh?! You wanted to talk to me, Míster? I—I have my notebook right here if we’re checking the lineup…',
  },
  {
    id: 'silva_low_energy',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'low_energy',
    expression: 'tired',
    text: 'M-my legs are shaking a little, Míster… sorry… maybe a Recovery Week before I drop a pass…',
  },
  {
    id: 'silva_spotlight',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'spotlight_tip',
    expression: 'happy',
    text: 'Um, Míster… {spotlightBadge} is active on {spotlightCamp} this week… I think that could help us a lot…',
  },
  {
    id: 'silva_breakthrough',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'camp_breakthrough',
    expression: 'happy',
    text: 'T-today’s rondos actually felt really smooth…! Even Gio smiled when I bounced the wall pass back…',
  },
  {
    id: 'silva_pre_boss',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'pre_boss',
    expression: 'sad',
    text: '{opponent} looks scary in Week {week}… c-could we spend ¥400 to scout them first, Míster?',
  },
  {
    id: 'silva_win',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'post_win',
    expression: 'happy',
    text: 'W-we won…! I was terrified I’d misplace a pass at the end, thank goodness…',
  },
  {
    id: 'silva_loss',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'post_loss',
    expression: 'sad',
    text: 'S-sorry, Míster… they shut down the middle and I froze on the ball… I’ll watch the tape again…',
  },
  {
    id: 'silva_shot_miss_1',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'shot_miss',
    expression: 'sad',
    text: 'S-sorry, Míster! I leaned back right as I struck it and pulled it wide.',
  },
  {
    id: 'silva_shot_miss_2',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'shot_miss',
    expression: 'surprised',
    text: 'Their keeper is really good, Míster. She read my hips before I even swung.',
  },
  {
    id: 'silva_shot_miss_3',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'shot_miss',
    expression: 'sad',
    text: 'Sorry! My standing foot caught on the floor and it came off my toe.',
  },
  {
    id: 'silva_dribble_win_1',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'dribble_win',
    expression: 'surprised',
    text: 'W-wait, she actually fell for my feint?! I didn’t think that would work!',
  },
  {
    id: 'silva_dribble_win_2',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'dribble_win',
    expression: 'happy',
    text: 'I did it, Míster! I got right past her!',
  },
  {
    id: 'silva_dribble_win_3',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'dribble_win',
    expression: 'surprised',
    text: 'Whoa, she went the wrong way! Okay, okay, keep moving, Nara!',
  },
  {
    id: 'silva_tackle_win_1',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'tackle_win',
    expression: 'surprised',
    text: 'O-oh, sorry! Didn’t mean to bump you, I just saw the touch coming!',
  },
  {
    id: 'silva_tackle_win_2',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'tackle_win',
    expression: 'happy',
    text: 'I knew it! She always cuts onto her right foot, Míster!',
  },
  {
    id: 'silva_tackle_win_3',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'tackle_win',
    expression: 'happy',
    text: 'Sorry, taking that! I actually timed the step right this time!',
  },
  {
    id: 'silva_goal_scored_1',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'goal_scored',
    expression: 'celebrate',
    text: 'I-it went in! Míster, I actually placed it in the corner!',
  },
  {
    id: 'silva_goal_scored_2',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'goal_scored',
    expression: 'happy',
    text: 'Yes! I stayed calm and hit it clean, Míster!',
  },
  {
    id: 'silva_goal_scored_3',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'goal_scored',
    expression: 'celebrate',
    text: 'Whoa, it really went in! Thank you for the pass!',
  },

  // =========================================================
  // SOFIA VARGA (#4, DEF / MID — Stern, Few Words, Hidden Soft Heart)
  // =========================================================
  {
    id: 'sofia_idle_1',
    avatarKey: 'avatar_sofia_def',
    trigger: 'menu_idle',
    expression: 'neutral',
    text: '{opponent}’s forwards can try the middle in Week {week}. They won’t like it.',
  },
  {
    id: 'sofia_idle_2',
    avatarKey: 'avatar_sofia_def',
    trigger: 'menu_idle',
    expression: 'neutral',
    text: 'Keep our shape compact, Míster. Less talking, cleaner tackles.',
  },
  {
    id: 'sofia_tap_1',
    avatarKey: 'avatar_sofia_def',
    trigger: 'tap',
    expression: 'fired_up',
    text: 'Tell Giovanna to stop dawdling near halfway when we lose it. I’m not cleaning up every turnover.',
  },
  {
    id: 'sofia_tap_2',
    avatarKey: 'avatar_sofia_def',
    trigger: 'tap',
    expression: 'neutral',
    text: 'Why are you staring at my ribbons, Míster? Say it’s weird and see what happens.',
  },
  {
    id: 'sofia_tap_3',
    avatarKey: 'avatar_sofia_def',
    trigger: 'tap',
    expression: 'happy',
    text: '…I brought extra tape and cold packs in my bag. Just in case anyone twists an ankle.',
  },
  {
    id: 'sofia_low_energy',
    avatarKey: 'avatar_sofia_def',
    trigger: 'low_energy',
    expression: 'tired',
    text: 'Legs are heavy, Míster. Rest us, or my tackles will arrive late.',
  },
  {
    id: 'sofia_spotlight',
    avatarKey: 'avatar_sofia_def',
    trigger: 'spotlight_tip',
    expression: 'neutral',
    text: '{spotlightBadge} is at {spotlightCamp}, Míster. Don’t waste it.',
  },
  {
    id: 'sofia_pre_boss',
    avatarKey: 'avatar_sofia_def',
    trigger: 'pre_boss',
    expression: 'neutral',
    text: '{opponent} in Week {week}. Tighten the backline. No sloppy fouls.',
  },
  {
    id: 'sofia_win',
    avatarKey: 'avatar_sofia_def',
    trigger: 'post_win',
    expression: 'happy',
    text: 'Clean sheet work. Three points. Good.',
  },
  {
    id: 'sofia_loss',
    avatarKey: 'avatar_sofia_def',
    trigger: 'post_loss',
    expression: 'serious',
    text: 'Too much space behind midfield. Next week we fix it.',
  },
  {
    id: 'sofia_shot_miss_1',
    avatarKey: 'avatar_sofia_def',
    trigger: 'shot_miss',
    expression: 'serious',
    text: 'Someone had to finish the play, Míster. Nobody else was in the lane.',
  },
  {
    id: 'sofia_shot_miss_2',
    avatarKey: 'avatar_sofia_def',
    trigger: 'shot_miss',
    expression: 'neutral',
    text: 'Don’t look at me like that, Míster. I’m a fixo, not a striker.',
  },
  {
    id: 'sofia_shot_miss_3',
    avatarKey: 'avatar_sofia_def',
    trigger: 'shot_miss',
    expression: 'serious',
    text: 'I’m a defender. If you want top-corner finishes, get Gio or Mara up there.',
  },
  {
    id: 'sofia_dribble_win_1',
    avatarKey: 'avatar_sofia_def',
    trigger: 'dribble_win',
    expression: 'neutral',
    text: 'Getting dribbled by a defender? Sad.',
  },
  {
    id: 'sofia_dribble_win_2',
    avatarKey: 'avatar_sofia_def',
    trigger: 'dribble_win',
    expression: 'neutral',
    text: 'Don’t get used to that, Míster. Hope the others don’t expect me to do this all the time.',
  },
  {
    id: 'sofia_dribble_win_3',
    avatarKey: 'avatar_sofia_def',
    trigger: 'dribble_win',
    expression: 'happy',
    text: 'Bit slow on the turn there. Now somebody give me a passing lane.',
  },
  {
    id: 'sofia_tackle_win_1',
    avatarKey: 'avatar_sofia_def',
    trigger: 'tackle_win',
    expression: 'serious',
    text: 'Stand up. Clean ball, not even close to a foul.',
  },
  {
    id: 'sofia_tackle_win_2',
    avatarKey: 'avatar_sofia_def',
    trigger: 'tackle_win',
    expression: 'serious',
    text: 'Who do you think you are trying to walk straight through my lane?',
  },
  {
    id: 'sofia_tackle_win_3',
    avatarKey: 'avatar_sofia_def',
    trigger: 'tackle_win',
    expression: 'neutral',
    text: 'Get up and track back. You’re not getting past me like that.',
  },
  {
    id: 'sofia_goal_scored_1',
    avatarKey: 'avatar_sofia_def',
    trigger: 'goal_scored',
    expression: 'happy',
    text: 'Back of the net. Now get back into shape, everyone.',
  },
  {
    id: 'sofia_goal_scored_2',
    avatarKey: 'avatar_sofia_def',
    trigger: 'goal_scored',
    expression: 'neutral',
    text: 'Didn’t expect me up there, did you? One goal up, Míster.',
  },
  {
    id: 'sofia_goal_scored_3',
    avatarKey: 'avatar_sofia_def',
    trigger: 'goal_scored',
    expression: 'serious',
    text: 'Clean finish. Don’t celebrate too long, lock the lane down.',
  },

  // =========================================================
  // MARA LAURENT (#5, FWD — Self-Centered Internal Striker Rival)
  // =========================================================
  {
    id: 'sora_idle_1',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'menu_idle',
    expression: 'neutral',
    text: 'Week {week} vs {opponent}, Míster? Put the ball ahead of me and stay out of my lane—I’ll outrun ’em myself.',
  },
  {
    id: 'sora_idle_2',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'menu_idle',
    expression: 'neutral',
    text: 'Sharing the front line with Giovanna’s annoying enough. Tell her to actually pass instead of spinning in circles.',
  },
  {
    id: 'sora_tap_1',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'tap',
    expression: 'fired_up',
    text: 'I’m just as fast and just as lethal as #9, Míster. Stop treating her like the only finisher on this roster.',
  },
  {
    id: 'sora_tap_2',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'tap',
    expression: 'neutral',
    text: 'If you’re looking at the Training Planner, pick something that sharpens *my* finishing—not another babysitting drill.',
  },
  {
    id: 'sora_low_energy',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'low_energy',
    expression: 'tired',
    text: 'Tch… my calves are tight from sprinting back to cover other people’s turnovers. Give us Recovery Week, Míster.',
  },
  {
    id: 'sora_spotlight',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'spotlight_tip',
    expression: 'neutral',
    text: '{spotlightBadge} showed up on {spotlightCamp}, Míster. Free stats—don’t fumble it.',
  },
  {
    id: 'sora_breakthrough',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'camp_breakthrough',
    expression: 'fired_up',
    text: 'First step felt electric today. Let’s see Giovanna keep up with *my* goal tally on Sunday.',
  },
  {
    id: 'sora_recovery',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'camp_recovery',
    expression: 'neutral',
    text: 'Legs feel fresh again, Míster. Set up the finishing cones—I’m not losing a single rep.',
  },
  {
    id: 'sora_pre_boss',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'pre_boss',
    expression: 'serious',
    text: '{opponent} in Week {week}. Give me clean counter service and I’ll bury them.',
  },
  {
    id: 'sora_win',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'post_win',
    expression: 'happy',
    text: 'Three points! Did you see my far-post strike, Míster? Way cleaner than Giovanna’s showboating.',
  },
  {
    id: 'sora_draw',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'post_draw',
    expression: 'neutral',
    text: 'A draw’s annoying. Give me one more clean look in the box next week.',
  },
  {
    id: 'sora_loss',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'post_loss',
    expression: 'tired',
    text: 'Tch… wasted chances and sloppy tracking. Let’s run it back next week, Míster.',
  },
  {
    id: 'sora_rival_skip_1',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'rival_skip',
    expression: 'serious',
    text: 'Why would I pass to Gio there, Míster? She’d just lose it trying a heel-flick.',
  },
  {
    id: 'sora_rival_skip_2',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'rival_skip',
    expression: 'serious',
    text: 'Keep your hand down, Gio. We don’t need your hero ball right now, Míster.',
  },
  {
    id: 'sora_rival_ignored_1',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'rival_ignored',
    expression: 'serious',
    text: 'Did you see that, Míster?! I’m free at the back post and Gio still won’t square it!',
  },
  {
    id: 'sora_rival_ignored_2',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'rival_ignored',
    expression: 'serious',
    text: 'Another solo dribble into nowhere while I’m unmarked. Fix her head, Míster.',
  },
  {
    id: 'sora_open_net_ignored_1',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'open_net_ignored',
    expression: 'serious',
    text: 'Giovanna, the keeper was on your post! Pass across and I walk it in!',
  },
  {
    id: 'sora_open_net_ignored_2',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'open_net_ignored',
    expression: 'serious',
    text: 'Míster, tell Gio to open her eyes! I was standing in front of an empty net!',
  },
  {
    id: 'sora_open_net_ignored_3',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'open_net_ignored',
    expression: 'serious',
    text: 'Stop showing off, Gio! Square the ball when the goal’s wide open!',
  },
  {
    id: 'sora_duo_pass_1',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'duo_pass',
    expression: 'happy',
    text: 'Hmph. Decent weight on that pass, Gio. Don’t look so proud of yourself.',
  },
  {
    id: 'sora_duo_pass_2',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'duo_pass',
    expression: 'neutral',
    text: 'Not terrible, Gio. Guess you actually looked up for once.',
  },
  {
    id: 'sora_duo_pass_3',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'duo_pass',
    expression: 'happy',
    text: 'Yeah, yeah, nice ball. Keep feeding me like that and maybe we’ll get along.',
  },
  {
    id: 'sora_shot_miss_1',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'shot_miss',
    expression: 'annoyed',
    text: 'Where was everyone on the rebound? I can’t follow up my own shot if nobody runs the back post!',
  },
  {
    id: 'sora_shot_miss_2',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'shot_miss',
    expression: 'serious',
    text: 'Quit yelling at me, Míster! At least I’m taking the shot instead of passing it sideways.',
  },
  {
    id: 'sora_shot_miss_3',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'shot_miss',
    expression: 'annoyed',
    text: 'Gio, Nara, follow the ball! That sat right in the box and nobody moved for it.',
  },
  {
    id: 'sora_shot_miss_mellow_1',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'shot_miss',
    expression: 'annoyed',
    text: 'Tch, pushed it wide. My bad, okay? Don’t stare at me like that, Míster!',
  },
  {
    id: 'sora_shot_miss_mellow_2',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'shot_miss',
    expression: 'fired_up',
    text: 'Ugh, clipped the wrong side of my boot! Next one’s going in, so keep feeding me, Gio!',
  },
  {
    id: 'sora_shot_miss_mellow_3',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'shot_miss',
    expression: 'serious',
    text: 'Yeah, yeah, I rushed it. Their keeper got lucky this time, next chance is mine!',
  },
  {
    id: 'sora_dribble_win_1',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'dribble_win',
    expression: 'fired_up',
    text: 'Better luck next time. You’re way too slow for me.',
  },
  {
    id: 'sora_dribble_win_2',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'dribble_win',
    expression: 'fired_up',
    text: 'Ooh, that was embarrassing. Did you actually think you had me?',
  },
  {
    id: 'sora_dribble_win_3',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'dribble_win',
    expression: 'happy',
    text: 'Not even close to my level. Try keeping up next time.',
  },
  {
    id: 'sora_tackle_win_1',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'tackle_win',
    expression: 'fired_up',
    text: 'Heh. So predictable. I knew which way you were going three steps ago.',
  },
  {
    id: 'sora_tackle_win_2',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'tackle_win',
    expression: 'fired_up',
    text: 'Ugh, I’m getting bored here. Is that really all you’ve got?',
  },
  {
    id: 'sora_tackle_win_3',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'tackle_win',
    expression: 'fired_up',
    text: 'Too slow, too obvious. Wake me up when you try something new.',
  },
  {
    id: 'sora_goal_scored_1',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'goal_scored',
    expression: 'fired_up',
    text: 'Too easy. Did you really think your keeper had a chance?',
  },
  {
    id: 'sora_goal_scored_2',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'goal_scored',
    expression: 'happy',
    text: 'Right where I aimed it! Keep feeding me like that, Míster!',
  },
  {
    id: 'sora_goal_scored_3',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'goal_scored',
    expression: 'fired_up',
    text: 'Goal! Step aside and watch how a real striker finishes!',
  },

  // =========================================================
  // NASTYA ABRAMOVIC (#1, GK — Russian, Deadpan, Woman of Few Words)
  // =========================================================
  {
    id: 'nastya_idle_1',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'menu_idle',
    expression: 'neutral',
    text: 'Lazy runners leave gaps behind. Fix it before {opponent}, Míster.',
  },
  {
    id: 'nastya_idle_2',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'menu_idle',
    expression: 'happy',
    text: 'Gloves ready. Left David Lindqvist’s #1 peg untouched.',
  },
  {
    id: 'nastya_tap_1',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'tap',
    expression: 'serious',
    text: 'Close-range shots. Blink once, concede once, Míster.',
  },
  {
    id: 'nastya_tap_2',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'tap',
    expression: 'happy',
    text: 'Mara’s loud. Still runs faster than her mouth when it counts.',
  },
  {
    id: 'nastya_low_energy',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'low_energy',
    expression: 'tired',
    text: 'Slow legs, late dives. Rest them, Míster.',
  },
  {
    id: 'nastya_spotlight',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'spotlight_tip',
    expression: 'neutral',
    text: '{spotlightCamp}. {spotlightBadge}. Take it, Míster.',
  },
  {
    id: 'nastya_win',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'post_win',
    expression: 'happy',
    text: 'Three points. Quiet night. Good.',
  },
  {
    id: 'nastya_loss',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'post_loss',
    expression: 'serious',
    text: 'Conceded too easy. Tighten the block, Míster.',
  },
  {
    id: 'nastya_opp_goal_1',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'opp_goal',
    expression: 'sad',
    text: 'Two steps late on the shadow, Míster. The woodwork still keeps count.',
  },
  {
    id: 'nastya_opp_goal_2',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'opp_goal',
    expression: 'sad',
    text: 'Funny. I saw that ball cross the line five seconds ago. Nobody listened.',
  },
  {
    id: 'nastya_opp_goal_3',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'opp_goal',
    expression: 'sad',
    text: 'Once, I forgive the blind spot. Leave that post empty again and I stop diving, Míster.',
  },
  {
    id: 'nastya_gk_save_1',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'gk_save',
    expression: 'happy',
    text: 'The door is closed, Míster. No shadow gets past the threshold tonight.',
  },
  {
    id: 'nastya_gk_save_2',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'gk_save',
    expression: 'happy',
    text: 'There is a keeper standing between the iron. Tell them to try again.',
  },
  {
    id: 'nastya_gk_save_3',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'gk_save',
    expression: 'happy',
    text: 'That line stays shut. Even the post remembers who belongs here, Míster.',
  },

  // =========================================================
  // ORGANIC STRATEGY HINTS (Repeat Drill & Neglected Zone)
  // =========================================================
  {
    id: 'vance_repeat_drill',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'repeat_drill',
    expression: 'confused',
    text: 'Wait—we’re running the exact same drill again, Míster? Even my feet tune out after two rounds on the same cones.',
  },
  {
    id: 'silva_repeat_drill',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'repeat_drill',
    expression: 'confused',
    text: 'Um… Míster, doing the same drill twice in one week makes our legs stiff instead of sharper. Maybe switch it up?',
  },
  {
    id: 'sofia_repeat_drill',
    avatarKey: 'avatar_sofia_def',
    trigger: 'repeat_drill',
    expression: 'neutral',
    text: 'Same drill twice, Míster. Muscles stop absorbing reps once the rhythm goes stale. Vary the session.',
  },
  {
    id: 'sora_repeat_drill',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'repeat_drill',
    expression: 'confused',
    text: 'Again with the exact same cones? Change the drill, Míster, we’re just going through the motions now.',
  },
  {
    id: 'nastya_repeat_drill',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'repeat_drill',
    expression: 'neutral',
    text: 'Same drill twice. Hands go dull, Míster. Switch sessions.',
  },
  {
    id: 'any_repeat_drill',
    avatarKey: 'any',
    trigger: 'repeat_drill',
    expression: 'confused',
    text: 'Running the exact same drill twice this week feels stale, Míster. Mixing sessions keeps us sharper.',
  },
  {
    id: 'vance_zone_gap',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'zone_gap',
    expression: 'neutral',
    text: 'Hey Míster, {opponent} is gonna chew straight through our {weakZoneName} if we don’t shore it up before kickoff.',
  },
  {
    id: 'silva_zone_gap',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'zone_gap',
    expression: 'sad',
    text: 'Um… {opponent} looks way stronger than our {weakZoneName} right now, Míster… maybe adjust our setup before kickoff?',
  },
  {
    id: 'sofia_zone_gap',
    avatarKey: 'avatar_sofia_def',
    trigger: 'zone_gap',
    expression: 'neutral',
    text: '{opponent} will target our {weakZoneName} all match, Míster. Shore it up before kickoff.',
  },
  {
    id: 'sora_zone_gap',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'zone_gap',
    expression: 'serious',
    text: 'Look at the board, Míster. Leaving our {weakZoneName} this far behind {opponent} is asking to concede.',
  },
  {
    id: 'nastya_zone_gap',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'zone_gap',
    expression: 'neutral',
    text: '{opponent}. Weak {weakZoneName}. Fix it before kickoff, Míster.',
  },
  {
    id: 'any_zone_gap',
    avatarKey: 'any',
    trigger: 'zone_gap',
    expression: 'serious',
    text: 'Our {weakZoneName} is falling behind {opponent}, Míster. Let’s cover that before kickoff.',
  },

  // =========================================================
  // LIVE MATCH / HALFTIME COURT CALLS
  // =========================================================
  {
    id: 'vance_match_live',
    avatarKey: 'avatar_vance_fwd',
    trigger: 'match_live',
    expression: 'fired_up',
    text: 'Eyes up, Míster! {opponent}’s flank is leaving space—give me the ball in stride!',
  },
  {
    id: 'silva_match_live',
    avatarKey: 'avatar_silva_fwd',
    trigger: 'match_live',
    expression: 'neutral',
    text: 'I can read {opponent}’s press timing, Míster. Tell the wings to cut on my first touch!',
  },
  {
    id: 'sofia_match_live',
    avatarKey: 'avatar_sofia_def',
    trigger: 'match_live',
    expression: 'neutral',
    text: 'Stay compact in the middle against {opponent}. Let them force passes, then spring out.',
  },
  {
    id: 'sora_match_live',
    avatarKey: 'avatar_aoyama_def',
    trigger: 'match_live',
    expression: 'fired_up',
    text: 'Keep feeding my channel, Míster! {opponent}’s marker can’t live with my first step.',
  },
  {
    id: 'nastya_match_live',
    avatarKey: 'avatar_lindqvist_gk',
    trigger: 'match_live',
    expression: 'neutral',
    text: 'Angles are shut, Míster. Hold the seam against {opponent}’s pivot.',
  },
  {
    id: 'any_match_live',
    avatarKey: 'any',
    trigger: 'match_live',
    expression: 'fired_up',
    text: 'Locked in against {opponent}, Míster! Call the tweak on the whiteboard and we’ll execute.',
  },

  // =========================================================
  // GENERIC FALLBACKS ('any') — Always ensures valid line for any trigger
  // =========================================================
  {
    id: 'any_idle',
    avatarKey: 'any',
    trigger: 'menu_idle',
    expression: 'neutral',
    text: 'Focused on Week {week} against {opponent}, Míster. Ready to run whatever drill you set up.',
  },
  {
    id: 'any_tap',
    avatarKey: 'any',
    trigger: 'tap',
    expression: 'happy',
    text: 'All 5 of us are pulling in the same direction. Tell us the tactical plan and we’ll execute!',
  },
  {
    id: 'any_low_energy',
    avatarKey: 'any',
    trigger: 'low_energy',
    expression: 'tired',
    text: 'Squad legs are getting heavy—might be time for a Full Squad Recovery Week soon.',
  },
  {
    id: 'any_spotlight',
    avatarKey: 'any',
    trigger: 'spotlight_tip',
    expression: 'happy',
    text: 'Don’t miss {spotlightBadge} at {spotlightCamp} this week, Míster!',
  },
  {
    id: 'any_breakthrough',
    avatarKey: 'any',
    trigger: 'camp_breakthrough',
    expression: 'happy',
    text: 'What a training block! Everybody’s sharpness skyrocketed this week.',
  },
  {
    id: 'any_slump',
    avatarKey: 'any',
    trigger: 'camp_slump',
    expression: 'tired',
    text: 'Rough week in camp—legs seized up on us. Let’s bounce back smartly.',
  },
  {
    id: 'any_recovery',
    avatarKey: 'any',
    trigger: 'camp_recovery',
    expression: 'happy',
    text: 'Fresh legs and clear heads! We’re flying into Sunday’s match.',
  },
  {
    id: 'any_pre_boss',
    avatarKey: 'any',
    trigger: 'pre_boss',
    expression: 'fired_up',
    text: 'Big Week {week} test coming up vs {opponent}. Let’s bring our best 5-a-side tactical setup!',
  },
  {
    id: 'any_win',
    avatarKey: 'any',
    trigger: 'post_win',
    expression: 'happy',
    text: 'Huge win over {opponent}! Mood in the dressing room is electric right now.',
  },
  {
    id: 'any_draw',
    avatarKey: 'any',
    trigger: 'post_draw',
    expression: 'neutral',
    text: 'A hard-fought point. With a tiny tactical tweak we turn draws into wins.',
  },
  {
    id: 'any_loss',
    avatarKey: 'any',
    trigger: 'post_loss',
    expression: 'serious',
    text: 'Tough match—we learn from the tape and go again next week, Míster.',
  },
];

function getWeakestZoneGapInfo(context: DialogueContextSnapshot): {
  label: string;
  gap: number;
  campHint: string;
} | null {
  if (!context.ourZones || !context.opponentZones) return null;
  const comparisons = [
    {
      label: 'defense & box shape',
      gap: context.opponentZones.attack - context.ourZones.defense,
      campHint: 'Defensive Block & Pressing',
    },
    {
      label: 'midfield control',
      gap: context.opponentZones.midfield - context.ourZones.midfield,
      campHint: 'Possession & GK Clinic',
    },
    {
      label: 'finishing threat',
      gap: context.opponentZones.defense - context.ourZones.attack,
      campHint: 'Attacking & Finishing Drill',
    },
    {
      label: 'transition pace',
      gap: context.opponentZones.pace - context.ourZones.pace,
      campHint: '5v5 Scrimmage or Recovery',
    },
  ].sort((a, b) => b.gap - a.gap);

  const worst = comparisons[0];
  if (!worst || worst.gap < 7) return null;
  return worst;
}

function hasRepeatedNonRecoveryDrill(completed: SquadCampId[] | undefined): boolean {
  if (!completed || completed.length < 2) return false;
  const counts = new Map<SquadCampId, number>();
  for (const id of completed) {
    if (id === 'camp_recovery') continue;
    const next = (counts.get(id) ?? 0) + 1;
    if (next >= 2) return true;
    counts.set(id, next);
  }
  return false;
}

function formatDialogueText(
  template: string,
  player: Player,
  context: DialogueContextSnapshot,
  language: GameLanguage = 'en'
): string {
  const isEs = language === 'es';
  const isJa = language === 'ja';
  const fixture =
    context.fixture ?? getScheduledFixtureForWeek(Math.min(12, context.week));
  const spotlight = context.weeklySpotlights[0];
  const spotlightCampObj = spotlight
    ? SQUAD_CAMP_OPTIONS.find((c) => c.id === spotlight.campId)
    : undefined;
  const firstName = player.name.split(' ')[0] ?? player.name;
  const weakGap = getWeakestZoneGapInfo(context);

  const cleanSpotlightBadge = spotlight?.badge
    ? spotlight.badge.replace(/^[^\p{L}\p{N}]+/u, '').trim()
    : isJa
    ? '週間スポットライト'
    : isEs
    ? 'Destacado semanal'
    : 'Weekly Spotlight';

  const campTitle = spotlightCampObj
    ? localizeCamp(spotlightCampObj, language).title
    : isJa
    ? '練習キャンプ'
    : isEs
    ? 'Práctica'
    : 'Practice Camp';

  const weakZoneEsMap: Record<string, string> = {
    Attack: 'el ataque',
    Defense: 'la defensa',
    Technique: 'la técnica',
    Captaincy: 'la capitanía',
  };
  const weakZoneJaMap: Record<string, string> = {
    Attack: '攻撃面',
    Defense: '守備面',
    Technique: '技術面',
    Captaincy: '主将力',
  };
  const weakZoneText = isJa
    ? weakGap?.label
      ? weakZoneJaMap[weakGap.label] ?? weakGap.label
      : '最終ライン'
    : isEs
    ? weakGap?.label
      ? weakZoneEsMap[weakGap.label] ?? weakGap.label.toLowerCase()
      : 'el fondo'
    : weakGap?.label ?? 'backline shape';

  return template
    .replaceAll('{name}', player.name)
    .replaceAll('{firstName}', firstName)
    .replaceAll('{week}', String(Math.min(12, context.week)))
    .replaceAll('{opponent}', fixture.opponentName)
    .replaceAll('{spotlightBadge}', cleanSpotlightBadge)
    .replaceAll('{spotlightCamp}', campTitle)
    .replaceAll('{weakZoneName}', weakZoneText);
}

/**
 * Resolves the highest-priority contextual trigger from current GameState.
 */
export function resolveContextualTrigger(
  player: Player,
  context: DialogueContextSnapshot
): DialogueTrigger {
  const squadEnergy = getSquadEnergySummary(context.players);
  const fixture =
    context.fixture ?? getScheduledFixtureForWeek(Math.min(12, context.week));

  if (context.isMatchLive) {
    return 'match_live';
  }

  if (
    context.hasPlayedMatchThisWeek &&
    context.latestMatch &&
    context.latestMatch.week === context.week
  ) {
    if (context.latestMatch.pointsEarned === 3) return 'post_win';
    if (context.latestMatch.pointsEarned === 1) return 'post_draw';
    return 'post_loss';
  }

  if (
    (player.injuryWeeksRemaining ?? 0) > 0 ||
    player.status.stamina < 48 ||
    squadEnergy.avgStamina < 55
  ) {
    return 'low_energy';
  }

  if (
    !context.hasRunCampThisWeek &&
    hasRepeatedNonRecoveryDrill(context.completedCampsThisWeek)
  ) {
    return 'repeat_drill';
  }

  if (
    context.hasRunCampThisWeek ||
    (context.completedCampsThisWeek?.length ?? 0) > 0
  ) {
    if (context.lastCampOutcome === 'slump') return 'camp_slump';
    if (context.lastCampOutcome === 'breakthrough') return 'camp_breakthrough';
    if (context.lastCampOutcome === 'recovery') return 'camp_recovery';
  }

  if (getWeakestZoneGapInfo(context)) {
    return 'zone_gap';
  }

  if (fixture.bossPerk || context.week >= 9) {
    return 'pre_boss';
  }

  if (!context.hasRunCampThisWeek && context.weeklySpotlights.length > 0) {
    return 'spotlight_tip';
  }

  return 'menu_idle';
}

export interface PickedCharacterDialogue {
  lineId: string;
  trigger: DialogueTrigger;
  expression: CharacterExpression;
  text: string;
}

/**
 * Picks a contextual or interactive tap line for the featured character,
 * avoiding immediate repeats when cycling via tap.
 */
export function pickCharacterLine(
  player: Player,
  context: DialogueContextSnapshot,
  options?: {
    mode?: 'auto' | 'tap';
    triggerOverride?: DialogueTrigger;
    excludeLineId?: string | null;
    rng?: () => number;
    language?: GameLanguage;
  }
): PickedCharacterDialogue {
  const mode = options?.mode ?? 'auto';
  const rng = options?.rng ?? Math.random;
  const contextualTrigger =
    options?.triggerOverride ?? resolveContextualTrigger(player, context);

  const playerLines = CHARACTER_DIALOGUE_POOL.filter(
    (l) => l.avatarKey === player.avatarKey
  );
  const pool =
    playerLines.length > 0
      ? playerLines
      : CHARACTER_DIALOGUE_POOL.filter((l) => l.avatarKey === 'any');

  let candidates: CharacterDialogueLine[] = [];
  if (mode === 'tap') {
    // Mix character-specific tap banter + current context trigger + idle lines
    candidates = pool.filter(
      (l) =>
        l.trigger === 'tap' ||
        l.trigger === contextualTrigger ||
        l.trigger === 'menu_idle'
    );
  } else {
    candidates = pool.filter((l) => l.trigger === contextualTrigger);
    if (
      player.avatarKey === 'avatar_aoyama_def' &&
      contextualTrigger === 'shot_miss'
    ) {
      const isMaraMellowed = Boolean(
        context.seenStorySceneIds?.includes('story_gio_ch3_turning_point') ||
          context.seenStorySceneIds?.includes('story_mara_ch3_lindqvist') ||
          context.week >= 7
      );
      const filteredMara = candidates.filter((c) =>
        isMaraMellowed
          ? c.id.startsWith('sora_shot_miss_mellow_')
          : !c.id.startsWith('sora_shot_miss_mellow_')
      );
      if (filteredMara.length > 0) {
        candidates = filteredMara;
      }
    }
    if (candidates.length === 0) {
      candidates = CHARACTER_DIALOGUE_POOL.filter(
        (l) => l.avatarKey === 'any' && l.trigger === contextualTrigger
      );
    }
    if (candidates.length === 0) {
      candidates = pool.filter((l) => l.trigger === 'menu_idle');
    }
  }

  if (options?.excludeLineId && candidates.length > 1) {
    const filtered = candidates.filter((c) => c.id !== options.excludeLineId);
    if (filtered.length > 0) {
      candidates = filtered;
    }
  }

  const fallbackLine: CharacterDialogueLine =
    candidates[0] ??
    CHARACTER_DIALOGUE_POOL.find((l) => l.avatarKey === 'any')!;

  const chosen =
    candidates.length > 1
      ? candidates[Math.min(candidates.length - 1, Math.floor(rng() * candidates.length))] ??
        fallbackLine
      : fallbackLine;

  const lang = options?.language ?? 'en';
  const rawText =
    lang === 'ja'
      ? CHARACTER_DIALOGUE_JA[chosen.id] ?? chosen.text
      : lang === 'es'
      ? CHARACTER_DIALOGUE_ES[chosen.id] ?? chosen.text
      : chosen.text;

  return {
    lineId: chosen.id,
    trigger: chosen.trigger,
    expression: chosen.expression,
    text: formatDialogueText(rawText, player, context, lang),
  };
}

/**
 * Generates Amelia's short, natural spoken reaction for her CharacterStage
 * speech bubble right after full-time.
 */
export function buildAmeliaPostMatchComment(
  match: MatchResult,
  fixture?: WeeklyFixtureDefinition | null,
  language: GameLanguage = 'en'
): string {
  const oppName = fixture?.opponentName ?? match.eventName;
  const hasKeeperAlarm = match.logMessages.some((m) =>
    m.includes('[TACTICAL ALARM]')
  );
  const failed = (match.statChecks ?? []).filter((c) => !c.passed);

  if (language === 'ja') {
    if (match.penaltyShootout) {
      return match.penaltyShootout.won
        ? `お疲れさまでした、ミスター！${oppName}とのPK戦を勝ち切るのは本当に度胸がいりますね。`
        : `惜しいPK敗戦でしたね、ミスター。みんな最後まで食らいついていましたし、また切り替えていきましょう。`;
    }
    if (match.pointsEarned === 3) {
      if (match.goalsFor - match.goalsAgainst >= 2) {
        return `お見事です、ミスター！立ち上がりから動きがキレていて、${oppName}を完全に支配していましたね。`;
      }
      return `ナイス勝利です、ミスター！${oppName}との接戦でしたが、みんなよく勝ち切りました。`;
    }
    if (match.pointsEarned === 1) {
      return `いい粘りでしたよ、ミスター。あと一歩です、戦術を少し微調整すれば勝ち点3に届きます。`;
    }
    if (hasKeeperAlarm) {
      return `厳しい結果でしたね、ミスター。本職ゴレイラ不在でエリア内がかなりバタついてしまいました。`;
    }
    if (failed.some((c) => c.attribute === 'defending')) {
      return `手痛い一戦でしたね、ミスター。${oppName}に背後を使われすぎました。お時間のある時に詳細レポートをご確認ください。`;
    }
    return `${oppName}戦は悔しい結果になりましたね、ミスター。振り返りを確認して、今週また立て直しましょう。`;
  }

  if (language === 'es') {
    if (match.penaltyShootout) {
      return match.penaltyShootout.won
        ? `¡Buen trabajo, Míster! Aguantar firmes en los penales contra ${oppName} requiere temple.`
        : `Dura derrota por penales, Míster. Las chicas pelearon hasta el último tiro, vamos a levantarnos.`;
    }
    if (match.pointsEarned === 3) {
      if (match.goalsFor - match.goalsAgainst >= 2) {
        return `¡Buen trabajo, Míster! Las chicas salieron filosas desde el inicio y controlaron por completo a ${oppName}.`;
      }
      return `¡Buen triunfo, Míster! Partido cerrado contra ${oppName}, y las chicas lo supieron cerrar.`;
    }
    if (match.pointsEarned === 1) {
      return `Buen esfuerzo ahí afuera, Míster. Estamos cerca, con un ajuste táctico ese empate se vuelve triunfo.`;
    }
    if (hasKeeperAlarm) {
      return `Resultado duro, Míster. Jugar sin una arquera natural dejó a las chicas sufriendo dentro del área.`;
    }
    if (failed.some((c) => c.attribute === 'defending')) {
      return `Partido bravo, Míster. ${oppName} encontró demasiado espacio a nuestra espalda; revise el análisis cuando quiera.`;
    }
    return `Partido duro contra ${oppName}, Míster. Revise el resumen cuando esté listo y ajustamos esta semana.`;
  }

  if (match.penaltyShootout) {
    return match.penaltyShootout.won
      ? `Good work, Míster! Holding steady through penalties against ${oppName} takes real nerve.`
      : `Rough shootout loss, Míster. The girls fought hard right to the spot—we'll bounce back.`;
  }

  if (match.pointsEarned === 3) {
    if (match.goalsFor - match.goalsAgainst >= 2) {
      return `Good work, Míster! The girls looked sharp from kickoff and completely controlled ${oppName}.`;
    }
    return `Nice win, Míster! Tight game against ${oppName}, and the girls closed it out.`;
  }

  if (match.pointsEarned === 1) {
    return `Good effort out there, Míster. We're close—one tactical tweak turns that draw into three points.`;
  }

  if (hasKeeperAlarm) {
    return `Tough result, Míster. Playing without a natural keeper left the girls scrambling in the box.`;
  }

  if (failed.some((c) => c.attribute === 'defending')) {
    return `Rough one, Míster. ${oppName} found too much space behind us—open the debrief when you're ready.`;
  }

  return `Tough match against ${oppName}, Míster. Check the breakdown when you're ready and we'll adjust this week.`;
}

export interface DebriefPlayerStatLine {
  playerId: string;
  name: string;
  shortName: string;
  role: 'GK' | 'DEF' | 'MID' | 'FWD';
  goals: number;
  assists: number;
  shots: number;
  passesCompleted: number;
  passesAttempted: number;
  interceptions: number;
  saves: number;
  rating: number;
}

export interface DebriefLiveStats {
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
  playerStats?: Record<string, DebriefPlayerStatLine>;
}

export interface AmeliaDebriefZoneMeter {
  attribute: string;
  zoneLabel: string;
  verdict: string;
  passed: boolean;
  tiltRatio: number;
  halftimeShift: 'flipped_for' | 'flipped_against' | null;
}

export interface AmeliaDebriefReport {
  headline: string;
  zoneMeters: AmeliaDebriefZoneMeter[];
  halftimeShiftNote: string | null;
  filmNotes: string[];
  playerCallouts: string[];
  nextPracticeFocus: string;
}

/**
 * Builds structured, number-free post-match film analysis for Amelia's
 * collapsible Full-Time Debrief dropdown.
 */
export function buildAmeliaPostMatchDebrief(
  match: MatchResult,
  fixture?: WeeklyFixtureDefinition | null,
  matchStats?: DebriefLiveStats | null,
  players?: Player[],
  language: GameLanguage = 'en'
): AmeliaDebriefReport {
  const isEs = language === 'es';
  const isJa = language === 'ja';
  const resultWord = isJa
    ? match.penaltyShootout
      ? match.penaltyShootout.won
        ? 'PK戦での勝利'
        : 'PK戦での敗戦'
      : match.pointsEarned === 3
      ? match.score >= 76
        ? '完勝'
        : match.score >= 62
        ? '快勝'
        : '競り勝った勝利'
      : match.pointsEarned === 1
      ? '接戦の引き分け'
      : match.score >= 58
      ? '惜敗'
      : '厳しい敗戦'
    : isEs
    ? match.penaltyShootout
      ? match.penaltyShootout.won
        ? 'victoria por penales'
        : 'derrota por penales'
      : match.pointsEarned === 3
      ? match.score >= 76
        ? 'triunfo contundente'
        : match.score >= 62
        ? 'triunfo limpio'
        : 'triunfo trabajado'
      : match.pointsEarned === 1
      ? 'empate cerrado'
      : match.score >= 58
      ? 'derrota ajustada'
      : 'derrota dura'
    : match.penaltyShootout
    ? match.penaltyShootout.won
      ? 'a shootout win'
      : 'a shootout defeat'
    : match.pointsEarned === 3
    ? match.score >= 76
      ? 'a commanding win'
      : match.score >= 62
      ? 'a clean win'
      : 'a hard-fought win'
    : match.pointsEarned === 1
    ? 'a tight draw'
    : match.score >= 58
    ? 'a narrow defeat'
    : 'a difficult defeat';

  const oppName = fixture?.opponentName ?? match.eventName;
  const oppTactic = fixture?.favoredTactic;
  const ourTacticLabel = localizeTactic(match.tactic, language);
  const oppTacticLabel = oppTactic ? localizeTactic(oppTactic, language) : undefined;
  const setupSummary = `${match.formation ?? '1-2-2'} (${ourTacticLabel}${
    oppTacticLabel ? ` ${isJa ? 'vs' : isEs ? 'contra' : 'into'} ${oppTacticLabel}` : ''
  })`;
  const headline = isJa
    ? `${oppName}戦のフルタイム分析: ${setupSummary}で${resultWord}。`
    : isEs
    ? `Lectura final ante ${oppName}: ${resultWord} con ${setupSummary}.`
    : `Full-time read against ${oppName}: ${resultWord} running ${setupSummary}.`;

  const zoneLabelMap: Record<string, string> = isJa
    ? {
        passing: '中盤・ビルドアップ',
        shooting: '敵陣フィニッシュ',
        defending: '守備ボックス・GK',
        pace: '切り替え・戻り',
      }
    : isEs
    ? {
        passing: 'Mediocampo y Salida',
        shooting: 'Definición arriba',
        defending: 'Área y Arco',
        pace: 'Transiciones y Repliegue',
      }
    : {
        passing: 'Midfield & Build-Up',
        shooting: 'Final-Third Finishing',
        defending: 'Defensive Box & GK',
        pace: 'Transitions & Recovery',
      };

  const firstHalfMap = new Map(
    (match.firstHalfStatChecks ?? []).map((c) => [c.attribute, c])
  );

  const checks = match.statChecks ?? [];
  const zoneMeters: AmeliaDebriefZoneMeter[] = checks.map((sc) => {
    const diff = sc.actualValue - sc.requiredValue;
    const verdict = isJa
      ? sc.passed
        ? diff >= 8
          ? '圧倒'
          : diff >= 2
          ? '優勢'
          : '合格'
        : diff <= -8
        ? '露出'
        : diff <= -3
        ? '劣勢'
        : '僅差'
      : isEs
      ? sc.passed
        ? diff >= 8
          ? 'Dominio'
          : diff >= 2
          ? 'Ventaja nuestra'
          : 'Justo'
        : diff <= -8
        ? 'Expuestas'
        : diff <= -3
        ? 'Superadas'
        : 'Brecha leve'
      : sc.passed
      ? diff >= 8
        ? 'Dominant'
        : diff >= 2
        ? 'Edge Ours'
        : 'Just Enough'
      : diff <= -8
      ? 'Exposed'
      : diff <= -3
      ? 'Outmatched'
      : 'Slight Gap';

    const rawRatio = Math.max(-1, Math.min(1, diff / 14));
    const tiltRatio = sc.passed
      ? Math.max(0.16, rawRatio)
      : Math.min(-0.16, rawRatio);

    const firstHalf = firstHalfMap.get(sc.attribute);
    let halftimeShift: AmeliaDebriefZoneMeter['halftimeShift'] = null;
    if (firstHalf) {
      if (!firstHalf.passed && sc.passed) {
        halftimeShift = 'flipped_for';
      } else if (firstHalf.passed && !sc.passed) {
        halftimeShift = 'flipped_against';
      }
    }

    return {
      attribute: sc.attribute,
      zoneLabel: zoneLabelMap[sc.attribute] ?? sc.label ?? sc.attribute,
      verdict,
      passed: sc.passed,
      tiltRatio,
      halftimeShift,
    };
  });

  // Halftime vs Full-Time shift note
  let halftimeShiftNote: string | null = null;
  if ((match.firstHalfStatChecks?.length ?? 0) > 0 && checks.length > 0) {
    const flippedFor = zoneMeters.filter((z) => z.halftimeShift === 'flipped_for');
    const flippedAgainst = zoneMeters.filter(
      (z) => z.halftimeShift === 'flipped_against'
    );
    const changedSetup =
      (match.halftimeTactic && match.halftimeTactic !== match.tactic) ||
      (match.halftimeFormation && match.halftimeFormation !== match.formation);
    const switchCue = isJa
      ? changedSetup
        ? `ハーフタイムに${match.formation ?? '1-2-2'}（${ourTacticLabel}）へ切り替えたこと`
        : '後半も形を維持したこと'
      : isEs
      ? changedSetup
        ? `Pasar a ${match.formation ?? '1-2-2'} (${ourTacticLabel}) en el descanso`
        : 'Mantener el dibujo tras el descanso'
      : changedSetup
      ? `Switching to ${match.formation ?? '1-2-2'} (${match.tactic}) at the break`
      : 'Sticking to our shape after the break';

    if (flippedFor.length > 0 && flippedAgainst.length === 0) {
      halftimeShiftNote = isJa
        ? `${switchCue}が当たり、${flippedFor.map((z) => z.zoneLabel).join('と')}の主導権を取り戻しました。`
        : isEs
        ? `${switchCue} dio resultado: dimos vuelta ${flippedFor
            .map((z) => z.zoneLabel.toLowerCase())
            .join(' y ')} a nuestro favor.`
        : `${switchCue} paid off: we swung ${flippedFor
            .map((z) => z.zoneLabel.toLowerCase())
            .join(' and ')} back into our column.`;
    } else if (flippedAgainst.length > 0 && flippedFor.length === 0) {
      halftimeShiftNote = isJa
        ? `${switchCue}の後、終盤に${flippedAgainst.map((z) => z.zoneLabel).join('と')}で押し込まれました。`
        : isEs
        ? `${switchCue} nos dejó corriendo atrás al final: perdimos control en ${flippedAgainst
            .map((z) => z.zoneLabel.toLowerCase())
            .join(' y ')} en el segundo tiempo.`
        : `${switchCue} left us chasing late: we lost our grip on ${flippedAgainst
            .map((z) => z.zoneLabel.toLowerCase())
            .join(' and ')} after the interval.`;
    } else if (flippedFor.length > 0 && flippedAgainst.length > 0) {
      halftimeShiftNote = isJa
        ? `${switchCue}で主導権が入れ替わり、${flippedFor[0]!.zoneLabel}を改善した一方、${flippedAgainst[0]!.zoneLabel}は終盤に落ちました。`
        : isEs
        ? `${switchCue} repartió el dominio: mejoramos en ${flippedFor[0]!.zoneLabel.toLowerCase()}, aunque ${flippedAgainst[0]!.zoneLabel.toLowerCase()} bajó al cierre.`
        : `${switchCue} traded control: we picked up ${flippedFor[0]!.zoneLabel.toLowerCase()}, though ${flippedAgainst[0]!.zoneLabel.toLowerCase()} dipped late.`;
    } else if (checks.every((c) => c.passed)) {
      halftimeShiftNote = isJa
        ? '立ち上がりから終了の笛まで主導権を握り続け、相手に流れを渡しませんでした。'
        : isEs
        ? 'Sostuvimos el control de principio a fin sin dejarles dar vuelta ninguna fase.'
        : 'Held control from kickoff through full time without letting them turn any phase.';
    } else {
      const stillDown = checks.filter((c) => !c.passed);
      if (stillDown.length >= 3) {
        halftimeShiftNote = isJa
          ? `${switchCue}でも後半の相手プレスを跳ね返し切れませんでした。`
          : isEs
          ? `${switchCue} no alcanzó para frenar su presión en el segundo tiempo.`
          : `${switchCue} could not swing the tide against their second-half pressure.`;
      } else {
        halftimeShiftNote = isJa
          ? `${switchCue}で後半は落ち着きましたが、${zoneLabelMap[stillDown[0]!.attribute] ?? stillDown[0]!.attribute}の差が残りました。`
          : isEs
          ? `${switchCue} ordenó el complemento, aunque persistió la brecha en ${(
              zoneLabelMap[stillDown[0]!.attribute] ?? stillDown[0]!.attribute
            ).toLowerCase()}.`
          : `${switchCue} steadied the second half, though the gap in ${(
              zoneLabelMap[stillDown[0]!.attribute] ?? stillDown[0]!.attribute
            ).toLowerCase()} lingered.`;
      }
    }
  }

  // Concrete Futsal Film Notes
  const hasBossAlert = match.logMessages.some((m) =>
    m.includes('[BOSS PERK ALERT]')
  );
  const hasKeeperAlarm = match.logMessages.some((m) =>
    m.includes('[TACTICAL ALARM]')
  );

  const checkByAttr = new Map(checks.map((c) => [c.attribute, c]));
  const passCheck = checkByAttr.get('passing');
  const shotCheck = checkByAttr.get('shooting');
  const defCheck = checkByAttr.get('defending');
  const paceCheck = checkByAttr.get('pace');

  const totalPoss = matchStats
    ? Math.max(1, matchStats.homePossessionTicks + matchStats.awayPossessionTicks)
    : 0;
  const homePossShare =
    totalPoss > 0 && matchStats
      ? matchStats.homePossessionTicks / totalPoss
      : null;

  const filmNotes: string[] = [];

  if (homePossShare !== null && homePossShare >= 0.56 && passCheck?.passed) {
    filmNotes.push(
      isJa
        ? '鋭いワンツーと三人目の落としで、相手のファーストプレスを綺麗に剥がせていました。'
        : isEs
        ? 'Paredes cortas y descargas de cara al tercer hombre superaron limpio su primera presión.'
        : 'Crisp wall passes and third-man layoffs kept the ball moving cleanly past their first press.'
    );
  } else if (passCheck?.passed) {
    filmNotes.push(
      isJa
        ? '中盤のローテーションで中央のレーンを守り、ビルドアップでの危険なロストを防げました。'
        : isEs
        ? 'La rotación en el medio protegió el carril central y evitó pérdidas peligrosas en salida.'
        : 'Our midfield rotation protected the central corridor and avoided risky turnovers in build-up.'
    );
  } else if (passCheck) {
    filmNotes.push(
      homePossShare !== null && homePossShare <= 0.44
        ? isJa
          ? '相手プレスにサイドへ追い込まれ、中盤と繋ぐ前に苦し紛れのクリアが増えました。'
          : isEs
          ? 'Su presión nos encerró en la banda, forzando despejes apurados antes de conectar por el medio.'
          : 'Their press pinned our build-up wide, forcing hurried clearances before we could link through midfield.'
        : isJa
        ? '中盤のパスコースが詰まり、前線へ良いボールが通りませんでした。技術を磨くと崩しやすくなります。'
        : isEs
        ? 'Los carriles de pase se cerraron en el medio y nuestras delanteras quedaron aisladas. Subir Técnica destraba estas llegadas.'
        : 'Passing lanes closed in midfield, starving our forwards of clean looks. Higher Technique keeps the ball flowing.'
    );
  }

  if (matchStats) {
    if (matchStats.homeShots >= 6 && match.goalsFor <= 1) {
      filmNotes.push(
        matchStats.awaySaves >= 5
          ? isJa
            ? 'エリア周辺で何度も好機を作りましたが、相手GKに鋭いコースを止められました。'
            : isEs
            ? 'Generamos muchas chances claras cerca del área, pero su arquera tapó los ángulos más finos.'
            : 'We carved out plenty of looks around the arc, though their goalkeeper shut down the sharpest angles.'
          : isJa
          ? '敵陣でシュート自体は多く打てましたが、急ぎすぎて決定機を逃しています。'
          : isEs
          ? 'Llegamos con frecuencia al último tercio, pero remates apurados dejaron goles claros en el camino.'
          : 'Shots flowed regularly in the final third, but hurried strikes left quality chances on the table.'
      );
    } else if (match.goalsFor >= 2 && shotCheck?.passed) {
      filmNotes.push(
        isJa
          ? '辛抱強い動き出しで相手DFを釣り出し、ファーポストでの綺麗なフィニッシュに繋げました。'
          : isEs
          ? 'La movilidad con paciencia sacó marcas del área y abrió definiciones limpias al segundo palo.'
          : 'Patient movement pulled markers out of the D and opened clean finishes at the far post.'
      );
    } else if (shotCheck && !shotCheck.passed) {
      filmNotes.push(
        isJa
          ? '相手最終ラインにエリア外へ押し出され、枠を捉える形がほとんど作れませんでした。'
          : isEs
          ? 'Su última línea mantuvo a nuestras delanteras lejos del área y casi sin tiros limpios.'
          : 'Their backline kept our attackers outside the arc with very few clean looks on frame.'
      );
    }
  } else if (shotCheck) {
    filmNotes.push(
      shotCheck.passed
        ? isJa
          ? '前線のスペーシングが良く、サイドが空くたびに高確率のシュートコースが生まれていました。'
          : isEs
          ? 'El buen reparto de espacios arriba abrió carriles claros de tiro cada vez que se liberó la banda.'
          : 'Final-third spacing created high-percentage shooting lanes whenever the wing opened up.'
        : isJa
        ? '前線が孤立し、逆サイドからのサポートが間に合っていませんでした。'
        : isEs
        ? 'Nuestras delanteras quedaron aisladas arriba sin suficiente llegada al segundo palo.'
        : 'Our forwards stayed isolated up top without enough support arriving on the weak side.'
    );
  }

  if (hasKeeperAlarm) {
    const gkPlayer = players?.find((p) => p.position === 'GK');
    const gkFirst = gkPlayer ? gkPlayer.name.split(' ')[0] : 'Nastya';
    filmNotes.push(
      isJa
        ? `本職ゴレイラ不在でスタートしたため、折り返しでファー詰めが丸空きになりました。${gkFirst}をゴールに据えてください。`
        : isEs
        ? `Arrancar sin una arquera natural dejó el segundo palo desprotegido en los pases atrás. Mantén a ${gkFirst} bajo los tres palos.`
        : `Starting without a natural goalkeeper left the back post unprotected on cutbacks. Keep ${gkFirst} between the sticks.`
    );
  } else if (hasBossAlert) {
    filmNotes.push(
      isJa
        ? '要所で相手のゲームプランにこちらの布陣を突かれました。試合前に相手の癖を確認しましょう。'
        : isEs
        ? 'Su plan de partido castigó nuestro esquema en momentos clave. Revisa sus hábitos antes del pitazo inicial.'
        : 'Their matchday gameplan punished our tactical shape at key moments. Check their pre-match habits before kickoff.'
    );
  } else if (matchStats && matchStats.homeInterceptions >= 7 && defCheck?.passed) {
    filmNotes.push(
      isJa
        ? 'パスラインへの積極的なインターセプトで、エリアに届く前に相手のカウンターを断ち切れました。'
        : isEs
        ? 'Anticipar con decisión las líneas de pase cortó sus contragolpes antes de pisar nuestra área.'
        : 'Aggressive stepping into passing lanes cut off their counter-attacks before they reached our D.'
    );
  } else if (defCheck && !defCheck.passed) {
    filmNotes.push(
      paceCheck && !paceCheck.passed
        ? isJa
          ? 'ロスト時にラインが間延びし、速攻でボックス内を晒してしまいました。'
          : isEs
          ? 'Las pérdidas nos agarraron abiertas, dejando el área expuesta en transiciones rápidas.'
          : 'Turnovers caught our lines spread apart, leaving the box exposed on quick breaks.'
        : isJa
        ? 'セット攻撃でフィクソとGKの間のスペースに何度も走り込まれていました。'
        : isEs
        ? 'Sus atacantes siguieron colándose entre nuestra Fixo y la arquera en jugadas armadas.'
        : 'Runners kept sneaking into the space between our fixo and goalkeeper on set attacks.'
    );
  } else if (paceCheck && !paceCheck.passed) {
    filmNotes.push(
      isJa
        ? '終盤は戻りのスプリントで脚が重くなり、こぼれ球を相手に拾われました。'
        : isEs
        ? 'Se notaron las piernas pesadas en el repliegue al final, dejándoles las segundas pelotas.'
        : 'Heavy legs showed in recovery sprints late on, letting them win loose second balls.'
    );
  } else if (paceCheck?.passed && defCheck?.passed) {
    filmNotes.push(
      isJa
        ? 'コート全体で連動したスライドができ、中央の隙間を消してファーポストを守り切りました。'
        : isEs
        ? 'La basculación sincronizada cerró los huecos a tiempo y protegió el segundo palo.'
        : 'Synchronized shifting across the court closed seams early and protected the far post.'
    );
  }

  // Name-Drop the Girls Who Tilted Each Phase (first names only, zero numbers)
  const playerCallouts: string[] = [];
  const statLines = matchStats?.playerStats
    ? Object.values(matchStats.playerStats)
    : [];
  const firstNameOf = (line: DebriefPlayerStatLine) =>
    line.name.split(' ')[0] || line.shortName;

  if (statLines.length > 0) {
    const outfield = statLines.filter((l) => l.role !== 'GK');
    const gkLine = statLines.find((l) => l.role === 'GK');

    const topAttacker = [...outfield].sort(
      (a, b) =>
        b.goals * 2.5 + b.assists * 1.6 + b.shots * 0.2 -
        (a.goals * 2.5 + a.assists * 1.6 + a.shots * 0.2)
    )[0];

    if (topAttacker && (topAttacker.goals >= 1 || topAttacker.assists >= 1)) {
      const fn = firstNameOf(topAttacker);
      if (topAttacker.goals >= 2) {
        playerCallouts.push(
          isJa
            ? `${fn}が容赦なく前線を引っ張り、相手のわずかな隙をことごとく仕留めました。`
            : isEs
            ? `${fn} lideró el ataque sin descanso, castigando cada medio paso que regaló su marca.`
            : `${fn} led the line relentlessly, punishing every half-step their markers gave away.`
        );
      } else if (topAttacker.assists >= 2) {
        playerCallouts.push(
          isJa
            ? `${fn}が鋭いラストパスで相手守備を切り裂き、決定機を量産しました。`
            : isEs
            ? `${fn} rompió su defensa con pases finales filosos para dejar solas a sus compañeras.`
            : `${fn} kept slicing open their defense with sharp final passes to set up teammates.`
        );
      } else if (topAttacker.goals >= 1 && topAttacker.assists >= 1) {
        playerCallouts.push(
          isJa
            ? `${fn}がテンポの上がった場面でフィニッシュと繋ぎの両方を牽引しました。`
            : isEs
            ? `${fn} empujó tanto la definición como las paredes cada vez que subió el ritmo.`
            : `${fn} drove both our finishing and link-up play whenever the tempo picked up.`
        );
      } else if (topAttacker.goals >= 1) {
        playerCallouts.push(
          isJa
            ? `${fn}がゴール前で訪れた好機を逃さず、見事に決め切りました。`
            : isEs
            ? `${fn} aprovechó limpio su ocasión cuando por fin se abrió el hueco frente al arco.`
            : `${fn} took her chance cleanly when the opening finally appeared in front of goal.`
        );
      } else {
        playerCallouts.push(
          isJa
            ? `${fn}が相手ライン間のポケットを見つけ、最良の崩しを引き出しました。`
            : isEs
            ? `${fn} encontró espacios entre líneas para destrabar nuestra mejor jugada de ataque.`
            : `${fn} found pockets between their lines to unlock our best attacking move.`
        );
      }
    }

    const topEngine = [...outfield]
      .filter((l) => l.playerId !== topAttacker?.playerId)
      .sort(
        (a, b) =>
          b.interceptions * 2 +
          b.passesCompleted * 0.35 +
          b.assists -
          (a.interceptions * 2 + a.passesCompleted * 0.35 + a.assists)
      )[0];

    if (topEngine) {
      const fn = firstNameOf(topEngine);
      if (topEngine.interceptions >= 3 && (topEngine.role === 'DEF' || topEngine.interceptions >= topEngine.passesCompleted * 0.25)) {
        playerCallouts.push(
          isJa
            ? `${fn}が絶妙なタイミングで最終ラインを支え、危険が膨らむ前にパスを摘みました。`
            : isEs
            ? `${fn} sostuvo el fondo con lectura justa, anticipando el pase antes de que creciera el peligro.`
            : `${fn} anchored the back with crisp timing, reading their pass triggers before danger built.`
        );
      } else if (topEngine.passesCompleted >= 8 || topEngine.rating >= 7.0) {
        playerCallouts.push(
          isJa
            ? `${fn}がプレッシャー下でもテンポを保ち、味方に綺麗なパスコースを提供しました。`
            : isEs
            ? `${fn} mantuvo el ritmo bajo presión y ofreció siempre líneas limpias de descarga.`
            : `${fn} kept our tempo steady under pressure and gave teammates clean outlet angles.`
        );
      }
    }

    if (gkLine) {
      const gkName = firstNameOf(gkLine);
      if (gkLine.saves >= 4) {
        playerCallouts.push(
          isJa
            ? `${gkName}が背後に抜けられた場面で決定的な反応セーブを連発し、チームを救いました。`
            : isEs
            ? `${gkName} salvó al fondo con atajadas de reflejo clave cuando se colaron por atrás.`
            : `${gkName} bailed out the backline with crucial reaction saves when runners slipped behind.`
        );
      } else if (match.goalsAgainst >= 3 && defCheck && !defCheck.passed) {
        playerCallouts.push(
          isJa
            ? `フィールド陣のカバーが足りず、${gkName}が至近距離からのシュートに晒されすぎました。`
            : isEs
            ? `${gkName} quedó expuesta a demasiados tiros a quemarropa sin suficiente cobertura de las cuatro de campo.`
            : `${gkName} faced too many point-blank looks without enough screening from the outfield four.`
        );
      }
    }

    const quietPlayer = [...outfield]
      .filter(
        (l) =>
          l.playerId !== topAttacker?.playerId &&
          l.playerId !== topEngine?.playerId
      )
      .sort((a, b) => a.rating - b.rating)[0];

    if (
      quietPlayer &&
      playerCallouts.length < 3 &&
      (quietPlayer.rating <= 6.2 ||
        (quietPlayer.goals === 0 &&
          quietPlayer.assists === 0 &&
          quietPlayer.shots === 0 &&
          match.pointsEarned < 3))
    ) {
      const fn = firstNameOf(quietPlayer);
      playerCallouts.push(
        quietPlayer.role === 'DEF'
          ? isJa
            ? `${fn}は守備で引き伸ばされ、カバーリングに追われる時間が長くなりました。`
            : isEs
            ? `${fn} quedó exigida en defensa y pasó buena parte del partido corriendo en repliegue.`
            : `${fn} was stretched defensively and spent much of the night chasing recovery angles.`
          : isJa
          ? `${fn}はスペースで綺麗なタッチを得られず、危険なレーンで配球を受けられませんでした。`
          : isEs
          ? `${fn} batalló para recibir cómoda con espacio y casi no tuvo juego en carriles peligrosos.`
          : `${fn} struggled to get clean touches in space and rarely saw service in dangerous lanes.`
      );
    }
  }

  // Actionable Next Practice Focus
  const failed = [...checks]
    .filter((c) => !c.passed)
    .sort((a, b) => a.actualValue - a.requiredValue - (b.actualValue - b.requiredValue));

  let nextPracticeFocus: string;
  if (hasKeeperAlarm) {
    nextPracticeFocus = isJa
      ? '他の調整をする前に、まず先発メンバーに本職ゴレイラを戻しましょう。'
      : isEs
      ? 'Devuelve a una arquera natural al quinteto titular antes de tocar cualquier otro ajuste.'
      : 'Restore a natural goalkeeper in the starting lineup before tinkering with anything else.';
  } else if (hasBossAlert) {
    nextPracticeFocus = isJa
      ? '次の日曜までに相手のスカウティング傾向を見直し、相性の良い布陣を選びましょう。'
      : isEs
      ? 'Repasa los hábitos del rival y elige un esquema que le haga contra antes del domingo.'
      : 'Review opponent scouting habits and pick a counter shape before next Sunday.';
  } else if (failed.length > 0) {
    const worstAttr = failed[0]!.attribute;
    nextPracticeFocus = isJa
      ? worstAttr === 'defending'
        ? '今週は「守備ブロック＆プレス」を優先し、ボックス内のカバーを締め直しましょう。'
        : worstAttr === 'passing'
        ? '今週は「ポゼッション＆GK」を優先し、プレス下でのパス回しを磨きましょう。'
        : worstAttr === 'shooting'
        ? '今週は「攻撃＆決定力」を優先し、敵陣でのチャンスを得点に繋げましょう。'
        : '「実戦5v5紅白戦」と休養を織り交ぜて、終盤まで動ける脚を維持しましょう。'
      : isEs
      ? worstAttr === 'defending'
        ? 'Prioriza Bloque defensivo y presión esta semana para cerrar mejor el área.'
        : worstAttr === 'passing'
        ? 'Prioriza Posesión y clínica de arco para afinar los triángulos de salida bajo presión.'
        : worstAttr === 'shooting'
        ? 'Prioriza Ataque y definición para convertir las llegadas en goles claros.'
        : 'Alterna Picado 5v5 con recuperación para llegar con piernas frescas al cierre.'
      : worstAttr === 'defending'
      ? 'Prioritize Defensive Block & Pressing this week to tighten box coverage.'
      : worstAttr === 'passing'
      ? 'Prioritize Possession & GK Clinic to sharpen build-up triangles under press.'
      : worstAttr === 'shooting'
      ? 'Prioritize Attacking & Finishing Drill so final-third entries turn into clear goals.'
      : 'Mix 5v5 Scrimmage with recovery work so transition legs stay sharp late.';
  } else if (match.pointsEarned < 3) {
    nextPracticeFocus = isJa
      ? 'ゴール前の差は紙一重でした。決定力の落ち着きを磨き、万全の鮮度で日曜に臨みましょう。'
      : isEs
      ? 'El margen frente al arco fue mínimo. Afina la definición y cuida la frescura para el domingo.'
      : 'Margins were razor-thin in front of goal. Sharpen finishing composure and stay fresh for Sunday.';
  } else {
    nextPracticeFocus = isJa
      ? '全コートゾーンで綺麗な遂行でした。チームの体力バランスを保って来週へ向かいましょう。'
      : isEs
      ? 'Ejecución limpia en todas las zonas. Mantén equilibrada la energía del plantel para la próxima fecha.'
      : 'Clean execution across every court zone. Keep squad energy balanced heading into next week.';
  }

  return {
    headline,
    zoneMeters,
    halftimeShiftNote,
    filmNotes: filmNotes.slice(0, 3),
    playerCallouts: playerCallouts.slice(0, 3),
    nextPracticeFocus,
  };
}

/**
 * Generates Amelia's plain-text technical post-match debrief string.
 */
export function buildAmeliaPostMatchBrief(
  match: MatchResult,
  fixture?: WeeklyFixtureDefinition | null,
  matchStats?: DebriefLiveStats | null,
  players?: Player[],
  language: GameLanguage = 'en'
): string {
  const report = buildAmeliaPostMatchDebrief(
    match,
    fixture,
    matchStats,
    players,
    language
  );
  return [
    report.headline,
    report.halftimeShiftNote,
    ...report.filmNotes,
    ...report.playerCallouts,
    report.nextPracticeFocus,
  ]
    .filter(Boolean)
    .join(' ');
}

