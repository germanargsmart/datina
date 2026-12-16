// Cuadros fijos para subir el nivel del reel (27 de diciembre de 2026), sin instalar nada: el relieve se calcula píxel por píxel en un lienzo.
// maqueta-*: el país de verdad (imagen satelital de la NASA) levantado como una maqueta, y de cada provincia sale un barrilete que vuela
// tan alto como su dato. retazos: cada barrilete tiene cien retazos de papel y están puestos los de quienes tienen cobertura.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import cobertura from "../../datos/cobertura-24.json";
import vida from "../../datos/esperanza-vida.json";
import provincias from "../../datos/provincias.json";
import { Afiche, Capa, CREMA, Cursiva, Firma, Lienzo as Svg, mono, textura, TINTA } from "../comercio-afiches/materiales";
import { az, MENOS, SI, Texto } from "./cien-vidas";
import { barrilete, Nubes, PAPEL } from "./mundos";

type P3 = [number, number, number];
type Camara = { pos: P3; mira: P3; foco: number; escala: number };
type Dato = { cod: string; valor: number };
const redondo = (v: number) => Math.floor(v + 0.5);
const VIDA: Dato[] = vida.jurisdicciones.map((j) => ({ cod: j.codigo, valor: j.anios })), CON: Dato[] = cobertura.map((j) => ({ cod: j.codigo, valor: j.con }));
const NOMBRE: Record<string, string> = { "02": "Ciudad de Buenos Aires", "30": "Entre Ríos", "22": "Chaco" };
const COLOR: Record<string, [string, string]> = { "02": ["#ffffff", "#4aa3df"], "30": ["#ffe9b0", "#0f8f86"], "22": ["#ffd04a", "#e2552f"] };

// ─── La maqueta. Una unidad es un grado de latitud: x va al este, z va al norte y la altura sube ───
const KX = Math.cos((38 * Math.PI) / 180), aX = (lon: number) => (lon + 63) * KX, aZ = (lat: number) => lat + 38;
const LON0 = -92, LON1 = -20, LAT0 = -70, LAT1 = -8, PG = 45, ALTO = 0.55; // el pedazo de la imagen que se usa, a 45 píxeles por grado
type Forma = { properties: { codigo_indec: string }; geometry: { type: string; coordinates: number[][][] | number[][][][] } };
const FORMAS = (provincias as unknown as { features: Forma[] }).features.map((f) => ({ cod: f.properties.codigo_indec, polis: ((f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) as number[][][][]).filter((p) => p[0].some(([a, b]) => b > -56 && a < -52)) }));
const area = (r: number[][]) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const centro = (r: number[][]) => { let s = 0, x = 0, y = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length], k = p[0] * q[1] - q[0] * p[1]; s += k; x += (p[0] + q[0]) * k; y += (p[1] + q[1]) * k; }); return [x / (3 * s), y / (3 * s)]; };
const CENTRO = Object.fromEntries(FORMAS.map((f) => [f.cod, centro(f.polis.map((p) => p[0]).sort((a, b) => area(b) - area(a))[0])]));

const resta = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], punto = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unidad = (a: P3): P3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const ejes = (c: Camara) => { const F = unidad(resta(c.mira, c.pos)), D = unidad(cruz([0, 1, 0], F)), A = cruz(F, D); return { F, D, A }; }; // x este, y arriba, z norte
const proyecta = (c: Camara) => { const { F, D, A } = ejes(c); return (p: P3) => { const q = resta(p, c.pos), z = punto(q, F), k = c.foco / z; return { x: 540 + punto(q, D) * k, y: 960 - punto(q, A) * k, k, z }; }; };

const pinta = (img: HTMLImageElement, cam: Camara, datos: Dato[], a: Record<string, unknown>, lienzo: HTMLCanvasElement) => {
  const W = (LON1 - LON0) * PG, H = (LAT1 - LAT0) * PG, lx = (lon: number) => (lon - LON0) * PG, ly = (lat: number) => (LAT1 - lat) * PG;
  const nuevo = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c.getContext("2d", { willReadFrequently: true })!; };
  const suelo = nuevo(), masa = nuevo(), sombra = nuevo();
  suelo.drawImage(img, (LON0 + 130) * PG, (12 - LAT1) * PG, W, H, 0, 0, W, H);
  const traza = (c: CanvasRenderingContext2D, r: number[][]) => { r.forEach(([a, b], i) => (i ? c.lineTo(lx(a), ly(b)) : c.moveTo(lx(a), ly(b)))); c.closePath(); };
  masa.fillStyle = "#fff"; for (const f of FORMAS) for (const p of f.polis) { masa.beginPath(); traza(masa, p[0]); masa.fill(); }
  // La luz viene del noroeste: la sombra de cada barrilete y de su hilo cae hacia el sudeste
  const SX = 0.34, SZ = -0.2; sombra.filter = "blur(5px)"; sombra.fillStyle = "rgba(0,0,0,.62)"; sombra.strokeStyle = "rgba(0,0,0,.28)"; sombra.lineWidth = 2.5;
  for (const { cod, valor } of datos) { const [a, b] = CENTRO[cod], h = valor * cam.escala, x = lx(a + (SX * h) / KX), y = ly(b + SZ * h), w = (COLOR[cod] ? 1.5 : 0.85) * PG; sombra.beginPath(); sombra.moveTo(lx(a), ly(b)); sombra.lineTo(x, y); sombra.stroke(); sombra.beginPath(); sombra.moveTo(x, y - w * 0.4); sombra.lineTo(x + w * 0.62, y); sombra.lineTo(x, y + w * 0.75); sombra.lineTo(x - w * 0.62, y); sombra.fill(); }
  const S = suelo.getImageData(0, 0, W, H).data, M = masa.getImageData(0, 0, W, H).data, O = sombra.getImageData(0, 0, W, H).data;
  // Las divisiones entre provincias, aparte y finas
  const linea = nuevo(); linea.strokeStyle = "#fff"; linea.lineWidth = 2.6; linea.lineJoin = "round"; for (const f of FORMAS) for (const p of f.polis) { linea.beginPath(); traza(linea, p[0]); linea.stroke(); } const L = linea.getImageData(0, 0, W, H).data;
  const lee = (D: Uint8ClampedArray, u: number, v: number, c: number) => { const x = Math.min(W - 2, Math.max(0, u - 0.5)), y = Math.min(H - 2, Math.max(0, v - 0.5)), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, o = (j * W + i) * 4 + c; return (D[o] * (1 - a) + D[o + 4] * a) * (1 - b) + (D[o + W * 4] * (1 - a) + D[o + W * 4 + 4] * a) * b; };
  const { F, D, A } = ejes(cam), ctx = lienzo.getContext("2d")!, sale = ctx.createImageData(1080, 1920), o = sale.data, C = cam.pos;
  const bruma = [205, 230, 242];
  const N = 2; // dos por dos muestras en cada píxel, para que los bordes no salgan serruchados
  for (let y = 0; y < 1920; y++) for (let x = 0; x < 1080; x++) {
    let r = 0, g = 0, b = 0, al = 0, ve = 0;
    for (let m = 0; m < N * N; m++) {
      const px = x + ((m % N) + 0.5) / N - 540, py = 960 - y - (Math.floor(m / N) + 0.5) / N, dx = F[0] * cam.foco + D[0] * px + A[0] * py, dy = F[1] * cam.foco + D[1] * px + A[1] * py, dz = F[2] * cam.foco + D[2] * px + A[2] * py;
      if (dy >= -1) continue;
      const t1 = (ALTO - C[1]) / dy, t0 = -C[1] / dy, u = (t: number) => ((C[0] + dx * t) / KX - 63 - LON0) * PG, v = (t: number) => (LAT1 - (C[2] + dz * t - 38)) * PG;
      let cr: number, cg: number, cb: number, t = t1; const u1 = u(t1), v1 = v(t1), dentro = u1 > 0 && v1 > 0 && u1 < W && v1 < H;
      if (dentro && lee(M, u1, v1, 0) > 128) {
        const l = lee(L, u1, v1, 3) / 255, k = 1.62 * (1 - 0.8 * (lee(O, u1, v1, 3) / 255)), luz = 1 + (lee(S, u1 - 1.4, v1 - 1.4, 1) - lee(S, u1 + 1.4, v1 + 1.4, 1)) * -0.012;
        cr = (lee(S, u1, v1, 0) * 1.04 + 10) * k * luz; cg = (lee(S, u1, v1, 1) * 1.05 + 10) * k * luz; cb = (lee(S, u1, v1, 2) * 0.9 + 6) * k * luz; cr += (255 - cr) * l * 0.62; cg += (255 - cg) * l * 0.62; cb += (255 - cb) * l * 0.58;
      } else {
        let pared = -1; if (dentro) for (let q = 1; q <= 22; q++) { t = t1 + ((t0 - t1) * q) / 22; if (lee(M, u(t), v(t), 0) > 128) { pared = q / 22; break; } }
        if (pared >= 0) { const e = 1 - pared * 0.45, capa = 0.93 + 0.07 * Math.sin(pared * 26); cr = 176 * e * capa; cg = 128 * e * capa; cb = 82 * e * capa; }
        else {
          t = t0; const uu = Math.min(W - 2, Math.max(1, u(t0))), vv = Math.min(H - 2, Math.max(1, v(t0))), R = lee(S, uu, vv, 0), G = lee(S, uu, vv, 1), B = lee(S, uu, vv, 2), mar = B > R + 14 && B > G ? 1 : 0;
          let s = 0; for (let q = 1; q <= 5; q++) s += lee(M, Math.min(W - 2, Math.max(1, uu - q * 5)), Math.min(H - 2, Math.max(1, vv - q * 3)), 0) > 128 ? 0.075 : 0; // la sombra del bloque
          const k = 1 - s - 0.5 * (lee(O, uu, vv, 3) / 255) * (mar ? 0.6 : 1), brillo = mar ? 1 + 0.05 * Math.sin(uu * 0.9 + Math.sin(vv * 0.35) * 2) * Math.sin(vv * 1.3) : 1;
          cr = (mar ? 26 + R * 0.75 : R * 0.78 + 62) * k * brillo; cg = (mar ? 92 + G * 0.75 : G * 0.78 + 66) * k * brillo; cb = (mar ? 140 + B * 0.62 : B * 0.72 + 66) * k * brillo;
        }
      }
      const lejos = t * Math.hypot(dx, dy, dz), h = Math.min(1, Math.max(0, (lejos - 26) / 44)) ** 1.25;
      r += cr + (bruma[0] - cr) * h; g += cg + (bruma[1] - cg) * h; b += cb + (bruma[2] - cb) * h; al++; ve += 1 - Math.max(0, (h - 0.35) / 0.65) ** 1.4;
    }
    if (al <= 0) continue;
    const i = (y * 1080 + x) * 4; o[i] = r / al; o[i + 1] = g / al; o[i + 2] = b / al; o[i + 3] = (ve / (N * N)) * 255;
  }
  ctx.putImageData(sale, 0, 0);
  // Los hilos y los barriletes, del más lejano al más cercano
  const p = proyecta(cam), orden = datos.map((d) => { const [a, b] = CENTRO[d.cod], pie = p([aX(a), ALTO, aZ(b)]), alto = p([aX(a), ALTO + d.valor * cam.escala, aZ(b)]); return { ...d, pie, alto }; }).sort((a, b) => b.pie.z - a.pie.z);
  for (const { cod, pie, alto } of orden) {
    ctx.globalAlpha = 1; if (!a[cod]) ctx.globalAlpha = 0.4;
    const w = alto.k * (COLOR[cod] ? 1.75 : 0.92), s = `mq${cod}`, col = COLOR[cod] ?? PAPEL[Math.floor(Number(cod) / 4) % 6], comba = (pie.y - alto.y) * 0.05;
    ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.arc(pie.x, pie.y, COLOR[cod] ? 6 : 3.4, 0, 7); ctx.fill();
    ctx.strokeStyle = COLOR[cod] ? "rgba(255,255,255,.98)" : "rgba(255,255,255,.72)"; ctx.lineWidth = COLOR[cod] ? 3.6 : 1.6; ctx.beginPath(); ctx.moveTo(pie.x, pie.y); ctx.quadraticCurveTo(pie.x + comba, (pie.y + alto.y) / 2, alto.x, alto.y + w * 0.4); ctx.stroke();
    if (a[cod]) barrilete(ctx, alto.x, alto.y, w, ...col, az(`${s}g`, -0.2, 0.2), s, w * 1.35);
    else { const m = document.createElement("canvas"); m.width = m.height = 400; const q = m.getContext("2d")!; barrilete(q, 200, 60, w, ...col, az(`${s}g`, -0.2, 0.2), s, w * 1.1); ctx.globalAlpha = 0.45; ctx.drawImage(m, alto.x - 200, alto.y - 60); ctx.globalAlpha = 1; }
  }
};

// Los años que la Ciudad le saca a Chaco, marcados en el hilo de la Ciudad
const Resto: React.FC<{ cam: Camara; datos: Dato[] }> = ({ cam, datos }) => {
  const p = proyecta(cam), v = (c: string) => datos.find((d) => d.cod === c)!.valor, en = (c: string, h: number) => p([aX(CENTRO[c][0]), ALTO + h * cam.escala, aZ(CENTRO[c][1])]);
  const arriba = en("02", v("02")), corta = en("02", v("22")), chaco = en("22", v("22"));
  return <><svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}><path d={`M${corta.x} ${corta.y}L${chaco.x} ${chaco.y}`} stroke="#ffd04a" strokeWidth={3} strokeDasharray="4 11" strokeLinecap="round" /><path d={`M${corta.x + 66} ${corta.y}V${arriba.y}m-13 0h26`} fill="none" stroke="#ffd04a" strokeWidth={7} strokeLinecap="round" /></svg><div style={{ textShadow: "0 2px 16px rgba(0,40,80,.75)" }}><Texto x={arriba.x + 90} y={arriba.y + 6} w={340} t={52} color="#ffe08a">más de {MENOS} años</Texto></div></>;
};

const Maqueta: React.FC<{ cam: Camara; datos: Dato[]; titulo: React.ReactNode; nota: string; fuente: string; a: Record<string, [number, number, ("left" | "right")?]>; resto?: boolean }> = ({ cam, datos, titulo, nota, fuente, a, resto }) => {
  const r = useRef<HTMLCanvasElement>(null), [espera] = useState(() => delayRender("maqueta"));
  useEffect(() => { const img = new Image(); img.onload = () => { pinta(img, cam, datos, a, r.current!); continueRender(espera); }; img.src = staticFile("imagenes/satelite-argentina.jpg"); }, [cam, datos, a, espera]);
  const p = proyecta(cam);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1260a0 0, #2580c0 420px, #74b9e4 760px, #cde6f2 1010px)" }}>
      <Nubes opacidad={0.5} />
      <canvas ref={r} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />
      <Texto y={278} t={82} w={880} color="#ffffff">{titulo}</Texto>
      {Object.entries(a).map(([cod, [dx, dy, al = "left"]]) => { const [lo, la] = CENTRO[cod], v = datos.find((d) => d.cod === cod)!.valor, q = p([aX(lo), ALTO + v * cam.escala, aZ(la)]); return (
        <div key={cod} style={{ position: "absolute", left: q.x + dx - (al === "right" ? 420 : 0), top: q.y + dy, textShadow: "0 2px 22px rgba(0,40,80,.6)" }}><div style={{ position: "relative", width: 420, height: 200 }}><Texto x={0} y={0} t={158} w={420} alinea={al} color="#ffffff">{redondo(v)}</Texto><Texto x={0} y={146} t={42} w={420} alinea={al} color="#ffffff">{cod === "02" ? <>Ciudad de<br />Buenos Aires</> : NOMBRE[cod]}</Texto></div></div>
      ); })}
      {resto ? <Resto cam={cam} datos={datos} /> : null}
      <div style={{ position: "absolute", left: 64, bottom: 326, padding: "10px 16px", backgroundColor: "rgba(8,48,84,.78)", fontFamily: mono, fontWeight: 500, fontSize: 24, lineHeight: 1.4, color: "#ffffff" }}><div>{nota}</div><div>Fuente: {fuente}</div></div>
      <Firma color="#ffffff" sinSol />
    </AbsoluteFill>
  );
};
// La cámara está a la misma distancia de la Ciudad y de Chaco, mirando hacia el oeste: si no, la perspectiva achicaría a uno de los dos
const CAM: Camara = { pos: [24.2, 9, 12.2], mira: [2.7, 7.9, 7.5], foco: 1500, escala: 0.142 };
const LUGARES_CON: Record<string, [number, number, ("left" | "right")?]> = { "02": [74, -96], "30": [66, 20], "22": [-74, 96, "right"] }, LUGARES_VIDA: typeof LUGARES_CON = { "02": [-70, -260], "22": [-96, -250] };
export const MaquetaCobertura = () => <Maqueta cam={CAM} datos={CON} titulo={<>De cada 100 personas,<br />tienen cobertura</>} nota="Obra social, prepaga o plan estatal" fuente="INDEC, Censo 2022" a={LUGARES_CON} />;
export const MaquetaVida = () => <Maqueta cam={CAM} datos={VIDA} titulo={<>Viviría, en promedio,<br />hasta los…</>} nota={SI} fuente={`INDEC, ${vida.fin.periodo}, por jurisdicción de residencia`} a={LUGARES_VIDA} resto />;

// ─── Los cien retazos: un rombo de diez por diez, con papel, cañas y sombra ───
const Retazos: React.FC<{ x: number; y: number; lado: number; con: number; tonos: string[]; id: string; giro: number }> = ({ x, y, lado, con, tonos, id, giro }) => {
  const q = lado / 10, puestos = new Set(Array.from({ length: 100 }, (_, i) => i).slice(0, con)), R = (lado * Math.SQRT2) / 2;
  const celdas = Array.from({ length: 100 }, (_, i) => [i, Math.floor(i / 10) + (i % 10) * 0.35 + az(`${id}o${i}`, -1.6, 1.6)] as const).sort((a, b) => b[1] - a[1]).map(([i]) => i);
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro})`}>
      <path d={Array.from({ length: 15 }, (_, i) => `${i ? "L" : "M"}${Math.sin(i * 0.8 + 1) * lado * 0.05} ${R + (i * lado) / 24}`).join(" ")} fill="none" stroke={tonos[1]} strokeWidth={5} />
      {[3, 6, 9, 12].map((i) => { const X = Math.sin(i * 0.8 + 1) * lado * 0.05, Y = R + (i * lado) / 24, m = lado * 0.05; return <path key={i} d={`M${X} ${Y}l${-m} ${-m * 0.6}v${m * 1.2}zM${X} ${Y}l${m} ${-m * 0.6}v${m * 1.2}z`} fill={tonos[i % tonos.length]} filter="url(#sombra-chica)" />; })}
      <g transform="rotate(45)">
        {celdas.map((c, i) => { const f = Math.floor(c / 10), k = c % 10, X = -lado / 2 + k * q, Y = -lado / 2 + f * q, e = 1.6; return puestos.has(i) ? <g key={c} transform={`rotate(${az(`${id}r${c}`, -1.6, 1.6)} ${X + q / 2} ${Y + q / 2})`}><rect x={X - e} y={Y - e} width={q + e * 2} height={q + e * 2} fill={tonos[Math.floor(az(`${id}t${c}`, 0, tonos.length))]} filter="url(#sombra-chica)" /><path d={`M${X} ${Y + q}L${X + q} ${Y}`} stroke="rgba(255,255,255,.28)" strokeWidth={1.2} /></g> : null; })}
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${-lado / 2 + i * q} ${-lado / 2}V${lado / 2}M${-lado / 2} ${-lado / 2 + i * q}H${lado / 2}`} stroke={i === 0 || i === 10 ? CREMA : "rgba(246,238,219,.5)"} strokeWidth={i === 0 || i === 10 ? 4 : 1.4} />)}
      </g>
      <path d={`M0 ${-R}V${R}M${-R} 0H${R}`} stroke="#7a4a20" strokeWidth={8} strokeLinecap="round" filter="url(#sombra-chica)" /><path d={`M-1.5 ${-R}V${R}M${-R} -1.5H${R}`} stroke="#d9a35f" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};
const con = (c: string) => redondo(CON.find((d) => d.cod === c)!.valor);
export const RetazosCobertura = () => (
  <AbsoluteFill style={{ backgroundColor: "#1f74b5" }}>
    <Nubes opacidad={0.42} />
    <Capa src={textura("papel.png")} modo="multiply" opacidad={0.75} />
    <Svg>
      <defs><filter id="sombra-chica" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx={2} dy={3} stdDeviation={2} floodColor="#04203a" floodOpacity={0.38} /></filter></defs>
      <Cursiva x={64} y={338} t={62} color={CREMA}>De cada 100 personas,</Cursiva>
      <Afiche x={64} y={462} t={134} color="#ffd04a">TIENEN COBERTURA</Afiche>
      <path d="M330 790C300 1200 420 1700 560 1960M660 1190C740 1500 700 1760 600 1960" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={2.4} />
      <Retazos x={318} y={790} lado={350} con={con("02")} tonos={["#ffffff", "#d8ecf8", "#8fcdf0", "#f6eedb"]} id="caba" giro={-5} />
      <Retazos x={660} y={1190} lado={350} con={con("22")} tonos={["#ffd04a", "#f6b40e", "#e2552f", "#f08a3c"]} id="chaco" giro={-7} />
      <Afiche x={618} y={730} t={270} color={CREMA}>{con("02")}</Afiche><Cursiva x={622} y={790} t={42} color={CREMA}>en la Ciudad de</Cursiva><Cursiva x={622} y={836} t={42} color={CREMA}>Buenos Aires</Cursiva>
      <Afiche x={64} y={1290} t={270} color="#ffd04a">{con("22")}</Afiche><Cursiva x={68} y={1350} t={44} color={CREMA}>en Chaco</Cursiva>
      <g fontFamily={mono} fontWeight={500} fontSize={24} fill={TINTA}><rect x={64} y={1520} width={560} height={78} rx={5} fill={CREMA} /><text x={78} y={1552}>Cada retazo: una de cada 100 personas</text><text x={78} y={1584}>Fuente: INDEC, Censo 2022</text></g>
    </Svg>
    <Capa src={textura("plastico.png")} modo="screen" opacidad={0.35} />
    <Firma color={CREMA} sinSol />
  </AbsoluteFill>
);
export const PRUEBAS: Record<string, React.FC> = { "maqueta-cobertura": MaquetaCobertura, "maqueta-vida": MaquetaVida, "retazos-cobertura": RetazosCobertura };
