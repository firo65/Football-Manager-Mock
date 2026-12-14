import { useState } from 'react';
import { AlertTriangle, Calendar, Crown } from 'lucide-react';
import {
  localizeMoodLabel,
  localizePositionShort,
  localizeTrait,
  tr,
  useLanguage,
} from '../i18n';
import {
  calculatePlayerPositionalRating,
  getPlayerConditionSummary,
  getPlayerTraitProgress,
  normalizePosition,
} from '../simulationEngine';
import {
  isGoalkeeperPlayer,
  type HalftimeMatchState,
  type Team,
} from '../types';
import { CoachTipBanner, ManualLinkButton } from './CoachTutorial';
import {
  type ActiveTab,
  getStatLetterGrade,
  getUnifiedMoodPill,
  PlayerAvatar,
  StatProgressBar,
} from './uiPrimitives';

export function RosterView({
  team,
  halftimeState,
  isCampaignOver,
  rehabUsedPlayerIdsThisWeek = [],
  onSetCaptain,
  onHealPlayerRehab,
  onNavigate,
}: {
  team: Team;
  halftimeState: HalftimeMatchState | null;
  isCampaignOver: boolean;
  rehabUsedPlayerIdsThisWeek?: string[];
  onSetCaptain: (playerId: string) => void;
  onHealPlayerRehab: (playerId: string) => void;
  onNavigate: (tab: ActiveTab) => void;
}) {
  const { language } = useLanguage();
  const [expandedTraits, setExpandedTraits] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-extrabold text-[#f4efe6]">
            {tr(language, '5-a-Side Squad & Captaincy', 'Quinteto y capitanía', '5人制スカッド＆キャプテン')}
          </h2>
          <p className="text-sm text-[#ded6cc] max-w-[65ch]">
            {tr(
              language,
              'Preset roles adapt automatically to your 5v5 formation. Review role OVR and energy at a glance, or expand detailed stats when needed.',
              'Los puestos se ajustan automáticamente a tu formación 5v5. Revisa valoración y energía de un vistazo o despliega atributos.',
              'ポジションは選択中の5人制陣形に合わせて自動で割り当てられます。各選手の総合値とスタミナを一目で確認できます。'
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ManualLinkButton
            section="energy"
            label={tr(language, 'Captain Aura & Traits Guide', 'Guía de aura y rasgos', 'キャプテンオーラ・特性ガイド')}
          />
          <button
            type="button"
            onClick={() => onNavigate('schedule')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#f5f0e6] hover:bg-white text-[#161e29] text-xs font-display font-bold border border-[#161e29] shadow-[1px_1px_0_#0c120f] transition-[background-color,transform] duration-150 ease-out cursor-pointer active:translate-y-px"
          >
            <Calendar className="w-3.5 h-3.5" />
            {tr(language, 'Training Sheet', 'Planilla de práctica', '練習シート')}
          </button>
        </div>
      </div>

      {!isCampaignOver && (
        <CoachTipBanner
          hintId="hint_roster_captain"
          title={tr(language, 'Preset Roles & Captaincy', 'Puestos fijos y capitanía', '固定ポジションとキャプテン')}
          body={tr(
            language,
            'Roles follow your active 5v5 formation (Nastya is always GK). Appoint a Captain to buff squad gains & stamina.',
            'Los puestos siguen tu formación 5v5 activa (Nastya siempre ARQ). Elige capitana para potenciar mejoras y energía.',
            '各選手の役割は選択中の陣形に連動します（ナスティアは常にGK）。キャプテンを任命してチームの成長とスタミナを強化しよう。'
          )}
          guideSection="energy"
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {team.players.map((player) => {
          const posRating = calculatePlayerPositionalRating(player);
          const activePos = normalizePosition(
            player.assignedPosition ?? player.position
          );
          const naturalPos = normalizePosition(player.position);
          const isOverworked = player.status.stress > 80;
          const cond = getPlayerConditionSummary(player, language);
          const mood = getUnifiedMoodPill(
            player.status.stamina,
            player.status.stress,
            language
          );
          const gradeInfo = getStatLetterGrade(posRating);
          const traitProgress = getPlayerTraitProgress(player);
          const unlockedTraits = traitProgress.filter((t) => t.unlocked);
          const lockedTraits = traitProgress.filter((t) => !t.unlocked);
          const showLockedTraits = Boolean(expandedTraits[player.id]);

          return (
            <div
              key={player.id}
              className={`border-[1.5px] rounded-md p-5 flex flex-col justify-between space-y-4 shadow-[3px_3px_0_#0c120f] ${
                player.isCaptain
                  ? 'bg-[#fef9e7] border-[#161e29] text-[#161e29]'
                  : 'bg-[#f5f0e6] border-[#161e29] text-[#161e29]'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <PlayerAvatar player={player} size="lg" />
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-extrabold text-[#161e29] truncate">
                        {player.name}
                      </h3>
                      {player.isCaptain && (
                        <span className="text-xs font-bold text-[#b45309] inline-flex items-center gap-1">
                          <Crown className="w-3.5 h-3.5" /> {tr(language, 'Captain', 'Capitana', 'キャプテン')}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                      <span className="font-bold text-[#161e29]">
                        OVR {Math.round(posRating)} ({gradeInfo.grade})
                      </span>
                      <span className="text-[#475569]">
                        · {tr(language, 'Natural:', 'Natural:', '適正:')}{' '}
                        {player.secondaryPositions &&
                        player.secondaryPositions.length > 0
                          ? `${naturalPos}/${player.secondaryPositions.join('/')}`
                          : naturalPos}
                      </span>
                    </div>
                    {(unlockedTraits.length > 0 || lockedTraits.length > 0) && (
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-xs">
                        {unlockedTraits.map((item) => {
                          const locTrait = localizeTrait(item.trait, language);
                          return (
                            <span
                              key={item.trait.id}
                              title={locTrait.summary}
                              className="font-semibold text-[#92400e]"
                            >
                              {item.trait.icon} {locTrait.name}
                            </span>
                          );
                        })}
                        {lockedTraits.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTraits((prev) => ({
                                ...prev,
                                [player.id]: !prev[player.id],
                              }))
                            }
                            className="text-xs font-semibold text-[#475569] hover:text-[#161e29] underline underline-offset-2 cursor-pointer"
                          >
                            {showLockedTraits
                              ? tr(language, 'Hide locked', 'Ocultar', '未解放を隠す')
                              : tr(
                                  language,
                                  `+${lockedTraits.length} locked`,
                                  `+${lockedTraits.length} bloq.`,
                                  `+${lockedTraits.length} 未解放`
                                )}
                          </button>
                        )}
                        {showLockedTraits &&
                          lockedTraits.map((item) => {
                            const locTrait = localizeTrait(item.trait, language);
                            return (
                              <span
                                key={item.trait.id}
                                title={`${tr(language, 'Locked Trait', 'Rasgo bloqueado', '未解放の特性')} — ${locTrait.summary}`}
                                className="text-xs text-[#475569]"
                              >
                                {locTrait.name}:{' '}
                                <strong className="text-[#161e29] tabular-nums">
                                  {item.progressText}
                                </strong>
                              </span>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Preset Role & Captain Toggle */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="text-right">
                    <span className="text-xs text-[#475569] block">
                      {tr(language, '5v5 role', 'Puesto 5v5', '5v5 ポジション')}
                    </span>
                    <span className="font-display text-sm font-extrabold text-[#161e29]">
                      {localizePositionShort(activePos, language)}
                    </span>
                  </div>

                  {!player.isCaptain && (
                    <button
                      type="button"
                      disabled={Boolean(halftimeState) || isCampaignOver}
                      onClick={() => onSetCaptain(player.id)}
                      className="text-xs font-bold px-2.5 py-1 rounded-md bg-[#fde68a] hover:bg-[#fcd34d] text-[#161e29] border border-[#161e29] transition-[background-color] duration-150 ease-out cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {tr(language, 'Appoint Captain', 'Elegir capitana', 'キャプテンに任命')}
                    </button>
                  )}
                </div>
              </div>

              {/* Unified Energy Gauge */}
              <div className="p-3 rounded-md bg-[#2b2724] text-[#f4efe6] space-y-1.5">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-semibold text-[#ded6cc] flex items-center gap-2">
                    <span>{tr(language, 'Stamina', 'Energía', 'スタミナ')}</span>
                    <span className="text-[#c4bab0]">
                      · {mood.icon} {localizeMoodLabel(mood.label, language)}
                    </span>
                  </span>
                  <span className="font-bold text-[#f4efe6]">
                    {player.status.stamina}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#14110f] overflow-hidden">
                  <div
                    className={`h-full transition-[width] duration-200 ease-out ${mood.barClass}`}
                    style={{ width: `${player.status.stamina}%` }}
                  />
                </div>
              </div>

              {(player.injuryWeeksRemaining ?? 0) > 0 && (
                <div className="flex items-center gap-2 p-3 rounded-sm bg-[#ffe4e6] border-2 border-[#e11d48] text-xs text-[#9f1239] font-semibold">
                  <AlertTriangle className="w-4 h-4 text-[#e11d48] shrink-0" />
                  <span>
                    {tr(
                      language,
                      `Injured (${player.injuryWeeksRemaining} wk): ${player.injuryReason ?? 'Muscle strain'} (-38% effectiveness)`,
                      `Lesionada (${player.injuryWeeksRemaining} sem): ${player.injuryReason ?? 'Distensión muscular'} (-38% eficacia)`,
                      `負傷中 (残り${player.injuryWeeksRemaining}週): ${player.injuryReason ?? '筋肉の張り'} (パフォーマンス -38%)`
                    )}
                  </span>
                </div>
              )}

              {player.isBurnedOut ? (
                <div className="flex items-center gap-2 p-3 rounded-sm bg-[#ffe4e6] border-2 border-[#e11d48] text-xs text-[#9f1239] font-semibold">
                  <AlertTriangle className="w-4 h-4 text-[#e11d48] shrink-0" />
                  <span>
                    {tr(
                      language,
                      'Burned out: Forced onto mandatory Rest (-40 stress/wk) until recovered.',
                      'Agotamiento: descanso obligatorio (-40 estrés/sem) hasta recuperarse.',
                      'バーンアウト: 回復するまで強制休養（毎週ストレス -40）。'
                    )}
                  </span>
                </div>
              ) : (
                isOverworked && (
                  <div className="flex items-center gap-2 p-3 rounded-sm bg-[#ffe4e6] border-2 border-[#e11d48] text-xs text-[#9f1239] font-semibold">
                    <AlertTriangle className="w-4 h-4 text-[#e11d48] shrink-0" />
                    <span>
                      {tr(
                        language,
                        'High Jadedness (Stress > 80): Weekly training gains are halved.',
                        'Fatiga alta (Estrés > 80): las mejoras semanales se reducen a la mitad.',
                        '蓄積疲労（ストレス 80超）: 週間トレーニングの成長が半減します。'
                      )}
                    </span>
                  </div>
                )
              )}

              {((player.injuryWeeksRemaining ?? 0) > 0 ||
                player.isBurnedOut ||
                cond.energyScore < 65) && (() => {
                const alreadyRehabbedThisWeek = rehabUsedPlayerIdsThisWeek.includes(
                  player.id
                );
                const canRehab =
                  !isCampaignOver &&
                  !halftimeState &&
                  !alreadyRehabbedThisWeek &&
                  team.funds >= 800;
                return (
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-sm bg-[#ebe3d3] border-2 border-[#0c120f] text-xs">
                    <span className="text-[#161e29] font-semibold">
                      {tr(
                        language,
                        'Physio Rehab (+22 Stamina • -18 Stress • 1/wk)',
                        'Fisioterapia (+22 Energía • -18 Estrés • 1/sem)',
                        'フィジオリハビリ (スタミナ+22 • ストレス-18 • 週1回)'
                      )}
                    </span>
                    <button
                      type="button"
                      disabled={!canRehab}
                      onClick={() => onHealPlayerRehab(player.id)}
                      className={`px-3.5 py-1.5 rounded-sm font-display font-bold uppercase text-xs border-2 transition ${
                        canRehab
                          ? 'bg-[#15803d] hover:bg-[#16a34a] text-white border-[#0c120f] shadow-[2px_2px_0_#0c120f] cursor-pointer'
                          : 'bg-[#cbd5e1] text-[#64748b] border-[#94a3b8] cursor-not-allowed'
                      }`}
                    >
                      {isCampaignOver
                        ? tr(language, 'Season Over', 'Temporada cerrada', 'シーズン終了')
                        : halftimeState
                        ? tr(language, 'In Halftime', 'En descanso', 'ハーフタイム中')
                        : alreadyRehabbedThisWeek
                        ? tr(language, 'Treated This Wk', 'Tratada esta sem.', '今週治療済み')
                        : team.funds >= 800
                        ? tr(language, 'Treat (¥800)', 'Tratar (¥800)', '治療する (¥800)')
                        : tr(language, 'Need ¥800', 'Falta ¥800', '¥800不足')}
                    </button>
                  </div>
                );
              })()}

              {player.isCaptain && player.captainStats && (
                <div className="p-3 rounded-sm border-2 bg-[#fef3c7] border-[#d97706] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#92400e] flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5" />
                    {tr(language, 'Captain Aura', 'Aura de capitana', 'キャプテンオーラ')}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {(
                      [
                        [tr(language, 'Confidence', 'Confianza', '自信'), player.captainStats.confidence],
                        [tr(language, 'Passion', 'Pasión', '情熱'), player.captainStats.passion],
                        [tr(language, 'Charisma', 'Carisma', 'カリスマ'), player.captainStats.charisma],
                      ] as const
                    ).map(([label, val]) => {
                      const g = getStatLetterGrade(val);
                      return (
                        <span
                          key={label}
                          title={`${label}: ${Math.round(val)}/100`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#1e1b18] border border-[#0c120f] text-[#f4efe6] font-semibold"
                        >
                          <span>{label}</span>
                          <span
                            className={`px-1.5 py-0.2 rounded-sm text-[11px] border ${g.badgeClass}`}
                          >
                            {g.grade}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              <details className="group rounded-sm bg-[#36302b] border-2 border-[#0c120f] p-3 text-[#f4efe6]">
                <summary className="cursor-pointer list-none flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-[#d8cfc4] hover:text-[#fde68a]">
                  <span>
                    {tr(
                      language,
                      'Detailed Attributes & Status',
                      'Atributos detallados y estado',
                      '詳細ステータス・コンディション'
                    )}
                  </span>
                  <span className="text-xs text-[#b5aba0] group-open:rotate-180 transition-transform">
                    ▼
                  </span>
                </summary>

                <div className="pt-3.5 space-y-3.5 mt-2.5 border-t border-[#524942]">
                  {isGoalkeeperPlayer(player) ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
                      <StatProgressBar
                        label={tr(language, 'Reflexes (GK)', 'Reflejos (ARQ)', '反応速度 (GK)')}
                        value={player.attributes.reflexes}
                        colorClass="bg-amber-400"
                      />
                      <StatProgressBar
                        label={tr(language, 'Handling (GK)', 'Manos (ARQ)', 'ハンドリング (GK)')}
                        value={player.attributes.handling}
                        colorClass="bg-sky-400"
                      />
                      <StatProgressBar
                        label={tr(language, 'Positioning (GK)', 'Ubicación (ARQ)', 'ポジショニング (GK)')}
                        value={player.attributes.positioning}
                        colorClass="bg-emerald-400"
                      />
                      <StatProgressBar
                        label={tr(language, 'Aerial Command (GK)', 'Juego aéreo (ARQ)', 'ハイボール処理 (GK)')}
                        value={player.attributes.aerial}
                        colorClass="bg-indigo-400"
                      />
                      <StatProgressBar
                        label={tr(language, 'Match Form', 'Forma', 'コンディション')}
                        value={player.form}
                        colorClass="bg-teal-400"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
                      <StatProgressBar
                        label={tr(language, 'Pace', 'Ritmo', 'スピード')}
                        value={player.attributes.pace}
                        colorClass="bg-sky-400"
                      />
                      <StatProgressBar
                        label={tr(language, 'Shooting', 'Tiro', 'シュート')}
                        value={player.attributes.shooting}
                        colorClass="bg-rose-400"
                      />
                      <StatProgressBar
                        label={tr(language, 'Passing', 'Pase', 'パス')}
                        value={player.attributes.passing}
                        colorClass="bg-emerald-400"
                      />
                      <StatProgressBar
                        label={tr(language, 'Defending', 'Defensa', 'ディフェンス')}
                        value={player.attributes.defending}
                        colorClass="bg-indigo-400"
                      />
                      <StatProgressBar
                        label={tr(language, 'Physical', 'Físico', 'フィジカル')}
                        value={player.attributes.physical}
                        colorClass="bg-amber-400"
                      />
                      <StatProgressBar
                        label={tr(language, 'Match Form', 'Forma', 'コンディション')}
                        value={player.form}
                        colorClass="bg-teal-400"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-3 border-t border-[#524942]">
                    <StatProgressBar
                      label={tr(language, 'Stamina', 'Resistencia', 'スタミナ')}
                      value={player.status.stamina}
                      colorClass="bg-emerald-400"
                    />
                    <StatProgressBar
                      label={tr(language, 'Stress', 'Estrés', 'ストレス')}
                      value={player.status.stress}
                      colorClass={
                        player.status.stress > 80
                          ? 'bg-rose-500'
                          : player.status.stress > 55
                          ? 'bg-amber-400'
                          : 'bg-teal-400'
                      }
                    />
                    <StatProgressBar
                      label={tr(language, 'Morale', 'Moral', 'モチベーション')}
                      value={player.status.morale}
                      colorClass="bg-purple-400"
                    />
                  </div>

                  {!player.isCaptain && player.captainStats && (
                    <div className="pt-3 border-t border-[#524942] space-y-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#b5aba0] block">
                        {tr(language, 'Potential Captaincy Aura', 'Aura potencial de capitana', 'キャプテン適正オーラ')}
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <StatProgressBar
                          label={tr(language, 'Confidence', 'Confianza', '自信')}
                          value={player.captainStats.confidence}
                          colorClass="bg-emerald-400"
                        />
                        <StatProgressBar
                          label={tr(language, 'Passion', 'Pasión', '情熱')}
                          value={player.captainStats.passion}
                          colorClass="bg-sky-400"
                        />
                        <StatProgressBar
                          label={tr(language, 'Charisma', 'Carisma', 'カリスマ')}
                          value={player.captainStats.charisma}
                          colorClass="bg-purple-400"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </details>
            </div>
          );
        })}
      </div>
    </div>
  );
}

