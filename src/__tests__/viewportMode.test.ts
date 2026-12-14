import { describe, expect, it } from 'vitest';
import { classifyViewport } from '../hooks/useViewportMode';

describe('classifyViewport', () => {
  it('classifies standard mobile portrait sizes as phone-portrait', () => {
    expect(classifyViewport(390, 844)).toBe('phone-portrait');
    expect(classifyViewport(360, 780)).toBe('phone-portrait');
  });

  it('classifies phones held sideways as phone-landscape-rotate', () => {
    expect(classifyViewport(844, 390)).toBe('phone-landscape-rotate');
    expect(classifyViewport(915, 412)).toBe('phone-landscape-rotate');
  });

  it('classifies tablets and desktop viewports as desktop', () => {
    expect(classifyViewport(1024, 768)).toBe('desktop');
    expect(classifyViewport(1280, 800)).toBe('desktop');
  });
});
