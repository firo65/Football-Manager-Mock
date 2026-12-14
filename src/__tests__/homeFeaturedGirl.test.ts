import { describe, expect, it } from 'vitest';
import { pickFeaturedGirl, SQUAD_IDS } from '../components/home/homeFeatured';

describe('pickFeaturedGirl', () => {
  it('features the selected captain when a save has one', () => {
    expect(pickFeaturedGirl('player_03', true, 7)).toBe('player_03');
  });

  it('ignores the captain id until one is actually selected', () => {
    expect(pickFeaturedGirl('player_03', false, 0)).toBe('player_01');
  });

  it('ignores unknown captain ids', () => {
    expect(pickFeaturedGirl('player_99', true, 1)).toBe('player_02');
  });

  it('rotates through all five girls across visits', () => {
    const seen = new Set(
      [0, 1, 2, 3, 4].map((i) => pickFeaturedGirl(null, false, i))
    );
    expect(seen.size).toBe(SQUAD_IDS.length);
  });

  it('survives corrupted visit indexes', () => {
    expect(SQUAD_IDS).toContain(pickFeaturedGirl(null, false, NaN));
    expect(SQUAD_IDS).toContain(pickFeaturedGirl(null, false, -3));
    expect(SQUAD_IDS).toContain(pickFeaturedGirl(null, false, Infinity));
  });
});
