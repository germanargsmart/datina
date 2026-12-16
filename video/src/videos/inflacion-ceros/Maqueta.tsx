// Maquetas de cuadro fijo del video de los ceros de la moneda (16/12/2026), para que el autor elija el estilo antes de
// animar: cuatro momentos de la voz (inflacion-ceros-40s-claudio). Collage con billetes, cifras que estallan y ceros que
// vuelan (pedido del autor: "tipo collage los pesos, el austral, ser bien tremendista con los números"). Cada cifra sale
// de src/datos/inflacion.json con textos.ts.
import React from "react";
import { AbsoluteFill, random, useVideoConfig } from "remotion";
import { DATINA, FirmaDatina } from "../../estilo/datina";
import { Papel, TexturaPapelViva } from "../../estilo/papel";
import { n0, pct } from "../../estilo/textos";
import { EncabezadoAnimado } from "../lugares/piezas";
import { FuenteAbajo } from "../otros-datos/fuente";
import { ANTON, Sello, TINTA } from "../natalidad40/piezas";
import datos from "../../datos/inflacion.json";
import voz from "../../datos/inflacion-ceros-voz.json";
import { Billete } from "./billete";
import { BILLETES } from "./billetes";
import { BORDE_PAPEL, CerosQueVuelan, Cinta, Esquirlas, PapelRoto, RotuloPincel, TextoRecortado } from "./piezas";

const PREGUNTA = voz.pregunta;
const TOTAL = datos.monedas.reduce((a, m) => a + m.ceros, 0);
const DESDE = Number(datos.monedas[0].vigencia.slice(0, 4));
const AUSTRAL = datos.monedas.find((m) => m.moneda === "Austral")!;
const PESO = datos.monedas.at(-1)!;
const HOY_CUESTA = Math.floor(datos.multiplicoPeso / 1000) * 1000;
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MES_ULT = `${MESES[Number(datos.mesUlt.slice(5)) - 1]} de ${datos.mesUlt.slice(0, 4)}`;
if (!voz.frases[1].texto.startsWith(String(TOTAL))) throw new Error("La maqueta y la voz no dan los mismos ceros");

const Fondo: React.FC<{ children: React.ReactNode; fuente: string }> = ({ children, fuente }) => {
  return (
    <AbsoluteFill>
      <Papel />
      <TexturaPapelViva semitono />
      {children}
      <EncabezadoAnimado f={400} desde={0} pregunta={PREGUNTA} papel={false} tamano={0.062} />
      <FuenteAbajo f={400} desde={0} texto={fuente} fondo />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// ─── A. "13 desde 1970": el billete viejo se parte y de adentro estallan los 13 ceros ────────────────────────────
export const MaquetaInflacionA: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const [cx, cy] = [W * 0.5, H * 0.5];
  return (
    <Fondo fuente={`Fuente: BCRA y normas de cada moneda (${DESDE} a ${PESO.vigencia.slice(0, 4)})`}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <PapelRoto cx={cx} cy={cy + 0.03 * L} rx={0.36 * L} ry={0.34 * L} semilla="a" L={L} giro={-8} />
        <Esquirlas cx={cx} cy={cy} n={26} semilla="a" L={L} radioMax={0.62 * L} />
      </svg>
      <Billete id={BILLETES.mn} valor="10.000 m$n" x={cx - 0.33 * L} y={cy - 0.18 * L} ancho={0.95 * L} recorte={[0, 0.5]} rasgado="der" giro={-17} semilla="a1" />
      <Billete id={BILLETES.mn} valor="10.000 m$n" x={cx + 0.35 * L} y={cy + 0.27 * L} ancho={0.95 * L} recorte={[0.5, 1]} rasgado="izq" giro={13} semilla="a2" />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <CerosQueVuelan cx={cx} cy={cy} n={TOTAL} semilla="a" L={L} radioMin={0.4 * L} radioMax={0.56 * L} tamMin={0.08 * L} tamMax={0.15 * L} />
        <TextoRecortado x={cx} y={cy} tam={0.6 * L} giro={-6} borde={0.06}>
          {String(TOTAL)}
        </TextoRecortado>
      </svg>
      <RotuloPincel x={cx} y={cy + 0.44 * L} L={L} texto={`CEROS MENOS DESDE ${DESDE}`} />
    </Fondo>
  );
};

// ─── B. "diez billones": la cifra entera como carta de secuestro, cada número de otro papel ────────────────────────
const PAPELES = [
  { fondo: BORDE_PAPEL, letra: TINTA },
  { fondo: DATINA.sol, letra: TINTA },
  { fondo: TINTA, letra: BORDE_PAPEL },
  { fondo: "#d8d2bd", letra: TINTA },
  { fondo: DATINA.celesteSuave, letra: DATINA.celesteFuerte },
  { fondo: BORDE_PAPEL, letra: DATINA.celesteFuerte },
];

const CartaDeSecuestro: React.FC<{ texto: string; x: number; y: number; tam: number; semilla: string; giro?: number }> = ({ texto, x, y, tam, semilla, giro = 0 }) => {
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", rotate: `${giro}deg`, display: "flex", alignItems: "center", gap: tam * 0.02, whiteSpace: "nowrap" }}>
      {[...texto].map((c, i) => {
        const p = PAPELES[Math.floor(random(`${semilla}-p${i}`) * PAPELES.length)];
        const punto = c === ".";
        return (
          <div
            key={i}
            style={{
              fontFamily: ANTON,
              fontSize: punto ? tam * 0.7 : tam * (0.86 + 0.2 * random(`${semilla}-t${i}`)),
              lineHeight: 1,
              color: punto ? TINTA : p.letra,
              background: punto ? "transparent" : p.fondo,
              padding: punto ? 0 : `${tam * 0.03}px ${tam * 0.05}px`,
              rotate: `${(random(`${semilla}-g${i}`) - 0.5) * 14}deg`,
              translate: `0 ${(random(`${semilla}-y${i}`) - 0.5) * tam * 0.12}px`,
              boxShadow: punto ? undefined : `${tam * 0.01}px ${tam * 0.025}px ${tam * 0.03}px rgba(0,0,0,0.3)`,
              alignSelf: punto ? "flex-end" : undefined,
            }}
          >
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const MaquetaInflacionB: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const grupos = n0(10 ** TOTAL).split(".");
  const lineas = [`${grupos[0]}.${grupos[1]}.`, `${grupos[2]}.${grupos[3]}.`, grupos.slice(4).join(".")];
  return (
    <Fondo fuente={`Fuente: BCRA (${DESDE} a ${PESO.vigencia.slice(0, 4)})`}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Esquirlas cx={W * 0.5} cy={H * 0.6} n={40} semilla="b" L={L} radioMax={0.75 * L} colores={["#d8d2bd", "#bdb6a2", BORDE_PAPEL]} />
      </svg>
      <Billete id={BILLETES.mn} valor="10.000 m$n" x={W * 0.16} y={H * 0.7} ancho={0.62 * L} giro={21} rasgado="der" recorte={[0, 0.62]} semilla="b1" />
      <Billete id={BILLETES.peso2026} valor="$1" x={W * 0.27} y={H * 0.255} ancho={0.36 * L} giro={-9} semilla="b2" />
      <Cinta x={W * 0.27} y={H * 0.215} L={L} giro={4} largo={0.14} />
      <div style={{ position: "absolute", left: W * 0.56, top: H * 0.25, translate: "-50% -50%" }}>
        <Sello f={100} desde={0} L={L} texto="UN PESO DE HOY =" tam={0.065} giro={-4} style={{ position: "relative" }} />
      </div>
      {lineas.map((t, i) => (
        <CartaDeSecuestro key={i} texto={t} x={W * 0.47 + (i - 1) * 0.02 * L} y={H * (0.4 + 0.12 * i)} tam={0.2 * L} semilla={`b${i}`} giro={-4 + 3 * i} />
      ))}
      <RotuloPincel x={W * 0.55} y={H * 0.755} L={L} texto={`PESOS DE ANTES DE ${DESDE}`} giro={2} />
    </Fondo>
  );
};

// ─── C. La hiperinflación: el austral estalla en papelitos y la cifra de 1989 sale del medio ───────────────────────
// Arriba, las dos monedas de la democracia con sus ceros, encima del estallido para que no las tape
export const MaquetaInflacionC: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const [cx, cy] = [W * 0.47, H * 0.6];
  const anioAustral = AUSTRAL.vigencia.slice(0, 4);
  const anioPeso = PESO.vigencia.slice(0, 4);
  return (
    <Fondo fuente={`Fuente: INDEC (${datos.record.anio})`}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <PapelRoto cx={cx} cy={cy} rx={0.46 * L} ry={0.3 * L} semilla="c" L={L} giro={-6} />
        <Esquirlas cx={cx} cy={cy} n={34} semilla="c" L={L} radioMax={0.6 * L} colores={["#d8d2bd", "#bdb6a2", BORDE_PAPEL, TINTA]} />
      </svg>
      <Billete id={BILLETES.australGrande} valor="500.000 A" x={cx - 0.34 * L} y={cy + 0.32 * L} ancho={0.6 * L} recorte={[0, 0.48]} rasgado="der" giro={-28} semilla="c3" />
      <Billete id={BILLETES.australGrande} valor="500.000 A" x={cx + 0.36 * L} y={cy + 0.3 * L} ancho={0.6 * L} recorte={[0.52, 1]} rasgado="izq" giro={24} semilla="c4" />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <TextoRecortado x={cx} y={cy - 0.02 * L} tam={0.19 * L} giro={-7} borde={0.08}>
          {pct(datos.record.valor)}
        </TextoRecortado>
      </svg>
      <RotuloPincel x={cx} y={cy + 0.16 * L} L={L} texto={`INFLACIÓN DE ${datos.record.anio}`} giro={-3} />
      <Billete id={BILLETES.austral} valor="1 austral" x={W * 0.26} y={H * 0.27} ancho={0.34 * L} giro={-8} semilla="c1" />
      <Cinta x={W * 0.27} y={H * 0.232} L={L} giro={-3} largo={0.12} />
      <div style={{ position: "absolute", left: W * 0.27, top: H * 0.33, translate: "-50% -50%" }}>
        <Sello f={100} desde={0} L={L} texto={`${anioAustral}: ${AUSTRAL.ceros} CEROS MENOS`} tam={0.038} giro={-6} style={{ position: "relative" }} />
      </div>
      <Billete id={BILLETES.peso92} valor="$1" x={W * 0.66} y={H * 0.28} ancho={0.34 * L} giro={7} semilla="c2" />
      <Cinta x={W * 0.66} y={H * 0.245} L={L} giro={5} largo={0.12} />
      <div style={{ position: "absolute", left: W * 0.64, top: H * 0.34, translate: "-50% -50%" }}>
        <Sello f={100} desde={0} L={L} texto={`${anioPeso}: ${PESO.ceros} CEROS MENOS`} tam={0.038} giro={5} style={{ position: "relative" }} />
      </div>
    </Fondo>
  );
};

// ─── D. "Entonces": un peso de 1992 contra la montaña de billetes de hoy ──────────────────────────────────────────
export const MaquetaInflacionD: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const [cx, cy] = [W * 0.47, H * 0.58];
  const anioPeso = PESO.vigencia.slice(0, 4);
  return (
    <Fondo fuente={`Fuente: INDEC, con el IPC de San Luis de 2007 a 2016 (${anioPeso} a ${datos.mesUlt.slice(0, 4)})`}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <PapelRoto cx={cx} cy={cy + 0.02 * L} rx={0.44 * L} ry={0.26 * L} semilla="d" L={L} giro={-4} />
      </svg>
      {/* tres billetes de $1.000: lo que hoy pasa a costar lo que en 1992 valía $1 */}
      {[-22, 0, 22].map((g, i) => (
        <Billete key={i} valor="$1.000" x={cx + i * 0.2 * L - 0.2 * L} y={cy - 0.08 * L - (i === 1 ? 0.05 * L : 0)} ancho={0.5 * L} giro={g - 4} semilla={`d${i}`} />
      ))}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <TextoRecortado x={cx} y={cy + 0.03 * L} tam={0.285 * L} giro={-5} borde={0.07}>
          {`$${n0(HOY_CUESTA)}`}
        </TextoRecortado>
      </svg>
      <RotuloPincel x={cx} y={cy + 0.26 * L} L={L} texto={MES_ULT.toUpperCase()} giro={2} />
      <Billete id={BILLETES.peso92} valor="$1" x={W * 0.27} y={H * 0.275} ancho={0.34 * L} giro={-10} semilla="d-uno" />
      <Cinta x={W * 0.27} y={H * 0.24} L={L} giro={-6} largo={0.11} />
      <RotuloPincel x={W * 0.27} y={H * 0.335} L={L} texto={`ENERO DE ${anioPeso}`} tam={0.035} giro={-4} />
      <div style={{ position: "absolute", left: W * 0.7, top: H * 0.33, translate: "-50% -50%" }}>
        <Sello f={100} desde={0} L={L} texto="HOY, MÁS DE" tam={0.06} giro={4} style={{ position: "relative" }} />
      </div>
    </Fondo>
  );
};
