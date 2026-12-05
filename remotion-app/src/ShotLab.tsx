import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { PaperWorld, PaperBed, PaperWindow, PaperDoor } from "./lib/PaperStage";
import { Puppet } from "./lib/Puppet";
import { FramingOverlay, DriftFog } from "./lib/ShotGrammar";
import { CameraRig, type MoveKind } from "./lib/Camera";
import { Ambience } from "./lib/Ambience";
import { Actor, type ActorClip, type ActorKind } from "./lib/Actor";
import { CurtainSway, CandleFlame, Steam, FallingPapers, SwingLamp, DropsOnGlass, SmokePuff } from "./lib/Living";

/* ShotLab：机位 / 运镜 / 环境声的回归测试台。
   每个镜头 90 帧，检查 POV 腿、越肩、低机位、背后跟随是否压住主体。 */

const Scene: React.FC<{ kind: "pov" | "otsL" | "low" | "behind"; cam: MoveKind }> = ({ kind, cam }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <CameraRig kind={cam} amplitude={1}>
        <PaperWorld tone={kind === "low" ? "coffee" : "night"} floorY={820}>
          <PaperWindow x={1180} y={170} w={380} h={440} moon city rain />
          <PaperBed x={520} y={820} w={760} lit={kind === "low"} />
          <PaperDoor x={120} bottom={820} w={240} h={540} open={0.3} beyond="light" />
          <Puppet x={820} y={820} f={f} scale={1.0} mode="idle" kind="woman" accent="#8C4A2A" rim="rgba(255,220,160,0.34)" />
          <Puppet x={1010} y={820} f={f} scale={0.9} mode="idle" kind="clerk" accent="#4A3420" rim="rgba(255,220,160,0.30)" />
          <DriftFog f={f} light={kind === "low"} />
          <FramingOverlay kind={kind} f={f} light={kind === "low"} />
        </PaperWorld>
      </CameraRig>
    </AbsoluteFill>
  );
};

export const ShotLab: React.FC = () => (
  <AbsoluteFill style={{ background: "#04070C" }}>
    <Sequence from={0} durationInFrames={90}>
      <Scene kind="pov" cam="tiltUp" />
    </Sequence>
    <Sequence from={90} durationInFrames={90}>
      <Scene kind="otsL" cam="dollyIn" />
    </Sequence>
    <Sequence from={180} durationInFrames={90}>
      <Scene kind="low" cam="lowPush" />
    </Sequence>
    <Sequence from={270} durationInFrames={90}>
      <Scene kind="behind" cam="arcL" />
    </Sequence>
  </AbsoluteFill>
);

/* AmbTest：环境声回归。0–2s 雨、2–4s 火车、4–6s 钟。 */
export const AmbTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#04070C" }}>
    <Sequence from={0} durationInFrames={60}>
      <Ambience name="rain" />
    </Sequence>
    <Sequence from={60} durationInFrames={60}>
      <Ambience name={["train", "room"]} />
    </Sequence>
    <Sequence from={120} durationInFrames={60}>
      <Ambience name="clock" />
    </Sequence>
  </AbsoluteFill>
);
/* LivingLab：会动的道具回归 */
export const LivingLab: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0B1A26,#04070C)" }}>
      <PaperWindow x={1400} y={120} w={360} h={420} moon city />
      <DropsOnGlass x={1414} y={134} w={332} h={392} count={12} />
      <CurtainSway x={1280} y={120} w={150} h={420} color="rgba(245,235,211,0.8)" speed={38} />
      <SwingLamp x={520} y={0} len={220} />
      <CandleFlame x={430} y={760} s={1.1} />
      <Steam x={400} y={540} w={90} h={260} count={5} opacity={0.55} />
      <FallingPapers x={760} y={180} w={520} h={620} count={6} />
      <SmokePuff x={1300} y={760} count={5} spread={140} />
      <Puppet x={900} y={820} f={f} scale={1.0} mode="idle" kind="man" rim="rgba(255,220,160,0.34)" />
    </AbsoluteFill>
  );
};

/* ActorLab：骨骼动画回归（14 个片段里挑 7 个同时演） */
export const ActorLab: React.FC = () => {
  const f = useCurrentFrame();
  const items: { clip: ActorClip; kind: ActorKind; x: number; accent?: string; flip?: boolean }[] = [
    { clip: "walk", kind: "man", x: 190 },
    { clip: "run", kind: "girl", x: 430, accent: "#2F4A52" },
    { clip: "play", kind: "girl", x: 680, accent: "#8C4A2A", flip: true },
    { clip: "carry", kind: "woman", x: 930, accent: "#4A3420" },
    { clip: "throw", kind: "man", x: 1180, flip: true },
    { clip: "cower", kind: "clerk", x: 1420, accent: "#6E5A32" },
    { clip: "climb", kind: "man", x: 1660, flip: true },
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 64% at 50% 24%, #F3E8D2 0%, #DCC9A8 52%, #B49B74 100%)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 826, height: 3, background: "rgba(90,60,30,0.35)" }} />
      {items.map((it, i) => (
        <React.Fragment key={i}>
          <Actor x={it.x} y={820} f={f} scale={0.86} clip={it.clip} kind={it.kind} phase={i * 11} accent={it.accent} flip={it.flip} rim="rgba(255,220,160,0.36)" />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
