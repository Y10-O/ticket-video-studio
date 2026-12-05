import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { RainWindow, NightStreet, StudyRoom, Church, Stairs, SCENE_TONES } from "./lib/SceneLibrary";
import { FilmLook } from "./lib/FilmLook";

const Wrap: React.FC<{ children: React.ReactNode; warm?: number; bloom?: number }> = ({ children, warm = 0, bloom = 0.26 }) => (
  <FilmLook bloom={bloom} halation={0.14} paper={0.12} grain={0.06} vignette={0.55} warm={warm}>
    {children}
  </FilmLook>
);

const Cap: React.FC<{ text: string; color?: string }> = ({ text, color = "#EFEDE6" }) => (
  <div style={{ position: "absolute", left: 0, top: 956, width: "100%", textAlign: "center", fontFamily: 'NotoSerifSC, "Songti SC", SimSun, serif', fontSize: 44, letterSpacing: 2, color, textShadow: "0 3px 16px rgba(0,0,0,0.75)" }}>
    {text}
  </div>
);

const S1: React.FC = () => { const f = useCurrentFrame(); return <Wrap><RainWindow f={f} /><Cap text="雨下了整整一夜，他一直没有睡。" color="#E4EDF2" /></Wrap>; };
const S2: React.FC = () => { const f = useCurrentFrame(); return <Wrap warm={-0.4}><NightStreet f={f} /><Cap text="他在街上走了很久，没有人叫住他。" /></Wrap>; };
const S3: React.FC = () => { const f = useCurrentFrame(); return <Wrap warm={0.6}><StudyRoom f={f} /><Cap text="桌上有封信，写了三年也没寄出去。" color="#F2E6D2" /></Wrap>; };
const S4: React.FC = () => { const f = useCurrentFrame(); return <Wrap><Church f={f} /><Cap text="他跪下来，第一次开口说话。" color="#E8EEF2" /></Wrap>; };
const S5: React.FC = () => { const f = useCurrentFrame(); return <Wrap><Stairs f={f} /><Cap text="门一直开着，他却没有进去。" color="#20282E" /></Wrap>; };

export const SceneTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={60}><S1 /></Sequence>
    <Sequence from={60} durationInFrames={60}><S2 /></Sequence>
    <Sequence from={120} durationInFrames={60}><S3 /></Sequence>
    <Sequence from={180} durationInFrames={60}><S4 /></Sequence>
    <Sequence from={240} durationInFrames={60}><S5 /></Sequence>
  </AbsoluteFill>
);
