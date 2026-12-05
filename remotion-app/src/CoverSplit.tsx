import React from "react";
import { AbsoluteFill } from "remotion";

/* 本期封面：双时区分手（抖音竖屏 3:4，1080×1440） */

const FONT = 'SimSun, "宋体", serif';
const MONO = '"JetBrains Mono", Consolas, monospace';

const S = {
  bg: "#0A0806",
  warm: "#DFA55E",
  warmL: "#F2C58C",
  cool: "#8FA8C2",
  coolL: "#B9CCE0",
  cream: "#F5EEE2",
  dim: "#9C8F7E",
};

export const CoverSplitPortrait: React.FC = () => (
  <AbsoluteFill style={{ background: S.bg }}>
    <div
      style={{
        position: "absolute",
        left: -420,
        top: 120,
        width: 1400,
        height: 1400,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(232,164,96,0.95) 0%, transparent 62%)",
        opacity: 0.26,
        filter: "blur(22px)",
        mixBlendMode: "screen",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 420,
        top: 700,
        width: 1200,
        height: 1200,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(130,160,200,0.95) 0%, transparent 64%)",
        opacity: 0.2,
        filter: "blur(24px)",
        mixBlendMode: "screen",
      }}
    />
    <AbsoluteFill
      style={{
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(255,236,208,0.055) 0px, rgba(255,236,208,0.055) 1px, transparent 1px, transparent 10px)",
        maskImage: "linear-gradient(180deg, transparent 30%, rgba(0,0,0,0.85) 100%)",
        WebkitMaskImage: "linear-gradient(180deg, transparent 30%, rgba(0,0,0,0.85) 100%)",
      }}
    />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 44%, transparent 32%, rgba(0,0,0,0.7) 100%)" }} />

    {/* 顶部 */}
    <div style={{ position: "absolute", left: 72, top: 76, fontFamily: MONO, fontSize: 19, letterSpacing: 5, color: S.warm }}>SPLIT · 01</div>
    <div style={{ position: "absolute", left: 72, top: 112, width: 936, height: 1, background: "rgba(223,165,94,0.28)" }} />
    <div style={{ position: "absolute", right: 72, top: 78, fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: "rgba(143,168,194,0.75)" }}>11.03 / 11.17</div>

    {/* 标题 */}
    <div style={{ position: "absolute", left: 64, top: 168, fontFamily: FONT, fontSize: 150, lineHeight: 1.02, letterSpacing: 8, color: S.cream, fontWeight: 700 }}>
      谁更痛？
    </div>
    <div style={{ position: "absolute", left: 70, top: 340, fontFamily: FONT, fontSize: 50, letterSpacing: 4, color: S.warmL }}>提分开的人 · 被分开的人</div>

    {/* 天平：水平梁、左右盘等高，数字对齐 */}
    <svg width={1080} height={1440} viewBox="0 0 1080 1440" style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="cvGlow" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#DFA55E" stopOpacity={0.30} />
          <stop offset="100%" stopColor="#DFA55E" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={540} cy={700} rx={430} ry={300} fill="url(#cvGlow)" />
      {/* 底座 */}
      <path d="M 330 1000 L 750 1000 L 700 962 L 380 962 Z" fill="rgba(24,18,13,0.95)" stroke={S.warm} strokeWidth={2.4} />
      {/* 立柱 */}
      <rect x={528} y={560} width={24} height={410} fill="rgba(30,23,16,0.97)" stroke={S.warm} strokeWidth={2} />
      <circle cx={540} cy={552} r={20} fill="none" stroke={S.warm} strokeWidth={3} />
      {/* 横梁 */}
      <rect x={190} y={540} width={700} height={20} rx={10} fill="rgba(34,26,18,0.97)" stroke={S.warm} strokeWidth={2.4} />
      <circle cx={190} cy={550} r={9} fill={S.warm} />
      <circle cx={890} cy={550} r={9} fill={S.warm} />
      {/* 吊链与托盘 */}
      {[190, 890].map((hx) => (
        <g key={hx}>
          <path d={`M ${hx - 132} 560 L ${hx} 800 M ${hx + 132} 560 L ${hx} 800`} stroke={S.warm} strokeWidth={1.6} opacity={0.5} />
          <ellipse cx={hx} cy={806} rx={112} ry={19} fill="rgba(240,232,214,0.07)" stroke={S.warm} strokeWidth={2.4} />
        </g>
      ))}
      {/* 数字 */}
      <text x={190} y={712} textAnchor="middle" fontFamily={MONO} fontSize={96} fontWeight={700} fill={S.coolL}>
        2.88
      </text>
      <text x={890} y={712} textAnchor="middle" fontFamily={MONO} fontSize={96} fontWeight={700} fill={S.warmL}>
        2.36
      </text>
      <text x={190} y={890} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={S.coolL} letterSpacing={4}>
        被分开
      </text>
      <text x={890} y={890} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={S.warmL} letterSpacing={4}>
        提分开
      </text>
    </svg>

    {/* 底部金句 */}
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 1128,
        width: 952,
        fontFamily: FONT,
        fontSize: 46,
        lineHeight: 1.6,
        letterSpacing: 3,
        color: S.cream,
      }}
    >
      答案不在同一天：
      <br />
      <span style={{ color: S.warm }}>提分开的人，先熬过了夜。</span>
    </div>
    <div style={{ position: "absolute", left: 64, top: 1318, width: 952, height: 1, background: "rgba(223,165,94,0.22)" }} />
    <div style={{ position: "absolute", left: 64, top: 1340, fontFamily: MONO, fontSize: 16, letterSpacing: 4, color: S.dim }}>
      PSYCHOLOGY · PHILOSOPHY · EVERYDAY
    </div>
  </AbsoluteFill>
);