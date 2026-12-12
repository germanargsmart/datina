// Opción D: "¿Dónde se gana más?" como gráfico sobre papel (video/estilo/familias/d-grafico-papel.md),
// con los colores de Datina (video/REGLAS.md). Los datos salen de src/datos/salarios.json
// (node scripts/preparar-salarios.mjs). 9,5 s a 30 cuadros por segundo.
import React from "react";
import { AbsoluteFill, Easing, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as cargarTinos } from "@remotion/google-fonts/Tinos";
import { loadFont as cargarPoppins } from "@remotion/google-fonts/Poppins";
import datos from "../../datos/salarios.json";
import { pose as calcularPose } from "../../estilo/reloj";
import { BarraTextura, Cuadricula, Papel, TextoEntintado } from "../../estilo/papel";
import { CierreSol, DATINA, DURACION_CIERRE_SOL, FirmaDatina, pesos } from "../../estilo/datina";
import { LineaBajada } from "../prueba-d/GraficoPapel";

const tinos = cargarTinos("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
cargarTinos("italic", { weights: ["700"], subsets: ["latin"] });
const poppins = cargarPoppins("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;

const TINTA = "#2a2622";
const GRIS = "#5e5c50";
const CANTIDAD = 4; // las cuatro jurisdicciones más altas, y después el país
const CIERRE = 225; // cuadro en que corta al cierre
export const DURACION_SALARIOS_PAPEL = CIERRE + DURACION_CIERRE_SOL;

// La pregunta en dos líneas, partida cerca de la mitad, con "más" en cursiva. Una línea no termina
// en una palabra de enlace ("en un / empleo" no, "más / en un empleo" sí).
const ENLACE = new Set(["a", "al", "de", "del", "el", "en", "la", "las", "los", "un", "una", "y", "e", "o", "por", "con"]);
export const lineasPregunta = (texto: string) => {
  const palabras = texto.split(" ");
  // Primero: cortar antes de la primera palabra de enlace que aparece pasado un cuarto del texto.
  let largo = 0;
  for (let i = 0; i < palabras.length; i++) {
    if (i > 0 && largo > texto.length / 4 && ENLACE.has(palabras[i].toLowerCase())) {
      return [palabras.slice(0, i), palabras.slice(i)];
    }
    largo += palabras[i].length + 1;
  }
  let mejor = -1;
  for (let i = 1; i < palabras.length; i++) {
    if (ENLACE.has(palabras[i - 1].toLowerCase())) continue;
    const a = palabras.slice(0, i).join(" ").length;
    const b = mejor < 0 ? Infinity : Math.abs(palabras.slice(0, mejor).join(" ").length - texto.length / 2);
    if (Math.abs(a - texto.length / 2) < b) mejor = i;
  }
  if (mejor < 0) mejor = Math.ceil(palabras.length / 2);
  return [palabras.slice(0, mejor), palabras.slice(mejor)];
};
export const conEnfasis = (palabras: string[]) =>
  palabras.map((w, i) => (
    <React.Fragment key={i}>
      {i > 0 ? " " : ""}
      {w === "más" ? <i>{w}</i> : w}
    </React.Fragment>
  ));

const curvaBarra = Easing.bezier(0.1, 0.05, 0.65, 1);

const Grafico: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const p = calcularPose(frame, fps);
  const filas = [
    ...datos.provincias.slice(0, CANTIDAD).map((f) => ({ etiqueta: f.nombre, valor: f.valor, pais: false })),
    { etiqueta: "Todo el país", valor: datos.pais, pais: true },
  ];
  const maximo = Math.max(...filas.map((f) => f.valor));
  const izquierda = 0.19 * W;
  const anchoMaximo = 0.48 * W;
  const [l1, l2] = lineasPregunta(datos.pregunta);
  const estiloTitulo: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: tinos,
    fontWeight: 700,
    fontSize: 0.059 * H,
    lineHeight: 1,
    color: TINTA,
  };

  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <TextoEntintado p={p} inicio={3} L={H} id="l1" style={{ ...estiloTitulo, top: 0.1 * H }}>
        {conEnfasis(l1)}
      </TextoEntintado>
      <TextoEntintado p={p} inicio={5} L={H} id="l2" style={{ ...estiloTitulo, top: 0.1 * H + 0.068 * H }}>
        {conEnfasis(l2)}
      </TextoEntintado>
      <LineaBajada
        texto={`${datos.mide}, ${datos.mes}`}
        inicio={13}
        poses={4}
        p={p}
        arriba={0.265 * H}
        H={H}
        fuente={poppins}
        color={GRIS}
      />
      {filas.map((fila, i) => {
        const inicio = 19 + 8 * i;
        if (p < inicio) return null;
        const avance = Math.min(1, (p - inicio + 1) / 12);
        const final = (fila.valor / maximo) * anchoMaximo;
        const letras = Math.floor(fila.etiqueta.length * Math.min(1, (p - inicio + 1) / 8));
        const arribaBarra = 0.4 * H + i * 0.105 * H;
        const alto = 0.048 * H;
        const tam = 0.029 * H;
        return (
          <React.Fragment key={fila.etiqueta}>
            <div
              style={{
                position: "absolute",
                left: izquierda,
                top: arribaBarra - 0.016 * H - 0.85 * tam,
                fontFamily: poppins,
                fontWeight: 600,
                fontSize: tam,
                lineHeight: 1,
                color: TINTA,
                whiteSpace: "pre",
              }}
            >
              {fila.etiqueta.slice(0, letras)}
            </div>
            <div
              style={{
                position: "absolute",
                left: izquierda,
                top: arribaBarra,
                width: final * curvaBarra(avance),
                height: alto,
                overflow: "hidden",
              }}
            >
              <BarraTextura
                ancho={final}
                alto={alto}
                semilla={23 + i * 17}
                base={fila.pais ? DATINA.sol : DATINA.celeste}
                mancha={fila.pais ? "#dc9f05" : "#5c98cf"}
              />
            </div>
            {/* El valor aparece seco cuando la barra termina de crecer */}
            {p >= inicio + 11 ? (
              <div
                style={{
                  position: "absolute",
                  left: izquierda + final + 0.012 * W,
                  top: arribaBarra + alto / 2 - 0.5 * tam,
                  fontFamily: poppins,
                  fontWeight: 600,
                  fontSize: tam,
                  lineHeight: 1,
                  color: TINTA,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {pesos(fila.valor)}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      {p >= 19 ? (
        <div
          style={{
            position: "absolute",
            left: izquierda,
            right: 0.19 * W,
            top: 0.925 * H,
            fontFamily: poppins,
            fontSize: 0.02 * H,
            color: GRIS,
          }}
        >
          Fuente: {datos.fuenteCorta}. Salario bruto en pesos por mes, {datos.mes}.
        </div>
      ) : null}
      <FirmaDatina />
    </AbsoluteFill>
  );
};

// El gráfico sigue debajo mientras el sol se cierra encima.
export const SalariosPapel: React.FC = () => (
  <AbsoluteFill>
    <Grafico />
    <Sequence from={CIERRE}>
      <CierreSol />
    </Sequence>
  </AbsoluteFill>
);
