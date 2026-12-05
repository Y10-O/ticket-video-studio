import React from "react";
import { AbsoluteFill } from "remotion";
import { Beetle } from "./lib/ShadowTheatre";

/* 本期封面：皮影纸屋 · 拱窗与虫（抖音竖屏 3:4，1080×1440） */

const TITLE = '"STZhongsong", "华文中宋", "Songti SC", SimSun, serif';
const BODY = '"NotoSerifSC", "Songti SC", SimSun, serif';
const MONO = '"JetBrains Mono", Consolas, monospace';

const INK = "#231A11";
const GOLD = "#8A4A16";

export const CoverCinePortrait: React.FC = () => (
  <AbsoluteFill style={{ background: "#E6D5B6", overflow: "hidden" }}>
    {/* 纸墙：上浅下暖 */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#F5EBD7 0%,#E9D9BB 46%,#D3BB93 78%,#BFA47A 100%)" }} />
    {/* 纸纤维网格 */}
    <AbsoluteFill
      style={{
        background:
          "repeating-linear-gradient(90deg, rgba(96,64,32,0.05) 0 1px, transparent 1px 46px), repeating-linear-gradient(0deg, rgba(96,64,32,0.04) 0 1px, transparent 1px 46px)",
      }}
    />
    {/* 墙角光 */}
    <div style={{ position: "absolute", left: 260, top: -260, width: 1200, height: 1200, background: "radial-gradient(circle, rgba(255,242,214,0.85) 0%, transparent 62%)", mixBlendMode: "screen" }} />

    {/* 顶部标识 */}
    <div style={{ position: "absolute", left: 64, top: 74, fontFamily: MONO, fontSize: 19, letterSpacing: 5, color: "rgba(60,42,24,0.62)" }}>卡夫卡 · 1915</div>
    <div style={{ position: "absolute", left: 64, top: 106, width: 952, height: 1, background: "rgba(138,74,22,0.30)" }} />
    <div style={{ position: "absolute", right: 64, top: 76, fontFamily: MONO, fontSize: 16, letterSpacing: 4, color: "rgba(60,42,24,0.46)" }}>文学影像 011</div>

    {/* 标题 */}
    <div
      style={{
        position: "absolute",
        left: 52,
        top: 132,
        fontFamily: TITLE,
        fontSize: 226,
        lineHeight: 1.05,
        letterSpacing: 14,
        color: INK,
        textShadow: "0 10px 34px rgba(90,60,30,0.18)",
      }}
    >
      变形记
    </div>
    <div style={{ position: "absolute", left: 64, top: 402, width: 560, height: 4, background: "rgba(138,74,22,0.60)" }} />

    {/* 地面 */}
    <div style={{ position: "absolute", left: 0, top: 1076, width: 1080, height: 364, background: "linear-gradient(180deg,#C7AC80 0%,#B2946A 100%)" }} />
    <div style={{ position: "absolute", left: 0, top: 1076, width: 1080, height: 2.5, background: "rgba(90,60,30,0.28)" }} />
    {/* 窗前光池 */}
    <div style={{ position: "absolute", left: 330, top: 1040, width: 760, height: 380, background: "radial-gradient(ellipse at 56% 18%, rgba(255,238,200,0.55) 0%, rgba(255,230,180,0.18) 46%, transparent 74%)", mixBlendMode: "screen" }} />

    {/* 拱窗 */}
    <div style={{ position: "absolute", left: 556, top: 470, width: 464, height: 606 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "232px 232px 0 0",
          background: "linear-gradient(180deg,#DCEBF2 0%,#EFD6A6 46%,#D89A5A 82%,#B06E3C 100%)",
          boxShadow: "0 0 0 13px #3A2C1B, 0 0 0 16px rgba(90,60,30,0.30)",
          overflow: "hidden",
        }}
      >
        {/* 窗格 */}
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 7, marginLeft: -3.5, background: "#3A2C1B" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, height: 7, background: "#3A2C1B" }} />
        {/* 玻璃反光 */}
        <div style={{ position: "absolute", left: 40, top: 40, width: 150, height: 360, background: "linear-gradient(180deg, rgba(255,255,255,0.34), transparent 78%)", transform: "rotate(14deg)", filter: "blur(2px)" }} />
        {/* 窗外的雾 */}
        <div style={{ position: "absolute", left: -20, right: -20, top: 250, height: 220, background: "radial-gradient(ellipse at 50% 60%, rgba(255,240,214,0.75) 0%, transparent 70%)", filter: "blur(10px)" }} />
      </div>
      {/* 窗台 + 投影 */}
      <div style={{ position: "absolute", left: -26, top: 596, width: 516, height: 22, background: "linear-gradient(180deg,#4A3826,#2A1F14)", borderRadius: 4, boxShadow: "0 12px 26px rgba(60,40,20,0.34)" }} />
    </div>

    {/* 窗上的虫：全片唯一的黑 */}
    <div style={{ position: "absolute", left: 560, top: 782 }}>
      <Beetle x={132} y={98} scale={0.56} rim="#8A4A16" dot={false} opacity={0.97} />
    </div>

    {/* 问题 */}
    <div style={{ position: "absolute", left: 64, top: 1168, width: 960, fontFamily: BODY, fontSize: 62, lineHeight: 1.46, letterSpacing: 2, color: INK }}>
      家里最懂事的人，
      <br />
      为什么<span style={{ color: GOLD, fontWeight: 700 }}>先垮掉</span>？
    </div>

    <div style={{ position: "absolute", left: 64, top: 1358, fontFamily: MONO, fontSize: 15, letterSpacing: 4, color: "rgba(60,42,24,0.44)" }}>THE METAMORPHOSIS / KAFKA</div>

    {/* 边缘暗角 */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 44%, rgba(60,40,20,0.30) 100%)" }} />
    {/* 颗粒 */}
    <AbsoluteFill style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='0.5'/></svg>\")", opacity: 0.10, mixBlendMode: "multiply" }} />
  </AbsoluteFill>
);
