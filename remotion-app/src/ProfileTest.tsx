import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ProfileScene } from "./lib/SideProfile";
import { FilmLook } from "./lib/FilmLook";
import { useFontReady } from "./lib/Stage";

export const ProfileTest: React.FC = () => {
  useFontReady();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FilmLook bloom={0.3} halation={0.16} paper={0.1} grain={0.06} vignette={0.55} warm={0.2}>
        <ProfileScene f={f} side="right" glow="#7BE8C0" bg={["#04070A", "#081019", "#030506"]} />
      </FilmLook>
      <div style={{ position: "absolute", left: 0, top: 900, width: "100%", textAlign: "center", fontFamily: 'NotoSerifSC, serif', fontSize: 44, color: "#EDF0EA", textShadow: "0 3px 16px rgba(0,0,0,0.8)" }}>
        身边的那个人，也只是个普通女人。
      </div>
    </AbsoluteFill>
  );
};
