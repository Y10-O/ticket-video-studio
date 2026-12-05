import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate, Easing, Audio, staticFile } from "remotion";
import { RainWindow, NightStreet, StudyRoom, Church, Stairs } from "./lib/SceneLibrary";
import { FilmLook } from "./lib/FilmLook";
import { LiquidWipe, LightLeak, IrisOpen, InkSpread } from "./lib/TransitionsFX";
import { useFontReady } from "./lib/Stage";

/* ============================================================
   TrailerTest · 30 秒连续片段
   雨窗 → 夜街 → 书房 → 教堂 → 台阶
   每场独立运镜，场间覆盖式转场
   ============================================================ */

const SEG = 180;
const CAM: React.FC<{ f: number; from: number; to: number; ox?: string; oy?: string; dx?: number }> = ({
  f,
  from,
  to,
  ox = "50%",
  oy = "55%",
  dx = 0,
}) => {
  const s = interpolate(f, [0, SEG], [from, to], { extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0, 0.25, 1) });
  const x = interpolate(f, [0, SEG], [0, dx], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ transform: `scale(${s}) translateX(${x}px)`, transformOrigin: `${ox} ${oy}` }}>
      {null}
    </AbsoluteFill>
  );
};

const Cap: React.FC<{ text: string; color: string; f: number; veil?: string }> = ({ text, color, f, veil }) => {
  const a = interpolate(f, [14, 40, 150, 172], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(f, [14, 160], [8, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, top: 940 + y, width: "100%", textAlign: "center", opacity: a }}>
      <span
        style={{
          display: "inline-block",
          padding: veil ? "10px 30px 12px" : 0,
          background: veil,
          fontFamily: 'NotoSerifSC, "Songti SC", SimSun, serif',
          fontSize: 46,
          letterSpacing: 2,
          color,
          textShadow: veil ? "0 1px 2px rgba(255,255,255,0.35)" : "0 3px 18px rgba(0,0,0,0.85)",
        }}
      >
        {text}
      </span>
    </div>
  );
};

const S1: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, SEG], [1.0, 1.06], { extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0, 0.25, 1) });
  return (
    <AbsoluteFill>
      <FilmLook bloom={0.3} halation={0.15} paper={0.12} grain={0.06} vignette={0.58} warm={-0.3}>
        <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "52% 52%" }}>
          <RainWindow f={f} />
        </AbsoluteFill>
      </FilmLook>
      <Cap text="雨下了整整一夜，他一直没有睡。" color="#E2EBF2" f={f} />
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, SEG], [1.04, 1.0], { extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0, 0.25, 1) });
  const x = interpolate(f, [0, SEG], [24, -24], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <FilmLook bloom={0.28} halation={0.16} paper={0.1} grain={0.065} vignette={0.6} warm={-0.4}>
        <AbsoluteFill style={{ transform: `scale(${s}) translateX(${x}px)`, transformOrigin: "50% 58%" }}>
          <NightStreet f={f} />
        </AbsoluteFill>
      </FilmLook>
      <Cap text="他在街上走了很久，没有人叫住他。" color="#E9EEF0" f={f} />
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, SEG], [1.0, 1.045], { extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0, 0.2, 1) });
  return (
    <AbsoluteFill>
      <FilmLook bloom={0.32} halation={0.2} paper={0.14} grain={0.06} vignette={0.55} warm={0.55}>
        <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "58% 76%" }}>
          <StudyRoom f={f} />
        </AbsoluteFill>
      </FilmLook>
      <Cap text="桌上有封信，写了三年也没寄出去。" color="#F4E8D4" f={f} />
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, SEG], [1.1, 1.0], { extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0, 0.2, 1) });
  return (
    <AbsoluteFill>
      <FilmLook bloom={0.26} halation={0.12} paper={0.1} grain={0.06} vignette={0.58} warm={-0.2}>
        <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "50% 34%" }}>
          <Church f={f} />
        </AbsoluteFill>
      </FilmLook>
      <Cap text="他跪下来，第一次开口说话。" color="#E6EDF0" f={f} />
    </AbsoluteFill>
  );
};

const S5: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, SEG], [1.14, 1.0], { extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0, 0.2, 1) });
  return (
    <AbsoluteFill>
      <FilmLook bloom={0.24} halation={0.1} paper={0.14} grain={0.065} vignette={0.5} warm={-0.1}>
        <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "68% 74%" }}>
          <Stairs f={f} />
        </AbsoluteFill>
      </FilmLook>
      <Cap text="门一直开着，他却没有进去。" color="#1E262B" f={f} veil="rgba(238,242,244,0.78)" />
    </AbsoluteFill>
  );
};

export const TrailerTest: React.FC = () => {
  useFontReady();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("audio/bgm.m4a")} volume={0.68} />
      <Sequence durationInFrames={SEG}><S1 /></Sequence>
      <Sequence from={SEG} durationInFrames={SEG}><S2 /></Sequence>
      <Sequence from={SEG * 2} durationInFrames={SEG}><S3 /></Sequence>
      <Sequence from={SEG * 3} durationInFrames={SEG}><S4 /></Sequence>
      <Sequence from={SEG * 4} durationInFrames={SEG}><S5 /></Sequence>

      {/* 覆盖式转场 */}
      <LiquidWipe start={SEG - 12} dur={22} color="rgba(4,8,12,0.96)" edge="rgba(150,190,205,0.4)" />
      <LightLeak start={SEG * 2 - 12} dur={22} color="rgba(255,180,100,0.5)" />
      <IrisOpen start={SEG * 3 - 12} dur={24} x={50} y={40} color="rgba(3,6,9,0.96)" />
      <InkSpread start={SEG * 4 - 12} dur={24} color="rgba(10,14,16,0.95)" />
    </AbsoluteFill>
  );
};
