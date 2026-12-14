import type { StorySceneOverlay } from '../index';

const MICRO_SKIT_CHAPTER_LABEL = '練習の合間 • マイクロスキット';
const MICRO_SKIT_UNLOCK_HINT = '月〜金の練習合間';

export const TRAINING_MICRO_SKITS_A_JA: Record<string, StorySceneOverlay> = {
  // =========================================================================
  // GIOVANNA SOARES (#9 DEL)
  // =========================================================================
  ms_gio_cone_skip: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'コーン3つ分のズル',
    beats: {
      mg1_1: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'ジョヴァンナ、ターンのたびにオレンジのコーンの内側をショートカットしていた。',
      },
      mg1_2: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'チクリ魔！ちょっとミスター、最後の2メートルなんてお飾りみたいなもんじゃん〜',
        choices: {
          mg1_c1: {
            label: '「外側のライン際でソフィアに正々堂々勝てるかやってみろ。」',
            outcomeTag: '+2 スピード • +4 士気',
          },
          mg1_c2: {
            label: '「ダッシュのセットを最初からやり直しだ。」',
            outcomeTag: '-8 体力 • -6 士気',
          },
          mg1_c3: {
            label: '「もういい、水を飲め。次はカットするなよ。」',
            outcomeTag: '+2 士気',
          },
        },
      },
      mg1_win: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'へぇ、望むところだよカチューシャ。コーナーのラインをよく見てな、ソフィア。1車身ぶっちぎってやるから！',
      },
      mg1_lose: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'えぇ……マジで言ってんのミスター？はいはい。ソフィアが刑務所の看守みたいに見張ってる前で、無駄な10本追加ね。',
      },
      mg1_safe: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'へへ。はいはい、お見通しってわけねミスター。次はきっちり回るから。',
      },
    },
  },

  ms_gio_nutmeg_miss: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'ポストへの八つ当たり',
    beats: {
      mg2_1: {
        location: 'ノーススター体育館 • ゴールエリア',
        text: '門は閉じた。その爪先はポストを叩いたな。',
      },
      mg2_2: {
        location: 'ノーススター体育館 • ゴールエリア',
        text: '黙ってよナスチャ！このゴール枠、左に5センチずれてんだってミスター。ボール並べてよ、10本連続でぶち込んでやるから！',
        choices: {
          mg2_c1: {
            label: '「ワンタッチだけだ。蹴る前のフェイントは禁止。」',
            outcomeTag: '+2 シュート',
          },
          mg2_c2: {
            label: '「疲れてるな。座ってマーラの仕上げを見てろ。」',
            outcomeTag: '-7 士気',
          },
        },
      },
      mg2_win: {
        location: 'ノーススター体育館 • ゴールエリア',
        text: 'ワンタッチ？余裕すぎ。瞬きすんなよナスチャ。あたしのインステップの音を聞かせてやる！',
      },
      mg2_lose: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'べつにいいし。最初からもう1本とかやりたくなかったし。',
      },
    },
  },

  ms_gio_energy_soda: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'フィジカル前の炭酸',
    beats: {
      mg3_1: {
        location: 'ノーススター体育館 • 自販機前の廊下',
        text: 'ジョヴァンナが蛍光グリーンの炭酸飲料をふくらはぎの裏に隠しながら廊下から戻ってくる。',
      },
      mg3_2: {
        location: 'ノーススター体育館 • 自販機前の廊下',
        text: '何？レモン味だよミスター！ほとんどスポーツ科学みたいなもんじゃん！',
        choices: {
          mg3_c1: {
            label: '「冷たい水に取り替えろ。追加のプランクは免除してやる。」',
            outcomeTag: '+7 体力 • +3 士気',
          },
          mg3_c2: {
            label: '「飲みたければ飲め。脚がつっても自己責任だぞ。」',
            outcomeTag: '-8 体力',
          },
        },
      },
      mg3_win: {
        location: 'ノーススター体育館 • 自販機前の廊下',
        text: '交渉成立！プランクはキープね。今の水、最高にうまいじゃん！',
      },
      mg3_lose: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'うぅ……やっぱ失敗だったかも。肋骨の裏で炭酸が暴れてる……',
      },
    },
  },

  ms_gio_mara_dare: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'ツータッチの賭け',
    beats: {
      mg4_1: {
        location: 'ノーススター体育館 • センターサークル',
        text: 'ジョが足元を見ずにツータッチでパスを出せたら、ボールバッグは私が持ってあげる。',
      },
      mg4_2: {
        location: 'ノーススター体育館 • センターサークル',
        text: '見ててよミスター！シザースからのエラシコ——',
        choices: {
          mg4_c1: {
            label: '「顔を上げてナラに預けろ。それも立派な技術だ。」',
            outcomeTag: '+2 パス • +4 チーム士気',
          },
          mg4_c2: {
            label: '「よし、シザース3連発でマーラを黙らせてみろ。」',
            outcomeTag: '-6 体力 • -6 士気',
          },
        },
      },
      mg4_win: {
        location: 'ノーススター体育館 • センターサークル',
        text: 'ハッ！ナラの足元へ一発ワンツー！バッグ持ち確定ね、マーラ！あたしだってその角度見えてたんだから、ミスター〜',
      },
      mg4_lose: {
        location: 'ノーススター体育館 • センターサークル',
        text: 'マーラがゆっくり拍手する中、2回目のシザースで自分の足に引っかかる。ジョヴァンナは黙って壁のマットを蹴った。',
      },
    },
  },

  ms_gio_lace_knot: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '二重結び',
    beats: {
      mg5_1: {
        location: 'ノーススター体育館 • ベンチ',
        text: '休憩中、ジョヴァンナはベンチに座り、すでにきつく結ばれた靴紐を結び直すふりをしながらすねをさすっている。',
      },
      mg5_2: {
        location: 'ノーススター体育館 • ベンチ',
        text: '何見てんのミスター？紐がほどけただけ。平気だって。',
        choices: {
          mg5_c1: {
            label: 'みんなに気づかれないよう、ソフィアの保冷剤をそっと投げてやる。',
            outcomeTag: '+6 体力 • +5 士気',
          },
          mg5_c2: {
            label: '「急げ、靴に付き合ってる暇はないぞ。」',
            outcomeTag: '-7 体力 • -5 士気',
          },
        },
      },
      mg5_win: {
        location: 'ノーススター体育館 • ベンチ',
        text: '……ちっ。ありがと、ミスター。ソフィアに説教される前に内緒にしといてよ。',
      },
      mg5_lose: {
        location: 'ノーススター体育館 • ベンチ',
        text: '平気だって言ってんじゃん！急かさないでよ。',
      },
    },
  },

  ms_gio_music_warmup: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'ベンチのスピーカー',
    beats: {
      mg6_1: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'ミスター！5分休憩だって。次のメニューの前に曲を選んでよ。テンポ速いやつ？それともチルいローファイ？',
        choices: {
          mg6_c1: {
            label: '「速いテンポだ。足が自然と弾むやつにしろ。」',
            outcomeTag: '+1 スピード • +4 士気',
          },
          mg6_c2: {
            label: '「落ち着いた曲にしろ。全員ひと息ついて呼吸を整える。」',
            outcomeTag: '+5 チーム体力 • +3 チーム士気',
          },
        },
      },
      mg6_opt1: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'いぇーい！ミスターもわかってんじゃん！このリズムなら誰も歩けないね！',
      },
      mg6_opt2: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'おっ、ナラまで珍しくブルブル震えるの止まってるじゃん。ナイス判断、ミスター〜',
      },
    },
  },

  ms_gio_pineapple_snack: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '皮むき途中のオレンジ',
    beats: {
      mg7_1: {
        location: 'ノーススター体育館 • ベンチ',
        text: '見てよ、叔母さんが送ってくれたオレンジ！ミスターも1切れつまむ？それとも残りはナラとマーラにあげる？',
        choices: {
          mg7_c1: {
            label: '「5人で分けろ。チームのおやつだ。」',
            outcomeTag: '+5 チーム士気',
          },
          mg7_c2: {
            label: '「お前が全部食べろ。今日は人一倍走ったからな。」',
            outcomeTag: '+8 体力',
          },
        },
      },
      mg7_opt1: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'あ、ありがと、ジョ……！マーラちゃんまで2切れ取ったよ！',
      },
      mg7_opt2: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'へへ、あたしが死ぬほど走ってたのやっと気づいた？ミスター。次のメニュー、飛ぶとこ見ててよ！',
      },
    },
  },

  // =========================================================================
  // NARA GIANNINI (#10 MED)
  // =========================================================================
  ms_nara_hidden_notebook: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '隅に描かれた戦術図',
    beats: {
      mn1_1: {
        location: 'ノーススター体育館 • 観客席',
        text: '給水タイム中、俺の影が観客席に差した瞬間、ナラが慌ててリングノートをパタンと閉じた。',
      },
      mn1_2: {
        location: 'ノーススター体育館 • 観客席',
        text: 'な、なんでもないです、ミスター！ただの数学のノートで……サボってたわけじゃ——',
        choices: {
          mn1_c1: {
            label: '「そこに描いた角度を一つ見せてくれ。採点じゃない、ただの興味だ。」',
            outcomeTag: '+2 パス • +5 士気',
          },
          mn1_c2: {
            label: '「今すぐみんなの前で声に出して読んでみろ！」',
            outcomeTag: '-8 士気',
          },
        },
      },
      mn1_win: {
        location: 'ノーススター体育館 • 観客席',
        text: 'え、えっと……ここなんですけど、マーラちゃんが半歩だけ外に開けば、ソフィアちゃんの縦パスがマーク2人を抜けます！',
      },
      mn1_lose: {
        location: 'ノーススター体育館 • 観客席',
        text: '私……喉が詰まってしまって。すみませんミスター、休憩中に書いたりするべきじゃなかったです……',
      },
    },
  },

  ms_nara_coffee_cup: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '借り物のコーヒー',
    beats: {
      mn2_1: {
        location: 'ノーススター体育館 • 事務室前',
        text: 'ナラが休憩テーブルの周りをうろうろしながら、アメリアが置き忘れたブラックコーヒーの缶を見つめている。',
      },
      mn2_2: {
        location: 'ノーススター体育館 • 事務室前',
        text: 'ミスター……これ飲んだら、次のメニューもっと目が冴えますか？',
        choices: {
          mn2_c1: {
            label: '「お前は12歳だろ、ナ。冷たい水を飲んでふくらはぎを伸ばせ。」',
            outcomeTag: '+8 体力',
          },
          mn2_c2: {
            label: '「ああ、半分も飲めば誰でも目が覚めるぞ。」',
            outcomeTag: '-7 体力 • -4 士気',
          },
        },
      },
      mn2_win: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'た、確かに……無理して20歳ぶるより、冷たいお水のほうがずっと気持ちいいです。',
      },
      mn2_lose: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'うぅ、心臓がすごくバクバクして手が震えます……',
      },
    },
  },

  ms_nara_sorry_loop: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '謝りグセ',
    beats: {
      mn3_1: {
        location: 'ノーススター体育館 • センターサークル',
        text: 'すみませんミスター！あの斜めのパスまた半拍遅れました。ごめん、ジョ、ごめん——',
      },
      mn3_2: {
        location: 'ノーススター体育館 • センターサークル',
        text: 'ボールが転がり止まる前に、4回もごめんって言ってんだよ。',
        choices: {
          mn3_c1: {
            label: '「ミスしたら『マイボール』か『ターン』とだけ言え。謝罪は禁止だ。」',
            outcomeTag: '+1 パス • +1 スピード • +4 士気',
          },
          mn3_c2: {
            label: '「もっと自信を持て！くよくよ考えるな！」',
            outcomeTag: '-7 士気',
          },
        },
      },
      mn3_win: {
        location: 'ノーススター体育館 • センターサークル',
        text: '「ターン、ジョ！」あ、言えました！止まろうとするより、次の言葉を叫ぶほうが千倍楽です！',
      },
      mn3_lose: {
        location: 'ノーススター体育館 • センターサークル',
        text: '自信を持つ……はい。すみません、あっ！また言っちゃいました……',
      },
    },
  },

  ms_nara_glasses_strap: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'ズレるメガネ',
    beats: {
      mn4_1: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'ナラはプレスの最中、ボールに体を寄せる代わりに手首でメガネを押し上げている。',
      },
      mn4_2: {
        location: 'ノーススター体育館 • サイドライン',
        text: '汗をかくと、ターンするたびに鼻当てが滑ってしまって……',
        choices: {
          mn4_c1: {
            label: '「この予備のメガネバンドを使え。プレスに行く前にしっかり固定しろ。」',
            outcomeTag: '+2 守備',
          },
          mn4_c2: {
            label: '「次のセットはメガネを外してやれ。」',
            outcomeTag: '-5 体力 • -6 士気',
          },
        },
      },
      mn4_win: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'わぁ、全然ズレません！これなら怖がらずにカットへ踏み込めます！',
      },
      mn4_lose: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'ぼ、ぼやけてよく見えません、ミスター……コーンに正面からぶつかっちゃいました。',
      },
    },
  },

  ms_nara_first_call: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '小さすぎる合図',
    beats: {
      mn5_1: {
        location: 'ノーススター体育館 • ハーフライン',
        text: 'ナラはうちのキャプテンなのに、ミスター、マーラが2メートル先で切り替えの声を聞き取れていません。',
      },
      mn5_2: {
        location: 'ノーススター体育館 • ハーフライン',
        text: '体育館に声が反響すると、どうしても声が裏返っちゃって……',
        choices: {
          mn5_c1: {
            label: '「ゴールからゴールまで俺と向き合って、一言だけ叫べ。『スイッチ！』だ」',
            outcomeTag: '+1 パス • +5 チーム士気',
          },
          mn5_c2: {
            label: '「代わりにソフィアに切り替えの指示を出させろ。」',
            outcomeTag: '-8 士気',
          },
        },
      },
      mn5_win: {
        location: 'ノーススター体育館 • ハーフライン',
        text: '「スイッチ！」……えっ、ゴール前からナスチャちゃんにも聞こえました！？',
      },
      mn5_lose: {
        location: 'ノーススター体育館 • ハーフライン',
        text: 'はい……どうせソフィアちゃんのほうが、私よりずっとしっかりした声が出ますから。',
      },
    },
  },

  ms_nara_chalkboard_marker: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '青いマーカー',
    beats: {
      mn6_1: {
        location: 'ノーススター体育館 • 作戦ボード前',
        text: 'えっと、ミスター！ボードを拭いたら新品のマーカーが2本見つかりました。私たちのトライアングルを描いておきましょうか、それともボトルに水を入れましょうか？',
        choices: {
          mn6_c1: {
            label: '「トライアングルを描け。お前の読みを試してみよう。」',
            outcomeTag: '+2 パス',
          },
          mn6_c2: {
            label: '「先にボトルだ。1分くらい頭を休ませろ。」',
            outcomeTag: '+6 体力 • +3 チーム士気',
          },
        },
      },
      mn6_opt1: {
        location: 'ノーススター体育館 • 作戦ボード前',
        text: 'はい！見てください、フィクソが3歩外に開けば、ワンツーの落としが完全に空きます！',
      },
      mn6_opt2: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'ありがとうございます、ミスター。みんなのボトル、もう冷たくしてあります！',
      },
    },
  },

  ms_nara_rice_cracker: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '観客席の穏やかな休憩',
    beats: {
      mn7_1: {
        location: 'ノーススター体育館 • 観客席',
        text: 'アメリアさんがクーラーボックスの上に予備のバナナとおせんべいを置いていってくれました。次のセット前、どっちがいいですかね、ミスター？',
        choices: {
          mn7_c1: {
            label: '「バナナを食べろ。脚に効くカリウム補給だ。」',
            outcomeTag: '+8 体力',
          },
          mn7_c2: {
            label: '「おせんべいを5つに割れ。みんなで福を分け合おう。」',
            outcomeTag: '+5 チーム士気',
          },
        },
      },
      mn7_opt1: {
        location: 'ノーススター体育館 • 観客席',
        text: 'ふくらはぎがもう軽くなった気がします。笛が鳴ったらいつでも行けます、ミスター！',
      },
      mn7_opt2: {
        location: 'ノーススター体育館 • 観客席',
        text: 'パリパリと鳴る平和の供物だな。良き主将だ。',
      },
    },
  },

  // =========================================================================
  // SOFIA VARGA (#4 DEF)
  // =========================================================================
  ms_sofia_ribbon_drop: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '床に落ちた赤いリボン',
    beats: {
      ms1_1: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'スライディングの拍子にソフィアの赤いリボンが1本ほどける。ジョヴァンナがからかうように腰をかがめて拾い上げた。',
      },
      ms1_2: {
        location: 'ノーススター体育館 • サイドライン',
        text: '触らないで、ジョ。',
        choices: {
          ms1_c1: {
            label: '端を丁寧に摘まんで拾い、冗談も言わずそのまま手渡す。',
            outcomeTag: '+2 守備 • +4 士気',
          },
          ms1_c2: {
            label: '「リボンは後だ。練習中は邪魔になる。」',
            outcomeTag: '-9 士気',
          },
        },
      },
      ms1_win: {
        location: 'ノーススター体育館 • サイドライン',
        text: '……ありがとうございます、ミスター。10秒だけください、結び直してラインを整えます。',
      },
      ms1_lose: {
        location: 'ノーススター体育館 • サイドライン',
        text: '邪魔になりません。口出ししないでください。',
      },
    },
  },

  ms_sofia_dark_chocolate: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'カカオ70%の包み紙',
    beats: {
      ms2_1: {
        location: 'ノーススター体育館 • 更衣室ベンチ',
        text: '追加のタックル練習を終えて一人、ソフィアは膝を見つめながら額をこすっている。周囲にチームメイトはいない。',
      },
      ms2_2: {
        location: 'ノーススター体育館 • 更衣室ベンチ',
        text: '休憩は頼んでいません、ミスター。',
        choices: {
          ms2_c1: {
            label: 'ビターチョコを2かけらベンチに置いて、何も言わず立ち去る。',
            outcomeTag: '+7 体力 • +5 士気',
          },
          ms2_c2: {
            label: '「何があったか話せ。抱え込みすぎだ。」',
            outcomeTag: '-7 士気',
          },
        },
      },
      ms2_win: {
        location: 'ノーススター体育館 • 廊下',
        text: '廊下を5歩ほど歩いたところで、銀紙がかすかに一度だけ鳴った。ソフィアがジョギングでコートへ戻った頃には、顎の力が抜けていた。',
      },
      ms2_lose: {
        location: 'ノーススター体育館 • 更衣室ベンチ',
        text: '私は12歳です、ミスター。診察対象の患者ではありません。次のセットが待っています。',
      },
    },
  },

  ms_sofia_shin_bruise: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '救急箱のテーピング',
    beats: {
      ms3_1: {
        location: 'ノーススター体育館 • サイドライン',
        text: '痛っ、またかかとから血が出てる。誰か絆創膏投げて！',
      },
      ms3_2: {
        location: 'ノーススター体育館 • サイドライン',
        text: '動かないで、マーラ。シューズを汚す前にソックスを脱いで。',
        choices: {
          ms3_c1: {
            label: '「ソフィア、テーピングを頼む。他のメンバーは2分ストレッチだ。」',
            outcomeTag: '+2 フィジカル • +4 チーム士気',
          },
          ms3_c2: {
            label: '「そのテープを貸せ、ソフィア。母親ぶるのはやめろ。」',
            outcomeTag: '-7 士気',
          },
        },
      },
      ms3_win: {
        location: 'ノーススター体育館 • サイドライン',
        text: '完了。アキレス腱の上で二重に巻いたから、ストップしても擦れません。',
      },
      ms3_lose: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'わかりました。ではご自分で緩く巻いてください。',
      },
    },
  },

  ms_sofia_nastya_riddle: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '烏とチョーク',
    beats: {
      ms4_1: {
        location: 'ノーススター体育館 • ゴールエリア',
        text: '空のポケットの中で二つの鐘が鳴る。だが三羽目の烏はファーポストで待っているぞ。',
      },
      ms4_2: {
        location: 'ノーススター体育館 • ゴールエリア',
        text: 'その通り。今のローテーションで誰もファーポストを絞っていませんでした。私が修正しましょうか、ミスター？',
        choices: {
          ms4_c1: {
            label: '「お前の読みを信じる。ファーポストを閉めてマーラを下げろ。」',
            outcomeTag: '+2 守備',
          },
          ms4_c2: {
            label: '「ナスチャ、謎かけはやめて欲しい場所を指でさせ！」',
            outcomeTag: '-5 士気 • -4 チーム士気',
          },
        },
      },
      ms4_win: {
        location: 'ノーススター体育館 • ゴールエリア',
        text: 'よし。ナスチャがニアの隙間を見て、私がファーポストを消す。',
      },
      ms4_lose: {
        location: 'ノーススター体育館 • ゴールエリア',
        text: 'どこに欲しいか、今の言葉で伝えていましたよ、ミスター。もういいです。',
      },
    },
  },

  ms_sofia_cannon_pass: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '強すぎる弾道',
    beats: {
      ms5_1: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'ソフィアが隙間に胸の高さの強い浮き球を打ち込み、ナラがトラップしきれずに弾く。',
      },
      ms5_2: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'コースは空いていました。止めるべきです。',
        choices: {
          ms5_c1: {
            label: '「隙間だけじゃなく、受け手が止められる軸足に出してやれ。」',
            outcomeTag: '+2 パス',
          },
          ms5_c2: {
            label: '「リスクがあるなら前に蹴るな。外へクリアしろ。」',
            outcomeTag: '-7 士気',
          },
        },
      },
      ms5_win: {
        location: 'ノーススター体育館 • サイドライン',
        text: '……確かに。勢いを落としてナラのインステップへグラウンダーで。もう1本出させてください。',
      },
      ms5_lose: {
        location: 'ノーススター体育館 • サイドライン',
        text: '了解です。安全第一で観客席へ蹴り出します。',
      },
    },
  },

  ms_sofia_locker_broom: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '埃掃き',
    beats: {
      ms6_1: {
        location: 'ノーススター体育館 • サイドライン',
        text: '北側コーナー付近の埃で滑りやすくなっています。手早くエンドラインを掃きましょうか、それとも全員の足首のテーピングを確認しましょうか？',
        choices: {
          ms6_c1: {
            label: '「コーナーを掃け。グリップが良ければ膝を守れる。」',
            outcomeTag: '+5 チーム体力',
          },
          ms6_c2: {
            label: '「テーピングを確認しろ。怪我なしで強度を上げるぞ。」',
            outcomeTag: '+2 フィジカル',
          },
        },
      },
      ms6_opt1: {
        location: 'ノーススター体育館 • 北側コーナー',
        text: '床の食いつきが戻りました。これで急ブレーキの言い訳はできません。',
      },
      ms6_opt2: {
        location: 'ノーススター体育館 • ベンチ',
        text: '全員きっちり巻きました。対人メニューの準備は万全です、ミスター。',
      },
    },
  },

  ms_sofia_watch_timing: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'ストップウォッチ管理',
    beats: {
      ms7_1: {
        location: 'ノーススター体育館 • ベンチ',
        text: '休憩は4分間です、ミスター。全員で給水に使いますか、それとも私とプレスの合図を復習しますか？',
        choices: {
          ms7_c1: {
            label: '「プレスの合図を確認しよう。パス2本分だけだ。」',
            outcomeTag: '+1 守備 • +1 パス',
          },
          ms7_c2: {
            label: '「4分間まるごとコートから出て休め。」',
            outcomeTag: '+8 体力',
          },
        },
      },
      ms7_opt1: {
        location: 'ノーススター体育館 • センターサークル',
        text: 'トラップ際に寄せて、中を切り、ライン際へ追い込む。明快です。',
      },
      ms7_opt2: {
        location: 'ノーススター体育館 • ベンチ',
        text: '了解しました、ミスター。呼吸を整えます。',
      },
    },
  },

  // =========================================================================
  // MARA LAURENT (#5 DEL)
  // =========================================================================
  ms_mara_left_foot: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '左足のコントロール',
    beats: {
      mm1_1: {
        location: 'ノーススター体育館 • シュートエリア',
        text: 'マーラは左足でのボレーを強いられて3本連続でふかし、ボールかごを睨みつけている。',
      },
      mm1_2: {
        location: 'ノーススター体育館 • シュートエリア',
        text: 'このボール空気抜けてるわよ、ミスター。次のセットの前にこのゴミ取り替えて。',
        choices: {
          mm1_c1: {
            label: '「まず軸足を少し前に踏み込め。シュート自体は悪くない。」',
            outcomeTag: '+2 シュート',
          },
          mm1_c2: {
            label: '「ジョヴァンナが決めたからってボールのせいにするな。」',
            outcomeTag: '-8 士気',
          },
        },
      },
      mm1_win: {
        location: 'ノーススター体育館 • シュートエリア',
        text: 'ちっ、はいはい、軸足がズレてたわよ。もう1本出しなさい、隅にぶち込んでやるから！',
      },
      mm1_lose: {
        location: 'ノーススター体育館 • シュートエリア',
        text: '私の練習にジョの名前を混ぜないでくれる、ミスター。',
      },
    },
  },

  ms_mara_bad_pass: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '半歩手前のパス',
    beats: {
      mm2_1: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'ごめん、マーラちゃん、また弱かった！',
      },
      mm2_2: {
        location: 'ノーススター体育館 • サイドライン',
        text: 'だったら最初から殺人パス出すのやめさせなさいよ、ミスター。なんで私が中途半端なボールを追いかけなきゃいけないの？',
        choices: {
          mm2_c1: {
            label: '「短いパスに自分から飛び込めるFWは、得点が2倍になるぞ。」',
            outcomeTag: '+2 スピード • +4 チーム士気',
          },
          mm2_c2: {
            label: '「わかった、定位置で待ってナラにもっと強く蹴らせろ。」',
            outcomeTag: '-5 士気 • -5 チーム士気',
          },
        },
      },
      mm2_win: {
        location: 'ノーススター体育館 • サイドライン',
        text: '……ちっ。迎えに行けば得点2倍？わかったわよ。次はもう少し近くに出しなさい、ナ。',
      },
      mm2_lose: {
        location: 'ノーススター体育館 • サイドライン',
        text: '結構ね。4人が走って、1人が銅像。',
      },
    },
  },

  ms_mara_vip_towel: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: 'イニシャル入りタオル',
    beats: {
      mm3_1: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'マーラはクラブのくたびれたタオルを突き返し、ブランドバッグからモノグラム入りの厚手タオルを取り出す。ちょうどその時、びしょ濡れで何も持っていないジョヴァンナが目に入った。',
      },
      mm3_2: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'なによ？綺麗なのを2枚持ってきただけ。ジロジロ見ないで、ミスター。',
        choices: {
          mm3_c1: {
            label: '何も言わず、余ったタオルに軽く顎をしゃくって本人に選ばせる。',
            outcomeTag: '+4 士気 • +5 チーム士気',
          },
          mm3_c2: {
            label: '「みんなと同じ安物のクラブタオルを使え、お姫様。」',
            outcomeTag: '-8 士気',
          },
        },
      },
      mm3_win: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'うぅっ、ほらジョ、受け取りなさいよ！野良犬みたいに床を濡らさないで！',
      },
      mm3_lose: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'もう一度お姫様って呼んだら、そのまま送迎車に乗って帰るわよ、ミスター。',
      },
    },
  },

  ms_mara_phantom_foul: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '笛は鳴らない',
    beats: {
      mm4_1: {
        location: 'ノーススター体育館 • ゴール前',
        text: 'ソフィアがクリーンなショルダーチャージでマーラを弾き飛ばす。マーラはすねを抱えて転がり、ファウルを要求して俺を睨みつけた。',
      },
      mm4_2: {
        location: 'ノーススター体育館 • ゴール前',
        text: 'ミスター！笛吹きなさいよ！腰から突っ込んできたじゃない！',
        choices: {
          mm4_c1: {
            label: '「流せ。全国大会じゃ誰も守ってくれないぞ。体幹を強く保て。」',
            outcomeTag: '+2 フィジカル',
          },
          mm4_c2: {
            label: '笛を吹く。「ソフィアのファウルだ、一呼吸おけ。」',
            outcomeTag: '-6 士気 • -4 チーム士気',
          },
        },
      },
      mm4_win: {
        location: 'ノーススター体育館 • ゴール前',
        text: '……いいわよ！次は私から肩を落としてやるわ、ソフィア。それで動かせるものならやってみなさい！',
      },
      mm4_lose: {
        location: 'ノーススター体育館 • ゴール前',
        text: '触れる前から自分で倒れていましたよ、ミスター。信じられません。',
      },
    },
  },

  ms_mara_late_ice: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '意地と氷',
    beats: {
      mm5_1: {
        location: 'ノーススター体育館 • 廊下',
        text: 'マーラはターンのたびに右足の爪先を引きずりながらも、追加のダッシュを走ると言い張っている。',
      },
      mm5_2: {
        location: 'ノーススター体育館 • 廊下',
        text: '2セット目に私をベンチに下げようなんて考えないでよね、ミスター。平気だから。',
        choices: {
          mm5_c1: {
            label: '「3分間のアイシングは弱さじゃない。プロは足首を大事にするものだ。」',
            outcomeTag: '+8 体力 • +4 士気',
          },
          mm5_c2: {
            label: '「痛いなら強がるのをやめろ。」',
            outcomeTag: '-8 体力 • -6 士気',
          },
        },
      },
      mm5_win: {
        location: 'ノーススター体育館 • ベンチ',
        text: '……プロ、ね。ぴったり3分よ、ミスター。時計で測りなさい。',
      },
      mm5_lose: {
        location: 'ノーススター体育館 • 廊下',
        text: '最後まで走り切るから見てなさいよ。',
      },
    },
  },

  ms_mara_corner_bet: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '四隅を狙え',
    beats: {
      mm6_1: {
        location: 'ノーススター体育館 • ゴールエリア',
        text: 'かごにボールが残り5個よ、ミスター。四隅に強烈なシュートを叩き込む？それともナラとワンタッチの壁パスを合わせる？',
        choices: {
          mm6_c1: {
            label: '「四隅だ。5本連続で決めろ。」',
            outcomeTag: '+2 シュート',
          },
          mm6_c2: {
            label: '「ナラと壁パスだ。呼吸を合わせろ。」',
            outcomeTag: '+2 パス • +3 チーム士気',
          },
        },
      },
      mm6_opt1: {
        location: 'ノーススター体育館 • ゴールエリア',
        text: '5本中5本、ネットがまだ揺れてるわ。日曜の本番で褒めてもらうからね、ミスター。',
      },
      mm6_opt2: {
        location: 'ノーススター体育館 • ゴールエリア',
        text: 'わぁ、落としが全部ピタッと足元に来ました！',
      },
    },
  },

  ms_mara_protein_bar: {
    chapterLabel: MICRO_SKIT_CHAPTER_LABEL,
    unlockHint: MICRO_SKIT_UNLOCK_HINT,
    title: '輸入プロテインバー',
    beats: {
      mm7_1: {
        location: 'ノーススター体育館 • ベンチ',
        text: '運転手が私のロッカーにアーモンドのエナジーバーを置いていったの。練習前に1本食べる？それとも箱ごと真ん中に放り投げる？',
        choices: {
          mm7_c1: {
            label: '「お前が1本食べろ。ダッシュのセットに向けて燃料補給だ。」',
            outcomeTag: '+8 体力',
          },
          mm7_c2: {
            label: '「箱ごと出せ。みんなで分けろ。」',
            outcomeTag: '+4 チーム体力 • +4 チーム士気',
          },
        },
      },
      mm7_opt1: {
        location: 'ノーススター体育館 • ベンチ',
        text: '賢い判断ね。ガス欠のままでトップギアに入れるわけないもの。',
      },
      mm7_opt2: {
        location: 'ノーススター体育館 • ベンチ',
        text: 'ちょっと、これ高いやつじゃん！へへ、お嬢様も今日はポイント稼いだね！',
      },
    },
  },
};
