// El carrusel "¿Dónde se gana más?": seis láminas de muestra (el autor, 22 de diciembre de 2026: "Armá las láminas"). Sin aprobar.
// Las cifras salen de datos/carrusel-sueldos.json, que arma scripts/preparar-carrusel-sueldos.py. Por qué es así: ESTADO.md
import React from "react";
import { AbsoluteFill } from "remotion";
import datos from "../../datos/carrusel-sueldos.json";
import { LogoDatina, pesos } from "../../estilo/datina";
import { SolDeMayo } from "../../estilo/sol";
import { CREMA, mono, saira, TINTA } from "../comercio-afiches/materiales";
import { SITIO } from "../pbi-reels/cierre-sitio";
import { Afiche, Asoma, C, Cartulina, Cursiva, Hoja, M, mapaEn, MapaRecortado, Nota, Papel, Pie, W } from "./piezas";

const FUENTE = `OEDE, Secretaría de Trabajo (${datos.anio})`;
const QUE_ES = `Sueldo bruto promedio por mes de un empleo privado registrado, ${datos.mes}`;
const FILAS = datos.filas;
const [PRIMERA] = FILAS;
const ULTIMA = FILAS[FILAS.length - 1];
const veces = PRIMERA.sueldo / ULTIMA.sueldo;
if (FILAS.length !== 24 || datos.arriba !== 6 || !(veces > 2.9 && veces < 3)) throw new Error("Los sueldos ya no dicen lo que dicen las láminas");

// ─── 1. La pregunta ─────────────────────────────────────────────────────────────────────────────────────────────
const MAPA_TAPA = mapaEn(548, 110, 444, 1090);
export const Lamina1: React.FC = () => (
  <AbsoluteFill>
    <Cartulina color={C.azul} />
    <MapaRecortado mapa={MAPA_TAPA} />
    <Hoja style={{ filter: "drop-shadow(0 8px 8px rgba(0,0,0,.4))" }}>
      <Cursiva x={M} y={330} t={112} color={CREMA}>¿Dónde se</Cursiva>
      <Afiche x={M - 4} y={585} t={288} color={C.sol}>GANA</Afiche>
      <Afiche x={M - 4} y={868} t={288} color={C.sol}>MÁS?</Afiche>
    </Hoja>
    <Papel x={M - 10} y={926} w={456} h={74} giro={-1.5} semilla="tapa" style={{ fontSize: 42, display: "flex", alignItems: "center", justifyContent: "center" }}>Las 24 jurisdicciones, en orden</Papel>
    <Pie color={CREMA} />
    <Asoma color={C.hueso} semilla="uno" />
  </AbsoluteFill>
);

// ─── 2. Las puntas ──────────────────────────────────────────────────────────────────────────────────────────────
const MAPA = mapaEn(590, 322, 420, 880);
const Punta: React.FC<{ y: number; rotulo: string; fila: typeof PRIMERA; color: string; tinta: string }> = ({ y, rotulo, fila, color, tinta }) => (
  <>
    <Papel x={M - 8} y={y} w={330} h={62} giro={-1.2} semilla={`r${fila.codigo}`} color={TINTA} style={{ color: CREMA, fontSize: 38, display: "flex", alignItems: "center", paddingLeft: 24 }}>{rotulo}</Papel>
    <Papel x={M - 8} y={y + 54} w={470} h={186} giro={0.6} semilla={`c${fila.codigo}`} color={color} style={{ color: tinta }}>
      <div style={{ position: "absolute", left: 24, top: 14, fontSize: 60, lineHeight: 1 }}>{fila.nombre}</div>
      <div style={{ position: "absolute", left: 22, top: 74, fontSize: 104, lineHeight: 1, fontWeight: 900 }}>{pesos(fila.sueldo)}</div>
    </Papel>
  </>
);
export const Lamina2: React.FC = () => {
  const [ax, ay] = MAPA.de(PRIMERA.codigo).centro;
  const [bx, by] = MAPA.de(ULTIMA.codigo).centro;
  return (
    <AbsoluteFill>
      <Cartulina color={C.hueso} />
      <MapaRecortado mapa={MAPA} apagado resalta={{ [PRIMERA.codigo]: C.sol, [ULTIMA.codigo]: C.azul }} />
      <Hoja>
        <Cursiva x={M} y={150} t={92} color={TINTA}>En una punta se gana</Cursiva>
        <Afiche x={M - 3} y={292} t={160} color={C.azul}>CASI EL TRIPLE</Afiche>
        <Cursiva x={M} y={376} t={74} color={TINTA}>que en la otra</Cursiva>
        {[[540, 800, ax, ay], [540, 520, bx, by]].map(([x0, y0, x1, y1], i) => (
          <g key={i} fill="none" strokeLinecap="round"><path d={`M${x0} ${y0}L${x1} ${y1}`} stroke={TINTA} strokeWidth={4} /><circle cx={x1} cy={y1} r={9} fill={TINTA} /></g>
        ))}
      </Hoja>
      <Punta y={450} rotulo="Donde menos se gana" fila={ULTIMA} color={C.azul} tinta={CREMA} />
      <Punta y={730} rotulo="Donde más se gana" fila={PRIMERA} color={C.sol} tinta={TINTA} />
      <Nota y={1024} ancho={470} color={TINTA}>{QUE_ES}</Nota>
      <Pie color={TINTA} fuente={FUENTE} />
    </AbsoluteFill>
  );
};

// ─── 3 y 4. Las 24 ──────────────────────────────────────────────────────────────────────────────────────────────
// Las dos con la misma escala: las barras arrancan de cero y el tope es la primera
const NOMBRE = 390; // hasta dónde llega el nombre
const X0 = NOMBRE + 18;
const largo = (v: number) => ((W - M - X0) * v) / PRIMERA.sueldo;
const PASO = 66;
const Lista: React.FC<{ desde: number; hasta: number; arriba: number; marca?: number }> = ({ desde, hasta, arriba, marca = 24 }) => {
  const xp = X0 + largo(datos.pais);
  const corte = datos.arriba > desde && datos.arriba < hasta; // el promedio cae adentro de esta lista
  const y = (i: number) => arriba + (i - desde) * PASO + (corte && i >= datos.arriba ? PASO + 8 : 0);
  return (
    <>
      <Hoja><path d={`M${xp} ${arriba - 14}V${y(hasta - 1) + PASO}`} stroke={CREMA} strokeWidth={3} strokeDasharray="9 9" opacity={0.75} /></Hoja>
      {FILAS.slice(desde, hasta).map((f, k) => {
        const i = desde + k;
        const sobre = f.sueldo > datos.pais;
        return (
          <div key={f.codigo} style={{ position: "absolute", left: 0, top: y(i), width: W, height: PASO, fontFamily: saira, color: CREMA }}>
            <span style={{ position: "absolute", left: M, top: 17, width: 44, fontFamily: mono, fontWeight: 700, fontSize: 26, opacity: 0.8 }}>{i + 1}</span>
            <span style={{ position: "absolute", right: W - NOMBRE, top: 5, fontWeight: 800, fontSize: 45, lineHeight: "54px", whiteSpace: "nowrap" }}>{f.nombre}</span>
            <span style={{ position: "absolute", left: X0, top: 5, width: largo(f.sueldo), height: 56, backgroundColor: sobre ? C.sol : i >= marca ? C.celeste : C.gris, color: sobre || i >= marca ? TINTA : "#fff", fontWeight: 900, fontSize: 45, lineHeight: "54px", paddingLeft: 14, boxSizing: "border-box" }}>{pesos(f.sueldo)}</span>
          </div>
        );
      })}
      {corte ? (
        <Papel x={M - 8} y={arriba + (datos.arriba - desde) * PASO + 4} w={W - 2 * M + 16} h={66} giro={-0.4} semilla="promedio" style={{ fontSize: 45, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", boxSizing: "border-box" }}>
          <span>Promedio del país</span><span style={{ fontWeight: 900 }}>{pesos(datos.pais)}</span>
        </Papel>
      ) : null}
    </>
  );
};
export const Lamina3: React.FC = () => (
  <AbsoluteFill>
    <Cartulina color={C.noche} oscura />
    <Hoja>
      <Cursiva x={M} y={122} t={74} color={CREMA}>¿Y en tu provincia?</Cursiva>
      <Afiche x={M - 2} y={230} t={128} color={C.sol}>DEL 1 AL 12</Afiche>
    </Hoja>
    <Nota y={250} t={28} color={CREMA}>{QUE_ES}</Nota>
    <Lista desde={0} hasta={12} arriba={340} />
    <Pie color={CREMA} fuente={FUENTE} />
  </AbsoluteFill>
);
// Las siete más bajas, en el mapa: el mismo color en las barras y en las provincias
const SIETE = FILAS.slice(-7);
const NORTE = new Set(["10", "18", "22", "34", "38", "46", "54", "66", "86", "90"]); // las regiones Noroeste y Noreste del INDEC
if (!SIETE.every((f) => NORTE.has(f.codigo))) throw new Error("Las siete más bajas ya no están todas en el norte");
const MAPA_CHICO = mapaEn(744, 610, 262, 560);
export const Lamina4: React.FC = () => (
  <AbsoluteFill>
    <Cartulina color={C.noche} oscura semilla={8} />
    <Hoja>
      <Cursiva x={M} y={122} t={74} color={CREMA}>¿Y en tu provincia?</Cursiva>
      <Afiche x={M - 2} y={230} t={128} color={C.sol}>DEL 13 AL 24</Afiche>
    </Hoja>
    <Nota y={250} t={28} color={CREMA}>{QUE_ES}</Nota>
    <Nota x={X0 + largo(datos.pais) - 330} ancho={660} y={352} t={25} color={CREMA}><div style={{ textAlign: "center" }}>Promedio del país {pesos(datos.pais)}</div></Nota>
    <Lista desde={12} hasta={24} arriba={404} marca={FILAS.length - SIETE.length} />
    <MapaRecortado mapa={MAPA_CHICO} papel="#cfc6b2" resalta={Object.fromEntries(SIETE.map((f) => [f.codigo, C.celeste]))} />
    <Papel x={738} y={418} w={280} h={164} giro={1.2} semilla="siete" color={C.celeste} style={{ fontSize: 40, lineHeight: 1.08, display: "flex", alignItems: "center", padding: "0 22px", boxSizing: "border-box" }}><span>Las siete más bajas están en el norte</span></Papel>
    <Pie color={CREMA} fuente={FUENTE} />
  </AbsoluteFill>
);

// ─── 5. Cómo leerlo ─────────────────────────────────────────────────────────────────────────────────────────────
const Ficha: React.FC<{ y: number; h: number; titulo: string; color: string; tinta: string; giro: number; semilla: string; children: React.ReactNode }> = ({ y, h, titulo, color, tinta, giro, semilla, children }) => (
  <>
    <Papel x={M - 12} y={y + 34} w={W - 2 * M + 24} h={h} giro={giro} semilla={semilla} color="#fffaf0" style={{ fontSize: 50, lineHeight: 1.12 }}><div style={{ position: "absolute", left: 34, right: 30, top: 56 }}>{children}</div></Papel>
    <Papel x={M + 6} y={y} w={titulo.length * 25 + 70} h={74} giro={-1.4} semilla={`t${semilla}`} color={color} style={{ color: tinta, fontSize: 50, display: "flex", alignItems: "center", justifyContent: "center" }}>{titulo}</Papel>
  </>
);
export const Lamina5: React.FC = () => (
  <AbsoluteFill>
    <Cartulina color={C.sol} />
    <Hoja>
      <Cursiva x={M} y={140} t={84} color={TINTA}>¿Qué cuenta</Cursiva>
      <Afiche x={M - 2} y={280} t={156} color={TINTA}>ESTE SUELDO?</Afiche>
    </Hoja>
    <Ficha y={336} h={196} titulo="Cuenta" color={C.azul} tinta={CREMA} giro={-0.4} semilla="si">Los empleos privados registrados, en bruto: antes de los descuentos.</Ficha>
    <Ficha y={606} h={196} titulo="No cuenta" color={TINTA} tinta={CREMA} giro={0.5} semilla="no">El empleo público, el trabajo informal ni el trabajo por cuenta propia.</Ficha>
    <Ficha y={876} h={146} titulo="Tampoco dice" color={TINTA} tinta={CREMA} giro={-0.3} semilla="precios">Cuánto alcanza: los precios cambian de un lugar a otro.</Ficha>
    <Nota y={1098} t={28} color={TINTA}>Buenos Aires es el promedio de sus dos zonas (los partidos del Gran Buenos Aires y el resto de la provincia), según el empleo de cada una.</Nota>
    <Pie color={TINTA} fuente={FUENTE} sinSol />
  </AbsoluteFill>
);

// ─── 6. El cierre de siempre ────────────────────────────────────────────────────────────────────────────────────
// Como el de los nombres: sin la frase y sin letras negras (el autor, 23 y 26 de diciembre de 2026)
export const Lamina6: React.FC = () => (
  <AbsoluteFill>
    <Cartulina color={C.celeste} />
    <div style={{ position: "absolute", left: W / 2 - 360, top: 150 }}><SolDeMayo t={0} tamano={720} rafaga="#ffffff" sonrisa={0.6} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 920, display: "flex", justifyContent: "center" }}><LogoDatina alto={150} color="#ffffff" /></div>
    <Hoja><text x={W / 2} y={1190} textAnchor="middle" fontFamily={saira} fontWeight={800} fontSize={84} fill="#ffffff">{SITIO}</text></Hoja>
  </AbsoluteFill>
);
