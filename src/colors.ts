/** 色票：設計稿的 8 色。bg 是淡底色（設計稿挑好的），沒寫的用 softBackground 自動算。 */
export type SwatchId = "washi" | "terracotta" | "wisteria" | "bamboo" | "grass" | "amber" | "sakura" | "ink";

export interface Swatch {
  /** The display name for each language is in i18n.ts. */
  id: SwatchId;
  color: string;
  bg?: string;
}

export const PALETTE: Swatch[] = [
  { id: "washi", color: "#3E5C8A", bg: "#E6ECF5" },
  { id: "terracotta", color: "#A0522D", bg: "#F5E8E0" },
  { id: "wisteria", color: "#6A4C9C", bg: "#ECE7F4" },
  { id: "bamboo", color: "#276E6F", bg: "#E2EFEE" },
  { id: "grass", color: "#4F7A3A", bg: "#E8F0E1" },
  { id: "amber", color: "#9A6B14" },
  { id: "sakura", color: "#A8475E" },
  { id: "ink", color: "#5E5A54" },
];

/** 把 #abc、#aabbcc、aabbcc 變成標準的 #AABBCC；看不懂就回傳 null。 */
export function normalizeHex(input: string): string | null {
  let s = input.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(s)) return null;
  return "#" + s.toUpperCase();
}

function toRgb(hex: string): [number, number, number] {
  const h = normalizeHex(hex) ?? "#3E5C8A";
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

function toHex(rgb: number[]): string {
  return "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();
}

/** 把顏色和另一個顏色照比例混在一起（amount = 0 是原色，1 是 target）。 */
export function mix(hex: string, target: string, amount: number): string {
  const a = toRgb(hex);
  const b = toRgb(target);
  return toHex(a.map((v, i) => v + (b[i] - v) * amount));
}

/** 亮色模式的淡底色：色票有挑好的就用，否則是 12% 的顏色加上白色。 */
export function softBackground(hex: string): string {
  const n = normalizeHex(hex);
  const swatch = PALETTE.find((s) => s.color === n);
  if (swatch?.bg) return swatch.bg;
  return mix(hex, "#FFFFFF", 0.88);
}

/** 滑鼠移上去時稍微深一點的底色。 */
export function hoverBackground(hex: string): string {
  return mix(softBackground(hex), hex, 0.12);
}

/** 暗色模式：文字調亮一點，底色用半透明的原色。 */
export function darkText(hex: string): string {
  return mix(hex, "#FFFFFF", 0.45);
}

export function darkBackground(hex: string, alpha = 0.22): string {
  const [r, g, b] = toRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function swatchId(hex: string): SwatchId | null {
  const n = normalizeHex(hex);
  return PALETTE.find((s) => s.color === n)?.id ?? null;
}
