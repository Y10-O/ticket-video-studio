import React from "react";
import { AbsoluteFill } from "remotion";

/* ============================================================
   SceneLibrary · 文学影像场景库
   雨窗 / 夜街 / 书房 / 教堂 / 台阶
   每个场景：背景 + 中景 + 前景 + 单光源 + 粒子
   ============================================================ */

const R = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + 311.7 + s * 57.3) * 43758.5453;
  return x - Math.floor(x);
};

export type SceneTone = {
  wall: string;
  wall2: string;
  floor: string;
  ink: string;
  light: string;
  lightSoft: string;
  caption: string;
};

export const SCENE_TONES: Record<string, SceneTone> = {
  warm: {
    wall: "#2A2014",
    wall2: "#171009",
    floor: "#0D0905",
    ink: "#050403",
    light: "#F2C070",
    lightSoft: "rgba(242,192,112,0.22)",
    caption: "#F2EADA",
  },
  cold: {
    wall: "#131C24",
    wall2: "#0A1118",
    floor: "#05090C",
    ink: "#020405",
    light: "#9FC6D8",
    lightSoft: "rgba(159,198,216,0.20)",
    caption: "#E6EDF2",
  },
  moon: {
    wall: "#C9D4DA",
    wall2: "#9DAAB2",
    floor: "#5E6A72",
    ink: "#1A2227",
    light: "#F4F8FA",
    lightSoft: "rgba(244,248,250,0.30)",
    caption: "#1B2429",
  },
  ivory: {
    wall: "#E8DFCC",
    wall2: "#CDBFa4",
    floor: "#9A8A6C",
    ink: "#241E15",
    light: "#FFF6E0",
    lightSoft: "rgba(255,246,224,0.34)",
    caption: "#241E15",
  },
};

/* ---------------- 1. 雨窗 ---------------- */
export const RainWindow: React.FC<{ f: number; tone?: SceneTone; x?: number }> = ({
  f,
  tone = SCENE_TONES.cold,
  x = 0,
}) => {
  const winX = 520 + x;
  const winW = 1180;
  const winT = 96;
  const winH = 900;
  return (
    <AbsoluteFill style={{ background: tone.wall2 }}>
      {/* 室内墙 */}
      <AbsoluteFill style={{ background: `linear-gradient(115deg, ${tone.wall} 0%, ${tone.wall2} 62%, #05070A 100%)` }} />
      {/* 室内暖灯（左） */}
      <div
        style={{
          position: "absolute",
          left: -220,
          top: 300,
          width: 900,
          height: 900,
          background: `radial-gradient(circle, rgba(255,196,120,0.20) 0%, transparent 68%)`,
          filter: "blur(30px)",
        }}
      />
      {/* 窗洞：窗外冷光 */}
      <div style={{ position: "absolute", left: winX, top: winT, width: winW, height: winH, background: "#0A141C" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(170deg, #16283A 0%, #0C1A26 44%, #060D14 100%)`,
          }}
        />
        {/* 窗外雨丝 */}
        {Array.from({ length: 90 }).map((_, i) => {
          const rx = R(i, 1) * winW;
          const ry = (R(i, 2) * winH + f * (9 + R(i, 3) * 8)) % winH;
          const len = 20 + R(i, 4) * 50;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: rx,
                top: ry,
                width: 1,
                height: len,
                background: "linear-gradient(180deg, transparent, rgba(190,215,230,0.55), transparent)",
                transform: "rotate(9deg)",
                opacity: 0.25 + R(i, 5) * 0.4,
              }}
            />
          );
        })}
        {/* 窗外街灯 1 */}
        <div style={{ position: "absolute", left: winW * 0.24, top: winH * 0.42, width: 220, height: 220 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,110,0.55) 0%, transparent 70%)", filter: "blur(14px)" }} />
          <div style={{ position: "absolute", left: 104, top: 34, width: 10, height: 10, borderRadius: "50%", background: "#FFE2B0", boxShadow: "0 0 26px 10px rgba(255,190,110,0.6)" }} />
        </div>
        {/* 窗外街灯 2（远） */}
        <div style={{ position: "absolute", left: winW * 0.72, top: winH * 0.48, width: 120, height: 120 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle, rgba(150,190,220,0.34) 0%, transparent 70%)", filter: "blur(10px)" }} />
        </div>
      </div>
      {/* 窗框 */}
      <div style={{ position: "absolute", left: winX - 16, top: winT - 16, width: winW + 32, height: winH + 32, border: "16px solid #0B0906", boxShadow: "inset 0 0 40px rgba(0,0,0,0.9)" }} />
      <div style={{ position: "absolute", left: winX + winW / 2 - 7, top: winT, width: 14, height: winH, background: "#0B0906" }} />
      <div style={{ position: "absolute", left: winX, top: winT + winH * 0.52, width: winW, height: 12, background: "#0B0906" }} />
      {/* 玻璃雨滴：贴在窗内侧 */}
      {Array.from({ length: 46 }).map((_, i) => {
        const rx = winX + R(i, 11) * winW;
        const ry = winT + R(i, 12) * winH;
        const dy = (f * (0.15 + R(i, 13) * 0.2) + R(i, 14) * 40) % 60;
        const s = 1.4 + R(i, 15) * 2.6;
        return (
          <div key={i} style={{ position: "absolute", left: rx, top: ry + dy, width: s, height: s * 1.6, borderRadius: "50%", background: "rgba(210,230,240,0.30)", boxShadow: "0 0 4px rgba(255,255,255,0.18)" }} />
        );
      })}
      {/* 窗台 + 桌上物件 */}
      <div style={{ position: "absolute", left: winX - 40, top: winT + winH, width: winW + 80, height: 26, background: "linear-gradient(180deg, #1A130C, #0A0705)" }} />
      {/* 窗边的杯子剪影 */}
      <div style={{ position: "absolute", left: winX + 90, top: winT + winH - 92, width: 78, height: 96 }}>
        <svg width="78" height="96" viewBox="0 0 78 96">
          <path d="M12 30 L64 30 L58 92 L18 92 Z" fill="#050403" />
          <path d="M64 40 C80 40 82 60 64 62" fill="none" stroke="#050403" strokeWidth="7" />
          <ellipse cx="38" cy="30" rx="26" ry="5" fill="#0A0806" />
        </svg>
      </div>
      {/* 室内前景虚化 */}
      <div style={{ position: "absolute", left: -80, top: 0, width: 260, height: 1080, background: "linear-gradient(90deg,#050403 0%,rgba(5,4,3,0.7) 60%,transparent 100%)", filter: "blur(10px)" }} />
      <div style={{ position: "absolute", left: 0, top: 980, width: "100%", height: 100, background: "linear-gradient(180deg, transparent, #030202)", filter: "blur(6px)" }} />
    </AbsoluteFill>
  );
};

/* ---------------- 2. 夜街 ---------------- */
export const NightStreet: React.FC<{ f: number; tone?: SceneTone }> = ({ f, tone = SCENE_TONES.cold }) => {
  const horizon = 620;
  return (
    <AbsoluteFill style={{ background: "#03060A" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #04101A 0%, #071826 40%, #040A10 62%, #020406 100%)" }} />
      {/* 远景建筑剪影 */}
      <svg width={1920} height={horizon} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 16 }).map((_, i) => {
          const w = 110 + R(i, 1) * 90;
          const h = 180 + R(i, 2) * 320;
          const x = i * 128 - 40;
          return (
            <g key={i}>
              <rect x={x} y={horizon - h} width={w} height={h} fill="#030608" opacity={0.95} />
              {Array.from({ length: Math.floor(h / 60) }).map((_, j) =>
                R(i * 7 + j, 3) > 0.55 ? (
                  <rect key={j} x={x + 14 + (j % 3) * 34} y={horizon - h + 18 + Math.floor(j / 3) * 58} width={14} height={22} fill="#F0C070" opacity={0.28 + R(i + j, 4) * 0.4} />
                ) : null,
              )}
            </g>
          );
        })}
      </svg>
      {/* 地面：湿滑反光 */}
      <div style={{ position: "absolute", left: 0, top: horizon, width: "100%", height: 1080 - horizon, background: "linear-gradient(180deg, #0A141C 0%, #04080C 60%, #010203 100%)" }} />
      {/* 路灯 */}
      <div style={{ position: "absolute", left: 360, top: 120, width: 0, height: 0 }}>
        <div style={{ position: "absolute", left: -2, top: 0, width: 4, height: 500, background: "#050708" }} />
        <div style={{ position: "absolute", left: -26, top: 470, width: 52, height: 16, borderRadius: 8, background: "#050708" }} />
        <div style={{ position: "absolute", left: -16, top: 470, width: 32, height: 8, borderRadius: 4, background: "#FFD9A0", boxShadow: "0 0 30px 12px rgba(255,190,110,0.55)", filter: "blur(1px)" }} />
        {/* 光锥 */}
        <div style={{ position: "absolute", left: -190, top: 486, width: 380, height: 520, clipPath: "polygon(44% 0%, 56% 0%, 100% 100%, 0% 100%)", background: "linear-gradient(180deg, rgba(255,200,130,0.24) 0%, rgba(255,190,110,0.06) 50%, transparent 92%)", filter: "blur(16px)" }} />
        {/* 地面光池 */}
        <div style={{ position: "absolute", left: -220, top: 900, width: 440, height: 120, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,200,130,0.30) 0%, transparent 70%)", filter: "blur(16px)" }} />
      </div>
      {/* 湿地面倒影 */}
      <div style={{ position: "absolute", left: 300, top: horizon + 20, width: 120, height: 320, background: "linear-gradient(180deg, rgba(255,200,130,0.22) 0%, transparent 100%)", filter: "blur(10px)" }} />
      {/* 人物：撑伞独行 */}
      <div style={{ position: "absolute", left: 760, top: 700, width: 120, height: 220 }}>
        <svg width="120" height="220" viewBox="0 0 120 220">
          <ellipse cx="60" cy="196" rx="26" ry="6" fill="#000" opacity="0.5" />
          <path d="M60 62 C68 62 72 68 73 76 L78 140 L72 142 L70 196 L58 196 L57 144 L53 144 L51 196 L39 196 L37 142 L32 140 L37 76 C38 68 52 62 60 62 Z" fill="#030303" />
          <ellipse cx="60" cy="56" rx="10" ry="11" fill="#030303" />
          <path d="M22 56 A 40 40 0 0 1 98 56 Z" fill="#030303" />
          <path d="M60 56 L60 84" stroke="#030303" strokeWidth="3" />
        </svg>
      </div>
      {/* 雨 */}
      {Array.from({ length: 160 }).map((_, i) => {
        const rx = (R(i, 21) * 2100 + f * 1.2) % 2100 - 90;
        const ry = (R(i, 22) * 1200 + f * (18 + R(i, 23) * 10)) % 1200 - 60;
        return (
          <div key={i} style={{ position: "absolute", left: rx, top: ry, width: 1.1, height: 20 + R(i, 24) * 40, background: "linear-gradient(180deg, transparent, rgba(180,205,225,0.5), transparent)", transform: "rotate(8deg)", opacity: 0.2 + R(i, 25) * 0.35 }} />
        );
      })}
      {/* 雾 */}
      <div style={{ position: "absolute", left: 0, top: horizon - 120, width: "100%", height: 320, background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(150,180,200,0.10) 0%, transparent 70%)", filter: "blur(30px)" }} />
      {/* 前景压暗 */}
      <div style={{ position: "absolute", left: 0, top: 900, width: "100%", height: 180, background: "linear-gradient(180deg, transparent, rgba(0,0,0,0.85))" }} />
    </AbsoluteFill>
  );
};

/* ---------------- 3. 书房 ---------------- */
export const StudyRoom: React.FC<{ f: number; tone?: SceneTone }> = ({ f, tone = SCENE_TONES.warm }) => (
  <AbsoluteFill style={{ background: tone.wall2 }}>
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${tone.wall} 0%, ${tone.wall2} 58%, #080604 100%)` }} />
    {/* 书架：竖排书脊 */}
    <div style={{ position: "absolute", left: 80, top: 100, width: 900, height: 760, background: "rgba(8,6,4,0.6)" }}>
      {Array.from({ length: 5 }).map((_, row) => (
        <div key={row} style={{ position: "absolute", left: 0, top: row * 150, width: "100%", height: 140 }}>
          <div style={{ position: "absolute", left: 0, top: 138, width: "100%", height: 6, background: "#0A0705" }} />
          {Array.from({ length: 26 }).map((_, i) => {
            const w = 16 + R(row * 30 + i, 1) * 18;
            const h = 90 + R(row * 30 + i, 2) * 44;
            const x = i * 34 + R(row * 30 + i, 3) * 8;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  top: 138 - h,
                  width: w,
                  height: h,
                  background: `hsl(${22 + R(i, 4) * 16}, ${14 + R(i, 5) * 14}%, ${15 + R(i, 6) * 14}%)`,
                  borderLeft: "1px solid rgba(255,210,150,0.10)",
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
    {/* 书桌 */}
    <div style={{ position: "absolute", left: 620, top: 820, width: 1100, height: 260, background: "linear-gradient(180deg,#1C1209,#0B0704)" }} />
    <div style={{ position: "absolute", left: 620, top: 812, width: 1100, height: 12, background: "rgba(255,200,130,0.18)" }} />
    {/* 台灯 */}
    <div style={{ position: "absolute", left: 1320, top: 520, width: 0, height: 0 }}>
      <div style={{ position: "absolute", left: -26, top: 0, width: 52, height: 26, borderRadius: "26px 26px 0 0", background: "#0A0704", borderBottom: "2px solid rgba(255,210,150,0.4)" }} />
      <div style={{ position: "absolute", left: -4, top: 26, width: 8, height: 240, background: "#0A0704" }} />
      <div style={{ position: "absolute", left: -50, top: 260, width: 100, height: 14, borderRadius: 4, background: "#0A0704" }} />
      <div style={{ position: "absolute", left: -20, top: 30, width: 40, height: 40, borderRadius: "50%", background: "radial-gradient(circle,#FFE2B0,transparent 70%)", filter: "blur(4px)" }} />
      {/* 光锥 */}
      <div style={{ position: "absolute", left: -300, top: 40, width: 600, height: 620, clipPath: "polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)", background: "linear-gradient(180deg, rgba(255,200,120,0.26) 0%, rgba(255,190,110,0.06) 55%, transparent 92%)", filter: "blur(18px)" }} />
    </div>
    {/* 桌上信纸 */}
    <div style={{ position: "absolute", left: 690, top: 658, width: 268, height: 162, background: "#D9C7A4", transform: "rotate(-4deg)", boxShadow: "0 10px 30px rgba(0,0,0,0.65)" }}>
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 20, top: 24 + i * 19, width: 222 - R(i, 9) * 50, height: 2, background: "rgba(60,44,26,0.35)" }} />
      ))}
    </div>
    {/* 墨水与羽毛笔 */}
    <div style={{ position: "absolute", left: 1100, top: 820, width: 70, height: 70, borderRadius: "50% 50% 40% 40%", background: "#080604" }} />
    <div style={{ position: "absolute", left: 1118, top: 690, width: 6, height: 150, background: "#0A0704", transform: "rotate(12deg)" }} />
    {/* 尘埃 */}
    {Array.from({ length: 60 }).map((_, i) => {
      const x = 700 + R(i, 11) * 1100;
      const y = (R(i, 12) * 700 + f * 0.25) % 700 + 200;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: 1.4 + R(i, 13) * 2, height: 1.4 + R(i, 13) * 2, borderRadius: "50%", background: "#FFE8C0", opacity: 0.2 + R(i, 14) * 0.4 }} />;
    })}
    {/* 前景虚化 */}
    <div style={{ position: "absolute", left: 0, top: 960, width: "100%", height: 120, background: "linear-gradient(180deg, transparent, #040302)", filter: "blur(6px)" }} />
  </AbsoluteFill>
);

/* ---------------- 4. 教堂 ---------------- */
export const Church: React.FC<{ f: number; tone?: SceneTone }> = ({ f, tone = SCENE_TONES.cold }) => (
  <AbsoluteFill style={{ background: "#05070A" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0A1018 0%,#070B10 60%,#030405 100%)" }} />
    {/* 彩窗 */}
    <div style={{ position: "absolute", left: 720, top: 80, width: 480, height: 620, borderRadius: "240px 240px 0 0", overflow: "hidden", background: "#0C1620" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%, rgba(255,210,140,0.55) 0%, rgba(140,120,200,0.22) 46%, transparent 74%)" }} />
      {Array.from({ length: 24 }).map((_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: col * 120,
              top: row * 104,
              width: 116,
              height: 100,
              background: `rgba(${120 + R(i, 1) * 100},${70 + R(i, 2) * 80},${40 + R(i, 3) * 60},${0.16 + R(i, 4) * 0.2})`,
              border: "2px solid rgba(5,7,10,0.9)",
            }}
          />
        );
      })}
    </div>
    {/* 窗框 */}
    <div style={{ position: "absolute", left: 712, top: 72, width: 496, height: 636, borderRadius: "248px 248px 0 0", border: "7px solid #060809" }} />
    <div style={{ position: "absolute", left: 956, top: 72, width: 8, height: 636, background: "#060809" }} />
    {/* 光柱 */}
    <div style={{ position: "absolute", left: 560, top: 300, width: 800, height: 780, clipPath: "polygon(24% 0%, 76% 0%, 100% 100%, 0% 100%)", background: "linear-gradient(180deg, rgba(255,220,170,0.20) 0%, rgba(200,190,220,0.07) 50%, transparent 92%)", filter: "blur(26px)" }} />
    {/* 长椅 */}
    {Array.from({ length: 4 }).map((_, i) => {
      const y = 760 + i * 78;
      const w = 1200 - i * 40;
      const x = 360 + i * 20;
      const op = 0.55 + i * 0.12;
      return (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: 16, background: `rgba(6,8,10,${op})` }}>
          <div style={{ position: "absolute", left: 40, top: 14, width: 8, height: 42, background: "rgba(6,8,10,0.8)" }} />
          <div style={{ position: "absolute", right: 40, top: 14, width: 8, height: 42, background: "rgba(6,8,10,0.8)" }} />
        </div>
      );
    })}
    {/* 蜡烛 */}
    {[0, 1, 2].map((i) => {
      const cx = 420 + i * 540;
      const cy = 820;
      return (
        <div key={i} style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0 }}>
          <div style={{ position: "absolute", left: -5, top: -40, width: 10, height: 40, background: "#D8CBB0" }} />
          <div style={{ position: "absolute", left: -9, top: -56, width: 18, height: 18, borderRadius: "50%", background: "radial-gradient(circle,#FFF2C8,transparent 70%)", filter: "blur(2px)", opacity: 0.8 + 0.2 * Math.sin(f / 8 + i) }} />
        </div>
      );
    })}
    {/* 跪着的人影 */}
    <div style={{ position: "absolute", left: 900, top: 700, width: 120, height: 150 }}>
      <svg width="120" height="150" viewBox="0 0 120 150">
        <ellipse cx="60" cy="26" rx="13" ry="14" fill="#050708" />
        <path d="M60 42 C72 42 80 50 82 62 L86 96 L34 96 L38 62 C40 50 48 42 60 42 Z" fill="#050708" />
        <path d="M36 94 L84 94 L92 112 L28 112 Z" fill="#050708" />
        <path d="M30 112 L96 136 L96 146 L26 132 Z" fill="#050708" />
      </svg>
    </div>
    {/* 雾 */}
    <div style={{ position: "absolute", left: 0, top: 500, width: "100%", height: 500, background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(150,170,190,0.10) 0%, transparent 72%)", filter: "blur(30px)" }} />
    <div style={{ position: "absolute", left: 0, top: 980, width: "100%", height: 100, background: "linear-gradient(180deg, transparent, #020304)" }} />
  </AbsoluteFill>
);

/* ---------------- 5. 台阶 ---------------- */
export const Stairs: React.FC<{ f: number; tone?: SceneTone }> = ({ f, tone = SCENE_TONES.moon }) => (
  <AbsoluteFill style={{ background: tone.wall2 }}>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${tone.wall} 0%, ${tone.wall2} 60%, ${tone.floor} 100%)` }} />
    {/* 门廊（在台阶之后，被台阶遮住下半） */}
    <div style={{ position: "absolute", left: 1180, top: 150, width: 480, height: 700, background: "rgba(0,0,0,0.30)", borderLeft: "14px solid rgba(0,0,0,0.42)", borderRight: "14px solid rgba(0,0,0,0.42)", borderTop: "14px solid rgba(0,0,0,0.42)" }} />
    <div style={{ position: "absolute", left: 1194, top: 164, width: 452, height: 686, background: "linear-gradient(180deg, rgba(255,214,160,0.22) 0%, rgba(255,190,120,0.05) 70%)", filter: "blur(10px)" }} />
    {/* 台阶：踏面 + 立面 */}
    <svg width={1920} height={640} style={{ position: "absolute", left: 640, top: 420 }}>
      {Array.from({ length: 8 }).map((_, i) => {
        const y = i * 78;
        const w = 900 - i * 40;
        const x = 100 + i * 20;
        return (
          <g key={i}>
            <rect x={x} y={y} width={w} height={58} fill={`rgb(${132 - i * 5},${139 - i * 5},${144 - i * 5})`} />
            <rect x={x} y={y + 58} width={w} height={20} fill={`rgb(${74 - i * 4},${82 - i * 4},${88 - i * 4})`} />
            <rect x={x} y={y} width={w} height={3} fill="rgba(255,255,255,0.35)" />
          </g>
        );
      })}
    </svg>
    {/* 坐在台阶上的人影 */}
    <div style={{ position: "absolute", left: 1290, top: 792, width: 120, height: 140 }}>
      <svg width="120" height="140" viewBox="0 0 120 140">
        <ellipse cx="62" cy="24" rx="12" ry="13" fill="#1A2228" />
        <path d="M62 40 C74 40 82 48 84 60 L88 96 L36 96 L40 60 C42 48 50 40 62 40 Z" fill="#1A2228" />
        <path d="M36 94 L92 94 L98 106 L34 106 Z" fill="#1A2228" />
        <path d="M42 104 L42 132 M84 104 L84 132" stroke="#1A2228" strokeWidth="11" />
        <path d="M30 132 L54 132 M72 132 L96 132" stroke="#1A2228" strokeWidth="8" strokeLinecap="round" />
      </svg>
    </div>
    {/* 尘 */}
    {Array.from({ length: 30 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: (R(i, 1) * 1200 + f * 0.6) % 1200 + 500, top: (R(i, 2) * 600 + f * 0.2) % 600 + 300, width: 2 + R(i, 3) * 3, height: 2 + R(i, 3) * 3, borderRadius: "50%", background: tone.ink, opacity: 0.12 + R(i, 4) * 0.2 }} />
    ))}
    <div style={{ position: "absolute", left: 0, top: 980, width: "100%", height: 100, background: "linear-gradient(180deg, transparent, rgba(0,0,0,0.7))" }} />
  </AbsoluteFill>
);
