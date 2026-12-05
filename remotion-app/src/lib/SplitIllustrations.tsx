import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { EASE, FONT, MONO } from "../theme";

/* ============================================================
   split：提分开的人 与 被分开的人
   视觉体系：暖黑纸面 + 台灯琥珀（先走的人）+ 月光雾蓝（留下的人）
   核心图形：台历、纸团、走廊、双钟、天平、裂镜、照片墙、
   未断的线、抽屉、两把椅子、门把手、断线风筝、伞。
   线描统一 2–2.5px，光位左上，弱填充 ≤8%。
   构图：物件特写占右侧 2/3，标题居左，顶部一条日期页眉。
   ============================================================ */

export type SplitTone = {
  base: string;
  warm: string; // 台灯琥珀
  cool: string; // 月光雾蓝
  ink: string;
  dim: string;
  accent: string;
  accent2: string;
  glowA: string;
  glowB: string;
  light?: boolean;
};

export const TONES: Record<string, SplitTone> = {
  title: {
    base: "#0A0806",
    warm: "rgba(226,158,92,0.44)",
    cool: "rgba(126,150,178,0.26)",
    ink: "#F4EDE1",
    dim: "#9C8F7E",
    accent: "#DFA55E",
    accent2: "#8FA8C2",
    glowA: "rgba(232,164,96,0.40)",
    glowB: "rgba(110,140,175,0.24)",
  },
  hook: {
    base: "#100B07",
    warm: "rgba(236,168,98,0.46)",
    cool: "rgba(96,118,146,0.20)",
    ink: "#F2E8D8",
    dim: "#A08E76",
    accent: "#E4A662",
    accent2: "#8CA2BC",
    glowA: "rgba(240,170,100,0.46)",
    glowB: "rgba(90,110,140,0.20)",
  },
  process: {
    base: "#080B10",
    warm: "rgba(210,150,90,0.22)",
    cool: "rgba(120,152,186,0.34)",
    ink: "#EDEFF2",
    dim: "#8895A4",
    accent: "#D8A464",
    accent2: "#93AECB",
    glowA: "rgba(200,145,90,0.18)",
    glowB: "rgba(110,145,180,0.32)",
  },
  clock: {
    base: "#0C0A0C",
    warm: "rgba(230,164,96,0.36)",
    cool: "rgba(124,150,182,0.30)",
    ink: "#F3EDE3",
    dim: "#9A8F84",
    accent: "#DFA55E",
    accent2: "#8FA8C2",
    glowA: "rgba(230,164,96,0.34)",
    glowB: "rgba(120,148,180,0.28)",
  },
  scale: {
    base: "#0E0B08",
    warm: "rgba(224,158,92,0.34)",
    cool: "rgba(120,146,176,0.26)",
    ink: "#F2EADF",
    dim: "#9A8B78",
    accent: "#DFA55E",
    accent2: "#8FA8C2",
    glowA: "rgba(224,158,92,0.34)",
    glowB: "rgba(110,140,172,0.24)",
  },
  two: {
    base: "#07090E",
    warm: "rgba(206,146,90,0.20)",
    cool: "rgba(126,158,196,0.36)",
    ink: "#EEF1F5",
    dim: "#8794A3",
    accent: "#D8A464",
    accent2: "#93AECB",
    glowA: "rgba(190,140,90,0.16)",
    glowB: "rgba(120,155,195,0.34)",
  },
  self: {
    base: "#100D0A",
    warm: "rgba(228,160,94,0.34)",
    cool: "rgba(110,136,168,0.30)",
    ink: "#F2EBDD",
    dim: "#9C8E7C",
    accent: "#DFA55E",
    accent2: "#8FA8C2",
    glowA: "rgba(228,160,94,0.32)",
    glowB: "rgba(105,132,165,0.28)",
  },
  bond: {
    base: "#060A12",
    warm: "rgba(206,150,92,0.24)",
    cool: "rgba(126,158,198,0.38)",
    ink: "#ECF0F6",
    dim: "#8494A6",
    accent: "#D8A464",
    accent2: "#96B2D2",
    glowA: "rgba(200,145,90,0.18)",
    glowB: "rgba(120,156,200,0.34)",
  },
  guilt: {
    base: "#0F0B07",
    warm: "rgba(232,166,98,0.40)",
    cool: "rgba(100,124,152,0.22)",
    ink: "#F3EBDD",
    dim: "#A08E76",
    accent: "#E4A662",
    accent2: "#8CA2BC",
    glowA: "rgba(232,166,98,0.38)",
    glowB: "rgba(96,120,150,0.20)",
  },
  badiou: {
    base: "#E9E1D2",
    warm: "rgba(255,244,222,0.80)",
    cool: "rgba(150,168,190,0.36)",
    ink: "#2A231B",
    dim: "#6E6252",
    accent: "#A06428",
    accent2: "#4C6A88",
    glowA: "rgba(255,246,228,0.82)",
    glowB: "rgba(160,178,198,0.34)",
    light: true,
  },
  sartre: {
    base: "#0B0806",
    warm: "rgba(230,162,96,0.42)",
    cool: "rgba(104,128,156,0.22)",
    ink: "#F3EBDD",
    dim: "#9E8C76",
    accent: "#E2A45E",
    accent2: "#8CA2BC",
    glowA: "rgba(230,162,96,0.40)",
    glowB: "rgba(100,124,152,0.20)",
  },
  counter: {
    base: "#0A0C10",
    warm: "rgba(196,140,88,0.22)",
    cool: "rgba(122,152,186,0.32)",
    ink: "#EDF0F3",
    dim: "#8593A2",
    accent: "#D8A464",
    accent2: "#93AECB",
    glowA: "rgba(190,138,88,0.18)",
    glowB: "rgba(115,145,180,0.30)",
  },
  rain: {
    base: "#0B0E13",
    warm: "rgba(206,150,92,0.20)",
    cool: "rgba(130,162,198,0.36)",
    ink: "#EFF2F5",
    dim: "#8896A6",
    accent: "#D8A464",
    accent2: "#96B2D2",
    glowA: "rgba(195,142,90,0.16)",
    glowB: "rgba(125,158,196,0.34)",
  },
  numbers: {
    base: "#0A0908",
    warm: "rgba(224,158,92,0.32)",
    cool: "rgba(120,146,176,0.26)",
    ink: "#F2EBDF",
    dim: "#9A8C79",
    accent: "#DFA55E",
    accent2: "#8FA8C2",
    glowA: "rgba(224,158,92,0.30)",
    glowB: "rgba(112,140,172,0.24)",
  },
  steps: {
    base: "#EDE6D8",
    warm: "rgba(255,248,232,0.86)",
    cool: "rgba(150,170,192,0.30)",
    ink: "#2B241C",
    dim: "#6A5E4E",
    accent: "#A0642A",
    accent2: "#4C6A88",
    glowA: "rgba(255,248,232,0.88)",
    glowB: "rgba(158,176,196,0.28)",
    light: true,
  },
  end: {
    base: "#171310",
    warm: "rgba(240,186,124,0.46)",
    cool: "rgba(130,164,200,0.32)",
    ink: "#F5EEE2",
    dim: "#A09280",
    accent: "#EEB070",
    accent2: "#9CB6D4",
    glowA: "rgba(244,188,126,0.46)",
    glowB: "rgba(132,166,204,0.30)",
  },
};

export const ip = (
  f: number,
  r: [number, number],
  o: [number, number] = [0, 1],
  ease: (t: number) => number = EASE.moveAndSettle,
) =>
  interpolate(f, r, o, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/* ---------------- 背景：双光源纸面 ---------------- */

export const SplitBg: React.FC<{
  tone: SplitTone;
  /** 冷暖光位置（0–1） */
  warmAt?: [number, number];
  coolAt?: [number, number];
  /** 桌面/地平线位置（0–1），null 则不要 */
  floor?: number | null;
  /** 细横纹（台灯下的桌纹） */
  lines?: boolean;
  /** 窗格光 */
  window?: boolean;
  ambient?: number;
}> = ({ tone, warmAt = [0.2, 0.16], coolAt = [0.86, 0.82], floor = 0.72, lines = true, window: win = false, ambient = 1 }) => {
  const f = useCurrentFrame();
  const dark = !tone.light;
  const grid = dark ? "rgba(255,236,208,0.055)" : "rgba(90,74,54,0.07)";
  return (
    <AbsoluteFill style={{ background: tone.base, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: `${warmAt[0] * 100}%`,
          top: `${warmAt[1] * 100}%`,
          width: 1700,
          height: 1500,
          marginLeft: -850,
          marginTop: -750,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${tone.glowA} 0%, transparent 62%)`,
          opacity: 0.9 * ambient,
          filter: "blur(18px)",
          mixBlendMode: dark ? "screen" : "soft-light",
          transform: `translate(${Math.sin(f / 60) * 22}px, ${Math.cos(f / 74) * 16}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: `${coolAt[0] * 100}%`,
          top: `${coolAt[1] * 100}%`,
          width: 1600,
          height: 1400,
          marginLeft: -800,
          marginTop: -700,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${tone.glowB} 0%, transparent 64%)`,
          opacity: 0.85 * ambient,
          filter: "blur(22px)",
          mixBlendMode: dark ? "screen" : "soft-light",
          transform: `translate(${Math.cos(f / 68) * 20}px, ${Math.sin(f / 56) * 14}px)`,
        }}
      />
      {/* 桌面细纹：极细横线，向下渐隐 */}
      {lines ? (
        <AbsoluteFill
          style={{
            backgroundImage: `repeating-linear-gradient(0deg, ${grid} 0px, ${grid} 1px, transparent 1px, transparent 9px)`,
            maskImage: `linear-gradient(180deg, transparent ${floor === null ? 0 : (floor - 0.34) * 100}%, rgba(0,0,0,0.9) 100%)`,
            WebkitMaskImage: `linear-gradient(180deg, transparent ${floor === null ? 0 : (floor - 0.34) * 100}%, rgba(0,0,0,0.9) 100%)`,
            opacity: dark ? 0.7 : 0.5,
          }}
        />
      ) : null}
      {/* 桌面：floor 以下一层弱暖反光，物件不悬空 */}
      {floor !== null ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${floor * 100}%`,
            bottom: 0,
            background: dark
              ? "linear-gradient(180deg, rgba(120,82,48,0.16) 0%, rgba(60,40,24,0.07) 34%, rgba(0,0,0,0) 72%)"
              : "linear-gradient(180deg, rgba(255,252,244,0.55) 0%, rgba(220,205,180,0.20) 40%, rgba(0,0,0,0) 76%)",
          }}
        />
      ) : null}
      {/* 桌面边缘 */}
      {floor !== null ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${floor * 100}%`,
            height: 1.4,
            background: `linear-gradient(90deg, transparent 0%, ${tone.accent}66 30%, ${tone.accent2}55 70%, transparent 100%)`,
            opacity: 0.5,
          }}
        />
      ) : null}
      {/* 缓慢移动的光带：让每个镜头都有持续变化，避免画面静止 */}
      {(() => {
        const cyc = 210;
        const q = (f % cyc) / cyc;
        const pos = q * 190 - 45;
        const op = Math.sin(q * Math.PI) * (dark ? 0.105 : 0.085) * ambient;
        return (
          <AbsoluteFill
            style={{
              background: `linear-gradient(100deg, transparent ${pos - 26}%, ${dark ? "rgba(255,238,208,1)" : "rgba(255,255,255,1)"} ${pos}%, transparent ${pos + 26}%)`,
              opacity: op,
              mixBlendMode: dark ? "screen" : "soft-light",
            }}
          />
        );
      })()}
      {/* 窗格光：左上的斜窗影 */}
      {win ? (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(122deg, transparent 24%, ${dark ? "rgba(255,240,214,0.055)" : "rgba(255,255,255,0.5)"} 24.4%, transparent 25.2%),
              linear-gradient(122deg, transparent 40%, ${dark ? "rgba(255,240,214,0.04)" : "rgba(255,255,255,0.42)"} 40.4%, transparent 41.2%),
              linear-gradient(32deg, transparent 62%, ${dark ? "rgba(255,240,214,0.045)" : "rgba(255,255,255,0.44)"} 62.4%, transparent 63.2%)`,
            opacity: 0.8,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------- 1. 台历：一页被撕下 ---------------- */

const Ring: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g>
    <rect x={x - 7} y={y - 16} width={14} height={30} rx={7} fill="none" stroke={c} strokeWidth={1.6} opacity={0.7} />
    <circle cx={x} cy={y - 12} r={2.2} fill={c} opacity={0.8} />
  </g>
);

export const CalendarStand: React.FC<{
  t: SplitTone;
  x: number;
  y: number;
  w?: number;
  tear?: number; // 0–1 撕页进度
  leftDate?: string;
  rightDate?: string;
  note?: string;
}> = ({ t, x, y, w = 520, tear = 0, leftDate = "11.03", rightDate = "11.17", note = "决定 / 说出口" }) => {
  const f = useCurrentFrame();
  const h = w * 1.12;
  const hw = w / 2;
  const fly = tear;
  const ang = fly * 11;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* 阴影 */}
      <ellipse cx={w / 2} cy={h + 26} rx={w * 0.56} ry={18} fill="rgba(0,0,0,0.42)" />
      {/* 台历背板 */}
      <rect x={-14} y={-6} width={w + 28} height={h + 20} rx={10} fill="rgba(18,13,9,0.72)" stroke="rgba(255,220,175,0.18)" strokeWidth={1.6} />
      {/* 左页（被撕） */}
      <g opacity={1 - fly * 0.92} transform={`rotate(${-ang} ${hw * 0.5} ${h * 0.5}) translate(${-fly * 14} ${-fly * 10})`}>
        <rect x={0} y={0} width={hw - 4} height={h} rx={6} fill={t.light ? "#FBF5E7" : "rgba(240,232,216,0.94)"} />
        <rect x={0} y={0} width={hw - 4} height={h * 0.26} rx={6} fill={t.accent} opacity={0.85} />
        <text x={(hw - 4) / 2} y={h * 0.19} textAnchor="middle" fontFamily={FONT} fontSize={w * 0.075} fill="#1A130C" letterSpacing={2}>
          提分开
        </text>
        <text x={(hw - 4) / 2} y={h * 0.56} textAnchor="middle" fontFamily={MONO} fontSize={w * 0.15} fontWeight={700} fill="#2A2118">
          {leftDate}
        </text>
        <text x={(hw - 4) / 2} y={h * 0.68} textAnchor="middle" fontFamily={FONT} fontSize={w * 0.05} fill="#7A6A56">
          ta 决定的那天
        </text>
        {/* 撕裂缺口 */}
        <path
          d={`M 0 ${h * 0.78} L 18 ${h * 0.74} L 34 ${h * 0.8} L 52 ${h * 0.75} L 70 ${h * 0.81} L 86 ${h * 0.76} L 104 ${h * 0.82} L 120 ${h * 0.77} L 140 ${h * 0.83} L 160 ${h * 0.78}`}
          stroke="rgba(120,100,80,0.5)"
          strokeWidth={1.4}
          fill="none"
        />
      </g>
      {/* 右页 */}
      <rect x={hw + 2} y={0} width={hw - 4} height={h} rx={6} fill={t.light ? "#FFFFFF" : "rgba(244,238,226,0.96)"} />
      <rect x={hw + 2} y={0} width={hw - 4} height={h * 0.26} rx={6} fill={t.accent2} opacity={0.72} />
      <text x={hw + 2 + (hw - 4) / 2} y={h * 0.19} textAnchor="middle" fontFamily={FONT} fontSize={w * 0.075} fill="#111A22" letterSpacing={2}>
        被分开
      </text>
      <text x={hw + 2 + (hw - 4) / 2} y={h * 0.56} textAnchor="middle" fontFamily={MONO} fontSize={w * 0.15} fontWeight={700} fill="#1E2833">
        {rightDate}
      </text>
      <text x={hw + 2 + (hw - 4) / 2} y={h * 0.68} textAnchor="middle" fontFamily={FONT} fontSize={w * 0.05} fill="#5E6E80">
        ta 才知道的那天
      </text>
      {/* 书脊缝 */}
      <path d={`M ${hw} 6 L ${hw} ${h - 6}`} stroke="rgba(70,58,44,0.35)" strokeWidth={1.6} />
      {[0.2, 0.42, 0.64, 0.86].map((k) => (
        <React.Fragment key={k}>
          <Ring x={hw / 2} y={h * (k - 0.3)} c="rgba(230,214,190,0.6)" />
          <Ring x={hw + hw / 2} y={h * (k - 0.3)} c="rgba(230,214,190,0.6)" />
        </React.Fragment>
      ))}
      {/* 飘落的撕页 */}
      {fly > 0.02 ? (
        <g
          opacity={Math.min(1, fly * 2.4)}
          transform={`translate(${hw * 0.16 + fly * 90} ${h * 0.34 + fly * fly * 300}) rotate(${ang * 2.4})`}
        >
          <rect x={0} y={0} width={hw * 0.86} height={h * 0.42} rx={4} fill="rgba(238,230,214,0.9)" />
          <text x={hw * 0.43} y={h * 0.16} textAnchor="middle" fontFamily={FONT} fontSize={w * 0.045} fill="#6A5A46">
            我还以为
          </text>
          <text x={hw * 0.43} y={h * 0.26} textAnchor="middle" fontFamily={FONT} fontSize={w * 0.045} fill="#6A5A46">
            只是吵架
          </text>
        </g>
      ) : null}

    </g>
  );
};

/* ---------------- 2. 深夜书桌：台灯 / 信纸 / 纸团 ---------------- */

export const DeskLamp: React.FC<{ t: SplitTone; x: number; y: number; s?: number; on?: number }> = ({ t, x, y, s = 1, on = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* 底座 */}
    <ellipse cx={0} cy={0} rx={62} ry={13} fill="rgba(22,16,11,0.95)" stroke={t.accent} strokeWidth={2} />
    <ellipse cx={0} cy={-9} rx={38} ry={7} fill="none" stroke={t.accent} strokeWidth={1.2} opacity={0.45} />
    {/* 立杆：从底座向上、向右弯 */}
    <path d="M 0 -10 L 0 -176 C 0 -230 34 -250 84 -250" fill="none" stroke={t.accent} strokeWidth={3.2} opacity={0.9} strokeLinecap="round" />
    {/* 灯罩 */}
    <path d="M 38 -266 L 148 -266 L 194 -192 L -8 -192 Z" fill="rgba(52,37,22,0.98)" stroke={t.accent} strokeWidth={2.4} />
    <path d="M 44 -258 L 142 -258 L 178 -200 L 10 -200 Z" fill="rgba(255,206,150,0.16)" />
    <path d="M 12 -196 L 176 -196 L 168 -186 L 20 -186 Z" fill="rgba(255,224,170,0.55)" />
    <path d="M -8 -192 L 194 -192" stroke={t.accent} strokeWidth={3} opacity={0.9} />
    {/* 光锥 */}
    <path d="M -8 -192 L -128 46 L 314 46 L 194 -192 Z" fill={`url(#lampCone-${t.accent.slice(1)})`} opacity={0.6 * on} />
    <ellipse cx={93} cy={-192} rx={98} ry={9} fill={t.accent} opacity={0.3 * on} />
  </g>
);

export const LetterHand: React.FC<{ t: SplitTone; x: number; y: number; s?: number; p?: number }> = ({ t, x, y, s = 1, p = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-4)`} opacity={0.98}>
    <rect x={-18} y={-8} width={300} height={400} rx={4} fill="rgba(240,232,214,0.94)" stroke="rgba(120,100,76,0.30)" strokeWidth={1.4} transform="rotate(3)" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const wpx = i < 6 ? 236 - (i % 3) * 26 : 150;
      const shown = p * 8 > i ? 1 : Math.max(0, p * 8 - i);
      return <rect key={i} x={4} y={56 + i * 36} width={wpx * shown} height={2.4} rx={1.2} fill="rgba(70,58,44,0.42)" />;
    })}
    {/* 钢笔 */}
    <g transform="translate(210 300) rotate(38)">
      <rect x={0} y={0} width={9} height={190} rx={4} fill="rgba(28,22,17,0.92)" stroke="rgba(220,180,126,0.5)" strokeWidth={1.2} />
      <path d="M 0 190 L 4.5 214 L 9 190 Z" fill="rgba(228,196,142,0.85)" />
      <rect x={0} y={22} width={9} height={16} fill="rgba(220,176,120,0.55)" />
    </g>
  </g>
);

export const PaperBall: React.FC<{ t: SplitTone; x: number; y: number; r?: number; rot?: number; o?: number }> = ({
  t,
  x,
  y,
  r = 38,
  rot = 0,
  o = 1,
}) => {
  const pts = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const rr = r * (0.88 + ((i * 37) % 11) / 46);
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr * 0.94}`;
  }).join(" ");
  return (
    <g opacity={o} transform={`rotate(${rot} ${x} ${y})`}>
      <polygon points={pts} fill="rgba(226,218,202,0.9)" stroke="rgba(120,100,76,0.5)" strokeWidth={1.4} />
      <path
        d={`M ${x - r * 0.5} ${y - r * 0.2} L ${x + r * 0.2} ${y + r * 0.15} L ${x - r * 0.1} ${y + r * 0.55} M ${x + r * 0.1} ${y - r * 0.55} L ${x + r * 0.45} ${y - r * 0.05}`}
        stroke="rgba(140,120,96,0.55)"
        strokeWidth={1.3}
        fill="none"
      />
      <ellipse cx={x + r * 1.15} cy={y + r * 0.9} rx={r * 0.8} ry={r * 0.2} fill="rgba(0,0,0,0.22)" />
    </g>
  );
};

/* ---------------- 3. 走廊：两扇门 ---------------- */

export const Corridor: React.FC<{ t: SplitTone; cx?: number; cy?: number; open?: number; steps?: number }> = ({
  t,
  cx = 1280,
  cy = 480,
  open = 0,
  steps = 1,
}) => {
  const f = useCurrentFrame();
  const dw = 400;
  const dh = 720;
  const left = cx - dw / 2;
  const top = cy - dh / 2;
  const board = dw * (1 - open * 0.45);
  return (
    <g>
      {/* 地面线 */}
      <path d={`M 0 ${top + dh + 30} L 1920 ${top + dh + 30}`} stroke={t.accent2} strokeWidth={1.2} opacity={0.16} />
      {/* 门框 */}
      <rect x={left - 30} y={top - 30} width={dw + 60} height={dh + 30} fill="rgba(12,10,8,0.94)" stroke={t.accent} strokeWidth={2.4} />
      <rect x={left - 14} y={top - 14} width={dw + 28} height={dh + 14} fill="none" stroke={t.accent} strokeWidth={1} opacity={0.4} />
      {/* 门洞里的光 */}
      <rect x={left} y={top} width={dw} height={dh} fill={`url(#doorGlow-${t.accent.slice(1)})`} opacity={0.5 + open * 0.35} />
      {/* 门板：铰链在左，向内打开 */}
      <path
        d={`M ${left} ${top} L ${left + board} ${top + dh * 0.02} L ${left + board} ${top + dh * 0.98} L ${left} ${top + dh} Z`}
        fill="rgba(19,14,10,0.97)"
        stroke={t.accent}
        strokeWidth={2}
      />
      {/* 门板嵌框 */}
      <path
        d={`M ${left + board * 0.16} ${top + dh * 0.12} L ${left + board * 0.84} ${top + dh * 0.14} L ${left + board * 0.84} ${top + dh * 0.5} L ${left + board * 0.16} ${top + dh * 0.48} Z`}
        fill="none"
        stroke={t.accent}
        strokeWidth={1.1}
        opacity={0.3}
      />
      <path
        d={`M ${left + board * 0.16} ${top + dh * 0.56} L ${left + board * 0.84} ${top + dh * 0.58} L ${left + board * 0.84} ${top + dh * 0.9} L ${left + board * 0.16} ${top + dh * 0.88} Z`}
        fill="none"
        stroke={t.accent}
        strokeWidth={1.1}
        opacity={0.3}
      />
      {/* 把手 */}
      <circle cx={left + board * 0.86} cy={top + dh * 0.52} r={9} fill="none" stroke={t.accent} strokeWidth={2.2} opacity={0.85} />
      {/* 门框右侧漏出的光带 */}
      <path d={`M ${left + dw} ${top} L ${left + dw + 26} ${top - 10} L ${left + dw + 26} ${top + dh + 10} L ${left + dw} ${top + dh} Z`} fill={t.accent} opacity={0.08 + open * 0.08} />
      {/* 光在地面的投影 */}
      <path d={`M ${left} ${top + dh + 30} L ${left + dw} ${top + dh + 30} L ${left + dw + 180} ${top + dh + 220} L ${left - 120} ${top + dh + 220} Z`} fill={t.accent} opacity={0.05} />
      <ellipse cx={cx} cy={cy} rx={200} ry={300} fill={t.accent} opacity={0.04 + Math.sin(f / 30) * 0.01} />
    </g>
  );
};

/* ---------------- 4. 两只钟 ---------------- */

export const ClockFace: React.FC<{
  t: SplitTone;
  x: number;
  y: number;
  r: number;
  hh: number;
  mm: number;
  stopped?: boolean;
  label?: string;
  labelColor?: string;
}> = ({ t, x, y, r, hh, mm, stopped = false, label = "", labelColor }) => {
  const f = useCurrentFrame();
  const tick = stopped ? 0 : Math.floor(f / 30);
  const mmA = ((mm + tick) % 60) * 6;
  const hhA = ((hh + (mm + tick) / 60) % 12) * 30;
  const c = stopped ? t.accent2 : t.accent;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 12} fill="rgba(0,0,0,0.30)" />
      <circle r={r} fill={t.light ? "rgba(252,248,238,0.96)" : "rgba(20,16,12,0.94)"} stroke={c} strokeWidth={2.4} />
      <circle r={r - 8} fill="none" stroke={c} strokeWidth={1} opacity={0.35} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const L = i % 3 === 0 ? 18 : 10;
        return (
          <line
            key={i}
            x1={Math.cos(a) * (r - 14)}
            y1={Math.sin(a) * (r - 14)}
            x2={Math.cos(a) * (r - 14 - L)}
            y2={Math.sin(a) * (r - 14 - L)}
            stroke={t.dim}
            strokeWidth={i % 3 === 0 ? 2.2 : 1.2}
            opacity={0.8}
          />
        );
      })}
      {/* 时针 */}
      <line
        x1={0}
        y1={0}
        x2={Math.cos((hhA - 90) * (Math.PI / 180)) * r * 0.52}
        y2={Math.sin((hhA - 90) * (Math.PI / 180)) * r * 0.52}
        stroke={t.ink}
        strokeWidth={5}
        strokeLinecap="round"
      />
      {/* 分针 */}
      <line
        x1={0}
        y1={0}
        x2={Math.cos((mmA - 90) * (Math.PI / 180)) * r * 0.78}
        y2={Math.sin((mmA - 90) * (Math.PI / 180)) * r * 0.78}
        stroke={c}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle r={7} fill={c} />
      {stopped ? <circle r={r + 24} fill="none" stroke={t.accent2} strokeWidth={1.2} opacity={0.4} strokeDasharray="6 8" /> : null}
      {label ? (
        <text y={r + 58} textAnchor="middle" fontFamily={FONT} fontSize={24} fill={labelColor ?? t.dim} letterSpacing={2}>
          {label}
        </text>
      ) : null}
    </g>
  );
};

/* ---------------- 5. 天平 ---------------- */

export const BalanceScale: React.FC<{
  t: SplitTone;
  x: number;
  y: number;
  s?: number;
  /** -1..1：左沉为负 */
  tilt?: number;
  leftLabel?: string;
  rightLabel?: string;
}> = ({ t, x, y, s = 1, tilt = -0.34, leftLabel = "2.88", rightLabel = "2.36" }) => {
  const f = useCurrentFrame();
  const w = 780;
  const hw = w / 2;
  const ang = tilt * 12 + Math.sin(f / 40) * 0.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* 底座 */}
      <path d="M -190 300 L 190 300 L 150 268 L -150 268 Z" fill="rgba(24,18,13,0.94)" stroke={t.accent} strokeWidth={1.8} opacity={0.9} />
      <rect x={-150} y={258} width={300} height={12} fill="rgba(24,18,13,0.9)" stroke={t.accent} strokeWidth={1.2} opacity={0.6} />
      {/* 立柱 */}
      <rect x={-9} y={-210} width={18} height={480} fill="rgba(30,23,16,0.96)" stroke={t.accent} strokeWidth={1.6} />
      <circle cx={0} cy={-218} r={16} fill="none" stroke={t.accent} strokeWidth={2.2} />
      <circle cx={0} cy={-218} r={5} fill={t.accent} />
      {/* 横梁 */}
      <g transform={`rotate(${ang} 0 -218)`}>
        <rect x={-hw} y={-226} width={w} height={14} rx={7} fill="rgba(34,26,18,0.96)" stroke={t.accent} strokeWidth={1.8} />
        <circle cx={-hw} cy={-219} r={7} fill={t.accent} />
        <circle cx={hw} cy={-219} r={7} fill={t.accent} />
        {/* 吊链与托盘 */}
        {[-hw, hw].map((hx, i) => (
          <g key={i}>
            <path d={`M ${hx - 62} ${-219} L ${hx} 40 M ${hx + 62} ${-219} L ${hx} 40`} stroke={t.accent} strokeWidth={1.5} opacity={0.6} />
            <ellipse cx={hx} cy={44} rx={96} ry={18} fill="rgba(240,232,214,0.08)" stroke={t.accent} strokeWidth={2} />
            <ellipse cx={hx} cy={38} rx={96} ry={16} fill="none" stroke={t.accent} strokeWidth={1.2} opacity={0.5} />
            <text
              x={hx}
              y={-6}
              textAnchor="middle"
              fontFamily={MONO}
              fontSize={84}
              fontWeight={700}
              fill={i === 0 ? t.accent2 : t.accent}
              opacity={0.95}
            >
              {i === 0 ? leftLabel : rightLabel}
            </text>
          </g>
        ))}
      </g>
    </g>
  );
};

/* ---------------- 6. 裂镜 ---------------- */

export const CrackedMirror: React.FC<{
  t: SplitTone;
  x: number;
  y: number;
  w?: number;
  h?: number;
  crack?: number; // 0–1
}> = ({ t, x, y, w = 420, h = 560, crack = 1 }) => {
  const f = useCurrentFrame();
  const hw = w / 2;
  const hh = h / 2;
  // 主裂：从撞击点向四角分叉
  const mains = [
    `M ${hw * 0.06} ${hh * 0.02} L ${-hw * 0.3} ${-hh * 0.42} L ${-hw * 0.72} ${-hh * 0.78} L ${-hw * 0.9} ${-hh * 0.94}`,
    `M ${hw * 0.06} ${hh * 0.02} L ${hw * 0.42} ${-hh * 0.34} L ${hw * 0.7} ${-hh * 0.62} L ${hw * 0.88} ${-hh * 0.92}`,
    `M ${hw * 0.06} ${hh * 0.02} L ${hw * 0.44} ${hh * 0.5} L ${hw * 0.66} ${hh * 0.88} L ${hw * 0.78} ${hh * 0.98}`,
    `M ${hw * 0.06} ${hh * 0.02} L ${-hw * 0.34} ${hh * 0.4} L ${-hw * 0.66} ${hh * 0.66} L ${-hw * 0.86} ${hh * 0.9}`,
    `M ${hw * 0.06} ${hh * 0.02} L ${hw * 0.1} ${-hh * 0.52} L ${hw * 0.02} ${-hh * 0.9}`,
    `M ${hw * 0.06} ${hh * 0.02} L ${-hw * 0.12} ${hh * 0.6} L ${-hw * 0.2} ${hh * 0.94}`,
  ];
  // 二级分叉
  const branches = [
    `M ${-hw * 0.3} ${-hh * 0.42} L ${-hw * 0.5} ${-hh * 0.36} L ${-hw * 0.62} ${-hh * 0.56}`,
    `M ${hw * 0.42} ${-hh * 0.34} L ${hw * 0.36} ${-hh * 0.62} L ${hw * 0.5} ${-hh * 0.78}`,
    `M ${hw * 0.44} ${hh * 0.5} L ${hw * 0.22} ${hh * 0.56} L ${hw * 0.14} ${hh * 0.74}`,
    `M ${-hw * 0.34} ${hh * 0.4} L ${-hw * 0.18} ${hh * 0.24} L ${-hw * 0.26} ${hh * 0.06}`,
    `M ${-hw * 0.72} ${-hh * 0.78} L ${-hw * 0.86} ${-hh * 0.6}`,
    `M ${hw * 0.7} ${-hh * 0.62} L ${hw * 0.86} ${-hh * 0.52}`,
  ];
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* 镜框 */}
      <rect x={-hw - 18} y={-hh - 18} width={w + 36} height={h + 36} rx={6} fill="rgba(26,20,14,0.96)" stroke={t.accent} strokeWidth={2.4} />
      <rect x={-hw - 6} y={-hh - 6} width={w + 12} height={h + 12} rx={3} fill={`url(#mirrorGrad-${t.accent2.slice(1)})`} opacity={0.92} />
      {/* 镜中人影：比镜面亮一点，才看得见 */}
      <g opacity={0.62}>
        <ellipse cx={0} cy={-hh * 0.16} rx={hw * 0.22} ry={hh * 0.19} fill="rgba(196,214,236,0.22)" />
        <path
          d={`M ${-hw * 0.44} ${hh} C ${-hw * 0.42} ${hh * 0.28} ${-hw * 0.2} ${hh * 0.1} 0 ${hh * 0.1} C ${hw * 0.2} ${hh * 0.1} ${hw * 0.42} ${hh * 0.28} ${hw * 0.44} ${hh} Z`}
          fill="rgba(196,214,236,0.16)"
        />
        <path
          d={`M ${-hw * 0.44} ${hh} C ${-hw * 0.42} ${hh * 0.28} ${-hw * 0.2} ${hh * 0.1} 0 ${hh * 0.1} C ${hw * 0.2} ${hh * 0.1} ${hw * 0.42} ${hh * 0.28} ${hw * 0.44} ${hh}`}
          fill="none"
          stroke="rgba(210,228,246,0.30)"
          strokeWidth={1.6}
        />
      </g>
      {/* 主裂 */}
      {mains.map((d, i) => {
        const p = Math.max(0, Math.min(1, crack * 1.35 - i * 0.05));
        if (p <= 0) return null;
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke="rgba(240,248,255,0.9)"
            strokeWidth={1.7}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - p}
            style={{ filter: "drop-shadow(0 0 5px rgba(190,225,255,0.55))" }}
          />
        );
      })}
      {/* 分叉 */}
      {branches.map((d, i) => {
        const p = Math.max(0, Math.min(1, (crack - 0.35) * 2.2 - i * 0.08));
        if (p <= 0) return null;
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke="rgba(226,240,252,0.7)"
            strokeWidth={1.15}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - p}
          />
        );
      })}
      {/* 撞击点 */}
      <circle cx={hw * 0.06} cy={hh * 0.02} r={4 + Math.sin(f / 24) * 1} fill="rgba(244,250,255,0.9)" opacity={crack} />
      <circle cx={hw * 0.06} cy={hh * 0.02} r={16} fill="rgba(200,230,255,0.18)" opacity={crack} />
      {/* 碎片反光 */}
      <path d={`M ${-hw * 0.08} ${hh * 0.1} L ${hw * 0.34} ${hh * 0.3} L ${hw * 0.2} ${hh * 0.58} Z`} fill="rgba(240,250,255,0.08)" opacity={crack} />
      <path d={`M ${-hw * 0.6} ${-hh * 0.24} L ${-hw * 0.3} ${-hh * 0.44} L ${-hw * 0.42} ${-hh * 0.08} Z`} fill="rgba(240,250,255,0.07)" opacity={crack} />
      <ellipse cx={0} cy={0} rx={hw * 1.1} ry={hh * 1.1} fill={t.accent2} opacity={0.03 + Math.sin(f / 30) * 0.012} />
    </g>
  );
};

/* ---------------- 7. 照片墙 ---------------- */

export const PhotoWall: React.FC<{
  t: SplitTone;
  x: number;
  y: number;
  s?: number;
  /** 每格：0 空位 / 1 双人 / 2 单人 */
  cells?: number[];
  removeAt?: number;
  removeP?: number;
}> = ({ t, x, y, s = 1, cells = [1, 1, 2, 1, 0, 2, 1, 1, 2], removeAt = 4, removeP = 0 }) => {
  const cols = 3;
  const cw = 168;
  const ch = 200;
  const gap = 26;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {cells.map((kind, i) => {
        const cx = (i % cols) * (cw + gap);
        const cy = Math.floor(i / cols) * (ch + gap);
        const isRemove = i === removeAt;
        const vanish = isRemove ? removeP : 0;
        const rot = ((i * 7) % 5) - 2;
        if (kind === 0 || (isRemove && vanish > 0.6)) {
          return (
            <g key={i} opacity={isRemove ? Math.min(1, vanish * 1.6) : 0.55}>
              <rect x={cx} y={cy} width={cw} height={ch} fill="none" stroke={t.dim} strokeWidth={1.2} strokeDasharray="5 7" opacity={0.5} />
              <path d={`M ${cx + 40} ${cy + 40} L ${cx + cw - 40} ${cy + ch - 40} M ${cx + cw - 40} ${cy + 40} L ${cx + 40} ${cy + ch - 40}`} stroke={t.dim} strokeWidth={1} opacity={0.18} />
            </g>
          );
        }
        const lift = isRemove ? -vanish * 70 : 0;
        const fade = isRemove ? 1 - vanish * 0.9 : 1;
        return (
          <g key={i} transform={`translate(${cx + cw / 2} ${cy + ch / 2 + lift}) rotate(${rot + (isRemove ? vanish * 8 : 0)}) translate(${-cw / 2} ${-ch / 2})`} opacity={fade}>
            <rect x={-8} y={-8} width={cw + 16} height={ch + 16} rx={3} fill="rgba(238,230,214,0.94)" stroke="rgba(90,74,56,0.35)" strokeWidth={1} />
            <rect x={0} y={0} width={cw} height={ch} fill="rgba(30,34,40,0.9)" />
            {kind === 1 ? (
              <>
                <ellipse cx={cw * 0.36} cy={ch * 0.44} rx={cw * 0.11} ry={ch * 0.1} fill="rgba(200,214,228,0.5)" />
                <path d={`M ${cw * 0.18} ${ch} C ${cw * 0.2} ${ch * 0.64} ${cw * 0.3} ${ch * 0.56} ${cw * 0.36} ${ch * 0.56} C ${cw * 0.42} ${ch * 0.56} ${cw * 0.52} ${ch * 0.64} ${cw * 0.54} ${ch} Z`} fill="rgba(200,214,228,0.4)" />
                <ellipse cx={cw * 0.66} cy={ch * 0.42} rx={cw * 0.11} ry={ch * 0.1} fill={t.accent} opacity={0.55} />
                <path d={`M ${cw * 0.48} ${ch} C ${cw * 0.5} ${ch * 0.62} ${cw * 0.6} ${ch * 0.54} ${cw * 0.66} ${ch * 0.54} C ${cw * 0.72} ${ch * 0.54} ${cw * 0.82} ${ch * 0.62} ${cw * 0.84} ${ch} Z`} fill={t.accent} opacity={0.45} />
              </>
            ) : (
              <>
                <ellipse cx={cw * 0.5} cy={ch * 0.42} rx={cw * 0.13} ry={ch * 0.11} fill="rgba(200,214,228,0.45)" />
                <path d={`M ${cw * 0.26} ${ch} C ${cw * 0.28} ${ch * 0.62} ${cw * 0.4} ${ch * 0.54} ${cw * 0.5} ${ch * 0.54} C ${cw * 0.6} ${ch * 0.54} ${cw * 0.72} ${ch * 0.62} ${cw * 0.74} ${ch} Z`} fill="rgba(200,214,228,0.36)" />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};

/* ---------------- 8. 未断的线 ---------------- */

export const ThreadRows: React.FC<{
  t: SplitTone;
  x: number;
  y: number;
  w?: number;
  p?: number;
  sag?: number;
  years?: string[];
}> = ({ t, x, y, w = 1400, p = 1, sag = 90, years = ["0", "1 年", "2 年", "3 年", "4 年", "5 年"] }) => {
  const f = useCurrentFrame();
  const ctrlY = sag * 2;
  const pos = (q: number) => ({ px: q * w, py: 4 * sag * q * (1 - q) + 6 * q * q });
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* 刻度柱 */}
      {years.map((lb, i) => {
        const cx = (i / (years.length - 1)) * w;
        const on = Math.max(0, Math.min(1, p * years.length - i));
        return (
          <g key={i} opacity={on}>
            <line x1={cx} y1={-70} x2={cx} y2={190} stroke={t.dim} strokeWidth={1.1} opacity={0.28} />
            <line x1={cx - 11} y1={190} x2={cx + 11} y2={190} stroke={t.dim} strokeWidth={1.3} opacity={0.45} />
            <text x={cx} y={222} textAnchor="middle" fontFamily={MONO} fontSize={16} fill={t.dim} letterSpacing={1}>
              {lb}
            </text>
          </g>
        );
      })}
      {/* 未断的线：从左侧结点垂下再牵到右端 */}
      <path
        d={`M 0 0 Q ${w / 2} ${ctrlY} ${w} 6`}
        fill="none"
        stroke={`url(#threadGrad-${t.accent2.slice(1)})`}
        strokeWidth={2.6}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
      {/* 光点沿线下行 */}
      {[0, 1].map((k) => {
        const q = ((f / 100 + k * 0.5) % 1) * p;
        const pt = pos(q);
        return <circle key={k} cx={pt.px} cy={pt.py} r={4.4} fill={t.accent} opacity={0.85 * Math.sin(Math.PI * q)} />;
      })}
      {/* 左端：系着的结 */}
      <circle cx={0} cy={0} r={10} fill="none" stroke={t.accent} strokeWidth={2.2} opacity={p} />
      <circle cx={0} cy={0} r={3.6} fill={t.accent} opacity={p} />
      <path d={`M -14 -6 C -22 4 -20 16 -8 18`} fill="none" stroke={t.accent} strokeWidth={2} opacity={p * 0.8} strokeLinecap="round" />
      {/* 右端：还未断的线头 */}
      <path d={`M ${w} 6 L ${w + 40} -16`} stroke={t.accent2} strokeWidth={2.2} opacity={p} strokeLinecap="round" />
      <circle cx={w + 40} cy={-16} r={3.4} fill={t.accent2} opacity={p} />
    </g>
  );
};

/* ---------------- 9. 抽屉 ---------------- */

export const DrawerOpen: React.FC<{ t: SplitTone; x: number; y: number; s?: number; open?: number }> = ({ t, x, y, s = 1, open = 1 }) => {
  const o = open;
  const frontY = 150 + o * 64;
  const backY = frontY - 96 * o;
  const panelH = 92;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* 柜体 */}
      <rect x={-300} y={-120} width={600} height={380} rx={4} fill="rgba(26,19,13,0.97)" stroke={t.accent} strokeWidth={2} />
      {/* 台面：比柜体略宽，有厚度 */}
      <path d="M -326 -146 L 326 -146 L 300 -118 L -300 -118 Z" fill="rgba(40,29,19,0.98)" stroke={t.accent} strokeWidth={2} />
      <path d="M -326 -146 L 300 -118" stroke="rgba(255,220,170,0.14)" strokeWidth={1.2} />
      {/* 柜脚 */}
      <path d="M -282 260 L -292 306 M 282 260 L 292 306" stroke={t.accent} strokeWidth={7} strokeLinecap="round" opacity={0.85} />

      {/* 上格抽屉（关着） */}
      <rect x={-284} y={-102} width={568} height={104} rx={3} fill="rgba(20,15,10,0.96)" stroke="rgba(220,176,120,0.30)" strokeWidth={1.4} />
      <rect x={-46} y={-56} width={92} height={10} rx={5} fill={t.accent} opacity={0.42} />

      {/* 下格：拉开的抽屉 */}
      {/* 抽屉内部（梯形开口，后窄前宽） */}
      <path
        d={`M -286 ${frontY} L 286 ${frontY} L 256 ${backY} L -256 ${backY} Z`}
        fill="rgba(8,6,4,0.98)"
        stroke="rgba(220,176,120,0.22)"
        strokeWidth={1.2}
      />
      {/* 内部背光 */}
      <path
        d={`M -256 ${backY} L 256 ${backY} L 240 ${backY + 26} L -240 ${backY + 26} Z`}
        fill={t.accent}
        opacity={0.06}
      />
      {/* 左右侧壁厚度 */}
      <path d={`M -286 ${frontY} L -256 ${backY} L -256 ${backY + 18} L -286 ${frontY + 12} Z`} fill="rgba(50,37,24,0.95)" stroke="rgba(220,176,120,0.18)" strokeWidth={1} />
      <path d={`M 286 ${frontY} L 256 ${backY} L 256 ${backY + 18} L 286 ${frontY + 12} Z`} fill="rgba(50,37,24,0.95)" stroke="rgba(220,176,120,0.18)" strokeWidth={1} />

      {/* 抽屉里的东西 */}
      <g>
        {/* 围巾：搭在抽屉里的一段织物 */}
        <path
          d={`M -214 ${backY + 34} C -150 ${backY + 58} -120 ${frontY - 6} -74 ${frontY - 14} C -34 ${frontY - 20} -10 ${backY + 44} 34 ${backY + 40} C 86 ${backY + 34} 122 ${frontY - 18} 186 ${frontY - 26}`}
          fill="none"
          stroke={t.accent2}
          strokeWidth={19}
          strokeLinecap="round"
          opacity={0.42}
        />
        <path
          d={`M -214 ${backY + 34} C -150 ${backY + 58} -120 ${frontY - 6} -74 ${frontY - 14} C -34 ${frontY - 20} -10 ${backY + 44} 34 ${backY + 40} C 86 ${backY + 34} 122 ${frontY - 18} 186 ${frontY - 26}`}
          fill="none"
          stroke="rgba(238,246,255,0.20)"
          strokeWidth={1.3}
          strokeDasharray="3 9"
        />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${178 + i * 5} ${frontY - 32 + i * 4} L ${192 + i * 9} ${frontY + 6 + i * 3}`} stroke={t.accent2} strokeWidth={3} opacity={0.4} strokeLinecap="round" />
        ))}
        {/* 钥匙 */}
        <g transform={`translate(78 ${backY + 46}) rotate(-14)`}>
          <circle r={13} fill="none" stroke={t.accent} strokeWidth={3} />
          <rect x={12} y={-3.2} width={60} height={6.4} rx={2} fill={t.accent} />
          <rect x={46} y={3} width={5.4} height={14} fill={t.accent} />
          <rect x={58} y={3} width={5.4} height={11} fill={t.accent} />
        </g>
        {/* 电影票 */}
        <g transform={`translate(-206 ${frontY - 34}) rotate(6)`}>
          <rect width={104} height={44} rx={3} fill="rgba(234,222,198,0.92)" />
          <path d="M 72 0 L 72 44" stroke="rgba(90,74,56,0.4)" strokeWidth={1} strokeDasharray="4 4" />
          <rect x={9} y={11} width={54} height={2.6} fill="rgba(90,74,56,0.45)" />
          <rect x={9} y={23} width={42} height={2.6} fill="rgba(90,74,56,0.3)" />
        </g>
      </g>

      {/* 抽屉面板（正面） */}
      <rect x={-300} y={frontY} width={600} height={panelH} rx={3} fill="rgba(46,34,22,0.99)" stroke={t.accent} strokeWidth={2.2} />
      <rect x={-286} y={frontY + 12} width={572} height={panelH - 24} rx={2} fill="none" stroke="rgba(255,220,170,0.10)" strokeWidth={1.2} />
      <rect x={-46} y={frontY + 40} width={92} height={11} rx={5.5} fill={t.accent} opacity={0.55} />
      {/* 面板落在柜体上的阴影 */}
      <path d={`M -300 ${frontY + panelH} L 300 ${frontY + panelH} L 300 ${frontY + panelH + 12} L -300 ${frontY + panelH + 12} Z`} fill="rgba(0,0,0,0.35)" opacity={o} />

      <ellipse cx={0} cy={frontY + panelH + 30} rx={300} ry={26} fill={t.accent} opacity={0.04 + Math.sin(useCurrentFrame() / 22) * 0.02} />
    </g>
  );
};

/* ---------------- 10. 两把椅子 ---------------- */

export const TwoChairs: React.FC<{
  t: SplitTone;
  x: number;
  y: number;
  s?: number;
  empty?: boolean;
  fade?: number;
}> = ({ t, x, y, s = 1, empty = true, fade = 0 }) => {
  const chair = (dx: number, warm: boolean, tilt = 0) => {
    const c = warm ? t.accent : t.accent2;
    return (
      <g transform={`translate(${dx} 0) rotate(${tilt} 0 30)`}>
        {/* 椅背板 */}
        <path d="M -46 -286 L 46 -286 L 46 -158 L -46 -158 Z" fill="rgba(40,30,20,0.94)" stroke={c} strokeWidth={2.4} />
        <rect x={-31} y={-272} width={62} height={26} fill="rgba(10,8,6,0.5)" />
        <rect x={-31} y={-232} width={62} height={26} fill="rgba(10,8,6,0.5)" />
        <rect x={-31} y={-192} width={62} height={26} fill="rgba(10,8,6,0.5)" />
        {/* 座面 */}
        <path d="M -100 -158 L 100 -158 L 84 -196 L -84 -196 Z" fill="rgba(46,34,22,0.96)" stroke={c} strokeWidth={2.4} />
        <path d="M -100 -158 L 100 -158" stroke={c} strokeWidth={1.4} opacity={0.5} />
        {warm ? <ellipse cx={0} cy={-166} rx={68} ry={9} fill={t.accent} opacity={0.14} /> : null}
        {/* 腿 */}
        <path d="M -84 -158 L -92 22 M 84 -158 L 92 22" stroke={c} strokeWidth={6} strokeLinecap="round" />
        <path d="M -62 -196 L -68 10 M 62 -196 L 68 10" stroke={c} strokeWidth={4.4} opacity={0.7} strokeLinecap="round" />
        <ellipse cx={0} cy={26} rx={108} ry={13} fill="rgba(0,0,0,0.30)" />
      </g>
    );
  };
  const f = useCurrentFrame();
  const breathe = Math.sin(f / 28) * 2.6;
  return (
    <g transform={`translate(${x} ${y + breathe}) scale(${s})`}>
      {chair(-170, true)}
      <g opacity={(empty ? 0.55 : 1) * (1 - fade * 0.18)}>{chair(empty ? 186 : 170, !empty, empty ? 7 + Math.sin(f / 31) * 1.6 : 0)}</g>
      {empty ? <ellipse cx={230} cy={-150} rx={70} ry={9} fill={t.accent} opacity={0.05} /> : null}
    </g>
  );
};

/* ---------------- 11. 门把手 ---------------- */

export const DoorHandle: React.FC<{ t: SplitTone; x: number; y: number; s?: number; hand?: number }> = ({ t, x, y, s = 1, hand = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* 门板 */}
    <rect x={-360} y={-460} width={720} height={920} rx={6} fill="rgba(22,16,11,0.98)" stroke={t.accent} strokeWidth={2.2} opacity={0.97} />
    {/* 木纹 */}
    <g opacity={0.10}>
      {[-260, -90, 90, 260].map((xx) => (
        <path key={xx} d={`M ${xx} -450 C ${xx + 8} -200 ${xx - 8} 200 ${xx + 4} 450`} stroke={t.accent} strokeWidth={2} fill="none" />
      ))}
    </g>
    {/* 门板嵌框 */}
    <rect x={-320} y={-420} width={280} height={380} rx={2} fill="none" stroke="rgba(220,176,120,0.18)" strokeWidth={1.4} />
    <rect x={-320} y={-20} width={280} height={380} rx={2} fill="none" stroke="rgba(220,176,120,0.18)" strokeWidth={1.4} />
    <rect x={30} y={-420} width={280} height={380} rx={2} fill="none" stroke="rgba(220,176,120,0.18)" strokeWidth={1.4} />
    <rect x={30} y={-20} width={280} height={380} rx={2} fill="none" stroke="rgba(220,176,120,0.18)" strokeWidth={1.4} />
    {/* 门缝：没关严，光从左侧漏进来 */}
    <rect x={-364} y={-460} width={16} height={920} fill={t.accent} opacity={0.65 * hand} />
    <rect x={-348} y={-460} width={64} height={920} fill={`url(#doorGlow-${t.accent.slice(1)})`} opacity={0.55 * hand} />
    {/* 把手 */}
    <circle cx={-236} cy={20} r={26} fill="rgba(26,19,13,1)" stroke={t.accent} strokeWidth={2.6} />
    <rect x={-236} y={-7} width={140} height={24} rx={12} fill="rgba(30,22,15,0.98)" stroke={t.accent} strokeWidth={2.2} />
    <circle cx={-236} cy={20} r={7} fill={t.accent} opacity={0.7} />
    <path d="M -252 -14 L -252 54" stroke="rgba(255,220,170,0.16)" strokeWidth={3} />
    {/* 把手周围的暖光散射 */}
    <ellipse cx={-150} cy={10} rx={190} ry={110} fill={`url(#doorGlow-${t.accent.slice(1)})`} opacity={0.16 * hand} />
  </g>
);

/* ---------------- 12. 断线风筝 ---------------- */

export const BrokenKite: React.FC<{ t: SplitTone; x: number; y: number; s?: number; fall?: number }> = ({ t, x, y, s = 1, fall = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y + fall * 40}) scale(${s})`}>
      {/* 电线杆 */}
      <path d="M -320 -300 L -320 420" stroke="rgba(150,166,184,0.42)" strokeWidth={7} />
      <path d="M -410 -232 L -230 -232 M -396 -178 L -244 -178" stroke="rgba(150,166,184,0.42)" strokeWidth={5} />
      <path d="M -410 -232 C -400 -226 -390 -226 -380 -232" stroke="rgba(150,166,184,0.3)" strokeWidth={2} fill="none" />
      {/* 挂住的风筝 */}
      <g transform={`translate(-330 -180) rotate(${18 + Math.sin(f / 34) * 4})`}>
        <path d="M 0 -110 L 92 0 L 0 120 L -92 0 Z" fill="rgba(226,152,88,0.16)" stroke={t.accent} strokeWidth={2.4} />
        <path d="M 0 -110 L 0 120 M -92 0 L 92 0" stroke={t.accent} strokeWidth={1.3} opacity={0.6} />
        <path d="M 0 120 L -18 176 M 0 120 L 18 176" stroke={t.accent} strokeWidth={1.6} opacity={0.7} />
      </g>
      {/* 断掉的线 */}
      <path d={`M -296 -132 C -220 -90 -160 -40 -60 ${60 + fall * 30}`} stroke="rgba(214,222,232,0.5)" strokeWidth={1.8} fill="none" strokeDasharray="10 8" />
      <path d={`M 210 ${240 + fall * 60} C 300 ${300} 380 ${330} 470 ${340 + fall * 40}`} stroke="rgba(214,222,232,0.34)" strokeWidth={1.6} fill="none" strokeDasharray="10 8" />
      {/* 飘落的余线 */}
      <circle cx={470} cy={340 + fall * 40} r={3.4} fill="rgba(214,222,232,0.5)" />
    </g>
  );
};

/* ---------------- 13. 伞 ---------------- */

export const Umbrella: React.FC<{
  t: SplitTone;
  x: number;
  y: number;
  s?: number;
  open?: boolean;
  rot?: number;
  accent?: boolean;
}> = ({ t, x, y, s = 1, open = true, rot = 0, accent = true }) => {
  const c = accent ? t.accent : t.accent2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      {open ? (
        <>
          {/* 伞面：八瓣弧 */}
          <path
            d="M -200 0 C -178 -116 -98 -188 0 -188 C 98 -188 178 -116 200 0
               Q 150 -26 100 0 Q 50 -30 0 0 Q -50 -30 -100 0 Q -150 -26 -200 0 Z"
            fill="rgba(20,16,12,0.88)"
            stroke={c}
            strokeWidth={2.6}
          />
          {/* 伞骨 */}
          {[-150, -100, -50, 0, 50, 100, 150].map((a) => (
            <path key={a} d={`M 0 -188 L ${a * 1.3} -4`} stroke={c} strokeWidth={1.1} opacity={0.4} fill="none" />
          ))}
          {/* 顶部尖 */}
          <path d="M 0 -188 L 0 -216" stroke={c} strokeWidth={3} strokeLinecap="round" />
          {/* 中轴 + 手柄 */}
          <path d="M 0 -188 L 0 246" stroke={c} strokeWidth={3.4} strokeLinecap="round" />
          <path d="M 0 246 C 0 274 26 278 34 258" fill="none" stroke={c} strokeWidth={3.4} strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* 收拢的伞面 */}
          <path d="M -32 -128 C -36 -40 -24 56 -14 124 L 14 124 C 24 56 36 -40 32 -128 Z" fill="rgba(20,16,12,0.9)" stroke={c} strokeWidth={2.2} />
          <path d="M -32 -128 L 32 -128" stroke={c} strokeWidth={2.2} />
          <path d="M -17 -118 C -22 -40 -12 40 -5 118 M 17 -118 C 22 -40 12 40 5 118" stroke={c} strokeWidth={1} opacity={0.4} fill="none" />
          {/* 顶部尖 */}
          <path d="M 0 -128 L 0 -206" stroke={c} strokeWidth={3} strokeLinecap="round" />
          {/* 手柄 */}
          <path d="M 0 124 L 0 160 C 0 186 24 190 31 170" fill="none" stroke={c} strokeWidth={3.2} strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

export const Rain: React.FC<{
  t: SplitTone;
  n?: number;
  from?: number;
  to?: number;
  speed?: number;
  o?: number;
  len?: number;
  width?: number;
  bright?: boolean;
}> = ({ t, n = 60, from = -100, to = 1180, speed = 14, o = 0.34, len = 34, width = 1.1, bright = false }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const seed = (i * 97 + 13) % 1000;
        const x = (seed * 1.937) % 1980 - 40;
        const y0 = ((seed * 7 + f * speed) % (to - from)) + from;
        const L = len + (seed % Math.max(4, Math.round(len * 0.8)));
        const w = width * (0.6 + (seed % 11) / 12);
        return (
          <line
            key={i}
            x1={x}
            y1={y0}
            x2={x - L * 0.16}
            y2={y0 + L}
            stroke={bright ? "#E9F3FF" : t.accent2}
            strokeWidth={w}
            strokeLinecap="round"
            opacity={bright ? 0.5 + (seed % 5) / 10 : 0.32 + (seed % 6) / 12}
          />
        );
      })}
    </g>
  );
};

/** 地面溅射：雨滴打在水洼上的一圈圈涟漪 */
export const RainSplash: React.FC<{ t: SplitTone; y?: number; n?: number; o?: number }> = ({ t, y = 900, n = 16, o = 0.3 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const seed = (i * 173 + 41) % 1000;
        const x = 60 + ((seed * 1.81) % 1800);
        const cy = y + (seed % 60);
        const ph = ((f / 26 + (seed % 17) / 17) % 1);
        const r = 4 + ph * 22;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={cy}
            rx={r}
            ry={r * 0.24}
            fill="none"
            stroke={t.accent2}
            strokeWidth={1.1}
            opacity={(1 - ph) * 0.7}
          />
        );
      })}
    </g>
  );
};

/* ---------------- 14. 数据带 ---------------- */

export const DataBand: React.FC<{
  t: SplitTone;
  x: number;
  y: number;
  w?: number;
  rows?: [string, string, number][];
  start?: (i: number) => number;
}> = ({ t, x, y, w = 1560, rows = [], start = (i) => 10 + i * 10 }) => {
  const f = useCurrentFrame();
  const seg = w / Math.max(1, rows.length);
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={0} x2={w} y2={0} stroke={t.dim} strokeWidth={1.2} opacity={0.4} />
      {rows.map(([label, value, ratio], i) => {
        const p = ip(f, [start(i), start(i) + 18]);
        const grow = ip(f, [start(i) + 4, start(i) + 40], [0, 1], EASE.easyEase);
        const cx = i * seg;
        return (
          <g key={i} opacity={p} transform={`translate(${cx} 0)`}>
            <line x1={0} y1={-16} x2={0} y2={16} stroke={t.accent} strokeWidth={2} opacity={0.7} />
            <text x={0} y={-36} fontFamily={FONT} fontSize={24} fill={t.ink} letterSpacing={1}>
              {label}
            </text>
            <text x={0} y={62} fontFamily={MONO} fontSize={52} fontWeight={700} fill={i === 0 ? t.accent2 : t.accent}>
              {value}
            </text>
            <rect x={0} y={86} width={seg - 40} height={3} fill="rgba(200,180,150,0.14)" />
            <rect x={0} y={86} width={(seg - 40) * ratio * grow} height={3} fill={i === 0 ? t.accent2 : t.accent} opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
};

/* ---------------- 阴影 / 渐变定义（每镜挂一次） ---------------- */

export const SplitDefs: React.FC<{ t: SplitTone }> = ({ t }) => (
  <defs>
    <radialGradient id={`lampCone-${t.accent.slice(1)}`} cx="50%" cy="0%" r="80%">
      <stop offset="0%" stopColor={t.accent} stopOpacity={0.30} />
      <stop offset="70%" stopColor={t.accent} stopOpacity={0.06} />
      <stop offset="100%" stopColor={t.accent} stopOpacity={0} />
    </radialGradient>
    <radialGradient id={`doorGlow-${t.accent.slice(1)}`} cx="50%" cy="50%" r="60%">
      <stop offset="0%" stopColor={t.accent} stopOpacity={0.85} />
      <stop offset="60%" stopColor={t.accent} stopOpacity={0.25} />
      <stop offset="100%" stopColor={t.accent} stopOpacity={0} />
    </radialGradient>
    <linearGradient id={`mirrorGrad-${t.accent2.slice(1)}`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="rgba(70,92,116,0.9)" />
      <stop offset="55%" stopColor="rgba(34,44,56,0.95)" />
      <stop offset="100%" stopColor="rgba(18,24,32,0.98)" />
    </linearGradient>
    <linearGradient id={`threadGrad-${t.accent2.slice(1)}`} x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor={t.accent} />
      <stop offset="100%" stopColor={t.accent2} />
    </linearGradient>
  </defs>
);

/* ---------------- 页眉：两个日期，左右分列 ---------------- */

export const DateHeader: React.FC<{
  t: SplitTone;
  f: number;
  left: string;
  right: string;
  y?: number;
}> = ({ t, f, left, right, y = 56 }) => (
  <div
    style={{
      position: "absolute",
      left: 132,
      right: 132,
      top: y,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      fontFamily: MONO,
      fontSize: 21,
      letterSpacing: 4,
      color: t.dim,
      opacity: ip(f, [0, 16]) * 0.9,
    }}
  >
    <span style={{ color: t.accent }}>◆ {left}</span>
    <span style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${t.dim}44, ${t.dim}22, ${t.dim}44)`, margin: "0 28px" }} />
    <span style={{ color: t.accent2 }}>{right} ◆</span>
  </div>
);