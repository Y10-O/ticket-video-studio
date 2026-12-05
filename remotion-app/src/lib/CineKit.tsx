import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ShadowFigure } from "./ShadowTheatre";
import { FilmGrain } from "./RefinedFX";

/* ============================================================
   CineKit · 文学影像「剖开的房子」世界
   一个世界：同一栋房子的剖面 / 房间
   一个色锚点：墨蓝黑 + 一盏暖灯，只给苹果红色
   ============================================================ */

export const CP = {
  ink: "#03060A",
  wall: "#0A1117",
  wall2: "#111A21",
  slab: "#1C262D",
  slabHi: "#3A4750",
  warm: "#F0B45E",
  warmHi: "#FFE0A6",
  warmDeep: "#8A5A24",
  red: "#C8402E",
  redHi: "#E8664C",
  cream: "#F1E7D4",
  dim: "#9AA6AE",
  blue: "#6E90A8",
  paper: "#E7DCC6",
  paperInk: "#241E18",
};

export type CToneKey = "night" | "dawn" | "coffee" | "moon" | "dusk" | "ivory" | "classroom";

export type CTone = {
  key: CToneKey;
  sky: [string, string, string];
  wall: [string, string];
  floor: [string, string];
  fog: string;
  light: boolean;
  caption: string;
  glow: string;
};

export const CTONES: Record<CToneKey, CTone> = {
  night: {
    key: "night",
    sky: ["#04070C", "#0A131B", "#05080C"],
    wall: ["#0C151C", "#060B10"],
    floor: ["#0B1217", "#030607"],
    fog: "rgba(120,160,190,0.09)",
    light: false,
    caption: "#EDE7DA",
    glow: "rgba(240,180,94,0.34)",
  },
  dawn: {
    key: "dawn",
    sky: ["#1A2530", "#3A4A56", "#121A22"],
    wall: ["#22303A", "#0D151B"],
    floor: ["#18232A", "#080D11"],
    fog: "rgba(220,210,200,0.10)",
    light: false,
    caption: "#F3E9DA",
    glow: "rgba(255,196,128,0.40)",
  },
  coffee: {
    key: "coffee",
    sky: ["#17100C", "#2A1B13", "#0B0705"],
    wall: ["#2A1B13", "#100A07"],
    floor: ["#180F0A", "#070403"],
    fog: "rgba(220,170,120,0.09)",
    light: false,
    caption: "#F4E6D2",
    glow: "rgba(240,180,110,0.36)",
  },
  moon: {
    key: "moon",
    sky: ["#141E25", "#27343C", "#0B1115"],
    wall: ["#1E2A31", "#0A1014"],
    floor: ["#141D23", "#05090C"],
    fog: "rgba(210,235,245,0.09)",
    light: false,
    caption: "#E9F1F4",
    glow: "rgba(180,215,230,0.30)",
  },
  dusk: {
    key: "dusk",
    sky: ["#2B1A18", "#5A2F28", "#140C0B"],
    wall: ["#38221C", "#140C09"],
    floor: ["#1E120E", "#080504"],
    fog: "rgba(255,190,150,0.10)",
    light: false,
    caption: "#F7E9D8",
    glow: "rgba(255,180,110,0.42)",
  },
  ivory: {
    key: "ivory",
    sky: ["#E9DFCA", "#DCCFB5", "#C9B99B"],
    wall: ["#E2D6BE", "#CBBBA0"],
    floor: ["#C4B295", "#9C8A6E"],
    fog: "rgba(255,255,255,0.25)",
    light: true,
    caption: "#241E18",
    glow: "rgba(170,90,50,0.24)",
  },
  classroom: {
    key: "classroom",
    sky: ["#E4D5B8", "#D2BE98", "#A88F6A"],
    wall: ["#D8C6A6", "#B49B77"],
    floor: ["#A78B63", "#6E5639"],
    fog: "rgba(255,244,214,0.22)",
    light: true,
    caption: "#2A2118",
    glow: "rgba(194,107,46,0.28)",
  },
};

/* ---------------- 背景 ---------------- */
export const CineBg: React.FC<{ tone?: CToneKey; children?: React.ReactNode }> = ({
  tone = "night",
  children,
}) => {
  const t = CTONES[tone] ?? CTONES.night;
  return (
    <AbsoluteFill style={{ background: t.sky[2] }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${t.sky[0]} 0%, ${t.sky[1]} 52%, ${t.sky[2]} 100%)` }} />
      {children}
      <AbsoluteFill
        style={{
          background: `linear-gradient(0deg, ${t.fog} 0%, transparent 38%), radial-gradient(ellipse 80% 40% at 50% 76%, ${t.fog} 0%, transparent 70%)`,
          mixBlendMode: t.light ? "multiply" : "screen",
          opacity: 0.8,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- 房间：剖面墙 + 楼板 + 窗/门 ---------------- */
export const RoomStage: React.FC<{
  tone?: CToneKey;
  floorY?: number;
  left?: number;
  top?: number;
  right?: number;
  bottom?: number;
  window?: { x: number; y: number; w: number; h: number; lit?: boolean; dawn?: boolean };
  door?: { x: number; w: number; h: number; open?: number };
  children?: React.ReactNode;
}> = ({ tone = "night", floorY = 800, left = 0, top = 0, right = 0, bottom = 0, window, door, children }) => {
  const t = CTONES[tone] ?? CTONES.night;
  const f = useCurrentFrame();
  const breathe = 1 + 0.012 * Math.sin(f / 40);
  return (
    <AbsoluteFill style={{ background: t.sky[2] }}>
      <AbsoluteFill
        style={{
          left,
          top,
          right,
          bottom,
          background: `linear-gradient(180deg, ${t.wall[0]} 0%, ${t.wall[1]} 100%)`,
        }}
      >
        <AbsoluteFill
          style={{
            opacity: t.light ? 0.12 : 0.18,
            backgroundImage: `repeating-linear-gradient(90deg, ${t.wall[0]} 0px, ${t.wall[0]} 46px, ${t.wall[1]} 47px, ${t.wall[1]} 49px)`,
            maskImage: "linear-gradient(180deg, #000 0%, #000 70%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 70%, transparent 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: floorY,
            bottom: 0,
            background: `linear-gradient(180deg, ${t.floor[0]} 0%, ${t.floor[1]} 100%)`,
          }}
        />
        <div style={{ position: "absolute", left: 0, right: 0, top: floorY - 2, height: 2, background: t.light ? "rgba(90,70,45,0.35)" : "rgba(240,180,94,0.20)" }} />
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }} preserveAspectRatio="none">
          {Array.from({ length: 8 }).map((_, i) => (
            <line
              key={i}
              x1={i * 260 - 80}
              y1={floorY}
              x2={i * 340 - 200}
              y2={1080}
              stroke={t.light ? "rgba(70,50,30,0.10)" : "rgba(240,180,94,0.045)"}
              strokeWidth={1.2}
            />
          ))}
        </svg>
        {window ? <CineWindow {...window} tone={tone} /> : null}
        {door ? <CineDoor {...door} tone={tone} /> : null}
        {children}
        <div style={{ position: "absolute", left: 0, top: 0, width: 16, bottom: 0, background: "linear-gradient(90deg, #2A343B 0%, #121A20 58%, transparent 100%)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: "100%", background: "rgba(255,230,190,0.22)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 12, background: "linear-gradient(180deg, #2A343B 0%, #121A20 100%)" }} />
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 52% 46% at 70% 30%, ${t.glow} 0%, transparent 62%)`,
            mixBlendMode: "screen",
            opacity: 0.9 * breathe,
            transform: `scale(${breathe})`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- 窗 ---------------- */
export const CineWindow: React.FC<{
  x: number; y: number; w: number; h: number; lit?: boolean; dawn?: boolean; tone?: CToneKey;
}> = ({ x, y, w, h, lit = false, dawn = false, tone = "night" }) => {
  const f = useCurrentFrame();
  const t = CTONES[tone] ?? CTONES.night;
  const glass = lit
    ? "linear-gradient(180deg, #FFE2AE 0%, #E8A85A 62%, #8A5A24 100%)"
    : dawn
      ? "linear-gradient(180deg, #4E6474 0%, #2A3946 58%, #131C24 100%)"
      : "linear-gradient(180deg, #16232E 0%, #0A1219 62%, #05090D 100%)";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, background: glass, border: `6px solid ${lit ? "#5A3A18" : "#1B252C"}`, boxShadow: lit ? `0 0 60px 10px ${t.glow}` : "none" }} />
      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 4, background: lit ? "rgba(80,50,20,0.85)" : "rgba(12,18,22,0.9)" }} />
      <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 4, background: lit ? "rgba(80,50,20,0.85)" : "rgba(12,18,22,0.9)" }} />
      {!lit ? (
        <svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
          <path d={`M0 ${h * 0.72} L${w * 0.18} ${h * 0.6} L${w * 0.34} ${h * 0.7} L${w * 0.5} ${h * 0.52} L${w * 0.68} ${h * 0.66} L${w * 0.84} ${h * 0.58} L${w} ${h * 0.7}`} fill="none" stroke="#35505F" strokeWidth="2" />
          <circle cx={w * 0.78} cy={h * 0.22} r={Math.min(w, h) * 0.06} fill="#C9DCE4" opacity="0.6" />
        </svg>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: -w * 0.4,
          top: h * 0.2,
          width: w * 1.8,
          height: h * 1.4,
          background: `radial-gradient(ellipse at 50% 40%, ${lit ? "rgba(255,220,160,0.28)" : "rgba(120,160,190,0.10)"} 0%, transparent 66%)`,
          filter: "blur(18px)",
          mixBlendMode: "screen",
          opacity: 0.9 + 0.1 * Math.sin(f / 30),
        }}
      />
    </div>
  );
};

/* ---------------- 门 ---------------- */
export const CineDoor: React.FC<{
  x: number; w: number; h: number; open?: number; tone?: CToneKey;
}> = ({ x, w, h, open = 0, tone = "night" }) => {
  const f = useCurrentFrame();
  const gap = 2 + open * 10;
  const flick = 1 + 0.04 * Math.sin(f / 6.3) + 0.02 * Math.sin(f / 2.1);
  return (
    <div style={{ position: "absolute", left: x, top: 1080 - h, width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, background: "#020405" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w * 0.62, height: "100%", background: "linear-gradient(90deg, #070B0D 0%, #050809 62%, #030506 100%)", boxShadow: "inset -3px 0 10px rgba(0,0,0,0.9)" }} />
      <div style={{ position: "absolute", left: w * 0.62, top: 0, width: gap, height: "100%", background: `linear-gradient(180deg, ${CP.warmHi} 0%, ${CP.warm} 50%, ${CP.warmDeep} 100%)`, opacity: Math.min(1, 0.9 * flick), boxShadow: `0 0 22px 7px rgba(242,196,107,0.5)` }} />
      <div style={{ position: "absolute", left: w * 0.62, top: 0, width: 260, height: "100%", background: `linear-gradient(90deg, rgba(242,196,107,0.16) 0%, rgba(242,196,107,0.04) 40%, transparent 82%)`, filter: "blur(28px)", mixBlendMode: "screen", opacity: 0.9 * flick }} />
      <div style={{ position: "absolute", left: w * 0.62 + gap + 6, top: h * 0.46, width: 10, height: 10, borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, ${CP.warmHi}, ${CP.warmDeep} 65%, #4A2E12)`, boxShadow: `0 0 10px rgba(242,196,107,0.6)` }} />
    </div>
  );
};

/* ---------------- 吊灯 / 台灯 ---------------- */
export const CineLamp: React.FC<{ x: number; y: number; r?: number; tone?: CToneKey; hang?: boolean }> = ({ x, y, r = 90, tone = "night", hang = true }) => {
  const f = useCurrentFrame();
  const t = CTONES[tone] ?? CTONES.night;
  const flick = 1 + 0.035 * Math.sin(f / 5.7) + 0.02 * Math.sin(f / 2.2);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      {hang ? <div style={{ position: "absolute", left: -1, top: -y - 20, width: 2, height: y - r + 20, background: "rgba(242,196,107,0.32)" }} /> : null}
      <div
        style={{
          position: "absolute",
          left: -r,
          top: -r * 0.42,
          width: r * 2,
          height: r * 0.85,
          borderRadius: "50% 50% 40% 40% / 78% 78% 22% 22%",
          background: "linear-gradient(180deg, #120C06 0%, #1B1108 64%, #2E1C0C 90%, #4A2E12 100%)",
          borderBottom: "2px solid rgba(255,226,170,0.55)",
          boxShadow: `0 10px 42px 10px ${t.glow}, inset 0 -14px 24px rgba(242,196,107,0.26)`,
        }}
      />
      <div style={{ position: "absolute", left: -r * 0.3, top: r * 0.02, width: r * 0.6, height: r * 0.4, borderRadius: "50%", background: `radial-gradient(ellipse at 50% 20%, #FFFDF2 0%, ${CP.warmHi} 30%, rgba(242,196,107,0) 72%)`, opacity: Math.min(1, flick), filter: "blur(3px)" }} />
      {hang ? (
        <div
          style={{
            position: "absolute",
            left: -r * 2.6,
            top: r * 0.4,
            width: r * 5.2,
            height: 780,
            clipPath: "polygon(40% 0%, 60% 0%, 100% 100%, 0% 100%)",
            background: `linear-gradient(180deg, rgba(242,196,107,0.14) 0%, rgba(242,196,107,0.04) 46%, transparent 92%)`,
            filter: "blur(38px)",
            mixBlendMode: "screen",
            opacity: 0.75,
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            left: -r * 3.2,
            top: r * 0.5,
            width: r * 6.4,
            height: r * 4.2,
            background: `radial-gradient(ellipse at 50% 0%, rgba(242,196,107,0.22) 0%, transparent 68%)`,
            filter: "blur(24px)",
            mixBlendMode: "screen",
            opacity: 0.85,
          }}
        />
      )}
    </div>
  );
};

/* ---------------- 人物 ---------------- */
export const Fig: React.FC<{
  x: number; y: number; scale?: number; pose?: "stand" | "reach" | "bow" | "hold" | "child" | "woman";
  rim?: string; opacity?: number; lean?: number; breathe?: number; flip?: boolean;
}> = ({ x, y, scale = 0.5, pose = "stand", rim = "rgba(240,180,94,0.55)", opacity = 1, lean = 0, breathe = 0, flip = false }) => (
  <ShadowFigure x={x} y={y} scale={scale} pose={pose} rim={rim} opacity={opacity} lean={lean} breathe={breathe} flip={flip} />
);

/* ---------------- 桌子 / 椅子 / 床 / 箱子 ---------------- */
export const Chair: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string }> = ({ x, y, s = 1, rot = 0, color = "#05080A" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg)`, transformOrigin: "50% 100%" }}>
    <svg width={150 * s} height={260 * s} viewBox="0 0 150 260" style={{ position: "absolute", left: -75 * s, top: -260 * s, overflow: "visible" }}>
      <path d="M26 10 L124 10 L112 140 L38 140 Z" fill={color} />
      <path d="M50 20 L48 132 M74 18 L73 134 M98 16 L99 136" stroke="rgba(240,180,94,0.12)" strokeWidth={2.4} />
      <path d="M30 14 L120 14" stroke="rgba(240,180,94,0.20)" strokeWidth={2} />
      <path d="M22 140 L128 140 L120 164 L30 164 Z" fill={color} />
      <path d="M38 164 L42 254" stroke={color} strokeWidth={9} strokeLinecap="round" />
      <path d="M112 164 L108 254" stroke={color} strokeWidth={9} strokeLinecap="round" />
      <path d="M34 140 L116 140" stroke="rgba(240,180,94,0.16)" strokeWidth={1.6} />
    </svg>
  </div>
);

export const Table: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string }> = ({ x, y, w = 560, h = 28, color = "#06090B" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
    <div style={{ position: "absolute", left: -w / 2, top: -h / 2, width: w, height: h, background: color, boxShadow: "0 6px 0 rgba(0,0,0,0.5)" }} />
    <div style={{ position: "absolute", left: -w / 2 + 24, top: 0, width: w - 48, height: 2, background: "rgba(240,180,94,0.24)" }} />
    <div style={{ position: "absolute", left: -w / 2 + 52, top: 0, width: 14, height: 180, background: color }} />
    <div style={{ position: "absolute", left: w / 2 - 66, top: 0, width: 14, height: 180, background: color }} />
  </div>
);

export const Bed: React.FC<{ x: number; y: number; w?: number; s?: number; lit?: boolean }> = ({ x, y, w = 300, s = 1, lit = false }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
    <svg width={w * s} height={220 * s} viewBox="0 0 300 220" style={{ position: "absolute", left: (-w * s) / 2, top: -220 * s, overflow: "visible" }}>
      <rect x="12" y="96" width="276" height="72" rx="10" fill="#06090B" />
      <rect x="12" y="96" width="276" height="10" fill="rgba(240,180,94,0.18)" />
      <path d="M40 100 C70 62 112 54 160 60 C210 66 248 84 262 100 Z" fill={lit ? "#2A2118" : "#0B1115"} />
      <path d="M40 100 C72 66 110 58 156 63" fill="none" stroke="rgba(240,180,94,0.24)" strokeWidth={1.6} />
      <path d="M26 168 L22 214" stroke="#05080A" strokeWidth={9} />
      <path d="M274 168 L278 214" stroke="#05080A" strokeWidth={9} />
      <path d="M8 96 L8 22 C8 16 12 12 18 12 L34 12 L34 96 Z" fill="#05080A" />
    </svg>
  </div>
);

export const Crate: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number; s?: number }> = ({ x, y, w = 160, h = 120, rot = 0, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg)`, transformOrigin: "50% 100%" }}>
    <svg width={w * s} height={h * s} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: (-w * s) / 2, top: -h * s, overflow: "visible" }}>
      <rect x="2" y="2" width={w - 4} height={h - 4} fill="#070B0D" stroke="#1C262D" strokeWidth="2" />
      <path d={`M2 2 L${w - 2} ${h - 2} M${w - 2} 2 L2 ${h - 2}`} stroke="#1C262D" strokeWidth="2" />
      <path d={`M2 2 L${w - 2} 2`} stroke="rgba(240,180,94,0.22)" strokeWidth="1.4" />
    </svg>
  </div>
);

/* ---------------- 苹果 ---------------- */
export const Apple: React.FC<{ x: number; y: number; s?: number; rot?: number; opacity?: number; core?: boolean }> = ({ x, y, s = 1, rot = 0, opacity = 1, core = false }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity, transform: `rotate(${rot}deg)` }}>
    <svg width={120 * s} height={130 * s} viewBox="0 0 120 130" style={{ position: "absolute", left: -60 * s, top: -65 * s, overflow: "visible" }}>
      <defs>
        <radialGradient id="cine-apple" cx="0.35" cy="0.28" r="0.85">
          <stop offset="0%" stopColor={CP.redHi} />
          <stop offset="55%" stopColor={CP.red} />
          <stop offset="100%" stopColor="#5E160F" />
        </radialGradient>
      </defs>
      {core ? (
        <g fill="#2A1A12">
          <path d="M34 92 C30 58 54 40 60 40 C66 40 90 58 86 92 C80 112 40 112 34 92 Z" opacity="0.9" />
          <path d="M52 44 L60 30 L68 44" fill="none" stroke="#2A1A12" strokeWidth="5" />
        </g>
      ) : (
        <>
          <path d="M60 26 C44 8 18 20 16 50 C14 82 36 116 60 122 C84 116 106 82 104 50 C102 20 76 8 60 26 Z" fill="url(#cine-apple)" />
          <path d="M60 26 C54 16 50 12 46 8" fill="none" stroke="#3A2010" strokeWidth="6" strokeLinecap="round" />
          <path d="M60 26 C70 14 82 12 92 16 C84 26 72 30 60 30 Z" fill="#3E5A32" />
          <ellipse cx="40" cy="46" rx="12" ry="18" fill="rgba(255,230,200,0.28)" transform="rotate(-24 40 46)" />
        </>
      )}
    </svg>
  </div>
);

/* ---------------- 尘埃 / 光 ---------------- */
export const CineDust: React.FC<{ x: number; y: number; w: number; h: number; count?: number; color?: string }> = ({ x, y, w, h, count = 46, color = "#FFE2AC" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const rx = ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;
        const ry = ((Math.sin(i * 91.7 + 71.3) * 43758.5453) % 1 + 1) % 1;
        const px = x + rx * w + Math.sin((f + i * 31) / 90) * 12;
        const py = y + ((ry * h + f * (0.16 + rx * 0.22)) % h);
        const s = 1 + ry * 2.4;
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: s, height: s, borderRadius: "50%", background: color, opacity: 0.10 + rx * 0.3, filter: s > 2 ? "blur(1px)" : undefined }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------------- 字幕用的小注 / 大字 ---------------- */
export const Kicker: React.FC<{ text?: string; y?: number; light?: boolean; x?: number }> = ({ text, y = 96, light = false, x = 104 }) => {
  const f = useCurrentFrame();
  if (!text) return null;
  const a = interpolate(f, [4, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: 'SimSun, "宋体", serif', fontSize: 24, letterSpacing: 6, color: light ? "rgba(36,30,24,0.62)" : "rgba(241,231,212,0.62)", opacity: a }}>
      {text}
    </div>
  );
};

export const BigLine: React.FC<{ text?: string; y?: number; size?: number; color?: string; x?: number; delay?: number }> = ({ text, y = 300, size = 92, color = CP.cream, x = 104, delay = 8 }) => {
  const f = useCurrentFrame();
  if (!text) return null;
  const a = interpolate(f, [delay, delay + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ty = interpolate(f, [delay, delay + 22], [26, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        maxWidth: 1500,
        fontFamily: '"STZhongsong", "华文中宋", "Songti SC", SimSun, serif',
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.22,
        letterSpacing: 3,
        color,
        opacity: a,
        transform: `translateY(${ty}px)`,
        textShadow: color === CP.paperInk ? "none" : `0 4px 26px rgba(0,0,0,0.85), 0 0 42px rgba(240,180,94,0.18)`,
      }}
    >
      {text}
    </div>
  );
};

export const SceneNote: React.FC<{ text?: string; light?: boolean; y?: number; x?: number }> = ({ text, light = false, y = 738, x = 104 }) => {
  const f = useCurrentFrame();
  if (!text) return null;
  const a = interpolate(f, [16, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, right: 180, fontFamily: 'SimSun, "宋体", serif', fontSize: 22, lineHeight: 1.5, letterSpacing: 0.6, color: light ? "rgba(36,30,24,0.60)" : "rgba(241,231,212,0.52)", opacity: a }}>
      {text}
    </div>
  );
};

/* ---------------- 后期质感 ---------------- */
export const CineFinish: React.FC<{ tone?: CToneKey; grain?: number; vignette?: number }> = ({ tone = "night", grain = 0.055, vignette = 0.58 }) => {
  const t = CTONES[tone] ?? CTONES.night;
  return (
    <>
      <AbsoluteFill
        style={{
          background: t.light
            ? "radial-gradient(ellipse at 50% 44%, transparent 44%, rgba(60,44,28,0.28) 100%)"
            : `radial-gradient(ellipse at 50% 44%, transparent 38%, rgba(0,0,0,${vignette}) 100%)`,
          pointerEvents: "none",
        }}
      />
      <FilmGrain opacity={grain} blend="overlay" />
      <AbsoluteFill style={{ opacity: t.light ? 0.10 : 0.06, mixBlendMode: "soft-light", pointerEvents: "none" }}>
        <svg width="100%" height="100%">
          <filter id="cine-paper">
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="4" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#cine-paper)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};

/* ---------------- 房子剖面 ---------------- */
export const HouseCut: React.FC<{
  f: number;
  tone?: CToneKey;
  litRoom?: "attic" | "dining" | "none";
  showFigures?: boolean;
  atticOccupied?: boolean;
  diningWait?: boolean;
  ghost?: boolean;
  children?: React.ReactNode;
}> = ({ f, tone = "night", litRoom = "attic", showFigures = true, atticOccupied = true, diningWait = true, ghost = false, children }) => {
  const t = CTONES[tone] ?? CTONES.night;
  const breath = 1 + 0.02 * Math.sin(f / 44);
  const lampFlick = 1 + 0.05 * Math.sin(f / 5.1) + 0.03 * Math.sin(f / 2.3);
  const smoke = (f * 0.6) % 60;
  return (
    <AbsoluteFill style={{ background: t.sky[2] }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${t.sky[0]} 0%, ${t.sky[1]} 56%, ${t.sky[2]} 100%)` }} />
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
        <path d="M0 760 L120 720 L220 750 L330 700 L440 748 L560 716 L660 756 L1920 756 L1920 1080 L0 1080 Z" fill="#05090D" />
        <path d="M0 760 L120 720 L220 750 L330 700 L440 748 L560 716 L660 756" fill="none" stroke="#22313A" strokeWidth="1.4" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, height: 2, background: "rgba(210,230,240,0.12)" }} />
      <div style={{ position: "absolute", left: 610, top: 96, width: 860, height: 880 }}>
        <svg width="860" height="104" viewBox="0 0 860 104" style={{ position: "absolute", left: -34, top: -96, overflow: "visible" }}>
          <path d="M430 4 L878 100 L-18 100 Z" fill="#070B0D" stroke="#2A343B" strokeWidth="8" />
          <path d="M430 4 L878 100" stroke="rgba(240,180,94,0.16)" strokeWidth="2" />
          <path d="M430 4 L-18 100" stroke="rgba(150,190,210,0.10)" strokeWidth="2" />
          <rect x="700" y="28" width="54" height="72" fill="#080C0E" stroke="#2A343B" strokeWidth="5" />
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={727 + Math.sin((f + i * 24) / 30) * 10} cy={22 - ((smoke + i * 20) % 54)} rx={22 + i * 6} ry={12 + i * 3} fill="rgba(190,210,220,0.08)" />
          ))}
        </svg>
        <div style={{ position: "absolute", inset: 0, border: "10px solid #1C262D", background: "#05090C", boxShadow: "inset 0 0 0 1px rgba(240,180,94,0.12)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 356, height: 14, background: "#1C262D" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 356, height: 2, background: "rgba(240,180,94,0.20)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 676, height: 14, background: "#1C262D" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 676, height: 2, background: "rgba(240,180,94,0.16)" }} />
        <div style={{ position: "absolute", left: 414, top: 14, width: 12, height: 342, background: "#1C262D" }} />
        <svg width="160" height="320" viewBox="0 0 160 320" style={{ position: "absolute", left: 330, top: 370, opacity: 0.9 }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={8 + i * 14} y={280 - i * 30} width={130 - i * 8} height={14} fill="#0A1116" stroke="#1C262D" strokeWidth="1.2" />
          ))}
        </svg>

        <div style={{ position: "absolute", left: 12, top: 14, width: 402, height: 342, background: litRoom === "attic" ? "linear-gradient(180deg, #2A1C0E 0%, #120C07 70%, #070504 100%)" : "linear-gradient(180deg, #0B1319 0%, #060A0D 100%)", overflow: "hidden" }}>
          {litRoom === "attic" ? (
            <>
              <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 52% 50% at 66% 28%, rgba(240,180,94,${0.26 * lampFlick}) 0%, transparent 64%)`, mixBlendMode: "screen" }} />
              <CineWindow x={42} y={40} w={120} h={130} lit={false} tone={tone} />
              <Bed x={300} y={300} w={230} s={0.9} />
              <Table x={230} y={280} w={190} h={16} />
              <CineLamp x={300} y={196} r={38} tone={tone} hang={false} />
              {atticOccupied ? <Fig x={250} y={284} scale={0.34} pose="bow" rim="rgba(240,180,94,0.55)" breathe={Math.sin(f / 30)} /> : null}
              {ghost ? <Fig x={300} y={300} scale={0.42} pose="stand" rim="rgba(200,220,230,0.20)" opacity={0.35} lean={-4} /> : null}
            </>
          ) : (
            <>
              <CineWindow x={42} y={40} w={120} h={130} lit={false} dawn tone={tone} />
              <Bed x={300} y={300} w={230} s={0.9} />
              {ghost ? <Fig x={300} y={300} scale={0.44} pose="stand" rim="rgba(200,220,230,0.18)" opacity={0.28} lean={-4} /> : null}
            </>
          )}
          <div style={{ position: "absolute", left: 330, top: 210, width: 66, height: 146, border: "3px solid #0A0F12", background: "#030506" }} />
        </div>

        <div style={{ position: "absolute", left: 438, top: 14, width: 410, height: 342, background: "linear-gradient(180deg, #0A1218 0%, #05090C 100%)", overflow: "hidden" }}>
          <CineWindow x={250} y={44} w={118} h={128} lit={false} dawn tone={tone} />
          <Bed x={150} y={300} w={240} s={0.9} />
          <Crate x={340} y={300} w={100} h={82} />
          {showFigures ? <Fig x={352} y={296} scale={0.32} pose="woman" rim="rgba(160,190,210,0.30)" opacity={0.9} /> : null}
        </div>

        <div style={{ position: "absolute", left: 12, top: 370, width: 836, height: 306, background: litRoom === "dining" ? "linear-gradient(180deg, #2A1B10 0%, #140D08 70%, #070504 100%)" : "linear-gradient(180deg, #0A1218 0%, #05090C 100%)", overflow: "hidden" }}>
          {litRoom === "dining" ? (
            <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 54% 62% at 52% 40%, rgba(240,180,94,0.22) 0%, transparent 68%)`, mixBlendMode: "screen" }} />
          ) : null}
          <CineWindow x={80} y={48} w={150} h={120} lit={false} dawn tone={tone} />
          <CineLamp x={430} y={70} r={70} tone={tone} />
          <Table x={430} y={250} w={560} h={24} />
          <Chair x={250} y={262} s={0.58} rot={-6} />
          <Chair x={430} y={266} s={0.58} rot={0} />
          <Chair x={610} y={262} s={0.58} rot={6} />
          <Chair x={790} y={256} s={0.58} rot={12} />
          {[300, 430, 560, 700].map((cx, i) => (
            <div key={i} style={{ position: "absolute", left: cx, top: 232, width: 44, height: 18, borderRadius: "50%", border: "2px solid rgba(240,180,94,0.28)", background: "rgba(10,8,6,0.6)" }} />
          ))}
          {showFigures && diningWait ? (
            <>
              <Fig x={250} y={300} scale={0.38} pose="woman" rim="rgba(240,180,94,0.45)" breathe={Math.sin(f / 34)} />
              <Fig x={430} y={302} scale={0.40} pose="stand" rim="rgba(240,180,94,0.45)" lean={1} />
              <Fig x={610} y={300} scale={0.34} pose="child" rim="rgba(240,180,94,0.40)" />
            </>
          ) : null}
        </div>

        <div style={{ position: "absolute", left: 12, top: 690, width: 836, height: 176, background: "linear-gradient(180deg, #080F13 0%, #04080A 100%)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 60, top: 20, width: 90, height: 150, background: "#020405", border: "3px solid #121A20" }} />
          <div style={{ position: "absolute", left: 60, top: 20, width: 3, height: 150, background: "rgba(240,180,94,0.30)", boxShadow: "0 0 18px rgba(240,180,94,0.25)" }} />
          <Crate x={300} y={160} w={90} h={70} />
          <Crate x={390} y={160} w={70} h={58} rot={3} />
          {showFigures ? <Fig x={690} y={166} scale={0.30} pose="stand" rim="rgba(160,190,210,0.25)" opacity={0.8} /> : null}
        </div>

        <div style={{ position: "absolute", left: -1, top: 0, width: 1, height: "100%", background: "rgba(255,230,190,0.22)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: -1, height: 1, background: "rgba(255,230,190,0.22)" }} />
      </div>

      <div style={{ position: "absolute", left: 220, top: 700, width: 0, height: 0 }}>
        <div style={{ position: "absolute", left: -2, top: 40, width: 4, height: 260, background: "#04070A" }} />
        <div style={{ position: "absolute", left: -26, top: 12, width: 52, height: 32, borderRadius: "50% 50% 20% 20%", background: "linear-gradient(180deg, #1B1108 0%, #4A2E12 100%)", borderBottom: "2px solid rgba(255,226,170,0.5)" }} />
        <div style={{ position: "absolute", left: -140, top: 30, width: 280, height: 420, background: "radial-gradient(ellipse at 50% 0%, rgba(240,180,94,0.20) 0%, transparent 68%)", filter: "blur(20px)", mixBlendMode: "screen", opacity: 0.9 * breath }} />
      </div>

      <AbsoluteFill style={{ background: `linear-gradient(0deg, ${t.fog} 0%, transparent 34%)`, mixBlendMode: "screen" }} />
      {children}
    </AbsoluteFill>
  );
};