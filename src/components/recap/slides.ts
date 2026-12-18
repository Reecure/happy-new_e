import { JOKE_IMAGES, STICKER_SLIDE_IMAGES } from "./assets";
import type { Slide } from "./types";

export const RECAP = {
  label: "2026",
  autoOpen: true,
  defaultDurationMs: 6000,
  holdMs: 180,
} as const;

export const JOKES_TIMING = { startMs: 900, stepMs: 1100, tailMs: 1800 } as const;

export const STICKERS_TIMING = { startMs: 900, stepMs: 450, tailMs: 1800 } as const;

const pileDuration = (count: number, timing: { startMs: number; stepMs: number; tailMs: number }) =>
  Math.max(8000, timing.startMs + count * timing.stepMs + timing.tailMs);

export const SLIDES: readonly Slide[] = [
  {
    id: "intro",
    kind: "intro",
    tone: "lavender",
    eyebrow: "Рекап",
    title: "2026",
    note: "Так как сейчас очень хайповая тема рекапов - вот:",
    durationMs: 6000,
  },
  {
    id: "stickers",
    kind: "stickers",
    tone: "pink",
    text: "В этом году мы обменялись и создали кучу прикольных стикеров. Все не влезли, но кое че я попробовал впихнуть",
    durationMs: pileDuration(STICKER_SLIDE_IMAGES.length, STICKERS_TIMING),
  },
  {
    id: "tiktok",
    kind: "tiktok",
    tone: "night",
    text: "Началось все с титкитоков и по моим подсчетам ты посмотрела которые я тебе кидал примерно",
    units: { one: "тикток", few: "тиктока", many: "тиктоков" },
    durationMs: 14500,
  },
  {
    id: "jokes",
    kind: "jokes",
    tone: "gold",
    text: "Конечно же, мы много хихикали и шутили и есть что запомнилось)",
    durationMs: pileDuration(JOKE_IMAGES.length, JOKES_TIMING),
  },
  {
    id: "dota",
    kind: "zero",
    tone: "ash",
    eyebrow: "К сожалению, мы так и не сыграли в доту",
    unit: "игр",
    note: "Нооооо, может, все таки следующий год даст нам это сделать",
    durationMs: 7000,
  },
  {
    id: "games",
    kind: "games",
    tone: "mint",
    eyebrow: "Зато мы много сыграли\u00a0в",
    games: ["Ви ви ви", "КС", "Дедлок", "Нейрослопчики", "ЛоЛ", "Валорант", "Майнкрафт"],
    note: "Спасибо за проведенное время!!!!",
    durationMs: 8000,
  },
  {
    id: "letter",
    kind: "letter",
    tone: "berry",
    greeting: "Малина, Маришка, Виталик",
    paragraphs: [
      "Спасибо, что ты появилась в этом году, он стал не таким уж грустным. Твоя мама мне не платит за общение как и надеюсь моя тебе. Ты вайбовый и приятный в общении человек (хоть и женщина (вроде как (шутка (без агрессии)))).",
      "Ты тот, кому всегда можно было написать и просто поговорить о чем угодно, не замечая времени. И всегда когда ты что то писала и делилась вызывало улыбку.",
      "Год, как говорится, был нелегкий и были разные моменты, но в нем все равно больше хороших воспоминаний и ПРЕКОЛОВ.",
      "В новом году желаю тебе быть счастливее, побольше спатки, море редбульчика и чтобы бутеры все таки появились в офисе.",
      "Хотелось сделать что то приятное к новому году и порадовать тя. Лабубу я доставить не смог, но кое че у меня для тебя есть (не дикпик, это подарок Косте). Поэтому наряжай котоелку и НЕ ЗАБУДЬ поставить звезду, что то появится.",
        "PS: слева гирлянда выбираешь и рисуешь справа игрушки их перетягивай и огурчик не забудь повесить)"
    ],
    signoff: "С Новой Гойдой)",
    action: "Наряжать котоелку",
  },
];
