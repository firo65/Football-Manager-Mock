import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Download, RotateCcw, Trash2 } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

const AUTO_SAVE_KEY = 'futsal_manager_save_v1';
const SETTINGS_STORAGE_KEY = 'northstar_settings_v1';

function readStoredErrorLanguage(): 'en' | 'es' | 'ja' {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return 'en';
    const parsed = JSON.parse(raw) as { language?: unknown };
    if (parsed.language === 'es') return 'es';
    if (parsed.language === 'ja') return 'ja';
    return 'en';
  } catch {
    return 'en';
  }
}

/**
 * Top-level safety boundary preventing corrupted saves or unexpected render faults from blanking the screen.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected runtime error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Girls Can't Play runtime error:", error, info.componentStack);
  }

  handleDownloadBackup = () => {
    try {
      const raw = window.localStorage.getItem(AUTO_SAVE_KEY);
      if (!raw) return;
      const blob = new Blob([raw], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `girls-cant-play-recovery-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore storage export errors in restricted environments
    }
  };

  handleResetAutoSaveAndReload = () => {
    try {
      window.localStorage.removeItem(AUTO_SAVE_KEY);
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let hasAutoSave = false;
    try {
      hasAutoSave = Boolean(window.localStorage.getItem(AUTO_SAVE_KEY));
    } catch {
      hasAutoSave = false;
    }
    const lang = readStoredErrorLanguage();

    return (
      <div className="vn-embroidered-bg min-h-dvh w-full flex items-center justify-center p-5 text-[#f4efe6]">
        <div className="w-full max-w-md rounded-xl bg-[#1e1b18] border-2 border-[#0c120f] shadow-[6px_6px_0_#0c120f] overflow-hidden">
          <div className="px-5 py-3.5 bg-[#2b2724] border-b-2 border-[#0c120f] flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-[#fb7185] shrink-0" />
            <h1 className="font-display text-base font-black uppercase tracking-wide text-[#fde68a]">
              {lang === 'ja'
                ? '試合中断 — リカバリーモード'
                : lang === 'es'
                ? 'Partido interrumpido — Modo recuperación'
                : 'Match Interrupted — Recovery Mode'}
            </h1>
          </div>

          <div className="p-5 space-y-4">
            <p className="text-sm text-[#d8cfc4] leading-relaxed">
              {lang === 'ja'
                ? 'コートまたはストーリー画面の描画中に問題が発生しました。手動セーブスロットは無事です。'
                : lang === 'es'
                ? 'Algo salió mal al renderizar la cancha o la escena. Tus espacios de guardado manual están intactos.'
                : 'Something went wrong while rendering the court or story stage. Manual save slots are untouched.'}
            </p>

            {this.state.errorMessage && (
              <div className="p-2.5 rounded-sm bg-[#14110f] border border-[#524942] font-mono text-[11px] text-[#fda4af] break-words">
                {this.state.errorMessage}
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="w-full py-2.5 px-4 rounded-lg bg-[#fde68a] hover:bg-[#fef3c7] text-[#161e29] border-2 border-[#0c120f] shadow-[0_3px_0_#0c120f] font-display text-sm font-black uppercase tracking-wide inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#e11d48]" />
                {lang === 'ja'
                  ? 'ゲームを再読み込み'
                  : lang === 'es'
                  ? 'Recargar juego'
                  : 'Reload Game'}
              </button>

              {hasAutoSave && (
                <button
                  type="button"
                  onClick={this.handleDownloadBackup}
                  className="w-full py-2 px-4 rounded-lg bg-[#f5f0e6] hover:bg-white text-[#161e29] border-2 border-[#0c120f] shadow-[0_2px_0_#0c120f] font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#b45309]" />
                  {lang === 'ja'
                    ? 'オートセーブのバックアップをダウンロード (.json)'
                    : lang === 'es'
                    ? 'Descargar respaldo automático (.json)'
                    : 'Download Auto-Save Backup (.json)'}
                </button>
              )}

              {hasAutoSave && (
                <button
                  type="button"
                  onClick={this.handleResetAutoSaveAndReload}
                  className="w-full py-2 px-4 rounded-lg bg-[#2b2724] hover:bg-[#36302b] text-[#fecdd3] border border-[#e11d48]/70 font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-[#fb7185]" />
                  {lang === 'ja'
                    ? '破損したオートセーブを削除して再起動'
                    : lang === 'es'
                    ? 'Borrar autoguardado dañado y reiniciar'
                    : 'Clear Corrupted Auto-Save & Restart'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
}
