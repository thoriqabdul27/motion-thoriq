import React from "react";
import { Composition, Folder } from "remotion";
import { KatalogGlobe } from "./komponen/KatalogGlobe";
import { TEMA, type NamaTema } from "./komponen/globe";
import { Video, type VideoProps } from "./Video";
import propsTikus from "../public/paket-reels-tikus-ranjau/remotion-props.json";
import propsStory from "../public/paket-reels-tikus-ranjau-story/remotion-props.json";
import propsHujan from "../public/paket-reels-hujan-tanpa-udara/remotion-props.json";
import propsGemes from "../public/paket-reels-gemes-pengen-gigit/remotion-props.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Dipakai aplikasi content-factory: props dan folder public dikirim saat render. */}
      <Composition
        id="Paket"
        component={Video}
        durationInFrames={propsTikus.meta.durasiFrame}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={propsTikus as unknown as VideoProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: props.meta.durasiFrame ?? 1,
          fps: props.meta.fps ?? 30,
          width: props.meta.lebar,
          height: props.meta.tinggi,
        })}
      />
      <Composition
        id="TikusRanjau"
        component={Video}
        durationInFrames={propsTikus.meta.durasiFrame}
        fps={propsTikus.meta.fps}
        width={propsTikus.meta.lebar}
        height={propsTikus.meta.tinggi}
        defaultProps={propsTikus as unknown as VideoProps}
      />
      <Composition
        id="TikusRanjauStory"
        component={Video}
        durationInFrames={propsStory.meta.durasiFrame}
        fps={propsStory.meta.fps}
        width={propsStory.meta.lebar}
        height={propsStory.meta.tinggi}
        defaultProps={propsStory as unknown as VideoProps}
      />
      <Folder name="Tes-content-factory">
        <Composition
          id="HujanTanpaUdara"
          component={Video}
          durationInFrames={propsHujan.meta.durasiFrame}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={propsHujan as unknown as VideoProps}
        />
        <Composition
          id="GemesPengenGigit"
          component={Video}
          durationInFrames={propsGemes.meta.durasiFrame}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={propsGemes as unknown as VideoProps}
        />
      </Folder>
      <Folder name="Komponen">
        {(Object.keys(TEMA) as NamaTema[]).map((tema) => (
          <Composition
            key={tema}
            id={`Globe-${tema}`}
            component={KatalogGlobe}
            durationInFrames={150}
            fps={30}
            width={1080}
            height={1920}
            defaultProps={{ tema }}
          />
        ))}
      </Folder>
    </>
  );
};
