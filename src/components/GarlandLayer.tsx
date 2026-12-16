import { memo, useMemo } from "react";
import { DRAW, SKEIN_BY_ID } from "./config";
import { denormalize, placeLights, toPath } from "./geometry";
import type { Garland, Point, Size, Skein } from "./types";

type Props = {
  garlands: Garland[];
  draft: { skein: Skein; points: Point[] } | null;
  size: Size;
};

const GarlandView = memo(function GarlandView({ garland, size }: { garland: Garland; size: Size }) {
  const skein = SKEIN_BY_ID[garland.skeinId];

  const { d, lights } = useMemo(() => {
    const points = denormalize(garland.points, size);
    return { d: toPath(points), lights: placeLights(points, DRAW.lightStepPx, skein.colors) };
  }, [garland, size, skein]);

  return (
    <g>
      <path d={d} className="garland-wire" />
      {lights.map((light, i) => (
        <g
          key={i}
          className="garland-light"
          style={{ animationDelay: `${light.onDelay}s, ${light.twinkleDelay}s` }}
        >
          <circle cx={light.x} cy={light.y} r={DRAW.lightRadius * 2.4} fill={light.color} opacity={0.25} />
          <circle cx={light.x} cy={light.y} r={DRAW.lightRadius} fill={light.color} />
        </g>
      ))}
    </g>
  );
});

export function GarlandLayer({ garlands, draft, size }: Props) {
  if (!size.width || !size.height) return null;

  return (
    <svg className="tree-stage__svg" width={size.width} height={size.height} viewBox={`0 0 ${size.width} ${size.height}`}>
      {garlands.map((g) => (
        <GarlandView key={g.id} garland={g} size={size} />
      ))}
      {draft && <path d={toPath(draft.points)} className="garland-draft" stroke={draft.skein.colors[0]} />}
    </svg>
  );
}
