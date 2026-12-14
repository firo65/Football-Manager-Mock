import type { BgmMood, OstTrackId } from '../audio/ostCatalog';
import type { GameState } from '../GameStateContext';
import type { AttributeKey, CharacterExpression, EventMatchBonus } from '../types';

export interface MicroSkitOutcome {
  /** Attribute boost or drop applied to the active captain (e.g. { shooting: 2 }). */
  captainAttributes?: Partial<Record<AttributeKey, number>>;
  /** Stamina delta on the active captain (+ recovers stamina, - drains stamina). */
  captainStaminaDelta?: number;
  /** Morale delta on the active captain. */
  captainMoraleDelta?: number;
  /** Captaincy Aura stat deltas applied to the active captain. */
  confidence?: number;
  passion?: number;
  charisma?: number;
  /** Squad-wide morale, stamina, and stress deltas. */
  teamMoraleDelta?: number;
  teamStaminaDelta?: number;
  teamStressDelta?: number;
  /** Primary attribute boost applied to every starter. */
  squadPrimaryBoost?: number;
  /** Club economy & supporter deltas. */
  fundsDelta?: number;
  fansDelta?: number;
  reputationDelta?: number;
  /** Sunday match tactical buff granted by the skit choice. */
  nextMatchBonus?: EventMatchBonus;
  /** Badge text shown at the end of the skit, e.g. '+2 Shooting' or '-6 Morale'. */
  outcomeTag: string;
  /** Visual tone for the end-of-skit badge. */
  outcomeTone: 'reward' | 'penalty' | 'mixed' | 'neutral';
}

export interface StoryChoice {
  id: string;
  label: string;
  nextBeatId?: string;
  moraleDelta?: number;
  microSkitOutcome?: MicroSkitOutcome;
}

export interface StoryInputPrompt {
  label: string;
  placeholder: string;
  defaultValue: string;
  maxLength?: number;
  presets?: string[];
}

export interface StoryBeat {
  id: string;
  speakerName: string;
  avatarKey?: string;
  expression?: CharacterExpression;
  location: string;
  /** Canonical English location preserved for background matching when localized. */
  rawLocation?: string;
  text: string;
  /** Canonical English text preserved for stage/mood matching when localized. */
  rawText?: string;
  choices?: StoryChoice[];
  /** Optional inline text prompt (e.g. naming the club during the prologue). */
  inputPrompt?: StoryInputPrompt;
  /** Explicit next beat jump after advancing a non-choice beat. */
  nextBeatId?: string;
  /** Marks the final beat of a branch so playback stops without falling into sibling branches. */
  endsScene?: boolean;
  /** Optional BGM mood shift starting on this beat. */
  mood?: BgmMood;
  /** Optional explicit track override starting on this beat. */
  trackId?: OstTrackId;
  /** Enter the track immediately with zero fade-in when reaching this beat. */
  hardCut?: boolean;
}

export type StorySceneKind = 'chapter' | 'skit';

export interface StoryScene {
  id: string;
  kind: StorySceneKind;
  isMicroSkit?: boolean;
  /** Optional default BGM mood for this scene. */
  mood?: BgmMood;
  /** Optional explicit default track override for this scene. */
  trackId?: OstTrackId;
  /** Enter the scene track immediately with zero fade-in. */
  hardCut?: boolean;
  chapterLabel: string;
  /** Canonical English chapter label preserved for gym-state matching when localized. */
  rawChapterLabel?: string;
  title: string;
  unlockHint: string;
  beats: StoryBeat[];
  shouldTrigger: (state: GameState) => boolean;
}

/**
 * 12-Week Season Adaptation of Nara Giannini's Route
 * Paced as 4 longer Key Story Chapters at major turning points +
 * 6 snappy Short Skits across Grassroots, Regionals, and Nationals.
 */
export const NARA_ROUTE_SCENES: StoryScene[] = [
  // =========================================================================
  // 1. KEY CHAPTER 1 • DAY ONE (Week 1 • Captaincy)
  // =========================================================================
  {
    id: 'story_prologue_ep1',
    kind: 'chapter',
    mood: 'character_inst',
    chapterLabel: 'CHAPTER 1 • CAPTAINCY',
    title: 'The Armband & The Quiet Playmaker',
    unlockHint: 'Week 1 • Season Start',
    shouldTrigger: (state) => state.week >= 1,
    beats: [
      {
        id: 'p4',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Day 1',
        text: 'Amelia’s scouting notes point straight at Nara Giannini: sharp grades, low stamina, yet pinpoint passing and magnetic close control, an analytical playmaker, just like I used to play.',
      },
      {
        id: 'p5',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Day 1',
        text: 'She keeps almost everyone at arm’s length out of pure shyness. Naming her captain right away is a gamble, yet none of the louder personalities look any steadier.',
      },
      {
        id: 'p6',
        speakerName: 'Coach',
        location: 'Northstar Gym • Day 1',
        text: 'Alright, starting five’s set. Giannini, step up. You’re our captain this season.',
      },
      {
        id: 'p7',
        speakerName: 'Coach (Narrator)',
        avatarKey: 'avatar_silva_fwd',
        expression: 'surprised',
        location: 'Northstar Gym • Day 1',
        text: 'Nara freezes while the squad trades puzzled looks. When I wave her forward, she hunches inward like she’s trying to disappear, pale as chalk.',
      },
      {
        id: 'p8',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Day 1',
        text: 'Okay… handing the armband to our quietest player might backfire. Wait, is she talking? Can barely hear her.',
      },
      {
        id: 'p9',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'sad',
        location: 'Northstar Gym • Day 1',
        text: 'Um… nice to—',
      },
      {
        id: 'p10',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Northstar Gym • Day 1',
        text: 'Speak up, Na! Keep whispering like that and you’re gonna fade straight into the floorboards!',
      },
      {
        id: 'p11',
        speakerName: 'Coach',
        location: 'Northstar Gym • Day 1',
        text: 'Soares. Bring that same volume to Sunday’s opener. Understood?',
      },
      {
        id: 'p12',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Northstar Gym • Day 1',
        text: 'Yeeees, Míster~',
      },
      {
        id: 'p13',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Dismissal',
        text: 'She drags out every syllable. Ninety chaotic minutes of drills later, I blow the dismissal whistle. Everyone heads for the lockers, except Nara, rooted in center court.',
      },
      {
        id: 'p14',
        speakerName: 'Coach',
        location: 'Northstar Gym • Dismissal',
        text: 'Hey… Giannini? Everything okay?',
      },
      {
        id: 'p15',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'sad',
        location: 'Northstar Gym • Dismissal',
        text: 'Sorry, Míster! I have to catch my train—!',
      },
      {
        id: 'p16',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Northstar Gym • Dismissal',
        text: 'Ugh, why does she always bolt like that…',
      },
      {
        id: 'p17',
        speakerName: 'Coach',
        location: 'Northstar Gym • Dismissal',
        text: 'Putting her on the spot didn’t help, Soares. Why give her a hard time?',
      },
      {
        id: 'p18',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Northstar Gym • Dismissal',
        text: 'What’s it to you?! Mind your own business!',
      },
      {
        id: 'p18a',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Dismissal',
        text: 'She snatches her bag off the bench and bolts out the doors after Nara.',
      },
      {
        id: 'p19',
        speakerName: 'Sofia Varga',
        avatarKey: 'avatar_sofia_def',
        expression: 'neutral',
        location: 'Northstar Gym • Dismissal',
        text: 'Don’t look at me, Míster. I still can’t believe those two are friends.',
      },
      {
        id: 'p20',
        speakerName: 'Amelia',
        location: 'Northstar Gym • After Practice',
        text: 'Look on the bright side: at least she waited till practice ended to storm out. I’ll leave my conditioning notes on everyone before camp tomorrow.',
      },
      {
        id: 'p21',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym → Capital Apartment',
        text: 'Left alone picking up scuffed balls and cracked cones, the floor’s too dusty to even catch a reflection. Twelve weeks to the Grand Masters Finale. Time to clean this place up and earn their trust.',
        choices: [
          {
            id: 'pro_patient',
            label: '“She just needs time. Tomorrow we polish this gym and build trust.” (+4 Morale)',
            moraleDelta: 4,
          },
          {
            id: 'pro_discipline',
            label: '“Every starter has real spark. My job is turning five individuals into one unit.” (+5 Morale)',
            moraleDelta: 5,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 2. SHORT SKIT 1 • Week 1 Post-Camp
  // =========================================================================
  {
    id: 'story_nara_ch1_part1',
    kind: 'skit',
    mood: 'cozy',
    chapterLabel: 'SHORT SKIT 1 • WEEK 1',
    title: 'The Polished Floor & War of the Worlds',
    unlockHint: 'Week 1 • After Training Camp',
    shouldTrigger: (state) =>
      (state.week === 1 && state.hasRunCampThisWeek) || state.week >= 2,
    beats: [
      {
        id: 'c1_1',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Courtyard • Saturday Camp Break',
        text: 'Hours of scrubbing later, the court finally shines, even if a cracked window shows how much work’s left. Outside on the grass, Nara sits reading while Giovanna chatters nonstop beside her. Ten minutes later, footsteps pause at my office doorway.',
      },
      {
        id: 'c1_2',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'surprised',
        location: 'Coach’s Office • Doorway',
        text: 'Ah, Míster?! Sorry, didn’t know you were in here. I’ll go lace up!',
      },
      {
        id: 'c1_3',
        speakerName: 'Coach',
        location: 'Coach’s Office',
        text: 'You’re fine, Giannini. Saw you reading out there earlier. What book’s got you hooked?',
      },
      {
        id: 'c1_4',
        speakerName: 'Coach (Narrator)',
        location: 'Coach’s Office',
        text: 'She pulls a dog-eared paperback of The War of the Worlds from her gym bag.',
      },
      {
        id: 'c1_5',
        speakerName: 'Coach',
        location: 'Coach’s Office',
        text: 'Nice choice. You know radio stations used to act that out live on air, and half the listeners thought Martians actually landed?',
      },
      {
        id: 'c1_6',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'neutral',
        location: 'Coach’s Office',
        text: '…Wait, they acted out books on AM radio? Like a podcast with sound effects?',
      },
      {
        id: 'c1_7',
        speakerName: 'Coach',
        location: 'Coach’s Office',
        text: 'Ouch, making me feel ancient. Tell me what you think of the ending when you finish it, deal?',
      },
      {
        id: 'c1_8',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'happy',
        location: 'Coach’s Office',
        text: 'Yes, Míster! Only two chapters left.',
      },
      {
        id: 'c1_8a',
        speakerName: 'Coach',
        location: 'Coach’s Office • Dusk',
        text: 'Hey, Amelia. Giannini’s parents asked if there’s a quiet spot near the station for a team study sheet before Sunday. Any idea where she usually reads?',
      },
      {
        id: 'c1_9',
        speakerName: 'Amelia',
        location: 'Coach’s Office • Dusk',
        text: 'The bookstore café three blocks down. Good luck getting her to yell across a court Sunday, though. She barely talks loud enough to order at a kiosk.',
      },
      {
        id: 'c1_10',
        speakerName: 'Coach',
        location: 'Coach’s Office • Dusk',
        text: 'She’s my captain! I just want to talk tactics somewhere she’s not panicking!',
      },
      {
        id: 'c1_11',
        speakerName: 'Amelia',
        location: 'Coach’s Office • Dusk',
        text: 'Fair enough. I’ll text her parents before you swing by for coffee tomorrow, Míster~',
        choices: [
          {
            id: 'ch1_book_visit',
            label: 'Swallow my pride and check out that bookstore tomorrow. (+4 Morale)',
            moraleDelta: 4,
          },
          {
            id: 'ch1_patience',
            label: 'Keep things simple for Sunday’s match. Confidence grows one pass at a time. (+4 Morale)',
            moraleDelta: 4,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. SHORT SKIT 2 • Week 2
  // =========================================================================
  {
    id: 'story_nara_ch1_library1',
    kind: 'skit',
    mood: 'cozy',
    chapterLabel: 'SHORT SKIT 2 • WEEK 2',
    title: 'Dulce de Leche Flan & The Bookstore Café',
    unlockHint: 'Week 2 • Grassroots Division',
    shouldTrigger: (state) => state.week >= 2,
    beats: [
      {
        id: 'lib1_1',
        speakerName: 'Coach (Narrator)',
        location: 'Three-Story Bookstore Café • Afternoon',
        text: 'With her parents’ okay, I swing by the bookstore between shifts to grab coffee, and sure enough, Nara’s tucked into a corner table upstairs beside a half-finished flan with dulce de leche.',
      },
      {
        id: 'lib1_2',
        speakerName: 'Coach',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Afternoon, Giannini. That’s a serious frown. Ending disappoint you?',
      },
      {
        id: 'lib1_3',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'confused',
        location: 'Bookstore Café • 2nd Floor',
        text: 'The ending’s kind of weird… wait, I shouldn’t spoil it—',
      },
      {
        id: 'lib1_4',
        speakerName: 'Coach',
        location: 'Bookstore Café • 2nd Floor',
        text: 'It came out in 1898, Nara. Pretty sure spoilers expired. Let me guess: the unstoppable aliens die from a cold?',
      },
      {
        id: 'lib1_5',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'confused',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Yes! Why didn’t they catch it on day one?! Feels like such a cheap way to wrap up an invasion!',
      },
      {
        id: 'lib1_6',
        speakerName: 'Coach',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Look at you, zero nerves when you actually care about the topic. Bring me a better recommendation next time.',
      },
      {
        id: 'lib1_7',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'happy',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Really? Okay… I’ll bring a list!',
      },
      {
        id: 'lib1_8',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'surprised',
        location: 'Bookstore Café • 2nd Floor',
        text: 'I KNEW you’d be buried in here. MÍSTER?! Why are you cornering Nara at her café?!',
      },
      {
        id: 'lib1_9',
        speakerName: 'Coach',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Relax, Soares. Ten extra minutes of jogging tomorrow for bursting in here yelling.',
      },
      {
        id: 'lib1_10',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Pfft, you just miss watching me lap everyone~ Come on, Nara, let’s catch the bus before it rains!',
        choices: [
          {
            id: 'lib1_bond',
            label: 'Watch them bicker down the block. They balance each other naturally. (+4 Morale)',
            moraleDelta: 4,
          },
          {
            id: 'lib1_plan',
            label: 'Make a mental note: pairing Nara with Giovanna unlocks her confidence. (+5 Morale)',
            moraleDelta: 5,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 4. SHORT SKIT 3 • Week 3
  // =========================================================================
  {
    id: 'story_nara_ch1_interlude',
    kind: 'skit',
    mood: 'character_inst',
    chapterLabel: 'SHORT SKIT 3 • WEEK 3',
    title: '“I’m Not Ready…” & Auntie’s Wisdom',
    unlockHint: 'Week 3 • Grassroots Huddle',
    shouldTrigger: (state) => state.week >= 3,
    beats: [
      {
        id: 'int1',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Team Huddle',
        text: 'Two weeks into Grassroots, our five starters are finally clicking: Varga anchoring the back, Abramovic muttering cryptic, deadpan warnings from goal, Mara tearing up the wings, Giovanna hunting space, and Nara threading passes, when she dares ask for the ball.',
      },
      {
        id: 'int2',
        speakerName: 'Coach',
        location: 'Northstar Gym • Team Huddle',
        text: 'Good work today. Before we wrap for Sunday, Captain, give us two words to send ’em off.',
      },
      {
        id: 'int3',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'surprised',
        location: 'Northstar Gym • Team Huddle',
        text: 'What?! M-me?!',
      },
      {
        id: 'int4',
        speakerName: 'Mara Laurent',
        avatarKey: 'avatar_aoyama_def',
        expression: 'serious',
        location: 'Northstar Gym • Team Huddle',
        text: 'Skip the speech, Míster. We already know what to run Sunday.',
      },
      {
        id: 'int5',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'sad',
        location: 'Northstar Gym • Team Huddle',
        text: 'I… I’m not ready to lead a huddle yet…',
      },
      {
        id: 'int6',
        speakerName: 'Coach',
        location: 'Northstar Gym • Team Huddle',
        text: 'Nobody feels ready at first, Giannini. Waiting till the nerves go away just means never stepping up.',
      },
      {
        id: 'int7',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Northstar Gym • Team Huddle',
        text: 'Pfft, my aunt posts that exact quote over sunset photos on Facebook, Míster~',
      },
      {
        id: 'int8',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Dismissal',
        text: 'The whole squad cracks up, and Nara hides a grin behind her notebook. Getting roasted by a twelve-year-old stings a little, though Amelia’s right in the hallway afterward: “Smaller steps first, Míster.”',
        choices: [
          {
            id: 'int_accept',
            label: 'Laugh off the roast. Lighter nerves make sharper legs on Sunday. (+4 Morale)',
            moraleDelta: 4,
          },
          {
            id: 'int_gentle',
            label: 'Take Amelia’s advice: build Nara’s voice steadily without rushing. (+4 Morale)',
            moraleDelta: 4,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 5. SHORT SKIT 4 • Week 4
  // =========================================================================
  {
    id: 'story_nara_library',
    kind: 'skit',
    mood: 'cozy',
    chapterLabel: 'SHORT SKIT 4 • WEEK 4',
    title: 'Giovanna’s Secret in the Comics Aisle',
    unlockHint: 'Week 4 • Grassroots Finale Week',
    shouldTrigger: (state) => state.week >= 4,
    beats: [
      {
        id: 'lib2_1',
        speakerName: 'Coach (Narrator)',
        location: 'Three-Story Bookstore • 1st Floor',
        text: 'Before Grassroots wraps, I suggest a team study break at the bookstore café, specifically inviting Giovanna along with Nara. Turning into the graphic novel aisle, I spot a familiar jacket.',
      },
      {
        id: 'lib2_2',
        mood: 'playful',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'surprised',
        location: 'Bookstore • Comics Aisle',
        text: 'M-Míster?! You’re early! I wasn’t reading, just killing time!',
      },
      {
        id: 'lib2_3',
        speakerName: 'Coach (Narrator)',
        location: 'Bookstore • Comics Aisle',
        text: 'She shoves a trade behind her back; her thumb catches the cover, and a thick volume of The Walking Dead slides straight onto the floor.',
      },
      {
        id: 'lib2_4',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Bookstore • Comics Aisle',
        text: 'Say one word and I’m yelling for security!! …It’s my dad’s comic. Mom doesn’t let me read it, so he sneaks me issues.',
      },
      {
        id: 'lib2_5',
        speakerName: 'Coach',
        location: 'Bookstore • Comics Aisle',
        text: 'Nothing wrong with that. Does Nara know you’re into apocalypse stories too?',
      },
      {
        id: 'lib2_6',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'sad',
        location: 'Bookstore • Comics Aisle',
        text: 'No, and don’t tell her! She reads giant bricks of text with zero pictures… I get bored without art. She’ll think I’m an idiot.',
      },
      {
        id: 'lib2_7',
        speakerName: 'Coach',
        location: 'Bookstore • Comics Aisle',
        text: 'Making fun of what someone reads sounds way more like your move than hers. Alright, we’ll grab a table upstairs next week when you stop panicking.',
        choices: [
          {
            id: 'comic_trust',
            label: 'Raise both hands and keep her secret safe as she bolts for the bus. (+4 Morale)',
            moraleDelta: 4,
          },
          {
            id: 'comic_tease',
            label: 'Hold back a grin. These two have way more overlap than either expects. (+4 Morale)',
            moraleDelta: 4,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 6. KEY CHAPTER 2 • Week 5 (Regional Contenders Kickoff)
  // =========================================================================
  {
    id: 'story_nara_ch2_legend',
    kind: 'chapter',
    mood: 'cozy',
    chapterLabel: 'CHAPTER 2 • REGIONAL CONTENDERS',
    title: 'I Am Legend & Empanadas for Three',
    unlockHint: 'Week 5 • Entering Regional Contenders',
    shouldTrigger: (state) => state.week >= 5,
    beats: [
      {
        id: 'leg1',
        speakerName: 'Coach (Narrator)',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Regional Contenders brings tighter presses, and the board’s mid-season target looms fast. A week later upstairs at the café, Nara sits with Richard Matheson’s I Am Legend and blinks when Giovanna walks up behind me.',
      },
      {
        id: 'leg2',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'neutral',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Hi, Míster… and Giovanna? Thought you hated bookstores…',
      },
      {
        id: 'leg3',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Bookstore Café • 2nd Floor',
        text: 'I ONLY came because Míster wouldn’t shut up about team bonding!',
      },
      {
        id: 'leg4',
        speakerName: 'Coach (Narrator)',
        location: 'Bookstore Café • 2nd Floor',
        text: 'The barista glares over the espresso machine. Watching Giovanna instantly shrink while Nara innocently sets her off is gold.',
      },
      {
        id: 'leg5',
        speakerName: 'Coach',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Quick question, Giannini: with your grades and reading list, how’d you even end up in futsal? That first-touch vision isn’t an accident.',
      },
      {
        id: 'leg6',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'sad',
        location: 'Bookstore Café • 2nd Floor',
        text: 'My parents signed me up so I wouldn’t stay stuck in my room all weekend… I only pass early because players like Gio know how to finish. I don’t really—',
      },
      {
        id: 'leg7',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'fired_up',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Oh, shut up, Nara! You clear the agility ladder at the exact same speed I do, and my goals only happen because you put it right on my laces!',
      },
      {
        id: 'leg8',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'sad',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Sorry… I just got lucky with the angles…',
      },
      {
        id: 'leg9',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Why do you apologize for EVERYTHING?! Drives me crazy!',
      },
      {
        id: 'leg10',
        speakerName: 'Coach',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Easy, Soares. Pastries for you two, empanadas for me. Tell us what the book’s about, Nara.',
      },
      {
        id: 'leg11',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'neutral',
        location: 'Bookstore Café • 2nd Floor',
        text: 'It’s about the last survivor after a plague turns everyone else into nocturnal creatures…',
      },
      {
        id: 'leg12',
        speakerName: 'Coach',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Huh, surviving an outbreak in an empty city? Soares, isn’t that awfully close to—WHOOPS, counter’s calling our order!',
      },
      {
        id: 'leg12b',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Hey, shut up, Míster! Zombies aren’t even the same thing as vampires!!',
      },
      {
        id: 'leg13',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'happy',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Wait, you like post-apocalyptic stories too, Giovanna?! Let me explain how the guy adapts. I actually heard about the book from an old movie night!',
      },
      {
        id: 'leg14',
        speakerName: 'Coach (Narrator)',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Taking my time with the tray works like magic: Nara breaks down the whole plot without hesitating once, and Giovanna’s leaning across the table hooked.',
      },
      {
        id: 'leg15',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Bookstore Café • 2nd Floor',
        text: 'Fine, maybe I’ll lend you issue one if you promise not to lecture me on the biology! …Wait, why are you smirking like that, Míster?!',
      },
      {
        id: 'leg16',
        speakerName: 'Coach (Narrator)',
        location: 'Capital Apartment • Late Night',
        text: 'Two texts buzz that night. Nara: “Thank you, Míster! I had so much fun today. I’ll give my best this weekend.” Giovanna: “Still think you’re weird for forcing team bonding in a café. Thanks though. For Nara.”',
        choices: [
          {
            id: 'leg_proud',
            label: 'Smile at the texts. Those two finally dropped the act with each other. (+5 Morale)',
            moraleDelta: 5,
          },
          {
            id: 'leg_focus',
            label: 'Channel this off-court trust straight into Regional Contenders prep! (+6 Morale)',
            moraleDelta: 6,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 7. KEY CHAPTER 3 • Week 7 (Mid-Season Turning Point)
  // =========================================================================
  {
    id: 'story_nara_pivot',
    kind: 'chapter',
    mood: 'character_inst',
    chapterLabel: 'CHAPTER 3 • MID-SEASON BREAKTHROUGH',
    title: 'Facing the Ghosts on the Pivot',
    unlockHint: 'Week 7 • Post-Checkpoint Turning Point',
    shouldTrigger: (state) => state.week >= 7,
    beats: [
      {
        id: 'piv1',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Mid-Season Prep',
        text: 'Clearing the mid-season checkpoint took a weight off everyone’s shoulders. Nara chats easily with the team now and even jokes with Mara, but one habit under heavy pressure won’t budge.',
      },
      {
        id: 'piv2',
        speakerName: 'Coach',
        location: 'Northstar Gym • Transition Drill',
        text: 'Listen up! Giannini, take the central pocket. Varga feeds your feet while Laurent and I shadow your back. Drill rule: defenders hold off the dive, just screen the return pass!',
      },
      {
        id: 'piv3',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Transition Drill',
        text: 'Whistle blows. Nara freezes between two markers. “Check into the lane, Nara!” Next rep, she traps cleanly, panics, and boots a blind clearance out of bounds.',
      },
      {
        id: 'piv4',
        speakerName: 'Coach',
        location: 'Northstar Gym • Sideline',
        text: 'Soares, over here. Next set, hold high as the far pívot ahead of Nara, and do NOT drop early to bail her out. Make her hold it and pick the pass herself.',
      },
      {
        id: 'piv5',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Northstar Gym • Sideline',
        text: 'She’s gonna panic again if I don’t give her the short wall pass, Míster.',
      },
      {
        id: 'piv6',
        speakerName: 'Coach',
        location: 'Northstar Gym • Sideline',
        text: 'Trust her. She won’t break.',
      },
      {
        id: 'piv7',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'sad',
        location: 'Northstar Gym • Midcourt',
        text: 'I can’t, Míster… the second I hold the ball, it feels like they’re swarming me and I’m gonna ruin the whole play…',
      },
      {
        id: 'piv8',
        speakerName: 'Coach',
        location: 'Northstar Gym • Midcourt',
        text: 'Remember War of the Worlds? I Am Legend? Monsters only look unbeatable while you’re running from them. They can’t go through your body while you shield. Stop flinching at shadows.',
      },
      {
        id: 'piv9',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Midcourt',
        text: 'Nara’s eyes glisten. Giovanna jogs over, dropping all the attitude.',
      },
      {
        id: 'piv10',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'sad',
        location: 'Northstar Gym • Midcourt',
        text: 'He’s right, Na. I hid my comics so you wouldn’t laugh at me. Wasn’t even scary once it was out.',
      },
      {
        id: 'piv11',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'fired_up',
        location: 'Northstar Gym • Midcourt',
        text: 'So turn around and play YOUR futsal! Show ’em who runs our midfield!',
      },
      {
        id: 'piv12',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Scrimmage',
        text: 'Next rep: Nara traps Varga’s fizzed pass, feels the marker on her back, and holds steady. She rolls it under her sole, spins clean off pressure, and clips a silky left-footed lob onto Giovanna’s volley. TOP CORNER!',
      },
      {
        id: 'piv13',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'happy',
        location: 'Northstar Gym • Scrimmage',
        text: 'I held it! I DID IT, MÍSTER!!',
      },
      {
        id: 'piv14',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Sideline',
        text: 'As the squad mobs her, Amelia walks past with her clipboard.',
      },
      {
        id: 'piv14b',
        speakerName: 'Amelia',
        avatarKey: 'avatar_amelia_advisor',
        expression: 'neutral',
        location: 'Northstar Gym • Sideline',
        text: 'Didn’t peg you for a perceptive mentor, Míster.',
      },
      {
        id: 'piv14c',
        speakerName: 'Coach',
        location: 'Northstar Gym • Sideline',
        text: 'Old Míster Cardona made me learn every player’s habits off the court too. May he rest in peace.',
      },
      {
        id: 'piv15',
        speakerName: 'Amelia',
        avatarKey: 'avatar_amelia_advisor',
        expression: 'serious',
        location: 'Northstar Gym • Sideline',
        text: 'Wait… Míster Cardona PASSED AWAY?!',
      },
      {
        id: 'piv16',
        speakerName: 'Coach',
        location: 'Northstar Gym • Sideline',
        text: 'No, it’s four o’clock, so he’s definitely napping in his recliner.',
        choices: [
          {
            id: 'piv_praise',
            label: 'Take Amelia’s icy glare in stride. Nara finally owns the pitch! (+7 Morale)',
            moraleDelta: 7,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 8. SHORT SKIT 5 • Week 9 (National Championship Arrival)
  // =========================================================================
  {
    id: 'story_nara_skit_nationals',
    kind: 'skit',
    mood: 'character_inst',
    chapterLabel: 'SHORT SKIT 5 • WEEK 9',
    title: 'Nationals Spotlight & The Tactical Notebook',
    unlockHint: 'Week 9 • National Championship Stage',
    shouldTrigger: (state) => state.week >= 9,
    beats: [
      {
        id: 'nat1',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Video Room • Monday',
        text: 'Nationals are finally here. The wall bracket lists powerhouse academies we used to only watch on streams.',
      },
      {
        id: 'nat2',
        speakerName: 'Mara Laurent',
        avatarKey: 'avatar_aoyama_def',
        expression: 'serious',
        location: 'Northstar Video Room',
        text: 'Press is fast, Míster. Move the ball quick or nobody’s getting a shot off.',
      },
      {
        id: 'nat3',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'neutral',
        location: 'Northstar Video Room',
        text: 'Look at their alas, though. They always overcommit wide. If Nastya hits Mara early and we bounce diagonally inside, the middle’s wide open.',
      },
      {
        id: 'nat4',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'happy',
        location: 'Northstar Video Room',
        text: 'Whoa, look at Captain Brainiac drawing plays like a pro!',
      },
      {
        id: 'nat5',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'happy',
        location: 'Northstar Video Room',
        text: 'Well, someone has to figure out where the pass goes before you sprint straight into a double-team, Gio!',
      },
      {
        id: 'nat6',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Video Room',
        text: 'Eight weeks ago she couldn’t say her name above a whisper. Now she’s breaking down Nationals film and firing back at our striker. Not bad.',
        choices: [
          {
            id: 'nat_film',
            label: 'Back Nara’s scouting breakdown. Smart futsal beats raw nerves! (+5 Morale)',
            moraleDelta: 5,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 9. SHORT SKIT 6 • Week 11 (Semi-Final Eve)
  // =========================================================================
  {
    id: 'story_nara_skit_semifinal',
    kind: 'skit',
    mood: 'character_inst',
    chapterLabel: 'SHORT SKIT 6 • WEEK 11',
    title: 'Semi-Final Eve: Calling the Plays',
    unlockHint: 'Week 11 • National Semi-Final Week',
    shouldTrigger: (state) => state.week >= 11,
    beats: [
      {
        id: 'semi1',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Semi-Final Prep',
        text: 'The National Semi-Final sits right between us and the Grand Masters Finale. Before I even reach for a marker, Nara steps into the center circle with hers.',
      },
      {
        id: 'semi2',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'neutral',
        location: 'Northstar Gym • Team Huddle',
        text: 'Gather in for a second! Sofia, Mara, stay tight on restarts. Gio, watch my shoulder check; if their pivot bites, I’m slipping you weak-side.',
      },
      {
        id: 'semi3',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'fired_up',
        location: 'Northstar Gym • Team Huddle',
        text: 'Loud and clear, Cap! Just put it where I can hit it!',
      },
      {
        id: 'semi4',
        speakerName: 'Amelia',
        location: 'Northstar Gym • Sideline',
        text: 'Looks like you’re out of a job on pre-match speeches, Míster.',
      },
      {
        id: 'semi5',
        speakerName: 'Coach',
        location: 'Northstar Gym • Sideline',
        text: 'She didn’t have to become someone loud to do it. Just had to stop apologizing for being on the court.',
        choices: [
          {
            id: 'semi_ready',
            label: 'Let Captain Nara lead the squad straight into Semi-Final week! (+6 Morale)',
            moraleDelta: 6,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 10. KEY CHAPTER 4 • FINALE (Week 12 • Grand Masters Finale vs Kronstadt)
  // =========================================================================
  {
    id: 'story_nara_finale',
    kind: 'chapter',
    mood: 'character_inst',
    chapterLabel: 'CHAPTER 4 • GRAND FINALE',
    title: 'You Can Do It, Nara & Arena Lights',
    unlockHint: 'Week 12 • Grand Masters Finale',
    shouldTrigger: (state) => state.week >= 12 && state.hasRunCampThisWeek,
    beats: [
      {
        id: 'fin1',
        speakerName: 'Coach (Narrator)',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Finals night. Three months after walking onto a dusty school court with scuffed balls and zero expectations, our crest sits on the Grand Masters Finale bracket, opposite reigning champions Kronstadt.',
      },
      {
        id: 'fin2',
        speakerName: 'Coach',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Alright. No more qualifiers, no more checkpoints. Forty minutes against Kronstadt, and the trophy’s ours.',
      },
      {
        id: 'fin3',
        speakerName: 'Mara Laurent',
        avatarKey: 'avatar_aoyama_def',
        expression: 'serious',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Kronstadt hasn’t dropped a final in three years, Míster. Not that I’m worried. Sofia and Nastya have the back locked, so just feed my side and let a real finisher win it.',
      },
      {
        id: 'fin4',
        speakerName: 'Coach',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Think back to day one. Cracked cones, dead legs, doubts from everywhere. You earned every inch to stand here, and if your knees shake tonight, lean on me and lean on each other.',
      },
      {
        id: 'fin5',
        mood: 'silence',
        speakerName: 'Coach (Narrator)',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Heavy quiet settles over the bench, until Giovanna nudges the player beside her and speaks softly, zero sarcasm.',
      },
      {
        id: 'fin6',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'happy',
        location: 'Grand Masters Arena • Locker Room',
        text: '…You’ve got this, Nara.',
      },
      {
        id: 'fin7',
        speakerName: 'Coach (Narrator)',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Nara takes one slow breath, meets everyone’s eyes: Varga, Abramovic, Mara, Giovanna. Then she speaks clearly.',
      },
      {
        id: 'fin8',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'sad',
        location: 'Grand Masters Arena • Locker Room',
        text: 'When I joined, I froze every time you all looked at me. Honestly, my hands are still shaking a little…',
      },
      {
        id: 'fin9',
        mood: 'character_inst',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'happy',
        location: 'Grand Masters Arena • Locker Room',
        text: '…But I know where every one of you runs now. Pass sharp, stay calm, and let’s beat Kronstadt!',
      },
      {
        id: 'fin10',
        speakerName: 'Coach (Narrator)',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Half the squad tackles her into a group hug while I pretend to fix my laces so nobody catches my glassy eyes, until Giovanna ruins the moment.',
      },
      {
        id: 'fin11',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Careful, Cap. Talk like that and Mara’s gonna think our café study sessions made you soft~',
      },
      {
        id: 'fin12',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'surprised',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Gio!! You were right there eating pastries with us!! …Wait, did I just yell at you in front of everyone?!',
      },
      {
        id: 'fin13',
        speakerName: 'Amelia',
        location: 'Arena Tunnel • Pre-Kickoff',
        text: 'That was genuinely moving, Míster. Twelve weeks, and you built a real team piece by piece. Go take what you earned.',
      },
      {
        id: 'fin14',
        speakerName: 'Coach (Narrator)',
        location: 'Grand Masters Arena • Court Entrance',
        text: 'Twelve weeks ago on that evening train, I spent every mile blaming bad breaks: my ruined knee, the doors that slammed shut. Every detour led straight to these five girls outgrowing their limits. The tunnel doors slide open onto bright hardwood, and our Captain leads them out.',
        choices: [
          {
            id: 'fin_go',
            label: 'Carry their belief onto the Grand Masters Finale court! (+8 Morale)',
            moraleDelta: 8,
          },
        ],
      },
    ],
  },
];

export function getPendingStoryScene(state: GameState): StoryScene | null {
  const seen = state.seenStorySceneIds ?? [];
  return (
    NARA_ROUTE_SCENES.find(
      (scene) => !seen.includes(scene.id) && scene.shouldTrigger(state)
    ) ?? null
  );
}
