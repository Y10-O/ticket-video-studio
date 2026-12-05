import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

/* ============================================================
   Camera.tsx：运镜系统（2026-12 v2）
   这一版把幅度做实：推近到 1.12–1.16、横移 ±70px、升降 ±55px，
   是肉眼能看出来的运镜，不是 2% 的「呼吸」。
   每个镜头选一种主运动；相邻两镜不重复；转场遮住切换。
   所有位移都留了 overscan（最小 scale 1.10），不会露黑边。
   ============================================================ */

export type MoveKind =
  | "pushIn"
  | "pullOut"
  | "panL"
  | "panR"
  | "tiltUp"
  | "tiltDown"
  | "diagTL"
  | "diagBR"
  | "orbit"
  | "handheld"
  | "breath"
  | "dollyIn"
  | "dollyOut"
  | "craneUp"
  | "craneDown"
  | "zoomPunch"
  | "swayWide"
  | "arcL"
  | "arcR"
  | "lowPush"
  | "none";

export type CamState = { x: number; y: number; scale: number; rot: number; blur: number };

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const k = clamp01(t);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};

/** 所有镜头都从 1.10 起，保证 ±70px 平移不露边 */
const base = (p: number): CamState => ({ x: 0, y: 0, scale: 1.10, rot: 0, blur: 0 });

export const moveAt = (kind: MoveKind, p: number, f: number): CamState => {
  const e = easeOut(p);
  const io = easeInOut(p);
  switch (kind) {
    case "pushIn":
      return { ...base(p), scale: 1.10 + 0.055 * e, y: -10 * e };
    case "pullOut":
      return { ...base(p), scale: 1.165 - 0.065 * io, y: 8 * io };
    case "panL":
      return { ...base(p), scale: 1.115, x: 55 - 110 * io, y: 4 * Math.sin(p * Math.PI) };
    case "panR":
      return { ...base(p), scale: 1.115, x: -55 + 110 * io, y: 4 * Math.sin(p * Math.PI) };
    case "tiltUp":
      return { ...base(p), scale: 1.125, y: 45 - 90 * io };
    case "tiltDown":
      return { ...base(p), scale: 1.125, y: -45 + 90 * io };
    case "diagTL":
      return { ...base(p), scale: 1.13, x: 42 - 84 * io, y: 30 - 60 * io, rot: -0.5 * io };
    case "diagBR":
      return { ...base(p), scale: 1.13, x: -42 + 84 * io, y: -30 + 60 * io, rot: 0.5 * io };
    case "orbit":
      return {
        ...base(p),
        scale: 1.14,
        x: Math.sin((p - 0.5) * Math.PI) * 58,
        y: Math.cos((p - 0.5) * Math.PI) * 14 - 6,
        rot: Math.sin((p - 0.5) * Math.PI) * 0.7,
      };
    case "handheld":
      return {
        ...base(p),
        scale: 1.11,
        x: Math.sin(f / 9) * 6 + Math.sin(f / 5.3) * 2.4 + (p - 0.5) * 14,
        y: Math.cos(f / 7.4) * 4.5 + Math.cos(f / 4.1) * 1.8 + (p - 0.5) * 8,
        rot: Math.sin(f / 12) * 0.22,
      };
    case "breath":
      return { ...base(p), scale: 1.10 + Math.sin(f / 40) * 0.012, y: Math.sin(f / 33) * 6, x: Math.sin(f / 51) * 5 };
    case "dollyIn":
      return { ...base(p), scale: 1.09 + 0.07 * e, x: -16 * e, y: -14 * e };
    case "dollyOut":
      return { ...base(p), scale: 1.16 - 0.07 * io, x: 18 * io, y: 10 * io };
    case "craneUp":
      return { ...base(p), scale: 1.14, y: 62 - 118 * io, x: 10 - 20 * io };
    case "craneDown":
      return { ...base(p), scale: 1.14, y: -62 + 118 * io, x: -10 + 20 * io };
    case "zoomPunch": {
      // 开场：先快推一下，再缓慢继续推，像镜头咬住画面
      const punch = easeOut(clamp01(p / 0.18));
      const slow = smooth(clamp01((p - 0.12) / 0.88));
      return { ...base(p), scale: 1.145 - 0.035 * punch + 0.05 * slow, y: -8 * slow };
    }
    case "swayWide":
      return {
        ...base(p),
        scale: 1.115,
        x: Math.sin(p * Math.PI * 2) * 42,
        y: Math.cos(p * Math.PI * 2) * 12,
        rot: Math.sin(p * Math.PI * 2) * 0.35,
      };
    case "arcL":
      return {
        ...base(p),
        scale: 1.13,
        x: -52 + 104 * io,
        y: Math.sin(p * Math.PI) * -22,
        rot: -0.4 * Math.sin(p * Math.PI),
      };
    case "arcR":
      return {
        ...base(p),
        scale: 1.13,
        x: 52 - 104 * io,
        y: Math.sin(p * Math.PI) * -22,
        rot: 0.4 * Math.sin(p * Math.PI),
      };
    case "lowPush":
      // 低机位：从地面高度向上推，前景地板压住画面底部
      return { ...base(p), scale: 1.10 + 0.06 * e, y: 34 - 54 * e, x: 6 * e };
    default:
      return base(p);
  }
};

/** 按镜头序号轮换一套运镜，避免全片同一条路径 */
export const moveByIndex = (i: number): MoveKind => {
  const pool: MoveKind[] = ["zoomPunch", "tiltUp", "dollyIn", "panL", "handheld", "pushIn", "craneDown", "dollyOut", "arcL", "lowPush", "craneUp", "panR", "orbit", "swayWide", "tiltDown", "pullOut"];
  return pool[i % pool.length];
};

/** 运镜容器：把任意场景包进去，按 progress 施加镜头运动 */
export const CameraRig: React.FC<{
  kind?: MoveKind;
  progress?: number;
  amplitude?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ kind = "breath", progress, amplitude = 1, children, style }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = progress ?? Math.max(0, Math.min(1, f / Math.max(1, durationInFrames - 1)));
  const c = moveAt(kind, p, f);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${c.x * amplitude}px, ${c.y * amplitude}px) scale(${1 + (c.scale - 1) * amplitude}) rotate(${c.rot * amplitude}deg)`,
          transformOrigin: "50% 50%",
          filter: c.blur > 0.1 ? `blur(${c.blur}px)` : undefined,
          ...style,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 视差层：depth 0（远景，几乎不动）→ 1（近景，跟着镜头走） */
export const DollyLayer: React.FC<{
  depth: number;
  kind?: MoveKind;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ depth, kind = "panR", children, style }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = Math.max(0, Math.min(1, f / Math.max(1, durationInFrames - 1)));
  const c = moveAt(kind, p, f);
  const k = Math.max(0, Math.min(1, depth));
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate(${c.x * k * 1.6}px, ${c.y * k * 1.6}px) scale(${1 + (c.scale - 1) * k * 1.4})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** 焦点转移：前景从模糊到清晰，或反之 */
export const FocusPull: React.FC<{
  from?: number;
  to?: number;
  start?: number;
  dur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ from = 8, to = 0, start = 0, dur = 30, children, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const b = from + (to - from) * p;
  return <div style={{ position: "absolute", inset: 0, filter: b > 0.1 ? `blur(${b.toFixed(2)}px)` : undefined, ...style }}>{children}</div>;
};

/** 景深暗角：模拟大光圈，边缘轻虚化 */
export const DepthVignette: React.FC<{ strength?: number; color?: string }> = ({ strength = 0.55, color = "rgba(0,0,0,0.55)" }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse 62% 56% at 50% 48%, transparent 60%, ${color} 100%)`,
      opacity: strength,
    }}
  />
);

/** 镜头呼吸：整帧极轻微的缩放 + 位移，避免死板 */
export const BreathCam: React.FC<{ amount?: number; children: React.ReactNode }> = ({ amount = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${1.006 + Math.sin(f / 52) * 0.002 * amount}) translate(${Math.sin(f / 67) * 1.2 * amount}px, ${Math.cos(f / 59) * 1.0 * amount}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
