import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/* ============================================================
   CosmicField · 星尘场
   纯 SVG/CSS：虚焦散景、尘埃、雨丝、发光巨字、符号环、关系连线
   参考语法：连续单一空间 + 巨型文字 + 抽象符号叙事
   ============================================================ */

const R = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + 311.7 + s * 91.3) * 43758.5453;
  return x - Math.floor(x);
};

export const CS = {
  void: "#0A0806",
  deep: "#141009",
  warm: "#E8B464",
  warmHi: "#FFE2A8",
  amber: "#C98A3F",
  dim: "#8A7256",
  cream: "#F5EFE3",
  cool: "#5E8E96",
  red: "#B8472F",
};

/* ---------------- 背景 ---------------- */
export const CosmicBg: React.FC<{ f: number; hue?: "warm" | "cool" }> = ({ f, hue = "warm" }) => {
  const drift = Math.sin(f / 220) * 18;
  return (
    <AbsoluteFill style={{ background: "#080604" }}>
      <AbsoluteFill
        style={{
          background:
            hue === "warm"
              ? `radial-gradient(ellipse 1100px 800px at ${980 + drift}px 480px, #2A1D0E 0%, #171008 42%, #0A0805 78%, #060403 100%)`
              : `radial-gradient(ellipse 1100px 800px at ${980 + drift}px 480px, #13262A 0%, #0C1719 42%, #070C0D 78%, #040606 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- 散景层 ---------------- */
export const Bokeh: React.FC<{
  f: number;
  count?: number;
  depth?: number; // 0 远 1 近
  seed?: number;
  color?: string;
  opacity?: number;
}> = ({ f, count = 40, depth = 0.5, seed = 0, color = CS.warm, opacity = 1 }) => {
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "screen", pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const k = i + seed * 100;
        const z = 0.25 + R(k, 1) * 0.9 + depth * 0.6;
        const size = (18 + R(k, 2) * 90) * z;
        const x = R(k, 3) * 1920 + Math.sin((f + i * 37) / (160 + i * 7)) * (8 + z * 16);
        const y = R(k, 4) * 1080 + Math.cos((f + i * 23) / (200 + i * 5)) * (6 + z * 12);
        const op = (0.05 + R(k, 5) * 0.18) * (0.55 + depth * 0.8);
        const blur = Math.max(0, (z - 0.5) * 14);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - size / 2,
              top: y - size / 2,
              width: size,
              height: size,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${color} 0%, ${color}66 46%, transparent 72%)`,
              opacity: op,
              filter: blur > 0.6 ? `blur(${blur}px)` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------- 细尘 ---------------- */
export const Motes: React.FC<{ f: number; count?: number; color?: string; opacity?: number }> = ({
  f,
  count = 160,
  color = "#FFDFA6",
  opacity = 1,
}) => (
  <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
    {Array.from({ length: count }).map((_, i) => {
      const x = R(i, 11) * 1920 + Math.sin((f + i * 13) / 110) * 9;
      const y = (R(i, 12) * 1080 + f * (0.1 + R(i, 13) * 0.2)) % 1080;
      const s = 0.8 + R(i, 14) * 2.2;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: s,
            height: s,
            borderRadius: "50%",
            background: color,
            opacity: 0.16 + R(i, 15) * 0.4,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/* ---------------- 雨丝 ---------------- */
export const RainStreaks: React.FC<{ f: number; count?: number; angle?: number; color?: string; opacity?: number }> = ({
  f,
  count = 110,
  angle = 12,
  color = "#C9D8DC",
  opacity = 0.28,
}) => (
  <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
    {Array.from({ length: count }).map((_, i) => {
      const x = (R(i, 21) * 2200 + f * 1.6) % 2200 - 140;
      const y = (R(i, 22) * 1300 + f * (17 + R(i, 23) * 12)) % 1300 - 110;
      const len = 26 + R(i, 24) * 90;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 1.2,
            height: len,
            background: `linear-gradient(180deg, transparent, ${color}, transparent)`,
            transform: `rotate(${angle}deg)`,
            opacity: 0.3 + R(i, 25) * 0.7,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/* ---------------- 发光巨字 ---------------- */
export const GlowText: React.FC<{
  text: string;
  size?: number;
  color?: string;
  glow?: string;
  opacity?: number;
  y?: number;
  weight?: number;
  letter?: number;
  family?: string;
}> = ({
  text,
  size = 150,
  color = "#F7E7C6",
  glow = "#E8A24C",
  opacity = 1,
  y = 470,
  weight = 700,
  letter = 6,
  family = 'NotoSerifSC, "STKaiti", KaiTi, serif',
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: y,
      width: "100%",
      textAlign: "center",
      fontFamily: family,
      fontWeight: weight,
      fontSize: size,
      letterSpacing: letter,
      color,
      opacity,
      textShadow: `0 0 16px ${glow}88, 0 0 48px ${glow}55, 0 0 110px ${glow}33`,
      lineHeight: 1.18,
      whiteSpace: "pre",
    }}
  >
    {text}
  </div>
);

/* ---------------- 符号环：人物/循环 ---------------- */
export const OrbitRing: React.FC<{
  f: number;
  x: number;
  y: number;
  r?: number;
  color?: string;
  progress?: number;
  spark?: number;
  core?: boolean;
}> = ({ f, x, y, r = 210, color = CS.warmHi, progress = 1, spark = 0, core = true }) => {
  const C = 2 * Math.PI * r;
  const pulse = 1 + 0.006 * Math.sin(f / 18);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <defs>
        <filter id={`orb-glow-${Math.round(x)}-${Math.round(y)}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      {core ? (
        <>
          <circle cx={x} cy={y} r={34} fill={color} opacity={0.16} filter={`url(#orb-glow-${Math.round(x)}-${Math.round(y)})`} />
          <circle cx={x} cy={y} r={17} fill={color} opacity={0.92} />
          <circle cx={x} cy={y} r={9} fill="#FFF8E8" />
        </>
      ) : null}
      <circle
        cx={x}
        cy={y}
        r={r * pulse}
        fill="none"
        stroke={color}
        strokeWidth={2.2}
        opacity={0.55}
        strokeDasharray={`${C * progress} ${C}`}
        strokeLinecap="round"
      />
      {/* 环上运行的亮点 */}
      {spark > 0
        ? Array.from({ length: spark }).map((_, i) => {
            const a = (f / 60 + i / spark) * Math.PI * 2;
            const sx = x + Math.cos(a) * r * pulse;
            const sy = y + Math.sin(a) * r * pulse;
            return <circle key={i} cx={sx} cy={sy} r={4.5} fill="#FFF4DE" opacity={0.9} />;
          })
        : null}
    </svg>
  );
};

/* ---------------- 关系连线 & 光点网络 ---------------- */
export const LightNetwork: React.FC<{
  f: number;
  nodes: { x: number; y: number; r?: number; label?: string }[];
  links: [number, number][];
  color?: string;
  progress?: number;
}> = ({ f, nodes, links, color = CS.warm, progress = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
    <defs>
      <filter id="net-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
    {links.map(([a, b], i) => {
      const p1 = nodes[a];
      const p2 = nodes[b];
      if (!p1 || !p2) return null;
      const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const shown = Math.max(0, Math.min(1, progress * 1.6 - i * 0.08));
      return (
        <line
          key={i}
          x1={p1.x}
          y1={p1.y}
          x2={p2.x}
          y2={p2.y}
          stroke={color}
          strokeWidth={1.3}
          opacity={0.32 * shown}
          strokeDasharray={len}
          strokeDashoffset={len * (1 - shown)}
        />
      );
    })}
    {nodes.map((n, i) => (
      <g key={i}>
        <circle cx={n.x} cy={n.y} r={(n.r ?? 8) * 2.4} fill={color} opacity={0.12} filter="url(#net-glow)" />
        <circle cx={n.x} cy={n.y} r={n.r ?? 8} fill={color} opacity={0.9} />
        <circle cx={n.x} cy={n.y} r={(n.r ?? 8) * 0.42} fill="#FFF7E6" />
      </g>
    ))}
  </svg>
);

/* ---------------- 字幕 ---------------- */
export const CosmicCaption: React.FC<{ text: string; y?: number; size?: number; color?: string; opacity?: number }> = ({
  text,
  y = 972,
  size = 42,
  color = CS.cream,
  opacity = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: y,
      width: "100%",
      textAlign: "center",
      fontFamily: 'NotoSerifSC, "Songti SC", SimSun, serif',
      fontSize: size,
      letterSpacing: 2,
      color,
      opacity,
      textShadow: "0 2px 12px rgba(0,0,0,0.9)",
    }}
  >
    {text}
  </div>
);