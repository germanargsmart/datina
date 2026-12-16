// "¿En qué creemos los argentinos?" (22 de diciembre de 2026). Guion: guiones/en-que-creemos-voz.md
// Un solo objeto para todas las cifras: una vela, y la altura de la cera es el porcentaje, siempre a la misma escala (ESC) y
// sobre su silueta de 100%. Los templos solo nombran al grupo: son piezas del rompecabezas de la portada (rompecabezas.tsx). Sin siluetas de personas.
// De dónde sale cada foto y su licencia: IMAGENES.md, en esta carpeta. Las fotos están en public/comercio-fotos/, que no se sube.
import React from "react";
import { AbsoluteFill, Img, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import datos from "../../datos/en-que-creemos.json";
import guion from "../../datos/en-que-creemos-voz.json";
import tiempos from "../../datos/en-que-creemos-40s-grave-palabras-final.json";
import { CierreSol } from "../../estilo/datina";
import { n0, n1 } from "../../estilo/textos";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, Capa, CREMA, Cursiva, Escena, Firma, Fuente, Lienzo, mapaDe, mono, posado, PROVINCIAS, Reloj, saira, textura, TINTA, tramo, useF } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";
import { REEL, SonidoReel, VELOCIDAD_CIERRE } from "../pbi-reels/sistema";
import { CENTRO, enFila, Haz, PiezaDe, Precarga, Tablero } from "./rompecabezas";
import { Asoma, Rasgado, Rotulo, SALE } from "../voto-reel/papeles";

const VOZ = tiempos as unknown as VozEditada;
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/en-que-creemos-voz.md");
const SOL = REEL.sol;
const CELESTE = "#4fa9de";
const NOCHE = "#1d2b4a";
const BORDO = "#7a2430";
const AZUL = "#2467a6";
const LADRILLO = "#a8492b";
const VERDE = "#1f6b57";
const PETROLEO = "#17475a";

// ─── Los datos ──────────────────────────────────────────────────────────────────────────────────────────────────
const { sinReligion: sin, catolicos: cat, evangelicos, mundo, desde: Y0, papa: Y1, hasta: Y2 } = datos;
const reg = (n: string) => datos.regiones.find((r) => r.nombre === n)?.porcentaje ?? NaN;
const [NOA, PAT] = [reg("Noroeste"), reg("Patagonia")];
const p0 = (v: number) => `${n0(v)}%`;
const p1 = (v: number) => `${n1(v)}%`;
const PERIODO = datos.periodo.replace("-", " a ");
const LATINO = (a: number | string) => `Latinobarómetro (${a}), 18 años o más`;
const PEW = `Pew (${mundo.anio}), todas las edades`;
const voz = guion.frases.map((x) => x.texto).join(" ");
for (const c of [`${Y0}, el ${p0(sin.antes)}`, `${Y2}, el ${p0(sin.hoy)}`, `el ${p0(cat.papa)} del país`, `el ${p0(cat.hoy)}.`, `son el ${p0(evangelicos)}`, `el ${p0(NOA)} es católico`, `Patagonia, el ${p0(PAT)}`]) if (!voz.includes(c)) throw new Error(`La voz ya no dice "${c}"`);

// Lo que la voz dice con palabras también tiene que salir de las tablas
const RESTO = 100 - cat.hoy - sin.hoy - evangelicos;
for (const [frase, vale] of [["uno de cada cuatro", Math.abs(sin.hoy - 25) < 2], ["una de cada cuatro personas", Math.abs(mundo.musulmanes.mundo - 25) < 2], ["no llegan al 3%", RESTO > 0 && RESTO < 3], ["a menos del 1%", mundo.musulmanes.argentina < 1]] as [string, boolean][])
  if (!vale || !voz.includes(frase)) throw new Error(`"${frase}" no coincide con los datos o ya no está en la voz`);

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const M = {
  en: cue("dios", "En"), dios: cue("dios", "Dios,"), mayoria: cue("dios", "mayoría."),
  pero: cue("distinto", "Pero"), creer: cue("distinto", "creer"), no: cue("distinto", "no"), tener: cue("distinto", "tener"), religion: cue("distinto", "religión."),
  en1: cue("antes", "En"), a1995: cue("antes", String(Y0)), c6: cue("antes", p0(sin.antes)), ninguna: cue("antes", "ninguna."),
  en2: cue("hoy", "En"), a2024: cue("hoy", String(Y2)), c26: cue("hoy", `${p0(sin.hoy)}:`), uno: cue("hoy", "uno"),
  medio: cue("papa", "En"), argentino: cue("papa", "argentino"), papa: cue("papa", "papa."),
  era: cue("era", "Era"), catolicos: cue("era", "católicos"), c77: cue("era", p0(cat.papa)), pais: cue("era", "país."),
  en3: cue("ahora", "En"), b2024: cue("ahora", String(Y2)), c63: cue("ahora", `${p0(cat.hoy)}.`),
  los: cue("evangelicos", "Los"), evan: cue("evangelicos", "evangélicos"), c9: cue("evangelicos", `${p0(evangelicos)}.`),
  judios: cue("otros", "Judíos,"), musulmanes: cue("otros", "musulmanes,"), budistas: cue("otros", "budistas"), otros: cue("otros", "otros"), juntos: cue("otros", "juntos,"), c3: cue("otros", "3%."),
  mundo: cue("islam", "En"), islam: cue("islam", "islam"), cuatro: cue("islam", "cuatro"), aca: cue("aca", "Acá,"), c1: cue("aca", "1%."),
  y: cue("territorio", "Y"), dos: cue("territorio", "dos"), noa: cue("noroeste", "Noroeste,"), c80: cue("noroeste", p0(NOA)), pat: cue("patagonia", "Patagonia,"), c55: cue("patagonia", `${p0(PAT)}.`),
  que: cue("abuelos", "¿Qué"), creencias: cue("abuelos", "creencias"), abuelos: cue("abuelos", "abuelos"), tuyas: cue("abuelos", "tuyas?"), leemos: cue("leemos", "Te"),
};
enOrden(Object.values(M));
const FIN = momentosCierreSitio(cue);
export const DURACION = duracionCierreSitio(VOZ, FIN);
const C = { dios: M.en - 6, distinto: M.pero, sin: M.en1 - 6, papa: M.medio - 6, cat: M.era, evan: M.los - 6, otros: M.judios, islam: M.mundo - 6, terr: M.y - 6, fin: M.que - 6 };
// Cada rótulo se ve entero 1,2 s (36 cuadros) antes de su corte, contados desde que terminó de entrar: `entra` + `dura`
const CAE = 12; // lo que tarda Cae
const ASOMA = 10; // lo que tarda Asoma
const LECTURA = 36;
const PAPA = M.papa - 13;
const LEEMOS = M.leemos - 14;
const cortos = ([
  ["mayoría", M.mayoria - 2, ASOMA, C.distinto], ["TENER RELIGIÓN", M.tener - 3, CAE, C.sin], ["26%", M.c26, CAE, C.papa], ["1 de cada 4", M.uno - 2, ASOMA, C.papa], ["PAPA", PAPA, CAE, C.cat],
  ["87%", M.pais, CAE, C.evan], ["63%", M.c63, CAE, C.evan], ["9%", M.c9 - 6, CAE, C.otros], ["budistas", M.budistas + 4, ASOMA, C.islam], ["3%", M.c3 - 4, CAE, C.islam], ["1 de cada 4 del mundo", M.cuatro, ASOMA, C.terr],
  ["0,9%", M.c1 - 6, CAE, C.terr], ["80%", M.c80, CAE, C.fin], ["55%", M.c55, CAE, C.fin], ["TUYAS", M.tuyas - 6, CAE, FIN.desde], ["te leemos", LEEMOS, ASOMA, FIN.desde],
] as [string, number, number, number][]).map(([n, entra, dura, corte]) => ({ n, ve: corte - entra - dura })).filter((x) => x.ve < LECTURA);
if (cortos.length) throw new Error(`Se ven menos de ${LECTURA} cuadros: ${cortos.map((x) => `${x.n} ${x.ve}`).join(", ")}`);

// ─── Las piezas ─────────────────────────────────────────────────────────────────────────────────────────────────
const Fondo: React.FC<{ color: string; firma?: string; fuente?: string; caja?: boolean; luz?: string; children: React.ReactNode }> = ({ color, firma = CREMA, fuente, caja, luz, children }) => (
  <AbsoluteFill style={{ backgroundColor: color }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    {luz ? <AbsoluteFill style={{ background: `radial-gradient(circle at ${luz}, rgba(255,205,110,.34), rgba(255,205,110,0) 52%)` }} /> : null}
    {children}
    <Capa src={textura("plastico.png")} opacidad={0.16} />
    {fuente ? <Fuente texto={fuente} color={firma} caja={caja} /> : null}
    <Firma color={firma} />
  </AbsoluteFill>
);

const PISO = 1476;
const ESC = 7.2; // píxeles por punto porcentual, en todas las escenas
const Llama: React.FC<{ x: number; y: number; t?: number; id: string }> = ({ x, y, t = 1, id }) => {
  const f = posado(useF() ?? 0);
  const v = Math.sin(f * 0.21 + random(id) * 9) * 0.6 + Math.sin(f * 0.47 + random(`${id}b`) * 9) * 0.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${t})`}>
      <circle r={150 + v * 9} cy={-58} fill={`url(#halo-${id})`} />
      <path d="M0 2V-20" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
      <g transform={`translate(0 -12) skewX(${v * 5}) scale(${1 - v * 0.04} ${1 + v * 0.07})`}>
        <path d="M0 0C-34-14-30-52-3-108 30-56 34-14 0 0Z" fill="#f0a11c" stroke={CREMA} strokeWidth={6} strokeLinejoin="round" />
        <path d="M0-3C-19-12-17-36-2-70 18-38 19-12 0-3Z" fill="#fff0b8" />
      </g>
      <defs><radialGradient id={`halo-${id}`}><stop offset="0" stopColor="#ffd98a" stopOpacity={0.62} /><stop offset="1" stopColor="#ffd98a" stopOpacity={0} /></radialGradient></defs>
    </g>
  );
};
// La vela: la cera mide pct × ESC. Detrás, la silueta punteada de 100%
const Vela: React.FC<{ id: string; x: number; pct: number; en: number; w?: number; cera?: string; silueta?: string | null; dura?: number }> = ({ id, x, pct, en, w = 168, cera = "#f3e6c8", silueta = CREMA, dura = 16 }) => {
  const f = useF() ?? 0;
  const k = tramo(f, en, dura, SALE);
  const h = pct * ESC * k;
  const o = Math.min(13, h / 2 + 1);
  const arriba = PISO - h;
  const gota = (dx: number, largo: number) => (h > largo + 40 ? <path d={`M${dx - 13} ${arriba + 4}h26v${largo}a13 13 0 0 1-26 0Z`} fill="#fff8e4" opacity={0.75} /> : null);
  return (
    <g>
      {silueta ? <rect x={x - w / 2} y={PISO - 100 * ESC} width={w} height={100 * ESC} rx={14} fill={silueta} fillOpacity={pct < 40 ? 0.09 : 0.16} stroke={silueta} strokeOpacity={pct < 40 ? 0.6 : 0} strokeWidth={4} strokeDasharray="13 12" /> : null}
      {k > 0 ? (
        <g>
          <defs><linearGradient id={`cera-${id}`}><stop offset="0" stopColor="#3a1d00" stopOpacity={0.3} /><stop offset="0.3" stopColor="#fff" stopOpacity={0.25} /><stop offset="0.65" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#3a1d00" stopOpacity={0.36} /></linearGradient></defs>
          <g style={{ filter: "drop-shadow(0 9px 9px rgba(0,0,0,.4))" }}>
            <rect x={x - w / 2} y={arriba} width={w} height={h} rx={o} fill={cera} stroke="#fffaf0" strokeWidth={h > 20 ? 7 : 3} paintOrder="stroke" />
            <rect x={x - w / 2} y={arriba} width={w} height={h} rx={o} fill={`url(#cera-${id})`} />
            {gota(x - w * 0.3, 62)}{gota(x + w * 0.26, 104)}{gota(x + w * 0.02, 34)}
          </g>
          <Llama x={x} y={arriba + 2} t={0.86 * Math.min(1, k * 1.5)} id={id} />
        </g>
      ) : null}
    </g>
  );
};
const Repisa: React.FC<{ children?: React.ReactNode }> = () => (
  <g style={{ filter: "drop-shadow(0 10px 10px rgba(0,0,0,.4))" }}>
    <defs><pattern id="kraft-repisa" width={1080} height={1920} patternUnits="userSpaceOnUse"><image href={textura("kraft.jpg")} width={1080} height={1920} preserveAspectRatio="none" /></pattern></defs>
    <rect x={-20} y={PISO} width={1120} height={64} fill="url(#kraft-repisa)" /><rect x={-20} y={PISO} width={1120} height={5} fill="#fffaf0" opacity={0.8} />
  </g>
);
const Pie: React.FC<{ x: number; children: React.ReactNode }> = ({ x, children }) => <text x={x} y={PISO + 48} textAnchor="middle" fontFamily={saira} fontWeight={900} fontSize={48} fill={TINTA}>{children}</text>;
const Cifra: React.FC<{ x: number; pct: number; en: number; t?: number; color?: string; children: React.ReactNode }> = ({ x, pct, en, t = 128, color = CREMA, children }) => <Cae en={en} centro={`${(x / 1080) * 100}% ${((PISO - pct * ESC) / 1920) * 100}%`}><Lienzo style={{ filter: "drop-shadow(0 5px 5px rgba(0,0,0,.35))" }}><Afiche x={x} y={PISO - pct * ESC - 124} t={t} ancla="middle" color={color} gastada={false}>{children}</Afiche></Lienzo></Cae>;
const Nota: React.FC<{ x: number; y: number; w?: number; color?: string; children: React.ReactNode }> = ({ x, y, w = 846, color = CREMA, children }) => <div style={{ position: "absolute", left: x, top: y, width: w, fontFamily: mono, fontWeight: 700, fontSize: 27, lineHeight: 1.3, color }}>{children}</div>;

const Rayos: React.FC<{ cx: number; cy: number; r: number; color: string; o?: number }> = ({ cx, cy, r, color, o = 1 }) => {
  const f = useF() ?? 0;
  return <g transform={`translate(${cx} ${cy}) rotate(${posado(f) * 0.12})`} opacity={o}>{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M0 0L${-r * 0.05} ${-r}L${r * 0.05} ${-r}Z`} fill={color} transform={`rotate(${i * 15})`} />)}</g>;
};

// ─── 1. La portada: el rompecabezas que eligió el autor. La pieza lisa encaja cuando la voz dice "argentinos" ──────
const ENCAJA = cue("pregunta", "argentinos?") + 10;
const Portada: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <Fondo color={CELESTE} firma={TINTA}>
      <Lienzo>
        <Haz cx={CENTRO.x} cy={CENTRO.y} o={0.2} giro={posado(f) * 0.12} />
        <Tablero encaja={ENCAJA} />
        <Cursiva x={60} y={366} t={100} color={TINTA}>¿En qué</Cursiva>
        <Afiche x={62} y={566} t={236} ancho={846} color={CREMA}>CREEMOS</Afiche>
        <Cursiva x={60} y={644} t={80} color={TINTA}>los</Cursiva>
        <Afiche x={62} y={806} t={196} ancho={846} color={TINTA}>ARGENTINOS?</Afiche>
      </Lienzo>
    </Fondo>
  );
};

// ─── 2. En Dios ─────────────────────────────────────────────────────────────────────────────────────────────────
const Dios: React.FC = () => {
  const [menor, mayor] = mundo.enDios;
  return (
    <Fondo color={BORDO} fuente={`CONICET (${menor.anio}) y Pew (${mayor.anio}), adultos`} luz="50% 45%">
      <Lienzo><Rayos cx={700} cy={PISO - menor.porcentaje * ESC - 40} r={1500} color="#ffcf6e" o={0.17} /><Vela id="dios" x={700} pct={menor.porcentaje} en={C.dios - 8} w={236} dura={20} /><Repisa /></Lienzo>
      <Lienzo><Cursiva x={60} y={420} t={130} color={CREMA}>En</Cursiva></Lienzo>
      <Cae en={M.dios - 4} centro="25% 28%"><Lienzo><Afiche x={62} y={690} t={300} ancho={470} color={SOL}>DIOS,</Afiche></Lienzo></Cae>
      <Asoma en={M.dios + 14}><Lienzo><Cursiva x={60} y={800} t={92} color={CREMA}>la gran</Cursiva></Lienzo></Asoma>
      <Asoma en={M.mayoria - 5}><Lienzo><Cursiva x={60} y={900} t={108} color={CREMA}>mayoría</Cursiva></Lienzo></Asoma>
      <Asoma en={M.mayoria - 2}><Nota x={64} y={1000} w={480}>{`${p0(menor.porcentaje)} en ${menor.anio} y ${p0(mayor.porcentaje)} en ${mayor.anio}, en dos encuestas distintas`}</Nota></Asoma>
    </Fondo>
  );
};

// ─── 3. Creer no es lo mismo que tener religión ─────────────────────────────────────────────────────────────────
const Distinto: React.FC = () => {
  const f = useF() ?? 0;
  const abre = tramo(f, M.no - 4, 10, SALE);
  return (
    <Fondo color={NOCHE} luz="68% 34%">
      <Lienzo><Llama id="creer" x={760} y={690} t={2.7} /></Lienzo>
      <Cae en={M.creer - 4} centro="28% 28%"><Lienzo><Afiche x={62} y={600} t={280} ancho={520} color={CREMA}>CREER</Afiche></Lienzo></Cae>
      <AbsoluteFill style={{ transform: `translateY(${(1 - abre) * 1100}px)` }}>
        <Rasgado borde={840} tapa="abajo" color={SOL} semilla="creer" />
        <Lienzo><Cursiva x={60} y={985} t={92} color={TINTA}>no es lo mismo que</Cursiva></Lienzo>
        <Lienzo>{["judios", "catolicos", "musulmanes", "evangelicos"].map((g, i) => <PiezaDe key={g} grupo={g} clave={`dist-${g}`} x={64 + i * 211} y={1290} L={211} en={M.tener - 6 + i * 2} bordes={enFila(i, 4)} />)}</Lienzo>
      </AbsoluteFill>
      <Cae en={M.tener - 3} centro="45% 58%"><Lienzo><Afiche x={62} y={1180} t={190} ancho={846} color={TINTA}>TENER RELIGIÓN</Afiche></Lienzo></Cae>
    </Fondo>
  );
};

// ─── 4. Sin religión: 1995 y 2024 ───────────────────────────────────────────────────────────────────────────────
const Sin: React.FC = () => (
  <Fondo color={NOCHE} fuente={LATINO(`${Y0} y ${Y2}`)} luz="60% 72%">
    <Lienzo><Cursiva x={60} y={360} t={78} color={CREMA}>Adultos argentinos</Cursiva></Lienzo>
    <Cae en={C.sin + 4} centro="45% 26%"><Lienzo><Afiche x={62} y={540} t={190} ancho={846} color={SOL}>SIN RELIGIÓN</Afiche></Lienzo></Cae>
    <Lienzo><Vela id="sin95" x={270} pct={sin.antes} en={M.c6 - 4} w={210} /><Vela id="sin24" x={690} pct={sin.hoy} en={M.c26 - 4} w={210} /><Repisa /><Pie x={270}>{Y0}</Pie>{(useF() ?? 0) >= M.a2024 ? <Pie x={690}>{Y2}</Pie> : null}</Lienzo>
    <Cifra x={270} pct={sin.antes} en={M.c6}>{p0(sin.antes)}</Cifra>
    <Cifra x={690} pct={sin.hoy} en={M.c26} t={190} color={SOL}>{p0(sin.hoy)}</Cifra>
    <Asoma en={M.uno - 2}><Rotulo x={690} y={790} t={64} centrado giro={-2} fondo={SOL}>1 de cada 4</Rotulo></Asoma>
    <Nota x={64} y={606}>La altura de la vela es el porcentaje</Nota>
  </Fondo>
);

// ─── 5. El papa ─────────────────────────────────────────────────────────────────────────────────────────────────
const CABEZA = { x: 500, y: 1190 };
const AURA = { x: CABEZA.x + 150 * Math.SQRT1_2, y: CABEZA.y - 150 * Math.SQRT1_2, r: 284 };
const Papa: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <Fondo color={CELESTE} firma={TINTA}>
      {/* La aureola: el sol detrás de la cabeza, corrido a 45 grados hacia arriba y a la derecha de quien mira (el autor, 22/12/2026) */}
      <Lienzo><Rayos cx={AURA.x} cy={AURA.y} r={1400} color="#fff4cf" o={0.25} /><circle cx={AURA.x} cy={AURA.y} r={AURA.r} fill={SOL} /><circle cx={AURA.x} cy={AURA.y} r={AURA.r - 24} fill="none" stroke={CREMA} strokeWidth={7} /></Lienzo>
      <Img src={staticFile("comercio-fotos/francisco-recorte.png")} style={{ position: "absolute", left: -30, top: 920 + (1 - tramo(f, C.papa + 2, 12, SALE)) * 900, width: 1140, maxWidth: "none", filter: "drop-shadow(0 18px 18px rgba(0,0,0,.42))" }} />
      <Rasgado borde={1690} tapa="abajo" color={AZUL} semilla="papa" />
      <Cae en={M.argentino - 6} centro="45% 24%"><Lienzo><Cursiva x={60} y={372} t={100} color={TINTA}>Un</Cursiva><Afiche x={190} y={392} t={150} ancho={718} color={CREMA}>ARGENTINO</Afiche></Lienzo></Cae>
      <Asoma en={M.argentino + 10}><Lienzo><Cursiva x={60} y={500} t={96} color={TINTA}>llegó a ser</Cursiva></Lienzo></Asoma>
      <Cae en={PAPA} centro="45% 36%"><Lienzo><Afiche x={62} y={780} t={320} ancho={846} color={TINTA}>PAPA</Afiche></Lienzo></Cae>
    </Fondo>
  );
};

// ─── 6. Católicos: 2013 y 2024, con 1995 al costado ─────────────────────────────────────────────────────────────
const Catolicos: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <Fondo color={AZUL} fuente={LATINO(`${Y0}, ${Y1} y ${Y2}`)} luz="50% 50%">
      <Lienzo><Afiche x={62} y={452} t={196} ancho={846} color={CREMA}>CATÓLICOS</Afiche></Lienzo>
      <Lienzo>
        {f >= M.pais - 4 ? <Vela id="cat95" x={170} pct={cat.antes} en={M.pais - 4} w={130} cera="#cfc6ae" silueta={null} /> : null}
        <Vela id="cat13" x={470} pct={cat.papa} en={M.c77 - 8} w={200} /><Vela id="cat24" x={790} pct={cat.hoy} en={M.c63 - 8} w={200} />
        <Repisa />{f >= M.pais - 4 ? <Pie x={170}>{Y0}</Pie> : null}<Pie x={470}>{Y1}</Pie>{f >= M.b2024 ? <Pie x={790}>{Y2}</Pie> : null}
      </Lienzo>
      <Cifra x={170} pct={cat.antes} en={M.pais} t={84}>{p0(cat.antes)}</Cifra>
      <Cifra x={470} pct={cat.papa} en={M.c77}>{p0(cat.papa)}</Cifra>
      <Cifra x={790} pct={cat.hoy} en={M.c63} t={180} color={SOL}>{p0(cat.hoy)}</Cifra>
    </Fondo>
  );
};

// ─── 7. Evangélicos ─────────────────────────────────────────────────────────────────────────────────────────────
const Evangelicos: React.FC = () => (
  <Fondo color={LADRILLO} fuente={LATINO(Y2)} luz="75% 72%">
    <Cae en={M.evan - 4} centro="45% 24%"><Lienzo><Afiche x={62} y={470} t={196} ancho={846} color={CREMA}>EVANGÉLICOS</Afiche></Lienzo></Cae>
    <Lienzo><PiezaDe grupo="evangelicos" clave="evan-pieza" x={82} y={PISO - 442} L={440} en={C.evan + 2} bordes={[1, 1, 0, -1]} lado="izquierda" /></Lienzo>
    <Lienzo><Vela id="evan" x={765} pct={evangelicos} en={M.c9 - 12} w={210} /><Repisa /><Pie x={765}>{Y2}</Pie></Lienzo>
    <Cifra x={765} pct={evangelicos} en={M.c9 - 6} t={210} color={SOL}>{p0(evangelicos)}</Cifra>
  </Fondo>
);

// ─── 8. Judíos, musulmanes, budistas y otros credos ─────────────────────────────────────────────────────────────
const Otros: React.FC = () => {
  const grupos = [
    { id: "judios", x: 64, w: 282, en: M.judios - 6, nombre: "Judíos", pct: p1(mundo.judios.argentina) },
    { id: "musulmanes", x: 346, w: 282, en: M.musulmanes - 6, nombre: "Musulmanes", pct: p1(mundo.musulmanes.argentina) },
    { id: "budistas", x: 628, w: 282, en: M.budistas - 6, nombre: "Budistas", pct: "menos de 0,1%" },
  ];
  return (
    <Fondo color={VERDE} fuente={`${LATINO(Y2)}, y Pew`}>
      {grupos.map((g, i) => (
        <React.Fragment key={g.id}>
          <Lienzo><PiezaDe grupo={g.id} clave={`otros-${g.id}`} x={g.x} y={424} L={g.w} en={g.en} bordes={enFila(i, 3)} /></Lienzo>
          <Asoma en={g.en + 5}><Rotulo x={g.x + g.w / 2} y={734} t={44} centrado>{g.nombre}</Rotulo><div style={{ position: "absolute", left: g.x, top: 808, width: g.w, textAlign: "center", fontFamily: mono, fontWeight: 700, fontSize: 30, color: CREMA }}>{g.pct}</div></Asoma>
        </React.Fragment>
      ))}
      <Asoma en={M.budistas + 4}><Nota x={64} y={858}>{`Por religión: ${PEW}`}</Nota></Asoma>
      <Asoma en={M.otros - 2}><Lienzo><Cursiva x={60} y={1008} t={80} color={CREMA}>y otros credos,</Cursiva></Lienzo></Asoma>
      <Asoma en={M.juntos - 2}><Lienzo><Cursiva x={60} y={1094} t={80} color={CREMA}>juntos,</Cursiva></Lienzo></Asoma>
      <Asoma en={M.juntos + 14}><Lienzo><Cursiva x={60} y={1180} t={80} color={CREMA}>no llegan al</Cursiva></Lienzo></Asoma>
      <Cae en={M.c3 - 4} centro="25% 68%"><Lienzo><Afiche x={62} y={1430} t={300} color={SOL}>3%</Afiche></Lienzo></Cae>
      <Lienzo><Vela id="otros" x={765} pct={RESTO} en={M.c3 - 8} w={190} silueta={null} /><Repisa /></Lienzo>
    </Fondo>
  );
};

// ─── 9. El islam, en el mundo y acá ─────────────────────────────────────────────────────────────────────────────
const Islam: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <Fondo color={PETROLEO} fuente={PEW} luz="30% 72%">
      <Cae en={M.islam - 5} centro="30% 24%"><Lienzo><Cursiva x={60} y={350} t={84} color={CREMA}>El</Cursiva><Afiche x={62} y={560} t={236} ancho={500} color={CREMA}>ISLAM</Afiche></Lienzo></Cae>
      <Lienzo><PiezaDe grupo="musulmanes" clave="islam-pieza" x={618} y={318} L={290} en={M.islam - 3} bordes={[0, 0, 1, -1]} lado="derecha" /></Lienzo>
      <Lienzo><Vela id="mundo" x={270} pct={mundo.musulmanes.mundo} en={M.cuatro - 14} w={210} /><Vela id="aca" x={690} pct={mundo.musulmanes.argentina} en={M.c1 - 12} w={210} silueta={f >= M.aca - 3 ? CREMA : null} /><Repisa /><Pie x={270}>En el mundo</Pie>{f >= M.aca - 3 ? <Pie x={690}>En la Argentina</Pie> : null}</Lienzo>
      <Cifra x={270} pct={mundo.musulmanes.mundo} en={M.cuatro - 8} t={150}>{p0(mundo.musulmanes.mundo)}</Cifra>
      <Asoma en={M.cuatro}><Rotulo x={270} y={810} t={60} centrado giro={-2} fondo={SOL}>1 de cada 4</Rotulo></Asoma>
      <Cifra x={690} pct={mundo.musulmanes.argentina} en={M.c1 - 6} t={190} color={SOL}>{p1(mundo.musulmanes.argentina)}</Cifra>
    </Fondo>
  );
};

// ─── 10. El territorio: una escena entera, para poder sacarla ───────────────────────────────────────────────────
const NOROESTE = ["10", "38", "46", "66", "86", "90"]; // Catamarca, Jujuy, La Rioja, Salta, Santiago del Estero y Tucumán
const PATAGONIA = ["26", "58", "62", "78", "94"]; // Chubut, Neuquén, Río Negro, Santa Cruz y Tierra del Fuego
const MAPA = mapaDe(PROVINCIAS.map((p) => p.codigo), 450, 850);
const Territorio: React.FC = () => {
  const f = useF() ?? 0;
  const pinta = (c: string) => (NOROESTE.includes(c) && f >= M.noa - 3 ? BORDO : PATAGONIA.includes(c) && f >= M.pat - 3 ? AZUL : "#fff6dc");
  return (
    <Fondo color={SOL} firma={TINTA} fuente={`Latinobarómetro (${PERIODO}), 18 años o más`}>
      <Lienzo><Cursiva x={60} y={350} t={80} color={TINTA}>El territorio cuenta</Cursiva></Lienzo>
      <Cae en={M.dos - 4} centro="45% 25%"><Lienzo><Afiche x={62} y={530} t={186} ancho={846} color={TINTA}>DOS HISTORIAS</Afiche></Lienzo></Cae>
      <Lienzo>
        <g transform={`translate(58 ${PISO - 866})`} style={{ filter: "drop-shadow(0 9px 8px rgba(0,0,0,.35))" }}>
          {MAPA.map((p) => <path key={`b${p.codigo}`} d={p.d} fill="none" stroke="#fffaf0" strokeWidth={13} strokeLinejoin="round" />)}
          {MAPA.map((p) => <path key={p.codigo} d={p.d} fill={pinta(p.codigo)} stroke="#8c7b55" strokeWidth={1.6} strokeLinejoin="round" />)}
        </g>
        {f >= M.noa - 3 ? <Vela id="noa" x={628} pct={NOA} en={M.c80 - 8} w={160} cera="#b5525e" silueta={TINTA} /> : null}
        {f >= M.pat - 3 ? <Vela id="pat" x={830} pct={PAT} en={M.c55 - 8} w={160} cera="#5b97cc" silueta={TINTA} /> : null}
        <Repisa />{f >= M.noa - 3 ? <text x={628} y={PISO + 45} textAnchor="middle" fontFamily={saira} fontWeight={900} fontSize={40} fill={BORDO}>Noroeste</text> : null}{f >= M.pat - 3 ? <text x={830} y={PISO + 45} textAnchor="middle" fontFamily={saira} fontWeight={900} fontSize={40} fill={AZUL}>Patagonia</text> : null}
      </Lienzo>
      <Cifra x={628} pct={NOA} en={M.c80} t={112} color={BORDO}>{p0(NOA)}</Cifra>
      <Cifra x={830} pct={PAT} en={M.c55} t={112} color={AZUL}>{p0(PAT)}</Cifra>
      <Asoma en={M.c80 + 2}><Rotulo x={729} y={588} t={50} centrado>Católicos</Rotulo></Asoma>
    </Fondo>
  );
};

// ─── 11. La pregunta ────────────────────────────────────────────────────────────────────────────────────────────
const Pregunta: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <Fondo color={NOCHE} luz="45% 62%">
      <Lienzo><Cursiva x={60} y={380} t={120} color={CREMA}>¿Qué cambió</Cursiva></Lienzo>
      <Asoma en={M.creencias - 12}><Lienzo><Cursiva x={60} y={476} t={78} color={CREMA}>entre las creencias de</Cursiva></Lienzo></Asoma>
      <Cae en={M.abuelos - 4} centro="45% 33%"><Lienzo><Afiche x={62} y={680} t={214} ancho={846} color={SOL}>TUS ABUELOS</Afiche></Lienzo></Cae>
      <Cae en={M.tuyas - 6} centro="45% 42%"><Lienzo><Cursiva x={60} y={800} t={104} color={CREMA}>y las</Cursiva><Afiche x={330} y={830} t={190} ancho={578} color={CREMA}>TUYAS?</Afiche></Lienzo></Cae>
      <Lienzo>
        {f >= M.abuelos - 4 ? <Vela id="abuelos" x={290} pct={52} en={M.abuelos - 4} w={200} silueta={null} cera="#cfc6ae" /> : null}
        {f >= M.tuyas - 6 ? <Vela id="vos" x={690} pct={52} en={M.tuyas - 6} w={200} silueta={null} /> : null}
        <Repisa />{f >= M.abuelos ? <Pie x={290}>Tus abuelos</Pie> : null}{f >= M.tuyas ? <Pie x={690}>Vos</Pie> : null}
      </Lienzo>
      <Asoma en={LEEMOS}><Rotulo x={490} y={1290} t={62} centrado giro={-2} fondo={SOL}>Te leemos en los comentarios</Rotulo></Asoma>
    </Fondo>
  );
};

// ─── 12. El cierre: la frase va solo en la voz, y la dirección, chica y blanca debajo del logo, como en los videos de
// PISA y del sueldo docente (el autor, 22/12/2026: "así unificamos") ─────────────────────────────────────────────
const Cierre: React.FC = () => <Sequence from={FIN.desde} layout="none"><CierreSol velocidad={VELOCIDAD_CIERRE} /></Sequence>;

// ─── El montaje. El sonido va contenido: el tono es solemne ─────────────────────────────────────────────────────
const EFECTOS: Efecto[] = [
  ...[C.dios, C.distinto, C.papa, C.cat, C.evan, C.otros, C.islam, C.terr, C.fin].map((t) => camara(t, 0.14)),
  { archivo: "papel" as const, desde: M.no - 4, volumen: 0.2 },
  ...[M.c26, M.papa, M.c63].map((t) => dato(t, 0.2)), ...[M.c6, M.c77, M.c9, M.judios, M.musulmanes, M.budistas, M.c3, M.cuatro, M.c1, M.c80, M.c55, M.leemos].map((t) => tic(t, 0.18)),
];
export const ReelCreemos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Precarga />
      <Reloj.Provider value={f}>
        <Escena desde={0} hasta={C.dios}><Portada /></Escena>
        <Escena desde={C.dios} hasta={C.distinto}><Dios /></Escena>
        <Escena desde={C.distinto} hasta={C.sin} lado="abajo"><Distinto /></Escena>
        <Escena desde={C.sin} hasta={C.papa}><Sin /></Escena>
        <Escena desde={C.papa} hasta={C.cat} lado="abajo"><Papa /></Escena>
        <Escena desde={C.cat} hasta={C.evan}><Catolicos /></Escena>
        <Escena desde={C.evan} hasta={C.otros}><Evangelicos /></Escena>
        <Escena desde={C.otros} hasta={C.islam}><Otros /></Escena>
        <Escena desde={C.islam} hasta={C.terr}><Islam /></Escena>
        <Escena desde={C.terr} hasta={C.fin} lado="abajo"><Territorio /></Escena>
        <Escena desde={C.fin} hasta={Infinity}><Pregunta /></Escena>
      </Reloj.Provider>
      <Cierre />
      <SonidoReel voz="voz/en-que-creemos-40s-grave-final.wav" tiempos={VOZ} musica="tangoDeManzana" efectos={EFECTOS} />
    </AbsoluteFill>
  );
};
