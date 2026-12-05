import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { HandsHold, LongShadow, BackFigure } from "./lib/FigureDetails";
import { FilmLook } from "./lib/FilmLook";

const D1: React.FC = () => { const f = useCurrentFrame(); return (
  <FilmLook bloom={0.34} halation={0.2} paper={0.12} grain={0.06} vignette={0.6} warm={0.5}>
    <HandsHold f={f} item="letter" />
  </FilmLook>
); };
const D2: React.FC = () => { const f = useCurrentFrame(); return (
  <FilmLook bloom={0.26} halation={0.14} paper={0.1} grain={0.06} vignette={0.55} warm={0.2}>
    <LongShadow f={f} />
  </FilmLook>
); };
const D3: React.FC = () => { const f = useCurrentFrame(); return (
  <FilmLook bloom={0.28} halation={0.12} paper={0.12} grain={0.06} vignette={0.6} warm={-0.2}>
    <AbsoluteFill style={{ background: "#0B0F10" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 900px 700px at 50% 40%, #223034 0%, #0C1214 52%, #040607 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 760, width: "100%", height: 320, background: "linear-gradient(180deg,#151C1E,#050708)" }} />
      <BackFigure x={960} y={900} scale={1.5} rim="#9FC6D8" />
    </AbsoluteFill>
  </FilmLook>
); };

export const DetailTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={90}><D1 /></Sequence>
    <Sequence from={90} durationInFrames={90}><D2 /></Sequence>
    <Sequence from={180} durationInFrames={90}><D3 /></Sequence>
  </AbsoluteFill>
);
