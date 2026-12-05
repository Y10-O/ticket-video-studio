import React from "react";
import { AbsoluteFill } from "remotion";

/* 本期封面：暗房胶片（抖音竖屏 3:4，1080×1440） */

const DK = {
  bg: "#060605",
  amber: "#E8A45C",
  amberLight: "#F6C98A",
  milk: "#F0E7D6",
  dim: "#9C9184",
  dev: "#6FA4AE",
  line: "rgba(240,231,214,0.22)",
};
const FONT = 'SimSun, "宋体", serif';
const MONO = '"JetBrains Mono", Consolas, monospace';

const FilmBand: React.FC<{ top: number; cells: number; lit: number; h?: number }> = ({ top, cells, lit, h = 96 }) => {
  const cw = 1000 / cells;
  return (
    <div style={{ position: "absolute", left: 40, top, width: 1000, height: h }}>
      <div style={{ position: "absolute", inset: 0, background: "#0B0A08", border: `1px solid ${DK.line}` }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 3,
          height: 12,
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0px, transparent 11px, rgba(240,231,214,0.3) 11px, rgba(240,231,214,0.3) 22px, transparent 22px, transparent 34px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 3,
          height: 12,
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0px, transparent 11px, rgba(240,231,214,0.3) 11px, rgba(240,231,214,0.3) 22px, transparent 22px, transparent 34px)",
        }}
      />
      <div style={{ position: "absolute", left: 0, top: 17, height: h - 34, display: "flex" }}>
        {Array.from({ length: cells }).map((_, i) => (
          <div
            key={i}
            style={{
              width: cw,
              height: "100%",
              borderRight: i === cells - 1 ? "none" : "1px solid rgba(240,231,214,0.12)",
              background: i < lit ? "rgba(232,164,92,0.16)" : "transparent",
              boxShadow: i < lit ? "inset 0 0 26px rgba(232,164,92,0.24)" : "none",
            }}
          />
        ))}
      </div>
    </div>
  );
};

export const CoverDarkroomPortrait: React.FC = () => (
  <AbsoluteFill style={{ background: DK.bg }}>
    {/* 背景融合色 */}
    <div
      style={{
        position: "absolute",
        left: -420,
        top: -300,
        width: 1300,
        height: 1300,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,132,52,0.95) 0%, transparent 62%)",
        opacity: 0.17,
        filter: "blur(12px)",
        mixBlendMode: "screen",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 520,
        top: 820,
        width: 1100,
        height: 1100,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(70,148,164,0.95) 0%, transparent 64%)",
        opacity: 0.16,
        filter: "blur(14px)",
        mixBlendMode: "screen",
      }}
    />
    <AbsoluteFill
      style={{
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(232,164,92,0.05) 0px, rgba(232,164,92,0.05) 1px, transparent 1px, transparent 7px)",
        opacity: 0.45,
        maskImage: "linear-gradient(90deg, rgba(0,0,0,0.9), transparent 52%)",
        WebkitMaskImage: "linear-gradient(90deg, rgba(0,0,0,0.9), transparent 52%)",
      }}
    />
    <AbsoluteFill
      style={{ background: "radial-gradient(circle at 50% 44%, transparent 34%, rgba(0,0,0,0.84) 100%)" }}
    />

    {/* 顶部胶片 */}
    <FilmBand top={64} cells={12} lit={8} h={88} />

    {/* 编号 */}
    <div style={{ position: "absolute", left: 64, top: 186, fontFamily: MONO, fontSize: 17, letterSpacing: 4, color: DK.amber }}>
      FRAME 01 / WHY FIRST LOVE STAYS
    </div>

    {/* 标题 */}
    <div style={{ position: "absolute", left: 60, top: 250 }}>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 150,
          lineHeight: 1,
          letterSpacing: 16,
          color: DK.milk,
          fontWeight: 700,
          textShadow: "0 10px 60px rgba(232,164,92,0.3)",
        }}
      >
        初恋
      </div>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 82,
          lineHeight: 1.32,
          letterSpacing: 8,
          color: DK.amberLight,
          marginTop: 26,
        }}
      >
        为什么
        <br />
        这么难忘
      </div>
    </div>

    {/* 数据带 */}
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 742,
        width: 960,
        paddingTop: 26,
        borderTop: "1px solid rgba(232,164,92,0.5)",
      }}
    >
      <div style={{ display: "flex", gap: 0 }}>
        {[
          ["15–18", "岁 · 记忆峰值"],
          ["17", "岁 · 歌曲粘连"],
        ].map(([n, l], i) => (
          <div
            key={i}
            style={{
              width: 480,
              paddingLeft: i === 0 ? 0 : 44,
              borderLeft: i === 0 ? "none" : "1px solid rgba(240,231,214,0.14)",
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 100, fontWeight: 700, lineHeight: 1, color: DK.amberLight, letterSpacing: -2 }}>
              {n}
            </div>
            <div style={{ fontFamily: FONT, fontSize: 30, color: DK.dim, marginTop: 12, letterSpacing: 2 }}>{l}</div>
          </div>
        ))}
      </div>
    </div>

    {/* 一句话 */}
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 946,
        width: 900,
        fontFamily: FONT,
        fontSize: 42,
        lineHeight: 1.55,
        letterSpacing: 3,
        color: "rgba(240,231,214,0.8)",
      }}
    >
      不是他有多好，
      <br />
      是那几年被单独高亮。
    </div>

    {/* 年龄刻度尺：高亮 13–18 */}
    <div style={{ position: "absolute", left: 60, top: 1136, width: 960, height: 90 }}>
      <div style={{ position: "absolute", left: 0, top: 30, width: 960, height: 1, background: "rgba(240,231,214,0.28)" }} />
      <div
        style={{
          position: "absolute",
          left: `${(13 / 80) * 960}px`,
          top: 18,
          width: `${((18 - 13) / 80) * 960}px`,
          height: 25,
          background: "rgba(232,164,92,0.35)",
          borderLeft: "1px solid rgba(232,164,92,0.9)",
          borderRight: "1px solid rgba(232,164,92,0.9)",
        }}
      />
      {[0, 20, 40, 60, 80].map((a) => (
        <div key={a} style={{ position: "absolute", left: (a / 80) * 960, top: 30, width: 1, height: 9, background: "rgba(240,231,214,0.45)" }} />
      ))}
      {[0, 20, 40, 60, 80].map((a) => (
        <div key={a} style={{ position: "absolute", left: (a / 80) * 960 - 10, top: 48, fontFamily: MONO, fontSize: 15, color: "rgba(240,231,214,0.45)" }}>{a}</div>
      ))}
      <div style={{ position: "absolute", left: 0, top: -6, fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: "rgba(232,164,92,0.75)" }}>AGE / 记忆密度</div>
    </div>

    {/* 底部标注 */}
    <div style={{ position: "absolute", left: 60, top: 1330, width: 960, display: "flex", justifyContent: "space-between" }}>
      <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: "rgba(240,231,214,0.4)" }}>DARKROOM EXPOSURE</div>
      <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: "rgba(240,231,214,0.4)" }}>03:12 AM</div>
    </div>
  </AbsoluteFill>
);