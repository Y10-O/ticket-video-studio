import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "../lib/Stage";
import { Burst } from "../lib/Particles";
import { C, EASE, FONT, MONO } from "../theme";
import { ip } from "./ScenesA";

/* ---------------- 9 定理崩塌：卡片墙红色蔓延 ---------------- */
const COLS = 16;
const ROWS = 16;
const CW = 108;
const CH = 62;
const GAP = 6;

export const CollapseScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const enter = ip(frame, [0, 14], [0, 1]);
  const spreadCol = COLS * (1 - ip(frame, [12, 50], [0, 1], EASE.moveAndSettle));
  const scroll = t * 26 - 80;

  return (
    <AbsoluteFill style={{ background: "#04060c", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(900px 620px at 50% 96%, rgba(64,12,18,0.6), rgba(4,6,12,0) 72%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: `translate(-50%,-50%) translateY(${scroll}px)`,
          display: "grid",
          gridTemplateColumns: `repeat(${COLS}, ${CW}px)`,
          gap: GAP,
          opacity: enter,
        }}
      >
        {Array.from({ length: COLS * ROWS }).map((_, i) => {
          const ci = i % COLS;
          const red = ci >= spreadCol ? 1 : 0;
          return (
            <div
              key={i}
              style={{
                width: CW,
                height: CH,
                borderRadius: 5,
                background: `rgba(${18 + 46 * red},${24 - 10 * red},${44 - 24 * red},${0.88 + 0.06 * red})`,
                border: `1px solid rgba(${54 + 114 * red},${66 - 18 * red},${96 - 38 * red},0.78)`,
                boxShadow: red ? "0 0 12px rgba(190,60,70,0.18)" : "none",
                padding: "6px 7px",
                boxSizing: "border-box",
                overflow: "hidden",
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600, color: red ? "rgba(226,132,132,0.92)" : "rgba(128,140,168,0.85)", fontFamily: FONT }}>
                {`${scene.card_prefix ?? "定理"} ${1000 + ((i * 37) % 9000)}`}
              </div>
              <div style={{ fontSize: 11, color: red ? "rgba(200,110,110,0.75)" : "rgba(110,120,148,0.7)", fontFamily: FONT }}>
                {scene.card_note ?? "前提：黎曼猜想"}
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: (1920 - (COLS * (CW + GAP) - GAP)) / 2 + spreadCol * (CW + GAP) - 34,
          top: 0,
          bottom: 0,
          width: 68,
          background:
            "linear-gradient(90deg, rgba(255,120,90,0) 0%, rgba(255,130,95,0.22) 50%, rgba(255,120,90,0) 100%)",
          filter: "blur(18px)",
          opacity: spreadCol > 0.2 && spreadCol < COLS - 0.2 ? 1 : 0,
        }}
      />
      <div style={{ position: "absolute", left: 70, top: 46, padding: "10px 18px", borderRadius: 8, background: "rgba(3,4,8,0.92)", border: "1px solid rgba(80,88,112,0.45)", fontFamily: FONT, fontSize: 24, color: C.goldDim, zIndex: 20 }}>
        {scene.tl}
      </div>
      <div style={{ position: "absolute", right: 70, top: 36, padding: "8px 18px", borderRadius: 8, background: "rgba(3,4,8,0.92)", border: "1px solid rgba(80,88,112,0.45)", fontFamily: FONT, fontSize: 42, color: C.gold, zIndex: 20 }}>
        {scene.tr}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 11 新闻 ---------------- */
export const NewsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cw = 1320, ch = 470;
  const x = (1920 - cw) / 2, y = 270;
  const map: Record<string, string> = { gold: C.goldDim, white: C.white, paper: "#e4e2dc", dim: "#82889c", cyan: C.cyan };
  const weights: Record<number, number> = { 26: 500, 44: 600, 37: 400, 23: 400 };
  const rows: [string, number, string, number, number][] = scene.rows ?? [];
  const cp = ip(frame, [3, 21], [0, 1]);

  return (
    <AbsoluteFill>
      <Backdrop />
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: cw,
          height: ch,
          borderRadius: 18,
          background: "rgba(11,14,26,0.92)",
          border: "2px solid rgba(96,84,62,0.84)",
          boxShadow: "0 0 60px rgba(130,104,64,0.18)",
          opacity: cp,
          transform: `scale(${0.97 + 0.03 * cp})`,
        }}
      >
        <div style={{ position: "absolute", left: 44, top: 48, width: 4, height: ch - 96, background: "rgba(216,174,110,0.84)" }} />
        {rows.map(([text, size, colorName, dy, delay], i) => {
          const p = ip(frame, [fps * delay, fps * delay + 16], [0, 1]);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 84,
                top: dy,
                fontFamily: FONT,
                fontSize: size,
                fontWeight: weights[size] ?? 400,
                color: map[colorName] ?? C.white,
                opacity: p,
                transform: `translateY(${(1 - p) * 16}px)`,
                whiteSpace: "pre",
              }}
            >
              {text}
            </div>
          );
        })}
      </div>
      <Burst origin={[960, 300]} start={24} count={20} color="#e8c07a" speed={170} life={0.8} />
      <div style={{ position: "absolute", right: 92, top: 46, fontFamily: FONT, fontSize: 42, color: C.gold }}>
        {scene.tr}
      </div>
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 12 Lean 终端 ---------------- */
export const LeanScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cw = 1480, ch = 620;
  const x = (1920 - cw) / 2, y = 170;
  const lines: [string, string, string, string][] = scene.code ?? [];
  const kindColor: Record<string, string> = { kw: "#7ea0e6", cmt: "#606e7a", ok: "#78d6a2" };
  const cp = ip(frame, [3, 18], [0, 1]);

  return (
    <AbsoluteFill>
      <Backdrop />
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: cw,
          height: ch,
          borderRadius: 16,
          background: "rgba(6,8,14,0.95)",
          border: "1px solid rgba(48,58,78,0.84)",
          boxShadow: "0 0 50px rgba(60,80,120,0.14)",
          opacity: cp,
          overflow: "hidden",
        }}
      >
        <div style={{ height: 50, background: "rgba(16,20,32,1)", display: "flex", alignItems: "center", paddingLeft: 22, gap: 8 }}>
          {["#d0584e", "#d6b258", "#6cbc76"].map((c) => (
            <div key={c} style={{ width: 13, height: 13, borderRadius: "50%", background: c }} />
          ))}
          <div style={{ marginLeft: 40, fontFamily: FONT, fontSize: 21, color: "#8a92a6" }}>{scene.file}</div>
        </div>
        {lines.map(([kw, name, rest, kind], i) => {
          const start = fps * (0.5 + i * 0.32);
          if (frame < start) return null;
          const n = Math.floor((frame - start) * 1.5);
          const full = kw + name + rest;
          const shown = full.slice(0, n);
          const isCn = /[一-鿿]/.test(full);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 42,
                top: 82 + i * 50,
                fontFamily: isCn ? FONT : MONO,
                fontSize: isCn ? 25 : 26,
                color: kindColor[kind] ?? C.white,
                whiteSpace: "pre",
              }}
            >
              {shown}
              {n < full.length && Math.floor(frame / 3) % 2 === 0 && (
                <span style={{ display: "inline-block", width: 11, height: 26, background: kindColor[kind] ?? C.white, verticalAlign: "-4px" }} />
              )}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", right: 92, top: 46, fontFamily: FONT, fontSize: 42, color: C.gold }}>
        {scene.tr}
      </div>
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 13 留白 ---------------- */
export const VoidScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = ip(frame, [4, 26], [0, 1]);
  const caret = Math.floor(frame / 20) % 2 === 0;
  return (
    <AbsoluteFill>
      <Backdrop />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 210,
          width: 720,
          height: 420,
          transform: "translateX(-50%)",
          borderRadius: 10,
          background: `rgba(15,19,33,${0.92 * p})`,
          border: `2px solid rgba(96,106,136,${0.84 * p})`,
          padding: 52,
          boxSizing: "border-box",
        }}
      >
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            style={{
              marginTop: i === 0 ? 0 : 24,
              height: 2,
              width: `${i < 6 ? 86 : 45}%`,
              background: `rgba(150,158,180,${(0.46 - i * 0.04) * p})`,
            }}
          />
        ))}
        {caret && (
          <div style={{ position: "absolute", left: 54, top: 52 + 6 * 26 + 6, width: 4, height: 22, background: C.gold, opacity: p }} />
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", fontFamily: FONT, fontSize: 28, color: "rgba(84,90,108,1)", opacity: p }}>
        {scene.note}
      </div>
      <div style={{ position: "absolute", right: 92, top: 46, fontFamily: FONT, fontSize: 42, color: C.gold, opacity: p }}>
        {scene.tr}
      </div>
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
    </AbsoluteFill>
  );
};