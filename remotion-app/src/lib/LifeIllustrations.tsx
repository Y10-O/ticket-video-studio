import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { EASE, FONT, MONO } from "../theme";

/* ============================================================
   life：人生曲线
   近黑底 + 金色线描人物 + 横向时间轴 + 曲线生长 + 光丝结尾
   ============================================================ */

export const LIFE = {
  bg: "#05060a",
  ink: "#f7f1e4",
  dim: "#b9ac97",
  gold: "#d8ae6e",
  goldLight: "#f2d6a2",
  goldDim: "#8a6a3e",
  cyan: "#8fd9e8",
  red: "#c8564a",
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const ip = (f: number, [a, b]: [number, number], out: [number, number] = [0, 1], ease = EASE.moveAndSettle) => {
  const p = clamp01((f - a) / Math.max(1, b - a));
  return out[0] + (out[1] - out[0]) * ease(p);
};

/** 人生曲线背景：星尘、暗角、极淡的横向时间带 */
export const LifeBg: React.FC<{ f: number; warm?: number }> = ({ f, warm = 1 }) => (
  <AbsoluteFill style={{ background: LIFE.bg }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(1200px 700px at 68% 34%, rgba(64,44,22,${0.42 * warm}) 0%, transparent 62%),
                     radial-gradient(900px 600px at 18% 82%, rgba(16,32,40,${0.55 * warm}) 0%, transparent 66%),
                     linear-gradient(180deg, #070810 0%, #05060a 55%, #040509 100%)`,
      }}
    />
    {Array.from({ length: 150 }).map((_, i) => {
      const x = prand(i) * 1920;
      const y = prand(i + 91) * 1080;
      const r = 0.7 + prand(i + 17) * 1.6;
      const a = 0.12 + prand(i + 41) * 0.45;
      const tw = 0.6 + 0.4 * Math.sin(f / 22 + i);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            background: i % 5 === 0 ? `rgba(242,214,162,${a * tw})` : `rgba(200,214,230,${a * 0.8 * tw})`,
          }}
        />
      );
    })}
    <AbsoluteFill
      style={{
        backgroundImage:
          "linear-gradient(rgba(216,174,110,1) 1px, transparent 1px), linear-gradient(90deg, rgba(216,174,110,1) 1px, transparent 1px)",
        backgroundSize: "120px 120px",
        opacity: 0.015,
        maskImage: "radial-gradient(circle at 50% 46%, #000 22%, transparent 72%)",
        WebkitMaskImage: "radial-gradient(circle at 50% 46%, #000 22%, transparent 72%)",
      }}
    />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, transparent 50%, rgba(0,0,0,0.62) 100%)" }} />
  </AbsoluteFill>
);

/** 左上角常驻题签 */
export const LifeMark: React.FC<{ f: number; kicker?: string }> = ({ f, kicker = "人生曲线" }) => {
  const p = ip(f, [-8, 8]);
  return (
    <div style={{ position: "absolute", left: 92, top: 70, opacity: p, transform: `translateY(${(1 - p) * 8}px)` }}>
      <div style={{ fontFamily: FONT, fontSize: 34, letterSpacing: 9, color: LIFE.goldLight }}>{kicker}</div>
      <div style={{ marginTop: 8, width: 72 * p, height: 2, background: `linear-gradient(90deg, ${LIFE.gold}, transparent)` }} />
    </div>
  );
};

/** 人物古画：金色线稿 PNG，screen 感 + 边缘羽化 */
export const LifeFigure: React.FC<{
  who: string;
  f: number;
  x?: number;
  y?: number;
  height?: number;
  start?: number;
  dur?: number;
}> = ({ who, f, x = 330, y = 540, height = 620, start = 0, dur = 22 }) => {
  const file = who === "zhu" ? "zhu.png" : who === "chonger" ? "chonger.png" : who === "goujian" ? "goujian.png" : who === "suwu" ? "suwu.png" : "fanzhongyan.png";
  const p = clamp01((f - start) / dur);
  const e = EASE.moveAndSettle(p);
  const breathe = Math.sin(f / 22) * 5;
  const w = height * (who === "zhu" ? 0.755 : who === "chonger" ? 0.632 : who === "goujian" ? 0.704 : who === "suwu" ? 0.761 : 0.761);
  const mask = "radial-gradient(ellipse 62% 58% at 50% 44%, #000 42%, rgba(0,0,0,0.55) 66%, transparent 88%)";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height,
        transform: `translate(-50%, -50%) translateY(${breathe + (1 - e) * 18}px) scale(${0.965 + 0.035 * e})`,
        opacity: 0.45 + 0.55 * e,
        maskImage: mask,
        WebkitMaskImage: mask,
        filter: "brightness(1.12) contrast(1.05) drop-shadow(0 0 16px rgba(216,174,110,0.18))",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "-12%",
          background: "radial-gradient(ellipse at 50% 42%, rgba(216,174,110,0.07) 0%, transparent 62%)",
          filter: "blur(12px)",
        }}
      />
      <Img
        src={staticFile(`images/life_curve/${file}`)}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    </div>
  );
};

/** 年份格式 */
export const fmtYear = (x: number) => (x < 0 ? `前${-x}` : `${x}`);

export type CurvePoint = { x: number; y: number; label?: string; note?: string };

const smooth = (pts: { x: number; y: number }[]) => {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
};

/**
 * 人生曲线：横向时间轴 + 平滑曲线生长 + 节点弹出
 * 图表区固定 1920×1080 内的右半部分。
 */
export const LifeCurve: React.FC<{
  points: CurvePoint[];
  range: [number, number];
  f: number;
  start?: number;
  grow?: number;
  name: string;
  accent?: string;
  hideLabels?: boolean;
  labelsOnly?: boolean;
}> = ({ points, range, f, start = 6, grow = 84, name, accent = LIFE.gold, hideLabels = false, labelsOnly = false }) => {
  const L = 640;
  const R = 1810;
  const TOP = 246;
  const BOT = 706;
  const [minX, maxX] = range;
  const sx = (x: number) => L + ((x - minX) / Math.max(1, maxX - minX)) * (R - L);
  const sy = (y: number) => BOT - y * (BOT - TOP);
  const mapped = points.map((p) => ({ ...p, px: sx(p.x), py: sy(p.y) }));
  const d = mapped.map((p, i) => `${i === 0 ? "M" : "L"} ${p.px.toFixed(1)} ${p.py.toFixed(1)}`).join(" ");
  const gp = clamp01((f - start) / grow);
  const ge = EASE.easyEase(gp);
  const dots = 4;
  // 笔尖位置：按节点均匀进度线性插值
  const idx = Math.min(mapped.length - 2, Math.floor(ge * (mapped.length - 1)));
  const seg = ge * (mapped.length - 1) - idx;
  const tipX = mapped[idx].px + (mapped[idx + 1].px - mapped[idx].px) * seg;
  const tipY = mapped[idx].py + (mapped[idx + 1].py - mapped[idx].py) * seg;
  const tipOn = gp > 0.001 && gp < 0.999;

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", overflow: "visible" }}>
      <defs>
        <linearGradient id={`g-${name}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={accent} stopOpacity={0.45} />
          <stop offset="55%" stopColor={accent} stopOpacity={1} />
          <stop offset="100%" stopColor={LIFE.goldLight} stopOpacity={1} />
        </linearGradient>
        <filter id={`glow-${name}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {!labelsOnly ? (
      <>
      {/* 水平参考线 */}
      {[0.25, 0.5, 0.75, 1].map((v, i) => {
        const a = ip(f, [start + i * 4, start + i * 4 + 18], [0, 0.22]);
        return (
          <line key={v} x1={L} x2={R} y1={sy(v)} y2={sy(v)} stroke={LIFE.gold} strokeWidth={1} opacity={a} strokeDasharray="2 9" />
        );
      })}
      <line x1={L} x2={R} y1={BOT} y2={BOT} stroke="rgba(216,174,110,0.4)" strokeWidth={1.4} />
      <line x1={L} x2={L} y1={TOP - 16} y2={BOT + 16} stroke="rgba(216,174,110,0.35)" strokeWidth={1.2} />

      {/* 刻度：按 range 均分，渐显 */}
      {Array.from({ length: dots + 1 }).map((_, i) => {
        const x = minX + ((maxX - minX) * i) / dots;
        const a = ip(f, [start + 10 + i * 3, start + 26 + i * 3], [0, 1]);
        return (
          <g key={i} opacity={a}>
            <line x1={sx(x)} x2={sx(x)} y1={BOT} y2={BOT + (i === 0 || i === dots ? 16 : 9)} stroke="rgba(216,174,110,0.55)" strokeWidth={1.3} />
          </g>
        );
      })}

      {/* 曲线本体（描边生长） */}
      <path d={d} fill="none" stroke={`url(#g-${name})`} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ge} filter={`url(#glow-${name})`} />
      <path d={d} fill="none" stroke="rgba(255,244,222,0.9)" strokeWidth={1.5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ge} />

      {/* 笔尖光点 */}
      {tipOn && (
        <g>
          <circle cx={tipX} cy={tipY} r={16} fill="rgba(255,220,160,0.18)" />
          <circle cx={tipX} cy={tipY} r={5} fill="#fff6e2" />
          <circle cx={tipX} cy={tipY} r={2.4} fill={LIFE.goldLight} />
        </g>
      )}

      </>
      ) : null}

      {/* 节点 + 标签 */}
      {!hideLabels && mapped.map((p, i) => {
        const th = i / Math.max(1, mapped.length - 1);
        const np = clamp01((ge - th + 0.10) / 0.10);
        const a = np;
        const pop = 0.5 + 0.5 * np;
        if (np <= 0.01) return null;
        const last = i === mapped.length - 1;
        const dy = p.py < TOP + 92 ? 1 : -1;
        return (
          <g key={i} opacity={a}>
            <line x1={p.px} x2={p.px} y1={p.py} y2={p.py + dy * 26} stroke="rgba(216,174,110,0.6)" strokeWidth={1.2} strokeDasharray="2 4" />
            <circle cx={p.px} cy={p.py} r={last ? 15 * pop : 9 * pop} fill="rgba(216,174,110,0.16)" />
            <circle cx={p.px} cy={p.py} r={last ? 6 : 4.2} fill={last ? "#fff3d8" : LIFE.goldLight} />
            {p.label ? (
              <text x={last ? p.px - 20 : p.px} y={last ? p.py - 108 : p.py + dy * 58} fill={LIFE.goldLight} fontFamily={MONO} fontSize={last ? 40 : 36} textAnchor={last ? "end" : "middle"} letterSpacing={1} style={{ textShadow: "0 2px 10px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)" }}>
                {p.label}
              </text>
            ) : null}
            {p.note ? (
              <text x={last ? p.px - 20 : p.px} y={last ? p.py - 62 : p.py + dy * 58 + (p.label ? 34 : 0)} fill={last ? "#fff8e8" : "rgba(232,200,150,0.95)"} fontFamily={FONT} fontSize={last ? 42 : 34} textAnchor={last ? "end" : "middle"} style={{ textShadow: "0 2px 10px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)" }}>
                {p.note}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* 终点呼吸脉冲：曲线走完后保持画面变化 */}
      {!labelsOnly && mapped.length > 1 && ge > 0.92 ? (
        (() => {
          const lp = mapped[mapped.length - 1];
          const t = (f - (start + grow)) / 30;
          const r = 10 + ((t * 34) % 34);
          const a = Math.max(0, 1 - ((t * 34) % 34) / 34) * 0.35;
          return (
            <g>
              <circle cx={lp.px} cy={lp.py} r={r} fill="none" stroke={LIFE.goldLight} strokeWidth={1.2} opacity={a} />
              <circle cx={lp.px} cy={lp.py} r={7 + 2 * Math.sin(f / 7)} fill="rgba(255,240,210,0.22)" />
            </g>
          );
        })()
      ) : null}
    </svg>
  );
};

/** 结尾：从曲线顶点发散的大量光线 */
export const EndSilk: React.FC<{
  f: number;
  start?: number;
  dur?: number;
  cx?: number;
  cy?: number;
  fan?: number;
  count?: number;
  maxLen?: number;
  dir?: number;
  clip?: { x: number; y: number; w: number; h: number };
}> = ({ f, start = 18, dur = 50, cx = 1400, cy = 380, fan = 118, count = 140, maxLen = 640, dir = 0, clip }) => {
  const p = clamp01((f - start) / dur);
  const e = EASE.heavyOut(p);
  const colors = ["#f2d6a2", "#d8ae6e", "#8fd9e8", "#f7f1e4", "#c8564a", "#9ec7e8", "#e8c07a", "#b8dce8"];
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", pointerEvents: "none" }}>
      <defs>
        {clip ? (
        <clipPath id="silk-clip">
          <rect x={clip.x} y={clip.y} width={clip.w} height={clip.h} />
        </clipPath>
      ) : null}
      <radialGradient id="silk-core">
          <stop offset="0%" stopColor="rgba(255,248,230,1)" />
          <stop offset="26%" stopColor="rgba(255,224,170,0.8)" />
          <stop offset="100%" stopColor="rgba(255,200,120,0)" />
        </radialGradient>
      </defs>
      <g opacity={Math.min(1, e * 1.5)} clipPath={clip ? "url(#silk-clip)" : undefined}>
        {Array.from({ length: count }).map((_, i) => {
          // 主体向右扇形，少量沿曲线向左上
          const left = fan < 350 && i >= count - 10;
          const a = left
            ? Math.PI * 0.92 + (prand(i) - 0.5) * 0.9
            : ((dir - fan / 2 + prand(i) * fan) * Math.PI) / 180;
          // 逐条错峰生长：先沿曲线方向延伸，再逐渐张开
          const delay = prand(i + 11) * 0.58;
          const grow = clamp01((p - delay) / 0.42);
          const e2 = EASE.moveAndSettle(grow);
          const spread = 0.2 + 0.8 * e2;
          const aa = a * spread;
          const seg = (left ? 110 : 130) + prand(i + 3) * (left ? 260 : maxLen);
          const len = seg * (0.18 + 0.82 * e2);
          const bend = (prand(i + 7) - 0.5) * (left ? 80 : 280) * e2;
          const x2 = cx + Math.cos(aa) * len;
          const y2 = cy + Math.sin(aa) * len;
          const mx = (cx + x2) / 2 + Math.cos(aa + Math.PI / 2) * bend;
          const my = (cy + y2) / 2 + Math.sin(aa + Math.PI / 2) * bend;
          const breathe = 0.72 + 0.28 * Math.sin(f / 11 + i * 1.7);
          return (
            <path
              key={i}
              d={`M ${cx} ${cy} Q ${mx} ${my} ${x2} ${y2}`}
              fill="none"
              stroke={colors[i % colors.length]}
              strokeWidth={0.7 + prand(i + 19) * 1.5}
              opacity={(0.3 + prand(i + 23) * 0.6) * breathe * Math.min(1, e2 * 1.4)}
            />
          );
        })}
      </g>
      <circle cx={cx} cy={cy} r={(40 + 62 * Math.min(1, p * 1.5)) + 14 * Math.sin(f / 9)} fill="url(#silk-core)" opacity={0.35 + 0.6 * Math.min(1, p * 1.8)} />
      <circle cx={cx} cy={cy} r={7} fill="#fffaf0" />
      <circle cx={cx} cy={cy} r={18 + 6 * Math.sin(f / 6)} fill="none" stroke="rgba(255,236,200,0.5)" strokeWidth={1.1} />
    </svg>
  );
};

/** 小字注（画面内，用于来源/口径） */
export const LifeNote: React.FC<{ text: string; f: number; x?: number; y?: number; start?: number }> = ({
  text,
  f,
  x = 640,
  y = 792,
  start = 10,
}) => {
  const a = ip(f, [start, start + 16]);
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontSize: 19, letterSpacing: 1, color: "rgba(185,172,151,0.72)", opacity: a }}>
      {text}
    </div>
  );
};