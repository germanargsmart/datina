// Cuadros de muestra del rediseño de los dos reels de comercio exterior (20 de diciembre de 2026). Pedido del autor: "mucho más
// vox style con algunas texturas y juego de tipografías", las imágenes en lugar de los íconos, de qué provincias sale cada
// producto y cada país "con su color natural". Son fotos fijas para elegir, sin aprobar.
// La idea: cada producto y cada país es un afiche de un solo material, y lo que se sabe de él va en una etiqueta de embarque.
// Letras hechas en la Argentina y de uso libre (SIL Open Font License): Saira (Omnibus-Type), Piazzolla (Huerta Tipográfica) y
// Chivo Mono (Omnibus-Type). Texturas propias: scripts/preparar-texturas-comercio.py.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import compradores from "../../datos/compradores-incognita.json";
import exportaciones from "../../datos/exportaciones-incognita.json";
import origen from "../../datos/origen-comercio.json";
import { DATINA } from "../../estilo/datina";
import { pct } from "../../estilo/textos";
import { SILUETA } from "../voto-reel/siluetas";
import { Afiche, Avanza, Cae, Capa, CHINA, CREMA, Cursiva, EEUU, estrella, Etiqueta, Firma, foto, Fuente, Lienzo, MapaOrigen, mono, Recorte, Reloj, saira, SUIZA, Tela, textura, TINTA, tope } from "./materiales";

const { soja, petroleo, carne } = exportaciones;
const entero = (v: number) => pct(Math.round(v));
const DE_TODO = `del valor exportado en ${exportaciones.anio}`;

// ─── ¿Qué vendemos? ─────────────────────────────────────────────────────────────────────────────────────────────
export const VentasPregunta: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: DATINA.sol }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    <Lienzo>
      <Cursiva x={62} y={452} t={190} color={TINTA}>¿Qué</Cursiva>
      <Afiche x={64} y={806} t={440} ancho={838} color={TINTA}>VENDEMOS</Afiche>
      <Cursiva x={62} y={950} t={118} color={TINTA}>los argentinos</Cursiva>
      <Afiche x={64} y={1250} t={372} ancho={838} color={DATINA.celesteFuerte}>AL MUNDO?</Afiche>
    </Lienzo>
    <Lienzo>
      <defs><filter id="sm" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx={0} dy={-6} stdDeviation={12} floodOpacity={0.35} /></filter></defs>
      <image href={foto("collage-barco-standard-arrow")} x={-70} y={1290} width={1240} height={379} />
      <path d={`M-20 1612 ${Array.from({ length: 56 }, (_, i) => `L${i * 20} ${1612 + Math.sin(i * 0.9) * 10 + ((i * 37) % 11)}`).join(" ")} L1100 1940 L-20 1940Z`} fill={DATINA.celesteFuerte} stroke={CREMA} strokeWidth={9} filter="url(#sm)" />
    </Lienzo>
    <Capa src={textura("plastico.png")} opacidad={0.7} />
    <Firma color={TINTA} sinSol />
  </AbsoluteFill>
);

export const VentasSoja: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2a1c0d" }}>
    <Avanza hasta={1.22}><Capa src={textura("porotos.jpg")} /></Avanza>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(24,14,4,.78) 0%, rgba(24,14,4,.5) 30%, rgba(24,14,4,.12) 56%, rgba(24,14,4,.6) 100%)" }} />
    <Lienzo style={{ filter: "drop-shadow(0 12px 18px rgba(0,0,0,.55))" }}>
      <Cursiva x={60} y={470} t={230} color={CREMA}>Soja</Cursiva>
    </Lienzo>
    <Cae en={12} centro="40% 40%"><Lienzo style={{ filter: "drop-shadow(0 12px 18px rgba(0,0,0,.55))" }}>
      <Afiche x={62} y={968} t={640} ancho={840} color={DATINA.sol}>{entero(soja.pct)}</Afiche>
      <text x={64} y={1038} fontFamily={mono} fontWeight={700} fontSize={34} fill={CREMA}>{DE_TODO}</text>
    </Lienzo></Cae>
    <Cae en={36} desde="abajo" giro={9}><Etiqueta
      x={84} y={1104} w={800} semilla={3} giro={-2}
      filas={[
        { rotulo: "Sale, sobre todo, como", valor: "Harina y aceite" },
        { rotulo: "Se cosecha en (2024/25)", valor: <>{origen.soja.provincias.map((p) => <div key={p.codigo} style={{ display: "flex", justifyContent: "space-between" }}><span>{p.nombre}</span><span>{entero(p.pct)}</span></div>)}</> },
      ]}
      lado={<MapaOrigen codigos={origen.soja.provincias.map((p) => p.codigo)} alto={296} color="#b98a1e" />}
    /></Cae>
    <Fuente texto="INDEC (2025) y Agricultura (2024/25)" />
    <Firma color={CREMA} />
  </AbsoluteFill>
);

export const VentasPetroleo: React.FC = () => {
  const nqn = SILUETA["58"];
  const [primera] = origen.petroleo.provincias;
  return (
    <AbsoluteFill style={{ backgroundColor: "#111216" }}>
      <Capa src={textura("petroleo.jpg")} />
      <Lienzo>
        <Cursiva x={60} y={412} t={140} color={CREMA}>Petróleo y gas</Cursiva>
        <Afiche x={62} y={786} t={480} ancho={700} color={DATINA.sol}>{entero(petroleo.pct)}</Afiche>
        <text x={64} y={846} fontFamily={mono} fontWeight={700} fontSize={34} fill={CREMA}>{DE_TODO}</text>
        <g transform="translate(150 0)"><Recorte d={nqn.d} relleno={textura("kraft.jpg")} x={0} y={880} escala={560 / nqn.h} /></g>
      </Lienzo>
      {/* la foto es de una cigüeña de Texas: en el video va una de Vaca Muerta */}
      <Img src={foto("collage-ciguena-texas")} style={{ position: "absolute", left: 250, top: 858, width: 700, height: (700 * 1246) / 1488, clipPath: "inset(0 10.2% 0 0)", filter: "drop-shadow(0 16px 16px rgba(0,0,0,.55))" }} />
      <Etiqueta x={84} y={1330} w={800} giro={-2} semilla={5} filas={[{ rotulo: `${primera.nombre}, ${exportaciones.anio}`, valor: <>{entero(primera.pct)} <span style={{ fontSize: 42, fontWeight: 800 }}>de los combustibles y la energía exportados</span></>, grande: true }]} />
      <Fuente texto={exportaciones.fuente} />
      <Firma color={CREMA} />
    </AbsoluteFill>
  );
};

export const VentasCarne: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#cf1f28" }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 45% 45%, rgba(0,0,0,0) 45%, rgba(40,0,0,.5) 100%)" }} />
    <Lienzo>
      <Cursiva x={60} y={412} t={128} color={CREMA}>Y la famosa</Cursiva>
      <Afiche x={60} y={860} t={560} ancho={842} color={TINTA}>CARNE</Afiche>
      <g opacity={0.32}><Afiche x={60} y={1270} t={560} ancho={842} color={TINTA}>CARNE</Afiche></g>
      <g opacity={0.14}><Afiche x={60} y={1680} t={560} ancho={842} color={TINTA}>CARNE</Afiche></g>
    </Lienzo>
    <Capa src={textura("plastico.png")} giro="scaleX(-1)" opacidad={0.8} />
    <Etiqueta
      x={170} y={985} w={690} giro={-5} semilla={7} color="#fffdf6"
      filas={[
        { rotulo: `Carne vacuna, ${exportaciones.anio}`, valor: <span style={{ fontSize: 250, lineHeight: 0.86, display: "block" }}>{entero(carne.pct)}</span>, grande: true },
        { rotulo: "Del valor exportado", valor: <>Origen: {origen.carne.provincias.map((p) => p.nombre).join(" y ")}</> },
      ]}
    />
    <Fuente texto="INDEC (2025). Origen: todas las carnes" />
    <Firma color={CREMA} />
  </AbsoluteFill>
);

// ─── ¿Quién nos compra? ─────────────────────────────────────────────────────────────────────────────────────────
const { china, eeuu, suiza, brasil } = compradores;
export const SeLleva: React.FC<{ d: { pct: number; producto: string }; y?: number; semilla: number; giro?: number }> = ({ d, y = 1250, semilla, giro = -2 }) => (
  <Etiqueta
    x={84} y={y} w={800} giro={giro} semilla={semilla}
    filas={[{ rotulo: `Lo que más se llevó en ${compradores.anio}`, valor: <span style={{ fontSize: 62, lineHeight: 1 }}>{d.producto}</span> }]}
    lado={
      <div style={{ textAlign: "center", width: 350 }}>
        <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 168, lineHeight: 0.84 }}>{pct(d.pct)}</div>
        <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 23, marginTop: 12 }}>de lo que nos compró</div>
      </div>
    }
  />
);
export const CompraBrasil: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#009739" }}>
    <Lienzo>
      <path d="M540 360 L1150 960 L540 1560 L-70 960Z" fill="#FEDD00" />
      <circle cx={540} cy={960} r={330} fill="#012169" />
    </Lienzo>
    <Tela />
    <Lienzo>
      <Afiche x={60} y={668} t={470} ancho={842} color="#ffffff">BRASIL</Afiche>
      <Cursiva x={540} y={790} t={76} color="#ffffff" ancla="middle">el que más compra</Cursiva>
      <Afiche x={540} y={1022} t={280} color="#FEDD00" ancla="middle">{pct(brasil.parte)}</Afiche>
      <text x={540} y={1120} fontFamily={mono} fontWeight={700} fontSize={30} fill="#fff" textAnchor="middle">de todo lo exportado</text>
    </Lienzo>
    <SeLleva d={brasil} semilla={9} />
    <Fuente texto={`${compradores.fuente}, entre los países informados`} />
    <Firma color="#ffffff" />
  </AbsoluteFill>
);
export const CompraSuiza: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#DA291C" }}>
    <Lienzo><path d="M400 560h280v290h290v280H680v290H400V1130H110V850h290Z" fill="#fff" /></Lienzo>
    <Tela />
    <Lienzo>
      <Afiche x={60} y={530} t={360} ancho={842} color="#ffffff">SUIZA</Afiche>
      <Recorte d={SUIZA} relleno={textura("oro.jpg")} x={232} y={786} escala={0.88} />
    </Lienzo>
    <SeLleva d={{ ...suiza, producto: "Oro, plata y metales preciosos" }} semilla={11} giro={2} />
    <Fuente texto={compradores.fuente} />
    <Firma color="#ffffff" />
  </AbsoluteFill>
);
export const CompraChina: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#EE1C25" }}>
    <Lienzo>
      <path d={estrella(250, 480, 196)} fill="#FFDE00" />
      {([[520, 318, 20], [640, 400, 45], [640, 520, 0], [520, 604, 25]] as const).map(([x, y, g]) => <path key={y} d={estrella(x, y, 56, g)} fill="#FFDE00" />)}
    </Lienzo>
    <Tela />
    <Lienzo>
      <Afiche x={60} y={926} t={350} ancho={842} color="#ffffff">CHINA</Afiche>
    </Lienzo>
    <Cae en={14} centro="60% 52%"><Lienzo><Recorte d={CHINA} relleno={textura("porotos.jpg")} x={318} y={778} escala={0.76} zoom={0.7} /></Lienzo></Cae>
    <Cae en={32} desde="derecha" giro={-8}><SeLleva d={china} semilla={13} /></Cae>
    <Fuente texto={compradores.fuente} />
    <Firma color="#ffffff" />
  </AbsoluteFill>
);
export const CompraEEUU: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#ffffff" }}>
    <Lienzo>
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={0} y={i * 2 * 147.7} width={1080} height={147.7} fill="#B22234" />)}
      <rect width={1080} height={147.7 * 4.02} fill="#3C3B6E" />
      {Array.from({ length: 5 }, (_, j) => Array.from({ length: 7 }, (_, i) => j > 2 || (j === 1 && i < 1) || (j === 2 && i < 1) ? null : <path key={`${i}-${j}`} d={estrella(70 + i * 157 + (j % 2 ? 78 : 0), 60 + j * 112, 36)} fill="#fff" />))}
    </Lienzo>
    <Tela />
    <Lienzo style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,.45))" }}>
      <Afiche x={60} y={566} t={300} ancho={842} color="#ffffff" gastada={false}>ESTADOS UNIDOS</Afiche>
    </Lienzo>
    <Lienzo><Recorte d={EEUU} relleno={textura("petroleo.jpg")} x={86} y={646} escala={0.94} zoom={0.9} /></Lienzo>
    <SeLleva d={eeuu} semilla={15} giro={2} />
    <Fuente texto={compradores.fuente} caja />
    <Firma color="#ffffff" />
  </AbsoluteFill>
);
export const AFICHES = { VentasPregunta, VentasSoja, VentasPetroleo, VentasCarne, CompraChina, CompraEEUU, CompraSuiza, CompraBrasil };

// Prueba de movimiento: la soja y China, 6 segundos, sin voz
export const DURACION_PRUEBA_AFICHES = 180;
const ConReloj: React.FC<{ children: React.ReactNode }> = ({ children }) => <Reloj.Provider value={useCurrentFrame()}>{children}</Reloj.Provider>;
const Entrada: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ overflow: "hidden", transform: `translateX(${interpolate(f, [0, 9], [1080, 0], { ...tope, easing: Easing.out(Easing.cubic) })}px)` }}>{children}</AbsoluteFill>;
};
export const PruebaAfiches: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: TINTA }}>
    <Sequence durationInFrames={104}><ConReloj><VentasSoja /></ConReloj></Sequence>
    <Sequence from={94}><Entrada><ConReloj><CompraChina /></ConReloj></Entrada></Sequence>
  </AbsoluteFill>
);
