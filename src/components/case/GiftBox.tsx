import { useEffect, useRef, useState } from "react";
import { palette } from "../../styles/theme";
import { GIFT } from "./config";
import { playPop, unlockAudio } from "./sfx";

type Props = {
  opened: boolean;
  onOpen: () => void;
};

const RAYS = [-150, -120, -90, -60, -30];

export function GiftBox({ opened, onOpen }: Props) {
  const [opening, setOpening] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleClick = () => {
    if (opened) {
      onOpen();
      return;
    }
    if (opening) return;
    unlockAudio();
    playPop();
    setOpening(true);
    timerRef.current = window.setTimeout(() => {
      setOpening(false);
      onOpen();
    }, GIFT.openMs);
  };

  const isOpen = opened || opening;

  return (
    <button type="button" aria-label="Подарок" className={`gift-box${isOpen ? " is-open" : ""}`} onClick={handleClick}>
      <svg width={130} height={130} viewBox="0 0 140 140">
        <ellipse cx={70} cy={132} rx={54} ry={6} fill={palette.bgDeep} opacity={0.7} />

        <g className="gift-box__glow">
          {RAYS.map((deg) => {
            const a = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={70 + 22 * Math.cos(a)}
                y1={60 + 22 * Math.sin(a)}
                x2={70 + 62 * Math.cos(a)}
                y2={60 + 62 * Math.sin(a)}
                stroke={palette.gold}
                strokeWidth={4}
                strokeLinecap="round"
              />
            );
          })}
          <ellipse cx={70} cy={60} rx={44} ry={10} fill={palette.gold} />
        </g>

        <rect x={18} y={58} width={104} height={70} rx={6} fill={palette.cardboard} />
        <rect x={18} y={58} width={104} height={10} fill={palette.bgDeep} opacity={0.18} />
        <rect x={62} y={58} width={16} height={70} fill={palette.berry} />

        <g className="gift-box__lid">
          <rect x={12} y={42} width={116} height={20} rx={5} fill={palette.cardboard} />
          <rect x={12} y={42} width={116} height={20} rx={5} fill="#fff" opacity={0.08} />
          <rect x={62} y={42} width={16} height={20} fill={palette.berry} />
          <ellipse cx={55} cy={34} rx={15} ry={9} fill={palette.berry} transform="rotate(20 55 34)" />
          <ellipse cx={85} cy={34} rx={15} ry={9} fill={palette.berry} transform="rotate(-20 85 34)" />
          <circle cx={70} cy={38} r={7} fill={palette.berry} />
          <circle cx={70} cy={38} r={7} fill={palette.bgDeep} opacity={0.2} />
        </g>
      </svg>
    </button>
  );
}
