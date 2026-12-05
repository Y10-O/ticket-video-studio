import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, FONT } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";

/* ============================================================
   Opening / closing table — Art Deco direction.
   Rounded poker table + diagonal seat plaques + one center pot.
   No paired circles, no radial sunburst.
   ============================================================ */

const BMONO = 'Consolas,"JetBrains Mono",monospace';
const ART = {
  gold: "#C9A227",
  goldLight: "#E6C878",
  ivory: "#EFE3C8",
  amber: "#E0A84E",
  cyan: "#6FE3FF",
};

const ip = (
  f: number,
  input: number[],
  output: number[],
  easing: (t: number) => number = EASE.moveAndSettle,
) => interpolate(f, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

const artTone = (name: string) =>
  name === "amber" ? ART.amber : name === "cyan" ? ART.cyan : name === "gold" ? ART.gold : ART.ivory;

const SeatPlaque: React.FC<{
  x: number;
  y: number;
  color: string;
  name: string;
  code: string;
  detail: string;
  delay: number;
}> = ({ x, y, color, name, code, detail, delay }) => {
  const frame = useCurrentFrame();
  const t = frame - delay;
  // 从上方砸下：6 帧落体，落地压扁再回弹
  const fall = Math.min(1, Math.max(0, t / 6));
  const land = t >= 6 ? Math.exp(-(t - 6) * 0.5) : 0;
  const yOff = t < 0 ? -140 : -140 * (1 - fall) + (t >= 6 ? Math.sin((t - 6) * 1.7) * land * 6 : 0);
  const squash = t < 6 ? 1.03 : 1 - 0.1 * land;
  const sx = 2 - squash;
  // 落地后名牌自身抖动
  const shakeX = t >= 6 ? Math.sin(t * 3.6) * Math.exp(-(t - 6) * 0.5) * 5 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 300,
        height: 110,
        background: "rgba(5,14,12,0.62)",
        border: `1px solid ${color}55`,
        borderLeft: `3px solid ${color}`,
        boxShadow: `0 ${18 + (1 - fall) * 26}px ${40 + (1 - fall) * 30}px rgba(0,0,0,${0.45 + (1 - fall) * 0.2})`,
        padding: "16px 24px",
        boxSizing: "border-box",
        opacity: t < 0 ? 0 : Math.min(1, t / 2),
        transform: `translate(${shakeX}px, ${yOff}px) scale(${sx}, ${squash})`,
        transformOrigin: "50% 100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 600, letterSpacing: 4, color }}>{name}</div>
        <div style={{ fontFamily: BMONO, fontSize: 11, letterSpacing: 2, color: "rgba(239,227,200,0.45)" }}>{code}</div>
      </div>
      <div style={{ fontFamily: BMONO, fontSize: 11, letterSpacing: 2, color: "rgba(239,227,200,0.55)", marginTop: 12 }}>{detail}</div>
    </div>
  );
};

export const BriefTableScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const open = scene.mode !== "close";
  const p = ip(frame, [0, open ? 16 : 22], [0, 1], EASE.moveAndSettle);
  // 开场标题：先放大到超出画面，再在 4 帧内砸回原位（参考片的重拍语法）
  const titleP = open ? ip(frame, [78, 82], [0, 1], EASE.heavyOut) : ip(frame, [4, 24], [0, 1], EASE.moveAndSettle);
  const titleIn = Math.min(1, Math.max(0, (frame - 77) / 1.5));
  const titleScale = open ? 1 + (1 - titleP) * 0.55 : 1;
  const titleFlash = open && frame >= 78 ? Math.max(0, 1 - (frame - 78) / 6) * 0.2 : 0;
  const cards: [string, string, string][] = scene.cards ?? [];
  const lines: [string, string][] = scene.lines ?? [];

  return (
    <AbsoluteFill style={{ background: "#08090A" }}>
      <AbsoluteFill style={{ background: "radial-gradient(1000px 700px at 50% 48%, rgba(22,52,46,0.42), rgba(8,9,10,0) 72%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 42%, rgba(0,0,0,0.72) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <svg width="100%" height="100%">
          <filter id="tableGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#tableGrain)" />
        </svg>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 520,
          width: 1280,
          height: 560,
          transform: `translate(-50%,-50%) scale(${0.97 + 0.03 * p})`,
          opacity: p,
          borderRadius: 220,
          border: "2px solid rgba(201,162,39,0.8)",
          background: "radial-gradient(ellipse at 50% 32%, #124A40 0%, #0A2A28 58%, #06120F 100%)",
          boxShadow: "inset 0 0 130px rgba(0,0,0,0.7), 0 40px 90px rgba(0,0,0,0.62)",
        }}
      >
        <div style={{ position: "absolute", inset: -22, borderRadius: 242, border: "1px solid rgba(201,162,39,0.28)" }} />
        <div style={{ position: "absolute", inset: 26, borderRadius: 200, border: "1px solid rgba(201,162,39,0.18)" }} />
        <div
          style={{
            position: "absolute",
            inset: 70,
            borderRadius: 170,
            background: "radial-gradient(ellipse at 50% 30%, rgba(255,236,190,0.06), transparent 62%)",
          }}
        />
        <div style={{ position: "absolute", inset: 70, borderRadius: 170, border: "1px solid rgba(201,162,39,0.10)" }} />
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={`pot-${i}`}
            style={{
              position: "absolute",
              left: 570,
              top: 300 - i * 8,
              width: 140,
              height: 30,
              borderRadius: "50%",
              background: i % 2 ? "rgba(111,227,255,0.55)" : "rgba(201,162,39,0.72)",
              border: "1px solid rgba(239,227,200,0.35)",
              boxShadow: "0 4px 0 rgba(0,0,0,0.35)",
            }}
          />
        ))}
      </div>

      {open ? (
        <>
          <BurstFX origin={[530, 505]} start={82} variant="ring" rings={2} speed={560} life={0.6} color={ART.amber} />
          <BurstFX origin={[530, 505]} start={82} variant="spark" count={42} speed={520} life={0.7} gravity={340} color={ART.amber} />
          <BurstFX origin={[1390, 625]} start={82} variant="ring" rings={2} speed={580} life={0.6} color={ART.cyan} />
          <BurstFX origin={[1390, 625]} start={82} variant="spark" count={48} speed={540} life={0.7} gravity={340} color={ART.cyan} />
        </>
      ) : null}

      <SeatPlaque x={380} y={400} color={ART.amber} name="美国" code="US" detail="SEAT 01 · 365 MODELS" delay={open ? 76 : 8} />
      <SeatPlaque x={1240} y={520} color={ART.cyan} name="中国" code="CN" detail="SEAT 02 · 248 MODELS" delay={open ? 76 : 16} />

      <div style={{ position: "absolute", left: 0, right: 0, top: 610, textAlign: "center", fontFamily: BMONO, fontSize: 14, letterSpacing: 4, color: "rgba(201,162,39,0.8)", opacity: p }}>
        6 GATES = 1 SEAT
      </div>

      {open && cards.length ? (
        <div style={{ position: "absolute", left: 260, top: 92, width: 1400, height: 136, opacity: p }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1, background: "linear-gradient(90deg, transparent, rgba(201,162,39,0.7), transparent)" }} />
          <div style={{ display: "flex", height: "100%" }}>
            {cards.map(([label, usV, cnV], i) => (
              <div
                key={label}
                style={{
                  flex: 1,
                  padding: "16px 26px",
                  borderLeft: i ? "1px solid rgba(201,162,39,0.18)" : "none",
                  opacity: ip(frame, [8 + i * 5, 22 + i * 5], [0, 1]),
                }}
              >
                <div style={{ fontFamily: BMONO, fontSize: 11, letterSpacing: 2, color: "rgba(239,227,200,0.55)" }}>{label}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 10 }}>
                  <span style={{ fontFamily: BMONO, fontSize: 10, color: ART.amber }}>US</span>
                  <span style={{ fontFamily: FONT, fontSize: 38, fontWeight: 600, color: ART.amber, lineHeight: 1 }}>{usV}</span>
                  <span style={{ width: 1, height: 26, background: "rgba(201,162,39,0.25)" }} />
                  <span style={{ fontFamily: BMONO, fontSize: 10, color: ART.cyan }}>CN</span>
                  <span style={{ fontFamily: FONT, fontSize: 38, fontWeight: 600, color: ART.cyan, lineHeight: 1 }}>{cnV}</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 1, background: "linear-gradient(90deg, transparent, rgba(201,162,39,0.35), transparent)" }} />
        </div>
      ) : null}

      {open ? (
        <>
          <div style={{ position: "absolute", right: 150, top: 850, width: 780, textAlign: "right", fontFamily: BMONO, fontSize: 14, letterSpacing: 1, color: "rgba(239,227,200,0.55)", opacity: p }}>
            FR 10.3 · KR 9.6 · AE 16.5 · CA 17.5 · IN 23.2
          </div>
          <div style={{ position: "absolute", right: 150, top: 890, fontFamily: BMONO, fontSize: 15, letterSpacing: 2, color: "rgba(201,162,39,0.85)", opacity: p }}>{scene.corner}</div>
          <div style={{ position: "absolute", right: 150, top: 930, fontFamily: BMONO, fontSize: 14, letterSpacing: 2, color: "rgba(239,227,200,0.5)", opacity: p }}>{scene.foot}</div>
        </>
      ) : null}

      <div style={{ position: "absolute", left: 110, top: open ? 800 : 810, opacity: open ? titleIn : titleP, transform: `translateY(${(1 - titleP) * 14}px) scale(${titleScale})`, transformOrigin: "0% 100%" }}>
        <div style={{ width: 120, height: 1, background: "rgba(201,162,39,0.8)", marginBottom: 18 }} />
        {lines.map(([txt, c], i) => (
          <div key={i} style={{ fontFamily: FONT, fontSize: 78, fontWeight: 600, lineHeight: 1.18, letterSpacing: 2, color: artTone(c), textShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>
            {txt}
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", inset: 0, background: "#eaf6ff", opacity: titleFlash, pointerEvents: "none" }} />

      <div style={{ position: "absolute", left: 150, top: 56, fontFamily: BMONO, fontSize: 17, letterSpacing: 3, color: "rgba(201,162,39,0.9)" }}>{scene.tl}</div>
      <div style={{ position: "absolute", left: 150, top: 88, width: 120, height: 1, background: "rgba(201,162,39,0.5)" }} />
      <div style={{ position: "absolute", right: 150, top: 56, fontFamily: BMONO, fontSize: 22, letterSpacing: 3, color: "rgba(201,162,39,0.9)" }}>{scene.tr}</div>
    </AbsoluteFill>
  );
};