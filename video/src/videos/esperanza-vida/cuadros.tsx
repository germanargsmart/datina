// Cinco ideas para la imagen del reel de la esperanza de vida, en cuadros fijos (27 de diciembre de 2026). De cada una, la
// portada (a) y la comparación entre la Ciudad de Buenos Aires y Chaco (b). La cobertura es una sola, para cualquiera.
// En todas, una unidad es un año: se cuentan 79 y 72. Las cifras salen de src/datos/esperanza-vida.json.
import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { loadFont as cargarManuscrita } from "@remotion/google-fonts/Caveat";
import datos from "../../datos/esperanza-vida.json";
import { DATINA } from "../../estilo/datina";
import { Afiche, Capa, CREMA, Cursiva, Firma, Fuente, Lienzo, mapaDe, saira, textura, TINTA } from "../comercio-afiches/materiales";
import { FORMAS_CHICAS, Gente, Rotulo } from "../voto-reel/papeles";
import { poblar } from "../voto-reel/siluetas";
import { CIEN } from "./cien-vidas";
import { MUNDOS } from "./mundos";
import { GRAFICOS } from "./grafico";
import { GRABADOS } from "./grabado";
import { CUBRE } from "./cubre";
import { VIDAS } from "./vida";
import { NOCHES } from "./noche";

const mano = cargarManuscrita("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const SOL = DATINA.sol;
const entero = (v: number) => Math.floor(v + 0.5);
const CABA = entero(datos.fin.caba), CHACO = entero(datos.fin.chaco), MENOS = CABA - CHACO;
const SIN = { caba: entero(datos.sinCobertura.caba), chaco: entero(datos.sinCobertura.chaco) };
const FUENTE = `INDEC, ${datos.fin.periodo}, por jurisdicción de residencia`;
const SI = `Si la mortalidad se mantuviera como en ${datos.fin.periodo}`;
const hasta = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const az = (s: string, a: number, b: number) => a + random(s) * (b - a);
const LUGAR = "Ciudad de Buenos Aires";

const Fondo: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <AbsoluteFill style={{ backgroundColor: color }}><Capa src={textura("papel.png")} modo="multiply" />{children}</AbsoluteFill>
);
const Gancho: React.FC<{ color?: string; fuerte?: string; y?: number }> = ({ color = CREMA, fuerte = SOL, y = 340 }) => (
  <Lienzo style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,.25))" }}>
    <Cursiva x={62} y={y} t={84} color={color}>El lugar donde nacés</Cursiva>
    <Cursiva x={62} y={y + 88} t={84} color={color}>puede definir</Cursiva>
    <Afiche x={60} y={y + 326} t={250} ancho={800} color={fuerte}>CUÁNTOS AÑOS</Afiche>
    <Afiche x={60} y={y + 566} t={250} ancho={420} color={fuerte}>VIVÍS</Afiche>
  </Lienzo>
);
const Nota: React.FC<{ x?: number; y: number; color?: string; children: React.ReactNode; w?: number; t?: number }> = ({ x = 64, y, color = CREMA, children, w = 846, t = 44 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, fontFamily: saira, fontWeight: 800, fontSize: t, lineHeight: 1.05, color, textWrap: "balance" }}>{children}</div>
);
// El lugar y su cifra, en un renglón
const Cabeza: React.FC<{ y: number; lugar: string; n: number; color?: string; fuerte?: string }> = ({ y, lugar, n, color = CREMA, fuerte = SOL }) => (
  <div style={{ position: "absolute", left: 64, width: 846, top: y, display: "flex", alignItems: "baseline", justifyContent: "space-between", fontFamily: saira, fontWeight: 900, color }}>
    <span style={{ fontSize: 76, lineHeight: 1 }}>{lugar}</span><span style={{ fontSize: 150, lineHeight: 0.8, color: fuerte }}>{n}<span style={{ fontSize: 62, color }}> años</span></span>
  </div>
);

// ─── 1. El marco de la puerta ───────────────────────────────────────────────────────────────────────────────────
const PARED = "#5f8f86";
const Marco: React.FC<{ x: number; w: number; tope: number; paso: number; base: number; semilla: string; t?: number }> = ({ x, w, tope, paso, base, semilla, t = 58 }) => (
  <>
    <div style={{ position: "absolute", left: x, top: 0, width: w, height: 1920, boxShadow: "-14px 0 24px rgba(0,0,0,.28), 16px 0 30px rgba(0,0,0,.38)", overflow: "hidden", backgroundColor: "#e9dfca" }}>
      <svg width={w} height={1920} style={{ position: "absolute", inset: 0 }}>
        <filter id={`veta${semilla}`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.045 0.0016" numOctaves={5} seed={semilla.length * 7 + w} /><feColorMatrix values="0 0 0 0 .36  0 0 0 0 .24  0 0 0 0 .12  1.5 0 0 0 -.62" /></filter>
        <rect width={w} height={1920} filter={`url(#veta${semilla})`} opacity={0.75} />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(255,255,255,.75) 0, rgba(255,255,255,0) 9px, rgba(90,60,30,.22) 20px, rgba(255,255,255,.35) 27px, rgba(255,255,255,0) 60px, rgba(0,0,0,0) 80%, rgba(80,50,20,.3) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,244,214,.25), rgba(60,35,10,.2))" }} />
    </div>
    <Lienzo>
      {hasta(tope).map((n) => {
        const y = base - n * paso;
        if (y < -60 || y > 1980) return null;
        const s = `${semilla}${n}`, x0 = x + 34 + az(`a${s}`, -5, 9), x1 = x + w * 0.5 + az(`b${s}`, -14, 26), d = az(`c${s}`, -4, 4);
        return (
          <g key={n} stroke="#2b2a2d" fill="#2b2a2d" opacity={az(`o${s}`, 0.72, 0.95)}>
            <path d={`M${x0} ${y}Q${(x0 + x1) / 2} ${y + d} ${x1} ${y - d / 2}`} fill="none" strokeWidth={az(`w${s}`, 3.4, 5)} strokeLinecap="round" />
            <text x={x1 + 16} y={y + t * 0.3} fontFamily={mano} fontWeight={700} fontSize={t * az(`t${s}`, 0.94, 1.08)} stroke="none" transform={`rotate(${az(`g${s}`, -5, 5)} ${x1} ${y})`}>{n}</text>
          </g>
        );
      })}
    </Lienzo>
  </>
);
const MarcoA: React.FC = () => (
  <Fondo color={PARED}>
    <Marco x={655} w={330} tope={20} paso={116} base={1840} semilla="porta" t={88} />
    <Lienzo>
      <Cursiva x={62} y={340} t={88} color={CREMA}>El lugar</Cursiva>
      <Cursiva x={62} y={430} t={88} color={CREMA}>donde nacés</Cursiva>
      <Cursiva x={62} y={520} t={88} color={CREMA}>puede definir</Cursiva>
      <Afiche x={60} y={770} t={260} ancho={540} color="#1c2b29">CUÁNTOS</Afiche>
      <Afiche x={60} y={1015} t={260} ancho={350} color="#1c2b29">AÑOS</Afiche>
      <Afiche x={60} y={1260} t={260} ancho={390} color="#1c2b29">VIVÍS</Afiche>
    </Lienzo>
    <Nota y={1400} w={430} t={58}>Cada marca es un año de vida</Nota>
  </Fondo>
);
const MarcoB: React.FC = () => {
  const paso = 52, base = 690 + CABA * paso;
  return (
    <Fondo color={PARED}>
      <Marco x={64} w={400} tope={CABA} paso={paso} base={base} semilla="caba" t={54} />
      <Marco x={530} w={400} tope={CHACO} paso={paso} base={base} semilla="chaco" t={54} />
      {([[92, LUGAR, CABA], [558, "Chaco", CHACO]] as const).map(([x, l, n]) => (
        <div key={l} style={{ position: "absolute", left: x, top: 270, width: 310, height: 330, display: "flex", flexDirection: "column", justifyContent: "flex-end", fontFamily: saira, fontWeight: 900, color: TINTA }}>
          <div style={{ fontSize: 58, lineHeight: 1 }}>{l}</div>
          <div style={{ fontSize: 220, lineHeight: 0.92 }}>{n}<span style={{ fontSize: 70 }}> años</span></div>
        </div>
      ))}
      <Lienzo><path d={`M${572} ${base - CABA * paso}H${552}V${base - CHACO * paso - 26}H572`} fill="none" stroke="#b27a00" strokeWidth={9} /></Lienzo>
      <Rotulo x={582} y={810} t={74} giro={-3} fondo={SOL}>más de {MENOS} años</Rotulo>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1450, bottom: 0, backgroundColor: PARED, boxShadow: "0 -10px 18px rgba(0,0,0,.3)" }} />
      <Rotulo x={64} y={1482} t={42} fondo={TINTA} color={CREMA}>{SI}</Rotulo>
      <Fuente texto={FUENTE} caja />
    </Fondo>
  );
};

// ─── 2. El almanaque ────────────────────────────────────────────────────────────────────────────────────────────
const MURO = "#c9503c";
const Hoja: React.FC<{ x: number; y: number; w: number; h: number; n: number; s: string; franja?: string }> = ({ x, y, w, h, n, s, franja = DATINA.celesteFuerte }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${az(s, -2.4, 2.4)}deg)`, transformOrigin: "50% 0", backgroundColor: "#fbf5e6", boxShadow: `0 ${h * 0.05}px ${h * 0.09}px rgba(60,10,0,.4)`, display: "flex", flexDirection: "column", overflow: "hidden" }}>
    <div style={{ height: h * 0.17, backgroundColor: franja, flexShrink: 0 }} />
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: saira, fontWeight: 900, fontSize: h * 0.86, lineHeight: 1, color: TINTA }}>{n}</div>
    <Img src={textura("papel.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.7 }} />
  </div>
);
const AlmanaqueA: React.FC = () => (
  <Fondo color={MURO}>
    {[7, 6, 5, 4, 3, 2, 1].map((k) => <div key={k} style={{ position: "absolute", left: 250 + k * 3, top: 965 + k * 6, width: 480, height: 600, backgroundColor: k % 2 ? "#efe6d0" : "#fbf5e6", boxShadow: "0 5px 8px rgba(60,10,0,.35)" }} />)}
    <Hoja x={250} y={965} w={480} h={600} n={1} s="x3" />
    <div style={{ position: "absolute", left: 285, top: 1085, width: 200, textAlign: "left", fontFamily: saira, fontWeight: 900, fontSize: 60, color: DATINA.celesteFuerte }}>AÑO</div>
    <Gancho />
  </Fondo>
);
const Pared: React.FC<{ y: number; n: number; s: string }> = ({ y, n, s }) => (
  <>{hasta(CABA).map((k) => {
    const c = (k - 1) % 10, f = Math.floor((k - 1) / 10), x = 64 + c * 85, yy = y + f * 56;
    return k <= n ? <Hoja key={k} x={x} y={yy} w={76} h={48} n={k} s={`${s}${k}`} /> : (
      <div key={k} style={{ position: "absolute", left: x, top: yy, width: 76, height: 48, backgroundColor: "rgba(80,14,4,.38)", border: "4px dashed #ffd9c9", boxSizing: "border-box" }} />
    );
  })}</>
);
const AlmanaqueB: React.FC = () => (
  <Fondo color={MURO}>
    <Cabeza y={270} lugar={LUGAR} n={CABA} />
    <Pared y={400} n={CABA} s="a" />
    <Cabeza y={875} lugar="Chaco" n={CHACO} />
    <Pared y={1005} n={CHACO} s="b" />
    <Rotulo x={64} y={1482} t={42} fondo={TINTA} color={CREMA}>{SI}</Rotulo>
    <Fuente texto={FUENTE} caja />
  </Fondo>
);

// ─── 3. Las velitas ─────────────────────────────────────────────────────────────────────────────────────────────
const VELAS = ["#e8537a", "#4aa3d8", "#f3c02c", "#58b368", "#f2f2f2"];
const Torta: React.FC<{ cx: number; cy: number; r: number; n: number; total: number }> = ({ cx, cy, r, n, total }) => {
  const puntos = hasta(total).map((k) => { const q = Math.sqrt((k - 0.4) / total) * r * 0.83, a = k * 2.39996; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
  const apagadas = new Set(puntos.map(([x, y], i) => [Math.hypot(x - cx - r * 0.6, y - cy - r * 0.6), i]).sort((a, b) => a[0] - b[0]).slice(0, total - n).map((q) => q[1]));
  const v = total < 20 ? r * 0.045 : r * 0.034, id = `t${cx}${cy}`;
  return (
    <>
      <Img src={staticFile("comercio-fotos/divorcio/torta-arriba.png")} style={{ position: "absolute", left: cx - r * 1.094, top: cy - r * 1.094, width: r * 2.188, height: r * 2.188, filter: `brightness(.72) sepia(.55) saturate(1.5) drop-shadow(0 ${r * 0.06}px ${r * 0.09}px rgba(0,0,0,.7))` }} />
      <Lienzo>
        <defs>
          <radialGradient id={`${id}h`}><stop offset="0" stopColor="#ffd98a" stopOpacity={0.85} /><stop offset="0.35" stopColor="#ffa72e" stopOpacity={0.32} /><stop offset="1" stopColor="#ff8a00" stopOpacity={0} /></radialGradient>
          <radialGradient id={`${id}f`}><stop offset="0" stopColor="#fffbe8" /><stop offset="0.55" stopColor="#ffdf7a" /><stop offset="1" stopColor="#ff9d1e" /></radialGradient>
        </defs>
        {puntos.map(([x, y], i) => !apagadas.has(i) ? <circle key={i} cx={x} cy={y} r={v * 6} fill={`url(#${id}h)`} style={{ mixBlendMode: "screen" }} /> : null)}
        {puntos.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <ellipse cx={v * 0.6} cy={v * 0.9} rx={v * 1.3} ry={v * 1.1} fill="#000" opacity={0.3} />
            <circle r={v * 1.05} fill={!apagadas.has(i) ? VELAS[i % 5] : "#4a4540"} stroke={!apagadas.has(i) ? "none" : "#1f1c1a"} strokeWidth={v * 0.35} />
            {!apagadas.has(i) ? <path d={`M0 ${-v * 2.5}C${v * 1.15} ${-v * 0.9} ${v * 0.95} ${v * 0.6} 0 ${v * 0.65}S${-v * 1.15} ${-v * 0.9} 0 ${-v * 2.5}Z`} fill={`url(#${id}f)`} transform={`rotate(${az(`l${i}`, -16, 16)})`} /> : <circle r={v * 0.28} fill="#111" />}
          </g>
        ))}
      </Lienzo>
    </>
  );
};
const NOCHE = "#2a1714";
const VelasA: React.FC = () => <Fondo color={NOCHE}><Torta cx={490} cy={1330} r={385} n={12} total={12} /><Gancho /></Fondo>;
const VelasB: React.FC = () => (
  <Fondo color={NOCHE}>
    {([[LUGAR, CABA, 575], ["Chaco", CHACO, 1165]] as const).map(([l, n, cy]) => (
      <React.Fragment key={l}>
        <Torta cx={350} cy={cy} r={275} n={n} total={CABA} />
        <div style={{ position: "absolute", left: 672, top: cy - 170, width: 270, fontFamily: saira, fontWeight: 900, color: CREMA }}>
          <div style={{ fontSize: 58, lineHeight: 1 }}>{l}</div><div style={{ fontSize: 210, lineHeight: 0.95, color: SOL }}>{n}</div><div style={{ fontSize: 66, lineHeight: 0.8 }}>años</div>
        </div>
      </React.Fragment>
    ))}
    <Rotulo x={64} y={1482} t={42} fondo={CREMA}>{SI}</Rotulo>
    <Fuente texto={FUENTE} caja />
  </Fondo>
);

// ─── 4. El mapa de los años ─────────────────────────────────────────────────────────────────────────────────────
const PETROLEO = "#17555c";
const TODOS = datos.jurisdicciones.map((j) => j.codigo);
const MAPA = mapaDe(TODOS, 600, 1110);
const MIN = Math.min(...datos.jurisdicciones.map((j) => j.anios)), MAX = Math.max(...datos.jurisdicciones.map((j) => j.anios));
const mezcla = (k: number) => { const a = [246, 238, 219], b = [246, 180, 14]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`; };
// Los números que no entran en su jurisdicción van al lado, con su línea
const AFUERA: Record<string, [number, number]> = { "02": [118, -8], "90": [-150, -20], "38": [-120, 0], "54": [52, 74], "94": [-52, -52] };
const CORRE: Record<string, [number, number]> = { "66": [22, 6], "34": [6, 4], "10": [-4, 0] };
const Mapa: React.FC<{ x: number; y: number; numeros?: boolean; solo?: string[] }> = ({ x, y, numeros, solo }) => (
  <Lienzo style={{ filter: "drop-shadow(0 10px 12px rgba(0,0,0,.35))" }}>
    <g transform={`translate(${x} ${y})`}>
      {MAPA.map((p) => { const j = datos.jurisdicciones.find((q) => q.codigo === p.codigo)!; return <path key={p.codigo} d={p.d} fill={!solo || solo.includes(p.codigo) ? mezcla((j.anios - MIN) / (MAX - MIN)) : "#3b757b"} stroke={PETROLEO} strokeWidth={p.codigo === "94" ? 0.5 : 3.5} strokeLinejoin="round" />; })}
      {numeros ? MAPA.map((p) => {
        const j = datos.jurisdicciones.find((q) => q.codigo === p.codigo)!, f = AFUERA[p.codigo], m = CORRE[p.codigo] ?? [0, 0], cx = p.centro[0] + m[0], cy = p.centro[1] + m[1];
        return <g key={p.codigo}>
          {f && p.codigo !== "94" ? <path d={`M${cx} ${cy}L${cx + f[0] * 0.75} ${cy + f[1] * 0.9}`} stroke={CREMA} strokeWidth={4} /> : null}
          <text x={cx + (f?.[0] ?? 0)} y={cy + (f?.[1] ?? 0) + 16} textAnchor="middle" fontFamily={saira} fontWeight={900} fontSize={f ? 54 : 44} fill={f ? CREMA : TINTA}>{entero(j.anios)}</text>
        </g>;
      }) : null}
    </g>
  </Lienzo>
);
const centro = (c: string) => MAPA.find((p) => p.codigo === c)!.centro;
const MapaA: React.FC = () => (
  <Fondo color={PETROLEO}>
    <Mapa x={410} y={375} numeros />
    <Lienzo style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,.25))" }}>
      <Cursiva x={62} y={330} t={84} color={CREMA}>El lugar donde nacés</Cursiva>
      <Cursiva x={62} y={985} t={74} color={CREMA}>puede definir</Cursiva>
      <Afiche x={60} y={1160} t={172} ancho={400} color={SOL}>CUÁNTOS</Afiche>
      <Afiche x={60} y={1335} t={172} ancho={270} color={SOL}>AÑOS</Afiche>
      <Afiche x={60} y={1510} t={172} ancho={290} color={SOL}>VIVÍS</Afiche>
    </Lienzo>
    <Fuente texto={`INDEC, ${datos.fin.periodo}. Esperanza de vida, en años`} caja />
  </Fondo>
);
const MapaB: React.FC = () => {
  const [ax, ay] = centro("22"), [bx, by] = centro("02"), X = 20, Y = 330;
  return (
    <Fondo color={PETROLEO}>
      <Mapa x={X} y={Y} solo={["02", "22"]} />
      <Lienzo>
        <path d={`M${X + ax + 30} ${Y + ay}L620 ${Y + ay - 10}M${X + bx} ${Y + by}L620 ${Y + by + 30}`} stroke={CREMA} strokeWidth={6} />
        <circle cx={X + bx} cy={Y + by} r={15} fill={SOL} stroke={CREMA} strokeWidth={6} />
      </Lienzo>
      {([["Chaco", CHACO, Y + ay - 200], [LUGAR, CABA, Y + by - 30]] as const).map(([l, n, y]) => (
        <div key={l} style={{ position: "absolute", left: 632, top: y, width: 320, fontFamily: saira, fontWeight: 900, color: CREMA }}>
          <div style={{ fontSize: 60, lineHeight: 1 }}>{l}</div><div style={{ fontSize: 240, lineHeight: 0.92, color: SOL, whiteSpace: "nowrap" }}>{n}<span style={{ fontSize: 70, color: CREMA }}> años</span></div>
        </div>
      ))}
      <Rotulo x={64} y={1482} t={42} fondo={TINTA} color={CREMA}>{SI}</Rotulo>
      <Fuente texto={FUENTE} caja />
    </Fondo>
  );
};

// ─── 5. Las lamparitas ──────────────────────────────────────────────────────────────────────────────────────────
const Patio: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: "#0d0d12", overflow: "hidden" }}>
    <Img src={staticFile("imagenes/noche-avenida-corrientes.webp")} style={{ position: "absolute", left: -900, top: -60, height: 2040, maxWidth: "none", filter: "blur(26px) brightness(.34) saturate(.9)" }} />
    {children}
  </AbsoluteFill>
);
// Guirnaldas de diez lamparitas, colgadas de lado a lado
const Guirnalda: React.FC<{ y: number; alto: number; n: number; total: number; r: number; por?: number; cae?: number }> = ({ y, alto, n, total, r, por = 10, cae = 34 }) => {
  const filas = Math.ceil(total / por), en = (c: number, f: number) => { const u = (c + 0.5) / por; return [30 + u * 920, y + f * alto + cae * 4 * u * (1 - u)] as const; };
  const id = `g${y}`;
  return (
    <Lienzo>
      <defs>
        <radialGradient id={`${id}h`}><stop offset="0" stopColor="#ffdf9a" stopOpacity={0.95} /><stop offset="0.3" stopColor="#ffb23e" stopOpacity={0.34} /><stop offset="1" stopColor="#ff9000" stopOpacity={0} /></radialGradient>
        <radialGradient id={`${id}b`} cy="0.6"><stop offset="0" stopColor="#fffdf0" /><stop offset="0.6" stopColor="#ffe28c" /><stop offset="1" stopColor="#f6a81e" /></radialGradient>
      </defs>
      {Array.from({ length: filas }, (_, f) => <path key={f} d={`M-20 ${y + f * alto - r * 1.6}Q490 ${y + f * alto - r * 1.6 + cae * 2} 1100 ${y + f * alto - r * 1.6}`} fill="none" stroke="#050506" strokeWidth={Math.max(4, r * 0.22)} />)}
      {hasta(total).map((k) => {
        const [x, yy] = en((k - 1) % por, Math.floor((k - 1) / por)), luz = k <= n;
        return (
          <g key={k} transform={`translate(${x} ${yy}) rotate(${az(`q${k}`, -7, 7)})`}>
            {luz ? <circle cy={r * 0.6} r={r * 3.6} fill={`url(#${id}h)`} style={{ mixBlendMode: "screen" }} /> : null}
            <rect x={-r * 0.36} y={-r * 1.5} width={r * 0.72} height={r * 0.95} rx={r * 0.12} fill="#08080a" />
            <path d={`M${-r * 0.34} ${-r * 0.6}C${-r * 0.5} ${-r * 0.1} ${-r} ${r * 0.1} ${-r} ${r * 0.75}A${r} ${r} 0 0 0 ${r} ${r * 0.75}C${r} ${r * 0.1} ${r * 0.5} ${-r * 0.1} ${r * 0.34} ${-r * 0.6}Z`} fill={luz ? `url(#${id}b)` : "rgba(170,180,195,.32)"} stroke={luz ? "none" : "#a9b0bb"} strokeWidth={r * 0.13} />
          </g>
        );
      })}
    </Lienzo>
  );
};
const LucesA: React.FC = () => <Patio><Guirnalda y={1020} alto={210} n={12} total={12} r={48} por={4} cae={60} /><Gancho /></Patio>;
const LucesB: React.FC = () => (
  <Patio>
    <Cabeza y={270} lugar={LUGAR} n={CABA} />
    <Guirnalda y={425} alto={56} n={CABA} total={CABA} r={16} cae={14} />
    <Cabeza y={880} lugar="Chaco" n={CHACO} />
    <Guirnalda y={1035} alto={56} n={CHACO} total={CABA} r={16} cae={14} />
    <Rotulo x={64} y={1482} t={42} fondo={CREMA}>{SI}</Rotulo>
    <Fuente texto={FUENTE} caja />
  </Patio>
);

// ─── La cobertura, para cualquiera de las cinco ─────────────────────────────────────────────────────────────────
const Cobertura: React.FC = () => {
  const F = 32;
  return (
    <Fondo color={PETROLEO}>
      {([["22", "Chaco", SIN.chaco, 375, 650], ["02", LUGAR, SIN.caba, 945, 620]] as const).map(([codigo, l, n, y, lx]) => {
        const p = poblar(codigo, 100);
        return (
          <React.Fragment key={codigo}>
            <Lienzo style={{ filter: "drop-shadow(0 10px 12px rgba(0,0,0,.35))" }}>
              <g transform={`translate(64 ${y})`}>
                <path d={p.d} transform={`scale(${F})`} fill={CREMA} />
                {p.lugares.map(([x, yy], i) => i < n
                  ? <Gente key={i} x={x * F} y={yy * F} ancho={F * 0.92} semilla={i} />
                  : <path key={i} d={FORMAS_CHICAS[i % 4]} transform={`translate(${x * F} ${yy * F}) scale(${F * 0.92})`} fill="#c9bfa8" />)}
              </g>
            </Lienzo>
            <div style={{ position: "absolute", left: lx, top: codigo === "22" ? y - 5 : y + 70, width: 300, fontFamily: saira, fontWeight: 900, color: CREMA }}>
              <div style={{ fontSize: 58, lineHeight: 1 }}>{l}</div><div style={{ fontSize: 230, lineHeight: 0.92, color: "#ff9d3c" }}>{n}</div><div style={{ fontSize: 58, lineHeight: 0.9 }}>de cada 100</div>
            </div>
          </React.Fragment>
        );
      })}
      <Nota y={272} t={52}>Sin obra social, prepaga ni plan estatal</Nota>
      <Rotulo x={64} y={1482} t={42} fondo={TINTA} color={CREMA}>Estos datos no muestran la causa</Rotulo>
      <Fuente texto={datos.fuentes.cobertura} caja />
    </Fondo>
  );
};

export const CUADROS: Record<string, React.FC> = { "1-marco-a": MarcoA, "1-marco-b": MarcoB, "2-almanaque-a": AlmanaqueA, "2-almanaque-b": AlmanaqueB, "3-velitas-a": VelasA, "3-velitas-b": VelasB, "4-mapa-a": MapaA, "4-mapa-b": MapaB, "5-lamparitas-a": LucesA, "5-lamparitas-b": LucesB, cobertura: Cobertura, ...CIEN, ...MUNDOS, ...NOCHES, ...GRAFICOS, ...VIDAS, ...CUBRE, ...GRABADOS };
export const Cuadros: React.FC<{ id: string; guias?: boolean }> = ({ id, guias }) => {
  const Esc = CUADROS[id];
  return <AbsoluteFill><Esc /><Firma color={id === "1-marco-b" || id.startsWith("mundo-c") ? TINTA : CREMA} sinSol />{guias ? <div style={{ position: "absolute", left: 60, right: 130, top: 180, bottom: 320, border: "4px dashed #00e5ff" }} /> : null}</AbsoluteFill>;
};
