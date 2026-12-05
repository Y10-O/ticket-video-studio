import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/* ============================================================
   ShadowTheatre · 皮影剧场
   纯 SVG/CSS：房间透视、壁纸、门缝光、吊灯光、剪影人物、虫子、尘埃
   参考语法：单一暖光源 + 大暗部 + 逆光轮廓 + 胶片颗粒
   ============================================================ */

const R = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + 311.7 + s * 74.7) * 43758.5453;
  return x - Math.floor(x);
};

export const SH = {
  void: "#05090B",
  wall: "#0B1517",
  wallLit: "#233028",
  warm: "#F2C46B",
  warmHi: "#FFE6B4",
  warmDeep: "#B87A2E",
  cold: "#7FA9B8",
  ink: "#050708",
  red: "#C33A2E",
  cream: "#F4EEE2",
};

/* ---------------- 壁纸花纹 ---------------- */
const Wallpaper: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <AbsoluteFill style={{ opacity }}>
    <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="none">
      <defs>
        <pattern id="sh-tulip" width="120" height="150" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={SH.warmDeep} strokeWidth="2.4" opacity="0.5">
            {/* 郁金香 */}
            <path d="M60 60 C48 48 46 30 56 22 C58 34 62 36 64 30 C66 38 71 36 72 24 C82 32 78 50 68 60 Z" />
            <path d="M62 60 L62 96" />
            <path d="M62 76 C52 70 46 72 42 78" />
            <path d="M62 84 C72 78 78 80 82 86" />
            {/* 垂直细茎线 */}
            <path d="M0 0 L0 150 M120 0 L120 150" opacity="0.35" />
          </g>
        </pattern>
      </defs>
      <rect x="0" y="0" width="1920" height="1080" fill="url(#sh-tulip)" />
    </svg>
  </AbsoluteFill>
);

/* ---------------- 房间 ---------------- */
export const ShadowRoom: React.FC<{ f: number; litX?: number; litY?: number }> = ({
  f,
  litX = 1500,
  litY = 260,
}) => {
  const breathe = 1 + 0.02 * Math.sin(f / 42);
  return (
    <AbsoluteFill style={{ background: SH.void }}>
      {/* 后墙 */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #071012 0%, #0B1517 55%, #060A0B 100%)` }} />
      {/* 受光墙面：吊灯周围 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 620px 780px at ${litX}px ${litY}px, rgba(242,196,107,0.26) 0%, rgba(200,150,70,0.10) 38%, transparent 68%)`,
          mixBlendMode: "screen",
          transform: `scale(${breathe})`,
        }}
      />
      {/* 壁纸只在中右受光区可见 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          WebkitMaskImage: `radial-gradient(ellipse 620px 820px at ${litX}px ${litY}px, #000 0%, rgba(0,0,0,0.55) 42%, transparent 72%)`,
          maskImage: `radial-gradient(ellipse 620px 820px at ${litX}px ${litY}px, #000 0%, rgba(0,0,0,0.55) 42%, transparent 72%)`,
        }}
      >
        <Wallpaper opacity={0.34} />
      </div>
      {/* 左侧大暗部 */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(90deg, rgba(2,4,5,0.96) 0%, rgba(2,4,5,0.88) 26%, rgba(2,4,5,0.5) 44%, rgba(2,4,5,0.12) 58%, transparent 70%)",
        }}
      />
      {/* 墙面受光再压一层，让花纹只在中右亮 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 560px 760px at ${litX}px ${litY}px, rgba(0,0,0,0) 0%, rgba(3,7,8,0.35) 58%, rgba(3,7,8,0.75) 100%)`,
        }}
      />
      {/* 踢脚线 */}
      <div style={{ position: "absolute", left: 0, top: 846, width: "100%", height: 16, background: "#0A0F10" }} />
      <div style={{ position: "absolute", left: 0, top: 846, width: "100%", height: 2, background: "rgba(242,196,107,0.22)" }} />
      {/* 地板：向下的梯形透光 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 862,
          width: "100%",
          height: 218,
          background: `linear-gradient(180deg, #101716 0%, #080C0C 60%, #040607 100%)`,
        }}
      />
      {/* 地板上的光池 */}
      <div
        style={{
          position: "absolute",
          left: litX - 480,
          top: 840,
          width: 960,
          height: 260,
          background: `radial-gradient(ellipse 50% 50% at 50% 30%, rgba(242,196,107,0.30) 0%, rgba(180,120,50,0.10) 45%, transparent 75%)`,
          filter: "blur(18px)",
          mixBlendMode: "screen",
        }}
      />
      {/* 地板缝线 */}
      <svg width="1920" height="218" viewBox="0 0 1920 218" style={{ position: "absolute", top: 862 }}>
        {Array.from({ length: 9 }).map((_, i) => (
          <line
            key={i}
            x1={150 + i * 210}
            y1={0}
            x2={-100 + i * 290}
            y2={218}
            stroke="rgba(242,196,107,0.045)"
            strokeWidth={1.4}
          />
        ))}
        <line x1={0} y1={86} x2={1920} y2={86} stroke="rgba(242,196,107,0.035)" strokeWidth={1.2} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- 门框 + 门缝光 ---------------- */
export const DoorFrame: React.FC<{ f: number; x?: number; top?: number; height?: number; gap?: number }> = ({
  f,
  x = 690,
  top = 78,
  height = 800,
  gap = 4,
}) => {
  const flick = 1 + 0.05 * Math.sin(f / 7.3) + 0.03 * Math.sin(f / 2.9);
  return (
    <div style={{ position: "absolute", left: x, top, width: 160, height }}>
      {/* 门洞内侧全黑 */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 160, height: "100%", background: "#020404" }} />
      {/* 门板：深色，右缘受光 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 96,
          height: "100%",
          background: "linear-gradient(90deg, #070A0B 0%, #050708 62%, #040606 100%)",
          boxShadow: "inset -3px 0 8px rgba(0,0,0,0.85), inset 2px 0 2px rgba(242,196,107,0.06)",
        }}
      />
      {/* 门缝光：一条竖向亮线 */}
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 0,
          width: gap,
          height: "100%",
          background: `linear-gradient(180deg, ${SH.warmHi} 0%, ${SH.warm} 52%, ${SH.warmDeep} 100%)`,
          opacity: Math.min(1, 0.9 * flick),
          boxShadow: `0 0 22px 7px rgba(242,196,107,0.5), 0 0 80px 34px rgba(230,170,80,0.16)`,
        }}
      />
      {/* 门框右侧立柱 */}
      <div
        style={{
          position: "absolute",
          left: 100,
          top: 0,
          width: 14,
          height: "100%",
          background: "linear-gradient(90deg, #2A1B0C 0%, #120D07 42%, #07090A 100%)",
          boxShadow: "inset 1px 0 2px rgba(255,210,140,0.30)",
        }}
      />
      {/* 门框横梁 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: -18,
          width: 160,
          height: 18,
          background: "linear-gradient(180deg, #0A0D0E, #050708)",
          boxShadow: "inset 0 2px 2px rgba(242,196,107,0.10)",
        }}
      />
      {/* 金属门把手 */}
      <div
        style={{
          position: "absolute",
          left: 78,
          top: height * 0.47,
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: `radial-gradient(circle at 35% 35%, ${SH.warmHi}, ${SH.warmDeep} 65%, #4A2E12)`,
          boxShadow: `0 0 10px rgba(242,196,107,0.65)`,
        }}
      />
      {/* 门缝向右洒出的光雾 */}
      <div
        style={{
          position: "absolute",
          left: 100,
          top: 0,
          width: 520,
          height: "100%",
          background: `linear-gradient(90deg, rgba(242,196,107,0.14) 0%, rgba(242,196,107,0.045) 36%, transparent 80%)`,
          filter: "blur(26px)",
          mixBlendMode: "screen",
          opacity: 0.9 * flick,
        }}
      />
    </div>
  );
};

/* ---------------- 吊灯 ---------------- */
export const HangingLamp: React.FC<{ f: number; x?: number; y?: number; r?: number }> = ({
  f,
  x = 1500,
  y = 250,
  r = 120,
}) => {
  const flick = 1 + 0.035 * Math.sin(f / 6.1) + 0.02 * Math.sin(f / 2.3);
  return (
    <div style={{ position: "absolute", left: x, top: 0, width: 0, height: 0 }}>
      {/* 吊线 */}
      <div style={{ position: "absolute", left: -1, top: -20, width: 2, height: y - r - 12, background: "rgba(242,196,107,0.35)" }} />
      {/* 灯罩：深色罩体，只在下缘透光 */}
      <div
        style={{
          position: "absolute",
          left: -r,
          top: y - r * 0.72,
          width: r * 2,
          height: r * 0.95,
          borderRadius: "50% 50% 44% 44% / 82% 82% 18% 18%",
          background: `linear-gradient(180deg, #120C06 0%, #1B1108 62%, #2A1A0C 88%, #4A2E12 100%)`,
          borderBottom: `2px solid rgba(255,226,170,0.55)`,
          boxShadow: `0 10px 46px 12px rgba(242,196,107,0.28), inset 0 -18px 30px rgba(242,196,107,0.28)`,
        }}
      />
      {/* 罩下灯泡核心 */}
      <div
        style={{
          position: "absolute",
          left: -r * 0.3,
          top: y - r * 0.02,
          width: r * 0.6,
          height: r * 0.42,
          borderRadius: "50%",
          background: `radial-gradient(ellipse at 50% 20%, #FFFDF2 0%, ${SH.warmHi} 32%, rgba(242,196,107,0) 72%)`,
          opacity: Math.min(1, flick),
          filter: "blur(3px)",
        }}
      />
      {/* 灯下体积光锥 */}
      <div
        style={{
          position: "absolute",
          left: -r * 2.4,
          top: y,
          width: r * 4.8,
          height: 760,
          clipPath: "polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)",
          background: `linear-gradient(180deg, rgba(242,196,107,0.22) 0%, rgba(242,196,107,0.07) 45%, transparent 90%)`,
          filter: "blur(26px)",
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
};

/* ---------------- 剪影人物 ----------------
   平肩 + 袖管 + 大衣下摆；头/颈/袖/身/腿全部同色填充，外轮廓只留极细逆光 */
type Pose = "stand" | "reach" | "bow" | "hold" | "child" | "woman";

type FigDef = {
  head: [number, number, number, number];
  neck: [number, number, number, number];
  body: string;
  sleeves: string[];
  legs: { d: string; w: number }[];
  bun?: boolean;
  hand?: [number, number, number, number];
};

const FIG: Record<Pose, FigDef> = {
  stand: {
    head: [100, 44, 21, 26],
    neck: [89, 66, 22, 30],
    body:
      "M100 84 C116 84 128 92 136 102 C144 112 150 128 152 146 C154 164 153 182 151 196 C149 208 145 218 141 226 C146 246 149 268 150 286 L150 300 L50 300 L50 286 C51 268 54 246 59 226 C55 218 51 208 49 196 C47 182 46 164 48 146 C50 128 56 112 64 102 C72 92 84 84 100 84 Z",
    sleeves: [],
    legs: [
      { d: "M86 296 L82 392", w: 24 },
      { d: "M114 296 L118 392", w: 24 },
    ],
  },
  reach: {
    head: [96, 42, 21, 26],
    neck: [83, 62, 26, 32],
    body:
      "M96 80 C110 80 122 88 128 100 C136 114 141 138 143 162 L145 212 C146 242 145 264 144 282 L48 282 C47 264 46 242 47 212 L49 162 C51 138 56 114 64 100 C70 88 82 80 96 80 Z",
    sleeves: [
      "M64 100 C48 124 40 164 42 204 C43 236 46 262 52 278 C54 286 64 288 68 282 C71 276 70 264 69 252 C67 220 68 180 74 146 Z",
      "M126 96 C144 88 162 78 178 70 C184 68 190 74 188 80 C186 86 178 88 170 92 C158 100 148 108 140 118 Z",
    ],
    hand: [184, 76, 11, 9],
    legs: [
      { d: "M83 276 L79 392", w: 24 },
      { d: "M109 276 L113 392", w: 24 },
    ],
  },
  bow: {
    head: [106, 50, 21, 26],
    neck: [93, 70, 26, 32],
    body:
      "M106 90 C124 90 139 98 147 110 C157 124 163 146 165 170 L169 248 C170 274 169 292 167 304 L45 304 C43 292 42 274 43 248 L47 170 C49 146 55 124 65 110 C73 98 88 90 106 90 Z",
    sleeves: [
      "M65 112 C53 138 49 178 51 218 C52 246 55 268 60 284 C62 292 71 294 75 288 C78 282 78 270 77 258 C75 226 75 186 79 152 Z",
      "M147 112 C162 142 174 176 183 206 C186 216 179 222 173 216 C163 194 153 166 145 138 Z",
    ],
    legs: [
      { d: "M89 300 L85 394", w: 23 },
      { d: "M123 300 L127 394", w: 23 },
    ],
  },
  hold: {
    head: [100, 44, 21, 26],
    neck: [87, 64, 26, 32],
    body:
      "M100 82 C114 82 126 90 132 102 C140 116 145 140 147 164 L149 214 C150 244 149 266 148 284 L52 284 C51 266 50 244 51 214 L53 164 C55 140 60 116 68 102 C74 90 86 82 100 82 Z",
    sleeves: [
      "M60 108 C74 138 90 158 106 166 C112 169 112 180 105 180 C86 176 68 156 56 130 Z",
      "M140 108 C126 138 110 158 94 166 C88 169 88 180 95 180 C114 176 132 156 144 130 Z",
    ],
    legs: [
      { d: "M87 278 L83 392", w: 24 },
      { d: "M113 278 L117 392", w: 24 },
    ],
  },
  child: {
    head: [100, 126, 20, 24],
    neck: [89, 146, 22, 28],
    body:
      "M100 160 C116 160 129 168 136 178 C144 190 149 208 151 228 L154 292 C155 316 154 328 152 336 L48 336 C46 328 45 316 46 292 L49 228 C51 208 56 190 64 178 C71 168 84 160 100 160 Z",
    sleeves: [
      "M64 180 C54 202 51 232 53 258 C54 280 57 296 60 306 C62 312 69 313 72 308 C74 303 74 294 73 286 C71 262 71 234 75 210 Z",
      "M136 180 C146 202 149 232 147 258 C146 280 143 296 140 306 C138 312 131 313 128 308 C126 303 126 294 127 286 C129 262 129 234 125 210 Z",
    ],
    legs: [
      { d: "M87 332 L84 390", w: 21 },
      { d: "M113 332 L116 390", w: 21 },
    ],
  },
  woman: {
    head: [100, 42, 20, 25],
    bun: true,
    neck: [88, 62, 24, 30],
    body:
      "M100 82 C116 82 130 90 137 102 C146 116 153 148 159 200 C165 256 169 300 171 334 L29 334 C31 300 35 256 41 200 C47 148 54 116 63 102 C70 90 84 82 100 82 Z",
    sleeves: [
      "M63 104 C51 132 47 172 49 212 C50 242 53 264 58 280 C60 288 69 290 73 284 C76 278 76 266 75 254 C73 222 73 182 77 148 Z",
      "M137 104 C149 132 153 172 151 212 C150 242 147 264 142 280 C140 288 131 290 127 284 C124 278 124 266 125 254 C127 222 127 182 123 148 Z",
    ],
    legs: [
      { d: "M88 330 L85 392", w: 18 },
      { d: "M112 330 L115 392", w: 18 },
    ],
  },
};

export const ShadowFigure: React.FC<{
  x: number;
  y: number;
  scale?: number;
  pose?: Pose;
  rim?: string;
  opacity?: number;
  lean?: number;
  breathe?: number;
  flip?: boolean;
}> = ({ x, y, scale = 1, pose = "stand", rim = SH.warm, opacity = 1, lean = 0, breathe = 0, flip = false }) => {
  const p = FIG[pose];
  const uid = `${pose}-${Math.round(x)}-${Math.round(y)}`;
  const fill = `url(#sh-body-${uid})`;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 100 * scale,
        top: y - 400 * scale,
        width: 200 * scale,
        height: 400 * scale,
        opacity,
        transform: `rotate(${lean}deg) scale(${flip ? -1 : 1}, 1) scale(${1 + breathe * 0.008})`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 200 400" style={{ overflow: "visible" }}>
        <defs>
          <filter id={`sh-rim-${uid}`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
          <filter id={`sh-rough-${uid}`} x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <linearGradient id={`sh-body-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0B0E0D" />
            <stop offset="55%" stopColor="#040505" />
            <stop offset="100%" stopColor="#010202" />
          </linearGradient>
        </defs>

        <g filter={`url(#sh-rough-${uid})`}>
        {/* 逆光外发光 */}
        <g fill="none" stroke={rim} strokeWidth={6} opacity={0.15} filter={`url(#sh-rim-${uid})`}>
          <ellipse cx={p.head[0]} cy={p.head[1]} rx={p.head[2]} ry={p.head[3]} />
          <path d={p.body} />
          {p.sleeves.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>

        {/* 实体：颈 → 袖 → 身 → 腿 → 头（顺序保证融合） */}
        <rect x={p.neck[0]} y={p.neck[1]} width={p.neck[2]} height={p.neck[3]} fill={fill} />
        {p.sleeves.map((d, i) => (
          <path key={i} d={d} fill={fill} />
        ))}
        <path d={p.body} fill={fill} />
        {p.legs.map((l, i) => (
          <path key={i} d={l.d} fill="none" stroke="#020303" strokeWidth={l.w} strokeLinecap="round" />
        ))}
        <ellipse cx={p.head[0]} cy={p.head[1]} rx={p.head[2]} ry={p.head[3]} fill={fill} />
        {p.hand ? <ellipse cx={p.hand[0]} cy={p.hand[1]} rx={p.hand[2]} ry={p.hand[3]} fill={fill} /> : null}

        {/* 发髻 */}
        {p.bun ? (
          <ellipse cx={p.head[0] + 1} cy={p.head[1] - 29} rx={13} ry={10} fill="#020303" />
        ) : null}

        {/* 逆光细边：只给外轮廓 */}
        <g fill="none" stroke={rim} strokeLinecap="round">
          <ellipse cx={p.head[0]} cy={p.head[1]} rx={p.head[2]} ry={p.head[3]} strokeWidth={1.1} opacity={0.30} />
          <path d={p.body} strokeWidth={1.2} opacity={0.20} />
        </g>

        {/* 鞋 */}
        <ellipse cx={76} cy={391} rx={16} ry={7} fill="#020303" />
        <ellipse cx={124} cy={391} rx={16} ry={7} fill="#020303" />
        <ellipse cx={100} cy={392} rx={62} ry={8} fill="#000" opacity={0.5} />
        </g>
      </svg>
    </div>
  );
};

/* ---------------- 礼帽（经理） ---------------- */
export const TopHat: React.FC<{ x: number; y: number; scale?: number; rim?: string }> = ({ x, y, scale = 1, rim = SH.warm }) => (
  <div style={{ position: "absolute", left: x - 30 * scale, top: y - 370 * scale, width: 60 * scale, height: 50 * scale }}>
    <svg width="100%" height="100%" viewBox="0 0 60 50" style={{ overflow: "visible" }}>
      <path d="M18 2 L42 2 L44 36 L16 36 Z" fill="#050707" stroke={rim} strokeWidth={1.1} opacity={0.85} />
      <rect x="6" y="34" width="48" height="6" rx="3" fill="#050707" stroke={rim} strokeWidth={1} opacity={0.8} />
      <path d="M16 26 L44 26" stroke={rim} strokeWidth={1} opacity={0.4} />
    </svg>
  </div>
);

/* ---------------- 虫子剪影 ---------------- */
export const Beetle: React.FC<{ x: number; y: number; scale?: number; rim?: string; opacity?: number; crawl?: number; dot?: boolean }> = ({
  x,
  y,
  scale = 1,
  rim = "#B8752C",
  opacity = 1,
  crawl = 0,
  dot = true,
}) => {
  const wig = Math.sin(crawl / 7) * 2;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 230 * scale,
        top: y - 150 * scale,
        width: 460 * scale,
        height: 240 * scale,
        opacity,
        transform: `translateY(${wig}px)`,
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 460 240" style={{ overflow: "visible" }}>
        <defs>
          <filter id="bt-rim" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <linearGradient id="bt-shell" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#111312" />
            <stop offset="46%" stopColor="#070908" />
            <stop offset="100%" stopColor="#020303" />
          </linearGradient>
          <linearGradient id="bt-leg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0A0C0B" />
            <stop offset="100%" stopColor="#020303" />
          </linearGradient>
        </defs>

        {/* 身下的软阴影，避免剪影漂浮 */}
        <ellipse cx="208" cy="216" rx="168" ry="18" fill="#000" opacity="0.42" filter="url(#bt-rim)" />
        {/* 腿（在身体后） */}
        <g fill="none" stroke="url(#bt-leg)" strokeWidth={10} strokeLinecap="round">
          <path d="M92 176 C70 192 58 214 56 230" />
          <path d="M150 190 C132 206 124 226 124 238" />
          <path d="M210 196 C200 214 196 230 198 240" />
          <path d="M300 190 C318 208 326 226 326 238" />
          <path d="M348 176 C372 194 384 214 386 230" />
          <path d="M120 70 C100 54 92 40 92 28" />
        </g>
        {/* 腿节 */}
        {[[74, 196], [140, 210], [204, 216], [302, 210], [360, 196], [104, 54]].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={4.2} fill="#0B0D0C" stroke={rim} strokeWidth={0.8} opacity={0.26} />
        ))}

        {/* 轮廓光：只留极细逆光，避免发光贴纸感 */}
        <path
          d="M40 148 C40 92 100 48 196 48 C296 48 356 92 356 148 C356 190 300 208 196 208 C92 208 40 190 40 148 Z"
          fill="none"
          stroke={rim}
          strokeWidth={6}
          opacity={0.22}
          filter="url(#bt-rim)"
        />
        {/* 背甲上的柔光 */}
        <path d="M78 126 C96 82 158 56 232 58 C300 60 340 96 348 126" fill="none" stroke="rgba(255,220,160,0.13)" strokeWidth={20} filter="url(#bt-rim)" />
        {/* 鞘翅主体 */}
        <path
          d="M40 148 C40 92 100 48 196 48 C296 48 356 92 356 148 C356 190 300 208 196 208 C92 208 40 190 40 148 Z"
          fill="url(#bt-shell)"
        />
        {/* 前胸背板 */}
        <ellipse cx={340} cy={140} rx={54} ry={48} fill="url(#bt-shell)" />
        {/* 头 */}
        <ellipse cx={392} cy={150} rx={30} ry={34} fill="#040505" />

        {/* 鞘翅中缝 */}
        <path d="M232 54 C226 100 226 164 232 204" fill="none" stroke={rim} strokeWidth={1.8} opacity={0.30} />
        {/* 分节弧线 */}
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M${64 + i * 6} ${118 + i * 18} C${130 + i * 4} ${86 + i * 22} ${300 - i * 4} ${86 + i * 22} ${356 - i * 8} ${118 + i * 18}`}
            fill="none"
            stroke={rim}
            strokeWidth={1.4}
            opacity={0.20}
          />
        ))}
        {/* 背甲高光弧 */}
        <path d="M88 108 C130 74 230 66 290 82" fill="none" stroke={rim} strokeWidth={2} opacity={0.16} />
        {/* 触须 */}
        <path d={`M404 132 C${420 + wig} 108 434 96 444 92`} fill="none" stroke="#050606" strokeWidth={8} strokeLinecap="round" />
        <path d={`M404 132 C${420 + wig} 108 434 96 444 92`} fill="none" stroke={rim} strokeWidth={1} opacity={0.18} />
        <path d={`M404 168 C${420 - wig} 192 436 200 446 202`} fill="none" stroke="#050606" strokeWidth={6} strokeLinecap="round" />
        {/* 红点：情绪重音（cine 关掉，红色只留给苹果） */}
        {dot ? <circle cx={196} cy={124} r={7} fill={SH.red} opacity={0.8} /> : null}
      </svg>
    </div>
  );
};

/* ---------------- 光里尘埃 ---------------- */
export const LightDust: React.FC<{ f: number; x: number; y: number; w: number; h: number; count?: number; color?: string }> = ({
  f,
  x,
  y,
  w,
  h,
  count = 70,
  color = "#FFE2AC",
}) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: count }).map((_, i) => {
      const px = x + R(i) * w + Math.sin((f + i * 31) / 90) * 12;
      const py = y + ((R(i + 13) * h + f * (0.16 + R(i + 7) * 0.22)) % h);
      const s = 1 + R(i + 29) * 2.6;
      const a = 0.12 + R(i + 41) * 0.36;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: px,
            top: py,
            width: s,
            height: s,
            borderRadius: "50%",
            background: color,
            opacity: a,
            filter: s > 2 ? "blur(1px)" : undefined,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/* ---------------- 信息图形叠在场景里：业绩折线 ---------------- */
export const LedgerLine: React.FC<{ f: number; x?: number; y?: number; w?: number; h?: number; color?: string; progress?: number }> = ({
  f,
  x = 980,
  y = 150,
  w = 560,
  h = 360,
  color = "#F3EAD8",
  progress = 1,
}) => {
  const pts = [
    [0, 0.05],
    [0.16, 0.2],
    [0.3, 0.02],
    [0.46, 0.22],
    [0.6, 0.3],
    [0.76, 0.56],
    [0.9, 0.52],
    [1, 0.78],
  ];
  const d = pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${x + p[0] * w} ${y + p[1] * h}`)
    .join(" ");
  const len = 1200;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke={color} strokeWidth={2.2} opacity={0.42} strokeDasharray={len} strokeDashoffset={len * (1 - progress)} />
      <path d={`M${x} ${y} L${x} ${y + h}`} stroke={color} strokeWidth={1.4} opacity={0.18} />
      <path d={`M${x} ${y + h} L${x + w} ${y + h}`} stroke={color} strokeWidth={1.4} opacity={0.18} />
      <circle cx={x + w} cy={y + h * 0.78} r={5} fill={color} opacity={0.75 * progress} />
    </svg>
  );
};

/* ---------------- 字幕 ---------------- */
export const ShadowCaption: React.FC<{ text: string; color?: string; y?: number; size?: number; opacity?: number }> = ({
  text,
  color = SH.cream,
  y = 976,
  size = 62,
  opacity = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: y,
      width: "100%",
      textAlign: "center",
      fontFamily: 'NotoSerifSC, "Songti SC", SimSun, serif',
      fontWeight: 900,
      fontSize: size,
      letterSpacing: 2,
      color,
      opacity,
      textShadow: "0 4px 18px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)",
    }}
  >
    {text}
  </div>
);