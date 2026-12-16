import { palette } from "../styles/theme";
import type { OrnamentDef, Skein, SkeinId } from "./types";

export const SKEINS: readonly Skein[] = [
  { id: "warm", label: "Тёплая гирлянда", colors: [palette.gold] },
  { id: "rgb", label: "RGB гирлянда", colors: [palette.berry, palette.mint, palette.sky] },
  { id: "mint", label: "Зелёная гирлянда", colors: [palette.mint] },
];

export const SKEIN_BY_ID = Object.fromEntries(SKEINS.map((s) => [s.id, s])) as Record<SkeinId, Skein>;

export const STAR_ID = "star";

export const ORNAMENTS: readonly OrnamentDef[] = [
  { id: STAR_ID, kind: "star", color: palette.gold, size: 64 },
  { id: "ball-berry", kind: "ball", color: palette.berry, size: 44 },
  { id: "ball-sky", kind: "ball", color: palette.sky, size: 40 },
  { id: "ball-lavender", kind: "ball", color: palette.lavender, size: 42 },
  { id: "ball-pink", kind: "ball", color: palette.pink, size: 36 },
  { id: "cucumber", kind: "cucumber", color: palette.mint, size: 26 },
];

export const DEF_BY_ID = Object.fromEntries(ORNAMENTS.map((d) => [d.id, d])) as Record<string, OrnamentDef>;

export const STAGE = {
  defaultAspect: 3 / 4,
  edge: 0.03,
} as const;

export const DRAW = {
  minLengthPx: 40,
  sampleStepPx: 6,
  smoothRadius: 2,
  lightStepPx: 26,
  lightRadius: 4.5,
} as const;

export const ERASER = {
  radiusPx: 16,
  stepPx: 8,
} as const;
