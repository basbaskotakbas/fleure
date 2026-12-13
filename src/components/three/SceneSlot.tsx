"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { hasWebGL } from "@/lib/webgl";
import { themes } from "@/lib/themes";
import { BouquetThumb } from "../shop/BouquetThumb";
import type { BouquetSceneProps } from "./BouquetScene";

const BouquetScene = dynamic(() => import("./BouquetScene"), { ssr: false, loading: () => null });

/** Loads the 3D scene only in the browser; falls back to a flat drawing without WebGL. */
export function SceneSlot(props: BouquetSceneProps) {
  const [gl, setGl] = useState<boolean | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL support is only known in the browser
  useEffect(() => setGl(hasWebGL()), []);
  const bg = props.backdrop === false ? "transparent" : themes[props.theme].background;

  if (gl === false)
    return (
      <div className={`${props.className ?? ""} flex items-center justify-center`} style={{ background: bg }}>
        <BouquetThumb config={props.config} className="h-[70%] max-h-[420px] w-[70%] max-w-[420px]" title={props.label} />
      </div>
    );
  return (
    <div className={`${props.className ?? ""} ${/\babsolute\b/.test(props.className ?? "") ? "" : "relative"} transition-colors duration-[1500ms]`} style={{ background: bg }}>
      {gl && <BouquetScene {...props} className="absolute inset-0" />}
    </div>
  );
}
