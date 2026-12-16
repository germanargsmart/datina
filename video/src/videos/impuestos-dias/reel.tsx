// El reel de "¿Cuántos días del año trabajás para el Estado?" (29 de diciembre de 2026, "Sí, animalo"). Los momentos salen de
// src/datos/impuestos-autor-marcas.json, que escribe scripts/sonido-impuestos.py con la misma cuenta que el sonido: imagen y efectos van juntos.
// Todo va a 12 poses por segundo. Excepción: el Estado que avanza por el laberinto y por el final, a velocidad pareja, como en un juego.
// Las cifras salen de src/datos/impuestos-dias.json. El cartel ESTADO va solo en el final (pedido del autor).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { enPoses, pose } from "../../estilo/reloj";
import { n0 } from "../../estilo/textos";
import datos from "../../datos/impuestos-dias.json";
import marcasVoz from "../../datos/impuestos-autor-marcas.json";
import { Firma } from "../comercio-afiches/materiales";
import { CierreSitio } from "../pbi-reels/cierre-sitio";
import laberinto from "./camino.json";
import { BLANCO, C, camino, CELESTE, centro, COLOR_DIA, giroEn, GRIS, letra, MESES, NARANJA, NEGRO, paredes, Pesos, ROJO, ROSA, SOL, T, TURQUESA, VERDE, X0 } from "./maqueta";
import { CUADRILLA, Estado, Trabajador } from "./personajes";

const FPS = 30, clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const DURACION = marcasVoz.duracion;
type Frase = keyof typeof marcasVoz.palabras;
const limpia = (s: string) => s.toLowerCase().replace(/^[¿¡]+|[.,:?]+$/g, "");
// El cuadro en que la voz dice una palabra, buscada adentro de su frase: "enero" y "junio" están dos veces en la voz
const en = (frase: Frase, palabra?: string) => {
  const w = (marcasVoz.palabras[frase] as [string, number][]).find(([t]) => !palabra || limpia(t) === palabra);
  if (!w) throw new Error(`"${palabra}" no está en la frase "${frase}"`);
  return w[1];
};
if (camino.length !== datos.anio) throw new Error("El laberinto no tiene una casilla por día");
const [COME1, COME2] = marcasVoz.come, DIAS = datos.dias, ANTES = datos.antes;
const G = {
  fichas: en("fichas"), lleno: en("fichas", "365"), imagina: en("imagina"), meses: en("meses"), mayo: en("mayo"),
  golpe: en("total", "180"), reparto: en("nacion") - 2, junio: en("junio") - 2, cierre: en("datina"),
};
export const marcas = { escenas: [0, G.fichas, G.imagina, G.meses, G.mayo, G.golpe - 6, G.reparto, G.junio], cierre: G.cierre };
const MOMENTOS = { desde: en("datina"), encontralos: en("datina", "encontralos"), sitio: en("datina", "datina.com.ar") };

// Cuántos días lleva comidos: cada mes empieza cuando la voz lo nombra y avanza parejo
const ACUM = MESES.reduce<number[]>((r, [, n]) => [...r, r[r.length - 1] + n], [0]);
const comidos = (f: number) => {
  const m = ["enero", "febrero", "marzo", "abril"].map((x) => en("meses", x));
  if (f < G.mayo) return interpolate(f, [...m, COME1[1]], ACUM.slice(0, 5), clamp);
  return interpolate(f, [COME2[0], en("mayo", "junio"), COME2[1]], [ANTES, ACUM[5], DIAS], clamp);
};
const come = (f: number) => (f >= COME1[0] && f < COME1[1]) || (f >= COME2[0] && f < COME2[1]);
const BOCAS = [38, 20, 4, 20];
const boca = (f: number, mastica: boolean) => (mastica ? BOCAS[Math.floor(f / 2) % 4] : BOCAS[pose(f, FPS, 4) % 2]);

// Aparece en tres poses: sube, crece y se ve. `hasta` lo saca de golpe, como en las pantallas de un juego
const Entra: React.FC<{ de: number; hasta?: number; o?: [number, number]; children: React.ReactNode }> = ({ de, hasta = Infinity, o = [X0, 0], children }) => {
  const f = useCurrentFrame(), g = enPoses(f - de, FPS);
  if (f < de || f >= hasta) return null;
  const e = de <= 0 ? 1 : interpolate(g, [0, 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
  return <g opacity={g <= 0 && de > 0 ? 0.55 : 1} transform={`translate(${o[0]} ${o[1] + 22 * (1 - e)}) scale(${0.9 + 0.1 * e}) translate(${-o[0]} ${-o[1]})`}>{children}</g>;
};
const Fuente: React.FC<{ propia?: boolean }> = ({ propia }) => {
  const anio = datos.fecha.slice(0, 4);
  return <><T y={1566} t={18} c={GRIS}>{propia ? `ESTIMACIÓN PROPIA CON DATOS DEL ${datos.fuente}, ${anio}` : `FUENTE: ${datos.fuente}, ${anio}. ESTIMACIÓN`}</T><T y={1596} t={18} c={GRIS}>{`FAMILIA TIPO. BRUTO DE $${n0(datos.bruto)} CON AGUINALDO`}</T></>;
};
const Cartel: React.FC<{ n: string; abajo: string; c?: string }> = ({ n, abajo, c = SOL }) => (
  <g><text x={10.6} y={57.5} textAnchor="middle" fontFamily={letra} fontSize={170} fill={c}>{n}</text><T x={(-abajo.length * 46) / 2 + 3} y={118.5} t={46}>{abajo}</T></g>
);

const Laberinto: React.FC<{ y: number }> = ({ y }) => {
  const f = useCurrentFrame(), [hx, hy, hw, hh] = laberinto.casa, d = comidos(f), n = Math.floor(d), cabeza = Math.max(0, d - 1);
  // El Estado: entra caminando por la puerta de la izquierda y después sigue el camino
  const i = Math.min(camino.length - 2, Math.floor(cabeza)), p = centro(camino[i]), q = centro(camino[i + 1]), r = cabeza - i;
  const llega = interpolate(f, [en("imagina", "desde"), en("imagina", "enero")], [-150, p[0]], clamp);
  const [x, yy] = d > 0 ? [p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r] : [llega, p[1]];
  const lleno = interpolate(f, [en("fichas", "laberinto"), G.lleno + 32], [0, camino.length], clamp), llenando = f >= en("fichas", "laberinto") && lleno < camino.length;
  const parpadeo = f >= en("fichas", "laberinto") - 1 && f < en("fichas", "laberinto") + 14 && pose(f, FPS) % 2 === 0;
  const rastro = MESES.map(([, , c], m) => {
    const a = Math.max(0, ACUM[m] - 1), b = Math.min(ACUM[m + 1] - 1, cabeza);
    if (ACUM[m] >= d || d <= 0) return null;
    const puntos = camino.slice(a, Math.floor(b) + 1).map(centro);
    if (b === cabeza) puntos.push([x, yy]);
    return <path key={m} d={puntos.map((z, k) => `${k ? "L" : "M"}${z}`).join("")} fill="none" stroke={c} strokeWidth={C - 17} strokeLinejoin="round" />;
  });
  const casa = f < G.lleno ? <text x={13.8} y={124} textAnchor="middle" fontFamily={letra} fontSize={220} fill={pose(f, FPS, 3) % 4 === 3 ? NARANJA : SOL}>?</text>
    : f < en("imagina", "primero") ? <Cartel n={n0(Math.min(datos.anio, Math.ceil(lleno)))} abajo={f < en("fichas", "una") ? "FICHAS" : "UNA POR DÍA"} />
      : <Cartel n={n0(n)} abajo="DÍAS" c={come(f) && pose(f, FPS) % 2 ? BLANCO : SOL} />;
  return (
    <g transform={`translate(${X0} ${y})`}>
      {rastro.reverse()}
      <rect x={hx * C} y={hy * C} width={hw * C} height={hh * C} fill={NEGRO} />
      <path d={paredes} stroke={parpadeo ? BLANCO : CELESTE} strokeWidth={10} strokeLinecap="round" fill="none" /><path d={paredes} stroke={NEGRO} strokeWidth={4} strokeLinecap="round" fill="none" />
      {camino.map((z, k) => {
        if (k < d || (llenando && k > lleno)) return null;
        const [a, b] = centro(z), brilla = (llenando && lleno - k < 14) || (!llenando && f < G.meses && (k + pose(f, FPS) * 3) % 73 < 3);
        return <text key={k} x={a + 1.5} y={b + 13} textAnchor="middle" fontFamily={letra} fontSize={25} fill={brilla ? BLANCO : COLOR_DIA[k]}>$</text>;
      })}
      <g transform={`translate(${(hx + hw / 2) * C} ${(hy + hh / 2) * C})`}>{casa}</g>
      {f >= en("imagina", "desde") ? <Estado x={x} y={yy} r={48} giro={d > 0 ? giroEn(Math.min(i, Math.max(0, Math.ceil(d) - 1))) : 0} letra={letra} cartel="sin" boca={boca(f, come(f) || d <= 0)} /> : null}
    </g>
  );
};

// La portada: los cuatro que trabajan, y sus $ que se van a la boca. El primer cuadro es la tapa entera
const Portada: React.FC = () => {
  const f = useCurrentFrame(), g = pose(f, FPS), sale = interpolate(enPoses(f - G.fichas + 6, FPS), [0, 6], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const paso = 62, corre = ((g * 11) % paso);
  return (
    <g transform={`translate(0 ${-60 * sale})`} opacity={1 - sale}>
      <T y={326} t={53}>¿CUÁNTOS DÍAS</T><T y={398} t={53}>DEL AÑO TRABAJÁS</T><T y={474} t={57} c={SOL}>PARA EL ESTADO?</T>
      {CUADRILLA.map((q, i) => <Trabajador key={q} quien={q} x={X0 - 8 + i * 126} y={516 - (f && (g + i) % 4 < 2 ? 7.5 : 0)} u={7.5} />)}
      {[0, 1, 2, 3].map((k) => { const x = X0 + 512 + k * paso - (f ? paso - corre : 0); return x > X0 + 500 && x < 830 ? <text key={k} x={x} y={620} fontFamily={letra} fontSize={48} fill={[VERDE, ROSA, CELESTE][(((k - Math.floor((g * 11) / paso)) % 3) + 3) % 3]}>$</text> : null; })}
      <Estado x={852} y={584} r={68} giro={180} letra={letra} cartel="sin" boca={f < 3 ? 38 : [38, 14][g % 2]} />
    </g>
  );
};

// Tres cosas que se compran, en cuadraditos: leche, pan y una remera. El $ de adentro son los impuestos
const COSAS: [string, string[]][] = [
  ["#ffffff", ["...XXXXXX...", "..XXXXXXXX..", ".XXXXXXXXXX.", ".oooooooooo.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".oooooooooo.", ".XXXXXXXXXX."]],
  ["#ffa04d", ["............", "..XXXXXXXX..", ".XXXXXXXXXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".oooooooooo."]],
  ["#ff7fbb", ["..XX....XX..", ".XXXXooXXXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", "XX.XXXXXX.XX", "...XXXXXX...", "...XXXXXX...", "...XXXXXX...", "...XXXXXX...", "...XXXXXX...", "...oooooo..."]],
];
const Cosa: React.FC<{ k: number; x: number; y: number; u: number; conImpuesto: boolean }> = ({ k, x, y, u, conImpuesto }) => (
  <g transform={`translate(${x} ${y})`} shapeRendering="crispEdges">
    {COSAS[k][1].flatMap((r, j) => [...r].map((l, i) => (l === "." ? null : <rect key={`${i}-${j}`} x={i * u} y={j * u} width={u} height={u} fill={l === "o" ? CELESTE : COSAS[k][0]} />)))}
    {conImpuesto ? <text x={6 * u + 2.5} y={8.6 * u} textAnchor="middle" fontFamily={letra} fontSize={5.4 * u} fill={NEGRO} stroke={SOL} strokeWidth={5} paintOrder="stroke">$</text> : null}
  </g>
);

const TextosLaberinto: React.FC = () => {
  const f = useCurrentFrame(), millones = `${n0(Math.round(datos.bruto / 1e6))} MILLONES`, m = (frase: "meses" | "mayo", w: string) => en(frase, w);
  const mes = (k: number, x: number, y: number, t: number, de: number, hasta: number) => <Entra key={k} de={de} hasta={hasta} o={[x, y]}><T x={x} y={y} t={t} c={MESES[k][2]}>{MESES[k][0]}</T></Entra>;
  const A = m("meses", "descuentan") - 3;
  return (
    <>
      <Entra de={en("fichas", "sueldo")} hasta={G.imagina} o={[X0, 330]}><T y={336} t={48}>SUELDO BRUTO DE</T></Entra>
      <Entra de={en("fichas", "dos")} hasta={G.imagina} o={[X0, 440]}><T y={440} t={82} c={VERDE}>{millones}</T><T y={506} t={48}>DE PESOS</T></Entra>
      <Entra de={en("imagina", "impuestos")} hasta={G.meses} o={[X0, 340]}><T y={340} t={45} c={NARANJA}>IMPUESTOS Y APORTES</T></Entra>
      <Entra de={en("imagina", "juntos")} hasta={G.meses} o={[X0, 430]}><T y={430} t={69} c={SOL}>TODOS JUNTOS</T></Entra>
      <Entra de={en("imagina", "desde")} hasta={G.meses} o={[X0, 510]}><T y={510} t={42}>DESDE EL 1 DE ENERO</T></Entra>
      {["enero", "febrero", "marzo", "abril"].map((w, k) => mes(k, X0 + (k % 2 ? 5.7 * 56 : 0), k < 2 ? 330 : 406, 56, m("meses", w), G.mayo))}
      <Entra de={m("meses", "van") - 6} hasta={A} o={[X0, 476]}><T y={476} t={40}>SE VAN</T></Entra>
      <Entra de={m("meses", "antes")} hasta={A} o={[X0, 532]}><T y={532} t={40} c={SOL}>ANTES DE QUE COBRES</T></Entra>
      <Entra de={A} hasta={G.mayo} o={[X0, 476]}><T y={476} t={42} c={SOL}>LO QUE TE DESCUENTAN</T></Entra>
      <Entra de={m("meses", "paga") - 5} hasta={G.mayo} o={[X0, 534]}><T y={534} t={33}>Y LO QUE PAGA TU EMPLEADOR</T></Entra>
      <Entra de={m("meses", "tenerte") - 3} hasta={G.mayo} o={[X0, 586]}><T y={586} t={33} c={GRIS}>POR TENERTE EN BLANCO</T></Entra>
      {mes(4, X0, 350, 72, m("mayo", "mayo"), G.golpe - 6)}{mes(5, X0 + 4.7 * 72, 350, 72, m("mayo", "junio"), G.golpe - 6)}
      <Entra de={m("mayo", "se")} hasta={G.golpe - 6} o={[X0, 436]}><T y={436} t={40}>SE CONSUMEN</T></Entra>
      <Entra de={m("mayo", "cada") - 3} hasta={G.golpe - 6} o={[X0, 492]}><T y={492} t={40} c={SOL}>EN CADA COMPRA</T></Entra>
      {[0, 1, 2].map((k) => <Entra key={k} de={m("mayo", "compra") + k * 5} hasta={G.golpe - 6} o={[690 + k * 104, 460]}><Cosa k={k} x={642 + k * 104} y={404} u={8} conImpuesto={f >= m("mayo", "impuestos") + k * 5} /></Entra>)}
      <Entra de={m("mayo", "impuestos")} hasta={G.golpe - 6} o={[X0, 552]}><T y={544} t={27}>IMPUESTOS METIDOS EN LOS PRECIOS</T></Entra>
      <Entra de={m("mayo", "como")} hasta={G.golpe - 6} o={[X0, 604]}><T y={596} t={38} c={SOL}>COMO EL IVA</T></Entra>
    </>
  );
};

// "180": la música se corta y el número ocupa la pantalla
const Golpe: React.FC = () => {
  const f = useCurrentFrame(), g = enPoses(f - G.golpe, FPS), p = pose(f - G.golpe, FPS);
  if (f < G.golpe - 6 || f >= G.reparto) return null;
  const e = interpolate(g, [0, 5], [1.7, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) }), tiembla = g < 10 ? [(random(`x${p}`) - 0.5) * 34 * (1 - g / 10), (random(`y${p}`) - 0.5) * 34 * (1 - g / 10)] : [0, 0];
  const color = g < 14 ? [BLANCO, SOL, TURQUESA, ROSA][((p % 4) + 4) % 4] : SOL;
  return (
    <g><rect y={250} width={1080} height={1280} fill={NEGRO} opacity={f < G.golpe ? 0.8 : 0.94} />
      {f < G.golpe ? null : <g transform={`translate(${505 + tiembla[0]} ${900 + tiembla[1]}) scale(${e})`}><text x={18} y={130} textAnchor="middle" fontFamily={letra} fontSize={290} fill={color}>{n0(DIAS)}</text></g>}
      <Entra de={G.golpe + 8} o={[505, 1130]}><T x={505 - (13 * 62) / 2 + 4} y={1160} t={62}>DÍAS EN TOTAL</T></Entra>
    </g>
  );
};

const ESCUELA = [".....XX.....", "....XXXX....", "..XXXXXXXX..", "XXXXXXXXXXXX", "XooXooooXooX", "XooXooooXooX", "XXXXXkkXXXXX", "XooXXkkXXooX", "XooXXkkXXooX", "XXXXXkkXXXXX"], HOSPITAL = [".XXXXXXXXXX.", ".XXXXrrXXXX.", ".XXrrrrrrXX.", ".XXrrrrrrXX.", ".XXXXrrXXXX.", "XXXXXXXXXXXX", "XooXXXXXXooX", "XooXXkkXXooX", "XXXXXkkXXXXX", "XXXXXkkXXXXX"];
const Edificio: React.FC<{ filas: string[]; c: string; x: number; y: number; u: number }> = ({ filas, c, x, y, u }) => <g transform={`translate(${x} ${y})`} shapeRendering="crispEdges">{filas.flatMap((r, j) => [...r].map((l, i) => (l === "." ? null : <rect key={`${i}-${j}`} x={i * u} y={j * u} width={u} height={u} fill={l === "X" ? c : l === "r" ? ROJO : l === "o" ? CELESTE : NEGRO} />)))}</g>;
const Reparto: React.FC = () => {
  const f = useCurrentFrame(), F = 20, { nacion, provincias, municipios } = datos.reparto;
  const cajas = [
    { n: "NACIÓN", v: nacion, c: CELESTE, y: 432, de: en("nacion", "mayor") - 3, a: en("nacion", "nación") },
    { n: "PROVINCIAS", v: provincias, c: ROSA, y: 970, de: en("resto", "reparte"), a: en("resto", "provincias") },
    { n: "MUNICIPIOS", v: municipios, c: VERDE, y: 1214, de: en("resto", "y"), a: en("resto", "municipios") },
  ];
  return (
    <g><T y={340} t={62} c={SOL}>{`${n0(DIAS)} DÍAS`}</T><T y={404} t={34}>SE REPARTEN ASÍ</T>
      {cajas.map(({ n, v, c, y, de, a }) => {
        const alto = Math.ceil(v / F) * 42 + 26, k = Math.round(interpolate(enPoses(f, FPS), [de, a], [0, v], clamp)), viva = f >= de, brilla = f >= a && f < a + 10 && pose(f, FPS) % 2 === 0;
        return <g key={n} opacity={viva ? 1 : 0.28}><T y={y + 96} t={42} c={c}>{n}</T>{viva ? <T x={920} y={y + 98} t={100} c={brilla ? BLANCO : c} fin>{n0(k)}</T> : null}<rect x={X0} y={y + 116} width={858} height={alto} rx={18} fill="none" stroke={brilla ? BLANCO : c} strokeWidth={6} />{Array.from({ length: k }, (_, i) => <text key={i} x={X0 + 22 + (i % F) * 41.2} y={y + 164 + Math.floor(i / F) * 42} fontFamily={letra} fontSize={32} fill={(k < v ? i > k - 8 : (((i - pose(f, FPS) * 3) % 60) + 60) % 60 < 4) ? BLANCO : c}>$</text>)}</g>;
      })}
      <Entra de={en("nacion", "sobre")} o={[X0, 920]}><T y={916} t={33} c={BLANCO}>SOBRE TODO, JUBILACIONES</T></Entra>
      <Entra de={en("nacion", "junto")} o={[X0, 960]}><T y={954} t={26} c={SOL}>Y LAS OBRAS SOCIALES,</T><T y={988} t={26} c={SOL}>QUE NO SON DEL ESTADO</T></Entra>
      <Entra de={en("resto", "escuelas")} o={[X0, 1470]}><Edificio filas={ESCUELA} c={NARANJA} x={X0} y={1440} u={8} /><T x={X0 + 112} y={1504} t={33}>ESCUELAS</T></Entra>
      <Entra de={en("resto", "hospitales") - 8} o={[486, 1470]}><Edificio filas={HOSPITAL} c={BLANCO} x={478} y={1440} u={8} /><T x={590} y={1504} t={33}>HOSPITALES</T></Entra>
    </g>
  );
};

const Final: React.FC = () => {
  const f = useCurrentFrame(), g = pose(f, FPS), { desde, hasta, x0, x1, pesos, mordidas } = marcasVoz.barrido, B = marcasVoz.bolsillos;
  const x = interpolate(f, [desde, hasta], [x0, x1], clamp), cae = interpolate(enPoses(f - B[3], FPS), [0, 8, 12, 16], [-300, 0, -26, 0], clamp);
  return (
    <g><Entra de={en("junio")} o={[X0, 318]}><T y={318} t={44}>RECIÉN EL</T></Entra>
      <Entra de={en("junio", "30")} o={[X0, 404]}><T y={404} t={72} c={ROSA}>30 DE JUNIO</T></Entra>
      <Entra de={en("junio", "empezás")} o={[X0, 470]}><T y={470} t={46}>EMPEZÁS A TRABAJAR</T></Entra>
      <Entra de={en("junio", "para")} o={[X0, 538]}><T y={538} t={50} c={SOL}>PARA VOS</T></Entra>
      {pesos.map((p, k) => <text key={k} x={p + 4} y={744} textAnchor="middle" fontFamily={letra} fontSize={64} fill={f >= mordidas[k] ? "#34384a" : VERDE}>$</text>)}
      <Estado x={x} y={696} r={128} letra={letra} boca={boca(f, f >= desde && f < hasta)} />
      {CUADRILLA.map((q, i) => {
        const pelado = f >= B[i], golpe = f >= B[i] && f < B[i] + 5 ? 8 : 0, salta = !pelado && (g + i) % 4 < 2 ? 9 : 0;
        return <Trabajador key={q} quien={q} x={[82, 272, 546, 736][i]} y={966 - salta - golpe} u={9} pose={pelado ? "pelado" : "bien"} alReves={i > 1} />;
      })}
      {f >= B[3] ? <Pesos x={452} y={1132 + cae} t={60} paso={0} colores={[VERDE]} /> : null}
      <path d={`M${X0} 1136h858`} stroke={CELESTE} strokeWidth={14} strokeLinecap="round" /><path d={`M${X0} 1136h858`} stroke={NEGRO} strokeWidth={6} strokeLinecap="round" />
      <Entra de={en("parece")} o={[X0, 1226]}><T y={1226} t={46}>¿TE PARECE</T></Entra>
      <Entra de={en("parece", "mucho")} o={[X0, 1314]}><T y={1314} t={74} c={ROJO}>MUCHO,</T></Entra>
      <Entra de={en("parece", "poco")} o={[X0, 1404]}><T y={1404} t={74} c={VERDE}>POCO</T></Entra>
      <Entra de={en("parece", "o")} o={[X0, 1494]}><T y={1494} t={74} c={SOL}>O LO JUSTO?</T></Entra>
      {f < en("leemos") ? <Fuente propia /> : <Entra de={en("leemos")} o={[X0, 1580]}><T y={1584} t={44}>TE LEEMOS</T></Entra>}
    </g>
  );
};

// El cambio de pantalla: cuadrados negros que tapan y destapan, en un orden con semilla
const Bloques: React.FC<{ en: number }> = ({ en: corte }) => {
  const f = useCurrentFrame(), g = enPoses(f, FPS) - corte, L = 120;
  if (g < -9 || g > 9) return null;
  return <g fill={NEGRO} shapeRendering="crispEdges">{Array.from({ length: 9 * 11 }, (_, k) => { const r = random(`b${corte}-${k}`) * 7; return (g < 0 ? g + 9 > r + 1 : g < r) ? <rect key={k} x={(k % 9) * L} y={250 + Math.floor(k / 9) * L} width={L + 2} height={L + 2} /> : null; })}</g>;
};

export const Reel: React.FC<{ marcas?: typeof marcas; soloImagen?: boolean }> = ({ soloImagen }) => {
  const f = useCurrentFrame(), MY = interpolate(enPoses(f - G.fichas + 2, FPS), [0, 10], [716, 630], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: NEGRO }}>
      <svg width={1080} height={1920}>
        {f < G.reparto ? <>{<Laberinto y={MY} />}{f < G.fichas + 2 ? <Portada /> : null}<TextosLaberinto /><Golpe />{f >= G.fichas + 10 ? <Fuente propia={f < G.mayo} /> : null}</> : f < G.junio ? <><Reparto /><Fuente propia /></> : <Final />}
        <Bloques en={G.reparto} /><Bloques en={G.junio} />
      </svg>
      <div style={{ position: "absolute", left: 0, top: -18 }}><Firma color={BLANCO} /></div>
      <CierreSitio momentos={MOMENTOS} />
      {soloImagen ? null : <Audio src={staticFile("sonidos/impuestos-mezcla.wav")} />}
    </AbsoluteFill>
  );
};
