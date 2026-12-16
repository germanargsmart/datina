// Lo que comparten los dos caminos de los cuadros fijos del reel del empleo en blanco (26 de diciembre de 2026).
// Las cifras salen de src/datos/empleo-en-blanco.json. SIPA (por mes, 2012 a 2026) y OEDE (por año) no empalman: nunca van en una misma línea.
import React from "react";
import { AbsoluteFill } from "remotion";
import datos from "../../datos/empleo-en-blanco.json";
import { n2 } from "../../estilo/textos";
import { Capa, CREMA, Lienzo, mono, textura } from "../comercio-afiches/materiales";

export const D = datos;
export const { ini: INI, fin: FIN, maximo: MAX, serie: SERIE } = datos;
export const millones = (miles: number) => n2(miles / 1000);
export const t = (anio: number, mes: number) => anio + (mes - 1) / 12;
export const T0 = t(INI.anio, INI.mes), T1 = t(FIN.anio, FIN.mes);
export const MESES = SERIE.filter((d) => t(d.anio, d.mes) >= T0 - 1e-6);
// El paso del tiempo, de septiembre a septiembre
export const ANIOS = Array.from({ length: FIN.anio - INI.anio + 1 }, (_, i) => INI.anio + i);
if (ANIOS.length !== 15) throw new Error("Ya no son catorce años");
export const MILLONES = Math.floor(FIN.privado / 1000);
if (FIN.privado / 1000 - MILLONES > 0.2) throw new Error("Ya no es algo más de 6 millones");
// De cada cuántas personas que trabajan o buscan trabajo, una no lo encuentra
export const UNA_DE = Math.round(100 / datos.desempleo);
// La serie larga, un promedio por año y de un solo registro: la historia entera desde que empieza, sin elegir un tramo (pedido del autor del
// 26/12/2026: "2003 y 2011 parece muy sesgado"). Los años en que cambia de rumbo salen de los datos
export const OEDE = Object.entries(datos.oede).map(([a, v]) => ({ anio: Number(a), v: v as number }));
const entre = (a: number, b: number) => OEDE.filter((d) => d.anio >= a && d.anio <= b);
const alto = (l: typeof OEDE) => l.reduce((a, b) => (b.v > a.v ? b : a)), bajo = (l: typeof OEDE) => l.reduce((a, b) => (b.v < a.v ? b : a));
export const PICO90 = alto(entre(1996, 2001)), PISO = bajo(entre(1999, 2005)), QUIEBRE = OEDE.find((d) => d.anio === 2011)!, TECHO = alto(OEDE);
if (PICO90.anio !== 1998 || PISO.anio !== 2002 || TECHO.anio !== 2023) throw new Error("Cambiaron los años de la serie larga");
export const CASI29 = Math.round(datos.crece.publico), CREC46 = Math.round(datos.crece.independiente);
export const CIEN = { blanco: Math.round(datos.puestos.blanco), negro: Math.round(datos.puestos.negro), cuenta: Math.round(datos.puestos.cuenta) };
if (CIEN.blanco + CIEN.negro + CIEN.cuenta !== 100) throw new Error("Los cien puestos no suman cien");

export const Fondo: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <AbsoluteFill style={{ backgroundColor: color }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    {children}
    <Capa src={textura("plastico.png")} opacidad={0.14} />
  </AbsoluteFill>
);
export const Letras: React.FC<{ children: React.ReactNode }> = ({ children }) => <Lienzo style={{ filter: "drop-shadow(0 5px 7px rgba(0,0,0,.32))" }}>{children}</Lienzo>;
export const Chica: React.FC<{ x: number; y: number; w?: number; t?: number; color?: string; derecha?: boolean; children: React.ReactNode }> = ({ x, y, w = 846, t: cuerpo = 30, color = CREMA, derecha, children }) => (
  <div style={{ position: "absolute", left: derecha ? x - w : x, top: y, width: w, textAlign: derecha ? "right" : "left", fontFamily: mono, fontWeight: 700, fontSize: cuerpo, lineHeight: 1.22, color }}>{children}</div>
);
// La aclaración y la fuente, una debajo de la otra: crecen hacia arriba y terminan en la zona segura
export const Pie: React.FC<{ nota?: string; fuente: string; color?: string; caja?: boolean }> = ({ nota, fuente, color = CREMA, caja }) => (
  <div style={{ position: "absolute", left: 64, width: 846, bottom: 326, fontFamily: mono, fontWeight: 500, fontSize: 24, lineHeight: 1.2, color, ...(caja ? { backgroundColor: "rgba(5,8,34,.82)", padding: "10px 14px", marginLeft: -14, borderRadius: 6 } : {}) }}>
    {nota ? <div style={{ fontWeight: 700, marginBottom: 6 }}>{nota}</div> : null}
    <div>Fuente: {fuente}</div>
  </div>
);
