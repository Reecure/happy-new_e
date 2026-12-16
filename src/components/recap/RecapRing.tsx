import "./recap.css";

type Props = {
  label: string;
  segments: number;
  cover?: string;
  seen: boolean;
  onOpen: () => void;
};

const SIZE = 88;
const R = 41;
const C = 2 * Math.PI * R;

export function RecapRing({ label, segments, cover, seen, onOpen }: Props) {
  const gap = segments > 1 ? 5 : 0;
  const dash = C / Math.max(segments, 1) - gap;

  return (
    <div className="recap-entry">
      <button type="button" className={`recap-ring${seen ? " is-seen" : ""}`} aria-label={label} onClick={onOpen}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <circle
            className="recap-ring__track"
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            fill="none"
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${gap}`}
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        </svg>
        <span className="recap-ring__photo">{cover && <img src={cover} alt="" draggable={false} />}</span>
      </button>
      <span className="recap-entry__label">{label}</span>
    </div>
  );
}
