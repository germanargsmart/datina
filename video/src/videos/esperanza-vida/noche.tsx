// "La noche" (27 de diciembre de 2026): el autor pidió otra de cielo, "nubes, estrellas, luna quizás, algo así, muy sutil, creativo".
// Cada estrella es una persona y su altura, los años. Las nubes llegan hasta ahí, y la luna ilumina la franja que separa los dos lugares.
// En el cielo no hay ninguna estrella de adorno: son cien por lugar. Las nubes se calculan punto por punto, con azar de semilla fija.
import { loadFont } from "@remotion/google-fonts/Piazzolla";
import React from "react";
import { AbsoluteFill, random } from "remotion";
import datos from "../../datos/esperanza-vida.json";
import vidas from "../../datos/cien-vidas.json";
import { mono } from "../comercio-afiches/materiales";
import { az, CABA, CHACO, Lienzo, MENOS, mezclar, SI, SIN, Texto } from "./cien-vidas";

loadFont("normal", { weights: ["500", "600"], subsets: ["latin"] });
type C = CanvasRenderingContext2D;
type RGB = readonly [number, number, number];
const CLARO = "#f3f1ea", PLATA = "#d3e4ea", DURAZNO = "#f2b48c";
const T = (p: React.ComponentProps<typeof Texto>) => <Texto peso={600} color={CLARO} {...p} />;

// Ruido suave, para las nubes y las manchas de la luna
const TABLA = Array.from({ length: 512 }, (_, i) => random(`noche${i % 256}`)), PASO = TABLA.map((v) => Math.floor(v * 256));
const ruido = (x: number, y: number) => {
  const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const g = (i: number, j: number) => TABLA[(PASO[(X + i) & 255] + Y + j) & 255];
  return (g(0, 0) * (1 - a) + g(1, 0) * a) * (1 - b) + (g(0, 1) * (1 - a) + g(1, 1) * a) * b;
};
const capas = (x: number, y: number, n: number) => { let s = 0, k = 0.5, t = 0; for (let i = 0; i < n; i++) { s += k * ruido(x + i * 17.3, y + i * 9.1); t += k; x *= 2.03; y *= 2.03; k *= 0.52; } return s / t; };
// Globitos: el ruido doblado da el borde redondo de las nubes altas
const globos = (x: number, y: number) => { let s = 0, k = 0.5, t = 0; for (let i = 0; i < 5; i++) { s += k * (1 - Math.abs(2 * ruido(x + i * 31.7, y + i * 11.9) - 1)); t += k; x *= 2.05; y *= 2.05; k *= 0.5; } return s / t; };
const suave = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

type Banco = { techo: (x: number) => number; desde: number; hasta: number; luna: readonly [number, number]; luz: RGB; medio: RGB; sombra: RGB; onda: number; escala: number; borde: number; corre: number; filo: number; alfa?: number; aplasta?: number; pierde?: number; piso?: (x: number) => number; orilla?: boolean };
const nubes = (c: C, b: Banco) => {
  const { data: d } = c.getImageData(0, 0, 1080, 1920), im = c.createImageData(1080, 1920), o = im.data;
  for (let x = 0; x < 1080; x++) {
    const t = b.techo(x), piso = b.piso?.(x), lado = b.orilla ? suave(6, 66, x) * (1 - suave(918, 924, x)) : 1;
    for (let y = Math.max(0, Math.floor(b.desde)); y < b.hasta; y++) {
      const p = (y * 1080 + x) * 4, h = y - t; let a = 0, R = 0, G = 0, B = 0;
      if (h > -b.onda) {
        const q = b.aplasta ?? 1.5, X = x / b.escala + b.corre, Y = (y / b.escala) * q, w = capas(X * 0.7, Y * 0.7 + 40, 3) * 0.9, n = globos(X + w, Y + w), e = h + (n - 0.59) * 2 * b.onda;
        a = suave(-b.borde, b.borde, e) * (b.alfa ?? 1) * (b.pierde ? Math.exp(-((Math.max(0, h) / b.pierde) ** 2)) : 1) * (piso === undefined ? 1 : 1 - suave(2, 26, y - piso)) * lado;
        if (a > 0) {
          const L = Math.hypot(b.luna[0] - x, b.luna[1] - y), lx = ((b.luna[0] - x) / L) * 0.16, ly = ((b.luna[1] - y) / L) * 0.16;
          const relieve = (n - globos(X + w + lx, Y + w + ly * q)) * 2.1, cerca = 0.35 + 0.65 * Math.exp(-L / 620), hondo = Math.exp(-Math.max(0, e) / 260);
          const l = Math.min(1, Math.max(0, (Math.exp(-Math.max(0, e) / b.filo) * 0.85 + relieve * 0.9 * hondo + 0.16 * hondo) * cerca));
          const m = Math.min(1, l * 2), s = Math.max(0, l * 2 - 1), f = (i: 0 | 1 | 2) => (b.sombra[i] + (b.medio[i] - b.sombra[i]) * m) * (1 - s) + b.luz[i] * s;
          R = f(0); G = f(1); B = f(2);
        }
      }
      o[p] = d[p] * (1 - a) + R * a; o[p + 1] = d[p + 1] * (1 - a) + G * a; o[p + 2] = d[p + 2] * (1 - a) + B * a; o[p + 3] = 255;
    }
  }
  c.putImageData(im, 0, 0, 0, Math.max(0, Math.floor(b.desde)), 1080, b.hasta - Math.floor(b.desde));
};
const cielo = (c: C, tonos: readonly (readonly [number, string])[], [lx, ly]: readonly [number, number], halo: number) => {
  const g = c.createLinearGradient(0, 0, 0, 1920); tonos.forEach(([p, t]) => g.addColorStop(p, t)); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  const r = c.createRadialGradient(lx, ly, 0, lx, ly, halo); r.addColorStop(0, "rgba(236,238,226,.5)"); r.addColorStop(0.25, "rgba(214,226,224,.2)"); r.addColorStop(0.6, "rgba(180,206,212,.06)"); r.addColorStop(1, "rgba(180,206,212,0)"); c.fillStyle = r; c.fillRect(0, 0, 1080, 1920);
};
const luna = (c: C, x0: number, y0: number, r: number) => {
  const n = Math.ceil(r * 2 + 6), k = document.createElement("canvas"); k.width = k.height = n; const q = k.getContext("2d")!, im = q.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x - n / 2) / r, v = (y - n / 2) / r, z = Math.hypot(u, v), p = (y * n + x) * 4, e = 1 + 0.35 * z * z;
    const mar = suave(0.5, 0.66, capas(u * e * 1.7 + 5.2, v * e * 1.7 + 2.4, 5)), grano = capas(u * e * 9, v * e * 9, 4) - 0.5, b = (1 - 0.2 * mar + 0.12 * grano) * (1 - 0.2 * z ** 5);
    im.data[p] = 250 * b; im.data[p + 1] = 244 * b; im.data[p + 2] = 228 * b; im.data[p + 3] = 255 * suave(1, 1 - 2.2 / r, z);
  }
  q.putImageData(im, 0, 0); c.drawImage(k, x0 - n / 2, y0 - n / 2);
};
const estrella = (c: C, x: number, y: number, r: number, color: string, al = 1) => {
  c.save(); c.globalAlpha = al; const g = c.createRadialGradient(x, y, 0, x, y, r * 6); g.addColorStop(0, color); g.addColorStop(0.13, color); g.addColorStop(0.2, `${color}48`); g.addColorStop(0.42, `${color}14`); g.addColorStop(1, `${color}00`); c.fillStyle = g; c.fillRect(x - r * 6, y - r * 6, r * 12, r * 12); c.restore();
};
const grano = (c: C) => { const im = c.getImageData(0, 0, 1080, 1920), d = im.data; for (let i = 0, s = 7; i < d.length; i += 4) { s = (s * 16807) % 2147483647; const v = ((s / 2147483647) - 0.5) * 7; d[i] += v; d[i + 1] += v; d[i + 2] += v; } c.putImageData(im, 0, 0); };
const HORA = [[0, "#0b1519"], [0.35, "#14262c"], [0.62, "#2c454b"], [0.78, "#6d7672"], [0.86, "#b08f7e"], [1, "#3a3334"]] as const;

// 1. El gancho: la luna asoma entre las nubes y cada estrella está a la altura de sus años
const LG = [742, 1262] as const, PAIS = mezclar(vidas.pais.cien, "orden");
const dGancho = (c: C) => {
  cielo(c, HORA, LG, 900);
  PAIS.forEach((v, i) => { let x = 40 + ((i * 61.8034) % 100) * 10; const y = 1800 - v * 9.1; if (Math.hypot(x - LG[0], y - LG[1]) < 215) x = x < LG[0] ? x - 230 : x + 215; estrella(c, x, y, az(`nr${i}`, 2.2, 4.4), i % 4 ? "#fffaf0" : "#ffdcb8", az(`na${i}`, 0.6, 1)); });
  luna(c, LG[0], LG[1], 168);
  const base = { luna: LG, onda: 95, borde: 20, filo: 26, desde: 1100, hasta: 1920 };
  nubes(c, { ...base, techo: (x) => 1395 + 60 * Math.sin(x / 230 + 2), luz: [238, 236, 224], medio: [142, 152, 152], sombra: [74, 88, 92], escala: 250, corre: 3.1, alfa: 0.9 });
  nubes(c, { ...base, techo: (x) => 1545 + 55 * Math.sin(x / 190 + 0.4), luz: [226, 214, 200], medio: [116, 116, 116], sombra: [42, 56, 61], escala: 320, corre: 11.4 });
  nubes(c, { ...base, techo: (x) => 1720 + 40 * Math.sin(x / 260 + 4), luz: [170, 160, 152], medio: [70, 76, 79], sombra: [17, 27, 31], escala: 420, corre: 23.8 });
  grano(c);
};
const Gancho: React.FC = () => <AbsoluteFill><Lienzo dibuja={dGancho} /><T y={290} t={88}>El lugar donde nacés<br />puede definir</T><T y={486} t={186} w={940}>cuántos<br />años vivís</T></AbsoluteFill>;

// 2. La comparación: las nubes llegan hasta las cien estrellas de cada lugar, y la luna ilumina lo que asoma
const BASE = 1400, K = 7.3, X0 = 64, PX = 8.6, LC = [852, 655] as const, xDe = (i: number) => X0 + 6 + i * PX;
// De la vida más larga a la más corta
const DE_MAYOR = { caba: [...vidas.caba.cien].sort((a, b) => b - a), chaco: [...vidas.chaco.cien].sort((a, b) => b - a) };
const techo = (l: readonly number[]) => (x: number) => { const q = Math.min(98.999, Math.max(0, (x - X0 - 6) / PX)), i = Math.floor(q), v = l[i] + (l[i + 1] - l[i]) * (q - i); return x > xDe(99) ? BASE - l[99] * K + (x - xDe(99)) * 3 : BASE - v * K; };
const dCompara = (c: C) => {
  cielo(c, [[0, "#0b1519"], [0.4, "#16292f"], [0.62, "#2b4248"], [0.73, "#5b6563"], [0.8, "#10191d"], [1, "#0b1215"]], LC, 760);
  c.font = `500 24px ${mono}`; c.strokeStyle = "rgba(243,241,234,.13)"; c.lineWidth = 2; for (const e of [20, 40, 60, 80, 100]) { const y = BASE - e * K; c.beginPath(); c.moveTo(64, y); c.lineTo(e === 80 ? 735 : 925, y); c.stroke(); }
  luna(c, LC[0], LC[1], 60);
  nubes(c, { techo: (x) => 1335 + 26 * Math.sin(x / 210 + 1), desde: 1180, hasta: 1560, luna: LC, luz: [190, 200, 196], medio: [84, 102, 106], sombra: [20, 33, 38], onda: 62, escala: 260, borde: 18, filo: 26, corre: 8.3, alfa: 0.75 });
  const comun = { orilla: true, luna: LC, onda: 13, borde: 5, desde: 560, hasta: 1500, aplasta: 1.2 };
  nubes(c, { ...comun, techo: techo(DE_MAYOR.caba), luz: [240, 246, 246], medio: [176, 200, 208], sombra: [104, 134, 145], escala: 120, corre: 5.5, filo: 130, piso: techo(DE_MAYOR.chaco) });
  nubes(c, { ...comun, techo: techo(DE_MAYOR.chaco), luz: [250, 206, 174], medio: [150, 122, 112], sombra: [44, 60, 65], escala: 170, corre: 17.2, filo: 34, pierde: 210, alfa: 0.92 });
  const g = c.createLinearGradient(0, 1330, 0, 1450); g.addColorStop(0, "rgba(11,18,21,0)"); g.addColorStop(1, "#0b1215"); c.fillStyle = g; c.fillRect(0, 1330, 1080, 590);
  // las que terminan muy pronto van tenues: no se señala a nadie
  DE_MAYOR.caba.forEach((v, i) => estrella(c, xDe(i), BASE - v * K, 2.1, "#ffffff", v < 5 ? 0.25 : 0.95));
  DE_MAYOR.chaco.forEach((v, i) => estrella(c, xDe(i), BASE - v * K, 2.1, "#ffd9b8", v < 5 ? 0.25 : 0.95));
  c.fillStyle = "rgba(243,241,234,.7)"; for (const e of [20, 40, 60, 80, 100]) c.fillText(`${e}`, 940, BASE - e * K + 8);
  grano(c);
};
const Pie: React.FC<{ nota: string; fuente: string }> = ({ nota, fuente }) => <div style={{ position: "absolute", left: 64, width: 846, bottom: 326, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.4, color: "#c9d3d3" }}><div>{nota}</div><div>Fuente: {fuente}</div></div>;
const Comparacion: React.FC = () => (
  <AbsoluteFill><Lienzo dibuja={dCompara} />
    <T y={250} t={200} color={PLATA}>{CABA}<span style={{ fontSize: 66 }}> años</span></T><T y={452} t={48} color={PLATA}>Ciudad de Buenos Aires</T>
    <T x={620} y={250} w={400} t={200} color={DURAZNO}>{CHACO}<span style={{ fontSize: 66 }}> años</span></T><T x={620} y={452} w={300} t={48} color={DURAZNO}>Chaco</T>
    <T x={625} y={742} w={300} t={56} alinea="right">más de<br />{MENOS} años</T>
    <Pie nota={`Cien personas nacidas en cada lugar. ${SI}`} fuente={`INDEC, ${datos.fin.periodo}, por jurisdicción de residencia`} />
  </AbsoluteFill>
);

// 3. La cobertura: cien estrellas iguales por lugar, repartidas al azar. Se encienden las que no tienen
const LS = [866, 318] as const;
const dCobertura = (c: C) => {
  cielo(c, [[0, "#0b1519"], [0.45, "#13242a"], [0.75, "#24393f"], [1, "#0b1215"]], LS, 620); luna(c, LS[0], LS[1], 48);
  ([[610, SIN.chaco, "nch"], [1120, SIN.caba, "ncb"]] as const).forEach(([y0, n, s]) => {
    nubes(c, { techo: (x) => y0 + 268 + 14 * Math.sin(x / 170 + y0), desde: y0 + 180, hasta: y0 + 480, luna: LS, luz: [214, 220, 214], medio: [104, 122, 126], sombra: [32, 50, 56], onda: 34, escala: 190, borde: 14, filo: 20, corre: y0, alfa: 0.6, pierde: 70 });
    const luz = new Set(mezclar(Array.from({ length: 100 }, (_, i) => i), s).slice(0, n));
    for (let i = 0; i < 100; i++) { const si = luz.has(i), x = 88 + (i % 20) * 43.4 + az(`${s}x${i}`, -13, 13), y = y0 + Math.floor(i / 20) * 52 + az(`${s}y${i}`, -14, 14); estrella(c, x, y, si ? 6.6 : 3.4, si ? "#ffc58f" : "#a9c0c6", si ? 1 : 0.55); }
  });
  const g = c.createLinearGradient(0, 1400, 0, 1500); g.addColorStop(0, "rgba(11,18,21,0)"); g.addColorStop(1, "#0b1215"); c.fillStyle = g; c.fillRect(0, 1400, 1080, 520);
  grano(c);
};
const Cobertura: React.FC = () => (
  <AbsoluteFill><Lienzo dibuja={dCobertura} /><T y={258} t={60}>Sin obra social, prepaga<br />ni plan estatal</T>
    {([[SIN.chaco, "en Chaco", 424], [SIN.caba, "en la Ciudad de Buenos Aires", 934]] as const).map(([n, l, y]) => (
      <div key={l} style={{ position: "absolute", left: 64, top: y, display: "flex", alignItems: "center", gap: 24 }}><T x={0} y={0} t={160} color={DURAZNO} w={190}>{n}</T><T x={212} y={34} t={48} w={680}>de cada 100<br />{l}</T></div>
    ))}
    <Pie nota="Estos datos no muestran la causa" fuente={datos.fuentes.cobertura} />
  </AbsoluteFill>
);
export const NOCHES: Record<string, React.FC> = { "noche-1": Gancho, "noche-2": Comparacion, "noche-3": Cobertura };
