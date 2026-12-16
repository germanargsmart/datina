// Cuadros fijos de la propuesta "La cuenta de Cuba" (29 de diciembre de 2026, sin aprobar): la deuda es un ticket de papel, y el largo impreso
// es el dato. Cada tramo mide lo mismo por millón de dólares: capital de 1995 e intereses hasta agosto de 2025.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Afiche, Barras, Capa, Cursiva, Firma, Lienzo, mono, saira, textura, TINTA } from "../comercio-afiches/materiales";

const CAPITAL = 1278.75, INTERESES = 1722.06, n2 = (v: number) => v.toLocaleString("es-AR", { minimumFractionDigits: 2 });
const ALTO = 960 / (CAPITAL + INTERESES); // píxeles por millón
const diente = (w: number) => Array.from({ length: Math.round(w / 24) + 1 }, (_, i) => `${(i * 24 * 100) / w}% ${i % 2 ? "100%" : "calc(100% - 16px)"}`).reverse().join(",");
const Ticket: React.FC<{ y: number; x: number; w: number; children: React.ReactNode; giro?: number }> = ({ x, y, w, children, giro = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, transform: `rotate(${giro}deg)`, filter: "drop-shadow(0 22px 22px rgba(0,0,0,.38))" }}>
    <div style={{ background: "#fffdf6", color: TINTA, fontFamily: mono, clipPath: `polygon(0 0,100% 0,${diente(w)})`, paddingBottom: 30, position: "relative" }}>{children}<Capa src={textura("papel.png")} modo="multiply" opacidad={0.6} /></div>
  </div>
);
const Tramo: React.FC<{ v: number; color?: string; rotulo: string; nota: string }> = ({ v, color, rotulo, nota }) => (
  <div style={{ height: v * ALTO, boxSizing: "border-box", padding: "20px 34px", background: color, borderTop: `4px dashed ${TINTA}` }}>
    <div style={{ fontWeight: 700, fontSize: 28 }}>{rotulo}</div><div style={{ fontFamily: saira, fontWeight: 900, fontSize: 128, lineHeight: 1 }}>{Math.round(v).toLocaleString("es-AR")}</div><div style={{ fontWeight: 500, fontSize: 24 }}>{nota}</div>
  </div>
);
// Las dos banderas en tela, pedido del autor (29 de diciembre de 2026). Acá el azul y el rojo son los de la bandera de Cuba
const CELESTE = "#74acdf", BLANCO = "#ffffff", AZUL = "#0a3a94", ROJO = "#cf142b";
const Tela: React.FC<{ firma: string; children: React.ReactNode; bandera: React.ReactNode }> = ({ firma, children, bandera }) => <AbsoluteFill><Lienzo>{bandera}</Lienzo><Capa src={textura("tela.png")} modo="multiply" opacidad={0.75} />{children}<Firma color={firma} sinSol /></AbsoluteFill>;
const Franjas: React.FC<{ y: number; alto: number; colores: string[] }> = ({ y, alto, colores }) => <>{colores.map((c, i) => <rect key={i} x={0} y={y + (i * alto) / colores.length} width={1080} height={alto / colores.length + 1} fill={c} />)}</>;
const estrella = (x: number, y: number, r: number) => `M${Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * (Math.PI / 180), q = i % 2 ? r * 0.382 : r; return `${x + q * Math.cos(a)} ${y + q * Math.sin(a)}`; }).join("L")}Z`;
const Cuba: React.FC<{ y: number; alto: number }> = ({ y, alto }) => <><Franjas y={y} alto={alto} colores={[AZUL, BLANCO, AZUL, BLANCO, AZUL]} /><path d={`M0 ${y}L${alto * 0.866} ${y + alto / 2}L0 ${y + alto}Z`} fill={ROJO} /><path d={estrella(alto * 0.285, y + alto / 2, alto * 0.145)} fill={BLANCO} /></>;

const Portada: React.FC = () => (
  <Tela firma={TINTA} bandera={<><Franjas y={0} alto={1050} colores={[CELESTE, BLANCO, CELESTE]} /><Cuba y={1050} alto={870} /></>}>
    <Lienzo><Cursiva x={64} y={326} t={76} color={TINTA}>¿Por qué Cuba le debe</Cursiva><Afiche x={60} y={652} t={362} color={TINTA} ancho={850}>3.000</Afiche><Afiche x={60} y={868} t={190} color={TINTA} ancho={850}>MILLONES</Afiche><Cursiva x={64} y={962} t={76} color={TINTA}>de dólares a la Argentina?</Cursiva></Lienzo>
    <Ticket x={440} y={1040} w={500} giro={-3}>
      <div style={{ padding: "26px 28px 6px" }}>
        <div style={{ fontWeight: 700, fontSize: 32, textAlign: "center" }}>CUENTA ABIERTA</div>
        {[["CLIENTE", "CUBA"], ["DESDE", "AGOSTO DE 1973"], ["RUBRO", "AUTOS, CAMIONES"], ["", "Y TRACTORES"], ["ESTADO", "PENDIENTE"]].map(([a, b]) => <div key={b} style={{ display: "flex", justifyContent: "space-between", fontWeight: 500, fontSize: 27, marginTop: a ? 16 : 2 }}><span>{a}</span><span style={{ fontWeight: 700 }}>{b}</span></div>)}
        <div style={{ borderTop: `4px dashed ${TINTA}`, margin: "20px 0 18px" }} /><Barras semilla={1973} w={444} h={70} />
      </div>
    </Ticket>
  </Tela>
);
const Cuenta: React.FC = () => (
  <Tela firma={BLANCO} bandera={<><rect width={1080} height={1920} fill={AZUL} /><path d={estrella(806, 640, 120)} fill={BLANCO} /></>}>
    <Ticket x={64} y={290} w={560}>
      <div style={{ padding: "24px 34px 18px", fontWeight: 700, fontSize: 30 }}>CUENTA DE CUBA</div>
      <Tramo v={CAPITAL} color={CELESTE} rotulo="CAPITAL FIJADO EN 1995" nota="millones de dólares" /><div style={{ color: BLANCO }}><Tramo v={INTERESES} color={ROJO} rotulo="INTERESES DESDE 1995" nota="a agosto de 2025" /></div>
      <div style={{ borderTop: `4px dashed ${TINTA}`, padding: "18px 34px", fontWeight: 700, fontSize: 34, display: "flex", justifyContent: "space-between" }}><span>TOTAL</span><span>{n2(CAPITAL + INTERESES)}</span></div>
    </Ticket>
    <Lienzo><Cursiva x={660} y={940} t={66} color={BLANCO}>Más de</Cursiva><Cursiva x={660} y={1010} t={66} color={BLANCO}>la mitad</Cursiva><Cursiva x={660} y={1080} t={66} color={BLANCO}>son</Cursiva><Afiche x={656} y={1206} t={130} color={BLANCO} ancho={292}>INTERESES</Afiche></Lienzo>
    <div style={{ position: "absolute", left: 64, bottom: 326, fontFamily: mono, fontWeight: 700, fontSize: 24, color: BLANCO }}>Fuente: registros del BICE, vía La Nación</div>
  </Tela>
);
const Pregunta: React.FC = () => (
  <Tela firma={TINTA} bandera={<Franjas y={0} alto={1920} colores={[CELESTE, BLANCO, CELESTE]} />}>
    <Lienzo><Cursiva x={64} y={380} t={104} color={TINTA}>¿Vos qué harías?</Cursiva><Afiche x={60} y={590} t={196} color={TINTA} ancho={850}>RECLAMAR</Afiche><Afiche x={60} y={1050} t={236} color={TINTA} ancho={850}>NEGOCIAR</Afiche><Afiche x={60} y={1500} t={214} color={TINTA} ancho={850}>PERDONAR</Afiche></Lienzo>
  </Tela>
);
export const PRUEBAS: Record<string, React.FC> = { "1-portada": Portada, "2-la-cuenta": Cuenta, "3-la-pregunta": Pregunta };
