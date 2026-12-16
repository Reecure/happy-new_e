const sortedValues = (modules: Record<string, string>) =>
  Object.entries(modules)
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([, src]) => src);

export const INTRO_IMAGES = sortedValues(
  import.meta.glob<string>("../../asets/recap/intro/*.{png,jpg,jpeg,webp,gif,PNG,JPG,JPEG,WEBP,GIF}", { eager: true, import: "default" }),
);

export const JOKE_IMAGES = sortedValues(
  import.meta.glob<string>("../../asets/recap/jokes/*.{png,jpg,jpeg,webp,gif,PNG,JPG,JPEG,WEBP,GIF}", { eager: true, import: "default" }),
);

export const STICKER_SLIDE_IMAGES = sortedValues(
  import.meta.glob<string>("../../asets/stickers/*.{png,jpg,jpeg,webp,gif,PNG,JPG,JPEG,WEBP,GIF}", {
    eager: true,
    import: "default",
  }),
);
