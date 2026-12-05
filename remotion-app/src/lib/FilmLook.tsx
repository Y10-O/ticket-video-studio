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
          filter: "blur(14px) brightness(1.28)",
          opacity: bloom,
          mixBlendMode: "screen",
          transform: "scale(1.02)",
        }}
      >
        {children}
      </AbsoluteFill>

      {/* halation：暖色高光溢出（用低成本叠加代替整幅模糊副本） */}
      {halation > 0 ? (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 62% 54% at 50% 38%, rgba(255,196,124,0.30) 0%, rgba(255,170,110,0.10) 46%, rgba(180,90,50,0.05) 74%, transparent 100%)",
            mixBlendMode: "screen",
            opacity: halation * 3.2,
          }}
        />
      ) : null}

      {/* 纸纹 / 画布纤维 */}
      <AbsoluteFill style={{ opacity: paper, mixBlendMode: "soft-light", transform: `translate(${Math.sin(f / 97) * 1.4}px, ${Math.cos(f / 113) * 0.9}px)` }}>
        <svg width="100%" height="100%" viewBox="0 0 720 405" preserveAspectRatio="none">
          <filter id="film-paper" x="0" y="0" width="720" height="405" filterUnits="userSpaceOnUse">
            <feTurbulence type="fractalNoise" baseFrequency="2.1" numOctaves="3" stitchTiles="stitch" seed={3} />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.7" intercept="0.12" />
            </feComponentTransfer>
          </filter>
          <rect width="720" height="405" filter="url(#film-paper)" />
        </svg>
      </AbsoluteFill>

      {/* 胶片颗粒 */}
      <AbsoluteFill style={{ opacity: grain * (0.92 + 0.08 * Math.sin(f / 31)), mixBlendMode: "overlay" }}>
        <svg width="100%" height="100%" viewBox="0 0 720 405" preserveAspectRatio="none">
          <filter id={`film-grain-${f % 3}`} x="0" y="0" width="720" height="405" filterUnits="userSpaceOnUse">
            <feTurbulence type="fractalNoise" baseFrequency="3.1" numOctaves="2" stitchTiles="stitch" seed={(f % 3) + 1} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="720" height="405" filter={`url(#film-grain-${f % 3})`} />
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

      {/* 镜头脏污：几团极淡的油渍，让画面不像干净的数字渲染 */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle 90px at 18% 22%, rgba(255,246,225,0.05) 0%, transparent 70%), radial-gradient(circle 60px at 82% 68%, rgba(255,246,225,0.04) 0%, transparent 70%), radial-gradient(circle 130px at 62% 12%, rgba(255,246,225,0.028) 0%, transparent 70%)",
          mixBlendMode: "screen",
        }}
      />

      {/* 边缘色散：左右各压一条极淡的 R / C 边，只有大银幕镜头才有的那点不干净 */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(255,70,60,0.045) 0%, transparent 6%, transparent 94%, rgba(60,200,255,0.045) 100%)",
          mixBlendMode: "screen",
        }}
      />

      {/* 暗角 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 46%, transparent 38%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />

      {/* 片门微抖：整帧 0.3–0.6px 的慢漂移，模拟胶片在片门里没完全对齐 */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "transparent",
          transform: `translate(${Math.sin(f / 53) * 0.45}px, ${Math.cos(f / 71) * 0.35}px)`,
        }}
      />
    </AbsoluteFill>
  );
};