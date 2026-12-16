import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { palette } from "../../styles/theme";
import { createFireworks } from "./fireworks";
import { formatNumber } from "./useCountUp";
import type { TikTokSlide } from "./types";

type Props = {
  slide: TikTokSlide;
  paused: boolean;
};

const ROLL = { startMs: 3300, endMs: 8000 } as const;

const COLORS = [palette.gold, palette.pink, palette.mint, palette.sky, palette.lavender, palette.berry, palette.stickerEdge];

const plural = new Intl.PluralRules("ru-RU");

const rise = (step: number) => ({ "--d": step }) as CSSProperties;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const growth = (ms: number) => 1 + Math.floor(30 * (ms / 1000) ** 2.4);

export function TikTokSlideView({ slide, paused }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const fireworks = createFireworks(COLORS);
    let raf = 0;
    let last = performance.now();
    let total = 0;
    let nextLaunch = 200;

    const loop = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (!pausedRef.current) {
        total += dt;
        if (total >= nextLaunch) {
          fireworks.launch(width, height);
          const base = total > ROLL.endMs ? 200 : 520;
          nextLaunch = total + base * (0.6 + Math.random() * 0.8);
        }
        fireworks.step(ctx, width, height, dt);
        setElapsed(total);
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const rolled = elapsed >= ROLL.endMs;
  const roll = easeInOut(Math.min(1, Math.max(0, (elapsed - ROLL.startMs) / (ROLL.endMs - ROLL.startMs))));
  const value = rolled ? growth(elapsed - ROLL.endMs) : roll >= 0.5 ? 1 : 0;
  const unit = slide.units[plural.select(value) as "one" | "few" | "many"] ?? slide.units.many;

  return (
    <div className="slide slide--tiktok">
      <canvas ref={canvasRef} className="slide__fireworks" aria-hidden="true" />
      <p className="slide__lead rise" style={rise(0)}>
        {slide.text}
      </p>
      <p className="slide__number slide__counter rise" style={rise(1)}>
        {rolled ? (
          formatNumber(value)
        ) : (
          <span className="odometer">
            <span className="odometer__col" style={{ transform: `translateY(${-roll * 50}%)` }}>
              <span>0</span>
              <span>1</span>
            </span>
          </span>
        )}
      </p>
      <p className="slide__unit rise" style={rise(2)}>
        {unit}
      </p>
    </div>
  );
}
