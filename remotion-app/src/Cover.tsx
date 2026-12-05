import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "./theme";
import content from "./data/current.json";

const BMONO = 'Consolas,"JetBrains Mono",monospace';
const ART = {
  gold: "#C9A227",
  ivory: "#EFE3C8",
  amber: "#E0A84E",
  cyan: "#6FE3FF",
};

const data = content as any;
const s1 = data.scenes?.[0] ?? {};
const lines: [string, string][] = s1.lines ?? [
  ["AI 的牌桌", "amber"],
  ["为什么只剩两个玩家？", "white"],
];
const cards: [string, string, string][] = s1.cards ?? [];
const us = cards[0]?.[1] ?? "365";
const cn = cards[0]?.[2] ?? "248";
const kicker = s1.tl ?? "THE AI TABLE / 2026";
const note = data.coverNote ?? "";

const tone = (name: string) =>
  name === "amber" ? ART.amber : name === "cyan" ? ART.cyan : name === "gold" ? ART.gold : ART.ivory;

export const Cover: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#08090A" }}>
      <AbsoluteFill style={{ background: "radial-gradient(1100px 760px at 70% 48%, rgba(22,52,46,0.5), rgba(8,9,10,0) 70%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 42%, rgba(0,0,0,0.7) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: "overlay" }}>
        <svg width="100%" height="100%">
          <filter id="coverGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#coverGrain)" />
        </svg>
      </AbsoluteFill>

      <div style={{ position: "absolute", left: 80, top: 44, fontFamily: BMONO, fontSize: 18, letterSpacing: 4, color: "rgba(201,162,39,0.9)" }}>{kicker}</div>
      <div style={{ position: "absolute", left: 80, top: 78, width: 130, height: 1, background: "rgba(201,162,39,0.5)" }} />
      <div style={{ position: "absolute", right: 100, top: 42, fontFamily: BMONO, fontSize: 22, letterSpacing: 4, color: "rgba(201,162,39,0.9)" }}>2026</div>

      <div style={{ position: "absolute", left: 118, top: 190, width: 130, height: 1, background: "rgba(201,162,39,0.85)" }} />
      <div style={{ position: "absolute", left: 112, top: 220 }}>
        {lines.map(([txt, c], i) => (
          <div key={i} style={{ fontFamily: FONT, fontSize: 96, fontWeight: 600, lineHeight: 1.18, letterSpacing: 3, color: tone(c), textShadow: "0 8px 28px rgba(0,0,0,0.6)" }}>
            {txt}
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", left: 1210, top: 210, bottom: 240, width: 1, background: "linear-gradient(180deg, transparent, rgba(201,162,39,0.4), transparent)" }} />
      <div style={{ position: "absolute", left: 1260, top: 236, fontFamily: FONT, fontSize: 26, letterSpacing: 5, color: ART.amber }}>美国</div>
      <div style={{ position: "absolute", left: 1252, top: 276, fontFamily: FONT, fontSize: 132, fontWeight: 600, lineHeight: 1, color: ART.amber }}>{us}</div>
      <div style={{ position: "absolute", left: 1260, top: 486, fontFamily: FONT, fontSize: 26, letterSpacing: 5, color: ART.cyan }}>中国</div>
      <div style={{ position: "absolute", left: 1252, top: 526, fontFamily: FONT, fontSize: 132, fontWeight: 600, lineHeight: 1, color: ART.cyan }}>{cn}</div>
      <div style={{ position: "absolute", left: 1264, top: 690, fontFamily: BMONO, fontSize: 15, letterSpacing: 2, color: "rgba(239,227,200,0.55)" }}>AI MODELS · 2025→2026</div>

      <div style={{ position: "absolute", left: 120, top: 900, width: 1680, height: 1, background: "linear-gradient(90deg, rgba(201,162,39,0.6), rgba(201,162,39,0.1))" }} />
      <div style={{ position: "absolute", left: 120, top: 930, fontFamily: FONT, fontSize: 28, color: "rgba(239,227,200,0.8)" }}>{note}</div>
      <div style={{ position: "absolute", right: 100, top: 934, fontFamily: BMONO, fontSize: 15, letterSpacing: 2, color: "rgba(239,227,200,0.45)" }}>2017 — 2026 · 全球前沿模型</div>
    </AbsoluteFill>
  );
};