import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "./theme";
import { P } from "./scenes/ScenesLetter";
import { LineScene } from "./scenes/LineScene";

const MONO = 'Consolas,"Courier New",monospace';

const PaperBg: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <>
    <AbsoluteFill style={{ background: P.paper }} />
    <AbsoluteFill
      style={{
        background: `radial-gradient(${w * 0.7}px ${h * 0.7}px at 44% 36%, ${P.paperLight} 0%, ${P.paper} 58%, ${P.paperDeep} 100%)`,
      }}
    />
    <AbsoluteFill
      style={{
        backgroundImage:
          "repeating-linear-gradient(180deg, transparent 0px, transparent 97px, rgba(205,190,165,0.05) 97px, rgba(205,190,165,0.05) 98px)",
      }}
    />
    <div style={{ position: "absolute", left: w * 0.085, top: 0, bottom: 0, width: 2, background: "rgba(194,91,68,0.30)" }} />
    <AbsoluteFill style={{ opacity: 0.12, mixBlendMode: "screen" }}>
      <svg width="100%" height="100%">
        <filter id="covGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#covGrain)" opacity="0.4" />
      </svg>
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 48%, transparent 50%, rgba(0,0,0,0.55) 100%)`,
      }}
    />
  </>
);

const Seal: React.FC<{ size: number; label: string }> = ({ size, label }) => (
  <div style={{ width: size, height: size, position: "relative", transform: "rotate(-12deg)" }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "50%",
        background: `radial-gradient(circle at 38% 32%, #B5573F 0%, ${P.red} 46%, #63261F 100%)`,
        boxShadow: "0 10px 24px rgba(70,30,20,0.32), inset 0 -4px 12px rgba(40,10,8,0.5)",
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: size * 0.16,
        borderRadius: "50%",
        border: "2px solid rgba(240,220,200,0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        fontSize: size * 0.2,
        letterSpacing: 4,
        color: "rgba(245,228,208,0.9)",
      }}
    >
      {label}
    </div>
  </div>
);

const Inner: React.FC<{ w: number; h: number; k: number }> = ({ w, h, k }) => {
  const pad = 92 * k;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <PaperBg w={w} h={h} />
      <LineScene variant="room" x={w * 0.52} y={h * 0.1} w={w * 0.52} h={h * 0.82} opacity={0.34} delay={-90} />
      <div
        style={{
          position: "absolute",
          left: pad,
          top: pad * 0.62,
          display: "flex",
          alignItems: "center",
          gap: 18 * k,
          fontFamily: MONO,
          fontSize: 20 * k,
          letterSpacing: 5,
          color: P.red,
        }}
      >
        <span>延迟性哀伤 · PROLONGED GRIEF</span>
      </div>

      <div style={{ position: "absolute", left: pad, top: h * 0.24, width: w * 0.62 }}>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 168 * k,
            lineHeight: 1.2,
            fontWeight: 700,
            letterSpacing: 6,
            color: P.ink,
          }}
        >
          迟到的
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 168 * k,
            lineHeight: 1.2,
            fontWeight: 700,
            letterSpacing: 6,
            color: P.red,
          }}
        >
          眼泪
        </div>
        <div
          style={{
            marginTop: 28 * k,
            width: 560 * k,
            height: 3 * k,
            background: P.red,
            opacity: 0.55,
          }}
        />
        <div
          style={{
            marginTop: 26 * k,
            fontFamily: FONT,
            fontSize: 40 * k,
            letterSpacing: 2,
            color: P.inkSoft,
          }}
        >
          延迟性哀伤，与《追忆似水年华》
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: pad,
          bottom: h * 0.1,
          display: "flex",
          alignItems: "flex-end",
          gap: 26 * k,
        }}
      >
        <div style={{ fontFamily: 'Georgia,"Times New Roman",serif', fontSize: 96 * k, lineHeight: 1, color: P.red }}>
          9.8%
        </div>
        <div style={{ fontFamily: FONT, fontSize: 28 * k, lineHeight: 1.6, color: P.inkSoft, paddingBottom: 6 * k }}>
          丧亲者会停在原地
          <br />
          <span style={{ fontSize: 22 * k, color: P.inkFaint }}>Lundorff 等 · 2017 · meta 分析</span>
        </div>
      </div>

      <div style={{ position: "absolute", right: pad * 1.25, bottom: h * 0.13 }}>
        <Seal size={186 * k} label="追忆" />
      </div>
      <div
        style={{
          position: "absolute",
          right: pad,
          top: pad * 0.62,
          fontFamily: MONO,
          fontSize: 18 * k,
          letterSpacing: 3,
          color: P.inkFaint,
        }}
      >
        PROUST · 1913—1927
      </div>
    </AbsoluteFill>
  );
};

export const CoverLetter: React.FC = () => <Inner w={1920} h={1080} k={1} />;
export const CoverLetterDouyin: React.FC = () => <Inner w={1440} h={1080} k={0.86} />;