import maraBack from './home/player_04_back.webp';
import nastyaBack from './home/player_05_back.webp';
import giovannaBack from './home/player_01_back.webp';
import sofiaBack from './home/player_03_back.webp';
import naraBack from './home/player_02_back.webp';
import maraIdle from './home/player_04_idle.webp';
import maraHappy from './home/player_04_happy.webp';
import giovannaIdle from './home/player_01_idle.webp';
import giovannaHappy from './home/player_01_happy.webp';
import naraIdle from './home/player_02_idle.webp';
import naraHappy from './home/player_02_happy.webp';
import nastyaIdle from './home/player_05_idle.webp';
import nastyaHappy from './home/player_05_happy.webp';
import sofiaIdle from './home/player_03_idle.webp';
import sofiaHappy from './home/player_03_happy.webp';
import giovannaChibi from './giovanna/giovanna_chibi.webp';
import naraChibi from './nara/nara_chibi.webp';
import sofiaChibi from './sofia/sofia_chibi.webp';
import maraChibi from './Mara/mara_chibi.webp';
import nastyaChibi from './Nastya/nastya_chibi.webp';
import type { SquadId } from '../components/home/homeFeatured';

export interface SquadArt {
  idle: string;
  /** Pre-darkened idle sprite for the back row (no runtime CSS filter). */
  back: string;
  happy: string;
  chibi: string;
}

/** Lightweight sprite registry for the home screen (avoids importing CharacterStage). */
export const SQUAD_ART: Record<SquadId, SquadArt> = {
  player_01: { idle: giovannaIdle, back: giovannaBack, happy: giovannaHappy, chibi: giovannaChibi },
  player_02: { idle: naraIdle, back: naraBack, happy: naraHappy, chibi: naraChibi },
  player_03: { idle: sofiaIdle, back: sofiaBack, happy: sofiaHappy, chibi: sofiaChibi },
  player_04: { idle: maraIdle, back: maraBack, happy: maraHappy, chibi: maraChibi },
  player_05: { idle: nastyaIdle, back: nastyaBack, happy: nastyaHappy, chibi: nastyaChibi },
};
