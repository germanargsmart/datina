// Piezas de la familia D (video/estilo/familias/d-grafico-papel.md): papel, cuadrícula gastada,
// barra con textura que se descubre y texto que se entinta. Medidas en fracciones del alto (H).
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { hervido } from "./reloj";

export const PAPEL = "#f9f7e7";
const GRILLA = ["#dddaca", "#c6c3b2", "#898676"];
const CRUZ = "#4b4935";

// "#62a3c9" → "0.384 0.639 0.788", para las matrices de color de los filtros SVG.
const fracciones = (hex: string) =>
  [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");

// Papel crema con ruido muy suave (±2 niveles), quieto.
export const Papel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: PAPEL }}>
    <svg width="100%" height="100%">
      <filter id="papel-ruido" colorInterpolationFilters="sRGB">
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
// El paso y el grosor se miden con el lado corto (L): en vertical, H es 1920 y la cuadrícula quedaría enorme.
export const Cuadricula: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const L = Math.min(W, H);
  const paso = 0.1075 * L;
  const k = L / 1080;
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

// Barra opaca con manchas de tinta y damero de impresión. Se pone dentro de un contenedor con
// overflow hidden cuyo ancho crece: así la textura queda fija y el borde la descubre.
export const BarraTextura: React.FC<{ ancho: number; alto: number; semilla: number; base: string; mancha: string }> = ({
  ancho,
  alto,
  semilla,
  base,
  mancha,
}) => (
  <svg width={ancho} height={alto} style={{ display: "block" }}>
    <defs>
      {/* sRGB: sin esto el filtro calcula en RGB lineal y las manchas salen más claras */}
      <filter id={`manchas-${semilla}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.015 0.04" numOctaves={3} seed={semilla} result="r" />
        <feColorMatrix
          in="r"
          type="matrix"
          values={(() => {
            const [r, g, b] = fracciones(mancha).split(" ");
            return `0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  10 0 0 0 -5.4`;
          })()}
        />
      </filter>
      <pattern id={`damero-${semilla}`} width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="2" height="2" fill="#000" opacity="0.03" />
        <rect x="2" y="2" width="2" height="2" fill="#000" opacity="0.03" />
        <rect x="2" width="2" height="2" fill="#fff" opacity="0.03" />
        <rect y="2" width="2" height="2" fill="#fff" opacity="0.03" />
      </pattern>
    </defs>
    <rect width={ancho} height={alto} fill={base} />
    <rect width={ancho} height={alto} filter={`url(#manchas-${semilla})`} />
    <rect width={ancho} height={alto} fill={`url(#damero-${semilla})`} />
  </svg>
);

// Texto que se entinta: sube 0,048 H y aparece primero en los trazos gruesos, sin transparencia.
// `p` es la pose actual (12 por segundo) e `inicio` la pose en que arranca. Dura 10 poses.
export const TextoEntintado: React.FC<{
  p: number;
  inicio: number;
  L: number; // lado corto del cuadro
  id: string;
  style: React.CSSProperties;
  children: React.ReactNode;
}> = ({ p, inicio, L, id, style, children }) => {
  if (p < inicio) return null;
  const k = Math.min(p - inicio, 9);
  const dy = 0.048 * L * (1 - k / 9) ** 2;
  const filtrado = p < inicio + 9;
  // El entintado se carga al principio: a la quinta pose el texto ya se lee.
  const intercepto = interpolate(p, [inicio, inicio + 6], [-9.5, -4.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const fid = `tinta-${id}-${p}`;
  return (
    <>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={fid} x="-5%" y="-30%" width="110%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation={2.5 * (L / 1080)} result="borroso" />
          <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves={2} seed={11} result="ruido" />
          <feColorMatrix in="ruido" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.3 0 0 0 -0.15" result="motas" />
          <feComposite in="borroso" in2="motas" operator="arithmetic" k1={0} k2={1} k3={1} k4={0} result="suma" />
          <feComponentTransfer in="suma" result="umbral">
            <feFuncA type="linear" slope={10} intercept={intercepto} />
          </feComponentTransfer>
          <feComposite in="SourceGraphic" in2="umbral" operator="in" />
        </filter>
      </svg>
      <div style={{ ...style, translate: `0px ${dy}px`, filter: filtrado ? `url(#${fid})` : undefined }}>{children}</div>
    </>
  );
};

// Grano de papel que hierve: el ruido cambia de semilla cada `cada` cuadros (3 = 10 veces por segundo a 30 cuadros,
// con hervido() de reloj.ts), así el papel parece filmado cuadro a cuadro sin mover la cámara. Va encima de <Papel />
// y debajo de todo lo demás. `semitono` suma un punteado de imprenta muy suave, en multiply.
// Elegido el 11 de diciembre de 2026: filtros SVG y no @remotion/effects, que pide WebGL (05-remotion.md).
export const TexturaPapelViva: React.FC<{ cada?: number; intensidad?: number; semitono?: boolean }> = ({
  cada = 3,
  intensidad = 0.06,
  semitono = false,
}) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const semilla = 100 + hervido(frame, cada);
  const id = `grano-${semilla}`;
  const paso = 0.006 * L; // separación del semitono
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H}>
        <defs>
          <filter id={id} colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency={0.9 * (1080 / L)} numOctaves={2} seed={semilla} />
            {/* tinta marrón del papel, con la opacidad del ruido: manchas de grano y no un velo */}
            <feColorMatrix type="matrix" values={`0 0 0 0 0.29  0 0 0 0 0.27  0 0 0 0 0.21  0 0 0 ${intensidad * 4} ${-intensidad * 1.6}`} />
          </filter>
          {semitono ? (
            <pattern id={`semitono-${semilla}`} width={paso} height={paso} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <circle cx={paso / 2} cy={paso / 2} r={paso * 0.22} fill={CRUZ} opacity={0.05} />
            </pattern>
          ) : null}
        </defs>
        <rect width={W} height={H} filter={`url(#${id})`} />
        {semitono ? <rect width={W} height={H} fill={`url(#semitono-${semilla})`} style={{ mixBlendMode: "multiply" }} /> : null}
      </svg>
    </AbsoluteFill>
  );
};
