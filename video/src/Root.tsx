import { Composition, Folder } from "remotion";
import { MyComposition } from "./Composition";
import { datosReferencia, GraficoPapel } from "./videos/prueba-d/GraficoPapel";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Folder name="Pruebas-de-estilo">
        <Composition
          id="PruebaGraficoPapel"
          component={GraficoPapel}
          durationInFrames={151}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={datosReferencia}
        />
      </Folder>
    </>
  );
};
