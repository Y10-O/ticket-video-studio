import React from "react";
import { AbsoluteFill } from "remotion";
import content from "./data/current.json";

const SERIF = 'STZhongsong,"华文中宋",STSong,SimSun,serif';
const OMONO = 'Consolas,"JetBrains Mono",monospace';

const O = {
  bg: "#05070A",
  indigo: "#6E62C8",
  amber: "#E0A34E",
  cream: "#F2EFE6",
  dim: "#8B8C9B",
};

const data = content as any;
const cd = data.coverData ?? {};
const line1: string = cd.line1 ?? "谁先抵达";
const line2: string = cd.line2 ?? "AGI？";
const kicker: string = cd.kicker ?? "OBSERVATION LOG / 2026-11";
const k1: [string, string] = cd.k1 ?? ["BEST ARC-AGI-2", "95.8%"];
const k2: [string, string] = cd.k2 ?? ["JUDGES", "0"];
const note: string = data.coverNote ?? "";
const meta: string = cd.meta ?? "6 LABS · 5 TIMELINES · 3 DEFINITIONS";

const Backdrop: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const dots = Array.from({ length: 120 }).map((_, i) => {
    const x = ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;
    const y = ((Math.sin(i * 91.7 + 71.3) * 43758.5453) % 1 + 1) % 1;
    return { x: x * w, y: y * h, r: 0.7 + (i % 5) * 0.3, a: 0.2 + (i % 7) * 0.07 };
  });
  return (
    <>
      <AbsoluteFill style={{ background: O.bg }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(${w * 0.72}px ${h * 0.8}px at 34% 36%, #12102A 0%, #080A12 54%, #05070A 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(${w * 0.5}px ${h * 0.45}px at 92% 96%, rgba(224,163,78,0.10) 0%, transparent 66%)`,
        }}
      />
      <AbsoluteFill
        style={{
          transform: "rotate(-9deg) scale(1.3)",
          opacity: 0.6,
          backgroundImage:
            "linear-gradient(rgba(110,98,200,0.11) 1px, transparent 1px), linear-gradient(90deg, rgba(110,98,200,0.11) 1px, transparent 1px)",
          backgroundSize: "150px 150px",
          maskImage: "radial-gradient(ellipse at 40% 46%, #000 16%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(ellipse at 40% 46%, #000 16%, transparent 78%)",
        }}
      />
      {dots.map((d, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: d.x,
            top: d.y,
            width: d.r * 2,
            height: d.r * 2,
            borderRadius: "50%",
            background: `rgba(226,222,244,${d.a})`,
          }}
        />
      ))}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 44% 48%, transparent 34%, rgba(0,0,0,0.72) 100%)` }} />
      <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: "overlay" }}>
        <svg width="100%" height="100%">
          <filter id="obscovergrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#obscovergrain)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};

/** 16:9 通用封面 */
export const CoverObs: React.FC = () => (
  <AbsoluteFill>
    <Backdrop w={1920} h={1080} />
    <div style={{ position: "absolute", left: 96, top: 74, fontFamily: OMONO, fontSize: 20, letterSpacing: 4, color: O.amber }}>{kicker}</div>
    <div style={{ position: "absolute", left: 96, top: 112, width: 120, height: 2, background: O.amber, opacity: 0.85 }} />
    <div style={{ position: "absolute", left: 90, top: 300 }}>
      <div style={{ fontFamily: SERIF, fontSize: 104, letterSpacing: 6, color: O.cream, lineHeight: 1.16 }}>{line1}</div>
      <div style={{ fontFamily: OMONO, fontSize: 196, fontWeight: 700, letterSpacing: 2, color: O.amber, lineHeight: 1.06 }}>{line2}</div>
    </div>
    <div style={{ position: "absolute", left: 1380, top: 236, width: 1, height: 620, background: "linear-gradient(180deg, transparent, rgba(224,163,78,0.45), transparent)" }} />
    <div style={{ position: "absolute", left: 1430, top: 268 }}>
      <div style={{ fontFamily: OMONO, fontSize: 17, letterSpacing: 2.6, color: O.dim }}>{k1[0]}</div>
      <div style={{ fontFamily: OMONO, fontSize: 96, fontWeight: 700, color: O.amber, marginTop: 8, lineHeight: 1 }}>{k1[1]}</div>
    </div>
    <div style={{ position: "absolute", left: 1430, top: 566 }}>
      <div style={{ fontFamily: OMONO, fontSize: 17, letterSpacing: 2.6, color: O.dim }}>{k2[0]}</div>
      <div style={{ fontFamily: OMONO, fontSize: 96, fontWeight: 700, color: O.cream, marginTop: 8, lineHeight: 1 }}>{k2[1]}</div>
    </div>
    <div style={{ position: "absolute", left: 96, top: 902, width: 1728, height: 1, background: "linear-gradient(90deg, rgba(224,163,78,0.55), rgba(110,98,200,0.18), transparent)" }} />
    <div style={{ position: "absolute", left: 96, top: 930, fontFamily: SERIF, fontSize: 34, letterSpacing: 1.4, color: "rgba(238,234,224,0.86)" }}>{note}</div>
  </AbsoluteFill>
);

/** 抖音竖版封面（1080×1440，3:4） */
export const CoverObsPortrait: React.FC = () => (
  <AbsoluteFill>
    <Backdrop w={1080} h={1440} />
    <div style={{ position: "absolute", left: 72, top: 84, fontFamily: OMONO, fontSize: 18, letterSpacing: 3, color: O.amber }}>{kicker}</div>
    <div style={{ position: "absolute", left: 72, top: 124, width: 110, height: 2, background: O.amber, opacity: 0.85 }} />
    <div style={{ position: "absolute", left: 66, top: 300 }}>
      <div style={{ fontFamily: SERIF, fontSize: 104, letterSpacing: 6, color: O.cream, lineHeight: 1.16 }}>{line1}</div>
      <div style={{ fontFamily: OMONO, fontSize: 210, fontWeight: 700, letterSpacing: 2, color: O.amber, lineHeight: 1.08 }}>{line2}</div>
    </div>
    <div style={{ position: "absolute", left: 72, top: 712, fontFamily: OMONO, fontSize: 26, letterSpacing: 4, color: "rgba(200,198,220,0.72)" }}>{meta}</div>
    <div style={{ position: "absolute", left: 72, top: 812, width: 936, height: 1, background: "rgba(110,98,200,0.4)" }} />
    <div style={{ position: "absolute", left: 76, top: 852 }}>
      <div style={{ fontFamily: OMONO, fontSize: 17, letterSpacing: 2.6, color: O.dim }}>{k1[0]}</div>
      <div style={{ fontFamily: OMONO, fontSize: 104, fontWeight: 700, color: O.amber, marginTop: 8, lineHeight: 1 }}>{k1[1]}</div>
    </div>
    <div style={{ position: "absolute", left: 620, top: 852 }}>
      <div style={{ fontFamily: OMONO, fontSize: 17, letterSpacing: 2.6, color: O.dim }}>{k2[0]}</div>
      <div style={{ fontFamily: OMONO, fontSize: 104, fontWeight: 700, color: O.cream, marginTop: 8, lineHeight: 1 }}>{k2[1]}</div>
    </div>
    <div style={{ position: "absolute", left: 72, top: 1236, width: 936, height: 1, background: "linear-gradient(90deg, rgba(224,163,78,0.55), rgba(110,98,200,0.18), transparent)" }} />
    <div style={{ position: "absolute", left: 72, top: 1268, width: 936, fontFamily: SERIF, fontSize: 34, letterSpacing: 1.2, lineHeight: 1.45, color: "rgba(238,234,224,0.86)" }}>{note}</div>
  </AbsoluteFill>
);

/** 抖音 4:3 封面（1440×1080） */
export const CoverObsDouyin: React.FC = () => (
  <AbsoluteFill>
    <Backdrop w={1440} h={1080} />
    <div style={{ position: "absolute", left: 72, top: 56, fontFamily: OMONO, fontSize: 17, letterSpacing: 3, color: O.amber }}>{kicker}</div>
    <div style={{ position: "absolute", left: 72, top: 88, width: 100, height: 2, background: O.amber, opacity: 0.85 }} />
    <div style={{ position: "absolute", left: 66, top: 208 }}>
      <div style={{ fontFamily: SERIF, fontSize: 84, letterSpacing: 5, color: O.cream, lineHeight: 1.16 }}>{line1}</div>
      <div style={{ fontFamily: OMONO, fontSize: 170, fontWeight: 700, letterSpacing: 1, color: O.amber, lineHeight: 1.08 }}>{line2}</div>
    </div>
    <div style={{ position: "absolute", left: 72, top: 588, width: 1296, height: 1, background: "rgba(110,98,200,0.35)" }} />
    <div style={{ position: "absolute", left: 76, top: 618 }}>
      <div style={{ fontFamily: OMONO, fontSize: 15, letterSpacing: 2.4, color: O.dim }}>{k1[0]}</div>
      <div style={{ fontFamily: OMONO, fontSize: 76, fontWeight: 700, color: O.amber, marginTop: 6, lineHeight: 1 }}>{k1[1]}</div>
    </div>
    <div style={{ position: "absolute", left: 700, top: 618 }}>
      <div style={{ fontFamily: OMONO, fontSize: 15, letterSpacing: 2.4, color: O.dim }}>{k2[0]}</div>
      <div style={{ fontFamily: OMONO, fontSize: 76, fontWeight: 700, color: O.cream, marginTop: 6, lineHeight: 1 }}>{k2[1]}</div>
    </div>
    <div style={{ position: "absolute", left: 72, top: 906, width: 1296, height: 1, background: "linear-gradient(90deg, rgba(224,163,78,0.55), rgba(110,98,200,0.18), transparent)" }} />
    <div style={{ position: "absolute", left: 72, top: 932, width: 1200, fontFamily: SERIF, fontSize: 32, letterSpacing: 1.2, lineHeight: 1.4, color: "rgba(238,234,224,0.86)" }}>{note}</div>
  </AbsoluteFill>
);