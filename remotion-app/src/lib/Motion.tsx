import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE } from "../theme";
import { P } from "./Spatial";

/* ============================================================
   Motion · 动态排版 / 图形变换 / 遮罩转场
   ============================================================ */

const SERIF = 'STZhongsong,"华文中宋",STSong,SimSun,serif';
const MONO = 'Consolas,"JetBrains Mono",monospace';

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const prog = (f: number, a: number, b: number, fn = EASE.moveAndSettle) =>
  fn(clamp01((f - a) / Math.max(1e-6, b - a)));
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- 1. 动态排版：逐行遮罩上升 ---------------- */
export const KineticTitle: React.FC<{
  f: number;
  start?: number;
  lines: { text: string; size?: number; color?: string; font?: "serif" | "mono"; delay?: number }[];
  x?: number;
  y?: number;
  lineGap?: number;
  letterSpacing?: number;
}> = ({
  f,
  start = 0,
  lines,
  x = 150,
  y = 300,
  lineGap = 12,
  letterSpacing = 4,
}) => {
  let cursor = 0;
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      {lines.map((ln, i) => {
        const size = ln.size ?? 72;
        const d = start + (ln.delay ?? i * 5);
        const p = prog(f, d, d + 22);
        const top = cursor;
        cursor += size * 1.22 + lineGap;
        return (
          <div
            key={i}
            style={{
              height: size * 1.22,
              overflow: "hidden",
              marginBottom: lineGap,
            }}
          >
            <div
              style={{
                transform: `translateY(${(1 - p) * (size * 1.12)}px)`,
                opacity: p,
                fontFamily: ln.font === "mono" ? MONO : SERIF,
                fontSize: size,
                lineHeight: 1.22,
                letterSpacing: ln.font === "mono" ? 6 : letterSpacing,
                color: ln.color ?? P.cream,
                whiteSpace: "nowrap",
              }}
            >
              {ln.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- 2. 3D 数字滚轮 ---------------- */
export const NumberRoller3D: React.FC<{
  f: number;
  start?: number;
  value: number;
  digits?: number;
  size?: number;
  suffix?: string;
  color?: string;
  x?: number;
  y?: number;
  tilt?: number;
}> = ({
  f,
  start = 0,
  value,
  digits = 4,
  size = 150,
  suffix = "",
  color = P.gold,
  x = 0,
  y = 0,
  tilt = 8,
}) => {
  const p = prog(f, start, start + 34);
  const shown = value * p;
  const str = shown.toFixed(shown >= 100 ? 0 : 1).padStart(digits, "0");
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        display: "flex",
        alignItems: "baseline",
        transform: `perspective(900px) rotateX(${tilt}deg)`,
        transformOrigin: "50% 100%",
      }}
    >
      {str.split("").map((ch, i) => (
        <div
          key={i}
          style={{
            position: "relative",
            width: size * (ch === "." ? 0.34 : 0.62),
            height: size * 1.08,
            overflow: "hidden",
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1.08,
            color,
            textShadow: `0 0 30px ${color}44`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              transform: `translateY(${(1 - p) * (i + 1) * 14}px)`,
              opacity: p,
            }}
          >
            {ch}
          </div>
        </div>
      ))}
      {suffix ? (
        <div style={{ fontFamily: MONO, fontSize: size * 0.52, color, marginLeft: 10, opacity: p }}>
          {suffix}
        </div>
      ) : null}
    </div>
  );
};

/* ---------------- 3. 图形变换：六边形 → 菱形 → 方 ---------------- */
const SHAPES = [
  "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
  "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
  "polygon(50% 0%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%)",
];

export const MorphShape: React.FC<{
  f: number;
  start?: number;
  x: number;
  y: number;
  size?: number;
  steps?: number[];
  color?: string;
  stroke?: string;
  spin?: number;
  opacity?: number;
}> = ({
  f,
  start = 0,
  x,
  y,
  size = 300,
  steps = [0, 26, 52],
  color = P.gold,
  stroke = P.goldLight,
  spin = 0,
  opacity = 1,
}) => {
  let idx = 0;
  for (let i = 0; i < steps.length; i++) if (f >= start + steps[i]) idx = i;
  const local = clamp01((f - start - steps[idx]) / 10);
  const scale = 1 + Math.sin(local * Math.PI) * 0.06;
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        opacity,
        transform: `rotate(${spin}deg) scale(${scale})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: SHAPES[idx],
          background: `linear-gradient(150deg, ${P.goldLight}44 0%, ${color}99 42%, #2A1D0E 100%)`,
          border: `1px solid ${stroke}55`,
          boxShadow: `0 0 60px ${color}33`,
          transition: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: size * 0.18,
          clipPath: SHAPES[idx],
          border: `1px solid ${stroke}88`,
          background: "transparent",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: size * 0.34,
          clipPath: SHAPES[idx],
          background: `radial-gradient(circle, ${P.goldLight}CC 0%, ${color}55 58%, transparent 100%)`,
          opacity: 0.8,
        }}
      />
    </div>
  );
};

/* ---------------- 4. 遮罩转场：斜向条带 ---------------- */
export const WipeBars: React.FC<{
  f: number;
  start: number;
  dur?: number;
  count?: number;
  color?: string;
}> = ({ f, start, dur = 16, count = 12, color = P.gold }) => {
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const d = i * 0.045;
        const q = clamp01((p - d) / (1 - d));
        const x = -20 + q * 140;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: (i * 1080) / count,
              left: 0,
              right: 0,
              height: 1080 / count + 1,
              background: `linear-gradient(90deg, transparent ${x - 24}%, ${color} ${x}%, transparent ${x + 6}%)`,
              opacity: 0.18,
              transform: `skewY(-6deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------- 5. 切片错位转场 ---------------- */
export const GlitchSlices: React.FC<{
  f: number;
  start: number;
  dur?: number;
  count?: number;
  color?: string;
}> = ({ f, start, dur = 10, count = 9, color = P.goldLight }) => {
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {Array.from({ length: count }).map((_, i) => {
        const off = (rand(i + Math.floor(f / 2)) - 0.5) * 220 * (1 - p);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: (i * 1080) / count,
              height: 1080 / count + 1,
              left: 0,
              right: 0,
              background: `linear-gradient(90deg, transparent, ${color}22, ${color}55, ${color}22, transparent)`,
              transform: `translateX(${off}px)`,
              opacity: 0.35 * (1 - p),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------- 6. 线框生长 ---------------- */
export const WireGrow: React.FC<{
  f: number;
  start?: number;
  d: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  color?: string;
  dur?: number;
  strokeWidth?: number;
}> = ({ f, start = 0, d, x = 0, y = 0, w = 1920, h = 1080, color = P.gold, dur = 46, strokeWidth = 1.4 }) => {
  const p = prog(f, start, start + dur);
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ position: "absolute", left: x, top: y, pointerEvents: "none", overflow: "visible" }}
    >
      <path d={d} fill="none" stroke={color} strokeWidth={strokeWidth * 4} opacity={0.07 * p} />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        opacity={0.75 * p}
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - p}
        strokeLinecap="round"
      />
    </svg>
  );
};

/* ---------------- 7. 光带流动 ---------------- */
export const RibbonFlow: React.FC<{
  f: number;
  start?: number;
  y?: number;
  count?: number;
  color?: string;
  amplitude?: number;
  opacity?: number;
}> = ({ f, start = 0, y = 540, count = 5, color = P.gold, amplitude = 60, opacity = 0.5 }) => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="ribbonGrad" x1="0" x2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0" />
            <stop offset="30%" stopColor={color} stopOpacity="0.85" />
            <stop offset="70%" stopColor={P.goldLight} stopOpacity="0.9" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {Array.from({ length: count }).map((_, i) => {
          const rev = prog(f, start + i * 4, start + i * 4 + 30);
          const phase = f * 0.02 + i * 0.9;
          const yy = y + (i - count / 2) * 26;
          const a1 = Math.sin(phase) * amplitude;
          const a2 = Math.cos(phase * 1.3) * amplitude * 0.8;
          const d = `M-60 ${yy} C 460 ${yy - a1}, 900 ${yy + a2}, 1980 ${yy - a1 * 0.6}`;
          return (
            <g key={i} opacity={rev}>
              <path d={d} fill="none" stroke="url(#ribbonGrad)" strokeWidth={2 + (i % 3)} opacity={0.5} />
              <path d={d} fill="none" stroke={P.goldLight} strokeWidth={0.8} opacity={0.35} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- 8. 马赛克揭示 ---------------- */
export const MosaicReveal: React.FC<{
  f: number;
  start: number;
  cols?: number;
  rows?: number;
  color?: string;
  mode?: "in" | "out";
}> = ({ f, start, cols = 16, rows = 9, color = P.void, mode = "in" }) => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: cols * rows }).map((_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const order = (c + r) / (cols + rows);
        const d = start + order * 14 + rand(i) * 5;
        const p = clamp01((f - d) / 9);
        const a = mode === "in" ? 1 - p : p;
        if (a <= 0.01) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (c * 1920) / cols,
              top: (r * 1080) / rows,
              width: 1920 / cols + 1,
              height: 1080 / rows + 1,
              background: color,
              opacity: a,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------- 9. 字符错峰 ---------------- */
export const CharStagger: React.FC<{
  f: number;
  start?: number;
  text: string;
  size?: number;
  color?: string;
  x?: number;
  y?: number;
  spacing?: number;
  font?: "serif" | "mono";
  stagger?: number;
}> = ({ f, start = 0, text, size = 64, color = P.cream, x = 0, y = 0, spacing = 2, font = "mono", stagger = 2 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      display: "flex",
      fontFamily: font === "mono" ? MONO : SERIF,
      fontSize: size,
      letterSpacing: spacing,
      color,
      whiteSpace: "nowrap",
    }}
  >
    {text.split("").map((ch, i) => {
      const p = prog(f, start + i * stagger, start + i * stagger + 14);
      return (
        <span
          key={i}
          style={{
            opacity: p,
            transform: `translateY(${(1 - p) * 18}px)`,
            display: "inline-block",
            minWidth: ch === " " ? size * 0.34 : undefined,
          }}
        >
          {ch}
        </span>
      );
    })}
  </div>
);

/* ---------------- 10. 取景框 HUD ---------------- */
export const FrameHUD: React.FC<{
  f: number;
  start?: number;
  label?: string;
  sub?: string;
  color?: string;
}> = ({ f, start = 0, label, sub, color = P.gold }) => {
  const p = prog(f, start, start + 24);
  const m = 64;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: p }}>
      {[
        [m, m, 1, 1],
        [1920 - m, m, -1, 1],
        [m, 1080 - m, 1, -1],
        [1920 - m, 1080 - m, -1, -1],
      ].map(([x, y, sx, sy], i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: x + (sx > 0 ? 0 : -40), top: y, width: 40, height: 1, background: `${color}66` }} />
          <div style={{ position: "absolute", left: x, top: y + (sy > 0 ? 0 : -40), width: 1, height: 40, background: `${color}66` }} />
        </React.Fragment>
      ))}
      {label ? (
        <div style={{ position: "absolute", left: 104, top: 96, fontFamily: MONO, fontSize: 17, letterSpacing: 4, color: `${color}DD` }}>
          {label}
        </div>
      ) : null}
      {sub ? (
        <div style={{ position: "absolute", right: 104, top: 96, fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: "rgba(200,198,214,0.6)" }}>
          {sub}
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 104, top: 124, width: 90, height: 2, background: color, opacity: 0.8 }} />
    </AbsoluteFill>
  );
};

/* ---------------- 11. 景深文字层 ---------------- */
export const DepthText: React.FC<{
  f: number;
  text: string;
  size?: number;
  x?: number;
  y?: number;
  color?: string;
  blur?: number;
  opacity?: number;
  drift?: number;
}> = ({ f, text, size = 120, x = 0, y = 0, color = P.cream, blur = 0, opacity = 1, drift = 1 }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: x + Math.sin(f / 60) * 6 * drift,
        top: y,
        fontFamily: SERIF,
        fontSize: size,
        letterSpacing: 8,
        color,
        opacity,
        filter: blur ? `blur(${blur}px)` : undefined,
        whiteSpace: "nowrap",
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
};