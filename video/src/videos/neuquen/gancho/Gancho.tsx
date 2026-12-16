// El reel de Neuquén, segunda dirección visual (21 de diciembre de 2026): los primeros 16 segundos, aprobados por el autor. El resto y el montaje, en ../reel/ReelNeuquen.tsx. El autor rechazó la primera, un
// solo plano en 3D ("sin edición, sin ningún tipo de criterio audiovisual"). Esta usa el material de los reels aprobados
// (comercio-afiches y voto-reel): un corte por frase, un color por escena, foto recortada, papel rasgado y letra gastada.
// La idea: dos monumentos de verdad como barras, la columna de roca de Añelo y el Obelisco. El alto de cada uno es su dato.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random } from "remotion";
import datos from "../../../datos/neuquen.json";
import guion from "../../../datos/neuquen-voz.json";
import tiempos from "../../../datos/neuquen-v2-40s-grave-palabras-final.json";
import { DATINA } from "../../../estilo/datina";
import type { IdImagen } from "../../../estilo/licencias";
import { n0, pct } from "../../../estilo/textos";
import { camara, dato, tic } from "../../comercio/piezas";
import { Afiche, Cae, Capa, CREMA, Cursiva, foto, Fuente, Lienzo, mono, posado, saira, textura, TINTA, tope, tramo, useF } from "../../comercio-afiches/materiales";
import type { VozEditada } from "../../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../../otros-datos/voz";
import { Recorte } from "../../inflacion-ceros/Serio";
import { Rasgado, Rotulo, Textura } from "../../voto-reel/papeles";

if (guion.titulo !== "¿Por qué Neuquén es la provincia más rica del país?") throw new Error("Cambió el título del guion: cambiar la portada");
export const CELESTE = "#4fa9de";
export const AZUL = "#2467a6";
export const ARENA = "#e9dabb";

// ─── Los datos ──────────────────────────────────────────────────────────────────────────────────────────────────
const ANIO = datos.anio;
const fila = (nombre: string, anio: number) => {
  const p = datos.produccion.find((x) => x.nombre === nombre && x.anio === anio);
  if (!p) throw new Error(`Falta ${nombre} ${anio}`);
  return p;
};
const NQN = [fila("Neuquén", ANIO - 1).indice, fila("Neuquén", ANIO).indice];
const CABA = [fila("CABA", ANIO - 1).indice, fila("CABA", ANIO).indice];
const PETROLEO = fila("Neuquén", ANIO).petroleo;
if (!(NQN[0] < CABA[0] && NQN[1] > CABA[1] && NQN[1] >= 300 && NQN[1] < 350 && PETROLEO >= 55 && PETROLEO < 60)) throw new Error("Los datos ya no dicen lo que dice la voz");
export const FUENTE = `CEPAL e INDEC (${ANIO})`;

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
export const { cue } = tiemposDeVoz(guion.frases, tiempos as VozEditada, "guiones/neuquen-voz.md");
export const M = {
  neuquen: cue("pregunta", "Neuquén"), mas: cue("pregunta", "más"), pais: cue("pregunta", "país"),
  porque: cue("triple", "Porque"), ninguna: cue("triple", "ninguna"), habitante: cue("triple", "habitante"), triple: cue("triple", "triple"),
  en: cue("caba", "En"), paso: cue("caba", "pasó"), caba: cue("caba", "CABA"), venia: cue("caba", "venía"),
  la: cue("tierra", "La"), esta: cue("tierra", "está"), bajo: cue("tierra", "bajo"),
  de: cue("pesos", "De"), diez: cue("pesos", "10"), casi: cue("pesos", "casi"), seis: cue("pesos", "6"), petroleo: cue("pesos", "petróleo"),
  fin: cue("sueldo", "Si"),
};
enOrden(Object.values(M));
export const C = { triple: M.porque - 5, caba: M.en - 5, tierra: M.la - 5, baja: M.esta - 10, pesos: M.de + 8 };
const TITULO_TIERRA = C.baja + 9;
// la escena de los pesos termina donde empieza la del sueldo
export const FIN_GANCHO = M.fin - 5;
const SE_VE: [string, number, number][] = [
  ["El triple", M.triple + 7, C.caba],
  ["Que venía primera", M.caba + 13, C.tierra],
  ["Bajo tierra", TITULO_TIERRA + 6, C.pesos + 8],
  ["Petróleo y gas", M.petroleo + 5, FIN_GANCHO],
];
for (const [n, a, b] of SE_VE) if (b - a < 36) throw new Error(`${n}: se ve entero ${b - a} cuadros`);

// ─── Piezas ─────────────────────────────────────────────────────────────────────────────────────────────────────
export const SOMBRA = { filter: "drop-shadow(0 10px 12px rgba(0,0,0,.42))" };
// el fondo sobra 40 px por lado: así el sacudón de cámara no deja ver el borde
export const Papel: React.FC<{ color: string }> = ({ color }) => <AbsoluteFill style={{ left: -40, top: -40, width: 1160, height: 2000, backgroundColor: color }}><Capa src={textura("papel.png")} modo="multiply" /></AbsoluteFill>;
export const Rayas: React.FC<{ o?: number }> = ({ o = 0.3 }) => <Capa src={textura("plastico.png")} opacidad={o} />;
// Cada golpe de palabra sacude la cámara y se apaga en un tercio de segundo
const GOLPES: [number, number][] = [[M.neuquen, 0.5], [M.mas, 0.8], [C.triple + 5, 0.9], [M.triple, 1.1], [M.paso, 1.2], [TITULO_TIERRA, 1.3], [M.seis, 1.2]];
export const sacude = (f: number, mas: [number, number][] = []) => {
  let x = 0, y = 0;
  for (const [en, fuerza] of [...GOLPES, ...mas]) {
    const t = posado(f) - en;
    if (t < 0 || t > 12) continue;
    const k = fuerza * 22 * Math.exp(-t / 3.4);
    x += k * (random(`sx${en}${t}`) * 2 - 1);
    y += k * (random(`sy${en}${t}`) * 2 - 1);
  }
  return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
};
// Acercamiento de golpe con la palabra y después muy despacio
export const Empuja: React.FC<{ en: number; de?: number; a: number; centro: string; children: React.ReactNode }> = ({ en, de = 1, a, centro, children }) => {
  const f = useF() ?? 0;
  const s = de + (a - de) * tramo(f, en - 1, 7) + 0.00035 * Math.max(0, f - en);
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: centro }}>{children}</AbsoluteFill>;
};
// Un monumento parado sobre `piso`: su alto en píxeles es el dato
const Monumento: React.FC<{ src: IdImagen; x: number; alto: number; ancho: number; piso: number; en?: number }> = ({ src, x, alto, ancho, piso, en }) => {
  const f = useF() ?? 1e4;
  const k = en === undefined ? 1 : tramo(f, en, 11, Easing.out(Easing.back(1.25)));
  if (k <= 0) return null;
  return <Img src={foto(src)} style={{ position: "absolute", left: x - ancho / 2, top: piso - alto, width: ancho, height: alto, transform: `translateY(${(1 - k) * 1300}px)`, filter: "drop-shadow(14px 14px 12px rgba(0,0,0,.42))" }} />;
};
export const Chapa: React.FC<{ x: number; y: number; t: number; fondo?: string; color?: string; giro?: number; children: React.ReactNode }> = (p) => <Rotulo centrado {...p}>{p.children}</Rotulo>;

// ─── 1. La portada: el título queda detrás de la roca ───────────────────────────────────────────────────────────
export const Portada: React.FC = () => {
  const f = useF() ?? 0;
  const p = posado(f);
  const late = (en: number, k = 0.05) => 1 + k * Math.sin(Math.PI * tramo(f, en - 2, 11, Easing.linear));
  // los últimos cuadros se meten en la columna de roca: el corte cae sobre la misma piedra
  const zoom = interpolate(p, [C.triple - 9, C.triple], [1, 3.4], { ...tope, easing: Easing.in(Easing.cubic) });
  const roca = 1.09 - 0.09 * Easing.out(Easing.cubic)(Math.min(1, p / 16)) + 0.0007 * p;
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 58%" }}>
      <Papel color={CELESTE} />
      <AbsoluteFill style={{ transform: `translateY(${-0.16 * p}px)` }}>
        <Lienzo style={SOMBRA}><Cursiva x={62} y={400} t={128} color={TINTA}>¿Por qué</Cursiva></Lienzo>
        <AbsoluteFill style={{ transform: `scale(${late(M.neuquen)})`, transformOrigin: "46% 35%" }}>
          <Lienzo style={SOMBRA}><Afiche x={60} y={842} t={500} ancho={888} color={CREMA}>NEUQUÉN</Afiche></Lienzo>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${roca})`, transformOrigin: "50% 100%" }}>
        <Img src={foto("recorte-anelo-bardas")} style={{ position: "absolute", left: -1010, top: 236, width: 2757, maxWidth: "none", filter: "contrast(1.12) saturate(1.15) drop-shadow(0 -10px 12px rgba(0,0,0,.4))" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 47%, rgba(28,8,4,.58) 60%, rgba(20,6,3,.7) 100%)" }} />
      </AbsoluteFill>
      <Lienzo style={SOMBRA}><Cursiva x={62} y={1062} t={104} color={CREMA}>es la provincia</Cursiva></Lienzo>
      <AbsoluteFill style={{ transform: `scale(${late(M.mas, 0.13)})`, transformOrigin: "46% 65%" }}><Lienzo style={SOMBRA}><Afiche x={60} y={1440} t={410} ancho={888} color={DATINA.sol}>MÁS RICA</Afiche></Lienzo></AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${late(M.pais)})`, transformOrigin: "20% 79%" }}><Lienzo style={SOMBRA}><Cursiva x={62} y={1562} t={116} color={CREMA}>del país?</Cursiva></Lienzo></AbsoluteFill>
      <Rayas o={0.26} />
    </AbsoluteFill>
  );
};

// ─── 2. El triple: tres cajas iguales, cada una un promedio del país, al lado de la columna ─────────────────────
export const PISO = 1500;
const ASPECTO = 0.52; // el ancho de la columna de roca, en partes de su alto
const U = 2.45; // píxeles por punto: el promedio del país es 100
const Caja: React.FC<{ i: number; en: number }> = ({ i, en }) => (
  <Cae en={en} centro="73% 70%" giro={i % 2 ? 9 : -9}>
    <div style={{ position: "absolute", left: 640, top: PISO - 100 * U * (i + 1), width: 300, height: 100 * U - 5, overflow: "hidden", boxShadow: "12px 12px 14px rgba(0,0,0,.4)" }}>
      <Textura de="kraft.jpg" x={90 * i} y={200 * i} />
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 26px rgba(80,45,10,.45), inset 0 0 3px rgba(60,30,5,.9)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 34, marginTop: -17, background: "rgba(246,238,219,.42)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: saira, fontWeight: 900, color: TINTA, lineHeight: 0.92 }}>
        <span style={{ fontSize: 62 }}>PROMEDIO</span><span style={{ fontSize: 62 }}>DEL PAÍS</span>
      </div>
    </div>
  </Cae>
);
export const Triple: React.FC = () => {
  const f = useF() ?? 0;
  const alto = NQN[1] * U;
  return (
    <AbsoluteFill>
      <Papel color={ARENA} />
      <Empuja en={M.triple} a={1.035} centro="45% 80%">
        <div style={{ position: "absolute", left: 0, right: 0, top: PISO, bottom: 0, background: "rgba(90,50,15,.16)" }} />
        <AbsoluteFill style={{ transform: `scale(${3 - 2 * tramo(f, C.triple - 1, 9, Easing.out(Easing.cubic))})`, transformOrigin: "31% 60%" }}><Monumento src="recorte-columna-anelo" x={335} alto={alto} ancho={alto * ASPECTO} piso={PISO} /></AbsoluteFill>
        <Cae en={M.ninguna} centro="31% 66%"><Chapa x={335} y={1210} t={92} fondo={DATINA.sol} giro={-3}>NEUQUÉN</Chapa></Cae>
        {[M.habitante - 4, M.triple - 6, M.triple].map((en, i) => <Caja key={i} i={i} en={en} />)}
      </Empuja>
      {f >= C.triple + 7 ? <Lienzo><Cursiva x={62} y={346} t={76} color={TINTA}>Ninguna produce tanto</Cursiva><Cursiva x={62} y={424} t={76} color={TINTA}>por habitante</Cursiva></Lienzo> : null}
      <Cae en={M.triple - 4} centro="45% 31%"><Lienzo style={{ filter: "drop-shadow(0 8px 8px rgba(0,0,0,.28))" }}><Afiche x={60} y={688} t={320} ancho={888} color={AZUL}>EL TRIPLE</Afiche></Lienzo></Cae>
      <Rayas />
      {f >= C.triple + 7 ? <Fuente texto={FUENTE} color={TINTA} /> : null}
    </AbsoluteFill>
  );
};

// ─── 3. El sorpasso: primero de cerca, a la altura de las puntas, y con "CABA" se abre el plano ─────────────────
export const Paso: React.FC = () => {
  const f = useF() ?? 0;
  const k = tramo(f, M.paso - 3, 9, Easing.out(Easing.back(1.7)));
  const valor = ([a, b]: number[]) => a + (b - a) * k;
  const [altoN, altoC] = [valor(NQN) * U, valor(CABA) * U];
  const abre = f >= M.caba - 1;
  const s = abre ? 1.04 - 0.04 * tramo(f, M.caba - 1, 8) : 2.05 + 0.004 * (posado(f) - C.caba);
  const [xN, xC] = [300, 700];
  // el "1.º" salta de una punta a la otra
  const salto = tramo(f, M.paso - 3, 10, Easing.inOut(Easing.cubic));
  const xP = xC + (xN - xC) * salto;
  const yP = PISO - (altoC + (altoN - altoC) * salto) - 78 - 190 * Math.sin(Math.PI * salto) * (abre ? 1 : 0.55);
  return (
    <AbsoluteFill>
      <Papel color={AZUL} />
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "47% 38%" }}>
        <div style={{ position: "absolute", left: -200, right: -200, top: PISO, height: 700, background: "rgba(0,0,0,.2)" }} />
        <Lienzo><path d={`M-40 ${PISO - altoC}H1120`} stroke={CREMA} strokeWidth={5} strokeDasharray="18 14" /></Lienzo>
        <Monumento src="recorte-obelisco" x={xC} alto={altoC} ancho={altoC * 0.142} piso={PISO} />
        <Monumento src="recorte-columna-anelo" x={xN} alto={altoN} ancho={NQN[1] * U * ASPECTO} piso={PISO} />
        <div style={{ position: "absolute", left: xP - 58, top: yP - 42, width: 116, height: 116, borderRadius: "50%", overflow: "hidden", backgroundColor: DATINA.sol, border: `7px solid ${CREMA}`, boxSizing: "border-box", boxShadow: "0 10px 14px rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: saira, fontWeight: 900, fontSize: 68, color: TINTA, transform: `rotate(${-360 * salto - 6}deg)` }}><Img src={textura("oro.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /><span style={{ position: "relative" }}>1.ª</span></div>
        {abre ? (
          <>
            <Chapa x={xN} y={1180} t={78} fondo={DATINA.sol} giro={-3}>NEUQUÉN</Chapa>
            <Chapa x={xN} y={1288} t={104} giro={-3}>{n0(NQN[1])}</Chapa>
            <Chapa x={xC} y={1180} t={78} fondo={CREMA} giro={2}>CABA</Chapa>
            <Chapa x={xC} y={1288} t={104} giro={2}>{n0(CABA[1])}</Chapa>
          </>
        ) : null}
      </AbsoluteFill>
      {abre ? (
        <>
          <Lienzo style={SOMBRA}><Cursiva x={62} y={338} t={84} color={CREMA}>{`En ${ANIO}`}</Cursiva></Lienzo>
          <Cae en={M.caba - 3} centro="45% 25%"><Lienzo style={SOMBRA}><Afiche x={60} y={574} t={250} ancho={888} color={DATINA.sol}>PASÓ A CABA</Afiche></Lienzo></Cae>
          <Cae en={M.caba + 5} desde="derecha"><Lienzo style={SOMBRA}><Cursiva x={430} y={660} t={70} color={CREMA}>que venía primera</Cursiva></Lienzo></Cae>
          <div style={{ position: "absolute", left: 64, top: 1512, fontFamily: mono, fontWeight: 700, fontSize: 28, color: CREMA }}>Producción por habitante, país = 100</div>
        </>
      ) : <Lienzo style={SOMBRA}><Cursiva x={62} y={400} t={150} color={CREMA}>{`En ${ANIO}`}</Cursiva></Lienzo>}
      <Rayas o={0.26} />
      {abre ? <Fuente texto={FUENTE} /> : null}
    </AbsoluteFill>
  );
};

// ─── 4. Bajo tierra: la foto se termina en un borde roto y la cámara cae por debajo ─────────────────────────────
export const Petroleo: React.FC<{ top?: number }> = ({ top = 0 }) => {
  const p = posado(useF() ?? 0);
  return <Img src={textura("petroleo.jpg")} style={{ position: "absolute", left: -60, top: top - 60 + 14 * Math.sin(p / 13), width: 1200, height: 2134, maxWidth: "none", transform: `scale(${1.06 + 0.02 * Math.sin(p / 19)})` }} />;
};
export const PUNTA = (i: number) => `L${i * 20 - 10} ${(2094 + 9 * Math.sin(i * 0.9) + 14 * (random(`fl${i}`) - 0.5)).toFixed(1)}`;
export const Tierra: React.FC = () => {
  const f = useF() ?? 0;
  const cae = interpolate(posado(f), [C.baja, C.baja + 10], [0, 1], { ...tope, easing: Easing.bezier(0.7, 0, 0.2, 1) });
  const vel = Math.sin(Math.PI * cae);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0c10" }}>
      <AbsoluteFill style={{ transform: `translateY(${-1920 * cae}px)`, filter: vel > 0.05 ? `blur(${5 * vel}px)` : undefined }}>
        <div style={{ position: "absolute", left: 0, top: 1700, width: 1080, height: 2200, overflow: "hidden" }}><Petroleo top={220} /></div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1960, overflow: "hidden", clipPath: "polygon(0 0,100% 0,100% 1790px,0 1790px)" }}>
          <Img src={foto("anelo-estepa")} style={{ position: "absolute", left: -900, top: 0, height: 1920, maxWidth: "none", filter: "contrast(1.3) saturate(1.35) brightness(1.02)", transform: `scale(${1.02 + 0.0014 * (posado(f) - C.tierra)})`, transformOrigin: "50% 60%" }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #17507f 0%, #3f8fc6 24%, rgba(230,120,60,.85) 44%, rgba(255,190,120,.6) 100%)", mixBlendMode: "multiply" }} />
        </div>
        {/* el canto de la hoja de la foto, y las capas de papel que la cámara atraviesa */}
        <AbsoluteFill style={{ top: 0, height: 1920, overflow: "visible" }}><Rasgado borde={1790} tapa="abajo" color="#a84a2a" semilla="capa1" /></AbsoluteFill>
        <AbsoluteFill style={{ transform: "translateY(150px)" }}><Rasgado borde={1790} tapa="abajo" color="#6e2c1a" semilla="capa2" /></AbsoluteFill>
        <div style={{ position: "absolute", left: 0, top: 2090, width: 1080, height: 1900, overflow: "hidden" }}><Petroleo top={-120} /></div>
        <Lienzo style={{ top: 0, height: 1920, overflow: "visible" }}><path d={`M-10 2040 ${Array.from({ length: 56 }, (_, i) => PUNTA(i)).join(" ")} L1100 2040Z`} fill="#6e2c1a" /><path d={`M${Array.from({ length: 56 }, (_, i) => PUNTA(i)).join(" ").slice(1)}`} fill="none" stroke="#fffaf0" strokeWidth={13} strokeLinejoin="round" /></Lienzo>
        <Lienzo style={SOMBRA}><Cursiva x={62} y={420} t={104} color={CREMA}>La explicación está</Cursiva></Lienzo>
      </AbsoluteFill>
      <Cae en={TITULO_TIERRA} centro="45% 48%"><Lienzo style={SOMBRA}><Afiche x={60} y={860} t={560} ancho={888} color={CREMA}>BAJO</Afiche><Afiche x={60} y={1290} t={520} ancho={888} color={DATINA.sol}>TIERRA</Afiche></Lienzo></Cae>
      <Rayas o={0.18} />
    </AbsoluteFill>
  );
};

// ─── 5. Diez pesos: el petróleo se escurre, y vuelve a subir hasta tapar su parte ───────────────────────────────
const [ALTO_FAJO, TIRA] = [700, 70];
// El billete de un peso de verdad (ley 18.188), recortado a tijera como en los reels de la inflación. Está en public/local/,
// que no se sube: lo prepara scripts/preparar-billetes-local.py
const Peso: React.FC<{ i: number; en: number }> = ({ i, en }) => (
  <Cae en={en} desde={i % 2 ? "derecha" : "izquierda"} giro={i % 2 ? 8 : -8}>
    <div style={{ position: "absolute", left: 140 + (random(`px${i}`) - 0.5) * 40, top: PISO - ALTO_FAJO + i * TIRA - 18, transform: `rotate(${(random(`pg${i}`) - 0.5) * 3}deg)`, transformOrigin: "50% 0" }}>
      <Recorte src="peso-ley-1.png" ancho={760} semilla={`peso${i}`} sombra={0.7} />
    </div>
  </Cae>
);
export const Pesos: React.FC = () => {
  const f = useF() ?? 0;
  const p = posado(f);
  const nivel = f < M.casi - 6
    ? interpolate(p, [C.pesos, C.pesos + 13], [-80, PISO + 10], { ...tope, easing: Easing.bezier(0.6, 0, 0.3, 1) })
    : interpolate(p, [M.casi - 6, M.seis + 5], [PISO + 10, PISO - (ALTO_FAJO * PETROLEO) / 100], { ...tope, easing: Easing.out(Easing.cubic) });
  const quieto = f > M.seis + 5 ? 0.45 : 1;
  const linea = (corre: number) => `M-20 2000 ${Array.from({ length: 58 }, (_, i) => `L${i * 20 - 20} ${(nivel + corre + quieto * (15 * Math.sin(i * 0.33 + p * 0.21) + 8 * Math.sin(i * 0.71 - p * 0.17))).toFixed(1)}`).join(" ")} L1120 2000Z`;
  return (
    <AbsoluteFill>
      <Papel color={DATINA.sol} />
      <Empuja en={M.seis} a={1.03} centro="47% 62%">
        {Array.from({ length: 10 }, (_, i) => <Peso key={i} i={i} en={C.pesos + 5 + i * 1.7} />)}
        <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 -8px 8px rgba(0,0,0,.35))", overflow: "visible" }}>
          <defs><clipPath id="petroleo-nivel"><path d={linea(0)} /></clipPath></defs>
          <g clipPath="url(#petroleo-nivel)" opacity={0.86} style={{ mixBlendMode: "multiply" }}>
            <image href={textura("petroleo.jpg")} x={-40} y={nivel * 0.35 - 420} width={1180} height={2400} preserveAspectRatio="none" />
          </g>
          <path d={linea(0)} fill="none" stroke="#8fb4d6" strokeWidth={5} opacity={0.75} />
        </svg>
        <Cae en={M.petroleo - 5} desde="abajo" giro={6}><Chapa x={505} y={1215} t={82} fondo={CREMA} giro={-2.5}>salen del petróleo y el gas</Chapa></Cae>
      </Empuja>
      {f >= C.pesos + 8 ? <Lienzo><Cursiva x={62} y={362} t={72} color={TINTA}>De cada 10 pesos que genera,</Cursiva></Lienzo> : null}
      <Cae en={M.casi + 1} centro="45% 30%"><Lienzo style={{ filter: "drop-shadow(0 8px 8px rgba(0,0,0,.28))" }}><Afiche x={60} y={744} t={510} ancho={888} color={TINTA}>CASI 6</Afiche></Lienzo></Cae>
      {f >= M.petroleo + 4 ? <div style={{ position: "absolute", left: 64, top: 1390, width: 850, fontFamily: mono, fontWeight: 700, fontSize: 29, lineHeight: 1.35, color: CREMA }}>{`${pct(PETROLEO)} de lo que produce la provincia (valor agregado, a precios de 2004)`}</div> : null}
      <Rayas o={0.24} />
      <Fuente texto={FUENTE} />
    </AbsoluteFill>
  );
};

// ─── Los efectos ─────────────────────────────────────────────────────────────────────────────────────────────────
const papel = (desde: number, volumen = 0.3): Efecto => ({ archivo: "papel", desde, volumen });
export const EFECTOS: Efecto[] = [
  tic(M.neuquen, 0.26), dato(M.mas, 0.3), camara(C.triple - 9, 0.3), dato(C.triple + 6, 0.26),
  ...[M.habitante - 2, M.triple - 4].map((t) => tic(t, 0.34)), dato(M.triple, 0.38),
  papel(C.caba - 3), camara(M.paso - 5, 0.26), dato(M.paso + 3, 0.38), papel(M.caba - 3, 0.26),
  camara(C.baja, 0.36), papel(C.baja + 2, 0.36), dato(TITULO_TIERRA + 1, 0.4),
  camara(C.pesos, 0.22), ...Array.from({ length: 10 }, (_, i) => tic(Math.round(C.pesos + 8 + i * 1.7), 0.16)), dato(M.seis, 0.4), tic(M.petroleo, 0.3),
];
