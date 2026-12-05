import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EASE, FONT } from "./theme";
import world from "./data/world-110m.json";
import { feature } from "topojson-client";
import { geoNaturalEarth1, geoPath } from "d3-geo";

const BMONO = 'Consolas,"JetBrains Mono",monospace';
const GOLD = "#C9A227";
const IVORY = "#EFE3C8";
const AMBER = "#E0A84E";
const CYAN = "#6FE3FF";

const topo = world as any;
const fc = feature(topo, topo.objects.countries) as any;
const feats = (fc.features as any[]).filter((f) => String(f.id) !== "010");
const fc2 = { type: "FeatureCollection", features: feats } as any;
const proj = geoNaturalEarth1().fitExtent(
  [
    [50, 50],
    [1470, 790],
  ],
  fc2,
);
const path = geoPath(proj);
const paths = feats.map((f) => ({ id: String(f.id), d: path(f as any) ?? "" }));
const at = (lon: number, lat: number) => (proj([lon, lat]) as [number, number]) ?? [0, 0];

const ip = (f: number, input: number[], output: number[], easing = EASE.moveAndSettle) =>
  interpolate(f, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

const Cue: React.FC<{ f: number; src: string; v?: number }> = ({ f, src, v = 0.28 }) => (
  <Sequence from={f} durationInFrames={90} layout="none">
    <Audio src={staticFile(`audio/sfx/${src}.wav`)} volume={v} />
  </Sequence>
);

const LINES: { at: number; text: string }[] = [
  { at: 0.2, text: "全世界的 AI，只剩两个玩家。" },
  { at: 3.2, text: "美国 365，中国 248。" },
  { at: 6.0, text: "为什么？" },
];

export const VibeHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = ip(frame, [0, 17 * fps], [0, 1], (x) => x);
  const titleP = ip(frame, [8.4 * fps, 9.8 * fps], [0, 1], EASE.heavyOut);
  const captionP = t < 8.4 ? 1 : 0;
  const endP = ip(frame, [15.2 * fps, 16.8 * fps], [1, 0], (x) => x);

  const us = at(-98, 39);
  const cn = at(104, 35);
  const ux = 200 + us[0];
  const uy = 120 + us[1];
  const cx = 200 + cn[0];
  const cy = 120 + cn[1];

  return (
    <AbsoluteFill style={{ background: "#0B0A08" }}>
      <Audio src={staticFile("audio/bgm.m4a")} volume={0.9} />
      <Cue f={6} src="paper-feed" v={0.24} />
      <Cue f={96} src="tick-soft" v={0.2} />
      <Cue f={258} src="impact-soft" v={0.34} />
      <Cue f={360} src="pop-in" v={0.22} />

      <AbsoluteFill style={{ background: "radial-gradient(1100px 760px at 50% 44%, rgba(120,86,42,0.22), rgba(11,10,8,0) 70%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 38%, rgba(0,0,0,0.78) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.06, mixBlendMode: "overlay" }}>
        <svg width="100%" height="100%">
          <filter id="hookGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#hookGrain)" />
        </svg>
      </AbsoluteFill>

      <div style={{ position: "absolute", left: 68, top: 42, fontFamily: BMONO, fontSize: 17, letterSpacing: 3, color: "rgba(201,162,39,0.9)" }}>
        THE AI TABLE / 2026
      </div>
      <div style={{ position: "absolute", left: 68, top: 73, width: 120, height: 1, background: "rgba(201,162,39,0.45)" }} />
      <div style={{ position: "absolute", right: 92, top: 38, fontFamily: BMONO, fontSize: 22, letterSpacing: 3, color: "rgba(201,162,39,0.9)" }}>
        02 / 193
      </div>

      <div
        style={{
          position: "absolute",
          left: 200,
          top: 120,
          width: 1520,
          height: 840,
          transform: `scale(${1.02 + 0.06 * p})`,
          transformOrigin: "52% 46%",
          opacity: 0.95,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 18,
            background: "radial-gradient(ellipse at 50% 42%, #1C1810 0%, #12100C 62%, #0B0A08 100%)",
            border: "1px solid rgba(201,162,39,0.35)",
            boxShadow: "0 40px 100px rgba(0,0,0,0.7), inset 0 0 120px rgba(0,0,0,0.6)",
          }}
        />
        <svg width="1520" height="840" viewBox="0 0 1520 840" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="mapGlow">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          {paths.map((c) => {
            const isUS = c.id === "840";
            const isCN = c.id === "156";
            return (
              <path
                key={c.id}
                d={c.d}
                fill={isUS ? "rgba(224,168,78,0.30)" : isCN ? "rgba(111,227,255,0.24)" : "rgba(28,24,16,0.75)"}
                stroke={isUS ? AMBER : isCN ? CYAN : "rgba(201,162,39,0.22)"}
                strokeWidth={isUS || isCN ? 1.6 : 0.7}
              />
            );
          })}
          {paths.filter((c) => c.id === "840" || c.id === "156").map((c) => (
            <path key={`g${c.id}`} d={c.d} fill="none" stroke={c.id === "840" ? AMBER : CYAN} strokeWidth={3.2} filter="url(#mapGlow)" opacity={0.5} />
          ))}
        </svg>

        <div
          style={{
            position: "absolute",
            left: 640,
            top: 330,
            width: 240,
            height: 90,
            borderRadius: 6,
            background: "rgba(5,10,8,0.55)",
            border: "1px solid rgba(201,162,39,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
          }}
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: i % 2 ? "rgba(111,227,255,0.7)" : "rgba(201,162,39,0.8)",
                border: "1px solid rgba(239,227,200,0.35)",
              }}
            />
          ))}
        </div>

        <div style={{ position: "absolute", left: ux - 80, top: uy - 96, width: 220, padding: "10px 14px", background: "rgba(5,12,9,0.62)", border: "1px solid rgba(224,168,78,0.45)", borderLeft: `2px solid ${AMBER}` }}>
          <div style={{ fontFamily: FONT, fontSize: 24, color: AMBER }}>美国</div>
          <div style={{ fontFamily: BMONO, fontSize: 11, color: "rgba(239,227,200,0.55)", marginTop: 6 }}>365 MODELS</div>
        </div>
        <div style={{ position: "absolute", left: cx + 30, top: cy + 36, width: 220, padding: "10px 14px", background: "rgba(5,12,9,0.62)", border: "1px solid rgba(111,227,255,0.45)", borderLeft: `2px solid ${CYAN}` }}>
          <div style={{ fontFamily: FONT, fontSize: 24, color: CYAN }}>中国</div>
          <div style={{ fontFamily: BMONO, fontSize: 11, color: "rgba(239,227,200,0.55)", marginTop: 6 }}>248 MODELS</div>
        </div>
      </div>

      {t < 8.4 ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 74, textAlign: "center", opacity: captionP }}>
          <div
            style={{
              display: "inline-block",
              padding: "10px 28px",
              background: "rgba(8,7,5,0.55)",
              fontFamily: FONT,
              fontSize: 52,
              letterSpacing: 2,
              color: IVORY,
              textShadow: "0 4px 16px rgba(0,0,0,0.8)",
            }}
          >
            {LINES.reduce((cur, l) => (t >= l.at ? l.text : cur), LINES[0].text)}
          </div>
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          left: 110,
          top: 590,
          opacity: titleP * endP,
          transform: `translateY(${(1 - titleP) * 20}px)`,
        }}
      >
        <div style={{ width: 140, height: 1, background: "rgba(201,162,39,0.8)", marginBottom: 18 }} />
        <div style={{ fontFamily: FONT, fontSize: 98, fontWeight: 600, lineHeight: 1.16, color: GOLD, textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>
          AI 的牌桌
        </div>
        <div style={{ fontFamily: FONT, fontSize: 86, fontWeight: 600, lineHeight: 1.16, color: IVORY, textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>
          为什么只剩两个玩家？
        </div>
      </div>

      {t >= 12 ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, textAlign: "center", opacity: endP }}>
          <div style={{ display: "inline-block", padding: "8px 24px", background: "rgba(8,7,5,0.55)", fontFamily: FONT, fontSize: 40, color: "rgba(239,227,200,0.85)" }}>
            六张门票，一张牌桌。
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};