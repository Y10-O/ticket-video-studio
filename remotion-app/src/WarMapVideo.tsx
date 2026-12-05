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
import { geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";

const BMONO = 'Consolas,"JetBrains Mono",monospace';
const GOLD = "#C9A227";
const IVORY = "#EFE3C8";
const AMBER = "#E0A84E";
const CYAN = "#6FE3FF";
const RED = "#FF5A4E";

const topo = world as any;
const fc = feature(topo, topo.objects.countries) as any;
const feats = (fc.features as any[]).filter((f) => String(f.id) !== "010");
const fc2 = { type: "FeatureCollection", features: feats } as any;
const proj = geoNaturalEarth1().fitExtent(
  [
    [60, 30],
    [1860, 1040],
  ],
  fc2,
);
const path = geoPath(proj);
const GRAT = path(geoGraticule10()) ?? "";
const MAP = feats.map((f) => ({ id: String(f.id), d: path(f as any) ?? "" }));
const at = (lon: number, lat: number) => (proj([lon, lat]) as [number, number]) ?? [0, 0];

const ip = (f: number, input: number[], output: number[], easing = EASE.moveAndSettle) =>
  interpolate(f, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

const Cue: React.FC<{ f: number; src: string; v?: number }> = ({ f, src, v = 0.28 }) => (
  <Sequence from={f} durationInFrames={90} layout="none">
    <Audio src={staticFile(`audio/sfx/${src}.wav`)} volume={v} />
  </Sequence>
);

const CAM = [
  { t: 0, z: 1.02, x: 960, y: 540 },
  { t: 8, z: 1.0, x: 960, y: 540 },
  { t: 14, z: 1.02, x: 960, y: 540 },
  { t: 18, z: 1.38, x: 640, y: 470 },
  { t: 27, z: 1.1, x: 960, y: 540 },
  { t: 37, z: 1.24, x: 1080, y: 500 },
  { t: 45, z: 1.1, x: 960, y: 540 },
  { t: 53, z: 1.1, x: 960, y: 540 },
  { t: 61, z: 1.06, x: 960, y: 540 },
  { t: 71, z: 1.1, x: 960, y: 540 },
  { t: 78, z: 1.05, x: 960, y: 540 },
  { t: 80, z: 1.55, x: 1400, y: 470 },
  { t: 87, z: 1.52, x: 1420, y: 470 },
  { t: 93, z: 1.08, x: 960, y: 540 },
  { t: 99, z: 1.02, x: 960, y: 540 },
  { t: 104.5, z: 1.0, x: 960, y: 540 },
];

const camAt = (t: number) => {
  if (t <= CAM[0].t) return CAM[0];
  for (let i = 0; i < CAM.length - 1; i++) {
    const a = CAM[i];
    const b = CAM[i + 1];
    if (t <= b.t) {
      const u = (t - a.t) / Math.max(0.001, b.t - a.t);
      const e = EASE.moveAndSettle(u);
      return { z: a.z + (b.z - a.z) * e, x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
    }
  }
  return CAM[CAM.length - 1];
};

const SOURCES = [
  { t: 0, text: "Epoch AI · Village Atlas · 2026" },
  { t: 27, text: "Epoch AI · ABI Research · 2026" },
  { t: 45, text: "PitchBook / CAICT · Carnegie · 2026" },
  { t: 71, text: "Village LLM Atlas · 2026" },
  { t: 79, text: "Reuters · 2026-11-18" },
  { t: 91, text: "DeepSeek-V3 paper · 2025" },
  { t: 97, text: "Stanford 2026 · Epoch AI" },
];

// 13 章：章节起点（秒），右上角页码随之变化
const CHAPS = [0, 8.5, 16, 25.5, 37, 46, 54, 62, 71, 79, 91, 97, 101];

// 音效全部绑定到真实动作帧；关键动作两层（低频冲击 + 材质/器物）
const SFX: { f: number; src: string; v?: number }[] = [
  { f: 6, src: "paper-feed", v: 0.2 },
  { f: 252, src: "transition-maximize", v: 0.18 }, // 标题出现
  { f: 255, src: "u10", v: 0.22 }, // 365/248 点阵落下（低频）
  { f: 255, src: "confirm-glass", v: 0.15 }, // 点阵落定（玻璃）
  { f: 258, src: "impact-soft", v: 0.28 },
  { f: 540, src: "k1", v: 0.2 }, // 论文纸张
  { f: 540, src: "paper-feed", v: 0.15 },
  { f: 765, src: "riser-short", v: 0.22 }, // 算力墙（低频上推）
  { f: 765, src: "transition-whoosh-soft", v: 0.17 },
  { f: 780, src: "data-reveal", v: 0.22 },
  { f: 810, src: "pop-drop", v: 0.2 }, // 美国 8.2GW 机柜
  { f: 810, src: "tick-soft", v: 0.16 },
  { f: 840, src: "pop-pluck", v: 0.18 }, // 中国 3.1GW 机柜
  { f: 840, src: "tick-soft", v: 0.13 },
  { f: 1110, src: "impact-soft", v: 0.24 },
  { f: 1110, src: "transition-swoosh", v: 0.16 }, // 电力线
  { f: 1110, src: "u2", v: 0.18 },
  { f: 1290, src: "ding-bell", v: 0.15 }, // 945 TWh
  { f: 1290, src: "data-reveal", v: 0.18 },
  { f: 1350, src: "pop-in", v: 0.2 },
  { f: 1365, src: "k2", v: 0.18 }, // 美国筹码
  { f: 1365, src: "pop-pluck", v: 0.16 },
  { f: 1380, src: "k3", v: 0.14 }, // 中国筹码
  { f: 1620, src: "tick-soft", v: 0.14 }, // 人才点阵
  { f: 1620, src: "m2", v: 0.17 },
  { f: 1650, src: "tick-soft", v: 0.12 },
  { f: 1830, src: "pop-in", v: 0.2 },
  { f: 1830, src: "u9", v: 0.24 }, // 六道门
  { f: 2130, src: "transition-scroll", v: 0.17 }, // 落后路线
  { f: 2130, src: "m3", v: 0.16 },
  { f: 2220, src: "m1", v: 0.16 }, // 法国/韩国落点
  { f: 2220, src: "tick-soft", v: 0.12 },
  { f: 2295, src: "m4", v: 0.16 }, // 阿联酋/印度落点
  { f: 2295, src: "tick-soft", v: 0.12 },
  { f: 2370, src: "impact-cinematic", v: 0.28 },
  { f: 2370, src: "transition-glitch", v: 0.2 }, // 芯片切断
  { f: 2370, src: "transition-chop", v: 0.18 },
  { f: 2370, src: "u7", v: 0.22 },
  { f: 2610, src: "riser-short", v: 0.18 }, // 国产链
  { f: 2610, src: "confirm-glass", v: 0.14 },
  { f: 2730, src: "paper-feed", v: 0.2 },
  { f: 2730, src: "k1", v: 0.18 }, // DeepSeek 收据
  { f: 2910, src: "confirm-chime", v: 0.18 },
  { f: 2910, src: "transition-swoosh", v: 0.16 }, // 两张网
  { f: 2970, src: "impact-cinematic", v: 0.3 },
  { f: 2970, src: "transition-cinematic", v: 0.18 },
  { f: 3030, src: "d9", v: 0.18 }, // 结尾句
  { f: 3030, src: "ding-bell", v: 0.14 },
];

const LINES: { t: number; text: string }[] = [
  { t: 0.2, text: "全世界的 AI，只剩两个玩家。" },
  { t: 3.0, text: "美国 365，中国 248。" },
  { t: 6.0, text: "其余国家，加起来 114。" },
  { t: 8.4, text: "为什么？" },
  { t: 10.5, text: "你以为这是全球竞赛。" },
  { t: 13.0, text: "其实，牌桌上只有两个座位。" },
  { t: 16.0, text: "2017 年，方法就公开了。" },
  { t: 19.0, text: "八个人，十五页论文。" },
  { t: 22.0, text: "谁都能读。" },
  { t: 25.5, text: "可从论文到模型，隔着一堵算力墙。" },
  { t: 29.0, text: "美国 8.2 GW。" },
  { t: 31.5, text: "中国 3.1 GW。" },
  { t: 34.0, text: "中国在建 15–20 GW。" },
  { t: 37.0, text: "电，是第二张门票。" },
  { t: 40.0, text: "中国发电量，是美国的 2.4 倍。" },
  { t: 43.0, text: "2030 年，全球数据中心 945 TWh。" },
  { t: 46.0, text: "资本，是第三张。" },
  { t: 48.5, text: "美国 1940 亿，中国 140 亿。" },
  { t: 51.0, text: "四大云厂商，6500 亿。" },
  { t: 54.0, text: "人才，是第四张。" },
  { t: 56.5, text: "41% 在中国，34% 在美国。" },
  { t: 59.0, text: "但净流入，仍偏向美国。" },
  { t: 62.0, text: "六张门票，缺一不可。" },
  { t: 65.0, text: "算力、电力、资本、人才、数据、场景。" },
  { t: 68.0, text: "同时拿齐的，只有两个国家。" },
  { t: 71.0, text: "其余国家，最好模型落后 9.9 个月。" },
  { t: 74.0, text: "法国 10.3，韩国 9.6。" },
  { t: 76.5, text: "阿联酋 16.5，印度 23.2。" },
  { t: 79.0, text: "芯片，被当成战略物资。" },
  { t: 82.0, text: "Nvidia 暂停出货，管制升级。" },
  { t: 85.0, text: "管制没有让中国停下。" },
  { t: 88.0, text: "反而逼出了一条国产链。" },
  { t: 91.0, text: "DeepSeek：557 万美元。" },
  { t: 94.0, text: "用更少的算力，追到 5 个月。" },
  { t: 97.0, text: "两张网，正在分开。" },
  { t: 98.7, text: "一张闭源英文，一张开源中文。" },
];

const show = (t: number, from: number, to: number) => {
  if (t < from || t > to) return 0;
  return Math.min(1, (t - from) / 0.5, (to - t) / 0.5);
};

const DotGrid: React.FC<{
  lon: number;
  lat: number;
  n: number;
  color: string;
  cols: number;
  label: string;
  sub?: string;
  a: number;
}> = ({ lon, lat, n, color, cols, label, sub, a }) => {
  const frame = useCurrentFrame();
  const [x, y] = at(lon, lat);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: cols * 16, opacity: a, transform: "translate(-50%,-50%)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", width: cols * 16, gap: 4 }}>
        {Array.from({ length: n }).map((_, i) => (
          <div key={i} style={{ width: 11, height: 11, borderRadius: "50%", background: color, boxShadow: `0 0 8px ${color}88`, transform: `scale(${0.82 + 0.18 * Math.abs(Math.sin(frame / 18 + i))})` }} />
        ))}
      </div>
      <div style={{ fontFamily: FONT, fontSize: 34, color, marginTop: 10, whiteSpace: "nowrap" }}>{label}</div>
      {sub ? <div style={{ fontFamily: BMONO, fontSize: 12, color: "rgba(239,227,200,0.55)", marginTop: 4 }}>{sub}</div> : null}
    </div>
  );
};

const BarStack: React.FC<{ lon: number; lat: number; n: number; color: string; label: string; a: number }> = ({
  lon,
  lat,
  n,
  color,
  label,
  a,
}) => {
  const [x, y] = at(lon, lat);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: a, transform: "translate(-50%,-50%)" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 90 }}>
        {Array.from({ length: n }).map((_, i) => (
          <div key={i} style={{ width: 12, height: 18 + i * 9, background: color, opacity: 0.85, boxShadow: `0 0 10px ${color}55` }} />
        ))}
      </div>
      <div style={{ fontFamily: FONT, fontSize: 30, color, marginTop: 8, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

const CoinStack: React.FC<{ lon: number; lat: number; n: number; color: string; label: string; a: number }> = ({
  lon,
  lat,
  n,
  color,
  label,
  a,
}) => {
  const [x, y] = at(lon, lat);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: a, transform: "translate(-50%,-50%)" }}>
      {Array.from({ length: n }).map((_, i) => (
        <div
          key={i}
          style={{
            width: 70,
            height: 18,
            borderRadius: "50%",
            background: color,
            border: "1px solid rgba(239,227,200,0.35)",
            marginTop: i ? -10 : 0,
            boxShadow: "0 4px 0 rgba(0,0,0,0.3)",
          }}
        />
      ))}
      <div style={{ fontFamily: FONT, fontSize: 30, color, marginTop: 8, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

const GateRing: React.FC<{ a: number }> = ({ a }) => {
  const labels = ["算力", "电力", "资本", "人才", "数据", "场景"];
  // 六道检票闸门：一排竖门，避免中心圆/放射纹的眼睛构图
  return (
    <div style={{ position: "absolute", left: 960, top: 520, opacity: a, transform: "translate(-50%,-50%)" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 26 }}>
        {labels.map((l, i) => (
          <div key={l} style={{ width: 74, textAlign: "center" }}>
            <div
              style={{
                height: 132,
                border: "1px solid rgba(201,162,39,0.55)",
                borderBottom: "3px solid rgba(201,162,39,0.8)",
                background: "rgba(8,10,8,0.62)",
                boxShadow: "inset 0 0 18px rgba(201,162,39,0.12), 0 0 0 1px rgba(0,0,0,0.3)",
              }}
            >
              <div style={{ width: 1, height: 132, background: "rgba(239,227,200,0.22)", margin: "0 auto" }} />
            </div>
            <div style={{ fontFamily: FONT, fontSize: 22, color: IVORY, marginTop: 10 }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{ textAlign: "center", fontFamily: BMONO, fontSize: 26, color: GOLD, marginTop: 14, letterSpacing: 2 }}>6 / 6</div>
    </div>
  );
};

const Motes: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 46 }).map((_, i) => {
        const x = ((i * 137.7 + t * 9) % 1920);
        const y = ((i * 211.3 - t * 7) % 1080 + 1080) % 1080;
        const r = 0.8 + (i % 5) * 0.35;
        const a = 0.10 + (i % 7) * 0.025;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: GOLD, opacity: a, boxShadow: `0 0 6px ${GOLD}66` }} />;
      })}
    </AbsoluteFill>
  );
};

const Sweep: React.FC = () => {
  const frame = useCurrentFrame();
  const x = ((frame * 5) % 2200) - 140;
  return (
    <div style={{ position: "absolute", left: x, top: 0, width: 180, height: 1080, background: "linear-gradient(90deg, transparent, rgba(201,162,39,0.04), transparent)", pointerEvents: "none" }} />
  );
};

const PaperDoc: React.FC<{ a: number }> = ({ a }) => {
  const [x, y] = at(-84, 42);
  return (
    <div style={{ position: "absolute", left: x + 40, top: y - 210, width: 250, opacity: a, transform: "rotate(-3deg)" }}>
      <div style={{ background: "#E9E2CC", padding: "22px 20px", boxShadow: "0 24px 50px rgba(0,0,0,0.6)", border: "1px solid rgba(120,100,60,0.55)" }}>
        <div style={{ fontFamily: FONT, fontSize: 19, fontWeight: 600, lineHeight: 1.35, color: "#26221A" }}>Attention Is All You Need.</div>
        <div style={{ fontFamily: BMONO, fontSize: 9, color: "#6B6350", marginTop: 8 }}>Vaswani et al. · 2017</div>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{ height: 1, background: "rgba(70,62,48,0.28)", marginTop: 8, width: `${92 - (i % 4) * 7}%` }} />
        ))}
      </div>
      <div style={{ fontFamily: BMONO, fontSize: 12, color: "rgba(239,227,200,0.65)", marginTop: 8 }}>8 人 · 15 页</div>
    </div>
  );
};

const PowerLines: React.FC<{ a: number; frame: number }> = ({ a, frame }) => {
  const A = at(110, 35);
  const points = [at(20, 50), at(-100, 40), at(78, 22)];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: a }}>
      {points.map((p, i) => {
        const d = `M${A[0]},${A[1]} Q${(A[0] + p[0]) / 2 + (i - 1) * 60},${(A[1] + p[1]) / 2 - 80} ${p[0]},${p[1]}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={i === 0 ? AMBER : CYAN} strokeWidth={2.4} strokeDasharray="7 10" strokeDashoffset={-frame * 1.6 - i * 20} opacity={0.75} />
            <circle cx={p[0]} cy={p[1]} r={4} fill={i === 0 ? AMBER : CYAN} />
          </g>
        );
      })}
    </svg>
  );
};

const LagRoutes: React.FC<{ a: number; frame: number }> = ({ a, frame }) => {
  const from = at(-98, 39);
  const rows: [string, [number, number], string][] = [
    ["法国", at(2, 46), "10.3"],
    ["韩国", at(128, 36), "9.6"],
    ["阿联酋", at(54, 24), "16.5"],
    ["加拿大", at(-106, 56), "17.5"],
    ["印度", at(78, 22), "23.2"],
  ];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: a }}>
      {rows.map(([name, p, lag]) => {
        const d = `M${from[0]},${from[1]} Q${(from[0] + p[0]) / 2},${Math.min(from[1], p[1]) - 70} ${p[0]},${p[1]}`;
        const off: Record<string, [number, number]> = {
          英国: [12, -34],
          法国: [-60, 34],
          阿联酋: [16, 6],
          加拿大: [-10, -34],
          印度: [14, 38],
          韩国: [12, -20],
        };
        const [ox, oy] = off[name] ?? [12, -10];
        return (
          <g key={name}>
            <path d={d} fill="none" stroke="rgba(239,227,200,0.45)" strokeWidth={1.4} strokeDasharray="4 8" strokeDashoffset={-frame * 0.5} />
            <circle cx={p[0]} cy={p[1]} r={4} fill={IVORY} />
            <text x={p[0] + ox} y={p[1] + oy} textAnchor={ox < 0 ? "end" : "start"} fontFamily={FONT} fontSize={20} fill={IVORY}>{`${name} ${lag}`}</text>
          </g>
        );
      })}
    </svg>
  );
};

const Nets: React.FC<{ a: number }> = ({ a }) => {
  const A = at(-60, 35);
  const C = at(120, 20);
  const centers = [
    { x: A[0], y: A[1], label: "闭源英文", color: AMBER },
    { x: C[0], y: C[1], label: "开源中文", color: CYAN },
  ];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: a }}>
      {centers.map(({ x: cx, y: cy, label, color }, ci) => {
        const pts = Array.from({ length: 12 }).map((_, i) => {
          const ang = (i / 12) * Math.PI * 2 + ci;
          const r = 60 + (i % 3) * 26;
          return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r] as [number, number];
        });
        return (
          <g key={label}>
            {pts.map((p, i) => (
              <g key={i}>
                <line x1={cx} y1={cy} x2={p[0]} y2={p[1]} stroke={`${color}55`} strokeWidth={1.2} />
                <circle cx={p[0]} cy={p[1]} r={3.2} fill={color} />
              </g>
            ))}
            <circle cx={cx} cy={cy} r={4} fill="#fff" />
            <text x={cx} y={cy + 120} textAnchor="middle" fontFamily={FONT} fontSize={24} fill={color}>{label}</text>
          </g>
        );
      })}
    </svg>
  );
};

export const WarMapVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = camAt(t);
  const dz = 1 + 0.012 * Math.sin(t * 0.55);
  const z = cam.z * dz;
  const fx = cam.x + 10 * Math.sin(t * 0.33);
  const fy = cam.y + 6 * Math.cos(t * 0.41);
  const tx = 960 - z * fx;
  const ty = 540 - z * fy;

  const current = LINES.reduce((cur, l) => (t >= l.t ? l.text : cur), "");
  const capA = ip(frame, [4, 16], [0, 1]) * (1 - ip(frame, [100.2 * fps, 101.0 * fps], [0, 1]));
  const titleP = ip(frame, [8.4 * fps, 9.6 * fps], [0, 1], EASE.heavyOut) * (1 - ip(frame, [14.2 * fps, 15.2 * fps], [0, 1]));
  const endP = ip(frame, [99 * fps, 100 * fps], [0, 1], EASE.heavyOut);

  const chapNo = CHAPS.reduce((n, t0, i) => (t >= t0 ? i + 1 : n), 1);

  return (
    <AbsoluteFill style={{ background: "#08090A" }}>
      <Audio src={staticFile("audio/bgm.m4a")} volume={0.9} />
      {SFX.map((s, i) => (
        <Cue key={i} f={s.f} src={s.src} v={s.v ?? 0.2} />
      ))}

      <AbsoluteFill style={{ background: `radial-gradient(1100px 800px at ${50 + Math.sin(t * 0.3) * 4}% ${48 + Math.cos(t * 0.25) * 3}%, rgba(30,52,42,0.38), rgba(8,9,10,0) 72%)` }} />

      <div style={{ position: "absolute", inset: 0, transform: `translate(${tx}px,${ty}px) scale(${z})`, transformOrigin: "0 0" }}>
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

        <DotGrid lon={-105} lat={34} n={37} color={AMBER} cols={8} label="365" sub="MODELS · 1 DOT = 10" a={show(t, 8.5, 18)} />
        <DotGrid lon={104} lat={30} n={25} color={CYAN} cols={8} label="248" sub="MODELS · 1 DOT = 10" a={show(t, 9, 18)} />

        <div style={{ position: "absolute", left: at(-92, 40)[0], top: at(-92, 40)[1], fontFamily: FONT, fontSize: 30, color: AMBER, opacity: show(t, 8.5, 18), transform: "translate(-50%,-50%)" }}>美国</div>
        <div style={{ position: "absolute", left: at(104, 30)[0], top: at(104, 30)[1] - 150, fontFamily: FONT, fontSize: 30, color: CYAN, opacity: show(t, 9, 18), transform: "translate(-50%,-50%)" }}>中国</div>

        <PaperDoc a={show(t, 18, 27)} />
        <PowerLines a={show(t, 37, 45)} frame={frame} />
        <LagRoutes a={show(t, 71, 79)} frame={frame} />
        <Nets a={show(t, 97, 104)} />

        <BarStack lon={-95} lat={40} n={8} color={AMBER} label="8.2 GW" a={show(t, 27, 37)} />
        <BarStack lon={108} lat={34} n={3} color={CYAN} label="3.1 GW" a={show(t, 28, 37)} />

        <DotGrid lon={-98} lat={38} n={41} color={AMBER} cols={9} label="41%" sub="TOP RESEARCHERS" a={show(t, 54, 61)} />
        <DotGrid lon={104} lat={33} n={34} color={CYAN} cols={8} label="34%" sub="TOP RESEARCHERS" a={show(t, 55, 61)} />

        <CoinStack lon={-100} lat={43} n={9} color={AMBER} label="$194B" a={show(t, 45.5, 54)} />
        <CoinStack lon={110} lat={33} n={1} color={CYAN} label="$14B" a={show(t, 46, 54)} />

        <GateRing a={show(t, 61, 71)} />

        <div style={{ position: "absolute", left: at(2, 46)[0], top: at(2, 46)[1], fontFamily: FONT, fontSize: 30, color: IVORY, opacity: show(t, 37, 45), transform: "translate(-50%,-50%)", background: "rgba(8,8,6,0.72)", padding: "4px 12px" }}>
          2.4× 电
        </div>

        <div style={{ position: "absolute", left: at(104, 35)[0] + 50, top: at(104, 35)[1] + 50, width: 150, opacity: show(t, 79, 87) }}>
          <div style={{ width: 120, height: 120, background: "rgba(8,14,20,0.9)", border: "1px solid rgba(111,227,255,0.45)", boxShadow: "0 0 30px rgba(111,227,255,0.2)", position: "relative" }}>
            <div style={{ position: "absolute", left: 58, top: -10, width: 2, height: 140, background: RED, boxShadow: `0 0 14px ${RED}` }} />
          </div>
          <div style={{ fontFamily: BMONO, fontSize: 12, color: "rgba(239,227,200,0.65)", marginTop: 8 }}>H100 · H200 · B200</div>
        </div>

        <div style={{ position: "absolute", left: at(70, 18)[0], top: at(70, 18)[1] - 30, width: 210, opacity: show(t, 91, 97) }}>
          <div style={{ background: "#E9E2CC", color: "#25221B", padding: "14px 16px", fontFamily: BMONO, fontSize: 12, boxShadow: "0 16px 30px rgba(0,0,0,0.5)" }}>
            DEEPSEEK-V3
            <br />
            TRAINING RUN
            <br />
            <span style={{ fontSize: 22, fontWeight: 700 }}>$5.576M</span>
          </div>
        </div>

        </div>

      <Motes />
      <Sweep />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 40%, rgba(0,0,0,0.72) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <svg width="100%" height="100%">
          <filter id="warGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#warGrain)" />
        </svg>
      </AbsoluteFill>

      <div style={{ position: "absolute", right: 92, bottom: 22, fontFamily: BMONO, fontSize: 12, letterSpacing: 1, color: "rgba(239,227,200,0.45)" }}>
        {SOURCES.reduce((cur, x) => (t >= x.t ? x.text : cur), SOURCES[0].text)}
      </div>
      <div style={{ position: "absolute", left: 68, top: 42, fontFamily: BMONO, fontSize: 17, letterSpacing: 3, color: "rgba(201,162,39,0.9)" }}>THE AI TABLE / 2026</div>
      <div style={{ position: "absolute", left: 68, top: 73, width: 120, height: 1, background: "rgba(201,162,39,0.45)" }} />
      <div style={{ position: "absolute", right: 92, top: 38, fontFamily: BMONO, fontSize: 22, letterSpacing: 3, color: "rgba(201,162,39,0.9)" }}>{String(chapNo).padStart(2, "0")} / 13</div>

      {capA > 0.01 ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, textAlign: "center", opacity: capA }}>
          <div style={{ display: "inline-block", padding: "10px 28px", background: "rgba(8,7,5,0.55)", fontFamily: FONT, fontSize: 56, color: IVORY, textShadow: "0 4px 16px rgba(0,0,0,0.8)", whiteSpace: "nowrap" }}>
            {current}
          </div>
        </div>
      ) : null}

      <div style={{ position: "absolute", left: 0, top: 600, width: 1150, height: 420, background: "linear-gradient(90deg, rgba(8,8,6,0.94), rgba(8,8,6,0) 78%)", opacity: titleP }} />
      <div style={{ position: "absolute", left: 110, top: 690, opacity: titleP, transform: `translateY(${(1 - titleP) * 16}px)` }}>
        <div style={{ width: 140, height: 1, background: "rgba(201,162,39,0.8)", marginBottom: 16 }} />
        <div style={{ fontFamily: FONT, fontSize: 96, fontWeight: 600, lineHeight: 1.15, color: GOLD, textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>AI 的牌桌</div>
        <div style={{ fontFamily: FONT, fontSize: 82, fontWeight: 600, lineHeight: 1.15, color: IVORY, textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>为什么只剩两个玩家？</div>
      </div>

      <div style={{ position: "absolute", left: 0, top: 590, width: 1200, height: 420, background: "linear-gradient(90deg, rgba(8,8,6,0.94), rgba(8,8,6,0) 80%)", opacity: endP }} />
      <div style={{ position: "absolute", left: 110, top: 660, opacity: endP }}>
        <div style={{ width: 140, height: 1, background: "rgba(201,162,39,0.8)", marginBottom: 16 }} />
        <div style={{ fontFamily: FONT, fontSize: 94, fontWeight: 600, lineHeight: 1.18, color: IVORY, textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>牌桌很大，</div>
        <div style={{ fontFamily: FONT, fontSize: 94, fontWeight: 600, lineHeight: 1.18, color: GOLD, textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>座位只有两个。</div>
      </div>
    </AbsoluteFill>
  );
};