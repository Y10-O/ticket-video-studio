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

/** 抖音横版封面位：4:3（1440×1080）。 */
export const CoverDouyin: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#08090A" }}>
      <AbsoluteFill style={{ background: "radial-gradient(900px 700px at 68% 48%, rgba(22,52,46,0.5), rgba(8,9,10,0) 72%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 40%, rgba(0,0,0,0.72) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: "overlay" }}>
        <svg width="100%" height="100%">
          <filter id="coverGrain4x3">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#coverGrain4x3)" />
        </svg>
      </AbsoluteFill>

      <div style={{ position: "absolute", left: 60, top: 40, fontFamily: BMONO, fontSize: 16, letterSpacing: 3, color: "rgba(201,162,39,0.9)" }}>{kicker}</div>
      <div style={{ position: "absolute", left: 60, top: 70, width: 110, height: 1, background: "rgba(201,162,39,0.5)" }} />
      <div style={{ position: "absolute", right: 64, top: 38, fontFamily: BMONO, fontSize: 19, letterSpacing: 3, color: "rgba(201,162,39,0.9)" }}>2026</div>

      <div style={{ position: "absolute", left: 78, top: 164, width: 110, height: 1, background: "rgba(201,162,39,0.85)" }} />
      <div style={{ position: "absolute", left: 72, top: 190 }}>
        {lines.map(([txt, c], i) => (
          <div key={i} style={{ fontFamily: FONT, fontSize: 78, fontWeight: 600, lineHeight: 1.2, letterSpacing: 2, color: tone(c), textShadow: "0 8px 28px rgba(0,0,0,0.6)" }}>
            {txt}
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", left: 930, top: 180, bottom: 220, width: 1, background: "linear-gradient(180deg, transparent, rgba(201,162,39,0.4), transparent)" }} />
      <div style={{ position: "absolute", left: 966, top: 202, fontFamily: FONT, fontSize: 22, letterSpacing: 4, color: ART.amber }}>美国</div>
      <div style={{ position: "absolute", left: 960, top: 236, fontFamily: FONT, fontSize: 100, fontWeight: 600, lineHeight: 1, color: ART.amber }}>{us}</div>
      <div style={{ position: "absolute", left: 966, top: 438, fontFamily: FONT, fontSize: 22, letterSpacing: 4, color: ART.cyan }}>中国</div>
      <div style={{ position: "absolute", left: 960, top: 472, fontFamily: FONT, fontSize: 100, fontWeight: 600, lineHeight: 1, color: ART.cyan }}>{cn}</div>
      <div style={{ position: "absolute", left: 968, top: 620, fontFamily: BMONO, fontSize: 13, letterSpacing: 2, color: "rgba(239,227,200,0.55)" }}>AI MODELS · 2025→2026</div>

      <div style={{ position: "absolute", left: 72, top: 900, width: 1296, height: 1, background: "linear-gradient(90deg, rgba(201,162,39,0.6), rgba(201,162,39,0.1))" }} />
      <div style={{ position: "absolute", left: 72, top: 928, fontFamily: FONT, fontSize: 24, color: "rgba(239,227,200,0.8)" }}>{note}</div>
      <div style={{ position: "absolute", right: 64, top: 932, fontFamily: BMONO, fontSize: 13, letterSpacing: 2, color: "rgba(239,227,200,0.45)" }}>2017 — 2026</div>
    </AbsoluteFill>
  );
};