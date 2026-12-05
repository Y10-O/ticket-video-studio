import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { EASE, FONT, MONO } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";
import { FinishFX } from "../lib/Spatial";
import { SketchMark } from "../lib/RefinedFX";
import {
  BalanceScale,
  BrokenKite,
  CalendarStand,
  ClockFace,
  Corridor,
  CrackedMirror,
  DataBand,
  DateHeader,
  DeskLamp,
  DoorHandle,
  DrawerOpen,
  ip,
  LetterHand,
  PaperBall,
  PhotoWall,
  Rain,
  RainSplash,
  SplitBg,
  SplitDefs,
  TONES,
  ThreadRows,
  TwoChairs,
  Umbrella,
  type SplitTone,
} from "../lib/SplitIllustrations";

/* ============================================================
   split：提分开的人 与 被分开的人，谁更痛
   每镜一冷一暖两种光；物件特写；顶部双日期页眉。
   ============================================================ */

const col = (name: string, t: SplitTone) =>
  name === "gold" ? t.accent : name === "cyan" ? t.accent2 : name === "dim" ? t.dim : t.ink;

/** 标题：逐行遮罩上升 */
const Head: React.FC<{
  lines: [string, string][];
  t: SplitTone;
  f: number;
  top?: number;
  size?: number;
  left?: number;
  start?: number;
  width?: number;
}> = ({ lines, t, f, top = 170, size = 86, left = 132, start = 0, width = 860 }) => (
  <div style={{ position: "absolute", left, top, width, fontFamily: FONT, lineHeight: 1.2, letterSpacing: 2 }}>
    {lines.map(([text, name], i) => {
      const p = ip(f, [start + i * 5, start + i * 5 + 22]);
      // 入场方式按文案长度轮换：遮罩上升 / 横向推入 / 淡入下沉，避免 16 镜都是同一种
      const mode = (text.length + i) % 3;
      const style: React.CSSProperties =
        mode === 0
          ? { transform: `translateY(${(1 - p) * 105}%)` }
          : mode === 1
            ? { transform: `translateX(${(1 - p) * -46}px)`, opacity: p }
            : { transform: `translateY(${(1 - p) * -18}px)`, opacity: p, filter: `blur(${(1 - p) * 5}px)` };
      return (
        <div key={i} style={{ overflow: mode === 0 ? "hidden" : "visible", paddingBottom: 8 }}>
          <div
            style={{
              ...style,
              fontSize: size,
              fontWeight: 700,
              color: col(name, t),
              textShadow: t.light ? "0 2px 14px rgba(255,255,255,0.35)" : "0 4px 28px rgba(0,0,0,0.6)",
            }}
          >
            {text}
          </div>
        </div>
      );
    })}
  </div>
);

const Kicker: React.FC<{ text: string; t: SplitTone; f: number; top?: number; left?: number; start?: number }> = ({
  text,
  t,
  f,
  top = 108,
  left = 134,
  start = 2,
}) => {
  const p = ip(f, [start, start + 18]);
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        fontFamily: MONO,
        fontSize: 22,
        letterSpacing: 5,
        color: t.accent,
        opacity: p,
        transform: `translateX(${(1 - p) * -16}px)`,
      }}
    >
      {text}
    </div>
  );
};

const Note: React.FC<{ text: string; t: SplitTone; f: number; left?: number; top?: number; width?: number; start?: number; align?: "left" | "right" }> = ({
  text,
  t,
  f,
  left = 134,
  top = 884,
  width = 900,
  start = 22,
  align = "left",
}) => {
  const p = ip(f, [start, start + 18]);
  if (!text) return null;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        fontFamily: MONO,
        fontSize: 20,
        lineHeight: 1.65,
        letterSpacing: 0.6,
        color: t.dim,
        opacity: p * 0.92,
        textAlign: align,
        transform: `translateY(${(1 - p) * 10}px)`,
      }}
    >
      {text}
    </div>
  );
};

const Count: React.FC<{ to: number; f: number; start?: number; dur?: number; decimals?: number }> = ({
  to,
  f,
  start = 0,
  dur = 40,
  decimals = 0,
}) => {
  const p = ip(f, [start, start + dur], [0, 1], EASE.heavyOut);
  return <>{ (to * p).toFixed(decimals) }</>;
};

/** 左侧竖排小注：一行一行的手写编号 */
const Margin: React.FC<{ t: SplitTone; f: number; lines: string[]; top?: number; start?: number }> = ({
  t,
  f,
  lines,
  top = 470,
  start = 26,
}) => (
  <div style={{ position: "absolute", left: 138, top, width: 420 }}>
    {lines.map((s, i) => {
      const p = ip(f, [start + i * 7, start + i * 7 + 18]);
      return (
        <div
          key={i}
          style={{
            fontFamily: FONT,
            fontSize: 33,
            lineHeight: 1.7,
            letterSpacing: 1,
            color: i === lines.length - 1 ? t.accent2 : t.dim,
            opacity: p,
            transform: `translateX(${(1 - p) * -14}px)`,
            marginBottom: 6,
          }}
        >
          {s}
        </div>
      );
    })}
  </div>
);

/* ---------------- 1. 题卡：台历 ---------------- */

export const SpTitleScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.title;
  const tear = ip(f, [26, 74], [0, 1], EASE.easyEase);
  const lines = (scene.heading ?? [["提分开的人，", "white"], ["和被分开的人。", "gold"]]) as [string, string][];
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.62, 0.28]} coolAt={[0.95, 0.86]} floor={0.83} />
      <DateHeader t={t} f={f} left="决定 · 11.03" right="11.17 · 分开" />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <CalendarStand t={t} x={1090} y={252} w={470} tear={tear} note="一页撕下，另一页才被看见" />
      </svg>
      <Kicker text={scene.kicker ?? "TWO PEOPLE · TWO NIGHTS"} t={t} f={f} top={128} left={134} start={-8} />
      <Head lines={lines} t={t} f={f} top={176} size={92} start={-14} />
      <div
        style={{
          position: "absolute",
          left: 138,
          top: 452,
          width: 760,
          fontFamily: FONT,
          fontSize: 38,
          lineHeight: 1.55,
          letterSpacing: 1.6,
          color: t.dim,
          opacity: ip(f, [22, 48]),
        }}
      >
        谁更痛？
        <br />
        <span style={{ color: t.accent2 }}>答案不在同一天。</span>
      </div>
      <BurstFX origin={[1330, 430]} start={40} variant="ring" count={1} rings={2} color="rgba(223,165,94,0.55)" speed={240} life={1.3} />
      <BurstFX origin={[1330, 430]} start={44} variant="spark" count={34} color="#E8B878" speed={470} life={1.3} size={0.95} />
      <FinishFX bloom={0.32} grade={[255, 196, 132, 0.06]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 2. 钩子：深夜书桌 ---------------- */

export const SpHookScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.hook;
  const lampOn = ip(f, [0, 20], [0.35, 1]);
  const ballIn = ip(f, [18, 40], [0, 1], EASE.heavyOut);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.44, 0.2]} coolAt={[0.92, 0.1]} floor={0.62} window />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        {/* 桌面 */}
        <path d="M 0 700 L 1920 700 L 1920 1080 L 0 1080 Z" fill="rgba(16,11,7,0.86)" />
        <path d="M 0 700 L 1920 700" stroke={t.accent} strokeWidth={1.6} opacity={0.34} />
        <DeskLamp t={t} x={1080} y={770} s={0.86} on={lampOn} />
        <LetterHand t={t} x={830} y={498} s={0.8} p={ip(f, [10, 54], [0, 1], EASE.easyEase)} />
        <PaperBall t={t} x={1330} y={812} r={40} rot={12} o={ballIn} />
        <PaperBall t={t} x={1224} y={842} r={32} rot={-24} o={ip(f, [26, 46]) * 0.95} />
        <PaperBall t={t} x={1010} y={830} r={28} rot={40} o={ip(f, [34, 54]) * 0.9} />
        {/* 墙面：钟挂上去的依托 */}
        <rect x={1470} y={96} width={380} height={386} rx={4} fill="rgba(14,10,7,0.55)" stroke="rgba(226,170,104,0.14)" strokeWidth={1.2} />
        <path d="M 1642 132 L 1642 172" stroke="rgba(226,170,104,0.55)" strokeWidth={1.6} />
        <circle cx={1660} cy={128} r={4} fill="rgba(226,170,104,0.75)" />
        <path d="M 1660 128 L 1660 176" stroke="rgba(226,170,104,0.28)" strokeWidth={1} strokeDasharray="2 4" />
        {/* 时钟在墙上 */}
        <ClockFace t={t} x={1660} y={250} r={62} hh={1} mm={47} stopped label="01:47" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 134,
          top: 218,
          width: 520,
          fontFamily: FONT,
          fontSize: 44,
          lineHeight: 1.55,
          letterSpacing: 1.4,
          color: t.ink,
          opacity: ip(f, [6, 22]),
          textShadow: "0 3px 20px rgba(0,0,0,0.8)",
        }}
      >
        那晚你写了
        <br />
        又删掉的那句话
      </div>
      <Note
        t={t}
        f={f}
        left={134}
        top={792}
        width={860}
        start={36}
        text={scene.note ?? "稿纸揉了七次；凌晨 1:47，你还在改最后一版。"}
      />
      <FinishFX bloom={0.3} grade={[255, 190, 128, 0.07]} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ---------------- 3. 分手是一个过程 ---------------- */

export const SpProcessScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.process;
  const steps = ip(f, [10, 64], [0, 1], EASE.easyEase);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.5, 0.42]} coolAt={[0.9, 0.12]} floor={null} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <Corridor t={t} cx={1320} cy={470} open={ip(f, [36, 84], [0, 0.55], EASE.easyEase)} steps={steps * 4.4} />
      </svg>
      <Kicker text={scene.kicker ?? "A BREAKUP IS A PROCESS"} t={t} f={f} top={108} start={-4} />
      <Head lines={(scene.heading ?? [["分手不是一句话，", "white"], ["是一个过程。", "gold"]]) as [string, string][]} t={t} f={f} top={156} size={76} start={-12} width={780} />
      <Margin t={t} f={f} top={450} lines={["提分开的人", "先走了很远，", "被分开的", "才听见门响。"]} />
      <Note
        t={t}
        f={f}
        left={134}
        top={792}
        width={920}
        start={40}
        text={scene.note ?? "关系解体研究（Vaughan, 1986）：真正的分手，往往在被拒一方察觉之前就开始了。"}
      />
      <FinishFX bloom={0.26} grade={[255, 196, 140, 0.05]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 4. 两只钟 ---------------- */

export const SpClockScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.clock;
  const labelIn = ip(f, [44, 64]);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.26, 0.3]} coolAt={[0.82, 0.4]} floor={0.86} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <ClockFace t={t} x={640} y={448} r={116} hh={11} mm={47} stopped label="ta 的时间：停在决定那天" labelColor={t.accent} />
        <ClockFace t={t} x={1090} y={448} r={116} hh={8} mm={12} label="你的时间：还在走" labelColor={t.accent2} />
        <path d="M 790 448 L 940 448" stroke={t.dim} strokeWidth={1.4} strokeDasharray="5 7" opacity={0.5} />
        <path d="M 838 430 L 892 430 M 838 466 L 892 466" stroke={t.dim} strokeWidth={1} opacity={0.25} />
        {/* 两个日期标签 */}
        <g opacity={labelIn}>
          <text x={640} y={676} textAnchor="middle" fontFamily={MONO} fontSize={20} fill={t.accent} letterSpacing={3}>
            11.03
          </text>
          <text x={1090} y={676} textAnchor="middle" fontFamily={MONO} fontSize={20} fill={t.accent2} letterSpacing={3}>
            11.17
          </text>
        </g>
      </svg>
      <Kicker text={scene.kicker ?? "THE ONE WHO LEFT FIRST"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["提分开的人，", "white"], ["早在心里走了很久。", "gold"]]) as [string, string][]} t={t} f={f} top={140} size={66} start={-14} width={1560} />
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 706,
          width: 1120,
          fontFamily: FONT,
          fontSize: 34,
          lineHeight: 1.7,
          letterSpacing: 1.2,
          color: t.dim,
          opacity: ip(f, [30, 52]),
        }}
      >
        ta 说出那句话时，不是决定的那天——
        <br />
        <span style={{ color: t.ink }}>是某个更普通的晚上，ta 一个人先关上了门。</span>
        <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 16, color: t.dim, opacity: 0.85 }}>
          Vaughan, Uncoupling (1986)：发起方常在被拒方察觉前，已独自经历数周的退出准备。
        </div>
      </div>
      <FinishFX bloom={0.28} grade={[255, 198, 138, 0.055]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 5. 天平：2.88 vs 2.36 ---------------- */

export const SpScaleScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.scale;
  const tilt = ip(f, [18, 50], [0, -0.42], EASE.heavyOut);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.24, 0.22]} coolAt={[0.8, 0.3]} floor={0.9} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <BalanceScale t={t} x={1150} y={520} s={0.9} tilt={tilt} leftLabel="2.88" rightLabel="2.36" />
      </svg>
      <Kicker text={scene.kicker ?? "MEASURED, NOT GUESSED"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["当场，", "white"], ["被分开的人更痛。", "gold"]]) as [string, string][]} t={t} f={f} top={152} size={68} start={-14} width={700} />
      <div style={{ position: "absolute", left: 138, top: 452, width: 520 }}>
        {[
          ["被分开的人", "2.88", t.accent2],
          ["提分开的人", "2.36", t.accent],
        ].map(([lb, v, c], i) => {
          const p = ip(f, [30 + i * 10, 50 + i * 10]);
          return (
            <div key={lb} style={{ display: "flex", alignItems: "baseline", gap: 22, opacity: p, marginBottom: 18, transform: `translateX(${(1 - p) * -16}px)` }}>
              <span style={{ fontFamily: FONT, fontSize: 31, color: t.dim, letterSpacing: 1 }}>{lb}</span>
              <span style={{ fontFamily: MONO, fontSize: 54, fontWeight: 700, color: c as string }}>{v}</span>
            </div>
          );
        })}
      </div>
      <Note
        t={t}
        f={f}
        left={138}
        top={792}
        width={800}
        start={54}
        text={scene.note ?? "Ranđelović & Goljović, Psihologija (2020)：同一份分手痛苦量表，非发起方 2.88、发起方 2.36（满分 4）。"}
      />
      <FinishFX bloom={0.28} grade={[255, 198, 138, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 6. 裂镜：两种疼 ---------------- */

export const SpTwoScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.two;
  const crack = ip(f, [28, 62], [0, 1], EASE.heavyOut);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.3, 0.28]} coolAt={[0.76, 0.34]} floor={0.92} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <CrackedMirror t={t} x={1290} y={470} w={410} h={560} crack={crack} />
      </svg>
      <Kicker text={scene.kicker ?? "TWO KINDS OF PAIN"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["一种痛叫「我是谁」，", "white"], ["一种叫「我是不是坏人」。", "gold"]]) as [string, string][]} t={t} f={f} top={150} size={66} start={-14} width={940} />
      <Margin t={t} f={f} top={400} lines={["被分开的人：", "照镜子，认不出自己。", "", "提分开的人：", "照镜子，不敢看自己。"]} />
      <Note t={t} f={f} left={138} top={792} width={1000} start={54} text={scene.note ?? "Slotter et al. 2010：分手降低自我概念清晰度；Sprecher 1994：发起方报告更多内疚与矛盾。"} />
      <FinishFX bloom={0.26} grade={[255, 198, 140, 0.05]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 7. 照片墙：你是谁 ---------------- */

export const SpSelfScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.self;
  const removeP = ip(f, [34, 66], [0, 1], EASE.easyEase);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.74, 0.24]} coolAt={[0.18, 0.44]} floor={0.94} window />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <PhotoWall t={t} x={1100} y={198} s={0.95} cells={[1, 1, 2, 1, 0, 2, 1, 1, 2]} removeAt={4} removeP={removeP} />
        <SketchMark kind="circle" x={1272} y={400} w={186} h={214} color={t.accent} start={60} dur={26} />
      </svg>
      <Kicker text={scene.kicker ?? "WHO AM I WITHOUT YOU"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["ta 走后，", "white"], ["你少了一部分自己。", "gold"]]) as [string, string][]} t={t} f={f} top={150} size={70} start={-14} width={880} />
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 420,
          width: 780,
          fontFamily: FONT,
          fontSize: 35,
          lineHeight: 1.65,
          letterSpacing: 1.2,
          color: t.dim,
          opacity: ip(f, [26, 48]),
        }}
      >
        你们的照片、习惯、口头禅，
        <br />
        已经长进了你的自我描述里。
        <br />
        <span style={{ color: t.accent2 }}>ta 一拔，你就空一块。</span>
      </div>
      <Note t={t} f={f} left={140} top={792} width={900} start={52} text={scene.note ?? "Slotter, Gardner & Finkel, PSPB (2010)：分手后自我概念清晰度下降，关系投入越深，跌得越多。"} />
      <FinishFX bloom={0.28} grade={[255, 196, 136, 0.055]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 8. 未断的线 ---------------- */

export const SpBondScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.bond;
  const p = ip(f, [14, 76], [0, 1], EASE.easyEase);
  const show = ip(f, [56, 74]);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.14, 0.26]} coolAt={[0.86, 0.36]} floor={0.86} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <ThreadRows t={t} x={230} y={470} w={1460} p={p} sag={92} years={["0", "1 年", "2 年", "3 年", "4 年", "5 年"]} />
        <g opacity={show}>
          <circle cx={230 + 1460 * (4.18 / 5)} cy={523} r={16} fill={t.accent} opacity={0.24} />
          <circle cx={230 + 1460 * (4.18 / 5)} cy={523} r={6} fill={t.accent} />
          <text x={230 + 1460 * (4.18 / 5)} y={489} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={t.accent}>
            4.18 年
          </text>
          <text x={230 + 1460 * (4.18 / 5)} y={569} textAnchor="middle" fontFamily={MONO} fontSize={14} fill={t.dim} letterSpacing={1}>
            依恋降到一半
          </text>
        </g>
      </svg>
      <Kicker text={scene.kicker ?? "THE BOND FADES SLOWLY"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["提分开的人先解绑，", "white"], ["但平均也要 4 年。", "gold"]]) as [string, string][]} t={t} f={f} top={150} size={68} start={-14} width={1520} />
      <div
        style={{
          position: "absolute",
          left: 236,
          top: 344,
          fontFamily: FONT,
          fontSize: 33,
          letterSpacing: 1.2,
          color: t.dim,
          opacity: ip(f, [30, 50]),
        }}
      >
        不是谁薄情。依恋本来就是慢系统。
      </div>
      <Note t={t} f={f} left={236} top={792} width={1400} start={62} text={scene.note ?? "Chong & Fraley, 2025：依恋强度半衰期约 4.18 年；发起方消退更快，非发起方常持续十年以上。"} />
      <FinishFX bloom={0.27} grade={[255, 200, 144, 0.05]} vignette={0.57} />
    </AbsoluteFill>
  );
};

/* ---------------- 9. 抽屉：先走的人的内疚 ---------------- */

export const SpGuiltScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.guilt;
  const open = ip(f, [10, 44], [0, 1], EASE.heavyOut);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.5, 0.42]} coolAt={[0.94, 0.16]} floor={0.34} />
      <div
        style={{
          position: "absolute",
          top: -120,
          bottom: -120,
          left: -620 + ((f * 5) % 2900),
          width: 560,
          background: "linear-gradient(96deg, transparent 0%, rgba(255,232,196,0.13) 48%, transparent 100%)",
          transform: "skewX(-11deg)",
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <DrawerOpen t={t} x={1180} y={420} s={0.96} open={open} />
      </svg>
      <Kicker text={scene.kicker ?? "THE OTHER SIDE"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["提分开的人，", "white"], ["也有睡不着的晚上。", "gold"]]) as [string, string][]} t={t} f={f} top={150} size={68} start={-14} width={800} />
      <Margin t={t} f={f} top={430} lines={["抽屉里还留着", "ta 的围巾和钥匙。", "", "你没扔，也没敢用。"]} />
      <Note t={t} f={f} left={140} top={792} width={700} start={50} text={scene.note ?? "Sprecher, Personal Relationships (1994)：发起方报告更少负面情绪，但更多内疚与自我怀疑。"} />
      <FinishFX bloom={0.3} grade={[255, 194, 132, 0.07]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 10. 巴迪欧：两把椅子 ---------------- */

export const SpBadiouScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.badiou;
  const fade = ip(f, [44, 70], [0, 1], EASE.easyEase);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.34, 0.3]} coolAt={[0.78, 0.62]} floor={0.78} window />
      <div
        style={{
          position: "absolute",
          top: -140,
          bottom: -140,
          left: -660 + ((f * 6) % 2960),
          width: 600,
          background: "linear-gradient(96deg, transparent 0%, rgba(255,252,244,0.62) 48%, transparent 100%)",
          transform: "skewX(-11deg)",
          mixBlendMode: "normal",
          pointerEvents: "none",
        }}
      />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <TwoChairs t={t} x={1260} y={640} s={1.16} empty fade={fade} />
      </svg>
      <Kicker text={scene.kicker ?? "PHILOSOPHY · BADIOU"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["爱不是「一」，", "white"], ["是「二」。", "gold"]]) as [string, string][]} t={t} f={f} top={152} size={86} start={-14} width={900} />
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 418,
          width: 820,
          fontFamily: FONT,
          fontSize: 36,
          lineHeight: 1.7,
          letterSpacing: 1.2,
          color: "#514536",
          opacity: ip(f, [26, 48]),
        }}
      >
        巴迪欧说：爱是关于「二」的真理。
        <br />
        你们不是合成一个人，
        <br />
        <span style={{ color: "#8A4A1E" }}>是两个人一起看一个世界。</span>
        <br />
        分手，是一个人先退出了这个「二」。
      </div>
      <Note t={t} f={f} left={140} top={792} width={1040} start={54} text={scene.note ?? "阿兰·巴迪欧《爱的多重奏》(2009)：爱提供「关于二而不是关于一的真理」的体验。"} />
      <FinishFX bloom={0.22} grade={[255, 236, 206, 0.04]} vignette={0.42} />
    </AbsoluteFill>
  );
};

/* ---------------- 11. 萨特：门把手 ---------------- */

export const SpSartreScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.sartre;
  const hand = ip(f, [16, 46], [0, 1], EASE.easyEase);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.62, 0.24]} coolAt={[0.16, 0.2]} floor={0.96} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <DoorHandle t={t} x={1320} y={470} s={0.84} hand={hand} />
      </svg>
      <Kicker text={scene.kicker ?? "PHILOSOPHY · SARTRE"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["提分开的人，", "white"], ["要独自承担那个决定。", "gold"]]) as [string, string][]} t={t} f={f} top={150} size={66} start={-14} width={860} />
      <div
        style={{
          position: "absolute",
          left: 138,
          top: 400,
          width: 780,
          fontFamily: FONT,
          fontSize: 35,
          lineHeight: 1.7,
          letterSpacing: 1.2,
          color: t.dim,
          opacity: ip(f, [28, 50]),
        }}
      >
        萨特说：人被判定为自由。
        <br />
        自由不是轻松——
        <br />
        <span style={{ color: t.ink }}>是你得替自己选，也得替自己扛。</span>
      </div>
      <Note t={t} f={f} left={138} top={792} width={700} start={52} text={scene.note ?? "萨特《存在主义是一种人道主义》(1946)：「人是被判定为自由的」；克尔凯郭尔：焦虑是「自由的眩晕」。"} />
      <FinishFX bloom={0.3} grade={[255, 196, 134, 0.07]} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ---------------- 12. 反例：突然消失 ---------------- */

export const SpCounterScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.counter;
  const fall = ip(f, [20, 70], [0, 1], EASE.easyEase);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.2, 0.3]} coolAt={[0.7, 0.24]} floor={0.9} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <BrokenKite t={t} x={1320} y={560} s={0.92} fall={fall} />
      </svg>
      <Kicker text={scene.kicker ?? "THE EXCEPTION"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["但不是所有人，", "white"], ["都提前痛过。", "gold"]]) as [string, string][]} t={t} f={f} top={152} size={68} start={-14} width={760} />
      <div
        style={{
          position: "absolute",
          left: 138,
          top: 400,
          width: 780,
          fontFamily: FONT,
          fontSize: 35,
          lineHeight: 1.7,
          letterSpacing: 1.2,
          color: t.dim,
          opacity: ip(f, [26, 48]),
        }}
      >
        突然消失、劈腿、骗着拖——
        <br />
        那不是「预悲」，那是逃避。
        <br />
        <span style={{ color: t.accent2 }}>被这样结束的人，恢复更慢。</span>
      </div>
      <Note t={t} f={f} left={138} top={792} width={1000} start={50} text={scene.note ?? "反例：分手方式会改变结局——突然断裂与欺骗式结束，会加重被拒方的信任损伤与恢复难度。"} />
      <FinishFX bloom={0.26} grade={[255, 196, 138, 0.05]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 13. 两场雨 ---------------- */

export const SpRainScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.rain;
  const open = ip(f, [28, 58], [0, 1], EASE.easyEase);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.22, 0.24]} coolAt={[0.8, 0.44]} floor={0.88} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        {/* 三月：收起的伞 */}
        <path d="M 700 300 L 700 336" stroke={t.accent2} strokeWidth={1.2} opacity={0.4} />
        <text x={700} y={318} textAnchor="middle" fontFamily={MONO} fontSize={20} fill={t.accent2} letterSpacing={4}>
          3 月 · 提分开的人
        </text>
        <text x={700} y={352} textAnchor="middle" fontFamily={FONT} fontSize={24} fill={t.dim} letterSpacing={2}>
          已经淋完了
        </text>
        <Umbrella t={t} x={700} y={560} s={0.82} open={false} rot={-7} accent={false} />
        {/* 六月：撑开的伞 */}
        <path d="M 1462 300 L 1462 336" stroke={t.accent} strokeWidth={1.2} opacity={0.4} />
        <text x={1462} y={318} textAnchor="middle" fontFamily={MONO} fontSize={20} fill={t.accent} letterSpacing={4}>
          6 月 · 被分开的人
        </text>
        <text x={1462} y={352} textAnchor="middle" fontFamily={FONT} fontSize={24} fill={t.dim} letterSpacing={2}>
          雨才刚开始
        </text>
        <g opacity={open} transform={`translate(0 ${(1 - open) * 26})`}>
          <Umbrella t={t} x={1180} y={540} s={1.0} open rot={9} accent />
        </g>
        <Rain t={t} n={150} from={-60} to={980} speed={24} o={0.40} len={44} width={1.35} />
        <Rain t={t} n={26} from={-40} to={1000} speed={38} o={0.46} len={92} width={2.6} bright />
        <RainSplash t={t} y={812} n={14} o={0.32} />
      </svg>
      <Kicker text={scene.kicker ?? "DIFFERENT NIGHTS"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["你们不是同时痛的。", "white"]]) as [string, string][]} t={t} f={f} top={150} size={66} start={-14} width={1520} />
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 262,
          width: 620,
          fontFamily: FONT,
          fontSize: 35,
          lineHeight: 1.7,
          letterSpacing: 1.2,
          color: t.dim,
          opacity: ip(f, [30, 52]),
        }}
      >
        一个人在三月的雨里淋完了，
        <br />
        <span style={{ color: t.ink }}>另一个六月才开始下雨。</span>
      </div>
      <FinishFX bloom={0.27} grade={[255, 200, 146, 0.05]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 14. 四个数字 ---------------- */

export const SpNumbersScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.numbers;
  const rows = (scene.items ?? [
    ["被分开的人 · 当场痛", "2.88", 0.88],
    ["提分开的人 · 当场痛", "2.36", 0.7],
    ["依恋降到一半", "4.18 年", 1],
    ["情绪回稳", "3 个月", 0.18],
  ]) as [string, string, number][];
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.28, 0.24]} coolAt={[0.78, 0.3]} floor={0.9} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        <DataBand t={t} x={200} y={520} w={1540} rows={rows} start={(i) => 14 + i * 11} />
      </svg>
      <Kicker text={scene.kicker ?? "FOUR NUMBERS"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["四个数字，", "white"], ["四种疼法。", "gold"]]) as [string, string][]} t={t} f={f} top={152} size={74} start={-14} width={1500} />
      <Note t={t} f={f} left={200} top={792} width={1500} start={56} text={scene.note ?? "口径：2.88 / 2.36＝2020 年分手痛苦量表（满分 4）；4.18 年＝依恋强度半衰期（2025）；3 个月＝抑郁症状回归基线的常见轨迹（2023）。"} />
      <FinishFX bloom={0.26} grade={[255, 198, 138, 0.055]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 15. 三条可做 ---------------- */

export const SpStepsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.steps;
  const items = (scene.items ?? [
    ["01", "先别问「谁更痛」", "问「谁先知道的」——痛是按知情顺序排的。"],
    ["02", "别把「先走」当「没爱过」", "ta 可能更早开始痛，只是没让你看见。"],
    ["03", "今天只做一件事", "给对方发一句「你最近还好吗」，不解释，不翻旧账。"],
  ]) as [string, string, string][];
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.24, 0.2]} coolAt={[0.86, 0.74]} floor={0.94} />
      <div
        style={{
          position: "absolute",
          top: -120,
          bottom: -120,
          left: -640 + ((f * 5) % 2900),
          width: 580,
          background: "linear-gradient(96deg, transparent 0%, rgba(255,253,246,0.7) 48%, transparent 100%)",
          transform: "skewX(-11deg)",
          mixBlendMode: "normal",
          pointerEvents: "none",
        }}
      />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <g transform={`translate(1400 ${330 + Math.sin(f / 34) * 11}) rotate(${6 + Math.sin(f / 48) * 2.2})`} opacity={ip(f, [8, 30]) * 0.95}>
          <rect width={330} height={330} rx={8} fill="rgba(252,247,235,0.94)" stroke="rgba(120,100,76,0.32)" strokeWidth={1.4} />
          <rect x={0} y={0} width={330} height={40} fill="rgba(168,100,42,0.20)" />
          <circle cx={26} cy={20} r={5} fill="rgba(120,80,40,0.4)" />
          <circle cx={48} cy={20} r={5} fill="rgba(120,80,40,0.4)" />
          <path d="M 30 92 L 286 92 M 30 128 L 236 128 M 30 164 L 268 164 M 30 200 L 190 200" stroke="rgba(90,74,56,0.30)" strokeWidth={2.2} />
          <path d="M 30 250 C 90 232 150 276 210 252" stroke="#A0642A" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <g transform="translate(250 236) rotate(-34)">
            <rect width={15} height={132} rx={2} fill="rgba(58,44,30,0.85)" />
            <path d="M 0 132 L 7.5 158 L 15 132 Z" fill="rgba(196,158,104,0.9)" />
          </g>
        </g>
      </svg>
      <Kicker text={scene.kicker ?? "WHAT YOU CAN DO"} t={t} f={f} top={106} start={-6} />
      <Head lines={(scene.heading ?? [["别问谁更痛，", "white"], ["问三件事。", "gold"]]) as [string, string][]} t={t} f={f} top={150} size={72} start={-14} width={1500} />
      <div style={{ position: "absolute", left: 150, top: 388, width: 1180 }}>
        {items.map(([no, title, desc], i) => {
          const p = ip(f, [12 + i * 12, 34 + i * 12]);
          return (
            <div
              key={no}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 34,
                paddingBottom: 22,
                marginBottom: 18,
                borderBottom: "1px solid rgba(90,74,54,0.18)",
                opacity: p,
                transform: `translateY(${(1 - p) * 18}px)`,
              }}
            >
              <span style={{ fontFamily: MONO, fontSize: 26, color: "#8A4A1E", letterSpacing: 3, width: 56 }}>{no}</span>
              <span style={{ fontFamily: FONT, fontSize: 36, fontWeight: 700, color: "#2B241C", letterSpacing: 1, width: 340 }}>{title}</span>
              <span style={{ fontFamily: FONT, fontSize: 30, color: "#4E4234", letterSpacing: 0.6, flex: 1 }}>{desc}</span>
            </div>
          );
        })}
      </div>
      <FinishFX bloom={0.2} grade={[255, 238, 210, 0.03]} vignette={0.4} />
    </AbsoluteFill>
  );
};

/* ---------------- 16. 结尾：黎明的窗 ---------------- */

export const SpEndScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.end;
  const dawn = ip(f, [0, 90]);
  return (
    <AbsoluteFill>
      <SplitBg tone={t} warmAt={[0.5, 0.86]} coolAt={[0.5, 0.12]} floor={0.82} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <SplitDefs t={t} />
        {/* 窗 */}
        <rect x={1130} y={150} width={660} height={520} fill="rgba(24,20,16,0.9)" stroke={t.accent} strokeWidth={2.4} />
        <rect x={1150} y={170} width={620} height={480} fill={`url(#dawnGrad)`} />
        <path d="M 1460 170 L 1460 650 M 1150 410 L 1770 410" stroke="rgba(30,24,18,0.85)" strokeWidth={10} />
        <defs>
          <linearGradient id="deskGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E8B478" stopOpacity="0.14" />
            <stop offset="40%" stopColor="#8A5E38" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="dawnGrad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#E8B478" stopOpacity={0.42 + dawn * 0.3} />
            <stop offset="46%" stopColor="#C99A86" stopOpacity={0.28 + dawn * 0.2} />
            <stop offset="100%" stopColor="#5E6E8A" stopOpacity={0.5} />
          </linearGradient>
        </defs>
        <path d="M 1150 560 L 1770 560" stroke="rgba(240,190,130,0.28)" strokeWidth={2} />
        {/* 窗台上两只杯子：一暖一冷，中间空着一个位子 */}
        {[
          { x: 1178, c: t.accent, o: 0.10 },
          { x: 1546, c: t.accent2, o: 0.07 },
        ].map(({ x, c, o }) => (
          <g key={x} transform={`translate(${x} 636)`}>
            <ellipse cx={0} cy={116} rx={74} ry={13} fill="rgba(0,0,0,0.34)" />
            <path d="M -58 0 L -52 94 C -50 116 50 116 52 94 L 58 0 Z" fill="rgba(240,230,212,0.10)" stroke={c} strokeWidth={2.6} />
            <path d="M -58 0 L -52 94 C -50 116 50 116 52 94 L 58 0 Z" fill={c} opacity={o} />
            <ellipse cx={0} cy={0} rx={58} ry={15} fill="rgba(26,19,14,0.92)" stroke={c} strokeWidth={2.6} />
            <ellipse cx={0} cy={0} rx={46} ry={11} fill={c} opacity={0.12} />
            <path d="M 56 26 C 96 26 100 80 54 82" fill="none" stroke={c} strokeWidth={2.6} strokeLinecap="round" />
          </g>
        ))}
        <path d="M 0 780 L 1920 780 L 1920 1080 L 0 1080 Z" fill="rgba(18,14,11,0.9)" />
        <path d="M 0 780 L 1920 780 L 1920 1080 L 0 1080 Z" fill="url(#deskGrad)" />
        <path d="M 0 780 L 1920 780" stroke={t.accent} strokeWidth={1.4} opacity={0.3} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 226,
          width: 900,
          fontFamily: FONT,
          fontSize: 46,
          lineHeight: 1.8,
          letterSpacing: 2,
          color: t.ink,
          opacity: ip(f, [6, 30]),
        }}
      >
        提分开的人，先熬过了夜；
        <br />
        <span style={{ color: t.accent }}>被分开的人，后熬过。</span>
      </div>
      <BurstFX origin={[1460, 470]} start={46} variant="ring" count={1} rings={2} color="rgba(238,176,112,0.5)" speed={220} life={1.6} />
      <BurstFX origin={[1460, 470]} start={50} variant="dust" count={40} color="#E8BE86" speed={190} life={2.2} size={1.1} />
      <FinishFX bloom={0.36} grade={[255, 200, 140, 0.08]} vignette={0.5} />
    </AbsoluteFill>
  );
};