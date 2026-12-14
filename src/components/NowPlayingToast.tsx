import { useEffect, useRef, useState } from 'react';
import { Disc3 } from 'lucide-react';
import { useGameAudio } from '../audio/AudioContext';
import { localizeBgmMood, OST_TRACKS, type OstTrackId } from '../audio/ostCatalog';
import { useGameSettings } from '../GameSettingsContext';
import { useViewportMode } from '../hooks/useViewportMode';
import { tr } from '../i18n';

export function NowPlayingToast({
  suppressed = false,
}: {
  suppressed?: boolean;
}) {
  const { activeTrackId, activeMood, manualTrackId, isPaused } = useGameAudio();
  const { settings } = useGameSettings();
  const { isPhonePortrait } = useViewportMode();
  const [visibleTrackId, setVisibleTrackId] = useState<OstTrackId | null>(null);
  const [isFading, setIsFading] = useState(false);
  const lastShownRef = useRef<OstTrackId | null>(null);
  const suppressedRef = useRef<boolean>(suppressed);
  suppressedRef.current = suppressed;

  useEffect(() => {
    if (suppressed) {
      setVisibleTrackId(null);
      setIsFading(false);
    }
  }, [suppressed]);

  useEffect(() => {
    if (!activeTrackId) {
      lastShownRef.current = null;
      setVisibleTrackId(null);
      setIsFading(false);
      return;
    }
    if (settings.isMuted || isPaused) {
      setVisibleTrackId(null);
      setIsFading(false);
      return;
    }
    if (lastShownRef.current === activeTrackId) return;
    lastShownRef.current = activeTrackId;
    if (suppressedRef.current) {
      setVisibleTrackId(null);
      setIsFading(false);
      return;
    }
    setIsFading(false);
    setVisibleTrackId(activeTrackId);
  }, [activeTrackId, isPaused, settings.isMuted]);

  useEffect(() => {
    if (!visibleTrackId) return;
    const fadeTimer = window.setTimeout(() => {
      setIsFading(true);
    }, 5200);
    const hideTimer = window.setTimeout(() => {
      setVisibleTrackId(null);
      setIsFading(false);
    }, 5800);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visibleTrackId]);

  if (isPhonePortrait || suppressed || !visibleTrackId) return null;
  const track = OST_TRACKS[visibleTrackId];
  if (!track) return null;

  const isManual = manualTrackId !== null;
  const language = settings.language;
  const statusTag = isManual
    ? tr(language, 'JUKEBOX OVERRIDE', 'JUKEBOX MANUAL', 'ジュークボックス手動')
    : `${tr(language, 'NOW PLAYING', 'SONANDO', '再生中')} · ${localizeBgmMood(activeMood, language).toUpperCase()}`;
  const tickerText = track.title.toUpperCase();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[min(94vw,620px)] transition-opacity duration-500 ${
        isFading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex items-center pl-5 sm:pl-6">
        {/* Left Circular Disc Emblem */}
        <div
          className="absolute left-0 z-10 w-11 h-11 rounded-full bg-[#161e29] border-2 border-[#fde68a] shadow-[0_3px_12px_rgba(0,0,0,0.65)] flex items-center justify-center"
          style={{ boxShadow: `0 3px 12px rgba(0,0,0,0.65), 0 0 0 2px #0c120f` }}
        >
          <Disc3
            className="w-6 h-6 animate-spin [animation-duration:4.5s]"
            style={{ color: track.accentHex || '#fde68a' }}
          />
        </div>

        {/* Two-Tone Trax Bar */}
        <div className="w-full rounded-r-sm border-2 border-[#0c120f] shadow-[4px_4px_0_#0c120f] overflow-hidden">
          {/* Top Cream Header Strip */}
          <div className="flex items-center justify-between gap-2 pl-8 pr-3 py-0.5 bg-[#f5f0e6] text-[#161e29] border-b border-[#0c120f]">
            <span className="font-mono text-[10px] font-black tracking-wider uppercase truncate">
              {statusTag}
            </span>
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#475569] shrink-0">
              {track.moodTag}
            </span>
          </div>

          {/* Bottom Dark Ticker Strip with Centered Fading Entrance/Exit */}
          <div className="bg-[#161e29]/95 pl-7 pr-3 py-1 flex justify-center">
            <div className="w-[82%] sm:w-[76%] overflow-hidden text-center [mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_82%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_82%,transparent_100%)]">
              <span
                key={visibleTrackId}
                className="animate-now-playing-marquee font-display text-xs sm:text-[13px] font-black tracking-wide text-[#fde68a]"
              >
                {tickerText}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
