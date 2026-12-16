import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { DEF_BY_ID, STAGE, STAR_ID } from "./config";
import { clamp } from "./geometry";
import { GarlandDock } from "./GarlandDock";
import { OrnamentDock } from "./OrnamentDock";
import { OrnamentShape } from "./OrnamentShape";
import { TreeStage } from "./TreeStage";
import { useDecoration } from "./useDecoration";
import type { PlacedOrnament } from "./types";
import "./tree.css";

type DragState = { uid: string | null; defId: string; x: number; y: number };

type Props = {
  photoSrc?: string;
  stageAside?: ReactNode;
  onStarPlaced?: () => void;
};

export function DecorateTree({ photoSrc, stageAside, onStarPlaced }: Props) {
  const deco = useDecoration();
  const { place, erase, undoGarland, hasStar, tool } = deco;
  const [drag, setDrag] = useState<DragState | null>(null);
  const hitAreaRef = useRef<HTMLDivElement | null>(null);
  const starFiredRef = useRef(false);

  useEffect(() => {
    if (!hasStar || starFiredRef.current) return;
    starFiredRef.current = true;
    onStarPlaced?.();
  }, [hasStar, onStarPlaced]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ") {
        e.preventDefault();
        undoGarland();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [undoGarland]);

  const grabFromDock = useCallback((defId: string, e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setDrag({ uid: null, defId, x: e.clientX, y: e.clientY });
  }, []);

  const handleOrnamentPointerDown = useCallback(
    (item: PlacedOrnament, e: ReactPointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      if (tool === "eraser") {
        erase([], [item.uid]);
        return;
      }
      setDrag({ uid: item.uid, defId: item.defId, x: e.clientX, y: e.clientY });
    },
    [tool, erase],
  );

  const dragUid = drag?.uid ?? null;
  const dragDefId = drag?.defId ?? null;

  useEffect(() => {
    if (!dragDefId) return;
    const uid = dragUid;
    const defId = dragDefId;

    const drop = (x: number, y: number) => {
      const rect = hitAreaRef.current?.getBoundingClientRect();
      const inside = rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
      if (!rect || !inside) {
        if (uid) erase([], [uid]);
        return;
      }
      const nx = clamp((x - rect.left) / rect.width, STAGE.edge, 1 - STAGE.edge);
      const ny = clamp((y - rect.top) / rect.height, STAGE.edge, 1 - STAGE.edge);
      place(uid, defId, nx, ny);
    };

    const handleMove = (e: PointerEvent) => setDrag((d) => d && { ...d, x: e.clientX, y: e.clientY });
    const handleUp = (e: PointerEvent) => {
      drop(e.clientX, e.clientY);
      setDrag(null);
    };
    const handleCancel = () => setDrag(null);

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
    };
  }, [dragUid, dragDefId, place, erase]);

  const dragDef = drag ? DEF_BY_ID[drag.defId] : null;

  return (
    <div className={`decorate${drag ? " is-dragging" : ""}`}>
      <GarlandDock tool={tool} onSelect={deco.selectTool} />

      <section className="decorate__center">
        <div className="stage-wrap">
          <TreeStage
            photoSrc={photoSrc}
            garlands={deco.garlands}
            placed={deco.placed}
            tool={tool}
            draggingUid={dragUid}
            hitAreaRef={hitAreaRef}
            onGarlandDrawn={deco.addGarland}
            onErase={erase}
            onOrnamentPointerDown={handleOrnamentPointerDown}
          />
          {stageAside && <div className="stage-wrap__aside">{stageAside}</div>}
        </div>
      </section>

      <OrnamentDock hideStar={hasStar || dragDefId === STAR_ID} onGrab={grabFromDock} />

      {drag && dragDef && (
        <div
          className={`drag-ghost ornament--${dragDef.kind}`}
          style={{ transform: `translate3d(${drag.x}px, ${drag.y}px, 0) translate(-50%, -50%) scale(1.1)` }}
        >
          <OrnamentShape def={dragDef} />
        </div>
      )}
    </div>
  );
}
