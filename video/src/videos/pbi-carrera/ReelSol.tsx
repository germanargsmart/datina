// "El sol y el aro": la superficie del sol es lo que se produce por persona y el aro, el doble. Todo pasa sobre el mismo horizonte de
// Buenos Aires, que va de la tarde a la noche y al amanecer. La carrera es un gráfico de líneas: cada sol avanza y deja su estela.
// La foto: licencias.ts, "buenos-aires-horizonte" (Michelle Maria, CC BY 3.0: va en los créditos). El recorte de los edificios:
// scripts/preparar-horizonte-duplicar.py.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import pbi from "../../datos/pbi.json";
import { n0 } from "../../estilo/textos";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, Capa, CREMA, Cursiva, Fuente, Lienzo, posado, textura, TINTA, tope, tramo } from "../comercio-afiches/materiales";
import type { Efecto } from "../otros-datos/voz";
import { Rotulo } from "../voto-reel/papeles";
import { Aclaracion, ARG, BM, C, CHL, COL, entre, type Escena, FIN, FINAL, INI, LARGO, M, Montaje, NOCHE, Nota, PORANIO, Pregunta0, Rayas, SOL, Titulo, URY, useCuadro } from "./comun";

const fuerte = Easing.inOut(Easing.cubic);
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
const radio = (aro: number, veces: number) => aro * Math.sqrt(veces / 2); // la superficie, y no el ancho, es lo que se produce

// ─── 1. La portada, quieta desde el cuadro 0 ────────────────────────────────────────────────────────────────────
const Portada: React.FC = () => <AbsoluteFill><Cielo de={TARDE} baja={130}><Sol x={505} y={1318} r={radio(300, 1)} aro={300} /></Cielo><Titulo><Pregunta0 cursiva={CREMA} letra={SOL} /></Titulo><Rayas /></AbsoluteFill>;

// ─── 2. La largada: 1975, qué se mide y qué es el aro ───────────────────────────────────────────────────────────
const Largada: React.FC = () => (
  <AbsoluteFill>
    <Cielo de={TARDE} a={OSCURO} k={entre(useCuadro(), C.largada, M.desde + 10)} baja={480}><Sol x={505} y={1030} r={radio(330, 1)} aro={330} /></Cielo>
    <Titulo>
      <Cursiva x={62} y={345} t={86} color={CREMA}>Empecemos a contar en</Cursiva>
      <Afiche x={505} y={1050} t={260} color={NOCHE} ancla="middle" gastada={false}>PBI</Afiche>
      <Cursiva x={505} y={1125} t={64} color={NOCHE} ancla="middle">por persona</Cursiva>
    </Titulo>
    <Cae en={M.desde - 3} centro="45% 28%"><Titulo><Afiche x={60} y={645} t={330} color={SOL}>{String(INI)}</Afiche></Titulo></Cae>
    <Rotulo centrado x={505} y={1330} t={56} fondo={NOCHE} color={CREMA}>El aro es el doble</Rotulo>
    <Rotulo centrado x={505} y={1432} t={46}>Lo que produce el país, repartido entre todos</Rotulo>
    <Rayas />
    <Fuente texto={BM} caja />
  </AbsoluteFill>
);

// ─── 3. La carrera, con lo que produjo cada país cada año: los tres cruzan la línea del doble ───────────────────
const DUPLICO: Record<string, number> = { CHL: CHL.duplico!, URY: URY.duplico!, COL: COL.duplico! };
const SERIE = pbi.largo.bancoMundial as unknown as Record<string, Record<string, number>>;
const veces = (id: string, a: number) => { const b = Math.floor(a), s = SERIE[id]; const v = b >= FIN ? s[FIN] : s[b] + (s[b + 1] - s[b]) * (a - b); return v / s[INI]; };
// El gráfico: cada sol avanza un año tras otro y deja su estela. Su superficie y su altura son lo que produce el país, por habitante
const EJE = { x0: 92, x1: 600, base: 1395, desde: 0.6, px: 205 };
const enX = (a: number) => EJE.x0 + ((a - INI) / (FIN - INI)) * (EJE.x1 - EJE.x0);
const enY = (v: number) => EJE.base - (v - EJE.desde) * EJE.px;
const R_LINEA = 34;
const LINEAS = [{ n: "Chile", id: "CHL", color: "#ff7d66" }, { n: "Uruguay", id: "URY", color: "#8fd0f5" }, { n: "Colombia", id: "COL", color: "#c9a2f0" }, { n: "Argentina", id: "ARG", color: SOL }];
const Carrera: React.FC = () => {
  const f = useCuadro();
  const a = interpolate(posado(f), [C.carrera + 4, M.chl, M.ury, M.col, M.la], [INI, CHL.duplico!, URY.duplico!, COL.duplico!, FIN], tope);
  const anio = Math.floor(a + 0.01);
  const lineas = LINEAS.map((p) => {
    const anios = Array.from({ length: Math.floor(a) - INI + 1 }, (_, i) => INI + i), v = veces(p.id, a);
    return { ...p, x: enX(a), y: enY(v), r: R_LINEA * Math.sqrt(v), camino: `M${[...anios, a].map((b) => `${enX(b).toFixed(1)} ${enY(veces(p.id, b)).toFixed(1)}`).join("L")}`, cruzo: anio >= (DUPLICO[p.id] ?? Infinity) };
  });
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
      {[...lineas].reverse().map((p) => <Sol key={p.n} x={p.x} y={p.y} r={p.r} />)}
      <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>Años hasta duplicar</Cursiva><Afiche x={60} y={545} t={195} color={SOL}>{`AÑO ${anio - INI}`}</Afiche></Titulo>
      <Rotulo x={64} y={enY(2) - 62} t={36}>{`El doble de ${INI}`}</Rotulo>
      {nombres.map((p) => <Rotulo key={p.n} x={p.x + p.r + 14} y={p.ty - 29} t={42} fondo={p.color}>{p.cruzo ? `${p.n}: ${DUPLICO[p.id] - INI} años` : p.n}</Rotulo>)}
      <Nota y={1466}>{`${INI} a ${FIN}: lo que se produce, por persona`}</Nota>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 4. Todavía le falta: el sol de la Argentina, de cerca ────────────────────────────────────────────────────────────
const Falta: React.FC = () => {
  const f = useCuadro();
  const q = tramo(f, C.falta, 14, fuerte);
  const r0 = R_LINEA * Math.sqrt(ARG.veces), r = r0 + (radio(290, ARG.veces) - r0) * q; // sale de su lugar en el gráfico
  const aro = r * Math.sqrt(2 / ARG.veces), x = EJE.x1 + (505 - EJE.x1) * q, y = enY(ARG.veces) + (1155 - enY(ARG.veces)) * q;
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} baja={560}><Sol x={x} y={y} r={r} aro={aro} /></Cielo>
      <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>Todavía le falta:</Cursiva>{f >= M.crecio - 3 ? <Cursiva x={62} y={452} t={92} color={CREMA}>creció</Cursiva> : null}</Titulo>
      <Cae en={M.tercio - 3} centro="45% 25%"><Titulo><Afiche x={60} y={735} t={300} ancho={840} color={SOL}>UN TERCIO</Afiche></Titulo></Cae>
      {q > 0.9 ? <Rotulo centrado x={x} y={y - aro - 42} t={60}>{`El doble de ${INI}`}</Rotulo> : null}
      {q > 0.9 ? <Rotulo centrado x={x} y={y - 44} t={84} fondo={TINTA} color={CREMA}>{FIN}</Rotulo> : null}
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 5. 2094: el sol cruza el cielo y pasa de la noche a la tarde mientras corren los años ─────────────────────────────────
const Llegada: React.FC = () => {
  const f = useCuadro();
  const k = entre(f, M.llegaria - 2, M.llega + 3);
  const p = interpolate(posado(f), [C.llegada, C.entonces], [0, 1], tope);
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} a={TARDE} k={k} baja={200}><Sol x={60 + 830 * p} y={1290 - 1180 * p * (1 - p)} r={200} /></Cielo>
      <Titulo>
        <Cursiva x={62} y={350} t={98} color={CREMA}>Llegaría al doble en</Cursiva>
        <Afiche x={60} y={735} t={470} ancho={888} color={CREMA}>{String(Math.round(FIN + ARG.faltan * k))}</Afiche>
      </Titulo>
      <Rotulo centrado x={505} y={1424} t={50}>{PORANIO}</Rotulo>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 6. Entonces: el sol crece hasta llenar el aro ──────────────────────────────────────────────────────────────
const Entonces: React.FC = () => {
  const n = LARGO + (ARG.exacto - LARGO) * entre(useCuadro(), C.entonces + 4, M.son + 5);
  return (
    <AbsoluteFill>
      <Cielo de={TARDE} baja={400}><Sol x={505} y={960} r={radio(430, 2 ** (n / ARG.exacto))} aro={430} lleno={n >= ARG.exacto - 0.01} /></Cielo>
      <Titulo>
        <Cursiva x={62} y={350} t={100} color={CREMA}>Entonces: tardaría</Cursiva>
        <Afiche x={505} y={1050} t={440} color={NOCHE} ancla="middle">{n0(Math.round(n))}</Afiche>
        <Afiche x={505} y={1185} t={130} color={NOCHE} ancla="middle">AÑOS</Afiche>
      </Titulo>
      <Rotulo centrado x={505} y={474} t={60}>El doble</Rotulo>
      <Cae en={M.son + 3} desde="abajo"><Rotulo centrado x={505} y={1424} t={76} giro={-1.5}>en total</Rotulo></Cae>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 7. Los 50 que ya pasaron y 69 más: el aro es un reloj de 119 años ──────────────────────────────────────────
const Resto: React.FC = () => {
  const f = useCuadro();
  const [cx, cy, r] = [700, 925, 205], largo = 2 * Math.PI * r, parte = LARGO / ARG.anios;
  const pasa = parte * tramo(f, C.resto + 2, 22, fuerte), falta = (1 - parte) * tramo(f, M.faltan - 4, 16, fuerte);
  const arco = (k: number) => `${largo * k} ${largo}`;
  return (
    <AbsoluteFill>
      <Cielo de={TARDE} baja={520}><Sol x={cx} y={cy} r={142} /></Cielo>
      <Lienzo>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={CREMA} strokeOpacity={0.3} strokeWidth={14} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={CREMA} strokeWidth={52} strokeDasharray={arco(pasa)} transform={`rotate(-90 ${cx} ${cy})`} />
        {falta > 0 ? <circle cx={cx} cy={cy} r={r} fill="none" stroke={NOCHE} strokeWidth={52} strokeDasharray={arco(falta)} transform={`rotate(${-90 + 360 * parte} ${cx} ${cy})`} /> : null}
      </Lienzo>
      <Titulo>
        <Cursiva x={62} y={345} t={92} color={CREMA}>Los</Cursiva>
        <Afiche x={60} y={640} t={340} color={CREMA}>{n0(LARGO)}</Afiche>
        <Cursiva x={390} y={630} t={82} color={CREMA}>que ya pasaron</Cursiva>
      </Titulo>
      <Cae en={M.faltan - 2} centro="25% 52%"><Titulo><Cursiva x={62} y={755} t={92} color={CREMA}>y</Cursiva><Afiche x={60} y={1040} t={320} color={NOCHE}>{n0(ARG.faltan)}</Afiche><Afiche x={62} y={1158} t={130} color={NOCHE}>MÁS</Afiche></Titulo></Cae>
      <Aclaracion y={1195} />
      <Rayas />
    </AbsoluteFill>
  );
};

// ─── 8. La pregunta: amanece ───────────────────────────────────────────────────────────────────────────────────
const Pregunta: React.FC = () => {
  const f = useCuadro();
  const k = tramo(f, C.pregunta, 40, Easing.out(Easing.quad)), q = tramo(f, M.llegar - 2, 16, Easing.out(Easing.back(1.1)));
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} a={AMANECE} k={k} baja={130}><Sol x={505} y={1500 - 160 * k - 200 * q} r={radio(300, 1) + (300 - radio(300, 1)) * q} /></Cielo>
      <Titulo><Cursiva x={62} y={345} t={96} color={CREMA}>¿Vos pensás que</Cursiva>{f >= M.podemos - 3 ? <Cursiva x={62} y={450} t={96} color={CREMA}>podemos</Cursiva> : null}</Titulo>
      <Cae en={M.llegar - 3} centro="45% 32%"><Titulo><Afiche x={60} y={768} t={300} ancho={888} color={SOL}>LLEGAR ANTES?</Afiche></Titulo></Cae>
      <Cae en={M.llegar + 3} desde="abajo" giro={6}><Rotulo centrado x={505} y={1420} t={76} giro={-2}>Te leemos en los comentarios</Rotulo></Cae>
      <Rayas />
    </AbsoluteFill>
  );
};

const ESCENAS: Escena[] = [
  { desde: 0, Esc: Portada }, { desde: C.largada, Esc: Largada }, { desde: C.carrera, Esc: Carrera }, { desde: C.falta, Esc: Falta }, { desde: C.llegada, Esc: Llegada }, { desde: C.entonces, Esc: Entonces }, { desde: C.resto, Esc: Resto }, { desde: C.pregunta, Esc: Pregunta },
].map((e) => ({ ...e, firma: CREMA, sinSol: true }));
const EFECTOS: Efecto[] = [
  camara(C.largada - 6, 0.22), dato(M.desde, 0.32), camara(C.carrera, 0.16), tic(M.chl, 0.3), tic(M.ury, 0.3), tic(M.col, 0.3), camara(C.falta, 0.2), dato(M.tercio, 0.3), camara(C.llegada, 0.18), dato(M.llega + 3, 0.34),
  camara(C.entonces, 0.18), dato(M.son, 0.34), tic(M.faltan, 0.3), camara(C.pregunta, 0.18), dato(M.llegar, 0.26), camara(FINAL.desde - 10, 0.22),
];
export const ReelSol: React.FC<{ guias?: boolean }> = ({ guias }) => <Montaje escenas={ESCENAS} efectos={EFECTOS} guias={guias} />;
