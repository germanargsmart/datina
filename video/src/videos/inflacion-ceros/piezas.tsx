// Piezas del video de los ceros de la moneda (pedido del autor del 16/12/2026: "tipo collage los pesos, el austral, ser
// bien tremendista con los números, que genera mucha impresión, quizás como algo que explota"). Collage de la familia A
// (estilo/familias/a-collage-pop.md) con los colores de Datina: el objeto héroe de cada escena en sol en lugar del
// naranja-rojo de la referencia, cifras en Anton, recortes con borde de papel y sombra granulada.
// Todo con semilla (random de Remotion) y medidas en fracciones de L, el lado corto.
import React from "react";
import { random } from "remotion";
import { DATINA } from "../../estilo/datina";
import { PAPEL } from "../../estilo/papel";
import { ANTON, COURIER, TINTA } from "../natalidad40/piezas";

export const BORDE_PAPEL = "#fbf9f0";
const r = (clave: string) => random(`inflacion-${clave}`);

// Estallido de historieta recortado en papel: una estrella de `puntas` puntas con largos al azar, en sol con semitono,
// un contorno de tinta corrido (como impreso fuera de registro) y el borde de papel alrededor.
export const Estallido: React.FC<{
  cx: number;
  cy: number;
  radio: number;
  puntas?: number;
  semilla: string;
  color?: string;
  giro?: number;
}> = ({ cx, cy, radio, puntas = 17, semilla, color = DATINA.sol, giro = 0 }) => {
  const pts: string[] = [];
  for (let i = 0; i < puntas * 2; i++) {
    const a = (Math.PI * i) / puntas + (giro * Math.PI) / 180;
    const largo = i % 2 === 0 ? radio * (0.82 + 0.3 * r(`${semilla}-p${i}`)) : radio * (0.48 + 0.12 * r(`${semilla}-v${i}`));
    pts.push(`${(cx + largo * Math.cos(a)).toFixed(1)},${(cy + largo * Math.sin(a)).toFixed(1)}`);
  }
  const poly = pts.join(" ");
  const id = `semitono-${semilla}`;
  const paso = radio * 0.045;
  return (
    <g>
      <defs>
        <pattern id={id} width={paso} height={paso} patternUnits="userSpaceOnUse" patternTransform="rotate(33)">
          <circle cx={paso / 2} cy={paso / 2} r={paso * 0.2} fill={DATINA.solFuerte} opacity={0.55} />
        </pattern>
        <filter id={`sombra-${semilla}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx={radio * 0.02} dy={radio * 0.035} stdDeviation={radio * 0.02} floodColor="#000" floodOpacity={0.35} />
        </filter>
      </defs>
      <g filter={`url(#sombra-${semilla})`}>
        <polygon points={poly} fill={BORDE_PAPEL} stroke={BORDE_PAPEL} strokeWidth={radio * 0.06} strokeLinejoin="round" />
        <polygon points={poly} fill={color} />
        <polygon points={poly} fill={`url(#${id})`} />
      </g>
      <polygon
        points={poly}
        fill="none"
        stroke={TINTA}
        strokeWidth={radio * 0.012}
        strokeLinejoin="round"
        transform={`translate(${radio * 0.018} ${-radio * 0.012})`}
      />
    </g>
  );
};

// Texto recortado de papel (SVG): tinta con un borde de papel ancho alrededor y su sombra
export const TextoRecortado: React.FC<{
  x: number;
  y: number;
  tam: number;
  children: string;
  color?: string;
  borde?: number;
  giro?: number;
  ancla?: "start" | "middle" | "end";
  familia?: string;
  sombra?: boolean;
  espaciado?: number;
}> = ({ x, y, tam, children, color = TINTA, borde = 0.09, giro = 0, ancla = "middle", familia = ANTON, sombra = true, espaciado = 0 }) => (
  <g transform={`rotate(${giro} ${x} ${y})`} style={{ filter: sombra ? `drop-shadow(${tam * 0.02}px ${tam * 0.04}px ${tam * 0.025}px rgba(0,0,0,0.35))` : undefined }}>
    <text
      x={x}
      y={y}
      fontFamily={familia}
      fontSize={tam}
      textAnchor={ancla}
      dominantBaseline="central"
      fill={color}
      stroke={BORDE_PAPEL}
      strokeWidth={tam * borde}
      strokeLinejoin="round"
      paintOrder="stroke"
      letterSpacing={espaciado}
    >
      {children}
    </text>
  </g>
);

// Los ceros que salen volando de un punto, con líneas de velocidad hacia el centro: `n` ceros en Anton, recortados, a
// distancias y tamaños al azar. `desde` y `hasta`: el ángulo del abanico, en grados (0 a la derecha, 90 abajo).
export const CerosQueVuelan: React.FC<{
  cx: number;
  cy: number;
  n: number;
  semilla: string;
  L: number;
  radioMin: number;
  radioMax: number;
  tamMin: number;
  tamMax: number;
  desde?: number;
  hasta?: number;
}> = ({ cx, cy, n, semilla, L, radioMin, radioMax, tamMin, tamMax, desde = 0, hasta = 360 }) => {
  const ceros = Array.from({ length: n }, (_, i) => {
    const a = ((desde + ((hasta - desde) * (i + 0.2 + 0.6 * r(`${semilla}-a${i}`))) / n) * Math.PI) / 180;
    const d = radioMin + (radioMax - radioMin) * r(`${semilla}-d${i}`);
    const tam = tamMin + (tamMax - tamMin) * r(`${semilla}-t${i}`);
    return { a, d, tam, giro: (r(`${semilla}-g${i}`) - 0.5) * 70, i };
  });
  return (
    <g>
      {ceros.map(({ a, d, tam, i }) =>
        [0, 1, 2].map((k) => {
          const lado = (k - 1) * tam * 0.22;
          const [ux, uy] = [Math.cos(a), Math.sin(a)];
          const [px, py] = [-uy * lado, ux * lado];
          const ini = d - tam * (1.5 + 0.9 * r(`${semilla}-l${i}${k}`));
          const fin = d - tam * 0.62;
          return (
            <line
              key={`${i}-${k}`}
              x1={cx + ux * ini + px}
              y1={cy + uy * ini + py}
              x2={cx + ux * fin + px}
              y2={cy + uy * fin + py}
              stroke={TINTA}
              strokeWidth={0.006 * L * (k === 1 ? 1.4 : 0.8)}
              strokeLinecap="round"
            />
          );
        }),
      )}
      {ceros.map(({ a, d, tam, giro, i }) => (
        <TextoRecortado key={i} x={cx + Math.cos(a) * d} y={cy + Math.sin(a) * d} tam={tam} giro={giro}>
          0
        </TextoRecortado>
      ))}
    </g>
  );
};

// Papelitos sueltos de un estallido: tiras y triángulos de papel (y, si se da `colores`, algunos en color)
export const Esquirlas: React.FC<{ cx: number; cy: number; n: number; semilla: string; L: number; radioMax: number; colores?: string[] }> = ({
  cx,
  cy,
  n,
  semilla,
  L,
  radioMax,
  colores = [BORDE_PAPEL, "#d9d3c0", "#bdb6a2"],
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const a = r(`${semilla}-ea${i}`) * Math.PI * 2;
      const d = radioMax * (0.35 + 0.65 * r(`${semilla}-ed${i}`));
      const lado = 0.012 * L + 0.03 * L * r(`${semilla}-el${i}`);
      const x = cx + Math.cos(a) * d;
      const y = cy + Math.sin(a) * d;
      const g = r(`${semilla}-eg${i}`) * 360;
      const c = colores[Math.floor(r(`${semilla}-ec${i}`) * colores.length)];
      const pts = `${x},${y - lado} ${x + lado * 0.9},${y + lado * (0.3 + 0.5 * r(`${semilla}-e1${i}`))} ${x - lado * 0.7},${y + lado * 0.6}`;
      return <polygon key={i} points={pts} fill={c} stroke={TINTA} strokeWidth={0.0015 * L} transform={`rotate(${g} ${x} ${y})`} />;
    })}
  </g>
);

// Rótulo sobre una pincelada de tinta: letras de papel, a máquina (la etiqueta de pincel de la familia A)
export const RotuloPincel: React.FC<{ x: number; y: number; L: number; texto: string; tam?: number; giro?: number; ancla?: "izq" | "centro" }> = ({
  x,
  y,
  L,
  texto,
  tam = 0.04,
  giro = -2,
  ancla = "centro",
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      translate: ancla === "centro" ? "-50% -50%" : "0 -50%",
      rotate: `${giro}deg`,
      background: TINTA,
      color: PAPEL,
      fontFamily: COURIER,
      fontWeight: 700,
      fontSize: tam * L,
      letterSpacing: "0.04em",
      padding: `${0.008 * L}px ${0.026 * L}px`,
      clipPath: "polygon(1% 8%, 98% 0%, 100% 88%, 3% 100%)",
      whiteSpace: "nowrap",
    }}
  >
    {texto}
  </div>
);

// Cinta adhesiva semitransparente
export const Cinta: React.FC<{ x: number; y: number; L: number; giro: number; largo?: number }> = ({ x, y, L, giro, largo = 0.16 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: largo * L,
      height: 0.045 * L,
      translate: "-50% -50%",
      rotate: `${giro}deg`,
      background: "rgba(232, 224, 190, 0.78)",
      boxShadow: "0 1px 3px rgba(0,0,0,0.18)",
      clipPath: "polygon(0 6%, 4% 0, 9% 7%, 96% 0, 100% 9%, 97% 100%, 91% 93%, 3% 100%)",
    }}
  />
);

// El papel que se rompe (16/12/2026: al autor no le gustó el estallido de historieta, "el coso estrellado de atrás"):
// un agujero rasgado en la hoja, con el filo de fibras blancas, solapas de papel dobladas hacia afuera y el fondo
// oscuro, y alrededor líneas de impacto en tinta. Lo que sale "explotando" pasa por el agujero.
export const PapelRoto: React.FC<{ cx: number; cy: number; rx: number; ry: number; semilla: string; L: number; giro?: number }> = ({
  cx,
  cy,
  rx,
  ry,
  semilla,
  L,
  giro = 0,
}) => {
  const n = 70;
  const borde = (escala: number, ruido: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const k = escala * (1 - ruido + ruido * 2 * r(`${semilla}-b${i}`)) * (i % 2 ? 0.93 : 1.04);
      return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as const;
    });
  const pts = (ps: readonly (readonly [number, number])[]) => ps.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
  const agujero = borde(1, 0.07);
  const fibras = borde(1.05, 0.09);
  const id = `hueco-${semilla}`;
  // Solapas: triángulos del papel arrancado, doblados hacia afuera del filo
  const solapas = Array.from({ length: 9 }, (_, i) => {
    const a = ((i + 0.3 * r(`${semilla}-sa${i}`)) / 9) * Math.PI * 2;
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    const base = 0.98;
    const ancho = 0.16 + 0.12 * r(`${semilla}-sw${i}`);
    const largo = 0.18 + 0.16 * r(`${semilla}-sl${i}`);
    const p1 = [cx + Math.cos(a - ancho) * rx * base, cy + Math.sin(a - ancho) * ry * base];
    const p2 = [cx + Math.cos(a + ancho) * rx * base, cy + Math.sin(a + ancho) * ry * base];
    const punta = [cx + ux * rx * (base + largo), cy + uy * ry * (base + largo)];
    return { pts: [p1, punta, p2], i };
  });
  // Líneas de impacto: tramos radiales afuera del agujero
  const lineas = Array.from({ length: 36 }, (_, i) => {
    const a = ((i + r(`${semilla}-la${i}`)) / 36) * Math.PI * 2;
    const d0 = 1.15 + 0.15 * r(`${semilla}-l0${i}`);
    const d1 = d0 + 0.08 + 0.2 * r(`${semilla}-l1${i}`);
    return { a, d0, d1, w: 0.003 + 0.006 * r(`${semilla}-lw${i}`) };
  });
  return (
    <g transform={`rotate(${giro} ${cx} ${cy})`}>
      <defs>
        <radialGradient id={id} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#3a332c" />
          <stop offset="70%" stopColor="#1c1814" />
          <stop offset="100%" stopColor="#0d0b09" />
        </radialGradient>
      </defs>
      {lineas.map(({ a, d0, d1, w }, i) => (
        <line
          key={i}
          x1={cx + Math.cos(a) * rx * d0}
          y1={cy + Math.sin(a) * ry * d0}
          x2={cx + Math.cos(a) * rx * d1}
          y2={cy + Math.sin(a) * ry * d1}
          stroke={TINTA}
          strokeWidth={w * L}
          strokeLinecap="round"
        />
      ))}
      <polygon points={pts(fibras)} fill={BORDE_PAPEL} style={{ filter: `drop-shadow(0 ${0.006 * L}px ${0.01 * L}px rgba(0,0,0,0.3))` }} />
      <polygon points={pts(agujero)} fill={`url(#${id})`} />
      {solapas.map(({ pts: p, i }) => (
        <polygon
          key={i}
          points={p.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")}
          fill={i % 2 ? "#ece6d2" : "#e2dbc4"}
          stroke="#cfc7ad"
          strokeWidth={0.0015 * L}
          style={{ filter: `drop-shadow(${0.004 * L}px ${0.008 * L}px ${0.008 * L}px rgba(0,0,0,0.35))` }}
        />
      ))}
    </g>
  );
};
