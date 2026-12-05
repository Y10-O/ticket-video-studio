/* ============================================================
   palette.ts：主题色生成（2026-12）
   目的：每期在统一体系内让颜色更丰富——
   一个主色相做 5 级明度，一个互补点缀色只做小面积，
   暗端用带色相的深色（不是纯黑），亮端保留中性白锚点。
   ============================================================ */

export type RGB = [number, number, number];

export const hex2rgb = (hex: string): RGB => {
  const h = hex.replace("#", "");
  const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
};

export const rgb2hex = ([r, g, b]: RGB) =>
  "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");

export const rgb2hsl = ([r, g, b]: RGB): [number, number, number] => {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h * 60, s, l];
};

export const hsl2rgb = (h: number, s: number, l: number): RGB => {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
};

/** 调整明度（-1..1），保留色相和饱和度 */
export const shade = (hex: string, amount: number) => {
  const [h, s, l] = rgb2hsl(hex2rgb(hex));
  const nl = Math.max(0.02, Math.min(0.98, amount > 0 ? l + (1 - l) * amount : l * (1 + amount)));
  return rgb2hex(hsl2rgb(h, s, nl));
};

/** 调饱和度 */
export const saturate = (hex: string, amount: number) => {
  const [h, s, l] = rgb2hsl(hex2rgb(hex));
  return rgb2hex(hsl2rgb(h, Math.max(0, Math.min(1, s + amount)), l));
};

/** 两色混合 */
export const mix = (a: string, b: string, t: number) => {
  const A = hex2rgb(a), B = hex2rgb(b);
  return rgb2hex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
};

/** 带透明度的 rgba 字符串 */
export const alpha = (hex: string, a: number) => {
  const [r, g, b] = hex2rgb(hex);
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`;
};

/** 色相旋转（互补/三分） */
export const rotateHue = (hex: string, deg: number) => {
  const [h, s, l] = rgb2hsl(hex2rgb(hex));
  return rgb2hex(hsl2rgb((h + deg + 360) % 360, s, l));
};

/** 9 级明度梯（50 最亮 → 950 最暗） */
export const scale = (hex: string) => {
  const [h, s] = rgb2hsl(hex2rgb(hex));
  const steps: Record<string, string> = {
    50: rgb2hex(hsl2rgb(h, Math.min(1, s * 0.55), 0.96)),
    100: rgb2hex(hsl2rgb(h, Math.min(1, s * 0.6), 0.91)),
    200: rgb2hex(hsl2rgb(h, s * 0.75, 0.82)),
    300: rgb2hex(hsl2rgb(h, s * 0.85, 0.7)),
    400: rgb2hex(hsl2rgb(h, s * 0.95, 0.58)),
    500: hex,
    600: rgb2hex(hsl2rgb(h, Math.min(1, s * 1.02), 0.42)),
    700: rgb2hex(hsl2rgb(h, Math.min(1, s * 1.02), 0.32)),
    800: rgb2hex(hsl2rgb(h, Math.min(1, s * 0.95), 0.22)),
    900: rgb2hex(hsl2rgb(h, Math.min(1, s * 0.85), 0.14)),
    950: rgb2hex(hsl2rgb(h, Math.min(1, s * 0.7), 0.08)),
  };
  return steps;
};

/** 一套主题：主色 5 级 + 点缀色（互补）+ 中性 */
export const theme = (base: string, accent?: string) => {
  const s = scale(base);
  const comp = accent ?? rotateHue(base, 165);
  const cs = scale(comp);
  return {
    base,
    scale: s,
    bg: s["950"],
    deep: s["900"],
    mid: s["700"],
    soft: s["300"],
    pale: s["100"],
    accent: comp,
    accentScale: cs,
    accentSoft: cs["200"],
    warm: rotateHue(base, 28),
    cool: rotateHue(base, -32),
    ink: "#F4EFE4",
    dim: "#8A9AA0",
    paper: "#EDE4D2",
  };
};

/** 色彩策略：restrained（点缀≤10%）/ committed（主色 30-60%）/ drenched（整屏一色） */
export type ColorMode = "restrained" | "committed" | "drenched";

export const colorPlan = (mode: ColorMode) => {
  switch (mode) {
    case "committed":
      return { bgShare: 0.45, accentShare: 0.22, note: "主色占画面 30–60%，点缀色只给关键动作" };
    case "drenched":
      return { bgShare: 0.8, accentShare: 0.1, note: "整屏一色，靠明度和材质分层，不做彩虹渐变" };
    default:
      return { bgShare: 0.15, accentShare: 0.08, note: "深底为主，主色≤15%，点缀色≤10%" };
  }
};