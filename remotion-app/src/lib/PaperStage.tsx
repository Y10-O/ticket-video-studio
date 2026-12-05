import React, { useId } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ShadowFigure } from "./ShadowTheatre";

/* ============================================================
   PaperStage · 纸剧场
   参考语法：分层剪纸布景 + 单一光源 + 纯黑剪影 + 纸纹/柔光
   色锚点：夜蓝 / 羊皮纸暖光 / 唯一红色（苹果）
   ============================================================ */

export const PP = {
  ink: "#020406",
  night: "#050B12",
  night2: "#0B1A26",
  blue: "#16324A",
  blueHi: "#9FC8D8",
  moon: "#E6F1F4",
  warm: "#F2C46B",
  warmHi: "#FFE3B0",
  warmDeep: "#B87A2E",
  parchment: "#D8C29A",
  parchmentHi: "#F1E5C9",
  paperInk: "#2A2118",
  red: "#C23327",
  redHi: "#E8664C",
  cream: "#F3EAD8",
  dim: "#9DA9B0",
  ivory: "#E8DCC4",
  gold: "#E9C27A",
};

export type PToneKey = "night" | "dawn" | "coffee" | "moon" | "dusk" | "ivory" | "sunrise";

type PTone = {
  sky: [string, string, string];
  wall: [string, string];
  floor: [string, string];
  light: string;
  lit: boolean;
  ink: string;
  label: string;
  wallpaper: "tulip" | "stripe" | "panel" | "none";
};

export const PTONES: Record<PToneKey, PTone> = {
  night: {
    sky: ["#03070C", "#071420", "#020407"],
    wall: ["#0B1A26", "#050D14"],
    floor: ["#0A141C", "#020406"],
    light: "#9FC8D8",
    lit: false,
    ink: "#020406",
    label: "rgba(226,238,244,0.55)",
    wallpaper: "stripe",
  },
  dawn: {
    sky: ["#101C26", "#3C4E58", "#0A1116"],
    wall: ["#26363F", "#0E171D"],
    floor: ["#1B272E", "#070B0F"],
    light: "#FFD9A0",
    lit: false,
    ink: "#020406",
    label: "rgba(244,234,216,0.60)",
    wallpaper: "panel",
  },
  coffee: {
    sky: ["#160D07", "#2C1A0D", "#090402"],
    wall: ["#3A2412", "#150C06"],
    floor: ["#25160B", "#070302"],
    light: "#F2C46B",
    lit: false,
    ink: "#020406",
    label: "rgba(243,226,200,0.62)",
    wallpaper: "tulip",
  },
  moon: {
    sky: ["#07111A", "#173044", "#04090E"],
    wall: ["#102231", "#071019"],
    floor: ["#0C1822", "#030609"],
    light: "#A9CFDF",
    lit: false,
    ink: "#020406",
    label: "rgba(226,238,244,0.55)",
    wallpaper: "stripe",
  },
  dusk: {
    sky: ["#1B1210", "#4A2E22", "#0B0707"],
    wall: ["#3B2419", "#170D09"],
    floor: ["#24150E", "#080403"],
    light: "#F5B36A",
    lit: false,
    ink: "#020406",
    label: "rgba(246,230,208,0.60)",
    wallpaper: "tulip",
  },
  sunrise: {
    sky: ["#1A2230", "#7A4A32", "#D89A5A"],
    wall: ["#6A3E2A", "#2A1710"],
    floor: ["#1A120C", "#070504"],
    light: "#FFD9A0",
    lit: false,
    ink: "#020406",
    label: "rgba(255,236,208,0.62)",
    wallpaper: "none",
  },
  ivory: {
    sky: ["#F4EBD9", "#E3D3B6", "#CBB895"],
    wall: ["#EADDC4", "#CDB997"],
    floor: ["#C3AE87", "#917B5B"],
    light: "#FFE9BE",
    lit: true,
    ink: "#2A2118",
    label: "rgba(42,33,24,0.58)",
    wallpaper: "panel",
  },
};

/* ---------------- 墙纸 ---------------- */
const Wallpaper: React.FC<{ kind: PTone["wallpaper"]; color: string; opacity?: number }> = ({ kind, color, opacity = 0.32 }) => {
  const uid = useId().replace(/:/g, "");
  if (kind === "none") return null;
  return (
    <AbsoluteFill style={{ opacity }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="none">
        <defs>
          {kind === "tulip" ? (
            <pattern id={`pw-${uid}`} width="128" height="160" patternUnits="userSpaceOnUse">
              <g fill="none" stroke={color} strokeWidth="1.6" opacity="0.7">
                <path d="M64 42 C53 31 51 15 60 8 C62 19 66 21 68 16 C70 23 75 21 76 10 C85 18 82 34 72 42 Z" />
                <path d="M68 42 L68 78 M68 58 C57 52 50 55 45 62 M68 66 C79 60 86 63 91 70" />
                <path d="M0 0 L0 160 M128 0 L128 160" opacity="0.5" />
              </g>
            </pattern>
          ) : kind === "stripe" ? (
            <pattern id={`pw-${uid}`} width="96" height="96" patternUnits="userSpaceOnUse">
              <path d="M24 0 L24 96 M72 0 L72 96" stroke={color} strokeWidth="1.2" opacity="0.5" />
              <path d="M0 48 L96 48" stroke={color} strokeWidth="1" opacity="0.22" />
            </pattern>
          ) : (
            <pattern id={`pw-${uid}`} width="180" height="180" patternUnits="userSpaceOnUse">
              <rect x="12" y="12" width="156" height="156" fill="none" stroke={color} strokeWidth="1.4" opacity="0.5" />
              <rect x="30" y="30" width="120" height="120" fill="none" stroke={color} strokeWidth="1" opacity="0.28" />
            </pattern>
          )}
        </defs>
        <rect width="1920" height="1080" fill={`url(#pw-${uid})`} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- 世界：墙 + 地板 + 光 ---------------- */
export const PaperWorld: React.FC<{
  tone?: PToneKey;
  floorY?: number;
  lightX?: number;
  lightY?: number;
  lightR?: number;
  wallpaper?: boolean;
  children?: React.ReactNode;
}> = ({ tone = "night", floorY = 812, lightX = 1420, lightY = 280, lightR = 760, wallpaper = true, children }) => {
  const f = useCurrentFrame();
  const t = PTONES[tone] ?? PTONES.night;
  const breathe = 1 + 0.026 * Math.sin(f / 38);
  return (
    <AbsoluteFill style={{ background: t.sky[2] }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${t.sky[0]} 0%, ${t.sky[1]} 54%, ${t.sky[2]} 100%)` }} />
      {/* 后墙 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: floorY, background: `linear-gradient(180deg, ${t.wall[0]} 0%, ${t.wall[1]} 100%)` }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse ${lightR}px ${lightR * 0.9}px at ${lightX}px ${lightY}px, rgba(242,196,107,${t.lit ? 0.34 : 0.24}) 0%, rgba(200,150,70,0.08) 42%, transparent 70%)`, mixBlendMode: "screen", transform: `scale(${breathe})`, transformOrigin: `${lightX}px ${lightY}px` }} />
        {wallpaper ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              WebkitMaskImage: `radial-gradient(ellipse ${lightR * 0.92}px ${lightR * 0.95}px at ${lightX}px ${lightY}px, #000 0%, rgba(0,0,0,0.55) 46%, transparent 76%)`,
              maskImage: `radial-gradient(ellipse ${lightR * 0.92}px ${lightR * 0.95}px at ${lightX}px ${lightY}px, #000 0%, rgba(0,0,0,0.55) 46%, transparent 76%)`,
            }}
          >
            <Wallpaper kind={t.wallpaper} color={tone === "ivory" ? "#8B7656" : PP.warmDeep} opacity={tone === "ivory" ? 0.20 : 0.30} />
          </div>
        ) : null}
        {/* 缓慢漂移的雾光：每镜都有肉眼可见的位移 */}
        <div style={{ position: "absolute", left: 160 + Math.sin(f / 72) * 620, top: -300 + Math.cos(f / 131) * 180, width: 1180, height: 1180, background: `radial-gradient(circle, ${t.lit ? "rgba(255,244,220,0.26)" : "rgba(214,232,244,0.115)"} 0%, transparent 62%)`, mixBlendMode: "screen", pointerEvents: "none" }} />
        <div style={{ position: "absolute", left: -240 + Math.cos(f / 108) * 520, top: 120 + Math.sin(f / 88) * 140, width: 900, height: 900, background: `radial-gradient(circle, ${t.lit ? "rgba(255,232,190,0.18)" : "rgba(180,210,230,0.07)"} 0%, transparent 60%)`, mixBlendMode: "screen", pointerEvents: "none" }} />
        {/* 左侧暗角 */}
        <AbsoluteFill style={{ background: t.lit ? "linear-gradient(90deg, rgba(60,40,20,0.26) 0%, rgba(60,40,20,0.10) 18%, transparent 42%)" : "linear-gradient(90deg, rgba(2,4,6,0.88) 0%, rgba(2,4,6,0.55) 18%, rgba(2,4,6,0.08) 42%, transparent 62%)" }} />
        {/* 顶部压暗 */}
        <AbsoluteFill style={{ background: t.lit ? "linear-gradient(180deg, rgba(60,40,20,0.14) 0%, transparent 26%)" : "linear-gradient(180deg, rgba(2,4,6,0.72) 0%, transparent 26%)" }} />
      </div>
      {/* 踢脚线 */}
      <div style={{ position: "absolute", left: 0, top: floorY - 18, width: "100%", height: 18, background: tone === "ivory" ? "#A98F68" : "#070B0E", boxShadow: "inset 0 2px 2px rgba(255,230,190,0.10)" }} />
      <div style={{ position: "absolute", left: 0, top: floorY - 18, width: "100%", height: 1.5, background: t.lit ? "rgba(120,90,50,0.5)" : "rgba(242,196,107,0.26)" }} />
      {/* 地板 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: floorY, bottom: 0, background: `linear-gradient(180deg, ${t.floor[0]} 0%, ${t.floor[1]} 100%)` }} />
      <svg width="1920" height={1080 - floorY} viewBox={`0 0 1920 ${1080 - floorY}`} style={{ position: "absolute", left: 0, top: floorY }} preserveAspectRatio="none">
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={i} x1={i * 210 - 120} y1={0} x2={-260 + i * 300} y2={1080 - floorY} stroke={t.lit ? "rgba(90,70,45,0.16)" : "rgba(242,196,107,0.05)"} strokeWidth={1.2} />
        ))}
        <line x1={0} y1={(1080 - floorY) * 0.42} x2={1920} y2={(1080 - floorY) * 0.42} stroke={t.lit ? "rgba(90,70,45,0.12)" : "rgba(242,196,107,0.04)"} strokeWidth={1} />
      </svg>
      {/* 地板光池 */}
      <div style={{ position: "absolute", left: lightX - 520, top: floorY - 40, width: 1040, height: 320, background: `radial-gradient(ellipse 46% 46% at 50% 26%, rgba(242,196,107,${t.lit ? 0.30 : 0.22}) 0%, rgba(180,120,50,0.08) 48%, transparent 76%)`, filter: "blur(22px)", mixBlendMode: "screen", opacity: breathe }} />
      {children}
    </AbsoluteFill>
  );
};

/* ---------------- 窗 ---------------- */
export const PaperWindow: React.FC<{
  x: number; y: number; w: number; h: number;
  arch?: boolean; lit?: boolean; moon?: boolean; rain?: boolean; city?: boolean; dawn?: boolean;
  tone?: PToneKey;
}> = ({ x, y, w, h, arch = false, lit = false, moon = true, rain = false, city = false, dawn = false, tone = "night" }) => {
  const f = useCurrentFrame();
  const uid = useId().replace(/:/g, "");
  const frameCol = lit ? "#5A3A18" : tone === "ivory" ? "#8A7354" : "#1C2A33";
  const sky = lit
    ? ["#FFE9BE", "#EFB267", "#A96B2B"]
    : dawn
      ? ["#DCEBF2", "#F6D9A8", "#C89A6A"]
      : ["#16324A", "#0C2234", "#081420"];
  const radius = arch ? `${w * 0.5}px ${w * 0.5}px 0 0` : "2px";
  return (
    <div style={{ position: "absolute", left: x - 14, top: y - 14, width: w + 28, height: h + 28 }}>
      {/* 外光晕 */}
      <div style={{ position: "absolute", left: -w * 0.35, top: -h * 0.25, width: w * 1.7, height: h * 1.6, background: `radial-gradient(ellipse at 50% 46%, ${lit ? "rgba(255,220,160,0.40)" : "rgba(120,170,200,0.20)"} 0%, transparent 68%)`, filter: "blur(26px)", mixBlendMode: "screen" }} />
      {/* 窗框 */}
      <div style={{ position: "absolute", inset: 0, background: frameCol, borderRadius: arch ? `${(w + 28) * 0.5}px ${(w + 28) * 0.5}px 0 0` : 2, boxShadow: "inset 0 0 0 3px rgba(0,0,0,0.45)" }} />
      {/* 玻璃 */}
      <div style={{ position: "absolute", left: 14, top: 14, width: w, height: h, borderRadius: radius, overflow: "hidden", background: `linear-gradient(180deg, ${sky[0]} 0%, ${sky[1]} 58%, ${sky[2]} 100%)`, boxShadow: "inset 0 0 40px rgba(0,0,0,0.55)" }}>
        {moon ? <div style={{ position: "absolute", left: w * 0.66, top: h * 0.14, width: Math.min(w, h) * 0.14, height: Math.min(w, h) * 0.14, borderRadius: "50%", background: "radial-gradient(circle at 38% 34%, #FFFFFF 0%, #DDEBF2 46%, rgba(190,215,228,0.15) 72%, transparent 74%)", boxShadow: "0 0 34px 8px rgba(210,235,245,0.35)" }} /> : null}
        {city ? (
          <svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
            <path d={`M0 ${h * 0.72} L${w * 0.09} ${h * 0.72} L${w * 0.09} ${h * 0.58} L${w * 0.16} ${h * 0.58} L${w * 0.16} ${h * 0.48} L${w * 0.22} ${h * 0.48} L${w * 0.22} ${h * 0.66} L${w * 0.31} ${h * 0.66} L${w * 0.31} ${h * 0.54} L${w * 0.38} ${h * 0.54} L${w * 0.38} ${h * 0.70} L${w * 0.52} ${h * 0.70} L${w * 0.52} ${h * 0.60} L${w * 0.60} ${h * 0.60} L${w * 0.60} ${h * 0.44} L${w * 0.67} ${h * 0.44} L${w * 0.67} ${h * 0.64} L${w * 0.78} ${h * 0.64} L${w * 0.78} ${h * 0.56} L${w * 0.86} ${h * 0.56} L${w * 0.86} ${h * 0.72} L${w} ${h * 0.72} L${w} ${h} L0 ${h} Z`} fill="rgba(3,8,12,0.92)" />
            {Array.from({ length: 16 }).map((_, i) => (
              <rect key={i} x={w * (0.08 + (i % 8) * 0.11)} y={h * (0.62 + Math.floor(i / 8) * 0.08)} width={2.2} height={3.2} fill="rgba(242,196,107,0.55)" opacity={0.5} />
            ))}
          </svg>
        ) : null}
        {rain ? (
          <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
            {Array.from({ length: 34 }).map((_, i) => {
              const sp = 6 + (i % 7) * 2.2;
              const px = (i * 79 + f * 1.1) % (w + 40);
              const py = (i * 53 + f * sp) % (h + 60);
              return <div key={i} style={{ position: "absolute", left: px, top: py, width: 1.3, height: 16 + (i % 5) * 5, background: "linear-gradient(180deg, transparent, rgba(205,230,240,0.55))", transform: "rotate(12deg)" }} />;
            })}
          </div>
        ) : null}
        {/* 玻璃反光 */}
        <div style={{ position: "absolute", left: -w * 0.1, top: -h * 0.2, width: w * 0.7, height: h * 1.3, background: "linear-gradient(102deg, transparent 28%, rgba(235,245,250,0.10) 42%, transparent 56%)", transform: "rotate(8deg)" }} />
      </div>
      {/* 窗棂 */}
      <div style={{ position: "absolute", left: 14 + w / 2 - 2.5, top: 14, width: 5, height: h, background: frameCol }} />
      <div style={{ position: "absolute", left: 14, top: 14 + h * 0.48, width: w, height: 4, background: frameCol }} />
      {arch ? <div style={{ position: "absolute", left: 14, top: 14, width: w, height: h, borderRadius: radius, border: `2px solid rgba(255,230,190,0.16)` }} /> : null}
      {/* 窗台 */}
      <div style={{ position: "absolute", left: -18, top: h + 14, width: w + 36, height: 12, background: frameCol, boxShadow: "0 10px 24px rgba(0,0,0,0.55)" }} />
    </div>
  );
};

/* ---------------- 门 / 门外的暖房间 ---------------- */
export const PaperDoor: React.FC<{
  x: number; bottom?: number; w?: number; h?: number; open?: number;
  beyond?: "family" | "empty" | "light" | "hall";
  doorTone?: PToneKey;
}> = ({ x, bottom = 812, w = 260, h = 560, open = 0.42, beyond = "light", doorTone = "coffee" }) => {
  const f = useCurrentFrame();
  const flick = 1 + 0.05 * Math.sin(f / 6.2) + 0.03 * Math.sin(f / 2.4);
  const panelW = w * (0.56 + open * 0.30);
  return (
    <div style={{ position: "absolute", left: x, top: bottom - h, width: w, height: h }}>
      {/* 门洞里的暖房间 */}
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #3A2412 0%, #2A160A 56%, #120A05 100%)`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -w * 0.2, top: h * 0.06, width: w * 1.5, height: h * 0.9, background: "radial-gradient(ellipse at 52% 38%, rgba(255,214,150,0.55) 0%, rgba(230,170,90,0.18) 46%, transparent 72%)", filter: "blur(8px)", mixBlendMode: "screen", opacity: flick }} />
        {beyond === "family" ? (
          <>
            {/* 远处餐桌与三个人影 */}
            <div style={{ position: "absolute", left: w * 0.08, right: w * 0.02, top: h * 0.56, height: 8, background: "#1A0D06" }} />
            <div style={{ position: "absolute", left: w * 0.4, top: 0, width: 2, height: h * 0.20, background: "rgba(255,220,160,0.35)" }} />
            <div style={{ position: "absolute", left: w * 0.25, top: h * 0.16, width: w * 0.34, height: h * 0.10, borderRadius: "50% 50% 40% 40%", background: "linear-gradient(180deg,#120A05,#2E1A0C)", borderBottom: "2px solid rgba(255,226,170,0.5)", boxShadow: "0 6px 26px 8px rgba(242,196,107,0.22)" }} />
            {[0.22, 0.48, 0.74].map((px, i) => (
              <div key={i} style={{ position: "absolute", left: w * px, top: h * 0.42, width: w * 0.13, height: h * 0.30, opacity: 0.9 }}>
                <svg width="100%" height="100%" viewBox="0 0 40 100">
                  <circle cx="20" cy="17" r="10" fill="#0A0503" />
                  <path d="M6 100 C6 60 10 42 20 42 C30 42 34 60 34 100 Z" fill="#0A0503" />
                </svg>
              </div>
            ))}
            <div style={{ position: "absolute", left: w * 0.20, top: h * 0.40, width: w * 0.62, height: h * 0.24, background: "radial-gradient(ellipse at 50% 60%, rgba(242,196,107,0.22) 0%, transparent 70%)", filter: "blur(8px)", mixBlendMode: "screen" }} />
          </>
        ) : null}
        {beyond === "empty" ? (
          <>
            <div style={{ position: "absolute", left: w * 0.18, top: h * 0.55, width: w * 0.6, height: 3, background: "rgba(200,220,230,0.22)" }} />
            <div style={{ position: "absolute", left: w * 0.26, top: h * 0.42, width: w * 0.18, height: h * 0.13, background: "#020406", border: "2px solid rgba(160,190,205,0.16)" }} />
          </>
        ) : null}
        {beyond === "hall" ? (
          <>
            <div style={{ position: "absolute", left: w * 0.30, top: h * 0.10, width: w * 0.34, height: h * 0.5, border: "2px solid rgba(242,196,107,0.20)", background: "rgba(120,70,30,0.12)" }} />
            <div style={{ position: "absolute", left: w * 0.36, top: h * 0.18, width: 2, height: h * 0.34, background: "rgba(242,196,107,0.35)" }} />
          </>
        ) : null}
      </div>
      {/* 门板：向外开，深色，边缘受光 */}
      <div style={{ position: "absolute", left: 0, top: 0, width: panelW, height: h, background: `linear-gradient(90deg, #050809 0%, #080D10 62%, #0C1318 100%)`, boxShadow: "inset -4px 0 10px rgba(0,0,0,0.9), 4px 0 18px rgba(0,0,0,0.6)", transformOrigin: "0% 50%", transform: `perspective(900px) rotateY(${-8 - open * 22}deg)` }}>
        <div style={{ position: "absolute", left: 14, top: 18, right: 14, bottom: 18, border: "1.5px solid rgba(242,196,107,0.10)" }} />
        <div style={{ position: "absolute", right: 8, top: h * 0.47, width: 9, height: 9, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #FFE6B4, #8A5A24 70%, #3A2412)", boxShadow: "0 0 10px rgba(242,196,107,0.6)" }} />
      </div>
      {/* 门缝光 */}
      <div style={{ position: "absolute", left: panelW, top: 0, width: 3, height: h, background: "linear-gradient(180deg, #FFF2D2, #F2C46B 52%, #8A5A24)", opacity: Math.min(1, 0.9 * flick), boxShadow: "0 0 24px 8px rgba(242,196,107,0.5)" }} />
      {/* 门框 */}
      <div style={{ position: "absolute", left: -16, top: -16, width: w + 32, height: 16, background: "#0A0D0F", boxShadow: "inset 0 2px 2px rgba(242,196,107,0.16)" }} />
      <div style={{ position: "absolute", left: -16, top: 0, width: 16, height: h, background: "linear-gradient(90deg, #0A0D0F, #141B1F)" }} />
      <div style={{ position: "absolute", left: w, top: 0, width: 16, height: h, background: "linear-gradient(90deg, #141B1F, #0A0D0F)" }} />
      {/* 地面光带 */}
      <div style={{ position: "absolute", left: -40, top: h, width: w * 1.8, height: 120, background: "linear-gradient(180deg, rgba(242,196,107,0.28) 0%, transparent 78%)", filter: "blur(18px)", mixBlendMode: "screen", opacity: 0.9 * flick }} />
    </div>
  );
};

/* ---------------- 床 ---------------- */
export const PaperBed: React.FC<{
  x: number; y?: number; w?: number; scale?: number; stripped?: boolean; lit?: boolean; side?: "left" | "right"; cream?: boolean;
}> = ({ x, y = 812, w = 720, scale = 1, stripped = false, lit = false, side = "right", cream = false }) => {
  const H = 340 * scale;
  const rim = lit ? "rgba(255,220,160,0.55)" : "rgba(160,200,220,0.34)";
  const W = w * scale;
  return (
    <div style={{ position: "absolute", left: x, top: y - H, width: W, height: H }}>
      <svg width="100%" height="100%" viewBox="0 0 720 340" style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id="pb-frame" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0B1114" />
            <stop offset="100%" stopColor="#030506" />
          </linearGradient>
          <linearGradient id="pb-mattress" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#222C30" />
            <stop offset="100%" stopColor="#0B1012" />
          </linearGradient>
          <linearGradient id="pb-blanket" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#183038" />
            <stop offset="58%" stopColor="#0C1C22" />
            <stop offset="100%" stopColor="#050B0E" />
          </linearGradient>
          <linearGradient id="pb-pillow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5A5B52" />
            <stop offset="100%" stopColor="#232420" />
          </linearGradient>
          <linearGradient id="pb-cream" x1="0" y1="0" x2="0.15" y2="1">
            <stop offset="0%" stopColor="#EFE2C6" />
            <stop offset="52%" stopColor="#D8C39E" />
            <stop offset="100%" stopColor="#B39A72" />
          </linearGradient>
          <linearGradient id="pb-pillow-cream" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FBF2DC" />
            <stop offset="100%" stopColor="#CDBA96" />
          </linearGradient>
        </defs>
        {/* 床脚 / 床头 */}
        <rect x="14" y="64" width="34" height="250" rx="8" fill="url(#pb-frame)" stroke="rgba(255,230,190,0.10)" strokeWidth="1.2" />
        <rect x="672" y="40" width="34" height="276" rx="8" fill="url(#pb-frame)" stroke="rgba(255,230,190,0.10)" strokeWidth="1.2" />
        <rect x="30" y="30" width="20" height="42" rx="8" fill="#0A0F12" />
        <rect x="670" y="18" width="20" height="42" rx="8" fill="#0A0F12" />
        {/* 床头板 */}
        <rect x="592" y="52" width="86" height="238" rx="10" fill="#080D10" stroke={lit ? "rgba(255,220,160,0.34)" : "rgba(255,230,190,0.12)"} strokeWidth="1.4" />
        <rect x="604" y="68" width="62" height="200" rx="6" fill="none" stroke="rgba(242,196,107,0.12)" strokeWidth="1" />
        {/* 床架 */}
        <rect x="20" y="228" width="678" height="42" rx="6" fill="url(#pb-frame)" stroke="rgba(255,230,190,0.10)" strokeWidth="1" />
        {/* 床垫 */}
        <rect x="40" y="196" width="646" height="42" rx="10" fill="url(#pb-mattress)" stroke="rgba(255,230,190,0.08)" strokeWidth="1" />
        <rect x="44" y="196" width="638" height="5" rx="2.5" fill="rgba(255,230,190,0.10)" />
        {/* 床单 / 被子 */}
        {!stripped ? (
          <>
            <path d="M56 204 C160 186 300 196 404 190 C500 184 596 190 660 198 L660 232 C560 238 470 230 380 236 C290 242 180 236 56 240 Z" fill={cream ? "url(#pb-cream)" : "url(#pb-blanket)"} />
            {/* 床裙：垂下来的布 */}
            <path d="M56 238 C180 244 300 238 380 242 C470 246 570 240 660 234 L660 256 C560 262 470 254 380 260 C290 266 180 260 56 262 Z" fill={cream ? "#8E7A5C" : "#071015"} opacity="0.92" />
            <path d="M120 240 C122 250 120 258 118 264 M260 242 C262 252 260 260 258 266 M540 240 C542 250 540 258 538 264 M620 236 C622 246 620 254 618 260" stroke="rgba(255,230,190,0.10)" strokeWidth="1.3" fill="none" />
            {/* 掀开的一角：露出浅色床单 */}
            <path d="M470 194 C520 188 592 190 642 196 C644 204 642 212 636 216 C590 212 522 210 472 206 Z" fill="#B9B3A2" opacity="0.50" />
            <path d="M470 194 C520 188 592 190 642 196" fill="none" stroke="rgba(255,250,235,0.30)" strokeWidth="1.6" />
            <path d="M110 206 C180 198 240 206 300 202" fill="none" stroke={rim} strokeWidth="1.4" opacity="0.28" />
            <path d="M250 210 C330 202 400 210 470 204" fill="none" stroke={rim} strokeWidth="1.2" opacity="0.20" />
            <path d="M420 208 C500 200 570 206 640 202" fill="none" stroke={rim} strokeWidth="1.2" opacity="0.16" />
            <path d="M120 232 C124 250 118 268 110 282 L150 284 C158 264 160 246 158 230 Z" fill="#0A171C" opacity="0.9" />
            <path d="M560 234 C566 252 560 272 552 286 L596 286 C604 264 604 246 600 230 Z" fill="#0A171C" opacity="0.9" />
            {/* 枕头 */}
            <path d="M520 166 C552 154 606 154 640 166 C652 178 650 194 636 200 C604 210 552 210 524 200 C510 192 508 176 520 166 Z" fill={cream ? "url(#pb-pillow-cream)" : "url(#pb-pillow)"} stroke="rgba(255,230,190,0.14)" strokeWidth="1.2" />
            <path d="M526 170 C560 162 606 162 634 172" fill="none" stroke="rgba(255,240,215,0.22)" strokeWidth="1.6" />
          </>
        ) : (
          <>
            <path d="M56 204 L660 204 L660 228 L56 228 Z" fill="#141C20" opacity="0.7" />
            <path d="M56 204 L660 204" stroke={rim} strokeWidth="1.2" opacity="0.26" />
            <path d="M90 206 C100 220 96 238 88 252" stroke="#0B1216" strokeWidth="10" strokeLinecap="round" opacity="0.8" />
          </>
        )}
        {/* 床腿 */}
        <rect x="46" y="268" width="16" height="66" rx="4" fill="#070B0D" />
        <rect x="648" y="268" width="16" height="66" rx="4" fill="#070B0D" />
        {/* 边缘光 */}
        <path d={`M40 198 L686 198`} stroke={rim} strokeWidth="1.2" opacity="0.22" />
        <path d={`M20 228 L698 228`} stroke={rim} strokeWidth="1" opacity="0.16" />
      </svg>
    </div>
  );
};

/* ---------------- 闹钟 ---------------- */
export const PaperClock: React.FC<{
  cx: number; cy: number; r: number; hour?: number; minute?: number; lit?: boolean; face?: string; glow?: boolean;
}> = ({ cx, cy, r, hour = 0.6, minute = 2.2, lit = false, face, glow = true }) => {
  const f = useCurrentFrame();
  const uid = useId().replace(/:/g, "");
  const tick = Array.from({ length: 12 });
  return (
    <div style={{ position: "absolute", left: cx - r * 1.25, top: cy - r * 1.35, width: r * 2.5, height: r * 2.7 }}>
      {glow ? <div style={{ position: "absolute", left: r * 0.1, top: r * 0.15, width: r * 2.3, height: r * 2.3, background: `radial-gradient(circle, rgba(255,220,160,${lit ? 0.34 : 0.22}) 0%, transparent 68%)`, filter: "blur(24px)", mixBlendMode: "screen", opacity: 0.9 + 0.1 * Math.sin(f / 22) }} /> : null}
      <svg width="100%" height="100%" viewBox={`0 0 ${r * 2.5} ${r * 2.7}`} style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id={`pc-face-${uid}`} cx="0.42" cy="0.36" r="0.75">
            <stop offset="0%" stopColor="#F6EBD2" />
            <stop offset="66%" stopColor="#DCC9A4" />
            <stop offset="100%" stopColor="#B99E73" />
          </radialGradient>
          <linearGradient id={`pc-metal-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#6A5636" />
            <stop offset="48%" stopColor="#2A2118" />
            <stop offset="100%" stopColor="#0C0906" />
          </linearGradient>
        </defs>
        {/* 铃 */}
        <ellipse cx={r * 0.55} cy={r * 0.34} rx={r * 0.30} ry={r * 0.20} fill={`url(#pc-metal-${uid})`} stroke="rgba(255,230,190,0.26)" strokeWidth="1.4" transform={`rotate(-28 ${r * 0.55} ${r * 0.34})`} />
        <ellipse cx={r * 1.95} cy={r * 0.34} rx={r * 0.30} ry={r * 0.20} fill={`url(#pc-metal-${uid})`} stroke="rgba(255,230,190,0.26)" strokeWidth="1.4" transform={`rotate(28 ${r * 1.95} ${r * 0.34})`} />
        {/* 脚 */}
        <rect x={r * 0.55} y={r * 1.95} width={r * 0.22} height={r * 0.34} rx={r * 0.06} fill="#1A130C" transform={`rotate(-12 ${r * 0.66} ${r * 2.0})`} />
        <rect x={r * 1.72} y={r * 1.95} width={r * 0.22} height={r * 0.34} rx={r * 0.06} fill="#1A130C" transform={`rotate(12 ${r * 1.83} ${r * 2.0})`} />
        {/* 外壳 */}
        <circle cx={r * 1.25} cy={r * 1.18} r={r * 0.98} fill={`url(#pc-metal-${uid})`} stroke="rgba(255,230,190,0.30)" strokeWidth="2" />
        {/* 表盘 */}
        <circle cx={r * 1.25} cy={r * 1.18} r={r * 0.80} fill={`url(#pc-face-${uid})`} stroke="#3A2C1B" strokeWidth="2" />
        <circle cx={r * 1.25} cy={r * 1.18} r={r * 0.72} fill="none" stroke="rgba(80,60,35,0.30)" strokeWidth="1" />
        {/* 刻度 */}
        {tick.map((_, i) => {
          const a = (i * Math.PI) / 6;
          const inner = r * (i % 3 === 0 ? 0.60 : 0.66);
          const outer = r * 0.72;
          return <line key={i} x1={r * 1.25 + Math.sin(a) * inner} y1={r * 1.18 - Math.cos(a) * inner} x2={r * 1.25 + Math.sin(a) * outer} y2={r * 1.18 - Math.cos(a) * outer} stroke="#3A2C1B" strokeWidth={i % 3 === 0 ? 3 : 1.5} opacity={0.8} />;
        })}
        {/* 数字 12/3/6/9 */}
        <text x={r * 1.25} y={r * 0.56} textAnchor="middle" fontFamily="Georgia, serif" fontSize={r * 0.16} fill="#3A2C1B" opacity="0.8">12</text>
        <text x={r * 1.88} y={r * 1.24} textAnchor="middle" fontFamily="Georgia, serif" fontSize={r * 0.16} fill="#3A2C1B" opacity="0.8">3</text>
        <text x={r * 1.25} y={r * 1.90} textAnchor="middle" fontFamily="Georgia, serif" fontSize={r * 0.16} fill="#3A2C1B" opacity="0.8">6</text>
        <text x={r * 0.62} y={r * 1.24} textAnchor="middle" fontFamily="Georgia, serif" fontSize={r * 0.16} fill="#3A2C1B" opacity="0.8">9</text>
        {/* 指针 */}
        <line x1={r * 1.25} y1={r * 1.18} x2={r * 1.25 + Math.sin(hour) * r * 0.40} y2={r * 1.18 - Math.cos(hour) * r * 0.40} stroke="#241A10" strokeWidth={r * 0.045} strokeLinecap="round" />
        <line x1={r * 1.25} y1={r * 1.18} x2={r * 1.25 + Math.sin(minute) * r * 0.58} y2={r * 1.18 - Math.cos(minute) * r * 0.58} stroke="#241A10" strokeWidth={r * 0.03} strokeLinecap="round" />
        <circle cx={r * 1.25} cy={r * 1.18} r={r * 0.035} fill="#241A10" />
        {face ? <text x={r * 1.25} y={r * 1.52} textAnchor="middle" fontFamily='"STZhongsong","Songti SC",serif' fontSize={r * 0.20} fill="#5A3A18" opacity="0.9">{face}</text> : null}
        {/* 高光 */}
        <path d={`M${r * 0.58} ${r * 1.02} C${r * 0.72} ${r * 0.62} ${r * 1.30} ${r * 0.50} ${r * 1.62} ${r * 0.72}`} fill="none" stroke="rgba(255,245,220,0.34)" strokeWidth={r * 0.035} strokeLinecap="round" />
      </svg>
    </div>
  );
};

/* ---------------- 桌椅 ---------------- */
export const PaperTable: React.FC<{ x: number; y?: number; w?: number; h?: number; s?: number; chairs?: boolean }> = ({ x, y = 812, w = 560, h = 30, s = 1, chairs = true }) => (
  <div style={{ position: "absolute", left: x, top: y - 200 * s, width: w * s, height: 200 * s }}>
    <svg width="100%" height="100%" viewBox="0 0 560 200" style={{ overflow: "visible" }}>
      <rect x="8" y="104" width="544" height="18" rx="4" fill="#0B0D0F" stroke="rgba(242,196,107,0.16)" strokeWidth="1" />
      <rect x="8" y="104" width="544" height="3" fill="rgba(255,230,190,0.18)" />
      <rect x="34" y="122" width="12" height="74" fill="#070A0C" />
      <rect x="514" y="122" width="12" height="74" fill="#070A0C" />
      {chairs ? (
        <>
          <g opacity="0.95">
            <rect x="62" y="58" width="54" height="44" rx="3" fill="#070A0C" stroke="rgba(242,196,107,0.10)" strokeWidth="1" />
            <rect x="62" y="100" width="54" height="8" fill="#0A0E11" />
            <rect x="64" y="108" width="6" height="46" fill="#06090B" />
            <rect x="108" y="108" width="6" height="46" fill="#06090B" />
          </g>
          <g opacity="0.95">
            <rect x="444" y="58" width="54" height="44" rx="3" fill="#070A0C" stroke="rgba(242,196,107,0.10)" strokeWidth="1" />
            <rect x="444" y="100" width="54" height="8" fill="#0A0E11" />
            <rect x="446" y="108" width="6" height="46" fill="#06090B" />
            <rect x="490" y="108" width="6" height="46" fill="#06090B" />
          </g>
        </>
      ) : null}
      <rect x="8" y="104" width="544" height="2" fill="rgba(255,230,190,0.20)" />
    </svg>
  </div>
);

export const PaperChair: React.FC<{ x: number; y?: number; s?: number; rot?: number; empty?: boolean }> = ({ x, y = 812, s = 1, rot = 0, empty = false }) => (
  <div style={{ position: "absolute", left: x - 60 * s, top: y - 200 * s, width: 120 * s, height: 200 * s, transform: `rotate(${rot}deg)`, transformOrigin: "50% 100%", opacity: empty ? 0.9 : 1 }}>
    <svg width="100%" height="100%" viewBox="0 0 120 200" style={{ overflow: "visible" }}>
      <rect x="20" y="18" width="80" height="6" rx="3" fill="#080B0D" stroke="rgba(242,196,107,0.18)" strokeWidth="1" />
      <rect x="26" y="24" width="68" height="62" rx="2" fill="#06090B" stroke="rgba(242,196,107,0.08)" strokeWidth="1" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={34 + i * 15} y="30" width="5" height="50" fill="#0A0E11" opacity="0.9" />)}
      <rect x="16" y="86" width="88" height="9" rx="2" fill="#0A0E11" />
      <rect x="22" y="95" width="7" height="86" fill="#06090B" />
      <rect x="91" y="95" width="7" height="86" fill="#06090B" />
      <rect x="16" y="86" width="88" height="2" fill="rgba(255,230,190,0.16)" />
    </svg>
  </div>
);

export const PaperCrate: React.FC<{ x: number; y?: number; w?: number; h?: number; rot?: number; s?: number }> = ({ x, y = 812, w = 150, h = 120, rot = 0, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y - h * s, width: w * s, height: h * s, transform: `rotate(${rot}deg)`, transformOrigin: "50% 100%" }}>
    <svg width="100%" height="100%" viewBox="0 0 150 120" style={{ overflow: "visible" }}>
      <rect x="4" y="4" width="142" height="112" fill="#0A0D0F" stroke="#1A2227" strokeWidth="2" />
      <path d="M4 38 L146 38 M4 76 L146 76" stroke="rgba(242,196,107,0.12)" strokeWidth="1.4" />
      <path d="M38 4 L38 116 M112 4 L112 116" stroke="rgba(242,196,107,0.10)" strokeWidth="1.4" />
      <path d="M4 4 L146 116" stroke="rgba(242,196,107,0.06)" strokeWidth="1.2" />
      <rect x="4" y="4" width="142" height="3" fill="rgba(169,207,223,0.16)" />
    </svg>
  </div>
);

export const PaperSuitcase: React.FC<{ x: number; y?: number; s?: number }> = ({ x, y = 812, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y - 130 * s, width: 110 * s, height: 130 * s }}>
    <svg width="100%" height="100%" viewBox="0 0 110 130" style={{ overflow: "visible" }}>
      <rect x="6" y="24" width="98" height="100" rx="8" fill="#070B0E" stroke="#1C262D" strokeWidth="2" />
      <rect x="6" y="24" width="98" height="4" fill="rgba(190,220,235,0.16)" />
      <path d="M40 24 L40 4 L70 4 L70 24" fill="none" stroke="#1C262D" strokeWidth="5" />
      <path d="M10 54 L100 54 M10 92 L100 92" stroke="rgba(190,220,235,0.10)" strokeWidth="1.4" />
      <rect x="48" y="48" width="14" height="6" rx="2" fill="#3A2C1B" />
    </svg>
  </div>
);

/* ---------------- 光 / 尘埃 / 雨 ---------------- */
export const LightShaft: React.FC<{ x: number; y: number; w: number; h: number; color?: string; opacity?: number; blur?: number }> = ({ x, y, w, h, color = "242,196,107", opacity = 0.20, blur = 26 }) => (
  <div style={{ position: "absolute", left: x - w * 0.5, top: y, width: w, height: h, clipPath: "polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)", background: `linear-gradient(180deg, rgba(${color},${opacity}) 0%, rgba(${color},${opacity * 0.30}) 48%, transparent 94%)`, filter: `blur(${blur}px)`, mixBlendMode: "screen" }} />
);

export const PaperDust: React.FC<{ x: number; y: number; w: number; h: number; count?: number; color?: string }> = ({ x, y, w, h, count = 54, color = "#FFE2AC" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const rx = Math.sin(i * 127.1 + 311.7) * 43758.5453 % 1;
        const ry = Math.sin(i * 269.5 + 183.3) * 43758.5453 % 1;
        const px = x + Math.abs(rx) * w + Math.sin((f + i * 31) / 46) * 22;
        const py = y + (Math.abs(ry) * h + f * (0.42 + Math.abs(rx) * 0.52)) % h;
        const s = 1 + Math.abs(ry) * 2.4;
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: s, height: s, borderRadius: "50%", background: color, opacity: 0.10 + Math.abs(rx) * 0.34, filter: s > 2 ? "blur(1px)" : undefined }} />;
      })}
    </AbsoluteFill>
  );
};

export const SoundArcs: React.FC<{ x: number; y: number; r?: number; progress?: number; color?: string }> = ({ x, y, r = 320, progress = 1, color = "233,194,122" }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {[0, 1, 2, 3, 4].map((i) => {
      const p = Math.max(0, Math.min(1, progress * 1.6 - i * 0.13));
      return <circle key={i} cx={x} cy={y} r={r * (0.28 + i * 0.18) * p} fill="none" stroke={`rgba(${color},${0.30 * (1 - i * 0.13) * p})`} strokeWidth={1.6} />;
    })}
  </svg>
);

/* ---------------- 边框 / 角标 ---------------- */
export const StageFrame: React.FC<{ left?: string; right?: string; color?: string }> = ({ left = "变形记 · 卡夫卡", right = "文学影像 011", color = "rgba(243,234,216,0.50)" }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 56, top: 40, fontFamily: '"JetBrains Mono", Consolas, monospace', fontSize: 19, letterSpacing: 3, color, textShadow: "0 1px 6px rgba(0,0,0,0.8)" }}>{left}</div>
    <div style={{ position: "absolute", right: 56, top: 40, fontFamily: '"JetBrains Mono", Consolas, monospace', fontSize: 17, letterSpacing: 3, color, textShadow: "0 1px 6px rgba(0,0,0,0.8)" }}>{right}</div>
    <div style={{ position: "absolute", left: 44, top: 34, width: 18, height: 1, background: color, opacity: 0.5 }} />
    <div style={{ position: "absolute", left: 44, top: 34, width: 1, height: 18, background: color, opacity: 0.5 }} />
    <div style={{ position: "absolute", right: 44, top: 34, width: 18, height: 1, background: color, opacity: 0.5 }} />
    <div style={{ position: "absolute", right: 44, top: 34, width: 1, height: 18, background: color, opacity: 0.5 }} />
  </AbsoluteFill>
);

export const Kicker: React.FC<{ text?: string; color?: string; x?: number; y?: number }> = ({ text, color = PP.gold, x = 112, y = 150 }) =>
  text ? (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: '"NotoSerifSC", "Songti SC", SimSun, serif', fontSize: 24, letterSpacing: 5, color, textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
      {text}
    </div>
  ) : null;

export const Note: React.FC<{ text?: string; color?: string; x?: number; y?: number; light?: boolean; maxWidth?: number }> = ({ text, color, x = 112, y = 770, light = false, maxWidth = 760 }) =>
  text ? (
    <div style={{ position: "absolute", left: x, top: y, maxWidth, padding: "4px 10px 5px", borderRadius: 3, background: light ? "linear-gradient(90deg, rgba(255,250,240,0.42), rgba(255,250,240,0.10) 70%, transparent)" : "linear-gradient(90deg, rgba(2,4,6,0.46), rgba(2,4,6,0.12) 70%, transparent)", fontFamily: '"NotoSerifSC", "Songti SC", SimSun, serif', fontSize: 19, lineHeight: 1.5, letterSpacing: 1.2, color: color ?? (light ? "rgba(42,33,24,0.66)" : "rgba(243,234,216,0.52)"), textShadow: light ? "0 1px 0 rgba(255,250,240,0.5)" : "0 1px 8px rgba(0,0,0,0.9)" }}>
      {text}
    </div>
  ) : null;

/* ---------------- 大标题 ---------------- */
export const BigSerif: React.FC<{
  text?: string; x?: number; y?: number; size?: number; color?: string; glow?: string; weight?: number; letter?: number; opacity?: number; align?: "left" | "center";
}> = ({ text, x = 112, y = 330, size = 110, color = PP.cream, glow = "rgba(242,196,107,0.26)", weight = 700, letter = 6, opacity = 1, align = "left" }) =>
  text ? (
    <div style={{ position: "absolute", left: x, top: y, width: align === "center" ? 1920 : undefined, transform: align === "center" ? "translateX(-50%)" : undefined, fontFamily: '"STZhongsong", "华文中宋", "Songti SC", SimSun, serif', fontWeight: weight, fontSize: size, lineHeight: 1.28, letterSpacing: letter, color, opacity, textAlign: align, textShadow: `0 6px 34px rgba(0,0,0,0.9), 0 0 54px ${glow}` }}>
      {text}
    </div>
  ) : null;

/* ---------------- 影子：墙上的巨虫 ---------------- */
export const WallBeetle: React.FC<{ x: number; y: number; s?: number; opacity?: number; color?: string }> = ({ x, y, s = 1, opacity = 0.55, color = "#010203" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 520 * s, height: 300 * s, opacity, filter: "blur(1.6px)" }}>
    <svg width="100%" height="100%" viewBox="0 0 520 300">
      <g fill={color}>
        <ellipse cx="280" cy="160" rx="150" ry="92" />
        <ellipse cx="410" cy="150" rx="42" ry="38" />
        <ellipse cx="448" cy="158" rx="24" ry="26" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ax = 200 + i * 18;
          const ay = 220;
          const bx = ax + (i < 3 ? -70 - i * 18 : 100 + (i - 3) * 22);
          const by = ay + 60 + (i % 2) * 22;
          return <path key={i} d={`M${ax} ${ay} Q${(ax + bx) / 2} ${ay + 20} ${bx} ${by}`} stroke={color} strokeWidth="14" fill="none" strokeLinecap="round" />;
        })}
        <path d="M440 128 Q470 96 492 88" stroke={color} strokeWidth="9" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  </div>
);

/* ---------------- 剪影人物快捷 ---------------- */
export const Person: React.FC<React.ComponentProps<typeof ShadowFigure>> = (p) => <ShadowFigure {...p} />;
/* 前景散景：贴近镜头的柔光斑，给画面加一层纵深（随帧缓慢漂移） */
export const ForeBokeh: React.FC<{ f: number; light?: boolean; count?: number; opacity?: number }> = ({ f, light = false, count = 6, opacity = 1 }) => {
  const rgb = light ? "255,236,196" : "214,232,246";
  const spots = [
    { x: 120, y: 180, r: 150, sx: 22, sy: 16, ph: 0 },
    { x: 1780, y: 130, r: 190, sx: 30, sy: 12, ph: 1.4 },
    { x: 1650, y: 760, r: 120, sx: 18, sy: 24, ph: 2.6 },
    { x: 260, y: 820, r: 100, sx: 26, sy: 18, ph: 3.9 },
    { x: 940, y: 90, r: 80, sx: 14, sy: 10, ph: 5.1 },
    { x: 1360, y: 540, r: 70, sx: 20, sy: 22, ph: 0.7 },
  ].slice(0, count);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>
      {spots.map((s, i) => {
        const dx = Math.sin(f / (120 + i * 17) + s.ph) * s.sx;
        const dy = Math.cos(f / (150 + i * 13) + s.ph) * s.sy;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: s.x - s.r + dx,
              top: s.y - s.r + dy,
              width: s.r * 2,
              height: s.r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(${rgb},${0.16 - i * 0.014}) 0%, rgba(${rgb},${0.05 - i * 0.005}) 46%, transparent 68%)`,
              mixBlendMode: "screen",
            }}
          />
        );
      })}
    </div>
  );
};
