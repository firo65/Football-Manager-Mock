import type { StoryScene } from './naraStory';

/**
 * 12-Week Season Route for Giovanna Soares (#9 FWD • Captain)
 * Paced as 4 Key Story Chapters at major turning points +
 * 6 Short Skits across Grassroots, Regionals, and Nationals.
 *
 * Dual-growth arc:
 * - Giovanna: Coasts on 1v1 talent, mocks 'Míster', dodges conditioning, and leaves
 *   teammates running her miles -> humbled into leading from the front.
 * - Coach ("Míster"): Ex-2nd Division coach exiled after a prideful blowup, working
 *   fast-food shifts -> stops coasting on cynicism and leads honestly so she can grow.
 */
export const GIOVANNA_ROUTE_SCENES: StoryScene[] = [
  // =========================================================================
  // 1. KEY CHAPTER 1 • DAY ONE (Week 1 • Captaincy)
  // =========================================================================
  {
    id: 'story_gio_prologue',
    kind: 'chapter',
    mood: 'character_inst',
    chapterLabel: 'CHAPTER 1 • CAPTAINCY',
    title: 'The Armband & “Yeeees, Míster~”',
    unlockHint: 'Week 1 • Season Start',
    shouldTrigger: (state) => state.week >= 1,
    beats: [
      {
        id: 'gp7',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Day 1',
        text: 'Two forwards already at each other’s throats after warmups. Behind them, Nara shrinks toward the bench like a nervous little sister, while our #4, Sofia, checks her watch in deadpan silence.',
      },
      {
        id: 'gp8',
        speakerName: 'Coach',
        location: 'Northstar Gym • Day 1',
        text: 'Alright, break it up. Every five needs a spark up front. Soares takes the armband. Line up for pressing shuttles.',
      },
      {
        id: 'gp9',
        speakerName: 'Mara Laurent',
        avatarKey: 'avatar_aoyama_def',
        expression: 'serious',
        location: 'Northstar Gym • Day 1',
        text: 'Her?! Míster, she doesn’t even cross halfway on defense!',
      },
      {
        id: 'gp10',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Northstar Gym • Day 1',
        text: 'Cry louder, Mara. Relax, Míster, just tell Nara to feed me early and enjoy the show.',
      },
      {
        id: 'gp11',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'sad',
        location: 'Northstar Gym • Day 1',
        text: 'Okay, Gio… I’ll try to look up faster…',
      },
      {
        id: 'gp12',
        speakerName: 'Sofia Varga',
        avatarKey: 'avatar_sofia_def',
        expression: 'serious',
        location: 'Northstar Gym • Day 1',
        text: 'You stood still on three turnovers yesterday.',
      },
      {
        id: 'gp13',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Northstar Gym • Day 1',
        text: 'Whoa, it talks! Cute ribbons, Sofia. We playing futsal or going to a tea party?',
      },
      {
        id: 'gp14',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Day 1',
        text: 'Sofia doesn’t blink. Just locks ice-cold green eyes onto Giovanna for three solid seconds until Gio coughs and looks at her laces.',
      },
      {
        id: 'gp15',
        speakerName: 'Coach',
        location: 'Northstar Gym • Transition Drill',
        text: 'Enough, Captain. Behind the cone. Full-court shuttles.',
      },
      {
        id: 'gp16',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Northstar Gym • Transition Drill',
        text: '“Yeeees, Míster~” Look at those peeling sneakers, though. Did you run at all this decade?',
      },
      {
        id: 'gp17',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Hallway After Practice',
        text: 'She skips the last line turn whenever she thinks I’m not looking, then scores twice in scrimmage anyway. After practice, Amelia catches me rubbing my knee by the lockers.',
      },
      {
        id: 'gp18',
        speakerName: 'Amelia',
        location: 'Northstar Gym • Hallway',
        text: 'Quite the talent. Between your forwards glaring daggers and you checking your watch every ten minutes, this ought to be a fun twelve weeks, Míster.',
        choices: [
          {
            id: 'gp_firm',
            label: '“Two selfish strikers, one of them my bratty captain. We start tightening screws tomorrow.” (+4 Morale)',
            moraleDelta: 4,
          },
          {
            id: 'gp_watch',
            label: '“Keep quiet, cash the check. Let’s see how long that swagger lasts.” (+5 Morale)',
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
    id: 'story_gio_skit_bleachers',
    kind: 'skit',
    mood: 'playful',
    chapterLabel: 'SHORT SKIT 1 • WEEK 1',
    title: 'Bleacher Excuses & Google Search',
    unlockHint: 'Week 1 • After Training Camp',
    shouldTrigger: (state) =>
      (state.week === 1 && state.hasRunCampThisWeek) || state.week >= 2,
    beats: [
      {
        id: 'gs1_1',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Cooling-Down Lap',
        text: 'End-of-week conditioning. Sofia sets a metronome pace, Mara sprints just to beat everyone else, and Nara puffs at the back. Giovanna’s missing.',
      },
      {
        id: 'gs1_2',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Behind the Bleachers',
        text: 'Found her, sprawled behind the folded bleachers, shin guards tossed aside, scrolling her phone.',
      },
      {
        id: 'gs1_3',
        speakerName: 'Coach',
        location: 'Northstar Gym • Bleachers',
        text: 'New recovery drill, Soares? Or did your legs fall off?',
      },
      {
        id: 'gs1_4',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Northstar Gym • Bleachers',
        text: 'Laps are for people who can’t dribble, Míster~ Hey, look who I found on Google!',
      },
      {
        id: 'gs1_5',
        mood: 'tense',
        trackId: 'rosario',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Bleachers',
        text: 'She turns the cracked screen toward me. Eighteen months old: “Second Division Coach Banned After Tunnel Altercation.”',
      },
      {
        id: 'gs1_6',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Northstar Gym • Bleachers',
        text: 'Even my dad knew you! Said you blew up at a club boss and got blackballed. No wonder you’re stuck yelling at kids with a stopwatch.',
      },
      {
        id: 'gs1_7',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Bleachers',
        text: 'My jaw locks.',
      },
      {
        id: 'gs1_8',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Northstar Gym • Bleachers',
        text: 'Ooh, hit a nerve? Look at you eyeing the clock. You wanna go home just as bad as me, Míster~',
        choices: [
          {
            id: 'gs1_jog',
            label: 'Don’t take the bait. Toss her shin guards back and make her finish the lap. (+4 Morale)',
            moraleDelta: 4,
          },
          {
            id: 'gs1_note',
            label: 'Walk back to the whiteboard in silence, hating that a twelve-year-old got under my skin. (+4 Morale)',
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
    id: 'story_gio_skit_home',
    kind: 'skit',
    mood: 'cozy',
    chapterLabel: 'SHORT SKIT 2 • WEEK 2',
    title: 'Dad’s Comics, Bus Stop Snacks & Nara',
    unlockHint: 'Week 2 • Grassroots Division',
    shouldTrigger: (state) => state.week >= 2,
    beats: [
      {
        id: 'gs2_1',
        speakerName: 'Coach (Narrator)',
        location: 'District Corner • Bus Stop Dusk',
        text: 'Walking to the train after covering an afternoon fast-food shift, I spot Giovanna by the bus bench stuffing a glossy comic under her warmup jacket. Nara’s beside her with an ice pop.',
      },
      {
        id: 'gs2_2',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'surprised',
        location: 'District Corner • Bus Stop Dusk',
        text: 'Gah—?! Míster?! Why’re you stalking our bus stop?!',
      },
      {
        id: 'gs2_3',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'confused',
        location: 'District Corner • Bus Stop Dusk',
        text: 'Ah, evening, Míster! Gio was just… getting snacks…',
      },
      {
        id: 'gs2_4',
        speakerName: 'Coach (Narrator)',
        location: 'District Corner • Bus Stop Dusk',
        text: 'Her zipper catches on a zombie cover. A sticky note peeks out: “Hide before Mom gets home! —Dad.”',
      },
      {
        id: 'gs2_5',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'District Corner • Bus Stop Dusk',
        text: 'You didn’t see anything! Mom hates comics, phones, futsal. If it’s not homework, it’s trash! Dad only sneaks me issues on Fridays, okay?!',
      },
      {
        id: 'gs2_6',
        speakerName: 'Coach',
        location: 'District Corner • Bus Stop Dusk',
        text: 'Makes sense. Strict rules at home, zero brakes on court. Didn’t know you were Nara’s bodyguard, though.',
      },
      {
        id: 'gs2_7',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'neutral',
        location: 'District Corner • Bus Stop Dusk',
        text: 'Gio always walks me to the train… so nobody bumps into me. Even when she’s loud.',
      },
      {
        id: 'gs2_8',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'District Corner • Bus Stop Dusk',
        text: 'Well, someone’s gotta stop Na from apologizing to lampposts! …Say one word to my mom and I’m telling everyone you follow middle-schoolers to the kiosk, Míster~',
        choices: [
          {
            id: 'gs2_keep',
            label: 'Walk to the station without snitching. Seeing her look out for Nara explains a lot. (+5 Morale)',
            moraleDelta: 5,
          },
          {
            id: 'gs2_push',
            label: '“Secret’s safe if you actually pass to Mara tomorrow. Deal?” (+4 Morale)',
            moraleDelta: 4,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 4. SHORT SKIT 3 • Week 3
  // =========================================================================
  {
    id: 'story_gio_skit_miles',
    kind: 'skit',
    mood: 'character_inst',
    chapterLabel: 'SHORT SKIT 3 • WEEK 3',
    title: 'Nobody’s Cleaning Up After You',
    unlockHint: 'Week 3 • Grassroots Reality Check',
    shouldTrigger: (state) => state.week >= 3,
    beats: [
      {
        id: 'gs3_1',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Bench',
        text: 'Midweek scrimmage film review by the team bench. I freeze the laptop clip twice: both forwards crowding the same sideline, refusing to look across the box.',
      },
      {
        id: 'gs3_2',
        speakerName: 'Mara Laurent',
        avatarKey: 'avatar_aoyama_def',
        expression: 'serious',
        location: 'Northstar Gym • Bench',
        text: 'Fourteen minutes into our practice match, Míster! I’m wide open and she tries some stupid heel-flick!',
      },
      {
        id: 'gs3_3',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Northstar Gym • Bench',
        text: 'Oh, like YOU pass, Mara?! You just put your head down and blast it at the keeper!',
      },
      {
        id: 'gs3_4',
        speakerName: 'Sofia Varga',
        avatarKey: 'avatar_sofia_def',
        expression: 'serious',
        location: 'Northstar Gym • Bench',
        text: 'Mara’s right about the turnover. You walked for ten seconds after losing it. Again.',
      },
      {
        id: 'gs3_5',
        mood: 'tense',
        trackId: 'selfconsciousness',
        speakerName: 'Coach',
        location: 'Northstar Gym • Bench',
        text: 'Sofia’s right, Soares. Mara had to sprint the whole court back to kill the counter you started. Captain does the dirty work first.',
      },
      {
        id: 'gs3_6',
        speakerName: 'Mara Laurent',
        avatarKey: 'avatar_aoyama_def',
        expression: 'tired',
        location: 'Northstar Gym • Bench',
        text: 'Yeah. I’m done burning my legs cleaning up her messes, Míster.',
      },
      {
        id: 'gs3_7',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Northstar Gym • Bench',
        text: 'They’re ganging up on me, Na! Tell ’em I create half our shots!',
      },
      {
        id: 'gs3_8',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'sad',
        location: 'Northstar Gym • Bench',
        text: '…Sorry, Gio. I can’t this time. Mara really did sprint back twice for us… and I got scared nobody was covering.',
      },
      {
        id: 'gs3_9',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Bench',
        text: 'Nara stares hard at her shoes, shaking a little, the first time she hasn’t just backed Giovanna up. Gio blinks, stunned, then kicks her bag into the corner.',
        choices: [
          {
            id: 'gs3_sofia',
            label: 'Back Nara quietly. When your best friend calls you out, you listen. (+5 Morale)',
            moraleDelta: 5,
          },
          {
            id: 'gs3_self',
            label: 'Note to self: stop forcing Gio and Mara to be friends; drill spacing instead. (+4 Morale)',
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
    id: 'story_gio_skit_cage',
    kind: 'skit',
    mood: 'tense',
    chapterLabel: 'SHORT SKIT 4 • WEEK 4',
    title: 'Two-Touch Cage & Silent Glare',
    unlockHint: 'Week 4 • Grassroots Finale Week',
    shouldTrigger: (state) => state.week >= 4,
    beats: [
      {
        id: 'gs4_1',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • 2v2 Half-Court Drill',
        text: 'One more shot at forcing chemistry between #9 and #5: two-touch limit, bonus points only if the other forward touches the assist.',
      },
      {
        id: 'gs4_2',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'fired_up',
        location: 'Northstar Gym • Half-Court Cage',
        text: 'Watch this, Míster, easy!',
      },
      {
        id: 'gs4_3',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Half-Court Cage',
        text: 'Mara sprints open at the back post, screaming for it. Giovanna ignores her, tries a rainbow flick between Sofia and Nara, and bounces it straight off Sofia’s shoulder over the touchline.',
      },
      {
        id: 'gs4_4',
        speakerName: 'Mara Laurent',
        avatarKey: 'avatar_aoyama_def',
        expression: 'serious',
        location: 'Northstar Gym • Half-Court Cage',
        text: 'Are you blind, or just allergic to passing to me, Giovanna?!',
      },
      {
        id: 'gs4_5',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Northstar Gym • Half-Court Cage',
        text: 'Shut up! My boot caught the seam! And Sofia fouled me!',
      },
      {
        id: 'gs4_6',
        speakerName: 'Sofia Varga',
        avatarKey: 'avatar_sofia_def',
        expression: 'neutral',
        location: 'Northstar Gym • Half-Court Cage',
        text: 'Shoulder to shoulder. Your balance gets sloppy when you show off.',
      },
      {
        id: 'gs4_7',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Northstar Gym • Sideline',
        text: 'Ugh, if all I do is tap five-yard passes to Mara, why am I even playing?! You sound just like my mom, Míster!',
        choices: [
          {
            id: 'gs4_flair',
            label: '“I don’t want a pass-bot. Beat one defender, THEN slip it when the second commits.” (+5 Morale)',
            moraleDelta: 5,
          },
          {
            id: 'gs4_pass',
            label: '“You two don’t have to like each other. Just use each other’s runs.” (+4 Morale)',
            moraleDelta: 4,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 6. KEY CHAPTER 2 • Week 5 (Regional Contenders Clash & The Mirror)
  // =========================================================================
  {
    id: 'story_gio_ch2_clash',
    kind: 'chapter',
    mood: 'tense',
    chapterLabel: 'CHAPTER 2 • REGIONAL CONTENDERS',
    title: 'Two Proud Idiots & The Ex-Pro Ghost',
    unlockHint: 'Week 5 • Entering Regional Contenders',
    shouldTrigger: (state) => state.week >= 5,
    beats: [
      {
        id: 'gc2_1',
        trackId: 'rosario',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Regionals Prep',
        text: 'Regionals are here, and the mid-season board checkpoint is breathing down my neck. I come straight off five hours flipping patties and push defensive recovery harder than ever.',
      },
      {
        id: 'gc2_2',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Pressing Drill',
        text: 'Giovanna gets stripped trying a lazy sole-roll at halfway, puts her hands on her hips, and watches Nara and Sofia scramble to cover.',
      },
      {
        id: 'gc2_3',
        speakerName: 'Coach',
        location: 'Northstar Gym • Center Court',
        text: 'STOP! Soares, what the hell was that?!',
      },
      {
        id: 'gc2_4',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Northstar Gym • Center Court',
        text: 'Calm down, Míster! Nara got back in time. Why’re you screaming over a drill?!',
      },
      {
        id: 'gc2_5',
        speakerName: 'Coach',
        location: 'Northstar Gym • Center Court',
        text: 'Because if you coast like a spoiled star in Regionals, we fold before halftime! You think doing fancy dribbles gives you a free pass?',
      },
      {
        id: 'gc2_6',
        mood: 'silence',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Northstar Gym • Center Court',
        text: 'STOP YELLING AT ME!! At least I want to be here! You look miserable every damn day!',
      },
      {
        id: 'gc2_7',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Center Court',
        text: 'Dead silence. Mara freezes mid-stride. Sofia doesn’t flinch. Nara takes half a step toward Giovanna, but Gio snatches her bag.',
      },
      {
        id: 'gc2_8',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Northstar Gym • Hallway Door',
        text: '…You’re just like Mom. Scream rules, blame me, never listen. Forget it. I’m taking the early bus.',
      },
      {
        id: 'gc2_9',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'sad',
        location: 'Northstar Gym • Hallway Door',
        text: 'Gio, wait—! …Míster, is practice over?!',
      },
      {
        id: 'gc2_10',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Coach’s Office',
        text: 'I blow the dismissal whistle early and tell the rest to pack up. Ten minutes later, Amelia leans in my office doorway with two cups of lukewarm black coffee.',
      },
      {
        id: 'gc2_11',
        speakerName: 'Amelia',
        location: 'Northstar Gym • Coach’s Office',
        text: 'Big win, Míster. Screaming down a twelve-year-old till she walks out.',
      },
      {
        id: 'gc2_12',
        speakerName: 'Coach',
        location: 'Northstar Gym • Coach’s Office',
        text: 'Don’t start, Amelia. She disrespected the whole team—',
      },
      {
        id: 'gc2_13',
        speakerName: 'Amelia',
        location: 'Northstar Gym • Coach’s Office',
        text: 'I read that Second Division inquiry too, Míster. "Sharp tactician, brittle temper. Blacklisted after refusing to listen or apologize." Ring a bell?',
      },
      {
        id: 'gc2_14',
        speakerName: 'Amelia',
        location: 'Northstar Gym • Coach’s Office',
        text: 'She’s wrong to slack off, sure. Maybe you’re just not getting through to them as a leader, Míster. Yelling at her only builds the wall higher.',
      },
      {
        id: 'gc2_15',
        speakerName: 'Coach (Narrator)',
        location: 'Capital Apartment • Night',
        text: 'Sitting at my desk at midnight, it finally lands. Walking onto that court looking miserable every day isn’t leadership. No wonder Gio snapped back when I barked at her.',
        choices: [
          {
            id: 'gc2_reflect',
            label: '“Amelia’s right. Stop pulling rank. Earn her respect on the court.” (+5 Morale)',
            moraleDelta: 5,
          },
          {
            id: 'gc2_plan',
            label: '“Text her dad after the mid-season cut. Real 1v1 test, no speeches, just the ball.” (+5 Morale)',
            moraleDelta: 5,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 7. KEY CHAPTER 3 • Week 7 (Mid-Season Turning Point)
  // =========================================================================
  {
    id: 'story_gio_ch3_turning_point',
    kind: 'chapter',
    mood: 'tense',
    chapterLabel: 'CHAPTER 3 • MID-SEASON BREAKTHROUGH',
    title: '5:30 PM 1v1 & The Ugly Miles',
    unlockHint: 'Week 7 • Afternoon Practice Test',
    shouldTrigger: (state) => state.week >= 7,
    beats: [
      {
        id: 'gc3_1',
        trackId: 'ponto_de_virada',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • 5:30 PM (Post-Practice)',
        text: 'Practice wraps at 5:30, and Giovanna’s dad happily cleared her to stay twenty-five extra minutes. Said pro drills beat extra math sheets. Amelia’s on the bleachers with a stopwatch as a girl from Míster Cardona’s academy steps onto the hardwood.',
      },
      {
        id: 'gc3_2',
        speakerName: 'Coach',
        avatarKey: 'avatar_elena_mob',
        location: 'Northstar Gym • Center Court',
        text: 'Soares, this is Elena. Fourteen, Míster Cardona’s academy. Forty-second 1v1s: beat her to score, lose the ball and she attacks the spare net.',
      },
      {
        id: 'gc3_2b',
        speakerName: 'Elena',
        avatarKey: 'avatar_elena_mob',
        location: 'Northstar Gym • Center Court',
        text: 'Evening. Nice to meet you, Giovanna.',
      },
      {
        id: 'gc3_2c',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'surprised',
        location: 'Northstar Gym • Center Court',
        text: 'W-Wait, Míster… where do you keep finding such spooky girls?!',
      },
      {
        id: 'gc3_3',
        speakerName: 'Coach',
        location: 'Northstar Gym • Center Court',
        text: 'Soares! Knock it off. Watch your mouth when someone’s doing us a favor.',
      },
      {
        id: 'gc3_3b',
        speakerName: 'Elena',
        avatarKey: 'avatar_elena_mob',
        location: 'Northstar Gym • Center Court',
        text: 'Heh, don’t worry about it, Míster. I’m used to it. Honestly, I can’t wait to show her how it’s done.',
      },
      {
        id: 'gc3_4',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'fired_up',
        location: 'Northstar Gym • Center Court',
        text: '…Don’t cry when I spin past you.',
      },
      {
        id: 'gc3_5',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Half-Court 1v1',
        text: 'Beep. Giovanna throws her best shoulder drop into an elastico. Elena doesn’t bite an inch. Keeps her hips square, pokes it clean, gone.',
      },
      {
        id: 'gc3_6',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Half-Court 1v1',
        text: 'Shift four: Giovanna finally clips it half a yard past Elena’s boot, smirks, then freezes as Elena drops her head, sprints back flat-out, and dives to block it off the line.',
      },
      {
        id: 'gc3_7',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'tired',
        location: 'Northstar Gym • Center Court',
        text: 'Huff… how?! She’s already faster on the ball… why’s she diving back like that?!',
      },
      {
        id: 'gc3_8',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Center Court',
        text: 'Amelia clicks the timer and chats with Elena by the exit while Giovanna sits cross-legged on the floor, flushed and quiet. I unclip my whistle, tighten my cheap court shoes, and walk out.',
      },
      {
        id: 'gc3_9',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'sad',
        location: 'Northstar Gym • Center Court',
        text: '…Go ahead, Míster. Laugh. Call me weak.',
      },
      {
        id: 'gc3_10',
        speakerName: 'Coach',
        location: 'Northstar Gym • Center Court',
        text: 'Get up. Show you how Elena read your hip. Guard me for thirty seconds.',
      },
      {
        id: 'gc3_11',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Center Court',
        text: 'First pivot sends a hot needle straight under my kneecap. I stay low anyway, shield cleanly twice, then drop onto the hardwood beside her, breathing hard.',
      },
      {
        id: 'gc3_12',
        mood: 'silence',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'surprised',
        location: 'Northstar Gym • Center Court',
        text: 'Are you stupid, Míster?! Your leg’s shaking! Why’re you limping around at five-forty for me?',
      },
      {
        id: 'gc3_13',
        speakerName: 'Coach',
        location: 'Northstar Gym • Center Court',
        text: 'Because you were right a couple weeks ago. I’ve been sulking since that tunnel fight. Thought I was untouchable, threw a punch when a director crossed me, and torched my career.',
      },
      {
        id: 'gc3_14',
        mood: 'character_inst',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'confused',
        location: 'Northstar Gym • Center Court',
        text: '…Dad said you yelled. Didn’t know you actually swung. Kinda dumb, Míster.',
      },
      {
        id: 'gc3_14b',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Center Court',
        text: 'This damn brat…',
      },
      {
        id: 'gc3_15',
        speakerName: 'Coach',
        location: 'Northstar Gym • Center Court',
        text: 'Real dumb. Listen, talent gets you in the door. That’s it. There’s always someone sharper, like Elena. Skip the ugly work and you end up outside looking in. Captain works harder than everyone else. Starting with me dropping the pity party.',
      },
      {
        id: 'gc3_16',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'serious',
        location: 'Northstar Gym • Center Court',
        text: '…Tch. Save the speech, Míster. Next time Elena comes, show me that hip-angle thing first. And go ice your leg. I’m running the extra sprint set myself.',
        choices: [
          {
            id: 'gc3_respect',
            label: 'Toss her a towel and smile. Her dad picks her up at six, and for once neither of us is coasting. (+7 Morale)',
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
    id: 'story_gio_skit_press',
    kind: 'skit',
    mood: 'daily',
    chapterLabel: 'SHORT SKIT 5 • WEEK 9',
    title: 'Nationals Cones & A Rare Pass',
    unlockHint: 'Week 9 • National Championship Stage',
    shouldTrigger: (state) => state.week >= 9,
    beats: [
      {
        id: 'gs5_1',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • 3:40 PM (Early)',
        text: 'Nationals bracket. Funny, I don’t dread the stairs up to the gym anymore. Spent my coffee break sketching pressing traps on napkins and bought real court shoes out of last month’s overtime check.',
      },
      {
        id: 'gs5_2',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'tired',
        location: 'Northstar Gym • Cones',
        text: 'Four… five… pivot. Gah! You’re early, Míster! Don’t look, my hair’s a mess!',
      },
      {
        id: 'gs5_3',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'happy',
        location: 'Northstar Gym • Sideline',
        text: 'Hi, Míster! Amelia unlocked the gym twenty minutes early so Gio could run passing and tracking… she’s even letting me time her turns!',
      },
      {
        id: 'gs5_4',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'fired_up',
        location: 'Northstar Gym • Center Court',
        text: 'Hey!! I only track back so I can steal it and score twice, alright?! Don’t pull a muscle trying to keep up, Míster~',
      },
      {
        id: 'gs5_5',
        speakerName: 'Mara Laurent',
        avatarKey: 'avatar_aoyama_def',
        expression: 'neutral',
        location: 'Northstar Gym • Doorway',
        text: 'Still annoying as hell, though yesterday in scrimmage you actually slipped that one-touch ball into the corner instead of spinning into three defenders.',
      },
      {
        id: 'gs5_6',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Northstar Gym • Center Court',
        text: 'Yeah, and you almost missed an open net, princess~ …Wait, Míster, did you actually toss those dead sneakers?!',
        choices: [
          {
            id: 'gs5_drive',
            label: '“New shoes, sharp captain, Mara and Gio almost passing. Let’s drill Nationals!” (+5 Morale)',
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
    id: 'story_gio_skit_semifinal',
    kind: 'skit',
    mood: 'cozy',
    chapterLabel: 'SHORT SKIT 6 • WEEK 11',
    title: 'An Ice Pack & The Shared Lane',
    unlockHint: 'Week 11 • National Semi-Final Week',
    shouldTrigger: (state) => state.week >= 11,
    beats: [
      {
        id: 'gs6_1',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Semi-Final Prep',
        text: 'Dress rehearsal for Académie Clairmont. Two minutes after a brutal full-court closing sprint, Giovanna slumps against the wall pad clutching her bruised ankle.',
      },
      {
        id: 'gs6_2',
        speakerName: 'Sofia Varga',
        avatarKey: 'avatar_sofia_def',
        expression: 'neutral',
        location: 'Northstar Gym • Bench',
        text: '…Here.',
      },
      {
        id: 'gs6_3',
        speakerName: 'Coach (Narrator)',
        location: 'Northstar Gym • Bench',
        text: 'No lecture, no smile. Sofia just sets a cold pack across Giovanna’s ankle, drops a spare water bottle, and heads straight back to her cones.',
      },
      {
        id: 'gs6_4',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'confused',
        location: 'Northstar Gym • Bench',
        text: '…Huh. Creepy haunted-doll girl’s alright.',
      },
      {
        id: 'gs6_5',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'happy',
        location: 'Northstar Gym • Bench',
        text: 'Sofia’s always looking out for us quietly… Oh! On Sunday, if Clairmont double-team you like our scout clip showed, will you bounce it to me first-time?',
      },
      {
        id: 'gs6_6',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'fired_up',
        location: 'Northstar Gym • Center Court',
        text: 'Duh, Na. One touch to you, Mara cuts backdoor, and if Mara whiffs, I’m first one sprinting back! …Alright, Míster, whiteboard’s yours. What’s the set piece?',
      },
      {
        id: 'gs6_7',
        speakerName: 'Amelia',
        location: 'Northstar Gym • Sideline',
        text: 'Did she just ask for the whiteboard without calling you a fossil? Might snow tomorrow, Míster.',
        choices: [
          {
            id: 'gs6_ready',
            label: 'Step onto the hardwood with real fire. Our squad is locked in together! (+6 Morale)',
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
    id: 'story_gio_finale',
    kind: 'chapter',
    mood: 'character_inst',
    chapterLabel: 'CHAPTER 4 • GRAND FINALE',
    title: 'Flair With Backbone & The Armband Earned',
    unlockHint: 'Week 12 • Grand Masters Finale',
    shouldTrigger: (state) => state.week >= 12 && state.hasRunCampThisWeek,
    beats: [
      {
        id: 'gf1',
        trackId: 'ponto_de_virada',
        speakerName: 'Coach (Narrator)',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Finals night. Three months ago I dragged myself onto a dusty school court, bitter and hiding behind a stopwatch. Tonight our five starters stand under arena lights across from Kronstadt.',
      },
      {
        id: 'gf2',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Hey, Míster. Tape my ankle tighter, feels loose.',
      },
      {
        id: 'gf3',
        speakerName: 'Coach',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Hold still. Ready for Kronstadt, Captain?',
      },
      {
        id: 'gf4',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'neutral',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Obviously~ Hey, Míster? You stopped looking like a zombie about a month ago. Good thing too. Kronstadt’s way too fast for a sleepy bench.',
      },
      {
        id: 'gf5',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'sad',
        location: 'Grand Masters Arena • Locker Room',
        text: '…Mom’s still mad I’m here instead of cramming at home. A month ago I’d probably try nutmegging all five of ’em just to prove a point.',
      },
      {
        id: 'gf6',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'fired_up',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Now? Sofia’s locked in, Nastya’s shutting down everything without blinking, Na sees everything, and Mara’s… still annoying. Nobody’s outworking us. First sprint back is mine.',
      },
      {
        id: 'gf7',
        speakerName: 'Sofia Varga',
        avatarKey: 'avatar_sofia_def',
        expression: 'happy',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Good. Beat the first defender. We’ve got your back.',
      },
      {
        id: 'gf8',
        speakerName: 'Mara Laurent',
        avatarKey: 'avatar_aoyama_def',
        expression: 'fired_up',
        location: 'Grand Masters Arena • Locker Room',
        text: 'Put it on my right foot if they double you, Giovanna. I’m not losing a scoring race to you or Kronstadt.',
      },
      {
        id: 'gf9',
        speakerName: 'Nara Giannini',
        avatarKey: 'avatar_silva_fwd',
        expression: 'happy',
        location: 'Grand Masters Arena • Locker Room',
        text: 'I’ll be right off your shoulder, Gio! Let’s run our one-twos!',
      },
      {
        id: 'gf10',
        speakerName: 'Giovanna Soares',
        avatarKey: 'avatar_vance_fwd',
        expression: 'happy',
        location: 'Grand Masters Arena • Arena Tunnel',
        text: 'Hear that, Míster?! You’re carrying ALL our gear bags to the train when we win. Captain’s orders!',
      },
      {
        id: 'gf11',
        speakerName: 'Amelia',
        location: 'Grand Masters Arena • Arena Tunnel',
        text: 'Look at you grinning like a rookie manager, Míster. Still think U-12 futsal was a step down?',
      },
      {
        id: 'gf12',
        speakerName: 'Coach (Narrator)',
        location: 'Grand Masters Arena • Court Entrance',
        text: 'Not even close. Getting a stubborn kid to trade empty swagger for real grit forced me off my own bruised ego too. The tunnel doors slide open onto bright hardwood, and our Captain leads them out.',
        choices: [
          {
            id: 'gf_kickoff',
            label: 'Send Giovanna and the squad onto the Grand Masters Finale floor! (+8 Morale)',
            moraleDelta: 8,
          },
        ],
      },
    ],
  },
];
