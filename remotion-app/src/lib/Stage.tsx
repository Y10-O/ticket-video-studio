import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { beatImpact, C, camAt, FONT, H, slam, W, type CamKey, type Scene } from "../theme";

let fontReady = false;

const FONT_CSS = `@font-face{font-family:'NotoSerifSC';src:url('${staticFile(
  "fonts/NotoSmall.ttf",
)}') format('truetype');}`;

export const useFontReady = () => {
  const [handle] = useState(() => delayRender("font"));
  useEffect(() => {
    if (fontReady) {
      continueRender(handle);
      return;
    }
    if (!document.getElementById("notoserif-face")) {
      const el = document.createElement("style");
      el.id = "notoserif-face";
      el.textContent = FONT_CSS;
      document.head.appendChild(el);
    }
    document.fonts
      .load("700 100px NotoSerifSC")
      .then(() => {
        fontReady = true;
        continueRender(handle);
      })
      .catch(() => continueRender(handle));
  }, [handle]);
};

/** 确定性伪随机 */
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Stars: React.FC<{ count?: number; opacity?: number }> = ({
  count = 260,
  opacity = 1,
}) => {
  return (
    <AbsoluteFill style={{ opacity }}>
      {Array.from({ length: count }).map((_, i) => {
        const x = rand(i) * W;
        const y = rand(i + 91) * H;
        const r = 0.6 + rand(i + 17) * 1.5;
        const a = 0.18 + rand(i + 41) * 0.55;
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
              background: `rgba(215,225,245,${a})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Grid: React.FC<{ step?: number; opacity?: number }> = ({
  step = 160,
  opacity = 0.018,
}) => (
  <AbsoluteFill
    style={{
      opacity,
      backgroundImage: `linear-gradient(rgba(150,165,200,1) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(150,165,200,1) 1px, transparent 1px)`,
      backgroundSize: `${step}px ${step}px`,
      maskImage: "radial-gradient(circle at 50% 45%, #000 30%, transparent 78%)",
      WebkitMaskImage: "radial-gradient(circle at 50% 45%, #000 30%, transparent 78%)",
    }}
  />
);

/** 金色临界线光轴 */
export const Axis: React.FC<{ show?: boolean }> = ({ show = true }) => {
  const frame = useCurrentFrame();
  const pulse = 0.72 + 0.28 * Math.sin((frame / 30) * 1.15);
  if (!show) return null;
  return (
    <AbsoluteFill
      style={{
        maskImage: "linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "52.5%",
          top: 0,
          bottom: 0,
          width: 46,
          transform: "translateX(-50%)",
          background: `linear-gradient(90deg, transparent, rgba(216,174,110,${0.10 * pulse}), transparent)`,
          filter: "blur(14px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "52.5%",
          top: 0,
          bottom: 0,
          width: 2,
          transform: "translateX(-50%)",
          background: `rgba(255,244,222,${0.72 * pulse})`,
          boxShadow: `0 0 14px rgba(255,226,180,${0.55 * pulse})`,
        }}
      />
    </AbsoluteFill>
  );
};

export const Backdrop: React.FC<{ axis?: boolean; grid?: boolean; stars?: boolean }> = ({
  axis = true,
  grid = true,
  stars = true,
}) => (
  <AbsoluteFill style={{ background: "#04060c" }}>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1100px 760px at 50% 42%, #0a1020 0%, #060912 46%, #04060c 100%)",
      }}
    />
    {stars && <Stars />}
    {grid && <Grid />}
    {axis && <Axis />}
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 50%, transparent 52%, rgba(0,0,0,0.55) 100%)",
      }}
    />
    <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** 屏幕空间字幕（不参与相机与冲击） */
export const Subtitle: React.FC<{ text?: string | null; alpha?: number; y?: number }> = ({
  text,
  alpha = 1,
  y = H - 128,
}) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const a = Math.max(0, Math.min(1, alpha));
  if (!text || a <= 0.01) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y + 10 * (1 - a),
        textAlign: "center",
        fontFamily: FONT,
        fontSize: 52,
        fontWeight: 500,
        letterSpacing: 1,
        color: C.white,
        opacity: a,
        textShadow: "0 2px 10px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)",
      }}
    >
      {text}
    </div>
  );
};

/** 节拍冲击包装：整帧位移 + 微缩放 + 白闪 */
export const Impact: React.FC<{
  scene?: Scene;
  children: React.ReactNode;
  flashColor?: string;
  keyHit?: number;
  keyDrop?: boolean;
  camera?: CamKey[];
}> = ({ scene, children, flashColor = "#fff8ee", keyHit, keyDrop, camera }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { dx, dy, zoom, flash } = beatImpact(frame);
  const hit = keyHit != null ? slam(frame, keyHit, keyDrop !== false) : { y: 0, z: 0, flash: 0, shake: 0, st: 0 };
  const shakeX = hit.shake ? Math.cos(hit.st * 2.2) * hit.shake * 4.5 : 0;
  const shakeY = hit.shake ? Math.sin(hit.st * 1.9) * hit.shake * 3.2 : 0;
  // 每个镜头按可配置路径缓慢运动
  const p = frame / Math.max(1, durationInFrames);
  const keys: CamKey[] =
    camera ??
    (scene?.camera as CamKey[] | undefined) ??
    [[0, 1.035, 0, 0], [0.55, 1.055, 8, -4], [1, 1.072, 14, -6]];
  const cam = camAt(p, keys);
  const camZoom = cam.zoom;
  const camX = cam.x;
  const camY = cam.y;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#04060c" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${dx + camX + shakeX}px, ${dy + camY + hit.y + shakeY}px) scale(${camZoom * zoom + hit.z})`,
          transformOrigin: "50% 50%",
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 46%, ${flashColor} 0%, transparent 66%)`,
          opacity: Math.min(1, (flash + hit.flash) * 1.35),
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/** 场景整体的淡入淡出 */
export const SceneFade: React.FC<{
  local: number;
  duration: number;
  children: React.ReactNode;
  fin?: number;
  fout?: number;
}> = ({ local, duration, children, fin = 0.45, fout = 0.45 }) => {
  const a = Math.min(
    1,
    Math.max(0, local / fin),
    Math.max(0, 1 - (local - (duration - fout)) / fout),
  );
  return <AbsoluteFill style={{ opacity: a }}>{children}</AbsoluteFill>;
};