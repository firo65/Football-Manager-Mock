import type { GameState } from '../GameStateContext';
import type { StoryScene } from './naraStory';

export interface GameOverSceneEntry {
  captainId: 'player_01' | 'player_02' | 'player_03' | 'player_04' | 'player_05';
  phase: 'midseason' | 'late';
  scene: StoryScene;
}

export const GAME_OVER_SCENES: GameOverSceneEntry[] = [
  // =========================================================================
  // GIOVANNA SOARES (#9 FWD)
  // =========================================================================
  {
    captainId: 'player_01',
    phase: 'midseason',
    scene: {
      id: 'gameover_gio_midseason',
      kind: 'chapter',
      chapterLabel: 'BAD END • MID-SEASON CUT',
      title: 'Peeling Sneakers & Locked Doors',
      unlockHint: 'Mid-Season Elimination',
      shouldTrigger: (state) =>
        state.campaignStatus === 'eliminated' && state.week <= 8,
      beats: [
        {
          id: 'gogm1',
          speakerName: 'Coach (Narrator)',
          location: 'Northstar Gym • Darkened Court',
          text: 'The board locks the budget folder at noon. Half the gym lights stay off while the girls pack their bags in silence.',
        },
        {
          id: 'gogm2',
          speakerName: 'Amelia',
          avatarKey: 'avatar_amelia_advisor',
          expression: 'sad',
          location: 'Northstar Gym • Doorway',
          text: 'They pulled the funding, Míster. No appeals. I’m sorry.',
        },
        {
          id: 'gogm3',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'neutral',
          location: 'Northstar Gym • Bench',
          text: 'Heh. Guess my Sundays just opened up again, huh, Míster?',
        },
        {
          id: 'gogm4',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'sad',
          location: 'Northstar Gym • Bench',
          text: 'Gio… don’t talk like that. We barely even got started…',
        },
        {
          id: 'gogm5',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'sad',
          location: 'Northstar Gym • Bench',
          text: '…Yeah. Thought I could just dribble past everybody and call it a day.',
        },
        {
          id: 'gogm6',
          speakerName: 'Coach',
          location: 'Northstar Gym • Bench',
          text: 'That’s on me, Gio. I didn’t get us ready in time.',
        },
        {
          id: 'gogm7',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'serious',
          location: 'Northstar Gym • Hallway',
          text: 'Shut up, Míster. Take care of that bum knee, alright? Come on, Nara. Let’s get out of here before I break a cone.',
          endsScene: true,
        },
      ],
    },
  },
  {
    captainId: 'player_01',
    phase: 'late',
    scene: {
      id: 'gameover_gio_late',
      kind: 'chapter',
      chapterLabel: 'BITTER END • ONE STEP SHORT',
      title: 'Tape on the Tunnel Floor',
      unlockHint: 'Late-Season Elimination or Finals Loss',
      shouldTrigger: (state) =>
        (state.campaignStatus === 'eliminated' && state.week > 8) ||
        state.campaignStatus === 'runner_up',
      beats: [
        {
          id: 'gogl1',
          speakerName: 'Coach (Narrator)',
          location: 'National Arena • Tunnel',
          text: 'The other side’s cheering bleeds through the concrete wall. Giovanna sits on the metal bench with her shin guards still strapped tight.',
        },
        {
          id: 'gogl2',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'sad',
          location: 'National Arena • Tunnel',
          text: '…One more step on that last break and I had it, Míster.',
        },
        {
          id: 'gogl3',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'tired',
          location: 'National Arena • Tunnel',
          text: 'Stop it. You ran both flanks raw all night.',
        },
        {
          id: 'gogl4',
          speakerName: 'Coach',
          location: 'National Arena • Tunnel',
          text: 'You carried this team further than anyone thought we’d reach, Captain.',
        },
        {
          id: 'gogl5',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'serious',
          location: 'National Arena • Tunnel',
          text: 'Don’t give me the consolation speech, Míster. I wore the armband, so I’m taking the loss too.',
        },
        {
          id: 'gogl6',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'tired',
          location: 'National Arena • Tunnel',
          text: '…Next time, nobody catches me on that last turn. Count on it.',
          endsScene: true,
        },
      ],
    },
  },

  // =========================================================================
  // NARA GIANNINI (#10 MID)
  // =========================================================================
  {
    captainId: 'player_02',
    phase: 'midseason',
    scene: {
      id: 'gameover_nara_midseason',
      kind: 'chapter',
      chapterLabel: 'BAD END • MID-SEASON CUT',
      title: 'Half-Filled Notebook',
      unlockHint: 'Mid-Season Elimination',
      shouldTrigger: (state) =>
        state.campaignStatus === 'eliminated' && state.week <= 8,
      beats: [
        {
          id: 'gonm1',
          speakerName: 'Coach (Narrator)',
          location: 'Northstar Gym • Bleachers',
          text: 'Nara sits alone on the bottom bleacher holding her spiral notebook flat against her chest while the notice sits on my desk.',
        },
        {
          id: 'gonm2',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'sad',
          location: 'Northstar Gym • Bleachers',
          text: 'Míster… I’m sorry. If I hadn’t frozen up when they pressed me, if I’d just called the switches louder—',
        },
        {
          id: 'gonm3',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'neutral',
          location: 'Northstar Gym • Bleachers',
          text: 'Shut the book, Nara. You’re crushing the spine.',
        },
        {
          id: 'gonm4',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'serious',
          location: 'Northstar Gym • Bleachers',
          text: 'Yeah, knock it off. You’re not taking the blame for all five of us.',
        },
        {
          id: 'gonm5',
          speakerName: 'Coach',
          location: 'Northstar Gym • Bleachers',
          text: 'Keep the notes, Na. None of that work was wasted.',
        },
        {
          id: 'gonm6',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'sad',
          location: 'Northstar Gym • Hallway',
          text: '…Thank you, Míster. For never yelling at me when I dropped the ball.',
          endsScene: true,
        },
      ],
    },
  },
  {
    captainId: 'player_02',
    phase: 'late',
    scene: {
      id: 'gameover_nara_late',
      kind: 'chapter',
      chapterLabel: 'BITTER END • ONE STEP SHORT',
      title: 'The Last Page',
      unlockHint: 'Late-Season Elimination or Finals Loss',
      shouldTrigger: (state) =>
        (state.campaignStatus === 'eliminated' && state.week > 8) ||
        state.campaignStatus === 'runner_up',
      beats: [
        {
          id: 'gonl1',
          speakerName: 'Coach (Narrator)',
          location: 'National Arena • Locker Room',
          text: 'Nobody throws boots or yells after the final whistle. Just quiet breathing and Velcro straps coming undone.',
        },
        {
          id: 'gonl2',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'sad',
          location: 'National Arena • Locker Room',
          text: 'I saw the gaps out there, Míster… I just couldn’t hold our rhythm to the end.',
        },
        {
          id: 'gonl3',
          speakerName: 'Nastya Abramovic',
          avatarKey: 'avatar_lindqvist_gk',
          expression: 'neutral',
          location: 'National Arena • Locker Room',
          text: 'Four strings still played. Nobody walked out.',
        },
        {
          id: 'gonl4',
          speakerName: 'Coach',
          location: 'National Arena • Locker Room',
          text: 'You ran the court on the biggest stage we’ve ever seen, Na. Stand up straight.',
        },
        {
          id: 'gonl5',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'happy',
          location: 'National Arena • Locker Room',
          text: '…I’m still scared of losing, Míster. Just not scared of playing anymore.',
          endsScene: true,
        },
      ],
    },
  },

  // =========================================================================
  // SOFIA VARGA (#4 DEF)
  // =========================================================================
  {
    captainId: 'player_03',
    phase: 'midseason',
    scene: {
      id: 'gameover_sofia_midseason',
      kind: 'chapter',
      chapterLabel: 'BAD END • MID-SEASON CUT',
      title: 'Swept Floor, Closed Gym',
      unlockHint: 'Mid-Season Elimination',
      shouldTrigger: (state) =>
        state.campaignStatus === 'eliminated' && state.week <= 8,
      beats: [
        {
          id: 'gosm1',
          speakerName: 'Coach (Narrator)',
          location: 'Northstar Gym • Touchline',
          text: 'Even after Amelia locks the office, Sofia stays behind pushing the wide dust broom along the north baseline.',
        },
        {
          id: 'gosm2',
          speakerName: 'Coach',
          location: 'Northstar Gym • Touchline',
          text: 'Leave it, Sofia. The board shut the gym down for the season.',
        },
        {
          id: 'gosm3',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'neutral',
          location: 'Northstar Gym • Touchline',
          text: 'Leaving dust on the corner is sloppy, Míster.',
        },
        {
          id: 'gosm4',
          speakerName: 'Coach (Narrator)',
          location: 'Northstar Gym • Bench',
          text: 'She leans the broom against the wall, reaches into her coat pocket, and sets one square of 70% dark chocolate on my clipboard.',
        },
        {
          id: 'gosm5',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'sad',
          location: 'Northstar Gym • Bench',
          text: 'You look worse than we do. Don’t hang up the whistle over this, Míster.',
          endsScene: true,
        },
      ],
    },
  },
  {
    captainId: 'player_03',
    phase: 'late',
    scene: {
      id: 'gameover_sofia_late',
      kind: 'chapter',
      chapterLabel: 'BITTER END • ONE STEP SHORT',
      title: 'Red Ribbons Untied',
      unlockHint: 'Late-Season Elimination or Finals Loss',
      shouldTrigger: (state) =>
        (state.campaignStatus === 'eliminated' && state.week > 8) ||
        state.campaignStatus === 'runner_up',
      beats: [
        {
          id: 'gosl1',
          speakerName: 'Coach (Narrator)',
          location: 'National Arena • Locker Room',
          text: 'Sofia sits with her first-aid roll wrapped around two knuckles, staring at her reflection in the dark locker door.',
        },
        {
          id: 'gosl2',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'tired',
          location: 'National Arena • Locker Room',
          text: 'We held our shape, Míster. Almost.',
        },
        {
          id: 'gosl3',
          speakerName: 'Nastya Abramovic',
          avatarKey: 'avatar_lindqvist_gk',
          expression: 'sad',
          location: 'National Arena • Locker Room',
          text: 'The tailor measured twice. Cloth still ran short.',
        },
        {
          id: 'gosl4',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'sad',
          location: 'National Arena • Locker Room',
          text: '…I know, Nastya. Still hurts more than I expected.',
        },
        {
          id: 'gosl5',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'neutral',
          location: 'National Arena • Locker Room',
          text: 'Next season, I’m not playing just to avoid breaking, Míster. Keep your whistle ready.',
          endsScene: true,
        },
      ],
    },
  },

  // =========================================================================
  // MARA LAURENT (#5 FWD)
  // =========================================================================
  {
    captainId: 'player_04',
    phase: 'midseason',
    scene: {
      id: 'gameover_mara_midseason',
      kind: 'chapter',
      chapterLabel: 'BAD END • MID-SEASON CUT',
      title: 'Idling Sedan Outside',
      unlockHint: 'Mid-Season Elimination',
      shouldTrigger: (state) =>
        state.campaignStatus === 'eliminated' && state.week <= 8,
      beats: [
        {
          id: 'gomm1',
          speakerName: 'Coach (Narrator)',
          location: 'Northstar Gym • Front Steps',
          text: 'Headlights wait at the curb before the last whistle even fades. Mara slings her designer duffel over one shoulder with a tight jaw.',
        },
        {
          id: 'gomm2',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'serious',
          location: 'Northstar Gym • Front Steps',
          text: 'Whatever. Whole setup was doomed from day one anyway, Míster.',
        },
        {
          id: 'gomm3',
          speakerName: 'Nastya Abramovic',
          avatarKey: 'avatar_lindqvist_gk',
          expression: 'sad',
          location: 'Northstar Gym • Doorway',
          text: 'Empty house waits either way, Mara.',
        },
        {
          id: 'gomm4',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'tired',
          location: 'Northstar Gym • Front Steps',
          text: '…Shut up, Nastya.',
        },
        {
          id: 'gomm5',
          speakerName: 'Coach (Narrator)',
          location: 'Northstar Gym • Front Steps',
          text: 'She opens the car door, hesitates for half a second looking back at the darkened gym, and slams it shut without another word.',
          endsScene: true,
        },
      ],
    },
  },
  {
    captainId: 'player_04',
    phase: 'late',
    scene: {
      id: 'gameover_mara_late',
      kind: 'chapter',
      chapterLabel: 'BITTER END • ONE STEP SHORT',
      title: 'Chalk Dust on Her Knees',
      unlockHint: 'Late-Season Elimination or Finals Loss',
      shouldTrigger: (state) =>
        (state.campaignStatus === 'eliminated' && state.week > 8) ||
        state.campaignStatus === 'runner_up',
      beats: [
        {
          id: 'goml1',
          speakerName: 'Coach (Narrator)',
          location: 'National Arena • Locker Room',
          text: 'Mara sits on the floor next to her scuffed bag, knees covered in court burns, not even bothering to wipe her eyes.',
        },
        {
          id: 'goml2',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'sad',
          location: 'National Arena • Locker Room',
          text: 'I ran until my calves locked up, Míster… I passed when Gio was open. Why wasn’t it enough?',
        },
        {
          id: 'goml3',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'tired',
          location: 'National Arena • Locker Room',
          text: 'Hey. You didn’t quit on a single ball tonight, Mara.',
        },
        {
          id: 'goml4',
          speakerName: 'Coach',
          location: 'National Arena • Locker Room',
          text: 'You earned every inch of that shirt, Mara. Nobody in this room doubts you.',
        },
        {
          id: 'goml5',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'tired',
          location: 'National Arena • Locker Room',
          text: '…Don’t disappear after tonight, Míster. Tell me when we’re back on court.',
          endsScene: true,
        },
      ],
    },
  },
  // =========================================================================
  // NASTYA ABRAMOVIC (player_05)
  // =========================================================================
  {
    captainId: 'player_05',
    phase: 'midseason',
    scene: {
      id: 'gameover_nastya_midseason',
      kind: 'chapter',
      chapterLabel: 'BAD END • MID-SEASON CUT',
      title: 'Two Gloves on the Bench',
      unlockHint: 'Mid-Season Elimination',
      shouldTrigger: (state) =>
        state.campaignStatus === 'eliminated' && state.week <= 8,
      beats: [
        {
          id: 'gonam1',
          speakerName: 'Coach (Narrator)',
          location: 'Northstar Gym • Locker Room',
          text: 'The gym lights hum over empty benches. Nastya sits beside her open locker, peeling tape off her thumbs one slow strip at a time.',
        },
        {
          id: 'gonam2',
          speakerName: 'Nastya Abramovic',
          avatarKey: 'avatar_lindqvist_gk',
          expression: 'sad',
          location: 'Northstar Gym • Locker Room',
          text: 'The gloves caught the arrows they could reach, Míster. Still no thunder came from the box.',
        },
        {
          id: 'gonam3',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'tired',
          location: 'Northstar Gym • Locker Room',
          text: 'Don’t put that all on your box, BlackWing7. We didn’t close them down in front of you.',
        },
        {
          id: 'gonam4',
          speakerName: 'Coach',
          location: 'Northstar Gym • Locker Room',
          text: 'That cut is on me, Nastya. I left you carrying five voices alone.',
        },
        {
          id: 'gonam5',
          speakerName: 'Nastya Abramovic',
          avatarKey: 'avatar_lindqvist_gk',
          expression: 'tired',
          location: 'Northstar Gym • Locker Room',
          text: '…Leave the first hook bare until the next winter, Míster. The seventh wing still owes a debt.',
          endsScene: true,
        },
      ],
    },
  },
  {
    captainId: 'player_05',
    phase: 'late',
    scene: {
      id: 'gameover_nastya_late',
      kind: 'chapter',
      chapterLabel: 'BITTER END • ONE STEP SHORT',
      title: 'Empty Net Behind Her',
      unlockHint: 'Late-Season Elimination or Finals Loss',
      shouldTrigger: (state) =>
        (state.campaignStatus === 'eliminated' && state.week > 8) ||
        state.campaignStatus === 'runner_up',
      beats: [
        {
          id: 'gonal1',
          speakerName: 'Coach (Narrator)',
          location: 'National Arena • Locker Room',
          text: 'Nastya’s jersey is soaked through with sweat and floor dust from barking calls and diving across the box all second half. She stares at her gloves without blinking.',
        },
        {
          id: 'gonal2',
          speakerName: 'Nastya Abramovic',
          avatarKey: 'avatar_lindqvist_gk',
          expression: 'sad',
          location: 'National Arena • Locker Room',
          text: 'The thunder broke in my throat at the final bell, Míster. Forgive me.',
        },
        {
          id: 'gonal3',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'sad',
          location: 'National Arena • Locker Room',
          text: 'Shut up, Cap. You literally screamed yourself hoarse holding our back line together. Nobody else had the guts.',
        },
        {
          id: 'gonal4',
          speakerName: 'Coach',
          location: 'National Arena • Locker Room',
          text: 'You led them out from the goal line, Abramovic. Next run, we finish the job.',
        },
        {
          id: 'gonal5',
          speakerName: 'Nastya Abramovic',
          avatarKey: 'avatar_lindqvist_gk',
          expression: 'sad',
          location: 'National Arena • Locker Room',
          text: '…Understood, Míster. Next season, I will brew fresh golden nectar for the bench.',
          endsScene: true,
        },
      ],
    },
  },
];

/**
 * Returns the unseen Game Over / Runner-Up scene matching the active captain
 * and elimination phase (`midseason` <= Week 8 vs `late` > Week 8 / `runner_up`).
 */
export function getPendingGameOverScene(state: GameState): StoryScene | null {
  if (state.campaignStatus !== 'eliminated' && state.campaignStatus !== 'runner_up') {
    return null;
  }
  const seen = state.seenStorySceneIds ?? [];
  const captainId =
    state.routeCaptainId ??
    state.team.players.find((p) => p.isCaptain)?.id ??
    'player_02';
  const phase: 'midseason' | 'late' =
    state.campaignStatus === 'runner_up' || state.week > 8
      ? 'late'
      : 'midseason';

  return (
    GAME_OVER_SCENES.find(
      (entry) =>
        entry.captainId === captainId &&
        entry.phase === phase &&
        !seen.includes(entry.scene.id) &&
        entry.scene.shouldTrigger(state)
    )?.scene ?? null
  );
}
