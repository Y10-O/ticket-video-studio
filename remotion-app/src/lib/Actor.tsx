import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

/* ============================================================
   Actor · 分层骨骼动画人物（2026-12）
   - 头 / 躯干 / 大衣 / 大臂 / 小臂 / 手 / 大腿 / 小腿 / 脚 分层绘制
   - 关节角度由动作片段驱动：idle / walk / run / sit / standUp /
     reach / point / carry / throw / play / cower / fall / climb / look
   - 每个片段都是帧函数，可循环；支持 phase 错峰，避免群像同步
   - 剪影风格，但轮廓有体积：锥形四肢、下摆、发型/帽子可辨认
   坐标：x,y 为脚底中点；局部坐标 240×460，地面 y=440
   ============================================================ */

export type ActorClip =
  | "idle" | "walk" | "run" | "sit" | "standUp" | "reach" | "point"
  | "carry" | "throw" | "play" | "cower" | "fall" | "climb" | "look";

export type ActorKind = "man" | "woman" | "girl" | "clerk" | "elder";

type Pose = {
  hipY: number;
  torso: number;
  head: number;
  thighF: number; kneeF: number; footF: number;
  thighB: number; kneeB: number; footB: number;
  shF: number; elF: number;
  shB: number; elB: number;
  lean: number;
  scaleY: number;
};

const INK = "#050606";
const INK_BACK = "#030404";
const deg = Math.PI / 180;

const basePose = (): Pose => ({
  hipY: 0, torso: 0, head: 0,
  thighF: 0, kneeF: 4, footF: 0,
  thighB: 0, kneeB: 4, footB: 0,
  shF: -6, elF: 4,
  shB: 6, elB: -4,
  lean: 0, scaleY: 1,
});

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

function poseFor(clip: ActorClip, f: number, phase: number, speed: number): Pose {
  const p = basePose();
  const t = f * speed + phase;

  switch (clip) {
    case "walk": {
      const s = Math.sin(t / 10);
      const c = Math.cos(t / 10);
      p.thighF = -30 * s - 4;
      p.thighB = 30 * s - 4;
      p.kneeF = 18 + 30 * Math.max(0, Math.sin(t / 10 + 1.1));
      p.kneeB = 18 + 30 * Math.max(0, Math.sin(t / 10 + Math.PI + 1.1));
      p.footF = -8 * c;
      p.footB = 8 * c;
      p.shF = 26 * s;
      p.shB = -26 * s;
      p.elF = 12 + 10 * Math.max(0, -s);
      p.elB = -12 - 10 * Math.max(0, s);
      p.hipY = -Math.abs(Math.sin(t / 10)) * 4;
      p.torso = 2.2;
      p.head = 1.2 * s;
      break;
    }
    case "run": {
      const s = Math.sin(t / 6);
      p.thighF = -52 * s - 8;
      p.thighB = 48 * s - 8;
      p.kneeF = 40 + 45 * Math.max(0, Math.sin(t / 6 + 1.2));
      p.kneeB = 40 + 45 * Math.max(0, Math.sin(t / 6 + Math.PI + 1.2));
      p.shF = 50 * s;
      p.shB = -50 * s;
      p.elF = 55;
      p.elB = -55;
      p.hipY = -Math.abs(Math.sin(t / 6)) * 7 + 2;
      p.torso = 10;
      p.head = -4;
      p.lean = 6;
      break;
    }
    case "sit": {
      const s = Math.sin(t / 30);
      p.hipY = 62;
      p.thighF = -82; p.kneeF = 84; p.footF = -6;
      p.thighB = -78; p.kneeB = 80; p.footB = -4;
      p.torso = 3 + 1.2 * s;
      p.head = -2 + 1.5 * Math.sin(t / 34);
      p.shF = -20 + 2 * s; p.elF = 34;
      p.shB = 16; p.elB = -28;
      break;
    }
    case "standUp": {
      const k = smooth(t / 54);
      const sit = poseFor("sit", f, phase, speed);
      p.hipY = lerp(sit.hipY, 0, k);
      p.thighF = lerp(sit.thighF, 0, k);
      p.kneeF = lerp(sit.kneeF, 4, k);
      p.thighB = lerp(sit.thighB, 0, k);
      p.kneeB = lerp(sit.kneeB, 4, k);
      p.torso = lerp(sit.torso, 0, k) + Math.sin(k * Math.PI) * 8;
      p.head = lerp(sit.head, 0, k);
      p.shF = lerp(sit.shF, -6, k);
      p.elF = lerp(sit.elF, 4, k);
      p.shB = lerp(sit.shB, 6, k);
      p.elB = lerp(sit.elB, -4, k);
      break;
    }
    case "reach": {
      const k = 0.5 - 0.5 * Math.cos(t / 20);
      p.shF = -18 - 58 * k;
      p.elF = -6 - 26 * k;
      p.torso = 3 + 3 * k;
      p.head = -2 * k;
      p.hipY = Math.sin(t / 26) * 1.2;
      p.thighF = -4 * k;
      break;
    }
    case "point": {
      const k = 0.5 + 0.5 * Math.sin(t / 16);
      p.shF = -74 - 6 * k;
      p.elF = -4;
      p.torso = 2;
      p.head = -2 * k;
      p.shB = 8;
      break;
    }
    case "carry": {
      const s = Math.sin(t / 11);
      p.shF = -44 + 3 * s; p.elF = -36;
      p.shB = -40 - 3 * s; p.elB = 36;
      p.torso = 12;
      p.head = 4;
      p.thighF = -14 * s; p.thighB = 14 * s;
      p.kneeF = 18 + 8 * Math.max(0, s);
      p.kneeB = 18 + 8 * Math.max(0, -s);
      p.hipY = -Math.abs(Math.sin(t / 11)) * 3;
      break;
    }
    case "throw": {
      const k = 0.5 - 0.5 * Math.cos(t / 12);
      p.shF = -26 - 78 * k;
      p.elF = -58 + 74 * k;
      p.shB = 12;
      p.torso = 5 * k - 2;
      p.head = -3 * k;
      p.hipY = -2 * k;
      break;
    }
    case "play": {
      const bow = Math.sin(t / 6.2);
      p.shB = -66 + 3 * Math.sin(t / 19);
      p.elB = -52;
      p.shF = -40 + 24 * bow;
      p.elF = -24 - 14 * Math.sin(t / 6.2 + 1.1);
      p.torso = 2;
      p.head = -5 + 1.2 * Math.sin(t / 21);
      p.hipY = Math.sin(t / 26) * 1.2;
      break;
    }
    case "cower": {
      const s = Math.sin(t / 22);
      p.hipY = 46 + s * 1.5;
      p.torso = 30 + 2 * s;
      p.head = 12;
      p.thighF = -46; p.kneeF = 62;
      p.thighB = -40; p.kneeB = 58;
      p.shF = -34; p.elF = 62;
      p.shB = -30; p.elB = -58;
      break;
    }
    case "fall": {
      const k = smooth(t / 42);
      p.lean = 76 * k;
      p.hipY = 26 * k;
      p.thighF = -22 * k; p.kneeF = 30 * k;
      p.thighB = 14 * k; p.kneeB = 18 * k;
      p.shF = -50 * k; p.elF = 40 * k;
      p.shB = 34 * k; p.elB = -30 * k;
      p.head = 10 * k;
      break;
    }
    case "climb": {
      const s = Math.sin(t / 18);
      p.shF = -120 - 22 * s;
      p.elF = -30 - 18 * Math.max(0, s);
      p.shB = -110 + 22 * s;
      p.elB = -26 - 18 * Math.max(0, -s);
      p.thighF = -50 - 16 * s;
      p.kneeF = 56 + 18 * Math.max(0, s);
      p.thighB = -34 + 16 * s;
      p.kneeB = 44 + 16 * Math.max(0, -s);
      p.torso = 14;
      p.head = -8;
      p.hipY = -6;
      break;
    }
    case "look": {
      p.head = 14 * Math.sin(t / 26);
      p.torso = 3 * Math.sin(t / 34);
      p.hipY = Math.sin(t / 30) * 1.4;
      break;
    }
    default: {
      const s = Math.sin(t / 27);
      p.hipY = Math.sin(t / 24) * 1.6;
      p.torso = 1.2 * Math.sin(t / 35);
      p.head = 2 * Math.sin(t / 33);
      p.shF = -6 + 3 * s;
      p.shB = 6 - 2.6 * Math.sin(t / 32 + 1.1);
      p.kneeF = 4 + 1.5 * s;
      p.kneeB = 4 - 1.5 * s;
      break;
    }
  }
  return p;
}

/** 锥形肢体：一端粗一端细，两端圆头 */
const Limb: React.FC<{ len: number; w0: number; w1: number; color: string; rim?: string }> = ({ len, w0, w1, color, rim }) => (
  <>
    <path d={`M${-w0 / 2} 0 L${w0 / 2} 0 L${w1 / 2} ${len} L${-w1 / 2} ${len} Z`} fill={color} />
    <circle cx={0} cy={0} r={w0 / 2} fill={color} />
    <circle cx={0} cy={len} r={w1 / 2} fill={color} />
    {rim ? <path d={`M${w0 / 2 - 1} 2 L${w1 / 2 - 1} ${len - 2}`} stroke={rim} strokeWidth="1.1" opacity="0.3" fill="none" /> : null}
  </>
);

export const Actor: React.FC<{
  x: number; y: number; f?: number; scale?: number;
  clip?: ActorClip; kind?: ActorKind; flip?: boolean;
  rim?: string; accent?: string; speed?: number; phase?: number;
  opacity?: number; lean?: number;
}> = ({ x, y, f, scale = 1, clip = "idle", kind = "man", flip = false, rim = "rgba(255,222,168,0.32)", accent, speed = 1, phase = 0, opacity = 1, lean = 0 }) => {
  const frame = useCurrentFrame();
  const fr = f ?? frame;
  const p = poseFor(clip, fr, phase, speed);
  const t = fr * speed + phase;
  const uid = `act-${Math.round(x)}-${Math.round(y)}-${Math.round(scale * 100)}-${kind}`;

  const coatHem = kind === "woman" ? 58 : kind === "girl" ? 44 : 34;
  const shoulderW = kind === "woman" || kind === "girl" ? 27 : 30;
  const hemW = shoulderW + (kind === "woman" ? 16 : kind === "girl" ? 12 : 4);
  const headR = kind === "elder" ? 26 : 27;

  const shoe = (front: boolean) => (
    <g transform={`translate(0 0) rotate(${front ? p.footF : p.footB})`}>
      <path d="M-9 0 L9 0 L12 20 L-14 20 Z" fill={INK} />
      <path d="M12 12 C24 12 28 18 26 22 L10 22 Z" fill={INK} />
    </g>
  );

  return (
    <div
      style={{
        position: "absolute",
        left: x - 120 * scale,
        top: y - 460 * scale,
        width: 240 * scale,
        height: 460 * scale,
        opacity,
        transform: `scale(${flip ? -1 : 1}, 1)`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 240 460" style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id={`${uid}-g`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#0C0E0D" />
            <stop offset="55%" stopColor="#050707" />
            <stop offset="100%" stopColor="#010202" />
          </linearGradient>
          <linearGradient id={`${uid}-b`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#070909" />
            <stop offset="100%" stopColor="#020303" />
          </linearGradient>
        </defs>

        <ellipse cx={120} cy={444} rx={64} ry={9} fill="rgba(0,0,0,0.45)" filter="blur(4px)" />
        <g transform={`translate(120 ${280 + p.hipY}) rotate(${p.lean + lean})`}>
          {/* ---------- 后臂 ---------- */}
          <g transform={`translate(${-shoulderW} -108) rotate(${p.shB})`}>
            <Limb len={54} w0={20} w1={15} color={INK_BACK} />
            <g transform={`translate(0 54) rotate(${p.elB})`}>
              <Limb len={46} w0={15} w1={11} color={INK_BACK} />
              <ellipse cx={0} cy={50} rx={8} ry={9} fill={INK_BACK} />
            </g>
          </g>

          {/* ---------- 后腿 ---------- */}
          <g transform={`translate(-10 0) rotate(${p.thighB})`}>
            <Limb len={78} w0={26} w1={19} color={INK_BACK} />
            <g transform={`translate(0 78) rotate(${p.kneeB})`}>
              <Limb len={72} w0={18} w1={13} color={INK_BACK} />
              <g transform={`translate(0 72)`}>{shoe(false)}</g>
            </g>
          </g>

          {/* ---------- 前腿 ---------- */}
          <g transform={`translate(10 0) rotate(${p.thighF})`}>
            <Limb len={78} w0={27} w1={20} color={INK} rim={rim} />
            <g transform={`translate(0 78) rotate(${p.kneeF})`}>
              <Limb len={72} w0={19} w1={13} color={INK} rim={rim} />
              <g transform={`translate(0 72)`}>{shoe(true)}</g>
            </g>
          </g>

          {/* ---------- 躯干 / 大衣 ---------- */}
          <g transform={`rotate(${p.torso})`}>
            <path
              d={`M${-shoulderW} -112 C${-shoulderW + 6} -120 ${-12} -124 0 -124 C12 -124 ${shoulderW - 6} -120 ${shoulderW} -112 L${shoulderW - 2} 8 C${hemW - 4} ${coatHem * 0.4} ${hemW} ${coatHem * 0.8} ${hemW} ${coatHem} L${-hemW} ${coatHem} C${-hemW} ${coatHem * 0.8} ${-hemW + 4} ${coatHem * 0.4} ${-shoulderW + 2} 8 Z`}
              fill={`url(#${uid}-g)`}
            />
            {/* 衣缝 / 下摆线 */}
            <path d={`M0 -20 L0 ${coatHem - 6}`} stroke="rgba(255,236,200,0.08)" strokeWidth="1.4" />
            <path d={`M${-shoulderW - 6} ${coatHem - 2} C0 ${coatHem + 6} ${shoulderW + 6} ${coatHem - 2} ${shoulderW + 6} ${coatHem - 2}`} fill="none" stroke={rim} strokeWidth="1.1" opacity="0.18" />
            {/* 领口 + 围巾/领子 */}
            <path d={`M-16 -120 L0 -102 L16 -120`} fill="none" stroke="rgba(2,4,6,0.9)" strokeWidth="4" />
            {accent ? (
              <path d={`M-20 -124 C-12 -112 12 -112 20 -124 L24 -112 C12 -100 -12 -100 -24 -112 Z`} fill={accent} opacity="0.85" />
            ) : null}
            {/* 女装：裙摆分片 + 围裙 */}
            {(kind === "woman" || kind === "girl") ? (
              <>
                <path d={`M${-shoulderW - 4} 12 L${-shoulderW - 10} ${coatHem} L${shoulderW + 10} ${coatHem} L${shoulderW + 4} 12`} fill="none" stroke="rgba(255,236,200,0.10)" strokeWidth="1.2" />
                <path d={`M${-8} -4 L${-12} ${coatHem - 4} L${12} ${coatHem - 4} L8 -4`} fill="rgba(2,4,6,0.35)" stroke="rgba(255,236,200,0.12)" strokeWidth="1" />
              </>
            ) : null}
            {/* 肩线逆光 */}
            <path d={`M${-shoulderW} -112 C${-shoulderW + 6} -120 ${-12} -124 0 -124`} fill="none" stroke={rim} strokeWidth="1.3" opacity="0.3" />

            {/* 拉琴：琴身靠左肩，弓随右手摆动 */}
            {clip === "play" ? (
              <g>
                <g transform="translate(10 -116) rotate(-16)">
                  <ellipse cx="0" cy="0" rx="25" ry="32" fill="#1A1208" stroke="rgba(242,196,107,0.45)" strokeWidth="1.4" />
                  <path d="M-12 -22 C-18 0 -18 20 -12 26" fill="none" stroke="rgba(242,196,107,0.35)" strokeWidth="1.6" />
                  <rect x="-66" y="-4" width="46" height="8" rx="3" fill="#0A0D0F" stroke="rgba(242,196,107,0.25)" strokeWidth="1" />
                  <rect x="-74" y="-8" width="11" height="16" rx="3" fill="#0A0D0F" />
                </g>
                <line
                  x1={-shoulderW - 6}
                  y1={-84}
                  x2={-46}
                  y2={-112 + Math.sin(t / 6.2) * 12}
                  stroke="#0A0D0F"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <line
                  x1={-shoulderW - 6}
                  y1={-84}
                  x2={-46}
                  y2={-112 + Math.sin(t / 6.2) * 12}
                  stroke="rgba(242,196,107,0.35)"
                  strokeWidth="1.1"
                />
              </g>
            ) : null}

            {/* ---------- 颈 + 头 ---------- */}
            <g transform={`translate(0 -124) rotate(${p.head})`}>
              <rect x="-9" y="-14" width="18" height="18" fill={`url(#${uid}-g)`} />
              <circle cx={0} cy={-42} r={headR} fill={`url(#${uid}-g)`} />
              {/* 侧脸轮廓：鼻梁 + 下巴 */}
              <path d={`M${headR - 4} -52 C${headR + 6} -48 ${headR + 8} -40 ${headR + 5} -34 C${headR + 3} -29 ${headR - 2} -26 ${headR - 5} -25`} fill="none" stroke={rim} strokeWidth="1.4" opacity="0.5" strokeLinecap="round" />
              <circle cx={0} cy={-42} r={headR} fill="none" stroke={rim} strokeWidth="1" opacity="0.22" />

              {/* 发型 / 帽子 */}
              {kind === "woman" ? (
                <g fill={`url(#${uid}-g)`}>
                  <circle cx={-15} cy={-62} r={13} />
                  <path d="M-25 -54 C-31 -34 -31 -18 -27 -8 L-15 -8 C-19 -24 -19 -40 -14 -52 Z" />
                </g>
              ) : null}
              {kind === "girl" ? (
                <g fill={`url(#${uid}-g)`}>
                  <path d="M-24 -56 C-32 -30 -34 -10 -30 4 L-18 4 C-19 -18 -18 -40 -12 -58 Z" />
                  <path d="M-2 -68 C10 -74 22 -66 24 -54 C16 -58 8 -58 2 -54 Z" />
                </g>
              ) : null}
              {kind === "man" || kind === "elder" ? (
                <g fill={`url(#${uid}-g)`}>
                  <path d={`M${-headR + 2} -54 C${-headR + 4} -74 0 -80 8 -74 L${headR - 2} -62 C${headR - 8} -58 ${headR - 12} -58 ${headR - 14} -60 Z`} />
                </g>
              ) : null}
              {kind === "clerk" ? (
                <g fill={`url(#${uid}-g)`}>
                  <path d="M-24 -64 L24 -64 L28 -56 L-28 -56 Z" />
                  <path d="M-16 -64 L-16 -92 L16 -92 L16 -64 Z" />
                  <path d="M-16 -92 L16 -92" stroke={rim} strokeWidth="1" opacity="0.3" />
                </g>
              ) : null}
              {kind === "elder" ? (
                <path d={`M${-headR + 2} -30 C-14 -24 -6 -22 2 -24`} fill="none" stroke="rgba(2,4,6,0.8)" strokeWidth="2.4" />
              ) : null}
            </g>
          </g>

          {/* ---------- 前臂（在躯干前） ---------- */}
          <g transform={`translate(${shoulderW + 3} -108) rotate(${p.shF})`}>
            <Limb len={54} w0={21} w1={15} color={INK} rim={rim} />
            <g transform={`translate(0 54) rotate(${p.elF})`}>
              <Limb len={46} w0={15} w1={11} color={INK} rim={rim} />
              <ellipse cx={0} cy={50} rx={8.5} ry={9.5} fill={INK} />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
};

/** 拉琴道具：跟着 Actor 的手，单独放在人物前面 */
export const ActorViolin: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const bow = Math.sin(f / 6.2) * 10;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 220 * s, height: 150 * s, transform: `rotate(-12deg)`, transformOrigin: "0% 50%" }}>
      <svg width="100%" height="100%" viewBox="0 0 220 150" style={{ overflow: "visible" }}>
        <path d="M20 96 C12 80 20 62 38 58 C52 55 62 64 66 78 C70 92 62 106 48 110 C36 113 26 108 20 96 Z" fill="#1A1208" stroke="rgba(242,196,107,0.45)" strokeWidth="1.4" />
        <path d="M40 78 C32 88 32 96 40 102" fill="none" stroke="rgba(242,196,107,0.4)" strokeWidth="1.6" />
        <rect x="62" y="74" width="96" height="8" rx="3" fill="#0A0D0F" stroke="rgba(242,196,107,0.28)" strokeWidth="1" />
        <rect x="154" y="70" width="26" height="16" rx="4" fill="#0A0D0F" stroke="rgba(242,196,107,0.3)" strokeWidth="1" />
        <path d={`M30 130 L${170 + bow} 116`} stroke="#0A0D0F" strokeWidth="5" strokeLinecap="round" />
        <path d={`M30 130 L${170 + bow} 116`} stroke="rgba(242,196,107,0.35)" strokeWidth="1.2" />
      </svg>
    </div>
  );
};