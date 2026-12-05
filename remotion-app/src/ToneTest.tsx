import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ToneSheet } from "./lib/ToneStudy";
import { useFontReady } from "./lib/Stage";

export const ToneTest: React.FC = () => {
  useFontReady();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <ToneSheet f={f} />
    </AbsoluteFill>
  );
};