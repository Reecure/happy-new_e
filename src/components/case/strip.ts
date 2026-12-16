import { RARITY_WEIGHTS } from "./config";
import type { CaseItem, Rarity, StripCell } from "./types";

const pickRarity = (rng: () => number): Rarity => {
  let r = rng();
  for (const [rarity, weight] of RARITY_WEIGHTS) {
    if (r < weight) return rarity;
    r -= weight;
  }
  return RARITY_WEIGHTS[0][0];
};

type BuildOptions = {
  pool: readonly CaseItem[];
  winner: CaseItem;
  tease: CaseItem;
  length: number;
  winnerIndex: number;
  rng?: () => number;
};

export function buildStrip({ pool, winner, tease, length, winnerIndex, rng = Math.random }: BuildOptions): StripCell[] {
  const fillers = pool.filter((item) => item.id !== winner.id && item.rarity !== "gold");

  const pick = () => {
    const rarity = pickRarity(rng);
    const options = fillers.filter((item) => item.rarity === rarity);
    const list = options.length ? options : fillers;
    return list[Math.floor(rng() * list.length)];
  };

  return Array.from({ length }, (_, i) => {
    const item = i === winnerIndex ? winner : i === winnerIndex - 1 ? tease : pick();
    return { key: `${i}-${item.id}`, item };
  });
}
