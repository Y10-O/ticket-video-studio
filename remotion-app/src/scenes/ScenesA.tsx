import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Axis, Backdrop, Stars } from "../lib/Stage";
import { Burst, Embers } from "../lib/Particles";
import { Walker } from "../lib/Walker";
import { C, EASE, FONT } from "../theme";

const COL: Record<string, string> = { white: C.white, gold: C.gold, cyan: C.cyan, red: C.red, dim: C.dim, paper: "#e4e2dc" };
const colorOf = (name: string) => COL[name] ?? name;

export const ip = (
  f: number,
  input: number[],
  output: number[],
  easing: (t: number) => number = EASE.moveAndSettle,
) => interpolate(f, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

export const RollingNumber: React.FC<{
  from: string;
  to: string;
  p: number;
  size: number;
  color: string;
  weight?: number;
}> = ({ from, to, p, size, color, weight = 600 }) => {
  const e = EASE.moveAndSettle(Math.min(1, Math.max(0, p)));
  return (
    <div
      style={{
        position: "relative",
        width: Math.max(from.length, to.length) * size * 0.62,
        height: size * 1.18,
        overflow: "hidden",
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        color,
        lineHeight: 1.18,
        textAlign: "center",
      }}
    >
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-e * 100}%)` }}>
        {from}
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - e) * 100}%)` }}>
        {to}
      </div>
    </div>
  );
};

/* ---------------- 1 标题 ---------------- */
export const TitleScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars: { ch: string; color: string }[] = [];
  (scene.heading ?? []).forEach(([text, color]: [string, string]) =>
    [...text].forEach((ch) => chars.push({ ch, color })),
  );
  const roll = scene.roll ?? ["1859", "1889"];
  const lineW = ip(frame, [fps * 1.0, fps * 1.9], [0, 940]);
  const FX: string[] =
    scene.fx ?? ["ζ(s) = 0", "Re(s) = 1/2", "Σ 1/nˢ", "π(x) ~ x/log x", "ζ(1/2 + it)"];

  return (
    <AbsoluteFill>
      <Backdrop />
      {/* 背景公式碎片 */}
      {Array.from({ length: 16 }).map((_, i) => {
        const r = (n: number) => {
          const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
          return x - Math.floor(x);
        };
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: r(i) * 1800 + 40,
              top: r(i + 31) * 980 + 40,
              transform: `rotate(${(r(i + 7) - 0.5) * 26}deg)`,
              opacity: 0.04 + r(i + 13) * 0.035,
              fontFamily: FONT,
              fontSize: 24 + r(i + 17) * 16,
              color: "#d8ae6e",
              whiteSpace: "nowrap",
              filter: "blur(0.3px)",
            }}
          >
            {FX[i % FX.length]}
          </div>
        );
      })}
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
          const start = 6 + i * 1.3;
          const p = ip(frame, [start, start + 30], [0, 1]);
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontSize: 104,
                fontWeight: 600,
                letterSpacing: 5,
                color: colorOf(c.color),
                opacity: p,
                transform: `translateY(${(1 - p) * 26}px) translateX(${
                  p < 0.99 ? Math.sin(frame * 2.1 + i * 1.7) * 2.6 * (1 - p) : 0
                }px)`,
                filter: `blur(${(1 - p) * 7}px)`,
                textShadow:
                  colorOf(c.color) === C.gold
                    ? "0 0 34px rgba(198,156,96,0.6)"
                    : "0 0 26px rgba(0,0,0,0.85)",
              }}
            >
              {c.ch}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: lineW,
          height: 1,
          transform: "translate(-50%, 118px)",
          background: `linear-gradient(90deg, transparent, ${C.goldDim}, transparent)`,
        }}
      />
      <Burst origin={[960, 520]} start={20} count={34} color="#e8c07a" speed={260} life={1.0} />
      <div
        style={{
          position: "absolute",
          left: 92,
          top: 62,
          fontFamily: FONT,
          fontSize: 24,
          color: C.goldDim,
          letterSpacing: 1,
        }}
      >
        {scene.tl}
      </div>
      <div style={{ position: "absolute", right: 92, top: 46 }}>
        <RollingNumber
          from={roll[0]}
          to={roll[1]}
          p={ip(frame, [fps * 1.5, fps * 3.9], [0, 1], (t) => t)}
          size={42}
          color={C.gold}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 2 日期流 → 人影 ---------------- */
export const HookScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const mid = (scene.beats * 0.41796) * 0.46;
  const d = scene.date ?? { year: "2026年", month: "11月", day: "20日" };

  const yEnd = parseInt(String(d.year).replace(/\D/g, "")) || 2026;
  const mEnd = parseInt(String(d.month).replace(/\D/g, "")) || 11;
  const dEnd = parseInt(String(d.day).replace(/\D/g, "")) || 20;
  const years: string[] = [];
  for (let y = Math.max(1880, yEnd - 147); y < yEnd; y += 7) years.push(`${y}年`);
  years.push(`${yEnd}年`);
  const months = Array.from({ length: mEnd }, (_, i) => `${i + 1}月`);
  const days = Array.from({ length: dEnd }, (_, i) => `${i + 1}日`);

  if (t < mid) {
    const e = EASE.moveAndSettle(Math.min(1, t / (mid * 0.58)));
    const yPos = e * Math.max(0, years.length - 2);
    const mPos = e * Math.max(0, months.length - 2);
    const dPos = e * Math.max(0, days.length - 2);
    const Col: React.FC<{ vals: string[]; pos: number; x: number; color: string; center?: boolean }> = ({
      vals,
      pos,
      x,
      color,
      center,
    }) => {
      const base = Math.floor(pos);
      const frac = pos - base;
      return (
        <div
          style={{
            position: "absolute",
            left: x,
            top: H_ * 0.3 - 48,
            width: 260,
            height: 96 * 3,
            overflow: "hidden",
            textAlign: "center",
          }}
        >
          {[-1, 0, 1, 2, 3].map((k) => {
            const v = vals[base + k];
            if (!v) return null;
            return (
              <div
                key={k}
                style={{
                  position: "absolute",
                  top: (k + 1) * 96 - frac * 96,
                  width: "100%",
                  fontFamily: FONT,
                  fontSize: 58,
                  fontWeight: 600,
                  color: k === 1 ? color : "rgba(70,82,110,0.55)",
                  opacity: k === 1 ? 1 : 0.75,
                }}
              >
                {v}
              </div>
            );
          })}
        </div>
      );
    };
    const bp = ip(frame, [fps * mid * 0.5, fps * mid * 0.5 + 15], [0, 1]);
    return (
      <AbsoluteFill>
        <Backdrop />
        <Col vals={years} pos={yPos} x={430} color={C.goldLight} />
        <Col vals={months} pos={mPos} x={790} color={C.white} />
        <Col vals={days} pos={dPos} x={1050} color={C.white} />
        <div
          style={{
            position: "absolute",
            left: 430,
            top: 458,
            width: 900,
            height: 96,
            borderRadius: 10,
            border: `2px solid rgba(216,174,110,0.95)`,
            background: `rgba(216,174,110,${0.07 * bp})`,
            opacity: Math.max(bp, 1),
            boxShadow: `0 0 30px rgba(216,174,110,${0.35 * bp}), inset 0 0 24px rgba(216,174,110,${0.08 * bp})`,
            transform: "translateZ(0)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: H_ * 0.62,
            textAlign: "center",
            fontFamily: FONT,
            fontSize: 108,
            fontWeight: 700,
            letterSpacing: 3,
            color: C.white,
            opacity: ip(frame, [3, 20], [0, 1]),
          }}
        >
          {((scene.head ?? [["被", "white"], ["AI", "cyan"], ["，证明了？", "white"]]) as [
            string,
            string,
          ][]).map(([txt, c], i) => (
            <span
              key={i}
              style={{
                color: colorOf(c),
                textShadow:
                  colorOf(c) === C.cyan ? "0 0 30px rgba(126,216,233,0.6)" : undefined,
              }}
            >
              {txt}
            </span>
          ))}
        </div>
      </AbsoluteFill>
    );
  }

  const lt = t - mid;
  const walk = Math.floor(lt * 6) % 2;
  return (
    <AbsoluteFill>
      <Backdrop axis={false} />
      <Stars count={180} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 4 }).map((_, k) => {
          const y0 = H_ * 0.56 + (k - 1.5) * 24;
          const pts: string[] = [];
          for (let i = 0; i <= 60; i++) {
            const u = i / 60;
            const x = 700 + u * 1100;
            const y =
              y0 +
              Math.sin(u * 9 - t * 3.1 + k * 1.3) * 26 * (0.55 + 0.45 * u) +
              Math.sin(u * 3.7 + t * 1.6 + k) * 9;
            pts.push(`${x},${y}`);
          }
          return (
            <polyline
              key={k}
              points={pts.join(" ")}
              fill="none"
              stroke={C.cyan}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={0.35 + 0.15 * k}
              style={{ filter: "drop-shadow(0 0 6px rgba(126,216,233,0.65))" }}
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 528 + lt * 58,
          top: H_ * 0.56 - 122 - 210,
          opacity: Math.min(1, lt * 4),
        }}
      >
        <Walker phase={lt * 7.2} scale={1.45} />
      </div>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Burst
          key={k}
          origin={[560 + k * 34 + lt * 20, H_ * 0.56 + 118]}
          start={Math.floor(mid * 30) + k * 13}
          count={6}
          color="#7ed8e9"
          speed={72}
          life={0.65}
          gravity={120}
        />
      ))}
      <Embers start={Math.floor(mid * 30)} count={18} color="#7ed8e9" height={H_} width={1920} />
      <div
        style={{
          position: "absolute",
          left: 1460,
          top: 300,
          fontFamily: FONT,
          fontSize: 34,
          color: C.cyan,
          opacity: Math.min(1, Math.max(0, (lt - 0.4) * 3)),
        }}
      >
        {((scene.tag ?? [["AI", "cyan"], [" 跑在了前面", "dim"]]) as [string, string][]).map(
          ([txt, c], i) => (
            <span key={i} style={{ color: colorOf(c), fontSize: c === "dim" ? 28 : 34 }}>
              {txt}
            </span>
          ),
        )}
      </div>
    </AbsoluteFill>
  );
};

const H_ = 1080;

/* ---------------- 3 论文 ---------------- */
export const PapersScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pg = scene.pages ?? ["7", "8"];
  return (
    <AbsoluteFill>
      <Backdrop />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%,-50%)",
          perspective: 2200,
          width: 700,
          height: 620,
        }}
      >
        {Array.from({ length: 8 }).map((_, i) => {
          const p = ip(frame, [6 + i * 2.2, 24 + i * 2.2], [0, 1], EASE.moveAndSettle);
          const spread = i - 3.5;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 430,
                height: 570,
                marginLeft: -215,
                marginTop: -285,
                transform: `translateX(${spread * 46 * p}px) translateY(${spread * -7 * p}px)
                            rotateZ(${(-7 + i * 2) * p}deg) rotateY(${-8 + i * 2.3}deg)`,
                transformOrigin: "center",
                opacity: Math.min(1, p * 1.6),
                background: "linear-gradient(180deg,#ded3b8,#d2c6a8)",
                borderRadius: 2,
                boxShadow: "0 14px 30px rgba(0,0,0,0.55)",
                padding: "34px 30px",
                boxSizing: "border-box",
                fontFamily: FONT,
                color: "rgba(64,56,44,0.85)",
              }}
            >
              <div style={{ fontSize: 16, textAlign: "center", lineHeight: 1.55 }}>
                {scene.caption ?? "Ueber die Anzahl der Primzahlen unter einer gegebenen Grösse."}
                {scene.byline ? (
                  <>
                    <br />
                    <span style={{ fontSize: 12, opacity: 0.7 }}>{scene.byline}</span>
                  </>
                ) : null}
              </div>
              {Array.from({ length: 18 }).map((_, k) => (
                <div
                  key={k}
                  style={{
                    marginTop: 9,
                    height: 1,
                    background: "rgba(96,84,64,0.35)",
                    width: `${88 - (k % 5) * 6}%`,
                  }}
                />
              ))}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", right: 92, top: 46, display: "flex", alignItems: "center", gap: 6 }}>
        <RollingNumber
          from={pg[0]}
          to={pg[1]}
          p={ip(frame, [fps * 2.9, fps * 3.8], [0, 1], (t) => t)}
          size={42}
          color={C.gold}
        />
        <span style={{ fontFamily: FONT, fontSize: 26, color: C.goldDim }}>页</span>
      </div>
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 4 素数网格 ---------------- */
const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};
const PRIMES = new Set(Array.from({ length: 1300 }, (_, i) => i + 2).filter(isPrime));

export const PrimesScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const COLS = 16;
  const CW = 92;
  const CH = 72;
  const scroll = (t * 34) % CH;
  return (
    <AbsoluteFill>
      <Backdrop />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%,-50%)",
          width: COLS * CW,
          height: 14 * CH,
          overflow: "hidden",
          maskImage: "radial-gradient(ellipse at 50% 50%, #000 45%, transparent 82%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, #000 45%, transparent 82%)",
        }}
      >
        <div style={{ transform: `translateY(${-scroll}px)` }}>
          {Array.from({ length: 20 }).map((_, r) => (
            <div key={r} style={{ display: "flex" }}>
              {Array.from({ length: COLS }).map((_, c) => {
                const v = 2 + r * COLS + c;
                const prime = PRIMES.has(v);
                return (
                  <div
                    key={c}
                    style={{
                      width: CW,
                      height: CH,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: FONT,
                      fontSize: 30,
                      fontWeight: 500,
                      color: prime ? "rgba(240,211,156,0.92)" : "rgba(120,132,160,0.30)",
                      textShadow: prime ? "0 0 14px rgba(216,174,110,0.45)" : "none",
                    }}
                  >
                    {v}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, transparent ${50 + Math.sin(t * 1.2) * 12}%, rgba(126,216,233,0.06) 50%, transparent ${
            50 - Math.sin(t * 1.2) * 12
          }%)`,
        }}
      />
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
    </AbsoluteFill>
  );
};