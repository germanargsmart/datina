// Segunda vuelta de maquetas del video de los ceros (16/12/2026). El autor rechazó el estallido y el papel roto ("parece
// muy otaku o japonés, quiero un poco más serio, usá esos billetes, fijate si podés animarlos, además poné el edificio
// del central como emisor"). Tres tratamientos de la misma escena (la del "13") para elegir la dirección, y una prueba
// animada: los ceros del billete de 10.000 australes tachados uno por uno hasta quedar en 1 peso de 1992.
//
// Los billetes y la foto del edificio son las imágenes que pasó el autor, en public/local/ (ignorada por git): solo para
// estas maquetas (scripts/preparar-billetes-local.py). No van a licencias.ts.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DATINA, FirmaDatina } from "../../estilo/datina";
import { Papel, TexturaPapelViva, PAPEL } from "../../estilo/papel";
import { enPoses } from "../../estilo/reloj";
import { n0 } from "../../estilo/textos";
import { zonas } from "../../estilo/zonas";
import { FuenteAbajo } from "../otros-datos/fuente";
import { ANTON, COURIER, PLAYFAIR, TINTA, GRIS } from "../natalidad40/piezas";
import datos from "../../datos/inflacion.json";
import voz from "../../datos/inflacion-ceros-voz.json";

const TOTAL = datos.monedas.reduce((a, m) => a + m.ceros, 0);
const DESDE = Number(datos.monedas[0].vigencia.slice(0, 4));
const PESO = datos.monedas.at(-1)!;
const AUSTRAL = datos.monedas.find((m) => m.moneda === "Austral")!;
const anio = (m: { vigencia: string }) => m.vigencia.slice(0, 4);
export const local = (archivo: string) => staticFile(`local/${archivo}`);
const KRAFT = "#c9b48f";
export const NOCHE = "#1b1916";
const FUENTE = `Fuente: BCRA y normas de cada moneda (${DESDE} a ${anio(PESO)})`;

// Un billete o una foto impresa sobre la mesa: con borde de papel, sombra y, si se pide, en grises
const Impreso: React.FC<{
  src: string;
  x: number;
  y: number;
  ancho: number;
  giro?: number;
  grises?: boolean;
  borde?: number; // en fracción del ancho
  style?: React.CSSProperties;
}> = ({ src, x, y, ancho, giro = 0, grises = false, borde = 0, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: ancho,
      translate: "-50% -50%",
      rotate: `${giro}deg`,
      padding: borde * ancho,
      background: borde ? "#f7f4ea" : undefined,
      boxShadow: `0 ${0.012 * ancho}px ${0.03 * ancho}px rgba(0,0,0,0.35)`,
      ...style,
    }}
  >
    <Img src={src} style={{ display: "block", width: "100%", filter: grises ? "grayscale(1) contrast(1.08) brightness(1.03)" : "saturate(0.92)" }} />
  </div>
);

const Cinta: React.FC<{ x: number; y: number; L: number; giro: number; largo?: number }> = ({ x, y, L, giro, largo = 0.13 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: largo * L,
      height: 0.038 * L,
      translate: "-50% -50%",
      rotate: `${giro}deg`,
      background: "rgba(214, 200, 160, 0.8)",
      boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
    }}
  />
);

// Rótulo a máquina sobre una tira de papel
const Tira: React.FC<{ x: number; y: number; L: number; texto: string; giro?: number; tam?: number; fondo?: string; color?: string }> = ({
  x,
  y,
  L,
  texto,
  giro = 0,
  tam = 0.034,
  fondo = "#efe9d8",
  color = TINTA,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      translate: "-50% -50%",
      rotate: `${giro}deg`,
      background: fondo,
      color,
      fontFamily: COURIER,
      fontSize: tam * L,
      padding: `${0.006 * L}px ${0.016 * L}px`,
      whiteSpace: "nowrap",
      boxShadow: "0 2px 4px rgba(0,0,0,0.18)",
    }}
  >
    {texto}
  </div>
);

// Sello de goma en tinta, con doble marco (familia B, sin el rojo: REGLAS.md deja el rojo para el logo)
export const SelloGoma: React.FC<{ x: number; y: number; L: number; arriba: string; abajo: string; giro?: number; color?: string; tam?: number }> = ({
  x,
  y,
  L,
  arriba,
  abajo,
  giro = -8,
  color = TINTA,
  tam = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      translate: "-50% -50%",
      rotate: `${giro}deg`,
      border: `${0.008 * L * tam}px solid ${color}`,
      outline: `${0.003 * L * tam}px solid ${color}`,
      outlineOffset: `${0.008 * L * tam}px`,
      padding: `${0.01 * L * tam}px ${0.03 * L * tam}px`,
      color,
      textAlign: "center",
      opacity: 0.88,
      mixBlendMode: "multiply",
    }}
  >
    <div style={{ fontFamily: ANTON, fontSize: 0.3 * L * tam, lineHeight: 1 }}>{arriba}</div>
    <div style={{ fontFamily: ANTON, fontSize: 0.055 * L * tam, letterSpacing: "0.12em", lineHeight: 1.1, whiteSpace: "pre-line" }}>{abajo}</div>
  </div>
);

// La pregunta arriba, en Playfair como los otros videos, del color que pida el fondo
const Pregunta: React.FC<{ color?: string }> = ({ color = TINTA }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zonas(W, H)!;
  const L = Math.min(W, H);
  return (
    <div style={{ position: "absolute", left: z.left, top: z.top, width: W - z.left - z.right - 0.17 * W, fontFamily: PLAYFAIR, fontStyle: "italic", fontWeight: 800, fontSize: 0.062 * L, lineHeight: 1.08, color }}>
      {voz.pregunta}
    </div>
  );
};

// ─── 1. Expediente: los billetes en grises abrochados a una carpeta, el 13 como sello de goma ─────────────────────
export const SerioExpediente: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  return (
    <AbsoluteFill>
      <Papel />
      <div style={{ position: "absolute", left: 0.03 * W, top: 0.2 * H, width: 0.94 * W, height: 0.6 * H, background: KRAFT, rotate: "-1deg", boxShadow: "0 6px 16px rgba(0,0,0,0.25)" }} />
      <TexturaPapelViva semitono />
      <Impreso src={local("peso-ley-1.png")} x={0.36 * W} y={0.3 * H} ancho={0.44 * L} giro={-3} grises borde={0.03} />
      <Cinta x={0.36 * W} y={0.255 * H} L={L} giro={3} />
      <Tira x={0.4 * W} y={0.357 * H} L={L} texto={`${anio(datos.monedas[0])}, peso ley: −${datos.monedas[0].ceros} ceros`} giro={-1.5} tam={0.03} />
      <Impreso src={local("austral-10000.png")} x={0.36 * W} y={0.455 * H} ancho={0.44 * L} giro={2} grises borde={0.03} />
      <Cinta x={0.36 * W} y={0.41 * H} L={L} giro={-4} />
      <Tira x={0.4 * W} y={0.512 * H} L={L} texto={`${anio(AUSTRAL)}, austral: −${AUSTRAL.ceros} ceros`} giro={1.5} tam={0.03} />
      <Impreso src={local("peso-hoy-10000.png")} x={0.36 * W} y={0.61 * H} ancho={0.44 * L} giro={-2} grises borde={0.03} />
      <Cinta x={0.36 * W} y={0.565 * H} L={L} giro={2} />
      <Tira x={0.34 * W} y={0.667 * H} L={L} texto={`peso, desde ${anio(PESO)}: −${PESO.ceros} ceros`} giro={-1} tam={0.03} />
      <Impreso src={local("edificio-bcra-autor.png")} x={0.75 * W} y={0.63 * H} ancho={0.27 * L} giro={4} grises borde={0.05} />
      <Cinta x={0.75 * W} y={0.545 * H} L={L} giro={-6} largo={0.1} />
      <Tira x={0.64 * W} y={0.745 * H} L={L} texto="Banco Central, el que emite" giro={3} tam={0.026} />
      <SelloGoma x={0.75 * W} y={0.37 * H} L={L} arriba={n0(TOTAL)} abajo={`CEROS MENOS\nDESDE ${DESDE}`} giro={-9} tam={0.72} />
      <Pregunta />
      <FuenteAbajo f={400} desde={0} texto={FUENTE} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// ─── 2. Revista: papel claro, el 13 en Playfair y la línea de las monedas en color, prolija ───────────────────────
export const SerioRevista: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const z = zonas(W, H)!;
  const fila = [
    { src: "peso-ley-1.png", m: datos.monedas[0], nombre: "peso ley" },
    { src: "austral-10000.png", m: AUSTRAL, nombre: "austral" },
    { src: "peso-hoy-10000.png", m: PESO, nombre: "peso" },
  ];
  return (
    <AbsoluteFill>
      <Papel />
      <TexturaPapelViva />
      <Pregunta />
      <div style={{ position: "absolute", left: z.left, top: 0.2 * H, fontFamily: PLAYFAIR, fontWeight: 800, fontSize: 0.42 * L, lineHeight: 1, color: TINTA }}>
        {n0(TOTAL)}
      </div>
      <div style={{ position: "absolute", left: z.left + 0.02 * L, top: 0.455 * H, width: 0.4 * W, fontFamily: COURIER, fontSize: 0.034 * L, lineHeight: 1.3, color: TINTA }}>
        ceros menos desde {DESDE}. {n0(datos.monedas.filter((m) => m.enDemocracia).reduce((a, m) => a + m.ceros, 0))} de ellos, en democracia.
      </div>
      <div style={{ position: "absolute", left: z.left, top: 0.548 * H, width: 0.4 * W, height: 0.004 * L, background: TINTA }} />
      <Impreso src={local("edificio-bcra-autor.png")} x={z.left + 0.2 * W} y={0.65 * H} ancho={0.26 * L} />
      <div style={{ position: "absolute", left: z.left, top: 0.752 * H, width: 0.4 * W, fontFamily: COURIER, fontSize: 0.026 * L, color: GRIS }}>
        Banco Central, el que emite los billetes
      </div>
      {fila.map(({ src, m, nombre }, i) => (
        <React.Fragment key={src}>
          <Impreso src={local(src)} x={0.68 * W} y={(0.33 + 0.17 * i) * H} ancho={0.4 * L} giro={i % 2 ? 1.2 : -1.2} />
          <div style={{ position: "absolute", left: 0.68 * W, top: (0.33 + 0.17 * i) * H + 0.11 * L, translate: "-50% 0", fontFamily: COURIER, fontSize: 0.025 * L, color: TINTA, whiteSpace: "nowrap", textAlign: "center" }}>
            {m === PESO ? `${nombre}, desde ${anio(m)}` : `${anio(m)}, ${nombre}`}: <b>−{m.ceros} ceros</b>
          </div>
        </React.Fragment>
      ))}
      <FuenteAbajo f={400} desde={0} texto={FUENTE} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// ─── 3. Documental: fondo oscuro, los billetes en color bajo una luz y el 13 en el amarillo del sol ─────────────
export const SerioDocumental: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const billetes = ["peso-ley-1.png", "austral-10000.png", "austral-100000-lamina.png", "austral-500000-lamina.png", "peso-hoy-10000.png"];
  return (
    <AbsoluteFill style={{ background: NOCHE }}>
      <Img src={local("edificio-bcra-autor.png")} style={{ position: "absolute", left: 0, top: 0.42 * H, width: W, opacity: 0.22, filter: "grayscale(1) contrast(1.2)", maskImage: "linear-gradient(transparent, black 30%, black 70%, transparent)" }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 60% 40% at 50% 52%, rgba(255,240,200,0.16), transparent 70%)` }} />
      {billetes.map((b, i) => (
        <Impreso key={b} src={local(b)} x={W * (0.5 + (i - 2) * 0.045)} y={H * (0.66 - i * 0.018)} ancho={0.6 * L} giro={-14 + i * 7 + (random(`doc${i}`) - 0.5) * 3} />
      ))}
      <div style={{ position: "absolute", left: 0.5 * W, top: 0.29 * H, translate: "-50% -50%", fontFamily: ANTON, fontSize: 0.4 * L, lineHeight: 1, color: DATINA.sol, textShadow: "0 8px 24px rgba(0,0,0,0.6)" }}>
        {n0(TOTAL)}
      </div>
      <div style={{ position: "absolute", left: 0.5 * W, top: 0.395 * H, translate: "-50% -50%", fontFamily: COURIER, fontSize: 0.04 * L, color: PAPEL, letterSpacing: "0.08em", whiteSpace: "nowrap" }}>
        CEROS MENOS DESDE {DESDE}
      </div>
      <div style={{ position: "absolute", left: 0.5 * W, top: 0.78 * H, translate: "-50% -50%", fontFamily: COURIER, fontSize: 0.028 * L, color: "#b9b2a2", whiteSpace: "nowrap" }}>
        Banco Central, el que emite los billetes
      </div>
      <Pregunta color={PAPEL} />
      <div style={{ position: "absolute", left: zonas(W, H)!.left, bottom: zonas(W, H)!.bottom, fontFamily: COURIER, fontStyle: "italic", fontSize: 0.025 * L, color: "#9c958a" }}>{FUENTE}</div>
      <FirmaDatina zonaSegura color="#b9b2a2" />
    </AbsoluteFill>
  );
};

// ─── Prueba animada: 10.000 australes, cuatro ceros tachados de a uno, y queda 1 peso de 1992 ─────────────────────
// Familia B: 24 poses por segundo, entradas rápidas y pausas. Lo que dice la cifra sale de monedas.csv: el peso de 1992
// equivale a 10.000 australes (PESO.equivale) y le sacó PESO.ceros ceros.
export const DURACION_PRUEBA_TACHADO = 150;
const EQUIVALE = Number(PESO.equivale.split(" ")[0].replace(/\./g, ""));
if (EQUIVALE !== 10 ** PESO.ceros || !PESO.equivale.includes("australes")) throw new Error("El peso de 1992 ya no equivale a 10.000 australes");

export const PruebaTachado: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const f = enPoses(frame, fps, 24);
  const L = Math.min(W, H);
  const cifra = n0(EQUIVALE); // "10.000"
  // El billete entra desde abajo y frena (0 a 12), la cifra se escribe (14), los ceros se tachan (36, 50, 64, 78),
  // los tachados caen (desde 92) y el 1 queda solo con el sello del peso (104)
  const entra = interpolate(f, [0, 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const tachados = [36, 50, 64, 78];
  const caen = interpolate(f, [92, 104], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const junta = interpolate(f, [100, 112], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const tamCifra = 0.3 * L;
  const ceroIdx = [...cifra].map((c, i) => (c === "0" ? i : -1)).filter((i) => i >= 0);
  return (
    <AbsoluteFill>
      <Papel />
      <TexturaPapelViva semitono />
      <Pregunta />
      <Impreso src={local("austral-10000.png")} x={0.5 * W} y={0.37 * H + entra * 0.7 * H} ancho={0.86 * L} giro={-3 + entra * 8} borde={0.025} />
      {f >= 14 ? (
        <div style={{ position: "absolute", left: 0.5 * W, top: 0.6 * H, translate: "-50% -50%", display: "flex", alignItems: "baseline", fontFamily: ANTON, fontSize: tamCifra, lineHeight: 1, color: TINTA }}>
          {[...cifra].map((c, i) => {
            const k = ceroIdx.indexOf(i);
            const tachado = k >= 0 && f >= tachados[k];
            const trazo = k >= 0 ? interpolate(f, [tachados[k], tachados[k] + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
            const seVa = k >= 0 || c === ".";
            const caida = seVa ? caen : 0;
            const giro = (random(`cae${i}`) - 0.5) * 50 * caida;
            // el 1 se corre al centro cuando se van los demás
            const corrido = c === "1" ? junta * (cifra.length / 2 - 0.5) * 0.42 * tamCifra : 0;
            return (
              <span
                key={i}
                style={{
                  position: "relative",
                  display: "inline-block",
                  translate: `${corrido}px ${caida * 0.5 * H}px`,
                  rotate: `${giro}deg`,
                  opacity: f < 14 + i * 2 ? 0 : 1 - caida * 0.9,
                }}
              >
                {c}
                {tachado ? (
                  <svg style={{ position: "absolute", left: "-4%", top: "15%", width: "108%", height: "70%", overflow: "visible" }} viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path d={`M 4 ${78 + random(`t${i}`) * 8} L ${4 + 92 * trazo} ${22 + random(`u${i}`) * 8}`} stroke={DATINA.sol} strokeWidth={11} strokeLinecap="round" fill="none" />
                  </svg>
                ) : null}
              </span>
            );
          })}
        </div>
      ) : null}
      {f >= 14 ? (
        <div style={{ position: "absolute", left: 0.5 * W, top: 0.7 * H, translate: "-50% -50%", fontFamily: COURIER, fontSize: 0.04 * L, color: TINTA, opacity: 1 - caen }}>
          australes ({anio(AUSTRAL)})
        </div>
      ) : null}
      {f >= 108 ? (
        <SelloGoma x={0.5 * W} y={0.73 * H} L={L} arriba="" abajo={`= 1 PESO DE ${anio(PESO)}`} giro={-5} tam={1.15} />
      ) : null}
      <FuenteAbajo f={400} desde={0} texto={`Fuente: Decreto 2128/1991 (${anio(PESO)})`} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// ─── Estilo 3 elegido (16/12/2026), con lluvia de billetes ─────────────────────────────────────────────────────────
// El autor eligió el documental y pidió "un efecto de muchos billetes distintos cayendo", y después "mejorá la lluvia,
// pero además que los billetes estén un poco más lindos, más bricolaje". Cada billete es un recorte: borde de papel
// cortado a tijera (cuatro esquinas corridas al azar), trama de imprenta, un pliegue, la curva del papel y, en algunos,
// una tira de cinta. La lluvia tiene tres planos: atrás, chicos, apagados y desenfocados, que siguen de largo; en el
// medio, los que se apilan; adelante, pocos, grandes y rápidos, por los costados. Cada uno cae como papel: acelera hasta
// su velocidad final, se mece de un lado al otro, se inclina hacia donde va y aletea (giro en X con perspectiva). Al
// tocar la pila se asienta con un rebote corto. A 24 poses (familia B). 18 billetes distintos: los seis que pasó el
// autor y doce de la grilla de la serie actual (chicos: solo atrás).
export const DURACION_PRUEBA_LLUVIA = 180;
const GRANDES = ["peso-ley-1.png", "austral-10000.png", "austral-50000-lamina.png", "austral-100000-lamina.png", "austral-500000-lamina.png", "peso-hoy-10000.png"];
const CHICOS = ["5", "10", "50", "100", "500", "1000"].flatMap((v) => [`serie-${v}-frente.png`, `serie-${v}-dorso.png`]);

// Un billete recortado a mano
export const Recorte: React.FC<{ src: string; ancho: number; semilla: string; brillo?: number; sombra?: number }> = ({ src, ancho, semilla, brillo = 1, sombra = 1 }) => {
  const q = (k: string, a = 2.2) => (random(`${semilla}-${k}`) * a).toFixed(2);
  // las cuatro esquinas del corte, corridas hasta 2,2% hacia adentro
  const corte = `polygon(${q("a")}% ${q("b")}%, ${100 - Number(q("c"))}% ${q("d")}%, ${100 - Number(q("e"))}% ${100 - Number(q("f"))}%, ${q("g")}% ${100 - Number(q("h"))}%)`;
  const pliegue = 20 + random(`${semilla}-p`) * 50;
  const angulo = 60 + random(`${semilla}-ang`) * 60;
  const conCinta = random(`${semilla}-cinta`) < 0.45;
  const borde = 0.035 * ancho;
  return (
    <div style={{ position: "relative", width: ancho, filter: `drop-shadow(0 ${0.025 * ancho * sombra}px ${0.04 * ancho * sombra}px rgba(0,0,0,${0.45 * sombra}))` }}>
      <div style={{ position: "relative", padding: borde, background: "#f4efe0", clipPath: corte }}>
        <Img src={local(src)} style={{ display: "block", width: "100%", filter: `saturate(0.85) contrast(1.05) brightness(${brillo})` }} />
        {/* trama de imprenta */}
        <div style={{ position: "absolute", inset: borde, backgroundImage: "radial-gradient(rgba(30,20,10,0.22) 0.7px, transparent 1px)", backgroundSize: "3px 3px", mixBlendMode: "multiply", opacity: 0.55 }} />
        {/* la curva del papel y el pliegue */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(${angulo}deg, rgba(255,255,255,0.18), transparent 35%, rgba(0,0,0,0.12) 100%), linear-gradient(${angulo + 90}deg, transparent ${pliegue - 1}%, rgba(255,255,255,0.35) ${pliegue}%, rgba(0,0,0,0.18) ${pliegue + 0.6}%, transparent ${pliegue + 3}%)`,
          }}
        />
      </div>
      {conCinta ? (
        <div
          style={{
            position: "absolute",
            left: `${20 + random(`${semilla}-cx`) * 50}%`,
            top: -0.04 * ancho,
            width: 0.28 * ancho,
            height: 0.1 * ancho,
            rotate: `${(random(`${semilla}-cg`) - 0.5) * 24}deg`,
            background: "rgba(222, 208, 168, 0.78)",
            clipPath: "polygon(0 8%, 4% 0, 96% 4%, 100% 0, 98% 92%, 100% 100%, 3% 96%, 0 100%)",
          }}
        />
      ) : null}
    </div>
  );
};

type Plano = "atras" | "medio" | "adelante";
const PLANOS: Record<Plano, { n: number; ancho: [number, number]; vel: number; brillo: number; desenfoque: number; desde: number; hasta: number; apila: boolean }> = {
  atras: { n: 40, ancho: [0.12, 0.17], vel: 0.3, brillo: 0.62, desenfoque: 1.6, desde: -90, hasta: 150, apila: false },
  medio: { n: 48, ancho: [0.2, 0.28], vel: 0.48, brillo: 1, desenfoque: 0, desde: -30, hasta: 135, apila: true },
  adelante: { n: 7, ancho: [0.36, 0.44], vel: 1.05, brillo: 1, desenfoque: 0.8, desde: 0, hasta: 22, apila: false },
};

// Posición de un papel que cae: acelera hasta su velocidad final (arrastre exponencial, tau en segundos)
const caida = (t: number, vel: number, H: number, tau = 0.45) => vel * H * (t - tau * (1 - Math.exp(-t / tau)));

// La lluvia, para usar en cualquier escena: `f` en cuadros desde que empieza a llover (a 24 poses). La capa "fondo"
// son los planos de atrás y del medio (con la pila), la capa "frente", los billetes grandes de adelante: entre una y
// otra van las cifras.
export const Lluvia: React.FC<{ f: number; capa: "fondo" | "frente" }> = ({ f, capa }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const L = Math.min(W, H);
  const billetes = (Object.keys(PLANOS) as Plano[]).flatMap((plano, p) => {
    const P = PLANOS[plano];
    return Array.from({ length: P.n }, (_, i) => {
      const k = `${plano}${i}`;
      const t0 = P.desde + Math.pow(random(`t-${k}`), 1.15) * (P.hasta - P.desde);
      const ancho = (P.ancho[0] + (P.ancho[1] - P.ancho[0]) * random(`a-${k}`)) * L;
      // los de adelante van por los costados, para no tapar las cifras
      const lado = random(`l-${k}`);
      const x0 = plano === "adelante" ? (lado < 0.5 ? 0.02 + 0.2 * lado : 0.78 + 0.2 * (lado - 0.5)) * W : (0.03 + 0.94 * lado) * W;
      const piso = (0.62 + 0.11 * random(`p-${k}`)) * H;
      const w = 2.2 + 1.8 * random(`w-${k}`); // ritmo del vaivén
      const fase = random(`f-${k}`) * 6.28;
      const amp = (0.025 + 0.035 * random(`m-${k}`)) * W * (plano === "atras" ? 0.6 : 1);
      const y0 = -0.12 * H - ancho * 0.4;
      const t = Math.max(0, f - t0) / fps;
      // cuándo toca la pila (búsqueda binaria sobre la caída)
      let lo = 0;
      let hi = 8;
      for (let j = 0; j < 30; j++) {
        const mid = (lo + hi) / 2;
        if (y0 + caida(mid, P.vel, H) < piso) lo = mid;
        else hi = mid;
      }
      const tPiso = P.apila ? hi : Infinity;
      const enAire = Math.min(t, tPiso);
      const vaiven = Math.sin(w * enAire + fase);
      const x = x0 + amp * vaiven;
      const inclinacion = 28 * Math.cos(w * enAire + fase); // hacia donde se mueve
      const aleteo = 62 * Math.sin(w * 1.6 * enAire + fase * 1.3);
      const giroFinal = (random(`g-${k}`) - 0.5) * 60;
      let y = y0 + caida(enAire, P.vel, H);
      let giro = giroFinal + inclinacion;
      let rx = aleteo;
      if (t > tPiso) {
        // se asienta: el aleteo se apaga y rebota un poco
        const s = interpolate(t - tPiso, [0, 0.25], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        const rebote = Math.sin(Math.min(1, (t - tPiso) / 0.25) * Math.PI) * 0.008 * H;
        y = piso - rebote;
        giro = giroFinal + inclinacion * (1 - s) * 0.4;
        rx = aleteo * (1 - s) * 0.3;
      }
      return {
        k,
        p,
        src: plano === "atras" ? CHICOS[i % CHICOS.length] : GRANDES[(i + p) % GRANDES.length],
        x,
        y,
        ancho,
        giro,
        rx,
        visible: f >= t0 && y < H * 1.15,
        // atrás, después el medio (los que ya cayeron abajo, en el orden en que llegaron) y adelante
        orden: p * 1000 + (t > tPiso ? tPiso * 10 : 500),
        P,
      };
    });
  });

  const pinta = (b: (typeof billetes)[number]) => (
    <div key={b.k} style={{ position: "absolute", left: b.x, top: b.y, translate: "-50% -50%", transform: `perspective(${1.6 * L}px) rotateZ(${b.giro}deg) rotateX(${b.rx}deg)`, filter: b.P.desenfoque ? `blur(${b.P.desenfoque}px)` : undefined }}>
      <Recorte src={b.src} ancho={b.ancho} semilla={b.k} brillo={b.P.brillo * (0.85 + 0.15 * Math.abs(Math.cos((b.rx * Math.PI) / 180)))} sombra={b.p === 2 ? 1.6 : b.p === 0 ? 0.5 : 1} />
    </div>
  );
  const visibles = billetes.filter((b) => b.visible).sort((a, b) => a.orden - b.orden);
  return <>{visibles.filter((b) => (capa === "frente" ? b.p === 2 : b.p < 2)).map(pinta)}</>;
};

export const PruebaLluvia: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const f = enPoses(frame, fps, 24);
  const L = Math.min(W, H);
  const z = zonas(W, H)!;
  const demo = datos.monedas.filter((m) => m.enDemocracia).reduce((a, m) => a + m.ceros, 0);

  const entra13 = interpolate(f, [40, 46], [1.2, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const entra7 = interpolate(f, [100, 106], [1.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  return (
    <AbsoluteFill style={{ background: NOCHE }}>
      <Img src={local("edificio-bcra-autor.png")} style={{ position: "absolute", left: 0, top: 0.4 * H, width: W, opacity: 0.2, filter: "grayscale(1) contrast(1.2)", maskImage: "linear-gradient(transparent, black 30%, black 70%, transparent)" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 40% at 50% 50%, rgba(255,240,200,0.14), transparent 70%)" }} />
      <Lluvia f={f} capa="fondo" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0.18 * H, height: 0.34 * H, background: "linear-gradient(rgba(27,25,22,0), rgba(27,25,22,0.78) 25%, rgba(27,25,22,0.78) 75%, rgba(27,25,22,0))", opacity: f >= 40 ? 1 : 0 }} />
      {f >= 40 ? (
        <div style={{ position: "absolute", left: 0.5 * W, top: 0.3 * H, translate: "-50% -50%", scale: entra13, fontFamily: ANTON, fontSize: 0.36 * L, lineHeight: 1, color: DATINA.sol, textShadow: "0 8px 24px rgba(0,0,0,0.6)" }}>
          {n0(TOTAL)}
        </div>
      ) : null}
      {f >= 48 ? (
        <div style={{ position: "absolute", left: 0.5 * W, top: 0.395 * H, translate: "-50% -50%", fontFamily: COURIER, fontSize: 0.038 * L, color: PAPEL, letterSpacing: "0.08em", whiteSpace: "nowrap" }}>
          CEROS MENOS DESDE {DESDE}
        </div>
      ) : null}
      {f >= 100 ? (
        <div style={{ position: "absolute", left: 0.5 * W, top: 0.46 * H, translate: "-50% -50%", scale: entra7, display: "flex", alignItems: "center", gap: 0.02 * L, whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: ANTON, fontSize: 0.11 * L, color: PAPEL, lineHeight: 1 }}>{n0(demo)}</span>
          <span style={{ fontFamily: COURIER, fontSize: 0.034 * L, color: PAPEL, lineHeight: 1.2 }}>
            desde la vuelta
            <br />
            de la democracia
          </span>
        </div>
      ) : null}
      <Lluvia f={f} capa="frente" />
      {/* la pregunta, por encima de todo: se lee desde el primer cuadro */}
      <div style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.9))" }}>
        <Pregunta color={PAPEL} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: z.bottom + 0.06 * H, background: "linear-gradient(rgba(27,25,22,0), rgba(27,25,22,0.96) 30%)" }} />
      <div style={{ position: "absolute", left: z.left, bottom: z.bottom, fontFamily: COURIER, fontStyle: "italic", fontSize: 0.025 * L, color: "#b9b2a2" }}>{FUENTE}</div>
      <FirmaDatina zonaSegura color="#b9b2a2" />
    </AbsoluteFill>
  );
};
