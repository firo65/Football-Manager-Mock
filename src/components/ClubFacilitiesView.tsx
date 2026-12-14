import { Building2 } from 'lucide-react';
import { localizeFacility, tr, useLanguage } from '../i18n';
import { FACILITY_CATALOG } from '../mockData';
import type {
  FacilityId,
  HalftimeMatchState,
  Team,
} from '../types';
import { CoachTipBanner } from './CoachTutorial';

export function ClubFacilitiesView({
  team,
  halftimeState,
  isCampaignOver,
  onUnlockFacility,
}: {
  team: Team;
  halftimeState: HalftimeMatchState | null;
  isCampaignOver: boolean;
  onUnlockFacility: (facilityId: FacilityId, cost: number) => void;
}) {
  const { language } = useLanguage();
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-display text-xl font-extrabold text-[#f4efe6]">
          {tr(language, 'Club Infrastructure', 'Infraestructura del club', 'クラブ施設')}
        </h2>
        <p className="text-sm text-[#ded6cc]">
          {tr(
            language,
            'Unlock Club Facilities for season-wide bonuses.',
            'Desbloquea instalaciones para sumar bonos toda la temporada.',
            'クラブ施設を解放してシーズン通期のボーナスを得よう。'
          )}
        </p>
      </div>

      {!isCampaignOver && (
        <CoachTipBanner
          hintId="hint_club_facilities"
          title={tr(
            language,
            'Early Facilities Pay Off',
            'Invertir temprano rinde',
            '早めの設備投資が鍵'
          )}
          body={tr(
            language,
            'Early P.E. Conditioning & Ice-Bath upgrades reduce drain and slump risk every week from kickoff to Nationals.',
            'Mejorar pronto el gimnasio y la enfermería reduce el desgaste y el riesgo de bajón cada semana hasta Nacionales.',
            '序盤に体育フィジカルとアイスバスを強化すると、開幕から全国大会まで毎週の消耗とスランプのリスクを抑えられます。'
          )}
          guideSection="season"
        />
      )}

      <div className="bg-[#f5f0e6] border-[1.5px] border-[#161e29] rounded-md p-3.5 sm:p-5 space-y-3 shadow-[3px_3px_0_#0c120f] text-[#161e29]">
        <div className="flex items-center justify-between pb-2 border-b border-[#161e29]/15">
          <h3 className="font-display text-base font-extrabold text-[#161e29] flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#15803d]" />
            {tr(language, 'Club Facilities', 'Instalaciones del club', 'クラブ施設')}
          </h3>
          <span className="text-xs tabular-nums font-bold text-[#161e29]">
            {tr(language, 'Budget:', 'Presupuesto:', '予算:')} ¥{team.funds.toLocaleString()}
          </span>
        </div>

        <div className="divide-y divide-[#161e29]/12 sm:max-h-[26rem] sm:overflow-y-auto sm:pr-1">
          {FACILITY_CATALOG.map((fac) => {
            const isUnlocked = team.unlockedFacilities.includes(fac.id);
            const canAfford = team.funds >= fac.cost;
            const loc = localizeFacility(fac, language);
            return (
              <div
                key={fac.id}
                title={loc.description}
                className={`py-3 px-2 first:pt-1 last:pb-1 flex items-center justify-between gap-3 rounded ${
                  isUnlocked ? 'bg-[#dcfce7]/55' : ''
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-sm font-display font-bold text-[#161e29] flex items-center gap-2 flex-wrap">
                    <span>{loc.name}</span>
                    {isUnlocked && (
                      <span className="text-xs font-bold text-[#15803d]">
                        ✓ {tr(language, 'Active', 'Activo', '稼働中')}
                      </span>
                    )}
                  </p>
                  <p className="text-xs font-medium text-[#166534]">{loc.perkSummary}</p>
                  <p className="text-xs tabular-nums text-[#475569]">
                    {tr(language, 'Upkeep', 'Mant.', '維持費')} ¥{fac.weeklyUpkeep}/
                    {tr(language, 'wk', 'sem', '週')}
                  </p>
                </div>
                {!isUnlocked && (
                  <button
                    type="button"
                    disabled={
                      !canAfford || Boolean(halftimeState) || isCampaignOver
                    }
                    onClick={() => onUnlockFacility(fac.id, fac.cost)}
                    className={`shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-md text-xs font-bold tabular-nums border transition-[background-color,transform] duration-150 ease-out ${
                      canAfford && !halftimeState && !isCampaignOver
                        ? 'bg-[#fde68a] hover:bg-[#fcd34d] text-[#161e29] border-[#161e29] shadow-[1px_1px_0_#0c120f] cursor-pointer active:translate-y-px'
                        : 'bg-[#e2e8f0] text-[#64748b] border-[#cbd5e1] cursor-not-allowed'
                    }`}
                  >
                    ¥{fac.cost.toLocaleString()}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
