import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, FONT, MONO, type Scene } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";
import {
  EndSilk,
  fmtYear,
  ip,
  LIFE,
  LifeBg,
  LifeCurve,
  LifeFigure,
  LifeMark,
} from "../lib/LifeIllustrations";

/* ============================================================
   life：人生曲线
   金色古画人物 + 横向时间轴 + 曲线生长 + 光丝结尾
   ============================================================ */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/** 遮罩上升的标题行 */
const Rise: React.FC<{
  text: string;
  f: number;
  start: number;
  size: number;
  color: string;
  weight?: number;
  letter?: number;
  left?: number;
  top?: number;
  family?: string;
}> = ({ text, f, start, size, color, weight = 700, letter = 6, left = 0, top = 0, family = FONT }) => {
  const p = ip(f, [start, start + 20], [0, 1], easeOut);
  return (
    <div style={{ position: "absolute", left, top, overflow: "hidden", paddingBottom: 8 }}>
      <div
        style={{
          transform: `translateY(${(1 - p) * 108}%)`,
          fontFamily: family,
          fontSize: size,
          fontWeight: weight,
          letterSpacing: letter,
          color,
          lineHeight: 1.16,
          whiteSpace: "nowrap",
          textShadow: "0 2px 20px rgba(0,0,0,0.85), 0 0 6px rgba(0,0,0,0.5)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** 数字滚动 */
const Tick: React.FC<{ to: number; f: number; start: number; dur?: number; size?: number; color?: string }> = ({
  to,
  f,
  start,
  dur = 22,
  size = 30,
  color = LIFE.goldLight,
}) => {
  const p = ip(f, [start, start + dur], [0, 1], easeOut);
  return (
    <span style={{ fontFamily: MONO, fontSize: size, color, letterSpacing: 2, fontVariantNumeric: "tabular-nums" }}>
      {Math.round(to * p)}
    </span>
  );
};

/** 开场：人生曲线 + 三个人 */
const LifeTitleScene: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const heading: [string, string][] = scene.heading ?? [["人生曲线", "gold"], ["起点最低的三个人", "white"]];
  const names: string[] = scene.names ?? [];
  const spans: string[] = scene.spans ?? [];
  const pLine = ip(f, [4, 36], [0, 1], easeOut);
  return (
    <AbsoluteFill>
      <LifeBg f={f} />
      <LifeMark f={f} />
      <LifeFigure who="zhu" f={f} x={300} y={588} height={640} start={0} dur={20} />
      <Rise text={heading[0][0]} f={f} start={-10} size={96} color={LIFE.goldLight} left={700} top={150} letter={10} />
      <Rise text={heading[1][0]} f={f} start={-4} size={54} color={LIFE.ink} left={704} top={288} letter={4} weight={500} />
      <div style={{ position: "absolute", left: 704, top: 404, width: 110 * ip(f, [10, 26]), height: 2, background: `linear-gradient(90deg, ${LIFE.gold}, transparent)` }} />

      {/* 三条上升曲线，对应三个人 */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {[0, 1, 2].map((i) => {
          const y0 = 700 + i * 6;
          const pp = ip(f, [12 + i * 6, 46 + i * 6], [0, 1], easeOut);
          return (
            <g key={i} opacity={0.75 - i * 0.12}>
              <path
                d={`M 720 ${y0} C 980 ${y0 - 34}, 1220 ${y0 - 78}, 1460 ${y0 - 118 - i * 8} S 1740 ${y0 - 142 - i * 8}, 1840 ${y0 - 156 - i * 8}`}
                fill="none"
                stroke={i === 2 ? LIFE.goldLight : LIFE.gold}
                strokeWidth={2.4}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - pp}
                strokeLinecap="round"
                filter="drop-shadow(0 0 6px rgba(216,174,110,0.35))"
              />
              <circle cx={1840} cy={y0 - 156 - i * 8} r={4} fill={LIFE.goldLight} opacity={pp} />
            </g>
          );
        })}
      </svg>

      {/* 三个人名横排 */}
      {names.map((n, i) => {
        const p = ip(f, [22 + i * 7, 42 + i * 7]);
        return (
          <div key={n} style={{ position: "absolute", left: 710 + i * 330, top: 430, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
            <div style={{ fontFamily: MONO, fontSize: 17, color: LIFE.goldDim, letterSpacing: 3 }}>0{i + 1}</div>
            <div style={{ fontFamily: FONT, fontSize: 42, color: LIFE.goldLight, letterSpacing: 4, marginTop: 5 }}>{n}</div>
            <div style={{ fontFamily: MONO, fontSize: 18, color: LIFE.dim, letterSpacing: 1.4, marginTop: 3 }}>{spans[i]}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 704, top: 404, width: 1180 * pLine, height: 1, background: "linear-gradient(90deg, rgba(216,174,110,0.42), rgba(216,174,110,0.04))" }} />
      <BurstFX origin={[710, 470]} start={34} variant="spark" count={18} color={LIFE.goldLight} speed={240} life={0.9} size={0.7} />
    </AbsoluteFill>
  );
};

/** 人物亮相 */
const LifeIntroScene: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const who = scene.who ?? "zhu";
  const pName = ip(f, [-6, 16], [0, 1], easeOut);
  const pYear = ip(f, [-2, 18]);
  const pTag = ip(f, [2, 22]);
  return (
    <AbsoluteFill>
      <LifeBg f={f} />
      <LifeMark f={f} />
      <LifeFigure who={who} f={f} x={360} y={576} height={who === "zhu" ? 660 : 720} start={0} dur={18} />
      <div style={{ position: "absolute", left: 690, top: 250, width: 2, height: 430, background: "linear-gradient(180deg, transparent, rgba(216,174,110,0.55), transparent)", opacity: pName }} />
      <div style={{ position: "absolute", left: 736, top: 268 }}>
        <div style={{ fontFamily: FONT, fontSize: 92, fontWeight: 700, color: LIFE.ink, letterSpacing: 10, opacity: pName, transform: `translateX(${(1 - pName) * -16}px)` }}>
          {scene.label}
        </div>
        <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 28, color: LIFE.goldLight, letterSpacing: 3, opacity: pYear }}>
          {scene.years}
        </div>
        <div style={{ marginTop: 12, fontFamily: FONT, fontSize: 26, color: LIFE.dim, letterSpacing: 2, opacity: pTag }}>
          {scene.tag}
        </div>
      </div>
      <HighlightBar f={f} start={8} />
    </AbsoluteFill>
  );
};

/** 一道横向光扫，给安静镜头第二个视觉事件 */
const HighlightBar: React.FC<{ f: number; start: number }> = ({ f, start }) => {
  const p = clamp01((f - start) / 26);
  if (p <= 0 || p >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: `${-30 + p * 130}%`,
        width: 220,
        background: "linear-gradient(90deg, transparent, rgba(242,214,162,0.10), transparent)",
        transform: "skewX(-14deg)",
      }}
    />
  );
};

/** 曲线镜头：每个转折点触发画面震动 + 粒子 + 闪光 */
const LifeCurveScene: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const who = scene.who ?? "zhu";
  const points: any[] = scene.points ?? [];
  const range: [number, number] = scene.range ?? [0, 1];
  const grow = Math.round(durationInFrames * 0.56);
  const start = -10;
  const pName = ip(f, [-6, 12]);

  const L = 640, R = 1810, TOP = 246, BOT = 706;
  const [minX, maxX] = range;
  const nodePts = points.map((p) => ({
    x: L + ((p.x - minX) / Math.max(1, maxX - minX)) * (R - L),
    y: BOT - p.y * (BOT - TOP),
  }));
  // 反解每个节点对应的帧（曲线用 easyEase 缓动）
  const nodeFrames = points.map((_, i) => {
    const th = i / Math.max(1, points.length - 1);
    let lo = start, hi = start + grow;
    for (let k = 0; k < 18; k++) {
      const mid = (lo + hi) / 2;
      if (EASE.easyEase(clamp01((mid - start) / grow)) < th) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  });

  // 转折点冲击：谷底 / 转向 / 登顶，越往上越重
  const power = [0, 0.92, 1.0, 1.15];
  let sh = 0, st = 999, hitIdx = -1;
  nodeFrames.forEach((nf, i) => {
    if (i === 0) return;
    const dt = f - nf;
    if (dt >= 0 && dt < 20 && dt < st) {
      st = dt;
      sh = (1 - dt / 20) * (power[i] ?? 1);
      hitIdx = i;
    }
  });
  const shakeX = sh > 0 ? Math.sin(st * 2.6 + 0.6) * 36 * sh : 0;
  const shakeY = sh > 0 ? Math.cos(st * 3.2) * 24 * sh : 0;
  const shakeR = sh > 0 ? Math.sin(st * 2.3) * 1.2 * sh : 0;
  // 砸下来：0–4 帧快速下落，随后强烈回弹
  let slamY = 0, slamZ = 0;
  if (hitIdx >= 0) {
    if (st < 4) {
      slamY = -46 * (1 - st / 4);
      slamZ = 0.05 * (1 - st / 4);
    } else {
      const decay = Math.exp(-(st - 4) * 0.32);
      slamY = 9 * Math.sin((st - 4) * 1.15) * decay;
      slamZ = 0.04 * decay;
    }
  }
  const flashA = sh > 0 ? 0.2 * sh * sh : 0;
  const hitPt = hitIdx >= 0 ? nodePts[hitIdx] : null;
  // 高潮金句：按绝对时间落到本镜
  const climaxAt: number | null = scene.climaxText ? scene.climaxAt ?? null : null;
  const qf = climaxAt != null ? Math.round((climaxAt - (scene.start ?? 0)) * 30) : 99999;
  const cp = clamp01((f - qf) / 16);

  return (
    <AbsoluteFill style={{ background: LIFE.bg }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${shakeX}px, ${shakeY + slamY}px) scale(${1.018 + 0.05 * sh + slamZ}) rotate(${shakeR}deg)`,
        }}
      >
        <LifeBg f={f} />
        <LifeMark f={f} />
        <LifeFigure who={who} f={f} x={268} y={471} height={470} start={-6} dur={18} />
        <div style={{ position: "absolute", left: 520, top: 112, display: "flex", alignItems: "baseline", gap: 22, opacity: pName }}>
          <span style={{ fontFamily: FONT, fontSize: 54, fontWeight: 700, color: LIFE.ink, letterSpacing: 6 }}>{scene.label}</span>
          <span style={{ fontFamily: MONO, fontSize: 21, color: LIFE.goldLight, letterSpacing: 2 }}>{scene.years ?? `${fmtYear(range[0])} — ${fmtYear(range[1])}`}</span>
        </div>
        <LifeCurve points={points} range={range} f={f} start={start} grow={grow} name={`c-${scene.id}`} hideLabels />
        {nodePts.map((p, i) => {
          if (i === 0) return null;
          const big = i === nodePts.length - 1;
          return (
            <React.Fragment key={i}>
              <BurstFX origin={[p.x, p.y]} start={nodeFrames[i]} variant="ring" count={big ? 30 : 22} color={LIFE.goldLight} speed={big ? 480 : 340} life={0.55} rings={2} size={big ? 1.1 : 0.9} />
              <BurstFX origin={[p.x, p.y]} start={nodeFrames[i] + 2} variant="spark" count={big ? 46 : 22} color={big ? "#fff1cf" : LIFE.gold} speed={big ? 420 : 300} life={0.7} size={big ? 1 : 0.75} />
            </React.Fragment>
          );
        })}
        {/* 震动时的节点径向闪光 */}
        {hitPt ? (
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at ${(hitPt.x / 1920) * 100}% ${(hitPt.y / 1080) * 100}%, rgba(255,242,214,${flashA}) 0%, transparent 52%)`,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          />
        ) : null}
        <HighlightBar f={f} start={Math.round(durationInFrames * 0.62)} />
        <BurstFX origin={[1000, 560]} start={Math.round(durationInFrames * 0.84)} variant="dust" count={18} color={LIFE.gold} speed={200} life={0.90} size={0.7} />
      </div>
      {/* 标签单独一层：不参与震动 */}
      <LifeCurve points={points} range={range} f={f} start={start} grow={grow} name={`lbl-${scene.id}`} labelsOnly />
      {cp > 0.01 && scene.climaxText ? (
        <>
          <AbsoluteFill style={{ background: "rgba(5,6,10,0.74)", opacity: cp }} />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 286,
              textAlign: "center",
              opacity: cp,
              transform: `scale(${0.92 + 0.08 * cp})`,
            }}
          >
            {["而你自己", "同样拥有无限可能"].map((t, i) => (
              <div
                key={i}
                style={{
                  fontFamily: FONT,
                  fontSize: 88,
                  fontWeight: 700,
                  letterSpacing: 10,
                  lineHeight: 1.28,
                  color: i === 0 ? LIFE.ink : LIFE.goldLight,
                  textShadow: "0 4px 30px rgba(0,0,0,0.95), 0 0 14px rgba(0,0,0,0.8)",
                  background: "linear-gradient(90deg, transparent 0%, rgba(5,6,10,0.78) 18%, rgba(5,6,10,0.78) 82%, transparent 100%)",
                  padding: "4px 0 8px 0",
                }}
              >
                {t}
              </div>
            ))}
          </div>
          <BurstFX origin={[960, 420]} start={qf} variant="ring" count={34} color={LIFE.goldLight} speed={520} life={0.7} rings={2} size={1.1} />
          <BurstFX origin={[960, 420]} start={qf + 2} variant="spark" count={60} color="#fff1cf" speed={560} life={0.9} size={1.1} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

/** 三线总览：三个人的低谷与高点 */
const LifeOverviewScene: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const items: any[] = scene.items ?? [];
  const pHead = ip(f, [0, 12]);
  return (
    <AbsoluteFill>
      <LifeBg f={f} />
      <LifeMark f={f} />
      <div style={{ position: "absolute", left: 120, top: 210, fontFamily: FONT, fontSize: 62, color: LIFE.ink, letterSpacing: 6, opacity: pHead, transform: `translateY(${(1 - pHead) * 10}px)` }}>
        三个人，同一种曲线
      </div>
      <div style={{ position: "absolute", left: 124, top: 300, width: 120 * pHead, height: 2, background: `linear-gradient(90deg, ${LIFE.gold}, transparent)` }} />
      {items.map((it, i) => {
        const x0 = 110 + i * 590;
        const p = ip(f, [3 + i * 4, 26 + i * 4], [0, 1], easeOut);
        return (
          <div key={it.name} style={{ position: "absolute", left: x0, top: 380, width: 520, height: 470 }}>
            <svg width={520} height={380} viewBox="0 0 520 380">
              <line x1={20} y1={330} x2={500} y2={330} stroke="rgba(216,174,110,0.35)" strokeWidth={1.2} />
              <line x1={20} y1={40} x2={20} y2={330} stroke="rgba(216,174,110,0.28)" strokeWidth={1.2} />
              <path
                d="M 40 312 C 160 308, 250 300, 320 240 S 430 90, 480 58"
                fill="none"
                stroke={LIFE.goldLight}
                strokeWidth={4}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - p}
                filter="drop-shadow(0 0 8px rgba(216,174,110,0.5))"
              />
              <circle cx={400} cy={130} r={5 * p} fill={LIFE.goldLight} />
              <circle cx={48} cy={310} r={4 * p} fill={LIFE.gold} />
            </svg>
            <div style={{ position: "absolute", left: 20, top: 392, fontFamily: FONT, fontSize: 44, color: LIFE.goldLight, letterSpacing: 4, opacity: p }}>{it.name}</div>
            <div style={{ position: "absolute", left: 22, top: 448, fontFamily: MONO, fontSize: 18, color: LIFE.dim, letterSpacing: 1.5, opacity: p }}>{it.span}</div>
            <div style={{ position: "absolute", left: 22, top: 500, display: "flex", gap: 18, opacity: p }}>
              <span style={{ fontFamily: FONT, fontSize: 24, color: "rgba(185,172,151,0.9)" }}>{it.low}</span>
              <span style={{ fontFamily: FONT, fontSize: 24, color: LIFE.goldDim }}>→</span>
              <span style={{ fontFamily: FONT, fontSize: 24, color: LIFE.goldLight }}>{it.high}</span>
            </div>
          </div>
        );
      })}
      <BurstFX origin={[120, 210]} start={4} variant="dust" count={20} color={LIFE.gold} speed={180} life={0.8} size={0.7} />
    </AbsoluteFill>
  );
};

/** 结尾：左侧「你」的剪影，右侧坐标轴 + 顶点发散的光丝 */
const LifeEndScene: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const headP = ip(f, [-6, 10]);
  const curveP = ip(f, [1, 26], [0, 1], easeOut);
  const cx = 1225;
  const cy = 476;
  const L = 640, R = 1810, TOP = 246, BOT = 706;
  return (
    <AbsoluteFill>
      <LifeBg f={f} warm={1.25} />
      <LifeMark f={f} />
      {/* 你：SVG 背影剪影，站在左侧地面 */}
      <div
        style={{
          position: "absolute",
          left: 268,
          top: 463,
          transform: "translate(-50%, -50%)",
          opacity: ip(f, [-4, 14]),
          width: 330,
          height: 486,
          filter: "brightness(1.05) drop-shadow(0 0 18px rgba(216,174,110,0.25))",
        }}
      >
        <div style={{ position: "absolute", left: 165, top: 250, width: 360, height: 360, transform: "translate(-50%, -50%)", background: "radial-gradient(circle, rgba(216,174,110,0.1) 0%, transparent 66%)", filter: "blur(10px)" }} />
        <svg width={330} height={486} viewBox="0 0 300 440">
          <path
            d="M150 42 C126 42 111 59 111 82 C111 101 120 116 133 124 C118 132 92 147 82 174 C69 208 65 262 63 322 L65 440 L235 440 L237 322 C235 262 231 208 218 174 C208 147 182 132 167 124 C180 116 189 101 189 82 C189 59 174 42 150 42 Z"
            fill="rgba(6,7,11,0.94)"
            stroke="rgba(242,214,162,0.88)"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path d="M118 96 C130 90 170 90 182 96" fill="none" stroke="rgba(242,214,162,0.4)" strokeWidth={1.5} />
        </svg>
      </div>
      {/* 顶部名字位 */}
      <div style={{ position: "absolute", left: 520, top: 104, display: "flex", alignItems: "baseline", gap: 22, opacity: headP }}>
        <span style={{ fontFamily: FONT, fontSize: 54, fontWeight: 700, color: LIFE.ink, letterSpacing: 6 }}>你</span>
        <span style={{ fontFamily: MONO, fontSize: 21, color: LIFE.goldLight, letterSpacing: 3 }}>现在 — 未来</span>
      </div>
      {/* 坐标轴 + 曲线 + 光丝 */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", overflow: "visible" }}>
        <defs>
          <linearGradient id="end-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={LIFE.gold} stopOpacity={0.5} />
            <stop offset="70%" stopColor={LIFE.goldLight} stopOpacity={1} />
            <stop offset="100%" stopColor="#fff6e2" stopOpacity={1} />
          </linearGradient>
          <filter id="end-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <line x1={L} y1={BOT} x2={R} y2={BOT} stroke="rgba(216,174,110,0.5)" strokeWidth={1.5} opacity={headP} />
        <line x1={L} y1={TOP} x2={L} y2={BOT} stroke="rgba(216,174,110,0.4)" strokeWidth={1.3} opacity={headP} />
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={i} x1={L + i * 167.5} y1={BOT} x2={L + i * 167.5} y2={BOT + (i % 2 === 0 ? 15 : 8)} stroke="rgba(216,174,110,0.45)" strokeWidth={1.1} opacity={headP} />
        ))}
        {[0.33, 0.66, 1].map((v, i) => (
          <line key={i} x1={L} x2={R} y1={BOT - v * (BOT - TOP)} y2={BOT - v * (BOT - TOP)} stroke="rgba(216,174,110,0.18)" strokeWidth={1} strokeDasharray="2 10" />
        ))}
        <path d={`M ${L} 700 L 880 662 L 1080 580 L ${cx} ${cy}`} fill="none" stroke="url(#end-line)" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - curveP} filter="url(#end-glow)" />
        <path d={`M ${L} 700 L 880 662 L 1080 580 L ${cx} ${cy}`} fill="none" stroke="rgba(255,246,226,0.92)" strokeWidth={1.6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - curveP} />
        <circle cx={L} cy={700} r={4} fill={LIFE.gold} opacity={curveP} />
      </svg>
      <EndSilk f={f} start={16} dur={46} cx={cx} cy={cy} fan={360} count={260} maxLen={1080} dir={0} />
      {/* 结尾小字 */}
      <div style={{ position: "absolute", left: 96, bottom: 58, fontFamily: MONO, fontSize: 18, letterSpacing: 2, color: "rgba(185,172,151,0.5)", opacity: ip(f, [16, 30]) }}>
        {scene.note ?? ""}
      </div>
    </AbsoluteFill>
  );
};

/** 底部字幕：主字幕 56px + 第二行 40px，同屏固定位置 */
export const LifeSub: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const a1 = Math.min(ip(f, [-6, 8]), ip(f, [durationInFrames - 10, durationInFrames], [1, 0]));
  const a2 = scene.sub2 ? Math.min(ip(f, [Math.round(durationInFrames * 0.52), Math.round(durationInFrames * 0.52) + 12]), ip(f, [durationInFrames - 10, durationInFrames], [1, 0])) : 0;
  const line = (text: string, a: number, size: number, color: string, top: number) =>
    text && a > 0.01 ? (
      <div
        style={{
          position: "absolute",
          left: 300,
          right: 300,
          top,
          textAlign: "center",
          opacity: a,
          transform: `translateY(${(1 - a) * 8}px)`,
          fontFamily: FONT,
          fontSize: size,
          fontWeight: 500,
          letterSpacing: 2,
          lineHeight: 1.3,
          color,
          textShadow: "0 2px 14px rgba(0,0,0,0.92), 0 0 4px rgba(0,0,0,0.9)",
        }}
      >
        <span
          style={{
            background: "linear-gradient(90deg, rgba(5,6,10,0) 0%, rgba(5,6,10,0.74) 12%, rgba(5,6,10,0.74) 88%, rgba(5,6,10,0) 100%)",
            padding: "6px 34px 8px 34px",
            boxDecorationBreak: "clone",
            WebkitBoxDecorationBreak: "clone",
          }}
        >
          {text}
        </span>
      </div>
    ) : null;
  return (
    <>
      {line(scene.sub, a1, 56, LIFE.ink, 842)}
      {scene.sub2 ? line(scene.sub2, a2, 40, "rgba(242,214,162,0.92)", 924) : null}
    </>
  );
};

export const LifeTitle = LifeTitleScene;
export const LifeIntro = LifeIntroScene;
export const LifeCurveSceneExport = LifeCurveScene;
export const LifeEnd = LifeEndScene;
export const LifeOverview = LifeOverviewScene;