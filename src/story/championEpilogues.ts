import type { GameState } from '../GameStateContext';
import type { StoryScene } from './naraStory';
import { resolveRouteCaptainId } from './routeRegistry';

export interface ChampionEpilogueEntry {
  captainId: 'player_01' | 'player_02' | 'player_03' | 'player_04' | 'player_05';
  scene: StoryScene;
}

/**
 * Post-final Champion victory epilogue scenes (1 per playable captain).
 * Trigger automatically upon winning the Grand Masters Finale before the Credits roll.
 */
export const CHAMPION_EPILOGUE_SCENES: ChampionEpilogueEntry[] = [
  // =========================================================================
  // 1. GIOVANNA SOARES (#9 FWD)
  // =========================================================================
  {
    captainId: 'player_01',
    scene: {
      id: 'epilogue_gio_champion',
      kind: 'chapter',
      mood: 'character_vocal',
      chapterLabel: 'EPILOGUE • NATIONAL CHAMPIONS',
      title: 'All Five Bags & The Train Home',
      unlockHint: 'Win the Grand Masters Finale as Giovanna',
      shouldTrigger: (state) => state.campaignStatus === 'champion',
      beats: [
        {
          id: 'gep_1',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'The final buzzer is still ringing in my ears. Confetti sticks to the floor wax, and the trophy sits crooked on a folding table while five exhausted kids refuse to stop shouting.',
        },
        {
          id: 'gep_2',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'happy',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Catch, Míster!',
        },
        {
          id: 'gep_3',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Before I can react, she drops her giant gear bag straight onto my chest, then piles Mara’s and Nara’s straps right on top of my shoulder.',
        },
        {
          id: 'gep_4',
          speakerName: 'Coach',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Hey. You weren’t kidding about the bags?',
        },
        {
          id: 'gep_5',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'happy',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Captain’s orders, Míster! A deal’s a deal. Look at Sofia, she’s already handing you hers.',
        },
        {
          id: 'gep_6',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'happy',
          location: 'Grand Masters Arena • Tunnel',
          text: 'You promised before kickoff, Míster. I timed it.',
        },
        {
          id: 'gep_7',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'neutral',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Don’t drop my cleats. And Giovanna, that late layoff was actually on time for once.',
        },
        {
          id: 'gep_8',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'surprised',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Whoa, did everybody hear that?! Mara complimented me! Nara, write it down before she takes it back!',
        },
        {
          id: 'gep_9',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'happy',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Already wrote the date on the page, Gio!',
        },
        {
          id: 'gep_10',
          speakerName: 'Coach (Narrator)',
          location: 'District Station • Platform',
          text: 'Outside by the ticket gates, Giovanna’s phone buzzes. She reads the screen once, blinks hard, and shoves it back into her hoodie pocket.',
        },
        {
          id: 'gep_11',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'neutral',
          location: 'District Station • Platform',
          text: '…Dad texted. Says Mom watched the whole match on the kitchen tablet. Didn’t even mute it.',
        },
        {
          id: 'gep_12',
          speakerName: 'Coach',
          location: 'District Station • Platform',
          text: 'Guess you earned your spot on the court, Captain.',
        },
        {
          id: 'gep_13',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'happy',
          location: 'District Station • Platform',
          text: 'Obviously! Now hurry up, Míster, the train doors are closing and you’ve still got my trophy bag!',
        },
      ],
    },
  },

  // =========================================================================
  // 2. NARA GIANNINI (#10 MID)
  // =========================================================================
  {
    captainId: 'player_02',
    scene: {
      id: 'epilogue_nara_champion',
      kind: 'chapter',
      mood: 'character_vocal',
      chapterLabel: 'EPILOGUE • NATIONAL CHAMPIONS',
      title: 'The Last Blank Page',
      unlockHint: 'Win the Grand Masters Finale as Nara',
      shouldTrigger: (state) => state.campaignStatus === 'champion',
      beats: [
        {
          id: 'nep_1',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Locker Room',
          text: 'The arena lights are dimming out on the main floor. Inside the locker room, Nara sits on the bench holding her gold medal with both hands like she’s afraid it might slip off the ribbon.',
        },
        {
          id: 'nep_2',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'surprised',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Míster… my hands stopped shaking. Even when the buzzer went off, they didn’t shake.',
        },
        {
          id: 'nep_3',
          speakerName: 'Coach',
          location: 'Grand Masters Arena • Locker Room',
          text: 'You ran the whole floor out there, Captain. Nobody else saw those lanes.',
        },
        {
          id: 'nep_4',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Yoink! Hand over the notebook, Cap. Last page is empty!',
        },
        {
          id: 'nep_5',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'surprised',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Gio! Wait, that’s my good pen, don’t press so hard—',
        },
        {
          id: 'nep_6',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Giovanna scribbles “NATIONAL CHAMPS” in giant uneven letters across the back page, then passes the notebook around. Sofia signs cleanly in the corner, Nastya draws a tiny black wing, and Mara clicks the pen shut with a smirk.',
        },
        {
          id: 'nep_7',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Don’t lose that page, Nara. First good captain we’ve had.',
        },
        {
          id: 'nep_8',
          speakerName: 'Nastya Abramovic',
          avatarKey: 'avatar_lindqvist_gk',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'The quiet voice moved the whole storm. Well played, Nara.',
        },
        {
          id: 'nep_9',
          speakerName: 'Amelia',
          avatarKey: 'avatar_amelia_advisor',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Bus is idling out front, Míster. And yes, I already told the bakery by the bookstore to hold a tray of flan.',
        },
        {
          id: 'nep_10',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'happy',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Míster? Same time Monday, right? Just light touches, so nobody gets rusty.',
        },
        {
          id: 'nep_11',
          speakerName: 'Coach',
          location: 'Grand Masters Arena • Tunnel',
          text: 'You’re the captain. Four o’clock sharp.',
        },
      ],
    },
  },

  // =========================================================================
  // 3. SOFIA VARGA (#4 DEF)
  // =========================================================================
  {
    captainId: 'player_03',
    scene: {
      id: 'epilogue_sofia_champion',
      kind: 'chapter',
      mood: 'character_vocal',
      chapterLabel: 'EPILOGUE • NATIONAL CHAMPIONS',
      title: 'Cut to Measure',
      unlockHint: 'Win the Grand Masters Finale as Sofia',
      shouldTrigger: (state) => state.campaignStatus === 'champion',
      beats: [
        {
          id: 'sep_1',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Ten minutes after the trophy lift, the locker room is pure chaos: empty water bottles, confetti in the tape bin, and Sofia calmly peeling her black wrist tape off in one straight strip.',
        },
        {
          id: 'sep_2',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'neutral',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Your whistle lanyard is twisted, Míster. Hold still.',
        },
        {
          id: 'sep_3',
          speakerName: 'Coach',
          location: 'Grand Masters Arena • Locker Room',
          text: 'We just won Nationals and you’re fixing my collar?',
        },
        {
          id: 'sep_4',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Somebody has to look presentable for the team photo.',
        },
        {
          id: 'sep_5',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Told you the red ribbon was lucky, haunted doll! Not one seam broke all night!',
        },
        {
          id: 'sep_6',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'neutral',
          location: 'Grand Masters Arena • Locker Room',
          text: 'That weak-side pass was half a centimeter wide, Sofia.',
        },
        {
          id: 'sep_7',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'And you still put it away, Mara. Sounds like the fit held.',
        },
        {
          id: 'sep_8',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Here, Sofia, your medal ribbon was crooked too! Now we’re even.',
        },
        {
          id: 'sep_9',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Sofia glances down at the gold disc resting straight against her jersey, then pulls a small foil square of dark chocolate out of her pocket and sets it in my palm.',
        },
        {
          id: 'sep_10',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'happy',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Bus leaves in nine minutes, Míster. Don’t make me leave you at the curb.',
        },
      ],
    },
  },

  // =========================================================================
  // 4. MARA LAURENT (#5 FWD)
  // =========================================================================
  {
    captainId: 'player_04',
    scene: {
      id: 'epilogue_mara_champion',
      kind: 'chapter',
      mood: 'character_vocal',
      chapterLabel: 'EPILOGUE • NATIONAL CHAMPIONS',
      title: 'Five Chairs at the Table',
      unlockHint: 'Win the Grand Masters Finale as Mara',
      shouldTrigger: (state) => state.campaignStatus === 'champion',
      beats: [
        {
          id: 'mep_1',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Reporters waved for a solo shot of the #5 shirt by the tunnel, and Mara walked straight past them to the locker room instead. Now her gold medal sits beside five scuffed water bottles on the bench.',
        },
        {
          id: 'mep_2',
          speakerName: 'Coach',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Skipped the solo camera? Not very VIP of you, Captain.',
        },
        {
          id: 'mep_3',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'neutral',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Told ’em five of us or nobody. My legs are dead anyway.',
        },
        {
          id: 'mep_4',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Aww, look who’s shy now! Smile for your fan club, Mara!',
        },
        {
          id: 'mep_5',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'serious',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Get your elbow out of my ribs before I dump this ice bucket on your head, Giovanna.',
        },
        {
          id: 'mep_6',
          speakerName: 'Nastya Abramovic',
          avatarKey: 'avatar_lindqvist_gk',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'The lioness shares the feast. The seventh wing approves.',
        },
        {
          id: 'mep_7',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Zero dives, full sprints back. You earned the armband, Mara.',
        },
        {
          id: 'mep_8',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Amelia brought that cheap frosted cake again! Come on, Mara, you get first slice!',
        },
        {
          id: 'mep_9',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Mara grabs her duffel, pauses in the doorway, and looks back at me with zero guard up.',
        },
        {
          id: 'mep_10',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'happy',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Next season, Míster? No VIP clauses. Just five spots, and we’re defending this.',
        },
      ],
    },
  },

  // =========================================================================
  // 5. NASTYA ABRAMOVIC (#1 GK)
  // =========================================================================
  {
    captainId: 'player_05',
    scene: {
      id: 'epilogue_nastya_champion',
      kind: 'chapter',
      mood: 'character_vocal',
      chapterLabel: 'EPILOGUE • NATIONAL CHAMPIONS',
      title: 'Hook Number One',
      unlockHint: 'Win the Grand Masters Finale as Nastya',
      shouldTrigger: (state) => state.campaignStatus === 'champion',
      beats: [
        {
          id: 'naep_1',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Locker Room',
          text: 'The roar from the main court finally fades to a hum. Nastya sits alone on the far end of the bench, peeling the worn tape off her wrists and setting her keeper gloves neatly side by side.',
        },
        {
          id: 'naep_2',
          speakerName: 'Coach',
          location: 'Grand Masters Arena • Locker Room',
          text: 'You stepped off your line all night, Captain. Still feel like hiding back in the box?',
        },
        {
          id: 'naep_3',
          speakerName: 'Nastya Abramovic',
          avatarKey: 'avatar_lindqvist_gk',
          expression: 'neutral',
          location: 'Grand Masters Arena • Locker Room',
          text: 'The box is quiet. The floor is louder. …Loud is fine, when it’s them.',
        },
        {
          id: 'naep_4',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Locker Room',
          text: 'She drapes her championship medal gently over peg #2 beside her towel, leaving peg #1 clear without saying a word.',
        },
        {
          id: 'naep_5',
          speakerName: 'Giovanna Soares',
          avatarKey: 'avatar_vance_fwd',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Oi, BlackWing7! Amelia bought hot chocolate and Mara’s hoarding the marshmallows! Move it!',
        },
        {
          id: 'naep_6',
          speakerName: 'Mara Laurent',
          avatarKey: 'avatar_aoyama_def',
          expression: 'serious',
          location: 'Grand Masters Arena • Locker Room',
          text: 'I’m holding her cup so it doesn’t spill, idiot! Here, Nastya, put your jacket on.',
        },
        {
          id: 'naep_7',
          speakerName: 'Sofia Varga',
          avatarKey: 'avatar_sofia_def',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'Come on, Captain. Bus leaves in five.',
        },
        {
          id: 'naep_8',
          speakerName: 'Nara Giannini',
          avatarKey: 'avatar_silva_fwd',
          expression: 'happy',
          location: 'Grand Masters Arena • Locker Room',
          text: 'We saved you the window seat, Nastya!',
        },
        {
          id: 'naep_9',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Before stepping into the hallway, Nastya unscrews her thermos lid, pours one tiny cup of warm tea, and hands it to me.',
        },
        {
          id: 'naep_10',
          speakerName: 'Nastya Abramovic',
          avatarKey: 'avatar_lindqvist_gk',
          expression: 'happy',
          location: 'Grand Masters Arena • Tunnel',
          text: 'The seventh wing rests tonight. Same time Tuesday, Míster.',
        },
      ],
    },
  },
];

export function getPendingChampionEpilogueScene(
  state: GameState
): StoryScene | null {
  if (state.campaignStatus !== 'champion') return null;
  const seen = state.seenStorySceneIds ?? [];
  const captainId = resolveRouteCaptainId(state);
  const entry = CHAMPION_EPILOGUE_SCENES.find(
    (e) => e.captainId === captainId
  );
  if (!entry) return null;
  if (seen.includes(entry.scene.id)) return null;
  return entry.scene;
}
