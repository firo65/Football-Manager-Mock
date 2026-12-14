import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { SQUAD_ART } from '../../characters/squadArt';
import { SQUAD_IDS, type SquadId } from './homeFeatured';

/**
 * Sprite width/height after trimming (see src/characters/home): each file is cropped to the
 * girl's visible bounds, feet on the bottom edge and body centered, so positions and
 * baselines line up exactly.
 */
const ASPECT = {
  idle: { player_01: 0.378, player_02: 0.681, player_03: 0.439, player_04: 0.301, player_05: 0.649 },
  happy: { player_01: 0.377, player_02: 0.656, player_03: 0.44, player_04: 0.301, player_05: 0.648 },
} as const;

/** Pale stage spotlight. Neutral on purpose: accent hues (e.g. green) turn muddy over hot pink. */
const SPOTLIGHT =
  'radial-gradient(circle, rgba(255,240,248,0.62) 0%, rgba(255,214,234,0.32) 36%, rgba(255,214,234,0) 68%)';

/** Heights in units of S. Every back-row girl is the same visible height, feet on one baseline. */
const BACK_H = 0.7;
/** Approximate half-width of a girl's BODY (not hair/arms) as a fraction of her height, and the gap kept between bodies. */
const BODY_HALF = 0.17;
const BODY_GAP = 0.07;

interface Slot {
  id: SquadId;
  featured: boolean;
  h: number;
  /** Horizontal center offset from the group's center, in units of S. */
  dx: number;
  z: number;
  order: number;
}

/** Left-to-right lineup: outer, inner, FEATURED, inner, outer, evenly spaced by sprite width. */
function buildLineup(featuredId: SquadId, others: SquadId[], squad: boolean) {
  const featuredH = squad ? 0.95 : 1.02;
  const ids: SquadId[] = squad
    ? ([others[2], others[0], featuredId, others[1], others[3]].filter(Boolean) as SquadId[])
    : [featuredId];
  const items = ids.map((id) => {
    const featured = id === featuredId;
    const h = featured ? featuredH : BACK_H;
    const w = (featured ? ASPECT.happy[id] : ASPECT.idle[id]) * h;
    return { id, featured, h, w };
  });
  const centers: number[] = [];
  items.forEach((it, k) => {
    const prev = items[k - 1];
    centers.push(
      k === 0 || !prev
        ? 0
        : (centers[k - 1] ?? 0) + (prev.h + it.h) * BODY_HALF + BODY_GAP
    );
  });
  const first = items[0];
  const last = items[items.length - 1];
  const left = (centers[0] ?? 0) - (first?.w ?? 0) / 2;
  const right = (centers[items.length - 1] ?? 0) + (last?.w ?? 0) / 2;
  const mid = (left + right) / 2;
  const slots: Slot[] = items.map((it, k) => ({
    id: it.id,
    featured: it.featured,
    h: it.h,
    dx: (centers[k] ?? 0) - mid,
    z: it.featured ? 3 : Math.abs(k - Math.floor(items.length / 2)) === 1 ? 2 : 1,
    order: k,
  }));
  return { slots, totalW: Math.max(0.2, right - left) };
}

/**
 * Squad key art: featured girl in front, the other four in a staggered V behind her.
 * Idle breathing is a uniform translateY only (no scale or squash).
 */
export function HomeKeyArt({
  featuredId,
  motionEnabled,
  variant,
  squad = true,
}: {
  featuredId: SquadId;
  motionEnabled: boolean;
  variant: 'stage' | 'bust';
  /** Show all five girls (no captain picked yet). When false, only the featured captain appears. */
  squad?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  // Pointer parallax: tiny shift, mouse only, off when motion is disabled.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !motionEnabled || variant !== 'stage') return;
    if (typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nx = e.clientX / window.innerWidth - 0.5;
        root.style.setProperty('--px', String(nx));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, [motionEnabled, variant]);

  // Goalkeeper takes the highest inner slot when she is in the back row.
  const others = (squad ? SQUAD_IDS.filter((id) => id !== featuredId) : []).sort(
    (a, b) => (a === 'player_05' ? -1 : 0) - (b === 'player_05' ? -1 : 0)
  );

  const breathe = motionEnabled ? 'home-art-breathe' : '';
  const decodeUrls =
    variant === 'bust'
      ? [SQUAD_ART[featuredId].happy]
      : [SQUAD_ART[featuredId].happy, ...others.map((id) => SQUAD_ART[id].back)];
  const ready = useDecoded(decodeUrls);

  if (variant === 'bust') {
    return (
      <div
        ref={rootRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {ready && (
          <>
            {/* Soft pale spotlight + one chalk center-circle ring (futsal court motif) */}
            <div
              className="absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 w-[110vw] max-w-[520px] aspect-square rounded-full"
              style={{ background: SPOTLIGHT }}
            />
            <div className="absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 w-[80vw] max-w-[360px] aspect-square rounded-full border-2 border-[#fffdf8]/30" />

            {/* Portrait cropped below the knees: the legs fade out before the title lockup */}
            <div className="absolute inset-x-0 top-[44px] h-[74dvh] flex items-end justify-center">
              <img
                src={SQUAD_ART[featuredId].happy}
                alt=""
                decoding="async"
                fetchPriority="high"
                className={`home-art-enter relative z-10 h-full w-auto max-w-[96vw] object-contain object-bottom ${breathe}`}
                style={{
                  maskImage: 'linear-gradient(180deg, #000 0%, #000 58%, transparent 82%)',
                  WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 58%, transparent 82%)',
                }}
              />
            </div>
          </>
        )}
      </div>
    );
  }

  const { slots, totalW } = buildLineup(featuredId, others, squad);
  const featuredSlot = slots.find((s) => s.featured);
  const fx = featuredSlot?.dx ?? 0;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none relative h-full w-full overflow-hidden"
      style={
        {
          '--px': 0,
          '--s': `min(88cqh, calc(92cqw / ${totalW.toFixed(3)}))`,
          '--lift': '5cqh',
          containerType: 'size',
        } as CSSProperties
      }
    >
      {ready && (
        <>
          {/* Soft pale spotlight + one chalk center-circle ring (echoes the futsal court), centered on the featured girl */}
          <div
            className="absolute rounded-full"
            style={{
              left: `calc(50% + var(--s) * ${fx})`,
              width: 'calc(var(--s) * 1.2)',
              height: 'calc(var(--s) * 1.2)',
              bottom: 'calc(var(--lift) + var(--s) * 0.0)',
              transform: 'translateX(-50%)',
              background: SPOTLIGHT,
            }}
          />
          <div
            className="absolute rounded-full border-2 border-[#fffdf8]/35"
            style={{
              left: `calc(50% + var(--s) * ${fx})`,
              width: 'calc(var(--s) * 0.8)',
              height: 'calc(var(--s) * 0.8)',
              bottom: 'calc(var(--lift) + var(--s) * 0.2)',
              transform: 'translateX(-50%)',
            }}
          />
          {/* Floor contact shadow, fully inside the frame */}
          <div
            className="absolute rounded-[50%] bg-[#2e0a24]/45 blur-[3px]"
            style={{
              left: `calc(50% + var(--s) * ${fx})`,
              width: 'calc(var(--s) * 0.42)',
              height: 'calc(var(--s) * 0.05)',
              bottom: 'calc(var(--lift) - var(--s) * 0.022)',
              transform: 'translateX(-50%)',
            }}
          />
          {slots.map((slot) => (
            <div
              key={slot.id}
              className="home-art-enter absolute"
              style={
                {
                  bottom: 'var(--lift)',
                  left: `calc(50% + var(--s) * ${slot.dx})`,
                  height: `calc(var(--s) * ${slot.h})`,
                  zIndex: slot.z,
                  transform: 'translateX(-50%)',
                  '--art-step': slot.featured ? 4 : slot.order,
                } as CSSProperties
              }
            >
              <div
                className={`h-full ${breathe}`}
                style={{
                  transform: `translateX(calc(var(--px, 0) * ${slot.featured ? 10 : -6}px))`,
                  animationDelay: slot.featured ? undefined : `${slot.order * -1.1}s`,
                }}
              >
                <img
                  src={slot.featured ? SQUAD_ART[slot.id].happy : SQUAD_ART[slot.id].back}
                  alt=""
                  decoding="async"
                  fetchPriority={slot.featured ? 'high' : undefined}
                  className="block h-full w-auto max-w-none"
                />
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

/** Decodes images off the critical path; returns true once all are decoded (or after a 1.5s cap). */
function useDecoded(urls: string[]): boolean {
  const [ready, setReady] = useState(false);
  const key = urls.join('|');
  useEffect(() => {
    let cancelled = false;
    setReady(false);
    const done = () => {
      if (!cancelled) setReady(true);
    };
    const timer = window.setTimeout(done, 1500);
    Promise.all(
      key.split('|').map((src) => {
        const img = new Image();
        img.src = src;
        return img.decode().catch(() => undefined);
      })
    ).then(() => {
      window.clearTimeout(timer);
      done();
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [key]);
  return ready;
}
