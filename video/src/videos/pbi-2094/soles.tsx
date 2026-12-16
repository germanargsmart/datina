// La muestra del otro formato, el de los soles, con el mismo guion (26 de diciembre de 2026). El recorrido del sol son los años
// (sale en 1975 y se pone en 2094) y el tamaño, los dólares por habitante: la superficie es la cifra, siempre a la misma escala.
// La foto: licencias.ts, "buenos-aires-horizonte" (Michelle Maria, CC BY 3.0: va en los créditos).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import pbi from "../../datos/pbi.json";
import datos from "../../datos/pbi-2094.json";
import { DATINA } from "../../estilo/datina";
import { Afiche, Capa, CREMA, Cursiva, Fuente, Lienzo, saira, textura, TINTA } from "../comercio-afiches/materiales";
import { Rotulo } from "../voto-reel/papeles";

const { ini: INI, fin: FIN, anio: ANIO, lleva: LLEVA, faltan: FALTAN, cifras: C } = datos;
const SOL = DATINA.sol, NOCHE = "#141c3c", BM = "Banco Mundial, en dólares constantes de 2015";
const SERIE = pbi.largo.bancoMundial as unknown as Record<string, Record<string, number>>;
type Pais = "ARG" | "CHL" | "URY" | "COL";
const N: Record<Pais, string> = { ARG: "Argentina", CHL: "Chile", URY: "Uruguay", COL: "Colombia" };
const COLOR: Record<Pais, string> = { ARG: SOL, CHL: "#ff8f7a", URY: "#8fd0f5", COL: "#d3b1f2" };
export const TARDE = "linear-gradient(180deg,rgba(150,28,46,.94),rgba(201,72,38,.86) 45%,rgba(236,120,40,.72) 66%,rgba(236,120,40,.62))";
export const OSCURO = "linear-gradient(180deg,rgba(13,20,48,.97),rgba(34,38,92,.93) 45%,rgba(150,60,80,.72) 68%,rgba(150,60,80,.3))";
export const AMANECE = "linear-gradient(180deg,rgba(24,78,140,.95),rgba(60,130,190,.9) 45%,rgba(246,176,80,.65) 75%,rgba(246,176,80,.2))";

// ─── Piezas ─────────────────────────────────────────────────────────────────────────────────────────────────────
export const Cielo: React.FC<{ de: string; baja?: number; children: React.ReactNode }> = ({ de, baja = 330, children }) => (
  <AbsoluteFill>
    <Img src={staticFile("duplicar/cielo.jpg")} style={{ position: "absolute", top: 0, width: 1080, height: 1920 }} />
    <AbsoluteFill style={{ background: de }} />
    <Img src={staticFile("duplicar/edificios.png")} style={{ position: "absolute", top: baja, width: 1080, height: 1920 }} />
    {children}
    <Capa src={textura("plastico.png")} opacidad={0.16} />
  </AbsoluteFill>
);
const T: React.FC<{ children: React.ReactNode }> = ({ children }) => <Lienzo style={{ filter: "drop-shadow(0 5px 7px rgba(0,0,0,.35))" }}>{children}</Lienzo>;
const Nota: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => <div style={{ position: "absolute", left: 64, top: y, width: 890, fontFamily: saira, fontWeight: 800, fontSize: 40, lineHeight: 1.08, color: CREMA, textShadow: "0 3px 6px rgba(0,0,0,.45)" }}>{children}</div>;
export const Sol: React.FC<{ x: number; y: number; r: number; borde?: string; color?: string }> = ({ x, y, r, borde, color = SOL }) => (
  <>
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", backgroundColor: color, overflow: "hidden", boxShadow: `0 0 ${r * 0.5}px ${color}99` }}><Capa src={textura("papel.png")} modo="multiply" /></div>
    {borde ? <Lienzo><circle cx={x} cy={y} r={r} fill="none" stroke={borde} strokeWidth={8} /></Lienzo> : null}
  </>
);
export const Anio: React.FC<{ x: number; y: number; a: number; fondo?: string; color?: string }> = ({ x, y, a, fondo = TINTA, color = CREMA }) => <Rotulo centrado x={x} y={y} t={46} fondo={fondo} color={color}>{String(a)}</Rotulo>;
const Pronostico: React.FC<{ y: number }> = ({ y }) => <Rotulo x={62} y={y} t={42}>{`Si sigue al ritmo de ${INI} a ${FIN}. No es un pronóstico`}</Rotulo>;

// ─── Años: el recorrido del sol, de 1975 a 2094 ─────────────────────────────────────────────────────────────────
const CX = 505;
export const punto = (a: number, base: number, rx: number, ry: number) => { const g = (Math.PI * (a - INI)) / (ANIO - INI); return { x: CX - rx * Math.cos(g), y: base - ry * Math.sin(g) }; };
export const arco = (de: number, a: number, base: number, rx: number, ry: number) => `M${Array.from({ length: 61 }, (_, i) => { const p = punto(de + ((a - de) * i) / 60, base, rx, ry); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join("L")}`;
const Camino: React.FC<{ base: number; rx?: number; ry: number; r: number; ancho?: number }> = ({ base, rx = 390, ry, r, ancho = 24 }) => {
  const hoy = punto(FIN, base, rx, ry);
  return (
    <>
      <Lienzo>
        <path d={arco(FIN, ANIO, base, rx, ry)} fill="none" stroke={CREMA} strokeWidth={ancho * 0.5} strokeDasharray="4 26" strokeLinecap="round" />
        <path d={arco(INI, FIN, base, rx, ry)} fill="none" stroke={SOL} strokeWidth={ancho} strokeLinecap="round" />
        <path d={`M40 ${base} H970`} stroke={CREMA} strokeWidth={7} />
      </Lienzo>
      <Sol {...hoy} r={r} borde={CREMA} />
      <Anio x={CX - rx + 18} y={base + 18} a={INI} /><Anio x={CX + rx - 18} y={base + 18} a={ANIO} />
    </>
  );
};

// ─── Dólares: la superficie de cada sol, a la misma escala en 1975 y en 2025 ────────────────────────────────────
const radio = (v: number, R = 158) => R * Math.sqrt(v / 20000);
const PAISES = ["ARG", "CHL", "URY"] as const;
type De3 = (typeof PAISES)[number];
// De mayor a menor, con el mismo espacio de borde a borde
const fila = (a: number) => {
  const orden = [...PAISES].sort((p, q) => SERIE[q][a] - SERIE[p][a]), rs = orden.map((p) => radio(SERIE[p][a]));
  const libre = (886 - 2 * rs.reduce((s, r) => s + r, 0)) / 2;
  if (libre < 8) throw new Error(`Los soles no entran en la fila (${libre.toFixed(0)})`);
  let x = 62;
  return orden.map((p, i) => { const cx = x + rs[i]; x += 2 * rs[i] + libre; return { p, x: cx, r: rs[i] }; });
};
const Fila: React.FC<{ anio: number; y: number; cifras?: Record<De3, [string, string]>; antes?: boolean }> = ({ anio, y, cifras, antes }) => (
  <>
    {fila(anio).map(({ p, x, r }) => (
      <React.Fragment key={p}>
        <Sol x={x} y={y} r={r} borde={antes ? CREMA : undefined} />
        {antes ? <><Sol x={x} y={y} r={radio(SERIE[p][INI])} color="#b98a5a" /><Lienzo><circle cx={x} cy={y} r={radio(SERIE[p][INI])} fill="none" stroke={TINTA} strokeWidth={6} strokeDasharray="14 10" /></Lienzo></> : null}
        <Rotulo centrado x={x} y={y - 230} t={50}>{N[p]}</Rotulo>
        {cifras ? (
          <div style={{ position: "absolute", left: Math.min(x, 850) - 160, width: 320, top: y + 178, textAlign: "center", color: CREMA, fontFamily: saira, fontWeight: 900, lineHeight: 0.92, textShadow: "0 4px 8px rgba(0,0,0,.55)" }}>
            <div style={{ fontSize: 38, fontWeight: 800, minHeight: 36 }}>{cifras[p][0]}</div>
            <div style={{ fontSize: 98 }}>{cifras[p][1]}</div>
            <div style={{ fontSize: 42, fontWeight: 800 }}>dólares</div>
          </div>
        ) : null}
      </React.Fragment>
    ))}
  </>
);

// ─── Las líneas con su estela ───────────────────────────────────────────────────────────────────────────────────
const anios = (hasta: number) => Array.from({ length: hasta - INI + 1 }, (_, i) => INI + i);
type Caja = { x0: number; x1: number; y0: number; y1: number; max: number };
const Lineas: React.FC<{ paises: readonly Pais[]; hasta: number; caja: Caja; valor: (p: Pais, a: number) => number; R?: number; dy?: Partial<Record<Pais, number>>; extra?: (p: Pais) => string }> = ({ paises, hasta, caja: q, valor, R = 46, dy = {}, extra }) => {
  const x = (a: number) => q.x0 + ((a - INI) / (FIN - INI)) * (q.x1 - q.x0), y = (v: number) => q.y0 - (v / q.max) * (q.y0 - q.y1);
  return (
    <>
      <Lienzo>
        {paises.map((p) => <path key={p} d={`M${anios(hasta).map((a) => `${x(a).toFixed(1)} ${y(valor(p, a)).toFixed(1)}`).join("L")}`} fill="none" stroke={COLOR[p]} strokeWidth={15} strokeLinejoin="round" strokeLinecap="round" />)}
      </Lienzo>
      {paises.map((p) => { const r = radio(SERIE[p][hasta], R), px = x(hasta), py = y(valor(p, hasta)); return <React.Fragment key={p}><Sol x={px} y={py} r={r} borde={p === "ARG" ? CREMA : COLOR[p]} /><Rotulo x={px + r + 16} y={py - 30 + (dy[p] ?? 0)} t={44} fondo={COLOR[p]}>{N[p] + (extra?.(p) ?? "")}</Rotulo></React.Fragment>; })}
    </>
  );
};
const enDolares = (p: Pais, a: number) => SERIE[p][a];

// ─── Los cuadros ────────────────────────────────────────────────────────────────────────────────────────────────
const Gancho: React.FC = () => (
  <Cielo de={TARDE}>
    <T>
      <Cursiva x={62} y={340} t={80} color={CREMA}>A este ritmo, la Argentina</Cursiva>
      <Cursiva x={62} y={430} t={80} color={CREMA}>va a duplicar</Cursiva>
      <Afiche x={60} y={600} t={180} ancho={500} color={SOL}>RECIÉN EN</Afiche>
      <Afiche x={56} y={920} t={410} ancho={896} color={CREMA}>{String(ANIO)}</Afiche>
      <Cursiva x={62} y={1010} t={78} color={CREMA}>lo que producía por persona</Cursiva>
      <Cursiva x={62} y={1096} t={78} color={CREMA}>{`en ${INI}`}</Cursiva>
    </T>
    <Camino base={1400} ry={225} r={50} />
    <Pronostico y={1488} />
    <Fuente texto={BM} caja />
  </Cielo>
);
const Faltan: React.FC = () => (
  <Cielo de={TARDE}>
    <T>
      <Cursiva x={62} y={345} t={88} color={CREMA}>No es una exageración:</Cursiva>
      <Cursiva x={62} y={450} t={72} color={CREMA}>ya pasaron</Cursiva>
      <Afiche x={56} y={700} t={300} color={SOL}>{String(LLEVA)}</Afiche>
      <Afiche x={62} y={810} t={120} color={SOL}>AÑOS</Afiche>
      <Cursiva x={500} y={450} t={72} color={CREMA}>y nos faltarían</Cursiva>
      <Afiche x={494} y={700} t={300} color={CREMA}>{String(FALTAN)}</Afiche>
      <Afiche x={500} y={810} t={120} color={CREMA}>MÁS</Afiche>
    </T>
    <Camino base={1360} ry={390} r={78} ancho={34} />
    <Anio x={punto(FIN, 1360, 390, 390).x} y={1085} a={FIN} fondo={SOL} color={TINTA} />
    <Pronostico y={1470} />
    <Fuente texto={BM} caja />
  </Cielo>
);
const paso = (p: "URY" | "CHL") => Math.max(...anios(FIN).filter((a) => SERIE[p][a] <= SERIE.ARG[a])) + 1;
const Arriba: React.FC = () => {
  const q: Caja = { x0: 80, x1: 660, y0: 1390, y1: 730, max: 20000 }, lugar = (p: Pais, a: number) => ({ cx: q.x0 + ((a - INI) / LLEVA) * (q.x1 - q.x0), cy: q.y0 - (SERIE[p][a] / q.max) * (q.y0 - q.y1) });
  return (
    <Cielo de={OSCURO}>
      <T>
        <Cursiva x={62} y={345} t={84} color={CREMA}>Mientras tanto,</Cursiva>
        <Afiche x={60} y={530} t={200} ancho={888} color={SOL}>CHILE Y URUGUAY</Afiche>
        <Cursiva x={62} y={625} t={82} color={CREMA}>ya nos pasaron por arriba</Cursiva>
      </T>
      <Lineas paises={["ARG", "CHL", "URY"]} hasta={FIN} caja={q} valor={enDolares} dy={{ CHL: -22, ARG: 24 }} />
      <Lienzo>{(["URY", "CHL"] as const).map((p) => <circle key={p} {...lugar(p, paso(p))} r={24} fill="none" stroke={CREMA} strokeWidth={8} />)}</Lienzo>
      {(["URY", "CHL"] as const).map((p) => <Anio key={p} x={lugar(p, paso(p)).cx - (p === "URY" ? 96 : 10)} y={lugar(p, paso(p)).cy + (p === "URY" ? -76 : 92)} a={paso(p)} fondo={CREMA} color={TINTA} />)}
      <Nota y={664}>{`PBI por habitante, ${INI} a ${FIN}`}</Nota>
      <Anio x={116} y={1408} a={INI} /><Anio x={660} y={1408} a={FIN} />
      <Nota y={1490}>En blanco, desde cuándo nos superan sin interrupción</Nota>
      <Fuente texto={BM} caja />
    </Cielo>
  );
};
const En1975: React.FC = () => (
  <Cielo de={OSCURO}>
    <T>
      <Cursiva x={62} y={345} t={84} color={CREMA}>{`En ${INI},`}</Cursiva>
      <Cursiva x={62} y={440} t={76} color={CREMA}>descontando la inflación, la</Cursiva>
      <Afiche x={60} y={612} t={190} ancho={888} color={SOL}>ARGENTINA LIDERABA</Afiche>
      <Cursiva x={62} y={705} t={84} color={CREMA}>cómoda</Cursiva>
    </T>
    <Fila anio={INI} y={1060} cifras={{ ARG: ["casi", C.arg75], URY: ["", C.ury75], CHL: ["apenas", C.chl75] }} />
    <Nota y={1452}>Cada sol es el PBI por habitante: lo que produce el país en un año, dividido por su población</Nota>
    <Fuente texto={BM} caja />
  </Cielo>
);
const Corre = 2002;
const Reloj: React.FC = () => (
  <Cielo de={OSCURO}>
    <T>
      <Cursiva x={62} y={345} t={79} color={CREMA}>Pero mirá qué pasó cuando</Cursiva>
      <Cursiva x={62} y={442} t={79} color={CREMA}>empezó a correr el reloj</Cursiva>
      <Afiche x={56} y={760} t={400} ancho={896} color={CREMA}>{String(Corre)}</Afiche>
    </T>
    <Lineas paises={["CHL", "ARG", "URY"]} hasta={Corre} caja={{ x0: 80, x1: 780, y0: 1400, y1: 640, max: 20000 }} valor={enDolares} dy={{ URY: -58, ARG: 2, CHL: 62 }} />
    <Lienzo><path d="M60 1400 H950" stroke={CREMA} strokeWidth={7} /></Lienzo>
    <Anio x={116} y={1418} a={INI} /><Anio x={780} y={1418} a={FIN} />
    <Nota y={840}>PBI por habitante, año por año</Nota>
    <Fuente texto={BM} caja />
  </Cielo>
);
const Duplicaron: React.FC = () => {
  const q: Caja = { x0: 80, x1: 548, y0: 1500, y1: 720, max: 4.6 }, y2 = q.y0 - (2 / q.max) * (q.y0 - q.y1);
  const veces = (p: Pais, a: number) => SERIE[p][a] / SERIE[p][INI];
  const TRES = [["CHL", datos.chl], ["URY", datos.ury], ["COL", datos.col]] as const;
  return (
    <Cielo de={OSCURO}>
      <T>
        <Afiche x={60} y={440} t={220} ancho={888} color={COLOR.CHL}>CHILE DUPLICÓ</Afiche>
        <Cursiva x={62} y={540} t={78} color={CREMA}>lo que produce por persona</Cursiva>
        <Cursiva x={62} y={634} t={84} color={CREMA}>{`en ${datos.chl.anios} años`}</Cursiva>
      </T>
      <Lienzo><path d={`M40 ${y2} H970`} stroke={CREMA} strokeWidth={6} strokeDasharray="16 12" /></Lienzo>
      <Lineas paises={["COL", "URY", "CHL", "ARG"]} hasta={FIN} caja={q} valor={veces} R={42} dy={{ URY: -30, COL: 30 }} extra={(p) => (p === "ARG" ? ": todavía no" : `: ${TRES.find(([c]) => c === p)![1].anios} años`)} />
      <Lienzo>{TRES.map(([p, d]) => <circle key={p} cx={q.x0 + (d.anios / LLEVA) * (q.x1 - q.x0)} cy={y2} r={17} fill={CREMA} stroke={NOCHE} strokeWidth={6} />)}</Lienzo>
      <Rotulo x={62} y={y2 - 74} t={44}>{`El doble de ${INI}`}</Rotulo>
      <Fuente texto={BM} caja />
    </Cielo>
  );
};
const Hoy: React.FC = () => (
  <Cielo de={OSCURO}>
    <T>
      <Cursiva x={62} y={335} t={64} color={CREMA}>Creció apenas un tercio y quedó</Cursiva>
      <Afiche x={60} y={510} t={190} color={SOL}>DETRÁS</Afiche>
      <Cursiva x={62} y={600} t={76} color={CREMA}>de Uruguay y Chile</Cursiva>
    </T>
    <Rotulo x={700} y={390} t={104} fondo={TINTA} color={CREMA}>{String(FIN)}</Rotulo>
    <Fila anio={FIN} y={1000} cifras={{ ARG: ["pasó los", C.arg25], URY: ["superó los", C.ury25], CHL: ["roza los", C.chl25] }} />
    <Nota y={1452}>PBI por habitante, con los soles a la misma escala que en 1975</Nota>
    <Fuente texto={BM} caja />
  </Cielo>
);
const AEseRitmo: React.FC = () => {
  const B = 1360, R = 390, marcas = [["CHL", datos.chl.anios, 106, -30], ["URY", datos.ury.anios, -132, -62], ["COL", datos.col.anios, -120, -122]] as const;
  return (
    <Cielo de={TARDE}>
      <T>
        <Cursiva x={62} y={345} t={84} color={CREMA}>A ese ritmo, recién</Cursiva>
        <Cursiva x={62} y={440} t={84} color={CREMA}>duplicaría en</Cursiva>
        <Afiche x={56} y={720} t={330} ancho={760} color={CREMA}>{String(ANIO)}</Afiche>
      </T>
      <Camino base={B} rx={R} ry={R} r={62} ancho={30} />
      {marcas.map(([p, a, dx, dy]) => { const u = punto(INI + a, B, R, R); return <React.Fragment key={p}><Lienzo><circle cx={u.x} cy={u.y} r={20} fill={COLOR[p]} stroke={NOCHE} strokeWidth={6} /></Lienzo><Rotulo centrado x={u.x + dx + 20} y={u.y + dy} t={42} fondo={COLOR[p]}>{`${N[p]}: ${a}`}</Rotulo></React.Fragment>; })}
      <Rotulo centrado x={CX} y={1212} t={64} fondo={SOL}>{`Argentina: ${datos.arg.anios} años`}</Rotulo>
      <Nota y={1306}><span style={{ display: "block", width: 882, textAlign: "center" }}>del comienzo al final del recorrido</span></Nota>
      <Pronostico y={1470} />
      <Fuente texto={BM} caja />
    </Cielo>
  );
};
const MedioSiglo: React.FC = () => (
  <Cielo de={OSCURO}>
    <T>
      <Cursiva x={62} y={340} t={84} color={CREMA}>Medio siglo estancados</Cursiva>
      <Cursiva x={62} y={430} t={76} color={CREMA}>mientras Chile y Uruguay</Cursiva>
      <Afiche x={60} y={612} t={200} ancho={888} color={SOL}>CRECIERON MUCHO MÁS</Afiche>
    </T>
    <Fila anio={FIN} y={1050} antes />
    <Nota y={1290}>{`En marrón, lo que producían por habitante en ${INI}. En amarillo, lo que crecieron hasta ${FIN}`}</Nota>
    <Fuente texto={BM} caja />
  </Cielo>
);
const Brecha: React.FC = () => (
  <Cielo de={AMANECE} baja={120}>
    <T>
      <Cursiva x={62} y={400} t={92} color={CREMA}>¿Qué creés que explica</Cursiva>
      <Afiche x={60} y={690} t={320} ancho={888} color={CREMA}>ESTA BRECHA:</Afiche>
    </T>
    <Rotulo x={64} y={800} t={124} giro={-2} fondo={SOL}>la inflación,</Rotulo>
    <Rotulo x={150} y={1010} t={124} giro={1.5} fondo={SOL}>la política</Rotulo>
    <Rotulo x={64} y={1220} t={100} giro={-1} fondo={SOL}>o la falta de reglas claras?</Rotulo>
  </Cielo>
);
export const SOLES: { Esc: React.FC; firma: string }[] = [Gancho, Faltan, Arriba, En1975, Reloj, Duplicaron, Hoy, AEseRitmo, MedioSiglo, Brecha].map((Esc) => ({ Esc, firma: CREMA }));
