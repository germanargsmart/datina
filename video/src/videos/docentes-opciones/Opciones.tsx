// Opciones para reemplazar los lápices y la portada del sueldo docente (pedido del autor del 24 de diciembre de 2026: "no
// estoy seguro si la portada está buena con un fajo de billetes y un lápiz", "sin mucho IA slop", "alguna con lapicera").
// Son láminas quietas para elegir, no un video. Cada cuadro es una: portada y escena con datos de cada opción.
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadBeanie } from "@remotion/google-fonts/ReenieBeanie";
import guion from "../../datos/docentes-voz.json";
import { DATINA, pesos } from "../../estilo/datina";
import { pct } from "../../estilo/textos";
import { Grano, Filtros } from "../collage/piezas";
import { Etiqueta, Firma, Materiales, Pie, Pizarron, Rayones, Titulo, X } from "../reels/escuela";
import { CREMA, Fondo, mono, saira } from "../salarios-collage/afiche";

const birome = loadBeanie("normal", { subsets: ["latin"] }).fontFamily; // la letra apurada
const mat = (n: string) => staticFile(`collage/opciones/${n}`);
const TINTA = "#15171b";
const SOL = DATINA.sol;
const TINTA_AZUL = "#17348f";
const ROJA = "#c3222b";
const G = guion.pantalla;
const ORDEN = G.provincias.map((p) => ({ nombre: p.nombre, valor: p.valor - p.extra })).sort((a, b) => b.valor - a.valor);
const ALTA = ORDEN[0];
const BAJA = ORDEN[ORDEN.length - 1];
const M = 1e6;
const FUENTE = "CGECSE, Secretaría de Educación (2026)";
const dice = (id: string) => {
  const m = guion.frases.find((f) => f.id === id)?.texto.match(/\d+(?:\.\d{3})+/);
  if (!m) throw new Error(`La frase ${id} ya no tiene su cifra`);
  return `$${m[0]}`;
};
const CIFRAS = [dice("primera"), dice("ultima")];
const NOTA = `Pesos brutos por mes, ${G.mes}`;

// ---------- las piezas
// La birome: 1200 x 170 acostada con la punta a la izquierda. La tinta sale de la punta y llega hasta `lleno` (0 a 1)
const Birome: React.FC<{ x: number; y: number; largo: number; giro: number; lleno: number; tinta?: "azul" | "roja" }> = ({ x, y, largo, giro, lleno, tinta = "azul" }) => {
  const k = largo / 1200;
  const img = { position: "absolute", left: 0, top: 0, width: largo, height: 170 * k, maxWidth: "none" } as const;
  return (
    <div style={{ position: "absolute", left: x, top: y - 85 * k, width: largo, height: 170 * k, transformOrigin: "0 50%", transform: `rotate(${giro}deg)`, filter: "drop-shadow(0 10px 9px rgba(0,0,0,.42))" }}>
      <Img src={mat("birome.png")} style={img} />
      <Img src={mat(`tinta-${tinta}.png`)} style={{ ...img, clipPath: `inset(0 ${(1200 - 176 - lleno * 974) * k}px 0 0)` }} />
      <Img src={mat("birome-brillo.png")} style={img} />
    </div>
  );
};
// Un relleno a mano: la birome (o la tiza) va y viene de abajo a arriba hasta tapar la barra
const Garabato: React.FC<{ x: number; y: number; ancho: number; alto: number; color: string; grosor: number; paso: number; semilla: string; mezcla?: boolean }> = ({ x, y, ancho, alto, color, grosor, paso, semilla, mezcla }) => {
  const r = (k: string) => random(`${semilla}-${k}`) - 0.5;
  let d = `M${x} ${y + alto}`;
  for (let i = 0, px = x; px < x + ancho; i++, px += paso * (0.8 + 0.4 * (r(`p${i}`) + 0.5))) {
    const arriba = i % 2 === 0;
    const fin = Math.min(px + paso, x + ancho);
    const yy = arriba ? y + r(`a${i}`) * 12 : y + alto + r(`b${i}`) * 12;
    d += ` Q${px + r(`c${i}`) * 6 + (arriba ? 4 : 0)} ${y + alto / 2 + r(`d${i}`) * 14} ${fin + (arriba ? 13 : -6)} ${yy}`;
  }
  return <path d={d} fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" opacity={0.93} style={mezcla ? { mixBlendMode: "multiply" } : undefined} />;
};
const Lienzo: React.FC<{ children: React.ReactNode; tiza?: boolean }> = ({ children, tiza }) => (
  <AbsoluteFill style={tiza ? { maskImage: `url(${mat("tiza.png")})`, maskSize: "1400px 1400px" } : undefined}>
    <svg width={1080} height={1920} style={{ overflow: "visible" }}>
      {children}
    </svg>
  </AbsoluteFill>
);
const Mano: React.FC<{ x: number; y: number; tam: number; color: string; giro?: number; grosor?: number; children: React.ReactNode }> = ({ x, y, tam, color, giro = 0, grosor = tam / 75, children }) => (
  <text x={x} y={y} fontFamily={birome} fontSize={tam} fill={color} stroke={color} strokeWidth={grosor} transform={`rotate(${giro} ${x} ${y})`}>
    {children}
  </text>
);
// Un círculo a mano, que no cierra justo
const Rodeo: React.FC<{ cx: number; cy: number; rx: number; ry: number; color: string; grosor: number; semilla: string }> = ({ cx, cy, rx, ry, color, grosor, semilla }) => {
  const p = Array.from({ length: 44 }, (_, i) => {
    const a = -2.3 + (i / 43) * Math.PI * 2.16;
    const k = 1 + 0.05 * Math.sin(a * 2 + 1) + 0.05 * (i / 43) + 0.008 * (random(`${semilla}${i}`) - 0.5);
    return `${(cx + rx * k * Math.cos(a)).toFixed(1)} ${(cy + ry * k * Math.sin(a)).toFixed(1)}`;
  });
  return <path d={`M${p.join(" L")}`} fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" />;
};
const Hoja: React.FC = () => <Img src={mat("hoja.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />;
const pregunta = (c: [string, string], tam = 1) => [
  { en: 0, txt: "¿Cuánto cobra", tam: 128 * tam, color: c[0] },
  { en: 0, txt: "UN MAESTRO", tam: 285 * tam, color: c[1], molde: true },
  { en: 0, txt: "de primaria en", tam: 108 * tam, color: c[0] },
  { en: 0, txt: "LA ARGENTINA?", tam: 232 * tam, color: c[0], molde: true },
];

// ---------- A. la birome: la tinta que queda es el sueldo
const LLENA = 2.6 * M; // con cuánto está llena
const A1 = () => (
  <>
    <Fondo color="#1d6a4e" />
    <Birome x={96} y={1475} largo={1180} giro={-19} lleno={0.36} />
    <Titulo t={9} y={290} renglones={pregunta([CREMA, SOL])} />
    <Firma t={9} color={CREMA} />
  </>
);
const A2 = () => (
  <>
    <Fondo color="#a8482a" />
    {[ALTA, BAJA].map((p, i) => (
      <React.Fragment key={p.nombre}>
        <Birome x={130 + i * 450} y={1500} largo={840} giro={-90} lleno={p.valor / LLENA} />
        <Etiqueta t={9} en={0} x={196 + i * 450} y={1130} tam={64}>{CIFRAS[i]}</Etiqueta>
        <Etiqueta t={9} en={0} x={196 + i * 450} y={1056} tam={46} fondo={TINTA} color={CREMA}>{p.nombre.toLocaleUpperCase("es-AR")}</Etiqueta>
      </React.Fragment>
    ))}
    <Titulo t={9} y={290} renglones={[{ en: 0, txt: "En el otro extremo está", tam: 88, color: CREMA }, { en: 0, txt: "MISIONES", tam: 270, color: SOL, molde: true }]} />
    <Pie nota={`La tinta es el sueldo. ${NOTA}`} fuente={FUENTE} />
    <Firma t={9} color={CREMA} />
  </>
);
// ---------- B. la hoja: todo escrito a birome, y la maestra corrige en rojo
const B1 = () => (
  <>
    <Hoja />
    <Titulo t={9} y={290} renglones={pregunta([TINTA, TINTA_AZUL])} />
    <Lienzo>
      <Mano x={150} y={1290} tam={215} color={TINTA_AZUL} giro={-3}>$ _ _ _ _</Mano>
      <Rodeo cx={500} cy={1235} rx={400} ry={135} color={ROJA} grosor={10} semilla="a" />
      <Mano x={330} y={1510} tam={135} color={ROJA} giro={-5}>¡completar!</Mano>
    </Lienzo>
    <Firma t={9} color={TINTA} />
  </>
);
const B2 = () => {
  const U = 345;
  return (
    <>
      <Hoja />
      <Lienzo>
        {[ALTA, BAJA].map((p, i) => (
          <React.Fragment key={p.nombre}>
            <Mano x={84} y={900 + i * 330} tam={104} color={TINTA_AZUL}>{`${p.nombre}, ${CIFRAS[i]}`}</Mano>
            <Garabato x={84} y={935 + i * 330} ancho={(p.valor / M) * U} alto={128} color={TINTA_AZUL} grosor={6.5} paso={9} semilla={p.nombre} mezcla />
          </React.Fragment>
        ))}
        <Mano x={520} y={1350} tam={118} color={ROJA} giro={-5}>¡menos de</Mano>
        <Mano x={540} y={1440} tam={118} color={ROJA} giro={-5}>la mitad!</Mano>
      </Lienzo>
      <Titulo t={9} y={290} renglones={[{ en: 0, txt: "En el otro extremo está", tam: 88, color: TINTA }, { en: 0, txt: "MISIONES", tam: 320, color: ROJA, molde: true }]} />
      <Pie color={TINTA} nota={NOTA} fuente={FUENTE} />
      <Firma t={9} color={TINTA} />
    </>
  );
};
// ---------- C. la tiza: el pizarrón es la lámina, y las barras son trazos de tiza
const TizaTitulo: React.FC<{ y: number; txt: string; tam: number; color: string; ancho?: number }> = ({ y, txt, tam, color, ancho }) => (
  <text x={X} y={y} fontFamily={saira} fontWeight={900} fontSize={tam} fill={color} textLength={ancho} lengthAdjust="spacingAndGlyphs">{txt}</text>
);
const C1 = () => (
  <>
    <Pizarron />
    <Lienzo tiza>
      <Mano x={X} y={400} tam={185} color="#fbf8ee" grosor={6}>¿Cuánto cobra</Mano>
      <TizaTitulo y={650} txt="UN MAESTRO" tam={285} color="#ffd34d" ancho={850} />
      <Mano x={X} y={790} tam={165} color="#fbf8ee" grosor={6}>de primaria en</Mano>
      <TizaTitulo y={1000} txt="LA ARGENTINA?" tam={232} color="#fbf8ee" ancho={850} />
      <path d="M80 1060 Q 480 1036 900 1054 Q 500 1062 130 1084" stroke="#ffd34d" strokeWidth={13} fill="none" strokeLinecap="round" />
      <Mano x={230} y={1420} tam={330} color="#fbf8ee" grosor={13}>$ ?</Mano>
      <Rodeo cx={440} cy={1335} rx={330} ry={165} color="#ff9d8a" grosor={15} semilla="c" />
    </Lienzo>
    <Firma t={9} color={CREMA} />
  </>
);
const C2 = () => {
  const base = 1395;
  const U = 232;
  return (
    <>
      <Pizarron />
      <Lienzo tiza>
        <Mano x={X} y={370} tam={112} color="#fbf8ee" grosor={5}>En el otro extremo está</Mano>
        <TizaTitulo y={630} txt="MISIONES" tam={300} color="#ffd34d" ancho={850} />
        <path d={`M60 ${base + 12} Q 500 ${base + 2} 950 ${base + 12}`} stroke="#fbf8ee" strokeWidth={11} fill="none" strokeLinecap="round" />
        {[ALTA, BAJA].map((p, i) => {
          const h = (p.valor / M) * U;
          return (
            <g key={p.nombre}>
              <g transform={`rotate(-90 ${130 + i * 430} ${base})`}>
                <Garabato x={130 + i * 430} y={base} ancho={h} alto={270} color={i === 0 ? "#fbf8ee" : "#ffd34d"} grosor={19} paso={15} semilla={`t${i}`} />
              </g>
              <Mano x={135 + i * 430} y={base - h - 40} tam={108} grosor={5} color={i === 0 ? "#fbf8ee" : "#ffd34d"}>{CIFRAS[i]}</Mano>
              <Mano x={150 + i * 430} y={base + 88} tam={104} grosor={5} color="#fbf8ee">{p.nombre}</Mano>
            </g>
          );
        })}
      </Lienzo>
      <Firma t={9} color={CREMA} />
      <div style={{ position: "absolute", left: 0, top: 24 }}><Pie nota={NOTA} fuente={FUENTE} arriba={1530} /></div>
    </>
  );
};
// ---------- D. el recibo de sueldo: la cifra que falta, y después el largo del papel
const Recibo: React.FC<{ x: number; y: number; ancho: number; alto: number; giro: number; children: React.ReactNode }> = ({ x, y, ancho, alto, giro, children }) => {
  const n = Math.round(ancho / 22);
  const dientes = Array.from({ length: n + 1 }, (_, i) => `${(100 * i) / n}% ${i % 2 ? alto : alto - 13}px`).reverse();
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${giro}deg)`, filter: "drop-shadow(0 16px 16px rgba(0,0,0,.4))" }}>
      <div style={{ position: "relative", width: ancho, height: alto, overflow: "hidden", clipPath: `polygon(0 0, 100% 0, ${dientes.join(",")})`, color: "#25262b", fontFamily: mono }}>
        <Img src={mat("papel.jpg")} style={{ position: "absolute", width: Math.max(ancho, 1000), height: 1400, maxWidth: "none" }} />
        <div style={{ position: "relative" }}>{children}</div>
      </div>
    </div>
  );
};
const Linea: React.FC<{ a: string; b: string; tam: number; fuerte?: boolean }> = ({ a, b, tam, fuerte }) => (
  <div style={{ display: "flex", justifyContent: "space-between", fontSize: tam, lineHeight: 1.65, fontWeight: fuerte ? 700 : 500, whiteSpace: "nowrap" }}>
    <span>{a}</span>
    <span>{b}</span>
  </div>
);
const ReciboVacio: React.FC<{ y: number; porEscribir?: boolean }> = ({ y, porEscribir }) => (
  <Recibo x={92} y={y} ancho={830} alto={560} giro={-3}>
    <div style={{ padding: "26px 38px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "5px solid #25262b", paddingBottom: 8, marginBottom: 14 }}>
        <span style={{ fontFamily: saira, fontWeight: 900, fontSize: 66, lineHeight: 1 }}>RECIBO DE SUELDO</span>
        <span style={{ fontSize: 25, fontWeight: 700 }}>{G.mes}</span>
      </div>
      <Linea a="Cargo" b="Maestro de grado" tam={33} />
      <Linea a="Jornada" b="Simple" tam={33} />
      <Linea a="Antigüedad" b="10 años" tam={33} />
      <div style={{ marginTop: 16, border: "5px solid #25262b", padding: "10px 22px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: 700, fontSize: 33 }}>SUELDO BRUTO</span>
        <span style={{ fontFamily: birome, fontSize: 170, lineHeight: 0.8, color: TINTA_AZUL, WebkitTextStroke: `2px ${TINTA_AZUL}`, marginRight: porEscribir ? 250 : 0 }}>{porEscribir ? "$" : "$ ?"}</span>
      </div>
    </div>
  </Recibo>
);
const D1 = () => (
  <>
    <Fondo color="#1d6a4e" />
    <ReciboVacio y={1010} />
    <Titulo t={9} y={290} renglones={pregunta([CREMA, SOL], 0.94)} />
    <Firma t={9} color={CREMA} />
  </>
);
const D2 = () => {
  const U = 345;
  return (
    <>
      <Fondo color="#a8482a" />
      {[ALTA, BAJA].map((p, i) => {
        const alto = (p.valor / M) * U;
        return (
          <Recibo key={p.nombre} x={82 + i * 440} y={620} ancho={400} alto={alto} giro={0}>
            <div style={{ padding: "18px 24px" }}>
              <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 62, lineHeight: 1, borderBottom: "4px solid #25262b", paddingBottom: 10 }}>{p.nombre.toLocaleUpperCase("es-AR")}</div>
              <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 86, lineHeight: 1.25 }}>{CIFRAS[i]}</div>
              <Linea a="Cargo" b="Maestro" tam={24} />
              <Linea a="Antigüedad" b="10 años" tam={24} />
            </div>
            {/* los renglones vacíos siguen hasta donde llega el papel */}
            <svg width={400} height={900} style={{ position: "absolute", left: 0, top: 290 }}>
              {Array.from({ length: 16 }, (_, k) => (
                <line key={k} x1={24} x2={376} y1={30 + k * 40} y2={30 + k * 40} stroke="#25262b" strokeWidth={2} strokeDasharray="3 9" />
              ))}
            </svg>
          </Recibo>
        );
      })}
      <Titulo t={9} y={270} renglones={[{ en: 0, txt: "En el otro extremo está", tam: 80, color: CREMA }, { en: 0, txt: "MISIONES", tam: 240, color: SOL, molde: true }]} />
      <Pie nota={`El largo del papel es el sueldo. ${NOTA}`} fuente={FUENTE} />
      <Firma t={9} color={CREMA} />
    </>
  );
};
// ---------- E. el recibo y la birome: la portada lo va a completar, y adentro la tinta roja tacha lo que se perdió
const E1 = () => (
  <>
    <Fondo color="#1d6a4e" />
    <ReciboVacio y={985} porEscribir />
    <Birome x={668} y={1432} largo={1000} giro={-44} lleno={0.62} />
    <Titulo t={9} y={290} renglones={pregunta([CREMA, SOL], 0.92)} />
    <Firma t={9} color={CREMA} />
  </>
);
const E2 = () => {
  const U = 390;
  const antes = (G.mejor.valor / M) * U;
  const hoy = (G.pais / M) * U;
  return (
    <>
      <Fondo color="#1f5f9f" />
      <Recibo x={82} y={735} ancho={830} alto={antes} giro={0}>
        <div style={{ padding: "18px 34px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "5px solid #25262b", paddingBottom: 6 }}>
            <span style={{ fontFamily: saira, fontWeight: 900, fontSize: 62, lineHeight: 1 }}>SUELDO DE 2015</span>
            <span style={{ fontFamily: saira, fontWeight: 900, fontSize: 80, lineHeight: 1 }}>{pesos(G.mejor.valor)}</span>
          </div>
        </div>
        <svg width={830} height={antes} style={{ position: "absolute", left: 0, top: -18 }}>
          {Array.from({ length: 9 }, (_, k) => (
            <line key={k} x1={34} x2={796} y1={150 + k * 42} y2={150 + k * 42} stroke="#25262b" strokeWidth={2} strokeDasharray="3 9" />
          ))}
          <Garabato x={14} y={hoy + 8} ancho={790} alto={antes - hoy - 30} color={ROJA} grosor={8} paso={13} semilla="perdido" mezcla />
          <line x1={0} x2={830} y1={hoy - 4} y2={hoy - 4} stroke={TINTA_AZUL} strokeWidth={6} />
          <Mano x={210} y={hoy - 60} tam={128} color={TINTA_AZUL} giro={-3}>{`hoy, ${pesos(G.pais)}`}</Mano>
        </svg>
      </Recibo>
      <Titulo t={9} y={270} renglones={[{ en: 0, txt: "Frente a 2015, la caída es de", tam: 70, color: CREMA }, { en: 0, txt: pct(Math.abs(G.vsMejor)), tam: 340, color: SOL, molde: true, ancho: 780 }]} />
      <Pie nota={`El largo del papel es el sueldo, en pesos de ${G.mes}`} fuente={FUENTE} />
      <Firma t={9} color={CREMA} />
    </>
  );
};
export const OPCIONES = [A1, A2, B1, B2, C1, C2, D1, D2, E1, E2];
export const OpcionesDocentes: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Filtros />
      <Materiales />
      {OPCIONES[f]()}
      <Rayones />
      <Grano />
    </AbsoluteFill>
  );
};
