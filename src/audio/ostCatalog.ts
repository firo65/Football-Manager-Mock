export type OstTrackId =
  | 'giovanna_vocal'
  | 'giovanna_inst'
  | 'mara_vocal'
  | 'mara_inst'
  | 'nara_vocal'
  | 'nara_inst'
  | 'nastya_vocal'
  | 'nastya_inst'
  | 'sofia_vocal'
  | 'sofia_inst'
  | 'giovanna_caixinha'
  | 'giovanna_little_speaker'
  | 'mara_strobos'
  | 'mara_under_neon_skies'
  | 'nara_buenos_aires'
  | 'nara_no_se_mira_atras'
  | 'nastya_luchshaya_glupost'
  | 'nastya_best_bad_decision'
  | 'sofia_black_lace_1111'
  | 'sofia_pizzo_nero_1111'
  | 'sofia_pizzo_nero_2222'
  | 'sofia_pizzo_nero_3333'
  | 'boulevard'
  | 'ponto_de_virada'
  | 'risen_angel'
  | 'rosario'
  | 'selfconsciousness'
  | 'main_menu'
  | 'seamless'
  | 'the_court'
  | 'expected_outcome';

export interface OstTrack {
  id: OstTrackId;
  title: string;
  subtitle: string;
  characterId: string;
  characterName: string;
  variant: 'vocal' | 'instrumental';
  audioUrl: string;
  coverUrl: string;
  accentHex: string;
  moodTag: string;
  songGroup?: string;
  hiddenFromJukebox?: boolean;
}

export interface CharacterDualSingleGroup {
  id: string;
  characterId: string;
  characterName: string;
  shirtNum: string;
  coverUrl: string;
  accentHex: string;
  moodTag: string;
  primaryTrackId: OstTrackId;
  primaryLabel: string;
  secondaryTrackId: OstTrackId;
  secondaryLabel: string;
}

export interface SofiaRandomMixGroup {
  id: string;
  characterId: string;
  characterName: string;
  shirtNum: string;
  title: string;
  accentHex: string;
  moodTag: string;
  trackIds: readonly OstTrackId[];
}

export interface CharacterOstGroup {
  characterId: string;
  characterName: string;
  shirtNum: string;
  songTitle: string;
  coverUrl: string;
  accentHex: string;
  moodTag: string;
  vocalTrackId: OstTrackId;
  instrumentalTrackId: OstTrackId;
}

export const OST_TRACKS: Record<OstTrackId, OstTrack> = {
  giovanna_vocal: {
    id: 'giovanna_vocal',
    title: "Can't Catch my Stride",
    subtitle: 'Giovanna Soares • Vocal Version',
    characterId: 'player_01',
    characterName: 'Giovanna Soares',
    variant: 'vocal',
    audioUrl: './audio/ost/giovanna_vocal.m4a',
    coverUrl: './audio/covers/giovanna.webp',
    accentHex: '#c92a54',
    moodTag: 'Street Flair',
  },
  giovanna_inst: {
    id: 'giovanna_inst',
    title: "Can't Catch my Stride",
    subtitle: 'Giovanna Soares • Instrumental',
    characterId: 'player_01',
    characterName: 'Giovanna Soares',
    variant: 'instrumental',
    audioUrl: './audio/ost/giovanna_inst.m4a',
    coverUrl: './audio/covers/giovanna.webp',
    accentHex: '#c92a54',
    moodTag: 'Street Flair',
  },
  nara_vocal: {
    id: 'nara_vocal',
    title: 'Quiet Ink',
    subtitle: 'Nara Giannini • Vocal Version',
    characterId: 'player_02',
    characterName: 'Nara Giannini',
    variant: 'vocal',
    audioUrl: './audio/ost/nara_vocal.m4a',
    coverUrl: './audio/covers/nara.webp',
    accentHex: '#15803d',
    moodTag: 'Reflective',
  },
  nara_inst: {
    id: 'nara_inst',
    title: 'Quiet Ink',
    subtitle: 'Nara Giannini • Instrumental',
    characterId: 'player_02',
    characterName: 'Nara Giannini',
    variant: 'instrumental',
    audioUrl: './audio/ost/nara_inst.m4a',
    coverUrl: './audio/covers/nara.webp',
    accentHex: '#15803d',
    moodTag: 'Reflective',
  },
  sofia_vocal: {
    id: 'sofia_vocal',
    title: 'Inches',
    subtitle: 'Sofia Varga • Vocal Version',
    characterId: 'player_03',
    characterName: 'Sofia Varga',
    variant: 'vocal',
    audioUrl: './audio/ost/sofia_vocal.m4a',
    coverUrl: './audio/covers/sofia.webp',
    accentHex: '#0d9488',
    moodTag: 'Steel Anchor',
  },
  sofia_inst: {
    id: 'sofia_inst',
    title: 'Inches',
    subtitle: 'Sofia Varga • Instrumental',
    characterId: 'player_03',
    characterName: 'Sofia Varga',
    variant: 'instrumental',
    audioUrl: './audio/ost/sofia_inst.m4a',
    coverUrl: './audio/covers/sofia.webp',
    accentHex: '#0d9488',
    moodTag: 'Steel Anchor',
  },
  mara_vocal: {
    id: 'mara_vocal',
    title: 'The House Stays Cold',
    subtitle: 'Mara Laurent • Vocal Version',
    characterId: 'player_04',
    characterName: 'Mara Laurent',
    variant: 'vocal',
    audioUrl: './audio/ost/mara_vocal.m4a',
    coverUrl: './audio/covers/mara.webp',
    accentHex: '#4f46e5',
    moodTag: 'Velvet Dusk',
  },
  mara_inst: {
    id: 'mara_inst',
    title: 'The House Stays Cold',
    subtitle: 'Mara Laurent • Instrumental',
    characterId: 'player_04',
    characterName: 'Mara Laurent',
    variant: 'instrumental',
    audioUrl: './audio/ost/mara_inst.m4a',
    coverUrl: './audio/covers/mara.webp',
    accentHex: '#4f46e5',
    moodTag: 'Velvet Dusk',
  },
  nastya_vocal: {
    id: 'nastya_vocal',
    title: 'Cross the Line',
    subtitle: 'Nastya Abramovic • Vocal Version',
    characterId: 'player_05',
    characterName: 'Nastya Abramovic',
    variant: 'vocal',
    audioUrl: './audio/ost/nastya_vocal.m4a',
    coverUrl: './audio/covers/nastya.webp',
    accentHex: '#1c7ed6',
    moodTag: 'Seventh Wing',
  },
  nastya_inst: {
    id: 'nastya_inst',
    title: 'Cross the Line',
    subtitle: 'Nastya Abramovic • Instrumental',
    characterId: 'player_05',
    characterName: 'Nastya Abramovic',
    variant: 'instrumental',
    audioUrl: './audio/ost/nastya_inst.m4a',
    coverUrl: './audio/covers/nastya.webp',
    accentHex: '#1c7ed6',
    moodTag: 'Seventh Wing',
  },
  giovanna_caixinha: {
    id: 'giovanna_caixinha',
    title: 'Caixinha no Quintal',
    subtitle: 'Giovanna Soares',
    characterId: 'player_01',
    characterName: 'Giovanna Soares',
    variant: 'vocal',
    audioUrl: './audio/ost/giovanna_caixinha.m4a',
    coverUrl: './audio/covers/giovanacover4.webp',
    accentHex: '#c92a54',
    moodTag: 'Street Flair',
    songGroup: 'giovanna_caixinha',
  },
  giovanna_little_speaker: {
    id: 'giovanna_little_speaker',
    title: 'Little Speaker',
    subtitle: 'Giovanna Soares',
    characterId: 'player_01',
    characterName: 'Giovanna Soares',
    variant: 'vocal',
    audioUrl: './audio/ost/giovanna_little_speaker.m4a',
    coverUrl: './audio/covers/giovanacover4.webp',
    accentHex: '#c92a54',
    moodTag: 'Street Flair',
    songGroup: 'giovanna_caixinha',
  },
  mara_strobos: {
    id: 'mara_strobos',
    title: 'Strobos',
    subtitle: 'Mara Laurent',
    characterId: 'player_04',
    characterName: 'Mara Laurent',
    variant: 'vocal',
    audioUrl: './audio/ost/mara_strobos.m4a',
    coverUrl: './audio/covers/mara_strobos.webp',
    accentHex: '#4f46e5',
    moodTag: 'Velvet Dusk',
    songGroup: 'mara_strobos',
  },
  mara_under_neon_skies: {
    id: 'mara_under_neon_skies',
    title: 'Under Neon Skies',
    subtitle: 'Mara Laurent',
    characterId: 'player_04',
    characterName: 'Mara Laurent',
    variant: 'vocal',
    audioUrl: './audio/ost/mara_under_neon_skies.m4a',
    coverUrl: './audio/covers/mara_strobos.webp',
    accentHex: '#4f46e5',
    moodTag: 'Velvet Dusk',
    songGroup: 'mara_strobos',
  },
  nara_buenos_aires: {
    id: 'nara_buenos_aires',
    title: 'Buenos Aires',
    subtitle: 'Nara Giannini',
    characterId: 'player_02',
    characterName: 'Nara Giannini',
    variant: 'vocal',
    audioUrl: './audio/ost/nara_buenos_aires.m4a',
    coverUrl: './audio/covers/nara_buenos_aires.webp',
    accentHex: '#15803d',
    moodTag: 'Reflective',
    songGroup: 'nara_buenos_aires',
  },
  nara_no_se_mira_atras: {
    id: 'nara_no_se_mira_atras',
    title: 'No Se Mira Atrás',
    subtitle: 'Nara Giannini',
    characterId: 'player_02',
    characterName: 'Nara Giannini',
    variant: 'vocal',
    audioUrl: './audio/ost/nara_no_se_mira_atras.m4a',
    coverUrl: './audio/covers/nara_buenos_aires.webp',
    accentHex: '#15803d',
    moodTag: 'Reflective',
    songGroup: 'nara_buenos_aires',
  },
  nastya_luchshaya_glupost: {
    id: 'nastya_luchshaya_glupost',
    title: 'Лучшая глупость',
    subtitle: 'Nastya Abramovic',
    characterId: 'player_05',
    characterName: 'Nastya Abramovic',
    variant: 'vocal',
    audioUrl: './audio/ost/nastya_luchshaya_glupost.m4a',
    coverUrl: './audio/covers/nastya_best_bad_decision.webp',
    accentHex: '#1c7ed6',
    moodTag: 'Seventh Wing',
    songGroup: 'nastya_best_bad_decision',
  },
  nastya_best_bad_decision: {
    id: 'nastya_best_bad_decision',
    title: 'Best Bad Decision',
    subtitle: 'Nastya Abramovic',
    characterId: 'player_05',
    characterName: 'Nastya Abramovic',
    variant: 'vocal',
    audioUrl: './audio/ost/nastya_best_bad_decision.m4a',
    coverUrl: './audio/covers/nastya_best_bad_decision.webp',
    accentHex: '#1c7ed6',
    moodTag: 'Seventh Wing',
    songGroup: 'nastya_best_bad_decision',
  },
  sofia_black_lace_1111: {
    id: 'sofia_black_lace_1111',
    title: 'Black Lace 1111',
    subtitle: 'Sofia Varga',
    characterId: 'player_03',
    characterName: 'Sofia Varga',
    variant: 'vocal',
    audioUrl: './audio/ost/sofia_black_lace_1111.m4a',
    coverUrl: './audio/covers/sofia_black_lace_1111.webp',
    accentHex: '#0d9488',
    moodTag: 'Steel Anchor',
    songGroup: 'sofia_pizzo_nero',
  },
  sofia_pizzo_nero_1111: {
    id: 'sofia_pizzo_nero_1111',
    title: 'Pizzo Nero 1111',
    subtitle: 'Sofia Varga',
    characterId: 'player_03',
    characterName: 'Sofia Varga',
    variant: 'vocal',
    audioUrl: './audio/ost/sofia_pizzo_nero_1111.m4a',
    coverUrl: './audio/covers/sofia_pizzo_nero_1111.webp',
    accentHex: '#0d9488',
    moodTag: 'Steel Anchor',
    songGroup: 'sofia_pizzo_nero',
  },
  sofia_pizzo_nero_2222: {
    id: 'sofia_pizzo_nero_2222',
    title: 'Pizzo Nero 2222',
    subtitle: 'Sofia Varga',
    characterId: 'player_03',
    characterName: 'Sofia Varga',
    variant: 'vocal',
    audioUrl: './audio/ost/sofia_pizzo_nero_2222.m4a',
    coverUrl: './audio/covers/sofia_pizzo_nero_2222.webp',
    accentHex: '#0d9488',
    moodTag: 'Steel Anchor',
    songGroup: 'sofia_pizzo_nero',
  },
  sofia_pizzo_nero_3333: {
    id: 'sofia_pizzo_nero_3333',
    title: 'Pizzo Nero 3333',
    subtitle: 'Sofia Varga',
    characterId: 'player_03',
    characterName: 'Sofia Varga',
    variant: 'vocal',
    audioUrl: './audio/ost/sofia_pizzo_nero_3333.m4a',
    coverUrl: './audio/covers/sofia_pizzo_nero_3333.webp',
    accentHex: '#0d9488',
    moodTag: 'Steel Anchor',
    songGroup: 'sofia_pizzo_nero',
  },
  boulevard: {
    id: 'boulevard',
    title: 'Boulevard',
    subtitle: 'Northstar OST',
    characterId: '',
    characterName: 'Northstar OST',
    variant: 'instrumental',
    audioUrl: './audio/ost/boulevard.m4a',
    coverUrl: './audio/covers/boulevard.webp',
    accentHex: '#d97706',
    moodTag: 'After Hours',
  },
  ponto_de_virada: {
    id: 'ponto_de_virada',
    title: 'Ponto de Virada',
    subtitle: 'Northstar OST',
    characterId: '',
    characterName: 'Northstar OST',
    variant: 'instrumental',
    audioUrl: './audio/ost/ponto_de_virada.m4a',
    coverUrl: './audio/covers/ponto_de_virada.webp',
    accentHex: '#ea580c',
    moodTag: 'Turning Point',
  },
  risen_angel: {
    id: 'risen_angel',
    title: 'Risen Angel',
    subtitle: 'Northstar OST',
    characterId: '',
    characterName: 'Northstar OST',
    variant: 'instrumental',
    audioUrl: './audio/ost/risen_angel.m4a',
    coverUrl: './audio/covers/risen_angel.webp',
    accentHex: '#e11d48',
    moodTag: 'Stage Rush',
  },
  rosario: {
    id: 'rosario',
    title: 'Rosario',
    subtitle: 'Northstar OST',
    characterId: '',
    characterName: 'Northstar OST',
    variant: 'instrumental',
    audioUrl: './audio/ost/rosario.m4a',
    coverUrl: './audio/covers/rosario.webp',
    accentHex: '#9333ea',
    moodTag: 'Night Courtyard',
  },
  selfconsciousness: {
    id: 'selfconsciousness',
    title: 'Selfconsciousness',
    subtitle: 'Northstar OST',
    characterId: '',
    characterName: 'Northstar OST',
    variant: 'instrumental',
    audioUrl: './audio/ost/selfconsciousness.m4a',
    coverUrl: './audio/covers/selfconsciousness.webp',
    accentHex: '#0284c7',
    moodTag: 'Inner Focus',
  },
  main_menu: {
    id: 'main_menu',
    title: 'Main Menu',
    subtitle: 'Northstar BGM',
    characterId: '',
    characterName: 'Northstar OST',
    variant: 'instrumental',
    audioUrl: './audio/ost/main_menu.m4a',
    coverUrl: '',
    accentHex: '#b45309',
    moodTag: 'Title Stage',
    hiddenFromJukebox: true,
  },
  seamless: {
    id: 'seamless',
    title: 'Seamless',
    subtitle: 'Northstar BGM',
    characterId: '',
    characterName: 'Northstar OST',
    variant: 'instrumental',
    audioUrl: './audio/ost/seamless.m4a',
    coverUrl: '',
    accentHex: '#15803d',
    moodTag: 'Lighthearted',
    hiddenFromJukebox: true,
  },
  the_court: {
    id: 'the_court',
    title: 'The Court',
    subtitle: 'Northstar BGM',
    characterId: '',
    characterName: 'Northstar OST',
    variant: 'instrumental',
    audioUrl: './audio/ost/the_court.m4a',
    coverUrl: '',
    accentHex: '#dc2626',
    moodTag: 'Grand Final',
    hiddenFromJukebox: true,
  },
  expected_outcome: {
    id: 'expected_outcome',
    title: 'Expected Outcome',
    subtitle: 'Northstar BGM',
    characterId: '',
    characterName: 'Northstar OST',
    variant: 'instrumental',
    audioUrl: './audio/ost/expected_outcome.m4a',
    coverUrl: '',
    accentHex: '#475569',
    moodTag: 'Aftermath',
    hiddenFromJukebox: true,
  },
};

export const CHARACTER_OST_GROUPS: CharacterOstGroup[] = [
  {
    characterId: 'player_02',
    characterName: 'Nara Giannini',
    shirtNum: '10',
    songTitle: 'Quiet Ink',
    coverUrl: './audio/covers/nara.webp',
    accentHex: '#15803d',
    moodTag: 'Reflective',
    vocalTrackId: 'nara_vocal',
    instrumentalTrackId: 'nara_inst',
  },
  {
    characterId: 'player_01',
    characterName: 'Giovanna Soares',
    shirtNum: '09',
    songTitle: "Can't Catch my Stride",
    coverUrl: './audio/covers/giovanna.webp',
    accentHex: '#c92a54',
    moodTag: 'Street Flair',
    vocalTrackId: 'giovanna_vocal',
    instrumentalTrackId: 'giovanna_inst',
  },
  {
    characterId: 'player_04',
    characterName: 'Mara Laurent',
    shirtNum: '05',
    songTitle: 'The House Stays Cold',
    coverUrl: './audio/covers/mara.webp',
    accentHex: '#4f46e5',
    moodTag: 'Velvet Dusk',
    vocalTrackId: 'mara_vocal',
    instrumentalTrackId: 'mara_inst',
  },
  {
    characterId: 'player_03',
    characterName: 'Sofia Varga',
    shirtNum: '04',
    songTitle: 'Inches',
    coverUrl: './audio/covers/sofia.webp',
    accentHex: '#0d9488',
    moodTag: 'Steel Anchor',
    vocalTrackId: 'sofia_vocal',
    instrumentalTrackId: 'sofia_inst',
  },
  {
    characterId: 'player_05',
    characterName: 'Nastya Abramovic',
    shirtNum: '01',
    songTitle: 'Cross the Line',
    coverUrl: './audio/covers/nastya.webp',
    accentHex: '#1c7ed6',
    moodTag: 'Seventh Wing',
    vocalTrackId: 'nastya_vocal',
    instrumentalTrackId: 'nastya_inst',
  },
];

export const CHARACTER_DUAL_SINGLES: CharacterDualSingleGroup[] = [
  {
    id: 'nara_buenos_aires',
    characterId: 'player_02',
    characterName: 'Nara Giannini',
    shirtNum: '10',
    coverUrl: './audio/covers/nara_buenos_aires.webp',
    accentHex: '#15803d',
    moodTag: '2 Languages',
    primaryTrackId: 'nara_buenos_aires',
    primaryLabel: 'Buenos Aires',
    secondaryTrackId: 'nara_no_se_mira_atras',
    secondaryLabel: 'No Se Mira Atrás',
  },
  {
    id: 'giovanna_caixinha',
    characterId: 'player_01',
    characterName: 'Giovanna Soares',
    shirtNum: '09',
    coverUrl: './audio/covers/giovanacover4.webp',
    accentHex: '#c92a54',
    moodTag: '2 Languages',
    primaryTrackId: 'giovanna_caixinha',
    primaryLabel: 'Caixinha no Quintal',
    secondaryTrackId: 'giovanna_little_speaker',
    secondaryLabel: 'Little Speaker',
  },
  {
    id: 'mara_strobos',
    characterId: 'player_04',
    characterName: 'Mara Laurent',
    shirtNum: '05',
    coverUrl: './audio/covers/mara_strobos.webp',
    accentHex: '#4f46e5',
    moodTag: '2 Languages',
    primaryTrackId: 'mara_strobos',
    primaryLabel: 'Strobos',
    secondaryTrackId: 'mara_under_neon_skies',
    secondaryLabel: 'Under Neon Skies',
  },
  {
    id: 'nastya_best_bad_decision',
    characterId: 'player_05',
    characterName: 'Nastya Abramovic',
    shirtNum: '01',
    coverUrl: './audio/covers/nastya_best_bad_decision.webp',
    accentHex: '#1c7ed6',
    moodTag: '2 Languages',
    primaryTrackId: 'nastya_luchshaya_glupost',
    primaryLabel: 'Лучшая глупость',
    secondaryTrackId: 'nastya_best_bad_decision',
    secondaryLabel: 'Best Bad Decision',
  },
];

export const SOFIA_PIZZO_NERO_VARIANTS: readonly OstTrackId[] = [
  'sofia_black_lace_1111',
  'sofia_pizzo_nero_1111',
  'sofia_pizzo_nero_2222',
  'sofia_pizzo_nero_3333',
];

export const SOFIA_RANDOM_MIX_GROUP: SofiaRandomMixGroup = {
  id: 'sofia_pizzo_nero',
  characterId: 'player_03',
  characterName: 'Sofia Varga',
  shirtNum: '04',
  title: 'Black Lace / Pizzo Nero',
  accentHex: '#0d9488',
  moodTag: '25% × 4 Mix',
  trackIds: SOFIA_PIZZO_NERO_VARIANTS,
};

export function pickRandomSofiaTake(
  rng: () => number = Math.random
): OstTrackId {
  const idx = Math.min(
    SOFIA_PIZZO_NERO_VARIANTS.length - 1,
    Math.max(0, Math.floor(rng() * SOFIA_PIZZO_NERO_VARIANTS.length))
  );
  return SOFIA_PIZZO_NERO_VARIANTS[idx]!;
}

export const JUKEBOX_CLUB_SINGLES: OstTrack[] = [
  OST_TRACKS.risen_angel,
  OST_TRACKS.selfconsciousness,
  OST_TRACKS.ponto_de_virada,
  OST_TRACKS.rosario,
  OST_TRACKS.boulevard,
];

export type RotationPoolMode = 'daily' | 'match';

/** Soft, reflective, chill, and mid-tempo tracks for Mon–Sat training and hub screens. */
export const HUB_ROTATION_TRACK_IDS: OstTrackId[] = [
  'seamless',
  'nara_vocal',
  'mara_vocal',
  'sofia_vocal',
  'nara_buenos_aires',
  'giovanna_caixinha',
  'rosario',
  'boulevard',
];

/** High-energy, upbeat, and aggressive tracks reserved for 5v5 matches and halftime. */
export const MATCH_ROTATION_TRACK_IDS: OstTrackId[] = [
  'giovanna_vocal',
  'nastya_vocal',
  'mara_strobos',
  'sofia_black_lace_1111',
  'nastya_luchshaya_glupost',
  'risen_angel',
  'ponto_de_virada',
];

export const ROTATION_TRACK_IDS: OstTrackId[] = [
  ...HUB_ROTATION_TRACK_IDS,
  ...MATCH_ROTATION_TRACK_IDS,
];

export interface CaptainRoutePlaylist {
  daily: readonly OstTrackId[];
  match: readonly OstTrackId[];
}

export type CaptainPlaylistId =
  | 'player_01'
  | 'player_02'
  | 'player_03'
  | 'player_04'
  | 'player_05';

export const CAPTAIN_PLAYLISTS: Record<CaptainPlaylistId, CaptainRoutePlaylist> = {
  player_01: {
    daily: ['giovanna_vocal', 'giovanna_caixinha', 'ponto_de_virada', 'seamless'],
    match: ['giovanna_vocal', 'ponto_de_virada', 'risen_angel'],
  },
  player_02: {
    daily: ['nara_vocal', 'nara_buenos_aires', 'ponto_de_virada', 'seamless'],
    match: ['risen_angel', 'ponto_de_virada'],
  },
  player_03: {
    daily: ['sofia_vocal', 'selfconsciousness', 'rosario', 'boulevard'],
    match: ['sofia_black_lace_1111', 'risen_angel', 'ponto_de_virada'],
  },
  player_04: {
    daily: ['mara_vocal', 'boulevard', 'rosario', 'selfconsciousness'],
    match: ['mara_strobos', 'risen_angel', 'ponto_de_virada'],
  },
  player_05: {
    daily: ['nastya_vocal', 'selfconsciousness', 'rosario', 'boulevard'],
    match: ['nastya_vocal', 'nastya_luchshaya_glupost', 'risen_angel'],
  },
};

const CAPTAIN_PLAYLISTS_LOOKUP: Record<string, CaptainRoutePlaylist | undefined> =
  CAPTAIN_PLAYLISTS;

export function getRotationBasePool(mode: RotationPoolMode = 'daily'): readonly OstTrackId[] {
  return mode === 'match' ? MATCH_ROTATION_TRACK_IDS : HUB_ROTATION_TRACK_IDS;
}

export function getFilteredRotationTracks(
  captainId: string | null | undefined,
  _allowCaptainTheme = false,
  mode: RotationPoolMode = 'daily'
): OstTrackId[] {
  const captainPlaylist = captainId ? CAPTAIN_PLAYLISTS_LOOKUP[captainId] : undefined;
  if (captainPlaylist) {
    return [...captainPlaylist[mode]];
  }
  return [...getRotationBasePool(mode)];
}

export function getRouteEligibleRotationTracks(
  captainId: string | null | undefined
): OstTrackId[] {
  const captainPlaylist = captainId ? CAPTAIN_PLAYLISTS_LOOKUP[captainId] : undefined;
  if (!captainPlaylist) {
    return [...ROTATION_TRACK_IDS];
  }
  return Array.from(new Set([...captainPlaylist.daily, ...captainPlaylist.match]));
}

export function getCaptainFinalFollowups(
  captainId: string | null | undefined
): readonly OstTrackId[] {
  const captainPlaylist = captainId ? CAPTAIN_PLAYLISTS_LOOKUP[captainId] : undefined;
  return captainPlaylist ? captainPlaylist.match : ['ponto_de_virada', 'risen_angel'];
}

export function getFilteredJukeboxPlaylist(
  _captainId: string | null | undefined,
  _allowCaptainTheme = false
): OstTrackId[] {
  return [...JUKEBOX_PLAYLIST_ORDER];
}

export const JUKEBOX_VARIANT_POOLS: Partial<
  Record<OstTrackId, readonly OstTrackId[]>
> = {
  nara_buenos_aires: ['nara_buenos_aires', 'nara_no_se_mira_atras'],
  giovanna_caixinha: ['giovanna_caixinha', 'giovanna_little_speaker'],
  mara_strobos: ['mara_strobos', 'mara_under_neon_skies'],
  nastya_luchshaya_glupost: [
    'nastya_luchshaya_glupost',
    'nastya_best_bad_decision',
  ],
  sofia_black_lace_1111: SOFIA_PIZZO_NERO_VARIANTS,
};

export function isTrackEligibleForPool(
  trackId: OstTrackId,
  pool: readonly OstTrackId[]
): boolean {
  if (pool.includes(trackId)) return true;
  return pool.some((id) => Boolean(JUKEBOX_VARIANT_POOLS[id]?.includes(trackId)));
}

export const JUKEBOX_PLAYLIST_ORDER: OstTrackId[] = [
  'nara_vocal',
  'giovanna_vocal',
  'mara_vocal',
  'sofia_vocal',
  'nastya_vocal',
  'nara_buenos_aires',
  'giovanna_caixinha',
  'mara_strobos',
  'sofia_black_lace_1111',
  'nastya_luchshaya_glupost',
  'risen_angel',
  'selfconsciousness',
  'ponto_de_virada',
  'rosario',
  'boulevard',
  'nara_inst',
  'giovanna_inst',
  'mara_inst',
  'sofia_inst',
  'nastya_inst',
];

export type BgmMood =
  | 'daily'
  | 'match'
  | 'cozy'
  | 'playful'
  | 'tense'
  | 'character_inst'
  | 'character_vocal'
  | 'silence'
  | 'main_menu'
  | 'seamless'
  | 'final_match'
  | 'bad_ending'
  | 'rotation';

export const BGM_MOOD_LABELS: Record<BgmMood, string> = {
  daily: 'Hub Chill',
  match: 'Match Hype',
  cozy: 'Lighthearted',
  playful: 'Lighthearted',
  tense: 'High Stakes',
  character_inst: 'Character Theme',
  character_vocal: 'Champion Credits',
  silence: 'Silence',
  main_menu: 'Title Stage',
  seamless: 'Lighthearted',
  final_match: 'Championship Final',
  bad_ending: 'Aftermath',
  rotation: 'Hub Chill',
};

const BGM_MOOD_LABELS_ES: Record<BgmMood, string> = {
  daily: 'Hub Relax',
  match: 'Partido Hype',
  cozy: 'Ligero',
  playful: 'Ligero',
  tense: 'Tensión',
  character_inst: 'Tema de Capitana',
  character_vocal: 'Créditos de Campeón',
  silence: 'Silencio',
  main_menu: 'Menú Principal',
  seamless: 'Ligero',
  final_match: 'Final del Torneo',
  bad_ending: 'Desenlace',
  rotation: 'Hub Relax',
};

const BGM_MOOD_LABELS_JA: Record<BgmMood, string> = {
  daily: '日常・ハブ',
  match: '試合ハイプ',
  cozy: 'リラックス',
  playful: '軽快',
  tense: '緊張',
  character_inst: '主将テーマ',
  character_vocal: '優勝クレジット',
  silence: '無音',
  main_menu: 'タイトル画面',
  seamless: '軽快',
  final_match: '決勝戦',
  bad_ending: '余韻',
  rotation: '日常・ハブ',
};

export function localizeBgmMood(
  mood: BgmMood,
  language: 'en' | 'es' | 'ja'
): string {
  if (language === 'ja') return BGM_MOOD_LABELS_JA[mood];
  return language === 'es' ? BGM_MOOD_LABELS_ES[mood] : BGM_MOOD_LABELS[mood];
}

export function getTrackRotationPoolTag(
  trackId: OstTrackId
): 'daily' | 'match' | 'moody' | null {
  if (isTrackEligibleForPool(trackId, MATCH_ROTATION_TRACK_IDS)) return 'match';
  if (isTrackEligibleForPool(trackId, HUB_ROTATION_TRACK_IDS)) return 'daily';
  if (trackId === 'selfconsciousness') return 'moody';
  return null;
}

export function areSameSongStems(
  a: OstTrackId | null | undefined,
  b: OstTrackId | null | undefined
): boolean {
  if (!a || !b || a === b) return false;
  const trackA = OST_TRACKS[a];
  const trackB = OST_TRACKS[b];
  if (!trackA || !trackB) return false;
  if (trackA.songGroup || trackB.songGroup) return false;
  return Boolean(
    trackA.characterId &&
    trackA.characterId === trackB.characterId &&
    trackA.variant !== trackB.variant
  );
}

export function areSameSongGroup(
  a: OstTrackId | null | undefined,
  b: OstTrackId | null | undefined
): boolean {
  if (!a || !b || a === b) return false;
  if (areSameSongStems(a, b)) return true;
  const trackA = OST_TRACKS[a];
  const trackB = OST_TRACKS[b];
  if (!trackA || !trackB) return false;
  return Boolean(trackA.songGroup && trackA.songGroup === trackB.songGroup);
}

export function shuffleTrackIds(
  pool: readonly OstTrackId[],
  rng: () => number = Math.random
): OstTrackId[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

export function pickNextFromRandomBag(
  bagRef: { current: OstTrackId[] },
  sourcePool: readonly OstTrackId[],
  avoidTrackId?: OstTrackId | null,
  rng: () => number = Math.random
): OstTrackId {
  const isConflict = (candidate: OstTrackId) =>
    Boolean(
      avoidTrackId &&
      (candidate === avoidTrackId || areSameSongGroup(candidate, avoidTrackId))
    );

  if (!bagRef.current.some((id) => !isConflict(id))) {
    bagRef.current = shuffleTrackIds(sourcePool, rng);
  }

  const pickIdx = bagRef.current.findIndex((id) => !isConflict(id));
  const chosenIdx = pickIdx >= 0 ? pickIdx : 0;
  const [chosen] = bagRef.current.splice(chosenIdx, 1);
  if (!chosen) return sourcePool[0]!;

  const variantPool = JUKEBOX_VARIANT_POOLS[chosen];
  if (variantPool && variantPool.length > 0) {
    const eligible = variantPool.filter((id) => id !== avoidTrackId);
    const poolToPick = eligible.length > 0 ? eligible : variantPool;
    const pickedIdx = Math.min(
      poolToPick.length - 1,
      Math.max(0, Math.floor(rng() * poolToPick.length))
    );
    return poolToPick[pickedIdx]!;
  }

  return chosen;
}

const MATCH_VIBE_TRANSITION_PREFS: Partial<
  Record<OstTrackId, readonly OstTrackId[]>
> = {
  rosario: ['risen_angel', 'sofia_black_lace_1111', 'ponto_de_virada'],
  selfconsciousness: ['risen_angel', 'sofia_black_lace_1111', 'ponto_de_virada'],
  sofia_vocal: ['sofia_black_lace_1111', 'risen_angel', 'ponto_de_virada'],
  sofia_inst: ['sofia_black_lace_1111', 'risen_angel', 'ponto_de_virada'],
  boulevard: ['mara_strobos', 'risen_angel', 'ponto_de_virada'],
  mara_vocal: ['mara_strobos', 'risen_angel', 'ponto_de_virada'],
  mara_inst: ['mara_strobos', 'risen_angel', 'ponto_de_virada'],
  nara_buenos_aires: ['ponto_de_virada', 'risen_angel'],
  nara_no_se_mira_atras: ['ponto_de_virada', 'risen_angel'],
  nara_vocal: ['ponto_de_virada', 'risen_angel'],
  nara_inst: ['ponto_de_virada', 'risen_angel'],
  giovanna_caixinha: ['giovanna_vocal', 'ponto_de_virada', 'risen_angel'],
  giovanna_little_speaker: ['giovanna_vocal', 'ponto_de_virada', 'risen_angel'],
  giovanna_vocal: ['ponto_de_virada', 'risen_angel'],
  giovanna_inst: ['ponto_de_virada', 'risen_angel'],
  seamless: ['ponto_de_virada', 'giovanna_vocal', 'nastya_vocal', 'risen_angel'],
  nastya_vocal: ['nastya_luchshaya_glupost', 'risen_angel', 'ponto_de_virada'],
  nastya_inst: ['nastya_luchshaya_glupost', 'risen_angel', 'ponto_de_virada'],
};

/**
 * Picks a match-pool track that matches the vibe of the pre-match track (e.g., Rosario -> Risen Angel),
 * falling back cleanly to the randomized match bag.
 */
export function pickVibeMatchedMatchTrack(
  bagRef: { current: OstTrackId[] },
  targetPool: readonly OstTrackId[],
  fromTrackId?: OstTrackId | null,
  rng: () => number = Math.random
): OstTrackId {
  const isConflict = (candidate: OstTrackId) =>
    Boolean(
      fromTrackId &&
      (candidate === fromTrackId || areSameSongGroup(candidate, fromTrackId))
    );

  const prefs = fromTrackId ? MATCH_VIBE_TRANSITION_PREFS[fromTrackId] : undefined;
  if (prefs) {
    for (const pref of prefs) {
      if (!isConflict(pref) && isTrackEligibleForPool(pref, targetPool)) {
        const bagIdx = bagRef.current.indexOf(pref);
        if (bagIdx >= 0) {
          bagRef.current.splice(bagIdx, 1);
        }
        const variantPool = JUKEBOX_VARIANT_POOLS[pref];
        if (variantPool && variantPool.length > 0) {
          const eligible = variantPool.filter((id) => id !== fromTrackId);
          const poolToPick = eligible.length > 0 ? eligible : variantPool;
          const pickedIdx = Math.min(
            poolToPick.length - 1,
            Math.max(0, Math.floor(rng() * poolToPick.length))
          );
          return poolToPick[pickedIdx]!;
        }
        return pref;
      }
    }
  }

  return pickNextFromRandomBag(bagRef, targetPool, fromTrackId, rng);
}

export function resolveMoodToTrack(
  mood: BgmMood,
  captainId: string | null | undefined
): OstTrackId | null {
  switch (mood) {
    case 'silence':
      return null;
    case 'main_menu':
      return 'main_menu';
    case 'cozy':
    case 'playful':
    case 'seamless':
      return 'seamless';
    case 'final_match':
      return 'the_court';
    case 'bad_ending':
      return 'expected_outcome';
    case 'tense': {
      switch (captainId) {
        case 'player_01':
          return 'ponto_de_virada';
        case 'player_02':
        case 'player_04':
          return 'rosario';
        case 'player_03':
          return 'selfconsciousness';
        case 'player_05':
          return 'nastya_inst';
        default:
          return 'selfconsciousness';
      }
    }
    case 'daily':
    case 'match':
    case 'rotation':
      return 'seamless';
    case 'character_vocal':
      return resolveCaptainTrackId(captainId, 'vocal');
    case 'character_inst':
    default:
      return resolveCaptainTrackId(captainId, 'instrumental');
  }
}

export function resolveCaptainTrackId(
  captainId: string | null | undefined,
  variant: 'vocal' | 'instrumental'
): OstTrackId {
  switch (captainId) {
    case 'player_01':
      return variant === 'vocal' ? 'giovanna_vocal' : 'giovanna_inst';
    case 'player_03':
      return variant === 'vocal' ? 'sofia_vocal' : 'sofia_inst';
    case 'player_04':
      return variant === 'vocal' ? 'mara_vocal' : 'mara_inst';
    case 'player_05':
      return variant === 'vocal' ? 'nastya_vocal' : 'nastya_inst';
    case 'player_02':
    default:
      return variant === 'vocal' ? 'nara_vocal' : 'nara_inst';
  }
}
