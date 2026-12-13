// Video de 40 segundos sobre la natalidad, vertical, con voz (guiones/natalidad-40s-escenas.md). Cada escena entra
// con una palabra de la voz (tiempos.ts). Ninguna cifra a mano: todo sale de src/datos/natalidad.json, que arma
// scripts/preparar-natalidad.mjs con los datos publicados del sitio.
import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { geoPath, geoTransverseMercator } from "d3-geo";
import type { Feature, FeatureCollection, Geometry, MultiPolygon } from "geojson";
import datos from "../../datos/natalidad.json";
import provinciasGeo from "../../datos/provincias.json";
import vozClaudio from "../../datos/natalidad-40s-claudio-palabras-editadas.json";
import { Cuadricula, Papel } from "../../estilo/papel";
import { CierreSol, DATINA, DURACION_CIERRE_SOL, FirmaDatina } from "../../estilo/datina";
import { enPoses } from "../../estilo/reloj";
import { cajaFuente } from "../../estilo/zonas";
import { CamaraEditorial } from "../../estilo/camara";
import { Subtitulos } from "../../estilo/subtitulos";
import { MUSICAS, type IdMusica } from "../../estilo/musicas";
import { tramosDeVoz, volumenMusica } from "../../estilo/musica-curva";
import { bloquesNatalidad } from "./subtitulos";
import { duracionVoz, FPS, hacerCue, type VozEditada } from "./tiempos";
import {
  NARANJA,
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

// La frase final del himno (con el acorde final), sobre el cierre (null: sin himno). Elegida
// por el autor el 12 de diciembre de 2026 entre cuatro tramos, en lugar de los últimos 4 s: entra `bajoVoz` segundos
// antes de que termine la voz y el video se alarga hasta que termina (unos 43 s en vez de 40, pedido del autor del mismo día).
const HIMNO = { archivo: "sonidos/himno-frase-final.wav", segundos: 7.14, bajoVoz: 3 } as { archivo: string; segundos: number; bajoVoz: number } | null;

// Las voces: la del autor, la elegida (ElevenLabs) y, para comparar, la primera sintética rioplatense
// (`credito`: lo que la licencia de la voz pide nombrar; va al pie del cierre)
export const VOCES: Record<string, { archivo: string; palabras: VozEditada; volumen: number; credito?: string }> = {
  // Volumen: desde el 11/12/2026 editar-voz.mjs deja cada voz en −14 LUFS. Estos valores conservan el equilibrio con
  // los efectos que tenía cada voz antes (la del autor estaba en −17,5 LUFS con 0,88 y la sintética en −19,5 con 1).
  // La del autor y la primera sintética (alpa-es) salieron el 12/12/2026: leen el guion viejo, con las madres menores
  // de 20, y el final nuevo es otro (las edades). Sus tiempos quedan en src/datos/ por si se vuelven a grabar.
  // La voz elegida por el autor el 11 de diciembre de 2026: Claudio Antoci, de ElevenLabs (eleven_v4, el cierre
  // no la nombra: el autor pidió sacar el crédito de OpenSLR). Se rearma con node scripts/voz-elevenlabs.mjs natalidad claudio --velocidad 1.12
  // (los tiempos de cada palabra salen de ElevenLabs, sin Whisper) y después node scripts/editar-voz.mjs natalidad-40s-claudio
  claudio: { archivo: "voz/natalidad-40s-claudio-editada.wav", palabras: vozClaudio as VozEditada, volumen: 0.56 },
};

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
  // el primer número del grupo con más nacimientos de cada año ("20 a 24", "25 a 29"), como lo dice la voz
  edadIni: datos.edades.reduce((a, e) => (e.ini > a.ini ? e : a)).nombre.split(" ")[0],
  edadFin: datos.edades.reduce((a, e) => (e.fin > a.fin ? e : a)).nombre.split(" ")[0],
};

// Textos que se escriben a máquina
const T = {
  antes: `${datos.anioPico}: ${n0(datos.pico)}`,
  unidad: `${datos.natalidadUnidad[0].toUpperCase()}${datos.natalidadUnidad.slice(1)}`,
};

type Efecto = { archivo: "papel" | "tecla" | "sello" | "lapiz" | "tick-dato" | "whoosh-camara"; desde: number; volumen: number };
const tecleo = (desde: number, texto: string, ritmo = 0.9): Efecto[] => {
  const r: Efecto[] = [];
  for (let k = 0; k < Math.ceil(texto.length / ritmo); k += 4) r.push({ archivo: "tecla", desde: desde + k, volumen: 0.22 });
  return r;
};

// El contador de la entrada (pedido del autor del 12/12/2026, como el gancho de las referencias de Vox): los
// nacimientos registrados de cada año, de 2014 a 2024, uno por uno. Solo valores de la serie, nada interpolado.
const CUENTA = datos.serie.filter((s) => s.anio >= datos.anioPico && s.anio <= datos.anioUlt);
if (CUENTA[0].nacimientos !== datos.pico || CUENTA[CUENTA.length - 1].nacimientos !== datos.nUlt) {
  throw new Error("La serie no empieza en el pico o no termina en el último año");
}
// cuándo aparece cada año: el primero desde el cuadro 0 (es la portada) y los demás de "por" a "menos"
const pasosCuenta = (desde: number, hasta: number) =>
  CUENTA.map((_, i) => (i === 0 ? 0 : Math.round(desde + (i * (hasta - desde)) / (CUENTA.length - 1))));
const VIAJE = 14; // cuadros que tarda el contador en ir a su lugar en la escena 2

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
    edades: cue("edades", { antes: 2 }), // "¿En qué edades"
    bajoMas: cue("bajó", { vez: 2 }),
    todas: cue("todas"),
    joven: cue("baja", { vez: 3 }), // "más cuanto más baja la edad": se marca la fila de las más jóvenes
    edadA: cue("edad", { vez: 2, antes: 2 }), // "¿A qué edad" (la primera "edad" es la de "más baja la edad")
    tienen: cue("tienen", { antes: 1 }), // "se tienen"
    hijos: cue("hijos"),
    edad2014: cue(DICHO.a2014, { vez: 2 }),
    de20: cue(DICHO.edadIni),
    edad2024: cue(DICHO.a2024, { vez: 2 }),
    de25: cue(DICHO.edadFin),
    datina: cue("argentinas", { antes: 2 }), // "Datina, las 24 argentinas"
  };
  const cierre = Math.ceil(DURACION_CIERRE_SOL / VELOCIDAD_CIERRE);
  const himnoDesde = HIMNO ? duracionVoz(voz.palabras) - Math.round(HIMNO.bajoVoz * FPS) : null;
  const duracion = Math.max(
    duracionVoz(voz.palabras),
    C.datina + cierre,
    DURACION_OBJETIVO,
    himnoDesde === null || !HIMNO ? 0 : himnoDesde + Math.ceil(HIMNO.segundos * FPS),
  );
  const cuenta = pasosCuenta(C.por, C.menos);
  const efectos: Efecto[] = [
    ...cuenta.slice(1).map((desde) => ({ archivo: "tick-dato" as const, desde, volumen: 0.45 })),
    { archivo: "whoosh-camara", desde: C.contando - 2, volumen: 0.9 },
    { archivo: "whoosh-camara", desde: C.ocdeEn - 2, volumen: 0.9 },
    { archivo: "papel", desde: C.menos, volumen: 0.35 },
    ...tecleo(C.a2014, T.antes),
    { archivo: "papel", desde: C.n777, volumen: 0.3 },
    { archivo: "papel", desde: C.n777 + 8, volumen: 0.2 },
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
    { archivo: "papel", desde: C.edades, volumen: 0.3 },
    ...datos.edades.map((_, i) => ({ archivo: "tick-dato" as const, desde: C.todas + i * 3, volumen: 0.35 })),
    { archivo: "papel", desde: C.edadA, volumen: 0.25 },
    { archivo: "whoosh-camara", desde: C.edadA + 4, volumen: 0.5 },
    { archivo: "tick-dato", desde: C.de20, volumen: 0.45 },
    { archivo: "whoosh-camara", desde: C.edad2024, volumen: 0.5 },
    { archivo: "tick-dato", desde: C.de25, volumen: 0.45 },
  ];
  // Los subtítulos se arman siempre, aunque estén apagados: así una cifra mal entendida frena el video igual
  const subtitulos = bloquesNatalidad(nombre, voz.palabras.palabras, DICHO);
  const tramosVoz = tramosDeVoz(voz.palabras.palabras);
  return { voz, C, cuenta, duracion, himnoDesde, escenas: [0, C.en2014, C.contando, C.ocdeEn, C.edades], efectos, subtitulos, tramosVoz };
};
type Armado = ReturnType<typeof armar>;
type Tiempos = Armado["C"];

// Se arman al cargar: una palabra que falta frena el video antes de exportar nada
const ARMADOS = Object.fromEntries(Object.keys(VOCES).map((v) => [v, armar(v)])) as Record<string, Armado>;
export const duracionNatalidad = (voz: string) => ARMADOS[voz].duracion;
// Los momentos del video, para revisarlo por hoja de contacto (scripts/inspeccionar-video.mjs): el primer cuadro
// de cada escena y el del cierre (CierreSol)
export type Marcas = { escenas: number[]; cierre: number };
export const marcasNatalidad = (voz: string): Marcas => ({ escenas: [...ARMADOS[voz].escenas], cierre: ARMADOS[voz].C.datina });

type Escena = React.FC<{ f: number; W: number; H: number; L: number; C: Tiempos; cuenta: number[] }>;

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

// La grilla de chicos de la escena 2, y dónde queda el último chico naranja (al que entra la cámara para ir al mapa)
const grillaChicos = (W: number, H: number) => {
  const columnas = 10;
  const tam = 0.064 * W;
  const pasoX = 0.086 * W;
  const pasoY = tam * 1.5 + 0.02 * W;
  const x0 = (W - pasoX * (columnas - 1) - tam) / 2;
  const y0 = 0.39 * H;
  const i = Math.floor(datos.nUlt / POR_FIGURA);
  const ultimo = { x: x0 + (i % columnas) * pasoX + tam / 2, y: y0 + Math.floor(i / columnas) * pasoY + tam * 0.8 };
  return { columnas, tam, pasoX, pasoY, x0, y0, ultimo };
};

// El contador: el año y los nacimientos registrados de ese año
const anioCuenta = (f: number, cuenta: number[]) => {
  let i = 0;
  for (let k = 0; k < cuenta.length; k++) if (f >= cuenta[k]) i = k;
  return i;
};
const textoCuenta = (i: number) => `${CUENTA[i].anio}: ${n0(CUENTA[i].nacimientos)}`;

const Contador: React.FC<{ i: number; L: number; H: number; golpe?: number; color: string; rotulo?: number }> = ({ i, L, H, golpe = 1, color, rotulo = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0.33 * H, textAlign: "center" }}>
    <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.034 * L, color: GRIS, opacity: rotulo }}>Nacimientos registrados en la Argentina</div>
    <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.075 * L, color, marginTop: 0.02 * L }}>{CUENTA[i].anio}</div>
    <div style={{ fontFamily: ANTON, fontSize: 0.24 * L, lineHeight: 1, color, scale: String(golpe) }}>{n0(CUENTA[i].nacimientos)}</div>
  </div>
);
// el centro de la cifra grande del contador, para llevarla a su rótulo
const centroContador = (W: number, H: number, L: number) => ({ x: W / 2, y: 0.33 * H + 0.041 * L + 0.02 * L + 0.075 * L * 1.15 + 0.12 * L });

// 1. El contador, la pregunta y "cada vez menos"
const EscenaPregunta: Escena = ({ f, W, H, L, C, cuenta }) => {
  const k = interpolate(f, [C.menos, C.menos + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  // se va cuando la voz pasa a 2014: el contador sigue en la escena 2
  const salida = interpolate(f, [C.en2014, C.en2014 + 6], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const i = anioCuenta(f, cuenta);
  const golpe = interpolate(f, [cuenta[i], cuenta[i] + 3], [1.06, 1], clamp);
  const ultimo = i === CUENTA.length - 1;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - salida, translate: `0px ${-salida * 0.04 * H}px` }}>
        <Titular L={L} W={W} H={H} top={0.1 * H} tam={0.105}>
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
      </div>
      {/* el contador, visible desde el cuadro 0. Desde "2014" lo dibuja la escena 2, que lo lleva a su lugar */}
      {f < C.en2014 ? <Contador i={i} L={L} H={H} golpe={golpe} color={ultimo ? NARANJA_TEXTO : TINTA} /> : null}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - salida, translate: `${-salida * 0.3 * W}px ${salida * 0.1 * H}px` }}>
      {f >= C.menos ? (
        <Tira
          w={0.84 * W}
          h={0.13 * H}
          L={L}
          color="#fffdf5"
          semilla="menos"
          style={{
            left: 0.08 * W,
            top: 0.66 * H - (1 - k) * 0.25 * H,
            rotate: `${-4 - (1 - k) * 12}deg`,
            opacity: Math.min(1, k * 3),
          }}
        >
          <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 0.13 * L, color: TINTA }}>
            CADA VEZ&nbsp;<span style={{ color: DATINA.celesteFuerte }}>MENOS</span>
          </div>
        </Tira>
      ) : null}
      </div>
      {/* la portada ya muestra cifras: lleva su fuente, debajo del contador (el título todavía no está). Desde "2014"
          queda la de la escena 2, debajo de su título */}
      {f < C.en2014 ? (
        <Fuente W={W} H={H} L={L} arriba={0.565}>
          Fuente: {datos.fuente}
        </Fuente>
      ) : null}
    </>
  );
};

// 2. Los chicos: 2014 y 2024, y la baja
const EscenaFiguras: Escena = ({ f, W, H, L, C }) => {
  const total = Math.ceil(datos.pico / POR_FIGURA);
  const valor = interpolate(f, [C.n413, C.n413 + 20], [datos.pico / POR_FIGURA, datos.nUlt / POR_FIGURA], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const { columnas, tam, pasoX, pasoY, x0, y0 } = grillaChicos(W, H);
  // el contador de la escena 1 se achica y baja a su lugar, el rótulo de 2024 (a máquina, del tamaño del de 2014): la
  // cifra grande viaja hasta el rótulo y se funde en él
  const v = interpolate(f, [C.en2014, C.en2014 + VIAJE], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const rotulo = textoCuenta(CUENTA.length - 1);
  const tamRotulo = 0.045 * L;
  const anchoRotulo = rotulo.length * 0.6 * tamRotulo;
  const desdeC = centroContador(W, H, L);
  const hastaC = { x: W - x0 - anchoRotulo / 2, y: 0.3 * H + 0.6 * tamRotulo };
  const resalta = interpolate(f, [C.a2024, C.a2024 + 3, C.a2024 + 8], [1, 1.15, 1], clamp);
  return (
    <>
      {v < 1 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformOrigin: `${desdeC.x}px ${desdeC.y}px`,
            translate: `${(hastaC.x - desdeC.x) * v}px ${(hastaC.y - desdeC.y) * v}px`,
            scale: String(interpolate(v, [0, 1], [1, 0.22])),
            opacity: interpolate(v, [0.55, 0.9], [1, 0], clamp),
          }}
        >
          <Contador i={CUENTA.length - 1} L={L} H={H} color={NARANJA_TEXTO} rotulo={interpolate(v, [0, 0.3], [1, 0], clamp)} />
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          right: x0,
          top: 0.3 * H,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: tamRotulo,
          color: NARANJA_TEXTO,
          whiteSpace: "nowrap",
          scale: String(resalta),
          transformOrigin: "100% 50%",
          opacity: interpolate(v, [0.6, 0.9], [0, 1], clamp),
        }}
      >
        {rotulo}
      </div>
      {f >= C.eso ? (
        <Titular L={L} W={W} H={H} top={0.075 * H} tam={0.07}>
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
        <div style={{ position: "absolute", top: 0.14 * H, left: 0.07 * W }}>
          <Palabra f={f} desde={C.en2014 + 7} L={L}>
            <span style={{ fontFamily: ANTON, fontSize: 0.085 * L, color: TINTA }}>NACIMIENTOS REGISTRADOS</span>
          </Palabra>
        </div>
      )}
      <Maquina texto={T.antes} f={f} desde={C.a2014} tam={0.045 * L} style={{ left: x0, top: 0.3 * H }} />
      <div style={{ position: "absolute", left: x0, top: 0.345 * H, fontFamily: COURIER, fontSize: 0.03 * L, color: GRIS, opacity: llegada(f, C.n777, 4) }}>
        Cada chico: {n0(POR_FIGURA)} nacimientos
      </div>
      <Figuras f={f} total={total} valor={valor} columnas={columnas} tam={tam} pasoX={pasoX} pasoY={pasoY} x0={x0} y0={y0} entra={C.n777} H={H} />
      <Sello f={f} desde={C.p468} L={L} texto={variacion(datos.caida)} tam={0.15} style={{ right: 0.08 * W, top: 0.74 * H }} />
      <Fuente W={W} H={H} L={L} arriba={0.255}>
        Fuente: {datos.fuente}
      </Fuente>
    </>
  );
};

// 3. El mapa: la natalidad de cada jurisdicción en 2014, después en 2024, y Tierra del Fuego
// Escalones más juntos donde caen las tasas de cada año (de 7 a 12 en 2024, de 14 a 23 en 2014), para que dentro
// de un mismo año se vean las diferencias entre jurisdicciones
const TASAS = [6, 8, 10, 12, 15, 18, 21, 24];
// grises del papel a la tinta, con escalones más juntos abajo, donde caen las tasas de 2024 (opción A, elegida por el
// autor el 12/12/2026: todo en gris y en color solo lo que nombra la voz, Tierra del Fuego en sol)
const COLORES = ["#efede5", "#d2cfc4", "#b3afa3", "#958f83", "#7a7468", "#615c51", "#4a463d", "#34312b"];
const colorTasa = (t: number) => interpolateColors(t, TASAS, COLORES);

const geoMapa = (W: number, H: number) => {
  const proyeccion = geoTransverseMercator()
    .rotate([65, 0])
    .fitExtent(
      [
        [0.05 * W, 0.3 * H],
        [0.55 * W, 0.93 * H],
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
  return { camino, porCodigo, masBaja, orden, tdf, tx, ty };
};

const EscenaMapa: Escena = ({ f, W, H, L, C }) => {
  const { camino, porCodigo, masBaja, orden, tdf, tx, ty } = geoMapa(W, H);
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
      <Titular L={L} W={W} H={H} top={0.1 * H} tam={0.078}>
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
      <Maquina texto={T.unidad} f={f} desde={C.habitantes} ritmo={1.6} tam={0.03 * L} style={{ left: 0.07 * W, top: 0.255 * H }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <filter id="sombra-mapa" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy={0.005 * L} stdDeviation={0.004 * L} floodOpacity="0.25" />
          </filter>
          <clipPath id="zona-mapa">
            <rect x="0" y={0.285 * H} width={W} height={0.68 * H} />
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
            x2={interpolate(tarjeta, [0, 1], [tx + 0.04 * W, 0.56 * W], clamp)}
            y2={interpolate(tarjeta, [0, 1], [ty - 0.01 * H, 0.76 * H], clamp)}
            stroke={TINTA}
            strokeWidth={0.003 * L}
            strokeDasharray={`${0.01 * L} ${0.007 * L}`}
          />
        ) : null}
      </svg>
      {/* referencia: la escala de la natalidad y el año que se ve */}
      <div style={{ position: "absolute", left: 0.6 * W, top: 0.31 * H, width: 0.34 * W, opacity: referencia, translate: `0px ${(1 - referencia) * 0.02 * H}px` }}>
        <div style={{ fontFamily: ANTON, fontSize: 0.11 * L, lineHeight: 1, color: TINTA, scale: `1 ${vuelta}` }}>{anio}</div>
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
          w={0.4 * W}
          h={0.16 * H}
          L={L}
          color="#fffdf5"
          semilla="tdf"
          style={{ left: 0.56 * W, top: 0.67 * H, rotate: `${2 + (1 - tarjeta) * 8}deg`, opacity: Math.min(1, tarjeta * 3), scale: String(0.7 + 0.3 * tarjeta) }}
        >
          <div style={{ padding: `${0.03 * L}px ${0.035 * L}px`, color: TINTA }}>
            <div style={{ fontFamily: ANTON, fontSize: 0.05 * L }}>{masBaja.nombre.toUpperCase()}</div>
            <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.036 * L, marginTop: 0.01 * L }}>
              {aMaquina(`${datos.anioPico}: ${n1(masBaja.ini)}`, f, C.p663 + 2, 1.2)}
            </div>
            <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.036 * L, color: DATINA.celesteFuerte }}>
              {aMaquina(`${datos.anioUlt}: ${n1(masBaja.fin)}`, f, C.p663 + 10, 1.2)}
            </div>
            <div style={{ fontFamily: COURIER, fontSize: 0.026 * L, color: GRIS, marginTop: 0.006 * L }}>cada 1.000 habitantes</div>
          </div>
        </Tira>
      ) : null}
      <Sello f={f} desde={C.p663 + 6} L={L} texto={variacion(masBaja.variacion)} tam={0.11} style={{ left: 0.54 * W, top: 0.84 * H }} />
      <Fuente W={W} H={H} L={L} arriba={0.284}>
        Fuente: {datos.natalidadFuente}
      </Fuente>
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

const EscenaOcde: Escena = ({ f, W, H, L, C }) => {
  const x0 = 0.15 * W;
  const x1 = 0.66 * W;
  const yArriba = 0.36 * H;
  const yAbajo = 0.8 * H;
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
      <Titular L={L} W={W} H={H} top={0.1 * H} tam={0.078}>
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
      <div style={{ position: "absolute", left: 0.07 * W, top: 0.29 * H, fontFamily: COURIER, fontWeight: 700, fontSize: 0.03 * L, color: GRIS }}>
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
      <Sello f={f} desde={C.p157} L={L} texto={variacion(datos.ocdeCaida)} color={OCDE} tinta="#ffffff" tam={0.12} style={{ left: 0.52 * W, top: y(ultimo.ocde) - 0.17 * H }} />
      <Fuente W={W} H={H} L={L} arriba={0.265}>
        Fuentes: {datos.natalidadFuente} y, para la OCDE, Banco Mundial
      </Fuente>
    </>
  );
};

// 5. Las edades (guion "B", elegido por el autor el 12/12/2026 en lugar de las madres menores de 20, que quedaban sin
// contexto, y sin "madre" desde el 13/12/2026): primero cuánto bajaron los nacimientos en cada grupo de edad, más cuanto
// más baja la edad,
// y después las mismas barras pasan a los nacimientos de 2014 y de 2024, con el grupo que tenía más cada año.
const EDADES = datos.edades;
const mayorEdad = (clave: "ini" | "fin") => EDADES.reduce((a, e) => (e[clave] > a[clave] ? e : a));
const [MAYOR_INI, MAYOR_FIN] = [mayorEdad("ini"), mayorEdad("fin")];
const MAX_VARIACION = Math.max(...EDADES.map((e) => Math.abs(e.variacion)));
const MAX_NACIMIENTOS = Math.max(...EDADES.map((e) => Math.max(e.ini, e.fin)));
const GRIS_BARRA = "#a29e92";

const EscenaEdades: Escena = ({ f, W, H, L, C }) => {
  // de la variación a los nacimientos de 2014, y de ahí a los de 2024
  // pasa a 2014 apenas termina "¿A qué edad": la pregunta nueva no queda sobre el gráfico de antes
  const a2014 = interpolate(f, [C.edadA + 4, C.edadA + 14], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const a2024 = interpolate(f, [C.edad2024, C.edad2024 + 10], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  // las dos preguntas: la segunda reemplaza a la primera cuando la voz dice "¿A qué edad"
  const sale1 = interpolate(f, [C.edadA, C.edadA + 4], [1, 0], clamp);
  // la cifra más larga ("192.415") termina antes de la zona segura de la derecha
  const x0 = 0.29 * W;
  const largo = 0.4 * W;
  const y0 = 0.31 * H;
  const paso = 0.085 * H;
  const alto = 0.042 * H;
  const anio = f >= C.edad2024 + 5 ? datos.anioUlt : datos.anioPico;
  const vuelta = interpolate(f, [C.edad2024, C.edad2024 + 5, C.edad2024 + 10], [1, 0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const segunda = f >= C.edadA + 4;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: sale1 }}>
        <Titular L={L} W={W} H={H} top={0.1 * H} tam={0.072}>
          <Palabra f={f} desde={C.edades} L={L}>
            ¿En qué edades
          </Palabra>{" "}
          <Palabra f={f} desde={C.bajoMas} L={L}>
            <Marcado f={f} desde={C.bajoMas} L={L}>
              bajó más?
            </Marcado>
          </Palabra>
        </Titular>
      </div>
      {f >= C.edadA ? (
        <Titular L={L} W={W} H={H} top={0.1 * H} tam={0.072}>
          <Palabra f={f} desde={C.edadA} L={L}>
            ¿A qué edad
          </Palabra>{" "}
          <Palabra f={f} desde={C.tienen} L={L}>
            se tienen
          </Palabra>{" "}
          <Palabra f={f} desde={C.hijos} L={L}>
            <Marcado f={f} desde={C.hijos} L={L}>
              hijos hoy?
            </Marcado>
          </Palabra>
        </Titular>
      ) : null}
      <Fuente W={W} H={H} L={L} arriba={0.2}>
        Fuente: {datos.fuente}
      </Fuente>
      <div style={{ position: "absolute", left: 0.07 * W, top: 0.24 * H, width: 0.86 * W, fontFamily: COURIER, fontWeight: 700, fontSize: 0.03 * L, lineHeight: 1.3, color: GRIS, opacity: llegada(f, C.edades + 4, 4) }}>
        {segunda
          ? "Nacidos vivos registrados según la edad al tener un hijo"
          : `Variación de los nacidos vivos registrados según la edad al tener un hijo, ${datos.anioPico} a ${datos.anioUlt}`}
      </div>
      {EDADES.map((e, i) => {
        const crece = interpolate(f, [C.todas + i * 3, C.todas + i * 3 + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        const porVariacion = (Math.abs(e.variacion) / MAX_VARIACION) * largo;
        const en2014 = (e.ini / MAX_NACIMIENTOS) * largo;
        const en2024 = (e.fin / MAX_NACIMIENTOS) * largo;
        const ancho = crece * (porVariacion + (en2014 - porVariacion) * a2014 + (en2024 - en2014) * a2024);
        // en color, lo que nombra la voz (opción A): las menores de 20 desde "joven" y hasta el final, y el grupo con más nacimientos de cada año
        const joven = i === 0 ? interpolate(f, [C.joven, C.joven + 4], [0, 1], clamp) : 0;
        const mayor14 = e === MAYOR_INI ? interpolate(f, [C.de20, C.de20 + 4], [0, 1], clamp) * (1 - a2024) : 0;
        const mayor24 = e === MAYOR_FIN ? interpolate(f, [C.de25, C.de25 + 4], [0, 1], clamp) : 0;
        let color = interpolateColors(joven, [0, 1], [GRIS_BARRA, NARANJA]);
        color = interpolateColors(Math.max(mayor14, mayor24), [0, 1], [color, DATINA.sol]);
        // la cifra cambia a mitad de cada paso, sin verse mientras la barra se mueve
        const fase = a2024 > 0 ? a2024 : a2014;
        const cifra = a2024 >= 0.5 ? n0(e.fin) : a2014 >= 0.5 ? n0(e.ini) : variacion(e.variacion);
        const verCifra = (fase > 0 && fase < 1 ? Math.abs(fase - 0.5) * 2 : 1) * llegada(f, C.todas + i * 3 + 6, 4);
        const y = y0 + i * paso;
        return (
          <React.Fragment key={e.nombre}>
            <div style={{ position: "absolute", left: 0.07 * W, top: y, width: 0.24 * W, height: alto, display: "flex", alignItems: "center", whiteSpace: "nowrap", fontFamily: COURIER, fontWeight: 700, fontSize: 0.031 * L, color: TINTA, opacity: llegada(f, C.edades + 6 + i * 2, 4) }}>
              {e.nombre}
            </div>
            <div style={{ position: "absolute", left: x0, top: y, width: ancho, height: alto, background: color }} />
            <div style={{ position: "absolute", left: x0 + ancho + 0.015 * W, top: y, height: alto, display: "flex", alignItems: "center", fontFamily: COURIER, fontWeight: 700, fontSize: 0.036 * L, color: TINTA, opacity: verCifra, whiteSpace: "nowrap" }}>
              {cifra}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 0.07 * W, top: 0.04 * L + y0 + 5 * paso + alto, width: 0.86 * W, fontFamily: COURIER, fontSize: 0.026 * L, color: GRIS, opacity: llegada(f, C.todas + 20, 4) }}>
        Sin edad registrada: {n0(datos.sinEdad.ini)} en {datos.anioPico} y {n0(datos.sinEdad.fin)} en {datos.anioUlt}
      </div>
      {segunda ? (
        <div style={{ position: "absolute", right: 0.13 * W, top: 0.63 * H, fontFamily: ANTON, fontSize: 0.12 * L, lineHeight: 1, color: TINTA, opacity: a2014, scale: `1 ${vuelta}` }}>
          {anio}
        </div>
      ) : null}
    </>
  );
};

const LISTA: Escena[] = [EscenaPregunta, EscenaFiguras, EscenaMapa, EscenaOcde, EscenaEdades];

// Cómo entra cada escena (pedido del autor del 12/12/2026, "transiciones que siguen", como en las referencias de Vox):
// 1 → 2, el contador baja a su lugar sobre el mismo papel; 2 → 3, la cámara entra en el último chico y sale en el mapa;
// 3 → 4, sigue entrando por Tierra del Fuego hasta la OCDE; 4 → 5, el papel se parte en dos y deja ver las edades.
type Paso = { tipo: "continua" | "zoom" | "partido"; cuadros: number };
const PASOS: Record<number, Paso> = {
  1: { tipo: "continua", cuadros: VIAJE },
  2: { tipo: "zoom", cuadros: 12 },
  3: { tipo: "zoom", cuadros: 12 },
  4: { tipo: "partido", cuadros: 14 },
};
const ACERCA_ESCENA = 0.03;

// El contenido de una escena, con la cámara que se acerca apenas (3%) hasta que termina su transición de salida. La
// escena 1 queda quieta: el contador sigue en la escena 2 y no puede saltar.
const Contenido: React.FC<{ n: number; f: number; W: number; H: number; L: number; armado: Armado }> = ({ n, f, W, H, L, armado }) => {
  const Escena = LISTA[n];
  const desde = armado.escenas[n];
  const hasta = (armado.escenas[n + 1] ?? armado.C.datina) + (PASOS[n + 1]?.cuadros ?? TRANSICION);
  return (
    <CamaraEditorial acercamiento={n === 0 ? { modo: "quieta" } : { modo: "escena", desde, hasta, acercamiento: ACERCA_ESCENA }}>
      <Escena f={f} W={W} H={H} L={L} C={armado.C} cuenta={armado.cuenta} />
    </CamaraEditorial>
  );
};

// Una hoja de papel con su escena. El papel queda quieto: solo se mueve la escena.
const Hoja: React.FC<{ n: number; f: number; W: number; H: number; L: number; armado: Armado }> = (props) => (
  <AbsoluteFill>
    <Papel />
    <Cuadricula W={props.W} H={props.H} />
    <Contenido {...props} />
  </AbsoluteFill>
);

// El punto de la escena que sale por el que entra la cámara, ya con el 3% que se acercó la escena
const focoDeSalida = (n: number, W: number, H: number) => {
  const p = n === 1 ? grillaChicos(W, H).ultimo : (({ tx, ty }) => ({ x: tx, y: ty }))(geoMapa(W, H));
  return { x: W / 2 + (p.x - W / 2) * (1 + ACERCA_ESCENA), y: H / 2 + (p.y - H / 2) * (1 + ACERCA_ESCENA) };
};

// El borde rasgado de las dos mitades del papel que se parte
const mitad = (arriba: boolean) => {
  const pts: string[] = arriba ? ["0% 0%", "100% 0%"] : ["0% 100%", "100% 100%"];
  // de derecha a izquierda en las dos: si no, el polígono de abajo se cruza consigo mismo
  for (let i = 40; i >= 0; i--) {
    pts.push(`${(i * 2.5).toFixed(2)}% ${(50 + (random(`partido-${i}`) - 0.5) * 3).toFixed(2)}%`);
  }
  return `polygon(${pts.join(", ")})`;
};

const Transicion: React.FC<{ n: number; f: number; W: number; H: number; L: number; armado: Armado }> = ({ n, f, W, H, L, armado }) => {
  const props = { f, W, H, L, armado };
  const paso = PASOS[n];
  const desde = armado.escenas[n];
  const p = paso ? interpolate(f, [desde, desde + paso.cuadros], [0, 1], clamp) : 1;
  if (!paso || p >= 1) return <Hoja n={n} {...props} />;
  if (paso.tipo === "continua") {
    // las dos escenas sobre el mismo papel: la 1 se va sola y el contador viaja dentro de la 2
    return (
      <AbsoluteFill>
        <Papel />
        <Cuadricula W={W} H={H} />
        <Contenido n={n - 1} {...props} />
        <Contenido n={n} {...props} />
      </AbsoluteFill>
    );
  }
  if (paso.tipo === "zoom") {
    const { x, y } = focoDeSalida(n - 1, W, H);
    const entra = Easing.in(Easing.cubic)(p);
    return (
      <AbsoluteFill>
        <Papel />
        <Cuadricula W={W} H={H} />
        <AbsoluteFill style={{ transformOrigin: `${x}px ${y}px`, scale: String(1 + 7 * entra), opacity: interpolate(p, [0.45, 0.8], [1, 0], clamp) }}>
          <Contenido n={n - 1} {...props} />
        </AbsoluteFill>
        <AbsoluteFill style={{ scale: String(interpolate(p, [0.4, 1], [0.86, 1], { ...clamp, easing: Easing.out(Easing.cubic) })), opacity: interpolate(p, [0.45, 0.85], [0, 1], clamp) }}>
          <Contenido n={n} {...props} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  // partido: la hoja de antes se rasga por el medio y cada mitad sale para su lado
  const k = Easing.inOut(Easing.cubic)(p);
  const sombra = `drop-shadow(0 0 ${0.015 * L}px rgba(0,0,0,0.3))`;
  return (
    <AbsoluteFill>
      <Hoja n={n} {...props} />
      {[true, false].map((arriba) => (
        <AbsoluteFill key={String(arriba)} style={{ filter: sombra, translate: `0px ${(arriba ? -1 : 1) * k * 0.62 * H}px` }}>
          <AbsoluteFill style={{ clipPath: mitad(arriba) }}>
            <Hoja n={n - 1} {...props} />
          </AbsoluteFill>
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};

// mostrarSubtitulos y musica, apagados de entrada (motor v2, prompt B, decisiones del autor del 11/12/2026)
// marcas: la escribe calculateMetadata en Root.tsx para la inspección, y el video no la usa
export const Natalidad40: React.FC<{ voz: string; mostrarSubtitulos?: boolean; musica?: IdMusica | null; marcas?: Marcas }> = ({
  voz,
  mostrarSubtitulos = false,
  musica = null,
}) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H, durationInFrames } = useVideoConfig();
  const L = Math.min(W, H);
  const f = enPoses(frame, fps);
  const armado = ARMADOS[voz];
  const { C, escenas, efectos, subtitulos, tramosVoz, himnoDesde } = armado;
  const pieza = musica ? MUSICAS[musica] : null;
  let n = 0;
  for (let i = 0; i < escenas.length; i++) if (frame >= escenas[i]) n = i;
  const finVoz = duracionVoz(armado.voz.palabras);
  return (
    <AbsoluteFill>
      <Transicion n={n} f={f} W={W} H={H} L={L} armado={armado} />
      <FirmaDatina />
      {/* debajo del cierre, que los tapa: el lema ya está escrito ahí */}
      <Subtitulos bloques={subtitulos} mostrar={mostrarSubtitulos} />
      <Sequence from={C.datina} durationInFrames={durationInFrames - C.datina} layout="none">
        <AbsoluteFill>
          {/* sin créditos en el video (decisión del autor del 12/12/2026): los de la música van en la descripción de la
              publicación (guiones/natalidad-40s-descripcion.md) */}
          <CierreSol velocidad={VELOCIDAD_CIERRE} />
          {armado.voz.credito ? (
            // solo la voz sintética descartada, cuya licencia (CC BY-SA) pide nombrarla en el video
            <div
              style={{
                position: "absolute",
                ...cajaFuente(W, H, { abajo: 0.035, lado: 0.06 }),
                textAlign: "center",
                fontFamily: COURIER,
                fontSize: 0.02 * L,
                lineHeight: 1.4,
                color: "rgba(255,255,255,0.85)",
                opacity: interpolate(frame, [C.datina + 60, C.datina + 70], [0, 1], clamp),
              }}
            >
              {armado.voz.credito}
            </div>
          ) : null}
        </AbsoluteFill>
      </Sequence>
      <Audio src={staticFile(armado.voz.archivo)} volume={armado.voz.volumen} />
      {pieza ? (
        // un décimo del volumen de la voz, más baja mientras habla y apagada cuando entra el Himno
        <Audio
          src={staticFile(pieza.archivo)}
          volume={(c) => armado.voz.volumen * volumenMusica((c / fps) * 1000, { tramos: tramosVoz, apagarEnMs: ((himnoDesde ?? durationInFrames) / fps) * 1000 })}
        />
      ) : null}
      {efectos.map((e, i) => (
        <Sequence key={i} from={e.desde} layout="none">
          <Audio src={staticFile(`sonidos/${e.archivo}.wav`)} volume={e.volumen} />
        </Sequence>
      ))}
      {HIMNO && himnoDesde !== null ? (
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
