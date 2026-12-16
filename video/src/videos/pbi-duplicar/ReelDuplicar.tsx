// El reel "¿Cuánto tardaría la Argentina en duplicar lo que produce?" (cuarta versión, 23 de diciembre de 2026), con el formato
// de los afiches. Todo son fotos de verdad, nada dibujado por código. Cuatro países, cada uno con un auto que se armó ahí: el
// autor vio "un abuso del fiat600". Los lugares: un campo de Santa Fe, el Congreso, la iglesia San Francisco de Salta y
// una ruta de Entre Ríos. En la comparación, un auto es lo que producía cada país, por habitante, en 1975, y la pantalla lo dice.
// El guion y las cuentas: scripts/guion-voz-pbi-duplicar.mjs. Las fotos: scripts/preparar-fotos-duplicar.py, preparar-iglesia-duplicar.py y preparar-autos-duplicar.py. Cómo quedó: ESTADO.md
import React from "react";
import { geoPath, geoTransform } from "d3-geo";
import type { Feature, MultiPolygon, Polygon, Position } from "geojson";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import datos from "../../datos/pbi-duplicar.json";
import guion from "../../datos/pbi-duplicar-voz.json";
import provincias from "../../datos/provincias.json";
import { CierreSol, DATINA } from "../../estilo/datina";
import { n0, n1 } from "../../estilo/textos";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, Capa, CREMA, Cursiva, Etiqueta, Firma, Fuente, Lienzo, mono, posado, Reloj, textura, TINTA, tope, tramo, useF } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";
import { SonidoReel, VELOCIDAD_CIERRE } from "../pbi-reels/sistema";
import { Rotulo } from "../voto-reel/papeles";
import { ARCHIVO_VOZ, TIEMPOS } from "./voz";

const VOZ = TIEMPOS as unknown as VozEditada;
const VERDE = "#1f7f63", AZUL = "#2467a6", NARANJA = "#cf5a28", SOL = DATINA.sol;

// ─── Los datos ──────────────────────────────────────────────────────────────────────────────────────────────────
const { arg: ARG, chl: CHL, ury: URY, col: COL, ini: INI, fin: FIN, otrosTramos: [MENOS, MAS] } = datos;
const LARGO = FIN - INI;
const BM = `Banco Mundial (${INI} a ${FIN})`;

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/pbi-duplicar-voz.md");
const M = {
  al: cue("respuesta", "Al"), anios: cue("respuesta", n0(ARG.anios)),
  llegaria: cue("llegada", "Llegaría"), llega: cue("llegada", String(ARG.anio)),
  mide: cue("medida", "Se"), pbi: cue("medida", "PBI"), total: cue("medida", "total"), repartido: cue("medida", "repartido"),
  propio: cue("vecinos", "A"), chl: cue("vecinos", n0(CHL.anios)), ury: cue("vecinos", n0(URY.anios)), col: cue("vecinos", n0(COL.anios)),
  los: cue("lograron", "Los"), lograron: cue("lograron", "lograron"), anioChl: cue("lograron", String(CHL.duplico)), anioUry: cue("lograron", String(URY.duplico)), anioCol: cue("lograron", String(COL.duplico)),
  la: cue("todavia", "La"), todavia: cue("todavia", "todavía"),
  entonces: cue("entonces", "Entonces"), son: cue("entonces", n0(ARG.anios)), si: cue("entonces", "si"),
  no: cue("limite", "No"), pronostico: cue("limite", "pronóstico"), cuenta: cue("limite", "cuenta"),
  vos: cue("comentarios", "¿Vos"), podemos: cue("comentarios", "podemos"), mas: cue("comentarios", "más"), leemos: cue("leemos", "Te"),
};
enOrden(Object.values(M));
const FINAL = momentosCierreSitio(cue);
export const DURACION = duracionCierreSitio(VOZ, FINAL);
const C = { ritmo: M.al - 5, llega: M.llegaria - 5, mide: M.mide - 5, vecinos: M.propio - 5, filas: M.los - 5, todavia: M.la - 5, entonces: M.entonces - 5, limite: M.no - 5, pregunta: M.vos - 5 };
const SE_VE: [string, number, number][] = [
  ["119", M.anios + 3, C.llega], ["2144", M.llega + 3, C.mide], ["PBI por persona", M.pbi + 7, C.vecinos], ["El total del país", M.total + 5, C.vecinos], ["Partes iguales", M.repartido + 9, C.vecinos],
  [`${CHL.anios} años`, M.chl + 7, C.filas], [`${URY.anios} años`, M.ury + 7, C.filas], [`${COL.anios} años`, M.col + 7, C.filas], ["Lo lograron", M.lograron + 7, C.todavia], ["Duplicó Chile", M.anioChl + 7, C.entonces], ["Duplicó Uruguay", M.anioUry + 7, C.entonces], ["Duplicó Colombia", M.anioCol + 7, C.entonces],
  ["Todavía no", M.todavia + 7, C.entonces],
  ["119 final", M.son + 7, C.limite], ["Si todo sigue igual", M.si + 7, C.limite], ["No es un pronóstico", M.pronostico + 7, C.pregunta], ["La cuenta", M.cuenta + 7, C.pregunta], ["Más rápido", M.mas + 7, FINAL.desde], ["Te leemos", M.mas + 14, FINAL.desde],
];
const cortos = SE_VE.filter(([, a, b]) => b - a < 36).map(([n, a, b]) => `${n}: ${b - a}`);
if (cortos.length) throw new Error(`Rótulos que se ven enteros menos de 36 cuadros: ${cortos.join(", ")}`);

// ─── Piezas ─────────────────────────────────────────────────────────────────────────────────────────────────────
const mat = (n: string) => staticFile(`duplicar/${n}`);
const suave = Easing.inOut(Easing.quad);
const entre = (f: number, a: number, b: number, e = suave) => interpolate(posado(f), [a, b], [0, 1], { ...tope, easing: e });
const Papel: React.FC<{ color: string }> = ({ color }) => <AbsoluteFill style={{ left: -40, top: -40, width: 1160, height: 2000, backgroundColor: color }}><Capa src={textura("papel.png")} modo="multiply" /></AbsoluteFill>;
const Rayas: React.FC<{ o?: number }> = ({ o = 0.22 }) => <Capa src={textura("plastico.png")} opacidad={o} />;
const Titulo: React.FC<{ children: React.ReactNode }> = ({ children }) => <Lienzo style={{ filter: "drop-shadow(0 7px 11px rgba(0,0,0,.42))" }}>{children}</Lienzo>;
const Chapa: React.FC<{ x: number; y: number; t: number; fondo?: string; color?: string; giro?: number; children: React.ReactNode }> = (p) => <Rotulo centrado {...p}>{p.children}</Rotulo>;
const Nota: React.FC<{ x?: number; y: number; children: React.ReactNode }> = ({ x = 64, y, children }) => <div style={{ position: "absolute", left: x, top: y, fontFamily: mono, fontWeight: 700, fontSize: 25, lineHeight: 1.3, color: CREMA, whiteSpace: "nowrap" }}>{children}</div>;
const NOCHE = "linear-gradient(180deg,rgba(6,10,24,.78),rgba(6,10,24,.5) 42%,rgba(6,10,24,0) 62%,rgba(6,10,24,.35))";
// Más grande que la pantalla: cuando la imagen tiembla no asoma el borde
const FUERA = { left: -40, top: -40, width: 1160, height: 2000 };
// Una foto a pantalla completa, con la cámara que avanza despacio
const Ciudad: React.FC<{ foto: string; desde: number; hasta: number; sombra?: string }> = ({ foto, desde, hasta, sombra = NOCHE }) => (
  <AbsoluteFill>
    <Img src={mat(foto)} style={{ position: "absolute", left: -54, top: -96, width: 1188, height: 2112, transform: `scale(${interpolate(posado(useF() ?? 0), [desde, hasta], [0.93, 1.02], tope)})`, transformOrigin: "50% 62%" }} />
    <AbsoluteFill style={{ ...FUERA, background: sombra }} />
  </AbsoluteFill>
);
// Los autos, todos mirando a la derecha. `alto`: el alto de la foto si el ancho es 1
const AUTOS = { fitito: { alto: 1425 / 1981 }, citroen: { alto: 1858 / 3012 }, mehari: { alto: 2101 / 3065 }, renault4: { alto: 0.81 } };
type Modelo = keyof typeof AUTOS;
// `y` es donde apoya. `parte`: cuánto se ve, de izquierda a derecha. `anda`: tiembla como con el motor en marcha
const Auto: React.FC<{ modelo: Modelo; x: number; y: number; w: number; parte?: number; anda?: boolean; semilla?: string }> = ({ modelo, x, y, w, parte = 1, anda = true, semilla = "a" }) => {
  const p = posado(useF() ?? 0);
  const alto = w * AUTOS[modelo].alto;
  const tiembla = anda && p > 5 ? (random(`${semilla}${p}`) - 0.5) * w * 0.006 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y - alto + tiembla, width: w, height: alto, filter: `drop-shadow(0 ${w * 0.018}px ${w * 0.014}px rgba(0,0,0,.5))` }}>
      <Img src={mat(w > 420 ? `${modelo}.webp` : `${modelo}-chico.webp`)} style={{ width: "100%", clipPath: parte < 1 ? `inset(0 ${(1 - parte) * 100}% 0 0)` : undefined }} />
    </div>
  );
};
// Arranca: se va un poco para atrás y sale por la derecha
const arranca = (f: number, desde: number, hasta: number) => interpolate(posado(f), [desde, desde + 5, hasta], [0, -34, 1150], { ...tope, easing: Easing.in(Easing.quad) });
type Pais = { nombre: string; modelo: Modelo; anios: number; veces: number; ancho: number; centro: number };
// `ancho`: el del auto en la carrera, para que los cuatro tengan casi el mismo alto. `centro`: el del cartel con el nombre
const PAISES: Pais[] = [
  { nombre: "CHILE", modelo: "citroen", ...CHL, ancho: 216, centro: 136 },
  { nombre: "URUGUAY", modelo: "mehari", ...URY, ancho: 200, centro: 170 },
  { nombre: "COLOMBIA", modelo: "renault4", ...COL, ancho: 166, centro: 178 },
  { nombre: "ARGENTINA", modelo: "fitito", ...ARG, ancho: 186, centro: 190 },
];

// ─── 1. La portada, quieta desde el cuadro 0. Al final el Fitito arranca ────────────────────────────────────────
const Portada: React.FC = () => (
  <AbsoluteFill>
    <Papel color={VERDE} />
    <Titulo>
      <Cursiva x={62} y={345} t={112} color={CREMA}>¿Cuánto tardaría</Cursiva>
      <Afiche x={60} y={571} t={280} ancho={888} color={SOL}>LA ARGENTINA</Afiche>
      <Cursiva x={62} y={670} t={102} color={CREMA}>en duplicar</Cursiva>
      <Afiche x={60} y={867} t={240} ancho={888} color={SOL}>LO QUE PRODUCE?</Afiche>
    </Titulo>
    <Rayas />
    <Auto modelo="fitito" x={62 + arranca(useF() ?? 0, C.ritmo - 20, C.ritmo)} y={1611} w={940} />
  </AbsoluteFill>
);

// ─── 2. 119 años ────────────────────────────────────────────────────────────────────────────────────────────────
const Ritmo: React.FC = () => {
  const n = Math.round(entre(useF() ?? 0, C.ritmo + 6, M.anios + 3) * ARG.anios);
  return (
    <AbsoluteFill>
      {/* El tractor queda atrás y aparecen los pájaros que lo siguen */}
      <AbsoluteFill>
        <Img src={mat("campo.jpg")} style={{ position: "absolute", left: 0, top: -40, height: 2000, maxWidth: "none", filter: "saturate(1.2) contrast(1.06)", transform: `translateX(${interpolate(posado(useF() ?? 0), [C.ritmo, C.llega], [-40, -330], tope)}px)` }} />
        <AbsoluteFill style={{ ...FUERA, background: "linear-gradient(180deg,rgba(6,10,24,.74),rgba(6,10,24,.46) 42%,rgba(6,10,24,0) 60%,rgba(6,10,24,.15))" }} />
      </AbsoluteFill>
      <Titulo>
        <Cursiva x={62} y={340} t={69} color={CREMA}>{`Al ritmo de los últimos ${LARGO} años`}</Cursiva>
        <Afiche x={60} y={760} t={510} ancho={n > 99 ? 560 : undefined} color={SOL}>{n0(n)}</Afiche>
        <Afiche x={n > 99 ? 645 : n > 9 ? 505 : 290} y={760} t={210} ancho={n === 1 ? 235 : 300} color={CREMA}>{n === 1 ? "AÑO" : "AÑOS"}</Afiche>
      </Titulo>
      <Rayas o={0.12} />
      {/* Debajo del número: en su lugar de siempre tapaba las ruedas del tractor */}
      <AbsoluteFill style={{ top: -738 }}><Fuente texto={BM} caja /></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ─── 3. 2144 ────────────────────────────────────────────────────────────────────────────────────────────────────
const Llegada: React.FC = () => (
  <AbsoluteFill>
    <Ciudad foto="congreso.jpg" desde={C.llega} hasta={C.mide} sombra="linear-gradient(180deg,rgba(20,10,40,.45),rgba(20,10,40,.1) 45%,rgba(10,8,30,.25))" />
    <Titulo>
      <Cursiva x={62} y={340} t={92} color={CREMA}>Llegaría recién en</Cursiva>
      <Afiche x={60} y={720} t={450} ancho={888} color={CREMA}>{String(Math.round(FIN + ARG.anios * entre(useF() ?? 0, C.llega + 2, M.llega + 3)))}</Afiche>
    </Titulo>
    <Rayas o={0.12} />
    <Fuente texto={BM} caja />
  </AbsoluteFill>
);

// ─── 4. Qué es el PBI por persona: el país desde el satélite, cortado en partes iguales ─────────────────────────
// Los mismos números que preparar-fotos-duplicar.py: 19 px por grado de longitud y 24 de latitud
type F = Feature<MultiPolygon | Polygon>;
const camino = geoPath(geoTransform({ point(lon, lat) { this.stream.point(500 + (lon + 64) * 19, 740 + (-21 - lat) * 24); } }));
const cerca = (a: Position[]) => a.every(([lon, lat]) => (lon < -55 || lat > -50) && lat > -56);
const PAIS = (provincias as unknown as { features: F[] }).features.map((f) => camino({ type: "MultiPolygon", coordinates: (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).filter((p) => cerca(p[0])) } as never) ?? "").join("");
const COLS = 6, FILAS = 10, LADO_X = 1080 / COLS, LADO_Y = 1920 / FILAS;
const Medida: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <AbsoluteFill>
      <Papel color={SOL} />
      {Array.from({ length: COLS * FILAS }, (_, i) => {
        const [c, r] = [i % COLS, Math.floor(i / COLS)];
        const q = tramo(f, M.repartido - 3 + (c + r) * 0.7, 10, Easing.inOut(Easing.cubic));
        return (
          <div key={i} style={{ position: "absolute", left: c * LADO_X, top: r * LADO_Y, width: LADO_X + 0.5, height: LADO_Y + 0.5, overflow: "hidden", transform: `scale(${1 - 0.1 * q})`, boxShadow: q > 0 ? "0 5px 7px rgba(0,0,0,.4)" : undefined }}>
            <Img src={mat("pais-desde-arriba.jpg")} style={{ position: "absolute", left: -c * LADO_X, top: -r * LADO_Y, width: 1080, height: 1920, maxWidth: "none" }} />
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: -c * LADO_X, top: -r * LADO_Y }}>
              <path d={`M0 0H1080V1920H0Z${PAIS}`} fillRule="evenodd" fill="rgba(4,10,30,.55)" />
              <path d={PAIS} fill={SOL} fillOpacity={0.3} />
            </svg>
          </div>
        );
      })}
      <Titulo>
        <Cursiva x={62} y={345} t={96} color={CREMA}>Se mide con el</Cursiva>
      </Titulo>
      <Cae en={M.pbi - 3} centro="45% 30%"><Titulo><Afiche x={60} y={610} t={320} ancho={470} color={CREMA}>PBI</Afiche><Cursiva x={62} y={720} t={112} color={CREMA}>por persona</Cursiva></Titulo></Cae>
      <Cae en={M.total - 6}><Chapa x={500} y={1030} t={76} giro={-2}>El total del país</Chapa></Cae>
      <Cae en={M.repartido - 2}><Chapa x={500} y={1190} t={76} fondo={SOL} giro={1.5}>Repartido entre todos</Chapa></Cae>
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 5. La carrera al doble, cada uno a su ritmo ────────────────────────────────────────────────────────────────
const META = 930, CARRIL = 188, Y5 = 724;
const DICE = [M.chl, M.ury, M.col];
const Vecinos: React.FC = () => {
  const f = useF() ?? 0;
  const anio = interpolate(posado(f), [C.vecinos + 5, ...DICE.map((m) => m + 2)], [0, CHL.anios, URY.anios, COL.anios], tope);
  return (
    <AbsoluteFill>
      <Papel color={NARANJA} />
      <Titulo>
        <Cursiva x={62} y={345} t={104} color={CREMA}>A su propio ritmo</Cursiva>
        <Cursiva x={62} y={600} t={120} color={CREMA}>Año</Cursiva>
        <Afiche x={310} y={640} t={350} color={SOL}>{n0(Math.round(anio))}</Afiche>
        <path d={`M${META} 712V1474`} stroke={SOL} strokeWidth={9} strokeDasharray="22 14" />
        {PAISES.map(({ nombre }, i) => <path key={nombre} d={`M62 ${Y5 + i * CARRIL + 180}H${META}`} stroke={CREMA} strokeOpacity={0.55} strokeWidth={5} />)}
      </Titulo>
      <Rayas />
      <Chapa x={848} y={640} t={56} fondo={SOL} giro={0}>El doble</Chapa>
      {PAISES.map(({ nombre, modelo, anios, ancho, centro }, i) => (
        <React.Fragment key={nombre}>
          <Chapa x={centro} y={Y5 + i * CARRIL - 6} t={46} fondo={nombre === "ARGENTINA" ? SOL : CREMA} giro={[-1.5, 1, -1, 1][i]}>{nombre}</Chapa>
          <Auto modelo={modelo} x={62 + Math.min(1, anio / anios) * (META - 62 - ancho)} y={Y5 + i * CARRIL + 180} w={ancho} semilla={nombre} />
        </React.Fragment>
      ))}
      {PAISES.slice(0, 3).map(({ nombre, anios }, i) => <Cae key={nombre} en={DICE[i] - 3} centro={`46% ${((Y5 + i * CARRIL + 90) / 1920) * 100}%`}><Chapa x={520} y={Y5 + i * CARRIL + 48} t={88} fondo={CREMA} giro={[-3, 2, -2][i]}>{`${n0(anios)} años`}</Chapa></Cae>)}
      <Nota x={590} y={Y5 + 3 * CARRIL + 62}>Fiat 600, hecho en<br />la Argentina<br />de 1960 a 1982</Nota>
      <Nota y={1494}>Cada país, con un modelo que se armó ahí</Nota>
      <Fuente texto={BM} />
    </AbsoluteFill>
  );
};

// ─── 6 y 7. Quién duplicó: un auto es lo de 1975 ────────────────────────────────────────────────────────────────
const W6 = 194, PISTA = 62, FILA = 194, Y6 = 684;
const Fila: React.FC<{ i: number; en: number; dice?: string; diceEn?: number }> = ({ i: n, en, dice, diceEn }) => {
  const f = useF() ?? 0;
  const { nombre, modelo, veces, centro } = PAISES[n];
  const y = Y6 + n * FILA;
  return (
    <>
      {Array.from({ length: Math.ceil(veces) }, (_, i) => {
        const llega = en + (i - 1) * 4, q = i ? 1 - tramo(f, llega, 9) : 0;
        return i && f < llega ? null : <Auto key={i} modelo={modelo} x={PISTA + i * W6 + (i > 1 ? 18 : 0) - q * 150} y={y + 188} w={modelo === "renault4" ? 162 : W6 - 8} parte={Math.min(1, veces - i)} semilla={`${nombre}${i}`} />;
      })}
      <Chapa x={centro} y={y} t={46} fondo={nombre === "ARGENTINA" ? SOL : CREMA} giro={-1.5}>{nombre}</Chapa>
      {dice && diceEn && f >= diceEn - 3 ? <Cae en={diceEn - 3} centro={`60% ${((y + 40) / 1920) * 100}%`}><Chapa x={PISTA + 2 * W6 + 172} y={y - 2} t={50} giro={1}>{dice}</Chapa></Cae> : null}
    </>
  );
};
const Frase: React.FC<{ arriba: string; en: number; color?: string; children: string }> = ({ arriba, en, color = CREMA, children }) => (
  <><Titulo><Cursiva x={62} y={340} t={92} color={CREMA}>{arriba}</Cursiva></Titulo><Cae en={en - 3} centro="45% 24%"><Titulo><Afiche x={60} y={555} t={240} ancho={850} color={color}>{children}</Afiche></Titulo></Cae></>
);
const Filas: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <AbsoluteFill>
      <Papel color={AZUL} />
      <Titulo><path d={`M${PISTA + 2 * W6 + 5} 660V1462`} stroke={SOL} strokeWidth={8} strokeDasharray="22 14" /></Titulo>
      <Rayas o={0.18} />
      {f < C.todavia ? <Frase arriba="Los tres ya" en={M.lograron}>LO LOGRARON</Frase> : <Frase arriba="La Argentina," en={M.todavia} color={SOL}>TODAVÍA NO</Frase>}
      <Chapa x={PISTA + 2 * W6 + 5} y={596} t={50} fondo={SOL} giro={0}>El doble</Chapa>
      <Fila i={0} en={M.los + 4} dice={`Duplicó en ${CHL.duplico}`} diceEn={M.anioChl} />
      <Fila i={1} en={M.los + 12} dice={`Duplicó en ${URY.duplico}`} diceEn={M.anioUry} />
      <Fila i={2} en={M.lograron + 2} dice={`Duplicó en ${COL.duplico}`} diceEn={M.anioCol} />
      <Fila i={3} en={M.la} />
      <Nota y={1482}>{`Producción por habitante en ${FIN}.`}<br />{`Un auto: la de ese país en ${INI}`}</Nota>
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 8. La conclusión ───────────────────────────────────────────────────────────────────────────────────────────
// En capas: el cielo, el número y la iglesia adelante, cada una con su velocidad. El número sube desde atrás de la torre
const Plano: React.FC<{ foto: string; hasta: number }> = ({ foto, hasta }) => (
  <Img src={mat(foto)} style={{ position: "absolute", left: -54, top: -96, width: 1188, height: 2112, maxWidth: "none", transform: `scale(${interpolate(posado(useF() ?? 0), [C.entonces, C.limite], [0.97, hasta], tope)})`, transformOrigin: "50% 78%" }} />
);
const Entonces: React.FC = () => {
  const f = useF() ?? 0;
  const sube = (en: number, cuanto: number) => ({ transform: `translateY(${cuanto * (1 - Easing.out(Easing.cubic)(tramo(f, en, 11)))}px)` });
  return (
    <AbsoluteFill>
      <Plano foto="iglesia-fondo.jpg" hasta={0.985} />
      <AbsoluteFill style={{ ...FUERA, background: "linear-gradient(180deg,rgba(6,10,24,.55),rgba(6,10,24,.25) 45%,rgba(6,10,24,0) 60%)" }} />
      <Titulo>
        <defs><linearGradient id="luz-iglesia" gradientUnits="userSpaceOnUse" x1="0" y1="470" x2="0" y2="930"><stop offset="0" stopColor={CREMA} /><stop offset="0.55" stopColor={CREMA} /><stop offset="1" stopColor="#f3b85c" /></linearGradient></defs>
        <Cursiva x={62} y={370} t={120} color={CREMA}>Entonces:</Cursiva>
      </Titulo>
      {f >= M.son - 4 ? <AbsoluteFill style={sube(M.son - 4, 760)}><Titulo><Afiche x={60} y={925} t={700} ancho={735} color="url(#luz-iglesia)">{n0(ARG.anios)}</Afiche></Titulo></AbsoluteFill> : null}
      <Plano foto="iglesia-frente.webp" hasta={1.03} />
      <AbsoluteFill style={{ ...FUERA, background: "linear-gradient(180deg,rgba(6,10,24,0) 66%,rgba(6,10,24,.72) 79%,rgba(6,10,24,.88))" }} />
      <Cae en={M.son + 3} centro="80% 25%"><Titulo><Afiche x={815} y={535} t={118} ancho={135} color={SOL}>AÑOS</Afiche></Titulo></Cae>
      <Cae en={M.si - 3} desde="abajo"><Titulo><Cursiva x={62} y={1512} t={108} color={SOL}>Si todo sigue igual</Cursiva></Titulo></Cae>
      <Rayas o={0.08} />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 9. El límite: un colectivo antiguo frente al Congreso ───────────────────────────────────────────────────────────────────────────────────────────────
const Limite: React.FC = () => (
  <AbsoluteFill>
    <Ciudad foto="colectivo.jpg" desde={C.limite} hasta={C.pregunta} sombra="linear-gradient(180deg,rgba(6,10,24,.8),rgba(6,10,24,.62) 34%,rgba(6,10,24,.12) 52%,rgba(6,10,24,.2))" />
    <Titulo><Cursiva x={62} y={380} t={130} color={CREMA}>No es un</Cursiva></Titulo>
    <Cae en={M.pronostico - 3} centro="45% 30%"><Titulo><Afiche x={60} y={700} t={345} ancho={888} color={SOL}>PRONÓSTICO</Afiche></Titulo></Cae>
    <Rayas o={0.16} />
    <Cae en={M.cuenta - 5} desde="abajo" giro={5}>
      <Etiqueta x={84} y={1196} w={780} giro={-2} semilla={9} filas={[{ rotulo: "Es la cuenta de medio siglo", valor: `${n1(ARG.anual)}% por año`, grande: true }, { rotulo: `Con otros períodos de ${LARGO} años`, valor: `Da entre ${n0(MENOS)} y ${n0(MAS)} años` }]} />
    </Cae>
    <Fuente texto={BM} caja />
  </AbsoluteFill>
);

// ─── 10. La pregunta: los cuatro autos van por una ruta de campo de Entre Ríos ──────────────────────────────────
const PASAN: { modelo: Modelo; x: number; y: number; w: number; en: number }[] = [
  { modelo: "mehari", x: 56, y: 1378, w: 270, en: 9 }, { modelo: "renault4", x: 400, y: 1356, w: 214, en: 6 }, { modelo: "citroen", x: 110, y: 1580, w: 390, en: 15 }, { modelo: "fitito", x: 610, y: 1500, w: 325, en: 12 },
];
const Pregunta: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill>
        <Img src={mat("ruta-campo.jpg")} style={{ position: "absolute", left: 0, top: -480, height: 2400, maxWidth: "none", filter: "saturate(1.1) brightness(1.12)", transform: `translateX(${interpolate(posado(f), [C.pregunta, FINAL.desde + 8], [-60, -640], tope)}px)` }} />
        <AbsoluteFill style={{ ...FUERA, background: "linear-gradient(180deg,rgba(6,10,24,.5),rgba(6,10,24,.25) 40%,rgba(6,10,24,0) 55%)" }} />
      </AbsoluteFill>
      <Titulo><Cursiva x={62} y={345} t={96} color={CREMA}>¿Vos pensás que</Cursiva>{f >= M.podemos - 3 ? <Cursiva x={62} y={450} t={96} color={CREMA}>podemos ir</Cursiva> : null}</Titulo>
      <Cae en={M.mas - 3} centro="45% 32%"><Titulo><Afiche x={60} y={720} t={300} ancho={888} color={SOL}>MÁS RÁPIDO?</Afiche></Titulo></Cae>
      <Rayas o={0.08} />
      {PASAN.map(({ modelo, x, y, w, en }) => {
        const lugar = x - 1250 * (1 - tramo(f, C.pregunta + en, 16)) + arranca(f, FINAL.desde - 22 + en / 2, FINAL.desde + 2);
        return (
          <React.Fragment key={modelo}>
            {/* La sombra en el asfalto y la luz de la noche: sin eso, los autos parecen pegados */}
            <div style={{ position: "absolute", left: lugar + w * 0.04, top: y - w * 0.13, width: w * 0.94, height: w * 0.17, borderRadius: "50%", background: "rgba(0,0,0,.85)", filter: `blur(${w * 0.035}px)` }} />
            <div style={{ filter: "brightness(.74) contrast(1.08) sepia(.14)" }}><Auto modelo={modelo} x={lugar} y={y} w={w} semilla={modelo} /></div>
          </React.Fragment>
        );
      })}
      <Cae en={M.mas + 3} desde="abajo" giro={6}><Chapa x={500} y={960} t={72} fondo={SOL} giro={-2}>Te leemos en los comentarios</Chapa></Cae>
    </AbsoluteFill>
  );
};

// ─── El montaje ─────────────────────────────────────────────────────────────────────────────────────────────────
const ESCENAS: [number, React.FC, string][] = [
  [0, Portada, CREMA], [C.ritmo, Ritmo, CREMA], [C.llega, Llegada, CREMA], [C.mide, Medida, CREMA], [C.vecinos, Vecinos, CREMA], [C.filas, Filas, CREMA],
  [C.entonces, Entonces, CREMA], [C.limite, Limite, CREMA], [C.pregunta, Pregunta, CREMA],
];
const GOLPES: [number, number][] = [[M.anios + 3, 1], [M.llega + 3, 1], [M.pbi, 0.7], [M.chl, 0.5], [M.ury, 0.5], [M.col, 0.7], [M.lograron, 0.7], [M.todavia, 0.9], [M.son, 1], [M.pronostico, 0.7], [M.mas, 0.7]];
const sacude = (f: number) => {
  let x = 0, y = 0;
  for (const [en, fuerza] of GOLPES) {
    const t = posado(f) - en;
    if (t < 0 || t > 12) continue;
    const k = fuerza * 18 * Math.exp(-t / 3.4);
    x += k * (random(`dx${en}${t}`) * 2 - 1);
    y += k * (random(`dy${en}${t}`) * 2 - 1);
  }
  return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
};
const hoja = (desde: number, volumen = 0.26): Efecto => ({ archivo: "papel", desde, volumen });
const EFECTOS: Efecto[] = [
  camara(C.ritmo - 14, 0.24), dato(M.anios + 3, 0.34), hoja(C.llega), dato(M.llega + 3, 0.34), hoja(C.mide), hoja(M.repartido - 2, 0.22), hoja(C.vecinos), tic(M.chl, 0.24), tic(M.ury, 0.24), tic(M.col, 0.24),
  hoja(C.filas), tic(M.anioChl, 0.24), tic(M.anioUry, 0.24), tic(M.anioCol, 0.24), dato(M.todavia, 0.32), hoja(C.entonces), dato(M.son, 0.34), camara(C.limite, 0.2), hoja(C.pregunta), camara(FINAL.desde - 10, 0.22),
];
export const ReelDuplicar: React.FC<{ guias?: boolean }> = ({ guias }) => {
  const f = useCurrentFrame();
  const [desde, Esc, color] = ESCENAS.filter(([en]) => f >= en).at(-1)!;
  const entra = desde === 0 ? 1 : interpolate(posado(f), [desde, desde + 5], [1.045, 1], { ...tope, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        <AbsoluteFill style={{ transform: `${sacude(f)} scale(${entra})` }}><Esc /></AbsoluteFill>
        {f < FINAL.desde + 8 ? <Firma color={color} sinSol={Esc === Portada || Esc === Pregunta} /> : null}
      </Reloj.Provider>
      {/* La frase la dice la voz y no se escribe. Desde el 26/12/2026 el cierre común lleva datina.com.ar en blanco: este video se exportó antes, sin la dirección */}
      <Sequence from={FINAL.desde} layout="none"><CierreSol velocidad={VELOCIDAD_CIERRE} /></Sequence>
      <SonidoReel voz={ARCHIVO_VOZ} tiempos={VOZ} musica="donJuan" efectos={EFECTOS} />
      {guias ? <div style={{ position: "absolute", left: 60, right: 130, top: 180, bottom: 320, border: "4px dashed #c8102e" }} /> : null}
    </AbsoluteFill>
  );
};
