import React from "react";
import { Composition } from "remotion";
import { Video, type VideoProps } from "./Video";
import props from "../props/remotion-props.json";
import propsEsTeh from "../props/remotion-props-es-teh.json";
import propsRindu from "../props/remotion-props-es-teh-rindu.json";
import propsNegara from "../props/remotion-props-negara-perut.json";
import propsMotor from "../props/remotion-props-motor-emas.json";
import propsKota from "../props/remotion-props-kota-jenius.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SemutSegedeMobil"
        component={Video}
        durationInFrames={props.meta.durasiFrame}
        fps={props.meta.fps}
        width={props.meta.lebar}
        height={props.meta.tinggi}
        defaultProps={props as unknown as VideoProps}
      />
      <Composition
        id="EsTehBanyuwangi"
        component={Video}
        durationInFrames={propsEsTeh.meta.durasiFrame}
        fps={propsEsTeh.meta.fps}
        width={propsEsTeh.meta.lebar}
        height={propsEsTeh.meta.tinggi}
        defaultProps={propsEsTeh as unknown as VideoProps}
      />
      <Composition
        id="EsTehRindu"
        component={Video}
        durationInFrames={propsRindu.meta.durasiFrame}
        fps={propsRindu.meta.fps}
        width={propsRindu.meta.lebar}
        height={propsRindu.meta.tinggi}
        defaultProps={propsRindu as unknown as VideoProps}
      />
      <Composition
        id="NegaraPerut"
        component={Video}
        durationInFrames={propsNegara.meta.durasiFrame}
        fps={propsNegara.meta.fps}
        width={propsNegara.meta.lebar}
        height={propsNegara.meta.tinggi}
        defaultProps={propsNegara as unknown as VideoProps}
      />
      <Composition
        id="MotorEmas"
        component={Video}
        durationInFrames={propsMotor.meta.durasiFrame}
        fps={propsMotor.meta.fps}
        width={propsMotor.meta.lebar}
        height={propsMotor.meta.tinggi}
        defaultProps={propsMotor as unknown as VideoProps}
      />
      <Composition
        id="KotaJenius"
        component={Video}
        durationInFrames={propsKota.meta.durasiFrame}
        fps={propsKota.meta.fps}
        width={propsKota.meta.lebar}
        height={propsKota.meta.tinggi}
        defaultProps={propsKota as unknown as VideoProps}
      />
    </>
  );
};
