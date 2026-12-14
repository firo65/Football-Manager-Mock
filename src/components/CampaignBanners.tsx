import { RotateCcw, Trophy, X } from 'lucide-react';
import { useGameSettings } from '../GameSettingsContext';
import { tr, useLanguage } from '../i18n';
import { FACILITY_CATALOG } from '../mockData';
import { getCharacterMedia } from './CharacterStage';
import type {
  CampaignRunEvaluation,
  CampaignStatus,
  CaptainEvent,
  HalftimeMatchState,
  Player,
  WeeklyTurnSummary,
} from '../types';
import type { ActiveTab } from './uiPrimitives';

export function CampaignFinaleBanner({
  campaignStatus,
  campaignOutcomeReason,
  campaignEvaluation,
  leaguePoints,
  activeCaptainName,
  totalFans,
  unlockedFacilitiesCount,
  onReplayCredits,
  onResetGame,
}: {
  campaignStatus: CampaignStatus;
  campaignOutcomeReason: string | null | undefined;
  campaignEvaluation: CampaignRunEvaluation;
  leaguePoints: number;
  activeCaptainName: string | undefined;
  totalFans: number;
  unlockedFacilitiesCount: number;
  onReplayCredits?: () => void;
  onResetGame: () => void;
}) {
  if (campaignStatus === 'in_progress') return null;
  const { language } = useLanguage();

  return (
    <div
      className={`rounded border-2 border-[#161e29] p-6 space-y-5 shadow-[5px_5px_0_#0c120f] ${
        campaignStatus === 'champion'
          ? 'bg-[#fef3c7] text-[#161e29]'
          : campaignStatus === 'runner_up'
          ? 'bg-[#f5f0e6] text-[#161e29]'
          : 'bg-[#ffe4e6] text-[#161e29]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#e11d48] flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#b45309]" />
            {campaignStatus === 'champion'
              ? tr(
                  language,
                  '12-Week Campaign Victory • National Champions',
                  'Campaña de 12 semanas • Campeonas nacionales',
                  '12週間キャンペーン制覇 • 全国優勝'
                )
              : campaignStatus === 'runner_up'
              ? tr(
                  language,
                  '12-Week Campaign Complete • Grand Finalists',
                  'Campaña completa • Finalistas',
                  '12週間キャンペーン終了 • 決勝進出'
                )
              : tr(
                  language,
                  'Campaign Ended Early • Club Eliminated',
                  'Fin de campaña • Club eliminado',
                  'キャンペーン途中終了 • 敗退'
                )}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-[#161e29]">
            {campaignEvaluation.title}
          </h2>
          <p className="text-sm text-[#334155] font-medium max-w-2xl">
            {campaignOutcomeReason ?? campaignEvaluation.summary}
          </p>
        </div>

        <div className="flex items-center gap-4 bg-white border-2 border-[#161e29] shadow-[3px_3px_0_#0c120f] px-4 py-3 rounded-sm">
          <div className="text-center">
            <span className="font-mono text-[10px] font-bold uppercase text-[#64748b] block">
              {tr(language, 'Grade', 'Nota', '評価')}
            </span>
            <span className="font-mono text-3xl font-black tabular-nums text-[#161e29]">
              {campaignEvaluation.rank}
            </span>
          </div>
          <div className="border-l-2 border-dashed border-[#cbd5e1] pl-4">
            <span className="font-mono text-[10px] font-bold uppercase text-[#64748b] block">
              {tr(language, 'Legacy Score', 'Puntaje legado', 'レガシースコア')}
            </span>
            <span className="font-mono text-lg font-bold tabular-nums text-[#15803d]">
              {campaignEvaluation.legacyScore} pts
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-sm bg-white border-2 border-[#161e29]">
          <span className="font-mono text-[10px] font-bold uppercase text-[#64748b] block">
            {tr(language, 'Record', 'Historial', '戦績')}
          </span>
          <span className="font-mono text-sm font-bold tabular-nums text-[#161e29]">
            {campaignEvaluation.wins}
            {tr(language, 'W', 'G', '勝')}-{campaignEvaluation.draws}
            {tr(language, 'D', 'E', '分')}-{campaignEvaluation.losses}
            {tr(language, 'L', 'P', '敗')} ({leaguePoints} pts)
          </span>
        </div>
        <div className="p-3.5 rounded-sm bg-white border-2 border-[#161e29]">
          <span className="font-mono text-[10px] font-bold uppercase text-[#64748b] block">
            {tr(language, 'Goals', 'Goles', '得失点')}
          </span>
          <span className="font-mono text-sm font-bold tabular-nums text-[#15803d]">
            {campaignEvaluation.goalsFor} GF / {campaignEvaluation.goalsAgainst}{' '}
            {tr(language, 'GA', 'GC', '失点')}
          </span>
        </div>
        <div className="p-3.5 rounded-sm bg-white border-2 border-[#161e29]">
          <span className="font-mono text-[10px] font-bold uppercase text-[#64748b] block">
            {tr(language, 'Captain OVR', 'VAL Capitana', 'キャプテン総合値')}
          </span>
          <span className="font-mono text-sm font-bold tabular-nums text-[#b45309]">
            {activeCaptainName}: {campaignEvaluation.captainFinalOvr}
          </span>
        </div>
        <div className="p-3.5 rounded-sm bg-white border-2 border-[#161e29]">
          <span className="font-mono text-[10px] font-bold uppercase text-[#64748b] block">
            {tr(language, 'Supporters & Facilities', 'Hinchas e instalaciones', 'サポーター・施設')}
          </span>
          <span className="font-mono text-sm font-bold tabular-nums text-[#4f46e5]">
            {totalFans.toLocaleString()} • {unlockedFacilitiesCount}/
            {FACILITY_CATALOG.length} {tr(language, 'Built', 'Activas', '稼働中')}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-xs font-medium text-[#334155]">{campaignEvaluation.summary}</span>
        <div className="flex flex-wrap items-center gap-2">
          {campaignStatus === 'champion' && onReplayCredits && (
            <button
              type="button"
              onClick={onReplayCredits}
              className="font-mono px-4 py-2.5 rounded bg-white hover:bg-[#fef3c7] text-[#161e29] font-bold text-xs border-2 border-[#0c120f] shadow-[3px_3px_0_#0c120f] active:translate-y-0.5 cursor-pointer transition"
            >
              {tr(language, '♪ Replay Credits', '♪ Ver créditos', '♪ クレジット再生')}
            </button>
          )}
          <button
            type="button"
            onClick={() => onResetGame()}
            className="font-display flex items-center gap-2 px-5 py-2.5 rounded bg-[#161e29] hover:bg-[#243040] text-[#fde68a] font-bold text-xs sm:text-sm border-2 border-[#0c120f] shadow-[3px_3px_0_#0c120f] active:translate-y-0.5 cursor-pointer transition"
          >
            <RotateCcw className="w-4 h-4" />
            {tr(language, 'Start New Campaign', 'Nueva campaña', '新しいキャンペーンを始める')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CaptainEventBanner({
  event,
  activeCaptain,
  onResolveChoice,
}: {
  event: CaptainEvent | null;
  activeCaptain: Player | undefined;
  onResolveChoice: (choiceId: string) => void;
}) {
  const { language } = useLanguage();
  const { settings } = useGameSettings();
  if (!event) return null;

  const captainMedia = activeCaptain
    ? getCharacterMedia(activeCaptain.avatarKey, 'neutral')
    : null;
  const captainPortraitSrc =
    captainMedia?.staticImageSrc ?? captainMedia?.imageSrc;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="captain-event-title"
      className="fixed inset-0 z-[55] flex items-center justify-center p-4 bg-[#14110f]/90 overflow-y-auto"
    >
      <div className="w-full max-w-3xl my-auto rounded border-2 border-[#0c120f] bg-[#f5f0e6] text-[#161e29] shadow-[6px_6px_0_#14110f] overflow-hidden">
        <div className="px-5 sm:px-6 py-3.5 bg-[#1e1b18] text-[#f4efe6] border-b-2 border-[#0c120f] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {settings.portraitMotion === 'animated' && captainMedia?.webm ? (
              <div className="w-11 h-11 rounded-sm overflow-hidden bg-[#61584f] border-2 border-[#fde68a] shrink-0">
                <video
                  src={captainMedia.webm}
                  poster={captainPortraitSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-label={activeCaptain?.name ?? 'Team Captain'}
                  className="w-full h-full object-cover object-top scale-110"
                />
              </div>
            ) : captainPortraitSrc ? (
              <div className="w-11 h-11 rounded-sm overflow-hidden bg-[#61584f] border-2 border-[#fde68a] shrink-0">
                <img
                  src={captainPortraitSrc}
                  alt={activeCaptain?.name ?? 'Team Captain'}
                  className="w-full h-full object-cover object-top scale-110"
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-sm bg-[#61584f] border-2 border-[#fde68a] flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5 text-[#fde68a]" />
              </div>
            )}
            <div>
              <div className="font-mono flex items-center gap-1.5 text-[#fde68a] font-bold text-xs uppercase tracking-wider">
                <span>
                  {event.category ?? 'Club'} {tr(language, 'Report', 'Informe', 'レポート')} •{' '}
                  {activeCaptain?.name ?? tr(language, 'Team Captain', 'Capitana', 'キャプテン')}
                </span>
              </div>
              <p className="text-[11px] text-[#d8cfc4] mt-0.5">
                {tr(
                  language,
                  'Pick a response to resolve this locker-room decision and continue.',
                  'Elige una respuesta para resolver esta situación en el vestuario y continuar.',
                  '対応を選んでロッカールームのイベントを解決してください。'
                )}
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-sm bg-[#e11d48] text-white border border-[#0c120f]">
            {tr(language, 'Decision Due', 'Decisión pendiente', '要判断')}
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="space-y-1.5">
            <h2
              id="captain-event-title"
              className="font-display text-xl sm:text-2xl font-black text-[#161e29] leading-snug"
            >
              {event.title}
            </h2>
            <p className="text-sm text-[#334155] font-medium leading-relaxed">
              {event.eventText}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {event.choices.map((choice) => {
              const r = choice.rewards;
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => onResolveChoice(choice.id)}
                  className="p-4 rounded-sm bg-white hover:bg-[#fef3c7] border-2 border-[#161e29] shadow-[3px_3px_0_#0c120f] active:translate-y-0.5 text-left flex flex-col justify-between gap-3 transition cursor-pointer group"
                >
                  <div className="space-y-2.5">
                    <span className="block text-xs sm:text-[13px] font-bold text-[#161e29] leading-snug">
                      {choice.label}
                    </span>
                    <div className="flex flex-wrap gap-1.5 font-mono text-[10px] font-bold tabular-nums">
                      {r.confidence !== undefined && r.confidence !== 0 && (
                        <span className="px-2 py-0.5 rounded-sm bg-[#dcfce7] border border-[#15803d] text-[#166534]">
                          +{r.confidence} CONF
                        </span>
                      )}
                      {r.passion !== undefined && r.passion !== 0 && (
                        <span className="px-2 py-0.5 rounded-sm bg-[#e0f2fe] border border-[#0284c7] text-[#075985]">
                          +{r.passion} PASSION
                        </span>
                      )}
                      {r.charisma !== undefined && r.charisma !== 0 && (
                        <span className="px-2 py-0.5 rounded-sm bg-[#ede9fe] border border-[#4f46e5] text-[#3730a3]">
                          +{r.charisma} CHAR
                        </span>
                      )}
                      {r.squadPrimaryBoost !== undefined &&
                        r.squadPrimaryBoost > 0 && (
                          <span className="px-2 py-0.5 rounded-sm bg-[#fef3c7] border border-[#d97706] text-[#92400e]">
                            +{r.squadPrimaryBoost} STATS
                          </span>
                        )}
                      {r.nextMatchBonus && (
                        <span className="px-2 py-0.5 rounded-sm bg-[#cffafe] border border-[#0e7490] text-[#155e75]">
                          {r.nextMatchBonus.label}
                        </span>
                      )}
                      {r.fundsDelta !== undefined && r.fundsDelta !== 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-sm border ${
                            r.fundsDelta > 0
                              ? 'bg-[#dcfce7] border-[#15803d] text-[#166534]'
                              : 'bg-[#ffe4e6] border-[#e11d48] text-[#9f1239]'
                          }`}
                        >
                          {r.fundsDelta > 0 ? '+' : '-'}¥
                          {Math.abs(r.fundsDelta).toLocaleString()}
                        </span>
                      )}
                      {r.fansDelta !== undefined && r.fansDelta !== 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-sm border ${
                            r.fansDelta > 0
                              ? 'bg-[#e0e7ff] border-[#4f46e5] text-[#3730a3]'
                              : 'bg-[#ffe4e6] border-[#e11d48] text-[#9f1239]'
                          }`}
                        >
                          {r.fansDelta > 0 ? '+' : ''}
                          {r.fansDelta} FANS
                        </span>
                      )}
                      {r.teamStaminaDelta !== undefined &&
                        r.teamStaminaDelta !== 0 && (
                          <span
                            className={`px-2 py-0.5 rounded-sm border ${
                              r.teamStaminaDelta > 0
                                ? 'bg-[#dcfce7] border-[#15803d] text-[#166534]'
                                : 'bg-[#fef3c7] border-[#d97706] text-[#92400e]'
                            }`}
                          >
                            {r.teamStaminaDelta > 0 ? '+' : ''}
                            {r.teamStaminaDelta} STA
                          </span>
                        )}
                      {r.teamStressDelta !== undefined &&
                        r.teamStressDelta !== 0 && (
                          <span
                            className={`px-2 py-0.5 rounded-sm border ${
                              r.teamStressDelta < 0
                                ? 'bg-[#dcfce7] border-[#15803d] text-[#166534]'
                                : 'bg-[#ffe4e6] border-[#e11d48] text-[#9f1239]'
                            }`}
                          >
                            {r.teamStressDelta > 0 ? '+' : ''}
                            {r.teamStressDelta} STRESS
                          </span>
                        )}
                      {r.teamMoraleDelta !== undefined &&
                        r.teamMoraleDelta !== 0 && (
                          <span
                            className={`px-2 py-0.5 rounded-sm border ${
                              r.teamMoraleDelta > 0
                                ? 'bg-[#dcfce7] border-[#15803d] text-[#166534]'
                                : 'bg-[#ffe4e6] border-[#e11d48] text-[#9f1239]'
                            }`}
                          >
                            {r.teamMoraleDelta > 0 ? '+' : ''}
                            {r.teamMoraleDelta} MORALE
                          </span>
                        )}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-dashed border-[#94a3b8] flex items-center justify-between font-mono text-[11px] font-bold text-[#161e29]">
                    <span>{tr(language, 'SELECT', 'ELEGIR', '選択')}</span>
                    <span aria-hidden="true">→</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function WeeklySummaryBanner({
  summary,
  onDismiss,
}: {
  summary: WeeklyTurnSummary | null;
  onDismiss: () => void;
}) {
  const { language } = useLanguage();
  if (!summary) return null;

  const avgEnergyDelta =
    summary.playerReports.length > 0
      ? Math.round(
          summary.playerReports.reduce((acc, rep) => acc + rep.energyDelta, 0) /
            summary.playerReports.length
        )
      : 0;

  const aggregatedStats = new Map<string, number>();
  const rawGains: string[] = [];
  for (const rep of summary.playerReports) {
    for (const gain of rep.statGains) {
      const match = gain.trim().match(/^([+-]?\d+)\s+(.+)$/);
      if (match && match[1] && match[2]) {
        const delta = Number(match[1]);
        const label = match[2];
        aggregatedStats.set(label, (aggregatedStats.get(label) ?? 0) + delta);
      } else if (!rawGains.includes(gain)) {
        rawGains.push(gain);
      }
    }
  }

  const statChips = Array.from(aggregatedStats.entries())
    .filter(([, total]) => total !== 0)
    .slice(0, 4)
    .map(([label, total]) => ({
      text: `${total > 0 ? `+${total}` : total} ${label}`,
      positive: total >= 0,
    }));

  const unlockedTraits = summary.playerReports.flatMap((rep) =>
    rep.newTraits.map((tr) => `${tr.icon} ${tr.name} (${rep.playerName.split(' ')[0]})`)
  );
  const injuredPlayers = summary.playerReports
    .filter((rep) => rep.injuredReason)
    .map((rep) => rep.playerName.split(' ')[0]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#36302b] border-2 border-[#0c120f] rounded shadow-[3px_3px_0_#0c120f]">
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <span className="font-mono text-[11px] font-bold uppercase px-2 py-0.5 rounded-sm bg-[#f5f0e6] border border-[#0c120f] text-[#161e29] tabular-nums">
          {tr(language, `WK ${summary.week}`, `SEM ${summary.week}`, `第${summary.week}週`)}
        </span>

        <span
          className={`font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm border border-[#0c120f] ${
            summary.campOutcome === 'breakthrough'
              ? 'bg-[#15803d] text-white'
              : summary.campOutcome === 'slump'
              ? 'bg-[#e11d48] text-white'
              : summary.campOutcome === 'recovery'
              ? 'bg-[#0284c7] text-white'
              : 'bg-[#fef3c7] text-[#161e29]'
          }`}
        >
          {summary.campOutcome === 'breakthrough'
            ? tr(language, 'BREAKTHROUGH', 'AVANCE', '大成功')
            : summary.campOutcome === 'slump'
            ? tr(language, 'SLUMP', 'BAJÓN', 'スランプ')
            : summary.campOutcome === 'recovery'
            ? tr(language, 'RECOVERY', 'DESCANSO', '休養')
            : tr(language, 'TRAINED', 'ENTRENADO', '練習完了')}
        </span>

        <span className="font-display text-xs font-bold text-[#f4efe6] truncate max-w-[180px]">
          {summary.campTitle}
        </span>

        {summary.playerReports.length > 0 && (
          <span
            className={`font-mono text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-sm border ${
              avgEnergyDelta >= 0
                ? 'bg-[#14532d] border-[#22c55e] text-[#bbf7d0]'
                : 'bg-[#451a03] border-[#d97706] text-[#fde68a]'
            }`}
          >
            STA {avgEnergyDelta >= 0 ? `+${avgEnergyDelta}` : avgEnergyDelta}%
          </span>
        )}

        {statChips.map((chip) => (
          <span
            key={chip.text}
            className={`font-mono text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-sm border ${
              chip.positive
                ? 'bg-[#14532d] border-[#22c55e] text-[#bbf7d0]'
                : 'bg-[#4c0519] border-[#e11d48] text-[#fecdd3]'
            }`}
          >
            {chip.text}
          </span>
        ))}

        {rawGains.slice(0, 2).map((g) => (
          <span
            key={g}
            className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-[#14532d] border border-[#22c55e] text-[#bbf7d0]"
          >
            {g}
          </span>
        ))}

        {unlockedTraits.slice(0, 2).map((traitLabel) => (
          <span
            key={traitLabel}
            className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-[#fef3c7] border border-[#0c120f] text-[#161e29]"
          >
            {traitLabel}
          </span>
        ))}

        {injuredPlayers.length > 0 && (
          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-sm bg-[#e11d48] border border-[#0c120f] text-white">
            {tr(language, 'INJ:', 'LES:', '負傷:')} {injuredPlayers.join(', ')}
          </span>
        )}

        {summary.matchSummary && (
          <span
            className={`font-mono text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-sm border border-[#0c120f] ${
              summary.matchSummary.pointsEarned === 3
                ? 'bg-[#dcfce7] text-[#166534]'
                : summary.matchSummary.pointsEarned === 1
                ? 'bg-[#fef3c7] text-[#92400e]'
                : 'bg-[#ffe4e6] text-[#9f1239]'
            }`}
          >
            FT {summary.matchSummary.goalsFor}-{summary.matchSummary.goalsAgainst}
            {summary.matchSummary.penaltyText ? ` (${summary.matchSummary.penaltyText})` : ''} · +
            {summary.matchSummary.pointsEarned} Pts
          </span>
        )}

        {summary.totalOutflow > 0 && (
          <span className="font-mono text-[11px] tabular-nums font-bold text-[#fde68a]">
            -¥{summary.totalOutflow.toLocaleString()}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label={tr(language, 'Dismiss weekly summary', 'Cerrar resumen semanal', '週間サマリーを閉じる')}
        className="shrink-0 p-1.5 rounded-sm bg-[#1e1b18] hover:bg-[#3d3630] border border-[#524942] text-[#d8cfc4] hover:text-[#f4efe6] transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function HalftimeLockBanner({
  halftimeState,
  activeTab,
  onReturnToMatch,
}: {
  halftimeState: HalftimeMatchState | null;
  activeTab: ActiveTab;
  onReturnToMatch: () => void;
}) {
  if (!halftimeState || activeTab === 'matches') return null;
  const { language } = useLanguage();

  return (
    <div className="bg-[#fef3c7] border-2 border-[#161e29] rounded p-4 flex flex-wrap items-center justify-between gap-3 shadow-[3px_3px_0_#0c120f] text-[#161e29]">
      <div className="space-y-0.5">
        <span className="font-mono text-xs uppercase font-bold text-[#92400e] block tabular-nums">
          {tr(language, 'Match In Progress — Halftime (45\') • Score', 'Partido en curso — Descanso (45\') • Marcador', '試合中 — ハーフタイム (45分) • スコア')}{' '}
          {halftimeState.halftimeGoalsFor} - {halftimeState.halftimeGoalsAgainst}
        </span>
        <p className="text-xs text-[#334155]">
          {tr(
            language,
            'Training camps, rehab, and week advancement are paused while your squad is at halftime.',
            'Prácticas, fisio y avance de semana en pausa durante el entretiempo.',
            'ハーフタイム中はトレーニングキャンプ、リハビリ、週の進行が一時停止されます。'
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={onReturnToMatch}
        className="px-4 py-2 rounded-sm bg-[#161e29] hover:bg-[#0f172a] text-[#fef3c7] font-display font-bold uppercase tracking-wide text-xs cursor-pointer border-2 border-[#0c120f] transition"
      >
        {tr(language, 'Return to Halftime Locker Room', 'Volver al vestuario', 'ハーフタイムのロッカールームへ戻る')}
      </button>
    </div>
  );
}
