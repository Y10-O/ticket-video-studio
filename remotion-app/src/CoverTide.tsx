import React from "react";
import { AbsoluteFill } from "remotion";

/* 本期封面：潮汐（抖音竖屏 3:4，1080×1440） */

const T = {
  bg: "#050A12",
  foam: "#9FC6C9",
  foamL: "#CFE4DF",
  sand: "#D9B87C",
  sandL: "#F0D8A8",
  cream: "#F2EEE4",
  dim: "#8A9AA0",
  line: "rgba(159,198,201,0.22)",
};
const FONT = 'SimSun, "宋体", serif';
const MONO = '"JetBrains Mono", Consolas, monospace';

export const CoverTidePortrait: React.FC = () => (
  <AbsoluteFill style={{ background: T.bg }}>
    {/* 融合色 */}
    <div style={{ position: "absolute", left: -380, top: -260, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(84,142,160,0.95) 0%, transparent 64%)", opacity: 0.34, filter: "blur(22px)", mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: 300, top: 760, width: 1100, height: 1100, borderRadius: "50%", background: "radial-gradient(circle, rgba(226,178,112,0.95) 0%, transparent 64%)", opacity: 0.30, filter: "blur(24px)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(159,198,201,0.05) 0px, rgba(159,198,201,0.05) 1px, transparent 1px, transparent 120px)", maskImage: "linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.8) 58%, transparent 100%)", WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.8) 58%, transparent 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, transparent 34%, rgba(0,0,0,0.74) 100%)" }} />

    {/* 顶部 */}
    <div style={{ position: "absolute", left: 72, top: 74, fontFamily: MONO, fontSize: 18, letterSpacing: 5, color: T.sand }}>THE FOUR MONTH RULE</div>
    <div style={{ position: "absolute", left: 72, top: 108, width: 936, height: 1, background: T.line }} />

    {/* 标题 */}
    <div style={{ position: "absolute", left: 66, top: 168, fontFamily: FONT, fontSize: 156, lineHeight: 1.05, letterSpacing: 6, color: T.cream, fontWeight: 700 }}>4 个月</div>
    <div style={{ position: "absolute", left: 66, top: 344, fontFamily: FONT, fontSize: 96, lineHeight: 1.1, letterSpacing: 5, color: T.sandL }}>和 4 年。</div>
    <div style={{ position: "absolute", left: 70, top: 486, fontFamily: FONT, fontSize: 34, lineHeight: 1.6, letterSpacing: 2, color: T.dim }}>
      身体只陪你 4 个月
      <br />
      <span style={{ color: T.foam }}>忘掉 ta，平均要 4 年多</span>
    </div>

    {/* 海面 / 灯塔 / 曲线 */}
    <svg width={1080} height={1440} viewBox="0 0 1080 1440" style={{ position: "absolute" }}>
      {/* 月亮 */}
      <circle cx={858} cy={392} r={46} fill="rgba(238,232,214,0.85)" />
      <circle cx={858} cy={392} r={92} fill="rgba(238,232,214,0.08)" />
      <circle cx={886} cy={385} r={44} fill={T.bg} opacity={0.85} />
      {/* 海平线 */}
      <path d="M 0 700 L 1080 700" stroke="rgba(159,198,201,0.42)" strokeWidth={2} />
      {Array.from({ length: 4 }).map((_, i) => (
        <path key={i} d={`M 0 ${740 + i * 62} C 280 ${732 + i * 62} 620 ${752 + i * 62} 1080 ${738 + i * 62}`} fill="none" stroke="rgba(159,198,201,0.18)" strokeWidth={1.6} />
      ))}
      {/* 潮位曲线：4 个月峰值 -> 长期低位 */}
      <path d="M 80 1080 C 200 1040 260 860 360 820 C 440 786 520 900 620 960 C 720 1020 820 1060 1000 1072" fill="none" stroke={T.sand} strokeWidth={4} strokeLinecap="round" />
      <circle cx={360} cy={820} r={9} fill={T.sandL} />
      <text x={384} y={806} fill={T.sandL} fontFamily={FONT} fontSize={30} letterSpacing={2}>峰值 · 4 个月</text>
      <path d="M 360 700 L 360 820" stroke="rgba(240,216,168,0.4)" strokeWidth={1.6} strokeDasharray="6 8" />
      {/* 灯塔 */}
      <g transform="translate(872 1080)">
        <path d="M -34 0 L -22 -260 L 22 -260 L 34 0 Z" fill="rgba(8,13,18,0.86)" stroke="rgba(200,220,225,0.55)" strokeWidth={2.4} />
        <rect x={-28} y={-302} width={56} height={44} fill="rgba(8,13,18,0.86)" stroke="rgba(200,220,225,0.55)" strokeWidth={2.4} />
        <circle cx={0} cy={-280} r={10} fill="#F3D9A6" />
        <circle cx={0} cy={-280} r={26} fill="rgba(243,217,166,0.16)" />
        <path d="M -32 -302 L 0 -338 L 32 -302" fill="none" stroke="rgba(200,220,225,0.55)" strokeWidth={2.4} />
        <path d="M -20 -120 L 20 -120 M -18 -180 L 18 -180" stroke="rgba(200,220,225,0.3)" strokeWidth={1.4} />
        {/* 光柱 */}
        <path d="M 0 -280 L -340 -420 L -340 -150 Z" fill="rgba(243,217,166,0.08)" />
      </g>
      {/* 沙滩 */}
      <path d="M 0 1120 C 360 1104 720 1136 1080 1118 L 1080 1440 L 0 1440 Z" fill="rgba(90,72,46,0.30)" />
      <path d="M 0 1120 C 360 1104 720 1136 1080 1118" stroke="rgba(159,198,201,0.30)" strokeWidth={2} fill="none" />
    </svg>

    {/* 数据带 */}
    <div style={{ position: "absolute", left: 72, top: 1148, width: 936, display: "flex", justifyContent: "space-between" }}>
      {[
        ["4", "个月", "生理性喜欢的峰值"],
        ["4.18", "年", "依恋强度降一半"],
      ].map(([n, u, s], i) => (
        <div key={n} style={{ width: 440 }}>
          <div style={{ fontFamily: MONO, fontSize: i === 0 ? 86 : 92, fontWeight: 700, lineHeight: 1, color: i === 0 ? T.cream : T.sand }}>{n}<span style={{ fontSize: 32, marginLeft: 6 }}>{u}</span></div>
          <div style={{ marginTop: 12, fontFamily: FONT, fontSize: 25, letterSpacing: 1.5, color: T.dim }}>{s}</div>
        </div>
      ))}
    </div>

    {/* 底部 */}
    <div style={{ position: "absolute", left: 72, bottom: 64, width: 936, height: 1, background: T.line }} />
    <div style={{ position: "absolute", left: 72, bottom: 24, fontFamily: FONT, fontSize: 29, letterSpacing: 2, color: T.dim }}>喜欢很短，忘记很长</div>
    <div style={{ position: "absolute", right: 72, bottom: 28, fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: "rgba(159,198,201,0.55)" }}>VIBE 知识大赏</div>
  </AbsoluteFill>
);