import { RotateCcw, Home, ShieldAlert, TrendingUp, Wrench, Trophy } from 'lucide-react';
import { useGameSettings, type GameLanguage } from '../GameSettingsContext';
import ameliaIdleUrl from '../characters/Amelia/ameliaidlehd.webp';
import { tr } from '../i18n';
import {
  getDifficultyConfig,
  type getSquadEnergySummary,
} from '../simulationEngine';
import type {
  CampaignRunEvaluation,
  GameDifficulty,
  MatchResult,
  Team,
  WeeklyTurnSummary,
} from '../types';

interface GameOverDebriefModalProps {
  team: Team;
  difficulty: GameDifficulty;
  displayWeek: number;
  leaguePoints: number;
  matchHistory: MatchResult[];
  squadEnergy: ReturnType<typeof getSquadEnergySummary>;
  campaignEvaluation: CampaignRunEvaluation;
  campaignOutcomeReason: string | null;
  lastWeekSummary: WeeklyTurnSummary | null;
  onRestartSeason: () => void;
  onReturnHome: () => void;
}

interface DebriefTip {
  id: string;
  tag: string;
  title: string;
  detail: string;
  tone: 'amber' | 'rose' | 'sky';
}

function buildDebriefTips(
  params: {
    team: Team;
    displayWeek: number;
    leaguePoints: number;
    matchHistory: MatchResult[];
    squadEnergy: ReturnType<typeof getSquadEnergySummary>;
    campaignEvaluation: CampaignRunEvaluation;
    lastWeekSummary: WeeklyTurnSummary | null;
    cutoffPoints: number;
  },
  language: GameLanguage
): DebriefTip[] {
  const {
    team,
    displayWeek,
    leaguePoints,
    matchHistory,
    squadEnergy,
    campaignEvaluation,
    lastWeekSummary,
    cutoffPoints,
  } = params;

  const tips: DebriefTip[] = [];
  const hasFatigueIssue =
    squadEnergy.avgStamina < 58 ||
    team.players.some(
      (p) => p.isBurnedOut || (p.injuryWeeksRemaining ?? 0) > 0
    ) ||
    lastWeekSummary?.campOutcome === 'slump';

  if (hasFatigueIssue) {
    tips.push({
      id: 'stamina_slump',
      tag: tr(language, 'CONDITION', 'ESTADO FÍSICO', 'コンディション'),
      title: tr(
        language,
        'Avoid Pushing Tired Legs Into Drills',
        'No fuerces entrenos con piernas cansadas',
        '疲労時の無理な練習を避けよう'
      ),
      detail: tr(
        language,
        `Squad stamina ended at ${squadEnergy.avgStamina}%. Training below 60% raises slump and injury risk. Schedule Rest & Recovery early to reset stress and trigger Fresh Bounce on Sunday.`,
        `La energía cerró en ${squadEnergy.avgStamina}%. Entrenar por debajo de 60% dispara el riesgo de bajón y lesión. Meté Descanso a tiempo para limpiar estrés y llegar frescas al domingo.`,
        `スタミナが${squadEnergy.avgStamina}%まで低下しました。60%未満での練習はスランプや怪我の原因になります。早めに休養を入れて日曜に備えましょう。`
      ),
      tone: 'rose',
    });
  }

  const unlockedCount = team.unlockedFacilities.length;
  if (unlockedCount < 2) {
    tips.push({
      id: 'facilities',
      tag: tr(language, 'CLUB INFRA', 'CLUB', '施設投資'),
      title: tr(
        language,
        'Invest in Club Facilities Earlier',
        'Invertí antes en mejoras del club',
        '序盤から施設を強化しよう'
      ),
      detail: tr(
        language,
        `Only ${unlockedCount}/5 facilities were unlocked. Early upgrades (Strength Gym, Video Suite, Rehab) boost every training slot and lower slump chance across the whole season.`,
        `Solo desbloqueaste ${unlockedCount}/5 instalaciones. Mejoras tempranas (Gimnasio, Sala de Video, Rehab) multiplican cada entrenamiento y reducen caídas toda la temporada.`,
        `解放済み施設が${unlockedCount}/5に留まりました。ジムや分析室、リハビリ施設を早めに解放すると全練習の効率と安全性が上がります。`
      ),
      tone: 'amber',
    });
  }

  const { goalsFor, goalsAgainst } = campaignEvaluation;
  if (goalsAgainst > goalsFor + 2) {
    tips.push({
      id: 'defense_gap',
      tag: tr(language, 'DEFENSE', 'DEFENSA', '守備'),
      title: tr(
        language,
        'Patch Red Matchups Before Kickoff',
        'Cubrí los duelos en rojo antes del partido',
        '試合前に不利マッチアップを補強しよう'
      ),
      detail: tr(
        language,
        `The squad conceded ${goalsAgainst} goals while scoring ${goalsFor}. When Sunday shows a red DEF ▼ badge, run Defense drills midweek and check counter formations before kickoff.`,
        `El equipo recibió ${goalsAgainst} goles contra ${goalsFor} a favor. Cuando veas DEF ▼ en rojo para el domingo, entrená Defensa entre semana y ajustá la formación rival.`,
        `総失点${goalsAgainst}に対し総得点${goalsFor}でした。守備に赤い▼表示が出ている週は守備練習とフォーメーション対抗を優先しましょう。`
      ),
      tone: 'rose',
    });
  } else if (matchHistory.length > 0 && goalsFor <= matchHistory.length) {
    tips.push({
      id: 'attack_gap',
      tag: tr(language, 'FINISHING', 'ATAQUE', '攻撃力'),
      title: tr(
        language,
        'Sharpen Attack Against Tough Backlines',
        'Afilá el ataque contra defensas cerradas',
        '堅守相手に決定力を高めよう'
      ),
      detail: tr(
        language,
        `Scored ${goalsFor} goals across ${matchHistory.length} matches. Focus Attack drills whenever ATK trails opponent DEF, and use Match Prep boosts on key fixtures.`,
        `Anotaste ${goalsFor} goles en ${matchHistory.length} partidos. Priorizá entrenos de Ataque cuando ATQ quede abajo de la DEF rival y usá preparación de partido en duelos clave.`,
        `${matchHistory.length}試合で${goalsFor}得点でした。相手守備を下回る週は攻撃練習を優先し、大事な試合では試合前準備も活用しましょう。`
      ),
      tone: 'amber',
    });
  }

  if (displayWeek >= 10) {
    tips.push({
      id: 'knockout_prep',
      tag: tr(language, 'KNOCKOUT', 'ELIMINATORIA', '決勝トーナメント'),
      title: tr(
        language,
        'Save Funds & Stamina for Knockout Ties',
        'Guardá caja y aire para los cruces',
        'トーナメント戦向けに資金と体力を温存しよう'
      ),
      detail: tr(
        language,
        `You cleared the league cut with ${leaguePoints} pts. In single-elimination rounds, bank cash for Video Review or Cryo Bath and hold a Counter stance ready if legs dip.`,
        `Superaste el corte de liga con ${leaguePoints} pts. En cruces a partido único, reservá presupuesto para Análisis video o Baño de hielo y cuidá el contraataque si falta aire.`,
        `リーグ突破ライン（勝ち点${leaguePoints}）はクリアできました。一発勝負のトーナメントではビデオ分析やアイスバス用の資金を残すと有利に戦えます。`
      ),
      tone: 'sky',
    });
  } else {
    tips.push({
      id: 'league_cutoff',
      tag: tr(language, 'LEAGUE CUT', 'CORTE DE LIGA', '突破ライン'),
      title: tr(
        language,
        `Target ${cutoffPoints} Points by the Mid-Season Cut`,
        `Apuntá a ${cutoffPoints} puntos antes del corte`,
        `中盤の勝ち点${cutoffPoints}ラインを目指そう`
      ),
      detail: tr(
        language,
        `Finished at ${leaguePoints}/${cutoffPoints} pts required to advance. Check the rival's tactical stance and formation counter each Sunday to turn tight draws into 3-point wins.`,
        `Cerraste en ${leaguePoints}/${cutoffPoints} pts necesarios para avanzar. Revisá la postura táctica y el contra-esquema rival cada domingo para convertir empates cerrados en victorias de 3 puntos.`,
        `進出に必要な${cutoffPoints}点に対し勝ち点${leaguePoints}でした。毎週相手の戦術と陣形相性を確認し、接戦の引き分けを勝ち点3に繋げましょう。`
      ),
      tone: 'sky',
    });
  }

  if (tips.length < 2 && unlockedCount >= 2 && !hasFatigueIssue) {
    tips.push({
      id: 'tactical_edge',
      tag: tr(language, 'TACTICS', 'TÁCTICA', '戦術'),
      title: tr(
        language,
        'Match Drill Picks to Weekly Bonus Events',
        'Combiná brechas del rival con eventos bonus',
        'ボーナスイベントと弱点補強を両立しよう'
      ),
      detail: tr(
        language,
        'Use midweek training to close red matchup gaps first, then grab Bonus Event drills when your zones are already even.',
        'Usá la semana para cerrar primero las zonas en rojo, y aprovechá los Eventos bonus cuando tus duelos ya estén parejos.',
        'まずは赤い弱点ゾーンを練習で埋め、余裕がある週にボーナスイベント付き練習を狙うのが安定します。'
      ),
      tone: 'sky',
    });
  }

  return tips.slice(0, 3);
}

export function GameOverDebriefModal({
  team,
  difficulty,
  displayWeek,
  leaguePoints,
  matchHistory,
  squadEnergy,
  campaignEvaluation,
  campaignOutcomeReason,
  lastWeekSummary,
  onRestartSeason,
  onReturnHome,
}: GameOverDebriefModalProps) {
  const { settings } = useGameSettings();
  const language = settings.language;
  const cutoffPoints = getDifficultyConfig(difficulty).cutoffPoints;

  const tips = buildDebriefTips(
    {
      team,
      displayWeek,
      leaguePoints,
      matchHistory,
      squadEnergy,
      campaignEvaluation,
      lastWeekSummary,
      cutoffPoints,
    },
    language
  );

  const ameliaNote =
    displayWeek >= 10
      ? tr(
          language,
          'Míster, we made it past the league cut. With cleaner prep before knockout kickoff, this squad takes the whole bracket.',
          'Míster, pasamos el corte de liga. Con una preparación más fina antes de los cruces, este plantel se lleva el torneo.',
          'ミスター、リーグ突破までは確実に実力がつきました。決勝トーナメント前の準備を詰めれば次は優勝できます。'
        )
      : leaguePoints >= 12
        ? tr(
            language,
            'Míster, we were right on the bubble. Tightening one or two Sunday matchups flips those close draws into wins.',
            'Míster, estuvimos ahí nomás del corte. Ajustando uno o dos duelos de domingo, esos empates cerrados se vuelven victorias.',
            'ミスター、突破ラインまであと一歩でした。日曜の相性をあと1、2つ噛み合わせれば勝ち切れます。'
          )
        : tr(
            language,
            'Míster, rough finish, but we know where the gaps were. Take what we learned into day one of the next run.',
            'Míster, fue un cierre duro, pero ya vimos dónde estuvo el hueco. Usemos lo aprendido desde el primer día en el próximo intento.',
            'ミスター、悔しい結果ですが課題ははっきりしました。この経験を次の挑戦の初日から活かしましょう。'
          );

  const toneBadgeClass: Record<DebriefTip['tone'], string> = {
    rose: 'bg-[#ffe4e6] border-[#e11d48] text-[#9f1239]',
    amber: 'bg-[#fef3c7] border-[#d97706] text-[#92400e]',
    sky: 'bg-[#e0f2fe] border-[#0284c7] text-[#075985]',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr(language, 'Season Debrief', 'Resumen de temporada', 'シーズン総括')}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#0c0a09]/90 backdrop-blur-sm animate-[spotlight-backdrop-in_450ms_ease-out_forwards]"
    >
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-sm bg-[#f5f0e6] border-2 border-[#161e29] shadow-[6px_6px_0_#0c120f] text-[#161e29]">
        {/* Dark Tactical Header */}
        <div className="bg-[#161e29] text-[#f4efe6] px-3.5 py-3 sm:px-5 sm:py-4 border-b-2 border-[#0c120f] flex items-start justify-between gap-3 sm:gap-4">
          <div className="space-y-1 min-w-0">
            <div className="font-mono text-[10px] font-black uppercase tracking-widest text-[#fde68a]">
              {tr(language, 'POST-SEASON DEBRIEF', 'ANÁLISIS DE FIN DE CICLO', 'シーズン終了レポート')}
            </div>
            <h2 className="font-display text-2xl font-black uppercase tracking-tight leading-none">
              {tr(language, 'Campaign Ended', 'Temporada finalizada', 'シーズン終了')}
            </h2>
            <p className="font-sans text-xs text-[#d8cfc4] leading-snug pt-0.5">
              {campaignOutcomeReason || campaignEvaluation.summary}
            </p>
          </div>
          <div className="shrink-0 flex flex-col items-center justify-center px-3 py-1.5 rounded-sm bg-[#2b2724] border border-[#fde68a]/60">
            <span className="font-mono text-[9px] font-bold uppercase text-[#b5aba0]">
              {tr(language, 'RANK', 'RANGO', '評価')}
            </span>
            <span className="font-display text-2xl font-black text-[#fde68a] leading-none">
              {campaignEvaluation.rank}
            </span>
          </div>
        </div>

        {/* Run Snapshot Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 px-3.5 sm:px-5 pt-3.5 sm:pt-4">
          <div className="rounded-sm bg-white border border-[#cbd5e1] px-3 py-2">
            <div className="font-mono text-[9px] font-bold uppercase text-[#64748b]">
              {tr(language, 'REACHED', 'ALCANCE', '到達週')}
            </div>
            <div className="font-mono text-base font-black text-[#161e29] tabular-nums">
              W{displayWeek} / 12
            </div>
          </div>

          <div className="rounded-sm bg-white border border-[#cbd5e1] px-3 py-2">
            <div className="font-mono text-[9px] font-bold uppercase text-[#64748b]">
              {tr(language, 'RECORD', 'BALANCE', '戦績')}
            </div>
            <div className="font-mono text-base font-black text-[#161e29] tabular-nums">
              {campaignEvaluation.wins}W-{campaignEvaluation.draws}D-{campaignEvaluation.losses}L
            </div>
            <div className="font-mono text-[10px] text-[#475569] tabular-nums">
              {campaignEvaluation.goalsFor}:{campaignEvaluation.goalsAgainst} GF:GA
            </div>
          </div>

          <div className="rounded-sm bg-white border border-[#cbd5e1] px-3 py-2">
            <div className="font-mono text-[9px] font-bold uppercase text-[#64748b]">
              {tr(language, 'POINTS', 'PUNTOS', '勝ち点')}
            </div>
            <div className="font-mono text-base font-black text-[#161e29] tabular-nums">
              {leaguePoints}
              {displayWeek <= 9 && (
                <span className="text-xs font-bold text-[#64748b]"> / {cutoffPoints}</span>
              )}
            </div>
          </div>

          <div className="rounded-sm bg-white border border-[#cbd5e1] px-3 py-2">
            <div className="font-mono text-[9px] font-bold uppercase text-[#64748b]">
              {tr(language, 'CLUB & STA', 'CLUB Y STA', '施設・体力')}
            </div>
            <div className="font-mono text-base font-black text-[#161e29] tabular-nums">
              {team.unlockedFacilities.length}/5
              <span className="text-xs font-bold text-[#475569] ml-1.5">
                {squadEnergy.avgStamina}%
              </span>
            </div>
          </div>
        </div>

        {/* Amelia's Note */}
        <div className="mx-5 mt-3.5 rounded-sm bg-[#1e1b18] text-[#f4efe6] border border-[#524942] px-3.5 py-2.5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#fde68a] bg-[#2b2724] shrink-0">
            <img
              src={ameliaIdleUrl}
              alt="Amelia"
              className="w-full h-full object-cover object-[52%_14%] scale-[2.65] origin-[52%_16%]"
            />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[10px] font-black uppercase tracking-wider text-[#fde68a]">
              {tr(language, "AMELIA'S NOTE", 'NOTA DE AMELIA', 'アメリアのメモ')}
            </div>
            <p className="font-sans text-xs sm:text-[13px] text-[#f4efe6] leading-snug">
              {ameliaNote}
            </p>
          </div>
        </div>

        {/* Next Run Adjustments */}
        <div className="px-5 pt-4 pb-4 space-y-2">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-black uppercase tracking-wide text-[#334155]">
            <TrendingUp className="w-3.5 h-3.5 text-[#15803d]" />
            {tr(
              language,
              'WHAT WENT WRONG & NEXT RUN PLAN',
              'QUÉ AJUSTAR PARA EL PRÓXIMO INTENTO',
              '敗因分析と次のシーズンへの改善策'
            )}
          </div>

          <div className="space-y-2">
            {tips.map((tip, idx) => (
              <div
                key={tip.id}
                className="rounded-sm bg-white border border-[#cbd5e1] px-3.5 py-2.5 flex items-start gap-3"
              >
                <span className="font-mono w-6 h-6 rounded-sm bg-[#161e29] text-[#fde68a] flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`font-mono text-[9px] font-black uppercase px-1.5 py-0.5 rounded-sm border ${toneBadgeClass[tip.tone]}`}
                    >
                      {tip.tag}
                    </span>
                    <span className="font-sans text-xs sm:text-sm font-bold text-[#161e29]">
                      {tip.title}
                    </span>
                  </div>
                  <p className="font-sans text-xs text-[#475569] leading-relaxed">
                    {tip.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-5 py-3.5 bg-[#ebe3d3] border-t-2 border-[#161e29]/20 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#475569]">
            {displayWeek >= 10 ? (
              <Trophy className="w-3.5 h-3.5 text-[#b45309]" />
            ) : team.unlockedFacilities.length < 2 ? (
              <Wrench className="w-3.5 h-3.5 text-[#475569]" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5 text-[#475569]" />
            )}
            <span>{team.name}</span>
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onReturnHome}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-white hover:bg-[#f8fafc] border-2 border-[#161e29] text-[#161e29] font-mono text-xs font-bold uppercase tracking-wide cursor-pointer active:translate-y-0.5"
            >
              <Home className="w-3.5 h-3.5" />
              {tr(language, 'Title Screen', 'Pantalla de título', 'タイトルへ')}
            </button>
            <button
              type="button"
              onClick={onRestartSeason}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-sm bg-[#fde68a] hover:bg-[#fef3c7] border-2 border-[#0c120f] shadow-[0_3px_0_#0c120f] text-[#161e29] font-mono text-xs font-black uppercase tracking-wide cursor-pointer active:translate-y-0.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {tr(language, 'Try Again (Restart Season)', 'Reintentar temporada', 'もう一度挑戦する')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
