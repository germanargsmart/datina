// Reel de quién le compra a la Argentina: "¿Quién nos compra y qué se lleva?" (19 de diciembre de 2026). Va en pareja con
// ../exportaciones-reel ("¿Qué vendemos los argentinos al mundo?"), con otro dibujo: el autor los pidió distintos. Guion:
// guiones/compradores-incognita-voz.md.
//
// Una sola imagen: un globo que gira sin cortes. Sale de la Argentina, pasa por China, los Estados Unidos y Suiza y vuelve
// al vecino, Brasil. La silueta de cada país se llena con lo que más compró, hasta la parte que eso pesó en su compra: la
// mitad de China son vainas de soja. Cierra con los cinco mayores compradores, donde Suiza no está.
//
// La voz grave se grabó el 19/12/2026: los momentos salen de sus palabras, con las pausas del guion (scripts/pausar-voz.py).
import React from "react";
import { AbsoluteFill, interpolate, interpolateColors } from "remotion";
import { geoDistance } from "d3-geo";
import type { IdMusica } from "../../estilo/musicas";
import { pct } from "../../estilo/textos";
import datos from "../../datos/compradores-incognita.json";
import tiempos from "../../datos/compradores-incognita-40s-grave-palabras-final.json";
import guion from "../../datos/compradores-incognita-voz.json";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { camara as whoosh, dato, Firma, Fuente, Hoja, Lienzo, Panel, Sobrelinea, tic, TituloConVoz, TituloPortada, Trama } from "../comercio/piezas";
import { CierrePregunta, CierreReel, clamp, duracionReel, ENTRA_PEDIDO, Entra, entre, golpe, letra, REEL, sale, SonidoReel, suave, tramo, useReel } from "../pbi-reels/sistema";
import { type Camara, cargar, Cargado, CENTRO_X, Globo, proyectar, Silueta } from "./globo";

const VOZ: { archivo: string | null; palabras: VozEditada } = { archivo: "voz/compradores-incognita-40s-grave-final.wav", palabras: tiempos as VozEditada };

const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => x.id === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
if (!fraseDe("china").includes(`En ${datos.anio}, China`) || datos.mayores[0].nombre !== "Brasil" || datos.mayores.some((p) => p.nombre === datos.suiza.nombre))
  throw new Error("La voz del reel de los compradores dice otra cosa que los datos: node scripts/guion-voz-compradores-incognita.mjs");

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/compradores-incognita-voz.md");
const M = {
  en: cue("china", "En"),
  china: cue("china", "China"),
  soja: cue("china", "soja"),
  estados: cue("eeuu", "Estados"),
  petroleo: cue("eeuu", "petróleo"),
  suiza: cue("suiza", "Suiza"),
  oro: cue("suiza", "oro"),
  pero: cue("brasil", "Pero"),
  brasil: cue("brasil", "Brasil"),
  yLo: cue("falta", "Y"),
  autos: cue("respuesta", "Autos"),
  entonces: cue("significa", "Entonces"),
  fabrica: cue("significa", "fábrica"),
  pregunta: cue("comentarios", "Vos"),
  leemos: cue("leemos", "Te"),
  datina: cue("datina", "Datina"),
};
const VIAJE = { china: [M.en - 8, M.china + 6], eeuu: [M.estados - 10, M.estados + 15], suiza: [M.suiza - 14, M.suiza + 12], brasil: [M.pero - 4, M.brasil + 4] } as const;
const CORTE_FIN = M.entonces - 6;
const CORTE_CIERRE = M.pregunta - 8;
const OUTRO = M.datina;
const LLENA = 18; // cuadros que tarda una silueta en llenarse
enOrden([VIAJE.china[0], M.china, M.soja, VIAJE.eeuu[0], M.estados, M.petroleo, VIAJE.suiza[0], M.suiza, M.oro, VIAJE.brasil[0], M.brasil, M.yLo, M.autos, CORTE_FIN, M.fabrica, CORTE_CIERRE, M.leemos, OUTRO]);
const SE_VE: [string, number, number][] = [
  ["China", M.soja + 6, VIAJE.eeuu[0]],
  ["Estados Unidos", M.petroleo + 6, VIAJE.suiza[0]],
  ["Suiza", M.oro + 6, VIAJE.brasil[0]],
  ["Brasil", M.brasil + 8, M.yLo],
  ["Lo que se lleva Brasil", M.autos + 8, CORTE_FIN],
  ["La conclusión", M.fabrica + 5, CORTE_CIERRE],
];
for (const [nombre, desde, hasta] of SE_VE) if (hasta - desde < 36) throw new Error(`${nombre}: no se ve entera 1,2 s antes de irse (${hasta - desde} cuadros)`);
if (OUTRO - (M.leemos + ENTRA_PEDIDO) < 12) throw new Error("El pedido de comentarios se corta con el sol");

export const DURACION_REEL_COMPRADORES = duracionReel(VOZ.palabras, OUTRO);
export const marcasReelCompradores: Marcas = {
  escenas: [0, VIAJE.china[0], M.soja, VIAJE.eeuu[0], M.petroleo, VIAJE.suiza[0], M.oro, VIAJE.brasil[0], M.brasil, M.yLo, M.autos, CORTE_FIN, CORTE_CIERRE],
  cierre: OUTRO,
};

// ─── El viaje de la cámara ──────────────────────────────────────────────────────────────────────────────────────
// `lon` sigue de largo al cruzar el Pacífico (de 104 a 263,5, que es −96,5) para no volver por donde vino
const BANDA = 690; // hasta dónde llega el texto
const CY = 1135;
type Parada = { camara: Camara; fondo: string; agua: string; tierra: string };
const PARADAS: Record<"inicio" | "china" | "eeuu" | "suiza" | "brasil", Parada> = {
  inicio: { camara: { lon: -58, lat: -16, r: 420, cy: 1125 }, fondo: REEL.azul, agua: REEL.celeste, tierra: REEL.papel },
  china: { camara: { lon: 104, lat: 36, r: 1040, cy: CY }, fondo: REEL.sol, agua: REEL.sol, tierra: REEL.papel },
  eeuu: { camara: { lon: 263.5, lat: 38.5, r: 1130, cy: CY }, fondo: REEL.celeste, agua: REEL.celeste, tierra: REEL.celesteSuave },
  suiza: { camara: { lon: 368.2, lat: 46.8, r: 16000, cy: CY }, fondo: REEL.azul, agua: REEL.azul, tierra: REEL.celeste },
  brasil: { camara: { lon: 299.5, lat: -18, r: 880, cy: CY }, fondo: REEL.celesteSuave, agua: REEL.celesteSuave, tierra: REEL.papel },
};
const TRAMOS = [
  { de: "inicio", a: "china", hunde: 0.2 },
  { de: "china", a: "eeuu", hunde: 0.55 },
  { de: "eeuu", a: "suiza", hunde: 0 },
  { de: "suiza", a: "brasil", hunde: 0 },
] as const;
const camaraEn = (f: number) => {
  let i = 0;
  while (i < TRAMOS.length - 1 && f >= VIAJE[TRAMOS[i + 1].a][0]) i++;
  const { de, a, hunde } = TRAMOS[i];
  const p = PARADAS[de].camara;
  const q = PARADAS[a].camara;
  const k = interpolate(f, [...VIAJE[a]], [0, 1], clamp);
  // al acercarse mucho, primero gira y después baja. Al alejarse, al revés
  const razon = Math.log(q.r / p.r);
  const [g0, g1, z0, z1] = razon > 1.5 ? [0, 0.72, 0.3, 1] : razon < -1.5 ? [0.3, 1, 0, 0.7] : [0, 1, 0, 1];
  const gira = suave(interpolate(k, [g0, g1], [0, 1], clamp));
  const acerca = suave(interpolate(k, [z0, z1], [0, 1], clamp));
  // en la portada gira despacio
  const deriva = i === 0 ? (1 - gira) * interpolate(f, [0, VIAJE.china[0]], [-16, 0], clamp) : 0;
  const camara: Camara = {
    lon: entre(p.lon, q.lon, gira) + deriva,
    lat: entre(p.lat, q.lat, gira),
    r: Math.exp(entre(Math.log(p.r), Math.log(q.r), acerca) - hunde * Math.sin(k * Math.PI)),
    cy: entre(p.cy, q.cy, acerca),
  };
  const color = (c: "fondo" | "agua" | "tierra") => interpolateColors(k, [0.25, 0.75], [PARADAS[de][c], PARADAS[a][c]]);
  return { camara, fondo: color("fondo"), agua: color("agua"), tierra: color("tierra"), llego: a, k };
};
const ISO = { china: "156", eeuu: "840", suiza: "756", brasil: "076" } as const;
const CARGA = {
  china: cargar(ISO.china, PARADAS.china.camara, datos.china.pct, "soja", 72),
  eeuu: cargar(ISO.eeuu, PARADAS.eeuu.camara, datos.eeuu.pct, "barril", 70),
  suiza: cargar(ISO.suiza, PARADAS.suiza.camara, datos.suiza.pct, "lingote", 69),
  brasil: cargar(ISO.brasil, PARADAS.brasil.camara, datos.brasil.pct, "camioneta", 62),
};

// ─── Los textos de arriba ───────────────────────────────────────────────────────────────────────────────────────
const Ficha: React.FC<{ f: number; nombre: string; desde: number; cifra: number; hasta: number; valor: number; producto: string; color: string }> = ({ f, nombre, desde, cifra, hasta, valor, producto, color }) => {
  const { u, izq, ancho } = useReel();
  if (f < desde || f >= hasta) return null;
  const k = tramo(f, cifra, 10, golpe);
  return (
    <div style={{ position: "absolute", left: izq, top: 326 * u, width: ancho }}>
      <Entra f={f} desde={desde} duracion={8} sube={18 * u}>
        <div style={{ ...letra(120 * u, 900, 74), color, lineHeight: 0.98, whiteSpace: "nowrap" }}>{nombre}</div>
      </Entra>
      {f >= cifra ? (
        <div style={{ display: "flex", alignItems: "center", gap: 26 * u, marginTop: 16 * u, opacity: tramo(f, cifra, 4), scale: String(entre(0.7, 1, k)), transformOrigin: "0% 60%" }}>
          <span style={{ ...letra(168 * u, 1000, 70), color, lineHeight: 0.92, letterSpacing: "-0.015em", whiteSpace: "nowrap" }}>{pct(valor)}</span>
          <span style={{ ...letra(40 * u, 800, 80), color, lineHeight: 1.08, whiteSpace: "nowrap" }}>
            <div>de lo que compró:</div>
            {enRenglones(producto).map((x) => (
              <div key={x}>{x}</div>
            ))}
          </span>
        </div>
      ) : null}
    </div>
  );
};
// Un producto largo, en dos renglones de largo parecido
const enRenglones = (texto: string) => {
  const p = texto.toLowerCase().split(" ");
  if (texto.length < 22) return [p.join(" ")];
  let corte = 1;
  while (p.slice(0, corte + 1).join(" ").length <= texto.length / 2 + 1) corte++;
  return [p.slice(0, corte).join(" "), p.slice(corte).join(" ")];
};
const TITULO_BRASIL = "Nadie nos compra tanto como Brasil".split(" ").map((texto) => ({ texto, desde: cue("brasil", texto.toLowerCase()) - 2, resalte: texto === "Brasil" }));
const RESALTA = new Set(["un", "vecino"]);
const TITULO_FIN = guion.conclusion.split(" ").map((texto) => {
  const limpio = texto.toLowerCase().replace(/[,.]/g, "");
  return { texto, desde: cue("significa", limpio) - 2, resalte: RESALTA.has(limpio) };
});

// ─── La portada ─────────────────────────────────────────────────────────────────────────────────────────────────
const RENGLONES = [{ texto: "¿Quién" }, { texto: "nos compra", resalte: true }, { texto: "y qué se lleva?" }];
if (RENGLONES.map((x) => x.texto).join(" ") !== guion.titulo) throw new Error("La portada no dice el título del guion");
// Los "?" de otros países, que aparecen de a uno. Son lugares del mapa, no una lista de compradores
const DUDAS: [number, number][] = [
  [-100, 40],
  [-54, -8],
  [-3, 40],
  [24, -29],
  [-75, -10],
  [10, 12],
  [-102, 22],
];
const Dudas: React.FC<{ f: number; camara: Camara }> = ({ f, camara }) => {
  const proyeccion = proyectar(camara);
  const seVan = 1 - tramo(f, VIAJE.china[0], 6);
  return (
    <g>
      {DUDAS.map(([lon, lat], i) => {
        const lejos = geoDistance([lon, lat], [camara.lon, camara.lat]);
        const p = proyeccion([lon, lat]);
        const k = tramo(f, -20 + i * 8, 8, golpe) * interpolate(lejos, [1.2, 1.4], [1, 0], clamp) * seVan;
        if (!p || k <= 0) return null;
        return (
          <g key={i} transform={`translate(${p[0]} ${p[1] - 58 * k + 4 * Math.sin(f / 9 + i)}) scale(${k})`}>
            <path d="M0 58 L-18 30 A40 40 0 1 1 18 30 Z" fill={REEL.sol} stroke={REEL.tinta} strokeWidth={6} strokeLinejoin="round" />
            <text x={0} y={17} textAnchor="middle" style={{ ...letra(60, 1000, 80), fill: REEL.tinta }}>
              ?
            </text>
          </g>
        );
      })}
    </g>
  );
};

// Los nombres de los dos vecinos en el mapa
const EnMapa: React.FC<{ f: number; desde: number; lon: number; lat: number; color: string; tamano: number; children: React.ReactNode }> = ({ f, desde, lon, lat, color, tamano, children }) => {
  const { u } = useReel();
  const p = proyectar(PARADAS.brasil.camara)([lon, lat]);
  if (!p) return null;
  return <div style={{ position: "absolute", left: p[0] * u, top: p[1] * u, translate: "-50% -50%", ...letra(tamano * u, 850, 80), color, opacity: tramo(f, desde, 7), whiteSpace: "nowrap" }}>{children}</div>;
};

// ─── El final: los cinco que más compran ────────────────────────────────────────────────────────────────────────
const ISO_DE: Record<string, string> = { Brasil: ISO.brasil, China: ISO.china, "Estados Unidos": ISO.eeuu, Chile: "152", India: "356" };
const Lista: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, ancho } = useReel();
  const tope = datos.mayores[0].parte;
  return (
    <>
      <div style={{ position: "absolute", left: izq, top: 660 * u, width: ancho, whiteSpace: "nowrap", lineHeight: 1.12, ...letra(33 * u, 750, 83), opacity: tramo(f, CORTE_FIN + 4, 8) }}>
        Los que más compraron en {datos.anio}, en % de lo exportado,
        <br />
        entre los países informados
      </div>
      {datos.mayores.map((p, i) => {
        const desde = CORTE_FIN + 6 + i * 4;
        const k = tramo(f, desde + 3, 14, sale);
        const id = ISO_DE[p.nombre];
        if (!id) throw new Error(`Falta la silueta de ${p.nombre}`);
        return (
          <div key={p.nombre} style={{ position: "absolute", left: izq, top: (762 + i * 152) * u, width: ancho, display: "flex", alignItems: "center", gap: 26 * u, opacity: tramo(f, desde, 6) }}>
            <Silueta id={id} lado={104 * u} color={i ? REEL.azul : REEL.tinta} />
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 14 * u, whiteSpace: "nowrap" }}>
                <span style={{ ...letra(46 * u, 900, 80) }}>{p.nombre}</span>
                <span style={{ ...letra(34 * u, 600, 88), color: REEL.grafito }}>{p.producto}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 * u, marginTop: 6 * u }}>
                <div style={{ width: (p.parte / tope) * 560 * k * u, height: 42 * u, backgroundColor: i ? REEL.celeste : REEL.sol, border: `${4 * u}px solid ${REEL.tinta}`, borderRadius: 6 * u, boxSizing: "border-box" }} />
                <span style={{ ...letra(44 * u, 900, 80), opacity: tramo(f, desde + 10, 6) }}>{pct(p.parte)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};

const Escena: React.FC = () => {
  const { f, frame, u, izq, ancho } = useReel();
  const vista = camaraEn(f);
  const { llego } = vista;
  const quieta = vista.k >= 1;
  const oscura = f < (VIAJE.china[0] + VIAJE.china[1]) / 2 || (f >= (VIAJE.suiza[0] + VIAJE.suiza[1]) / 2 && f < (VIAJE.brasil[0] + VIAJE.brasil[1]) / 2 - 6);
  const tinta = oscura ? REEL.papel : REEL.tinta;
  const medio = proyectar(PARADAS.brasil.camara)([-53, -11]) ?? [CENTRO_X, CY];
  const duda = tramo(f, M.yLo, 9, golpe) * (1 - tramo(f, M.autos - 4, 5));
  return (
    <AbsoluteFill style={{ backgroundColor: vista.fondo }}>
      {frame < CORTE_FIN + 10 ? (
        <>
          <Trama />
          <Lienzo>
            <Globo camara={vista.camara} agua={vista.agua} tierra={vista.tierra} elegido={ISO[llego]} k={interpolate(vista.k, [0.6, 0.95], [0, 1], clamp)} />
            {f < VIAJE.china[0] + 8 ? <Dudas f={f} camara={vista.camara} /> : null}
            {quieta && llego === "china" ? <Cargado carga={CARGA.china} f={f} desde={M.soja - 2} dura={LLENA} /> : null}
            {quieta && llego === "eeuu" ? <Cargado carga={CARGA.eeuu} f={f} desde={M.petroleo - 2} dura={LLENA} /> : null}
            {quieta && llego === "suiza" ? <Cargado carga={CARGA.suiza} f={f} desde={M.oro - 2} dura={LLENA} /> : null}
            {quieta && llego === "brasil" ? <Cargado carga={CARGA.brasil} f={f} desde={M.autos - 2} dura={LLENA - 4} /> : null}
            {duda > 0 ? (
              <g transform={`translate(${medio[0]} ${medio[1]}) scale(${duda})`}>
                <circle r={120} fill={REEL.sol} stroke={REEL.papel} strokeWidth={10} />
                <text x={0} y={74} textAnchor="middle" style={{ ...letra(210, 1000, 80), fill: REEL.tinta }}>
                  ?
                </text>
              </g>
            ) : null}
          </Lienzo>
          {/* la franja del texto, del color del mar, con su borde: aparece cuando la cámara baja a China */}
          {f >= VIAJE.china[0] + 6 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: entre(0, BANDA, tramo(f, VIAJE.china[0] + 6, 16, suave)) * u, backgroundColor: vista.fondo, borderBottom: `${8 * u}px solid ${REEL.tinta}`, boxSizing: "border-box" }} />
          ) : null}
          {f < VIAJE.china[0] + 4 ? <TituloPortada renglones={RENGLONES} /> : null}
          {f >= M.china - 6 && f < VIAJE.brasil[0] ? (
            <Sobrelinea f={f} desde={M.china - 6} color={tinta}>
              Lo que más compró cada uno en {datos.anio}
            </Sobrelinea>
          ) : null}
          <Ficha f={f} nombre={datos.china.nombre} desde={M.china - 2} cifra={M.soja - 2} hasta={VIAJE.eeuu[0] + 2} valor={datos.china.pct} producto={datos.china.producto} color={REEL.tinta} />
          <Ficha f={f} nombre={datos.eeuu.nombre} desde={M.estados} cifra={M.petroleo - 2} hasta={VIAJE.suiza[0] + 2} valor={datos.eeuu.pct} producto={datos.eeuu.producto} color={REEL.tinta} />
          <Ficha f={f} nombre={datos.suiza.nombre} desde={M.suiza} cifra={M.oro - 2} hasta={VIAJE.brasil[0] + 2} valor={datos.suiza.pct} producto={datos.suiza.producto} color={REEL.papel} />
          {f >= M.pero && f < M.yLo - 2 ? (
            <>
              <TituloConVoz f={f} palabras={TITULO_BRASIL} tamano={100} color={tinta} top={300} />
              {f >= M.brasil + 2 ? (
                <Entra f={f} desde={M.brasil + 2} duracion={8} sube={14 * u} style={{ position: "absolute", left: izq, top: 524 * u, width: ancho }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 22 * u }}>
                    <span style={{ ...letra(116 * u, 1000, 72), lineHeight: 0.92, whiteSpace: "nowrap" }}>{pct(datos.brasil.parte)}</span>
                    <span style={{ ...letra(34 * u, 750, 86), lineHeight: 1.1, whiteSpace: "nowrap" }}>
                      de lo exportado en {datos.anio}.
                      <br />
                      Es el primero desde {datos.desde},
                      <br />
                      entre los países informados
                    </span>
                  </div>
                </Entra>
              ) : null}
            </>
          ) : null}
          {f >= M.yLo - 2 ? (
            <Sobrelinea f={f} desde={M.yLo - 2}>
              Lo que más compró en {datos.anio}
            </Sobrelinea>
          ) : null}
          <Ficha f={f} nombre={datos.brasil.nombre} desde={M.yLo - 2} cifra={M.autos - 2} hasta={CORTE_FIN + 10} valor={datos.brasil.pct} producto={datos.brasil.producto} color={REEL.tinta} />
          {quieta && llego === "brasil" ? (
            <>
              {f < M.yLo ? (
                <EnMapa f={f} desde={M.brasil + 4} lon={-53} lat={-11} color={REEL.papel} tamano={84}>
                  Brasil
                </EnMapa>
              ) : null}
              <EnMapa f={f} desde={M.brasil + 6} lon={-65} lat={-33.5} color={REEL.tinta} tamano={32}>
                Argentina
              </EnMapa>
            </>
          ) : null}
          <Firma color={tinta} />
          {f >= M.china ? <Fuente f={f} desde={M.china} texto={datos.fuente} caja /> : null}
        </>
      ) : null}
      <Hoja frame={frame} f={f} desde={CORTE_FIN} hasta={CORTE_CIERRE}>
        <Panel color={REEL.fondo} />
        <Trama />
        <TituloConVoz f={f} palabras={TITULO_FIN} tamano={80} top={300} />
        <Lista f={f} />
        <Firma color={REEL.tinta} />
        <Fuente f={f} desde={CORTE_FIN} texto={datos.fuente} />
      </Hoja>
      <Hoja frame={frame} f={f} desde={CORTE_CIERRE} hasta={Infinity} lado="derecha">
        <Panel color={REEL.sol} />
        <Trama />
        <CierrePregunta
          estilo="marcador"
          f={f}
          desde={CORTE_CIERRE + 3}
          antes="Lo que más nos compra Brasil son vehículos y autopartes."
          pregunta={fraseDe("comentarios")}
          leemos={M.leemos}
          pedido="Te leemos en los comentarios"
          tamano={120}
        />
        <Firma color={REEL.tinta} />
      </Hoja>
      <CierreReel desde={OUTRO} />
    </AbsoluteFill>
  );
};

const llenar = (desde: number): Efecto[] => [...Array.from({ length: 5 }, (_, i) => tic(desde + i * 4, 0.14)), dato(desde + LLENA - 2, 0.34)];
const EFECTOS: Efecto[] = [
  whoosh(VIAJE.china[0]),
  ...llenar(M.soja),
  whoosh(VIAJE.eeuu[0]),
  ...llenar(M.petroleo),
  whoosh(VIAJE.suiza[0]),
  ...llenar(M.oro),
  whoosh(VIAJE.brasil[0]),
  dato(M.brasil + 4, 0.34),
  tic(M.yLo + 3, 0.24),
  ...llenar(M.autos),
  whoosh(CORTE_FIN),
  ...datos.mayores.map((_, i) => tic(CORTE_FIN + 9 + i * 4, 0.2)),
  whoosh(CORTE_CIERRE),
  dato(CORTE_CIERRE + 6, 0.25),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const ReelCompradores: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => (
  <AbsoluteFill>
    <Escena />
    <SonidoReel voz={VOZ.archivo} tiempos={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
