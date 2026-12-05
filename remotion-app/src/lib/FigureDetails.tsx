import React from "react";
import { AbsoluteFill } from "remotion";

/* ============================================================
   FigureDetails · 人物局部表现
   手 / 影子 / 背影 —— 不拍全身也能讲人物
   ============================================================ */

const rand = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + 311.7 + s * 33.1) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- 1. 双手捧物 ---------------- */
export const HandsHold: React.FC<{
  f: number;
  glow?: string;
  ink?: string;
  item?: "letter" | "bread" | "light";
  scale?: number;
}> = ({ f, glow = "#F0C070", ink = "#050403", item = "letter", scale = 1 }) => {
  const breathe = Math.sin(f / 40) * 0.004;
  return (
    <AbsoluteFill style={{ background: "#0B0805" }}>
      {/* 背景暖光 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 760px 520px at 50% 44%, ${glow}33 0%, ${glow}11 44%, transparent 74%)`,
          filter: "blur(10px)",
        }}
      />
      {/* 桌面 */}
      <div style={{ position: "absolute", left: 0, top: 760, width: "100%", height: 320, background: "linear-gradient(180deg,#1A120A,#080503)" }} />
      <div style={{ position: "absolute", left: 0, top: 756, width: "100%", height: 6, background: "rgba(255,220,160,0.14)", filter: "blur(2px)" }} />

      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + breathe})`, transformOrigin: "50% 60%" }}>
        {/* 双手 */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="hand-rough" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="5" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <g filter="url(#hand-rough)" fill={ink} stroke={ink} strokeLinecap="round">
            {/* 左掌 */}
            <ellipse cx={700} cy={740} rx={158} ry={92} transform="rotate(-18 700 740)" />
            {/* 左手四指 */}
            <path d="M600 660 C600 590 610 550 620 520" strokeWidth={46} fill="none" />
            <path d="M680 640 C684 560 692 516 700 484" strokeWidth={47} fill="none" />
            <path d="M760 646 C768 570 776 530 786 500" strokeWidth={46} fill="none" />
            <path d="M832 664 C844 600 856 562 868 538" strokeWidth={42} fill="none" />
            {/* 左拇指 */}
            <path d="M556 740 C520 700 500 670 492 640" strokeWidth={54} fill="none" />
            {/* 右掌 */}
            <ellipse cx={1220} cy={740} rx={158} ry={92} transform="rotate(18 1220 740)" />
            {/* 右手四指 */}
            <path d="M1320 660 C1320 590 1310 550 1300 520" strokeWidth={46} fill="none" />
            <path d="M1240 640 C1236 560 1228 516 1220 484" strokeWidth={47} fill="none" />
            <path d="M1160 646 C1152 570 1144 530 1134 500" strokeWidth={46} fill="none" />
            <path d="M1088 664 C1076 600 1064 562 1052 538" strokeWidth={42} fill="none" />
            {/* 右拇指 */}
            <path d="M1364 740 C1400 700 1420 670 1428 640" strokeWidth={54} fill="none" />
          </g>
          {/* 手指逆光边 */}
          <g fill="none" stroke={glow} strokeWidth={2} opacity={0.34} strokeLinecap="round" filter="url(#hand-rough)">
            <path d="M600 660 C600 590 610 550 620 520" />
            <path d="M680 640 C684 560 692 516 700 484" />
            <path d="M760 646 C768 570 776 530 786 500" />
            <path d="M832 664 C844 600 856 562 868 538" />
            <path d="M1320 660 C1320 590 1310 550 1300 520" />
            <path d="M1240 640 C1236 560 1228 516 1220 484" />
            <path d="M1160 646 C1152 570 1144 530 1134 500" />
            <path d="M1088 664 C1076 600 1064 562 1052 538" />
          </g>
          {/* 掌心物件 */}
          {item === "letter" ? (
            <g>
              <rect x={820} y={640} width={280} height={190} fill="#D9C7A4" transform="rotate(-3 960 735)" />
              {Array.from({ length: 6 }).map((_, i) => (
                <rect key={i} x={846} y={670 + i * 24} width={228 - rand(i, 2) * 50} height={2} fill="rgba(70,52,32,0.4)" />
              ))}
              <rect x={820} y={640} width={280} height={190} fill="none" stroke="rgba(70,52,32,0.35)" strokeWidth={1.5} transform="rotate(-3 960 735)" />
            </g>
          ) : item === "bread" ? (
            <g>
              <ellipse cx={960} cy={724} rx={132} ry={86} fill="#D98B3A" />
              <ellipse cx={960} cy={712} rx={120} ry={72} fill="#E8A64C" />
              <path d="M880 700 C920 676 1000 676 1040 700" fill="none" stroke="#FFE2B0" strokeWidth={3} opacity={0.6} />
              <path d="M900 724 C940 704 990 704 1024 724" fill="none" stroke="#FFE2B0" strokeWidth={2.4} opacity={0.45} />
            </g>
          ) : (
            <g>
              <ellipse cx={960} cy={720} rx={70} ry={60} fill="rgba(255,226,170,0.9)" filter="blur(4px)" />
              <ellipse cx={960} cy={720} rx={26} ry={22} fill="#FFF8E8" />
            </g>
          )}
        </svg>
        {/* 尘埃 */}
        {Array.from({ length: 40 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 500 + rand(i, 3) * 900,
              top: ((rand(i, 4) * 500 + f * 0.3) % 500) + 380,
              width: 1.4 + rand(i, 5) * 2,
              height: 1.4 + rand(i, 5) * 2,
              borderRadius: "50%",
              background: "#FFE8C0",
              opacity: 0.18 + rand(i, 6) * 0.35,
            }}
          />
        ))}
      </div>
      {/* 暗角 */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 34%, rgba(0,0,0,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ---------------- 2. 拉长的影子 ---------------- */
export const LongShadow: React.FC<{
  f: number;
  ground?: string;
  sky?: [string, string];
  ink?: string;
  personX?: number;
  lightX?: number;
}> = ({ f, ground = "#1E282E", sky = ["#46596A", "#1A242C"], ink = "#030405", personX = 330, lightX = 1650 }) => {
  const sway = Math.sin(f / 90) * 4;
  return (
    <AbsoluteFill style={{ background: sky[1] }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${sky[0]} 0%, ${sky[1]} 72%, #040506 100%)` }} />
      {/* 地面 */}
      <div style={{ position: "absolute", left: 0, top: 720, width: "100%", height: 360, background: `linear-gradient(180deg, ${ground} 0%, #050708 100%)` }} />
      {/* 光池 */}
      <div style={{ position: "absolute", left: lightX - 320, top: 660, width: 640, height: 300, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,220,170,0.26) 0%, transparent 70%)", filter: "blur(26px)" }} />
      {/* 拉长的影子：从人脚下向右上延伸 */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="shadow-g" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000" stopOpacity="0.95" />
            <stop offset="70%" stopColor="#000" stopOpacity="0.55" />
            <stop offset="100%" stopColor={ink} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`M${personX - 34} 742 C${personX + 180} 726 ${personX + 520} 700 ${personX + 860 + sway} 664 L${personX + 900 + sway} 700 C${personX + 540} 736 ${personX + 200} 764 ${personX - 26} 774 Z`}
          fill="url(#shadow-g)"
          filter="blur(3px)"
        />
        {/* 人的影子（短） */}
        <ellipse cx={personX} cy={760} rx={58} ry={14} fill={ink} opacity={0.65} filter="blur(4px)" />
      </svg>
      {/* 人物：完整背影，立在画面左侧 */}
      <BackFigure x={personX} y={772} scale={0.62} ink={ink} rim="#D8B47A" />
      {/* 暖光晕 */}
      <div style={{ position: "absolute", left: lightX - 60, top: 560, width: 120, height: 120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,240,200,0.9) 0%, rgba(255,200,120,0.3) 40%, transparent 72%)", filter: "blur(3px)" }} />
      {/* 颗粒感尘埃 */}
      {Array.from({ length: 50 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 200 + rand(i, 9) * 1500, top: (rand(i, 10) * 600 + f * 0.2) % 600 + 300, width: 1.6, height: 1.6, borderRadius: "50%", background: "#FFE8C0", opacity: 0.14 + rand(i, 11) * 0.3 }} />
      ))}
    </AbsoluteFill>
  );
};

/* ---------------- 3. 背影 ---------------- */
export const BackFigure: React.FC<{
  x: number;
  y: number;
  scale?: number;
  ink?: string;
  rim?: string;
  opacity?: number;
  lean?: number;
}> = ({ x, y, scale = 1, ink = "#040506", rim = "#E8C07A", opacity = 1, lean = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: x - 100 * scale,
      top: y - 400 * scale,
      width: 200 * scale,
      height: 400 * scale,
      opacity,
      transform: `rotate(${lean}deg)`,
      transformOrigin: "50% 100%",
    }}
  >
    <svg width="100%" height="100%" viewBox="0 0 200 400" style={{ overflow: "visible" }}>
      <defs>
        <filter id={`bf-rim-${Math.round(x)}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      {/* 背影：后脑勺 + 肩 + 大衣 */}
      <g filter={`url(#bf-rim-${Math.round(x)})`} fill="none" stroke={rim} strokeWidth={7} opacity={0.18}>
        <ellipse cx={100} cy={52} rx={26} ry={31} />
        <path d="M100 84 C132 84 156 102 162 132 L170 240 C172 292 170 336 166 372 L34 372 C30 336 28 292 30 240 L38 132 C44 102 68 84 100 84 Z" />
      </g>
      <ellipse cx={100} cy={52} rx={26} ry={31} fill={ink} />
      <path d="M100 84 C132 84 156 102 162 132 L170 240 C172 292 170 336 166 372 L34 372 C30 336 28 292 30 240 L38 132 C44 102 68 84 100 84 Z" fill={ink} />
      {/* 后脑勺发的光 */}
      <ellipse cx={100} cy={44} rx={22} ry={12} fill={rim} opacity={0.12} />
      {/* 衣褶 */}
      <path d="M78 130 L74 360 M122 130 L126 360 M100 140 L100 358" stroke={rim} strokeWidth={1} opacity={0.07} />
    </svg>
  </div>
);