// "El sol y el aro" (24 de diciembre de 2026: "arma la a y la d"). La superficie del sol es lo que se produce por habitante y el
// aro, el doble. Todo pasa sobre el mismo horizonte de Buenos Aires, que va de la tarde a la noche y al amanecer.
// La foto: licencias.ts, "buenos-aires-horizonte" (Michelle Maria, CC BY 3.0: va en los créditos). El recorte de los edificios:
// scripts/preparar-horizonte-duplicar.py. Los tamaños de "Los tres ya lo lograron" son los de cada año, con los datos del Banco Mundial.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import pbi from "../../datos/pbi.json";
import { n0 } from "../../estilo/textos";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, Capa, CREMA, Cursiva, Fuente, Lienzo, posado, textura, TINTA, tope, tramo } from "../comercio-afiches/materiales";
import type { Efecto } from "../otros-datos/voz";
import { Rotulo } from "../voto-reel/papeles";
import { ARG, BM, C, CHL, COL, entre, type Escena, FIN, FINAL, INI, LARGO, M, Montaje, NOCHE, Nota, Pregunta0, Rayas, seVen, SOL, TextoLimite, Titulo, URY, useCuadro } from "./comun";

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
const Portada: React.FC = () => <AbsoluteFill><Cielo de={TARDE} baja={130}><Sol x={505} y={1265} r={radio(332, 1)} aro={332} /></Cielo><Titulo><Pregunta0 cursiva={CREMA} letra={SOL} /></Titulo><Rayas /></AbsoluteFill>;

// ─── 2. 119 años: el sol crece hasta llenar el aro ──────────────────────────────────────────────────────────────
const Ritmo: React.FC = () => {
  const n = ARG.exacto * entre(useCuadro(), C.ritmo + 4, M.anios + 3);
  const entero = Math.round(n);
  return (
    <AbsoluteFill>
      <Cielo de={TARDE} baja={330}><Sol x={505} y={950} r={radio(420, 2 ** (n / ARG.exacto))} aro={420} lleno={n >= ARG.exacto - 0.01} /></Cielo>
      <Titulo>
        <Cursiva x={62} y={350} t={69} color={CREMA}>{`Al ritmo de los últimos ${LARGO} años`}</Cursiva>
        <Afiche x={505} y={1040} t={430} color={NOCHE} ancla="middle">{n0(entero)}</Afiche>
        <Afiche x={505} y={1175} t={130} color={NOCHE} ancla="middle">{entero === 1 ? "AÑO" : "AÑOS"}</Afiche>
      </Titulo>
      <Rotulo centrado x={505} y={478} t={60}>El doble</Rotulo>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 3. 2144: el sol cruza el cielo y se hace de noche mientras corren los años ─────────────────────────────────
const Llegada: React.FC = () => {
  const f = useCuadro();
  const k = entre(f, C.llega + 3, M.llega + 3);
  const p = interpolate(posado(f), [C.llega, C.mide], [0, 1], tope);
  return (
    <AbsoluteFill>
      <Cielo de={TARDE} a={OSCURO} k={k} baja={200}><Sol x={60 + 830 * p} y={1290 - 1180 * p * (1 - p)} r={200} /></Cielo>
      <Titulo>
        <Cursiva x={62} y={350} t={104} color={CREMA}>Llegaría recién en</Cursiva>
        <Afiche x={60} y={735} t={470} ancho={888} color={CREMA}>{String(Math.round(FIN + ARG.anios * k))}</Afiche>
      </Titulo>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 6. PBI por persona: un solo sol, que se corta en porciones iguales ─────────────────────────────────────────
const R_TOTAL = 310, PORCIONES = 12;
const Medida: React.FC = () => {
  const f = useCuadro();
  const parte = f >= M.repartido - 4;
  const sigue = tramo(f, C.mide, 12, fuerte); // sale del sol de la Argentina de la escena anterior
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} baja={420}>
        {parte ? Array.from({ length: PORCIONES }, (_, i) => {
          const q = tramo(f, M.repartido - 4 + i * 0.6, 11, Easing.out(Easing.back(1.4)));
          const paso = 360 / PORCIONES, punta = (g: number) => `${505 + 340 * Math.cos((g * Math.PI) / 180)}px ${1120 + 340 * Math.sin((g * Math.PI) / 180)}px`;
          const medio = ((i + 0.5) * paso * Math.PI) / 180;
          return <div key={i} style={{ position: "absolute", inset: 0, transform: `translate(${Math.cos(medio) * 30 * q}px, ${Math.sin(medio) * 30 * q}px)`, clipPath: `polygon(505px 1120px, ${punta(i * paso - 0.15)}, ${punta((i + 0.5) * paso)}, ${punta((i + 1) * paso + 0.15)})` }}><Sol x={505} y={1120} r={R_TOTAL - 24 * q} brillo={false} /></div>;
        }) : <Sol x={505} y={1080 + 40 * sigue} r={radio(325, ARG.veces) * (1 - sigue) + R_TOTAL * sigue} />}
      </Cielo>
      <Titulo><Cursiva x={62} y={345} t={96} color={CREMA}>Se mide con el</Cursiva></Titulo>
      <Cae en={M.pbi - 3} centro="45% 30%"><Titulo><Afiche x={60} y={610} t={320} ancho={470} color={SOL}>PBI</Afiche><Cursiva x={62} y={735} t={116} color={CREMA}>por persona</Cursiva></Titulo></Cae>
      <Cae en={M.total - 6}><Rotulo centrado x={505} y={1070} t={84} giro={-2}>El total del país</Rotulo></Cae>
      <Cae en={M.repartido - 2}><Rotulo centrado x={505} y={1424} t={80} giro={1.5}>Repartido entre todos</Rotulo></Cae>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 4 y 5. Los cuatro soles, grandes: cada uno lleva escrito su país, y la letra crece con él ──────────────────
// En 1975 (o en el año 0) los cuatro miden lo mismo. La superficie es lo que produce cada país, así que el tamaño es el dato
const R1 = 108, ARO = R1 * Math.SQRT2;
const CUATRO = [
  { n: "CHILE", id: "CHL", ...CHL, x: 292, y: 800, dice: M.chl }, { n: "URUGUAY", id: "URY", ...URY, x: 757, y: 765, dice: M.ury },
  { n: "COLOMBIA", id: "COL", ...COL, x: 262, y: 1222, dice: M.col }, { n: "ARGENTINA", id: "ARG", ...ARG, x: 733, y: 1160, dice: M.col + 2 },
] as const;
const DUPLICO: Record<string, number> = { CHL: CHL.duplico, URY: URY.duplico, COL: COL.duplico };
const Cuatro: React.FC<{ titulo: string; numero: string; nota: string; soles: { veces: number; dato: string | null }[] }> = ({ titulo, numero, nota, soles }) => (
  <AbsoluteFill>
    <Cielo de={OSCURO} baja={560}>{CUATRO.map((p, i) => <Sol key={p.n} x={p.x} y={p.y} r={R1 * Math.sqrt(soles[i].veces)} aro={ARO} lleno={soles[i].veces >= 1.999} />)}</Cielo>
    <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>{titulo}</Cursiva><Afiche x={60} y={545} t={195} color={SOL}>{numero}</Afiche></Titulo>
    <Lienzo>
      {CUATRO.map((p, i) => {
        const r = Math.min(ARO, R1 * Math.sqrt(soles[i].veces)), { dato: d } = soles[i]; // la letra crece hasta llenar el aro, sin pisarlo
        return (
          <React.Fragment key={p.n}>
            <Afiche x={p.x} y={p.y + r * (d ? -0.1 : 0.15)} t={r * 0.46} color={NOCHE} ancla="middle" gastada={false}>{p.n}</Afiche>
            {d ? <Afiche x={p.x} y={p.y + r * 0.44} t={r * 0.56} color={NOCHE} ancla="middle" gastada={false}>{d}</Afiche> : null}
          </React.Fragment>
        );
      })}
    </Lienzo>
    <Rotulo centrado x={505} y={1444} t={56} fondo={NOCHE} color={CREMA}>{nota}</Rotulo>
    <Rayas />
    <Fuente texto={BM} caja />
  </AbsoluteFill>
);
// A su propio ritmo: cada uno llega al aro en los años que dice la voz, y después sigue creciendo a ese ritmo
const Vecinos: React.FC = () => {
  const f = useCuadro();
  const a = interpolate(posado(f), [C.vecinos + 8, M.chl, M.ury, M.col], [0, CHL.exacto, URY.exacto, COL.exacto], tope);
  return <Cuatro titulo="A su propio ritmo" numero={`AÑO ${n0(Math.round(a))}`} nota="El aro es el doble" soles={CUATRO.map((p) => ({ veces: 2 ** (a / p.exacto), dato: f >= p.dice ? `${n0(p.anios)} AÑOS` : null }))} />;
};
// De 1975 a hoy, con lo que produjo cada país cada año: los tres pasan el aro
const SERIE = pbi.largo.bancoMundial as unknown as Record<string, Record<string, number>>;
const veces = (id: string, a: number) => { const b = Math.floor(a), s = SERIE[id]; const v = b >= FIN ? s[FIN] : s[b] + (s[b + 1] - s[b]) * (a - b); return v / s[INI]; };
// El gráfico: cada sol avanza un año tras otro y deja su estela. Su superficie y su altura son lo que produce el país, por habitante
const EJE = { x0: 92, x1: 625, base: 1395, desde: 0.6, px: 205 };
const enX = (a: number) => EJE.x0 + ((a - INI) / (FIN - INI)) * (EJE.x1 - EJE.x0);
const enY = (v: number) => EJE.base - (v - EJE.desde) * EJE.px;
const R_LINEA = 34;
const LINEAS = [{ n: "Chile", id: "CHL", color: "#ff7d66" }, { n: "Uruguay", id: "URY", color: "#8fd0f5" }, { n: "Colombia", id: "COL", color: "#c9a2f0" }, { n: "Argentina", id: "ARG", color: SOL }];
const Lograron: React.FC = () => {
  const f = useCuadro();
  const a = interpolate(posado(f), [C.filas + 6, M.anioChl + 4, M.anioUry + 4, M.anioCol + 4, M.anioCol + 20], [INI, CHL.duplico, URY.duplico, COL.duplico, FIN], tope);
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
      <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>Los tres ya lo lograron</Cursiva><Afiche x={60} y={545} t={195} color={SOL}>{String(anio)}</Afiche></Titulo>
      <Rotulo x={64} y={enY(2) - 62} t={36}>{`El doble de ${INI}`}</Rotulo>
      {nombres.map((p) => <Rotulo key={p.n} x={p.x + p.r + 14} y={p.ty - 29} t={42} fondo={p.color}>{p.cruzo ? `${p.n}: en ${DUPLICO[p.id]}` : p.n}</Rotulo>)}
      <Nota y={1466}>{`${INI} a ${FIN}: lo que se produce, por habitante`}</Nota>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 7. Todavía no: el sol de la Argentina, de cerca ────────────────────────────────────────────────────────────
const Todavia: React.FC = () => {
  const q = tramo(useCuadro(), C.todavia, 14, fuerte);
  const r0 = R_LINEA * Math.sqrt(ARG.veces), r = r0 + (radio(325, ARG.veces) - r0) * q; // sale de su lugar en el gráfico
  const aro = r * Math.sqrt(2 / ARG.veces), x = EJE.x1 + (505 - EJE.x1) * q, y = enY(ARG.veces) + (1080 - enY(ARG.veces)) * q;
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} baja={560}><Sol x={x} y={y} r={r} aro={aro} /></Cielo>
      <Titulo><Cursiva x={62} y={350} t={100} color={CREMA}>La Argentina,</Cursiva></Titulo>
      <Cae en={M.todavia - 3} centro="45% 25%"><Titulo><Afiche x={60} y={648} t={300} ancho={840} color={SOL}>TODAVÍA NO</Afiche></Titulo></Cae>
      {q > 0.9 ? <Rotulo centrado x={x} y={y - aro - 42} t={60}>{`El doble de ${INI}`}</Rotulo> : null}
      {q > 0.9 ? <Rotulo centrado x={x} y={y - 44} t={84} fondo={TINTA} color={CREMA}>{FIN}</Rotulo> : null}
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 8. Entonces: 119 ───────────────────────────────────────────────────────────────────────────────────────────
const Entonces: React.FC = () => {
  const f = useCuadro();
  const sube = 900 * (1 - tramo(f, C.entonces, 16));
  return (
    <AbsoluteFill>
      <Cielo de={TARDE} baja={400}><div style={{ position: "absolute", inset: 0, transform: `translateY(${sube}px)` }}><Sol x={505} y={890} r={440} /></div></Cielo>
      <Titulo><Cursiva x={62} y={365} t={120} color={CREMA}>Entonces:</Cursiva></Titulo>
      <Cae en={M.son - 3} centro="47% 47%"><Titulo><Afiche x={505} y={1000} t={540} ancla="middle" color={NOCHE}>{n0(ARG.anios)}</Afiche><Afiche x={505} y={1185} t={190} color={NOCHE} ancla="middle">AÑOS</Afiche></Titulo></Cae>
      <Cae en={M.si - 3} desde="abajo"><Rotulo centrado x={505} y={1385} t={104} giro={-1.5}>si todo sigue igual</Rotulo></Cae>
      <Rayas />
      <Fuente texto={BM} caja />
    </AbsoluteFill>
  );
};

// ─── 9. El límite ───────────────────────────────────────────────────────────────────────────────────────────────
const Limite: React.FC = () => <AbsoluteFill><Cielo de={OSCURO} baja={420} /><Rayas /><TextoLimite fuerte={SOL} /><Fuente texto={BM} caja /></AbsoluteFill>;

// ─── 10. La pregunta: amanece ───────────────────────────────────────────────────────────────────────────────────
const Pregunta: React.FC = () => {
  const f = useCuadro();
  const k = tramo(f, C.pregunta, 40, Easing.out(Easing.quad)), q = tramo(f, M.mas - 2, 16, Easing.out(Easing.back(1.1)));
  return (
    <AbsoluteFill>
      <Cielo de={OSCURO} a={AMANECE} k={k} baja={130}><Sol x={505} y={1500 - 160 * k - 200 * q} r={radio(300, 1) + (300 - radio(300, 1)) * q} /></Cielo>
      <Titulo><Cursiva x={62} y={345} t={96} color={CREMA}>¿Vos pensás que</Cursiva>{f >= M.podemos - 3 ? <Cursiva x={62} y={450} t={96} color={CREMA}>podemos ir</Cursiva> : null}</Titulo>
      <Cae en={M.mas - 3} centro="45% 32%"><Titulo><Afiche x={60} y={768} t={300} ancho={888} color={SOL}>MÁS RÁPIDO?</Afiche></Titulo></Cae>
      <Cae en={M.mas + 3} desde="abajo" giro={6}><Rotulo centrado x={505} y={1420} t={76} giro={-2}>Te leemos en los comentarios</Rotulo></Cae>
      <Rayas />
    </AbsoluteFill>
  );
};

seVen([
  ["Argentina: 119 años", M.col + 3, C.filas], ["El total del país", M.total + 7, C.entonces], ["Repartido entre todos", M.repartido + 11, C.entonces],
  ["Uruguay: en 2010", M.anioUry + 5, C.todavia], ["Colombia: en 2013", M.anioCol + 5, C.todavia], ["El doble de 1975", C.todavia + 14, C.mide],
]);
const ESCENAS: Escena[] = [
  { desde: 0, Esc: Portada, firma: CREMA, sinSol: true }, { desde: C.ritmo, Esc: Ritmo, firma: CREMA, sinSol: true }, { desde: C.llega, Esc: Llegada, firma: CREMA, sinSol: true },
  { desde: C.vecinos, Esc: Vecinos, firma: CREMA, sinSol: true }, { desde: C.filas, Esc: Lograron, firma: CREMA, sinSol: true }, { desde: C.todavia, Esc: Todavia, firma: CREMA, sinSol: true }, { desde: C.mide, Esc: Medida, firma: CREMA, sinSol: true }, { desde: C.entonces, Esc: Entonces, firma: CREMA, sinSol: true },
  { desde: C.limite, Esc: Limite, firma: CREMA }, { desde: C.pregunta, Esc: Pregunta, firma: CREMA, sinSol: true },
];
const EFECTOS: Efecto[] = [
  camara(C.ritmo - 6, 0.22), dato(M.anios + 3, 0.34), camara(C.llega, 0.2), dato(M.llega + 3, 0.34), camara(C.mide, 0.18), tic(M.repartido - 3, 0.3), camara(C.vecinos, 0.18), tic(M.chl, 0.3), tic(M.ury, 0.3), tic(M.col, 0.3),
  camara(C.filas, 0.16), tic(M.anioChl + 4, 0.28), tic(M.anioUry + 4, 0.28), tic(M.anioCol + 4, 0.28), camara(C.todavia, 0.2), dato(M.todavia, 0.32), camara(C.entonces, 0.2), dato(M.son, 0.34), camara(C.limite, 0.18), camara(C.pregunta, 0.18), dato(M.mas, 0.26), camara(FINAL.desde - 10, 0.22),
];
export const ReelSol: React.FC<{ guias?: boolean }> = ({ guias }) => <Montaje escenas={ESCENAS} efectos={EFECTOS} guias={guias} />;
