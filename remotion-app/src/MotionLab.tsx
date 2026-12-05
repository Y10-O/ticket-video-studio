import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import {
  DrawPaths,
  HandDrawn,
  MaskReveal,
  RippleRings,
  GodRays,
  BokehField,
  DustMotes,
  GlowTrail,
  StaggerIn,
  SpringPop,
  TickerNumber,
  PulseRing,
  InkBloom,
  FilmGrain,
  SoftGlow,
  SketchMark,
  HighlightSweep,
} from "./lib/RefinedFX";
import {
  LiquidWipe,
  IrisOpen,
  LightLeak,
  FilmBurn,
  DepthPush,
  SilkCross,
  InkSpread,
  PaperDissolve,
} from "./lib/TransitionsFX";
import { CameraRig, DepthVignette, moveByIndex } from "./lib/Camera";
import { FONT, MONO } from "./theme";

/* ============================================================
   MotionLab：18 秒动效能力展示
   0–3s  线描生长 + 手绘圈选
   3–6s  遮罩揭示 + 涟漪 + 体积光
   6–9s  散景 + 尘埃 + 光点拖尾
   9–12s 错峰入场 + 弹性数字 + 荧光扫
   12–15s 转场：液体 / 光圈 / 光漏
   15–18s 转场：胶片灼烧 / 丝绸 / 墨晕 + 运镜
   ============================================================ */

const BG = "#050A12";
const GOLD = "#D9B87C";
const FOAM = "#9FC6C9";
const CREAM = "#F2EEE4";

const Caption: React.FC<{ text: string; x?: number; y?: number; color?: string }> = ({ text, x = 120, y = 930, color = CREAM }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: FONT, fontSize: 34, letterSpacing: 2, color }}>{text}</div>
);

const Kicker: React.FC<{ text: string; color?: string }> = ({ text, color = GOLD }) => (
  <div style={{ position: "absolute", left: 120, top: 90, fontFamily: MONO, fontSize: 18, letterSpacing: 5, color }}>{text}</div>
);

/* 段 1：线描 */
const Seg1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <BokehField count={8} color="rgba(217,184,124,0.10)" />
      <GodRays x={1500} y={120} count={5} spread={50} color="rgba(217,184,124,0.06)" />
      <HandDrawn amp={0.9} every={3}>
        <DrawPaths
          penTip
          start={0}
          paths={[
            { d: "M 260 820 C 380 700 460 720 560 560 C 640 430 700 420 790 540 C 860 640 930 720 1040 820", color: FOAM, width: 2.6, dur: 50 },
            { d: "M 260 820 L 1040 820", color: "rgba(159,198,201,0.5)", width: 1.6, dur: 30, delay: 40 },
            { d: "M 560 820 L 560 560", color: "rgba(159,198,201,0.4)", width: 1.4, dur: 20, delay: 55 },
            { d: "M 760 820 L 760 470 L 900 470 L 900 820", color: GOLD, width: 2.2, dur: 40, delay: 30 },
            { d: "M 760 470 L 830 410 L 900 470", color: GOLD, width: 2, dur: 24, delay: 50 },
            { d: "M 1580 820 C 1500 740 1540 680 1620 680 C 1700 680 1740 740 1660 820", color: "rgba(240,216,168,0.9)", width: 2.4, dur: 34, delay: 20 },
            { d: "M 1660 680 C 1660 640 1680 620 1700 610", color: "rgba(240,216,168,0.7)", width: 2, dur: 18, delay: 46 },
          ]}
        />
      </HandDrawn>
      <SketchMark kind="circle" x={1460} y={560} w={320} h={300} color={GOLD} start={70} dur={28} />
      <SketchMark kind="underline" x={1460} y={880} w={300} color={FOAM} start={94} dur={16} />
      <SoftGlow x={1660} y={660} r={160} color="rgba(240,216,168,0.30)" intensity={0.35} breathe={0.08} />
      <Kicker text="01 · DRAW / SKETCH" />
      <Caption text="线描生长 + 手绘圈选：笔尖沿路径走，线条带手抖" />
      <FilmGrain opacity={0.05} />
      <DepthVignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* 段 2：遮罩 + 涟漪 + 光 */
const Seg2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <GodRays x={960} y={-60} count={9} spread={90} color="rgba(159,198,201,0.08)" />
      <MaskReveal start={4} dur={34} shape="circle" x={50} y={46}>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, rgba(159,198,201,0.18), transparent 62%)" }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <circle cx={960} cy={470} r={170} fill="none" stroke={FOAM} strokeWidth={2} opacity={0.7} />
            <circle cx={960} cy={470} r={112} fill="none" stroke={GOLD} strokeWidth={1.6} opacity={0.5} />
            <circle cx={960} cy={470} r={54} fill="rgba(217,184,124,0.12)" stroke={GOLD} strokeWidth={2} />
            <path d="M 960 300 L 960 240 M 960 700 L 960 640 M 790 470 L 730 470 M 1130 470 L 1190 470" stroke="rgba(240,236,222,0.5)" strokeWidth={1.6} />
          </svg>
        </AbsoluteFill>
      </MaskReveal>
      <RippleRings x={960} y={820} count={4} color={FOAM} max={420} start={10} opacity={0.3} />
      <PulseRing x={960} y={470} start={70} dur={26} color={GOLD} max={520} />
      <Kicker text="02 · MASK / RIPPLE / RAYS" />
      <Caption text="圆形揭示 + 同心涟漪 + 丁达尔光束：揭晓结论时用" />
      <FilmGrain opacity={0.05} />
      <DepthVignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* 段 3：散景 + 尘埃 + 光点 */
const Seg3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <BokehField count={18} color="rgba(159,198,201,0.16)" />
      <BokehField count={10} color="rgba(217,184,124,0.14)" seed={11} />
      <DustMotes count={60} color="rgba(240,236,222,0.55)" />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <path id="lab-curve" d="M 260 760 C 520 740 620 380 960 360 C 1300 340 1400 700 1660 720" fill="none" stroke="rgba(159,198,201,0.22)" strokeWidth={1.4} />
      </svg>
      <GlowTrail d="M 260 760 C 520 740 620 380 960 360 C 1300 340 1400 700 1660 720" start={0} dur={110} color={GOLD} size={5} trail={12} />
      <SketchMark kind="arrow" x={1380} y={520} w={220} h={100} color={FOAM} start={50} dur={22} />
      <Kicker text="03 · BOKEH / DUST / TRAIL" />
      <Caption text="散景 + 空气尘埃 + 沿曲线流动的光点：让空镜也有呼吸" />
      <FilmGrain opacity={0.05} />
      <DepthVignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* 段 4：错峰 + 数字 + 荧光 */
const Seg4: React.FC = () => {
  const f = useCurrentFrame();
  const items = ["第一次，是意外。", "第十次，是日常。", "多巴胺只奖励「没想到」。"];
  return (
    <AbsoluteFill style={{ background: BG }}>
      <GodRays x={380} y={-80} count={6} spread={60} color="rgba(217,184,124,0.06)" />
      <div style={{ position: "absolute", left: 160, top: 260, width: 760 }}>
        <StaggerIn
          items={items.map((t, i) => (
            <div key={i} style={{ fontFamily: FONT, fontSize: i === 2 ? 56 : 62, color: i === 2 ? GOLD : CREAM, letterSpacing: 2 }}>
              {t}
            </div>
          ))}
          start={10}
          stagger={12}
        />
      </div>
      <HighlightSweep x={160} y={560} w={700} h={58} color="rgba(217,184,124,0.22)" start={50} dur={18} />
      <SpringPop start={78} dur={20}>
        <div style={{ position: "absolute", left: 1320, top: 300, fontFamily: MONO, fontSize: 190, fontWeight: 700, color: GOLD, letterSpacing: -6 }}>
          <TickerNumber from={0} to={4.18} start={80} dur={40} decimals={2} />
          <span style={{ fontSize: 54, marginLeft: 10 }}>年</span>
        </div>
      </SpringPop>
      <SpringPop start={112} dur={16}>
        <div style={{ position: "absolute", left: 1340, top: 560, fontFamily: FONT, fontSize: 30, color: FOAM }}>依恋强度降一半</div>
      </SpringPop>
      <Kicker text="04 · STAGGER / COUNTER / SWEEP" />
      <Caption text="语义错峰 + 弹性数字 + 荧光扫过：结论落地的那一拍" />
      <FilmGrain opacity={0.05} />
      <DepthVignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* 段 5：转场 A（液体 / 光圈） */
const Seg5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0A1520" }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 40% 44%, rgba(217,184,124,0.22), transparent 60%)" }} />
      <div style={{ position: "absolute", left: 220, top: 380, fontFamily: FONT, fontSize: 88, color: CREAM }}>液体擦除</div>
      <LiquidWipe start={30} dur={30} color="rgba(5,10,16,0.94)" edge="rgba(159,198,201,0.55)" />
      <div style={{ position: "absolute", right: 220, top: 380, fontFamily: FONT, fontSize: 88, color: GOLD }}>光圈揭示</div>
      <IrisOpen start={90} dur={34} x={72} y={50} color="rgba(5,10,16,0.94)" max={110} />
      <Kicker text="05 · LIQUID / IRIS" />
      <Caption text="转场不硬切：波浪边缘推过、圆形光圈从焦点打开" />
      <FilmGrain opacity={0.04} />
    </AbsoluteFill>
  );
};

/* 段 6：转场 B（光漏 / 灼烧 / 丝绸 / 墨晕） */
const Seg6: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(159,198,201,0.10), transparent 62%)" }} />
      <div style={{ position: "absolute", left: 180, top: 420, fontFamily: FONT, fontSize: 76, color: CREAM }}>光漏</div>
      <LightLeak start={8} dur={30} from="left" color="rgba(255,176,96,0.42)" />
      <FilmBurn start={60} dur={30} x={62} y={46} />
      <SilkCross start={100} dur={34} color="rgba(159,198,201,0.14)" color2="rgba(217,184,124,0.12)" />
      <InkSpread start={140} dur={36} x={50} y={52} color="rgba(5,10,16,0.9)" />
      <Kicker text="06 · LEAK / BURN / SILK / INK" />
      <Caption text="四种材质转场：暖光漏、胶片灼烧、丝绸交叉、墨晕吸入" />
      <FilmGrain opacity={0.05} />
    </AbsoluteFill>
  );
};

/* 段 7：运镜展示 */
const Seg7: React.FC = () => {
  const f = useCurrentFrame();
  const idx = Math.floor(f / 60);
  const label = ["推近 PUSH IN", "右移 PAN R", "上升 TILT UP", "斜移 DIAGONAL", "拉远 PULL OUT", "环绕 ORBIT"][idx % 6];
  return (
    <AbsoluteFill style={{ background: BG }}>
      <CameraRig kind={moveByIndex(idx)}>
        <AbsoluteFill style={{ background: BG }}>
          <GodRays x={1200} y={-40} count={7} spread={70} color="rgba(217,184,124,0.07)" />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <path d="M 0 760 L 1920 760" stroke="rgba(159,198,201,0.22)" strokeWidth={1.6} />
            <path d="M 0 800 L 1920 800" stroke="rgba(159,198,201,0.10)" strokeWidth={1.2} />
            <g transform="translate(1360 760)">
              <path d="M -36 0 L -24 -300 L 24 -300 L 36 0 Z" fill="rgba(8,13,18,0.86)" stroke="rgba(200,220,225,0.5)" strokeWidth={2.4} />
              <rect x={-30} y={-344} width={60} height={44} fill="rgba(8,13,18,0.86)" stroke="rgba(200,220,225,0.5)" strokeWidth={2.4} />
              <circle cx={0} cy={-322} r={10} fill="#F3D9A6" />
              <path d="M -34 -344 L 0 -382 L 34 -344" fill="none" stroke="rgba(200,220,225,0.5)" strokeWidth={2.4} />
            </g>
            <g transform="translate(560 760)">
              <path d="M -60 0 C -60 -120 -20 -160 0 -160 C 20 -160 60 -120 60 0 Z" fill="rgba(8,13,18,0.8)" stroke="rgba(159,198,201,0.55)" strokeWidth={2} />
              <circle cx={0} cy={-190} r={34} fill="rgba(8,13,18,0.8)" stroke="rgba(159,198,201,0.55)" strokeWidth={2} />
            </g>
          </svg>
          <BokehField count={8} color="rgba(217,184,124,0.10)" />
        </AbsoluteFill>
      </CameraRig>
      <div style={{ position: "absolute", left: 120, top: 120, fontFamily: MONO, fontSize: 26, letterSpacing: 4, color: GOLD }}>{label}</div>
      <Caption text="运镜：每镜一种运动，幅度克制，切镜用转场遮住" />
      <FilmGrain opacity={0.05} />
      <DepthVignette strength={0.5} />
    </AbsoluteFill>
  );
};

export const MotionLab: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Sequence from={0} durationInFrames={150}>
      <Seg1 />
    </Sequence>
    <Sequence from={150} durationInFrames={120}>
      <Seg2 />
    </Sequence>
    <Sequence from={270} durationInFrames={120}>
      <Seg3 />
    </Sequence>
    <Sequence from={390} durationInFrames={150}>
      <Seg4 />
    </Sequence>
    <Sequence from={540} durationInFrames={120}>
      <Seg5 />
      <DepthPush start={0} dur={20} />
    </Sequence>
    <Sequence from={660} durationInFrames={120}>
      <Seg6 />
      <PaperDissolve start={0} dur={20} />
    </Sequence>
    <Sequence from={780} durationInFrames={360}>
      <Seg7 />
    </Sequence>
    <Sequence from={1140} durationInFrames={60}>
      <AbsoluteFill style={{ background: "#0A1520" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 460, textAlign: "center", fontFamily: FONT, fontSize: 96, color: CREAM, letterSpacing: 8 }}>更精细的动效</div>
        <LightLeak start={0} dur={30} from="top" color="rgba(255,176,96,0.3)" />
      </AbsoluteFill>
    </Sequence>
  </AbsoluteFill>
);