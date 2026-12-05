import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop, Stars } from "../lib/Stage";
import { Burst } from "../lib/Particles";
import { C, EASE, FONT, MONO } from "../theme";
import { ip, RollingNumber } from "./ScenesA";

const COL: Record<string, string> = {
  white: C.white,
  gold: C.gold,
  cyan: C.cyan,
  red: C.red,
  dim: C.dim,
  paper: "#e4e2dc",
};
const colorOf = (name: string) => COL[name] ?? name;

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Corner: React.FC<{ color?: string; size?: number; width?: number; height?: number }> = ({
  color = C.goldDim,
  size = 18,
  width = 620,
  height = 420,
}) => (
  <>
    {[
      [0, 0, 1, 1],
      [width, 0, -1, 1],
      [0, height, 1, -1],
      [width, height, -1, -1],
    ].map(([x, y, sx, sy], i) => (
      <React.Fragment key={i}>
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: size,
            height: 2,
            background: color,
            transform: `translateX(${sx === 1 ? 0 : -size}px)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 2,
            height: size,
            background: color,
            transform: `translateY(${sy === 1 ? 0 : -size}px)`,
          }}
        />
      </React.Fragment>
    ))}
  </>
);

/* ---------------- 算力指数曲线 ---------------- */
export const ScalingScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = ip(frame, [10, durationInFrames * 0.74], [0, 1], EASE.moveAndSettle);

  const x0 = 320, x1 = 1660, y0 = 200, y1 = 790;
  const expMin = 17, expMax = 28;
  const Y = (exp: number) => y1 - ((exp - expMin) / (expMax - expMin)) * (y1 - y0);
  const X = (year: number) => x0 + ((year - 2012) / 14) * (x1 - x0);
  const E = (year: number) => 17.6 + (year - 2012) * 0.72;

  const samples: string[] = [];
  for (let year = 2012; year <= 2026.0001; year += 0.2) {
    samples.push(`${samples.length === 0 ? "M" : "L"}${X(year).toFixed(1)},${Y(E(year)).toFixed(1)}`);
  }
  const path = samples.join(" ");
  const headYear = 2012 + p * 14;
  const hx = X(headYear);
  const hy = Y(E(headYear));

  const sup = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
  const pow = (n: number) => String(n).split("").map((d) => sup[Number(d)]).join("");

  const marks = [
    { y: 2012, label: "AlexNet" },
    { y: 2017, label: "Transformer" },
    { y: 2020, label: "GPT-3" },
    { y: 2026, label: "前沿模型" },
  ];

  return (
    <AbsoluteFill>
      <Backdrop axis={false} />
      <AbsoluteFill style={{ background: "radial-gradient(900px 600px at 62% 52%, rgba(38,58,104,0.22), rgba(4,6,12,0) 72%)" }} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="scalStroke" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor={C.goldDim} />
            <stop offset="55%" stopColor={C.gold} />
            <stop offset="100%" stopColor={C.goldLight} />
          </linearGradient>
          <clipPath id="scalRev">
            <rect x={x0 - 20} y={y0 - 40} width={(x1 - x0 + 40) * p} height={y1 - y0 + 80} />
          </clipPath>
          <filter id="scalGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        {/* 横向对数刻度 */}
        {[18, 20, 22, 24, 26, 28].map((e) => (
          <g key={e}>
            <line x1={x0} y1={Y(e)} x2={x1} y2={Y(e)} stroke="rgba(110,130,170,0.12)" />
            <text x={x0 - 18} y={Y(e) + 7} textAnchor="end" fontFamily={MONO} fontSize={21} fill="rgba(130,146,178,0.7)">
              10{pow(e)}
            </text>
          </g>
        ))}
        {[2012, 2015, 2018, 2021, 2024, 2026].map((yr) => (
          <g key={yr}>
            <line x1={X(yr)} y1={y0} x2={X(yr)} y2={y1} stroke="rgba(110,130,170,0.07)" />
            <text x={X(yr)} y={y1 + 40} textAnchor="middle" fontFamily={MONO} fontSize={21} fill="rgba(130,146,178,0.75)">
              {yr}
            </text>
          </g>
        ))}

        {/* 曲线 */}
        <path d={path} fill="none" stroke="rgba(224,180,110,0.42)" strokeWidth={14} filter="url(#scalGlow)" clipPath="url(#scalRev)" />
        <path d={path} fill="none" stroke="url(#scalStroke)" strokeWidth={3.2} strokeLinecap="round" clipPath="url(#scalRev)" />

        {/* 2026 标记 */}
        <line x1={X(2026)} y1={y0} x2={X(2026)} y2={y1} stroke="rgba(216,174,110,0.5)" strokeDasharray="5 8" />
        <text x={X(2026) - 12} y={y0 - 10} textAnchor="end" fontFamily={FONT} fontSize={24} fill={C.gold}>
          2026
        </text>

        {/* 头部光点 */}
        {p > 0.02 && (
          <>
            <circle cx={hx} cy={hy} r={22} fill="rgba(240,211,156,0.14)" />
            <circle cx={hx} cy={hy} r={9} fill="rgba(240,211,156,0.32)" />
            <circle cx={hx} cy={hy} r={4.5} fill="#fff8e8" />
          </>
        )}

        {/* 节点标注 */}
        {marks.map((m, i) => {
          const op = ip(frame, [18 + i * 6, 34 + i * 6], [0, 1]);
          if (op <= 0.01) return null;
          const mx = X(m.y);
          const my = Y(E(m.y));
          const right = m.y >= 2020;
          return (
            <g key={m.y} opacity={op}>
              <circle cx={mx} cy={my} r={3.4} fill={m.y === 2026 ? "rgba(255,244,222,0.95)" : "rgba(216,174,110,0.8)"} />
              <text
                x={right ? mx + 18 : mx - 14}
                y={my + (right ? -6 : -20)}
                textAnchor={right ? "start" : "end"}
                fontFamily={FONT}
                fontSize={23}
                fill="rgba(230,220,198,0.8)"
              >
                {m.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
      <div style={{ position: "absolute", right: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.note}
      </div>
      <div style={{ position: "absolute", right: 92, top: 112, fontFamily: FONT, fontSize: 46, color: C.gold }}>
        {scene.tr}
      </div>
      <div style={{ position: "absolute", left: 96, top: 560, fontFamily: FONT, fontSize: 22, color: "rgba(120,134,164,0.8)", writingMode: "vertical-rl", letterSpacing: 3 }}>
        前沿训练算力（FLOP）
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 算力设施：两座第一 ---------------- */
export const ComputeScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cp = ip(frame, [3, 20], [0, 1]);
  const lp = ip(frame, [10, 36], [0, 1], (t) => t);
  const rp = ip(frame, [18, 44], [0, 1], (t) => t);
  const left = scene.left ?? ["美国", "5,427", "座数据中心", "全球第一"];
  const right = scene.right ?? ["中国", "85", "台公共 AI 超算", "全球第一"];

  const Panel: React.FC<{ data: string[]; x: number; color: string; p: number }> = ({ data, x, color, p }) => (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 252,
        width: 620,
        height: 430,
        borderRadius: 14,
        background: "rgba(8,12,24,0.86)",
        border: `1px solid ${color}55`,
        boxShadow: `0 0 50px ${color}18, inset 0 1px 0 rgba(255,255,255,0.05)`,
        opacity: cp,
        transform: `translateY(${(1 - cp) * 20}px)`,
      }}
    >
      <Corner color={`${color}66`} width={620} height={430} />
      <div style={{ position: "absolute", left: 44, top: 36, fontFamily: FONT, fontSize: 38, color: C.white }}>
        {data[0]}
      </div>
      <div style={{ position: "absolute", left: 40, top: 96 }}>
        <RollingNumber from="0" to={data[1]} p={p} size={148} color={color} weight={700} />
      </div>
      <div style={{ position: "absolute", left: 46, top: 290, fontFamily: FONT, fontSize: 30, color: "rgba(196,204,222,0.86)" }}>
        {data[2]}
      </div>
      <div
        style={{
          position: "absolute",
          left: 44,
          top: 350,
          padding: "8px 18px",
          borderRadius: 6,
          border: `1px solid ${color}66`,
          background: `${color}12`,
          fontFamily: FONT,
          fontSize: 22,
          color,
        }}
      >
        {data[3]}
      </div>
    </div>
  );

  return (
    <AbsoluteFill>
      <Backdrop />
      {/* 机柜网格 */}
      <AbsoluteFill
        style={{
          opacity: 0.5,
          maskImage: "radial-gradient(ellipse at 50% 60%, #000 35%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 60%, #000 35%, transparent 80%)",
        }}
      >
        {Array.from({ length: 26 * 15 }).map((_, i) => {
          const r = Math.floor(i / 26);
          const c = i % 26;
          const lit = rand(i + 13) > 0.86;
          const blink = lit && Math.floor(frame / 12 + rand(i) * 9) % 3 === 0;
          const col = c < 13 ? C.gold : C.cyan;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 26 + c * 72,
                top: 30 + r * 70,
                width: 52,
                height: 48,
                borderRadius: 3,
                border: "1px solid rgba(94,110,146,0.18)",
                background: "rgba(14,20,38,0.6)",
              }}
            >
              {lit && (
                <div
                  style={{
                    position: "absolute",
                    left: 8,
                    top: 10,
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: col,
                    opacity: blink ? 0.35 : 0.9,
                    boxShadow: `0 0 8px ${col}`,
                  }}
                />
              )}
              {lit && (
                <div
                  style={{
                    position: "absolute",
                    right: 8,
                    bottom: 10,
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background: col,
                    opacity: blink ? 0.85 : 0.3,
                  }}
                />
              )}
            </div>
          );
        })}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: "radial-gradient(1100px 700px at 50% 55%, rgba(4,6,12,0) 20%, rgba(4,6,12,0.86) 82%)" }} />

      <Panel data={left} x={180} color={C.gold} p={lp} />
      <Panel data={right} x={1120} color={C.cyan} p={rp} />

      <div
        style={{
          position: "absolute",
          left: 930,
          top: 330,
          width: 60,
          height: 260,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT,
          fontSize: 24,
          color: "rgba(140,152,180,0.7)",
          opacity: cp,
        }}
      >
        <div style={{ position: "absolute", left: 29, top: 0, bottom: 0, width: 1, background: "linear-gradient(180deg, transparent, rgba(216,174,110,0.4), transparent)" }} />
      </div>

      <Burst origin={[490, 400]} start={16} count={24} color="#e8c07a" speed={180} life={0.9} />
      <Burst origin={[1430, 400]} start={24} count={24} color="#7ed8e9" speed={180} life={0.9} />

      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
      <div style={{ position: "absolute", right: 92, top: 62, fontFamily: FONT, fontSize: 42, color: C.gold }}>
        {scene.tr}
      </div>
      <div style={{ position: "absolute", right: 92, bottom: 178, fontFamily: FONT, fontSize: 22, color: "rgba(120,134,164,0.8)" }}>
        {scene.note}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 电力 ---------------- */
export const PowerScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / 30;
  const p = ip(frame, [6, 34], [0, 1], EASE.moveAndSettle);
  const barP = ip(frame, [14, 44], [0, 1], EASE.moveAndSettle);

  const nodes = Array.from({ length: 34 }).map((_, i) => ({
    x: 120 + rand(i + 5) * 1680,
    y: 640 + rand(i + 41) * 330,
  }));
  const edges = Array.from({ length: 46 }).map((_, i) => {
    const a = nodes[Math.floor(rand(i + 71) * nodes.length)];
    const b = nodes[Math.floor(rand(i + 131) * nodes.length)];
    return { a, b, d: 0.5 + rand(i + 17) * 1.2 };
  });

  return (
    <AbsoluteFill>
      <Backdrop axis={false} />
      <AbsoluteFill style={{ background: "radial-gradient(800px 600px at 24% 40%, rgba(36,54,96,0.28), rgba(4,6,12,0) 70%)" }} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {edges.map((e, i) => (
          <line
            key={i}
            x1={e.a.x}
            y1={e.a.y}
            x2={e.b.x}
            y2={e.b.y}
            stroke={i % 3 === 0 ? "rgba(126,216,233,0.22)" : "rgba(216,174,110,0.18)"}
            strokeWidth={1.4}
          />
        ))}
        {nodes.map((n, i) => (
          <circle
            key={i}
            cx={n.x}
            cy={n.y}
            r={1.8 + rand(i + 91) * 2.2}
            fill={rand(i + 7) > 0.5 ? C.cyan : C.gold}
            opacity={0.35 + 0.4 * Math.abs(Math.sin(t * 1.6 + i))}
          />
        ))}
        {/* 电流脉冲 */}
        {edges.slice(0, 18).map((e, i) => {
          const u = (t * (0.35 + rand(i + 3) * 0.5) + rand(i + 61)) % 1;
          const x = e.a.x + (e.b.x - e.a.x) * u;
          const y = e.a.y + (e.b.y - e.a.y) * u;
          return <circle key={i} cx={x} cy={y} r={2.4} fill="#bfe9f2" opacity={0.7} />;
        })}
      </svg>

      <div style={{ position: "absolute", left: 150, top: 240, fontFamily: FONT, fontSize: 210, fontWeight: 700, color: C.gold, lineHeight: 1, opacity: p, textShadow: "0 0 60px rgba(216,174,110,0.35)" }}>
        {scene.big ?? "2.4×"}
      </div>
      <div style={{ position: "absolute", left: 162, top: 470, fontFamily: FONT, fontSize: 36, color: C.white, opacity: p }}>
        {scene.bigLabel ?? "中国发电量 / 美国"}
      </div>
      <div style={{ position: "absolute", left: 162, top: 530, width: 560, height: 1, background: "linear-gradient(90deg, rgba(216,174,110,0.7), transparent)", opacity: p }} />
      <div style={{ position: "absolute", left: 162, top: 580, fontFamily: FONT, fontSize: 32, color: "rgba(212,220,236,0.92)", opacity: p }}>
        {scene.side ?? "中国数据中心用电 485 TWh"}
      </div>
      <div style={{ position: "absolute", left: 162, top: 632, fontFamily: FONT, fontSize: 26, color: "rgba(130,142,168,0.9)", opacity: p }}>
        {scene.sideNote ?? "≈ 法国全国一年的用电量"}
      </div>

      {/* 柱状对比 */}
      <div style={{ position: "absolute", left: 1300, top: 210, fontFamily: FONT, fontSize: 22, color: "rgba(120,134,164,0.85)", opacity: p }}>
        发电量 · 相对值
      </div>
      {[
        { x: 1360, h: 180, label: "美国", color: "rgba(196,206,226,0.78)", v: "1.0×" },
        { x: 1540, h: 432, label: "中国", color: C.cyan, v: "2.4×" },
      ].map((b, i) => (
        <div key={b.label}>
          <div
            style={{
              position: "absolute",
              left: b.x,
              top: 760 - b.h * barP,
              width: 110,
              height: b.h * barP,
              borderRadius: "4px 4px 0 0",
              background: `linear-gradient(180deg, ${b.color}, ${b.color}33)`,
              boxShadow: `0 0 26px ${b.color}33`,
            }}
          />
          <div style={{ position: "absolute", left: b.x - 10, top: 780, width: 130, textAlign: "center", fontFamily: FONT, fontSize: 24, color: "rgba(190,200,220,0.9)", opacity: p }}>
            {b.label}
          </div>
          <div style={{ position: "absolute", left: b.x - 10, top: 760 - b.h - 34, width: 130, textAlign: "center", fontFamily: FONT, fontSize: 24, color: b.color, opacity: p }}>
            {b.v}
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 1330, top: 760, width: 340, height: 1, background: "rgba(140,152,180,0.4)" }} />

      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
      <div style={{ position: "absolute", right: 92, top: 62, fontFamily: FONT, fontSize: 42, color: C.gold }}>
        {scene.tr}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 通用条形对比 ---------------- */
export const BarsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const items: [string, number, string, string][] = scene.items ?? [];
  const max = scene.max ?? Math.max(...items.map((x) => x[1]), 1);
  const n = items.length;
  const top = 540 - n * 54;
  const x0 = 560;
  const axisW = 1080;
  const unit = scene.unit ?? "";
  const noteP = ip(frame, [durationInFrames * 0.55, durationInFrames * 0.75], [0, 1]);

  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{ background: "radial-gradient(1000px 700px at 55% 50%, rgba(30,42,80,0.22), rgba(4,6,12,0) 75%)" }} />

      {/* 刻度 */}
      {[0, 0.25, 0.5, 0.75, 1].map((u) => (
        <React.Fragment key={u}>
          <div style={{ position: "absolute", left: x0 + u * axisW, top: top - 40, height: n * 108 + 30, width: 1, background: "rgba(110,130,170,0.10)" }} />
          <div style={{ position: "absolute", left: x0 + u * axisW - 20, top: top + n * 108 + 4, width: 40, textAlign: "center", fontFamily: MONO, fontSize: 18, color: "rgba(110,126,160,0.6)" }}>
            {Math.round(max * u)}
          </div>
        </React.Fragment>
      ))}

      {items.map(([label, value, display, colorName], i) => {
        const d = 8 + i * 5;
        const p = ip(frame, [d, d + 26], [0, 1], EASE.moveAndSettle);
        const w = Math.max(2, (value / max) * axisW * p);
        const col = colorOf(colorName);
        const y = top + i * 108;
        return (
          <React.Fragment key={label}>
            <div style={{ position: "absolute", left: 300, top: y + 16, width: 220, textAlign: "right", fontFamily: FONT, fontSize: 34, color: "rgba(214,220,234,0.95)", opacity: p }}>
              {label}
            </div>
            <div style={{ position: "absolute", left: x0, top: y, width: axisW, height: 64, borderRadius: 4, background: "rgba(120,134,164,0.05)" }} />
            <div
              style={{
                position: "absolute",
                left: x0,
                top: y,
                width: w,
                height: 64,
                borderRadius: 4,
                background: `linear-gradient(90deg, ${col}55, ${col})`,
                boxShadow: `0 0 26px ${col}44`,
              }}
            />
            <div style={{ position: "absolute", left: x0 + w + 22, top: y + 10, fontFamily: MONO, fontSize: 34, fontWeight: 600, color: col, opacity: Math.min(1, p * 1.4) }}>
              {display}
              {unit}
            </div>
            {i === 0 && p > 0.4 && <Burst origin={[x0 + w, y + 32]} start={d + 20} count={14} color={col} speed={130} life={0.6} />}
          </React.Fragment>
        );
      })}

      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
      <div style={{ position: "absolute", right: 92, top: 62, fontFamily: FONT, fontSize: 42, color: C.gold }}>
        {scene.tr}
      </div>
      <div style={{ position: "absolute", left: 300, top: top + n * 108 + 46, fontFamily: FONT, fontSize: 21, color: "rgba(120,134,164,0.85)", opacity: noteP }}>
        {scene.note}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 语言 / 市场 ---------------- */
export const MarketScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / 30;
  const p = ip(frame, [4, 28], [0, 1]);
  const left = scene.left ?? ["中文", "14亿", "母语 + 第二语言"];
  const right = scene.right ?? ["英文", "15亿", "全球通用语"];

  const Sphere: React.FC<{ cx: number; cy: number; r: number; color: string; seed: number; count: number }> = ({
    cx,
    cy,
    r,
    color,
    seed,
    count,
  }) => (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="rgba(8,12,24,0.5)" stroke={`${color}55`} strokeWidth={1.6} />
      <circle cx={cx} cy={cy} r={r + 22} fill="none" stroke={`${color}18`} strokeWidth={1} />
      {Array.from({ length: count }).map((_, i) => {
        const a = rand(i + seed) * Math.PI * 2 + t * (0.06 + rand(i + seed + 3) * 0.05);
        const rr = Math.sqrt(rand(i + seed + 7)) * r * 0.94;
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr * 0.96;
        const tw = 0.25 + 0.65 * Math.abs(Math.sin(t * 1.2 + rand(i + seed + 11) * 6));
        return <circle key={i} cx={x} cy={y} r={1 + rand(i + seed + 19) * 2.1} fill={color} opacity={tw * p} />;
      })}
    </g>
  );

  return (
    <AbsoluteFill>
      <Backdrop axis={false} />
      <Stars count={140} opacity={0.7} />
      <AbsoluteFill style={{ background: "radial-gradient(900px 640px at 50% 50%, rgba(30,42,80,0.18), rgba(4,6,12,0) 74%)" }} />

      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <line x1={840} y1={520} x2={1080} y2={520} stroke="rgba(150,166,200,0.25)" strokeDasharray="4 10" />
        <Sphere cx={600} cy={520} r={214} color={C.cyan} seed={11} count={240} />
        <Sphere cx={1320} cy={520} r={214} color={C.gold} seed={71} count={240} />
      </svg>

      <div style={{ position: "absolute", left: 600 - 220, top: 196, width: 440, textAlign: "center", fontFamily: FONT, fontSize: 44, color: C.cyan, opacity: p }}>
        {left[0]}
      </div>
      <div style={{ position: "absolute", left: 600 - 220, top: 746, width: 440, textAlign: "center", fontFamily: FONT, fontSize: 96, fontWeight: 700, color: C.white, opacity: p, textShadow: "0 0 34px rgba(0,0,0,0.8)" }}>
        {left[1]}
      </div>
      <div style={{ position: "absolute", left: 600 - 220, top: 878, width: 440, textAlign: "center", fontFamily: FONT, fontSize: 24, color: "rgba(140,154,182,0.9)", opacity: p }}>
        {left[2]}
      </div>

      <div style={{ position: "absolute", left: 1320 - 220, top: 196, width: 440, textAlign: "center", fontFamily: FONT, fontSize: 44, color: C.gold, opacity: p }}>
        {right[0]}
      </div>
      <div style={{ position: "absolute", left: 1320 - 220, top: 746, width: 440, textAlign: "center", fontFamily: FONT, fontSize: 96, fontWeight: 700, color: C.white, opacity: p, textShadow: "0 0 34px rgba(0,0,0,0.8)" }}>
        {right[1]}
      </div>
      <div style={{ position: "absolute", left: 1320 - 220, top: 878, width: 440, textAlign: "center", fontFamily: FONT, fontSize: 24, color: "rgba(140,154,182,0.9)", opacity: p }}>
        {right[2]}
      </div>

      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
      <div style={{ position: "absolute", right: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.note}
      </div>
      <div style={{ position: "absolute", right: 92, top: 112, fontFamily: FONT, fontSize: 42, color: C.gold }}>
        {scene.tr}
      </div>
      <Burst origin={[600, 520]} start={12} count={22} color="#7ed8e9" speed={200} life={0.9} />
      <Burst origin={[1320, 520]} start={20} count={22} color="#e8c07a" speed={200} life={0.9} />
    </AbsoluteFill>
  );
};