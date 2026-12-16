// El mapa de la cobertura, rehecho (27 de diciembre de 2026): el autor eligió el mapa pero le vio "muy IA". Se fueron el brillo, el relieve y
// el líquido. Ahora es un grabado de tintas planas: cada lugar se corta en veinticinco franjas de igual superficie, una cada cuatro de
// cien personas, y se entintan las que tienen cobertura. Después los dos mapas se achican y ocupan su lugar en el país.
import { geoMercator } from "d3-geo";
import React, { useCallback } from "react";
import { AbsoluteFill, random } from "remotion";
import datos from "../../datos/cobertura-salud.json";
import provincias from "../../datos/provincias.json";
import { mono } from "../comercio-afiches/materiales";
import { CABA, CHACO, Lienzo, Texto } from "./cien-vidas";

type C = CanvasRenderingContext2D;
type P = [number, number];
const r0 = (v: number) => Math.floor(v + 0.5);
export const CON = { caba: r0(datos.con.caba), cordoba: r0(datos.con.cordoba), chaco: r0(datos.con.chaco) };
const escala = (pts: number[][], x: number, y: number, w: number, h: number): P[] => {
  const k = Math.cos((pts[0][1] * Math.PI) / 180), q = pts.map(([a, b]) => [a * k, -b]), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], e = Math.min(w / (x1 - x0), h / (y1 - y0));
  return q.map(([a, b]) => [x + (w - (x1 - x0) * e) / 2 + (a - x0) * e, y + (h - (y1 - y0) * e) / 2 + (b - y0) * e]);
};
// Con 50 líneas, la compresión las empastaba en manchas que se movían. 25 dan exacto el 84 y el 48
const FRANJAS = 25, CADA = 100 / FRANJAS;
type Mapa = { d: string; x0: number; x1: number; y0: number; y1: number; largo: number; cortes: number[] };
/** Los cortes horizontales que parten el mapa en franjas de la misma superficie, de abajo hacia arriba */
const mapa = (pts: P[]): Mapa => {
  const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]), y0 = Math.min(...ys), y1 = Math.max(...ys), paso = 0.25, anchos: number[] = [];
  for (let y = y1 - paso / 2; y > y0; y -= paso) {
    const c: number[] = []; pts.forEach(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length]; if (ay > y !== by > y) c.push(ax + ((y - ay) / (by - ay)) * (bx - ax)); });
    c.sort((a, b) => a - b); let w = 0; for (let i = 0; i + 1 < c.length; i += 2) w += c[i + 1] - c[i]; anchos.push(w);
  }
  const total = anchos.reduce((a, b) => a + b, 0), cortes = [y1]; let suma = 0;
  anchos.forEach((w, i) => { suma += w; while (cortes.length < FRANJAS && suma >= (total * cortes.length) / FRANJAS) cortes.push(y1 - (i + 1) * paso); });
  return { d: `M${pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join("L")}Z`, x0: Math.min(...xs), x1: Math.max(...xs), y0, y1, largo: pts.reduce((t, a, i) => t + Math.hypot(a[0] - pts[(i + 1) % pts.length][0], a[1] - pts[(i + 1) % pts.length][1]), 0), cortes: [...cortes, y0] };
};
/** `n`: cuántas personas de cien, con decimales mientras se entinta. `traza`: cuánto del contorno está dibujado, de 0 a 1. `h`: la semilla del pulso */
const graba = (c: C, m: Mapa, n: number, tinta: string, traza: number, h: number) => {
  if (traza <= 0) return;
  const f = new Path2D(m.d); c.save(); c.clip(f); c.fillStyle = tinta;
  const linea = (y: number, g: number, s: number) => { c.beginPath(); for (let x = m.x0 - 7; x <= m.x1 + 7; x += 7) c.lineTo(x, y - g / 2 + 0.5 * Math.sin(x / 31 + s)); for (let x = m.x1 + 7; x >= m.x0 - 7; x -= 7) c.lineTo(x, y + g / 2 + 0.5 * Math.sin(x / 23 + s * 2)); c.closePath(); c.fill(); };
  for (let i = 0; i < FRANJAS; i++) {
    const b = m.cortes[i], a = m.cortes[i + 1], s = random(`l${i}-${h}`) * 9, parte = Math.min(1, Math.max(0, n / CADA - i));
    c.globalAlpha = 0.5 * Math.max(0, (traza - 0.6) / 0.4); linea((a + b) / 2, 2.2, s);
    if (parte > 0) { c.save(); c.beginPath(); c.rect(m.x0, a - 4, (m.x1 - m.x0) * parte, b - a + 8); c.clip(); c.globalAlpha = 1; linea((a + b) / 2, b - a - 4.2, s); c.restore(); }
  }
  c.restore(); c.save(); c.strokeStyle = tinta; c.lineWidth = 4; c.lineJoin = "round"; c.setLineDash([m.largo * traza, m.largo]); c.stroke(f); c.restore();
};
// La costa de la Ciudad, sin las dársenas ni los muelles: donde el borde vuelve a pasar a menos de `boca` de sí mismo, sigue derecho
const sinMuelles = (pts: P[], boca: number): P[] => {
  const sale: P[] = [], alcance = Math.round(pts.length / 5);
  for (let i = 0; i < pts.length; ) { sale.push(pts[i]); let j = Math.min(pts.length - 1, i + alcance); for (; j > i + 1; j--) { const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); let largo = 0; for (let k = i; k < j; k++) largo += Math.hypot(pts[k][0] - pts[k + 1][0], pts[k][1] - pts[k + 1][1]); if (d < boca && largo > d * 1.8) break; } i = j; if (i === pts.length - 1) break; }
  return sale;
};
const M_CA = mapa(sinMuelles(escala(datos.contorno.caba, 66, 430, 480, 480), 26)), M_CH = mapa(escala(datos.contorno.chaco, 396, 944, 510, 480));

// El país, de la misma base que los otros reels: el continente y las islas, sin los límites de las provincias
type Forma = { properties: { codigo_indec: string }; geometry: { type: string; coordinates: number[][][] | number[][][][] } };
const FORMAS = (provincias as unknown as { features: Forma[] }).features, PROY = geoMercator().scale(1).translate([0, 0]);
const cerca = (a: number[][]) => a.every(([lon, lat]) => lon < -55 || lat > -50) && a.every(([, lat]) => lat > -56);
const anillos = (f: Forma) => ((f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) as number[][][][]).filter((p) => cerca(p[0])).map((p) => p[0].map((q) => PROY(q as P) as P));
const TODOS = FORMAS.flatMap(anillos), PX = TODOS.flat().map((p) => p[0]), PY = TODOS.flat().map((p) => p[1]), Y_PAIS = 440, ALTO_PAIS = 1080;
const EP = ALTO_PAIS / (Math.max(...PY) - Math.min(...PY)), enPais = ([x, y]: P): P => [70 + (x - Math.min(...PX)) * EP, Y_PAIS + (y - Math.min(...PY)) * EP];
const camino = (l: P[][]) => l.map((a) => `M${a.map((p) => enPais(p).map((v) => v.toFixed(1)).join(",")).join("L")}Z`).join("");
export const D_PAIS = camino(TODOS), D_CHACO = camino(anillos(FORMAS.find((f) => f.properties.codigo_indec === "22")!));
const CH_PAIS = anillos(FORMAS.find((f) => f.properties.codigo_indec === "22")!).flat().map(enPais);
export const cajaCH = { x0: Math.min(...CH_PAIS.map((p) => p[0])), x1: Math.max(...CH_PAIS.map((p) => p[0])), y0: Math.min(...CH_PAIS.map((p) => p[1])), y1: Math.max(...CH_PAIS.map((p) => p[1])) };
export const PUNTO_CA = enPais(PROY([-58.44, -34.61]) as P), R_CA = 13;
const cajaCA = { x0: PUNTO_CA[0] - R_CA, x1: PUNTO_CA[0] + R_CA, y0: PUNTO_CA[1] - R_CA, y1: PUNTO_CA[1] + R_CA };
const mezcla = (a: number, b: number, u: number) => a + (b - a) * u;
/** Achica un mapa hasta su caja en el país */
const viaja = (c: C, m: Mapa, b: typeof cajaCH, u: number, dibuja: () => void) => {
  const ex = mezcla(1, (b.x1 - b.x0) / (m.x1 - m.x0), u), ey = mezcla(1, (b.y1 - b.y0) / (m.y1 - m.y0), u);
  c.save(); c.translate(mezcla(m.x0, b.x0, u), mezcla(m.y0, b.y0, u)); c.scale(ex, ey); c.translate(-m.x0, -m.y0); dibuja(); c.restore();
};
const plano = (c: C, m: Mapa, tinta: string, alfa: number) => { c.save(); c.globalAlpha = alfa; c.fillStyle = tinta; c.fill(new Path2D(m.d)); c.restore(); };

export const FONDO_G = "#2a0f1e";
export type TemaMapas = {
  fondo?: (c: C) => void; color: string; caba: string; chaco: string; tinta: string; nota: string; pais: string; paisBase: string; papel: number; // `papel`: cuánto se ve la hoja sin entintar
  cola?: (c: C, x: number, y: number, a: string, b: string, dx: number, largo: number, t: number) => void; segundos?: [string, string]; // los mapas como barriletes
};
const NOCHE: TemaMapas = { color: FONDO_G, caba: "#9fdcff", chaco: "#ffc24d", tinta: "#fff3df", nota: "#f3d9c0", pais: "#b9604a", paisBase: "#6e2f33", papel: 0 };
export type EstadoMapas = {
  caba: number; chaco: number; // cuántas de cien van entintadas
  trazaCA: number; trazaCH: number; verCA: number; verCH: number; // el contorno y la cifra de cada lugar, de 0 a 1
  pregunta: number; titulo: number; pie: number; // los textos, de 0 a 1
  pais: number; dos: number; dentro: number; // el viaje al país y su título
  h?: number; t?: number; tema?: TemaMapas;
};
const Ver: React.FC<{ v: number; children: React.ReactNode }> = ({ v, children }) => (v > 0 ? <div style={{ position: "absolute", inset: 0, opacity: v, transform: `translateY(${(1 - v) * 16}px)` }}>{children}</div> : null);
const Dato: React.FC<{ x: number; y: number; nombre: React.ReactNode; alto: number; n: number; vn: number; vc: number; tinta: string }> = ({ x, y, nombre, alto, n, vn, vc, tinta: TINTA }) => (
  <><Ver v={vn}><Texto x={x} w={400} y={y} t={46} color={TINTA}>{nombre}</Texto></Ver><Ver v={vc}><Texto x={x - 6} w={400} y={y + alto} t={230} color={TINTA}>{n}</Texto><Texto x={x} w={400} y={y + alto + 218} t={46} color={TINTA}>de cada 100<br />la tienen</Texto></Ver></>
);
export const Mapas: React.FC<EstadoMapas> = ({ caba, chaco, trazaCA, trazaCH, verCA, verCH, pregunta, titulo, pie, pais, dos, dentro, h = 0, t = 0, tema: m = NOCHE }) => {
  const { tinta: TINTA, caba: CA, chaco: CH } = m;
  const dibuja = useCallback((c: C) => {
    if (pais > 0) {
      const f = new Path2D(D_PAIS); c.save(); c.globalAlpha = Math.min(1, Math.max(0, (pais - 0.35) / 0.4)); c.fillStyle = m.paisBase; c.fill(f); c.clip(f); c.fillStyle = m.pais;
      for (let y = Y_PAIS + 4; y < Y_PAIS + ALTO_PAIS; y += 15) { const s = random(`p${y}-${h}`) * 9; c.beginPath(); for (let x = 60; x <= 700; x += 10) c.lineTo(x, y + 0.5 * Math.sin(x / 31 + s)); for (let x = 700; x >= 60; x -= 10) c.lineTo(x, y + 9.5 + 0.5 * Math.sin(x / 23 + s * 2)); c.closePath(); c.fill(); }
      c.restore();
    }
    // En papel, cada mapa es un barrilete: la hoja que se transparenta y su cola
    const hoja = (g: Mapa, color: string, traza: number) => { if (m.papel) plano(c, g, color, m.papel * traza); }, cuelga = Math.max(0, 1 - pais * 5);
    if (m.cola && cuelga > 0) { const [b1, b2] = m.segundos!; c.save(); c.globalAlpha = cuelga * trazaCA; m.cola(c, 243, M_CA.y1 - 2, CA, b1, 95, 150, t); c.globalAlpha = cuelga * trazaCH; m.cola(c, 858, M_CH.y1 - 6, CH, b2, 95, 150, t + 1); c.restore(); }
    const lleno = Math.max(0, (pais - 0.5) / 0.5);
    viaja(c, M_CH, cajaCH, pais, () => { if (lleno < 1) hoja(M_CH, CH, trazaCH); if (lleno < 1) graba(c, M_CH, chaco, CH, trazaCH, h); plano(c, M_CH, CH, lleno); });
    if (lleno < 1) viaja(c, M_CA, cajaCA, pais, () => { hoja(M_CA, CA, trazaCA); graba(c, M_CA, caba, CA, trazaCA, h); });
    if (lleno > 0) { c.save(); c.globalAlpha = lleno; c.fillStyle = CA; c.strokeStyle = m.color; c.lineWidth = 5; c.beginPath(); c.arc(...PUNTO_CA, R_CA, 0, 7); c.stroke(); c.fill(); c.restore(); }
  }, [caba, chaco, trazaCA, trazaCH, pais, h, t, m, CA, CH]);
  const sale = 1 - Math.min(1, dos * 2), llega = Math.max(0, (pais - 0.75) / 0.25), y1 = (cajaCH.y0 + cajaCH.y1) / 2, y2 = PUNTO_CA[1];
  const resumen = (y: number, nombre: string, anios: number, n: number) => <><Texto x={626} w={330} y={y} t={46} color={TINTA}>{nombre}</Texto><Texto x={626} w={330} y={y + (nombre.length > 12 ? 100 : 54)} t={40} color={m.nota}>{anios} años<br />{n} de cada 100<br />con cobertura</Texto></>;
  return (
    <AbsoluteFill style={{ backgroundColor: m.color }}>
      {m.fondo ? <Lienzo dibuja={m.fondo} /> : null}
      <Lienzo dibuja={dibuja} />
      <Ver v={pregunta * Math.max(0, 1 - titulo * 2)}><Texto y={258} t={68} color={TINTA}>¿Qué más cambia<br />entre un lugar y el otro?</Texto></Ver>
      <Ver v={Math.max(0, titulo * 2 - 1) * sale}><Texto y={258} t={80} color={TINTA}>La cobertura de salud</Texto></Ver>
      <Dato x={596} y={462} alto={98} nombre={<>Ciudad de<br />Buenos Aires</>} tinta={TINTA} n={CON.caba} vn={trazaCA * sale} vc={verCA * sale} />
      <Dato x={64} y={974} alto={56} nombre="Chaco" tinta={TINTA} n={CON.chaco} vn={trazaCH * sale} vc={verCH * sale} />
      <Ver v={pie * sale}><div style={{ position: "absolute", left: 64, width: 886, top: 1470, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.4, color: m.nota }}><div>Con obra social, prepaga o plan estatal</div><div>Cada línea, {CADA} de cada 100. Mapas a distinta escala</div><div>Fuente: {datos.fuente}</div></div></Ver>
      <Ver v={Math.max(0, dos * 2 - 1)}><Texto y={258} t={65} color={TINTA}>Dos realidades muy distintas</Texto></Ver><Ver v={dentro}><Texto y={328} t={65} color={TINTA}>dentro del mismo país</Texto></Ver>
      <Ver v={llega}><svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}><path d={`M${cajaCH.x1 + 8} ${y1}H612M${PUNTO_CA[0] + 22} ${y2}H612`} stroke={TINTA} strokeWidth={3} fill="none" /></svg>{resumen(y1 - 25, "Chaco", CHACO, CON.chaco)}{resumen(y2 - 25, "Ciudad de Buenos Aires", CABA, CON.caba)}</Ver>
    </AbsoluteFill>
  );
};
const LISTO: EstadoMapas = { caba: CON.caba, chaco: CON.chaco, trazaCA: 1, trazaCH: 1, verCA: 1, verCH: 1, pregunta: 1, titulo: 1, pie: 1, pais: 0, dos: 0, dentro: 0 };
export const GRABADOS: Record<string, React.FC> = {
  "grabado-1": () => <Mapas {...LISTO} caba={0} chaco={0} verCA={0} verCH={0} titulo={0} pie={0} />, "grabado-2": () => <Mapas {...LISTO} />, "grabado-3": () => <Mapas {...LISTO} pais={1} dos={1} dentro={1} />,
};
