import { Composition } from "remotion";
import { MainVideo } from "./Main";
import { Cover } from "./Cover";
import { CoverDouyin } from "./CoverDouyin";
import { CoverLetter, CoverLetterDouyin } from "./CoverLetter";
import { CoverMap } from "./CoverMap";
import { CoverMapDouyin } from "./CoverMapDouyin";
import { CoverObs, CoverObsDouyin, CoverObsPortrait } from "./CoverObs";
import { CoverSketchPortrait } from "./CoverSketch";
import { CoverDarkroomPortrait } from "./CoverDarkroom";
import { CoverNightPortrait } from "./CoverNight";
import { CoverTidePortrait } from "./CoverTide";
import { CoverSplitPortrait } from "./CoverSplit";
import { CoverLifePortrait } from "./CoverLife";
import { CoverCinePortrait } from "./CoverCine";
import { VibeHook } from "./VibeHook";
import { WarMapVideo } from "./WarMapVideo";
import { UpgradeTest } from "./UpgradeTest";
import { MotionLab } from "./MotionLab";
import { MotionDemo } from "./MotionDemo";
import { ShotLab, AmbTest, LivingLab, ActorLab } from "./ShotLab";
import { StyleTest } from "./StyleTest";
import { StyleTest2 } from "./StyleTest2";
import { ToneTest } from "./ToneTest";
import { ProfileTest } from "./ProfileTest";
import { SceneTest } from "./SceneTest";
import { DetailTest } from "./DetailTest";
import { TrailerTest } from "./TrailerTest";
import { TicketVideo, TICKET_FRAMES } from "./Ticket";
import { FPS, H, TOTAL_FRAMES, W } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TicketVideo"
        component={TicketVideo}
        durationInFrames={TICKET_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={W}
        height={H}
      />
      <Composition id="Cover" component={Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="CoverDouyin" component={CoverDouyin} durationInFrames={1} fps={FPS} width={1440} height={1080} />
      <Composition id="CoverLetter" component={CoverLetter} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="CoverLetterDouyin" component={CoverLetterDouyin} durationInFrames={1} fps={FPS} width={1440} height={1080} />
      <Composition id="CoverMap" component={CoverMap} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="CoverMapDouyin" component={CoverMapDouyin} durationInFrames={1} fps={FPS} width={1440} height={1080} />
      <Composition id="CoverObs" component={CoverObs} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="CoverObsDouyin" component={CoverObsDouyin} durationInFrames={1} fps={FPS} width={1440} height={1080} />
      <Composition id="CoverObsPortrait" component={CoverObsPortrait} durationInFrames={1} fps={FPS} width={1080} height={1440} />
      <Composition id="CoverSketchPortrait" component={CoverSketchPortrait} durationInFrames={1} fps={FPS} width={1080} height={1440} />
      <Composition id="CoverDarkroomPortrait" component={CoverDarkroomPortrait} durationInFrames={1} fps={FPS} width={1080} height={1440} />
      <Composition id="CoverNightPortrait" component={CoverNightPortrait} durationInFrames={1} fps={FPS} width={1080} height={1440} />
      <Composition id="CoverTidePortrait" component={CoverTidePortrait} durationInFrames={1} fps={FPS} width={1080} height={1440} />
      <Composition id="CoverSplitPortrait" component={CoverSplitPortrait} durationInFrames={1} fps={FPS} width={1080} height={1440} />
      <Composition id="CoverLifePortrait" component={CoverLifePortrait} durationInFrames={1} fps={FPS} width={1080} height={1440} />
      <Composition id="CoverCinePortrait" component={CoverCinePortrait} durationInFrames={1} fps={FPS} width={1080} height={1440} />
      <Composition id="VibeHook" component={VibeHook} durationInFrames={510} fps={FPS} width={W} height={H} />
      <Composition id="WarMapVideo" component={WarMapVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="UpgradeTest" component={UpgradeTest} durationInFrames={450} fps={FPS} width={W} height={H} />
      <Composition id="MotionLab" component={MotionLab} durationInFrames={1200} fps={FPS} width={W} height={H} />
      <Composition id="MotionDemo" component={MotionDemo} durationInFrames={450} fps={FPS} width={W} height={H} />
      <Composition id="ShotLab" component={ShotLab} durationInFrames={360} fps={FPS} width={W} height={H} />
      <Composition id="ActorLab" component={ActorLab} durationInFrames={300} fps={FPS} width={W} height={H} />
      <Composition id="LivingLab" component={LivingLab} durationInFrames={300} fps={FPS} width={W} height={H} />
      <Composition id="AmbTest" component={AmbTest} durationInFrames={180} fps={FPS} width={W} height={H} />
      <Composition id="StyleTest" component={StyleTest} durationInFrames={300} fps={FPS} width={W} height={H} />
      <Composition id="StyleTest2" component={StyleTest2} durationInFrames={300} fps={FPS} width={W} height={H} />
      <Composition id="ToneTest" component={ToneTest} durationInFrames={240} fps={FPS} width={W} height={H} />
      <Composition id="ProfileTest" component={ProfileTest} durationInFrames={300} fps={FPS} width={W} height={H} />
      <Composition id="SceneTest" component={SceneTest} durationInFrames={300} fps={FPS} width={W} height={H} />
      <Composition id="DetailTest" component={DetailTest} durationInFrames={270} fps={FPS} width={W} height={H} />
      <Composition id="TrailerTest" component={TrailerTest} durationInFrames={900} fps={FPS} width={W} height={H} />
    </>
  );
};
