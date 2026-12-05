import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, FONT } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";
import { MONO, P, Paper, SERIF_EN, ip } from "./ScenesLetter";
import { LineScene } from "./LineScene";

/* ============================================================
   人物 / 场景镜：暗色纸 + 白线描 + 一束光
   参考片语言，但线是暖白、纸是深褐，和本期「旧信」统一
   variants: room（外祖母与少年）/ store（雨夜便利店）
   ============================================================ */

export const LetterStageScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const variant: "room" | "store" = scene.variant ?? "room";
  const isRoom = variant === "room";
  const accent = isRoom ? "#D8A87E" : "#8FB0B8";
  const appear = ip(f, [10, 34], [0, 1]);
  const line = ip(f, [24, 60], [0, 1]);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Paper dark />
      {/* 场景线描 */}
      <LineScene
        variant={variant}
        light
        x={700}
        y={30}
        w={1220}
        h={920}
        opacity={0.92}
        delay={4}
      />
      {/* 光 */}
      <AbsoluteFill
        style={{
          background: isRoom
            ? "linear-gradient(112deg, transparent 34%, rgba(255,224,180,0.16) 55%, transparent 78%)"
            : "linear-gradient(250deg, transparent 40%, rgba(180,210,225,0.12) 60%, transparent 80%)",
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 46%, transparent 42%, rgba(12,10,8,0.72) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* HUD */}
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 62,
          fontFamily: FONT,
          fontSize: 27,
          letterSpacing: 5,
          color: "rgba(232,220,196,0.55)",
        }}
      >
        {scene.tl ?? (isRoom ? "〔 05 〕 亲情" : "〔 06 〕 爱情")}
      </div>
      <div
        style={{
          position: "absolute",
          right: 96,
          top: 64,
          fontFamily: MONO,
          fontSize: 19,
          letterSpacing: 3,
          color: "rgba(232,220,196,0.45)",
        }}
      >
        {scene.tr ?? (isRoom ? "FAMILY · 8 MONTHS" : "LOVE · 3 MONTHS")}
      </div>

      {/* 角落叙事 */}
      <div style={{ position: "absolute", left: 112, bottom: 336, width: 600, opacity: appear }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 22,
            letterSpacing: 5,
            color: accent,
            marginBottom: 14,
          }}
        >
          {scene.kicker ?? (isRoom ? "母亲走后的第八个月" : "分手后的第三个月")}
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 58,
            lineHeight: 1.48,
            fontWeight: 600,
            letterSpacing: 3,
            color: "#EFE2C9",
            transform: `translateY(${(1 - appear) * 16}px)`,
          }}
        >
          {scene.event ?? (isRoom ? "你在超市拿起她常买的那款酱油。" : "便利店的音响里，忽然响起你们的那首歌。")}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 112,
          top: 236,
          opacity: line,
          display: "flex",
          alignItems: "baseline",
          gap: 18,
        }}
      >
        <div style={{ fontFamily: SERIF_EN, fontSize: 96, lineHeight: 1, color: accent, opacity: 0.92 }}>
          {scene.month ?? (isRoom ? "08" : "03")}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 26, letterSpacing: 3, color: "rgba(232,220,196,0.55)" }}>
          {scene.unit ?? "个月"}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 112,
          bottom: 262,
          width: 680,
          opacity: line,
          fontFamily: FONT,
          fontSize: 29,
          lineHeight: 1.7,
          letterSpacing: 1.5,
          color: "rgba(232,220,196,0.66)",
        }}
      >
        {scene.detail ?? (isRoom ? "瓶子上的标签，还是她喜欢的那个红色。" : "你蹲下来，假装在系鞋带。")}
      </div>

      {/* 时间线 */}
      <div
        style={{
          position: "absolute",
          left: 118,
          right: 118,
          top: 138,
          opacity: line * 0.28,
        }}
      >
        <div style={{ position: "relative", height: 1.5, background: "rgba(232,220,196,0.28)" }}>
          <div
            style={{
              position: "absolute",
              left: ip(f, [40, 80], [0, 100]) + "%",
              top: -5,
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: accent,
              transform: "translateX(-50%)",
            }}
          />
        </div>

      </div>

    </AbsoluteFill>
  );
};