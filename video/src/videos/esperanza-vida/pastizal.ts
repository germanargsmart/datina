// El pastizal: cada planta es una vida y su altura, los años. Dibujado en un canvas, pelo por pelo, con azar de semilla fija.
import { random } from "remotion";

export type Tinte = { tallo: string; medio: string; luz: string };
export type Planta = { x: number; base: number; alto: number; tinte: Tinte; semilla: string; ancho?: number; pelos?: number; pluma?: number; viento?: number; alfa?: number };
const az = (s: string, a: number, b: number) => a + random(s) * (b - a);

// Un punto del tallo: sale derecho del suelo y se inclina hacia la punta. La punta queda justo a la altura de sus años
const enTallo = (p: Planta, u: number): [number, number] => [p.x + (p.viento ?? 0) * u * u * u, p.base - p.alto * u];
export const planta = (c: CanvasRenderingContext2D, p: Planta) => {
  const { semilla: s, tinte: t, ancho = 26 } = p, largo = Math.min(p.pluma ?? 190, p.alto * 0.42), n = Math.round((p.pelos ?? 300) * Math.min(1, largo / 90));
  c.save();
  c.globalAlpha = p.alfa ?? 1;
  c.lineCap = "round";
  // el tallo, más fino hacia arriba
  for (let i = 0; i < 12; i++) {
    const a = enTallo(p, i / 12), b = enTallo(p, (i + 1) / 12);
    c.strokeStyle = t.tallo; c.lineWidth = Math.max(0.9, 2.6 - i * 0.14) * (ancho / 26) ** 0.5;
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
  }
  // la pluma: pelos que nacen del tallo y caen hacia el lado del viento
  const u0 = 1 - largo / Math.max(p.alto, 1);
  for (let i = 0; i < n; i++) {
    const v = random(`${s}v${i}`) ** 0.85, u = u0 + (1 - u0) * v * 0.96, [x, y] = enTallo(p, u);
    const panza = Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.13)) ** 0.8, lado = random(`${s}l${i}`) > 0.42 ? 1 : -1;
    const w = ancho * panza * az(`${s}w${i}`, 0.35, 1) * lado, sube = Math.min(largo * az(`${s}h${i}`, 0.1, 0.24), (1 - u) * p.alto);
    c.strokeStyle = lado > 0 ? (random(`${s}k${i}`) > 0.45 ? t.luz : t.medio) : random(`${s}k${i}`) > 0.8 ? t.luz : t.medio;
    c.globalAlpha = (p.alfa ?? 1) * az(`${s}a${i}`, 0.22, 0.72);
    c.lineWidth = az(`${s}g${i}`, 0.6, 1.5);
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * 0.45, y - sube, x + w, y - sube * 0.72); c.stroke();
  }
  c.restore();
};
// Las hojas del pie: arcos finos y bajos, que no se confunden con una vida
export const matas = (c: CanvasRenderingContext2D, x0: number, x1: number, base: number, alto: number, n: number, colores: string[], s: string) => {
  c.save(); c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = az(`${s}x${i}`, x0, x1), h = alto * az(`${s}h${i}`, 0.35, 1), d = az(`${s}d${i}`, -1, 1) * h * 0.75;
    c.strokeStyle = colores[Math.floor(random(`${s}c${i}`) * colores.length)]; c.globalAlpha = az(`${s}a${i}`, 0.35, 0.9); c.lineWidth = az(`${s}w${i}`, 1, 3);
    c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + d * 0.2, base - h, x + d, base - h * az(`${s}e${i}`, 0.55, 0.95)); c.stroke();
  }
  c.restore();
};
