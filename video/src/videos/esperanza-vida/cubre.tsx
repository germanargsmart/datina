// La cobertura de salud, contada en positivo y sin personas (27 de diciembre de 2026): el autor pidió "los que tienen cobertura" y "tres
// opciones creativas y distintas". Las tres salen de la palabra, algo que cubre, y cada una mide de otra forma: el paraguas por su ángulo,
// la manta por su largo y el mapa por su superficie.
import React from "react";
import { AbsoluteFill } from "remotion";
import datos from "../../datos/cobertura-salud.json";
import { mono } from "../comercio-afiches/materiales";
import { az, Lienzo, Texto } from "./cien-vidas";
import { CABA_C, cerro, CHACO_C, lejos, marco, pasto, piso, TINTA } from "./vida";

type C = CanvasRenderingContext2D;
type P = [number, number];
const { caba: PCA, chaco: PCH } = datos.con, r0 = (v: number) => Math.floor(v + 0.5), NCA = r0(PCA), NCH = r0(PCH);
const pinta = (c: C, paradas: readonly (readonly [number, string])[]) => { const g = c.createLinearGradient(0, 0, 0, 1920); paradas.forEach(([p, t]) => g.addColorStop(p, t)); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); };
const Titulo: React.FC = () => <Texto y={262} t={68} color={TINTA}>Tienen cobertura de salud</Texto>;
const Pie: React.FC<{ nota?: string }> = ({ nota }) => (
  <div style={{ position: "absolute", left: 64, width: 880, top: 1476, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.4, color: "#f3d9c0" }}><div>Con obra social, prepaga o plan estatal</div><div>Fuente: {datos.fuente}</div>{nota ? <div>{nota}</div> : null}</div>
);

// 1. El paraguas visto desde arriba: la tela da la vuelta hasta donde llega la cobertura y en el resto quedan las varillas
const VAR = 16, INI = -Math.PI / 2, TAU = Math.PI * 2;
const borde = (c: C, R: number) => { for (let k = 0; k < VAR; k++) { const a = INI + (k * TAU) / VAR, b = a + TAU / VAR, m = (a + b) / 2; if (!k) c.moveTo(Math.cos(a) * R, Math.sin(a) * R); c.quadraticCurveTo(Math.cos(m) * R * 0.925, Math.sin(m) * R * 0.925, Math.cos(b) * R, Math.sin(b) * R); } c.closePath(); };
const paraguas = (c: C, cx: number, cy: number, R: number, parte: number, [luz, medio, sombra]: readonly [string, string, string], s: string) => {
  const fin = INI + TAU * parte, cunia = (r: number) => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, INI, fin); c.closePath(); };
  c.save(); c.translate(cx, cy);
  c.save(); c.translate(20, 30); c.filter = "blur(16px)"; cunia(R * 0.98); c.fillStyle = "rgba(8,2,6,.75)"; c.fill(); c.restore();
  // las varillas, enteras: se ven donde no hay tela
  for (let k = 0; k < VAR; k++) { const a = INI + (k * TAU) / VAR, [x, y] = [Math.cos(a), Math.sin(a)]; for (const [g, col, d] of [[7, "rgba(8,2,6,.55)", 5], [5, "#8d7f86", 0], [1.8, "#f4e9e2", -1]] as const) { c.strokeStyle = col; c.lineWidth = g; c.beginPath(); c.moveTo(x * 10 + d, y * 10 + d); c.lineTo(x * R + d, y * R + d); c.stroke(); } c.fillStyle = "#f4e9e2"; c.beginPath(); c.arc(x * R, y * R, 5.5, 0, TAU); c.fill(); }
  c.strokeStyle = "rgba(244,233,226,.45)"; c.lineWidth = 2; c.setLineDash([3, 9]); c.beginPath(); borde(c, R); c.stroke(); c.setLineDash([]);
  c.save(); cunia(R * 1.1); c.clip(); c.beginPath(); borde(c, R); c.clip();
  const g = c.createConicGradient(INI, 0, 0); for (let k = 0; k < VAR; k++) { g.addColorStop(k / VAR, sombra); g.addColorStop((k + 0.28) / VAR, medio); g.addColorStop((k + 0.55) / VAR, luz); g.addColorStop((k + 0.97) / VAR, medio); } c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R);
  c.globalAlpha = 0.85; c.strokeStyle = "#fff8ec"; c.lineWidth = 15; c.beginPath(); c.save(); c.scale(0.845, 0.845); borde(c, R); c.restore(); c.stroke(); c.globalAlpha = 1;
  const v = c.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.05); v.addColorStop(0, "rgba(255,255,255,.34)"); v.addColorStop(0.5, "rgba(255,255,255,0)"); v.addColorStop(1, "rgba(30,6,18,.5)"); c.fillStyle = v; c.fillRect(-R, -R, 2 * R, 2 * R);
  for (let k = 0; k < VAR; k++) { const a = INI + (k * TAU) / VAR; c.strokeStyle = "rgba(30,6,18,.4)"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.stroke(); }
  for (let i = 0; i < 150; i++) { const a = az(`${s}a${i}`, 0, TAU), d = R * Math.sqrt(az(`${s}d${i}`, 0.03, 0.86)), t = az(`${s}t${i}`, 1.6, 5), [x, y] = [Math.cos(a) * d, Math.sin(a) * d]; c.fillStyle = "rgba(30,6,18,.28)"; c.beginPath(); c.arc(x + 1.5, y + 2, t, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.arc(x, y, t, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - t * 0.3, y - t * 0.35, t * 0.34, 0, TAU); c.fill(); }
  c.restore();
  for (const a of [INI, fin]) { c.strokeStyle = "#fff8ec"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95); c.stroke(); }
  for (const [r, col] of [[17, "#3a1d26"], [13, "#c9b9b4"], [6, "#fff8ec"]] as const) { c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }
  c.restore();
};
const lluvia = (c: C) => {
  pinta(c, [[0, "#1a0b17"], [0.35, "#3b1526"], [0.65, "#4a1b28"], [1, "#160810"]]);
  for (const [x, y, r, col] of [[820, 420, 520, "rgba(240,134,60,.30)"], [180, 1500, 600, "rgba(200,80,60,.20)"]] as const) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
  for (let i = 0; i < 170; i++) { const x = az(`lx${i}`, -20, 1100), y = az(`ly${i}`, -20, 1940), t = az(`lt${i}`, 3, 26), o = 0.24 * (1 - t / 30) + 0.03; c.strokeStyle = `rgba(255,214,186,${o})`; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, t, 0, TAU); c.stroke(); if (t < 9) { c.fillStyle = `rgba(255,232,214,${o * 1.6})`; c.beginPath(); c.arc(x, y, 1.8, 0, TAU); c.fill(); } }
  for (let i = 0; i < 210; i++) { const x = az(`sx${i}`, 0, 1080), y = az(`sy${i}`, 0, 1920), l = az(`sl${i}`, 0.04, 0.12), [dx, dy] = [(540 - x) * l, (960 - y) * l]; const g = c.createLinearGradient(x, y, x + dx, y + dy); g.addColorStop(0, "rgba(255,240,226,0)"); g.addColorStop(1, "rgba(255,240,226,.38)"); c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx, y + dy); c.stroke(); }
};
const dParaguas = (c: C) => { lluvia(c); for (const [y, h] of [[236, 110], [1462, 120]] as const) { const g = c.createLinearGradient(0, y - 30, 0, y + h + 30); g.addColorStop(0, "rgba(40,14,28,0)"); g.addColorStop(0.3, "rgba(40,14,28,.8)"); g.addColorStop(0.7, "rgba(40,14,28,.8)"); g.addColorStop(1, "rgba(40,14,28,0)"); c.fillStyle = g; c.fillRect(0, y - 30, 1080, h + 60); } paraguas(c, 306, 626, 236, PCA / 100, ["#cfefff", CABA_C, "#4f94bd"], "pa"); paraguas(c, 306, 1168, 236, PCH / 100, ["#ffdf97", CHACO_C, "#c67a22"], "ph"); };
const Costado: React.FC<{ n: number; x: number; y: number; children: React.ReactNode }> = ({ n, x, y, children }) => <><Texto x={x} w={380} y={y} t={236} color={TINTA}>{n}</Texto><Texto x={x + 4} w={380} y={y + 228} t={44} color={TINTA}>de cada 100<br />{children}</Texto></>;
const Paraguas: React.FC = () => <AbsoluteFill><Lienzo dibuja={dParaguas} /><Titulo /><Costado n={NCA} x={592} y={436}>en la Ciudad<br />de Buenos Aires</Costado><Costado n={NCH} x={592} y={1000}>en Chaco</Costado><Pie /></AbsoluteFill>;

// 2. La manta: un tejido de lana que cubre la tierra a lo largo. Un rombo cada diez personas de cien
const X0 = 70, U = 8.6, Y1 = 716, Y2 = 1206, ALTO = 196;
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const manta = (c: C, y: number, parte: number, [a, b, d]: readonly [string, string, string], s: string) => {
  const largo = U * parte, [A, B, D, W] = [a, b, d, "#fff3df"].map(hex), px = 3, py = 4, n = Math.round(ALTO / py);
  const pliegue = (x: number) => Math.sin(x / 21 + 1.7 * Math.sin(x / 83 + (s === "ma" ? 0 : 2))), arriba = (x: number) => piso(y, x) - 9, caida = (x: number) => ALTO + 9 * pliegue(x) + 6 * Math.sin(x / 140);
  c.save(); c.filter = "blur(12px)"; c.fillStyle = "rgba(6,1,4,.7)"; c.beginPath(); c.moveTo(X0 + 8, arriba(X0) + 30); for (let q = 0; q <= largo; q += 6) c.lineTo(X0 + q + 10, arriba(X0 + q) + caida(X0 + q) + 24); c.lineTo(X0 + largo + 12, arriba(X0 + largo) + 30); c.fill(); c.restore();
  for (let q = 0; q < largo; q += px) {
    const x = X0 + q, h = caida(x), t = arriba(x), pl = pliegue(x), w = Math.min(px, largo - q) + 0.6;
    for (let j = 0; j < n; j++) {
      const v = (j + 0.5) / n, u = (q / U) % 10, dv = Math.abs(v - 0.5) * 2, du = Math.abs(u - 5) / 5, rombo = dv / 0.46 + du;
      let col = v < 0.05 || v > 0.95 ? D : v < 0.1 || v > 0.9 ? W : v < 0.17 || v > 0.83 ? B : v < 0.2 || v > 0.8 ? W : v < 0.245 || v > 0.755 ? D : A;
      if (col === A && dv < 0.5) col = rombo < 0.3 ? W : rombo < 0.56 ? D : rombo < 0.74 ? W : rombo < 0.98 ? B : A;
      const tejido = 0.93 + 0.07 * (((q / px + j) % 2) * 2 - 1) + az(`${s}${q}-${j}`, -0.05, 0.05), luz = (0.8 + 0.24 * pl) * (v < 0.07 ? 1.18 : 1 - 0.16 * v) * tejido * Math.min(1, 0.7 + (largo - q) / 40, 0.75 + q / 40);
      c.fillStyle = `rgb(${col.map((k) => Math.min(255, k * luz)).join(",")})`; c.fillRect(x, t + v * h - (h / n) / 2, w, h / n + 0.8);
    }
    if (Math.round(q / px) % 3 === 0) { c.strokeStyle = `rgb(${W.map((k) => k * (0.72 + 0.2 * pl)).join(",")})`; c.lineWidth = 3.4; c.lineCap = "round"; c.beginPath(); c.moveTo(x + 3, t + h - 1); c.quadraticCurveTo(x + 3 + az(`${s}f${q}`, -4, 4), t + h + 12, x + 3 + az(`${s}g${q}`, -5, 5), t + h + az(`${s}h${q}`, 20, 27)); c.stroke(); }
  }
  // hasta dónde tendría que llegar para cubrir a las cien
  c.strokeStyle = "rgba(255,243,223,.75)"; c.lineWidth = 3; c.lineCap = "round"; c.setLineDash([2, 11]); c.beginPath(); const x1 = X0 + largo + 10, x2 = X0 + U * 100;
  c.moveTo(x1, arriba(x1)); for (let q = x1; q <= x2; q += 4) c.lineTo(q, arriba(q)); for (let q = x2; q >= x1; q -= 4) c.lineTo(q, arriba(q) + ALTO); c.stroke(); c.setLineDash([]);
};
const fManta = (c: C) => {
  pinta(c, [[0, "#1d0c18"], [0.13, "#4a1626"], [0.23, "#96362f"], [0.31, "#dd7437"], [0.37, "#ffc470"]]);
  lejos(c, Y1 - 24, 46, "rgba(170,70,48,.45)", 1.1); cerro(c, Y1, [[0, "#4b1822"], [0.45, "#3a121d"], [0.62, "#6a2327"], [0.82, "#c05c34"], [1, "#f0a052"]], Y2 + 6); pasto(c, Y1, "na", ["#4b1822", "#6a2327", "#8f3a2c", "#d98a4a"]);
  lejos(c, Y2 - 20, 34, "rgba(150,58,46,.42)", 4.2); cerro(c, Y2, [[0, "#3a121b"], [0.5, "#220b13"], [1, "#16070d"]], 1700); pasto(c, Y2, "nb", ["#3a121b", "#5a1f22", "#8f3a2c", "#d98a4a"]);
};
const dManta = (c: C) => { manta(c, Y1, PCA, ["#6fb9e6", "#2f7fb5", "#8a2436"], "ma"); manta(c, Y2, PCH, ["#f5b23c", "#c9541f", "#7a1f2c"], "mh"); };
const Linea: React.FC<{ n: number; y: number; children: React.ReactNode }> = ({ n, y, children }) => <><Texto y={y} t={190} w={260} color={TINTA}>{n}</Texto><Texto x={300} y={y + 56} t={48} w={640} color={TINTA}>de cada 100<br />{children}</Texto></>;
const Manta: React.FC = () => <AbsoluteFill><Lienzo dibuja={fManta} /><Lienzo dibuja={marco} style={{ filter: "blur(1.4px) brightness(.8)" }} /><Lienzo dibuja={dManta} /><Titulo /><Linea n={NCA} y={478}>en la Ciudad de Buenos Aires</Linea><Linea n={NCH} y={968}>en Chaco</Linea><Pie /></AbsoluteFill>;

// 3. El mapa: cada lugar es una placa de tierra que se llena de luz. La superficie iluminada es la parte que tiene cobertura
const escala = (pts: number[][], x: number, y: number, w: number, h: number): P[] => {
  const k = Math.cos((pts[0][1] * Math.PI) / 180), q = pts.map(([a, b]) => [a * k, -b]), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], e = Math.min(w / (x1 - x0), h / (y1 - y0));
  return q.map(([a, b]) => [x + (w - (x1 - x0) * e) / 2 + (a - x0) * e, y + (h - (y1 - y0) * e) / 2 + (b - y0) * e]);
};
const ola = (x: number) => 9 * Math.sin(x / 34) + 5 * Math.sin(x / 15 + 1);
const placa = (c: C, pts: P[], parte: number, [luz, medio, hondo]: readonly [string, string, string], halo: string) => {
  const f = new Path2D(`M${pts.map((p) => p.join(",")).join("L")}Z`), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const dentro: number[] = []; for (let x = x0; x <= x1; x += 3) for (let y = y0; y <= y1; y += 3) if (c.isPointInPath(f, x, y)) dentro.push(y - ola(x));
  const nivel = dentro.sort((a, b) => b - a)[Math.floor(dentro.length * parte)]; // el nivel que deja debajo justo esa parte de la superficie
  c.save(); c.translate(26, 58); c.filter = "blur(24px)"; c.fillStyle = "rgba(5,1,4,.8)"; c.fill(f); c.restore();
  c.save(); c.shadowColor = halo; c.shadowBlur = 70; c.fillStyle = hondo; c.fill(f); c.restore();
  for (let k = 30; k > 0; k--) { c.save(); c.translate(0, k); c.fillStyle = k > 26 ? "#1a0810" : k % 7 < 2 ? "#5a2329" : "#431820"; c.fill(f); c.restore(); }
  c.save(); c.clip(f);
  const t = c.createLinearGradient(0, y0, 0, y1); t.addColorStop(0, "#7a3233"); t.addColorStop(1, "#4a1a24"); c.fillStyle = t; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? "rgba(255,200,160,.10)" : "rgba(20,4,10,.18)"; c.beginPath(); c.arc(az(`tx${i}${x0}`, x0, x1), az(`ty${i}${x0}`, y0, y1), az(`tr${i}`, 1, 3.4), 0, TAU); c.fill(); }
  const agua = (dy: number) => { c.beginPath(); c.moveTo(x0 - 5, y1 + 5); for (let x = x0 - 5; x <= x1 + 5; x += 4) c.lineTo(x, nivel + ola(x) + dy); c.lineTo(x1 + 5, y1 + 5); c.closePath(); };
  const g = c.createLinearGradient(0, nivel, 0, y1); g.addColorStop(0, luz); g.addColorStop(0.35, medio); g.addColorStop(1, hondo); agua(0); c.fillStyle = g; c.fill();
  c.save(); agua(0); c.clip(); for (let k = 1; k < 9; k++) { c.strokeStyle = `rgba(255,255,255,${0.3 - k * 0.028})`; c.lineWidth = 2.4; c.beginPath(); for (let x = x0; x <= x1; x += 5) c.lineTo(x, nivel + k * 42 + ola(x + k * 47) * 1.1); c.stroke(); } c.restore();
  c.strokeStyle = "#ffffff"; c.lineWidth = 5; c.beginPath(); for (let x = x0; x <= x1; x += 4) c.lineTo(x, nivel + ola(x)); c.stroke();
  c.lineWidth = 9; c.strokeStyle = "rgba(255,255,255,.28)"; c.stroke(f); c.restore();
  c.strokeStyle = "rgba(255,243,223,.9)"; c.lineWidth = 2.5; c.lineJoin = "round"; c.stroke(f);
};
const M_CA = escala(datos.contorno.caba, 70, 400, 470, 440), M_CH = escala(datos.contorno.chaco, 440, 920, 490, 470);
const dMapa = (c: C) => {
  pinta(c, [[0, "#1d0c18"], [0.3, "#4a1828"], [0.6, "#5c2029"], [0.85, "#260c15"], [1, "#16070d"]]);
  for (const [x, y, col] of [[300, 620, "rgba(120,190,240,.20)"], [690, 1160, "rgba(255,160,60,.22)"]] as const) { const g = c.createRadialGradient(x, y, 0, x, y, 480); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
  placa(c, M_CA, PCA / 100, ["#e4f6ff", CABA_C, "#3b86b4"], "rgba(130,200,255,.55)"); placa(c, M_CH, PCH / 100, ["#fff0c4", CHACO_C, "#cf7a20"], "rgba(255,170,70,.5)");
};
const Mapa: React.FC = () => <AbsoluteFill><Lienzo dibuja={dMapa} /><Titulo /><Costado n={NCA} x={592} y={436}>en la Ciudad<br />de Buenos Aires</Costado><Costado n={NCH} x={64} y={1000}>en Chaco</Costado><Pie nota="Los mapas no están a la misma escala" /></AbsoluteFill>;

export const CUBRE: Record<string, React.FC> = { "cubre-1": Paraguas, "cubre-2": Manta, "cubre-3": Mapa };
