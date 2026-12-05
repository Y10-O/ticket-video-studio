import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";

/* ============================================================
   SvgFX：让 SVG 插画「动起来」
   Reveal 揭示 / Float 呼吸 / Parallax 视差 / LightSweep 光扫 / Trace 线稿生长
   全部由 frame 驱动，确定性渲染。
   ============================================================ */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/** 从一侧擦出整块 SVG（替代直接 fade） */
export const Reveal: React.FC<{
  f: number;
  start?: number;
  dur?: number;
  from?: "left" | "right" | "top" | "bottom";
  distance?: number;
  children: React.ReactNode;
}> = ({ f, start = 0, dur = 26, from = "bottom", distance = 40, children }) => {
  const p = clamp01(interpolate(f, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut }));
  if (p <= 0) return null;
  const inset =
    from === "left"
      ? `${(1 - p) * 100}% 0% 0% 0%`
      : from === "right"
        ? `0% 0% 0% ${(1 - p) * 100}%`
        : from === "top"
          ? `0% 0% ${(1 - p) * 100}% 0%`
          : `0% 0% 0% ${0}%`;
  const clip =
    from === "bottom" ? `inset(0% 0% ${(1 - p) * 100}% 0%)` : `inset(${inset})`;
  const dy = from === "bottom" ? (1 - p) * distance : 0;
  const dx = from === "left" ? (1 - p) * distance : from === "right" ? -(1 - p) * distance : 0;
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: clip, WebkitClipPath: clip }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px)` }}>
        {children}
      </div>
    </div>
  );
};

/** 轻微呼吸：浮起 + 微旋，避免整帧死板 */
export const Float: React.FC<{
  f: number;
  amp?: number;
  speed?: number;
  rot?: number;
  phase?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ f, amp = 6, speed = 34, rot = 0, phase = 0, children, style }) => {
  const t = f / speed + phase;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translateY(${Math.sin(t) * amp}px) rotate(${Math.sin(t * 0.7) * rot}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** 视差：depth 0（不动）→ 1（移动最多） */
export const Parallax: React.FC<{
  f: number;
  depth: number;
  range?: number;
  children: React.ReactNode;
}> = ({ f, depth, range = 30, children }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      transform: `translate(${Math.sin(f / 90) * range * depth}px, ${Math.cos(f / 120) * range * 0.6 * depth}px)`,
    }}
  >
    {children}
  </div>
);

/** 斜向光扫：给插画一层「反光」，模拟金属/玻璃/纸张 */
export const LightSweep: React.FC<{
  f: number;
  start: number;
  dur?: number;
  color?: string;
  angle?: number;
  width?: number;
  opacity?: number;
}> = ({ f, start, dur = 30, color = "rgba(255,224,170,0.5)", angle = 104, width = 26, opacity = 0.18 }) => {
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  const x = -30 + p * 160;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        mixBlendMode: "screen",
        background: `linear-gradient(${angle}deg, transparent ${x - width}%, ${color} ${x}%, transparent ${x + width}%)`,
        opacity,
      }}
    />
  );
};

/** 单条路径描边生长（线稿逐笔画） */
export const Trace: React.FC<{
  f: number;
  start?: number;
  dur?: number;
  d: string;
  x?: number;
  y?: number;
  color?: string;
  width?: number;
  glow?: boolean;
}> = ({ f, start = 0, dur = 40, d, x = 0, y = 0, color = "#E8A45C", width = 2, glow = true }) => {
  const p = clamp01(interpolate(f, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut }));
  if (p <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: x, top: y, overflow: "visible", pointerEvents: "none" }}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - p}
        style={glow ? { filter: `drop-shadow(0 0 8px ${color})` } : undefined}
      />
    </svg>
  );
};