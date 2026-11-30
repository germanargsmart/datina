// Prueba de la familia D (video/estilo/familias/d-grafico-papel.md), armada solo con la guía.
// Reproduce la referencia v1 para compararla cuadro a cuadro. Todas las medidas son fracciones del alto (H) o del ancho (W).
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as cargarTinos } from "@remotion/google-fonts/Tinos";
import { loadFont as cargarPoppins } from "@remotion/google-fonts/Poppins";
import { pose as calcularPose } from "../../estilo/reloj";

const tinos = cargarTinos("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
cargarTinos("italic", { weights: ["700"], subsets: ["latin"] });
const poppins = cargarPoppins("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;

const PAPEL = "#f9f7e7";
const TINTA = "#2a2622";
const BAJADA = "#5e5c50";
const ETIQUETA = "#28251d";
const CELESTE = "#75b3d5";
// Manchas de la barra: #62a3c9, escrito como fracciones en la matriz de color de <Barra>.
const GRILLA = ["#dddaca", "#c6c3b2", "#898676"];
const CRUZ = "#4b4935";

export type Fila = { etiqueta: string; valor: number };
export type PropsGraficoPapel = {
  antes: string;
  enfasis: string;
  despues: string;
  bajada: [string, string];
  filas: Fila[];
};

export const datosReferencia: PropsGraficoPapel = {
  antes: "How the U.S. ",
  enfasis: "economy",
  despues: " changed in the 1930s",
  bajada: [
    "Data based on historical records from the U.S. Bureau of Labor Statistics and Federal Reserve",
    "reports covering the Great Depression era.",
  ],
  filas: [
    { etiqueta: "Unemployment", valor: 304 },
    { etiqueta: "Banks that failed", valor: 216 },
    { etiqueta: "Growth of Banks", valor: 252 },
  ],
};

const curvaBarra = Easing.bezier(0.1, 0.05, 0.65, 1);

// Papel con ruido muy suave (±2 niveles), quieto.
const Papel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: PAPEL }}>
    <svg width="100%" height="100%">
      <filter id="papel-ruido">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={7} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.33  0 0 0 0 0.25  0 0 0 0.05 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#papel-ruido)" />
    </svg>
  </AbsoluteFill>
);

// Tramos de una línea gastada, con semilla: tinta de 5 a 40 px y huecos de 3 a 21 px (a 1080),
// cada tramo con una de las tres intensidades (60% media, 30% clara, 10% oscura).
const tramos = (semilla: string, largo: number, k: number) => {
  const salida: { desde: number; hasta: number; color: string }[] = [];
  let pos = -random(`${semilla}-ini`) * 30 * k;
  let i = 0;
  while (pos < largo) {
    const lleno = (5 + random(`${semilla}-l${i}`) * 35) * k;
    const hueco = (3 + random(`${semilla}-h${i}`) * 18) * k;
    const r = random(`${semilla}-c${i}`);
    const color = r < 0.6 ? GRILLA[1] : r < 0.9 ? GRILLA[0] : GRILLA[2];
    salida.push({ desde: pos, hasta: pos + lleno, color });
    pos += lleno + hueco;
    i++;
  }
  return salida;
};

// Cuadrícula gastada: paso de 0,1075 H con una línea en el centro exacto.
const Cuadricula: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const paso = 0.1075 * H;
  const k = H / 1080;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let x = W / 2 - Math.floor(W / 2 / paso) * paso; x <= W; x += paso) xs.push(x);
  for (let y = H / 2 - Math.floor(H / 2 / paso) * paso; y <= H; y += paso) ys.push(y);
  const lineas: React.ReactNode[] = [];
  xs.forEach((x, i) =>
    tramos(`v${i}`, H, k).forEach((t, j) =>
      lineas.push(<line key={`v${i}-${j}`} x1={x} y1={t.desde} x2={x} y2={t.hasta} stroke={t.color} strokeWidth={2.2 * k} />),
    ),
  );
  ys.forEach((y, i) =>
    tramos(`h${i}`, W, k).forEach((t, j) =>
      lineas.push(<line key={`h${i}-${j}`} x1={t.desde} y1={y} x2={t.hasta} y2={y} stroke={t.color} strokeWidth={2.2 * k} />),
    ),
  );
  const cruces: React.ReactNode[] = [];
  xs.forEach((x, i) =>
    ys.forEach((y, j) => {
      if (random(`cruz-${i}-${j}`) < 0.08) {
        const t = (4 + random(`cruz-t-${i}-${j}`) * 2.5) * k;
        cruces.push(
          <path key={`c${i}-${j}`} d={`M${x - t} ${y}H${x + t}M${x} ${y - t}V${y + t}`} stroke={CRUZ} strokeWidth={2.6 * k} />,
        );
      }
    }),
  );
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {lineas}
      {cruces}
    </svg>
  );
};

// Título que se entinta: umbral animado sobre el texto desenfocado, con motas de ruido.
const Titulo: React.FC<PropsGraficoPapel & { p: number; H: number }> = ({ antes, enfasis, despues, p, H }) => {
  if (p < 3) return null;
  const k = Math.min(p - 3, 9);
  const dy = 0.048 * H * (1 - k / 9) ** 2;
  const filtrado = p < 12;
  // El entintado se carga al principio: en la pose 8 el título ya se lee.
  const intercepto = interpolate(p, [3, 9], [-9.5, -4.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  return (
    <>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={`tinta-${p}`} x="-5%" y="-30%" width="110%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation={2.5 * (H / 1080)} result="borroso" />
          <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves={2} seed={11} result="ruido" />
          <feColorMatrix in="ruido" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.3 0 0 0 -0.15" result="motas" />
          <feComposite in="borroso" in2="motas" operator="arithmetic" k1={0} k2={1} k3={1} k4={0} result="suma" />
          <feComponentTransfer in="suma" result="umbral">
            <feFuncA type="linear" slope={10} intercept={intercepto} />
          </feComponentTransfer>
          <feComposite in="SourceGraphic" in2="umbral" operator="in" />
        </filter>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0.213 * H - 0.059 * H * 0.86 + dy,
          textAlign: "center",
          fontFamily: tinos,
          fontWeight: 700,
          fontSize: 0.059 * H,
          lineHeight: 1,
          color: TINTA,
          filter: filtrado ? `url(#tinta-${p})` : undefined,
        }}
      >
        {antes}
        <i>{enfasis}</i>
        {despues}
      </div>
    </>
  );
};

// Línea de bajada: sube enfocándose en 3 a 5 poses.
const LineaBajada: React.FC<{ texto: string; inicio: number; poses: number; p: number; arriba: number; H: number }> = ({
  texto,
  inicio,
  poses,
  p,
  arriba,
  H,
}) => {
  if (p < inicio) return null;
  const t = Easing.out(Easing.quad)(Math.min(1, (p - inicio + 1) / poses));
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: arriba + (1 - t) * 0.094 * H,
        textAlign: "center",
        fontFamily: poppins,
        fontSize: 0.024 * H,
        lineHeight: 1.2,
        color: BAJADA,
        opacity: 0.3 + 0.7 * t,
        filter: `blur(${(1 - t) * 0.011 * H}px)`,
      }}
    >
      {texto}
    </div>
  );
};

// Barra con textura fija que se descubre por máscara.
const Barra: React.FC<{ ancho: number; alto: number; semilla: number }> = ({ ancho, alto, semilla }) => (
  <svg width={ancho} height={alto} style={{ display: "block" }}>
    <defs>
      {/* sRGB: sin esto el filtro calcula en RGB lineal y las manchas salen más claras que #62a3c9 */}
      <filter id={`manchas-${semilla}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.015 0.04" numOctaves={3} seed={semilla} result="r" />
        <feColorMatrix
          in="r"
          type="matrix"
          values="0 0 0 0 0.384  0 0 0 0 0.639  0 0 0 0 0.788  10 0 0 0 -5.4"
        />
      </filter>
      <pattern id={`damero-${semilla}`} width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="2" height="2" fill="#000" opacity="0.03" />
        <rect x="2" y="2" width="2" height="2" fill="#000" opacity="0.03" />
        <rect x="2" width="2" height="2" fill="#fff" opacity="0.03" />
        <rect y="2" width="2" height="2" fill="#fff" opacity="0.03" />
      </pattern>
    </defs>
    <rect width={ancho} height={alto} fill={CELESTE} />
    <rect width={ancho} height={alto} filter={`url(#manchas-${semilla})`} />
    <rect width={ancho} height={alto} fill={`url(#damero-${semilla})`} />
  </svg>
);

export const GraficoPapel: React.FC<PropsGraficoPapel> = (props) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const p = calcularPose(frame, fps);
  const izquierda = 0.19 * W;
  const maximo = Math.max(...props.filas.map((f) => f.valor));
  const anchoMaximo = 0.413 * W;

  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <Titulo {...props} p={p} H={H} />
      <LineaBajada texto={props.bajada[0]} inicio={11} poses={3} p={p} arriba={0.244 * H} H={H} />
      <LineaBajada texto={props.bajada[1]} inicio={16} poses={5} p={p} arriba={0.244 * H + 0.031 * H} H={H} />
      {props.filas.map((fila, i) => {
        const inicio = 17 + 8 * i;
        if (p < inicio) return null;
        const avance = Math.min(1, (p - inicio + 1) / 12);
        const final = (fila.valor / maximo) * anchoMaximo;
        const letras = Math.floor(fila.etiqueta.length * Math.min(1, (p - inicio + 1) / 8));
        const arribaBarra = 0.444 * H + i * 0.126 * H;
        const alto = 0.053 * H;
        return (
          <React.Fragment key={fila.etiqueta}>
            <div
              style={{
                position: "absolute",
                left: izquierda,
                // Línea de base 0,02 H arriba de la barra (Poppins con interlínea 1: base a 0,85 del cuerpo).
                top: arribaBarra - 0.02 * H - 0.85 * 0.029 * H,
                fontFamily: poppins,
                fontWeight: 600,
                fontSize: 0.029 * H,
                lineHeight: 1,
                color: ETIQUETA,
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
              <Barra ancho={final} alto={alto} semilla={23 + i * 17} />
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
