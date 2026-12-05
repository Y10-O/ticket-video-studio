import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE } from "../theme";
import { P, ip } from "./ScenesLetter";

/* 旧照片 / 插画切片：纸纹、褪色、相纸边、缓慢推近 */
export const PhotoCard: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  delay?: number;
  opacity?: number;
  caption?: string;
  tape?: boolean;
  kenburns?: boolean;
  frame?: boolean;
}> = ({
  src,
  x,
  y,
  w,
  h,
  rotate = -1.2,
  delay = 8,
  opacity = 1,
  caption,
  tape = false,
  kenburns = true,
  frame = true,
}) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const a = ip(f, [delay, delay + 18], [0, 1]);
  const zoom = kenburns ? ip(f, [delay, durationInFrames], [1.075, 1.0], EASE.easyEase) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        opacity: a * opacity,
        transform: `rotate(${rotate}deg) translateY(${(1 - a) * 22}px)`,
        boxShadow: "0 26px 60px rgba(60,38,18,0.34), 0 4px 10px rgba(60,38,18,0.18)",
      }}
    >
      <div
        style={{
          background: "#F5EEDC",
          padding: frame ? "14px 14px 46px" : 0,
          position: "relative",
        }}
      >
        <div style={{ width: "100%", height: h, overflow: "hidden", position: "relative" }}>
          <Img
            src={staticFile(src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${zoom})`,
              filter: "sepia(0.42) saturate(0.72) contrast(0.94) brightness(0.93)",
            }}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
          {/* 色调统一 */}
          <AbsoluteFill
            style={{
              background: "linear-gradient(160deg, rgba(140,59,46,0.10) 0%, rgba(78,97,105,0.12) 100%)",
              mixBlendMode: "multiply",
              pointerEvents: "none",
            }}
          />
          {/* 老照片划痕与颗粒 */}
          <AbsoluteFill style={{ opacity: 0.16, mixBlendMode: "multiply", pointerEvents: "none" }}>
            <svg width="100%" height="100%">
              <filter id={`pg-${x}-${y}`}>
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <rect width="100%" height="100%" filter={`url(#pg-${x}-${y})`} opacity="0.55" />
            </svg>
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              background: "radial-gradient(circle at 50% 46%, transparent 52%, rgba(46,32,18,0.42) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
        {caption ? (
          <div
            style={{
              position: "absolute",
              left: 18,
              bottom: 12,
              fontFamily: '"STZhongsong","华文中宋",STSong,SimSun,serif',
              fontSize: 22,
              letterSpacing: 2,
              color: P.inkFaint,
            }}
          >
            {caption}
          </div>
        ) : null}
        {tape ? (
          <>
            <div
              style={{
                position: "absolute",
                left: -26,
                top: 18,
                width: 96,
                height: 34,
                background: "rgba(220,205,170,0.72)",
                transform: "rotate(-24deg)",
                boxShadow: "0 2px 6px rgba(80,60,30,0.14)",
              }}
            />
            <div
              style={{
                position: "absolute",
                right: -26,
                top: 18,
                width: 96,
                height: 34,
                background: "rgba(220,205,170,0.72)",
                transform: "rotate(24deg)",
                boxShadow: "0 2px 6px rgba(80,60,30,0.14)",
              }}
            />
          </>
        ) : null}
      </div>
    </div>
  );
};

/* 半屏背景图：铺在纸面下方，只作为氛围底 */
export const PhotoWash: React.FC<{ src: string; side?: "left" | "right"; opacity?: number }> = ({
  src,
  side = "right",
  opacity = 0.55,
}) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const zoom = ip(f, [0, durationInFrames], [1.02, 1.08], EASE.easyEase);
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        [side]: 0,
        width: 1180,
        opacity,
        maskImage:
          side === "right"
            ? "linear-gradient(90deg, transparent 0%, #000 38%, #000 100%)"
            : "linear-gradient(270deg, transparent 0%, #000 38%, #000 100%)",
        WebkitMaskImage:
          side === "right"
            ? "linear-gradient(90deg, transparent 0%, #000 38%, #000 100%)"
            : "linear-gradient(270deg, transparent 0%, #000 38%, #000 100%)",
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoom})`,
          filter: "sepia(0.5) saturate(0.66) contrast(0.92) brightness(0.9)",
        }}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = "none";
        }}
      />
      <AbsoluteFill
        style={{
          background:
            side === "right"
              ? "linear-gradient(90deg, rgba(232,220,196,0.96) 0%, rgba(232,220,196,0.55) 42%, rgba(232,220,196,0.12) 100%)"
              : "linear-gradient(270deg, rgba(232,220,196,0.96) 0%, rgba(232,220,196,0.55) 42%, rgba(232,220,196,0.12) 100%)",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 40%, rgba(70,48,26,0.28) 100%)" }} />
    </div>
  );
};