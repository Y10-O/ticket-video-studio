import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, MONO } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";
import { FinishFX, Solid3D } from "../lib/Spatial";
import { MiniIcon, MiniScene } from "../lib/DarkIllustrations";
import { Float, LightSweep, Reveal } from "../lib/SvgFX";
import {
  Beam,
  DarkBg,
  DR,
  Figure,
  FilmStrip,
  Tag,
  ip,
  type FilmCell,
} from "./ScenesDarkroom";

/* ============================================================
   9. 自我扩张：一层层被撑大的轮廓
   ============================================================ */
export const DrSelfScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const lamp = ip(f, [4, 30], [0, 1]);
  const page = ip(f, [14, 48], [0, 1]);
  const grow = ip(f, [36, Math.round(dur * 0.86)], [0, 1]);
  const note = ip(f, [Math.round(dur * 0.34), Math.round(dur * 0.6)], [0, 1]);
  const vines = [
    "M 1032 470 C 1110 444 1180 402 1250 356 C 1320 310 1352 240 1380 176",
    "M 1032 520 C 1120 508 1196 478 1258 436 C 1320 394 1352 336 1378 286",
    "M 1030 424 C 1078 372 1112 316 1132 258",
    "M 1032 604 C 1092 636 1140 650 1180 656",
  ];
  const leaves: [number, number, number][] = [
    [1134, 446, -28],
    [1212, 392, 18],
    [1288, 330, -14],
    [1352, 232, 24],
    [1176, 512, -16],
    [1250, 462, 20],
    [1132, 272, -8],
    [1244, 570, 10],
  ];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={1.15} cool={0.7} />
      {/* 台灯光锥 */}
      <div
        style={{
          position: "absolute",
          left: 210,
          top: 300,
          width: 900,
          height: 640,
          background: `linear-gradient(122deg, rgba(255,214,150,${0.15 * lamp}), transparent 64%)`,
          clipPath: "polygon(26% 0, 40% 0, 100% 100%, 0 100%)",
          mixBlendMode: "screen",
        }}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* 桌面 */}
        <path d="M 0 858 L 1920 812 L 1920 1080 L 0 1080 Z" fill="#0D0B09" stroke="rgba(240,231,214,0.18)" />
        <path d="M 0 898 L 1920 850" stroke="rgba(240,231,214,0.07)" />
        {/* 台灯光锥 */}
        <path d="M 270 470 L 336 470 L 980 900 L 330 900 Z" fill={`rgba(255,214,150,${0.05 * lamp})`} />
        <path d="M 284 470 L 322 470 L 800 900 L 420 900 Z" fill={`rgba(255,214,150,${0.06 * lamp})`} />
        {/* 台灯 */}
        <g opacity={lamp}>
          <ellipse cx={303} cy={842} rx={96} ry={17} fill="#141110" stroke="rgba(232,164,92,0.42)" />
          <path d="M 303 838 L 303 476" stroke="rgba(240,231,214,0.42)" strokeWidth={7} strokeLinecap="round" />
          <path
            d="M 252 470 L 354 470 L 332 396 L 274 396 Z"
            fill="#1A1410"
            stroke="rgba(232,164,92,0.62)"
            strokeWidth={2}
          />
          <ellipse cx={303} cy={472} rx={54} ry={9} fill="rgba(255,214,150,0.6)" />
        </g>
        {/* 日记本：正面俯视双页 */}
        <g opacity={page}>
          <rect x={552} y={422} width={472} height={330} rx={3} fill="#171310" stroke="rgba(240,231,214,0.32)" strokeWidth={2.5} />
          <rect x={560} y={430} width={212} height={314} fill="#1C1713" />
          <rect x={804} y={430} width={212} height={314} fill="#181410" />
          <line x1={788} y1={430} x2={788} y2={744} stroke="rgba(0,0,0,0.8)" strokeWidth={6} />
          <line x1={788} y1={430} x2={788} y2={744} stroke="rgba(240,231,214,0.18)" strokeWidth={1.4} />
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={"l" + i} x1={584} y1={470 + i * 28} x2={748} y2={470 + i * 28} stroke={`rgba(232,164,92,${0.12 + 0.12 * page})`} strokeWidth={1.3} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={"r" + i} x1={812} y1={462 + i * 30} x2={978} y2={462 + i * 30} stroke={`rgba(232,164,92,${0.09 + 0.1 * page})`} strokeWidth={1.1} />
          ))}
          <path d={`M 812 700 C 850 686 890 692 920 706`} fill="none" stroke={`rgba(232,164,92,${0.3 * page})`} strokeWidth={1.4} />
          <rect x={560} y={430} width={444} height={314} fill="url(#pageSheen)" opacity={0.5} />
        </g>
        <defs>
          <linearGradient id="pageSheen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(255,225,180,0.1)" />
            <stop offset="55%" stopColor="rgba(255,225,180,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.25)" />
          </linearGradient>
        </defs>
        {/* 藤蔓：从本子右缘向右上生长 */}
        <g>
          {vines.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="rgba(232,164,92,0.78)"
              strokeWidth={i === 0 ? 3.2 : 2}
              strokeLinecap="round"
              strokeDasharray={900}
              strokeDashoffset={900 * (1 - Math.max(0, Math.min(1, grow * 1.2 - i * 0.08)))}
              style={{ filter: "drop-shadow(0 0 8px rgba(232,164,92,0.4))" }}
            />
          ))}
          {leaves.map(([lx, ly, rot], i) => {
            const a = Math.max(0, Math.min(1, grow * 1.6 - 0.35 - i * 0.06));
            return (
              <ellipse
                key={"lf" + i}
                cx={lx}
                cy={ly}
                rx={18}
                ry={7.5}
                fill={`rgba(232,164,92,${0.55 * a})`}
                transform={`rotate(${rot} ${lx} ${ly})`}
                opacity={a}
              />
            );
          })}
        </g>
      </svg>

      <div style={{ position: "absolute", left: 150, top: 132 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          SELF-EXPANSION
        </div>
        <div style={{ fontFamily: FONT, fontSize: 60, letterSpacing: 5, color: DR.milk, marginTop: 12 }}>
          {scene.heading ?? "那时候，你的人生正在被撑大"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 1268, top: 556, width: 600, opacity: note }}>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 34,
            lineHeight: 1.55,
            letterSpacing: 2,
            color: "rgba(240,231,214,0.78)",
          }}
        >
          {scene.big ?? "你爱上的，也是一部分未来的自己。"}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 17,
            letterSpacing: 2,
            color: "rgba(240,231,214,0.42)",
            marginTop: 18,
          }}
        >
          {scene.note ?? "ARON & ARON · SELF-EXPANSION MODEL"}
        </div>
      </div>

      <Tag x={1268} y={760} color="rgba(232,164,92,0.42)">
        {scene.tr ?? "ME + YOU > ME"}
      </Tag>

      <FinishFX bloom={0.3} grade={[255, 198, 140, 0.06]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ============================================================
   10. 17 岁的歌
   ============================================================ */
export const DrSongScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const spin = f * 0.16;
  const arm = ip(f, [10, 34], [0, 1]);
  const big = ip(f, [24, 54], [0, 1]);
  const tag = ip(f, [56, 80], [0, 1]);
  const rotY = -18 + 16 * Math.sin(f / 60);
  const CX = 600;
  const CY = 520;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={0.75} cool={1.25} />
      <Reveal f={f} start={4} dur={30} from="bottom" distance={60}>
      <Float f={f} amp={4} speed={46} rot={0.4}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* 唱盘底座 */}
        <rect x={150} y={190} width={900} height={720} rx={26} fill="#0C0B0A" stroke="rgba(240,231,214,0.2)" strokeWidth={2} />
        <rect x={186} y={226} width={828} height={648} rx={18} fill="#080808" stroke="rgba(240,231,214,0.1)" />
        {/* 唱片 */}
        <g transform={`rotate(${spin} ${CX} ${CY})`}>
          <circle cx={CX} cy={CY} r={296} fill="#0A0908" stroke="rgba(240,231,214,0.3)" strokeWidth={2} />
          {Array.from({ length: 30 }).map((_, i) => (
            <circle
              key={i}
              cx={CX}
              cy={CY}
              r={122 + i * 5.8}
              fill="none"
              stroke={`rgba(240,231,214,${0.04 + ((i * 7) % 5) * 0.012})`}
              strokeWidth={1}
            />
          ))}
          <circle cx={CX} cy={CY} r={112} fill="#6E241A" stroke="rgba(232,164,92,0.7)" strokeWidth={2} />
          <circle cx={CX} cy={CY} r={96} fill="none" stroke="rgba(232,164,92,0.28)" strokeWidth={1} />
          <circle cx={CX} cy={CY} r={7} fill="#060605" stroke="rgba(240,231,214,0.45)" />
          <text x={CX} y={CY - 30} textAnchor="middle" fontFamily="monospace" fontSize={15} fill="rgba(240,231,214,0.55)" letterSpacing={3}>
            SIDE A
          </text>
          <text x={CX} y={CY + 44} textAnchor="middle" fontFamily="monospace" fontSize={30} fill="rgba(246,201,138,0.9)" fontWeight={700}>
            17
          </text>
        </g>
        {/* 高光 */}
        <path d={`M ${CX - 210} ${CY - 200} A 290 290 0 0 1 ${CX + 60} ${CY - 288}`} fill="none" stroke="rgba(255,214,150,0.28)" strokeWidth={7} strokeLinecap="round" />
        {/* 唱臂 */}
        <g opacity={arm}>
          <circle cx={930} cy={296} r={30} fill="#141110" stroke="rgba(232,164,92,0.55)" strokeWidth={2} />
          <circle cx={930} cy={296} r={9} fill="rgba(232,164,92,0.7)" />
          <path d="M 930 296 L 690 452" stroke="rgba(240,231,214,0.65)" strokeWidth={8} strokeLinecap="round" />
          <path d="M 690 452 L 668 470" stroke="rgba(240,231,214,0.5)" strokeWidth={12} strokeLinecap="round" />
          <rect x={640} y={462} width={44} height={18} rx={3} fill={DR.amber} opacity={0.85} transform="rotate(28 662 471)" />
        </g>
      </svg>
      </Float>
      </Reveal>
      <LightSweep f={f} start={Math.round(dur * 0.55)} dur={26} angle={100} opacity={0.14} />

      <div style={{ position: "absolute", left: 1270, top: 210, opacity: big }}>
        <Solid3D
          text="17"
          size={260}
          depth={24}
          rotY={rotY}
          rotX={-4}
          color={DR.amber}
          face="linear-gradient(168deg,#F6C98A 0%,#E8A45C 38%,#8C5A2A 78%,#3E2712 100%)"
        />
        <div
          style={{
            fontFamily: FONT,
            fontSize: 40,
            letterSpacing: 3,
            color: DR.milk,
            marginTop: 20,
            width: 420,
          }}
        >
          {scene.big ?? "音乐的「回忆高峰」"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 1286, top: 560, width: 570 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          MUSICAL REMINISCENCE BUMP
        </div>
        <div style={{ fontFamily: FONT, fontSize: 42, letterSpacing: 3, color: DR.milk, marginTop: 14, lineHeight: 1.42 }}>
          {scene.heading ?? "那首歌一响，整段就回来了"}
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 26,
            letterSpacing: 1.5,
            color: "rgba(240,231,214,0.6)",
            marginTop: 22,
            opacity: tag,
          }}
        >
          {scene.note ?? "近 2,000 人 · 84 国 · 峰值约 17 岁"}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 16,
            letterSpacing: 2,
            color: "rgba(240,231,214,0.4)",
            marginTop: 10,
            opacity: tag,
          }}
        >
          {scene.tr ?? "MEMORY · 2025"}
        </div>
      </div>

      <FinishFX bloom={0.32} grade={[255, 196, 138, 0.06]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ============================================================
   11. 数据带
   ============================================================ */
export const DrNumbersScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const open = ip(f, [0, 30], [0, 1]);
  const nums = [
    { v: scene.n1 ?? "13–18", l: scene.l1 ?? "记忆隆起", s: scene.s1 ?? "岁", icon: "window" },
    { v: scene.n2 ?? "17", l: scene.l2 ?? "歌曲粘连", s: scene.s2 ?? "岁", icon: "vinyl" },
    { v: scene.n3 ?? "84", l: scene.l3 ?? "覆盖国家", s: scene.s3 ?? "国", icon: "globe" },
    { v: scene.n4 ?? "2,000", l: scene.l4 ?? "研究样本", s: scene.s4 ?? "人", icon: "photo" },
  ];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={0.95} cool={1.0} />
      <div style={{ position: "absolute", left: 150, top: 118 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          CONTACT SHEET / 单独存的那几年
        </div>
        <div style={{ fontFamily: FONT, fontSize: 62, letterSpacing: 5, color: DR.milk, marginTop: 12 }}>
          {scene.heading ?? "被高亮的，永远是那几年"}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 150,
          top: 372,
          display: "flex",
          gap: 24,
          transform: `scale(${0.94 + 0.06 * open})`,
          transformOrigin: "0 0",
          opacity: 0.35 + 0.65 * open,
        }}
      >
        {nums.map((n, i) => {
          const a = ip(f, [8 + i * 9, 30 + i * 9], [0, 1]);
          return (
            <div
              key={i}
              style={{
                width: 366,
                height: 416,
                position: "relative",
                background: "#0B0A08",
                border: "1px solid rgba(240,231,214,0.22)",
                transform: `translateY(${(1 - a) * 26}px)`,
                opacity: a,
                boxShadow: "0 22px 60px rgba(0,0,0,0.55)",
              }}
            >
              <svg width={366} height={200} style={{ position: "absolute", left: 0, top: 0 }}>
                <MiniScene kind={n.icon} x={22} y={16} w={322} h={168} lit={a} />
                <text x={22} y={14} fontFamily="monospace" fontSize={12} fill="rgba(232,164,92,0.55)" letterSpacing={2}>
                  {String(i + 1).padStart(2, "0")} / 04
                </text>
              </svg>
              <div
                style={{
                  position: "absolute",
                  left: 22,
                  top: 214,
                  fontFamily: MONO,
                  fontSize: 78,
                  fontWeight: 700,
                  lineHeight: 1,
                  color: DR.amberLight,
                  letterSpacing: -2,
                }}
              >
                {n.v}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 24,
                  top: 312,
                  fontFamily: FONT,
                  fontSize: 27,
                  letterSpacing: 1.5,
                  color: "rgba(240,231,214,0.62)",
                }}
              >
                {n.s} · {n.l}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 1,
                  background: "rgba(232,164,92,0.35)",
                }}
              />
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: 150, top: 836, width: 1400 }}>
        <div style={{ fontFamily: FONT, fontSize: 26, letterSpacing: 2, color: "rgba(240,231,214,0.5)" }}>
          {scene.note ?? "不同研究口径，曲线与排序仅作方向对照 · 示意"}
        </div>
      </div>

      <FinishFX bloom={0.28} grade={[255, 196, 138, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};


/* ============================================================
   12. 反例：多年后重逢
   ============================================================ */
export const DrReunionScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const train = ip(f, [8, Math.round(dur * 0.8)], [0, 1]);
  const stop = ip(f, [Math.round(dur * 0.58), Math.round(dur * 0.86)], [0, 1]);
  const text = ip(f, [10, 30], [0, 1]);
  const breathe = Math.sin(f / 30);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={0.55} cool={1.25} lines={false} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* 站台地面 */}
        <path d="M 0 596 L 700 656 L 700 920 L 0 980 Z" fill="#0E0D0C" stroke="rgba(240,231,214,0.22)" strokeWidth={2} />
        <path d="M 1920 596 L 1220 656 L 1220 920 L 1920 980 Z" fill="#0E0D0C" stroke="rgba(240,231,214,0.22)" strokeWidth={2} />
        <path d="M 0 628 L 700 686" stroke="rgba(240,231,214,0.14)" />
        <path d="M 1920 628 L 1220 686" stroke="rgba(240,231,214,0.14)" />
        <path d="M 0 900 L 700 872" stroke="rgba(240,231,214,0.08)" />
        <path d="M 1920 900 L 1220 872" stroke="rgba(240,231,214,0.08)" />
        {/* 安全线 */}
        <line x1={700} y1={656} x2={700} y2={920} stroke="rgba(232,164,92,0.5)" strokeWidth={3} />
        <line x1={1220} y1={656} x2={1220} y2={920} stroke="rgba(232,164,92,0.5)" strokeWidth={3} />
        {/* 轨床 */}
        <path d="M 700 656 L 1220 656 L 1220 920 L 700 920 Z" fill="#080707" />
        <line x1={700} y1={700} x2={1220} y2={700} stroke="rgba(240,231,214,0.36)" strokeWidth={3} />
        <line x1={700} y1={792} x2={1220} y2={792} stroke="rgba(240,231,214,0.36)" strokeWidth={3} />
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={i} x1={706 + i * 38} y1={696} x2={706 + i * 38} y2={796} stroke="rgba(240,231,214,0.13)" strokeWidth={6} />
        ))}
        {/* 迎面驶来的列车：单个前灯，避免双眼构图 */}
        <g opacity={0.4 + 0.6 * train}>
          <path d="M 858 592 L 1062 592 L 1050 786 L 870 786 Z" fill="#111010" stroke="rgba(240,231,214,0.22)" strokeWidth={2} />
          <path d="M 866 606 L 1054 606" stroke="rgba(240,231,214,0.3)" strokeWidth={2} />
          <rect x={878} y={614} width={164} height={8} rx={4} fill="rgba(232,164,92,0.45)" />
          <rect x={900} y={636} width={120} height={54} rx={4} fill="rgba(255,224,170,0.1)" stroke="rgba(255,224,170,0.35)" />
          <circle cx={960} cy={744} r={11 + 9 * train} fill="rgba(255,232,190,0.95)" />
          <circle cx={960} cy={744} r={52 + 70 * train} fill="url(#lampG)" opacity={0.6} />
          <path d={`M ${930 - 60 * train} 920 L 960 770 L ${990 + 60 * train} 920 Z`} fill="rgba(255,214,150,0.05)" />
        </g>
        <defs>
          <radialGradient id="lampG">
            <stop offset="0%" stopColor="rgba(255,224,170,0.65)" />
            <stop offset="100%" stopColor="rgba(255,224,170,0)" />
          </radialGradient>
        </defs>
        {/* 距离线 */}
        <line x1={820} y1={866} x2={1100} y2={866} stroke={`rgba(200,70,44,${0.65 * stop})`} strokeWidth={2} strokeDasharray="8 10" />
        <text x={960} y={902} fill={`rgba(200,70,44,${0.85 * stop})`} fontFamily="monospace" fontSize={20} textAnchor="middle">
          10 YEARS
        </text>
      </svg>

      {/* 远景两个人影，属于站台场景 */}
      <Figure x={420} y={690} scale={0.5} rim={DR.amberLight} rimStrength={0.6} breathe={breathe} opacity={0.9} />
      <Figure x={1500} y={690} scale={0.5} rim={DR.dev} rimStrength={0.45} breathe={Math.sin(f / 34 + 1)} opacity={0.85} />

      <div style={{ position: "absolute", left: 150, top: 150 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          THE REUNION TEST
        </div>
        <div style={{ fontFamily: FONT, fontSize: 62, letterSpacing: 5, color: DR.milk, marginTop: 12 }}>
          {scene.heading ?? "重逢，常常是最快的一次祛魅"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 152, top: 268, width: 1040, opacity: text }}>
        <div style={{ fontFamily: FONT, fontSize: 30, letterSpacing: 2, color: "rgba(240,231,214,0.56)" }}>
          {scene.big ?? "你要找的，是 17 岁的大脑，不是 17 岁的人。"}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 17,
            letterSpacing: 2,
            color: "rgba(240,231,214,0.36)",
            marginTop: 12,
          }}
        >
          {scene.note ?? "常见叙述 · 非实验结论"}
        </div>
      </div>

      <Tag x={1520} y={140} color="rgba(200,70,44,0.6)">
        {scene.tr ?? "MATCH FAILED"}
      </Tag>

      <FinishFX bloom={0.24} grade={[255, 196, 138, 0.05]} vignette={0.62} />
    </AbsoluteFill>
  );
};

/* ============================================================
   13. 具体场景：请柬
   ============================================================ */
export const DrCaseScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const slide = ip(f, [0, 26], [0, 1]);
  const open = ip(f, [24, 54], [0, 1]);
  const name = ip(f, [46, 72], [0, 1]);
  const close = ip(f, [Math.round(dur * 0.74), Math.round(dur * 0.92)], [0, 1]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={1.25} cool={0.65} />
      <Beam
        x={-200}
        y={80}
        w={2400}
        h={760}
        rot={8}
        p={ip(f, [10, 60], [0, 1])}
        color="rgba(255,214,160,0.1)"
      />

      <Float f={f} amp={5} speed={52} rot={0.3}>
      <div
        style={{
          position: "absolute",
          left: 1030,
          top: 230,
          width: 700,
          height: 520,
          transform: `translateX(${(1 - slide) * 260}px) rotate(${2 - 3 * open}deg)`,
          opacity: 0.35 + 0.65 * slide,
        }}
      >
        {/* 深红信封 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(160deg,#4A1A15 0%,#2A0E0B 74%)",
            border: "1px solid rgba(232,164,92,0.5)",
            boxShadow: "0 40px 100px rgba(0,0,0,0.7), inset 0 0 90px rgba(0,0,0,0.6)",
          }}
        />
        {/* 烫金三角封口 */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 210,
            background: "linear-gradient(180deg, rgba(232,164,92,0.16), transparent)",
            clipPath: "polygon(0 0, 100% 0, 50% 100%)",
            opacity: 0.9,
          }}
        />
        {/* 米色卡片 */}
        <div
          style={{
            position: "absolute",
            left: 64,
            top: 54 - 36 * open,
            right: 64,
            bottom: 54,
            background: "linear-gradient(168deg,#E4D7BB 0%,#C9B896 100%)",
            transform: `translateY(${(1 - open) * 90}px)`,
            opacity: open,
            padding: "50px 44px",
            boxShadow: "0 18px 50px rgba(0,0,0,0.55)",
          }}
        >
          <div style={{ fontFamily: FONT, fontSize: 28, letterSpacing: 9, color: "#7A2A1E" }}>婚礼请柬</div>
          <div style={{ width: 130 * open, height: 1.5, background: "rgba(122,42,30,0.55)", margin: "24px 0" }} />
          <div style={{ fontFamily: FONT, fontSize: 24, color: "rgba(58,36,24,0.62)", letterSpacing: 4 }}>
            新郎
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 50,
              color: "#2E1B10",
              letterSpacing: 6,
              marginTop: 8,
              opacity: name,
            }}
          >
            {scene.big ?? "一个陌生的名字"}
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 17,
              letterSpacing: 3,
              color: "rgba(58,36,24,0.5)",
              marginTop: 38,
            }}
          >
            {scene.tr ?? "SATURDAY / 12:00"}
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(8,5,4,0.86)",
              transformOrigin: "left center",
              transform: `scaleX(${close})`,
            }}
          />
        </div>
      </div>
      </Float>
      <LightSweep f={f} start={Math.round(dur * 0.62)} dur={24} angle={96} opacity={0.12} />

      <div style={{ position: "absolute", left: 150, top: 150 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          AFTER / 七年以后
        </div>
        <div style={{ fontFamily: FONT, fontSize: 62, letterSpacing: 5, color: DR.milk, marginTop: 12 }}>
          {scene.heading ?? "真正扎人的，是很小的一件事"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 150, top: 700, width: 680, opacity: name }}>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 38,
            lineHeight: 1.52,
            color: "rgba(240,231,214,0.74)",
            letterSpacing: 2,
          }}
        >
          {scene.note ?? "你已经想不起他的脸，却记得那天下楼时，他的鞋跟声。"}
        </div>
      </div>

      <FinishFX bloom={0.28} grade={[255, 196, 138, 0.07]} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ============================================================
   14. 镜面：你记得的是那时的你
   ============================================================ */
export const DrTruthScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const open = ip(f, [0, 22], [0, 1]);
  const left = ip(f, [18, 56], [0, 1]);
  const right = ip(f, [Math.round(dur * 0.4), Math.round(dur * 0.68)], [0, 1]);
  const sweep = ip(f, [Math.round(dur * 0.58), Math.round(dur * 0.86)], [0, 1]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={0.85} cool={1.1} lines={false} />
      <Reveal f={f} start={2} dur={30} from="left" distance={70}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* 相册 */}
        <g opacity={open}>
          <rect x={250} y={168} width={1420} height={720} rx={8} fill="#120F0C" stroke="rgba(232,164,92,0.45)" strokeWidth={3} />
          <rect x={274} y={192} width={1372} height={672} fill="#0D0B09" stroke="rgba(240,231,214,0.12)" />
          {/* 装订缝 */}
          <line x1={960} y1={186} x2={960} y2={872} stroke="rgba(0,0,0,0.85)" strokeWidth={10} />
          <line x1={960} y1={192} x2={960} y2={866} stroke="rgba(240,231,214,0.14)" strokeWidth={1.5} />
          {/* 左页照片：傍晚的教室窗 */}
          <g opacity={left}>
            <rect x={340} y={244} width={520} height={520} fill="#E7DCC4" />
            <rect x={352} y={256} width={496} height={496} fill="#1B1712" />
            <g transform="translate(352 256)">
              <rect x={40} y={40} width={240} height={210} fill="none" stroke="rgba(240,231,214,0.4)" strokeWidth={3} />
              <line x1={160} y1={40} x2={160} y2={250} stroke="rgba(240,231,214,0.3)" strokeWidth={2} />
              <line x1={40} y1={145} x2={280} y2={145} stroke="rgba(240,231,214,0.3)" strokeWidth={2} />
              <path d="M 300 60 L 470 210 L 470 60 Z" fill="rgba(255,196,120,0.16)" />
              <path d="M 300 80 L 440 200" stroke="rgba(255,214,150,0.3)" strokeWidth={2} />
              <rect x={70} y={300} width={360} height={26} fill="rgba(240,231,214,0.18)" />
              <rect x={92} y={326} width={14} height={110} fill="rgba(240,231,214,0.12)" />
              <rect x={392} y={326} width={14} height={110} fill="rgba(240,231,214,0.12)" />
              <circle cx={400} cy={290} r={16} fill="none" stroke="rgba(240,231,214,0.3)" strokeWidth={2} />
            </g>
            <text x={340} y={792} fontFamily="monospace" fontSize={20} letterSpacing={3} fill="rgba(240,231,214,0.5)">
              17 岁 · 教室最后一排
            </text>
          </g>
          {/* 右页照片：现在的办公室窗 */}
          <g opacity={right}>
            <rect x={1060} y={244} width={520} height={520} fill="#DED6C6" />
            <rect x={1072} y={256} width={496} height={496} fill="#191A1C" />
            <g transform="translate(1072 256)">
              <rect x={40} y={40} width={416} height={280} fill="none" stroke="rgba(240,231,214,0.4)" strokeWidth={3} />
              {[0, 1, 2].map((i) => (
                <rect key={i} x={70 + i * 70} y={210 - i * 24} width={52} height={110 + i * 24} fill="rgba(240,231,214,0.1)" />
              ))}
              {[0, 1, 2, 3].map((i) => (
                <rect key={"w" + i} x={78 + i * 70} y={226 - i * 22} width={9} height={9} fill="rgba(255,214,150,0.4)" />
              ))}
              <rect x={70} y={350} width={360} height={22} fill="rgba(240,231,214,0.22)" />
              <rect x={120} y={378} width={180} height={10} fill="rgba(240,231,214,0.16)" />
              <rect x={96} y={388} width={250} height={10} fill="rgba(240,231,214,0.12)" />
            </g>
            <text x={1060} y={792} fontFamily="monospace" fontSize={20} letterSpacing={3} fill="rgba(240,231,214,0.5)">
              现在 · 办公室的窗
            </text>
          </g>
          {/* 翻页光扫 */}
          <rect
            x={920 + sweep * 360}
            y={196}
            width={18}
            height={664}
            fill="rgba(255,231,190,0.025)"
            transform={`skewX(-12)`}
          />
        </g>
      </svg>
      </Reveal>

      <div style={{ position: "absolute", left: 150, top: 74 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          THE ONE YOU MISS
        </div>
        <div style={{ fontFamily: FONT, fontSize: 54, letterSpacing: 4, color: DR.milk, marginTop: 12 }}>
          {scene.heading ?? "你想念的不是他，是那时的你"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 1180, top: 84, width: 620, opacity: right }}>
        <div style={{ fontFamily: FONT, fontSize: 28, letterSpacing: 2, color: "rgba(240,231,214,0.6)" }}>
          {scene.big ?? "那个还会为一条消息，心跳一整晚的人。"}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 16,
            letterSpacing: 2,
            color: "rgba(240,231,214,0.34)",
            marginTop: 8,
          }}
        >
          {scene.note ?? "SELF-DEFINING MEMORY · 身份记忆"}
        </div>
      </div>

      <FinishFX bloom={0.3} grade={[255, 196, 138, 0.06]} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ============================================================
   15. 三条可做的事
   ============================================================ */
export const DrStepsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = scene.items ?? ["不用删，删了也会回来", "给它一个容器：写下来", "承认它属于那几年的你"];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={0.9} cool={1.0} />
      <div style={{ position: "absolute", left: 150, top: 140 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber }}>
          AFTER THE FILM
        </div>
        <div style={{ fontFamily: FONT, fontSize: 62, letterSpacing: 5, color: DR.milk, marginTop: 12 }}>
          {scene.heading ?? "不用处理掉它，只要放对位置"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 150, top: 420, width: 1500 }}>
        {rows.map((r: string, i: number) => {
          const a = ip(f, [18 + i * 22, 46 + i * 22], [0, 1]);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 34,
                padding: "32px 0",
                borderTop: i === 0 ? "1px solid rgba(232,164,92,0.36)" : "none",
                borderBottom: "1px solid rgba(240,231,214,0.1)",
                opacity: a,
                transform: `translateX(${(1 - a) * -28}px)`,
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 26, color: DR.amber, width: 46, letterSpacing: 1 }}>
                0{i + 1}
              </div>
              <svg width={54} height={54} style={{ flexShrink: 0, opacity: a }}>
                <MiniIcon kind={["camera", "notes", "drawer"][i % 3]} size={54} color={DR.amberLight} opacity={0.9} />
              </svg>
              <div style={{ fontFamily: FONT, fontSize: 46, letterSpacing: 3, color: "rgba(240,231,214,0.88)" }}>
                {r}
              </div>
              <div
                style={{
                  marginLeft: "auto",
                  width: 14,
                  height: 14,
                  background: DR.amber,
                  boxShadow: "0 0 14px rgba(232,164,92,0.6)",
                  opacity: a,
                }}
              />
            </div>
          );
        })}
      </div>

      <Tag x={150} y={884} color="rgba(240,231,214,0.34)">
        {scene.tr ?? "KEEP · CONTAIN · CONTEXTUALIZE"}
      </Tag>

      <FinishFX bloom={0.28} grade={[255, 196, 138, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ============================================================
   16. 收尾：最后一格
   ============================================================ */
export const DrEndScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const cells: FilmCell[] = [
    { label: "13", lit: 1 },
    { label: "15", lit: 1 },
    { label: "17", lit: 1 },
    { label: "19", lit: 1 },
    { label: "21", lit: 1 },
    { label: "……", lit: 0.5 },
    { blank: true },
  ];
  const shift = ip(f, [0, dur], [120, -60], Easing.linear);
  const end = ip(f, [26, 56], [0, 1]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkBg warm={1.3} cool={0.7} />
      <FilmStrip x={-100} y={120} w={2120} h={260} rot={-3} cells={cells} shift={shift} opacity={0.82} />

      <div style={{ position: "absolute", left: 190, top: 500, width: 1500 }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: DR.amber, opacity: end }}>
          THE LAST FRAME
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 76,
            lineHeight: 1.42,
            letterSpacing: 5,
            color: DR.milk,
            marginTop: 22,
            opacity: end,
            transform: `translateY(${(1 - end) * 20}px)`,
          }}
        >
          {scene.heading ?? "它已经完成了任务："}
          <br />
          <span style={{ color: DR.amberLight }}>{scene.big ?? "让你知道，心动是什么感觉。"}</span>
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 32,
            letterSpacing: 3,
            color: "rgba(240,231,214,0.55)",
            marginTop: 24,
            opacity: end * 0.9,
          }}
        >
          ARCHIVE · 13–18 · RESTORED
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 1410,
          top: 690,
          transform: "rotate(-7deg)",
          border: "3px solid rgba(200,70,44,0.7)",
          borderRadius: 10,
          padding: "14px 28px",
          fontFamily: FONT,
          fontSize: 36,
          letterSpacing: 10,
          color: "rgba(216,96,70,0.85)",
          opacity: end * 0.9,
          boxShadow: "0 0 0 1px rgba(200,70,44,0.2) inset",
        }}
      >
        已冲洗
      </div>

      <BurstFX
        origin={[190, 560]}
        start={Math.round(dur * 0.58)}
        variant="ring"
        count={3}
        color={DR.amberLight}
        speed={820}
        life={0.95}
      />
      <BurstFX
        origin={[190, 560]}
        start={Math.round(dur * 0.58)}
        variant="dust"
        count={46}
        color={DR.amber}
        speed={360}
        life={1.3}
        gravity={60}
      />
      <FinishFX bloom={0.34} grade={[255, 198, 140, 0.07]} vignette={0.62} />
    </AbsoluteFill>
  );
};