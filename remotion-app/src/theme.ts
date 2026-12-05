import { Easing } from "remotion";
import content from "./data/current.json";
import beatsJson from "./data/beats.json";

export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const BEATS: number[] = beatsJson as number[];
export const BEAT = 0.4179591836734744;

/** 整期视觉风格：classic（黎曼基准） / briefing（战略简报） */
export const SUBSTYLE: string = (content as any).substyle ?? "classic";

/** 本期专属音效目录（content.json 的 sfxDir），SFX 用 "@name" 引用 */
export const SFX_DIR: string = (content as any).sfxDir ?? "";

export const C = {
  bg: "#04060c",
  bgMid: "#0a1020",
  white: "#f7f4ec",
  dim: "#bcbcb8",
  gold: "#d8ae6e",
  goldLight: "#f0d39c",
  goldDim: "#806844",
  cyan: "#7ed8e9",
  cyanDim: "#488a9c",
  red: "#c4343e",
  redDim: "#56161c",
};

export const FONT = 'SimSun, "宋体", serif';
export const MONO = '"JetBrains Mono", Consolas, monospace';

/** After-Effects 等价缓动 */
export const EASE = {
  moveAndSettle: Easing.bezier(0.16, 1, 0.3, 1),
  heavyOut: Easing.bezier(0.08, 0.82, 0.17, 1),
  easyEase: Easing.bezier(0.42, 0, 0.58, 1),
  whip: Easing.bezier(0.45, 0, 0.15, 1),
  swissCut: Easing.bezier(0.22, 1, 0.36, 1),
};

export const sec = (t: number) => Math.round(t * FPS);
export const beatFrame = (i: number) =>
  Math.round(BEATS[Math.max(0, Math.min(BEATS.length - 1, i))] * FPS);

export type Scene = {
  id: string;
  kind: string;
  beats: number;
  start: number;
  end: number;
  duration: number;
  [k: string]: any;
};

/** 把分镜钉到实际节拍时间戳上 */
export function buildTimeline(): Scene[] {
  let idx = 0;
  const list: Scene[] = [];
  (content.scenes as any[]).forEach((s, i) => {
    const start = i === 0 ? 0 : BEATS[Math.min(idx, BEATS.length - 1)];
    idx += s.beats;
    const end = BEATS[Math.min(idx, BEATS.length - 1)];
    list.push({ ...s, start, end, duration: end - start });
  });
  return list;
}

export const SCENES = buildTimeline();
export const TOTAL_FRAMES = sec(SCENES[SCENES.length - 1].end);

/** 节拍冲击：普通重拍只轻震，关键拍由 slam() 单独加码 */
export function beatImpact(frame: number) {
  const t = frame / FPS;
  let i = 0;
  for (let k = 0; k < BEATS.length; k++) {
    if (BEATS[k] <= t) i = k;
    else break;
  }
  const dt = t - BEATS[i];
  if (dt < 0 || dt > 0.26) return { dx: 0, dy: 0, zoom: 1, flash: 0 };
  // letter：不做任何逐拍震动，震动只由 keyHit（关键内容出现）触发
  // nocturne / tide：不要逐拍「一跳一跳」，画面靠镜头运动和后段事件推进
  if (SUBSTYLE === "letter" || SUBSTYLE === "nocturne" || SUBSTYLE === "tide" || SUBSTYLE === "split" || SUBSTYLE === "life" || SUBSTYLE === "cine") return { dx: 0, dy: 0, zoom: 1, flash: 0 };
  const env = Math.exp(-dt * 14);
  const strong = i % 4 === 0 ? 0.55 : 0.36;
  const boost =
    SUBSTYLE === "briefing" ? 1.15 : SUBSTYLE === "observatory" ? 1.08 : SUBSTYLE === "darkroom" ? 0.72 : SUBSTYLE === "nocturne" ? 0.82 : 1;
  return {
    dx: Math.sin(i * 2.399) * 9 * env * strong * boost,
    dy: Math.cos(i * 3.771) * 6 * env * strong * boost,
    zoom: 1 + 0.008 * env * strong * boost,
    flash: 0.03 * env * strong * boost,
  };
}

/** 关键重拍：内容出现时从上方砸下 + 落地强震 + 回弹 */
export function slam(frame: number, keyFrame: number, drop = true) {
  const dt = frame - keyFrame;
  if (dt < 0 || dt > 26) return { y: 0, z: 0, flash: 0, shake: 0, st: 0 };
  if (SUBSTYLE === "letter") {
    // 关键内容砸下来：3 帧快速落下 + 落地强震 + 轻微回弹
    if (dt < 3) {
      const p2 = dt / 3;
      return { y: -56 * (1 - p2), z: 0.028 * (1 - p2), flash: 0.035 * p2, shake: 0, st: dt };
    }
    const e = Math.exp(-(dt - 3) * 0.55);
    return {
      y: 7 * Math.sin((dt - 3) * 1.05) * e,
      z: 0.022 * e,
      flash: 0.05 * e,
      shake: 2.2 * e,
      st: dt - 3,
    };
  }
  if (!drop) {
    // 不整帧下坠：落地瞬间立刻强震 + 闪白
    const e = Math.exp(-dt * 0.42);
    return { y: 0, z: 0.04 * e, flash: 0.18 * e, shake: 4.2 * e, st: dt };
  }
  if (dt < 4) {
    // 0–4 帧：从上方 -38px 快速落下，带一点透视放大
    const p = dt / 4;
    return { y: -38 * (1 - p), z: 0.035 * (1 - p), flash: 0.02 * p, shake: 0, st: dt };
  }
  const e = Math.exp(-(dt - 4) * 0.42);
  return {
    y: 5.5 * Math.sin((dt - 4) * 0.9) * e,
    z: 0.026 * e,
    flash: 0.11 * e,
    shake: 2.6 * e,
    st: dt - 4,
  };
}

export type CamKey = [number, number, number, number]; // p(0..1), zoom, x, y

/** 按归一化进度在相机路径上取点，段内用 moveAndSettle 缓动 */
export function camAt(p: number, keys: CamKey[]) {
  if (!keys || keys.length === 0) return { zoom: 1.05, x: 0, y: 0 };
  if (keys.length === 1) return { zoom: keys[0][1], x: keys[0][2], y: keys[0][3] };
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const span = Math.max(1e-6, b[0] - a[0]);
  const u = Math.min(1, Math.max(0, (p - a[0]) / span));
  const e = EASE.moveAndSettle(u);
  return {
    zoom: a[1] + (b[1] - a[1]) * e,
    x: a[2] + (b[2] - a[2]) * e,
    y: a[3] + (b[3] - a[3]) * e,
  };
}
