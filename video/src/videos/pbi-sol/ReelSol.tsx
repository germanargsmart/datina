// "El sol y el aro": la superficie del sol es lo que se produce por persona y el aro, el doble. Todo pasa sobre el mismo horizonte de
// Buenos Aires, que va de la tarde a la noche y al amanecer. La carrera es un gráfico de líneas: cada sol avanza y deja su estela.
// La foto: licencias.ts, "buenos-aires-horizonte" (Michelle Maria, CC BY 3.0: va en los créditos). El recorte de los edificios:
// scripts/preparar-horizonte-duplicar.py.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import pbi from "../../datos/pbi.json";
import { n0, n1 } from "../../estilo/textos";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, Capa, CREMA, Cursiva, Fuente, Lienzo, posado, textura, TINTA, tope, tramo } from "../comercio-afiches/materiales";
import type { Efecto } from "../otros-datos/voz";
import { Rotulo } from "../voto-reel/papeles";
import { Aclaracion, ARG, BM, C, CHL, COL, entre, type Escena, FIN, FINAL, INI, LARGO, M, Montaje, NOCHE, Nota, Pregunta0, Rayas, SOL, Titulo, URY, useCuadro } from "./comun";

const TARDE = "linear-gradient(180deg,rgba(150,28,46,.94),rgba(201,72,38,.86) 45%,rgba(236,120,40,.72) 66%,rgba(236,120,40,.62))";
const OSCURO = "linear-gradient(180deg,rgba(13,20,48,.97),rgba(34,38,92,.93) 45%,rgba(150,60,80,.72) 68%,rgba(150,60,80,.3))";
const AMANECE = "linear-gradient(180deg,rgba(24,78,140,.95),rgba(75,150,205,.85) 40%,rgba(246,176,80,.55) 66%,rgba(246,176,80,0) 84%)";
// `noche`: de 0 (el primer cielo) a 1 (el segundo). `baja`: cuánto se corre la ciudad para abajo. Lo de adentro va detrás de los edificios
const Cielo: React.FC<{ de: string; a?: string; k?: number; baja?: number; children?: React.ReactNode }> = ({ de, a, k = 0, baja = 0, children }) => (
  <AbsoluteFill>
    <Img src={staticFile("duplicar/cielo.jpg")} style={{ position: "absolute", top: 0, width: 1080, height: 1920 }} />
    <AbsoluteFill style={{ background: de }} />
    {a && k > 0 ? <AbsoluteFill style={{ background: a, opacity: k }} /> : null}
    {children}
    <Img src={staticFile("duplicar/edificios.png")} style={{ position: "absolute", top: baja, width: 1080, height: 1920 }} />
  </AbsoluteFill>
);
const Sol: React.FC<{ x: number; y: number; r: number; aro?: number; lleno?: boolean; o?: number; brillo?: boolean }> = ({ x, y, r, aro, lleno, o = 1, brillo = true }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", backgroundColor: SOL, overflow: "hidden", boxShadow: brillo ? `0 0 ${r * 0.5}px rgba(246,180,14,.55)` : undefined }}><Capa src={textura("papel.png")} modo="multiply" /></div>
    {aro ? <Lienzo><circle cx={x} cy={y} r={aro} fill="none" stroke={CREMA} strokeWidth={lleno ? 10 : 7} strokeDasharray={lleno ? undefined : "4 17"} strokeLinecap="round" /></Lienzo> : null}
  </div>
);
// La superficie del sol es cuánto creció desde 1975: un punto al arrancar, un tercio del aro con un tercio más y el aro lleno con el doble
const PUNTO = 13;
const radio = (aro: number, veces: number) => Math.max(PUNTO, aro * Math.sqrt(Math.max(0, veces - 1)));

// ─── 1. La portada, quieta desde el cuadro 0 ────────────────────────────────────────────────────────────────────
const Portada: React.FC = () => <AbsoluteFill><Cielo de={TARDE} baja={130}><Sol x={505} y={1318} r={radio(300, ARG.veces)} aro={300} /></Cielo><Titulo><Pregunta0 cursiva={CREMA} letra={SOL} /></Titulo><Rayas /></AbsoluteFill>;

// ─── 3. La carrera, con lo que produjo cada país cada año: los tres cruzan la línea del doble ───────────────────
const DUPLICO: Record<string, number> = { CHL: CHL.duplico!, URY: URY.duplico!, COL: COL.duplico! };
const SERIE = pbi.largo.bancoMundial as unknown as Record<string, Record<string, number>>;
const veces = (id: string, a: number) => { const b = Math.floor(a), s = SERIE[id]; const v = b >= FIN ? s[FIN] : s[b] + (s[b + 1] - s[b]) * (a - b); return v / s[INI]; };
// El gráfico: cada sol avanza un año tras otro y deja su estela. Su superficie y su altura son lo que produce el país, por habitante
const EJE = { x0: 92, x1: 566, base: 1395, desde: 0.6, px: 150 };
const enX = (a: number) => EJE.x0 + ((a - INI) / (FIN - INI)) * (EJE.x1 - EJE.x0);
const enY = (v: number) => EJE.base - (v - EJE.desde) * EJE.px;
const R_LINEA = 46; // el aro de cada país
const LINEAS = [{ n: "Chile", id: "CHL", color: "#ff7d66" }, { n: "Uruguay", id: "URY", color: "#8fd0f5" }, { n: "Colombia", id: "COL", color: "#c9a2f0" }, { n: "Argentina", id: "ARG", color: SOL }];
// ─── 2. Lleva 50 años: el sol de la Argentina, año por año, desde un punto ─────────────────────────────────────
const Lleva: React.FC = () => {
  const a = INI + LARGO * entre(useCuadro(), C.lleva + 4, M.todavia, Easing.inOut(Easing.sin)), anios = Math.floor(a + 0.01) - INI;
  return (
    <AbsoluteFill>
      <Cielo de={TARDE} a={OSCURO} k={(a - INI) / LARGO} baja={500}><Sol x={505} y={1075} r={radio(300, veces("ARG", a))} aro={300} /></Cielo>
      <Titulo>
        <Cursiva x={62} y={345} t={96} color={CREMA}>La Argentina lleva</Cursiva>
      </Titulo>
      <Cae en={M.cincuenta - 3} centro="28% 28%"><Titulo><Afiche x={60} y={650} t={370} color={SOL}>{n0(LARGO)}</Afiche><Afiche x={375} y={650} t={150} color={CREMA}>AÑOS</Afiche></Titulo></Cae>
      <Rotulo centrado x={505} y={735} t={56}>{`El doble de ${INI}`}</Rotulo>
      <Rotulo centrado x={505} y={1338} t={62} fondo={TINTA} color={CREMA}>{String(INI + anios)}</Rotulo>
      <Cae en={M.desde - 3} desde="derecha"><Rotulo x={655} y={455} t={62} giro={2}>{`desde ${INI}`}</Rotulo></Cae>
      <Cae en={M.todavia - 3} desde="abajo"><Rotulo centrado x={505} y={1442} t={70} giro={-1.5}>y todavía no lo logró</Rotulo></Cae>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

const Carrera: React.FC = () => {
  const f = useCuadro();
  const a = interpolate(posado(f), [C.carrera + 4, M.chl, M.ury, M.col, M.col + 18], [INI, CHL.duplico!, URY.duplico!, COL.duplico!, FIN], tope);
  const anio = Math.floor(a + 0.01);
  const lineas = LINEAS.map((p) => {
    const anios = Array.from({ length: Math.floor(a) - INI + 1 }, (_, i) => INI + i), v = veces(p.id, a);
    return { ...p, x: enX(a), y: enY(v), r: radio(R_LINEA, v), camino: `M${[...anios, a].map((b) => `${enX(b).toFixed(1)} ${enY(veces(p.id, b)).toFixed(1)}`).join("L")}`, cruzo: anio >= (DUPLICO[p.id] ?? Infinity) };
  });
  // De quién habla la voz: su nombre y sus años, en grande
  const turno = LINEAS[f >= M.colombia - 2 ? 2 : f >= M.uruguay - 2 ? 1 : 0];
  const van = Math.min(anio, DUPLICO[turno.id] ?? FIN) - INI; // se queda en los años que tardó hasta que la voz pasa al siguiente
  // Los nombres van a la derecha de cada sol, separados para que no se pisen
  const nombres = [...lineas].sort((p, q) => p.y - q.y).map((p) => ({ ...p, ty: p.y }));
  for (let vuelta = 0; vuelta < 30; vuelta++) nombres.forEach((p, i) => { const q = nombres[i + 1]; const falta = q ? 64 - (q.ty - p.ty) : 0; if (falta > 0) { p.ty -= falta / 2; q.ty += falta / 2; } });
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} baja={560} />
      <Lienzo>
        <line x1={0} x2={1080} y1={enY(2)} y2={enY(2)} stroke={CREMA} strokeWidth={7} strokeDasharray="4 17" strokeLinecap="round" />
        {lineas.map((p) => <path key={p.n} d={p.camino} fill="none" stroke={p.color} strokeWidth={p.id === "ARG" ? 17 : 13} strokeLinejoin="round" strokeLinecap="round" />)}
        {lineas.map((p) => (p.cruzo ? <circle key={p.n} cx={enX(DUPLICO[p.id])} cy={enY(2)} r={13} fill={CREMA} stroke={NOCHE} strokeWidth={6} /> : null))}
      </Lienzo>
      {[...lineas].sort((p, q) => q.r - p.r).map((p) => <React.Fragment key={p.n}><Sol x={p.x} y={p.y} r={p.r} /><Lienzo><circle cx={p.x} cy={p.y} r={Math.max(p.r, R_LINEA)} fill="none" stroke={p.color} strokeWidth={p.r > R_LINEA ? 7 : 5} strokeDasharray={p.r > R_LINEA ? undefined : "3 11"} strokeLinecap="round" /></Lienzo></React.Fragment>)}
      <Titulo>
        <Afiche x={60} y={385} t={175} color={turno.color}>{turno.n.toUpperCase()}</Afiche>
        <Cursiva x={62} y={475} t={78} color={CREMA}>{anio >= DUPLICO[turno.id] ? "lo hizo en" : "lleva"}</Cursiva>
        <Afiche x={60} y={745} t={335} color={turno.color}>{n0(van)}</Afiche>
        <Afiche x={van > 9 ? 345 : 215} y={745} t={135} color={CREMA}>AÑOS</Afiche>
      </Titulo>
      <Rotulo x={64} y={enY(2) - 62} t={36}>{`El doble de ${INI}`}</Rotulo>
      {nombres.map((p) => <Rotulo key={p.n} x={p.x + Math.max(p.r, R_LINEA) + 16} y={p.ty - 29} t={42} fondo={p.color}>{p.cruzo ? `${p.n}: ${DUPLICO[p.id] - INI} años` : p.id === "ARG" && anio >= FIN ? `${p.n}: todavía no` : p.n}</Rotulo>)}
      <Nota y={1466}>{`${INI} a ${FIN}: PBI por habitante, descontada la inflación`}</Nota>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 4. Por qué importa: el sol sube sobre la ciudad ───────────────────────────────────────────────────────────
const Importa: React.FC = () => {
  const f = useCuadro(), k = entre(f, C.importa, M.aunque, Easing.out(Easing.quad));
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} a={AMANECE} k={k} baja={60}><Sol x={505} y={1370 - 60 * k} r={90 + 190 * k} /></Cielo>
      {f < C.vida ? (
        <>
          <Cae en={C.importa + 2} centro="45% 24%"><Titulo><Afiche x={60} y={475} t={230} ancho={888} color={CREMA}>ESTO IMPORTA</Afiche></Titulo></Cae>
          {f >= M.porque - 3 ? <Titulo><Cursiva x={62} y={585} t={92} color={CREMA}>{f >= M.cuando - 3 ? "porque, cuando un país" : "porque,"}</Cursiva></Titulo> : null}
          <Cae en={M.produce - 3} centro="45% 42%"><Titulo><Afiche x={60} y={835} t={240} ancho={888} color={SOL}>PRODUCE MÁS</Afiche></Titulo></Cae>
          {f >= M.porPersona - 3 ? <Titulo><Cursiva x={62} y={945} t={92} color={CREMA}>por persona,</Cursiva></Titulo> : null}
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

// ─── 5. El ritmo: el PBI por habitante, qué es (escrito) y los dos soles con el mismo aro ─────────────────────────
const ARO = 125;
const Ritmos: React.FC = () => {
  const f = useCuadro();
  const dos = [{ ...LINEAS[0], x: 300, v: CHL.veces, en: M.chile3, cifra: `${n0(CHL.anual)}%`, dice: M.tres }, { ...LINEAS[3], x: 740, v: ARG.veces, en: M.elDe, cifra: `${n1(ARG.anual)}%`, dice: M.ritmo }];
  return (
    <AbsoluteFill>
      <Cielo de={TARDE} a={OSCURO} k={entre(f, C.ritmos, C.entonces)} baja={560}>
        {dos.map((p) => <Sol key={p.id} x={p.x} y={950} r={radio(ARO, 1 + (p.v - 1) * entre(f, p.en - 4, p.dice + 4))} aro={ARO} />)}
      </Cielo>
      <Cae en={M.pbi - 3} centro="30% 22%"><Titulo><Afiche x={60} y={490} t={250} color={SOL}>PBI</Afiche><Cursiva x={375} y={482} t={96} color={CREMA}>por habitante</Cursiva></Titulo></Cae>
      <Cae en={M.pbi + 4} desde="abajo"><Rotulo x={64} y={520} t={62}>Lo que genera el país en un año,</Rotulo><Rotulo x={64} y={616} t={62} fondo={NOCHE} color={CREMA}>dividido por su población</Rotulo></Cae>
      {dos.map((p) => (
        <React.Fragment key={p.id}>
          {f >= p.en - 3 ? <Rotulo centrado x={p.x} y={1192} t={56} fondo={p.color}>{p.n}</Rotulo> : null}
          <Cae en={p.dice - 3} centro={`${(p.x / 10.8).toFixed(0)}% 70%`}><Titulo><Afiche x={p.x} y={1450} t={215} color={p.color} ancla="middle">{p.cifra}</Afiche></Titulo></Cae>
        </React.Fragment>
      ))}
      {f >= M.tres + 8 ? <Titulo><Cursiva x={505} y={1520} t={62} color={CREMA} ancla="middle">por año, en promedio</Cursiva></Titulo> : null}
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 6. Entonces: el sol crece hasta llenar el aro ──────────────────────────────────────────────────────────────
const Entonces: React.FC = () => {
  const k = entre(useCuadro(), C.entonces + 8, M.son + 5);
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} a={TARDE} k={k} baja={440}><Sol x={505} y={865} r={radio(365, 2 ** ((LARGO + (ARG.exacto - LARGO) * k) / ARG.exacto))} aro={365} lleno={k > 0.99} /></Cielo>
      <Titulo>
        <Cursiva x={62} y={345} t={88} color={CREMA}>A ese ritmo, le faltarían</Cursiva>
        <Afiche x={505} y={935} t={430} color={NOCHE} ancla="middle">{n0(Math.round(ARG.faltan * k))}</Afiche>
        <Afiche x={505} y={1070} t={120} color={NOCHE} ancla="middle">AÑOS MÁS</Afiche>
      </Titulo>
      <Rotulo centrado x={505} y={456} t={66}>{String(Math.round(FIN + ARG.faltan * k))}</Rotulo>
      <Cae en={M.para - 3} desde="abajo"><Rotulo centrado x={505} y={1172} t={56} fondo={NOCHE} color={CREMA}>para duplicarlo</Rotulo></Cae>
      <Aclaracion y={1282} />
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 8. La pregunta: amanece ───────────────────────────────────────────────────────────────────────────────────
const Pregunta: React.FC = () => {
  const f = useCuadro();
  const k = tramo(f, C.pregunta, 40, Easing.out(Easing.quad)), q = tramo(f, M.llegar - 2, 16, Easing.out(Easing.back(1.1)));
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} a={AMANECE} k={k} baja={130}><Sol x={505} y={1500 - 160 * k - 200 * q} r={radio(300, ARG.veces) + (300 - radio(300, ARG.veces)) * q} /></Cielo>
      <Titulo><Cursiva x={62} y={345} t={96} color={CREMA}>¿Vos pensás que</Cursiva>{f >= M.podemos - 3 ? <Cursiva x={62} y={450} t={96} color={CREMA}>podemos</Cursiva> : null}</Titulo>
      <Cae en={M.llegar - 3} centro="45% 32%"><Titulo><Afiche x={60} y={768} t={300} ancho={888} color={SOL}>LLEGAR ANTES?</Afiche></Titulo></Cae>
      <Cae en={M.llegar + 3} desde="abajo" giro={6}><Rotulo centrado x={505} y={1420} t={76} giro={-2}>Te leemos en los comentarios</Rotulo></Cae>
      <Rayas />
    </AbsoluteFill>
  );
};

const ESCENAS: Escena[] = [
  { desde: 0, Esc: Portada }, { desde: C.lleva, Esc: Lleva }, { desde: C.carrera, Esc: Carrera }, { desde: C.importa, Esc: Importa }, { desde: C.ritmos, Esc: Ritmos }, { desde: C.entonces, Esc: Entonces }, { desde: C.pregunta, Esc: Pregunta },
].map((e) => ({ ...e, firma: CREMA, sinSol: true }));
const EFECTOS: Efecto[] = [
  camara(C.lleva - 4, 0.22), dato(M.cincuenta, 0.32), camara(C.carrera, 0.18), tic(M.chl, 0.3), tic(M.ury, 0.3), tic(M.col, 0.3), camara(C.importa, 0.2), dato(M.produce, 0.28),
  camara(C.ritmos, 0.18), tic(M.tres, 0.3), dato(M.ritmo, 0.3), camara(C.entonces, 0.18), dato(M.son, 0.34), camara(C.pregunta, 0.18), dato(M.llegar, 0.26), camara(FINAL.desde - 10, 0.22),
];
export const ReelSol: React.FC<{ guias?: boolean }> = ({ guias }) => <Montaje escenas={ESCENAS} efectos={EFECTOS} guias={guias} />;
