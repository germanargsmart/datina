// Cuadros fijos del reel de café y yerba (29 de diciembre de 2026): tres ideas para que el autor elija antes de animar. Sin aprobar.
//   A, el termo: el termo es la barra de la yerba y al lado, del mismo ancho, la columna de granos. Las dos a la misma escala.
//   B, los mates: cada mate y cada pila de granos es un kilo.
//   C, la franja: los granos son el gráfico, y la pantalla entera se reparte en kilos.
// Las alturas salen de los datos (src/datos/cafe-yerba-*.json), nunca a ojo.
//   npx remotion still src/videos/cafe-yerba/entrada.tsx a2 out/cafe-yerba/a2.png
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import d from "../../datos/cafe-yerba-cafeterias.json";
import serie from "../../datos/cafe-yerba-serie.json";
import { LogoDatina } from "../../estilo/datina";
import { Afiche, Capa, Cursiva, Lienzo, mono, textura } from "../comercio-afiches/materiales";

const F = (n: string) => staticFile(`comercio-fotos/cafe-yerba/${n}`);
const TINTA = "#1b1410", CREMA = "#fff6e2", SOL = "#f2b632", VERDE = "#7fa34a", CELESTE = "#7fc0ea";
const n1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",");
const prom = (a: number) => [0, 1, 2].reduce((s, i) => s + serie.find((x) => x.anio === a - i)!.cafe, 0) / 3;
const HOY = prom(2025), ANTES = prom(2005);
const PISO = 1440;
const sombra = "drop-shadow(0 26px 20px rgba(30,16,6,.38))";

const Papel: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <AbsoluteFill style={{ backgroundColor: color, overflow: "hidden" }}>
    {children}
    <Capa src={textura("papel.png")} modo="multiply" opacidad={0.55} />
  </AbsoluteFill>
);
const Marca: React.FC<{ color?: string }> = ({ color = TINTA }) => <div style={{ position: "absolute", left: 64, top: 186 }}><LogoDatina alto={42} color={color} /></div>;
const Foto: React.FC<{ n: string; x: number; y: number; h?: number; w?: number; giro?: number; z?: number }> = ({ n, x, y, h, w, giro = 0, z }) => (
  <Img src={F(n)} style={{ position: "absolute", left: x, top: y, height: h ?? "auto", width: w ?? "auto", transform: `rotate(${giro}deg)`, filter: sombra, zIndex: z }} />
);
// Una columna llena de granos: el ancho y el alto son la medida
const Granos: React.FC<{ x: number; w: number; alto: number; piso?: number; corre?: number }> = ({ x, w, alto, piso = PISO, corre = 0 }) => (
  <div style={{ position: "absolute", left: x, top: piso - alto, width: w, height: alto, backgroundImage: `url(${F("pared.jpg")})`, backgroundSize: "1000px", backgroundPosition: `${-corre}px ${-corre}px`, boxShadow: "0 22px 26px rgba(30,16,6,.35)" }} />
);
const Piso: React.FC = () => <div style={{ position: "absolute", left: 0, right: 0, top: PISO, height: 6, backgroundColor: TINTA }} />;
const Nota: React.FC<{ x: number; y: number; t?: number; color?: string; fondo?: string; children: React.ReactNode }> = ({ x, y, t = 30, color = TINTA, fondo, children }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: mono, fontWeight: 700, fontSize: t, color, backgroundColor: fondo, padding: fondo ? "4px 12px" : 0, whiteSpace: "nowrap" }}>{children}</div>
);
const Kilo: React.FC<{ tope: number; hasta?: number; color?: string }> = ({ tope, hasta = 1080, color = TINTA }) => (
  <>
    <div style={{ position: "absolute", left: 64, width: hasta - 64, top: tope, borderTop: `5px dashed ${color}` }} />
    <Nota x={64} y={tope - 46} t={32} color={color}>1 KILO</Nota>
  </>
);

const NoCrecio: React.FC<{ color?: string; y?: number }> = ({ color = TINTA, y = 0 }) => (
  <Lienzo><Cursiva x={64} y={330 + y} t={76} color={color}>Pero</Cursiva><Afiche x={60} y={530 + y} t={236} color={color} ancho={690}>NO CRECIÓ</Afiche></Lienzo>
);

export const A1: React.FC = () => {
  const k = 760; // píxeles por kilo
  return (
    <Papel color={SOL}>
      <Marca /><NoCrecio />
      <Kilo tope={PISO - k} />
      <Granos x={110} w={340} alto={ANTES * k} /><Granos x={530} w={340} alto={HOY * k} corre={430} />
      <Nota x={134} y={PISO - 72} t={34} color={CREMA} fondo={TINTA}>2003 a 2005</Nota><Nota x={554} y={PISO - 72} t={34} color={CREMA} fondo={TINTA}>2023 a 2025</Nota>
      <Piso />
    </Papel>
  );
};
export const A2: React.FC = () => {
  const alto = 1090, k = alto / d.yerba;
  return (
    <Papel color={SOL}>
      <Marca />
      <Lienzo>
        <Cursiva x={64} y={350} t={70} color={TINTA}>Por cada kilo</Cursiva><Cursiva x={64} y={428} t={70} color={TINTA}>de café,</Cursiva>
        <Afiche x={58} y={740} t={360} color={TINTA} ancho={400}>SIETE</Afiche><Cursiva x={64} y={826} t={70} color={TINTA}>de yerba</Cursiva>
      </Lienzo>
      <Foto n="termo.png" x={500} y={PISO - alto} h={alto} />
      <Granos x={104} w={318} alto={d.cafe * k} />
      <Nota x={104} y={PISO - d.cafe * k - 60} t={40}>{n1(d.cafe)} kg</Nota>
      <Nota x={560} y={PISO - 200} t={40} color={CREMA} fondo={TINTA}>{n1(d.yerba)} kg</Nota>
      <Piso />
    </Papel>
  );
};

export const B1: React.FC = () => {
  const w = 700, e = Math.sqrt(HOY / ANTES); // el área de cada pila es la medida
  return (
    <Papel color={VERDE}>
      <Marca /><NoCrecio />
      <Foto n="pila.png" x={90} y={640} w={w} /><Foto n="pila.png" x={90 + (w * (1 - e)) / 2} y={1070} w={w * e} giro={180} />
      <Nota x={64} y={600} t={34} color={CREMA} fondo={TINTA}>Hace veinte años: {n1(ANTES)} kg</Nota><Nota x={64} y={1030} t={34} color={CREMA} fondo={TINTA}>Hoy: {n1(HOY)} kg</Nota>
    </Papel>
  );
};
export const B2: React.FC = () => (
  <Papel color={VERDE}>
    <Marca />
    <Lienzo><Cursiva x={64} y={340} t={72} color={TINTA}>Por cada kilo de café,</Cursiva></Lienzo>
    <Foto n="pila.png" x={350} y={385} w={330} />
    <Lienzo><Afiche x={60} y={800} t={270} color={CREMA} ancho={400}>SIETE</Afiche><Cursiva x={490} y={796} t={86} color={CREMA}>de yerba</Cursiva></Lienzo>
    {[0, 1, 2, 3].map((i) => <Foto key={i} n="mate.png" x={40 + i * 228} y={850} h={440} giro={[-3, 2, -1, 3][i]} />)}
    {[0, 1, 2].map((i) => <Foto key={i} n="mate.png" x={154 + i * 228} y={1100} h={440} giro={[2, -2, 1][i]} />)}
  </Papel>
);

export const C1: React.FC = () => {
  const base = 1920, k = 1130, x = (a: number) => ((a - 2003) / 22) * 1080, y = (v: number) => base - v * k; // el cero es el borde de abajo
  const p = `M0,1920 ${serie.map((s) => `L${x(s.anio)},${y(s.cafe)}`).join(" ")} L1080,1920 Z`;
  return (
    <Papel color={CELESTE}>
      <Marca /><NoCrecio />
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 -6px 10px rgba(30,16,6,.3))" }}>
        <defs><clipPath id="g"><path d={p} /></clipPath></defs>
        <g clipPath="url(#g)"><image href={F("pared.jpg")} x={0} y={820} width={1100} height={1100} preserveAspectRatio="xMidYMid slice" /></g>
      </svg>
      <Kilo tope={base - k} />
      <Nota x={64} y={PISO - 60} t={38} color={CREMA} fondo={TINTA}>2003</Nota><Nota x={790} y={PISO - 60} t={38} color={CREMA} fondo={TINTA}>2025</Nota>
      <Nota x={64} y={PISO - 250} t={34} color={TINTA} fondo={CREMA}>kilos de café por persona</Nota>
    </Papel>
  );
};
export const C2: React.FC = () => {
  const cafe = (1920 * d.cafe) / (d.cafe + d.yerba), corte = 1920 - cafe;
  const mates: React.ReactNode[] = [];
  for (let f = 0; f < 7; f++) for (let c = 0; c < 6; c++) mates.push(<Foto key={`${f}-${c}`} n="mate.png" x={-150 + c * 212 + (f % 2) * 106} y={-190 + f * 268} h={480} giro={((f * 7 + c * 5) % 9) - 4} />);
  return (
    <Papel color={CELESTE}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: corte, overflow: "hidden", backgroundColor: CELESTE }}>{mates}</div>
      <Granos x={0} w={1080} alto={cafe} piso={1920} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 500, height: 560, backgroundColor: CREMA, transform: "rotate(-2deg) scaleX(1.05)", boxShadow: "0 20px 40px rgba(0,0,0,.45)" }} />
      <Lienzo>
        <Cursiva x={64} y={640} t={82} color={TINTA}>Por cada kilo de café,</Cursiva>
        <Afiche x={58} y={930} t={330} color={TINTA} ancho={480}>SIETE</Afiche><Cursiva x={570} y={926} t={92} color={TINTA}>de yerba</Cursiva>
      </Lienzo>
      <div style={{ position: "absolute", left: 64, top: 1000, transform: "rotate(-2deg)" }}><LogoDatina alto={34} color={TINTA} /></div>
    </Papel>
  );
};

// "Una cafetería nueva" no puede ir sobre el Tortoni, que es de 1858: van los granos solos
export const Esquina: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: TINTA }}>
    <Img src={F("pared.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, objectFit: "cover", filter: "brightness(.62)" }} />
    <Marca color={CREMA} />
    <Lienzo>
      <Cursiva x={64} y={640} t={84} color={CREMA}>Parece que abren una</Cursiva>
      <Afiche x={58} y={900} t={270} color={SOL} ancho={850}>CAFETERÍA</Afiche><Afiche x={58} y={1070} t={190} color={CREMA} ancho={400}>NUEVA</Afiche>
      <Cursiva x={486} y={1066} t={80} color={CREMA}>en cada esquina</Cursiva>
    </Lienzo>
  </AbsoluteFill>
);
