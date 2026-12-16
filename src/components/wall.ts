const modules = import.meta.glob<string>("../asets/wall/*.{png,jpg,jpeg,webp,gif,PNG,JPG,JPEG,WEBP,GIF}", {
  eager: true,
  import: "default",
});

const fileName = (path: string) => path.split("/").pop()?.replace(/\.\w+$/, "") ?? path;

export const WALL_STICKERS = Object.entries(modules)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([path, src]) => ({ id: `wall-${fileName(path)}`, src }));
