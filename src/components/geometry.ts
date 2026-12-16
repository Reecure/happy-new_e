import type { Point, Size } from "./types";

export type Light = Point & { color: string; onDelay: number; twinkleDelay: number };

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export const polylineLength = (points: Point[]) =>
  points.reduce((sum, p, i) => (i === 0 ? 0 : sum + distance(points[i - 1], p)), 0);

export function resample(points: Point[], step: number): Point[] {
  if (points.length < 2) return points.slice();
  const out: Point[] = [points[0]];
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    let a = points[i - 1];
    const b = points[i];
    let seg = distance(a, b);
    while (carry + seg >= step) {
      const t = (step - carry) / seg;
      const p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      out.push(p);
      a = p;
      seg = distance(a, b);
      carry = 0;
    }
    carry += seg;
  }
  const last = points[points.length - 1];
  if (distance(out[out.length - 1], last) > step * 0.3) out.push(last);
  return out;
}

export function smooth(points: Point[], radius: number): Point[] {
  if (points.length <= 2) return points.slice();
  return points.map((p, i) => {
    if (i === 0 || i === points.length - 1) return p;
    let sx = 0;
    let sy = 0;
    let n = 0;
    for (let j = Math.max(0, i - radius); j <= Math.min(points.length - 1, i + radius); j++) {
      sx += points[j].x;
      sy += points[j].y;
      n++;
    }
    return { x: sx / n, y: sy / n };
  });
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function toPath(points: Point[]): string {
  if (!points.length) return "";
  const [first] = points;
  if (points.length < 3) return `M${r1(first.x)} ${r1(first.y)} ` + points.slice(1).map((p) => `L${r1(p.x)} ${r1(p.y)}`).join(" ");
  let d = `M${r1(first.x)} ${r1(first.y)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    const next = points[i + 1];
    d += ` Q${r1(p.x)} ${r1(p.y)} ${r1((p.x + next.x) / 2)} ${r1((p.y + next.y) / 2)}`;
  }
  const last = points[points.length - 1];
  return `${d} L${r1(last.x)} ${r1(last.y)}`;
}

export const normalize = (points: Point[], size: Size): Point[] =>
  points.map((p) => ({
    x: Math.round((p.x / size.width) * 10000) / 10000,
    y: Math.round((p.y / size.height) * 10000) / 10000,
  }));

export const denormalize = (points: Point[], size: Size): Point[] =>
  points.map((p) => ({ x: p.x * size.width, y: p.y * size.height }));

export const placeLights = (points: Point[], step: number, colors: readonly string[]): Light[] =>
  resample(points, step).map((p, i) => ({
    ...p,
    color: colors[i % colors.length],
    onDelay: i * 0.025,
    twinkleDelay: i * 0.025 + ((i * 7) % 11) / 10,
  }));
