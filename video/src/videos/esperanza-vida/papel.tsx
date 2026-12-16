// El mundo de los barriletes (27 de diciembre de 2026): el autor pidió ver el reel entero "con el look and feel de barriletes". Todo es papel
// de barrilete: hojas planas de color, una encima de la otra, con su canto. Nada de nubes de ruido ni de montones de barriletes ("feos").
// Dos chicos abren el reel, cada uno con el suyo, y los mismos dos, ya viejos, lo cierran. Es paisaje: ninguna altura mide nada
import React, { useCallback } from "react";
import { AbsoluteFill, random } from "remotion";
import { az, Lienzo } from "./cien-vidas";
import type { TemaMapas } from "./grabado";
import { aContraluz } from "./persona";
import { piso, type TemaVida } from "./vida";

type C = CanvasRenderingContext2D;
const BLANCO = "#ffffff", AMARILLO = "#ffd04a", CELESTE = "#9ad4f7", NARANJA = "#ea5b34", CUERPO = "#0d2b2a";
export const CIELO_ARRIBA = "#15629d", AMARILLO_P = AMARILLO;

/** Un barrilete hexagonal: papel de dos colores, tres cañas, flecos y cola de trapo. La punta de arriba queda en (x, y) */
export const hexagonal = (c: C, x: number, y: number, w: number, a: string, b: string, giro: number, s: string, cola: number, t = 0) => {
  const R = w * 0.6, V = Array.from({ length: 6 }, (_, k) => [R * Math.sin((k * Math.PI) / 3), R - R * Math.cos((k * Math.PI) / 3)] as const), f = random(s) * 6;
  c.save(); c.translate(x, y); c.rotate(giro); c.lineCap = "round"; c.lineJoin = "round";
  // la cola: un hilo que ondea y las tiras anudadas
  const p = (u: number) => [Math.sin(u * 5.2 + f - t * 2.4) * w * 0.17 * u - w * 0.35 * u * u, R * 2 + cola * u] as const;
  c.strokeStyle = b; c.lineWidth = Math.max(1.4, w * 0.022); c.beginPath(); for (let i = 0; i <= 24; i++) c.lineTo(...p(i / 24)); c.stroke();
  for (let i = 1; i <= 5; i++) { const [q, z] = p(i / 5), l = w * 0.13, g = 0.35 * Math.sin(i * 2 + f + t * 2); c.save(); c.translate(q, z); c.rotate(g); c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(0, 0); c.lineTo(-l, -l * 0.55); c.lineTo(-l * 0.8, l * 0.5); c.lineTo(0, 0); c.lineTo(l * 0.95, -l * 0.35); c.lineTo(l * 0.75, l * 0.62); c.closePath(); c.fill(); c.restore(); }
  // los flecos de los dos lados de abajo
  for (const [i, j] of [[2, 3], [3, 4]]) for (let k = 0; k <= 9; k++) { const u = k / 9, [ax, ay] = V[i], [bx, by] = V[j], qx = ax + (bx - ax) * u, qy = ay + (by - ay) * u, l = R * (0.17 + 0.05 * Math.sin(k * 2.1 + f)); c.strokeStyle = k % 2 ? a : b; c.lineWidth = w * 0.032; c.beginPath(); c.moveTo(qx, qy); c.lineTo(qx + Math.sin(k + t * 3) * l * 0.25, qy + l); c.stroke(); }
  V.forEach((q, k) => { const n = V[(k + 1) % 6]; c.fillStyle = k % 2 ? b : a; c.beginPath(); c.moveTo(0, R); c.lineTo(...q); c.lineTo(...n); c.closePath(); c.fill(); });
  // el papel doblado en el medio y las cañas que se transparentan
  V.forEach((q, k) => { const n = V[(k + 1) % 6], m = (z: readonly [number, number]) => [z[0] * 0.42, R + (z[1] - R) * 0.42] as const; c.fillStyle = k % 2 ? a : b; c.beginPath(); c.moveTo(0, R); c.lineTo(...m(q)); c.lineTo(...m(n)); c.closePath(); c.fill(); });
  c.strokeStyle = "rgba(94,52,20,.75)"; c.lineWidth = Math.max(1.2, w * 0.018); for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(...V[k]); c.lineTo(...V[k + 3]); c.stroke(); }
  c.restore();
};

const sombra = (c: C, d: number) => { c.shadowColor = d ? "rgba(3,24,46,.34)" : "transparent"; c.shadowBlur = d ? 26 : 0; c.shadowOffsetY = d ? -8 : 0; };
/** Una hoja de papel que tapa desde su borde hacia abajo, con el canto más claro */
const pliego = (c: C, y: number, color: string, canto: string, amp: number, s: number, corre = 0) => {
  const e = (x: number) => y + amp * Math.sin((x + corre) / 230 + s) + amp * 0.45 * Math.sin((x + corre) / 97 + s * 2.3);
  for (const [d, col] of [[-6, canto], [0, color]] as const) { sombra(c, d); c.fillStyle = col; c.beginPath(); c.moveTo(-10, 2400); for (let x = -10; x <= 1090; x += 8) c.lineTo(x, e(x) + d); c.lineTo(1090, 2400); c.fill(); sombra(c, 0); }
};
// Una nube es una tira de papel blanco, fina y con los bordes cortados a mano. Donde se pisan dos, el papel se ve más blanco
const nube = (c: C, x: number, y: number, w: number, h: number, alfa: number, s: string) => {
  c.globalAlpha = alfa; c.fillStyle = BLANCO; c.beginPath();
  for (let i = 0; i <= 14; i++) { const u = i / 14; c.lineTo(x + w * u, y - h * Math.sin(Math.PI * u) ** 0.7 * az(`${s}a${i}`, 0.55, 1)); }
  for (let i = 14; i >= 0; i--) { const u = i / 14; c.lineTo(x + w * u, y + h * 0.45 * Math.sin(Math.PI * u) * az(`${s}b${i}`, 0.4, 1)); }
  c.closePath(); c.fill(); c.globalAlpha = 1;
};
const viento = (t: number) => 42 * Math.sin(t * 0.2); // va y viene: ninguna deriva pareja
const cielo = (c: C, t = 0) => {
  const v = viento(t);
  c.fillStyle = CIELO_ARRIBA; c.fillRect(0, 0, 1080, 1920);
  pliego(c, 600, "#1a6baa", "#2477b7", 26, 0.4, v * 0.5); pliego(c, 1130, "#2a83c1", "#3b92ce", 30, 2.1, v * 0.8); pliego(c, 1390, "#4a9fd6", "#5dade0", 24, 4.4, v);
};
const nubes = (c: C, t: number, alfa = 1) => {
  const v = viento(t);
  nube(c, 690 + v * 0.7, 214, 470, 34, 0.16 * alfa, "n1"); nube(c, 800 + v, 248, 380, 26, 0.16 * alfa, "n2");
  nube(c, -190 + v * 0.8, 1262, 560, 40, 0.3 * alfa, "n3"); nube(c, -60 + v * 1.2, 1300, 430, 30, 0.3 * alfa, "n4"); nube(c, 640 + v, 1420, 560, 40, 0.34 * alfa, "n5");
};
export const briznas = (c: C, y: (x: number) => number, color: string, n: number, alto: number, s: string) => { c.fillStyle = color; for (let i = 0; i < n; i++) { const x = az(`${s}x${i}`, -10, 1090), h = alto * az(`${s}h${i}`, 0.4, 1), d = az(`${s}d${i}`, -0.5, 0.7) * h; c.beginPath(); c.moveTo(x - 4, y(x) + 5); c.quadraticCurveTo(x + d * 0.3, y(x) - h * 0.6, x + d, y(x) - h); c.quadraticCurveTo(x + d * 0.3 + 6, y(x) - h * 0.4, x + 5, y(x) + 5); c.fill(); } };
const L1 = (x: number) => 1458 + 46 * Math.sin(x / 260 + 2.6) + 10 * Math.sin(x / 90), L2 = (x: number) => 1560 + 34 * Math.sin(x / 230 + 4.9) + 8 * Math.sin(x / 71);
const loma = (c: C, y: (x: number) => number, color: string, canto: string) => { for (const [d, col] of [[-6, canto], [0, color]] as const) { sombra(c, d); c.fillStyle = col; c.beginPath(); c.moveTo(-10, 2400); for (let x = -10; x <= 1090; x += 8) c.lineTo(x, y(x) + d); c.lineTo(1090, 2400); c.fill(); sombra(c, 0); } };

/** El borde cortado a mano de la hoja que entra: `de` es 1 si viene de abajo y -1 si viene de arriba */
export const corteHoja = (falta: number, de: number) => {
  const a = 46 * Math.min(1, falta * 5), p = Array.from({ length: 37 }, (_, i) => { const y = a * (0.5 + 0.34 * Math.sin(i * 0.52 + 0.6) + 0.16 * Math.sin(i * 1.31)); return `${i * 30}px ${de > 0 ? y : 1920 - y}px`; });
  return `polygon(${p.join(",")}, 1080px ${de > 0 ? 1920 : 0}px, 0px ${de > 0 ? 1920 : 0}px)`;
};

/** El comienzo y el final: dos personas, cada una en su loma y con su barrilete. `sube`: cuánto se levantó la cámara */
export const Potrero: React.FC<{ t: number; sube: number; edades: [number, number]; children: React.ReactNode }> = ({ t, sube, edades, children }) => {
  const atras = useCallback((c: C) => { cielo(c, t); c.save(); c.translate(0, sube * 90); nubes(c, t); c.restore(); }, [t, sube]);
  const escena = useCallback((c: C) => {
    const baja = sube * 640, quien = (x: number, y: number, H: number, edad: number, kx: number, ky: number, w: number, a: string, b: string, d: number) => {
      const X = kx + 20 * Math.sin(t * 0.9 + d), Y = ky + sube * 150 + 14 * Math.sin(t * 1.4 + d), f = { edad, fase: 0.6, H, brazo: 1, quieta: 0.9 }, mano = aContraluz(c, x, y + baja, f, { cuerpo: CUERPO, filo: CUERPO, alfa: 0 });
      c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(...mano); c.quadraticCurveTo(mano[0] + (X - mano[0]) * 0.72, mano[1] - (mano[1] - Y) * 0.2, X, Y + w * 0.6); c.stroke();
      hexagonal(c, X, Y, w, a, b, -0.16 + 0.07 * Math.sin(t * 1.7 + d), a, w * 0.62, t); aContraluz(c, x, y + baja, f, { cuerpo: CUERPO, filo: CUERPO, bufanda: a });
    };
    c.save(); c.translate(0, baja * 0.8); loma(c, L1, "#3f8a55", "#5ca56c"); briznas(c, L1, "#3f8a55", 90, 34, "b1"); c.restore();
    quien(150, L1(150) + 4 - baja * 0.2, 330, edades[0], 452, 936, 218, BLANCO, CELESTE, 0);
    c.save(); c.translate(0, baja); loma(c, L2, "#2a6a45", "#3f8a55"); briznas(c, L2, "#2a6a45", 90, 40, "b2"); c.restore();
    quien(590, L2(590) + 4, 360, edades[1], 830, 1046, 196, AMARILLO, NARANJA, 2);
    c.save(); c.translate(0, baja); suelo(c); c.restore();
  }, [t, sube, edades]);
  return <AbsoluteFill><Lienzo dibuja={atras} />{children}<Lienzo dibuja={escena} /></AbsoluteFill>;
};
const L3 = (x: number) => 1772 + 26 * Math.sin(x / 210 + 1.2) + 7 * Math.sin(x / 64);
/** La loma de adelante: queda quieta entre la caminata y los mapas */
export const suelo = (c: C) => { loma(c, L3, "#1d5237", "#2f7550"); briznas(c, L3, "#1d5237", 120, 46, "b3"); };

// La caminata: dos tiras de cielo, cada una con su camino
const caminoVerde = (c: C, y: number, hasta: number) => {
  c.fillStyle = "#5ca56c"; c.beginPath(); c.moveTo(0, hasta); for (let x = 0; x <= 1080; x += 6) c.lineTo(x, piso(y, x) - 5); c.lineTo(1080, hasta); c.fill();
  c.fillStyle = "#2a6a45"; c.beginPath(); c.moveTo(0, hasta); for (let x = 0; x <= 1080; x += 6) c.lineTo(x, piso(y, x)); c.lineTo(1080, hasta); c.fill(); briznas(c, (x) => piso(y, x), "#2a6a45", 110, 26, `cv${y}`);
};
const fondoVida = (c: C) => {
  c.fillStyle = CIELO_ARRIBA; c.fillRect(0, 0, 1080, 1920); pliego(c, 610, "#2a83c1", "#3b92ce", 22, 0.4); nube(c, 40, 650, 420, 26, 0.24, "v1"); nube(c, 600, 690, 420, 28, 0.24, "v2");
  caminoVerde(c, 868, 906);
  c.fillStyle = "#1a6baa"; c.beginPath(); c.moveTo(0, 1500); for (let x = 0; x <= 1080; x += 8) c.lineTo(x, 904 + 3 * Math.sin(x / 90)); c.lineTo(1080, 1500); c.fill();
  c.save(); c.beginPath(); c.rect(0, 1040, 1080, 300); c.clip(); pliego(c, 1086, "#2a83c1", "#3b92ce", 20, 3.2); nube(c, 380, 1120, 460, 26, 0.24, "v3"); c.restore();
  caminoVerde(c, 1306, 1920);
};
export const VIDA_PAPEL: TemaVida = {
  fondo: fondoVida, cuerpo: CUERPO, filo: CUERPO, previa: "#1c5a5c", previaFilo: "#1c5a5c", previaAlfa: 0.62, caba: [BLANCO, CELESTE], chaco: [AMARILLO, NARANJA], tinta: BLANCO, nota: BLANCO, bajaChaco: 14, cometa: (c, x, y, w, a, b, giro, s, cola, t) => hexagonal(c, x, y + 16, w * 0.88, a, b, giro, s, cola * 0.9, t),
};
export const MAPAS_PAPEL: TemaMapas = {
  // Más oscuro que el del comienzo: el país y las notas tienen que leerse hasta abajo, y termina en el color con que empieza la caminata
  fondo: (c) => { c.fillStyle = "#0f4a79"; c.fillRect(0, 0, 1080, 1920); pliego(c, 640, "#115284", "#1c679f", 26, 0.4); pliego(c, 1180, "#13598f", "#2070ab", 30, 2.1); pliego(c, 1560, CIELO_ARRIBA, "#2477b7", 22, 4.4); nubes(c, 0, 0.3); }, color: "#115284", caba: BLANCO, chaco: AMARILLO, tinta: BLANCO, nota: BLANCO, pais: "#8accf2", paisBase: "#5fb0e0", papel: 0.17,
  cola: (c, x, y, a, b, dx, largo, t) => { const p = (u: number) => [x + dx * u + Math.sin(u * 6 - t * 2.4) * 15 * u, y + largo * u] as const; c.strokeStyle = a; c.lineWidth = 3.5; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(...p(i / 20)); c.stroke(); for (let i = 1; i <= 4; i++) { const [q, z] = p(i / 4), l = 20; c.save(); c.translate(q, z); c.rotate(0.35 * Math.sin(i * 2 + t * 2)); c.fillStyle = i % 2 ? b : a; c.beginPath(); c.moveTo(0, 0); c.lineTo(-l, -l * 0.55); c.lineTo(-l * 0.8, l * 0.5); c.lineTo(0, 0); c.lineTo(l * 0.95, -l * 0.35); c.lineTo(l * 0.75, l * 0.62); c.closePath(); c.fill(); c.restore(); } },
  segundos: [CELESTE, NARANJA],
};
