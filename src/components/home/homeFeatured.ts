export const SQUAD_IDS = [
  'player_01',
  'player_02',
  'player_03',
  'player_04',
  'player_05',
] as const;

export type SquadId = (typeof SQUAD_IDS)[number];

export const SQUAD_ROSTER: Record<
  SquadId,
  { name: string; number: string; accentHex: string }
> = {
  player_01: { name: 'Giovanna', number: '#9', accentHex: '#f43f5e' },
  player_02: { name: 'Nara', number: '#10', accentHex: '#22c55e' },
  player_03: { name: 'Sofia', number: '#4', accentHex: '#06b6d4' },
  player_04: { name: 'Mara', number: '#5', accentHex: '#6366f1' },
  player_05: { name: 'Nastya', number: '#1', accentHex: '#3b82f6' },
};

export function isSquadId(id: unknown): id is SquadId {
  return typeof id === 'string' && (SQUAD_IDS as readonly string[]).includes(id);
}

/**
 * Featured girl for the home key art.
 * 1. A save with a selected captain features that captain.
 * 2. Otherwise rotate through all five by visit index (safe for NaN/negatives).
 */
export function pickFeaturedGirl(
  captainId: string | null | undefined,
  hasSelectedCaptain: boolean,
  visitIndex: number
): SquadId {
  if (hasSelectedCaptain && isSquadId(captainId)) return captainId;
  const n = SQUAD_IDS.length;
  const safe = Number.isFinite(visitIndex) ? Math.trunc(visitIndex) : 0;
  return SQUAD_IDS[((safe % n) + n) % n] ?? 'player_01';
}

const VISIT_KEY = 'gcp_home_visit_index';

/** Reads and increments the persisted visit counter (rotation across visits). */
export function consumeVisitIndex(): number {
  try {
    const raw = window.localStorage.getItem(VISIT_KEY);
    const current = Number.parseInt(raw ?? '0', 10);
    const index = Number.isFinite(current) && current >= 0 ? current : 0;
    window.localStorage.setItem(VISIT_KEY, String(index + 1));
    return index;
  } catch {
    return 0;
  }
}
