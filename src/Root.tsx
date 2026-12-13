import React from "react";
import { Composition } from "remotion";
import { Video, type VideoProps } from "./Video";
import propsLaut from "../props/remotion-props-nimba-laut.json";
import propsCuku from "../props/remotion-props-cukulangkang.json";
import propsSemut from "../props/remotion-props-semut-mogok.json";
import propsSakit from "../props/remotion-props-tanpa-rasa-sakit.json";
import propsLubang from "../props/remotion-props-lubang-tembus-bumi.json";
import propsSamoa from "../props/remotion-props-samoa-hilang-sehari.json";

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
      <Composition
        id="SemutMogok"
        component={Video}
        durationInFrames={propsSemut.meta.durasiFrame}
        fps={propsSemut.meta.fps}
        width={propsSemut.meta.lebar}
        height={propsSemut.meta.tinggi}
        defaultProps={propsSemut as unknown as VideoProps}
      />
      <Composition
        id="TanpaRasaSakit"
        component={Video}
        durationInFrames={propsSakit.meta.durasiFrame}
        fps={propsSakit.meta.fps}
        width={propsSakit.meta.lebar}
        height={propsSakit.meta.tinggi}
        defaultProps={propsSakit as unknown as VideoProps}
      />
      <Composition
        id="LubangTembusBumi"
        component={Video}
        durationInFrames={propsLubang.meta.durasiFrame}
        fps={propsLubang.meta.fps}
        width={propsLubang.meta.lebar}
        height={propsLubang.meta.tinggi}
        defaultProps={propsLubang as unknown as VideoProps}
      />
      <Composition
        id="SamoaHilangSehari"
        component={Video}
        durationInFrames={propsSamoa.meta.durasiFrame}
        fps={propsSamoa.meta.fps}
        width={propsSamoa.meta.lebar}
        height={propsSamoa.meta.tinggi}
        defaultProps={propsSamoa as unknown as VideoProps}
      />
    </>
  );
};
