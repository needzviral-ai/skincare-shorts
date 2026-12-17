import { Composition } from "remotion";
import { Ep001Toothpaste, tl as tl001 } from "./episodes/Ep001Toothpaste";
import { Ep002HotShowers, tl as tl002 } from "./episodes/Ep002HotShowers";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ep001-Toothpaste" component={Ep001Toothpaste} durationInFrames={tl001.durationInFrames}
      fps={30} width={1080} height={1920} />
    <Composition id="Ep002-HotShowers" component={Ep002HotShowers} durationInFrames={tl002.durationInFrames}
      fps={30} width={1080} height={1920} />
  </>
);
