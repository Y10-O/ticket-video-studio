import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/* ============================================================
   FilmLook · 电影感后期层
   bloom / halation / 纸纹 / 颗粒 / 暗角 / 冷暖分离
   用法：<FilmLook><Scene/></FilmLook>
   ============================================================ */

export const FilmLook: React.FC<{
  children: React.ReactNode;
  bloom?: number; // 0–1 高光扩散
  halation?: number; // 0–1 高光暖色溢出
  paper?: number; // 0–1 纸纹
  grain?: number; // 0–1 颗粒
  vignette?: number; // 0–1 暗角
  warm?: number; // -1 冷 ← 0 → 1 暖
  brightness?: number;
  contrast?: number;
}> = ({
  children,
  bloom = 0.30,
  halation = 0.14,
  paper = 0.16,
  grain = 0.07,
  vignette = 0.42,
  warm = 0,
  brightness = 1,
  contrast = 1.04,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* 基础画面 + 调色 */}
      <AbsoluteFill style={{ filter: `brightness(${brightness}) contrast(${contrast})` }}>{children}</AbsoluteFill>

      {/* bloom：整幅模糊后 screen，模拟镜头高光扩散 */}
      <AbsoluteFill
        style={{
          filter: "blur(22px) brightness(1.25)",
          opacity: bloom,
          mixBlendMode: "screen",
          transform: "scale(1.02)",
        }}
      >
        {children}
      </AbsoluteFill>

      {/* halation：更大半径 + 偏暖偏红，模拟胶片高光晕 */}
      <AbsoluteFill
        style={{
          filter: "blur(46px) brightness(1.1) saturate(1.7) sepia(0.45) hue-rotate(-12deg)",
          opacity: halation,
          mixBlendMode: "screen",
        }}
      >
        {children}
      </AbsoluteFill>

      {/* 纸纹 / 画布纤维 */}
      <AbsoluteFill style={{ opacity: paper, mixBlendMode: "soft-light" }}>
        <svg width="100%" height="100%" viewBox="0 0 480 270" preserveAspectRatio="none">
          <filter id={`film-paper-${f % 4}`} x="0" y="0" width="480" height="270" filterUnits="userSpaceOnUse">
            <feTurbulence type="fractalNoise" baseFrequency="2.48" numOctaves="3" stitchTiles="stitch" seed={(f % 4) + 3} />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.7" intercept="0.12" />
            </feComponentTransfer>
          </filter>
          <rect width="480" height="270" filter={`url(#film-paper-${f % 4})`} />
        </svg>
      </AbsoluteFill>

      {/* 胶片颗粒 */}
      <AbsoluteFill style={{ opacity: grain, mixBlendMode: "overlay" }}>
        <svg width="100%" height="100%" viewBox="0 0 480 270" preserveAspectRatio="none">
          <filter id={`film-grain-${f % 6}`} x="0" y="0" width="480" height="270" filterUnits="userSpaceOnUse">
            <feTurbulence type="fractalNoise" baseFrequency="3.68" numOctaves="2" stitchTiles="stitch" seed={(f % 6) + 1} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="480" height="270" filter={`url(#film-grain-${f % 6})`} />
        </svg>
      </AbsoluteFill>

      {/* 冷暖分离：暖高光 / 冷阴影 */}
      {warm !== 0 ? (
        <AbsoluteFill
          style={{
            background:
              warm > 0
                ? `linear-gradient(180deg, rgba(255,190,120,${0.05 * warm}) 0%, transparent 50%, rgba(30,50,80,${0.06 * Math.abs(warm)}) 100%)`
                : `linear-gradient(180deg, rgba(120,160,210,${0.06 * Math.abs(warm)}) 0%, transparent 52%, rgba(255,180,120,${0.04 * Math.abs(warm)}) 100%)`,
            mixBlendMode: "soft-light",
          }}
        />
      ) : null}

      {/* 暗角 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 46%, transparent 38%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};