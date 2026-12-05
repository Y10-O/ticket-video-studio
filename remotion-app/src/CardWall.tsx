import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const COLS = 16;
const ROWS = 16;
const CW = 108;
const CH = 62;
const GAP = 6;

const EASE = [0.16, 1, 0.3, 1] as const;

function Card({ i, red }: { i: number; red: number }) {
  const t = Math.round(red);
  const bg = `rgba(${18 + (64 - 18) * red}, ${24 + (14 - 24) * red}, ${44 + (20 - 44) * red}, ${0.88 + 0.06 * red})`;
  const border = `rgba(${54 + (168 - 54) * red}, ${66 + (48 - 66) * red}, ${96 + (58 - 96) * red}, 0.78)`;
  const ink = red > 0.5 ? "rgba(226,132,132,0.92)" : "rgba(128,140,168,0.85)";
  return (
    <div
      style={{
        width: CW,
        height: CH,
        borderRadius: 5,
        background: bg,
        border: `1px solid ${border}`,
        padding: "6px 7px",
        boxSizing: "border-box",
        overflow: "hidden",
        boxShadow: red > 0.5 ? "0 0 12px rgba(190,60,70,0.18)" : "none",
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 600, color: ink, fontFamily: "Noto Serif SC, serif" }}>
        {`定理 ${1000 + ((i * 37) % 9000)}`}
      </div>
      <div style={{ fontSize: 11, color: red > 0.5 ? "rgba(200,110,110,0.75)" : "rgba(110,120,148,0.7)", fontFamily: "Noto Serif SC, serif" }}>
        前提：黎曼猜想
      </div>
    </div>
  );
}

export const CardWall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  // 整墙滚入
  const enter = spring({ frame, fps, config: { damping: 18, mass: 0.8 } });
  const scroll = t * 26 - 80;

  // 红色从右向左蔓延，1.3s 完成
  const spreadCol = COLS * (1 - interpolate(t, [0.25, 1.55], [0, 1], { extrapolateRight: "clamp" }));
  // 节拍冲击
  const beatPhase = (t % (60 / 143.55)) / (60 / 143.55);
  const punch = Math.exp(-beatPhase * 9) * 1;

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060c", overflow: "hidden" }}>
      {/* 背景冷光 */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(900px 600px at 50% 92%, rgba(60,12,18,0.55), rgba(4,6,12,0) 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: (COLS * (CW + GAP) - GAP) * 1.1,
          height: (ROWS * (CH + GAP) - GAP) * 1.1,
          transform: `translate(-50%, -50%) translateY(${scroll}px) scale(${1 + 0.02 * punch})`,
          display: "grid",
          gridTemplateColumns: `repeat(${COLS}, ${CW}px)`,
          gap: GAP,
          opacity: enter,
        }}
      >
        {Array.from({ length: COLS * ROWS }).map((_, i) => {
          const ci = i % COLS;
          const red = ci >= spreadCol ? 1 : 0;
          return <Card key={i} i={i} red={red} />;
        })}
      </div>
      {/* 节拍白闪 */}
      <AbsoluteFill style={{ background: "#fff8ee", opacity: 0.05 * punch }} />
    </AbsoluteFill>
  );
};