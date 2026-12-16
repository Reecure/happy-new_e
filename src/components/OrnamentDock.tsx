import type { PointerEvent as ReactPointerEvent } from "react";
import { ORNAMENTS, STAR_ID } from "./config";
import { OrnamentShape } from "./OrnamentShape";
import type { OrnamentDef } from "./types";

type Props = {
  hideStar: boolean;
  onGrab: (defId: string, e: ReactPointerEvent) => void;
};

const dockSize = (def: OrnamentDef) => (def.kind === "star" ? 40 : Math.round(def.size * 0.85));

export function OrnamentDock({ hideStar, onGrab }: Props) {
  const renderSlot = (def: OrnamentDef) => (
    <div key={def.id} className="dock__slot">
      {!(def.id === STAR_ID && hideStar) && (
        <div className={`dock__item ornament--${def.kind}`} onPointerDown={(e) => onGrab(def.id, e)}>
          <OrnamentShape def={def} size={dockSize(def)} />
        </div>
      )}
    </div>
  );

  return <aside className="dock">{ORNAMENTS.map(renderSlot)}</aside>;
}
