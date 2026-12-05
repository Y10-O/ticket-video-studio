import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE, FONT, MONO } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";
import { FinishFX, Solid3D } from "../lib/Spatial";
import {
  ip,
  NFigure,
  NightBg,
  NightRain,
  NT,
  StreetLamp,
  Tick,
  TONES,
  WindowGrid,
  type NightTone,
} from "../lib/NightIllustrations";

/* ============================================================
   nocturne：夜行城市 / 喜欢不是没道理的
   每镜独立色彩基调，从深夜走到黎明。
   ============================================================ */

const col = (name: string, t: NightTone) =>
  name === "gold" ? t.accent : name === "cyan" ? t.accent2 : name === "dim" ? t.dim : t.ink;

/** 左上标题：逐行遮罩上升 */
const Head: React.FC<{
  lines: [string, string][];
  t: NightTone;
  f: number;
  top?: number;
  size?: number;
  left?: number;
  start?: number;
}> = ({ lines, t, f, top = 132, size = 84, left = 132, start = 0 }) => (
  <div style={{ position: "absolute", left, top, fontFamily: FONT, lineHeight: 1.18, letterSpacing: 3 }}>
    {lines.map(([text, name], i) => {
      const p = ip(f, [start + i * 5, start + i * 5 + 22]);
      return (
        <div key={i} style={{ overflow: "hidden", paddingBottom: 6 }}>
          <div
            style={{
              transform: `translateY(${(1 - p) * 100}%)`,
              fontSize: size,
              fontWeight: 700,
              color: col(name, t),
              textShadow: t.light ? "0 2px 18px rgba(255,255,255,0.35)" : "0 4px 30px rgba(0,0,0,0.55)",
            }}
          >
            {text}
          </div>
        </div>
      );
    })}
  </div>
);

const Kicker: React.FC<{ text: string; t: NightTone; f: number; top?: number; left?: number; start?: number }> = ({
  text,
  t,
  f,
  top = 86,
  left = 134,
  start = 4,
}) => {
  const p = ip(f, [start, start + 18]);
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        fontFamily: MONO,
        fontSize: 19,
        letterSpacing: 5,
        color: t.accent,
        opacity: p,
        transform: `translateX(${(1 - p) * -14}px)`,
      }}
    >
      {text}
    </div>
  );
};

const Note: React.FC<{ text: string; t: NightTone; f: number; left?: number; top?: number; width?: number; start?: number }> = ({
  text,
  t,
  f,
  left = 134,
  top = 872,
  width = 980,
  start = 20,
}) => {
  const p = ip(f, [start, start + 18]);
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        fontFamily: MONO,
        fontSize: 17,
        lineHeight: 1.55,
        letterSpacing: 1.1,
        color: t.dim,
        opacity: p,
      }}
    >
      {text}
    </div>
  );
};

/** 数字计数器 */
const Count: React.FC<{ to: number; f: number; start: number; dur?: number; decimals?: number }> = ({
  to,
  f,
  start,
  dur = 40,
  decimals = 0,
}) => {
  const p = ip(f, [start, start + dur], [0, 1], EASE.heavyOut);
  return <>{ (to * p).toFixed(decimals) }</>;
};

const BigNum: React.FC<{
  value: React.ReactNode;
  label?: string;
  t: NightTone;
  x: number;
  y: number;
  size?: number;
  align?: "left" | "center";
  color?: string;
}> = ({ value, label, t, x, y, size = 150, align = "left", color }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      textAlign: align,
      transform: align === "center" ? "translateX(-50%)" : undefined,
      fontFamily: MONO,
    }}
  >
    <div style={{ fontSize: size, lineHeight: 0.95, fontWeight: 700, color: color ?? t.accent, letterSpacing: -2 }}>{value}</div>
    {label ? (
      <div style={{ marginTop: 10, fontSize: 22, letterSpacing: 2, color: t.dim, fontFamily: FONT }}>{label}</div>
    ) : null}
  </div>
);

/* ---------------- 1. 题卡 ---------------- */
export const NtTitleScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.title;
  const lines = (scene.heading ?? [["喜欢，", "white"], ["不是没有道理的", "gold"]]) as [string, string][];
  const sweep = ip(f, [64, 104], [-60, 160], EASE.easyEase);
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid horizon={0.72} ambient={1.05} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <StreetLamp x={1700} y={860} h={330} color="rgba(160,190,205,0.55)" glow="rgba(240,190,120,0.55)" />
        <StreetLamp x={1840} y={860} h={220} color="rgba(160,190,205,0.35)" glow="rgba(240,190,120,0.35)" />
        {/* 远处街区 */}
        <g opacity={0.5}>
          <WindowGrid x={1010} y={590} cols={6} rows={4} w={30} h={40} gap={14} lit={0.42} seed={7} />
          <WindowGrid x={200} y={650} cols={7} rows={3} w={26} h={34} gap={10} lit={0.28} seed={3} />
        </g>
        {/* 地面线 */}
        <path d="M 0 862 L 1920 862" stroke="rgba(140,175,190,0.22)" strokeWidth={1.5} />
        <path d="M 0 886 L 1920 886" stroke="rgba(140,175,190,0.10)" strokeWidth={1} />
        {/* 公交站牌 */}
        <g transform="translate(1372 520)">
          <path d="M 64 0 L 64 380" stroke="rgba(170,200,212,0.7)" strokeWidth={3} />
          <rect x={4} y={-96} width={230} height={150} rx={6} fill="rgba(8,12,18,0.82)" stroke="rgba(190,215,225,0.55)" strokeWidth={2} />
          <text x={24} y={-52} fill={NT.amber} fontFamily="'JetBrains Mono', Consolas, monospace" fontSize={24} letterSpacing={3}>NIGHT LINE</text>
          <text x={24} y={-12} fill="rgba(230,240,244,0.85)" fontFamily={FONT} fontSize={24} letterSpacing={1.5}>末班车 · 23:40</text>
          <text x={24} y={30} fill="rgba(230,240,244,0.55)" fontFamily="'JetBrains Mono', Consolas, monospace" fontSize={16} letterSpacing={2}>ROUTE 07 / 12 STOPS</text>
        </g>
      </svg>

      <Kicker text={scene.kicker ?? "WHY WE LIKE SOMEONE"} t={t} f={f} top={150} start={-12} />
      <Head lines={lines} t={t} f={f} top={224} size={104} start={-30} />

      <div
        style={{
          position: "absolute",
          left: 136,
          top: 540,
          fontFamily: FONT,
          letterSpacing: 4,
          color: t.dim,
          opacity: ip(f, [24, 46]),
        }}
      >
        <div style={{ fontSize: 32, color: t.ink }}>{scene.note ?? "心理学说：喜欢，有迹可循。"}</div>
        <div style={{ marginTop: 14, fontSize: 24, color: t.dim, letterSpacing: 3 }}>
          {scene.note2 ?? "从同一班车、同一间教室开始。"}
        </div>
      </div>

      {/* 光扫 */}
      <div
        style={{
          position: "absolute",
          left: `${sweep}%`,
          top: 0,
          width: 240,
          height: 1080,
          background: "linear-gradient(100deg, transparent, rgba(255,225,180,0.12), transparent)",
          transform: "skewX(-12deg)",
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
      <BurstFX origin={[960, 430]} start={30} variant="ring" count={1} rings={3} color="rgba(232,178,108,0.75)" speed={260} life={1.3} />
      <BurstFX origin={[960, 430]} start={34} variant="spark" count={34} color="#F0C98E" speed={560} life={1.3} size={1.05} />
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 2. 钩子：深夜手机 ---------------- */
export const NtHookScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.hook;
  const bubbles = [
    { who: "他", text: "还没睡？", at: 8, me: false },
    { who: "你", text: "刚下班。", at: 20, me: true },
    { who: "他", text: "今天路过那家店。", at: 32, me: false },
    { who: "你", text: "哪家？", at: 42, me: true },
    { who: "他", text: "你说过想去的那个。", at: 52, me: false },
  ];
  const typing = f > 66;
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid={false} ambient={0.9} />
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 250,
          fontFamily: MONO,
          fontSize: 220,
          color: "rgba(180,210,225,0.10)",
          letterSpacing: -6,
        }}
      >
        01:47
      </div>
      <div style={{ position: "absolute", left: 132, top: 520, width: 420, fontFamily: FONT, fontSize: 34, lineHeight: 1.7, color: t.dim, opacity: ip(f, [10, 30]) }}>
        你点开那个头像，
        <br />
        把一句「在吗」打了又删。
      </div>

      {/* 手机 */}
      <div
        style={{
          position: "absolute",
          left: 760,
          top: 104,
          width: 560,
          height: 800,
          borderRadius: 52,
          background: "linear-gradient(160deg, rgba(18,24,32,0.96), rgba(8,11,16,0.98))",
          border: "2px solid rgba(150,190,205,0.28)",
          boxShadow: "0 30px 90px rgba(0,0,0,0.65), inset 0 0 60px rgba(70,120,150,0.10)",
          transform: `translateY(${ip(f, [0, 24], [26, 0])}px)`,
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 104, borderBottom: "1px solid rgba(150,190,205,0.16)", background: "rgba(10,14,20,0.9)" }}>
          <div style={{ position: "absolute", left: 28, top: 34, width: 44, height: 44, borderRadius: "50%", border: "1.5px solid rgba(190,215,225,0.5)", background: "radial-gradient(circle at 36% 32%, rgba(214,170,110,0.55), rgba(20,26,34,1) 70%)" }} />
          <div style={{ position: "absolute", left: 88, top: 40, fontFamily: FONT, fontSize: 28, color: t.ink }}>他</div>
          <div style={{ position: "absolute", left: 88, top: 76, fontFamily: MONO, fontSize: 15, letterSpacing: 2, color: t.accent2 }}>在线 · 01:47</div>
        </div>
        <div style={{ position: "absolute", left: 26, right: 26, top: 130, bottom: 40 }}>
          {bubbles.map((b, i) => {
            const p = ip(f, [b.at, b.at + 12]);
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: b.me ? "flex-end" : "flex-start",
                  marginBottom: 20,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 14}px)`,
                }}
              >
                <div
                  style={{
                    maxWidth: 360,
                    padding: "16px 22px",
                    borderRadius: b.me ? "22px 22px 6px 22px" : "22px 22px 22px 6px",
                    background: b.me ? "rgba(200,150,90,0.24)" : "rgba(120,165,190,0.16)",
                    border: b.me ? "1px solid rgba(226,170,100,0.36)" : "1px solid rgba(140,185,205,0.22)",
                    fontFamily: FONT,
                    fontSize: 28,
                    lineHeight: 1.45,
                    color: t.ink,
                  }}
                >
                  {b.text}
                </div>
              </div>
            );
          })}
          {typing ? (
            <div style={{ display: "flex", marginTop: 4 }}>
              <div style={{ padding: "18px 24px", borderRadius: "22px 22px 22px 6px", background: "rgba(120,165,190,0.13)", border: "1px solid rgba(140,185,205,0.2)" }}>
                {[0, 1, 2].map((k) => (
                  <span key={k} style={{ display: "inline-block", width: 9, height: 9, borderRadius: "50%", background: t.accent2, marginRight: 7, opacity: 0.35 + 0.55 * Math.abs(Math.sin((f + k * 5) / 7)) }} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div style={{ position: "absolute", right: 150, top: 330, width: 300, fontFamily: MONO, fontSize: 17, lineHeight: 1.9, letterSpacing: 2, color: t.dim, opacity: ip(f, [26, 46]) }}>
        LAST MESSAGE
        <br />
        03 MONTHS AGO
      </div>
      <FinishFX bloom={0.26} grade={[255, 196, 130, 0.05]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 3. 三个来源 ---------------- */
export const NtTriadScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.triad;
  const items = (scene.items ?? [
    { label: "出现", sub: "他总在你眼前" },
    { label: "身体", sub: "心跳被误读" },
    { label: "投射", sub: "你看见了自己" },
  ]) as { label: string; sub: string }[];
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid horizon={0.7} ambient={1} />
      <Kicker text={scene.kicker ?? "THREE SOURCES"} t={t} f={f} />
      <Head lines={[[scene.heading ?? "喜欢，通常从三个地方来", "white"]]} t={t} f={f} size={72} start={2} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {items.map((it, i) => {
          const x = 320 + i * 560;
          const on = ip(f, [18 + i * 12, 40 + i * 12]);
          return (
            <g key={i} opacity={0.45 + 0.55 * on}>
              <ellipse cx={x} cy={524} rx={168} ry={30} fill={i === 1 ? t.accent : t.accent2} opacity={0.08} />
              <path d={`M ${x - 156} 524 L ${x + 156} 524`} stroke="rgba(190,210,205,0.28)" strokeWidth={1.4} strokeDasharray="2 9" />
              {/* 出现：街灯 */}
              {i === 0 && (
                <g>
                  <StreetLamp x={x - 34} y={510} h={180} color="rgba(190,200,200,0.7)" glow="rgba(240,190,120,0.45)" />
                  <path d={`M ${x - 120} 512 L ${x + 116} 512`} stroke="rgba(200,210,205,0.3)" strokeWidth={2} />
                  <circle cx={x - 40} cy={506} r={9} fill={t.accent} opacity={0.8} />
                  <circle cx={x + 40} cy={506} r={9} fill={t.accent} opacity={0.8} />
                </g>
              )}
              {/* 身体：心电波 */}
              {i === 1 && (
                <g>
                  <path d={`M ${x - 100} 440 L ${x - 46} 440 L ${x - 30} 396 L ${x - 12} 486 L ${x + 8} 420 L ${x + 24} 440 L ${x + 100} 440`} fill="none" stroke={t.accent} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx={x - 24} cy={410} r={5} fill={t.accent} />
                  <circle cx={x + 14} cy={452} r={5} fill={t.accent} opacity={0.6} />
                </g>
              )}
              {/* 投射：双影 */}
              {i === 2 && (
                <g>
                  <ellipse cx={x - 46} cy={400} rx={22} ry={27} fill="none" stroke={t.accent2} strokeWidth={2.2} />
                  <path d={`M ${x - 82} 512 C ${x - 82} 462 ${x - 62} 440 ${x - 46} 440 C ${x - 30} 440 ${x - 10} 462 ${x - 10} 512`} fill="none" stroke={t.accent2} strokeWidth={2.2} />
                  <ellipse cx={x + 46} cy={400} rx={22} ry={27} fill="none" stroke={t.accent} strokeWidth={2.2} opacity={0.55} />
                  <path d={`M ${x + 10} 512 C ${x + 10} 462 ${x + 30} 440 ${x + 46} 440 C ${x + 62} 440 ${x + 82} 462 ${x + 82} 512`} fill="none" stroke={t.accent} strokeWidth={2.2} opacity={0.55} strokeDasharray="5 8" />
                </g>
              )}
              <text x={x} y={610} textAnchor="middle" fill={t.ink} fontFamily={FONT} fontSize={54} fontWeight={700} letterSpacing={6}>{it.label}</text>
              <text x={x} y={660} textAnchor="middle" fill={t.dim} fontFamily={FONT} fontSize={26} letterSpacing={2}>{it.sub}</text>
            </g>
          );
        })}
        {/* 汇合线 */}
        {items.map((_, i) => {
          const x = 320 + i * 560;
          const p = ip(f, [52 + i * 6, 84 + i * 6]);
          return (
            <path
              key={i}
              d={`M ${x} 620 L ${x} 700`}
              fill="none"
              stroke={t.accent2}
              strokeWidth={1.6}
              opacity={0.45}
              strokeDasharray="90"
              strokeDashoffset={90 * (1 - p)}
            />
          );
        })}
        {/* 后段扫描线：第二次视觉事件 */}
        {(() => {
          const sy = ip(f, [86, 140], [300, 720], EASE.easyEase);
          return (
            <g opacity={ip(f, [84, 100]) * 0.8}>
              <path d={`M 120 ${sy} L 1800 ${sy}`} stroke={t.accent} strokeWidth={1.4} opacity={0.55} />
              <circle cx={1800} cy={sy} r={4} fill={t.accent} />
              {items.map((_, i) => {
                const x = 320 + i * 560;
                const glow = Math.max(0, 1 - Math.abs(sy - 430) / 160);
                return <circle key={i} cx={x} cy={430} r={90} fill={t.accent} opacity={0.10 * glow} />;
              })}
            </g>
          );
        })()}
      </svg>
      <Note text={scene.note ?? "三个来源可叠加，也可单独成立 · 不是玄学，是三组可测量的偏差"} t={t} f={f} left={134} top={790} width={760} />
      <FinishFX bloom={0.28} grade={[255, 196, 130, 0.05]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 4. 曝光：教室座位 ---------------- */
export const NtExposureScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.exposure;
  const count = Math.min(15, Math.floor(ip(f, [18, 96], [0, 15], EASE.easyEase) + 0.0001));
  const pulse = 0.5 + 0.5 * Math.sin(f / 4);
  const rows = 4;
  const cols = 9;
  const seatW = 64;
  const seatH = 44;
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid={false} ambient={1} />
      {/* 黑板 */}
      <div style={{ position: "absolute", left: 180, top: 176, width: 900, height: 190, borderRadius: 8, background: "linear-gradient(180deg, rgba(46,58,48,0.92), rgba(30,38,32,0.95))", border: "6px solid rgba(120,92,60,0.65)", boxShadow: "inset 0 0 60px rgba(0,0,0,0.4)" }}>
        <div style={{ position: "absolute", left: 54, top: 52, fontFamily: FONT, fontSize: 46, letterSpacing: 6, color: "rgba(238,240,225,0.86)" }}>社会心理学 · 第 7 讲</div>
        <div style={{ position: "absolute", left: 56, top: 124, fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: "rgba(220,230,210,0.45)" }}>MERE EXPOSURE / 曝光效应</div>
      </div>
      {/* 阶梯座位 */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((__, c) => {
            const x = 214 + c * (seatW + 16) + r * 30;
            const y = 446 + r * 82;
            const focus = r === 1 && c === 5;
            return (
              <g key={`${r}-${c}`} opacity={0.9}>
                <rect x={x} y={y} width={seatW} height={seatH} rx={5} fill={focus ? "rgba(201,106,46,0.34)" : "rgba(60,44,32,0.42)"} stroke={focus ? t.accent : "rgba(120,95,70,0.5)"} strokeWidth={focus ? 2.4 : 1.2} />
                <rect x={x + 8} y={y - 22} width={seatW - 16} height={18} rx={4} fill="rgba(80,58,40,0.5)" stroke="rgba(130,100,72,0.4)" strokeWidth={1} />
                {focus ? (
                  <circle cx={x + seatW / 2} cy={y + seatH / 2} r={16} fill={t.accent} opacity={0.35 + 0.3 * pulse} />
                ) : (
                  <circle cx={x + seatW / 2} cy={y + seatH / 2} r={7} fill="rgba(210,180,140,0.22)" />
                )}
              </g>
            );
          }),
        )}
      </svg>
      {/* 右侧计数 */}
      <div style={{ position: "absolute", right: 124, top: 286, textAlign: "right" }}>
        <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: t.dim }}>SAME FACE / 同一张脸</div>
        <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 190, lineHeight: 1, fontWeight: 700, color: t.accent, textShadow: "0 0 60px rgba(201,106,46,0.35)" }}>
          {String(count).padStart(2, "0")}
        </div>
        <div style={{ marginTop: 4, fontFamily: FONT, fontSize: 30, letterSpacing: 3, color: t.ink }}>次出现</div>
      </div>
      {/* 底部刻度 */}
      <div style={{ position: "absolute", left: 214, bottom: 250, width: 1010, display: "flex", justifyContent: "space-between" }}>
        {[["0", "无印象"], ["5", "有点眼熟"], ["10", "愿意靠近"], ["15", "评分最高"]].map(([n, s], i) => {
          const p = ip(f, [24 + i * 12, 40 + i * 12]);
          return (
            <div key={n} style={{ opacity: 0.4 + 0.6 * p, textAlign: i === 3 ? "right" : "left" }}>
              <div style={{ fontFamily: MONO, fontSize: 34, color: i === 3 ? t.accent : t.ink }}>{n} 次</div>
              <div style={{ marginTop: 4, fontFamily: FONT, fontSize: 20, color: "rgba(42,30,20,0.62)" }}>{s}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 214, top: 846, width: 1080, fontFamily: MONO, fontSize: 17, lineHeight: 1.55, letterSpacing: 1.1, color: "rgba(42,30,20,0.66)", opacity: ip(f, [30, 48]) }}>
        {scene.note ?? "MORELAND & BEACH 1992 · 近 200 人课堂 · 4 位女性分别出现 0/5/10/15 次"}
      </div>
      <FinishFX bloom={0.22} grade={[255, 210, 150, 0.07]} vignette={0.5} />
    </AbsoluteFill>
  );
};

/* ---------------- 5. 距离：公寓走廊 ---------------- */
export const NtDistanceScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.distance;
  const doors = [
    { x: 330, label: "101", rate: "41%", note: "隔壁", d: 10 },
    { x: 700, label: "102", rate: "22%", note: "隔一户", d: 26 },
    { x: 1070, label: "103", rate: "10%", note: "走廊尽头", d: 42 },
  ];
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid horizon={0.18} ambient={0.9} />
      {/* 走廊顶灯 */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <path d="M 0 470 L 1920 470" stroke="rgba(160,190,205,0.22)" strokeWidth={1.4} />
        <path d="M 0 830 L 1920 830" stroke="rgba(160,190,205,0.18)" strokeWidth={1.4} />
        {[240, 760, 1280, 1800].map((x, i) => (
          <g key={i}>
            <rect x={x - 52} y={96} width={104} height={16} rx={4} fill="rgba(235,200,150,0.55)" />
            <path d={`M ${x - 70} 112 L ${x + 70} 112 L ${x + 190} 470 L ${x - 190} 470 Z`} fill="rgba(240,200,150,0.055)" />
          </g>
        ))}
      </svg>
      {doors.map((d, i) => {
        const p = ip(f, [12 + i * 10, 38 + i * 10]);
        const line = ip(f, [34 + i * 8, 78 + i * 8]);
        return (
          <React.Fragment key={d.label}>
            <div
              style={{
                position: "absolute",
                left: d.x,
                top: 388,
                width: 220,
                height: 250,
                border: "2px solid rgba(180,200,210,0.45)",
                background: "linear-gradient(180deg, rgba(28,38,46,0.9), rgba(16,24,30,0.95))",
                opacity: 0.4 + 0.6 * p,
                transform: `translateY(${(1 - p) * 18}px)`,
              }}
            >
              <div style={{ position: "absolute", left: 18, top: 16, fontFamily: MONO, fontSize: 26, letterSpacing: 2, color: t.ink }}>{d.label}</div>
              <div style={{ position: "absolute", right: 18, top: 128, width: 10, height: 10, borderRadius: "50%", background: t.accent }} />
              <div style={{ position: "absolute", left: 18, right: 18, bottom: 22, height: 1, background: "rgba(180,200,210,0.18)" }} />
            </div>
            <div style={{ position: "absolute", left: d.x + 30, top: 668, width: 200, opacity: line }}>
              <div style={{ fontFamily: MONO, fontSize: 52, fontWeight: 700, color: t.accent }}>
                <Count to={parseInt(d.rate, 10)} f={f} start={28 + i * 8} dur={46} />%
              </div>
              <div style={{ fontFamily: FONT, fontSize: 21, color: t.dim, letterSpacing: 2 }}>{d.note}</div>
            </div>
          </React.Fragment>
        );
      })}
      {/* 你的房间 */}
      <div style={{ position: "absolute", left: 700, top: 792, width: 300, height: 76, border: "2px solid rgba(200,220,230,0.5)", background: "rgba(20,30,38,0.92)" }}>
        <div style={{ position: "absolute", left: 18, top: 12, fontFamily: FONT, fontSize: 22, color: t.ink, letterSpacing: 2 }}>你的房间</div>
        <div style={{ position: "absolute", left: 18, top: 44, fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: t.dim }}>WESTGATE · 1950</div>
        <div style={{ position: "absolute", right: 16, bottom: 14, width: 30, height: 30, borderRadius: "50%", background: "radial-gradient(circle, rgba(240,200,140,0.9), rgba(200,150,90,0.2) 70%)" }} />
      </div>
      {/* 连线 */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {doors.map((d, i) => {
          const p = ip(f, [40 + i * 8, 90 + i * 8], [0, 1], EASE.easyEase);
          return (
            <path
              key={d.label}
              d={`M ${d.x + 110} 638 L ${d.x + 110} 758 L 820 790`}
              fill="none"
              stroke={t.accent2}
              strokeWidth={2}
              strokeDasharray="600"
              strokeDashoffset={600 * (1 - p)}
              opacity={0.75}
            />
          );
        })}
      </svg>
      <Kicker text={scene.kicker ?? "PROPINQUITY · WESTGATE"} t={t} f={f} />
      <Head lines={[[scene.heading ?? "住得越近，越容易成为朋友", "white"]]} t={t} f={f} size={60} start={2} top={118} />
      <Note text={scene.note ?? "FESTINGER, SCHACHTER & BACK 1950 · 麻省理工已婚学生公寓 17 栋 · 隔壁 41% / 隔一户 22% / 更远 10%"} t={t} f={f} left={134} top={214} width={1080} start={20} />
      <FinishFX bloom={0.25} grade={[255, 196, 130, 0.05]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 6. 吊桥 ---------------- */
export const NtBridgeScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.bridge;
  const sway = Math.sin(f / 9) * 3;
  const beat = 0.5 + 0.5 * Math.sin(f / 3.2);
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid={false} ambient={1.05} />
      {/* 峡谷天空 */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 620, background: "linear-gradient(180deg, rgba(90,52,44,0.55), rgba(42,23,16,0))" }} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {/* 岩壁 */}
        <path d="M 0 0 L 360 0 C 320 180 380 300 340 460 C 320 560 390 640 360 760 L 0 760 Z" fill="rgba(52,32,24,0.96)" stroke="rgba(255,170,100,0.28)" strokeWidth={2.5} />
        <path d="M 1920 0 L 1560 0 C 1600 190 1540 310 1580 470 C 1600 580 1530 650 1560 760 L 1920 760 Z" fill="rgba(52,32,24,0.96)" stroke="rgba(255,170,100,0.28)" strokeWidth={2.5} />
        <path d="M 0 760 L 400 760 L 380 640 L 0 620 Z" fill="rgba(26,16,12,0.9)" />
        <path d="M 1920 760 L 1520 760 L 1540 640 L 1920 620 Z" fill="rgba(26,16,12,0.9)" />
        {/* 桥面 */}
        <g transform={`translate(0 ${sway})`}>
          <path d="M 340 520 C 700 640 1220 640 1580 520" fill="none" stroke="rgba(255,190,140,0.8)" strokeWidth={5} strokeLinecap="round" />
          <path d="M 340 560 C 700 680 1220 680 1580 560" fill="none" stroke="rgba(255,190,140,0.45)" strokeWidth={3} />
          {Array.from({ length: 18 }).map((_, i) => {
            const u = i / 17;
            const x = 340 + u * 1240;
            const y = 520 + Math.sin(u * Math.PI) * 110;
            const y2 = 560 + Math.sin(u * Math.PI) * 110;
            return <path key={i} d={`M ${x} ${y} L ${x} ${y2}`} stroke="rgba(255,190,140,0.45)" strokeWidth={2} />;
          })}
          <path d="M 340 520 C 700 640 1220 640 1580 520" fill="none" stroke="rgba(255,220,180,0.2)" strokeWidth={12} />
        </g>
        {/* 人影 */}
        <g opacity={0.9}>
          <ellipse cx={960} cy={604} rx={15} ry={19} fill="rgba(20,12,10,0.9)" stroke="rgba(255,200,150,0.6)" strokeWidth={1.5} />
          <path d="M 944 660 C 944 630 952 622 960 622 C 968 622 976 630 976 660 Z" fill="rgba(20,12,10,0.9)" stroke="rgba(255,200,150,0.6)" strokeWidth={1.5} />
        </g>
        {/* 河水 */}
        <path d="M 0 760 L 1920 760 L 1920 1080 L 0 1080 Z" fill="rgba(18,10,12,0.9)" />
        {Array.from({ length: 7 }).map((_, i) => (
          <path key={i} d={`M ${180 + i * 240} ${800 + (i % 3) * 40} q 60 -14 120 0 t 120 0`} fill="none" stroke="rgba(240,150,100,0.14)" strokeWidth={2} />
        ))}
        {/* 心率波形 */}
        <g transform="translate(0 -46)">
          <path d="M 180 910 L 360 910 L 390 910 L 410 850 L 436 970 L 458 890 L 478 910 L 660 910" fill="none" stroke="rgba(255,200,150,0.28)" strokeWidth={2} />
          <path
            d={`M 180 ${910} L 360 910 L 390 910 L 410 ${910 - 60 * (0.7 + 0.3 * beat)} L 436 ${910 + 60 * (0.7 + 0.3 * beat)} L 458 ${910 - 20 * beat} L 478 910 L 660 910`}
            fill="none"
            stroke={t.accent}
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
      <div style={{ position: "absolute", right: 140, top: 236, textAlign: "right" }}>
        <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 4, color: t.dim }}>AFTER THE INTERVIEW</div>
        <div style={{ marginTop: 6, display: "flex", justifyContent: "flex-end" }}>
          <Solid3D text="50%" size={132} depth={13} rotY={-14} rotX={6} color="#F6B36A" style={{ lineHeight: 1 }} />
        </div>
        <div style={{ fontFamily: FONT, fontSize: 24, color: t.ink, letterSpacing: 2 }}>吊桥上 · 事后回电</div>
        <div style={{ marginTop: 40, fontFamily: MONO, fontSize: 96, lineHeight: 1, fontWeight: 700, color: "rgba(196,82,60,0.92)" }}>12.5%</div>
        <div style={{ fontFamily: FONT, fontSize: 24, color: t.dim, letterSpacing: 2 }}>矮桥上 · 事后回电</div>
      </div>
      <Kicker text={scene.kicker ?? "MISATTRIBUTION OF AROUSAL"} t={t} f={f} />
      <Head lines={[[scene.heading ?? "心跳加速时，大脑会认错人", "white"]]} t={t} f={f} size={68} start={2} />
      <Note text={scene.note ?? "DUTTON & ARON 1974 · 卡皮拉诺吊桥 · 二手资料数字有差异，取常见口径"} t={t} f={f} left={134} top={224} width={900} start={24} />
      <FinishFX bloom={0.32} grade={[255, 190, 130, 0.07]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 7. 气味：T 恤 ---------------- */
export const NtScentScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.scent;
  const wind = Math.sin(f / 22) * 10;
  const dots = Array.from({ length: 26 }).map((_, i) => {
    const p = ip(f, [14 + i * 1.4, 80 + i * 1.4]);
    const ang = (i * 47) % 360;
    const r = 60 + (i % 5) * 44;
    return {
      x: 980 + Math.cos((ang * Math.PI) / 180) * r * (0.5 + p),
      y: 560 + Math.sin((ang * Math.PI) / 180) * r * 0.5 - p * 90 - Math.sin((f + i * 11) / 22) * 9,
      o: 0.15 + 0.7 * p,
    };
  });
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid={false} ambient={0.8} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {/* 晾衣绳 */}
        <path d={`M 120 ${300 + wind * 0.4} C 620 ${250 + wind} 1300 ${250 + wind} 1800 ${300 - wind * 0.4}`} fill="none" stroke="rgba(90,74,58,0.55)" strokeWidth={3} />
        {[380, 1560].map((x) => (
          <path key={x} d={`M ${x} ${240 + wind} L ${x} ${330}`} stroke="rgba(90,74,58,0.4)" strokeWidth={2} />
        ))}
        {/* T 恤 */}
        <g transform={`translate(0 ${wind})`}>
          <path d="M 780 300 L 860 286 C 900 360 940 360 980 286 L 1060 300 L 1092 420 L 1030 440 L 1030 690 C 960 706 860 706 790 690 L 790 440 L 728 420 Z" fill="rgba(250,246,238,0.9)" stroke="rgba(120,100,78,0.6)" strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M 860 286 C 900 340 940 340 980 286" fill="none" stroke="rgba(120,100,78,0.5)" strokeWidth={2} />
          <path d="M 800 470 C 880 486 960 486 1020 470 M 800 560 C 880 576 960 576 1020 560" fill="none" stroke="rgba(120,100,78,0.16)" strokeWidth={1.6} />
          <path d="M 812 430 C 826 510 818 600 832 676" fill="none" stroke="rgba(120,100,78,0.14)" strokeWidth={1.4} />
        </g>
        {/* 气味分子 */}
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={2.5 + (i % 3)} fill="rgba(176,122,74,0.9)" opacity={d.o} />
        ))}
        {/* 两条 MHC 条纹 */}
        <g opacity={ip(f, [40, 74])} transform={`translate(0 ${Math.sin(f / 26) * 4})`}>
          {Array.from({ length: 22 }).map((_, i) => (
            <rect key={`a${i}`} x={1200 + i * 16} y={470} width={9} height={i % 4 === 0 ? 96 : 56} fill="rgba(192,138,78,0.55)" />
          ))}
          {Array.from({ length: 22 }).map((_, i) => (
            <rect key={`b${i}`} x={1200 + i * 16} y={600} width={9} height={i % 5 === 0 ? 96 : 50} fill="rgba(140,107,74,0.4)" />
          ))}
          <text x={1200} y={450} fill={t.dim} fontFamily="'JetBrains Mono', Consolas, monospace" fontSize={17} letterSpacing={2}>MHC · SCENT PROFILE</text>
        </g>
      </svg>
      <div style={{ position: "absolute", right: 128, top: 700, textAlign: "right" }}>
        <div style={{ fontFamily: MONO, fontSize: 108, lineHeight: 1, fontWeight: 700, color: t.accent }}>49 / 44</div>
        <div style={{ fontFamily: FONT, fontSize: 26, letterSpacing: 3, color: t.dim }}>女 / 男 · T 恤气味实验</div>
      </div>
      <Kicker text={scene.kicker ?? "THE SWEATY T-SHIRT STUDY"} t={t} f={f} />
      <Head lines={[[scene.heading ?? "鼻子也在替你挑人", "ink"]]} t={t} f={f} size={72} start={2} />
      <Note text={scene.note ?? "WEDEKIND ET AL. 1995 · 49 名女性给 44 名男性的 T 恤气味评分 · 后续复现有争议"} t={t} f={f} left={134} top={872} width={980} start={24} />
      <FinishFX bloom={0.2} grade={[255, 224, 180, 0.05]} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ---------------- 8. 相似 ---------------- */
export const NtSimilarScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.similar;
  const perceived = ip(f, [30, 70], [0.55, 0.86]);
  const actual = 0.38;
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid={false} ambient={0.9} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {/* 桌面 */}
        <path d="M 0 720 L 1920 720 L 1920 1080 L 0 1080 Z" fill="rgba(26,18,14,0.82)" />
        <path d="M 0 720 L 1920 720" stroke="rgba(230,190,150,0.18)" strokeWidth={2} />
        {/* 两杯咖啡 */}
        {[430, 1490].map((x, i) => (
          <g key={i} transform={`translate(${x} 660)`}>
            <ellipse cx={0} cy={64} rx={64} ry={16} fill="rgba(0,0,0,0.3)" />
            <path d="M -54 0 L -44 62 C -20 74 20 74 44 62 L 54 0 Z" fill="rgba(240,230,214,0.9)" stroke="rgba(160,130,100,0.6)" strokeWidth={2} />
            <ellipse cx={0} cy={0} rx={54} ry={14} fill="rgba(92,58,38,0.95)" stroke="rgba(200,160,120,0.5)" strokeWidth={1.5} />
            <path d="M 54 14 C 88 18 88 52 52 54" fill="none" stroke="rgba(160,130,100,0.6)" strokeWidth={2.4} />
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M ${-22 + k * 22} -18 C ${-30 + k * 22} -44 ${-12 + k * 22} -54 ${-20 + k * 22} -74`} fill="none" stroke="rgba(240,220,190,0.22)" strokeWidth={2} />
            ))}
          </g>
        ))}
        {/* 两张唱片，错位重叠 */}
        <g transform={`translate(960 430) rotate(${Math.sin(f / 26) * 3})`}>
          <circle cx={-70} cy={0} r={168} fill="rgba(16,12,10,0.9)" stroke="rgba(230,190,150,0.4)" strokeWidth={2} />
          {[62, 92, 122, 150].map((r) => (
            <circle key={r} cx={-70} cy={0} r={r} fill="none" stroke="rgba(230,190,150,0.12)" strokeWidth={1} />
          ))}
          <circle cx={-70} cy={0} r={22} fill="rgba(230,190,150,0.18)" stroke="rgba(230,190,150,0.5)" strokeWidth={1.5} />
          <circle cx={80} cy={0} r={168} fill="rgba(16,12,10,0.7)" stroke="rgba(240,200,160,0.55)" strokeWidth={2} strokeDasharray="8 8" />
          <circle cx={80} cy={0} r={22} fill="rgba(240,200,160,0.14)" stroke="rgba(240,200,160,0.5)" strokeWidth={1.5} />
          {/* 重叠区 */}
          <ellipse cx={8} cy={0} rx={92 * perceived} ry={150} fill="rgba(240,200,160,0.08)" />
          <path d={`M -70 -168 A 168 168 0 0 1 80 -168`} fill="none" stroke="rgba(240,200,160,0.5)" strokeWidth={1.4} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 690, top: 630, width: 240, textAlign: "center" }}>
        <div style={{ fontFamily: MONO, fontSize: 66, fontWeight: 700, color: t.accent }}>{Math.round(perceived * 100)}%</div>
        <div style={{ fontFamily: FONT, fontSize: 24, letterSpacing: 2, color: t.ink }}>感知相似</div>
      </div>
      <div style={{ position: "absolute", left: 1000, top: 630, width: 240, textAlign: "center" }}>
        <div style={{ fontFamily: MONO, fontSize: 66, fontWeight: 700, color: t.dim }}>{Math.round(actual * 100)}%</div>
        <div style={{ fontFamily: FONT, fontSize: 24, letterSpacing: 2, color: t.dim }}>实际相似</div>
      </div>
      <Kicker text={scene.kicker ?? "PERCEIVED, NOT ACTUAL"} t={t} f={f} />
      <Head lines={[[scene.heading ?? "你以为的相似，多半是感觉", "white"]]} t={t} f={f} size={68} start={2} />
      <Note text={scene.note ?? "TIDWELL, EASTWICK & FINKEL 2013 · 速配实验；2025 综述：实际相似不能稳定预测关系质量"} t={t} f={f} left={134} top={872} width={1080} start={26} />
      <FinishFX bloom={0.26} grade={[255, 196, 130, 0.06]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 9. 36 个问题 ---------------- */
export const NtDiscloseScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.disclose;
  const total = 36;
  const cards = Array.from({ length: total }).map((_, i) => {
    const a = (-46 + (92 * i) / (total - 1)) * (Math.PI / 180);
    const r = 360;
    const appear = ip(f, [6 + i * 1.2, 20 + i * 1.2]);
    return { x: 960 + Math.sin(a) * r, y: 838 - Math.cos(a) * r * 0.62, rot: a * (180 / Math.PI), appear, i };
  });
  const flip = ip(f, [40, 70], [0, 1]);
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid={false} ambient={0.85} />
      {/* 桌面 */}
      <div style={{ position: "absolute", left: 0, top: 700, width: 1920, height: 380, background: "linear-gradient(180deg, rgba(214,190,158,0.35), rgba(180,150,116,0.5))" }} />
      <div style={{ position: "absolute", left: 0, top: 700, width: 1920, height: 2, background: "rgba(120,90,60,0.35)" }} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {cards.map((c) => (
          <g key={c.i} transform={`translate(${c.x} ${c.y}) rotate(${c.rot})`} opacity={0.35 + 0.65 * c.appear}>
            <rect x={-19} y={-27} width={38} height={54} rx={4} fill="rgba(250,245,234,0.94)" stroke="rgba(150,115,80,0.45)" strokeWidth={1.4} />
            <path d="M -10 -14 L 10 -14 M -10 -4 L 10 -4 M -10 6 L 4 6" stroke="rgba(150,115,80,0.35)" strokeWidth={1.6} strokeLinecap="round" />
          </g>
        ))}
        {/* 中间翻起的第一张 */}
        <g transform={`translate(960 ${830 - 40 * flip}) scale(${1 + 0.55 * flip})`} opacity={flip}>
          <rect x={-44} y={-62} width={88} height={124} rx={7} fill="rgba(255,250,240,0.98)" stroke={t.accent} strokeWidth={2.4} />
          <text x={0} y={-14} textAnchor="middle" fill={t.accent} fontFamily={MONO} fontSize={30} fontWeight={700}>Q</text>
          <text x={0} y={20} textAnchor="middle" fill="rgba(70,52,36,0.8)" fontFamily={FONT} fontSize={16}>你最想对</text>
          <text x={0} y={42} textAnchor="middle" fill="rgba(70,52,36,0.8)" fontFamily={FONT} fontSize={16}>谁道歉？</text>
        </g>
        {/* 后段再翻起两张，形成第二次视觉事件 */}
        {[{ x: 700, at: 88, q: "你最害怕" }, { x: 1220, at: 108, q: "你最珍惜" }].map((c2, k) => {
          const p2 = ip(f, [c2.at, c2.at + 20], [0, 1], EASE.heavyOut);
          return (
            <g key={k} transform={`translate(${c2.x} ${790 - 46 * p2}) rotate(${k === 0 ? -8 : 8}) scale(${0.84 + 0.2 * p2})`} opacity={p2}>
              <rect x={-34} y={-48} width={68} height={96} rx={6} fill="rgba(255,250,240,0.96)" stroke={t.accent2} strokeWidth={2} />
              <text x={0} y={-8} textAnchor="middle" fill={t.accent2} fontFamily={MONO} fontSize={24} fontWeight={700}>Q</text>
              <text x={0} y={20} textAnchor="middle" fill="rgba(70,52,36,0.75)" fontFamily={FONT} fontSize={14}>{c2.q}</text>
            </g>
          );
        })}
      </svg>
      {/* 45 分钟 + 4.06 */}
      <div style={{ position: "absolute", right: 128, top: 210, width: 330, textAlign: "center" }}>
        <div style={{ position: "relative", width: 220, height: 220, margin: "0 auto" }}>
          <svg width="220" height="220" viewBox="0 0 220 220">
            <circle cx={110} cy={110} r={92} fill="none" stroke="rgba(120,90,60,0.18)" strokeWidth={12} />
            <circle
              cx={110}
              cy={110}
              r={92}
              fill="none"
              stroke={t.accent}
              strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 92}
              strokeDashoffset={2 * Math.PI * 92 * (1 - ip(f, [16, 70], [0, 1]))}
              transform="rotate(-90 110 110)"
            />
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 76, fontFamily: MONO, fontSize: 48, fontWeight: 700, color: t.ink }}>45</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 132, fontFamily: FONT, fontSize: 18, letterSpacing: 2, color: t.dim }}>分钟</div>
        </div>
        <div style={{ marginTop: 26, fontFamily: MONO, fontSize: 86, fontWeight: 700, color: t.accent }}>4.06</div>
        <div style={{ fontFamily: FONT, fontSize: 22, letterSpacing: 2, color: t.dim }}>亲密感 / 7</div>
      </div>
      <Kicker text={scene.kicker ?? "36 QUESTIONS · ARON 1997"} t={t} f={f} />
      <Head lines={[[scene.heading ?? "45 分钟，可以拉近两个人", "ink"]]} t={t} f={f} size={66} start={2} />
      <Note text={scene.note ?? "ARON ET AL. 1997 · 36 个递进问题 + 4 分钟对视 · 4.06 为常见转述口径"} t={t} f={f} left={134} top={872} width={980} start={26} />
      <FinishFX bloom={0.18} grade={[255, 224, 180, 0.05]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 10. 复制失败 ---------------- */
export const NtFailScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.fail;
  const draw = ip(f, [10, 66], [0, 1], EASE.easyEase);
  const stamp = ip(f, [56, 68], [0, 1], EASE.heavyOut);
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid horizon={0.2} ambient={0.8} />
      {/* 实验记录纸 */}
      <div style={{ position: "absolute", left: 168, top: 238, width: 1040, height: 600, background: "linear-gradient(160deg, rgba(244,240,230,0.96), rgba(228,222,208,0.96))", boxShadow: "0 30px 90px rgba(0,0,0,0.55)", transform: "rotate(-1.2deg)" }}>
        <div style={{ position: "absolute", left: 48, top: 30, fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: "rgba(60,70,72,0.55)" }}>STUDY LOG · FACE EXPOSURE · N = ?</div>
        <div style={{ position: "absolute", left: 48, top: 72, right: 48, height: 1, background: "rgba(60,70,72,0.18)" }} />
        <svg width="944" height="450" viewBox="0 0 944 450" style={{ position: "absolute", left: 48, top: 92 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M 0 ${80 + i * 80} L 944 ${80 + i * 80}`} stroke="rgba(60,70,72,0.10)" strokeWidth={1} />
          ))}
          <path d="M 0 392 L 944 392" stroke="rgba(60,70,72,0.28)" strokeWidth={1.4} />
          {/* 先升后断 */}
          <path
            d="M 60 356 C 200 332 300 288 400 248 C 480 216 540 190 600 174"
            fill="none"
            stroke="rgba(46,56,60,0.9)"
            strokeWidth={3.6}
            strokeDasharray="760"
            strokeDashoffset={760 * (1 - draw)}
          />
          {/* 数据点 */}
          {[[60, 356], [200, 332], [320, 288], [440, 232], [540, 196]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={4} fill="rgba(46,56,60,0.8)" opacity={draw} />
          ))}
          {/* 断口 */}
          <g opacity={ip(f, [62, 74])}>
            <path d="M 600 174 L 650 236" stroke={t.accent} strokeWidth={4} />
            <path d="M 650 174 L 600 236" stroke={t.accent} strokeWidth={4} />
            <text x={670} y={182} fill={t.accent} fontFamily={MONO} fontSize={18} letterSpacing={2}>NO EFFECT</text>
          </g>
          {/* 虚线预测 */}
          <path d="M 600 174 C 700 154 800 142 900 136" fill="none" stroke="rgba(60,70,72,0.28)" strokeWidth={2.4} strokeDasharray="8 10" />
          <text x={60} y={430} fill="rgba(60,70,72,0.55)" fontFamily={MONO} fontSize={15} letterSpacing={2}>REPEATED EXPOSURE → LIKING</text>
        </svg>
        {/* 红章 */}
        <div
          style={{
            position: "absolute",
            right: 70,
            bottom: 46,
            padding: "12px 24px",
            border: `4px solid ${t.accent}`,
            color: t.accent,
            fontFamily: MONO,
            fontSize: 28,
            letterSpacing: 4,
            transform: `rotate(-11deg) scale(${0.6 + 0.4 * stamp + 0.015 * Math.sin(f / 4) * stamp})`,
            opacity: stamp * 0.9,
            boxShadow: `0 0 ${24 + 10 * Math.sin(f / 5)}px rgba(192,85,62,0.25)`,
          }}
        >
          REPLICATION FAILED
        </div>
      </div>
      <div style={{ position: "absolute", right: 130, top: 250, textAlign: "right" }}>
        <div style={{ fontFamily: MONO, fontSize: 170, fontWeight: 700, lineHeight: 1, color: t.ink }}>2022</div>
        <div style={{ marginTop: 12, fontFamily: FONT, fontSize: 34, letterSpacing: 3, color: t.accent }}>面孔曝光效应</div>
        <div style={{ fontFamily: FONT, fontSize: 34, letterSpacing: 3, color: t.accent }}>复制失败</div>
        <div style={{ marginTop: 22, width: 380, fontFamily: MONO, fontSize: 16, lineHeight: 1.7, letterSpacing: 1.2, color: t.dim, marginLeft: "auto" }}>
          BRITISH PSYCHOLOGICAL SOCIETY
          <br />
          RESEARCH DIGEST · 2022
        </div>
      </div>
      <Kicker text={scene.kicker ?? "WHEN THE RULE BREAKS"} t={t} f={f} />
      <Head lines={[[scene.heading ?? "这套规律，也会失灵", "white"]]} t={t} f={f} size={68} start={2} />
      <Note text={scene.note ?? "2022 年一项面孔重复曝光研究未稳定复现偏好提升 · 经典效应不等于通用公式"} t={t} f={f} left={134} top={872} width={980} start={24} />
      <FinishFX bloom={0.24} grade={[255, 196, 130, 0.05]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 11. 罗密欧与朱丽叶 ---------------- */
export const NtRomeoScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.romeo;
  const lock = ip(f, [46, 60], [0, 1], EASE.heavyOut);
  const cut = ip(f, [52, 72]);
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid={false} ambient={0.95} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {/* 月亮 */}
        <g transform={`translate(0 ${Math.sin(f / 70) * 10})`}>
          <circle cx={1580} cy={210} r={86} fill="rgba(238,240,248,0.16)" stroke="rgba(238,240,248,0.35)" strokeWidth={1.5} />
          <circle cx={1552} cy={192} r={86} fill={t.base} />
        </g>
        {/* 阳台栏杆 */}
        <path d="M 260 600 L 1660 600" stroke="rgba(210,220,238,0.4)" strokeWidth={3} />
        <path d="M 260 560 L 1660 560" stroke="rgba(210,220,238,0.28)" strokeWidth={2} />
        {Array.from({ length: 15 }).map((_, i) => (
          <path key={i} d={`M ${300 + i * 92} 560 L ${300 + i * 92} 600`} stroke="rgba(210,220,238,0.28)" strokeWidth={2} />
        ))}
        {/* 两扇窗 */}
        {[420, 1300].map((x, i) => (
          <g key={x}>
            <rect x={x} y={300} width={200} height={300} rx={6} fill="rgba(20,28,44,0.85)" stroke="rgba(210,220,238,0.45)" strokeWidth={2} />
            <path d={`M ${x + 100} 300 L ${x + 100} 600 M ${x} 450 L ${x + 200} 450`} stroke="rgba(210,220,238,0.3)" strokeWidth={2} />
            <rect x={x + 18} y={318} width={164} height={114} fill={i === 0 ? "rgba(230,180,110,0.18)" : "rgba(150,180,220,0.12)"} />
          </g>
        ))}
        {/* 中间的门 */}
        <rect x={860} y={350} width={200} height={250} rx={5} fill="rgba(14,20,32,0.92)" stroke="rgba(210,220,238,0.5)" strokeWidth={2.4} />
        <path d="M 960 350 L 960 600" stroke="rgba(210,220,238,0.25)" strokeWidth={2} />
        <g transform={`translate(960 ${470 + (1 - lock) * -60})`} opacity={lock}>
          <rect x={-30} y={-10} width={60} height={46} rx={5} fill="rgba(232,214,176,0.95)" stroke="rgba(150,128,96,0.95)" strokeWidth={2.4} />
          <path d="M -15 -10 L -15 -28 C -15 -48 15 -48 15 -28 L 15 -10" fill="none" stroke="rgba(232,214,176,0.95)" strokeWidth={5} />
          <circle cx={0} cy={12} r={5} fill="rgba(60,48,32,0.95)" />
        </g>
        {/* 时间线 */}
        <path d="M 320 740 L 1600 740" stroke="rgba(210,220,238,0.28)" strokeWidth={2} />
        <g>
          <circle cx={520} cy={740} r={9} fill={t.accent} />
          <text x={520} y={790} textAnchor="middle" fill={t.ink} fontFamily={MONO} fontSize={26} letterSpacing={2}>1972</text>
          <text x={520} y={822} textAnchor="middle" fill={t.dim} fontFamily={FONT} fontSize={18}>父母干涉 · 爱意上升</text>
        </g>
        {/* 2014 断口 */}
        <path d="M 1120 740 L 1600 740" stroke={t.accent2} strokeWidth={2} strokeDasharray="8 10" opacity={0.6} />
        <g opacity={cut}>
          <circle cx={1120} cy={740} r={9} fill={t.accent2} />
          <path d="M 1102 722 L 1138 758 M 1138 722 L 1102 758" stroke={t.accent} strokeWidth={3} />
          <text x={1120} y={790} textAnchor="middle" fill={t.ink} fontFamily={MONO} fontSize={26} letterSpacing={2}>2014</text>
          <text x={1120} y={822} textAnchor="middle" fill={t.accent} fontFamily={FONT} fontSize={18}>复制失败 · 未发现效应</text>
        </g>
      </svg>
      <Kicker text={scene.kicker ?? "THE ROMEO & JULIET EFFECT"} t={t} f={f} />
      <Head lines={[[scene.heading ?? "父母越反对，爱得越深？", "white"]]} t={t} f={f} size={68} start={2} />
      <Note text={scene.note ?? "DRISCOLL ET AL. 1972；SINCLAIR ET AL. 2014 直接复制未发现该效应，反而是亲友支持预测更好结果"} t={t} f={f} left={134} top={218} width={1120} start={26} />
      <FinishFX bloom={0.28} grade={[255, 210, 160, 0.05]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 12. 五种喜欢 ---------------- */
export const NtFiveScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.five;
  const items = (scene.items ?? ["性吸引", "浪漫吸引", "审美吸引", "感官吸引", "柏拉图吸引"]) as string[];
  const icons = ["lips", "heart", "eye", "hand", "pair"];
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid horizon={0.24} ambient={0.55} />
      <Kicker text={scene.kicker ?? "FIVE KINDS OF ATTRACTION · 2026"} t={t} f={f} />
      <Head lines={[[scene.heading ?? "喜欢，本来就不止一种", "ink"]]} t={t} f={f} size={68} start={2} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <path d="M 210 590 L 1710 590" stroke="rgba(50,75,85,0.22)" strokeWidth={1.4} />
        {items.map((label, i) => {
          const x = 250 + i * 355;
          const on = ip(f, [10 + i * 4, 22 + i * 4]);
          return (
            <g key={label} opacity={0.4 + 0.6 * on} transform={`translate(${x} 0)`}>
              <path d="M -74 590 L 74 590" stroke={i % 2 === 0 ? t.accent : t.accent2} strokeWidth={2.4} opacity={0.55} />
              <circle cx={0} cy={590} r={4} fill={i % 2 === 0 ? t.accent : t.accent2} />
              <text x={0} y={418} textAnchor="middle" fill={t.accent2} fontFamily={MONO} fontSize={15} letterSpacing={2}>0{i + 1}</text>
              <g transform={`translate(0 ${500 + Math.sin((f + i * 14) / 18) * 5}) scale(1.28)`}>
                {icons[i] === "lips" && (
                  <g fill="none" stroke={t.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M -36 0 C -18 -22 18 -22 36 0 C 18 20 -18 20 -36 0 Z" />
                    <path d="M -36 0 C -18 4 18 4 36 0" />
                    <path d="M -18 -11 C -8 -16 8 -16 18 -11" strokeWidth={1.4} />
                  </g>
                )}
                {icons[i] === "heart" && (
                  <path d="M 0 32 C -42 6 -44 -22 -24 -30 C -10 -36 0 -22 0 -12 C 0 -22 10 -36 24 -30 C 44 -22 42 6 0 32 Z" fill="none" stroke={t.ink} strokeWidth={2.2} strokeLinejoin="round" />
                )}
                {icons[i] === "eye" && (
                  <g fill="none" stroke={t.ink} strokeWidth={2.2}>
                    <path d="M -38 0 C -20 -24 20 -24 38 0 C 20 24 -20 24 -38 0 Z" />
                    <circle cx={0} cy={0} r={11} />
                    <circle cx={0} cy={0} r={3.5} fill={t.ink} />
                  </g>
                )}
                {icons[i] === "hand" && (
                  <g fill="none" stroke={t.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M -24 22 L -24 -8 C -24 -14 -16 -14 -16 -8 L -16 -18 C -16 -24 -8 -24 -8 -18 L -8 -10 C -8 -16 0 -16 0 -10 L 0 -18 C 0 -24 8 -24 8 -18 L 8 8 C 8 22 14 28 24 34" />
                    <path d="M 8 8 C 18 8 24 16 24 24" />
                  </g>
                )}
                {icons[i] === "pair" && (
                  <g fill="none" stroke={t.ink} strokeWidth={2.2}>
                    <circle cx={-16} cy={-12} r={12} />
                    <path d="M -40 30 C -40 6 -28 -2 -16 -2 C -4 -2 8 6 8 30" />
                    <circle cx={22} cy={-6} r={11} opacity={0.55} />
                    <path d="M 2 34 C 2 12 12 4 22 4 C 32 4 42 12 42 34" opacity={0.55} />
                  </g>
                )}
              </g>
              <text x={0} y={672} textAnchor="middle" fill={t.ink} fontFamily={FONT} fontSize={32} letterSpacing={2}>{label}</text>
            </g>
          );
        })}
      </svg>
      <Note text={scene.note ?? "ISOLANI 2026 · 性研究与社会政策 · 多维吸引力量表（性 / 浪漫 / 审美 / 感官 / 柏拉图）"} t={t} f={f} left={134} top={836} width={1180} start={30} />
      <FinishFX bloom={0.12} grade={[255, 236, 210, 0.03]} vignette={0.45} />
    </AbsoluteFill>
  );
};

/* ---------------- 13. 数据带 ---------------- */
export const NtNumbersScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.numbers;
  const data = [
    { n: "15", u: "次", s: "出现 · 评分最高", c: t.accent },
    { n: "41", u: "%", s: "隔壁 · 成为朋友", c: t.accent2 },
    { n: "50 / 12.5", u: "%", s: "吊桥 / 矮桥 · 回电", c: t.accent },
    { n: "4.06", u: "/7", s: "36 问 · 亲密感", c: t.accent2 },
  ];
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid horizon={0.56} ambient={0.95} />
      <Kicker text={scene.kicker ?? "FOUR NUMBERS"} t={t} f={f} />
      <Head lines={[[scene.heading ?? "四个数字，四条线索", "white"]]} t={t} f={f} size={64} start={2} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <path d="M 180 600 L 1740 600" stroke="rgba(140,175,195,0.24)" strokeWidth={2} />
        {data.map((d, i) => {
          const x = 300 + i * 440;
          const p = ip(f, [8 + i * 4, 20 + i * 4]);
          const dot = ip(f, [20 + i * 4, 34 + i * 4]);
          return (
            <g key={d.s} opacity={0.45 + 0.55 * p}>
              <path d={`M ${x} 586 L ${x} 614`} stroke="rgba(140,175,195,0.5)" strokeWidth={2} />
              <text x={x} y={520} textAnchor="middle" fill={d.c} fontFamily="'JetBrains Mono', Consolas, monospace" fontSize={i === 2 ? 62 : 78} fontWeight={700} opacity={0.8 + 0.2 * Math.sin((f + i * 14) / 7)}>{d.n}</text>
              <text x={x} y={560} textAnchor="middle" fill={t.dim} fontFamily={FONT} fontSize={19} letterSpacing={2}>{d.u}</text>
              <text x={x} y={680} textAnchor="middle" fill={t.ink} fontFamily={FONT} fontSize={23} letterSpacing={1.5}>{d.s}</text>
              <circle cx={x} cy={600} r={7} fill={d.c} opacity={dot} />
            </g>
          );
        })}
        {/* 沿线流动的光点 */}
        {[0, 1, 2].map((k) => {
          const p = ((f / 60 + k / 3) % 1);
          const x = 180 + p * 1560;
          return <circle key={k} cx={x} cy={600} r={3.2} fill="rgba(230,200,150,0.9)" opacity={0.75} />;
        })}
      </svg>
      <Note text={scene.note ?? "四组数字口径不同 · 仅作方向对照 · 不是可叠加的公式"} t={t} f={f} left={134} top={872} width={980} start={30} />
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 14. 末班车 ---------------- */
export const NtLastBusScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.scene;
  const busLight = ip(f, [40, 96], [0.25, 1]);
  const rainBoost = 0.7 + 0.3 * ip(f, [30, 90]);
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid horizon={0.78} rain ambient={1} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {/* 站牌 */}
        <g transform="translate(220 520)">
          <path d="M 52 0 L 52 400" stroke="rgba(170,200,210,0.65)" strokeWidth={3} />
          <rect x={-16} y={-84} width={186} height={124} rx={5} fill="rgba(8,12,18,0.9)" stroke="rgba(190,215,225,0.55)" strokeWidth={2} />
          <text x={0} y={-42} fill={NT.amber} fontFamily="'JetBrains Mono', Consolas, monospace" fontSize={20} letterSpacing={2}>末班车 23:40</text>
          <text x={0} y={4} fill="rgba(230,240,244,0.75)" fontFamily={FONT} fontSize={22} letterSpacing={2}>第 7 站</text>
        </g>
        {/* 长椅 */}
        <g transform="translate(430 720)" stroke="rgba(170,195,205,0.5)" strokeWidth={3} fill="none">
          <path d="M 0 0 L 300 0 M 0 34 L 300 34 M 20 34 L 20 120 M 280 34 L 280 120" />
          <path d="M 0 -30 L 0 0 M 300 -30 L 300 0" strokeWidth={2} />
        </g>
        {/* 远处车灯 */}
        <g opacity={busLight} transform={`translate(${ip(f, [0, 170], [-36, 8])} 0)`}>
          <circle cx={1630} cy={800} r={120} fill="rgba(255,210,150,0.10)" />
          <g>
            <rect x={1520} y={656} width={310} height={206} rx={16} fill="rgba(12,18,24,0.94)" stroke="rgba(190,215,225,0.35)" strokeWidth={2.5} />
            <rect x={1542} y={680} width={120} height={78} rx={6} fill="rgba(255,220,170,0.50)" stroke="rgba(255,230,190,0.6)" strokeWidth={1.8} />
            <rect x={1682} y={680} width={126} height={78} rx={6} fill="rgba(255,220,170,0.30)" stroke="rgba(255,230,190,0.42)" strokeWidth={1.5} />
            <circle cx={1550} cy={812} r={20} fill="rgba(255,230,190,0.9)" />
            <circle cx={1800} cy={812} r={20} fill="rgba(255,214,160,0.7)" />
            <path d="M 1520 848 L 1830 848" stroke="rgba(190,215,225,0.25)" strokeWidth={2} />
            <circle cx={1582} cy={872} r={22} fill="rgba(6,8,12,0.95)" stroke="rgba(160,185,195,0.4)" strokeWidth={2} />
            <circle cx={1768} cy={872} r={22} fill="rgba(6,8,12,0.95)" stroke="rgba(160,185,195,0.4)" strokeWidth={2} />
          </g>
        </g>
        {/* 路面反光 */}
        <path d="M 0 860 L 1920 860" stroke="rgba(120,160,180,0.2)" strokeWidth={2} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${1370 + i * 90} 870 L ${1300 + i * 90} 1040`} stroke="rgba(255,210,150,0.10)" strokeWidth={3} />
        ))}
      </svg>
      {/* 两个人 + 一把伞 */}
      <div style={{ opacity: rainBoost }}>
        <NFigure x={1120} y={860} scale={1.02} color="rgba(8,12,18,0.96)" rim={t.accent2} lean={-2} breathe={Math.sin(f / 30)} umbrella />
        <NFigure x={1230} y={862} scale={0.94} color="rgba(8,12,18,0.96)" rim={t.accent} lean={2} breathe={Math.sin(f / 34 + 1)} />
      </div>
      <div style={{ opacity: ip(f, [70, 160], [0, 0.55]) }}>
        <NightRain count={42} color="rgba(190,220,235,0.13)" />
      </div>
      <div style={{ position: "absolute", left: 1420, top: 300, width: 330, fontFamily: MONO, fontSize: 16, lineHeight: 1.9, letterSpacing: 2, color: t.dim, textAlign: "right", opacity: ip(f, [50, 70]) }}>
        23:41 · LIGHT RAIN
        <br />
        SAME STOP / SAME BUS
      </div>
      <FinishFX bloom={0.34} grade={[255, 170, 110, 0.08]} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ---------------- 15. 三条 ---------------- */
export const NtStepsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.steps;
  const items = (scene.items ?? [
    "多看几次，再判断是不是喜欢",
    "换个场景，再看心跳还在不在",
    "写下你喜欢的三个具体点",
  ]) as string[];
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid horizon={0.22} ambient={0.85} />
      {/* 冷柜 */}
      <div style={{ position: "absolute", left: 120, top: 190, width: 720, height: 700, overflow: "hidden", background: "linear-gradient(120deg, rgba(188,210,218,0.85), rgba(146,178,188,0.62))", border: "3px solid rgba(50,78,88,0.45)", boxShadow: "0 24px 60px rgba(40,60,68,0.4)" }}>
        {[0, 1, 2].map((row) => (
          <div key={row}>
            <div style={{ position: "absolute", left: 30, right: 30, top: 110 + row * 200, height: 8, background: "rgba(45,72,82,0.4)", borderRadius: 4 }} />
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 42 + i * 82,
                  top: 54 + row * 200,
                  width: 54,
                  height: 56,
                  borderRadius: "8px 8px 3px 3px",
                  background: ["rgba(148,92,76,0.62)", "rgba(82,112,124,0.58)", "rgba(186,170,134,0.62)"][(i + row) % 3],
                  opacity: 0.8,
                }}
              />
            ))}
          </div>
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 30, background: "rgba(226,238,242,0.75)" }} />
        {/* 后段：冷柜光扫 */}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${((f * 2.2) % 200) - 60}%`, width: 120, background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.34), transparent)", transform: "skewX(-12deg)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", right: 18, bottom: 16, fontFamily: MONO, fontSize: 15, letterSpacing: 2, color: "rgba(40,60,68,0.5)" }}>24H</div>
      </div>
      {/* 三件物品 + 三条 */}
      {[
        { x: 1000, icon: "calendar", label: items[0] },
        { x: 1000, icon: "bridge", label: items[1] },
        { x: 1000, icon: "notebook", label: items[2] },
      ].map((it, i) => {
        const p = ip(f, [16 + i * 8, 34 + i * 8]);
        return (
          <div key={i} style={{ position: "absolute", left: 940, top: 206 + i * 212, display: "flex", alignItems: "center", opacity: 0.4 + 0.6 * p, transform: `translateX(${(1 - p) * 26}px)` }}>
            <div style={{ position: "absolute", left: -18, top: 26, width: 130, height: 130, borderRadius: "50%", background: `radial-gradient(circle, ${i === 1 ? t.accent2 : t.accent}55 0%, transparent 66%)`, opacity: 0.10 + 0.10 * Math.sin((f + i * 20) / 8) }} />
            <svg width="112" height="112" viewBox="0 0 112 112" style={{ flexShrink: 0 }}>
              {it.icon === "calendar" && (
                <g fill="none" stroke={t.accent} strokeWidth={2.4} strokeLinecap="round">
                  <rect x={18} y={24} width={76} height={68} rx={5} />
                  <path d="M 18 44 L 94 44 M 36 16 L 36 32 M 76 16 L 76 32" />
                  {Array.from({ length: 9 }).map((_, k) => (
                    <circle key={k} cx={32 + (k % 3) * 22} cy={58 + Math.floor(k / 3) * 16} r={2.4} fill={t.accent} stroke="none" />
                  ))}
                </g>
              )}
              {it.icon === "bridge" && (
                <g fill="none" stroke={t.accent} strokeWidth={2.4} strokeLinecap="round">
                  <path d="M 10 78 C 40 34 72 34 102 78" />
                  <path d="M 10 78 L 10 92 M 102 78 L 102 92" />
                  {[0, 1, 2, 3].map((k) => (
                    <path key={k} d={`M ${24 + k * 22} ${74 - k * 0} L ${24 + k * 22} ${72 - Math.sin((k + 1) * 0.7) * 18}`} strokeWidth={1.4} />
                  ))}
                </g>
              )}
              {it.icon === "notebook" && (
                <g fill="none" stroke={t.accent} strokeWidth={2.4} strokeLinecap="round">
                  <rect x={26} y={18} width={60} height={82} rx={4} fill="rgba(78,127,140,0.08)" />
                  <path d="M 26 30 L 86 30 M 40 48 L 74 48 M 40 62 L 74 62 M 40 76 L 62 76" strokeWidth={1.6} />
                  <path d="M 22 26 L 22 92" />
                </g>
              )}
            </svg>
            <div style={{ marginLeft: 26, fontFamily: FONT, fontSize: 32, lineHeight: 1.5, letterSpacing: 1.5, color: t.ink, width: 640 }}>
              <span style={{ fontFamily: MONO, fontSize: 20, color: t.accent, marginRight: 16 }}>0{i + 1}</span>
              {it.label}
            </div>
          </div>
        );
      })}
      <Kicker text={scene.kicker ?? "THREE THINGS TO TRY"} t={t} f={f} />
      <Head lines={[[scene.heading ?? "知道原因之后，可以做的三件事", "ink"]]} t={t} f={f} size={54} start={2} top={110} />
      <Note text={scene.note ?? "不是拆穿心动，是把选择拿回来 · 喜欢可以是真的，原因也可以是具体的"} t={t} f={f} left={940} top={872} width={820} start={30} />
      <FinishFX bloom={0.14} grade={[255, 246, 230, 0.03]} vignette={0.45} />
    </AbsoluteFill>
  );
};

/* ---------------- 16. 收尾 ---------------- */
export const NtEndScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TONES.end;
  const rise = ip(f, [0, 90], [0.2, 1]);
  const lines = (scene.heading ?? [["喜欢有原因，", "ink"], ["但原因不等于他。", "gold"]]) as [string, string][];
  return (
    <AbsoluteFill>
      <NightBg tone={t} grid={false} ambient={1.05} />
      {/* 天际线 */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <path
          d="M 0 800 L 90 800 L 90 720 L 150 720 L 150 780 L 220 780 L 220 690 L 280 690 L 280 760 L 360 760 L 360 700 L 420 700 L 420 800 L 520 800 L 520 740 L 590 740 L 590 800 L 680 800 L 680 680 L 750 680 L 750 760 L 840 760 L 840 710 L 910 710 L 910 800 L 1000 800 L 1000 660 L 1070 660 L 1070 760 L 1160 760 L 1160 700 L 1230 700 L 1230 800 L 1320 800 L 1320 740 L 1400 740 L 1400 800 L 1500 800 L 1500 700 L 1570 700 L 1570 780 L 1660 780 L 1660 720 L 1730 720 L 1730 800 L 1920 800 L 1920 1080 L 0 1080 Z"
          fill="rgba(74,56,42,0.55)"
        />
        <path
          d="M 0 860 L 140 860 L 140 790 L 230 790 L 230 840 L 340 840 L 340 780 L 440 780 L 440 860 L 580 860 L 580 810 L 700 810 L 700 860 L 820 860 L 820 770 L 940 770 L 940 860 L 1080 860 L 1080 800 L 1200 800 L 1200 860 L 1340 860 L 1340 810 L 1460 810 L 1460 860 L 1600 860 L 1600 790 L 1720 790 L 1720 860 L 1920 860 L 1920 1080 L 0 1080 Z"
          fill="rgba(62,46,34,0.62)"
        />
        {/* 一扇亮窗 */}
        <g opacity={0.6 + 0.4 * rise}>
          <rect x={1112} y={690} width={34} height={42} fill="rgba(255,214,150,0.9)" />
          <circle cx={1129} cy={711} r={46} fill="rgba(255,210,150,0.18)" />
          <path d="M 1129 750 L 1110 860 L 1150 860 Z" fill="rgba(255,210,150,0.08)" />
        </g>
        {/* 远处光 */}
        <circle cx={960} cy={700} r={520} fill="rgba(255,220,170,0.16)" opacity={rise} />
      </svg>
      <Kicker text={scene.kicker ?? "BEFORE DAWN"} t={t} f={f} top={150} />
      <Head lines={lines} t={t} f={f} top={236} size={96} start={4} />
      <BurstFX origin={[1129, 711]} start={46} variant="ring" count={1} rings={2} color="rgba(255,214,160,0.7)" speed={220} life={1.2} />
      <BurstFX origin={[1129, 711]} start={50} variant="dust" count={30} color="#F6D8A8" speed={260} life={1.6} size={1} />
      <FinishFX bloom={0.26} grade={[255, 224, 180, 0.05]} vignette={0.5} />
    </AbsoluteFill>
  );
};