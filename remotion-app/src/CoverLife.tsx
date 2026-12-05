import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

/* 本期封面：人生曲线（抖音竖屏 3:4，1080×1440） */

const L = {
  bg: "#05060a",
  gold: "#d8ae6e",
  goldL: "#f2d6a2",
  cream: "#f7f1e4",
  dim: "#b9ac97",
};
const FONT = 'SimSun, "宋体", serif';
const MONO = '"JetBrains Mono", Consolas, monospace';

const Person: React.FC<{ file: string; left: number; top: number; height: number; w: number }> = ({
  file,
  left,
  top,
  height,
  w,
}) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width: w,
      height,
      maskImage: "radial-gradient(ellipse 62% 58% at 50% 44%, #000 40%, rgba(0,0,0,0.5) 68%, transparent 90%)",
      WebkitMaskImage: "radial-gradient(ellipse 62% 58% at 50% 44%, #000 40%, rgba(0,0,0,0.5) 68%, transparent 90%)",
      filter: "brightness(1.05) drop-shadow(0 0 18px rgba(216,174,110,0.22))",
    }}
  >
    <Img src={staticFile(`images/life_curve/${file}`)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
  </div>
);

export const CoverLifePortrait: React.FC = () => (
  <AbsoluteFill style={{ background: L.bg }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(900px 700px at 50% 38%, rgba(74,50,24,0.62) 0%, transparent 64%), radial-gradient(700px 500px at 12% 88%, rgba(16,30,40,0.7) 0%, transparent 66%), linear-gradient(180deg,#080910 0%,#05060a 58%,#040509 100%)",
      }}
    />
    {Array.from({ length: 90 }).map((_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: (Math.sin(i * 127.1) * 0.5 + 0.5) * 1080,
          top: (Math.sin(i * 311.7 + 4) * 0.5 + 0.5) * 1440,
          width: 2 + (i % 3),
          height: 2 + (i % 3),
          borderRadius: "50%",
          background: i % 5 === 0 ? "rgba(242,214,162,0.55)" : "rgba(200,214,230,0.32)",
        }}
      />
    ))}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, transparent 52%, rgba(0,0,0,0.7) 100%)" }} />

    <div style={{ position: "absolute", left: 76, top: 66, fontFamily: MONO, fontSize: 20, letterSpacing: 6, color: L.gold }}>LIFE CURVE · 01</div>
    <div style={{ position: "absolute", right: 76, top: 68, fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: "rgba(185,172,151,0.65)" }}>1328 — 前 473</div>
    <div style={{ position: "absolute", left: 76, top: 108, width: 928, height: 1, background: "rgba(216,174,110,0.28)" }} />

    <div style={{ position: "absolute", left: 70, top: 170, fontFamily: FONT, fontSize: 132, fontWeight: 700, letterSpacing: 12, color: L.goldL, textShadow: "0 4px 30px rgba(0,0,0,0.7)" }}>
      人生曲线
    </div>
    <div style={{ position: "absolute", left: 76, top: 340, fontFamily: FONT, fontSize: 76, fontWeight: 500, letterSpacing: 6, color: L.cream }}>
      五个从谷底翻盘的人
    </div>
    <div style={{ position: "absolute", left: 80, top: 440, width: 150, height: 3, background: `linear-gradient(90deg, ${L.gold}, transparent)` }} />

    {/* 三条上升曲线 */}
    <svg width={1080} height={1440} viewBox="0 0 1080 1440" style={{ position: "absolute" }}>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M 20 ${738 - i * 12} C 280 ${728 - i * 12}, 520 ${690 - i * 12}, 740 ${620 - i * 12} S 960 ${548 - i * 12}, 1058 ${498 - i * 12}`}
          fill="none"
          stroke={i === 2 ? L.goldL : L.gold}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.85 - i * 0.12}
          filter="drop-shadow(0 0 10px rgba(216,174,110,0.5))"
        />
      ))}
    </svg>

    {/* 五个人 */}
    {[
      ["zhu.png", 8, 220, "朱元璋", "1328—1398"],
      ["chonger.png", 228, 184, "重耳", "前 656—前 628"],
      ["goujian.png", 412, 205, "勾践", "前 496—前 465"],
      ["suwu.png", 617, 222, "苏武", "前 100—前 81"],
      ["fanzhongyan.png", 839, 222, "范仲淹", "989—1052"],
    ].map(([file, x, w, name, span]) => (
      <React.Fragment key={name as string}>
        <Person file={file as string} left={x as number} top={452} height={292} w={w as number} />
        <div style={{ position: "absolute", left: (x as number) - 20, top: 772, width: (w as number) + 40, textAlign: "center" }}>
          <div style={{ fontFamily: FONT, fontSize: 30, letterSpacing: 2, color: L.goldL }}>{name}</div>
          <div style={{ fontFamily: MONO, fontSize: 13, letterSpacing: 0.5, color: L.dim, marginTop: 4 }}>{span}</div>
        </div>
      </React.Fragment>
    ))}

    <div style={{ position: "absolute", left: 76, top: 960, width: 928, height: 1, background: "rgba(216,174,110,0.22)" }} />
    <div style={{ position: "absolute", left: 74, top: 1000, fontFamily: FONT, fontSize: 106, fontWeight: 700, letterSpacing: 2, color: L.goldL }}>
      17 岁 <span style={{ color: L.dim, fontSize: 64 }}>→</span> 41 岁
    </div>
    <div style={{ position: "absolute", left: 78, top: 1138, fontFamily: FONT, fontSize: 38, letterSpacing: 3, color: "rgba(247,241,228,0.86)" }}>
      饿死全家的人，后来开了国
    </div>
    <div style={{ position: "absolute", right: 76, bottom: 52, fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: "rgba(185,172,151,0.5)" }}>
      明史 · 左传 · 国语 · 汉书 · 宋史
    </div>
  </AbsoluteFill>
);