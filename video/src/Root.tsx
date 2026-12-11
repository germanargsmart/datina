import { Composition, Folder, Still } from "remotion";
import { BocetoSalarios40 } from "./videos/salarios40/Boceto";
import { BocetoNatalidad40 } from "./videos/natalidad40/Boceto";
import { duracionNatalidad, Natalidad40 } from "./videos/natalidad40/Natalidad40";
import { MyComposition } from "./Composition";
import { datosReferencia, GraficoPapel } from "./videos/prueba-d/GraficoPapel";
import { DURACION_SALARIOS_PAPEL, SalariosPapel } from "./videos/salarios/SalariosPapel";
import { DURACION_SALARIOS_MAPA, SalariosMapa } from "./videos/salarios/SalariosMapa";
import { DURACION_SALARIOS_HISTORIA, SalariosHistoria } from "./videos/salarios/historia/SalariosHistoria";
import { ActoMapa, DURACION_ACTO_MAPA } from "./videos/salarios/historia/ActoMapa";
import {
  ActoJurisdicciones,
  ActoTiempo,
  DURACION_ACTO_JURISDICCIONES,
  DURACION_ACTO_TIEMPO,
} from "./videos/salarios/historia/ActosPapel";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Folder name="Salarios-historia">
        <Composition
          id="SalariosHistoria"
          component={SalariosHistoria}
          durationInFrames={DURACION_SALARIOS_HISTORIA}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition id="ActoMapa" component={ActoMapa} durationInFrames={DURACION_ACTO_MAPA} fps={30} width={1080} height={1920} />
        <Composition
          id="ActoJurisdicciones"
          component={ActoJurisdicciones}
          durationInFrames={DURACION_ACTO_JURISDICCIONES}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition id="ActoTiempo" component={ActoTiempo} durationInFrames={DURACION_ACTO_TIEMPO} fps={30} width={1080} height={1920} />
      </Folder>
      <Folder name="Salarios">
        <Composition
          id="SalariosPapel"
          component={SalariosPapel}
          durationInFrames={DURACION_SALARIOS_PAPEL}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="SalariosMapa"
          component={SalariosMapa}
          durationInFrames={DURACION_SALARIOS_MAPA}
          fps={30}
          width={1920}
          height={1080}
        />
      </Folder>
      <Folder name="Natalidad-40s">
        {/* La versión que se publica, con la voz sintética alpa-es masculina (elegida por el autor el 11/12/2026) */}
        <Composition id="Natalidad40" component={Natalidad40} defaultProps={{ voz: "alpaMasculina" }} durationInFrames={duracionNatalidad("alpaMasculina")} fps={30} width={1080} height={1920} />
        {/* La misma con la voz grabada por el autor, para comparar */}
        <Composition id="Natalidad40Autor" component={Natalidad40} defaultProps={{ voz: "autor" }} durationInFrames={duracionNatalidad("autor")} fps={30} width={1080} height={1920} />
        <Still id="BocetoNatalidad40" component={BocetoNatalidad40} width={1080} height={1920} />
      </Folder>
      <Folder name="Salarios-40s">
        <Still id="BocetoSalarios40Horizontal" component={BocetoSalarios40} width={1920} height={1080} />
        <Still id="BocetoSalarios40Vertical" component={BocetoSalarios40} width={1080} height={1920} />
      </Folder>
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
