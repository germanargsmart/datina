// El reel de Neuquén completo. Los primeros 16 segundos están en ../gancho/Gancho.tsx, y acá los sueldos, el cierre y el montaje.
// El autor aprobó el formato y pidió los sueldos con billetes (21 de diciembre de 2026: "dale, armá los 51 segundos con billetes").
// Un solo objeto y una sola escala en todas las escenas: un fajo de cien billetes de $10.000 es un millón, y mide U píxeles.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import datos from "../../../datos/neuquen.json";
import guion from "../../../datos/neuquen-voz.json";
import tiempos from "../../../datos/neuquen-v2-40s-grave-palabras-final.json";
import { DATINA } from "../../../estilo/datina";
import { n0, n1, pct } from "../../../estilo/textos";
import { camara, dato, tic } from "../../comercio/piezas";
import { Afiche, Cae, CREMA, Cursiva, Firma, foto, Fuente, Lienzo, mono, posado, PreguntaFinal, Reloj, saira, textura, TINTA, tope, tramo, useF } from "../../comercio-afiches/materiales";
import type { VozEditada } from "../../natalidad40/tiempos";
import { type Efecto, enOrden } from "../../otros-datos/voz";
import { CierreReel, duracionReel, SonidoReel } from "../../pbi-reels/sistema";
import { Gente, LuzGente, Rasgado, Textura } from "../../voto-reel/papeles";
import { ARENA, AZUL, C as G, CELESTE, Chapa, cue, EFECTOS as EFECTOS_GANCHO, FIN_GANCHO, FUENTE, Papel, Paso, Pesos, Petroleo, PISO, Portada, Rayas, sacude, Tierra, Triple } from "../gancho/Gancho";

const VOZ = tiempos as VozEditada;
const LADRILLO = "#b5532f";

// ─── Los datos ──────────────────────────────────────────────────────────────────────────────────────────────────
const S = datos.sueldos;
const BILLETE = 10000;
const POR_FAJO = 100;
const MILLON = BILLETE * POR_FAJO;
const mill = (v: number) => n1(v / MILLON);
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const [ANIO_S, MES_S] = datos.mesSueldos.split("-");
const MES = `${MESES[Number(MES_S) - 1]} de ${ANIO_S}`;
const [TRI, ANIO_T] = datos.puestos.trimestre.split("T");
const TRIMESTRE = `${["primer", "segundo", "tercer", "cuarto"][Number(TRI) - 1]} trimestre de ${ANIO_T}`;
const FUENTE_S = `OEDE, Secretaría de Trabajo (${ANIO_S})`;
// lo cobrado en el año, para saber quién lideraba
const enElAnio = (zona: string, anio: string) => datos.lineaSueldos.filter((x) => x.zona === zona && x.mes.startsWith(anio)).reduce((a, x) => a + x.sueldo, 0);
const HASTA = "2024";
const lideraSC = (a: string) => enElAnio("SANTA CRUZ", a) > enElAnio("NEUQUEN", a);
const veces = S.neuquen / S.pais;
if (!guion.frases.some((x) => x.id === "santacruz" && x.texto.includes(`hasta ${HASTA}`))) throw new Error("La voz ya no dice hasta qué año lideraba Santa Cruz");
if (!(veces >= 1.8 && veces < 2 && S.neuquen > S.santaCruz && S.santaCruz > S.caba && lideraSC(HASTA) && !lideraSC(String(Number(HASTA) + 1))
  && Math.round(1 / datos.puestos.cuota) === 6 && Math.abs(datos.puestos.masa - 1 / 3) < 0.02)) throw new Error("Los sueldos ya no dicen lo que dice la voz");

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const M = {
  si: cue("sueldo", "Si"), ahi: cue("sueldo", "ahí"), tambien: cue("sueldo", "también"), sueldo: cue("sueldo", "sueldo"),
  cobran: cue("bruto", "cobran"), cifra: cue("bruto", "4,5"), millones: cue("bruto", "millones"),
  ninguna: cue("doble", "Ninguna"), casi: cue("doble", "casi"), doble: cue("doble", "doble"),
  santa: cue("santacruz", "Santa"), disputa: cue("santacruz", "disputa"), lideraba: cue("santacruz", "lideraba"),
  pero: cue("pero", "Pero"), todos: cue("pero", "todos"),
  un: cue("dos", "Un"), dosuno: cue("dos", "2,1"), el: cue("dos", "El"), nueve: cue("dos", "9,7"),
  esa: cue("tercio", "Esa"), uno: cue("tercio", "uno"), tercio: cue("tercio", "tercio"),
  entonces: cue("entonces", "Entonces"), riqueza: cue("entonces", "riqueza"), subsuelo: cue("entonces", "subsuelo"), llega: cue("entonces", "llega"), bolsillos: cue("entonces", "todos"),
  y: cue("comentarios", "¿Y"), leemos: cue("leemos", "Te"), datina: cue("datina", "Datina"),
};
enOrden(Object.values(M));
const C = {
  sueldo: FIN_GANCHO, bruto: M.cobran - 6, doble: M.ninguna - 5, santa: M.santa - 5, pero: M.pero - 5, dos: M.un - 5,
  tercio: M.esa - 3, entonces: M.entonces - 5, oficio: M.llega - 3, pregunta: M.y - 5,
};
export const DURACION = duracionReel(VOZ, M.datina);
// Un rótulo que entra con `Cae` se ve entero 10 cuadros después
const SE_VE: [string, number, number][] = [
  ["El sueldo", M.tambien + 14, C.bruto], ["Un millón", M.sueldo + 14, C.bruto],
  ["Los millones", M.cifra + 7, C.doble], ["Brutos por mes", M.millones + 4, C.doble],
  ["Casi el doble", M.doble + 7, C.santa], ["Que en todo el país", M.doble + 13, C.santa],
  ["Le disputa el puesto", M.disputa + 7, C.pero], ["Lideraba", M.lideraba + 7, C.pero],
  ["No todos", M.pero + 7, C.dos], ["Comercio", M.dosuno + 7, M.nueve - 6], ["Petróleo", M.nueve + 5, C.tercio],
  ["Uno de cada seis", M.uno + 7, C.entonces], ["Un tercio", M.tercio + 7, C.entonces],
  ["Subsuelo", M.subsuelo - 2, C.oficio], ["No llega igual", M.llega + 9, C.pregunta], ["A todos los bolsillos", M.bolsillos + 7, C.pregunta], ["Te leemos", M.leemos + 7, M.datina],
];
const cortos = SE_VE.filter(([, a, b]) => b - a < 36).map(([n, a, b]) => `${n}: ${b - a}`);
if (cortos.length) throw new Error(`Se ven enteros menos de 36 cuadros: ${cortos.join(", ")}`);

// ─── Los fajos ──────────────────────────────────────────────────────────────────────────────────────────────────
const U = 124;
const ANCHO = 312;
// Un fajo: la cara del billete de verdad, el canto de los otros noventa y nueve y la faja de papel
const Fajo: React.FC<{ semilla: string; alto?: number; ancho?: number }> = ({ semilla, alto = U, ancho = ANCHO }) => {
  const g = alto / U;
  const cantos = Array.from({ length: 6 }, (_, i) => `${(i + 1) * 1.6 * g}px ${(i + 1) * 1.2 * g}px 0 ${i % 2 ? "#a99d92" : "#efe6da"}`).join(", ");
  return (
    <div style={{ position: "relative", width: ancho, height: alto, transform: `rotate(${(random(`fg${semilla}`) - 0.5) * 2.2}deg)`, boxShadow: `${cantos}, ${12 * g}px ${12 * g}px ${12 * g}px rgba(0,0,0,.42)`, backgroundColor: "#f6f0e6", boxSizing: "border-box", padding: 4 * g }}>
      <Img src={staticFile("local/peso-hoy-10000.png")} style={{ display: "block", width: "100%", height: "100%", objectFit: "fill", filter: "contrast(1.12) saturate(1.15)" }} />
      <div style={{ position: "absolute", left: "27%", top: 0, bottom: 0, width: "11%", overflow: "hidden", boxShadow: "0 0 4px rgba(0,0,0,.5)" }}><Textura de="kraft.jpg" x={random(`fk${semilla}`) * 600} y={random(`fy${semilla}`) * 900} /></div>
    </div>
  );
};
// Una columna de fajos parada en `piso`. Los enteros caen de a uno, y la fracción asoma por detrás del último: no se corta ningún billete
const Columna: React.FC<{ id: string; x: number; pesos: number; en?: number; paso?: number; piso?: number }> = ({ id, x, pesos, en, paso = 3, piso = PISO }) => {
  const f = useF() ?? 1e4;
  const monto = pesos / MILLON;
  const enteros = Math.floor(monto);
  const corre = (i: number) => (random(`${id}c${i}`) - 0.5) * 18;
  const asoma = en === undefined ? 1 : tramo(f, en + enteros * paso + 4, 7);
  return (
    <>
      <div style={{ position: "absolute", left: x - ANCHO / 2 + corre(99), top: piso - U * (enteros + (monto - enteros) * asoma), opacity: asoma > 0 ? 1 : 0 }}><Fajo semilla={`${id}f`} /></div>
      {Array.from({ length: enteros }, (_, i) => {
        const k = en === undefined ? 1 : tramo(f, en + i * paso, 7, Easing.in(Easing.quad));
        return k <= 0 ? null : <div key={i} style={{ position: "absolute", left: x - ANCHO / 2 + corre(i), top: piso - U * (i + 1) - (1 - k) * 1700 }}><Fajo semilla={`${id}${i}`} /></div>;
      })}
    </>
  );
};
const Piso: React.FC<{ children?: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", left: -40, right: -40, top: PISO, height: 460, overflow: "hidden", background: "rgba(20,12,5,.2)" }}>{children}</div>;
const Nota: React.FC<{ y: number; color?: string; ancho?: number; x?: number; children: React.ReactNode }> = ({ y, color = TINTA, ancho = 900, x = 64, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: ancho, fontFamily: mono, fontWeight: 700, fontSize: 27, lineHeight: 1.32, color }}>{children}</div>
);
const Titulo: React.FC<{ children: React.ReactNode }> = ({ children }) => <Lienzo style={{ filter: "drop-shadow(0 8px 8px rgba(0,0,0,.32))" }}>{children}</Lienzo>;
const Moneda: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x - 58, top: y - 58, width: 116, height: 116, borderRadius: "50%", overflow: "hidden", border: `7px solid ${CREMA}`, boxSizing: "border-box", boxShadow: "0 10px 14px rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: saira, fontWeight: 900, fontSize: 68, color: TINTA, transform: "rotate(-6deg)" }}>
    <Img src={textura("oro.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /><span style={{ position: "relative" }}>1.ª</span>
  </div>
);
const PISO_NOTA = PISO + 12;

// ─── 6. El sueldo: un fajo de cerca, sobre la barda. Acá se dice cuánto vale ────────────────────────────────────
const Sueldo: React.FC = () => {
  const f = useF() ?? 0;
  const cae = tramo(f, M.sueldo - 5, 8, Easing.in(Easing.quad));
  const zoom = 1 + 0.0006 * (posado(f) - C.sueldo);
  return (
    <AbsoluteFill>
      <Papel color={CELESTE} />
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 80%" }}>
        <Img src={foto("recorte-anelo-bardas")} style={{ position: "absolute", left: -1010, top: 880, width: 2757, maxWidth: "none", filter: "contrast(1.12) saturate(1.15) drop-shadow(0 -10px 12px rgba(0,0,0,.4))" }} />
        <div style={{ position: "absolute", left: 120, top: 960 - (1 - cae) * 1500, transform: `rotate(${(1 - cae) * -14 - 2}deg)`, opacity: cae > 0 ? 1 : 0 }}><Fajo semilla="grande" ancho={740} alto={312} /></div>
      </AbsoluteFill>
      <Titulo><Cursiva x={62} y={400} t={118} color={TINTA}>Si trabajás ahí,</Cursiva></Titulo>
      <Cae en={M.tambien - 2}><Titulo><Cursiva x={62} y={520} t={86} color={TINTA}>también se nota en</Cursiva></Titulo></Cae>
      <Cae en={M.tambien + 4} centro="45% 40%"><Titulo><Afiche x={60} y={880} t={400} ancho={888} color={CREMA}>EL SUELDO</Afiche></Titulo></Cae>
      <Cae en={M.sueldo + 4} desde="abajo" giro={5}><Chapa x={490} y={1310} t={92} fondo={DATINA.sol} giro={-2}>{`1 fajo = ${n0(1)} millón`}</Chapa></Cae>
      {f >= M.sueldo + 12 ? <Nota y={1455} color={CREMA}>{`${n0(POR_FAJO)} billetes de $${n0(BILLETE)}`}</Nota> : null}
      <Rayas o={0.26} />
    </AbsoluteFill>
  );
};

// ─── 7. Los 4,5 millones, fajo sobre fajo ───────────────────────────────────────────────────────────────────────
const Bruto: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <AbsoluteFill>
      <Papel color={ARENA} />
      <Piso />
      <Columna id="nqn" x={300} pesos={S.neuquen} en={C.bruto - 5} paso={8} />
      <Cae en={M.cifra - 14} desde="derecha"><Chapa x={715} y={1180} t={92} fondo={DATINA.sol} giro={-3}>NEUQUÉN</Chapa></Cae>
      <Titulo><Cursiva x={62} y={340} t={63} color={TINTA}>En un empleo privado registrado</Cursiva><Cursiva x={62} y={420} t={63} color={TINTA}>se cobran, en promedio,</Cursiva></Titulo>
      <Cae en={M.cifra - 3} centro="45% 33%"><Titulo><Afiche x={60} y={735} t={330} ancho={888} color={AZUL}>{`${mill(S.neuquen)} MILLONES`}</Afiche></Titulo></Cae>
      <Cae en={M.millones - 6} desde="derecha"><Titulo><Cursiva x={425} y={860} t={82} color={TINTA}>brutos por mes</Cursiva></Titulo></Cae>
      {f >= M.cifra - 6 ? <Nota x={540} y={1330} ancho={400}>{`Sueldo bruto promedio, ${MES}`}</Nota> : null}
      <Rayas />
      <Fuente texto={FUENTE_S} color={TINTA} />
    </AbsoluteFill>
  );
};

// ─── 8. Casi el doble que en todo el país ───────────────────────────────────────────────────────────────────────
const Doble: React.FC = () => (
  <AbsoluteFill>
    <Papel color={LADRILLO} />
    <Piso />
    <Columna id="nqn" x={300} pesos={S.neuquen} />
    <Columna id="pais" x={705} pesos={S.pais} en={M.casi - 12} paso={5} />
    <Chapa x={300} y={1240} t={78} fondo={DATINA.sol} giro={-3}>NEUQUÉN</Chapa>
    <Chapa x={300} y={1346} t={104} giro={-3}>{mill(S.neuquen)}</Chapa>
    <Cae en={M.casi - 4} desde="abajo"><Chapa x={705} y={1240} t={78} giro={2}>TODO EL PAÍS</Chapa><Chapa x={705} y={1346} t={104} giro={2}>{mill(S.pais)}</Chapa></Cae>
    <Titulo><Cursiva x={62} y={352} t={92} color={CREMA}>Ninguna paga mejor</Cursiva></Titulo>
    <Cae en={M.doble - 3} centro="45% 33%"><Titulo><Afiche x={60} y={650} t={300} ancho={888} color={DATINA.sol}>CASI EL DOBLE</Afiche></Titulo></Cae>
    <Cae en={M.doble + 3} desde="derecha"><Titulo><Cursiva x={330} y={755} t={80} color={CREMA}>que en todo el país</Cursiva></Titulo></Cae>
    <Nota y={PISO_NOTA - 4} color={CREMA}>{`Millones de pesos brutos por mes, ${MES}`}</Nota>
    <Rayas o={0.24} />
    <Fuente texto={FUENTE_S} />
  </AbsoluteFill>
);

// ─── 9. Santa Cruz le disputa el puesto ─────────────────────────────────────────────────────────────────────────
const SantaCruz: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <AbsoluteFill>
      <Papel color={AZUL} />
      <Img src={foto("glaciar-perito-moreno")} style={{ position: "absolute", left: -900, top: 640, height: 1330, maxWidth: "none", filter: "contrast(1.1) saturate(1.1)", transform: `scale(${1.02 + 0.0007 * (posado(f) - C.santa)})` }} />
      <Rasgado borde={790} tapa="arriba" color={AZUL} semilla="glaciar" />
      <div style={{ position: "absolute", left: -40, right: -40, top: PISO, height: 460, background: "rgba(8,30,52,.82)" }} />
      <Columna id="nqn" x={300} pesos={S.neuquen} />
      <Columna id="sc" x={705} pesos={S.santaCruz} en={C.santa - 4} paso={5} />
      <Moneda x={300} y={PISO - (S.neuquen / MILLON) * U - 62} />
      <Chapa x={300} y={1240} t={78} fondo={DATINA.sol} giro={-3}>NEUQUÉN</Chapa>
      <Chapa x={300} y={1346} t={104} giro={-3}>{mill(S.neuquen)}</Chapa>
      <Cae en={M.disputa - 6} desde="abajo"><Chapa x={705} y={1240} t={78} giro={2}>SANTA CRUZ</Chapa><Chapa x={705} y={1346} t={104} giro={2}>{mill(S.santaCruz)}</Chapa></Cae>
      <Cae en={M.santa - 3} centro="45% 25%"><Titulo><Afiche x={60} y={570} t={300} ancho={888} color={DATINA.sol}>SANTA CRUZ</Afiche></Titulo></Cae>
      <Cae en={M.disputa - 3} desde="derecha"><Titulo><Cursiva x={62} y={690} t={94} color={CREMA}>le disputa el puesto</Cursiva></Titulo></Cae>
      <Cae en={M.lideraba - 3} centro="65% 47%" giro={-8}><Chapa x={705} y={868} t={58} fondo={TINTA} color={CREMA} giro={3}>{`Lideraba hasta ${HASTA}`}</Chapa></Cae>
      <Nota y={PISO_NOTA - 4} color={CREMA}>{`Millones de pesos brutos por mes, ${MES}`}</Nota>
      <Rayas o={0.2} />
      <Fuente texto={FUENTE_S} />
    </AbsoluteFill>
  );
};

// ─── 10. No todos ganan eso: la pila se abre en dos ─────────────────────────────────────────────────────────────
const NoTodos: React.FC = () => {
  const f = useF() ?? 0;
  const k = tramo(f, M.todos - 3, 14, Easing.inOut(Easing.cubic));
  const n = Math.floor(S.neuquen / MILLON);
  return (
    <AbsoluteFill>
      <Papel color={TINTA} />
      {Array.from({ length: n }, (_, i) => {
        const lado = i % 2 ? 1 : -1;
        return <div key={i} style={{ position: "absolute", left: 505 - ANCHO / 2 + lado * 250 * k, top: PISO - U * (i + 1) + (lado > 0 ? 20 : 120) * k, transform: `rotate(${lado * (8 + i * 4) * k}deg) scale(1.1)` }}><Fajo semilla={`nqn${i}`} /></div>;
      })}
      <Titulo><Cursiva x={62} y={400} t={150} color={CREMA}>Pero</Cursiva></Titulo>
      <Cae en={M.pero - 3} centro="45% 40%"><Titulo><Afiche x={60} y={780} t={430} ancho={888} color={DATINA.sol}>NO TODOS</Afiche><Cursiva x={62} y={915} t={128} color={CREMA}>ganan eso</Cursiva></Titulo></Cae>
      <Rayas o={0.2} />
    </AbsoluteFill>
  );
};

// ─── 11. Comercio contra petróleo ───────────────────────────────────────────────────────────────────────────────
const Dos: React.FC = () => {
  const f = useF() ?? 0;
  const segundo = f >= M.nueve - 6;
  return (
    <AbsoluteFill>
      <Papel color={DATINA.sol} />
      <Piso><Petroleo top={-300} /></Piso>
      <Columna id="com" x={250} pesos={S.comercio} en={C.dos - 4} paso={7} />
      <Columna id="pet" x={760} pesos={S.petroleo} en={M.el - 4} paso={2.5} />
      <Cae en={M.dosuno - 4} desde="abajo"><Chapa x={250} y={1395} t={70} giro={-2}>COMERCIO</Chapa></Cae>
      <Cae en={M.el + 3} desde="abajo"><Chapa x={760} y={1395} t={70} fondo={TINTA} color={CREMA} giro={2}>PETRÓLEO</Chapa></Cae>
      {segundo ? (
        <>
          <Chapa x={250} y={1118} t={92} giro={-3}>{mill(S.comercio)}</Chapa>
          <Titulo><Cursiva x={62} y={400} t={108} color={TINTA}>El petróleo,</Cursiva></Titulo>
          <Cae en={M.nueve - 6} centro="28% 35%"><Titulo><Afiche x={60} y={800} t={480} ancho={500} color={TINTA}>{mill(S.petroleo)}</Afiche><Cursiva x={62} y={990} t={100} color={TINTA}>millones</Cursiva></Titulo></Cae>
        </>
      ) : (
        <>
          <Titulo><Cursiva x={62} y={340} t={88} color={TINTA}>Un comercio</Cursiva><Cursiva x={62} y={430} t={88} color={TINTA}>minorista paga</Cursiva></Titulo>
          <Cae en={M.dosuno - 3} centro="28% 35%"><Titulo><Afiche x={60} y={800} t={480} ancho={500} color={TINTA}>{mill(S.comercio)}</Afiche><Cursiva x={62} y={990} t={100} color={TINTA}>millones</Cursiva></Titulo></Cae>
        </>
      )}
      <Nota y={PISO_NOTA - 4} color={CREMA}>{`Sueldo bruto promedio en Neuquén, ${MES}`}</Nota>
      <Rayas o={0.24} />
      <Fuente texto={FUENTE_S} />
    </AbsoluteFill>
  );
};

// ─── 12. Uno de cada seis empleos, un tercio de los sueldos ─────────────────────────────────────────────────────
const Tercio: React.FC = () => {
  const f = useF() ?? 0;
  const sube = tramo(f, M.uno, 9, Easing.out(Easing.back(1.6)));
  const tapa = tramo(f, M.tercio - 3, 12, Easing.inOut(Easing.cubic));
  const [x0, y0, w] = [64, 1130, 286];
  return (
    <AbsoluteFill>
      <Papel color={ARENA} />
      <Titulo><Cursiva x={62} y={340} t={80} color={TINTA}>Esa actividad da</Cursiva></Titulo>
      <Cae en={M.uno - 3} centro="45% 28%"><Titulo><Afiche x={60} y={575} t={270} ancho={888} color={AZUL}>1 DE CADA 6</Afiche></Titulo></Cae>
      <Lienzo>
        <LuzGente />
        {Array.from({ length: 6 }, (_, i) => <Gente key={i} x={130 + i * 149} y={(i === 0 ? 838 - 26 * sube : 838)} ancho={i === 0 ? 142 + 16 * sube : 142} semilla={[14, 2, 9, 15, 17, 7][i]} filo={0.07} k={tramo(f, C.tercio - 5 + i * 2.5, 8)} />)}
      </Lienzo>
      <Cae en={M.uno - 1} desde="derecha"><Titulo><Cursiva x={640} y={925} t={82} color={TINTA}>empleos</Cursiva></Titulo></Cae>
      <Cae en={M.uno + 4} desde="abajo"><Chapa x={225} y={858} t={50} fondo={TINTA} color={CREMA} giro={-3}>petróleo y gas</Chapa></Cae>
      <Cae en={M.tercio - 3} centro="45% 57%"><Titulo><Afiche x={60} y={1115} t={225} ancho={888} color={AZUL}>UN TERCIO</Afiche></Titulo></Cae>
      {[0, 1, 2].map((i) => {
        const k = tramo(f, M.tercio - 14 + i * 3, 8, Easing.in(Easing.quad));
        return k <= 0 ? null : (
          <div key={i} style={{ position: "absolute", left: x0 + i * (w + 14), top: y0 + 14 + (1 - k) * 900 }}>
            <Fajo semilla={`ter${i}`} ancho={w} alto={120} />
            {i === 0 ? <div style={{ position: "absolute", left: -6, right: -10, bottom: -10, height: `${tapa * 112}%`, overflow: "hidden", mixBlendMode: "multiply", opacity: 0.8, borderRadius: "14px 20px 8px 10px" }}><Img src={textura("petroleo.jpg")} style={{ position: "absolute", left: -200, top: -500, width: 900, maxWidth: "none" }} /></div> : null}
          </div>
        );
      })}
      <Cae en={M.tercio + 2} desde="derecha"><Titulo><Cursiva x={480} y={1360} t={82} color={TINTA}>de los sueldos</Cursiva></Titulo></Cae>
      {f >= M.tercio + 6 ? <Nota y={1410} ancho={880}>{`En Neuquén, ${pct(datos.puestos.cuota * 100)} de los empleos privados registrados y ${pct(datos.puestos.masa * 100)} de los sueldos, ${TRIMESTRE}`}</Nota> : null}
      <Rayas />
      <Fuente texto={FUENTE_S} color={TINTA} />
    </AbsoluteFill>
  );
};

// ─── 13. Entonces: el subsuelo, y después el oficio ─────────────────────────────────────────────────────────────
const Subsuelo: React.FC = () => {
  const f = useF() ?? 0;
  const p = posado(f) - C.entonces;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0c10" }}>
      <Petroleo />
      <div style={{ position: "absolute", left: -40, right: -40, top: -40, bottom: 0, clipPath: "polygon(0 0,100% 0,100% 980px,0 980px)" }}>
        <Img src={foto("anelo-estepa")} style={{ position: "absolute", left: -860, top: -520, height: 1920, maxWidth: "none", filter: "contrast(1.3) saturate(1.35) brightness(1.02)", transform: `scale(${1.02 + 0.0009 * p})`, transformOrigin: "50% 80%" }} />
        <AbsoluteFill style={{ height: 1040, background: "linear-gradient(180deg, #17507f 0%, #3f8fc6 30%, rgba(230,120,60,.85) 62%, rgba(255,190,120,.6) 100%)", mixBlendMode: "multiply" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: "scaleX(1.06)", clipPath: "polygon(0 0,100% 0,100% 1010px,0 1010px)" }}><Rasgado borde={930} tapa="abajo" color="#a84a2a" semilla="fin1" /></div>
      <div style={{ position: "absolute", left: -40, right: -40, top: 1004, height: 9, background: "#fffaf0" }} />
      <Titulo><Cursiva x={62} y={380} t={112} color={CREMA}>Entonces:</Cursiva></Titulo>
      <Cae en={M.riqueza - 3} centro="45% 30%"><Titulo><Afiche x={60} y={700} t={340} ancho={888} color={CREMA}>LA RIQUEZA</Afiche><Cursiva x={62} y={830} t={112} color={CREMA}>sale del</Cursiva></Titulo></Cae>
      <Cae en={M.subsuelo - 12} centro="45% 68%"><Titulo><Afiche x={60} y={1400} t={410} ancho={888} color={DATINA.sol}>SUBSUELO</Afiche></Titulo></Cae>
      <Rayas o={0.18} />
      <Fuente texto={FUENTE} />
    </AbsoluteFill>
  );
};
const Oficio: React.FC = () => {
  const f = useF() ?? 0;
  const E = 0.42; // la misma escala para los dos: solo se aleja la cámara
  const alto = (v: number) => (v / MILLON) * U * E;
  const piso = PISO - 60;
  return (
    <AbsoluteFill>
      <Papel color={LADRILLO} />
      <div style={{ position: "absolute", left: -40, right: -40, top: piso, height: 560, overflow: "hidden" }}><Petroleo top={-300} /></div>
      <AbsoluteFill style={{ transform: `scale(${E})`, transformOrigin: `0 ${piso}px` }}>
        <Columna id="com" x={270 / E} pesos={S.comercio} piso={piso} />
        <Columna id="pet" x={720 / E} pesos={S.petroleo} piso={piso} en={C.oficio - 3} paso={1.6} />
      </AbsoluteFill>
      <Lienzo>
        <LuzGente />
        <Gente x={270} y={piso - alto(S.comercio) + 4} ancho={128} semilla={2} filo={0.07} k={tramo(f, C.oficio - 3, 8)} />
        <Gente x={720} y={piso - alto(S.petroleo) + 4} ancho={128} semilla={14} filo={0.07} k={tramo(f, C.oficio + 17, 8)} />
      </Lienzo>
      <Chapa x={270} y={piso - 14} t={56} giro={-2}>COMERCIO</Chapa>
      <Chapa x={720} y={piso - 14} t={56} giro={2}>PETRÓLEO</Chapa>
      <Titulo><Cursiva x={62} y={352} t={108} color={CREMA}>pero</Cursiva></Titulo>
      <Cae en={M.llega - 1} centro="30% 32%"><Titulo><Afiche x={60} y={610} t={280} ancho={888} color={DATINA.sol}>NO LLEGA IGUAL</Afiche></Titulo></Cae>
      <Cae en={M.bolsillos - 3} centro="30% 38%"><Titulo><Cursiva x={62} y={722} t={92} color={CREMA}>a todos los bolsillos</Cursiva></Titulo></Cae>
      <Rayas o={0.24} />
      <Fuente texto={FUENTE_S} />
    </AbsoluteFill>
  );
};

// ─── 14. La pregunta, con la barda de la portada ────────────────────────────────────────────────────────────────
const Pregunta: React.FC = () => (
  <AbsoluteFill>
    <Papel color={DATINA.sol} />
    <Img src={foto("recorte-anelo-bardas")} style={{ position: "absolute", left: -1010, top: 740, width: 2757, maxWidth: "none", filter: "contrast(1.12) saturate(1.15) drop-shadow(0 -10px 12px rgba(0,0,0,.4))" }} />
    <PreguntaFinal arriba="¿Y en tu" grande="PROVINCIA," abajo="de qué se vive?" desde={C.pregunta - 6} leemos={M.leemos - 3} />
    <Rayas o={0.24} />
  </AbsoluteFill>
);

// ─── El montaje ─────────────────────────────────────────────────────────────────────────────────────────────────
const ESCENAS: [number, React.FC, string][] = [
  [0, Portada, TINTA], [G.triple, Triple, TINTA], [G.caba, Paso, CREMA], [G.tierra, Tierra, CREMA], [G.pesos, Pesos, TINTA],
  [C.sueldo, Sueldo, TINTA], [C.bruto, Bruto, TINTA], [C.doble, Doble, CREMA], [C.santa, SantaCruz, CREMA], [C.pero, NoTodos, CREMA], [C.dos, Dos, TINTA],
  [C.tercio, Tercio, TINTA], [C.entonces, Subsuelo, CREMA], [C.oficio, Oficio, CREMA], [C.pregunta, Pregunta, TINTA],
];
const GOLPES: [number, number][] = [[M.sueldo + 3, 1.3], [M.cifra, 1.1], [M.doble, 1.1], [M.santa, 0.8], [M.pero, 1], [M.dosuno, 0.8], [M.nueve - 3, 1.4], [M.uno, 0.8], [M.tercio, 1], [M.subsuelo - 8, 1.1], [M.llega + 2, 1], [C.pregunta + 3, 0.7]];
const papel = (desde: number, volumen = 0.28): Efecto => ({ archivo: "papel", desde, volumen });
const caen = (en: number, pesos: number, paso: number) => Array.from({ length: Math.floor(pesos / MILLON) }, (_, i) => tic(Math.round(en + i * paso + 6), 0.24));
// El autor pidió sacar los golpes ("plum plum") desde el segundo 33: quedan el papel y la cámara
const SIN_GOLPES = 33 * 30;
const EFECTOS: Efecto[] = ([
  ...EFECTOS_GANCHO,
  camara(C.sueldo, 0.22), dato(M.sueldo + 3, 0.3), papel(C.bruto), ...caen(C.bruto - 5, S.neuquen, 8), dato(M.cifra, 0.38),
  papel(C.doble), ...caen(M.casi - 12, S.pais, 5), dato(M.doble, 0.38), papel(C.santa), ...caen(C.santa - 4, S.santaCruz, 5), tic(M.lideraba, 0.34),
  camara(C.pero, 0.3), papel(M.todos - 2, 0.34), papel(C.dos), ...caen(C.dos - 4, S.comercio, 7), dato(M.dosuno, 0.3), ...caen(M.el - 4, S.petroleo, 2.5).filter((_, i) => i % 2 === 0).map((e) => ({ ...e, volumen: 0.15 })), dato(M.nueve - 2, 0.36),
  papel(C.tercio), dato(M.uno, 0.3), dato(M.tercio, 0.38), camara(C.entonces, 0.26), dato(M.subsuelo - 2, 0.36), papel(C.oficio), papel(C.pregunta), tic(M.leemos, 0.34),
] as Efecto[]).filter((e) => e.desde < SIN_GOLPES || !["caja-dato", "tick-dato"].includes(e.archivo));
export const ReelNeuquen: React.FC<{ guias?: boolean }> = ({ guias }) => {
  const f = useCurrentFrame();
  const [desde, Esc, color] = ESCENAS.filter(([en]) => f >= en).at(-1)!;
  const enPesos = Esc === Pesos;
  // mientras el petróleo se escurre todavía se ve oscuro arriba
  const firma = enPesos && f < desde + 8 ? CREMA : color;
  const sinSol = (enPesos && f >= desde + 8) || Esc === Dos || Esc === Pregunta;
  const entra = interpolate(posado(f), [desde, desde + 5], [1.045, 1], { ...tope, easing: Easing.out(Easing.cubic) });
  const nuevas = f >= C.sueldo;
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        <AbsoluteFill style={{ transform: `${sacude(f, GOLPES)}${nuevas ? ` scale(${entra})` : ""}` }}><Esc /></AbsoluteFill>
        {f < M.datina + 8 ? <Firma color={firma} sinSol={sinSol} /> : null}
      </Reloj.Provider>
      <CierreReel desde={M.datina} />
      <SonidoReel voz="voz/neuquen-v2-40s-grave-final.wav" tiempos={VOZ} musica="tangoDeManzana" efectos={EFECTOS} />
      {guias ? <div style={{ position: "absolute", left: 60, right: 130, top: 180, bottom: 320, border: "4px dashed #c8102e" }} /> : null}
    </AbsoluteFill>
  );
};
