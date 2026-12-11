// Video de 40 segundos sobre la natalidad, vertical, con voz (guiones/natalidad-40s-escenas.md). Cada escena entra
// con una palabra de la voz (tiempos.ts). Ninguna cifra a mano: todo sale de src/datos/natalidad.json, que arma
// scripts/preparar-natalidad.mjs con los datos publicados del sitio.
import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { geoPath, geoTransverseMercator } from "d3-geo";
import type { Feature, FeatureCollection, Geometry, MultiPolygon } from "geojson";
import datos from "../../datos/natalidad.json";
import provinciasGeo from "../../datos/provincias.json";
import vozAutor from "../../datos/natalidad-40s-palabras-editadas.json";
import vozAlpaM from "../../datos/natalidad-40s-alpa-masculina-palabras-editadas.json";
import { Cuadricula, Papel } from "../../estilo/papel";
import { CierreSol, DATINA, DURACION_CIERRE_SOL, FirmaDatina } from "../../estilo/datina";
import { enPoses } from "../../estilo/reloj";
import { cajaFuente, contenidoSeguro } from "../../estilo/zonas";
import { CamaraEditorial } from "../../estilo/camara";
import { HojaQueEntra } from "../../estilo/transiciones";
import { duracionVoz, FPS, hacerCue, type VozEditada } from "./tiempos";
import {
  ANTON,
  aMaquina,
  clamp,
  COURIER,
  Figura,
  Fuente,
  GRIS,
  llegada,
  Marcado,
  n0,
  n1,
  NARANJA_TEXTO,
  OCDE,
  Palabra,
  pct,
  Sello,
  variacion,
  TINTA,
  Tira,
  Titular,
} from "./piezas";

type Props = { codigo_indec: string };
const geo = provinciasGeo as unknown as FeatureCollection<Geometry, Props>;

export const POR_FIGURA = 10000;
const VELOCIDAD_CIERRE = 1.5;
const TRANSICION = 9; // cuadros que tarda la hoja nueva en tapar la anterior
const DURACION_OBJETIVO = 40 * FPS;

// El final del himno, sobre el cierre (null mientras no esté el archivo)
const HIMNO = { archivo: "sonidos/himno-final.wav", segundos: 4 } as { archivo: string; segundos: number } | null;

// Las voces: la del autor y, para comparar, una sintética rioplatense
// (`credito`: lo que la licencia de la voz pide nombrar; va al pie del cierre)
const CREDITO_OPENSLR = (modelo: string) =>
  `Voz sintética: ${modelo} (F. C. Erra), entrenada con OpenSLR 61 de Google, CC BY-SA 4.0.`;
export const VOCES: Record<string, { archivo: string; palabras: VozEditada; volumen: number; credito?: string }> = {
  autor: { archivo: "voz/natalidad-40s-editada.wav", palabras: vozAutor as VozEditada, volumen: 0.88 },
  // La voz elegida por el autor el 11 de diciembre de 2026. Se rearma con
  // python scripts/voz-sintetica.py natalidad alpa masculina 1.14 (y después transcribir-voz y editar-voz)
  alpaMasculina: { archivo: "voz/natalidad-40s-alpa-masculina-editada.wav", palabras: vozAlpaM as VozEditada, volumen: 1, credito: CREDITO_OPENSLR("alpa-es") },
};
const CREDITO_HIMNO = "Himno Nacional Argentino: Banda de la Marina de los Estados Unidos, dominio público.";

// Las cifras como las dice la voz: si los datos cambian, la palabra no aparece y el video no se arma
const miles = (v: number) => `${n0(Math.round(v / 1000))}.000`;
const DICHO = {
  a2014: String(datos.anioPico),
  a2024: String(datos.anioUlt),
  pico: [miles(datos.pico), String(Math.round(datos.pico / 1000))],
  ult: [miles(datos.nUlt), String(Math.round(datos.nUlt / 1000))],
  caida: pct(datos.caida),
  jurisdicciones: String(datos.provincias.length),
  masBaja: pct(datos.provincias[0].variacion),
  ocde: pct(datos.ocdeCaida),
  ado: [`${Math.round(Math.abs(datos.adoCaida))}%`, pct(datos.adoCaida)], // el autor dijo "casi el 70%"
};

// Textos que se escriben a máquina
const T = {
  antes: `${datos.anioPico}: ${n0(datos.pico)}`,
  ahora: `${datos.anioUlt}: ${n0(datos.nUlt)}`,
  unidad: `${datos.natalidadUnidad[0].toUpperCase()}${datos.natalidadUnidad.slice(1)}`,
  adoAntes: `${datos.adoAnioPico}: ${n0(datos.adoPico)}`,
  adoAhora: `${datos.anioUlt}: ${n0(datos.adoUlt)}`,
};

type Efecto = { archivo: "papel" | "tecla" | "sello" | "lapiz"; desde: number; volumen: number };
const tecleo = (desde: number, texto: string, ritmo = 0.9): Efecto[] => {
  const r: Efecto[] = [];
  for (let k = 0; k < Math.ceil(texto.length / ritmo); k += 4) r.push({ archivo: "tecla", desde: desde + k, volumen: 0.22 });
  return r;
};

// Todo lo que depende de los tiempos de una voz
const armar = (nombre: string) => {
  const voz = VOCES[nombre];
  const cue = hacerCue(voz.palabras, nombre);
  const C = {
    cuantos: cue("¿Cuántos"),
    chicos: cue("chicos"),
    nacen: cue("nacen"),
    por: cue("por"),
    anio: cue("año"),
    argentina: cue("Argentina"),
    menos: cue("menos"),
    en2014: cue(DICHO.a2014, { antes: 1 }),
    a2014: cue(DICHO.a2014),
    n777: cue(DICHO.pico),
    a2024: cue(DICHO.a2024),
    n413: cue(DICHO.ult),
    eso: cue(["Eso", "Es"]),
    p468: cue(DICHO.caida),
    contando: cue("Contando"),
    habitantes: cue("habitantes"),
    natalidad: cue("natalidad"),
    bajo: cue("bajó"),
    j24: cue(DICHO.jurisdicciones),
    tierra: cue("Tierra"),
    p663: cue(DICHO.masBaja),
    ocdeEn: cue("38", { antes: 2 }),
    ocde: cue("países", { antes: -3 }), // "países de la OCDE"
    baja2: cue("baja", { vez: 2 }),
    p157: cue(DICHO.ocde),
    y: cue("Y"),
    madres: cue("menores", { antes: 1 }), // "madres menores"
    de20: cue("20", { antes: 1 }),
    bajaron: cue("bajaron"),
    p70: cue(DICHO.ado),
    datina: cue("argentinas", { antes: 2 }), // "Datina, las 24 argentinas"
  };
  const cierre = Math.ceil(DURACION_CIERRE_SOL / VELOCIDAD_CIERRE);
  const duracion = Math.max(duracionVoz(voz.palabras), C.datina + cierre, DURACION_OBJETIVO);
  const efectos: Efecto[] = [
    { archivo: "papel", desde: C.menos, volumen: 0.35 },
    ...tecleo(C.a2014, T.antes),
    { archivo: "papel", desde: C.n777, volumen: 0.3 },
    { archivo: "papel", desde: C.n777 + 8, volumen: 0.2 },
    ...tecleo(C.a2024, T.ahora),
    { archivo: "sello", desde: C.p468, volumen: 0.45 },
    { archivo: "papel", desde: C.contando, volumen: 0.35 },
    { archivo: "lapiz", desde: C.contando, volumen: 0.2 },
    ...tecleo(C.habitantes, T.unidad, 1.6),
    { archivo: "papel", desde: C.tierra, volumen: 0.3 },
    { archivo: "papel", desde: C.p663, volumen: 0.25 },
    { archivo: "sello", desde: C.p663 + 6, volumen: 0.45 },
    { archivo: "papel", desde: C.ocdeEn, volumen: 0.3 },
    { archivo: "lapiz", desde: C.ocdeEn, volumen: 0.25 },
    { archivo: "lapiz", desde: C.ocde, volumen: 0.25 },
    { archivo: "sello", desde: C.p157, volumen: 0.45 },
    { archivo: "papel", desde: C.y, volumen: 0.3 },
    ...tecleo(C.madres + 4, T.adoAntes),
    ...tecleo(C.p70, T.adoAhora),
    { archivo: "sello", desde: C.p70 + 10, volumen: 0.45 },
  ];
  return { voz, C, duracion, escenas: [0, C.en2014, C.contando, C.ocdeEn, C.y], efectos };
};
type Armado = ReturnType<typeof armar>;
type Tiempos = Armado["C"];

// Se arman al cargar: una palabra que falta frena el video antes de exportar nada
const ARMADOS = Object.fromEntries(Object.keys(VOCES).map((v) => [v, armar(v)])) as Record<string, Armado>;
export const duracionNatalidad = (voz: string) => ARMADOS[voz].duracion;

// La zona de cada escena (decisión del autor del 11 de diciembre de 2026): la zona segura de zonas.tsx, debajo de la
// firma y encima de la fuente, achicada para que el acercamiento de la cámara (desde el centro del cuadro) no la saque
// de la zona segura al final de la escena. Todo lo de las escenas se ubica con ella, no con fracciones del cuadro.
const ACERCAMIENTO = 0.03;
type Zona = { x: number; y: number; derecha: number; abajo: number; ancho: number; alto: number };
const zonaEscena = (W: number, H: number, L: number): Zona => {
  const z = contenidoSeguro(W, H);
  const adentro = (v: number, centro: number) => centro + (v - centro) / (1 + ACERCAMIENTO);
  const x = adentro(z.x, W / 2);
  // a la derecha, un margen más: ahí están los botones de cada red, y algunas guías piden hasta 230 px
  const derecha = adentro(z.x + z.width, W / 2) - 0.015 * W;
  const y = adentro(z.y + 0.105 * L, H / 2); // debajo de la firma (su sol mide 0,085 L)
  const abajo = adentro(z.yFuente - 0.06 * L, H / 2); // encima de la fuente, que ocupa dos líneas
  return { x, y, derecha, abajo, ancho: derecha - x, alto: abajo - y };
};

type Escena = React.FC<{ f: number; W: number; H: number; L: number; C: Tiempos; Z: Zona }>;

// Rótulo a máquina
const Maquina: React.FC<{ texto: string; f: number; desde: number; ritmo?: number; color?: string; tam: number; style?: React.CSSProperties }> = ({
  texto,
  f,
  desde,
  ritmo = 0.9,
  color = GRIS,
  tam,
  style,
}) => (
  <div style={{ position: "absolute", fontFamily: COURIER, fontWeight: 700, fontSize: tam, color, whiteSpace: "nowrap", ...style }}>
    {aMaquina(texto, f, desde, ritmo)}
  </div>
);

// Grilla de chicos: `valor` en figuras (77,7 son 77 llenas y una a medias). Cada fila cae y rebota en su momento, y
// cada figura que se vacía da un saltito.
const Figuras: React.FC<{
  f: number;
  total: number;
  valor: number;
  columnas: number;
  tam: number;
  pasoX: number;
  pasoY: number;
  x0: number;
  y0: number;
  entra: number;
  H: number;
}> = ({ f, total, valor, columnas, tam, pasoX, pasoY, x0, y0, entra, H }) => (
  <>
    {Array.from({ length: total }, (_, i) => {
      const fila = Math.floor(i / columnas);
      const desde = entra + fila * 1.2 + (i % columnas) * 0.25;
      if (f < desde) return null;
      const k = interpolate(f, [desde, desde + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
      const vaciado = Math.max(0, Math.min(1, i + 1 - valor));
      const salto = vaciado > 0 && vaciado < 1 ? 1 - 0.22 * Math.sin(Math.PI * vaciado) : 1;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x0 + (i % columnas) * pasoX,
            top: y0 + fila * pasoY - (1 - k) * 0.05 * H,
            opacity: Math.min(1, k * 3),
            scale: String(Math.max(0, k) * salto),
            transformOrigin: "50% 100%",
          }}
        >
          <Figura tam={tam} lleno={Math.max(0, Math.min(1, valor - i))} semilla={i} />
        </div>
      );
    })}
  </>
);

// 1. La pregunta y "cada vez menos"
const EscenaPregunta: Escena = ({ f, W, H, L, C, Z }) => {
  const k = interpolate(f, [C.menos, C.menos + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  return (
    <>
      <Titular L={L} x={Z.x} ancho={Z.ancho} top={0.27 * H} tam={0.095}>
        <Palabra f={f} desde={C.cuantos} L={L}>
          ¿Cuántos
        </Palabra>{" "}
        <Palabra f={f} desde={C.chicos} L={L}>
          chicos
        </Palabra>{" "}
        <Palabra f={f} desde={C.nacen} L={L}>
          nacen
        </Palabra>{" "}
        <Palabra f={f} desde={C.por} L={L}>
          <Marcado f={f} desde={C.anio} L={L}>
            por año?
          </Marcado>
        </Palabra>
      </Titular>
      <Maquina texto="En la Argentina," f={f} desde={C.argentina} tam={0.045 * L} color={TINTA} style={{ left: Z.x + 0.03 * W, top: 0.53 * H }} />
      {f >= C.menos ? (
        <Tira
          w={Z.ancho}
          h={0.12 * H}
          L={L}
          color="#fffdf5"
          semilla="menos"
          style={{
            left: Z.x,
            top: 0.57 * H - (1 - k) * 0.25 * H,
            rotate: `${-4 - (1 - k) * 12}deg`,
            opacity: Math.min(1, k * 3),
          }}
        >
          <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 0.11 * L, color: TINTA }}>
            CADA VEZ&nbsp;<span style={{ color: DATINA.celesteFuerte }}>MENOS</span>
          </div>
        </Tira>
      ) : null}
    </>
  );
};

// 2. Los chicos: 2014 y 2024, y la baja
const EscenaFiguras: Escena = ({ f, W, H, L, C, Z }) => {
  const total = Math.ceil(datos.pico / POR_FIGURA);
  const valor = interpolate(f, [C.n413, C.n413 + 20], [datos.pico / POR_FIGURA, datos.nUlt / POR_FIGURA], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  // 13 columnas de 6 filas: los 78 chicos de 2014 entran justo en la zona, debajo del titular
  const columnas = 13;
  const tam = 0.05 * W;
  const pasoX = (Z.ancho - tam) / (columnas - 1);
  const pasoY = tam * 1.5 + 0.015 * W;
  const x0 = Z.x;
  const y0 = Z.abajo - (Math.ceil(total / columnas) - 1) * pasoY - tam * 1.5;
  return (
    <>
      {f >= C.eso ? (
        <Titular L={L} x={Z.x} ancho={Z.ancho} top={Z.y} tam={0.062}>
          <Palabra f={f} desde={C.eso} L={L}>
            En {datos.anioUlt - datos.anioPico} años,
          </Palabra>{" "}
          <Palabra f={f} desde={C.eso + 3} L={L}>
            los nacimientos
          </Palabra>{" "}
          <Palabra f={f} desde={C.eso + 6} L={L}>
            bajaron
          </Palabra>{" "}
          <Palabra f={f} desde={C.p468} L={L}>
            <Marcado f={f} desde={C.p468} L={L}>
              {pct(datos.caida)}
            </Marcado>
          </Palabra>
        </Titular>
      ) : (
        <div style={{ position: "absolute", top: Z.y, left: Z.x }}>
          <Palabra f={f} desde={C.en2014} L={L}>
            <span style={{ fontFamily: ANTON, fontSize: 0.072 * L, color: TINTA }}>NACIMIENTOS REGISTRADOS</span>
          </Palabra>
        </div>
      )}
      <Maquina texto={T.antes} f={f} desde={C.a2014} tam={0.042 * L} style={{ left: x0, top: y0 - 0.06 * H }} />
      <Maquina texto={T.ahora} f={f} desde={C.a2024} tam={0.042 * L} color={NARANJA_TEXTO} style={{ right: W - Z.derecha, top: y0 - 0.06 * H }} />
      <div style={{ position: "absolute", left: x0, top: y0 - 0.03 * H, fontFamily: COURIER, fontSize: 0.03 * L, color: GRIS, opacity: llegada(f, C.n777, 4) }}>
        Cada chico: {n0(POR_FIGURA)} nacimientos
      </div>
      <Figuras f={f} total={total} valor={valor} columnas={columnas} tam={tam} pasoX={pasoX} pasoY={pasoY} x0={x0} y0={y0} entra={C.n777} H={H} />
      <Sello f={f} desde={C.p468} L={L} texto={variacion(datos.caida)} tam={0.13} style={{ right: W - Z.derecha + 0.025 * W, top: Z.abajo - 0.1 * H }} />
    </>
  );
};

// 3. El mapa: la natalidad de cada jurisdicción en 2014, después en 2024, y Tierra del Fuego
// Escalones más juntos donde caen las tasas de cada año (de 7 a 12 en 2024, de 14 a 23 en 2014), para que dentro
// de un mismo año se vean las diferencias entre jurisdicciones
const TASAS = [6, 8, 10, 12, 15, 18, 21, 24];
const COLORES = ["#f4f8fc", "#d3e6f6", "#a3c9ec", DATINA.celeste, "#4b8fcb", DATINA.celesteFuerte, "#1d5891", "#0f3459"];
const colorTasa = (t: number) => interpolateColors(t, TASAS, COLORES);

const EscenaMapa: Escena = ({ f, W, H, L, C, Z }) => {
  // el mapa a la izquierda, debajo del titular; a la derecha, la referencia arriba y Tierra del Fuego abajo
  const mapaArriba = Z.y + 0.165 * H;
  const derechaX = Z.x + 0.52 * Z.ancho;
  const selloArriba = Z.abajo - 0.072 * H;
  const tarjetaArriba = selloArriba - 0.13 * H;
  const proyeccion = geoTransverseMercator()
    .rotate([65, 0])
    .fitExtent(
      [
        [Z.x, mapaArriba],
        [derechaX, Z.abajo],
      ],
      geo,
    );
  const camino = geoPath(proyeccion);
  const porCodigo = new Map(datos.provincias.map((p) => [p.codigo, p]));
  const masBaja = datos.provincias[0]; // ordenadas de la que más cayó a la que menos
  // de norte a sur, para pintarlas de a una
  const orden = [...geo.features].sort((a, b) => camino.centroid(a)[1] - camino.centroid(b)[1]).map((g) => g.properties.codigo_indec);
  const rasgo = geo.features.find((g) => g.properties.codigo_indec === masBaja.codigo) as Feature<Geometry, Props>;
  // Lo que se levanta es la isla, sin las Malvinas ni las islas del Atlántico Sur (que son de la misma provincia
  // y quedan en el mapa con su color): las partes al oeste de los 63 grados
  const tdf: Feature<Geometry, Props> =
    rasgo.properties.codigo_indec === "94" && rasgo.geometry.type === "MultiPolygon"
      ? {
          ...rasgo,
          geometry: {
            type: "MultiPolygon",
            coordinates: (rasgo.geometry as MultiPolygon).coordinates.filter((poli) => Math.max(...poli[0].map((p) => p[0])) < -63),
          },
        }
      : rasgo;
  const [tx, ty] = camino.centroid(tdf);

  const trazo = interpolate(f, [C.contando, C.contando + 10], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const relleno = (codigo: string) => {
    const p = porCodigo.get(codigo);
    if (!p) throw new Error(`Falta la natalidad de ${codigo}`);
    const i = orden.indexOf(codigo);
    const a2014 = interpolate(f, [C.habitantes + i * 0.5, C.habitantes + i * 0.5 + 4], [0, 1], clamp);
    const a2024 = interpolate(f, [C.bajo + i * 0.7, C.bajo + i * 0.7 + 5], [0, 1], clamp);
    const base = interpolateColors(a2014, [0, 1], ["#fffdf5", colorTasa(p.ini)]);
    return interpolateColors(a2024, [0, 1], [base, colorTasa(p.fin)]);
  };
  // cámara: se acerca a Tierra del Fuego, que queda en su lugar
  const acerca = interpolate(f, [C.tierra, C.tierra + 12], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const zoom = 1 + 0.4 * acerca;
  const sube = interpolate(f, [C.tierra + 6, C.tierra + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const escalaTdf = 1 + 0.8 * sube;
  const tarjeta = interpolate(f, [C.p663, C.p663 + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.5)) });
  const borde = 0.0025 * L;
  // el año de la referencia cambia cuando la voz dice "bajó"
  const anio = f >= C.bajo + 2 ? datos.anioUlt : datos.anioPico;
  const vuelta = interpolate(f, [C.bajo, C.bajo + 2, C.bajo + 4], [1, 0, 1], clamp);
  const referencia = llegada(f, C.habitantes, 5);
  return (
    <>
      <Titular L={L} x={Z.x} ancho={Z.ancho} top={Z.y} tam={0.068}>
        <Palabra f={f} desde={C.natalidad} L={L}>
          La natalidad
        </Palabra>{" "}
        <Palabra f={f} desde={C.bajo} L={L}>
          bajó en las
        </Palabra>{" "}
        <Palabra f={f} desde={C.j24} L={L}>
          <Marcado f={f} desde={C.j24} L={L}>
            24 jurisdicciones
          </Marcado>
        </Palabra>
      </Titular>
      <Maquina texto={T.unidad} f={f} desde={C.habitantes} ritmo={1.6} tam={0.03 * L} style={{ left: Z.x, top: Z.y + 0.135 * H }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <filter id="sombra-mapa" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy={0.005 * L} stdDeviation={0.004 * L} floodOpacity="0.25" />
          </filter>
          <clipPath id="zona-mapa">
            <rect x={Z.x} y={mapaArriba - 0.006 * H} width={Z.ancho} height={Z.abajo + 0.005 * H - (mapaArriba - 0.006 * H)} />
          </clipPath>
        </defs>
        <g clipPath="url(#zona-mapa)">
          <g transform={`translate(${tx} ${ty}) scale(${zoom}) translate(${-tx} ${-ty})`}>
            <g filter="url(#sombra-mapa)">
              {geo.features.map((g) => {
                const codigo = g.properties.codigo_indec;
                return (
                  <path
                    key={codigo}
                    d={camino(g) ?? ""}
                    fill={relleno(codigo)}
                    fillOpacity={trazo}
                    stroke={TINTA}
                    strokeWidth={borde / zoom}
                    strokeLinejoin="round"
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeDashoffset={1 - trazo}
                  />
                );
              })}
            </g>
            {f >= C.tierra + 6 ? (
              <g filter="url(#sombra-mapa)" transform={`translate(${tx} ${ty - 0.01 * H * sube}) scale(${escalaTdf}) translate(${-tx} ${-ty})`}>
                <path d={camino(tdf) ?? ""} fill={interpolateColors(sube, [0, 1], [relleno(masBaja.codigo), DATINA.sol])} stroke={TINTA} strokeWidth={borde / (escalaTdf * zoom)} />
              </g>
            ) : null}
          </g>
        </g>
        {f >= C.p663 ? (
          <line
            x1={tx + 0.04 * W}
            y1={ty - 0.01 * H}
            x2={interpolate(tarjeta, [0, 1], [tx + 0.04 * W, derechaX], clamp)}
            y2={interpolate(tarjeta, [0, 1], [ty - 0.01 * H, tarjetaArriba + 0.08 * H], clamp)}
            stroke={TINTA}
            strokeWidth={0.003 * L}
            strokeDasharray={`${0.01 * L} ${0.007 * L}`}
          />
        ) : null}
      </svg>
      {/* referencia: la escala de la natalidad y el año que se ve */}
      <div style={{ position: "absolute", left: Z.x + 0.56 * Z.ancho, top: mapaArriba + 0.005 * H, width: Z.ancho * 0.44 - 0.02 * W, opacity: referencia, translate: `0px ${(1 - referencia) * 0.02 * H}px` }}>
        <div style={{ fontFamily: ANTON, fontSize: 0.09 * L, lineHeight: 1, color: TINTA, scale: `1 ${vuelta}` }}>{anio}</div>
        <div
          style={{
            height: 0.028 * L,
            marginTop: 0.012 * L,
            background: `linear-gradient(90deg, ${COLORES.join(", ")})`,
            border: `${borde}px solid ${TINTA}`,
          }}
        />
        <div style={{ position: "relative", height: 0.04 * L, fontFamily: COURIER, fontWeight: 700, fontSize: 0.03 * L, color: GRIS }}>
          {[TASAS[0], 12, 18, TASAS[TASAS.length - 1]].map((t) => (
            <span key={t} style={{ position: "absolute", left: `${((t - TASAS[0]) / (TASAS[TASAS.length - 1] - TASAS[0])) * 100}%`, translate: "-50% 0" }}>
              {t}
            </span>
          ))}
        </div>
        <div style={{ fontFamily: COURIER, fontSize: 0.025 * L, color: GRIS, marginTop: 0.004 * L }}>nacidos cada 1.000 habitantes</div>
      </div>
      {f >= C.p663 ? (
        <Tira
          w={Z.derecha - derechaX}
          h={0.125 * H}
          L={L}
          color="#fffdf5"
          semilla="tdf"
          style={{ left: derechaX, top: tarjetaArriba, rotate: `${2 + (1 - tarjeta) * 8}deg`, opacity: Math.min(1, tarjeta * 3), scale: String(0.7 + 0.3 * tarjeta) }}
        >
          <div style={{ padding: `${0.025 * L}px ${0.025 * L}px`, color: TINTA }}>
            <div style={{ fontFamily: ANTON, fontSize: 0.04 * L }}>{masBaja.nombre.toUpperCase()}</div>
            <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.034 * L, marginTop: 0.008 * L }}>
              {aMaquina(`${datos.anioPico}: ${n1(masBaja.ini)}`, f, C.p663 + 2, 1.2)}
            </div>
            <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.034 * L, color: DATINA.celesteFuerte }}>
              {aMaquina(`${datos.anioUlt}: ${n1(masBaja.fin)}`, f, C.p663 + 10, 1.2)}
            </div>
            <div style={{ fontFamily: COURIER, fontSize: 0.022 * L, color: GRIS, marginTop: 0.006 * L }}>cada 1.000 habitantes</div>
          </div>
        </Tira>
      ) : null}
      <Sello f={f} desde={C.p663 + 6} L={L} texto={variacion(masBaja.variacion)} tam={0.09} style={{ left: derechaX - 0.01 * W, top: selloArriba }} />
    </>
  );
};

// 4. La Argentina y la OCDE, índice con el año más alto = 100
const base = datos.serie.find((s) => s.anio === datos.anioPico);
if (!base) throw new Error(`Falta ${datos.anioPico} en la serie`);
const SERIE = datos.serie
  .filter((s) => s.anio >= datos.anioPico && s.anio <= datos.anioUlt)
  .map((s) => ({ anio: s.anio, ar: (s.idxArgentina / base.idxArgentina) * 100, ocde: (s.idxOcde / base.idxOcde) * 100 }));
const ultimo = SERIE[SERIE.length - 1];
// La línea tiene que terminar en lo mismo que dice la voz
if (n1(ultimo.ar - 100) !== n1(datos.caida) || n1(ultimo.ocde - 100) !== n1(datos.ocdeCaida)) {
  throw new Error(`El índice no da las bajas de la voz: ${ultimo.ar - 100} y ${ultimo.ocde - 100}`);
}
// El valor de una serie en un momento entre años (para la punta que dibuja la línea)
const enAnio = (clave: "ar" | "ocde", anio: number) => {
  const i = Math.min(SERIE.length - 2, Math.max(0, Math.floor(anio - datos.anioPico)));
  const t = anio - SERIE[i].anio;
  return SERIE[i][clave] + (SERIE[i + 1][clave] - SERIE[i][clave]) * t;
};

const EscenaOcde: Escena = ({ f, W, H, L, C, Z }) => {
  const x0 = Z.x + 0.07 * W;
  const x1 = Z.derecha - 0.29 * W; // a la derecha, los nombres de las líneas
  const yArriba = Z.y + 0.19 * H;
  const yAbajo = Z.abajo - 0.035 * H; // debajo, los años
  const [min, max] = [40, 105];
  const x = (anio: number) => x0 + ((anio - datos.anioPico) / (datos.anioUlt - datos.anioPico)) * (x1 - x0);
  const y = (v: number) => yAbajo - ((v - min) / (max - min)) * (yAbajo - yArriba);
  const span = datos.anioUlt - datos.anioPico;
  // la línea hasta el año al que llegó la punta
  const tramo = (clave: "ar" | "ocde", hasta: number) => {
    const pts = SERIE.filter((s) => s.anio <= hasta).map((s) => [x(s.anio), y(s[clave])]);
    pts.push([x(hasta), y(enAnio(clave, hasta))]);
    return pts.map(([a, b], i) => `${i ? "L" : "M"}${a},${b}`).join(" ");
  };
  const avance = (desde: number) => interpolate(f, [desde, desde + 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const kAr = avance(C.ocdeEn);
  const kOc = avance(C.ocde);
  const grueso = 0.012 * L;
  const brecha = llegada(f, C.p157, 8);
  const linea = (clave: "ar" | "ocde", k: number, color: string, nombre: string, desde: number) => {
    if (f < desde) return null;
    const hasta = datos.anioPico + span * k;
    const px = x(hasta);
    const py = y(enAnio(clave, hasta));
    const r = interpolate(f, [desde + 24, desde + 29], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
    return (
      <>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <path d={tramo(clave, hasta)} fill="none" stroke={color} strokeWidth={grueso} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={px} cy={py} r={0.016 * L} fill={color} stroke="#fffdf5" strokeWidth={0.005 * L} />
        </svg>
        {k < 1 ? (
          <div style={{ position: "absolute", left: px - 0.05 * L, top: py - 0.07 * L, fontFamily: COURIER, fontWeight: 700, fontSize: 0.03 * L, color }}>
            {Math.floor(hasta)}
          </div>
        ) : null}
        <div style={{ position: "absolute", left: x1 + 0.03 * W, top: y(ultimo[clave]) - 0.03 * L, opacity: Math.min(1, r * 3), scale: String(r), transformOrigin: "0% 50%", color }}>
          <div style={{ fontFamily: ANTON, fontSize: 0.05 * L, lineHeight: 1 }}>{nombre}</div>
          <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.04 * L }}>−{pct(ultimo[clave] - 100)}</div>
        </div>
      </>
    );
  };
  // la diferencia entre las dos líneas, sombreada cuando la voz dice el 15,7%
  const zona = [...SERIE.map((s) => `${x(s.anio)},${y(s.ocde)}`), ...[...SERIE].reverse().map((s) => `${x(s.anio)},${y(s.ar)}`)].join(" ");
  return (
    <>
      <Titular L={L} x={Z.x} ancho={Z.ancho} top={Z.y} tam={0.068}>
        <Palabra f={f} desde={C.ocdeEn} L={L}>
          En los 38 países
        </Palabra>{" "}
        <Palabra f={f} desde={C.ocde} L={L}>
          de la OCDE,
        </Palabra>{" "}
        <Palabra f={f} desde={C.baja2} L={L}>
          la baja fue de
        </Palabra>{" "}
        <Palabra f={f} desde={C.p157} L={L}>
          <Marcado f={f} desde={C.p157} L={L}>
            {pct(datos.ocdeCaida)}
          </Marcado>
        </Palabra>
      </Titular>
      <div style={{ position: "absolute", left: Z.x, top: Z.y + 0.14 * H, fontFamily: COURIER, fontWeight: 700, fontSize: 0.03 * L, color: GRIS }}>
        Nacimientos, {datos.anioPico} = 100
      </div>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {[100, 80, 60].map((v) => (
          <g key={v}>
            <line x1={x0} x2={x1} y1={y(v)} y2={y(v)} stroke={GRIS} strokeOpacity={0.35} strokeWidth={0.002 * L} />
            <text x={x0 - 0.015 * W} y={y(v) + 0.01 * L} textAnchor="end" fontFamily={COURIER} fontSize={0.028 * L} fill={GRIS}>
              {v}
            </text>
          </g>
        ))}
        {[datos.anioPico, datos.anioUlt].map((a) => (
          <text key={a} x={x(a)} y={yAbajo + 0.05 * L} textAnchor="middle" fontFamily={COURIER} fontWeight={700} fontSize={0.032 * L} fill={GRIS}>
            {a}
          </text>
        ))}
        <polygon points={zona} fill={OCDE} fillOpacity={0.1 * brecha} />
      </svg>
      {linea("ar", kAr, DATINA.celesteFuerte, "ARGENTINA", C.ocdeEn)}
      {linea("ocde", kOc, OCDE, "OCDE", C.ocde)}
      <Sello f={f} desde={C.p157} L={L} texto={variacion(datos.ocdeCaida)} color={OCDE} tinta="#ffffff" tam={0.1} style={{ left: Z.derecha - 0.37 * W, top: y(ultimo.ocde) - 0.11 * H }} />
    </>
  );
};

// 5. Las madres menores de 20 años: los mismos chicos, más grandes
const EscenaMadres: Escena = ({ f, W, H, L, C, Z }) => {
  const total = Math.ceil(datos.adoPico / POR_FIGURA);
  const valor = interpolate(f, [C.p70, C.p70 + 20], [datos.adoPico / POR_FIGURA, datos.adoUlt / POR_FIGURA], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const columnas = 4;
  const tam = 0.095 * W;
  const pasoX = (Z.ancho - tam) / (columnas - 1);
  const pasoY = tam * 1.5 + 0.012 * W;
  const x0 = Z.x;
  const y0 = Z.abajo - (Math.ceil(total / columnas) - 1) * pasoY - tam * 1.5;
  return (
    <>
      <Titular L={L} x={Z.x} ancho={Z.ancho} top={Z.y} tam={0.058}>
        <Palabra f={f} desde={C.y} L={L}>
          Los nacimientos
        </Palabra>{" "}
        <Palabra f={f} desde={C.madres} L={L}>
          de madres menores
        </Palabra>{" "}
        <Palabra f={f} desde={C.de20} L={L}>
          de 20 años
        </Palabra>{" "}
        <Palabra f={f} desde={C.bajaron} L={L}>
          bajaron
        </Palabra>{" "}
        <Palabra f={f} desde={C.p70} L={L}>
          <Marcado f={f} desde={C.p70} L={L}>
            {pct(datos.adoCaida)}
          </Marcado>
        </Palabra>
      </Titular>
      <Maquina texto={T.adoAntes} f={f} desde={C.madres + 4} tam={0.042 * L} style={{ left: x0, top: y0 - 0.06 * H }} />
      <Maquina texto={T.adoAhora} f={f} desde={C.p70} tam={0.042 * L} color={NARANJA_TEXTO} style={{ right: W - Z.derecha, top: y0 - 0.06 * H }} />
      <div style={{ position: "absolute", left: x0, top: y0 - 0.03 * H, fontFamily: COURIER, fontSize: 0.03 * L, color: GRIS, opacity: llegada(f, C.madres, 4) }}>
        Cada chico: {n0(POR_FIGURA)} nacimientos
      </div>
      <Figuras f={f} total={total} valor={valor} columnas={columnas} tam={tam} pasoX={pasoX} pasoY={pasoY} x0={x0} y0={y0} entra={C.madres} H={H} />
      <Sello f={f} desde={C.p70 + 10} L={L} texto={variacion(datos.adoCaida)} tam={0.13} style={{ right: W - Z.derecha + 0.025 * W, top: Z.abajo - 0.1 * H }} />
    </>
  );
};

const LISTA: Escena[] = [EscenaPregunta, EscenaFiguras, EscenaMapa, EscenaOcde, EscenaMadres];
// La fuente de cada escena va fuera de la cámara, quieta, terminando en yFuente de zonas.tsx
const FUENTES: (string | null)[] = [
  null,
  `Fuente: ${datos.fuente}. Nacidos vivos registrados en la Argentina.`,
  `Fuente: ${datos.natalidadFuente}. Tasa de natalidad de cada jurisdicción, ${datos.anioPico} y ${datos.anioUlt}.`,
  `Fuentes: ${datos.fuente}, y Banco Mundial para los 38 países de la OCDE.`,
  `Fuente: ${datos.fuente}. Nacidos vivos registrados de madres de menos de 20 años.`,
];

// Una hoja de papel con su escena. Dentro de su escena, la cámara se acerca apenas (3%), hasta que la tapa la hoja
// siguiente. El papel queda quieto: solo se acerca la escena.
// La franja de abajo, que tapa la app: un lápiz y un clip sobre el papel, que no importa si se tapan (elegidos por el
// autor el 11 de diciembre de 2026). Cambian de lugar y de giro en cada hoja.
const Lapiz: React.FC<{ largo: number }> = ({ largo }) => (
  <svg width={largo} height={largo * 0.066} viewBox="0 0 700 46" style={{ overflow: "visible", filter: "drop-shadow(0 6px 5px rgba(0,0,0,0.25))" }}>
    <rect x="0" y="0" width="64" height="46" rx="10" fill="#e59b9b" />
    <rect x="56" y="0" width="54" height="46" fill="#b9b4a6" />
    <line x1="70" y1="0" x2="70" y2="46" stroke="#8f8a7d" strokeWidth="3" />
    <line x1="96" y1="0" x2="96" y2="46" stroke="#8f8a7d" strokeWidth="3" />
    <rect x="110" y="0" width="480" height="46" fill={DATINA.sol} />
    <rect x="110" y="0" width="480" height="13" fill="#f9cd55" />
    <rect x="110" y="33" width="480" height="13" fill="#d99a00" />
    <polygon points="590,0 690,23 590,46" fill="#e8c99b" />
    <polygon points="658,15.5 700,23 658,30.5" fill={TINTA} />
    <text x="140" y="31" fontFamily={COURIER} fontWeight={700} fontSize="20" fill={TINTA} opacity={0.7}>
      DATINA HB
    </text>
  </svg>
);
const Clip: React.FC<{ alto: number }> = ({ alto }) => (
  <svg width={alto * 0.4} height={alto} viewBox="0 0 40 100" style={{ overflow: "visible", filter: "drop-shadow(0 3px 3px rgba(0,0,0,0.2))" }}>
    <path d="M30 30 V80 A12 12 0 0 1 6 80 V18 A8 8 0 0 1 22 18 V72" fill="none" stroke="#8f8a7d" strokeWidth="4" strokeLinecap="round" />
  </svg>
);
const Mesa: React.FC<{ n: number; W: number; H: number; L: number }> = ({ n, W, H, L }) => {
  const z = contenidoSeguro(W, H);
  const giro = -10 + (14 * ((n * 37) % 10)) / 10;
  return (
    <>
      <div style={{ position: "absolute", left: 0.12 * W + ((n * 53) % 7) * 0.01 * W, top: z.yFuente + 0.06 * H, rotate: `${giro}deg` }}>
        <Lapiz largo={0.62 * W} />
      </div>
      <div style={{ position: "absolute", left: 0.8 * W - ((n * 29) % 5) * 0.01 * W, top: z.yFuente + 0.025 * H, rotate: `${12 - n * 5}deg` }}>
        <Clip alto={0.11 * L} />
      </div>
    </>
  );
};

const Hoja: React.FC<{ n: number; f: number; W: number; H: number; L: number; armado: Armado }> = ({ n, f, W, H, L, armado }) => {
  const Escena = LISTA[n];
  const desde = armado.escenas[n];
  const hasta = armado.escenas[n + 1] ?? armado.C.datina;
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <CamaraEditorial acercamiento={{ modo: "escena", desde, hasta: hasta + TRANSICION, acercamiento: ACERCAMIENTO }}>
        <Escena f={f} W={W} H={H} L={L} C={armado.C} Z={zonaEscena(W, H, L)} />
      </CamaraEditorial>
      <Mesa n={n} W={W} H={H} L={L} />
      {FUENTES[n] ? (
        <Fuente W={W} H={H} L={L}>
          {FUENTES[n]}
        </Fuente>
      ) : null}
    </AbsoluteFill>
  );
};

export const Natalidad40: React.FC<{ voz: string }> = ({ voz }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H, durationInFrames } = useVideoConfig();
  const L = Math.min(W, H);
  const f = enPoses(frame, fps);
  const armado = ARMADOS[voz];
  const { C, escenas, efectos } = armado;
  let n = 0;
  for (let i = 0; i < escenas.length; i++) if (frame >= escenas[i]) n = i;
  // la hoja nueva entra desde la derecha y tapa la anterior
  const entra = n > 0 ? interpolate(f, [escenas[n], escenas[n] + TRANSICION], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 1;
  const finVoz = duracionVoz(armado.voz.palabras);
  const himnoDesde = HIMNO ? durationInFrames - Math.round(HIMNO.segundos * fps) : 0;
  return (
    <AbsoluteFill>
      <HojaQueEntra progreso={entra} anterior={<Hoja n={n - 1} f={f} W={W} H={H} L={L} armado={armado} />}>
        <Hoja n={n} f={f} W={W} H={H} L={L} armado={armado} />
      </HojaQueEntra>
      <FirmaDatina zonaSegura />
      <Sequence from={C.datina} durationInFrames={durationInFrames - C.datina} layout="none">
        <AbsoluteFill>
          <CierreSol velocidad={VELOCIDAD_CIERRE} alto={0.36} />
          <div
            style={{
              position: "absolute",
              ...cajaFuente(W, H, { zonaSegura: true }),
              textAlign: "center",
              fontFamily: COURIER,
              fontSize: 0.02 * L,
              lineHeight: 1.4,
              color: "rgba(255,255,255,0.85)",
              opacity: interpolate(frame, [C.datina + 60, C.datina + 70], [0, 1], clamp),
            }}
          >
            {armado.voz.credito ? <div>{armado.voz.credito}</div> : null}
            {HIMNO ? <div>{CREDITO_HIMNO}</div> : null}
          </div>
        </AbsoluteFill>
      </Sequence>
      <Audio src={staticFile(armado.voz.archivo)} volume={armado.voz.volumen} />
      {efectos.map((e, i) => (
        <Sequence key={i} from={e.desde} layout="none">
          <Audio src={staticFile(`sonidos/${e.archivo}.wav`)} volume={e.volumen} />
        </Sequence>
      ))}
      {HIMNO ? (
        <Sequence from={himnoDesde} layout="none">
          {/* entra despacio bajo la voz y sube cuando la voz termina */}
          <Audio
            src={staticFile(HIMNO.archivo)}
            volume={(c) => interpolate(c + himnoDesde, [himnoDesde, himnoDesde + 6, Math.max(himnoDesde + 7, finVoz), Math.max(himnoDesde + 8, finVoz + 9)], [0, 0.22, 0.22, 0.6], clamp)}
          />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
