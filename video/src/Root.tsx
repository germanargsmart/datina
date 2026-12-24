import { OPCIONES, OpcionesDocentes } from "./videos/docentes-opciones/Opciones";
import { CalculateMetadataFunction, Composition, Folder, Still } from "remotion";
import { BocetoSalarios40 } from "./videos/salarios40/Boceto";
import { BocetoNatalidad40 } from "./videos/natalidad40/Boceto";
import { BocetoAtlasAntartida, BocetoAtlasArgentina, BocetoFotoCifras, BocetoMapaGris } from "./videos/lugares/Bocetos";
import { MapaGrisA, MapaGrisB, MapaGrisC, MapaGrisD, MapaGrisE, MapaGrisF, MapaGrisG, SateliteA, SateliteB, SateliteC, SateliteD, SateliteE } from "./videos/lugares/Maquetas";
import { DURACION_LUGARES, marcasMapaGris, marcasSatelite, PruebaMapaGris, PruebaSatelite } from "./videos/lugares/MapasAnimados";
import { DURACION_NATALIDAD_PROVINCIAS, marcasNatalidadProvincias, NatalidadProvincias } from "./videos/natalidad-provincias/NatalidadProvincias";
import { DURACION_NATALIDAD_COMPLETO, marcasNatalidadCompleto, NatalidadCompleto } from "./videos/natalidad-completo/NatalidadCompleto";
import { duracionNatalidad, marcasNatalidad, Natalidad40 } from "./videos/natalidad40/Natalidad40";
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
import { conGuias } from "./estilo/zonas";
import { DURACION_SALARIOS_COLLAGE, marcasSalariosCollage, SalariosCollage } from "./videos/salarios-collage/SalariosCollage";
import { DocentesCollage, DURACION_DOCENTES_COLLAGE, marcasDocentesCollage } from "./videos/docentes-collage/DocentesCollage";
import { DocentesRecibo, DURACION_DOCENTES_RECIBO, marcasDocentesRecibo } from "./videos/docentes-recibo/DocentesRecibo";
import { DocentesLapiz, DURACION_DOCENTES_LAPIZ, marcasDocentesLapiz } from "./videos/docentes-lapiz/DocentesLapiz";
import { DocentesMapa, DURACION_DOCENTES_MAPA, marcasDocentesMapa } from "./videos/docentes-mapa/DocentesMapa";
import { DURACION_PISA_COLLAGE, marcasPisaCollage, PisaCollage } from "./videos/pisa-collage/PisaCollage";
import { DURACION_PIEZAS_V2, PiezasV2 } from "./videos/prueba-piezas/PiezasV2";

// Cada composición acepta la prop opcional mostrarGuias, que dibuja las zonas seguras (src/estilo/zonas.tsx)
const ActoJurisdiccionesG = conGuias(ActoJurisdicciones);
const ActoMapaG = conGuias(ActoMapa);
const ActoTiempoG = conGuias(ActoTiempo);
const BocetoNatalidad40G = conGuias(BocetoNatalidad40);
const BocetoSalarios40G = conGuias(BocetoSalarios40);
const GraficoPapelG = conGuias(GraficoPapel);
const PiezasV2G = conGuias(PiezasV2);
const Natalidad40G = conGuias(Natalidad40);
const SalariosHistoriaG = conGuias(SalariosHistoria);
const SalariosMapaG = conGuias(SalariosMapa);
const SalariosPapelG = conGuias(SalariosPapel);

// Natalidad40 dice su duración y sus momentos (marcas: el comienzo de cada escena y del cierre) según la voz elegida,
// también si se cambia la voz en el Studio. La inspección por hoja de contacto los lee (scripts/inspeccionar-video.mjs)
const metadatosNatalidad: CalculateMetadataFunction<React.ComponentProps<typeof Natalidad40G>> = ({ props }) => ({
  durationInFrames: duracionNatalidad(props.voz),
  props: { ...props, marcas: marcasNatalidad(props.voz) },
});

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Folder name="Salarios-historia">
        <Composition
          id="SalariosHistoria"
          component={SalariosHistoriaG}
          durationInFrames={DURACION_SALARIOS_HISTORIA}
          fps={30}
          width={1080}
          height={1920}
        />
        {/* collage de papel con la historia de SalariosHistoria y el cierre de marca (pedido del autor del 20/12/2026) */}
        <Composition
          id="SalariosCollage"
          component={conGuias(SalariosCollage)}
          durationInFrames={DURACION_SALARIOS_COLLAGE}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasSalariosCollage }}
        />
        {/* sueldo docente en collage, con la voz grave femenina (pedido del autor del 21 y 22/12/2026) */}
        <Composition
          id="DocentesCollage"
          component={conGuias(DocentesCollage)}
          durationInFrames={DURACION_DOCENTES_COLLAGE}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasDocentesCollage }}
        />
        {/* sueldo docente con el formato de NatalidadCompleto, la misma voz (pedido del autor del 24/12/2026) */}
        <Composition id="OpcionesDocentes" component={OpcionesDocentes} durationInFrames={OPCIONES.length} fps={30} width={1080} height={1920} />
        <Composition
          id="DocentesRecibo"
          component={conGuias(DocentesRecibo)}
          durationInFrames={DURACION_DOCENTES_RECIBO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasDocentesRecibo }}
        />
        <Composition
          id="DocentesLapiz"
          component={conGuias(DocentesLapiz)}
          durationInFrames={DURACION_DOCENTES_LAPIZ}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasDocentesLapiz }}
        />
        <Composition
          id="DocentesMapa"
          component={conGuias(DocentesMapa)}
          durationInFrames={DURACION_DOCENTES_MAPA}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasDocentesMapa }}
        />
        {/* PISA y Aprender en collage, con la voz grave femenina (pedido del autor del 21 y 22/12/2026) */}
        <Composition
          id="PisaCollage"
          component={conGuias(PisaCollage)}
          durationInFrames={DURACION_PISA_COLLAGE}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasPisaCollage }}
        />
        <Composition id="ActoMapa" component={ActoMapaG} durationInFrames={DURACION_ACTO_MAPA} fps={30} width={1080} height={1920} />
        <Composition
          id="ActoJurisdicciones"
          component={ActoJurisdiccionesG}
          durationInFrames={DURACION_ACTO_JURISDICCIONES}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition id="ActoTiempo" component={ActoTiempoG} durationInFrames={DURACION_ACTO_TIEMPO} fps={30} width={1080} height={1920} />
      </Folder>
      <Folder name="Salarios">
        <Composition
          id="SalariosPapel"
          component={SalariosPapelG}
          durationInFrames={DURACION_SALARIOS_PAPEL}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="SalariosMapa"
          component={SalariosMapaG}
          durationInFrames={DURACION_SALARIOS_MAPA}
          fps={30}
          width={1920}
          height={1080}
        />
      </Folder>
      {/* Los tres tratamientos geográficos (pedido del autor del 12/12/2026), para aprobar antes de animar */}
      <Folder name="Lugares">
        <Still id="BocetoAtlasArgentina" component={conGuias(BocetoAtlasArgentina)} width={1080} height={1920} />
        <Still id="BocetoAtlasAntartida" component={conGuias(BocetoAtlasAntartida)} width={1080} height={1920} />
        <Still id="BocetoFotoCifras" component={conGuias(BocetoFotoCifras)} width={1080} height={1920} />
        <Still id="BocetoMapaGris" component={conGuias(BocetoMapaGris)} width={1080} height={1920} />
        {/* Maquetas para ordenar los datos sobre los mapas (pedido del autor del 12/12/2026) */}
        <Still id="MaquetaMapaGrisA" component={conGuias(MapaGrisA)} width={1080} height={1920} />
        <Still id="MaquetaMapaGrisB" component={conGuias(MapaGrisB)} width={1080} height={1920} />
        <Still id="MaquetaMapaGrisC" component={conGuias(MapaGrisC)} width={1080} height={1920} />
        <Still id="MaquetaMapaGrisD" component={conGuias(MapaGrisD)} width={1080} height={1920} />
        <Still id="MaquetaMapaGrisE" component={conGuias(MapaGrisE)} width={1080} height={1920} />
        <Still id="MaquetaMapaGrisF" component={conGuias(MapaGrisF)} width={1080} height={1920} />
        <Still id="MaquetaMapaGrisG" component={conGuias(MapaGrisG)} width={1080} height={1920} />
        <Still id="MaquetaSateliteA" component={conGuias(SateliteA)} width={1080} height={1920} />
        <Still id="MaquetaSateliteB" component={conGuias(SateliteB)} width={1080} height={1920} />
        <Still id="MaquetaSateliteC" component={conGuias(SateliteC)} width={1080} height={1920} />
        <Still id="MaquetaSateliteD" component={conGuias(SateliteD)} width={1080} height={1920} />
        <Still id="MaquetaSateliteE" component={conGuias(SateliteE)} width={1080} height={1920} />
        {/* Las dos elegidas, animadas (piezas.tsx) */}
        <Composition id="LugaresMapaGris" component={conGuias(PruebaMapaGris)} durationInFrames={DURACION_LUGARES} fps={30} width={1080} height={1920} defaultProps={{ marcas: marcasMapaGris }} />
        <Composition id="LugaresSatelite" component={conGuias(PruebaSatelite)} durationInFrames={DURACION_LUGARES} fps={30} width={1080} height={1920} defaultProps={{ marcas: marcasSatelite }} />
        {/* el video nuevo con el mapa gris (pedido del autor del 12/12/2026), con la música de Natalidad40 */}
        <Composition
          id="NatalidadProvincias"
          component={conGuias(NatalidadProvincias)}
          durationInFrames={DURACION_NATALIDAD_PROVINCIAS}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasNatalidadProvincias }}
        />
        {/* el video completo, de lo general a lo particular (pedido del autor del 12/12/2026): país, jurisdicciones, OCDE y edades */}
        <Composition
          id="NatalidadCompleto"
          component={conGuias(NatalidadCompleto)}
          durationInFrames={DURACION_NATALIDAD_COMPLETO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasNatalidadCompleto }}
        />
      </Folder>
      <Folder name="Natalidad-40s">
        {/* La versión que se publica, con la voz de Claudio Antoci de ElevenLabs (elegida por el autor el 11/12/2026) */}
        <Composition id="Natalidad40" component={Natalidad40G} defaultProps={{ voz: "claudio", musica: "tangoDeManzana" }} calculateMetadata={metadatosNatalidad} fps={30} width={1080} height={1920} />
        {/* Natalidad40Alpa y Natalidad40Autor salieron el 12/12/2026: leen el guion viejo */}
        <Still id="BocetoNatalidad40" component={BocetoNatalidad40G} width={1080} height={1920} />
      </Folder>
      <Folder name="Salarios-40s">
        <Still id="BocetoSalarios40Horizontal" component={BocetoSalarios40G} width={1920} height={1080} />
        <Still id="BocetoSalarios40Vertical" component={BocetoSalarios40G} width={1080} height={1920} />
      </Folder>
      <Folder name="Pruebas-de-estilo">
        {/* Las piezas del motor v2 (prompts/motor-v2.md, prompt A) */}
        <Composition id="PruebaPiezasV2" component={PiezasV2G} durationInFrames={DURACION_PIEZAS_V2} fps={30} width={1080} height={1920} defaultProps={{ textura: true }} />
        <Composition
          id="PruebaGraficoPapel"
          component={GraficoPapelG}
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
