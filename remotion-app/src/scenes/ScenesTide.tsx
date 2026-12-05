import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE, FONT, MONO } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";
import { FinishFX } from "../lib/Spatial";
import {
  ip,
  Anchor,
  Bottle,
  Footprints,
  Lighthouse,
  Moon,
  PhotoCard,
  SandFloor,
  Shell,
  TD,
  TideBg,
  TideCurve,
  TideFigure,
  TideRule,
  TONES,
  Waves,
  type TideTone,
} from "../lib/TideIllustrations";

/* ============================================================
   tide：生理性喜欢 4 个月，遗忘 4 年
   每镜独立色彩基调，统一海系：深海 → 退潮 → 月光 → 黎明。
   ============================================================ */

const col = (name: string, t: TideTone) =>
  name === "gold" ? t.accent : name === "cyan" ? t.accent2 : name === "dim" ? t.dim : t.ink;

/** 左上标题：逐行遮罩上升 */
const Head: React.FC<{
  lines: [string, string][];
  t: TideTone;
  f: number;
  top?: number;
  size?: number;
  left?: number;
  start?: number;
  lh?: number;
}> = ({ lines, t, f, top = 140, size = 84, left = 132, start = 0, lh = 1.16 }) => (
  <div style={{ position: "absolute", left, top, fontFamily: FONT, lineHeight: lh, letterSpacing: 3 }}>
    {lines.map(([text, name], i) => {
      const p = ip(f, [start + i * 5, start + i * 5 + 22]);
      return (
        <div key={i} style={{ overflow: "hidden", paddingBottom: 6 }}>
          <div
            style={{
              transform: `translateY(${(1 - p) * 100}%)`,
              fontSize: size,
              fontWeight: 700,
              color: col(name, t),
              textShadow: t.light ? "0 2px 16px rgba(255,255,255,0.40)" : "0 4px 30px rgba(0,0,0,0.55)",
            }}
          >
            {text}
          </div>
        </div>
      );
    })}
  </div>
);

const Kicker: React.FC<{ text: string; t: TideTone; f: number; top?: number; left?: number; start?: number; color?: string }> = ({
  text,
  t,
  f,
  top = 86,
  left = 134,
  start = 4,
  color,
}) => {
  const p = ip(f, [start, start + 18]);
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        fontFamily: MONO,
        fontSize: 19,
        letterSpacing: 5,
        color: color ?? t.accent,
        opacity: p,
        transform: `translateX(${(1 - p) * -14}px)`,
      }}
    >
      {text}
    </div>
  );
};

const Note: React.FC<{ text: string; t: TideTone; f: number; left?: number; top?: number; width?: number; start?: number }> = ({
  text,
  t,
  f,
  left = 134,
  top = 884,
  width = 1000,
  start = 20,
}) => {
  const p = ip(f, [start, start + 18]);
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        fontFamily: MONO,
        fontSize: 17,
        lineHeight: 1.55,
        letterSpacing: 1.1,
        color: t.dim,
        opacity: p,
      }}
    >
      {text}
    </div>
  );
};

const Count: React.FC<{ to: number; f: number; start: number; dur?: number; decimals?: number }> = ({
  to,
  f,
  start,
  dur = 40,
  decimals = 0,
}) => {
  const p = ip(f, [start, start + dur], [0, 1], EASE.heavyOut);
  return <>{(to * p).toFixed(decimals)}</>;
};

const BigNum: React.FC<{
  value: React.ReactNode;
  label?: string;
  t: TideTone;
  x: number;
  y: number;
  size?: number;
  align?: "left" | "center";
  color?: string;
}> = ({ value, label, t, x, y, size = 150, align = "left", color }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      textAlign: align,
      transform: align === "center" ? "translateX(-50%)" : undefined,
      fontFamily: MONO,
    }}
  >
    <div style={{ fontSize: size, lineHeight: 0.95, fontWeight: 700, color: color ?? t.accent, letterSpacing: -3 }}>{value}</div>
    {label ? <div style={{ marginTop: 10, fontSize: 22, letterSpacing: 2, color: t.dim, fontFamily: FONT }}>{label}</div> : null}
  </div>
);

/** 侧脸轮廓线描（不画五官，只画轮廓 + 脑区） */
const HeadProfile: React.FC<{ t: TideTone; progress: number; amy: number; hip: number; f: number }> = ({
  t,
  progress,
  amy,
  hip,
  f,
}) => {
  const scan = (f * 3) % 520;
  return (
    <g>
      {/* 头部轮廓 */}
      <path
        d="M 300 620 C 260 560 252 470 282 400 C 314 324 392 282 468 292 C 548 302 604 366 610 440 C 614 496 604 534 624 566 C 636 586 660 588 664 602 C 668 618 650 624 632 626 L 604 628 C 602 660 606 690 598 712 C 590 734 556 736 540 718 C 526 702 526 664 520 640 L 470 640"
        fill="none"
        stroke={t.ink}
        strokeWidth={2.6}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - progress}
        opacity={0.85}
      />
      {/* 内部脑轮廓 */}
      <path
        d="M 360 430 C 380 368 456 340 512 370 C 560 394 572 448 550 490 C 536 516 500 526 470 510 C 452 500 452 484 468 478 C 496 468 498 440 476 430 C 448 418 410 432 400 462 C 392 486 406 506 430 510 C 400 526 366 500 360 470 Z"
        fill="rgba(240,245,245,0.04)"
        stroke={t.accent}
        strokeWidth={1.6}
        opacity={0.55 * progress}
      />
      {/* 杏仁核 */}
      <ellipse cx={470} cy={488} rx={17} ry={12} fill={t.accent2} opacity={amy * 0.85} />
      <ellipse cx={470} cy={488} rx={40} ry={30} fill={t.accent2} opacity={amy * 0.16} />
      <text x={512} y={520} fill={t.accent2} fontFamily={MONO} fontSize={18} opacity={amy}>杏仁核</text>
      {/* 海马 */}
      <path d="M 420 470 C 432 486 452 496 468 494 C 480 492 482 504 470 510 C 450 520 424 508 414 490 Z" fill={t.accent} opacity={hip * 0.8} />
      <path d="M 400 478 C 420 500 446 512 470 506" fill="none" stroke={t.accent} strokeWidth={1.4} opacity={hip * 0.5} />
      <text x={332} y={536} fill={t.accent} fontFamily={MONO} fontSize={18} opacity={hip}>海马</text>
      {/* 扫描线 */}
      <path d={`M 330 ${360 + scan} L 680 ${360 + scan}`} stroke={t.accent2} strokeWidth={1.6} opacity={0.22} />
      <path d={`M 330 ${360 + scan} L 680 ${360 + scan}`} stroke={t.accent2} strokeWidth={0.8} opacity={0.5} strokeDasharray="4 8" />
    </g>
  );
};

/* ---------------- 1. 题卡 ---------------- */
export const TdTitleScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.title;
  const lines = (scene.heading ?? [["4 个月，", "white"], ["和 4 年。", "gold"]]) as [string, string][];
  const beam = ip(f, [18, 70], [0, 1], EASE.easyEase);
  const beamAng = -78 + Math.sin(f / 30) * 6;
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.66} moon moonAt={[1520, 168]} waves={4} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <Waves y={860} amp={9} len={300} color={t.accent2} opacity={0.14} speed={0.8} width={1.4} />
        <Lighthouse x={1652} y={930} h={380} color="rgba(180,215,220,0.62)" glass="#F3D9A6" beam={beam} beamAngle={beamAng} />
        <TideRule x={160} y={812} w={860} t={t} progress={ip(f, [20, 80])} labels={["0", "2 月", "4 月", "6 月", "8 月", "10 月"]} ticks={30} />
      </svg>

      <Kicker text={scene.kicker ?? "THE FOUR MONTH RULE"} t={t} f={f} top={118} start={-14} />
      <Head lines={lines} t={t} f={f} top={186} size={108} start={-26} />
      <div
        style={{
          position: "absolute",
          left: 138,
          top: 468,
          fontFamily: FONT,
          fontSize: 32,
          lineHeight: 1.6,
          letterSpacing: 2,
          color: t.dim,
          opacity: ip(f, [18, 44]),
        }}
      >
        {scene.note ?? "身体只陪你 4 个月。"}
        <br />
        <span style={{ color: t.accent2 }}>{scene.note2 ?? "忘掉 ta，平均要 4 年多。"}</span>
      </div>

      <BigNum value={<><Count to={4.18} f={f} start={34} dur={42} decimals={2} /><span style={{ fontSize: 56 }}> 年</span></>} label="依恋对折所需时间 · 2025 年研究" t={t} x={1310} y={250} size={132} />

      {/* 4 个月小数字 */}
      <div
        style={{
          position: "absolute",
          left: 1438,
          top: 470,
          fontFamily: MONO,
          opacity: ip(f, [46, 68]),
          transform: `translateY(${(1 - ip(f, [46, 68])) * 12}px)`,
        }}
      >
        <div style={{ fontSize: 74, fontWeight: 700, color: t.ink, letterSpacing: -2 }}>
          <Count to={4} f={f} start={46} dur={20} /><span style={{ fontSize: 32 }}> 个月</span>
        </div>
        <div style={{ fontSize: 18, letterSpacing: 3, color: t.dim, marginTop: 6 }}>生理性喜欢的峰值</div>
      </div>

      <BurstFX origin={[960, 470]} start={30} variant="ring" count={1} rings={3} color="rgba(226,178,112,0.68)" speed={280} life={1.4} />
      <BurstFX origin={[960, 470]} start={34} variant="spark" count={40} color="#F0C98E" speed={560} life={1.4} size={1.05} />
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.055]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 2. 钩子：深夜旧照片 ---------------- */
export const TdHookScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.hook;
  const cardIn = ip(f, [0, 22], [0, 1]);
  return (
    <AbsoluteFill>
      <TideBg tone={t} ambient={0.9} horizon={0.98} waves={0} />
      <div
        style={{
          position: "absolute",
          left: 570,
          top: 330,
          fontFamily: MONO,
          fontSize: 130,
          color: "rgba(200,190,170,0.10)",
          letterSpacing: -4,
        }}
      >
        01:47
      </div>
      <div style={{ position: "absolute", left: 730, top: 470, width: 270, fontFamily: FONT, fontSize: 30, lineHeight: 1.7, color: t.dim, opacity: ip(f, [10, 30]) }}>
        你翻出一张旧照片，
        <br />
        又想起那个夏天。
      </div>

      {/* 旧日记本 */}
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 500,
          width: 560,
          height: 400,
          transform: `rotate(-3deg) translateY(${(1 - ip(f, [0, 24])) * 26}px)`,
          opacity: ip(f, [0, 24]) * 0.96,
          borderRadius: 6,
          background: "linear-gradient(150deg, #D9C8A6, #C3AF8B)",
          boxShadow: "0 26px 60px rgba(0,0,0,0.55)",
          padding: 26,
        }}
      >
        <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg, #EFE6D2, #E4D8BF)", borderRadius: 3, padding: "26px 34px", position: "relative" }}>
          <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: 2, color: "#8A7558" }}>07 / 12 · 晴</div>
          <div style={{ marginTop: 18, fontFamily: FONT, fontSize: 30, lineHeight: 1.8, color: "#4A3B2A" }}>
            今天又去了海边。
            <br />
            你说，浪大到
            <br />
            听不清我说话。
          </div>
          <div style={{ position: "absolute", left: 34, right: 34, bottom: 30, height: 1.4, background: "rgba(110,88,60,0.22)" }} />
        </div>
      </div>

      {/* 凉掉的茶 */}
      <div style={{ position: "absolute", left: 810, top: 220, opacity: ip(f, [16, 40]) }}>
        <svg width="200" height="230" viewBox="0 0 200 230">
          <ellipse cx="100" cy="196" rx="58" ry="10" fill="rgba(0,0,0,0.3)" />
          <path d="M 44 92 L 54 184 C 56 196 144 196 146 184 L 156 92 Z" fill="rgba(30,26,20,0.7)" stroke="rgba(200,170,120,0.5)" strokeWidth={2} />
          <ellipse cx="100" cy="92" rx="56" ry="13" fill="rgba(40,34,26,0.9)" stroke="rgba(200,170,120,0.5)" strokeWidth={2} />
          <ellipse cx="100" cy="93" rx="38" ry="8" fill="rgba(120,80,40,0.35)" />
          <path d="M 156 112 C 186 112 190 150 154 156" fill="none" stroke="rgba(200,170,120,0.45)" strokeWidth={2.4} />
          {[0, 1, 2].map((i) => {
            const ph = f / 26 + i * 1.7;
            return (
              <path
                key={i}
                d={`M ${78 + i * 18} 82 C ${68 + i * 18 + Math.sin(ph) * 10} 58 ${84 + i * 18 + Math.cos(ph) * 8} 38 ${74 + i * 18} 16`}
                fill="none"
                stroke="rgba(230,220,200,0.22)"
                strokeWidth={2}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      </div>

      {/* 旧照片 */}
      <div style={{ position: "absolute", left: 1010, top: 120 + Math.sin(f / 42) * 5, opacity: cardIn, transform: `translate(${(1 - cardIn) * 60}px, ${(1 - cardIn) * 40}px) rotate(${-6 + (1 - cardIn) * 4}deg)` }}>
        <PhotoCard x={0} y={0} w={540} h={700} angle={0}>
          <svg width="540" height="700" viewBox="0 0 540 700" style={{ position: "absolute" }}>
            <rect width="540" height="700" fill="#0B1418" />
            <rect x="0" y="0" width="540" height="470" fill="#101C22" />
            <circle cx="400" cy="130" r="46" fill="rgba(240,220,180,0.30)" />
            <circle cx="416" cy="120" r="48" fill="#0B1418" opacity="0.82" />
            <path d="M 0 470 L 540 470" stroke="rgba(180,210,215,0.30)" strokeWidth="1.4" />
            {Array.from({ length: 5 }).map((_, i) => (
              <path key={i} d={`M 0 ${492 + i * 40} C 140 ${488 + i * 40 + (i % 2) * 5} 360 ${496 + i * 40} 540 ${490 + i * 40}`} fill="none" stroke="rgba(140,190,195,0.18)" strokeWidth="1.2" />
            ))}
            <ellipse cx="270" cy="640" rx="230" ry="26" fill="rgba(0,0,0,0.3)" />
            {/* 两个人影 */}
            <g transform="translate(200 470)">
              <path d="M 0 -96 C 14 -96 22 -86 24 -72 L 28 -8 L 18 -8 L 15 44 L -15 44 L -18 -8 L -28 -8 L -24 -72 C -22 -86 -14 -96 0 -96 Z" fill="rgba(8,12,14,0.92)" stroke="rgba(226,163,94,0.5)" strokeWidth="1.4" />
              <circle cx="0" cy="-104" r="15" fill="rgba(8,12,14,0.92)" stroke="rgba(226,163,94,0.5)" strokeWidth="1.4" />
            </g>
            <g transform="translate(300 474) scale(0.94)">
              <path d="M 0 -96 C 14 -96 22 -86 24 -72 L 28 -8 L 18 -8 L 15 44 L -15 44 L -18 -8 L -28 -8 L -24 -72 C -22 -86 -14 -96 0 -96 Z" fill="rgba(8,12,14,0.92)" stroke="rgba(159,198,201,0.55)" strokeWidth="1.4" />
              <circle cx="0" cy="-104" r="15" fill="rgba(8,12,14,0.92)" stroke="rgba(159,198,201,0.55)" strokeWidth="1.4" />
            </g>
            <text x="30" y="66" fill="rgba(240,230,210,0.55)" fontFamily={MONO} fontSize="15" letterSpacing="3">08 / 2019</text>
          </svg>
        </PhotoCard>
      </div>
      <div style={{ position: "absolute", left: 1030, top: 846, fontFamily: FONT, fontSize: 20, color: t.dim, opacity: ip(f, [30, 50]) }}>
        照片是合成的 · 不对应真实个人
      </div>
      <FinishFX bloom={0.26} grade={[255, 190, 130, 0.06]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 3. 反常识：新鲜感奖金期 ---------------- */
export const TdBonusScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.bonus;
  const curve = ip(f, [8, 62], [0, 1], EASE.easyEase);
  const peak = ip(f, [58, 72]);
  const stamp = ip(f, [76, 92], [1.3, 1]) * ip(f, [76, 84]);
  const gx = 210;
  const gy = 690;
  const gw = 1080;
  const gh = 330;
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.82} waves={2} ambient={0.9} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <TideRule x={gx} y={gy} w={gw} t={t} progress={curve} labels={["0", "2 月", "4 月", "6 月", "8 月", "10 月", "12 月"]} ticks={36} />
        <TideCurve x={gx} y={gy} w={gw} h={gh} t={t} progress={curve} color={t.accent}
          points={[0.12, 0.22, 0.36, 0.55, 0.74, 0.9, 1.0, 0.92, 0.78, 0.66, 0.57, 0.51, 0.47, 0.44, 0.42, 0.41, 0.4, 0.39]} />
        {/* 峰值竖线 */}
        <path d={`M ${gx + gw * (6 / 17)} ${gy - gh * 1.04} L ${gx + gw * (6 / 17)} ${gy}`} stroke={t.accent} strokeWidth={1.6} strokeDasharray="6 7" opacity={peak * 0.75} />
        <circle cx={gx + gw * (6 / 17)} cy={gy - gh * 1.0} r={7} fill={t.ink} opacity={peak} />
        <text x={gx + gw * (6 / 17) + 18} y={gy - gh * 0.96} fill={t.ink} fontFamily={FONT} fontSize={30} opacity={peak}>峰值 · 约 4 个月</text>
        <text x={gx + gw * 0.55} y={gy - gh * 0.28} fill={t.dim} fontFamily={FONT} fontSize={24} opacity={ip(f, [70, 88])}>之后，身体开始退潮</text>
        <path d={`M ${gx + gw * 0.55} ${gy - gh * 0.24} L ${gx + gw * 0.72} ${gy - gh * 0.5}`} stroke={t.dim} strokeWidth={1} strokeDasharray="4 5" opacity={ip(f, [76, 88]) * 0.6} />
      </svg>

      <Kicker text={scene.kicker ?? "THE NOVELTY BONUS"} t={t} f={f} top={100} start={-4} />
      <Head lines={(scene.heading ?? [["新鲜感", "white"], ["奖金期", "gold"]]) as [string, string][]} t={t} f={f} top={150} size={92} start={-16} />
      <div style={{ position: "absolute", left: 140, top: 420, width: 520, fontFamily: FONT, fontSize: 30, lineHeight: 1.7, color: t.dim, opacity: ip(f, [16, 38]) }}>
        多巴胺奖励的不是「拥有」，
        <br />
        是「没想到」。
      </div>

      {/* 到期章 */}
      <div
        style={{
          position: "absolute",
          left: 1430,
          top: 380,
          transform: `rotate(-8deg) scale(${stamp})`,
          opacity: stamp,
          border: `3px solid ${TD.red}`,
          color: TD.red,
          fontFamily: FONT,
          fontSize: 34,
          letterSpacing: 6,
          padding: "14px 26px 12px 30px",
          borderRadius: 4,
          boxShadow: "0 0 0 2px rgba(198,90,72,0.12)",
        }}
      >
        奖金到期
      </div>
      <Note text={scene.note ?? "「4 个月」是流传的感受峰值说法；激素高峰的科普口径通常是 6–18 个月，个体差异大。"} t={t} f={f} left={1420} top={470} width={380} start={34} />
      <FinishFX bloom={0.2} grade={[255, 190, 130, 0.04]} vignette={0.5} />
    </AbsoluteFill>
  );
};

/* ---------------- 4. 激素三件套 ---------------- */
export const TdChemScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.chem;
  const items = (scene.items ?? [
    ["苯乙胺", "PEA", "上头"],
    ["多巴胺", "DOPAMINE", "想见 ta"],
    ["去甲肾上腺素", "NORADRENALINE", "心跳快"],
  ]) as [string, string, string][];
  const xs = [500, 960, 1420];
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.80} waves={3} />
      <Kicker text={scene.kicker ?? "THE CHEMISTRY SPRINT"} t={t} f={f} top={84} start={-6} />
      <Head lines={(scene.heading ?? [["三个信号，", "white"], ["同时拉满", "gold"]]) as [string, string][]} t={t} f={f} top={126} size={60} start={-16} />

      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {items.map(([name, en, tag], i) => {
          const x = xs[i] ?? 500 + i * 460;
          const on = ip(f, [26 + i * 14, 44 + i * 14]);
          const wave = (f / 24) * (1 + i * 0.12);
          const pts: string[] = [];
          for (let px = 0; px <= 180; px += 10) {
            const yy = Math.sin(px / 20 + wave) * 4.2;
            pts.push(`${px},${yy.toFixed(1)}`);
          }
          const liquid = `M 0 -6 L ${pts.join(" L ")} L 180,-6 L 180,130 L 0,130 Z`;
          return (
            <g key={i} transform={`translate(${x - 90} 480)`} opacity={0.4 + on * 0.6}>
              {/* 瓶身：宽口短颈，瓶宽 180 */}
              <path d="M 16 0 L 16 -20 C 16 -34 34 -40 34 -58 L 34 -78 L 146 -78 L 146 -58 C 146 -40 164 -34 164 -20 L 164 0 L 164 190 C 164 206 152 214 136 214 L 44 214 C 28 214 16 206 16 190 Z" fill="rgba(120,180,175,0.05)" stroke={t.accent} strokeWidth={2.2} opacity={0.9} />
              {/* 液面（瓶内下半） */}
              <clipPath id={`chem-clip-${i}`}><path d="M 18 0 L 18 188 C 18 204 30 212 46 212 L 134 212 C 150 212 162 204 162 188 L 162 0 Z" /></clipPath>
              <g clipPath={`url(#chem-clip-${i})`} transform="translate(18 88)">
                <path d={liquid} fill={i === 0 ? "rgba(159,198,201,0.22)" : i === 1 ? "rgba(226,178,112,0.20)" : "rgba(198,120,100,0.18)"} transform="scale(0.8 1)" />
              </g>
              {/* 气泡 */}
              {Array.from({ length: 5 }).map((_, b) => {
                const y = 190 - ((f * (1.4 + b * 0.3) + b * 37) % 110);
                return <circle key={b} cx={48 + b * 22} cy={y} r={2.6 + (b % 2)} fill={t.accent2} opacity={0.35 * on} />;
              })}
              {/* 瓶盖 */}
              <rect x={22} y={-92} width={136} height={16} rx={4} fill="rgba(200,160,110,0.30)" stroke={t.accent2} strokeWidth={1.6} />
              {/* 瓶外标签：英文在上、中文在下 */}
              <text x={90} y={-112} textAnchor="middle" fill={t.accent2} fontFamily={MONO} fontSize={13} letterSpacing={1.6} opacity={on}>{en}</text>
              <text x={90} y={252} textAnchor="middle" fill={t.ink} fontFamily={FONT} fontSize={24} opacity={on}>{name}</text>
            </g>
          );
        })}
      </svg>

      {items.map(([, , tag], i) => {
        const p = ip(f, [40 + i * 14, 58 + i * 14]);
        return (
          <div key={i} style={{ position: "absolute", left: (xs[i] ?? 500) - 90, top: 786, width: 180, textAlign: "center", fontFamily: FONT, fontSize: 22, color: t.accent, opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
            {tag}
          </div>
        );
      })}

      <Note text={scene.note ?? "Fisher 等 2005：热恋者看爱人照片时，右侧 VTA 与尾状核（多巴胺奖赏区）激活更明显；样本 17 人。"} t={t} f={f} left={140} top={830} width={1080} start={48} />
      <FinishFX bloom={0.26} grade={[220, 210, 180, 0.05]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 5. 退潮：奖赏预测误差 ---------------- */
export const TdWaneScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.wane;
  const cards = [0, 1, 2, 3, 4];
  const values = [100, 74, 50, 33, 20];
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.7} waves={3} />
      <Kicker text={scene.kicker ?? "REWARD PREDICTION ERROR"} t={t} f={f} top={84} start={-6} />
      <Head lines={(scene.heading ?? [["第十次见面，", "white"], ["多巴胺安静了", "gold"]]) as [string, string][]} t={t} f={f} top={126} size={72} start={-16} />

      {/* 五张重复照片：新鲜度递减 */}
      <div style={{ position: "absolute", left: 150, top: 330 }}>
        {cards.map((i) => {
          const p = ip(f, [16 + i * 9, 30 + i * 9]);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: i * 96,
                top: i * 18,
                width: 300,
                height: 380,
                borderRadius: 4,
                background: "linear-gradient(150deg, #E8DFCB, #C9BCA2)",
                padding: 10,
                transform: `rotate(${-6 + i * 2.4}deg) translateY(${(1 - p) * 26}px)`,
                opacity: p * (0.96 - i * 0.11),
                boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
              }}
            >
              <div style={{ position: "relative", width: "100%", height: "100%", background: "#0D161A", overflow: "hidden" }}>
                <svg width="100%" height="100%" viewBox="0 0 280 360">
                  <rect width="280" height="360" fill="#0D161A" />
                  <rect y="230" width="280" height="130" fill="#101C20" />
                  <circle cx="220" cy="70" r="26" fill="rgba(240,220,180,0.28)" />
                  <path d="M 0 230 L 280 230" stroke="rgba(160,190,195,0.3)" strokeWidth="1.2" />
                  <ellipse cx="140" cy="330" rx="110" ry="16" fill="rgba(0,0,0,0.3)" />
                  <g transform="translate(140 230)">
                    <path d="M 0 -96 C 14 -96 22 -86 24 -72 L 28 -8 L 18 -8 L 15 44 L -15 44 L -18 -8 L -28 -8 L -24 -72 C -22 -86 -14 -96 0 -96 Z" fill="rgba(8,12,14,0.94)" stroke="rgba(159,198,201,0.5)" strokeWidth="1.3" />
                    <circle cx="0" cy="-104" r="14" fill="rgba(8,12,14,0.94)" stroke="rgba(159,198,201,0.5)" strokeWidth="1.3" />
                  </g>
                  <text x="18" y="40" fill="rgba(240,230,210,0.5)" fontFamily={MONO} fontSize="13" letterSpacing="2">SAME PHOTO</text>
                </svg>
              </div>
            </div>
          );
        })}
      </div>

      {/* 新鲜度条 */}
      <div style={{ position: "absolute", left: 830, top: 400, width: 520 }}>
        {values.map((v, i) => {
          const p = ip(f, [24 + i * 9, 40 + i * 9]);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", marginBottom: 26, opacity: p }}>
              <div style={{ width: 96, fontFamily: MONO, fontSize: 17, letterSpacing: 0.5, color: t.dim }}>第 {i + 1} 次</div>
              <div style={{ flex: 1, height: 10, background: "rgba(200,220,220,0.10)", borderRadius: 5, overflow: "hidden" }}>
                <div style={{ width: `${v}%`, height: "100%", background: i === 0 ? t.accent : t.accent2, opacity: 0.85 - i * 0.12, borderRadius: 5 }} />
              </div>
              <div style={{ width: 70, textAlign: "right", fontFamily: MONO, fontSize: 20, color: i === 0 ? t.accent : t.dim }}>{v}</div>
            </div>
          );
        })}
        <div style={{ marginTop: 18, fontFamily: FONT, fontSize: 27, color: t.dim, opacity: ip(f, [66, 84]) }}>
          多巴胺只给「超预期」发钱
        </div>
      </div>

      {/* 右侧小波形：预期落差 */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <g opacity={ip(f, [50, 70])}>
          <path d="M 1480 560 L 1860 560" stroke="rgba(200,220,220,0.18)" strokeWidth={1} />
          <path d="M 1510 620 C 1600 620 1620 520 1660 520 C 1700 520 1716 560 1760 560 C 1790 560 1800 548 1830 548" fill="none" stroke={t.accent} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={1660} cy={520} r={5} fill={t.accent} />
          <text x={1510} y={668} fill={t.dim} fontFamily={MONO} fontSize={15} letterSpacing={1.6}>预期落差 → 多巴胺回落</text>
        </g>
      </svg>

      <Note text={scene.note ?? "Schultz 等 1997：多巴胺神经元编码「奖赏预测误差」——奖励没达到预期时，反应随之减弱。"} t={t} f={f} left={830} top={784} width={900} start={56} />
      <FinishFX bloom={0.24} grade={[210, 210, 190, 0.05]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 6. 换挡：激情 → 陪伴 ---------------- */
export const TdShiftScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.shift;
  const warm = 0.3 + 0.7 * (1 - ip(f, [18, 66]));
  const cool = ip(f, [26, 74]);
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.72} waves={3} moon moonAt={[1500, 156]} />
      <Kicker text={scene.kicker ?? "THE ENGINE SWAP"} t={t} f={f} top={84} start={-6} />
      <Head lines={(scene.heading ?? [["不是不爱了，", "white"], ["是换发动机", "gold"]]) as [string, string][]} t={t} f={f} top={126} size={72} start={-16} />

      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {/* 两盏灯 */}
        <g opacity={0.18 + warm * 0.72 + Math.sin(f / 26) * 0.05}>
          <rect x={330} y={470} width={8} height={300} fill="rgba(200,180,150,0.5)" />
          <path d="M 292 470 L 376 470 L 366 404 L 302 404 Z" fill="rgba(232,176,112,0.16)" stroke={t.accent2} strokeWidth={2} />
          <ellipse cx={334} cy={424} rx={26} ry={34} fill={t.accent2} opacity={0.16 + warm * 0.3} />
          <circle cx={334} cy={424} r={10} fill="#F6DCA8" opacity={0.4 + warm * 0.6} />
          <path d="M 334 740 L 334 780" stroke="rgba(200,180,150,0.5)" strokeWidth={6} />
        </g>
        <g opacity={0.18 + cool * 0.72 + Math.sin(f / 23 + 1.6) * 0.05}>
          <rect x={1580} y={470} width={8} height={300} fill="rgba(180,210,215,0.5)" />
          <path d="M 1542 470 L 1626 470 L 1616 404 L 1552 404 Z" fill="rgba(150,200,210,0.16)" stroke={t.accent} strokeWidth={2} />
          <ellipse cx={1584} cy={424} rx={26} ry={34} fill={t.accent} opacity={0.16 + cool * 0.3} />
          <circle cx={1584} cy={424} r={10} fill="#E8F4F2" opacity={0.4 + cool * 0.6} />
          <path d="M 1584 740 L 1584 780" stroke="rgba(180,210,215,0.5)" strokeWidth={6} />
        </g>

        {/* 两盏灯的光锥 */}
        <path d="M 334 448 L 160 820 L 520 820 Z" fill={t.accent2} opacity={0.05 * warm} />
        <path d="M 1584 448 L 1420 820 L 1756 820 Z" fill={t.accent} opacity={0.05 * cool} />

        {/* 两条曲线：激情降、陪伴升 */}
        <TideCurve x={610} y={700} w={700} h={260} t={t} progress={ip(f, [10, 60])} color={t.accent2} fill={false} width={2.6}
          points={[0.9, 0.86, 0.8, 0.72, 0.62, 0.52, 0.45, 0.4, 0.37, 0.35, 0.34, 0.33, 0.33, 0.32, 0.32, 0.32]} />
        <TideCurve x={610} y={700} w={700} h={260} t={t} progress={ip(f, [30, 84])} color={t.accent} fill={false} width={2.6}
          points={[0.12, 0.14, 0.18, 0.24, 0.32, 0.42, 0.52, 0.6, 0.66, 0.7, 0.73, 0.75, 0.76, 0.77, 0.78, 0.78]} />
      </svg>

      <div style={{ position: "absolute", left: 390, top: 830, fontFamily: FONT, fontSize: 24, color: t.accent2, opacity: 0.3 + warm * 0.6 }}>激情之爱 · 多巴胺</div>
      <div style={{ position: "absolute", left: 1460, top: 830, fontFamily: FONT, fontSize: 24, color: t.accent, opacity: 0.3 + cool * 0.6 }}>陪伴之爱 · 催产素</div>

      <Note text={scene.note ?? "激情期的「6–18 个月」是常见科普口径，不是诊断界限；之后由催产素、内啡肽接管，关系转向安定。"} t={t} f={f} left={610} top={690} width={700} start={48} />
      <FinishFX bloom={0.28} grade={[220, 210, 190, 0.05]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 7. 4.18 年 ---------------- */
export const TdYearsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.years;
  const rule = ip(f, [12, 84], [0, 1], EASE.easyEase);
  const fourMonth = ip(f, [40, 56]);
  const dot = ip(f, [70, 88]);
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.78} waves={3} moon moonAt={[1090, 148]} />
      <Kicker text={scene.kicker ?? "THE ASYMMETRY"} t={t} f={f} top={84} start={-6} />
      <Head lines={(scene.heading ?? [["喜欢只几个月，", "white"], ["解绑要四年", "gold"]]) as [string, string][]} t={t} f={f} top={126} size={76} start={-16} />

      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <TideRule x={170} y={620} w={1580} t={t} progress={rule} ticks={48} labelEvery={6}
          labels={["0", "半年", "1 年", "1.5 年", "2 年", "2.5 年", "3 年", "3.5 年", "4 年"]} />
        {/* 4 个月处 */}
        <g opacity={fourMonth}>
          <path d="M 300 600 L 300 640" stroke={t.ink} strokeWidth={2} />
          <circle cx={300} cy={620} r={7} fill={t.ink} />
          <text x={300} y={580} textAnchor="middle" fill={t.ink} fontFamily={FONT} fontSize={26}>4 个月</text>
          <text x={300} y={684} textAnchor="middle" fill={t.dim} fontFamily={MONO} fontSize={15} letterSpacing={1}>身体退潮</text>
        </g>
        {/* 4.18 年处光点 */}
        <g opacity={dot}>
          <circle cx={1654} cy={620} r={13 + Math.sin(f / 22) * 3} fill={t.accent} opacity={0.26} />
          <circle cx={1654} cy={620} r={6} fill={t.accent} />
          <path d="M 1654 600 L 1654 640" stroke={t.accent} strokeWidth={2.4} />
          <text x={1654} y={580} textAnchor="end" fill={t.accent} fontFamily={FONT} fontSize={30}>4.18 年</text>
          <text x={1654} y={684} textAnchor="end" fill={t.dim} fontFamily={MONO} fontSize={15} letterSpacing={1}>依恋对折</text>
        </g>
        {/* 比例示意：4 个月只有极短一段 */}
        <path d="M 300 760 L 1654 760" stroke="rgba(200,220,220,0.10)" strokeWidth={8} />
        <path d={`M 300 760 L ${300 + (1654 - 300) * (4 / 50.16)} 760`} stroke={t.ink} strokeWidth={8} opacity={fourMonth * 0.7} />
        <text x={310} y={800} fill={t.dim} fontFamily={MONO} fontSize={16} letterSpacing={1}>按比例：4 个月 ≈ 4.18 年的 8%</text>
      </svg>

      <BigNum value={<><Count to={4.18} f={f} start={30} dur={60} decimals={2} /><span style={{ fontSize: 54 }}> 年</span></>} label="依恋「对折」平均用时 · Chong & Fraley 2025" t={t} x={1300} y={210} size={120} />

      <Note text={scene.note ?? "2025 年发表：320 名分手者，依恋强度平均要 4.18 年才降到一半；不是到零，是到一半。"} t={t} f={f} left={170} top={790} width={1200} start={66} />
      <FinishFX bloom={0.27} grade={[255, 200, 140, 0.05]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 8. 依恋系统：锚 ---------------- */
export const TdAttachScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.attach;
  const drop = ip(f, [16, 40], [0, 1], EASE.heavyOut);
  const anchorY = 380 + drop * 220;
  const rope = ip(f, [30, 52]);
  const windowOn = ip(f, [50, 66]);
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.62} waves={4} moon moonAt={[1655, 168]} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SandFloor y={780} t={t} wet={0.7} />
        <Waves y={800} amp={10} len={280} color={t.accent2} opacity={0.2} speed={0.7} width={1.6} />
        {/* 木屋 */}
        <g transform="translate(1180 470)">
          <path d="M 0 260 L 0 110 L 150 10 L 300 110 L 300 260 Z" fill="rgba(30,20,14,0.72)" stroke={t.accent2} strokeWidth={2.4} />
          <path d="M -18 118 L 150 0 L 318 118" fill="none" stroke={t.accent} strokeWidth={2.6} strokeLinecap="round" />
          <rect x="54" y="150" width="64" height="64" fill="rgba(240,180,110,0.12)" stroke={t.accent} strokeWidth={1.8} opacity={windowOn} />
          <rect x="182" y="150" width="64" height="64" fill="rgba(240,180,110,0.07)" stroke={t.accent2} strokeWidth={1.8} />
          <rect x="118" y="190" width="64" height="70" fill="rgba(10,8,6,0.6)" stroke={t.accent2} strokeWidth={1.8} />
          <path d="M 0 260 L 300 260" stroke={t.accent2} strokeWidth={2.4} />
          {/* 烟囱 */}
          <rect x="214" y="28" width="26" height="64" fill="rgba(30,20,14,0.8)" stroke={t.accent2} strokeWidth={1.8} />
        </g>
        {/* 锚与缆绳 */}
        <path d={`M 760 ${anchorY - 100} C 800 ${anchorY - 60} 980 500 1180 560`} fill="none" stroke={t.accent} strokeWidth={2.2} opacity={rope * 0.8} strokeLinecap="round" />
        <Anchor x={760} y={anchorY} s={0.86} color={t.accent} ang={Math.sin(f / 18) * 1.6 * (1 - drop)} />
        {/* 水面倒影 */}
        <ellipse cx={760} cy={anchorY + 30} rx={90} ry={10} fill={t.accent} opacity={0.08} />
      </svg>

      <Kicker text={scene.kicker ?? "ATTACHMENT IS A SYSTEM"} t={t} f={f} top={84} start={-6} />
      <Head lines={(scene.heading ?? [["ta 不是一个人，", "white"], ["是你的「安全基地」", "gold"]]) as [string, string][]} t={t} f={f} top={126} size={70} start={-16} />
      <div style={{ position: "absolute", left: 140, top: 420, width: 460, fontFamily: FONT, fontSize: 29, lineHeight: 1.7, color: t.dim, opacity: ip(f, [30, 52]) }}>
        难过时先找 ta，开心时先告诉 ta——
        <br />
        这套「靠近、求助、安心」，
        <br />
        就是依恋系统。
      </div>

      <Note text={scene.note ?? "Bowlby 依恋理论：伴侣被纳入「安全基地」与「避风港」功能；解绑像拆一栋住过的房子。"} t={t} f={f} left={1180} top={790} width={620} start={44} />
      <FinishFX bloom={0.3} grade={[255, 190, 130, 0.07]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 9. 分手脑成像 ---------------- */
export const TdTraumaScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.trauma;
  const draw = ip(f, [10, 52], [0, 1], EASE.easyEase);
  const amy = ip(f, [48, 62]);
  const hip = ip(f, [60, 74]);
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.96} waves={0} ambient={0.72} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <g transform="translate(330 70) scale(1.05)">
          <HeadProfile t={t} progress={draw} amy={amy} hip={hip} f={f} />
        </g>
        {/* 右侧对照：照片 vs 创伤 */}
        <g opacity={ip(f, [66, 84])}>
          <rect x={1370} y={300} width={180} height={220} rx={3} fill="rgba(240,240,235,0.06)" stroke="rgba(200,210,215,0.28)" strokeWidth={1.4} />
          <path d="M 1400 470 L 1430 420 L 1450 448 L 1480 392 L 1520 470 Z" fill="rgba(200,210,215,0.24)" />
          <circle cx={1440} cy={360} r={12} fill="rgba(200,210,215,0.24)" />
          <rect x={1590} y={300} width={180} height={220} rx={3} fill="rgba(200,100,80,0.08)" stroke="rgba(208,122,98,0.4)" strokeWidth={1.4} />
          <path d="M 1620 470 L 1650 420 L 1670 448 L 1700 392 L 1740 470 Z" fill="rgba(208,122,98,0.24)" />
          <circle cx={1660} cy={360} r={12} fill="rgba(208,122,98,0.24)" />
          <path d="M 1560 410 L 1582 410" stroke={t.accent2} strokeWidth={1.6} strokeDasharray="4 5" />
          <text x={1370} y={566} fill={t.dim} fontFamily={MONO} fontSize={15} letterSpacing={1.4}>平常画面</text>
          <text x={1590} y={566} fill={t.accent2} fontFamily={MONO} fontSize={15} letterSpacing={1.4}>类似创伤反应</text>
        </g>
      </svg>

      <Kicker text={scene.kicker ?? "SAME CIRCUIT AS TRAUMA"} t={t} f={f} top={84} start={-6} />
      <Head lines={(scene.heading ?? [["看到 ta 的照片，", "white"], ["大脑像处理创伤", "gold"]]) as [string, string][]} t={t} f={f} top={126} size={68} start={-16} />

      <div style={{ position: "absolute", left: 1190, top: 640, width: 560, fontFamily: FONT, fontSize: 28, lineHeight: 1.7, color: t.dim, opacity: ip(f, [44, 66]) }}>
        杏仁核负责「这很重要」，
        <br />
        海马负责「把它存下来」。
        <br />
        两处一起亮，记忆就更难掉。
      </div>

      <Note text={scene.note ?? "van der Watt 等 2024（J Psychiatr Res）：分手者看前任照片时，杏仁核与海马激活升高，模式接近创伤相关线索。"} t={t} f={f} left={140} top={790} width={1100} start={80} />
      <FinishFX bloom={0.24} grade={[200, 210, 220, 0.04]} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ---------------- 10. 想要比喜欢活得久 ---------------- */
export const TdWantScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.want;
  const reach = ip(f, [14, 54], [0, 1], EASE.easyEase);
  const ripple = (f % 40) / 40;
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.6} waves={4} moon moonAt={[1480, 140]} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {/* 远处的灯 */}
        <g>
          <circle cx={1010} cy={398} r={9} fill="#F6E2B8" />
          <circle cx={1010} cy={398} r={40} fill="#F6E2B8" opacity={0.14} />
          <path d="M 1010 410 L 1010 720" stroke="rgba(246,226,184,0.25)" strokeWidth={2} />
          <path d="M 980 740 C 1000 720 1004 660 1010 620 C 1016 660 1020 720 1040 740" fill="none" stroke="rgba(246,226,184,0.18)" strokeWidth={1.4} />
        </g>
        {/* 水面涟漪 */}
        <ellipse cx={1010} cy={740} rx={40 + ripple * 220} ry={6 + ripple * 16} fill="none" stroke={t.accent} opacity={(1 - ripple) * 0.3} strokeWidth={1.6} />
        <ellipse cx={1010} cy={740} rx={20 + ripple * 120} ry={3 + ripple * 9} fill="none" stroke={t.accent2} opacity={(1 - ripple) * 0.25} strokeWidth={1.2} />
        {/* 岸线 */}
        <SandFloor y={820} t={t} wet={0.6} />
        <Waves y={838} amp={8} len={320} color={t.accent2} opacity={0.16} speed={0.6} width={1.4} />
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, opacity: 0.35 + reach * 0.65 }}>
        <TideFigure x={1430} y={866} scale={1.1} pose="reach" rim={t.accent} lean={-3 * reach} breathe={Math.sin(f / 26) * 0.4} />
      </div>

      <Kicker text={scene.kicker ?? "WANTING OUTLIVES LIKING"} t={t} f={f} top={84} start={-6} />
      <Head lines={(scene.heading ?? [["想要，", "white"], ["比喜欢活得久", "gold"]]) as [string, string][]} t={t} f={f} top={126} size={80} start={-16} />
      <div style={{ position: "absolute", left: 140, top: 500, width: 470, fontFamily: FONT, fontSize: 30, lineHeight: 1.7, color: t.dim, opacity: ip(f, [26, 48]) }}>
        喜欢是「得到了就满足」，
        <br />
        想要是「没得到就惦记」。
        <br />
        ta 已经不在，惦记还在。
      </div>

      <Note text={scene.note ?? "Berridge & Robinson 2016：「想要（wanting）」与「喜欢（liking）」不是同一套系统；奖赏回路的想要，不会随满足而关闭。"} t={t} f={f} left={140} top={742} width={760} start={50} />
      <FinishFX bloom={0.3} grade={[255, 200, 140, 0.06]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 11. 数据带 ---------------- */
export const TdNumbersScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.numbers;
  const rows = (scene.items ?? [
    ["身体退潮", "4 个月", 4, 0.08],
    ["情绪回稳", "3 个月", 3, 0.06],
    ["常见恢复区间", "11 周 – 18 个月", 18, 0.36],
    ["依恋对折", "4.18 年", 50, 1],
  ]) as [string, string, number, number][];
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.82} waves={2} />
      <Kicker text={scene.kicker ?? "FOUR CLOCKS"} t={t} f={f} top={84} start={-6} />
      <Head lines={(scene.heading ?? [["身体、情绪、依恋，", "white"], ["不是同一个时钟", "gold"]]) as [string, string][]} t={t} f={f} top={126} size={68} start={-16} />

      <div style={{ position: "absolute", left: 150, top: 330, width: 1620 }}>
        {rows.map(([label, val, num, ratio], i) => {
          const p = ip(f, [14 + i * 12, 34 + i * 12]);
          const grow = ip(f, [16 + i * 12, 56 + i * 12], [0, 1], EASE.easyEase);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", marginBottom: 44, opacity: p }}>
              <div style={{ width: 260, fontFamily: FONT, fontSize: 30, color: t.ink, letterSpacing: 1 }}>{label}</div>
              <div style={{ flex: 1, height: 2, background: "rgba(200,220,220,0.12)", marginRight: 30, position: "relative" }}>
                <div style={{ position: "absolute", left: 0, top: 0, height: 2, width: `${ratio * 100 * grow}%`, background: i === 3 ? t.accent : t.accent2, opacity: 0.8 }} />
                <div style={{ position: "absolute", left: `${ratio * 100 * grow}%`, top: -5, width: 12, height: 12, borderRadius: 6, background: i === 3 ? t.accent : t.accent2, opacity: grow }} />
              </div>
              <div style={{ width: 330, textAlign: "right", fontFamily: MONO, fontSize: i === 3 ? 44 : 32, fontWeight: 700, color: i === 3 ? t.accent : t.ink }}>{val}</div>
            </div>
          );
        })}
      </div>

      <Note text={scene.note ?? "口径：4 个月＝感受峰值（流传说法）；3 个月＝2023 年纵向研究抑郁症状回归基线；11 周–18 个月＝常见自报恢复区间；4.18 年＝依恋强度降到一半。"} t={t} f={f} left={150} top={790} width={1500} start={58} />
      <FinishFX bloom={0.25} grade={[255, 200, 140, 0.05]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 12. 反例：社媒拖慢退潮 ---------------- */
export const TdCounterScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.counter;
  const on = ip(f, [10, 30]);
  const dam = ip(f, [46, 64], [0, 1], EASE.heavyOut);
  const stall = ip(f, [58, 76]);
  const free = ip(f, [20, 70], [0, 1], EASE.easyEase);
  const watched = ip(f, [20, 46], [0, 1], EASE.easyEase);
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.88} waves={2} ambient={0.8} />
      <Kicker text={scene.kicker ?? "THE COUNTER-EXAMPLE"} t={t} f={f} top={84} start={-6} />
      <Head lines={(scene.heading ?? [["时间有效，", "white"], ["除非你天天看 ta", "gold"]]) as [string, string][]} t={t} f={f} top={126} size={62} start={-16} />

      {/* 主图：两条潮位曲线 + 水坝 */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {/* 水位背景 */}
        <path d="M 120 620 L 1180 620 L 1180 760 L 120 760 Z" fill="rgba(120,160,175,0.03)" />
        <path d="M 120 620 L 1180 620" stroke="rgba(200,220,225,0.10)" strokeWidth={1} />
        <path d="M 120 700 L 1180 700" stroke="rgba(200,220,225,0.07)" strokeWidth={1} strokeDasharray="2 12" />
        {/* 虚线：不看的人，退得快 */}
        <path d={`M 150 400 C 420 430 640 560 880 660 C 960 690 1020 700 1080 706`} fill="none" stroke={t.ink} strokeWidth={2.2} strokeDasharray="6 8" opacity={0.55} pathLength={1} strokeDashoffset={1 - free} />
        {/* 实线：天天看，退得慢 */}
        <path d={`M 150 400 C 320 410 440 470 560 540 C 640 586 700 606 760 612 L 1180 618`} fill="none" stroke={t.accent} strokeWidth={2.8} strokeLinecap="round" opacity={0.9} pathLength={1} strokeDashoffset={1 - watched} />
        {/* 坝（闸门剖面） */}
        <g opacity={dam}>
          <path d="M 888 330 L 968 330 L 1004 760 L 852 760 Z" fill="rgba(217,167,106,0.15)" stroke={t.accent} strokeWidth={2.6} />
          <path d="M 902 330 L 890 760" stroke={t.accent} strokeWidth={1} opacity={0.35} />
          <path d="M 954 330 L 966 760" stroke={t.accent} strokeWidth={1} opacity={0.35} />
          {[404, 476, 548, 620, 692].map((yy, k) => (
            <path key={k} d={`M ${874 + (760 - yy) * 0.08} ${yy} L ${982 - (760 - yy) * 0.08} ${yy}`} stroke={t.accent} strokeWidth={1.3} opacity={0.42} />
          ))}
        </g>
        {/* 坝后：水面被截断，曲线变平 */}
        <g opacity={stall}>
          <path d="M 964 618 L 1180 618" stroke={t.accent} strokeWidth={2.8} opacity={0.9} />
          <circle cx={964} cy={618} r={5} fill={t.accent} />
          <path d="M 964 618 L 1180 618" stroke="rgba(0,0,0,0.0)" />
          <text x={984} y={588} fill={t.accent} fontFamily={FONT} fontSize={24}>水位平了</text>
        </g>
        {/* 标签 */}
        <g opacity={ip(f, [24, 44])}>
          <path d="M 150 430 L 330 430" stroke={t.ink} strokeWidth={1.4} strokeDasharray="5 7" opacity={0.5} />
          <text x={150} y={470} fill={t.ink} fontFamily={MONO} fontSize={16} letterSpacing={1.4} opacity={0.7}>不看的人 · 退得快</text>
        </g>
        <g opacity={ip(f, [34, 54])}>
          <path d="M 420 500 L 560 500" stroke={t.accent} strokeWidth={1.4} opacity={0.6} />
          <text x={420} y={540} fill={t.accent} fontFamily={MONO} fontSize={16} letterSpacing={1.4}>天天看 · 坝前平了</text>
        </g>
      </svg>

      {/* 浮动的动态卡片：一张主卡 + 两张只露边角的底卡（不用手机） */}
      {[
        { x: 1410, y: 150, w: 290, h: 340, rot: 5, at: 8, op: 0.34, z: 1 },
        { x: 1330, y: 250, w: 260, h: 300, rot: -6, at: 20, op: 0.22, z: 2 },
      ].map((c, i) => {
        const p = ip(f, [c.at, c.at + 16]);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c.x,
              top: c.y + Math.sin(f / 34 + i) * 4,
              width: c.w,
              height: c.h,
              transform: `rotate(${c.rot}deg) translateY(${(1 - p) * 24}px)`,
              opacity: p * c.op,
              borderRadius: 5,
              background: "linear-gradient(160deg, rgba(26,32,36,0.9), rgba(12,16,20,0.95))",
              border: "1.5px solid rgba(180,200,205,0.18)",
              zIndex: c.z,
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 1330,
          top: 170 + Math.sin(f / 32) * 4,
          width: 330,
          height: 400,
          transform: `rotate(-2deg) translateY(${(1 - ip(f, [26, 44])) * 26}px)`,
          opacity: ip(f, [26, 44]) * 0.96,
          borderRadius: 5,
          background: "linear-gradient(160deg, rgba(26,32,36,0.97), rgba(12,16,20,0.99))",
          border: "1.5px solid rgba(180,200,205,0.22)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
          padding: 20,
          zIndex: 3,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 30, height: 30, borderRadius: 15, background: "radial-gradient(circle at 36% 32%, rgba(217,167,106,0.6), rgba(30,34,38,1) 70%)" }} />
          <div style={{ fontFamily: FONT, fontSize: 20, color: t.ink }}>ta</div>
          <div style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 12, letterSpacing: 1.4, color: t.dim }}>动态</div>
        </div>
        <div style={{ marginTop: 14, height: 210, borderRadius: 4, overflow: "hidden", background: "linear-gradient(180deg, #162229 0%, #0D161A 100%)", position: "relative" }}>
          <div style={{ position: "absolute", top: 46, left: 56, width: 36, height: 36, borderRadius: 18, background: "rgba(240,220,180,0.24)" }} />
          <div style={{ position: "absolute", top: 40, left: 70, width: 34, height: 34, borderRadius: 17, background: "#0D161A" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 130, height: 1.4, background: "rgba(160,190,195,0.22)" }} />
          {Array.from({ length: 4 }).map((_, k) => (
            <div key={k} style={{ position: "absolute", left: 0, right: 0, top: 148 + k * 16, height: 1, background: "rgba(160,190,195,0.10)" }} />
          ))}
        </div>
        <div style={{ marginTop: 14, fontFamily: FONT, fontSize: 21, lineHeight: 1.6, color: "rgba(230,235,236,0.72)" }}>今天去了海边。</div>
        <div style={{ marginTop: 6, fontFamily: FONT, fontSize: 19, lineHeight: 1.6, color: "rgba(230,235,236,0.44)" }}>你又点开了。</div>
      </div>
      <div style={{ position: "absolute", left: 1330, top: 640, fontFamily: MONO, fontSize: 15, letterSpacing: 2, color: t.accent, opacity: 0.4 + stall * 0.6 }}>
        REFRESH · 第 17 次
      </div>

      <Note text={scene.note ?? "Marshall 等 2012：分手后持续监视前任社交媒体的人，恢复更慢、个人成长更少（相关性研究）。"} t={t} f={f} left={140} top={792} width={1160} start={48} />
      <FinishFX bloom={0.22} grade={[210, 210, 200, 0.04]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 13. 回到人：街角 ---------------- */
export const TdSceneScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.scene;
  const lamp = ip(f, [14, 34]);
  const wave = ip(f, [30, 74]);
  const shadow = ip(f, [56, 84]);
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.92} waves={0} ambient={0.9} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {/* 街面 */}
        <path d="M 0 860 L 1920 860" stroke="rgba(90,75,55,0.30)" strokeWidth={2} />
        <path d="M 0 900 L 1920 900" stroke="rgba(90,75,55,0.14)" strokeWidth={1.2} />
        {/* 店面 */}
        <g transform="translate(980 330)">
          <rect x={0} y={0} width={620} height={530} fill="rgba(236,222,196,0.55)" stroke="rgba(90,72,50,0.5)" strokeWidth={2} />
          <rect x={40} y={70} width={250} height={300} fill="rgba(30,44,50,0.86)" stroke="rgba(70,58,42,0.6)" strokeWidth={2} />
          <rect x={320} y={70} width={260} height={200} fill="rgba(30,44,50,0.72)" stroke="rgba(70,58,42,0.5)" strokeWidth={2} />
          {/* 橱窗里的音箱 */}
          <rect x={80} y={140} width={90} height={150} rx={4} fill="rgba(14,20,24,0.9)" stroke="rgba(200,180,140,0.5)" strokeWidth={1.6} />
          <circle cx={125} cy={192} r={22} fill="none" stroke="rgba(200,180,140,0.5)" strokeWidth={1.6} />
          <circle cx={125} cy={252} r={11} fill="none" stroke="rgba(200,180,140,0.4)" strokeWidth={1.4} />
          {/* 波形：从橱窗扩散 */}
          {[0, 1, 2, 3, 4].map((i) => {
            const p = Math.max(0, wave * 5 - i);
            return <path key={i} d={`M ${300 + i * 0} ${180} C ${380 + i * 26} ${120 + i * 12} ${380 + i * 26} ${260 + i * 12} ${460 + i * 26} ${200}`} fill="none" stroke={t.accent} strokeWidth={1.6} opacity={Math.min(1, p) * 0.4} />;
          })}
          {/* 店招 */}
          <rect x={0} y={-70} width={620} height={58} fill="rgba(60,46,32,0.88)" />
          <text x={310} y={-26} textAnchor="middle" fill="rgba(240,226,200,0.9)" fontFamily={FONT} fontSize={30} letterSpacing={6}>旧唱片店</text>
        </g>
        {/* 路灯 */}
        <g opacity={0.4 + lamp * 0.6}>
          <path d="M 780 860 L 780 470 C 780 440 812 438 812 470" fill="none" stroke="rgba(90,74,52,0.7)" strokeWidth={4} strokeLinecap="round" />
          <circle cx={812} cy={472} r={16 + Math.sin(f / 24) * 2} fill="rgba(246,214,150,0.85)" />
          <circle cx={812} cy={472} r={46 + Math.sin(f / 24) * 5} fill="rgba(246,214,150,0.18)" />
          <path d="M 812 488 L 660 860 L 980 860 Z" fill="rgba(246,214,150,0.06)" />
        </g>
        {/* 影子 */}
        <ellipse cx={600 + shadow * 60} cy={836} rx={86 + shadow * 46} ry={13} fill="rgba(40,30,20,0.24)" />
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0 }}>
        <TideFigure x={600} y={838} scale={1.0} pose="pause" rim="#9A6236" color="#2A2016" lean={1.5} breathe={Math.sin(f / 28) * 0.35} />
      </div>

      <Kicker text={scene.kicker ?? "A SONG, A SMELL, A STREET"} t={t} f={f} top={100} start={-6} color={t.accent} />
      <Head lines={(scene.heading ?? [["很多年后，", "ink"], ["身体先认出 ta", "gold"]]) as [string, string][]} t={t} f={f} top={150} size={80} start={-16} />
      <div style={{ position: "absolute", left: 140, top: 448, width: 420, fontFamily: FONT, fontSize: 29, lineHeight: 1.7, color: t.dim, opacity: ip(f, [30, 52]) }}>
        你还没想起 ta 是谁，
        <br />
        脚步已经慢下来了。
      </div>

      <Note text={scene.note ?? "合成场景示意：一首歌、一种气味、一条街，都可能成为提取记忆的线索。"} t={t} f={f} left={140} top={790} width={700} start={40} />
      <FinishFX bloom={0.2} grade={[255, 190, 120, 0.04]} vignette={0.44} />
    </AbsoluteFill>
  );
};

/* ---------------- 14. 身体记忆 ---------------- */
export const TdBodyScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.body;
  const a = ip(f, [12, 34]);
  const b = ip(f, [26, 48]);
  const c = ip(f, [40, 62]);
  const loop = ip(f, [66, 88]);
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.9} waves={1} />
      <Kicker text={scene.kicker ?? "BODY REMEMBERS FIRST"} t={t} f={f} top={84} start={-6} />
      <Head lines={(scene.heading ?? [["身体，", "white"], ["比你记得更早", "gold"]]) as [string, string][]} t={t} f={f} top={126} size={76} start={-16} />

      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {/* 心跳 */}
        <g opacity={a}>
          <rect x={190} y={380} width={440} height={300} rx={6} fill="rgba(150,200,205,0.03)" stroke="rgba(159,198,201,0.28)" strokeWidth={1.6} />
          <text x={214} y={420} fill={t.accent} fontFamily={MONO} fontSize={17} letterSpacing={2}>HEARTBEAT</text>
          <path d="M 220 540 L 320 540 L 350 500 L 380 590 L 410 540 L 560 540" fill="none" stroke={t.accent} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={380} cy={590} r={5 + Math.sin(f / 9) * 1.6} fill={t.accent} />
          <text x={214} y={640} fill={t.dim} fontFamily={FONT} fontSize={22}>看到 ta 时，心跳先加速</text>
        </g>
        {/* 脚印 */}
        <g opacity={b}>
          <rect x={740} y={380} width={440} height={300} rx={6} fill="rgba(217,184,124,0.03)" stroke="rgba(217,184,124,0.26)" strokeWidth={1.6} />
          <text x={764} y={420} fill={t.accent2} fontFamily={MONO} fontSize={17} letterSpacing={2}>FOOTSTEPS</text>
          <Footprints x={790} y={540} count={5} gap={68} t={t} progress={b} />
          <text x={764} y={640} fill={t.dim} fontFamily={FONT} fontSize={22}>那条路，会不自觉地走回去</text>
        </g>
        {/* 提示音 */}
        <g opacity={c}>
          <rect x={1290} y={380} width={440} height={300} rx={6} fill="rgba(150,200,205,0.03)" stroke="rgba(159,198,201,0.28)" strokeWidth={1.6} />
          <text x={1314} y={420} fill={t.accent} fontFamily={MONO} fontSize={17} letterSpacing={2}>A SOUND</text>
          {/* 铃铛 */}
          <g transform="translate(1510 452)" opacity={c}>
            <path d="M 10 74 C 10 44 26 28 44 28 C 62 28 78 44 78 74 L 84 92 L 4 92 Z" fill="rgba(159,198,201,0.10)" stroke={t.accent} strokeWidth={1.8} strokeLinejoin="round" />
            <path d="M 36 100 L 52 100" stroke={t.accent} strokeWidth={3} strokeLinecap="round" />
            <circle cx={44} cy={18} r={5} fill="none" stroke={t.accent} strokeWidth={1.6} />
          </g>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${1604 + i * 22} ${520 - i * 10} C ${1628 + i * 22} ${495 - i * 10} ${1628 + i * 22} ${545 - i * 10} ${1652 + i * 22} ${520 - i * 10}`} fill="none" stroke={t.accent} strokeWidth={1.6} opacity={(1 - i * 0.28) * c} />
          ))}
          <text x={1314} y={640} fill={t.dim} fontFamily={FONT} fontSize={22}>提示音一响，先想起那个头像</text>
        </g>

        {/* 回路：三条线连成条件反射 */}
        <g opacity={loop}>
          <path d="M 630 530 C 680 470 700 470 740 530" fill="none" stroke={t.accent2} strokeWidth={1.6} strokeDasharray="5 7" />
          <path d="M 1180 530 C 1230 470 1250 470 1290 530" fill="none" stroke={t.accent2} strokeWidth={1.6} strokeDasharray="5 7" />
          <text x={960} y={748} textAnchor="middle" fill={t.accent2} fontFamily={FONT} fontSize={24} letterSpacing={2}>线索 → 身体反应 → 记忆</text>
        </g>
      </svg>

      <Note text={scene.note ?? "情绪记忆由杏仁核加粗编码；类似巴甫洛夫的线索—反应，一次强情绪事件就能把「歌 / 气味 / 手机声」和 ta 绑在一起。"} t={t} f={f} left={190} top={784} width={1540} start={54} />
      <FinishFX bloom={0.24} grade={[220, 205, 180, 0.05]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 15. 三条可做 ---------------- */
export const TdStepsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.steps;
  const rows = (scene.items ?? [
    ["不查动态", "把主页从「每日必看」里拿掉"],
    ["不翻记录", "聊天记录留着，但别当睡前读物"],
    ["写下来归档", "把想说的话写完，封存，不再投递"],
  ]) as [string, string][];
  const cork = ip(f, [18, 34], [0, 1], EASE.heavyOut);
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.86} waves={1} ambient={0.9} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <g transform={`translate(0 ${Math.sin(f / 36) * 4})`}>
          <Bottle x={1480} y={560} s={2.1} color={t.accent2} angle={-8} />
          <g transform={`translate(1452 ${346 - cork * 22}) rotate(-8)`} opacity={cork}>
            <rect x={-15} y={-9} width={30} height={20} rx={4} fill="rgba(154,98,54,0.42)" stroke={t.accent} strokeWidth={2} />
            <path d="M -9 -9 L -9 11 M 9 -9 L 9 11" stroke={t.accent} strokeWidth={0.8} opacity={0.5} />
          </g>
        </g>
        <path d="M 1360 720 C 1420 740 1540 740 1600 720" fill="none" stroke="rgba(120,100,70,0.25)" strokeWidth={1.4} />
      </svg>

      <Kicker text={scene.kicker ?? "ARCHIVE, DO NOT DELETE"} t={t} f={f} top={100} start={-6} />
      <Head lines={(scene.heading ?? [["把 ta 从「待办」", "ink"], ["挪到「存档」", "gold"]]) as [string, string][]} t={t} f={f} top={150} size={74} start={-16} />

      <div style={{ position: "absolute", left: 150, top: 420, width: 980 }}>
        {rows.map(([title, desc], i) => {
          const p = ip(f, [30 + i * 14, 50 + i * 14]);
          return (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 24, marginBottom: 40, opacity: p, transform: `translateY(${(1 - p) * 12}px)` }}>
              <div style={{ width: 44, height: 44, borderRadius: 4, border: `2px solid ${t.accent}`, color: t.accent, fontFamily: MONO, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 4 }}>
                {i + 1}
              </div>
              <div>
                <div style={{ fontFamily: FONT, fontSize: 38, color: t.ink, letterSpacing: 1 }}>{title}</div>
                <div style={{ fontFamily: FONT, fontSize: 24, color: t.dim, marginTop: 6 }}>{desc}</div>
              </div>
            </div>
          );
        })}
      </div>

      <Note text={scene.note ?? "不是要你删除记忆，而是换一个存放位置：从「还要不要回去」变成「曾经发生过」。"} t={t} f={f} left={150} top={842} width={900} start={70} />
      <FinishFX bloom={0.2} grade={[255, 200, 150, 0.04]} vignette={0.46} />
    </AbsoluteFill>
  );
};

/* ---------------- 16. 收尾：黎明海滩 ---------------- */
export const TdEndScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.end;
  const tide = ip(f, [10, 72], [0, 1], EASE.easyEase);
  const light = ip(f, [48, 96]);
  const prints = ip(f, [18, 72]);
  return (
    <AbsoluteFill>
      <TideBg tone={t} horizon={0.62} waves={2} ambient={0.95} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="tide-sea-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(120,150,154,0.34)" />
            <stop offset="100%" stopColor="rgba(120,150,154,0.04)" />
          </linearGradient>
        </defs>
        {/* 海面分层：远海亮、近海浅蓝 */}
        <rect x={0} y={640} width={1920} height={200} fill="url(#tide-sea-grad)" />
        <Waves y={700} amp={6} len={260} color="rgba(240,235,220,0.30)" opacity={0.6} speed={0.7} width={1.2} />
        <Waves y={754} amp={7} len={300} color="rgba(240,235,220,0.22)" opacity={0.5} speed={0.5} width={1.0} />
        {/* 日出反光带 */}
        <g opacity={light}>
          <path d="M 420 700 L 520 700 L 600 760 L 340 760 Z" fill="rgba(255,226,176,0.24)" />
          <path d="M 460 760 L 560 760 L 620 812 L 400 812 Z" fill="rgba(255,226,176,0.14)" />
        </g>
        {/* 两道退潮水痕 */}
        <path d={`M 0 ${806 + tide * 52} C 420 ${792 + tide * 52} 980 ${818 + tide * 52} 1920 ${800 + tide * 52}`} fill="none" stroke={t.accent2} strokeWidth={2} opacity={0.34} />
        <path d={`M 0 ${828 + tide * 48} C 500 ${816 + tide * 48} 1100 ${836 + tide * 48} 1920 ${820 + tide * 48}`} fill="none" stroke={t.accent2} strokeWidth={1.2} opacity={0.22} />
        {/* 湿沙带 */}
        <path d={`M 0 ${806 + tide * 52} C 420 ${792 + tide * 52} 980 ${818 + tide * 52} 1920 ${800 + tide * 52} L 1920 1080 L 0 1080 Z`} fill="rgba(110,90,62,0.26)" />
        <SandFloor y={836} t={t} wet={0.9} />
        <Footprints x={470} y={886} count={9} gap={78} t={t} progress={prints} />
        {/* 灯塔剪影 */}
        <Lighthouse x={1620} y={842} h={280} color="rgba(78,64,48,0.82)" glass="rgba(230,210,170,0.55)" beam={0} opacity={0.95} />
        {/* 日出 */}
        <g opacity={light}>
          <circle cx={360} cy={606} r={54 + Math.sin(f / 36) * 3} fill="rgba(255,218,154,0.46)" />
          <circle cx={360} cy={606} r={100 + Math.sin(f / 36) * 5} fill="rgba(255,218,154,0.15)" />
          <circle cx={360} cy={606} r={170} fill="rgba(255,218,154,0.06)" />
          {Array.from({ length: 9 }).map((_, i) => (
            <path key={i} d={`M 360 606 L ${360 + Math.cos(((i - 4) * 10 * Math.PI) / 180) * 1000} ${606 + Math.sin(((i - 4) * 10 * Math.PI) / 180) * 1000}`} stroke="rgba(255,218,154,0.12)" strokeWidth={2} />
          ))}
        </g>
      </svg>

      <Kicker text={scene.kicker ?? "THE TIDE LEFT A MARK"} t={t} f={f} top={100} start={-6} />
      <Head lines={(scene.heading ?? [["潮水退去，", "ink"], ["不代表海没有来过", "gold"]]) as [string, string][]} t={t} f={f} top={146} size={72} start={-16} />
      <div style={{ position: "absolute", left: 146, top: 452, fontFamily: FONT, fontSize: 31, lineHeight: 1.8, letterSpacing: 2, color: t.dim, opacity: ip(f, [40, 64]) }}>
        {scene.note ?? "喜欢有期限，记忆没有。"}
        <br />
        <span style={{ color: t.accent }}>{scene.note2 ?? "但你可以决定，把它放在哪。"}</span>
      </div>

      <BurstFX origin={[960, 520]} start={58} variant="ring" count={1} rings={3} color="rgba(181,118,60,0.52)" speed={240} life={1.8} />
      <BurstFX origin={[960, 520]} start={62} variant="dust" count={44} color="#C79A5E" speed={300} life={2.0} size={1.1} />
      <FinishFX bloom={0.22} grade={[255, 205, 150, 0.04]} vignette={0.4} />
    </AbsoluteFill>
  );
};