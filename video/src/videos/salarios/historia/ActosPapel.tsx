// Actos 3, 4 y 5 del guion (video/guiones/salarios-donde-se-gana-mas.md, escenas 6 a 8): gráfico sobre papel
// (familia D) en vertical. Medidas con el lado corto (L) para las letras y con W y H para la composición.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as cargarTinos } from "@remotion/google-fonts/Tinos";
import { loadFont as cargarPoppins } from "@remotion/google-fonts/Poppins";
import datos from "../../../datos/salarios.json";
import { pose as calcularPose } from "../../../estilo/reloj";
import { BarraTextura, Cuadricula, Papel, TextoEntintado } from "../../../estilo/papel";
import { DATINA, FirmaDatina, pesos } from "../../../estilo/datina";
import { cambioPct, deLas24, mayus, n0, pct } from "../../../estilo/textos";
import { conEnfasis, lineasPregunta } from "../SalariosPapel";

const tinos = cargarTinos("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
cargarTinos("italic", { weights: ["700"], subsets: ["latin"] });
const poppins = cargarPoppins("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;

const TINTA = "#2a2622";
const GRIS = "#5e5c50";
const SOL_TEXTO = DATINA.solFuerte; // el sol sobre papel no llega al contraste: el texto va en sol fuerte
const curvaBarra = Easing.bezier(0.1, 0.05, 0.65, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const DURACION_ACTO_JURISDICCIONES = 360;
export const DURACION_ACTO_TIEMPO = 360;

// Título en una o dos líneas que se entinta, centrado
const Titulo: React.FC<{ texto: string; p: number; arriba: number; L: number; W: number; dos?: boolean }> = ({ texto, p, arriba, L, dos = true }) => {
  const estilo: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: tinos,
    fontWeight: 700,
    fontSize: 0.078 * L,
    lineHeight: 1,
    color: TINTA,
  };
  if (!dos) {
    return (
      <TextoEntintado p={p} inicio={3} L={L} id="t1" style={{ ...estilo, top: arriba }}>
        {conEnfasis(texto.split(" "))}
      </TextoEntintado>
    );
  }
  const [l1, l2] = lineasPregunta(texto);
  return (
    <>
      <TextoEntintado p={p} inicio={3} L={L} id="t1" style={{ ...estilo, top: arriba }}>
        {conEnfasis(l1)}
      </TextoEntintado>
      <TextoEntintado p={p} inicio={5} L={L} id="t2" style={{ ...estilo, top: arriba + 0.092 * L }}>
        {conEnfasis(l2)}
      </TextoEntintado>
    </>
  );
};

// Línea que sube enfocándose (bajada)
const Bajada: React.FC<{ texto: string; p: number; inicio: number; arriba: number; L: number; W: number }> = ({ texto, p, inicio, arriba, L, W }) => {
  if (p < inicio) return null;
  const t = Easing.out(Easing.quad)(Math.min(1, (p - inicio + 1) / 4));
  return (
    <div
      style={{
        position: "absolute",
        left: 0.1 * W,
        right: 0.1 * W,
        top: arriba + (1 - t) * 0.06 * L,
        textAlign: "center",
        fontFamily: poppins,
        fontSize: 0.033 * L,
        lineHeight: 1.3,
        color: GRIS,
        opacity: 0.3 + 0.7 * t,
        filter: `blur(${(1 - t) * 0.011 * L}px)`,
      }}
    >
      {texto}
    </div>
  );
};

// Escena 6: las 24 jurisdicciones de mayor a menor, con la línea del país
export const ActoJurisdicciones: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const p = calcularPose(frame, fps);
  const filas = datos.provincias;
  const maximo = filas[0].valor;
  const xBarra = 0.36 * W;
  const anchoMax = 0.39 * W;
  const arriba = 0.255 * H;
  const paso = (0.945 * H - arriba) / filas.length;
  const alto = paso * 0.56;
  const tamNombre = 0.028 * L;
  const xPais = xBarra + (datos.pais / maximo) * anchoMax;
  const ultimaFila = 14 + 2 * (filas.length - 1);
  const paisVisible = p >= ultimaFila + 6;

  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <Titulo texto="¿Cómo quedan todas las jurisdicciones?" p={p} arriba={0.05 * H} L={L} W={W} />
      <Bajada texto={`Salario bruto promedio, en pesos por mes, ${datos.mes}`} p={p} inicio={11} arriba={0.15 * H} L={L} W={W} />
      {filas.map((fila, i) => {
        const inicio = 14 + 2 * i;
        if (p < inicio) return null;
        const avance = Math.min(1, (p - inicio + 1) / 8);
        const final = (fila.valor / maximo) * anchoMax;
        const y = arriba + i * paso;
        return (
          <React.Fragment key={fila.codigo}>
            <div
              style={{
                position: "absolute",
                left: 0,
                width: xBarra - 0.02 * W,
                top: y + alto / 2 - 0.55 * tamNombre,
                textAlign: "right",
                fontFamily: poppins,
                fontWeight: 600,
                fontSize: tamNombre,
                lineHeight: 1.1,
                color: TINTA,
                whiteSpace: "nowrap",
              }}
            >
              {fila.nombre}
            </div>
            <div style={{ position: "absolute", left: xBarra, top: y, width: final * curvaBarra(avance), height: alto, overflow: "hidden" }}>
              <BarraTextura ancho={final} alto={alto} semilla={101 + i * 13} base={DATINA.celeste} mancha="#5c98cf" />
            </div>
            {p >= inicio + 7 ? (
              <div
                style={{
                  position: "absolute",
                  left: xBarra + final + 0.015 * W,
                  top: y + alto / 2 - 0.55 * 0.026 * L,
                  fontFamily: poppins,
                  fontWeight: 400,
                  fontSize: 0.026 * L,
                  lineHeight: 1.1,
                  color: TINTA,
                }}
              >
                {n0(fila.valor)}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      {paisVisible ? (
        <>
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <line
              x1={xPais}
              x2={xPais}
              y1={arriba - 0.012 * H}
              y2={arriba + filas.length * paso}
              stroke={DATINA.sol}
              strokeWidth={0.006 * L}
              strokeDasharray={`${0.012 * L} ${0.008 * L}`}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              left: xPais - 0.3 * W,
              width: 0.6 * W,
              top: arriba - 0.038 * H,
              textAlign: "center",
              fontFamily: poppins,
              fontWeight: 600,
              fontSize: 0.03 * L,
              color: SOL_TEXTO,
            }}
          >
            País {n0(datos.pais)}
          </div>
        </>
      ) : null}
      <FirmaDatina />
    </AbsoluteFill>
  );
};

// Escena 7: el salario del país en el tiempo, descontada la inflación
export const ActoTiempo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const p = calcularPose(frame, fps);
  const f = (p * fps) / 12;

  // eje x por fecha (la serie no trae junio ni diciembre)
  const fecha = (per: string) => Number(per.slice(0, 4)) + (Number(per.slice(5, 7)) - 1) / 12;
  const serie = datos.serie.map((s) => ({ ...s, x: fecha(s.periodo) }));
  const x0 = serie[0].x;
  const x1 = serie[serie.length - 1].x;
  const izq = 0.14 * W;
  const der = 0.9 * W;
  const arribaG = 0.27 * H;
  const abajoG = 0.6 * H;
  const maxY = Math.ceil(Math.max(...serie.map((s) => s.valor)) / 1e6) * 1e6;
  const X = (x: number) => izq + ((x - x0) / (x1 - x0)) * (der - izq);
  const Y = (v: number) => abajoG - (v / maxY) * (abajoG - arribaG);
  const d = serie.map((s, i) => `${i ? "L" : "M"}${X(s.x).toFixed(1)},${Y(s.valor).toFixed(1)}`).join("");
  // largo aproximado del trazo, para dibujarlo
  let largo = 0;
  for (let i = 1; i < serie.length; i++) largo += Math.hypot(X(serie[i].x) - X(serie[i - 1].x), Y(serie[i].valor) - Y(serie[i - 1].valor));
  const dibujo = interpolate(f, [40, 130], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const ini = serie.find((s) => s.periodo === datos.realIniIso)!;
  const ult = serie[serie.length - 1];
  const anios = Array.from({ length: Math.floor(x1) - Math.ceil(x0) + 1 }, (_, i) => Math.ceil(x0) + i).filter((a) => a % 2 === 1);

  const lineas = [
    {
      desde: 150,
      texto: `Descontada la inflación, el salario de ${datos.mes} fue ${pct(Math.abs(datos.realVsIni))} ${datos.realVsIni < 0 ? "más bajo" : "más alto"} que el de ${datos.realIniMes}.`,
    },
    { desde: 225, texto: `Frente a ${datos.ant}, ${cambioPct(datos.varReal12m)}.` },
    { desde: 275, texto: `Subió ${deLas24(datos.nSuben)}.` },
  ];
  // máquina de escribir de duración fija (12 poses = 30 cuadros)
  const escrito = (texto: string, desde: number) => texto.slice(0, Math.floor(texto.length * Math.min(1, Math.max(0, (f - desde) / 30))));

  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <Titulo texto="¿Se gana más que antes?" p={p} arriba={0.07 * H} L={L} W={W} dos={false} />
      <Bajada
        texto={`Salario promedio del país, descontada la inflación, en pesos de ${datos.mes}`}
        p={p}
        inicio={11}
        arriba={0.135 * H}
        L={L}
        W={W}
      />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {[1, 2, 3].filter((m) => m * 1e6 <= maxY).map((m) => (
          <g key={m} opacity={p >= 14 ? 1 : 0}>
            <line x1={izq} x2={der} y1={Y(m * 1e6)} y2={Y(m * 1e6)} stroke="#b9b6a4" strokeWidth={0.003 * L} />
            <text x={izq - 0.015 * W} y={Y(m * 1e6) + 0.009 * L} textAnchor="end" fontFamily={poppins} fontSize={0.026 * L} fill={GRIS}>
              {m} M
            </text>
          </g>
        ))}
        <line x1={izq} x2={der} y1={abajoG} y2={abajoG} stroke={TINTA} strokeWidth={0.004 * L} opacity={p >= 14 ? 1 : 0} />
        {anios.map((a) => (
          <text key={a} x={X(a)} y={abajoG + 0.04 * L} textAnchor="middle" fontFamily={poppins} fontSize={0.026 * L} fill={GRIS} opacity={p >= 14 ? 1 : 0}>
            {a}
          </text>
        ))}
        <path
          d={d}
          fill="none"
          stroke={DATINA.celesteFuerte}
          strokeWidth={0.008 * L}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={largo}
          strokeDashoffset={largo * (1 - dibujo)}
        />
        {[
          { s: ini, desde: 132, ancla: "start" as const, dx: 0.02, dy: -0.11 },
          { s: ult, desde: 140, ancla: "end" as const, dx: -0.02, dy: 0.07 },
        ].map(({ s, desde, ancla, dx, dy }) =>
          f >= desde ? (
            <g key={s.periodo}>
              <circle cx={X(s.x)} cy={Y(s.valor)} r={0.016 * L} fill={DATINA.sol} stroke={DATINA.solFuerte} strokeWidth={0.003 * L} />
              <text x={X(s.x) + dx * W} y={Y(s.valor) + dy * L} textAnchor={ancla} fontFamily={poppins} fontWeight={600} fontSize={0.03 * L} fill={TINTA}>
                {mayus(s === ini ? datos.realIniMes : datos.mes)}
              </text>
              <text x={X(s.x) + dx * W} y={Y(s.valor) + dy * L + 0.036 * L} textAnchor={ancla} fontFamily={poppins} fontSize={0.03 * L} fill={TINTA}>
                {pesos(s.valor)}
              </text>
            </g>
          ) : null,
        )}
      </svg>
      <div style={{ position: "absolute", left: 0.1 * W, right: 0.1 * W, top: 0.665 * H }}>
        {lineas.map(({ desde, texto }, i) =>
          f >= desde ? (
            <div
              key={i}
              style={{
                fontFamily: poppins,
                fontWeight: 600,
                fontSize: (i === 0 ? 0.046 : 0.05) * L,
                lineHeight: 1.3,
                color: TINTA,
                marginBottom: 0.025 * H,
                whiteSpace: "pre-wrap",
              }}
            >
              {escrito(texto, desde)}
            </div>
          ) : null,
        )}
      </div>
      <FirmaDatina />
    </AbsoluteFill>
  );
};

// Escena 8: la fuente, sobre el papel. Sigue debajo mientras el sol se cierra.
export const ActoFuente: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <div style={{ position: "absolute", left: 0.12 * W, right: 0.12 * W, top: 0.3 * H, textAlign: "center" }}>
        <div style={{ fontFamily: tinos, fontWeight: 700, fontSize: 0.07 * L, color: TINTA, marginBottom: 0.04 * L }}>Fuente</div>
        <div style={{ fontFamily: poppins, fontSize: 0.036 * L, lineHeight: 1.45, color: TINTA }}>{datos.fuente}.</div>
        <div style={{ fontFamily: poppins, fontWeight: 600, fontSize: 0.036 * L, color: GRIS, marginTop: 0.04 * L }}>
          Datos de {datos.mes}.
        </div>
      </div>
      <FirmaDatina />
    </AbsoluteFill>
  );
};
