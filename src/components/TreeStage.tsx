import { useCallback, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { DEF_BY_ID, DRAW, ERASER, SKEIN_BY_ID, STAGE } from "./config";
import { clamp, distance, normalize, polylineLength, resample, smooth } from "./geometry";
import { GarlandLayer } from "./GarlandLayer";
import { OrnamentShape } from "./OrnamentShape";
import { useElementSize } from "./useElementSize";
import type { Garland, PlacedOrnament, Point, SkeinId, Tool } from "./types";

type Props = {
  photoSrc?: string;
  garlands: Garland[];
  placed: PlacedOrnament[];
  tool: Tool;
  draggingUid: string | null;
  hitAreaRef: { current: HTMLDivElement | null };
  onGarlandDrawn: (skeinId: SkeinId, points: Point[]) => void;
  onErase: (garlandIds: string[], uids: string[]) => void;
  onOrnamentPointerDown: (item: PlacedOrnament, e: ReactPointerEvent) => void;
};

const swingDelay = (id: string) => 0.45 + ([...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 15) / 10;

export function TreeStage({
  photoSrc,
  garlands,
  placed,
  tool,
  draggingUid,
  hitAreaRef,
  onGarlandDrawn,
  onErase,
  onOrnamentPointerDown,
}: Props) {
  const [setSizeNode, size] = useElementSize<HTMLDivElement>();
  const [aspect, setAspect] = useState<number>(STAGE.defaultAspect);
  const [draft, setDraft] = useState<Point[] | null>(null);
  const [eraserPos, setEraserPos] = useState<Point | null>(null);
  const draftRef = useRef<Point[] | null>(null);
  const eraseFromRef = useRef<Point | null>(null);

  const skein = tool && tool !== "eraser" ? SKEIN_BY_ID[tool] : null;
  const isErasing = tool === "eraser";

  const setNode = useCallback(
    (el: HTMLDivElement | null) => {
      hitAreaRef.current = el;
      setSizeNode(el);
    },
    [hitAreaRef, setSizeNode],
  );

  const toLocal = (e: ReactPointerEvent<HTMLDivElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: clamp(e.clientX - rect.left, 0, rect.width),
      y: clamp(e.clientY - rect.top, 0, rect.height),
    };
  };

  const eraseAlong = (from: Point, to: Point) => {
    if (!size.width || !size.height) return;
    const probes = resample([from, to], ERASER.stepPx);
    const r2 = ERASER.radiusPx ** 2;
    const near = (x: number, y: number, extra = 0) =>
      probes.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 <= r2 + extra);

    const garlandIds = garlands
      .filter((g) => g.points.some((q) => near(q.x * size.width, q.y * size.height)))
      .map((g) => g.id);

    const uids = placed
      .filter((item) => {
        const half = (DEF_BY_ID[item.defId]?.size ?? 0) / 2;
        return near(item.x * size.width, item.y * size.height, half * half);
      })
      .map((item) => item.uid);

    if (garlandIds.length || uids.length) onErase(garlandIds, uids);
  };

  const resetDraft = () => {
    draftRef.current = null;
    eraseFromRef.current = null;
    setDraft(null);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (!skein && !isErasing)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toLocal(e);
    if (isErasing) {
      eraseFromRef.current = p;
      eraseAlong(p, p);
      return;
    }
    draftRef.current = [p];
    setDraft([p]);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = toLocal(e);

    if (isErasing) {
      setEraserPos(p);
      const from = eraseFromRef.current;
      if (from) {
        eraseAlong(from, p);
        eraseFromRef.current = p;
      }
      return;
    }

    const current = draftRef.current;
    if (!current || distance(p, current[current.length - 1]) < 2) return;
    const next = [...current, p];
    draftRef.current = next;
    setDraft(next);
  };

  const handlePointerUp = () => {
    const current = draftRef.current;
    resetDraft();
    if (!current || !skein || !size.width || !size.height) return;
    if (polylineLength(current) < DRAW.minLengthPx) return;
    const points = smooth(resample(current, DRAW.sampleStepPx), DRAW.smoothRadius);
    onGarlandDrawn(skein.id, normalize(points, size));
  };

  const toolClass = skein ? " is-tool-draw" : isErasing ? " is-tool-erase" : "";

  return (
    <div
      ref={setNode}
      className={`tree-stage${toolClass}`}
      style={{ aspectRatio: aspect }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={resetDraft}
      onPointerLeave={() => setEraserPos(null)}
    >
      {photoSrc ? (
        <img
          className="tree-stage__photo photo-frame"
          src={photoSrc}
          alt=""
          draggable={false}
          onLoad={(e) => {
            const { naturalWidth, naturalHeight } = e.currentTarget;
            if (naturalWidth && naturalHeight) setAspect(naturalWidth / naturalHeight);
          }}
        />
      ) : (
        <div className="tree-stage__placeholder photo-frame" />
      )}

      <GarlandLayer garlands={garlands} draft={draft && skein ? { skein, points: draft } : null} size={size} />

      <div className="tree-stage__ornaments">
        {placed.map((item) => {
          const def = DEF_BY_ID[item.defId];
          if (!def || item.uid === draggingUid) return null;
          return (
            <div
              key={`${item.uid}-${item.placedAt}`}
              className={`placed-ornament ornament--${def.kind}`}
              style={{
                left: `${item.x * 100}%`,
                top: `${item.y * 100}%`,
                zIndex: def.kind === "star" ? 2 : 1,
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                onOrnamentPointerDown(item, e);
              }}
            >
              <div className="placed-ornament__swing" style={{ animationDelay: `0s, ${swingDelay(item.uid)}s` }}>
                <OrnamentShape def={def} />
              </div>
            </div>
          );
        })}
      </div>

      {isErasing && eraserPos && (
        <div
          className="eraser-cursor"
          style={{
            left: eraserPos.x,
            top: eraserPos.y,
            width: ERASER.radiusPx * 2,
            height: ERASER.radiusPx * 2,
          }}
        />
      )}
    </div>
  );
}
