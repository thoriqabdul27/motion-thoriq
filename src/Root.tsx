import React from "react";
import { Composition } from "remotion";
import { Video, type VideoProps } from "./Video";
import propsLaut from "../props/remotion-props-nimba-laut.json";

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
    </>
  );
};
