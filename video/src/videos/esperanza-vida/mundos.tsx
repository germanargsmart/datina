// Cuatro mundos más para las cien vidas (27 de diciembre de 2026): el autor aprobó el pastizal ("me gusta") y pidió otras
// propuestas, "quizás una más vinculada al cielo". En todos, una pieza es una persona y su largo o su altura, los años.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import datos from "../../datos/esperanza-vida.json";
import vidas from "../../datos/cien-vidas.json";
import { Capa, mono, textura } from "../comercio-afiches/materiales";
import { az, CABA, CHACO, Lienzo, MENOS, mezclar, SI, Texto } from "./cien-vidas";

type C = CanvasRenderingContext2D;
const PAIS = mezclar(vidas.pais.cien, "orden"), N100 = Array.from({ length: 100 }, (_, i) => i);
const NOTA = `Cien personas nacidas en cada lugar. ${SI}`, FUENTE = `INDEC, ${datos.fin.periodo}, por jurisdicción de residencia`;
const Pie: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ position: "absolute", left: 64, width: 846, bottom: 326, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.4, color }}><div>{NOTA}</div><div>Fuente: {FUENTE}</div></div>
);
export const Gancho: React.FC<{ color: string }> = ({ color }) => <><Texto y={290} t={92} color={color}>El lugar donde nacés<br />puede definir</Texto><Texto y={492} t={196} w={940} color={color}>cuántos<br />años vivís</Texto></>;
const Cifras: React.FC<{ caba: string; chaco: string }> = ({ caba, chaco }) => (
  <><Texto y={246} t={210} color={caba}>{CABA}<span style={{ fontSize: 70 }}> años</span></Texto><Texto y={456} t={48} color={caba}>Ciudad de Buenos Aires</Texto>
    <Texto x={620} y={246} w={400} t={210} color={chaco}>{CHACO}<span style={{ fontSize: 70 }}> años</span></Texto><Texto x={620} y={456} w={300} t={48} color={chaco}>Chaco</Texto></>
);
const Mas: React.FC<{ x: number; y: number; color: string; d?: string }> = ({ x, y, color, d }) => (
  <>{d ? <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}><path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" /></svg> : null}<Texto x={x} y={y} w={280} t={68} alinea="right" color={color}>más de<br />{MENOS} años</Texto></>
);

// ─── A. Cien barriletes ─────────────────────────────────────────────────────────────────────────────────────────
export const Nubes: React.FC<{ opacidad: number }> = ({ opacidad }) => (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <filter id="nubes" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0016 0.0046" numOctaves={7} seed={11} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.9 0 0 0 -1.42" /></filter>
      <rect width={1080} height={1920} filter="url(#nubes)" opacity={opacidad} />
    </svg>
);
export const Dia: React.FC<{ nubes?: number; children: React.ReactNode }> = ({ nubes = 0.5, children }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #1260a0 0, #2580c0 640px, #74b9e4 1250px, #dff0f4 1660px)" }}>
    <Nubes opacidad={nubes} />
    {children}
  </AbsoluteFill>
);
export const barrilete = (c: C, x: number, y: number, w: number, a: string, b: string, giro: number, s: string, cola: number) => {
  c.save(); c.translate(x, y); c.rotate(giro);
  const h = w * 1.32; // la punta de arriba está en (0, 0): ahí se leen los años
  if (cola > 0) {
  c.strokeStyle = b; c.lineWidth = Math.max(1, w * 0.05); c.beginPath(); c.moveTo(0, h);
  for (let i = 1; i <= 14; i++) c.lineTo(Math.sin(i * 0.9 + random(s) * 6) * w * 0.11, h + (cola * i) / 14); c.stroke();
  for (let i = 3; i <= 13; i += 3) { const yy = h + (cola * i) / 14, xx = Math.sin(i * 0.9 + random(s) * 6) * w * 0.11, q = w * 0.14; c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx - q, yy - q * 0.7); c.lineTo(xx - q, yy + q * 0.7); c.closePath(); c.moveTo(xx, yy); c.lineTo(xx + q, yy - q * 0.7); c.lineTo(xx + q, yy + q * 0.7); c.closePath(); c.fill(); }
  }
  const P = [[0, 0], [w / 2, h * 0.36], [0, h], [-w / 2, h * 0.36]] as const, m = [0, h * 0.36] as const;
  c.shadowColor = "rgba(8,40,70,.35)"; c.shadowBlur = w * 0.14; c.shadowOffsetY = w * 0.08; c.fillStyle = a; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); c.shadowColor = "transparent";
  [[0, 1, b, 1], [1, 2, a, 1], [2, 3, b, 1], [3, 0, a, 1], [1, 2, "#00203a", 0.1], [2, 3, "#00203a", 0.18], [3, 0, "#ffffff", 0.2]].forEach(([i, j, col, al]) => { c.globalAlpha = al as number; c.fillStyle = col as string; c.beginPath(); c.moveTo(m[0], m[1]); const p = P[i as number], q = P[j as number]; c.lineTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.closePath(); c.fill(); });
  c.globalAlpha = 0.45; c.strokeStyle = "#5a3a1c"; c.lineWidth = Math.max(0.6, w * 0.025); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, h); c.moveTo(-w / 2, h * 0.36); c.lineTo(w / 2, h * 0.36); c.stroke();
  c.restore();
};
export const PAPEL: [string, string][] = [["#ffffff", "#f6b40e"], ["#f6b40e", "#e2552f"], ["#e2552f", "#ffffff"], ["#ffe9b0", "#d9364a"], ["#ffffff", "#0f8f86"], ["#f6b40e", "#ffffff"]];
export const loma = (c: C, y: number, col: string, amp: number, f: number) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 12) c.lineTo(x, y - amp * Math.sin(x / f + 0.6) - amp * 0.4 * Math.sin(x / (f * 0.37))); c.lineTo(1080, 1920); c.fill(); };
const dBarriletes = (c: C) => {
  const X = 520, B = 1745, K = 8.2;
  const p = PAIS.map((v, i) => ({ v, i, x: 50 + ((i * 61.8034) % 100) * 9.8 + az(`bx${i}`, -12, 12), y: B - v * K }));
  p.forEach(({ v, x, y, i }) => { if (v < 3) return; c.strokeStyle = "rgba(255,255,255,.72)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(X, B); c.quadraticCurveTo(X + (x - X) * az(`bc${i}`, 0.55, 0.8), B - (B - y) * 0.28, x, y + 22); c.stroke(); });
  p.sort((a, b) => b.y - a.y).forEach(({ v, x, y, i }) => { if (v >= 3) barrilete(c, x, y, az(`bw${i}`, 48, 70), ...PAPEL[i % 6], az(`bg${i}`, -0.32, 0.32), `b${i}`, az(`bk${i}`, 60, 110)); });
  loma(c, 1735, "#3f7d4a", 12, 210); loma(c, 1800, "#2c6040", 16, 150);
};
const BA = 1430, KA = 8.1, xA = (i: number) => 74 + (99 - i) * 8.35;
const regla = (color: string, linea: string, y0: number, k: number) => (c: C) => { c.font = `500 24px ${mono}`; c.fillStyle = color; c.strokeStyle = linea; c.lineWidth = 2; for (const e of [20, 40, 60, 80, 100]) { const y = y0 + e * k; c.beginPath(); c.moveTo(64, y); c.lineTo(925, y); c.stroke(); c.fillText(`${e}`, 936, y + 8); } };
const reglaA = regla("#0b3a5c", "rgba(255,255,255,.4)", BA, -KA);
const dFilaA = (c: C) => {
  for (const [cual, a, b] of [["caba", "#ffffff", "#d7ecfa"], ["chaco", "#ffd04a", "#e2552f"]] as const) {
    vidas[cual].cien.forEach((v, i) => { c.strokeStyle = cual === "caba" ? "rgba(255,255,255,.5)" : "rgba(246,180,14,.65)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(xA(i), BA); c.lineTo(xA(i), BA - v * KA + 20); c.stroke(); });
    N100.forEach((i) => barrilete(c, xA(i), BA - vidas[cual].cien[i] * KA, 32, a, b, az(`gi${cual}${i}`, -0.12, 0.12), `${cual}${i}`, 40));
  }
  loma(c, 1432, "#3f7d4a", 5, 210); loma(c, 1456, "#2c6040", 6, 150);
};
export const BarriletesA: React.FC = () => <Dia><Gancho color="#ffffff" /><Lienzo dibuja={dBarriletes} /></Dia>;
export const BarriletesB: React.FC = () => <Dia nubes={0.22}><Cifras caba="#ffffff" chaco="#ffd04a" /><Lienzo dibuja={reglaA} /><Lienzo dibuja={dFilaA} /><Mas x={640} y={612} color="#ffffff" d="M744 762C742 806 726 822 698 836" /><Pie color="#eaf5e6" /></Dia>;

// ─── B. Cien estrellas ──────────────────────────────────────────────────────────────────────────────────────────
const Noche: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: "linear-gradient(180deg, #050709 0, #0a1416 700px, #12302f 1350px, #2f5a4c 1700px, #8a8a58 1840px)" }}>{children}</AbsoluteFill>;
const VUELTA = 3.05; // grados por año: cien años no llegan a dar la vuelta entera
const estela = (c: C, x: number, y: number, r: number, a0: number, anios: number, color: string, w: number, brillo = 1) => {
  const a1 = a0 + (anios * VUELTA * Math.PI) / 180;
  c.lineCap = "round"; c.strokeStyle = color;
  for (const [g, al] of [[w * 3.4, 0.1], [w, 0.92]] as const) { c.globalAlpha = al * brillo; c.lineWidth = g; c.beginPath(); c.arc(x, y, r, a0, a1); c.stroke(); }
  c.globalAlpha = brillo; c.fillStyle = "#ffffff"; c.beginPath(); c.arc(x + r * Math.cos(a1), y + r * Math.sin(a1), w * 0.85, 0, 7); c.fill(); c.globalAlpha = 1;
};
const TONOS = ["#ffffff", "#bfe3ff", "#ffe2a8", "#ffc46b", "#9fd0f5", "#ffd9c2"];
const dEstrellas = (c: C) => {
  for (let i = 0; i < 260; i++) { c.globalAlpha = az(`za${i}`, 0.15, 0.7); c.fillStyle = "#fff"; c.beginPath(); c.arc(az(`zx${i}`, 0, 1080), az(`zy${i}`, 0, 1650), az(`zr${i}`, 0.5, 1.5), 0, 7); c.fill(); } c.globalAlpha = 1;
  PAIS.forEach((v, i) => estela(c, 540, 1330, 34 + i * 8.6, az(`ea${i}`, 0, 6.28), v, TONOS[Math.floor(random(`et${i}`) * 6)], az(`ew${i}`, 1.6, 3.6), az(`eb${i}`, 0.55, 1)));
};
// La casa con la luz prendida: el lugar donde nacés
const dCasa = (c: C) => {
  loma(c, 1690, "#060d0c", 16, 260);
  c.fillStyle = "#060d0c"; c.fillRect(690, 1632, 96, 70); c.beginPath(); c.moveTo(676, 1636); c.lineTo(738, 1590); c.lineTo(800, 1636); c.fill(); c.fillRect(762, 1586, 13, 36);
  const g = c.createRadialGradient(722, 1662, 2, 722, 1662, 90); g.addColorStop(0, "rgba(255,190,80,.75)"); g.addColorStop(1, "rgba(255,170,50,0)"); c.fillStyle = g; c.fillRect(620, 1560, 210, 200); c.fillStyle = "#ffd98a"; c.fillRect(711, 1650, 23, 25); c.fillStyle = "#060d0c"; c.fillRect(721.5, 1650, 2.4, 25); c.fillRect(711, 1661, 23, 2.4);
};
const CX = 487, CY = 1000, R0 = 46, PR = 3.72, A0 = -Math.PI / 2;
const dGiro = (c: C) => {
  c.strokeStyle = "rgba(255,255,255,.24)"; c.lineWidth = 2; c.font = `500 24px ${mono}`; c.fillStyle = "rgba(255,255,255,.8)"; c.textAlign = "center"; c.textBaseline = "middle";
  for (const e of [0, 20, 40, 60, 80, 100]) { const a = A0 + (e * VUELTA * Math.PI) / 180, q = R0 + 100 * PR; c.beginPath(); c.moveTo(CX + R0 * Math.cos(a), CY + R0 * Math.sin(a)); c.lineTo(CX + (q + 8) * Math.cos(a), CY + (q + 8) * Math.sin(a)); c.stroke(); c.fillText(e ? `${e}` : "nacer", CX + (q + 30) * Math.cos(a), CY + (q + (e ? 34 : 24)) * Math.sin(a)); }
  N100.forEach((i) => estela(c, CX, CY, R0 + i * PR, A0, vidas.caba.cien[i], i % 3 ? "#8fcdf8" : "#d5efff", 1.5, az(`ga${i}`, 0.7, 1)));
  N100.forEach((i) => estela(c, CX, CY, R0 + i * PR, A0, vidas.chaco.cien[i], ["#ffb443", "#ffcf80", "#f0913a"][i % 3], 1.7, az(`gh${i}`, 0.45, 1)));
};
export const EstrellasA: React.FC = () => <Noche><Lienzo dibuja={dEstrellas} /><AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,9,.92) 0, rgba(5,7,9,.86) 760px, rgba(5,7,9,0) 1040px)" }} /><Gancho color="#fff6e6" /><Lienzo dibuja={dCasa} /></Noche>;
export const EstrellasB: React.FC = () => <Noche><Cifras caba="#a9d8f7" chaco="#ffb443" /><Lienzo dibuja={dGiro} /><Texto x={236} y={770} w={240} t={58} color="#fff6e6" alinea="right">más de<br />{MENOS} años</Texto><AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,9,9,0) 1430px, rgba(5,9,9,.8) 1500px)" }} /><Pie color="#dfe9e0" /></Noche>;

// ─── C. Cien hilos ──────────────────────────────────────────────────────────────────────────────────────────────
const Pared: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 25% 15%, #f3e6cf 0, #e6d2b2 60%, #cfb48e 100%)" }}><Capa src={textura("papel.png")} modo="multiply" />{children}</AbsoluteFill>;
// Un hilo de lana torcido: el largo, hasta donde empiezan los flecos sueltos, son los años
const hilo = (c: C, x: number, y0: number, largo: number, w: number, [luz, medio, sombra]: readonly string[], s: string, onda = 0) => {
  const X = (t: number) => x + onda * Math.sin(t * 3.1 + random(`${s}o`) * 6) * t;
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  const traza = (dx: number, dy: number) => { c.beginPath(); for (let k = 0; k <= 24; k++) c.lineTo(X(k / 24) + dx, y0 + (largo * k) / 24 + dy); c.stroke(); };
  c.strokeStyle = "rgba(70,40,15,.2)"; c.lineWidth = w; traza(w * 0.7, w * 0.5);
  c.strokeStyle = sombra; c.lineWidth = w; traza(0, 0); c.strokeStyle = medio; c.lineWidth = w * 0.72; traza(-w * 0.06, 0);
  c.lineWidth = w * 0.2;
  for (let y = 0; y < largo; y += w * 0.62) { const t = y / largo, xx = X(t); c.strokeStyle = luz; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(xx - w * 0.36, y0 + y + w * 0.3); c.lineTo(xx + w * 0.3, y0 + y - w * 0.12); c.stroke(); c.strokeStyle = sombra; c.globalAlpha = 0.65; c.beginPath(); c.moveTo(xx - w * 0.36, y0 + y + w * 0.56); c.lineTo(xx + w * 0.34, y0 + y + w * 0.14); c.stroke(); }
  c.lineWidth = 0.8;
  for (let i = 0; i < largo / 9; i++) { const t = random(`${s}p${i}`), l = random(`${s}q${i}`) > 0.5 ? 1 : -1; c.globalAlpha = 0.4; c.strokeStyle = luz; c.beginPath(); c.moveTo(X(t) + l * w * 0.4, y0 + t * largo); c.lineTo(X(t) + l * w * az(`${s}r${i}`, 0.65, 1.05), y0 + t * largo + az(`${s}u${i}`, -4, 4)); c.stroke(); }
  c.globalAlpha = 0.9; for (let i = 0; i < 7; i++) { c.strokeStyle = i % 2 ? medio : luz; c.lineWidth = w * 0.16; c.beginPath(); c.moveTo(X(1) + (i - 3) * w * 0.1, y0 + largo - w); c.lineTo(X(1) + (i - 3) * w * 0.2, y0 + largo); c.stroke(); }
  c.restore();
};
const LANAS = [["#ffd98a", "#e9a92c", "#a96c10"], ["#f0a07c", "#cf5a34", "#87301a"], ["#fffaf0", "#eadfc8", "#b7a27e"], ["#8fcfc4", "#2f8d84", "#155750"], ["#c4e2f6", "#74acdf", "#3c719f"], ["#c58b6a", "#8a4a2c", "#532613"]];
const vara = (c: C, y: number) => {
  c.save(); c.shadowColor = "rgba(70,40,15,.45)"; c.shadowBlur = 16; c.shadowOffsetY = 12; const g = c.createLinearGradient(0, y - 17, 0, y + 17); g.addColorStop(0, "#c79a68"); g.addColorStop(0.35, "#a87443"); g.addColorStop(1, "#5e3719"); c.fillStyle = g; c.beginPath(); c.roundRect(28, y - 17, 936, 34, 17); c.fill(); c.shadowColor = "transparent";
  for (let i = 0; i < 90; i++) { c.globalAlpha = az(`va${i}`, 0.08, 0.3); c.strokeStyle = random(`vc${i}`) > 0.5 ? "#3d210c" : "#e7bf8c"; c.lineWidth = az(`vw${i}`, 0.7, 2); const x = az(`vx${i}`, 40, 860), yy = y + az(`vy${i}`, -13, 13); c.beginPath(); c.moveTo(x, yy); c.lineTo(x + az(`vl${i}`, 20, 100), yy + az(`vd${i}`, -1.5, 1.5)); c.stroke(); } c.restore();
};
const nudo = (c: C, x: number, y: number, w: number, [luz, medio, sombra]: readonly string[]) => { c.fillStyle = sombra; c.beginPath(); c.roundRect(x - w * 0.56, y - 21, w * 1.12, 44, w * 0.5); c.fill(); c.fillStyle = medio; c.beginPath(); c.roundRect(x - w * 0.42, y - 20, w * 0.8, 41, w * 0.4); c.fill(); c.strokeStyle = luz; c.globalAlpha = 0.6; c.lineWidth = w * 0.14; c.beginPath(); c.moveTo(x - w * 0.15, y - 16); c.lineTo(x - w * 0.15, y + 14); c.stroke(); c.globalAlpha = 1; };
const dHilos = (c: C) => { const l = PAIS.map((v, i) => [v, 58 + i * 8.8, LANAS[Math.floor(random(`h${i}`) * 6)], i] as const); vara(c, 930); mezclar([...l], "hc").forEach(([v, x, col, i]) => hilo(c, x, 930, v * 7.7, 10.5, col, `h${i}`, 9)); l.forEach(([, x, col]) => nudo(c, x, 930, 9.5, col)); };
const YH = 600, KH = 7.9, reglaH = regla("#6b4a28", "rgba(90,55,20,.26)", YH, KH);
const dHilosB = (c: C) => {
  vara(c, YH);
  for (const [cual, col] of [["caba", LANAS[4]], ["chaco", LANAS[1]]] as const) vidas[cual].cien.forEach((v, i) => hilo(c, xA(i), YH, v * KH, 8.6, col, `${cual}${i}`));
  N100.forEach((i) => nudo(c, xA(i), YH, 8, LANAS[1]));
};
export const HilosA: React.FC = () => <Pared><Gancho color="#3a2212" /><Lienzo dibuja={dHilos} /></Pared>;
export const HilosB: React.FC = () => <Pared><Cifras caba="#2c74b5" chaco="#b8441f" /><Lienzo dibuja={reglaH} /><Lienzo dibuja={dHilosB} /><Mas x={640} y={1290} color="#3a2212" d="M770 1278C770 1236 752 1216 722 1204" /><Pie color="#4a2f18" /></Pared>;

// ─── D. Cien corrientes ─────────────────────────────────────────────────────────────────────────────────────────
const Tierra: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: "#4d6b3a" }}>
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <filter id="monte" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={6} seed={4} result="r" /><feDiffuseLighting in="r" surfaceScale={7} lightingColor="#b9cf86"><feDistantLight azimuth={225} elevation={48} /></feDiffuseLighting></filter>
      <filter id="claros" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0042" numOctaves={5} seed={9} /><feColorMatrix values="0 0 0 0 .76  0 0 0 0 .62  0 0 0 0 .36  3.6 0 0 0 -1.9" /></filter>
      <rect width={1080} height={1920} filter="url(#monte)" /><rect width={1080} height={1920} filter="url(#claros)" opacity={0.6} />
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(16,30,16,.78) 0, rgba(16,30,16,.5) 700px, rgba(16,30,16,.12) 1100px)" }} />{children}
  </AbsoluteFill>
);
// El río visto desde arriba: nace abajo con cien corrientes y se angosta cada vez que una termina. Su ancho es cuántas personas siguen
const rio = (c: C, cual: readonly number[], cx: number, y0: number, k: number, w: number, amp: number, tonos: string[], s: string, fase: number) => {
  const eje = (e: number) => cx + amp * (Math.sin(e / 15 + fase) + 0.35 * Math.sin(e / 6.3 + fase * 2)), carril = N100.map((i) => (i % 2 ? 1 : -1) * (Math.floor((99 - i) / 2) + 0.5) * w); // las más largas, al medio
  const linea = (i: number, hasta: number, extra: number) => { c.beginPath(); for (let e = -14; e <= hasta; e += 1) { const q = eje(e) + carril[i] * extra + 1.3 * Math.sin(e / 3 + i); if (e === -14) c.moveTo(q, y0 - e * k); else c.lineTo(q, y0 - e * k); } c.stroke(); };
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  for (const [g, col] of [[30, "rgba(20,30,12,.5)"], [20, "#d9c08a"], [9, "#f0deb0"]] as const) { c.strokeStyle = col; c.lineWidth = w + g; cual.forEach((v, i) => linea(i, v, 1)); }
  c.lineWidth = w * 1.5; cual.forEach((v, i) => { c.strokeStyle = tonos[Math.floor(random(`${s}t${i}`) * tonos.length)]; linea(i, v, 1); });
  c.lineWidth = Math.max(0.8, w * 0.2); c.globalAlpha = 0.4; c.strokeStyle = "#ffffff"; cual.forEach((v, i) => { if (i % 3 === 0) { c.setLineDash([az(`${s}d${i}`, 14, 70), az(`${s}e${i}`, 40, 160)]); c.lineDashOffset = az(`${s}f${i}`, 0, 200); linea(i, v, 1); } });
  c.restore();
};
const AGUA = ["#2d7fae", "#3a93c4", "#4ba6d4", "#2a749f", "#5fb6de"], BARRO = ["#b8622c", "#c97434", "#d98a45", "#a95626", "#e09c58"];
const dRio = (c: C) => rio(c, vidas.pais.cien, 540, 1800, 8.6, 6.4, 62, AGUA, "rp", 0.7);
const YR = 1420, KR = 7.9;
const dRios = (c: C) => {
  rio(c, vidas.caba.cien, 262, YR, KR, 3.1, 24, AGUA, "rc", 0.7); rio(c, vidas.chaco.cien, 722, YR, KR, 3.1, 24, BARRO, "rh", 0.7);
  c.textAlign = "center"; c.font = `700 25px ${mono}`; for (const e of [20, 40, 60, 80, 100]) { const y = YR - e * KR; c.fillStyle = "#fff6dc"; c.fillText(`${e}`, 492, y + 8); }
};
export const RioA: React.FC = () => <Tierra><Lienzo dibuja={dRio} /><AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,28,16,.35) 800px, rgba(14,28,16,0) 1000px)" }} /><Gancho color="#fff6dc" /></Tierra>;
export const RioB: React.FC = () => <Tierra><Lienzo dibuja={dRios} /><Cifras caba="#a5dcfa" chaco="#ffbd7a" /><AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,28,16,0) 1400px, rgba(14,28,16,.88) 1480px)" }} /><Pie color="#fff6dc" /></Tierra>;

export const MUNDOS: Record<string, React.FC> = { "mundo-a-1": BarriletesA, "mundo-a-2": BarriletesB, "mundo-b-1": EstrellasA, "mundo-b-2": EstrellasB, "mundo-c-1": HilosA, "mundo-c-2": HilosB, "mundo-d-1": RioA, "mundo-d-2": RioB };
