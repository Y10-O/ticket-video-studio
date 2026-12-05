import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, FONT } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";
import { Hud, MONO, P, Paper, SERIF_EN, ip } from "./ScenesLetter";
import { LightShaft, LineScene } from "./LineScene";

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- 10. 习惯：麻药 ---------------- */
export const LetterHabitScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cover = ip(f, [24, durationInFrames - 10], [0, 1], EASE.easyEase);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Hud left={scene.tl ?? "〔 10 〕"} right={scene.tr ?? "HABITUDE"} foot={scene.foot ?? "普鲁斯特：习惯让失去变得可以忍受"} />
      {/* 写满字的纸 */}
      <div style={{ position: "absolute", left: 236, top: 210, width: 1420, opacity: 0.55 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            style={{
              height: 22,
              marginBottom: 34,
              width: `${88 - rand(i) * 26}%`,
              background: "rgba(215,200,175,0.14)",
              borderRadius: 2,
            }}
          />
        ))}
      </div>
      {/* 覆盖层 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, ${P.paperLight} 0%, ${P.paper} 100%)`,
          opacity: cover * 0.94,
        }}
      />
      <div style={{ position: "absolute", left: 250, top: 262, width: 1320 }}>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 104,
            lineHeight: 1.5,
            fontWeight: 700,
            letterSpacing: 3,
            color: P.ink,
            opacity: ip(f, [18, 40], [0, 1]),
          }}
        >
          {scene.big ?? "不是忘了。"}
          <br />
          <span style={{ color: P.red }}>{scene.big2 ?? "是先活下来。"}</span>
        </div>
        <div
          style={{
            marginTop: 40,
            fontFamily: FONT,
            fontSize: 36,
            lineHeight: 1.9,
            letterSpacing: 1.5,
            color: P.inkSoft,
            opacity: ip(f, [50, 70], [0, 1]),
          }}
        >
          {scene.note ?? "习惯把痛盖住，让你还能吃饭、上班、说话。"}
          <br />
          {scene.note2 ?? "它没有把痛拿走。它只是把痛，往后挪了。"}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 190,
          bottom: 230,
          fontFamily: SERIF_EN,
          fontStyle: "italic",
          fontSize: 26,
          color: P.inkFaint,
          opacity: ip(f, [70, 90], [0, 1]) * 0.8,
        }}
      >
        {scene.en ?? "“L'habitude… une anesthésie.”"}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 11. 神经机制 ---------------- */
export const LetterBrainScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const draw = ip(f, [6, 48], [0, 1], EASE.easyEase);
  const pulse = 0.55 + 0.45 * Math.sin(f / 9);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper dark />
      <Hud left={scene.tl ?? "〔 11 〕"} right={scene.tr ?? "REWARD CIRCUIT"} foot={scene.foot ?? "Bryant · Trends in Neurosciences · 2026"} tone="paper" />
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, transform: "translate(30px, 286px) scale(0.62)", transformOrigin: "0 0" }}>
        <g
          fill="none"
          stroke="#E9D9BC"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.9"
          style={{ filter: "drop-shadow(0 0 12px rgba(240,214,170,0.22))" }}
        >
          {/* 脑侧面轮廓（近似） */}
          <path
            d="M520 604 C 468 536, 476 438, 556 384 C 632 332, 726 338, 770 384
               C 838 366, 906 402, 916 458 C 968 486, 972 552, 936 588
               C 930 636, 884 668, 836 660 C 812 696, 762 714, 718 700
               C 672 730, 606 718, 578 682 C 532 676, 500 648, 520 604 Z"
            strokeDasharray="2200"
            strokeDashoffset={2200 * (1 - draw)}
          />
          {/* 脑回：几条内线 */}
          <path d="M540 470 C 610 430, 680 440, 720 490" strokeDasharray="300" strokeDashoffset={300 * (1 - draw)} opacity="0.55" />

          <path d="M560 580 C 640 540, 720 550, 770 600" strokeDasharray="320" strokeDashoffset={320 * (1 - draw)} opacity="0.55" />
          <path d="M640 660 C 700 620, 780 630, 830 670" strokeDasharray="280" strokeDashoffset={280 * (1 - draw)} opacity="0.55" />
          {/* 伏隔核位置 */}
          <circle cx="706" cy="530" r="16" fill="#C8543F" stroke="none" opacity={pulse * 0.9} />
          <path d="M826 664 C 852 668, 868 684, 862 704 C 856 722, 834 726, 820 714" strokeDasharray="130" strokeDashoffset={130 * (1 - draw)} opacity="0.8" />
          <path d="M712 702 C 704 736, 708 762, 722 780" strokeDasharray="110" strokeDashoffset={110 * (1 - draw)} opacity="0.75" />
          <circle cx="706" cy="530" r="34" fill="none" stroke="#C8543F" strokeWidth="2" opacity={pulse * 0.45} />
          {/* 引线 */}
          <path d="M722 530 L 980 470 L 1090 470" stroke="#D8B27A" strokeWidth="1.6" strokeDasharray="6 6" opacity={ip(f, [34, 50], [0, 1])} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 1090,
          top: 400,
          width: 640,
          opacity: ip(f, [40, 60], [0, 1]),
        }}
      >
        <div style={{ fontFamily: FONT, fontSize: 34, letterSpacing: 4, color: "#D8B27A" }}>伏隔核 · nucleus accumbens</div>
        <div style={{ fontFamily: FONT, fontSize: 52, lineHeight: 1.55, fontWeight: 600, color: "#EADDC6", marginTop: 16, letterSpacing: 2 }}>
          {scene.big ?? "它仍然在回应她的名字。"}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 27, lineHeight: 1.8, color: "rgba(214,196,166,0.66)", marginTop: 20 }}>
          {scene.note ?? "奖赏回路把“她”和“想要”绑在一起。人不在了，回路还在等。"}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 236,
          bottom: 140,
          fontFamily: FONT,
          fontSize: 30,
          color: "rgba(214,196,166,0.6)",
          letterSpacing: 1,
          opacity: ip(f, [66, 84], [0, 1]),
        }}
      >
        {scene.note2 ?? "所以不是“放不下”，是大脑还在等一个不会回来的人。"}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 12. 玛德琳：记忆是重建 ---------------- */
export const LetterMemoryScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Hud left={scene.tl ?? "〔 12 〕"} right={scene.tr ?? "MÉMOIRE INVOLONTAIRE"} foot={scene.foot ?? "《追忆似水年华》· 第一卷"} />
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g fill="none" stroke={P.ink} strokeWidth="2.2" strokeLinecap="round" opacity="0.8">
          {/* 茶杯 */}
          <path d="M470 700 C 470 780, 530 830, 610 830 C 690 830, 750 780, 750 700 Z" strokeDasharray="700" strokeDashoffset={700 * (1 - ip(f, [4, 34], [0, 1]))} />
          <path d="M750 720 C 820 720, 840 780, 790 810" strokeDasharray="160" strokeDashoffset={160 * (1 - ip(f, [12, 30], [0, 1]))} />
          <path d="M440 700 L 780 700" strokeDasharray="360" strokeDashoffset={360 * (1 - ip(f, [8, 26], [0, 1]))} />
          {/* 勺子 */}
          <path d="M820 560 L 720 720" strokeDasharray="220" strokeDashoffset={220 * (1 - ip(f, [20, 44], [0, 1]))} />
          <ellipse cx="830" cy="546" rx="26" ry="16" transform="rotate(26 830 546)" strokeDasharray="140" strokeDashoffset={140 * (1 - ip(f, [18, 40], [0, 1]))} />
          {/* 玛德琳：扇贝形 */}
          <path
            d="M900 640 C 900 600, 940 580, 980 596 C 1000 566, 1046 570, 1058 604 C 1094 592, 1120 622, 1108 652 C 1140 668, 1136 706, 1102 716 C 1120 748, 1092 776, 1058 766 C 1042 796, 1002 798, 986 770 C 950 784, 918 758, 924 726 C 892 716, 884 664, 900 640 Z"
            strokeDasharray="900"
            strokeDashoffset={900 * (1 - ip(f, [26, 60], [0, 1]))}
          />
          <path d="M1012 714 L 1032 648" strokeDasharray="80" strokeDashoffset={80 * (1 - ip(f, [40, 60], [0, 1]))} opacity="0.7" />
          <path d="M972 704 L 1000 650" strokeDasharray="80" strokeDashoffset={80 * (1 - ip(f, [42, 62], [0, 1]))} opacity="0.7" />
          <path d="M1056 706 L 1050 650" strokeDasharray="80" strokeDashoffset={80 * (1 - ip(f, [44, 64], [0, 1]))} opacity="0.7" />
        </g>
        {/* 蒸汽 */}
        {[0, 1, 2].map((i) => {
          const t = (f - 30 - i * 8) / 40;
          if (t < 0) return null;
          return (
            <path
              key={i}
              d={`M ${600 + i * 40} ${690 - t * 150} C ${580 + i * 40} ${640 - t * 150}, ${620 + i * 40} ${610 - t * 150}, ${600 + i * 40} ${560 - t * 150}`}
              fill="none"
              stroke={P.inkFaint}
              strokeWidth="1.4"
              opacity={Math.max(0, 0.5 - t * 0.5)}
              strokeDasharray="6 10"
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 236,
          top: 196,
          width: 560,
          fontFamily: MONO,
          fontSize: 19,
          lineHeight: 1.8,
          letterSpacing: 1,
          color: P.inkFaint,
          opacity: ip(f, [84, 100], [0, 1]),
        }}
      >
        {scene.foot2 ?? "记忆不是回放。每一次想起，都是重新拼合一次。 / 记忆再巩固 · reconsolidation"}
      </div>
      <div style={{ position: "absolute", left: 900, top: 168, width: 780 }}>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 72,
            lineHeight: 1.5,
            fontWeight: 700,
            letterSpacing: 3,
            color: P.ink,
            opacity: ip(f, [46, 68], [0, 1]),
          }}
        >
          {scene.big ?? "一块蛋糕，"}
          <br />
          <span style={{ color: P.red }}>{scene.big2 ?? "把整个童年还给了他。"}</span>
        </div>
        <div
          style={{
            marginTop: 34,
            fontFamily: FONT,
            fontSize: 34,
            lineHeight: 1.85,
            color: P.inkSoft,
            letterSpacing: 1.5,
            opacity: ip(f, [68, 88], [0, 1]),
          }}
        >
          {scene.note ?? "气味和味道，是不经过语言的那条路。"}
          <br />
          {scene.note2 ?? "它们绕过了“我知道她已经走了”，直接把你带回她还在的下午。"}
        </div>

      </div>

    </AbsoluteFill>
  );
};

/* ---------------- 13. 两只钟 ---------------- */
const Clock: React.FC<{ x: number; label: string; en: string; speed: number; color: string; delay: number; f: number }> = ({
  x,
  label,
  en,
  speed,
  color,
  delay,
  f,
}) => {
  const a = ip(f, [delay, delay + 16], [0, 1]);
  const deg = Math.max(0, f - delay) * speed;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 236,
        width: 520,
        opacity: a,
        transform: `translateY(${(1 - a) * 24}px)`,
      }}
    >
      <div style={{ fontFamily: FONT, fontSize: 40, letterSpacing: 3, color: P.ink, marginBottom: 6 }}>{label}</div>
      <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: 2, color, marginBottom: 24 }}>{en}</div>
      <svg width="460" height="460" viewBox="0 0 460 460">
        <circle cx="230" cy="230" r="206" fill="none" stroke={P.ink} strokeWidth="2" opacity="0.55" />
        <circle cx="230" cy="230" r="188" fill="none" stroke={color} strokeWidth="1" opacity="0.3" />
        {Array.from({ length: 60 }).map((_, i) => {
          const ang = (i / 60) * Math.PI * 2;
          const r1 = i % 5 === 0 ? 168 : 178;
          return (
            <line
              key={i}
              x1={230 + Math.sin(ang) * r1}
              y1={230 - Math.cos(ang) * r1}
              x2={230 + Math.sin(ang) * 188}
              y2={230 - Math.cos(ang) * 188}
              stroke={P.ink}
              strokeWidth={i % 5 === 0 ? 2.4 : 1}
              opacity={i % 5 === 0 ? 0.65 : 0.3}
            />
          );
        })}
        <g transform={`rotate(${deg} 230 230)`}>
          <line x1="230" y1="230" x2="230" y2="86" stroke={color} strokeWidth="4" strokeLinecap="round" />
        </g>
        <g transform={`rotate(${deg * 12} 230 230)`}>
          <line x1="230" y1="236" x2="230" y2="120" stroke={P.ink} strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
        </g>
        <circle cx="230" cy="230" r="7" fill={P.ink} />
      </svg>
    </div>
  );
};

export const LetterClockScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Hud left={scene.tl ?? "〔 13 〕"} right={scene.tr ?? "DEUX HORLOGES"} foot={scene.foot ?? "“感情有自己的时区。”"} />
      <div
        style={{
          position: "absolute",
          left: 236,
          top: 120,
          fontFamily: FONT,
          fontSize: 62,
          fontWeight: 700,
          letterSpacing: 3,
          color: P.ink,
          opacity: ip(f, [0, 18], [0, 1]),
        }}
      >
        {scene.title ?? "两只钟，走得不一样快"}
      </div>
      <Clock f={f} delay={8} x={286} label={scene.labelA ?? "事实时间"} en="TEMPS DES FAITS" speed={0.9} color={P.red} />
      <Clock f={f} delay={18} x={1118} label={scene.labelB ?? "心的时间"} en="TEMPS DU CŒUR" speed={0.22} color={P.blue} />
      <div
        style={{
          position: "absolute",
          left: 830,
          top: 470,
          fontFamily: FONT,
          fontSize: 54,
          color: P.inkFaint,
          letterSpacing: 6,
          writingMode: "vertical-rl",
          opacity: ip(f, [40, 58], [0, 1]) * 0.7,
        }}
      >
        不同步
      </div>
      <div
        style={{
          position: "absolute",
          left: 236,
          bottom: 140,
          width: 1420,
          fontFamily: FONT,
          fontSize: 36,
          lineHeight: 1.8,
          color: P.inkSoft,
          letterSpacing: 1.5,
          opacity: ip(f, [60, 80], [0, 1]),
        }}
      >
        {scene.note ?? "钟表可以告诉你过了多久。但它不能告诉你，你的心走到了哪里。"}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 14. 三条建议 ---------------- */
export const LetterStepsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const steps: [string, string][] = scene.items ?? [
    ["允许它迟到", "不催自己“应该走出来了”"],
    ["给它一个日期", "在日历上留一天，专门想他"],
    ["说给一个人听", "不用完整，只要开口"],
  ];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Hud left={scene.tl ?? "〔 14 〕"} right={scene.tr ?? "WHAT HELPS"} foot={scene.foot ?? "心理教育 · 不是治疗处方"} />
      <div
        style={{
          position: "absolute",
          left: 236,
          top: 150,
          fontFamily: FONT,
          fontSize: 64,
          fontWeight: 700,
          letterSpacing: 3,
          color: P.ink,
          opacity: ip(f, [0, 18], [0, 1]),
        }}
      >
        {scene.title ?? "让两套日历，慢慢对上"}
      </div>
      <div style={{ position: "absolute", left: 236, top: 300, width: 1460 }}>
        {steps.map(([h, d], i) => {
          const a = ip(f, [20 + i * 14, 44 + i * 14], [0, 1]);
          return (
            <div
              key={i}
              style={{
                position: "relative",
                marginLeft: i % 2 ? 120 : 0,
                marginBottom: 26,
                width: 1120,
                padding: "26px 34px",
                background: "rgba(26,24,21,0.86)",
                border: "1px solid rgba(110,84,52,0.22)",
                boxShadow: "0 12px 26px rgba(0,0,0,0.3)",
                transform: `rotate(${i % 2 ? 0.7 : -0.5}deg) translateY(${(1 - a) * 18}px)`,
                opacity: a,
                display: "flex",
                alignItems: "baseline",
                gap: 28,
              }}
            >
              <span style={{ fontFamily: SERIF_EN, fontSize: 44, color: P.red, width: 70 }}>0{i + 1}</span>
              <span style={{ fontFamily: FONT, fontSize: 46, fontWeight: 600, color: P.ink, letterSpacing: 2, width: 360 }}>{h}</span>
              <span style={{ fontFamily: FONT, fontSize: 31, color: P.inkSoft, letterSpacing: 1 }}>{d}</span>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 236,
          bottom: 210,
          fontFamily: FONT,
          fontSize: 30,
          color: P.inkFaint,
          letterSpacing: 1,
          opacity: ip(f, [80, 96], [0, 1]),
        }}
      >
        {scene.note ?? "如果半年以上仍然无法生活，可以找精神科或哀伤辅导。"}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 15. 结尾 ---------------- */
export const LetterEndScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const seal = ip(f, [Math.round(durationInFrames * 0.37), Math.round(durationInFrames * 0.37) + 12], [0, 1]);
  const l1: string = scene.big ?? "那场迟到的眼泪，";
  const l2: string = scene.big2 ?? "是当年的爱，终于追上了你。";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Hud left={scene.tl ?? "〔 15 〕"} right={scene.tr ?? "FIN"} foot={scene.foot ?? "Marcel Proust · 1871—1922"} />
      <div style={{ position: "absolute", left: 232, top: 236, width: 1400 }}>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 78,
            lineHeight: 1.66,
            fontWeight: 700,
            letterSpacing: 3,
            color: P.ink,
            opacity: ip(f, [30, 52], [0, 1]),
            transform: `translateY(${(1 - ip(f, [30, 52], [0, 1])) * 16}px)`,
          }}
        >
          {l1}
          <br />
          <span style={{ color: P.red }}>{l2}</span>
        </div>
        <div
          style={{
            marginTop: 38,
            height: 2,
            width: ip(f, [56, 82], [0, 720]),
            background: P.ink,
            opacity: 0.35,
          }}
        />
        <div
          style={{
            marginTop: 26,
            fontFamily: FONT,
            fontSize: 32,
            letterSpacing: 2,
            color: P.inkFaint,
            opacity: ip(f, [70, 90], [0, 1]),
          }}
        >
          {scene.note ?? "哀伤不是遗忘失败。是爱，晚到了一步。"}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 210,
          bottom: 230,
          width: 190,
          height: 190,
          opacity: seal,
          transform: `scale(${0.6 + seal * 0.4}) rotate(-12deg)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: `radial-gradient(circle at 38% 32%, #9C4635 0%, #7E3327 46%, #4C1914 100%)`,
            boxShadow: "0 10px 22px rgba(0,0,0,0.5), inset 0 -4px 10px rgba(30,6,4,0.55)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 28,
            borderRadius: "50%",
            border: "2px solid rgba(240,220,200,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT,
            fontSize: 34,
            letterSpacing: 4,
            color: "rgba(245,228,208,0.88)",
          }}
        >
          {scene.seal ?? "追忆"}
        </div>
      </div>
      <BurstFX origin={[1620, 760]} start={Math.round(durationInFrames * 0.42)} variant="ring" color="#E8D3AE" speed={210} rings={1} life={0.9} />
      <BurstFX origin={[1620, 760]} start={Math.round(durationInFrames * 0.42) + 2} variant="spark" color="#C9A583" count={12} speed={240} life={0.9} gravity={80} size={0.5} />
    </AbsoluteFill>
  );
};