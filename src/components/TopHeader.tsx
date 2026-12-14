import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Building2, Check, ClipboardList, Disc3, Home, Menu, RotateCcw, Save, Settings, Volume2, VolumeX, X } from 'lucide-react';
import { useGameAudio } from '../audio/AudioContext';
import { audioEngine } from '../audio/audioEngine';
import { useCoachTips } from '../CoachTipsContext';
import { useGameSettings } from '../GameSettingsContext';
import { useViewportMode } from '../hooks/useViewportMode';
import { localizeMoodLabel, tr, useLanguage } from '../i18n';
import { WEEKLY_SLOT_LABELS, WEEKLY_TRAINING_SLOTS } from '../types';
import { ThemeSwitcher } from './ThemeSwitcher';
import { getUnifiedMoodPill } from './uiPrimitives';

export function TopHeader({
  teamName = 'Northstar',
  displayWeek,
  seasonLength,
  trainingSlotsUsed = 0,
  hasRunCampThisWeek = false,
  hasPlayedMatchThisWeek = false,
  funds,
  leaguePoints,
  avgStamina,
  avgStress,
  hasAffordableFacility,
  clubSpotlightEligible = false,
  activeDrawer,
  storyProgressLabel,
  isCampaignOver,
  onToggleDrawer,
  onOpenSaveModal,
  onOpenSettings,
  onOpenJukebox,
  onGoHome,
  onRestart,
}: {
  teamName?: string;
  displayWeek: number;
  seasonLength: number;
  trainingSlotsUsed?: number;
  hasRunCampThisWeek?: boolean;
  hasPlayedMatchThisWeek?: boolean;
  funds: number;
  leaguePoints: number;
  avgStamina: number;
  avgStress: number;
  hasAffordableFacility: boolean;
  clubSpotlightEligible?: boolean;
  activeDrawer: 'none' | 'club' | 'story';
  storyProgressLabel?: string;
  isCampaignOver: boolean;
  onToggleDrawer: (drawer: 'club' | 'story') => void;
  onOpenSaveModal?: () => void;
  onOpenSettings?: () => void;
  onOpenJukebox?: () => void;
  onGoHome?: () => void;
  onRestart: () => void;
}) {
  const { openGuide, shouldShowHint, dismissHint, setTipsEnabled, isGuideOpen } =
    useCoachTips();
  const { settings, setIsMuted } = useGameSettings();
  const { language } = useLanguage();
  const { manualTrackId } = useGameAudio();
  const { isPhonePortrait } = useViewportMode();
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const clubBtnRef = useRef<HTMLButtonElement | null>(null);
  const spotlightOpenBtnRef = useRef<HTMLButtonElement | null>(null);
  const didMountRef = useRef(false);
  const wasSpotlightOpenRef = useRef(false);

  const showClubUpgradeSpotlight =
    clubSpotlightEligible &&
    !isGuideOpen &&
    shouldShowHint('club_upgrade_spotlight');

  const handleDismissClubSpotlight = useCallback(() => {
    dismissHint('club_upgrade_spotlight');
    clubBtnRef.current?.focus();
  }, [dismissHint]);

  const handleOpenClubFromSpotlight = useCallback(() => {
    dismissHint('club_upgrade_spotlight');
    onToggleDrawer('club');
  }, [dismissHint, onToggleDrawer]);

  const handleTurnOffTutorialsFromSpotlight = useCallback(() => {
    setTipsEnabled(false);
    clubBtnRef.current?.focus();
  }, [setTipsEnabled]);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      wasSpotlightOpenRef.current = showClubUpgradeSpotlight;
      return;
    }
    if (showClubUpgradeSpotlight && !wasSpotlightOpenRef.current) {
      spotlightOpenBtnRef.current?.focus();
    }
    wasSpotlightOpenRef.current = showClubUpgradeSpotlight;
  }, [showClubUpgradeSpotlight]);

  useEffect(() => {
    if (!showClubUpgradeSpotlight) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        handleDismissClubSpotlight();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDismissClubSpotlight, showClubUpgradeSpotlight]);

  useEffect(() => {
    if (!confirmRestart) return;
    if (isCampaignOver) {
      setConfirmRestart(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmRestart(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmRestart, isCampaignOver]);
  const mood = getUnifiedMoodPill(avgStamina, avgStress, language);
  const clampedEnergy = Math.max(0, Math.min(100, Math.round(avgStamina)));
  const targetPts = displayWeek <= 9 ? 18 : null;
  const enSlotLabels = ['Mon–Tue', 'Wed–Thu', 'Fri–Sat'];
  const esSlotLabels = ['Lun–Mar', 'Mié–Jue', 'Vie–Sáb'];
  const jaSlotLabels = ['月・火', '水・木', '金・土'];
  const slotLabel =
    language === 'ja'
      ? jaSlotLabels[trainingSlotsUsed] ?? '準備'
      : language === 'es'
      ? esSlotLabels[trainingSlotsUsed] ?? 'Prep'
      : enSlotLabels[trainingSlotsUsed] ?? WEEKLY_SLOT_LABELS[trainingSlotsUsed] ?? 'Prep';
  const phaseLabel = hasPlayedMatchThisWeek
    ? tr(language, 'Post-match', 'Post-partido', '試合後')
    : hasRunCampThisWeek || trainingSlotsUsed >= WEEKLY_TRAINING_SLOTS
    ? tr(language, 'Sunday Match', 'Partido domingo', '日曜の試合')
    : `${slotLabel} (${trainingSlotsUsed + 1}/${WEEKLY_TRAINING_SLOTS})`;
  const targetTitle =
    displayWeek <= 9
      ? tr(
          language,
          'League Deadline: Reach 18+ PTS by Week 9 to qualify for Knockouts',
          'Meta de liga: suma 18+ PTS antes de la semana 9 para clasificar',
          'リーグ目標：第9週までに勝ち点18以上で決勝トーナメント進出'
        )
      : displayWeek === 10
      ? tr(
          language,
          'Knockout Quarter-Final: Win to Advance (Loss Eliminates)',
          'Cuartos de final: gana para avanzar (derrota elimina)',
          '準々決勝：勝利で進出（敗退で終了）'
        )
      : displayWeek === 11
      ? tr(
          language,
          'Knockout Semi-Final: Win to Reach Finale (Loss Eliminates)',
          'Semifinal: gana para llegar a la final (derrota elimina)',
          '準決勝：勝利で決勝へ（敗退で終了）'
        )
      : tr(language, 'Week 12 Grand Finale', 'Gran Final · Semana 12', '第12週 グランドファイナル');

  const shortPortraitPhase = hasPlayedMatchThisWeek
    ? tr(language, 'FT', 'FIN', '後')
    : hasRunCampThisWeek || trainingSlotsUsed >= WEEKLY_TRAINING_SLOTS
    ? tr(language, 'MATCH', 'JUEGO', '試合')
    : `${trainingSlotsUsed + 1}/${WEEKLY_TRAINING_SLOTS}`;

  if (isPhonePortrait) {
    return (
      <header
        className={`relative shrink-0 border-b border-[#0c120f] bg-[#161310]/95 backdrop-blur-md px-2.5 py-1.5 safe-p-top ${
          showClubUpgradeSpotlight || mobileMenuOpen ? 'z-50' : 'z-40'
        }`}
      >
        {showClubUpgradeSpotlight && (
          <div
            aria-hidden="true"
            onClick={handleDismissClubSpotlight}
            className="fixed inset-0 z-40 bg-[#0c120f]/82 animate-spotlight-backdrop"
          />
        )}
        <div className="flex items-center justify-between gap-2">
          {/* Left: Week + Compact Slot + PTS */}
          <div className="flex items-center gap-2 min-w-0 text-xs tabular-nums">
            <span className="whitespace-nowrap font-extrabold text-[#f4efe6]">
              W{String(displayWeek).padStart(2, '0')}
            </span>
            {!isCampaignOver && (
              <span
                className={`whitespace-nowrap font-semibold ${
                  hasPlayedMatchThisWeek
                    ? 'text-[#86efac]'
                    : hasRunCampThisWeek
                    ? 'text-[#fde68a]'
                    : 'text-[#c4bab0]'
                }`}
              >
                {shortPortraitPhase}
              </span>
            )}
            <span className="whitespace-nowrap font-semibold text-[#fde68a]">
              {targetPts ? `${leaguePoints}/${targetPts}` : `${leaguePoints}p`}
            </span>
          </div>

          {/* Center-Right: STA Mini Bar + Funds + Menu Button */}
          <div className="flex items-center gap-2.5 shrink-0 text-xs tabular-nums">
            <div className="flex items-center gap-1.5">
              <div className="w-8 h-1.5 rounded-full bg-[#2b2724] overflow-hidden">
                <div
                  className={`h-full transition-[width] duration-200 ease-out ${mood.barClass}`}
                  style={{ width: `${clampedEnergy}%` }}
                />
              </div>
              <span className="font-semibold text-[#ded6cc]">
                {clampedEnergy}%
              </span>
            </div>

            <span
              className={`whitespace-nowrap font-semibold ${
                funds < 0 ? 'text-[#fda4af]' : 'text-[#86efac]'
              }`}
            >
              ¥{funds.toLocaleString()}
            </span>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={tr(language, 'Open Menu', 'Abrir menú', 'メニューを開く')}
              aria-expanded={mobileMenuOpen}
              className="relative p-1.5 rounded-md bg-[#3d3630] hover:bg-[#4a423b] border border-[#524942] text-[#fde68a] cursor-pointer transition-[background-color] duration-150 ease-out"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              {hasAffordableFacility && !mobileMenuOpen && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#4ade80]"
                />
              )}
            </button>
          </div>
        </div>

        {/* Portrait Menu Sheet */}
        {mobileMenuOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 top-[44px] z-40 bg-black/55"
            />
            <div className="fixed right-2.5 top-[48px] z-50 w-64 max-h-[80dvh] overflow-y-auto rounded-lg bg-[#1e1b18] border-2 border-[#0c120f] shadow-[4px_6px_16px_rgba(0,0,0,0.7)] p-2.5 space-y-1.5 text-[#f4efe6]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (showClubUpgradeSpotlight) dismissHint('club_upgrade_spotlight');
                  onToggleDrawer('club');
                }}
                className="w-full min-h-[40px] px-3 py-2 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] flex items-center justify-between font-mono text-xs font-bold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#fde68a]" />
                  {tr(language, 'Club Facilities', 'Instalaciones del club', 'クラブ施設')}
                </span>
                {hasAffordableFacility && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4ade80] animate-pulse" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onToggleDrawer('story');
                }}
                className="w-full min-h-[40px] px-3 py-2 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] flex items-center justify-between font-mono text-xs font-bold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-[#fde68a]" />
                  {tr(language, 'Story Log', 'Historia', 'ストーリー')}
                </span>
                {storyProgressLabel && (
                  <span className="text-[10px] text-[#d8cfc4]">{storyProgressLabel}</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openGuide();
                }}
                className="w-full min-h-[40px] px-3 py-2 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] flex items-center gap-2 font-mono text-xs font-bold cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#fde68a]" />
                {tr(language, 'Coach Field Manual', 'Manual del Míster', 'コーチマニュアル')}
              </button>

              {onOpenSaveModal && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSaveModal();
                  }}
                  className="w-full min-h-[40px] px-3 py-2 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] flex items-center gap-2 font-mono text-xs font-bold cursor-pointer"
                >
                  <Save className="w-4 h-4 text-[#fde68a]" />
                  {tr(language, 'Save / Load', 'Guardar / Cargar', 'セーブ / ロード')}
                </button>
              )}

              <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#36302b]">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('ui_click');
                    setIsMuted(!settings.isMuted);
                  }}
                  className="min-h-[40px] px-2.5 py-2 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] flex items-center justify-center gap-1.5 font-mono text-[11px] font-bold cursor-pointer"
                >
                  {settings.isMuted ? (
                    <VolumeX className="w-4 h-4 text-[#fda4af]" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-[#86efac]" />
                  )}
                  {settings.isMuted
                    ? tr(language, 'Muted', 'Silencio', 'ミュート')
                    : tr(language, 'Sound', 'Sonido', '音声')}
                </button>

                {onOpenJukebox && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenJukebox();
                    }}
                    className="min-h-[40px] px-2.5 py-2 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] flex items-center justify-center gap-1.5 font-mono text-[11px] font-bold cursor-pointer text-[#fde68a]"
                  >
                    <Disc3 className="w-4 h-4" />
                    OST
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 px-2 py-1 rounded-md bg-[#2b2724] border border-[#524942]">
                <span className="font-mono text-[11px] font-bold text-[#d8cfc4]">
                  {tr(language, 'Theme', 'Tema', 'テーマ')}
                </span>
                <ThemeSwitcher variant="header" />
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#36302b]">
                {onOpenSettings && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="min-h-[40px] px-2.5 py-2 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] flex items-center justify-center gap-1.5 font-mono text-[11px] font-bold cursor-pointer"
                  >
                    <Settings className="w-4 h-4" />
                    {tr(language, 'Settings', 'Ajustes', '設定')}
                  </button>
                )}

                {onGoHome && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onGoHome();
                    }}
                    className="min-h-[40px] px-2.5 py-2 rounded-md bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] flex items-center justify-center gap-1.5 font-mono text-[11px] font-bold cursor-pointer"
                  >
                    <Home className="w-4 h-4" />
                    {tr(language, 'Home', 'Inicio', 'ホーム')}
                  </button>
                )}
              </div>

              {confirmRestart && !isCampaignOver ? (
                <div className="flex items-center gap-1.5 p-1.5 rounded-md bg-[#4c0519] border border-[#fb7185]">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmRestart(false);
                      setMobileMenuOpen(false);
                      onRestart();
                    }}
                    className="flex-1 min-h-[36px] rounded bg-[#e11d48] text-white font-mono text-[11px] font-bold uppercase cursor-pointer"
                  >
                    {tr(language, 'Confirm Restart', 'Confirmar', 'やり直す')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRestart(false)}
                    className="min-h-[36px] px-2.5 rounded bg-[#2b2724] text-[#f4efe6] font-mono text-[11px] font-bold uppercase cursor-pointer"
                  >
                    {tr(language, 'Cancel', 'No', '戻る')}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (isCampaignOver) {
                      setMobileMenuOpen(false);
                      onRestart();
                    } else {
                      setConfirmRestart(true);
                    }
                  }}
                  className="w-full min-h-[40px] px-3 py-2 rounded-md bg-[#3a161c] hover:bg-[#4c1d24] border border-[#fb7185]/50 flex items-center justify-center gap-1.5 font-mono text-[11px] font-bold text-[#fecdd3] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isCampaignOver
                    ? tr(language, 'New Season', 'Nueva temporada', '新シーズン')
                    : tr(language, 'Restart Campaign', 'Reiniciar campaña', '最初からやり直す')}
                </button>
              )}
            </div>
          </>
        )}
      </header>
    );
  }

  return (
    <header
      className={`sticky top-0 shrink-0 border-b border-[#524942]/60 bg-[#1e1b18] px-3 sm:px-5 py-2 ${
        showClubUpgradeSpotlight ? 'z-40' : 'z-30'
      }`}
    >
      {showClubUpgradeSpotlight && (
        <div
          aria-hidden="true"
          onClick={handleDismissClubSpotlight}
          className="fixed inset-0 z-40 bg-[#0c120f]/82 animate-spotlight-backdrop"
        />
      )}
      <div className="max-w-[1760px] mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Team + Week + Phase + Points (Plain typographic readouts) */}
        <div className="flex items-center gap-3 min-w-0 text-[13px] tabular-nums">
          <span
            title={teamName}
            className="font-display text-sm font-extrabold tracking-tight text-[#f4efe6] hidden xl:inline max-w-[200px] 2xl:max-w-[260px] truncate"
          >
            {teamName}
          </span>
          <span className="whitespace-nowrap font-bold text-[#f4efe6] xl:border-l xl:border-[#524942]/70 xl:pl-3">
            {tr(language, 'Week', 'Sem.', '第')} {displayWeek}/{seasonLength}
          </span>
          {!isCampaignOver && (
            <span
              className={`whitespace-nowrap font-semibold ${
                hasPlayedMatchThisWeek
                  ? 'text-[#86efac]'
                  : hasRunCampThisWeek
                  ? 'text-[#fde68a]'
                  : 'text-[#ded6cc]'
              }`}
            >
              {phaseLabel}
            </span>
          )}
          <span
            title={targetTitle}
            className="whitespace-nowrap font-bold text-[#fde68a] border-l border-[#524942]/70 pl-3 cursor-help"
          >
            {targetPts ? `${leaguePoints}/${targetPts} pts` : `${leaguePoints} pts`}
          </span>
        </div>

        {/* Center: Compact Squad Energy + Budget (Read-only telemetry) */}
        <div className="flex items-center gap-3 text-[13px] tabular-nums">
          <div
            title={`${tr(language, 'Squad Energy:', 'Energía del plantel:', 'チーム体力:')} ${clampedEnergy}% (${localizeMoodLabel(mood.label, language)})`}
            className="flex items-center gap-2"
          >
            <span className="text-xs font-medium text-[#c4bab0] shrink-0">
              {tr(language, 'Stamina', 'Energía', '体力')}
            </span>
            <div
              className="w-16 sm:w-20 xl:w-24 h-2 rounded-full bg-[#14110f] overflow-hidden"
              role="progressbar"
              aria-label="Squad Energy"
              aria-valuenow={clampedEnergy}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full transition-[width] duration-200 ease-out ${mood.barClass}`}
                style={{ width: `${clampedEnergy}%` }}
              />
            </div>
            <span className="font-semibold text-[#f4efe6] shrink-0">
              {clampedEnergy}%
            </span>
          </div>

          <span
            className={`whitespace-nowrap font-bold border-l border-[#524942]/70 pl-3 ${
              funds < 0 ? 'text-[#fda4af]' : 'text-[#86efac]'
            }`}
          >
            ¥{funds.toLocaleString()}
          </span>
        </div>

        {/* Right: Primary Drawers + Quiet Utility Icons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className={showClubUpgradeSpotlight ? 'relative z-50' : 'relative'}>
            <button
              ref={clubBtnRef}
              type="button"
              aria-pressed={activeDrawer === 'club'}
              onClick={() => {
                if (showClubUpgradeSpotlight) {
                  dismissHint('club_upgrade_spotlight');
                }
                onToggleDrawer('club');
              }}
              aria-describedby={
                showClubUpgradeSpotlight
                  ? 'club-upgrade-spotlight-title'
                  : undefined
              }
              className={`relative whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-bold transition-[background-color,border-color,color,transform] duration-150 ease-out cursor-pointer active:translate-y-px ${
                showClubUpgradeSpotlight
                  ? 'bg-[#4a423b] border-[#fde68a] text-[#fde68a] animate-club-spotlight-ring'
                  : activeDrawer === 'club'
                  ? 'bg-[#fde68a] border-[#161e29] text-[#161e29]'
                  : 'bg-[#2b2724] hover:bg-[#3d3630] border-[#524942] text-[#f4efe6]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span>{tr(language, 'Club', 'Club', 'クラブ')}</span>
              {hasAffordableFacility && (
                <span
                  aria-label="Upgrade affordable"
                  className="w-2 h-2 rounded-full bg-[#4ade80]"
                />
              )}
            </button>

            {showClubUpgradeSpotlight && (
              <div
                role="dialog"
                aria-modal="false"
                aria-labelledby="club-upgrade-spotlight-title"
                className="z-50 max-sm:fixed max-sm:left-3 max-sm:right-3 max-sm:top-24 sm:absolute sm:right-0 sm:top-full sm:mt-3 sm:w-80 rounded border-2 border-[#0c120f] bg-[#fef3c7] text-[#161e29] p-3.5 shadow-[4px_4px_0_#0c120f] animate-club-popover-in"
              >
                <span
                  aria-hidden="true"
                  className="hidden sm:block absolute -top-2 right-5 w-3.5 h-3.5 rotate-45 bg-[#fef3c7] border-l-2 border-t-2 border-[#0c120f]"
                />
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div>
                    <span className="inline-block font-mono text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-[#fde68a] border border-[#0c120f] text-[#161e29] mb-1">
                      {tr(language, 'Amelia · Club Advisor', 'Amelia · Asesora del club', 'アメリア・クラブ顧問')}
                    </span>
                    <h2
                      id="club-upgrade-spotlight-title"
                      className="font-display text-sm font-black tracking-tight text-[#161e29]"
                    >
                      {tr(language, 'Club Facility Upgrades', 'Mejoras del club', 'クラブ施設アップグレード')}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleDismissClubSpotlight}
                    aria-label={tr(language, 'Dismiss tip', 'Cerrar aviso', 'ヒントを閉じる')}
                    className="p-1 rounded-sm text-[#4a423b] hover:text-[#161e29] hover:bg-[#fde68a] transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-[#2b2724] mb-3">
                  {language === 'ja' ? (
                    <>
                      「初戦の勝利おめでとうございます、ミスター。賞金も入りましたし、ここから
                      <span className="font-bold">クラブ</span>を開いてコートや練習設備の恒久アップグレードを購入しましょう。」
                    </>
                  ) : language === 'es' ? (
                    <>
                      “Buen triunfo en el debut, Míster. Ya tenemos premio en caja.
                      Abra <span className="font-bold">Club</span> aquí para comprar
                      mejoras permanentes de cancha y práctica.”
                    </>
                  ) : (
                    <>
                      “Nice debut win, Míster! We finally have prize money in the
                      bank. Open <span className="font-bold">Club</span> here to buy
                      permanent court and training upgrades.”
                    </>
                  )}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleTurnOffTutorialsFromSpotlight}
                    className="font-mono text-[10px] font-bold text-[#64748b] hover:text-[#dc2626] underline cursor-pointer"
                  >
                    {tr(language, 'Turn off tutorials', 'Desactivar tutoriales', 'チュートリアルをオフ')}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDismissClubSpotlight}
                      className="px-2.5 py-1 rounded-sm border-2 border-[#0c120f] bg-[#f5f0e6] hover:bg-[#ebe3d3] text-xs font-bold text-[#161e29] transition cursor-pointer"
                    >
                      {tr(language, 'Got it', 'Entendido', '了解')}
                    </button>
                    <button
                      ref={spotlightOpenBtnRef}
                      type="button"
                      onClick={handleOpenClubFromSpotlight}
                      className="px-3 py-1 rounded-sm border-2 border-[#0c120f] bg-[#15803d] hover:bg-[#166534] text-xs font-black text-white shadow-[2px_2px_0_#0c120f] transition cursor-pointer active:translate-y-0.5"
                    >
                      {tr(language, 'Open Club', 'Abrir Club', 'クラブを開く')}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            aria-pressed={activeDrawer === 'story'}
            onClick={() => onToggleDrawer('story')}
            title={tr(language, 'Open Story Chapters', 'Abrir capítulos de historia', 'ストーリー一覧を開く')}
            className={`whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border font-bold text-xs transition-[background-color,border-color,color,transform] duration-150 ease-out cursor-pointer active:translate-y-px ${
              activeDrawer === 'story'
                ? 'bg-[#fde68a] border-[#161e29] text-[#161e29]'
                : 'bg-[#2b2724] hover:bg-[#3d3630] border-[#524942] text-[#f4efe6]'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5 shrink-0" />
            <span>{tr(language, 'Story', 'Historia', 'ストーリー')}</span>
            {storyProgressLabel && (
              <span
                className={`text-xs font-semibold tabular-nums opacity-80 ${
                  activeDrawer === 'story' ? 'text-[#161e29]' : 'text-[#c4bab0]'
                }`}
              >
                {storyProgressLabel}
              </span>
            )}
          </button>

          <div className="flex items-center gap-0.5 pl-1.5 ml-0.5 border-l border-[#524942]/60">
            <button
              type="button"
              onClick={() => openGuide()}
              title={tr(language, 'Field Manual', 'Manual del Club', '監督ガイド')}
              aria-label="Open Field Manual"
              className="whitespace-nowrap inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[#fde68a] hover:bg-[#3d3630] transition-[background-color] duration-150 ease-out cursor-pointer"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="hidden 2xl:inline text-xs font-semibold">
                {tr(language, 'Manual', 'Guía', 'ガイド')}
              </span>
            </button>

            {onOpenSaveModal && (
              <button
                type="button"
                onClick={onOpenSaveModal}
                title={tr(language, 'Save / Load Slots', 'Guardar / Cargar', 'セーブ / ロード')}
                aria-label="Save or Load Game"
                className="whitespace-nowrap inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[#ded6cc] hover:text-[#f4efe6] hover:bg-[#3d3630] transition-[background-color,color] duration-150 ease-out cursor-pointer"
              >
                <Save className="w-4 h-4 shrink-0" />
                <span className="hidden 2xl:inline text-xs font-semibold">
                  {tr(language, 'Save', 'Guardar', 'セーブ')}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('ui_click');
                setIsMuted(!settings.isMuted);
              }}
              title={
                settings.isMuted
                  ? tr(language, 'Unmute Audio', 'Activar audio', 'ミュート解除')
                  : tr(language, 'Mute Audio', 'Silenciar audio', 'ミュート')
              }
              aria-label={
                settings.isMuted
                  ? tr(language, 'Unmute Audio', 'Activar audio', 'ミュート解除')
                  : tr(language, 'Mute Audio', 'Silenciar audio', 'ミュート')
              }
              className={`p-1.5 rounded-md transition-[background-color,color] duration-150 ease-out cursor-pointer ${
                settings.isMuted
                  ? 'bg-[#e11d48] hover:bg-[#be123c] text-white'
                  : 'text-[#fde68a] hover:bg-[#3d3630]'
              }`}
            >
              {settings.isMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>

            {onOpenJukebox && (
              <button
                type="button"
                onClick={onOpenJukebox}
                title={
                  manualTrackId
                    ? tr(language, 'Soundtrack Jukebox (Override Active)', 'Jukebox (Pista Manual)', 'サウンドトラック（手動再生中）')
                    : tr(language, 'Soundtrack Jukebox', 'Jukebox Banda Sonora', 'サウンドトラック')
                }
                aria-label={tr(language, 'Open Soundtrack Jukebox', 'Abrir Jukebox de música', 'サウンドトラックを開く')}
                className="relative inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[#fde68a] hover:bg-[#3d3630] transition-[background-color] duration-150 ease-out cursor-pointer"
              >
                <Disc3 className="w-4 h-4 shrink-0" />
                <span className="hidden 2xl:inline text-xs font-semibold">
                  OST
                </span>
                {manualTrackId && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#e11d48]"
                  />
                )}
              </button>
            )}

            <ThemeSwitcher variant="header" />

            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                title={tr(language, 'Game Settings', 'Ajustes del juego', 'ゲーム設定')}
                aria-label={tr(language, 'Open Game Settings', 'Abrir ajustes del juego', 'ゲーム設定を開く')}
                className="p-1.5 rounded-md text-[#ded6cc] hover:text-[#f4efe6] hover:bg-[#3d3630] transition-[background-color,color] duration-150 ease-out cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}

            {onGoHome && (
              <button
                type="button"
                onClick={onGoHome}
                title={tr(language, 'Return to Home Screen', 'Volver al inicio', 'タイトルへ戻る')}
                aria-label={tr(language, 'Return to Home Screen', 'Volver al inicio', 'タイトルへ戻る')}
                className="p-1.5 rounded-md text-[#ded6cc] hover:text-[#f4efe6] hover:bg-[#3d3630] transition-[background-color,color] duration-150 ease-out cursor-pointer"
              >
                <Home className="w-4 h-4" />
              </button>
            )}

            {confirmRestart && !isCampaignOver ? (
              <div
                role="group"
                aria-label="Confirm campaign restart"
                className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#4c0519] border border-[#fb7185]"
              >
                <span className="text-xs font-semibold text-[#ffe4e6] px-1">
                  {tr(language, 'Restart?', '¿Reiniciar?', 'やり直す？')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmRestart(false);
                    onRestart();
                  }}
                  title="Confirm Restart Campaign"
                  aria-label="Confirm Restart Campaign"
                  className="p-1 rounded bg-[#e11d48] hover:bg-[#be123c] text-white transition-[background-color] duration-150 ease-out cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRestart(false)}
                  title="Cancel Restart"
                  aria-label="Cancel Restart"
                  className="p-1 rounded bg-[#3d3630] hover:bg-[#4a423b] text-[#f4efe6] transition-[background-color] duration-150 ease-out cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (isCampaignOver) {
                    onRestart();
                  } else {
                    setConfirmRestart(true);
                  }
                }}
                title={isCampaignOver ? 'Start New Season' : 'Restart Campaign'}
                aria-label={isCampaignOver ? 'New Season' : 'Restart Campaign'}
                className={`flex items-center gap-1.5 p-1.5 rounded-md font-bold text-xs transition-[background-color,color] duration-150 ease-out cursor-pointer ${
                  isCampaignOver
                    ? 'bg-[#e11d48] hover:bg-[#be123c] text-white px-2.5'
                    : 'text-[#c4bab0] hover:bg-[#4c1d24] hover:text-white'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                {isCampaignOver && <span>{tr(language, 'New Season', 'Nueva temporada', '新シーズン')}</span>}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
