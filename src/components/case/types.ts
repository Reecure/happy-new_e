export type Rarity = "blue" | "purple" | "pink" | "red" | "gold";

export type CaseItem = {
  id: string;
  weapon: string;
  skin: string;
  rarity: Rarity;
  image?: string;
};

export type StripCell = {
  key: string;
  item: CaseItem;
};

export type Phase = "idle" | "spinning" | "teasing" | "slipping" | "done";
