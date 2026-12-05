import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, H, MONO, W } from "../theme";
import { BurstFX } from "../lib/ParticlesFX";
import { FinishFX, Silhouette, Solid3D } from "../lib/Spatial";

/* ============================================================
   本期画面语言：sketch —— 未完成的工程图纸
   近黑底 + 冷青灰图纸线 + 香槟金强调 + 珊瑚红危险标记
   所有主体都"差一笔没画完"：虚线、断口、未闭合的尺寸线
   ============================================================ */

const SK = {
  bg: "#05070A",
  line: "#8FA9B8",
  lineSoft: "rgba(143,169,184,0.42)",
  lineDim: "rgba(143,169,184,0.22)",
  gold: "#D8AE6E",
  goldL: "#F0D39C",
  goldD: "rgba(216,174,110,0.28)",
  red: "#D96B5A",
  cream: "#F2E9D8",
  dim: "#8C949B",
  teal: "#6FB3A8",
};

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const ap = (f: number, s: number, d = 14) => Math.max(0, Math.min(1, (f - s) / d));
const grow = (f: number, s: number, d = 20) => ease(ap(f, s, d));

const Mono: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({
  children,
  size = 17,
  color = SK.dim,
  style,
}) => (
  <div style={{ fontFamily: MONO, fontSize: size, letterSpacing: 2.2, color, ...style }}>{children}</div>
);

/** 图纸底：网格 + 光斑 + 四角 + 刻度 + 图签 */
const SketchBG: React.FC<{
  n?: string;
  title?: string;
  pools?: "tl" | "tr" | "bl" | "br" | "both";
  grid?: boolean;
}> = ({ n = "001", title = "UNATTAINABLE", pools = "both", grid = true }) => {
  const f = useCurrentFrame();
  const poolPos: Record<string, [number, number, string, number][]> = {
    tl: [[420, 240, "#6FB3A8", 0.13]],
    tr: [[1520, 250, "#D8AE6E", 0.12]],
    bl: [[380, 840, "#6FB3A8", 0.11]],
    br: [[1560, 820, "#D8AE6E", 0.13]],
    both: [
      [360, 230, "#6FB3A8", 0.12],
      [1600, 830, "#D8AE6E", 0.11],
    ],
  };
  return (
    <AbsoluteFill style={{ background: SK.bg }}>
      {/* 冷青 / 琥珀两团融合光，覆盖约三成画面 */}
      {poolPos[pools].map(([x, y, c, a], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - 620,
            top: y - 620,
            width: 1240,
            height: 1240,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${c} 0%, transparent 64%)`,
            opacity: a * (0.9 + 0.1 * Math.sin(f / 40 + i)),
            filter: "blur(6px)",
            mixBlendMode: "screen",
          }}
        />
      ))}
      {grid ? (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(rgba(143,169,184,0.9) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(143,169,184,0.9) 1px, transparent 1px)`,
            backgroundSize: "80px 80px",
            opacity: 0.055,
            maskImage: "radial-gradient(ellipse at 52% 46%, #000 26%, transparent 82%)",
            WebkitMaskImage: "radial-gradient(ellipse at 52% 46%, #000 26%, transparent 82%)",
          }}
        />
      ) : null}
      {/* 顶部刻度尺 */}
      <div style={{ position: "absolute", left: 150, top: 44, width: 1620, height: 14 }}>
        <div style={{ position: "absolute", left: 0, top: 12, width: 1620, height: 1, background: SK.lineDim }} />
        {Array.from({ length: 41 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: i * 40.5,
              top: i % 5 === 0 ? 2 : 7,
              width: 1,
              height: i % 5 === 0 ? 10 : 5,
              background: i % 5 === 0 ? SK.lineSoft : SK.lineDim,
            }}
          />
        ))}
        {[0, 400, 800, 1200, 1600].map((x, i) => (
          <div key={i} style={{ position: "absolute", left: x, top: -14, fontFamily: MONO, fontSize: 11, letterSpacing: 1.6, color: "rgba(143,169,184,0.5)" }}>
            {String(i * 100).padStart(3, "0")}
          </div>
        ))}
      </div>
      {/* 四角括线 */}
      {[
        [48, 76, 0, 0],
        [W - 48, 76, 1, 0],
        [48, H - 44, 0, 1],
        [W - 48, H - 44, 1, 1],
      ].map(([x, y, sx, sy], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 26,
            height: 26,
            borderLeft: sx ? "none" : `1px solid ${SK.lineSoft}`,
            borderRight: sx ? `1px solid ${SK.lineSoft}` : "none",
            borderTop: sy ? "none" : `1px solid ${SK.lineSoft}`,
            borderBottom: sy ? `1px solid ${SK.lineSoft}` : "none",
          }}
        />
      ))}
      {/* 左上图号 */}
      <div style={{ position: "absolute", left: 96, top: 82 }}>
        <Mono size={14} color={SK.gold}>DWG NO. {n} / REV A</Mono>
        <Mono size={11} color="rgba(143,169,184,0.55)" style={{ marginTop: 6 }}>
          SHEET 01 · SCALE 1:1 · 2026.11
        </Mono>
      </div>
      {/* 右上项目 */}
      <div style={{ position: "absolute", right: 96, top: 84, textAlign: "right" }}>
        <Mono size={13} color="rgba(143,169,184,0.78)">{title}</Mono>
        <Mono size={11} color="rgba(143,169,184,0.45)" style={{ marginTop: 6 }}>
          PROJECT: WHAT-IF / STATUS: OPEN
        </Mono>
      </div>
      {/* 右下角图签（不与左字幕重叠） */}
      <div style={{ position: "absolute", right: 64, top: 962, width: 262, border: `1px solid ${SK.lineDim}`, padding: "8px 12px", background: "rgba(5,7,10,0.55)" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <Mono size={9} color="rgba(143,169,184,0.6)">TITLE BLOCK</Mono>
          <Mono size={9} color={SK.gold}>SK-{n}</Mono>
        </div>
        <Mono size={9} color="rgba(143,169,184,0.45)" style={{ marginTop: 5 }}>
          DRAWN: ECHO / CHECKED: —
        </Mono>
        <Mono size={9} color="rgba(143,169,184,0.45)" style={{ marginTop: 2 }}>
          APPROVAL: PENDING
        </Mono>
      </div>
    </AbsoluteFill>
  );
};

/** 尺寸线：两端箭头 + 中间标签 */
const DimLine: React.FC<{
  x1: number; y1: number; x2: number; y2: number; label: string; p?: number; color?: string;
}> = ({ x1, y1, x2, y2, label, p = 1, color = SK.line }) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <div style={{ position: "absolute", left: x1, top: y1, width: len * p, height: 1, transformOrigin: "0 50%", transform: `rotate(${ang}deg)`, background: color }}>
      <div style={{ position: "absolute", left: -1, top: -4, width: 1, height: 9, background: color }} />
      <div style={{ position: "absolute", right: -1, top: -4, width: 1, height: 9, background: color }} />
      <div style={{ position: "absolute", left: len * p * 0.5 - 90, top: -30, width: 180, textAlign: "center", fontFamily: MONO, fontSize: 13, letterSpacing: 1.8, color }}>{label}</div>
    </div>
  );
};

/** 剖面斜线填充 */
const Hatch: React.FC<{ x: number; y: number; w: number; h: number; gap?: number; color?: string; opacity?: number; p?: number }> = ({
  x, y, w, h, gap = 12, color = SK.line, opacity = 0.5, p = 1,
}) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: w, height: h,
      backgroundImage: `repeating-linear-gradient(45deg, ${color} 0 1px, transparent 1px ${gap}px)`,
      opacity, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
    }}
  />
);

/** 断口矩形（虚线，末尾缺一段） */
const OpenRect: React.FC<{ x: number; y: number; w: number; h: number; color?: string; dash?: string; p?: number }> = ({
  x, y, w, h, color = SK.line, dash = "12 9", p = 1,
}) => (
  <svg width={w + 4} height={h + 4} style={{ position: "absolute", left: x - 2, top: y - 2, overflow: "visible" }}>
    <rect
      x={2} y={2} width={w} height={h} fill="none" stroke={color} strokeWidth={1.4}
      strokeDasharray={dash} strokeDashoffset={(1 - p) * (w + h) * 2}
    />
  </svg>
);

/* ---------------- 1. 题卡 ---------------- */
export const SketchTitleScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = grow(f, 12, 34);
  const stamp = ap(f, Math.floor(durationInFrames * 0.56), 6);
  const draft = "其实我一直没忘";
  const typed = Math.max(0, Math.min(draft.length, Math.floor((f - 56) / 6)));
  return (
    <AbsoluteFill>
      <SketchBG n="001" pools="both" />
      <div style={{ position: "absolute", left: 140, top: 258 }}>
        <Mono size={16} color={SK.gold}>PROJECT 001 — THE ONE WHO GOT AWAY</Mono>
        <div style={{ fontFamily: FONT, fontSize: 104, lineHeight: 1.14, letterSpacing: 8, color: SK.cream, marginTop: 26 }}>
          没在一起的人
        </div>
        <div style={{ fontFamily: FONT, fontSize: 148, lineHeight: 1.04, letterSpacing: 10, color: SK.gold, marginTop: 8, textShadow: "0 0 42px rgba(216,174,110,0.22)" }}>
          为什么最难忘
        </div>
        {/* 未画完的进度线 */}
        <div style={{ position: "relative", width: 700, height: 3, marginTop: 40, background: SK.lineDim }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 700 * 0.87 * p, height: 3, background: `linear-gradient(90deg, ${SK.lineSoft}, ${SK.gold})` }} />
          <div style={{ position: "absolute", left: 700 * 0.87 - 2, top: -7, width: 3, height: 17, background: SK.red, opacity: p > 0.95 ? 1 : 0 }} />
        </div>
        <div style={{ display: "flex", gap: 34, marginTop: 16 }}>
          <Mono size={13} color={SK.gold}>87% DRAWN</Mono>
          <Mono size={13} color={SK.red}>13% NEVER TESTED</Mono>
          <Mono size={13} color="rgba(143,169,184,0.55)">STATUS: UNVERIFIED</Mono>
        </div>
      </div>
      {/* 没发出去的消息：手机屏幕 */}
      <div style={{ position: "absolute", left: 1400, top: 160, width: 300, height: 560 }}>
        <OpenRect x={0} y={0} w={300} h={500} color="rgba(216,174,110,0.55)" dash="14 10" p={p} />
        <div style={{ position: "absolute", left: 24, top: 24, width: 252, height: 452, border: `1px solid rgba(143,169,184,0.42)`, background: "rgba(8,12,16,0.62)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", borderBottom: `1px solid ${SK.lineDim}` }}>
            <Mono size={11} color={SK.goldL}>TA</Mono>
            <Mono size={10} color="rgba(143,169,184,0.55)">3 年前</Mono>
          </div>
          <div style={{ position: "absolute", left: 14, top: 58, padding: "9px 12px", background: "rgba(143,169,184,0.13)", border: `1px solid ${SK.lineDim}`, fontFamily: FONT, fontSize: 18, color: SK.cream }}>最近怎么样？</div>
          <div style={{ position: "absolute", right: 14, top: 116, padding: "9px 12px", background: "rgba(216,174,110,0.15)", border: `1px solid ${SK.goldD}`, fontFamily: FONT, fontSize: 18, color: SK.goldL }}>还行。</div>
          <div style={{ position: "absolute", left: 14, top: 174, padding: "9px 12px", background: "rgba(143,169,184,0.13)", border: `1px solid ${SK.lineDim}`, fontFamily: FONT, fontSize: 18, color: SK.cream }}>那……</div>
          <div style={{ position: "absolute", left: 14, right: 14, top: 300, padding: "12px 13px", border: `1px dashed ${SK.red}`, fontFamily: FONT, fontSize: 18, color: "rgba(242,233,216,0.78)", lineHeight: 1.5 }}>{draft.slice(0, typed)}<span style={{ color: SK.red, opacity: f % 24 < 12 ? 1 : 0.2 }}>|</span></div>
          <div style={{ position: "absolute", left: 14, bottom: 14 }}>
            <Mono size={9} color={SK.red}>DRAFT / NOT SENT</Mono>
          </div>
        </div>
        <DimLine x1={0} y1={536} x2={300} y2={536} label="UNSENT / 3 Y" p={p} color={SK.lineSoft} />
        <div style={{ position: "absolute", left: 112, top: -26 }}>
          <Mono size={11} color="rgba(143,169,184,0.55)">FIG. 00 — THE DRAFT</Mono>
        </div>
      </div>
      {/* 未验收印章 */}
      <div style={{ position: "absolute", left: 1040, top: 690, transform: `rotate(-9deg) scale(${0.8 + stamp * 0.2})`, opacity: stamp }}>
        <div style={{ border: `4px solid ${SK.red}`, padding: "10px 24px", color: SK.red, fontFamily: FONT, fontSize: 54, letterSpacing: 10, opacity: 0.88 }}>未验收</div>
        <Mono size={11} color={SK.red} style={{ textAlign: "center", marginTop: 8 }}>NO ACCEPTANCE</Mono>
      </div>
      <BurstFX origin={[1760, 260]} start={64} variant="ring" count={1} color={SK.gold} speed={760} rings={2} size={1.2} />
      <BurstFX origin={[1760, 260]} start={64} variant="spark" count={48} color={SK.goldL} speed={680} life={1.2} gravity={140} size={1.4} />
      <FinishFX bloom={0.32} grade={[255, 196, 130, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 2. 钩子：一扇没打开的门 ---------------- */
export const SketchHookScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const panelP = grow(f, 10, 36);
  const glow = 0.38 + 0.10 * Math.sin(f / 20);
  const draft2 = "其实我一直没忘";
  const typed2 = Math.max(0, Math.min(draft2.length, Math.floor((f - 74) / 7)));
  const msgs: [string, "l" | "r", number][] = [
    ["最近怎么样？", "l", 0],
    ["还行。", "r", 1],
    ["那……", "l", 2],
    ["你要好好的。", "r", 3],
  ];
  return (
    <AbsoluteFill>
      <SketchBG n="002" pools="tr" />
      {/* 屏幕光打在人物身上 */}
      <div style={{ position: "absolute", left: 760, top: 240, width: 620, height: 620, borderRadius: "50%", background: "radial-gradient(circle, rgba(240,211,156,0.9) 0%, transparent 62%)", opacity: glow * 0.16, filter: "blur(30px)", mixBlendMode: "screen" }} />
      {/* 人物 */}
      <div style={{ position: "absolute", left: 0, top: 0, opacity: ap(f, 14, 22) }}>
        <Silhouette x={750} y={740} scale={0.80} rim={SK.goldL} rimStrength={0.95} breathe={Math.sin(f / 24)} />
      </div>
      {/* 聊天记录面板 */}
      <div style={{ position: "absolute", left: 1060, top: 190, width: 640, height: 630 }}>
        <OpenRect x={0} y={0} w={640} h={600} color="rgba(216,174,110,0.55)" dash="16 12" p={panelP} />
        <div style={{ position: "absolute", left: 24, top: 24, width: 592, height: 552, border: `1px solid rgba(143,169,184,0.38)`, background: "rgba(8,12,16,0.68)", opacity: ap(f, 22, 18) }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "16px 22px", borderBottom: `1px solid ${SK.lineDim}` }}>
            <div style={{ fontFamily: FONT, fontSize: 26, color: SK.goldL, letterSpacing: 2 }}>TA</div>
            <Mono size={12} color="rgba(143,169,184,0.55)">CHAT LOG / 3 年前</Mono>
          </div>
          {msgs.map(([text, side, i]) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: 92 + i * 74,
                left: side === "l" ? 26 : undefined,
                right: side === "r" ? 26 : undefined,
                padding: "12px 18px",
                background: side === "l" ? "rgba(143,169,184,0.13)" : "rgba(216,174,110,0.16)",
                border: `1px solid ${side === "l" ? SK.lineDim : SK.goldD}`,
                fontFamily: FONT,
                fontSize: 24,
                letterSpacing: 1,
                color: side === "l" ? SK.cream : SK.goldL,
                opacity: ap(f, 30 + i * 16, 10),
              }}
            >
              {text}
            </div>
          ))}
          {/* 未发送的那句 */}
          <div style={{ position: "absolute", left: 26, right: 26, top: 402, padding: "16px 20px", border: `1px dashed ${SK.red}`, fontFamily: FONT, fontSize: 26, letterSpacing: 1, color: "rgba(242,233,216,0.82)", opacity: ap(f, 66, 10) }}>
            {draft2.slice(0, typed2)}
            <span style={{ marginLeft: 4, color: SK.red, opacity: f % 24 < 12 ? 1 : 0.2 }}>|</span>
          </div>
          <div style={{ position: "absolute", left: 26, bottom: 20, display: "flex", gap: 30 }}>
            <Mono size={10} color={SK.red}>DRAFT / NEVER SENT</Mono>
            <Mono size={10} color="rgba(143,169,184,0.45)">LAST REPLY: 3 YEARS AGO</Mono>
          </div>
        </div>
        <DimLine x1={0} y1={636} x2={640} y2={636} label="0.00 m — NEVER REPLIED" p={grow(f, 58, 26)} color="rgba(143,169,184,0.72)" />
      </div>
      <div style={{ position: "absolute", left: 142, top: 252, width: 540 }}>
        <Mono size={14} color={SK.gold} style={{ opacity: ap(f, 8) }}>FIG. 01 — THE CHAT YOU STILL OPEN</Mono>
        <div style={{ fontFamily: FONT, fontSize: 44, lineHeight: 1.55, letterSpacing: 2, color: SK.cream, marginTop: 22, opacity: ap(f, 18, 18) }}>
          你翻的不是聊天记录，<br />是没走完的那条路。
        </div>
      </div>
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ---------------- 3. 蔡格尼克：关不上的进度条 ---------------- */
export const SketchZeigarnikScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const items = [
    ["01", "说完那句喜欢", 100, true],
    ["02", "回完那句晚安", 100, true],
    ["03", "见成那一面", 62, false],
    ["04", "去成那次旅行", 41, false],
    ["05", "删掉旧照片", 100, true],
  ] as const;
  return (
    <AbsoluteFill>
      <SketchBG n="003" pools="tl" />
      <div style={{ position: "absolute", left: 150, top: 200, width: 880 }}>
        <Mono size={14} color={SK.gold}>FIG. 02 — RELATIONSHIP LOG / UNFINISHED = OPEN</Mono>
        {items.map(([no, name, pct, done], i) => {
          const a = ap(f, 12 + i * 10, 12);
          const gp = grow(f, 18 + i * 10, 26);
          return (
            <div key={no} style={{ marginTop: 34, opacity: a }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
                  <span style={{ fontFamily: MONO, fontSize: 14, color: "rgba(143,169,184,0.5)" }}>{no}</span>
                  <span style={{ fontFamily: FONT, fontSize: 38, letterSpacing: 1.5, color: done ? SK.dim : SK.cream }}>{name}</span>
                </div>
                <span style={{ fontFamily: MONO, fontSize: 15, color: done ? "rgba(143,169,184,0.55)" : SK.red }}>{done ? "CLOSED" : "OPEN"}</span>
              </div>
              <div style={{ position: "relative", marginTop: 12, width: 880, height: 2, background: "rgba(143,169,184,0.16)" }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: 880 * (pct / 100) * gp, height: 2, background: done ? "rgba(143,169,184,0.55)" : SK.gold }} />
                {!done ? (
                  <>
                    <div style={{ position: "absolute", left: 880 * (pct / 100) - 3, top: -8, width: 3, height: 18, background: SK.red, opacity: gp > 0.9 ? 1 : 0 }} />
                    <div style={{ position: "absolute", left: 880 * (pct / 100) + 14, top: -3, width: 96, height: 1, background: SK.red, opacity: gp > 0.9 ? 0.8 : 0 }} />
                  </>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 1220, top: 238, width: 580 }}>
        <Mono size={14} color="rgba(143,169,184,0.62)">RECALL RATIO / ADULTS</Mono>
        <div style={{ fontFamily: MONO, fontSize: 216, fontWeight: 700, lineHeight: 1, color: SK.gold, letterSpacing: -4, marginTop: 18, opacity: ap(f, 26, 20) }}>
          {scene.big ?? "1.9×"}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 30, color: SK.dim, marginTop: 12, letterSpacing: 1, opacity: ap(f, 40) }}>中断任务 : 完成任务 的回忆比率</div>
        <div style={{ width: 560, height: 1, background: SK.lineDim, marginTop: 34 }} />
        <div style={{ marginTop: 18, fontFamily: MONO, fontSize: 13, letterSpacing: 1.8, color: "rgba(143,169,184,0.62)" }}>ZEIGARNIK / BERLIN / 1927</div>
        <div style={{ fontFamily: FONT, fontSize: 24, color: SK.dim, marginTop: 10, letterSpacing: 1 }}>成人 1.9× · 儿童 2.1×</div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 838, width: 1620, height: 1, background: "linear-gradient(90deg, rgba(216,174,110,0.5), rgba(143,169,184,0.16), transparent)" }} />
      <Mono size={14} color="rgba(143,169,184,0.6)" style={{ position: "absolute", left: 150, top: 856 }}>
        SOURCE: B. ZEIGARNIK, ÜBER DAS BEHALTEN VON ERLEDIGTEN UND UNERLEDIGTEN HANDLUNGEN, 1927
      </Mono>
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 4. 2025 翻案 ---------------- */
export const SketchRevisitScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = grow(f, 34, 18);
  return (
    <AbsoluteFill>
      <SketchBG n="004" pools="br" />
      <div style={{ position: "absolute", left: 150, top: 214 }}>
        <Mono size={14} color={SK.gold}>REVISION NOTICE / 2025</Mono>
        <div style={{ fontFamily: FONT, fontSize: 54, letterSpacing: 3, color: SK.cream, marginTop: 18 }}>2025 年，心理学翻了个案</div>
      </div>
      {/* 旧结论：被划掉 */}
      <div style={{ position: "absolute", left: 170, top: 400, width: 600, padding: "26px 30px", border: `1px solid ${SK.lineDim}` }}>
        <Mono size={12} color="rgba(143,169,184,0.55)">OLD CLAIM / 1927</Mono>
        <div style={{ fontFamily: MONO, fontSize: 96, color: "rgba(143,169,184,0.6)", marginTop: 6 }}>1.9×</div>
        <div style={{ fontFamily: FONT, fontSize: 26, color: "rgba(143,169,184,0.6)", marginTop: 2 }}>没在一起的人，记得更牢</div>
        <div style={{ position: "absolute", left: 20, top: 108, width: 560 * strike, height: 4, background: SK.red, transform: "rotate(-4deg)", opacity: 0.85 }} />
      </div>
      {/* 新结论 */}
      <div style={{ position: "absolute", left: 880, top: 372, width: 860 }}>
        <div style={{ fontFamily: MONO, fontSize: 150, fontWeight: 700, lineHeight: 1, color: SK.gold, letterSpacing: -4, opacity: ap(f, 42, 18) }}>59 项研究</div>
        <div style={{ fontFamily: FONT, fontSize: 34, color: SK.cream, marginTop: 10, letterSpacing: 1.5, opacity: ap(f, 50) }}>合并后：记忆优势不成立</div>
        <div style={{ marginTop: 30, display: "flex", gap: 46 }}>
          <div style={{ borderLeft: `2px solid ${SK.red}`, paddingLeft: 16 }}>
            <Mono size={13} color={SK.red}>MEMORY ADVANTAGE</Mono>
            <div style={{ fontFamily: MONO, fontSize: 54, color: SK.red, marginTop: 4 }}>≈ 0</div>
          </div>
          <div style={{ borderLeft: `2px solid ${SK.gold}`, paddingLeft: 16 }}>
            <Mono size={13} color={SK.gold}>RESUMPTION DRIVE</Mono>
            <div style={{ fontFamily: FONT, fontSize: 32, color: SK.goldL, marginTop: 12 }}>仍然稳健</div>
          </div>
        </div>
      </div>
      {/* 修订云线 */}
      <svg width={760} height={420} style={{ position: "absolute", left: 120, top: 330, opacity: 0.5 * ap(f, 58, 20) }}>
        <path d="M40 330 C10 250 30 170 90 130 C150 90 240 110 300 80 C380 40 470 70 540 50 C640 22 720 70 740 140 C760 210 720 280 700 350 C680 420 560 400 470 410 C360 422 250 400 160 412 C90 422 60 380 40 330 Z" fill="none" stroke={SK.red} strokeWidth={1.4} strokeDasharray="3 7" />
      </svg>
      <div style={{ position: "absolute", left: 150, top: 846, width: 1600, height: 1, background: "linear-gradient(90deg, rgba(216,174,110,0.5), rgba(143,169,184,0.16), transparent)" }} />
      <Mono size={13} color="rgba(143,169,184,0.6)" style={{ position: "absolute", left: 150, top: 792 }}>
        GHIBELLINI &amp; MEIER (2025) · HUMANITIES AND SOCIAL SCIENCES COMMUNICATIONS · 59 STUDIES · RECALL EFFECT ≈ 0
      </Mono>
      <FinishFX bloom={0.28} grade={[255, 196, 130, 0.06]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 5. 多巴胺：预期比得到更响 ---------------- */
export const SketchDopamineScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = grow(f, 14, 44);
  const peak = ap(f, 52, 10);
  return (
    <AbsoluteFill>
      <SketchBG n="005" pools="tr" />
      <div style={{ position: "absolute", left: 140, top: 168 }}>
        <Mono size={14} color={SK.gold}>FIG. 03 — DOPAMINE RESPONSE / SCHEMATIC</Mono>
        <div style={{ fontFamily: FONT, fontSize: 44, letterSpacing: 2, color: SK.cream, marginTop: 10 }}>暧昧期，比在一起更响</div>
      </div>
      {/* 示波器网格 */}
      <div style={{ position: "absolute", left: 140, top: 292, width: 1640, height: 420, border: `1px solid ${SK.lineDim}`, backgroundImage: "linear-gradient(rgba(143,169,184,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(143,169,184,0.10) 1px, transparent 1px)", backgroundSize: "80px 80px" }} />
      {/* 波形 */}
      <svg width={1640} height={420} viewBox="0 0 1640 420" style={{ position: "absolute", left: 140, top: 292, overflow: "visible" }}>
        <path d="M0 330 L210 330 L232 300 L250 330 L400 330 C470 330 500 96 560 94 C620 92 650 320 720 320 L880 320 L902 290 L920 320 L1180 320 L1202 280 L1220 320 L1640 320" fill="none" stroke={SK.teal} strokeWidth={2.4} strokeDasharray={2600} strokeDashoffset={(1 - draw) * 2600} />
        <line x1={560} y1={94} x2={560} y2={330} stroke={SK.gold} strokeWidth={1} strokeDasharray="4 6" opacity={0.5 * draw} />
        <line x1={920} y1={320} x2={920} y2={330} stroke={SK.line} strokeWidth={1} opacity={0.5 * draw} />
        <circle cx={560} cy={94} r={6} fill={SK.gold} opacity={peak} />
        <circle cx={920} cy={320} r={5} fill={SK.teal} opacity={peak} />
      </svg>
      {/* 三个阶段标注 */}
      <div style={{ position: "absolute", left: 250, top: 742 }}>
        <Mono size={13} color="rgba(143,169,184,0.62)">01 / CUE</Mono>
        <div style={{ fontFamily: FONT, fontSize: 26, color: SK.dim, marginTop: 6 }}>ta 发来消息</div>
      </div>
      <div style={{ position: "absolute", left: 560, top: 312, transform: "translateX(-50%)", textAlign: "center", opacity: peak }}>
        <Mono size={13} color={SK.gold}>02 / ANTICIPATION</Mono>
        <div style={{ fontFamily: FONT, fontSize: 30, color: SK.goldL, marginTop: 4 }}>见面前一晚</div>
      </div>
      <div style={{ position: "absolute", left: 920, top: 742, transform: "translateX(-50%)", textAlign: "center", opacity: peak }}>
        <Mono size={13} color={SK.teal}>03 / REWARD</Mono>
        <div style={{ fontFamily: FONT, fontSize: 26, color: SK.dim, marginTop: 6 }}>真的在一起</div>
      </div>
      <div style={{ position: "absolute", left: 1290, top: 322, width: 470 }}>
        <div style={{ borderLeft: `2px solid ${SK.gold}`, paddingLeft: 16 }}>
          <Mono size={12} color={SK.gold}>NUCLEUS ACCUMBENS</Mono>
          <div style={{ fontFamily: FONT, fontSize: 26, color: SK.cream, marginTop: 8, lineHeight: 1.5 }}>伏隔核在<br />「预期」阶段激活</div>
        </div>
        <Mono size={12} color="rgba(143,169,184,0.5)" style={{ marginTop: 22 }}>KNUTSON ET AL. 2001</Mono>
        <Mono size={12} color="rgba(143,169,184,0.5)" style={{ marginTop: 6 }}>SCHULTZ 1997 / PREDICTION ERROR</Mono>
      </div>
      <div style={{ position: "absolute", left: 140, top: 820, width: 1640, height: 1, background: "linear-gradient(90deg, rgba(216,174,110,0.55), rgba(143,169,184,0.16), transparent)" }} />
      <div style={{ display: "flex", gap: 54, position: "absolute", left: 140, top: 836 }}>
        <Mono size={15} color={SK.gold}>预期奖赏</Mono>
        <Mono size={15} color="rgba(143,169,184,0.6)">&gt;</Mono>
        <Mono size={15} color={SK.teal}>奖赏本身</Mono>
        <Mono size={15} color="rgba(143,169,184,0.45)" style={{ marginLeft: 26 }}>多巴胺是「想要」，不是「喜欢」 / BERRIDGE</Mono>
      </div>
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 6. 不确定性：50% 最上头 ---------------- */
export const SketchUncertaintyScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const bars = [
    { x: 400, h: 120, label: "0%", sub: "明确不喜欢", color: "rgba(143,169,184,0.35)" },
    { x: 880, h: 430, label: "50%", sub: "说不准", color: SK.gold },
    { x: 1360, h: 160, label: "100%", sub: "明确喜欢你", color: "rgba(143,169,184,0.45)" },
  ];
  return (
    <AbsoluteFill>
      <SketchBG n="006" pools="bl" />
      <div style={{ position: "absolute", left: 150, top: 190 }}>
        <Mono size={14} color={SK.gold}>FIG. 04 — UNCERTAINTY RESPONSE</Mono>
        <div style={{ fontFamily: FONT, fontSize: 48, letterSpacing: 3, color: SK.cream, marginTop: 10 }}>他到底喜不喜欢我？</div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 760, width: 1600, height: 1, background: SK.lineSoft }} />
      {Array.from({ length: 21 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 180 + i * 78, top: i % 5 === 0 ? 754 : 758, width: 1, height: i % 5 === 0 ? 12 : 6, background: i % 5 === 0 ? SK.lineSoft : SK.lineDim }} />
      ))}
      {bars.map((b, i) => {
        const g = grow(f, 18 + i * 12, 30);
        const h = b.h * g;
        return (
          <div key={b.label} style={{ position: "absolute", left: b.x, top: 760 - h, width: 120 }}>
            <div style={{ position: "absolute", left: 0, top: -50, width: 120, textAlign: "center", fontFamily: MONO, fontSize: 20, color: b.color, opacity: ap(f, 20 + i * 12) }}>{b.label}</div>
            <div style={{ width: 120, height: h, background: b.color, opacity: 0.82 }} />
            <div style={{ position: "absolute", left: 0, top: h + 12, width: 160, fontFamily: FONT, fontSize: 24, color: i === 1 ? SK.goldL : SK.dim, whiteSpace: "nowrap" }}>{b.sub}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 880, top: 330, width: 120, height: 1, background: SK.gold, opacity: ap(f, 48) }} />
      <div style={{ position: "absolute", left: 1010, top: 296, width: 520, opacity: ap(f, 48) }}>
        <Mono size={12} color={SK.gold}>MAX FIRING RATE</Mono>
        <div style={{ fontFamily: FONT, fontSize: 24, color: SK.cream, marginTop: 6 }}>奖励概率 50% 时，多巴胺反应最大</div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 842 }}>
        <Mono size={13} color="rgba(143,169,184,0.6)">FIORILLO, TOBLER &amp; SCHULTZ · SCIENCE · 2003 · SCHEMATIC</Mono>
      </div>
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 7. 得到之后才开始扣分 ---------------- */
export const SketchCompareScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: [string, number][] = [
    ["脾气", 0.9],
    ["谁洗碗", 0.75],
    ["回消息慢", 0.85],
    ["没话聊", 0.65],
  ];
  return (
    <AbsoluteFill>
      <SketchBG n="007" pools="both" />
      <div style={{ position: "absolute", left: 140, top: 170 }}>
        <Mono size={14} color={SK.gold}>FIG. 05 — SECTION A / SECTION B</Mono>
        <div style={{ fontFamily: FONT, fontSize: 46, letterSpacing: 2, color: SK.cream, marginTop: 10 }}>在一起之后，才开始扣分</div>
      </div>
      {/* 左栏：已得到 */}
      <div style={{ position: "absolute", left: 150, top: 300, width: 760 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <div style={{ fontFamily: FONT, fontSize: 38, color: SK.cream, letterSpacing: 2 }}>已经在一起</div>
          <Mono size={13} color="rgba(143,169,184,0.55)">SECTION A-A</Mono>
        </div>
        <div style={{ position: "relative", marginTop: 18, width: 760, height: 330, border: `1px solid ${SK.lineSoft}` }}>
          <Hatch x={0} y={0} w={760} h={330} gap={16} color={SK.line} opacity={0.16} p={grow(f, 18, 30)} />
          {rows.map(([name, v], i) => (
            <div key={name} style={{ position: "absolute", left: 22, top: 34 + i * 74, display: "flex", alignItems: "center", gap: 18, opacity: ap(f, 24 + i * 8), background: "rgba(5,7,10,0.86)", padding: "4px 12px" }}>
              <div style={{ width: 18, height: 18, border: `1px solid ${SK.lineSoft}` }} />
              <div style={{ fontFamily: FONT, fontSize: 30, color: SK.cream, letterSpacing: 1 }}>{name}</div>
              <div style={{ width: 300 * v * grow(f, 26 + i * 8, 20), height: 2, background: "rgba(143,169,184,0.45)" }} />
            </div>
          ))}
        </div>
      </div>
      {/* 中间现实检验线 */}
      <div style={{ position: "absolute", left: 952, top: 296, width: 1, height: 380, background: `repeating-linear-gradient(180deg, ${SK.gold} 0 8px, transparent 8px 18px)` }} />
      <div style={{ position: "absolute", left: 888, top: 694, width: 130, textAlign: "center" }}>
        <Mono size={11} color={SK.gold}>REALITY</Mono>
        <Mono size={11} color={SK.gold} style={{ marginTop: 4 }}>CHECK</Mono>
      </div>
      {/* 右栏：未得到 */}
      <div style={{ position: "absolute", left: 1030, top: 300, width: 740 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <div style={{ fontFamily: FONT, fontSize: 38, color: SK.gold, letterSpacing: 2 }}>还没在一起</div>
          <Mono size={13} color="rgba(143,169,184,0.55)">SECTION B-B</Mono>
        </div>
        <div style={{ position: "relative", marginTop: 18, width: 740, height: 330, border: `1px dashed ${SK.goldD}`, background: "rgba(216,174,110,0.025)" }}>
          <div style={{ position: "absolute", left: "50%", top: "44%", transform: "translate(-50%,-50%)", fontFamily: FONT, fontSize: 170, color: "rgba(216,174,110,0.30)" }}>?</div>
          <div style={{ position: "absolute", left: 0, top: 268, width: 740, textAlign: "center", fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: "rgba(216,174,110,0.65)" }}>NO DATA / 从未相处过</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 820, width: 1620, height: 1, background: "linear-gradient(90deg, rgba(216,174,110,0.5), rgba(143,169,184,0.16), transparent)" }} />
      <Mono size={13} color="rgba(143,169,184,0.58)" style={{ position: "absolute", left: 150, top: 838 }}>
        SCHEMATIC / 没在一起的那一侧，没有脾气、家务、沉默与厌倦 —— 因为从未一起生活过
      </Mono>
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 8. 想象不需要承重 ---------------- */
export const SketchBuildScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = grow(f, 12, 40);
  const leads: [string, number, number, number, number][] = [
    ["吵架 / 未发生", 470, 250, 900, 190],
    ["磨合 / 未发生", 620, 380, 930, 380],
    ["平淡 / 未发生", 560, 500, 900, 560],
  ];
  return (
    <AbsoluteFill>
      <SketchBG n="008" pools="tr" />
      <div style={{ position: "absolute", left: 150, top: 170 }}>
        <Mono size={14} color={SK.gold}>FIG. 06 — ELEVATION / IMAGINED</Mono>
        <div style={{ fontFamily: FONT, fontSize: 44, letterSpacing: 2, color: SK.cream, marginTop: 10 }}>想象里的你们，不需要承重</div>
      </div>
      {/* 建筑立面：左半实线，右半虚线 */}
      <svg width={900} height={560} viewBox="0 0 900 560" style={{ position: "absolute", left: 230, top: 270, overflow: "visible" }}>
        <g stroke={SK.gold} strokeWidth={2} fill="none" opacity={0.95}>
          <path d="M60 520 L60 250 L210 90 L360 250 L360 520" strokeDasharray={1500} strokeDashoffset={(1 - draw) * 1500} />
          <path d="M360 520 L360 250 L510 90 L660 250 L660 520" strokeDasharray={1500} strokeDashoffset={(1 - draw) * 1500} opacity={0.55} />
          <path d="M60 520 L660 520" strokeWidth={1.4} opacity={0.6} />
        </g>
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={100 + c * 80}
              y={310 + r * 62}
              width={54}
              height={40}
              fill="none"
              stroke={SK.lineSoft}
              strokeWidth={1.2}
              opacity={0.75}
            />
          )),
        )}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`r-${r}-${c}`}
              x={400 + c * 80}
              y={310 + r * 62}
              width={54}
              height={40}
              fill="none"
              stroke={SK.goldD}
              strokeWidth={1.2}
              strokeDasharray="8 7"
              opacity={0.6}
            />
          )),
        )}
        <line x1={360} y1={60} x2={360} y2={540} stroke={SK.red} strokeWidth={1.2} strokeDasharray="16 6 3 6" opacity={0.75} />
        <text x={372} y={80} fontFamily={MONO} fontSize={12} fill={SK.red} letterSpacing={2}>SECTION C</text>
      </svg>
      {/* 三条引线 */}
      {leads.map(([label, x1, y1, x2, y2], i) => {
        const a = ap(f, 44 + i * 10, 16);
        const len = Math.hypot(x2 - x1, y2 - y1);
        const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
        return (
          <div key={label} style={{ opacity: a }}>
            <div style={{ position: "absolute", left: x1, top: y1, width: len, height: 1, background: `repeating-linear-gradient(90deg, ${SK.lineSoft} 0 6px, transparent 6px 12px)`, transformOrigin: "0 50%", transform: `rotate(${ang}deg)` }} />
            <div style={{ position: "absolute", left: x2, top: y2 - 14 }}>
              <Mono size={15} color={SK.lineSoft}>{label}</Mono>
            </div>
          </div>
        );
      })}
      {/* 3D 图注 */}
      <div style={{ position: "absolute", left: 1450, top: 760, opacity: ap(f, 62, 22) }}>
        <Solid3D text="PERFECT" size={54} depth={9} rotY={-16} rotX={4} />
        <Mono size={11} color="rgba(143,169,184,0.5)" style={{ marginTop: 8 }}>UNBUILT VERSION / 3D NOTE</Mono>
      </div>
      <div style={{ position: "absolute", left: 150, top: 842 }}>
        <Mono size={13} color="rgba(143,169,184,0.58)">FIG. 06 — 一半是实线，一半是虚线：没一起生活过的那半，不需要承担重量</Mono>
      </div>
      <BurstFX origin={[670, 790]} start={72} variant="dust" count={28} color={SK.lineSoft} speed={120} life={1.6} gravity={16} size={1.1} />
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 9. 遗憾：没做的那件事更久 ---------------- */
export const SketchRegretScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const shortP = grow(f, 20, 26);
  const longP = grow(f, 46, 30);
  return (
    <AbsoluteFill>
      <SketchBG n="009" pools="bl" />
      <div style={{ position: "absolute", left: 150, top: 180 }}>
        <Mono size={14} color={SK.gold}>FIG. 07 — REGRET OVER TIME</Mono>
        <div style={{ fontFamily: FONT, fontSize: 46, letterSpacing: 2, color: SK.cream, marginTop: 10 }}>没表白的那次，留得更久</div>
      </div>
      {/* 时间方向 */}
      <div style={{ position: "absolute", left: 150, top: 310, width: 70 }}>
        <Mono size={13} color="rgba(143,169,184,0.6)">短期</Mono>
        <div style={{ width: 1, height: 330, marginTop: 12, marginLeft: 12, background: `repeating-linear-gradient(180deg, ${SK.lineSoft} 0 7px, transparent 7px 15px)` }} />
        <Mono size={13} color="rgba(143,169,184,0.6)" style={{ marginTop: 12 }}>长期</Mono>
      </div>
      {/* 短期条 */}
      <div style={{ position: "absolute", left: 300, top: 330, width: 1420 }}>
        <Mono size={13} color="rgba(143,169,184,0.62)">SHORT TERM / 更后悔「说错话」</Mono>
        <div style={{ display: "flex", marginTop: 10, height: 76, width: 1420 * shortP }}>
          <div style={{ width: "70%", background: SK.red, opacity: 0.78, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 28, color: "#1A0E0C", letterSpacing: 2 }}>说错话 70%</div>
          <div style={{ width: "30%", background: "rgba(143,169,184,0.22)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 26, color: SK.dim, letterSpacing: 2 }}>没说 30%</div>
        </div>
      </div>
      {/* 长期条 */}
      <div style={{ position: "absolute", left: 300, top: 520, width: 1420 }}>
        <Mono size={13} color={SK.gold}>LONG TERM / 更后悔「没说」</Mono>
        <div style={{ display: "flex", marginTop: 10, height: 76, width: 1420 * longP }}>
          <div style={{ width: "63%", background: SK.gold, opacity: 0.85, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 28, color: "#1A1308", letterSpacing: 2 }}>没说 63%</div>
          <div style={{ width: "37%", background: "rgba(143,169,184,0.22)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 26, color: SK.dim, letterSpacing: 2 }}>说错话 37%</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 300, top: 660, width: 1420 }}>
        <Mono size={12} color="rgba(143,169,184,0.5)">63% = 被问「长期看谁更后悔」时，预测「没说」一方会后悔的被试比例 / GILOVICH &amp; MEDVEC, 1995</Mono>
      </div>
      <div style={{ position: "absolute", left: 300, top: 700, width: 1420, height: 1, background: SK.lineDim }} />
      <div style={{ position: "absolute", left: 300, top: 730, width: 1420, height: 100, border: `1px dashed ${SK.lineDim}`, display: "flex", alignItems: "center", paddingLeft: 24 }}>
        <div style={{ fontFamily: FONT, fontSize: 28, color: SK.dim, letterSpacing: 1 }}>「没说出口」没有结局，所以一直在被重算。</div>
      </div>
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 10. 损失厌恶：错过比得到更疼 ---------------- */
export const SketchLossScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const g = grow(f, 18, 34);
  return (
    <AbsoluteFill>
      <SketchBG n="010" pools="br" />
      <div style={{ position: "absolute", left: 150, top: 180 }}>
        <Mono size={14} color={SK.gold}>FIG. 08 — GAIN / LOSS ASYMMETRY</Mono>
        <div style={{ fontFamily: FONT, fontSize: 46, letterSpacing: 2, color: SK.cream, marginTop: 10 }}>错过一个人，比爱错更疼</div>
      </div>
      {/* 中轴 */}
      <div style={{ position: "absolute", left: 960, top: 330, width: 1, height: 340, background: SK.lineSoft }} />
      <div style={{ position: "absolute", left: 960, top: 520, width: 800, height: 1, background: SK.lineDim }} />
      {/* 得到：+100 短条 */}
      <div style={{ position: "absolute", left: 960, top: 470, width: 320 * g, height: 100, background: "rgba(216,174,110,0.20)", border: `1px solid ${SK.gold}` }} />
      <div style={{ position: "absolute", left: 960 + 320 * g + 18, top: 500, fontFamily: MONO, fontSize: 20, color: SK.gold, opacity: ap(f, 40) }}>+100 / 在一起</div>
      {/* 错过：-225 长条 */}
      <div style={{ position: "absolute", left: 960 - 720 * g, top: 470, width: 720 * g, height: 100, background: "rgba(217,107,90,0.22)", border: `1px solid ${SK.red}` }} />
      <div style={{ position: "absolute", left: 240, top: 438, fontFamily: MONO, fontSize: 20, color: SK.red, opacity: ap(f, 44) }}>-225 / 错过 ta（示意）</div>
      {/* 刻度 */}
      {[0, 100, 200].map((d, i) => (
        <div key={i} style={{ position: "absolute", left: 960 - d * 3.2, top: 526, width: 1, height: 14, background: SK.lineDim }}>
          <div style={{ position: "absolute", left: -20, top: 18, width: 44, textAlign: "center", fontFamily: MONO, fontSize: 11, color: "rgba(143,169,184,0.5)" }}>{-d}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 960, top: 470, width: 1, height: 100, background: SK.cream }} />
      {/* λ 标注 */}
      <div style={{ position: "absolute", left: 220, top: 630, width: 560 }}>
        <div style={{ fontFamily: MONO, fontSize: 92, fontWeight: 700, color: SK.red, lineHeight: 1 }}>λ ≈ 2.25</div>
        <div style={{ fontFamily: FONT, fontSize: 25, color: SK.dim, marginTop: 8, letterSpacing: 1 }}>同样 100 点，失去的痛约是得到的 2.25 倍</div>
      </div>
      <div style={{ position: "absolute", left: 900, top: 700, width: 760 }}>
        <Mono size={12} color="rgba(143,169,184,0.55)">TVERSKY &amp; KAHNEMAN, 1992 / λ 为估计值，后续元分析提示情境依赖</Mono>
        <div style={{ fontFamily: FONT, fontSize: 24, color: SK.dim, marginTop: 14, lineHeight: 1.6 }}>「可能错过 ta」没有被封顶，<br />所以它比「已经在一起」更重。</div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 846, width: 1620, height: 1, background: "linear-gradient(90deg, rgba(216,174,110,0.5), rgba(143,169,184,0.16), transparent)" }} />
            <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 11. 越拦越想要：复制失败 ---------------- */
export const SketchRomeoScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = grow(f, 14, 40);
  const stamp = ap(f, 60, 5);
  return (
    <AbsoluteFill>
      <SketchBG n="011" pools="tl" />
      <div style={{ position: "absolute", left: 150, top: 180 }}>
        <Mono size={14} color={SK.gold}>FIG. 09 — PARENTAL INTERFERENCE / 1972</Mono>
        <div style={{ fontFamily: FONT, fontSize: 44, letterSpacing: 2, color: SK.cream, marginTop: 10 }}>越难在一起，越想要？</div>
      </div>
      <svg width={980} height={460} viewBox="0 0 980 460" style={{ position: "absolute", left: 170, top: 330, overflow: "visible" }}>
        <line x1={40} y1={400} x2={940} y2={400} stroke={SK.lineSoft} strokeWidth={1} />
        <line x1={40} y1={40} x2={40} y2={400} stroke={SK.lineSoft} strokeWidth={1} />
        <path d="M40 380 C220 370 360 330 500 260 C640 190 760 120 920 70" fill="none" stroke={SK.gold} strokeWidth={2.6} strokeDasharray={1200} strokeDashoffset={(1 - draw) * 1200} />
        {[160, 300, 440, 580, 720, 860].map((x, i) => {
          const y = 380 - Math.pow((x - 40) / 880, 1.35) * 310;
          return <circle key={i} cx={x} cy={y} r={5} fill={SK.gold} opacity={ap(f, 30 + i * 6)} />;
        })}
        <text x={60} y={430} fontFamily={MONO} fontSize={12} fill="rgba(143,169,184,0.6)" letterSpacing={2}>父母干涉 →</text>
        <text x={48} y={32} fontFamily={MONO} fontSize={12} fill="rgba(143,169,184,0.6)" letterSpacing={2}>爱情强度 ↑</text>
      </svg>
      <div style={{ position: "absolute", left: 180, top: 782, width: 960 }}>
        <Mono size={12} color="rgba(143,169,184,0.55)">DRISCOLL, DAVIS &amp; LIPETZ · 140 COUPLES · 1972</Mono>
      </div>
      {/* 复制失败印章 */}
      <div style={{ position: "absolute", left: 1080, top: 360, transform: `rotate(-11deg) scale(${0.86 + stamp * 0.14})`, opacity: stamp }}>
        <div style={{ border: `5px double ${SK.red}`, padding: "16px 34px", color: SK.red }}>
          <div style={{ fontFamily: FONT, fontSize: 62, letterSpacing: 10 }}>复制失败</div>
          <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: 3, marginTop: 8, textAlign: "center" }}>REPLICATION FAILED</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 1100, top: 560, width: 660, opacity: ap(f, 70, 16) }}>
        <div style={{ width: 1, height: 70, background: SK.red, opacity: 0.6 }} />
        <div style={{ fontFamily: FONT, fontSize: 27, color: SK.dim, marginTop: 16, lineHeight: 1.65 }}>后续复制研究没有找到这个效应。<br />「越难越爱」是一句好听的假设，不是结论。</div>
        <Mono size={12} color="rgba(143,169,184,0.5)" style={{ marginTop: 16 }}>FORRT REPLICATION ATLAS / REPLICATED: FAILED</Mono>
      </div>
      <FinishFX bloom={0.28} grade={[255, 196, 130, 0.06]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 12. 回忆替你把图修了 ---------------- */
export const SketchMemoryScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = grow(f, 14, 42);
  return (
    <AbsoluteFill>
      <SketchBG n="012" pools="br" />
      <div style={{ position: "absolute", left: 150, top: 176 }}>
        <Mono size={14} color={SK.gold}>FIG. 10 — MEMORY OVER TIME</Mono>
        <div style={{ fontFamily: FONT, fontSize: 44, letterSpacing: 2, color: SK.cream, marginTop: 10 }}>回忆会替 ta 修图</div>
      </div>
      <svg width={1500} height={480} viewBox="0 0 1500 480" style={{ position: "absolute", left: 190, top: 310, overflow: "visible" }}>
        {/* 坐标 */}
        <line x1={40} y1={420} x2={1460} y2={420} stroke={SK.lineSoft} strokeWidth={1} />
        <line x1={40} y1={40} x2={40} y2={420} stroke={SK.lineSoft} strokeWidth={1} />
        {[0, 2, 4, 6, 8, 10].map((yr, i) => (
          <g key={yr}>
            <line x1={40 + i * 284} y1={420} x2={40 + i * 284} y2={428} stroke={SK.lineSoft} />
            <text x={40 + i * 284} y={456} textAnchor="middle" fontFamily={MONO} fontSize={12} fill="rgba(143,169,184,0.55)">{yr}y</text>
          </g>
        ))}
        {/* 痛苦：快速衰减 */}
        <path d="M40 90 C180 96 260 250 380 320 C520 390 700 404 1460 410" fill="none" stroke={SK.red} strokeWidth={2.4} strokeDasharray={1900} strokeDashoffset={(1 - draw) * 1900} opacity={0.9} />
        {/* 美好：缓慢保留 */}
        <path d="M40 300 C260 292 420 250 640 200 C900 145 1180 118 1460 110" fill="none" stroke={SK.gold} strokeWidth={2.6} strokeDasharray={1900} strokeDashoffset={(1 - draw) * 1900} />
        {/* 交叉点 */}
        <line x1={420} y1={90} x2={420} y2={420} stroke={SK.goldL} strokeWidth={1} strokeDasharray="5 7" opacity={0.55 * draw} />
        <circle cx={420} cy={288} r={7} fill={SK.goldL} opacity={draw} />
        <text x={440} y={160} fontFamily={FONT} fontSize={24} fill={SK.goldL} opacity={draw}>从这里开始，只剩好的</text>
        <text x={900} y={340} fontFamily={FONT} fontSize={24} fill={SK.red} opacity={draw}>忘了为什么分开</text>
        <text x={1060} y={96} fontFamily={FONT} fontSize={24} fill={SK.gold} opacity={draw}>只记得好的</text>
      </svg>
      <div style={{ position: "absolute", left: 190, top: 800, width: 1500, display: "flex", justifyContent: "space-between" }}>
        <Mono size={13} color="rgba(143,169,184,0.55)">PEAK-END RULE · 峰终定律 / KAHNEMAN 1993</Mono>
        <Mono size={13} color="rgba(143,169,184,0.55)">MEMORY IS RECONSTRUCTION, NOT RECORDING</Mono>
      </div>
      <div style={{ position: "absolute", left: 190, top: 838, width: 1500, height: 1, background: "linear-gradient(90deg, rgba(216,174,110,0.5), rgba(143,169,184,0.16), transparent)" }} />
      <Mono size={13} color="rgba(143,169,184,0.58)" style={{ position: "absolute", left: 190, top: 852 }}>
        SCHEMATIC / 两条曲线为示意：情绪强度随时间的变化，不是某单项研究的原始数据
      </Mono>
      <BurstFX origin={[240, 610]} start={28} variant="comet" count={14} color={SK.goldL} speed={300} angle={4} spread={0.22} life={2.2} gravity={0} size={1.2} />
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 13. 白月光 ---------------- */
export const SketchMoonScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = grow(f, 14, 38);
  return (
    <AbsoluteFill>
      <SketchBG n="013" pools="tr" />
      <div style={{ position: "absolute", left: 150, top: 176 }}>
        <Mono size={14} color={SK.gold}>FIG. 11 — THE WHITE MOONLIGHT</Mono>
      </div>
      {/* 月亮工程图 */}
      <div style={{ position: "absolute", left: 1100, top: 210, width: 560, height: 540 }}>
        <svg width={560} height={540} viewBox="0 0 560 540" style={{ overflow: "visible" }}>
          <circle cx={280} cy={250} r={190} fill="rgba(216,174,110,0.035)" stroke={SK.gold} strokeWidth={1.6} strokeDasharray={1310} strokeDashoffset={(1 - draw) * 1310} />
          <circle cx={280} cy={250} r={190} fill="none" stroke="rgba(216,174,110,0.5)" strokeWidth={6} strokeDasharray="1500" strokeDashoffset={(1 - draw) * 1500} opacity={0.12} />
          {/* 未闭合的内圈：差最后一段 */}
          <circle cx={280} cy={250} r={146} fill="none" stroke={SK.goldL} strokeWidth={1} strokeDasharray={`${2 * Math.PI * 146 * 0.82} ${2 * Math.PI * 146}`} opacity={0.65 * draw} />
          {/* 环形山 */}
          {[
            [222, 186, 26],
            [340, 220, 18],
            [250, 316, 34],
            [324, 326, 14],
            [300, 150, 10],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke="rgba(143,169,184,0.5)" strokeWidth={1} strokeDasharray="4 6" opacity={0.8 * ap(f, 30 + i * 6)} />
          ))}
          {/* 剖面填充 */}
          <path d="M280 250 L280 438 A188 188 0 0 1 190 420 Z" fill="url(#moonHatch)" opacity={0.5 * draw} />
          <defs>
            <pattern id="moonHatch" width="12" height="12" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="12" stroke={SK.gold} strokeWidth="1" opacity="0.5" />
            </pattern>
          </defs>
          {/* 尺寸线 */}
          <line x1={90} y1={490} x2={470} y2={490} stroke={SK.lineSoft} strokeWidth={1} />
          <line x1={90} y1={482} x2={90} y2={498} stroke={SK.lineSoft} strokeWidth={1} />
          <line x1={470} y1={482} x2={470} y2={498} stroke={SK.lineSoft} strokeWidth={1} />
          <text x={280} y={516} textAnchor="middle" fontFamily={MONO} fontSize={12} fill="rgba(143,169,184,0.65)" letterSpacing={2}>D = 380 / UNREACHABLE</text>
        </svg>
        <div style={{ position: "absolute", left: 0, top: 8 }}>
          <Mono size={11} color="rgba(143,169,184,0.5)">ELEVATION / LUNAR</Mono>
        </div>
      </div>
      {/* 引文 */}
      <div style={{ position: "absolute", left: 150, top: 262, width: 850 }}>
        <div style={{ fontFamily: FONT, fontSize: 40, lineHeight: 1.85, letterSpacing: 1.5, color: SK.cream, opacity: ap(f, 20, 18) }}>
          「娶了红玫瑰，久而久之，<br />
          红的变了墙上的一抹蚊子血，<br />
          白的还是『床前明月光』。」
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 26, opacity: ap(f, 44, 16) }}>
          <div style={{ width: 60, height: 1, background: SK.gold }} />
          <Mono size={14} color={SK.gold}>张爱玲《红玫瑰与白玫瑰》· 1944</Mono>
        </div>
        <div style={{ marginTop: 22, fontFamily: FONT, fontSize: 24, color: SK.dim, letterSpacing: 1, opacity: ap(f, 56, 16) }}>
          「白月光」是后来网络从这段比喻里提炼的词，不是原文。
        </div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 842, width: 1620, height: 1, background: "linear-gradient(90deg, rgba(216,174,110,0.5), rgba(143,169,184,0.16), transparent)" }} />
      <Mono size={13} color="rgba(143,169,184,0.58)" style={{ position: "absolute", left: 150, top: 858 }}>
        TEXT: ZHANG AILING, RED ROSE AND WHITE ROSE (1944) / 「白月光」= FOLK DERIVATIVE
      </Mono>
      <FinishFX bloom={0.32} grade={[255, 196, 130, 0.07]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 14. 你爱的是得到它以后的自己 ---------------- */
export const SketchSelfScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const ghost = grow(f, 24, 34);
  const labels: [string, number][] = [
    ["更完整", 320],
    ["更有价值", 470],
    ["更被爱", 620],
  ];
  return (
    <AbsoluteFill>
      <SketchBG n="014" pools="bl" />
      <div style={{ position: "absolute", left: 150, top: 172 }}>
        <Mono size={14} color={SK.gold}>FIG. 12 — THE IDEAL SELF / DASHED</Mono>
        <div style={{ fontFamily: FONT, fontSize: 44, letterSpacing: 2, color: SK.cream, marginTop: 10 }}>你爱的，可能是「和 ta 在一起后的自己」</div>
      </div>
      {/* 现在的人 */}
      <Silhouette x={620} y={730} scale={0.9} rim={SK.goldL} rimStrength={0.85} breathe={Math.sin(f / 24)} />
      <div style={{ position: "absolute", left: 736, top: 832, width: 220 }}>
        <Mono size={12} color="rgba(143,169,184,0.6)">现在的你 / AS-BUILT</Mono>
      </div>
      {/* 想象中的自己：虚线人形 */}
      <div style={{ position: "absolute", left: 1000, top: 330, width: 360, height: 520, opacity: ghost }}>
        <svg width={360} height={520} viewBox="0 0 360 520" style={{ overflow: "visible" }}>
          <g fill="none" stroke={SK.goldL} strokeWidth={2} strokeDasharray="12 10" opacity={0.9}>
            <circle cx={180} cy={104} r={58} />
            <path d="M180 162 C222 162 248 196 258 240 L286 330 C294 366 296 420 296 470 L64 470 C64 420 66 366 74 330 L102 240 C112 196 138 162 180 162 Z" />
            <path d="M180 162 L180 470" strokeWidth={0.8} opacity={0.35} />
          </g>
          <ellipse cx={180} cy={482} rx={130} ry={12} fill="none" stroke={SK.lineDim} strokeWidth={1} strokeDasharray="6 8" />
        </svg>
      </div>
      {/* 三条引线 */}
      {labels.map(([label, y], i) => {
        const a = ap(f, 48 + i * 10, 14);
        return (
          <div key={label} style={{ opacity: a }}>
            <div style={{ position: "absolute", left: 1310, top: y, width: 150, height: 1, background: `repeating-linear-gradient(90deg, ${SK.gold} 0 5px, transparent 5px 11px)` }} />
            <div style={{ position: "absolute", left: 1470, top: y - 20, fontFamily: FONT, fontSize: 34, color: SK.goldL, letterSpacing: 3 }}>{label}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 1400, top: 236, width: 440 }}>
        <Mono size={12} color="rgba(143,169,184,0.55)">PROJECTED SELF / 未建成 · 无验收</Mono>
      </div>
            <Mono size={13} color="rgba(143,169,184,0.58)" style={{ position: "absolute", left: 150, top: 282 }}>
        SCHEMATIC / 想象中「和 ta 在一起以后」的版本，从来没有被建成
      </Mono>
      <FinishFX bloom={0.32} grade={[255, 196, 130, 0.07]} vignette={0.58} />
    </AbsoluteFill>
  );
};

/* ---------------- 15. 验收单 ---------------- */
export const SketchStepsScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const steps = [
    ["01", "给没说完的话，写一个结局", "哪怕只是「到此为止」"],
    ["02", "用一次真实接触，替换想象", "见一面、问一句、吃顿饭"],
    ["03", "允许遗憾留在那儿", "不急着把它修成白月光"],
  ];
  return (
    <AbsoluteFill>
      <SketchBG n="015" pools="tl" />
      <div style={{ position: "absolute", left: 150, top: 176 }}>
        <Mono size={14} color={SK.gold}>ACCEPTANCE CHECKLIST / 验收单</Mono>
        <div style={{ fontFamily: FONT, fontSize: 46, letterSpacing: 2, color: SK.cream, marginTop: 10 }}>给未完成，画一个句号</div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 318, width: 1620, height: 1, background: SK.lineSoft }} />
      {steps.map(([no, text, note], i) => {
        const a = ap(f, 22 + i * 16, 14);
        const check = grow(f, 34 + i * 16, 12);
        return (
          <div key={no} style={{ position: "absolute", left: 150, top: 380 + i * 150, width: 1620, display: "flex", alignItems: "center", gap: 34, opacity: a }}>
            <Mono size={15} color="rgba(143,169,184,0.55)" style={{ width: 40 }}>{no}</Mono>
            <div style={{ width: 30, height: 30, border: `1.5px solid ${SK.gold}`, position: "relative" }}>
              <svg width={30} height={30} style={{ position: "absolute", left: 0, top: 0 }}>
                <path d="M6 16 L13 23 L25 7" fill="none" stroke={SK.goldL} strokeWidth={2.4} strokeDasharray={40} strokeDashoffset={(1 - check) * 40} />
              </svg>
            </div>
            <div style={{ width: 700, fontFamily: FONT, fontSize: 38, color: SK.cream, letterSpacing: 1.5 }}>{text}</div>
            <div style={{ width: 560, fontFamily: FONT, fontSize: 26, color: SK.dim, letterSpacing: 1 }}>{note}</div>
            <div style={{ width: 120, textAlign: "right" }}>
              <Mono size={13} color={check > 0.9 ? SK.gold : "rgba(143,169,184,0.4)"}>{check > 0.9 ? "DONE" : "OPEN"}</Mono>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 150, top: 842, width: 1620, height: 1, background: "linear-gradient(90deg, rgba(216,174,110,0.5), rgba(143,169,184,0.16), transparent)" }} />
      <div style={{ position: "absolute", left: 150, top: 820, display: "flex", gap: 60 }}>
        <Mono size={12} color="rgba(143,169,184,0.55)">CHECKED BY: YOU</Mono>
        <Mono size={12} color="rgba(143,169,184,0.55)">DATE: 2026.11</Mono>
        <Mono size={12} color="rgba(143,169,184,0.55)">SIGNATURE: ______________</Mono>
      </div>
      <FinishFX bloom={0.3} grade={[255, 196, 130, 0.06]} vignette={0.56} />
    </AbsoluteFill>
  );
};

/* ---------------- 16. 收尾：未验收，已归档 ---------------- */
export const SketchEndScene: React.FC<{ scene: any }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const stamp = ap(f, Math.floor(durationInFrames * 0.5), 6);
  const lineP = grow(f, 10, 34);
  return (
    <AbsoluteFill>
      <SketchBG n="016" pools="br" />
      <div style={{ position: "absolute", left: 170, top: 246 }}>
        <Mono size={14} color="rgba(143,169,184,0.6)">FINAL STATUS</Mono>
        <div style={{ fontFamily: FONT, fontSize: 96, lineHeight: 1.2, letterSpacing: 12, color: SK.cream, marginTop: 22, opacity: ap(f, 12, 18) }}>未验收</div>
        <div style={{ fontFamily: FONT, fontSize: 168, lineHeight: 1.05, letterSpacing: 14, color: SK.gold, marginTop: 6, opacity: ap(f, 20, 20), textShadow: "0 0 46px rgba(216,174,110,0.20)" }}>已归档</div>
      </div>
      <div style={{ position: "absolute", left: 180, top: 640, width: 1180 }}>
        <div style={{ fontFamily: FONT, fontSize: 42, lineHeight: 1.7, letterSpacing: 1.5, color: SK.cream, opacity: ap(f, 40, 18) }}>
          没在一起的人，<br />最美的部分是 ta 还不用变旧。
        </div>
      </div>
      {/* 未完的线终于闭合 */}
      <div style={{ position: "absolute", left: 180, top: 792, width: 1180, height: 1, background: SK.lineDim }}>
        <div style={{ position: "absolute", left: 0, top: -1, width: 1180 * lineP, height: 3, background: `linear-gradient(90deg, ${SK.lineSoft}, ${SK.gold})` }} />
        <div style={{ position: "absolute", left: 1180 - 2, top: -8, width: 3, height: 17, background: SK.gold, opacity: lineP > 0.96 ? 1 : 0.3 }} />
      </div>
      {/* 归档印章 */}
      <div style={{ position: "absolute", left: 1430, top: 420, transform: `rotate(-8deg) scale(${0.82 + stamp * 0.18})`, opacity: stamp }}>
        <div style={{ border: `4px solid ${SK.gold}`, padding: "14px 30px", color: SK.gold }}>
          <div style={{ fontFamily: FONT, fontSize: 58, letterSpacing: 10 }}>已归档</div>
          <div style={{ fontFamily: MONO, fontSize: 14, letterSpacing: 3, marginTop: 8, textAlign: "center" }}>ARCHIVED · NOT ACCEPTED</div>
        </div>
      </div>
      <BurstFX origin={[1500, 500]} start={Math.floor(durationInFrames * 0.5)} variant="ring" count={1} color={SK.gold} speed={820} rings={2} size={1.2} />
      <BurstFX origin={[1500, 500]} start={Math.floor(durationInFrames * 0.5)} variant="spark" count={40} color={SK.goldL} speed={620} life={1.1} gravity={160} size={1.2} />
      <FinishFX bloom={0.34} grade={[255, 196, 130, 0.07]} vignette={0.58} />
    </AbsoluteFill>
  );
};