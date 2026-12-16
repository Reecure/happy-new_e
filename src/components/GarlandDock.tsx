import { palette } from "../styles/theme";
import { SKEINS } from "./config";
import type { Skein, Tool } from "./types";

type Props = {
  tool: Tool;
  onSelect: (tool: Tool) => void;
};

function SkeinCoil({ skein }: { skein: Skein }) {
  return (
    <svg width={36} height={36} viewBox="0 0 36 36">
      <circle cx={18} cy={18} r={11} fill="none" stroke={palette.bgDeep} strokeWidth={2} />
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i * Math.PI) / 3 - Math.PI / 2;
        return (
          <circle
            key={i}
            cx={18 + 11 * Math.cos(a)}
            cy={18 + 11 * Math.sin(a)}
            r={3.2}
            fill={skein.colors[i % skein.colors.length]}
          />
        );
      })}
    </svg>
  );
}

function EraserIcon() {
  return (
    <svg width={32} height={32} viewBox="0 0 32 32">
      <g transform="rotate(-40 16 16)">
        <rect x={4} y={10} width={24} height={12} rx={3} fill={palette.pink} />
        <rect x={4} y={10} width={9} height={12} rx={3} fill={palette.stickerEdge} />
      </g>
      <line x1={8} y1={27} x2={26} y2={27} stroke={palette.textMuted} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

export function GarlandDock({ tool, onSelect }: Props) {
  return (
    <aside className="dock">
      {SKEINS.map((skein) => (
        <button
          key={skein.id}
          type="button"
          aria-label={skein.label}
          className={`dock__btn${tool === skein.id ? " is-active" : ""}`}
          onClick={() => onSelect(skein.id)}
        >
          <SkeinCoil skein={skein} />
        </button>
      ))}
      <span className="dock__divider" />
      <button
        type="button"
        aria-label="Ластик"
        className={`dock__btn${tool === "eraser" ? " is-active" : ""}`}
        onClick={() => onSelect("eraser")}
      >
        <EraserIcon />
      </button>
    </aside>
  );
}
