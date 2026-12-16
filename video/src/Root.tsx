import { DURACION_POBREZA_GRAFICOS, marcasPobrezaGraficos, PobrezaGraficos } from "./videos/pobreza-graficos/PobrezaGraficos";
import { OPCIONES, OpcionesDocentes } from "./videos/docentes-opciones/Opciones";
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
import { DURACION_SALARIOS_COLLAGE, marcasSalariosCollage, SalariosCollage } from "./videos/salarios-collage/SalariosCollage";
import { DocentesCollage, DURACION_DOCENTES_COLLAGE, marcasDocentesCollage } from "./videos/docentes-collage/DocentesCollage";
import { DURACION_POBREZA_CANASTA, marcasPobrezaCanasta, PobrezaCanasta } from "./videos/pobreza-canasta/PobrezaCanasta";
import { DURACION_POBREZA_MEDIO_SIGLO, marcasPobrezaMedioSiglo, PobrezaMedioSiglo } from "./videos/pobreza-medio-siglo/PobrezaMedioSiglo";
import { DocentesRecibo, DURACION_DOCENTES_RECIBO, marcasDocentesRecibo } from "./videos/docentes-recibo/DocentesRecibo";
import { DocentesLapiz, DURACION_DOCENTES_LAPIZ, marcasDocentesLapiz } from "./videos/docentes-lapiz/DocentesLapiz";
import { DocentesMapa, DURACION_DOCENTES_MAPA, marcasDocentesMapa } from "./videos/docentes-mapa/DocentesMapa";
import { DURACION_PISA_COLLAGE, marcasPisaCollage, PisaCollage } from "./videos/pisa-collage/PisaCollage";
import { DURACION_PIEZAS_V2, PiezasV2 } from "./videos/prueba-piezas/PiezasV2";
import { CorteCoincidencia, DURACION_CORTE, marcasCorte } from "./videos/corte-coincidencia/CorteCoincidencia";
import { MaquetaNubesFlecha } from "./videos/natalidad-ganchos/Maqueta";
import { DURACION_NATALIDAD_GANCHOS, marcasNatalidadGanchos, NatalidadGanchos } from "./videos/natalidad-ganchos/NatalidadGanchos";
import { MaquetaInflacionA, MaquetaInflacionB, MaquetaInflacionC, MaquetaInflacionD } from "./videos/inflacion-ceros/Maqueta";
import { DURACION_INFLACION_CEROS, InflacionCeros, marcasInflacionCeros } from "./videos/inflacion-ceros/InflacionCeros";
import { DURACION_REEL_CEROS, marcasReelCeros, ReelCeros } from "./videos/inflacion-reels/ReelCeros";
import { DURACION_REEL_VECINOS, marcasReelVecinos, ReelVecinos } from "./videos/inflacion-reels/ReelVecinos";
import { DURACION_PBI_ESTANCAMIENTO, marcasPbiEstancamiento, PbiEstancamiento } from "./videos/pbi-estancamiento/PbiEstancamiento";
import { DURACION_REEL_REGION, marcasReelRegion, ReelRegion } from "./videos/pbi-reels/ReelRegion";
import { DURACION_CIERRE, marcasCierre, ReelRegionPerfil, ReelRegionWeb } from "./videos/pbi-reels/ReelRegionCierres";
import { DURACION_REEL_SERRUCHO, marcasReelSerrucho, ReelSerrucho } from "./videos/pbi-reels/ReelSerrucho";
import { DURACION_REEL_DOBLE, marcasReelDoble, ReelDoble } from "./videos/pbi-reels/ReelDoble";
import { DURACION_REEL_PETROLEO, marcasReelPetroleo, ReelPetroleo } from "./videos/petroleo-reel/ReelBarco";
import { DURACION_REEL_VOTO, marcasReelVoto, ReelVoto } from "./videos/voto-reel/ReelVoto";
import { DURACION_REEL_VOTO_AFICHES, marcasReelVotoAfiches, ReelVotoAfiches } from "./videos/voto-reel/ReelVotoAfiches";
import { DURACION_REEL_EXPORTACIONES, marcasReelExportaciones, ReelExportaciones } from "./videos/exportaciones-reel/ReelExportaciones";
import { DURACION_REEL_COMPRADORES, marcasReelCompradores, ReelCompradores } from "./videos/compradores-reel/ReelCompradores";
import { AFICHES, DURACION_PRUEBA_AFICHES, PruebaAfiches } from "./videos/comercio-afiches/Afiches";
import { DURACION_REEL_QUIEN, marcasReelQuien, ReelQuien } from "./videos/comercio-afiches/ReelQuien";
import { DURACION_REEL_MESSI, marcasReelMessi, ReelMessi } from "./videos/messi-reel/ReelMessi";
import { DURACION_REEL_AYMAR, marcasReelAymar, ReelAymar } from "./videos/aymar-reel/ReelAymar";
import { DURACION_REEL_VENTAS, marcasReelVentas, ReelVentas } from "./videos/comercio-afiches/ReelVentas";
import { conGuiasReel } from "./videos/pbi-reels/sistema";
import { DURACION_PRUEBA_LLUVIA, DURACION_PRUEBA_TACHADO, PruebaLluvia, PruebaTachado, SerioDocumental, SerioExpediente, SerioRevista } from "./videos/inflacion-ceros/Serio";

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
        {/* la pobreza de la región con la canasta argentina, con el guion del autor (pedido del 27/12/2026) */}
        <Composition
          id="PobrezaGraficos"
          component={conGuias(PobrezaGraficos)}
          durationInFrames={DURACION_POBREZA_GRAFICOS}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasPobrezaGraficos }}
        />
        <Composition
          id="PobrezaMedioSiglo"
          component={conGuias(PobrezaMedioSiglo)}
          durationInFrames={DURACION_POBREZA_MEDIO_SIGLO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasPobrezaMedioSiglo }}
        />
        <Composition
          id="PobrezaCanasta"
          component={conGuias(PobrezaCanasta)}
          durationInFrames={DURACION_POBREZA_CANASTA}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ marcas: marcasPobrezaCanasta }}
        />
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
      {/* Cuadros de muestra del rediseño de los reels de comercio exterior (20/12/2026), sin aprobar */}
      <Folder name="Comercio-afiches">
        {Object.entries(AFICHES).map(([id, C]) => (
          <Still key={id} id={`Afiche${id}`} component={conGuiasReel(C)} width={1080} height={1920} />
        ))}
        <Composition id="PruebaAfiches" component={PruebaAfiches} durationInFrames={DURACION_PRUEBA_AFICHES} fps={30} width={1080} height={1920} />
      </Folder>
      <Folder name="Inflacion">
        <Still id="MaquetaInflacionA" component={conGuias(MaquetaInflacionA)} width={1080} height={1920} />
        <Still id="MaquetaInflacionB" component={conGuias(MaquetaInflacionB)} width={1080} height={1920} />
        <Still id="MaquetaInflacionC" component={conGuias(MaquetaInflacionC)} width={1080} height={1920} />
        <Still id="MaquetaInflacionD" component={conGuias(MaquetaInflacionD)} width={1080} height={1920} />
        {/* Segunda vuelta, "más serio" y con los billetes del autor (16/12/2026): solo en esta computadora, ver Serio.tsx */}
        <Still id="MaquetaInflacionSerio1" component={conGuias(SerioExpediente)} width={1080} height={1920} />
        <Still id="MaquetaInflacionSerio2" component={conGuias(SerioRevista)} width={1080} height={1920} />
        <Still id="MaquetaInflacionSerio3" component={conGuias(SerioDocumental)} width={1080} height={1920} />
        <Composition id="PruebaInflacionTachado" component={PruebaTachado} durationInFrames={DURACION_PRUEBA_TACHADO} fps={30} width={1080} height={1920} />
        <Composition id="PruebaInflacionLluvia" component={PruebaLluvia} durationInFrames={DURACION_PRUEBA_LLUVIA} fps={30} width={1080} height={1920} />
        {/* el video entero en el estilo documental, con la sexta toma (16/12/2026). No se publica: billetes y edificio sin licencia */}
        <Composition
          id="InflacionCeros"
          component={conGuias(InflacionCeros)}
          durationInFrames={DURACION_INFLACION_CEROS}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasInflacionCeros }}
        />
        {/* Los dos reels de la inflación (16/12/2026): el video de los ceros partido en dos, con el sistema visual de pbi-reels/sistema.tsx */}
        <Composition
          id="InflacionReelCeros"
          component={conGuiasReel(ReelCeros)}
          durationInFrames={DURACION_REEL_CEROS}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasReelCeros }}
        />
        <Composition
          id="InflacionReelVecinos"
          component={conGuiasReel(ReelVecinos)}
          durationInFrames={DURACION_REEL_VECINOS}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasReelVecinos }}
        />
      </Folder>
      {/* ¿Por qué dejamos de crecer? (16/12/2026): el estancamiento del PBI por persona, sobre papel y sin imágenes */}
      <Folder name="Pbi">
        <Composition
          id="PbiEstancamiento"
          component={conGuias(PbiEstancamiento)}
          durationInFrames={DURACION_PBI_ESTANCAMIENTO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "evilPlan", marcas: marcasPbiEstancamiento }}
        />
        {/* Los tres reels del PBI (16/12/2026): el mismo tema en tres piezas, con el sistema visual de pbi-reels/sistema.tsx */}
        <Composition
          id="PbiReelRegion"
          component={conGuiasReel(ReelRegion)}
          durationInFrames={DURACION_REEL_REGION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "evilPlan", marcas: marcasReelRegion }}
        />
        {/* Dos pruebas de cierre del reel de la región (22/12/2026): la frase con datina.com.ar y la misma con el link del perfil */}
        <Composition
          id="PbiReelRegionWeb"
          component={conGuiasReel(ReelRegionWeb)}
          durationInFrames={DURACION_CIERRE.web}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "evilPlan", marcas: marcasCierre.web }}
        />
        <Composition
          id="PbiReelRegionPerfil"
          component={conGuiasReel(ReelRegionPerfil)}
          durationInFrames={DURACION_CIERRE.perfil}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "evilPlan", marcas: marcasCierre.perfil }}
        />
        <Composition
          id="PbiReelSerrucho"
          component={conGuiasReel(ReelSerrucho)}
          durationInFrames={DURACION_REEL_SERRUCHO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "evilPlan", marcas: marcasReelSerrucho }}
        />
        <Composition
          id="PbiReelDoble"
          component={conGuiasReel(ReelDoble)}
          durationInFrames={DURACION_REEL_DOBLE}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "evilPlan", marcas: marcasReelDoble }}
        />
        <Composition
          id="PetroleoReel"
          component={conGuiasReel(ReelPetroleo)}
          durationInFrames={DURACION_REEL_PETROLEO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "evilPlan", marcas: marcasReelPetroleo }}
        />
        {/* Cuánto pesa el voto de cada provincia en Diputados (18/12/2026) */}
        <Composition
          id="VotoReel"
          component={conGuiasReel(ReelVoto)}
          durationInFrames={DURACION_REEL_VOTO}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasReelVoto }}
        />
        {/* El mismo reel con la visual de los afiches (20/12/2026) */}
        <Composition
          id="VotoAfichesReel"
          component={conGuiasReel(ReelVotoAfiches)}
          durationInFrames={DURACION_REEL_VOTO_AFICHES}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasReelVotoAfiches }}
        />
        {/* Qué exporta la Argentina y quién le compra (19/12/2026): dos reels en pareja, con dibujos distintos */}
        <Composition
          id="ExportacionesReel"
          component={conGuiasReel(ReelExportaciones)}
          durationInFrames={DURACION_REEL_EXPORTACIONES}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasReelExportaciones }}
        />
        <Composition
          id="CompradoresReel"
          component={conGuiasReel(ReelCompradores)}
          durationInFrames={DURACION_REEL_COMPRADORES}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "evilPlan", marcas: marcasReelCompradores }}
        />
        {/* Los dos rehechos con afiches y fotos (20/12/2026): materiales en comercio-afiches/materiales.tsx */}
        <Composition
          id="VentasReel"
          component={conGuiasReel(ReelVentas)}
          durationInFrames={DURACION_REEL_VENTAS}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasReelVentas }}
        />
        <Composition
          id="QuienReel"
          component={conGuiasReel(ReelQuien)}
          durationInFrames={DURACION_REEL_QUIEN}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "evilPlan", marcas: marcasReelQuien }}
        />
      </Folder>
      <Folder name="Futbol">
        {/* Con la voz grave, grabada el 20 de diciembre de 2026 */}
        <Composition
          id="MessiReel"
          component={conGuiasReel(ReelMessi)}
          durationInFrames={DURACION_REEL_MESSI}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "upbeatForever", marcas: marcasReelMessi }}
        />
        {/* Luciana Aymar, con la voz grave (21/12/2026) */}
        <Composition
          id="AymarReel"
          component={conGuiasReel(ReelAymar)}
          durationInFrames={DURACION_REEL_AYMAR}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ musica: "tangoDeManzana", marcas: marcasReelAymar }}
        />
      </Folder>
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
