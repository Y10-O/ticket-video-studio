import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ShadowFigure } from "./ShadowTheatre";
import { FilmLook } from "./FilmLook";

/* ============================================================
   ToneStudy · 基调系统
   同一构图（地平线 + 雾 + 小人物 + 一个光点物件）
   跑 6 种主基调，证明画面不必全黑
   ============================================================ */

export type ToneKey = "night" | "classroom" | "dusk" | "ivory" | "coffee" | "moon" | "dawn";

export type Tone = {
  name: string;
  sky: [string, string, string];
  fog: string;
  ground: [string, string];
  ink: string;
  rim: string;
  accent: string;
  accentGlow: string;
  caption: string;
  vignette: number;
  grain: number;
};

export const TONES: Record<ToneKey, Tone> = {
  // 夜黑：冷蓝夜空 + 暖金唯一光源
  night: {
    name: "夜黑",
    sky: ["#04070C", "#0A1420", "#050A10"],
    fog: "rgba(120,160,190,0.10)",
    ground: ["#04070A", "#010203"],
    ink: "#020304",
    rim: "#C8A46A",
    accent: "#F0B45E",
    accentGlow: "rgba(240,180,94,0.38)",
    caption: "#EDEAE2",
    vignette: 0.62,
    grain: 0.06,
  },
  // 暖教室：米黄墙 + 下午光
  classroom: {
    name: "暖教室",
    sky: ["#E9DDC6", "#DCCBA9", "#B9A27C"],
    fog: "rgba(255,244,214,0.22)",
    ground: ["#8E7652", "#5B4931"],
    ink: "#2A1D12",
    rim: "#8A5E2A",
    accent: "#C26B2E",
    accentGlow: "rgba(194,107,46,0.30)",
    caption: "#2B2118",
    vignette: 0.34,
    grain: 0.05,
  },
  // 黄昏：橙紫过渡
  dusk: {
    name: "黄昏",
    sky: ["#F2B07A", "#C97F86", "#5E4A73"],
    fog: "rgba(255,206,170,0.18)",
    ground: ["#3B2A3E", "#17101C"],
    ink: "#180F16",
    rim: "#E8A56C",
    accent: "#FFC97A",
    accentGlow: "rgba(255,201,122,0.36)",
    caption: "#FFF3E6",
    vignette: 0.46,
    grain: 0.055,
  },
  // 米白：纸感，墨色剪影
  ivory: {
    name: "米白",
    sky: ["#F7F2E6", "#EFE6D4", "#D9CBB2"],
    fog: "rgba(255,255,255,0.30)",
    ground: ["#C9BBA2", "#9A8B70"],
    ink: "#20201C",
    rim: "#6E6552",
    accent: "#B4553A",
    accentGlow: "rgba(180,85,58,0.26)",
    caption: "#22221E",
    vignette: 0.28,
    grain: 0.07,
  },
  // 咖啡：深棕暖室
  coffee: {
    name: "咖啡",
    sky: ["#3A2A20", "#2A1E18", "#17110E"],
    fog: "rgba(210,160,110,0.10)",
    ground: ["#140F0C", "#070504"],
    ink: "#0A0705",
    rim: "#C08A4E",
    accent: "#E8B06A",
    accentGlow: "rgba(232,176,106,0.36)",
    caption: "#F1E6D4",
    vignette: 0.58,
    grain: 0.06,
  },
  // 月白：冷灰蓝，清冷
  moon: {
    name: "月白",
    sky: ["#DDE6EA", "#C2D0D8", "#8C9DA8"],
    fog: "rgba(240,248,255,0.26)",
    ground: ["#7B8B96", "#4A5760"],
    ink: "#1A2228",
    rim: "#6F8FA0",
    accent: "#3E7C96",
    accentGlow: "rgba(62,124,150,0.28)",
    caption: "#1B252B",
    vignette: 0.32,
    grain: 0.06,
  },
  // 黎明：淡青粉
  dawn: {
    name: "黎明",
    sky: ["#F6DCC8", "#D9C2CE", "#8E9DBB"],
    fog: "rgba(255,236,220,0.22)",
    ground: ["#6E738C", "#3C4053"],
    ink: "#2A2A36",
    rim: "#C99A8A",
    accent: "#E8A86A",
    accentGlow: "rgba(232,168,106,0.30)",
    caption: "#2C2C38",
    vignette: 0.38,
    grain: 0.06,
  },
};

const R = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + 311.7 + s * 43.7) * 43758.5453;
  return x - Math.floor(x);
};

/* 光点物件：灯笼 */
const Lantern: React.FC<{ f: number; x: number; y: number; s: number; t: Tone }> = ({ f, x, y, s, t }) => {
  const pulse = 0.9 + 0.1 * Math.sin(f / 24);
  return (
    <div style={{ position: "absolute", left: x - 90 * s, top: y - 130 * s, width: 180 * s, height: 200 * s }}>
      <div
        style={{
          position: "absolute",
          left: -60 * s,
          top: -40 * s,
          width: 300 * s,
          height: 300 * s,
          background: `radial-gradient(circle, ${t.accentGlow} 0%, transparent 68%)`,
          filter: "blur(16px)",
          opacity: pulse,
          mixBlendMode: "screen",
        }}
      />
      <svg width="100%" height="100%" viewBox="0 0 180 200" style={{ overflow: "visible" }}>
        {/* 立柱：从灯底落地，避免悬空 */}
        <line x1={90} y1={180} x2={90} y2={330} stroke={t.ink} strokeWidth={4} opacity={0.55} />
        <ellipse cx={90} cy={330} rx={26} ry={6} fill={t.ink} opacity={0.35} />
        <line x1={90} y1={0} x2={90} y2={38} stroke={t.ink} strokeWidth={3} opacity={0.55} />
        <path d="M54 44 L126 44 L118 140 L62 140 Z" fill={t.accent} opacity={0.92} />
        <path d="M54 44 L126 44 L118 140 L62 140 Z" fill="none" stroke={t.ink} strokeWidth={1.6} opacity={0.28} />
        <path d="M62 140 L118 140 L110 154 L70 154 Z" fill={t.ink} opacity={0.85} />
        <path d="M70 44 L110 44 L104 140 L76 140 Z" fill="#FFF6E0" opacity={0.55} />
        <line x1={90} y1={44} x2={90} y2={140} stroke={t.ink} strokeWidth={1.6} opacity={0.35} />
        <line x1={76} y1={44} x2={78} y2={140} stroke={t.ink} strokeWidth={1} opacity={0.25} />
        <line x1={104} y1={44} x2={102} y2={140} stroke={t.ink} strokeWidth={1} opacity={0.25} />
        <path d="M90 154 L90 176" stroke={t.ink} strokeWidth={2.4} opacity={0.6} />
        <circle cx={90} cy={180} r={5} fill={t.ink} opacity={0.7} />
      </svg>
    </div>
  );
};

/* 单个基调场景：内部按 1920x1080 设计 */
export const ToneScene: React.FC<{ f: number; t: Tone; horizon?: number }> = ({ f, t, horizon = 660 }) => {
  const drift = Math.sin(f / 170) * 26;
  return (
    <AbsoluteFill style={{ background: t.sky[2] }}>
      <AbsoluteFill
        style={{ background: `linear-gradient(180deg, ${t.sky[0]} 0%, ${t.sky[1]} 46%, ${t.sky[2]} 100%)` }}
      />
      {/* 雾带 */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: -200,
            top: horizon - 190 + i * 46,
            width: 2320,
            height: 240,
            background: `radial-gradient(ellipse 50% 50% at ${44 + i * 8}% 50%, ${t.fog} 0%, transparent 72%)`,
            filter: "blur(26px)",
            transform: `translateX(${drift * (i + 1) * 0.5}px)`,
          }}
        />
      ))}
      {/* 山脊 */}
      <svg width={1920} height={260} style={{ position: "absolute", left: 0, top: horizon - 120 }}>
        <path
          d={`M0 ${120} C 180 ${92} 300 ${150} 470 ${128} C 640 ${106} 760 ${70} 930 ${96} C 1100 ${122} 1210 ${150} 1390 ${118} C 1540 ${92} 1700 ${120} 1920 ${88} L1920 260 L0 260 Z`}
          fill={t.ground[0]}
          opacity={0.92}
        />
        <path
          d={`M0 ${120} C 180 ${92} 300 ${150} 470 ${128} C 640 ${106} 760 ${70} 930 ${96} C 1100 ${122} 1210 ${150} 1390 ${118} C 1540 ${92} 1700 ${120} 1920 ${88}`}
          fill="none"
          stroke={t.accent}
          strokeWidth={1.6}
          opacity={0.16}
        />
      </svg>
      {/* 地面 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: horizon + 40,
          width: "100%",
          height: 1080 - horizon - 40,
          background: `linear-gradient(180deg, ${t.ground[0]} 0%, ${t.ground[1]} 100%)`,
        }}
      />
      {/* 地平线微光 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: horizon - 3,
          width: "100%",
          height: 5,
          background: `linear-gradient(90deg, transparent, ${t.accent}66, transparent)`,
          filter: "blur(2px)",
        }}
      />
      {/* 草 */}
      <svg width={1920} height={440} style={{ position: "absolute", left: 0, top: horizon - 30 }}>
        {Array.from({ length: 260 }).map((_, i) => {
          const layer = i % 3;
          const x = R(i, 1) * 1920;
          const h = (10 + R(i, 2) * 26) * (1 + layer * 0.9);
          const lean = (R(i, 3) - 0.5) * 30 * (1 + layer * 0.4);
          const y = 34 + layer * 54 + R(i, 4) * 56;
          return (
            <path
              key={i}
              d={`M${x} ${y} Q${x + lean * 0.35} ${y - h * 0.62} ${x + lean} ${y - h}`}
              stroke={t.ink}
              strokeWidth={(1.2 + R(i, 5) * 1.2) * (1 + layer * 0.55)}
              fill="none"
              opacity={(0.18 + R(i, 6) * 0.22) * (1 - layer * 0.12)}
            />
          );
        })}
      </svg>
      {/* 前景虚化带 */}
      <div style={{ position: "absolute", left: 0, top: 980, width: "100%", height: 100, background: `linear-gradient(180deg, transparent 0%, ${t.ground[1]} 78%)`, filter: "blur(6px)" }} />
      {/* 人物 */}
      <div
        style={{
          position: "absolute",
          left: 560 - 70,
          top: horizon + 86,
          width: 140,
          height: 18,
          borderRadius: "50%",
          background: t.ink,
          opacity: 0.45,
          filter: "blur(5px)",
        }}
      />
      <ShadowFigure x={560} y={horizon + 96} scale={0.52} pose="stand" rim={t.rim} lean={1.5} breathe={Math.sin(f / 44)} />
      {/* 灯笼 */}
      <Lantern f={f} x={1310} y={horizon - 96} s={1.15} t={t} />
      {/* 字幕 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 938,
          width: "100%",
          textAlign: "center",
          fontFamily: 'NotoSerifSC, "Songti SC", SimSun, serif',
          fontSize: 40,
          letterSpacing: 2,
          color: t.caption,
          opacity: 0.92,
        }}
      >
        他提着一盏灯，走了很远的路。
      </div>
      {/* 暗角 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 44%, transparent 36%, rgba(0,0,0,${t.vignette}) 100%)`,
        }}
      />
      {/* 颗粒 */}
      <AbsoluteFill style={{ opacity: t.grain, mixBlendMode: "overlay" }}>
        <svg width="100%" height="100%">
          <filter id={`tone-grain-${f % 5}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" seed={(f % 5) + 1} />
          </filter>
          <rect width="100%" height="100%" filter={`url(#tone-grain-${f % 5})`} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 六宫格总览 */
export const ToneSheet: React.FC<{ f: number; keys?: ToneKey[] }> = ({ f, keys = ["night", "classroom", "dusk", "ivory", "coffee", "moon"] }) => {
  const cw = 640;
  const ch = 540;
  return (
    <AbsoluteFill style={{ background: "#0A0A0A" }}>
      {keys.map((k, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: col * cw + 4,
              top: row * ch + 4,
              width: cw - 8,
              height: ch - 8,
              overflow: "hidden",
              borderRadius: 4,
            }}
          >
            <div style={{ width: 1920, height: 1080, transform: "scale(0.5)", transformOrigin: "0 0", marginLeft: -160 }}>
              <FilmLook
                bloom={0.26}
                halation={0.13}
                paper={0.12}
                grain={0.06}
                vignette={TONES[k].vignette * 0.7}
                warm={0}
                brightness={1.02}
              >
                <ToneScene f={f} t={TONES[k]} />
              </FilmLook>
            </div>
            <div
              style={{
                position: "absolute",
                left: 14,
                top: 12,
                fontFamily: "Consolas, monospace",
                fontSize: 15,
                letterSpacing: 3,
                color: TONES[k].caption,
                opacity: 0.75,
              }}
            >
              {TONES[k].name}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};