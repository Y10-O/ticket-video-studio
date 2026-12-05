import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop, Stars } from "../lib/Stage";
import { Burst } from "../lib/Particles";
import { C, EASE, FONT } from "../theme";

const COL: Record<string, string> = { white: C.white, gold: C.gold, cyan: C.cyan, red: C.red, dim: C.dim };
const colorOf = (name: string) => COL[name] ?? name;
import { ip, RollingNumber } from "./ScenesA";

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- 14 人类证明 ---------------- */
export const HumanScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const date = scene.date ?? ["2026", "11月20日"];
  const num = scene.number ?? ["0", "12"];
  const cp = ip(frame, [3, 21], [0, 1]);
  const p1 = ip(frame, [12, 30], [0, 1]);
  const n = ip(frame, [21, 48], [0, 1], (t) => t);
  const p3 = ip(frame, [45, 63], [0, 1]);

  return (
    <AbsoluteFill>
      <Backdrop />
      <div
        style={{
          position: "absolute",
          left: 355,
          top: 300,
          width: 450,
          height: 372,
          borderRadius: 16,
          background: "rgba(10,14,28,0.92)",
          border: "1px solid rgba(62,72,98,0.8)",
          overflow: "hidden",
          opacity: cp,
          transform: `scale(${0.9 + 0.1 * cp})`,
          boxShadow: "0 0 40px rgba(60,70,100,0.2)",
        }}
      >
        <div style={{ height: 92, background: "#c4303a", padding: "24px 34px", boxSizing: "border-box" }}>
          <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 600, color: "#ffecE8" }}>{date[0]}</div>
        </div>
        <div style={{ padding: "28px 34px" }}>
          <div style={{ fontFamily: FONT, fontSize: 62, fontWeight: 600, color: C.white }}>{date[1]}</div>
          <div style={{ fontFamily: FONT, fontSize: 25, color: "#969cb0", marginTop: 28 }}>{scene.cal_note}</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 1056, top: 313, opacity: p1 }}>
        <div style={{ fontFamily: FONT, fontSize: 42, fontWeight: 600, color: C.white }}>{scene.name}</div>
        <div style={{ fontFamily: FONT, fontSize: 25, color: "#969cb0", marginTop: 14 }}>{scene.role}</div>
      </div>
      <div style={{ position: "absolute", left: 1056, top: 470, display: "flex", alignItems: "flex-end", gap: 10 }}>
        <RollingNumber from={num[0]} to={num[1]} p={n} size={140} color={C.gold} weight={700} />
        <div style={{ fontFamily: FONT, fontSize: 56, color: C.dim, paddingBottom: 16 }}>{scene.unit?.trim()}</div>
      </div>
      <Burst origin={[1150, 560]} start={50} count={22} color="#e8c07a" speed={190} life={0.9} />
      <div style={{ position: "absolute", left: 1056, top: 760, fontFamily: FONT, fontSize: 25, color: "#82889c", opacity: p3 }}>
        {scene.note}
      </div>
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 16 地球 ---------------- */
export const EarthScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const R = 1900;
  const CX = 960;
  const CY = 2250;
  return (
    <AbsoluteFill>
      <Backdrop axis />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="atmo" cx="50%" cy="50%" r="50%">
            <stop offset="86%" stopColor="rgba(38,86,160,0.22)" />
            <stop offset="100%" stopColor="rgba(38,86,160,0)" />
          </radialGradient>
        </defs>
        <circle cx={CX} cy={CY} r={R + 60} fill="url(#atmo)" />
        <circle cx={CX} cy={CY} r={R} fill="#03060d" />
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(132,190,248,0.72)" strokeWidth={2.4} style={{ filter: "drop-shadow(0 0 10px rgba(110,170,240,0.55))" }} />
        {Array.from({ length: 520 }).map((_, i) => {
          const ang = Math.PI + rand(i) * Math.PI;
          const rr = R * (0.90 + rand(i + 7) * 0.095);
          const x = CX + Math.cos(ang) * rr;
          const y = CY + Math.sin(ang) * rr;
          if (y > 1090) return null;
          const light = ip(frame, [10 + rand(i + 31) * 60, 22 + rand(i + 31) * 60], [0, 1]);
          const s = 1.2 + rand(i + 13) * 1.9;
          return <circle key={i} cx={x} cy={y} r={s} fill={`rgba(228,182,98,${0.86 * light})`} />;
        })}
      </svg>
      <div style={{ position: "absolute", right: 92, top: 46, fontFamily: FONT, fontSize: 42, color: C.gold }}>
        {scene.tr}
      </div>
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 17 结尾 ---------------- */
export const EndScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars: { ch: string; color: string }[] = [];
  (scene.heading ?? []).forEach(([text, color]: [string, string]) =>
    [...text].forEach((ch) => chars.push({ ch, color })),
  );
  const lineW = ip(frame, [24, 50], [0, 760]);
  return (
    <AbsoluteFill>
      <Backdrop />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          justifyContent: "center",
          whiteSpace: "pre",
        }}
      >
        {chars.map((c, i) => {
          const start = 4 + i * 1.4;
          const p = ip(frame, [start, start + 30], [0, 1]);
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontSize: 112,
                fontWeight: 600,
                letterSpacing: 5,
                color: colorOf(c.color),
                opacity: p,
                transform: `translateY(${(1 - p) * 24}px)`,
                filter: `blur(${(1 - p) * 6}px)`,
                textShadow: colorOf(c.color) === C.gold ? "0 0 34px rgba(198,156,96,0.6)" : "0 0 26px rgba(0,0,0,0.85)",
              }}
            >
              {c.ch}
            </span>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: lineW, height: 1, transform: "translate(-50%, 124px)", background: `linear-gradient(90deg, transparent, ${C.goldDim}, transparent)` }} />
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>{scene.tl}</div>
    </AbsoluteFill>
  );
};