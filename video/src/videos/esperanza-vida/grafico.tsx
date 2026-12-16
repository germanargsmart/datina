// El gráfico aparte del paisaje (27 de diciembre de 2026): el autor eligió las espigas, "pero el gráfico no lo hagas con espigas porque
// no se entienden mucho visualmente", y lo mismo con los barriletes. El paisaje queda atrás y a un costado, y el dato va en barras desde
// cero (los años, con la diferencia marcada) y en cien figuras por lugar (la cobertura). Cada lugar conserva su color en las dos escenas.
import React from "react";
import { AbsoluteFill } from "remotion";
import datos from "../../datos/esperanza-vida.json";
import { mono } from "../comercio-afiches/materiales";
import { FORMAS_CHICAS } from "../voto-reel/papeles";
import { az, CABA, CHACO, Lienzo, MENOS, SI, SIN, T_AMBAR, T_CREMA, Texto } from "./cien-vidas";
import { barrilete, loma, Nubes, PAPEL } from "./mundos";
import { matas, planta } from "./pastizal";

type C = CanvasRenderingContext2D;
type Tema = { fondo: string; caba: string; chaco: string; tinta: string; suave: string; pista: string; Atras: React.FC };

// ─── Los paisajes, sin nada que se pueda confundir con el dato ───────────────────────────────────────────────────
const dPastos = (c: C) => {
  for (let i = 0; i < 16; i++) planta(c, { x: az(`px${i}`, 975, 1130), base: 1900, alto: az(`ph${i}`, 560, 1080), tinte: i % 3 ? T_CREMA : T_AMBAR, semilla: `p${i}`, ancho: 40, pelos: 520, pluma: 280, viento: az(`pv${i}`, -70, -10) });
  for (let i = 0; i < 74; i++) planta(c, { x: -30 + i * 15.5 + az(`qx${i}`, -8, 8), base: 1930, alto: az(`qh${i}`, 150, 270) + (i > 58 ? (i - 58) * 15 : 0), tinte: i % 4 ? T_CREMA : T_AMBAR, semilla: `q${i}`, ancho: 30, pelos: 330, pluma: 170, viento: az(`qv${i}`, -34, 8) });
  matas(c, -40, 1120, 1935, 170, 420, ["#1d090d", "#2c0f12", "#48191a", "#6d2a1f"], "mg");
  const g = c.createLinearGradient(0, 1740, 0, 1920); g.addColorStop(0, "rgba(26,8,14,0)"); g.addColorStop(0.75, "rgba(26,8,14,.86)"); g.addColorStop(1, "#1a080e"); c.fillStyle = g; c.fillRect(0, 1740, 1080, 180);
};
const Pastos: React.FC = () => <Lienzo dibuja={dPastos} style={{ filter: "blur(1.4px) brightness(.86)" }} />;
const dVuelo = (c: C) => {
  const v = [[1012, 1060, 74], [968, 1236, 52], [1052, 1322, 60], [1000, 1452, 44]] as const;
  v.forEach(([x, y]) => { c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(860, 1720); c.quadraticCurveTo(x - 20, 1640, x, y + 30); c.stroke(); });
  v.forEach(([x, y, w], i) => barrilete(c, x, y, w, ...PAPEL[(i * 2 + 1) % 6], az(`vg${i}`, -0.3, 0.3), `v${i}`, w * 1.6));
  loma(c, 1700, "#3f7d4a", 14, 210); loma(c, 1775, "#2c6040", 16, 150);
};
const Vuelo: React.FC = () => <><Nubes opacidad={0.16} /><Lienzo dibuja={dVuelo} /></>;

const ESPIGAS: Tema = { fondo: "linear-gradient(180deg, #1d0c18 0, #351122 560px, #5b1c26 1180px, #8a3228 1540px, #cf6a32 1720px, #e88a3c 1800px)", caba: "#9fd6fb", chaco: "#ffb443", tinta: "#fff3df", suave: "#f3d9c0", pista: "rgba(255,243,223,.13)", Atras: Pastos };
const BARRILETES: Tema = { fondo: "linear-gradient(180deg, #0f4f82 0, #1a68a2 700px, #2478b4 1250px, #4f9fd2 1600px, #a8d6ee 1760px)", caba: "#ffffff", chaco: "#ffd04a", tinta: "#ffffff", suave: "#e6f3fb", pista: "rgba(255,255,255,.17)", Atras: Vuelo };

const Marco: React.FC<{ t: Tema; nota: string; fuente: string; children: React.ReactNode }> = ({ t, nota, fuente, children }) => (
  <AbsoluteFill style={{ background: t.fondo }}><t.Atras />{children}
    <div style={{ position: "absolute", left: 64, width: 800, top: 1478, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.4, color: t.tinta }}><div>{nota}</div><div>Fuente: {fuente}</div></div>
  </AbsoluteFill>
);

// ─── Los años: una barra por lugar, desde que nace. `avance` sirve para animarla: las dos corren juntas y Chaco se detiene antes ───
const X0 = 64, K = 10.4, X = (e: number) => X0 + e * K, FC = datos.fin.caba, FH = datos.fin.chaco;
const Barra: React.FC<{ t: Tema; y: number; valor: number; n: number; lugar: string; color: string }> = ({ t, y, valor, n, lugar, color }) => (
  <>
    <Texto y={y - 72} t={46} w={520} color={t.tinta}>{lugar}</Texto>
    <div style={{ position: "absolute", right: 1080 - X(valor), top: y - 172 }}><div style={{ position: "relative", whiteSpace: "nowrap" }}><Num color={t.tinta} n={n} /></div></div>
    <div style={{ position: "absolute", left: X0, top: y, width: valor * K, height: 72, background: color, borderRadius: "0 12px 12px 0" }} />
  </>
);
const Num: React.FC<{ color: string; n: number }> = ({ color, n }) => <span style={{ fontFamily: "Piazzolla", fontWeight: 800, fontSize: 176, lineHeight: 0.86, letterSpacing: "-0.025em", color }}>{n}<span style={{ fontSize: 62 }}> años</span></span>;
const Anios: React.FC<{ t: Tema }> = ({ t }) => {
  const y1 = 690, y2 = 984, fin = y2 + 72;
  return (
    <Marco t={t} nota={SI} fuente={`INDEC, ${datos.fin.periodo}, por jurisdicción de residencia`}>
      <Texto y={272} t={62} color={t.tinta}>Cuántos años viviría,<br />en promedio, una persona</Texto>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {[0, 20, 40, 60].map((e) => <g key={e}><line x1={X(e)} x2={X(e)} y1={fin + 4} y2={fin + 18} stroke={t.suave} strokeOpacity={0.7} strokeWidth={2} /><text x={X(e)} y={fin + 50} textAnchor={e ? "middle" : "start"} fontFamily={mono} fontWeight={500} fontSize={25} fill={t.suave}>{e || "Al nacer"}</text></g>)}
      </svg>
      <Barra t={t} y={y1} valor={FC} n={CABA} lugar="Ciudad de Buenos Aires" color={t.caba} />
      <Barra t={t} y={y2} valor={FH} n={CHACO} lugar="Chaco" color={t.chaco} />
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect x={X(FH) + 4} y={y2 + 2} width={(FC - FH) * K - 6} height={68} rx={10} fill={t.pista} stroke={t.tinta} strokeWidth={4} strokeDasharray="11 9" />
        <line x1={X(FC) - 1} x2={X(FC) - 1} y1={y1 + 84} y2={y2 - 10} stroke={t.tinta} strokeWidth={3} strokeDasharray="4 10" strokeLinecap="round" />
        <path d={`M${X(FH) + 4} ${fin + 18}v20H${X(FC) - 2}v-20M${(X(FH) + X(FC)) / 2} ${fin + 38}v34`} fill="none" stroke={t.tinta} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Texto x={190} w={X(FC) - 190} y={fin + 92} t={118} alinea="right" color={t.tinta}>más de {MENOS} años</Texto>
      <Texto x={190} w={X(FC) - 190} y={fin + 214} t={50} alinea="right" color={t.tinta}>de diferencia</Texto>
    </Marco>
  );
};

// ─── La cobertura: cien figuras por lugar, contadas de a diez, con el color de cada lugar ────────────────────────
const Cien: React.FC<{ x: number; y: number; n: number; color: string; apagado: string; s: string }> = ({ x, y, n, color, apagado, s }) => (
  <>{Array.from({ length: 100 }, (_, i) => {
    const f = Math.floor(i / 10), k = i % 10, d = FORMAS_CHICAS[Math.floor(az(`${s}f${i}`, 0, FORMAS_CHICAS.length))];
    return <path key={i} d={d} transform={`translate(${x + 20 + k * 40.5} ${y + (9 - f) * 62 + 58}) scale(${32 * (az(`${s}e${i}`, 0, 1) > 0.5 ? -1 : 1)} 32)`} fill={i < n ? color : apagado} />;
  })}</>
);
const Cobertura: React.FC<{ t: Tema }> = ({ t }) => (
  <Marco t={t} nota="Estos datos no muestran la causa" fuente={datos.fuentes.cobertura}>
    <Texto y={272} t={62} color={t.tinta}>Sin obra social, prepaga<br />ni plan estatal</Texto>
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}><Cien x={64} y={760} n={SIN.chaco} color={t.chaco} apagado={t.pista} s="gh" /><Cien x={510} y={760} n={SIN.caba} color={t.caba} apagado={t.pista} s="gc" /></svg>
    {([[64, SIN.chaco, <>de cada 100<br />en Chaco</>], [510, SIN.caba, <>de cada 100 en la Ciudad<br />de Buenos Aires</>]] as const).map(([x, n, l]) => <React.Fragment key={x}><Texto x={x} y={448} t={200} w={400} color={t.tinta}>{n}</Texto><Texto x={x} y={648} t={38} w={430} color={t.tinta}>{l}</Texto></React.Fragment>)}
  </Marco>
);
const de = (E: React.FC<{ t: Tema }>, t: Tema): React.FC => () => <E t={t} />;
export const GRAFICOS: Record<string, React.FC> = { "graf-espigas-2": de(Anios, ESPIGAS), "graf-espigas-3": de(Cobertura, ESPIGAS), "graf-barriletes-2": de(Anios, BARRILETES), "graf-barriletes-3": de(Cobertura, BARRILETES) };
