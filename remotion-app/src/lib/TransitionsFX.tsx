import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/* ============================================================
   TransitionsFX：高质感转场库（2026-12）
   纯 SVG / CSS，16 帧左右，帧驱动。
   设计原则：有材质、有方向、有光，不做硬色块。
   ============================================================ */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/** 确定性伪随机 */
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ============================================================
   1. LiquidWipe：液体波浪擦除
   适合：情感、记忆、水面、潮汐类题材；浅底深底都可用
   ============================================================ */

export const LiquidWipe: React.FC<{
  start?: number;
  dur?: number;
  color?: string;
  edge?: string;
  from?: "left" | "right";
  waves?: number;
}> = ({ start = 0, dur = 18, color = "rgba(8,14,20,0.92)", edge = "rgba(159,198,201,0.5)", from = "left", waves = 3 }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  const e = ease(p);
  const x = from === "left" ? e * 120 - 10 : 110 - e * 120;
  const phase = f * 0.12;
  const pts: string[] = [];
  for (let y = -20; y <= 1100; y += 20) {
    const wave = Math.sin(y / 90 + phase) * (14 + waves * 3) + Math.sin(y / 38 - phase * 0.7) * 5;
    pts.push(`${x * 19.2 + (from === "left" ? 0 : 1920) + wave},${y}`);
  }
  const edgePath = `M ${pts.join(" L ")}`;
  const fillPath = `${edgePath} L ${from === "left" ? -100 : 2020} 1100 L ${from === "left" ? -100 : 2020} -20 Z`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <path d={fillPath} fill={color} />
        <path d={edgePath} fill="none" stroke={edge} strokeWidth={2.4} opacity={0.7} style={{ filter: "blur(1px)" }} />
        <path d={edgePath} fill="none" stroke={edge} strokeWidth={8} opacity={0.12} style={{ filter: "blur(6px)" }} />
      </svg>
    </AbsoluteFill>
  );
};

/* ============================================================
   2. IrisOpen：圆形光圈揭示
   适合：焦点时刻、结论落地、人物特写
   ============================================================ */

export const IrisOpen: React.FC<{
  start?: number;
  dur?: number;
  x?: number;
  y?: number;
  color?: string;
  max?: number;
}> = ({ start = 0, dur = 20, x = 50, y = 50, color = "rgba(5,10,16,0.94)", max = 92 }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  const r = ease(p) * max;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: color,
          maskImage: `radial-gradient(circle at ${x}% ${y}%, transparent ${r - 2}%, black ${r}%)`,
          WebkitMaskImage: `radial-gradient(circle at ${x}% ${y}%, transparent ${r - 2}%, black ${r}%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${x}% ${y}%, rgba(255,236,200,0.16) 0%, transparent ${r * 0.7}%)`,
          mixBlendMode: "screen",
        }}
      />
    </AbsoluteFill>
  );
};

/* ============================================================
   3. LightLeak：光漏转场
   适合：暖色、怀旧、回忆、胶片质感
   ============================================================ */

export const LightLeak: React.FC<{
  start?: number;
  dur?: number;
  color?: string;
  from?: "left" | "right" | "top";
}> = ({ start = 0, dur = 20, color = "rgba(255,176,96,0.55)", from = "left" }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  const e = ease(p);
  const pos = from === "left" ? e * 120 - 20 : from === "right" ? 120 - e * 120 : 50;
  const angle = from === "top" ? 180 : 96;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <AbsoluteFill
        style={{
          background:
            from === "top"
              ? `radial-gradient(ellipse 80% 40% at 50% ${pos}%, ${color} 0%, transparent 70%)`
              : `linear-gradient(${angle}deg, transparent ${pos - 26}%, ${color} ${pos}%, rgba(255,220,160,0.22) ${pos + 8}%, transparent ${pos + 34}%)`,
          opacity: 0.85,
          filter: "blur(14px)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${pos}% 50%, rgba(255,236,200,0.28) 0%, transparent 40%)`,
          opacity: (1 - p) * 0.5,
          filter: "blur(30px)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ============================================================
   4. FilmBurn：胶片灼烧
   适合：章节结束、时间跳跃、情绪断裂
   ============================================================ */

export const FilmBurn: React.FC<{
  start?: number;
  dur?: number;
  x?: number;
  y?: number;
  color?: string;
}> = ({ start = 0, dur = 22, x = 50, y = 50, color = "rgba(255,150,60,0.55)" }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  const e = ease(p);
  const r = 8 + e * 78;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${x}% ${y}%, rgba(255,236,190,0.9) 0%, ${color} ${r * 0.35}%, rgba(160,50,20,0.35) ${r * 0.6}%, transparent ${r}%)`,
          opacity: 0.75 * (1 - p * 0.4),
          filter: "blur(6px)",
        }}
      />
      {/* 灼烧颗粒 */}
      {Array.from({ length: 26 }).map((_, i) => {
        const rr = r * (0.55 + rand(i + start) * 0.45);
        const a = rand(i * 3.7 + start) * Math.PI * 2;
        const px = 50 + Math.cos(a) * rr * 0.9;
        const py = 50 + Math.sin(a) * rr * 0.55;
        const s = 1 + rand(i * 9.1) * 2.6;
        return (
          <span
            key={i}
            style={{
              position: "absolute",
              left: `${px}%`,
              top: `${py}%`,
              width: s,
              height: s,
              borderRadius: "50%",
              background: "rgba(255,210,140,0.9)",
              opacity: (1 - p) * (0.3 + rand(i) * 0.6),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ============================================================
   5. DepthPush：景深推进
   适合：进入新章节、空间切换、时间推进
   ============================================================ */

export const DepthPush: React.FC<{
  start?: number;
  dur?: number;
  dir?: "in" | "out";
  blur?: number;
  tint?: string;
}> = ({ start = 0, dur = 16, dir = "in", blur = 10, tint = "rgba(5,10,16,0.28)" }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  const e = ease(p);
  const z = dir === "in" ? 1 + e * 0.16 : 1.16 - e * 0.16;
  const b = Math.sin(p * Math.PI) * blur;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", background: tint, backdropFilter: b > 0.2 ? `blur(${b.toFixed(1)}px)` : undefined, transform: `scale(${z})`, opacity: Math.sin(p * Math.PI) * 0.9 }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 30%, rgba(0,0,0,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ============================================================
   6. SilkCross：丝绸交叉（多层波浪带）
   适合：柔和、情感、梦境
   ============================================================ */

export const SilkCross: React.FC<{
  start?: number;
  dur?: number;
  color?: string;
  color2?: string;
  bands?: number;
}> = ({ start = 0, dur = 20, color = "rgba(159,198,201,0.30)", color2 = "rgba(217,184,124,0.24)", bands = 4 }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  const e = ease(p);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {Array.from({ length: bands }).map((_, i) => {
        const y = ((i + 0.5) / bands) * 1080;
        const x = -40 + e * 150 + i * 6;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: `${x - 30}%`,
                top: y - 100,
                width: "62%",
                height: 200,
                background: `linear-gradient(100deg, transparent 0%, ${i % 2 ? color2 : color} 50%, transparent 100%)`,
                filter: "blur(16px)",
                opacity: 0.9,
                transform: `skewY(${(i % 2 ? 1 : -1) * 6}deg)`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: `${x - 20}%`,
                top: y - 26,
                width: "44%",
                height: 52,
                background: `linear-gradient(100deg, transparent 0%, rgba(255,246,224,0.34) 50%, transparent 100%)`,
                filter: "blur(6px)",
                opacity: 0.8,
                transform: `skewY(${(i % 2 ? 1 : -1) * 6}deg)`,
              }}
            />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

/* ============================================================
   7. InkSpread：墨晕吸入 / 扩散
   适合：记忆触发、气味、情绪涌上来
   ============================================================ */

export const InkSpread: React.FC<{
  start?: number;
  dur?: number;
  x?: number;
  y?: number;
  color?: string;
  max?: number;
}> = ({ start = 0, dur = 22, x = 50, y = 50, color = "rgba(10,16,22,0.86)", max = 130 }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  const r = ease(p) * max;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: color,
          maskImage: `radial-gradient(ellipse 120% 90% at ${x}% ${y}%, transparent ${Math.max(0, r - 10)}%, black ${r}%)`,
          WebkitMaskImage: `radial-gradient(ellipse 120% 90% at ${x}% ${y}%, transparent ${Math.max(0, r - 10)}%, black ${r}%)`,
          opacity: 0.95,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at ${x}% ${y}%, rgba(217,184,124,0.18) 0%, transparent ${r * 0.8}%)`,
          mixBlendMode: "screen",
          opacity: (1 - p) * 0.8,
        }}
      />
    </AbsoluteFill>
  );
};

/* ============================================================
   8. PaperDissolve：纸纤维溶解
   适合：翻阅、档案、来信、章节切换
   ============================================================ */

export const PaperDissolve: React.FC<{
  start?: number;
  dur?: number;
  color?: string;
  seed?: number;
}> = ({ start = 0, dur = 20, color = "rgba(8,12,18,0.92)", seed = 2 }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - start) / dur);
  if (p <= 0 || p >= 1) return null;
  const e = ease(p);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: color }} />
      {Array.from({ length: 90 }).map((_, i) => {
        const x = rand(seed + i * 2.7) * 100;
        const y = rand(seed + i * 5.1) * 100;
        const s = 0.6 + rand(seed + i * 7.3) * 1.6;
        const d = rand(seed + i * 3.9);
        const fade = clamp01((e - d * 0.5) / 0.4);
        return (
          <span
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: s * 2,
              height: s * 5,
              borderRadius: "40%",
              background: "rgba(240,230,210,0.85)",
              opacity: (1 - fade) * 0.85,
              transform: `translateY(${-fade * 60}px) rotate(${d * 360}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};