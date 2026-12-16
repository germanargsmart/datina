// Cinco metáforas para el reel de la esperanza de vida (27 de diciembre de 2026), en cuadros fijos: portada (a) y años (b).
// Las letras son las del reel: el título es el mismo Gancho de la portada de los barriletes, y la nota va en Chivo Mono.
// Los fondos los arma scripts/metaforas-esperanza/fondos.py. La quinta es la portada del autor, sin tocar.
import React from "react";
import { AbsoluteFill, Composition, Img, registerRoot, staticFile } from "remotion";
import datos from "../../datos/esperanza-vida.json";
import { Firma, mono } from "../comercio-afiches/materiales";
import { az, CABA, CHACO, FirmaCien, Lienzo, MENOS, SI, Texto } from "./cien-vidas";
import { barrilete, BarriletesA, Dia, Gancho, loma, PAPEL } from "./mundos";

type C = CanvasRenderingContext2D;
const Nota: React.FC<{ color?: string; fondo?: string; clave?: string }> = ({ color = "#ffffff", fondo, clave }) => (
  <div style={{ position: "absolute", left: fondo ? 48 : 64, bottom: 322, padding: fondo ? "8px 16px" : 0, backgroundColor: fondo, fontFamily: mono, fontWeight: 500, fontSize: 24, lineHeight: 1.4, color }}><div>Esperanza de vida al nacer{clave ? `. ${clave}` : ""}</div><div>{SI}</div><div>Fuente: INDEC, {datos.fin.periodo}, por jurisdicción de residencia</div></div>
);
const Anios: React.FC<{ caba?: string; chaco?: string; x2?: number }> = ({ caba = "#ffffff", chaco = "#ffd04a", x2 = 562 }) => (
  <>
    <Texto y={262} w={480} t={190} color={caba}>{CABA}<span style={{ fontSize: 54 }}> años</span></Texto><Texto y={456} w={440} t={46} color={caba}>Ciudad de<br />Buenos Aires</Texto>
    <Texto x={x2} y={262} w={420} t={190} color={chaco}>{CHACO}<span style={{ fontSize: 54 }}> años</span></Texto><Texto x={x2} y={456} w={330} t={46} color={chaco}>Chaco</Texto>
  </>
);
const Fondo: React.FC<{ de: string; children: React.ReactNode }> = ({ de, children }) => <AbsoluteFill><Img src={staticFile(`${de}.png`)} style={{ width: 1080, height: 1920 }} />{children}<Firma color="#ffffff" sinSol /></AbsoluteFill>;

// 5. Los barriletes de la Ciudad, uno por año: en Chaco se sueltan los que faltan
const FALTAN = CABA - CHACO, XM = 500, B = 1765;
const sueltos = (c: C) => {
  const atados = Array.from({ length: CHACO }, (_, i) => ({ i, x: 60 + ((i * 61.8034) % 100) * 9 + az(`mx${i}`, -14, 14), y: 975 + 230 * az(`my${i}`, 0, 1) ** 0.9 + Math.abs(((i * 61.8034) % 100) - 48) * 2.2 }));
  atados.forEach(({ i, x, y }) => { c.strokeStyle = "rgba(255,255,255,.72)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(XM, B); c.quadraticCurveTo(XM + (x - XM) * az(`mc${i}`, 0.55, 0.8), B - (B - y) * 0.28, x, y + 22); c.stroke(); });
  atados.sort((a, b) => a.y - b.y).forEach(({ i, x, y }) => barrilete(c, x, y, az(`mw${i}`, 52, 74), ...PAPEL[i % 6], az(`mg${i}`, -0.32, 0.32), `m${i}`, az(`mk${i}`, 60, 110)));
  // los que se van: más arriba, inclinados por el viento y con el hilo cortado
  const idos = [[520, 905, 0.5], [640, 820, 0.62], [560, 700, 0.48], [745, 715, 0.7], [765, 880, 0.55], [840, 610, 0.66], [862, 790, 0.8]];
  if (idos.length !== FALTAN) throw new Error("Los barriletes sueltos tienen que ser los años de diferencia");
  idos.forEach(([x, y, g], i) => {
    c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x - 20, y + 60); c.bezierCurveTo(x - 60, y + 150, x + 20 - i * 4, y + 160, x - 70, y + 235); c.stroke();
    barrilete(c, x, y, 86, ...PAPEL[i % 6], g, `s${i}`, 118);
  });
  loma(c, 1755, "#3f7d4a", 12, 210); loma(c, 1815, "#2c6040", 16, 150);
};
const CUADROS: Record<string, React.FC> = {
  "1-puerta-a": () => <Fondo de="puerta-a"><Gancho color="#ffffff" /></Fondo>,
  "1-puerta-b": () => <Fondo de="puerta-b"><Anios /><Texto x={600} y={806} w={310} t={50} alinea="right" color="#0b3a5c">más de<br />{MENOS} años</Texto><Nota fondo="rgba(16,40,22,.78)" /></Fondo>,
  "2-dia-a": () => <Fondo de="dia-a"><Gancho color="#ffffff" /></Fondo>,
  "2-dia-b": () => <Fondo de="dia-b"><Anios chaco="#ffffff" /><Nota fondo="rgba(20,12,24,.72)" /></Fondo>,
  "3-album-a": () => <Fondo de="album-a"><Gancho color="#ffffff" /></Fondo>,
  "3-album-b": () => <Fondo de="album-b"><Anios x2={540} /><Nota clave="Última hoja, una foto por año" /></Fondo>,
  "4-telon-a": () => <Fondo de="telon-a"><Gancho color="#ffffff" /></Fondo>,
  "4-telon-b": () => <Fondo de="telon-b"><Anios /><Nota /></Fondo>,
  "5-barriletes-a": () => <><BarriletesA /><FirmaCien /></>,
  "5-barriletes-b": () => <Dia nubes={0.4}><Anios /><Lienzo dibuja={sueltos} /><Texto x={64} y={650} t={62}>más de<br />{MENOS} años</Texto><Nota color="#0b3a5c" clave="Cada barrilete, un año" /><FirmaCien /></Dia>,
};
registerRoot(() => <>{Object.entries(CUADROS).map(([id, component]) => <Composition key={id} id={id} component={component} width={1080} height={1920} fps={30} durationInFrames={1} />)}</>);
