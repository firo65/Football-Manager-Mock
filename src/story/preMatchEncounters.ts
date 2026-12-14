import type { OstTrackId } from '../audio/ostCatalog';
import { getScheduledFixtureForWeek } from '../mockData';
import type { GameState } from '../GameStateContext';
import type { GameLanguage } from '../GameSettingsContext';
import type {
  CharacterExpression,
  Player,
  TacticalStyle,
  WeeklyFixtureDefinition,
} from '../types';
import type { StoryBeat, StoryScene } from './naraStory';

export interface RivalBossProfile {
  week: number;
  avatarKey: string;
  mobAvatarKey: string;
  trackId: OstTrackId;
  name: string;
  clubName: string;
  roleTitle: string;
}

export const RIVAL_BOSS_PROFILES: Record<number, RivalBossProfile> = {
  2: {
    week: 2,
    avatarKey: 'avatar_boss_lucia',
    mobAvatarKey: 'avatar_mob_lucia',
    trackId: 'rosario',
    name: 'Lucia Pignolo',
    clubName: 'Instituto San Telmo',
    roleTitle: 'Instituto San Telmo Manager',
  },
  4: {
    week: 4,
    avatarKey: 'avatar_boss_letizia',
    mobAvatarKey: 'avatar_mob_letizia',
    trackId: 'ponto_de_virada',
    name: 'Letizia Fernandes',
    clubName: 'Atlético Estrela',
    roleTitle: 'Atlético Estrela Manager',
  },
  6: {
    week: 6,
    avatarKey: 'avatar_boss_vittoria',
    mobAvatarKey: 'avatar_mob_vittoria',
    trackId: 'selfconsciousness',
    name: 'Vittoria Benedetta',
    clubName: 'Accademia Bastione',
    roleTitle: 'Accademia Bastione Manager',
  },
  11: {
    week: 11,
    avatarKey: 'avatar_boss_chloe',
    mobAvatarKey: 'avatar_mob_chloe',
    trackId: 'boulevard',
    name: 'Chloé Moré',
    clubName: 'Académie Clairmont',
    roleTitle: 'Académie Clairmont Manager',
  },
  12: {
    week: 12,
    avatarKey: 'avatar_boss_greta',
    mobAvatarKey: 'avatar_mob_greta',
    trackId: 'risen_angel',
    name: 'Greta Fliek',
    clubName: 'Kronstadt',
    roleTitle: 'Kronstadt Manager',
  },
};

function getCaptainFirstName(
  captain: Player | undefined,
  language: GameLanguage = 'en'
): string {
  if (!captain) {
    return language === 'ja' ? 'キャプテン' : language === 'es' ? 'Capitana' : 'Captain';
  }
  if (language === 'ja') {
    const first = captain.name.split(' ')[0] ?? captain.name;
    const map: Record<string, string> = {
      Giovanna: 'ジョヴァンナ',
      Nara: 'ナラ',
      Sofia: 'ソフィア',
      Mara: 'マーラ',
      Nastya: 'ナスチャ',
    };
    return map[first] ?? first;
  }
  return captain.name.split(' ')[0] ?? captain.name;
}

function getBossMobOpener(
  week: number,
  captainFirst: string,
  language: GameLanguage = 'en'
): { speaker: string; avatarKey: string; expression: CharacterExpression; text: string } {
  if (language === 'ja') {
    switch (week) {
      case 2:
        return {
          speaker: 'サン・テルモ生徒',
          avatarKey: 'avatar_mob_lucia',
          expression: 'happy',
          text: `ねえ、${captainFirst}！ピニョーロ先生が今日はずっと走っていいって！点決める前にあたしを捕まえられるかな〜？`,
        };
      case 4:
        return {
          speaker: 'アトレティコ・エストレラ生徒',
          avatarKey: 'avatar_mob_letizia',
          expression: 'happy',
          text: `あんたが${captainFirst}でしょ？レティ先生が解き放ったら、うちのアラ追いかけて足首ひねらないでね！`,
        };
      case 6:
        return {
          speaker: 'アカデミア・バスティオーネ生徒',
          avatarKey: 'avatar_mob_vittoria',
          expression: 'serious',
          text: `脚は重くないか、${captainFirst}。ベネデッタ先生に先週より速いタイムで計られたんだ、こっちは手を抜かないぞ。`,
        };
      case 11:
        return {
          speaker: 'アカデミー・クレアモン生徒',
          avatarKey: 'avatar_mob_chloe',
          expression: 'neutral',
          text: `${captainFirst}。うちのピヴォはあなたの得意なカットインを把握済みです。今日は中央で息つく暇はありませんよ。`,
        };
      case 12:
      default:
        return {
          speaker: 'クロンシュタット生徒',
          avatarKey: 'avatar_mob_greta',
          expression: 'surprised',
          text: `あ、あの、${captainFirst}さん…フリーク先生はあなたたちの試合を全部チェック済みです。全力で来てくださいね！`,
        };
    }
  }
  if (language === 'es') {
    switch (week) {
      case 2:
        return {
          speaker: 'Alumna de San Telmo',
          avatarKey: 'avatar_mob_lucia',
          expression: 'happy',
          text: `¡Oye, ${captainFirst}! La profe Pignolo dice que hoy podemos correr todo el partido, ¡apuesto a que no me alcanzas antes de que meta gol!`,
        };
      case 4:
        return {
          speaker: 'Alumna de Atlético Estrela',
          avatarKey: 'avatar_mob_letizia',
          expression: 'happy',
          text: `¿Tú eres ${captainFirst}, verdad? ¡Procura no doblarte un tobillo persiguiendo a nuestras alas cuando la profe Leti nos suelte en la cancha!`,
        };
      case 6:
        return {
          speaker: 'Alumna de Accademia Bastione',
          avatarKey: 'avatar_mob_vittoria',
          expression: 'serious',
          text: `Espero que no tengas las piernas cargadas, ${captainFirst}. La profe Benedetta nos midió mejores tiempos que la semana pasada, y no vamos a bajar el ritmo.`,
        };
      case 11:
        return {
          speaker: 'Alumna de Académie Clairmont',
          avatarKey: 'avatar_mob_chloe',
          expression: 'neutral',
          text: `${captainFirst}. Nuestras pívots ya tienen medido tu corte favorito. No esperes respiro por el medio hoy.`,
        };
      case 12:
      default:
        return {
          speaker: 'Alumna de Kronstadt',
          avatarKey: 'avatar_mob_greta',
          expression: 'surprised',
          text: `P-perdón, ${captainFirst}… la profe Fliek ya vio todos sus partidos. No se guarden nada contra nosotras, ¿sí?`,
        };
    }
  }
  switch (week) {
    case 2:
      return {
        speaker: 'San Telmo Student',
        avatarKey: 'avatar_mob_lucia',
        expression: 'happy',
        text: `Hey, ${captainFirst}! Ms. Pignolo says we get to sprint all Sunday, bet you can’t tag me before I score!`,
      };
    case 4:
      return {
        speaker: 'Atlético Estrela Student',
        avatarKey: 'avatar_mob_letizia',
        expression: 'happy',
        text: `You’re ${captainFirst}, right? Try not to twist an ankle chasing our wings once Coach Leti lets us loose!`,
      };
    case 6:
      return {
        speaker: 'Accademia Bastione Student',
        avatarKey: 'avatar_mob_vittoria',
        expression: 'serious',
        text: `Hope your legs aren’t sore yet, ${captainFirst}. Ms. Benedetta timed us faster than last week, and we’re not slowing down.`,
      };
    case 11:
      return {
        speaker: 'Académie Clairmont Student',
        avatarKey: 'avatar_mob_chloe',
        expression: 'neutral',
        text: `${captainFirst}. Our pivots already mapped your favorite cut. Don’t expect breathing room in the middle today.`,
      };
    case 12:
    default:
      return {
        speaker: 'Kronstadt Student',
        avatarKey: 'avatar_mob_greta',
        expression: 'surprised',
        text: `E-excuse me, ${captainFirst}… Ms. Fliek watched all your games already. Please don’t hold back against us, okay?`,
      };
  }
}

function getCaptainBanterReply(
  captainId: string,
  week: number,
  language: GameLanguage = 'en'
): { expression: CharacterExpression; text: string } {
  if (language === 'ja') {
    switch (captainId) {
      case 'player_01':
        switch (week) {
          case 2:
            return {
              expression: 'happy',
              text: 'へえ、かけっこ〜？靴ひもちゃんと結んどきなよ、センターラインでぶっちぎってあげるから！',
            };
          case 4:
            return {
              expression: 'happy',
              text: 'お、自由奔放スタイル？最高じゃん！あんたらのベンチの前で股抜きしてあげる〜！',
            };
          case 6:
            return {
              expression: 'fired_up',
              text: '脚が重いわけないでしょ！ストップウォッチ係に「親指もっと速く押せ」って伝えときな！',
            };
          case 11:
            return {
              expression: 'happy',
              text: '予習ご苦労さま〜！その場しのぎのアドリブまで読めるならやってみなよ！',
            };
          case 12:
          default:
            return {
              expression: 'fired_up',
              text: '手加減なんてするわけないじゃん！笛が鳴ったら瞬き厳禁だよ！',
            };
        }

      case 'player_02':
        switch (week) {
          case 2:
            return {
              expression: 'fired_up',
              text: 'わ、私たちだって一週間しっかり練習してきたんだから！簡単には抜かせないよ！',
            };
          case 4:
            return {
              expression: 'fired_up',
              text: '肩がぶつかる距離でぴっちりマークして、そもそも前を向かせないよ！',
            };
          case 6:
            return {
              expression: 'fired_up',
              text: '足は大丈夫！どれだけプレスが強くても、私たちが綺麗にボールを回し切るよ！',
            };
          case 11:
            return {
              expression: 'fired_up',
              text: 'わ、私も新しい角度を練習してきたんだから！昔の映像だけで止められると思わないで！',
            };
          case 12:
          default:
            return {
              expression: 'fired_up',
              text: 'ここまで勝ち上がって手加減なんてしないよ。全部出し切ってぶつかるから！',
            };
        }

      case 'player_03':
        switch (week) {
          case 2:
            return {
              expression: 'serious',
              text: '左の靴ひもが2センチ緩んでる。点を狙う前に転ばない心配をしたら。',
            };
          case 4:
            return {
              expression: 'serious',
              text: '派手なアラは背後に穴を空ける。踊る時間より戻る時間の方が長くなるわよ。',
            };
          case 6:
            return {
              expression: 'serious',
              text: '陣形のないスピードは体力を削るだけ。そのままうちのダブルチームに突っ込んでくればいい。',
            };
          case 11:
            return {
              expression: 'serious',
              text: '結構。中央を固めるなら、うちのアラがコート全部を使わせてもらう。',
            };
          case 12:
          default:
            return {
              expression: 'serious',
              text: '映像は昨日のパターン。今日の角度は、あんたたちが暗記したものとは違う。',
            };
        }

      case 'player_04':
        switch (week) {
          case 2:
            return {
              expression: 'fired_up',
              text: '私のレーンを走って抜けられると思うなら試してみなさい。床に転がしてあげる。',
            };
          case 4:
            return {
              expression: 'fired_up',
              text: 'サイドで好きに目立ちなさい。トラップが少しでも流れたらボールごと奪うから。',
            };
          case 6:
            return {
              expression: 'fired_up',
              text: '上等。ついてこられない相手を倒してもつまらないもの。全力で来なさい。',
            };
          case 11:
            return {
              expression: 'serious',
              text: '動きを一つ読んだくらいでコートを支配したつもり？本番で止めてみなさい。',
            };
          case 12:
          default:
            return {
              expression: 'serious',
              text: '震えてないでコートに立ちなさい。トロフィーは私たちが持ち帰る。',
            };
        }

      case 'player_05':
      default:
        switch (week) {
          case 2:
            return {
              expression: 'neutral',
              text: '騒がしい足音で私のクロスバーは揺れない。好きなだけ走るといい。',
            };
          case 4:
            return {
              expression: 'neutral',
              text: 'サイドでいくら踊ろうと構わない。角度はいずれ狭まる。',
            };
          case 6:
            return {
              expression: 'neutral',
              text: '速いスプリントもペナルティスポットで終わる。試してみるといい。',
            };
          case 11:
            return {
              expression: 'neutral',
              text: 'こちらのシュートを止める心配でもしていろ。エリアに届いた球は私が処理する。',
            };
          case 12:
          default:
            return {
              expression: 'neutral',
              text: '同じコート、エリアの奥は同じ静寂。準備ができたら撃ってこい。',
            };
        }
    }
  }
  if (language === 'es') {
    switch (captainId) {
      case 'player_01':
        switch (week) {
          case 2:
            return {
              expression: 'happy',
              text: '¿Una carrera?! ¡Más te vale llevar bien atados los cordones, porque en mitad de cancha ya te dejé atrás!',
            };
          case 4:
            return {
              expression: 'happy',
              text: '¿Ah, juegan sueltas?! ¡Genial! ¡Espera a que te tire un caño delante de tu propio banco!',
            };
          case 6:
            return {
              expression: 'fired_up',
              text: '¿Cansada? ¡Por favor! ¡Dile a la del cronómetro que va a necesitar un dedo más rápido para agarrarme!',
            };
          case 11:
            return {
              expression: 'happy',
              text: '¡Qué linda tarea hicieron! ¡Suerte marcando jugadas que invento sobre la marcha!',
            };
          case 12:
          default:
            return {
              expression: 'fired_up',
              text: '¿Guardarnos algo? ¡Ni loca! ¡Mejor abran bien los ojos apenas suene el silbato!',
            };
        }

      case 'player_02':
        switch (week) {
          case 2:
            return {
              expression: 'fired_up',
              text: '¡N-nosotras también estuvimos entrenando toda la semana! ¡No te vamos a dejar pasar así nomás!',
            };
          case 4:
            return {
              expression: 'fired_up',
              text: '¡Me voy a pegar a tu marca para que ni siquiera recibas libre!',
            };
          case 6:
            return {
              expression: 'fired_up',
              text: '¡Mis piernas están bien! ¡Aunque presionen fuerte, vamos a seguir moviendo la pelota limpio!',
            };
          case 11:
            return {
              expression: 'fired_up',
              text: '¡Y-yo también practiqué ángulos nuevos! ¡No me vas a frenar solo con videos viejos!',
            };
          case 12:
          default:
            return {
              expression: 'fired_up',
              text: 'No peleamos hasta llegar a la final para guardarnos nada. ¡Vamos a dejarlo todo!',
            };
        }

      case 'player_03':
        switch (week) {
          case 2:
            return {
              expression: 'serious',
              text: 'Tu cordón izquierdo está suelto dos centímetros. Preocúpate por no tropezarte antes de pensar en el gol.',
            };
          case 4:
            return {
              expression: 'serious',
              text: 'Las alas vistosas dejan carriles vacíos atrás. Vas a pasar más tiempo corriendo de vuelta que bailando.',
            };
          case 6:
            return {
              expression: 'serious',
              text: 'Velocidad sin orden solo cansa las piernas antes. Sigue corriendo directo hacia nuestra doble marca.',
            };
          case 11:
            return {
              expression: 'serious',
              text: 'Bien. Si cierran el medio, nuestras alas van a tener toda la cancha libre.',
            };
          case 12:
          default:
            return {
              expression: 'serious',
              text: 'El video muestra los patrones de ayer. Los ángulos de hoy no van a coincidir con lo que memorizaron.',
            };
        }

      case 'player_04':
        switch (week) {
          case 2:
            return {
              expression: 'fired_up',
              text: 'Intenta pasar corriendo por mi carril y vas a ver qué rápido besas el parqué.',
            };
          case 4:
            return {
              expression: 'fired_up',
              text: 'Sigue luciéndote por la banda. Un control largo y me llevo la pelota y tus tobillos juntos.',
            };
          case 6:
            return {
              expression: 'fired_up',
              text: 'Bien. Odio ganarles a equipos que no aguantan el ritmo. Traigan todo lo que tengan.',
            };
          case 11:
            return {
              expression: 'serious',
              text: '¿Leyeron una jugada y ya se creen dueñas de la cancha? Prueben frenarme en vivo.',
            };
          case 12:
          default:
            return {
              expression: 'serious',
              text: 'Deja de temblar y sal a la cancha. Este trofeo nos lo llevamos nosotras.',
            };
        }

      case 'player_05':
      default:
        switch (week) {
          case 2:
            return {
              expression: 'neutral',
              text: 'Los pasos fuertes no despejan mi travesaño. Corre cuando quieras.',
            };
          case 4:
            return {
              expression: 'neutral',
              text: 'Baila todo lo que quieras por la banda. El ángulo se achica igual.',
            };
          case 6:
            return {
              expression: 'neutral',
              text: 'Los piques rápidos igual terminan en el punto penal. Ven a probar suerte.',
            };
          case 11:
            return {
              expression: 'neutral',
              text: 'Preocúpense por tapar nuestros tiros. Yo me encargo de lo que llegue al área.',
            };
          case 12:
          default:
            return {
              expression: 'neutral',
              text: 'Misma cancha, mismo silencio detrás del área. Patea cuando estés lista.',
            };
        }
    }
  }
  switch (captainId) {
    case 'player_01':
      switch (week) {
        case 2:
          return {
            expression: 'happy',
            text: 'Ooh, a race?! Hope your laces stay tied, because I’m dusting you at halfway!',
          };
        case 4:
          return {
            expression: 'happy',
            text: 'Oh, you’re playing loose?! Sweet! Wait till I nutmeg you in front of your own bench!',
          };
        case 6:
          return {
            expression: 'fired_up',
            text: 'Sore? Please! Tell your stopwatch girl she’s gonna need a faster thumb to catch me!',
          };
        case 11:
          return {
            expression: 'happy',
            text: 'Cute homework! Good luck mapping moves I make up on the spot!',
          };
        case 12:
        default:
          return {
            expression: 'fired_up',
            text: 'Hold back? Not a chance! Better keep both eyes up once the whistle blows!',
          };
      }

    case 'player_02':
      switch (week) {
        case 2:
          return {
            expression: 'fired_up',
            text: 'W-we’ve been running drills all week too! We won’t let you run past us!',
          };
        case 4:
          return {
            expression: 'fired_up',
            text: 'I’ll stay right on your shoulder so you don’t get open in the first place!',
          };
        case 6:
          return {
            expression: 'fired_up',
            text: 'My legs are fine! Even if you press hard, we’ll keep moving the ball cleanly!',
          };
        case 11:
          return {
            expression: 'fired_up',
            text: 'I-I practiced new angles too! You won’t shut me down just from old game tape!',
          };
        case 12:
        default:
          return {
            expression: 'fired_up',
            text: 'We didn’t fight all the way to the finals to hold back. Let’s give everything!',
          };
      }

    case 'player_03':
      switch (week) {
        case 2:
          return {
            expression: 'serious',
            text: 'Your left shoelace is loose by two centimeters. Worry about tripping before scoring.',
          };
        case 4:
          return {
            expression: 'serious',
            text: 'Flashy wings leave empty corridors behind them. You’ll spend more time chasing back than dancing.',
          };
        case 6:
          return {
            expression: 'serious',
            text: 'Speed without spacing only tires your legs sooner. Keep sprinting into our double-team.',
          };
        case 11:
          return {
            expression: 'serious',
            text: 'Good. If you crowd the middle, our wings will have the whole floor to themselves.',
          };
        case 12:
        default:
          return {
            expression: 'serious',
            text: 'Tape studies yesterday’s patterns. Today’s angles won’t match what you memorized.',
          };
      }

    case 'player_04':
      switch (week) {
        case 2:
          return {
            expression: 'fired_up',
            text: 'Try sprinting past my lane and see how fast you hit the hardwood.',
          };
        case 4:
          return {
            expression: 'fired_up',
            text: 'Keep showing off on the wing. One heavy touch and I’m taking the ball and your ankles with it.',
          };
        case 6:
          return {
            expression: 'fired_up',
            text: 'Good. I hate beating teams that can’t keep up. Bring everything you’ve got.',
          };
        case 11:
          return {
            expression: 'serious',
            text: 'You mapped one move and think you own the court? Try stopping me in person.',
          };
        case 12:
        default:
          return {
            expression: 'serious',
            text: 'Stop shaking and step onto the court. We’re taking this trophy.',
          };
      }

    case 'player_05':
    default:
      switch (week) {
        case 2:
          return {
            expression: 'neutral',
            text: 'Loud footsteps don’t clear my crossbar. Run whenever you like.',
          };
        case 4:
          return {
            expression: 'neutral',
            text: 'Dance as much as you want out wide. The angle narrows either way.',
          };
        case 6:
          return {
            expression: 'neutral',
            text: 'Fast sprints still end at the penalty spot. Come try your luck.',
          };
        case 11:
          return {
            expression: 'neutral',
            text: 'Worry about blocking our shots. I’ll handle whatever reaches the paint.',
          };
        case 12:
        default:
          return {
            expression: 'neutral',
            text: 'Same court, same silence behind the paint. Shoot when you’re ready.',
          };
      }
  }
}

function buildBossEncounterBeats(
  week: number,
  fixture: WeeklyFixtureDefinition,
  captain: Player | undefined,
  teamName: string,
  language: GameLanguage = 'en'
): StoryBeat[] | null {
  const isEs = language === 'es';
  const isJa = language === 'ja';
  const captainFirst = getCaptainFirstName(captain, language);
  const mobOpener = getBossMobOpener(week, captainFirst, language);
  const capReply = captain
    ? getCaptainBanterReply(captain.id, week, language)
    : {
      expression: 'serious' as CharacterExpression,
      text: isJa
        ? 'コートの上で決着をつけよう。'
        : isEs
        ? 'Lo resolvemos en la cancha.'
        : 'Let’s settle it on the court.',
    };

  const bossLocation = isJa
    ? week === 2
      ? 'ハーバージム • タッチライン'
      : week === 4
        ? '市民コート • 通路'
        : week === 6
          ? 'ノースサイドアリーナ • トンネル'
          : 'グランドマスターズ・アリーナ • トンネル'
    : isEs
    ? week === 2
      ? 'Gimnasio del Puerto • Línea lateral'
      : week === 4
        ? 'Cancha Municipal • Pasillo'
        : week === 6
          ? 'Arena Norte • Túnel'
          : 'Arena Grand Masters • Túnel'
    : week === 2
      ? 'Harbor Gym • Touchline'
      : week === 4
        ? 'Municipal Court • Corridor'
        : week === 6
          ? 'Northside Arena • Tunnel'
          : 'Grand Masters Arena • Tunnel';

  const banterBeats: StoryBeat[] = [
    {
      id: `pm_boss${week}_5`,
      speakerName: mobOpener.speaker,
      avatarKey: mobOpener.avatarKey,
      expression: mobOpener.expression,
      location: bossLocation,
      text: mobOpener.text,
    },
    ...(captain
      ? [
        {
          id: `pm_boss${week}_6`,
          speakerName: captain.name,
          avatarKey: captain.avatarKey,
          expression: capReply.expression,
          location: bossLocation,
          text: capReply.text,
        },
      ]
      : []),
  ];

  if (isJa) {
    switch (week) {
      case 2:
        return [
          {
            id: 'pm_boss2_0a',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'いよいよ日曜の試合当日だ。昔は何度も経験してきたはずなのに、なぜか少し緊張している。単に勘が鈍っているだけかもしれない。',
          },
          {
            id: 'pm_boss1_0b',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'そのとき、妙にデカくて聞き覚えのある声が俺の思考をぶった切った。',
          },
          {
            id: 'pm_boss1_1',
            speakerName: 'Lucia Pignolo',
            avatarKey: 'avatar_boss_lucia',
            expression: 'happy',
            location: bossLocation,
            text: 'あら、やっと冬眠から出てきた人がいるじゃない！しかも「ミスター」なんて呼ばれてるわけ？',
          },
          {
            id: 'pm_boss1_2',
            speakerName: 'Coach',
            location: bossLocation,
            text: 'ルチア。その拡声器みたいな声を抑えろ、うちの5人が今にも飛び出しそうになってる。',
          },
          {
            id: 'pm_boss1_3',
            speakerName: 'Lucia Pignolo',
            avatarKey: 'avatar_boss_lucia',
            expression: 'happy',
            location: bossLocation,
            text: '堅苦しいこと言わないの！日曜なんだし、子どもたちには笑顔でのびのび走らせましょ。ただ、始まったら瞬きしないよう伝えときなよ、ミスター〜',
          },
          {
            id: 'pm_boss1_4',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: '気楽な笑顔に、首からぶら下がったホイッスル。相手ベンチの4人分のスニーカーはアップの時点で早くもハーフラインを越えかけている。ルチアが純粋な遊び心で走らせると、あいつらは後ろを振り向かずに群れで押し寄せてくる。',
          },
          ...banterBeats,
        ];

      case 4:
        return [
          {
            id: 'pm_boss4_0a',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'ここまで一ヶ月、なんとか食らいついてはいる。選手たちは確実に伸びているが、噛み合い方はまだ完全じゃない。個の力だけに頼っていては痛い目を見る。',
          },
          {
            id: 'pm_boss4_0b',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'トンネルの先に見覚えのある派手なシルエット。相変わらず周りを気にする気配がないな。',
          },
          {
            id: 'pm_boss4_1',
            speakerName: 'Letizia Fernandes',
            avatarKey: 'avatar_boss_letizia',
            expression: 'happy',
            location: bossLocation,
            text: 'まだアゴまでジャケットのファスナーをきっちり閉めてるの、ミスター？大事な試合の前に無理して怖い顔するあなた、昔から可愛かったよね〜',
          },
          {
            id: 'pm_boss4_2',
            speakerName: 'Coach',
            location: bossLocation,
            text: '自分のベンチの心配でもしてろ、レティシア。リーグ戦だぞ、プールパーティーにでも行く格好で来やがって。',
          },
          {
            id: 'pm_boss4_2b',
            speakerName: 'Letizia Fernandes',
            avatarKey: 'avatar_boss_letizia',
            expression: 'happy',
            location: bossLocation,
            text: 'もう、ミスターったら意地悪〜！サンバのないフットボールなんて味気ないでしょ？それに、あたしの前で慌てるあなたを見るのも好きなんだよね〜',
          },
          {
            id: 'pm_boss4_2c',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'やられた。これだけ時間が経ってもまだこいつのペースに乗せられるとは。',
          },
          {
            id: 'pm_boss4_2d',
            speakerName: 'Coach',
            location: bossLocation,
            text: 'と、とにかく、風紀違反で退場にならないよう気をつけろ。',
          },
          {
            id: 'pm_boss4_3',
            speakerName: 'Letizia Fernandes',
            avatarKey: 'avatar_boss_letizia',
            expression: 'fired_up',
            location: bossLocation,
            text: 'まさか！フットサルは宿題じゃないんだよ、ミスター。うちの子たちがボールを愛してるなら、今日はコートをコパカバーナにしてもらうから！',
          },
          {
            id: 'pm_boss4_4',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'タッチライン沿いは笑い声と力の抜けた肩ばかり。ファーポストに張り付いて守る選手はほとんどいない。レティシアは試合を騒がしいストリートダンスに変える。広いスペース、派手な賭け、そしてボールの後ろでじっと待つ者は誰もいない。',
          },
          ...banterBeats,
        ];

      case 6:
        return [
          {
            id: 'pm_boss6_0a',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'リーグも折り返しを過ぎた。チームは日ごとに一つにまとまり、選手たちもフットサルを楽しむようになってきている。これが一時的な好調で終わらず、トーナメントまでこのリズムを保てればいいんだが。',
          },
          {
            id: 'pm_boss6_0b',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: '突然、鋭い気配が視界に飛び込んできて、背筋に冷たいものが走った。',
          },
          {
            id: 'pm_boss6_1',
            speakerName: 'Vittoria Benedetta',
            avatarKey: 'avatar_boss_vittoria',
            expression: 'serious',
            location: bossLocation,
            text: 'まだその左膝をかばっているの、ミスター？昔はシャトルランばかりしていた男が、ボックスの外で固くなって歩いているとはね。',
          },
          {
            id: 'pm_boss6_2',
            speakerName: 'Coach',
            location: bossLocation,
            text: '久しぶりだな、ヴィットリア。相変わらず口が悪い。',
          },
          {
            id: 'pm_boss6_3',
            speakerName: 'Vittoria Benedetta',
            avatarKey: 'avatar_boss_vittoria',
            expression: 'serious',
            location: bossLocation,
            text: '思ったことを言っているだけよ、ミスター。うちの子たちに踏み潰されたあとの言い訳は用意できているのかしら。',
          },
          {
            id: 'pm_boss6_4',
            speakerName: 'Coach',
            location: bossLocation,
            text: '俺のやり方は知ってるだろ。ピッチの上で選手たちに語らせる。覚悟しておけ。',
          },
          {
            id: 'pm_boss6_5',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'ヴィットリアがニヤリと笑う。本当に神経を逆撫でするのがうまい女だ。頼むぞみんな、こいつにだけは絶対に負けられない。',
          },
          {
            id: 'pm_boss6_6',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'あいつは普通の女の子たちを勝利に飢えた戦士に変える。うちの鉄壁の守備にぶつかって歯が折れるように仕向けるしかない。',
          },
          ...banterBeats,
        ];

      case 11:
        return [
          {
            id: 'pm_boss11_0a',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: '準決勝だ……ここまで来られるとは信じられない。すべて選手たちのおかげだ。この数ヶ月での成長は目を見張るものがある。だがここからが本当の正念場。俺の指導が、彼女たちをコート上で冷静かつ集中させる力になっていればいいのだが。',
          },
          {
            id: 'pm_boss11_0b',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: '肩口を冷たい風がすり抜ける……こんな空気を感じるのは久しぶりだが、誰のものかはすぐにわかる。',
          },
          {
            id: 'pm_boss11_1',
            speakerName: 'Chloé Moré',
            avatarKey: 'avatar_boss_chloe',
            expression: 'serious',
            location: bossLocation,
            text: 'アカデミー時代と変わらない硬い姿勢ですね、ミスター。コートが鋭く牙を剥く場面でも、まだ行儀の良い型に頼るつもりですか？',
          },
          {
            id: 'pm_boss11_2',
            speakerName: 'Coach',
            location: bossLocation,
            text: '元気そうだな、クロエ。相変わらずあの頃のままの氷の姫だな。',
          },
          {
            id: 'pm_boss11_2b',
            speakerName: 'Chloé Moré',
            avatarKey: 'avatar_boss_chloe',
            expression: 'serious',
            location: bossLocation,
            text: 'お世辞など何の役にも立ちませんよ、ミスター。あなたの選手たちがピッチで凍りつかないよう気をつけてください。',
          },
          {
            id: 'pm_boss11_2c',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: '誰に対しても一切隙を見せない。だからこそあのチームは攻略が厄介なんだろうな。',
          },
          {
            id: 'pm_boss11_3',
            speakerName: 'Chloé Moré',
            avatarKey: 'avatar_boss_chloe',
            expression: 'serious',
            location: bossLocation,
            text: '良いチームは中央をアドリブで任せません、ミスター。あなたの選手たちが高速のチェスを読み切れるか見物です。',
          },
          {
            id: 'pm_boss11_4',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'アップのロンドから冷徹な精密さ。足裏からボールが離れる前から死角を肩越しに確認している。中央で礼儀正しく予測しやすいパスを回していたら、クロエは静かに俺たちの全レーンを窒息させてくる。',
          },
          ...banterBeats,
        ];

      case 12:
        return [
          {
            id: 'pm_boss12_0a',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'ついにこの日が来た。最後の練習では選手たちの前で堂々と振る舞おうとしたが、少し声が震えてしまった。大舞台への緊張と、燃えるような彼女たちの表情を見た誇らしさが入り混じっている。これほど自分たちの可能性を信じた顔を見るのは初めてだ。この努力を絶対に報わせる。',
          },
          {
            id: 'pm_boss12_0b',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'トンネルの奥から、隙のない服装をした不穏な人影が現れる。魂の奥まで見透かすように燃える瞳。間違いなくあいつだ。覚悟を決めるしかない。',
          },
          {
            id: 'pm_boss12_1',
            speakerName: 'Greta Fliek',
            avatarKey: 'avatar_boss_greta',
            expression: 'happy',
            location: bossLocation,
            text: `こんにちは、ミスター。${teamName}が今夜の決勝コートまで這い上がってきた姿、本当に見事でしたわ。`,
          },
          {
            id: 'pm_boss12_2',
            speakerName: 'Coach',
            location: bossLocation,
            text: 'ありがとう、グレータ。そちらのチームもここまで一切の抜かりがなさそうだな。',
          },
          {
            id: 'pm_boss12_3',
            speakerName: 'Greta Fliek',
            avatarKey: 'avatar_boss_greta',
            expression: 'serious',
            location: bossLocation,
            text: '当然です、ミスター。クロンシュタットではドイツ流の精密さで戦いますし、選手たちも私がそれ未満を許さないと知っています。まさかあなたの選手たちがその水準に及ばないはずはありませんわよね？',
          },
          {
            id: 'pm_boss12_4',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: '返事も待たず、俺の戦術を丸ごと見透かすような鋭い視線を残してすれ違っていった。練習のたびにこれと向き合っているなら、町一番の強豪なのも納得だ……少し同情するくらいにな。',
          },
          {
            id: 'pm_boss12_5',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: '丁寧な笑顔の裏に隠された冷酷な天才戦術家。中盤のミスを一切許さない、息が詰まるほど苛烈な攻撃スタイル。システムを徹底的に練り上げなければ。俺の選手たちに後悔はさせない。',
          },
          ...banterBeats,
        ];

      default:
        void fixture;
        return null;
    }
  }

  if (isEs) {
    switch (week) {
      case 2:
        return [
          {
            id: 'pm_boss2_0a',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Llegó el domingo de partido. Por alguna razón me siento nervioso, aunque ya estuve en esta situación muchas veces antes. Capaz sea solo falta de ritmo.',
          },
          {
            id: 'pm_boss1_0b',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'De golpe, una voz bastante fuerte y conocida me saca de mis pensamientos.',
          },
          {
            id: 'pm_boss1_1',
            speakerName: 'Lucia Pignolo',
            avatarKey: 'avatar_boss_lucia',
            expression: 'happy',
            location: bossLocation,
            text: '¡Pero miren quién salió al fin de la cueva! ¿Hasta te ascendieron a "Míster", eh?',
          },
          {
            id: 'pm_boss1_2',
            speakerName: 'Coach',
            location: bossLocation,
            text: 'Lucia. Baja un poco ese megáfono que mis cinco ya parecen listas para salir disparadas.',
          },
          {
            id: 'pm_boss1_3',
            speakerName: 'Lucia Pignolo',
            avatarKey: 'avatar_boss_lucia',
            expression: 'happy',
            location: bossLocation,
            text: '¡Relájate! Es domingo, deja que las chicas sonrían y corran un poco. Solo diles a las tuyas que no parpadeen cuando arranquemos, Míster~',
          },
          {
            id: 'pm_boss1_4',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Sonrisa suelta, silbato colgando y cuatro pares de zapatillas en su banco ya picando más allá de la mitad durante el calentamiento. Cuando Lucia deja que las chicas jueguen a puro recreo, suben en manada sin mirar atrás.',
          },
          ...banterBeats,
        ];

      case 4:
        return [
          {
            id: 'pm_boss4_0a',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Llevamos un mes en esto y seguimos a flote. Las chicas mejoran, pero todavía no engranan del todo y eso nos puede salir muy caro. No podemos depender solo del talento individual.',
          },
          {
            id: 'pm_boss4_0b',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Veo una silueta conocida y llamativa en el túnel. De verdad no le importa nada, ¿no?',
          },
          {
            id: 'pm_boss4_1',
            speakerName: 'Letizia Fernandes',
            avatarKey: 'avatar_boss_letizia',
            expression: 'happy',
            location: bossLocation,
            text: '¿Sigues abotonándote la campera hasta el mentón, Míster? Siempre te veías adorable cuando intentabas poner cara seria antes de un cruce grande.',
          },
          {
            id: 'pm_boss4_2',
            speakerName: 'Coach',
            location: bossLocation,
            text: 'Preocúpate por tu propio banco, Letizia. Es un partido de liga y viniste vestida como para ir a una fiesta en la pileta.',
          },
          {
            id: 'pm_boss4_2b',
            speakerName: 'Letizia Fernandes',
            avatarKey: 'avatar_boss_letizia',
            expression: 'happy',
            location: bossLocation,
            text: '¡Ay, Míster! Qué malo eres~ ¿Qué es el fútbol sin un poco de samba, no crees? Además me encanta verte todo nervioso cerca mío~',
          },
          {
            id: 'pm_boss4_2c',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Me atrapó. No puedo creer que siga cayendo en sus provocaciones después de tanto tiempo.',
          },
          {
            id: 'pm_boss4_2d',
            speakerName: 'Coach',
            location: bossLocation,
            text: 'C-como sea, procura que no te echen por indecencia.',
          },
          {
            id: 'pm_boss4_3',
            speakerName: 'Letizia Fernandes',
            avatarKey: 'avatar_boss_letizia',
            expression: 'fired_up',
            location: bossLocation,
            text: '¡Claro que no! El futsal no es tarea escolar, Míster. Si mis chicas aman la pelota, deja que hoy conviertan la cancha en Copacabana.',
          },
          {
            id: 'pm_boss4_4',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Todo risas y hombros sueltos en la línea lateral, y casi nadie de su lado se queda clavada en el segundo palo. Convierte los partidos en bailes callejeros ruidosos: cancha abierta, riesgos vistosos y nadie esperando con calma detrás de la pelota.',
          },
          ...banterBeats,
        ];

      case 6:
        return [
          {
            id: 'pm_boss6_0a',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Ya pasamos la mitad de la liga. El equipo se ve cada vez más unido y las chicas disfrutan el juego día a día. Solo espero que no sea una racha pasajera y podamos sostener este ritmo en el torneo.',
          },
          {
            id: 'pm_boss6_0b',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'De repente, un escalofrío me recorre el cuerpo cuando una presencia pesada entra en mi campo visual.',
          },
          {
            id: 'pm_boss6_1',
            speakerName: 'Vittoria Benedetta',
            avatarKey: 'avatar_boss_vittoria',
            expression: 'serious',
            location: bossLocation,
            text: '¿Cuidando otra vez esa rodilla izquierda, Míster? Qué curioso ver a alguien que vivía corriendo pasadas caminar tieso afuera del área.',
          },
          {
            id: 'pm_boss6_2',
            speakerName: 'Coach',
            location: bossLocation,
            text: 'Qué gusto verte también, Vittoria. Filosa como siempre.',
          },
          {
            id: 'pm_boss6_3',
            speakerName: 'Vittoria Benedetta',
            avatarKey: 'avatar_boss_vittoria',
            expression: 'serious',
            location: bossLocation,
            text: 'Solo digo lo que pienso, Míster. Espero que no tengas excusas preparadas para cuando mis chicas pasen por encima a las tuyas.',
          },
          {
            id: 'pm_boss6_4',
            speakerName: 'Coach',
            location: bossLocation,
            text: 'Ya me conoces, dejo que mis chicas hablen en la cancha. Prepárate.',
          },
          {
            id: 'pm_boss6_5',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Vittoria sonríe. Sabe exactamente cómo sacarme de quicio. Por favor, chicas, NO podemos perder contra esta mujer.',
          },
          {
            id: 'pm_boss6_6',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Convierte a chicas comunes en guerreras con sed de triunfo. Tengo que asegurarme de que se rompan los dientes contra nuestra defensa de granito.',
          },
          ...banterBeats,
        ];

      case 11:
        return [
          {
            id: 'pm_boss11_0a',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Las semifinales... Cuesta creer que hayamos llegado hasta aquí. Se lo debo a mis chicas. El crecimiento que vi en estas semanas es impresionante. Pero ahora empieza la prueba de fuego, y solo espero que mi trabajo alcance para que mantengan la calma y el foco en la cancha.',
          },
          {
            id: 'pm_boss11_0b',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Una brisa helada me roza los hombros... Hace tiempo que no sentía un aura así, pero sé perfectamente de quién viene.',
          },
          {
            id: 'pm_boss11_1',
            speakerName: 'Chloé Moré',
            avatarKey: 'avatar_boss_chloe',
            expression: 'serious',
            location: bossLocation,
            text: 'La misma postura rígida que en la academia, Míster. ¿Sigues apoyándote en hábitos prolijos cuando el parqué se pone bravo?',
          },
          {
            id: 'pm_boss11_2',
            speakerName: 'Coach',
            location: bossLocation,
            text: 'Qué bueno verte también, Chloé. Sigues siendo la princesa de hielo que conocí entonces, ¿no?',
          },
          {
            id: 'pm_boss11_2b',
            speakerName: 'Chloé Moré',
            avatarKey: 'avatar_boss_chloe',
            expression: 'serious',
            location: bossLocation,
            text: 'Las palabras lindas no te llevan a ningún lado, Míster. Asegúrate de que tus chicas no se congelen en la cancha.',
          },
          {
            id: 'pm_boss11_2c',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'No deja pasar ni una. Seguro por eso su equipo es tan difícil de descifrar.',
          },
          {
            id: 'pm_boss11_3',
            speakerName: 'Chloé Moré',
            avatarKey: 'avatar_boss_chloe',
            expression: 'serious',
            location: bossLocation,
            text: 'Los buenos equipos no improvisan el centro de la cancha, Míster. Veamos si tus chicas saben leer una partida de ajedrez a máxima velocidad.',
          },
          {
            id: 'pm_boss11_4',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Precisión helada en cada rondo de entrada en calor, cada hombro revisando el espacio ciego antes de que la pelota salga de la suela. Si salimos a intercambiar toques tibios y previsibles por el medio, Chloé nos va a ahogar cada carril en silencio.',
          },
          ...banterBeats,
        ];

      case 12:
        return [
          {
            id: 'pm_boss12_0a',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Llegó el día. En la última práctica traté de mostrarme firme delante de las chicas, pero noté que me temblaba un poco la voz. Una mezcla de nervios por el escenario grande y un orgullo enorme al verles las caras encendidas. Es la primera vez que creen de verdad en su potencial, y es mi responsabilidad hacer que tanto trabajo valga la pena.',
          },
          {
            id: 'pm_boss12_0b',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Una figura elegante e imponente aparece por el túnel. Ojos que arden como fuego y te hacen sentir que te ve el alma desnuda. Sin duda es ella. Hora de dar la cara.',
          },
          {
            id: 'pm_boss12_1',
            speakerName: 'Greta Fliek',
            avatarKey: 'avatar_boss_greta',
            expression: 'happy',
            location: bossLocation,
            text: `Buenas tardes, Míster. Ver a ${teamName} trepar hasta la cancha de esta noche fue realmente encantador.`,
          },
          {
            id: 'pm_boss12_2',
            speakerName: 'Coach',
            location: bossLocation,
            text: 'Gracias, Greta. Tu equipo tampoco dejó nada al azar para llegar hasta acá.',
          },
          {
            id: 'pm_boss12_3',
            speakerName: 'Greta Fliek',
            avatarKey: 'avatar_boss_greta',
            expression: 'serious',
            location: bossLocation,
            text: 'Como corresponde, Míster. En Kronstadt mis chicas juegan con auténtica precisión alemana, y saben que no espero menos que eso. Seguro que las tuyas podrán igualar ese nivel, ¿o me equivoco?',
          },
          {
            id: 'pm_boss12_4',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Sin dejarme responder, pasa a mi lado clavándome la mirada como si estuviera analizando toda mi pizarra. Si esto es lo que enfrentan sus chicas en cada práctica, entiendo por qué son el mejor equipo de la ciudad... aunque no puedo evitar sentir algo de lástima por ellas.',
          },
          {
            id: 'pm_boss12_5',
            speakerName: 'Coach (Narrator)',
            location: bossLocation,
            text: 'Una sonrisa cordial que esconde a una táctica fría y brillante, reflejo de un ataque asfixiante y letal que no perdona errores en el mediocampo. Tengo que ajustar el sistema para esto. No voy a fallarles a mis chicas.',
          },
          ...banterBeats,
        ];

      default:
        void fixture;
        return null;
    }
  }

  switch (week) {
    case 2:
      return [
        {
          id: 'pm_boss2_0a',
          speakerName: 'Coach (Narrator)',
          location: 'Harbor Gym • Touchline',
          text: 'Sunday matchday is here. For some reason I feel nervous, even though I’ve been in a similar spot many times in the past. Maybe it’s just me being rusty.',
        },
        {
          id: 'pm_boss1_0b',
          speakerName: 'Coach (Narrator)',
          location: 'Harbor Gym • Touchline',
          text: 'Suddenly, a rather loud and familiar voice snaps me out of my inner monologue.',
        },
        {
          id: 'pm_boss1_1',
          speakerName: 'Lucia Pignolo',
          avatarKey: 'avatar_boss_lucia',
          expression: 'happy',
          location: 'Harbor Gym • Touchline',
          text: 'Well look who finally crawled out of hibernation! Even got yourself promoted to "Míster," huh?',
        },
        {
          id: 'pm_boss1_2',
          speakerName: 'Coach',
          location: 'Harbor Gym • Touchline',
          text: 'Lucia. Easy on the megaphone voice, my five already look ready to bolt.',
        },
        {
          id: 'pm_boss1_3',
          speakerName: 'Lucia Pignolo',
          avatarKey: 'avatar_boss_lucia',
          expression: 'happy',
          location: 'Harbor Gym • Touchline',
          text: 'Relax! It’s Sunday, let the kids smile and run wild a bit. Just tell yours not to blink once we get going, Míster~',
        },
        {
          id: 'pm_boss1_4',
          speakerName: 'Coach (Narrator)',
          location: 'Harbor Gym • Touchline',
          text: 'Easy smile, whistle dangling loose, and four pairs of sneakers on her bench already itching past the center line during warmups. When Lucia lets kids play pure recess joy, they swarm up court without sparing a glance behind them.',
        },
        ...banterBeats,
      ];

    case 4:
      return [
        {
          id: 'pm_boss4_0a',
          speakerName: 'Coach (Narrator)',
          location: 'Municipal Court • Corridor',
          text: 'Four weeks in and we’re still managing to stay afloat. The girls are getting better, but they’re still not clicking perfectly and that might cost us greatly. We cannot depend solely on individual skill.',
        },
        {
          id: 'pm_boss4_0b',
          speakerName: 'Coach (Narrator)',
          location: 'Municipal Court • Corridor',
          text: 'I notice a familiar, voluptuous figure in the tunnel. She really doesn’t care, does she?',
        },
        {
          id: 'pm_boss4_1',
          speakerName: 'Letizia Fernandes',
          avatarKey: 'avatar_boss_letizia',
          expression: 'happy',
          location: 'Municipal Court • Corridor',
          text: 'Still buttoning your jacket all the way up to your chin, Míster? You always got adorable when you tried looking stern before a big tie.',
        },
        {
          id: 'pm_boss4_2',
          speakerName: 'Coach',
          location: 'Municipal Court • Corridor',
          text: 'Worry about your own bench, Letizia. It’s a league game and you’re dressed like you’re going to a pool party.',
        },
        {
          id: 'pm_boss4_2b',
          speakerName: 'Letizia Fernandes',
          avatarKey: 'avatar_boss_letizia',
          expression: 'happy',
          location: 'Municipal Court • Corridor',
          text: 'C’mon, Míster! You’re so mean~ What is football without some samba in it, don’t you think? I also like seeing you all flustered around me~',
        },
        {
          id: 'pm_boss4_2c',
          speakerName: 'Coach (Narrator)',
          location: 'Municipal Court • Corridor',
          text: 'She got me. Can’t believe I still fall for her tricks after all this time.',
        },
        {
          id: 'pm_boss4_2d',
          speakerName: 'Coach',
          location: 'Municipal Court • Corridor',
          text: 'W-whatever, just make sure you don’t get kicked out for indecency.',
        },
        {
          id: 'pm_boss4_3',
          speakerName: 'Letizia Fernandes',
          avatarKey: 'avatar_boss_letizia',
          expression: 'fired_up',
          location: 'Municipal Court • Corridor',
          text: 'As if! Futsal isn’t homework, Míster. If my girls love the ball, let them turn the court into Copacabana today.',
        },
        {
          id: 'pm_boss4_4',
          speakerName: 'Coach (Narrator)',
          location: 'Municipal Court • Corridor',
          text: 'All laughter and loose shoulders on the touchline, and barely anyone on her side staying glued to the back post. She turns matches into loud street dances: wide open turf, flashy risks, and nobody waiting patiently behind the ball.',
        },
        ...banterBeats,
      ];

    case 6:
      return [
        {
          id: 'pm_boss6_0a',
          speakerName: 'Coach (Narrator)',
          location: 'Northside Arena • Tunnel',
          text: 'Six weeks in. The team is looking more like a unit and the girls seem to enjoy the game more by the day. I just hope it isn’t just a honeymoon phase and we can keep this rhythm into the tournament phase.',
        },
        {
          id: 'pm_boss6_0b',
          speakerName: 'Coach (Narrator)',
          location: 'Northside Arena • Tunnel',
          text: 'Suddenly, a piercing feeling goes through my body as a strong presence enters my field of view.',
        },
        {
          id: 'pm_boss6_1',
          speakerName: 'Vittoria Benedetta',
          avatarKey: 'avatar_boss_vittoria',
          expression: 'serious',
          location: 'Northside Arena • Tunnel',
          text: 'Favoring that left knee again, Míster? Fancy seeing a guy who used to live on shuttles pacing stiff outside the box.',
        },
        {
          id: 'pm_boss6_2',
          speakerName: 'Coach',
          location: 'Northside Arena • Tunnel',
          text: 'Nice seeing you too, Vittoria. Sharp-tongued as usual.',
        },
        {
          id: 'pm_boss6_3',
          speakerName: 'Vittoria Benedetta',
          avatarKey: 'avatar_boss_vittoria',
          expression: 'serious',
          location: 'Northside Arena • Tunnel',
          text: 'I just say what I think, Míster. Hope you don’t have any excuses ready for when my girls run over yours.',
        },
        {
          id: 'pm_boss6_4',
          speakerName: 'Coach',
          location: 'Northside Arena • Tunnel',
          text: 'You know me, I’ll let my girls do the talking on the pitch. Brace yourself.',
        },
        {
          id: 'pm_boss6_5',
          speakerName: 'Coach (Narrator)',
          location: 'Northside Arena • Tunnel',
          text: 'Vittoria grins. She really knows how to get on my nerves. Please, girls, we CANNOT lose to this woman.',
        },
        {
          id: 'pm_boss6_6',
          speakerName: 'Coach (Narrator)',
          location: 'Northside Arena • Tunnel',
          text: 'She turns cute little girls into warriors with a thirst for victory. I have to make sure they crash their teeth into our granite defense.',
        },
        ...banterBeats,
      ];

    case 11:
      return [
        {
          id: 'pm_boss11_0a',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'The semifinals... Can’t believe we have reached this stage. I owe it to my girls. The growth I’ve seen over these past weeks is nothing short of outstanding. But now the fire trial begins, and I can only hope my coaching has been enough for them to remain calm and focused on the pitch.',
        },
        {
          id: 'pm_boss11_0b',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'A cold breeze sweeps past my shoulders... I haven’t felt this type of aura in quite a while, but I sure know who it’s coming from.',
        },
        {
          id: 'pm_boss11_1',
          speakerName: 'Chloé Moré',
          avatarKey: 'avatar_boss_chloe',
          expression: 'serious',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Same rigid posture as back at the academy, Míster. Still leaning on tidy habits when the floor gets sharp?',
        },
        {
          id: 'pm_boss11_2',
          speakerName: 'Coach',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Good seeing you too, Chloé. Still the snow princess I met back then, aren’t you?',
        },
        {
          id: 'pm_boss11_2b',
          speakerName: 'Chloé Moré',
          avatarKey: 'avatar_boss_chloe',
          expression: 'serious',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Sweet little words will get you nowhere, Míster. Make sure your girls don’t freeze on the pitch.',
        },
        {
          id: 'pm_boss11_2c',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'She never lets anything past anyone. Probably what makes her team so hard to figure out.',
        },
        {
          id: 'pm_boss11_3',
          speakerName: 'Chloé Moré',
          avatarKey: 'avatar_boss_chloe',
          expression: 'serious',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Good teams don’t improvise the middle of the floor, Míster. Let’s see if your girls can read a chess match at speed.',
        },
        {
          id: 'pm_boss11_4',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Cold precision in every warmup rondo, every shoulder checking blind-side space before the ball even leaves the sole. If we wander out trading polite, predictable touches through the middle, Chloé will quietly suffocate every lane we have.',
        },
        ...banterBeats,
      ];

    case 12:
      return [
        {
          id: 'pm_boss12_0a',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'The day has come. In our last training I tried my best to remain solid in front of the girls, but I could tell my voice trembled a little. A mixture of nervousness in front of the big stage, but also an incredible sense of pride seeing their fired-up faces. I can tell this is the first time they have ever believed in their potential, and it’s my responsibility to make sure their hard work pays off.',
        },
        {
          id: 'pm_boss12_0b',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'A sharply-dressed, ominous figure appears through the tunnel. Eyes that glow like fire and make you feel like she can see your naked soul. It’s definitely her. Time to face the music.',
        },
        {
          id: 'pm_boss12_1',
          speakerName: 'Greta Fliek',
          avatarKey: 'avatar_boss_greta',
          expression: 'happy',
          location: 'Grand Masters Arena • Tunnel',
          text: `Good afternoon, Míster. Seeing ${teamName} climb all the way onto tonight’s floor has been genuinely lovely.`,
        },
        {
          id: 'pm_boss12_2',
          speakerName: 'Coach',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Thank you, Greta. Your squad didn’t look like they left anything to chance getting here either.',
        },
        {
          id: 'pm_boss12_3',
          speakerName: 'Greta Fliek',
          avatarKey: 'avatar_boss_greta',
          expression: 'serious',
          location: 'Grand Masters Arena • Tunnel',
          text: 'As they should, Míster. In Kronstadt my girls play with proper German precision, and they know I expect nothing less than that. Surely your girls will be able to match that quality, am I wrong?',
        },
        {
          id: 'pm_boss12_4',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'Without letting me answer, she walks past me, glaring deep into my eyes like she’s analyzing my whole strategy. If this is what her girls face every training I can understand why they are the best team in town... but I can’t say I don’t feel sorry for them.',
        },
        {
          id: 'pm_boss12_5',
          speakerName: 'Coach (Narrator)',
          location: 'Grand Masters Arena • Tunnel',
          text: 'A polite, welcoming smile that hides a genius, cold-blooded tactician, reflecting a deadly and suffocating attacking playstyle that leaves no room for mistakes in the midfield. I need to make sure the system accounts for this. My girls will not be let down.',
        },
        ...banterBeats,
      ];

    default:
      void fixture;
      return null;
  }
}

function getAmeliaMatchupBrief(
  fixture: WeeklyFixtureDefinition,
  language: GameLanguage = 'en'
): {
  ameliaLine: string;
  coachReply: string;
  coachRead: string;
} {
  const tactic: TacticalStyle = fixture.favoredTactic;
  if (language === 'ja') {
    if (fixture.week === 9) {
      return {
        ameliaLine: `${fixture.opponentName}とのリーグ最終テストです、ミスター。今日は専任監督がベンチにおらず、昇格ラインを守る統率の取れた生徒メンバーだけで来ています。`,
        coachReply: 'つまりシーズン通して仕込んできたカウンター表通りに動くってことだな。距離感を焦らずに保とう。',
        coachRead: '低いブロック、落ち着いたタッチ、自陣でラインを飛び出す選手もいない。序盤から前掛かりになりすぎると、背後の空いたレーンを一気に突かれる。',
      };
    }
    if (fixture.week === 10) {
      return {
        ameliaLine: `準々決勝の相手は${fixture.opponentName}です、ミスター。メンバー表に監督の名前がなく、すでにアップから全力ダッシュを繰り返していますよ。`,
        coachReply: '負けたら終わりの緊張感で、序盤から全部追いかけたくなるんだろう。こっちまで陸上競争に巻き込まれないようにするぞ。',
        coachRead: 'ハイテンポで、笛の前からハーフラインを先走りする選手が目立つ。冷静な角度取りと呼吸で、相手の脚が止まった隙を突ける。',
      };
    }
    if (tactic === 'Attacking') {
      return {
        ameliaLine: `次の相手は${fixture.opponentName}です、ミスター。名簿に正式な監督はいませんが、とにかく前に人数をかける賑やかなチームですね。`,
        coachReply: '開始直後からうちの最終ラインに突っ込んでくるつもりだな。相手のフィクソがどこまで高く出てくるか見ておこう。',
        coachRead: 'タッチライン沿いで落ち着きなく動き、落としの局面でも後ろに残る選手がほとんどいない。最初の波を綺麗に受け止めれば、背後に広いスペースが空く。',
      };
    }
    if (tactic === 'Counter') {
      return {
        ameliaLine: `${fixture.opponentName}の対戦メモです、ミスター。生徒主体のベンチで靴ひもをきっちり締め直し、アップの紅白戦でもほとんどハーフラインを越えていません。`,
        coachReply: 'こっちにボールを持たせて調子に乗らせる気だな。密集に無理なパスを差し込まないよう気をつけよう。',
        coachRead: '静かなベンチ、前へ出るよりこちらのボール保持者に目を凝らしている。自陣に引いて、こちらの不用意なミス一つを待ち構えるつもりだ。',
      };
    }
    return {
      ameliaLine: `${fixture.opponentName}の資料です、ミスター。今日は監督不在ですが、上級生たちが驚くほど整ったアップをこなしていますよ。`,
      coachReply: '今回は無茶苦茶な相手じゃないな。綺麗なオフザボールで地道にパスコースをこじ開けるしかない。',
      coachRead: '安定したリズム、丁寧な短いトライアングル、誰もタッチを急がない。これだけ堅実な相手は、こちらが揺さぶらない限り安いカウンターを許してくれない。',
    };
  }
  if (language === 'es') {
    if (fixture.week === 9) {
      return {
        ameliaLine: `Última prueba de liga contra ${fixture.opponentName}, Míster. Hoy no trajeron técnico fijo en el banco, solo un grupo ordenado cuidando el corte de clasificación.`,
        coachReply: 'Eso suele significar que juegan al pie de la letra la contra que ensayaron todo el torneo. Mantengamos la paciencia con las distancias.',
        coachRead: 'Bloque bajo, toques tranquilos y nadie sale de su línea en campo propio. Si nos apuramos buscando goles tempranos, nos van a correr derecho a los carriles vacíos atrás.',
      };
    }
    if (fixture.week === 10) {
      return {
        ameliaLine: `Cuartos de final contra ${fixture.opponentName}, Míster. Llegaron sin entrenador principal en planilla y ya están haciendo pasadas a toda máquina en la entrada en calor.`,
        coachReply: 'Los nervios de eliminación directa empujan a las chicas a correr detrás de todo al inicio. No dejemos que nos arrastren a una carrera sin orden.',
        coachRead: 'Ritmo alto y jugadoras ansiosas adelantándose más allá de mitad de cancha antes del pitazo. Ángulos inteligentes y cabeza fría van a abrir huecos cuando les pesen las piernas.',
      };
    }
    if (tactic === 'Attacking') {
      return {
        ameliaLine: `Ahora toca ${fixture.opponentName}, Míster. No figura ningún técnico formal en su tarjeta, solo un equipo ruidoso al que le encanta mandar gente arriba.`,
        coachReply: 'Suena a que van a intentar atropellar nuestra última línea desde el saque inicial. Miremos qué tan alto salta su Fixo.',
        coachRead: 'Pies inquietos junto a la línea lateral y casi nadie anclada atrás en las descargas. Si aguantamos bien la primera oleada, va a quedar mucha cancha libre a su espalda.',
      };
    }
    if (tactic === 'Counter') {
      return {
        ameliaLine: `Informe sobre ${fixture.opponentName}, Míster. Banco manejado por las propias chicas, zapatillas bien ajustadas y casi ni cruzaron la mitad en su picado previo.`,
        coachReply: 'Quieren que subamos con la pelota y nos confiemos. Buen recordatorio para no forzar pases de héroe ni ladrillazos al medio.',
        coachRead: 'Banco silencioso, ojos clavados en quien lleva la pelota en vez de salir a presionar. Se sienten cómodas cerradas atrás esperando un error nuestro.',
      };
    }
    return {
      ameliaLine: `Aquí tiene la ficha de ${fixture.opponentName}, Míster. Sin técnico hoy, aunque sus jugadoras mayores manejan una entrada en calor sorprendentemente prolija.`,
      coachReply: 'Nada de equipos caóticos esta vez, entonces. Vamos a tener que abrir los huecos con movimiento limpio.',
      coachRead: 'Ritmo medido, triángulos cortos prolijos y nadie apura un toque. Un grupo tan parejo no regala contras fáciles salvo que lo saquemos de su zona cómoda.',
    };
  }
  if (fixture.week === 9) {
    return {
      ameliaLine: `Last league test against ${fixture.opponentName}, Míster. No full-time manager on their bench today, just an organized student core guarding the league cutoff.`,
      coachReply: 'That usually means they play strictly off the counter-sheet they rehearsed all term. Keep our spacing patient.',
      coachRead: 'Deep cones, calm touches, nobody rushing out of line on their half. If we overcommit looking for early goals, they’ll spring straight into the empty lanes behind us.',
    };
  }
  if (fixture.week === 10) {
    return {
      ameliaLine: `Quarter-finals against ${fixture.opponentName}, Míster. Their squad showed up without a head coach on the roster, and they’re already sprinting warmups at full tilt.`,
      coachReply: 'Win-or-go-home jitters push kids into chasing everything early. Let’s make sure we don’t get dragged into a track meet.',
      coachRead: 'High tempo, eager runners cheating up past halfway before the whistle. Smart angles and steady breath should open gaps once their legs burn.',
    };
  }
  if (tactic === 'Attacking') {
    return {
      ameliaLine: `${fixture.opponentName} is up next, Míster. No formal manager listed on their card, just a loud student squad that loves throwing bodies forward.`,
      coachReply: 'Sounds like they’ll try rushing our backline right off the whistle. Let’s watch how high their last defender steps.',
      coachRead: 'Restless feet along their touchline and barely anyone staying anchored at the back during layups. If we absorb the first wave cleanly, plenty of turf should open behind them.',
    };
  }
  if (tactic === 'Counter') {
    return {
      ameliaLine: `Matchup notes on ${fixture.opponentName}, Míster. Student-run bench, tight shoes, and they barely crossed halfway during their practice half.`,
      coachReply: 'They want us to carry the ball up and get greedy. Good reminder not to force hero passes into crowds.',
      coachRead: 'Quiet bench, eyes glued to our ball-carrier rather than pushing forward. They’re happiest sitting deep and waiting for one sloppy turnover.',
    };
  }
  return {
    ameliaLine: `Here’s the sheet on ${fixture.opponentName}, Míster. No head coach today, though their upperclassmen run surprisingly tidy warmups.`,
    coachReply: 'No chaos merchants this time, then. We’ll have to earn our seams with clean movement.',
    coachRead: 'Measured rhythm, neat short triangles, nobody rushing a touch. A group that steady won’t hand over cheap breaks unless we knock them out of comfort.',
  };
}

export function getPreMatchEncounterScene(
  state: GameState,
  fixture: WeeklyFixtureDefinition,
  language: GameLanguage = 'en'
): StoryScene | null {
  if (state.campaignStatus !== 'in_progress') return null;

  const isEs = language === 'es';
  const isJa = language === 'ja';
  const week = fixture.week;
  const activeCaptain =
    state.team.players.find((p) => p.isCaptain) ?? state.team.players[0];
  const bossBeats = buildBossEncounterBeats(
    week,
    fixture,
    activeCaptain,
    state.team.name,
    language
  );
  const bossProfile = RIVAL_BOSS_PROFILES[week];

  if (bossBeats && bossProfile) {
    const isFinalBoss = week >= 12;
    return {
      id: `prematch_wk_${week}_${fixture.id}`,
      kind: 'skit',
      isMicroSkit: !isFinalBoss,
      mood: week >= 6 ? 'tense' : 'playful',
      trackId: bossProfile.trackId,
      chapterLabel: isJa
        ? `試合前トーク • 相手監督`
        : isEs
        ? `CHARLA PREVIA • DT RIVAL`
        : `PRE-MATCH TALK • RIVAL MANAGER`,
      title: `${bossProfile.name} (${fixture.opponentName})`,
      unlockHint: isJa
        ? `試合前準備 • ${fixture.opponentName}`
        : isEs
        ? `Preparación previa • ${fixture.opponentName}`
        : `Pre-Match Prep • ${fixture.opponentName}`,
      shouldTrigger: () => false,
      beats: bossBeats,
    };
  }

  const location = isJa
    ? fixture.week >= 9
      ? 'グランドマスターズ・アリーナ • 通路'
      : 'ノーススター体育館 • 監督室'
    : isEs
    ? fixture.week >= 9
      ? 'Arena Grand Masters • Pasillo'
      : 'Gimnasio Northstar • Oficina del Míster'
    : fixture.week >= 9
      ? 'Grand Masters Arena • Corridor'
      : 'Northstar Gym • Coach’s Office';
  const ameliaBrief = getAmeliaMatchupBrief(fixture, language);

  const beats: StoryBeat[] = [
    {
      id: `pm_amelia_${week}_1`,
      speakerName: 'Amelia',
      avatarKey: 'avatar_amelia_advisor',
      expression: 'neutral',
      location,
      text: ameliaBrief.ameliaLine,
    },
    {
      id: `pm_amelia_${week}_2`,
      speakerName: 'Coach',
      location,
      text: ameliaBrief.coachReply,
    },
    {
      id: `pm_amelia_${week}_3`,
      speakerName: 'Coach (Narrator)',
      location,
      text: ameliaBrief.coachRead,
    },
  ];

  return {
    id: `prematch_wk_${week}_${fixture.id}`,
    kind: 'skit',
    isMicroSkit: true,
    mood: 'rotation',
    chapterLabel: isJa
      ? `試合前ブリーフィング • 対戦分析`
      : isEs
      ? `INFORME PREVIO • RIVAL`
      : `PRE-MATCH BRIEFING • MATCHUP`,
    title: isJa
      ? `スカウティング: ${fixture.opponentName}`
      : isEs
      ? `Análisis: ${fixture.opponentName}`
      : `Scouting ${fixture.opponentName}`,
    unlockHint: isJa
      ? `試合前準備 • ${fixture.opponentName}`
      : isEs
      ? `Preparación previa • ${fixture.opponentName}`
      : `Pre-Match Prep • ${fixture.opponentName}`,
    shouldTrigger: () => false,
    beats,
  };
}

export function getPendingPreMatchEncounter(
  state: GameState,
  language: GameLanguage = 'en'
): StoryScene | null {
  if (
    !state.hasCompletedOpeningPrologue ||
    !state.hasSelectedRouteCaptain ||
    state.campaignStatus !== 'in_progress' ||
    !state.hasRunCampThisWeek ||
    state.hasPlayedMatchThisWeek ||
    state.halftimeState
  ) {
    return null;
  }
  const displayWeek = Math.min(state.week, state.seasonLength);
  const fixture = getScheduledFixtureForWeek(displayWeek, state.seasonFixtures);
  const encounter = getPreMatchEncounterScene(state, fixture, language);
  if (!encounter || state.seenStorySceneIds.includes(encounter.id)) {
    return null;
  }
  return encounter;
}
