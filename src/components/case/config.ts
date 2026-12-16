import { palette } from "../../styles/theme";
import type { Phase, Rarity } from "./types";

export const RARITY_COLOR: Record<Rarity, string> = {
  blue: palette.sky,
  purple: palette.lavender,
  pink: palette.pink,
  red: palette.berry,
  gold: palette.gold,
};

export const RARITY_WEIGHTS: readonly [Rarity, number][] = [
  ["blue", 0.6],
  ["purple", 0.25],
  ["pink", 0.11],
  ["red", 0.04],
];

export const ROULETTE = {
  cardWidth: 140,
  gap: 8,
  stripLength: 60,
  winnerIndex: 52,
  startIndex: 3,
  startDelayMs: 500,
  spinMs: 7000,
  spinEasing: "cubic-bezier(0.08, 0.6, 0.12, 1)",
  teaseOffset: 0.9,
  teasePauseMs: 1200,
  wobbleMs: 500,
  slipMs: 1600,
  slipEasing: "cubic-bezier(0.45, 0, 0.25, 1)",
  winnerOffset: 0.35,
} as const;

export const STEP = ROULETTE.cardWidth + ROULETTE.gap;

export const CAPTIONS: Record<Exclude<Phase, "done">, string> = {
  idle: "",
  spinning: "",
  teasing: "",
  slipping: "",
};

export const DONE_NOTE = "Чекай трейд ^_^ И поделись елкой что получилось";

export const PRANK = {
  enabled: true,
  atMs: 2600,
  count: 14,
  staggerMs: 90,
  trashMs: 3000,
  jokeMs: 1500,
  jokeText: "))))",
  minSize: 90,
  sizeRange: 130,
  maxTilt: 25,
} as const;

export const GIFT = {
  openMs: 700,
} as const;