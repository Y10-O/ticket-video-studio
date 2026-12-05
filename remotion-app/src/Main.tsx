import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SCENES, sec, FONT, Scene, SFX_DIR, SUBSTYLE, TOTAL_FRAMES } from "./theme";
import { LifeTitle, LifeIntro, LifeCurveSceneExport, LifeEnd, LifeOverview, LifeSub } from "./scenes/ScenesLife";
import { Impact, Subtitle, useFontReady } from "./lib/Stage";
import { GlitchSlices, MosaicReveal, WipeBars } from "./lib/Motion";
import {
  LiquidWipe,
  IrisOpen,
  LightLeak,
  FilmBurn,
  DepthPush,
  SilkCross,
  InkSpread,
  PaperDissolve,
} from "./lib/TransitionsFX";
import { TitleScene, HookScene, PapersScene, PrimesScene } from "./scenes/ScenesA";
import { ZetaScene, ZerosScene, MillenniumScene, ClaimsScene } from "./scenes/ScenesB";
import { CollapseScene, NewsScene, LeanScene, VoidScene } from "./scenes/ScenesC";
import { HumanScene, EarthScene, EndScene } from "./scenes/ScenesD";
import { ScalingScene, ComputeScene, PowerScene, BarsScene, MarketScene } from "./scenes/ScenesE";
import {
  BriefSub,
  BriefScoreboardScene,
  BriefFileScene,
  BriefScopeScene,
  BriefHallsScene,
  BriefPulseScene,
  BriefChipsScene,
  BriefTalentScene,
  BriefGatesScene,
  BriefRunwayScene,
  BriefRoutesScene,
  BriefControlsScene,
  BriefReceiptScene,
  BriefNetsScene,
  BriefWorldMapScene,
  BriefTimelineScene,
} from "./scenes/ScenesBriefing";
import { BriefTableScene } from "./scenes/ScenesTable";
import {
  ObsSub,
  ObsTitleScene,
  ObsClockScene,
  ObsDefineScene,
  ObsLineupScene,
  ObsBarsScene,
  ObsTraceScene,
  ObsNumberScene,
  ObsRulerScene,
  ObsStationsScene,
  ObsGapsScene,
  ObsFieldScene,
  ObsSilenceScene,
  ObsCloseScene,
  ObsEndScene,
} from "./scenes/ScenesObservatory";
import {
  LetterTitleScene,
  LetterHookScene,
  LetterDualScene,
  LetterBootScene,
  LetterQuoteScene,
} from "./scenes/ScenesLetter";
import { LetterCaseScene, LetterDefScene, LetterGateScene, LetterStatsScene } from "./scenes/ScenesLetter2";
import { LetterStageScene } from "./scenes/ScenesLetter4";
import {
  LetterHabitScene,
  LetterBrainScene,
  LetterMemoryScene,
  LetterClockScene,
  LetterStepsScene,
  LetterEndScene,
} from "./scenes/ScenesLetter3";
import {
  SketchTitleScene,
  SketchHookScene,
  SketchZeigarnikScene,
  SketchRevisitScene,
  SketchDopamineScene,
  SketchUncertaintyScene,
  SketchCompareScene,
  SketchBuildScene,
  SketchRegretScene,
  SketchLossScene,
  SketchRomeoScene,
  SketchMemoryScene,
  SketchMoonScene,
  SketchSelfScene,
  SketchStepsScene,
  SketchEndScene,
} from "./scenes/ScenesSketch";
import {
  DrTitleScene,
  DrHookScene,
  DrCurveScene,
  DrFilmScene,
  DrBrainScene,
  DrZeigScene,
  DrRewriteScene,
  DrFadeScene,
} from "./scenes/ScenesDarkroom";
import {
  DrSelfScene,
  DrSongScene,
  DrNumbersScene,
  DrReunionScene,
  DrCaseScene,
  DrTruthScene,
  DrStepsScene,
  DrEndScene,
} from "./scenes/ScenesDarkroom2";
import {
  NtTitleScene,
  NtHookScene,
  NtTriadScene,
  NtExposureScene,
  NtDistanceScene,
  NtBridgeScene,
  NtScentScene,
  NtSimilarScene,
  NtDiscloseScene,
  NtFailScene,
  NtRomeoScene,
  NtFiveScene,
  NtNumbersScene,
  NtLastBusScene,
  NtStepsScene,
  NtEndScene,
} from "./scenes/ScenesNight";
import { TONES } from "./lib/NightIllustrations";
import {
  TdTitleScene,
  TdHookScene,
  TdBonusScene,
  TdChemScene,
  TdWaneScene,
  TdShiftScene,
  TdYearsScene,
  TdAttachScene,
  TdTraumaScene,
  TdWantScene,
  TdNumbersScene,
  TdCounterScene,
  TdSceneScene,
  TdBodyScene,
  TdStepsScene,
  TdEndScene,
} from "./scenes/ScenesTide";
import { TONES as TIDE_TONES } from "./lib/TideIllustrations";
import {
  SpTitleScene,
  SpHookScene,
  SpProcessScene,
  SpClockScene,
  SpScaleScene,
  SpTwoScene,
  SpSelfScene,
  SpBondScene,
  SpGuiltScene,
  SpBadiouScene,
  SpSartreScene,
  SpCounterScene,
  SpRainScene,
  SpNumbersScene,
  SpStepsScene,
  SpEndScene,
} from "./scenes/ScenesSplit";
import { TONES as SPLIT_TONES } from "./lib/SplitIllustrations";
import {
  CineTitleScene,
  CineHouseScene,
  CineLedgerScene,
  CineTrainScene,
  CineBodyScene,
  CineFamilyScene,
  CineAppleScene,
  CineRoomScene,
  CineViolinScene,
  CineVerdictScene,
  CineScienceScene,
  CineSystemScene,
  CineAlienScene,
  CineYouScene,
  CineTramScene,
  CineEndScene,
} from "./scenes/ScenesCine";
import { CTONES, type CToneKey } from "./lib/CineKit";
import { Ambience } from "./lib/Ambience";

const SfxCue: React.FC<{ frame: number; src: string; volume?: number; dur?: number }> = ({
  frame,
  src,
  volume = 0.4,
  dur = 90,
}) => (
  <Sequence from={frame} durationInFrames={dur} layout="none">
    <Audio
      src={staticFile(
        src.startsWith("@") && SFX_DIR
          ? `audio/sfx/${SFX_DIR}/${src.slice(1)}.wav`
          : `audio/sfx/${src}.wav`,
      )}
      volume={Math.min(1.7, volume * 4.2)}
    />
  </Sequence>
);

const BlenderScene: React.FC<{ src: string }> = ({ src }) => (
  <AbsoluteFill style={{ background: "#04060c" }}>
    <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>
);

const renderScene = (s: Scene) => {
  switch (s.kind) {
    case "title": return <TitleScene scene={s} />;
    case "hook": return <HookScene scene={s} />;
    case "papers": return <PapersScene scene={s} />;
    case "primes": return <PrimesScene scene={s} />;
    case "zeta": return <ZetaScene scene={s} />;
    case "zeros": return <ZerosScene scene={s} />;
    case "millennium": return <MillenniumScene scene={s} />;
    case "claims": return <ClaimsScene scene={s} />;
    case "collapse": return <CollapseScene scene={s} />;
    case "lamp": return <BlenderScene src="blender/lamp.mp4" />;
    case "news": return <NewsScene scene={s} />;
    case "lean": return <LeanScene scene={s} />;
    case "void": return <VoidScene scene={s} />;
    case "human": return <HumanScene scene={s} />;
    case "board": return <BlenderScene src="blender/board.mp4" />;
    case "earth": return <EarthScene scene={s} />;
    case "end": return <EndScene scene={s} />;
    case "scaling": return <ScalingScene scene={s} />;
    case "compute": return <ComputeScene scene={s} />;
    case "power": return <PowerScene scene={s} />;
    case "bars": return <BarsScene scene={s} />;
    case "market": return <MarketScene scene={s} />;
    case "table": return <BriefTableScene scene={s} />;
    case "scoreboard": return <BriefScoreboardScene scene={s} />;
    case "file": return <BriefFileScene scene={s} />;
    case "scope": return <BriefScopeScene scene={s} />;
    case "halls": return <BriefHallsScene scene={s} />;
    case "pulse": return <BriefPulseScene scene={s} />;
    case "chips": return <BriefChipsScene scene={s} />;
    case "talent_radar": return <BriefTalentScene scene={s} />;
    case "gates": return <BriefGatesScene scene={s} />;
    case "runway": return <BriefRunwayScene scene={s} />;
    case "routes": return <BriefRoutesScene scene={s} />;
    case "controls": return <BriefControlsScene scene={s} />;
    case "receipt": return <BriefReceiptScene scene={s} />;
    case "nets": return <BriefNetsScene scene={s} />;
    case "worldmap": return <BriefWorldMapScene scene={s} />;
    case "timeline": return <BriefTimelineScene scene={s} />;
    case "letter_title": return <LetterTitleScene scene={s} />;
    case "letter_hook": return <LetterHookScene scene={s} />;
    case "letter_dual": return <LetterDualScene scene={s} />;
    case "letter_boot": return <LetterBootScene scene={s} />;
    case "letter_quote": return <LetterQuoteScene scene={s} />;
    case "letter_case": return <LetterCaseScene scene={s} />;
    case "letter_def": return <LetterDefScene scene={s} />;
    case "letter_gate": return <LetterGateScene scene={s} />;
    case "letter_stats": return <LetterStatsScene scene={s} />;
    case "letter_habit": return <LetterHabitScene scene={s} />;
    case "letter_brain": return <LetterBrainScene scene={s} />;
    case "letter_memory": return <LetterMemoryScene scene={s} />;
    case "letter_clock": return <LetterClockScene scene={s} />;
    case "letter_steps": return <LetterStepsScene scene={s} />;
    case "letter_end": return <LetterEndScene scene={s} />;
    case "letter_stage": return <LetterStageScene scene={s} />;
    case "obs_title": return <ObsTitleScene scene={s} />;
    case "obs_clock": return <ObsClockScene scene={s} />;
    case "obs_define": return <ObsDefineScene scene={s} />;
    case "obs_lineup": return <ObsLineupScene scene={s} />;
    case "obs_bench": return <ObsBarsScene scene={s} />;
    case "obs_divide": return <ObsBarsScene scene={s} />;
    case "obs_arc3": return <ObsTraceScene scene={s} />;
    case "obs_metr": return <ObsTraceScene scene={s} />;
    case "obs_capex": return <ObsNumberScene scene={s} />;
    case "obs_open": return <ObsRulerScene scene={s} />;
    case "obs_china": return <ObsStationsScene scene={s} />;
    case "obs_gaps": return <ObsGapsScene scene={s} />;
    case "obs_field": return <ObsFieldScene scene={s} />;
    case "obs_silence": return <ObsSilenceScene scene={s} />;
    case "obs_close": return <ObsCloseScene scene={s} />;
    case "obs_end": return <ObsEndScene scene={s} />;
    case "sketch_title": return <SketchTitleScene scene={s} />;
    case "sketch_hook": return <SketchHookScene scene={s} />;
    case "sketch_zeigarnik": return <SketchZeigarnikScene scene={s} />;
    case "sketch_revisit": return <SketchRevisitScene scene={s} />;
    case "sketch_dopamine": return <SketchDopamineScene scene={s} />;
    case "sketch_uncertainty": return <SketchUncertaintyScene scene={s} />;
    case "sketch_compare": return <SketchCompareScene scene={s} />;
    case "sketch_build": return <SketchBuildScene scene={s} />;
    case "sketch_regret": return <SketchRegretScene scene={s} />;
    case "sketch_loss": return <SketchLossScene scene={s} />;
    case "sketch_romeo": return <SketchRomeoScene scene={s} />;
    case "sketch_memory": return <SketchMemoryScene scene={s} />;
    case "sketch_moon": return <SketchMoonScene scene={s} />;
    case "sketch_self": return <SketchSelfScene scene={s} />;
    case "sketch_steps": return <SketchStepsScene scene={s} />;
    case "sketch_end": return <SketchEndScene scene={s} />;
    case "dr_title": return <DrTitleScene scene={s} />;
    case "dr_hook": return <DrHookScene scene={s} />;
    case "dr_curve": return <DrCurveScene scene={s} />;
    case "dr_film": return <DrFilmScene scene={s} />;
    case "dr_brain": return <DrBrainScene scene={s} />;
    case "dr_zeig": return <DrZeigScene scene={s} />;
    case "dr_rewrite": return <DrRewriteScene scene={s} />;
    case "dr_fade": return <DrFadeScene scene={s} />;
    case "dr_self": return <DrSelfScene scene={s} />;
    case "dr_song": return <DrSongScene scene={s} />;
    case "dr_numbers": return <DrNumbersScene scene={s} />;
    case "dr_reunion": return <DrReunionScene scene={s} />;
    case "dr_case": return <DrCaseScene scene={s} />;
    case "dr_truth": return <DrTruthScene scene={s} />;
    case "dr_steps": return <DrStepsScene scene={s} />;
    case "dr_end": return <DrEndScene scene={s} />;
    case "nt_title": return <NtTitleScene scene={s} />;
    case "nt_hook": return <NtHookScene scene={s} />;
    case "nt_triad": return <NtTriadScene scene={s} />;
    case "nt_exposure": return <NtExposureScene scene={s} />;
    case "nt_distance": return <NtDistanceScene scene={s} />;
    case "nt_bridge": return <NtBridgeScene scene={s} />;
    case "nt_scent": return <NtScentScene scene={s} />;
    case "nt_similar": return <NtSimilarScene scene={s} />;
    case "nt_disclose": return <NtDiscloseScene scene={s} />;
    case "nt_fail": return <NtFailScene scene={s} />;
    case "nt_romeo": return <NtRomeoScene scene={s} />;
    case "nt_five": return <NtFiveScene scene={s} />;
    case "nt_numbers": return <NtNumbersScene scene={s} />;
    case "nt_lastbus": return <NtLastBusScene scene={s} />;
    case "nt_steps": return <NtStepsScene scene={s} />;
    case "nt_end": return <NtEndScene scene={s} />;
    case "td_title": return <TdTitleScene scene={s} />;
    case "td_hook": return <TdHookScene scene={s} />;
    case "td_bonus": return <TdBonusScene scene={s} />;
    case "td_chem": return <TdChemScene scene={s} />;
    case "td_wane": return <TdWaneScene scene={s} />;
    case "td_shift": return <TdShiftScene scene={s} />;
    case "td_years": return <TdYearsScene scene={s} />;
    case "td_attach": return <TdAttachScene scene={s} />;
    case "td_trauma": return <TdTraumaScene scene={s} />;
    case "td_want": return <TdWantScene scene={s} />;
    case "td_numbers": return <TdNumbersScene scene={s} />;
    case "td_counter": return <TdCounterScene scene={s} />;
    case "td_scene": return <TdSceneScene scene={s} />;
    case "td_body": return <TdBodyScene scene={s} />;
    case "td_steps": return <TdStepsScene scene={s} />;
    case "td_end": return <TdEndScene scene={s} />;
    case "sp_title": return <SpTitleScene scene={s} />;
    case "sp_hook": return <SpHookScene scene={s} />;
    case "sp_process": return <SpProcessScene scene={s} />;
    case "sp_clock": return <SpClockScene scene={s} />;
    case "sp_scale": return <SpScaleScene scene={s} />;
    case "sp_two": return <SpTwoScene scene={s} />;
    case "sp_self": return <SpSelfScene scene={s} />;
    case "sp_bond": return <SpBondScene scene={s} />;
    case "sp_guilt": return <SpGuiltScene scene={s} />;
    case "sp_badiou": return <SpBadiouScene scene={s} />;
    case "sp_sartre": return <SpSartreScene scene={s} />;
    case "sp_counter": return <SpCounterScene scene={s} />;
    case "sp_rain": return <SpRainScene scene={s} />;
    case "sp_numbers": return <SpNumbersScene scene={s} />;
    case "sp_steps": return <SpStepsScene scene={s} />;
    case "sp_end": return <SpEndScene scene={s} />;
    case "life_title": return <LifeTitle scene={s} />;
    case "life_intro": return <LifeIntro scene={s} />;
    case "life_curve": return <LifeCurveSceneExport scene={s} />;
    case "life_end": return <LifeEnd scene={s} />;
    case "life_overview": return <LifeOverview scene={s} />;
    case "cine_title": return <CineTitleScene scene={s} />;
    case "cine_house": return <CineHouseScene scene={s} />;
    case "cine_ledger": return <CineLedgerScene scene={s} />;
    case "cine_train": return <CineTrainScene scene={s} />;
    case "cine_body": return <CineBodyScene scene={s} />;
    case "cine_family": return <CineFamilyScene scene={s} />;
    case "cine_apple": return <CineAppleScene scene={s} />;
    case "cine_room": return <CineRoomScene scene={s} />;
    case "cine_violin": return <CineViolinScene scene={s} />;
    case "cine_verdict": return <CineVerdictScene scene={s} />;
    case "cine_science": return <CineScienceScene scene={s} />;
    case "cine_system": return <CineSystemScene scene={s} />;
    case "cine_alien": return <CineAlienScene scene={s} />;
    case "cine_you": return <CineYouScene scene={s} />;
    case "cine_tram": return <CineTramScene scene={s} />;
    case "cine_end": return <CineEndScene scene={s} />;
    default: return null;
  }
};

/** 场景淡入淡出 */
const Fade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const brief = SUBSTYLE !== "classic";
  const inP = Math.min(1, f / (SUBSTYLE === "briefing" ? 7 : 12));
  const outP = Math.min(1, (durationInFrames - f) / (SUBSTYLE === "briefing" ? 6 : 10));
  // briefing / letter / observatory 用硬切，避免每镜之间出现黑场；classic 保留淡入淡出
  const a = brief ? 1 : Math.min(inP, outP);
  const s = brief
    ? 1
    : inP < 1
      ? 0.94 + 0.06 * inP
      : 1 - 0.035 * (1 - outP);
  return (
    <AbsoluteFill style={{ opacity: Math.max(0, a), transform: `scale(${s})` }}>
      {children}
    </AbsoluteFill>
  );
};

/** 切换时的光扫：更宽的光带 + 短暂提亮，让硬切变柔 */
const Sweep: React.FC = () => {
  const f = useCurrentFrame();
  const p = Math.min(1, f / 16);
  if (p >= 1 || SUBSTYLE === "letter" || SUBSTYLE === "cine") return null;
  const flash = Math.max(0, 1 - f / 6) * 0.08;
  return (
    <>
      <AbsoluteFill
        style={{
          background: `linear-gradient(104deg, transparent ${p * 140 - 52}%, ${
            SUBSTYLE === "life"
              ? "rgba(216,174,110,0.14)"
              : SUBSTYLE === "briefing"
              ? "rgba(111,227,255,0.13)"
              : SUBSTYLE === "darkroom"
                ? "rgba(214,170,110,0.14)"
                : SUBSTYLE === "letter"
                ? "rgba(180,140,96,0.16)"
                : SUBSTYLE === "observatory"
                  ? "rgba(158,144,232,0.15)"
                  : SUBSTYLE === "sketch"
                    ? "rgba(143,169,184,0.13)"
                    : SUBSTYLE === "nocturne"
                      ? "rgba(168,214,230,0.14)"
                    : SUBSTYLE === "tide"
                      ? "rgba(159,198,201,0.14)"
                      : SUBSTYLE === "split"
                        ? "rgba(223,165,94,0.15)"
                    : "rgba(255,244,214,0.13)"
          } ${p * 140}%, transparent ${p * 140 + 52}%)`,
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            SUBSTYLE === "life"
              ? "rgba(250,240,222,1)"
              : SUBSTYLE === "briefing"
              ? "rgba(220,245,255,1)"
              : SUBSTYLE === "darkroom"
                ? "rgba(250,236,214,1)"
                : SUBSTYLE === "letter"
                ? "rgba(250,240,220,1)"
                : SUBSTYLE === "observatory"
                  ? "rgba(228,222,255,1)"
                  : SUBSTYLE === "sketch"
                    ? "rgba(226,236,240,1)"
                    : SUBSTYLE === "nocturne"
                      ? "rgba(250,240,222,1)"
                    : SUBSTYLE === "tide"
                      ? "rgba(246,238,222,1)"
                      : SUBSTYLE === "split"
                        ? "rgba(250,238,220,1)"
                    : "rgba(255,248,238,1)",
          opacity: flash,
          pointerEvents: "none",
        }}
      />
    </>
  );
};

/** 镜头转场：按镜头序号轮换 4 种形态，避免每期都是同一道光扫 */
const ACCENT: Record<string, string> = {
  darkroom: "#E8A45C",
  briefing: "#6FE3FF",
  observatory: "#9E90E8",
  sketch: "#8FA9B8",
  letter: "#B48C60",
  nocturne: "#A8D6E6",
  tide: "#9FC6C9",
  split: "#DFA55E",
  life: "#D8AE6E",
  cine: "#F0B45E",
  classic: "#F0D39C",
};

/** 半透明版本：马赛克块用，不能变成黑场 */
const ACCENT_SOFT: Record<string, string> = {
  darkroom: "rgba(232,164,92,0.16)",
  briefing: "rgba(111,227,255,0.14)",
  observatory: "rgba(158,144,232,0.15)",
  sketch: "rgba(143,169,184,0.14)",
  letter: "rgba(180,140,96,0.16)",
  nocturne: "rgba(168,214,230,0.14)",
  tide: "rgba(159,198,201,0.14)",
  split: "rgba(223,165,94,0.15)",
  life: "rgba(216,174,110,0.15)",
  cine: "rgba(240,180,94,0.15)",
  classic: "rgba(240,211,156,0.15)",
};


/** split：覆盖式转场——切镜瞬间整屏盖住再揭开，5 种形态轮换，杜绝硬切 */
const SplitVeil: React.FC<{ index: number }> = ({ index }) => {
  const f = useCurrentFrame();
  if (index === 0) return null;
  const sc = SCENES[index];
  const tone = SPLIT_TONES[(sc?.tone as string) ?? "title"] ?? SPLIT_TONES.title;
  const light = Boolean(tone.light);
  const p = Math.min(1, f / 22);
  const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  if (e >= 1) return null;
  const base = light ? "rgb(236,228,212)" : "rgb(9,7,5)";
  const glow = light ? "rgba(170,116,54,0.34)" : "rgba(226,170,104,0.30)";
  const mask = (m: string): React.CSSProperties => ({ maskImage: m, WebkitMaskImage: m } as React.CSSProperties);
  const kind = (index - 1) % 5;

  // 辅层：暖光漏（不承担遮罩，只做质感）
  const leak = (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${20 + ((index * 23) % 60)}% ${18 + ((index * 17) % 50)}%, ${glow} 0%, transparent 55%)`,
        mixBlendMode: "screen",
        opacity: (1 - e) * (light ? 0.5 : 0.7),
      }}
    />
  );

  if (kind === 0) {
    // 圆形光圈：焦点位置逐镜轮换
    const pts = ["58% 44%", "36% 58%", "68% 38%", "46% 52%", "72% 62%"][index % 5];
    const r = e * 168;
    return (
      <>
        <AbsoluteFill style={{ background: base, ...mask(`radial-gradient(circle at ${pts}, transparent ${Math.max(0, r - 26)}%, black ${r}%)`) }} />
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${pts}, ${glow} 0%, transparent 52%)`, mixBlendMode: "screen", opacity: (1 - e) * 0.85 }} />
        {leak}
      </>
    );
  }
  if (kind === 1) {
    // 斜向擦除：左右交替
    const dir = index % 2 === 0 ? 1 : -1;
    const pos = dir > 0 ? e * 142 - 21 : 121 - e * 142;
    return (
      <>
        <AbsoluteFill style={{ background: base, ...mask(`linear-gradient(104deg, transparent ${pos - 20}%, black ${pos + 20}%)`) }} />
        <AbsoluteFill
          style={{
            background: `linear-gradient(104deg, transparent ${pos - 22}%, ${glow} ${pos}%, transparent ${pos + 22}%)`,
            mixBlendMode: "screen",
          }}
        />
        {leak}
      </>
    );
  }
  if (kind === 2) {
    // 墨晕：柔边椭圆扩散
    const pts = index % 2 === 0 ? "44% 54%" : "62% 46%";
    const r = e * 132;
    return (
      <>
        <AbsoluteFill
          style={{
            background: base,
            ...mask(`radial-gradient(ellipse 118% 96% at ${pts}, transparent ${Math.max(0, r - 44)}%, black ${r}%)`),
          }}
        />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${pts}, ${glow} 0%, transparent 48%)`, mixBlendMode: "screen", opacity: (1 - e) * 0.9 }} />
        {leak}
      </>
    );
  }
  if (kind === 3) {
    // 横条错峰：十条依次右退
    const n = 10;
    return (
      <>
        <AbsoluteFill>
          {Array.from({ length: n }).map((_, i) => {
            const delay = (i % 4) * 0.055;
            const q = Math.min(1, Math.max(0, (p - delay) / (1 - delay)));
            const ee = 1 - Math.pow(1 - q, 3);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: `${i * 10}%`,
                  height: "10.4%",
                  background: base,
                  transform: `translateX(${ee * 101}%)`,
                }}
              />
            );
          })}
        </AbsoluteFill>
        {leak}
      </>
    );
  }
  // 上推：整屏向上退场
  return (
    <>
      <AbsoluteFill style={{ background: base, transform: `translateY(${-e * 102}%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(0deg, transparent 0%, ${glow} 48%, transparent 100%)`, mixBlendMode: "screen", opacity: (1 - e) * 0.7 }} />
      {leak}
    </>
  );
};

/** life：覆盖式转场——切镜瞬间整屏盖住再揭开，7 种形态轮换 */
const LifeVeil: React.FC<{ index: number }> = ({ index }) => {
  const f = useCurrentFrame();
  if (index === 0) return null;
  const p = Math.min(1, f / 14);
  const e = p < 0.45 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  if (e >= 1) return null;
  const kind = (index - 1) % 7;
  const BG = "#05060a";
  const GOLD = "rgba(216,174,110,0.55)";
  const soft = "rgba(216,174,110,0.16)";
  const maskStyle = (m: string) => ({ maskImage: m, WebkitMaskImage: m } as React.CSSProperties);

  if (kind === 0) {
    const r = e * 165;
    return (
      <AbsoluteFill style={{ ...maskStyle(`radial-gradient(circle at 46% 46%, transparent ${r}%, #000 ${r + 1}%)`), background: BG, pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 46% 46%, transparent ${Math.max(0, r - 20)}%, ${GOLD} ${r}%, transparent ${r + 4}%)`, mixBlendMode: "screen" }} />
      </AbsoluteFill>
    );
  }
  if (kind === 1) {
    const pos = -45 + e * 175;
    return (
      <AbsoluteFill style={{ ...maskStyle(`linear-gradient(102deg, transparent ${pos - 28}%, #000 ${pos}%)`), background: BG, pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: `linear-gradient(102deg, transparent ${pos - 32}%, ${GOLD} ${pos - 1}%, transparent ${pos + 2}%)`, mixBlendMode: "screen" }} />
      </AbsoluteFill>
    );
  }
  if (kind === 2) {
    return (
      <AbsoluteFill style={{ background: BG, transform: `translateY(${-e * 104}%)`, pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: `linear-gradient(0deg, transparent 80%, ${GOLD} 99%, transparent 100%)` }} />
      </AbsoluteFill>
    );
  }
  if (kind === 3) {
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const ee = Math.min(1, Math.max(0, (e - i * 0.035) / 0.72));
          return (
            <div key={i} style={{ position: "absolute", left: `${(i * 100) / 9}%`, width: `${100 / 9 + 0.2}%`, top: 0, height: "100%", background: BG, transform: `translateY(${-ee * 104}%)`, borderRight: `1px solid ${soft}` }} />
          );
        })}
      </AbsoluteFill>
    );
  }
  if (kind === 4) {
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: "51%", height: "100%", background: BG, transform: `translateX(${-e * 102}%)`, borderRight: `1px solid ${GOLD}` }} />
        <div style={{ position: "absolute", right: 0, top: 0, width: "51%", height: "100%", background: BG, transform: `translateX(${e * 102}%)`, borderLeft: `1px solid ${GOLD}` }} />
      </AbsoluteFill>
    );
  }
  if (kind === 5) {
    const r = e * 178;
    return (
      <AbsoluteFill style={{ ...maskStyle(`radial-gradient(circle at 78% 38%, transparent ${r}%, #000 ${r + 1}%)`), background: BG, pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 78% 38%, transparent ${Math.max(0, r - 22)}%, ${soft} ${r}%, transparent ${r + 3}%)`, mixBlendMode: "screen" }} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: "-10%", top: 0, width: "70%", height: "130%", background: BG, transform: `translate(${-e * 112}%, ${-e * 26}%)`, borderRight: `1px solid ${GOLD}` }} />
      <div style={{ position: "absolute", right: "-10%", top: 0, width: "70%", height: "130%", background: BG, transform: `translate(${e * 112}%, ${e * 26}%)`, borderLeft: `1px solid ${GOLD}` }} />
    </AbsoluteFill>
  );
};

/** cine：8 种覆盖式转场，按新镜头底色取遮罩色，相邻不重复 */
const CineVeil: React.FC<{ index: number }> = ({ index }) => {
  const f = useCurrentFrame();
  if (index === 0) return null;
  const sc = SCENES[index];
  const tone = CTONES[(sc?.tone as CToneKey) ?? "night"] ?? CTONES.night;
  const light = Boolean(tone.light);
  const p = Math.min(1, f / 24);
  const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  if (e >= 1) return null;
  const base = light ? "rgb(231,220,198)" : "rgb(4,7,10)";
  const glow = light ? "rgba(160,90,50,0.26)" : "rgba(240,180,94,0.26)";
  const mask = (m: string): React.CSSProperties => ({ maskImage: m, WebkitMaskImage: m } as React.CSSProperties);
  const kind = (index - 1) % 8;
  const leak = (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${18 + ((index * 23) % 64)}% ${16 + ((index * 19) % 52)}%, ${glow} 0%, transparent 56%)`,
        mixBlendMode: "screen",
        opacity: (1 - e) * (light ? 0.45 : 0.7),
        pointerEvents: "none",
      }}
    />
  );

  if (kind === 0) {
    const pts = ["56% 44%", "38% 56%", "68% 40%", "46% 52%"][index % 4];
    const r = e * 172;
    return (
      <>
        <AbsoluteFill style={{ background: base, ...mask(`radial-gradient(circle at ${pts}, transparent ${Math.max(0, r - 24)}%, #000 ${r}%)`), pointerEvents: "none" }} />
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${pts}, ${glow} 0%, transparent 52%)`, mixBlendMode: "screen", opacity: (1 - e) * 0.95, pointerEvents: "none" }} />
        {leak}
      </>
    );
  }
  if (kind === 1) {
    const pos = -62 + e * 224;
    return (
      <>
        <AbsoluteFill style={{ background: base, ...mask(`linear-gradient(104deg, transparent ${pos - 30}%, #000 ${pos + 30}%)`), pointerEvents: "none" }} />
        <AbsoluteFill style={{ background: `linear-gradient(104deg, transparent ${pos - 32}%, ${glow} ${pos}%, transparent ${pos + 32}%)`, mixBlendMode: "screen", pointerEvents: "none" }} />
        {leak}
      </>
    );
  }
  if (kind === 2) {
    const pts = index % 2 === 0 ? "44% 54%" : "62% 44%";
    const r = e * 138;
    return (
      <>
        <AbsoluteFill style={{ background: base, ...mask(`radial-gradient(ellipse 118% 92% at ${pts}, transparent ${Math.max(0, r - 46)}%, #000 ${r}%)`), pointerEvents: "none" }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${pts}, ${glow} 0%, transparent 48%)`, mixBlendMode: "screen", opacity: (1 - e) * 0.85, pointerEvents: "none" }} />
        {leak}
      </>
    );
  }
  if (kind === 3) {
    const n = 9;
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {Array.from({ length: n }).map((_, i) => {
          const delay = (i % 3) * 0.06;
          const q = Math.min(1, Math.max(0, (p - delay) / (1 - delay)));
          const ee = 1 - Math.pow(1 - q, 3);
          return <div key={i} style={{ position: "absolute", left: `${(i * 100) / n}%`, width: `${100 / n + 0.2}%`, top: 0, height: "100%", background: base, transform: `translateY(${-ee * 104}%)`, borderRight: `1px solid ${glow}` }} />;
        })}
      </AbsoluteFill>
    );
  }
  if (kind === 4) {
    return (
      <>
        <AbsoluteFill style={{ background: base, transform: `translateY(${-e * 104}%)`, pointerEvents: "none" }}>
          <AbsoluteFill style={{ background: `linear-gradient(0deg, transparent 76%, ${glow} 99%, transparent 100%)` }} />
        </AbsoluteFill>
        {leak}
      </>
    );
  }
  if (kind === 5) {
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: "51%", height: "100%", background: base, transform: `translateX(${-e * 102}%)`, borderRight: `1px solid ${glow}` }} />
        <div style={{ position: "absolute", right: 0, top: 0, width: "51%", height: "100%", background: base, transform: `translateX(${e * 102}%)`, borderLeft: `1px solid ${glow}` }} />
      </AbsoluteFill>
    );
  }
  if (kind === 6) {
    return (
      <AbsoluteFill style={{ opacity: 1 - e, pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: base }} />
        {Array.from({ length: 14 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: `${(i * 100) / 14 + e * 2}%`, top: 0, width: `${100 / 14}%`, height: "100%", borderRight: `1px solid ${glow}`, opacity: 0.5 }} />
        ))}
      </AbsoluteFill>
    );
  }
  return (
    <>
      <AbsoluteFill style={{ background: base, opacity: 1 - e, pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: `linear-gradient(102deg, transparent ${-40 + e * 180}%, ${glow} ${-20 + e * 180}%, transparent ${e * 180}%)`, mixBlendMode: "screen", opacity: 1 - e * 0.6, pointerEvents: "none" }} />
    </>
  );
};

const SceneTransition: React.FC<{ index: number }> = ({ index }) => {
  const f = useCurrentFrame();
  if (SUBSTYLE === "cine") return <CineVeil index={index} />;
  if (SUBSTYLE === "split") return <SplitVeil index={index} />;
  if (SUBSTYLE === "life") return <LifeVeil index={index} />;
  if (index === 0 || f > 16) return null;
  const accent = ACCENT[SUBSTYLE] ?? "#F0D39C";
  const pick = SUBSTYLE === "tide" || SUBSTYLE === "split" ? (index % 2 === 0 ? 0 : 1) : (index * 7 + 3) % 4;
  if (pick === 0) return <Sweep />;
  if (pick === 1) return <WipeBars f={f} start={0} dur={16} count={11} color={accent} />;
  if (pick === 2) return <GlitchSlices f={f} start={0} dur={9} count={8} color={accent} />;
  return <MosaicReveal f={f} start={0} cols={14} rows={8} color={ACCENT_SOFT[SUBSTYLE] ?? "rgba(240,211,156,0.15)"} />;
};

/** 字幕：支持主字幕与第二句 */
const Subs: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const has2 = Boolean(scene.sub2);
  const midF = Math.floor(durationInFrames * 0.5);
  const a1 = has2
    ? Math.min(Math.max(0, (f - 14) / 13), Math.max(0, 1 - (f - (midF - 8)) / 10))
    : Math.min(Math.max(0, (f - 14) / 13), Math.max(0, (durationInFrames - f) / 12));
  const a2 = has2 ? Math.min(Math.max(0, (f - midF) / 13), Math.max(0, (durationInFrames - f) / 12)) : 0;
  return (
    <>
      {scene.sub ? <Subtitle text={scene.sub} alpha={a1} /> : null}
      {has2 && scene.sub2 ? <Subtitle text={scene.sub2} alpha={a2} /> : null}
    </>
  );
};

/** cine 风格字幕：底部居中两行同屏；**关键词** 自动金色；无逐行底色 */
const CineSub: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const light = Boolean(CTONES[(scene.tone as CToneKey) ?? "night"]?.light);
  const a1 = Math.min(1, Math.max(0, (f + 6) / 6), Math.max(0, (durationInFrames - f) / 10));
  const a2 = Math.min(1, Math.max(0, (f + 4) / 6), Math.max(0, (durationInFrames - f) / 10));
  const ink = light ? "#241E18" : "#F5EDDC";
  const gold = light ? "#8A4A16" : "#E9C27A";
  const rich = (text: string) =>
    text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <span key={i} style={{ color: gold, fontWeight: 900 }}>{part.slice(2, -2)}</span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );
  const line = (text?: string, a = 0) =>
    text ? (
      <div
        style={{
          opacity: a,
          maxWidth: 1740,
          fontFamily: FONT,
          fontSize: 70,
          lineHeight: 1.3,
          letterSpacing: 1.4,
          color: ink,
          textAlign: "center",
          textShadow: light
            ? "0 1px 0 rgba(255,250,240,0.65), 0 0 22px rgba(246,239,224,0.60)"
            : "0 2px 14px rgba(0,0,0,1), 0 0 30px rgba(0,0,0,0.95)",
        }}
      >
        {rich(text)}
      </div>
    ) : null;
  return (
    <>
      {scene.sub || scene.sub2 ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300, background: light ? "linear-gradient(0deg, rgba(226,214,192,0.46) 0%, rgba(226,214,192,0.12) 56%, transparent 100%)" : "linear-gradient(0deg, rgba(3,6,10,0.68) 0%, rgba(3,6,10,0.18) 56%, transparent 100%)", pointerEvents: "none" }} />
      ) : null}
      <div style={{ position: "absolute", left: 90, right: 90, bottom: 40, height: 240, pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: scene.sub2 ? 128 : 0 }}>{line(scene.sub, a1)}</div>
        {scene.sub2 ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>{line(scene.sub2, a2)}</div> : null}
      </div>
    </>
  );
};

/** letter 风格字幕：左下、纸底墨字、56px（抖音小窗可读） */
const LetterSub: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const has2 = Boolean(scene.sub2);
  const midF = Math.floor(durationInFrames * 0.48);
  const a1 = has2
    ? Math.min(Math.max(0, (f - 12) / 12), Math.max(0, 1 - (f - (midF - 8)) / 10))
    : Math.min(Math.max(0, (f - 12) / 12), Math.max(0, (durationInFrames - f) / 12));
  const a2 = has2 ? Math.min(Math.max(0, (f - midF) / 12), Math.max(0, (durationInFrames - f) / 12)) : 0;
  const dark = true;
  const render = (text?: string | null, a = 0) =>
    text ? (
      <div
        style={{
          position: "absolute",
          left: 96,
          right: 380,
          top: 884,
          opacity: a,
          fontFamily: FONT,
          fontSize: 56,
          lineHeight: 1.45,
          letterSpacing: 1.2,
          color: dark ? "#F2E3C8" : "#241E18",
          textShadow: dark ? "0 2px 12px rgba(0,0,0,0.8)" : "0 1px 0 rgba(255,250,240,0.55)",
        }}
      >
        <span
          style={{
            background: dark
              ? "linear-gradient(90deg, rgba(18,14,10,0.66) 0%, rgba(18,14,10,0.42) 82%, rgba(18,14,10,0) 100%)"
              : "linear-gradient(90deg, rgba(18,14,10,0.62) 0%, rgba(18,14,10,0.42) 82%, rgba(18,14,10,0) 100%)",
            padding: "6px 18px 8px 12px",
            boxDecorationBreak: "clone",
            WebkitBoxDecorationBreak: "clone",
          }}
        >
          {text}
        </span>
      </div>
    ) : null;
  return (
    <>
      {render(scene.sub, a1)}
      {has2 ? render(scene.sub2, a2) : null}
    </>
  );
};

/** letter：只在少数镜头进入时给转场声，其余硬切 */
const LETTER_TRANSITION_AT = new Set([5, 7, 11]);

/** sketch 风格字幕：左下、工程图引注（金色小方块 + 虚线引线） */
const SketchSub: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const has2 = Boolean(scene.sub2);
  const midF = Math.floor(durationInFrames * 0.38);
  const a1 = has2
    ? Math.min(Math.max(0, (f + 6) / 8), Math.max(0, 1 - (f - (midF - 8)) / 10))
    : Math.min(Math.max(0, (f + 6) / 8), Math.max(0, (durationInFrames - f) / 12));
  const a2 = has2 ? Math.min(Math.max(0, (f - midF) / 12), Math.max(0, (durationInFrames - f) / 12)) : 0;
  if (!scene.sub && !scene.sub2) return null;
  const render = (text?: string | null, a = 0) =>
    text ? (
      <div
        style={{
          position: "absolute",
          left: 132,
          right: 420,
          top: 888,
          opacity: a,
          fontFamily: FONT,
          fontSize: 56,
          lineHeight: 1.42,
          letterSpacing: 1.5,
          color: "#F2E9D8",
          textShadow: "0 2px 14px rgba(0,0,0,0.92), 0 0 3px rgba(0,0,0,0.9)",
        }}
      >
        <span style={{ background: "linear-gradient(90deg, rgba(5,7,10,0.72) 0%, rgba(5,7,10,0.5) 76%, rgba(5,7,10,0) 100%)", padding: "6px 20px 8px 10px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{text}</span>
      </div>
    ) : null;
  return (
    <>
      <div style={{ position: "absolute", left: 96, top: 902, width: 16, height: 16, background: "#D8AE6E", opacity: Math.max(a1, a2), boxShadow: "0 0 12px rgba(216,174,110,0.55)" }} />
      <div style={{ position: "absolute", left: 112, top: 909, width: 20, height: 1, background: "rgba(216,174,110,0.7)", opacity: Math.max(a1, a2) }} />
      {render(scene.sub, a1)}
      {has2 ? render(scene.sub2, a2) : null}
    </>
  );
};

/** darkroom 风格字幕：底部居中、琥珀暖白、56px（抖音小窗可读） */
const DarkroomSub: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const has2 = Boolean(scene.sub2);
  const midF = Math.floor(durationInFrames * 0.46);
  const a1 = has2
    ? Math.min(Math.max(0, (f + 6) / 10), Math.max(0, 1 - (f - (midF - 8)) / 10))
    : Math.min(Math.max(0, (f + 6) / 10), Math.max(0, (durationInFrames - f) / 12));
  const a2 = has2
    ? Math.min(Math.max(0, (f - midF) / 12), Math.max(0, (durationInFrames - f) / 12))
    : 0;
  const render = (text?: string | null, a = 0) =>
    text ? (
      <div
        style={{
          position: "absolute",
          bottom: 62,
          left: 360,
          right: 360,
          textAlign: "center",
          opacity: a,
          fontFamily: FONT,
          fontSize: 56,
          lineHeight: 1.42,
          letterSpacing: 1.6,
          color: "#F0E7D6",
          textShadow: "0 2px 16px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)",
        }}
      >
        <span
          style={{
            background:
              "linear-gradient(90deg, rgba(6,6,5,0) 0%, rgba(6,6,5,0.62) 14%, rgba(6,6,5,0.62) 86%, rgba(6,6,5,0) 100%)",
            padding: "8px 30px 10px 30px",
            boxDecorationBreak: "clone",
            WebkitBoxDecorationBreak: "clone",
          }}
        >
          {text}
        </span>
      </div>
    ) : null;
  return (
    <>
      {render(scene.sub, a1)}
      {has2 ? render(scene.sub2, a2) : null}
    </>
  );
};

/** nocturne 风格字幕：底部居中，按每镜底色自动切深/浅字 */
const NightSub: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const tone = TONES[(scene as any).tone as string] ?? TONES.title;
  const onLight = Boolean(tone.light);
  const has2 = Boolean(scene.sub2);
  const midF = Math.floor(durationInFrames * 0.48);
  const a1 = has2
    ? Math.min(Math.max(0, (f + 6) / 10), Math.max(0, 1 - (f - (midF - 8)) / 10))
    : Math.min(Math.max(0, (f + 6) / 10), Math.max(0, (durationInFrames - f) / 12));
  const a2 = has2 ? Math.min(Math.max(0, (f - midF) / 12), Math.max(0, (durationInFrames - f) / 12)) : 0;
  const text = onLight ? "#2C2218" : "#F6EFE2";
  const bg = onLight ? "rgba(250,246,238,0.80)" : "rgba(6,8,12,0.66)";
  const render = (t?: string | null, a = 0) =>
    t ? (
      <div
        style={{
          position: "absolute",
          bottom: 62,
          left: 240,
          right: 240,
          textAlign: "center",
          opacity: a,
          fontFamily: FONT,
          fontSize: 56,
          lineHeight: 1.42,
          letterSpacing: 1.6,
          color: text,
          textShadow: onLight ? "0 1px 0 rgba(255,255,255,0.4)" : "0 2px 16px rgba(0,0,0,0.95)",
        }}
      >
        <span
          style={{
            background: bg,
            padding: "8px 28px 10px 28px",
            borderRadius: 7,
            boxDecorationBreak: "clone",
            WebkitBoxDecorationBreak: "clone",
          }}
        >
          {t}
        </span>
      </div>
    ) : null;
  return (
    <>
      {render(scene.sub, a1)}
      {has2 ? render(scene.sub2, a2) : null}
    </>
  );
};

/** tide 风格字幕：底部居中，sub/sub2 同时显示（不切换，避免跳字），按海色基调切深/浅字 */
const TideSub: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const tone = TIDE_TONES[(scene as any).tone as string] ?? TIDE_TONES.title;
  const onLight = Boolean(tone.light);
  if (!scene.sub) return null;
  const a = Math.min(Math.max(0, (f + 6) / 10), Math.max(0, (durationInFrames - f) / 12));
  const text = onLight ? "#2C2318" : "#F4EFE4";
  const bg = onLight ? "rgba(250,246,236,0.82)" : "rgba(5,10,16,0.66)";
  return (
    <div
      style={{
        position: "absolute",
        bottom: 62,
        left: 200,
        right: 200,
        textAlign: "center",
        opacity: a,
        fontFamily: FONT,
        fontSize: 54,
        lineHeight: 1.4,
        letterSpacing: 1.6,
        color: text,
        textShadow: onLight ? "0 1px 0 rgba(255,255,255,0.4)" : "0 2px 16px rgba(0,0,0,0.95)",
      }}
    >
      <span
        style={{
          background: bg,
          padding: "8px 28px 10px 28px",
          borderRadius: 6,
          boxDecorationBreak: "clone",
          WebkitBoxDecorationBreak: "clone",
        }}
      >
        {scene.sub}
        {scene.sub2 ? (
          <>
            <br />
            {scene.sub2}
          </>
        ) : null}
      </span>
    </div>
  );
};


/** split 风格字幕：底部居中，sub/sub2 同屏显示；浅底切深字 */
const SplitSub: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const tone = SPLIT_TONES[(scene as any).tone as string] ?? SPLIT_TONES.title;
  const onLight = Boolean(tone.light);
  if (!scene.sub) return null;
  const a = Math.min(Math.max(0, (f + 6) / 10), Math.max(0, (durationInFrames - f) / 12));
  const text = onLight ? "#2B241C" : "#F4EFE4";
  const bg = onLight ? "rgba(250,246,236,0.84)" : "rgba(10,8,6,0.68)";
  return (
    <div
      style={{
        position: "absolute",
        bottom: 60,
        left: 200,
        right: 200,
        textAlign: "center",
        opacity: a,
        fontFamily: FONT,
        fontSize: 56,
        lineHeight: 1.42,
        letterSpacing: 1.6,
        color: text,
        textShadow: onLight ? "0 1px 0 rgba(255,255,255,0.4)" : "0 2px 16px rgba(0,0,0,0.95)",
      }}
    >
      <span
        style={{
          background: bg,
          padding: "8px 28px 10px 28px",
          borderRadius: 6,
          boxDecorationBreak: "clone",
          WebkitBoxDecorationBreak: "clone",
        }}
      >
        {scene.sub}
        {scene.sub2 ? (
          <>
            <br />
            {scene.sub2}
          </>
        ) : null}
      </span>
    </div>
  );
};

const TRANSITION_BY_KIND: Record<string, string> = {
  table: "transition-cinematic",
  scoreboard: "transition-maximize",
  file: "transition-swipe",
  timeline: "transition-scroll",
  scope: "transition-whoosh-soft",
  halls: "transition-maximize",
  pulse: "transition-swipe",
  chips: "transition-swoosh",
  talent_radar: "transition-scroll",
  gates: "transition-whoosh-soft",
  worldmap: "transition-swipe",
  routes: "transition-scroll",
  controls: "transition-glitch",
  receipt: "transition-minimize",
  nets: "transition-swoosh",
  letter_title: "custom/hush-whoosh",
  letter_hook: "custom/hush-whoosh",
  letter_dual: "transition-scroll",
  letter_boot: "transition-cinematic",
  letter_quote: "custom/hush-whoosh",
  letter_case: "custom/hush-whoosh",
  letter_def: "custom/hush-whoosh",
  letter_gate: "transition-scroll",
  letter_stats: "custom/hush-whoosh",
  letter_habit: "custom/hush-whoosh",
  letter_brain: "custom/hush-whoosh",
  letter_memory: "custom/hush-whoosh",
  letter_clock: "transition-scroll",
  letter_steps: "custom/hush-whoosh",
  letter_end: "transition-cinematic",
  letter_stage: "transition-cinematic",
  obs_title: "transition-cinematic",
  obs_clock: "transition-scroll",
  obs_define: "transition-swipe",
  obs_lineup: "transition-maximize",
  obs_bench: "transition-whoosh-soft",
  obs_divide: "transition-swoosh",
  obs_arc3: "transition-glitch",
  obs_metr: "transition-swoosh",
  obs_capex: "transition-maximize",
  obs_open: "transition-scroll",
  obs_china: "transition-swipe",
  obs_gaps: "transition-minimize",
  obs_field: "transition-swoosh",
  obs_silence: "transition-chop",
  obs_close: "transition-cinematic",
  obs_end: "transition-minimize",
  sketch_title: "transition-cinematic",
  sketch_hook: "transition-swoosh",
  sketch_zeigarnik: "transition-scroll",
  sketch_revisit: "transition-glitch",
  sketch_dopamine: "transition-whoosh-soft",
  sketch_uncertainty: "transition-maximize",
  sketch_compare: "transition-swipe",
  sketch_build: "transition-scroll",
  sketch_regret: "transition-minimize",
  sketch_loss: "transition-chop",
  sketch_romeo: "transition-glitch",
  sketch_memory: "transition-swoosh",
  sketch_moon: "transition-cinematic",
  sketch_self: "transition-maximize",
  sketch_steps: "transition-swipe",
  sketch_end: "transition-cinematic",
  dr_title: "transition-cinematic",
  dr_hook: "transition-swoosh",
  dr_curve: "transition-scroll",
  dr_film: "transition-swipe",
  dr_brain: "transition-whoosh-soft",
  dr_zeig: "transition-chop",
  dr_rewrite: "transition-glitch",
  dr_fade: "transition-maximize",
  dr_self: "transition-swoosh",
  dr_song: "transition-scroll",
  dr_numbers: "transition-maximize",
  dr_reunion: "transition-minimize",
  dr_case: "transition-swipe",
  dr_truth: "transition-whoosh-soft",
  dr_steps: "transition-scroll",
  dr_end: "transition-cinematic",
  nt_title: "transition-cinematic",
  nt_hook: "transition-whoosh-soft",
  nt_triad: "transition-swipe",
  nt_exposure: "transition-maximize",
  nt_distance: "transition-scroll",
  nt_bridge: "transition-swoosh",
  nt_scent: "transition-whoosh-soft",
  nt_similar: "transition-swipe",
  nt_disclose: "transition-scroll",
  nt_fail: "transition-glitch",
  nt_romeo: "transition-chop",
  nt_five: "transition-maximize",
  nt_numbers: "transition-scroll",
  nt_lastbus: "transition-cinematic",
  nt_steps: "transition-swipe",
  nt_end: "transition-minimize",
  td_title: "transition-cinematic",
  td_hook: "transition-whoosh-soft",
  td_bonus: "transition-swipe",
  td_chem: "transition-swoosh",
  td_wane: "transition-scroll",
  td_shift: "transition-whoosh-soft",
  td_years: "transition-maximize",
  td_attach: "transition-cinematic",
  td_trauma: "transition-glitch",
  td_want: "transition-swoosh",
  td_numbers: "transition-scroll",
  td_counter: "transition-chop",
  td_scene: "transition-swipe",
  td_body: "transition-maximize",
  td_steps: "transition-minimize",
  td_end: "transition-cinematic",
  sp_title: "transition-cinematic",
  sp_hook: "transition-whoosh-soft",
  sp_process: "transition-swipe",
  sp_clock: "transition-scroll",
  sp_scale: "transition-maximize",
  sp_two: "transition-glitch",
  sp_self: "transition-swoosh",
  sp_bond: "transition-scroll",
  sp_guilt: "transition-whoosh-soft",
  sp_badiou: "transition-cinematic",
  sp_sartre: "transition-swoosh",
  sp_counter: "transition-chop",
  sp_rain: "transition-swipe",
  sp_numbers: "transition-maximize",
  sp_steps: "transition-minimize",
  sp_end: "transition-cinematic",
  life_title: "transition-cinematic",
  life_intro: "transition-swipe",
  life_curve: "transition-scroll",
  life_end: "transition-cinematic",
  life_overview: "transition-maximize",
  cine_title: "transition-cinematic",
  cine_house: "transition-whoosh-soft",
  cine_ledger: "transition-swipe",
  cine_train: "transition-scroll",
  cine_body: "transition-whoosh-soft",
  cine_family: "transition-chop",
  cine_apple: "transition-glitch",
  cine_room: "transition-minimize",
  cine_violin: "transition-swoosh",
  cine_verdict: "transition-chop",
  cine_science: "transition-scroll",
  cine_system: "transition-maximize",
  cine_alien: "transition-swipe",
  cine_you: "transition-whoosh-soft",
  cine_tram: "transition-scroll",
  cine_end: "transition-cinematic",
};

const SFX_CUES: { f: number; src: string; v?: number; dur?: number }[] = (() => {
  const out: { f: number; src: string; v?: number; dur?: number }[] = [];

  // 转场按镜头语义分配，不再两种声音轮流
  SCENES.forEach((s, i) => {
    if (i === 0) return;
    const LIFE_TR = ["transition-cinematic", "transition-swipe", "transition-scroll", "transition-maximize", "transition-swoosh", "transition-whoosh-soft", "transition-chop"];
    out.push({
      f: sec(s.start) - 2,
      src: SUBSTYLE === "life" ? LIFE_TR[(i - 1) % LIFE_TR.length] : TRANSITION_BY_KIND[s.kind] ?? (SUBSTYLE === "letter" ? "custom/hush-whoosh" : "transition-swoosh"),
      v: SUBSTYLE === "letter" ? 0.055 : SUBSTYLE === "cine" ? 0.05 : 0.2,
    });
  });

  SCENES.forEach((s) => {
    const f0 = sec(s.start);
    switch (s.kind) {
      case "table":
        if (s.mode === "open") {
          out.push({ f: f0 + 2, src: "u7", v: 0.26 });
          out.push({ f: f0 + 10, src: "riser-short", v: 0.18 });
          out.push({ f: f0 + 14, src: "impact-soft", v: 0.34 });
          [12, 17, 22, 27].forEach((d) =>
            out.push({ f: f0 + d, src: "tick-soft", v: 0.13 }),
          );
          // 美国 / 中国 座位牌砸下：下坠风声 + 落地音，与动画帧同步
          out.push({ f: f0 + 38, src: "transition-swoosh", v: 0.2 }); // 嗖声与落地同帧
          out.push({ f: f0 + 40, src: "transition-swoosh", v: 0.2 });
          out.push({ f: f0 + 35, src: "pop-drop", v: 0.32 }); // pop-drop 自带 0.106s 前置静音，提前 3 帧对齐落地
          out.push({ f: f0 + 38, src: "impact-soft", v: 0.22 });
          out.push({ f: f0 + 37, src: "pop-drop", v: 0.3 });
          out.push({ f: f0 + 40, src: "impact-soft", v: 0.26 });
        } else {
          out.push({ f: f0, src: "u10", v: 0.24 });
          out.push({ f: f0 + 8, src: "impact-cinematic", v: 0.38 });
          out.push({ f: f0 + 26, src: "u9", v: 0.22 });
        }
        break;

      case "scoreboard":
        out.push({ f: f0 + 8, src: "data-reveal", v: 0.22 });
        out.push({ f: f0 + 36, src: "confirm-chime", v: 0.16 }); // 84% 判定落定
        [32, 39, 46].forEach((d) => out.push({ f: f0 + d, src: "tick-soft", v: 0.18 }));
        out.push({ f: f0 + 48, src: "impact-soft", v: 0.24 });
        break;

      case "file":
        out.push({ f: f0 + 8, src: "k1", v: 0.22 });
        out.push({ f: f0 + 24, src: "k2", v: 0.2 });
        out.push({ f: f0 + 32, src: "impact-soft", v: 0.18 });
        break;

      case "timeline":
        out.push({ f: f0 + 8, src: "data-reveal", v: 0.16 });
        for (let k = 0; k < 6; k++) out.push({ f: f0 + 28 + k * 6, src: "m1", v: 0.24 });
        out.push({ f: f0 + 180, src: "u9", v: 0.24 });
        break;

      case "scope":
        out.push({ f: f0 + 10, src: "data-reveal", v: 0.24 });
        out.push({ f: f0 + 12, src: "riser-short", v: 0.16 });
        out.push({ f: f0 + 176, src: "u7", v: 0.2 });
        break;

      case "halls":
        out.push({ f: f0 + 10, src: "data-reveal", v: 0.24 });
        out.push({ f: f0 + 34, src: "confirm-glass", v: 0.18 });
        out.push({ f: f0 + 36, src: "tick-soft", v: 0.16 });
        break;

      case "pulse":
        out.push({ f: f0 + 6, src: "impact-soft", v: 0.26 });
        out.push({ f: f0 + 14, src: "data-reveal", v: 0.18 });
        out.push({ f: f0 + 30, src: "u7", v: 0.18 });
        break;

      case "chips":
        [10, 16, 22].forEach((d) => out.push({ f: f0 + d, src: "pop-pluck", v: 0.26 }));
        out.push({ f: f0 + 30, src: "impact-punch", v: 0.3 });
        out.push({ f: f0 + 34, src: "u7", v: 0.18 });
        break;

      case "talent_radar":
        [10, 18, 26].forEach((d) => out.push({ f: f0 + d, src: "tick-soft", v: 0.18 }));
        out.push({ f: f0 + 40, src: "confirm-chime", v: 0.16 });
        break;

      case "gates":
        out.push({ f: f0 + 8, src: "riser-short", v: 0.16 });
        out.push({ f: f0 + 172, src: "u9", v: 0.28 });
        out.push({ f: f0 + 180, src: "confirm-glass", v: 0.16 });
        break;

      case "worldmap":
        out.push({ f: f0, src: "u10", v: 0.2 });
        out.push({ f: f0 + 8, src: "data-reveal", v: 0.22 });
        out.push({ f: f0 + 24, src: "confirm-glass", v: 0.2 });
        out.push({ f: f0 + 30, src: "tick-soft", v: 0.14 });
        break;

      case "routes":
        [12, 18, 24].forEach((d) => out.push({ f: f0 + d, src: "tick", v: 0.22 }));
        out.push({ f: f0 + 30, src: "data-reveal", v: 0.18 });
        break;

      case "controls":
        out.push({ f: f0 + 6, src: "impact-punch", v: 0.3 });
        out.push({ f: f0 + 42, src: "transition-chop", v: 0.3 });
        out.push({ f: f0 + 42, src: "u7", v: 0.2 });
        out.push({ f: f0 + 42, src: "impact-cinematic", v: 0.3 });
        break;

      case "receipt":
        out.push({ f: f0 + 8, src: "k1", v: 0.2 });
        out.push({ f: f0 + 18, src: "k2", v: 0.18 });
        out.push({ f: f0 + 88, src: "k4", v: 0.3 });
        break;

      case "nets":
        out.push({ f: f0 + 8, src: "confirm-chime", v: 0.18 });
        out.push({ f: f0 + 16, src: "tick-soft", v: 0.16 });
        break;

      /* ---------- letter：每镜一个轻动作音；4 个关键点双层冲击 ---------- */
      case "letter_title":
        out.push({ f: f0 + 40, src: "custom/wax-stamp", v: 0.36 });
        out.push({ f: f0 + 40, src: "custom/sub-drop", v: 0.22 });
        out.push({ f: f0 + 40, src: "u7", v: 0.14 });
        break;

      case "letter_hook":
        out.push({ f: f0 + 10, src: "custom/paper-slide", v: 0.09 });
        out.push({ f: f0 + 58, src: "custom/soft-tick", v: 0.06 });
        break;

      case "letter_dual":
        out.push({ f: f0 + 22, src: "custom/paper-slide", v: 0.1 });
        break;

      case "letter_boot":
        out.push({ f: f0 + 6, src: "custom/paper-slide", v: 0.08 });
        out.push({ f: f0 + 116, src: "custom/sub-drop", v: 0.38 });
        out.push({ f: f0 + 116, src: "custom/wax-stamp", v: 0.24 });
        out.push({ f: f0 + 116, src: "u7", v: 0.14 });
        break;

      case "letter_quote":
        out.push({ f: f0 + 8, src: "custom/paper-slide", v: 0.09 });
        break;

      case "letter_stage":
        out.push({ f: f0 + 6, src: "custom/paper-slide", v: 0.08 });
        out.push({ f: f0 + 26, src: "custom/soft-tick", v: 0.05 });
        break;

      case "letter_def":
        out.push({ f: f0 + 100, src: "custom/wax-stamp", v: 0.38 });
        out.push({ f: f0 + 100, src: "custom/sub-drop", v: 0.24 });
        out.push({ f: f0 + 100, src: "u7", v: 0.14 });
        break;

      case "letter_gate":
        out.push({ f: f0 + 20, src: "custom/soft-tick", v: 0.07 });
        break;

      case "letter_stats":
        out.push({ f: f0 + 32, src: "custom/soft-tick", v: 0.08 });
        out.push({ f: f0 + 60, src: "custom/soft-tick", v: 0.06 });
        break;

      case "letter_habit":
        out.push({ f: f0 + 12, src: "custom/paper-slide", v: 0.08 });
        break;

      case "letter_brain":
        out.push({ f: f0 + 34, src: "u10", v: 0.12 });
        break;

      case "letter_memory":
        out.push({ f: f0 + 28, src: "custom/glass-chime", v: 0.08 });
        break;

      case "letter_clock":
        out.push({ f: f0 + 8, src: "custom/soft-tick", v: 0.06 });
        break;

      case "letter_steps":
        out.push({ f: f0 + 12, src: "custom/paper-slide", v: 0.08 });
        break;

      case "letter_end":
        out.push({ f: f0 + 84, src: "custom/wax-stamp", v: 0.36 });
        out.push({ f: f0 + 84, src: "custom/sub-drop", v: 0.22 });
        
        out.push({ f: f0 + 84, src: "u7", v: 0.16 });
        break;

      /* ---------- observatory：音效绑真实动作帧 ---------- */
      case "obs_title":
        out.push({ f: f0, src: "x-riser-long", v: 0.3, dur: 80 });
        out.push({ f: f0 + 34, src: "x-hybrid-impact", v: 0.5 });
        out.push({ f: f0 + 34, src: "x-sub-drop", v: 0.34 });
        out.push({ f: f0 + 52, src: "x-glass-shimmer", v: 0.2 });
        [72, 84, 96].forEach((d) => out.push({ f: f0 + d, src: "tick-soft", v: 0.16 }));
        break;

      case "obs_clock":
        out.push({ f: f0 + 12, src: "data-reveal", v: 0.2 });
        for (let k = 0; k < 5; k++) out.push({ f: f0 + 14 + k * 9 + 20, src: "tick", v: 0.2 });
        out.push({ f: f0 + 108, src: "u9", v: 0.22 });
        break;

      case "obs_define":
        out.push({ f: f0 + 4, src: "x-reverse-swell", v: 0.2, dur: 40 });
        out.push({ f: f0 + 18, src: "k1", v: 0.22 });
        out.push({ f: f0 + 44, src: "k2", v: 0.2 });
        out.push({ f: f0 + 70, src: "k3", v: 0.2 });
        out.push({ f: f0 + 104, src: "confirm-glass", v: 0.2 });
        break;

      case "obs_lineup":
        for (let k = 0; k < 6; k++) out.push({ f: f0 + 12 + k * 12, src: "pop-pluck", v: 0.2 });
        out.push({ f: f0 + 78, src: "impact-soft", v: 0.24 });
        break;

      case "obs_bench":
        out.push({ f: f0 + 10, src: "data-reveal", v: 0.2 });
        [36, 46, 56, 66].forEach((d) => out.push({ f: f0 + d, src: "tick-soft", v: 0.18 }));
        out.push({ f: f0 + 74, src: "impact-punch", v: 0.26 });
        break;

      case "obs_arc3":
        out.push({ f: f0 + 12, src: "x-riser-long", v: 0.24, dur: 60 });
        out.push({ f: f0 + 72, src: "x-hybrid-impact", v: 0.46 });
        out.push({ f: f0 + 72, src: "x-sub-drop", v: 0.3 });
        out.push({ f: f0 + 76, src: "x-glass-shimmer", v: 0.22 });
        break;

      case "obs_metr":
        out.push({ f: f0 + 16, src: "data-reveal", v: 0.18 });
        for (let k = 0; k < 4; k++) out.push({ f: f0 + 26 + k * 12, src: "m1", v: 0.2 });
        out.push({ f: f0 + 76, src: "u9", v: 0.22 });
        break;

      case "obs_divide":
        out.push({ f: f0 + 10, src: "m2", v: 0.2 });
        out.push({ f: f0 + 40, src: "m1", v: 0.18 });
        out.push({ f: f0 + 72, src: "impact-soft", v: 0.18 });
        break;

      case "obs_capex":
        out.push({ f: f0 + 6, src: "x-deep-boom", v: 0.34 });
        out.push({ f: f0 + 8, src: "x-metallic-hit", v: 0.22 });
        out.push({ f: f0 + 46, src: "x-data-scan", v: 0.24 });
        out.push({ f: f0 + 78, src: "pop-plop", v: 0.16 });
        out.push({ f: f0 + 96, src: "x-air-whoosh", v: 0.2 });
        break;

      case "obs_open":
        out.push({ f: f0 + 14, src: "k3", v: 0.2 });
        out.push({ f: f0 + 48, src: "u10", v: 0.16 });
        out.push({ f: f0 + 58, src: "confirm-chime", v: 0.18 });
        break;

      case "obs_china":
        out.push({ f: f0 + 6, src: "x-data-scan", v: 0.24 });
        for (let k = 0; k < 5; k++) out.push({ f: f0 + 18 + k * 12, src: "tick", v: 0.2 });
        out.push({ f: f0 + 78, src: "x-mechanical-lock", v: 0.22 });
        break;

      case "obs_gaps":
        for (let k = 0; k < 4; k++) out.push({ f: f0 + 20 + k * 16, src: "k5", v: 0.22 });
        out.push({ f: f0 + 96, src: "impact-soft", v: 0.2 });
        break;

      case "obs_field":
        out.push({ f: f0, src: "x-air-whoosh", v: 0.26 });
        out.push({ f: f0, src: "u10", v: 0.16 });
        out.push({ f: f0 + 12, src: "data-reveal", v: 0.2 });
        [36, 50, 64, 78].forEach((d) => out.push({ f: f0 + d, src: "tick-soft", v: 0.16 }));
        out.push({ f: f0 + 88, src: "confirm-glass", v: 0.18 });
        break;

      case "obs_silence":
        out.push({ f: f0, src: "x-ambient-drone", v: 0.16, dur: 170 });
        out.push({ f: f0 + 44, src: "x-sub-drop", v: 0.18 });
        break;

      case "obs_close":
        out.push({ f: f0 + 8, src: "x-reverse-swell", v: 0.26, dur: 50 });
        out.push({ f: f0 + 60, src: "x-hybrid-impact", v: 0.5 });
        out.push({ f: f0 + 60, src: "x-sub-drop", v: 0.32 });
        out.push({ f: f0 + 64, src: "x-metallic-hit", v: 0.2 });
        break;

      case "obs_end":
        out.push({ f: f0 + 10, src: "u10", v: 0.18 });
        out.push({ f: f0 + 50, src: "impact-soft", v: 0.2 });
        break;

      /* ---------- sketch：图纸语言，事件音只绑真实动作帧 ---------- */
      case "sketch_title":
        out.push({ f: f0, src: "x-riser-long", v: 0.26, dur: 80 });
        out.push({ f: f0 + 36, src: "x-hybrid-impact", v: 0.46 });
        out.push({ f: f0 + 36, src: "x-sub-drop", v: 0.30 });
        out.push({ f: f0 + 52, src: "x-glass-shimmer", v: 0.18 });
        out.push({ f: f0 + 74, src: "tick-soft", v: 0.14 });
        break;

      case "sketch_hook":
        out.push({ f: f0, src: "x-air-whoosh", v: 0.24 });
        out.push({ f: f0 + 14, src: "k1", v: 0.18 });
        out.push({ f: f0, src: "x-ambient-drone", v: 0.13, dur: 200 });
        out.push({ f: f0 + 40, src: "tick-soft", v: 0.12 });
        break;

      case "sketch_zeigarnik":
        out.push({ f: f0 + 8, src: "data-reveal", v: 0.20 });
        for (let k = 0; k < 5; k++) out.push({ f: f0 + 18 + k * 10, src: "m1", v: 0.18 });
        out.push({ f: f0 + 62, src: "x-data-scan", v: 0.22 });
        break;

      case "sketch_revisit":
        out.push({ f: f0 + 8, src: "k2", v: 0.18 });
        out.push({ f: f0 + 34, src: "transition-chop", v: 0.26 });
        out.push({ f: f0 + 34, src: "x-metallic-hit", v: 0.20 });
        out.push({ f: f0 + 50, src: "confirm-glass", v: 0.16 });
        break;

      case "sketch_dopamine":
        out.push({ f: f0 + 8, src: "x-data-scan", v: 0.22 });
        out.push({ f: f0 + 42, src: "tick", v: 0.18 });
        out.push({ f: f0 + 52, src: "x-hybrid-impact", v: 0.38 });
        out.push({ f: f0 + 56, src: "x-glass-shimmer", v: 0.16 });
        break;

      case "sketch_uncertainty":
        out.push({ f: f0 + 10, src: "data-reveal", v: 0.20 });
        for (let k = 0; k < 3; k++) out.push({ f: f0 + 22 + k * 12, src: "m2", v: 0.18 });
        out.push({ f: f0 + 48, src: "x-sub-drop", v: 0.26 });
        break;

      case "sketch_compare":
        out.push({ f: f0 + 8, src: "k3", v: 0.18 });
        out.push({ f: f0 + 22, src: "k5", v: 0.18 });
        out.push({ f: f0 + 54, src: "u10", v: 0.16 });
        break;

      case "sketch_build":
        out.push({ f: f0, src: "x-reverse-swell", v: 0.18, dur: 40 });
        out.push({ f: f0 + 20, src: "k1", v: 0.16 });
        out.push({ f: f0 + 36, src: "k2", v: 0.16 });
        out.push({ f: f0 + 58, src: "x-mechanical-lock", v: 0.18 });
        break;

      case "sketch_regret":
        out.push({ f: f0 + 10, src: "k5", v: 0.16 });
        out.push({ f: f0 + 30, src: "tick", v: 0.18 });
        out.push({ f: f0 + 50, src: "u9", v: 0.16 });
        break;

      case "sketch_loss":
        out.push({ f: f0 + 8, src: "x-sub-drop", v: 0.24 });
        out.push({ f: f0 + 30, src: "impact-punch", v: 0.26 });
        out.push({ f: f0 + 34, src: "x-metallic-hit", v: 0.16 });
        break;

      case "sketch_romeo":
        out.push({ f: f0 + 10, src: "data-reveal", v: 0.18 });
        out.push({ f: f0 + 44, src: "riser-short", v: 0.14 });
        out.push({ f: f0 + 88, src: "transition-glitch", v: 0.24 });
        out.push({ f: f0 + 88, src: "x-mechanical-lock", v: 0.18 });
        break;

      case "sketch_memory":
        out.push({ f: f0, src: "x-ambient-drone", v: 0.12, dur: 170 });
        out.push({ f: f0 + 20, src: "tick-soft", v: 0.12 });
        out.push({ f: f0 + 38, src: "tick-soft", v: 0.10 });
        out.push({ f: f0 + 60, src: "u10", v: 0.14 });
        break;

      case "sketch_moon":
        out.push({ f: f0 + 10, src: "k1", v: 0.14 });
        out.push({ f: f0 + 44, src: "confirm-chime", v: 0.14 });
        out.push({ f: f0 + 56, src: "x-glass-shimmer", v: 0.14 });
        break;

      case "sketch_self":
        out.push({ f: f0, src: "x-reverse-swell", v: 0.16, dur: 40 });
        out.push({ f: f0 + 24, src: "u10", v: 0.14 });
        out.push({ f: f0 + 48, src: "k4", v: 0.14 });
        out.push({ f: f0 + 64, src: "confirm-glass", v: 0.12 });
        break;

      case "sketch_steps":
        out.push({ f: f0 + 30, src: "k1", v: 0.14 });
        out.push({ f: f0 + 46, src: "k3", v: 0.14 });
        out.push({ f: f0 + 62, src: "k5", v: 0.14 });
        out.push({ f: f0 + 82, src: "confirm-glass", v: 0.14 });
        break;

      case "sketch_end":
        out.push({ f: f0 + 20, src: "u10", v: 0.16 });
        out.push({ f: f0 + 42, src: "x-hybrid-impact", v: 0.44 });
        out.push({ f: f0 + 42, src: "x-sub-drop", v: 0.28 });
        out.push({ f: f0 + 50, src: "x-glass-shimmer", v: 0.16 });
        break;

      /* ---------- darkroom：胶片/显影，事件音只绑真实动作帧 ---------- */
      case "dr_title":
        // 开头不加重音：只用空气感 riser + 玻璃泛音，让画面自己进场
        out.push({ f: f0, src: "x-riser-long", v: 0.2, dur: 80 });
        out.push({ f: f0 + 30, src: "x-glass-shimmer", v: 0.14 });
        out.push({ f: f0 + 54, src: "m1", v: 0.12 });
        out.push({ f: f0 + 78, src: "@tick-soft", v: 0.12 });
        break;

      case "dr_hook":
        out.push({ f: f0, src: "x-ambient-drone", v: 0.13, dur: 220 });
        out.push({ f: f0 + 12, src: "k1", v: 0.16 });
        out.push({ f: f0 + 40, src: "tick-soft", v: 0.12 });
        out.push({ f: f0 + 70, src: "x-sub-drop", v: 0.18 });
        break;

      case "dr_curve":
        out.push({ f: f0 + 10, src: "data-reveal", v: 0.2 });
        for (let k = 0; k < 5; k++) out.push({ f: f0 + 22 + k * 9, src: "tick", v: 0.18 });
        out.push({ f: f0 + 66, src: "x-data-scan", v: 0.22 });
        break;

      case "dr_film":
        out.push({ f: f0 + 8, src: "k2", v: 0.16 });
        for (let k = 0; k < 6; k++) out.push({ f: f0 + 16 + k * 8, src: "m1", v: 0.16 });
        out.push({ f: f0 + 62, src: "x-mechanical-lock", v: 0.18 });
        break;

      case "dr_brain":
        out.push({ f: f0 + 8, src: "x-data-scan", v: 0.22 });
        out.push({ f: f0 + 30, src: "m2", v: 0.16 });
        out.push({ f: f0 + 52, src: "x-hybrid-impact", v: 0.34 });
        out.push({ f: f0 + 58, src: "x-glass-shimmer", v: 0.16 });
        break;

      case "dr_zeig":
        out.push({ f: f0 + 8, src: "k4", v: 0.14 });
        out.push({ f: f0 + 30, src: "transition-chop", v: 0.28 });
        out.push({ f: f0 + 30, src: "@metal", v: 0.22 });
        out.push({ f: f0 + 46, src: "x-sub-drop", v: 0.24 });
        break;

      case "dr_rewrite":
        out.push({ f: f0 + 10, src: "k3", v: 0.16 });
        out.push({ f: f0 + 30, src: "x-reverse-swell", v: 0.2, dur: 40 });
        out.push({ f: f0 + 74, src: "confirm-glass", v: 0.16 });
        out.push({ f: f0 + 96, src: "x-glass-shimmer", v: 0.14 });
        break;

      case "dr_fade":
        out.push({ f: f0 + 10, src: "u10", v: 0.14 });
        out.push({ f: f0 + 26, src: "data-reveal", v: 0.18 });
        out.push({ f: f0 + 56, src: "tick", v: 0.16 });
        out.push({ f: f0 + 86, src: "u9", v: 0.14 });
        break;

      case "dr_self":
        out.push({ f: f0 + 4, src: "x-reverse-swell", v: 0.18, dur: 40 });
        out.push({ f: f0 + 40, src: "u10", v: 0.14 });
        out.push({ f: f0 + 70, src: "confirm-chime", v: 0.14 });
        break;

      case "dr_song":
        out.push({ f: f0 + 8, src: "k5", v: 0.16 });
        [26, 34, 42].forEach((d) => out.push({ f: f0 + d, src: "pop-pluck", v: 0.16 }));
        out.push({ f: f0 + 60, src: "@glass", v: 0.16 });
        break;

      case "dr_numbers":
        out.push({ f: f0 + 10, src: "data-reveal", v: 0.18 });
        for (let k = 0; k < 4; k++) out.push({ f: f0 + 18 + k * 7, src: "tick-soft", v: 0.16 });
        out.push({ f: f0 + 72, src: "impact-soft", v: 0.2 });
        break;

      case "dr_reunion":
        out.push({ f: f0 + 12, src: "x-air-whoosh", v: 0.18 });
        out.push({ f: f0 + 50, src: "x-sub-drop", v: 0.24 });
        out.push({ f: f0 + 60, src: "transition-chop", v: 0.22 });
        out.push({ f: f0 + 60, src: "x-metallic-hit", v: 0.18 });
        break;

      case "dr_case":
        out.push({ f: f0 + 8, src: "k1", v: 0.16 });
        out.push({ f: f0 + 28, src: "k2", v: 0.16 });
        out.push({ f: f0 + 58, src: "k4", v: 0.18 });
        out.push({ f: f0 + 92, src: "x-air-whoosh", v: 0.16 });
        break;

      case "dr_truth":
        out.push({ f: f0 + 6, src: "x-reverse-swell", v: 0.18, dur: 40 });
        out.push({ f: f0 + 46, src: "u10", v: 0.14 });
        out.push({ f: f0 + 76, src: "confirm-chime", v: 0.14 });
        break;

      case "dr_steps":
        out.push({ f: f0 + 30, src: "k1", v: 0.14 });
        out.push({ f: f0 + 52, src: "k3", v: 0.14 });
        out.push({ f: f0 + 74, src: "k5", v: 0.14 });
        out.push({ f: f0 + 90, src: "confirm-glass", v: 0.14 });
        break;

      case "dr_end":
        out.push({ f: f0 + 20, src: "u10", v: 0.16 });
        out.push({ f: f0 + 60, src: "x-hybrid-impact", v: 0.42 });
        out.push({ f: f0 + 60, src: "x-sub-drop", v: 0.26 });
        out.push({ f: f0 + 70, src: "@chime", v: 0.16 });
        break;

      /* ---------- nocturne：专属音效 24 / 基础 10，事件音专属占 70% ---------- */
      case "nt_title":
        // 开头不加重击：空气感 riser + 玻璃泛音，音量压低
        out.push({ f: f0, src: "@riser", v: 0.12, dur: 80 });
        out.push({ f: f0 + 30, src: "@glass", v: 0.08 });
        break;

      case "nt_hook":
        out.push({ f: f0, src: "@drone", v: 0.13, dur: 220 });
        out.push({ f: f0 + 12, src: "@paper", v: 0.14 });
        break;

      case "nt_triad":
        out.push({ f: f0, src: "@whoosh-a", v: 0.2 });
        out.push({ f: f0 + 50, src: "@hit-soft", v: 0.18 });
        break;

      case "nt_exposure":
        out.push({ f: f0 + 16, src: "@tick", v: 0.14 });
        out.push({ f: f0 + 42, src: "m1", v: 0.16 });
        break;

      case "nt_distance":
        out.push({ f: f0 + 6, src: "@whoosh-b", v: 0.18 });
        out.push({ f: f0 + 36, src: "k2", v: 0.16 });
        break;

      case "nt_bridge":
        out.push({ f: f0 + 6, src: "@hit-deep", v: 0.2 });
        out.push({ f: f0 + 48, src: "@metal", v: 0.16 });
        break;

      case "nt_scent":
        out.push({ f: f0 + 10, src: "@tick-soft", v: 0.14 });
        out.push({ f: f0 + 40, src: "k4", v: 0.16 });
        break;

      case "nt_similar":
        out.push({ f: f0 + 34, src: "@glass", v: 0.14 });
        out.push({ f: f0 + 70, src: "u9", v: 0.16 });
        break;

      case "nt_disclose":
        out.push({ f: f0 + 8, src: "@paper", v: 0.14 });
        out.push({ f: f0 + 50, src: "k5", v: 0.16 });
        break;

      case "nt_fail":
        out.push({ f: f0 + 56, src: "@metal", v: 0.18 });
        out.push({ f: f0 + 58, src: "impact-soft", v: 0.2 });
        break;

      case "nt_romeo":
        out.push({ f: f0 + 8, src: "@whoosh-a", v: 0.16 });
        out.push({ f: f0 + 56, src: "u7", v: 0.18 });
        break;

      case "nt_five":
        out.push({ f: f0 + 20, src: "@tick-soft", v: 0.12 });
        out.push({ f: f0 + 40, src: "m2", v: 0.14 });
        break;

      case "nt_numbers":
        out.push({ f: f0 + 18, src: "@chime", v: 0.16 });
        out.push({ f: f0 + 50, src: "d1", v: 0.14 });
        break;

      case "nt_lastbus":
        out.push({ f: f0, src: "@drone", v: 0.13, dur: 200 });
        out.push({ f: f0 + 40, src: "@whoosh-b", v: 0.16 });
        break;

      case "nt_steps":
        out.push({ f: f0 + 30, src: "@tick", v: 0.14 });
        out.push({ f: f0 + 60, src: "k1", v: 0.14 });
        break;

      case "nt_end":
        out.push({ f: f0, src: "@riser", v: 0.18, dur: 70 });
        out.push({ f: f0 + 20, src: "@chime", v: 0.16 });
        out.push({ f: f0 + 50, src: "@hit-deep", v: 0.14 });
        out.push({ f: f0 + 54, src: "@hit-soft", v: 0.12 });
        break;

      /* ---------- tide：潮汐 / 4 个月与 4 年，事件音绑真实动作帧 ---------- */
      case "td_title":
        // 开头不加重击：空气感 riser + 玻璃泛音，让画面自己进场
        out.push({ f: f0, src: "@riser", v: 0.13, dur: 84 });
        out.push({ f: f0 + 30, src: "@glass", v: 0.09 });
        out.push({ f: f0 + 58, src: "@tick-soft", v: 0.08 });
        break;

      case "td_hook":
        out.push({ f: f0, src: "@drone", v: 0.12, dur: 220 });
        out.push({ f: f0 + 14, src: "@paper", v: 0.14 });
        out.push({ f: f0 + 52, src: "@tick-soft", v: 0.10 });
        break;

      case "td_bonus":
        out.push({ f: f0 + 10, src: "@paper", v: 0.13 });
        out.push({ f: f0 + 58, src: "@tick", v: 0.13 });
        out.push({ f: f0 + 78, src: "@metal", v: 0.16 });
        break;

      case "td_chem":
        out.push({ f: f0 + 26, src: "@tick", v: 0.11 });
        out.push({ f: f0 + 40, src: "@tick", v: 0.11 });
        out.push({ f: f0 + 54, src: "@tick", v: 0.11 });
        out.push({ f: f0 + 62, src: "m1", v: 0.13 });
        break;

      case "td_wane":
        out.push({ f: f0 + 16, src: "@whoosh-b", v: 0.15 });
        out.push({ f: f0 + 44, src: "@tick", v: 0.12 });
        out.push({ f: f0 + 68, src: "u7", v: 0.15 });
        break;

      case "td_shift":
        out.push({ f: f0 + 18, src: "@hit-soft", v: 0.14 });
        out.push({ f: f0 + 60, src: "@chime", v: 0.14 });
        break;

      case "td_years":
        out.push({ f: f0 + 30, src: "@tick-soft", v: 0.11 });
        out.push({ f: f0 + 72, src: "@chime", v: 0.13 });
        out.push({ f: f0 + 74, src: "u10", v: 0.12 });
        break;

      case "td_attach":
        out.push({ f: f0 + 22, src: "@hit-deep", v: 0.17 });
        out.push({ f: f0 + 32, src: "@metal", v: 0.12 });
        break;

      case "td_trauma":
        out.push({ f: f0 + 48, src: "@hit-deep", v: 0.15 });
        out.push({ f: f0 + 62, src: "@hit-soft", v: 0.13 });
        out.push({ f: f0 + 74, src: "@glass", v: 0.10 });
        break;

      case "td_want":
        out.push({ f: f0 + 20, src: "@whoosh-a", v: 0.15 });
        out.push({ f: f0 + 46, src: "@tick-soft", v: 0.10 });
        break;

      case "td_numbers":
        out.push({ f: f0 + 16, src: "@tick", v: 0.10 });
        out.push({ f: f0 + 28, src: "@tick", v: 0.10 });
        out.push({ f: f0 + 40, src: "@tick", v: 0.10 });
        out.push({ f: f0 + 58, src: "@chime", v: 0.12 });
        break;

      case "td_counter":
        out.push({ f: f0 + 30, src: "@paper", v: 0.11 });
        out.push({ f: f0 + 50, src: "@metal", v: 0.16 });
        out.push({ f: f0 + 66, src: "@hit-soft", v: 0.12 });
        break;

      case "td_scene":
        out.push({ f: f0 + 14, src: "@paper", v: 0.12 });
        out.push({ f: f0 + 58, src: "@glass", v: 0.12 });
        break;

      case "td_body":
        out.push({ f: f0 + 16, src: "@tick", v: 0.10 });
        out.push({ f: f0 + 30, src: "@tick", v: 0.10 });
        out.push({ f: f0 + 44, src: "@tick", v: 0.10 });
        out.push({ f: f0 + 70, src: "@chime", v: 0.12 });
        break;

      case "td_steps":
        out.push({ f: f0 + 20, src: "@paper", v: 0.13 });
        out.push({ f: f0 + 40, src: "k1", v: 0.12 });
        out.push({ f: f0 + 56, src: "k2", v: 0.12 });
        out.push({ f: f0 + 72, src: "k4", v: 0.13 });
        break;

      case "td_end":
        out.push({ f: f0, src: "@riser", v: 0.16, dur: 70 });
        out.push({ f: f0 + 34, src: "@chime", v: 0.14 });
        out.push({ f: f0 + 60, src: "@hit-deep", v: 0.12 });
        out.push({ f: f0 + 64, src: "@hit-soft", v: 0.10 });
        break;

      /* ---------- split：提分开的人 / 被分开的人，事件音绑真实动作帧 ---------- */
      case "sp_title":
        // 开头不加重击：空气感 riser + 玻璃泛音，撕页声跟下落同帧
        out.push({ f: f0, src: "@riser", v: 0.13, dur: 84 });
        out.push({ f: f0 + 8, src: "@glass", v: 0.10 });
        out.push({ f: f0 + 28, src: "@tick-soft", v: 0.09 });
        break;

      case "sp_hook":
        out.push({ f: f0, src: "@drone", v: 0.12, dur: 200 });
        out.push({ f: f0 + 12, src: "@paper", v: 0.13 });
        out.push({ f: f0 + 34, src: "@whoosh-b", v: 0.12 });
        break;

      case "sp_process":
        out.push({ f: f0, src: "m1", v: 0.12 });
        out.push({ f: f0 + 22, src: "@tick", v: 0.11 });
        out.push({ f: f0 + 52, src: "u7", v: 0.14 });
        break;

      case "sp_clock":
        out.push({ f: f0 + 14, src: "m2", v: 0.12 });
        out.push({ f: f0 + 40, src: "@metal", v: 0.13 });
        out.push({ f: f0 + 62, src: "@chime", v: 0.12 });
        break;

      case "sp_scale":
        out.push({ f: f0 + 18, src: "k1", v: 0.13 });
        out.push({ f: f0 + 46, src: "@hit-soft", v: 0.14 });
        out.push({ f: f0 + 52, src: "d1", v: 0.12 });
        break;

      case "sp_two":
        out.push({ f: f0 + 30, src: "@whoosh-a", v: 0.12 });
        out.push({ f: f0 + 34, src: "@hit-deep", v: 0.16 });
        out.push({ f: f0 + 54, src: "k2", v: 0.12 });
        break;

      case "sp_self":
        out.push({ f: f0 + 10, src: "k3", v: 0.12 });
        out.push({ f: f0 + 34, src: "u2", v: 0.12 });
        out.push({ f: f0 + 60, src: "@tick", v: 0.10 });
        break;

      case "sp_bond":
        out.push({ f: f0, src: "@drone", v: 0.12, dur: 180 });
        out.push({ f: f0 + 56, src: "u10", v: 0.13 });
        out.push({ f: f0 + 58, src: "@chime", v: 0.12 });
        break;

      case "sp_guilt":
        out.push({ f: f0 + 12, src: "@metal", v: 0.13 });
        out.push({ f: f0 + 30, src: "k4", v: 0.13 });
        out.push({ f: f0 + 42, src: "d2", v: 0.11 });
        break;

      case "sp_badiou":
        out.push({ f: f0 + 40, src: "m3", v: 0.12 });
        out.push({ f: f0 + 62, src: "@hit-soft", v: 0.13 });
        out.push({ f: f0 + 64, src: "u9", v: 0.12 });
        break;

      case "sp_sartre":
        out.push({ f: f0 + 16, src: "@whoosh-a", v: 0.12 });
        out.push({ f: f0 + 40, src: "@tick-soft", v: 0.10 });
        out.push({ f: f0 + 48, src: "k5", v: 0.12 });
        break;

      case "sp_counter":
        out.push({ f: f0 + 18, src: "@paper", v: 0.12 });
        out.push({ f: f0 + 50, src: "@whoosh-b", v: 0.12 });
        out.push({ f: f0 + 58, src: "u8", v: 0.13 });
        break;

      case "sp_rain":
        out.push({ f: f0 + 26, src: "@riser", v: 0.11, dur: 60 });
        out.push({ f: f0 + 30, src: "o1", v: 0.11 });
        out.push({ f: f0 + 54, src: "u1", v: 0.12 });
        break;

      case "sp_numbers":
        out.push({ f: f0 + 16, src: "o2", v: 0.11 });
        out.push({ f: f0 + 28, src: "d3", v: 0.11 });
        out.push({ f: f0 + 44, src: "o3", v: 0.11 });
        break;

      case "sp_steps":
        out.push({ f: f0 + 12, src: "o5", v: 0.11 });
        out.push({ f: f0 + 34, src: "r2", v: 0.11 });
        break;

      case "sp_end":
        out.push({ f: f0 + 46, src: "@hit-deep", v: 0.15 });
        out.push({ f: f0 + 50, src: "@hit-soft", v: 0.12 });
        out.push({ f: f0 + 54, src: "@glass", v: 0.11 });
        out.push({ f: f0 + 60, src: "m4", v: 0.11 });
        break;

      /* ---------- life：人生曲线，事件音只绑曲线动作帧 ---------- */
      case "life_title":
        out.push({ f: f0 + 1, src: "@riser", v: 0.18 });
        out.push({ f: f0 + 16, src: "@tick-soft", v: 0.14 });
        out.push({ f: f0 + 28, src: "@tick-soft", v: 0.12 });
        break;

      case "life_intro":
        out.push({ f: f0 + 1, src: "@whoosh-a", v: 0.14 });
        out.push({ f: f0 + 7, src: "@tick", v: 0.16 });
        break;

      case "life_curve": {
        const grow = Math.round(sec(s.duration) * 0.56);
        const node = s.who === "zhu" ? "@tick" : s.who === "chonger" ? "@glass" : "@metal";
        const fin = s.who === "chonger" ? "@hit-soft" : "@hit-deep";
        out.push({ f: f0 + 3, src: "@whoosh-b", v: 0.14 });
        const n = (s.points ?? []).length || 4;
        for (let k = 1; k < n - 1; k++) out.push({ f: f0 + 3 + Math.round((grow * k) / (n - 1)), src: node, v: 0.16 });
        // 谷底转折：震动的低频层
        out.push({ f: f0 + 3 + Math.round(grow / (n - 1)), src: "@hit-soft", v: 0.15 });
        out.push({ f: f0 + 3 + grow, src: fin, v: 0.24 });
        out.push({ f: f0 + 3 + grow + 2, src: "@chime", v: 0.12 });
        if (s.climaxText) {
          const qf = Math.round(15 * 30) - f0;
          out.push({ f: f0 + qf - 22, src: "@riser", v: 0.2, dur: 44 });
          out.push({ f: f0 + qf, src: "@hit-deep", v: 0.34 });
          out.push({ f: f0 + qf + 2, src: "@chime", v: 0.2 });
        }
        break;
      }

      case "life_overview":
        for (let k = 0; k < 3; k++) out.push({ f: f0 + 5 + k * 7, src: "@tick-soft", v: 0.14 });
        out.push({ f: f0 + 24, src: "@chime", v: 0.14 });
        break;

      case "life_end":
        out.push({ f: f0 + 3, src: "@riser", v: 0.2 });
        out.push({ f: f0 + 16, src: "@hit-deep", v: 0.28 });
        out.push({ f: f0 + 24, src: "@chime", v: 0.18 });
        out.push({ f: f0 + 38, src: "@metal", v: 0.1 });
        break;

      /* ---------- cine：只绑真实动作帧，音量压低，给 BGM 让路 ---------- */
      case "cine_title":
        out.push({ f: f0 + 8, src: "@paper-soft", v: 0.07 });
        out.push({ f: f0 + 30, src: "@riser-soft", v: 0.06, dur: 60 });
        break;

      case "cine_house":
        out.push({ f: f0, src: "@drone", v: 0.06, dur: 240 });
        out.push({ f: f0 + 40, src: "@tick-low", v: 0.06 });
        break;

      case "cine_ledger":
        out.push({ f: f0 + 12, src: "@paper", v: 0.09 });
        out.push({ f: f0 + 40, src: "@tick-soft", v: 0.05 });
        out.push({ f: f0 + 70, src: "@metal-low", v: 0.06 });
        break;

      case "cine_train":
        out.push({ f: f0 + 30, src: "@whoosh-c", v: 0.08 });
        out.push({ f: f0 + 55, src: "@metal-low", v: 0.05 });
        break;

      case "cine_body":
        out.push({ f: f0 + 20, src: "@hit-deep", v: 0.07 });
        out.push({ f: f0 + 70, src: "@paper-rip", v: 0.08 });
        break;

      case "cine_family":
        out.push({ f: f0, src: "@drone-high", v: 0.06, dur: 180 });
        out.push({ f: f0 + 50, src: "@hit-soft", v: 0.07 });
        break;

      case "cine_apple":
        out.push({ f: f0 + 20, src: "@whoosh-a", v: 0.08 });
        out.push({ f: f0 + 150, src: "@glass", v: 0.10 });
        out.push({ f: f0 + 152, src: "@paper-soft", v: 0.07 });
        break;

      case "cine_room":
        out.push({ f: f0 + 40, src: "@paper", v: 0.08 });
        out.push({ f: f0 + 80, src: "@metal", v: 0.06 });
        break;

      case "cine_violin":
        out.push({ f: f0 + 30, src: "@chime", v: 0.08 });
        out.push({ f: f0 + 60, src: "@glass-soft", v: 0.06 });
        break;

      case "cine_verdict":
        out.push({ f: f0 + 20, src: "@tick-soft", v: 0.06 });
        out.push({ f: f0 + 60, src: "@hit-deep", v: 0.09 });
        break;

      case "cine_science":
        out.push({ f: f0 + 30, src: "@tick", v: 0.07 });
        out.push({ f: f0 + 120, src: "@tick-low", v: 0.06 });
        out.push({ f: f0 + 200, src: "@hit-soft", v: 0.08 });
        break;

      case "cine_system":
        out.push({ f: f0 + 100, src: "@whoosh-a", v: 0.08 });
        out.push({ f: f0 + 150, src: "@chime-low", v: 0.08 });
        break;

      case "cine_alien":
        out.push({ f: f0 + 100, src: "@metal-high", v: 0.08 });
        out.push({ f: f0 + 130, src: "@hit-mid", v: 0.10 });
        out.push({ f: f0 + 150, src: "@tick", v: 0.06 });
        break;

      case "cine_you":
        out.push({ f: f0 + 20, src: "@whoosh-b", v: 0.06 });
        out.push({ f: f0 + 60, src: "@glass-soft", v: 0.06 });
        break;

      case "cine_tram":
        out.push({ f: f0 + 20, src: "@whoosh-c", v: 0.07 });
        out.push({ f: f0 + 150, src: "@metal", v: 0.10 });
        out.push({ f: f0 + 152, src: "@chime", v: 0.09 });
        break;

      case "cine_end":
        out.push({ f: f0 + 40, src: "@drone", v: 0.10 });
        out.push({ f: f0 + 42, src: "@chime-low", v: 0.09 });
        out.push({ f: f0 + 90, src: "@paper-rip", v: 0.06 });
        break;
    }
  });

  // 逐镜事件音：content.json 的 scene.fx = [{ t: 秒, src, v, dur }]
  // 用来把音效绑在真实动作上（雨滴、火车进站、纸页翻动、苹果落地）
  SCENES.forEach((s) => {
    const fx = (s as any).fx;
    if (!Array.isArray(fx)) return;
    const f0 = sec(s.start);
    fx.forEach((e: any) => {
      if (!e || !e.src) return;
      out.push({ f: f0 + Math.round((e.t ?? 0) * 30), src: e.src, v: e.v ?? 0.15, dur: e.dur ?? 90 });
    });
  });

  // 关键重拍：没有落地音的，自动补一层 impact-soft
  // letter 不用这套：音效只由上面的少数事件音决定，不逐拍补
  // 第 1 镜永远不补重击，避免开场砸下来
  if (SUBSTYLE !== "letter")
  SCENES.forEach((s, i) => {
    if (i === 0) return;
    const kh = (s as any).keyHit;
    if (!kh) return;
    const f = sec(s.start) + Math.round(kh * 30);
    const near = out.some((c) => Math.abs(c.f - f) <= 6 && c.src.startsWith("impact"));
    if (!near) out.push({ f, src: "impact-soft", v: 0.32 });
  });

  return out;
})();

// 音效出现时自动压低 BGM，保证两边都能听清
const DUCK_AT = SFX_CUES.filter(
  (c) =>
    c.src.startsWith("transition-") ||
    c.src.startsWith("impact") ||
    c.src.startsWith("custom/") ||
    c.src.startsWith("x-") ||
    c.src.startsWith("@") ||
    c.src === "u7" ||
    c.src === "u10",
).map((c) => c.f);

const bgmVolume = (f: number) => {
  const base = SUBSTYLE === "cine" ? 0.82 : SUBSTYLE === "letter" ? 0.95 : SUBSTYLE === "sketch" ? 0.50 : SUBSTYLE === "darkroom" ? 0.62 : SUBSTYLE === "nocturne" ? 0.68 : SUBSTYLE === "tide" || SUBSTYLE === "split" ? 0.70 : 0.75;
  let v = base;
  const duck = SUBSTYLE === "cine" ? 0.50 : SUBSTYLE === "letter" ? 0.42 : SUBSTYLE === "sketch" ? 0.26 : SUBSTYLE === "darkroom" ? 0.30 : SUBSTYLE === "nocturne" ? 0.28 : SUBSTYLE === "tide" || SUBSTYLE === "split" ? 0.30 : 0.32;
  for (const d of DUCK_AT) if (f >= d - 1 && f < d + 14) v = Math.min(v, duck);
  if (SUBSTYLE === "life") {
    const left = TOTAL_FRAMES - f;
    if (left < 54) v *= Math.max(0, left / 54);
  }
  return v;
};

const EndFade: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fadeN = SUBSTYLE === "life" ? 36 : SUBSTYLE === "cine" ? 40 : 14;
  const a = Math.min(1, Math.max(0, (f - (durationInFrames - fadeN)) / fadeN));
  const bg = SUBSTYLE === "cine" ? "#04070C" : SUBSTYLE === "letter" ? "#E8DCC4" : SUBSTYLE === "sketch" ? "#05070A" : SUBSTYLE === "darkroom" ? "#060605" : SUBSTYLE === "nocturne" ? "#E8D6BC" : SUBSTYLE === "tide" ? "#EFE2C9" : SUBSTYLE === "split" ? "#171310" : SUBSTYLE === "life" ? "#05060a" : "#000";
  return <AbsoluteFill style={{ background: bg, opacity: a, pointerEvents: "none" }} />;
};

export const MainVideo: React.FC = () => {
  useFontReady();
  const paperBg = SUBSTYLE === "cine" ? "#04070C" : SUBSTYLE === "letter" ? "#E8DCC4" : SUBSTYLE === "sketch" ? "#05070A" : SUBSTYLE === "darkroom" ? "#060605" : SUBSTYLE === "nocturne" ? "#05070A" : SUBSTYLE === "tide" ? "#050A12" : SUBSTYLE === "split" ? "#0A0806" : SUBSTYLE === "life" ? "#05060a" : "#04060c";
  return (
    <AbsoluteFill style={{ backgroundColor: paperBg }}>
      <Audio src={staticFile("audio/bgm.m4a")} volume={(f) => bgmVolume(f) * Math.min(1, f / 48)} />
      {SFX_CUES.map((c, i) => (
        <SfxCue key={i} frame={c.f} src={c.src} volume={c.v} dur={c.dur ?? 90} />
      ))}
      {SCENES.map((s, i) => {
        const from = sec(s.start);
        const dur = Math.max(1, sec(s.end) - from);
        return (
          <Sequence key={s.id} from={from} durationInFrames={dur} name={`${s.id} ${s.kind}`}>
            {(s as any).amb ? <Ambience name={(s as any).amb} /> : null}
            <Impact
              scene={s}
              flashColor={
                SUBSTYLE === "cine"
                  ? "#F6E7CE"
                  : SUBSTYLE === "life"
                  ? "#f6e7ce"
                  : SUBSTYLE === "briefing"
                  ? "#dff6ff"
                  : SUBSTYLE === "darkroom"
                    ? "#F6E2C0"
                    : SUBSTYLE === "letter"
                    ? "#FBF2DF"
                    : SUBSTYLE === "observatory"
                      ? "#e6e0ff"
                      : SUBSTYLE === "sketch"
                        ? "#E2ECF0"
                        : SUBSTYLE === "nocturne"
                          ? "#F6E7CE"
                        : SUBSTYLE === "tide"
                          ? "#F6ECDA"
                          : SUBSTYLE === "split"
                            ? "#F6E7CC"
                        : "#fff8ee"
              }
              keyHit={SUBSTYLE === "cine" ? undefined : (s as any).keyHit ? (s as any).keyHit * 30 : undefined}
              keyDrop={(s as any).keyDrop !== false}
              camera={SUBSTYLE === "cine" ? ([[0, 1, 0, 0], [1, 1, 0, 0]] as [number, number, number, number][]) : SUBSTYLE === "life" ? ([[0, 1.015, 0, 0], [1, 1.015, 0, 0]] as [number, number, number, number][]) : SUBSTYLE === "tide" ? ([[0, 1, 0, 0], [1, 1, 0, 0]] as [number, number, number, number][]) : SUBSTYLE === "split" ? ([[0, 1.005, 0, 0], [1, 1.035, 0, 0]] as [number, number, number, number][]) : undefined}
            >
              <Fade>{renderScene(s)}</Fade>
              <SceneTransition index={i} />
            </Impact>
            {SUBSTYLE === "briefing" ? (
              <BriefSub scene={s} />
            ) : SUBSTYLE === "observatory" ? (
              <ObsSub scene={s} />
            ) : SUBSTYLE === "letter" ? (
              <LetterSub scene={s} />
            ) : SUBSTYLE === "sketch" ? (
              <SketchSub scene={s} />
            ) : SUBSTYLE === "darkroom" ? (
              <DarkroomSub scene={s} />
            ) : SUBSTYLE === "nocturne" ? (
              <NightSub scene={s} />
            ) : SUBSTYLE === "tide" ? (
              <TideSub scene={s} />
            ) : SUBSTYLE === "split" ? (
              <SplitSub scene={s} />
            ) : SUBSTYLE === "life" ? (
              <LifeSub scene={s} />
            ) : SUBSTYLE === "cine" ? (
              <CineSub scene={s} />
            ) : (
              <Subs scene={s} />
            )}
          </Sequence>
        );
      })}
      {SUBSTYLE === "briefing" || SUBSTYLE === "letter" || SUBSTYLE === "observatory" || SUBSTYLE === "sketch" || SUBSTYLE === "darkroom" || SUBSTYLE === "nocturne" || SUBSTYLE === "tide" || SUBSTYLE === "split" || SUBSTYLE === "life" || SUBSTYLE === "cine" ? <EndFade /> : null}
    </AbsoluteFill>
  );
};