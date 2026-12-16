export type Point = { x: number; y: number };

export type Size = { width: number; height: number };

export type SkeinId = "warm" | "rgb" | "mint";

export type Skein = {
  id: SkeinId;
  label: string;
  colors: readonly string[];
};

export type Tool = SkeinId | "eraser" | null;

export type Garland = {
  id: string;
  skeinId: SkeinId;
  points: Point[];
};

export type OrnamentKind = "star" | "ball" | "cucumber";

export type OrnamentDef = {
  id: string;
  kind: OrnamentKind;
  color: string;
  size: number;
};

export type PlacedOrnament = {
  uid: string;
  defId: string;
  x: number;
  y: number;
  placedAt: number;
};
