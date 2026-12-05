import React from "react";
import { AbsoluteFill } from "remotion";

/* ============================================================
   SideProfile · 侧脸剪影特写
   参考《了不起的盖茨比》的半屏侧脸：纯黑轮廓 + 逆光 + 浅景深
   ============================================================ */

export const SideProfile: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  fill?: string;
  rim?: string;
  rimStrength?: number;
  opacity?: number;
}> = ({ x, y, scale = 1, flip = false, fill = "#050506", rim = "#E8C88A", rimStrength = 1, opacity = 1 }) => {
  const uid = `sp-${Math.round(x)}-${Math.round(y)}`;
  // 600x900，朝右
  const FACE =
    "M280 60 C200 62 132 128 118 226 C108 300 96 380 98 460 L98 612 C88 700 80 800 74 900 L506 900 L506 552 C480 542 458 528 446 508 C438 492 440 476 448 462 C456 448 466 440 470 430 C474 420 470 412 462 408 C454 404 448 396 450 388 C452 380 458 374 462 366 C466 356 462 348 454 338 C446 326 438 314 436 300 C434 286 438 274 442 260 C448 238 452 210 448 180 C442 116 400 74 340 64 C320 60 300 59 280 60 Z";

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 600 * scale,
        height: 900 * scale,
        opacity,
        transform: `scale(${flip ? -1 : 1}, 1)`,
        transformOrigin: "50% 50%",
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 600 900" style={{ overflow: "visible" }}>
        <defs>
          <filter id={`sp-rim-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <linearGradient id={`sp-fill-${uid}`} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#030304" />
            <stop offset="70%" stopColor="#060607" />
            <stop offset="100%" stopColor="#0A0A0C" />
          </linearGradient>
        </defs>
        {/* 逆光轮廓 */}
        <path d={FACE} fill="none" stroke={rim} strokeWidth={12} opacity={0.22 * rimStrength} filter={`url(#sp-rim-${uid})`} />
        {/* 剪影 */}
        <path d={FACE} fill={`url(#sp-fill-${uid})`} />
        {/* 极细边缘光 */}
        <path d={FACE} fill="none" stroke={rim} strokeWidth={2.2} opacity={0.3 * rimStrength} />
        {/* 碎发：沿后脑勺的细线 */}
        <path d="M128 190 C142 250 140 330 128 400 M150 170 C168 240 166 340 150 420" fill="none" stroke={rim} strokeWidth={1.2} opacity={0.12} />
      </svg>
    </div>
  );
};

/* 特写场景：侧脸 + 窗光/绿灯 + 雾 */
export const ProfileScene: React.FC<{
  f: number;
  side?: "left" | "right";
  glow?: string;
  bg?: [string, string, string];
  drift?: number;
}> = ({ f, side = "left", glow = "#F3D7A0", bg = ["#070A0E", "#0D141B", "#05080B"], drift = 0 }) => {
  const dust = (i: number) => {
    const x = Math.sin(i * 127.1 + 3.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return (
    <AbsoluteFill style={{ background: bg[2] }}>
      <AbsoluteFill style={{ background: `linear-gradient(160deg, ${bg[0]} 0%, ${bg[1]} 54%, ${bg[2]} 100%)` }} />
      {/* 侧后方光 */}
      <div
        style={{
          position: "absolute",
          left: side === "left" ? 300 : 900,
          top: 120,
          width: 1100,
          height: 900,
          background: `radial-gradient(ellipse 50% 50% at 50% 40%, ${glow}55 0%, ${glow}18 38%, transparent 72%)`,
          filter: "blur(24px)",
          transform: `translateX(${Math.sin(f / 90) * 10 + drift}px)`,
        }}
      />
      {/* 窗格光斑 */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 980 + i * 120,
            top: 80 + i * 90,
            width: 220,
            height: 420,
            background: `linear-gradient(180deg, ${glow}22 0%, transparent 90%)`,
            transform: "rotate(8deg)",
            filter: "blur(8px)",
          }}
        />
      ))}
      {/* 尘埃 */}
      {Array.from({ length: 40 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 300 + dust(i) * 1500,
            top: ((dust(i + 9) * 900 + f * 0.3) % 900),
            width: 1.6 + dust(i + 3) * 2,
            height: 1.6 + dust(i + 3) * 2,
            borderRadius: "50%",
            background: "#FFE9C6",
            opacity: 0.16 + dust(i + 5) * 0.32,
          }}
        />
      ))}
      <SideProfile x={side === "left" ? -80 : 460} y={-30} scale={1.32} flip={side === "right"} rim={glow} />
      {/* 底部压暗 */}
      <div style={{ position: "absolute", left: 0, top: 820, width: "100%", height: 260, background: "linear-gradient(180deg, transparent, rgba(0,0,0,0.75))" }} />
    </AbsoluteFill>
  );
};
