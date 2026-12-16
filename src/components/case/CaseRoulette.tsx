import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CaseCard } from "./CaseCard";
import { PRANK_IMAGE } from "./assets";
import { CAPTIONS, DONE_NOTE, PRANK, ROULETTE, STEP } from "./config";
import { playChime, playPop, playTease, playTick } from "./sfx";
import { buildStrip } from "./strip";
import type { CaseItem, Phase } from "./types";
import "./case.css";

type Props = {
  pool: readonly CaseItem[];
  winner: CaseItem;
  tease: CaseItem;
  onFinish?: (item: CaseItem) => void;
};

const tx = (x: number) => `translate3d(${x}px, 0, 0)`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function animateX(el: HTMLElement, keyframes: number[], options: KeyframeAnimationOptions) {
  const anim = el.animate(
      keyframes.map((x) => ({ transform: tx(x) })),
      { ...options, fill: "forwards" },
  );
  await anim.finished;
  anim.commitStyles();
  anim.cancel();
}

export function CaseRoulette({ pool, winner, tease, onFinish }: Props) {
  const [strip] = useState(() =>
      buildStrip({ pool, winner, tease, length: ROULETTE.stripLength, winnerIndex: ROULETTE.winnerIndex }),
  );
  const [phase, setPhase] = useState<Phase>("idle");
  const [prank, setPrank] = useState<"trash" | "joke" | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const aliveRef = useRef(true);
  const startedRef = useRef(false);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  const xAt = (index: number, fraction: number) => {
    const vw = viewportRef.current?.clientWidth ?? 0;
    return vw / 2 - (index * STEP + fraction * ROULETTE.cardWidth);
  };

  useLayoutEffect(() => {
    if (stripRef.current) stripRef.current.style.transform = tx(xAt(ROULETTE.startIndex, 0.5));
  }, []);

  useEffect(() => {
    aliveRef.current = true;
    const el = stripRef.current;
    const viewport = viewportRef.current;
    if (!el || !viewport) return;

    const startTicker = () => {
      let last = -1;
      const loop = () => {
        const x = new DOMMatrixReadOnly(getComputedStyle(el).transform).m41;
        const index = Math.floor((viewport.clientWidth / 2 - x) / STEP);
        if (index !== last) {
          if (last !== -1) {
            playTick();
            markerRef.current?.animate(
                [{ transform: "translateX(-50%) scaleY(1.12)" }, { transform: "translateX(-50%) scaleY(1)" }],
                { duration: 90 },
            );
          }
          last = index;
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
    };

    const run = async () => {
      if (startedRef.current) return;
      startedRef.current = true;

      const xStart = xAt(ROULETTE.startIndex, 0.5);
      const xTease = xAt(ROULETTE.winnerIndex - 1, ROULETTE.teaseOffset);
      const xWin = xAt(ROULETTE.winnerIndex, ROULETTE.winnerOffset);

      try {
        setPhase("spinning");
        startTicker();
        const spin = el.animate([{ transform: tx(xStart) }, { transform: tx(xTease) }], {
          duration: ROULETTE.spinMs,
          easing: ROULETTE.spinEasing,
          fill: "forwards",
        });

        if (PRANK.enabled && PRANK_IMAGE) {
          await wait(PRANK.atMs);
          if (!aliveRef.current) return;
          spin.pause();
          setPrank("trash");
          playPop();
          await wait(PRANK.trashMs);
          if (!aliveRef.current) return;
          setPrank("joke");
          playTease();
          await wait(PRANK.jokeMs);
          if (!aliveRef.current) return;
          setPrank(null);
          spin.play();
        }

        await spin.finished;
        spin.commitStyles();
        spin.cancel();
        if (!aliveRef.current) return;

        setPhase("teasing");
        playTease();
        await wait(ROULETTE.teasePauseMs);
        if (!aliveRef.current) return;

        await animateX(el, [xTease, xTease - 4, xTease + 3, xTease - 2, xTease], {
          duration: ROULETTE.wobbleMs,
          easing: "ease-in-out",
        });
        if (!aliveRef.current) return;

        setPhase("slipping");
        await animateX(el, [xTease, xWin], { duration: ROULETTE.slipMs, easing: ROULETTE.slipEasing });
        if (!aliveRef.current) return;

        cancelAnimationFrame(rafRef.current);
        setPhase("done");
        playChime();
        onFinishRef.current?.(winner);
      } catch {
        cancelAnimationFrame(rafRef.current);
      }
    };

    const timer = setTimeout(() => void run(), ROULETTE.startDelayMs);

    return () => {
      clearTimeout(timer);
      aliveRef.current = false;
      cancelAnimationFrame(rafRef.current);
      el.getAnimations().forEach((a) => a.cancel());
      startedRef.current = false;
    };
  }, [winner]);

  const trash = useMemo(
      () =>
          prank === "trash"
              ? Array.from({ length: PRANK.count }, () => ({
                x: 6 + Math.random() * 88,
                y: 8 + Math.random() * 84,
                size: PRANK.minSize + Math.random() * PRANK.sizeRange,
                rotate: (Math.random() * 2 - 1) * PRANK.maxTilt,
              }))
              : [],
      [prank],
  );

  const cardState = (index: number) => {
    if (phase === "done") return index === ROULETTE.winnerIndex ? "winner" : "dimmed";
    if (phase === "teasing" && index === ROULETTE.winnerIndex - 1) return "teased";
    return undefined;
  };

  return (
      <div className={`roulette phase--${phase}`}>
        <div ref={viewportRef} className="roulette__viewport">
          <div className="roulette__track">
            <div ref={stripRef} className="roulette__strip" style={{ gap: ROULETTE.gap }}>
              {strip.map(({ key, item }, i) => (
                  <CaseCard key={key} item={item} state={cardState(i)} />
              ))}
            </div>
          </div>
          <div ref={markerRef} className="roulette__marker" />
        </div>

        <div className="roulette__footer">
          {phase === "done" ? (
              <>
                <p className="roulette__result">
                  {winner.weapon} | {winner.skin}
                </p>
                <p className="roulette__caption">{DONE_NOTE}</p>
              </>
          ) : (
              CAPTIONS[phase] && (
                  <p key={phase} className="roulette__caption">
                    {CAPTIONS[phase]}
                  </p>
              )
          )}
        </div>

        {prank && PRANK_IMAGE && (
            <div className="prank" aria-hidden="true">
              {prank === "trash" &&
                  trash.map((item, i) => (
                      <img
                          key={i}
                          className="prank__trash"
                          src={PRANK_IMAGE}
                          alt=""
                          draggable={false}
                          style={{
                            left: `${item.x}%`,
                            top: `${item.y}%`,
                            width: item.size,
                            rotate: `${item.rotate}deg`,
                            animationDelay: `${i * PRANK.staggerMs}ms`,
                          }}
                      />
                  ))}
              {prank === "joke" && <div className="prank__joke">{PRANK.jokeText}</div>}
            </div>
        )}
      </div>
  );
}