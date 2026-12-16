// El reel de Luciana Aymar: "¿Quién es el mejor deportista argentino de la historia?". Segunda versión (21 de diciembre de 2026),
// con el guion aprobado por el autor: la portada es la pregunta sola (ella no aparece hasta "otra dueña"), sus títulos y su carrera
// en números, una sola pregunta al final, y la voz toma partido para que se discuta. Mismo material que el reel de Messi (afiches de
// papel, figuritas). Guion y datos: `node scripts/guion-voz-aymar.mjs --video`. Fotos: scripts/preparar-fotos-aymar.py
import React from "react";
import { AbsoluteFill, Easing, Img, useCurrentFrame } from "remotion";
import type { IdMusica } from "../../estilo/musicas";
import datos from "../../datos/aymar.json";
import guion from "../../datos/aymar-voz.json";
import tiempos from "../../datos/aymar-palabras-borrador.json";
import { DATINA } from "../../estilo/datina";
import { n0 } from "../../estilo/textos";
import { type IdImagen, IMAGENES } from "../../estilo/licencias";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { camara, dato, tic } from "../comercio/piezas";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { CierreReel, duracionReel, SonidoReel } from "../pbi-reels/sistema";
import { Afiche, Cae, Capa, CREMA, Cursiva, Escena, Estampa, Etiqueta, Firma, foto, Fuente, Lienzo, Pieza, posado, Reloj, saira, textura, TINTA, tramo, useF } from "../comercio-afiches/materiales";

const VOZ = { archivo: null as string | null, palabras: tiempos as VozEditada };
const CELESTE = "#4fa9de";
const CESPED = "#1f8a6a";
const ARGENTINA = "linear-gradient(#74acdf 33%,#fff 33% 66%,#74acdf 66%)";
if (guion.titulo !== "¿Quién es el mejor deportista argentino de la historia?") throw new Error("Cambió el título del guion: cambiar la portada");

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/aymar-voz.md");
const T = datos.porTorneo;
const M = {
  deportista: cue("pregunta", "deportista"),
  argentino: cue("pregunta", "argentino"),
  historia: cue("pregunta", "historia"),
  pensaste: cue("pensaste", "Seguro"),
  maradona: cue("pensaste", "Maradona"),
  fangio: cue("pensaste", "Fangio"),
  messi: cue("balones", "Messi"),
  b8: cue("balones", String(datos.balones)),
  pero: cue("duena", "Pero"),
  duena: cue("duena", "dueña"),
  luciana: cue("aymar", "Luciana"),
  f8: cue("aymar", String(datos.fih)),
  jugadora: cue("aymar", "jugadora"),
  varones: cue("varones", "El"),
  v5: cue("varones", String(datos.varon)),
  titulos: cue("titulos", "Con"),
  t14: cue("titulos", String(datos.titulos)),
  mundiales: cue("mundiales", String(T.mundiales.length)),
  figura: cue("mundiales", "figura"),
  champions: cue("champions", String(T.champions.length)),
  guinness: cue("champions", "Guinness"),
  america: cue("america", String(T.juegos.length + T.copas.length)),
  juegos: cue("medallas", "Fue"),
  m4: cue("medallas", String(datos.medallas.length)),
  siempre: cue("medallas", "siempre"),
  partidos: cue("partidos", "En"),
  p376: cue("partidos", String(datos.partidos)),
  g161: cue("partidos", String(datos.goles)),
  edad: cue("edad", "A"),
  e36: cue("edad", String(datos.edad)),
  uno: cue("edad", "número"),
  retiro: cue("retiro", "Y"),
  campeona: cue("retiro", "campeona"),
  gol: cue("retiro", "gol"),
  entonces: cue("entonces", "Entonces"),
  todos: cue("entonces", "todos"),
  estas: cue("comentarios", "Estás"),
  acuerdo: cue("comentarios", "acuerdo"),
  leemos: cue("leemos", "Te"),
  datina: cue("datina", "Datina"),
};
enOrden(Object.values(M));
const C = {
  siempre: M.pensaste - 5, duena: M.pero - 5, varones: M.varones - 5, titulos: M.titulos - 5, medallas: M.juegos - 5, partidos: M.partidos - 5,
  edad: M.edad - 5, retiro: M.retiro - 5, entonces: M.entonces - 5, cierre: M.estas - 5,
};
// Los balones de Oro de Messi caen de a uno, el último con el 8 de la voz
const caeBalon = (i: number) => M.b8 - 14 + i * 2;
const caePremio = (i: number) => C.varones + 6 + i * 2;
const caeAmerica = (i: number) => M.america + i * 2;
const SE_VE: [string, number, number][] = [
  // desde que termina de caer lo último de cada escena (un Cae tarda 12 cuadros)
  ["Los ocho balones", caeBalon(datos.balones - 1) + 8, C.duena],
  ["La mejor jugadora", M.jugadora + 8, C.varones],
  ["Los premios del varón", M.v5 + 8, C.titulos],
  ["La repisa llena", caeAmerica(T.juegos.length + T.copas.length - 1) + 12, C.medallas],
  ["Siempre con medalla", M.siempre + 12, C.partidos],
  ["Los goles", M.g161 + 14, C.edad],
  ["La número uno", M.uno + 11, C.retiro],
  ["El penal", M.gol + 14, C.entonces],
  ["La mejor", M.todos + 14, C.cierre],
];
for (const [nombre, desde, hasta] of SE_VE) if (hasta - desde < 36) throw new Error(`${nombre}: no se ve entera 1,2 s antes de irse (${hasta - desde} cuadros)`);
export const DURACION_REEL_AYMAR = duracionReel(VOZ.palabras, M.datina);
export const marcasReelAymar: Marcas = {
  escenas: [0, C.siempre, M.messi, C.duena, M.luciana, C.varones, C.titulos, M.mundiales, M.champions, M.america, C.medallas, C.partidos, C.edad, C.retiro, C.entonces, C.cierre],
  cierre: M.datina,
};

// ─── Piezas propias ─────────────────────────────────────────────────────────────────────────────────────────────
const sombra = { filter: "drop-shadow(0 10px 12px rgba(0,0,0,.4))" };
const en100 = (x: number, y: number) => `${x / 10.8}% ${y / 19.2}%`;
const Fondo: React.FC<{ color: string; children: React.ReactNode; firma?: string; fuente?: string }> = ({ color, children, firma = CREMA, fuente }) => (
  <AbsoluteFill style={{ backgroundColor: color }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    {children}
    <Capa src={textura("plastico.png")} opacidad={0.3} />
    {fuente ? <Fuente texto={fuente} color={firma} /> : null}
    <Firma color={firma} sinSol={color === DATINA.sol} />
  </AbsoluteFill>
);
const Rotulo: React.FC<{ x: number; y: number; t?: number; color?: string; fondo?: string; giro?: number; children: React.ReactNode }> = ({ x, y, t = 46, color = TINTA, fondo = CREMA, giro = 0, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${giro}deg)`, backgroundColor: fondo, color, fontFamily: saira, fontWeight: 900, fontSize: t, lineHeight: 1, padding: `${t * 0.14}px ${t * 0.3}px ${t * 0.18}px`, whiteSpace: "nowrap", boxShadow: "0 8px 10px rgba(0,0,0,.35)" }}>{children}</div>
);
// Una medalla redonda: oro con la textura, plata y bronce con su degradé
const METAL: Record<string, string> = {
  oro: `url(${textura("oro.jpg")})`,
  plata: "linear-gradient(135deg,#f3f5f7,#9aa3ad 55%,#dfe4e8)",
  bronce: "linear-gradient(135deg,#f0c08a,#a5642c 55%,#d99a5e)",
  papel: `url(${textura("papel.png")}), linear-gradient(${CREMA},${CREMA})`,
};
const Disco: React.FC<{ x: number; y: number; t: number; en: number; metal: string; children: React.ReactNode }> = ({ x, y, t, en, metal, children }) => (
  <Cae en={en} centro={en100(x + t / 2, y + t / 2)} giro={-30}>
    <div style={{ position: "absolute", left: x, top: y, width: t, height: t, boxSizing: "border-box", borderRadius: "50%", border: `${t * 0.06}px solid ${CREMA}`, backgroundImage: METAL[metal], backgroundSize: "cover", boxShadow: "0 12px 16px rgba(0,0,0,.4)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: saira, fontWeight: 900, fontSize: t * 0.34, color: TINTA }}>{children}</div>
  </Cae>
);
// La pelota del Mundial de 1970 en oro, como los Balones de Oro del reel de Messi
const ORO = "sepia(1) saturate(5) hue-rotate(-12deg) brightness(1.12) contrast(1.1)";
const Bola: React.FC<{ x: number; y: number; t: number; en: number }> = ({ x, y, t, en }) => {
  const f = useF() ?? 1e4;
  const k = tramo(f, en, 8, Easing.out(Easing.back(2)));
  if (!k) return null;
  return <Img src={foto("pelota-1970")} style={{ position: "absolute", left: x, top: y, width: t, height: t, objectFit: "contain", transform: `scale(${k})`, filter: ORO }} />;
};
// Un trofeo dorado en silueta (el mismo dibujo de las copas del reel de Messi)
const COPA = "M6 0H30V4H36C36 14 31 19 26 20C24 25 21 27 20 28V36H16V28C15 27 12 25 10 20C5 19 0 14 0 4H6Z";
const Copa: React.FC<{ x: number; y: number; t: number; en: number }> = ({ x, y, t, en }) => (
  <Cae en={en} centro={en100(x + t / 2, y + t / 2)} desde="abajo">
    <svg viewBox="-2 -2 40 44" style={{ position: "absolute", left: x, top: y, width: t, height: t * 1.1, ...sombra }}>
      <defs><pattern id="oro-copa" patternUnits="userSpaceOnUse" width={40} height={44}><image href={textura("oro.jpg")} width={40} height={44} preserveAspectRatio="xMidYMid slice" /></pattern></defs>
      <path d={COPA} fill="url(#oro-copa)" stroke={CREMA} strokeWidth={1.4} />
      <rect x={10} y={36} width={16} height={5} fill="url(#oro-copa)" stroke={CREMA} strokeWidth={1.4} />
    </svg>
  </Cae>
);
// Una figurita: la foto sobre los colores de su equipo y el nombre abajo
type Figu = { nombre: string; id: IdImagen; fondo: string; w?: number; entera?: boolean };
const Figurita: React.FC<Figu & { x: number; y: number; ancho: number; alto: number; giro?: number }> = ({ nombre, id, fondo, w, entera, x, y, ancho, alto, giro = 0 }) => (
  <Estampa x={x} y={y} w={ancho} h={alto} giro={giro}>
    <AbsoluteFill style={{ background: fondo }}><Capa src={textura("papel.png")} modo="multiply" /></AbsoluteFill>
    {entera ? (
      <Img src={foto(id)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%" }} />
    ) : (
      <Img src={foto(id)} style={{ position: "absolute", left: (ancho - 28 - (w ?? ancho * 0.66)) / 2, top: 6, width: w ?? ancho * 0.66 }} />
    )}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: CREMA, color: TINTA, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: Math.round(ancho * 0.12), lineHeight: 1.1, paddingBottom: 2 }}>{nombre}</div>
  </Estampa>
);
const MARADONA: Figu = { nombre: "Maradona", id: "maradona-copa-1986", fondo: ARGENTINA, w: 250 };
const FANGIO: Figu = { nombre: "Fangio", id: "fangio-1950", fondo: "#c8202f", entera: true };
const MESSI: Figu = { nombre: "Messi", id: "messi-qatar-2022", fondo: ARGENTINA, w: 270 };
const AYMAR: Figu = { nombre: "Aymar", id: "aymar-corre-2010", fondo: `linear-gradient(${CESPED},#2aa57f)`, w: 170 };

// ─── 1. La portada: la pregunta sola. Está entera desde el primer cuadro (es la tapa) y cada renglón late con la voz ───
const Late: React.FC<{ en: number; centro: string; children: React.ReactNode }> = ({ en, centro, children }) => {
  const f = useF() ?? 0;
  return <AbsoluteFill style={{ transform: `scale(${1 + 0.05 * Math.sin(Math.PI * tramo(f, en - 3, 12, Easing.linear))})`, transformOrigin: centro }}>{children}</AbsoluteFill>;
};
const Portada: React.FC = () => (
  <Fondo color={CELESTE} firma={TINTA}>
    <Lienzo><Cursiva x={62} y={490} t={110} color={TINTA}>¿Quién es el mejor</Cursiva></Lienzo>
    <Late en={M.deportista} centro="46% 34%"><Lienzo><Afiche x={62} y={845} t={330} ancho={886} color={CREMA}>DEPORTISTA</Afiche></Lienzo></Late>
    <Late en={M.argentino} centro="46% 52%"><Lienzo><Afiche x={62} y={1190} t={330} ancho={886} color={DATINA.sol}>ARGENTINO</Afiche></Lienzo></Late>
    <Late en={M.historia} centro="40% 66%"><Lienzo><Cursiva x={62} y={1375} t={142} color={TINTA}>de la historia?</Cursiva></Lienzo></Late>
  </Fondo>
);

// ─── 2. Los de siempre: Maradona, Fangio y Messi con sus ocho Balones de Oro ────────────────────────────────────
const Siempre: React.FC = () => {
  const en = (i: number) => caeBalon(i);
  return (
    <Fondo color={DATINA.sol} firma={TINTA} fuente="France Football (2026)">
      <Lienzo><Cursiva x={62} y={352} t={92} color={TINTA}>Seguro pensaste en…</Cursiva></Lienzo>
      <Cae en={M.maradona - 3} centro="25% 40%" giro={-10}><Figurita {...MARADONA} x={64} y={420} ancho={410} alto={400} giro={-2} /></Cae>
      <Cae en={M.fangio - 3} centro="70% 40%" giro={10}><Figurita {...FANGIO} x={520} y={440} ancho={410} alto={400} giro={2} /></Cae>
      <Cae en={M.messi - 3} desde="abajo">
        <Figurita {...MESSI} x={64} y={900} ancho={410} alto={400} giro={-1} />
        <div style={{ position: "absolute", left: 520, top: 900, width: 180, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 210, lineHeight: 0.9, color: CREMA, backgroundColor: TINTA, transform: "rotate(-3deg)", boxShadow: "0 12px 16px rgba(0,0,0,.35)" }}>{n0(datos.balones)}</div>
        <Rotulo x={720} y={940} t={40} fondo={CREMA}>Balones</Rotulo>
        <Rotulo x={720} y={1000} t={40} fondo={CREMA}>de Oro</Rotulo>
      </Cae>
      {Array.from({ length: datos.balones }, (_, i) => <Bola key={i} x={520 + (i % 4) * 102} y={1140 + Math.floor(i / 4) * 102} t={92} en={en(i)} />)}
    </Fondo>
  );
};

// ─── 3. La otra dueña: ocho veces la mejor jugadora del mundo, año por año ──────────────────────────────────────
const Duena: React.FC = () => {
  const f = posado(useF() ?? 0);
  return (
    <Fondo color={CESPED} fuente={`FIH, Jugadora del Año de ${datos.fihAnios[0]} a ${datos.fihAnios[datos.fihAnios.length - 1]}`}>
      <Lienzo><Cursiva x={62} y={352} t={88} color={CREMA}>Ese número tiene</Cursiva></Lienzo>
      <Cae en={M.duena - 6} centro="40% 25%"><Lienzo><Afiche x={62} y={560} t={220} ancho={640} color={DATINA.sol}>OTRA DUEÑA</Afiche></Lienzo></Cae>
      <Pieza src={foto("aymar-corre-2010")} x={560} y={600} w={390} en={M.luciana - 4} desde="derecha" />
      <div style={{ position: "absolute", left: 64, top: 640, width: 260, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 300, lineHeight: 0.88, color: TINTA, backgroundColor: DATINA.sol, boxShadow: "0 12px 16px rgba(0,0,0,.35)", transform: `rotate(-3deg) scale(${(f >= M.f8 - 2 ? 1 : 0) * (1 + 0.14 * Math.sin(Math.PI * tramo(f, M.f8 - 2, 12, Easing.linear)))})` }}>{n0(datos.fih)}</div>
      {datos.fihAnios.map((anio, i) => (
        <Cae key={anio} en={M.f8 + 2 + i * 3} centro={en100(64 + (i % 2) * 230, 1010 + Math.floor(i / 2) * 84)}>
          <Rotulo x={64 + (i % 2) * 230} y={980 + Math.floor(i / 2) * 84} t={60} fondo={CREMA} giro={i % 2 ? 1.5 : -1.5}>{anio}</Rotulo>
        </Cae>
      ))}
      <Cae en={M.jugadora - 4} desde="izquierda"><Rotulo x={64} y={1350} t={60} fondo={TINTA} color={CREMA}>la mejor jugadora del mundo</Rotulo></Cae>
    </Fondo>
  );
};

// ─── 4. Ella y el varón con más premios de la misma federación ──────────────────────────────────────────────────
const Varones: React.FC = () => {
  const fila = (n: number, y: number, en: (i: number) => number) => Array.from({ length: n }, (_, i) => <Disco key={i} x={64 + i * 111} y={y} t={106} en={en(i)} metal="oro">{n0(i + 1)}</Disco>);
  return (
    <Fondo color={DATINA.sol} firma={TINTA} fuente={`FIH, premios a la mejor y al mejor del año (${datos.cortes.varon})`}>
      <Lienzo><Cursiva x={62} y={352} t={92} color={TINTA}>Mejor del mundo</Cursiva></Lienzo>
      <Rotulo x={64} y={450} t={64} fondo={CESPED} color={CREMA} giro={-1}>Luciana Aymar</Rotulo>
      <Lienzo><Afiche x={890} y={565} t={200} ancla="middle" color={TINTA}>{n0(datos.fih)}</Afiche></Lienzo>
      {fila(datos.fih, 600, caePremio)}
      <Cae en={M.v5 - 12} desde="izquierda">
        <Rotulo x={64} y={860} t={64} fondo={TINTA} color={CREMA} giro={-1}>Jamie Dwyer</Rotulo>
        <Rotulo x={64} y={950} t={38} giro={-1}>Australia, el varón con más premios</Rotulo>
      </Cae>
      <Cae en={M.v5 - 4} centro="80% 48%"><Lienzo><Afiche x={890} y={1000} t={200} ancla="middle" color={TINTA}>{n0(datos.varon)}</Afiche></Lienzo></Cae>
      <Cae en={M.v5 - 4} desde="abajo" giro={4}>
        <Lienzo style={sombra}><Afiche x={62} y={1400} t={190} ancho={420} color={CESPED}>NADIE</Afiche></Lienzo>
        <Rotulo x={510} y={1262} t={54} giro={-1}>ganó más,</Rotulo>
        <Rotulo x={510} y={1338} t={44} giro={-1}>ni varones ni mujeres</Rotulo>
      </Cae>
      {fila(datos.varon, 1040, (i) => M.v5 - 20 + i * 2)}
    </Fondo>
  );
};

// ─── 5. La repisa: catorce lugares vacíos que se llenan torneo por torneo, cada copa con su año ─────────────────
const Lugar: React.FC<{ x: number; y: number; t: number; en: number; anio: number }> = ({ x, y, t, en, anio }) => (
  <>
    <svg viewBox="-2 -2 40 44" style={{ position: "absolute", left: x, top: y, width: t, height: t * 1.1, opacity: 0.28 }}>
      <path d={COPA} fill={CREMA} /><rect x={10} y={36} width={16} height={5} fill={CREMA} />
    </svg>
    <Copa x={x} y={y} t={t} en={en} />
    <Cae en={en + 1} centro={en100(x + t / 2, y + t)} desde="abajo">
      <div style={{ position: "absolute", left: x, top: y + t * 1.1 + 12, width: t, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 40, lineHeight: 1, color: CREMA }}>{anio}</div>
    </Cae>
  </>
);
const Tabla: React.FC<{ y: number; w?: number }> = ({ y, w = 886 }) => <div style={{ position: "absolute", left: 64, top: y, width: w, height: 12, backgroundColor: "#8a5a2b", boxShadow: "0 8px 10px rgba(0,0,0,.5)" }} />;
const Titulos: React.FC = () => {
  const filas = [590, 895, 1205];
  const T_COPA = 128;
  const x = (i: number) => 70 + i * 149;
  const base = (y: number) => y + T_COPA * 1.1;
  return (
    <Fondo color={TINTA} fuente={`Guinness, La Nación, ESPN y Perfil (${datos.cortes.titulos})`}>
      <Lienzo><Cursiva x={62} y={340} t={72} color={CREMA}>Con la Selección</Cursiva></Lienzo>
      <Cae en={M.t14 - 4} centro="45% 22%"><Lienzo><Afiche x={62} y={556} t={214} ancho={220} color={DATINA.sol}>{n0(datos.titulos)}</Afiche><Afiche x={316} y={556} t={214} ancho={632} color={CREMA}>TÍTULOS</Afiche></Lienzo></Cae>
      {filas.map((y, i) => <Tabla key={y} y={base(y)} w={i ? 886 : 296} />)}
      {T.mundiales.map((a, i) => <Lugar key={a} x={x(i)} y={filas[0]} t={T_COPA} en={M.mundiales + i * 4} anio={a} />)}
      <Cae en={M.mundiales + 2} desde="derecha"><Rotulo x={400} y={605} t={60} fondo={DATINA.sol} giro={-1}>{`${n0(T.mundiales.length)} Mundiales`}</Rotulo></Cae>
      <Cae en={M.figura - 4} desde="derecha"><Rotulo x={400} y={693} t={40} giro={-1}>mejor jugadora en los dos</Rotulo></Cae>
      {T.champions.map((a, i) => <Lugar key={a} x={x(i)} y={filas[1]} t={T_COPA} en={M.champions + i * 2} anio={a} />)}
      <Cae en={M.champions + 2} desde="izquierda"><Rotulo x={64} y={820} t={48} fondo={DATINA.sol}>{`${n0(T.champions.length)} Champions Trophy`}</Rotulo></Cae>
      <Cae en={M.guinness - 4} desde="derecha"><Rotulo x={594} y={823} t={42}>récord Guinness</Rotulo></Cae>
      {[...T.juegos, ...T.copas].map((a, i) => <Lugar key={i} x={x(i)} y={filas[2]} t={T_COPA} en={caeAmerica(i)} anio={a} />)}
      <Cae en={M.america + 2} desde="izquierda"><Rotulo x={64} y={1137} t={38} fondo={DATINA.sol}>{`${n0(T.juegos.length)} Juegos Panamericanos`}</Rotulo></Cae>
      <Cae en={M.america + 8} desde="derecha"><Rotulo x={518} y={1137} t={38} fondo={DATINA.sol}>{`${n0(T.copas.length)} Copas Panamericanas`}</Rotulo></Cae>
    </Fondo>
  );
};

// ─── 6. Los Juegos Olímpicos: una medalla en cada uno ───────────────────────────────────────────────────────────
const Medallas: React.FC = () => (
  <Fondo color={CELESTE} firma={TINTA} fuente={`Olympedia, hasta los ${datos.cortes.medallas}`}>
    <Lienzo><Cursiva x={62} y={352} t={92} color={TINTA}>{`${n0(datos.medallas.length)} Juegos Olímpicos`}</Cursiva></Lienzo>
    {datos.medallas.map((m, i) => (
      <React.Fragment key={m.anio}>
        <Disco x={64 + i * 226} y={430} t={204} en={M.m4 - 4 + i * 5} metal={m.metal}>{String(m.anio)}</Disco>
        <Cae en={M.m4 - 1 + i * 5} centro={en100(166 + i * 226, 680)}><Rotulo x={88 + i * 226} y={656} t={42}>{m.metal}</Rotulo></Cae>
      </React.Fragment>
    ))}
    <Cae en={M.siempre - 4} centro="45% 50%"><Lienzo><Afiche x={62} y={990} t={230} ancho={886} color={CREMA}>SIEMPRE</Afiche></Lienzo><Rotulo x={64} y={1030} t={70} fondo={DATINA.sol} giro={-1.5}>con medalla</Rotulo></Cae>
    <Cae en={M.siempre} desde="abajo"><Rotulo x={64} y={1200} t={44} giro={-1.5}>récord argentino,</Rotulo><Rotulo x={64} y={1264} t={44} giro={-1.5}>con Carlos Espínola</Rotulo></Cae>
    <Pieza src={foto("aymar-corre-2010")} x={680} y={1020} w={236} en={M.juegos} desde="abajo" />
  </Fondo>
);

// ─── 7. Un punto por partido y una bocha por gol ────────────────────────────────────────────────────────────────
const COLUMNAS = 30;
const Puntos: React.FC<{ n: number; y: number; en: number; dura: number; color: string; r: number }> = ({ n, y, en, dura, color, r }) => {
  const f = useF() ?? 1e4;
  const paso = 886 / COLUMNAS;
  const van = Math.round(n * tramo(f, en, dura, Easing.out(Easing.quad)));
  return <Lienzo>{Array.from({ length: van }, (_, i) => <circle key={i} cx={62 + (i % COLUMNAS) * paso + paso / 2} cy={y + Math.floor(i / COLUMNAS) * paso} r={r} fill={color} stroke={TINTA} strokeWidth={2} />)}</Lienzo>;
};
const Partidos: React.FC = () => (
  <Fondo color={CESPED} fuente="FIH y La Nación, toda su carrera en la Selección">
    <Lienzo><Afiche x={62} y={480} t={250} ancho={440} color={CREMA}>{n0(datos.partidos)}</Afiche><Cursiva x={530} y={470} t={104} color={CREMA}>partidos</Cursiva></Lienzo>
    <Puntos n={datos.partidos} y={545} en={C.partidos + 4} dura={M.p376 + 16 - C.partidos} color={CREMA} r={10} />
    <Cae en={M.g161 - 6} centro="35% 60%"><Lienzo><Afiche x={62} y={1190} t={250} ancho={400} color={DATINA.sol}>{n0(datos.goles)}</Afiche><Cursiva x={500} y={1180} t={120} color={CREMA}>goles</Cursiva></Lienzo></Cae>
    <Puntos n={datos.goles} y={1255} en={M.g161 - 4} dura={18} color={DATINA.sol} r={12} />
  </Fondo>
);

// ─── 8. A los 36, todavía la número uno ─────────────────────────────────────────────────────────────────────────
const Edad: React.FC = () => {
  const previos = datos.fihAnios.slice(0, -1);
  return (
    <Fondo color={DATINA.sol} firma={TINTA} fuente={`FIH, en Infobae (${datos.edadAnio})`}>
      <Cae en={M.e36 - 5} centro="40% 25%"><Lienzo><Afiche x={62} y={560} t={360} ancho={440} color={TINTA}>{n0(datos.edad)}</Afiche><Cursiva x={540} y={550} t={170} color={TINTA}>años</Cursiva></Lienzo></Cae>
      {previos.map((a, i) => <Disco key={a} x={64 + i * 88} y={690} t={84} en={C.edad + 4 + i} metal="papel">{String(a).slice(2)}</Disco>)}
      <Disco x={700} y={610} t={240} en={M.e36 + 6} metal="oro">{String(datos.edadAnio)}</Disco>
      <Cae en={M.uno - 5} desde="abajo" giro={4}><Lienzo><Afiche x={62} y={1070} t={210} ancho={886} color={CESPED}>LA NÚMERO UNO</Afiche></Lienzo></Cae>
      <Cae en={M.uno - 1} desde="abajo"><Rotulo x={64} y={1110} t={50} giro={-1}>la mayor en ganar el premio</Rotulo><Rotulo x={64} y={1184} t={50} giro={-1}>hasta ese momento</Rotulo></Cae>
      <Cae en={M.edad + 2} desde="derecha">
        <Estampa x={64} y={1272} w={880} h={260} giro={-0.8}><Img src={foto("aymar-final-2010-conduce")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "40% 30%" }} /></Estampa>
        <Rotulo x={690} y={1474} t={30}>{`foto de ${IMAGENES["aymar-final-2010-conduce"].fecha}`}</Rotulo>
      </Cae>
    </Fondo>
  );
};

// ─── 9. La despedida: la bocha entra en el primer penal de la definición ────────────────────────────────────────
const Retiro: React.FC = () => {
  const f = useF() ?? 1e4;
  const k = tramo(f, M.gol - 8, 10, Easing.out(Easing.quad));
  const [x0, x1, y0, y1] = [120, 890, 640, 1010];
  return (
    <Fondo color={TINTA} fuente={`Gobierno de Mendoza y Guinness (${datos.cortes.final})`}>
      <Lienzo><Cursiva x={62} y={348} t={80} color={CREMA}>Se despidió</Cursiva></Lienzo>
      <Cae en={M.campeona - 5} centro="45% 25%"><Lienzo><Afiche x={62} y={575} t={230} ancho={886} color={DATINA.sol}>CAMPEONA</Afiche></Lienzo></Cae>
      <Lienzo>
        <g stroke={CREMA} strokeWidth={2} opacity={0.4}>
          {Array.from({ length: 19 }, (_, i) => <line key={`v${i}`} x1={x0 + ((i + 1) * (x1 - x0)) / 20} x2={x0 + ((i + 1) * (x1 - x0)) / 20} y1={y0} y2={y1} />)}
          {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} y1={y0 + ((i + 1) * (y1 - y0)) / 10} y2={y0 + ((i + 1) * (y1 - y0)) / 10} x1={x0} x2={x1} />)}
        </g>
        <path d={`M${x0} ${y1}V${y0}H${x1}V${y1}`} fill="none" stroke={CREMA} strokeWidth={18} />
        <rect x={62} y={y1} width={886} height={200} fill={CESPED} />
        <circle cx={505 + 250 * k} cy={1160 - 420 * k} r={34 - 8 * k} fill={DATINA.sol} stroke={CREMA} strokeWidth={6} />
      </Lienzo>
      <Cae en={M.gol + 2} desde="abajo" giro={4}><Rotulo x={64} y={1250} t={56} fondo={DATINA.sol} giro={-1}>{`${n0(datos.final.favor)} a ${n0(datos.final.contra)} a Australia, en los penales`}</Rotulo></Cae>
      <Rotulo x={64} y={1345} t={44}>{`${datos.final.lugar}, ${datos.final.fecha}`}</Rotulo>
    </Fondo>
  );
};

// ─── 10. La respuesta: la mejor de todos ─────────────────────────────────────────────────────────────────────────
const Entonces: React.FC = () => (
  <Fondo color={CELESTE} firma={TINTA}>
    <Estampa x={64} y={640} w={886} h={720} giro={-1.5}>
      <Img src={foto("aymar-final-2010-saludo")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "45% 40%" }} />
    </Estampa>
    <Lienzo><Cursiva x={62} y={352} t={92} color={TINTA}>Entonces</Cursiva></Lienzo>
    <Cae en={M.todos - 6} centro="45% 28%"><Lienzo><Afiche x={62} y={600} t={236} ancho={886} color={CREMA}>LA MEJOR</Afiche></Lienzo></Cae>
    <Cae en={M.todos + 2} desde="abajo" giro={5}><Rotulo x={64} y={1400} t={84} fondo={DATINA.sol} giro={-2}>es Luciana Aymar</Rotulo></Cae>
  </Fondo>
);

// ─── 11. El cierre: una sola pregunta y cuatro figuritas para discutir, por orden alfabético ──────────────────────
const FIGURITAS = [AYMAR, FANGIO, MARADONA, MESSI];
const Cierre: React.FC = () => (
  <Fondo color={DATINA.sol} firma={TINTA}>
    <Lienzo><Cursiva x={62} y={340} t={110} color={TINTA}>¿Estás de</Cursiva></Lienzo>
    <Cae en={M.acuerdo - 5}><Lienzo><Afiche x={62} y={590} t={230} ancho={886} color={TINTA}>ACUERDO?</Afiche></Lienzo></Cae>
    {FIGURITAS.map((g, i) => {
      const x = 64 + (i % 2) * 446;
      const y = 640 + Math.floor(i / 2) * 360;
      return (
        <Cae key={g.nombre} en={C.cierre + 6 + i * 4} centro={en100(x + 220, y + 170)} giro={i % 2 ? 12 : -12}>
          <Figurita {...g} x={x} y={y} ancho={420} alto={340} giro={i % 2 ? 1.6 : -1.6} />
        </Cae>
      );
    })}
    <Cae en={M.leemos - 3} desde="abajo" giro={8}><Etiqueta x={84} y={1346} w={800} giro={-2} semilla={10} filas={[{ rotulo: "Te leemos", valor: <span style={{ fontSize: 96, lineHeight: 0.95 }}>En los comentarios</span> }]} /></Cae>
  </Fondo>
);

const EFECTOS: Efecto[] = [
  ...Object.values(C).map((t) => camara(t)),
  ...[M.maradona, M.fangio, M.messi].map((t) => tic(t, 0.26)),
  ...Array.from({ length: datos.balones }, (_, i) => tic(caeBalon(i), 0.16)),
  ...[M.duena, M.f8, M.v5, M.t14, M.guinness, M.siempre, M.p376, M.g161, M.e36, M.uno, M.campeona, M.gol, M.todos].map((t) => dato(t, 0.34)),
  ...datos.fihAnios.map((_, i) => tic(M.f8 + 2 + i * 3, 0.14)),
  ...T.mundiales.map((_, i) => tic(M.mundiales + i * 4, 0.2)),
  ...T.champions.map((_, i) => tic(M.champions + i * 2, 0.16)),
  ...[...T.juegos, ...T.copas].map((_, i) => tic(caeAmerica(i), 0.16)),
  ...datos.medallas.map((_, i) => tic(M.m4 - 4 + i * 5, 0.2)),
  ...FIGURITAS.map((_, i) => tic(C.cierre + 8 + i * 4, 0.24)),
  tic(M.leemos, 0.26),
];

export const ReelAymar: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        <Escena desde={0} hasta={C.siempre}><Portada /></Escena>
        <Escena desde={C.siempre} hasta={C.duena}><Siempre /></Escena>
        <Escena desde={C.duena} hasta={C.varones} lado="izquierda"><Duena /></Escena>
        <Escena desde={C.varones} hasta={C.titulos}><Varones /></Escena>
        <Escena desde={C.titulos} hasta={C.medallas} lado="abajo"><Titulos /></Escena>
        <Escena desde={C.medallas} hasta={C.partidos} lado="izquierda"><Medallas /></Escena>
        <Escena desde={C.partidos} hasta={C.edad}><Partidos /></Escena>
        <Escena desde={C.edad} hasta={C.retiro} lado="izquierda"><Edad /></Escena>
        <Escena desde={C.retiro} hasta={C.entonces}><Retiro /></Escena>
        <Escena desde={C.entonces} hasta={C.cierre} lado="abajo"><Entonces /></Escena>
        <Escena desde={C.cierre} hasta={Infinity}><Cierre /></Escena>
      </Reloj.Provider>
      <CierreReel desde={M.datina} />
      <SonidoReel voz={VOZ.archivo} tiempos={VOZ.palabras} musica={musica} efectos={EFECTOS} />
    </AbsoluteFill>
  );
};
