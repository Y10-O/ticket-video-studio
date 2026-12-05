import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, FONT } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";
import { LightShaft, LineScene } from "./LineScene";

/* ============================================================
   "letter" 视觉语言：旧信纸 / 墨迹 / 火漆 / 页边批注
   与 classic（深空金轴）和 briefing（深蓝雷达）区分：
   - 背景：米黄纸 + 信纸横格 + 左页边红线
   - 构图：左对齐、页边批注、非中轴
   - 字体：宋体衬线 + 打字机小注
   - 核心图形：日历、信封、靴扣、火漆、钟、玛德琳
   ============================================================ */

export const P = {
  paper: "#080808",
  paperDeep: "#030303",
  paperLight: "#141414",
  ink: "#EDE3D0",
  inkSoft: "#C4B9A4",
  inkFaint: "#8A7F6C",
  red: "#C25B44",
  redSoft: "#D08B76",
  blue: "#93AAB2",
  blueSoft: "#B6C7CC",
  gold: "#C6A268",
};

export const MONO = 'Consolas,"Courier New",monospace';
export const SERIF_EN = 'Georgia,"Times New Roman",serif';

export const ip = (
  f: number,
  input: number[],
  output: number[],
  easing: (t: number) => number = EASE.moveAndSettle,
) =>
  interpolate(f, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

export const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------------- 纸张底 ---------------- */
export const Paper: React.FC<{ tint?: string; dark?: boolean }> = ({ tint }) => (
  <AbsoluteFill style={{ background: "#080808" }}>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1300px 900px at 44% 34%, #191919 0%, #0D0D0D 56%, #030303 100%)",
      }}
    />
    {tint ? <AbsoluteFill style={{ background: tint, opacity: 0.05 }} /> : null}
    {/* 极淡的纸纹横线 */}
    <AbsoluteFill
      style={{
        backgroundImage:
          "repeating-linear-gradient(180deg, transparent 0px, transparent 77px, rgba(235,235,235,0.028) 77px, rgba(235,235,235,0.028) 78px)",
      }}
    />
    {/* 左页边红线 */}
    <div
      style={{
        position: "absolute",
        left: 168,
        top: 0,
        bottom: 0,
        width: 1.5,
        background: "rgba(194,91,68,0.30)",
      }}
    />
    {/* 纸纤维 */}
    <AbsoluteFill style={{ opacity: 0.06, mixBlendMode: "screen" }}>
      <svg width="100%" height="100%">
        <filter id="paperGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paperGrain)" opacity="0.3" />
      </svg>
    </AbsoluteFill>
    {/* 一点暖光旧渍 */}
    {[
      [0.86, 0.16, 240, 0.05],
      [0.10, 0.84, 300, 0.04],
    ].map(([x, y, r, a], i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: `${(x as number) * 100}%`,
          top: `${(y as number) * 100}%`,
          width: r as number,
          height: (r as number) * 0.7,
          transform: "translate(-50%,-50%) rotate(-12deg)",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(150,150,150,1) 0%, transparent 68%)",
          opacity: a as number,
          filter: "blur(10px)",
        }}
      />
    ))}
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 48%, transparent 48%, rgba(0,0,0,0.72) 100%)",
      }}
    />
  </AbsoluteFill>
);

/* 容器内铺满的插画切片（用于暗色镜头底图） */
const PhotoCardInline: React.FC<{ src: string }> = ({ src }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const z = 1.04 + (f / Math.max(1, durationInFrames)) * 0.05;
  return (
    <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${z})`,
          filter: "sepia(0.58) saturate(0.62) contrast(0.96) brightness(0.78)",
        }}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = "none";
        }}
      />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(27,23,19,0.55) 0%, rgba(27,23,19,0.18) 50%, rgba(27,23,19,0.62) 100%)",
        }}
      />
    </div>
  );
};

/* ---------------- 页面 HUD ---------------- */
export const Hud: React.FC<{ left?: string; right?: string; foot?: string; tone?: "ink" | "paper" }> = ({
  left,
  right,
  foot,
  tone = "ink",
}) => {
  const c = tone === "ink" ? P.inkFaint : "rgba(232,220,196,0.55)";
  return (
    <>
      {left ? (
        <div
          style={{
            position: "absolute",
            left: 96,
            top: 62,
            fontFamily: FONT,
            fontSize: 27,
            letterSpacing: 5,
            color: c,
          }}
        >
          {left}
        </div>
      ) : null}
      {right ? (
        <div
          style={{
            position: "absolute",
            right: 96,
            top: 64,
            fontFamily: MONO,
            fontSize: 19,
            letterSpacing: 3,
            color: c,
          }}
        >
          {right}
        </div>
      ) : null}
      {foot ? (
        <div
          style={{
            position: "absolute",
            left: 96,
            bottom: 56,
            fontFamily: MONO,
            fontSize: 18,
            letterSpacing: 1.5,
            color: c,
            opacity: 0.85,
          }}
        >
          {foot}
        </div>
      ) : null}
    </>
  );
};

/* ---------------- 手写页边批注 ---------------- */
export const MarginNote: React.FC<{ text: string; side?: "left" | "right"; delay?: number; top?: number }> = ({
  text,
  side = "right",
  delay = 18,
  top = 300,
}) => {
  const f = useCurrentFrame();
  const a = ip(f, [delay, delay + 14], [0, 1]);
  return (
    <div
      style={{
        position: "absolute",
        [side]: 74,
        top,
        width: 46,
        fontFamily: FONT,
        fontSize: 26,
        lineHeight: 1.75,
        letterSpacing: 3,
        color: P.redSoft,
        writingMode: "vertical-rl",
        opacity: a * 0.9,
        transform: `translateY(${(1 - a) * 14}px)`,
      }}
    >
      {text}
    </div>
  );
};

/* ============================================================
   1. 题卡：信封 + 标题 + 火漆
   ============================================================ */
export const LetterTitleScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const close = scene.mode === "close";
  const lines: [string, string][] = scene.lines ?? [];
  const env = ip(f, [0, 26], [0, 1], EASE.heavyOut);
  const seal = ip(f, [close ? 26 : 28, close ? 40 : 40], [0, 1], EASE.heavyOut);
  // 结尾镜：火漆收束
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      {/* 信封轮廓，淡淡压在纸上 */}
      <svg
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0, opacity: 0.16 * env }}
      >
        <path
          d="M1180 250 L1780 250 L1780 690 L1180 690 Z M1180 250 L1480 470 L1780 250"
          fill="none"
          stroke={P.inkFaint}
          strokeWidth="2"
          strokeDasharray="1400"
          strokeDashoffset={1400 * (1 - env)}
        />
      </svg>
      <Hud
        left={scene.tl ?? "〔 延迟性哀伤 〕"}
        right={scene.tr ?? "PROUST · 1913—1927"}
        foot={scene.foot ?? "Marcel Proust · À la recherche du temps perdu"}
      />
      <div
        style={{
          position: "absolute",
          left: 232,
          top: close ? 300 : 286,
          width: 1250,
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 21,
            letterSpacing: 6,
            color: P.red,
            opacity: ip(f, [4, 18], [0, 0.85]),
            marginBottom: 34,
          }}
        >
          {scene.kicker ?? "PROLONGED GRIEF · 迟到的哀伤"}
        </div>
        {lines.map(([text, tone], i) => {
          const a = ip(f, [10 + i * 9, 30 + i * 9], [0, 1]);
          const y = (1 - a) * 26;
          return (
            <div
              key={i}
              style={{
                fontFamily: FONT,
                fontSize: i === 0 ? 108 : 62,
                lineHeight: 1.4,
                letterSpacing: i === 0 ? 8 : 3,
                fontWeight: i === 0 ? 700 : 500,
                color: tone === "red" ? P.red : i === 0 ? P.ink : P.inkSoft,
                opacity: a,
                transform: `translateY(${y}px)`,
                textShadow: "0 1px 0 rgba(255,250,240,0.5)",
              }}
            >
              {text}
            </div>
          );
        })}
        <div
          style={{
            marginTop: 42,
            width: ip(f, [26, 52], [0, 560]),
            height: 3,
            background: P.red,
            opacity: 0.55,
          }}
        />
        {scene.note ? (
          <div
            style={{
              marginTop: 26,
              fontFamily: FONT,
              fontSize: 30,
              letterSpacing: 2,
              color: P.inkFaint,
              opacity: ip(f, [34, 52], [0, 1]),
            }}
          >
            {scene.note}
          </div>
        ) : null}
      </div>

      {/* 火漆印 */}
      <div
        style={{
          position: "absolute",
          right: 210,
          bottom: close ? 250 : 208,
          width: 168,
          height: 168,
          opacity: seal,
          transform: `scale(${0.55 + seal * 0.45}) rotate(${-14 + seal * 8}deg)`,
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
            inset: 24,
            borderRadius: "50%",
            border: "2px solid rgba(240,220,200,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT,
            fontSize: 30,
            letterSpacing: 3,
            color: "rgba(245,228,208,0.85)",
          }}
        >
          {scene.seal ?? "追忆"}
        </div>
      </div>

    </AbsoluteFill>
  );
};

/* ============================================================
   2. 钩子：日期碎片 + 三件小事
   ============================================================ */
export const LetterHookScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const n = durationInFrames;
  const kicker = scene.kicker ?? "第 7 个月 · 一个普通的下午";
  const items: string[] = scene.items ?? ["洗衣粉的味道", "一首很多年没听的歌", "通讯录里还留着的号码"];
  const flips = 6;
  const idx = Math.min(flips, Math.floor(f / 5));
  const showDate = ip(f, [0, 5], [0, 1]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Hud left="〔 01 〕" right={scene.tr ?? "THE DELAY"} foot={scene.foot} />
      <div style={{ position: "absolute", left: 232, top: 176 }}>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 5, color: P.blue, opacity: showDate }}>
          {kicker}
        </div>
      </div>

      {/* 日历翻页 */}
      <div
        style={{
          position: "absolute",
          left: 228,
          top: 250,
          width: 470,
          height: 300,
          background: "rgba(24,22,20,0.88)",
          border: `1px solid rgba(215,200,175,0.18)`,
          boxShadow: "0 18px 36px rgba(0,0,0,0.38)",
          borderRadius: 4,
          transform: `rotate(-2.2deg) translateY(${ip(f, [0, 16], [26, 0])}px)`,
          opacity: ip(f, [0, 12], [0, 1]),
        }}
      >
        <div
          style={{
            height: 58,
            background: "#7E3327",
            color: "#F6EAD8",
            fontFamily: MONO,
            fontSize: 22,
            letterSpacing: 4,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: 0.9,
          }}
        >
          {scene.month ?? "DECEMBER · 2026"}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: 242,
            fontFamily: SERIF_EN,
            fontSize: 148,
            color: P.ink,
            opacity: 0.9,
          }}
        >
          {scene.num ?? "17"}
        </div>
        <div
          style={{
            position: "absolute",
            right: 18,
            bottom: 14,
            fontFamily: MONO,
            fontSize: 15,
            letterSpacing: 2,
            color: P.inkFaint,
          }}
        >
          {scene.day ?? "TUESDAY"}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 820,
          top: 246,
          width: 800,
          fontFamily: FONT,
          fontSize: 92,
          lineHeight: 1.34,
          letterSpacing: 2,
          fontWeight: 700,
          color: P.ink,
          opacity: ip(f, [8, 30], [0, 1]),
        }}
      >
        {scene.big ?? "一件很小的事，"}
        <br />
        <span style={{ color: P.red }}>{scene.big2 ?? "突然把你击穿了。"}</span>
      </div>

      <div style={{ position: "absolute", left: 828, top: 586, width: 780 }}>
        {items.map((t, i) => {
          const a = ip(f, [22 + i * 10, 40 + i * 10], [0, 1]);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 18,
                marginBottom: 22,
                opacity: a,
                transform: `translateX(${(1 - a) * -18}px)`,
              }}
            >
              <span style={{ width: 12, height: 12, background: P.red, opacity: 0.7, display: "inline-block" }} />
              <span style={{ fontFamily: FONT, fontSize: 38, letterSpacing: 1.5, color: P.inkSoft }}>{t}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   3. 两套日历：事实 vs 感情
   ============================================================ */
const Calendar: React.FC<{
  x: number;
  label: string;
  en: string;
  color: string;
  speed: number;
  finalDate: string;
  note: string;
  delay: number;
  f: number;
}> = ({ x, label, en, color, speed, finalDate, note, delay, f }) => {
  const appear = ip(f, [delay, delay + 14], [0, 1]);
  const cells = 6 * 7;
  const passed = Math.floor(Math.max(0, f - delay - 8) * speed);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 232,
        width: 486,
        opacity: appear,
        transform: `translateY(${(1 - appear) * 22}px)`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
        <div style={{ fontFamily: FONT, fontSize: 40, letterSpacing: 3, color: P.ink, fontWeight: 600 }}>{label}</div>
        <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: 2, color }}>{en}</div>
      </div>
      <div
        style={{
          background: "rgba(250,244,232,0.55)",
          border: "1px solid rgba(215,200,175,0.16)",
          padding: "18px 20px 16px",
          boxShadow: "0 14px 30px rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
          {Array.from({ length: cells }).map((_, i) => {
            const on = i < passed % (cells + 3);
            return (
              <div
                key={i}
                style={{
                  height: 38,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: MONO,
                  fontSize: 13,
                  color: on ? "#F6EAD8" : "rgba(215,200,175,0.26)",
                  background: on ? color : "transparent",
                  border: on ? "none" : "1px solid rgba(215,200,175,0.08)",
                  opacity: on ? 0.42 + ((i * 37) % 10) / 22 : 1,
                }}
              >
                {i + 1 <= 31 ? i + 1 : ""}
              </div>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: SERIF_EN,
            fontStyle: "italic",
            fontSize: 26,
            letterSpacing: 1,
            color,
            textAlign: "right",
          }}
        >
          {finalDate}
        </div>
      </div>
      <div style={{ marginTop: 12, fontFamily: FONT, fontSize: 25, letterSpacing: 1, color: P.inkFaint }}>{note}</div>
    </div>
  );
};

export const LetterDualScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const drift = ip(f, [20, 80], [0, 46]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Hud left={scene.tl ?? "〔 02 〕"} right={scene.tr ?? "TWO CALENDARS"} foot={scene.foot ?? "《追忆似水年华》· 第五卷"} />
      <div
        style={{
          position: "absolute",
          left: 232,
          top: 106,
          fontFamily: FONT,
          fontSize: 64,
          letterSpacing: 3,
          fontWeight: 700,
          color: P.ink,
          opacity: ip(f, [0, 18], [0, 1]),
        }}
      >
        {scene.title ?? "事实的日历，和感情的日历"}
      </div>
      <Calendar
        f={f}
        delay={10}
        x={232}
        label={scene.labelA ?? "事实日历"}
        en="CALENDRIER DES FAITS"
        color={P.red}
        speed={0.55}
        finalDate={scene.dateA ?? "2025. 04. 17"}
        note={scene.noteA ?? "那一天，他确实离开了。"}
      />
      <Calendar
        f={f}
        delay={22}
        x={1196}
        label={scene.labelB ?? "感情日历"}
        en="CALENDRIER DES SENTIMENTS"
        color={P.blue}
        speed={0.11}
        finalDate={scene.dateB ?? "2026. 07"}
        note={scene.noteB ?? "身体，还在等他回来。"}
      />
      {/* 中间错位线 */}
      <div
        style={{
          position: "absolute",
          left: 754,
          top: 330 + drift * 0.4,
          width: 400,
          height: 200,
          opacity: ip(f, [40, 60], [0, 1]),
        }}
      >
        <svg width="400" height="200">
          <path
            d="M10 150 C 110 150, 160 40, 250 40"
            fill="none"
            stroke={P.inkFaint}
            strokeWidth="1.6"
            strokeDasharray="7 7"
          />
          <path d="M244 32 L 258 40 L 244 48" fill="none" stroke={P.inkFaint} strokeWidth="1.6" />
        </svg>
        <div
          style={{
            position: "absolute",
            left: 96,
            top: 0,
            fontFamily: FONT,
            fontSize: 44,
            letterSpacing: 2,
            color: P.red,
            whiteSpace: "nowrap",
          }}
        >
          {scene.offset ?? "错开 14 个月"}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 232,
          bottom: 300,
          width: 1400,
          fontFamily: FONT,
          fontSize: 28,
          lineHeight: 1.7,
          letterSpacing: 1.5,
          color: P.inkSoft,
          opacity: ip(f, [64, 82], [0, 1]),
        }}
      >
        {scene.quote ?? "“事实的日历，和感情的日历，往往对不上。” — 普鲁斯特"}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   4. 靴扣：线描触发
   ============================================================ */
export const LetterBootScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const draw = ip(f, [4, 44], [1, 0], EASE.easyEase);
  const touch = ip(f, [46, 58], [0, 1]);
  const hitF = Math.round(durationInFrames * 0.58);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper dark />
      <Hud left={scene.tl ?? "〔 03 〕"} right={scene.tr ?? "BALBEC · 1913"} foot={scene.foot ?? "《追忆似水年华》· 巴尔贝克大旅馆"} tone="paper" />
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 190,
          width: 780,
          opacity: ip(f, [6, 26], [0, 1]),
        }}
      >
        <div style={{ fontFamily: FONT, fontSize: 34, letterSpacing: 6, color: "rgba(200,176,140,0.6)", marginBottom: 18 }}>
          {scene.kicker ?? "外祖母去世后，一年零三个月"}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 78, lineHeight: 1.4, fontWeight: 700, color: "#EADDC6", letterSpacing: 3 }}>
          {scene.big ?? "他弯腰去解靴扣。"}
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: FONT,
            fontSize: 34,
            lineHeight: 1.8,
            color: "rgba(214,196,166,0.72)",
            opacity: ip(f, [40, 60], [0, 1]),
          }}
        >
          {scene.note ?? "这个动作，外祖母替他做过无数次。"}
          <br />
          {scene.note2 ?? "那一刻，他第一次真正哭了出来。"}
        </div>
      </div>

      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g
          fill="none"
          stroke="#E9D9BC"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.92"
          transform="translate(60 26) scale(0.94)"
          style={{ filter: "drop-shadow(0 0 10px rgba(240,214,170,0.28))" }}
        >
          {/* 靴子轮廓 */}
          <path
            d="M1330 300 L1490 300 L1498 560 C1498 600 1520 640 1566 664 L1640 700 C1680 718 1686 760 1660 792 L1620 826 L1330 826 Z"
            strokeDasharray="1600"
            strokeDashoffset={1600 * draw}
          />
          <path
            d="M1330 300 C1300 300 1292 326 1292 356 L1294 470 C1296 510 1310 528 1336 534"
            strokeDasharray="500"
            strokeDashoffset={500 * draw}
          />
          {/* 鞋带交叉 */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <path
                d={`M1352 ${340 + i * 46} L1466 ${386 + i * 46}`}
                strokeDasharray="160"
                strokeDashoffset={160 * ip(f, [10 + i * 4, 22 + i * 4], [1, 0])}
              />
              <path
                d={`M1466 ${340 + i * 46} L1352 ${386 + i * 46}`}
                strokeDasharray="160"
                strokeDashoffset={160 * ip(f, [12 + i * 4, 24 + i * 4], [1, 0])}
              />
            </g>
          ))}
          {/* 手 */}
          <path
            d="M980 540 C1080 500 1160 520 1210 570 C1240 600 1270 606 1300 596"
            strokeDasharray="600"
            strokeDashoffset={600 * draw}
            opacity="0.7"
          />
          <circle cx="1310" cy="596" r="7" fill="#E9D9BC" stroke="none" opacity={touch} />
          <path d="M1296 604 L1332 620 M1300 592 L1336 606 M1306 580 L1340 592" strokeWidth="2" opacity={touch * 0.8} />
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          right: 170,
          bottom: 150,
          textAlign: "right",
          opacity: ip(f, [hitF, hitF + 12], [0, 1]),
        }}
      >
        <div style={{ fontFamily: FONT, fontSize: 40, color: "#D8B27A", letterSpacing: 3 }}>心之断续</div>
        <div style={{ fontFamily: SERIF_EN, fontStyle: "italic", fontSize: 22, color: "rgba(216,178,122,0.6)", marginTop: 8 }}>
          les intermittences du cœur
        </div>
      </div>

      <BurstFX origin={[1400, 600]} start={hitF - 6} variant="ring" color="#E8D3AE" speed={200} rings={1} life={0.9} />
      <BurstFX origin={[1400, 600]} start={hitF - 4} variant="dust" color="#C9A87A" count={16} speed={110} life={1.4} gravity={26} size={0.6} />
    </AbsoluteFill>
  );
};

/* ============================================================
   5. 引文页
   ============================================================ */
export const LetterQuoteScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const lines: string[] = scene.lines ?? ["习惯，是生命", "用来防身的麻药。"];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper />
      <Hud left={scene.tl ?? "〔 04 〕"} right={scene.tr ?? "À LA RECHERCHE"} foot={scene.source ?? "普鲁斯特《追忆似水年华》· 意译"} />
      <MarginNote text={scene.margin ?? "习惯 · habitude"} side="right" top={250} />
      <div style={{ position: "absolute", left: 250, top: 250, width: 1180 }}>
        {lines.map((t, i) => {
          const a = ip(f, [10 + i * 12, 34 + i * 12], [0, 1]);
          return (
            <div
              key={i}
              style={{
                fontFamily: FONT,
                fontSize: 104,
                lineHeight: 1.42,
                letterSpacing: 4,
                fontWeight: 600,
                color: i % 2 ? P.red : P.ink,
                opacity: a,
                transform: `translateY(${(1 - a) * 18}px)`,
              }}
            >
              {t}
            </div>
          );
        })}
        <div
          style={{
            marginTop: 40,
            height: 2,
            width: ip(f, [40, 70], [0, 640]),
            background: P.ink,
            opacity: 0.4,
          }}
        />
        <div
          style={{
            marginTop: 24,
            fontFamily: FONT,
            fontSize: 32,
            letterSpacing: 2,
            color: P.inkFaint,
            opacity: ip(f, [54, 74], [0, 1]),
          }}
        >
          {scene.note ?? "它不是遗忘，是一层薄薄的、让你还能活下去的东西。"}
        </div>
      </div>
    </AbsoluteFill>
  );
};