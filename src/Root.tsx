import React from "react";
import { Composition } from "remotion";
import { Video, type VideoProps } from "./Video";
import props from "../props/remotion-props.json";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SemutSegedeMobil"
      component={Video}
      durationInFrames={props.meta.durasiFrame}
      fps={props.meta.fps}
      width={props.meta.lebar}
      height={props.meta.tinggi}
      defaultProps={props as unknown as VideoProps}
    />
  );
};
