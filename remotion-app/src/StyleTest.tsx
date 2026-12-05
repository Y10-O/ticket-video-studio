import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate, Easing, Img, staticFile } from "remotion";
import {
  SH,
  ShadowRoom,
  DoorFrame,
  HangingLamp,
  ShadowFigure,
  TopHat,
  Beetle,
  LightDust,
  LedgerLine,
  ShadowCaption,
} from "./lib/ShadowTheatre";
import { CS, CosmicBg, Bokeh, Motes, RainStreaks, GlowText, OrbitRing, CosmicCaption } from "./lib/CosmicField";
import { FinishFX } from "./lib/Spatial";
import { useFontReady } from "./lib/Stage";
import { FilmLook } from "./lib/FilmLook";

/* ============================================================
   StyleTest · 两种参考语法验证
   A 0–150：皮影剧场（变形记式）
   B 150–300：星尘场（百年孤独式）
   ============================================================ */

const Camera: React.FC<{ f: number; from: number; to: number; children: React.ReactNode }> = ({ f, from, to, children }) => {
  const s = interpolate(f, [0, 150], [from, to], { extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "50% 55%" }}>
      {children}
    </AbsoluteFill>
  );
};

/* ---------------- A 皮影剧场 ---------------- */
const SceneA: React.FC = () => {
  useFontReady();
  const f = useCurrentFrame();
  const figureIn = (d: number) => interpolate(f, [d, d + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineP = interpolate(f, [26, 92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const beetle = interpolate(f, [0, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <FilmLook bloom={0.28} halation={0.18} paper={0.14} grain={0.06} vignette={0.68} warm={0.5} brightness={0.98}>
    <AbsoluteFill style={{ background: "#050505" }}>
      <Camera f={f} from={1.0} to={1.055}>
        <Img src={staticFile("ref/room_v2.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.92) contrast(1.06) saturate(1.05)" }} />

        {/* 壁纸纹理：只在中右侧受光区淡显 */}
        <div style={{ position: "absolute", inset: 0, opacity: 0.16, mixBlendMode: "overlay", maskImage: "radial-gradient(ellipse 760px 820px at 1520px 300px, #000 0%, transparent 74%)", WebkitMaskImage: "radial-gradient(ellipse 760px 820px at 1520px 300px, #000 0%, transparent 74%)" }}>
          <svg width="100%" height="100%">
            <defs>
              <pattern id="wp2" width="120" height="150" patternUnits="userSpaceOnUse">
                <path d="M60 58 C48 46 46 28 56 20 C58 32 62 34 64 28 C66 36 71 34 72 22 C82 30 78 48 68 58 Z M62 58 L62 96 M62 74 C52 68 46 70 42 76 M62 82 C72 76 78 78 82 84" fill="none" stroke="#F2C46B" strokeWidth="2.2" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#wp2)" />
          </svg>
        </div>

        {/* 吊灯光锥 */}
        <div style={{ position: "absolute", left: 980, top: 250, width: 660, height: 740, clipPath: "polygon(44% 0%, 56% 0%, 100% 100%, 0% 100%)", background: "linear-gradient(180deg, rgba(255,214,150,0.16) 0%, rgba(255,196,120,0.05) 46%, transparent 90%)", filter: "blur(22px)", mixBlendMode: "screen" }} />

        {/* 前景：左侧门垛（虚化），形成框中框 */}
        <div style={{ position: "absolute", left: -30, top: -20, width: 210, height: 1140, background: "linear-gradient(90deg,#0A0806 0%,#0D0A07 58%,rgba(12,9,6,0.55) 82%,transparent 100%)", filter: "blur(3px)" }} />
        <div style={{ position: "absolute", left: 150, top: 0, width: 8, height: 1080, background: "linear-gradient(180deg,rgba(255,210,140,0.18),rgba(255,190,110,0.04))", filter: "blur(2px)" }} />
        {/* 前景：右下角虚化的家具边缘 */}
        <div style={{ position: "absolute", left: 1500, top: 760, width: 480, height: 340, background: "radial-gradient(ellipse at 60% 40%, rgba(20,14,8,0.95) 0%, rgba(8,6,4,0.75) 55%, transparent 80%)", filter: "blur(16px)" }} />

        {/* 前景压暗：让视线集中到人物与光 */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 560, height: "100%", background: "linear-gradient(90deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)" }} />
        <div style={{ position: "absolute", left: 0, top: 860, width: "100%", height: 220, background: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.55) 100%)" }} />

        {/* 人物：经理 / 父亲 / 妹妹 */}
        <div style={{ opacity: figureIn(14) }}>
          <ShadowFigure x={1050} y={906} scale={0.86} pose="reach" rim={SH.warmHi} lean={-1} breathe={Math.sin(f / 34)} />
          <TopHat x={1010} y={930} scale={1.0} rim={SH.warmHi} />
        </div>
        <div style={{ opacity: figureIn(34) }}>
          <ShadowFigure x={1272} y={912} scale={0.95} pose="stand" rim={SH.warm} lean={1.2} breathe={Math.sin(f / 40 + 1)} />
        </div>
        <div style={{ opacity: figureIn(52) }}>
          <ShadowFigure x={1470} y={902} scale={0.82} pose="woman" rim={SH.warm} lean={2.5} breathe={Math.sin(f / 44 + 2)} />
        </div>

        {/* 前景虫子 */}
        <div style={{ opacity: beetle }}>
          <Beetle x={430} y={1000} scale={1.20} rim="#C08034" crawl={f} />
        </div>

        {/* 叠在场景里的信息图形 */}
        <LedgerLine f={f} x={860} y={76} w={620} h={300} progress={lineP} />

        <ShadowCaption text="经理冷冷指责他最近业绩越来越差，" y={946} size={58} />
      </Camera>

    </AbsoluteFill>
    </FilmLook>
  );
};

/* ---------------- B 星尘场 ---------------- */
const SceneB: React.FC = () => {
  const f = useCurrentFrame();
  const ringP = interpolate(f, [10, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.25, 0, 0.2, 1) });
  const textA = interpolate(f, [18, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subA = interpolate(f, [46, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <FilmLook bloom={0.34} halation={0.16} paper={0.10} grain={0.055} vignette={0.60} warm={0.4} brightness={1.0}>
    <AbsoluteFill style={{ background: CS.void }}>
      <Camera f={f} from={1.07} to={1.0}>
        <CosmicBg f={f} hue="warm" />
        <Bokeh f={f} count={46} depth={0.25} seed={1} color={CS.amber} opacity={0.9} />
        <Bokeh f={f} count={26} depth={0.85} seed={2} color={CS.warmHi} opacity={0.7} />
        <Motes f={f} count={180} />
        <RainStreaks f={f} count={90} opacity={0.16} />

        <OrbitRing f={f} x={960} y={470} r={330} color={CS.warmHi} progress={ringP} spark={3} />
        <GlowText text="马孔多在下雨" size={158} y={392} opacity={textA} />

        <CosmicCaption text="“奥雷里亚诺，马孔多在下雨。”" y={858} size={40} opacity={subA} />
        <CosmicCaption text="那封电报里的孤独，永远停在了这一句。" y={976} size={40} opacity={subA} />
      </Camera>

    </AbsoluteFill>
    </FilmLook>
  );
};

export const StyleTest: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={150} name="A-皮影剧场">
        <SceneA />
      </Sequence>
      <Sequence from={150} durationInFrames={150} name="B-星尘场">
        <SceneB />
      </Sequence>
    </AbsoluteFill>
  );
};