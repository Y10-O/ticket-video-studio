import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE } from "../theme";

/* ============================================================
   Spatial · 3D 物体 / 人物 / 场景
   纯 CSS 3D + SVG，无外部依赖；深色 + 香槟金体系
   ============================================================ */

const SERIF = 'STZhongsong,"华文中宋",STSong,SimSun,serif';
const MONO = 'Consolas,"JetBrains Mono",monospace';

export const P = {
  void: "#04050A",
  ink: "#080A12",
  indigo: "#5F55B8",
  gold: "#D8AE6E",
  goldLight: "#F0D6A4",
  goldDeep: "#8A6432",
  cream: "#F2EFE6",
  dim: "#8B8C9B",
  steel: "#9AA3B2",
};

export const ease = (f: number, a: number, b: number, c: number, d: number, fn = EASE.moveAndSettle) =>
  c + (d - c) * fn(Math.min(1, Math.max(0, (f - a) / Math.max(1e-6, b - a))));

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- 1. 3D 实体文字 ----------------
   多层沿 Z 轴堆叠模拟厚度，正面用金属渐变 + 高光扫过 */
export const Solid3D: React.FC<{
  text: string;
  size?: number;
  depth?: number;
  rotY?: number;
  rotX?: number;
  color?: string;
  face?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  size = 180,
  depth = 18,
  rotY = 0,
  rotX = 0,
  color = P.gold,
  face,
  style,
}) => {
  const layers = Array.from({ length: depth }).map((_, i) => i);
  const faceGrad =
    face ??
    `linear-gradient(168deg, ${P.goldLight} 0%, ${P.gold} 34%, ${P.goldDeep} 72%, #5A3F1E 100%)`;
  return (
    <div style={{ perspective: 1400, ...style }}>
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateY(${rotY}deg) rotateX(${rotX}deg)`,
          position: "relative",
        }}
      >
        {layers.map((i) => (
          <div
            key={i}
            style={{
              position: i === 0 ? "relative" : "absolute",
              top: i === 0 ? undefined : 0,
              left: i === 0 ? undefined : 0,
              transform: `translateZ(${-i * 1.1}px)`,
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: size,
              lineHeight: 1,
              letterSpacing: -2,
              color: i < depth * 0.55 ? color : P.goldDeep,
              filter: `brightness(${0.55 - i * 0.012})`,
              userSelect: "none",
            }}
          >
            {text}
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            transform: "translateZ(0.5px)",
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1,
            letterSpacing: -2,
            background: faceGrad,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};

/* ---------------- 2. 晶体 / 多面体 ---------------- */
export const Crystal: React.FC<{
  x: number;
  y: number;
  size?: number;
  rot?: number;
  spin?: number;
  opacity?: number;
}> = ({ x, y, size = 220, rot = 0, spin = 0, opacity = 1 }) => {
  const half = size / 2;
  return (
    <div
      style={{
        position: "absolute",
        left: x - half,
        top: y - half,
        width: size,
        height: size,
        opacity,
        transform: `rotate(${rot + spin}deg)`,
        transformStyle: "preserve-3d",
      }}
    >
      {/* 主体六边形 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
          background: `linear-gradient(150deg, ${P.goldLight} 0%, ${P.gold} 22%, #6E4E22 52%, #241A0E 78%, ${P.goldDeep} 100%)`,
          boxShadow: `0 0 60px rgba(216,174,110,0.22)`,
        }}
      />
      {/* 内切面高光 */}
      <div
        style={{
          position: "absolute",
          inset: size * 0.14,
          clipPath: "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
          background: `linear-gradient(210deg, rgba(255,246,226,0.55) 0%, rgba(255,246,226,0.05) 34%, transparent 60%)`,
          mixBlendMode: "screen",
        }}
      />
      {/* 棱线 */}
      <svg width={size} height={size} style={{ position: "absolute", inset: 0 }}>
        <polygon
          points={`${half},0 ${size * 0.93},${size * 0.25} ${size * 0.93},${size * 0.75} ${half},${size} ${size * 0.07},${size * 0.75} ${size * 0.07},${size * 0.25}`}
          fill="none"
          stroke={P.goldLight}
          strokeWidth={1.2}
          opacity={0.7}
        />
        <line x1={half} y1={0} x2={half} y2={size * 0.5} stroke={P.goldLight} strokeWidth={0.8} opacity={0.45} />
        <line x1={size * 0.07} y1={size * 0.25} x2={half} y2={size * 0.5} stroke={P.goldLight} strokeWidth={0.8} opacity={0.35} />
        <line x1={size * 0.93} y1={size * 0.25} x2={half} y2={size * 0.5} stroke={P.goldLight} strokeWidth={0.8} opacity={0.35} />
      </svg>
    </div>
  );
};

/* ---------------- 3. 金属碑 / 柱体组 ---------------- */
export const Monoliths: React.FC<{
  f: number;
  count?: number;
  start?: number;
  height?: number;
}> = ({ f, count = 5, start = 0, height = 420 }) => {
  return (
    <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "50% 60%" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 260,
          height,
          transformStyle: "preserve-3d",
          transform: `rotateX(6deg)`,
        }}
      >
        {Array.from({ length: count }).map((_, i) => {
          const p = Math.max(0, Math.min(1, (f - start - i * 7) / 30));
          const e = EASE.moveAndSettle(p);
          const h = height * (0.45 + rand(i + 3) * 0.55) * e;
          const w = 54 + rand(i + 11) * 26;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${8 + i * (84 / count)}%`,
                bottom: 0,
                width: w,
                height: h,
                background: `linear-gradient(100deg, #1A1B26 0%, #2A2B38 42%, ${P.goldDeep}88 58%, #14151E 100%)`,
                borderTop: `1px solid rgba(240,214,164,${0.35 + 0.4 * e})`,
                boxShadow: `0 0 34px rgba(216,174,110,${0.1 * e}), inset 0 0 24px rgba(0,0,0,0.6)`,
                opacity: 0.35 + 0.65 * e,
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 4. 透视网格地面 + 雾 ---------------- */
export const DepthFloor: React.FC<{
  f: number;
  color?: string;
  horizon?: number;
  opacity?: number;
  speed?: number;
}> = ({ f, color = P.indigo, horizon = 560, opacity = 0.5, speed = 1.2 }) => {
  const shift = (f * speed) % 80;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <div
        style={{
          position: "absolute",
          left: "-40%",
          right: "-40%",
          top: horizon,
          bottom: "-10%",
          transform: "perspective(700px) rotateX(72deg)",
          transformOrigin: "50% 0%",
          backgroundImage: `linear-gradient(${color}55 1px, transparent 1px), linear-gradient(90deg, ${color}44 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
          backgroundPosition: `0px ${shift}px`,
          maskImage: "linear-gradient(180deg, transparent 0%, #000 26%, #000 70%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, transparent 0%, #000 26%, #000 70%, transparent 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: horizon - 90,
          height: 220,
          background: `linear-gradient(180deg, transparent, ${P.void} 62%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- 5. 人物剪影（半身）+ 轮廓光 ---------------- */
const BODY_PATH =
  "M100 14 C120 14 135 29 135 49 C135 63 128 75 116 80 C132 86 148 96 158 110 L178 138 C186 156 190 180 191 210 L194 300 L6 300 L9 210 C10 180 14 156 22 138 L42 110 C52 96 68 86 84 80 C72 75 65 63 65 49 C65 29 80 14 100 14 Z";

export const Silhouette: React.FC<{
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  rim?: string;
  rimStrength?: number;
  breathe?: number;
  lean?: number;
  bodyFill?: string;
}> = ({
  x,
  y,
  scale = 1,
  opacity = 1,
  rim = P.goldLight,
  rimStrength = 1,
  breathe = 0,
  lean = 0,
  bodyFill = "#05060B",
}) => {
  const uid = `${Math.round(x)}-${Math.round(y)}`;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 100 * scale,
        top: y - 150 * scale,
        width: 200 * scale,
        height: 300 * scale,
        opacity,
        transform: `rotate(${lean}deg) scale(${1 + breathe * 0.012})`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 200 300" style={{ overflow: "visible" }}>
        <defs>
          <filter id={`rim-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
          <linearGradient id={`bodyG-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#12131C" />
            <stop offset="52%" stopColor="#08090F" />
            <stop offset="100%" stopColor={bodyFill} />
          </linearGradient>
          <linearGradient id={`sideG-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={rim} stopOpacity="0" />
            <stop offset="72%" stopColor={rim} stopOpacity="0.04" />
            <stop offset="100%" stopColor={rim} stopOpacity="0.26" />
          </linearGradient>
        </defs>
        {/* 轮廓光：同路径描边 + 模糊，铺在身体下层 */}
        <path
          d={BODY_PATH}
          fill="none"
          stroke={rim}
          strokeWidth={7}
          opacity={0.5 * rimStrength}
          filter={`url(#rim-${uid})`}
        />
        <path d={BODY_PATH} fill="none" stroke={rim} strokeWidth={1.8} opacity={0.85 * rimStrength} />
        {/* 实体剪影 */}
        <path d={BODY_PATH} fill={`url(#bodyG-${uid})`} />
        <path d={BODY_PATH} fill={`url(#sideG-${uid})`} opacity={0.55 * rimStrength} />
        {/* 落地阴影 */}
        <ellipse cx={100} cy={296} rx={96} ry={12} fill="#000" opacity={0.55} />
      </svg>
    </div>
  );
};

/* ---------------- 6. 群像 ---------------- */
export const Crowd: React.FC<{
  f: number;
  start?: number;
  baseY?: number;
  count?: number;
  spread?: number;
  opacity?: number;
}> = ({ f, start = 0, baseY = 820, count = 6, spread = 1180, opacity = 0.9 }) => {
  const total = count + 4;
  return (
    <AbsoluteFill style={{ opacity }}>
      {Array.from({ length: total }).map((_, i) => {
        const r = rand(i + 21);
        const back = i < 4;
        const d = start + (back ? i * 3 : 10 + (i - 4) * 4);
        const a = Math.max(0, Math.min(1, (f - d) / 22));
        const idx = back ? i : i - 4;
        const n = back ? 4 : count;
        const x = 960 - spread / 2 + (spread / Math.max(1, n - 1)) * idx + (r - 0.5) * 130;
        const scale = back ? 0.52 + r * 0.18 : 0.82 + r * 0.42;
        const y = baseY + (back ? 58 : 0) + (i % 2 === 0 ? 6 : 24);
        return (
          <Silhouette
            key={i}
            x={x}
            y={y}
            scale={scale}
            opacity={a * (back ? 0.32 + r * 0.2 : 0.6 + r * 0.35)}
            rim={i % 3 === 0 ? P.goldLight : P.gold}
            rimStrength={(back ? 0.5 : 0.8) + r * 0.45}
            breathe={Math.sin((f + i * 17) / 26) * 0.6}
            lean={Math.sin((f + i * 31) / 40) * 1.1}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------- 7. 数据中心走廊 ---------------- */
export const ServerAisle: React.FC<{
  f: number;
  start?: number;
  color?: string;
}> = ({ f, start = 0, color = P.gold }) => {
  const p = Math.max(0, Math.min(1, (f - start) / 60));
  const push = EASE.moveAndSettle(p);
  const rows = 9;
  return (
    <AbsoluteFill style={{ perspective: "900px", perspectiveOrigin: "50% 48%" }}>
      {/* 远处光门 */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "48%",
          width: 160 + 30 * push,
          height: 230 + 40 * push,
          transform: "translate(-50%,-50%)",
          background: `radial-gradient(ellipse, rgba(240,214,164,${0.16 + 0.16 * push}) 0%, rgba(216,174,110,0.05) 45%, transparent 72%)`,
          filter: "blur(5px)",
        }}
      />
      {/* 左右机柜 */}
      {[-1, 1].map((side) =>
        Array.from({ length: rows }).map((_, i) => {
          const depth = i / rows;
          const z = 1 - depth;
          const w = 300 * (0.35 + z * 0.9);
          const h = 520 * (0.35 + z * 0.85);
          const x = 960 + side * (180 + z * 700);
          const y = 540 + (1 - z) * 60;
          const appear = Math.max(0, Math.min(1, (f - start - i * 2) / 18));
          return (
            <div
              key={`${side}-${i}`}
              style={{
                position: "absolute",
                left: x - w / 2,
                top: y - h / 2,
                width: w,
                height: h,
                transform: `translateZ(${-depth * 520}px) rotateY(${side * -18}deg)`,
                opacity: appear * (0.55 + z * 0.45),
                background: `linear-gradient(${side < 0 ? 90 : 270}deg, #0B0C14 0%, #171926 42%, #090A11 100%)`,
                border: `1px solid rgba(216,174,110,${0.08 + 0.18 * z})`,
                boxShadow: `inset 0 0 ${20 + 30 * z}px rgba(0,0,0,0.8)`,
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 3,
                padding: `${5 * z}px ${5 * z}px`,
                borderTop: `1px solid rgba(240,214,164,${0.15 + 0.25 * z})`,
              }}
            >
              {[0, 1, 2].map((col) => (
                <div key={col} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-around" }}>
                  {Array.from({ length: 7 }).map((__, j) => {
                    const on = rand(i * 31 + j * 7 + col * 13 + side * 5) > 0.46;
                    return (
                      <div
                        key={j}
                        style={{
                          height: Math.max(1.5, 4 * z),
                          width: on ? "100%" : "62%",
                          background: on ? color : "rgba(120,120,140,0.10)",
                          opacity: on ? 0.4 + 0.55 * z : 0.5,
                          boxShadow: on ? `0 0 ${5 * z}px ${color}` : "none",
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          );
        }),
      )}
      {/* 地面反光 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 620,
          height: 300,
          background: `linear-gradient(180deg, rgba(216,174,110,${0.05 + 0.06 * push}) 0%, transparent 70%)`,
          transform: "perspective(600px) rotateX(60deg)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- 8. 城市天际线 ---------------- */
export const Skyline: React.FC<{
  f: number;
  start?: number;
  y?: number;
  opacity?: number;
}> = ({ f, start = 0, y = 760, opacity = 1 }) => {
  const buildings = Array.from({ length: 22 }).map((_, i) => {
    const w = 46 + rand(i + 2) * 60;
    const h = 90 + rand(i + 9) * 260;
    const x = i * 92 - 40;
    return { w, h, x, i };
  });
  return (
    <AbsoluteFill style={{ opacity }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="skyFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#161826" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#060710" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        {buildings.map((b) => {
          const a = Math.max(0, Math.min(1, (f - start - b.i * 1.5) / 20));
          const top = y - b.h * a;
          return (
            <g key={b.i} opacity={a}>
              <rect x={b.x} y={top} width={b.w} height={b.h * a} fill="#0A0B13" />
              <rect x={b.x} y={top} width={b.w} height={b.h * a} fill="url(#skyFade)" />
              <rect x={b.x} y={top} width={b.w} height={1.6} fill={P.goldLight} opacity={0.55} />
              <rect x={b.x} y={top} width={1} height={b.h * a} fill={P.gold} opacity={0.22} />
              <rect x={b.x + b.w - 1} y={top} width={1} height={b.h * a} fill={P.gold} opacity={0.12} />
              {Array.from({ length: Math.floor(b.h / 22) }).map((__, j) =>
                Array.from({ length: 3 }).map((___, k) => (
                  <rect
                    key={`${j}-${k}`}
                    x={b.x + 9 + k * (b.w - 18) / 3}
                    y={top + 12 + j * 22}
                    width={4}
                    height={6}
                    fill={rand(b.i * 17 + j * 3 + k) > 0.42 ? P.gold : "#161722"}
                    opacity={0.3 + rand(b.i + j + k) * 0.55}
                  />
                )),
              )}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- 9. 数据流（曲线 + 沿线光点） ---------------- */
export const DataStream: React.FC<{
  f: number;
  start?: number;
  paths?: string[];
  color?: string;
  speed?: number;
  width?: number;
}> = ({ f, start = 0, paths, color = P.gold, speed = 1, width = 1.4 }) => {
  const list = paths ?? [
    "M-40 700 C 380 620, 520 300, 900 330 S 1420 620, 1960 420",
    "M-40 620 C 300 700, 620 480, 980 520 S 1500 360, 1960 560",
    "M-40 760 C 420 720, 700 600, 1080 640 S 1560 760, 1960 680",
  ];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        {list.map((d, i) => {
          const rev = Math.max(0, Math.min(1, (f - start - i * 6) / 40));
          return (
            <g key={i}>
              <path d={d} fill="none" stroke={color} strokeWidth={width * 3} opacity={0.08 * rev} />
              <path
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={width}
                opacity={0.5 * rev}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - rev}
              />
            </g>
          );
        })}
      </svg>
      {/* 沿线光点：用 offset-path 定位，逐帧确定性 */}
      {list.map((d, i) =>
        [0, 0.42, 0.76].map((off, k) => {
          const t = ((f * 0.012 * speed + off + i * 0.19) % 1) * 100;
          const rev = Math.max(0, Math.min(1, (f - start - i * 6) / 40));
          return (
            <div
              key={`${i}-${k}`}
              style={
                {
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: 6,
                  height: 6,
                  marginLeft: -3,
                  marginTop: -3,
                  borderRadius: "50%",
                  background: P.goldLight,
                  boxShadow: `0 0 10px ${P.goldLight}, 0 0 22px ${color}88`,
                  opacity: rev * 0.9,
                  offsetPath: `path("${d}")`,
                  offsetDistance: `${t}%`,
                  offsetRotate: "auto",
                } as React.CSSProperties
              }
            />
          );
        }),
      )}
    </AbsoluteFill>
  );
};

/* ---------------- 10. 金色光线扫过 ---------------- */
export const BeamSweep: React.FC<{
  f: number;
  start?: number;
  dur?: number;
  angle?: number;
  color?: string;
}> = ({ f, start = 0, dur = 20, angle = 104, color = P.goldLight }) => {
  const p = (f - start) / dur;
  if (p < 0 || p > 1) return null;
  const x = -30 + p * 130;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(${angle}deg, transparent ${x - 16}%, ${color}  ${x}%, transparent ${x + 16}%)`,
          opacity: 0.22 * (1 - Math.abs(p - 0.5) * 1.2),
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- 11. 空间点阵（视差） ---------------- */
export const DotField: React.FC<{
  f: number;
  count?: number;
  color?: string;
  depth?: number;
  speed?: number;
}> = ({ f, count = 90, color = P.indigo, depth = 1, speed = 0.35 }) => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const z = rand(i + 5) * depth + 0.2;
        const x0 = rand(i + 1) * 1920;
        const y0 = rand(i + 61) * 1080;
        const drift = ((f * speed * z) % 220) - 110;
        const s = 1 + z * 2.4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: ((x0 + drift + 1920) % 1920),
              top: y0,
              width: s,
              height: s,
              borderRadius: "50%",
              background: color,
              opacity: 0.1 + z * 0.28,
              filter: z > 1 ? "blur(0.6px)" : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------- 12. 质感层：bloom / grade / grain / vignette ---------------- */
export const FinishFX: React.FC<{
  bloom?: number;
  grade?: [number, number, number, number];
  grain?: boolean;
  vignette?: number;
}> = ({ bloom = 0.28, grade = [255, 196, 130, 0.06], grain = true, vignette = 0.55 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* bloom：用大面积软光模拟亮部晕开 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 46%, rgba(255,236,200,${bloom * 0.16}) 0%, transparent 62%)`,
          mixBlendMode: "screen",
        }}
      />
      {/* 调色：整片统一暖金 */}
      <AbsoluteFill
        style={{
          background: `rgba(${grade[0]},${grade[1]},${grade[2]},${grade[3]})`,
          mixBlendMode: "soft-light",
        }}
      />
      {/* 暗角 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, transparent 38%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />
      {/* 颗粒：每帧微移，保持"活" */}
      {grain ? (
        <AbsoluteFill style={{ opacity: 0.055, mixBlendMode: "overlay" }}>
          <svg width="100%" height="100%">
            <filter id={`pgrain-${frame % 7}`}>
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.9"
                numOctaves="3"
                stitchTiles="stitch"
                seed={(frame % 7) + 1}
              />
            </filter>
            <rect width="100%" height="100%" filter={`url(#pgrain-${frame % 7})`} />
          </svg>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------- 13. 呼吸光斑（场景光源） ---------------- */
export const LightPool: React.FC<{
  x: number;
  y: number;
  r?: number;
  color?: string;
  intensity?: number;
  breathe?: number;
}> = ({ x, y, r = 420, color = P.gold, intensity = 0.18, breathe = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      background: `radial-gradient(circle, ${color} 0%, transparent 66%)`,
      opacity: intensity * (0.85 + 0.15 * Math.sin(breathe / 26)),
      filter: "blur(10px)",
      mixBlendMode: "screen",
      pointerEvents: "none",
    }}
  />
);

/* ---------------- 14. 立体刻度尺（空间中的标尺） ---------------- */
export const Ruler3D: React.FC<{
  f: number;
  x?: number;
  y?: number;
  width?: number;
  ticks?: number;
  progress?: number;
  color?: string;
  tilt?: number;
}> = ({ f, x = 240, y = 700, width = 1400, ticks = 40, progress = 1, color = P.gold, tilt = 40 }) => {
  const p = Math.max(0, Math.min(1, progress));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height: 90,
        transform: `perspective(900px) rotateX(${tilt}deg)`,
        transformOrigin: "50% 100%",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 28, width: `${p * 100}%`, height: 2, background: `linear-gradient(90deg, ${color}AA, ${color})`, boxShadow: `0 0 12px ${color}66` }} />
      {Array.from({ length: ticks }).map((_, i) => {
        const t = i / (ticks - 1);
        const on = t <= p;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${t * 100}%`,
              top: i % 5 === 0 ? 18 : 22,
              width: 1,
              height: i % 5 === 0 ? 22 : 13,
              background: on ? color : "rgba(140,140,160,0.2)",
              opacity: on ? 0.9 : 0.5,
            }}
          />
        );
      })}
    </div>
  );
};