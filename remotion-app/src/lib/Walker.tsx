import React from "react";

/** 走路剪影：7.5 头身比例，四肢随相位摆动，带冷色轮廓光。 */
export const Walker: React.FC<{
  phase: number;
  scale?: number;
  color?: string;
  rim?: string;
}> = ({ phase, scale = 1, color = "#05070d", rim = "rgba(126,216,233,0.20)" }) => {
  const sw = Math.sin(phase) * 21;
  const lift = Math.abs(Math.cos(phase)) * 9;
  const bob = Math.abs(Math.sin(phase)) * 2.5;

  // 真人比例：头 34，躯干 66，腿 96（约 7 头身）
  // 膝盖用二次贝塞尔前屈，前后腿错开
  const legA = `M40,112 Q${40 + sw * 0.85},${156 + Math.abs(sw) * 0.15},${38 + sw},208`;
  const legB = `M52,112 Q${52 - sw * 0.75},${156 + lift * 0.35},${54 - sw * 0.92},${208 - lift}`;
  const armA = `M34,62 Q${30 - sw * 0.75},94,${28 - sw * 0.9},126`;
  const armB = `M58,62 Q${62 + sw * 0.75},94,${64 + sw * 0.9},126`;

  return (
    <svg
      width={92 * scale}
      height={244 * scale}
      viewBox="0 0 92 244"
      style={{ overflow: "visible", transform: `translateY(${-bob}px)` }}
    >
      <defs>
        <filter id="walkerGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* 轮廓光 */}
      <g
        stroke={rim}
        strokeWidth={11}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        filter="url(#walkerGlow)"
        opacity={0.42}
      >
        <path d={legA} />
        <path d={legB} />
        <path d="M32,60 Q46,52 60,60 L63,112 Q46,120 29,112 Z" />
        <ellipse cx="46" cy="28" rx="15" ry="17" />
      </g>

      {/* 腿 */}
      <g stroke={color} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={legA} />
        <path d={legB} />
      </g>

      {/* 躯干 + 头 */}
      <g fill={color}>
        <path d="M32,60 Q46,52 60,60 L63,112 Q46,120 29,112 Z" />
        <ellipse cx="46" cy="28" rx="15" ry="17" />
        <rect x="39" y="41" width="14" height="12" rx="5" />
      </g>

      {/* 手臂画在最上层，避免被躯干覆盖 */}
      <g stroke={color} strokeWidth={10.5} strokeLinecap="round" fill="none">
        <path d={armA} />
        <path d={armB} />
      </g>
      <g stroke={rim} strokeWidth={13} strokeLinecap="round" fill="none" opacity={0.3} filter="url(#walkerGlow)">
        <path d={armA} />
        <path d={armB} />
      </g>

      {/* 衣摆高光 */}
      <path d="M32,60 Q46,52 60,60 L59,74 Q46,68 33,74 Z" fill="rgba(180,200,230,0.06)" />
    </svg>
  );
};