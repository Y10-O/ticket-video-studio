import React from "react";
import { AbsoluteFill } from "remotion";

/* ============================================================
   ShotGrammar · 镜头语言（2026-12 v2）
   第一人称（POV）/ 第二人称（越过肩膀 OTS）/ 低机位 / 背后跟随，
   让 16 个镜头不只是「同一个平视机位的换景」。
   全部是叠加层，不改变场景本身。
   ============================================================ */

export type Framing = "wide" | "pov" | "otsL" | "otsR" | "low" | "behind";

const INK = "#04070A";

/** 格里高尔的第一人称：两条细长的甲虫前肢从画面下缘伸进来，抓住床沿 */
export const POVInsectLegs: React.FC<{ f: number; rim?: string; opacity?: number }> = ({
  f,
  rim = "rgba(242,196,107,0.45)",
  opacity = 1,
}) => {
  const bob = Math.sin(f / 17) * 5;
  const flex = Math.sin(f / 23) * 0.05;
  const Leg: React.FC<{ mirror?: boolean }> = ({ mirror }) => (
    <g transform={mirror ? "translate(1920 0) scale(-1 1)" : undefined}>
      {/* 上段：从画面外伸进来，粗一点 */}
      <path d="M250 1120 C300 1010 360 930 452 880 L500 930 C420 980 368 1052 336 1120 Z" fill="#05080A" />
      {/* 中段 */}
      <g transform={`translate(452 880) rotate(${-38 + flex * 60})`}>
        <path d="M-10 -10 L34 -26 L54 30 L10 46 Z" fill="#040709" />
        {/* 末段 + 钩爪 */}
        <g transform={`translate(38 4) rotate(${26 - flex * 40})`}>
          <path d="M-8 -12 L34 -18 L44 14 L0 22 Z" fill="#030608" />
          <path d="M36 -12 C58 -16 70 -6 68 8" stroke="#020405" strokeWidth="10" fill="none" strokeLinecap="round" />
          <path d="M36 -12 C58 -16 70 -6 68 8" stroke={rim} strokeWidth="1.2" fill="none" opacity="0.35" />
        </g>
      </g>
      {/* 逆光边 */}
      <path d="M262 1112 C310 1006 366 932 452 890" stroke={rim} strokeWidth="2" fill="none" opacity="0.45" />
    </g>
  );
  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(0 ${bob})`}>
          <Leg />
          <Leg mirror />
        </g>
        <rect x="0" y="1040" width="1920" height="40" fill="rgba(2,4,6,0.45)" />
      </svg>
    </AbsoluteFill>
  );
};

/** 第二人称：越过肩膀看对面的人（前景肩+后脑，虚焦） */
export const OverShoulder: React.FC<{ side?: "L" | "R"; f: number; rim?: string }> = ({ side = "L", f, rim = "rgba(242,196,107,0.40)" }) => {
  const breath = Math.sin(f / 34) * 5;
  const x = side === "L" ? 0 : 1920;
  const flip = side === "L" ? 1 : -1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${x} ${breath}) scale(${flip} 1)`} filter="blur(3.5px)">
          {/* 后脑 */}
          <ellipse cx="235" cy="760" rx="112" ry="128" fill={INK} />
          {/* 颈 */}
          <path d="M188 866 L282 866 L296 940 L174 940 Z" fill={INK} />
          {/* 肩与背：从底部升起，不遮主体 */}
          <path d="M20 1080 C36 966 108 918 200 906 C300 918 372 966 392 1080 Z" fill={INK} />
          {/* 衣领 */}
          <path d="M182 906 C206 946 264 946 288 906" stroke="rgba(2,4,6,0.95)" strokeWidth="14" fill="none" />
        </g>
        {/* 逆光边：头右缘 + 肩线 */}
        <path d={`M${side === "L" ? 344 : 1576} 760 C${side === "L" ? 350 : 1570} 700 ${side === "L" ? 330 : 1590} 648 ${side === "L" ? 290 : 1630} 632`} stroke={rim} strokeWidth="2.2" fill="none" opacity="0.5" />
        <path d={`M${side === "L" ? 392 : 1528} 1080 C${side === "L" ? 380 : 1540} 984 ${side === "L" ? 330 : 1590} 930 ${side === "L" ? 276 : 1644} 918`} stroke={rim} strokeWidth="1.8" fill="none" opacity="0.32" />
      </svg>
    </AbsoluteFill>
  );
};

/** 背后跟随：后脑只露画面底部一小截，观众跟着人物看出去 */
export const BehindFigure: React.FC<{ f: number; rim?: string }> = ({ f, rim = "rgba(242,196,107,0.38)" }) => {
  const s = 1 + Math.sin(f / 36) * 0.006;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, filter: "blur(4px)" }}>
        <g transform={`translate(960 1080) scale(${s})`}>
          <ellipse cx="0" cy="-30" rx="104" ry="92" fill={INK} />
          <path d="M-240 190 C-220 60 -140 8 0 0 C140 8 220 60 240 190 Z" fill={INK} />
        </g>
        <path d="M856 962 C856 1000 868 1024 888 1036" stroke={rim} strokeWidth="2.2" fill="none" opacity="0.4" />
        <path d="M1064 962 C1064 1000 1052 1024 1032 1036" stroke={rim} strokeWidth="2.2" fill="none" opacity="0.4" />
      </svg>
    </AbsoluteFill>
  );
};

/** 低机位：画面前景压一条虚焦地板，顶部给一点高光，像从地上往上看 */
export const LowAngle: React.FC<{ light?: boolean; strength?: number }> = ({ light = false, strength = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: strength }}>
    <div
      style={{
        position: "absolute",
        left: -60,
        right: -60,
        bottom: -40,
        height: 300,
        background: light
          ? "linear-gradient(180deg, rgba(60,44,26,0) 0%, rgba(60,44,26,0.16) 40%, rgba(40,28,16,0.42) 100%)"
          : "linear-gradient(180deg, rgba(2,4,6,0) 0%, rgba(2,4,6,0.34) 46%, rgba(2,4,6,0.72) 100%)",
        filter: "blur(14px)",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        height: 260,
        background: light
          ? "radial-gradient(ellipse 60% 100% at 50% 0%, rgba(255,240,210,0.30) 0%, transparent 70%)"
          : "radial-gradient(ellipse 60% 100% at 50% 0%, rgba(214,232,244,0.10) 0%, transparent 70%)",
        mixBlendMode: "screen",
      }}
    />
  </AbsoluteFill>
);

/** 缓慢横移的雾带：全片每个场景都有肉眼可见的空气流动 */
export const DriftFog: React.FC<{ f: number; light?: boolean; opacity?: number }> = ({ f, light = false, opacity = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "screen" }}>
    <div
      style={{
        position: "absolute",
        left: -300 + ((f * 0.55) % 700) - 240,
        top: 300,
        width: 1500,
        height: 380,
        background: light
          ? "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,244,222,0.14) 0%, transparent 70%)"
          : "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(190,214,230,0.075) 0%, transparent 70%)",
        filter: "blur(26px)",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 1700 - ((f * 0.38) % 800),
        top: 560,
        width: 1200,
        height: 300,
        background: light
          ? "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,232,196,0.10) 0%, transparent 70%)"
          : "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(150,186,210,0.06) 0%, transparent 70%)",
        filter: "blur(30px)",
      }}
    />
  </AbsoluteFill>
);

/** 灯光呼吸：整帧极轻微的亮度起伏（烛光/灯丝） */
export const LightFlicker: React.FC<{ f: number; amount?: number }> = ({ f, amount = 0.03 }) => {
  const v = 1 + Math.sin(f / 7.3) * amount * 0.5 + Math.sin(f / 3.1) * amount * 0.3 + Math.sin(f / 17.7) * amount * 0.2;
  return <AbsoluteFill style={{ pointerEvents: "none", background: "#FFE2B0", opacity: Math.max(0, (v - 1) * 0.5), mixBlendMode: "screen" }} />;
};

/** 让道具轻轻摆动（窗帘、吊灯、纸片） */
export const Sway: React.FC<{ f: number; amp?: number; speed?: number; origin?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  f,
  amp = 1.2,
  speed = 26,
  origin = "50% 0%",
  children,
  style,
}) => (
  <div style={{ position: "absolute", transform: `rotate(${Math.sin(f / speed) * amp}deg)`, transformOrigin: origin, ...style }}>{children}</div>
);

export const FramingOverlay: React.FC<{ kind: Framing; f: number; light?: boolean; rim?: string }> = ({ kind, f, light = false, rim }) => {
  const r = rim ?? (light ? "rgba(120,74,26,0.42)" : "rgba(242,196,107,0.45)");
  switch (kind) {
    case "pov":
      return <POVInsectLegs f={f} rim={r} />;
    case "otsL":
      return <OverShoulder side="L" f={f} rim={r} />;
    case "otsR":
      return <OverShoulder side="R" f={f} rim={r} />;
    case "low":
      return <LowAngle light={light} />;
    case "behind":
      return <BehindFigure f={f} rim={r} />;
    default:
      return null;
  }
};