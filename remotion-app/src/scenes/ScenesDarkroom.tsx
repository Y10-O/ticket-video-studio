import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, FONT, MONO } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";
import { FinishFX } from "../lib/Spatial";
import { MiniPhoto, MiniScene } from "../lib/DarkIllustrations";

/* ============================================================
   darkroom：暗房 / 胶片显影
   近黑底 + 琥珀安全灯 + 青蓝显影液；胶片条、齿孔、显影盘、放大机光锥
   ============================================================ */

export const DR = {
  bg: "#060605",
  amber: "#E8A45C",
  amberDim: "#8C5A2A",
  amberLight: "#F6C98A",
  milk: "#F0E7D6",
  dim: "#9C9184",
  dev: "#6FA4AE",
  devDim: "#2F565E",
  safe: "#C8462C",
  ink: "#0A0908",
};

export const ip = (
  f: number,
  r: [number, number],
  o: [number, number] = [0, 1],
  ease: (t: number) => number = EASE.moveAndSettle,
) =>
  interpolate(f, r, o, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/* ---------------- 背景 ---------------- */
export const DarkBg: React.FC<{ warm?: number; cool?: number; lines?: boolean }> = ({
  warm = 1,
  cool = 1,
  lines = true,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: DR.bg }}>
      <div
        style={{
          position: "absolute",
          left: -460,
          top: -420,
          width: 1500,
          height: 1500,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,132,52,0.95) 0%, transparent 62%)",
          opacity: 0.15 * warm * (0.92 + 0.08 * Math.sin(f / 40)),
          filter: "blur(12px)",
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 1080,
          top: 620,
          width: 1400,
          height: 1200,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(70,148,164,0.95) 0%, transparent 64%)",
          opacity: 0.14 * cool,
          filter: "blur(14px)",
          mixBlendMode: "screen",
        }}
      />
      {lines ? (
        <AbsoluteFill
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(232,164,92,0.05) 0px, rgba(232,164,92,0.05) 1px, transparent 1px, transparent 7px)",
            opacity: 0.5,
            maskImage: "linear-gradient(90deg, rgba(0,0,0,0.9), transparent 46%)",
            WebkitMaskImage: "linear-gradient(90deg, rgba(0,0,0,0.9), transparent 46%)",
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 47%, transparent 38%, rgba(0,0,0,0.82) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- 人形剪影（瘦长，含肩腰腿） ---------------- */
export const FIGURE_BODY =
  "M 100 80 C 118 80 130 90 133 106 L 141 208 L 129 210 L 123 292 L 106 292 L 104 216 L 96 216 L 94 292 L 77 292 L 71 210 L 59 208 L 67 106 C 70 90 82 80 100 80 Z";

export const Figure: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rim?: string;
  rimStrength?: number;
  breathe?: number;
  lean?: number;
  opacity?: number;
  ghost?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  rim = DR.amberLight,
  rimStrength = 1,
  breathe = 0,
  lean = 0,
  opacity = 1,
  ghost = false,
}) => {
  const uid = `${Math.round(x)}-${Math.round(y)}-${ghost ? "g" : "s"}`;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 100 * scale,
        top: y - 300 * scale,
        width: 200 * scale,
        height: 300 * scale,
        opacity,
        transform: `rotate(${lean}deg) scale(${1 + breathe * 0.012})`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 200 300" style={{ overflow: "visible" }}>
        <defs>
          <filter id={`fg-${uid}`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3.4" />
          </filter>
          <linearGradient id={`fb-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#17181F" />
            <stop offset="55%" stopColor="#0B0C11" />
            <stop offset="100%" stopColor="#07080C" />
          </linearGradient>
          <linearGradient id={`fs-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={rim} stopOpacity="0" />
            <stop offset="70%" stopColor={rim} stopOpacity="0.05" />
            <stop offset="100%" stopColor={rim} stopOpacity="0.3" />
          </linearGradient>
        </defs>
        {!ghost ? (
          <>
            <ellipse
              cx={100}
              cy={52}
              rx={27}
              ry={32}
              fill={rim}
              opacity={0.4 * rimStrength}
              filter={`url(#fg-${uid})`}
            />
            <path
              d={FIGURE_BODY}
              fill={rim}
              opacity={0.4 * rimStrength}
              filter={`url(#fg-${uid})`}
            />
          </>
        ) : null}
        <ellipse
          cx={100}
          cy={52}
          rx={27}
          ry={32}
          fill={`url(#fb-${uid})`}
          stroke={rim}
          strokeWidth={ghost ? 1 : 1.6}
          strokeOpacity={ghost ? 0.45 : 0.8}
        />
        <path
          d={FIGURE_BODY}
          fill={`url(#fb-${uid})`}
          stroke={rim}
          strokeWidth={ghost ? 1 : 1.6}
          strokeOpacity={ghost ? 0.45 : 0.8}
        />
        <path
          d="M 74 118 C 64 150 60 180 64 206 M 126 118 C 136 150 140 180 136 206"
          fill="none"
          stroke="#0B0C11"
          strokeWidth={12}
          strokeLinecap="round"
        />
        <path
          d="M 74 118 C 64 150 60 180 64 206 M 126 118 C 136 150 140 180 136 206"
          fill="none"
          stroke={rim}
          strokeWidth={1.2}
          strokeOpacity={ghost ? 0.35 : 0.6}
          strokeLinecap="round"
        />
        <path d={FIGURE_BODY} fill={`url(#fs-${uid})`} opacity={0.6 * rimStrength} />
        <ellipse cx={100} cy={296} rx={92} ry={10} fill="#000" opacity={ghost ? 0.2 : 0.5} />
      </svg>
    </div>
  );
};

/* ---------------- 胶片条 ---------------- */
const Perf: React.FC<{ w: number }> = ({ w }) => (
  <div
    style={{
      width: w,
      height: 16,
      backgroundImage:
        "repeating-linear-gradient(90deg, transparent 0px, transparent 12px, rgba(240,231,214,0.34) 12px, rgba(240,231,214,0.34) 26px, transparent 26px, transparent 40px)",
      opacity: 0.9,
      flexShrink: 0,
    }}
  />
);

export type FilmCell = {
  label?: string;
  year?: string;
  lit?: number;
  blank?: boolean;
  icon?: string;
};

export const FilmStrip: React.FC<{
  x?: number;
  y?: number;
  w: number;
  h: number;
  rot?: number;
  cells: FilmCell[];
  shift?: number;
  opacity?: number;
  scale?: number;
  index?: boolean;
}> = ({ x = 0, y = 0, w, h, rot = 0, cells, shift = 0, opacity = 1, scale = 1, index = false }) => {
  const cw = w / Math.max(1, cells.length);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `rotate(${rot}deg) translateX(${shift}px) scale(${scale})`,
        transformOrigin: "50% 50%",
        opacity,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#0B0A08",
          border: "1px solid rgba(240,231,214,0.22)",
          boxShadow: "0 18px 60px rgba(0,0,0,0.6)",
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 2 }}>
        <Perf w={w} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 2 }}>
        <Perf w={w} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 22, height: h - 44, display: "flex" }}>
        {cells.map((c, i) => (
          <div
            key={i}
            style={{
              width: cw,
              height: "100%",
              borderRight: i === cells.length - 1 ? "none" : "1px solid rgba(240,231,214,0.13)",
              position: "relative",
              overflow: "hidden",
              background: c.blank
                ? "rgba(255,255,255,0.015)"
                : c.lit
                  ? `rgba(232,164,92,${0.05 + 0.12 * c.lit})`
                  : "transparent",
              boxShadow: c.lit
                ? `inset 0 0 ${32 * c.lit}px rgba(232,164,92,${0.22 * c.lit})`
                : "none",
            }}
          >
            {c.blank ? (
              <div
                style={{
                  position: "absolute",
                  inset: 10,
                  border: "1px dashed rgba(240,231,214,0.22)",
                }}
              />
            ) : (
              <>
                {index ? (
                  <div
                    style={{
                      position: "absolute",
                      right: 8,
                      top: 6,
                      fontFamily: MONO,
                      fontSize: 13,
                      letterSpacing: 1,
                      color: c.lit ? "rgba(232,164,92,0.75)" : "rgba(240,231,214,0.25)",
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </div>
                ) : null}
                {c.icon ? (
                  <svg
                    width={cw}
                    height={h - 44}
                    viewBox={`0 0 ${cw} ${h - 44}`}
                    style={{ position: "absolute", left: 0, top: 0 }}
                  >
                    <MiniScene
                      kind={c.icon}
                      x={8}
                      y={10}
                      w={cw - 16}
                      h={h - 44 - 62}
                      lit={c.lit ?? 0}
                      color={c.lit ? "#F6C98A" : "#E8A45C"}
                    />
                  </svg>
                ) : null}
                {c.year ? (
                  <div
                    style={{
                      position: "absolute",
                      left: 10,
                      top: 8,
                      fontFamily: MONO,
                      fontSize: 15,
                      letterSpacing: 1.5,
                      color: c.lit ? DR.amber : "rgba(232,164,92,0.34)",
                    }}
                  >
                    {c.year}
                  </div>
                ) : null}
                {c.label ? (
                  <div
                    style={{
                      position: "absolute",
                      left: 6,
                      bottom: 14,
                      right: 6,
                      fontFamily: FONT,
                      fontSize: 20,
                      lineHeight: 1.28,
                      color: c.lit ? DR.milk : "rgba(240,231,214,0.38)",
                      opacity: 0.55 + 0.45 * (c.lit ?? 0),
                    }}
                  >
                    {c.label}
                  </div>
                ) : null}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- 通用小件 ---------------- */
export const Tag: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  color?: string;
  size?: number;
}> = ({ x, y, children, color = DR.amber, size = 20 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      fontFamily: MONO,
      fontSize: size,
      letterSpacing: 3.2,
      color,
    }}
  >
    {children}
  </div>
);

export const Beam: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  p: number;
  color?: string;
}> = ({ x, y, w, h, rot = 0, p, color = "rgba(255,214,160,0.16)" }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      transform: `rotate(${rot}deg)`,
      background: `linear-gradient(${90 + rot}deg, transparent 34%, ${color} ${48 + p * 8}%, transparent 74%)`,
      mixBlendMode: "screen",
      pointerEvents: "none",
    }}
  />
);

/* ============================================================
   1. 题卡
   ============================================================ */
export const DrTitleScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const inA = ip(f, [0, 14], [0.86, 1]);
  const title = ip(f, [0, 22], [0.8, 1]);
  const kick = ip(f, [10, 30], [0, 1]);
  const line = ip(f, [18, 44], [0, 1]);
  const shift = ip(f, [0, dur], [40, -80], Easing.linear);
  const TICONS = ["window", "bus", "desk", "class", "roof", "sea", "window", "bus", "desk", "class"];
  const cells: FilmCell[] = Array.from({ length: 10 }).map((_, i) => ({
    year: i < 2 ? "" : `${12 + i}`,
    icon: TICONS[i % TICONS.length],
    lit: i < 6 ? 0.5 + 0.5 * ip(f, [0, 20]) : ip(f, [30 + i * 2, 40 + i * 2], [0, 1]),
  }));

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg />
      <FilmStrip x={-160} y={640} w={2320} h={230} rot={-5} cells={cells} shift={shift} opacity={0.9} />
      <Beam x={-200} y={-100} w={2600} h={900} rot={-14} p={ip(f, [10, 50], [0, 1])} />

      <div style={{ position: "absolute", left: 150, top: 150, opacity: inA }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            opacity: kick,
            fontFamily: MONO,
            fontSize: 22,
            letterSpacing: 8,
            color: DR.amber,
          }}
        >
          <div style={{ width: 10 + 54 * line, height: 2, background: DR.amber }} />
          <div>{scene.kicker ?? "WHY FIRST LOVE STAYS"}</div>
        </div>
        <div style={{ marginTop: 26, display: "flex", alignItems: "baseline", gap: 24 }}>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 196,
              lineHeight: 1,
              letterSpacing: 18 + (1 - title) * 34,
              color: DR.milk,
              opacity: title,
              fontWeight: 700,
              textShadow: "0 10px 60px rgba(232,164,92,0.28)",
            }}
          >
            {scene.heading ?? "初恋"}
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 34,
              letterSpacing: 4,
              color: DR.amberDim,
              opacity: title * 0.9,
            }}
          >
            {scene.tag ?? "FIRST LOVE"}
          </div>
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: FONT,
            fontSize: 42,
            letterSpacing: 6,
            color: DR.dim,
            opacity: ip(f, [26, 50], [0, 1]),
          }}
        >
          {scene.note ?? "一次写入 · 终身高亮"}
        </div>
      </div>

      <Tag x={1492} y={118} color="rgba(232,164,92,0.55)">
        {scene.tr ?? "FRAME 01 / 24"}
      </Tag>

      <BurstFX
        origin={[250, 210]}
        start={Math.round(dur * 0.62)}
        variant="ring"
        count={3}
        color={DR.amberLight}
        speed={780}
        life={0.9}
      />
      <BurstFX
        origin={[250, 210]}
        start={Math.round(dur * 0.62)}
        variant="spark"
        count={48}
        color={DR.amber}
        speed={880}
        life={1.0}
        gravity={220}
      />
      <FinishFX bloom={0.33} grade={[255, 196, 138, 0.07]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ============================================================
   2. 深夜房间：手机亮着一条旧消息
   ============================================================ */
export const DrHookScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const room = ip(f, [0, 20], [0, 1]);
  const msgs = [{ t: "那天的晚霞，你看。" }, { t: "记得带伞。" }, { t: "新年快乐。" }];
  const breathe = Math.sin(f / 26);
  const dim = ip(f, [Math.round(dur * 0.72), dur], [1, 0.55]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={1.15} cool={0.7} />
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 90,
          width: 820,
          height: 720,
          opacity: 0.75 * room,
        }}
      >
        <svg width={820} height={720} style={{ overflow: "visible" }}>
          <rect
            x={0}
            y={0}
            width={820}
            height={720}
            fill="rgba(70,148,164,0.05)"
            stroke="rgba(240,231,214,0.3)"
            strokeWidth={2}
          />
          <line x1={410} y1={0} x2={410} y2={720} stroke="rgba(240,231,214,0.22)" strokeWidth={1.6} />
          <line x1={0} y1={360} x2={820} y2={360} stroke="rgba(240,231,214,0.22)" strokeWidth={1.6} />
        </svg>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 900,
            height: 760,
            background:
              "linear-gradient(128deg, transparent 28%, rgba(150,200,215,0.14) 52%, transparent 72%)",
            mixBlendMode: "screen",
          }}
        />
      </div>

      <Figure
        x={1450}
        y={780}
        scale={1.28}
        rim={DR.amberLight}
        rimStrength={0.85}
        breathe={breathe}
        opacity={0.98}
      />

      <div
        style={{
          position: "absolute",
          left: 300,
          top: 286,
          width: 430,
          height: 600,
          borderRadius: 34,
          background: "#0C0C0D",
          border: "1px solid rgba(240,231,214,0.24)",
          boxShadow: "0 0 90px rgba(232,164,92,0.22), 0 30px 80px rgba(0,0,0,0.7)",
          transform: `rotate(-4deg) translateY(${(1 - room) * 40}px)`,
          opacity: room,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 92,
            background: "rgba(232,164,92,0.07)",
            borderBottom: "1px solid rgba(240,231,214,0.1)",
            display: "flex",
            alignItems: "center",
            paddingLeft: 26,
          }}
        >
          <div
            style={{ fontFamily: FONT, fontSize: 26, color: "rgba(240,231,214,0.8)", letterSpacing: 2 }}
          >
            {scene.who ?? "没有备注"}
          </div>
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, top: 128, opacity: dim }}>
          {msgs.map((m, i) => {
            const a = ip(f, [20 + i * 16, 36 + i * 16], [0, 1]);
            return (
              <div
                key={i}
                style={{
                  marginTop: 16,
                  marginLeft: i % 2 ? 92 : 0,
                  marginRight: i % 2 ? 0 : 92,
                  padding: "13px 17px",
                  borderRadius: 14,
                  background: i % 2 ? "rgba(232,164,92,0.16)" : "rgba(240,231,214,0.07)",
                  fontFamily: FONT,
                  fontSize: 26,
                  color: "rgba(240,231,214,0.86)",
                  opacity: a,
                  transform: `translateY(${(1 - a) * 12}px)`,
                }}
              >
                {m.t}
              </div>
            );
          })}
          <div
            style={{
              marginTop: 28,
              fontFamily: MONO,
              fontSize: 17,
              letterSpacing: 2,
              color: "rgba(200,70,44,0.75)",
              opacity: ip(f, [72, 88], [0, 1]),
            }}
          >
            NO REPLY · 1,096 DAYS
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 24,
            right: 24,
            bottom: 26,
            height: 64,
            borderRadius: 32,
            border: "1px solid rgba(240,231,214,0.14)",
            background: "rgba(240,231,214,0.04)",
            display: "flex",
            alignItems: "center",
            paddingLeft: 24,
            fontFamily: FONT,
            fontSize: 24,
            color: "rgba(240,231,214,0.28)",
            letterSpacing: 1,
          }}
        >
          想说点什么…
        </div>
      </div>

      <Tag x={250} y={906} color="rgba(240,231,214,0.38)">
        {scene.tr ?? "03:12 AM / OLD CHAT"}
      </Tag>

      <FinishFX bloom={0.3} grade={[255, 198, 140, 0.06]} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ============================================================
   3. 回忆高峰曲线
   ============================================================ */
export const DrCurveScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const film = ip(f, [6, 46], [0, 1]);
  const px = (age: number) => 250 + (age / 80) * 1420;
  const OY = 740;
  const py = (d: number) => OY - d * 440;

  const pts: [number, number][] = [
    [0, 0.06],
    [5, 0.07],
    [9, 0.1],
    [12, 0.22],
    [14, 0.55],
    [16, 0.86],
    [18, 0.9],
    [20, 0.8],
    [23, 0.58],
    [27, 0.4],
    [33, 0.3],
    [42, 0.24],
    [55, 0.2],
    [68, 0.17],
    [80, 0.15],
  ];
  const dPath = pts
    .map(([a, d], i) => `${i === 0 ? "M" : "L"} ${px(a).toFixed(1)} ${py(d).toFixed(1)}`)
    .join(" ");
  const draw = ip(f, [10, 58], [0, 1]);
  const band = ip(f, [34, 56], [0, 1]);
  const big = ip(f, [46, 70], [0, 1]);
  const note = ip(f, [58, 78], [0, 1]);
  const shot = ip(f, [64, 88], [0, 1]);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={0.8} cool={1.1} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[0, 20, 40, 60, 80].map((a) => (
          <g key={a}>
            <line x1={px(a)} y1={OY} x2={px(a)} y2={260} stroke="rgba(240,231,214,0.07)" strokeWidth={1} />
            <text x={px(a)} y={OY - 12} fill="rgba(240,231,214,0.42)" fontFamily="monospace" fontSize={18} textAnchor="middle">
              {a}
            </text>
          </g>
        ))}
        <rect
          x={px(13)}
          y={260}
          width={px(19) - px(13)}
          height={OY - 260}
          fill={`rgba(232,164,92,${0.07 * band})`}
          stroke={`rgba(232,164,92,${0.4 * band})`}
          strokeWidth={1.2}
        />
        {/* 胶片轴：横贯的 35mm 胶片 */}
        <g opacity={film}>
          <rect x={250} y={792} width={1420} height={96} fill="#0B0A08" stroke="rgba(240,231,214,0.24)" strokeWidth={1.5} />
          {Array.from({ length: 40 }).map((_, i) => (
            <rect key={"t" + i} x={258 + i * 35} y={799} width={18} height={8} fill="rgba(240,231,214,0.28)" />
          ))}
          {Array.from({ length: 40 }).map((_, i) => (
            <rect key={"b" + i} x={258 + i * 35} y={873} width={18} height={8} fill="rgba(240,231,214,0.28)" />
          ))}
          {Array.from({ length: 17 }).map((_, i) => (
            <line
              key={"f" + i}
              x1={250 + i * 88.75}
              y1={814}
              x2={250 + i * 88.75}
              y2={866}
              stroke="rgba(240,231,214,0.12)"
              strokeWidth={1}
            />
          ))}
          <text x={250} y={782} fontFamily="monospace" fontSize={13} fill="rgba(232,164,92,0.55)" letterSpacing={2}>
            35MM · AGE 0 — 80
          </text>
        </g>
        <line x1={250} y1={OY} x2={1670} y2={OY} stroke="rgba(240,231,214,0.28)" strokeWidth={1.4} />
        <path
          d={dPath}
          fill="none"
          stroke={DR.amber}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={2400}
          strokeDashoffset={2400 * (1 - draw)}
          style={{ filter: "drop-shadow(0 0 14px rgba(232,164,92,0.45))" }}
        />
        <path d={dPath} fill="none" stroke={DR.amberLight} strokeWidth={1.4} opacity={0.8 * draw} />
        <circle cx={px(16)} cy={py(0.9)} r={7} fill={DR.amberLight} opacity={big} />
        <line
          x1={px(16) + 8}
          y1={py(0.9) - 8}
          x2={1250}
          y2={330}
          stroke={`rgba(232,164,92,${0.45 * shot})`}
          strokeWidth={1.2}
          strokeDasharray="5 7"
        />
        <MiniPhoto
          x={1250}
          y={330}
          w={210}
          h={250}
          icon="window"
          rot={3}
          caption="17 岁 · 教室"
          color={DR.amber}
          dim={shot}
        />
      </svg>

      <div style={{ position: "absolute", left: 250, top: 150, opacity: big }}>
        <div style={{ fontFamily: MONO, fontSize: 21, letterSpacing: 5, color: DR.amber }}>
          REMINISCENCE BUMP
        </div>
        <div style={{ fontFamily: FONT, fontSize: 68, letterSpacing: 5, color: DR.milk, marginTop: 12 }}>
          {scene.heading ?? "记忆在十几岁隆起"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 268, top: 486, opacity: big }}>
        <div style={{ fontFamily: MONO, fontSize: 78, fontWeight: 700, color: DR.amberLight, lineHeight: 1 }}>
          {scene.big ?? "13–18"}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 28, color: DR.dim, marginTop: 10, letterSpacing: 2 }}>
          {scene.big2 ?? "男女峰值区间"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 300, top: 906, width: 1320, opacity: note }}>
        <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 2.4, color: "rgba(240,231,214,0.5)" }}>
          {scene.note ?? "JANSSEN 2005 · 千人级样本 · 曲线为示意"}
        </div>
      </div>

      <FinishFX bloom={0.28} grade={[255, 196, 138, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};


/* ============================================================
   4. 十二条「第一次」
   ============================================================ */
export const DrFilmScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const labels: string[] = scene.cells ?? [
    "第一次牵手",
    "第一次写你名字",
    "第一条晚安",
    "雨里共一把伞",
    "自行车后座",
    "第一次心跳失控",
    "第一次吵架",
    "第一次道歉",
    "毕业照",
    "最后一次送我",
    "没说出口的话",
    "没能按下快门",
  ];
  const lit = ip(f, [12, dur - 14], [0, labels.length]);
  const shift = ip(f, [0, dur], [90, -90], Easing.linear);
  const FICONS = [
    "hand",
    "notes",
    "speech",
    "umbrella",
    "bike",
    "heart",
    "tear",
    "speech",
    "photo",
    "train",
    "letter",
    "camera",
  ];
  const cells: FilmCell[] = labels.map((l, i) => ({
    label: l,
    icon: FICONS[i % FICONS.length],
    lit: Math.max(0, Math.min(1, lit - i)),
    blank: i === labels.length - 1,
  }));
  const cap = ip(f, [20, 44], [0, 1]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={1.05} cool={0.9} />
      <div style={{ position: "absolute", left: 0, top: 316, width: 1920 }}>
        <FilmStrip
          x={-100}
          y={0}
          w={2120}
          h={330}
          rot={-2}
          cells={cells}
          shift={shift}
          opacity={0.96}
          index
        />
      </div>

      <div style={{ position: "absolute", left: 150, top: 118, opacity: cap }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          12 EXPOSURES / 第一个夏天
        </div>
        <div style={{ fontFamily: FONT, fontSize: 62, letterSpacing: 5, color: DR.milk, marginTop: 12 }}>
          {scene.heading ?? "那几年，你每天都在经历第一次"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 150, top: 740, opacity: cap }}>
        <div
          style={{ fontFamily: FONT, fontSize: 34, letterSpacing: 3, color: "rgba(240,231,214,0.66)" }}
        >
          {scene.note ?? "第一次越多，那卷胶片越难被洗掉"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 1500, top: 706, opacity: cap }}>
        <div
          style={{ fontFamily: MONO, fontSize: 17, letterSpacing: 2, color: "rgba(240,231,214,0.35)" }}
        >
          EXPOSURE 01 — 12
        </div>
      </div>

      <FinishFX bloom={0.3} grade={[255, 198, 140, 0.06]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ============================================================
   5. 奖赏回路
   ============================================================ */
export const DrBrainScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ip(f, [8, 52], [0, 1]);
  const pulse = 0.6 + 0.4 * Math.sin(f / 7);
  const bar = ip(f, [40, 72], [0, 1]);
  const note = ip(f, [60, 82], [0, 1]);
  const bump = ip(f, [46, 66], [0, 1]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={0.9} cool={1.2} />
      <svg width={980} height={680} style={{ position: "absolute", left: 110, top: 220 }}>
        <g transform="translate(30, 20) scale(1.08)">
          <g strokeDasharray={2600} strokeDashoffset={2600 * (1 - draw)}>
            {/* 大脑外轮廓：额叶 → 顶叶 → 枕叶 */}
            <path
              d="M 168 470 C 112 434 100 348 138 296 C 158 246 206 214 264 216 C 296 176 356 158 406 172 C 444 146 508 152 536 186 C 594 184 644 220 648 270 C 684 306 680 366 644 396 C 630 444 576 468 524 456 C 496 488 442 498 402 476 C 364 502 306 498 276 468 C 226 482 186 482 168 470 Z"
              fill="rgba(232,164,92,0.045)"
              stroke={DR.amber}
              strokeWidth={2.6}
              style={{ filter: "drop-shadow(0 0 14px rgba(232,164,92,0.3))" }}
            />
            {/* 沟回：中央沟、外侧裂、脑回 */}
            <path
              d="M 300 232 C 316 280 310 330 292 372 M 380 190 C 400 240 396 292 376 330 M 466 200 C 486 246 484 296 468 332 M 250 386 C 300 392 344 406 372 428 M 520 400 C 552 392 580 398 600 414"
              fill="none"
              stroke="rgba(232,164,92,0.3)"
              strokeWidth={1.6}
            />
            <path
              d="M 200 320 C 246 306 288 312 316 336"
              fill="none"
              stroke="rgba(232,164,92,0.26)"
              strokeWidth={1.6}
            />
            {/* 小脑 */}
            <path
              d="M 560 430 C 600 424 640 446 644 480 C 648 514 616 532 580 526 C 546 520 528 492 534 466 C 538 450 546 436 560 430 Z"
              fill="rgba(111,164,174,0.08)"
              stroke="rgba(111,164,174,0.6)"
              strokeWidth={2}
            />
            <path
              d="M 552 452 C 584 446 610 458 620 478 M 548 474 C 580 470 604 480 614 494"
              fill="none"
              stroke="rgba(111,164,174,0.35)"
              strokeWidth={1.4}
            />
            {/* 脑干 */}
            <path
              d="M 500 452 C 502 486 496 510 488 530"
              fill="none"
              stroke="rgba(232,164,92,0.55)"
              strokeWidth={7}
              strokeLinecap="round"
            />
          </g>
          <g>
            <circle cx={430} cy={382} r={6 + 3 * pulse} fill={DR.amberLight} opacity={draw} />
            <circle
              cx={430}
              cy={382}
              r={18 + 7 * pulse}
              fill="none"
              stroke={DR.amber}
              strokeWidth={1.2}
              opacity={0.55 * draw}
            />
            <circle cx={520} cy={318} r={5 + 2.5 * pulse} fill={DR.amberLight} opacity={draw} />
            <circle
              cx={520}
              cy={318}
              r={15 + 6 * pulse}
              fill="none"
              stroke={DR.amber}
              strokeWidth={1.1}
              opacity={0.45 * draw}
            />
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: 120, top: 120, opacity: draw }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          REWARD CIRCUIT · VTA / CAUDATE
        </div>
      </div>

      <div style={{ position: "absolute", left: 1200, top: 300, width: 600 }}>
        <div style={{ fontFamily: FONT, fontSize: 42, letterSpacing: 3, color: DR.milk, opacity: draw }}>
          {scene.heading ?? "第一次心动，信号是尖的"}
        </div>
        <svg width={560} height={300} style={{ marginTop: 30, overflow: "visible" }}>
          <line x1={0} y1={260} x2={560} y2={260} stroke="rgba(240,231,214,0.2)" />
          <path
            d="M 0 240 L 96 236 L 150 220 L 194 120 L 226 40 L 264 150 L 322 210 L 430 226 L 560 232"
            fill="none"
            stroke={DR.safe}
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray={900}
            strokeDashoffset={900 * (1 - bump)}
            style={{ filter: "drop-shadow(0 0 12px rgba(200,70,44,0.5))" }}
          />
          <text x={238} y={26} fill={DR.amberLight} fontFamily="monospace" fontSize={18}>
            DOPAMINE
          </text>
        </svg>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 30,
            color: DR.dim,
            opacity: bar,
            letterSpacing: 2,
            marginTop: 12,
          }}
        >
          {scene.big ?? "17 名深爱者 · 同一批区域被点亮"}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 18,
            letterSpacing: 2,
            color: "rgba(240,231,214,0.42)",
            marginTop: 16,
            opacity: note,
          }}
        >
          {scene.note ?? "FISHER, ARON & BROWN 2005"}
        </div>
      </div>

      <FinishFX bloom={0.32} grade={[255, 196, 138, 0.06]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ============================================================
   6. 未完成：断开的胶片
   ============================================================ */
export const DrZeigScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const slide = ip(f, [0, 26], [0, 1]);
  const gap = ip(f, [22, 46], [0, 1]);
  const note = ip(f, [44, 66], [0, 1]);
  const cells: FilmCell[] = [
    { label: "4 月", lit: 1 },
    { label: "5 月", lit: 1 },
    { label: "6 月", lit: 1 },
    { label: "?", lit: 0.2 },
  ];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={0.7} cool={1.15} />
      <div
        style={{
          position: "absolute",
          left: 160 + 60 * slide,
          top: 380,
          transform: `translateX(${-gap * 90}px)`,
        }}
      >
        <FilmStrip x={0} y={0} w={700} h={250} cells={cells} opacity={0.95} />
      </div>
      <div style={{ position: "absolute", left: 960 + gap * 90, top: 380 }}>
        <FilmStrip
          x={0}
          y={0}
          w={700}
          h={250}
          cells={[{ label: "7 月", lit: 0.15 }, { blank: true }, { blank: true }]}
          opacity={0.35 + 0.25 * gap}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 878,
          top: 340,
          width: 5 + 34 * gap,
          height: 330,
          background: `linear-gradient(180deg, transparent, rgba(200,70,44,${0.8 * gap}), transparent)`,
          boxShadow: `0 0 40px rgba(200,70,44,${0.35 * gap})`,
        }}
      />

      <div style={{ position: "absolute", left: 160, top: 128, opacity: ip(f, [6, 30], [0, 1]) }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          UNFINISHED BUSINESS
        </div>
        <div style={{ fontFamily: FONT, fontSize: 70, letterSpacing: 5, color: DR.milk, marginTop: 12 }}>
          {scene.heading ?? "大多数初恋，停在半句话上"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 160, top: 720, opacity: note }}>
        <div style={{ fontFamily: FONT, fontSize: 40, letterSpacing: 3, color: DR.amberLight }}>
          {scene.big ?? "没完成的事，会一直占着脑内存"}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 18,
            letterSpacing: 2.4,
            color: "rgba(240,231,214,0.45)",
            marginTop: 18,
          }}
        >
          {scene.note ?? "ZEIGARNIK 1927 · 未完成目标持续侵入思维"}
        </div>
      </div>

      <BurstFX
        origin={[905, 500]}
        start={Math.round(dur * 0.42)}
        variant="shard"
        count={18}
        color={DR.safe}
        speed={320}
        life={0.9}
        gravity={320}
      />
      <FinishFX bloom={0.27} grade={[255, 196, 138, 0.06]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ============================================================
   7. 显影盘：每次想起都在改写
   ============================================================ */
export const DrRewriteScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const rise = ip(f, [8, 52], [0, 1]);
  const rewrite = ip(f, [Math.round(dur * 0.38), Math.round(dur * 0.62)], [0, 1]);
  const ghosts = ip(f, [Math.round(dur * 0.46), Math.round(dur * 0.74)], [0, 1]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={1.2} cool={0.8} />
      <div style={{ position: "absolute", left: 340, top: 240, width: 980, height: 620 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at 50% 45%, rgba(46,86,96,0.9), rgba(8,14,16,0.96) 68%)",
            border: "2px solid rgba(111,164,174,0.45)",
            boxShadow: "inset 0 0 140px rgba(0,0,0,0.85), 0 30px 100px rgba(0,0,0,0.6)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            top: 46,
            bottom: 46,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at 50% 62%, rgba(111,164,174,0.2), transparent 66%)",
            mixBlendMode: "screen",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 240,
            top: 96 + (1 - rise) * 130,
            width: 500,
            height: 420,
            background: "#1C1712",
            border: "1px solid rgba(240,231,214,0.18)",
            boxShadow: "0 -10px 70px rgba(245,225,190,0.14)",
            transform: `rotate(${-3 + 2 * rewrite}deg) scale(${1 + 0.02 * rewrite})`,
            opacity: 0.35 + 0.65 * rise,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", inset: 20, background: "#14100C" }}>
            <svg width={460} height={380} viewBox="0 0 460 380" style={{ opacity: 0.25 + 0.75 * rise }}>
              <ellipse cx={160} cy={352} rx={110} ry={13} fill="rgba(0,0,0,0.45)" />
              <ellipse cx={296} cy={352} rx={110} ry={13} fill="rgba(0,0,0,0.45)" />
              <g transform={`translate(${-8 * rewrite} 0) translate(66 62) scale(0.86)`}>
                <ellipse cx={100} cy={52} rx={27} ry={32} fill="rgba(206,178,138,0.72)" />
                <path d={FIGURE_BODY} fill="rgba(206,178,138,0.72)" />
              </g>
              <g transform={`translate(${12 * rewrite} 0) translate(252 74) scale(0.8)`}>
                <ellipse cx={100} cy={52} rx={27} ry={32} fill="rgba(206,178,138,0.52)" />
                <path d={FIGURE_BODY} fill="rgba(206,178,138,0.52)" />
              </g>
            </svg>
            <svg
              width={460}
              height={380}
              viewBox="0 0 460 380"
              style={{ position: "absolute", inset: 0, opacity: 0.5 * ghosts }}
            >
              <g transform="translate(96 52) scale(0.86)">
                <ellipse cx={100} cy={52} rx={27} ry={32} fill="none" stroke="rgba(200,70,44,0.7)" strokeWidth={2} />
                <path d={FIGURE_BODY} fill="none" stroke="rgba(200,70,44,0.6)" strokeWidth={2} />
              </g>
              <g transform="translate(228 86) scale(0.8)">
                <ellipse cx={100} cy={52} rx={27} ry={32} fill="none" stroke="rgba(200,70,44,0.6)" strokeWidth={2} />
                <path d={FIGURE_BODY} fill="none" stroke="rgba(200,70,44,0.5)" strokeWidth={2} />
              </g>
            </svg>
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", left: 150, top: 118 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          RECONSOLIDATION
        </div>
        <div style={{ fontFamily: FONT, fontSize: 64, letterSpacing: 5, color: DR.milk, marginTop: 10 }}>
          {scene.heading ?? "每次想起，都在悄悄改写"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 1400, top: 430, width: 400, opacity: rewrite }}>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 36,
            lineHeight: 1.55,
            color: "rgba(240,231,214,0.74)",
            letterSpacing: 2,
            whiteSpace: "pre-line",
          }}
        >
          {scene.big ?? "记忆不是录像带，\n是每次重洗的底片。"}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 17,
            letterSpacing: 2,
            color: "rgba(240,231,214,0.4)",
            marginTop: 22,
          }}
        >
          {scene.note ?? "NADER ET AL. 2000"}
        </div>
      </div>

      <FinishFX bloom={0.3} grade={[255, 198, 140, 0.07]} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ============================================================
   8. 褪色偏差
   ============================================================ */
export const DrFadeScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const shot = ip(f, [6, 38], [0, 1]);
  const fade = ip(f, [30, Math.round(dur * 0.9)], [0, 1]);
  const curve = ip(f, [44, 92], [0, 1]);
  const gapOn = ip(f, [60, 84], [0, 1]);
  const rain = Array.from({ length: 30 }).map((_, i) => ({
    x: 716 + ((i * 53) % 400),
    y: 272 + ((i * 41) % 380),
    len: 24 + ((i * 13) % 28),
  }));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={0.85} cool={1.05} />

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* 照片：雨中的回忆，情绪层逐渐褪去 */}
        <g opacity={shot}>
          <rect x={700} y={246} width={440} height={500} fill="#E7DCC4" opacity={0.94} />
          <rect x={716} y={262} width={408} height={468} fill="#12100E" />
          {rain.map((r, i) => (
            <line
              key={i}
              x1={r.x}
              y1={r.y}
              x2={r.x - 14}
              y2={r.y + r.len}
              stroke={`rgba(120,175,190,${0.5 * (1 - 0.7 * fade)})`}
              strokeWidth={1.8}
            />
          ))}
          <path
            d="M 806 432 C 806 372 852 336 920 336 C 988 336 1034 372 1034 432 Z"
            fill="rgba(240,231,214,0.05)"
            stroke="rgba(240,231,214,0.6)"
            strokeWidth={2.4}
          />
          <path d="M 850 432 L 838 400 M 890 432 L 884 392 M 950 432 L 956 392 M 990 432 L 1002 400" stroke="rgba(240,231,214,0.3)" strokeWidth={1.6} />
          <path d="M 920 432 L 920 512 C 920 530 936 530 942 520" fill="none" stroke="rgba(240,231,214,0.6)" strokeWidth={2.4} />
          <circle cx={920} cy={548} r={25} fill="rgba(240,231,214,0.42)" />
          <path d="M 882 656 C 884 606 898 578 920 578 C 942 578 956 606 958 656 Z" fill="rgba(240,231,214,0.42)" />
          <ellipse cx={920} cy={666} rx={92} ry={11} fill="rgba(0,0,0,0.5)" />
          <circle cx={920} cy={560} r={170 + 40 * fade} fill="url(#warmG)" opacity={0.3 + 0.5 * fade} />
          <rect x={716} y={262} width={408} height={468} fill="#E8A45C" opacity={0.07 * fade} />
        </g>
        <text x={700} y={782} fontFamily="monospace" fontSize={15} letterSpacing={2} fill="rgba(240,231,214,0.45)">
          THE SAME MEMORY · 情绪层褪去
        </text>
        <defs>
          <radialGradient id="warmG">
            <stop offset="0%" stopColor="rgba(255,214,150,0.55)" />
            <stop offset="100%" stopColor="rgba(255,214,150,0)" />
          </radialGradient>
        </defs>

        {/* 右侧小曲线 */}
        <g opacity={0.9}>
          <line x1={1300} y1={660} x2={1800} y2={660} stroke="rgba(240,231,214,0.22)" />
          <line x1={1300} y1={660} x2={1300} y2={372} stroke="rgba(240,231,214,0.16)" />
          <line x1={1300} y1={372} x2={1800} y2={372} stroke="rgba(240,231,214,0.07)" strokeDasharray="4 8" />
          <path
            d="M 1300 380 C 1420 400 1520 500 1660 552 C 1730 576 1770 586 1800 590"
            fill="none"
            stroke={DR.safe}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeDasharray={900}
            strokeDashoffset={900 * (1 - curve)}
          />
          <path
            d="M 1300 420 C 1440 434 1560 466 1680 486 C 1740 496 1775 500 1800 502"
            fill="none"
            stroke={DR.amber}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeDasharray={900}
            strokeDashoffset={900 * (1 - curve)}
            style={{ filter: "drop-shadow(0 0 8px rgba(232,164,92,0.35))" }}
          />
        </g>
      </svg>

      <div style={{ position: "absolute", left: 150, top: 150 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          FADING AFFECT BIAS
        </div>
        <div style={{ fontFamily: FONT, fontSize: 62, letterSpacing: 5, color: DR.milk, marginTop: 12 }}>
          {scene.heading ?? "难过先褪色，美好留下来"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 1320, top: 210, opacity: gapOn, width: 460 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 24, height: 5, background: DR.amber }} />
          <div style={{ fontFamily: FONT, fontSize: 30, color: DR.amberLight, letterSpacing: 2 }}>
            {scene.big ?? "正面情绪 · 残留"}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14 }}>
          <div style={{ width: 24, height: 5, background: DR.safe }} />
          <div style={{ fontFamily: FONT, fontSize: 30, color: DR.safe, letterSpacing: 2 }}>
            {scene.big2 ?? "负面情绪 · 先走"}
          </div>
        </div>
        <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: "rgba(240,231,214,0.4)", marginTop: 20 }}>
          {scene.note ?? "WALKER ET AL. 2003 · 曲线为示意"}
        </div>
      </div>

      <FinishFX bloom={0.27} grade={[255, 196, 138, 0.06]} vignette={0.57} />
    </AbsoluteFill>
  );
};
