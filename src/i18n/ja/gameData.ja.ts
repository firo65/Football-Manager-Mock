import type {
  CourtConditionDefinition,
  CourtConditionId,
  FacilityDefinition,
  FacilityId,
  MatchPrepDefinition,
  MatchPrepId,
  PlayerTrait,
  PlayerTraitId,
  SquadCampDefinition,
  SquadCampId,
  TacticalStyle,
} from '../../types';

export function localizeTacticJa(tactic: TacticalStyle | string): string {
  switch (tactic) {
    case 'Attacking':
      return '攻撃的';
    case 'Balanced':
      return 'バランス';
    case 'Counter':
      return 'カウンター';
    default:
      return tactic;
  }
}

export function localizePositionShortJa(pos: string): string {
  switch (pos) {
    case 'GK':
      return 'GK';
    case 'DEF':
      return 'DF';
    case 'MID':
      return 'MF';
    case 'FWD':
      return 'FW';
    default:
      return pos;
  }
}

export function localizeMoodLabelJa(label: string): string {
  const upper = label.toUpperCase();
  const map: Record<string, string> = {
    PEAK: '絶好調',
    FRESH: '好調',
    STEADY: '安定',
    TIRED: '疲労',
    EXHAUSTED: '限界',
    SLUMP: '不調',
    INJURED: '負傷',
    HYPED: '燃えている',
    HAPPY: '上機嫌',
    NEUTRAL: '普通',
    STRESSED: '緊張',
  };
  return map[upper] ?? label;
}

export const FACILITY_JA: Record<
  FacilityId,
  { name: string; perkSummary: string; description: string }
> = {
  training_pitch_1: {
    name: '体育館メインコート',
    perkSummary: '初期インドアコート',
    description:
      'ラインが擦れた町の体育館の床。シュート、ダッシュ、守備練習の基本の場。',
  },
  tactical_analysis_suite: {
    name: 'AV・戦術ボード室',
    perkSummary: '+15% パス・視野 • +4% 連携',
    description:
      'テレビ台、カメラ、マグネット式フットサルボードでパス回しとプレスを磨く。',
  },
  strength_gym: {
    name: 'フィジカル・アジリティ室',
    perkSummary: '+15% フィジカル・守備 • 試合疲労 -15%',
    description:
      'ラダー、メディシンボール、バンド、ハードルでU-12の機敏さと当たりを鍛える。',
  },
  medical_rehab_center: {
    name: '医務室・アイスバス',
    perkSummary: '不調リスク -25% • 休養体力 +8 • 疲労軽減 -3',
    description:
      '施術ベッド、テーピング、マット、冷却槽でケガとスランプを防ぐ。',
  },
  youth_academy: {
    name: '広報ブース・チラシ配り',
    perkSummary: 'ファン +25% • 観客収入 +15%',
    description:
      'ポスターや地域のチラシ、週末体験会でスタンドを満員に近づける。',
  },
  training_pitch_2: {
    name: '屋上ナイター・ケージ',
    perkSummary: '+10% 紅白戦・攻撃',
    description:
      '5人制のボックスが描かれた金網ケージと照明設備で白熱の紅白戦ができる。',
  },
  sports_science_lab: {
    name: '新設フィジカル＆技術棟',
    perkSummary: '練習効果 +10% • 全ゾーン +6%',
    description:
      '反応コーン、給水設備、計測レーンを備えたリニューアル練習棟。',
  },
  championship_war_room: {
    name: '全国大会・分析作戦室',
    perkSummary: '試合時の攻撃・守備 +7%',
    description:
      'スカウティング資料、戦術ボード、映像が揃う終盤戦専用の作戦室。',
  },
};

export function localizeFacilityJa(
  fac: FacilityDefinition
): { name: string; perkSummary: string; description: string } {
  return (
    FACILITY_JA[fac.id] ?? {
      name: fac.name,
      perkSummary: fac.perkSummary,
      description: fac.description,
    }
  );
}

export const CAMP_JA: Record<
  SquadCampId,
  { title: string; subtitle: string; description: string; targetSummary: string }
> = {
  camp_attack: {
    title: '攻撃＆決定力',
    subtitle: '🚀 FW 1.4x • 👍 MF 1.1x • 🔹 DF/GK 0.6x',
    description:
      'ハイテンポの1対1フィニッシュとスピードメニュー。FWのシュート・スピードを伸ばし、守備陣は軽めの切り替え。',
    targetSummary: 'FW/MF シュート・スピード (+2 主将の自信)',
  },
  camp_defense: {
    title: '守備ブロック＆プレス',
    subtitle: '🚀 DF/GK 1.4x • 👍 MF 1.05x • 🔹 FW 0.6x',
    description:
      '2枚DFのコンパクトなゾーン罠、対人カバー、ゴール前の統率を集中強化。',
    targetSummary: 'DF/GK 守備・フィジカル (+2 主将の情熱)',
  },
  camp_possession_gk: {
    title: 'ゲームメイク＆GK',
    subtitle: '🚀 MF/GK 1.4x • 👍 FW/DF 0.95x',
    description:
      'ワンタッチのパス回しで前線へ配球する技術を伸ばしつつ、GKの至近距離セーブも鍛える。',
    targetSummary: '展開技術（パス/連動）・GK反応 (+2 主将のカリスマ)',
  },
  camp_scrimmage: {
    title: '実戦5v5紅白戦',
    subtitle: '⚖️ 全員 1.1x + コンディション・主将オーラ',
    description:
      '本番さながらの紅白戦。各ポジションの専門能力に加え、調子とリーダーシップが伸びる。',
    targetSummary: '全ポジション + 調子 +2・主将オーラ +2',
  },
  camp_recovery: {
    title: 'リカバリー休養',
    subtitle: '体力 +21 • フレッシュな脚 • リスク 0%',
    description:
      'アイシング、マッサージ、軽い映像確認。脚を回復させ、日曜に「フレッシュ効果」を発動する。',
    targetSummary: '体力 +21、ストレス -16、調子 +5・フレッシュ効果',
  },
};

export function localizeCampJa(
  camp: SquadCampDefinition
): { title: string; subtitle: string; description: string; targetSummary: string } {
  return (
    CAMP_JA[camp.id] ?? {
      title: camp.title,
      subtitle: camp.subtitle,
      description: camp.description,
      targetSummary: camp.targetSummary,
    }
  );
}

export const MATCH_PREP_JA: Record<
  Exclude<MatchPrepId, 'none'>,
  { title: string; summary: string }
> = {
  video_brief: {
    title: '相手映像スカウト',
    summary: '全ゾーン +8% • 相手監督スキル無効化',
  },
  cryo_gel: {
    title: 'アイスバス＆ケア',
    summary: '初期体力 +10 • 疲労 -65% • 消耗防止',
  },
  media_hype: {
    title: '広報・応援盛り上げ',
    summary: '観客収入 +35% • ファン +150% • 士気 +3',
  },
};

export function localizeMatchPrepJa(
  prep: MatchPrepDefinition
): { title: string; summary: string } {
  return (
    MATCH_PREP_JA[prep.id] ?? { title: prep.title, summary: prep.summary }
  );
}

export const TRAIT_JA: Record<PlayerTraitId, { name: string; summary: string }> = {
  clinical_finisher: {
    name: '冷徹なフィニッシャー',
    summary: '敵陣ボックス内の攻撃 +6% (シュート 42+)',
  },
  deep_playmaker: {
    name: 'テンポの司令塔',
    summary: '中盤の支配力 +6% (パス 42+)',
  },
  brick_wall: {
    name: '鉄壁の防波堤',
    summary: '守備ライン +6% (守備 42+)',
  },
  turbo_engine: {
    name: '無尽蔵エンジン',
    summary: 'スピード +5%・疲労軽減 -15% (スピード 42+, フィジカル 38+)',
  },
  sweeper_keeper: {
    name: 'スイーパーGK',
    summary: 'セーブ＆PK +8% (反応 42+, ポジ 40+)',
  },
  clutch_leader: {
    name: '勝負強い主将',
    summary: '全ゾーン +4%・PK +12% (主将オーラ 105+)',
  },
};

export function localizeTraitJa(
  trait: PlayerTrait
): { name: string; summary: string } {
  return TRAIT_JA[trait.id] ?? { name: trait.name, summary: trait.summary };
}

export const COURT_CONDITION_JA: Record<
  CourtConditionId,
  { name: string; effectSummary: string; description: string }
> = {
  standard_hardwood: {
    name: '標準ハードウッド',
    effectSummary: 'バランスの良いコート',
    description:
      'グリップもバウンドも均一な、癖のないクリーンなインドアコート。',
  },
  slick_hardwood: {
    name: 'ワックス掛けたての床',
    effectSummary: 'パスと走りが速いが消耗増',
    description:
      'よく滑る新しいワックスでパス回しとカウンターが加速する一方、脚への負担も増える。',
  },
  tight_cage: {
    name: '狭いケージコート',
    effectSummary: 'サイドが狭く中央パスが活きる',
    description:
      'タッチラインが狭めで、サイド突破よりコンパクトな守備と中央連携が有利になる。',
  },
  high_humidity: {
    name: '蒸し暑い体育館',
    effectSummary: '体力を奪う空気・終盤はスタミナ勝負',
    description:
      'こもった湿気で消耗が激しい。フレッシュな脚を残したチームが終盤を制する。',
  },
  tv_spotlight: {
    name: '中継・満員ナイト',
    effectSummary: '攻撃的な展開と観客収入がアップ',
    description:
      'カメラと満員のスタンドが積極的な仕掛けを後押しし、入場収入も増える。',
  },
  echoing_acoustics: {
    name: '響くレンガ体育館',
    effectSummary: 'GKとフィクソのコーチング強化',
    description:
      '声がよく通る体育館。ゴレイラとフィクソの指示がコート全体に届く。',
  },
};

export function localizeCourtConditionJa(
  cond: CourtConditionDefinition
): { name: string; effectSummary: string; description: string } {
  return (
    COURT_CONDITION_JA[cond.id] ?? {
      name: cond.name,
      effectSummary: cond.effectSummary,
      description: cond.description,
    }
  );
}

export function localizePenaltyShootoutSummaryJa(summary: string): string {
  if (!summary) return summary;

  let m = summary.match(
    /^Penalties won (\d+)-(\d+)! (.+?) pulled off a decisive stop and (.+?) buried the winner\.$/
  );
  if (m) {
    const keeper = m[3] === 'the keeper' ? 'ゴレイラ' : m[3];
    const hero = m[4] === 'The captain' ? 'キャプテン' : m[4];
    return `PK戦 ${m[1]}-${m[2]} で勝利！${keeper}が決定的なセーブを見せ、${hero}が決勝点を叩き込んだ。`;
  }

  m = summary.match(
    /^Heartbreak on penalties \((\d+)-(\d+)\) — (ruthless spot-kicks|narrow margins) denied (.+?)\.$/
  );
  if (m) {
    const reason =
      m[3] === 'ruthless spot-kicks'
        ? '相手の容赦ないPK精度'
        : 'ほんのわずかな差';
    const keeper = m[4] === 'the keeper' ? 'ゴレイラ' : m[4];
    return `PK戦 (${m[1]}-${m[2]}) で惜敗…${reason}が${keeper}の健闘を阻んだ。`;
  }

  return summary;
}

export function localizeMatchLogMessageJa(msg: string): string {
  if (!msg) return msg;

  let m: RegExpMatchArray | null;

  m = msg.match(/^(\d{1,2})' - Kickoff! (.+?) \(([^)]+)\) vs (.+?) \(Scaled ~(\d+) OVR\)\.$/);
  if (m) {
    return `${m[1]}分 - キックオフ！ ${m[2]} (${m[3]}) vs ${m[4]} (総合力 ~${m[5]})`;
  }

  if (msg.includes('[BOSS PERK ALERT]')) {
    return msg.replace('[BOSS PERK ALERT]', '[相手監督警戒]');
  }

  m = msg.match(
    /^(\d{1,2})' - ⚡ FRESH BOUNCE: (?:Rested legs fly out of the tunnel|Rested squad speed boost active) \(([^)]+)\)!$/
  );
  if (m) {
    return `${m[1]}分 - ⚡ フレッシュ効果: 休養十分の脚が序盤から飛ばす (スピード +4%、攻撃/守備 +2%)！`;
  }

  m = msg.match(/^(\d{1,2})' - 🎯 DILEMMA EDGE: (.+?) kicks in!$/);
  if (m) {
    return `${m[1]}分 - 🎯 作戦効果: ${m[2]} が発動！`;
  }

  m = msg.match(
    /^(\d{1,2})' - \[TACTICAL ALARM\] No natural Goalkeeper in the GK slot! Defensive rating tanked to (\d+)\/100\.$/
  );
  if (m) {
    return `${m[1]}分 - [戦術警告] GK枠に本職ゴレイラが不在！守備力が ${m[2]}/100 まで低下。`;
  }

  m = msg.match(/^(\d{1,2})' - Midfield edge won by (.+?) \((\d+) vs (\d+)\)\.$/);
  if (m) {
    return `${m[1]}分 - ${m[2]}が中盤の主導権を握る (${m[3]} vs ${m[4]})。`;
  }

  m = msg.match(/^(\d{1,2})' - Tight midfield press forces (.+?) deep \((\d+) vs (\d+)\)\.$/);
  if (m) {
    return `${m[1]}分 - 相手の激しいプレスで${m[2]}が自陣に押し込まれる (${m[3]} vs ${m[4]})。`;
  }

  m = msg.match(
    /^(\d{1,2})' - Midfield battle won! (.+?) dictates the tempo with crisp one-touch distribution \((\d+) vs (\d+)\)\.$/
  );
  if (m) {
    return `${m[1]}分 - 中盤制圧！${m[2]}が鋭いワンタッチパスでテンポを操る (${m[3]} vs ${m[4]})。`;
  }

  m = msg.match(
    /^(\d{1,2})' - Midfield overrun! The opposition press forces (.+?) into hurried clearances \((\d+) vs (\d+)\)\.$/
  );
  if (m) {
    return `${m[1]}分 - 中盤が苦しい！相手プレスに押され${m[2]}が苦し紛れのクリア (${m[3]} vs ${m[4]})。`;
  }

  m = msg.match(/^(\d{1,2})' - Sharp combination frees (.+?) in the final third\.$/);
  if (m) {
    return `${m[1]}分 - 鋭いワンツーで${m[2]}が敵陣ゴール前でフリーになる。`;
  }

  m = msg.match(/^(\d{1,2})' - (.+?) tests the edge of the box under heavy marking\.$/);
  if (m) {
    return `${m[1]}分 - ${m[2]}が厳しいマークを受けながらもエリア外から狙う。`;
  }

  m = msg.match(/^(\d{1,2})' - Shot by (.+?) parried wide after a sharp combination\.$/);
  if (m) {
    return `${m[1]}分 - 鮮やかな連携から${m[2]}のシュートも、相手GKに弾き出される。`;
  }

  m = msg.match(
    /^(\d{1,2})' - ⚽ GOAL! (.+?) finishes a clinical move! \((\d+-\d+)\)$/
  );
  if (m) {
    return `${m[1]}分 - ⚽ ゴール！${m[2]}が見事な崩しを決め切った！ (${m[3]})`;
  }

  m = msg.match(/^(\d{1,2})' - ⚽ GOAL! (.+?) strikes in the second half!$/);
  if (m) {
    return `${m[1]}分 - ⚽ ゴール！後半に${m[2]}が叩き込んだ！`;
  }

  m = msg.match(
    /^(\d{1,2})' - GOAL! (.+?) slips a clinical through-ball into space and (.+?) fires a low strike past the keeper! \((\d+-\d+)\)$/
  );
  if (m) {
    return `${m[1]}分 - ゴール！${m[2]}の絶妙なスルーパスから${m[3]}が低い弾道でGKの脇を撃ち抜く！ (${m[4]})`;
  }

  m = msg.match(
    /^(\d{1,2})' - GOAL! Blistering counter-attack finished emphatically by (.+?) into the top corner! \((\d+-\d+)\)$/
  );
  if (m) {
    return `${m[1]}分 - ゴール！電光石火のカウンターから${m[2]}が右上隅へ叩き込んだ！ (${m[3]})`;
  }

  m = msg.match(/^(\d{1,2})' - 🚨 OPP GOAL! (.+?) finds a gap and scores!$/);
  if (m) {
    return `${m[1]}分 - 🚨 失点！${m[2]}に隙を突かれて決められた！`;
  }

  m = msg.match(/^(\d{1,2})' - 🚨 OPP GOAL! (.+?) pulls one back on the break!$/);
  if (m) {
    return `${m[1]}分 - 🚨 失点！${m[2]}にカウンターから1点返された！`;
  }

  m = msg.match(
    /^(\d{1,2})' - Opposition Goal! Their pivot breaks through the defensive line and beats (.+?)\. \((\d+-\d+)\)$/
  );
  if (m) {
    const gk = m[2] === 'the unguarded net' ? '無人のゴール' : m[2];
    return `${m[1]}分 - 失点！相手ピヴォに守備ラインを割られ、${gk}を破られた。 (${m[3]})`;
  }

  m = msg.match(
    /^(\d{1,2})' - Brilliant through-ball by (.+?), but (.+?)'s powerful angled drive is parried wide by the keeper!$/
  );
  if (m) {
    return `${m[1]}分 - ${m[2]}の見事なパスに${m[3]}が強烈な対角シュートも、相手GKに防がれる！`;
  }

  m = msg.match(/^(\d{1,2})' - 🧤 (.+?) & (.+?) slam the door on a counterattack!$/);
  if (m) {
    const gk = m[3] === 'Keeper' ? 'GK' : m[3];
    return `${m[1]}分 - 🧤 ${m[2]}＆${gk}が相手のカウンターを完璧にシャットアウト！`;
  }

  m = msg.match(/^(\d{1,2})' - (.+?) scrambles back as (.+?) palms away a low strike\.$/);
  if (m) {
    const gk = m[3] === 'Keeper' ? 'GK' : m[3];
    return `${m[1]}分 - ${m[2]}が必死に戻り、${gk}が低いシュートを弾き出す。`;
  }

  m = msg.match(
    /^(\d{1,2})' - Rock-solid defending! (.+?) times a crucial block, backed up by elite reflex saves from (.+?) \(Def\/GK Check (\d+) vs (\d+)\)\.$/
  );
  if (m) {
    const gk = m[3] === 'the keeper' ? 'ゴレイラ' : m[3];
    return `${m[1]}分 - 鉄壁の守り！${m[2]}の決定的なブロックに、${gk}の好セーブが続く (守備/GK ${m[4]} vs ${m[5]})。`;
  }

  m = msg.match(
    /^(\d{1,2})' - High-intensity counter-press! (.+?)'s pace \((\d+)\) pins the opponent's defenders deep in their own half\.$/
  );
  if (m) {
    return `${m[1]}分 - 激しい即時奪回プレス！${m[2]}のスピード (${m[3]}) が相手DFを自陣深くに釘付けにする。`;
  }

  m = msg.match(
    /^(\d{1,2})' - Heavy legs showing in transition as the opponent exploits space on the flanks\.$/
  );
  if (m) {
    return `${m[1]}分 - 切り替えの戻りが重くなり、相手にサイドのスペースを突かれる。`;
  }

  m = msg.match(
    /^(\d{1,2})' - Late setback! The opponent capitalizes on defensive disorganization to add another goal\. \((\d+-\d+)\)$/
  );
  if (m) {
    return `${m[1]}分 - 痛恨の追加点！守備の乱れを突かれて失点。 (${m[2]})`;
  }

  m = msg.match(
    /^(\d{1,2})' - Nerve-wracking final minutes as (.+?) claims a dangerous high ball under heavy pressure!$/
  );
  if (m) {
    const who = m[2] === 'the defense' ? '守備陣' : m[2];
    return `${m[1]}分 - 緊迫の終盤、厳しいプレッシャーの中で${who}が危険な浮き球を処理！`;
  }

  if (msg.startsWith("46' - [HALFTIME ADJUSTMENT]")) {
    return msg
      .replace("46' - [HALFTIME ADJUSTMENT] Switched to", "46分 - [後半修正] 布陣変更:")
      .replace('CAPTAIN RALLY', '主将の号令')
      .replace('All Zones', '全ゾーン')
      .replace('Squad Energy', 'チーム体力');
  }

  m = msg.match(/^54' - (.+?) threads crisp second-half passes through the press\.$/);
  if (m) {
    return `54分 - ${m[1]}が後半もプレスを剥がす鋭いパスを通す。`;
  }

  m = msg.match(/^54' - (.+?) battles for midfield space as tempo rises\.$/);
  if (m) {
    return `54分 - テンポが上がる中、${m[1]}が中盤のスペースを奪い合う。`;
  }

  m = msg.match(/^63' - (.+?) breaks into the channel, forcing a fingertip save\.$/);
  if (m) {
    return `63分 - ${m[1]}がサイドの裏を突き、相手GKに指先セーブを強いる。`;
  }

  m = msg.match(
    /^78' - Halftime tweak pays off! Your 5-a-side unit outscores (.+?) (\d+-\d+) in the second half\.$/
  );
  if (m) {
    return `78分 - ハーフタイムの修正が的中！後半は${m[1]}を ${m[2]} で上回る。`;
  }

  m = msg.match(
    /^81' - Tough second half as the opposition adapts and nets (\d+) goal\(s\) after the break\.$/
  );
  if (m) {
    return `81分 - 後半は相手の修正に苦しみ、折り返し後に${m[1]}失点。`;
  }

  m = msg.match(/^76' - Tight, tactical second half \((\d+-\d+)\) down to the wire\.$/);
  if (m) {
    return `76分 - 最後まで緊迫した戦術戦 (${m[1]}) が続く。`;
  }

  m = msg.match(/^84' - 🧤 (.+?) stands tall under late pressure!$/);
  if (m) {
    return `84分 - 🧤 終盤の猛攻にも${m[1]}が立ちはだかる！`;
  }

  m = msg.match(/^84' - (.+?) & (.+?) absorb a frantic late surge\.$/);
  if (m) {
    const gk = m[2] === 'Keeper' ? 'GK' : m[2];
    return `84分 - ${m[1]}と${gk}が終盤の総攻撃をしのぎ切る。`;
  }

  if (msg.startsWith("90' - FULL TIME")) {
    return msg
      .replace("90' - FULL TIME", "90分 - 試合終了")
      .replace('[WIN]', '[勝利]')
      .replace('[DRAW]', '[引き分け]')
      .replace('[LOSS]', '[敗戦]')
      .replace('[SHOOTOUT WIN]', '[PK勝利]')
      .replace('[SHOOTOUT LOSS]', '[PK敗戦]')
      .replace('Match Rating:', '試合評価:')
      .replace('Live Form Roll', '当日調子')
      .replace('Gate & Prize:', '入場・賞金:')
      .replace('Supporters!', '人 ファン増加！');
  }

  return localizePenaltyShootoutSummaryJa(msg);
}
