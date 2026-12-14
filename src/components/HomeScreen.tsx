import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  AlertTriangle,
  Download,
  FolderOpen,
  HelpCircle,
  Lock,
  Maximize,
  Music,
  Play,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Sliders,
  Trash2,
  Trophy,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';
import { useCoachTips } from '../CoachTipsContext';
import {
  useGameSettings,
  type GameDifficulty,
  type GameLanguage,
  type MatchPlaybackMode,
  type PortraitMotionMode,
  type TextSpeed,
} from '../GameSettingsContext';
import { tr, useLanguage } from '../i18n';
import {
  deleteSaveSlotById,
  exportSavePayloadJson,
  listChampionTrophyIds,
  listSaveSlots,
  parseImportedSavePayload,
  saveGameStateToSlot,
  type GameState,
  type SaveSlotId,
  type SaveSlotSummary,
} from '../GameStateContext';
import { TitleLogo } from './TitleLogo';
import { HomeKeyArt } from './home/HomeKeyArt';
import { NewGameModal } from './home/NewGameModal';
import { SQUAD_ART } from '../characters/squadArt';
import { consumeVisitIndex, pickFeaturedGirl } from './home/homeFeatured';
import { ThemeSwitcher } from './ThemeSwitcher';
import { useViewportMode } from '../hooks/useViewportMode';

const LazyJukeboxModal = lazy(() =>
  import('./JukeboxModal').then((m) => ({ default: m.JukeboxModal }))
);

function formatSavedTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function SettingsModal({
  onClose,
  activeRunDifficulty,
  onStepDownToStory,
}: {
  onClose: () => void;
  activeRunDifficulty?: GameDifficulty;
  onStepDownToStory?: () => void;
}) {
  const {
    settings,
    setDifficulty,
    setLanguage,
    setTextSpeed,
    setMatchPlayback,
    setPortraitMotion,
    setMasterVolume,
    setBgmVolume,
    setSfxVolume,
    setIsMuted,
    resetSettings,
  } = useGameSettings();
  const lang = settings.language;
  const { tipsEnabled, setTipsEnabled, resetHints } = useCoachTips();
  const [hintsResetDone, setHintsResetDone] = useState(false);
  const [confirmStepDown, setConfirmStepDown] = useState(false);

  const isActiveRun = activeRunDifficulty !== undefined;
  const effectiveDifficulty = activeRunDifficulty ?? settings.difficulty;

  const languageOptions: { id: GameLanguage; label: string }[] = [
    { id: 'en', label: 'English' },
    { id: 'es', label: 'Español' },
    { id: 'ja', label: '日本語' },
  ];

  const textSpeedOptions: { id: TextSpeed; label: string }[] = [
    { id: 'slow', label: tr(lang, 'Slow', 'Lenta', '遅い') },
    { id: 'normal', label: tr(lang, 'Normal', 'Normal', '標準') },
    { id: 'fast', label: tr(lang, 'Fast', 'Rápida', '速い') },
    { id: 'instant', label: tr(lang, 'Instant', 'Instantánea', '瞬間') },
  ];

  const difficultyOptions: { id: GameDifficulty; label: string; desc: string }[] = [
    {
      id: 'story',
      label: tr(lang, 'Story', 'Historia', 'ストーリー'),
      desc: tr(
        lang,
        'Guided picks, softer rivals, fewer slumps, and a 12-pt cut.',
        'Guía clara, rivales más suaves, menos bajones y corte de 12 pts.',
        'おすすめ表示・優しい難易度・スランプ軽減・12点突破。'
      ),
    },
    {
      id: 'tactical',
      label: tr(lang, 'Tactical', 'Táctico', 'タクティカル'),
      desc: tr(
        lang,
        'Full manager challenge: tight budget, injuries, and 18-pt cut.',
        'Desafío completo: presupuesto justo, lesiones y corte de 18 pts.',
        '本格監督モード：厳しい資金管理・怪我あり・18点突破。'
      ),
    },
  ];

  const playbackOptions: { id: MatchPlaybackMode; label: string; desc: string }[] = [
    {
      id: 'live_2d',
      label: tr(lang, '2D Live Court', 'Cancha 2D en vivo', '2Dライブコート'),
      desc: tr(lang, 'Watch animated 5v5 halves', 'Ver mitades 5v5 animadas', '5v5の試合をアニメで観戦'),
    },
    {
      id: 'quick_sim',
      label: tr(lang, 'Quick Sim', 'Simulación rápida', 'クイック進行'),
      desc: tr(lang, 'Instant match results', 'Resultados instantáneos', '試合結果を即座に表示'),
    },
  ];

  const motionOptions: { id: PortraitMotionMode; label: string }[] = [
    { id: 'animated', label: tr(lang, 'Animated 2.5D', 'Animados 2.5D', '2.5Dアニメ') },
    { id: 'static', label: tr(lang, 'Static Portraits', 'Retratos estáticos', '静止画') },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr(lang, 'Game Settings', 'Ajustes del juego', 'ゲーム設定')}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14110f]/85"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-[#2b2724] border border-[#524942] rounded-lg shadow-2xl text-[#f4efe6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#524942]/70 bg-[#1e1b18]">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#fde68a]" />
            <h2 className="font-display text-base font-extrabold tracking-tight">
              {tr(lang, 'Game Settings', 'Ajustes del juego', 'ゲーム設定')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr(lang, 'Close Settings', 'Cerrar ajustes', '設定を閉じる')}
            className="p-1.5 rounded-md text-[#ded6cc] hover:text-[#f4efe6] hover:bg-[#3d3630] transition-[background-color,color] duration-150 ease-out cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Language / Idioma */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#f4efe6]">
                {tr(lang, 'Language', 'Idioma', '言語')}
              </span>
              <span className="text-xs text-[#c4bab0]">
                {tr(lang, 'UI & Story', 'Interfaz e historia', 'UI＆ストーリー')}
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label={tr(lang, 'Language', 'Idioma', '言語')}
              className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[#1e1b18] border border-[#524942]"
            >
              {languageOptions.map((opt) => {
                const active = settings.language === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setLanguage(opt.id)}
                    className={`py-2 px-3 rounded text-[13px] font-semibold transition-[background-color,color] duration-150 ease-out cursor-pointer ${active
                      ? 'bg-[#fde68a] text-[#161e29]'
                      : 'text-[#ded6cc] hover:text-[#f4efe6] hover:bg-[#2b2724]'
                      }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dialogue Text Speed */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#f4efe6]">
                {tr(lang, 'Dialogue text speed', 'Velocidad del texto', 'テキスト速度')}
              </span>
              <span className="text-xs text-[#c4bab0]">
                {tr(lang, 'Story & stage', 'Historia y escenario', 'ストーリー＆会話')}
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label={tr(lang, 'Dialogue text speed', 'Velocidad del texto', 'テキスト速度')}
              className="grid grid-cols-4 gap-1 p-1 rounded-md bg-[#1e1b18] border border-[#524942]"
            >
              {textSpeedOptions.map((opt) => {
                const active = settings.textSpeed === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTextSpeed(opt.id)}
                    className={`py-2 px-2 rounded text-[13px] font-semibold transition-[background-color,color] duration-150 ease-out cursor-pointer ${active
                      ? 'bg-[#fde68a] text-[#161e29]'
                      : 'text-[#ded6cc] hover:text-[#f4efe6] hover:bg-[#2b2724]'
                      }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Mode */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#f4efe6]">
                {tr(lang, 'Difficulty mode', 'Dificultad', '難易度モード')}
              </span>
              <span className="text-xs text-[#c4bab0]">
                {tr(lang, 'Story / Tactical', 'Historia / Táctico', 'ストーリー / タクティカル')}
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label={tr(lang, 'Difficulty mode', 'Dificultad', '難易度モード')}
              className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[#1e1b18] border border-[#524942]"
            >
              {difficultyOptions.map((opt) => {
                const active = effectiveDifficulty === opt.id;
                const lockedTactical =
                  isActiveRun &&
                  effectiveDifficulty === 'story' &&
                  opt.id === 'tactical';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={lockedTactical}
                    onClick={() => {
                      if (!isActiveRun) {
                        setDifficulty(opt.id);
                        return;
                      }
                      if (effectiveDifficulty === 'tactical' && opt.id === 'story') {
                        setConfirmStepDown(true);
                      }
                    }}
                    className={`p-2.5 rounded text-left transition-[background-color,color] duration-150 ease-out ${lockedTactical
                      ? 'text-[#78716c] opacity-50 cursor-not-allowed'
                      : active
                        ? 'bg-[#fde68a] text-[#161e29] cursor-pointer'
                        : 'text-[#ded6cc] hover:text-[#f4efe6] hover:bg-[#2b2724] cursor-pointer'
                      }`}
                  >
                    <div className="text-[13px] font-bold flex items-center justify-between gap-1.5">
                      <span>{opt.label}</span>
                      {lockedTactical && <Lock className="w-3.5 h-3.5 shrink-0" />}
                    </div>
                    <div
                      className={`text-xs mt-0.5 leading-snug ${lockedTactical
                        ? 'text-[#78716c]'
                        : active
                          ? 'text-[#334155]'
                          : 'text-[#c4bab0]'
                        }`}
                    >
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
            {isActiveRun && effectiveDifficulty === 'story' && (
              <div className="flex items-center gap-2 px-2.5 py-2 rounded-sm bg-[#1e1b18] border border-[#524942] font-mono text-[11px] text-[#b5aba0]">
                <Lock className="w-3.5 h-3.5 shrink-0 text-[#fde68a]" />
                <span>
                  {tr(
                    lang,
                    'Locked to Story for this save. Start a New Career for Tactical.',
                    'Bloqueado en Historia para esta partida. Inicia una Nueva Carrera para Táctico.',
                    'このセーブはストーリー固定です。タクティカルは新規キャリアで開始してください。'
                  )}
                </span>
              </div>
            )}
            {isActiveRun && effectiveDifficulty === 'tactical' && confirmStepDown && (
              <div className="p-2.5 rounded-sm bg-[#4c0519]/40 border border-[#f59e0b]/70 space-y-2">
                <div className="flex items-start gap-2 font-mono text-[11px] text-[#fef3c7] leading-snug">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-[#f59e0b] mt-0.5" />
                  <span>
                    {tr(
                      lang,
                      'Step down to Story Mode? This is permanent for this save and you cannot switch back to Tactical.',
                      '¿Bajar a Modo Historia? Es permanente en esta partida y no podrás volver a Táctico.',
                      'ストーリーモードに下げますか？このセーブでは元に戻せず、タクティカルには戻せません。'
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmStepDown(false)}
                    className="font-mono px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase bg-[#1e1b18] hover:bg-[#332d29] border border-[#524942] text-[#d8cfc4] cursor-pointer"
                  >
                    {tr(lang, 'Cancel', 'Cancelar', 'キャンセル')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onStepDownToStory?.();
                      setConfirmStepDown(false);
                    }}
                    className="font-mono px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase bg-[#fde68a] hover:bg-[#fef3c7] border border-[#0c120f] text-[#161e29] cursor-pointer"
                  >
                    {tr(lang, 'Confirm Step Down', 'Confirmar bajada', '変更を確定')}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Match Playback */}
          <div className="space-y-2">
            <span className="text-[13px] font-semibold text-[#f4efe6] block">
              {tr(lang, 'Match playback', 'Visualización de partidos', '試合の再生方式')}
            </span>
            <div
              role="radiogroup"
              aria-label={tr(lang, 'Match playback', 'Visualización de partidos', '試合の再生方式')}
              className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[#1e1b18] border border-[#524942]"
            >
              {playbackOptions.map((opt) => {
                const active = settings.matchPlayback === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setMatchPlayback(opt.id)}
                    className={`p-2.5 rounded text-left transition-[background-color,color] duration-150 ease-out cursor-pointer ${active
                      ? 'bg-[#fde68a] text-[#161e29]'
                      : 'text-[#ded6cc] hover:text-[#f4efe6] hover:bg-[#2b2724]'
                      }`}
                  >
                    <div className="text-[13px] font-bold">
                      {opt.label}
                    </div>
                    <div
                      className={`text-xs mt-0.5 leading-snug ${active ? 'text-[#334155]' : 'text-[#c4bab0]'}`}
                    >
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Portrait Motion */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#f4efe6]">
                {tr(lang, 'Character portraits', 'Retratos', '立ち絵モーション')}
              </span>
              <span className="text-xs text-[#c4bab0]">
                {tr(lang, '2.5D motion / battery', 'Movimiento 2.5D / batería', '2.5Dモーション / 省電力')}
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label={tr(lang, 'Character portraits', 'Retratos', '立ち絵モーション')}
              className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[#1e1b18] border border-[#524942]"
            >
              {motionOptions.map((opt) => {
                const active = settings.portraitMotion === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setPortraitMotion(opt.id)}
                    className={`py-2 px-3 rounded text-[13px] font-semibold transition-[background-color,color] duration-150 ease-out cursor-pointer ${active
                      ? 'bg-[#fde68a] text-[#161e29]'
                      : 'text-[#ded6cc] hover:text-[#f4efe6] hover:bg-[#2b2724]'
                      }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Audio & Volume */}
          <div className="space-y-2.5 p-3.5 rounded-md bg-[#1e1b18] border border-[#524942]">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#f4efe6]">
                {tr(lang, 'Audio & volume', 'Audio y volumen', 'オーディオ＆音量')}
              </span>
              <button
                type="button"
                aria-pressed={settings.isMuted}
                onClick={() => setIsMuted(!settings.isMuted)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-semibold transition-[background-color,color] duration-150 ease-out cursor-pointer ${settings.isMuted
                  ? 'bg-[#e11d48] border-[#e11d48] text-white'
                  : 'bg-[#36302b] border-[#524942] text-[#fde68a] hover:bg-[#4a423b]'
                  }`}
              >
                {settings.isMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    {tr(lang, 'Muted', 'Silenciado', 'ミュート中')}
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    {tr(lang, 'Audio on', 'Audio activo', '音声オン')}
                  </>
                )}
              </button>
            </div>

            <div className="space-y-2 pt-1">
              {[
                {
                  label: tr(lang, 'Master', 'General', 'マスター'),
                  value: settings.masterVolume,
                  onChange: setMasterVolume,
                },
                {
                  label: tr(lang, 'Music (OST)', 'Música (OST)', 'BGM (OST)'),
                  value: settings.bgmVolume,
                  onChange: setBgmVolume,
                },
                {
                  label: tr(lang, 'Sound FX', 'Efectos', '効果音 (SE)'),
                  value: settings.sfxVolume,
                  onChange: setSfxVolume,
                },
              ].map((slider) => (
                <label
                  key={slider.label}
                  className="grid grid-cols-[96px_1fr_40px] items-center gap-2 text-xs tabular-nums"
                >
                  <span className="text-[#ded6cc] font-medium">
                    {slider.label}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(slider.value * 100)}
                    disabled={settings.isMuted}
                    onChange={(e) => slider.onChange(Number(e.target.value) / 100)}
                    className="w-full accent-[#fde68a] cursor-pointer disabled:opacity-40"
                  />
                  <span className="text-right tabular-nums text-[#b5aba0]">
                    {Math.round(slider.value * 100)}%
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Coach Tips */}
          <div className="flex items-center justify-between gap-3 p-3 rounded-sm bg-[#1e1b18] border border-[#524942]">
            <div>
              <div className="font-mono text-xs font-bold uppercase text-[#f4efe6]">
                {tr(lang, 'Tutorials & Coach Tips', 'Tutoriales y consejos', 'チュートリアル＆ヒント')}
              </div>
              <div className="text-[11px] text-[#b5aba0]">
                {tr(
                  lang,
                  'Show facility spotlights & inline tactical reminders',
                  'Mostrar avisos del club y recordatorios tácticos',
                  '施設の案内や戦術リマインダーを表示する'
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  resetHints();
                  setHintsResetDone(true);
                }}
                className="font-mono px-2.5 py-1.5 rounded-sm bg-[#36302b] hover:bg-[#4a423b] border border-[#524942] text-[11px] font-bold text-[#d8cfc4] cursor-pointer"
              >
                {hintsResetDone
                  ? tr(lang, 'Tips Restored', 'Consejos restaurados', 'ヒント復元済')
                  : tr(lang, 'Reset Tips', 'Restaurar consejos', 'ヒントをリセット')}
              </button>
              <button
                type="button"
                onClick={() => setTipsEnabled(!tipsEnabled)}
                className={`font-mono px-3 py-1.5 rounded-sm border-2 font-bold text-xs uppercase cursor-pointer ${tipsEnabled
                  ? 'bg-[#15803d] border-[#0c120f] text-white'
                  : 'bg-[#36302b] border-[#524942] text-[#94a3b8]'
                  }`}
              >
                {tipsEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#524942]">
            <button
              type="button"
              onClick={resetSettings}
              className="font-mono inline-flex items-center gap-1.5 text-xs font-bold text-[#b5aba0] hover:text-[#fde68a] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {tr(lang, 'Reset Defaults', 'Restablecer', '初期設定に戻す')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="font-display px-5 py-2 rounded-sm bg-[#fde68a] hover:bg-[#fcd34d] border-2 border-[#0c120f] shadow-[2px_2px_0_#0c120f] text-[#161e29] font-black text-xs uppercase cursor-pointer"
            >
              {tr(lang, 'Done', 'Listo', '完了')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SaveLoadModal({
  currentState,
  canSaveCurrent,
  onSaveToSlot,
  onLoadSlot,
  onClose,
}: {
  currentState: GameState;
  canSaveCurrent: boolean;
  onSaveToSlot: (slotId: SaveSlotId) => void;
  onLoadSlot: (slot: SaveSlotSummary) => void;
  onClose: () => void;
}) {
  const { language: saveNoteLang } = useLanguage();
  const [slots, setSlots] = useState<(SaveSlotSummary | null)[]>(() =>
    listSaveSlots()
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const handleSave = (slotId: SaveSlotId) => {
    const updated = saveGameStateToSlot(slotId, currentState);
    setSlots(updated);
    onSaveToSlot(slotId);
    setErrorMsg(null);
    setFeedback(`Saved Week ${currentState.week} to Slot ${slotId}.`);
  };

  const handleDelete = (slotId: SaveSlotId) => {
    deleteSaveSlotById(slotId);
    setSlots(listSaveSlots());
    setErrorMsg(null);
    setFeedback(`Cleared Slot ${slotId}.`);
  };

  const handleExportJson = () => {
    const json = exportSavePayloadJson(currentState);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `northstar-wk${String(currentState.week).padStart(2, '0')}-save.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setErrorMsg(null);
    setFeedback(`Exported Week ${currentState.week} backup JSON.`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = parseImportedSavePayload(text);
      if (!result.ok) {
        setFeedback(null);
        setErrorMsg(result.error);
        return;
      }
      const imported = result.state;
      const captain =
        imported.team.players.find((p) => p.isCaptain) ?? imported.team.players[0];
      onLoadSlot({
        slotId: 1,
        savedAt: new Date().toISOString(),
        week: imported.week,
        leaguePoints: imported.leaguePoints,
        funds: imported.team.funds,
        teamName: imported.team.name,
        captainName: captain?.name ?? 'Northstar',
        campaignStatus: imported.campaignStatus,
        state: imported,
      });
      onClose();
    } catch {
      setFeedback(null);
      setErrorMsg('Failed to read save file.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Save & Load Slots"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14110f]/85"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90dvh] overflow-y-auto bg-[#2b2724] border-2 border-[#0c120f] rounded shadow-[6px_6px_0_#14110f] text-[#f4efe6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b-2 border-[#0c120f] bg-[#1e1b18]">
          <div className="flex items-center gap-2">
            <Save className="w-4 h-4 text-[#fde68a]" />
            <span className="font-display text-base font-black uppercase tracking-wide">
              Save &amp; Load Slots
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Save Menu"
            className="p-1.5 rounded-sm bg-[#3d3630] hover:bg-[#4a423b] border border-[#0c120f] text-[#f4efe6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="font-mono text-[10px] font-semibold text-[#f4efe6]/70">
            {tr(saveNoteLang, 'Auto-Save Active · Local Browser Storage', 'Autoguardado activo · Almacenamiento local', 'オートセーブ有効 · ブラウザローカル保存')}
          </p>
          {feedback && (
            <div className="font-mono text-xs font-bold px-3 py-2 rounded-sm bg-[#142e20] border border-[#22c55e]/60 text-[#86efac]">
              {feedback}
            </div>
          )}
          {errorMsg && (
            <div className="font-mono text-xs font-bold px-3 py-2 rounded-sm bg-[#3a121b] border border-[#fb7185]/60 text-[#fda4af]">
              {errorMsg}
            </div>
          )}

          {([1, 2, 3] as SaveSlotId[]).map((slotId, idx) => {
            const slot = slots[idx] ?? null;
            return (
              <div
                key={slotId}
                className="rounded-sm bg-[#f5f0e6] text-[#161e29] border-2 border-[#0c120f] shadow-[3px_3px_0_#0c120f] p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono px-1.5 py-0.5 rounded-sm bg-[#161e29] text-[#fde68a] text-[10px] font-black uppercase">
                      SLOT {slotId}
                    </span>
                    {slot ? (
                      <span className="font-display text-sm font-black truncate">
                        WK {String(slot.week).padStart(2, '0')} · {slot.captainName}
                      </span>
                    ) : (
                      <span className="font-mono text-xs font-bold text-[#64748b] uppercase">
                        Empty Slot
                      </span>
                    )}
                  </div>
                  {slot && (
                    <div className="font-mono text-[11px] font-semibold text-[#475569]">
                      {slot.leaguePoints} PTS · ¥{slot.funds.toLocaleString()} · Saved{' '}
                      {formatSavedTimestamp(slot.savedAt)}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {canSaveCurrent && (
                    <button
                      type="button"
                      onClick={() => handleSave(slotId)}
                      className="font-mono inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-[#fde68a] hover:bg-[#fcd34d] border-2 border-[#0c120f] text-[#161e29] text-xs font-bold uppercase cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {slot ? 'Overwrite' : 'Save'}
                    </button>
                  )}
                  {slot && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onLoadSlot(slot);
                          onClose();
                        }}
                        className="font-mono inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-[#15803d] hover:bg-[#16a34a] border-2 border-[#0c120f] text-white text-xs font-bold uppercase cursor-pointer"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(slotId)}
                        title={`Delete Slot ${slotId}`}
                        aria-label={`Delete Slot ${slotId}`}
                        className="p-1.5 rounded-sm bg-[#ffe4e6] hover:bg-[#fecdd3] border-2 border-[#0c120f] text-[#9f1239] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          <div className="pt-2 border-t border-[#524942] flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-[#d8cfc4]">
              Backup or transfer your campaign as a JSON file:
            </span>
            <div className="flex items-center gap-2">
              {canSaveCurrent && (
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="font-mono inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#3d3630] hover:bg-[#4a423b] border border-[#0c120f] text-[#fde68a] text-xs font-bold uppercase cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export JSON
                </button>
              )}
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="font-mono inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#3d3630] hover:bg-[#4a423b] border border-[#0c120f] text-[#f4efe6] text-xs font-bold uppercase cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CreditsControlsModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Controls and Credits"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14110f]/85"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-[#2b2724] border-2 border-[#0c120f] rounded shadow-[6px_6px_0_#14110f] text-[#f4efe6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b-2 border-[#0c120f] bg-[#1e1b18]">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#fde68a]" />
            <span className="font-display text-base font-black uppercase tracking-wide">
              Controls &amp; Credits
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Credits and Controls"
            className="p-1.5 rounded-sm bg-[#3d3630] hover:bg-[#4a423b] border border-[#0c120f] text-[#f4efe6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#fde68a]">
              Keyboard &amp; Matchday Controls
            </div>
            <div className="rounded-sm bg-[#1e1b18] border border-[#524942] divide-y divide-[#36302b] font-mono text-xs">
              <div className="flex items-center justify-between px-3 py-2 gap-3">
                <span className="text-[#d8cfc4]">Advance / Reveal Dialogue</span>
                <span className="px-2 py-0.5 rounded-sm bg-[#36302b] text-[#fde68a] font-bold">
                  Click / Space / Enter
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2 gap-3">
                <span className="text-[#d8cfc4]">Close Active Drawer</span>
                <span className="px-2 py-0.5 rounded-sm bg-[#36302b] text-[#fde68a] font-bold">
                  Esc
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2 gap-3">
                <span className="text-[#d8cfc4]">Live 2D Match Tempo</span>
                <span className="px-2 py-0.5 rounded-sm bg-[#36302b] text-[#fde68a] font-bold">
                  1x · 2x · 5x · 15x / Skip
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2 gap-3">
                <span className="text-[#d8cfc4]">Campaign Backups</span>
                <span className="px-2 py-0.5 rounded-sm bg-[#36302b] text-[#fde68a] font-bold">
                  3 Slots + JSON Export/Import
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#fde68a]">
              About &amp; Credits
            </div>
            <div className="rounded-sm bg-[#1e1b18] border border-[#524942] p-3.5 space-y-2 text-xs text-[#d8cfc4] leading-relaxed">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-[#f4efe6]">
                  Girls Can&apos;t Play! — Tactical Idol Raising Simulator
                </p>
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-[#2b2724] border border-[#524942] text-[#fde68a]">
                  v0.2.5
                </span>
              </div>
              <p>
                Real-time 5v5 futsal tactical court simulation, 5 playable captain
                story routes, midweek training micro-skits, court conditions, and
                halftime counterplay.
              </p>
              <div className="pt-1.5 border-t border-[#36302b] space-y-1 font-mono text-[11px] text-[#cbd5e1]">
                <div className="flex justify-between gap-2">
                  <span className="text-[#94a3b8]">Concept, Direction &amp; Writing</span>
                  <span className="text-[#f4efe6] font-bold">Northstar Futsal 5 Team</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94a3b8]">Original Soundtrack &amp; Themes</span>
                  <span className="text-[#f4efe6] font-bold">5 Captain Instrumental &amp; Vocal OSTs</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94a3b8]">Engine &amp; UI</span>
                  <span className="text-[#f4efe6] font-bold">React 19 · TypeScript · Vite · Tailwind</span>
                </div>
              </div>
              <p className="font-mono text-[11px] text-[#94a3b8] pt-1">
                Saves live locally in browser storage; export a JSON backup any
                time from Save / Load Slots.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const CAPTAIN_TROPHY_ROUTES = [
  { id: 'player_01', name: 'Giovanna', emoji: '#9', accentHex: '#f43f5e' },
  { id: 'player_02', name: 'Nara', emoji: '#10', accentHex: '#22c55e' },
  { id: 'player_03', name: 'Sofia', emoji: '#4', accentHex: '#06b6d4' },
  { id: 'player_04', name: 'Mara', emoji: '#5', accentHex: '#6366f1' },
  { id: 'player_05', name: 'Nastya', emoji: '#1', accentHex: '#3b82f6' },
] as const;

export function HomeScreen({
  currentState,
  hasContinueSave,
  onContinue,
  onNewGame,
  onLoadSlot,
}: {
  currentState: GameState;
  hasContinueSave: boolean;
  onContinue: () => void;
  onNewGame: (difficulty: GameDifficulty) => void;
  onLoadSlot: (slot: SaveSlotSummary) => void;
}) {
  const { settings, setDifficulty } = useGameSettings();
  const { language, setLanguage } = useLanguage();
  const { isPhonePortrait } = useViewportMode();
  const [uiZoom, setUiZoom] = useState(1);
  useEffect(() => {
    const update = () =>
      setUiZoom(
        Math.min(
          1.8,
          Math.max(0.6, Math.min(window.innerWidth / 1280, window.innerHeight / 720))
        )
      );
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const [visitIndex] = useState(() => consumeVisitIndex());
  const [activeModal, setActiveModal] = useState<
    'none' | 'save' | 'settings' | 'credits' | 'jukebox' | 'newgame'
  >('none');

  useEffect(() => {
    if (activeModal === 'none' || activeModal === 'newgame') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal('none');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal]);

  const cascadeStyle = (step: number): CSSProperties =>
    ({ '--cascade-step': step } as CSSProperties);
  const revealClass = 'menu-cascade-in';
  const [championIds, setChampionIds] = useState<string[]>(() => {
    const stored = listChampionTrophyIds();
    if (currentState.campaignStatus === 'champion') {
      const capId =
        currentState.routeCaptainId ??
        currentState.team.players.find((p) => p.isCaptain)?.id;
      if (capId && !stored.includes(capId)) {
        return [...stored, capId];
      }
    }
    return stored;
  });

  const activeCaptain =
    currentState.team.players.find((p) => p.isCaptain) ??
    currentState.team.players[0];

  const finishedRouteCount = CAPTAIN_TROPHY_ROUTES.filter((route) =>
    championIds.includes(route.id)
  ).length;

  const slotStatusLabel = currentState.hasSelectedRouteCaptain
    ? `${tr(language, 'WK', 'SEM', '週')} ${String(currentState.week).padStart(2, '0')}/${currentState.seasonLength} · ${activeCaptain?.name ?? 'Northstar'} · ${currentState.leaguePoints} PTS`
    : currentState.hasCompletedOpeningPrologue
      ? tr(language, 'Captain Selection Pending', 'Selección de capitana pendiente', 'キャプテン未選択')
      : tr(language, 'Opening Prologue Ready', 'Prólogo inicial listo', 'プロローグ開始可能');

  const featuredId = pickFeaturedGirl(
    activeCaptain?.id,
    currentState.hasSelectedRouteCaptain,
    visitIndex
  );
  const motionEnabled = settings.portraitMotion === 'animated';
  const hasExistingRun = hasContinueSave && currentState.hasCompletedOpeningPrologue;
  const stepBase = finishedRouteCount > 0 ? 3 : 2;

  const click = (fn: () => void) => () => {
    audioEngine.playSfx('ui_click');
    fn();
  };

  const startNewGame = () => setActiveModal('newgame');

  const handleNavKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>('[data-menu-item]')
    );
    if (items.length === 0) return;
    const idx = items.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === 'ArrowDown'
        ? items[(idx + 1 + items.length) % items.length]
        : items[(idx - 1 + items.length) % items.length];
    e.preventDefault();
    next?.focus();
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => { });
    } else {
      void document.documentElement.requestFullscreen?.().catch(() => { });
    }
  };

  const primaryClass = 'home-btn home-btn-primary group w-full';
  const secondaryClass = `home-btn home-btn-secondary h-12 flex items-center gap-2.5 ${isPhonePortrait ? 'flex-1 justify-center px-3' : 'w-full justify-start px-4'
    }`;
  const iconClass = 'home-btn home-btn-icon w-10 h-10 inline-flex items-center justify-center';

  const primaryContinue = hasContinueSave;
  const continueName = currentState.hasSelectedRouteCaptain
    ? activeCaptain?.name ?? 'Northstar'
    : null;
  const continueMeta = currentState.hasSelectedRouteCaptain
    ? tr(
      language,
      `Week ${currentState.week} of ${currentState.seasonLength} · ${currentState.leaguePoints} pts`,
      `Semana ${currentState.week} de ${currentState.seasonLength} · ${currentState.leaguePoints} pts`,
      `第${currentState.week}週／全${currentState.seasonLength}週 · ${currentState.leaguePoints}pt`
    )
    : slotStatusLabel;
  const iconActions = [
    { key: 'settings', Icon: Settings, label: tr(language, 'Settings', 'Ajustes', '設定'), onClick: () => setActiveModal('settings') },
    { key: 'jukebox', Icon: Music, label: tr(language, 'Soundtrack', 'Banda sonora', 'サウンドトラック'), onClick: () => setActiveModal('jukebox') },
    { key: 'credits', Icon: HelpCircle, label: tr(language, 'Credits & Controls', 'Créditos y controles', 'クレジット＆操作'), onClick: () => setActiveModal('credits') },
    { key: 'fullscreen', Icon: Maximize, label: tr(language, 'Fullscreen', 'Pantalla completa', '全画面'), onClick: toggleFullscreen },
  ] as const;

  return (
    <div
      className={`vn-neon-pink-bg ${isPhonePortrait ? 'vn-neon-pink-bg--portrait' : ''} relative min-h-dvh text-[#fffdf8] overflow-hidden flex flex-col`}
    >
      {/* Halftone backdrop (faint, fades out toward the menu) */}
      <div
        aria-hidden="true"
        className="home-halftone pointer-events-none absolute inset-0"
      />
      {/* Top bar: compact trophy counter (mobile) + theme & language controls */}
      <div
        className={`fixed z-30 flex items-center ${isPhonePortrait
          ? 'inset-x-4 top-3 justify-between safe-p-top'
          : 'top-7 right-8 lg:right-12 gap-2'
          }`}
        style={isPhonePortrait ? undefined : ({ zoom: uiZoom } as CSSProperties)}
      >
        {isPhonePortrait && (
          finishedRouteCount > 0 ? (
            <div
              aria-label={`Captain Nationals Trophies: ${finishedRouteCount} of ${CAPTAIN_TROPHY_ROUTES.length}`}
              className="home-chip inline-flex items-center gap-1.5 h-9 px-3 text-xs font-bold tabular-nums"
            >
              <Trophy className="w-3.5 h-3.5 text-[#fbbf24]" />
              <span>
                {finishedRouteCount}/{CAPTAIN_TROPHY_ROUTES.length}
              </span>
            </div>
          ) : (
            <span aria-hidden="true" />
          )
        )}
        <div className="flex items-center gap-2">
          <ThemeSwitcher variant="floating" />
          <div
            role="group"
            aria-label={tr(language, 'Language', 'Idioma', '言語')}
            className="home-chip inline-flex items-center gap-0.5 h-9 px-1"
          >
            {(['en', 'es', 'ja'] as const).map((code) => {
              const active = language === code;
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLanguage(code)}
                  className={`h-7 px-2.5 rounded-lg text-xs font-bold uppercase transition-[background-color,color] duration-150 ease-out cursor-pointer ${active
                    ? 'bg-[#d9f99d] text-[#0d0d10]'
                    : 'text-[#fffdf8]/70 hover:text-[#fffdf8]'
                    }`}
                >
                  {code.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {!isPhonePortrait && (
        <div aria-hidden="true" className="vn-ribbon-trim relative z-10 h-3.5 w-full shrink-0 border-b-2 border-[#0c120f]" />
      )}

      <main
        className={`relative z-10 flex-1 w-full ${isPhonePortrait ? 'flex flex-col justify-end' : 'flex min-h-[460px]'
          }`}
      >
        {isPhonePortrait && (
          <HomeKeyArt featuredId={featuredId} motionEnabled={motionEnabled} variant="bust" />
        )}

        <section
          className={`relative z-10 ${isPhonePortrait
            ? 'flex flex-col justify-end items-center gap-6 w-full px-5 pt-4 pb-6 safe-p-bottom'
            : 'flex px-8 lg:px-12 py-10 w-[40%] min-w-[300px] shrink-0'
            }`}
        >
          <div
            className={
              isPhonePortrait
                ? 'contents'
                : 'flex flex-col justify-center gap-9 items-start'
            }
            style={
              isPhonePortrait
                ? undefined
                : ({ zoom: uiZoom, width: '100%', height: '100%' } as CSSProperties)
            }
          >
            <header
              className={`flex flex-col gap-3 ${isPhonePortrait
                ? 'w-full max-w-[340px] items-center text-center'
                : 'w-[110%] items-start text-left'
                }`}
            >
              <h1 className="sr-only">Girls Can&apos;t Play!</h1>
              <div style={cascadeStyle(0)} className={`w-full ${revealClass}`}>
                <TitleLogo
                  variant="neon_title"
                  size="title"
                  className={isPhonePortrait ? 'mx-auto' : ''}
                />
              </div>
              <div
                style={cascadeStyle(1)}
                className={`inline-flex items-center px-4 py-1.5 -skew-x-12 bg-[#110c14] border-2 border-[#0d0d10] shadow-[0_4px_0_#0d0d10] ${revealClass}`}
              >
                <p className="font-display text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#fffdf8] leading-none">
                  {tr(
                    language,
                    'Futsal Idol Raising Sim',
                    'Sim de crianza de ídolos de futsal',
                    'フットサル・アイドル育成シム'
                  )}
                </p>
              </div>
            </header>

            <div
              className={`flex flex-col w-full ${isPhonePortrait ? 'items-center gap-3' : 'items-start gap-6'
                }`}
            >
              {!isPhonePortrait && finishedRouteCount > 0 && (
                <div
                  style={cascadeStyle(2)}
                  aria-label="Captain Nationals Trophies"
                  className={`flex flex-col gap-2 ${revealClass}`}
                >
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#fffdf8]/80">
                    <Trophy className="w-3.5 h-3.5 text-[#fbbf24]" />
                    {tr(language, 'Nationals won', 'Nacionales ganados', '全国制覇')}
                    <span className="tabular-nums text-[#fffdf8]">
                      {finishedRouteCount}/{CAPTAIN_TROPHY_ROUTES.length}
                    </span>
                  </span>
                  <div className="flex items-center gap-2">
                    {CAPTAIN_TROPHY_ROUTES.map((route) => {
                      const won = championIds.includes(route.id);
                      return (
                        <span
                          key={route.id}
                          title={
                            won
                              ? `${route.name} · National Champion`
                              : `${route.name} · Route not yet won`
                          }
                          aria-label={
                            won ? `${route.name} trophy unlocked` : `${route.name} trophy locked`
                          }
                          className={`relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#0d0d10] select-none ${won
                            ? 'bg-[#fff7d6] shadow-[0_0_0_2px_#fbbf24,0_3px_0_2px_#0d0d10]'
                            : 'bg-[#110c14]/70 shadow-[0_3px_0_#0d0d10]'
                            }`}
                        >
                          <img
                            src={SQUAD_ART[route.id].chibi}
                            alt=""
                            decoding="async"
                            className={`w-full h-full object-cover ${won ? '' : 'brightness-0 opacity-40'}`}
                          />
                          {!won && (
                            <Lock className="absolute inset-0 m-auto w-3.5 h-3.5 text-[#fffdf8]/75" />
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              <nav
                aria-label="Main Menu"
                onKeyDown={handleNavKeyDown}
                className={`w-full flex flex-col ${isPhonePortrait ? 'max-w-[340px] gap-3' : 'max-w-[380px] gap-3'}`}
              >
                {primaryContinue ? (
                  <button
                    type="button"
                    data-menu-item
                    onClick={click(onContinue)}
                    style={cascadeStyle(stepBase)}
                    className={`${primaryClass} flex items-center gap-3.5 px-4 py-3 text-left ${revealClass}`}
                  >
                    <span className="w-12 h-12 shrink-0 rounded-full overflow-hidden border-2 border-[#0d0d10] bg-[#110c14]">
                      <img
                        src={SQUAD_ART[featuredId].chibi}
                        alt=""
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl font-extrabold tracking-tight leading-tight">
                        {tr(language, 'Continue', 'Continuar', 'つづきから')}
                      </span>
                      {continueName && (
                        <span className="block text-sm font-bold leading-snug truncate">
                          {continueName}
                        </span>
                      )}
                      <span className="block text-xs font-medium text-[#0d0d10]/65 leading-snug truncate tabular-nums">
                        {continueMeta}
                      </span>
                    </span>
                    <span className="w-10 h-10 shrink-0 rounded-full bg-[#0d0d10] text-[#d9f99d] inline-flex items-center justify-center transition-transform duration-150 ease-out group-hover:scale-105">
                      <Play className="w-4 h-4 fill-current translate-x-px" />
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-menu-item
                    onClick={click(startNewGame)}
                    style={cascadeStyle(stepBase)}
                    className={`${primaryClass} flex items-center justify-center gap-2 px-5 py-4 ${revealClass}`}
                  >
                    <Plus className="w-5 h-5" />
                    <span className="font-display text-xl font-extrabold tracking-tight">
                      {tr(language, 'New Game', 'Nueva partida', 'はじめから')}
                    </span>
                  </button>
                )}

                <div
                  style={cascadeStyle(stepBase + 1)}
                  className={`flex ${isPhonePortrait ? 'gap-2.5' : 'flex-col gap-2.5'} ${revealClass}`}
                >
                  {primaryContinue && (
                    <button
                      type="button"
                      data-menu-item
                      onClick={click(startNewGame)}
                      className={secondaryClass}
                    >
                      <Plus className="w-4 h-4 text-[#d9f99d]" />
                      <span className="font-display text-sm font-extrabold">
                        {tr(language, 'New Game', 'Nueva partida', 'はじめから')}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    data-menu-item
                    onClick={click(() => setActiveModal('save'))}
                    className={secondaryClass}
                  >
                    <FolderOpen className="w-4 h-4 text-[#d9f99d]" />
                    <span className="font-display text-sm font-extrabold">
                      {tr(language, 'Load', 'Cargar', 'ロード')}
                    </span>
                  </button>
                </div>

                <div
                  style={cascadeStyle(stepBase + 2)}
                  className={`flex gap-2.5 pt-1 ${isPhonePortrait ? 'justify-center' : ''} ${revealClass}`}
                >
                  {iconActions.map(({ key, Icon, label, onClick }) => (
                    <button
                      key={key}
                      type="button"
                      data-menu-item
                      onClick={click(onClick)}
                      title={label}
                      aria-label={label}
                      className={iconClass}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </button>
                  ))}
                </div>
              </nav>
            </div>
          </div>
        </section>

        {!isPhonePortrait && (
          <div
            className={`absolute inset-y-0 right-0 ${currentState.hasSelectedRouteCaptain ? 'w-[78%]' : 'w-[72%]'}`}
          >
            <div className="absolute inset-0">
              <HomeKeyArt
                featuredId={featuredId}
                motionEnabled={motionEnabled}
                variant="stage"
                squad={!currentState.hasSelectedRouteCaptain}
              />
            </div>
          </div>
        )}
      </main>

      {!isPhonePortrait && (
        <div aria-hidden="true" className="vn-ribbon-trim relative z-10 h-3.5 w-full shrink-0 border-t-2 border-[#0c120f]" />
      )}

      {activeModal === 'newgame' && (
        <NewGameModal
          hasExistingSave={hasExistingRun}
          onClose={() => setActiveModal('none')}
          onConfirm={(mode) => {
            setDifficulty(mode);
            setActiveModal('none');
            onNewGame(mode);
          }}
        />
      )}

      {activeModal === 'save' && (
        <SaveLoadModal
          currentState={currentState}
          canSaveCurrent={hasContinueSave}
          onSaveToSlot={() => { }}
          onLoadSlot={(slot) => {
            if (slot.state.campaignStatus === 'champion') {
              const capId =
                slot.state.routeCaptainId ??
                slot.state.team.players.find((p) => p.isCaptain)?.id;
              if (capId && !championIds.includes(capId)) {
                setChampionIds((prev) => [...prev, capId]);
              }
            }
            onLoadSlot(slot);
          }}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal onClose={() => setActiveModal('none')} />
      )}

      {activeModal === 'credits' && (
        <CreditsControlsModal onClose={() => setActiveModal('none')} />
      )}

      {activeModal === 'jukebox' && (
        <Suspense fallback={null}>
          <LazyJukeboxModal onClose={() => setActiveModal('none')} />
        </Suspense>
      )}
    </div>
  );
}