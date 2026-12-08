import React from "react";
import { Composition } from "remotion";
import { Video, type VideoProps } from "./Video";
import propsLaut from "../props/remotion-props-nimba-laut.json";
import propsCuku from "../props/remotion-props-cukulangkang.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NimbaLaut"
        component={Video}
        durationInFrames={propsLaut.meta.durasiFrame}
        fps={propsLaut.meta.fps}
        width={propsLaut.meta.lebar}
        height={propsLaut.meta.tinggi}
        defaultProps={propsLaut as unknown as VideoProps}
      />
      <Composition
        id="Cukulangkang"
        component={Video}
        durationInFrames={propsCuku.meta.durasiFrame}
        fps={propsCuku.meta.fps}
        width={propsCuku.meta.lebar}
        height={propsCuku.meta.tinggi}
        defaultProps={propsCuku as unknown as VideoProps}
      />
    </>
  );
};
