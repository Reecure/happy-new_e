import { useLayoutEffect, useState } from "react";
import { WALL_STICKERS } from "./wall";
import "./wall.css";

type Rect = { left: number; top: number; right: number; bottom: number };

type Placed = { id: string; src: string; x: number; y: number; size: number; tilt: number; delay: number };

const WALL = {
  seed: 2026,
  gap: 20,
  edge: 24,
  minSize: 100,
  maxSize: 220,
  coverage: 0.55,
  sizeJitter: 0.18,
  aspect: 1.15,
  candidates: 32,
  maxTilt: 11,
  staggerMs: 70,
} as const;

const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const rectOf = (selector: string, index = 0): Rect | null => {
  const el = document.querySelectorAll(selector)[index];
  return el ? el.getBoundingClientRect() : null;
};

const intersects = (a: Rect, b: Rect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

function measureZones(): { zones: Rect[]; blockers: Rect[] } | null {
  const stage = rectOf(".tree-stage");
  const dockLeft = rectOf(".dock", 0);
  const dockRight = rectOf(".dock", 1);
  if (!stage || !dockLeft || !dockRight) return null;

  const top = WALL.edge;
  const bottom = window.innerHeight - WALL.edge;
  const zones = [
    { left: dockLeft.right + WALL.gap, right: stage.left - WALL.gap, top, bottom },
    { left: stage.right + WALL.gap, right: dockRight.left - WALL.gap, top, bottom },
  ].filter((z) => z.right - z.left > WALL.minSize * 0.6);

  const ring = rectOf(".recap-entry");
  const blockers = ring
      ? [{ left: ring.left - WALL.gap, top: ring.top - WALL.gap, right: ring.right + WALL.gap, bottom: ring.bottom + WALL.gap }]
      : [];

  return { zones, blockers };
}

function layout(stickers: typeof WALL_STICKERS): Placed[] {
  const measured = measureZones();
  if (!measured || !measured.zones.length) return [];
  const { zones, blockers } = measured;
  const rng = seeded(WALL.seed);
  const placed: (Placed & { zone: number })[] = [];
  const perZone = zones.map((_, z) => stickers.filter((__, i) => i % zones.length === z).length);

  stickers.forEach((sticker, i) => {
    const zoneIndex = i % zones.length;
    const zone = zones[zoneIndex];
    const zoneWidth = zone.right - zone.left;
    const zoneArea = zoneWidth * (zone.bottom - zone.top);
    const fit = Math.sqrt((zoneArea * WALL.coverage) / Math.max(1, perZone[zoneIndex]) / WALL.aspect);
    const base = Math.min(WALL.maxSize, zoneWidth * 0.9, Math.max(WALL.minSize, fit));
    const size = base * (1 - WALL.sizeJitter / 2 + rng() * WALL.sizeJitter);
    const halfW = size / 2;
    const halfH = (size * WALL.aspect) / 2;

    const minX = zone.left + halfW * 0.9;
    const maxX = Math.max(minX, zone.right - halfW * 0.9);
    const minY = zone.top + halfH;
    const maxY = Math.max(minY, zone.bottom - halfH);

    let best = { x: (minX + maxX) / 2, y: (minY + maxY) / 2, score: -Infinity };
    for (let c = 0; c < WALL.candidates; c++) {
      const x = minX + rng() * (maxX - minX);
      const y = minY + rng() * (maxY - minY);
      const box = { left: x - halfW, right: x + halfW, top: y - halfH, bottom: y + halfH };
      if (blockers.some((b) => intersects(box, b))) continue;
      const neighbours = placed.filter((p) => p.zone === zoneIndex);
      const score = neighbours.length
          ? Math.min(...neighbours.map((p) => Math.hypot((p.x - x) / (p.size + size), (p.y - y) / ((p.size + size) * WALL.aspect))))
          : Math.min(y - minY, maxY - y) / (maxY - minY + 1) + rng() * 0.1;
      if (score > best.score) best = { x, y, score };
    }

    placed.push({
      ...sticker,
      zone: zoneIndex,
      x: best.x,
      y: best.y,
      size,
      tilt: (rng() * 2 - 1) * WALL.maxTilt,
      delay: i * WALL.staggerMs,
    });
  });

  return placed;
}

export function StickerWall() {
  const [items, setItems] = useState<Placed[]>([]);

  useLayoutEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setItems(layout(WALL_STICKERS)));
    };
    update();

    const observer = new ResizeObserver(update);
    const stage = document.querySelector(".tree-stage");
    if (stage) observer.observe(stage);
    window.addEventListener("resize", update);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
      <div className="sticker-wall" aria-hidden="true">
        {items.map((item) => (
            <div
                key={item.id}
                className="sticker-wall__item"
                style={{
                  left: item.x,
                  top: item.y,
                  width: item.size,
                  rotate: `${item.tilt}deg`,
                  animationDelay: `${item.delay}ms`,
                }}
            >
              <img className="die-cut" src={item.src} alt="" draggable={false} />
            </div>
        ))}
      </div>
  );
}