// Mock ups de las cuatro ideas botánicas de la esperanza de vida (27 de diciembre de 2026): la pintura de cada escena (scripts/vida-arbol) con
// las letras del reel encima. Entrada propia, aparte de Root.tsx. Las cifras salen de los datos, redondeadas como en la voz.
//   npx remotion still src/videos/vida-arbol/entrada.tsx flores-inicio out/vida-arbol/flores-inicio.png --public-dir=out/vida-arbol/pinturas
import React from "react";
import { AbsoluteFill, Composition, Img, registerRoot, staticFile, Still } from "remotion";
import { loadFont as cargarChivoMono } from "@remotion/google-fonts/ChivoMono";
import { loadFont as cargarPiazzolla } from "@remotion/google-fonts/Piazzolla";
import cobertura from "../../datos/cobertura-24.json";
import vida from "../../datos/esperanza-vida.json";
import { CierreSol, LogoDatina, robotoFlex, robotoMono } from "../../estilo/datina";
import { SolDeMayo } from "../../estilo/sol";
import { Afiche, Cursiva, Libro, LETRAS_DATINA } from "../../estilo/letras";
import { CienArbolitos, DURACION_CIEN } from "./cien";
import { ReelCien, ReelVida } from "./reel";
import { duracion } from "./voces";
import { Lienzo, piazzolla as piazzollaAfiche, saira } from "../comercio-afiches/materiales";

const sub = { subsets: ["latin" as const] };
const piazzolla = cargarPiazzolla("normal", { weights: ["800"], ...sub }).fontFamily;
const mono = cargarChivoMono("normal", { weights: ["500"], ...sub }).fontFamily;
// La letra llega por variables: "a", Piazzolla y Chivo Mono (la fija de este reel), y "b", Roboto Flex y Roboto Mono (la del sitio)
const LT = { fontFamily: "var(--ft)", fontWeight: "var(--fw)" as unknown as number };
const LETRAS = { a: { "--ft": piazzolla, "--fw": 800, "--fm": mono }, b: { "--ft": `"${robotoFlex}"`, "--fw": 800, "--fm": `"${robotoMono}"` } };
const Letras: React.FC<{ v: keyof typeof LETRAS; children: React.ReactNode }> = ({ v, children }) => <AbsoluteFill style={LETRAS[v] as React.CSSProperties}>{children}</AbsoluteFill>;
const TINTA = "#1d2a40";
const CREMA = "#fff8e8";

const anios = (c: string) => Math.round(vida.jurisdicciones.find((j) => j.codigo === c)!.anios);
const con = (c: string) => Math.round(cobertura.find((j) => j.codigo === c)!.con);
const LUGARES = [
  { nombre: "Ciudad de Buenos Aires", anios: anios("02"), con: con("02") },
  { nombre: "Córdoba", anios: anios("14"), con: con("14") },
  { nombre: "Chaco", anios: anios("22"), con: con("22") },
];
const VIDA = `INDEC, tablas de mortalidad (${vida.fin.periodo})`;
const CENSO = "INDEC (Censo 2022)";

const Y = [262, 100, 64];
type Letra = { color?: string; sombra?: string };
const halo = (c: string) => (c === CREMA ? "0 2px 22px rgba(28,34,66,.55), 0 1px 4px rgba(28,34,66,.45)" : "0 0 26px rgba(255,250,235,.75), 0 0 6px rgba(255,250,235,.5)");
const T: React.FC<Letra & { x?: number; y: number; t: number; ancho?: number; centro?: boolean; children: React.ReactNode }> = ({ x = 64, y, t, ancho = 880, centro, color = TINTA, children }) => (
  <div style={{ position: "absolute", left: centro ? (1080 - ancho) / 2 : x, top: y, width: ancho, textAlign: centro ? "center" : "left", textWrap: "balance", ...LT, fontSize: t, lineHeight: 1.02, letterSpacing: "-0.012em", color, textShadow: halo(color) }}>{children}</div>
);
const Firma: React.FC<{ color: string; izq?: boolean }> = ({ color, izq }) => (
  <div style={{ position: "absolute", ...(izq ? { left: 58 } : { right: 132 }), top: 184, display: "flex", alignItems: "center", gap: 8 }}><SolDeMayo t={0} tamano={70} /><LogoDatina alto={44} color={color} /></div>
);
const Fuente: React.FC<{ texto: string; y?: number; tinta?: boolean; crema?: boolean; ancho?: number }> = ({ texto, y, tinta, crema, ancho = 900 }) => (
  <div style={{ position: "absolute", left: 64, width: ancho, fontFamily: "var(--fm)", fontWeight: 500, fontSize: 24, ...(y ? { top: y, maxWidth: crema || y > 1000 ? 900 : 340, color: crema ? CREMA : TINTA, textShadow: halo(crema ? CREMA : TINTA) } : tinta ? { bottom: 320, color: TINTA, textShadow: halo(TINTA) } : { bottom: 320, color: CREMA, textShadow: "0 1px 8px rgba(20,30,30,.85), 0 0 3px rgba(20,30,30,.8)" }) }}>Fuente: {texto}</div>
);
const Cuadro: React.FC<{ pintura: string; firma?: string; izq?: boolean; children: React.ReactNode }> = ({ pintura, firma = TINTA, izq, children }) => (
  <AbsoluteFill><Img src={staticFile(`${pintura}.png`)} style={{ width: 1080, height: 1920 }} /><Firma color={firma} izq={izq} />{children}</AbsoluteFill>
);

const TITULO = "El lugar donde nacés puede definir cuántos años vivís";
const PREGUNTA = "¿Vos qué creés que pesa en esos 7 años?";
const Inicio: React.FC<{ id: string; color?: string; y?: number; ancho?: number; centro?: boolean; t?: number }> = ({ id, color = TINTA, y = 300, ancho = 900, centro, t = 98 }) => (
  <Cuadro pintura={`${id}_inicio`} firma={color}><T y={y} t={t} ancho={ancho} centro={centro} color={color}>{TITULO}</T></Cuadro>
);
const Medio: React.FC<{ id: string; color?: string; y?: number; centro?: boolean; lugar?: number; yFuente?: number }> = ({ id, color = TINTA, y = 205, centro, lugar = 0, yFuente }) => (
  <Cuadro pintura={`${id}_medio`} firma={color}>
    <T y={y} t={centro ? 50 : 50} centro={centro} ancho={centro ? 600 : 640} color={color}>{LUGARES[lugar].nombre}</T>
    <T y={y + 52} t={210} centro={centro} color={color}>{LUGARES[lugar].anios}<span style={{ fontSize: 84 }}> años</span></T>
    <Fuente texto={VIDA} y={yFuente} />
  </Cuadro>
);
const Tres: React.FC<{ id: string; que: "anios" | "con"; colores: string[] }> = ({ id, que, colores }) => (
  <Cuadro pintura={`${id}_${id === "flores" && que === "con" ? "cob" : "tres"}`} firma={colores[0]} izq>
    {LUGARES.map((l, i) => (
      <React.Fragment key={l.nombre}>
        <T y={i * 640 + Y[i]} t={42} ancho={620} color={colores[i]}>{l.nombre}</T>
        <T y={i * 640 + Y[i] + 36} t={que === "anios" ? 160 : 136} ancho={760} color={colores[i]}>{l[que]}<span style={{ fontSize: que === "anios" ? 64 : 46 }}>{que === "anios" ? " años" : " de cada 100"}</span></T>
        {que === "con" ? <T y={i * 640 + Y[i] + 172} t={36} ancho={520} color={colores[i]}>con cobertura de salud</T> : null}
      </React.Fragment>
    ))}
    <Fuente texto={que === "anios" ? VIDA : CENSO} tinta />
  </Cuadro>
);
const Final: React.FC<{ id: string; color?: string; y?: number; centro?: boolean; ancho?: number; t?: number }> = ({ id, color = CREMA, y = 290, centro, ancho = 860, t = 92 }) => (
  <Cuadro pintura={`${id}_final`} firma={color}><T y={y} t={t} centro={centro} ancho={ancho} color={color}>{PREGUNTA}</T></Cuadro>
);

// Segunda vuelta: árboles y panaderos, a escala de los años
const XS = [192, 543, 890];
const Solo: React.FC<{ pintura: string; lugar: number; color?: string }> = ({ pintura, lugar, color = TINTA }) => (
  <Cuadro pintura={pintura} firma={color}>
    <T y={250} t={52} ancho={700} color={color}>{LUGARES[lugar].nombre}</T>
    <T y={300} t={200} color={color}>{LUGARES[lugar].anios}<span style={{ fontSize: 80 }}> años</span></T>
    <Fuente texto={VIDA} ancho={360} />
  </Cuadro>
);
const Juntos: React.FC<{ pintura: string; piso: number; alto: number; aum?: number; color?: string; xs?: number[]; titulo?: string }> = ({ pintura, piso, alto, aum = 1, color = TINTA, xs = XS, titulo = "Esperanza de vida al nacer" }) => (
  <Cuadro pintura={pintura} firma={color}>
    <T y={300} t={70} ancho={760} color={color}>{titulo}</T>
    {LUGARES.map((l, i) => (
      <div key={l.nombre} style={{ position: "absolute", left: xs[i] - 170, width: 340, bottom: 1920 - piso + alto * (1 - aum * (1 - l.anios / LUGARES[0].anios)) + 16, textAlign: "center", ...LT, color, textShadow: halo(color), lineHeight: 1 }}>
        <div style={{ fontSize: 36, textWrap: "balance" }}>{l.nombre}</div><div style={{ fontSize: 104 }}>{l.anios}<span style={{ fontSize: 42 }}> años</span></div>
      </div>
    ))}
    <Fuente texto={VIDA} />
    {aum > 1 ? <T y={1625} t={34} color={CREMA}>Boceto: diferencia ampliada {aum} veces</T> : null}
  </Cuadro>
);
const Cobertura: React.FC<{ pintura: string; color?: string }> = ({ pintura, color = TINTA }) => (
  <Cuadro pintura={pintura} firma={color}>
    <T y={250} t={76} ancho={760} color={color}>La cobertura de salud</T>
    {LUGARES.map((l, i) => (
      <React.Fragment key={l.nombre}>
        <T y={[570, 990, 1400][i] - (i ? 100 : 122)} t={40} ancho={330} color={color}>{l.nombre}</T>
        <T y={[570, 990, 1400][i] - 52} t={150} ancho={330} color={color}>{l.con}</T>
        <T y={[570, 990, 1400][i] + 94} t={35} ancho={380} color={color}>de cada 100 personas</T>
      </React.Fragment>
    ))}
    <Fuente texto={CENSO} tinta={color === TINTA} />
  </Cuadro>
);
// Tercera vuelta de la cobertura: la pregunta, qué quiere decir y el rótulo sobre el dibujo
const Encabezado: React.FC<{ color?: string }> = ({ color = TINTA }) => (
  <>
    <T y={262} t={74} ancho={820} color={color}>¿Cuánta gente tiene cobertura de salud?</T>
    <T y={428} t={38} ancho={860} color={color}>Obra social, prepaga o plan estatal</T>
  </>
);
const Clave: React.FC<{ y: number }> = ({ y }) => (
  <><T y={y} x={122} t={36} ancho={240} color={CREMA}>con cobertura</T><T y={y} x={394} t={36} ancho={240} color={CREMA}>sin cobertura</T></>
);
const Dato: React.FC<{ i: number; y: number; ancho?: number; color?: string }> = ({ i, y, ancho = 846, color = TINTA }) => (
  <div style={{ position: "absolute", left: 64, top: y, width: ancho, display: "flex", justifyContent: "space-between", alignItems: "baseline", ...LT, color, textShadow: halo(color), lineHeight: 1 }}>
    <span style={{ fontSize: 42 }}>{LUGARES[i].nombre}</span>
    <span style={{ fontSize: 88 }}>{LUGARES[i].con}<span style={{ fontSize: 38 }}> de cada 100</span></span>
  </div>
);
const Barra: React.FC = () => (
  <Cuadro pintura="cob_barra" firma={TINTA}><Encabezado />
    {LUGARES.map((l, i) => (
      <React.Fragment key={l.nombre}><Dato i={i} y={[670, 950, 1230][i] - 100} />
        <div style={{ position: "absolute", top: [670, 950, 1230][i], left: 64, width: 846, height: 116, display: "flex", alignItems: "center", ...LT, fontSize: 36 }}>
          <span style={{ width: `${l.con}%`, paddingLeft: 26, boxSizing: "border-box", color: CREMA }}>tiene</span><span style={{ flex: 1, textAlign: "center", color: TINTA }}>no</span>
        </div>
      </React.Fragment>
    ))}
    <Fuente texto={CENSO} y={1392} />
  </Cuadro>
);
const Sombra: React.FC = () => (
  <Cuadro pintura="cob_sombra" firma={CREMA}><Encabezado color={CREMA} />
    {LUGARES.map((l, i) => <Dato key={l.nombre} i={i} y={[742, 1012, 1282][i] - 116} color={CREMA} />)}
    <Clave y={546} /><Fuente texto={CENSO} y={1440} crema />
  </Cuadro>
);
const SombraUno: React.FC = () => (
  <Cuadro pintura="cob_sombra_uno" firma={CREMA}>
    <T y={262} t={50} ancho={700} color={CREMA}>{LUGARES[0].nombre}</T>
    <T y={306} t={170} color={CREMA}>{LUGARES[0].con}<span style={{ fontSize: 66 }}> de cada 100</span></T>
    <T y={490} t={42} ancho={846} color={CREMA}>tienen obra social, prepaga o plan estatal</T>
    <Clave y={568} /><Fuente texto={CENSO} y={1456} crema />
  </Cuadro>
);
const Silueta: React.FC = () => (
  <Cuadro pintura="cob_silueta" firma={TINTA}><Encabezado />
    {LUGARES.map((l, i) => (
      <React.Fragment key={l.nombre}>
        <T y={[665, 975, 1285][i] - (i ? 96 : 118)} t={44} ancho={400} color={TINTA}>{l.nombre}</T>
        <T y={[665, 975, 1285][i] - 44} t={150} ancho={400} color={TINTA}>{l.con}</T>
        <T y={[665, 975, 1285][i] + 100} t={40} ancho={400} color={TINTA}>de cada 100 tienen</T>
      </React.Fragment>
    ))}
    <Fuente texto={CENSO} y={1450} />
  </Cuadro>
);
// Después de la primera prueba con lectores
const Que: React.FC = () => (
  <>
    <T y={262} t={66} ancho={846}>De cada 100 personas, ¿cuántas tienen cobertura de salud?</T>
    <T y={478} t={37} ancho={846}>Es tener obra social, prepaga o un plan estatal</T>
  </>
);
const Filas: React.FC<{ ys: number[]; alto: number; dy?: number; nombre: number; si: string }> = ({ ys, alto, dy = 0, nombre, si }) => (
  <>
    {LUGARES.map((l, i) => (
      <React.Fragment key={l.nombre}>
        <T y={ys[i] - nombre} t={44} ancho={700}>{l.nombre}</T>
        <div style={{ position: "absolute", left: 64, top: ys[i] + dy, width: 846, height: alto, display: "flex", alignItems: "center", ...LT, lineHeight: 1, whiteSpace: "nowrap" }}>
          <span style={{ width: `${l.con}%`, paddingLeft: 28, boxSizing: "border-box", color: si, textShadow: halo(si), fontSize: 46 }}><span style={{ fontSize: 112 }}>{l.con}</span> tienen</span>
          <span style={{ flex: 1, textAlign: "center", color: TINTA, fontSize: 36 }}><span style={{ fontSize: 58 }}>{100 - l.con}</span> no</span>
        </div>
      </React.Fragment>
    ))}
  </>
);
const Carnet: React.FC<{ i: number }> = ({ i }) => (
  <Cuadro pintura={["cob2_carnet", "cob2_carnet_cordoba", "cob2_carnet_chaco"][i]}>
    <T y={232} t={64} ancho={760}>{LUGARES[i].nombre}</T>
    <T y={296} t={170}>{LUGARES[i].con}<span style={{ fontSize: 66 }}> de cada 100</span></T>
    <T y={470} t={42} ancho={846}>tienen obra social, prepaga o un plan estatal</T>
    <T y={1318} t={42} ancho={846}>{100 - LUGARES[i].con} no tienen</T>
    <Fuente texto={CENSO} y={1392} />
  </Cuadro>
);
const CUADROS: Record<string, React.ReactElement> = {
  "co2-1": <Cuadro pintura="cob2_barra"><Que /><Filas ys={[640, 920, 1200]} alto={150} nombre={56} si={CREMA} /><Fuente texto={CENSO} y={1392} /></Cuadro>,
  "co2-2": <Cuadro pintura="cob2_toldo"><Que /><Filas ys={[660, 944, 1228]} alto={96} dy={62} nombre={80} si={CREMA} /><Fuente texto={CENSO} y={1410} /></Cuadro>,
  "co2-3": <Carnet i={0} />, "co2-4": <Carnet i={1} />, "co2-5": <Carnet i={2} />,
  "cob-1": <Barra />, "cob-2": <SombraUno />, "cob-3": <Sombra />, "cob-4": <Silueta />,
  "arb-1": <Inicio id="flores" />, "arb-2": <Solo pintura="arb_caba" lugar={0} />, "arb-3": <Solo pintura="arb_cordoba" lugar={1} />, "arb-4": <Solo pintura="arb_chaco" lugar={2} />,
  "arb-5": <Juntos pintura="arb_tres" piso={1450} alto={730} />, "arb-6": <Cobertura pintura="arb_cob" />, "arb-7": <Cuadro pintura="arb_final" firma={CREMA}><T y={290} t={92} ancho={860} color={CREMA}>{PREGUNTA}</T></Cuadro>, "arb-amp": <Juntos pintura="arb_amp" piso={1450} alto={730} aum={3} />,
  "vil-1": <Inicio id="pan" color={CREMA} y={205} ancho={700} t={84} />, "vil-2": <Solo pintura="vil_caba" lugar={0} color={CREMA} />, "vil-3": <Solo pintura="vil_cordoba" lugar={1} color={CREMA} />, "vil-4": <Solo pintura="vil_chaco" lugar={2} color={CREMA} />,
  "vil-5": <Juntos pintura="vil_tres" piso={1500} alto={800} color={CREMA} />, "vil-6": <Cobertura pintura="vil_cob" color={CREMA} />, "vil-7": <Cuadro pintura="vil_final" firma={CREMA}><T y={290} t={92} ancho={860} color={CREMA}>{PREGUNTA}</T></Cuadro>, "vil-amp": <Juntos pintura="vil_amp" piso={1500} alto={800} aum={3} color={CREMA} />,
};
const VIEJOS: Record<string, React.ReactElement> = {
  "flores-1": <Inicio id="flores" />, "flores-2": <Medio id="flores" />, "flores-3": <Tres id="flores" que="anios" colores={[CREMA, TINTA, TINTA]} />, "flores-4": <Tres id="flores" que="con" colores={[CREMA, TINTA, TINTA]} />, "flores-5": <Final id="flores" />,
  "boca-1": <Inicio id="boca" y={330} centro ancho={700} t={88} />, "boca-2": <Medio id="boca" y={470} centro color={CREMA} />, "boca-3": <Tres id="boca" que="anios" colores={[CREMA, CREMA, TINTA]} />, "boca-4": <Tres id="boca" que="con" colores={[CREMA, CREMA, TINTA]} />, "boca-5": <Final id="boca" />,
  "patio-1": <Inicio id="patio" />, "patio-2": <Medio id="patio" y={186} yFuente={452} />, "patio-3": <Tres id="patio" que="anios" colores={[CREMA, TINTA, TINTA]} />, "patio-4": <Tres id="patio" que="con" colores={[CREMA, TINTA, TINTA]} />, "patio-5": <Final id="patio" y={250} t={78} ancho={700} />,
  "pan-1": <Inicio id="pan" color={CREMA} y={205} ancho={700} t={84} />, "pan-2": <Medio id="pan" color={CREMA} />, "pan-3": <Tres id="pan" que="anios" colores={[CREMA, TINTA, TINTA]} />, "pan-4": <Tres id="pan" que="con" colores={[CREMA, TINTA, TINTA]} />, "pan-5": <Final id="pan" />,
};
// El recorrido completo, cuadro por cuadro, con lo que dice la voz en cada uno (guiones/esperanza-vida-tres-provincias.md)
const BRECHA = LUGARES[0].anios - LUGARES[2].anios;
const PISO = 1450, ALTO = 730, TOPE = PISO - ALTO, TOPE_CHACO = PISO - (ALTO * LUGARES[2].anios) / LUGARES[0].anios;
const Brecha: React.FC<{ mudo?: boolean }> = ({ mudo }) => (
  <>
    <svg width={1080} height={1920} style={{ position: "absolute" }}><g stroke={CREMA} strokeWidth={5} strokeLinecap="round" fill="none"><path d={`M 200 ${TOPE} H 880`} strokeDasharray="2 15" /><path d={`M 806 ${TOPE + 8} V ${TOPE_CHACO - 6}`} /></g></svg>
    {mudo ? null : <T x={700} y={TOPE - 84} t={64} ancho={300} color={CREMA}>{BRECHA} años</T>}
  </>
);
const Pie: React.FC<{ children: React.ReactNode }> = ({ children }) => <T y={1318} t={42} ancho={846}>{children}</T>;
const Creds: React.FC<{ i: number }> = ({ i }) => (
  <Cuadro pintura={["rec_cred_caba", "rec_cred_cordoba", "rec_cred_chaco"][i]}>
    <T y={250} t={52} ancho={700}>{LUGARES[i].nombre}</T>
    <T y={300} t={170}>{LUGARES[i].con}<span style={{ fontSize: 66 }}> de cada 100</span></T>
    <T y={484} t={42} ancho={846}>tienen obra social, prepaga o un plan estatal</T>
    <Pie>{100 - LUGARES[i].con} no tienen</Pie>
    <Fuente texto={CENSO} y={1392} />
  </Cuadro>
);
const RECORRIDO: { voz: string; el: React.ReactElement }[] = [
  { voz: "En la Argentina, el lugar donde nacés puede definir cuántos años vivís.", el: <Inicio id="rec" /> },
  { voz: "No es una exageración: según los datos del INDEC, la diferencia en la esperanza de vida llega a más de 7 años.", el: <Cuadro pintura="rec_semillas"><T y={290} t={92} ancho={846}>La diferencia llega a más de {BRECHA} años</T><T y={494} t={42} ancho={760}>de esperanza de vida al nacer</T><Fuente texto={VIDA} /></Cuadro> },
  { voz: "Si la mortalidad se mantuviera como en 2022, una persona nacida en la Ciudad de Buenos Aires viviría, en promedio, 79 años.", el: <Solo pintura="arb_caba" lugar={0} /> },
  { voz: "En Córdoba, 77.", el: <Solo pintura="arb_cordoba" lugar={1} /> },
  { voz: "En Chaco, 72.", el: <Solo pintura="arb_chaco" lugar={2} /> },
  { voz: "¿Qué más cambia de un lugar a otro?", el: <Juntos pintura="rec_tres" piso={PISO} alto={ALTO} xs={[172, 492, 806]} titulo="¿Qué más cambia de un lugar a otro?" /> },
  { voz: "La cobertura de salud.", el: <Cuadro pintura="rec_carnet"><T y={290} t={92} ancho={846}>La cobertura de salud</T><T y={1190} t={48} ancho={846}>Es tener obra social, prepaga o un plan estatal</T><Fuente texto={CENSO} y={1392} /></Cuadro> },
  { voz: "En la Ciudad de Buenos Aires, la tienen 84 de cada 100 personas.", el: <Creds i={0} /> },
  { voz: "En Córdoba, 66.", el: <Creds i={1} /> },
  { voz: "En Chaco, 48.", el: <Creds i={2} /> },
  { voz: "Tres realidades muy distintas dentro del mismo país.", el: <Cuadro pintura="rec_final" firma={CREMA}><T y={290} t={86} ancho={846} color={CREMA}>Tres realidades muy distintas dentro del mismo país</T></Cuadro> },
  { voz: "¿Vos qué creés que pesa en esos 7 años? Te leemos.", el: <Cuadro pintura="rec_final" firma={CREMA}><T y={290} t={84} ancho={886} color={CREMA}>{PREGUNTA}</T><Brecha /><Fuente texto={VIDA} /></Cuadro> },
  { voz: "Estos y otros datos, encontralos en la página de datina.com.ar.", el: <Img src={staticFile("cierre.png")} style={{ width: 1080, height: 1920 }} /> },
];
// La letra de los afiches (Ventas, Quién nos compra, En qué creemos): la palabra clave en Saira, gastada, y lo demás en Piazzolla cursiva
const VIOLETA = "#1a5632";
const Titulo: React.FC<{ claro?: boolean; children: React.ReactNode }> = ({ claro, children }) => (
  <Lienzo style={{ filter: claro ? "drop-shadow(0 2px 10px rgba(28,34,66,.45))" : "drop-shadow(0 0 12px rgba(255,250,235,.75))" }}>{children}</Lienzo>
);
const SoloC: React.FC<{ pintura: string; i: number }> = ({ pintura, i }) => (
  <Cuadro pintura={pintura}>
    <Titulo><Cursiva x={62} y={298} t={66} color={TINTA}>{LUGARES[i].nombre}</Cursiva><Afiche x={64} y={532} t={276} ancho={254} color={TINTA}>{LUGARES[i].anios}</Afiche><Cursiva x={338} y={530} t={112} color={TINTA}>años</Cursiva></Titulo>
    <Fuente texto={VIDA} ancho={360} />
  </Cuadro>
);
// La cobertura como una copa que se llena: la parte de color es la parte de la gente con cobertura
const TONOS = ["#1d2a40", "#5c6b14", "#17633f"]; // el color del árbol de cada lugar, oscurecido para que se lea
const CopaC: React.FC<{ i: number }> = ({ i }) => (
  <Cuadro pintura={["pro_caba", "pro_cordoba", "pro_chaco"][i]}>
    <Titulo>
      <Cursiva x={62} y={298} t={66} color={TINTA}>{LUGARES[i].nombre}</Cursiva>
      <Afiche x={64} y={524} t={264} ancho={244} color={TONOS[i]}>{LUGARES[i].con}</Afiche><Afiche x={332} y={524} t={150} ancho={420} color={TINTA}>DE CADA 100</Afiche>
      <Cursiva x={62} y={594} t={42} color={TINTA}>tienen obra social, prepaga o un plan estatal</Cursiva>
      <Afiche x={64} y={1276} t={92} color={TINTA} gastada={false}>{100 - LUGARES[i].con}</Afiche><Cursiva x={144} y={1274} t={56} color={TINTA}>no tienen</Cursiva>
    </Titulo>
    <Fuente texto={CENSO} ancho={260} />
  </Cuadro>
);
const CopasC: React.FC = () => (
  <Cuadro pintura="pro_tres">
    <Titulo><Afiche x={540} y={424} t={204} ancho={820} ancla="middle" color={TINTA}>TRES REALIDADES</Afiche><Cursiva x={540} y={500} t={58} ancla="middle" color={TINTA}>muy distintas en cobertura de salud</Cursiva></Titulo>
    {LUGARES.map((l, i) => (
      <div key={l.nombre} style={{ position: "absolute", left: [232, 540, 848][i] - 150, width: 300, top: 556, textAlign: "center", color: TINTA, textShadow: halo(TINTA), lineHeight: 0.95 }}>
        <div style={{ height: 76, display: "flex", alignItems: "flex-end", justifyContent: "center", fontFamily: piazzollaAfiche, fontStyle: "italic", fontWeight: 800, fontSize: 38, textWrap: "balance" }}>{l.nombre}</div>
        <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 140, lineHeight: 0.84, marginTop: 6, color: TONOS[i] }}>{l.con}<span style={{ fontSize: 48, color: TINTA }}> DE 100</span></div>
      </div>
    ))}
    <Fuente texto={CENSO} />
  </Cuadro>
);
const JuntosC: React.FC = () => (
  <Cuadro pintura="rec_tres">
    <Titulo><Cursiva x={62} y={314} t={82} color={TINTA}>¿Qué más cambia</Cursiva><Afiche x={64} y={476} t={166} ancho={846} color={VIOLETA}>DE UN LUGAR A OTRO?</Afiche></Titulo>
    {LUGARES.map((l, i) => (
      <div key={l.nombre} style={{ position: "absolute", left: [172, 492, 806][i] - 170, width: 340, bottom: 1920 - PISO + (ALTO * l.anios) / LUGARES[0].anios + 12, textAlign: "center", color: TINTA, textShadow: halo(TINTA), lineHeight: 0.95 }}>
        <div style={{ fontFamily: piazzollaAfiche, fontStyle: "italic", fontWeight: 800, fontSize: 38, textWrap: "balance" }}>{l.nombre}</div>
        <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 126, lineHeight: 0.84, marginTop: 6 }}>{l.anios}<span style={{ fontFamily: piazzollaAfiche, fontStyle: "italic", fontWeight: 800, fontSize: 44 }}> años</span></div>
      </div>
    ))}
    <Fuente texto={VIDA} />
  </Cuadro>
);
const CUERPOS_C: React.ReactElement[] = [
  <Cuadro pintura="rec_portada"><Titulo><Cursiva x={62} y={322} t={96} color={TINTA}>El lugar donde</Cursiva><Afiche x={64} y={558} t={236} ancho={846} color={TINTA}>NACÉS</Afiche><Cursiva x={62} y={644} t={80} color={TINTA}>puede definir cuántos</Cursiva><Afiche x={64} y={904} t={232} ancho={846} color={VIOLETA}>AÑOS VIVÍS</Afiche></Titulo></Cuadro>,
  <Cuadro pintura="rec_lugares"><Titulo><Cursiva x={62} y={322} t={88} color={TINTA}>La diferencia llega a</Cursiva><Afiche x={64} y={618} t={264} ancho={846} color={VIOLETA}>MÁS DE {String(BRECHA)} AÑOS</Afiche><Cursiva x={62} y={700} t={60} color={TINTA}>de esperanza de vida al nacer</Cursiva></Titulo><Fuente texto={VIDA} /></Cuadro>,
  <SoloC pintura="arb_caba" i={0} />, <SoloC pintura="arb_cordoba" i={1} />, <SoloC pintura="arb_chaco" i={2} />, <JuntosC />,
  <Cuadro pintura="pro_vacia"><Titulo><Cursiva x={62} y={344} t={118} color={TINTA}>La cobertura</Cursiva><Afiche x={64} y={604} t={312} ancho={846} color={TONOS[0]}>DE SALUD</Afiche><Cursiva x={62} y={1296} t={44} color={TINTA}>La copa entera</Cursiva><Cursiva x={62} y={1344} t={44} color={TINTA}>son 100 personas</Cursiva></Titulo></Cuadro>,
  <CopaC i={0} />, <CopaC i={1} />, <CopaC i={2} />,
  <Cuadro pintura="rec_final" firma={CREMA}><Titulo claro><Afiche x={64} y={410} t={208} ancho={846} color={CREMA}>TRES REALIDADES</Afiche><Cursiva x={62} y={486} t={72} color={CREMA}>muy distintas dentro del</Cursiva><Afiche x={64} y={680} t={176} ancho={600} color={CREMA}>MISMO PAÍS</Afiche></Titulo></Cuadro>,
  <Cuadro pintura="rec_final" firma={CREMA}><Titulo claro><Cursiva x={62} y={314} t={76} color={CREMA}>¿Vos qué creés que pesa</Cursiva><Afiche x={64} y={560} t={218} ancho={846} color={CREMA}>EN ESOS {String(BRECHA)} AÑOS?</Afiche><Afiche x={806} y={TOPE - 16} t={96} ancla="middle" color={CREMA} gastada={false}>{BRECHA} AÑOS</Afiche></Titulo><Brecha mudo /><Fuente texto={VIDA} /></Cuadro>,
  RECORRIDO[12].el,
];
const RECORRIDO_C = RECORRIDO.map((r, i) => ({ ...r, el: CUERPOS_C[i] }));
// La hoja con todo el recorrido
const COL = 5, AN = 480, SEP = 40, FILA = (AN * 16) / 9 + 190;
const ANCHO_HOJA = COL * AN + (COL + 1) * SEP, ALTO_HOJA = Math.ceil(RECORRIDO.length / COL) * FILA + SEP * 2;
const Hoja: React.FC<{ lista?: typeof RECORRIDO }> = ({ lista = RECORRIDO }) => (
  <AbsoluteFill style={{ background: "#f6f3ea" }}>
    {lista.map((r, i) => (
      <div key={i} style={{ position: "absolute", left: SEP + (i % COL) * (AN + SEP), top: SEP + Math.floor(i / COL) * FILA, width: AN }}>
        <div style={{ position: "relative", width: AN, height: (AN * 16) / 9, overflow: "hidden", borderRadius: 14 }}><div style={{ position: "absolute", width: 1080, height: 1920, transform: `scale(${AN / 1080})`, transformOrigin: "0 0" }}>{r.el}</div></div>
        <div style={{ ...LT, fontSize: 27, lineHeight: 1.16, color: TINTA, marginTop: 14, textWrap: "pretty" }}>{i + 1}. {r.voz}</div>
      </div>
    ))}
  </AbsoluteFill>
);
const CIERRE = <Composition id="cierre" component={() => <CierreSol />} durationInFrames={150} fps={30} width={1080} height={1920} />;
const DOS = (["a", "b"] as const).flatMap((v) => [
  <Still key={`hoja-${v}`} id={`hoja-${v}`} component={() => <Letras v={v}><Hoja /></Letras>} width={ANCHO_HOJA} height={Math.round(ALTO_HOJA)} />,
  ...RECORRIDO.map((r, i) => <Still key={`rec-${v}-${i}`} id={`rec-${v}-${String(i + 1).padStart(2, "0")}`} component={() => <Letras v={v}>{r.el}</Letras>} width={1080} height={1920} />),
]);
// La muestra de las dos letras de Datina, con su nombre
const Muestra: React.FC<{ v: keyof typeof LETRAS_DATINA; x: number }> = ({ v, x }) => (
  <div style={{ position: "absolute", left: x, top: 0, width: 1080, height: 1560, overflow: "hidden" }}>
    <div style={{ position: "absolute", width: 1080, height: 1920, top: -120 }}>{v === "afiche" ? CUERPOS_C[0] : RECORRIDO[0].el}</div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 250, background: "#f6f3ea" }} />
    {v === "libro" ? <Libro x={64} y={1372} t={104} ancho={900} color={TINTA}>{LETRAS_DATINA.libro.nombre}</Libro> : <div style={{ position: "absolute", left: 64, top: 1364, fontSize: 150, color: TINTA, ...LETRAS_DATINA.afiche.clave }}>{LETRAS_DATINA.afiche.nombre}</div>}
  </div>
);
const AFICHES = [
  <Still key="copas-tres" id="copas-tres" component={() => <Letras v="a"><CopasC /></Letras>} width={1080} height={1920} />,
  <Composition key="cien" id="cien-arbolitos" component={CienArbolitos} durationInFrames={DURACION_CIEN} fps={30} width={1080} height={1920} defaultProps={{ mostrarGuias: false }} />,
  <Composition key="reel" id="reel-vida" component={ReelVida} durationInFrames={duracion("copa")} fps={30} width={1080} height={1920} defaultProps={{ mostrarGuias: false, quieta: false }} />,
  <Composition key="reel-cien" id="reel-cien" component={ReelCien} durationInFrames={duracion("cien")} fps={30} width={1080} height={1920} defaultProps={{ mostrarGuias: false, quieta: false }} />,
  <Still key="letras" id="letras-datina" component={() => <Letras v="a"><AbsoluteFill style={{ background: "#f6f3ea" }}><Muestra v="afiche" x={0} /><Muestra v="libro" x={1100} /></AbsoluteFill></Letras>} width={2180} height={1560} />,
  <Still key="hoja-c" id="hoja-c" component={() => <Letras v="a"><Hoja lista={RECORRIDO_C} /></Letras>} width={ANCHO_HOJA} height={Math.round(ALTO_HOJA)} />,
  ...RECORRIDO_C.map((r, i) => <Still key={`rec-c-${i}`} id={`rec-c-${String(i + 1).padStart(2, "0")}`} component={() => <Letras v="a">{r.el}</Letras>} width={1080} height={1920} />),
];
registerRoot(() => <>{Object.entries({ ...VIEJOS, ...CUADROS }).map(([id, el]) => <Still key={id} id={id} component={() => <Letras v="a">{el}</Letras>} width={1080} height={1920} />)}{DOS}{AFICHES}{CIERRE}</>);
