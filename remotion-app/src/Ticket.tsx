import type { CSSProperties } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import ticket from "./data/ticket.json";

/**
 * 票务带货竖屏模板（1080×1920 / 25 秒 / 8 镜）。
 *
 * 数据来自 src/data/ticket.json，由 tools/render_ticket.py 在渲染前写入。
 * 一条 JSON = 一条视频；批量时换 JSON 重渲即可。
 */

const T = ticket as any;

const PAL = {
  bg: "#0B0707",
  bg2: "#17100C",
  gold: "#E8B45A",
  goldDim: "rgba(232,180,90,0.55)",
  red: "#D6432F",
  cream: "#F5EBDC",
  dim: "rgba(245,235,220,0.55)",
  line: "rgba(232,180,90,0.28)",
};

const SHOT = 94; // 8 镜 × 94 ≈ 752 帧，实际时长由 Root 注册决定

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useEnter = (delay = 0, dur = 18) => {
  const f = useCurrentFrame();
  return interpolate(f, [delay, delay + dur], [0, 1], clamp);
};

const ACCENT: string =
  T.accent === "red" ? "#E8573C" : T.accent === "cyan" ? "#5FD3E8" : PAL.gold;

const Paper: React.FC<{ tone?: "ink" | "red" }> = ({ tone = "ink" }) => {
  const f = useCurrentFrame();
  const drift = Math.sin(f / 70) * 70;
  const rise = Math.cos(f / 95) * 50;
  return (
    <AbsoluteFill
      style={{
        background:
          tone === "red"
            ? "radial-gradient(circle at 50% 18%, #2A0F0B 0%, #150706 55%, #0B0505 100%)"
            : `radial-gradient(circle at 50% 20%, ${PAL.bg2} 0%, ${PAL.bg} 62%, #070404 100%)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -220 + drift,
          top: 260 + rise,
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${ACCENT}1F 0%, transparent 68%)`,
          filter: "blur(30px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -260 - drift * 0.6,
          bottom: -160 - rise,
          width: 820,
          height: 820,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${PAL.red}18 0%, transparent 70%)`,
          filter: "blur(36px)",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 3px)",
          opacity: 0.7,
        }}
      />
    </AbsoluteFill>
  );
};

/** 舞台光束 + 观众剪影：给文字镜一个真实的空间感 */
const StageLights: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const f = useCurrentFrame();
  const beams = [0, 1, 2, 3, 4];
  const crowd = Array.from({ length: 13 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {beams.map((i) => {
        const swing = Math.sin(f / 52 + i * 0.9) * 16;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 90 + i * 190 + swing,
              top: -80,
              width: 130 + (i % 3) * 30,
              height: 1150,
              background: `linear-gradient(180deg, ${ACCENT}52 0%, ${ACCENT}12 55%, transparent 100%)`,
              transform: `rotate(${-10 + i * 4.6}deg)`,
              transformOrigin: "top center",
              filter: "blur(10px)",
              opacity: 0.72 * intensity,
            }}
          />
        );
      })}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        {crowd.map((_, i) => {
          const x = 20 + i * 82 + (i % 2) * 14;
          const bob = Math.sin(f / 34 + i * 0.7) * 6;
          const lift = (i % 3) * 14;
          return (
            <g key={i} fill="#050303" opacity={0.94}>
              <circle cx={x} cy={1680 + bob - lift} r={22 + (i % 3) * 3} />
              <ellipse cx={x} cy={1752 + bob - lift} rx={44 + (i % 4) * 6} ry={52} />
            </g>
          );
        })}
        {[2, 5, 9].map((i) => {
          const x = 20 + i * 82 + (i % 2) * 14;
          const on = 0.4 + 0.6 * Math.abs(Math.sin(f / 26 + i));
          return (
            <circle key={`f${i}`} cx={x + 8} cy={1706 + Math.sin(f / 34 + i * 0.7) * 6} r={5}
              fill="#FFF3D6" opacity={0.55 * on} style={{ filter: "blur(1px)" }} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** 底部硬字幕：关键词高亮（抖音静音观看场景） */
const Caption: React.FC<{ text?: string; hi?: string }> = ({ text, hi }) => {
  const a = useEnter(10, 16);
  if (!text) return null;
  const parts = hi && text.includes(hi) ? text.split(hi) : null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 210,
        display: "flex",
        justifyContent: "center",
        opacity: a,
        transform: `translateY(${(1 - a) * 16}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 900,
          padding: "20px 34px",
          borderRadius: 12,
          background: "rgba(8,5,4,0.72)",
          border: `1px solid ${PAL.line}`,
          fontFamily: "SimSun, serif",
          fontSize: 42,
          lineHeight: 1.4,
          color: PAL.cream,
          textAlign: "center",
        }}
      >
        {parts ? (
          <>
            {parts[0]}
            <span style={{ color: ACCENT, fontWeight: 700 }}>{hi}</span>
            {parts[1]}
          </>
        ) : (
          text
        )}
      </div>
    </div>
  );
};

const TopBar: React.FC<{ left: string; right: string }> = ({ left, right }) => (
  <>
    <div style={{ position: "absolute", left: 64, top: 96, fontFamily: "monospace", fontSize: 22, letterSpacing: 4, color: PAL.dim }}>
      {left}
    </div>
    <div style={{ position: "absolute", right: 64, top: 96, fontFamily: "monospace", fontSize: 22, letterSpacing: 4, color: PAL.dim }}>
      {right}
    </div>
  </>
);

/** 票根卡片的打孔虚线 */
const Perforation: React.FC<{ x: number; y0: number; y1: number }> = ({ x, y0, y1 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y0,
      height: y1 - y0,
      width: 2,
      backgroundImage: `repeating-linear-gradient(180deg, ${PAL.line} 0px, ${PAL.line} 10px, transparent 10px, transparent 20px)`,
    }}
  />
);

const Barcode: React.FC<{ width?: number; height?: number; color?: string }> = ({
  width = 320,
  height = 72,
  color = PAL.cream,
}) => {
  const bars = Array.from({ length: 42 }).map((_, i) => 2 + ((i * 7) % 5));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height, width }}>
      {bars.map((w, i) => (
        <div key={i} style={{ width: w, height: i % 6 === 0 ? height : height * 0.78, background: color, opacity: 0.85 }} />
      ))}
    </div>
  );
};

/* ---------------- 1. 钩子：城市 + 演出 + 票价 ---------------- */
const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useEnter(4, 20);
  const a2 = useEnter(16, 22);
  const a3 = useEnter(34, 20);
  const priceScale = spring({ frame: f - 44, fps: 30, config: { damping: 12, mass: 0.6 } });
  const price = Math.round(interpolate(f, [40, 74], [0, T.priceFrom], clamp));
  return (
    <AbsoluteFill>
      <Paper />
      <StageLights intensity={1} />
      <Sfx name="transition-whoosh-soft" volume={0.22} />
      <Sfx name="impact-soft" from={44} volume={0.35} />
      <TopBar left={`${T.city} · ${T.date}`} right="TICKET / 01" />
      <div style={{ position: "absolute", left: 64, top: 300, width: 952 }}>
        <div style={{ fontFamily: "monospace", fontSize: 26, letterSpacing: 8, color: PAL.gold, opacity: a1 }}>
          {T.subtitle}
        </div>
        <div
          style={{
            fontFamily: "SimSun, serif",
            fontSize: 92,
            lineHeight: 1.24,
            fontWeight: 700,
            color: PAL.cream,
            marginTop: 26,
            opacity: a2,
            transform: `translateY(${(1 - a2) * 28}px)`,
          }}
        >
          {(T.showLines ?? [T.show]).map((line: string, i: number) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 64,
          top: 980,
          width: 952,
          height: 300,
          background: `linear-gradient(100deg, ${ACCENT}1A, rgba(214,67,47,0.10))`,
          border: `1.5px solid ${ACCENT}66`,
          borderRadius: 18,
          boxShadow: `0 30px 80px rgba(0,0,0,0.55), inset 0 0 60px ${ACCENT}12`,
          opacity: a3,
          transform: `translateY(${(1 - a3) * 24}px)`,
        }}
      >
        <Perforation x={70} y0={16} y1={284} />
        <div style={{ position: "absolute", left: -15, top: 126, width: 30, height: 30, borderRadius: "50%", background: PAL.bg }} />
        <div style={{ position: "absolute", left: -15, top: 178, width: 30, height: 30, borderRadius: "50%", background: PAL.bg }} />
        <div
          style={{
            position: "absolute",
            right: 44,
            bottom: 14,
            fontFamily: "monospace",
            fontSize: 15,
            letterSpacing: 3,
            color: PAL.dim,
          }}
        >
          NO.{T.ticketNo ?? "001847"} · {T.category ?? "TICKET"}
        </div>
        <div style={{ position: "absolute", right: 44, bottom: 64, opacity: 0.5 }}>
          <Barcode width={190} height={26} color={ACCENT} />
        </div>
        <div style={{ position: "absolute", left: 110, top: 52, fontFamily: "monospace", fontSize: 24, letterSpacing: 5, color: PAL.dim }}>
          票价
        </div>
        <div
          style={{
            position: "absolute",
            left: 108,
            top: 92,
            display: "flex",
            alignItems: "baseline",
            gap: 12,
            transform: `scale(${0.9 + 0.1 * priceScale})`,
            transformOrigin: "left bottom",
          }}
        >
          <span style={{ fontFamily: "'Times New Roman', serif", fontSize: 62, color: ACCENT }}>¥</span>
          <span
            style={{
              fontFamily: "'Times New Roman', serif",
              fontSize: 188,
              lineHeight: 1,
              color: ACCENT,
              fontWeight: 700,
              textShadow: `0 0 42px ${ACCENT}55`,
            }}
          >
            {price}
          </span>
          <span style={{ fontFamily: "SimSun, serif", fontSize: 40, color: PAL.cream }}>起</span>
        </div>
        <div style={{ position: "absolute", right: 44, top: 96, textAlign: "right" }}>
          <div style={{ fontFamily: "monospace", fontSize: 20, letterSpacing: 4, color: PAL.dim }}>开票</div>
          <div style={{ fontFamily: "SimSun, serif", fontSize: 44, color: PAL.red, marginTop: 12, fontWeight: 700 }}>
            {T.onSaleText}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 2. 卖点 ---------------- */
const HighlightRow: React.FC<{ i: number; text: string }> = ({ i, text }) => {
  const a = useEnter(10 + i * 12, 18);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 28,
        padding: "34px 0",
        borderBottom: `1px solid ${PAL.line}`,
        opacity: a,
        transform: `translateX(${(1 - a) * 30}px)`,
      }}
    >
      <span style={{ fontFamily: "monospace", fontSize: 30, color: PAL.red }}>0{i + 1}</span>
      <span style={{ fontFamily: "SimSun, serif", fontSize: 64, color: PAL.cream, fontWeight: 600 }}>{text}</span>
    </div>
  );
};

const SceneHighlights: React.FC = () => {
  const items: string[] = T.highlights ?? [];
  return (
    <AbsoluteFill>
      <Paper />
      <TopBar left="看点" right="TICKET / 02" />
      <div style={{ position: "absolute", left: 64, top: 330, width: 952 }}>
        {items.map((h, i) => (
          <HighlightRow key={i} i={i} text={h} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 3. 为什么值得看 ---------------- */
const WhyRow: React.FC<{ i: number; text: string }> = ({ i, text }) => {
  const a = useEnter(14 + i * 12, 16);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 24,
        padding: "26px 0",
        borderBottom: `1px solid ${PAL.line}`,
        opacity: a,
        transform: `translateX(${(1 - a) * 26}px)`,
      }}
    >
      <div style={{ width: 14, height: 14, borderRadius: 7, background: ACCENT }} />
      <span style={{ fontFamily: "SimSun, serif", fontSize: 50, color: PAL.cream }}>{text}</span>
    </div>
  );
};

const SceneWhy: React.FC = () => {
  const items: string[] = T.why ?? [];
  const head = useEnter(4, 18);
  const proof = useEnter(56, 20);
  return (
    <AbsoluteFill>
      <Paper />
      <Sfx name="transition-whoosh-soft" volume={0.22} />
      <Sfx name="data-reveal" from={14} volume={0.3} />
      <TopBar left="为什么值得看" right="TICKET / 02" />
      <div style={{ position: "absolute", left: 64, top: 250, width: 952, opacity: head }}>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 84, lineHeight: 1.3, fontWeight: 700, color: PAL.cream }}>
          {T.whyTitle}
        </div>
      </div>
      <div style={{ position: "absolute", left: 64, top: 480, width: 952 }}>
        {items.map((t, i) => (
          <WhyRow key={i} i={i} text={t} />
        ))}
      </div>
      {T.socialProof ? (
        <div style={{ position: "absolute", left: 64, bottom: 340, opacity: proof }}>
          <div style={{ fontFamily: "'Times New Roman', serif", fontSize: 96, color: ACCENT, fontWeight: 700 }}>
            {T.socialProof}
          </div>
          <div style={{ fontFamily: "SimSun, serif", fontSize: 34, color: PAL.dim, marginTop: 8 }}>{T.socialProofLabel}</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------- 座位图：直接回答「坐哪儿」 ---------------- */
const SeatMap: React.FC<{ highlight?: number }> = ({ highlight = 1 }) => {
  const f = useCurrentFrame();
  const sweep = ((f * 3) % 700) + 60;
  const seats: { x: number; y: number; on: boolean; inner: boolean }[] = [];
  for (let row = 0; row < 15; row++) {
    const rx = 238 + row * 10.5;
    const ry = rx * 0.63;
    const count = Math.max(18, Math.floor(rx / 7.5));
    for (let j = 0; j < count; j++) {
      const a = (j / count) * Math.PI * 2;
      seats.push({
        x: 440 + Math.cos(a) * rx,
        y: 360 + Math.sin(a) * ry,
        on: (row * 13 + j * 7) % 17 < 7,
        inner: rx < 312,
      });
    }
  }
  const zoneColor = [ACCENT, "#E8573C", "rgba(245,235,220,0.35)"];
  return (
    <svg width={880} height={640} viewBox="0 0 880 640" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="seatGlow">
          <stop offset="0%" stopColor={ACCENT}  stopOpacity={0.30} />
          <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={440} cy={360} rx={400} ry={250} fill="url(#seatGlow)" />
      <ellipse cx={440} cy={360} rx={390} ry={242} fill="none" stroke={`${ACCENT}44`} strokeWidth={2} />
      <ellipse cx={440} cy={360} rx={310} ry={188} fill="none" stroke={`${ACCENT}2A`} strokeWidth={2} strokeDasharray="6 10" />
      <ellipse cx={440} cy={360} rx={230} ry={136} fill="none" stroke={`${ACCENT}22`} strokeWidth={2} strokeDasharray="4 10" />
      {seats.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.inner ? 3.8 : 3.2}
          fill={s.on ? (s.inner ? ACCENT : "#E8573C") : "rgba(245,235,220,0.18)"}
          opacity={s.on ? 0.9 : 0.45}
        />
      ))}
      <text x={64} y={120} fontFamily="monospace" fontSize={18} letterSpacing={4} fill={`${ACCENT}88`}>
        INNER / STAND
      </text>
      <rect x={330} y={300} width={220} height={120} rx={12} fill={`${ACCENT}1F`} stroke={ACCENT} strokeWidth={2.5} />
      <text x={440} y={368} textAnchor="middle" fontFamily="SimSun, serif" fontSize={34} fill={PAL.cream}>舞台</text>
      <line x1={60} y1={sweep} x2={820} y2={sweep} stroke={`${ACCENT}55`} strokeWidth={2} opacity={0.5} />
    </svg>
  );
};

/* ---------------- 4. 决策问题：替观众做一次选择 ---------------- */
const DecisionRow: React.FC<{ i: number; q: string; a: string }> = ({ i, q, a }) => {
  const v = useEnter(12 + i * 11, 16);
  return (
    <div style={{ display: "flex", gap: 22, padding: "18px 0", borderBottom: `1px solid ${PAL.line}`, opacity: v, transform: `translateY(${(1 - v) * 14}px)` }}>
      <span style={{ fontFamily: "monospace", fontSize: 26, color: ACCENT, minWidth: 40 }}>Q{i + 1}</span>
      <div>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 38, color: PAL.cream, fontWeight: 600 }}>{q}</div>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 30, color: ACCENT, marginTop: 6 }}>{a}</div>
      </div>
    </div>
  );
};

const SceneDecision: React.FC = () => {
  const items: { q: string; a: string }[] = T.decision ?? [];
  const head = useEnter(4, 18);
  const mapA = useEnter(16, 22);
  return (
    <AbsoluteFill>
      <Paper />
      <TopBar left="怎么选" right="TICKET / 03" />
      <div style={{ position: "absolute", left: 64, top: 150, width: 952, opacity: head }}>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 64, lineHeight: 1.3, fontWeight: 700, color: PAL.cream }}>
          {T.decisionTitle}
        </div>
      </div>
      <div style={{ position: "absolute", left: 100, top: 250, opacity: mapA, transform: `scale(${0.9 + 0.1 * mapA})` }}>
        <SeatMap />
      </div>
      <div style={{ position: "absolute", left: 64, top: 906, width: 952, opacity: mapA }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: ACCENT }} />
          <span style={{ fontFamily: "SimSun, serif", fontSize: 30, color: PAL.cream }}>
            推荐：内场中区 · 视野正对舞台
          </span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 64, top: 1000, width: 952 }}>
        {items.map((it, i) => (
          <DecisionRow key={i} i={i} q={it.q} a={it.a} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 4. 时间地点 ---------------- */
const SceneInfo: React.FC = () => {
  const a = useEnter(8, 20);
  const b = useEnter(26, 20);
  return (
    <AbsoluteFill>
      <Paper />
      <TopBar left="时间 · 地点" right="TICKET / 03" />
      {T.poster ? (
        <Img
          src={staticFile(T.poster)}
          style={{ position: "absolute", left: 64, top: 240, width: 952, height: 720, objectFit: "cover", borderRadius: 20, opacity: a }}
        />
      ) : (
        <div
          style={{
            position: "absolute", left: 64, top: 240, width: 952, height: 720, borderRadius: 20,
            background: "linear-gradient(140deg, rgba(232,180,90,0.18), rgba(214,67,47,0.14))",
            border: `2px solid ${PAL.line}`, opacity: a,
          }}
        >
          <div style={{ position: "absolute", left: 40, top: 40, fontFamily: "monospace", fontSize: 22, letterSpacing: 4, color: PAL.dim }}>
            POSTER
          </div>
        </div>
      )}
      <div style={{ position: "absolute", left: 64, top: 1020, width: 952, opacity: b }}>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 66, color: PAL.cream, fontWeight: 700 }}>{T.dateText}</div>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 48, color: PAL.gold, marginTop: 22 }}>{T.venue}</div>
        <div style={{ fontFamily: "monospace", fontSize: 24, letterSpacing: 4, color: PAL.dim, marginTop: 26 }}>{T.address}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 4. 票价档位 ---------------- */
const statusColor = (s: string) => (s === "售罄" ? "rgba(245,235,220,0.35)" : s === "紧张" ? PAL.red : PAL.gold);

const TierCard: React.FC<{ i: number; t: { name: string; price: number; status: string } }> = ({ i, t }) => {
  const a = useEnter(10 + i * 14, 18);
  const c = statusColor(t.status);
  return (
    <div
      style={{
        position: "relative",
        padding: "40px 44px",
        marginBottom: 26,
        background: "rgba(20,12,10,0.72)",
        border: `2px solid ${c}55`,
        borderRadius: 16,
        opacity: a,
        transform: `translateY(${(1 - a) * 22}px)`,
      }}
    >
      <Sfx name="click-soft" from={10 + i * 14} volume={0.18} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontFamily: "SimSun, serif", fontSize: 52, color: PAL.cream, fontWeight: 600 }}>{t.name}</span>
        <span style={{ fontFamily: "'Times New Roman', serif", fontSize: 72, color: c, fontWeight: 700 }}>¥{t.price}</span>
      </div>
      <div style={{ marginTop: 12, fontFamily: "monospace", fontSize: 24, letterSpacing: 4, color: c }}>{t.status}</div>
    </div>
  );
};

const SceneTiers: React.FC = () => {
  const tiers: { name: string; price: number; status: string }[] = T.tiers ?? [];
  return (
    <AbsoluteFill>
      <Paper tone="red" />
      <TopBar left="票价档位" right="TICKET / 04" />
      <div style={{ position: "absolute", left: 64, top: 400, width: 952 }}>
        {tiers.map((t, i) => (
          <TierCard key={i} i={i} t={t} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 5. 稀缺 ---------------- */
const SceneScarcity: React.FC = () => {
  const a = useEnter(8, 18);
  const ratio = Math.max(0.05, Math.min(1, Number(T.stockRatio ?? 0.14)));
  return (
    <AbsoluteFill>
      <Paper />
      <TopBar left="余票" right="TICKET / 05" />
      <div style={{ position: "absolute", left: 64, top: 540, width: 952, opacity: a }}>
        <div style={{ fontFamily: "monospace", fontSize: 26, letterSpacing: 6, color: PAL.red }}>{T.scarcityLabel}</div>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 120, lineHeight: 1.2, fontWeight: 700, color: PAL.cream, marginTop: 24 }}>
          {T.scarcityText}
        </div>
        <div style={{ marginTop: 70, height: 18, borderRadius: 9, background: "rgba(245,235,220,0.10)", overflow: "hidden" }}>
          <div style={{ width: `${ratio * 100}%`, height: "100%", background: `linear-gradient(90deg, ${PAL.red}, ${PAL.gold})` }} />
        </div>
        <div style={{ marginTop: 22, fontFamily: "monospace", fontSize: 24, letterSpacing: 3, color: PAL.dim }}>{T.deadlineText}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 7. 站内购票路径 ---------------- */
const SceneChannel: React.FC = () => {
  const a = useEnter(8, 20);
  const b = useEnter(26, 18);
  return (
    <AbsoluteFill>
      <Paper />
      <TopBar left="怎么买" right="TICKET / 07" />
      <div style={{ position: "absolute", left: 64, top: 420, width: 952, opacity: a }}>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 86, color: PAL.cream, fontWeight: 700, lineHeight: 1.3 }}>
          站内就能买
        </div>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 54, color: PAL.gold, marginTop: 34 }}>{T.channel}</div>
        <div
          style={{
            marginTop: 48,
            padding: "34px 38px",
            border: `2px solid ${PAL.line}`,
            borderRadius: 14,
            fontFamily: "SimSun, serif",
            fontSize: 44,
            color: PAL.cream,
            lineHeight: 1.7,
          }}
        >
          搜索「{T.searchKey}」<br />
          <span style={{ color: PAL.gold, fontSize: 34 }}>认准官方旗舰店 · 团购入口在主页</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 64, top: 1180, width: 952, opacity: b }}>
        <div style={{ fontFamily: "monospace", fontSize: 24, letterSpacing: 4, color: PAL.dim }}>退改说明</div>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 38, color: PAL.cream, marginTop: 16, lineHeight: 1.6 }}>{T.refundText}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 7. 合规提示 ---------------- */
const SceneDisclaimer: React.FC = () => {
  const a = useEnter(6, 16);
  const f = useCurrentFrame();
  const st = spring({ frame: f - 20, fps: 30, config: { damping: 11, mass: 0.7 } });
  return (
    <AbsoluteFill>
      <Paper />
      <Sfx name="transition-whoosh-soft" volume={0.2} />
      <Sfx name="ink-stamp" from={20} volume={0.45} />
      <div style={{ position: "absolute", left: 64, top: 400, width: 800, opacity: a }}>
        <div style={{ fontFamily: "monospace", fontSize: 24, letterSpacing: 6, color: ACCENT }}>NOTICE</div>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 72, fontWeight: 700, color: PAL.cream, marginTop: 14 }}>
          购票须知
        </div>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 40, lineHeight: 1.9, color: PAL.dim, marginTop: 40 }}>
          {T.disclaimer}
        </div>
        <div style={{ marginTop: 46 }}>
          <Barcode width={380} height={64} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 34,
          top: 150,
          width: 290,
          height: 290,
          borderRadius: "50%",
          border: `6px solid ${PAL.red}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: "SimSun, serif",
          fontSize: 50,
          lineHeight: 1.3,
          color: PAL.red,
          opacity: 0.78 * st,
          transform: `rotate(-9deg) scale(${1.7 - 0.7 * st})`,
        }}
      >
        官方
        <br />
        渠道
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 8. 结尾 ---------------- */
const SceneEnd: React.FC = () => {
  const a = useEnter(6, 20);
  const s = spring({ frame: useCurrentFrame() - 20, fps: 30, config: { damping: 14 } });
  return (
    <AbsoluteFill>
      <Paper tone="red" />
      <StageLights intensity={0.85} />
      <Sfx name="confirm-chime" from={12} volume={0.35} />
      <div style={{ position: "absolute", left: 64, top: 700, width: 952, opacity: a }}>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 96, lineHeight: 1.3, fontWeight: 700, color: PAL.cream }}>
          {T.cta}
        </div>
        <div style={{ marginTop: 40, fontFamily: "monospace", fontSize: 28, letterSpacing: 4, color: PAL.gold }}>{T.handle}</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 64,
          bottom: 160,
          display: "flex",
          alignItems: "center",
          gap: 22,
          transform: `scale(${0.92 + 0.08 * s})`,
          transformOrigin: "left center",
        }}
      >
        <div style={{ width: 56, height: 56, borderRadius: "50%", border: `3px solid ${PAL.gold}`, display: "flex", alignItems: "center", justifyContent: "center", color: PAL.gold, fontSize: 30 }}>
          ›
        </div>
        <div style={{ fontFamily: "SimSun, serif", fontSize: 40, color: PAL.cream }}>点关注，第一时间收到开票提醒</div>
      </div>
    </AbsoluteFill>
  );
};

/** 全局颗粒 + 暗角，压住纯色渐变，出「印刷 / 胶片」质感 */
const FilmLayer: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ pointerEvents: "none", boxShadow: "inset 0 0 260px rgba(0,0,0,0.92)" }} />
      <svg
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.09, pointerEvents: "none" }}
      >
        <filter id="ticketGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={Math.floor(f / 2) % 9} />
        </filter>
        <rect width="100%" height="100%" filter="url(#ticketGrain)" />
      </svg>
    </>
  );
};

/** 每镜缓慢推拉，避免静态画面 */
const ZoomShot: React.FC<{ children: React.ReactNode; dir?: number }> = ({ children, dir = 1 }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = f / Math.max(1, durationInFrames - 1);
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + 0.028 * p * dir})`, transformOrigin: "center" }}>
      {children}
    </AbsoluteFill>
  );
};

/** 镜头边界覆盖式转场（黑场收束 + 金色光扫） */
const ShotTransitions: React.FC<{ bounds: number[] }> = ({ bounds }) => {
  const f = useCurrentFrame();
  let op = 0;
  for (const b of bounds) {
    const d = Math.abs(f - b);
    if (d < 8) op = Math.max(op, 0.85 * (1 - d / 8));
  }
  if (op <= 0) return null;
  const sweep = ((f % 24) / 24) * 100;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `rgba(0,0,0,${op})` }} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(105deg, transparent ${sweep - 12}%, ${ACCENT}33 ${sweep}%, transparent ${sweep + 12}%)`,
          opacity: op * 0.9,
        }}
      />
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ name: string; from?: number; volume?: number }> = ({ name, from = 0, volume = 0.3 }) => (
  <Sequence from={from} durationInFrames={120}>
    <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

const SHOTS: { Comp: React.FC; frames: number; key: string }[] = [
  { Comp: SceneHook, frames: 110, key: "hook" },
  { Comp: SceneWhy, frames: 96, key: "why" },
  { Comp: SceneDecision, frames: 110, key: "decision" },
  { Comp: SceneInfo, frames: 90, key: "info" },
  { Comp: SceneTiers, frames: 110, key: "tiers" },
  { Comp: SceneScarcity, frames: 90, key: "scarcity" },
  { Comp: SceneChannel, frames: 100, key: "channel" },
  { Comp: SceneDisclaimer, frames: 56, key: "disclaimer" },
  { Comp: SceneEnd, frames: 90, key: "end" },
];

/** 全片硬字幕：跟着镜头切换，关键词高亮 */
const GlobalCaption: React.FC = () => {
  const f = useCurrentFrame();
  const caps: Record<string, string> = T.captions ?? {};
  let acc = 0;
  let text = "";
  for (const s of SHOTS) {
    if (f >= acc && f < acc + s.frames) {
      text = caps[s.key] ?? "";
      break;
    }
    acc += s.frames;
  }
  if (!text) return null;
  const m = text.match(/(¥?\d+[\d.]*[万亿]?)/);
  return <Caption text={text} hi={m?.[1]} />;
};

export const TicketVideo: React.FC = () => {
  let from = 0;
  const bounds: number[] = [];
  const shots = SHOTS.map(({ Comp, frames }, i) => {
    const start = from;
    from += frames;
    bounds.push(from);
    return (
      <Sequence key={i} from={start} durationInFrames={frames}>
        <ZoomShot dir={i % 2 === 0 ? 1 : -1}>
          <Comp />
        </ZoomShot>
      </Sequence>
    );
  });
  return (
    <AbsoluteFill style={{ background: PAL.bg }}>
      <Audio src={staticFile("audio/ticket-bgm.m4a")} volume={0.78} />
      {shots}
      <GlobalCaption />
      <ShotTransitions bounds={bounds.slice(0, -1)} />
      <FilmLayer />
    </AbsoluteFill>
  );
};

export const TICKET_FRAMES = SHOTS.reduce((n, s) => n + s.frames, 0);