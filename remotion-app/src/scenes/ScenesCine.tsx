import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig, type MoveKind } from "../lib/Camera";
import { Beetle } from "../lib/ShadowTheatre";
import { FilmLook } from "../lib/FilmLook";
import { Apple } from "../lib/CineKit";
import { Puppet } from "../lib/Puppet";
import {
  BigSerif, Kicker, LightShaft, Note, PaperBed, PaperChair, PaperClock, PaperCrate,
  PaperDoor, PaperDust, PaperSuitcase, PaperTable, PaperWindow, PaperWorld, PP, PTONES,
  type PToneKey, Person, SoundArcs, StageFrame, WallBeetle, ForeBokeh,
} from "../lib/PaperStage";

/* ============================================================
   ScenesCine · 16 镜「纸剧场」
   参考语法：分层剪纸布景 / 单一光源 / 纯黑剪影 / 纸纹柔光
   每镜：主运镜 + 光/尘/粒子辅助层；文字不参与运镜
   ============================================================ */

const cl = (f: number, a: number, b: number, c = 0, d = 1) =>
  interpolate(f, [a, b], [c, d], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const eze = (f: number, a: number, b: number, c = 0, d = 1) =>
  interpolate(f, [a, b], [c, d], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

type S = any;

const Shell: React.FC<{
  scene: S;
  tone: PToneKey;
  floorY?: number;
  lightX?: number;
  lightY?: number;
  cam?: MoveKind;
  note?: boolean;
  noteY?: number;
  noteWidth?: number;
  bloom?: number;
  contrast?: number;
  children: React.ReactNode;
}> = ({ scene, tone, floorY = 812, lightX = 1420, lightY = 280, cam = "pushIn", note = true, noteY = 762, noteWidth = 760, bloom = 0.30, contrast = 1.07, children }) => {
  const t = PTONES[tone] ?? PTONES.night;
  const light = t.lit;
  return (
    <AbsoluteFill>
      <FilmLook bloom={bloom} halation={0.15} paper={0.17} grain={0.062} vignette={light ? 0.44 : 0.52} contrast={contrast} brightness={light ? 1.0 : 0.97}>
        <CameraRig kind={cam} amplitude={1.18}>
          <AbsoluteFill>
            <PaperWorld tone={tone} floorY={floorY} lightX={lightX} lightY={lightY}>
              {children}
            </PaperWorld>
          </AbsoluteFill>
        </CameraRig>
      </FilmLook>
      <ForeBokeh f={useCurrentFrame()} light={light} opacity={light ? 0.55 : 0.75} />
      <StageFrame color={t.label} />
      <Kicker text={scene.kicker} color={light ? "#7A4A1E" : PP.gold} />
      {note ? <Note text={scene.note} light={light} y={noteY} maxWidth={noteWidth} /> : null}
    </AbsoluteFill>
  );
};

/* ================= 1 · 标题 ================= */
export const CineTitleScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const open = eze(f, 0, 26, 0, 1);
  const title = eze(f, 2, 16, 0, 1);
  const line = eze(f, 14, 38, 0, 1);
  const flyIntro = eze(f, 0, 40, 0, 1);
  return (
    <Shell scene={scene} tone="night" floorY={820} lightX={1480} lightY={250} cam="pushIn" bloom={0.34}>
      <PaperWindow x={70} y={150} w={300} h={380} moon city />
      <PaperBed x={1040} y={820} w={760} lit={false} />
      <Beetle x={1390} y={664} scale={1.02} dot={false} rim="rgba(242,196,107,0.45)" crawl={f * 0.6} />
      {/* 开场冲击：一只放大的虫从画面中央退到窗上，与窗上的虫无缝交接 */}
      {flyIntro < 1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: flyIntro > 0.985 ? 0 : 1 }}>
          <Beetle x={960 + (1390 - 960) * flyIntro} y={540 + (664 - 540) * flyIntro} scale={2.35 - 1.33 * flyIntro} dot={false} rim="rgba(255,226,170,0.50)" crawl={f * 0.8} />
        </div>
      ) : null}
      <PaperDust x={500} y={120} w={1300} h={760} count={64} />
      {/* 舞台幕布：左右拉开 */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 300, height: 1080, background: "linear-gradient(90deg,#03080B 0%,#071018 52%,#0B1720 100%)", transform: `translateX(${-100 + open * 18}%)`, boxShadow: "18px 0 60px rgba(0,0,0,0.75)" }}>
        <div style={{ position: "absolute", right: 0, top: 0, width: 2, height: "100%", background: "linear-gradient(180deg, rgba(242,196,107,0.55), rgba(242,196,107,0.06))" }} />
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: 70 + i * 84, top: 0, width: 1, height: "100%", background: "rgba(160,200,220,0.06)" }} />)}
      </div>
      <div style={{ position: "absolute", right: 0, top: 0, width: 300, height: 1080, background: "linear-gradient(270deg,#03080B 0%,#071018 52%,#0B1720 100%)", transform: `translateX(${100 - open * 18}%)`, boxShadow: "-18px 0 60px rgba(0,0,0,0.75)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 2, height: "100%", background: "linear-gradient(180deg, rgba(242,196,107,0.55), rgba(242,196,107,0.06))" }} />
      </div>
      {/* 标题 */}
      <div style={{ position: "absolute", left: 400, top: 300, transform: `translateY(${(1 - title) * 26}px) scale(${1.16 - 0.16 * title})`, transformOrigin: "0% 40%", opacity: 0.5 + 0.5 * title }}>
        <div style={{ fontFamily: '"STZhongsong","华文中宋","Songti SC",SimSun,serif', fontWeight: 700, fontSize: 140, lineHeight: 1.02, letterSpacing: 10, color: PP.cream, textShadow: "0 8px 44px rgba(0,0,0,0.95), 0 0 80px rgba(242,196,107,0.20)" }}>变形记</div>
        <div style={{ marginTop: 18, width: 380, height: 1, background: "rgba(242,196,107,0.45)", transform: `scaleX(${line})`, transformOrigin: "0% 50%" }} />
        <div style={{ marginTop: 16, fontFamily: '"JetBrains Mono",Consolas,monospace', fontSize: 20, letterSpacing: 7, color: "rgba(243,234,216,0.55)" }}>THE METAMORPHOSIS · 1915</div>
        <div style={{ marginTop: 30, width: 400, fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 23, lineHeight: 1.8, letterSpacing: 2, color: "rgba(243,234,216,0.50)" }}>
          一个人一觉醒来，<br />变成了家里的那只虫。
        </div>
      </div>
      {/* 右侧竖排小字 */}
      <div style={{ position: "absolute", right: 92, top: 300, writingMode: "vertical-rl", fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 22, letterSpacing: 8, color: "rgba(243,234,216,0.42)", opacity: 0.5 + 0.5 * title }}>
        卡夫卡 · 布拉格 · 1912
      </div>
    </Shell>
  );
};

/* ================= 2 · 一觉醒来 ================= */
export const CineHouseScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const leg = Math.sin(f / 8) * 2;
  const date = eze(f, 4, 26, 0, 1);
  return (
    <Shell scene={scene} tone="dawn" floorY={820} lightX={1420} lightY={260} cam="panR">
      <PaperDoor x={120} bottom={820} w={250} h={560} open={0.26} beyond="light" />
      <PaperWindow x={1340} y={170} w={360} h={430} moon city rain />
      {/* 地毯 */}
      <div style={{ position: "absolute", left: 380, top: 818, width: 980, height: 86, background: "radial-gradient(ellipse at 50% 24%, #1C1710 0%, #0A0806 62%, transparent 100%)", opacity: 0.85 }} />
      <div style={{ position: "absolute", left: 430, top: 842, width: 880, height: 2, background: "rgba(242,196,107,0.12)" }} />
      {/* 墙上的画 */}
      <div style={{ position: "absolute", left: 720, top: 230, width: 180, height: 124, border: "4px solid #2A1B10", background: "linear-gradient(180deg,#1A2329,#0A1014)", boxShadow: "0 6px 20px rgba(0,0,0,0.55)" }}>
        <div style={{ position: "absolute", left: 16, top: 20, right: 16, bottom: 20, border: "1px solid rgba(242,196,107,0.10)" }} />
        <div style={{ position: "absolute", left: 24, top: 64, width: 50, height: 30, background: "rgba(160,190,205,0.10)", clipPath: "polygon(0% 100%, 30% 40%, 55% 70%, 78% 30%, 100% 100%)" }} />
      </div>

      <PaperBed x={470} y={820} w={780} lit />
      <Beetle x={920} y={648} scale={1.32} dot={false} rim="rgba(255,220,160,0.55)" crawl={f * 0.8 + leg} />
      {/* 床头柜 */}
      <div style={{ position: "absolute", left: 1210, top: 646, width: 160, height: 174 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 160, height: 10, background: "#0A0E10", boxShadow: "0 2px 2px rgba(255,230,190,0.16)" }} />
        <div style={{ position: "absolute", left: 8, top: 10, width: 5, height: 164, background: "#06090B" }} />
        <div style={{ position: "absolute", left: 147, top: 10, width: 5, height: 164, background: "#06090B" }} />
        <div style={{ position: "absolute", left: 8, top: 74, width: 144, height: 4, background: "rgba(242,196,107,0.10)" }} />
      </div>
      <PaperClock cx={1325} cy={604} r={52} hour={5.9} minute={1.9} lit face="" />
      {/* 床头灯：暖光与窗外的冷光对冲 */}
      <div style={{ position: "absolute", left: 1216, top: 574, width: 74, height: 72 }}>
        <div style={{ position: "absolute", left: 35, top: 30, width: 4, height: 42, background: "#0A0E10" }} />
        <div style={{ position: "absolute", left: 12, top: 18, width: 50, height: 26, borderRadius: "50% 50% 38% 38%", background: "linear-gradient(180deg,#2A1A0C,#5A3A18)", borderBottom: "2px solid rgba(255,226,170,0.65)", boxShadow: "0 6px 28px 8px rgba(242,196,107,0.30)" }} />
        <div style={{ position: "absolute", left: 22, top: 30, width: 30, height: 22, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 20%, #FFF6DC 0%, #F2C46B 46%, transparent 74%)", filter: "blur(2px)" }} />
        <div style={{ position: "absolute", left: -60, top: 30, width: 194, height: 240, background: "radial-gradient(ellipse at 50% 0%, rgba(242,196,107,0.26) 0%, transparent 72%)", filter: "blur(18px)", mixBlendMode: "screen" }} />
      </div>
      <PaperDust x={560} y={160} w={1200} h={700} count={50} color="#DDEBF2" />
      <div style={{ position: "absolute", left: 112, top: 300, transform: `translateY(${(1 - date) * 22}px)`, opacity: 0.6 + 0.4 * date }}>
        <div style={{ fontFamily: '"JetBrains Mono",Consolas,monospace', fontSize: 96, letterSpacing: 2, color: PP.warm, textShadow: "0 6px 34px rgba(0,0,0,0.9)" }}>1912</div>
        <div style={{ marginTop: 2, fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 22, letterSpacing: 5, color: "rgba(243,234,216,0.45)" }}>布拉格 · 清晨 06:30</div>
      </div>
    </Shell>
  );
};

/* ================= 3 · 五年 ================= */
const HandToClock: React.FC<{ f: number }> = ({ f }) => {
  const p = eze(f, 20, 90, 0, 1);
  return (
    <div style={{ position: "absolute", left: 980, top: 560, width: 520, height: 300, transform: `translateX(${p * 120}px)` }}>
      <svg width="100%" height="100%" viewBox="0 0 520 300" style={{ overflow: "visible" }}>
        <path d="M-40 250 C80 232 180 214 270 196 L300 250 C200 268 90 286 -40 300 Z" fill="#050708" />
        <path d="M270 196 C312 184 354 178 388 186 C408 192 412 210 400 224 C384 242 348 246 316 242 L292 236 Z" fill="#040607" />
        <path d="M386 186 C402 178 416 180 424 190 C432 200 428 212 418 218" fill="#040607" />
        <path d="M402 190 L486 164" stroke="#040607" strokeWidth="16" strokeLinecap="round" />
        <path d="M402 190 L486 164" stroke="rgba(242,196,107,0.18)" strokeWidth="2" />
        <path d="M280 200 L300 246" stroke="rgba(242,196,107,0.12)" strokeWidth="2" />
      </svg>
    </div>
  );
};

export const CineLedgerScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    ["1912", "借老板", "1,200"],
    ["1913", "利息", "40"],
    ["1914", "还", "300"],
    ["1915", "还", "300"],
    ["1916", "还", "300"],
  ];
  return (
    <Shell scene={scene} tone="coffee" floorY={900} lightX={1350} lightY={280} cam="diagBR" noteY={800}>
      <PaperClock cx={1390} cy={480} r={330} hour={4.1} minute={0.4 + f * 0.0035} lit face="债" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, height: 260, background: "linear-gradient(180deg,#1A0F08 0%,#070302 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, height: 2, background: "rgba(242,196,107,0.18)" }} />
      <BigSerif text="五年" x={110} y={220} size={150} color={PP.warm} glow="rgba(242,196,107,0.34)" letter={10} />
      <div style={{ position: "absolute", left: 118, top: 420, fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 26, letterSpacing: 3, color: "rgba(243,234,216,0.62)" }}>没有请过一天病假</div>
      {rows.map((r, i) => {
        const a = eze(f, 34 + i * 10, 54 + i * 10, 0, 1);
        return (
          <div key={i} style={{ position: "absolute", left: 118, top: 480 + i * 58, width: 440, display: "flex", alignItems: "baseline", opacity: a, fontFamily: '"JetBrains Mono",Consolas,monospace', fontSize: 22, color: "rgba(243,234,216,0.62)" }}>
            <span style={{ width: 86, color: "rgba(242,196,107,0.55)" }}>{r[0]}</span>
            <span style={{ width: 190 }}>{r[1]}</span>
            <span style={{ marginLeft: "auto", color: PP.warmHi }}>{r[2]}</span>
          </div>
        );
      })}
      {rows.map((_, i) => <div key={i} style={{ position: "absolute", left: 118, top: 516 + i * 58, width: 440, height: 1, background: "rgba(242,196,107,0.10)", opacity: eze(f, 34 + i * 10, 54 + i * 10, 0, 1) }} />)}
      <div style={{ position: "absolute", left: 118, top: 782, fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 17, letterSpacing: 2, color: "rgba(243,234,216,0.34)" }}>示意 · 按原文五六年还债整理，非精确账目</div>
      <HandToClock f={f} />
      <PaperDust x={760} y={120} w={1100} h={820} count={40} />
      <div style={{ position: "absolute", left: 680, top: 830, width: 620, height: 50, background: "radial-gradient(ellipse at 50% 0%, rgba(242,196,107,0.22), transparent 72%)", filter: "blur(14px)", mixBlendMode: "screen" }} />
    </Shell>
  );
};

/* ================= 4 · 五点的火车 ================= */
const PassingLights: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 990, top: 140, width: 740, height: 540, overflow: "hidden", pointerEvents: "none" }}>
    {Array.from({ length: 9 }).map((_, i) => {
      const x = ((f * (2.4 + i * 0.4) + i * 180) % 1100) - 180;
      return <div key={i} style={{ position: "absolute", left: x, top: 90 + (i % 5) * 74, width: 90 + (i % 3) * 60, height: 2, background: "linear-gradient(90deg, transparent, rgba(255,220,160,0.55), transparent)", filter: "blur(1px)", opacity: 0.7 }} />;
    })}
  </div>
);

const SeatedProfile: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 320 * s, height: 420 * s }}>
    <svg width="100%" height="100%" viewBox="0 0 320 420" style={{ overflow: "visible" }}>
      <g fill="#020405">
        {/* 头 + 鼻 */}
        <circle cx="140" cy="66" r="27" />
        <path d="M106 50 L174 50 L178 58 L102 58 Z" />
        <path d="M118 22 L160 22 L166 50 L112 50 Z" />
        <path d="M164 58 C176 60 182 68 180 78 C178 86 170 92 162 92 L162 104 C178 108 190 120 196 138 L204 190 C208 218 202 244 188 264 L180 288 L190 340 L120 340 L112 300 L106 272 C100 246 102 218 108 194 L116 150 C120 128 130 114 146 108 L146 94 C134 90 126 80 128 68 C130 56 138 50 148 52 Z" />
        {/* 大腿 */}
        <path d="M112 288 L228 288 C246 288 258 300 258 316 L258 338 L96 338 L96 316 C96 300 102 288 112 288 Z" />
        {/* 小腿 */}
        <path d="M228 338 L250 338 L250 402 L224 402 Z" />
        {/* 鞋 */}
        <path d="M224 402 L286 402 C292 402 296 408 296 414 L296 420 L224 420 Z" />
        {/* 手臂 */}
        <path d="M146 126 C166 144 184 174 196 206 L214 250 C218 260 210 266 204 258 L184 220 C172 188 158 158 140 140 Z" />
      </g>
      <g fill="none" stroke="rgba(169,207,223,0.36)" strokeWidth="1.2">
        <circle cx="140" cy="66" r="27" />
        <path d="M164 58 C176 60 182 68 180 78" />
        <path d="M116 150 C108 180 102 220 108 260" />
        <path d="M228 288 L258 316" />
      </g>
    </svg>
  </div>
);

export const CineTrainScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const seat = eze(f, 10, 40, 0, 1);
  return (
    <Shell scene={scene} tone="moon" floorY={840} lightX={1480} lightY={300} cam="handheld">
      {/* 车厢墙板 */}
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 840, background: "linear-gradient(180deg,#0B151C 0%,#071017 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 840, backgroundImage: "repeating-linear-gradient(90deg, rgba(255,230,190,0.035) 0px, rgba(255,230,190,0.035) 1px, transparent 1px, transparent 220px)" }} />
      <PaperWindow x={1000} y={140} w={740} h={540} rain city moon />
      <PassingLights f={f} />
      {/* 窗下座椅 */}
      <div style={{ position: "absolute", left: 860, top: 700, width: 980, height: 150, background: "linear-gradient(180deg,#0A1016 0%,#04080B 100%)", borderTop: "2px solid rgba(190,220,235,0.14)", transform: `translateY(${(1 - seat) * 40}px)` }} />
      <div style={{ position: "absolute", left: 880, top: 690, width: 940, height: 18, background: "#0D151B", transform: `translateY(${(1 - seat) * 40}px)` }} />
      {/* 座椅靠背 */}
      <div style={{ position: "absolute", left: 760, top: 540, width: 340, height: 240, background: "linear-gradient(180deg,#0A1016 0%,#04080B 100%)", borderRadius: "14px 14px 0 0", borderTop: "2px solid rgba(190,220,235,0.14)", boxShadow: "0 -10px 30px rgba(0,0,0,0.45)" }} />
      {/* 坐姿侧影：面向窗 */}
      <SeatedProfile x={780} y={420} s={1.0} />
      {/* 长椅坐垫 */}
      <div style={{ position: "absolute", left: 756, top: 752, width: 360, height: 26, background: "#0D151B", borderTop: "2px solid rgba(190,220,235,0.14)", boxShadow: "0 8px 24px rgba(0,0,0,0.45)" }} />
      <div style={{ position: "absolute", left: 756, top: 778, width: 360, height: 62, background: "linear-gradient(180deg,#080D11,#030507)" }} />
      {/* 行李架 */}
      <div style={{ position: "absolute", left: 420, top: 246, width: 380, height: 3, background: "rgba(190,220,235,0.16)" }} />
      <div style={{ position: "absolute", left: 440, top: 220, width: 90, height: 26, border: "1px solid rgba(190,220,235,0.12)", background: "#070B0E" }} />
      <div style={{ position: "absolute", left: 548, top: 228, width: 70, height: 18, border: "1px solid rgba(190,220,235,0.10)", background: "#070B0E" }} />

      {/* 玻璃里的倒影 */}
      <div style={{ position: "absolute", left: 1050, top: 470, width: 150, height: 150, opacity: 0.12, transform: "scaleX(-1)" }}>
        <svg width="100%" height="100%" viewBox="0 0 260 260">
          <g fill="#020405"><circle cx="130" cy="62" r="31" /><path d="M92 94 L168 94 L180 150 L172 240 L88 240 L80 150 Z" /></g>
        </svg>
      </div>
      <PaperSuitcase x={520} y={840} s={0.95} />
      
      <div style={{ position: "absolute", left: 112, top: 540, opacity: eze(f, 12, 34, 0, 1) }}>
        <div style={{ fontFamily: '"JetBrains Mono",Consolas,monospace', fontSize: 100, letterSpacing: 2, color: PP.warm, textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>05:00</div>
        <div style={{ marginTop: 2, fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 22, letterSpacing: 5, color: "rgba(243,234,216,0.46)" }}>下一班 · 07:00</div>
      </div>
      <PaperDust x={420} y={160} w={900} h={620} count={36} color="#CFE0E8" />
    </Shell>
  );
};

/* ================= 5 · 身体先不干了 ================= */
const HandShadow: React.FC<{ progress: number }> = ({ progress }) => {
  const legs = 6;
  return (
    <div style={{ position: "absolute", left: 250, top: 210, width: 580, height: 500, opacity: 0.92 }}>
      <svg width="100%" height="100%" viewBox="0 0 580 500" style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id="hs-soft" cx="0.45" cy="0.4" r="0.7">
            <stop offset="0%" stopColor="#000" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.55" />
          </radialGradient>
        </defs>
        <path d="M-20 340 C40 300 110 286 170 306 L176 380 C110 402 40 414 -20 420 Z" fill="url(#hs-soft)" />
        <path d="M160 300 C196 262 244 246 286 258 C316 266 330 292 320 318 L306 352 C286 390 244 404 206 392 L176 378 Z" fill="url(#hs-soft)" />
        {[0, 1, 2, 3, 4].map((i) => {
          const p = Math.max(0, Math.min(1, progress * 1.5 - i * 0.09));
          const bx = 300 + i * 5;
          const by = 280 + i * 18;
          const len = 40 + p * (170 + i * 18);
          const dx = 40 + i * 12;
          return <path key={i} d={`M${bx} ${by} C${bx + 20} ${by - 12} ${bx + dx} ${by - 30 - len * 0.2} ${bx + dx + len * 0.4} ${by - 40 - len * 0.55}`} fill="none" stroke="#000" strokeWidth={16 - i * 0.8} strokeLinecap="round" opacity={0.85} />;
        })}
        {Array.from({ length: legs }).map((_, i) => {
          const p = Math.max(0, Math.min(1, progress * 1.6 - 0.2 - i * 0.1));
          if (p <= 0) return null;
          const x = 330 + i * 34 + p * 120;
          const y = 330 + i * 12 - p * 90;
          return <circle key={i} cx={x} cy={y} r={5} fill="#000" opacity={0.7 * p} />;
        })}
      </svg>
    </div>
  );
};

export const CineBodyScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = eze(f, 30, Math.max(80, durationInFrames - 20), 0, 1);
  return (
    <Shell scene={scene} tone="night" floorY={840} lightX={1600} lightY={280} cam="tiltUp" bloom={0.28}>
      <PaperWindow x={110} y={170} w={340} h={420} moon />
      {/* 墙面暖光池，让手影有底 */}
      <div style={{ position: "absolute", left: 360, top: 120, width: 760, height: 620, background: "radial-gradient(ellipse at 52% 42%, rgba(242,196,107,0.22) 0%, rgba(200,150,70,0.07) 46%, transparent 74%)", filter: "blur(22px)", mixBlendMode: "screen" }} />
      <PaperBed x={900} y={840} w={720} />
      {/* 被单下的身体与伸出的腿 */}
      <div style={{ position: "absolute", left: 960, top: 700, width: 330, height: 92, borderRadius: "50% 50% 40% 40%", background: "linear-gradient(180deg,#12242A,#070F12)", boxShadow: "0 6px 18px rgba(0,0,0,0.45)" }} />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: "absolute", left: 980 + i * 58, top: 760 + (i % 2) * 8, width: 2, height: 54, background: "#020405", transform: `rotate(${18 + i * 7}deg)`, transformOrigin: "50% 0%" }} />
      ))}
      <PaperDoor x={1630} bottom={840} w={220} h={520} open={0.10} beyond="light" />
      <div style={{ position: "absolute", left: 720, top: 110, transform: "scaleY(1.14)", opacity: 0.58 }}>
        <WallBeetle x={0} y={0} s={0.98} opacity={1} color="#010203" />
      </div>
      <LightShaft x={1650} y={120} w={520} h={700} opacity={0.16} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 840, height: 240, background: "linear-gradient(180deg,#0A1218 0%,#020406 100%)" }} />
      <PaperDust x={300} y={180} w={1300} h={700} count={44} />
      <div style={{ position: "absolute", left: 112, top: 690, fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 26, letterSpacing: 4, color: "rgba(243,234,216,0.42)", opacity: eze(f, 20, 44, 0, 1) }}>05:00 · 他没有起床</div>
    </Shell>
  );
};

/* ================= 6 · 门开了 ================= */
const FamilyRoom: React.FC<{ f: number }> = ({ f }) => {
  const flick = 1 + 0.05 * Math.sin(f / 6.1);
  return (
    <div style={{ position: "absolute", left: 500, top: 54, width: 900, height: 706, overflow: "hidden", background: "linear-gradient(180deg,#3A2412 0%,#2A160A 54%,#120A05 100%)", border: "12px solid #080C0F", boxShadow: "0 0 0 1px rgba(242,196,107,0.18), inset 0 0 90px rgba(0,0,0,0.55)" }}>
      {/* 后墙窗 */}
      <div style={{ position: "absolute", left: 74, top: 86, width: 170, height: 220, border: "6px solid #4A3218", background: "linear-gradient(180deg,#233442,#0A1219)", boxShadow: "inset 0 0 30px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 3, background: "#4A3218" }} />
        <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 3, background: "#4A3218" }} />
        <div style={{ position: "absolute", left: 16, top: 18, width: 34, height: 34, borderRadius: "50%", background: "rgba(220,240,245,0.35)", filter: "blur(2px)" }} />
      </div>
      {/* 吊灯 + 灯锥 */}
      <div style={{ position: "absolute", left: 420, top: 0, width: 2, height: 74, background: "rgba(242,196,107,0.28)" }} />
      <div style={{ position: "absolute", left: 350, top: 64, width: 142, height: 50, borderRadius: "50% 50% 40% 40%", background: "linear-gradient(180deg,#120A05,#3A2412)", borderBottom: "2px solid rgba(255,226,170,0.65)", boxShadow: "0 8px 38px 10px rgba(242,196,107,0.24)" }} />
      <div style={{ position: "absolute", left: 300, top: 104, width: 242, height: 600, clipPath: "polygon(40% 0%, 60% 0%, 100% 100%, 0% 100%)", background: "linear-gradient(180deg, rgba(242,196,107,0.22) 0%, rgba(242,196,107,0.06) 52%, transparent 92%)", filter: "blur(18px)", mixBlendMode: "screen", opacity: flick }} />
      {/* 室内地板 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 620, height: 24, background: "linear-gradient(180deg,#5A3A1E 0%,#3A2412 100%)", boxShadow: "inset 0 2px 0 rgba(255,230,190,0.22)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 644, bottom: 0, background: "linear-gradient(180deg,#432A15 0%,#2A160A 100%)" }} />
      <div style={{ position: "absolute", left: 260, top: 644, width: 420, height: 62, background: "radial-gradient(ellipse at 50% 0%, rgba(255,210,140,0.20), transparent 72%)" }} />
      {[120, 300, 480, 660, 840].map((x, i) => <div key={i} style={{ position: "absolute", left: x, top: 644, width: 1, height: 62, background: "rgba(255,230,190,0.06)" }} />)}
      {/* 三个人：先画人，桌子后画，遮住腿 */}
      <Puppet x={250} y={744} f={f} scale={0.94} mode="fist" phase={4} kind="man" accent="#6E5A32" rim="rgba(255,220,160,0.30)" />
      <Puppet x={442} y={744} f={f} scale={0.96} mode="cower" phase={29} kind="woman" accent="#8C4A2A" rim="rgba(255,220,160,0.34)" />
      <Puppet x={628} y={744} f={f} scale={0.78} mode="cower" phase={53} kind="girl" accent="#2F4A52" rim="rgba(255,220,160,0.30)" />
      {/* 地面阴影 */}
      <div style={{ position: "absolute", left: 100, top: 724, width: 700, height: 40, background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0.55), transparent 72%)" }} />
      <div style={{ position: "absolute", left: 690, top: 430, width: 140, height: 290, background: "#0A0503", border: "1px solid rgba(242,196,107,0.12)" }}>
        <div style={{ position: "absolute", left: 10, top: 70, width: 120, height: 2, background: "rgba(242,196,107,0.12)" }} />
        <div style={{ position: "absolute", left: 10, top: 150, width: 120, height: 2, background: "rgba(242,196,107,0.10)" }} />
        <div style={{ position: "absolute", left: 30, top: 30, width: 26, height: 38, borderRadius: "40% 40% 20% 20%", background: "#120A05", border: "1px solid rgba(242,196,107,0.18)" }} />
      </div>
      <div style={{ position: "absolute", left: 640, top: 120, width: 110, height: 86, border: "3px solid #3A2412", background: "rgba(2,4,6,0.4)" }} />
      {/* 光尘 */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 20%, rgba(255,220,160,0.16) 0%, transparent 60%)", mixBlendMode: "screen" }} />
    </div>
  );
};

export const CineFamilyScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const creep = eze(f, 0, Math.max(80, durationInFrames - 10), 0, 1);
  return (
    <Shell scene={scene} tone="coffee" floorY={820} lightX={950} lightY={300} cam="breath" bloom={0.36} noteY={200}>
      <FamilyRoom f={f} />
      <Beetle x={300 + creep * 26} y={790} scale={1.0} dot={false} rim="rgba(255,220,160,0.45)" crawl={f * 0.5} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 520, height: 1080, background: "linear-gradient(90deg,#020406 0%,rgba(2,4,6,0.86) 46%,transparent 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, background: "linear-gradient(180deg,#020406 0%,transparent 100%)" }} />
      <div style={{ position: "absolute", left: 520, top: 830, width: 860, height: 90, background: "radial-gradient(ellipse at 50% 0%, rgba(242,196,107,0.24) 0%, transparent 76%)", filter: "blur(16px)", mixBlendMode: "screen" }} />
      <PaperDust x={560} y={140} w={820} h={660} count={40} />
    </Shell>
  );
};

/* ================= 7 · 苹果 ================= */
export const CineAppleScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const fly = eze(f, 18, 92, 0, 1);
  const hit = eze(f, 88, 104, 0, 1);
  const ax = 600 + fly * 480;
  const ay = 440 + fly * 190 + Math.sin(fly * Math.PI) * -70;
  return (
    <Shell scene={scene} tone="dusk" floorY={820} lightX={1180} lightY={300} cam="tiltDown" bloom={0.32}>
      <PaperBed x={700} y={820} w={780} lit />
      <Beetle x={1180} y={660} scale={1.05} dot={false} rim="rgba(232,102,76,0.42)" crawl={f * 0.9} />
      <Person x={340} y={820} scale={1.0} pose="reach" rim="rgba(255,220,160,0.42)" lean={-2} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path d={`M430 520 Q760 400 ${ax} ${ay}`} fill="none" stroke="rgba(194,51,39,0.26)" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: ax - 90, top: ay - 90, width: 180, height: 180, background: "radial-gradient(circle, rgba(232,102,76,0.26) 0%, rgba(194,51,39,0.06) 44%, transparent 68%)", filter: "blur(8px)", mixBlendMode: "screen" }} />
      <Apple x={ax} y={ay} s={1.04} rot={fly * 220} />
      {hit > 0 ? (
        <>
          <div style={{ position: "absolute", left: 1050 - 170 * hit, top: 640 - 170 * hit, width: 340 * hit, height: 340 * hit, borderRadius: "50%", border: `2px solid rgba(232,102,76,${0.55 * (1 - hit)})`, opacity: 1 - hit }} />
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const r = 40 + hit * 150;
            return <div key={i} style={{ position: "absolute", left: 1070 + Math.cos(a) * r, top: 650 + Math.sin(a) * r, width: 4, height: 4, borderRadius: "50%", background: PP.redHi, opacity: (1 - hit) * 0.8 }} />;
          })}
        </>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, height: 260, background: "linear-gradient(180deg,#140D0B 0%,#050302 100%)" }} />
      <PaperDust x={520} y={180} w={980} h={650} count={38} color="#E8A090" />
    </Shell>
  );
};

/* ================= 8 · 房间变小了 ================= */
const EmptyFrames: React.FC = () => (
  <>
    {[{ x: 700, y: 220, w: 150, h: 190, r: -2 }, { x: 900, y: 260, w: 120, h: 150, r: 3 }, { x: 1080, y: 210, w: 170, h: 130, r: -3 }].map((p, i) => (
      <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, border: "3px solid rgba(169,207,223,0.18)", transform: `rotate(${p.r}deg)`, background: "rgba(2,4,6,0.35)", boxShadow: "inset 0 0 30px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 1, background: "rgba(169,207,223,0.08)" }} />
      </div>
    ))}
  </>
);

export const CineRoomScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Shell scene={scene} tone="moon" floorY={820} lightX={1480} lightY={280} cam="pullOut" bloom={0.26}>
      <PaperWindow x={1340} y={180} w={360} h={430} moon />
      <EmptyFrames />
      <PaperBed x={780} y={820} w={760} stripped />
      <PaperCrate x={210} y={820} w={190} h={150} />
      <PaperCrate x={390} y={820} w={140} h={110} rot={6} />
      <PaperCrate x={170} y={670} w={150} h={120} rot={-4} />
      <PaperDoor x={80} bottom={820} w={240} h={540} open={0.12} beyond="empty" />
      <Beetle x={800} y={800} scale={0.40} dot={false} rim="rgba(169,207,223,0.30)" crawl={f * 0.3} opacity={0.92} />
      <div style={{ position: "absolute", left: 960, top: 300, fontFamily: '"STZhongsong","Songti SC",SimSun,serif', fontSize: 300, color: "rgba(169,207,223,0.055)", lineHeight: 1 }}>空</div>
      <PaperDust x={120} y={140} w={1500} h={720} count={52} color="#CFE0E8" />
      <div style={{ position: "absolute", left: 112, top: 570, opacity: eze(f, 10, 34, 0, 1) }}>
        <div style={{ fontFamily: '"JetBrains Mono",Consolas,monospace', fontSize: 48, letterSpacing: 4, color: "rgba(169,207,223,0.55)" }}>ROOM / 0</div>
        <div style={{ marginTop: 6, fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 22, letterSpacing: 5, color: "rgba(243,234,216,0.40)" }}>家具搬空 · 三个月</div>
      </div>
    </Shell>
  );
};

/* ================= 9 · 妹妹的琴声 ================= */
const Violin: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 476, top: 490, width: 190, height: 220, transform: `rotate(-18deg) translateY(${Math.sin(f / 12) * 2}px)` }}>
    <svg width="100%" height="100%" viewBox="0 0 190 220" style={{ overflow: "visible" }}>
      <path d="M95 52 C72 52 58 66 58 84 C58 98 66 106 66 118 C66 130 52 138 52 156 C52 180 70 198 95 198 C120 198 138 180 138 156 C138 138 124 130 124 118 C124 106 132 98 132 84 C132 66 118 52 95 52 Z" fill="#1A1208" stroke="rgba(242,196,107,0.50)" strokeWidth="1.6" />
      <path d="M78 100 C70 114 70 130 78 144 M112 100 C120 114 120 130 112 144" fill="none" stroke="rgba(242,196,107,0.55)" strokeWidth="2" />
      <path d="M95 150 C88 158 88 172 95 178 C102 172 102 158 95 150 Z" fill="rgba(242,196,107,0.10)" stroke="rgba(242,196,107,0.32)" strokeWidth="1" />
      <rect x="91" y="16" width="8" height="46" rx="2" fill="#0A0D0F" stroke="rgba(242,196,107,0.34)" strokeWidth="1" />
      <path d="M91 18 C80 10 76 0 86 -2 C96 -4 100 8 95 16" fill="#0A0D0F" stroke="rgba(242,196,107,0.38)" strokeWidth="1.2" />
      {[88, 92, 96, 100].map((x, i) => <line key={i} x1={x} y1="62" x2={x} y2="190" stroke="rgba(242,196,107,0.22)" strokeWidth="0.8" />)}
      <path d="M38 192 L152 46" stroke="#0A0D0F" strokeWidth="5" strokeLinecap="round" />
      <path d="M38 192 L152 46" stroke="rgba(242,196,107,0.30)" strokeWidth="1.2" />
    </svg>
  </div>
);

export const CineViolinScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const arcs = eze(f, 20, Math.max(90, durationInFrames - 10), 0, 1);
  return (
    <Shell scene={scene} tone="dusk" floorY={820} lightX={1160} lightY={260} cam="panR" bloom={0.34}>
      <PaperDoor x={1490} bottom={820} w={250} h={540} open={0.30} beyond="family" />
      <PaperTable x={980} y={770} w={560} s={0.9} chairs />
      <Puppet x={1120} y={770} f={f} scale={0.64} mode="idle" phase={9} kind="clerk" rim="rgba(255,220,160,0.26)" />
      <Puppet x={1230} y={770} f={f} scale={0.62} mode="idle" phase={33} kind="clerk" accent="#4A3420" rim="rgba(255,220,160,0.26)" />
      <Puppet x={1340} y={770} f={f} scale={0.60} mode="idle" phase={61} kind="man" rim="rgba(255,220,160,0.26)" />
      <Puppet x={500} y={820} f={f} scale={1.02} mode="play" phase={5} kind="girl" accent="#2F4A52" rim="rgba(255,220,160,0.36)" />
      <div style={{ position: "absolute", left: 998, top: 700, width: 524, height: 74, background: "linear-gradient(180deg,#1A0D06 0%,#0C0604 100%)", boxShadow: "0 -4px 18px rgba(0,0,0,0.35)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 524, height: 2, background: "rgba(255,230,190,0.16)" }} />
        {[120, 260, 400].map((x, i) => <div key={i} style={{ position: "absolute", left: x, top: 4, width: 1, height: 68, background: "rgba(242,196,107,0.06)" }} />)}
      </div>
      <Violin f={f} />
      <SoundArcs x={560} y={560} r={380} progress={arcs} />
      <div style={{ position: "absolute", left: 900, top: 0, width: 2, height: 200, background: "rgba(242,196,107,0.30)" }} />
      <div style={{ position: "absolute", left: 840, top: 190, width: 128, height: 48, borderRadius: "50% 50% 40% 40%", background: "linear-gradient(180deg,#120A05,#3A2412)", borderBottom: "2px solid rgba(255,226,170,0.60)", boxShadow: "0 8px 38px 10px rgba(242,196,107,0.24)" }} />
      <div style={{ position: "absolute", left: 780, top: 220, width: 280, height: 600, background: "radial-gradient(ellipse at 50% 0%, rgba(242,196,107,0.20) 0%, transparent 68%)", filter: "blur(14px)", mixBlendMode: "screen" }} />
      <Beetle x={1560} y={800} scale={0.45} dot={false} rim="rgba(255,220,160,0.30)" crawl={f * 0.3} />
      <PaperDust x={420} y={180} w={1300} h={620} count={42} />
    </Shell>
  );
};

/* ================= 10 · 它 ================= */
export const CineVerdictScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const point = eze(f, 24, 64, 0, 1);
  return (
    <Shell scene={scene} tone="coffee" floorY={820} lightX={960} lightY={220} cam="diagTL" bloom={0.33}>
      <div style={{ position: "absolute", left: 940, top: 0, width: 2, height: 160, background: "rgba(242,196,107,0.30)" }} />
      <div style={{ position: "absolute", left: 870, top: 150, width: 142, height: 52, borderRadius: "50% 50% 40% 40%", background: "linear-gradient(180deg,#120A05,#3A2412)", borderBottom: "2px solid rgba(255,226,170,0.62)", boxShadow: "0 8px 42px 12px rgba(242,196,107,0.26)" }} />
      <div style={{ position: "absolute", left: 790, top: 190, width: 320, height: 620, background: "radial-gradient(ellipse at 50% 0%, rgba(242,196,107,0.20) 0%, transparent 68%)", filter: "blur(14px)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 1240, top: 170, fontFamily: '"STZhongsong","Songti SC",SimSun,serif', fontSize: 340, lineHeight: 1, color: "rgba(242,196,107,0.12)", textShadow: "0 0 80px rgba(242,196,107,0.10)" }}>它</div>
      <Puppet x={560} y={796} f={f} scale={0.94} mode="point" phase={7} kind="man" accent="#6E5A32" rim="rgba(255,220,160,0.26)" />
      <Puppet x={770} y={796} f={f} scale={0.94} mode="cower" phase={31} kind="woman" accent="#8C4A2A" rim="rgba(255,220,160,0.26)" />
      <Puppet x={960} y={796} f={f} scale={0.74} mode="cower" phase={12} kind="girl" accent="#2F4A52" rim="rgba(255,220,160,0.24)" />
      <div style={{ position: "absolute", left: 1332, top: 470, width: 240, height: 360, transformOrigin: "20% 90%", transform: `rotate(${-4 - point * 4}deg)` }}>
        <Puppet x={0} y={320} f={f} scale={1.0} mode="point" flip kind="clerk" accent="#4A3420" rim="rgba(255,220,160,0.40)" />
      </div>
      <Beetle x={1540} y={800} scale={0.62} dot={false} rim="rgba(255,220,160,0.34)" crawl={f * 0.2} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path d={`M1240 360 C1360 380 ${1420} 560 1480 690`} fill="none" stroke="rgba(242,196,107,0.18)" strokeWidth="1.4" strokeDasharray="7 8" opacity={point} />
      </svg>
      <PaperDust x={480} y={180} w={1100} h={620} count={36} />
    </Shell>
  );
};

/* ================= 11 · 58% ================= */
const Stairs: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 300, width: 1260, height: 600 }}>
    <svg width="100%" height="100%" viewBox="0 0 1260 600" preserveAspectRatio="none">
      <path d="M0 600 L0 530 L150 530 L150 460 L300 460 L300 390 L450 390 L450 320 L600 320 L600 250 L750 250 L750 180 L900 180 L900 110 L1050 110 L1050 40 L1200 40 L1200 600 Z" fill="#050A0E" />
      <path d="M0 530 L150 530 L150 460 L300 460 L300 390 L450 390 L450 320 L600 320 L600 250 L750 250 L750 180 L900 180 L900 110 L1050 110 L1050 40 L1200 40" fill="none" stroke="rgba(169,207,223,0.18)" strokeWidth="2" />
      {[530, 460, 390, 320, 250, 180, 110, 40].map((y, i) => (
        <line key={i} x1={i * 150} y1={y} x2={i * 150 + 150} y2={y} stroke="rgba(169,207,223,0.24)" strokeWidth="2.2" />
      ))}

      <path d="M600 320 L600 600" stroke="rgba(169,207,223,0.06)" strokeWidth="1" />
    </svg>
  </div>
);

export const CineScienceScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const climb = eze(f, 0, Math.max(100, durationInFrames - 20), 0, 1);
  const num = Math.round(58 * eze(f, 24, 90, 0, 1));
  return (
    <Shell scene={scene} tone="moon" floorY={900} lightX={1400} lightY={240} cam="tiltUp" bloom={0.30} noteY={200} noteWidth={420}>
      <Stairs />
      {/* 背上的重物：先画球，再画人，球在人后 */}
      <div style={{ position: "absolute", left: 590 + climb * 40, top: 320 - climb * 20, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle at 36% 30%, #233A46 0%, #0A1620 56%, #020507 100%)", border: "2px solid rgba(169,207,223,0.24)", boxShadow: "0 0 70px rgba(0,0,0,0.85), inset -14px -14px 46px rgba(0,0,0,0.75)" }} />
      <Puppet x={660 + climb * 40} y={620 - climb * 20} f={f} scale={1.02} mode="carry" lean={-7} rim="rgba(169,207,223,0.34)" />
      <div style={{ position: "absolute", left: 606 + climb * 40, top: 486 - climb * 20, width: 78, height: 5, background: "rgba(2,4,6,0.75)", transform: "rotate(54deg)", transformOrigin: "0% 50%" }} />
      <div style={{ position: "absolute", left: 742 + climb * 40, top: 486 - climb * 20, width: 78, height: 5, background: "rgba(2,4,6,0.75)", transform: "rotate(-54deg)", transformOrigin: "100% 50%" }} />
      <div style={{ position: "absolute", right: 150, top: 300 }}>
        <div style={{ fontFamily: '"STZhongsong","Songti SC",SimSun,serif', fontSize: 190, lineHeight: 1, color: PP.warm, textShadow: "0 0 60px rgba(242,196,107,0.30), 0 8px 40px rgba(0,0,0,0.9)" }}>{num}%</div>
        <div style={{ marginTop: 12, width: 420, fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 24, lineHeight: 1.6, letterSpacing: 2, color: "rgba(243,234,216,0.55)" }}>长期照护者<br />身体比同龄人差的比例</div>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={1330} y1={560 + i * 46} x2={1700} y2={560 + i * 46} stroke="rgba(242,196,107,0.14)" strokeWidth="1" />)}
        <line x1={1330} y1={550} x2={1330} y2={760} stroke="rgba(242,196,107,0.30)" strokeWidth="1.4" />
        <line x1={1330} y1={560} x2={1330 + 370 * (num / 58)} y2={560} stroke="rgba(242,196,107,0.65)" strokeWidth="3" />
        <circle cx={1330 + 370 * (num / 58)} cy={560} r={6} fill={PP.warm} />
      </svg>
      <PaperDust x={300} y={160} w={1300} h={680} count={40} color="#CFE0E8" />
    </Shell>
  );
};

/* ================= 12 · 家庭是一个系统 ================= */
const Mobile: React.FC<{ f: number; tilt: number }> = ({ f, tilt }) => (
  <div style={{ position: "absolute", left: 560, top: 90, width: 820, height: 360 }}>
    <svg width="100%" height="100%" viewBox="0 0 820 360" style={{ overflow: "visible" }}>
      <circle cx="410" cy="18" r="5" fill="rgba(242,196,107,0.6)" />
      <line x1="410" y1="18" x2="410" y2="70" stroke="rgba(242,196,107,0.34)" strokeWidth="1.4" />
      <g transform={`rotate(${tilt} 410 70)`}>
        <line x1="130" y1="70" x2="690" y2="70" stroke="rgba(242,196,107,0.55)" strokeWidth="2.2" />
        {[{ x: 190, l: "父亲", d: 120 }, { x: 350, l: "母亲", d: 150 }, { x: 520, l: "妹妹", d: 110 }, { x: 650, l: "他", d: 190 }].map((p, i) => (
          <g key={i} opacity={i === 3 ? Math.max(0, 1 - f / 70) : 1}>
            {i === 3 ? (
              <line x1={p.x} y1="70" x2={p.x} y2="108" stroke="rgba(242,196,107,0.30)" strokeWidth="1.2" strokeDasharray="3 5" />
            ) : (
              <line x1={p.x} y1="70" x2={p.x} y2={70 + p.d} stroke="rgba(242,196,107,0.30)" strokeWidth="1.2" />
            )}
            <circle cx={p.x} cy={70 + p.d + 18} r={18} fill="#0A1418" stroke="rgba(242,196,107,0.35)" strokeWidth="1.2" />
            <text x={p.x} y={70 + p.d + 58} textAnchor="middle" fontFamily='"NotoSerifSC","Songti SC",SimSun,serif' fontSize="18" fill="rgba(243,234,216,0.55)">{p.l}</text>
          </g>
        ))}
      </g>
    </svg>
  </div>
);

export const CineSystemScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const tilt = -9 + 9 * eze(f, 10, Math.max(80, durationInFrames - 10), 0, 1);
  return (
    <Shell scene={scene} tone="dawn" floorY={860} lightX={960} lightY={250} cam="pushIn" bloom={0.34} noteY={200} noteWidth={420}>
      <Mobile f={f} tilt={tilt} />
      <LightShaft x={960} y={120} w={640} h={700} color="255,220,170" opacity={0.08} blur={44} />
      <Puppet x={620} y={812} f={f} scale={0.98} mode="walk" phase={3} kind="man" accent="#6E5A32" rim="rgba(255,220,160,0.34)" />
      <Puppet x={930} y={812} f={f} scale={0.92} mode="walk" phase={41} kind="woman" accent="#8C4A2A" rim="rgba(255,220,160,0.34)" />
      <Puppet x={1230} y={812} f={f} scale={0.88} mode="walk" phase={77} kind="girl" accent="#2F4A52" rim="rgba(255,220,160,0.34)" />
      <PaperChair x={1450} y={900} s={0.78} empty rot={-5} />

      <PaperDust x={600} y={160} w={900} h={680} count={38} />
    </Shell>
  );
};

/* ================= 13 · 异化 ================= */
const PressMachine: React.FC<{ f: number }> = ({ f }) => {
  const pull = eze(f, 30, 110, 0, 1);
  const coin = eze(f, 70, 150, 0, 1);
  return (
    <div style={{ position: "absolute", left: 800, top: 284, width: 820, height: 590 }}>
      <svg width="100%" height="100%" viewBox="0 0 820 590" style={{ overflow: "visible" }}>
        {/* 底座 */}
        <rect x="110" y="490" width="600" height="66" fill="#0A0D0F" stroke="#1C262D" strokeWidth="3" />
        {/* 立柱 */}
        <rect x="166" y="150" width="28" height="340" fill="#0A0D0F" stroke="#1C262D" strokeWidth="2.5" />
        <rect x="626" y="150" width="28" height="340" fill="#0A0D0F" stroke="#1C262D" strokeWidth="2.5" />
        {/* 横梁 */}
        <rect x="140" y="128" width="540" height="32" fill="#11181C" stroke="#2A363D" strokeWidth="2.5" />
        {/* 大飞轮 */}
        <circle cx="410" cy="242" r="86" fill="#11181C" stroke="#2A363D" strokeWidth="4" />
        <g transform={`rotate(${f * 1.7} 410 242)`}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={410 - 78 * Math.cos((i * Math.PI) / 3)} y1={242 - 78 * Math.sin((i * Math.PI) / 3)} x2={410 + 78 * Math.cos((i * Math.PI) / 3)} y2={242 + 78 * Math.sin((i * Math.PI) / 3)} stroke="#2A363D" strokeWidth="5" />
          ))}
          <circle cx="410" cy="164" r="7" fill="#4A5A63" opacity="0.7" />
        </g>
        <circle cx="410" cy="242" r="14" fill="#2A363D" stroke="#4A5A63" strokeWidth="2" />
        {/* 螺旋压杆 */}
        <rect x="392" y="320" width="36" height="54" fill="#1A2227" stroke="#2A363D" strokeWidth="2" />
        <path d="M392 328 L428 338 M392 348 L428 358" stroke="#2A363D" strokeWidth="3" />
        {/* 压头 */}
        <g transform={`translate(0 ${Math.max(0, Math.sin(f / 18)) * 14})`}>
          <rect x="300" y="372" width="220" height="62" rx="4" fill="#0A0D0F" stroke="#2A363D" strokeWidth="3" />
          <rect x="300" y="372" width="220" height="5" fill="rgba(255,230,190,0.18)" />
        </g>
        {/* 纸张 */}
        <rect x="236" y="438" width="350" height="10" fill="#E8DCC4" opacity="0.86" />
        <rect x="262" y="424" width="300" height="10" fill="#E8DCC4" opacity="0.58" />
        {/* 左侧进纸台 */}
        <rect x="122" y="386" width="86" height="12" fill="#1A2227" transform="rotate(-16 165 392)" />
        <rect x="118" y="402" width="66" height="9" fill="#E8DCC4" opacity="0.65" transform="rotate(-16 151 406)" />
        {/* 右侧拉杆 */}
        <line x1="640" y1="180" x2={640 + 96 * pull} y2={180 - 70 * pull} stroke="#1C262D" strokeWidth="14" strokeLinecap="round" />
        <circle cx={640 + 96 * pull} cy={180 - 70 * pull} r="15" fill="#2A363D" stroke="#4A5A63" strokeWidth="2" />
        <line x1="640" y1="180" x2="640" y2="152" stroke="#2A363D" strokeWidth="8" />
        {/* 出币口 + 金币 */}
        <rect x="558" y="462" width="118" height="14" fill="#11181C" stroke="#2A363D" strokeWidth="2" />
        <rect x="548" y="476" width="140" height="10" fill="#0A0D0F" />
        {Array.from({ length: 9 }).map((_, i) => {
          const p = Math.max(0, Math.min(1, coin * 1.4 - i * 0.12));
          return <circle key={i} cx={566 + (i % 3) * 20} cy={492 + Math.floor(i / 3) * 18 + (1 - p) * -36} r="8.5" fill="#C9A45E" opacity={p * 0.9} stroke="#8A6A2E" strokeWidth="1.2" />;
        })}
        {/* 落地阴影 */}
        <ellipse cx="410" cy="560" rx="300" ry="18" fill="rgba(42,33,24,0.30)" filter="blur(8px)" />
      </svg>
    </div>
  );
};

export const CineAlienScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const quote = scene.big ?? "工人生产的财富越多，他就越贫穷。";
  return (
    <Shell scene={scene} tone="ivory" floorY={840} lightX={1420} lightY={260} cam="panL" bloom={0.14} noteY={800} contrast={1.10}>
      <PaperWindow x={1440} y={150} w={250} h={400} dawn moon />
      <PressMachine f={f} />
      <Puppet x={730} y={840} f={f} scale={1.02} mode="point" lean={-3} rim="rgba(42,33,24,0.22)" />
      <div style={{ position: "absolute", left: 100, top: 250, width: 520 }}>
        <div style={{ fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 22, letterSpacing: 6, color: "rgba(42,33,24,0.55)" }}>马克思 · 1844</div>
        <div style={{ marginTop: 18, fontFamily: '"STZhongsong","Songti SC",SimSun,serif', fontSize: 50, lineHeight: 1.45, letterSpacing: 2, color: "#2A2118" }}>{quote}</div>
        <div style={{ marginTop: 22, width: 220, height: 2, background: "rgba(138,74,22,0.55)" }} />
      </div>
      <div style={{ position: "absolute", left: 980, top: 190, fontFamily: '"STZhongsong","Songti SC",SimSun,serif', fontSize: 86, letterSpacing: 6, color: "rgba(42,33,24,0.16)" }}>异化</div>
      <PaperDust x={600} y={160} w={1100} h={660} count={30} color="#8A6A2E" />
    </Shell>
  );
};

/* ================= 14 · 说的就是你 ================= */
const Handbag: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 90 * s, height: 110 * s }}>
    <svg width="100%" height="100%" viewBox="0 0 90 110" style={{ overflow: "visible" }}>
      <path d="M18 34 L72 34 L80 104 L10 104 Z" fill="#070B0E" stroke="rgba(242,196,107,0.22)" strokeWidth="1.6" />
      <path d="M30 34 C30 10 60 10 60 34" fill="none" stroke="rgba(242,196,107,0.28)" strokeWidth="4" />
      <path d="M22 54 L70 54" stroke="rgba(242,196,107,0.12)" strokeWidth="1.4" />
    </svg>
  </div>
);

const StickyNote: React.FC = () => (
  <div style={{ position: "absolute", left: 470, top: 390, width: 148, height: 112, background: "linear-gradient(180deg,#E9D9AE,#D8C28E)", transform: "rotate(-4deg)", boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>
    <div style={{ margin: "16px 12px 0", fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 16, lineHeight: 1.4, color: "#4A3218" }}>今天你接孩子</div>
    <div style={{ position: "absolute", left: 14, right: 14, bottom: 20, height: 1, background: "rgba(74,50,24,0.28)" }} />
  </div>
);

export const CineYouScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const pause = eze(f, 10, 60, 0, 1);
  return (
    <Shell scene={scene} tone="coffee" floorY={820} lightX={1500} lightY={260} cam="panR" bloom={0.30}>
      <PaperDoor x={1240} bottom={820} w={300} h={590} open={0.34} beyond="hall" doorTone="coffee" />
      <PaperClock cx={332} cy={330} r={68} hour={11.67} minute={8} lit={false} face="" />
      <div style={{ position: "absolute", left: 112, top: 470 }}>
        <div style={{ fontFamily: '"JetBrains Mono",Consolas,monospace', fontSize: 96, letterSpacing: 2, color: PP.warm, textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>23:40</div>
        <div style={{ marginTop: 2, fontFamily: '"NotoSerifSC","Songti SC",SimSun,serif', fontSize: 22, letterSpacing: 4, color: "rgba(243,234,216,0.46)" }}>你刚到家</div>
      </div>
      <Puppet x={800 - pause * 10} y={792} f={f} scale={1.02} mode="carry" phase={17} lean={2} rim="rgba(255,220,160,0.34)" />
      <Handbag x={886} y={714} s={0.66} />
      <PaperChair x={1060} y={900} s={0.62} empty rot={-3} />
      <div style={{ position: "absolute", left: 1032, top: 760, width: 64, height: 74, border: "2px solid rgba(242,196,107,0.16)", borderRadius: 8, background: "#0A0E11" }}>
        <div style={{ position: "absolute", left: 24, top: -14, width: 18, height: 16, border: "2px solid rgba(242,196,107,0.20)", borderBottom: "none", borderRadius: "8px 8px 0 0" }} />
      </div>
      <StickyNote />
      <LightShaft x={1370} y={160} w={520} h={660} opacity={0.16} />
      <PaperDust x={420} y={180} w={1000} h={640} count={36} />
    </Shell>
  );
};

/* ================= 15 · 电车 ================= */
const StretchFigure: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <div style={{ position: "absolute", left: x - 100 * s, top: y - 400 * s, width: 200 * s, height: 400 * s, transform: `rotate(${Math.sin(f / 22) * 1.6}deg)`, transformOrigin: "50% 100%" }}>
    <svg width="100%" height="100%" viewBox="0 0 200 400" style={{ overflow: "visible" }}>
      <g fill="#020406">
        <circle cx="100" cy="56" r="20" />
        <path d="M92 74 L108 74 L114 100 L86 100 Z" />
        <path d="M84 94 C77 122 74 168 77 214 C79 252 81 284 83 306 L117 306 C119 284 121 252 123 214 C126 168 123 122 116 94 Z" />
        <path d="M84 102 C73 86 66 64 62 42 C60 34 68 30 72 38 C78 60 86 80 95 96 Z" />
        <path d="M116 102 C127 86 134 64 138 42 C140 34 132 30 128 38 C122 60 114 80 105 96 Z" />
        <path d="M91 300 L87 388" stroke="#020406" strokeWidth="21" strokeLinecap="round" />
        <path d="M109 300 L113 388" stroke="#020406" strokeWidth="21" strokeLinecap="round" />
      </g>
      <g fill="none" stroke="rgba(255,220,160,0.34)" strokeWidth="1.2">
        <circle cx="100" cy="56" r="20" />
        <path d="M84 102 C73 86 66 64 62 42" />
        <path d="M116 102 C127 86 134 64 138 42" />
        <path d="M84 94 C77 122 74 168 77 214" />
      </g>
    </svg>
  </div>
);

const FlyingBeetle: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <div style={{ position: "absolute", left: x - 110 * s, top: y - 80 * s, width: 220 * s, height: 160 * s, transform: `rotate(${rot}deg)` }}>
    <svg width="100%" height="100%" viewBox="0 0 220 160" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="fb-shell" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#141A1A" />
          <stop offset="60%" stopColor="#070B0B" />
          <stop offset="100%" stopColor="#020404" />
        </linearGradient>
      </defs>
      <path d="M96 76 C60 40 24 26 8 34 C22 58 54 82 92 92 Z" fill="rgba(250,240,215,0.48)" stroke="rgba(90,60,30,0.28)" strokeWidth="1" />
      <path d="M104 76 C130 42 166 26 186 34 C176 60 146 82 108 92 Z" fill="rgba(250,240,215,0.40)" stroke="rgba(90,60,30,0.24)" strokeWidth="1" />
      <path d="M96 78 C64 52 34 40 18 44 M104 78 C136 52 166 40 182 44" fill="none" stroke="rgba(90,60,30,0.18)" strokeWidth="1" />
      <ellipse cx="100" cy="94" rx="46" ry="24" fill="url(#fb-shell)" />
      <ellipse cx="136" cy="90" rx="16" ry="14" fill="#050808" />
      <path d="M62 94 C62 76 78 68 100 68 C122 68 138 76 138 94" fill="none" stroke="rgba(255,220,160,0.26)" strokeWidth="1.4" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${74 + i * 12} 108 C${64 + i * 14} 122 ${58 + i * 14} 134 ${58 + i * 14} 144`} stroke="#050808" strokeWidth="4" fill="none" strokeLinecap="round" />
      ))}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${112 + i * 12} 108 C${122 + i * 14} 122 ${128 + i * 14} 134 ${128 + i * 14} 144`} stroke="#050808" strokeWidth="4" fill="none" strokeLinecap="round" />
      ))}
      <path d="M150 86 C166 70 178 64 188 68" stroke="#050808" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  </div>
);


const Tram: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 840, height: 260 }}>
    <svg width="100%" height="100%" viewBox="0 0 840 260" style={{ overflow: "visible" }}>
      <rect x="0" y="40" width="840" height="170" rx="22" fill="#060A0D" stroke="rgba(255,220,160,0.28)" strokeWidth="2" />
      <rect x="0" y="40" width="840" height="8" fill="rgba(255,220,160,0.20)" />
      {Array.from({ length: 11 }).map((_, i) => (
        <rect key={i} x={36 + i * 72} y="76" width="50" height="62" rx="4" fill="rgba(255,214,150,0.55)" stroke="rgba(255,230,190,0.30)" strokeWidth="1.2" />
      ))}
      <rect x="790" y="70" width="38" height="74" rx="4" fill="rgba(255,214,150,0.65)" />
      <circle cx="809" cy="104" r="8" fill="#0A0806" opacity="0.7" />
      <path d="M797 132 C797 118 803 112 809 112 C815 112 821 118 821 132 Z" fill="#0A0806" opacity="0.7" />
      <circle cx="168" cy="222" r="26" fill="#020406" stroke="rgba(255,220,160,0.22)" strokeWidth="4" />
      <circle cx="660" cy="222" r="26" fill="#020406" stroke="rgba(255,220,160,0.22)" strokeWidth="4" />
      <path d="M360 40 L420 0 L480 40" fill="none" stroke="rgba(255,220,160,0.32)" strokeWidth="4" />
      <circle cx="806" cy="120" r="14" fill="#FFE9BE" />
      <circle cx="806" cy="120" r="46" fill="rgba(255,230,180,0.18)" filter="blur(8px)" />
    </svg>
  </div>
);

export const CineTramScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const move = eze(f, 0, Math.max(100, durationInFrames - 10), 0, 1);
  return (
    <Shell scene={scene} tone="sunrise" floorY={700} lightX={1480} lightY={420} cam="panL" bloom={0.40}>
      <div style={{ position: "absolute", left: 1390, top: 420, width: 170, height: 170, borderRadius: "50%", background: "radial-gradient(circle, #FFF4D6 0%, #FFD08A 38%, rgba(255,180,90,0.18) 66%, transparent 72%)", boxShadow: "0 0 120px 40px rgba(255,190,110,0.34)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d="M0 660 L180 620 L360 650 L560 600 L760 646 L980 612 L1200 650 L1420 610 L1640 648 L1920 618 L1920 1080 L0 1080 Z" fill="#0A0E12" opacity="0.9" />
        <path d="M0 700 L1920 700 L1920 1080 L0 1080 Z" fill="url(#tram-ground)" />
        <defs>
          <linearGradient id="tram-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1A1712" />
            <stop offset="100%" stopColor="#070504" />
          </linearGradient>
        </defs>
        <path d="M0 700 L1920 700" stroke="rgba(255,220,160,0.22)" strokeWidth="2" />
      </svg>
      <div style={{ position: "absolute", left: 1080 - move * 260 + 120, top: 748, width: 600, height: 22, borderRadius: "50%", background: "rgba(0,0,0,0.55)", filter: "blur(12px)" }} />
      <div style={{ position: "absolute", left: 1080 - move * 260 + 418, top: 300, width: 2, height: 220, background: "rgba(255,220,160,0.28)" }} />
      <Tram x={1080 - move * 260} y={520} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, height: 14, background: "#0A0806", boxShadow: "0 2px 2px rgba(255,220,160,0.14)" }} />
      <div style={{ position: "absolute", left: 300, top: 280, width: 4, height: 460, background: "rgba(10,8,6,0.85)" }} />
      <div style={{ position: "absolute", left: 302, top: 278, width: 2, height: 460, background: "rgba(255,220,160,0.22)" }} />

      <Puppet x={420} y={760} f={f} scale={0.74} mode="walk" phase={11} kind="man" accent="#6E5A32" rim="rgba(255,220,160,0.34)" />
      <Puppet x={505} y={760} f={f} scale={0.58} mode="walk" phase={37} kind="woman" accent="#8C4A2A" rim="rgba(255,220,160,0.30)" />
      <Puppet x={620} y={760} f={f} scale={0.80} mode="stretch" phase={6} kind="girl" accent="#2F4A52" rim="rgba(255,220,160,0.38)" />
      <div style={{ position: "absolute", left: 1500, top: 214, fontFamily: '"STZhongsong","Songti SC",SimSun,serif', fontSize: 196, lineHeight: 1, color: "rgba(255,220,160,0.13)" }}>活</div>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,190,110,0.16) 0%, transparent 46%, rgba(255,150,70,0.20) 100%)", mixBlendMode: "soft-light" }} />
      <PaperDust x={300} y={180} w={1500} h={600} count={52} color="#FFE2AC" />
      <div style={{ position: "absolute", left: 112, top: 220, fontFamily: '"JetBrains Mono",Consolas,monospace', fontSize: 30, letterSpacing: 5, color: "rgba(255,220,160,0.52)" }}>END · 1915</div>
    </Shell>
  );
};

const Coat: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 96 * s, height: 170 * s }}>
    <svg width="100%" height="100%" viewBox="0 0 96 170" style={{ overflow: "visible" }}>
      <path d="M30 8 C38 0 58 0 66 8 L86 34 L74 48 L66 38 L68 166 L28 166 L30 38 L22 48 L10 34 Z" fill="#2A2118" stroke="rgba(138,74,22,0.30)" strokeWidth="1.2" />
      <path d="M42 8 L48 34 L54 8" fill="none" stroke="rgba(200,170,120,0.30)" strokeWidth="2" />
      <path d="M48 36 L48 164" stroke="rgba(200,170,120,0.14)" strokeWidth="1" />
      <path d="M28 90 L22 140 M68 90 L74 140" stroke="rgba(20,14,10,0.55)" strokeWidth="2" />
    </svg>
  </div>
);

/* ================= 16 · 结尾 ================= */
export const CineEndScene: React.FC<{ scene: S }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fly = eze(f, 10, Math.max(70, durationInFrames - 6), 0, 1);
  const curtain = Math.sin(f / 26) * 8;
  return (
    <Shell scene={scene} tone="ivory" floorY={840} lightX={1400} lightY={250} cam="pullOut" bloom={0.16} noteY={200} contrast={1.12}>
      <PaperWindow x={1220} y={150} w={440} h={520} arch dawn moon />
      {/* 打开的窗扇 */}

      {/* 地毯 */}
      <div style={{ position: "absolute", left: 320, top: 790, width: 1360, height: 280, background: "radial-gradient(ellipse at 50% 26%, rgba(42,68,78,0.34) 0%, rgba(30,48,54,0.16) 46%, transparent 76%)" }} />
      <div style={{ position: "absolute", left: 470, top: 838, width: 1060, height: 2, background: "rgba(30,48,54,0.26)" }} />
      <div style={{ position: "absolute", left: 1180, top: 120, width: 700, height: 780, background: "radial-gradient(ellipse at 56% 30%, rgba(255,240,210,0.34) 0%, transparent 66%)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 470, top: 812, width: 1060, height: 230, background: "radial-gradient(ellipse at 50% 20%, rgba(60,40,20,0.20) 0%, rgba(60,40,20,0.08) 46%, transparent 74%)" }} />
      <div style={{ position: "absolute", left: 1180, top: 700, width: 520, height: 560, background: "radial-gradient(ellipse at 50% 30%, rgba(220,235,242,0.20) 0%, transparent 66%)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 1140, top: 826, width: 540, height: 220, background: "radial-gradient(ellipse at 30% 22%, rgba(90,60,30,0.16) 0%, transparent 72%)" }} />
      <PaperBed x={560} y={840} w={760} lit cream />
      {/* 深青毯子搭在脚边 */}
      <div style={{ position: "absolute", left: 790, top: 678, width: 330, height: 40, background: "linear-gradient(180deg,#2A444E 0%,#12242A 60%,#0A161A 100%)", borderRadius: "14px 14px 26px 20px", transform: "rotate(-1.2deg)", boxShadow: "0 8px 18px rgba(42,33,24,0.22)" }}>
        <div style={{ position: "absolute", left: 16, top: 6, width: 298, height: 2, background: "rgba(255,230,190,0.20)" }} />
        <div style={{ position: "absolute", left: 10, top: 40, width: 310, height: 52, background: "linear-gradient(180deg,#12242A,#081216)", borderRadius: "0 0 26px 20px", opacity: 0.95 }} />
        {[60, 150, 240].map((x, i) => <div key={i} style={{ position: "absolute", left: x, top: 44, width: 1.5, height: 46, background: "rgba(255,230,190,0.10)" }} />)}
      </div>
      {/* 枕头 */}
      <div style={{ position: "absolute", left: 1080, top: 686, width: 132, height: 52, background: "linear-gradient(180deg,#FFF6E2 0%,#E0C9A2 100%)", borderRadius: "18px 18px 14px 14px", boxShadow: "0 6px 14px rgba(60,40,20,0.16)", transform: "rotate(-2deg)" }}>
        <div style={{ position: "absolute", left: 18, top: 14, width: 94, height: 1.5, background: "rgba(150,110,70,0.30)" }} />
      </div>
      {/* 墙上的画 */}
      <div style={{ position: "absolute", left: 760, top: 270, width: 150, height: 104, border: "4px solid #8A6A44", background: "linear-gradient(180deg,#DCE7EA,#C9B08A)", boxShadow: "0 6px 18px rgba(60,40,20,0.18)" }}>
        <div style={{ position: "absolute", left: 12, top: 12, right: 12, bottom: 12, border: "1px solid rgba(60,40,20,0.16)" }} />
        <div style={{ position: "absolute", left: 16, top: 52, width: 118, height: 1.5, background: "rgba(60,40,20,0.30)" }} />
        <div style={{ position: "absolute", left: 30, top: 36, width: 30, height: 18, background: "rgba(60,40,20,0.14)", clipPath: "polygon(0% 100%, 35% 30%, 60% 70%, 80% 20%, 100% 100%)" }} />
      </div>
      {/* 脚边折好的毯子 */}
      <div style={{ position: "absolute", left: 900, top: 686, width: 372, height: 26, background: "linear-gradient(180deg,#20343A 0%,#0C1A1E 100%)", borderRadius: "8px 8px 18px 18px", transform: "rotate(-1.2deg)", boxShadow: "0 6px 18px rgba(42,33,24,0.25)" }}>
        <div style={{ position: "absolute", left: 0, top: 3, width: 372, height: 2, background: "rgba(255,230,190,0.18)" }} />
        <div style={{ position: "absolute", left: 10, top: 26, width: 340, height: 34, background: "linear-gradient(180deg,#16262C,#0A1418)", borderRadius: "0 0 26px 26px", opacity: 0.95 }} />
      </div>
      <PaperChair x={370} y={946} s={1.12} empty rot={2} />
      {/* 床头柜 + 灯 + 苹果（全片唯一的红） */}
      <div style={{ position: "absolute", left: 1340, top: 780, width: 150, height: 170 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 150, height: 10, background: "#2A2118" }} />
        <div style={{ position: "absolute", left: 8, top: 10, width: 6, height: 120, background: "#1A140E" }} />
        <div style={{ position: "absolute", left: 136, top: 10, width: 6, height: 120, background: "#1A140E" }} />
        <div style={{ position: "absolute", left: 8, top: 70, width: 134, height: 4, background: "rgba(138,74,22,0.20)" }} />

      </div>
      <Apple x={1452} y={770} s={0.36} />
      {/* 窗帘：被风吹起 */}
      <div style={{ position: "absolute", left: 1178, top: 152, width: 52, height: 372, background: "linear-gradient(180deg,rgba(245,235,211,0.92),rgba(206,184,148,0.62))", transform: `translateX(${-curtain}px) skewX(2.4deg)`, boxShadow: "10px 0 30px rgba(90,60,30,0.18)", borderRadius: "0 0 46% 10%" }}>
        {[16, 30, 44].map((x, i) => <div key={i} style={{ position: "absolute", left: x, top: 0, width: 1, height: "100%", background: "rgba(120,90,50,0.10)" }} />)}
      </div>

      <div style={{ position: "absolute", left: 1172, top: 470, width: 66, height: 9, background: "rgba(160,124,74,0.55)", borderRadius: 5 }} />
      <FlyingBeetle x={1540 + fly * 110} y={620 - fly * 180} s={0.86} rot={-12 - fly * 8} />
      <LightShaft x={1450} y={160} w={600} h={700} color="255,235,190" opacity={0.24} />
      <div style={{ position: "absolute", left: 108, top: 300 }}>
        <div style={{ fontFamily: '"STZhongsong","Songti SC",SimSun,serif', fontSize: 150, lineHeight: 1.1, letterSpacing: 8, color: "#2A2118" }}>还回去</div>
        <div style={{ marginTop: 16, width: 480, height: 3, background: "rgba(138,74,22,0.55)" }} />

      </div>
      <PaperDust x={400} y={140} w={1200} h={700} count={46} color="#C9A45E" />
    </Shell>
  );
};