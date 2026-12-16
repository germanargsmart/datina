// Reel 2 del PBI por persona: "3 de cada 4 años, la Argentina quedó atrás de sí misma" (16 de diciembre de 2026).
// Dos bloques con dos fuentes, separados por un corte limpio que dice cuál es cada una. Primero el FMI (hasta el último
// año): cuánto menos se produce por habitante que en el año más alto y que hace dieciocho años. Después Maddison (medio
// siglo): los años que quedaron debajo de un máximo anterior, sombreados en sol sobre la línea y en una tira de bloques.
// El sistema visual, en sistema.tsx. La voz no está grabada: los momentos salen de unos tiempos de borrador.
import React from "react";
import { AbsoluteFill } from "remotion";
import { n0, n1, variacion } from "../../estilo/textos";
import type { IdMusica } from "../../estilo/musicas";
import type { Marcas } from "../natalidad40/Natalidad40";
import { type VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import pbi from "../../datos/pbi.json";
import guion from "../../datos/pbi-reel-serrucho-voz.json";
import tiempos from "../../datos/pbi-reel-serrucho-40s-grave-palabras-final.json";
import { ANIOS_BAJO, ARG, DESDE, FMI, HOY, HOY_ANIO, MEDIO, PARECIDO, PICO, RECORD, ULT, VS_PARECIDO, VS_PICO } from "./datos";
import {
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
  REEL,
  type Renglon,
  sale,
  SonidoReel,
  suave,
  tramo,
  useReel,
  valorEn,
} from "./sistema";

// Con la voz grabada: archivo "voz/pbi-reel-serrucho-40s-grave-final.wav" y sus tiempos de verdad
// La voz: "Datina - voz grave" a 1,12 y estabilidad 0,3, grabada el 17/12/2026 (el autor: "todos estos pasalos a la última voz").
// La de Claudio del 16/12 queda en public/voz y src/datos con "claudio" en el nombre.
const VOZ: { archivo: string | null; palabras: VozEditada } = { archivo: "voz/pbi-reel-serrucho-40s-grave-final.wav", palabras: tiempos as VozEditada };

// ─── Lo que dice la voz tiene que ser lo que dan los datos ──────────────────────────────────────────────────────
const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => `${x.parte}.${x.id}` === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
const HACE = HOY_ANIO - PARECIDO.a; // los años que pasaron desde el año parecido
const BAJO_PICO = `${n1(Math.abs(VS_PICO))}%`;
// El tramo más largo de años seguidos debajo de un máximo anterior
const LARGO = RECORD.slice(1).reduce(
  (o, p) => {
    const corrida = p.bajo ? { desde: o.corrida.largo ? o.corrida.desde : p.a, hasta: p.a, largo: o.corrida.largo + 1 } : { desde: 0, hasta: 0, largo: 0 };
    return { corrida, mejor: corrida.largo > o.mejor.largo ? corrida : o.mejor };
  },
  { corrida: { desde: 0, hasta: 0, largo: 0 }, mejor: { desde: 0, hasta: 0, largo: 0 } },
).mejor;
const TOPE_LARGO = RECORD.find((p) => p.a === LARGO.desde - 1)!; // el año del máximo que no se pudo pasar
if (
  HACE !== 18 ||
  !guion.cierre.antes.includes(`hace ${HACE} años`) ||
  !fraseDe("gancho.hoy").includes("dieciocho años") ||
  VS_PICO >= 0 ||
  !fraseDe("foto.pico").includes(BAJO_PICO) ||
  !fraseDe("foto.pico").includes(String(HOY_ANIO)) ||
  !fraseDe("foto.pico").includes(String(PICO.a)) ||
  !fraseDe("foto.parecido").includes(String(PARECIDO.a)) ||
  Math.abs(VS_PARECIDO) > 3 ||
  Math.round((ANIOS_BAJO / MEDIO) * 4) !== 3 ||
  !fraseDe("siglo.tres").includes("tres de cada cuatro") ||
  TOPE_LARGO.bajo ||
  LARGO.largo < 10
) {
  throw new Error("La voz del reel del serrucho dice otra cosa que los datos: node scripts/guion-voz-pbi-reels.mjs");
}

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/pbi-reels-voz.md");
const M = {
  patron: cue("gancho.patron", "Y"),
  en2025: cue("foto.pico", "En"),
  cifra: cue("foto.pico", BAJO_PICO),
  en2011: cue("foto.pico", `${PICO.a}.`),
  casi: cue("foto.parecido", "casi"),
  en2007: cue("foto.parecido", `${PARECIDO.a}.`),
  siglo: cue("siglo.tres", "En"),
  tres: cue("siglo.tres", "tres"),
  debajo: cue("siglo.tres", "quedamos"),
  crecemos: cue("siglo.serrucho", "Crecemos,"),
  pregunta: cue("cierre.pregunta", guion.cierre.pregunta.split(" ")[0]),
  leemos: cue("cierre.leemos", guion.cierre.leemos.split(" ")[0]),
  datina: cue("cierre.datina", "Datina."),
};
const CORTE_FMI = M.patron - 6;
const ABRE = Math.max(M.en2007 + 4, M.casi + 36); // el gráfico se abre hasta 1980, con la comparación 1,2 s a la vista
const CORTE_SIGLO = M.siglo - 8;
const ACERCA = M.debajo - 2;
const ALEJA = M.crecemos - 4;
const CORTE_CIERRE = M.pregunta - 8; // la pregunta entra cuando la voz empieza a leerla
const OUTRO = M.datina; // el cierre del sol
enOrden([CORTE_FMI, M.en2025, M.cifra, M.en2011, M.casi, M.en2007, ABRE, CORTE_SIGLO, M.tres, ACERCA, ALEJA, CORTE_CIERRE, M.pregunta, M.leemos, OUTRO]);
if (OUTRO - (M.leemos + ENTRA_PEDIDO) < 36) throw new Error("El pedido de comentarios no se ve entero 1,2 s antes del cierre del sol");
if (CORTE_FMI < 75) throw new Error("La portada del reel del serrucho dura menos de 2,5 s");
if (ABRE - M.casi < 36) throw new Error("La comparación con el año parecido no se ve 1,2 s antes de que el gráfico se abra");
if (ALEJA - (ACERCA + 16) < 36) throw new Error("El rótulo del tramo más largo no se ve entero 1,2 s");
if (CORTE_CIERRE - (M.crecemos + 8) < 36) throw new Error("La frase del serrucho no se ve entera 1,2 s antes del cierre");

export const DURACION_REEL_SERRUCHO = duracionReel(VOZ.palabras, OUTRO);
export const marcasReelSerrucho: Marcas = {
  escenas: [0, CORTE_FMI, M.cifra, M.casi, ABRE + 20, CORTE_SIGLO, M.tres + 10, ACERCA + 18, ALEJA + 30, CORTE_CIERRE],
  cierre: OUTRO,
};

// ─── Bloque 1: la foto de hoy, con el FMI ───────────────────────────────────────────────────────────────────────
const CERCA_F: Dominio = { a0: 2000, a1: HOY_ANIO, v0: 86, v1: 158 };
const TODO_F: Dominio = { a0: FMI[0].a, a1: HOY_ANIO, v0: 76, v1: 158 };
if (FMI.some((p) => p.v < TODO_F.v0 + 4 || p.v > TODO_F.v1 - 4)) throw new Error("La línea del FMI se sale de la escala");

const Foto: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq } = useReel();
  const S = CORTE_FMI;
  const kCifra = tramo(f, M.cifra - 6, 12, suave); // el gráfico le hace lugar a la cifra
  const caja = { x0: izq + 112 * u, x1: 858 * u, y0: entre(580, 860, kCifra) * u, y1: 1480 * u };
  const kAbre = tramo(f, ABRE, 20, suave);
  const d = mezclar(CERCA_F, TODO_F, kAbre);
  const { X, Y } = escalas(caja, d);
  const hasta = entre(CERCA_F.a0, HOY_ANIO, tramo(f, S + 4, 26, suave));
  const kPico = tramo(f, M.cifra, 8, sale);
  const kHoy = tramo(f, M.en2025 + 2, 8, sale);
  const kParecido = tramo(f, M.casi, 10, sale);
  const xHoy = X(HOY_ANIO);
  return (
    <>
      <Encabezado f={f} desde={S + 2} sobre={`PBI por persona · Fuente: FMI, hasta ${HOY_ANIO}`} titulo="Producción por habitante" />
      <CifraGigante
        f={f}
        desde={M.cifra}
        top={452}
        cifra={variacion(VS_PICO)}
        tamano={220}
        nota={
          <>
            menos por habitante en {HOY_ANIO} que en {PICO.a}
            <div style={{ opacity: kParecido, translate: `0px ${(1 - kParecido) * 12 * u}px`, marginTop: 6 * u }}>
              Y casi lo mismo que en {PARECIDO.a}: <b style={{ color: REEL.tinta, fontWeight: 850 }}>{variacion(VS_PARECIDO)}</b>
            </div>
          </>
        }
      />
      <EjeY caja={caja} d={d} paso={25} formato={n0} unidad="Índice, 1983 = 100" k={tramo(f, S + 3, 8)} base={100} />
      <EjeX caja={caja} d={d} anios={[1980, 1990, 2000, 2010, HOY_ANIO]} k={tramo(f, S + 3, 8)} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }}>
        <defs>
          <clipPath id="foto-caja">
            <rect x={caja.x0 - 4 * u} y={caja.y0 - 20 * u} width={caja.x1 - caja.x0 + 30 * u} height={caja.y1 - caja.y0 + 40 * u} />
          </clipPath>
        </defs>
        <g clipPath="url(#foto-caja)">
          {/* del año más alto al de hoy: la altura del pico, y la caída en sol */}
          <line x1={X(PICO.a)} x2={X(PICO.a) + (xHoy - X(PICO.a)) * kPico} y1={Y(PICO.v)} y2={Y(PICO.v)} stroke={REEL.grafito} strokeWidth={3 * u} strokeDasharray={`${8 * u} ${8 * u}`} opacity={0.7} />
          <line x1={xHoy} x2={xHoy} y1={Y(PICO.v)} y2={entre(Y(PICO.v), Y(HOY.v), tramo(f, M.cifra + 4, 10, sale))} stroke={REEL.sol} strokeWidth={12 * u} strokeLinecap="round" opacity={kPico} />
          {/* la altura de hoy, hacia atrás, hasta el año en que ya se había llegado */}
          <line x1={xHoy} x2={xHoy - (xHoy - X(PARECIDO.a)) * kParecido} y1={Y(HOY.v)} y2={Y(HOY.v)} stroke={REEL.azul} strokeWidth={3.5 * u} strokeDasharray={`${3 * u} ${9 * u}`} strokeLinecap="round" />
          <path d={caminoHasta(FMI.filter((p) => p.a >= d.a0 - 1), hasta, X, Y)} fill="none" stroke={REEL.azul} strokeWidth={9 * u} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={X(PICO.a)} cy={Y(PICO.v)} r={13 * u * kPico} fill={REEL.fondo} stroke={REEL.tinta} strokeWidth={5 * u} />
          <circle cx={X(PARECIDO.a)} cy={Y(PARECIDO.v)} r={13 * u * kParecido} fill={REEL.fondo} stroke={REEL.azul} strokeWidth={5 * u} />
          <circle cx={xHoy} cy={Y(HOY.v)} r={13 * u * kHoy} fill={REEL.azul} />
        </g>
      </svg>
      <Etiqueta x={X(PICO.a)} y={Y(PICO.v) - 44 * u} k={kPico} ancla="centro" tamano={34} peso={850}>
        {PICO.a}
      </Etiqueta>
      <Etiqueta x={X(PARECIDO.a) - 18 * u} y={Y(PARECIDO.v) - 30 * u} k={kParecido} ancla="derecha" tamano={34} peso={850} color={REEL.azul}>
        {PARECIDO.a}
      </Etiqueta>
      <Etiqueta x={xHoy - 14 * u} y={Y(HOY.v) + 84 * u} k={kHoy * (1 - kAbre)} ancla="derecha" tamano={34} peso={850} color={REEL.azul}>
        {HOY_ANIO}
      </Etiqueta>
      <FuenteReel f={f} desde={S + 8} texto={`Fuente: ${pbi.fuente.replace(", DataMapper", "")}`} />
    </>
  );
};

// ─── Bloque 2: medio siglo, con Maddison ────────────────────────────────────────────────────────────────────────
const TODO_M: Dominio = { a0: DESDE, a1: ULT, v0: 8000, v1: 21500 };
const CERCA_M: Dominio = { a0: DESDE, a1: LARGO.hasta + 3, v0: 9000, v1: 15600 };
if (ARG.some((p) => p.v < TODO_M.v0 + 500 || p.v > TODO_M.v1 - 500)) throw new Error("La línea de Maddison se sale de la escala");
const SOBRE = RECORD.length - 1 - ANIOS_BAJO; // los años que marcaron un máximo nuevo

const Siglo: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, ancho } = useReel();
  const S = CORTE_SIGLO;
  const caja = { x0: izq + 112 * u, x1: 858 * u, y0: 770 * u, y1: 1330 * u };
  const kZoom = tramo(f, ACERCA, 16, suave) * (1 - tramo(f, ALEJA, 16, suave));
  const d = mezclar(TODO_M, CERCA_M, kZoom);
  const { X, Y } = escalas(caja, d);
  const hasta = entre(DESDE, ULT, tramo(f, S + 4, 22, suave));
  const kTres = tramo(f, M.tres, 12, suave);
  const kFrase = tramo(f, M.crecemos, 8, sale);
  const viaje = tramo(f, M.crecemos, CORTE_CIERRE - M.crecemos, suave); // un punto recorre la línea entera
  const aViaje = entre(DESDE, ULT, viaje);
  const escalon = RECORD.map((p, i) => (i ? `L${X(p.a).toFixed(1)} ${Y(RECORD[i - 1].tope).toFixed(1)} L${X(p.a).toFixed(1)} ${Y(p.tope).toFixed(1)}` : `M${X(p.a).toFixed(1)} ${Y(p.tope).toFixed(1)}`)).join(" ");
  const escalaCifra = 1 + 0.07 * (tramo(f, M.tres, 5, suave) - tramo(f, M.tres + 5, 8, suave));
  const tira = { y: caja.y1 + 78 * u, alto: 40 * u };
  return (
    <>
      <Encabezado f={f} desde={S + 2} sobre={`Mirando medio siglo · ${DESDE} a ${ULT}`} />
      {/* el cambio de fuente, dicho en el rótulo del corte */}
      <Entra f={f} desde={S + 4} duracion={8} sube={12 * u} style={{ position: "absolute", left: izq, top: 318 * u }}>
        <span style={{ display: "inline-block", backgroundColor: REEL.celesteSuave, borderRadius: 8 * u, padding: `${5 * u}px ${14 * u}px`, ...letra(28 * u, 700), color: REEL.azul }}>Fuente: Maddison Project</span>
      </Entra>
      {/* el dato protagonista */}
      <div style={{ position: "absolute", left: izq, top: 384 * u, width: ancho * 0.93, opacity: tramo(f, M.tres, 4), scale: String(escalaCifra), transformOrigin: "0% 60%" }}>
        <div style={{ ...letra(138 * u, 1000, 68), color: REEL.azul, lineHeight: 0.9, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>3 DE CADA 4</div>
        <div style={{ display: "flex", alignItems: "center", gap: 26 * u }}>
          <div style={{ ...letra(138 * u, 1000, 68), lineHeight: 0.9, letterSpacing: "-0.01em" }}>AÑOS</div>
          <div style={{ position: "relative", flex: 1, height: 112 * u }}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", ...letra(37 * u, 600), color: REEL.grafito, lineHeight: 1.14, opacity: kTres * (1 - kFrase) }}>
              <span>
                <b style={{ color: REEL.tinta, fontWeight: 850 }}>
                  {ANIOS_BAJO} de {MEDIO} años
                </b>{" "}
                por debajo de un máximo anterior
              </span>
            </div>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", ...letra(41 * u, 850, 90), lineHeight: 1.1, opacity: kFrase, translate: `0px ${(1 - kFrase) * 14 * u}px` }}>Crecemos, caemos y volvemos a empezar.</div>
          </div>
        </div>
      </div>
      <EjeY caja={caja} d={d} paso={5000} formato={n0} unidad="Dólares de 2011, a igual poder de compra" k={tramo(f, S + 3, 8)} />
      <EjeX caja={caja} d={d} anios={[DESDE, 1980, 1990, 2000, 2010, ULT]} k={tramo(f, S + 3, 8)} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }}>
        <defs>
          <clipPath id="siglo-caja">
            <rect x={caja.x0} y={caja.y0 - 16 * u} width={caja.x1 - caja.x0 + 14 * u} height={caja.y1 - caja.y0 + 16 * u} />
          </clipPath>
          <clipPath id="siglo-tira">
            <rect x={caja.x0 - 8 * u} y={tira.y - 4 * u} width={caja.x1 - caja.x0 + 20 * u} height={tira.alto + 8 * u} />
          </clipPath>
        </defs>
        <g clipPath="url(#siglo-caja)">
          {/* los años debajo de un máximo anterior, sombreados */}
          {RECORD.slice(1).map((p, i) =>
            p.bajo ? <rect key={p.a} x={X(p.a - 0.5)} width={X(p.a + 0.5) - X(p.a - 0.5) + 0.6} y={caja.y0} height={caja.y1 - caja.y0} fill={REEL.sol} opacity={0.3 * tramo(f, M.tres + 2 + i * 0.5, 5)} /> : null,
          )}
          <path d={escalon} fill="none" stroke={REEL.grafito} strokeWidth={3 * u} strokeDasharray={`${7 * u} ${7 * u}`} opacity={0.75 * kZoom} />
          <path d={caminoHasta(ARG, hasta, X, Y)} fill="none" stroke={REEL.azul} strokeWidth={9 * u} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={X(TOPE_LARGO.a)} cy={Y(TOPE_LARGO.v)} r={13 * u * kZoom} fill={REEL.fondo} stroke={REEL.tinta} strokeWidth={5 * u} />
          {viaje > 0 && viaje < 1 ? <circle cx={X(aViaje)} cy={Y(valorEn(ARG, aViaje))} r={17 * u} fill={REEL.sol} stroke={REEL.tinta} strokeWidth={5 * u} /> : null}
        </g>
        {/* la tira: un bloque por año */}
        <g clipPath="url(#siglo-tira)">
          {RECORD.slice(1).map((p, i) => (
            <rect key={p.a} x={X(p.a - 0.5) + 1.5 * u} width={Math.max(1, X(p.a + 0.5) - X(p.a - 0.5) - 3 * u)} y={tira.y} height={tira.alto} rx={3 * u} fill={p.bajo ? REEL.sol : REEL.azul} opacity={tramo(f, M.tres + 2 + i * 0.5, 5)} />
          ))}
        </g>
      </svg>
      <Etiqueta x={X((LARGO.desde + LARGO.hasta) / 2)} y={Y(TOPE_LARGO.tope) - 46 * u} k={tramo(f, ACERCA + 8, 8, sale) * (1 - tramo(f, ALEJA, 6))} ancla="centro" tamano={35} peso={800}>
        {LARGO.largo} años debajo del máximo de {TOPE_LARGO.a}
      </Etiqueta>
      {/* qué es cada color de la tira */}
      <div style={{ position: "absolute", left: caja.x0, top: tira.y + tira.alto + 16 * u, display: "flex", flexDirection: "column", gap: 8 * u, opacity: kTres, ...letra(28 * u, 600), color: REEL.grafito, whiteSpace: "nowrap" }}>
        {[
          { color: REEL.azul, texto: `Año con un máximo nuevo: ${SOBRE} de ${MEDIO}` },
          { color: REEL.sol, texto: `Año debajo de un máximo anterior: ${ANIOS_BAJO} de ${MEDIO}` },
        ].map((x) => (
          <span key={x.texto} style={{ display: "flex", alignItems: "center", gap: 10 * u }}>
            <span style={{ width: 22 * u, height: 22 * u, borderRadius: 4 * u, backgroundColor: x.color }} />
            {x.texto}
          </span>
        ))}
      </div>
      <FuenteReel f={f} desde={S + 8} texto={`Fuente: Maddison Project (${DESDE} a ${ULT})`} />
    </>
  );
};

const RENGLONES: Renglon[] = [{ texto: "3 de cada" }, { texto: "4 años," }, { texto: "la Argentina", color: REEL.azul }, { texto: "quedó atrás", resalte: true }, { texto: "de sí misma" }];
if (RENGLONES.map((x) => x.texto).join(" ") !== guion.titulo) throw new Error("La portada del reel del serrucho no dice el título del guion");

// ─── El video ───────────────────────────────────────────────────────────────────────────────────────────────────
const Escena: React.FC = () => {
  const { f, frame, u } = useReel();
  const [escena, desde] =
    frame < CORTE_FMI + 7
      ? ([null, 0] as const)
      : frame < CORTE_SIGLO
        ? ([<Foto key="foto" f={f} />, CORTE_FMI] as const)
        : frame < CORTE_CIERRE
          ? ([<Siglo key="siglo" f={f} />, CORTE_SIGLO] as const)
          : ([<CierrePregunta key="cierre" estilo="marcador" f={f} desde={CORTE_CIERRE + 2} leemos={M.leemos} pedido={guion.cierre.leemos} antes={guion.cierre.antes} pregunta={guion.cierre.pregunta} tamano={112} />, CORTE_CIERRE] as const);
  return (
    <AbsoluteFill>
      <FondoReel />
      <Portada
        f={f}
        sale={CORTE_FMI}
        tamano={132}
        top={560}
        bajada={`Hoy cada argentino produce casi lo mismo que hace ${HACE} años`}
        bandera={{ left: 452, top: 196, ancho: 600, giro: 6, foto: FOTO_BANDERA }}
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
  camara(CORTE_FMI),
  tic(M.en2025 + 2),
  golpeDato(M.cifra, 0.35),
  tic(M.casi),
  camara(ABRE, 0.2),
  camara(CORTE_SIGLO),
  golpeDato(M.tres, 0.35),
  camara(ACERCA, 0.22),
  tic(ACERCA + 8),
  camara(ALEJA, 0.2),
  camara(CORTE_CIERRE),
  golpeDato(CORTE_CIERRE + 6, 0.25),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const ReelSerrucho: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => (
  <AbsoluteFill>
    <Escena />
    <SonidoReel voz={VOZ.archivo} tiempos={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
