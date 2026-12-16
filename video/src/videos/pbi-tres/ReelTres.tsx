// Los tres soles: la superficie de cada sol es lo que el país produce por habitante, en dólares constantes de 2015. En 1975 el de la
// Argentina es el más grande, después cada uno recorre los años y al final se ordenan otra vez.
// La foto: licencias.ts, "buenos-aires-horizonte" (Michelle Maria, CC BY 3.0: va en los créditos).
import React from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import pbi from "../../datos/pbi.json";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, Capa, CREMA, Cursiva, Fuente, Lienzo, textura, TINTA, tramo } from "../comercio-afiches/materiales";
import type { Efecto } from "../otros-datos/voz";
import { Rotulo } from "../voto-reel/papeles";
import { BM, C, CIFRA, entre, type Escena, FIN, FINAL, INI, M, Montaje, NOCHE, Rayas, SOL, Titulo, useCuadro } from "./comun";

const TARDE = "linear-gradient(180deg,rgba(150,28,46,.94),rgba(201,72,38,.86) 45%,rgba(236,120,40,.72) 66%,rgba(236,120,40,.62))";
const OSCURO = "linear-gradient(180deg,rgba(13,20,48,.97),rgba(34,38,92,.93) 45%,rgba(150,60,80,.72) 68%,rgba(150,60,80,.3))";
const AMANECE = "linear-gradient(180deg,rgba(24,78,140,.95),rgba(75,150,205,.85) 40%,rgba(246,176,80,.55) 66%,rgba(246,176,80,0) 84%)";
const VERDE = "linear-gradient(180deg,rgba(8,70,72,.97),rgba(20,112,104,.93) 45%,rgba(94,160,120,.8) 72%,rgba(94,160,120,.4))";
const Cielo: React.FC<{ de: string; a?: string; k?: number; baja?: number; children?: React.ReactNode }> = ({ de, a, k = 0, baja = 0, children }) => (
  <AbsoluteFill>
    <Img src={staticFile("duplicar/cielo.jpg")} style={{ position: "absolute", top: 0, width: 1080, height: 1920 }} />
    <AbsoluteFill style={{ background: de }} />
    {a && k > 0 ? <AbsoluteFill style={{ background: a, opacity: k }} /> : null}
    {children}
    <Img src={staticFile("duplicar/edificios.png")} style={{ position: "absolute", top: baja, width: 1080, height: 1920 }} />
  </AbsoluteFill>
);
const Sol: React.FC<{ x: number; y: number; r: number; o?: number; borde?: string }> = ({ x, y, r, o = 1, borde }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", backgroundColor: SOL, overflow: "hidden", boxShadow: `0 0 ${r * 0.5}px rgba(246,180,14,.55)` }}><Capa src={textura("papel.png")} modo="multiply" /></div>
    {borde ? <Lienzo><circle cx={x} cy={y} r={r} fill="none" stroke={borde} strokeWidth={7} /></Lienzo> : null}
  </div>
);

// ─── Los datos ──────────────────────────────────────────────────────────────────────────────────────────────────
const SERIE = pbi.largo.bancoMundial as unknown as Record<string, Record<string, number>>;
type Pais = "ARG" | "CHL" | "URY";
const PAIS: Record<Pais, { n: string; color: string }> = { ARG: { n: "Argentina", color: SOL }, CHL: { n: "Chile", color: "#ff8f7a" }, URY: { n: "Uruguay", color: "#8fd0f5" } };
const dolares = (id: Pais, a: number) => { const b = Math.floor(a), s = SERIE[id]; return b >= FIN ? s[FIN] : s[b] + (s[b + 1] - s[b]) * (a - b); };
// `R`: el radio de un sol de 20.000 dólares por habitante. La superficie, y no el ancho, es la cifra
const radio = (R: number, v: number) => R * Math.sqrt(v / 20000);
const ordenDe = (a: number) => (Object.keys(PAIS) as Pais[]).sort((p, q) => dolares(q, a) - dolares(p, a));
// Los tres en fila, de mayor a menor, con el mismo espacio entre uno y otro, de borde a borde de la zona segura
const fila = (a: number, R: number, x0 = 62, x1 = 948) => {
  const orden = ordenDe(a), rs = orden.map((p) => radio(R, dolares(p, a)));
  const libre = (x1 - x0 - 2 * rs.reduce((s, r) => s + r, 0)) / 2;
  if (libre < 12) throw new Error(`Los soles no entran en la fila (${libre.toFixed(0)})`);
  let x = x0;
  return Object.fromEntries(orden.map((p, i) => { const cx = x + rs[i]; x += 2 * rs[i] + libre; return [p, { x: cx, r: rs[i] }]; })) as Record<Pais, { x: number; r: number }>;
};
const PAISES = Object.keys(PAIS) as Pais[];
// El nombre va sobre su sol y se mueve con él
const Nombre: React.FC<{ p: Pais; x: number; y: number }> = ({ p, x, y }) => <Rotulo centrado x={x} y={y - 34} t={48} fondo={CREMA}>{PAIS[p].n}</Rotulo>;

// ─── 1. La portada: entera desde el cuadro 0. Cada sol salta cuando la voz nombra a su país ─────────────────────
const ANTES = fila(INI, 235);
const Portada: React.FC = () => {
  const f = useCuadro(), en: Record<Pais, number> = { ARG: M.argentina0, CHL: M.chile0, URY: M.uruguay0 };
  const yDe = (p: Pais) => 1150 - 46 * Math.sin(Math.PI * tramo(f, en[p] - 2, 14, Easing.linear));
  return (
    <AbsoluteFill>
      <Cielo de={TARDE} baja={340}>
        {PAISES.map((p, i) => <Sol key={p} x={197 + 308 * i} y={yDe(p)} r={135} />)}
      </Cielo>
      {PAISES.map((p, i) => <Nombre key={p} p={p} x={197 + 308 * i} y={yDe(p)} />)}
      <Titulo>
        <Cursiva x={62} y={340} t={96} color={CREMA}>¿Quién produce más</Cursiva>
        <Afiche x={60} y={528} t={235} ancho={888} color={CREMA}>POR HABITANTE:</Afiche>
        <Afiche x={60} y={740} t={260} ancho={888} color={SOL}>LA ARGENTINA,</Afiche>
        <Afiche x={60} y={936} t={235} ancho={888} color={SOL}>CHILE O URUGUAY?</Afiche>
      </Titulo>
      <Rayas />
    </AbsoluteFill>
  );
};

// ─── 2. 1975: la Argentina, primera ─────────────────────────────────────────────────────────────────────────────
const Antes: React.FC = () => {
  const f = useCuadro(), k = entre(f, C.antes + 4, M.la - 4);
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} baja={640}>{PAISES.map((p) => <Sol key={p} x={ANTES[p].x} y={1130} r={ANTES[p].r * (0.4 + 0.6 * k)} o={p !== "ARG" && f >= M.primera - 3 ? 0.55 : 1} />)}</Cielo>
      <Titulo><Cursiva x={62} y={352} t={96} color={CREMA}>En</Cursiva><Afiche x={190} y={420} t={255} color={CREMA}>{String(INI)}</Afiche></Titulo>
      <Cae en={M.descontada - 3} desde="derecha"><Rotulo x={64} y={448} t={50} giro={-1}>y descontada la inflación</Rotulo></Cae>
      {f >= M.la - 3 ? <Titulo><Cursiva x={62} y={622} t={88} color={CREMA}>la Argentina iba</Cursiva></Titulo> : null}
      <Cae en={M.primera - 3} centro="45% 40%"><Titulo><Afiche x={60} y={850} t={290} ancho={888} color={SOL}>PRIMERA</Afiche></Titulo></Cae>
      {PAISES.map((p) => <Nombre key={p} p={p} x={ANTES[p].x} y={1130} />)}
      <Cae en={M.casi - 3} desde="abajo"><Rotulo x={64} y={1372} t={92} giro={-1} fondo={TINTA} color={CREMA}>{`con casi ${CIFRA.antes} dólares`}</Rotulo></Cae>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 3. Qué medimos: un sol que se reparte en partes iguales, y una de esas partes es el promedio ───────────────
const PARTES = 24;
const Medida: React.FC = () => {
  const f = useCuadro(), [x, y, r] = [505, 1020, 230];
  const cortes = Math.round(PARTES * entre(f, M.dividido - 3, M.promedio - 8)), sale = tramo(f, M.promedio - 2, 14, Easing.out(Easing.back(1.4)));
  const punta = (i: number, q = r) => { const g = ((i - 0.5) / PARTES) * 2 * Math.PI; return `${(x + q * Math.cos(g)).toFixed(1)} ${(y + q * Math.sin(g)).toFixed(1)}`; };
  return (
    <AbsoluteFill>
      <Cielo de={VERDE} baja={640}><Sol x={x} y={y} r={r} /></Cielo>
      <Lienzo>
        {Array.from({ length: cortes }, (_, i) => <path key={i} d={`M${x} ${y}L${punta(i)}`} stroke="#0d5552" strokeWidth={5} />)}
        {sale > 0 ? <><path d={`M${x} ${y}L${punta(0)}A${r} ${r} 0 0 1 ${punta(1)}Z`} fill="#0d5552" /><path d={`M${x} ${y}L${punta(0)}A${r} ${r} 0 0 1 ${punta(1)}Z`} transform={`translate(${120 * sale} 0)`} fill={CREMA} stroke={CREMA} strokeWidth={6} strokeLinejoin="round" /></> : null}
      </Lienzo>
      <Cae en={M.pbi - 3} centro="30% 20%"><Titulo><Afiche x={60} y={470} t={270} color={SOL}>PBI</Afiche><Cursiva x={372} y={466} t={100} color={CREMA}>por habitante</Cursiva></Titulo></Cae>
      <Cae en={M.valor - 3} desde="izquierda"><Rotulo x={64} y={506} t={56}>El valor de lo que se produce</Rotulo></Cae>
      <Cae en={M.enUn - 3} desde="izquierda"><Rotulo x={64} y={592} t={56}>en un país en un año,</Rotulo></Cae>
      <Cae en={M.dividido - 3} desde="izquierda"><Rotulo x={64} y={678} t={56} fondo={NOCHE} color={CREMA}>dividido por toda su población</Rotulo></Cae>
      {f >= M.promedio - 3 ? <Titulo><Cursiva x={505} y={1350} t={84} color={CREMA} ancla="middle">Es un promedio,</Cursiva></Titulo> : null}
      <Cae en={M.no - 3} centro="47% 76%"><Titulo><Afiche x={60} y={1530} t={215} ancho={888} color={CREMA}>NO UN SUELDO</Afiche></Titulo></Cae>
      <Rayas />
    </AbsoluteFill>
  );
};

// ─── 4. De 1975 a 2025: cada sol avanza un año tras otro y deja su estela. Su altura y su superficie son los dólares ─
const EJE = { x0: 100, x1: 640, cero: 1588, px: 0.0363 }, R_LINEA = 62;
const enX = (a: number) => EJE.x0 + ((a - INI) / (FIN - INI)) * (EJE.x1 - EJE.x0);
const enY = (v: number) => EJE.cero - v * EJE.px;
const TURNOS: { id: Pais; desde: number; corre: number; llega: number; antes: string; tenia?: [number, string]; dice: [number, string]; cifra: string }[] = [
  { id: "ARG", desde: C.carrera, corre: C.carrera + 4, llega: M.nArg, antes: `En ${FIN}, la`, dice: [M.pasoLos, "pasó los"], cifra: CIFRA.arg },
  { id: "CHL", desde: M.pero - 4, corre: M.queTenia, llega: M.nChl, antes: "Pero", tenia: [M.queTenia, `que tenía ${CIFRA.chl0} dólares,`], dice: [M.llego, "llegó a casi"], cifra: CIFRA.chl },
  { id: "URY", desde: M.y - 4, corre: M.queTenia2, llega: M.nUry, antes: "Y", tenia: [M.queTenia2, `que tenía ${CIFRA.ury0} dólares,`], dice: [M.supero, "superó los"], cifra: CIFRA.ury },
];
const Carrera: React.FC = () => {
  const f = useCuadro(), t = TURNOS.filter((q) => f >= q.desde).at(-1)!;
  const lineas = TURNOS.map(({ id, corre, llega }) => {
    const a = INI + (FIN - INI) * entre(f, corre, llega, Easing.inOut(Easing.sin)), v = dolares(id, a);
    const anios = Array.from({ length: Math.floor(a) - INI + 1 }, (_, i) => INI + i);
    return { id, a, ...PAIS[id], x: enX(a), y: enY(v), r: radio(R_LINEA, v), camino: `M${[...anios, a].map((b) => `${enX(b).toFixed(1)} ${enY(dolares(id, b)).toFixed(1)}`).join("L")}` };
  });
  // Los nombres van a la derecha de cada sol, separados para que no se pisen
  const nombres = [...lineas].sort((p, q) => p.y - q.y).map((p) => ({ ...p, ty: p.y }));
  for (let vuelta = 0; vuelta < 30; vuelta++) nombres.forEach((p, i) => { const q = nombres[i + 1]; const falta = q && Math.abs(q.x - p.x) < 260 ? 66 - (q.ty - p.ty) : 0; if (falta > 0) { p.ty -= falta / 2; q.ty += falta / 2; } });
  const actual = lineas.find((p) => p.id === t.id)!, yDice = t.tenia ? 618 : 590;
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} baja={760} />
      <Lienzo>{lineas.map((p) => <path key={p.id} d={p.camino} fill="none" stroke={p.color} strokeWidth={p.id === t.id ? 17 : 11} strokeLinejoin="round" strokeLinecap="round" opacity={p.id === t.id ? 1 : 0.75} />)}</Lienzo>
      {[...lineas].sort((p, q) => Number(p.id === t.id) - Number(q.id === t.id)).map((p) => <Sol key={p.id} x={p.x} y={p.y} r={p.r} borde={p.color === SOL ? CREMA : p.color} />)}
      <Titulo>
        <Cursiva x={62} y={326} t={70} color={CREMA}>{t.antes}</Cursiva>
        <Afiche x={60} y={486} t={195} color={PAIS[t.id].color}>{PAIS[t.id].n.toUpperCase()}</Afiche>
        {t.tenia && f >= t.tenia[0] - 3 ? <Cursiva x={62} y={552} t={62} color={CREMA}>{t.tenia[1]}</Cursiva> : null}
        {f >= t.dice[0] - 3 ? <Cursiva x={62} y={yDice} t={t.tenia ? 62 : 84} color={CREMA}>{t.dice[1]}</Cursiva> : null}
      </Titulo>
      <Cae key={t.id} en={t.llega - 3} centro="45% 38%"><Titulo><Afiche x={60} y={800} t={215} ancho={530} color={PAIS[t.id].color}>{t.cifra}</Afiche><Afiche x={620} y={800} t={150} ancho={328} color={CREMA} gastada={false}>DÓLARES</Afiche></Titulo></Cae>
      <Titulo><Afiche x={700} y={1452} t={164} ancho={242} color={CREMA}>{String(Math.floor(actual.a + 0.01))}</Afiche></Titulo>
      {nombres.filter((p) => !(p.id === "URY" && f >= TURNOS[1].corre && f < TURNOS[2].desde)).map((p) => <Rotulo key={p.id} x={p.x + p.r + 18} y={p.ty - 29} t={44} fondo={p.color}>{p.n}</Rotulo>)}
      <Rotulo x={64} y={862} t={42}>PBI por habitante</Rotulo>
      {[INI, FIN].map((a) => <Rotulo key={a} centrado x={Math.max(112, enX(a))} y={1502} t={40} fondo={TINTA} color={CREMA}>{String(a)}</Rotulo>)}
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 5. Por qué importa: el sol sube sobre la ciudad ───────────────────────────────────────────────────────────
const Importa: React.FC = () => {
  const f = useCuadro(), k = entre(f, C.importa, M.aunque, Easing.out(Easing.quad));
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} a={AMANECE} k={k} baja={60}><Sol x={505} y={1370 - 60 * k} r={90 + 190 * k} /></Cielo>
      {f < C.vida ? (
        <>
          <Titulo><Cursiva x={62} y={390} t={100} color={CREMA}>Cuando un país</Cursiva></Titulo>
          <Cae en={M.produce - 3} centro="45% 32%"><Titulo><Afiche x={60} y={655} t={270} ancho={888} color={SOL}>PRODUCE MÁS</Afiche></Titulo></Cae>
          {f >= M.porHab - 3 ? <Titulo><Cursiva x={62} y={775} t={100} color={CREMA}>por habitante,</Cursiva></Titulo> : null}
        </>
      ) : (
        <>
          <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>suelen mejorar</Cursiva></Titulo>
          <Cae en={M.losIngresos - 3} centro="45% 28%"><Titulo><Afiche x={60} y={560} t={230} ancho={888} color={CREMA}>LOS INGRESOS</Afiche></Titulo></Cae>
          <Cae en={M.nivel - 3} centro="45% 40%"><Titulo><Cursiva x={62} y={665} t={92} color={CREMA}>y el</Cursiva><Afiche x={60} y={880} t={230} ancho={888} color={CREMA}>NIVEL DE VIDA</Afiche></Titulo></Cae>
          <Cae en={M.aunque - 3} desde="abajo"><Rotulo centrado x={505} y={1420} t={62} giro={-1}>aunque no a todos por igual</Rotulo></Cae>
        </>
      )}
      <Rayas />
    </AbsoluteFill>
  );
};

// ─── 6. Entonces: los tres de 1975 crecen, y Uruguay y Chile pasan a la Argentina ───────────────────────────────
const R_FINAL = 160, DE = fila(INI, R_FINAL), A = fila(FIN, R_FINAL);
const MONTO: Record<Pais, [string, string]> = { ARG: ["más de", CIFRA.arg], CHL: ["casi", CIFRA.chl], URY: ["más de", CIFRA.ury] };
const Entonces: React.FC = () => {
  const f = useCuadro(), k = entre(f, C.entonces + 10, M.esUruguay, Easing.bezier(0.77, 0, 0.175, 1)), ultima = f >= C.ultima, salto = Math.sin(Math.PI * k);
  // El tamaño es siempre el del año escrito: solo el lugar en la fila se mueve entre 1975 y 2025
  const anio = Math.floor(INI + (FIN - INI) * k + 0.01);
  const lugar = (p: Pais) => ({ x: DE[p].x + (A[p].x - DE[p].x) * k, y: 1120 + (p === "ARG" ? 150 : -110) * salto, r: radio(R_FINAL, dolares(p, anio)) });
  return (
    <AbsoluteFill>
      <Cielo de={TARDE} baja={700}>{[...PAISES].reverse().map((p) => <Sol key={p} {...lugar(p)} o={ultima && p !== "ARG" ? 0.6 : 1} />)}</Cielo>
      {ultima ? (
        <>
          <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>y la Argentina pasó</Cursiva></Titulo>
          <Cae en={M.dePrimera - 3} centro="45% 28%"><Titulo><Afiche x={60} y={566} t={250} ancho={888} color={CREMA}>DE PRIMERA</Afiche></Titulo></Cae>
          <Cae en={M.aUltima - 3} centro="45% 38%"><Titulo><Afiche x={60} y={800} t={280} ancho={888} color={SOL}>A ÚLTIMA</Afiche></Titulo></Cae>
          {f >= M.deLos - 6 ? <Titulo><Cursiva x={62} y={900} t={88} color={CREMA}>de los tres</Cursiva></Titulo> : null}
        </>
      ) : (
        <>
          <Titulo><Cursiva x={62} y={345} t={96} color={CREMA}>Entonces: hoy</Cursiva>{f >= M.laPrimera - 3 ? <Cursiva x={62} y={455} t={96} color={CREMA}>la primera es</Cursiva> : null}</Titulo>
          <Cae en={M.esUruguay - 3} centro="45% 34%"><Titulo><Afiche x={60} y={750} t={310} ancho={888} color={PAIS.URY.color}>URUGUAY</Afiche></Titulo></Cae>
        </>
      )}
      {PAISES.map((p) => <Nombre key={p} p={p} x={lugar(p).x} y={lugar(p).y} />)}
      {k > 0.99 ? <Lienzo>{PAISES.map((p) => <React.Fragment key={p}><Cursiva x={A[p].x} y={1318} t={48} color={NOCHE} ancla="middle">{MONTO[p][0]}</Cursiva><Afiche x={A[p].x} y={1412} t={112} color={NOCHE} ancla="middle" gastada={false}>{MONTO[p][1]}</Afiche><Cursiva x={A[p].x} y={1462} t={52} color={NOCHE} ancla="middle">dólares</Cursiva></React.Fragment>)}</Lienzo> : null}
      <Rotulo centrado x={505} y={1494} t={46} fondo={TINTA} color={CREMA}>{String(anio)}</Rotulo>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

const ESCENAS: Escena[] = [{ desde: 0, Esc: Portada }, { desde: C.antes, Esc: Antes }, { desde: C.medida, Esc: Medida }, { desde: C.carrera, Esc: Carrera }, { desde: C.importa, Esc: Importa }, { desde: C.entonces, Esc: Entonces }];
const EFECTOS: Efecto[] = [
  camara(C.antes - 4, 0.2), dato(M.primera, 0.28), camara(C.medida, 0.18), tic(M.no, 0.3), camara(C.carrera, 0.18), tic(M.nArg, 0.3), tic(M.nChl, 0.3), dato(M.nUry, 0.32),
  camara(C.importa, 0.2), camara(C.entonces, 0.18), dato(M.esUruguay, 0.3), tic(M.aUltima, 0.34), camara(FINAL.desde - 10, 0.22),
];
export const ReelTres: React.FC<{ guias?: boolean }> = ({ guias }) => <Montaje escenas={ESCENAS} efectos={EFECTOS} guias={guias} />;
