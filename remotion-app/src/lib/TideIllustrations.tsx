import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { EASE, FONT, MONO } from "../theme";

/* ============================================================
   tide：潮汐 / 生理性喜欢与遗忘
   视觉体系：深海蓝黑 + 海沫青 + 沙金 + 黎明浅沙
   核心图形：潮位曲线（激素浓度）、潮线、月相、灯塔、锚、
   漂流瓶、贝壳、沙滩脚印、水位标尺。
   线描统一 2–2.5px，光位左上，弱填充 ≤8%。
   ============================================================ */

export type TideTone = {
  base: string;
  glowA: string;
  glowB: string;
  ink: string;
  dim: string;
  accent: string;
  accent2: string;
  sea: string;
  light?: boolean;
};

export const TONES: Record<string, TideTone> = {
  title: {
    base: "#050A12",
    glowA: "rgba(84,142,160,0.50)",
    glowB: "rgba(226,178,112,0.40)",
    ink: "#F2EEE4",
    dim: "#8A9AA0",
    accent: "#D9B87C",
    accent2: "#9FC6C9",
    sea: "rgba(96,150,168,0.30)",
  },
  hook: {
    base: "#0C0A08",
    glowA: "rgba(232,176,108,0.42)",
    glowB: "rgba(78,128,156,0.30)",
    ink: "#F0E8DA",
    dim: "#9A8B7A",
    accent: "#E2A35E",
    accent2: "#7FA9B8",
    sea: "rgba(120,150,160,0.22)",
  },
  bonus: {
    base: "#E7DCC6",
    glowA: "rgba(255,248,232,0.85)",
    glowB: "rgba(220,170,110,0.42)",
    ink: "#2C261E",
    dim: "#6E6556",
    accent: "#A86B2E",
    accent2: "#4E7F86",
    sea: "rgba(120,140,130,0.20)",
    light: true,
  },
  chem: {
    base: "#061014",
    glowA: "rgba(96,180,168,0.46)",
    glowB: "rgba(224,176,112,0.34)",
    ink: "#EAF2EE",
    dim: "#81989A",
    accent: "#8FC6BE",
    accent2: "#E0B070",
    sea: "rgba(90,160,155,0.26)",
  },
  wane: {
    base: "#0A1014",
    glowA: "rgba(110,150,160,0.40)",
    glowB: "rgba(200,150,96,0.26)",
    ink: "#E8EEEC",
    dim: "#7E9096",
    accent: "#9FC6C9",
    accent2: "#C7A06A",
    sea: "rgba(90,130,140,0.24)",
  },
  shift: {
    base: "#0E161C",
    glowA: "rgba(150,190,210,0.44)",
    glowB: "rgba(232,184,124,0.30)",
    ink: "#F0F4F2",
    dim: "#8A9CA2",
    accent: "#C9DCE0",
    accent2: "#E8B87C",
    sea: "rgba(110,160,180,0.26)",
  },
  years: {
    base: "#060D16",
    glowA: "rgba(80,132,160,0.46)",
    glowB: "rgba(226,178,112,0.34)",
    ink: "#EEF2F0",
    dim: "#84969C",
    accent: "#D9B87C",
    accent2: "#9FC6C9",
    sea: "rgba(90,140,165,0.26)",
  },
  attach: {
    base: "#1A120C",
    glowA: "rgba(240,160,90,0.50)",
    glowB: "rgba(120,90,70,0.36)",
    ink: "#F8ECDC",
    dim: "#C29A78",
    accent: "#E8B070",
    accent2: "#C06A48",
    sea: "rgba(150,120,95,0.24)",
  },
  trauma: {
    base: "#080D14",
    glowA: "rgba(90,140,170,0.42)",
    glowB: "rgba(190,90,70,0.30)",
    ink: "#E8F0F4",
    dim: "#7E929C",
    accent: "#8FC0D0",
    accent2: "#D07A62",
    sea: "rgba(90,130,155,0.24)",
  },
  want: {
    base: "#05090F",
    glowA: "rgba(80,130,150,0.40)",
    glowB: "rgba(232,192,136,0.42)",
    ink: "#E8F0F2",
    dim: "#7C9098",
    accent: "#E8C088",
    accent2: "#8FB8C4",
    sea: "rgba(90,135,150,0.24)",
  },
  numbers: {
    base: "#060B12",
    glowA: "rgba(86,138,160,0.42)",
    glowB: "rgba(222,174,108,0.30)",
    ink: "#EEF2F0",
    dim: "#84969C",
    accent: "#D9B87C",
    accent2: "#9FC6C9",
    sea: "rgba(90,140,160,0.24)",
  },
  counter: {
    base: "#0B0E12",
    glowA: "rgba(120,160,175,0.36)",
    glowB: "rgba(214,160,100,0.30)",
    ink: "#E9EDEE",
    dim: "#839196",
    accent: "#D9A76A",
    accent2: "#8FAEB8",
    sea: "rgba(110,140,150,0.20)",
  },
  scene: {
    base: "#E8D9BE",
    glowA: "rgba(255,236,200,0.85)",
    glowB: "rgba(200,130,80,0.38)",
    ink: "#2E261C",
    dim: "#71634F",
    accent: "#A85C2E",
    accent2: "#4E7478",
    sea: "rgba(130,125,110,0.16)",
    light: true,
  },
  body: {
    base: "#071017",
    glowA: "rgba(96,150,168,0.42)",
    glowB: "rgba(214,170,112,0.26)",
    ink: "#E8F1F0",
    dim: "#7E9298",
    accent: "#9FC6C9",
    accent2: "#D9B87C",
    sea: "rgba(90,135,150,0.22)",
  },
  steps: {
    base: "#EDE4D2",
    glowA: "rgba(255,250,240,0.90)",
    glowB: "rgba(210,180,140,0.40)",
    ink: "#2E2820",
    dim: "#706656",
    accent: "#9A6236",
    accent2: "#4E7478",
    sea: "rgba(130,125,110,0.14)",
    light: true,
  },
  end: {
    base: "#E3D1AE",
    glowA: "rgba(255,226,176,0.52)",
    glowB: "rgba(160,182,186,0.32)",
    ink: "#33291E",
    dim: "#6E5E48",
    accent: "#A96630",
    accent2: "#4E7378",
    sea: "rgba(120,110,90,0.14)",
    light: true,
  },
};

export const TD = {
  white: "#F2EEE4",
  foam: "#9FC6C9",
  foamL: "#CFE4DF",
  sand: "#D9B87C",
  sandL: "#F0D8A8",
  amber: "#E2A35E",
  red: "#C65A48",
  deep: "#050A12",
  dim: "#8A9AA0",
};

export const ip = (
  f: number,
  r: [number, number],
  o: [number, number] = [0, 1],
  ease: (t: number) => number = EASE.moveAndSettle,
) =>
  interpolate(f, r, o, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** 多层浪线：横向正弦，缓慢漂移 */
export const Waves: React.FC<{
  y: number;
  amp?: number;
  len?: number;
  color: string;
  opacity?: number;
  speed?: number;
  width?: number;
  fill?: boolean;
}> = ({ y, amp = 10, len = 240, color, opacity = 0.4, speed = 1, width = 2, fill = false }) => {
  const f = useCurrentFrame();
  const t = (f * speed) / 30;
  const pts: string[] = [];
  for (let x = -40; x <= 1960; x += 20) {
    const yy = y + Math.sin(x / len + t) * amp + Math.sin(x / (len * 0.47) - t * 0.7) * amp * 0.35;
    pts.push(`${x},${yy.toFixed(1)}`);
  }
  const d = `M ${pts.join(" L ")}`;
  return fill ? (
    <path d={`${d} L 1960,1080 L -40,1080 Z`} fill={color} opacity={opacity} />
  ) : (
    <path d={d} fill="none" stroke={color} strokeWidth={width} opacity={opacity} strokeLinecap="round" />
  );
};

/** 月相：一颗被云切过的月亮 */
export const Moon: React.FC<{ x: number; y: number; r?: number; color?: string; phase?: number }> = ({
  x,
  y,
  r = 42,
  color = "rgba(240,232,210,0.9)",
  phase = 0.62,
}) => (
  <g>
    <circle cx={x} cy={y} r={r * 1.9} fill={color} opacity={0.07} />
    <circle cx={x} cy={y} r={r} fill={color} opacity={0.86} />
    <circle cx={x + r * phase} cy={y - r * 0.16} r={r * 0.92} fill="#050A12" opacity={0.86} />
    <circle cx={x} cy={y} r={r} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1} />
  </g>
);

/** 灯塔：塔身 + 灯室 + 可选扫出的光束 */
export const Lighthouse: React.FC<{
  x: number;
  y: number;
  h?: number;
  color?: string;
  glass?: string;
  beam?: number;
  beamAngle?: number;
  opacity?: number;
}> = ({ x, y, h = 300, color = "rgba(200,220,225,0.7)", glass = "#F3D9A6", beam = 0, beamAngle = -8, opacity = 1 }) => {
  const w = h * 0.22;
  return (
    <g opacity={opacity}>
      {/* 光柱 */}
      {beam > 0 ? (
        <path
          d={`M ${x} ${y - h} L ${x + Math.cos(((beamAngle - 9) * Math.PI) / 180) * 700} ${y - h + Math.sin(((beamAngle - 9) * Math.PI) / 180) * 700} L ${x + Math.cos(((beamAngle + 9) * Math.PI) / 180) * 700} ${y - h + Math.sin(((beamAngle + 9) * Math.PI) / 180) * 700} Z`}
          fill={glass}
          opacity={0.10 * beam}
        />
      ) : null}
      {/* 塔身 */}
      <path d={`M ${x - w * 0.5} ${y} L ${x - w * 0.34} ${y - h * 0.72} L ${x + w * 0.34} ${y - h * 0.72} L ${x + w * 0.5} ${y} Z`} fill="rgba(10,16,22,0.72)" stroke={color} strokeWidth={2} />
      <path d={`M ${x - w * 0.3} ${y - h * 0.30} L ${x + w * 0.32} ${y - h * 0.30}`} stroke={color} strokeWidth={1.2} opacity={0.4} />
      <path d={`M ${x - w * 0.27} ${y - h * 0.48} L ${x + w * 0.29} ${y - h * 0.48}`} stroke={color} strokeWidth={1.2} opacity={0.4} />
      {/* 灯室 */}
      <rect x={x - w * 0.30} y={y - h * 0.86} width={w * 0.6} height={h * 0.14} fill="rgba(10,16,22,0.8)" stroke={color} strokeWidth={2} />
      <circle cx={x} cy={y - h * 0.79} r={w * 0.13} fill={glass} opacity={0.9} />
      <circle cx={x} cy={y - h * 0.79} r={w * 0.3} fill={glass} opacity={0.18} />
      {/* 顶 */}
      <path d={`M ${x - w * 0.36} ${y - h * 0.86} L ${x} ${y - h} L ${x + w * 0.36} ${y - h * 0.86}`} fill="none" stroke={color} strokeWidth={2} />
      {/* 塔基 */}
      <path d={`M ${x - w * 0.7} ${y} L ${x + w * 0.7} ${y}`} stroke={color} strokeWidth={2.4} opacity={0.8} />
    </g>
  );
};

/** 锚：依恋的具象 */
export const Anchor: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number; ang?: number }> = ({
  x,
  y,
  s = 1,
  color = "#D9B87C",
  opacity = 1,
  ang = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`} opacity={opacity}>
    <circle cx={0} cy={-96} r={13} fill="none" stroke={color} strokeWidth={3.4} />
    <path d="M 0 -82 L 0 96" stroke={color} strokeWidth={3.6} strokeLinecap="round" />
    <path d="M -30 -64 L 30 -64" stroke={color} strokeWidth={3.2} strokeLinecap="round" />
    <path d="M -78 40 C -74 78 -40 100 0 100 C 40 100 74 78 78 40" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" />
    <path d="M -78 40 L -98 26 M -78 40 L -88 62" stroke={color} strokeWidth={3} strokeLinecap="round" />
    <path d="M 78 40 L 98 26 M 78 40 L 88 62" stroke={color} strokeWidth={3} strokeLinecap="round" />
    <path d="M 0 -82 L 0 96" stroke="rgba(255,255,255,0.28)" strokeWidth={1} strokeLinecap="round" />
  </g>
);

/** 漂流瓶 */
export const Bottle: React.FC<{ x: number; y: number; s?: number; color?: string; angle?: number; opacity?: number }> = ({
  x,
  y,
  s = 1,
  color = "#9FC6C9",
  angle = -12,
  opacity = 1,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`} opacity={opacity}>
    <path d="M -26 120 L -26 8 C -26 -16 -10 -20 -10 -44 L -10 -78 L 10 -78 L 10 -44 C 10 -20 26 -16 26 8 L 26 120 C 26 138 -26 138 -26 120 Z" fill="rgba(150,200,205,0.10)" stroke={color} strokeWidth={2.4} />
    {/* 瓶里卷起的信纸 */}
    <g opacity={0.62}>
      <path d="M -12 56 C 2 64 6 84 -6 92 C -14 98 -14 108 -2 108" fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
      <path d="M -8 62 C 4 68 6 82 -2 88" fill="none" stroke={color} strokeWidth={1.1} strokeLinecap="round" opacity={0.7} />
      <path d="M -10 74 C -2 78 0 84 -4 90" fill="none" stroke={color} strokeWidth={1} strokeLinecap="round" opacity={0.55} />
    </g>
    <path d="M -24 60 C -8 50 8 70 24 58" fill="none" stroke={color} strokeWidth={1.4} opacity={0.55} />
    <path d="M -22 84 C -6 76 8 92 22 82" fill="none" stroke={color} strokeWidth={1.2} opacity={0.35} />
    <rect x={-13} y={-92} width={26} height={16} rx={3} fill="rgba(200,160,100,0.28)" stroke={color} strokeWidth={1.8} />
    <path d="M -8 112 C 0 106 8 114 12 108" fill="none" stroke="rgba(240,230,210,0.5)" strokeWidth={1.2} />
  </g>
);

/** 贝壳 */
export const Shell: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({
  x,
  y,
  s = 1,
  color = "#D9B87C",
  opacity = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <path d="M 0 40 C -46 40 -70 2 -60 -34 C -52 -62 -24 -70 0 -54 C 24 -70 52 -62 60 -34 C 70 2 46 40 0 40 Z" fill="rgba(217,184,124,0.08)" stroke={color} strokeWidth={2.2} />
    <path d="M 0 -50 L -20 30 M 0 -50 L 0 34 M 0 -50 L 20 30 M 0 -50 L -38 12 M 0 -50 L 38 12" stroke={color} strokeWidth={1.1} opacity={0.45} fill="none" />
  </g>
);

/** 人物剪影：站 / 伸手 / 驻足。轮廓光，不做五官 */
export const TideFigure: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color?: string;
  rim?: string;
  pose?: "stand" | "reach" | "pause";
  lean?: number;
  breathe?: number;
  opacity?: number;
}> = ({ x, y, scale = 1, color = "#080C10", rim = "#E8C088", pose = "stand", lean = 0, breathe = 0, opacity = 1 }) => {
  const body =
    "M 100 76 C 119 76 131 88 134 104 L 142 210 L 129 212 L 124 296 L 106 296 L 104 218 L 96 218 L 94 296 L 76 296 L 71 212 L 58 210 L 66 104 C 69 88 81 76 100 76 Z";
  const arm =
    pose === "reach"
      ? "M 132 108 C 152 100 168 88 182 72"
      : pose === "pause"
        ? "M 133 110 C 146 122 148 140 140 152"
        : "M 133 108 C 142 128 142 152 136 170";
  return (
    <div
      style={{
        position: "absolute",
        left: x - 100 * scale,
        top: y - 300 * scale,
        width: 200 * scale,
        height: 300 * scale,
        opacity,
        transform: `rotate(${lean}deg) scale(${1 + breathe * 0.012})`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 200 300" style={{ overflow: "visible" }}>
        <defs>
          <filter id={`tf-${Math.round(x)}-${Math.round(y)}`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <ellipse cx={100} cy={48} rx={26} ry={31} fill={rim} opacity={0.32} filter={`url(#tf-${Math.round(x)}-${Math.round(y)})`} />
        <path d={body} fill={rim} opacity={0.28} filter={`url(#tf-${Math.round(x)}-${Math.round(y)})`} />
        <ellipse cx={100} cy={48} rx={26} ry={31} fill={color} stroke={rim} strokeWidth={1.6} strokeOpacity={0.55} />
        <path d={body} fill={color} stroke={rim} strokeWidth={1.6} strokeOpacity={0.55} />
        <path d={arm} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" />
        <path d={arm} fill="none" stroke={rim} strokeWidth={1.6} strokeOpacity={0.6} strokeLinecap="round" />
        {pose === "reach" ? <circle cx={182} cy={72} r={5.5} fill={color} stroke={rim} strokeWidth={1.2} strokeOpacity={0.7} /> : null}
      </svg>
    </div>
  );
};

/** 潮位尺：横向刻度，progress 控制展开（刻度渐显，避免一跳一跳） */
export const TideRule: React.FC<{
  x: number;
  y: number;
  w: number;
  t: TideTone;
  progress?: number;
  ticks?: number;
  labels?: string[];
  labelEvery?: number;
}> = ({ x, y, w, t, progress = 1, ticks = 24, labels = [], labelEvery = 6 }) => {
  const shown = Math.max(0, Math.min(1, progress));
  return (
    <g>
      <path d={`M ${x} ${y} L ${x + w * shown} ${y}`} stroke={t.accent} strokeWidth={1.6} opacity={0.72} />
      {Array.from({ length: ticks + 1 }).map((_, i) => {
        const p = i / ticks;
        const vis = Math.max(0, Math.min(1, shown * ticks - i + 1.2));
        if (vis <= 0) return null;
        const big = i % 6 === 0;
        return (
          <g key={i} opacity={vis}>
            <path
              d={`M ${x + w * p} ${y} L ${x + w * p} ${y + (big ? 18 : 9)}`}
              stroke={t.accent}
              strokeWidth={big ? 1.6 : 1}
              opacity={big ? 0.75 : 0.38}
            />
            {big && labels[i / 6] ? (
              <text x={x + w * p} y={y + 42} fill={t.dim} fontFamily={MONO} fontSize={17} textAnchor="middle" letterSpacing={0.6}>
                {labels[i / 6]}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** 潮位曲线：激素浓度随时间，progress 控制描边生长（点位渐显，读头连续移动） */
export const TideCurve: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  t: TideTone;
  progress?: number;
  points?: number[]; // 0..1，从左到右
  color?: string;
  fill?: boolean;
  width?: number;
}> = ({ x, y, w, h, t, progress = 1, points, color, fill = true, width = 3 }) => {
  const vals = points ?? [0.15, 0.3, 0.52, 0.74, 0.92, 1, 0.94, 0.8, 0.66, 0.55, 0.47, 0.42, 0.39, 0.37, 0.36, 0.35];
  const n = vals.length - 1;
  const pts = vals.map((v, i) => [x + (w * i) / n, y - h * v]);
  const d = pts.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`)).join(" ");
  const shown = Math.max(0, Math.min(1, progress));
  const k = shown * n;
  const i0 = Math.min(n, Math.floor(k));
  const i1 = Math.min(n, i0 + 1);
  const tt = Math.max(0, Math.min(1, k - i0));
  const headX = x + w * shown;
  const headY = y - h * (vals[i0] + (vals[i1] - vals[i0]) * tt);
  return (
    <g>
      {fill ? (
        <path d={`${d} L ${x + w} ${y} L ${x} ${y} Z`} fill={color ?? t.accent} opacity={0.07 * shown} />
      ) : null}
      <path
        d={d}
        fill="none"
        stroke={color ?? t.accent}
        strokeWidth={width}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - shown}
        style={{ filter: `drop-shadow(0 0 8px ${color ?? t.accent})` }}
      />
      {pts.map((p, i) => {
        const vis = Math.max(0, Math.min(1, shown * n - i + 0.6));
        if (vis <= 0) return null;
        return <circle key={i} cx={p[0]} cy={p[1]} r={2.6} fill={t.accent} opacity={vis * 0.5} />;
      })}
      <circle cx={headX} cy={headY} r={5.5} fill={t.accent2} opacity={shown > 0 ? 1 : 0} />
    </g>
  );
};

/** 照片卡：一张斜放的旧照片，可放剪影场景 */
export const PhotoCard: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  angle?: number;
  opacity?: number;
  children?: React.ReactNode;
}> = ({ x, y, w = 460, h = 580, angle = -5, opacity = 1, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      transform: `rotate(${angle}deg)`,
      opacity,
      borderRadius: 4,
      background: "linear-gradient(150deg, #EFE6D2, #D8CBB2)",
      boxShadow: "0 26px 70px rgba(0,0,0,0.55)",
      padding: 16,
    }}
  >
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#0A1016" }}>
      {children}
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 46px rgba(0,0,0,0.5)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(240,200,150,0.10), transparent 40%, rgba(10,20,30,0.35))" }} />
    </div>
  </div>
);

/** 小标签 */
export const TinyTag: React.FC<{ x: number; y: number; text: string; t: TideTone; op?: number; color?: string }> = ({
  x,
  y,
  text,
  t,
  op = 1,
  color,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      fontFamily: MONO,
      fontSize: 18,
      letterSpacing: 3,
      color: color ?? t.accent,
      opacity: op,
    }}
  >
    {text}
  </div>
);

/** 潮汐背景：深海、海平线、多层浪、光源、颗粒、暗角 */
export const TideBg: React.FC<{
  tone: TideTone;
  horizon?: number;
  waves?: number;
  moon?: boolean;
  moonAt?: [number, number];
  ambient?: number;
  still?: boolean;
}> = ({ tone, horizon = 0.64, waves = 4, moon = false, moonAt = [1580, 180], ambient = 1, still = false }) => {
  const f = useCurrentFrame();
  const dark = !tone.light;
  return (
    <AbsoluteFill style={{ background: tone.base, overflow: "hidden" }}>
      {/* 两团融合光 */}
      <div
        style={{
          position: "absolute",
          left: -480 + Math.sin(f / 52) * 46,
          top: -440 + Math.cos(f / 60) * 38,
          width: 1600,
          height: 1400,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${tone.glowA} 0%, transparent 64%)`,
          opacity: 0.72 * ambient,
          filter: "blur(20px)",
          mixBlendMode: dark ? "screen" : "soft-light",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -520,
          bottom: -420 + Math.cos(f / 56) * 40,
          width: 1500,
          height: 1300,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${tone.glowB} 0%, transparent 66%)`,
          opacity: 0.66 * ambient,
          filter: "blur(24px)",
          mixBlendMode: dark ? "screen" : "soft-light",
        }}
      />
      {/* 海平线以上的细经线（海图感） */}
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(90deg, ${dark ? tone.sea : "rgba(90,80,60,0.05)"} 0px, ${dark ? tone.sea : "rgba(90,80,60,0.05)"} 1px, transparent 1px, transparent 160px)`,
          opacity: 0.6,
          maskImage: `linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0.75) ${horizon * 100}%, transparent 100%)`,
          WebkitMaskImage: `linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0.75) ${horizon * 100}%, transparent 100%)`,
        }}
      />
      {/* 海平线 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${horizon * 100}%`,
          height: 1.6,
          background: `linear-gradient(90deg, transparent 2%, ${tone.accent2} 38%, ${tone.accent2} 62%, transparent 98%)`,
          opacity: dark ? 0.42 : 0.28,
        }}
      />
      {/* 海平线以下的暗海 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${horizon * 100}%`,
          bottom: 0,
          background: dark
            ? "linear-gradient(180deg, rgba(4,9,14,0.05), rgba(3,7,11,0.55))"
            : "linear-gradient(180deg, rgba(120,110,90,0.02), rgba(120,110,90,0.10))",
        }}
      />
      {moon ? (
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <Moon x={moonAt[0]} y={moonAt[1]} r={34} color={dark ? "rgba(238,232,214,0.82)" : "rgba(255,250,235,0.95)"} />
        </svg>
      ) : null}
      {/* 浪线 */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {Array.from({ length: waves }).map((_, i) => (
          <Waves
            key={i}
            y={horizon * 1080 + 60 + i * 58}
            amp={8 + i * 2.4}
            len={220 + i * 44}
            color={tone.accent2}
            opacity={dark ? 0.16 - i * 0.018 : 0.12 - i * 0.014}
            speed={still ? 0 : 0.9 + i * 0.35}
            width={1.4}
          />
        ))}
      </svg>
      {/* 缓慢光带 */}
      <div
        style={{
          position: "absolute",
          top: -120,
          bottom: -120,
          left: `${((f * 1.5) % 2600) - 700}px`,
          width: 620,
          background: `linear-gradient(100deg, transparent 0%, ${tone.glowA} 46%, transparent 100%)`,
          opacity: dark ? 0.10 : 0.12,
          filter: "blur(26px)",
          mixBlendMode: dark ? "screen" : "soft-light",
          pointerEvents: "none",
        }}
      />
      {/* 扫描线 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${((f * 2.2) % 1200) - 60}px`,
          height: 1.6,
          background: `linear-gradient(90deg, transparent 0%, ${dark ? tone.accent2 : tone.accent} 50%, transparent 100%)`,
          opacity: dark ? 0.28 : 0.16,
          boxShadow: `0 0 12px ${dark ? tone.accent2 : tone.accent}`,
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background: dark
            ? "radial-gradient(circle at 50% 44%, transparent 40%, rgba(0,0,0,0.70) 100%)"
            : "radial-gradient(circle at 50% 44%, transparent 44%, rgba(70,55,40,0.14) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          opacity: dark ? 0.05 : 0.03,
          backgroundImage: "radial-gradient(rgba(255,255,255,0.9) 0.6px, transparent 0.7px)",
          backgroundSize: "3px 3px",
          mixBlendMode: "overlay",
        }}
      />
    </AbsoluteFill>
  );
};

/** 沙滩：细沙纹 + 退潮后的湿痕 */
export const SandFloor: React.FC<{ y: number; t: TideTone; opacity?: number; wet?: number }> = ({ y, t, opacity = 1, wet = 0.5 }) => (
  <svg width="1920" height={1080 - y} viewBox={`0 0 1920 ${1080 - y}`} style={{ position: "absolute", left: 0, top: y, opacity }}>
    <rect x={0} y={0} width={1920} height={1080 - y} fill="rgba(60,50,36,0.10)" />
    {Array.from({ length: 26 }).map((_, i) => {
      const yy = 20 + i * 14;
      return (
        <path
          key={i}
          d={`M 0 ${yy} C 420 ${yy - 6 + (i % 3) * 3} 900 ${yy + 5} 1920 ${yy - 2}`}
          fill="none"
          stroke={t.light ? "rgba(120,100,70,0.16)" : "rgba(200,190,170,0.10)"}
          strokeWidth={1}
          opacity={0.7 - i * 0.01}
        />
      );
    })}
    <path d={`M 0 ${36} C 480 ${14} 960 ${66} 1920 ${30} L 1920 ${36 + 26} C 960 ${70} 480 ${20} 0 ${40} Z`} fill={t.accent2} opacity={0.08 * wet} />
  </svg>
);

/** 脚印：退潮后沙滩上的一串（前掌 + 脚跟 + 四趾） */
export const Footprints: React.FC<{ x: number; y: number; count?: number; gap?: number; t: TideTone; progress?: number; dir?: number }> = ({
  x,
  y,
  count = 7,
  gap = 92,
  t,
  progress = 1,
  dir = 1,
}) => {
  const ink = t.light ? "rgba(88,66,42,0.68)" : "rgba(220,210,190,0.42)";
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const p = Math.min(1, Math.max(0, progress * count - i));
        if (p <= 0) return null;
        const fx = x + i * gap * dir;
        const fy = y - i * gap * 0.22;
        const side = i % 2 === 0 ? -1 : 1;
        return (
          <g key={i} transform={`translate(${fx} ${fy}) rotate(${side * 7}) scale(${0.8 + i * 0.045})`} opacity={p * (0.72 - i * 0.05)}>
            {/* 前掌 */}
            <ellipse cx={0} cy={-2} rx={11} ry={16} fill="none" stroke={ink} strokeWidth={2} />
            {/* 脚跟 */}
            <ellipse cx={0} cy={22} rx={7} ry={9} fill="none" stroke={ink} strokeWidth={1.6} />
            {/* 四趾 */}
            {[-13, -4.5, 4.5, 13].map((dx, k) => (
              <ellipse key={k} cx={dx} cy={-22 - (k === 0 || k === 3 ? 3 : 0)} rx={2.6} ry={3.6} fill="none" stroke={ink} strokeWidth={1.4} />
            ))}
          </g>
        );
      })}
    </g>
  );
};