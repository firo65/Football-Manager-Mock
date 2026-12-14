import { useEffect, useState } from 'react';

export type ViewportMode = 'desktop' | 'phone-portrait' | 'phone-landscape-rotate';

/**
 * Classifies viewport dimensions for portrait-only phone support:
 * - `phone-portrait`: standard portrait mobile viewports (width < 640)
 * - `phone-landscape-rotate`: phones held sideways (height <= 500 && width < 1050)
 * - `desktop`: tablets and desktop screens
 */
export function classifyViewport(width: number, height: number): ViewportMode {
  if (width < 640 && height >= width) {
    return 'phone-portrait';
  }
  if (height <= 500 && width < 1050) {
    return 'phone-landscape-rotate';
  }
  if (width < 640) {
    return 'phone-portrait';
  }
  return 'desktop';
}

function readCurrentViewportMode(): ViewportMode {
  if (typeof window === 'undefined') {
    return 'desktop';
  }
  return classifyViewport(window.innerWidth, window.innerHeight);
}

/**
 * Tracks the active viewport classification across window resizes and
 * orientation changes, mirroring the mode onto `html[data-viewport-mode]`.
 */
export function useViewportMode() {
  const [mode, setMode] = useState<ViewportMode>(() => readCurrentViewportMode());

  useEffect(() => {
    const syncMode = () => {
      const next = readCurrentViewportMode();
      setMode((prev) => (prev === next ? prev : next));
    };

    syncMode();
    window.addEventListener('resize', syncMode);
    window.addEventListener('orientationchange', syncMode);

    return () => {
      window.removeEventListener('resize', syncMode);
      window.removeEventListener('orientationchange', syncMode);
    };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.viewportMode = mode;
    }
  }, [mode]);

  return {
    mode,
    isPhone: mode !== 'desktop',
    isPhonePortrait: mode === 'phone-portrait',
    isRotatedPhone: mode === 'phone-landscape-rotate',
    isDesktop: mode === 'desktop',
  };
}
