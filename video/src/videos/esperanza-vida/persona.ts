// Una persona a contraluz que camina y envejece: el mismo cuerpo de 1 a 80 años (28 de diciembre de 2026, idea del autor: "desde niños
// hasta adultos y viejos"). Es una sola figura para los dos lugares, sin sexo marcado: lo único que cambia entre ellos son los años.
type C = CanvasRenderingContext2D;
type P = [number, number];
const G = Math.PI / 180;

// Las proporciones por edad: la altura y la cabeza, contra la de una persona adulta. Lo demás, contra su propia altura
let nuca: P = [0, 0]; // dónde quedó el cuello de la última persona dibujada
const EDADES = [1, 3, 6, 10, 14, 19, 35, 55, 68, 80];
const CUERPO: Record<string, number[]> = {
  alto: [0.44, 0.55, 0.67, 0.8, 0.93, 1, 1, 0.99, 0.965, 0.93],
  cabeza: [0.108, 0.113, 0.118, 0.122, 0.128, 0.132, 0.132, 0.132, 0.132, 0.132],
  pierna: [0.4, 0.43, 0.46, 0.49, 0.51, 0.515, 0.515, 0.515, 0.515, 0.52],
  grosor: [0.2, 0.17, 0.142, 0.126, 0.118, 0.12, 0.13, 0.148, 0.146, 0.134],
  inclina: [6, 4, 3, 3, 3, 3, 3, 5, 10, 19],
  encorva: [0, 0, 0, 0, 0.01, 0.01, 0.015, 0.03, 0.06, 0.1],
  paso: [21, 25, 29, 29, 28, 27, 27, 24, 19, 14],
  rodilla: [14, 10, 7, 6, 5, 5, 5, 7, 11, 17],
};
const en = (que: string, e: number) => { const v = CUERPO[que], x = Math.min(79.99, Math.max(1, e)); let i = 0; while (EDADES[i + 1] <= x) i++; const t = (x - EDADES[i]) / (EDADES[i + 1] - EDADES[i]); return v[i] + (v[i + 1] - v[i]) * t; };

const curva = (c: C, p: P[]) => { // cerrada y suave por todos los puntos
  const n = p.length; c.beginPath(); c.moveTo(...p[0]);
  for (let i = 0; i < n; i++) { const [a, b, d, e] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]]; c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  c.closePath(); c.fill();
};
const tramo = (c: C, a: P, b: P, ra: number, rb: number) => { // un miembro: dos círculos y lo que los une
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), k = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / Math.max(1e-3, Math.hypot(b[0] - a[0], b[1] - a[1])))));
  c.beginPath(); c.arc(a[0], a[1], ra, t + k, t - k + 2 * Math.PI); c.arc(b[0], b[1], rb, t - k, t + k); c.closePath(); c.fill();
};
const baja = (a: P, largo: number, ang: number): P => [a[0] + Math.sin(ang) * largo, a[1] + Math.cos(ang) * largo]; // 0 = hacia abajo, positivo = hacia adelante

export type Figura = { edad: number; fase: number; H: number; brazo?: number; quieta?: number };
/** Dibuja con el color que tenga `c`, con los pies en (0, 0) y mirando a la derecha. Devuelve la mano de adelante, donde se ata el hilo */
export const persona = (c: C, { edad: e, fase, H, brazo = 0, quieta = 0 }: Figura): P => {
  const S = H * en("alto", e), hh = H * en("cabeza", e), L = S * en("pierna", e), g = S * en("grosor", e), A = en("paso", e) * G * (1 - quieta), flex = en("rodilla", e) * G;
  const muslo = L * 0.5, canilla = L * 0.44, tobillo = L * 0.06;
  const pierna = (f: number) => {
    const s = Math.sin(f), v = Math.max(0, Math.cos(f)), m = A * s + flex * 0.5, k = m - flex - (52 * G * v ** 1.6 + 4 * G) * (1 - quieta), R = baja([0, 0], muslo, m), T = baja(R, canilla, k);
    const pie = quieta > 0.5 ? 0 : s > 0.55 ? (s - 0.55) * 0.7 : -Math.max(0, -s) * 0.62 * (0.4 + v) - v * 0.3; // talón adelante, punta atrás
    return { R, T, pie, piso: T[1] + tobillo + Math.max(0, -Math.sin(pie)) * S * 0.07 };
  };
  const l1 = pierna(fase + quieta * 0.22), l2 = pierna(fase + Math.PI), Y = -Math.max(l1.piso, l2.piso);
  c.save(); c.translate(0, Y);
  const dibujaPierna = ({ R, T, pie }: ReturnType<typeof pierna>) => {
    tramo(c, [0, -g * 0.05], R, g * 0.46, g * 0.3); tramo(c, R, [T[0], T[1]], g * 0.3, g * 0.215); // el pantalón
    c.save(); c.translate(T[0], T[1]); c.rotate(-pie); const z = S * 0.062; curva(c, [[-z * 0.62, -z * 0.1], [z * 0.1, -z * 0.62], [z * 0.75, -z * 0.12], [z * 1.72, z * 0.28], [z * 1.86, z * 0.72], [z * 0.8, tobillo + z * 0.02], [-z * 0.55, tobillo], [-z * 0.78, z * 0.35]]); c.restore();
  };
  const inc = en("inclina", e) * G, jor = en("encorva", e) * S, cuello = S * 0.016, tronco = S - L - hh - cuello, eje = (t: number): P => [Math.sin(inc) * tronco * t - Math.sin(Math.PI * t) * jor * 0.55 + jor * 0.5 * t * t, -Math.cos(inc) * tronco * t];
  const hombro = eje(0.86), base = eje(1), Hc: P = [base[0] + Math.sin(inc) * cuello + hh * 0.1 + jor * 0.42, base[1] - cuello - hh * 0.44];
  const brazos = (sw: number, alza: number, doblez: number) => { const cod = baja(hombro, S * 0.165, sw + alza), mu = baja(cod, S * 0.15, sw + alza + doblez); return { cod, mu }; };
  const pinta = ({ cod, mu }: { cod: P; mu: P }) => { tramo(c, hombro, cod, g * 0.27, g * 0.2); tramo(c, cod, mu, g * 0.2, g * 0.125); tramo(c, mu, [mu[0] + (mu[0] - cod[0]) * 0.2, mu[1] + (mu[1] - cod[1]) * 0.2], g * 0.15, g * 0.11); };
  // atrás: el brazo libre y la pierna de atrás. Desde los 70 el brazo lleva el bastón
  const vejez = Math.max(0, Math.min(1, (e - 66) / 5)), libre = brazos(-Math.sin(fase) * A * -0.9 * (1 - vejez) + vejez * 0.42, 0, 0.25 + vejez * 0.45); // el bastón
  pinta(libre);
  if (vejez > 0) { c.save(); c.globalAlpha *= vejez; const [bx, by] = libre.mu, z = S * 0.012; tramo(c, [bx, by], [bx + S * 0.045, -Y], z * 1.1, z); tramo(c, [bx - S * 0.035, by - S * 0.012], [bx + S * 0.02, by - S * 0.012], z * 1.3, z * 1.3); c.restore(); }
  dibujaPierna(l2); dibujaPierna(l1);
  // el tronco, con un abrigo corto que cae sobre la cadera
  const izq: P[] = [], der: P[] = [];
  for (const [t, a, b] of [[-0.2, 0.56, 0.5], [0, 0.6, 0.5], [0.3, 0.48, 0.5], [0.62, 0.55, 0.56], [0.85, 0.5, 0.46], [1, 0.24, 0.2]] as const) { const [x, y] = eje(t); izq.push([x - g * a, y]); der.push([x + g * b, y]); }
  curva(c, [...izq, ...der.reverse()]);
  tramo(c, eje(0.92), [Hc[0] - hh * 0.06, Hc[1] + hh * 0.2], g * 0.27, hh * 0.2);
  // la cabeza de perfil: la de un chico es más redonda y con la nariz más corta
  nuca = [(base[0] + Hc[0]) / 2 - hh * 0.05, (base[1] + Hc[1]) / 2 + hh * 0.18 + Y];
  const n = Math.min(1, Math.max(0, (e - 2) / 16)), cab: P[] = [[0.02, -0.5], [0.27, -0.4], [0.385, -0.17], [0.385, -0.04], [0.4 + 0.085 * n, 0.085], [0.385, 0.14], [0.4, 0.225], [0.36, 0.3], [0.33, 0.42 + 0.02 * n], [0.16, 0.45], [-0.08, 0.33], [-0.26, 0.25], [-0.42, 0.05], [-0.44, -0.2], [-0.27, -0.43]];
  c.save(); c.translate(...Hc); c.rotate(-0.06 + vejez * 0.1); c.scale(hh, hh); curva(c, cab);
  // el pelo: un mechón de chico, abundante de joven, corto de viejo
  const pelo = e < 14 ? 0.1 : e > 58 ? 0.045 : 0.1, nuk = e > 58 ? 0.2 : 0.34;
  curva(c, [[0.38, -0.3], [0.33, -0.5 - pelo * 0.6], [0.06, -0.56 - pelo], [-0.28, -0.52 - pelo], [-0.5 - pelo, -0.27], [-0.53 - pelo, 0.05], [-0.46 - pelo * 0.5, nuk], [-0.26, nuk + 0.02], [-0.1, 0.02], [0.1, -0.2]]);
  if (e < 14) curva(c, [[-0.2, -0.55], [-0.12, -0.72], [-0.34, -0.8], [-0.52, -0.72], [-0.42, -0.62]]);
  c.restore();
  const guia = brazos(0, (112 - 34 * vejez + 6 * Math.sin(fase * 0.5)) * G * brazo + Math.sin(fase) * A * -0.9 * (1 - brazo), 0.35); pinta(guia);
  c.restore();
  return [guia.mu[0], guia.mu[1] + Y];
};
/** Una bufanda anudada al cuello que flamea hacia atrás: lleva el color del lugar */
const bufanda = (c: C, { edad: e, fase, H }: Figura, color: string) => {
  const S = H * en("alto", e), g = S * en("grosor", e), hh = H * en("cabeza", e), [x, y] = nuca, l = S * 0.34, a = Math.max(3.2, g * 0.3);
  c.fillStyle = color; tramo(c, [x - g * 0.26, y + hh * 0.05], [x + g * 0.3, y + hh * 0.13], a * 0.62, a * 0.6);
  for (const [k, d] of [[1, 0], [0.72, 1.7]] as const) {
    const arr: P[] = [], aba: P[] = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, px = x - g * 0.25 - l * k * t, py = y + hh * 0.05 + l * 0.16 * t * (1 + d * 0.5) + Math.sin(t * 5.2 - fase * 1.5 + d) * l * 0.12 * t, w = a * (0.42 + 0.35 * t); arr.push([px, py - w]); aba.push([px + w * 0.15, py + w]); }
    c.globalAlpha = d ? 0.72 : 1; curva(c, [...arr, ...aba.reverse()]);
  }
  c.globalAlpha = 1;
};
type Luz = { cuerpo: string; filo: string; bufanda?: string; alfa?: number; grueso?: number; lado?: number };
const lienzos: HTMLCanvasElement[] = [];
const hoja = (i: number, w: number, h: number) => { const k = (lienzos[i] ??= document.createElement("canvas")); k.width = w * 2; k.height = h * 2; const q = k.getContext("2d")!; q.scale(2, 2); return q; };
/** La persona en un punto, a contraluz: el cuerpo oscuro, un filo de luz por dentro del borde que da al sol y, si se pide, una bufanda al viento */
export const aContraluz = (c: C, x: number, y: number, f: Figura, o: Luz): P => {
  const w = Math.ceil(f.H * 1.7), h = Math.ceil(f.H * 1.5), pie = f.H * 0.1, r = o.grueso ?? Math.max(1.6, f.H * 0.011), L = o.lado ?? -1, q = hoja(0, w, h), z = hoja(1, w, h); let m: P = [0, 0];
  // el cuerpo corrido, recortado contra sí mismo: lo que queda afuera es el filo
  z.save(); z.translate(w / 2 - L * r, h - pie + r * 0.8); z.fillStyle = o.cuerpo; m = persona(z, f); z.restore();
  q.save(); q.translate(w / 2, h - pie); q.fillStyle = o.filo; persona(q, f); q.restore();
  q.globalCompositeOperation = "source-atop"; q.drawImage(z.canvas, 0, 0, w, h); q.globalCompositeOperation = "source-over";
  if (o.bufanda) { q.save(); q.translate(w / 2, h - pie); bufanda(q, f, o.bufanda); q.restore(); }
  c.save(); c.globalAlpha *= o.alfa ?? 1; c.drawImage(q.canvas, x - w / 2, y - h + pie, w, h); c.restore();
  return [x + m[0], y + m[1]];
};
