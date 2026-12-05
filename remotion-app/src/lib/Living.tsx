import React from "react";
import { useCurrentFrame } from "remotion";

/* ============================================================
   Living · 会动的道具（2026-12）
   目标不是「插画 + 运镜」，而是动画：画面里始终有东西在演。
   每个场景至少放 1 个 Living 道具 + 1 个 Puppet 动作。
   全部由帧驱动，可循环，不依赖 CSS animation（Remotion 导出更稳）。
   ============================================================ */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** 窗帘：整幅布随气流缓慢起伏，褶皱位置跟着变 */
export const CurtainSway: React.FC<{
  x: number; y: number; w?: number; h?: number; color?: string; amp?: number; speed?: number; opacity?: number;
}> = ({ x, y, w = 160, h = 900, color = "rgba(245,235,211,0.85)", amp = 1, speed = 44, opacity = 1 }) => {
  const f = useCurrentFrame();
  const a = Math.sin(f / speed) * 7 * amp;
  const b = Math.sin(f / (speed * 0.62) + 1.7) * 9 * amp;
  const c = Math.sin(f / (speed * 1.3) + 0.8) * 5 * amp;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity, pointerEvents: "none" }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id="cur-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} />
            <stop offset="55%" stopColor="rgba(206,184,148,0.55)" />
            <stop offset="100%" stopColor="rgba(120,92,60,0.35)" />
          </linearGradient>
        </defs>
        <path
          d={`M0 0 L${w} 0 C${w + 10 + a} ${h * 0.26} ${w - 10 + b} ${h * 0.62} ${w + 6 + c} ${h} L0 ${h} C${-8 - b} ${h * 0.62} ${8 - a} ${h * 0.28} 0 0 Z`}
          fill="url(#cur-g)"
        />
        {Array.from({ length: 5 }).map((_, i) => {
          const px = (i / 4) * w;
          const wave = Math.sin(f / speed + i * 1.3) * 8 * amp;
          return <path key={i} d={`M${px + wave} 0 C${px + wave + 6} ${h * 0.3} ${px + wave - 8} ${h * 0.66} ${px + wave + 4} ${h}`} stroke="rgba(90,66,40,0.18)" strokeWidth="1.4" fill="none" />;
        })}
      </svg>
    </div>
  );
};

/** 烛火 / 油灯：火苗抖动、光晕呼吸 */
export const CandleFlame: React.FC<{ x: number; y: number; s?: number; glow?: string }> = ({ x, y, s = 1, glow = "rgba(255,190,110,0.55)" }) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 9) * 1.6 + Math.sin(f / 3.7) * 0.8;
  const flick = 0.86 + 0.14 * Math.sin(f / 5.1) + 0.05 * Math.sin(f / 2.3);
  return (
    <div style={{ position: "absolute", left: x - 60 * s, top: y - 120 * s, width: 120 * s, height: 140 * s, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 10 * s, top: 30 * s, width: 100 * s, height: 100 * s, background: `radial-gradient(circle, ${glow} 0%, transparent 68%)`, filter: "blur(18px)", opacity: flick }} />
      <svg width="100%" height="100%" viewBox="0 0 120 140" style={{ overflow: "visible" }}>
        <path d={`M60 132 C56 120 52 108 54 100`} stroke="rgba(120,90,55,0.9)" strokeWidth="3" fill="none" />
        <g transform={`translate(${sway} 0) rotate(${sway * 0.7} 60 86)`}>
          <path d="M60 92 C48 82 46 68 54 58 C58 52 62 46 60 36 C70 48 76 62 74 74 C72 84 68 90 60 92 Z" fill="rgba(255,214,140,0.95)" />
          <path d="M60 86 C54 79 54 70 60 62 C64 69 66 77 64 84 Z" fill="rgba(255,248,226,0.95)" />
          <ellipse cx="60" cy="92" rx="5" ry="2.5" fill="#9FC8D8" opacity="0.6" />
        </g>
      </svg>
    </div>
  );
};

/** 热气 / 茶汽：几缕上升的白汽，缓慢左右飘 */
export const Steam: React.FC<{ x: number; y: number; w?: number; h?: number; count?: number; opacity?: number }> = ({
  x, y, w = 120, h = 260, count = 4, opacity = 0.5,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, pointerEvents: "none", opacity }}>
      {Array.from({ length: count }).map((_, i) => {
        const p = ((f / (110 + i * 14) + i * 0.23) % 1);
        const px = w * 0.5 + Math.sin(f / (26 + i * 3) + i) * w * 0.18 + (i - count / 2) * 10;
        const py = h * (1 - p);
        const sz = (14 + i * 4) * (0.7 + p * 0.8);
        return <div key={i} style={{ position: "absolute", left: px - sz / 2, top: py, width: sz, height: sz, borderRadius: "50%", background: "radial-gradient(circle, rgba(240,235,220,0.34) 0%, transparent 70%)", filter: "blur(6px)", opacity: Math.sin(p * Math.PI) * 0.9 }} />;
      })}
    </div>
  );
};

/** 纸页飘落：信纸 / 文件被风卷起，循环下落 */
export const FallingPapers: React.FC<{ x: number; y: number; w?: number; h?: number; count?: number; color?: string; speed?: number }> = ({
  x, y, w = 600, h = 700, count = 7, color = "#E8DCC4", speed = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const p = (((f * speed) / (150 + i * 26) + i * 0.17) % 1);
        const px = (i * 137 + f * speed * (0.35 + (i % 3) * 0.12)) % (w + 80) - 40;
        const py = -60 + p * (h + 120);
        const rot = Math.sin(f / (22 + i * 4) + i) * 26 + (i % 2 ? 8 : -6);
        return (
          <div key={i} style={{ position: "absolute", left: px, top: py, width: 54, height: 68, background: `linear-gradient(160deg, ${color}, rgba(200,180,140,0.75))`, transform: `rotate(${rot}deg)`, opacity: 0.55, boxShadow: "0 4px 10px rgba(0,0,0,0.25)" }}>
            <div style={{ position: "absolute", left: 8, top: 14, right: 8, height: 1, background: "rgba(60,40,20,0.28)" }} />
            <div style={{ position: "absolute", left: 8, top: 24, right: 14, height: 1, background: "rgba(60,40,20,0.20)" }} />
          </div>
        );
      })}
    </div>
  );
};

/** 吊灯：绕固定点摆动，灯下光池同步晃 */
export const SwingLamp: React.FC<{ x: number; y: number; len?: number; s?: number; color?: string }> = ({ x, y, len = 180, s = 1, color = "rgba(242,196,107,0.24)" }) => {
  const f = useCurrentFrame();
  const ang = Math.sin(f / 48) * 3.2;
  return (
    <div style={{ position: "absolute", left: x - 160 * s, top: y, width: 320 * s, height: len + 140, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 160 * s - 1, top: 0, width: 2, height: len, background: "rgba(242,196,107,0.30)", transformOrigin: "50% 0%", transform: `rotate(${ang}deg)` }} />
      <div style={{ position: "absolute", left: 160 * s, top: len, transformOrigin: `0 -${len}px`, transform: `rotate(${ang}deg)` }}>
        <div style={{ position: "absolute", left: -66 * s, top: -22 * s, width: 132 * s, height: 44 * s, borderRadius: "50% 50% 40% 40%", background: "linear-gradient(180deg,#3A2412,#120A05)", borderBottom: "2px solid rgba(255,226,170,0.65)", boxShadow: "0 8px 38px 10px rgba(242,196,107,0.20)" }} />
        <div style={{ position: "absolute", left: -260 * s, top: 0, width: 520 * s, height: 520 * s, background: `radial-gradient(ellipse at 50% 0%, ${color} 0%, transparent 66%)`, filter: "blur(20px)", mixBlendMode: "screen" }} />
      </div>
    </div>
  );
};

/** 玻璃上的雨滴：沿玻璃缓慢下滑，留水痕 */
export const DropsOnGlass: React.FC<{ x: number; y: number; w: number; h: number; count?: number }> = ({ x, y, w, h, count = 10 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const dur = 220 + (i % 5) * 70;
        const p = ((f + i * 53) % dur) / dur;
        const px = ((i * 97) % (w - 20)) + 8 + Math.sin(f / 60 + i) * 3;
        const py = p * (h - 30);
        return (
          <div key={i} style={{ position: "absolute", left: px, top: py, width: 4 + (i % 3), height: 7 + (i % 4), borderRadius: "50% 50% 60% 60%", background: "rgba(230,244,250,0.45)", boxShadow: "0 8px 14px rgba(200,230,245,0.18)", opacity: 0.6 }} />
        );
      })}
    </div>
  );
};

/** 烟 / 雾团：从一点缓缓散开，用于机器、火车 */
export const SmokePuff: React.FC<{ x: number; y: number; count?: number; spread?: number; color?: string; speed?: number }> = ({
  x, y, count = 5, spread = 180, color = "rgba(190,200,205,0.18)", speed = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x - spread, top: y - spread, width: spread * 2, height: spread * 2, pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const p = (((f * speed) / (140 + i * 30) + i / count) % 1);
        const px = spread + Math.sin(f / (40 + i * 6) + i) * 30 * p;
        const py = spread - p * spread * 0.9;
        const r = (18 + i * 10) * (0.6 + p * 1.4);
        return <div key={i} style={{ position: "absolute", left: px - r, top: py - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, filter: "blur(10px)", opacity: (1 - p) * 0.9 }} />;
      })}
    </div>
  );
};

/** 让任意道具按帧做轻微呼吸/摇摆：包一层就能动 */
export const IdleMotion: React.FC<{ amp?: number; speed?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  amp = 1, speed = 40, children, style,
}) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", transform: `translateY(${Math.sin(f / speed) * amp}px) rotate(${Math.sin(f / (speed * 1.7)) * amp * 0.12}deg)`, ...style }}>{children}</div>;
};