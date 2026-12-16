import type { CSSProperties } from "react";
import { JOKES_TIMING, STICKERS_TIMING } from "./slides";
import { TikTokSlideView } from "./TikTokSlideView";
import type { GamesSlide, IntroSlide, JokesSlide, LetterSlide, Slide, StickersSlide, ZeroSlide } from "./types";

type Props = {
  slide: Slide;
  paused: boolean;
  introImages: readonly string[];
  stickerSlideImages: readonly string[];
  jokeImages: readonly string[];
  onClose: () => void;
};

const rise = (step: number) => ({ "--d": step }) as CSSProperties;

// const stopHold = (e: ReactPointerEvent) => e.stopPropagation();

const PEEK = [
  { rotate: -10, x: -6 },
  { rotate: 7, x: 0 },
  { rotate: -3, x: 6 },
];


type PileLayout = {
  seed: number;
  overhang: number;
  topSpan: number;
  topJitter: number;
  maxTilt: number;
  minWidth: number;
  widthRange: number;
};

const CLIP_LAYOUT: PileLayout = {
  seed: 31,
  overhang: 5,
  topSpan: 64,
  topJitter: 10,
  maxTilt: 10,
  minWidth: 72,
  widthRange: 16,
};

const STICKER_LAYOUT: PileLayout = {
  seed: 7,
  overhang: 6,
  topSpan: 70,
  topJitter: 14,
  maxTilt: 14,
  minWidth: 34,
  widthRange: 12,
};

const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const layoutPile = (count: number, layout: PileLayout) => {
  const rng = seeded(layout.seed);
  const slots = Array.from({ length: count }, (_, i) => i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return slots.map((slot) => {
    const width = layout.minWidth + rng() * layout.widthRange;
    const spread = 100 - width + layout.overhang * 2;
    const base = count > 1 ? (slot / (count - 1)) * layout.topSpan : 16;
    return {
      width,
      left: -layout.overhang + rng() * spread,
      top: Math.max(0, base + (rng() - 0.5) * layout.topJitter),
      rotate: (rng() * 2 - 1) * layout.maxTilt,
    };
  });
};

const RAIN = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 53) % 140) / 100,
  duration: 1.1 + ((i * 29) % 50) / 100,
}));

function Intro({ slide, images }: { slide: IntroSlide; images: readonly string[] }) {
  return (
    <div className="slide slide--intro">
      <p className="slide__eyebrow rise" style={rise(0)}>
        {slide.eyebrow}
      </p>
      <h2 className="slide__year rise" style={rise(1)}>
        {slide.title}
      </h2>
      <p className="slide__note rise" style={rise(2)}>
        {slide.note}
      </p>
      {images.length > 0 && (
        <div className="slide__peek">
          {PEEK.map((p, i) => (
            <div
              key={i}
              className="sticker slide__peek-item"
              style={{ rotate: `${p.rotate}deg`, translate: `${p.x}% 0`, animationDelay: `${600 + i * 120}ms` }}
            >
              <img src={images[i % images.length]} alt="" draggable={false} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Stickers({ slide, images }: { slide: StickersSlide; images: readonly string[] }) {
  const places = layoutPile(images.length, STICKER_LAYOUT);
  return (
    <div className="slide slide--top">
      <p className="slide__lead rise" style={rise(0)}>
        {slide.text}
      </p>
      <div className="slide__scatter">
        {images.map((src, i) => (
          <div
            key={src}
            className="slide__scatter-item"
            style={{
              left: `${places[i].left}%`,
              top: `${places[i].top}%`,
              width: `${places[i].width}%`,
              rotate: `${places[i].rotate}deg`,
              zIndex: i + 1,
              animationDelay: `${STICKERS_TIMING.startMs + i * STICKERS_TIMING.stepMs}ms`,
            }}
          >
            <img className="die-cut" src={src} alt="" draggable={false} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Jokes({ slide, images }: { slide: JokesSlide; images: readonly string[] }) {
  const items: (string | null)[] = images.length ? [...images] : [null, null, null];
  const places = layoutPile(items.length, CLIP_LAYOUT);
  return (
    <div className="slide slide--top">
      <p className="slide__lead rise" style={rise(0)}>
        {slide.text}
      </p>
      <div className="slide__clips">
        {items.map((src, i) => (
          <div
            key={i}
            className="sticker slide__clip"
            style={{
              left: `${places[i].left}%`,
              top: `${places[i].top}%`,
              width: `${places[i].width}%`,
              rotate: `${places[i].rotate}deg`,
              zIndex: i + 1,
              animationDelay: `${JOKES_TIMING.startMs + i * JOKES_TIMING.stepMs}ms`,
            }}
          >
            {src ? <img src={src} alt="" draggable={false} /> : <span className="slide__clip-empty" />}
          </div>
        ))}
      </div>
    </div>
  );
}

function Zero({ slide }: { slide: ZeroSlide }) {
  return (
    <div className="slide slide--zero">
      <div className="slide__rain" aria-hidden="true">
        {RAIN.map((drop, i) => (
          <span
            key={i}
            style={{ left: `${drop.left}%`, animationDelay: `${drop.delay}s`, animationDuration: `${drop.duration}s` }}
          />
        ))}
      </div>
      <p className="slide__lead rise" style={rise(0)}>
        {slide.eyebrow}
      </p>
      <p className="slide__number slide__number--zero rise" style={rise(1)}>
        0
      </p>
      <p className="slide__unit rise" style={rise(2)}>
        {slide.unit}
      </p>
      <p className="slide__note slide__note--late">{slide.note}</p>
    </div>
  );
}

function Games({ slide }: { slide: GamesSlide }) {
  return (
    <div className="slide">
      <p className="slide__lead rise" style={rise(0)}>
        {slide.eyebrow}
      </p>
      <ul className="slide__games">
        {slide.games.map((game, i) => (
          <li
            key={game}
            className="slide__game"
            style={{ rotate: `${i % 2 ? 3 : -3}deg`, animationDelay: `${600 + i * 320}ms` }}
          >
            {game}
          </li>
        ))}
      </ul>
      <p
        className="slide__note rise"
        style={{ ...rise(0), animationDelay: `${900 + slide.games.length * 320}ms` }}
      >
        {slide.note}
      </p>
    </div>
  );
}

function Letter({ slide }: { slide: LetterSlide; onClose: () => void }) {
  return (
    <div className="slide slide--letter">
      <div className="slide__letter-body">
        <h2 className="slide__title rise" style={rise(0)}>
          {slide.greeting}
        </h2>
        {slide.paragraphs.map((text, i) => (
          <p key={i} className="slide__para rise" style={rise(1 + i)}>
            {text}
          </p>
        ))}
        <p className="slide__signoff rise" style={rise(2 + slide.paragraphs.length)}>
          {slide.signoff}
        </p>
      </div>
    </div>
  );
}

export function SlideView({ slide, paused, introImages, stickerSlideImages, jokeImages, onClose }: Props) {
  switch (slide.kind) {
    case "intro":
      return <Intro slide={slide} images={introImages.length ? introImages : stickerSlideImages} />;
    case "stickers":
      return <Stickers slide={slide} images={stickerSlideImages} />;
    case "tiktok":
      return <TikTokSlideView slide={slide} paused={paused} />;
    case "jokes":
      return <Jokes slide={slide} images={jokeImages} />;
    case "zero":
      return <Zero slide={slide} />;
    case "games":
      return <Games slide={slide} />;
    case "letter":
      return <Letter slide={slide} onClose={onClose} />;
  }
}
