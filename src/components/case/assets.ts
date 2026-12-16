import type { CaseItem, Rarity } from "./types";

const RARITIES: readonly Rarity[] = ["blue", "purple", "pink", "red"];

const fileName = (path: string) => path.split("/").pop()?.replace(/\.\w+$/, "") ?? path;

const singles = import.meta.glob<string>("../../asets/case/*.{png,jpg,jpeg,webp,gif,PNG,JPG,JPEG,WEBP,GIF}", {
    eager: true,
    import: "default",
});

const pool = import.meta.glob<string>("../../asets/case/pool/**/*.{png,jpg,jpeg,webp,gif,PNG,JPG,JPEG,WEBP,GIF}", {
    eager: true,
    import: "default",
});

const findSingle = (name: string) =>
    Object.entries(singles).find(([path]) => fileName(path).toLowerCase() === name)?.[1];

export const WINNER_IMAGE = findSingle("winner");

const rootSingles = import.meta.glob<string>("../../asets/*.{png,jpg,jpeg,webp,gif,PNG,JPG,JPEG,WEBP,GIF}", {
    eager: true,
    import: "default",
});

export const PRANK_IMAGE = Object.entries(rootSingles).find(([path]) => fileName(path).toLowerCase() === "musor")?.[1];

export const TEASE_IMAGE = findSingle("tease");

export const POOL_ITEMS: readonly CaseItem[] = Object.entries(pool)
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([path, image]) => {
        const parts = path.split("/");
        const folder = parts[parts.length - 2] as Rarity;
        const rarity = RARITIES.includes(folder) ? folder : "blue";
        const [weapon, ...rest] = fileName(path).split(" - ");
        return { id: path, weapon: weapon.trim(), skin: rest.join(" - ").trim(), rarity, image };
    });