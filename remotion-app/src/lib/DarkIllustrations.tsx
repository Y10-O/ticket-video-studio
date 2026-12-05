import React from "react";

/* ============================================================
   darkroom 插画库：统一的线描 + 局部实色 + 光位
   所有图标 60×60 视图，线宽 2，暖金描边，暖白弱填充
   ============================================================ */

export const INK = "#F0E7D6";
export const GOLD = "#E8A45C";
export const GOLD_L = "#F6C98A";
export const RED = "#C8462C";
export const DEV = "#6FA4AE";

type IconProps = {
  kind: string;
  x?: number;
  y?: number;
  size?: number;
  color?: string;
  opacity?: number;
  fill?: string;
};

/** 60×60 线描图标：胶片格、列表行、小照片都用它 */
export const MiniIcon: React.FC<IconProps> = ({
  kind,
  x = 0,
  y = 0,
  size = 60,
  color = GOLD,
  opacity = 1,
  fill = "rgba(232,164,92,0.07)",
}) => {
  const s = size / 60;
  const common = {
    fill: "none",
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const soft = { ...common, strokeWidth: 1.4, opacity: 0.45 };
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      opacity={opacity}
      style={{ filter: "drop-shadow(0 0 5px rgba(232,164,92,0.28))" }}
    >
      {kind === "hand" && (
        <>
          <path d="M 4 30 C 14 26 22 28 30 33 C 38 38 46 38 56 31" {...common} />
          <path d="M 4 38 C 14 34 22 36 30 41 C 38 46 46 46 56 39" {...soft} />
          <path d="M 28 26 L 32 36 M 34 30 L 37 39" {...soft} />
        </>
      )}
      {kind === "letter" && (
        <>
          <rect x={8} y={16} width={44} height={28} rx={2} {...common} fill={fill} />
          <path d="M 8 16 L 30 34 L 52 16" {...common} />
          <path d="M 8 44 L 24 30 M 52 44 L 36 30" {...soft} />
        </>
      )}
      {kind === "umbrella" && (
        <>
          <path d="M 6 28 A 24 24 0 0 1 54 28 Z" {...common} fill={fill} />
          <path d="M 18 28 C 18 22 24 18 30 18 C 36 18 42 22 42 28" {...soft} />
          <path d="M 30 28 L 30 48 C 30 54 37 54 39 49" {...common} />
          <path d="M 30 8 L 30 14" {...soft} />
        </>
      )}
      {kind === "bike" && (
        <>
          <circle cx={15} cy={42} r={10} {...common} fill="none" />
          <circle cx={45} cy={42} r={10} {...common} fill="none" />
          <path d="M 15 42 L 25 24 L 40 24 L 45 42 M 25 24 L 33 42 M 40 24 L 36 18 L 44 18" {...common} />
          <path d="M 23 24 L 33 24" {...soft} />
        </>
      )}
      {kind === "heart" && (
        <>
          <path
            d="M 30 50 C 10 37 6 26 13 19 C 20 13 28 17 30 24 C 32 17 40 13 47 19 C 54 26 50 37 30 50 Z"
            {...common} fill={fill}
          />
          <path d="M 20 24 C 22 21 26 21 28 25" {...soft} />
        </>
      )}
      {kind === "photo" && (
        <>
          <rect x={8} y={10} width={44} height={40} rx={2} {...common} fill={fill} />
          <circle cx={21} cy={23} r={4.5} {...common} fill="none" />
          <path d="M 8 42 L 22 28 L 33 38 L 41 31 L 52 42" {...common} />
        </>
      )}
      {kind === "train" && (
        <>
          <rect x={8} y={18} width={44} height={26} rx={4} {...common} fill={fill} />
          <rect x={14} y={24} width={9} height={9} rx={1} {...soft} fill="none" />
          <rect x={26} y={24} width={9} height={9} rx={1} {...soft} fill="none" />
          <rect x={38} y={24} width={8} height={9} rx={1} {...soft} fill="none" />
          <circle cx={18} cy={48} r={3} {...common} fill="none" />
          <circle cx={42} cy={48} r={3} {...common} fill="none" />
          <path d="M 4 54 L 56 54" {...soft} />
        </>
      )}
      {kind === "speech" && (
        <>
          <path d="M 8 12 H 52 V 38 H 30 L 19 49 L 19 38 H 8 Z" {...common} fill={fill} />
          <path d="M 16 22 H 44 M 16 29 H 36" {...soft} />
        </>
      )}
      {kind === "camera" && (
        <>
          <rect x={7} y={19} width={46} height={28} rx={4} {...common} fill={fill} />
          <circle cx={30} cy={33} r={9.5} {...common} fill="none" />
          <circle cx={30} cy={33} r={4} {...soft} fill="none" />
          <rect x={22} y={12} width={15} height={7} rx={2} {...common} fill="none" />
          <circle cx={45} cy={25} r={2} fill={GOLD_L} stroke="none" />
        </>
      )}
      {kind === "tear" && (
        <>
          <path
            d="M 30 10 C 40 25 47 34 47 41 A 17 17 0 0 1 13 41 C 13 34 20 25 30 10 Z"
            {...common} fill="rgba(111,164,174,0.14)"
          />
          <path d="M 23 40 C 24 44 27 46 30 46" {...soft} />
        </>
      )}
      {kind === "clock" && (
        <>
          <circle cx={30} cy={30} r={22} {...common} fill={fill} />
          <path d="M 30 16 L 30 30 L 40 36" {...common} />
          <path d="M 30 10 L 30 13 M 30 47 L 30 50 M 10 30 L 13 30 M 47 30 L 50 30" {...soft} />
        </>
      )}
      {kind === "moon" && (
        <>
          <path d="M 38 8 A 22 22 0 1 0 38 52 A 17 17 0 0 1 38 8 Z" {...common} fill={fill} />
          <path d="M 18 22 L 18 22 M 22 36 L 22 36" {...soft} />
        </>
      )}
      {kind === "vinyl" && (
        <>
          <circle cx={30} cy={30} r={22} {...common} fill={fill} />
          <circle cx={30} cy={30} r={16} {...soft} fill="none" />
          <circle cx={30} cy={30} r={11} {...soft} fill="none" />
          <circle cx={30} cy={30} r={4} fill={GOLD_L} stroke="none" opacity={0.8} />
        </>
      )}
      {kind === "globe" && (
        <>
          <circle cx={30} cy={30} r={22} {...common} fill={fill} />
          <ellipse cx={30} cy={30} rx={9} ry={22} {...soft} fill="none" />
          <path d="M 8 30 H 52 M 12 18 H 48 M 12 42 H 48" {...soft} />
        </>
      )}
      {kind === "key" && (
        <>
          <circle cx={18} cy={20} r={9} {...common} fill="none" />
          <path d="M 25 27 L 48 50 M 40 42 L 46 36 M 47 49 L 53 43" {...common} />
        </>
      )}
      {kind === "notes" && (
        <>
          <rect x={12} y={8} width={36} height={44} rx={2} {...common} fill={fill} />
          <path d="M 19 18 H 41 M 19 26 H 41 M 19 34 H 34" {...soft} />
          <path d="M 12 8 L 20 8 L 20 14" {...common} />
        </>
      )}
      {kind === "drawer" && (
        <>
          <rect x={8} y={12} width={44} height={38} rx={3} {...common} fill={fill} />
          <path d="M 8 26 H 52 M 8 38 H 52" {...common} />
          <path d="M 26 19 H 34 M 26 32 H 34 M 26 44 H 34" {...soft} />
        </>
      )}
    </g>
  );
};

/** 小照片：白边 + 内图 + 一行手写标注 */
export const MiniPhoto: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  icon?: string;
  rot?: number;
  caption?: string;
  color?: string;
  paper?: string;
  dim?: number;
}> = ({ x, y, w, h, icon = "photo", rot = 0, caption, color = "#E8A45C", paper = "#E7DCC4", dim = 1 }) => {
  const pad = Math.max(6, w * 0.06);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot} ${w / 2} ${h / 2})`} opacity={dim}>
      <rect x={0} y={0} width={w} height={h} fill={paper} opacity={0.9} />
      <rect x={0} y={0} width={w} height={h} fill="#000" opacity={0.04} />
      <rect x={pad} y={pad} width={w - pad * 2} height={h - pad * 2 - (caption ? 18 : 0)} fill="#17130F" />
      <ellipse
        cx={w / 2}
        cy={pad + (h - pad * 2 - (caption ? 18 : 0)) / 2}
        rx={(w - pad * 2) * 0.62}
        ry={(h - pad * 2) * 0.62}
        fill="rgba(255,214,150,0.08)"
      />
      <g transform={`translate(${w / 2 - (w - pad * 2) * 0.4} ${pad + (h - pad * 2 - (caption ? 18 : 0)) / 2 - (w - pad * 2) * 0.4})`}>
        <MiniScene kind={icon} x={0} y={0} w={(w - pad * 2) * 0.8} h={(w - pad * 2) * 0.8} lit={1} color={GOLD_L} />
      </g>
      {caption ? (
        <text x={pad} y={h - 12} fontFamily="monospace" fontSize={11} fill="rgba(40,32,24,0.7)" letterSpacing={1}>
          {caption}
        </text>
      ) : null}
    </g>
  );
};

/** 胶片帧格内的缩微场景（用于 12 格与题卡） */
export const MiniScene: React.FC<{
  kind: string;
  x: number;
  y: number;
  w: number;
  h: number;
  lit?: number;
  color?: string;
}> = ({ kind, x, y, w, h, lit = 1, color = "#E8A45C" }) => {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const s = Math.min(w, h) / 90;
  const op = 0.28 + 0.62 * lit;
  const common = {
    fill: "none",
    stroke: color,
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    opacity: op,
  };
  const SCENE_KINDS = ["window", "bus", "desk", "roof", "sea", "class"];
  const iconSize = Math.min(w, h) * 0.82;
  return (
    <g style={{ filter: "drop-shadow(0 0 6px rgba(232,164,92,0.22))" }}>
      {!SCENE_KINDS.includes(kind) ? (
        <g transform={`translate(${cx - iconSize / 2} ${cy - iconSize / 2})`}>
          <MiniIcon kind={kind} size={iconSize} color={color} opacity={op} />
        </g>
      ) : null}
      {kind === "window" && (
        <g {...common}>
          <rect x={cx - 26 * s} y={cy - 26 * s} width={52 * s} height={52 * s} rx={2} />
          <line x1={cx} y1={cy - 26 * s} x2={cx} y2={cy + 26 * s} />
          <line x1={cx - 26 * s} y1={cy} x2={cx + 26 * s} y2={cy} />
          <path d={`M ${cx - 18 * s} ${cy + 16 * s} L ${cx + 6 * s} ${cy - 8 * s}`} opacity={0.6} />
        </g>
      )}
      {kind === "bus" && (
        <g {...common}>
          <rect x={cx - 32 * s} y={cy - 22 * s} width={64 * s} height={38 * s} rx={4 * s} />
          <rect x={cx - 26 * s} y={cy - 16 * s} width={18 * s} height={14 * s} rx={1} />
          <rect x={cx - 2 * s} y={cy - 16 * s} width={18 * s} height={14 * s} rx={1} />
          <circle cx={cx - 18 * s} cy={cy + 20 * s} r={5 * s} />
          <circle cx={cx + 18 * s} cy={cy + 20 * s} r={5 * s} />
        </g>
      )}
      {kind === "desk" && (
        <g {...common}>
          <path d={`M ${cx - 34 * s} ${cy + 8 * s} L ${cx + 34 * s} ${cy + 4 * s}`} />
          <path d={`M ${cx - 26 * s} ${cy + 8 * s} L ${cx - 22 * s} ${cy + 30 * s}`} />
          <path d={`M ${cx + 26 * s} ${cy + 6 * s} L ${cx + 22 * s} ${cy + 28 * s}`} />
          <rect x={cx - 18 * s} y={cy - 26 * s} width={36 * s} height={26 * s} />
          <line x1={cx} y1={cy - 26 * s} x2={cx} y2={cy} />
        </g>
      )}
      {kind === "roof" && (
        <g {...common}>
          <path d={`M ${cx - 36 * s} ${cy + 10 * s} L ${cx - 24 * s} ${cy - 14 * s} L ${cx + 24 * s} ${cy - 14 * s} L ${cx + 36 * s} ${cy + 10 * s}`} />
          <circle cx={cx - 10 * s} cy={cy - 2 * s} r={4 * s} />
          <circle cx={cx + 12 * s} cy={cy - 2 * s} r={4 * s} />
        </g>
      )}
      {kind === "sea" && (
        <g {...common}>
          <path d={`M ${cx - 34 * s} ${cy + 10 * s} Q ${cx - 17 * s} ${cy + 2 * s} ${cx} ${cy + 10 * s} T ${cx + 34 * s} ${cy + 10 * s}`} />
          <path d={`M ${cx - 34 * s} ${cy + 22 * s} Q ${cx - 17 * s} ${cy + 14 * s} ${cx} ${cy + 22 * s} T ${cx + 34 * s} ${cy + 22 * s}`} opacity={0.5} />
          <path d={`M ${cx + 18 * s} ${cy - 26 * s} L ${cx + 18 * s} ${cy + 4 * s} L ${cx + 26 * s} ${cy - 2 * s} Z`} />
        </g>
      )}
      {kind === "class" && (
        <g {...common}>
          <rect x={cx - 30 * s} y={cy - 24 * s} width={60 * s} height={26 * s} />
          <line x1={cx} y1={cy - 24 * s} x2={cx} y2={cy + 2 * s} />
          <rect x={cx - 26 * s} y={cy + 10 * s} width={52 * s} height={12 * s} />
        </g>
      )}
    </g>
  );
};