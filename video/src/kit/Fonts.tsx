import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

export const useCartoonFont = () => {
  const [handle] = useState(() => delayRender("font"));
  useEffect(() => {
    const f = new FontFace("Luckiest", `url(${staticFile("LuckiestGuy.woff2")})`);
    f.load().then((ff) => { document.fonts.add(ff); continueRender(handle); }).catch((e) => cancelRender(e));
  }, [handle]);
};
