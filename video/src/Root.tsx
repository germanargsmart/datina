import { CalculateMetadataFunction, Composition, Folder, Still } from "remotion";
import { BocetoSalarios40 } from "./videos/salarios40/Boceto";
import { BocetoNatalidad40 } from "./videos/natalidad40/Boceto";
import { BocetoAtlasAntartida, BocetoAtlasArgentina, BocetoFotoCifras, BocetoMapaGris } from "./videos/lugares/Bocetos";
import { MapaGrisA, MapaGrisB, MapaGrisC, MapaGrisD, MapaGrisE, MapaGrisF, MapaGrisG, SateliteA, SateliteB, SateliteC, SateliteD, SateliteE } from "./videos/lugares/Maquetas";
import { DURACION_LUGARES, marcasMapaGris, marcasSatelite, PruebaMapaGris, PruebaSatelite } from "./videos/lugares/MapasAnimados";
import { DURACION_NATALIDAD_PROVINCIAS, marcasNatalidadProvincias, NatalidadProvincias } from "./videos/natalidad-provincias/NatalidadProvincias";
import { DURACION_NATALIDAD_COMPLETO, marcasNatalidadCompleto, NatalidadCompleto } from "./videos/natalidad-completo/NatalidadCompleto";
import { DURACION_NATALIDAD_PREGUNTAS, marcasNatalidadPreguntas, NatalidadPreguntas } from "./videos/natalidad-preguntas/NatalidadPreguntas";
import { DURACION_NATALIDAD_PRUEBA, marcasNatalidadPrueba, NatalidadPrueba } from "./videos/natalidad-prueba/NatalidadPrueba";
import { DURACION_NATALIDAD_CORTO, marcasNatalidadCorto, marcasNatalidadCortoCorte, NatalidadCorto } from "./videos/natalidad-corto/NatalidadCorto";
import { duracionNatalidad, marcasNatalidad, Natalidad40 } from "./videos/natalidad40/Natalidad40";
import { DURACION_MAQUETA_PENSIONES, MaquetaPensiones, marcasMaquetaPensiones } from "./videos/pensiones-invalidez/Maqueta";
import { DURACION_MAQUETA_PETROLEO, MaquetaPetroleo, marcasMaquetaPetroleo } from "./videos/petroleo/Maqueta";
import { DURACION_PENSIONES_INVALIDEZ, marcasPensionesInvalidez, PensionesInvalidez } from "./videos/pensiones-invalidez/PensionesInvalidez";
import { DURACION_PETROLEO, marcasPetroleo, Petroleo } from "./videos/petroleo/Petroleo";
import { DURACION_MAQUETA_PETROLEO_VIAJE, MaquetaPetroleoViaje, marcasMaquetaPetroleoViaje } from "./videos/petroleo-viaje/Maqueta";
import { DURACION_PETROLEO_VIAJE, marcasPetroleoViaje, PetroleoViaje } from "./videos/petroleo-viaje/PetroleoViaje";
import { DURACION_PETROLEO_PREGUNTAS, marcasPetroleoPreguntas, PetroleoPreguntas } from "./videos/petroleo-preguntas/PetroleoPreguntas";
import { DURACION_PENSIONES_MIL, marcasPensionesMil, PensionesMil } from "./videos/pensiones-mil/PensionesMil";
import { DURACION_PENSIONES_PREGUNTAS, marcasPensionesPreguntas, PensionesPreguntas } from "./videos/pensiones-preguntas/PensionesPreguntas";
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
import { DURACION_PIEZAS_V2, PiezasV2 } from "./videos/prueba-piezas/PiezasV2";
import { CorteCoincidencia, DURACION_CORTE, marcasCorte } from "./videos/corte-coincidencia/CorteCoincidencia";
import { MaquetaNubesFlecha } from "./videos/natalidad-ganchos/Maqueta";
import { DURACION_NATALIDAD_GANCHOS, marcasNatalidadGanchos, NatalidadGanchos } from "./videos/natalidad-ganchos/NatalidadGanchos";

// Cada composición acepta la prop opcional mostrarGuias, que dibuja las zonas seguras (src/estilo/zonas.tsx)
const ActoJurisdiccionesG = conGuias(ActoJurisdicciones);
const ActoMapaG = conGuias(ActoMapa);
const ActoTiempoG = conGuias(ActoTiempo);
const BocetoNatalidad40G = conGuias(BocetoNatalidad40);
const BocetoSalarios40G = conGuias(BocetoSalarios40);
const GraficoPapelG = conGuias(GraficoPapel);
const PiezasV2G = conGuias(PiezasV2);
const CorteCoincidenciaG = conGuias(CorteCoincidencia);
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
        {/* natalidad con una sola pregunta, como PetroleoPreguntas (14/12/2026): el país, las jurisdicciones, la OCDE, las edades y Entonces */}
        <Composition
          id="NatalidadPreguntas"
          component={conGuias(NatalidadPreguntas)}
          durationInFrames={DURACION_NATALIDAD_PREGUNTAS}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasNatalidadPreguntas }}
        />
        {/* NatalidadPreguntas v2 con el guion nuevo (técnica, ganchos y sinónimos), el zoom con corte, las nubes y la flecha (15/12/2026) */}
        <Composition
          id="NatalidadGanchos"
          component={conGuias(NatalidadGanchos)}
          durationInFrames={DURACION_NATALIDAD_GANCHOS}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasNatalidadGanchos }}
        />
        {/* la prueba de atención (15/12/2026, ATENCION.md): el comienzo con la cifra a los 3 s y un cambio por frase. No se publica */}
        <Composition
          id="NatalidadPrueba"
          component={conGuias(NatalidadPrueba)}
          durationInFrames={DURACION_NATALIDAD_PRUEBA}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasNatalidadPrueba }}
        />
        {/* el guion corto de unos 59 s (15/12/2026): el comienzo de la prueba, Tierra del Fuego, la OCDE, las edades, Entonces y el final 2 */}
        <Composition
          id="NatalidadCorto"
          component={conGuias(NatalidadCorto)}
          durationInFrames={DURACION_NATALIDAD_CORTO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasNatalidadCorto }}
        />
        {/* la prueba del corte por coincidencia T15 en NatalidadCorto (15/12/2026): del satélite al mapa gris sin fundido. No se publica */}
        <Composition
          id="NatalidadCortoCorte"
          component={conGuias(NatalidadCorto)}
          durationInFrames={DURACION_NATALIDAD_CORTO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana" as const, marcas: marcasNatalidadCortoCorte, paso: "corte" as const }}
        />
        {/* la misma prueba, con la hoja del país que sale por el borde antes de que la cámara se aleje. No se publica */}
        <Composition
          id="NatalidadCortoCorteHojaAntes"
          component={conGuias(NatalidadCorto)}
          durationInFrames={DURACION_NATALIDAD_CORTO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana" as const, marcas: marcasNatalidadCortoCorte, paso: "corte-hoja-antes" as const }}
        />
      </Folder>
      {/* videos de otros datos (pedido del autor del 13/12/2026: "petróleo, discapacidad"), con el formato del mapa gris */}
      <Folder name="Otros-datos">
        {/* Con la voz de Claudio Antoci, como NatalidadProvincias (13/12/2026) */}
        <Composition
          id="PensionesInvalidez"
          component={conGuias(PensionesInvalidez)}
          durationInFrames={DURACION_PENSIONES_INVALIDEZ}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasPensionesInvalidez }}
        />
        <Composition
          id="Petroleo"
          component={conGuias(Petroleo)}
          durationInFrames={DURACION_PETROLEO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasPetroleo }}
        />
        {/* el petróleo con otro formato, con la voz de Claudio Antoci (13/12/2026): el campo, Neuquén y el barco */}
        <Composition
          id="PetroleoViaje"
          component={conGuias(PetroleoViaje)}
          durationInFrames={DURACION_PETROLEO_VIAJE}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasPetroleoViaje }}
        />
        {/* el petróleo con una sola pregunta y la voz de 86 segundos (14/12/2026): cuánto produce, los dólares y lo que exporta */}
        <Composition
          id="PetroleoPreguntas"
          component={conGuias(PetroleoPreguntas)}
          durationInFrames={DURACION_PETROLEO_PREGUNTAS}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasPetroleoPreguntas }}
        />
        {/* las pensiones con el formato del petróleo "viaje" (13/12/2026): el satélite, las columnas de cuadritos y los mil cuadritos */}
        <Composition
          id="PensionesMil"
          component={conGuias(PensionesMil)}
          durationInFrames={DURACION_PENSIONES_MIL}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasPensionesMil }}
        />
        {/* las pensiones con una sola pregunta, como PetroleoPreguntas (14/12/2026): cada año, las provincias, otros países y Entonces */}
        <Composition
          id="PensionesPreguntas"
          component={conGuias(PensionesPreguntas)}
          durationInFrames={DURACION_PENSIONES_PREGUNTAS}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasPensionesPreguntas }}
        />
        <Composition
          id="MaquetaPensiones"
          component={conGuias(MaquetaPensiones)}
          durationInFrames={DURACION_MAQUETA_PENSIONES}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasMaquetaPensiones }}
        />
        <Composition
          id="MaquetaPetroleo"
          component={conGuias(MaquetaPetroleo)}
          durationInFrames={DURACION_MAQUETA_PETROLEO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasMaquetaPetroleo }}
        />
        {/* el petróleo con otro formato (pedido del autor del 13/12/2026: "vigías, torres, fotos de Neuquén", "un barco"): la maqueta sin voz */}
        <Composition
          id="MaquetaPetroleoViaje"
          component={conGuias(MaquetaPetroleoViaje)}
          durationInFrames={DURACION_MAQUETA_PETROLEO_VIAJE}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasMaquetaPetroleoViaje }}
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
        {/* El corte por coincidencia del satélite al mapa gris (informe v8, pedido del autor del 15/12/2026): tres pasos para comparar. No se publica */}
        {/* Nubes de collage y flecha de baja sobre un cuadro de NatalidadPreguntas (pedido del autor del 15/12/2026). No se publica */}
        <Composition id="MaquetaNubesFlechaCurva" component={MaquetaNubesFlecha} durationInFrames={DURACION_NATALIDAD_PREGUNTAS} fps={30} width={1080} height={1920} defaultProps={{ flecha: "curva" as const }} />
        <Composition id="MaquetaNubesFlechaRecta" component={MaquetaNubesFlecha} durationInFrames={DURACION_NATALIDAD_PREGUNTAS} fps={30} width={1080} height={1920} defaultProps={{ flecha: "recta" as const }} />
        <Composition id="PruebaCorteAlejarse" component={CorteCoincidenciaG} durationInFrames={DURACION_CORTE} fps={30} width={1080} height={1920} defaultProps={{ sentido: "alejarse" as const, marcas: marcasCorte }} />
        <Composition id="PruebaCorteAcercarse" component={CorteCoincidenciaG} durationInFrames={DURACION_CORTE} fps={30} width={1080} height={1920} defaultProps={{ sentido: "acercarse" as const, marcas: marcasCorte }} />
        <Composition id="PruebaCorteFundido" component={CorteCoincidenciaG} durationInFrames={DURACION_CORTE} fps={30} width={1080} height={1920} defaultProps={{ sentido: "fundido" as const, marcas: marcasCorte }} />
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
