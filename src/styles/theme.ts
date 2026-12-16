export const palette = {
    bg: "#1A1626",
    bgDeep: "#120F1C",
    surface: "#262036",
    surfaceRaised: "#332A4A",
    line: "#463B63",
    text: "#EEE8FA",
    textMuted: "#A99CC9",
    stickerEdge: "#F4EFFC",
    lavender: "#B9A3F2",
    lavenderDeep: "#7C5FD0",
    gold: "#F6CF72",
    pink: "#EFA3CC",
    berry: "#D65A8A",
    mint: "#8ED8B5",
    sky: "#9CC3F5",
    cardboard: "#A88A70",
} as const;

export type PaletteKey = keyof typeof palette;

const toKebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

export const cssVar = (key: PaletteKey) => `var(--${toKebab(key)})`;

export const ornamentColors = [
    palette.berry,
    palette.gold,
    palette.sky,
    palette.mint,
    palette.pink,
    palette.lavender,
] as const;

export const garlandColors = {
    warm: palette.gold,
    rgb: [palette.berry, palette.mint, palette.sky],
} as const;