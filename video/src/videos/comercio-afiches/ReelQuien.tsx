// "¿Quién es el mayor socio comercial de la Argentina?", cuarta versión (20 de diciembre de 2026), con los afiches y las fotos del
// autor. Un socio comercial se mide con las dos puntas: cada país muestra lo que va y lo que viene.
// El autor rechazó la foto del puerto, las etiquetas "Sin completar ?", el cierre con lingotes y autos, la pregunta del mayor
// cliente y los primeros recortes del camión y de la camioneta (los de ahora: scripts/preparar-vehiculos-socio.py).
// Guion: guiones/socio-comercial-voz.md, con la voz grave: una toma del 20 de diciembre de 2026.
import React, { useId } from "react";
import { AbsoluteFill, Easing, Img, useCurrentFrame } from "remotion";
import type { IdMusica } from "../../estilo/musicas";
import datos from "../../datos/socio-comercial.json";
import guion from "../../datos/socio-comercial-voz.json";
import tiempos from "../../datos/socio-comercial-40s-grave-palabras-final.json";
import { DATINA } from "../../estilo/datina";
import { n0, pct } from "../../estilo/textos";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { camara, dato, tic } from "../comercio/piezas";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { CierreReel, duracionReel, SonidoReel } from "../pbi-reels/sistema";
import {
  Afiche, BRASIL, Cae, Capa, CHILE, CHINA, CREMA, Cursiva, EEUU, Escena, estrella, Etiqueta, Firma, Fuente, Lienzo, mono, posado, Recorte, recorte, Reloj, saira,
  Tela, textura, TINTA, tramo, useF,
} from "./materiales";

const VOZ = { archivo: "voz/socio-comercial-40s-grave-final.wav", palabras: tiempos as VozEditada };
const { china, eeuu, brasil, mayores, desde: DESDE, anio: ANIO } = datos;
const medida = guion.frases.find((x) => x.id === "medida")?.texto ?? "";
if (!medida.includes(`${ANIO}`) || mayores[0].nombre !== "Brasil") throw new Error("La voz dice otra cosa que los datos: node scripts/guion-voz-socio-comercial.mjs");

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/socio-comercial-voz.md");
const M = {
  quien: cue("pregunta", "Quién"),
  mayor: cue("pregunta", "mayor"),
  argentina: cue("pregunta", "Argentina"),
  sumemos: cue("medida", "Sumemos"),
  va: cue("medida", "vendemos"),
  viene: cue("medida", "compramos"),
  china: cue("china", "China"),
  soja: cue("china", "soja"),
  manda: cue("china", "manda"),
  estados: cue("eeuu", "Estados"),
  petroleo: cue("eeuu", "petróleo"),
  pero: cue("brasil", "Pero"),
  primero: cue("brasil", "primero"),
  aca: cue("brasil", "acá"),
  brasil: cue("brasil", "Brasil"),
  millones: cue("plata", "millones"),
  yLo: cue("curioso", "Y"),
  les: cue("autos", "Les"),
  vendemos: cue("autos", "vendemos"),
  compramos: cue("autos", "compramos"),
  entonces: cue("significa", "Entonces"),
  el: cue("significa", "el"),
  vecino: cue("significa", "vecino"),
  ruta: cue("significa", "ruta"),
  doble: cue("significa", "doble"),
  pregunta: cue("comentarios", "Y"),
  pensabas: cue("comentarios", "pensabas"),
  leemos: cue("leemos", "Te"),
  datina: cue("datina", "Datina"),
};
enOrden(Object.values(M));
const C = { medida: M.sumemos - 5, china: M.china - 5, eeuu: M.estados - 5, pero: M.pero - 5, brasil: M.brasil - 5, ruta: M.les - 5, fin: M.entonces - 5, cierre: M.pregunta - 5 };
const PARTE = M.brasil + 3;
// Las tres banderas de la portada, de a una
const ELIGE = { china: M.quien + 6, eeuu: M.quien + 14, brasil: M.quien + 22, chile: M.quien + 30, uno: M.argentina - 10 };
if (ELIGE.chile + 6 > ELIGE.uno) throw new Error("Chile tiene que caer antes que \"Elegí uno\"");
// Los carteles de precio: cuánta plata va y viene con cada socio
const PLATA = { china: M.manda + 6, eeuu: M.estados + 16, brasil: M.millones - 6 };
const SE_VE: [string, number, number][] = [
  ["Elegí uno", ELIGE.uno + 12, C.medida],
  ["Lo que vendemos y compramos", M.viene + 10, C.china],
  ["China", M.manda + 12, C.eeuu],
  ["Estados Unidos", M.petroleo + 20, C.pero],
  ["El primero", C.pero + 9, C.brasil],
  ["La plata con China", PLATA.china + 12, C.eeuu],
  ["La plata con Estados Unidos", PLATA.eeuu + 12, C.pero],
  ["La parte de Brasil", PARTE + 12, M.yLo - 8],
  ["La plata con Brasil", PLATA.brasil + 12, M.yLo - 8],
  ["Desde cuándo", PARTE + 22, M.yLo - 8],
  ["Lo curioso", M.yLo + 18, C.ruta],
  ["Los autos", M.compramos + 18, C.fin],
  ["La conclusión", M.doble + 10, C.cierre],
];
for (const [nombre, desde, hasta] of SE_VE) if (hasta - desde < 36) throw new Error(`${nombre}: no se ve entera 1,2 s antes de irse (${hasta - desde} cuadros)`);

export const DURACION_REEL_QUIEN = duracionReel(VOZ.palabras, M.datina);
export const marcasReelQuien: Marcas = {
  escenas: [0, C.medida, C.china, M.soja, C.eeuu, M.petroleo, C.pero, C.brasil, M.yLo, C.ruta, M.compramos, C.fin, M.doble, C.cierre],
  cierre: M.datina,
};
const sombraLetra = { filter: "drop-shadow(0 10px 14px rgba(0,0,0,.45))" };

// ─── 1. La pregunta: cuatro socios posibles, para elegir uno ─────────────────────────────────────────────────────
// Las banderas, dibujadas a la medida de cada silueta
const BARRAS = Array.from({ length: 13 }, (_, i) => i);
const EN_SILUETA: Record<"China" | "Estados Unidos" | "Brasil" | "Chile", { d: string; pinta: React.ReactNode }> = {
  China: {
    d: CHINA,
    pinta: (<><rect width={800} height={640} fill="#EE1C25" /><path d={estrella(250, 300, 120)} fill="#FFDE00" />{([[410, 205, 20], [480, 260, 45], [480, 335, 0], [410, 395, 25]] as const).map(([x, y, g]) => <path key={y} d={estrella(x, y, 36, g)} fill="#FFDE00" />)}</>),
  },
  "Estados Unidos": {
    d: EEUU,
    pinta: (<><rect width={846} height={540} fill="#fff" />{BARRAS.filter((i) => i % 2 === 0).map((i) => <rect key={i} y={i * 41.6} width={846} height={41.6} fill="#B22234" />)}<rect width={400} height={291} fill="#3C3B6E" />{Array.from({ length: 20 }, (_, i) => <path key={i} d={estrella(48 + (i % 5) * 78, 50 + Math.floor(i / 5) * 64, 22)} fill="#fff" />)}</>),
  },
  Brasil: {
    d: BRASIL,
    pinta: (<><rect width={700} height={700} fill="#009739" /><path d="M390 90 L690 330 L390 570 L90 330Z" fill="#FEDD00" /><circle cx={390} cy={330} r={128} fill="#012169" /><path d="M266 300 Q400 270 512 372" fill="none" stroke="#fff" strokeWidth={24} /></>),
  },
  // Chile es una tira: la bandera va parada, con el cuadro azul y la estrella arriba
  Chile: {
    d: CHILE,
    pinta: (<><rect width={200} height={1000} fill="#fff" /><rect y={500} width={200} height={500} fill="#DA291C" /><rect width={200} height={230} fill="#0032A0" /><path d={estrella(122, 112, 46)} fill="#fff" /></>),
  },
};
const Candidato: React.FC<{ pais: keyof typeof EN_SILUETA; x: number; y: number; escala: number; en: number; giro?: number; nombre: [number, number]; letra?: number }> = ({ pais, x, y, escala, en, giro = 0, nombre, letra = 52 }) => {
  const id = useId().replace(/:/g, "");
  const f = posado(useF() ?? 1e4);
  const { d, pinta } = EN_SILUETA[pais];
  const centro = `${((x + 400 * escala) / 10.8).toFixed(1)}% ${((y + 300 * escala) / 19.2).toFixed(1)}%`;
  // Después de entrar, cada una se mece apenas
  const ancho = pais.length * letra * 0.42 + 40;
  const meneo = giro + 1.1 * Math.sin(f * 0.1 + x);
  return (
    <AbsoluteFill style={{ transform: `rotate(${meneo}deg)`, transformOrigin: centro }}>
      <Lienzo><Recorte d={d} relleno={textura("kraft.jpg")} x={x} y={y} escala={escala} /></Lienzo>
      <Cae en={en} centro={centro}>
        <Lienzo>
          <Recorte d={d} relleno={CREMA} x={x} y={y} escala={escala} />
          <clipPath id={id}><path d={d} /></clipPath>
          <g transform={`translate(${x} ${y}) scale(${escala})`}><g clipPath={`url(#${id})`}>{pinta}<image href={textura("tela.png")} x={-100} y={-300} width={1080} height={1920} style={{ mixBlendMode: "multiply" }} opacity={0.8} /></g></g>
          <g transform={`rotate(${-meneo * 0.6} ${nombre[0]} ${nombre[1]})`}>
            <rect x={nombre[0] - ancho / 2} y={nombre[1] - letra * 0.9} width={ancho} height={letra * 1.23} fill={CREMA} style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,.4))" }} />
            <text x={nombre[0]} y={nombre[1]} fontFamily={saira} fontWeight={900} fontSize={letra} fill={TINTA} textAnchor="middle">{pais}</text>
          </g>
        </Lienzo>
      </Cae>
    </AbsoluteFill>
  );
};
const Pregunta: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: PORTADA }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    <Lienzo>
      <Cursiva x={62} y={382} t={109} color={TINTA}>¿Quién es el mayor</Cursiva>
      <Afiche x={64} y={670} t={340} ancho={838} color={CREMA}>SOCIO COMERCIAL</Afiche>
      <Cursiva x={62} y={796} t={122} color={TINTA}>de la Argentina?</Cursiva>
    </Lienzo>
    <Candidato pais="China" x={44} y={846} escala={0.5} en={ELIGE.china} giro={-3} nombre={[150, 904]} />
    <Candidato pais="Estados Unidos" x={476} y={900} escala={0.5} en={ELIGE.eeuu} giro={3} nombre={[690, 906]} />
    <Candidato pais="Brasil" x={84} y={1190} escala={0.55} en={ELIGE.brasil} giro={-2} nombre={[190, 1520]} />
    <Candidato pais="Chile" x={790} y={1140} escala={0.46} en={ELIGE.chile} giro={2} nombre={[704, 1290]} />
    <Cae en={ELIGE.uno} desde="derecha" giro={8}><Lienzo><Cursiva x={498} y={1420} t={108} color={CREMA}>Elegí</Cursiva><Cursiva x={498} y={1522} t={108} color={CREMA}>uno</Cursiva></Lienzo></Cae>
    <Capa src={textura("plastico.png")} opacidad={0.5} />
    <Firma color={TINTA} />
  </AbsoluteFill>
);

// El color de la portada, que no repite el de ninguna otra escena (el 20 de diciembre de 2026 el autor pidió otro que el celeste)
const PORTADA = "#e8642c";

// ─── 2. Cómo se mide: lo que va y lo que viene, cada uno por su mano ─────────────────────────────────────────────
const ASFALTO = "#2b2d33";
const Rayas: React.FC<{ y: number; alto?: number }> = ({ y, alto = 16 }) => {
  const corre = (posado(useF() ?? 0) * 3) % 170;
  return <>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 170 - 170 - corre + 85} y={y} width={100} height={alto} fill={DATINA.sol} />)}</>;
};
const Medida: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: ASFALTO }}>
    <Capa src={textura("papel.png")} modo="soft-light" />
    <Lienzo><Cursiva x={62} y={400} t={122} color={CREMA}>Sumemos</Cursiva><Rayas y={922} /></Lienzo>
    <Cae en={M.va - 4} desde="izquierda" giro={-4}><Lienzo><Cursiva x={62} y={560} t={110} color={DATINA.celeste}>lo que</Cursiva><Afiche x={62} y={850} t={340} ancho={840} color={DATINA.celeste}>VENDEMOS</Afiche></Lienzo></Cae>
    <Cae en={M.viene - 4} desde="derecha" giro={4}><Lienzo><Cursiva x={62} y={1080} t={110} color={CREMA}>y lo que</Cursiva><Afiche x={62} y={1370} t={340} ancho={840} color={CREMA}>COMPRAMOS</Afiche></Lienzo></Cae>
    <Fuente texto={`${datos.fuente}, comercio de bienes`} />
    <Capa src={textura("plastico.png")} opacidad={0.35} />
    <Firma color={CREMA} />
  </AbsoluteFill>
);

// La etiqueta de cada país: lo que más va y lo que más viene, cada renglón cuando le toca
type Socio = typeof china;
const Renglon: React.FC<{ producto: string; valor: number; en: number }> = ({ producto, valor, en }) => {
  const f = useF() ?? 1e4;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", opacity: f < en ? 0 : 1 }}>
      <span style={{ fontSize: producto.length > 24 ? 50 : 60, lineHeight: 1 }}>{producto}</span>
      <span style={{ fontWeight: 900, fontSize: 104, lineHeight: 0.84 }}>{pct(valor)}</span>
    </div>
  );
};
const VaYViene: React.FC<{ d: Socio; va: number; viene: number; semilla: number; giro?: number; y?: number; rotuloViene?: string }> = ({ d, va, viene, semilla, giro = -2, y = 1172, rotuloViene = "De lo que le compramos" }) => (
  <Etiqueta
    x={84} y={y} w={800} giro={giro} semilla={semilla}
    filas={[
      { rotulo: "De lo que le vendemos", valor: <Renglon producto={d.va.producto} valor={d.va.pct} en={va} /> },
      { rotulo: rotuloViene, valor: <Renglon producto={d.viene.producto} valor={d.viene.pct} en={viene} /> },
    ]}
  />
);

// El cartel de precio que se pega en cada socio: lo que vendemos más lo que compramos, en dólares
const Plata: React.FC<{ usd: number; x: number; y: number; giro?: number; letra?: number }> = ({ usd, x, y, giro = -5, letra = 58 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${giro}deg)`, backgroundColor: DATINA.sol, borderRadius: 14, padding: "14px 24px 16px 60px", boxShadow: "0 18px 28px rgba(0,0,0,.45), 0 3px 5px rgba(0,0,0,.35)", color: TINTA, whiteSpace: "nowrap", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 20, top: "50%", width: 22, height: 22, marginTop: -11, borderRadius: "50%", backgroundColor: TINTA, boxShadow: "inset 0 3px 4px rgba(255,255,255,.25)" }} />
    <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 21, letterSpacing: "0.04em", textTransform: "uppercase" }}>Vendemos y compramos</div>
    <div style={{ fontFamily: saira, fontWeight: 900, fontSize: letra, lineHeight: 0.95, marginTop: 4 }}>US$ {n0(usd)}</div>
    <div style={{ fontFamily: saira, fontWeight: 800, fontSize: letra * 0.6, lineHeight: 1 }}>millones</div>
    <Img src={textura("papel.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.6 }} />
  </div>
);

// ─── 3. Los países, cada uno en su bandera. La silueta se llena cuando la voz dice el producto ──────────────────
const PaisLleno: React.FC<{ d: string; x: number; y: number; escala: number; en: number; lleno: number; relleno: string; zoom?: number; centro: string }> = ({ d, x, y, escala, en, lleno, relleno, zoom, centro }) => (
  <>
    <Cae en={en} centro={centro}><Lienzo><Recorte d={d} relleno={textura("kraft.jpg")} x={x} y={y} escala={escala} /></Lienzo></Cae>
    <Cae en={lleno} centro={centro}><Lienzo><Recorte d={d} relleno={textura(relleno)} x={x} y={y} escala={escala} zoom={zoom} /></Lienzo></Cae>
  </>
);
const China: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#EE1C25" }}>
    <Lienzo>
      <path d={estrella(250, 480, 196)} fill="#FFDE00" />
      {([[520, 318, 20], [640, 400, 45], [640, 520, 0], [520, 604, 25]] as const).map(([x, y, g]) => <path key={y} d={estrella(x, y, 56, g)} fill="#FFDE00" />)}
    </Lienzo>
    <Tela />
    <Cae en={M.china - 2} centro="45% 42%"><Lienzo><Afiche x={60} y={926} t={350} ancho={842} color="#ffffff">CHINA</Afiche></Lienzo></Cae>
    <PaisLleno d={CHINA} x={440} y={812} escala={0.56} en={M.china + 5} lleno={M.soja - 4} relleno="porotos.jpg" zoom={0.7} centro="60% 52%" />
    <Cae en={M.soja - 2} desde="derecha" giro={-8}><VaYViene d={china} va={M.soja} viene={M.manda} semilla={13} /></Cae>
    <Cae en={PLATA.china} desde="izquierda" giro={-10}><Plata usd={china.usd} x={64} y={940} giro={-5} letra={68} /></Cae>
    <Fuente texto={datos.fuente} />
    <Firma color="#ffffff" />
  </AbsoluteFill>
);
const FRANJA = 147.7;
const Eeuu: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#ffffff" }}>
    <Lienzo>
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={0} y={i * 2 * FRANJA} width={1080} height={FRANJA} fill="#B22234" />)}
      <rect width={1080} height={FRANJA * 4.02} fill="#3C3B6E" />
      {Array.from({ length: 5 }, (_, j) => Array.from({ length: 7 }, (_, i) => (j > 2 || (j > 0 && i < 1) ? null : <path key={`${i}-${j}`} d={estrella(70 + i * 157 + (j % 2 ? 78 : 0), 60 + j * 112, 36)} fill="#fff" />)))}
    </Lienzo>
    <Tela />
    <Lienzo style={sombraLetra}><Afiche x={60} y={566} t={300} ancho={842} color="#ffffff" gastada={false}>ESTADOS UNIDOS</Afiche></Lienzo>
    <PaisLleno d={EEUU} x={86} y={646} escala={0.94} en={M.estados + 6} lleno={M.petroleo - 2} relleno="petroleo.jpg" zoom={0.9} centro="48% 48%" />
    <Cae en={PLATA.eeuu} desde="derecha" giro={10}><Plata usd={eeuu.usd} x={84} y={916} giro={5} letra={68} /></Cae>
    <Cae en={M.petroleo - 1} desde="izquierda" giro={8}><VaYViene d={eeuu} va={M.petroleo} viene={M.petroleo + 8} semilla={15} giro={2} /></Cae>
    <Fuente texto={datos.fuente} caja />
    <Firma color="#ffffff" />
  </AbsoluteFill>
);

// ─── 4. El primero, y qué se intercambia ────────────────────────────────────────────────────────────────────────
const Pero: React.FC = () => {
  const f = useF() ?? 0;
  const late = 1 + 0.16 * Math.sin(Math.PI * tramo(f, M.primero - 2, 14, Easing.linear)); // PRIMERO salta cuando la voz lo dice
  return (
  <AbsoluteFill style={{ backgroundColor: TINTA }}>
    <Capa src={textura("papel.png")} modo="soft-light" />
    <Lienzo><Cursiva x={62} y={560} t={170} color={CREMA}>Pero el</Cursiva></Lienzo>
    <AbsoluteFill style={{ transform: `scale(${late})`, transformOrigin: "40% 45%" }}><Lienzo><Afiche x={62} y={930} t={440} ancho={840} color={DATINA.sol}>PRIMERO</Afiche></Lienzo></AbsoluteFill>
    <Lienzo><Cursiva x={62} y={1090} t={150} color={CREMA}>está acá</Cursiva><Cursiva x={62} y={1240} t={150} color={CREMA}>al lado...</Cursiva></Lienzo>
    <Capa src={textura("plastico.png")} opacidad={0.35} />
    <Firma color={CREMA} />
  </AbsoluteFill>
  );
};
// La cinta blanca de la bandera, con el arco de la oficial. Cuando la cámara entra en el círculo azul, es una ruta
const cinta = (r: number) => `M${351 - r} 1620 A${r} ${r} 0 0 1 ${351 + r} 1620`;
const RUTA = { zoom: 5, y: 821 };
const CIELO = [[445, 990, 4], [470, 1040, 4], [520, 1026, 4], [548, 1006, 6], [590, 990, 4], [600, 1030, 5], [640, 1010, 4], [500, 994, 3], [565, 1060, 4], [620, 1046, 3]];
const Brasil: React.FC = () => {
  const f = useF() ?? 0;
  const seVa = tramo(f, M.yLo - 8, 8, Easing.in(Easing.cubic));
  const entra = tramo(f, M.yLo - 2, 20, Easing.inOut(Easing.cubic));
  const zoom = 1 + (RUTA.zoom - 1) * entra;
  return (
    <AbsoluteFill style={{ backgroundColor: "#009739" }}>
      <Lienzo>
        <defs><clipPath id="disco"><circle cx={540} cy={960} r={330} /></clipPath></defs>
        <g transform={`translate(540 ${RUTA.y}) scale(${zoom}) translate(-540 ${-RUTA.y})`}>
          <path d="M540 360 L1150 960 L540 1560 L-70 960Z" fill="#FEDD00" />
          <circle cx={540} cy={960} r={330} fill="#012169" />
          <g clipPath="url(#disco)" opacity={entra}>
            {CIELO.map(([x, y, r]) => <path key={x} d={estrella(x, y, r)} fill="#fff" />)}
            <path d={cinta(777)} fill="none" stroke="#fff" strokeWidth={47} />
            <path d={cinta(777)} fill="none" stroke="#009739" strokeWidth={3.4} strokeDasharray="16 11" strokeDashoffset={posado(f) * 1.6} />
          </g>
        </g>
      </Lienzo>
      <Tela />
      <Cae en={M.brasil - 1} centro="45% 28%"><Lienzo style={sombraLetra}><Afiche x={60} y={668} t={470} ancho={842} color="#ffffff">BRASIL</Afiche></Lienzo></Cae>
      {seVa < 1 ? (
        <AbsoluteFill style={{ transform: `scale(${1 - seVa})`, transformOrigin: "50% 50%" }}>
          <Cae en={PARTE} centro="50% 50%">
            <Lienzo>
              <Cursiva x={540} y={790} t={76} color="#ffffff" ancla="middle">el mayor socio</Cursiva>
              <Afiche x={540} y={1022} t={280} color="#FEDD00" ancla="middle">{pct(brasil.parte)}</Afiche>
              {["de todo lo que", "vendemos y compramos"].map((l, i) => <text key={l} x={540} y={1106 + i * 40} fontFamily={mono} fontWeight={700} fontSize={30} fill="#fff" textAnchor="middle">{l}</text>)}
            </Lienzo>
          </Cae>
        </AbsoluteFill>
      ) : null}
      {seVa < 1 ? (
        <AbsoluteFill style={{ transform: `translateY(${seVa * 900}px)` }}>
          <Cae en={PARTE + 10} desde="abajo" giro={5}><Etiqueta x={64} y={1300} w={470} giro={-2} semilla={9} filas={[{ rotulo: "El primero, todos los años", valor: <span style={{ fontSize: 76, lineHeight: 0.95 }}>Desde {DESDE}</span> }]} /></Cae>
          <Cae en={PLATA.brasil} desde="derecha" giro={10}><Plata usd={brasil.usd} x={548} y={1282} giro={4} letra={52} /></Cae>
        </AbsoluteFill>
      ) : null}
      <Cae en={M.yLo + 6} desde="abajo"><Lienzo><Cursiva x={62} y={1400} t={97} color="#ffffff">y lo curioso es</Cursiva><Cursiva x={62} y={1512} t={97} color="#FEDD00">qué intercambiamos</Cursiva></Lienzo></Cae>
      <Fuente texto={`${datos.fuente}, entre los países informados`} />
      <Firma color="#ffffff" />
    </AbsoluteFill>
  );
};

// La ruta de doble mano: abajo van las camionetas y arriba viene el camión. Entran rápido, frenan y siguen despacio
const Vehiculo: React.FC<{ src: string; y: number; w: number; alto: number; en: number; x0: number; x1: number; espejo?: boolean }> = ({ src, y, w, alto, en, x0, x1, espejo }) => {
  const f = useF() ?? 1e4;
  if (f < en) return null;
  const lado = Math.sign(x1 - x0);
  const x = x0 + (x1 - x0) * tramo(f, en, 24, Easing.out(Easing.cubic)) + lado * 0.5 * Math.max(0, posado(f) - en - 18);
  const salto = 2.5 * Math.sin(posado(f) * 0.9 + x0); // el motor en marcha
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w }}>
      <div style={{ position: "absolute", left: w * 0.04, top: alto * 0.84, width: w * 0.92, height: alto * 0.15, borderRadius: "50%", backgroundColor: "rgba(0,0,0,.55)", filter: "blur(14px)" }} />
      <Img src={recorte(src)} style={{ position: "relative", display: "block", width: w, transform: `translateY(${salto}px) scaleX(${espejo ? -1 : 1})` }} />
    </div>
  );
};
const Ruta: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#009739" }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    <Lienzo>
      <rect x={-20} y={664} width={1120} height={480} fill={ASFALTO} stroke={CREMA} strokeWidth={12} />
      <Rayas y={888} />
    </Lienzo>
    <Cae en={M.vendemos - 3} desde="izquierda"><Lienzo style={sombraLetra}><Cursiva x={62} y={352} t={62} color="#ffffff">Les vendemos</Cursiva><Afiche x={62} y={530} t={215} ancho={396} color="#FEDD00">AUTOS</Afiche></Lienzo></Cae>
    <Cae en={M.compramos - 3} desde="derecha"><Lienzo style={sombraLetra}><Cursiva x={492} y={352} t={58} color="#ffffff">y les compramos</Cursiva><Afiche x={492} y={530} t={215} ancho={412} color="#ffffff">AUTOS</Afiche></Lienzo></Cae>
    <Vehiculo src="camion-entero.png" y={518} w={780} alto={356} en={M.compramos - 4} x0={1150} x1={210} espejo />
    <Vehiculo src="camioneta-blanca.png" y={916} w={424} alto={208} en={M.vendemos} x0={-560} x1={8} />
    <Vehiculo src="camioneta-celeste.png" y={926} w={424} alto={208} en={M.vendemos - 6} x0={-560} x1={426} />
    <Cae en={M.vendemos} desde="abajo" giro={6}><VaYViene d={brasil} va={M.vendemos + 4} viene={M.compramos + 4} semilla={9} giro={-1.5} y={1182} rotuloViene="De los autos que importamos" /></Cae>
    <Fuente texto={datos.fuente} />
    <Firma color="#ffffff" />
  </AbsoluteFill>
);

// ─── 5. Los cinco mayores socios, cada barra con su bandera ────────────────────────────────────────────────────
const ALTO = 112;
const PX = 27; // píxeles por cada punto de todo el comercio
// La bandera se estira hacia la derecha: el largo es el dato
const BANDERA: Record<string, (w: number) => React.ReactNode> = {
  Brasil: (w) => (<><rect width={w} height={ALTO} fill="#009739" /><path d="M96 10 L176 56 L96 102 L16 56Z" fill="#FEDD00" /><circle cx={96} cy={56} r={25} fill="#012169" /></>),
  China: (w) => (<><rect width={w} height={ALTO} fill="#EE1C25" /><path d={estrella(48, 50, 30)} fill="#FFDE00" />{[[92, 22], [108, 42], [108, 66], [92, 86]].map(([x, y]) => <path key={y} d={estrella(x, y, 9, 20)} fill="#FFDE00" />)}</>),
  "Estados Unidos": (w) => (<><rect width={w} height={ALTO} fill="#fff" />{[0, 2, 4, 6].map((i) => <rect key={i} y={i * 16} width={w} height={16} fill="#B22234" />)}<rect width={118} height={64} fill="#3C3B6E" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={estrella(18 + (i % 4) * 28, 13 + Math.floor(i / 4) * 19, 7)} fill="#fff" />)}</>),
  Chile: (w) => (<><rect width={w} height={ALTO / 2} fill="#fff" /><rect y={ALTO / 2} width={w} height={ALTO / 2} fill="#DA291C" /><rect width={72} height={ALTO / 2} fill="#0032A0" /><path d={estrella(36, 29, 18)} fill="#fff" /></>),
  India: (w) => (<><rect width={w} height={ALTO} fill="#fff" /><rect width={w} height={ALTO / 3} fill="#FF6A13" /><rect y={(ALTO * 2) / 3} width={w} height={ALTO / 3} fill="#046A38" /><circle cx={w / 2} cy={ALTO / 2} r={14} fill="none" stroke="#07038D" strokeWidth={3} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${w / 2} ${ALTO / 2} l${13 * Math.cos((i * Math.PI) / 6)} ${13 * Math.sin((i * Math.PI) / 6)}`} stroke="#07038D" strokeWidth={1.2} />)}</>),
};
if (mayores.some((p) => !BANDERA[p.nombre])) throw new Error("Falta la bandera de uno de los cinco mayores socios");
const Final: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <AbsoluteFill style={{ backgroundColor: CREMA }}>
      <Capa src={textura("papel.png")} modo="multiply" />
      <Cae en={M.el - 2} desde="izquierda"><Lienzo><Cursiva x={60} y={338} t={88} color={TINTA}>El mayor socio es</Cursiva></Lienzo></Cae>
      <Cae en={M.vecino - 6} centro="45% 25%"><Lienzo><Afiche x={62} y={552} t={256} ancho={840} color="#009739">UN VECINO</Afiche></Lienzo></Cae>
      <Cae en={M.ruta - 5} desde="izquierda"><Lienzo><Cursiva x={60} y={640} t={84} color={TINTA}>y la ruta es de</Cursiva></Lienzo></Cae>
      <Cae en={M.doble - 3} centro="45% 40%"><Lienzo><Afiche x={62} y={862} t={250} ancho={840} color={TINTA}>DOBLE MANO</Afiche></Lienzo></Cae>
      {mayores.map((p, i) => {
        const k = tramo(f, C.fin + 7 + i * 4, 12);
        if (!k) return null;
        const w = p.parte * PX;
        return (
          <div key={p.nombre} style={{ position: "absolute", left: 64, top: 898 + i * 128, height: ALTO, display: "flex", alignItems: "center" }}>
            <div style={{ position: "relative", width: w * k, height: ALTO, overflow: "hidden", boxShadow: "0 10px 14px rgba(0,0,0,.35)" }}>
              <svg width={w} height={ALTO} style={{ position: "absolute", left: 0, top: 0 }}>{BANDERA[p.nombre](w)}</svg>
              <Img src={textura("tela.png")} style={{ position: "absolute", left: 0, top: -300, width: 900, maxWidth: "none", mixBlendMode: "multiply", opacity: 0.75 }} />
            </div>
            <div style={{ marginLeft: 20, color: TINTA, whiteSpace: "nowrap", fontFamily: saira }}>
              <div style={{ fontWeight: 900, fontSize: 66, lineHeight: 0.9 }}>{pct(p.parte)}<span style={{ fontWeight: 800, fontSize: 34, marginLeft: 12 }}>{p.nombre}</span></div>
              <div style={{ fontWeight: 800, fontSize: 32, lineHeight: 1, marginTop: 6 }}>US$ {n0(p.usd)} millones</div>
            </div>
          </div>
        );
      })}
      <Fuente texto={`${datos.fuente}, ventas y compras (${pct(datos.sinPais)} sin país)`} color={TINTA} />
      <Firma color={TINTA} />
    </AbsoluteFill>
  );
};
// El cierre vuelve a las cuatro banderas del comienzo: quien eligió una ya sabe si acertó
const Cierre: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: DATINA.sol }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    <Lienzo><Cursiva x={60} y={430} t={150} color={TINTA}>¿Y vos, quién</Cursiva></Lienzo>
    <Cae en={M.pensabas - 3}><Lienzo><Afiche x={62} y={745} t={370} ancho={840} color={TINTA}>PENSABAS</Afiche><Cursiva x={60} y={895} t={160} color={TINTA}>que era?</Cursiva></Lienzo></Cae>
    <Candidato pais="China" x={48} y={1010} escala={0.3} en={C.cierre + 8} giro={-3} nombre={[170, 1250]} letra={40} />
    <Candidato pais="Estados Unidos" x={286} y={1036} escala={0.3} en={C.cierre + 13} giro={2} nombre={[414, 1250]} letra={40} />
    <Candidato pais="Chile" x={610} y={968} escala={0.24} en={C.cierre + 18} giro={1} nombre={[640, 1250]} letra={40} />
    <Candidato pais="Brasil" x={680} y={994} escala={0.3} en={C.cierre + 23} giro={-2} nombre={[785, 1250]} letra={40} />
    <Cae en={M.leemos - 3} desde="abajo" giro={8}><Etiqueta x={84} y={1322} w={800} giro={-2} semilla={21} filas={[{ rotulo: "Te leemos", valor: <span style={{ fontSize: 100, lineHeight: 0.95 }}>En los comentarios</span> }]} /></Cae>
    <Capa src={textura("plastico.png")} opacidad={0.4} />
    <Firma color={TINTA} sinSol />
  </AbsoluteFill>
);

const EFECTOS: Efecto[] = [
  ...Object.values(C).map((t) => camara(t)),
  ...[ELIGE.china, ELIGE.eeuu, ELIGE.brasil, ELIGE.chile].map((t) => tic(t + 3, 0.26)),
  ...Object.values(PLATA).map((t) => dato(t + 3, 0.3)),
  camara(M.yLo + 2),
  ...[M.soja, M.petroleo, M.vendemos, M.compramos].map((t) => dato(t + 2, 0.34)),
  ...[M.va, M.viene, M.manda, M.estados + 8, M.primero, M.pensabas, C.cierre + 11, C.cierre + 16, C.cierre + 21, C.cierre + 26].map((t) => tic(t, 0.24)),
  dato(M.brasil, 0.42),
  ...[M.vecino - 4, M.doble].map((t) => dato(t, 0.24)),
];
// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const ReelQuien: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        <Escena desde={0} hasta={C.medida}><Pregunta /></Escena>
        <Escena desde={C.medida} hasta={C.china} lado="izquierda"><Medida /></Escena>
        <Escena desde={C.china} hasta={C.eeuu}><China /></Escena>
        <Escena desde={C.eeuu} hasta={C.pero} lado="izquierda"><Eeuu /></Escena>
        <Escena desde={C.pero} hasta={C.brasil}><Pero /></Escena>
        <Escena desde={C.brasil} hasta={C.ruta} lado="abajo"><Brasil /></Escena>
        <Escena desde={C.ruta} hasta={C.fin}><Ruta /></Escena>
        <Escena desde={C.fin} hasta={C.cierre}><Final /></Escena>
        <Escena desde={C.cierre} hasta={Infinity} lado="abajo"><Cierre /></Escena>
      </Reloj.Provider>
      <CierreReel desde={M.datina} />
      <SonidoReel voz={VOZ.archivo} tiempos={VOZ.palabras} musica={musica} efectos={EFECTOS} />
    </AbsoluteFill>
  );
};
