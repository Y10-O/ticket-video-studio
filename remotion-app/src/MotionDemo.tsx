import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import {
  DrawPaths,
  HandDrawn,
  GodRays,
  BokehField,
  DustMotes,
  GlowTrail,
  SketchMark,
  SpringPop,
  TickerNumber,
  HighlightSweep,
  FilmGrain,
  SoftGlow,
  PulseRing,
} from "./lib/RefinedFX";
import { LiquidWipe, LightLeak, IrisOpen } from "./lib/TransitionsFX";
import { CameraRig, DepthVignette } from "./lib/Camera";
import { FONT, MONO } from "./theme";

/* ============================================================
   MotionDemo：真实知识镜头示例（15s / 450 帧）
   用新动效层做一个「4 个月 vs 4 年」的三镜短片，
   验证组件在正式内容里的质感。
   ============================================================ */

const BG = "#060D16";
const GOLD = "#D9B87C";
const FOAM = "#9FC6C9";
const CREAM = "#F2EEE4";

const Shot1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <CameraRig kind="pushIn">
        <AbsoluteFill style={{ background: BG }}>
          <GodRays x={1420} y={-60} count={7} spread={64} angle={100} color="rgba(217,184,124,0.08)" />
          <BokehField count={10} color="rgba(159,198,201,0.12)" />
          <DustMotes count={34} opacity={0.45} />
          <HandDrawn amp={0.5} every={3}>
            <DrawPaths
              penTip
              start={6}
              penColor="#FFF2D0"
              paths={[
                { d: "M 180 820 C 380 800 500 560 700 520 C 820 496 900 540 980 600 C 1120 700 1260 790 1500 806", color: GOLD, width: 3.4, dur: 62 },
                { d: "M 180 820 L 1500 820", color: "rgba(159,198,201,0.38)", width: 1.4, dur: 30, delay: 52 },
                { d: "M 700 820 L 700 520", color: "rgba(159,198,201,0.28)", width: 1.2, dur: 24, delay: 68 },
              ]}
            />
          </HandDrawn>
          <SketchMark kind="circle" x={620} y={430} w={190} h={190} color={GOLD} start={58} dur={20} />
          <GlowTrail d="M 180 820 C 380 800 500 560 700 520" start={40} dur={50} color="#F6E2B8" size={4} trail={10} />
          <SoftGlow x={700} y={520} r={120} color="rgba(217,184,124,0.28)" intensity={0.35} breathe={0.1} />
        </AbsoluteFill>
      </CameraRig>

      <div style={{ position: "absolute", left: 120, top: 118, fontFamily: MONO, fontSize: 18, letterSpacing: 5, color: GOLD }}>THE FOUR MONTH RULE</div>
      <div style={{ position: "absolute", left: 120, top: 176, fontFamily: FONT, fontSize: 96, fontWeight: 700, color: CREAM, letterSpacing: 3 }}>
        4 个月
      </div>
      <div style={{ position: "absolute", left: 120, top: 300, fontFamily: FONT, fontSize: 64, color: GOLD, letterSpacing: 2 }}>
        和 4 年。
      </div>
      <SpringPop start={20} dur={18}>
        <div style={{ position: "absolute", left: 1280, top: 210, fontFamily: MONO, fontSize: 120, fontWeight: 700, color: GOLD, letterSpacing: -3 }}>
          <TickerNumber from={0} to={4.18} start={22} dur={44} decimals={2} />
          <span style={{ fontSize: 38, marginLeft: 8 }}>年</span>
        </div>
      </SpringPop>
      <SpringPop start={56} dur={16}>
        <div style={{ position: "absolute", left: 1288, top: 360, fontFamily: FONT, fontSize: 26, color: FOAM, letterSpacing: 2 }}>依恋强度降一半</div>
      </SpringPop>
      <PulseRing x={700} y={520} start={60} dur={24} color={GOLD} max={360} />
      <FilmGrain opacity={0.05} />
      <DepthVignette strength={0.52} />
    </AbsoluteFill>
  );
};

const Shot2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#071017" }}>
      <CameraRig kind="panR">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 62% 40%, rgba(159,198,201,0.08), transparent 58%)" }}>
          <BokehField count={8} color="rgba(217,184,124,0.10)" seed={7} />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {[0, 1, 2, 3].map((i) => {
              const y = 420 + i * 120;
              const w = [180, 120, 420, 1080][i];
              return (
                <g key={i}>
                  <path d={`M 260 ${y} L 1560 ${y}`} stroke="rgba(159,198,201,0.10)" strokeWidth={1.4} />
                  <path d={`M 260 ${y} L ${260 + w} ${y}`} stroke={i === 3 ? GOLD : FOAM} strokeWidth={i === 3 ? 3.4 : 2.2} opacity={0.8} />
                  <circle cx={260 + w} cy={y} r={i === 3 ? 7 : 4} fill={i === 3 ? GOLD : FOAM} />
                </g>
              );
            })}
          </svg>
          <DustMotes count={26} opacity={0.4} />
        </AbsoluteFill>
      </CameraRig>

      <div style={{ position: "absolute", left: 120, top: 118, fontFamily: MONO, fontSize: 18, letterSpacing: 5, color: FOAM }}>FOUR CLOCKS</div>
      <div style={{ position: "absolute", left: 120, top: 172, fontFamily: FONT, fontSize: 72, color: CREAM, letterSpacing: 2 }}>
        身体、情绪、依恋
      </div>
      <div style={{ position: "absolute", left: 120, top: 268, fontFamily: FONT, fontSize: 72, color: GOLD, letterSpacing: 2 }}>
        不是同一个时钟
      </div>
      {[
        ["身体退潮", 260, 420, "4 个月"],
        ["情绪回稳", 260, 540, "3 个月"],
        ["常见恢复", 260, 660, "11 周–18 个月"],
        ["依恋对折", 260, 780, "4.18 年"],
      ].map(([label, x, y, v], i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: 118, top: Number(y) - 20, width: 180, fontFamily: FONT, fontSize: 24, color: "rgba(242,238,228,0.7)" }}>{label}</div>
          <div style={{ position: "absolute", left: 1560 - 260, top: Number(y) - 24, width: 280, textAlign: "right", fontFamily: MONO, fontSize: i === 3 ? 34 : 26, color: i === 3 ? GOLD : CREAM }}>{v}</div>
        </React.Fragment>
      ))}
      <HighlightSweep x={1260} y={742} w={320} h={54} color="rgba(217,184,124,0.16)" start={30} dur={22} />
      <SpringPop start={58} dur={16}>
        <div style={{ position: "absolute", left: 1290, top: 812, fontFamily: FONT, fontSize: 22, color: GOLD, letterSpacing: 1 }}>对折，不是清零</div>
      </SpringPop>
      <FilmGrain opacity={0.05} />
      <DepthVignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Shot3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0A1520" }}>
      <CameraRig kind="pullOut">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 42% 48%, rgba(255,214,150,0.12), transparent 58%)" }}>
          <GodRays x={760} y={-40} count={6} spread={52} color="rgba(255,214,150,0.09)" />
          <DustMotes count={30} opacity={0.5} />
          <BokehField count={7} color="rgba(217,184,124,0.10)" seed={4} />
          <HandDrawn amp={0.4} every={3}>
            <DrawPaths
              start={4}
              paths={[
                { d: "M 0 760 L 1920 760", color: "rgba(159,198,201,0.30)", width: 1.4, dur: 30 },
                { d: "M 0 806 C 420 792 980 826 1920 810", color: "rgba(159,198,201,0.55)", width: 2.4, dur: 40, delay: 8 },
                { d: "M 0 832 C 500 820 1100 846 1920 828", color: "rgba(159,198,201,0.30)", width: 1.4, dur: 36, delay: 16 },
                { d: "M 1494 806 L 1512 580 L 1540 580 L 1558 806 Z", color: "rgba(200,220,225,0.7)", width: 2.4, dur: 34, delay: 20 },
                { d: "M 1504 556 L 1548 556 L 1548 586 L 1504 586 Z", color: "rgba(200,220,225,0.7)", width: 2.2, dur: 20, delay: 36 },
                { d: "M 1500 556 L 1526 528 L 1552 556", color: "rgba(200,220,225,0.7)", width: 2.2, dur: 16, delay: 46 },
                { d: "M 1516 562 L 1536 562 L 1536 580 L 1516 580 Z", color: "rgba(243,217,166,0.95)", width: 1.8, dur: 12, delay: 54 },
                { d: "M 1500 680 L 1550 680 M 1496 740 L 1554 740", color: "rgba(200,220,225,0.28)", width: 1.4, dur: 14, delay: 50 },
                { d: "M 420 880 C 442 870 470 872 480 884 C 488 894 464 900 448 894 C 434 890 424 886 420 880 Z", color: "rgba(120,96,66,0.55)", width: 1.8, dur: 14, delay: 30 },
                { d: "M 600 902 C 622 892 650 894 660 906 C 668 916 644 922 628 916 C 614 912 604 908 600 902 Z", color: "rgba(120,96,66,0.5)", width: 1.8, dur: 14, delay: 40 },
                { d: "M 780 924 C 802 914 830 916 840 928 C 848 938 824 944 808 938 C 794 934 784 930 780 924 Z", color: "rgba(120,96,66,0.45)", width: 1.8, dur: 14, delay: 50 },
              ]}
            />
          </HandDrawn>
          <GlowTrail d="M 1494 806 L 1512 580 L 1540 580 L 1558 806" start={54} dur={40} color="#F3D9A6" size={3} trail={6} />
          <SoftGlow x={1524} y={572} r={70} color="rgba(243,217,166,0.35)" intensity={0.4} breathe={0.12} />
        </AbsoluteFill>
      </CameraRig>
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: FONT, fontSize: 76, color: CREAM, letterSpacing: 5 }}>
        潮水退去，
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 530, textAlign: "center", fontFamily: FONT, fontSize: 76, color: GOLD, letterSpacing: 5 }}>
        不代表海没有来过
      </div>
      <LightLeak start={20} dur={34} from="left" color="rgba(255,176,96,0.22)" />
      <FilmGrain opacity={0.05} />
      <DepthVignette strength={0.5} />
    </AbsoluteFill>
  );
};

export const MotionDemo: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Sequence from={0} durationInFrames={150}>
      <Shot1 />
    </Sequence>
    <Sequence from={150} durationInFrames={150}>
      <Shot2 />
      <LiquidWipe start={0} dur={18} color="rgba(5,10,16,0.94)" />
    </Sequence>
    <Sequence from={300} durationInFrames={150}>
      <Shot3 />
      <IrisOpen start={0} dur={20} x={50} y={50} color="rgba(5,10,16,0.92)" max={110} />
    </Sequence>
  </AbsoluteFill>
);