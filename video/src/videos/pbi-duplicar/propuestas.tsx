// Cuadros fijos para elegir otro camino (23/12/2026: "no me gustó para nada lo de los autos"). Cuatro ideas y los mismos tres
// momentos en cada una: la portada, los países y los 119 años. Un cuadro del video es una lámina. No es el reel: es para elegir.
// Se arman con scripts/propuestas-pbi-duplicar.mjs. En la B, la foto del tronco se ve desde Wikimedia Commons, sin bajarla:
// "Buchsbaum Querschnitt.jpg", CC0. Si se elige, se baja con el sí del autor y se anota en ESTADO.md.
import React from "react";
import { AbsoluteFill, Composition, Img, registerRoot, staticFile, useCurrentFrame } from "remotion";
import datos from "../../datos/pbi-duplicar.json";
import { DATINA } from "../../estilo/datina";
import { n0 } from "../../estilo/textos";
import { Afiche, Capa, CREMA, Cursiva, Firma, Fuente, Lienzo, mono, textura, TINTA } from "../comercio-afiches/materiales";
import { Rasgado, Rotulo } from "../voto-reel/papeles";

const SOL = DATINA.sol;
const { arg, chl, ury, col, ini, fin } = datos;
const BM = `Banco Mundial (${ini} a ${fin})`;
const ROJO = "#b02a3a", CELESTE = "#4ba3db", AZUL = "#1f4f8f", NOCHE = "#101a33";
const TRES = [{ n: "CHILE", c: ROJO, ...chl }, { n: "URUGUAY", c: CELESTE, ...ury }, { n: "COLOMBIA", c: AZUL, ...col }];
const Papel: React.FC<{ color: string }> = ({ color }) => <AbsoluteFill style={{ backgroundColor: color }}><Capa src={textura("papel.png")} modo="multiply" /></AbsoluteFill>;
const Titulo: React.FC<{ children: React.ReactNode }> = ({ children }) => <Lienzo style={{ filter: "drop-shadow(0 7px 11px rgba(0,0,0,.42))" }}>{children}</Lienzo>;
const Rayas: React.FC<{ o?: number }> = ({ o = 0.18 }) => <Capa src={textura("plastico.png")} opacidad={o} />;
const Pregunta: React.FC<{ a?: string; b?: string }> = ({ a = CREMA, b = SOL }) => (
  <>
    <Cursiva x={62} y={345} t={112} color={a}>¿Cuánto tardaría</Cursiva>
    <Afiche x={60} y={571} t={280} ancho={888} color={b}>LA ARGENTINA</Afiche>
    <Cursiva x={62} y={670} t={102} color={a}>en duplicar</Cursiva>
    <Afiche x={60} y={867} t={240} ancho={888} color={b}>LO QUE PRODUCE?</Afiche>
  </>
);
const Nota: React.FC<{ x?: number; y: number; color?: string; children: React.ReactNode }> = ({ x = 64, y, color = CREMA, children }) => <div style={{ position: "absolute", left: x, top: y, fontFamily: mono, fontWeight: 700, fontSize: 27, lineHeight: 1.3, color }}>{children}</div>;

// ─── A. Los años, a escala: cada país es una hoja de papel, y su alto son los años que tarda ─────────────────────
const PX = 7.9, Y0 = 350;
const cortes = TRES.map((_, i) => Y0 + TRES.slice(0, i).reduce((s, p) => s + p.exacto * PX, 0));
const yArg = Y0 + TRES.reduce((s, p) => s + p.exacto * PX, 0);
const A1: React.FC = () => (
  <AbsoluteFill>
    <Papel color={NOCHE} />
    {TRES.map((p, i) => <Rasgado key={p.n} borde={960 + i * 105} tapa="abajo" color={p.c} semilla={`a1${p.n}`} />)}
    <Rasgado borde={1275} tapa="abajo" color={SOL} semilla="a1arg" />
    <Titulo><Pregunta /><Afiche x={505} y={1595} t={330} color={TINTA} ancla="middle">? AÑOS</Afiche></Titulo>
    <Rayas />
    <Firma color={CREMA} sinSol />
  </AbsoluteFill>
);
const A2: React.FC = () => (
  <AbsoluteFill>
    <Papel color={NOCHE} />
    {TRES.map((p, i) => <Rasgado key={p.n} borde={cortes[i]} tapa="abajo" color={p.c} semilla={`a2${p.n}`} />)}
    <Rasgado borde={yArg} tapa="abajo" color={SOL} semilla="a2arg" />
    <Titulo>
      <Cursiva x={62} y={322} t={58} color={CREMA}>Años para duplicar</Cursiva>
      {TRES.map((p, i) => {
        const h = p.exacto * PX, t = h * 0.78, y = cortes[i] + h / 2 + t * 0.37;
        return <React.Fragment key={p.n}><Afiche x={62} y={y} t={t * 0.62} color={CREMA}>{p.n}</Afiche><Afiche x={830} y={y} t={t} color={CREMA} ancla="middle">{n0(p.anios)}</Afiche></React.Fragment>;
      })}
      <Afiche x={62} y={yArg + 160} t={140} color={TINTA}>ARGENTINA</Afiche>
      <Afiche x={56} y={1555} t={375} ancho={500} color={TINTA}>{n0(arg.anios)}</Afiche>
    </Titulo>
    <Rayas />
    <Firma color={CREMA} />
    <Fuente texto={BM} color={TINTA} />
  </AbsoluteFill>
);
const A3: React.FC = () => (
  <AbsoluteFill>
    <Papel color={SOL} />
    <Titulo>
      <Cursiva x={62} y={360} t={110} color={TINTA}>Entonces:</Cursiva>
      <Afiche x={50} y={1130} t={920} ancho={890} color={TINTA}>{n0(arg.anios)}</Afiche>
      <Afiche x={60} y={1330} t={210} color={AZUL}>AÑOS</Afiche>
      <Cursiva x={62} y={1450} t={92} color={TINTA}>si todo sigue igual</Cursiva>
    </Titulo>
    <Rayas />
    <Firma color={TINTA} sinSol />
    <Fuente texto={BM} color={TINTA} />
  </AbsoluteFill>
);

// ─── B. El tronco: un anillo, un año ──────────────────────────────────────────────────────────────────────────────
const TRONCO = "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Buchsbaum_Querschnitt.jpg/1280px-Buchsbaum_Querschnitt.jpg";
// `x`, `y`: dónde cae el centro de los anillos. `w`: el ancho de la foto
const Tronco: React.FC<{ x: number; y: number; w: number; oscuro?: number }> = ({ x, y, w, oscuro = 0 }) => (
  <>
    <Papel color="#1b4a39" />
    <div style={{ position: "absolute", left: x - 0.452 * w, top: y - 0.58 * w, filter: "drop-shadow(0 22px 30px rgba(0,0,0,.65))" }}>
      <Img src={TRONCO} style={{ display: "block", width: w, maxWidth: "none", filter: `contrast(1.12) saturate(1.12) brightness(${1 - oscuro})`, clipPath: "ellipse(46.6% 45.8% at 50.6% 48.6%)" }} />
    </div>
  </>
);
const BC = { x: 489, y: 1090, r: 470 };
const B1: React.FC = () => <AbsoluteFill><Tronco x={500} y={1690} w={1400} /><Titulo><Pregunta /></Titulo><Firma color={CREMA} sinSol /></AbsoluteFill>;
const B2: React.FC = () => {
  const R = (a: number) => (a / arg.exacto) * BC.r;
  return (
    <AbsoluteFill>
      <Tronco x={BC.x} y={BC.y} w={1040} />
      <Lienzo>
        {[...TRES].reverse().map((p) => <circle key={p.n} cx={BC.x} cy={BC.y} r={R(p.exacto)} fill={p.c} fillOpacity={0.62} stroke={CREMA} strokeWidth={6} />)}
      </Lienzo>
      <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>Un anillo,</Cursiva><Afiche x={460} y={347} t={160} color={SOL}>UN AÑO</Afiche></Titulo>
      <Rotulo centrado x={489} y={1062} t={44} giro={-2} fondo={ROJO} color={CREMA}>{`Chile ${n0(chl.anios)}`}</Rotulo>
      <Rotulo x={625} y={960} t={44} giro={2} fondo={CELESTE}>{`Uruguay ${n0(ury.anios)}`}</Rotulo>
      <Rotulo x={625} y={1150} t={44} giro={-2} fondo={AZUL} color={CREMA}>{`Colombia ${n0(col.anios)}`}</Rotulo>
      <Rotulo centrado x={489} y={1395} t={84} giro={-2} fondo={SOL}>{`Argentina ${n0(arg.anios)}`}</Rotulo>
      <Firma color={CREMA} /><Fuente texto={BM} />
    </AbsoluteFill>
  );
};
const B3: React.FC = () => (
  <AbsoluteFill>
    <Tronco x={505} y={1000} w={2700} oscuro={0.5} />
    <Titulo>
      <Cursiva x={62} y={360} t={110} color={CREMA}>Entonces:</Cursiva>
      <Afiche x={55} y={1080} t={800} ancho={880} color={SOL}>{n0(arg.anios)}</Afiche>
      <Afiche x={60} y={1290} t={210} color={CREMA}>AÑOS</Afiche>
      <Cursiva x={62} y={1420} t={92} color={CREMA}>si todo sigue igual</Cursiva>
    </Titulo>
    <Firma color={CREMA} /><Fuente texto={BM} />
  </AbsoluteFill>
);

// ─── C. Las curvas: todos salen del mismo punto y van hacia "El doble", cada uno a su ritmo ───────────────────────
const curva = (exacto: number, hasta: number, X: (a: number) => number, Y: (v: number) => number) => Array.from({ length: 81 }, (_, i) => { const a = (hasta * i) / 80; return `${i ? "L" : "M"}${X(a).toFixed(1)} ${Y(2 ** (a / exacto)).toFixed(1)}`; }).join(" ");
const Trazo: React.FC<{ d: string; c: string; w?: number }> = ({ d, c, w = 22 }) => <><path d={d} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth={w + 6} strokeLinecap="round" transform="translate(4 9)" /><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" /></>;
const Doble: React.FC<{ y: number }> = ({ y }) => <><Lienzo><line x1={0} x2={1080} y1={y} y2={y} stroke={CREMA} strokeWidth={6} strokeDasharray="6 20" strokeLinecap="round" /></Lienzo><Rotulo x={64} y={y - 78} t={50} fondo={CREMA}>El doble</Rotulo></>;
const VIVO = [{ ...TRES[0], c: "#ef5b5b" }, { ...TRES[1], c: "#6cc1f5" }, { ...TRES[2], c: "#f08a3c" }];
const C1: React.FC = () => {
  const X = (a: number) => -20 + a * 10.2, Y = (v: number) => 1560 - (v - 1) * 540;
  return (
    <AbsoluteFill>
      <Papel color={AZUL} />
      <Doble y={Y(2)} />
      <Lienzo><Trazo d={curva(arg.exacto, 82, X, Y)} c={SOL} w={34} /><circle cx={X(82)} cy={Y(2 ** (82 / arg.exacto))} r={36} fill={SOL} stroke={CREMA} strokeWidth={9} /></Lienzo>
      <Titulo><Pregunta /></Titulo><Rayas /><Firma color={CREMA} sinSol />
    </AbsoluteFill>
  );
};
const C2: React.FC = () => {
  const X = (a: number) => 70 + a * 20, Y = (v: number) => 1440 - (v - 1) * 700;
  return (
    <AbsoluteFill>
      <Papel color={AZUL} />
      <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>Los tres ya</Cursiva><Afiche x={60} y={530} t={220} color={SOL}>LO LOGRARON</Afiche></Titulo>
      <Doble y={Y(2)} />
      <Lienzo>
        <Trazo d={curva(arg.exacto, 41, X, Y)} c={SOL} w={30} />
        {VIVO.map((p) => <React.Fragment key={p.n}><Trazo d={curva(p.exacto, p.exacto, X, Y)} c={p.c} /><circle cx={X(p.exacto)} cy={Y(2)} r={30} fill={p.c} stroke={CREMA} strokeWidth={8} /></React.Fragment>)}
      </Lienzo>
      <Rotulo centrado x={X(chl.exacto) - 85} y={Y(2) + 62} t={44} fondo={VIVO[0].c} color={CREMA}>{`Chile ${n0(chl.anios)}`}</Rotulo>
      <Rotulo centrado x={X(ury.exacto) - 75} y={Y(2) - 128} t={44} fondo={VIVO[1].c}>{`Uruguay ${n0(ury.anios)}`}</Rotulo>
      <Rotulo x={X(col.exacto) - 85} y={Y(2) + 62} t={44} fondo={VIVO[2].c}>{`Colombia ${n0(col.anios)}`}</Rotulo>
      <Rotulo x={600} y={Y(1.27) + 95} t={62} fondo={SOL}>La Argentina</Rotulo>
      <Nota y={1470}>{`Años para duplicar, al ritmo de ${ini} a ${fin}`}</Nota>
      <Rayas /><Firma color={CREMA} /><Fuente texto={BM} />
    </AbsoluteFill>
  );
};
const C3: React.FC = () => {
  const X = (a: number) => 70 + a * 7.1, Y = (v: number) => 1440 - (v - 1) * 460;
  return (
    <AbsoluteFill>
      <Papel color={AZUL} />
      <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>Entonces:</Cursiva><Afiche x={56} y={795} t={560} ancho={610} color={SOL}>{n0(arg.anios)}</Afiche><Afiche x={690} y={795} t={200} ancho={250} color={CREMA}>AÑOS</Afiche></Titulo>
      <Doble y={Y(2)} />
      <Lienzo>
        <Trazo d={curva(arg.exacto, arg.exacto, X, Y)} c={SOL} w={30} />
        {VIVO.map((p) => <React.Fragment key={p.n}><Trazo d={curva(p.exacto, p.exacto, X, Y)} c={p.c} w={14} /><circle cx={X(p.exacto)} cy={Y(2)} r={17} fill={p.c} stroke={CREMA} strokeWidth={5} /></React.Fragment>)}
        <circle cx={X(arg.exacto)} cy={Y(2)} r={36} fill={SOL} stroke={CREMA} strokeWidth={9} />
      </Lienzo>
      <Rotulo x={430} y={1390} t={62} fondo={SOL}>Si todo sigue igual</Rotulo>
      <Rayas /><Firma color={CREMA} /><Fuente texto={BM} />
    </AbsoluteFill>
  );
};

// ─── D. El sol sobre la ciudad: el disco es lo que se produce y el aro, el doble ──────────────────────────────────
const Cielo: React.FC<{ tinte: string; ciudad?: string; children?: React.ReactNode }> = ({ tinte, ciudad, children }) => (
  <AbsoluteFill>
    <Img src={staticFile("cielo.jpg")} style={{ position: "absolute", width: 1080, height: 1920, filter: "saturate(.9)" }} />
    <AbsoluteFill style={{ background: tinte }} />
    {children}
    <Img src={staticFile("edificios.png")} style={{ position: "absolute", width: 1080, height: 1920, filter: ciudad }} />
  </AbsoluteFill>
);
const Sol: React.FC<{ x: number; y: number; r: number; aro?: number }> = ({ x, y, r, aro }) => (
  <>
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", backgroundColor: SOL, overflow: "hidden", boxShadow: `0 0 ${r * 0.5}px rgba(246,180,14,.55)` }}><Capa src={textura("papel.png")} modo="multiply" /></div>
    {aro ? <Lienzo><circle cx={x} cy={y} r={aro} fill="none" stroke={CREMA} strokeWidth={6} strokeDasharray="4 17" strokeLinecap="round" /></Lienzo> : null}
  </>
);
const TARDE = "linear-gradient(180deg,rgba(150,28,46,.94),rgba(201,72,38,.86) 45%,rgba(236,120,40,.45) 66%,rgba(236,120,40,0) 80%)";
const OSCURO = "linear-gradient(180deg,rgba(13,20,48,.97),rgba(34,38,92,.93) 45%,rgba(150,60,80,.72) 68%,rgba(150,60,80,.3))";
const D1: React.FC = () => <AbsoluteFill><Cielo tinte={TARDE}><Sol x={505} y={1265} r={235} aro={235 * Math.SQRT2} /></Cielo><Titulo><Pregunta /></Titulo><Rayas /><Firma color={CREMA} sinSol /></AbsoluteFill>;
const D2: React.FC = () => {
  const r1 = 60, y = 860, xs = [185, 436, 656, 863];
  const cuatro = [...TRES, { n: "ARGENTINA", c: SOL, ...arg }];
  return (
    <AbsoluteFill>
      <Cielo tinte={OSCURO}>{cuatro.map((p, i) => <Sol key={p.n} x={xs[i]} y={y} r={r1 * Math.sqrt(p.veces)} aro={r1 * Math.SQRT2} />)}</Cielo>
      <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>La Argentina,</Cursiva><Afiche x={60} y={540} t={230} color={SOL}>TODAVÍA NO</Afiche></Titulo>
      {cuatro.map((p, i) => <Rotulo key={p.n} centrado x={xs[i]} y={1022} t={34} fondo={i === 3 ? SOL : CREMA}>{p.n[0] + p.n.slice(1).toLowerCase()}</Rotulo>)}
      <Nota y={1475}>{`El sol: lo que produce cada país, por habitante.`}<br />{`El aro: el doble de ${ini}.`}</Nota>
      <Rayas /><Firma color={CREMA} /><Fuente texto={BM} />
    </AbsoluteFill>
  );
};
const D3: React.FC = () => (
  <AbsoluteFill>
    <Cielo tinte={OSCURO}><Sol x={505} y={985} r={440} /><Titulo><Afiche x={505} y={1100} t={520} ancla="middle" color={NOCHE}>{n0(arg.anios)}</Afiche></Titulo></Cielo>
    <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>Entonces:</Cursiva><Afiche x={505} y={1395} t={210} color={CREMA} ancla="middle">AÑOS</Afiche><Cursiva x={62} y={1510} t={92} color={CREMA}>si todo sigue igual</Cursiva></Titulo>
    <Rayas /><Firma color={CREMA} /><Fuente texto={BM} />
  </AbsoluteFill>
);

const LAMINAS = [A1, A2, A3, B1, B2, B3, C1, C2, C3, D1, D2, D3];
const Propuestas: React.FC = () => { const L = LAMINAS[useCurrentFrame()]; return <L />; };
registerRoot(() => <Composition id="Propuestas" component={Propuestas} durationInFrames={LAMINAS.length} fps={30} width={1080} height={1920} />);
