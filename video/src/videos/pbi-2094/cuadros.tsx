// Los cuadros fijos de "Recién en 2094" (26 de diciembre de 2026), para que el autor vea el guion con las imágenes antes de grabar.
// Dos medidas y una forma para cada una, siempre la misma: los AÑOS son barras acostadas (fondo naranja) y los DÓLARES por
// habitante, columnas (fondo verde). Todo en la tela de la bandera de cada país, como en el reel del mayor socio comercial.
import React from "react";
import { AbsoluteFill, Img } from "remotion";
import pbi from "../../datos/pbi.json";
import datos from "../../datos/pbi-2094.json";
import { DATINA } from "../../estilo/datina";
import { Afiche, Capa, CREMA, Cursiva, estrella, Firma, Fuente, Lienzo, saira, textura, TINTA } from "../comercio-afiches/materiales";
import { Rotulo } from "../voto-reel/papeles";
import { SOLES } from "./soles";

const { ini: INI, fin: FIN, anio: ANIO, lleva: LLEVA, faltan: FALTAN, cifras: C } = datos;
export const NARANJA = "#d95f2b", VERDE = "#0c4f49", SOL = DATINA.sol;
const BM = "Banco Mundial, en dólares constantes de 2015";
export const SERIE = pbi.largo.bancoMundial as unknown as Record<string, Record<string, number>>;
export type Pais = "ARG" | "CHL" | "URY" | "COL";
export const N: Record<Pais, string> = { ARG: "Argentina", CHL: "Chile", URY: "Uruguay", COL: "Colombia" };

// ─── Piezas ─────────────────────────────────────────────────────────────────────────────────────────────────────
export const Fondo: React.FC<{ color: string; rayas?: boolean; children: React.ReactNode }> = ({ color, rayas = true, children }) => (
  <AbsoluteFill style={{ backgroundColor: color }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    {children}
    {rayas ? <Capa src={textura("plastico.png")} opacidad={0.16} /> : null}
  </AbsoluteFill>
);
export const T: React.FC<{ children: React.ReactNode }> = ({ children }) => <Lienzo style={{ filter: "drop-shadow(0 5px 7px rgba(0,0,0,.3))" }}>{children}</Lienzo>;
export const Nota: React.FC<{ x: number; y: number; w?: number; color?: string; t?: number; children: React.ReactNode }> = ({ x, y, w = 890, color = CREMA, t = 40, children }) => <div style={{ position: "absolute", left: x, top: y, width: w, fontFamily: saira, fontWeight: 800, fontSize: t, lineHeight: 1.08, color }}>{children}</div>;
const sol = (x: number, y: number, r: number) => <><path d={estrella(x, y, r)} fill="#F6B40E" /><path d={estrella(x, y, r, 36)} fill="#F6B40E" /><circle cx={x} cy={y} r={r * 0.55} fill="#F6B40E" stroke="#85340A" strokeWidth={r * 0.06} /></>;
// La bandera a lo largo de una tira de `w` por `h`
export const BANDERA: Record<Pais, (w: number, h: number) => React.ReactNode> = {
  ARG: (w, h) => <><rect width={w} height={h} fill="#6CACE4" /><rect y={h / 3} width={w} height={h / 3} fill="#fff" />{sol(w / 2, h / 2, h * 0.15)}</>,
  CHL: (w, h) => <><rect width={w} height={h / 2} fill="#fff" /><rect y={h / 2} width={w} height={h / 2} fill="#DA291C" /><rect width={h / 2} height={h / 2} fill="#0032A0" /><path d={estrella(h / 4, h / 4, h * 0.15)} fill="#fff" /></>,
  URY: (w, h) => <><rect width={w} height={h} fill="#fff" />{[1, 3, 5, 7].map((i) => <rect key={i} y={(i * h) / 9} width={w} height={h / 9} fill="#0038A8" />)}<rect width={(h * 5) / 9} height={(h * 5) / 9} fill="#fff" />{sol((h * 5) / 18, (h * 5) / 18, h * 0.2)}</>,
  COL: (w, h) => <><rect width={w} height={h} fill="#FFCD00" /><rect y={h / 2} width={w} height={h / 4} fill="#003087" /><rect y={(h * 3) / 4} width={w} height={h / 4} fill="#C8102E" /></>,
};
export const Tira: React.FC<{ p: Pais; x: number; y: number; w: number; h: number; parada?: boolean; gris?: number }> = ({ p, x, y, w, h, parada, gris = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", boxShadow: "0 14px 20px rgba(0,0,0,.42)", outline: `5px solid ${CREMA}` }}>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>{parada ? <g transform={`translate(${w} 0) rotate(90)`}>{BANDERA[p](h, w)}</g> : BANDERA[p](w, h)}</svg>
    {/* lo que ya tenía en 1975, en cartón: queda a la vista solo lo que creció */}
    {gris ? <Img src={textura("kraft.jpg")} style={{ position: "absolute", left: 0, bottom: 0, width: w, height: gris, objectFit: "cover", borderTop: `6px dashed ${TINTA}` }} /> : null}
    <Img src={textura("tela.png")} style={{ position: "absolute", left: -60, top: -300, width: 1100, height: 1956, maxWidth: "none", mixBlendMode: "multiply", opacity: 0.8 }} />
  </div>
);

// ─── Años: un año mide siempre lo mismo ─────────────────────────────────────────────────────────────────────────
export const PX = 886 / (ANIO - INI), X0 = 62;
const Linea: React.FC<{ y: number; h: number; anios?: boolean }> = ({ y, h, anios = true }) => (
  <>
    <div style={{ position: "absolute", left: X0, top: y, width: 886, height: h, boxSizing: "border-box", border: `6px dashed ${CREMA}`, backgroundColor: "rgba(21,23,27,.28)" }} />
    <Tira p="ARG" x={X0} y={y} w={LLEVA * PX} h={h} />
    {anios ? [[INI, X0 + 52], [FIN, X0 + LLEVA * PX], [ANIO, X0 + 886 - 56]].map(([a, x]) => <Rotulo key={a} centrado x={x} y={y + h + 20} t={48} fondo={TINTA} color={CREMA}>{String(a)}</Rotulo>) : null}
  </>
);
const Pronostico: React.FC<{ y: number }> = ({ y }) => <Rotulo x={62} y={y} t={42}>{`Si sigue al ritmo de ${INI} a ${FIN}. No es un pronóstico`}</Rotulo>;

// ─── Dólares: la misma altura para la misma plata, en 1975 y en 2025 ────────────────────────────────────────────
export const BASE = 1452, ALTO = 640 / 19375, ANCHO = 236;
export const EN_X: Record<"ARG" | "URY" | "CHL", number> = { ARG: 62, URY: 387, CHL: 712 };
export const LOS3 = ["ARG", "URY", "CHL"] as const;
const Columnas: React.FC<{ anio: number; cifras?: Record<string, [string, string]>; crecio?: boolean; opaca?: Pais[] }> = ({ anio, cifras, crecio, opaca = [] }) => (
  <>
    {LOS3.map((p) => {
      const h = SERIE[p][anio] * ALTO, cx = EN_X[p] + ANCHO / 2;
      return (
        <div key={p} style={{ opacity: opaca.includes(p) ? 0.5 : 1 }}>
          <Tira p={p} parada x={EN_X[p]} y={BASE - h} w={ANCHO} h={h} gris={crecio ? SERIE[p][INI] * ALTO : 0} />
          <Rotulo centrado x={cx} y={BASE + 16} t={50}>{N[p]}</Rotulo>
          {cifras ? (
            <div style={{ position: "absolute", left: cx - 170, width: 340, top: BASE - h - (cifras[p][0] ? 164 : 132), textAlign: "center", color: CREMA, fontFamily: saira, fontWeight: 900, lineHeight: 0.92, textShadow: "0 5px 8px rgba(0,0,0,.4)" }}>
              {cifras[p][0] ? <div style={{ fontSize: 36, fontWeight: 800 }}>{cifras[p][0]}</div> : null}
              <div style={{ fontSize: 92 }}>{cifras[p][1]}</div>
              <div style={{ fontSize: 40, fontWeight: 800 }}>dólares</div>
            </div>
          ) : null}
        </div>
      );
    })}
    <div style={{ position: "absolute", left: 40, top: BASE, width: 930, height: 8, backgroundColor: CREMA }} />
  </>
);
const Mide: React.FC<{ y: number; anio: number }> = ({ y, anio }) => <Nota x={64} y={y}>{`PBI por habitante en ${anio}: lo que produce el país en un año, dividido por su población`}</Nota>;

// ─── Los cuadros, uno por idea del guion ────────────────────────────────────────────────────────────────────────
const Gancho: React.FC = () => (
  <Fondo color={NARANJA}>
    <T>
      <Cursiva x={62} y={345} t={80} color={CREMA}>A este ritmo, la Argentina</Cursiva>
      <Cursiva x={62} y={440} t={80} color={CREMA}>va a duplicar</Cursiva>
      <Afiche x={60} y={640} t={210} ancho={560} color={TINTA}>RECIÉN EN</Afiche>
      <Afiche x={56} y={1010} t={480} ancho={896} color={CREMA}>{String(ANIO)}</Afiche>
      <Cursiva x={62} y={1112} t={78} color={CREMA}>lo que producía por persona</Cursiva>
      <Cursiva x={62} y={1200} t={78} color={CREMA}>{`en ${INI}`}</Cursiva>
    </T>
    <Linea y={1262} h={112} />
    <Pronostico y={1482} />
    <Fuente texto={BM} caja />
  </Fondo>
);
const Faltan: React.FC = () => (
  <Fondo color={NARANJA}>
    <T>
      <Cursiva x={62} y={350} t={88} color={CREMA}>No es una exageración:</Cursiva>
      <Cursiva x={62} y={500} t={72} color={CREMA}>ya pasaron</Cursiva>
      <Afiche x={56} y={790} t={350} color={TINTA}>{String(LLEVA)}</Afiche>
      <Afiche x={62} y={910} t={130} color={TINTA}>AÑOS</Afiche>
      <Cursiva x={X0 + LLEVA * PX + 24} y={500} t={72} color={CREMA}>y nos faltarían</Cursiva>
      <Afiche x={X0 + LLEVA * PX + 18} y={790} t={350} color={CREMA}>{String(FALTAN)}</Afiche>
      <Afiche x={X0 + LLEVA * PX + 24} y={910} t={130} color={CREMA}>MÁS</Afiche>
    </T>
    <Linea y={980} h={330} />
    <Pronostico y={1440} />
    <Fuente texto={BM} caja />
  </Fondo>
);
// Las tres líneas, año por año: acá se ve el momento en que cada uno pasa a la Argentina
const COLOR: Record<"ARG" | "URY" | "CHL", string> = { ARG: "#74b8ee", URY: CREMA, CHL: "#ff5a4a" };
const lx = (a: number) => 76 + ((a - INI) / (FIN - INI)) * 640, ly = (v: number) => 1390 - (v / 20000) * 660;
const anios = Array.from({ length: FIN - INI + 1 }, (_, i) => INI + i);
// Desde cuándo está arriba de la Argentina sin volver a caer
const paso = (p: "URY" | "CHL") => Math.max(...anios.filter((a) => SERIE[p][a] <= SERIE.ARG[a])) + 1;
const Arriba: React.FC = () => (
  <Fondo color={VERDE}>
    <T>
      <Cursiva x={62} y={345} t={84} color={CREMA}>Mientras tanto,</Cursiva>
      <Afiche x={60} y={530} t={200} ancho={888} color={SOL}>CHILE Y URUGUAY</Afiche>
      <Cursiva x={62} y={625} t={82} color={CREMA}>ya nos pasaron por arriba</Cursiva>
    </T>
    <Lienzo>
      <path d={`M60 1390 H${lx(FIN)}`} stroke={CREMA} strokeWidth={6} />
      {(["ARG", "CHL", "URY"] as const).map((p) => {
        const d = `M${anios.map((a) => `${lx(a).toFixed(1)} ${ly(SERIE[p][a]).toFixed(1)}`).join("L")}`;
        return <g key={p} fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke="rgba(0,0,0,.35)" strokeWidth={24} transform="translate(5 9)" /><path d={d} stroke={COLOR[p]} strokeWidth={17} /><circle cx={lx(FIN)} cy={ly(SERIE[p][FIN])} r={19} fill={COLOR[p]} /></g>;
      })}
      {(["CHL", "URY"] as const).map((p) => <circle key={p} cx={lx(paso(p))} cy={ly(SERIE[p][paso(p)])} r={27} fill="none" stroke={SOL} strokeWidth={9} />)}
    </Lienzo>
    {(["URY", "CHL", "ARG"] as const).map((p) => <Rotulo key={p} x={744} y={ly(SERIE[p][FIN]) - { URY: 34, CHL: 58, ARG: 12 }[p]} t={46} fondo={COLOR[p]}>{N[p]}</Rotulo>)}
    <Rotulo centrado x={118} y={1408} t={44} fondo={TINTA} color={CREMA}>{String(INI)}</Rotulo><Rotulo centrado x={lx(FIN)} y={1408} t={44} fondo={TINTA} color={CREMA}>{String(FIN)}</Rotulo>
    <Rotulo centrado x={lx(paso("URY")) - 96} y={ly(SERIE.URY[paso("URY")]) - 76} t={48} fondo={SOL}>{String(paso("URY"))}</Rotulo>
    <Rotulo centrado x={lx(paso("CHL"))} y={ly(SERIE.CHL[paso("CHL")]) + 96} t={48} fondo={SOL}>{String(paso("CHL"))}</Rotulo>
    <Nota x={64} y={668}>{`PBI por habitante, ${INI} a ${FIN}`}</Nota>
    <Nota x={64} y={1492} >{"En amarillo, desde cuándo nos superan sin interrupción"}</Nota>
    <Fuente texto={BM} caja />
  </Fondo>
);
const En1975: React.FC = () => (
  <Fondo color={VERDE}>
    <T>
      <Cursiva x={62} y={345} t={84} color={CREMA}>{`En ${INI},`}</Cursiva>
      <Cursiva x={62} y={440} t={76} color={CREMA}>descontando la inflación, la</Cursiva>
      <Afiche x={60} y={612} t={190} ancho={888} color={SOL}>ARGENTINA LIDERABA</Afiche>
      <Cursiva x={62} y={705} t={84} color={CREMA}>cómoda</Cursiva>
    </T>
    <Mide y={745} anio={INI} />
    <Columnas anio={INI} cifras={{ ARG: ["casi", C.arg75], URY: ["", C.ury75], CHL: ["apenas", C.chl75] }} />
    <Fuente texto={BM} caja />
  </Fondo>
);
const Corre = 2002;
const Reloj: React.FC = () => (
  <Fondo color={VERDE}>
    <T>
      <Cursiva x={62} y={345} t={79} color={CREMA}>Pero mirá qué pasó cuando</Cursiva>
      <Cursiva x={62} y={442} t={79} color={CREMA}>empezó a correr el reloj</Cursiva>
      <Afiche x={56} y={790} t={430} ancho={896} color={SOL}>{String(Corre)}</Afiche>
    </T>
    <div style={{ position: "absolute", left: 62, top: 858, width: 886, height: 40, boxSizing: "border-box", border: `5px solid ${CREMA}` }}><div style={{ width: `${(100 * (Corre - INI)) / LLEVA}%`, height: "100%", backgroundColor: SOL }} /></div>
    <Rotulo x={62} y={914} t={46} fondo={TINTA} color={CREMA}>{String(INI)}</Rotulo><Rotulo centrado x={898} y={914} t={46} fondo={TINTA} color={CREMA}>{String(FIN)}</Rotulo>
    <Nota x={210} y={922} w={580}>PBI por habitante, año por año</Nota>
    <Columnas anio={Corre} />
    <Fuente texto={BM} caja />
  </Fondo>
);
// La barra de un país: sus años para duplicar. Las tres del guion y, en el cuadro de 2094, la de la Argentina abajo
const ALTO_BARRA = 124;
const Barra: React.FC<{ p: Pais; anios: number; y: number }> = ({ p, anios, y }) => (
  <>
    <Tira p={p} x={X0} y={y} w={anios * PX} h={ALTO_BARRA} />
    <T><Afiche x={X0 + anios * PX + 28} y={y + 106} t={150} color={CREMA}>{String(anios)}</Afiche><Cursiva x={X0 + anios * PX + 172} y={y + 100} t={70} color={CREMA}>años</Cursiva></T>
    <Rotulo x={X0} y={y - 66} t={48}>{N[p]}</Rotulo>
  </>
);
const Duplicaron: React.FC = () => (
  <Fondo color={NARANJA}>
    <T>
      <Afiche x={60} y={440} t={220} ancho={888} color={TINTA}>CHILE DUPLICÓ</Afiche>
      <Cursiva x={62} y={545} t={78} color={CREMA}>lo que produce por persona</Cursiva>
      <Cursiva x={62} y={640} t={84} color={CREMA}>{`en ${datos.chl.anios} años`}</Cursiva>
    </T>
    <Barra p="CHL" anios={datos.chl.anios} y={790} /><Barra p="URY" anios={datos.ury.anios} y={1040} /><Barra p="COL" anios={datos.col.anios} y={1290} />
    <Nota x={64} y={1464} color={TINTA}>{`Años que tardó cada país en duplicar su PBI por habitante de ${INI}`}</Nota>
    <Fuente texto={BM} caja />
  </Fondo>
);
const HOY: Record<string, [string, string]> = { ARG: ["pasó los", C.arg25], URY: ["superó los", C.ury25], CHL: ["roza los", C.chl25] };
const Hoy: React.FC = () => (
  <Fondo color={VERDE}>
    <T>
      <Cursiva x={62} y={335} t={64} color={CREMA}>Creció apenas un tercio y quedó</Cursiva>
      <Afiche x={60} y={510} t={190} color={SOL}>DETRÁS</Afiche>
      <Cursiva x={62} y={594} t={76} color={CREMA}>de Uruguay y Chile</Cursiva>
    </T>
    <Rotulo x={700} y={390} t={104} fondo={TINTA} color={CREMA}>{String(FIN)}</Rotulo>
    <Columnas anio={FIN} cifras={HOY} />
    <Fuente texto={BM} caja />
  </Fondo>
);
const AEseRitmo: React.FC = () => (
  <Fondo color={NARANJA}>
    <T>
      <Cursiva x={62} y={335} t={78} color={CREMA}>A ese ritmo, recién</Cursiva>
      <Cursiva x={62} y={420} t={78} color={CREMA}>duplicaría en</Cursiva>
      <Afiche x={56} y={630} t={250} ancho={600} color={CREMA}>{String(ANIO)}</Afiche>
    </T>
    {([["CHL", datos.chl.anios], ["URY", datos.ury.anios], ["COL", datos.col.anios]] as const).map(([p, a], i) => <Barra key={p} p={p} anios={a} y={738 + i * 196} />)}
    <Rotulo x={X0} y={1260} t={48}>Argentina</Rotulo>
    <Linea y={1326} h={ALTO_BARRA} anios={false} />
    <T><Afiche x={690} y={1308} t={180} color={TINTA}>{String(datos.arg.anios)}</Afiche><Cursiva x={884} y={1302} t={48} color={CREMA}>años</Cursiva></T>
    <Pronostico y={1478} />
    <Fuente texto={BM} caja />
  </Fondo>
);
const MedioSiglo: React.FC = () => (
  <Fondo color={VERDE}>
    <T>
      <Cursiva x={62} y={340} t={84} color={CREMA}>Medio siglo estancados</Cursiva>
      <Cursiva x={62} y={430} t={76} color={CREMA}>mientras Chile y Uruguay</Cursiva>
      <Afiche x={60} y={612} t={200} ancho={888} color={SOL}>CRECIERON MUCHO MÁS</Afiche>
    </T>
    <Columnas anio={FIN} crecio />
    <Nota x={64} y={652} w={600} t={42}>{`En cartón, lo que tenían en ${INI}. En bandera, lo que crecieron hasta ${FIN}`}</Nota>
    <Fuente texto={BM} caja />
  </Fondo>
);
const Brecha: React.FC = () => (
  <Fondo color={SOL} rayas={false}>
    <Lienzo>
      <Cursiva x={62} y={400} t={92} color={TINTA}>¿Qué creés que explica</Cursiva>
      <Afiche x={60} y={690} t={320} ancho={888} color={TINTA}>ESTA BRECHA:</Afiche>
    </Lienzo>
    <Rotulo x={64} y={800} t={124} giro={-2} fondo={TINTA} color={CREMA}>la inflación,</Rotulo>
    <Rotulo x={150} y={1010} t={124} giro={1.5} fondo={TINTA} color={CREMA}>la política</Rotulo>
    <Rotulo x={64} y={1220} t={100} giro={-1} fondo={TINTA} color={CREMA}>o la falta de reglas claras?</Rotulo>
  </Fondo>
);
export const CUADROS: { Esc: React.FC; firma: string }[] = [Gancho, Faltan, Arriba, En1975, Reloj, Duplicaron, Hoy, AEseRitmo, MedioSiglo, Brecha].map((Esc, i) => ({ Esc, firma: i === 9 ? TINTA : CREMA }));
export const Cuadros: React.FC<{ n: number; guias?: boolean; soles?: boolean }> = ({ n, guias, soles }) => {
  const { Esc, firma } = (soles ? SOLES : CUADROS)[n];
  return <AbsoluteFill><Esc /><Firma color={firma} sinSol />{guias ? <div style={{ position: "absolute", left: 60, right: 130, top: 180, bottom: 320, border: "4px dashed #00e5ff" }} /> : null}</AbsoluteFill>;
};
