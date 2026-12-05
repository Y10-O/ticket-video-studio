import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "./theme";
import content from "./data/current.json";
import world from "./data/world-110m.json";
import { feature } from "topojson-client";
import { geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";

const BMONO = 'Consolas,"JetBrains Mono",monospace';
const GOLD = "#C9A227";
const IVORY = "#EFE3C8";
const AMBER = "#E0A84E";
const CYAN = "#6FE3FF";

const data = content as any;
const s1 = data.scenes?.[0] ?? {};
const lines: [string, string][] = s1.lines ?? [
  ["AI 的牌桌", "amber"],
  ["为什么只剩两个玩家？", "white"],
];
const note: string = data.coverNote ?? "2025 年以来，84% 的 AI 模型来自中美";
const tone = (name: string) =>
  name === "amber" ? AMBER : name === "cyan" ? CYAN : name === "gold" ? GOLD : IVORY;

const topo = world as any;
const fc = feature(topo, topo.objects.countries) as any;
const feats = (fc.features as any[]).filter((f) => String(f.id) !== "010");
const proj = geoNaturalEarth1().fitExtent(
  [
    [70, 70],
    [1850, 880],
  ],
  { type: "FeatureCollection", features: feats } as any
);
const path = geoPath(proj);
const GRAT = path(geoGraticule10()) ?? "";
const MAP = feats.map((f) => ({ id: String(f.id), d: path(f as any) ?? "" }));
const at = (lon: number, lat: number) => (proj([lon, lat]) as [number, number]) ?? [0, 0];

export const CoverMap: React.FC = () => {
  const [usX, usY] = at(-100, 44);
  const [cnX, cnY] = at(106, 40);

  return (
    <AbsoluteFill style={{ background: "#08090A" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(1200px 760px at 62% 40%, rgba(30,52,42,0.42), rgba(8,9,10,0) 72%)",
        }}
      />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <path d={GRAT} fill="none" stroke="rgba(201,162,39,0.055)" strokeWidth={0.7} />
        {MAP.map((c) => {
          const isUS = c.id === "840";
          const isCN = c.id === "156";
          return (
            <path
              key={c.id}
              d={c.d}
              fill={isUS ? "rgba(224,168,78,0.30)" : isCN ? "rgba(111,227,255,0.24)" : "rgba(30,26,18,0.82)"}
              stroke={isUS ? AMBER : isCN ? CYAN : "rgba(201,162,39,0.28)"}
              strokeWidth={isUS || isCN ? 1.4 : 0.6}
            />
          );
        })}
      </svg>

      <div style={{ position: "absolute", left: usX - 36, top: usY - 46, fontFamily: FONT, fontSize: 20, color: AMBER }}>美国</div>
      <div style={{ position: "absolute", left: usX + 6, top: usY - 34, fontFamily: BMONO, fontSize: 66, fontWeight: 700, color: AMBER, textShadow: "0 6px 24px rgba(0,0,0,0.8)" }}>365</div>

      <div style={{ position: "absolute", left: cnX - 26, top: cnY - 60, fontFamily: FONT, fontSize: 20, color: CYAN }}>中国</div>
      <div style={{ position: "absolute", left: cnX + 8, top: cnY - 42, fontFamily: BMONO, fontSize: 66, fontWeight: 700, color: CYAN, textShadow: "0 6px 24px rgba(0,0,0,0.8)" }}>248</div>

      <AbsoluteFill
        style={{
          background: "linear-gradient(0deg, rgba(8,8,6,0.96) 0%, rgba(8,8,6,0.86) 20%, rgba(8,8,6,0) 46%)",
        }}
      />

      <div style={{ position: "absolute", left: 110, top: 770 }}>
        <div style={{ width: 140, height: 1, background: "rgba(201,162,39,0.85)", marginBottom: 18 }} />
        <div style={{ fontFamily: FONT, fontSize: 88, fontWeight: 600, lineHeight: 1.12, color: tone(lines[0][1]), textShadow: "0 8px 30px rgba(0,0,0,0.8)" }}>
          {lines[0][0]}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 74, fontWeight: 600, lineHeight: 1.12, color: tone(lines[1][1]), textShadow: "0 8px 30px rgba(0,0,0,0.8)" }}>
          {lines[1][0]}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 30, color: "rgba(239,227,200,0.86)", marginTop: 22 }}>{note}</div>
      </div>

      <div style={{ position: "absolute", left: 68, top: 42, fontFamily: BMONO, fontSize: 17, letterSpacing: 3, color: "rgba(201,162,39,0.9)" }}>THE AI TABLE / 2026</div>
      <div style={{ position: "absolute", left: 68, top: 73, width: 120, height: 1, background: "rgba(201,162,39,0.45)" }} />
      <div style={{ position: "absolute", right: 92, bottom: 24, fontFamily: BMONO, fontSize: 12, letterSpacing: 1, color: "rgba(239,227,200,0.45)" }}>Epoch AI · Village Atlas · 2026</div>

      <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <svg width="100%" height="100%">
          <filter id="coverMapGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#coverMapGrain)" />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 42%, rgba(0,0,0,0.72) 100%)" }} />
    </AbsoluteFill>
  );
};