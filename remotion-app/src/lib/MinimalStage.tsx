import React from "react";
import { AbsoluteFill } from "remotion";

/* ============================================================
   MinimalStage · 极简文学舞台
   《悲惨世界》《了不起的盖茨比》式的：大留白 + 小剪影 + 单一色彩锚点
   全部纯 SVG / CSS
   ============================================================ */

const R = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + 311.7 + s * 61.3) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- 雾天 / 荒原 ---------------- */
export const FogSky: React.FC<{ f: number; warm?: boolean }> = ({ f, warm = false }) => {
  const drift = Math.sin(f / 180) * 30;
  return (
    <AbsoluteFill style={{ background: "#111" }}>
      {/* 天光 */}
      <AbsoluteFill
        style={{
          background: warm
            ? `linear-gradient(180deg, #6E6658 0%, #A79C88 34%, #C9BDA6 52%, #8C8374 68%, #3B3731 84%, #1A1815 100%)`
            : `linear-gradient(180deg, #59605F 0%, #9AA3A1 32%, #C3C9C6 50%, #8A918E 66%, #3A3E3D 84%, #191B1A 100%)`,
        }}
      />
      {/* 雾团 */}
      {[0, 1, 2].map((i) => (
        <AbsoluteFill
          key={i}
          style={{
            background: `radial-gradient(ellipse ${700 + i * 260}px ${180 + i * 60}px at ${520 + i * 420 + drift * (i + 1)} ${420 + i * 90}px, rgba(235,238,236,${0.10 - i * 0.025}) 0%, transparent 70%)`,
            filter: "blur(30px)",
          }}
        />
      ))}
      {/* 地平线与荒原 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 690,
          width: "100%",
          height: 390,
          background: "linear-gradient(180deg, #232522 0%, #121311 46%, #070807 100%)",
        }}
      />
      {/* 荒草笔触 */}
      <svg width={1920} height={390} style={{ position: "absolute", left: 0, top: 690 }}>
        {Array.from({ length: 150 }).map((_, i) => {
          const x = R(i, 1) * 1920;
          const h = 10 + R(i, 2) * 46;
          const lean = (R(i, 3) - 0.5) * 16;
          const y = 720 + R(i, 4) * 120;
          return (
            <path
              key={i}
              d={`M${x} ${y} Q${x + lean * 0.4} ${y - h * 0.6} ${x + lean} ${y - h}`}
              stroke="#060706"
              strokeWidth={1.6 + R(i, 5) * 1.4}
              fill="none"
              opacity={0.5 + R(i, 6) * 0.4}
            />
          );
        })}
      </svg>
      {/* 顶部暗角 */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, transparent 30%, rgba(5,6,6,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ---------------- 铁栏（监狱） ---------------- */
export const PrisonBars: React.FC<{ f: number; x?: number; width?: number; count?: number; top?: number; height?: number }> = ({
  f,
  x = 0,
  width = 460,
  count = 7,
  top = -20,
  height = 1120,
}) => (
  <div style={{ position: "absolute", left: x, top, width, height, pointerEvents: "none" }}>
    {Array.from({ length: count }).map((_, i) => {
      const bx = (i / (count - 1)) * width + Math.sin(f / 90 + i) * 1.5;
      const w = 7 + R(i, 7) * 5;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: bx - w / 2,
            top: 0,
            width: w,
            height: "100%",
            background: "linear-gradient(90deg, #050505 0%, #0C0D0C 40%, #030303 100%)",
            boxShadow: "2px 0 10px rgba(0,0,0,0.65)",
          }}
        />
      );
    })}
    {/* 横栏 */}
    <div style={{ position: "absolute", left: 0, top: height * 0.18, width: "100%", height: 9, background: "#060606" }} />
    <div style={{ position: "absolute", left: 0, top: height * 0.72, width: "100%", height: 9, background: "#060606" }} />
  </div>
);

/* ---------------- 面包：唯一暖色锚点 ---------------- */
export const BreadGlow: React.FC<{ f: number; x: number; y: number; s?: number; color?: string }> = ({
  f,
  x,
  y,
  s = 1,
  color = "#E9A24C",
}) => {
  const pulse = 0.88 + 0.12 * Math.sin(f / 26);
  return (
    <div style={{ position: "absolute", left: x - 70 * s, top: y - 60 * s, width: 140 * s, height: 120 * s }}>
      {/* 光晕 */}
      <div
        style={{
          position: "absolute",
          left: -110 * s,
          top: -110 * s,
          width: 360 * s,
          height: 340 * s,
          background: `radial-gradient(circle, ${color}55 0%, ${color}22 38%, transparent 70%)`,
          filter: "blur(18px)",
          opacity: pulse,
          mixBlendMode: "screen",
        }}
      />
      <svg width="100%" height="100%" viewBox="0 0 140 120" style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id="bread-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F6C47B" />
            <stop offset="55%" stopColor="#D98B3A" />
            <stop offset="100%" stopColor="#8E4E16" />
          </linearGradient>
        </defs>
        <ellipse cx={70} cy={66} rx={52} ry={40} fill="#2A1607" opacity={0.55} filter="blur(6px)" />
        <path d="M24 62 C24 40 46 26 70 26 C94 26 116 40 116 62 C116 82 94 94 70 94 C46 94 24 82 24 62 Z" fill="url(#bread-g)" />
        <path d="M38 56 C44 44 56 38 68 37 M52 50 C58 42 66 38 76 37 M70 48 C76 42 84 39 92 39" stroke="#FFE2B0" strokeWidth={2.2} fill="none" opacity={0.55} strokeLinecap="round" />
        <path d="M30 70 C44 82 96 82 110 70" stroke="#7A3F0F" strokeWidth={2} fill="none" opacity={0.5} />
      </svg>
    </div>
  );
};

/* ---------------- 夜湖（盖茨比） ---------------- */
export const NightLake: React.FC<{ f: number; horizon?: number }> = ({ f, horizon = 560 }) => {
  const shimmer = Math.sin(f / 40) * 6;
  return (
    <AbsoluteFill style={{ background: "#04070C" }}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, #050A12 0%, #08121E 34%, #0A1826 50%, ${horizon > 0 ? "#05090F" : "#05090F"} 52%, #020406 100%)`,
        }}
      />
      {/* 夜空微光 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: horizon,
          background: "radial-gradient(ellipse 900px 380px at 62% 44%, rgba(40,80,110,0.28) 0%, transparent 70%)",
        }}
      />
      {/* 水面 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: horizon,
          width: "100%",
          height: 1080 - horizon,
          background: "linear-gradient(180deg, #071019 0%, #04090E 46%, #010203 100%)",
        }}
      />
      {/* 水波横纹 */}
      <svg width={1920} height={1080 - horizon} style={{ position: "absolute", left: 0, top: horizon }}>
        {Array.from({ length: 120 }).map((_, i) => {
          const y = R(i, 31) * (1080 - horizon);
          const w = 40 + R(i, 32) * 220;
          const x = R(i, 33) * 1920 + Math.sin((f + i * 9) / 50) * 10;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={w}
              height={1.2}
              fill="#7FA6BA"
              opacity={0.03 + R(i, 34) * 0.07}
            />
          );
        })}
        {/* 中央倒影带 */}
        <rect x={880 + shimmer} y={0} width={160} height={1080 - horizon} fill="#153040" opacity={0.10} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- 豪宅剪影（带窗光） ---------------- */
export const HouseSilhouette: React.FC<{ x: number; y: number; s?: number; windows?: number; light?: string }> = ({
  x,
  y,
  s = 1,
  windows = 11,
  light = "#F5C778",
}) => (
  <div style={{ position: "absolute", left: x - 360 * s, top: y - 300 * s, width: 720 * s, height: 340 * s }}>
    <svg width="100%" height="100%" viewBox="0 0 720 340" style={{ overflow: "visible" }}>
      {/* 主体 */}
      <path d="M40 340 L40 150 L110 150 L110 100 L250 100 L250 60 L470 60 L470 100 L610 100 L610 150 L680 150 L680 340 Z" fill="#030405" />
      {/* 塔楼 */}
      <path d="M470 100 L470 20 L530 0 L590 20 L590 100 Z" fill="#020304" />
      {/* 窗 */}
      {Array.from({ length: windows }).map((_, i) => {
        const wx = 70 + i * 52;
        if (wx > 660) return null;
        const lit = R(i, 41) > 0.28;
        return (
          <rect
            key={i}
            x={wx}
            y={200}
            width={18}
            height={46}
            fill={lit ? light : "#0B0E12"}
            opacity={lit ? 0.82 : 0.7}
          />
        );
      })}
      {/* 门廊光 */}
      <ellipse cx={360} cy={300} rx={90} ry={26} fill={light} opacity={0.35} filter="blur(10px)" />
      <rect x={330} y={220} width={60} height={110} fill={light} opacity={0.55} />
      {/* 屋顶轮廓微光 */}
      <path d="M250 60 L470 60" stroke="#2E3A44" strokeWidth={1.4} opacity={0.6} />
    </svg>
  </div>
);

/* ---------------- 绿灯（唯一色彩锚点） ---------------- */
export const GreenLight: React.FC<{ f: number; x: number; y: number; waterY: number; s?: number }> = ({
  f,
  x,
  y,
  waterY,
  s = 1,
}) => {
  const pulse = 0.85 + 0.15 * Math.sin(f / 34);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - 70 * s,
          top: y - 70 * s,
          width: 140 * s,
          height: 140 * s,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(120,255,190,0.95) 0%, rgba(40,200,140,0.5) 22%, rgba(20,120,90,0.15) 46%, transparent 72%)",
          filter: "blur(3px)",
          opacity: pulse,
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x - 4,
          top: y - 4,
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: "#E9FFF4",
          boxShadow: "0 0 18px 6px rgba(110,255,190,0.85)",
        }}
      />
      {/* 水面倒影 */}
      <div
        style={{
          position: "absolute",
          left: x - 22,
          top: waterY,
          width: 44,
          height: 260,
          background: "linear-gradient(180deg, rgba(90,230,170,0.5) 0%, rgba(40,160,120,0.16) 45%, transparent 100%)",
          filter: "blur(7px)",
        }}
      />
      {Array.from({ length: 26 }).map((_, i) => {
        const wy = waterY + 8 + i * 9;
        const w = 10 + R(i, 51) * 30;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - w / 2 + Math.sin((f + i * 17) / 30) * 5,
              top: wy,
              width: w,
              height: 1.6,
              background: "#5BE8B4",
              opacity: 0.5 - i * 0.016,
            }}
          />
        );
      })}
    </>
  );
};

/* ---------------- 码头 + 小人物 ---------------- */
export const Pier: React.FC<{ x: number; y: number; w?: number; s?: number }> = ({ x, y, w = 300, s = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: 10 * s }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 6 * s, background: "#0A0D0F" }} />
    {/* 桩 */}
    {[0.12, 0.4, 0.72, 0.94].map((p, i) => (
      <div key={i} style={{ position: "absolute", left: p * w, top: 4 * s, width: 6 * s, height: 26 * s, background: "#07090A" }} />
    ))}
  </div>
);

/* ---------------- 颗粒与暗角（复用统一质感） ---------------- */
export const StageFinish: React.FC<{ f: number; vignette?: number; grain?: number; tint?: string }> = ({
  f,
  vignette = 0.5,
  grain = 0.06,
  tint = "rgba(120,130,125,0.05)",
}) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 34%, rgba(0,0,0,${vignette}) 100%)` }} />
    <AbsoluteFill style={{ background: tint, mixBlendMode: "soft-light" }} />
    <AbsoluteFill style={{ opacity: grain, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id={`stage-grain-${f % 5}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" seed={(f % 5) + 1} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#stage-grain-${f % 5})`} />
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);