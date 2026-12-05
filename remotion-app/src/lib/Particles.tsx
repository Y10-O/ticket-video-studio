import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** 确定性粒子喷发：在 start 帧从 origin 散射，受重力。 */
export const Burst: React.FC<{
  origin: [number, number];
  start: number;
  count?: number;
  color?: string;
  spread?: number;
  speed?: number;
  life?: number;
  gravity?: number;
  up?: boolean;
}> = ({
  origin,
  start,
  count = 26,
  color = "#e8c07a",
  spread = Math.PI * 1.5,
  speed = 240,
  life = 0.95,
  gravity = 340,
  up = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame - start) / fps;
  if (t < 0 || t > life) return null;
  const base = up ? -Math.PI / 2 : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const a = base + (rand(i) - 0.5) * spread;
        const v = speed * (0.35 + rand(i + 7) * 0.9);
        const x = origin[0] + Math.cos(a) * v * t;
        const y = origin[1] + Math.sin(a) * v * t + 0.5 * gravity * t * t;
        const p = t / life;
        const r = 2.6 * (1 - p) + 0.7;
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
              opacity: (1 - p) ** 1.5,
              boxShadow: `0 0 ${r * 5}px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** 上升的细火星，用于持续氛围。 */
export const Embers: React.FC<{
  start?: number;
  count?: number;
  color?: string;
  height?: number;
  width?: number;
}> = ({ start = 0, count = 30, color = "#d8ae6e", height = 1080, width = 1920 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame - start) / fps;
  if (t < 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const life = 2.4 + rand(i + 3) * 2.2;
        const age = (t + rand(i) * life) % life;
        const x = rand(i + 11) * width;
        const y = height - (age / life) * height * 0.9;
        const p = age / life;
        const r = 1.4 * (1 - p) + 0.5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: color,
              opacity: Math.sin(p * Math.PI) * 0.55,
              boxShadow: `0 0 8px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** 节拍脉冲光环 */
export const Pulse: React.FC<{
  at: number;
  cx?: number;
  cy?: number;
  color?: string;
  maxR?: number;
}> = ({ at, cx = 960, cy = 540, color = "rgba(216,174,110,0.55)", maxR = 260 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame - at) / fps;
  if (t < 0 || t > 0.7) return null;
  const p = t / 0.7;
  const r = 20 + maxR * p;
  return (
    <div
      style={{
        position: "absolute",
        left: cx - r,
        top: cy - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        border: `2px solid ${color}`,
        opacity: (1 - p) ** 1.6,
      }}
    />
  );
};