import React from "react";
import { Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/* ============================================================
   Ambience · 环境声
   画面里有什么环境，就垫什么环境声：下雨 → rain，火车 → train，
   钟表特写 → clock，室内夜戏 → room，街景 → street，火 → fire。
   文件由 tools/make_ambience.py 生成（16s 无缝循环）。
   用法：在场景组件里 <Ambience name="rain" />，
   或在 content.json 的 scene 上写 "amb": "rain" / ["rain","room"]。
   ============================================================ */

/** 稀疏的环境声（钟、水滴）需要补一点增益，密集的雨反而要压住 */
export const AMB_GAIN: Record<string, number> = {
  clock: 1.9,
  room: 1.25,
  water: 1.15,
  street: 1.1,
  fire: 1.0,
  wind: 1.0,
  train: 1.0,
  rain: 1.0,
  "rain-window": 1.05,
};

export const Ambience: React.FC<{ name: string | string[]; volume?: number }> = ({ name, volume = 1 }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  // 场景首尾各留 0.8–1.2s 淡入淡出，避免环境声在切镜时突然断
  const fade = Math.min(1, f / 30) * Math.min(1, Math.max(0, (durationInFrames - f) / 36));
  const names = Array.isArray(name) ? name : [name];
  return (
    <>
      {names.map((n) => (
        <Audio
          key={n}
          loop
          src={staticFile(`audio/amb/${n}.wav`)}
          volume={Math.min(2.2, volume * (AMB_GAIN[n] ?? 1) * fade)}
        />
      ))}
    </>
  );
};