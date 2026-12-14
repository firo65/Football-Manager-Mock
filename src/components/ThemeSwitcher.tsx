import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Check, Palette, X } from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';
import { useGameSettings } from '../GameSettingsContext';
import { tr } from '../i18n';
import {
  getUiThemeLabel,
  getUiThemeSubtitle,
  UI_THEMES,
  type UiThemeId,
} from '../themes/uiThemes';

interface PopoverCoords {
  top: number;
  right: number;
  maxHeight: number;
}

export function ThemeSwitcher({
  variant = 'header',
}: {
  variant?: 'header' | 'floating';
}) {
  const { settings, setUiTheme } = useGameSettings();
  const language = settings.language;
  const activeTheme = settings.uiTheme;

  const popoverId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const radioRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords>({
    top: 56,
    right: 16,
    maxHeight: 420,
  });

  const activeThemeDef =
    UI_THEMES.find((theme) => theme.id === activeTheme) ?? UI_THEMES[0]!;

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger || typeof window === 'undefined') return;
    const rect = trigger.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const top = Math.max(8, Math.round(rect.bottom + 8));
    const right = Math.max(8, Math.round(viewportW - rect.right));
    const maxHeight = Math.max(200, Math.round(viewportH - top - 16));
    setCoords({ top, right, maxHeight });
  }, []);

  useEffect(() => {
    const popover = popoverRef.current;
    if (!popover) return;

    const handleToggle = (event: Event) => {
      const toggleEvent = event as ToggleEvent;
      const openNow = toggleEvent.newState === 'open';
      setIsOpen(openNow);
      if (openNow) {
        updatePosition();
        requestAnimationFrame(() => {
          const activeIndex = Math.max(
            0,
            UI_THEMES.findIndex((theme) => theme.id === activeTheme)
          );
          radioRefs.current[activeIndex]?.focus();
        });
      }
    };

    popover.addEventListener('toggle', handleToggle);
    return () => popover.removeEventListener('toggle', handleToggle);
  }, [activeTheme, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;
    const handleViewportChange = () => updatePosition();
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, { passive: true });
    return () => {
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange);
    };
  }, [isOpen, updatePosition]);

  const handleTogglePopover = () => {
    audioEngine.playSfx('ui_click');
    updatePosition();
    const popover = popoverRef.current as
      | (HTMLDivElement & { togglePopover?: () => boolean })
      | null;
    if (popover && typeof popover.togglePopover === 'function') {
      popover.togglePopover();
    }
  };

  const handleClosePopover = () => {
    const popover = popoverRef.current as
      | (HTMLDivElement & { hidePopover?: () => void })
      | null;
    if (popover && typeof popover.hidePopover === 'function') {
      popover.hidePopover();
    }
    triggerRef.current?.focus();
  };

  const handleSelectTheme = (themeId: UiThemeId) => {
    audioEngine.playSfx('ui_click');
    setUiTheme(themeId);
  };

  const handleRadioKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const count = UI_THEMES.length;
    let nextIndex = -1;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % count;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = count - 1;
    } else if (event.key === 'Escape') {
      event.preventDefault();
      handleClosePopover();
      return;
    }

    if (nextIndex >= 0) {
      event.preventDefault();
      const targetTheme = UI_THEMES[nextIndex];
      if (!targetTheme) return;
      radioRefs.current[nextIndex]?.focus();
      setUiTheme(targetTheme.id);
      audioEngine.playSfx('ui_click');
    }
  };

  const triggerLabel = tr(
    language,
    'UI Color Theme',
    'Paleta de colores',
    'カラーテーマ'
  );

  const buttonClassName =
    variant === 'floating'
      ? 'home-chip inline-flex items-center gap-1.5 px-2.5 h-9 hover:bg-[#241a26] transition cursor-pointer active:translate-y-0.5'
      : 'inline-flex items-center gap-1.5 p-1.5 rounded-sm bg-[#3d3630] hover:bg-[#4a423b] border-2 border-[#0c120f] text-[#f4efe6] transition cursor-pointer active:translate-y-0.5';

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleTogglePopover}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={popoverId}
        title={`${triggerLabel}: ${getUiThemeLabel(activeThemeDef, language)}`}
        aria-label={`${triggerLabel}: ${getUiThemeLabel(activeThemeDef, language)}`}
        className={buttonClassName}
      >
        <Palette className="w-3.5 h-3.5 text-[#fde68a] shrink-0" />
        <span
          aria-hidden="true"
          className="theme-swatch hidden sm:inline-block w-3 h-3 rounded-xs border border-[#0c120f] shrink-0"
          style={{ backgroundImage: activeThemeDef.gradientCss }}
        />
      </button>

      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        role="dialog"
        aria-label={triggerLabel}
        style={{
          position: 'fixed',
          inset: 'auto',
          top: `${coords.top}px`,
          right: `${coords.right}px`,
          maxHeight: `${coords.maxHeight}px`,
          margin: 0,
        }}
        className="theme-popover-menu w-[18.5rem] max-w-[calc(100vw-1rem)] overflow-y-auto rounded bg-[#2b2724] border-2 border-[#0c120f] shadow-[5px_5px_0_#0c120f] text-[#f4efe6] p-0"
      >
        <div className="flex items-center justify-between px-3 py-2 bg-[#1e1b18] border-b-2 border-[#0c120f]">
          <div className="flex items-center gap-1.5 min-w-0">
            <Palette className="w-3.5 h-3.5 text-[#fde68a] shrink-0" />
            <span className="font-mono text-[11px] font-black uppercase tracking-wider text-[#fde68a] truncate">
              {triggerLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClosePopover}
            aria-label={tr(language, 'Close theme menu', 'Cerrar paleta', 'テーマを閉じる')}
            className="p-1 rounded-sm bg-[#3d3630] hover:bg-[#4a423b] border border-[#0c120f] text-[#f4efe6] transition cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>

        <div
          role="radiogroup"
          aria-label={triggerLabel}
          className="p-2 space-y-1.5"
        >
          {UI_THEMES.map((theme, index) => {
            const active = activeTheme === theme.id;
            const title = getUiThemeLabel(theme, language);
            const subtitle = getUiThemeSubtitle(theme, language);

            return (
              <button
                key={theme.id}
                ref={(el) => {
                  radioRefs.current[index] = el;
                }}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleSelectTheme(theme.id)}
                onKeyDown={(event) => handleRadioKeyDown(event, index)}
                className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-sm border-2 text-left transition cursor-pointer ${
                  active
                    ? 'bg-[#36302b] border-[#fde68a] shadow-[2px_2px_0_#0c120f]'
                    : 'bg-[#1e1b18] border-[#524942] hover:bg-[#36302b] hover:border-[#b5aba0]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    aria-hidden="true"
                    className="theme-swatch grid grid-cols-2 grid-rows-2 w-7 h-7 rounded-xs overflow-hidden border-2 border-[#0c120f] shrink-0"
                  >
                    {theme.swatches.map((hex, swatchIndex) => (
                      <span
                        key={`${theme.id}-${swatchIndex}`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] font-bold text-[#b5aba0]">
                        {theme.code}.
                      </span>
                      <span className="font-display text-xs font-black tracking-wide text-[#f4efe6] truncate">
                        {title}
                      </span>
                    </div>
                    <div className="font-mono text-[10px] text-[#d8cfc4] truncate">
                      {subtitle}
                    </div>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded-xs border-2 flex items-center justify-center shrink-0 ${
                    active
                      ? 'bg-[#fde68a] border-[#0c120f] text-[#161e29]'
                      : 'bg-[#2b2724] border-[#524942] text-transparent'
                  }`}
                >
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
