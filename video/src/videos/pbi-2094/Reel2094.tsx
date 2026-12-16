// "Recién en 2094" (26 de diciembre de 2026). El guion es del autor (scripts/guion-voz-pbi-2094.mjs) y eligió la mezcla: el gancho y el
// reloj sobre el cielo, con el sol, y los países con barras y columnas de tela. Cada forma mide una sola cosa: el sol y las barras
// acostadas, años. Las líneas y las columnas, dólares por habitante. Los cuadros fijos: cuadros.tsx y soles.tsx.
// La foto: licencias.ts, "buenos-aires-horizonte" (Michelle Maria, CC BY 3.0: va en los créditos).
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import datos from "../../datos/pbi-2094.json";
import tiempos from "../../datos/pbi-2094-40s-grave-palabras-final.json";
import guion from "../../datos/pbi-2094-voz.json";
import { CierreSol, DATINA } from "../../estilo/datina";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, CREMA, Cursiva, Firma, Fuente, Lienzo, posado, Reloj, saira, TINTA, tope, useF } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";
import { SonidoReel, VELOCIDAD_CIERRE } from "../pbi-reels/sistema";
import { Rotulo } from "../voto-reel/papeles";
import { ALTO, ANCHO, BANDERA, BASE, EN_X, Fondo, LOS3, N, NARANJA, Nota, type Pais, PX, SERIE, T, Tira, VERDE } from "./cuadros";
import { AMANECE, Anio, arco, Cielo, OSCURO, punto, Sol, TARDE } from "./soles";

const VOZ = tiempos as unknown as VozEditada, SOL = DATINA.sol, BM = "Banco Mundial, en dólares constantes de 2015";
const { ini: INI, fin: FIN, anio: ANIO, lleva: LLEVA, faltan: FALTAN, cifras: CIF } = datos;
const [A_CHL, A_URY, A_COL, A_ARG] = [datos.chl.anios, datos.ury.anios, datos.col.anios, datos.arg.anios];

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/pbi-2094-voz.md");
const M = {
  n2094: cue("gancho", `${ANIO}`), loQue: cue("base", "lo"), n1975: cue("base", `${INI}`),
  no: cue("exagera", "No"), ya: cue("pasaron", "ya"), n50: cue("pasaron", `${LLEVA}`), y69: cue("faltan", "y"), n69: cue("faltan", `${FALTAN}`), mas: cue("faltan", "más"),
  mientras: cue("vecinos", "Mientras"), chileY: cue("vecinos", "Chile"), yaNos: cue("vecinos", "ya"),
  en75: cue("salida", "En"), desc: cue("salida", "descontando"), laArg: cue("lideraba", "la"), lideraba: cue("lideraba", "lideraba"), comoda: cue("lideraba", "cómoda"), casi: cue("lideraba", "casi"),
  ury: cue("ury75", "Uruguay"), nUry: cue("ury75", CIF.ury75), chl: cue("chl75", "Chile"), apenas: cue("chl75", "apenas"), parecia: cue("ventaja", "Parecía"), imposible: cue("ventaja", "imposible"),
  pero: cue("reloj", "Pero"), empezo: cue("reloj", "empezó"),
  dChl: cue("chlDuplico", "Chile"), duplico: cue("chlDuplico", "duplicó"), loQue2: cue("chlDuplico", "lo"), en20: cue("chlDuplico", "en"), nChl: cue("chlDuplico", `${A_CHL}`), dUry: cue("uryDuplico", "Uruguay"), nUry2: cue("uryDuplico", `${A_URY}`), dCol: cue("colDuplico", "Colombia"), nCol: cue("colDuplico", `${A_COL}`),
  hoy: cue("ury25", "Hoy"), hUry: cue("ury25", "Uruguay"), supero: cue("ury25", "superó"), n19: cue("ury25", CIF.ury25), yChl: cue("chl25", "y"), hChl: cue("chl25", "Chile"), roza: cue("chl25", "roza"), n15: cue("chl25", CIF.chl25),
  laArg2: cue("arg", "¿La"), crecio: cue("tercio", "Creció"), tercio: cue("tercio", "un"), paso: cue("tercio", "pasó"), n13: cue("tercio", CIF.arg25), yQuedo: cue("detras", "y"), detras: cue("detras", "detrás"), deUry: cue("detras", "de"),
  aEse: cue("ritmo", "A"), recien: cue("ritmo", "recién"), otra2094: cue("ritmo", `${ANIO}`),
  medio: cue("medio", "Medio"), mientras2: cue("mas", "mientras"), crecieron: cue("mas", "crecieron"),
  que: cue("brecha", "¿Qué"), esta: cue("brecha", "esta"), inflacion: cue("opciones", "la"), politica: cue("opciones", "política"), reglas: cue("opciones", "o"),
};
enOrden(Object.values(M));
const FINAL = momentosCierreSitio(cue);
export const DURACION = duracionCierreSitio(VOZ, FINAL);
const C = { faltan: M.no - 6, arriba: M.mientras - 6, en75: M.en75 - 6, tres: M.laArg - 5, ventaja: M.parecia - 3, reloj: M.pero - 6, duplico: M.dChl - 6, hoy: M.hoy - 3, chile: M.yChl - 3, arg: M.laArg2 - 3, detras: M.yQuedo - 3, ritmo: M.aEse - 6, medio: M.medio - 6, brecha: M.que - 6 };
const RELOJ = C.duplico - 36;
// Cada texto, desde que se ve entero hasta el corte que lo saca: menos de 1,2 s frena el armado
const HASTA: [number, [string, number][]][] = [
  [C.arriba, [["No es una exageración", M.no], ["50 años", M.n50 + 6], ["69 más", M.n69 + 7]]],
  [C.en75, [["Mientras tanto", M.mientras], ["Chile y Uruguay", M.chileY + 7], ["ya nos pasaron", M.yaNos], ["2009 y 2018", 476]]],
  [C.tres, [["1975", M.en75 + 7]]],
  [C.ventaja, [["Descontando la inflación", M.desc + 9], ["Lideraba", M.lideraba + 7], ["Cómoda", M.comoda], ["10.000", M.casi + 8], ["7.200", M.nUry + 7], ["3.400", M.apenas + 8]]],
  [C.reloj, [["Una ventaja", C.ventaja], ["Imposible de perder", M.imposible + 7]]],
  [C.duplico, [["Pero mirá", C.reloj + 5], ["El reloj, ya en 2025", RELOJ]]],
  [M.dUry - 3, [["Chile duplicó", M.duplico + 7], ["20 años", M.en20 - 3]]],
  [M.dCol - 3, [["Uruguay, en 35", M.dUry - 3]]],
  [C.hoy, [["Colombia, en 38", M.dCol - 3], ["Barra de Colombia", M.nCol + 5]]],
  [C.chile, [["19.000", M.n19 + 7]]],
  [C.arg, [["15.000", M.n15 + 7]]],
  [C.detras, [["Creció apenas", M.crecio - 3], ["Un tercio", M.tercio + 7]]],
  [C.ritmo, [["13.000", M.n13 + 7], ["Detrás", M.detras + 7], ["De Uruguay y Chile", M.deUry - 3]]],
  [C.medio, [["2094", M.otra2094 + 7], ["119 años", M.otra2094 + 3]]],
  [C.brecha, [["Medio siglo", M.medio], ["Mientras Chile y Uruguay", M.mientras2 - 3], ["Crecieron mucho más", M.crecieron + 7]]],
  [FINAL.desde, [["Esta brecha", M.esta + 7], ["La inflación", M.inflacion + 9], ["La política", M.politica + 9], ["Reglas claras", M.reglas + 9]]],
];
const cortos = HASTA.flatMap(([h, v]) => v.filter(([, d]) => h - d < 36).map(([n, d]) => `${n}: ${h - d}`));
if (cortos.length) throw new Error(`Textos que se ven enteros menos de 36 cuadros: ${cortos.join(", ")}`);

// ─── Movimiento ─────────────────────────────────────────────────────────────────────────────────────────────────
const useCuadro = () => useF() ?? 0;
const suave = Easing.inOut(Easing.quad), sale = Easing.out(Easing.cubic);
const entre = (f: number, a: number, b: number, e = suave) => interpolate(posado(f), [a, b], [0, 1], { ...tope, easing: e });
const late = (f: number, en: number, cuanto = 0.07) => 1 + cuanto * Math.sin(Math.PI * entre(f, en, en + 11, (t) => t));
const Late: React.FC<{ en: number; centro: string; cuanto?: number; children: React.ReactNode }> = ({ en, centro, cuanto, children }) => <AbsoluteFill style={{ transform: `scale(${late(useCuadro(), en, cuanto)})`, transformOrigin: centro }}>{children}</AbsoluteFill>;
// Un renglón en cursiva, desde que la voz lo dice
const Dice: React.FC<{ en: number; x?: number; y: number; t: number; color?: string; children: React.ReactNode }> = ({ en, x = 62, y, t, color = CREMA, children }) => (useCuadro() >= en - 3 ? <T><Cursiva x={x} y={y} t={t} color={color}>{children}</Cursiva></T> : null);
const Grande: React.FC<{ en: number; x?: number; y: number; t: number; ancho?: number; color?: string; children: React.ReactNode }> = ({ en, x = 60, y, t, ancho, color = CREMA, children }) => <Cae en={en - 3} centro={`45% ${(y - t * 0.35) / 19.2}%`}><T><Afiche x={x} y={y} t={t} ancho={ancho} color={color}>{children}</Afiche></T></Cae>;
const Pronostico: React.FC<{ y: number }> = ({ y }) => <Rotulo x={62} y={y} t={42}>{`Si sigue al ritmo de ${INI} a ${FIN}. No es un pronóstico`}</Rotulo>;

// ─── El recorrido del sol: de `hoy` en adelante, punteado. Se pone detrás de la línea del horizonte ─────────────
const Recorrido: React.FC<{ a: number; prende?: number; base: number; ry: number; r: number; ancho: number }> = ({ a, prende = INI, base, ry, r, ancho }) => {
  const RX = 390, p = punto(a, base, RX, ry), lleno = Math.min(a, FIN);
  return (
    <>
      <Lienzo>
        <path d={arco(FIN, ANIO, base, RX, ry)} fill="none" stroke={CREMA} opacity={0.6} strokeWidth={ancho * 0.5} strokeDasharray="4 26" strokeLinecap="round" />
        {Math.max(a, prende) > FIN ? <path d={arco(FIN, Math.max(a, prende), base, RX, ry)} fill="none" stroke={prende > FIN ? CREMA : SOL} strokeWidth={ancho * 0.72} strokeDasharray="4 26" strokeLinecap="round" /> : null}
        {lleno > INI ? <path d={arco(INI, lleno, base, RX, ry)} fill="none" stroke={SOL} strokeWidth={ancho} strokeLinecap="round" /> : null}
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: base, overflow: "hidden" }}><div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}><Sol {...p} r={r} borde={CREMA} /></div></div>
      <Lienzo><path d={`M40 ${base} H970`} stroke={CREMA} strokeWidth={7} /></Lienzo>
      <Anio x={133} y={base + 18} a={INI} /><Anio x={877} y={base + 18} a={ANIO} />
    </>
  );
};
// 1. La portada, entera desde el cuadro 0. El sol va de hoy a 2094 y se pone cuando la voz dice el año
const Gancho: React.FC = () => {
  const f = useCuadro(), k = entre(f, 6, M.n2094);
  return (
    <Cielo de={TARDE}>
      <AbsoluteFill style={{ background: OSCURO, opacity: 0.5 * k }} />
      <T>
        <Cursiva x={62} y={340} t={80} color={CREMA}>A este ritmo, la Argentina</Cursiva>
        <Cursiva x={62} y={430} t={80} color={CREMA}>va a duplicar</Cursiva>
        <Afiche x={60} y={600} t={180} ancho={500} color={SOL}>RECIÉN EN</Afiche>
        {/* Cada renglón se enciende cuando la voz lo dice: sin esto, cuatro segundos sin ningún cambio */}
        <Cursiva x={62} y={1010} t={78} color={f >= M.loQue - 2 ? SOL : CREMA}>lo que producía por persona</Cursiva>
      </T>
      <Late en={M.n2094 - 2} centro="47% 40%"><T><Afiche x={56} y={920} t={410} ancho={896} color={CREMA}>{String(ANIO)}</Afiche></T></Late>
      <Late en={M.n1975 - 2} centro="16% 56%" cuanto={0.14}><T><Cursiva x={62} y={1096} t={78} color={f >= M.n1975 - 2 ? SOL : CREMA}>{`en ${INI}`}</Cursiva></T></Late>
      <Recorrido a={FIN + FALTAN * k} base={1400} ry={225} r={50} ancho={24} />
      {f >= M.n1975 - 2 ? <Late en={M.n1975 - 2} centro="12.3% 75%" cuanto={0.4}><Anio x={133} y={1418} a={INI} fondo={SOL} color={TINTA} /></Late> : null}
      <Pronostico y={1488} />
      <Fuente texto={BM} caja />
    </Cielo>
  );
};
// 2. El sol sale en 1975 y llega a hoy: 50 años. Después se prende el camino que falta
const Faltan: React.FC = () => {
  const f = useCuadro(), a = INI + LLEVA * entre(f, M.ya - 14, M.n50 + 4), b = FALTAN * entre(f, M.y69, M.n69 + 5);
  return (
    <Cielo de={TARDE}>
      <Dice en={M.no} y={345} t={88}>No es una exageración:</Dice>
      <Dice en={M.ya} y={450} t={72}>ya pasaron</Dice>
      {f >= M.ya - 3 ? <T><Afiche x={56} y={700} t={300} color={SOL}>{String(Math.round(a) - INI)}</Afiche><Afiche x={62} y={810} t={120} color={SOL}>AÑOS</Afiche></T> : null}
      <Dice en={M.y69} x={500} y={450} t={72}>y nos faltarían</Dice>
      {f >= M.y69 - 3 && b >= 1 ? <T><Afiche x={494} y={700} t={300} color={CREMA}>{String(Math.round(b))}</Afiche></T> : null}
      <Grande en={M.n69} x={500} y={810} t={120}>MÁS</Grande>
      <Recorrido a={a} prende={FIN + b} base={1360} ry={390} r={78} ancho={34} />
      {a >= FIN ? <Anio x={punto(FIN, 1360, 390, 390).x} y={1085} a={FIN} fondo={SOL} color={TINTA} /> : null}
      <Pronostico y={1470} />
      <Fuente texto={BM} caja />
    </Cielo>
  );
};

// ─── Las líneas: los dólares por habitante, año por año, con la bandera de cada país en la punta ────────────────
const COLOR: Record<(typeof LOS3)[number], string> = { ARG: "#7cc4f5", URY: CREMA, CHL: "#ff6f5b" };
const valor = (p: Pais, a: number) => { const b = Math.floor(a), s = SERIE[p]; return b >= FIN ? s[FIN] : s[b] + (s[b + 1] - s[b]) * (a - b); };
type Caja = { x0: number; x1: number; y0: number; y1: number };
const enX = (q: Caja, a: number) => q.x0 + ((a - INI) / LLEVA) * (q.x1 - q.x0), enY = (q: Caja, v: number) => q.y0 - (v / 20000) * (q.y0 - q.y1);
const Punta: React.FC<{ p: Pais; x: number; y: number; r: number }> = ({ p, x, y, r }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 6px ${COLOR[p as keyof typeof COLOR]}, 0 10px 16px rgba(0,0,0,.5)` }}>
    <svg width={2 * r} height={2 * r}>{BANDERA[p](2 * r, 2 * r)}</svg>
  </div>
);
const Lineas: React.FC<{ a: number; q: Caja; r: number }> = ({ a, q, r }) => {
  const x = enX(q, a), puntas = LOS3.map((p) => ({ p, y: enY(q, valor(p, a)) })).sort((s, t) => s.y - t.y), nombres = puntas.map((s) => ({ ...s }));
  // Los nombres, separados para que no se pisen
  for (let v = 0; v < 40; v++) nombres.forEach((s, i) => { const t = nombres[i + 1], falta = t ? 66 - (t.y - s.y) : 0; if (falta > 0) { s.y -= falta / 2; t.y += falta / 2; } });
  const anios = Array.from({ length: Math.floor(a) - INI + 1 }, (_, i) => INI + i);
  return (
    <>
      <Lienzo>
        {(["ARG", "CHL", "URY"] as const).map((p) => <path key={p} d={`M${[...anios, a].map((b) => `${enX(q, b).toFixed(1)} ${enY(q, valor(p, b)).toFixed(1)}`).join("L")}`} fill="none" stroke={COLOR[p]} strokeWidth={15} strokeLinejoin="round" strokeLinecap="round" />)}
        <path d={`M40 ${q.y0} H970`} stroke={CREMA} strokeWidth={7} />
      </Lienzo>
      {[...puntas].reverse().map((s) => <Punta key={s.p} p={s.p} x={x} y={s.y} r={r} />)}
      {nombres.map((s) => <Rotulo key={s.p} x={x + r + 20} y={s.y - 30} t={44} fondo={COLOR[s.p]}>{N[s.p]}</Rotulo>)}
      <Anio x={116} y={q.y0 + 18} a={INI} /><Anio x={q.x1} y={q.y0 + 18} a={FIN} />
    </>
  );
};
const anioDelPaso = (p: "URY" | "CHL") => { for (let a = FIN; ; a--) if (SERIE[p][a] <= SERIE.ARG[a]) return a + 1; };
const Arriba: React.FC = () => {
  const f = useCuadro(), q: Caja = { x0: 80, x1: 690, y0: 1390, y1: 730 }, a = INI + LLEVA * entre(f, C.arriba + 3, 474);
  return (
    <Cielo de={OSCURO}>
      <Dice en={M.mientras} y={345} t={84}>Mientras tanto,</Dice>
      <Grande en={M.chileY} y={530} t={200} ancho={888} color={SOL}>CHILE Y URUGUAY</Grande>
      <Dice en={M.yaNos} y={625} t={82}>ya nos pasaron por arriba</Dice>
      <Nota x={64} y={664}>{`PBI por habitante, ${INI} a ${FIN}`}</Nota>
      <Lineas a={a} q={q} r={30} />
      {(["URY", "CHL"] as const).filter((p) => a >= anioDelPaso(p)).map((p) => {
        const b = anioDelPaso(p), cx = enX(q, b), cy = enY(q, SERIE[p][b]);
        return <React.Fragment key={p}><Lienzo><circle cx={cx} cy={cy} r={25} fill="none" stroke={SOL} strokeWidth={9} /></Lienzo><Anio x={cx - (p === "URY" ? 96 : 14)} y={cy + (p === "URY" ? -76 : 100)} a={b} fondo={SOL} color={TINTA} /></React.Fragment>;
      })}
      <Rotulo x={62} y={1484} t={42}>En amarillo, desde cuándo nos superan sin interrupción</Rotulo>
      <Fuente texto={BM} caja />
    </Cielo>
  );
};
const Corre: React.FC = () => {
  const f = useCuadro(), a = INI + LLEVA * entre(f, C.reloj + 2, RELOJ);
  return (
    <Cielo de={OSCURO}>
      <T><Cursiva x={62} y={345} t={79} color={CREMA}>Pero mirá qué pasó cuando</Cursiva><Cursiva x={62} y={442} t={79} color={CREMA}>empezó a correr el reloj</Cursiva><Afiche x={56} y={750} t={390} ancho={896} color={SOL}>{String(Math.floor(a + 0.01))}</Afiche></T>
      <Nota x={64} y={800}>PBI por habitante, año por año</Nota>
      <Lineas a={a} q={{ x0: 80, x1: 700, y0: 1400, y1: 850 }} r={38} />
      <Fuente texto={BM} caja />
    </Cielo>
  );
};

// ─── Las columnas: la misma altura para la misma plata, en 1975 y en 2025 ───────────────────────────────────────
type Col = { alto: number; carton?: number; opaca?: number; monto?: [string, string]; en?: number };
const Columnas: React.FC<{ de: Record<(typeof LOS3)[number], Col> }> = ({ de }) => {
  const f = useCuadro();
  return (
    <>
      {LOS3.map((p) => {
        const { alto, carton = 0, opaca = 1, monto, en = 0 } = de[p], h = alto * ALTO, cx = EN_X[p] + ANCHO / 2;
        return (
          <div key={p} style={{ opacity: opaca }}>
            {h > 2 ? <Tira p={p} parada x={EN_X[p]} y={BASE - h} w={ANCHO} h={h} gris={carton * ALTO} /> : null}
            <Rotulo centrado x={cx} y={BASE + 16} t={50}>{N[p]}</Rotulo>
            {monto && f >= en - 3 ? (
              <div style={{ position: "absolute", left: cx - 170, width: 340, top: BASE - h - (monto[0] ? 164 : 132), textAlign: "center", color: CREMA, fontFamily: saira, fontWeight: 900, lineHeight: 0.92, textShadow: "0 5px 8px rgba(0,0,0,.4)", transform: `scale(${1 + 0.35 * (1 - entre(f, en - 3, en + 7, sale))})`, transformOrigin: "50% 100%" }}>
                {monto[0] ? <div style={{ fontSize: 36, fontWeight: 800 }}>{monto[0]}</div> : null}
                <div style={{ fontSize: 92 }}>{monto[1]}</div>
                <div style={{ fontSize: 40, fontWeight: 800 }}>dólares</div>
              </div>
            ) : null}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 40, top: BASE, width: 930, height: 8, backgroundColor: CREMA }} />
    </>
  );
};
const QUE_ES = "lo que produce el país en un año, dividido por su población";
const En1975: React.FC = () => {
  const f = useCuadro();
  if (f < C.tres) {
    return (
      <Fondo color={VERDE}>
        <Dice en={M.en75} y={560} t={120}>En</Dice>
        <Grande en={M.en75} y={970} x={56} t={460} ancho={896} color={SOL}>{String(INI)}</Grande>
        <Cae en={M.desc - 3} desde="izquierda"><Rotulo x={64} y={1040} t={92} giro={-1}>descontando la inflación</Rotulo></Cae>
        <Fuente texto={BM} caja />
      </Fondo>
    );
  }
  const crece = (p: Pais, en: number) => SERIE[p][INI] * entre(f, en, en + 16, sale), linea = entre(f, C.ventaja, M.imposible), y = BASE - SERIE.ARG[INI] * ALTO;
  return (
    <Fondo color={VERDE}>
      {f < C.ventaja ? (
        <><Dice en={M.laArg} y={345} t={90}>la Argentina</Dice><Grande en={M.lideraba} y={555} t={250} ancho={888} color={SOL}>LIDERABA</Grande><Dice en={M.comoda} y={650} t={90}>cómoda</Dice></>
      ) : (
        <><Dice en={C.ventaja} y={345} t={90}>Parecía una ventaja</Dice><Grande en={M.imposible} y={555} t={250} ancho={888} color={SOL}>IMPOSIBLE</Grande><Dice en={M.imposible} y={650} t={90}>de perder</Dice></>
      )}
      <Rotulo x={64} y={690} t={56}>descontando la inflación</Rotulo>
      <Nota x={64} y={782}>{`PBI por habitante en ${INI}: ${QUE_ES}`}</Nota>
      <Columnas de={{ ARG: { alto: crece("ARG", M.laArg), monto: ["casi", CIF.arg75], en: M.casi }, URY: { alto: crece("URY", M.ury - 3), monto: ["", CIF.ury75], en: M.nUry }, CHL: { alto: crece("CHL", M.chl - 3), monto: ["apenas", CIF.chl75], en: M.apenas } }} />
      {/* La línea salta el monto de Uruguay, que cae a su altura */}
      {linea > 0 ? <Lienzo>{([[EN_X.ARG + ANCHO + 8, EN_X.URY + 12], [EN_X.URY + ANCHO - 12, 948]] as const).map(([a, b]) => { const x1 = Math.min(b, EN_X.ARG + ANCHO + 8 + (948 - EN_X.ARG - ANCHO - 8) * linea); return x1 > a ? <path key={a} d={`M${a} ${y} H${x1}`} stroke={SOL} strokeWidth={9} strokeDasharray="22 14" /> : null; })}</Lienzo> : null}
      <Fuente texto={BM} caja />
    </Fondo>
  );
};
// 7. En cartón, lo de 1975. Cada bandera crece cuando la voz nombra al país
const sube = (f: number, p: Pais, a: number, b: number) => SERIE[p][INI] + (SERIE[p][FIN] - SERIE[p][INI]) * entre(f, a, b);
const Hoy: React.FC = () => {
  const f = useCuadro(), col = (p: Pais, a: number, b: number, monto: [string, string], en: number): Col => ({ alto: sube(f, p, a, b), carton: SERIE[p][INI], monto, en });
  return (
    <Fondo color={VERDE}>
      {f < C.chile ? <><Dice en={C.hoy} y={340} t={90}>Hoy</Dice><Grande en={M.hUry} y={530} t={220} ancho={760}>URUGUAY</Grande></>
        : f < C.arg ? <><Dice en={C.chile} y={340} t={90}>y</Dice><Grande en={M.hChl} y={530} t={220} color="#ff8a78">CHILE</Grande></>
        : f < C.detras ? <><Dice en={C.arg} y={320} t={90}>¿La Argentina?</Dice><Dice en={M.crecio} y={408} t={80}>Creció apenas</Dice><Grande en={M.tercio} y={590} t={210} ancho={700} color={SOL}>UN TERCIO</Grande></>
        : <><Dice en={C.detras} y={340} t={90}>y quedó</Dice><Grande en={M.detras} y={530} t={220} ancho={700} color={SOL}>DETRÁS</Grande><Dice en={M.deUry} y={618} t={80}>de Uruguay y Chile</Dice></>}
      {f < C.arg ? <Nota x={64} y={560}>{`En cartón, lo de ${INI}. En bandera, lo que creció hasta ${FIN}`}</Nota> : null}
      <Columnas de={{ ARG: col("ARG", M.crecio - 4, M.n13 - 8, ["pasó los", CIF.arg25], M.paso + 6), URY: col("URY", M.hUry, M.n19 - 3, ["superó los", CIF.ury25], M.n19 - 3), CHL: col("CHL", M.hChl, M.n15 - 3, ["roza los", CIF.chl25], M.n15 - 3) }} />
      <Fuente texto={BM} caja />
    </Fondo>
  );
};
const MedioSiglo: React.FC = () => {
  const f = useCuadro(), otros = f >= M.mientras2 - 3, q = entre(f, M.mientras2 - 3, M.crecieron + 4);
  const col = (p: Pais): Col => ({ carton: SERIE[p][INI], alto: p === "ARG" ? SERIE[p][FIN] : SERIE[p][INI] + (SERIE[p][FIN] - SERIE[p][INI]) * q, opaca: p === "ARG" || otros ? 1 : 0.6 });
  return (
    <Fondo color={VERDE}>
      <Dice en={M.medio} y={340} t={84}>Medio siglo estancados</Dice>
      <Dice en={M.mientras2} y={430} t={76}>mientras Chile y Uruguay</Dice>
      <Grande en={M.crecieron} y={630} t={200} ancho={888} color={SOL}>CRECIERON MUCHO MÁS</Grande>
      <Nota x={64} y={672} w={600} t={42}>{`En cartón, lo de ${INI}. En bandera, lo que creció hasta ${FIN}`}</Nota>
      <Columnas de={{ ARG: col("ARG"), URY: col("URY"), CHL: col("CHL") }} />
      <Fuente texto={BM} caja />
    </Fondo>
  );
};

// ─── Las barras de años: un año mide siempre lo mismo ───────────────────────────────────────────────────────────
const Barra: React.FC<{ p: Pais; anios: number; y: number; k: number }> = ({ p, anios, y, k }) => {
  if (k <= 0) return null;
  const a = Math.max(1, Math.round(anios * k)), w = Math.max(12, anios * k * PX);
  return <><Tira p={p} x={62} y={y} w={w} h={130} /><T><Afiche x={62 + w + 28} y={y + 112} t={158} color={CREMA}>{String(a)}</Afiche><Cursiva x={62 + w + (a < 10 ? 112 : 180)} y={y + 106} t={74} color={CREMA}>años</Cursiva></T><Rotulo x={62} y={y - 68} t={50}>{N[p]}</Rotulo></>;
};
const Duplicaron: React.FC = () => {
  const f = useCuadro(), pais = f < M.dUry - 3 ? null : f < M.dCol - 3 ? (["URUGUAY,", A_URY] as const) : (["COLOMBIA,", A_COL] as const);
  return (
    <Fondo color={NARANJA}>
      {pais === null ? (
        <><Grande en={M.duplico} y={440} t={220} ancho={888} color={TINTA}>CHILE DUPLICÓ</Grande><Dice en={M.loQue2} y={545} t={80}>lo que produce por persona</Dice><Dice en={M.en20} y={640} t={86}>{`en ${A_CHL} años`}</Dice></>
      ) : (
        <><Grande key={pais[0]} en={f < M.dCol - 3 ? M.dUry : M.dCol} y={440} t={220} ancho={760} color={TINTA}>{pais[0]}</Grande><T><Cursiva x={62} y={560} t={110} color={CREMA}>{`en ${pais[1]}`}</Cursiva></T></>
      )}
      <Barra p="CHL" anios={A_CHL} y={800} k={entre(f, M.dChl, M.nChl + 2)} />
      <Barra p="URY" anios={A_URY} y={1050} k={entre(f, M.dUry - 3, M.nUry2 + 5)} />
      <Barra p="COL" anios={A_COL} y={1300} k={entre(f, M.dCol - 3, M.nCol + 4)} />
      <Nota x={64} y={1480} color={TINTA}>{`Años que tardó cada país en duplicar su PBI por habitante de ${INI}`}</Nota>
      <Fuente texto={BM} caja />
    </Fondo>
  );
};
const AEseRitmo: React.FC = () => {
  const f = useCuadro(), a = LLEVA + FALTAN * entre(f, M.aEse + 8, M.otra2094), Y = 1262, H = 124;
  return (
    <Fondo color={NARANJA}>
      <Dice en={M.aEse} y={335} t={78}>A ese ritmo,</Dice>
      <Dice en={M.recien} y={420} t={78}>recién duplicaría en</Dice>
      <Grande en={M.otra2094} x={56} y={655} t={280} ancho={700}>{String(ANIO)}</Grande>
      {([["CHL", A_CHL], ["URY", A_URY], ["COL", A_COL]] as const).map(([p, n], i) => <React.Fragment key={p}><Tira p={p} x={62} y={722 + i * 138} w={n * PX} h={104} /><Rotulo x={62 + n * PX + 24} y={736 + i * 138} t={58}>{`${N[p]}: ${n} años`}</Rotulo></React.Fragment>)}
      <Rotulo x={62} y={1148} t={76} fondo={TINTA} color={CREMA}>{`Argentina: ${Math.round(a)} años`}</Rotulo>
      <div style={{ position: "absolute", left: 62, top: Y, width: a * PX, height: H, boxSizing: "border-box", border: `6px dashed ${CREMA}`, backgroundColor: "rgba(21,23,27,.28)" }} />
      <Tira p="ARG" x={62} y={Y} w={LLEVA * PX} h={H} />
      <Anio x={114} y={Y + H + 14} a={INI} /><Anio x={62 + LLEVA * PX} y={Y + H + 14} a={FIN} />{a >= A_ARG ? <Anio x={892} y={Y + H + 14} a={ANIO} /> : null}
      <Pronostico y={1484} />
      <Fuente texto={BM} caja />
    </Fondo>
  );
};
// 10. La pregunta, con el cielo del comienzo ya de día
const Brecha: React.FC = () => (
  <Cielo de={AMANECE} baja={120}>
    <Dice en={M.que} y={400} t={92}>¿Qué creés que explica</Dice>
    <Grande en={M.esta} y={690} t={320} ancho={888}>ESTA BRECHA:</Grande>
    <Cae en={M.inflacion - 2} desde="izquierda"><Rotulo x={64} y={800} t={124} giro={-2} fondo={SOL}>la inflación,</Rotulo></Cae>
    <Cae en={M.politica - 5} desde="derecha"><Rotulo x={150} y={1010} t={124} giro={1.5} fondo={SOL}>la política</Rotulo></Cae>
    <Cae en={M.reglas - 2} desde="izquierda"><Rotulo x={64} y={1220} t={100} giro={-1} fondo={SOL}>o la falta de reglas claras?</Rotulo></Cae>
  </Cielo>
);

// ─── El montaje ─────────────────────────────────────────────────────────────────────────────────────────────────
const ESCENAS: { desde: number; Esc: React.FC }[] = [
  { desde: 0, Esc: Gancho }, { desde: C.faltan, Esc: Faltan }, { desde: C.arriba, Esc: Arriba }, { desde: C.en75, Esc: En1975 }, { desde: C.reloj, Esc: Corre }, { desde: C.duplico, Esc: Duplicaron },
  { desde: C.hoy, Esc: Hoy }, { desde: C.ritmo, Esc: AEseRitmo }, { desde: C.medio, Esc: MedioSiglo }, { desde: C.brecha, Esc: Brecha },
];
const EFECTOS: Efecto[] = [
  dato(M.n2094, 0.3), camara(C.faltan, 0.18), tic(M.n50, 0.28), camara(C.arriba, 0.18), camara(C.en75, 0.2), tic(M.casi + 4, 0.28), camara(C.reloj, 0.22), camara(C.duplico, 0.2), tic(M.nChl, 0.26),
  camara(C.hoy, 0.18), dato(M.detras, 0.28), camara(C.ritmo, 0.18), dato(M.otra2094, 0.32), camara(C.medio, 0.16), camara(C.brecha, 0.2), camara(FINAL.desde - 10, 0.22),
];
export const Reel2094: React.FC<{ guias?: boolean }> = ({ guias }) => {
  const f = useCurrentFrame(), { desde, Esc } = ESCENAS.filter((e) => f >= e.desde).at(-1)!;
  const entra = desde === 0 ? 1 : interpolate(posado(f), [desde, desde + 5], [1.045, 1], { ...tope, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        {f < FINAL.desde + 40 ? <AbsoluteFill style={{ transform: `scale(${entra})` }}><Esc /></AbsoluteFill> : null}
        {f < FINAL.desde + 8 ? <Firma color={CREMA} sinSol /> : null}
      </Reloj.Provider>
      {/* La frase la dice la voz y no se escribe. Desde el 26/12/2026 el cierre común lleva datina.com.ar en blanco: este video se exportó antes, sin la dirección */}
      <Sequence from={FINAL.desde} layout="none"><CierreSol velocidad={VELOCIDAD_CIERRE} /></Sequence>
      <SonidoReel voz="voz/pbi-2094-40s-grave-final.wav" tiempos={VOZ} musica="donJuan" efectos={EFECTOS} />
      {guias ? <div style={{ position: "absolute", left: 60, right: 130, top: 180, bottom: 320, border: "4px dashed #00e5ff" }} /> : null}
    </AbsoluteFill>
  );
};
