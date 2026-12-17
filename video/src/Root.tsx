import { Composition } from "remotion";
import { Ep001Toothpaste, tl as tl001 } from "./episodes/Ep001Toothpaste";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ep001-Toothpaste" component={Ep001Toothpaste} durationInFrames={tl001.durationInFrames}
      fps={30} width={1080} height={1920} />
  </>
);
