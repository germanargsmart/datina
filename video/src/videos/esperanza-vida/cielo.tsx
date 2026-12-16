// El reel en el cielo de los barriletes (27 de diciembre de 2026). El autor eligió este mundo ("me gusta este"): cielo con nubes, barriletes de
// rombo y lomas verdes. Pidió sumar "las personas con barrilete", una vuelta de tuerca a los gráficos y un lugar más en la cobertura.
// Los años: dos vidas que se caminan. La cobertura: un barrilete por lugar, y la cola de moños llega hasta la cifra.
import React, { useCallback } from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import vidas from "../../datos/cien-vidas.json";
import cobertura from "../../datos/cobertura-salud.json";
import datos from "../../datos/esperanza-vida.json";
import { Firma, mono } from "../comercio-afiches/materiales";
import { az, CABA, CHACO, Lienzo, MENOS, mezclar, Texto } from "./cien-vidas";
import { cajaCH, CON, D_CHACO, D_PAIS, PUNTO_CA } from "./grabado";
import { barrilete, loma as lomaPlana, Nubes, PAPEL } from "./mundos";
import { briznas } from "./papel";
import { aContraluz } from "./persona";
import { C as CORTE, E, M } from "./tiempos";
import { Caminata, cerro, lejos, piso, type TemaVida } from "./vida";

type C = CanvasRenderingContext2D;
type P = [number, number];
const BLANCO = "#ffffff", AMARILLO = "#ffd04a", CELESTE = "#56b0e8", NARANJA = "#e2552f", VERDE = "#0f8f86", CUERPO = "#0c2a3f", FILO = "#d9efff";
const va = (f: number, en: number, dura: number, suave = Easing.out(Easing.cubic)) => interpolate(f, [en, en + dura], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave });
const IDA = Easing.inOut(Easing.cubic), mezcla = (a: number, b: number, u: number) => a + (b - a) * u;
const Ver: React.FC<{ v: number; children: React.ReactNode }> = ({ v, children }) => (v > 0 ? <div style={{ position: "absolute", inset: 0, opacity: v, transform: `translateY(${(1 - v) * 16}px)` }}>{children}</div> : null);
const Nota: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => <div style={{ position: "absolute", left: 64, width: 860, top: y, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.4, color: BLANCO }}>{children}</div>;

const ondula = (y: number, amp: number, s: number) => (x: number) => y + amp * Math.sin(x / 230 + s) + amp * 0.35 * Math.sin(x / 89 + s * 2);
const loma = (c: C, y: (x: number) => number, arriba: string, abajo: string, s: string) => {
  const g = c.createLinearGradient(0, y(540) - 20, 0, y(540) + 360); g.addColorStop(0, arriba); g.addColorStop(1, abajo); c.fillStyle = g;
  c.beginPath(); c.moveTo(-10, 2600); for (let x = -10; x <= 1090; x += 8) c.lineTo(x, y(x)); c.lineTo(1090, 2600); c.fill(); briznas(c, y, arriba, 120, 26, s);
};
const FRENTE = ondula(1716, 20, 1.2), frente = (c: C) => loma(c, FRENTE, "#2c6040", "#1d4630", "f");
/** El hilo, de la mano al cruce de las cañas */
const hilo = (c: C, [mx, my]: P, x: number, y: number, comba = 0.75) => { c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 1.7; c.beginPath(); c.moveTo(mx, my); c.quadraticCurveTo(mx + (x - mx) * comba, my - (my - y) * 0.28, x, y); c.stroke(); };
const gente = (c: C, x: number, y: number, edad: number, H: number, bufanda?: string): P => aContraluz(c, x, y, { edad, fase: 0.6 + x, H, brazo: 1, quieta: 0.92 }, { cuerpo: CUERPO, filo: FILO, bufanda });

// ─── La portada: la que eligió el autor, tal cual (BarriletesA de ./mundos.tsx), sin personas. En el cuadro 0 es la misma imagen ───
const VIENE = (x: number, t: number, v: number, s: number) => x * (Math.sin(t * v + s) - Math.sin(s)); // el vaivén arranca en cero
const Portada: React.FC<{ t: number; sube: number }> = ({ t, sube }) => {
  const dibuja = useCallback((c: C) => {
    const X = 520, B = 1745, K = 8.2;
    c.save(); c.translate(0, sube * 130);
    const p = mezclar(vidas.pais.cien, "orden").map((v, i) => ({ v, i, x: 50 + ((i * 61.8034) % 100) * 9.8 + az(`bx${i}`, -12, 12) + VIENE(10, t, az(`bv${i}`, 0.8, 1.5), i), y: B - v * K + VIENE(8, t, az(`bu${i}`, 0.9, 1.7), i * 2) })).filter((q) => q.v >= 3);
    p.forEach(({ x, y, i }) => { c.strokeStyle = "rgba(255,255,255,.72)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(X, B); c.quadraticCurveTo(X + (x - X) * az(`bc${i}`, 0.55, 0.8), B - (B - y) * 0.28, x, y + 22); c.stroke(); });
    p.sort((q, r) => B - r.v * K - (B - q.v * K)).forEach(({ x, y, i }) => barrilete(c, x, y, az(`bw${i}`, 48, 70), ...PAPEL[i % 6], az(`bg${i}`, -0.32, 0.32) + VIENE(0.07, t, 1.6, i), `b${i}`, az(`bk${i}`, 60, 110)));
    lomaPlana(c, 1735, "#3f7d4a", 12, 210); c.fillRect(0, 1900, 1080, 200); c.restore(); lomaPlana(c, 1800 + sube * 50, "#2c6040", 16, 150);
  }, [t, sube]);
  return <AbsoluteFill style={{ background: "linear-gradient(180deg, #1260a0 0, #2580c0 640px, #74b9e4 1250px, #dff0f4 1660px)" }}><Nubes opacidad={0.5} /><Lienzo dibuja={dibuja} /></AbsoluteFill>;
};

// ─── Los años: el mismo camino que ya se veía, sobre dos lomas ───────────────────────────────────────────────────
const VIDA: TemaVida = {
  fondo: (c) => {
    lejos(c, 846, 44, "rgba(122,178,150,.55)", 1.1); cerro(c, 868, [[0, "#5b9d64"], [0.35, "#437f50"], [1, "#35704a"]], 1330); briznas(c, (x) => piso(868, x), "#5b9d64", 110, 22, "va");
    cerro(c, 1306, [[0, "#3a7a4c"], [0.5, "#2c6040"], [1, "#24523a"]], 1760); briznas(c, (x) => piso(1306, x), "#3a7a4c", 110, 24, "vb");
  },
  cuerpo: CUERPO, filo: FILO, previa: "#0e3f5e", previaFilo: "#0e3f5e", previaAlfa: 0.42, caba: [BLANCO, CELESTE], chaco: [AMARILLO, NARANJA], tinta: BLANCO, nota: BLANCO, bajaChaco: 0, cometa: barrilete,
};

// ─── La cobertura: un chico y un barrilete por lugar. Lo que mide es la cola, desde el pasto: un moño cada dos personas de cien ───
const CADA = 2, PASTO = 1385, KM = 8.4, ANCHO = 112, ALTO = ANCHO * 1.32;
const LUGARES = [
  { id: "caba", x: 140, nombre: <>Ciudad de<br />Buenos Aires</>, color: [BLANCO, CELESTE] }, { id: "cordoba", x: 416, nombre: "Córdoba", color: ["#ffe9b0", VERDE] }, { id: "chaco", x: 688, nombre: "Chaco", color: [AMARILLO, NARANJA] },
] as const;
const mono2 = (c: C, x: number, y: number, a: string, b: string, giro: number) => {
  c.save(); c.translate(x, y); c.rotate(giro); const l = 23, h = 7.4;
  for (const [s, col] of [[-1, a], [1, b]] as const) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * l * 0.5, -h * 1.1, s * l, -h); c.lineTo(s * l * 0.86, 0); c.lineTo(s * l, h); c.quadraticCurveTo(s * l * 0.5, h * 1.1, 0, 0); c.fill(); }
  c.restore();
};
type Estado = { t: number; nombres: readonly number[]; n: readonly number[]; ver: readonly number[]; pais: number };
const Monos: React.FC<Estado> = ({ t, nombres, n, ver, pais }) => {
  const [n0, n1, n2] = n, [v0, v1, v2] = nombres;
  const dibuja = useCallback((c: C) => {
    const ns = [n0, n1, n2], vs = [v0, v1, v2], baja = pais * 760, suelta = Math.max(0, 1 - pais * 3.2);
    if (pais > 0) {
      const a = Math.min(1, Math.max(0, (pais - 0.3) / 0.4)); c.save(); c.globalAlpha = a; c.shadowColor = "rgba(6,34,60,.35)"; c.shadowBlur = 22; c.shadowOffsetY = 8; c.fillStyle = "#8cc795"; c.fill(new Path2D(D_PAIS)); c.shadowColor = "transparent"; c.fillStyle = AMARILLO; c.fill(new Path2D(D_CHACO)); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.6; c.lineJoin = "round"; c.stroke(new Path2D(D_PAIS)); c.restore();
    }
    c.save(); c.translate(0, baja); loma(c, (x) => PASTO + 4 * Math.sin(x / 120), "#4f9159", "#2f6d47", "m"); c.restore();
    LUGARES.forEach(({ id, x, color: [a, b] }, i) => {
      if (vs[i] <= 0) return;
      const fin = PASTO - ns[i] * KM, X = x + 5 * Math.sin(t * 1.1 + i * 2) * Math.min(1, ns[i] / 20), px = x + 92, py = PASTO + 8 + baja;
      const meta: P | null = id === "caba" ? [PUNTO_CA[0], PUNTO_CA[1]] : id === "chaco" ? [(cajaCH.x0 + cajaCH.x1) / 2 + 8, (cajaCH.y0 + cajaCH.y1) / 2 + 10] : null;
      const w = meta ? mezcla(ANCHO, 54, pais) : ANCHO, kx = meta ? mezcla(X, meta[0], pais) : X + pais * 120, ky = meta ? mezcla(fin, meta[1], pais) : fin - pais * 900, tip = ky - w * 1.32;
      c.save(); c.globalAlpha = vs[i];
      if (suelta > 0) {
        c.save(); c.globalAlpha = vs[i] * suelta; const cuantos = ns[i] / CADA; c.strokeStyle = b; c.lineWidth = 2.5; c.beginPath();
        const cola = (y: number) => mezcla(X, x, Math.min(1, (y - fin) / 260)) + 7 * Math.sin(y / 62 + t * 2 + i) * Math.min(1, (y - fin) / 90) * Math.min(1, (PASTO - y) / 60);
        for (let y = fin; y <= PASTO; y += 8) c.lineTo(cola(y), y); c.stroke();
        for (let k = 0; k < Math.floor(cuantos + 1e-6); k++) { const y = PASTO - (k + 0.5) * CADA * KM; mono2(c, cola(y), y, k % 2 ? a : b, k % 2 ? a : b, 0.16 * Math.sin(k * 1.9 + t * 2 + i)); }
        c.restore();
      }
      const mano = aContraluz(c, px, py, { edad: 10, fase: 0.6 + i, H: 236, brazo: 1, quieta: 0.92 }, { cuerpo: CUERPO, filo: FILO, alfa: 0 });
      if (suelta > 0) { c.save(); c.globalAlpha = vs[i] * suelta; hilo(c, mano, kx, tip + w * 0.48, 0.86); c.restore(); }
      if (!meta) c.globalAlpha *= Math.max(0, 1 - pais * 1.4);
      barrilete(c, kx, tip, w, a, b, 0.05 * Math.sin(t * 1.7 + i) * (1 - pais), id, 0);
      c.globalAlpha = vs[i]; gente(c, px, py, 10, 236, a); c.restore();
    });
  }, [t, n0, n1, n2, v0, v1, v2, pais]);
  const sale = Math.max(0, 1 - pais * 4);
  return (
    <><Lienzo dibuja={dibuja} />
      {LUGARES.map(({ id, x, nombre }, i) => <React.Fragment key={id}>
        <Ver v={nombres[i] * sale}><Texto x={x - 76} w={300} y={PASTO + 26} t={42} color={BLANCO}>{nombre}</Texto></Ver>
        <Ver v={ver[i] * sale}><Texto x={x + 66} w={220} y={PASTO - CON[id] * KM - ALTO + 6} t={128} color={BLANCO}>{CON[id]}</Texto></Ver>
      </React.Fragment>)}</>
  );
};

// ─── Las cuatro escenas ──────────────────────────────────────────────────────────────────────────────────────────
type Esc = React.FC<{ f: number }>;
const Comienzo: Esc = ({ f }) => {
  const e = E.campo, sale = 1 - va(f, e.no - 6, 6);
  return (
    <><Portada t={f / 30} sube={va(f, e.no - 12, 60, IDA)} />
      {sale > 0 ? <div style={{ opacity: sale }}><Texto y={290} t={92} color={BLANCO}>El lugar donde nacés<br />puede definir</Texto><Texto y={492} t={196} w={940} color={BLANCO}>cuántos<br />años vivís</Texto></div> : null}
      <Ver v={va(f, e.no, 6)}><Texto y={262} t={78} color={BLANCO}>No es una exageración</Texto></Ver><Ver v={va(f, e.segun, 6)}><Texto y={384} t={54} color={BLANCO}>Según los datos del INDEC,</Texto></Ver>
      <Ver v={va(f, e.diferencia, 6)}><Texto y={446} t={54} color={BLANCO}>la diferencia en la esperanza<br />de vida llega a</Texto></Ver>
      <Ver v={va(f, e.mas, 6)}><Texto y={576} t={196} w={940} color={AMARILLO}>más de<br />{MENOS} años</Texto><Nota y={996}>Fuente: INDEC, {datos.fin.periodo}, por jurisdicción de residencia</Nota></Ver></>
  );
};
const Camina: Esc = ({ f }) => {
  const ini = CORTE.camina + 8, llega = M.n79 + 2, u = Math.min(1, Math.max(0, (f - ini) / (llega - ini))), s = u < 0.12 ? (u * u) / 0.24 : u - 0.06, p = Math.min(1, s / 0.94);
  return <Caminata sinMarco tema={VIDA} anios={p * datos.fin.caba + (u >= 1 ? Math.min(2.5, (f - llega) / 6) : 0)} resta={va(f, E.camina.resta, 12)} t={f / 30} />;
};
const Cobertura: Esc = ({ f }) => {
  const e = E.cobertura, p = E.pais, titulo = va(f, e.titulo, 6), dos = va(f, p.dos, 6), pais = va(f, p.dos, 34, IDA), sale = 1 - Math.min(1, dos * 2), llega = Math.max(0, (pais - 0.75) / 0.25), cba = M.n84 + 22;
  const y1 = (cajaCH.y0 + cajaCH.y1) / 2, y2 = PUNTO_CA[1];
  const resumen = (y: number, nombre: string, anios: number, n: number) => <><Texto x={626} w={330} y={y} t={46} color={BLANCO}>{nombre}</Texto><Texto x={626} w={330} y={y + (nombre.length > 12 ? 100 : 54)} t={40} color={BLANCO}>{anios} años<br />{n} de cada 100<br />con cobertura</Texto></>;
  return (
    <><Monos t={f / 30} pais={pais} nombres={[va(f, E.cambia.un, 10), va(f, E.cambia.un + 4, 10), va(f, Math.max(E.cambia.otro, E.cambia.un + 8), 10)]}
        n={[CON.caba * va(f, e.laTienen, M.n84 + 20 - e.laTienen, IDA), CON.cordoba * va(f, cba - 6, 26, IDA), CON.chaco * va(f, e.enChaco, M.n48 + 16 - e.enChaco, IDA)]} ver={[va(f, e.n84, 5), va(f, cba + 12, 5), va(f, e.n48, 5)]} />
      <Ver v={va(f, E.cambia.que, 6) * Math.max(0, 1 - titulo * 2)}><Texto y={258} t={68} color={BLANCO}>¿Qué más cambia<br />entre un lugar y el otro?</Texto></Ver>
      <Ver v={Math.max(0, titulo * 2 - 1) * sale}><Texto y={258} t={80} color={BLANCO}>La cobertura de salud</Texto></Ver>
      <Ver v={va(f, e.laTienen, 6) * sale}><Texto y={356} t={50} color={BLANCO}>La tienen, de cada 100 personas</Texto></Ver>
      <Ver v={va(f, e.pie, 8) * sale}><Nota y={1512}><div>Con obra social, prepaga o plan estatal</div><div>Cada moño, {CADA} de cada 100. Fuente: {cobertura.fuente}</div></Nota></Ver>
      <Ver v={Math.max(0, dos * 2 - 1)}><Texto y={258} t={65} color={BLANCO}>Dos realidades muy distintas</Texto></Ver><Ver v={va(f, p.dentro, 6)}><Texto y={328} t={65} color={BLANCO}>dentro del mismo país</Texto></Ver>
      <Ver v={llega}><svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}><path d={`M${cajaCH.x1 + 8} ${y1}H612M${PUNTO_CA[0] + 34} ${y2}H612`} stroke={BLANCO} strokeWidth={3} fill="none" /></svg>{resumen(y1 - 25, "Chaco", CHACO, CON.chaco)}{resumen(y2 - 25, "Ciudad de Buenos Aires", CABA, CON.caba)}</Ver></>
  );
};
const LOMA2 = ondula(1500, 18, 3.6);
const Pregunta: Esc = ({ f }) => {
  const e = E.pregunta, t = f / 30;
  const dibuja = useCallback((c: C) => {
    loma(c, LOMA2, "#4f9159", "#2f6d47", "q");
    for (const [x, edad, kx, ky, w, a, b, d] of [[150, CABA, 430, 930, 150, BLANCO, CELESTE, 0], [560, CHACO, 806, 1000, 138, AMARILLO, NARANJA, 2]] as const) {
      const X = kx + 18 * Math.sin(t * 0.9 + d), Y = ky + 13 * Math.sin(t * 1.4 + d), y = LOMA2(x) + 8, m = aContraluz(c, x, y, { edad, fase: 0.6 + x, H: 370, brazo: 1, quieta: 0.92 }, { cuerpo: CUERPO, filo: FILO, alfa: 0 });
      hilo(c, m, X, Y + w * 0.48); barrilete(c, X, Y, w, a, b, -0.2 + 0.08 * Math.sin(t * 1.7 + d), a, w * 1.3); gente(c, x, y, edad, 370, a);
    }
  }, [t]);
  return (
    <><Lienzo dibuja={dibuja} />
      <Ver v={va(f, e.vos, 6)}><Texto y={270} t={92} color={BLANCO}>¿Vos qué creés</Texto></Ver><Ver v={va(f, e.pesa, 6)}><Texto y={362} t={92} color={BLANCO}>que pesa en esos</Texto></Ver>
      <Ver v={va(f, e.siete, 6)}><Texto y={470} t={236} w={940} color={AMARILLO}>{MENOS} años?</Texto></Ver>
      <Ver v={va(f, e.leemos, 6)}><Texto y={752} t={60} color={BLANCO}>Te leemos</Texto><Nota y={840}>Estos datos no muestran la causa</Nota></Ver></>
  );
};
const ESCENAS = [[0, Comienzo], [CORTE.camina, Camina], [CORTE.mapas, Cobertura], [CORTE.pregunta, Pregunta]] as const, PASA = 14;
/** El cielo y la loma de adelante son los mismos de punta a punta: entre escenas solo cambia lo del medio */
export const Cielo: React.FC<{ f: number; real: number }> = ({ f, real }) => {
  const pasa = (k: number) => (k < 1 ? 1 : k >= ESCENAS.length ? 0 : va(real, ESCENAS[k][0] - PASA / 2, PASA, IDA)), claro = Math.max(1 - va(real, E.campo.no - 12, 60, IDA), pasa(3));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0f4f82 0, #1a68a2 700px, #2478b4 1250px, #4f9fd2 1600px, #a8d6ee 1760px)" }}>
      <AbsoluteFill style={{ opacity: claro, background: "linear-gradient(180deg, #1260a0 0, #2178b8 640px, #5fabdb 1200px, #cfe8f2 1560px)" }} />
      <div style={{ position: "absolute", left: -90, top: 0, width: 1260, height: 1920, transform: `translateX(${80 * Math.sin(real / 300 - 0.9)}px)`, opacity: 0.2 + 0.3 * claro }}><div style={{ transform: "scaleX(1.167)", transformOrigin: "0 0", position: "absolute", inset: 0, width: 1080 }}><Nubes opacidad={1} /></div></div>
      {ESCENAS.map(([, Una], k) => { const entra = pasa(k), sale = pasa(k + 1); return entra > 0 && sale < 1 ? <AbsoluteFill key={k} style={{ transform: `translateY(${((1 - entra) * 0.16 + sale * 0.16) * 1920}px)`, opacity: Math.min(1, Math.max(0, entra * 2.2 - 1.2)) * Math.max(0, 1 - sale * 2.4) }}><Una f={f} /></AbsoluteFill> : null; })}
      <Lienzo dibuja={frente} style={{ opacity: pasa(1) }} /><Firma color={BLANCO} sinSol />
    </AbsoluteFill>
  );
};
