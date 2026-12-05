import React from "react";
import { AbsoluteFill } from "remotion";

/* 本期封面：夜行城市（抖音竖屏 3:4，1080×1440） */

const N = {
  bg: "#05070A",
  blue: "#6FA9C4",
  blueL: "#A8D6E6",
  amber: "#E2A35E",
  amberL: "#F3C98E",
  cream: "#F5F1E8",
  dim: "#8E9AA2",
  line: "rgba(168,214,230,0.22)",
};
const FONT = 'SimSun, "宋体", serif';
const MONO = '"JetBrains Mono", Consolas, monospace';

export const CoverNightPortrait: React.FC = () => (
  <AbsoluteFill style={{ background: N.bg }}>
    {/* 融合色 */}
    <div style={{ position: "absolute", left: -360, top: -280, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(70,140,170,0.95) 0%, transparent 64%)", opacity: 0.32, filter: "blur(20px)", mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: 380, top: 780, width: 1100, height: 1100, borderRadius: "50%", background: "radial-gradient(circle, rgba(226,163,94,0.95) 0%, transparent 64%)", opacity: 0.26, filter: "blur(24px)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(168,214,230,0.055) 0px, rgba(168,214,230,0.055) 1px, transparent 1px, transparent 96px), repeating-linear-gradient(90deg, rgba(168,214,230,0.045) 0px, rgba(168,214,230,0.045) 1px, transparent 1px, transparent 120px)", maskImage: "linear-gradient(180deg, rgba(0,0,0,0.1), rgba(0,0,0,0.8) 62%, transparent 100%)", WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0.1), rgba(0,0,0,0.8) 62%, transparent 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, transparent 34%, rgba(0,0,0,0.72) 100%)" }} />

    {/* 顶部 */}
    <div style={{ position: "absolute", left: 72, top: 78, fontFamily: MONO, fontSize: 18, letterSpacing: 5, color: N.amber }}>NIGHT LINE · 01</div>
    <div style={{ position: "absolute", left: 72, top: 112, width: 936, height: 1, background: N.line }} />
    <div style={{ position: "absolute", right: 72, top: 80, fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: "rgba(168,214,230,0.6)" }}>23:40 / 第 7 站</div>

    {/* 标题 */}
    <div style={{ position: "absolute", left: 66, top: 190, fontFamily: FONT, fontSize: 128, lineHeight: 1.1, letterSpacing: 10, color: N.cream, fontWeight: 700 }}>喜欢</div>
    <div style={{ position: "absolute", left: 66, top: 340, fontFamily: FONT, fontSize: 92, lineHeight: 1.18, letterSpacing: 6, color: N.amberL }}>不是没道理的</div>

    {/* 街道 / 站台插画 */}
    <svg width={1080} height={1440} viewBox="0 0 1080 1440" style={{ position: "absolute" }}>
      {/* 地面 */}
      <path d="M 0 1000 L 1080 1000" stroke="rgba(168,214,230,0.28)" strokeWidth={2} />
      <path d="M 0 1040 L 1080 1040" stroke="rgba(168,214,230,0.12)" strokeWidth={1} />
      {/* 街灯 */}
      <g>
        <path d="M 806 1000 L 806 640" stroke="rgba(168,214,230,0.5)" strokeWidth={4} />
        <path d="M 806 640 C 806 604 858 604 858 640" fill="none" stroke="rgba(168,214,230,0.5)" strokeWidth={4} />
        <circle cx={858} cy={648} r={7} fill="#FFEFD0" />
        <path d="M 858 654 L 720 1000 L 1000 1000 Z" fill="rgba(240,190,120,0.10)" />
        <circle cx={858} cy={648} r={64} fill="rgba(240,190,120,0.18)" />
      </g>
      {/* 公交站牌 */}
      <g transform="translate(110 570)">
        <path d="M 76 0 L 76 430" stroke="rgba(168,214,230,0.55)" strokeWidth={4} />
        <rect x={-8} y={-96} width={290} height={150} rx={8} fill="rgba(8,12,18,0.92)" stroke="rgba(168,214,230,0.55)" strokeWidth={2} />
        <text x={22} y={-48} fill={N.amber} fontFamily={MONO} fontSize={27} letterSpacing={3}>末班车 23:40</text>
        <text x={22} y={-4} fill="rgba(230,240,244,0.82)" fontFamily={FONT} fontSize={32} letterSpacing={3}>第 7 站</text>
        <text x={22} y={32} fill="rgba(230,240,244,0.45)" fontFamily={MONO} fontSize={17} letterSpacing={2}>SAME STOP / SAME BUS</text>
      </g>
      {/* 两个人 + 伞 */}
      <g transform="translate(560 1000)">
        <path d="M -120 -210 C -120 -300 120 -300 120 -210 Z" fill="rgba(10,14,20,0.9)" stroke="rgba(226,163,94,0.7)" strokeWidth={3} />
        <path d="M -20 -128 L 0 -210" stroke="rgba(226,163,94,0.7)" strokeWidth={3} strokeLinecap="round" />
        <path d="M -54 -66 C -44 -88 -32 -110 -20 -128" fill="none" stroke="rgba(10,12,16,1)" strokeWidth={9} strokeLinecap="round" />
        <path d="M -54 -66 C -44 -88 -32 -110 -20 -128" fill="none" stroke="rgba(168,214,230,0.65)" strokeWidth={1.4} strokeLinecap="round" />
        <circle cx={-20} cy={-128} r={6} fill="rgba(10,12,16,1)" stroke="rgba(226,163,94,0.75)" strokeWidth={1.6} />
        <path d="M -20 -128 C -20 -112 -6 -110 0 -118" fill="none" stroke="rgba(226,163,94,0.6)" strokeWidth={2.5} />
        <ellipse cx={-54} cy={-106} rx={23} ry={28} fill="rgba(10,12,16,1)" stroke="rgba(168,214,230,0.7)" strokeWidth={2} />
        <path d="M -88 -16 C -88 -72 -72 -86 -54 -86 C -36 -86 -20 -72 -20 -16 Z" fill="rgba(10,12,16,1)" stroke="rgba(168,214,230,0.7)" strokeWidth={2} />
        <ellipse cx={58} cy={-96} rx={21} ry={26} fill="rgba(10,12,16,1)" stroke="rgba(226,163,94,0.7)" strokeWidth={2} />
        <path d="M 26 -12 C 26 -64 42 -78 58 -78 C 74 -78 90 -64 90 -12 Z" fill="rgba(10,12,16,1)" stroke="rgba(226,163,94,0.7)" strokeWidth={2} />
      </g>
      {/* 远处车灯 */}
      <circle cx={940} cy={890} r={54} fill="rgba(255,210,150,0.14)" />
      <circle cx={940} cy={890} r={16} fill="rgba(255,230,190,0.85)" />
    </svg>

    {/* 三个数字 */}
    <div style={{ position: "absolute", left: 72, top: 1062, width: 936, display: "flex", justifyContent: "space-between" }}>
      {[
        ["15", "次", "出现，评分最高"],
        ["41", "%", "隔壁，成为朋友"],
        ["50", "%", "吊桥组，回电率"],
      ].map(([n, u, s], i) => (
        <div key={n} style={{ width: 300 }}>
          <div style={{ fontFamily: MONO, fontSize: 72, fontWeight: 700, lineHeight: 1, color: i === 1 ? N.blueL : N.amber }}>{n}<span style={{ fontSize: 30, marginLeft: 5 }}>{u}</span></div>
          <div style={{ marginTop: 10, fontFamily: FONT, fontSize: 24, letterSpacing: 1.5, color: N.cream }}>{s}</div>
        </div>
      ))}
    </div>

    {/* 底部 */}
    <div style={{ position: "absolute", left: 72, bottom: 96, width: 936, height: 1, background: N.line }} />
    <div style={{ position: "absolute", left: 72, bottom: 48, fontFamily: FONT, fontSize: 30, letterSpacing: 3, color: N.dim }}>一份关于心动的可测量清单</div>
    <div style={{ position: "absolute", right: 72, bottom: 54, fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: "rgba(168,214,230,0.55)" }}>VIBE 知识大赏</div>
  </AbsoluteFill>
);