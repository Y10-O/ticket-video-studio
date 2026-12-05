import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { EASE } from "../theme";

/* ============================================================
   nocturne：夜行城市 / 每镜自己的色彩基调
   近黑夜、暖教室、黄昏桥、米白 T 恤、奶油咖啡馆、酒红偏差、
   月白阳台、浅灰画廊、冷白便利店、黎明浅金。
   线描统一 2–2.5px，光位左上，弱填充 ≤8%。
   ============================================================ */

export type NightTone = {
  base: string;
  glowA: string;
  glowB: string;
  ink: string;
  dim: string;
  accent: string;
  accent2: string;
  grid: string;
  light?: boolean; // 浅色底：字幕用深墨字
};

export const TONES: Record<string, NightTone> = {
  title: {
    base: "#05070A",
    glowA: "rgba(70,132,160,0.55)",
    glowB: "rgba(226,163,94,0.50)",
    ink: "#F5F1E8",
    dim: "#8E9AA2",
    accent: "#E2A35E",
    accent2: "#6FA9C4",
    grid: "rgba(130,175,195,0.055)",
  },
  hook: {
    base: "#07090D",
    glowA: "rgba(58,108,148,0.52)",
    glowB: "rgba(196,148,92,0.26)",
    ink: "#EAF0F2",
    dim: "#7F8E96",
    accent: "#7FB3C8",
    accent2: "#D9A05E",
    grid: "rgba(120,160,185,0.045)",
  },
  triad: {
    base: "#060A0E",
    glowA: "rgba(68,138,148,0.50)",
    glowB: "rgba(210,160,90,0.34)",
    ink: "#EDF1EE",
    dim: "#8A979B",
    accent: "#D9A05E",
    accent2: "#79B2BD",
    grid: "rgba(130,180,180,0.05)",
  },
  exposure: {
    base: "#D8B98C",
    glowA: "rgba(255,245,225,0.80)",
    glowB: "rgba(200,120,70,0.35)",
    ink: "#2A1E14",
    dim: "#6B5442",
    accent: "#A8561F",
    accent2: "#7A5A2E",
    grid: "rgba(90,60,40,0.08)",
    light: true,
  },
  distance: {
    base: "#101820",
    glowA: "rgba(120,160,175,0.44)",
    glowB: "rgba(230,170,100,0.30)",
    ink: "#EAEDEF",
    dim: "#93A0A8",
    accent: "#A8C6D2",
    accent2: "#E0AE72",
    grid: "rgba(150,180,195,0.06)",
  },
  bridge: {
    base: "#2A1710",
    glowA: "rgba(255,120,60,0.55)",
    glowB: "rgba(120,80,140,0.34)",
    ink: "#FBEFE2",
    dim: "#C69C82",
    accent: "#F0A060",
    accent2: "#E46A48",
    grid: "rgba(255,170,120,0.06)",
  },
  scent: {
    base: "#E9DFCC",
    glowA: "rgba(255,250,240,0.80)",
    glowB: "rgba(230,200,160,0.50)",
    ink: "#3A3229",
    dim: "#7A6E60",
    accent: "#C08A4E",
    accent2: "#8C6B4A",
    grid: "rgba(120,100,80,0.06)",
    light: true,
  },
  similar: {
    base: "#241A14",
    glowA: "rgba(180,120,70,0.45)",
    glowB: "rgba(230,180,110,0.30)",
    ink: "#F2E6D6",
    dim: "#B79A7E",
    accent: "#D9A064",
    accent2: "#E8C08A",
    grid: "rgba(220,170,120,0.055)",
  },
  disclose: {
    base: "#F0E7D6",
    glowA: "rgba(255,248,235,0.90)",
    glowB: "rgba(240,200,150,0.45)",
    ink: "#3A2E22",
    dim: "#7C6A56",
    accent: "#B9743E",
    accent2: "#C99058",
    grid: "rgba(140,110,80,0.055)",
    light: true,
  },
  fail: {
    base: "#11161A",
    glowA: "rgba(90,130,145,0.40)",
    glowB: "rgba(150,60,50,0.35)",
    ink: "#E8EDEE",
    dim: "#879499",
    accent: "#C0553E",
    accent2: "#7FA4B0",
    grid: "rgba(140,170,180,0.05)",
  },
  romeo: {
    base: "#0C1220",
    glowA: "rgba(180,200,230,0.45)",
    glowB: "rgba(230,170,100,0.30)",
    ink: "#EDF0F7",
    dim: "#8E9BB0",
    accent: "#D8C9A8",
    accent2: "#8FA6C8",
    grid: "rgba(170,190,220,0.055)",
  },
  five: {
    base: "#CDD8DB",
    glowA: "rgba(255,255,255,0.70)",
    glowB: "rgba(170,200,205,0.35)",
    ink: "#1F2A2E",
    dim: "#4E5A5F",
    accent: "#8A5A32",
    accent2: "#3F6E78",
    grid: "rgba(60,85,95,0.06)",
    light: true,
  },
  numbers: {
    base: "#060A10",
    glowA: "rgba(80,130,170,0.45)",
    glowB: "rgba(220,170,100,0.30)",
    ink: "#EEF1F0",
    dim: "#8B969C",
    accent: "#E0A45E",
    accent2: "#7FA9C2",
    grid: "rgba(130,170,195,0.05)",
  },
  scene: {
    base: "#071018",
    glowA: "rgba(80,140,165,0.50)",
    glowB: "rgba(240,180,100,0.45)",
    ink: "#EAF1F2",
    dim: "#8BA0A8",
    accent: "#E8B26C",
    accent2: "#78B0C4",
    grid: "rgba(130,175,195,0.045)",
  },
  steps: {
    base: "#D8E0E0",
    glowA: "rgba(240,250,255,0.62)",
    glowB: "rgba(170,200,205,0.30)",
    ink: "#1F2A2E",
    dim: "#4F5E63",
    accent: "#3E6F7C",
    accent2: "#8A5F34",
    grid: "rgba(60,90,100,0.06)",
    light: true,
  },
  end: {
    base: "#E8D6BC",
    glowA: "rgba(255,220,170,0.85)",
    glowB: "rgba(180,200,210,0.40)",
    ink: "#3A2C20",
    dim: "#7E6854",
    accent: "#B9793E",
    accent2: "#9C7A5A",
    grid: "rgba(140,110,80,0.05)",
    light: true,
  },
};

export const NT = {
  white: "#F5F1E8",
  ink: "#05070A",
  blue: "#6FA9C4",
  blueL: "#A8D6E6",
  amber: "#E2A35E",
  amberL: "#F3C98E",
  red: "#C0553E",
  paper: "#EFE6D6",
  cream: "#F4EDE0",
  gray: "#9AA7AE",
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

/** 多基调背景：每镜换 base / 两团融合色 / 网格 / 暗角 */
export const NightBg: React.FC<{
  tone: NightTone;
  grid?: boolean;
  rain?: boolean;
  horizon?: number;
  ambient?: number;
}> = ({ tone, grid = true, rain = false, horizon = 0.62, ambient = 1 }) => {
  const f = useCurrentFrame();
  const dark = !tone.light;
  return (
    <AbsoluteFill style={{ background: tone.base, overflow: "hidden", transform: `scale(${1.004 + 0.004 * Math.sin(f / 34)})` }}>
      <div
        style={{
          position: "absolute",
          left: -520 + Math.sin(f / 46) * 58,
          top: -480 + Math.cos(f / 56) * 42,
          width: 1700,
          height: 1500,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${tone.glowA} 0%, transparent 64%)`,
          opacity: 0.75 * ambient,
          filter: "blur(18px)",
          mixBlendMode: dark ? "screen" : "soft-light",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -560,
          bottom: -520 + Math.cos(f / 50) * 48,
          width: 1600,
          height: 1400,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${tone.glowB} 0%, transparent 66%)`,
          opacity: 0.7 * ambient,
          filter: "blur(22px)",
          mixBlendMode: dark ? "screen" : "soft-light",
        }}
      />
      {grid ? (
        <>
          <AbsoluteFill
            style={{
              backgroundImage: `repeating-linear-gradient(0deg, ${tone.grid} 0px, ${tone.grid} 1px, transparent 1px, transparent 92px), repeating-linear-gradient(90deg, ${tone.grid} 0px, ${tone.grid} 1px, transparent 1px, transparent 132px)`,
              opacity: 0.9,
              transform: `translateY(${(f * 0.55) % 92}px)`,
              maskImage: `linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.9) ${horizon * 100}%, transparent 100%)`,
              WebkitMaskImage: `linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.9) ${horizon * 100}%, transparent 100%)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${horizon * 100}%`,
              height: 2,
              background: `linear-gradient(90deg, transparent, ${tone.grid}, transparent)`,
              opacity: 0.9,
            }}
          />
        </>
      ) : null}
      {rain ? <NightRain color={tone.light ? "rgba(60,80,90,0.20)" : "rgba(190,220,235,0.16)"} /> : null}
      {/* 夜雾光带：持续缓慢飘过，避免镜头内部静止 */}
      <div
        style={{
          position: "absolute",
          top: -120,
          bottom: -120,
          left: `${((f * 1.7) % 2400) - 620}px`,
          width: 640,
          background: `linear-gradient(100deg, transparent 0%, ${tone.glowA} 46%, transparent 100%)`,
          opacity: dark ? 0.12 : 0.14,
          filter: "blur(26px)",
          mixBlendMode: dark ? "screen" : "soft-light",
          pointerEvents: "none",
        }}
      />
      {/* 扫描线：缓慢下移，保证镜头内部一直在动，不跳 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${((f * 2.4) % 1200) - 60}px`,
          height: 2,
          background: `linear-gradient(90deg, transparent 0%, ${dark ? tone.accent : tone.ink} 50%, transparent 100%)`,
          opacity: dark ? 0.30 : 0.20,
          boxShadow: `0 0 14px ${dark ? tone.accent : tone.ink}`,
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background: dark
            ? "radial-gradient(circle at 50% 46%, transparent 40%, rgba(0,0,0,0.72) 100%)"
            : "radial-gradient(circle at 50% 46%, transparent 42%, rgba(70,55,40,0.16) 100%)",
        }}
      />
      {/* 细颗粒 */}
      <AbsoluteFill
        style={{
          opacity: dark ? 0.05 : 0.035,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.9) 0.6px, transparent 0.7px)",
          backgroundSize: "3px 3px",
          mixBlendMode: "overlay",
        }}
      />
    </AbsoluteFill>
  );
};

/** 斜雨 */
export const NightRain: React.FC<{ color?: string; count?: number }> = ({
  color = "rgba(190,220,235,0.16)",
  count = 90,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const x = ((i * 211) % 2100) - 90;
        const y = ((i * 137 + f * (7 + (i % 5))) % 1200) - 60;
        const len = 22 + (i % 4) * 14;
        const op = 0.5 + (i % 3) * 0.2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + y * 0.18,
              top: y,
              width: 1.4,
              height: len,
              background: color,
              opacity: op,
              transform: "rotate(12deg)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** 人物剪影（瘦长，轮廓光），全片 ≤2 镜 */
export const NFigure: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color?: string;
  rim?: string;
  lean?: number;
  breathe?: number;
  opacity?: number;
  umbrella?: boolean;
}> = ({ x, y, scale = 1, color = "#0B0D12", rim = "#E8B26C", lean = 0, breathe = 0, opacity = 1, umbrella = false }) => {
  const body =
    "M 100 76 C 119 76 131 88 134 104 L 142 210 L 129 212 L 124 296 L 106 296 L 104 218 L 96 218 L 94 296 L 76 296 L 71 212 L 58 210 L 66 104 C 69 88 81 76 100 76 Z";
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
          <filter id={`nf-${Math.round(x)}-${Math.round(y)}`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        <ellipse cx={100} cy={48} rx={26} ry={31} fill={rim} opacity={0.34} filter={`url(#nf-${Math.round(x)}-${Math.round(y)})`} />
        <path d={body} fill={rim} opacity={0.3} filter={`url(#nf-${Math.round(x)}-${Math.round(y)})`} />
        <ellipse cx={100} cy={48} rx={26} ry={31} fill={color} stroke={rim} strokeWidth={1.5} strokeOpacity={0.55} />
        <path d={body} fill={color} stroke={rim} strokeWidth={1.5} strokeOpacity={0.55} />
        {umbrella ? (
          <>
            {/* 伞面 */}
            <path d="M 38 60 A 62 62 0 0 1 162 60 Z" fill="rgba(10,14,20,0.86)" stroke={rim} strokeWidth={1.8} strokeOpacity={0.75} />
            <path d="M 100 60 L 100 6 M 66 60 L 84 12 M 134 60 L 116 12" fill="none" stroke={rim} strokeWidth={1} strokeOpacity={0.28} />
            {/* 伞杆：短杆，从手到伞面，不穿脸 */}
            <path d="M 106 62 L 132 112" stroke={rim} strokeWidth={2} strokeOpacity={0.85} strokeLinecap="round" />
            {/* 握伞的手臂：肩到胸前 */}
            <path d="M 110 100 C 118 104 126 108 132 112" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
            <path d="M 110 100 C 118 104 126 108 132 112" fill="none" stroke={rim} strokeWidth={1.4} strokeOpacity={0.6} strokeLinecap="round" />
            {/* 手 */}
            <circle cx={132} cy={112} r={5} fill={color} stroke={rim} strokeWidth={1.2} strokeOpacity={0.75} />
            {/* 弯钩 */}
            <path d="M 132 112 C 132 126 146 128 152 118" fill="none" stroke={rim} strokeWidth={1.5} strokeOpacity={0.65} strokeLinecap="round" />
          </>
        ) : null}
      </svg>
    </div>
  );
};

/** 街灯 + 光锥 */
export const StreetLamp: React.FC<{
  x: number;
  y: number;
  h?: number;
  color?: string;
  glow?: string;
  on?: number;
}> = ({ x, y, h = 260, color = "#7E8C93", glow = "rgba(240,190,120,0.5)", on = 1 }) => (
  <g opacity={on}>
    <path d={`M ${x} ${y} L ${x} ${y - h}`} stroke={color} strokeWidth={3} strokeLinecap="round" />
    <path d={`M ${x} ${y - h} C ${x} ${y - h - 26} ${x + 34} ${y - h - 26} ${x + 34} ${y - h}`} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
    <ellipse cx={x + 34} cy={y - h + 8} rx={16} ry={7} fill={glow} opacity={0.5} />
    <circle cx={x + 34} cy={y - h + 8} r={5} fill="#FFF1D2" />
    <path d={`M ${x + 34} ${y - h + 16} L ${x - 22} ${y} L ${x + 90} ${y} Z`} fill={glow} opacity={0.1} />
  </g>
);

/** 公寓窗户网格（夜景） */
export const WindowGrid: React.FC<{
  x: number;
  y: number;
  cols?: number;
  rows?: number;
  w?: number;
  h?: number;
  gap?: number;
  color?: string;
  lit?: number;
  seed?: number;
}> = ({ x, y, cols = 8, rows = 6, w = 34, h = 46, gap = 14, color = "rgba(235,190,120,0.75)", lit = 0.5, seed = 3 }) => (
  <g>
    {Array.from({ length: cols * rows }).map((_, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const on = ((i * 37 + seed * 11) % 100) / 100 < lit;
      return (
        <rect
          key={i}
          x={x + c * (w + gap)}
          y={y + r * (h + gap)}
          width={w}
          height={h}
          fill={on ? color : "rgba(255,255,255,0.045)"}
          opacity={on ? 0.55 : 0.5}
          stroke="rgba(255,255,255,0.10)"
          strokeWidth={1}
        />
      );
    })}
  </g>
);

/** 数据带里的细线 + 标签 */
export const Tick: React.FC<{ x: number; y: number; label: string; color: string; op?: number }> = ({
  x,
  y,
  label,
  color,
  op = 1,
}) => (
  <g opacity={op}>
    <path d={`M ${x} ${y} L ${x} ${y + 16}`} stroke={color} strokeWidth={2} />
    <text x={x} y={y + 44} fill={color} fontFamily="'JetBrains Mono', Consolas, monospace" fontSize={20} textAnchor="middle" letterSpacing={1}>
      {label}
    </text>
  </g>
);