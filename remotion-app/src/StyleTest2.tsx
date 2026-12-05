import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate, Easing } from "remotion";
import {
  FogSky,
  PrisonBars,
  BreadGlow,
  NightLake,
  HouseSilhouette,
  GreenLight,
  Pier,
  StageFinish,
} from "./lib/MinimalStage";
import { ShadowFigure } from "./lib/ShadowTheatre";
import { FilmLook } from "./lib/FilmLook";

/* ============================================================
   StyleTest2 · 极简文学舞台验证
   A 0–150：悲惨世界式（雾 / 铁栏 / 小人物 / 面包暖点）
   B 150–300：盖茨比式（夜湖 / 豪宅 / 绿灯 / 码头小人）
   ============================================================ */

const Cap: React.FC<{ text: string; y?: number; size?: number; color?: string; opacity?: number }> = ({
  text,
  y = 978,
  size = 42,
  color = "#F2EFE8",
  opacity = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: y,
      width: "100%",
      textAlign: "center",
      fontFamily: 'NotoSerifSC, "Songti SC", SimSun, serif',
      fontSize: size,
      letterSpacing: 2,
      color,
      opacity,
      textShadow: "0 2px 14px rgba(0,0,0,0.55)",
    }}
  >
    {text}
  </div>
);

const SceneC: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 150], [1.045, 1.0], { extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const breadA = interpolate(f, [18, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const figA = interpolate(f, [6, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const capA = interpolate(f, [40, 64], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <FilmLook bloom={0.22} halation={0.10} paper={0.20} grain={0.075} vignette={0.50} warm={-0.3}>
    <AbsoluteFill style={{ background: "#0A0B0A" }}>
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "52% 60%" }}>
        <FogSky f={f} />
        <PrisonBars f={f} x={-10} width={470} count={7} />
        <div style={{ opacity: figA }}>
          <ShadowFigure x={610} y={842} scale={0.50} pose="stand" rim="#9FA5A0" lean={1.5} breathe={Math.sin(f / 44)} />
        </div>
        <div style={{ opacity: breadA }}>
          <BreadGlow f={f} x={1205} y={688} s={1.05} />
        </div>
        <Cap text="为了姐姐家七个饿瘦的孩子，" y={902} color="#EFEDE7" opacity={capA} />
        <Cap text="他偷了一块面包。" y={958} color="#EFEDE7" opacity={capA} />
      </AbsoluteFill>
    </AbsoluteFill>
    </FilmLook>
  );
};

const SceneD: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 150], [1.02, 1.07], { extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const houseA = interpolate(f, [0, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const greenA = interpolate(f, [16, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const figA = interpolate(f, [40, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const capA = interpolate(f, [58, 86], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <FilmLook bloom={0.30} halation={0.14} paper={0.10} grain={0.06} vignette={0.62} warm={-0.5}>
    <AbsoluteFill style={{ background: "#020305" }}>
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "58% 56%" }}>
        <NightLake f={f} horizon={560} />
        <div style={{ opacity: houseA }}>
          <HouseSilhouette x={1490} y={560} s={0.62} windows={9} light="#F0C070" />
        </div>
        <div style={{ opacity: greenA }}>
          <GreenLight f={f} x={612} y={432} waterY={560} s={1.0} />
        </div>
        <Pier x={612} y={556} w={260} s={1.0} />
        <div style={{ opacity: figA }}>
          <ShadowFigure x={612} y={552} scale={0.34} pose="stand" rim="#3E7A68" lean={0} breathe={Math.sin(f / 46)} />
        </div>
        <Cap text="他伸出双手，去够那盏绿灯。" y={902} color="#EDEEE9" opacity={capA} />
        <Cap text="那盏灯，其实一直很普通。" y={958} color="#A8B4AE" opacity={capA} />
      </AbsoluteFill>
    </AbsoluteFill>
    </FilmLook>
  );
};

export const StyleTest2: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={150} name="C-悲惨世界">
      <SceneC />
    </Sequence>
    <Sequence from={150} durationInFrames={150} name="D-盖茨比">
      <SceneD />
    </Sequence>
  </AbsoluteFill>
);