import React from "react";

/* ============================================================
   Puppet · 会动的剪纸人（无五官、纯黑剪影）
   关节：髋 / 膝 / 肩 / 肘，全部由帧驱动
   mode: idle 呼吸摇摆 / walk 行走 / reach 伸手 / point 指
         carry 扛东西 / stretch 伸展 / cower 缩着
   坐标：x,y 为脚底中点，与 Person 一致（400 高视图）
   ============================================================ */

type Mode = "idle" | "walk" | "reach" | "point" | "carry" | "stretch" | "cower" | "bow" | "throw" | "play" | "fist";
type Kind = "man" | "woman" | "girl" | "clerk";

const INK = "#050606";

export const Puppet: React.FC<{
  x: number;
  y: number;
  f: number;
  scale?: number;
  mode?: Mode;
  flip?: boolean;
  rim?: string;
  speed?: number;
  phase?: number;
  lean?: number;
  opacity?: number;
  kind?: Kind;
  accent?: string;
}> = ({ x, y, f, scale = 1, mode = "idle", flip = false, rim = "rgba(255,222,168,0.30)", speed = 1, phase = 0, lean = 0, opacity = 1, kind = "man", accent }) => {
  const t = f * speed + phase;

  let legL = 0, legR = 0, kneeL = 0, kneeR = 0;
  let armL = 8, armR = -8, foreL = 0, foreR = 0;
  let torso = 0, bob = 0, head = 0, hem = 0, lift = 0;

  if (mode === "walk") {
    const s = Math.sin(t / 11);
    legL = -27 * s;
    legR = 27 * s;
    kneeL = 26 + 22 * Math.max(0, Math.sin(t / 11 + 0.8));
    kneeR = 26 + 22 * Math.max(0, Math.sin(t / 11 + Math.PI + 0.8));
    armL = 22 * s;
    armR = -22 * s;
    foreL = -10 - 8 * Math.max(0, -s);
    foreR = 10 + 8 * Math.max(0, s);
    bob = -Math.abs(Math.sin(t / 11)) * 5;
    hem = 4 * s;
    torso = 2.5;
    head = 1.4 * Math.sin(t / 11);
  } else if (mode === "idle") {
    /* 站立也在演：呼吸 + 3.4 秒换一次重心 + 4.6 秒一次转头 + 衣摆持续摆 */
    const s = Math.sin(t / 27);
    const s2 = Math.sin(t / 35 + 1.2);
    const shift = Math.sin(t / 61);
    const glance = Math.sin(t / 83 + 0.6);
    armL = 8 + 6 * s + 2 * shift;
    armR = -8 - 5.2 * s2 - 2 * shift;
    foreL = 2 * Math.sin(t / 31 + 0.4);
    foreR = -2 * Math.sin(t / 37 + 1.1);
    bob = Math.sin(t / 24) * 2.6 + Math.sin(t / 24 + 0.7) * 0.8 - Math.abs(shift) * 0.6;
    torso = 2.2 * s2 + 1.4 * shift;
    head = 3.2 * Math.sin(t / 33) + 2.4 * glance;
    hem = 3.0 * s + 1.2 * shift;
    legL = 1.6 * shift;
    legR = -1.6 * shift;
    kneeL = 2 + 1.5 * Math.max(0, shift);
    kneeR = 2 + 1.5 * Math.max(0, -shift);
  } else if (mode === "reach") {
    const k = 0.5 + 0.5 * Math.sin(t / 17);
    armR = -30 - 46 * k;
    foreR = -4 - 16 * k;
    armL = 9;
    torso = 3 + 2 * k;
    bob = Math.sin(t / 26) * 1.4;
    head = -2 * k;
  } else if (mode === "point") {
    const k = 0.5 + 0.5 * Math.sin(t / 15);
    armR = -56 - 8 * k;
    foreR = -6;
    armL = 8 + 2 * Math.sin(t / 30);
    torso = 2;
    bob = Math.sin(t / 28) * 1.2;
    head = -1.5 * k;
  } else if (mode === "carry") {
    const s = Math.sin(t / 13);
    armL = -40 + 3 * s;
    armR = -40 - 3 * s;
    foreL = -34;
    foreR = 34;
    torso = 10;
    bob = -Math.abs(Math.sin(t / 13)) * 3;
    legL = -18 * s;
    legR = 18 * s;
    kneeL = 16 + 10 * Math.max(0, s);
    kneeR = 16 + 10 * Math.max(0, -s);
    head = 3;
  } else if (mode === "stretch") {
    /* 抬臂：上臂从垂下扫到斜上，前臂同时弯曲，避免出现 T 字 */
    const k = 0.5 - 0.5 * Math.cos(t / 26);
    armL = 8 - 150 * k;
    armR = -8 + 150 * k;
    foreL = -55 * k;
    foreR = 55 * k;
    torso = -3 * k;
    bob = -7 * k;
    head = -6 * k;
    hem = -2 * k;
  } else if (mode === "bow") {
    const s = Math.sin(t / 9);
    armR = -58 + 16 * s;
    foreR = -12 - 14 * s;
    armL = 16 + 3 * Math.sin(t / 27);
    foreL = 22;
    torso = -1.5 + 2.2 * s;
    bob = 1.2 * Math.sin(t / 22);
    head = -2 - 2 * Math.max(0, s);
    hem = 1.5 * s;
  } else if (mode === "throw") {
    /* 父亲扔苹果：右臂先向后蓄力，再向前抡出 */
    const k = 0.5 - 0.5 * Math.cos(t / 20);
    armR = -30 - 62 * k;
    foreR = -50 + 66 * k;
    armL = 12 + 3 * Math.sin(t / 31);
    torso = 5 * k - 3;
    bob = -3 * k + Math.sin(t / 25) * 1.2;
    head = -3 * k;
    hem = 2 * k;
  } else if (mode === "fist") {
    /* 父亲攥拳：双臂收到胸前、肘弯、躯干前压，呼吸带着拳头一起抖 */
    const s = Math.sin(t / 19);
    const s2 = Math.sin(t / 11 + 0.7);
    armL = -30 + 2.5 * s;
    armR = -30 - 2.5 * s;
    foreL = -62 - 3 * s2;
    foreR = 62 + 3 * s2;
    torso = 6 + 1.4 * s;
    bob = Math.sin(t / 24) * 1.8;
    head = 4 + 1.6 * s;
    hem = 1.6 * s;
  } else if (mode === "cower") {
    const s = Math.sin(t / 21);
    torso = 22 + 2 * s;
    armL = 24;
    armR = -24;
    foreL = 34;
    foreR = -34;
    kneeL = 22;
    kneeR = 22;
    bob = 12 + Math.sin(t / 19) * 1.2;
    head = 7;
    hem = 2;
  }

  if (mode === "play") {
    /* 妹妹拉琴：左臂托琴，右臂持弓来回 */
    const bow = Math.sin(t / 6.5);
    armL = -64 + 3 * Math.sin(t / 19);
    foreL = -58;
    armR = -44 + 26 * bow;
    foreR = -26 - 16 * Math.sin(t / 6.5 + 1.1);
    torso = 2;
    head = -5 + 1.2 * Math.sin(t / 21);
    bob = Math.sin(t / 24) * 1.2;
  }

  const uid = `pp-${Math.round(x)}-${Math.round(y)}-${Math.round(scale * 100)}`;
  const fill = `url(#${uid})`;
  const hipY = 268;

  const arm = (side: number, a: number, fo: number, back: boolean) => (
    <g transform={`translate(${side * 27} -108) rotate(${a})`}>
      <line x1="0" y1="0" x2="0" y2="54" stroke={back ? "#030404" : INK} strokeWidth="23" strokeLinecap="round" />
      <g transform={`translate(0 54) rotate(${fo})`}>
        <line x1="0" y1="0" x2="0" y2="46" stroke={back ? "#030404" : INK} strokeWidth="18" strokeLinecap="round" />
        <ellipse cx="0" cy="48" rx="9" ry="10" fill={back ? "#030404" : INK} />
      </g>
    </g>
  );

  return (
    <div
      style={{
        position: "absolute",
        left: x - 100 * scale,
        top: y - 400 * scale,
        width: 200 * scale,
        height: 400 * scale,
        opacity,
        transform: `rotate(${lean}deg) scale(${flip ? -1 : 1}, 1)`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 200 400" style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id={uid} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#0C0E0D" />
            <stop offset="55%" stopColor="#050707" />
            <stop offset="100%" stopColor="#010202" />
          </linearGradient>
        </defs>

        <g transform={`translate(100 ${hipY + bob + lift})`}>
          {/* 后腿 */}
          <g transform={`rotate(${legR})`}>
            <line x1="6" y1="0" x2="6" y2="72" stroke="#030404" strokeWidth="30" strokeLinecap="round" />
            <g transform={`translate(6 72) rotate(${kneeR})`}>
              <line x1="0" y1="0" x2="0" y2="58" stroke="#030404" strokeWidth="23" strokeLinecap="round" />
              <ellipse cx="7" cy="62" rx="17" ry="7" fill="#030404" />
            </g>
          </g>
          {/* 后臂 */}
          <g transform={`rotate(${torso})`}>{arm(1, armR, foreR, true)}</g>

          {/* 躯干 + 大衣 */}
          <g transform={`rotate(${torso})`}>
            <path
              d={`M-28 6 C-36 ${-26 + hem} -34 -78 -27 -110 C-16 -120 -8 -122 0 -122 C8 -122 16 -120 27 -110 C34 -78 36 ${-26 + hem} 28 6 C16 14 -16 14 -28 6 Z`}
              fill={fill}
            />
            <path d="M0 8 L0 -30" stroke="rgba(255,236,200,0.10)" strokeWidth="1.5" />
            <path d="M-27 -110 C-16 -120 -8 -122 0 -122 C8 -122 16 -120 27 -110" fill="none" stroke={rim} strokeWidth="1.1" opacity="0.32" />
            <path d={`M-28 6 C-16 14 -8 10 0 12 C8 10 16 14 28 6`} fill="none" stroke={rim} strokeWidth="1" opacity="0.18" />
            {accent && kind !== "woman" && kind !== "girl" ? (
              <path d="M-16 -116 L16 -116 L12 -96 L-12 -96 Z" fill={accent} opacity="0.8" />
            ) : null}
            {/* 颈 + 头 */}
            <rect x="-9" y="-130" width="18" height="16" fill={fill} />
            <g transform={`rotate(${head} 0 -152)`}>
              {/* 侧脸：鼻梁与下巴的逆光边，让人有“脸” */}
              <path d="M22 -166 C30 -162 32 -154 30 -148 C28 -143 24 -139 20 -137" fill="none" stroke={rim} strokeWidth="1.5" opacity="0.55" strokeLinecap="round" />
              <circle cx="0" cy="-152" r="26" fill={fill} />
              <circle cx="0" cy="-152" r="26" fill="none" stroke={rim} strokeWidth="1.1" opacity="0.28" />
              {/* 发型 / 帽子 */}
              {kind === "woman" ? (
                <g fill={fill}>
                  <circle cx="-16" cy="-170" r="13" />
                  <path d="M-24 -160 C-30 -140 -30 -126 -26 -116 L-14 -116 C-18 -130 -18 -146 -14 -158 Z" />
                </g>
              ) : null}
              {kind === "girl" ? (
                <g fill={fill}>
                  <path d="M-26 -158 C-32 -132 -32 -112 -28 -96 L-16 -96 C-18 -116 -18 -138 -12 -156 Z" />
                  <path d="M26 -158 C32 -132 32 -112 28 -96 L16 -96 C18 -116 18 -138 12 -156 Z" />
                </g>
              ) : null}
              {kind === "man" ? (
                <g fill={fill}>
                  <path d="M-30 -164 L30 -164 L30 -172 C20 -180 -20 -180 -30 -172 Z" />
                </g>
              ) : null}
              {kind === "clerk" ? (
                <g fill={fill}>
                  <rect x="-20" y="-204" width="40" height="34" rx="3" />
                  <rect x="-32" y="-174" width="64" height="8" rx="3" />
                </g>
              ) : null}
            </g>
          </g>

          {(kind === "woman" || kind === "girl") ? (
            <g transform={`rotate(${torso})`}>
              <path d={`M-27 4 C-40 38 -52 ${78 + hem} -57 ${112 + hem} L57 ${112 + hem} C52 ${78 + hem} 40 38 27 4 C16 12 -16 12 -27 4 Z`} fill={fill} />
              <path d={`M-57 ${112 + hem} C-30 ${118 + hem} 30 ${118 + hem} 57 ${112 + hem}`} fill="none" stroke={rim} strokeWidth="1" opacity="0.18" />
              {accent ? (
                <path d={`M-20 10 L20 10 L28 ${88 + hem} L-28 ${88 + hem} Z`} fill={accent} opacity="0.78" />
              ) : null}
            </g>
          ) : null}
          {/* 前腿 */}
          <g transform={`rotate(${legL})`}>
            <line x1="-6" y1="0" x2="-6" y2="72" stroke={INK} strokeWidth="30" strokeLinecap="round" />
            <g transform={`translate(-6 72) rotate(${kneeL})`}>
              <line x1="0" y1="0" x2="0" y2="58" stroke={INK} strokeWidth="23" strokeLinecap="round" />
              <ellipse cx="7" cy="62" rx="17" ry="7" fill={INK} />
            </g>
          </g>
          {/* 前臂 */}
          <g transform={`rotate(${torso})`}>{arm(-1, armL, foreL, false)}</g>
        </g>

        <ellipse cx="100" cy="396" rx="62" ry="8" fill="#000" opacity="0.42" />
      </svg>
    </div>
  );
};
