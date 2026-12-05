import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { beatImpact } from "../theme";

/* ============================================================
   Motion FX for the briefing look.
   Variants: ring / spark / shard / dust / comet
   All deterministic, frame-driven, screen-blended.
   ============================================================ */

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type Variant = "ring" | "spark" | "shard" | "dust" | "comet";

export const BurstFX: React.FC<{
  origin: [number, number];
  start: number;
  variant?: Variant;
  count?: number;
  color?: string;
  speed?: number;
  life?: number;
  gravity?: number;
  spread?: number;
  size?: number;
  rings?: number;
  angle?: number;
}> = ({
  origin,
  start,
  variant = "spark",
  count = 42,
  color = "#6fe3ff",
  speed = 520,
  life = 1.0,
  gravity = 280,
  spread = Math.PI * 2,
  size = 1,
  rings = 3,
  angle = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame - start) / fps;
  if (t < 0 || t > life) return null;
  const p = t / life;
  const [ox, oy] = origin;

  if (variant === "ring") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
        {Array.from({ length: rings }).map((_, i) => {
          const r = 8 + speed * t * (1 + i * 0.42);
          const a = Math.pow(1 - p, 1.7) * (1 - i * 0.18);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: ox - r,
                top: oy - r,
                width: r * 2,
                height: r * 2,
                borderRadius: "50%",
                border: `${Math.max(1, 3.4 - i * 0.7) * size}px solid ${color}`,
                opacity: Math.max(0, a),
                boxShadow: `0 0 ${20 + i * 10}px ${color}`,
              }}
            />
          );
        })}
        <div
          style={{
            position: "absolute",
            left: ox - 34,
            top: oy - 34,
            width: 68,
            height: 68,
            borderRadius: "50%",
            background: color,
            filter: "blur(18px)",
            opacity: Math.pow(1 - p, 2) * 0.9,
          }}
        />
      </AbsoluteFill>
    );
  }

  if (variant === "comet") {
    const dist = speed * t;
    const x = ox + Math.cos(angle) * dist;
    const y = oy + Math.sin(angle) * dist;
    const len = Math.min(300, 40 + speed * t * 0.3);
    return (
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: len,
            height: 4 * size,
            transform: `translate(-100%, -50%) rotate(${angle}rad)`,
            background: `linear-gradient(90deg, transparent, ${color})`,
            opacity: Math.pow(1 - p, 0.7),
            filter: `blur(${1.2 * size}px)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: x - 7,
            top: y - 7,
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: "#f2feff",
            boxShadow: `0 0 26px ${color}, 0 0 8px #fff`,
          }}
        />
      </AbsoluteFill>
    );
  }

  if (variant === "dust") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
        {Array.from({ length: count }).map((_, i) => {
          const life2 = life * (0.7 + rand(i + 4) * 0.5);
          const tt = t % life2;
          const pp = tt / life2;
          const a = rand(i) * Math.PI * 2;
          const v = speed * (0.08 + rand(i + 8) * 0.22);
          const x = ox + Math.cos(a) * v * tt + Math.sin(tt * 2 + i) * 8;
          const y = oy + Math.sin(a) * v * tt - tt * 18 + Math.cos(tt * 1.6 + i) * 6;
          const r = (1.2 + rand(i + 12) * 2.6) * size;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x - r,
                top: y - r,
                width: r * 2,
                height: r * 2,
                borderRadius: "50%",
                background: color,
                opacity: Math.sin(pp * Math.PI) * 0.55,
                boxShadow: `0 0 ${r * 5}px ${color}`,
                filter: "blur(0.4px)",
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  if (variant === "shard") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
        {Array.from({ length: count }).map((_, i) => {
          const a = ang(i, spread);
          const v = speed * (0.35 + rand(i + 7) * 1.0);
          const x = ox + Math.cos(a) * v * t;
          const y = oy + Math.sin(a) * v * t + 0.5 * gravity * t * t;
          const w = (3 + rand(i + 13) * 6) * size;
          const h = (10 + rand(i + 19) * 16) * size;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x - w / 2,
                top: y - h / 2,
                width: w,
                height: h,
                borderRadius: 1,
                background: color,
                opacity: Math.pow(1 - p, 1.4),
                transform: `rotate(${rand(i + 3) * 360 + t * 420}deg)`,
                boxShadow: `0 0 ${8 * size}px ${color}`,
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  // spark
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {Array.from({ length: count }).map((_, i) => {
        const a = ang(i, spread);
        const v = speed * (0.3 + rand(i + 7) * 1.1);
        const x = ox + Math.cos(a) * v * t;
        const y = oy + Math.sin(a) * v * t + 0.5 * gravity * t * t;
        const len = Math.min(46, 6 + v * t * 0.09);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: len,
                height: 2.2 * size,
                transform: `translate(-50%, -50%) rotate(${a}rad)`,
                background: `linear-gradient(90deg, transparent, ${color})`,
                opacity: Math.pow(1 - p, 1.5),
                filter: `blur(${0.4 * size}px)`,
                boxShadow: `0 0 ${6 * size}px ${color}`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: x - 2 * size,
                top: y - 2 * size,
                width: 4 * size,
                height: 4 * size,
                borderRadius: "50%",
                background: "#f4feff",
                opacity: Math.pow(1 - p, 1.8),
              }}
            />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const ang = (i: number, spread: number) => {
  if (spread >= Math.PI * 2 - 0.01) return rand(i) * Math.PI * 2;
  return -Math.PI / 2 - spread / 2 + rand(i) * spread;
};

/** Full-frame edge glow on every downbeat. Expands the beat beyond the object. */
export const BeatRim: React.FC<{ color?: string }> = ({ color = "#6fe3ff" }) => {
  const frame = useCurrentFrame();
  const { flash } = beatImpact(frame);
  // 只在重拍（每 4 拍）亮边缘，避免 2.4Hz 的持续呼吸
  const v = flash > 0.05 ? Math.min(0.24, flash * 3.4) : 0;
  if (v <= 0.002) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        boxShadow: `inset 0 0 150px ${color}`,
        opacity: v,
        mixBlendMode: "screen",
      }}
    />
  );
};