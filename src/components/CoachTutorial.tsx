import { useEffect } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Check,
  Crown,
  Flame,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Shield,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { useCoachTips, type GuideTabId } from '../CoachTipsContext';
import { tr, useLanguage } from '../i18n';

export function CoachTipBanner({
  hintId,
  title,
  body,
  tone = 'emerald',
  guideSection,
  actionLabel,
  onAction,
  hidden = false,
}: {
  hintId: string;
  title: string;
  body: string;
  tone?: 'emerald' | 'amber' | 'sky';
  guideSection?: GuideTabId;
  actionLabel?: string;
  onAction?: () => void;
  hidden?: boolean;
}) {
  const { language } = useLanguage();
  const { shouldShowHint, dismissHint, setTipsEnabled, openGuide } =
    useCoachTips();

  if (hidden || !shouldShowHint(hintId)) {
    return null;
  }

  const toneClasses =
    tone === 'amber'
      ? {
          wrap: 'bg-[#fef3c7] border-2 border-[#161e29] shadow-[3px_3px_0_#0c120f] text-[#161e29]',
          badge: 'bg-[#e11d48] text-white border-[#161e29]',
          icon: 'text-[#e11d48]',
        }
      : tone === 'sky'
      ? {
          wrap: 'bg-[#e0f2fe] border-2 border-[#161e29] shadow-[3px_3px_0_#0c120f] text-[#161e29]',
          badge: 'bg-[#161e29] text-[#fde68a] border-[#161e29]',
          icon: 'text-[#0284c7]',
        }
      : {
          wrap: 'bg-[#f5f0e6] border-2 border-[#161e29] shadow-[3px_3px_0_#0c120f] text-[#161e29]',
          badge: 'bg-[#15803d] text-white border-[#161e29]',
          icon: 'text-[#15803d]',
        };

  return (
    <div
      role="region"
      aria-label={`${tr(language, 'Coach Tip', 'Consejo del Míster', 'ミスターのヒント')}: ${title}`}
      className={`rounded px-4 py-2 flex flex-wrap items-center justify-between gap-2.5 text-xs ${toneClasses.wrap}`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {tone === 'amber' ? (
          <AlertTriangle
            className={`w-3.5 h-3.5 shrink-0 ${toneClasses.icon}`}
          />
        ) : (
          <Lightbulb className={`w-3.5 h-3.5 shrink-0 ${toneClasses.icon}`} />
        )}
        <span
          className={`font-mono px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border shrink-0 ${toneClasses.badge}`}
        >
          {tr(language, 'NOTE', 'NOTA', 'メモ')}
        </span>
        <p className="text-[#334155] font-medium truncate sm:whitespace-normal">
          <strong className="font-display text-[#161e29]">{title}:</strong> {body}
        </p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="font-mono px-2.5 py-1 rounded-sm bg-[#ebe3d3] hover:bg-white border border-[#161e29] text-[11px] font-bold text-[#161e29] transition cursor-pointer"
          >
            {actionLabel}
          </button>
        )}
        {guideSection && (
          <button
            type="button"
            onClick={() => openGuide(guideSection)}
            title={tr(language, 'Open Field Manual', 'Abrir Manual de Campo', '監督マニュアルを開く')}
            className="font-mono px-2.5 py-1 rounded-sm bg-white hover:bg-[#fde68a] border border-[#161e29] text-[11px] font-bold text-[#161e29] transition cursor-pointer flex items-center gap-1"
          >
            <BookOpen className="w-3 h-3" />
            {tr(language, 'Guide', 'Guía', 'ガイド')}
          </button>
        )}
        <button
          type="button"
          onClick={() => dismissHint(hintId)}
          className="font-mono px-2.5 py-1 rounded-sm bg-[#161e29] hover:bg-[#243040] border border-[#0c120f] text-[11px] font-bold text-[#fde68a] transition cursor-pointer flex items-center gap-1"
        >
          <Check className="w-3 h-3" />
          {tr(language, 'Got it', 'Entendido', '了解')}
        </button>
        <button
          type="button"
          onClick={() => setTipsEnabled(false)}
          className="text-[11px] text-[#475569] hover:text-[#161e29] underline cursor-pointer px-1 font-semibold"
          title={tr(
            language,
            'Hide all coach tips (re-enable anytime in Guide)',
            'Ocultar todos los consejos (puedes reactivarlos en la Guía)',
            'すべてのヒントを非表示（ガイドからいつでも再表示可能）'
          )}
        >
          {tr(language, 'Hide', 'Ocultar', '非表示')}
        </button>
      </div>
    </div>
  );
}

export function ManualLinkButton({
  section,
  label,
}: {
  section: GuideTabId;
  label: string;
}) {
  const { openGuide } = useCoachTips();
  return (
    <button
      type="button"
      onClick={() => openGuide(section)}
      className="font-mono inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-[#f5f0e6] hover:bg-[#fde68a] border border-[#161e29] text-[11px] font-bold text-[#161e29] transition cursor-pointer"
    >
      <HelpCircle className="w-3 h-3 text-[#15803d]" />
      {label}
    </button>
  );
}

const GUIDE_TABS: {
  id: GuideTabId;
  label: string;
  labelEs: string;
  labelJa: string;
  icon: typeof Calendar;
}[] = [
  { id: 'loop', label: 'Weekly Loop', labelEs: 'Ciclo semanal', labelJa: '週間サイクル', icon: Calendar },
  { id: 'tactics', label: 'Tactics & Scout', labelEs: 'Táctica y Análisis', labelJa: '戦術と偵察', icon: Swords },
  { id: 'energy', label: 'Energy & Captain', labelEs: 'Energía y Capitana', labelJa: '体力とキャプテン', icon: Flame },
  { id: 'season', label: '12-Week Season', labelEs: 'Temporada (12 Sem.)', labelJa: '12週間シーズン', icon: Trophy },
];

export function FieldManualModal() {
  const { language } = useLanguage();
  const {
    isGuideOpen,
    guideSection,
    setGuideSection,
    closeGuide,
    tipsEnabled,
    setTipsEnabled,
    resetHints,
    dismissedIds,
  } = useCoachTips();

  useEffect(() => {
    if (!isGuideOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeGuide();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGuideOpen, closeGuide]);

  if (!isGuideOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#14110f]/90"
      role="dialog"
      aria-modal="true"
      aria-labelledby="field-manual-title"
      onClick={closeGuide}
    >
      <div
        className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded bg-[#2b2724] border-2 border-[#0c120f] shadow-[6px_6px_0_#14110f] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-3.5 py-3 sm:px-5 sm:py-4 border-b-2 border-[#0c120f] flex items-center justify-between gap-2.5 sm:gap-3 bg-[#1e1b18]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-sm bg-[#fde68a] border border-[#0c120f] text-[#161e29]">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="field-manual-title"
                className="font-display text-lg font-black uppercase text-[#f4efe6] leading-tight"
              >
                {tr(language, "Manager's Field Manual", 'Manual de Campo del Míster', 'ミスターの監督マニュアル')}
              </h2>
              <p className="font-mono text-[11px] text-[#d8cfc4]">
                {tr(
                  language,
                  '5-A-SIDE TACTICS, TRAINING & 12-WEEK SURVIVAL RULES',
                  'TÁCTICA 5v5, ENTRENAMIENTO Y REGLAS DE LAS 12 SEMANAS',
                  '5人制戦術・トレーニング・12週間サバイバル規定'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeGuide}
            aria-label={tr(language, 'Close Field Manual', 'Cerrar Manual de Campo', '監督マニュアルを閉じる')}
            className="p-2 rounded-sm bg-[#61584f] hover:bg-[#4a423b] border border-[#0c120f] text-[#f4efe6] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-3 sm:px-5 pt-2.5 sm:pt-3 border-b-2 border-[#0c120f] flex flex-nowrap sm:flex-wrap overflow-x-auto gap-1.5 bg-[#1e1b18] shrink-0">
          {GUIDE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = guideSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGuideSection(tab.id)}
                className={`font-mono flex items-center gap-1.5 px-3 py-2 rounded-t-sm text-xs font-bold border-2 border-b-0 transition cursor-pointer ${
                  active
                    ? 'bg-[#f5f0e6] text-[#161e29] border-[#0c120f]'
                    : 'bg-[#2b2724] text-[#d8cfc4] hover:text-white border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tr(language, tab.label, tab.labelEs, tab.labelJa)}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs text-[#d8cfc4] leading-relaxed bg-[#2b2724]">
          {guideSection === 'loop' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded bg-[#f5f0e6] border-2 border-[#0c120f] text-[#161e29] space-y-1.5 shadow-[2px_2px_0_#0c120f]">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#15803d] block">
                    {tr(language, 'STEP 1 • 3 MON–FRI TRAINING SLOTS', 'PASO 1 • 3 TURNOS LUN–VIE', 'ステップ1 • 月〜金の3練習枠')}
                  </span>
                  <p className="font-display font-bold text-[#161e29]">
                    {tr(
                      language,
                      'Complete 3 Training or Recovery Slots (Mon–Tue, Wed–Thu, Fri Prep).',
                      'Completa 3 turnos de entrenamiento o recuperación (lun–mar, mié–jue, vie).',
                      '練習またはリカバリーを3枠実施（月・火、水・木、金・土）。'
                    )}
                  </p>
                  <p className="text-[#475569]">
                    {language === 'ja' ? (
                      <>
                        毎週月曜日に2つのメニューに<strong>週間スポットライト</strong>が付きます（週1回獲得）。練習と休養のバランスが重要で、同じ練習ばかり繰り返すと次の相手に対して他のゾーンが手薄になります。
                      </>
                    ) : language === 'es' ? (
                      <>
                        Cada lunes salen 2 sesiones con <strong>Destacado semanal</strong> (se reclaman una vez por semana). Equilibra práctica y recuperación; repetir siempre lo mismo deja otras zonas débiles ante el rival.
                      </>
                    ) : (
                      <>
                        Each Monday, 2 camps roll <strong>Weekly Spotlights</strong> (claimed once per week). Balance drills and Recovery sessions—spamming one drill leaves other zones weak against upcoming opponents.
                      </>
                    )}
                  </p>
                </div>

                <div className="p-3.5 rounded bg-[#fef3c7] border-2 border-[#0c120f] text-[#161e29] space-y-1.5 shadow-[2px_2px_0_#0c120f]">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#92400e] block">
                    {tr(language, 'STEP 2 • SUNDAY 5v5', 'PASO 2 • DOMINGO 5v5', 'ステップ2 • 日曜 5v5')}
                  </span>
                  <p className="font-display font-bold text-[#161e29]">
                    {tr(
                      language,
                      'Scout, set Formation & Tactic, then Kick Off.',
                      'Analiza al rival, ajusta formación y táctica, y sal a jugar.',
                      '相手を偵察し、陣形と戦術を決めてキックオフ。'
                    )}
                  </p>
                  <p className="text-[#475569]">
                    {language === 'ja' ? (
                      <>
                        試合は<strong>ハーフタイム（45&apos;）</strong>で一時停止し、相手の布陣に合わせて戦術を調整してから後半終了・勝ち点・入場料収入へと進みます。
                      </>
                    ) : language === 'es' ? (
                      <>
                        Los partidos se pausan en el <strong>entretiempo (45&apos;)</strong> para que ajustes tu esquema antes del silbato final, los puntos de liga y la taquilla.
                      </>
                    ) : (
                      <>
                        Matches pause at <strong>45&apos; Halftime</strong> so you can adapt to the opponent&apos;s setup before the final whistle awards League Points and gate money.
                      </>
                    )}
                  </p>
                </div>

                <div className="p-3.5 rounded bg-[#1e1b18] border-2 border-[#0c120f] text-[#f4efe6] space-y-1.5 shadow-[2px_2px_0_#0c120f]">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#fde68a] block">
                    {tr(language, 'STEP 3 • ADVANCE WEEK', 'PASO 3 • AVANZAR SEMANA', 'ステップ3 • 次の週へ')}
                  </span>
                  <p className="font-display font-bold text-[#f4efe6]">
                    {tr(
                      language,
                      'Review reports, upgrade Club Facilities, move on.',
                      'Revisa informes, mejora las instalaciones y sigue.',
                      'レポートを確認し、クラブ施設を強化して次週へ。'
                    )}
                  </p>
                  <p className="text-[#d8cfc4]">
                    {tr(
                      language,
                      'After full-time, advance to Monday to collect gate payouts, upkeep, and check the next league opponent.',
                      'Tras el pitazo final, avanza al lunes para cobrar recaudación, pagar mantenimiento y ver al próximo rival.',
                      '試合終了後は月曜日へ進み、入場料収入や維持費の精算、次の対戦相手の確認を行います。'
                    )}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded bg-[#1e1b18] border-2 border-[#0c120f] space-y-1.5">
                <h3 className="font-display text-xs font-bold text-[#fde68a] uppercase tracking-wider">
                  {tr(language, 'Weekly Cash Flow Tip', 'Consejo de economía semanal', '週間資金繰りのコツ')}
                </h3>
                <p>
                  {tr(
                    language,
                    "You earn gate prizes every Sunday plus a weekly sponsor stipend (scales with Reputation & Supporters), while paying squad wages and facility upkeep. Don't hoard all your budget until Week 10—buying Tier-1/Tier-2 facilities early returns stats, stamina, and match bonuses every week.",
                    'Ganas premios por taquilla cada domingo más un aporte semanal de patrocinio (sube con Reputación e Hinchas), mientras pagas viáticos y mantenimiento. No guardes todo el presupuesto hasta el final: comprar instalaciones tempranas rinde stats, energía y bonos todas las semanas.',
                    '毎週日曜の賞金・入場料と、評判やサポーター数に応じたスポンサー収入を得ながら、選手給与と施設維持費を支払います。第10週まで資金を溜め込まず、序盤にTier1・Tier2施設を導入すると能力・体力・試合ボーナスが毎週返ってきます。'
                  )}
                </p>
              </div>
            </div>
          )}

          {guideSection === 'tactics' && (
            <div className="space-y-4">
              <div className="p-4 rounded bg-[#1e1b18] border-2 border-[#0c120f] space-y-3">
                <h3 className="font-display text-xs font-bold text-[#f4efe6] uppercase tracking-wider flex items-center gap-1.5">
                  <Swords className="w-3.5 h-3.5 text-[#fde68a]" />
                  {tr(language, 'Tactical Counter Triangle', 'Triángulo de ventajas tácticas', '戦術三すくみ')}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-sm bg-[#ffe4e6] border-2 border-[#0c120f] text-[#161e29]">
                    <div className="font-display font-bold text-[#9f1239]">
                      {tr(language, 'Attacking > Balanced', 'Ofensiva > Equilibrada', '攻撃的 ＞ バランス')}
                    </div>
                    <p className="text-[#334155] mt-1">
                      {tr(
                        language,
                        '+6% Attack, +2% Defense edge by overloading disciplined lines.',
                        '+6% Ataque y +2% Defensa sobrecargando líneas ordenadas.',
                        '整然とした守備ラインに人数をかけて突破（攻撃+6%・守備+2%）。'
                      )}
                    </p>
                  </div>
                  <div className="p-3 rounded-sm bg-[#eef2ff] border-2 border-[#0c120f] text-[#161e29]">
                    <div className="font-display font-bold text-[#3730a3]">
                      {tr(language, 'Counter > Attacking', 'Contragolpe > Ofensiva', 'カウンター ＞ 攻撃的')}
                    </div>
                    <p className="text-[#334155] mt-1">
                      {tr(
                        language,
                        '+7% Attack, +4% Defense edge by punishing high pressing lanes.',
                        '+7% Ataque y +4% Defensa castigando espacios tras la presión alta.',
                        'ハイプレスの裏のスペースを突く（攻撃+7%・守備+4%）。'
                      )}
                    </p>
                  </div>
                  <div className="p-3 rounded-sm bg-[#dcfce7] border-2 border-[#0c120f] text-[#161e29]">
                    <div className="font-display font-bold text-[#166534]">
                      {tr(language, 'Balanced > Counter', 'Equilibrada > Contragolpe', 'バランス ＞ カウンター')}
                    </div>
                    <p className="text-[#334155] mt-1">
                      {tr(
                        language,
                        '+5% Attack, +5% Defense edge by starving counterattack space.',
                        '+5% Ataque y +5% Defensa cerrando carriles de contra.',
                        'カウンターの走路を塞いで封じる（攻撃+5%・守備+5%）。'
                      )}
                    </p>
                  </div>
                </div>
                <p className="text-[#d8cfc4]">
                  {language === 'ja' ? (
                    <>
                      同戦術同士のミラー戦は補正0%、不利な側を選ぶと<strong className="text-[#fecdd3]">攻撃・守備 -4%</strong>のペナルティを受けます。
                    </>
                  ) : language === 'es' ? (
                    <>
                      Los cruces espejo dan 0% de bono, y elegir el lado contrario del triángulo aplica <strong className="text-[#fecdd3]">-4% en Ataque y Defensa</strong>.
                    </>
                  ) : (
                    <>
                      Mirror matchups grant 0% bonus, while picking the wrong side of the triangle gives a <strong className="text-[#fecdd3]">-4% Attack &amp; Defense</strong> penalty.
                    </>
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded bg-[#f5f0e6] border-2 border-[#0c120f] text-[#161e29] space-y-1.5">
                  <h4 className="font-display font-bold text-[#161e29]">
                    {tr(language, 'Scouting (¥400) & Pre-Match Prep', 'Espionaje (¥400) y Prep. Previa', '偵察 (¥400) と試合前対策')}
                  </h4>
                  <p className="text-[#475569]">
                    {language === 'ja' ? (
                      <>
                        偵察するとキックオフ前に相手の戦術・陣形・各ゾーン評価・監督パークが判明します。強敵との一戦前には1試合限定の<strong>試合前対策</strong>ブーストも購入できます。
                      </>
                    ) : language === 'es' ? (
                      <>
                        Espiar revela táctica, formación, zonas y ventaja del DT rival antes del partido. También puedes comprar una mejora de <strong>Prep. Previa</strong> de un partido antes de cruces bravos.
                      </>
                    ) : (
                      <>
                        Scouting unlocks the opponent&apos;s Tactic, Formation, Zone Ratings, and any Boss Perk before kickoff. You can also buy a 1-match <strong>Pre-Match Prep</strong> boost right before difficult fixtures.
                      </>
                    )}
                  </p>
                </div>

                <div className="p-3.5 rounded bg-[#f5f0e6] border-2 border-[#0c120f] text-[#161e29] space-y-1.5">
                  <h4 className="font-display font-bold text-[#161e29]">
                    {tr(language, "45' Halftime & Captain Rally", "Entretiempo 45' y Arenga de Capitana", "45' ハーフタイムとキャプテンの鼓舞")}
                  </h4>
                  <p className="text-[#475569]">
                    {language === 'ja' ? (
                      <>
                        ハーフタイムにはゾーン別の勝敗と相手の修正戦術を確認できます。戦術や陣形を自由に切り替えるか、<strong>キャプテンの鼓舞</strong>（<strong>体力 -8</strong>）で後半の反撃を狙いましょう。
                      </>
                    ) : language === 'es' ? (
                      <>
                        En el descanso ves los duelos por zona y el ajuste rival. Cambia de táctica o dibujo libremente, o usa <strong>Arenga de Capitana</strong> (<strong>-8 Energía</strong>) para remontar el segundo tiempo.
                      </>
                    ) : (
                      <>
                        At halftime you see live zone battles and the opponent&apos;s adapted tactic. Switch tactic or shape freely, or use <strong>Captain Rally</strong> (<strong>-8 Squad Energy</strong>) for a big second-half surge when chasing a result.
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {guideSection === 'energy' && (
            <div className="space-y-4">
              <div className="p-4 rounded bg-[#1e1b18] border-2 border-[#0c120f] space-y-2.5">
                <h3 className="font-display text-xs font-bold text-[#f4efe6] uppercase tracking-wider flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#fde68a]" />
                  {tr(language, 'Squad Energy, Slumps & Match Penalties', 'Energía del equipo, bajones y penalizaciones', 'チーム体力・スランプ・試合ペナルティ')}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="p-2.5 rounded-sm bg-[#14532d] border border-[#22c55e]">
                    <div className="font-bold text-[#bbf7d0]">{tr(language, '75%+ Stamina', '75%+ Energía', '体力75%以上')}</div>
                    <div className="text-[11px] text-[#dcfce7]">
                      {tr(language, 'Peak / Fresh bonus', 'Bono Tope / Fresca', '絶好調・フレッシュ補正')}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-sm bg-[#451a03] border border-[#d97706]">
                    <div className="font-bold text-[#fde68a]">{tr(language, '52–63% Avg', '52–63% Prom.', '平均52〜63%')}</div>
                    <div className="text-[11px] text-[#fef3c7]">
                      {tr(language, 'Tired (-9% Match OVR)', 'Cansada (-9% MED partido)', '疲労（試合総合 -9%）')}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-sm bg-[#78350f] border border-[#f59e0b]">
                    <div className="font-bold text-[#fef3c7]">{tr(language, '36–51% Avg', '36–51% Prom.', '平均36〜51%')}</div>
                    <div className="text-[11px] text-[#fde68a]">
                      {tr(language, 'Fatigued (-18% OVR)', 'Fatigada (-18% MED)', '消耗（総合 -18%）')}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-sm bg-[#4c0519] border border-[#e11d48]">
                    <div className="font-bold text-[#fecdd3]">{tr(language, '<36% or <30% min', '<36% o <30% mín', '36%未満 / 最低30%未満')}</div>
                    <div className="text-[11px] text-[#ffe4e6]">
                      {tr(language, 'Exhausted (-32% OVR)', 'Agotada (-32% MED)', '限界（総合 -32%）')}
                    </div>
                  </div>
                </div>
                <p className="text-[#d8cfc4]">
                  {language === 'ja' ? (
                    <>
                      疲れている状態でハードな練習を行うと<strong>スランプリスク</strong>（成長半減＆ストレス蓄積）が上がり、数週間のケガに繋がる恐れがあります。<strong>全体リカバリー</strong>（体力+42・リスク0%・次戦フレッシュバウンス）やスポットライトを活用して約60%以上を保ちましょう。
                    </>
                  ) : language === 'es' ? (
                    <>
                      Entrenar intenso con jugadoras cansadas sube el <strong>riesgo de bajón</strong> (mitad de ganancia y estrés extra) y puede causar lesiones de varias semanas. Usa <strong>Recuperación del plantel</strong> (+42 Energía, 0% riesgo, Impulso Fresco) o los destacados para mantenerte sobre ~60%.
                    </>
                  ) : (
                    <>
                      Running intense camps when players are already tired increases <strong>Slump Risk</strong> (halved gains &amp; stress buildup) and can cause multi-week injuries. Use <strong>Full Squad Recovery</strong> (+42 Energy, 0% risk, next-match Fresh Bounce) or <strong>Cryo Pop-up</strong> spotlights to stay above ~60%.
                    </>
                  )}
                </p>
              </div>

              <div className="p-4 rounded bg-[#f5f0e6] border-2 border-[#0c120f] text-[#161e29] space-y-2">
                <h3 className="font-display text-xs font-bold text-[#161e29] uppercase tracking-wider flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-[#d97706]" />
                  {tr(language, 'Captain Aura & Player Traits', 'Aura de Capitana y Rasgos', 'キャプテンオーラと特性')}
                </h3>
                <ul className="space-y-1.5 list-disc list-inside text-[#334155]">
                  <li>
                    <strong className="text-[#161e29]">{tr(language, 'Confidence:', 'Confianza:', '自信：')}</strong>{' '}
                    {language === 'ja' ? (
                      <>週間練習キャンプでの能力上昇量をアップ（最大<strong>+25%</strong>）。</>
                    ) : language === 'es' ? (
                      <>Aumenta las ganancias semanales de entrenamiento del equipo (hasta <strong>+25%</strong>).</>
                    ) : (
                      <>Boosts weekly training camp stat gains for the squad (up to <strong>+25%</strong>).</>
                    )}
                  </li>
                  <li>
                    <strong className="text-[#161e29]">{tr(language, 'Passion:', 'Pasión:', '情熱：')}</strong>{' '}
                    {language === 'ja' ? (
                      <>練習時の体力消費を軽減（最大<strong>-30%</strong>）。</>
                    ) : language === 'es' ? (
                      <>Reduce el desgaste de energía al entrenar (hasta <strong>-30%</strong>).</>
                    ) : (
                      <>Cuts training stamina drain (up to <strong>-30%</strong>).</>
                    )}
                  </li>
                  <li>
                    <strong className="text-[#161e29]">{tr(language, 'Charisma:', 'Carisma:', 'カリスマ：')}</strong>{' '}
                    {language === 'ja' ? (
                      <>練習によるストレス増加とスランプリスクを抑制（最大<strong>-30%</strong>）。</>
                    ) : language === 'es' ? (
                      <>Baja el estrés y el riesgo de bajón en práctica (hasta <strong>-30%</strong>).</>
                    ) : (
                      <>Reduces stress gain &amp; camp slump risk (up to <strong>-30%</strong>).</>
                    )}
                  </li>
                  <li>
                    <strong className="text-[#161e29]">{tr(language, 'Preset Formation Roles & Traits:', 'Puestos fijos por formación y Rasgos:', '陣形ごとの固定役割と特性：')}</strong>{' '}
                    {language === 'ja' ? (
                      <>ポジションは選択した陣形に合わせて自動固定されます（1-2-2：DEFソフィア＆ナラ・FWDマラ＆ジョヴァンナ／1-1-2-1：DEFソフィア・MIDジョヴァンナ＆ナラ・FWDマラ／1-2-1-1：DEFソフィア＆ナラ・MIDジョヴァンナ・FWDマラ／1-1-1-2：DEFソフィア・MIDナラ・FWDジョヴァンナ＆マラ／GKは常にナスティア）。ジョヴァンナは副適性MID、ナラは副適性DEFを持ちます。能力やオーラが節目に達するとパッシブ<strong>特性</strong>が解放されます。</>
                    ) : language === 'es' ? (
                      <>Los puestos se asignan automáticamente según tu formación (Nastya siempre ARQ; Giovanna cubre MED de apoyo y Nara DEF de apoyo). Alcanzar hitos de stats y Aura desbloquea <strong>Rasgos</strong> pasivos.</>
                    ) : (
                      <>Starters lock automatically to preset formation roles (Nastya is always GK; Giovanna flexes MID at slightly reduced capability and Nara flexes DEF). Reaching stat &amp; Captain Aura milestones unlocks passive <strong>Traits</strong>.</>
                    )}
                  </li>
                </ul>
              </div>
            </div>
          )}

          {guideSection === 'season' && (
            <div className="space-y-4">
              <div className="p-4 rounded bg-[#1e1b18] border-2 border-[#0c120f] space-y-3">
                <h3 className="font-display text-xs font-bold text-[#f4efe6] uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#22c55e]" />
                  {tr(language, '12-Week Campaign Checkpoints', 'Hitos de la campaña (12 semanas)', '12週間シーズンの節目')}
                </h3>
                <div className="space-y-2">
                  <div className="p-3 rounded-sm bg-[#36302b] border border-[#524942] flex items-center justify-between gap-3">
                    <div>
                      <span className="font-bold text-[#f4efe6] block">
                        {tr(language, 'League Cutoff • End of Week 9', 'Corte de Liga • Fin de Semana 9', 'リーグ突破ライン • 第9週終了時')}
                      </span>
                      <span className="text-[#b5aba0]">
                        {tr(
                          language,
                          'Play all 9 League fixtures (Weeks 1–9). Finish Week 9 with 18+ League Points to qualify for the Knockout Tournament.',
                          'Juega los 9 partidos de liga (Semanas 1–9). Termina la Semana 9 con 18+ puntos para clasificar al Torneo.',
                          'リーグ全9試合（第1〜9週）を戦い、第9週終了時点で勝ち点18以上なら決勝トーナメント進出。'
                        )}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] px-2.5 py-1 rounded-sm bg-[#14532d] border border-[#22c55e] text-[#bbf7d0] font-bold shrink-0">
                      {tr(language, '18+ Pts Required', '18+ Pts req.', '勝ち点18以上')}
                    </span>
                  </div>

                  <div className="p-3 rounded-sm bg-[#36302b] border border-[#524942] flex items-center justify-between gap-3">
                    <div>
                      <span className="font-bold text-[#f4efe6] block">
                        {tr(language, 'Tournament Knockouts • Weeks 10–11', 'Llaves eliminatorias • Semanas 10–11', '決勝トーナメント • 第10〜11週')}
                      </span>
                      <span className="text-[#b5aba0]">
                        {tr(
                          language,
                          'Single-elimination Quarter-Final (Wk 10) & Semi-Final (Wk 11). Any defeat ends the run immediately.',
                          'Cuartos (Sem. 10) y Semifinal (Sem. 11) a partido único. Cualquier derrota termina la temporada al instante.',
                          '一発勝負の準々決勝（第10週）と準決勝（第11週）。敗れた時点で即シーズン終了。'
                        )}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] px-2.5 py-1 rounded-sm bg-[#fef3c7] border border-[#0c120f] text-[#92400e] font-bold shrink-0">
                      {tr(language, 'Win or Go Home', 'Ganar o salir', '負けたら終了')}
                    </span>
                  </div>

                  <div className="p-3 rounded-sm bg-[#36302b] border border-[#524942] flex items-center justify-between gap-3">
                    <div>
                      <span className="font-bold text-[#f4efe6] block">
                        {tr(language, 'Week 12 • Grand Masters Finale vs Kronstadt', 'Semana 12 • Gran Final de Maestros vs Kronstadt', '第12週 • グランドマスターズ決勝 vs クロンシュタット')}
                      </span>
                      <span className="text-[#b5aba0]">
                        {tr(
                          language,
                          'Knockout championship match (level scores go straight to penalty shootouts).',
                          'Final por el título (en caso de empate se define directo por penales).',
                          '優勝決定戦（同点の場合はそのままPK戦へ）。'
                        )}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] px-2.5 py-1 rounded-sm bg-[#e11d48] border border-[#0c120f] text-white font-bold shrink-0">
                      {tr(language, 'Title Match', 'Final', '決勝戦')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded bg-[#f5f0e6] border-2 border-[#0c120f] text-[#161e29] space-y-1.5">
                <h4 className="font-display font-bold text-[#161e29]">
                  {tr(language, 'Recommended Opening 3 Weeks', 'Primeras 3 semanas recomendadas', '序盤3週間のおすすめ進め方')}
                </h4>
                <p className="text-[#475569]">
                  {language === 'ja' ? (
                    <>
                      1) チーム画面で全スタメンが緑色の適正ポジションにいるか確認する。2) ¥400で相手を偵察し、有利な戦術を合わせる。3) 資金ができ次第、初期施設を導入し、体力が約60%を切ったらハードな練習とリカバリーを交互に組む。
                    </>
                  ) : language === 'es' ? (
                    <>
                      1) Revisa que todas las titulares estén en un rol verde/natural en el Plantel. 2) Espía al rival por ¥400 y elige la táctica que le gana. 3) Compra una instalación temprana apenas puedas y alterna entrenamientos intensos con Recuperación cuando la energía baje de ~60%.
                    </>
                  ) : (
                    <>
                      1) Check that every starter is in a green/natural role on the Squad sheet. 2) Scout opponents for ¥400 and match the counter tactic. 3) Buy an early facility like <strong>P.E. Conditioning &amp; Agility Room</strong> or <strong>Nurse’s Ice-Bath &amp; Taping Room</strong> as soon as funds allow, and alternate heavy training camps with Recovery whenever Squad Energy dips under ~60%.
                    </>
                  )}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t-2 border-[#0c120f] bg-[#1e1b18] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[#b5aba0]">
              {tr(language, 'Inline Coach Tips:', 'Consejos en pantalla:', '画面内ヒント:')}{' '}
              <strong
                className={tipsEnabled ? 'text-[#22c55e]' : 'text-[#d8cfc4]'}
              >
                {tipsEnabled
                  ? tr(language, 'Active', 'Activos', '有効')
                  : tr(language, 'Hidden', 'Ocultos', '非表示')}
              </strong>
              {dismissedIds.length > 0 && tipsEnabled
                ? ` (${dismissedIds.length} ${tr(language, 'dismissed', 'ocultados', '非表示済')})`
                : ''}
            </span>
            <button
              type="button"
              onClick={() => setTipsEnabled(!tipsEnabled)}
              className="px-2.5 py-1 rounded-sm bg-[#36302b] hover:bg-[#3d3630] border border-[#524942] text-[#f4efe6] font-semibold transition cursor-pointer"
            >
              {tipsEnabled
                ? tr(language, 'Mute Tips', 'Silenciar consejos', 'ヒントをミュート')
                : tr(language, 'Enable Tips', 'Activar consejos', 'ヒントを有効化')}
            </button>
            {(dismissedIds.length > 0 || !tipsEnabled) && (
              <button
                type="button"
                onClick={resetHints}
                className="px-2.5 py-1 rounded-sm bg-[#36302b] hover:bg-[#3d3630] border border-[#524942] text-[#bbf7d0] font-semibold transition cursor-pointer flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                {tr(language, 'Reset Tips', 'Reiniciar consejos', 'ヒントをリセット')}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={closeGuide}
            className="px-5 py-2 rounded-sm bg-[#15803d] hover:bg-[#16a34a] text-white font-display font-black uppercase tracking-wide border-2 border-[#0c120f] shadow-[2px_2px_0_#0c120f] transition cursor-pointer"
          >
            {tr(language, 'Back to Club', 'Volver al club', 'クラブに戻る')}
          </button>
        </div>
      </div>
    </div>
  );
}

