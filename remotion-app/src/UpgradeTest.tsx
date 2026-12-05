import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BEATS, EASE } from "./theme";
import { BurstFX } from "./lib/ParticlesFX";
import {
  P,
  Solid3D,
  Crystal,
  DepthFloor,
  Crowd,
  ServerAisle,
  Skyline,
  DataStream,
  BeamSweep,
  DotField,
  FinishFX,
  LightPool,
  Ruler3D,
} from "./lib/Spatial";
import {
  KineticTitle,
  NumberRoller3D,
  MorphShape,
  WipeBars,
  GlitchSlices,
  WireGrow,
  RibbonFlow,
  MosaicReveal,
  CharStagger,
  FrameHUD,
} from "./lib/Motion";

/* ============================================================
   升级测试片 · 15s / 450 帧
   验证：3D 物体、人物剪影、场景、数据流、动态排版、
        图形变换、遮罩转场、分层音效、卡点
   ============================================================ */

const SERIF = 'STZhongsong,"华文中宋",STSong,SimSun,serif';
const MONO = 'Consolas,"JetBrains Mono",monospace';

/** 把时间吸附到最近的 BGM 拍点 */
const snap = (t: number) => {
  let best = BEATS[0];
  for (const b of BEATS) if (Math.abs(b - t) < Math.abs(best - t)) best = b;
  return best;
};

const CUTS = [
  { from: 0, to: snap(2.4) },
  { from: snap(2.4), to: snap(5.0) },
  { from: snap(5.0), to: snap(7.6) },
  { from: snap(7.6), to: snap(10.2) },
  { from: snap(10.2), to: snap(12.5) },
  { from: snap(12.5), to: 15.0 },
];

const F = (t: number) => Math.round(t * 30);

/** 每个镜头自己的相机路径 */
const Cam: React.FC<{
  f: number;
  dur: number;
  z?: [number, number];
  x?: [number, number];
  y?: [number, number];
  rot?: [number, number];
  children: React.ReactNode;
}> = ({ f, dur, z = [1.0, 1.06], x = [0, 0], y = [0, 0], rot = [0, 0], children }) => {
  const p = EASE.moveAndSettle(Math.min(1, Math.max(0, f / Math.max(1, dur))));
  const zz = z[0] + (z[1] - z[0]) * p;
  const xx = x[0] + (x[1] - x[0]) * p;
  const yy = y[0] + (y[1] - y[0]) * p;
  const rr = rot[0] + (rot[1] - rot[0]) * p;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${xx}px, ${yy}px) scale(${zz}) rotate(${rr}deg)`,
        transformOrigin: "50% 50%",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/* ---------------- 镜头 1：3D 数字浮出 ---------------- */
const S1: React.FC<{ f: number }> = ({ f }) => {
  const p = Math.min(1, f / 34);
  const drop = EASE.heavyOut(p);
  return (
    <AbsoluteFill style={{ background: P.void, overflow: "hidden" }}>
      <DepthFloor f={f} horizon={620} opacity={0.42 * drop} speed={0.8} />
      <DotField f={f} count={64} color="#5F55B8" depth={1.2} />
      <LightPool x={960} y={470} r={520} color={P.gold} intensity={0.16} breathe={f} />
      <Cam f={f} dur={75} z={[1.02, 1.09]} x={[-14, 10]} y={[8, -6]}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 330,
            display: "flex",
            justifyContent: "center",
            opacity: drop,
            transform: `translateY(${(1 - drop) * 120}px) rotateX(${(1 - drop) * 26}deg)`,
          }}
        >
          <Solid3D text="AGI" size={300} depth={22} rotY={-16 + drop * 16} rotX={8} />
        </div>
        <KineticTitle
          f={f}
          start={12}
          x={150}
          y={720}
          lines={[
            { text: "谁先抵达", size: 48, color: P.cream, font: "serif" },
            { text: "OBSERVATION · 2026", size: 20, color: P.gold, font: "mono", delay: 22 },
          ]}
        />
      </Cam>
      <BeamSweep f={f} start={0} dur={22} angle={104} />
      <BeamSweep f={f} start={40} dur={18} angle={96} />
      <FrameHUD f={f} start={4} label="UPGRADE TEST / 3D" sub="01 — 06" />
      <FinishFX bloom={0.3} />
    </AbsoluteFill>
  );
};

/* ---------------- 镜头 2：人物剪影 ---------------- */
const S2: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: P.void, overflow: "hidden" }}>
    <LightPool x={960} y={520} r={640} color={P.goldDeep} intensity={0.3} breathe={f} />
    <DepthFloor f={f} horizon={600} opacity={0.26} speed={0.5} />
    <Cam f={f} dur={78} z={[1.06, 1.0]} x={[16, -12]} y={[-6, 4]}>
      <Crowd f={f} start={0} baseY={848} count={6} spread={1180} />
      <LightPool x={760} y={500} r={300} color={P.goldLight} intensity={0.14} breathe={f + 20} />
    </Cam>
    <KineticTitle
      f={f}
      start={10}
      x={150}
      y={220}
      lines={[
        { text: "六个人", size: 92, color: P.cream, font: "serif" },
        { text: "六条路线", size: 92, color: P.gold, font: "serif", delay: 8 },
      ]}
    />
    <div style={{ position: "absolute", left: 154, top: 470, fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: P.dim, opacity: Math.min(1, f / 30) }}>
      SILHOUETTE · RIM LIGHT
    </div>
    <FrameHUD f={f} start={2} label="UPGRADE TEST / FIGURE" sub="02 — 06" />
    <FinishFX bloom={0.26} grade={[255, 200, 140, 0.07]} />
  </AbsoluteFill>
);

/* ---------------- 镜头 3：数据中心走廊 ---------------- */
const S3: React.FC<{ f: number }> = ({ f }) => {
  const push = EASE.moveAndSettle(Math.min(1, f / 80));
  return (
    <AbsoluteFill style={{ background: "#03040A", overflow: "hidden" }}>
      <Cam f={f} dur={78} z={[1.0, 1.14]} y={[0, -18]}>
        <ServerAisle f={f} start={0} />
      </Cam>
      <DataStream
        f={f}
        start={6}
        color={P.gold}
        speed={1.2}
        width={1.8}
        paths={[
          "M-60 760 C 420 640, 700 420, 1080 470 S 1600 700, 1980 520",
          "M-60 640 C 520 760, 860 560, 1240 640 S 1700 480, 1980 660",
        ]}
      />
      <div style={{ position: "absolute", left: 150, top: 150, opacity: Math.min(1, f / 20) }}>
        <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: 4, color: P.gold }}>CAPACITY / 2026</div>
      </div>
      <NumberRoller3D f={f} start={10} value={730} digits={3} size={190} suffix="B" x={146} y={200} tilt={10} />
      <KineticTitle
        f={f}
        start={26}
        x={150}
        y={470}
        lines={[
          { text: "算力在烧", size: 62, color: P.cream, font: "serif" },
          { text: "一年 7300 亿美元", size: 34, color: "rgba(240,214,164,0.8)", font: "serif", delay: 12 },
        ]}
      />
      <div style={{ position: "absolute", right: 130, bottom: 120, opacity: 0.5 + 0.5 * Math.sin(f / 9) }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: P.gold, boxShadow: `0 0 16px ${P.gold}` }} />
      </div>
      <FrameHUD f={f} start={2} label="UPGRADE TEST / SCENE" sub="03 — 06" />
      <FinishFX bloom={0.3} grade={[255, 190, 120, 0.05]} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: `linear-gradient(180deg, transparent, ${P.void} 82%)`, opacity: push * 0.6 }} />
    </AbsoluteFill>
  );
};

/* ---------------- 镜头 4：晶体与图形变换 ---------------- */
const S4: React.FC<{ f: number }> = ({ f }) => {
  const spin = f * 0.5;
  return (
    <AbsoluteFill style={{ background: P.void, overflow: "hidden" }}>
      <DotField f={f} count={70} color="#4A4290" depth={1.5} speed={0.4} />
      <Cam f={f} dur={80} z={[1.1, 1.0]} x={[20, -16]} y={[-10, 6]}>
        <Crystal x={1460} y={480} size={320} rot={-8} spin={spin} />
        <MorphShape f={f} start={0} x={840} y={520} size={300} steps={[0, 26, 52]} spin={-spin * 0.6} />
        <WireGrow
          f={f}
          start={6}
          d="M470 400 L700 400 L700 470 L840 470"
          x={0}
          y={0}
          color={P.gold}
          dur={52}
        />
      </Cam>
      <NumberRoller3D f={f} start={18} value={95.8} digits={4} size={120} suffix="%" x={150} y={240} tilt={6} />
      <div style={{ position: "absolute", left: 154, top: 360, fontFamily: SERIF, fontSize: 30, letterSpacing: 2, color: "rgba(240,214,164,0.8)", opacity: Math.min(1, (f - 22) / 16) }}>
        ARC-AGI-2 · 榜面
      </div>
      <Ruler3D f={f} x={260} y={860} width={1400} ticks={44} progress={Math.min(1, f / 60)} tilt={38} />
      <FrameHUD f={f} start={2} label="UPGRADE TEST / OBJECT" sub="04 — 06" />
      <FinishFX bloom={0.34} />
    </AbsoluteFill>
  );
};

/* ---------------- 镜头 5：城市与光带 ---------------- */
const S5: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "#05060C", overflow: "hidden" }}>
    <Cam f={f} dur={70} z={[1.02, 1.08]} x={[-10, 12]} y={[6, -4]}>
      <Skyline f={f} start={0} y={812} opacity={0.95} />
      <LightPool x={1240} y={760} r={420} color={P.gold} intensity={0.2} breathe={f} />
      <RibbonFlow f={f} start={4} y={930} count={3} color={P.gold} amplitude={28} opacity={0.32} />
    </Cam>
    <KineticTitle
      f={f}
      start={12}
      x={150}
      y={200}
      lines={[
        { text: "但裁判席", size: 78, color: P.cream, font: "serif" },
        { text: "是空的", size: 78, color: P.gold, font: "serif", delay: 10 },
      ]}
    />
    <CharStagger
      f={f}
      start={18}
      text="NO JUDGE · NO SIGN-OFF"
      size={22}
      color="rgba(224,221,236,0.72)"
      x={154}
      y={414}
      spacing={4}
      stagger={1.2}
    />
    <FrameHUD f={f} start={2} label="UPGRADE TEST / CITY" sub="05 — 06" />
    <FinishFX bloom={0.32} grade={[255, 198, 132, 0.07]} />
  </AbsoluteFill>
);

/* ---------------- 镜头 6：收束 ---------------- */
const S6: React.FC<{ f: number }> = ({ f }) => {
  const p = EASE.moveAndSettle(Math.min(1, f / 40));
  return (
    <AbsoluteFill style={{ background: P.void, overflow: "hidden" }}>
      <DotField f={f} count={50} color="#3E3878" depth={1.4} speed={0.3} />
      <LightPool x={960} y={470} r={500} color={P.goldDeep} intensity={0.18} breathe={f} />
      <Cam f={f} dur={72} z={[1.04, 1.0]} y={[0, 0]}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", opacity: p }}>
          <Solid3D text="UNCONFIRMED" size={132} depth={16} rotY={8 - p * 8} rotX={6} face={`linear-gradient(160deg, ${P.cream} 0%, ${P.gold} 46%, ${P.goldDeep} 100%)`} />
        </div>
      </Cam>
      <KineticTitle
        f={f}
        start={16}
        x={150}
        y={640}
        lines={[
          { text: "问题不是谁先到", size: 56, color: P.cream, font: "serif" },
          { text: "是谁有权说「到了」", size: 56, color: P.gold, font: "serif", delay: 10 },
        ]}
      />
      <BurstFX origin={[960, 470]} start={10} variant="ring" color={P.gold} speed={900} life={1.3} rings={3} />
      <BurstFX origin={[960, 470]} start={14} variant="spark" color="#F0D6A4" count={52} speed={560} life={1.0} />
      <FrameHUD f={f} start={0} label="UPGRADE TEST / END" sub="06 — 06" />
      <FinishFX bloom={0.38} />
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(0, (f - 62) / 10) * 0.9 }} />
    </AbsoluteFill>
  );
};

const SCENE_LIST = [S1, S2, S3, S4, S5, S6];

/* ---------------- 音效表（绑动作帧） ---------------- */
type Cue = { f: number; src: string; v: number; dur?: number };
const CUES: Cue[] = [
  // S1
  { f: 0, src: "x-riser-long", v: 0.5, dur: 100 },
  { f: 2, src: "x-air-whoosh", v: 0.32 },
  { f: 30, src: "x-hybrid-impact", v: 0.62 },
  { f: 30, src: "x-sub-drop", v: 0.42 },
  { f: 46, src: "x-glass-shimmer", v: 0.26 },
  { f: 58, src: "x-metallic-hit", v: 0.22 },
  // S2
  { f: F(CUTS[1].from), src: "x-reverse-swell", v: 0.4, dur: 60 },
  { f: F(CUTS[1].from) + 14, src: "x-sub-drop", v: 0.36 },
  { f: F(CUTS[1].from) + 30, src: "tick-soft", v: 0.2 },
  { f: F(CUTS[1].from) + 48, src: "x-glass-shimmer", v: 0.22 },
  // S3
  { f: F(CUTS[2].from), src: "x-air-whoosh", v: 0.34 },
  { f: F(CUTS[2].from) + 2, src: "x-ambient-drone", v: 0.12, dur: 160 },
  { f: F(CUTS[2].from) + 8, src: "x-data-scan", v: 0.4 },
  { f: F(CUTS[2].from) + 26, src: "x-deep-boom", v: 0.5 },
  { f: F(CUTS[2].from) + 44, src: "x-mechanical-lock", v: 0.3 },
  // S4
  { f: F(CUTS[3].from), src: "x-metallic-hit", v: 0.42 },
  { f: F(CUTS[3].from) + 16, src: "x-tense-pulse", v: 0.28, dur: 70 },
  { f: F(CUTS[3].from) + 30, src: "x-data-scan", v: 0.26 },
  { f: F(CUTS[3].from) + 58, src: "x-glass-shimmer", v: 0.24 },
  // S5
  { f: F(CUTS[4].from), src: "x-reverse-swell", v: 0.36 },
  { f: F(CUTS[4].from) + 12, src: "x-deep-boom", v: 0.34 },
  { f: F(CUTS[4].from) + 34, src: "x-air-whoosh", v: 0.24 },
  { f: F(CUTS[4].from) + 52, src: "x-glass-shimmer", v: 0.2 },
  // S6
  { f: F(CUTS[5].from), src: "x-hybrid-impact", v: 0.66 },
  { f: F(CUTS[5].from) + 2, src: "x-sub-drop", v: 0.44 },
  { f: F(CUTS[5].from) + 10, src: "x-metallic-hit", v: 0.3 },
  { f: F(CUTS[5].from) + 26, src: "x-glass-shimmer", v: 0.26 },
  { f: F(CUTS[5].from) + 44, src: "x-air-whoosh", v: 0.2 },
];

const UpSfx: React.FC<Cue> = ({ f, src, v, dur }) => (
  <Sequence from={f} durationInFrames={dur ?? 110} layout="none">
    <Audio src={staticFile(`audio/sfx/${src}.wav`)} volume={Math.min(1.6, v * 1.6)} />
  </Sequence>
);

/* ---------------- 主组件 ---------------- */
export const UpgradeTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const bgmVol = (f: number) => {
    // 关键冲击帧压低 BGM
    const ducks = CUES.filter((c) => c.src.includes("impact") || c.src.includes("boom") || c.src.includes("sub-drop")).map((c) => c.f);
    let v = 0.8;
    for (const d of ducks) if (f >= d - 1 && f < d + 16) v = Math.min(v, 0.38);
    return v;
  };
  return (
    <AbsoluteFill style={{ background: P.void }}>
      <Audio src={staticFile("audio/bgm.m4a")} volume={bgmVol} />
      {CUES.map((c, i) => (
        <UpSfx key={i} {...c} />
      ))}
      {SCENE_LIST.map((Scene, i) => {
        const from = F(CUTS[i].from);
        const to = F(CUTS[i].to);
        const dur = Math.max(1, to - from);
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`s${i + 1}`}>
            <Scene f={frame - from} />
            {/* 转场：每个切点不同 */}
            {i > 0 ? (
              <>
                <GlitchSlices f={frame - from} start={0} dur={9} color={P.goldLight} />
                <WipeBars f={frame - from} start={0} dur={14} count={10} color={P.gold} />
              </>
            ) : null}
            {i === 2 || i === 4 ? <MosaicReveal f={frame - from} start={0} color={P.void} mode="in" /> : null}
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(0, (frame - (durationInFrames - 10)) / 10) }} />
    </AbsoluteFill>
  );
};

export const UPGRADE_FRAMES = F(15);