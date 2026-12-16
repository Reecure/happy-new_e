import { palette } from "../styles/theme";
import type { OrnamentDef } from "./types";

const starPoints = (cx: number, cy: number, outer: number, inner: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

const STAR_OUTER = starPoints(30, 31, 28, 12);
const STAR_INNER = starPoints(30, 31, 13, 5.5);

const CUCUMBER_BUMPS = [
  [9, 18],
  [18, 26],
  [10, 36],
  [19, 44],
  [12, 51],
] as const;

type Props = {
  def: OrnamentDef;
  size?: number;
};

export function OrnamentShape({ def, size }: Props) {
  const w = size ?? def.size;

  switch (def.kind) {
    case "star":
      return (
        <svg width={w} height={w} viewBox="0 0 60 60">
          <polygon points={STAR_OUTER} fill={def.color} strokeLinejoin="round" stroke={def.color} strokeWidth={3} />
          <polygon points={STAR_INNER} fill="#fff" opacity={0.35} />
        </svg>
      );
    case "ball":
      return (
        <svg width={w} height={(w * 48) / 40} viewBox="0 0 40 48">
          <rect x={15} y={2} width={10} height={7} rx={2} fill={palette.gold} />
          <circle cx={20} cy={28} r={18} fill={def.color} />
          <ellipse cx={13} cy={21} rx={5} ry={3.5} fill="#fff" opacity={0.45} transform="rotate(-30 13 21)" />
        </svg>
      );
    case "cucumber":
      return (
        <svg width={w} height={(w * 60) / 28} viewBox="0 0 28 60">
          <rect x={9} y={0} width={10} height={6} rx={2} fill={palette.gold} />
          <rect x={3} y={6} width={22} height={52} rx={11} fill={def.color} />
          {CUCUMBER_BUMPS.map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.6} fill={palette.bgDeep} opacity={0.3} />
          ))}
          <rect x={7} y={12} width={3} height={28} rx={1.5} fill="#fff" opacity={0.35} />
        </svg>
      );
  }
}
