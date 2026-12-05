import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { geoContains, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import { BurstFX } from "../lib/ParticlesFX";
import { EASE } from "../theme";
import {
  Solid3D,
  Silhouette,
  ServerAisle,
  Skyline,
  BeamSweep,
  DotField,
  FinishFX,
  P,
} from "../lib/Spatial";
import world from "../data/world-110m.json";

/* ============================================================
   观测台风格 · ScenesObservatory
   墨黑 + 靛紫斜网格 + 琥珀信号色 + 米白宋体
   核心图形：信号点 / 刻度尺 / 曝光带 / UNCONFIRMED
   与 briefing（深蓝网格 + 青色雷达 + 无衬线）完全换语言
   ============================================================ */

const SERIF = 'STZhongsong,"华文中宋",STSong,SimSun,serif';
const OMONO = 'Consolas,"JetBrains Mono",monospace';

const O = {
  bg: "#05070A",
  lift: "#0B0D18",
  indigo: "#6E62C8",
  indigoDim: "#262244",
  amber: "#E0A34E",
  amberDim: "#6E4E22",
  cream: "#F2EFE6",
  dim: "#8B8C9B",
  green: "#7FA88C",
  void: "#03040A",
};

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const ip = (f: number, a: number, b: number, c: number, d: number, ease = EASE.moveAndSettle) =>
  interpolate(f, [a, b], [c, d], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/* ---------------- 背景 ---------------- */
export const ObsBackdrop: React.FC<{ tone?: "normal" | "quiet" }> = ({ tone = "normal" }) => {
  const frame = useCurrentFrame();
  const quiet = tone === "quiet";
  return (
    <AbsoluteFill style={{ background: O.bg }}>
      {/* 两处不对称色融：靛紫偏左上、琥珀偏右下 */}
      <AbsoluteFill
        style={{
          background: quiet
            ? "radial-gradient(900px 700px at 38% 40%, #0A0B16 0%, #05070A 70%)"
            : "radial-gradient(1200px 900px at 32% 38%, #12102A 0%, #080A12 52%, #05070A 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(760px 520px at 88% 92%, rgba(224,163,78,0.08) 0%, transparent 65%)",
          opacity: quiet ? 0.35 : 1,
        }}
      />
      {/* 斜向星图网格（非正交，区别于简报的方格） */}
      <AbsoluteFill
        style={{
          transform: "rotate(-9deg) scale(1.25)",
          opacity: quiet ? 0.28 : 0.5,
          backgroundImage:
            "linear-gradient(rgba(110,98,200,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(110,98,200,0.10) 1px, transparent 1px)",
          backgroundSize: "168px 168px",
          maskImage: "radial-gradient(ellipse at 46% 46%, #000 18%, transparent 76%)",
          WebkitMaskImage: "radial-gradient(ellipse at 46% 46%, #000 18%, transparent 76%)",
        }}
      />
      {/* 星点：稀疏，带缓慢闪烁 */}
      <AbsoluteFill style={{ opacity: quiet ? 0.55 : 1 }}>
        {Array.from({ length: 150 }).map((_, i) => {
          const x = rand(i + 3) * 1920;
          const y = rand(i + 71) * 1080;
          const r = 0.7 + rand(i + 17) * 1.4;
          const tw = 0.25 + 0.55 * Math.abs(Math.sin(frame / 46 + i * 1.7));
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: r * 2,
                height: r * 2,
                borderRadius: "50%",
                background: `rgba(226,222,244,${tw})`,
              }}
            />
          );
        })}
      </AbsoluteFill>
      {/* 水平观测带：缓慢横扫 */}
      {!quiet && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: ((frame * 0.9) % 1240) - 80,
            height: 3,
            background:
              "linear-gradient(90deg, transparent, rgba(110,98,200,0.22), rgba(224,163,78,0.16), transparent)",
          }}
        />
      )}
      {/* 右侧竖向刻度尺 */}
      <div style={{ position: "absolute", right: 64, top: 160, bottom: 160, width: 1, background: "rgba(110,98,200,0.22)" }} />
      {Array.from({ length: 21 }).map((_, i) => (
        <div
          key={`tick${i}`}
          style={{
            position: "absolute",
            right: 64,
            top: 160 + i * 38,
            width: i % 5 === 0 ? 16 : 8,
            height: 1,
            background: "rgba(110,98,200,0.26)",
          }}
        />
      ))}
      {/* 暗角 + 颗粒 */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 46% 48%, transparent 40%, rgba(0,0,0,0.66) 100%)",
        }}
      />
      <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <svg width="100%" height="100%">
          <filter id="obsgrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#obsgrain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- HUD ---------------- */
const Hud: React.FC<{ tl?: string; tr?: string; accent?: string }> = ({
  tl,
  tr,
  accent = O.amber,
}) => {
  const frame = useCurrentFrame();
  const blink = 0.55 + 0.45 * Math.sin(frame / 14);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 88,
          fontFamily: OMONO,
          fontSize: 19,
          letterSpacing: 3.4,
          color: "rgba(200,200,214,0.92)",
          whiteSpace: "nowrap",
        }}
      >
        {tl}
      </div>
      <div style={{ position: "absolute", left: 150, top: 124, width: 96, height: 2, background: accent, opacity: 0.9 }} />
      <div
        style={{
          position: "absolute",
          right: 150,
          top: 88,
          fontFamily: OMONO,
          fontSize: 22,
          letterSpacing: 2.6,
          color: accent,
          whiteSpace: "nowrap",
        }}
      >
        {tr}
      </div>
      <div
        style={{
          position: "absolute",
          right: 150,
          top: 118,
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontFamily: OMONO,
          fontSize: 13,
          letterSpacing: 2,
          color: "rgba(180,180,196,0.75)",
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: O.amber,
            opacity: blink,
            boxShadow: `0 0 10px ${O.amber}`,
          }}
        />
        LIVE
      </div>
      {/* 四角刻线 */}
      {[
        [72, 72, 1, 1],
        [1848, 72, -1, 1],
        [72, 1008, 1, -1],
        [1848, 1008, -1, -1],
      ].map(([x, y, sx, sy], i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: x, top: y, width: 34 * Math.abs(sx), height: 1, background: "rgba(200,200,214,0.35)", transform: `translateX(${sx > 0 ? 0 : -34}px)` }} />
          <div style={{ position: "absolute", left: x, top: y, width: 1, height: 34 * Math.abs(sy), background: "rgba(200,200,214,0.35)", transform: `translateY(${sy > 0 ? 0 : -34}px)` }} />
        </React.Fragment>
      ))}
    </>
  );
};

/* ---------------- 通用小件 ---------------- */
const Tag: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = O.amber,
}) => (
  <span
    style={{
      fontFamily: OMONO,
      fontSize: 17,
      letterSpacing: 2.3,
      color,
      border: `1px solid ${color}55`,
      padding: "5px 11px 4px",
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </span>
);

/** 数据带：一条横线 + 若干等分数据 */
const DataStrip: React.FC<{
  f: number;
  start: number;
  items: [string, string][];
  left?: number;
  right?: number;
  top: number;
  color?: string;
}> = ({ f, start, items, left = 150, right = 150, top, color = O.amber }) => {
  const a = ip(f, start, start + 14, 0, 1);
  return (
    <div style={{ position: "absolute", left, right, top, opacity: a }}>
      <div style={{ height: 1, background: `linear-gradient(90deg, ${color}AA, rgba(110,98,200,0.25) 60%, transparent)` }} />
      <div style={{ display: "flex", marginTop: 18 }}>
        {items.map(([k, v], i) => (
          <div key={i} style={{ flex: 1, display: "flex", alignItems: "baseline", gap: 14 }}>
            <span style={{ fontFamily: OMONO, fontSize: 16, letterSpacing: 2, color: O.dim }}>{k}</span>
            <span style={{ fontFamily: OMONO, fontSize: 30, letterSpacing: 1, color: O.cream }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================
   1 题卡
   ============================================================ */
export const ObsTitleScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const kick = ip(frame, 6, 22, 0, 1);
  const t1 = ip(frame, 14, 38, -30, 0);
  const a1 = ip(frame, 14, 34, 0, 1);
  const t2 = ip(frame, 26, 50, 24, 0);
  const a2 = ip(frame, 26, 46, 0, 1);
  const subA = ip(frame, 54, 76, 0, 1);
  const side = scene.stations ?? ["OPENAI", "ANTHROPIC", "GOOGLE", "DEEPSEEK", "MOONSHOT"];
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <DotField f={frame} count={46} color="#4B4390" depth={1.3} speed={0.3} />
      <Hud tl="OBSERVATION LOG / 2026-11" tr="00 / 16" />
      <div style={{ position: "absolute", left: 150, top: 236, opacity: kick }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 64, height: 2, background: O.amber }} />
          <span style={{ fontFamily: OMONO, fontSize: 20, letterSpacing: 5, color: O.amber }}>
            SIGNAL SEARCH
          </span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 292,
          transform: `translateY(${t1}px)`,
          opacity: a1,
          fontFamily: SERIF,
          fontSize: 96,
          lineHeight: 1.16,
          letterSpacing: 6,
          color: O.cream,
        }}
      >
        谁先抵达
      </div>
      <div
        style={{
          position: "absolute",
          left: 144,
          top: 408,
          transform: `translateY(${t2}px)`,
          opacity: a2,
          display: "flex",
          alignItems: "flex-end",
          gap: 26,
        }}
      >
        <Solid3D text="AGI" size={170} depth={22} rotY={-22 + a2 * 18} rotX={7} />
        <span
          style={{
            display: "inline-block",
            width: 15,
            height: 128,
            marginBottom: 18,
            background: O.cream,
            opacity: 0.35 + 0.65 * Math.abs(Math.sin(frame / 9)),
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 156,
          top: 628,
          opacity: subA,
          fontFamily: SERIF,
          fontSize: 42,
          letterSpacing: 2,
          color: "rgba(210,208,220,0.86)",
        }}
      >
        一份不带结论的观测记录
      </div>
      <DataStrip
        f={frame}
        start={70}
        top={790}
        items={[
          ["STATIONS", String(scene.stationCount ?? 6)],
          ["BEST SCORE", scene.best ?? "95.8%"],
          ["JUDGES", "0"],
        ]}
      />
      {/* 右侧竖排观测站代号 */}
      <div style={{ position: "absolute", right: 150, top: 214, textAlign: "right" }}>
        {side.map((s: string, i: number) => {
          const a = ip(frame, 30 + i * 7, 52 + i * 7, 0, 1);
          return (
            <div
              key={s}
              style={{
                fontFamily: OMONO,
                fontSize: 18,
                letterSpacing: 4,
                color: i === 0 ? O.amber : "rgba(170,170,190,0.62)",
                opacity: a,
                marginBottom: 22,
                transform: `translateX(${ip(frame, 30 + i * 7, 52 + i * 7, 18, 0)}px)`,
              }}
            >
              {s}
            </div>
          );
        })}
      </div>
      <BurstFX origin={[1090, 500]} start={40} variant="ring" color={O.amber} speed={780} life={1.3} rings={2} />
      <BurstFX origin={[1090, 500]} start={44} variant="dust" color="#C9C2F0" count={34} speed={180} life={1.9} size={0.8} />
      <BeamSweep f={frame} start={38} dur={20} angle={102} />
      <BeamSweep f={frame} start={66} dur={16} angle={96} color="#F0D6A4" />
      {/* 收尾淡出少许 */}
      <AbsoluteFill style={{ background: O.void, opacity: clamp01((frame - (durationInFrames - 8)) / 8) * 0.35 }} />
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   2 五张时间表
   ============================================================ */
export const ObsClockScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const rows: [string, string, number, number, string][] = scene.rows ?? [];
  const years = scene.years ?? ["2026", "2027", "2028", "2029", "2030", "2031"];
  const x0 = 620;
  const x1 = 1700;
  const yTop = 340;
  const step = 88;
  const toX = (y: number) => x0 + ((y - 2026) / 5) * (x1 - x0);
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 150, top: 178, fontFamily: SERIF, fontSize: 50, letterSpacing: 3, color: O.cream }}>
        {scene.heading}
      </div>
      <div style={{ position: "absolute", left: 152, top: 282, fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.dim }}>
        {scene.note}
      </div>
      {/* 年份刻度 */}
      {years.map((y: string, i: number) => {
        const a = ip(frame, 10 + i * 4, 24 + i * 4, 0, 1);
        return (
          <div key={y} style={{ position: "absolute", left: toX(2026 + i) - 30, top: yTop - 38, width: 60, textAlign: "center", opacity: a }}>
            <span style={{ fontFamily: OMONO, fontSize: 20, letterSpacing: 1.5, color: "rgba(190,190,205,0.75)" }}>{y}</span>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: x0, top: yTop - 14, width: x1 - x0, height: 1, background: "rgba(110,98,200,0.30)" }} />
      {years.map((_: string, i: number) => (
        <div key={`g${i}`} style={{ position: "absolute", left: toX(2026 + i), top: yTop - 14, width: 1, height: 424, background: "rgba(110,98,200,0.13)" }} />
      ))}
      {rows.map(([org, model, s, e, label], i) => {
        const d0 = 16 + i * 9;
        const grow = ip(frame, d0, d0 + 26, 0, 1);
        const a = ip(frame, d0, d0 + 12, 0, 1);
        const y = yTop + 44 + i * step;
        const xa = toX(s);
        const xb = toX(e);
        const w = Math.max(8, (xb - xa) * grow);
        return (
          <div key={org} style={{ opacity: a }}>
            <div style={{ position: "absolute", left: 150, top: y + 4, width: 400 }}>
              <div style={{ fontFamily: SERIF, fontSize: 34, letterSpacing: 1.5, color: O.cream }}>{org}</div>
              <div style={{ fontFamily: OMONO, fontSize: 15, letterSpacing: 1.6, color: O.dim, marginTop: 4 }}>{model}</div>
            </div>
            <div
              style={{
                position: "absolute",
                left: xa,
                top: y + 12,
                width: w,
                height: 16,
                background: i === 0 ? "rgba(224,163,78,0.30)" : "rgba(110,98,200,0.26)",
                borderLeft: `3px solid ${i === 0 ? O.amber : O.indigo}`,
                borderRight: `1px solid ${i === 0 ? O.amber : O.indigo}`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: xa + w + 14,
                top: y + 4,
                fontFamily: OMONO,
                fontSize: 19,
                letterSpacing: 1.4,
                color: i === 0 ? O.amber : "rgba(210,208,224,0.85)",
                opacity: ip(frame, d0 + 22, d0 + 34, 0, 1),
                whiteSpace: "nowrap",
              }}
            >
              {label}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 150, top: 850, opacity: ip(frame, 90, 112, 0, 1) }}>
        <div style={{ fontFamily: OMONO, fontSize: 18, letterSpacing: 2.4, color: O.amber }}>
          {scene.foot}
        </div>
      </div>
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   3 三种定义
   ============================================================ */
export const ObsDefineScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const items: [string, string, string, string][] = scene.items ?? [];
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 150, top: 206, fontFamily: SERIF, fontSize: 54, letterSpacing: 4, color: O.cream }}>
        {scene.heading}
      </div>
      <div style={{ position: "absolute", left: 152, top: 282, fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.dim }}>
        {scene.note}
      </div>
      {items.map(([org, who, text, tag], i) => {
        const d0 = 20 + i * 26;
        const a = ip(frame, d0, d0 + 16, 0, 1);
        const x = ip(frame, d0, d0 + 24, -26, 0);
        const y = 330 + i * 158;
        return (
          <div key={org} style={{ opacity: a, transform: `translateX(${x}px)` }}>
            <div style={{ position: "absolute", left: 146, top: y - 4, width: 150 }}>
              <Solid3D text={`0${i + 1}`} size={44} depth={8} rotY={-12 + i * 8} rotX={6} />
            </div>
            <div style={{ position: "absolute", left: 320, top: y + 12 }}>
              <div style={{ fontFamily: OMONO, fontSize: 22, letterSpacing: 3, color: O.amber }}>{org}</div>
              <div style={{ fontFamily: SERIF, fontSize: 30, letterSpacing: 1, color: "rgba(220,218,230,0.72)", marginTop: 6 }}>{who}</div>
            </div>
            <div style={{ position: "absolute", left: 320, top: y + 86, width: 1120, fontFamily: SERIF, fontSize: 36, letterSpacing: 1.5, lineHeight: 1.4, color: O.cream }}>
              {text}
            </div>
            <div style={{ position: "absolute", right: 150, top: y + 20 }}>
              <Tag color={i === 1 ? O.indigo : O.amber}>{tag}</Tag>
            </div>
            <div style={{ position: "absolute", left: 150, right: 150, top: y + 144, height: 1, background: "rgba(110,98,200,0.18)" }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 150, top: 812, opacity: ip(frame, 104, 126, 0, 1) }}>
        <span style={{ fontFamily: SERIF, fontSize: 32, letterSpacing: 2, color: O.amber }}>{scene.foot}</span>
      </div>
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   4 前沿名单
   ============================================================ */
export const ObsLineupScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const items: [string, string, string, string][] = scene.items ?? [];
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 150, top: 178, fontFamily: SERIF, fontSize: 52, letterSpacing: 4, color: O.cream }}>
        {scene.heading}
      </div>
      <div style={{ position: "absolute", left: 152, top: 266, fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.dim }}>
        {scene.note}
      </div>
      {items.map(([org, model, role, country], i) => {
        const d0 = 14 + i * 12;
        const a = ip(frame, d0, d0 + 16, 0, 1);
        const dx = ip(frame, d0, d0 + 22, i % 2 === 0 ? -34 : 34, 0);
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = col === 0 ? 168 : 1060;
        const y = 344 + row * 168 + (col === 1 ? 44 : 0);
        return (
          <div
            key={org}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 700,
              height: 128,
              opacity: a,
              transform: `translateX(${dx}px) skewX(-9deg)`,
              border: "1px solid rgba(110,98,200,0.34)",
              background: "linear-gradient(100deg, rgba(18,18,36,0.92), rgba(10,11,22,0.66))",
              display: "flex",
              alignItems: "center",
              paddingLeft: 32,
              gap: 22,
            }}
          >
            <div style={{ transform: "skewX(9deg)", display: "flex", alignItems: "center", gap: 20, width: "100%" }}>
              <span style={{ fontFamily: OMONO, fontSize: 15, letterSpacing: 2, color: O.amber, width: 62, whiteSpace: "nowrap" }}>
                {country}
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: SERIF, fontSize: 38, letterSpacing: 2, color: O.cream, whiteSpace: "nowrap" }}>{org}</div>
                <div style={{ fontFamily: OMONO, fontSize: 20, letterSpacing: 1.6, color: "rgba(190,188,210,0.78)", marginTop: 5, whiteSpace: "nowrap" }}>{model}</div>
              </div>
              <span style={{ fontFamily: SERIF, fontSize: 22, color: "rgba(190,188,210,0.55)", marginRight: 28, whiteSpace: "nowrap" }}>{role}</span>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 150, top: 846, opacity: ip(frame, 80, 100, 0, 1), fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.dim }}>
        {scene.foot}
      </div>
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   5 条形对比（基准 / 两速 / 开源）
   ============================================================ */
export const ObsBarsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const items: [string, number, string, string?][] = scene.items ?? [];
  const labels: string[] = scene.labels ?? [];
  const max = Number(scene.max ?? 100);
  const x0 = 560;
  const x1 = 1560;
  const yTop = 336;
  const step = Math.min(112, Math.floor(430 / Math.max(1, items.length)));
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 150, top: 178, fontFamily: SERIF, fontSize: 52, letterSpacing: 4, color: O.cream }}>
        {scene.heading}
      </div>
      <div style={{ position: "absolute", left: 152, top: 266, fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.dim }}>
        {scene.note}
      </div>
      {/* 刻度 */}
      {[0, 0.25, 0.5, 0.75, 1].map((p) => (
        <div key={p}>
          <div style={{ position: "absolute", left: x0 + p * (x1 - x0), top: yTop - 30, width: 1, height: step * items.length + 8, background: "rgba(110,98,200,0.16)" }} />
          <div style={{ position: "absolute", left: x0 + p * (x1 - x0) - 18, top: yTop - 56, width: 40, textAlign: "center", fontFamily: OMONO, fontSize: 15, color: "rgba(160,160,180,0.6)" }}>
            {Math.round(p * max * 10) / 10}
          </div>
        </div>
      ))}
      {items.map(([label, value, sub, color], i) => {
        const d0 = 16 + i * 10;
        const grow = ip(frame, d0, d0 + 26, 0, 1);
        const a = ip(frame, d0, d0 + 10, 0, 1);
        const y = yTop + i * step;
        const w = ((value / max) * (x1 - x0) - 2) * grow;
        const accent = color === "amber" ? O.amber : color === "indigo" ? O.indigo : color === "green" ? O.green : O.cream;
        return (
          <div key={label} style={{ opacity: a }}>
            <div style={{ position: "absolute", left: 150, top: y - 2, width: 380 }}>
              <div style={{ fontFamily: SERIF, fontSize: 33, letterSpacing: 1, color: O.cream, whiteSpace: "nowrap" }}>{label}</div>
              {sub ? <div style={{ fontFamily: OMONO, fontSize: 15, letterSpacing: 1.4, color: O.dim, marginTop: 4, whiteSpace: "nowrap" }}>{sub}</div> : null}
            </div>
            <div style={{ position: "absolute", left: x0, top: y + 4, width: w, height: 34, background: `linear-gradient(90deg, ${accent}22, ${accent}66)`, borderLeft: `3px solid ${accent}` }} />
            <div style={{ position: "absolute", left: x0 + w + 16, top: y - 6, fontFamily: OMONO, fontSize: 46, letterSpacing: 1, color: accent, opacity: ip(frame, d0 + 20, d0 + 34, 0, 1) }}>
              {labels[i] ?? (scene.fmt === "pct" ? `${value.toFixed(1)}%` : value)}
            </div>
          </div>
        );
      })}
      {scene.foot ? (
        <div style={{ position: "absolute", left: 150, right: 150, top: Number(scene.footTop ?? 856), fontFamily: SERIF, fontSize: 30, letterSpacing: 1.6, color: O.amber, opacity: ip(frame, 84, 106, 0, 1) }}>
          {scene.foot}
        </div>
      ) : null}
      {scene.watermark ? (
        <div
          style={{
            position: "absolute",
            right: 150,
            top: 560,
            fontFamily: OMONO,
            fontSize: 110,
            fontWeight: 700,
            letterSpacing: 10,
            color: "rgba(110,98,200,0.09)",
            opacity: ip(frame, 40, 66, 0, 1),
          }}
        >
          {scene.watermark}
        </div>
      ) : null}
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   6 轨迹（ARC-AGI-3 / METR）
   ============================================================ */
type Pt = [number, number, string, string];
export const ObsTraceScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const pts: Pt[] = scene.points ?? [];
  const bx = [420, 1560] as const;
  const by = [760, 320] as const;
  const xs = scene.xRange ?? [0, 1];
  const ys = scene.yRange ?? [0, 100];
  const toX = (v: number) => bx[0] + ((v - xs[0]) / (xs[1] - xs[0])) * (bx[1] - bx[0]);
  const toY = (v: number) => by[0] - ((v - ys[0]) / (ys[1] - ys[0])) * (by[0] - by[1]);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${toX(p[0])},${toY(p[1])}`).join(" ");
  const total = pts.length;
  const reveal = ip(frame, 16, 74, 0, 1);
  const normTicks = (raw: any[]): { v: number; label: string }[] =>
    raw.map((t) => (Array.isArray(t) ? { v: Number(t[0]), label: String(t[1]) } : t));
  const yTicks = normTicks(
    scene.yTicks ?? [0, 25, 50, 75, 100].map((v) => ({ v, label: `${v}${scene.unit ?? "%"}` })),
  );
  const xTicks = normTicks(scene.xTicks ?? []);
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 150, top: 178, fontFamily: SERIF, fontSize: 52, letterSpacing: 4, color: O.cream }}>
        {scene.heading}
      </div>
      <div style={{ position: "absolute", left: 152, top: 266, fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.dim }}>
        {scene.note}
      </div>
      {/* 网格 */}
      {yTicks.map((t) => (
        <React.Fragment key={`y${t.v}`}>
          <div style={{ position: "absolute", left: bx[0], top: toY(t.v), width: bx[1] - bx[0], height: 1, background: "rgba(110,98,200,0.14)" }} />
          <div style={{ position: "absolute", left: bx[0] - 190, top: toY(t.v) - 12, width: 168, textAlign: "right", fontFamily: OMONO, fontSize: 16, color: "rgba(160,160,180,0.68)", whiteSpace: "nowrap" }}>
            {t.label}
          </div>
        </React.Fragment>
      ))}
      {xTicks.map((t) => (
        <div key={`x${t.v}`} style={{ position: "absolute", left: toX(t.v) - 50, top: by[0] + 22, width: 100, textAlign: "center", fontFamily: OMONO, fontSize: 16, color: "rgba(160,160,180,0.68)", whiteSpace: "nowrap" }}>
          {t.label}
        </div>
      ))}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={line} fill="none" stroke={O.indigo} strokeWidth={2} strokeDasharray="6 8" opacity={0.45 * reveal} />
        <path
          d={line}
          fill="none"
          stroke={O.amber}
          strokeWidth={4}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - reveal}
          style={{ filter: `drop-shadow(0 0 10px ${O.amber}88)` }}
        />
      </svg>
      {pts.map((p, i) => {
        const d = 20 + (i / Math.max(1, total - 1)) * 52;
        const a = ip(frame, d, d + 10, 0, 1);
        const last = i === total - 1;
        return (
          <div key={i} style={{ opacity: a }}>
            <div
              style={{
                position: "absolute",
                left: toX(p[0]) - 6,
                top: toY(p[1]) - 6,
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: last ? O.amber : O.cream,
                boxShadow: `0 0 12px ${last ? O.amber : "#F2EFE6AA"}`,
              }}
            />
            {(() => {
              if (last && scene.hideLastLabel !== false) return null;
              const below = i === 0 ? false : i % 2 === 1;
              return (
                <>
                  <div
                    style={{
                      position: "absolute",
                      left: toX(p[0]) - 90,
                      top: toY(p[1]) + (below ? 26 : -74),
                      width: 180,
                      textAlign: "center",
                      fontFamily: OMONO,
                      fontSize: 18,
                      letterSpacing: 1.2,
                      color: last ? O.amber : "rgba(210,208,226,0.84)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {p[2]}
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: toX(p[0]) - 90,
                      top: toY(p[1]) + (below ? 54 : -46),
                      width: 180,
                      textAlign: "center",
                      fontFamily: OMONO,
                      fontSize: 15,
                      color: "rgba(160,158,180,0.7)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {p[3]}
                  </div>
                </>
              );
            })()}
          </div>
        );
      })}
      {/* 末端大数字 */}
      <div style={{ position: "absolute", left: 1560, top: 250, textAlign: "right", width: 220, opacity: ip(frame, 72, 92, 0, 1) }}>
        <div style={{ fontFamily: OMONO, fontSize: 78, letterSpacing: 0, color: O.amber, lineHeight: 1 }}>{scene.big}</div>
        <div style={{ fontFamily: OMONO, fontSize: 16, letterSpacing: 1.6, color: O.dim, marginTop: 8 }}>{scene.bigNote}</div>
      </div>
      {scene.foot ? (
        <div style={{ position: "absolute", left: 150, right: 150, top: 862, fontFamily: SERIF, fontSize: 29, letterSpacing: 1.4, color: O.amber, opacity: ip(frame, 80, 102, 0, 1) }}>
          {scene.foot}
        </div>
      ) : null}
      {scene.burst !== false ? (
        <>
          <BurstFX origin={[toX(pts[pts.length - 1]?.[0] ?? 1), toY(pts[pts.length - 1]?.[1] ?? 100)]} start={74} variant="ring" color={O.amber} speed={860} life={1.2} rings={3} />
          <BurstFX origin={[toX(pts[pts.length - 1]?.[0] ?? 1), toY(pts[pts.length - 1]?.[1] ?? 100)]} start={76} variant="spark" color="#E8C08A" count={48} speed={520} life={1.0} />
        </>
      ) : null}
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   7 大数字 + 点阵
   ============================================================ */
export const ObsNumberScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const cols = Number(scene.cols ?? 11);
  const unit = Number(scene.unitValue ?? 10);
  const total = Number(scene.dots ?? 73);
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <div style={{ position: "absolute", inset: 0, opacity: 0.56 }}>
        <ServerAisle f={frame} start={0} />
      </div>
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 150, top: 178, fontFamily: SERIF, fontSize: 52, letterSpacing: 4, color: O.cream }}>
        {scene.heading}
      </div>
      <div style={{ position: "absolute", left: 152, top: 266, fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.dim }}>
        {scene.note}
      </div>
      <div style={{ position: "absolute", left: 140, top: 296, opacity: ip(frame, 10, 30, 0, 1) }}>
        <Solid3D text={scene.big} size={150} depth={16} rotY={-10} rotX={6} />
      </div>
      <div style={{ position: "absolute", left: 154, top: 510, fontFamily: SERIF, fontSize: 34, letterSpacing: 1.4, color: "rgba(220,218,230,0.85)", opacity: ip(frame, 26, 48, 0, 1) }}>
        {scene.bigLabel}
      </div>
      {/* 点阵：1 点 = unit */}
      <div style={{ position: "absolute", left: 980, top: 322, width: 760 }}>
        {Array.from({ length: total }).map((_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const d = 46 + i * 1.15;
          const a = ip(frame, d, d + 8, 0, 1);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: c * 68,
                top: r * 38,
                width: 26,
                height: 12,
                background: a > 0.5 ? O.amber : "rgba(110,98,200,0.25)",
                opacity: 0.25 + 0.75 * a,
                boxShadow: a > 0.5 ? `0 0 8px ${O.amber}55` : "none",
              }}
            />
          );
        })}
        <div style={{ position: "absolute", left: 0, top: Math.ceil(total / cols) * 38 + 18, fontFamily: OMONO, fontSize: 16, letterSpacing: 1.6, color: O.dim }}>
          {scene.dotsNote}
        </div>
      </div>
      <div style={{ position: "absolute", left: 980, top: 640, width: 760, opacity: ip(frame, 92, 112, 0, 1) }}>
        <div style={{ height: 1, background: "rgba(110,98,200,0.3)" }} />
        <div style={{ marginTop: 18, fontFamily: OMONO, fontSize: 30, letterSpacing: 1, color: O.cream }}>{scene.side}</div>
        <div style={{ marginTop: 8, fontFamily: SERIF, fontSize: 26, color: "rgba(190,188,210,0.7)" }}>{scene.sideNote}</div>
      </div>
      {scene.foot ? (
        <div style={{ position: "absolute", left: 150, right: 150, top: 862, fontFamily: SERIF, fontSize: 28, color: O.amber, opacity: ip(frame, 96, 116, 0, 1) }}>
          {scene.foot}
        </div>
      ) : null}
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   8 开源标尺
   ============================================================ */
export const ObsRulerScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const x0 = 220;
  const x1 = 1500;
  const y = 520;
  const months = Number(scene.monthsMax ?? 12);
  const at = (m: number) => x0 + (m / months) * (x1 - x0);
  const gap = Number(scene.gap ?? 4);
  const grow = ip(frame, 16, 52, 0, 1);
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 150, top: 178, fontFamily: SERIF, fontSize: 52, letterSpacing: 4, color: O.cream }}>
        {scene.heading}
      </div>
      <div style={{ position: "absolute", left: 152, top: 266, fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.dim }}>
        {scene.note}
      </div>
      {/* 标尺 */}
      <div style={{ position: "absolute", left: x0, top: y, width: x1 - x0, height: 2, background: "rgba(110,98,200,0.4)" }} />
      {Array.from({ length: months + 1 }).map((_, m) => (
        <React.Fragment key={m}>
          <div style={{ position: "absolute", left: at(m), top: y - (m % 3 === 0 ? 16 : 9), width: 1, height: m % 3 === 0 ? 32 : 18, background: "rgba(110,98,200,0.4)" }} />
          {m % 3 === 0 ? (
            <div style={{ position: "absolute", left: at(m) - 20, top: y + 40, width: 40, textAlign: "center", fontFamily: OMONO, fontSize: 16, color: "rgba(170,170,190,0.7)" }}>
              {m}
            </div>
          ) : null}
        </React.Fragment>
      ))}
      <div style={{ position: "absolute", left: at(0) - 10, top: y - 74, width: 220, fontFamily: SERIF, fontSize: 30, color: O.cream }}>
        {scene.leftLabel}
      </div>
      <div style={{ position: "absolute", left: at(gap) - 10, top: y - 74, width: 300, fontFamily: SERIF, fontSize: 30, color: O.amber, opacity: ip(frame, 40, 60, 0, 1) }}>
        {scene.rightLabel}
      </div>
      {/* 差距带 */}
      <div style={{ position: "absolute", left: at(0), top: y - 9, width: (at(gap) - at(0)) * grow, height: 20, background: `linear-gradient(90deg, ${O.amber}33, ${O.amber}CC)`, borderLeft: `2px solid ${O.amber}` }} />
      <div style={{ position: "absolute", left: at(gap / 2) - 60, top: y + 84, width: 120, textAlign: "center", opacity: ip(frame, 44, 64, 0, 1) }}>
        <div style={{ fontFamily: OMONO, fontSize: 54, color: O.amber, lineHeight: 1 }}>{gap}</div>
        <div style={{ fontFamily: OMONO, fontSize: 15, letterSpacing: 2, color: O.dim, marginTop: 6 }}>MONTHS</div>
      </div>
      {/* 下方两个数据 */}
      <div style={{ position: "absolute", left: 150, top: 700, display: "flex", gap: 90, opacity: ip(frame, 64, 86, 0, 1) }}>
        {(scene.facts ?? []).map(([k, v, s]: string[], i: number) => (
          <div key={i} style={{ width: 420 }}>
            <div style={{ fontFamily: OMONO, fontSize: 16, letterSpacing: 2.2, color: O.dim }}>{k}</div>
            <div style={{ fontFamily: OMONO, fontSize: 72, color: i === 0 ? O.amber : O.cream, marginTop: 6, lineHeight: 1 }}>{v}</div>
            <div style={{ fontFamily: SERIF, fontSize: 24, color: "rgba(190,188,210,0.7)", marginTop: 8 }}>{s}</div>
          </div>
        ))}
      </div>
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   9 中国观测站：坐标节点 + 引语
   ============================================================ */
export const ObsStationsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const items: [string, string, string][] = scene.items ?? [];
  const x0 = 220;
  const x1 = 1660;
  const y = 470;
  const step = (x1 - x0) / Math.max(1, items.length - 1);
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <div style={{ position: "absolute", inset: 0, opacity: 0.28 }}>
        <Skyline f={frame} start={2} y={1124} opacity={0.85} />
      </div>
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 150, top: 178, fontFamily: SERIF, fontSize: 52, letterSpacing: 4, color: O.cream }}>
        {scene.heading}
      </div>
      <div style={{ position: "absolute", left: 152, top: 266, fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.dim }}>
        {scene.note}
      </div>
      <div style={{ position: "absolute", left: x0, top: y, width: x1 - x0, height: 1, background: "rgba(110,98,200,0.32)" }} />
      {items.map(([city, name, model], i) => {
        const d = 18 + i * 12;
        const a = ip(frame, d, d + 12, 0, 1);
        const x = x0 + i * step;
        return (
          <div key={name} style={{ opacity: a }}>
            <div style={{ position: "absolute", left: x - 1, top: y - 30, width: 1, height: 60, background: O.amber, opacity: 0.7 }} />
            <div style={{ position: "absolute", left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: "50%", border: `2px solid ${O.amber}`, background: O.bg }} />
            <div style={{ position: "absolute", left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: "50%", border: `1px solid ${O.amber}`, transform: `scale(${1 + ((frame - d) % 38) / 18})`, opacity: 0.45 }} />
            <div style={{ position: "absolute", left: x - 110, top: y + 82, width: 220, textAlign: "center" }}>
              <div style={{ fontFamily: OMONO, fontSize: 14, letterSpacing: 2.4, color: O.dim }}>{city}</div>
              <div style={{ fontFamily: SERIF, fontSize: 30, letterSpacing: 1, color: O.cream, marginTop: 6, whiteSpace: "nowrap" }}>{name}</div>
              <div style={{ fontFamily: OMONO, fontSize: 17, letterSpacing: 1.2, color: "rgba(190,188,210,0.7)", marginTop: 5, whiteSpace: "nowrap" }}>{model}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 150, top: 740, right: 250, opacity: ip(frame, 74, 96, 0, 1) }}>
        <div style={{ borderLeft: `3px solid ${O.amber}`, paddingLeft: 24 }}>
          <div style={{ fontFamily: SERIF, fontSize: 38, letterSpacing: 1.4, color: O.cream, lineHeight: 1.4 }}>{scene.quote}</div>
          <div style={{ fontFamily: OMONO, fontSize: 17, letterSpacing: 1.6, color: O.dim, marginTop: 12 }}>{scene.quoteBy}</div>
        </div>
      </div>
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   10 未解清单
   ============================================================ */
export const ObsGapsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const items: [string, string][] = scene.items ?? [];
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 150, top: 178, fontFamily: SERIF, fontSize: 52, letterSpacing: 4, color: O.cream }}>
        {scene.heading}
      </div>
      <div style={{ position: "absolute", left: 152, top: 266, fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.dim }}>
        {scene.note}
      </div>
      {items.map(([title, note], i) => {
        const d = 20 + i * 16;
        const a = ip(frame, d, d + 12, 0, 1);
        const y = 344 + i * 118;
        return (
          <div key={title} style={{ opacity: a }}>
            <div style={{ position: "absolute", left: 152, top: y + 6, width: 34, height: 34, border: `2px solid rgba(224,163,78,${0.55 + 0.25 * Math.sin(frame / 20 + i)})` }} />
            <div style={{ position: "absolute", left: 226, top: y, width: 700, fontFamily: SERIF, fontSize: 42, letterSpacing: 2, color: O.cream, whiteSpace: "nowrap" }}>{title}</div>
            <div style={{ position: "absolute", left: 1000, top: y + 12, width: 740, fontFamily: SERIF, fontSize: 27, color: "rgba(190,188,210,0.72)", whiteSpace: "nowrap" }}>{note}</div>
            <div style={{ position: "absolute", left: 150, right: 150, top: y + 84, height: 1, background: "rgba(110,98,200,0.16)" }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 150, top: 862, fontFamily: OMONO, fontSize: 18, letterSpacing: 2.4, color: O.amber, opacity: ip(frame, 96, 116, 0, 1) }}>
        {scene.foot}
      </div>
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   11 世界地图：点阵大陆 + 观测站
   ============================================================ */
const WORLD_TOPOLOGY = world as any;
const WORLD_FC = feature(WORLD_TOPOLOGY, WORLD_TOPOLOGY.objects.countries) as any;
const MAP_FEATURES: any[] = (WORLD_FC.features as any[]).filter((f) => String(f.id) !== "010");
const MAP_FC = { type: "FeatureCollection", features: MAP_FEATURES };
const MAP_PROJ = geoNaturalEarth1().fitExtent(
  [
    [200, 300],
    [1720, 860],
  ],
  MAP_FC as any,
);
const MAP_PATH = geoPath(MAP_PROJ);
const MAP_D = MAP_PATH(MAP_FC as any) ?? "";
const LAND_DOTS: [number, number][] = [];
for (let lon = -180; lon <= 180; lon += 5) {
  for (let lat = -56; lat <= 76; lat += 5) {
    if (geoContains(MAP_FC as any, [lon, lat])) {
      const p = MAP_PROJ([lon, lat]);
      if (p) LAND_DOTS.push([p[0], p[1]]);
    }
  }
}
const AT = (lon: number, lat: number) => (MAP_PROJ([lon, lat]) as [number, number]) ?? [0, 0];

export const ObsFieldScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const stations: [string, number, number, string][] = scene.items ?? [];
  const target = AT(-35, 8);
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 150, top: 176, fontFamily: SERIF, fontSize: 50, letterSpacing: 4, color: O.cream }}>
        {scene.heading}
      </div>
      <div style={{ position: "absolute", left: 152, top: 246, fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.dim }}>
        {scene.note}
      </div>
      {/* 点阵大陆 */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {LAND_DOTS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.9} fill="rgba(110,98,200,0.34)" />
        ))}
        <path d={MAP_D} fill="none" stroke="rgba(110,98,200,0.16)" strokeWidth={0.8} />
      </svg>
      {/* 观测站 */}
      {stations.map(([name, lon, lat, sub], i) => {
        const [x, y] = AT(lon, lat);
        const d = 22 + i * 14;
        const a = ip(frame, d, d + 12, 0, 1);
        const pulse = ((frame - d) % 46) / 46;
        return (
          <div key={name} style={{ opacity: a }}>
            <div style={{ position: "absolute", left: x - 26 * pulse, top: y - 26 * pulse, width: 52 * pulse, height: 52 * pulse, borderRadius: "50%", border: `2px solid ${O.amber}`, opacity: 0.6 * (1 - pulse) }} />
            <div style={{ position: "absolute", left: x - 7, top: y - 7, width: 14, height: 14, borderRadius: "50%", background: O.amber, boxShadow: `0 0 16px ${O.amber}` }} />
            <div
              style={{
                position: "absolute",
                left: x + (lon > 0 ? 22 : -222),
                top: y - 22,
                width: 200,
                textAlign: lon > 0 ? "left" : "right",
              }}
            >
              <div style={{ fontFamily: OMONO, fontSize: 17, letterSpacing: 2, color: O.cream, whiteSpace: "nowrap" }}>{name}</div>
              <div style={{ fontFamily: SERIF, fontSize: 17, color: "rgba(180,178,200,0.7)", marginTop: 2, whiteSpace: "nowrap" }}>{sub}</div>
            </div>
          </div>
        );
      })}
      {/* 未确认目标 */}
      <div style={{ position: "absolute", left: target[0] - 42, top: target[1] - 42, width: 84, height: 84, opacity: ip(frame, 66, 88, 0, 1) }}>
        <div style={{ position: "absolute", left: 41, top: 0, width: 1, height: 24, background: O.cream, opacity: 0.5 }} />
        <div style={{ position: "absolute", left: 41, top: 60, width: 1, height: 24, background: O.cream, opacity: 0.5 }} />
        <div style={{ position: "absolute", left: 0, top: 41, width: 24, height: 1, background: O.cream, opacity: 0.5 }} />
        <div style={{ position: "absolute", left: 60, top: 41, width: 24, height: 1, background: O.cream, opacity: 0.5 }} />
        <div style={{ position: "absolute", left: 30, top: 30, width: 24, height: 24, border: `1px dashed ${O.cream}`, transform: `rotate(${frame * 0.6}deg)` }} />
      </div>
      <div style={{ position: "absolute", left: target[0] + 58, top: target[1] - 14, opacity: ip(frame, 70, 90, 0, 1) }}>
        <div style={{ fontFamily: OMONO, fontSize: 16, letterSpacing: 2.6, color: O.cream }}>TARGET · AGI</div>
        <div style={{ fontFamily: OMONO, fontSize: 14, letterSpacing: 2, color: O.amber, marginTop: 3 }}>UNCONFIRMED</div>
      </div>
      {scene.foot ? (
        <div style={{ position: "absolute", left: 150, right: 150, top: 890, fontFamily: SERIF, fontSize: 26, color: O.amber, opacity: ip(frame, 90, 110, 0, 1) }}>
          {scene.foot}
        </div>
      ) : null}
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   12 留白
   ============================================================ */
export const ObsSilenceScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const breath = 0.55 + 0.45 * Math.sin(frame / 30);
  return (
    <AbsoluteFill style={{ background: O.void }}>
      <ObsBackdrop tone="quiet" />
      <Hud tl={scene.tl} tr={scene.tr} />
      <Silhouette x={1520} y={908} scale={0.88} opacity={0.52} rim={P.gold} rimStrength={0.9} breathe={Math.sin(frame / 40)} lean={0.4} />
      {/* 未闭合弧 + 准星（偏置，不做对称圆） */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g opacity={0.42 + 0.28 * breath}>
          <path d="M 690 470 A 210 210 0 0 1 1010 300" fill="none" stroke={O.indigo} strokeWidth={1.4} strokeDasharray="3 9" />
          <path d="M 1060 610 A 210 210 0 0 1 900 780" fill="none" stroke={O.indigo} strokeWidth={1.4} strokeDasharray="3 9" />
          <line x1={880} y1={420} x2={880} y2={640} stroke={O.cream} strokeWidth={1} opacity={0.5} />
          <line x1={800} y1={530} x2={960} y2={530} stroke={O.cream} strokeWidth={1} opacity={0.5} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 1080, top: 452, opacity: ip(frame, 14, 40, 0, 1) }}>
        <div style={{ fontFamily: OMONO, fontSize: 54, letterSpacing: 14, color: O.cream }}>UNCONFIRMED</div>
        <div style={{ fontFamily: SERIF, fontSize: 36, letterSpacing: 3, color: "rgba(180,178,200,0.7)", marginTop: 18 }}>
          {scene.label ?? "无有效观测"}
        </div>
      </div>
      {/* 空的信号格 */}
      <div style={{ position: "absolute", right: 150, top: 300 }}>
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 14,
              height: 34,
              marginBottom: 10,
              border: "1px solid rgba(150,136,230,0.75)",
              background: i < 0 ? O.amber : "transparent",
              opacity: 0.85 - i * 0.05,
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 150,
          right: 150,
          top: 828,
          fontFamily: OMONO,
          fontSize: 17,
          letterSpacing: 3,
          color: "rgba(160,158,180,0.65)",
          opacity: ip(frame, 30, 54, 0, 1),
        }}
      >
        {scene.foot}
      </div>
      <AbsoluteFill style={{ background: O.void, opacity: clamp01((frame - (durationInFrames - 10)) / 10) * 0.4 }} />
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   13 收束题卡
   ============================================================ */
export const ObsCloseScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const a1 = ip(frame, 10, 34, 0, 1);
  const a2 = ip(frame, 30, 58, 0, 1);
  const a3 = ip(frame, 60, 82, 0, 1);
  return (
    <AbsoluteFill>
      <ObsBackdrop />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 156, top: 286, opacity: a1, transform: `translateY(${ip(frame, 10, 34, 22, 0)}px)` }}>
        <div style={{ fontFamily: SERIF, fontSize: 76, letterSpacing: 5, color: O.cream, lineHeight: 1.3 }}>{scene.line1}</div>
      </div>
      <div style={{ position: "absolute", left: 156, top: 396, opacity: a2, transform: `translateY(${ip(frame, 30, 58, 22, 0)}px)` }}>
        <div style={{ fontFamily: SERIF, fontSize: 96, letterSpacing: 6, color: O.amber, lineHeight: 1.3 }}>{scene.line2}</div>
      </div>
      <div style={{ position: "absolute", left: 160, top: 596, width: 1100, height: 1, background: "rgba(224,163,78,0.4)", opacity: a3 }} />
      <div style={{ position: "absolute", left: 160, top: 622, opacity: a3, fontFamily: OMONO, fontSize: 18, letterSpacing: 3.2, color: "rgba(180,178,200,0.72)" }}>
        {scene.sign}
      </div>
      <div style={{ position: "absolute", right: 150, top: 620, opacity: a3, textAlign: "right" }}>
        <div style={{ fontFamily: OMONO, fontSize: 15, letterSpacing: 2, color: O.dim }}>JUDGMENT</div>
        <div style={{ marginTop: 2 }}>
          <Solid3D text="PENDING" size={46} depth={9} rotY={-14} rotX={6} />
        </div>
      </div>
      <BurstFX origin={[700, 470]} start={58} variant="ring" color={O.amber} speed={820} life={1.3} rings={3} />
      <BurstFX origin={[700, 470]} start={62} variant="spark" color="#E8C08A" count={44} speed={500} life={1.0} />
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   14 片尾
   ============================================================ */
export const ObsEndScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const a1 = ip(frame, 8, 34, 0, 1);
  const a2 = ip(frame, 28, 54, 0, 1);
  const a3 = ip(frame, 46, 70, 0, 1);
  return (
    <AbsoluteFill style={{ background: O.void }}>
      <ObsBackdrop tone="quiet" />
      <Hud tl={scene.tl} tr={scene.tr} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center", opacity: a1 }}>
        <div style={{ fontFamily: SERIF, fontSize: 88, letterSpacing: 12, color: O.cream }}>{scene.line1}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 566, textAlign: "center", opacity: a2 }}>
        <div style={{ fontFamily: OMONO, fontSize: 26, letterSpacing: 4, color: O.amber }}>{scene.line2}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 642, textAlign: "center", opacity: a3 }}>
        <div style={{ fontFamily: SERIF, fontSize: 30, letterSpacing: 3, color: "rgba(180,178,200,0.68)" }}>{scene.line3}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", opacity: a3 }}>
        <span style={{ fontFamily: OMONO, fontSize: 16, letterSpacing: 6, color: "rgba(160,158,180,0.6)" }}>
          {scene.foot}
        </span>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: clamp01((frame - (durationInFrames - 12)) / 12) }} />
      <FinishFX bloom={0.27} grade={[255,198,132,0.055]} />
    </AbsoluteFill>
  );
};

/* ============================================================
   字幕（左下，56px，宋体）
   ============================================================ */
export const ObsSub: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const has2 = Boolean(scene.sub2);
  const midF = Math.floor(durationInFrames * 0.48);
  const a1 = has2
    ? Math.min(Math.max(0, (frame - 12) / 12), Math.max(0, 1 - (frame - (midF - 8)) / 10))
    : Math.min(Math.max(0, (frame - 12) / 12), Math.max(0, (durationInFrames - frame) / 10));
  const a2 = has2 ? Math.min(Math.max(0, (frame - midF) / 12), Math.max(0, (durationInFrames - frame) / 10)) : 0;
  if (!scene.sub && !scene.sub2) return null;
  const render = (text?: string | null, a = 0) =>
    text ? (
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 944,
          opacity: a,
          fontFamily: SERIF,
          fontSize: 56,
          letterSpacing: 1.6,
          color: O.cream,
          textShadow: "0 2px 14px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    ) : null;
  return (
    <>
      <div style={{ position: "absolute", left: 64, top: 948, width: 3, height: 56, background: O.amber, opacity: Math.max(a1, a2), boxShadow: `0 0 14px ${O.amber}88` }} />
      {render(scene.sub, a1)}
      {has2 ? render(scene.sub2, a2) : null}
    </>
  );
};