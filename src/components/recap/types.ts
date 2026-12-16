export type Tone = "lavender" | "pink" | "sky" | "gold" | "mint" | "berry" | "night" | "ash";

type Base = {
  id: string;
  tone: Tone;
  durationMs?: number;
};

export type IntroSlide = Base & {
  kind: "intro";
  eyebrow: string;
  title: string;
  note: string;
};

export type StickersSlide = Base & {
  kind: "stickers";
  text: string;
};

export type TikTokSlide = Base & {
  kind: "tiktok";
  text: string;
  units: { one: string; few: string; many: string };
};

export type JokesSlide = Base & {
  kind: "jokes";
  text: string;
};

export type ZeroSlide = Base & {
  kind: "zero";
  eyebrow: string;
  unit: string;
  note: string;
};

export type GamesSlide = Base & {
  kind: "games";
  eyebrow: string;
  games: string[];
  note: string;
};

export type LetterSlide = Base & {
  kind: "letter";
  greeting: string;
  paragraphs: string[];
  signoff: string;
  action: string;
};

export type Slide = IntroSlide | StickersSlide | TikTokSlide | JokesSlide | ZeroSlide | GamesSlide | LetterSlide;
