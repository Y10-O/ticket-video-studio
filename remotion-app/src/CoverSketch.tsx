import React from "react";
import { AbsoluteFill } from "remotion";

/* 本期封面：未完成图纸（抖音竖屏 3:4，1080×1440） */

const SK = {
  bg: "#05070A",
  line: "#8FA9B8",
  lineDim: "rgba(143,169,184,0.26)",
  gold: "#D8AE6E",
  goldL: "#F0D39C",
  red: "#D96B5A",
  cream: "#F2E9D8",
  dim: "#8C949B",
};
const FONT = 'SimSun, "宋体", serif';
const MONO = '"JetBrains Mono", Consolas, monospace';

const Bg: React.FC = () => (
  <AbsoluteFill style={{ background: SK.bg }}>
    <div style={{ position: "absolute", left: -380, top: -300, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, #6FB3A8 0%, transparent 64%)", opacity: 0.14, filter: "blur(8px)", mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: 420, top: 760, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, #D8AE6E 0%, transparent 64%)", opacity: 0.13, filter: "blur(8px)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(rgba(143,169,184,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(143,169,184,0.8) 1px, transparent 1px)`, backgroundSize: "90px 90px", opacity: 0.06, maskImage: "radial-gradient(ellipse at 50% 44%, #000 26%, transparent 82%)", WebkitMaskImage: "radial-gradient(ellipse at 50% 44%, #000 26%, transparent 82%)" }} />
    {/* 顶部刻度 */}
    <div style={{ position: "absolute", left: 72, top: 56, width: 936, height: 12 }}>
      <div style={{ position: "absolute", left: 0, top: 10, width: 936, height: 1, background: SK.lineDim }} />
      {Array.from({ length: 25 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: i * 39, top: i % 5 === 0 ? 2 : 6, width: 1, height: i % 5 === 0 ? 9 : 5, background: i % 5 === 0 ? "rgba(143,169,184,0.45)" : SK.lineDim }} />
      ))}
    </div>
    {/* 四角 */}
    {[[48, 96, 0, 0], [1032, 96, 1, 0], [48, 1392, 0, 1], [1032, 1392, 1, 1]].map(([x, y, sx, sy], i) => (
      <div key={i} style={{ position: "absolute", left: x, top: y, width: 28, height: 28, borderLeft: sx ? "none" : `1px solid ${SK.line}`, borderRight: sx ? `1px solid ${SK.line}` : "none", borderTop: sy ? "none" : `1px solid ${SK.line}`, borderBottom: sy ? `1px solid ${SK.line}` : "none", opacity: 0.7 }} />
    ))}
  </AbsoluteFill>
);

export const CoverSketchPortrait: React.FC = () => (
  <AbsoluteFill>
    <Bg />
    {/* 图号 */}
    <div style={{ position: "absolute", left: 72, top: 96, fontFamily: MONO, fontSize: 17, letterSpacing: 3, color: SK.gold }}>DWG NO. 001 / REV A</div>
    <div style={{ position: "absolute", left: 72, top: 128, fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: "rgba(143,169,184,0.55)" }}>PROJECT: WHAT-IF / STATUS: OPEN</div>

    {/* 标题 */}
    <div style={{ position: "absolute", left: 70, top: 250, fontFamily: FONT, fontSize: 88, lineHeight: 1.14, letterSpacing: 8, color: SK.cream }}>没在一起的人</div>
    <div style={{ position: "absolute", left: 66, top: 368, fontFamily: FONT, fontSize: 132, lineHeight: 1.05, letterSpacing: 10, color: SK.gold, textShadow: "0 0 50px rgba(216,174,110,0.24)" }}>为什么最难忘</div>

    {/* 未完成的圆环 */}
    <div style={{ position: "absolute", left: 640, top: 596, width: 340, height: 340 }}>
      <svg width={340} height={340} viewBox="0 0 340 340" style={{ overflow: "visible" }}>
        <circle cx={170} cy={170} r={132} fill="none" stroke="rgba(143,169,184,0.28)" strokeWidth={2} />
        <circle cx={170} cy={170} r={132} fill="none" stroke={SK.gold} strokeWidth={4} strokeDasharray={`${2 * Math.PI * 132 * 0.87} ${2 * Math.PI * 132}`} transform="rotate(-90 170 170)" />
        <circle cx={170} cy={170} r={104} fill="none" stroke="rgba(216,174,110,0.5)" strokeWidth={1} strokeDasharray="10 12" />
        <line x1={170} y1={286} x2={170} y2={318} stroke={SK.red} strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: 60, top: 120, width: 220, textAlign: "center", fontFamily: MONO, fontSize: 64, fontWeight: 700, color: SK.gold }}>87%</div>
      <div style={{ position: "absolute", left: 40, top: 200, width: 260, textAlign: "center", fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: SK.red }}>NEVER TESTED</div>
    </div>

    {/* 数据带 */}
    <div style={{ position: "absolute", left: 72, top: 630, width: 500 }}>
      <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: 2.4, color: SK.dim }}>RECALL RATIO / 1927</div>
      <div style={{ fontFamily: MONO, fontSize: 118, fontWeight: 700, color: SK.gold, lineHeight: 1.05, marginTop: 8 }}>1.9×</div>
      <div style={{ fontFamily: FONT, fontSize: 28, color: SK.dim, marginTop: 8, letterSpacing: 1 }}>没走完的关系，为什么更难忘？</div>
    </div>
    <div style={{ position: "absolute", left: 72, top: 920, width: 500 }}>
      <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: 2.4, color: SK.dim }}>PAIN OF MISSING OUT</div>
      <div style={{ fontFamily: MONO, fontSize: 118, fontWeight: 700, color: SK.red, lineHeight: 1.05, marginTop: 8 }}>2.25×</div>
      <div style={{ fontFamily: FONT, fontSize: 28, color: SK.dim, marginTop: 8, letterSpacing: 1 }}>错过 ta，比爱错更疼</div>
    </div>

    {/* 副标题 */}
    <div style={{ position: "absolute", left: 72, top: 1180, width: 940, height: 1, background: "linear-gradient(90deg, rgba(216,174,110,0.6), rgba(143,169,184,0.2), transparent)" }} />
    <div style={{ position: "absolute", left: 72, top: 1210, width: 900, fontFamily: FONT, fontSize: 46, lineHeight: 1.5, letterSpacing: 2, color: SK.cream }}>ta 停在「如果」里，<br />所以永远不用变旧。</div>

    {/* 未验收章 */}
    <div style={{ position: "absolute", left: 700, top: 1000, transform: "rotate(-9deg)" }}>
      <div style={{ border: `4px solid ${SK.red}`, padding: "10px 24px", color: SK.red, fontFamily: FONT, fontSize: 50, letterSpacing: 10, opacity: 0.85 }}>未验收</div>
    </div>

      </AbsoluteFill>
);