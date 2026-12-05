import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, FONT } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";
import { Hud, MONO, P, Paper, SERIF_EN, ip } from "./ScenesLetter";
import { LightShaft, LineScene } from "./LineScene";

/* ============================================================
   letter 语言 · 下半场
   case / def / gate / stats / habit / brain / memory / clock / steps / end
   ============================================================ */

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- 6. 案例：亲情 / 爱情 ---------------- */
export const LetterCaseScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const love = scene.mode === "love";
  const accent = love ? P.blue : P.red;
  const a1 = ip(f, [6, 26], [0, 1]);
  const a2 = ip(f, [26, 46], [0, 1]);
  const a3 = ip(f, [46, 64], [0, 1]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper tint={accent} />
      <Hud
        left={scene.tl ?? (love ? "〔 06 〕 爱情" : "〔 05 〕 亲情")}
        right={scene.tr ?? (love ? "LOVE · 3 MONTHS" : "FAMILY · 8 MONTHS")}
        foot={scene.foot ?? "常见临床叙述 · 示意"}
      />
      <div
        style={{
          position: "absolute",
          left: 232,
          top: 170,
          fontFamily: MONO,
          fontSize: 22,
          letterSpacing: 5,
          color: accent,
          opacity: a1,
        }}
      >
        {scene.kicker ?? (love ? "分手后的第三个月" : "母亲走后的第八个月")}
      </div>

      <div
        style={{
          position: "absolute",
          left: 222,
          top: 236,
          fontFamily: FONT,
          fontSize: 188,
          lineHeight: 1,
          fontWeight: 700,
          letterSpacing: 2,
          color: accent,
          opacity: a1,
          transform: `translateY(${(1 - a1) * 26}px)`,
        }}
      >
        {scene.month ?? (love ? "第 3 个月" : "第 8 个月")}
      </div>

      <div style={{ position: "absolute", left: 236, top: 540, width: 1450, opacity: a2 }}>
        <div style={{ position: "relative", height: 2, background: "rgba(215,200,175,0.2)" }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: -5,
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: P.inkFaint,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: ip(f, [30, 60], [0, 1260]) - 7,
              top: -7,
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: accent,
              boxShadow: `0 0 0 6px ${accent}22`,
            }}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
          <span style={{ fontFamily: FONT, fontSize: 26, color: P.inkFaint, letterSpacing: 1 }}>
            {scene.t0 ?? "离开的那一天"}
          </span>
          <span style={{ fontFamily: MONO, fontSize: 20, color: P.inkFaint, letterSpacing: 1 }}>
            {scene.t1 ?? "— 现在 —"}
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 900,
          top: 196,
          width: 790,
          padding: "38px 44px",
          background: "rgba(24,22,20,0.9)",
          borderLeft: `4px solid ${accent}`,
          boxShadow: "0 18px 40px rgba(0,0,0,0.34)",
          opacity: a2,
          transform: `translateX(${(1 - a2) * 30}px) rotate(-0.6deg)`,
        }}
      >
        <div style={{ fontFamily: FONT, fontSize: 54, lineHeight: 1.5, fontWeight: 600, color: P.ink, letterSpacing: 2 }}>
          {scene.event ?? "你只是在下班的路上，闻到了他身上那股洗衣粉的味道。"}
        </div>
        <div style={{ marginTop: 24, fontFamily: FONT, fontSize: 32, lineHeight: 1.75, color: P.inkSoft }}>
          {scene.detail ?? "然后你站在马路中间，忽然走不动了。"}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 236,
          bottom: 168,
          width: 1300,
          fontFamily: FONT,
          fontSize: 34,
          lineHeight: 1.8,
          letterSpacing: 1.5,
          color: P.inkSoft,
          opacity: a3,
        }}
      >
        {scene.line ?? "葬礼那天你没有哭。所有人都夸你坚强。"}
      </div>

      <div
        style={{
          position: "absolute",
          right: 190,
          bottom: 220,
          padding: "10px 18px",
          border: `2px solid ${accent}`,
          color: accent,
          fontFamily: MONO,
          fontSize: 20,
          letterSpacing: 3,
          transform: `rotate(-4deg) scale(${0.9 + a3 * 0.1})`,
          opacity: a3 * 0.8,
        }}
      >
        {scene.seal ?? (love ? "LOVE / DELAYED" : "FAMILY / DELAYED")}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 7. 命名：延长哀伤障碍 ---------------- */
export const LetterDefScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const stamp = ip(
    f,
    [Math.round(durationInFrames * 0.45), Math.round(durationInFrames * 0.45) + 10],
    [0, 1],
  );
  const syms: [string, string][] = scene.items ?? [
    ["持续思念", "明知已经离开，仍然强烈地想念"],
    ["身份紊乱", "不知道自己是谁了"],
    ["生活停滞", "无法重新开始"],
  ];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Hud left={scene.tl ?? "〔 07 〕"} right={scene.tr ?? "DSM-5-TR · 2022"} foot={scene.foot ?? "American Psychiatric Association · 2022（2023 修订）"} />
      <div style={{ position: "absolute", left: 236, top: 178 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 21,
            letterSpacing: 5,
            color: P.blue,
            opacity: ip(f, [0, 14], [0, 1]),
          }}
        >
          {scene.kicker ?? "它有名字"}
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 112,
            fontWeight: 700,
            letterSpacing: 6,
            color: P.ink,
            marginTop: 12,
            opacity: ip(f, [8, 28], [0, 1]),
          }}
        >
          {scene.title ?? "延长哀伤障碍"}
        </div>
        <div
          style={{
            fontFamily: SERIF_EN,
            fontStyle: "italic",
            fontSize: 36,
            letterSpacing: 2,
            color: P.red,
            marginTop: 6,
            opacity: ip(f, [16, 34], [0, 1]),
          }}
        >
          {scene.en ?? "Prolonged Grief Disorder · PGD"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 236, top: 470, width: 1450 }}>
        {syms.map(([h, d], i) => {
          const a = ip(f, [32 + i * 12, 50 + i * 12], [0, 1]);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 28,
                padding: "11px 0",
                borderTop: i === 0 ? "1px solid rgba(215,200,175,0.18)" : "none",
                borderBottom: "1px solid rgba(215,200,175,0.12)",
                opacity: a,
                transform: `translateX(${(1 - a) * 26}px)`,
              }}
            >
              <span style={{ fontFamily: MONO, fontSize: 18, color: P.red, width: 40 }}>0{i + 1}</span>
              <span style={{ fontFamily: FONT, fontSize: 38, fontWeight: 600, color: P.ink, letterSpacing: 2, width: 250 }}>
                {h}
              </span>
              <span style={{ fontFamily: FONT, fontSize: 28, color: P.inkSoft, letterSpacing: 1 }}>{d}</span>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          right: 230,
          top: 200,
          width: 240,
          height: 96,
          border: `4px solid ${P.red}`,
          color: P.red,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: MONO,
          fontSize: 24,
          letterSpacing: 4,
          opacity: stamp * 0.82,
          transform: `rotate(-7deg) scale(${1.5 - stamp * 0.5})`,
        }}
      >
        {scene.stamp ?? "PGD · 已收录"}
      </div>

      <div
        style={{
          position: "absolute",
          left: 236,
          bottom: 150,
          fontFamily: FONT,
          fontSize: 32,
          letterSpacing: 1.5,
          color: P.inkSoft,
          opacity: ip(f, [66, 84], [0, 1]),
        }}
      >
        {scene.note ?? "它不是“不够坚强”，是哀伤卡在了时间里。"}
      </div>

    </AbsoluteFill>
  );
};

/* ---------------- 8. 12 个月门槛 + 两条曲线 ---------------- */
export const LetterGateScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const w = 1420;
  const draw = ip(f, [18, 78], [0, 1], EASE.easyEase);
  const marker = ip(
    f,
    [Math.round(durationInFrames * 0.3), Math.round(durationInFrames * 0.3) + 12],
    [0, 1],
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Hud left={scene.tl ?? "〔 08 〕"} right={scene.tr ?? "6 / 12 MONTHS"} foot={scene.foot ?? "ICD-11（2019/2022 生效）· DSM-5-TR（2022）"} />
      <div style={{ position: "absolute", left: 236, top: 150 }}>
        <div style={{ fontFamily: FONT, fontSize: 66, fontWeight: 700, letterSpacing: 3, color: P.ink }}>
          {scene.title ?? "哀伤，什么程度算“卡住”？"}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 30, color: P.inkFaint, marginTop: 10, letterSpacing: 1 }}>
          {scene.subLine ?? "时间不是唯一的尺子，但它是第一道门槛。"}
        </div>
      </div>
      <svg width={w} height={470} style={{ position: "absolute", left: 250, top: 320 }}>
        <line x1="0" y1="400" x2={w} y2="400" stroke="rgba(215,200,175,0.3)" strokeWidth="2" />
        {[0, 6, 12, 18, 24].map((m, i) => {
          const x = 60 + (i * (w - 120)) / 4;
          return (
            <g key={m}>
              <line x1={x} y1="400" x2={x} y2="412" stroke="rgba(215,200,175,0.35)" strokeWidth="2" />
              <text x={x} y="446" textAnchor="middle" fontFamily={MONO} fontSize="17" fill={P.inkFaint}>
                {m} 个月
              </text>
            </g>
          );
        })}
        <path
          d="M60 110 C 240 118, 320 210, 430 300 C 560 388, 760 372, 1320 366"
          fill="none"
          stroke={P.blue}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="1600"
          strokeDashoffset={1600 * (1 - draw)}
        />
        <path
          d="M60 100 C 260 92, 380 96, 520 104 C 760 118, 1000 122, 1320 126"
          fill="none"
          stroke={P.red}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="1600"
          strokeDashoffset={1600 * (1 - draw)}
        />
        <line
          x1={720}
          y1={70}
          x2={720}
          y2={400}
          stroke={P.inkFaint}
          strokeWidth="1.6"
          strokeDasharray="8 8"
          opacity={marker}
        />
        <g opacity={marker}>
          <rect x={560} y={30} width={320} height={54} fill={P.red} opacity="0.9" />
          <text x={720} y={66} textAnchor="middle" fontFamily={FONT} fontSize="26" fill="#F7EEDC">
            {scene.marker ?? "DSM-5-TR · 12 个月"}
          </text>
        </g>
        <g opacity={marker * 0.9}>
          <rect x={452} y={326} width={280} height={44} fill={P.blue} opacity="0.82" />
          <text x={592} y={356} textAnchor="middle" fontFamily={MONO} fontSize="18" fill="#F7EEDC">
            ICD-11 · 6 个月
          </text>
        </g>
        <text x={1276} y={92} textAnchor="end" fontFamily={FONT} fontSize="26" fill={P.red}>
          一直下不来
        </text>
        <text x={1276} y={344} textAnchor="end" fontFamily={FONT} fontSize="26" fill={P.blue}>
          慢慢回到生活
        </text>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 250,
          bottom: 120,
          fontFamily: FONT,
          fontSize: 28,
          color: P.inkFaint,
          letterSpacing: 1,
          opacity: ip(f, [80, 98], [0, 1]),
        }}
      >
        {scene.note ?? "曲线为示意：不是每个人都会准时好起来，也不是每个人都需要被诊断。"}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 9. 数据带 ---------------- */
export const LetterStatsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const stats: [string, string, string][] = scene.items ?? [
    ["9.8%", "全球丧亲者", "Lundorff 等 · 2017 · meta 分析"],
    ["8.9%", "中国丧亲者", "Yuan 等 · 2024 · 中国 meta 分析"],
    ["约 1/10", "每十个失去的人", "约数，示意"],
  ];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Hud left={scene.tl ?? "〔 09 〕"} right={scene.tr ?? "PREVALENCE"} foot={scene.foot ?? "不同量表与诊断标准会得到不同比例"} />
      <div
        style={{
          position: "absolute",
          left: 236,
          top: 168,
          fontFamily: FONT,
          fontSize: 62,
          fontWeight: 700,
          letterSpacing: 3,
          color: P.ink,
          opacity: ip(f, [0, 18], [0, 1]),
        }}
      >
        {scene.title ?? "不是少数人的“想不开”"}
      </div>
      <div
        style={{
          position: "absolute",
          left: 232,
          top: 320,
          width: 1460,
          display: "flex",
          borderTop: `3px solid ${P.red}`,
          borderBottom: "1px solid rgba(215,200,175,0.18)",
        }}
      >
        {stats.map(([big, label, src], i) => {
          const a = ip(f, [18 + i * 12, 40 + i * 12], [0, 1]);
          return (
            <div
              key={i}
              style={{
                flex: 1,
                padding: "42px 34px 34px",
                borderRight: i < stats.length - 1 ? "1px solid rgba(215,200,175,0.14)" : "none",
                opacity: a,
                transform: `translateY(${(1 - a) * 20}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: SERIF_EN,
                  fontSize: i === 2 ? 84 : 104,
                  lineHeight: 1,
                  color: i === 1 ? P.blue : P.red,
                  letterSpacing: 1,
                }}
              >
                {big}
              </div>
              <div style={{ fontFamily: FONT, fontSize: 30, color: P.ink, marginTop: 18, letterSpacing: 2 }}>{label}</div>
              <div style={{ fontFamily: MONO, fontSize: 17, color: P.inkFaint, marginTop: 14, letterSpacing: 0.5 }}>{src}</div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 236,
          bottom: 330,
          fontFamily: FONT,
          fontSize: 36,
          lineHeight: 1.8,
          color: P.inkSoft,
          letterSpacing: 1.5,
          opacity: ip(f, [62, 80], [0, 1]),
        }}
      >
        {scene.note ?? "大多数人的哀伤会随时间变软。但有大约十分之一的人，时间在某个地方停住了。"}
      </div>
    </AbsoluteFill>
  );
};