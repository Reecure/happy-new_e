import type { CSSProperties } from "react";
import { RARITY_COLOR, ROULETTE } from "./config";
import type { CaseItem } from "./types";

type Props = {
  item: CaseItem;
  state?: "teased" | "winner" | "dimmed";
};

export function CaseCard({ item, state }: Props) {
  const style = { width: ROULETTE.cardWidth, "--rarity": RARITY_COLOR[item.rarity] } as CSSProperties;

  return (
    <div className={`case-card rarity--${item.rarity}${state ? ` is-${state}` : ""}`} style={style}>
      <div className="case-card__art">
        {item.image ? (
          <img src={item.image} alt="" draggable={false} />
        ) : item.rarity === "gold" ? (
          <span className="case-card__star">★</span>
        ) : (
          <span className="case-card__placeholder" />
        )}
      </div>
      <div className="case-card__name">
        <span className="case-card__weapon">{item.weapon}</span>
        <span className="case-card__skin">{item.skin}</span>
      </div>
    </div>
  );
}
