export const foregroundSections = ['expertise', 'projects', 'articles', 'quote', 'contact', 'footer'] as const;
export type ForegroundSection = typeof foregroundSections[number];
export interface HeroGlass {
  enabled: boolean;
  dim: number;
  blur: number;
  cinematic: boolean;
  cinemaOpacity: number;
  cinemaBlur: number;
  cardOpacity: number;
  cardBlur: number;
  animate: boolean;
  sectionOpacity: Record<ForegroundSection, number>;
}

function range(value: unknown, fallback: number, max: number, min = 0) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export function readGlass(input?: Partial<HeroGlass>): HeroGlass {
  return {
    enabled: input?.enabled !== false,
    dim: range(input?.dim, 30, 80),
    blur: range(input?.blur, 2, 10),
    cinematic: input?.cinematic !== false,
    cinemaOpacity: range(input?.cinemaOpacity, 25, 100),
    cinemaBlur: range(input?.cinemaBlur, 0, 24),
    cardOpacity: range(input?.cardOpacity, 85, 100, 60),
    cardBlur: range(input?.cardBlur, 12, 24),
    animate: input?.animate !== false,
    sectionOpacity: Object.fromEntries(foregroundSections.map(key =>
      [key, range(input?.sectionOpacity?.[key], 0, 100)])) as HeroGlass['sectionOpacity'],
  };
}

// Start only after even the bottom of a tall hero has entered the viewport.
export function revealProgress(contentTop: number, height: number, inset: number) {
  return range((height - contentTop) / Math.max(1, (height - inset) * 0.48), 0, 1);
}
