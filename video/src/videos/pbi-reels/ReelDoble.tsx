// Reel 3 del PBI por persona: "¿Cuánto tarda la Argentina en duplicar lo que produce?" (16 de diciembre de 2026).
// Una sola escena que se va abriendo: la línea de medio siglo con su escala, el ritmo promedio por año y, al alejarse el
// gráfico hasta 2107, la curva punteada de "a este ritmo" hasta el doble del nivel del último año. Al final, la misma
// cuenta al paso de Chile y de Uruguay. Todo con Maddison 2023 (1972 a 2022): los ritmos y los años salen de datos.ts.
// El sistema visual, en sistema.tsx. La voz no está grabada: los momentos salen de unos tiempos de borrador.
import React from "react";
import { AbsoluteFill } from "remotion";
import { n0, n1, variacion } from "../../estilo/textos";
import type { IdMusica } from "../../estilo/musicas";
import type { Marcas } from "../natalidad40/Natalidad40";
import { type VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import guion from "../../datos/pbi-reel-doble-voz.json";
import tiempos from "../../datos/pbi-reel-doble-40s-grave-palabras-final.json";
import { ANIO_DOBLE, ANIOS_DOBLE, ANUAL, ARG, ARG_ULT, DESDE, DOBLE, proyeccion, ULT, VECINOS } from "./datos";
import {
  camino,
  caminoHasta,
  CierrePregunta,
  ENTRA_PEDIDO,
  CierreReel,
  CifraGigante,
  duracionReel,
  type Dominio,
  EjeX,
  EjeY,
  Encabezado,
  Entra,
  entre,
  escalas,
  Etiqueta,
  FirmaReel,
  FondoReel,
  FOTO_BANDERA,
  FuenteReel,
  letra,
  mezclar,
  Portada,
  type Punto,
  REEL,
  type Renglon,
  sale,
  SonidoReel,
  suave,
  tramo,
  useReel,
} from "./sistema";

// Con la voz grabada: archivo "voz/pbi-reel-doble-40s-grave-final.wav" y sus tiempos de verdad
// La voz: "Datina - voz grave" a 1,12 y estabilidad 0,3, grabada el 17/12/2026 (el autor: "todos estos pasalos a la última voz").
// La de Claudio del 16/12 queda en public/voz y src/datos con "claudio" en el nombre.
const VOZ: { archivo: string | null; palabras: VozEditada } = { archivo: "voz/pbi-reel-doble-40s-grave-final.wav", palabras: tiempos as VozEditada };

// ─── Lo que dice la voz tiene que ser lo que dan los datos ──────────────────────────────────────────────────────
const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => `${x.parte}.${x.id}` === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
const RITMO = `${n1(ANUAL * 100)}%`;
if (
  !fraseDe("gancho.anio").includes(String(ANIO_DOBLE)) ||
  !fraseDe("ritmo.promedio").includes(RITMO) ||
  !fraseDe("doble.llegar").includes(`${ANIOS_DOBLE} años`) ||
  !fraseDe("doble.llegar").includes(String(ULT)) ||
  !fraseDe("doble.vecinos").includes("menos de la mitad") ||
  VECINOS.some((v) => v.exacto >= ANIOS_DOBLE / 2 || !fraseDe("doble.vecinos").includes(v.nombre))
) {
  throw new Error("La voz del reel de 2107 dice otra cosa que los datos: node scripts/guion-voz-pbi-reels.mjs");
}

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/pbi-reels-voz.md");
const M = {
  ritmo: cue("gancho.anio", "A"),
  anio: cue("gancho.anio", `${ANIO_DOBLE}.`),
  siglo: cue("ritmo.promedio", "En"),
  p08: cue("ritmo.promedio", RITMO),
  asi: cue("doble.llegar", "Así,"),
  doble: cue("doble.llegar", "doble"),
  a85: cue("doble.llegar", String(ANIOS_DOBLE)),
  paso: cue("doble.vecinos", "Al"),
  chile: cue("doble.vecinos", "Chile"),
  mitad: cue("doble.vecinos", "menos"),
  pregunta: cue("cierre.pregunta", guion.cierre.pregunta.split(" ")[0]),
  leemos: cue("cierre.leemos", guion.cierre.leemos.split(" ")[0]),
  datina: cue("cierre.datina", "Datina."),
};
const CORTE = M.ritmo - 6;
const CORTE_CIERRE = M.pregunta - 8; // la pregunta entra cuando la voz empieza a leerla
const OUTRO = M.datina; // el cierre del sol
enOrden([CORTE, M.anio, M.siglo, M.p08, M.asi, M.doble, M.a85, M.paso, M.chile, M.mitad, CORTE_CIERRE, M.pregunta, M.leemos, OUTRO]);
if (OUTRO - (M.leemos + ENTRA_PEDIDO) < 36) throw new Error("El pedido de comentarios no se ve entero 1,2 s antes del cierre del sol");
if (CORTE < 75) throw new Error("La portada del reel de 2107 dura menos de 2,5 s");
if (M.p08 - 4 - (M.anio + 2) < 36) throw new Error("El año del doble no se ve entero 1,2 s");
if (M.a85 - 4 - (M.p08 + 12) < 36) throw new Error("El ritmo por año no se ve entero 1,2 s");
if (CORTE_CIERRE - (M.mitad + 10) < 36) throw new Error("La comparación con los vecinos no se ve entera 1,2 s antes del cierre");

export const DURACION_REEL_DOBLE = duracionReel(VOZ.palabras, OUTRO);
export const marcasReelDoble: Marcas = {
  escenas: [0, CORTE, M.anio + 10, M.p08 + 14, M.asi + 12, M.doble + 30, M.a85 + 14, M.chile + 20, CORTE_CIERRE],
  cierre: OUTRO,
};

// ─── El gráfico ─────────────────────────────────────────────────────────────────────────────────────────────────
const HOY_D: Dominio = { a0: DESDE, a1: ULT, v0: 8000, v1: 21500 };
const LEJOS: Dominio = { a0: DESDE, a1: ANIO_DOBLE + 3, v0: 8000, v1: 40500 };
if (DOBLE > LEJOS.v1 - 2500 || ARG.some((p) => p.v < HOY_D.v0 + 500 || p.v > HOY_D.v1 - 500)) throw new Error("El gráfico de 2107 se sale de la escala");
const ESTE_RITMO = proyeccion(ANUAL, ANIO_DOBLE);
// Al paso de cada vecino, hasta el momento exacto en que llega al doble
const AL_PASO = VECINOS.map((v) => ({
  ...v,
  curva: [...proyeccion(v.anual, ULT + Math.floor(v.exacto)), { a: ULT + v.exacto, v: DOBLE }] as Punto[],
}));
const COLOR_VECINO = [REEL.grafito, "#b27a00"];

const Grafico: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq } = useReel();
  const S = CORTE;
  // Más grande que en la primera versión (el autor, el 16/12/2026: "hacer los gráficos un poco más grandes"): la cifra de
  // arriba se achicó y la comparación con los vecinos pasó a un solo renglón, y el gráfico ocupa de ahí a la fuente
  const caja = { x0: izq + 124 * u, x1: 870 * u, y0: 738 * u, y1: 1502 * u };
  const kZoom = tramo(f, M.asi, 24, suave);
  const d = mezclar(HOY_D, LEJOS, kZoom);
  const { X, Y } = escalas(caja, d);
  const hasta = entre(DESDE, ULT, tramo(f, S + 4, 26, suave));
  const kPuntas = tramo(f, M.siglo + 6, 8, sale);
  const kDoble = tramo(f, M.doble, 10, sale);
  const hastaRitmo = entre(ULT, ANIO_DOBLE, tramo(f, M.doble, M.a85 - M.doble, suave));
  const kLlega = tramo(f, M.a85, 8, sale);
  const kPaso = tramo(f, M.paso + 2, M.chile - M.paso + 8, suave);
  const kVecinos = tramo(f, M.chile + 8, 8, sale);
  const kMitad = tramo(f, M.mitad, 10, sale);
  return (
    <>
      <Encabezado f={f} desde={S + 2} sobre="PBI por persona de la Argentina" />
      <CifraGigante f={f} desde={S + 3} sale={M.p08 - 4} top={330} cifra={String(ANIO_DOBLE)} tamano={230} nota="A este ritmo, el año en que se duplica lo que produce cada argentino" />
      <CifraGigante f={f} desde={M.p08} sale={M.a85 - 4} top={330} cifra={variacion(ANUAL * 100)} unidad="por año" tamano={174} nota={`PBI por persona, promedio de ${DESDE} a ${ULT}`} />
      <CifraGigante
        f={f}
        desde={M.a85}
        top={330}
        cifra={String(ANIOS_DOBLE)}
        unidad="años"
        tamano={230}
        nota={
          <>
            para llegar al doble del nivel de {ULT}
            <div style={{ opacity: kMitad, translate: `0px ${(1 - kMitad) * 12 * u}px`, marginTop: 6 * u, ...letra(36 * u, 560, 88), color: REEL.grafito, whiteSpace: "nowrap" }}>
              Al paso de {AL_PASO[0].nombre} o de {AL_PASO[1].nombre}, <b style={{ color: REEL.tinta, fontWeight: 850 }}>menos de la mitad</b>
            </div>
          </>
        }
      />
      <EjeY caja={caja} d={d} paso={5000} formato={n0} unidad="Dólares de 2011, a igual poder de compra" k={tramo(f, S + 3, 8)} tamano={32} />
      <EjeX caja={caja} d={d} anios={[DESDE, 1980, 1990, 2000, 2010, ULT]} k={tramo(f, S + 3, 8) * (1 - tramo(f, M.asi, 8))} tamano={32} />
      <EjeX caja={caja} d={d} anios={[DESDE, ULT, ULT + AL_PASO[0].anios, ANIO_DOBLE]} k={tramo(f, M.asi + 14, 10)} tamano={32} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }}>
        <defs>
          <clipPath id="doble-caja">
            <rect x={caja.x0 - 20 * u} y={caja.y0 - 20 * u} width={caja.x1 - caja.x0 + 42 * u} height={caja.y1 - caja.y0 + 40 * u} />
          </clipPath>
        </defs>
        <g clipPath="url(#doble-caja)">
          {/* el doble del último año */}
          <line x1={caja.x0} x2={entre(caja.x0, caja.x1, kDoble)} y1={Y(DOBLE)} y2={Y(DOBLE)} stroke={REEL.tinta} strokeWidth={4 * u} strokeDasharray={`${10 * u} ${9 * u}`} opacity={0.8 * kDoble} />
          {/* al paso de los vecinos */}
          {AL_PASO.map((v, i) => (
            <path key={v.codigo} d={caminoHasta(v.curva, entre(ULT, ULT + v.exacto, kPaso), X, Y)} fill="none" stroke={COLOR_VECINO[i]} strokeWidth={6.5 * u} strokeDasharray={`${2 * u} ${13 * u}`} strokeLinecap="round" opacity={kPaso > 0 ? 1 : 0} />
          ))}
          {/* a este ritmo */}
          <path d={caminoHasta(ESTE_RITMO, hastaRitmo, X, Y)} fill="none" stroke={REEL.azul} strokeWidth={8.5 * u} strokeDasharray={`${3 * u} ${16 * u}`} strokeLinecap="round" opacity={kDoble} />
          <path d={kZoom > 0 ? camino(ARG.map((p) => ({ x: X(p.a), y: Y(p.v) }))) : caminoHasta(ARG, hasta, X, Y)} fill="none" stroke={REEL.azul} strokeWidth={11 * u} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={X(DESDE)} cy={Y(ARG[0].v)} r={14 * u * kPuntas * (1 - kZoom)} fill={REEL.fondo} stroke={REEL.azul} strokeWidth={6 * u * (1 - kZoom)} />
          <circle cx={X(ULT)} cy={Y(ARG_ULT.v)} r={14 * u * kPuntas} fill={REEL.azul} />
          <circle cx={X(ANIO_DOBLE)} cy={Y(DOBLE)} r={18 * u * kLlega} fill={REEL.sol} stroke={REEL.tinta} strokeWidth={6 * u} />
          <circle cx={X(ULT + AL_PASO[0].exacto)} cy={Y(DOBLE)} r={14 * u * kVecinos} fill={REEL.fondo} stroke={REEL.grafito} strokeWidth={6 * u} />
        </g>
      </svg>
      {/* los valores de las dos puntas, arriba a la izquierda (donde no pasa la línea), mientras el gráfico está cerca */}
      <div style={{ position: "absolute", left: caja.x0 + 26 * u, top: caja.y0 + 18 * u, opacity: 1 - tramo(f, M.asi, 6) }}>
        {[
          { p: ARG[0], lleno: false },
          { p: ARG_ULT, lleno: true },
        ].map((x, i) => (
          <Entra key={x.p.a} f={f} desde={M.siglo + 6 + 4 * i} duracion={8} sube={12 * u}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14 * u, marginBottom: 6 * u }}>
              <span style={{ width: 26 * u, height: 26 * u, borderRadius: 999, border: `${5 * u}px solid ${REEL.azul}`, backgroundColor: x.lleno ? REEL.azul : "transparent", alignSelf: "center", boxSizing: "border-box" }} />
              <span style={{ ...letra(42 * u, 650), color: REEL.gris, width: 108 * u }}>{x.p.a}</span>
              <span style={{ ...letra(54 * u, 880, 86) }}>{n0(x.p.v)}</span>
            </div>
          </Entra>
        ))}
      </div>
      <Etiqueta x={caja.x0 + 14 * u} y={Y(DOBLE) - 38 * u} k={kDoble} tamano={40} peso={600} color={REEL.grafito}>
        El doble de {ULT}: <span style={{ color: REEL.tinta, fontWeight: 900 }}>{n0(DOBLE)}</span>
      </Etiqueta>
      <Etiqueta x={X(ULT + AL_PASO[0].exacto) - 66 * u} y={Y(DOBLE) + 58 * u} k={kVecinos} ancla="derecha" tamano={40} peso={650} color={COLOR_VECINO[0]}>
        {AL_PASO[0].nombre}: <span style={{ color: REEL.tinta, fontWeight: 900 }}>{AL_PASO[0].anios} años</span>
      </Etiqueta>
      <Etiqueta x={X(ULT + AL_PASO[0].exacto) - 88 * u} y={Y(DOBLE) + 112 * u} k={kVecinos} ancla="derecha" tamano={40} peso={650} color={COLOR_VECINO[1]}>
        {AL_PASO[1].nombre}: <span style={{ color: REEL.tinta, fontWeight: 900 }}>{AL_PASO[1].anios} años</span>
      </Etiqueta>
      <Etiqueta x={X(ANIO_DOBLE) + 22 * u} y={Y(DOBLE) - 56 * u} k={kLlega} ancla="derecha" tamano={58} peso={950} color={REEL.azul}>
        {ANIO_DOBLE}
      </Etiqueta>
      <FuenteReel f={f} desde={S + 8} texto={`Fuente: Maddison Project. Ritmos promedio de ${DESDE} a ${ULT}`} />
    </>
  );
};

const RENGLONES: Renglon[] = [{ texto: "¿Cuánto tarda" }, { texto: "la Argentina" }, { texto: "en duplicar lo", resalte: true }, { texto: "que produce?", resalte: true }];
if (RENGLONES.map((x) => x.texto).join(" ") !== guion.titulo) throw new Error("La portada del reel de 2107 no dice el título del guion");

// ─── El video ───────────────────────────────────────────────────────────────────────────────────────────────────
const Escena: React.FC = () => {
  const { f, frame, u } = useReel();
  const [escena, desde] =
    frame < CORTE + 7
      ? ([null, 0] as const)
      : frame < CORTE_CIERRE
        ? ([<Grafico key="grafico" f={f} />, CORTE] as const)
        : ([<CierrePregunta key="cierre" estilo="marcador" f={f} desde={CORTE_CIERRE + 2} leemos={M.leemos} pedido={guion.cierre.leemos} pregunta={guion.cierre.pregunta} tamano={100} />, CORTE_CIERRE] as const);
  return (
    <AbsoluteFill>
      <FondoReel />
      <Portada
        f={f}
        sale={CORTE}
        tamano={104}
        top={610}
        cifra={String(ANIO_DOBLE)}
        bajada={guion.bajada}
        bandera={{ left: 470, top: 196, ancho: 580, giro: 6, foto: FOTO_BANDERA }}
        renglones={RENGLONES}
      />
      {escena ? (
        <Entra f={f} desde={desde + 1} duracion={8} sube={36 * u} escala={0.985} origen="50% 50%" style={{ position: "absolute", inset: 0 }}>
          {escena}
        </Entra>
      ) : null}
      <FirmaReel />
      <CierreReel desde={OUTRO} />
    </AbsoluteFill>
  );
};

const golpeDato = (desde: number, volumen = 0.3): Efecto => ({ archivo: "caja-dato", desde, volumen });
const tic = (desde: number, volumen = 0.26): Efecto => ({ archivo: "tick-dato", desde, volumen });
const camara = (desde: number, volumen = 0.26): Efecto => ({ archivo: "whoosh-camara", desde, volumen });
const EFECTOS: Efecto[] = [
  golpeDato(2, 0.25),
  camara(CORTE),
  golpeDato(CORTE + 3, 0.3),
  tic(M.anio),
  tic(M.siglo + 6),
  golpeDato(M.p08, 0.32),
  camara(M.asi, 0.24),
  tic(M.doble),
  golpeDato(M.a85, 0.36),
  camara(M.paso + 2, 0.16),
  tic(M.chile + 8),
  camara(CORTE_CIERRE),
  golpeDato(CORTE_CIERRE + 6, 0.25),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const ReelDoble: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => (
  <AbsoluteFill>
    <Escena />
    <SonidoReel voz={VOZ.archivo} tiempos={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
