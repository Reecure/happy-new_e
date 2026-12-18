import { POOL_ITEMS, TEASE_IMAGE, WINNER_IMAGE } from "./assets";
import type { CaseItem } from "./types";

export const WINNER: CaseItem = {
  id: "winner",
  weapon: "Desert Eagle",
  skin: "Дигле",
  rarity: "red",
  image: WINNER_IMAGE,
};

export const TEASE: CaseItem = {
  id: "tease",
  weapon: "Калашик",
  skin: "Чета крутое)",
  rarity: "blue",
  image: TEASE_IMAGE,
};

const PLACEHOLDER_POOL: readonly CaseItem[] = [
  { id: "glock-sand", weapon: "Glock-18", skin: "Песчаная дюна", rarity: "blue" },
  { id: "p250-grid", weapon: "P250", skin: "Сетка", rarity: "blue" },
  { id: "mp9-dry", weapon: "MP9", skin: "Сухой сезон", rarity: "blue" },
  { id: "nova-forest", weapon: "Nova", skin: "Лесной камуфляж", rarity: "blue" },
  { id: "ump-urban", weapon: "UMP-45", skin: "Городской", rarity: "blue" },
  { id: "famas-rust", weapon: "FAMAS", skin: "Ржавчина", rarity: "blue" },
  { id: "galil-ice", weapon: "Galil AR", skin: "Ледник", rarity: "purple" },
  { id: "mac10-neon", weapon: "MAC-10", skin: "Неон", rarity: "purple" },
  { id: "usp-night", weapon: "USP-S", skin: "Ночная смена", rarity: "purple" },
  { id: "m4a4-tide", weapon: "M4A4", skin: "Прилив", rarity: "pink" },
  { id: "deagle-gold", weapon: "Desert Eagle", skin: "Позолота", rarity: "pink" },
  { id: "awp-dragon", weapon: "AWP", skin: "Дракон в отпуске", rarity: "red" },
  { id: "m4a1-vapor", weapon: "M4A1-S", skin: "Пар", rarity: "red" },
];

export const CASE_ITEMS: readonly CaseItem[] = POOL_ITEMS.length ? POOL_ITEMS : PLACEHOLDER_POOL;
