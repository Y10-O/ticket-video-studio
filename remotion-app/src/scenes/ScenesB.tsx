import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "../lib/Stage";
import { Burst } from "../lib/Particles";
import { Sigma, Waves, Puzzle, Atom, Grid3x3, Hash, Globe } from "lucide-react";

const MILL_ICONS = [Globe, Sigma, Waves, Puzzle, Atom, Grid3x3, Hash];
import { C, EASE, FONT, MONO } from "../theme";
import { ip, RollingNumber } from "./ScenesA";
import zeta from "../data/zeta.json";

/* ---------------- 5 ζ 轨迹 ---------------- */
export const ZetaScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const scale = 186;
  const cx = 960 - 1.22 * scale;
  const cy = 540 + 0.22 * scale;
  const xs = zeta.x as number[];
  const ys = zeta.y as number[];
  const n = Math.floor(
    xs.length * ip(frame, [8, durationInFrames * 0.7], [0, 1], EASE.moveAndSettle),
  );
  const pts = Array.from({ length: Math.max(0, n) }, (_, i) => [
    cx + xs[i] * scale,
    cy - ys[i] * scale,
  ]);
  const path = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const head = pts[pts.length - 1];
  const zp = ip(frame, [30, 55], [0, 1]);

  return (
    <AbsoluteFill>
      <Backdrop />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={`v${i}`} x1={cx + (i - 4) * scale} y1={cy - 5 * scale} x2={cx + (i - 4) * scale} y2={cy + 5 * scale} stroke="rgba(96,116,148,0.10)" />
        ))}
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={`h${i}`} x1={cx - 4 * scale} y1={cy + (i - 5) * scale} x2={cx + 6 * scale} y2={cy + (i - 5) * scale} stroke="rgba(96,116,148,0.10)" />
        ))}
        <line x1={cx - 4 * scale} y1={cy} x2={cx + 6 * scale} y2={cy} stroke="rgba(120,140,175,0.28)" />
        <line x1={cx} y1={cy - 5 * scale} x2={cx} y2={cy + 5 * scale} stroke="rgba(120,140,175,0.28)" />
        {path && (
          <>
            <path d={path} fill="none" stroke="rgba(200,156,88,0.35)" strokeWidth={7} style={{ filter: "blur(7px)" }} />
            <path d={path} fill="none" stroke={C.gold} strokeWidth={2.2} strokeLinejoin="round" />
          </>
        )}
        {zp > 0 &&
          [30, 19, 9].map((r, i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={C.goldLight} strokeWidth={2} opacity={[0.22, 0.42, 0.8][i] * zp} />
          ))}
        {head && (
          <>
            <circle cx={head[0]} cy={head[1]} r={10} fill="rgba(240,211,156,0.25)" />
            <circle cx={head[0]} cy={head[1]} r={4} fill="#fff8e8" />
          </>
        )}
      </svg>
      {zp > 0.3 && (
        <div style={{ position: "absolute", left: cx + 44, top: cy - 52, fontFamily: FONT, fontSize: 24, color: C.gold, opacity: zp }}>
          零点
        </div>
      )}
      <div style={{ position: "absolute", left: cx + 6 * scale - 44, top: cy + 10, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        Re
      </div>
      <div style={{ position: "absolute", left: cx + 12, top: cy - 5 * scale + 6, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        Im
      </div>
      <div style={{ position: "absolute", left: 92, top: 112, fontFamily: FONT, fontSize: 30 }}>
        <span style={{ color: C.gold }}>ζ(1/2 + it)</span>
        <span style={{ color: C.dim }}>  在复平面上的轨迹</span>
      </div>
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 6 临界线零点 ---------------- */
const ZEROS = ["14.134725", "21.022040", "25.010858", "30.424876", "32.935062", "37.586178", "40.918719", "43.327073", "48.005151", "49.773832", "52.970321", "56.446248", "59.347044", "60.831779", "65.112544"];

export const ZerosScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const axisX = 0.555 * 1920;
  const red = ip(frame, [60, durationInFrameOr(durationInFrames)], [0, 1]);

  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 700px at ${axisX}px 60%, rgba(70,10,18,${0.5 * red}), rgba(4,6,12,0) 70%)`,
        }}
      />
      {Array.from({ length: 24 }).map((_, i) => {
        const p = ip(frame, [4 + i * 1.6, 18 + i * 1.6], [0, 1]);
        const y = 108 + i * 35.6;
        const r = 3 + (i % 4) * 1.1;
        return (
          <div key={i}>
            <div style={{ position: "absolute", left: axisX - r - 8, top: y - r - 8, width: (r + 8) * 2, height: (r + 8) * 2, borderRadius: "50%", background: `rgba(216,174,110,${0.16 * p})`, filter: "blur(4px)" }} />
            <div style={{ position: "absolute", left: axisX - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `rgba(255,236,196,${0.88 * p})` }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 1180, top: 200, fontFamily: MONO, fontSize: 26 }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const idx = (i + Math.floor(t * 2.2)) % ZEROS.length;
          const a = Math.max(0.16, 1 - Math.abs(i - 4) * 0.17);
          return (
            <div key={i} style={{ height: 52, color: C.cyan, opacity: a }}>
              {`½ + ${ZEROS[idx]}i`}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: axisX - 260, top: 660, fontFamily: FONT, fontSize: 42, color: C.white }}>
        Re(s) <span style={{ color: C.dim }}>= 1/2</span>
      </div>
      <div style={{ position: "absolute", right: 92, top: 46 }}>
        <span style={{ fontFamily: FONT, fontSize: 42, color: C.gold }}>{scene.tr}</span>
      </div>
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
    </AbsoluteFill>
  );
};
const durationInFrameOr = (d: number) => d;

/* ---------------- 7 千禧年 ---------------- */
export const MillenniumScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items: [string, string, boolean][] = scene.items ?? [];
  const CW = 380, CH = 168, GAP = 24;
  const rows = [items.slice(0, 4), items.slice(4)];
  let k = 0;
  return (
    <AbsoluteFill>
      <Backdrop />
      {rows.map((row, ri) => {
        const total = row.length * CW + (row.length - 1) * GAP;
        return row.map(([name, note, solved], ci) => {
          const idx = k++;
          const sp = spring({ frame: frame - 6 - idx * 3.3, fps, config: { damping: 16, mass: 0.7 } });
          const x = 960 - total / 2 + ci * (CW + GAP);
          const y = 280 + ri * (CH + GAP);
          return (
            <div
              key={name}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: CW,
                height: CH,
                borderRadius: 12,
                background: solved ? "rgba(30,27,18,0.82)" : "rgba(20,25,46,0.78)",
                border: `2px solid ${solved ? "rgba(216,174,110,0.86)" : "rgba(74,84,112,0.66)"}`,
                boxShadow: solved
                  ? "0 0 34px rgba(200,160,96,0.30), inset 0 1px 0 rgba(255,236,200,0.14)"
                  : "inset 0 1px 0 rgba(200,215,245,0.07)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                opacity: Math.min(1, sp * 1.6),
                transform: `translateY(${(1 - sp) * 26}px) scale(${0.9 + 0.1 * sp})`,
              }}
            >
              {(() => {
                const Icon = MILL_ICONS[idx] ?? Sigma;
                return (
                  <Icon
                    size={22}
                    strokeWidth={1.5}
                    color={solved ? C.gold : "rgba(140,152,180,0.85)"}
                    style={{ position: "absolute", right: 16, top: 16, opacity: 0.85 }}
                  />
                );
              })()}
              <div style={{ fontFamily: FONT, fontSize: 36, fontWeight: 600, color: solved ? C.goldLight : C.white }}>
                {name}
              </div>
              <div style={{ fontFamily: FONT, fontSize: 23, color: solved ? C.gold : "rgba(118,124,146,1)" }}>
                {note}
              </div>
            </div>
          );
        });
      })}
      <div style={{ position: "absolute", right: 92, top: 46, fontFamily: FONT, fontSize: 42, color: C.gold }}>
        {scene.tr}
      </div>
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 8 历次宣布 ---------------- */
export const ClaimsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items: [string, string, string][] = scene.items ?? [];
  const CW = 500, CH = 160, GAP = 26;
  const seal = scene.seal ?? "作废";
  return (
    <AbsoluteFill>
      <Backdrop />
      {items.map(([year, title, who], k) => {
        const ri = Math.floor(k / 3);
        const ci = k % 3;
        const total = 3 * CW + 2 * GAP;
        const x = 960 - total / 2 + ci * (CW + GAP);
        const y = 260 + ri * (CH + GAP);
        const p = ip(frame, [4 + k * 3, 18 + k * 3], [0, 1]);
        const sp = spring({ frame: frame - 46 - k * 3, fps, config: { damping: 12, mass: 0.5 } });
        return (
          <div key={k}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: CW,
                height: CH,
                borderRadius: 12,
                background: "rgba(16,20,38,0.8)",
                border: "1px solid rgba(66,74,100,0.66)",
                boxShadow: "inset 0 1px 0 rgba(200,215,245,0.07)",
                padding: "22px 28px",
                boxSizing: "border-box",
                opacity: Math.min(1, p * 1.6),
                transform: `scale(${0.96 + 0.04 * p})`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    border: "1px solid rgba(110,120,150,0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONT,
                    fontSize: 16,
                    color: "rgba(140,150,175,0.9)",
                  }}
                >
                  {k + 1}
                </div>
                <div style={{ fontFamily: FONT, fontSize: 38, fontWeight: 600, color: "#9498a6" }}>{year}</div>
              </div>
              <div style={{ fontFamily: FONT, fontSize: 28, color: "#cccac4", marginTop: 8 }}>{title}</div>
              <div style={{ fontFamily: FONT, fontSize: 21, color: "#6e7486", marginTop: 6 }}>{who}</div>
            </div>
            <Burst
              origin={[x + CW - 84, y + CH / 2]}
              start={58 + k * 3}
              count={12}
              color="#c4343e"
              speed={150}
              life={0.55}
              gravity={210}
            />
            {sp > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  left: x + CW - 84,
                  top: y + CH / 2 - 62,
                  width: 124,
                  height: 124,
                  borderRadius: "50%",
                  border: `4px solid rgba(200,52,62,0.92)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT,
                  fontSize: 44,
                  fontWeight: 600,
                  color: "rgba(206,58,68,0.95)",
                  transform: `rotate(-14deg) scale(${1.18 - 0.33 * Math.min(1, sp)})`,
                  opacity: Math.min(1, sp * 1.4),
                  textShadow: "0 0 12px rgba(200,52,62,0.5)",
                }}
              >
                {seal}
              </div>
            )}
          </div>
        );
      })}
      <div style={{ position: "absolute", right: 92, top: 46, fontFamily: FONT, fontSize: 42, color: C.gold }}>
        {scene.tr}
      </div>
      <div style={{ position: "absolute", left: 92, top: 62, fontFamily: FONT, fontSize: 24, color: C.goldDim }}>
        {scene.tl}
      </div>
    </AbsoluteFill>
  );
};