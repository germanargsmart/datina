// "Toda una vida" (28 de diciembre de 2026): el autor pidió un gráfico "mucho más lindo", con "personas con barriletes, o desde niños hasta
// adultos y viejos". El eje de los años es un sendero: la misma persona camina, crece y envejece en los dos lugares. En Chaco se detiene a
// los 72 y en la Ciudad de Buenos Aires sigue hasta los 79. Cada huella va en su edad real, y un solo barrilete por lugar le da su color.
import React, { useCallback } from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import datos from "../../datos/esperanza-vida.json";
import { enPoses } from "../../estilo/reloj";
import { Firma, mono } from "../comercio-afiches/materiales";
import { az, CABA, CHACO, Lienzo, MENOS, SI, SIN, T_AMBAR, T_CREMA, Texto } from "./cien-vidas";
import { barrilete } from "./mundos";
import { matas, planta } from "./pastizal";
import { aContraluz } from "./persona";

type C = CanvasRenderingContext2D;
const FC = datos.fin.caba, FH = datos.fin.chaco;
export const TINTA = "#fff3df", CABA_C = "#9fdcff", CHACO_C = "#ffc24d", CUERPO = "#1a0911", FILO = "#ffe3ad";
const X0 = 70, K = 10.3, X = (e: number) => X0 + e * K, H = 232, SUELO = { caba: 868, chaco: 1306 } as const;
export const piso = (y: number, x: number) => y + 7 * Math.sin(x / 120 + y) + 3 * Math.sin(x / 47);
// La fase del paso sale de lo caminado, y el paso de un chico es más corto: así los pies no patinan
const FASE = (() => { const f = [0.6]; for (let i = 1; i <= 850; i++) { const e = i / 10, alto = Math.min(1, 0.4 + e * 0.034), paso = H * alto * 0.5 * (e > 60 ? 0.9 - (e - 60) * 0.018 : 0.95); f.push(f[i - 1] + ((K / 10) * Math.PI) / paso); } return f; })();
const fase = (e: number) => { const i = Math.min(849, Math.floor(e * 10)); return FASE[i] + (FASE[i + 1] - FASE[i]) * (e * 10 - i); };

export const cerro = (c: C, y: number, paradas: readonly (readonly [number, string])[], hasta: number) => {
  const g = c.createLinearGradient(0, y - 12, 0, hasta); paradas.forEach(([p, t]) => g.addColorStop(p, t)); c.fillStyle = g; c.beginPath(); c.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 6) c.lineTo(x, piso(y, x)); c.lineTo(1080, 1920); c.fill();
};
export const lejos = (c: C, y: number, amp: number, color: string, s: number) => { c.fillStyle = color; c.beginPath(); c.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 8) c.lineTo(x, y - amp * (0.5 + 0.5 * Math.sin(x / 190 + s)) - amp * 0.4 * Math.sin(x / 83 + s * 2)); c.lineTo(1080, 1920); c.fill(); };
export const pasto = (c: C, y: number, s: string, colores: string[]) => { for (let x = -20; x < 1100; x += 54) matas(c, x, x + 60, piso(y, x + 27) + 5, 34, 22, colores, `${s}${x}`); };
const fondo = (c: C) => {
  const g = c.createLinearGradient(0, 0, 0, 900); [[0, "#1d0c18"], [0.3, "#4a1626"], [0.55, "#96362f"], [0.78, "#dd7437"], [0.95, "#ffc470"]].forEach(([p, t]) => g.addColorStop(p as number, t as string)); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  lejos(c, 838, 60, "rgba(190,84,52,.45)", 1.1); lejos(c, 856, 34, "rgba(150,58,46,.4)", 3.4);
  cerro(c, SUELO.caba, [[0, "#4b1822"], [0.16, "#6a2327"], [0.45, "#a9442f"], [0.75, "#e58540"], [1, "#ffc873"]], SUELO.chaco + 10);
  lejos(c, SUELO.chaco - 16, 40, "rgba(170,70,48,.38)", 5.2);
  pasto(c, SUELO.caba, "pa", ["#4b1822", "#6a2327", "#8f3a2c", "#d98a4a"]);
  cerro(c, SUELO.chaco, [[0, "#3a121b"], [0.4, "#220b13"], [1, "#16070d"]], 1700);
  pasto(c, SUELO.chaco, "pb", ["#3a121b", "#5a1f22", "#8f3a2c", "#d98a4a"]);
};
export const marco = (c: C) => {
  for (let i = 0; i < 15; i++) planta(c, { x: az(`wx${i}`, 1022, 1160), base: 1930, alto: az(`wh${i}`, 420, 900), tinte: i % 3 ? T_CREMA : T_AMBAR, semilla: `w${i}`, ancho: 40, pelos: 480, pluma: 270, viento: az(`wv${i}`, -80, -20) });
  for (let i = 0; i < 74; i++) planta(c, { x: -30 + i * 15.5, base: 1950, alto: az(`yh${i}`, 110, 230) + (i > 58 ? (i - 58) * 13 : 0), tinte: i % 4 ? T_CREMA : T_AMBAR, semilla: `y${i}`, ancho: 30, pelos: 300, pluma: 160, viento: az(`yv${i}`, -44, -6) });
  matas(c, -40, 1120, 1935, 150, 380, ["#1d090d", "#2c0f12", "#48191a"], "mv");
  const g = c.createLinearGradient(0, 1720, 0, 1920); g.addColorStop(0, "rgba(22,7,13,0)"); g.addColorStop(0.8, "rgba(22,7,13,.9)"); g.addColorStop(1, "#16070d"); c.fillStyle = g; c.fillRect(0, 1720, 1080, 200);
};
type Cometa = (c: C, x: number, y: number, w: number, a: string, b: string, giro: number, s: string, cola: number, t?: number) => void;
/** Lo que cambia de un mundo al otro: el pastizal (el de siempre) o el papel de barrilete (./papel.tsx) */
export type TemaVida = { fondo: (c: C) => void; cuerpo: string; filo: string; previa: string; previaFilo: string; previaAlfa: number; caba: [string, string]; chaco: [string, string]; tinta: string; nota: string; bajaChaco: number; cometa: Cometa };
const PASTIZAL: TemaVida = { fondo, cuerpo: CUERPO, filo: FILO, previa: "#571d25", previaFilo: "#e58f50", previaAlfa: 0.72, caba: [CABA_C, "#ffffff"], chaco: [CHACO_C, "#e2552f"], tinta: TINTA, nota: "#f3d9c0", bajaChaco: 0, cometa: barrilete };
const HUELLAS = [2, 8, 17, 29, 43, 57];
// Una vida: el sendero encendido hasta los años vividos, sus huellas y la persona de hoy con su barrilete
const vida = (c: C, y: number, anios: number, tope: number, [color, colorB]: [string, string], t: number, m: TemaVida) => {
  const e = Math.min(anios, tope), quieta = anios >= tope ? Math.min(1, (anios - tope) / 1.2) : 0, x = X(e);
  c.lineCap = "round";
  for (const [g, al] of [[16, 0.22], [6, 1]] as const) { c.globalAlpha = al; c.strokeStyle = color; c.lineWidth = g; c.beginPath(); for (let q = X0; q <= x; q += 3) c.lineTo(q, piso(y, q) + 3); c.stroke(); } c.globalAlpha = 1;
  HUELLAS.forEach((h) => { const s = Math.min(1, Math.max(0, (e - h - 4) / 5)); if (s > 0) aContraluz(c, X(h), piso(y, X(h)) + 3, { edad: h, fase: fase(h), H }, { cuerpo: m.previa, filo: m.previaFilo, alfa: m.previaAlfa * s }); });
  const alto = H * Math.min(1, 0.42 + e * 0.034), kx = x - 20 - 150 * Math.min(1, e / 30) + 10 * Math.sin(t * 1.3), ky = Math.max(y - 294, y - alto - 78 - 40 * Math.min(1, e / 24)) + 7 * Math.sin(t * 2.1 + 1), yp = piso(y, x) + 3, f = { edad: Math.max(1, e), fase: fase(e), H, brazo: 1, quieta };
  const mano = aContraluz(c, x, yp, f, { cuerpo: m.cuerpo, filo: m.filo, alfa: 0 });
  c.strokeStyle = "rgba(255,243,223,.85)"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(...mano); c.quadraticCurveTo((mano[0] + kx) / 2 + 26, (mano[1] + ky) / 2 + 34, kx, ky + 32); c.stroke();
  m.cometa(c, kx, ky, 74, color, colorB, -0.42 + 0.07 * Math.sin(t * 1.7), color, 96, t);
  aContraluz(c, x, yp, f, { cuerpo: m.cuerpo, filo: m.filo, bufanda: color });
};
const Num: React.FC<{ y: number; n: number; lugar: string; tinta: string }> = ({ y, n, lugar, tinta }) => (
  <><Texto y={y + 62} t={48} w={540} color={tinta}>{lugar}</Texto><Texto x={545} w={362} y={y} t={140} alinea="right" color={tinta}>{n}<span style={{ fontSize: 54 }}> años</span></Texto></>
);
const tope = (v: number, fin: number, n: number) => (v >= fin ? n : Math.floor(v));
/** `anios`: por dónde va la caminata (0 a 82). `resta`: cuánto se ve de la diferencia, de 0 a 1 */
export const Caminata: React.FC<{ anios: number; resta: number; t?: number; sinMarco?: boolean; tema?: TemaVida }> = ({ anios, resta, t = 0, sinMarco, tema: m = PASTIZAL }) => {
  const dibuja = useCallback((c: C) => {
    vida(c, SUELO.caba, anios, FC, m.caba, t, m); vida(c, SUELO.chaco, anios, FH, m.chaco, t + 2, m);
    if (resta > 0) { c.save(); c.globalAlpha = resta; c.strokeStyle = m.tinta; c.lineWidth = 6; c.lineCap = "round"; c.setLineDash([1, 13]); c.beginPath(); for (let q = X(FH) + 12; q <= X(FC); q += 3) c.lineTo(q, piso(SUELO.chaco, q) + 3); c.stroke(); c.setLineDash([]); c.lineWidth = 5; const a = X(FH) + 4, b = X(FC), y = SUELO.chaco + 26; c.beginPath(); c.moveTo(a, y); c.lineTo(a, y + 18); c.lineTo(b, y + 18); c.lineTo(b, y); c.moveTo((a + b) / 2, y + 18); c.lineTo((a + b) / 2, y + 38); c.stroke(); c.restore(); }
  }, [anios, resta, t, m]);
  return (
    <AbsoluteFill><Lienzo dibuja={m.fondo} />
      <Texto y={270} t={54} color={m.tinta}>Cuántos años viviría,<br />en promedio, una persona</Texto>
      <Num y={410} n={tope(anios, FC, CABA)} lugar="Ciudad de Buenos Aires" tinta={m.tinta} /><Num y={868 + m.bajaChaco} n={tope(anios, FH, CHACO)} lugar="Chaco" tinta={m.tinta} />
      <Lienzo dibuja={dibuja} />{sinMarco ? null : <Lienzo dibuja={marco} style={{ filter: "blur(1.4px) brightness(.8)" }} />}
      <div style={{ opacity: resta }}><Texto x={150} w={X(FC) - 150} y={1356} t={92} alinea="right" color={m.tinta}>más de {MENOS} años</Texto></div>
      <div style={{ position: "absolute", left: 64, width: 860, top: 1488, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.4, color: m.nota }}><div>{SI}</div><div>Fuente: INDEC, {datos.fin.periodo}, por jurisdicción de residencia</div></div>
    </AbsoluteFill>
  );
};

// La cobertura (rehecha el 27 de diciembre de 2026: "el de Chaco no se entiende", con las personas salteadas y encimadas). Cien personas por
// lugar en cuatro filas de 25, sin encimarse y las mismas en los dos: las que no tienen van juntas desde la izquierda y se comparan de un vistazo
const FILAS = 4, COLS = 25, PASO = 35, ALTO = 90, FILA = 93;
const grupo = (c: C, y0: number, n: number, color: string, brillo: string) => {
  if (n > 0) { // la luz que dan las encendidas
    const w = (n / FILAS) * PASO, cx = 66 + w / 2, cy = y0 + FILA * 1.05; c.save(); c.translate(cx, cy); c.scale((w / 2 + 130) / 100, 3.1); const g = c.createRadialGradient(0, 0, 0, 0, 0, 100); g.addColorStop(0, brillo); g.addColorStop(0.45, brillo.replace(/[\d.]+\)$/, "0.16)")); g.addColorStop(1, brillo.replace(/[\d.]+\)$/, "0)")); c.fillStyle = g; c.fillRect(-100, -100, 200, 200); c.restore();
  }
  for (let f = 0; f < FILAS; f++) for (let k = 0; k < COLS; k++) {
    const si = k * FILAS + f < n, s = `co${f}-${k}`, edad = [6, 9, 13, 17, 24, 33, 42, 51, 59, 65][Math.floor(az(`${s}e`, 0, 10))];
    aContraluz(c, 82 + k * PASO, y0 + f * FILA, { edad, fase: az(`${s}f`, 0, 6.3), H: ALTO * az(`${s}h`, 0.95, 1.03), quieta: az(`${s}q`, 0.5, 0.95) }, si ? { cuerpo: color, filo: "#fffaf0", grueso: 1.5 } : { cuerpo: "#6a2c33", filo: "#9c4a42", grueso: 1.3 });
  }
};
const Y_CH = 668, Y_CA = 1190;
const fondoCob = (c: C) => {
  const g = c.createLinearGradient(0, 0, 0, 1920); [[0, "#1d0c18"], [0.12, "#43142a"], [0.2, "#7c2a2d"], [0.265, "#c05c34"], [0.31, "#f0a052"]].forEach(([p, t]) => g.addColorStop(p as number, t as string)); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  lejos(c, Y_CH - 104, 34, "rgba(150,58,46,.5)", 2.2);
  cerro(c, Y_CH - 96, [[0, "#401521"], [0.5, "#33101b"], [0.78, "#5a1f28"], [1, "#a8472f"]], Y_CA - 96); pasto(c, Y_CH - 96, "ca", ["#401521", "#6a2327", "#8f3a2c", "#d98a4a"]);
  cerro(c, Y_CA - 96, [[0, "#35111c"], [0.5, "#260c15"], [1, "#16070d"]], 1640); pasto(c, Y_CA - 96, "cb", ["#35111c", "#5a1f22", "#8f3a2c", "#d98a4a"]);
};
/** `chaco` y `caba`: cuántas personas van encendidas. `verChaco` y `verCaba`: cuánto se ve de cada cifra, de 0 a 1 (nunca un 0 en pantalla antes de que la voz la diga) */
export const Cobertura: React.FC<{ chaco: number; caba: number; verChaco?: number; verCaba?: number }> = ({ chaco, caba, verChaco = 1, verCaba = 1 }) => {
  const dibuja = useCallback((c: C) => { grupo(c, Y_CH, chaco, CHACO_C, "rgba(255,170,60,0.34)"); grupo(c, Y_CA, caba, CABA_C, "rgba(120,195,255,0.3)"); }, [chaco, caba]);
  return (
    <AbsoluteFill><Lienzo dibuja={fondoCob} /><Lienzo dibuja={marco} style={{ filter: "blur(1.4px) brightness(.8)" }} /><Lienzo dibuja={dibuja} />
      <Texto y={252} t={54} color={TINTA}>No tienen obra social,<br />prepaga ni plan estatal</Texto>
      {([[chaco, "en Chaco", Y_CH - 268, verChaco], [caba, "en la Ciudad de Buenos Aires", Y_CA - 268, verCaba]] as const).map(([n, l, y, o]) => <div key={l} style={{ position: "absolute", left: 0, top: y, opacity: o }}><Texto y={0} t={150} w={200} color={TINTA}>{n}</Texto><Texto x={262} y={32} t={46} w={680} color={TINTA}>de cada 100 personas<br />{l}</Texto></div>)}
      <div style={{ position: "absolute", left: 64, width: 860, top: 1492, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.4, color: "#f3d9c0" }}><div>Estos datos no muestran la causa</div><div>Fuente: {datos.fuentes.cobertura}</div></div>
    </AbsoluteFill>
  );
};
const CobFija: React.FC = () => <Cobertura chaco={SIN.chaco} caba={SIN.caba} />;
/** En movimiento: cada lugar se enciende entre los dos momentos que da la voz */
export const ClipCobertura: React.FC<{ desde: number; ch: [number, number]; ca: [number, number]; fin: number }> = ({ desde, ch, ca }) => {
  const { fps } = useVideoConfig(), t = enPoses(useCurrentFrame(), fps) / fps;
  const va = ([a, b]: [number, number], n: number) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return Math.round(n * (1 - (1 - u) ** 2)); }, ver = (a: number) => Math.min(1, Math.max(0, (t - a - 0.08) / 0.25));
  return <AbsoluteFill><Cobertura chaco={va(ch, SIN.chaco)} caba={va(ca, SIN.caba)} verChaco={ver(ch[0])} verCaba={ver(ca[0])} /><Firma color={TINTA} sinSol /><Html5Audio src={staticFile("voz/esperanza-vida-40s-grave-final.wav")} trimBefore={Math.round(desde * 30)} /></AbsoluteFill>;
};
const en = (anios: number, resta: number): React.FC => () => <Caminata anios={anios} resta={resta} t={anios / 7} />;
export const VIDAS: Record<string, React.FC> = { "vida-1": en(9, 0), "vida-2": en(38, 0), "vida-3": en(82, 1), "vida-4": CobFija };

/** La caminata en movimiento, a 12 poses por segundo. `llega`: el segundo en que se dicen los 79 años. `resta`: cuando aparece la diferencia */
export const Clip: React.FC<{ llega: number; resta: number }> = ({ llega, resta }) => {
  const { fps } = useVideoConfig(), t = enPoses(useCurrentFrame(), fps) / fps, u = Math.min(1, Math.max(0, (t - 0.3) / (llega - 0.3)));
  const s = u < 0.12 ? (u * u) / 0.24 : u - 0.06, p = Math.min(1, s / 0.94); // arranca despacio y camina parejo
  const r = Math.min(1, Math.max(0, (t - resta) / 0.4));
  return <Caminata anios={p * FC + (u >= 1 ? Math.min(2.5, (t - llega) * 5) : 0)} resta={1 - (1 - r) ** 3} t={t} />;
};
/** El fragmento de prueba con la voz: de "Si la mortalidad..." a "En Chaco, 72." */
export const ClipConVoz: React.FC<{ desde: number; llega: number; resta: number }> = ({ desde, ...p }) => <AbsoluteFill><Clip {...p} /><Firma color={TINTA} sinSol /><Html5Audio src={staticFile("voz/esperanza-vida-40s-grave-final.wav")} trimBefore={Math.round(desde * 30)} /></AbsoluteFill>;
