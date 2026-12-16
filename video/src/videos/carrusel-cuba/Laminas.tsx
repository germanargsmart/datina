// El carrusel de la deuda de Cuba (30 de diciembre de 2026, sin aprobar): las etapas de prestarle plata a un amigo, con el presidente de
// cada época. Cifras: datos/carrusel-cuba.json. Fotos: scripts/preparar-fotos-cuba.py, todas de dominio público o CC BY.
// El humor está en la situación. A nadie se le inventan palabras: la única frase entre comillas es textual y dice de dónde sale.
import React from "react";
import { AbsoluteFill, Img } from "remotion";
import datos from "../../datos/carrusel-cuba.json";
import { LogoDatina } from "../../estilo/datina";
import { SolDeMayo } from "../../estilo/sol";
import { n0, tasa } from "../../estilo/textos";
import { Barras, foto, mono, saira, textura, TINTA } from "../comercio-afiches/materiales";
import { SITIO } from "../pbi-reels/cierre-sitio";
import { Afiche, Asoma, C, Cartulina, Cursiva, Hoja, M, Nota, Papel, Pie, W } from "../carrusel-sueldos/piezas";

const CLARO = "#fffaf0";
const TOTAL = datos.capital_1995 + datos.intereses;
if (n0(TOTAL) !== "3.001" || Math.round(datos.capital_1995) + Math.round(datos.intereses) !== Math.round(TOTAL) || datos.intereses / TOTAL <= 0.5)
  throw new Error("Las cifras ya no dicen lo que dicen las láminas");
const ETAPAS = 6;
// Los colores de la bandera de Cuba, para su cuenta (pedido del autor, 30/12/2026)
const CUBA = { azul: "#0a3a94", rojo: "#c8182b", blanco: "#fffdf6" };

// Un recorte con filo blanco, como un sticker. `y` es el borde de abajo
const Sticker: React.FC<{ id: Parameters<typeof foto>[0]; x: number; abajo: number; alto: number; giro?: number }> = ({ id, x, abajo, alto, giro = 0 }) => (
  <Img src={foto(id)} style={{ position: "absolute", left: x, top: abajo - alto, height: alto, transform: `rotate(${giro}deg)`, filter: "drop-shadow(0 14px 12px rgba(0,0,0,.36))" }} />
);
// Lo que se ve de la figura termina en `y`, atrás del papel que la tapa
const Hasta: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => <div style={{ position: "absolute", left: 0, top: 0, width: W, height: y, overflow: "hidden" }}>{children}</div>;
// Letras adentro de un papel, en los píxeles del papel
const Dentro: React.FC<{ w: number; h: number; children: React.ReactNode }> = ({ w, h, children }) => <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>;
const Cinta: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; color?: string; letra?: string; giro?: number; t?: number; h?: number }> = ({ x, y, w, children, color = TINTA, letra = CLARO, giro = -1, t = 30, h = 56 }) => (
  <Papel x={x} y={y} w={w} h={h} giro={giro} semilla={`c${x}${y}`} color={color} style={{ color: letra, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontWeight: 700, fontSize: t }}>
    <span style={{ position: "relative" }}>{children}</span>
  </Papel>
);
// La ficha del hecho: el año en grande y qué pasó
const Hecho: React.FC<{ anio: string; children: React.ReactNode; y?: number; h?: number; t?: number }> = ({ anio, children, y = 946, h = 258, t = 45 }) => (
  <Papel x={M - 14} y={y} w={W - 2 * M + 28} h={h} giro={-0.5} semilla={`h${anio}`}>
    <div style={{ position: "absolute", inset: "0 34px 0 34px", display: "flex", alignItems: "center", gap: 34 }}>
      <span style={{ fontWeight: 900, fontSize: 168, lineHeight: 0.9 }}>{anio}</span>
      <span style={{ flex: 1, fontSize: t, lineHeight: 1.1, textWrap: "balance" }}>{children}</span>
    </div>
  </Papel>
);
const Chica: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ display: "block", marginTop: 12, fontFamily: mono, fontWeight: 500, fontSize: 23, lineHeight: 1.25, letterSpacing: "-0.02em" }}>{children}</span>;
const Etapa: React.FC<{ n: number; fondo: string; claro?: boolean; arriba: string; grande: string; t: number; ancho: number; fuente: string; children: React.ReactNode }> = ({ n, fondo, claro, arriba, grande, t, ancho, fuente, children }) => {
  const color = claro ? CLARO : TINTA;
  return (
    <AbsoluteFill>
      <Cartulina color={fondo} semilla={n + 2} />
      <Cinta x={M - 8} y={62} w={262} color={claro ? C.sol : TINTA} letra={claro ? TINTA : CLARO}>{`ETAPA ${n} DE ${ETAPAS}`}</Cinta>
      <Hoja><Cursiva x={M} y={212} t={80} color={color}>{arriba}</Cursiva><Afiche x={M - 4} y={(/[ÁÉÍÓÚ]/.test(grande) ? 270 : 234) + t * 0.76} t={t} ancho={ancho} color={color}>{grande}</Afiche></Hoja>
      {children}
      <Pie color={color} fuente={fuente} sinSol={fondo === C.sol} />
    </AbsoluteFill>
  );
};

// ─── 1. La tapa ─────────────────────────────────────────────────────────────────────────────────────────────────
export const Lamina1: React.FC = () => (
  <AbsoluteFill>
    <Cartulina color={C.sol} />
    <Hoja>
      <Cursiva x={M} y={132} t={86} color={TINTA}>Todos tenemos un amigo</Cursiva>
      <Afiche x={M - 6} y={334} t={250} ancho={900} color={TINTA}>QUE NOS DEBE</Afiche>
      <Afiche x={M - 6} y={616} t={326} ancho={560} color={TINTA}>PLATA</Afiche>
    </Hoja>
    <Sticker id="cuba-fidel-1979" x={352} abajo={1376} alto={900} giro={2} />
    <Papel x={M - 14} y={690} w={392} h={226} giro={-3} semilla="cuba"><div style={{ position: "absolute", inset: "14px 26px", fontSize: 50, lineHeight: 1 }}>El de la Argentina es<div style={{ fontWeight: 900, fontSize: 162, lineHeight: 0.92, letterSpacing: "0.04em" }}>CUBA</div></div></Papel>
    <Papel x={M - 14} y={968} w={392} h={204} giro={1.6} semilla="deuda" color={C.azul} style={{ color: CLARO }}><div style={{ position: "absolute", inset: "16px 26px", fontSize: 42, lineHeight: 1.02 }}>Debe más de<div style={{ fontWeight: 900, fontSize: 74, lineHeight: 1.05, whiteSpace: "nowrap" }}>{`${n0(Math.floor(TOTAL / 1000) * 1000)} millones`}</div>de dólares</div></Papel>
    <div style={{ position: "absolute", left: M, bottom: 52, height: 64, display: "flex", alignItems: "center", gap: 10 }}><LogoDatina alto={46} color={TINTA} /></div>
    <Asoma color={C.celeste} semilla="cuba" />
  </AbsoluteFill>
);

// ─── 2 a 7. Las etapas ──────────────────────────────────────────────────────────────────────────────────────────
export const Lamina2: React.FC = () => (
  <Etapa n={1} fondo={C.celeste} arriba="Te pide una mano y vos" grande="LE FIÁS" t={206} ancho={580} fuente="La Nación (2019)">
    <div style={{ position: "absolute", left: 500, top: 436, width: 520, transform: "rotate(3deg)", border: `12px solid ${CLARO}`, boxShadow: "0 16px 26px rgba(0,0,0,.4)" }}><Img src={foto("cuba-falcon-pacheco")} style={{ display: "block", width: "100%" }} /></div>
    <Sticker id="cuba-lastiri-1973" x={48} abajo={966} alto={510} giro={-2} />
    <Cinta x={690} y={838} w={340} giro={2} t={24} h={78} color={CLARO} letra={TINTA}><>Fábrica de Ford en<br />Pacheco, años 70</></Cinta>
    <Cinta x={M} y={890} w={452} t={28}>Raúl Lastiri, presidente</Cinta>
    <Hecho anio="1973" t={42}>La Argentina le abre un crédito a Cuba para que compre autos, camiones y tractores hechos acá. Cuba usa {n0(datos.usado_hasta_1983)} millones de dólares hasta 1983.</Hecho>
  </Etapa>
);
export const Lamina3: React.FC = () => (
  <Etapa n={2} fondo={C.hueso} arriba="Te devuelve algo y" grande="TE ILUSIONÁS" t={206} ancho={900} fuente="La Nación (2019)">
    <Sticker id="cuba-alfonsin-1986" x={300} abajo={985} alto={545} giro={1} />
    <Cinta x={M} y={890} w={452} t={28}>Raúl Alfonsín, presidente</Cinta>
    <Hecho anio="1988">Cuba paga {tasa(datos.pago_1988)} millones de dólares. Al año siguiente, {tasa(datos.pago_1989)} millones más. No encontramos otros pagos.</Hecho>
  </Etapa>
);
export const Lamina4: React.FC = () => (
  <Etapa n={3} fondo={C.sol} arriba="Llega la parte incómoda:" grande="HACER CUENTAS" t={216} ancho={900} fuente="La Nación (2019)">
    <Sticker id="cuba-menem-1995" x={352} abajo={1040} alto={610} giro={-1.5} />
    <Cinta x={M} y={890} w={452} t={28}>Carlos Menem, presidente</Cinta>
    <Hecho anio="1995">Los dos países acuerdan que Cuba debe {n0(datos.capital_1995)} millones de dólares, más intereses.<Chica>Las fuentes no detallan cómo llegaron a esa cifra.</Chica></Hecho>
  </Etapa>
);
export const Lamina5: React.FC = () => (
  <Etapa n={4} fondo={C.celeste} arriba="Juntás coraje y se lo pedís" grande="EN LA CARA" t={230} ancho={800} fuente="La Nación (2019)">
    <Sticker id="cuba-kirchner-2003" x={240} abajo={968} alto={530} giro={-1} />
    <Cinta x={M} y={890} w={500} t={28}>Néstor Kirchner, presidente</Cinta>
    <Hecho anio="2003">Su canciller, Rafael Bielsa, viaja a Cuba y le habla de la deuda a Fidel Castro. ¿Qué le contesta Fidel?</Hecho>
    <Asoma color={C.azul} semilla="fidel" ancho={40} />
  </Etapa>
);
export const Lamina6: React.FC = () => (
  <Etapa n={5} fondo={C.azul} claro arriba="Te manda a hablar" grande="CON OTRO" t={230} ancho={640} fuente="La Nación (2019)">
    <Hasta y={930}><Sticker id="cuba-fidel-brazo-2003" x={92} abajo={1330} alto={910} /></Hasta>
    <Papel x={M - 14} y={890} w={W - 2 * M + 28} h={314} giro={-0.8} semilla="cita">
      <Dentro w={964} h={314}><Cursiva x={36} y={92} t={69} color={TINTA}>“Tú tienes que hablar con</Cursiva><Cursiva x={36} y={174} t={69} color={TINTA}>la gente que se ocupa de eso”</Cursiva></Dentro>
      <div style={{ position: "absolute", left: 38, bottom: 34, fontSize: 40, lineHeight: 1.1 }}>Fidel Castro a Bielsa, en octubre de 2003. No se cobra.</div>
    </Papel>
  </Etapa>
);
const Intento: React.FC<{ x: number; anio: string; quien: string; children: React.ReactNode }> = ({ x, anio, quien, children }) => (
  <Papel x={x} y={918} w={464} h={286} giro={x < 300 ? -0.8 : 0.8} semilla={`i${anio}`}>
    <div style={{ position: "absolute", inset: "16px 26px", fontSize: 39, lineHeight: 1.08 }}><div style={{ fontWeight: 900, fontSize: 108, lineHeight: 0.98 }}>{anio}</div><div style={{ fontFamily: mono, fontWeight: 700, fontSize: 23, letterSpacing: "-0.03em", whiteSpace: "nowrap", margin: "2px 0 12px" }}>{quien}</div>{children}</div>
  </Papel>
);
export const Lamina7: React.FC = () => (
  <Etapa n={6} fondo={C.hueso} arriba="Pasan los años y" grande="INSISTÍS" t={206} ancho={600} fuente="La Nación (2019 y 2025)">
    <Hasta y={926}><Sticker id="cuba-macri-2015" x={36} abajo={1040} alto={600} /><Sticker id="cuba-fernandez-2019" x={468} abajo={1130} alto={690} /></Hasta>
    <Intento x={58} anio="2018" quien="Mauricio Macri, presidente">Viaja su jefe de Gabinete, Marcos Peña. No se cobra.</Intento>
    <Intento x={556} anio="2020" quien="Alberto Fernández, presidente">Se lo recuerda a su par cubano el canciller, Felipe Solá. No se cobra.</Intento>
  </Etapa>
);

// ─── 8. La cuenta: el largo de cada tramo del ticket es el dato ─────────────────────────────────────────────────
const ALTO = 770 / TOTAL;
const ESTRELLA = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.382 : 1, a = (i * Math.PI) / 5; return `${(r * Math.sin(a)).toFixed(3)},${(-r * Math.cos(a)).toFixed(3)}`; }).join(" ");
const BanderaDeCuba: React.FC<{ ancho: number }> = ({ ancho }) => (
  <svg viewBox="0 0 200 100" width={ancho} style={{ display: "block" }}>
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} y={i * 20} width={200} height={20} fill={i % 2 ? CUBA.blanco : CUBA.azul} />)}
    <path d="M0 0L86.6 50L0 100Z" fill={CUBA.rojo} /><polygon points={ESTRELLA} transform="translate(28.9 50) scale(17)" fill={CUBA.blanco} />
    <rect x={1} y={1} width={198} height={98} fill="none" stroke={TINTA} strokeWidth={2} opacity={0.35} />
  </svg>
);
const DIENTES = Array.from({ length: 25 }, (_, i) => `${(i * 100) / 24}% ${i % 2 ? "100%" : "calc(100% - 16px)"}`).reverse().join(",");
const Tramo: React.FC<{ v: number; color: string; letra: string; rotulo: string }> = ({ v, color, letra, rotulo }) => (
  <div style={{ height: v * ALTO, boxSizing: "border-box", padding: "24px 34px", background: color, color: letra }}>
    <div style={{ fontWeight: 700, fontSize: 29 }}>{rotulo}</div>
    <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 170, lineHeight: 1 }}>{n0(v)}</div>
    <div style={{ fontWeight: 500, fontSize: 25 }}>millones de dólares</div>
  </div>
);
export const Lamina8: React.FC = () => (
  <AbsoluteFill>
    <Cartulina color={C.celeste} semilla={12} />
    <div style={{ position: "absolute", left: M - 6, top: 62, width: 500, transform: "rotate(-1.4deg)", filter: "drop-shadow(0 18px 18px rgba(0,0,0,.36))" }}>
      <div style={{ background: CUBA.blanco, color: TINTA, fontFamily: mono, clipPath: `polygon(0 0,100% 0,${DIENTES})`, paddingBottom: 36, position: "relative" }}>
        <div style={{ padding: "16px 34px", display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: 700, fontSize: 32 }}>CUENTA DE CUBA<BanderaDeCuba ancho={104} /></div>
        <Tramo v={datos.capital_1995} color={CUBA.azul} letra={CLARO} rotulo="ACORDADO EN 1995" />
        <Tramo v={datos.intereses} color={CUBA.rojo} letra={CLARO} rotulo="INTERESES" />
        <div style={{ padding: "18px 34px 14px", display: "flex", justifyContent: "space-between", alignItems: "baseline", fontWeight: 700, fontSize: 32 }}><span>TOTAL</span><span style={{ fontFamily: saira, fontWeight: 900, fontSize: 84, lineHeight: 1 }}>{n0(TOTAL)}</span></div>
        <div style={{ padding: "0 34px 14px", textAlign: "right", fontWeight: 500, fontSize: 25 }}>millones de dólares</div>
        <div style={{ padding: "0 34px" }}><Barras semilla={1973} w={432} h={46} /></div>
        <Img src={textura("papel.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.6 }} />
      </div>
    </div>
    <Hoja>
      <Cursiva x={614} y={300} t={78} color={TINTA}>Y mientras</Cursiva><Cursiva x={614} y={384} t={78} color={TINTA}>tanto, los</Cursiva>
      <Afiche x={610} y={560} t={190} ancho={404} color={TINTA}>INTERESES</Afiche>
      <Cursiva x={614} y={660} t={78} color={TINTA}>siguen</Cursiva><Cursiva x={614} y={744} t={78} color={TINTA}>corriendo</Cursiva>
    </Hoja>
    <Nota x={616} y={810} ancho={400} t={29} color={TINTA}>{`Ya son más de la mitad de la deuda, a ${datos.corte}.`}</Nota>
    <Pie color={TINTA} fuente="BICE (banco estatal), vía La Nación (2025)" sinSol />
  </AbsoluteFill>
);

// ─── 9. La pregunta ─────────────────────────────────────────────────────────────────────────────────────────────
export const Lamina9: React.FC = () => (
  <AbsoluteFill>
    <Cartulina color={C.azul} semilla={7} />
    <Hoja><Cursiva x={M} y={196} t={128} color={CLARO}>¿Vos qué harías?</Cursiva></Hoja>
    {/* Las tres franjas de la bandera argentina, con la O de sol (pedido del autor, 30/12/2026) */}
    {[["RECLAMAR", C.celeste], ["NEGOCIAR", "#ffffff"], ["PERDONAR", C.celeste]].map(([r, color], i) => (
      <Papel key={r} x={M - 10} y={262 + i * 232} w={930} h={212} giro={[-1.2, 0.8, -0.6][i]} semilla={r} color={color}>
        <Dentro w={930} h={212}><Afiche x={38} y={172} t={196} ancho={800} color={TINTA}>{r === "NEGOCIAR" ? <>NEG<tspan fill={C.sol}>O</tspan>CIAR</> : r}</Afiche></Dentro>
      </Papel>
    ))}
    <Hoja><Cursiva x={M} y={1070} t={66} color={CLARO}>Y mandáselo a ese amigo</Cursiva><Cursiva x={M} y={1146} t={66} color={CLARO}>que te debe plata.</Cursiva></Hoja>
    <Pie color={CLARO} />
  </AbsoluteFill>
);

// ─── 10. El cierre, igual en todos: el sol, el logo y el sitio en blanco ────────────────────────────────────────
export const Lamina10: React.FC = () => (
  <AbsoluteFill>
    <Cartulina color={C.celeste} />
    <div style={{ position: "absolute", left: W / 2 - 360, top: 150 }}><SolDeMayo t={0} tamano={720} rafaga="#ffffff" sonrisa={0.6} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 920, display: "flex", justifyContent: "center" }}><LogoDatina alto={150} color="#ffffff" /></div>
    <Hoja><text x={W / 2} y={1190} textAnchor="middle" fontFamily={saira} fontWeight={800} fontSize={84} fill="#ffffff">{SITIO}</text></Hoja>
  </AbsoluteFill>
);
