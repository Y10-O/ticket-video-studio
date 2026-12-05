import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

/* ============================================================
   RefinedFX：高精细动效层（2026-12）
   纯 SVG + CSS，帧驱动、确定性渲染，不引入 Three.js。
   目标：让每个图形「有生命」——起笔、生长、呼吸、光扫、微粒、
   手绘抖动、液体转场、体积光、景深推进、胶片灼烧。
   ============================================================ */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const easeBack = Easing.bezier(0.34, 1.56, 0.64, 1);

/** 确定性伪随机（0..1），同一 seed 每帧稳定 */
export const prand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** 进度插值（带缓动） */
export const prog = (
  f: number,
  start: number,
  dur: number,
  ease: (t: number) => number = easeOut,
) => clamp01(interpolate(f, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }));

/* ============================================================
   1. DrawPaths：多路径错峰描边生长
   适合：线描场景、数据曲线、地图边界、人物轮廓
   ============================================================ */

export type DrawPath = {
  d: string;
  delay?: number;
  dur?: number;
  color?: string;
  width?: number;
  opacity?: number;
  glow?: number;
  fill?: string;
};

export const DrawPaths: React.FC<{
  paths: DrawPath[];
  start?: number;
  stagger?: number;
  width?: number;
  height?: number;
  viewBox?: string;
  style?: React.CSSProperties;
  penTip?: boolean;
  penColor?: string;
}> = ({
  paths,
  start = 0,
  stagger = 4,
  width = 1920,
  height = 1080,
  viewBox,
  style,
  penTip = false,
  penColor,
}) => {
  const f = useCurrentFrame();
  const computed = paths.map((p, i) => {
    const s = start + (p.delay ?? i * stagger);
    const du = p.dur ?? 34;
    const q = prog(f, s, du);
    return { p, q, col: p.color ?? "#E8A45C" };
  });
  const tip = computed.find((c) => c.q > 0 && c.q < 1);
  const body = computed.map(({ p, q, col }, i) => {
    if (q <= 0) return null;
    return (
      <g key={i} opacity={p.opacity ?? 1}>
        {p.fill && q >= 1 ? <path d={p.d} fill={p.fill} opacity={0.08} /> : null}
        {(p.glow ?? 8) > 0 ? (
          <path
            d={p.d}
            fill="none"
            stroke={col}
            strokeWidth={(p.width ?? 2) * 3.4}
            strokeLinecap="round"
            opacity={0.10 * q}
            style={{ filter: "blur(4px)" }}
          />
        ) : null}
        <path
          d={p.d}
          fill="none"
          stroke={col}
          strokeWidth={p.width ?? 2}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - q}
          style={p.glow ? { filter: `drop-shadow(0 0 7px ${col})` } : undefined}
        />
      </g>
    );
  });
  return (
    <>
      <svg
        width={width}
        height={height}
        viewBox={viewBox ?? `0 0 ${width} ${height}`}
        style={{ position: "absolute", pointerEvents: "none", overflow: "visible", ...style }}
      >
        {body}
      </svg>
      {penTip && tip ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 7,
            height: 7,
            marginLeft: -3.5,
            marginTop: -3.5,
            borderRadius: "50%",
            background: penColor ?? tip.col,
            boxShadow: `0 0 10px ${penColor ?? tip.col}`,
            offsetPath: `path("${tip.p.d}")`,
            offsetDistance: `${tip.q * 100}%`,
            offsetRotate: "0deg",
          }}
        />
      ) : null}
    </>
  );
};

/* ============================================================
   2. HandDrawn：手绘抖动（boiling line）
   每 3 帧换一次微小偏移，线条像手绘动画一样「呼吸」
   ============================================================ */

export const HandDrawn: React.FC<{
  children: React.ReactNode;
  amp?: number;
  every?: number;
  rotate?: number;
  style?: React.CSSProperties;
}> = ({ children, amp = 0.6, every = 3, rotate = 0.12, style }) => {
  const f = useCurrentFrame();
  const k = Math.floor(f / every);
  const dx = (prand(k * 3.1 + 1) - 0.5) * amp * 2;
  const dy = (prand(k * 5.7 + 2) - 0.5) * amp * 2;
  const rot = (prand(k * 7.3 + 3) - 0.5) * rotate * 2;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ============================================================
   3. MaskReveal：圆形 / 波浪 / 斜切揭示
   比 clip-path 直线擦除更柔和
   ============================================================ */

export const MaskReveal: React.FC<{
  start?: number;
  dur?: number;
  shape?: "circle" | "diagonal" | "wave";
  x?: number;
  y?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ start = 0, dur = 26, shape = "circle", x = 50, y = 50, children, style }) => {
  const f = useCurrentFrame();
  const p = prog(f, start, dur);
  if (p <= 0) return null;
  const clip =
    shape === "circle"
      ? `circle(${p * 78}% at ${x}% ${y}%)`
      : shape === "diagonal"
        ? `polygon(0 0, ${p * 130}% 0, ${p * 100}% 100%, ${Math.max(0, p * 130 - 30)}% 100%)`
        : `polygon(0 0, 100% 0, 100% 100%, 0 100%)`;
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: clip, WebkitClipPath: clip, ...style }}>
      {children}
    </div>
  );
};

/* ============================================================
   4. RippleRings：同心涟漪（水面 / 情绪 / 记忆触发）
   ============================================================ */

export const RippleRings: React.FC<{
  x: number;
  y: number;
  count?: number;
  start?: number;
  color?: string;
  max?: number;
  speed?: number;
  lineWidth?: number;
  squash?: number;
  opacity?: number;
}> = ({ x, y, count = 4, start = 0, color = "#9FC6C9", max = 260, speed = 34, lineWidth = 1.4, squash = 0.26, opacity = 0.35 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const t = ((f - start + i * (speed / count)) % speed) / speed;
        if (t < 0) return null;
        const r = 12 + t * max;
        const op = (1 - t) * opacity;
        return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * squash} fill="none" stroke={color} strokeWidth={lineWidth} opacity={op} />;
      })}
    </svg>
  );
};

/* ============================================================
   5. GodRays：体积光 / 丁达尔光束
   ============================================================ */

export const GodRays: React.FC<{
  x: number;
  y: number;
  count?: number;
  spread?: number;
  length?: number;
  angle?: number;
  color?: string;
  opacity?: number;
  speed?: number;
}> = ({ x, y, count = 7, spread = 70, length = 900, angle = 90, color = "rgba(255,214,150,0.10)", opacity = 1, speed = 60 }) => {
  const f = useCurrentFrame();
  const gid = `godray-${Math.round(x)}-${Math.round(y)}`;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", pointerEvents: "none", mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.9} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {Array.from({ length: count }).map((_, i) => {
        const a = ((i - (count - 1) / 2) / count) * spread + angle + Math.sin(f / speed + i) * 2.2;
        const rad = (a * Math.PI) / 180;
        const w = 16 + (i % 3) * 10;
        const x2 = x + Math.cos(rad) * length;
        const y2 = y + Math.sin(rad) * length;
        return (
          <path
            key={i}
            d={`M ${x - w} ${y} L ${x + w} ${y} L ${x2 + w * 3} ${y2} L ${x2 - w * 3} ${y2} Z`}
            fill={`url(#${gid})`}
            opacity={opacity * (0.5 + (i % 2) * 0.4)}
          />
        );
      })}
    </svg>
  );
};

/* ============================================================
   6. BokehField：散景光斑（景深 / 空气感）
   ============================================================ */

export const BokehField: React.FC<{
  count?: number;
  color?: string;
  seed?: number;
  speed?: number;
  minR?: number;
  maxR?: number;
  opacity?: number;
}> = ({ count = 14, color = "rgba(240,210,160,0.18)", seed = 3, speed = 90, minR = 8, maxR = 34, opacity = 1 }) => {
  const f = useCurrentFrame();
  const bid = `bokeh-${seed}-${minR}-${maxR}`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <filter id={bid} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {Array.from({ length: count }).map((_, i) => {
          const bx = (prand(seed + i * 3.7) * 1980 - 30 + Math.sin(f / (speed + i * 7) + i) * 22) % 1980;
          const by = (prand(seed + i * 7.1) * 1120 - 20 + Math.cos(f / (speed + i * 5) + i * 2) * 16) % 1120;
          const r = minR + prand(seed + i * 9.3) * (maxR - minR);
          return <circle key={i} cx={bx} cy={by} r={r} fill={color} filter={`url(#${bid})`} opacity={0.35 + prand(seed + i) * 0.5} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ============================================================
   7. DustMotes：空气尘埃（更细，比 Bokeh 小一个量级）
   ============================================================ */

export const DustMotes: React.FC<{
  count?: number;
  color?: string;
  seed?: number;
  speed?: number;
  opacity?: number;
}> = ({ count = 46, color = "rgba(240,230,210,0.5)", seed = 5, speed = 140, opacity = 0.6 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      {Array.from({ length: count }).map((_, i) => {
        const bx = (prand(seed + i * 2.3) * 2000 - 40 + Math.sin(f / (speed + i * 9) + i * 1.7) * 30) % 2000;
        const by = (prand(seed + i * 5.9) * 1140 - 30 - (f * (0.12 + prand(seed + i) * 0.3)) % 1200 + 1200) % 1200;
        const s = 1 + prand(seed + i * 4.1) * 1.8;
        return <span key={i} style={{ position: "absolute", left: bx, top: by, width: s, height: s, borderRadius: "50%", background: color, opacity: 0.3 + prand(seed + i * 8) * 0.6 }} />;
      })}
    </AbsoluteFill>
  );
};

/* ============================================================
   8. GlowTrail：沿路径运动的光点 + 拖尾
   ============================================================ */

export const GlowTrail: React.FC<{
  d: string;
  start?: number;
  dur?: number;
  color?: string;
  size?: number;
  trail?: number;
  loop?: boolean;
  viewBox?: string;
  width?: number;
  height?: number;
}> = ({ d, start = 0, dur = 80, color = "#F0C98E", size = 4, trail = 8, loop = false, viewBox = "0 0 1920 1080", width = 1920, height = 1080 }) => {
  const f = useCurrentFrame();
  const raw = loop ? ((Math.max(0, f - start) % dur) / dur) : clamp01((f - start) / dur);
  if (raw <= 0) return null;
  const scale = width / 1920;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width, height, pointerEvents: "none", transform: `scale(${scale})`, transformOrigin: "0 0" }}>
      {Array.from({ length: trail }).map((_, i) => {
        const q = Math.max(0, raw - i * 0.018);
        const op = (1 - i / trail) * 0.65;
        const s = size * (1 - i / (trail * 2)) * 2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: s,
              height: s,
              marginLeft: -s / 2,
              marginTop: -s / 2,
              borderRadius: "50%",
              background: color,
              opacity: op,
              boxShadow: `0 0 ${s * 2}px ${color}`,
              offsetPath: `path("${d}")`,
              offsetDistance: `${q * 100}%`,
              offsetRotate: "0deg",
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: size * 2,
          height: size * 2,
          marginLeft: -size,
          marginTop: -size,
          borderRadius: "50%",
          background: "#FFF6E0",
          boxShadow: `0 0 ${size * 3}px ${color}`,
          offsetPath: `path("${d}")`,
          offsetDistance: `${raw * 100}%`,
          offsetRotate: "0deg",
        }}
      />
    </div>
  );
};

/* ============================================================
   9. StaggerIn：元素错峰入场（遮罩上升 + 轻微过冲）
   ============================================================ */

export const StaggerIn: React.FC<{
  items: React.ReactNode[];
  start?: number;
  stagger?: number;
  dur?: number;
  from?: "bottom" | "left" | "right";
  distance?: number;
  gap?: number;
  style?: React.CSSProperties;
}> = ({ items, start = 0, stagger = 5, dur = 22, from = "bottom", distance = 26, gap = 12, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, ...style }}>
      {items.map((item, i) => {
        const p = prog(f, start + i * stagger, dur, easeOut);
        const dx = from === "left" ? (1 - p) * -distance : from === "right" ? (1 - p) * distance : 0;
        const dy = from === "bottom" ? (1 - p) * distance : 0;
        return (
          <div key={i} style={{ opacity: p, transform: `translate(${dx}px, ${dy}px)`, marginBottom: gap }}>
            {item}
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================
   10. SpringPop：弹性弹出（数字/标签/印章落地）
   ============================================================ */

export const SpringPop: React.FC<{
  start?: number;
  dur?: number;
  over?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ start = 0, dur = 18, over = 0.08, children, style }) => {
  const f = useCurrentFrame();
  const p = prog(f, start, dur, easeBack);
  if (p <= 0) return null;
  const s = 1 - over + p * over;
  const op = clamp01(p * 4);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, opacity: op, ...style }}>
      {children}
    </div>
  );
};

/* ============================================================
   11. TickerNumber：数字滚动（带轻微运动模糊）
   ============================================================ */

export const TickerNumber: React.FC<{
  from?: number;
  to: number;
  start?: number;
  dur?: number;
  decimals?: number;
  style?: React.CSSProperties;
}> = ({ from = 0, to, start = 0, dur = 36, decimals = 0, style }) => {
  const f = useCurrentFrame();
  const p = prog(f, start, dur, easeOut);
  const v = from + (to - from) * p;
  const blur = p > 0 && p < 1 ? (1 - p) * 1.6 : 0;
  return <span style={{ fontVariantNumeric: "tabular-nums", filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined, ...style }}>{v.toFixed(decimals)}</span>;
};

/* ============================================================
   12. PulseRing：单次脉冲环（关键拍）
   ============================================================ */

export const PulseRing: React.FC<{
  x: number;
  y: number;
  start?: number;
  dur?: number;
  color?: string;
  max?: number;
  width?: number;
  squash?: number;
}> = ({ x, y, start = 0, dur = 22, color = "#E8A45C", max = 420, width = 2.4, squash = 1 }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  const r = 20 + easeOut(p) * max;
  const op = (1 - p) * 0.7;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", pointerEvents: "none" }}>
      <ellipse cx={x} cy={y} rx={r} ry={r * squash} fill="none" stroke={color} strokeWidth={width} opacity={op} />
      <ellipse cx={x} cy={y} rx={r * 0.66} ry={r * 0.66 * squash} fill="none" stroke={color} strokeWidth={width * 0.6} opacity={op * 0.5} />
    </svg>
  );
};

/* ============================================================
   13. ChromaticEdge：RGB 色散（轻微，放在文字/图形边缘）
   ============================================================ */

export const ChromaticEdge: React.FC<{
  children: React.ReactNode;
  amount?: number;
  opacity?: number;
  blend?: boolean;
}> = ({ children, amount = 1.4, opacity = 0.35, blend = true }) => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${-amount}px)`, filter: "hue-rotate(-30deg)", opacity, mixBlendMode: blend ? "screen" : undefined }}>{children}</div>
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${amount}px)`, filter: "hue-rotate(150deg)", opacity, mixBlendMode: blend ? "screen" : undefined }}>{children}</div>
    <div style={{ position: "absolute", inset: 0 }}>{children}</div>
  </div>
);

/* ============================================================
   14. InkBloom：墨晕扩散（情感 / 记忆 / 气味触发）
   ============================================================ */

export const InkBloom: React.FC<{
  x: number;
  y: number;
  start?: number;
  dur?: number;
  color?: string;
  max?: number;
  opacity?: number;
}> = ({ x, y, start = 0, dur = 40, color = "rgba(217,184,124,0.22)", max = 320, opacity = 1 }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0) return null;
  const r = 10 + easeOut(p) * max;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity }}>
      <div
        style={{
          position: "absolute",
          left: x - r,
          top: y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${color} 0%, transparent 68%)`,
          filter: "blur(10px)",
          opacity: (1 - p) * 0.9,
        }}
      />
    </AbsoluteFill>
  );
};

/* ============================================================
   15. FilmGrain：动态胶片颗粒（每帧换 seed，真实噪点）
   ============================================================ */

export const FilmGrain: React.FC<{ opacity?: number; size?: number; blend?: "overlay" | "soft-light" | "multiply" }> = ({
  opacity = 0.06,
  size = 3,
  blend = "overlay",
}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2);
  const dots: string[] = [];
  for (let i = 0; i < 240; i++) {
    const x = prand(seed * 13.7 + i * 3.11) * 100;
    const y = prand(seed * 7.3 + i * 5.77) * 100;
    const a = 0.2 + prand(seed * 3.1 + i * 9.2) * 0.6;
    dots.push(`radial-gradient(rgba(255,255,255,${a.toFixed(2)}) 0.6px, transparent 0.8px) ${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity,
        mixBlendMode: blend,
        backgroundImage: dots.join(","),
        backgroundSize: `${size * 40}px ${size * 40}px`,
      }}
    />
  );
};

/* ============================================================
   16. SoftGlow：柔性光晕（灯泡 / 月亮 / 光源）
   ============================================================ */

export const SoftGlow: React.FC<{
  x: number;
  y: number;
  r?: number;
  color?: string;
  intensity?: number;
  breathe?: number;
}> = ({ x, y, r = 120, color = "rgba(246,226,184,0.5)", intensity = 0.3, breathe = 0 }) => {
  const f = useCurrentFrame();
  const br = 1 + Math.sin(f / 32) * breathe;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <div
        style={{
          position: "absolute",
          left: x - r * br,
          top: y - r * br,
          width: r * 2 * br,
          height: r * 2 * br,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${color} 0%, transparent 66%)`,
          opacity: intensity,
          filter: "blur(18px)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ============================================================
   17. SketchMark：手绘标注（圈选 / 下划线 / 箭头 / 荧光扫）
   像笔一样写出，带固定 seed 的轻微手抖
   ============================================================ */

const sketchEllipse = (cx: number, cy: number, rx: number, ry: number, seed: number, n = 36) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2.15 - 0.4;
    const jitter = 1 + (prand(seed + i * 1.7) - 0.5) * 0.03;
    const x = cx + Math.cos(a) * rx * jitter;
    const y = cy + Math.sin(a) * ry * jitter;
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
};

const sketchLine = (x1: number, y1: number, x2: number, y2: number, seed: number, n = 14) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const jx = (prand(seed + i * 2.3) - 0.5) * 2.2;
    const jy = (prand(seed + i * 4.1) - 0.5) * 1.6;
    pts.push(`${i === 0 ? "M" : "L"} ${(x1 + (x2 - x1) * t + jx).toFixed(1)} ${(y1 + (y2 - y1) * t + jy).toFixed(1)}`);
  }
  return pts.join(" ");
};

export const SketchMark: React.FC<{
  kind?: "circle" | "underline" | "arrow";
  x: number;
  y: number;
  w?: number;
  h?: number;
  color?: string;
  width?: number;
  start?: number;
  dur?: number;
  seed?: number;
}> = ({ kind = "circle", x, y, w = 300, h = 110, color = "#D9B87C", width = 2.6, start = 0, dur = 26, seed = 7 }) => {
  const f = useCurrentFrame();
  const p = prog(f, start, dur, easeOut);
  if (p <= 0) return null;
  const d =
    kind === "circle"
      ? sketchEllipse(x + w / 2, y + h / 2, w / 2, h / 2, seed)
      : kind === "underline"
        ? sketchLine(x, y, x + w, y, seed)
        : sketchLine(x, y, x + w, y - h, seed);
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", pointerEvents: "none", overflow: "visible" }}>
      <path d={d} fill="none" stroke={color} strokeWidth={width * 3} opacity={0.08 * p} style={{ filter: "blur(4px)" }} />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - p}
      />
      {kind === "arrow" && p > 0.9 ? (
        <g opacity={clamp01((p - 0.9) / 0.1)}>
          <path d={sketchLine(x + w, y - h, x + w - 18, y - h + 6, seed + 3)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
          <path d={sketchLine(x + w, y - h, x + w - 10, y - h - 20, seed + 5)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
        </g>
      ) : null}
    </svg>
  );
};

/* ============================================================
   18. HighlightSweep：荧光笔扫过（粗糙边缘 + 半透明）
   ============================================================ */

export const HighlightSweep: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  color?: string;
  start?: number;
  dur?: number;
}> = ({ x, y, w, h = 46, color = "rgba(217,184,124,0.26)", start = 0, dur = 18 }) => {
  const f = useCurrentFrame();
  const p = prog(f, start, dur, easeOut);
  if (p <= 0) return null;
  const width = (w + 16) * p;
  return (
    <>
      {/* 柔光层：两端渐隐，像荧光笔的墨水散开 */}
      <div
        style={{
          position: "absolute",
          left: x - 8,
          top: y - h * 0.24,
          width,
          height: h,
          borderRadius: 5,
          background: `linear-gradient(180deg, transparent 0%, ${color} 20%, ${color} 78%, transparent 100%)`,
          maskImage: "linear-gradient(90deg, transparent 0%, black 9%, black 91%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(90deg, transparent 0%, black 9%, black 91%, transparent 100%)",
          transform: "rotate(-1.1deg)",
          filter: "blur(1.2px)",
        }}
      />
      {/* 细亮边：笔尖刚扫过的湿痕 */}
      <div
        style={{
          position: "absolute",
          left: x - 8 + Math.max(0, width - 26),
          top: y - h * 0.24 + 4,
          width: Math.min(26, width),
          height: h - 8,
          borderRadius: 4,
          background: `linear-gradient(180deg, transparent, rgba(255,244,220,0.5), transparent)`,
          transform: "rotate(-1.1deg)",
          filter: "blur(3px)",
          opacity: p < 0.98 ? 1 : 0,
        }}
      />
    </>
  );
};