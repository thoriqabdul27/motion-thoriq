import React from "react";
import { Composition, Folder } from "remotion";
import { KatalogGlobe } from "./komponen/KatalogGlobe";
import { TEMA, type NamaTema } from "./komponen/globe";

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
