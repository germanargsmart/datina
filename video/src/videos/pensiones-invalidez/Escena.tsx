// La escena del video de las pensiones por invalidez (pedido del autor del 13 de diciembre de 2026: videos de otros
// datos, entre ellos discapacidad, y después "hacelo entretenido, ganchero": eligió empezar por cuánto crecieron), sin
// la voz: recibe los momentos de afuera. La usan la maqueta (Maqueta.tsx, con momentos fijos) y el video
// (PensionesInvalidez.tsx, con los de la voz). Dos partes sobre el mismo papel:
// 1. Cada año: "¿Cuántas pensiones por invalidez paga el Estado?". Una barra por año, del primero al más alto, con la
//    cifra de los dos. Las que siguen, que bajan, entran cuando la voz lo dice.
// 2. El mapa (corte): "¿Dónde hay más?". El formato de NatalidadProvincias: el mapa gris con degradé
//    (MapaGrisAnimado), la más baja como rótulo pasajero, las cuatro más altas con su cifra y el foco en la más alta,
//    con su detalle frente al país.
// Ninguna cifra a mano: todo sale de src/datos/pensiones-invalidez.json (preparar-pensiones-invalidez.mjs) con
// src/estilo/textos.ts.
//
// Qué mide: las pensiones no contributivas por invalidez que paga ANSES (las que se conocen como pensiones por
// discapacidad). No es cuántas personas tienen una discapacidad: lo dicen la voz y el detalle.
import React from "react";
import { AbsoluteFill, Easing, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import datos from "../../datos/pensiones-invalidez.json";
import { Cuadricula, Papel } from "../../estilo/papel";
import { CierreSol, FirmaDatina } from "../../estilo/datina";
import { enPoses } from "../../estilo/reloj";
import { mayus, n0, n1, tasa } from "../../estilo/textos";
import { zona } from "../lugares/Bocetos";
import { enDegrade, GRIS_MAPA } from "../lugares/mapas";
import { Bajada, barraQueCrece, DetalleAnios, EncabezadoAnimado, type Fila, MapaGrisAnimado, tramo, useMapaGris } from "../lugares/piezas";
import { ANTON, COURIER, GRIS, TINTA } from "../natalidad40/piezas";

export const PREGUNTAS = {
  serie: "¿Cuántas pensiones por invalidez paga el Estado?",
  mapa: "¿Dónde hay más?",
};
export const VELOCIDAD_CIERRE = 1.5; // como en los videos de 40 segundos

export const FILAS: Fila[] = datos.provincias.map((p) => ({ codigo: p.codigo, nombre: p.nombre, valor: p.valor }));
// ordenadas de la proporción más alta a la más baja (preparar-pensiones-invalidez.mjs)
export const MAYOR = datos.provincias[0];
export const MENOR = datos.provincias[datos.provincias.length - 1];
// las cuatro más altas, en el orden en que entran sus rótulos: de la más baja de las cuatro a la más alta
export const CUATRO = datos.provincias
  .slice(0, 4)
  .reverse()
  .map((p) => p.codigo);
export const nombreDe = (codigo: string) => {
  const p = datos.provincias.find((x) => x.codigo === codigo);
  if (!p) throw new Error(`Faltan las pensiones de ${codigo}`);
  return p.nombre;
};

// La serie: el primer año, el más alto (los dos con sus doce meses) y los que siguen
const SERIE = datos.serie;
const ANUALES = SERIE.filter((s) => s.meses === 12);
export const INI = ANUALES[0];
export const MAX = ANUALES.reduce((a, s) => (s.pensiones > a.pensiones ? s : a));
const I_MAX = SERIE.indexOf(MAX);
const ULTIMO = SERIE[SERIE.length - 1];
// "76 mil" y "1,2 millones", como los dice la voz
const enMiles = (v: number) => (v < 1e6 ? `${n0(Math.round(v / 1000))} mil` : `${n1(v / 1e6)} millones`);

// Cortas: con la nota debajo, una fuente de más de dos renglones se pisa con ella. Qué pensiones son lo dicen la voz y
// la pregunta, y la fuente entera va en la descripción de la publicación. La de cada año, en un renglón: la pregunta
// ocupa cuatro, y qué mide cada barra lo dice el rótulo del gráfico.
const FUENTES = {
  serie: `Fuente: ${datos.fuenteCorta}`,
  mapa: `Cada 1.000 habitantes, ${datos.provMes} de ${datos.provAnio}. Fuente: ${datos.fuenteCorta}`,
};

export type Momentos = {
  palabrasSerie: number[]; // el cuadro de cada palabra de la primera pregunta
  barras: number; // empiezan las barras, del primer año al más alto (con la pregunta)
  ini: number; // la cifra del primer año
  maximo: number; // la del más alto
  veces: number; // "se multiplicaron por 16"
  bajaron: number; // las barras que siguen
  corteMapa: number;
  palabrasMapa: number[];
  color: number; // el mapa se pinta
  leyenda: number;
  pais: number; // la proporción del país, en la nota
  menor: number; // el rótulo pasajero de la más baja
  dondeMas: number; // se va el pasajero y entra la segunda parte de la nota
  rotulos: number[]; // las cuatro más altas
  foco: number;
  cifraMayor: number;
  cifraPais: number;
  limite: number; // "no cuántas personas tienen una discapacidad"
  datina: number;
};

// Un cuadro entre barra y barra, del primer año al más alto: "Escalonado" en un grupo grande, como las 24
// jurisdicciones de Natalidad40 (de 0,5 a 0,7 cuadros cada una). Entran con la pregunta, para que en el cuadro 15 algo
// ocupe la mitad de abajo (REGLAS.md), y cada una tarda 28 cuadros en crecer (barraQueCrece, 11 poses).
const ESCALON = 1;
const DURACION_BARRA = 28;

// Que nada se pise: lo usan la maqueta y el video
export const controlarMomentos = (m: Momentos) => {
  const orden = [m.barras, m.ini, m.maximo, m.veces, m.bajaron, m.corteMapa, m.color, m.leyenda, m.pais, m.menor, m.dondeMas, ...m.rotulos, m.foco, m.cifraMayor, m.cifraPais, m.limite, m.datina];
  if (orden.some((t, i) => i > 0 && t <= orden[i - 1])) throw new Error("Los momentos no están en el orden del texto");
  if (m.barras + ESCALON * I_MAX + DURACION_BARRA > m.ini) throw new Error("Las barras no terminan de crecer antes de la cifra del primer año");
  // lo último de la primera parte, entero al menos 1,2 s antes del corte
  if (m.corteMapa - m.bajaron < 12 + 36) throw new Error("Las barras que bajan no llegan a verse enteras antes del corte");
  // la aclaración tiene que verse entera al menos 1,2 s antes del cierre
  if (m.datina - m.limite < 36 + 10) throw new Error("La aclaración no llega a verse entera antes del cierre");
};

// 1. Una barra por año (el último, de un solo mes), en el amarillo del degradé y la más alta en su marrón
const EscenaSerie: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const izq = z.left;
  const ancho = W - z.right - izq;
  const base = 0.74 * H;
  const alto = 0.28 * H;
  const casilla = ancho / SERIE.length;
  const barra = 0.7 * casilla;
  const leyenda = tramo(f, m.barras, 10, Easing.out(Easing.quad));
  const x = (i: number) => izq + i * casilla + (casilla - barra) / 2;
  const y = (v: number) => base - (alto * v) / MAX.pensiones;
  const cifra = (desde: number) => (f < desde ? 0 : tramo(f, desde, 5, Easing.out(Easing.cubic)));
  const anio: React.CSSProperties = { position: "absolute", top: base + 0.008 * H, fontFamily: COURIER, fontWeight: 700, fontSize: 0.02 * L, color: TINTA, whiteSpace: "nowrap" };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: izq, top: 0.34 * H, width: ancho, fontFamily: COURIER, fontWeight: 700, fontSize: 0.022 * L, color: TINTA, opacity: leyenda }}>
        Pensiones por mes, promedio de cada año
      </div>
      {SERIE.map((s, i) => {
        const desde = i <= I_MAX ? m.barras + ESCALON * i : m.bajaron + 8 * (i - I_MAX - 1);
        const crece = barraQueCrece(f, desde, fps);
        const h = base - y(s.pensiones);
        return <div key={s.anio} style={{ position: "absolute", left: x(i), top: base - h * crece, width: barra, height: h * crece, background: s === MAX ? enDegrade(1) : enDegrade(0.55) }} />;
      })}
      {/* las cifras del primero y del más alto, arriba de su barra: la del más alto, contra el margen derecho de su barra */}
      <div style={{ position: "absolute", left: x(0), top: y(INI.pensiones) - 0.045 * H, fontFamily: ANTON, fontSize: 0.034 * L, color: TINTA, whiteSpace: "nowrap", opacity: cifra(m.ini) }}>
        {enMiles(INI.pensiones)}
      </div>
      <div style={{ position: "absolute", right: W - (x(I_MAX) + barra), top: y(MAX.pensiones) - 0.045 * H, fontFamily: ANTON, fontSize: 0.034 * L, color: TINTA, whiteSpace: "nowrap", textAlign: "right", opacity: cifra(m.maximo) }}>
        {enMiles(MAX.pensiones)}
      </div>
      <div style={{ position: "absolute", right: W - (x(I_MAX) + barra), top: y(MAX.pensiones) - 0.075 * H, fontFamily: COURIER, fontStyle: "italic", fontSize: 0.019 * L, color: GRIS, whiteSpace: "nowrap", opacity: cifra(m.veces) }}>
        {n0(Math.round(MAX.pensiones / INI.pensiones))} veces las de {INI.anio}
      </div>
      <div style={{ ...anio, left: x(0), opacity: leyenda }}>{INI.anio}</div>
      <div style={{ ...anio, right: W - (x(I_MAX) + barra), opacity: leyenda }}>{MAX.anio}</div>
      <Bajada f={f} desde={m.bajaron} L={L} H={H} style={{ position: "absolute", left: izq, width: ancho, top: base + 0.05 * H, fontFamily: COURIER, fontSize: 0.021 * L, lineHeight: 1.3, color: TINTA }}>
        {ULTIMO.mes ? `${mayus(ULTIMO.mes)} de ${ULTIMO.anio}` : ULTIMO.anio}: {n0(ULTIMO.pensiones)} pensiones
      </Bajada>
    </AbsoluteFill>
  );
};

// 2. El detalle de la más alta frente al país, en el lugar de la referencia (que se va con el foco), y debajo lo que
// no mide. No puede llegar al rótulo de abajo ni a la zona de abajo.
const Detalle: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { W, H, L, z, rotulos, referencia } = useMapaGris(CUATRO, true);
  const alto = 0.17 * H; // el nombre, la unidad, las dos filas y la aclaración
  // en el lugar de la referencia o, si ahí no entra, lo más arriba que haga falta, sin llegar al último rótulo
  const y = Math.min(referencia.y, H - z.bottom - alto);
  const ultimo = Math.max(...rotulos.map((r) => r.y));
  if (y < ultimo + 0.04 * H) throw new Error("El detalle no entra entre el último rótulo y la zona de abajo");
  return (
    <DetalleAnios
      f={f}
      x={referencia.x}
      y={y}
      ancho={W - z.right - referencia.x} // hasta el margen derecho de la zona segura
      nombre={`${MAYOR.nombre} y el país`}
      unidad="pensiones cada 1.000 habitantes" // el mes está en la fuente, debajo del título
      desde={m.foco + 12}
      desdeUnidad={m.foco + 15}
      cifraAncho={0.1 * W}
      filas={[
        { anio: MAYOR.nombre, valor: MAYOR.valor, texto: tasa(MAYOR.valor), desde: m.cifraMayor - 8, cifraDesde: m.cifraMayor, color: enDegrade(1) },
        { anio: "País", valor: datos.paisCada1000, texto: tasa(datos.paisCada1000), desde: m.cifraPais - 8, cifraDesde: m.cifraPais, color: GRIS_MAPA },
      ]}
    >
      <Bajada f={f} desde={m.limite} L={L} H={H} style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: 0.019 * L, lineHeight: 1.25, color: GRIS, marginTop: 0.012 * H }}>
        Cuenta pensiones nacionales, no cuántas personas tienen una discapacidad
      </Bajada>
    </DetalleAnios>
  );
};

export const EscenaPensiones: React.FC<{ m: Momentos }> = ({ m }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps);
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      {frame < m.corteMapa ? (
        <>
          <EscenaSerie f={f} m={m} />
          <EncabezadoAnimado f={f} desde={m.palabrasSerie[0]} pregunta={PREGUNTAS.serie} fuente={FUENTES.serie} papel={false} tiempos={m.palabrasSerie} />
        </>
      ) : (
        <>
          {/* el mapa se asienta solo desde m.corteMapa (momentos.mapa) */}
          <MapaGrisAnimado
              marco={false}
              filas={FILAS}
              rotulos={CUATRO}
              // las cuatro son vecinas: arriba del mapa no entran sin tapar el título
              alCostado
              cifra={tasa}
              intensidad={(v) => v}
              leyenda={{ titulo: "Cada 1.000 habitantes", formato: tasa }}
              // cada parte de la nota entra cuando la voz la dice: la del país con su cifra, la segunda con "Las más altas"
              nota={[
                { texto: `En el país, ${tasa(datos.paisCada1000)} cada 1.000 habitantes`, desde: m.pais },
                { texto: `Con su cifra, las ${n0(CUATRO.length)} más altas`, desde: m.dondeMas },
              ]}
              pregunta={PREGUNTAS.mapa}
              fuente={FUENTES.mapa}
              momentos={{ mapa: m.corteMapa, titulo: m.palabrasMapa[0], palabras: m.palabrasMapa, color: m.color, leyenda: m.leyenda, rotulos: m.rotulos }}
              pasajero={{ codigo: MENOR.codigo, desde: m.menor, hasta: m.dondeMas, aclaracion: "la más baja" }}
              foco={{ codigo: MAYOR.codigo, desde: m.foco, referencia: 0 }}
            />
          <Detalle f={f} m={m} />
          <EncabezadoAnimado f={f} desde={m.corteMapa} pregunta={PREGUNTAS.mapa} fuente={FUENTES.mapa} papel={false} tiempos={m.palabrasMapa} />
        </>
      )}
      <FirmaDatina zonaSegura />
      <Sequence from={m.datina} durationInFrames={Math.max(1, durationInFrames - m.datina)} layout="none">
        <CierreSol velocidad={VELOCIDAD_CIERRE} />
      </Sequence>
    </AbsoluteFill>
  );
};
