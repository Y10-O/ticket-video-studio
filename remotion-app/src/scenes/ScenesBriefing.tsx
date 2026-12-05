import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BurstFX } from "../lib/ParticlesFX";
import { EASE } from "../theme";
import world from "../data/world-110m.json";
import { geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";

/* ============================================================
   战略简报风格 · ScenesBriefing
   深蓝网格 / 雷达扫描 / 无衬线标题 / 不再使用星空与金色中轴
   ============================================================ */

const SANS = '"Microsoft YaHei","微软雅黑","PingFang SC","Noto Sans CJK SC",sans-serif';
const BMONO = 'Consolas,"JetBrains Mono",monospace';

const B = {
  bg: "#05070e",
  panel: "#0a1220",
  cyan: "#6fe3ff",
  cyanDim: "#2c6e86",
  amber: "#f2b45c",
  amberDim: "#8a6432",
  red: "#ff5a4e",
  white: "#eef2f7",
  dim: "#7e8aa2",
};
const col = (name: string) => (B as any)[name] ?? name;


const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const ip = (
  f: number,
  input: number[],
  output: number[],
  easing: (t: number) => number = EASE.moveAndSettle,
) => interpolate(f, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/* Natural Earth world map (world-atlas + topojson-client + d3-geo) */
const WORLD_TOPOLOGY = world as any;
const WORLD_FC = feature(WORLD_TOPOLOGY, WORLD_TOPOLOGY.objects.countries) as any;
const MAP_FEATURES: any[] = (WORLD_FC.features as any[]).filter((f) => String(f.id) !== "010");
const MAP_FC = { type: "FeatureCollection", features: MAP_FEATURES };
const MAP_PROJ = geoNaturalEarth1().fitExtent(
  [
    [70, 100],
    [1850, 900],
  ],
  MAP_FC as any,
);
const MAP_PATH = geoPath(MAP_PROJ);
const MAP_GRAT = MAP_PATH(geoGraticule10()) ?? "";
const MAP_AT = (lon: number, lat: number) => (MAP_PROJ([lon, lat]) as [number, number]) ?? [0, 0];
const MAP_PATHS = MAP_FEATURES.map((f) => ({
  id: String(f.id),
  d: MAP_PATH(f as any) ?? "",
}));

/* ---------------- 背景 ---------------- */
export const BriefBackdrop: React.FC<{ tone?: "normal" | "alert" }> = ({ tone = "normal" }) => {
  const frame = useCurrentFrame();
  const alert = tone === "alert";
  const words = ["10²⁵ FLOP", "H100", "TOKEN", "GPU", "SCALING", "LATENCY", "4.8e24", "MoE", "RLHF", "B200", "CLUSTER", "SLICON"];
  return (
    <AbsoluteFill style={{ background: B.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1300px 860px at 50% 42%, ${alert ? "#1c0c0e" : "#081426"} 0%, #05070e 64%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.55,
          backgroundImage:
            "linear-gradient(rgba(111,227,255,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(111,227,255,0.055) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse at 50% 50%, #000 26%, transparent 84%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, #000 26%, transparent 84%)",
        }}
      />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {[220, 420, 620, 820].map((r) => (
          <circle
            key={r}
            cx={960}
            cy={540}
            r={r}
            fill="none"
            stroke={alert ? "rgba(255,90,78,0.10)" : "rgba(111,227,255,0.10)"}
            strokeDasharray={r % 400 === 0 ? "2 10" : "1 18"}
          />
        ))}
        <line x1={960} y1={0} x2={960} y2={1080} stroke="rgba(111,227,255,0.07)" />
        <line x1={0} y1={540} x2={1920} y2={540} stroke="rgba(111,227,255,0.07)" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 1500,
          height: 1500,
          transform: `translate(-50%,-50%) rotate(${frame * 0.85}deg)`,
          borderRadius: "50%",
          background: alert
            ? "conic-gradient(from 0deg, transparent 0deg, rgba(255,90,78,0.10) 32deg, transparent 72deg)"
            : "conic-gradient(from 0deg, transparent 0deg, rgba(111,227,255,0.09) 32deg, transparent 72deg)",
        }}
      />
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 36 + i * 160, top: 0, width: 120, height: 1080, overflow: "hidden", opacity: 0.22 }}>
          {Array.from({ length: 12 }).map((__, j) => {
            const y = ((j * 96 + frame * 0.55 + i * 47) % 1120) - 40;
            return (
              <div
                key={j}
                style={{
                  position: "absolute",
                  left: 0,
                  top: y,
                  fontFamily: BMONO,
                  fontSize: 12,
                  letterSpacing: 1,
                  color: alert ? "rgba(255,140,130,0.28)" : "rgba(126,180,205,0.26)",
                  whiteSpace: "nowrap",
                }}
              >
                {words[(i * 5 + j) % words.length]}
              </div>
            );
          })}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: (frame * 1.6) % 1080,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${alert ? "rgba(255,90,78,0.30)" : "rgba(111,227,255,0.28)"}, transparent)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 46%, rgba(0,0,0,0.62) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <svg width="100%" height="100%">
          <filter id="bgrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#bgrain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- 通用 HUD ---------------- */
const Hud: React.FC<{ tl?: string; tr?: string; accent?: string; alert?: boolean }> = ({
  tl,
  tr,
  accent = B.cyan,
  alert = false,
}) => (
  <>
    <div style={{ position: "absolute", left: 150, top: 90, fontFamily: BMONO, fontSize: 18, letterSpacing: 2.2, color: "rgba(160,176,200,0.9)" }}>
      {tl}
    </div>
    <div style={{ position: "absolute", left: 150, top: 122, width: 110, height: 2, background: accent, opacity: 0.8 }} />
    <div style={{ position: "absolute", right: 150, top: 88, fontFamily: BMONO, fontSize: 24, letterSpacing: 2, color: alert ? B.red : B.amber }}>
      {tr}
    </div>
    {[
      [72, 72, 1, 1],
      [1848, 72, -1, 1],
      [72, 1008, 1, -1],
      [1848, 1008, -1, -1],
    ].map(([x, y, sx, sy], i) => (
      <React.Fragment key={i}>
        <div style={{ position: "absolute", left: x, top: y, width: 26, height: 1, background: "rgba(111,227,255,0.28)", transform: `translateX(${sx === 1 ? 0 : -26}px)` }} />
        <div style={{ position: "absolute", left: x, top: y, width: 1, height: 26, background: "rgba(111,227,255,0.28)", transform: `translateY(${sy === 1 ? 0 : -26}px)` }} />
      </React.Fragment>
    ))}
  </>
);

/* ---------------- 字幕（左下角简报式） ---------------- */
export const BriefSub: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const has2 = Boolean(scene.sub2);
  const midF = Math.floor(durationInFrames * 0.5);
  const a1 = has2
    ? Math.min(Math.max(0, (frame - 10) / 12), Math.max(0, 1 - (frame - (midF - 8)) / 9))
    : Math.min(Math.max(0, (frame - 10) / 12), Math.max(0, (durationInFrames - frame) / 10));
  const a2 = has2 ? Math.min(Math.max(0, (frame - midF) / 12), Math.max(0, (durationInFrames - frame) / 10)) : 0;
  if (!scene.sub && !scene.sub2) return null;
  const style: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    fontFamily: SANS,
    fontSize: 56,
    fontWeight: 500,
    whiteSpace: "nowrap",
    letterSpacing: 1,
    color: B.white,
    textShadow: "0 2px 14px rgba(0,0,0,0.95)",
  };
  return (
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 64, display: "flex", alignItems: "center", gap: 22 }}>
      <div style={{ width: 4, height: 64, background: B.cyan, boxShadow: "0 0 18px rgba(111,227,255,0.7)", opacity: Math.max(a1, a2) }} />
      <div style={{ position: "relative", height: 66, flex: 1 }}>
        {scene.sub ? <div style={{ ...style, opacity: a1 }}>{scene.sub}</div> : null}
        {has2 && scene.sub2 ? <div style={{ ...style, opacity: a2 }}>{scene.sub2}</div> : null}
      </div>
    </div>
  );
};

/* ---------------- 2 计分板 ---------------- */
export const BriefScoreboardScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const items: [string, number, string][] = scene.items ?? [];
  const max = Math.max(...items.map((x) => x[1]), 1);
  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 300, top: 238, display: "flex", gap: 30 }}>
        {items.map(([label, value, c], i) => {
          const d = 6 + i * 7;
          const p = ip(frame, [d, d + 30], [0, 1], EASE.moveAndSettle);
          const n = Math.round(value * ip(frame, [d, d + 26], [0, 1], (t) => t));
          return (
            <div
              key={label}
              style={{
                position: "relative",
                width: 420,
                height: 490,
                background: "rgba(8,16,30,0.78)",
                border: `1px solid ${col(c)}55`,
                boxShadow: `0 0 40px ${col(c)}12, inset 0 1px 0 rgba(255,255,255,0.05)`,
                opacity: p,
                transform: `translateY(${(1 - p) * 24}px)`,
              }}
            >
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 4, background: col(c), opacity: 0.8 }} />
              {Array.from({ length: 12 }).map((_, k) => (
                <div key={k} style={{ position: "absolute", left: k * 36, top: 20, width: 1, height: 8, background: "rgba(160,176,200,0.3)" }} />
              ))}
              <div style={{ position: "absolute", left: 38, top: 48, fontFamily: SANS, fontSize: 30, fontWeight: 600, color: B.white }}>
                {label}
              </div>
              <div style={{ position: "absolute", left: 30, top: 130, fontFamily: BMONO, fontSize: 148, fontWeight: 700, color: col(c), letterSpacing: -4, lineHeight: 1 }}>
                {n}
              </div>
              <div style={{ position: "absolute", left: 40, right: 40, bottom: 86, height: 2, background: "rgba(126,138,162,0.22)" }} />
              <div
                style={{
                  position: "absolute",
                  left: 40,
                  bottom: 86,
                  height: 2,
                  width: (value / max) * 340 * p,
                  background: col(c),
                  boxShadow: `0 0 12px ${col(c)}`,
                }}
              />
              <div style={{ position: "absolute", left: 40, bottom: 38, fontFamily: BMONO, fontSize: 15, letterSpacing: 2, color: "rgba(140,156,182,0.8)" }}>
                MODELS BUILT
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 300, top: 780, width: 1350, height: 1, background: "linear-gradient(90deg, rgba(111,227,255,0.5), transparent)" }} />
      {/* 测量刻度：三张卡落定后逐格出现 */}
      {[510, 960, 1410].map((x, i) => (
        <div
          key={x}
          style={{
            position: "absolute",
            left: x - 1,
            top: 772,
            width: 2,
            height: 16,
            background: "rgba(111,227,255,0.5)",
            opacity: ip(frame, [26 + i * 4, 34 + i * 4], [0, 1]),
          }}
        />
      ))}
      {/* 判定：84% = 613 / 727，数字落定后从测量线折出 */}
      {(() => {
        const jp = ip(frame, [36, 50], [0, 1], EASE.moveAndSettle);
        return (
          <>
            <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: jp, pointerEvents: "none" }}>
              <path d="M1560,781 L1640,781 L1640,790" fill="none" stroke="rgba(111,227,255,0.55)" strokeWidth="1.5" />
              <circle cx="1640" cy="790" r="3" fill={B.cyan} />
            </svg>
            <div style={{ position: "absolute", left: 1480, top: 800, opacity: jp, transform: `translateY(${(1 - jp) * 10}px)` }}>
              <div style={{ fontFamily: BMONO, fontSize: 72, fontWeight: 700, lineHeight: 1, color: B.white }}>
                84<span style={{ fontSize: 34, color: "rgba(226,234,248,0.7)" }}>%</span>
              </div>
              <div style={{ fontFamily: BMONO, fontSize: 15, letterSpacing: 1.5, color: "rgba(140,156,182,0.85)", marginTop: 8 }}>
                613 / 727 MODELS
              </div>
            </div>
          </>
        );
      })()}
      <div style={{ position: "absolute", right: 150, bottom: 64, fontFamily: BMONO, fontSize: 13, color: "rgba(140,156,182,0.75)" }}>
        {scene.note}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 3 论文档案 ---------------- */
export const BriefFileScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = ip(frame, [6, durationInFrames * 0.72], [0, 1], EASE.moveAndSettle);
  const meta: [string, string][] = scene.meta ?? [];
  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div
        style={{
          position: "absolute",
          left: 230,
          top: 140,
          width: 630,
          height: 800,
          background: "linear-gradient(180deg,#e9e5d8,#ddd7c4)",
          boxShadow: "0 30px 70px rgba(0,0,0,0.55)",
          transform: "rotate(-1.4deg)",
          padding: "56px 54px",
          boxSizing: "border-box",
          color: "#2a2a26",
        }}
      >
        <div style={{ fontFamily: SANS, fontSize: 42, fontWeight: 700, lineHeight: 1.25 }}>{scene.title}</div>
        <div style={{ marginTop: 20, fontFamily: SANS, fontSize: 18, color: "rgba(42,42,38,0.62)" }}>
          Vaswani · Shazeer · Parmar · Uszkoreit · Jones · Gomez · Kaiser · Polosukhin
        </div>
        <div style={{ marginTop: 14, height: 1, background: "rgba(42,42,38,0.28)" }} />
        <div style={{ marginTop: 26, fontFamily: SANS, fontSize: 15, lineHeight: 2.1, color: "rgba(42,42,38,0.72)" }}>
          The dominant sequence transduction models are based on complex recurrent or convolutional neural networks. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms.
        </div>
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} style={{ marginTop: 13, height: 1, width: `${96 - (i % 6) * 5}%`, background: "rgba(42,42,38,0.22)" }} />
        ))}
        <div
          style={{
            position: "absolute",
            left: -18,
            right: -18,
            top: 140 + p * 620,
            height: 64,
            background: "linear-gradient(180deg, rgba(111,227,255,0), rgba(111,227,255,0.24), rgba(111,227,255,0))",
            mixBlendMode: "multiply",
          }}
        />
        <div style={{ position: "absolute", left: -18, right: -18, top: 170 + p * 620, height: 2, background: B.cyan, boxShadow: `0 0 18px ${B.cyan}` }} />
      </div>
      <div style={{ position: "absolute", left: 1000, top: 220, width: 700 }}>
        {meta.map(([k, v], i) => {
          const a = ip(frame, [10 + i * 6, 24 + i * 6], [0, 1]);
          return (
            <div key={k} style={{ marginBottom: 44, opacity: a, transform: `translateX(${(1 - a) * 20}px)` }}>
              <div style={{ fontFamily: BMONO, fontSize: 15, letterSpacing: 3, color: "rgba(126,138,162,0.9)" }}>{k}</div>
              <div style={{ fontFamily: BMONO, fontSize: 36, color: B.white, marginTop: 6 }}>{v}</div>
            </div>
          );
        })}
        <div style={{ marginTop: 20, fontFamily: SANS, fontSize: 22, lineHeight: 1.7, color: "rgba(160,176,200,0.9)" }}>
          方法公开。
          <br />
          权重、算力、数据，没有公开。
        </div>
      </div>
      <div style={{ position: "absolute", right: 60, bottom: 70, fontFamily: BMONO, fontSize: 170, fontWeight: 700, color: "rgba(111,227,255,0.05)", letterSpacing: -6 }}>
        2017
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 4 算力示波器 ---------------- */
export const BriefScopeScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = ip(frame, [6, durationInFrames * 0.78], [0, 1], EASE.moveAndSettle);
  const x0 = 120, x1 = 1460, y0 = 100, y1 = 590;
  const expMin = 17, expMax = 28;
  const Y = (e: number) => y1 - ((e - expMin) / (expMax - expMin)) * (y1 - y0);
  const X = (yr: number) => x0 + ((yr - 2012) / 14) * (x1 - x0);
  const E = (yr: number) => 17.6 + (yr - 2012) * 0.72;
  const pts: string[] = [];
  for (let yr = 2012; yr <= 2026.0001; yr += 0.25) {
    pts.push(`${pts.length ? "L" : "M"}${X(yr).toFixed(1)},${Y(E(yr)).toFixed(1)}`);
  }
  const path = pts.join(" ");
  const headX = X(2012 + p * 14);
  const headY = Y(E(2012 + p * 14));
  const sup = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
  const pow = (n: number) => String(n).split("").map((d) => sup[Number(d)]).join("");

  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 138,
          width: 1620,
          height: 770,
          borderRadius: 22,
          background: "#070d17",
          border: "2px solid rgba(111,227,255,0.28)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.6), inset 0 0 0 6px rgba(0,0,0,0.35)",
          transform: "rotate(-1deg)",
        }}
      >
        <div style={{ position: "absolute", left: 12, top: 12, right: 12, bottom: 12, borderRadius: 12, background: "#041018", overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "linear-gradient(rgba(111,227,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(111,227,255,0.07) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
          <svg width="100%" height="100%" viewBox="0 0 1500 720" style={{ position: "absolute", inset: 0 }}>
            <defs>
              <clipPath id="scopeRev">
                <rect x={0} y={0} width={x0 + (x1 - x0) * p + 20} height={720} />
              </clipPath>
              <linearGradient id="scopeStroke" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor={B.cyanDim} />
                <stop offset="60%" stopColor={B.cyan} />
                <stop offset="100%" stopColor="#d6f8ff" />
              </linearGradient>
              <filter id="scopeGlow">
                <feGaussianBlur stdDeviation="6" />
              </filter>
            </defs>
            {[18, 20, 22, 24, 26, 28].map((e) => (
              <g key={e}>
                <line x1={x0} y1={Y(e)} x2={x1} y2={Y(e)} stroke="rgba(111,227,255,0.13)" strokeDasharray="2 8" />
                <text x={x0 - 16} y={Y(e) + 6} textAnchor="end" fontFamily={BMONO} fontSize={17} fill="rgba(140,190,210,0.7)">
                  10{pow(e)}
                </text>
              </g>
            ))}
            {[2012, 2015, 2018, 2021, 2024, 2026].map((yr) => (
              <g key={yr}>
                <line x1={X(yr)} y1={y0} x2={X(yr)} y2={y1} stroke="rgba(111,227,255,0.08)" />
                <text x={X(yr)} y={y1 + 30} textAnchor="middle" fontFamily={BMONO} fontSize={16} fill="rgba(140,190,210,0.65)">
                  {yr}
                </text>
              </g>
            ))}
            <path d={path} fill="none" stroke="rgba(111,227,255,0.35)" strokeWidth={14} filter="url(#scopeGlow)" clipPath="url(#scopeRev)" />
            <path d={path} fill="none" stroke="url(#scopeStroke)" strokeWidth={3} clipPath="url(#scopeRev)" />
            {p > 0.02 && (
              <>
                <circle cx={headX} cy={headY} r={18} fill="rgba(111,227,255,0.16)" />
                <circle cx={headX} cy={headY} r={5} fill="#e9fbff" />
              </>
            )}
            <line x1={x0} y1={y1} x2={x1} y2={y1} stroke="rgba(111,227,255,0.25)" />
            <text x={x0} y={56} fontFamily={BMONO} fontSize={14} fill="rgba(140,190,210,0.6)" letterSpacing={2}>
              FLOP / RUN
            </text>
          </svg>
          <div style={{ position: "absolute", right: 44, top: 34, width: 250, border: "1px solid rgba(242,180,92,0.5)", background: "rgba(20,14,6,0.55)", padding: "14px 18px", boxSizing: "border-box" }}>
            <div style={{ fontFamily: BMONO, fontSize: 13, letterSpacing: 2, color: "rgba(242,180,92,0.75)" }}>GROWTH</div>
            <div style={{ fontFamily: BMONO, fontSize: 38, color: B.amber, marginTop: 4 }}>4–5× / 年</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: (frame * 4) % 720, height: 2, background: "rgba(111,227,255,0.10)" }} />
          <div style={{ position: "absolute", right: 18, top: 18, width: 8, height: 8, borderRadius: "50%", background: B.red, boxShadow: `0 0 10px ${B.red}` }} />
        </div>
      </div>
      <div style={{ position: "absolute", right: 150, bottom: 168, fontFamily: BMONO, fontSize: 14, color: "rgba(140,156,182,0.75)" }}>
        {scene.note}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 5 机柜蓝图 ---------------- */
export const BriefHallsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const left = scene.left ?? ["US", "美国", "5,427", "座数据中心"];
  const right = scene.right ?? ["CN", "中国", "85", "台公共 AI 超算"];
  const p = ip(frame, [4, 34], [0, 1], EASE.moveAndSettle);

  const Panel: React.FC<{ x: number; data: string[]; color: string; dense: boolean; delay: number }> = ({
    x,
    data,
    color,
    dense,
    delay,
  }) => {
    const cols = dense ? 28 : 12;
    const rows = dense ? 14 : 7;
    const cell = dense ? 18 : 44;
    const gap = dense ? 8 : 12;
    const scale = clamp01((frame - delay) / 26);
    const target = parseFloat(data[2].replace(/[^0-9.]/g, ""));
    const n = target * ip(frame, [delay + 4, delay + 30], [0, 1], (t) => t);
    const display = Number.isInteger(target) ? Math.round(n).toLocaleString("en-US") : n.toFixed(1);
    return (
      <div style={{ position: "absolute", left: x, top: 190, width: 800, height: 640, border: `1px solid ${color}44`, background: "rgba(6,14,26,0.62)" }}>
        <div style={{ position: "absolute", left: 26, top: 22, fontFamily: BMONO, fontSize: 15, letterSpacing: 3, color }}>
          {data[0]} / FACILITY
        </div>
        <div style={{ position: "absolute", right: 26, top: 22, fontFamily: BMONO, fontSize: 15, color: "rgba(140,156,182,0.7)" }}>
          {data[3]}
        </div>
        <div style={{ position: "absolute", left: 30, top: 66 }}>
          {Array.from({ length: rows }).map((_, r) => (
            <div key={r} style={{ display: "flex", gap }}>
              {Array.from({ length: cols }).map((__, c) => {
                const lit = (c + 1) / cols < scale * 1.15;
                return (
                  <div
                    key={c}
                    style={{
                      width: cell,
                      height: cell,
                      marginBottom: gap,
                      background: lit ? `${color}${dense ? "2e" : "3a"}` : "rgba(111,227,255,0.04)",
                      border: `1px solid ${lit ? color + "66" : "rgba(111,227,255,0.10)"}`,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 24, bottom: 22, right: 24, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: SANS, fontSize: 26, fontWeight: 600, color: B.white }}>{data[1]}</div>
            <div style={{ fontFamily: BMONO, fontSize: 92, fontWeight: 700, color, lineHeight: 1, marginTop: 6 }}>{display}</div>
            <div style={{ fontFamily: SANS, fontSize: 20, color: "rgba(160,176,200,0.9)", marginTop: 6 }}>{data[3]}</div>
          </div>
          <div style={{ fontFamily: BMONO, fontSize: 12, letterSpacing: 2, color: "rgba(140,156,182,0.6)", textAlign: "right", lineHeight: 1.8 }}>
            BLUEPRINT<br />2026
          </div>
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <Panel x={100} data={left} color={B.amber} dense delay={4} />
      <Panel x={1020} data={right} color={B.cyan} dense={false} delay={12} />
      <div style={{ position: "absolute", left: 960, top: 190, bottom: 170, width: 1, background: "linear-gradient(180deg, transparent, rgba(111,227,255,0.35), transparent)" }} />
      <div style={{ position: "absolute", left: 100, bottom: 176, fontFamily: BMONO, fontSize: 14, color: "rgba(140,156,182,0.75)" }}>
        {scene.note}
      </div>
      {scene.note2 ? (
        <div style={{ position: "absolute", left: 100, bottom: 202, fontFamily: BMONO, fontSize: 13, color: "rgba(140,156,182,0.7)" }}>
          {scene.note2}
        </div>
      ) : null}
      {scene.note3 ? (
        <div style={{ position: "absolute", left: 100, bottom: 228, fontFamily: BMONO, fontSize: 13, color: "rgba(140,156,182,0.7)" }}>
          {scene.note3}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------- 6 电力脉冲 ---------------- */
export const BriefPulseScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = ip(frame, [4, 30], [0, 1], EASE.moveAndSettle);
  const reveal = ip(frame, [8, durationInFrames * 0.8], [0, 1], EASE.moveAndSettle);
  const W = 1840, base = 610;
  const wave = (u: number) => {
    let y = Math.sin(u * 26 + 0.6) * 5 + Math.sin(u * 61) * 2;
    for (let k = 0; k < 7; k++) {
      const c = 0.08 + k * 0.14;
      y -= 74 * Math.exp(-Math.pow((u - c) / 0.0065, 2));
      y += 26 * Math.exp(-Math.pow((u - c - 0.018) / 0.008, 2));
    }
    return base + y;
  };
  const pts: string[] = [];
  for (let i = 0; i <= 460; i++) {
    const u = i / 460;
    pts.push(`${i ? "L" : "M"}${(u * W).toFixed(1)},${wave(u).toFixed(1)}`);
  }
  const path = pts.join(" ");

  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="pulseRev">
            <rect x={0} y={0} width={W * reveal + 20} height={1080} />
          </clipPath>
          <filter id="pulseGlow">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <path d={path} fill="none" stroke="rgba(111,227,255,0.35)" strokeWidth={12} filter="url(#pulseGlow)" clipPath="url(#pulseRev)" />
        <path d={path} fill="none" stroke={B.cyan} strokeWidth={2.6} clipPath="url(#pulseRev)" />
        <circle cx={W * reveal} cy={wave(reveal)} r={7} fill="#e9fbff" />
      </svg>
      <div style={{ position: "absolute", left: 120, top: 220, opacity: p }}>
        <div style={{ fontFamily: BMONO, fontSize: 20, letterSpacing: 4, color: "rgba(242,180,92,0.8)" }}>CHINA / US</div>
        <div style={{ fontFamily: BMONO, fontSize: 210, fontWeight: 700, color: B.amber, lineHeight: 1, textShadow: "0 0 70px rgba(242,180,92,0.28)" }}>
          {scene.big ?? "2.4×"}
        </div>
        <div style={{ fontFamily: SANS, fontSize: 30, color: B.white, marginTop: 12 }}>{scene.label}</div>
      </div>
      <div style={{ position: "absolute", right: 130, top: 300, width: 330, opacity: p }}>
        {[
          { x: 40, h: 180, label: "美国", v: "1.0×", c: "rgba(196,206,226,0.8)" },
          { x: 190, h: 432, label: "中国", v: "2.4×", c: B.cyan },
        ].map((b) => (
          <React.Fragment key={b.label}>
            <div style={{ position: "absolute", left: b.x, top: 390 - b.h, width: 96, height: b.h, background: `linear-gradient(180deg, ${b.c}, ${b.c}22)`, boxShadow: `0 0 24px ${b.c}33` }} />
            <div style={{ position: "absolute", left: b.x - 12, top: 402, width: 120, textAlign: "center", fontFamily: SANS, fontSize: 22, color: "rgba(200,210,230,0.9)" }}>{b.label}</div>
            <div style={{ position: "absolute", left: b.x - 12, top: 346 - b.h, width: 120, textAlign: "center", fontFamily: BMONO, fontSize: 22, color: b.c }}>{b.v}</div>
          </React.Fragment>
        ))}
        <div style={{ position: "absolute", left: 30, top: 390, width: 300, height: 1, background: "rgba(150,166,200,0.35)" }} />
      </div>
      <div style={{ position: "absolute", left: 130, top: 730, opacity: p }}>
        <div style={{ fontFamily: SANS, fontSize: 30, color: "rgba(212,222,238,0.95)" }}>{scene.side}</div>
        <div style={{ fontFamily: SANS, fontSize: 23, color: "rgba(140,156,182,0.9)", marginTop: 8 }}>{scene.sideNote}</div>
      </div>
      {scene.extra ? (
        <div style={{ position: "absolute", left: 130, top: 852, fontFamily: BMONO, fontSize: 14, letterSpacing: 1, color: "rgba(140,156,182,0.75)" }}>
          {scene.extra}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------- 7 资本筹码 ---------------- */
export const BriefChipsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const left = scene.left ?? ["美国", "$285.9B"];
  const right = scene.right ?? ["中国", "$12.4B"];
  const p = ip(frame, [4, 26], [0, 1], EASE.moveAndSettle);

  const Stack: React.FC<{ x: number; n: number; color: string; delay: number }> = ({ x, n, color, delay }) => (
    <div style={{ position: "absolute", left: x, top: 0 }}>
      {Array.from({ length: n }).map((_, i) => {
        const s = spring({ frame: frame - delay - i * 2.2, fps, config: { damping: 13, mass: 0.5 } });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              top: 700 - i * 16 - (1 - s) * 100,
              width: 230,
              height: 54,
              borderRadius: "50%",
              background: `linear-gradient(180deg, ${color}, ${color}88)`,
              border: "2px solid rgba(255,255,255,0.28)",
              boxShadow: `0 7px 0 rgba(0,0,0,0.4), 0 0 18px ${color}22`,
              opacity: s,
            }}
          />
        );
      })}
    </div>
  );

  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 540, height: 1, background: "rgba(111,227,255,0.10)" }} />
      <Stack x={360} n={14} color={B.amber} delay={6} />
      <Stack x={1330} n={1} color={B.cyan} delay={14} />
      <div style={{ position: "absolute", left: 360, top: 356, width: 230, textAlign: "center", fontFamily: SANS, fontSize: 26, color: B.white, opacity: p }}>{left[0]}</div>
      <div style={{ position: "absolute", left: 320, top: 396, width: 310, textAlign: "center", fontFamily: BMONO, fontSize: 46, fontWeight: 700, color: B.amber, opacity: p }}>{left[1]}</div>
      <div style={{ position: "absolute", left: 1330, top: 556, width: 230, textAlign: "center", fontFamily: SANS, fontSize: 26, color: B.white, opacity: p }}>{right[0]}</div>
      <div style={{ position: "absolute", left: 1290, top: 596, width: 310, textAlign: "center", fontFamily: BMONO, fontSize: 46, fontWeight: 700, color: B.cyan, opacity: p }}>{right[1]}</div>
      <div style={{ position: "absolute", left: 1306, top: 676, width: 278, height: 102, borderRadius: "50%", border: `2px solid ${B.cyan}`, opacity: 0.16 + 0.14 * Math.sin(frame / 5), filter: "blur(1px)" }} />
      <div style={{ position: "absolute", left: 860, top: 300, width: 200, textAlign: "center", fontFamily: BMONO, fontSize: 132, fontWeight: 700, color: B.amber, opacity: p, textShadow: "0 0 60px rgba(242,180,92,0.25)", transform: `scale(${1 + 0.015 * Math.sin(frame / 2.5)})` }}>
        ×{scene.tr?.replace("×", "") ?? "14"}
      </div>
      <div style={{ position: "absolute", left: 820, top: 452, width: 280, textAlign: "center", fontFamily: BMONO, fontSize: 14, letterSpacing: 3, color: "rgba(140,156,182,0.8)" }}>
        PRIVATE CAPITAL
      </div>
      <div style={{ position: "absolute", right: 150, bottom: 168, fontFamily: BMONO, fontSize: 14, color: "rgba(140,156,182,0.75)", textAlign: "right", maxWidth: 700 }}>
        {scene.note}
      </div>
      {scene.note2 ? (
        <div style={{ position: "absolute", right: 100, bottom: 196, fontFamily: BMONO, fontSize: 14, color: "rgba(140,156,182,0.7)", textAlign: "right", maxWidth: 700 }}>
          {scene.note2}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------- 8 人才瓦片图 ---------------- */
export const BriefTalentScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const items: [string, number, string][] = scene.items ?? [];
  const counts = items.map((x) => Math.round(x[1]));
  const total = counts.reduce((a, b) => a + b, 0);
  counts[counts.length - 1] += 100 - total;
  const cells: string[] = [];
  counts.forEach((n, i) => {
    for (let k = 0; k < n; k++) cells.push(items[i][2]);
  });

  const Person: React.FC<{ color: string; a: number }> = ({ color, a }) => (
    <div style={{ position: "relative", width: 44, height: 48, opacity: a, transform: `scale(${0.8 + 0.2 * a})` }}>
      <div style={{ position: "absolute", left: 13, top: 0, width: 18, height: 18, borderRadius: "50%", background: color }} />
      <div style={{ position: "absolute", left: 7, top: 20, width: 30, height: 24, borderRadius: "12px 12px 4px 4px", background: color }} />
    </div>
  );

  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 250, top: 240, width: 620 }}>
        {Array.from({ length: 10 }).map((_, r) => (
          <div key={r} style={{ display: "flex", gap: 12, marginBottom: 12 }}>
            {Array.from({ length: 10 }).map((__, c) => {
              const idx = r * 10 + c;
              const a = ip(frame, [4 + idx * 0.7, 18 + idx * 0.7], [0, 1]);
              return <Person key={c} color={col(cells[idx])} a={a} />;
            })}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 1010, top: 250 }}>
        <div style={{ fontFamily: BMONO, fontSize: 168, fontWeight: 700, color: B.white, lineHeight: 1 }}>74.8%</div>
        <div style={{ fontFamily: SANS, fontSize: 26, color: "rgba(170,184,206,0.95)", marginTop: 10 }}>顶级 AI 研究者 · 中美合计</div>
        <div style={{ marginTop: 54 }}>
          {items.map(([label, v, c]) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 22 }}>
              <div style={{ width: 22, height: 22, background: col(c) }} />
              <div style={{ fontFamily: SANS, fontSize: 26, color: B.white, width: 90 }}>{label}</div>
              <div style={{ fontFamily: BMONO, fontSize: 30, color: col(c) }}>{v.toFixed(1)}%</div>
            </div>
          ))}
        </div>
        <div style={{ fontFamily: BMONO, fontSize: 13, letterSpacing: 2, color: "rgba(140,156,182,0.75)", marginTop: 22 }}>{scene.note}</div>
      </div>
      <div style={{ position: "absolute", left: 250, top: 858, fontFamily: BMONO, fontSize: 14, letterSpacing: 2, color: "rgba(140,156,182,0.75)" }}>
        100 TOP-TIER RESEARCHERS / ONE DOT = ~1%
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 9 六边形雷达 ---------------- */
export const BriefGatesScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const axes: string[] = scene.axes ?? ["算力", "电力", "资本", "人才", "数据", "场景"];
  const CX = 690, CY = 540, R = 310;
  const p = ip(frame, [8, durationInFrames * 0.62], [0, 1], EASE.moveAndSettle);
  const ang = (i: number) => -Math.PI / 2 + (i * Math.PI * 2) / 6;
  const pt = (i: number, v: number) => [CX + Math.cos(ang(i)) * R * v, CY + Math.sin(ang(i)) * R * v];
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).map((n) => n.toFixed(1)).join(",")).join(" ");
  const us = [0.96, 0.92, 1.0, 0.88, 0.9, 0.95];
  const cn = [0.9, 1.0, 0.78, 0.96, 1.0, 0.92];
  const row = [0.34, 0.28, 0.22, 0.42, 0.46, 0.3];
  const scaleVals = (vals: number[]) => vals.map((v) => v * p);
  const sweepA = ((frame * 0.016) % (Math.PI * 2)) - Math.PI / 2;
  const sx = CX + Math.cos(sweepA) * R * 1.02;
  const sy = CY + Math.sin(sweepA) * R * 1.02;

  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="gateGlow">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((r) => (
          <polygon
            key={r}
            points={poly(Array(6).fill(r))}
            fill="none"
            stroke="rgba(111,227,255,0.16)"
            strokeDasharray={r === 1 ? "0" : "3 7"}
          />
        ))}
        {axes.map((_, i) => {
          const [x, y] = pt(i, 1);
          return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="rgba(111,227,255,0.18)" />;
        })}
        <polygon points={poly(scaleVals(row))} fill="rgba(126,138,162,0.10)" stroke="rgba(160,176,200,0.5)" strokeWidth={1.4} />
        <polygon points={poly(scaleVals(us))} fill="rgba(242,180,92,0.14)" stroke={B.amber} strokeWidth={2.2} filter="url(#gateGlow)" opacity={0.8} />
        <polygon points={poly(scaleVals(us))} fill="none" stroke={B.amber} strokeWidth={2.2} />
        <polygon points={poly(scaleVals(cn))} fill="rgba(111,227,255,0.12)" stroke={B.cyan} strokeWidth={2.2} filter="url(#gateGlow)" opacity={0.8} />
        <polygon points={poly(scaleVals(cn))} fill="none" stroke={B.cyan} strokeWidth={2.2} />
        <line x1={CX} y1={CY} x2={sx} y2={sy} stroke="rgba(111,227,255,0.34)" strokeWidth={1.6} />
        <circle cx={sx} cy={sy} r={4.5} fill={B.cyan} opacity={0.85} />
        <circle cx={CX} cy={CY} r={5 + 2 * Math.sin(frame / 5)} fill={B.cyan} opacity={0.55} />
        {axes.map((label, i) => {
          const [x, y] = pt(i, 1.18);
          const near = Math.cos(ang(i) - sweepA) > 0.86;
          return (
            <text
              key={label}
              x={x}
              y={y + 8}
              textAnchor="middle"
              fontFamily={SANS}
              fontSize={near ? 29 : 27}
              fontWeight={near ? 700 : 400}
              fill={near ? B.cyan : "rgba(220,230,245,0.92)"}
            >
              {label}
            </text>
          );
        })}
        {(() => {
          const ap = ip(frame, [170, 190], [0, 1], EASE.moveAndSettle);
          const [x, y] = pt(1, 1.02);
          return (
            <g opacity={ap}>
              <path d={`M${x},${y} L${x + 70},${y} L1140,350`} fill="none" stroke="rgba(242,180,92,0.5)" strokeWidth="1.4" />
              <circle cx="1140" cy="350" r="3" fill={B.amber} />
            </g>
          );
        })()}
      </svg>
      <div style={{ position: "absolute", left: 1160, top: 280, width: 620 }}>
        <div style={{ fontFamily: BMONO, fontSize: 140, fontWeight: 700, color: B.amber, lineHeight: 1 }}>6 / 6</div>
        <div style={{ fontFamily: SANS, fontSize: 28, color: "rgba(190,202,222,0.95)", marginTop: 10 }}>六项能力，同时拉满</div>
        <div style={{ marginTop: 52 }}>
          {[
            ["美国", B.amber],
            ["中国", B.cyan],
            ["其他", "rgba(160,176,200,0.6)"],
          ].map(([label, c]) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
              <div style={{ width: 26, height: 3, background: c }} />
              <div style={{ fontFamily: SANS, fontSize: 24, color: "rgba(210,220,238,0.95)" }}>{label}</div>
            </div>
          ))}
        </div>
        <div style={{ fontFamily: BMONO, fontSize: 13, letterSpacing: 2, color: "rgba(140,156,182,0.75)", marginTop: 28 }}>{scene.note}</div>
      </div>
      <BurstFX origin={[690, 540]} start={172} variant="ring" rings={2} speed={720} life={0.9} color="#6fe3ff" />
      <BurstFX origin={[690, 540]} start={174} variant="spark" count={48} color="#f2b45c" speed={520} life={1.0} gravity={160} />
    </AbsoluteFill>
  );
};

/* ---------------- 10 落后跑道 ---------------- */
export const BriefRunwayScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const raw: [string, number, string][] = scene.items ?? [];
  const rows: { name: string; v: number; c: string }[] = [
    { name: "美国", v: 0, c: B.amber },
    ...raw.map(([name, v, c]) => ({ name, v, c })),
  ];
  const x0 = 340, x1 = 1720, maxV = 24;
  const X = (v: number) => x0 + (v / maxV) * (x1 - x0);
  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      {[0, 6, 12, 18, 24].map((t) => (
        <React.Fragment key={t}>
          <div style={{ position: "absolute", left: X(t), top: 190, width: 1, height: 590, background: "rgba(111,227,255,0.10)" }} />
          <div style={{ position: "absolute", left: X(t) - 26, top: 792, width: 52, textAlign: "center", fontFamily: BMONO, fontSize: 17, color: "rgba(140,156,182,0.8)" }}>{t}</div>
        </React.Fragment>
      ))}
      <div style={{ position: "absolute", left: X(9.9), top: 178, width: 1, height: 614, background: "rgba(255,90,78,0.55)", borderLeft: "1px dashed rgba(255,90,78,0.55)" }} />
      <div style={{ position: "absolute", left: X(9.9) + 10, top: 166, fontFamily: BMONO, fontSize: 14, color: B.red }}>MEDIAN 9.9</div>
      {rows.map((r, i) => {
        const y = 228 + i * 78;
        const d = 8 + i * 5;
        const p = ip(frame, [d, d + 26], [0, 1], EASE.moveAndSettle);
        const x = X(r.v * p);
        return (
          <React.Fragment key={r.name}>
            <div style={{ position: "absolute", left: 120, top: y - 14, width: 180, textAlign: "right", fontFamily: SANS, fontSize: 25, color: r.v === 0 ? B.amber : "rgba(214,224,240,0.95)" }}>
              {r.name}
            </div>
            <div style={{ position: "absolute", left: x0, top: y + 8, width: x1 - x0, height: 1, background: "rgba(126,138,162,0.16)" }} />
            <div style={{ position: "absolute", left: x - 9, top: y, width: 18, height: 18, borderRadius: "50%", background: col(r.c), boxShadow: `0 0 18px ${col(r.c)}`, opacity: p }} />
            <div style={{ position: "absolute", left: x + 18, top: y - 6, fontFamily: BMONO, fontSize: 20, color: col(r.c), opacity: p }}>
              {r.v === 0 ? "0" : r.v}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 120, top: 800, fontFamily: BMONO, fontSize: 14, letterSpacing: 2, color: "rgba(140,156,182,0.75)" }}>MONTHS BEHIND</div>
      <div style={{ position: "absolute", right: 150, bottom: 168, fontFamily: BMONO, fontSize: 14, color: "rgba(140,156,182,0.75)", textAlign: "right", maxWidth: 700 }}>{scene.note}</div>
    </AbsoluteFill>
  );
};

/* ---------------- 11 六条路线 ---------------- */
export const BriefRoutesScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const items: [string, string, number | null][] = scene.items ?? [];
  const p = ip(frame, [6, durationInFrames * 0.8], [0, 1], EASE.moveAndSettle);
  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="routeGlow">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        <rect x={180} y={480} width={170} height={120} rx={10} fill="rgba(16,32,52,0.9)" stroke={B.cyan} strokeWidth={1.6} />
        <text x={265} y={532} textAnchor="middle" fontFamily={SANS} fontSize={26} fill={B.white}>前沿</text>
        <text x={265} y={560} textAnchor="middle" fontFamily={BMONO} fontSize={12} fill="rgba(111,227,255,0.7)">FRONTIER</text>
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={186 + i * 28} y={i % 2 ? 470 : 590} width={10} height={18} fill="rgba(111,227,255,0.35)" />
        ))}
        {items.map(([name, lab, lag], i) => {
          const y = 160 + i * 130;
          const endX = lag == null ? 1210 : 1650 - lag * 24;
          const reveal = ip(frame, [10 + i * 4, 30 + i * 4], [0, 1], EASE.moveAndSettle);
          const pulseU = ((frame / 30) * 0.32 + i * 0.17) % 1;
          const px = 350 + pulseU * (endX - 350);
          return (
            <g key={name} opacity={reveal}>
              <path d={`M350,540 L470,540 L470,${y} L${endX},${y}`} fill="none" stroke="rgba(111,227,255,0.32)" strokeWidth={2} strokeDasharray="1 6" />
              <path d={`M350,540 L470,540 L470,${y} L${endX},${y}`} fill="none" stroke={i % 2 ? B.amber : B.cyan} strokeWidth={2} opacity={0.75 * reveal} />
              <line x1={endX} y1={y - 16} x2={endX} y2={y + 16} stroke={B.red} strokeWidth={3} filter="url(#routeGlow)" />
              <line x1={endX + 26} y1={y} x2={1700} y2={y} stroke="rgba(126,138,162,0.18)" strokeWidth={2} strokeDasharray="2 8" />
              <circle cx={px} cy={y} r={4} fill="#dffaff" opacity={0.9} />
              <text x={endX + 38} y={y - 10} fontFamily={SANS} fontSize={24} fill="rgba(226,234,248,0.95)">{name}</text>
              <text x={endX + 38} y={y + 22} fontFamily={BMONO} fontSize={16} fill="rgba(150,166,190,0.9)">
                {lab} · {lag == null ? "—" : `${lag} 个月`}
              </text>
            </g>
          );
        })}
        <line x1={350} y1={540} x2={470} y2={540} stroke={B.cyan} strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: 80, bottom: 168, fontFamily: BMONO, fontSize: 14, color: "rgba(140,156,182,0.75)" }}>{scene.note}</div>
    </AbsoluteFill>
  );
};

/* ---------------- 12 芯片管制 ---------------- */
export const BriefControlsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = ip(frame, [10, durationInFrames * 0.72], [0, 1], EASE.moveAndSettle);
  const rows: string[] = scene.rows ?? [];
  const cutX = 1130 + (0.30 + 0.38 * p) * 560;
  return (
    <AbsoluteFill>
      <BriefBackdrop tone="alert" />
      <Hud tl={scene.tl} tr={scene.tr} accent={B.red} alert />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 6, background: `linear-gradient(90deg, transparent, ${B.red}, transparent)`, opacity: 0.7 }} />
      <div style={{ position: "absolute", left: 96, top: 210, width: 900 }}>
        <div style={{ fontFamily: BMONO, fontSize: 18, letterSpacing: 4, color: B.red }}>● EXPORT CONTROL</div>
        <div style={{ marginTop: 24 }}>
          {rows.map((r, i) => {
            const a = ip(frame, [14 + i * 8, 30 + i * 8], [0, 1]);
            return (
              <div key={i} style={{ fontFamily: SANS, fontSize: i === 0 ? 44 : 30, fontWeight: i === 0 ? 700 : 500, color: i === 0 ? B.white : "rgba(198,210,228,0.92)", marginBottom: 20, opacity: a, transform: `translateX(${(1 - a) * 18}px)` }}>
                {r}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 30, fontFamily: BMONO, fontSize: 14, letterSpacing: 2, color: "rgba(150,166,190,0.8)" }}>{scene.note}</div>
      </div>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <g transform="rotate(6 1410 540)">
          <rect x={1120} y={250} width={580} height={580} rx={10} fill="#08111e" stroke="rgba(111,227,255,0.35)" />
          <text x={1410} y={286} textAnchor="middle" fontFamily={BMONO} fontSize={15} letterSpacing={2} fill="rgba(111,227,255,0.7)">
            H100 · H200 · B200
          </text>
          <text x={1330} y={812} textAnchor="middle" fontFamily={BMONO} fontSize={13} letterSpacing={2} fill="rgba(255,90,78,0.7)">
            EXPORT LICENSE REQUIRED
          </text>
          <rect x={1170} y={300} width={480} height={480} rx={6} fill="none" stroke="rgba(111,227,255,0.22)" />
          <rect x={1290} y={420} width={240} height={240} rx={4} fill="rgba(111,227,255,0.06)" stroke="rgba(111,227,255,0.35)" />
          {Array.from({ length: 22 }).map((_, i) => (
            <line key={`h${i}`} x1={1120} y1={260 + i * 26} x2={1700} y2={260 + i * 26} stroke="rgba(111,227,255,0.16)" strokeWidth={1.2} />
          ))}
          {Array.from({ length: 22 }).map((_, i) => (
            <line key={`v${i}`} x1={1130 + i * 26} y1={250} x2={1130 + i * 26} y2={830} stroke="rgba(111,227,255,0.16)" strokeWidth={1.2} />
          ))}
          {Array.from({ length: 16 }).map((_, i) => (
            <g key={i}>
              <rect x={1120} y={270 + i * 34} width={16} height={18} fill="rgba(111,227,255,0.3)" />
              <rect x={1684} y={270 + i * 34} width={16} height={18} fill="rgba(111,227,255,0.3)" />
            </g>
          ))}
          <rect x={cutX} y={240} width={580 - (cutX - 1120)} height={600} fill="rgba(5,7,14,0.86)" />
          <line x1={cutX} y1={230} x2={cutX} y2={850} stroke="rgba(255,90,78,0.35)" strokeWidth={18} filter="url(#cutGlow)" />
          <line x1={cutX} y1={230} x2={cutX} y2={850} stroke={B.red} strokeWidth={3} filter="url(#cutGlow)" />
          <defs>
            <filter id="cutGlow">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
        </g>
      </svg>
      <div style={{ position: "absolute", left: cutX - 16, top: 210, fontFamily: BMONO, fontSize: 13, color: B.red, letterSpacing: 2 }}>CUT</div>
      <div style={{ position: "absolute", right: 100, top: 850, fontFamily: BMONO, fontSize: 13, letterSpacing: 3, color: "rgba(255,90,78,0.7)" }}>PRIORITY / DENIED</div>
      <AbsoluteFill style={{ background: "radial-gradient(600px 400px at 78% 50%, rgba(255,90,78,0.12), transparent 70%)" }} />
      <BurstFX origin={[1510, 540]} start={Math.floor(durationInFrames * 0.7)} variant="shard" count={30} color="#ff5a4e" speed={520} life={1.0} gravity={300} size={1.2} />
      <BurstFX origin={[1510, 540]} start={Math.floor(durationInFrames * 0.7)} variant="spark" count={40} color="#ff5a4e" speed={620} life={0.9} gravity={260} />
      <BurstFX origin={[1510, 540]} start={Math.floor(durationInFrames * 0.7)} variant="ring" rings={2} speed={800} life={0.9} color="#ff5a4e" />
    </AbsoluteFill>
  );
};

/* ---------------- 13 成本小票 ---------------- */
export const BriefReceiptScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const lines: [string, string][] = scene.lines ?? [];
  const printed = Math.floor(ip(frame, [8, durationInFrames * 0.7], [0, lines.length + 1], (t) => t));
  const p = ip(frame, [4, 22], [0, 1]);
  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 620, top: 108, width: 680, height: 56, background: "#0c1522", border: "1px solid rgba(111,227,255,0.3)", borderRadius: 8 }}>
        <div style={{ position: "absolute", left: 30, right: 30, top: 24, height: 8, background: "#02040a", borderRadius: 4 }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 650,
          top: 158,
          width: 620,
          minHeight: 600,
          background: "linear-gradient(180deg,#f0ece0,#e2ddcd)",
          boxShadow: "0 30px 70px rgba(0,0,0,0.55)",
          padding: "44px 46px",
          boxSizing: "border-box",
          color: "#26251f",
          opacity: p,
        }}
      >
        <div style={{ textAlign: "center", fontFamily: BMONO, fontSize: 18, letterSpacing: 4 }}>DEEPSEEK · COST SHEET</div>
        <div style={{ marginTop: 12, textAlign: "center", fontFamily: BMONO, fontSize: 13, letterSpacing: 2, color: "rgba(38,37,31,0.6)" }}>2025-01-20 / HANGZHOU</div>
        <div style={{ marginTop: 22, borderTop: "1px dashed rgba(38,37,31,0.4)" }} />
        {lines.map(([k, v], i) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 26, opacity: printed > i ? 1 : 0 }}>
            <div style={{ fontFamily: BMONO, fontSize: 22, letterSpacing: 1 }}>{k}</div>
            <div style={{ fontFamily: BMONO, fontSize: i >= 2 ? 30 : 24, fontWeight: i >= 2 ? 700 : 400 }}>{v}</div>
          </div>
        ))}
        <div style={{ marginTop: 28, borderTop: "1px dashed rgba(38,37,31,0.4)" }} />
        <div style={{ marginTop: 18, textAlign: "center", fontFamily: BMONO, fontSize: 15, color: "rgba(38,37,31,0.72)" }}>
          TRAINING COST · V3 · 2.788M GPU-HOURS
        </div>
        <div style={{ marginTop: 30, display: "flex", justifyContent: "center", gap: 3 }}>
          {Array.from({ length: 48 }).map((_, i) => (
            <div key={i} style={{ width: i % 3 ? 2 : 4, height: 44, background: "#26251f", opacity: 0.85 }} />
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            right: 30,
            bottom: 70,
            border: `4px solid ${B.red}`,
            color: B.red,
            fontFamily: SANS,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: 4,
            padding: "8px 18px",
            transform: "rotate(-13deg)",
            opacity: printed >= lines.length ? 0.9 : 0,
          }}
        >
          {scene.stamp ?? "一个反证"}
        </div>
      </div>
      <div style={{ position: "absolute", left: 650, top: 830, fontFamily: BMONO, fontSize: 13, color: "rgba(140,156,182,0.75)" }}>
        * 口径：DeepSeek-V3 官方论文；不含前期研究与集群建设
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 14 两张网 ---------------- */
export const BriefNetsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = ip(frame, [4, durationInFrames * 0.7], [0, 1], EASE.moveAndSettle);
  const nodesA = Array.from({ length: 34 }, (_, i) => ({
    x: 600 + (rand(i + 3) - 0.5) * 470,
    y: 540 + (rand(i + 41) - 0.5) * 420,
  }));
  const nodesB = Array.from({ length: 34 }, (_, i) => ({
    x: 1320 + (rand(i + 83) - 0.5) * 470,
    y: 540 + (rand(i + 131) - 0.5) * 420,
  }));
  const edges = (nodes: { x: number; y: number }[], seed: number) =>
    Array.from({ length: 46 }, (_, i) => {
      const a = nodes[Math.floor(rand(i + seed) * nodes.length)];
      const b = nodes[Math.floor(rand(i + seed + 57) * nodes.length)];
      return { a, b };
    });
  const ea = edges(nodesA, 7);
  const eb = edges(nodesB, 97);
  const t = frame / 30;
  const drift = Math.sin(t * 0.5) * 7;
  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${drift},0)`} opacity={0.55 + 0.45 * p}>
          {ea.map((e, i) => (
            <line key={`a${i}`} x1={e.a.x} y1={e.a.y} x2={e.b.x} y2={e.b.y} stroke="rgba(111,227,255,0.28)" strokeWidth={1.2} />
          ))}
          {nodesA.map((n, i) => (
            <circle key={`na${i}`} cx={n.x} cy={n.y} r={2.4 + rand(i + 19) * 2} fill={B.cyan} opacity={0.6 * p} />
          ))}
        </g>
        <g transform={`translate(${-drift},0)`} opacity={0.55 + 0.45 * p}>
          {eb.map((e, i) => (
            <line key={`b${i}`} x1={e.a.x} y1={e.a.y} x2={e.b.x} y2={e.b.y} stroke="rgba(242,180,92,0.26)" strokeWidth={1.2} />
          ))}
          {nodesB.map((n, i) => (
            <circle key={`nb${i}`} cx={n.x} cy={n.y} r={2.4 + rand(i + 29) * 2} fill={B.amber} opacity={0.6 * p} />
          ))}
        </g>
        {[0, 1, 2, 3].map((i) => (
          <line
            key={`x${i}`}
            x1={nodesA[Math.floor(rand(i + 11) * 34)].x}
            y1={nodesA[Math.floor(rand(i + 11) * 34)].y}
            x2={nodesB[Math.floor(rand(i + 71) * 34)].x}
            y2={nodesB[Math.floor(rand(i + 71) * 34)].y}
            stroke="rgba(255,90,78,0.6)"
            strokeWidth={1.6}
            strokeDasharray="4 8"
            opacity={0.3 + 0.35 * Math.abs(Math.sin(t * 1.7 + i))}
          />
        ))}
        <line x1={960} y1={120} x2={960} y2={960} stroke="rgba(255,90,78,0.55)" strokeWidth={2} strokeDasharray="3 10" />
        <circle cx={960} cy={120 + ((frame * 6) % 800)} r={16} fill="rgba(255,90,78,0.10)" />
        <circle cx={960} cy={120 + ((frame * 6) % 800)} r={4.5} fill={B.red} opacity={0.9} />
        <text x={960} y={100} textAnchor="middle" fontFamily={BMONO} fontSize={15} fill="rgba(255,90,78,0.85)" letterSpacing={3}>
          SPLIT
        </text>
      </svg>
      <div style={{ position: "absolute", left: 420, top: 180, width: 360, textAlign: "center", fontFamily: SANS, fontSize: 34, fontWeight: 700, color: B.cyan, opacity: p }}>{scene.left}</div>
      <div style={{ position: "absolute", left: 1140, top: 180, width: 360, textAlign: "center", fontFamily: SANS, fontSize: 34, fontWeight: 700, color: B.amber, opacity: p }}>{scene.right}</div>
      <div style={{ position: "absolute", left: 80, bottom: 168, fontFamily: BMONO, fontSize: 13, color: "rgba(140,156,182,0.75)" }}>{scene.note}</div>
    </AbsoluteFill>
  );
};

/* ---------------- 11 世界地图 ---------------- */
export const BriefWorldMapScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = ip(frame, [4, 28], [0, 1], EASE.moveAndSettle);
  const items: [string, number | null, string][] = scene.items ?? [];
  const POS: Record<string, [number, number]> = {
    韩国: [127.8, 36.5],
    法国: [2.2, 46.2],
    阿联酋: [54.4, 24.5],
    加拿大: [-106, 56],
    印度: [78.9, 22.6],
    英国: [-2, 54],
  };
  const OFF: Record<string, [number, number]> = {
    韩国: [56, -46],
    法国: [-196, 44],
    阿联酋: [44, 26],
    加拿大: [-8, -62],
    印度: [-26, 70],
    英国: [42, -78],
  };
  const us = MAP_AT(-98, 39);
  const cn = MAP_AT(104, 35);
  const scanX = 70 + ((frame * 7) % 1780);

  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="mapGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <line x1={scanX} y1={100} x2={scanX} y2={900} stroke="rgba(111,227,255,0.18)" pointerEvents="none" />
        <path d={MAP_GRAT} fill="none" stroke="rgba(111,227,255,0.055)" strokeWidth={0.8} />
        {MAP_PATHS.filter((c) => c.id !== "840" && c.id !== "156").map((c) => (
          <path key={c.id} d={c.d} fill="rgba(8,16,30,0.92)" stroke="rgba(111,227,255,0.16)" strokeWidth={0.7} opacity={p} />
        ))}
        {MAP_PATHS.filter((c) => c.id === "840" || c.id === "156").map((c) => {
          const isUS = c.id === "840";
          return (
            <g key={c.id}>
              <path d={c.d} fill={isUS ? "rgba(242,180,92,0.24)" : "rgba(111,227,255,0.22)"} stroke={isUS ? B.amber : B.cyan} strokeWidth={1.6} opacity={p} />
              <path d={c.d} fill="none" stroke={isUS ? B.amber : B.cyan} strokeWidth={3.4} filter="url(#mapGlow)" opacity={0.45 * p} />
            </g>
          );
        })}
        {items.map(([name, lag, c], i) => {
          const pos = POS[name];
          if (!pos) return null;
          const [x, y] = MAP_AT(pos[0], pos[1]);
          const [dx, dy] = OFF[name] ?? [36, 22];
          const a = ip(frame, [12 + i * 4, 26 + i * 4], [0, 1]);
          const colr = col(c);
          return (
            <g key={name} opacity={a}>
              <line x1={x} y1={y} x2={x + dx} y2={y + dy - 6} stroke={`${colr}66`} strokeWidth={1} />
              <circle cx={x} cy={y} r={8} fill={`${colr}22`} />
              <circle cx={x} cy={y} r={3.6} fill={colr} />
              <text
                x={x + dx}
                y={y + dy}
                textAnchor={dx < 0 ? "end" : "start"}
                fontFamily={SANS}
                fontSize={22}
                fill="rgba(226,234,248,0.95)"
                stroke="rgba(5,7,14,0.92)"
                strokeWidth={5}
                paintOrder="stroke"
              >
                {name} {lag == null ? "—" : `${lag} 个月`}
              </text>
            </g>
          );
        })}
        <g opacity={p}>
          <text x={us[0] - 26} y={us[1] - 66} textAnchor="end" fontFamily={SANS} fontSize={32} fontWeight={700} fill={B.amber}>
            美国
          </text>
          <text x={us[0] - 26} y={us[1] - 18} textAnchor="end" fontFamily={BMONO} fontSize={54} fontWeight={700} fill={B.amber}>
            365
          </text>
          <text x={us[0] - 26} y={us[1] + 12} textAnchor="end" fontFamily={BMONO} fontSize={16} fill="rgba(242,180,92,0.8)">
            AI MODELS
          </text>
          <text x={cn[0] + 46} y={cn[1] + 34} fontFamily={SANS} fontSize={32} fontWeight={700} fill={B.cyan}>
            中国
          </text>
          <text x={cn[0] + 46} y={cn[1] + 84} fontFamily={BMONO} fontSize={54} fontWeight={700} fill={B.cyan}>
            248
          </text>
          <text x={cn[0] + 46} y={cn[1] + 112} fontFamily={BMONO} fontSize={16} fill="rgba(111,227,255,0.85)">
            落后 5.2 个月
          </text>
        </g>
      </svg>
      <BurstFX origin={[960, 520]} start={Math.floor(durationInFrames * 0.62)} variant="ring" rings={2} speed={760} life={0.85} color="#6fe3ff" />
      <BurstFX origin={[960, 520]} start={Math.floor(durationInFrames * 0.62)} variant="spark" count={52} color="#f2b45c" speed={560} life={0.9} gravity={150} />
      <div style={{ position: "absolute", left: 600, top: 96, display: "flex", alignItems: "center", gap: 26, opacity: p }}>
        {[
          ["美国", B.amber],
          ["中国", B.cyan],
          ["其他国家", "rgba(196,206,226,0.8)"],
        ].map(([label, c]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ width: 9, height: 9, borderRadius: "50%", background: c }} />
            <div style={{ fontFamily: SANS, fontSize: 20, color: "rgba(216,226,242,0.92)" }}>{label}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", right: 150, top: 160, textAlign: "right", opacity: p }}>
        <div style={{ fontFamily: BMONO, fontSize: 13, letterSpacing: 2, color: "rgba(140,156,182,0.8)" }}>MEDIAN GAP</div>
        <div style={{ fontFamily: BMONO, fontSize: 42, color: B.red }}>9.9 个月</div>
        <div style={{ width: 170, height: 2, background: "rgba(255,90,78,0.65)", marginLeft: "auto", marginTop: 8 }} />
      </div>
      <div style={{ position: "absolute", right: 150, bottom: 168, fontFamily: BMONO, fontSize: 13, color: "rgba(140,156,182,0.75)", textAlign: "right" }}>
        {scene.note}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 时间轴 ---------------- */
export const BriefTimelineScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const pts: [string, string, string][] = scene.points ?? [];
  const p = ip(frame, [6, durationInFrames * 0.72], [0, 1], EASE.moveAndSettle);
  const x0 = 420, x1 = 1740, y = 620;
  const X = (yr: number) => x0 + ((yr - 2017) / 9) * (x1 - x0);
  const headX = x0 + (x1 - x0) * p;

  return (
    <AbsoluteFill>
      <BriefBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="tlRev">
            <rect x={x0 - 20} y={y - 260} width={(x1 - x0 + 40) * p} height={520} />
          </clipPath>
          <filter id="tlGlow">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {Array.from({ length: 10 }).map((_, i) => {
          const yr = 2017 + i;
          return (
            <line key={yr} x1={X(yr)} y1={y - 240} x2={X(yr)} y2={y + 240} stroke="rgba(111,227,255,0.06)" />
          );
        })}
        <line x1={x0} y1={y} x2={x1} y2={y} stroke="rgba(111,227,255,0.32)" strokeWidth={14} filter="url(#tlGlow)" clipPath="url(#tlRev)" />
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={B.cyan} strokeWidth={2.4} clipPath="url(#tlRev)" />
        <circle cx={headX} cy={y} r={14} fill="rgba(111,227,255,0.14)" />
        <circle cx={headX} cy={y} r={5} fill="#e9fbff" />
        {pts.map(([year, name, detail], i) => {
          const yr = parseInt(year, 10);
          const px = X(yr);
          const reach = (px - x0) / (x1 - x0);
          const a = Math.min(
            ip(frame, [12 + i * 6, 28 + i * 6], [0, 1]),
            clamp01((p - reach) * 14 + 0.3),
          );
          const above = i % 2 === 0;
          const isLast = i === pts.length - 1;
          const c = isLast ? B.amber : B.cyan;
          return (
            <g key={year} opacity={a}>
              <circle cx={px} cy={y} r={isLast ? 11 : 7} fill={c} />
              <circle cx={px} cy={y} r={isLast ? 24 : 16} fill="none" stroke={`${c}66`} strokeWidth={1.2} />
              <text x={px} y={above ? y - 34 : y + 44} textAnchor="middle" fontFamily={BMONO} fontSize={24} fill={c}>
                {year}
              </text>
              <text x={px} y={above ? y - 72 : y + 82} textAnchor="middle" fontFamily={SANS} fontSize={30} fontWeight={700} fill={B.white}>
                {name}
              </text>
              <text x={px} y={above ? y - 100 : y + 110} textAnchor="middle" fontFamily={SANS} fontSize={18} fill="rgba(150,166,190,0.95)">
                {detail}
              </text>
            </g>
          );
        })}
        <line x1={x1} y1={y - 240} x2={x1} y2={y + 240} stroke="rgba(242,180,92,0.35)" strokeDasharray="3 8" />
        <text x={x1} y={y + 150} textAnchor="middle" fontFamily={BMONO} fontSize={14} fill="rgba(242,180,92,0.8)" letterSpacing={3}>
          NOW
        </text>
      </svg>
      <div style={{ position: "absolute", left: 120, top: 178, fontFamily: BMONO, fontSize: 18, letterSpacing: 3, color: "rgba(140,156,182,0.85)" }}>
        2017 — 2026
      </div>
      <div style={{ position: "absolute", left: 116, top: 214, fontFamily: BMONO, fontSize: 150, fontWeight: 700, lineHeight: 1, color: B.white }}>
        9<span style={{ fontFamily: SANS, fontSize: 62, color: B.dim, marginLeft: 10 }}>年</span>
      </div>
      <div style={{ position: "absolute", left: 122, top: 388, fontFamily: SANS, fontSize: 28, color: "rgba(190,202,222,0.95)" }}>
        六次跃迁
      </div>
      <div style={{ position: "absolute", left: 122, top: 430, fontFamily: BMONO, fontSize: 14, letterSpacing: 2, color: "rgba(140,156,182,0.75)" }}>
        {scene.note}
      </div>
    </AbsoluteFill>
  );
};