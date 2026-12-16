// Reel 1 del PBI por persona: "En 50 años, casi toda Sudamérica creció más que la Argentina" (16 de diciembre de 2026).
// Versión 3, del 21 de diciembre de 2026: estilo de láminas (laminas.tsx), elegido por el autor después de rechazar la versión con
// banderas ("demasiados detalles de IA", "un estilo más propio"). No cambió la voz ni ninguna cifra o tiempo.
//   portada  las pilas crecen, una lámina cada 10 puntos, y la Argentina se queda en cinco
//   mapa     la cámara se inclina. "Creció más": las pilas de los vecinos se estiran como un fuelle
//   barras   las mismas láminas vuelan y se acuestan en su barra, con tres acercamientos
//   cruce    las barras de la Argentina, Chile y Uruguay se hacen un punto en 1972 y dibujan su línea. La Argentina es el nivel del
//            agua: Chile y Uruguay vienen por abajo y salen a la superficie
//   cierre   el sur del mapa, plano, con Chile y Uruguay a los costados de la Argentina, y la pregunta
// Versión 4, del mismo día: sin láminas en el cruce ni en el cierre ("queda raro") y con un color tenue para cada país (COLOR).
// De video-shotcraft (Vincentwei1021, Apache-2.0), dos ideas, sin su código: la pieza que lleva de una escena a la otra
// (line-carry-transition) y la tinta corrida que se acomoda de golpe, una sola vez, en el 50% (riso-print-hits).
// Todo con Maddison 2023 (1972 a 2022), sin Guyana ni Surinam. Versiones anteriores: out/pbi-reels/version-17-12/ y version-21-12/.
import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors } from "remotion";
import { LogoDatina } from "../../estilo/datina";
import { n0, pct, variacion } from "../../estilo/textos";
import type { IdMusica } from "../../estilo/musicas";
import type { Marcas } from "../natalidad40/Natalidad40";
import { type VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import guion from "../../datos/pbi-reel-region-voz.json";
import tiempos from "../../datos/pbi-reel-region-40s-grave-palabras-final.json";
import { ARG, ARG_ULT, CRECIO, DESDE, PAISES, PASARON, ULT } from "./datos";
import { camino, CierreReel, clamp, type Dominio, duracionReel, ENTRA_PEDIDO, entre, escalas, mezclar, sale, SonidoReel, suave, tramo, useReel, valorEn } from "./sistema";
import { AZUL, cajaDe, capasDe, COLOR, crecioDe, CREMA, DE_ATRAS, FONDO, Lamina, Letra, mezclarVista, NombreEnTapa, PASO, Pila, Plano, type Rect, Renglon, SOL, TINTA, Vecinas, type Vista } from "./laminas";

// La voz de prueba que pidió el autor (16/12/2026): Claudio, con las pausas del guion (scripts/pausar-voz.py)
// La voz: "Datina - voz grave" a 1,12 y estabilidad 0,3, grabada el 17/12/2026 (el autor: "todos estos pasalos a la última voz").
// La de Claudio del 16/12 queda en public/voz y src/datos con "claudio" en el nombre.
const VOZ: { archivo: string | null; palabras: VozEditada } = { archivo: "voz/pbi-reel-region-40s-grave-final.wav", palabras: tiempos as VozEditada };

// ─── Lo que dice la voz tiene que ser lo que dan los datos ──────────────────────────────────────────────────────
const UMBRAL = 160; // "arriba de 160%": lo que la voz dice de los cuatro que siguen a Paraguay
const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => `${x.parte}.${x.id}` === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
const enteros = (v: number) => variacion(Math.round(v));
const pais = (c: string) => PAISES.find((p) => p.codigo === c)!;
const ORDEN = PAISES.map((p) => p.codigo);
const fila = (c: string) => ORDEN.indexOf(c);
if (
  !fraseDe("gancho.toda").includes("PBI por persona") || // el autor pidió que la voz diga desde el arranque qué es lo que creció
  ORDEN.length !== 10 ||
  ORDEN[0] !== "PRY" ||
  !fraseDe("barras.paraguay").includes(`${Math.round(pais("PRY").crecio)}%`) ||
  ORDEN.slice(1, 5).some((c) => pais(c).crecio <= UMBRAL) ||
  !fraseDe("barras.siguen").includes(`arriba de ${UMBRAL}%`) ||
  fila("CHL") !== 3 ||
  fila("URY") !== 4 ||
  !fraseDe("barras.argentina").includes(`${Math.round(CRECIO)}%`) ||
  fila("ARG") !== 8 ||
  fila("VEN") !== 9 ||
  PASARON.some((p) => p.serie[0].v >= ARG[0].v || p.serie[p.serie.length - 1].v <= ARG_ULT.v) ||
  !fraseDe("cruce.atras").includes(String(DESDE))
) {
  throw new Error("La voz del reel de la región dice otra cosa que los datos: node scripts/guion-voz-pbi-reels.mjs");
}

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/pbi-reels-voz.md");
const M = {
  pbi: cue("gancho.toda", "PBI"), // la voz nombra la medida: en la portada se marca en ese momento
  sudamerica: cue("gancho.toda", "Sudamérica"),
  mas: cue("gancho.mas", "más"),
  laArgentina: cue("gancho.mas", "la"),
  paraguay: cue("barras.paraguay", "Paraguay"),
  p190: cue("barras.paraguay", `${Math.round(pais("PRY").crecio)}%`),
  colombia: cue("barras.siguen", "Colombia,"),
  brasil: cue("barras.siguen", "Brasil,"),
  chile: cue("barras.siguen", "Chile"),
  uruguay: cue("barras.siguen", "Uruguay,"),
  argentina: cue("barras.argentina", "La"),
  p50: cue("barras.argentina", `${Math.round(CRECIO)}%.`),
  debajo: cue("barras.venezuela", "Debajo,"),
  venezuela: cue("barras.venezuela", "Venezuela."),
  atras: cue("cruce.atras", "Chile"),
  en1972: cue("cruce.atras", `${DESDE}.`),
  superan: cue("cruce.superan", "Hoy"),
  pregunta: cue("cierre.pregunta", guion.cierre.pregunta.split(" ")[0]),
  leemos: cue("cierre.leemos", guion.cierre.leemos.split(" ")[0]),
  datina: cue("cierre.datina", "Datina."),
};
const CORTE_MAPA = M.sudamerica - 2; // se va el título y la cámara se inclina sobre el mapa
const CORTE_BARRAS = M.paraguay - 8;
const ALEJA = M.venezuela + 6; // la cámara vuelve a las diez barras
const CORTE_CRUCE = M.atras - 8;
const ACERCA = M.superan - 2;
const CORTE_CIERRE = M.pregunta - 8; // la pregunta entra cuando la voz empieza a leerla
const OUTRO = M.datina; // el cierre del sol
enOrden([M.pbi, CORTE_MAPA, M.mas, M.laArgentina, CORTE_BARRAS, M.paraguay, M.p190, M.colombia, M.brasil, M.chile, M.uruguay, M.argentina, M.p50, M.debajo, M.venezuela, ALEJA, CORTE_CRUCE, M.atras, M.en1972, ACERCA, CORTE_CIERRE, M.pregunta, M.leemos, OUTRO]);
if (OUTRO - (M.leemos + ENTRA_PEDIDO) < 36) throw new Error("El pedido de comentarios no se ve entero 1,2 s antes del cierre del sol");
if (CORTE_MAPA - (M.pbi + 8) < 36) throw new Error("El marcador de PBI por persona no se ve entero 1,2 s antes del mapa");
if (CORTE_MAPA < 75) throw new Error("La portada del reel de la región dura menos de 2,5 s");
if (CORTE_CIERRE - (ACERCA + 30) < 36) throw new Error("Los valores de 2022 no se ven enteros 1,2 s antes del cierre");

export const LEEMOS_REGION = M.leemos; // lo usan las pruebas de cierre (ReelRegionCierres.tsx)
export const DURACION_REEL_REGION = duracionReel(VOZ.palabras, OUTRO);
export const marcasReelRegion: Marcas = {
  escenas: [0, CORTE_MAPA, CORTE_BARRAS, M.colombia, M.chile - 6, M.argentina - 4, ALEJA, CORTE_CRUCE, ACERCA, CORTE_CIERRE],
  cierre: OUTRO,
};

// ─── Piezas ─────────────────────────────────────────────────────────────────────────────────────────────────────
const X0 = 62; // el margen izquierdo
const X1 = 906; // el derecho, antes de los botones de la red
const Lienzo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "hidden" }}>
    {children}
  </svg>
);
// un latido cuando la voz nombra algo
const latido = (f: number, t0: number) => interpolate(f, [t0, t0 + 4, t0 + 13], [0, 1, 0], clamp);
// Una escena que entra como una hoja lisa
const Hoja: React.FC<{ f: number; desde: number; lado: "abajo" | "derecha"; color: string; children: React.ReactNode }> = ({ f, desde, lado, color, children }) => {
  if (f < desde) return null;
  const q = 1 - tramo(f, desde, 11, sale);
  return (
    <AbsoluteFill style={{ translate: lado === "abajo" ? `0px ${q * 2010}px` : `${q * 1170}px 0px` }}>
      <AbsoluteFill style={{ backgroundColor: color, overflow: "hidden" }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
const Fuente: React.FC<{ f: number; desde: number; color?: string; texto: string }> = ({ f, desde, color, texto }) => (
  <Letra x={X0 + 2} y={1580} t={34} color={color} opacidad={tramo(f, desde, 8)}>
    {texto}
  </Letra>
);

// ─── Portada, mapa y barras: una sola escena, sin cortes ────────────────────────────────────────────────────────
const VUELA = CORTE_BARRAS - 5;
const V_PORTADA: Vista = { x: 96, y: 706, e: 1.12, caida: 0.52, alto: 9.6 };
const V_MAPA: Vista = { x: 92, y: 372, e: 1.16, caida: 0.65, alto: 12 };
const ZOOM = 1.9;
const FOCOS = [[0, 1, 2], [3, 4], [8, 9]]; // los que más crecieron, Chile y Uruguay, la Argentina y Venezuela
const CENTROS = [2.0, 3.5, 7.15]; // la fila que queda en el medio en cada acercamiento
const golpeDe: Record<string, number> = { PRY: M.p190, COL: M.colombia + 2, BRA: M.brasil + 2, CHL: M.chile + 2, URY: M.uruguay + 2, ARG: M.p50, VEN: M.venezuela };
const X_CERO = 266;
const POR_PUNTO = 2.14; // px por punto de crecimiento
const Y_ARRIBA = 540;
const Y_ABAJO = 1512;
if (PAISES.filter((p) => p.crecio > CRECIO).length !== 8) throw new Error("Los que crecieron más que la Argentina tienen que ser ocho");

// Dónde está cada fila en este cuadro: la cámara de las barras
const camara = (f: number) => {
  const zz = tramo(f, M.paraguay + 2, 14, suave) * (1 - tramo(f, ALEJA, 14, suave));
  const k2 = tramo(f, M.chile - 6, 12, suave);
  const k3 = tramo(f, M.argentina - 4, 14, suave);
  const paso = ((Y_ABAJO - Y_ARRIBA) / PAISES.length) * entre(1, ZOOM, zz);
  const c = entre((PAISES.length - 1) / 2, entre(entre(CENTROS[0], CENTROS[1], k2), CENTROS[2], k3), zz);
  const pesos = [1 - k2, k2 * (1 - k3), k3];
  const grosor = entre(64, 104, zz);
  const fila = (i: number) => {
    const y = (Y_ARRIBA + Y_ABAJO) / 2 + (i - c) * paso;
    const foco = FOCOS.reduce((s, filas, j) => s + (filas.includes(i) ? pesos[j] : 0), 0);
    const orilla = Math.min(y - grosor / 2 - Y_ARRIBA + 16, Y_ABAJO + 16 - y - grosor / 2);
    return { y, o: entre(1, entre(0.32, 1, foco), zz) * interpolate(orilla, [-grosor * 0.5, 0], [0, 1], clamp) };
  };
  return { zz, grosor, fila };
};
const barraDe = (i: number, f: number): Rect => {
  const { grosor, fila } = camara(f);
  const w = Math.abs(crecioDe(PAISES[i].codigo)) * POR_PUNTO;
  return { x: PAISES[i].crecio < 0 ? X_CERO - w : X_CERO, y: fila(i).y - grosor / 2, w, h: grosor };
};
const VIAJAN = ["ARG", "CHL", "URY"]; // sus barras pasan a la escena siguiente

const TITULO = ["En 50 años, casi toda", "Sudamérica", "creció más", "que la Argentina"];
if (TITULO.join(" ") !== guion.titulo) throw new Error("La portada del reel de la región no dice el título del guion");
const MEDIDA = "PBI por persona";
const PERIODO = `${DESDE} a ${ULT}`;
if (!guion.bajada.includes(`${MEDIDA}, ${PERIODO}`)) throw new Error("La bajada del reel de la región no es la del guion");

const NOMBRES = [
  { codigo: "COL", texto: "COLOMBIA", t: 28, dx: -6, dy: 0 },
  { codigo: "BRA", texto: "BRASIL", t: 84, dx: 20, dy: -10 },
  { codigo: "PER", texto: "PERÚ", t: 38, dx: -24, dy: -6 },
];
const Mapa: React.FC<{ f: number }> = ({ f }) => {
  const fuelle = interpolate(f, [M.mas - 2, M.mas + 4, M.mas + 14], [0, 1, 0], clamp); // "creció más": las pilas se estiran
  const plano = mezclarVista(V_PORTADA, V_MAPA, tramo(f, CORTE_MAPA - 1, 18, suave));
  const v = { ...plano, y: plano.y + 30 * fuelle };
  const suma = interpolate(f, [0, 100], [3.2, 19], { ...clamp, easing: Easing.out(Easing.quad) }); // la misma cuenta para todos: la Argentina para en cinco
  const alto = (c: string) => v.alto * (1 + (c === "ARG" || c === "VEN" ? 0 : 0.28 * fuelle));
  const apagaNombres = 1 - tramo(f, VUELA - 2, 4);
  const arg = tramo(f, M.laArgentina - 1, 6);
  return (
    <>
      <Vecinas v={v} opacidad={1 - tramo(f, VUELA, 6)} />
      {DE_ATRAS.map((c) => {
        if (f < VUELA) return <Pila key={c} codigo={c} v={v} capas={suma} alto={alto(c)} />;
        if (f >= CORTE_CRUCE && VIAJAN.includes(c)) return null;
        const i = PAISES.findIndex((p) => p.codigo === c);
        const barra = barraDe(i, f);
        const puntos = Math.abs(crecioDe(c));
        return (
          <g key={c} opacity={entre(1, camara(f).fila(i).o, tramo(f, VUELA + 7, 8))}>
            {(c === "ARG" || c === "CHL") && f < VUELA + 8 ? (
              <g opacity={1 - tramo(f, VUELA, 8)}>
                <Pila codigo={c} v={v} capas={99} sueltas />
              </g>
            ) : null}
            {Array.from({ length: Math.ceil(puntos / PASO) }, (_, j) => {
              const enPila = j < capasDe(c); // la que sobra de la última decena recién aparece en la barra
              const k = enPila ? tramo(f, VUELA + i * 0.8 + j * 0.45, 15, suave) : tramo(f, VUELA + 24, 1);
              if (!enPila && k < 1) return null;
              const w = Math.min(PASO, puntos - j * PASO) * POR_PUNTO;
              const x = barra.x + (crecioDe(c) < 0 ? barra.w - j * PASO * POR_PUNTO - w : j * PASO * POR_PUNTO);
              const salta = -18 * latido(f, (golpeDe[c] ?? -99) + j * 0.7); // la voz lo nombra: una ola recorre la barra
              return <Lamina key={j} codigo={c} j={j} v={v} k={k} destino={{ x, y: barra.y + salta, w, h: barra.h }} />;
            })}
          </g>
        );
      })}
      {NOMBRES.map((n) => (
        <NombreEnTapa key={n.codigo} {...n} v={v} alto={alto(n.codigo)} opacidad={tramo(f, CORTE_MAPA + 14, 7) * apagaNombres} />
      ))}
      <NombreEnTapa codigo="ARG" texto="ARGENTINA" v={v} alto={v.alto} t={40 * entre(1.5, 1, arg)} dx={-10} dy={-60} opacidad={arg * apagaNombres} />
    </>
  );
};

const Barras: React.FC<{ f: number }> = ({ f }) => {
  const S = CORTE_BARRAS;
  const { zz, fila, grosor } = camara(f);
  const nombre = entre(50, 59, zz);
  const cifra = entre(72, 98, zz);
  const kUmbral = tramo(f, M.colombia - 2, 8, sale) * (1 - tramo(f, M.argentina - 6, 8));
  const yUmbral = fila(4).y + grosor / 2 + 12; // hasta Uruguay, el último que lo pasa
  const xUmbral = X_CERO + UMBRAL * POR_PUNTO;
  return (
    <>
      <rect x={X_CERO - 3} y={Y_ARRIBA - 16} width={6} height={(Y_ABAJO - Y_ARRIBA + 32) * tramo(f, S - 2, 12, suave)} fill={TINTA} />
      {/* la marca de 160%: lo que la voz dice de los cuatro que siguen a Paraguay */}
      <g opacity={kUmbral}>
        <line x1={xUmbral} x2={xUmbral} y1={Y_ARRIBA - 14} y2={yUmbral} stroke={AZUL} strokeWidth={6} strokeDasharray="18 12" />
        <Letra x={xUmbral} y={yUmbral + 40} t={42} color={AZUL} ancla="middle">
          {pct(UMBRAL)}
        </Letra>
      </g>
      {PAISES.map((p, i) => {
        const { y, o } = fila(i);
        const c = p.codigo;
        if (f >= CORTE_CRUCE && VIAJAN.includes(c)) return null;
        const baja = p.crecio < 0;
        const x = baja ? X_CERO + 14 + 3.25 * nombre + 16 : X_CERO + Math.abs(crecioDe(c)) * POR_PUNTO + 14;
        const late = latido(f, golpeDe[c] ?? -99);
        // la tinta corrida, una sola vez en el video: dos impresiones que se acomodan de golpe
        const g = f - M.p50;
        const corrida = c === "ARG" && g >= 0 && g < 11 ? Math.cos(g * 1.1) * Math.exp(-g / 9) : 0;
        return (
          <g key={c} opacity={o}>
            <Letra x={baja ? X_CERO + 14 : X_CERO - 14} y={y + nombre * 0.34} t={nombre} ancla={baja ? "start" : "end"} opacidad={tramo(f, S + 8 + i, 6)}>
              {p.nombre}
            </Letra>
            <g opacity={tramo(f, S + 16 + i, 5)} transform={`translate(${x} ${y + cifra * 0.345}) scale(${1 + (c === "ARG" ? 0.22 : 0.1) * late})`}>
              {corrida ? (
                <>
                  <Letra x={26 * corrida} y={8 * corrida} t={cifra} color="#e4512f" style={{ mixBlendMode: "multiply" }}>
                    {enteros(p.crecio)}
                  </Letra>
                  <Letra x={-26 * corrida} y={-8 * corrida} t={cifra} color={AZUL} style={{ mixBlendMode: "multiply" }}>
                    {enteros(p.crecio)}
                  </Letra>
                </>
              ) : (
                <Letra x={0} y={0} t={cifra}>
                  {enteros(p.crecio)}
                </Letra>
              )}
            </g>
          </g>
        );
      })}
      {/* la escala: cuánto vale una lámina */}
      <g opacity={tramo(f, S + 14, 7)}>
        <rect x={X1 - 236} y={304} width={PASO * POR_PUNTO} height={46} fill={CREMA} stroke={TINTA} strokeWidth={3} />
        <Letra x={X1} y={342} t={42} ancla="end">{`1 lámina = ${pct(PASO)}`}</Letra>
      </g>
    </>
  );
};

const Primera: React.FC<{ f: number }> = ({ f }) => {
  const kMedida = tramo(f, M.pbi - 2, 9, suave);
  const fuera = CORTE_MAPA - 3;
  return (
    <Lienzo>
      <Mapa f={f} />
      {f >= CORTE_BARRAS - 4 ? <Barras f={f} /> : null}
      {/* el título, entero desde el primer cuadro */}
      <Renglon id="t1" f={f} entra={-20} sale={fuera} x={X0} y={340} t={80} fuente="cursiva">{TITULO[0]}</Renglon>
      <Renglon id="t2" f={f} entra={-20} sale={fuera + 1} x={X0 - 2} y={504} t={158} ancho={700}>{TITULO[1].toUpperCase()}</Renglon>
      <Renglon id="t3" f={f} entra={-20} sale={fuera + 2} x={X0 - 2} y={654} t={158} ancho={620} color={CREMA}>{TITULO[2].toUpperCase()}</Renglon>
      <Renglon id="t4" f={f} entra={-20} sale={fuera + 3} x={X0} y={736} t={80} fuente="cursiva">{TITULO[3]}</Renglon>
      <g opacity={1 - tramo(f, fuera, 6)}>
        <rect x={X1 - 386 * kMedida} y={1464} width={386 * kMedida} height={62} fill={TINTA} />
        <Letra x={X1 - 12} y={1508} t={40} fuente="maquina" ancla="end" color={interpolateColors(kMedida, [0.4, 0.8], [TINTA, CREMA])}>{MEDIDA}</Letra>
        <Letra x={X1 - 12} y={1570} t={40} fuente="maquina" ancla="end">{PERIODO}</Letra>
      </g>
      {/* el encabezado del mapa y de las barras */}
      <Renglon id="e1" f={f} entra={CORTE_MAPA + 5} x={X0} y={352} t={72} fuente="cursiva">Cuánto creció</Renglon>
      <Renglon id="e2" f={f} entra={CORTE_MAPA + 8} x={X0 - 2} y={444} t={88}>EL PBI POR PERSONA</Renglon>
      <Letra x={X1} y={444} t={36} fuente="maquina" ancla="end" opacidad={tramo(f, CORTE_MAPA + 12, 7)}>{PERIODO}</Letra>
      <Fuente f={f} desde={CORTE_MAPA + 12} texto={`Fuente: Maddison Project. Los diez países con datos, ${PERIODO}`} />
    </Lienzo>
  );
};

// ─── El cruce ───────────────────────────────────────────────────────────────────────────────────────────────────
const TODO: Dominio = { a0: DESDE, a1: ULT, v0: 0, v1: 25000 };
const CERCA: Dominio = { a0: 2005, a1: ULT, v0: 14000, v1: 24500 };
const LINEAS = [
  { codigo: "ARG", nombre: "Argentina", serie: ARG, color: COLOR.ARG, corre: 0 },
  { codigo: "CHL", nombre: "Chile", serie: PASARON[0].serie, color: COLOR.CHL, corre: -17 },
  { codigo: "URY", nombre: "Uruguay", serie: PASARON[1].serie, color: COLOR.URY, corre: 18 },
];
if (ARG.concat(...PASARON.map((p) => p.serie)).some((p) => p.v < TODO.v0 || p.v > TODO.v1)) throw new Error("Una línea del cruce se sale de la escala");
const CAJA = { x0: 190, x1: 716, y0: 660, y1: 1440 };
const DIBUJA = M.en1972 - 5; // las puntas esperan en 1972 y salen cuando la voz dice el año
const LLEGA = ACERCA - 4;
if (LLEGA - DIBUJA < 30) throw new Error("Las líneas del cruce se dibujan en menos de un segundo");
const ENTRA_1972 = CORTE_CRUCE + 6; // un cuadro después por cada país, y 6 de entrada
if (DIBUJA - (ENTRA_1972 + 2 + 6) < 36) throw new Error(`Los valores de 1972 se ven enteros ${DIBUJA - ENTRA_1972 - 8} cuadros: tienen que ser 36 (1,2 s)`);
const AGUA = "#164a82"; // lo que queda por debajo de la Argentina
const vistaCruce = (f: number) => {
  const kZoom = tramo(f, ACERCA, 22, suave);
  const d = mezclar(TODO, CERCA, kZoom);
  return { kZoom, ...escalas(CAJA, d), hasta: DESDE + tramo(f, DIBUJA, LLEGA - DIBUJA, suave) * (ULT - DESDE) };
};

const Cruce: React.FC<{ f: number }> = ({ f }) => {
  const S = CORTE_CRUCE;
  const { kZoom, X, Y, hasta } = vistaCruce(f);
  // la línea hasta el año (con decimales) que ya se dibujó
  const puntosDe = (s: { a: number; v: number }[]) => [...s.filter((p) => p.a <= hasta).map((p) => ({ x: X(p.a), y: Y(p.v) })), { x: X(hasta), y: Y(valorEn(s, hasta)) }];
  const nivel = camino(puntosDe(ARG));
  const hastaElBorde = (y: number) => `${nivel}L${X(hasta).toFixed(1)} ${y}L${X(DESDE).toFixed(1)} ${y}Z`;
  return (
    <Lienzo>
      <Renglon id="c1" f={f} entra={S + 4} x={X0} y={352} t={72} fuente="cursiva" color={CREMA}>Chile y Uruguay,</Renglon>
      <Renglon id="c2" f={f} entra={S + 7} x={X0 - 2} y={444} t={88} color={CREMA}>DE ATRÁS A ADELANTE</Renglon>
      <g opacity={tramo(f, S + 5, 8)}>
        {/* el nivel de la Argentina, lleno desde el cero de la escala */}
        <clipPath id="cruce-agua">
          <rect x={CAJA.x0} y={CAJA.y0 - 40} width={CAJA.x1 - CAJA.x0 + 30} height={CAJA.y1 - CAJA.y0 + 40} />
        </clipPath>
        {hasta > DESDE ? <path d={hastaElBorde(1960)} fill={AGUA} clipPath="url(#cruce-agua)" /> : null}
        <Letra x={X0} y={520} t={36} fuente="maquina" color={CREMA}>PBI por persona, en dólares de 2011,</Letra>
        <Letra x={X0} y={566} t={36} fuente="maquina" color={CREMA}>a igual poder de compra</Letra>
        {[0, 5000, 10000, 15000, 20000, 25000].map((v) => {
          const y = Y(v);
          return (
            <g key={v} opacity={interpolate(y, [CAJA.y0 - 30, CAJA.y0 - 5, CAJA.y1 + 5, CAJA.y1 + 30], [0, 1, 1, 0], clamp)}>
              <line x1={CAJA.x0} x2={CAJA.x1} y1={y} y2={y} stroke={CREMA} strokeWidth={2} opacity={0.32} />
              <Letra x={CAJA.x0 - 18} y={y + 11} t={34} ancla="end" color={CREMA}>{n0(v)}</Letra>
            </g>
          );
        })}
        {[1972, 1980, 1990, 2000, 2010, 2022].map((a) => (
          <Letra key={a} x={X(a)} y={CAJA.y1 + 66} t={36} ancla="middle" color={CREMA} opacidad={interpolate(X(a), [CAJA.x0 - 30, CAJA.x0 - 4], [0, 1], clamp)}>{a}</Letra>
        ))}
      </g>
      <clipPath id="cruce-caja">
        <rect x={CAJA.x0 - 20 * (1 - kZoom)} y={CAJA.y0 - 40} width={CAJA.x1 - CAJA.x0 + 20 * (1 - kZoom) + 30} height={CAJA.y1 - CAJA.y0 + 40} />
      </clipPath>
      <g clipPath="url(#cruce-caja)" fill="none" strokeLinejoin="round">
        {/* abajo del nivel, apagadas. Arriba, con todo su color */}
        <clipPath id="cruce-aire">
          <path d={hastaElBorde(-40)} />
        </clipPath>
        {hasta > DESDE ? (
          <>
            {LINEAS.slice(1).map((l) => (
              <path key={l.codigo} d={camino(puntosDe(l.serie))} stroke={l.color} strokeWidth={9} opacity={0.6} strokeLinecap="round" />
            ))}
            <g clipPath="url(#cruce-aire)">
              {LINEAS.slice(1).map((l) => (
                <path key={l.codigo} d={camino(puntosDe(l.serie))} stroke={l.color} strokeWidth={15} strokeLinecap="round" />
              ))}
            </g>
            <path d={nivel} stroke={SOL} strokeWidth={15} strokeLinecap="round" />
          </>
        ) : null}
        {/* donde salen a la superficie para no volver atrás: una onda y un punto */}
        {PASARON.map((p, i) => {
          const t0 = ACERCA + 10 + 6 * i;
          const k = tramo(f, t0, 9, sale);
          const onda = tramo(f, t0, 22, sale);
          return (
            <g key={p.codigo} transform={`translate(${X(p.cruce.a)} ${Y(p.cruce.v)})`}>
              <circle r={entre(12, 92, onda)} stroke={LINEAS[i + 1].color} strokeWidth={entre(12, 1, onda)} opacity={k * (1 - onda)} />
              <circle r={19 * k} fill={AZUL} stroke={CREMA} strokeWidth={8} opacity={k} />
            </g>
          );
        })}
      </g>
      {PASARON.map((p, i) => (
        <Renglon key={p.codigo} id={`pasa-${p.codigo}`} f={f} entra={ACERCA + 13 + 6 * i} x={CAJA.x0 + 24} y={716 + 66 * i} t={56} color={LINEAS[i + 1].color}>{`${p.nombre} pasa en ${p.cruce.anio}`}</Renglon>
      ))}
      <Fuente f={f} desde={S + 8} color={CREMA} texto={`Fuente: Maddison Project (${PERIODO})`} />
    </Lienzo>
  );
};
// Las barras de los tres, que se hacen un punto en 1972 y quedan en la punta de su línea. Por encima de la hoja que entra
const Puntas: React.FC<{ f: number }> = ({ f }) => {
  const { X, Y, hasta } = vistaCruce(f);
  const lado = 42;
  return (
    <Lienzo>
      {LINEAS.map((l, i) => {
        const k = tramo(f, CORTE_CRUCE + i, 10, suave); // llega antes de que se lea su valor
        const de = barraDe(PAISES.findIndex((p) => p.codigo === l.codigo), CORTE_CRUCE);
        const x = X(hasta);
        const y = Y(valorEn(l.serie, hasta));
        const r = { x: entre(de.x, x - lado / 2, k), y: entre(de.y, y - lado / 2, k), w: entre(de.w, lado, k), h: entre(de.h, lado, k) };
        const en1972 = tramo(f, ENTRA_1972 + i, 6, sale) * (1 - tramo(f, DIBUJA, 5));
        // mientras la línea se dibuja, el nombre viaja al lado de la punta y se corre si otro está cerca
        const viaja = tramo(f, DIBUJA + 3, 5) * (1 - tramo(f, ACERCA + 15, 4));
        const empuja = LINEAS.reduce((s, o) => {
          const d = y - Y(valorEn(o.serie, hasta));
          return o === l ? s : s + Math.tanh(d / 7) * Math.max(0, 46 - Math.abs(d)) * 0.6;
        }, 0);
        const enUlt = tramo(f, ACERCA + 15 + i, 6, sale);
        return (
          <g key={l.codigo}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={(r.h / 2) * k} fill={l.color} stroke={interpolateColors(k, [0.4, 1], [TINTA, AZUL])} strokeWidth={entre(3, 6, k)} />
            <Letra x={x + 40 + 24 * (1 - en1972)} y={y + 22 + l.corre} t={60} color={l.color} opacidad={en1972}>{`${l.nombre} ${n0(l.serie[0].v)}`}</Letra>
            <Letra x={x + 34} y={y + 16 + empuja} t={44} color={l.color} opacidad={viaja}>{l.nombre}</Letra>
            <g opacity={enUlt} transform={`translate(${24 * (1 - enUlt)} 0)`}>
              <Letra x={x + 34} y={y - 4} t={40} color={l.color}>{l.nombre}</Letra>
              <Letra x={x + 34} y={y + 46} t={58} color={l.color}>{n0(l.serie[l.serie.length - 1].v)}</Letra>
            </g>
          </g>
        );
      })}
    </Lienzo>
  );
};

// ─── El cierre: vuelven los dos países que nos pasaron ─────────────────────────────────────────────────────────
const ANTES = ["Chile y Uruguay estaban", "atrás y hoy nos pasan."];
const PREGUNTA = ["¿Qué hicieron", "distinto?"];
if (ANTES.join(" ") !== guion.cierre.antes || PREGUNTA.join(" ") !== guion.cierre.pregunta) throw new Error("El cierre del reel de la región no dice lo del guion");
// El sur del mapa, visto de frente: con la Argentina en el medio, las dos siluetas se reconocen
const SUR = cajaDe(["CHL", "ARG", "URY"]);
const ALTO_SUR = 640;
const E_SUR = ALTO_SUR / SUR.h;
const X_SUR = 484 - (SUR.x + SUR.w / 2) * E_SUR; // al medio entre los dos márgenes
const Y_SUR = 848 - SUR.y * E_SUR;
const Cierre: React.FC<{ f: number }> = ({ f }) => {
  const S = CORTE_CIERRE;
  const pais = (c: string, desde: number, lado: number) => {
    const k = tramo(f, desde, 14, sale);
    const salta = -16 * latido(f, M.leemos + 2 + (c === "URY" ? 4 : 0));
    return (
      <g opacity={tramo(f, desde, 5)} transform={`translate(${lado * 150 * (1 - k)} ${salta})`}>
        <Plano codigo={c} color={COLOR[c]} ancho={7} />
      </g>
    );
  };
  return (
    <Lienzo>
      <g transform={`translate(${X_SUR} ${Y_SUR}) scale(${E_SUR})`}>
        <Plano codigo="ARG" color="#dc9a06" borde="#dc9a06" ancho={1} />
        {pais("CHL", S + 12, -1)}
        {pais("URY", S + 16, 1)}
      </g>
      <Letra x={X_SUR + SUR.x * E_SUR - 26} y={1160} t={84} ancla="end" opacidad={tramo(f, S + 20, 7)}>CHILE</Letra>
      <Letra x={X_SUR + (SUR.x + SUR.w) * E_SUR + 26} y={1112} t={84} opacidad={tramo(f, S + 24, 7)}>URUGUAY</Letra>
      <Renglon id="f1" f={f} entra={S + 3} x={X0} y={332} t={66} fuente="cursiva">{ANTES[0]}</Renglon>
      <Renglon id="f2" f={f} entra={S + 5} x={X0} y={404} t={66} fuente="cursiva">{ANTES[1]}</Renglon>
      <Renglon id="f3" f={f} entra={M.pregunta - 2} x={X0 - 4} y={602} t={190} ancho={846}>{PREGUNTA[0].toUpperCase()}</Renglon>
      <Renglon id="f4" f={f} entra={M.pregunta + 8} x={X0 - 4} y={788} t={190}>{PREGUNTA[1].toUpperCase()}</Renglon>
      <Renglon id="f5" f={f} entra={M.leemos} x={X0} y={1584} t={76}>{guion.cierre.leemos}</Renglon>
    </Lienzo>
  );
};

// ─── El video ───────────────────────────────────────────────────────────────────────────────────────────────────
// Exportada para sacar cuadros sueltos sin sonido (scripts/cuadros-region.mjs)
// `cierre`: otro final en lugar del sol de siempre (ReelRegionCierres.tsx)
export const Escena: React.FC<{ cierre?: React.ReactNode }> = ({ cierre }) => {
  const { f, frame, u } = useReel();
  const cruza = f >= CORTE_CRUCE + 5 && f < CORTE_CIERRE + 9;
  return (
    <AbsoluteFill style={{ backgroundColor: FONDO }}>
      {frame < CORTE_CRUCE + 13 ? <Primera f={f} /> : null}
      {frame < CORTE_CIERRE + 13 ? (
        <Hoja f={f} desde={CORTE_CRUCE} lado="derecha" color={AZUL}>
          <Cruce f={f} />
        </Hoja>
      ) : null}
      {f >= CORTE_CRUCE && frame < CORTE_CIERRE + 13 ? <Puntas f={f} /> : null}
      <Hoja f={f} desde={CORTE_CIERRE} lado="abajo" color={SOL}>
        <Cierre f={f} />
      </Hoja>
      <div style={{ position: "absolute", left: X0 * u, top: 206 * u }}>
        <LogoDatina alto={58 * u} color={cruza ? CREMA : TINTA} />
      </div>
      {cierre ?? <CierreReel desde={OUTRO} />}
    </AbsoluteFill>
  );
};

const golpeDato = (desde: number, volumen = 0.3): Efecto => ({ archivo: "caja-dato", desde, volumen });
const tic = (desde: number, volumen = 0.26): Efecto => ({ archivo: "tick-dato", desde, volumen });
const pasa = (desde: number, volumen = 0.26): Efecto => ({ archivo: "whoosh-camara", desde, volumen });
const papel = (desde: number, volumen = 0.2): Efecto => ({ archivo: "papel", desde, volumen });
export const EFECTOS: Efecto[] = [
  golpeDato(2, 0.25),
  ...[12, 24, 38, 56].map((c) => tic(c, 0.12)), // láminas que caen
  pasa(CORTE_MAPA),
  papel(M.mas - 1, 0.18), // el fuelle
  golpeDato(M.laArgentina + 1, 0.22),
  papel(VUELA, 0.24),
  pasa(M.paraguay + 2, 0.2),
  golpeDato(M.p190),
  tic(M.colombia + 2),
  tic(M.brasil + 2),
  pasa(M.chile - 6, 0.18),
  tic(M.chile + 2),
  tic(M.uruguay + 2),
  pasa(M.argentina - 4, 0.2),
  golpeDato(M.p50, 0.35),
  tic(M.venezuela),
  pasa(ALEJA, 0.18),
  pasa(CORTE_CRUCE),
  tic(ENTRA_1972 + 2),
  pasa(ACERCA, 0.22),
  golpeDato(ACERCA + 18),
  pasa(CORTE_CIERRE),
  golpeDato(M.pregunta - 1, 0.25),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const ReelRegion: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => (
  <AbsoluteFill>
    <Escena />
    <SonidoReel voz={VOZ.archivo} tiempos={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
