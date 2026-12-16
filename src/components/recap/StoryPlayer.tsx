import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { RECAP } from "./slides";
import { SlideView } from "./SlideView";
import type { Slide } from "./types";
import "./recap.css";

type Props = {
  slides: readonly Slide[];
  introImages: readonly string[];
  stickerSlideImages: readonly string[];
  jokeImages: readonly string[];
  onClose: () => void;
};

function CloseIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function StoryPlayer({ slides, introImages, stickerSlideImages, jokeImages, onClose }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const holdRef = useRef<{ startedAt: number; timer: number } | null>(null);
  const last = slides.length - 1;
  const slide = slides[index];

  const go = useCallback((dir: 1 | -1) => setIndex((i) => Math.min(last, Math.max(0, i + dir))), [last]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        go(1);
      }
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [go, onClose]);

  useEffect(() => () => clearTimeout(holdRef.current?.timer), []);

  const releaseHold = () => {
    const hold = holdRef.current;
    holdRef.current = null;
    if (hold) clearTimeout(hold.timer);
    setPaused(false);
    return hold;
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    releaseHold();
    holdRef.current = {
      startedAt: performance.now(),
      timer: window.setTimeout(() => setPaused(true), RECAP.holdMs),
    };
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const hold = releaseHold();
    if (!hold || performance.now() - hold.startedAt >= RECAP.holdMs) return;
    const rect = e.currentTarget.getBoundingClientRect();
    go(e.clientX - rect.left < rect.width * 0.3 ? -1 : 1);
  };

  const handleBackdrop = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="story-screen" onClick={handleBackdrop}>
      <div
        className={`story tone--${slide.tone}${paused ? " is-paused" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={releaseHold}
        onPointerLeave={releaseHold}
      >
        <div className="story__progress">
          {slides.map((s, i) => (
            <span key={s.id} className="story__segment">
              {i === index ? (
                <span
                  key={`run-${index}`}
                  className="story__fill is-running"
                  style={{
                    animationDuration: `${s.durationMs ?? RECAP.defaultDurationMs}ms`,
                    animationPlayState: paused ? "paused" : "running",
                  }}
                  onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget && index < last) go(1);
                  }}
                />
              ) : (
                <span className={`story__fill${i < index ? " is-done" : ""}`} />
              )}
            </span>
          ))}
        </div>

        <div className="story__top">
          <span className="story__label">{RECAP.label}</span>
          <button
            type="button"
            className="story__close"
            aria-label="Закрыть"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <SlideView
          key={slide.id}
          slide={slide}
          paused={paused}
          introImages={introImages}
          stickerSlideImages={stickerSlideImages}
          jokeImages={jokeImages}
          onClose={onClose}
        />
      </div>
    </div>
  );
}
