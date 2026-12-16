// Las máquinas del video del petróleo, dibujadas en el código: las fotos libres de cigüeñas y equipos de perforación de
// la Argentina que hay en Wikimedia Commons son CC BY-SA, que licencias.ts no admite.
//
// Segunda versión (13 de diciembre de 2026): el autor dijo que las siluetas en tinta "no están buenas, tiene que estar
// más pro, elaborada". Ahora son ilustraciones planas de costado, con dos o tres tonos por pieza (luz de arriba a la
// izquierda), sombra de contacto en el piso y las piezas que hacen entender el movimiento: en la cigüeña, el motor, la
// correa, la caja reductora, los contrapesos que giran, la biela, el balancín, la cabeza de caballo, el cable y el
// vástago que sube y baja por el prensaestopas; en el equipo de perforación, el mástil que se iza, el aparejo que baja
// perforando y sube a buscar otro tiro, los tiros parados, la casilla y las piletas; en el petrolero, la cubierta con sus
// cañerías, el puente y la chimenea.
//
// Todas reciben `f`, el cuadro ya pasado a 12 poses por segundo (enPoses): ninguna se mueve de forma continua.
// `niebla` (0 a 1) mezcla los colores con el del cielo: lo lejano pierde contraste.
import React from "react";
import { Easing, interpolate, interpolateColors } from "remotion";
import { DATINA } from "../../estilo/datina";
import { PAPEL } from "../../estilo/papel";
import { TINTA } from "../natalidad40/piezas";

type P = [number, number];
const suma = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const resta = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const por = (a: P, k: number): P => [a[0] * k, a[1] * k];
const largo = (a: P) => Math.hypot(a[0], a[1]);
const grados = (r: number) => (r * 180) / Math.PI;

// Colores de las máquinas: acero gris azulado, el amarillo del sol para lo que se mueve y llama la atención (la cabeza
// de caballo, los contrapesos, la casilla) y el celeste fuerte de Datina para el mástil
const CIELO = "#cfd7dc";
const ACERO = {
  luz: "#75818c",
  base: "#525d68",
  sombra: "#3a434c",
  oscuro: "#272d33",
};
const AMARILLO = { luz: "#ffd25a", base: DATINA.sol, sombra: "#c58c00" };
const AZUL = { luz: "#5b9ad6", base: DATINA.celesteFuerte, sombra: "#1e5486" };
const HORMIGON = { luz: "#ddd6c6", base: "#b9b19f" };
const BRILLO = "#eef0f1";

const conNiebla = (k: number) => (c: string) =>
  k > 0 ? interpolateColors(k, [0, 1], [c, CIELO]) : c;

// El punto donde se cruzan dos circunferencias (centro y radio): el de más arriba (y menor)
const cruceArriba = (c0: P, r0: number, c1: P, r1: number): P => {
  const d = largo(resta(c1, c0));
  const a = (r0 * r0 - r1 * r1 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r0 * r0 - a * a));
  const u = por(resta(c1, c0), 1 / d);
  const m = suma(c0, por(u, a));
  const n: P = [-u[1], u[0]];
  const p1 = suma(m, por(n, h));
  const p2 = suma(m, por(n, -h));
  return p1[1] < p2[1] ? p1 : p2;
};

// La envolvente de dos círculos (la tapa de la correa): el cuadrilátero entre las dos tangentes de afuera
const envolvente = (c1: P, r1: number, c2: P, r2: number) => {
  const d = resta(c2, c1);
  const D = largo(d);
  const v = por(d, 1 / D);
  const q: P = [-v[1], v[0]];
  const cb = (r1 - r2) / D;
  const sb = Math.sqrt(Math.max(0, 1 - cb * cb));
  const n1 = suma(por(v, cb), por(q, sb));
  const n2 = suma(por(v, cb), por(q, -sb));
  const pts = [
    suma(c1, por(n1, r1)),
    suma(c2, por(n1, r2)),
    suma(c2, por(n2, r2)),
    suma(c1, por(n2, r1)),
  ];
  return pts.map((p) => p.map((x) => x.toFixed(4)).join(",")).join(" ");
};

// Lo que giró una máquina que arranca quieta y llega a su velocidad en `arranque` cuadros
const avanceConArranque = (f: number, arranque: number) =>
  arranque > 0 && f < arranque ? (f * f) / (2 * arranque) : f - arranque / 2;

// ─── La cigüeña ──────────────────────────────────────────────────────────────────────────────────────────────
// Aparato individual de bombeo de costado, mirando a la derecha. Unidades: `u` px. El piso en y = 0 y hacia arriba y
// negativo. Mide unos 2 u de ancho y 1,25 u de alto. (x, y) es el punto del piso debajo del eje del balancín.
// La mecánica es la de verdad: el contrapeso gira con la manivela, la biela tira de la cola del balancín (cruce de dos
// circunferencias), la cabeza de caballo es un arco con centro en el eje del balancín, así el cable cuelga siempre
// vertical, y el vástago sube y baja lo que el cable se enrolla en el arco.
const C: P = [0.35, -0.42]; // eje de la manivela, en la caja reductora
const B: P = [0.9, -0.95]; // eje del balancín, arriba del poste
const COLA = 0.55; // del eje del balancín a la cola
const FRENTE = 0.6; // del eje a donde empieza la cabeza
const MANIVELA = 0.14;
const BIELA = 0.53;
const R = 0.74; // radio de la cabeza de caballo
const ARCO = (22 * Math.PI) / 180; // media abertura de la cabeza
const COLGADO = 0.55; // largo del cable que cuelga con el balancín horizontal
const BOCA = B[0] + R; // el pozo, debajo de la cara de la cabeza

export const Ciguena: React.FC<{
  x: number;
  y: number;
  u: number;
  f: number;
  periodo?: number;
  fase?: number;
  niebla?: number;
  arranque?: number;
  sombra?: boolean;
}> = ({
  x,
  y,
  u,
  f,
  periodo = 84,
  fase = 0,
  niebla = 0,
  arranque = 0,
  sombra = true,
}) => {
  const t = conNiebla(niebla);
  const giro = fase + (2 * Math.PI * avanceConArranque(f, arranque)) / periodo;
  const perno: P = suma(C, [
    MANIVELA * Math.cos(giro),
    MANIVELA * Math.sin(giro),
  ]);
  const cola = cruceArriba(B, COLA, perno, BIELA);
  // inclinación del balancín: positiva cuando la cabeza baja
  const psi = Math.atan2(B[1] - cola[1], B[0] - cola[0]);
  // el cable: lo que se enrolla en el arco sube el vástago
  const yBarra = B[1] + COLGADO + R * psi;
  const prensa = -0.205; // arriba del prensaestopas
  const r1 = R + 0.008;
  const ataque: P = suma(B, [
    r1 * Math.cos(psi - ARCO),
    r1 * Math.sin(psi - ARCO),
  ]);
  // la cabeza de caballo en el sistema del balancín (el eje en el origen, x hacia el frente)
  const ext = (a: number, r: number): P => [r * Math.cos(a), r * Math.sin(a)];
  const s = (p: P) => `${p[0].toFixed(4)},${p[1].toFixed(4)}`;
  const [a1, a2] = [ext(-ARCO, R), ext(ARCO, R)];
  const [b1, b2] = [ext(-ARCO, R - 0.075), ext(ARCO, R - 0.075)];
  const cabeza = `M${s(a1)} A${R},${R} 0 0 1 ${s(a2)} L${s(b2)} Q${s([FRENTE - 0.06, 0.2])} ${s([FRENTE - 0.08, 0.045])} L${s([FRENTE - 0.08, -0.045])} Q${s([FRENTE - 0.06, -0.2])} ${s(b1)} Z`;
  const cara = `M${s(a1)} A${R},${R} 0 0 1 ${s(a2)}`;
  return (
    <g transform={`translate(${x - B[0] * u},${y}) scale(${u})`}>
      {sombra ? (
        <>
          <ellipse
            cx={0.9}
            cy={0.012}
            rx={1.08}
            ry={0.05}
            fill="#000"
            opacity={0.13}
          />
          <ellipse
            cx={0.9}
            cy={0.008}
            rx={0.82}
            ry={0.03}
            fill="#000"
            opacity={0.14}
          />
        </>
      ) : null}
      {/* la platea de hormigón */}
      <rect
        x={-0.12}
        y={-0.035}
        width={2.02}
        height={0.045}
        fill={t(HORMIGON.base)}
      />
      <rect
        x={-0.12}
        y={-0.035}
        width={2.02}
        height={0.011}
        fill={t(HORMIGON.luz)}
      />
      {/* la línea de conducción que sale del pozo y entra al piso */}
      <path
        d={`M${BOCA + 0.03},-0.095 H1.84 Q1.88,-0.095 1.88,-0.055 V-0.03`}
        fill="none"
        stroke={t(ACERO.sombra)}
        strokeWidth={0.03}
      />
      {/* el patín: una viga doble te */}
      <rect
        x={-0.02}
        y={-0.095}
        width={1.64}
        height={0.06}
        fill={t(ACERO.base)}
      />
      <rect
        x={-0.02}
        y={-0.095}
        width={1.64}
        height={0.011}
        fill={t(ACERO.luz)}
      />
      <rect
        x={-0.02}
        y={-0.046}
        width={1.64}
        height={0.011}
        fill={t(ACERO.sombra)}
      />
      {[0.12, 0.62, 0.88, 1.18, 1.46].map((xx) => (
        <rect
          key={xx}
          x={xx}
          y={-0.084}
          width={0.012}
          height={0.038}
          fill={t(ACERO.sombra)}
        />
      ))}
      {/* el motor, con sus aletas, y su caja de conexiones */}
      <rect
        x={-0.03}
        y={-0.25}
        width={0.22}
        height={0.155}
        rx={0.02}
        fill={t(ACERO.sombra)}
      />
      {[-0.225, -0.195, -0.165, -0.135].map((yy) => (
        <rect
          key={yy}
          x={-0.015}
          y={yy}
          width={0.19}
          height={0.012}
          fill={t(ACERO.base)}
        />
      ))}
      <rect
        x={0.02}
        y={-0.29}
        width={0.08}
        height={0.04}
        rx={0.008}
        fill={t(ACERO.base)}
      />
      {/* la base de la caja reductora */}
      <polygon
        points="0.2,-0.095 0.5,-0.095 0.46,-0.3 0.24,-0.3"
        fill={t(ACERO.base)}
      />
      <polygon
        points="0.35,-0.095 0.5,-0.095 0.46,-0.3 0.35,-0.3"
        fill={t(ACERO.sombra)}
      />
      {/* la tapa de la correa, del motor a la caja (gris: el amarillo queda para lo que se mueve) */}
      <polygon
        points={envolvente([0.08, -0.17], 0.065, [0.25, -0.41], 0.105)}
        fill={t(ACERO.luz)}
      />
      <circle cx={0.08} cy={-0.17} r={0.065} fill={t(ACERO.luz)} />
      <circle cx={0.25} cy={-0.41} r={0.105} fill={t(ACERO.luz)} />
      <circle
        cx={0.25}
        cy={-0.41}
        r={0.07}
        fill="none"
        stroke={t(ACERO.base)}
        strokeWidth={0.012}
      />
      <circle
        cx={0.08}
        cy={-0.17}
        r={0.03}
        fill="none"
        stroke={t(ACERO.base)}
        strokeWidth={0.012}
      />
      {/* la caja reductora */}
      <rect
        x={0.22}
        y={-0.53}
        width={0.27}
        height={0.24}
        rx={0.05}
        fill={t(ACERO.base)}
      />
      <rect
        x={0.22}
        y={-0.53}
        width={0.27}
        height={0.05}
        rx={0.025}
        fill={t(ACERO.luz)}
      />
      <rect
        x={0.38}
        y={-0.5}
        width={0.11}
        height={0.21}
        rx={0.04}
        fill={t(ACERO.sombra)}
      />
      {[0.26, 0.33, 0.4, 0.46].map((xx) => (
        <circle key={xx} cx={xx} cy={-0.315} r={0.008} fill={t(ACERO.oscuro)} />
      ))}
      {/* el poste en A: la pata de atrás, más oscura */}
      <polygon
        points={`0.6,-0.095 0.66,-0.095 ${B[0] + 0.01},${B[1] + 0.03} ${B[0] - 0.035},${B[1] + 0.03}`}
        fill={t(ACERO.sombra)}
      />
      {/* la manivela con su contrapeso, que gira */}
      <g transform={`translate(${C[0]},${C[1]}) rotate(${grados(giro)})`}>
        <path
          d="M-0.07,-0.035 L0.27,-0.03 Q0.29,0 0.27,0.03 L-0.07,0.035 Q-0.09,0 -0.07,-0.035 Z"
          fill={t(ACERO.oscuro)}
        />
        <path
          d="M0.12,-0.075 L0.29,-0.115 Q0.335,0 0.29,0.115 L0.12,0.075 Z"
          fill={t(AMARILLO.base)}
        />
        <path
          d="M0.12,-0.075 L0.29,-0.115 Q0.335,0 0.29,0.115 L0.12,0.075 Z"
          fill="none"
          stroke={t(AMARILLO.sombra)}
          strokeWidth={0.012}
          strokeLinejoin="round"
        />
        <line
          x1={0.2}
          y1={-0.085}
          x2={0.2}
          y2={0.085}
          stroke={t(AMARILLO.sombra)}
          strokeWidth={0.008}
        />
      </g>
      <circle cx={C[0]} cy={C[1]} r={0.05} fill={t(ACERO.luz)} />
      <circle cx={C[0]} cy={C[1]} r={0.022} fill={t(ACERO.oscuro)} />
      {/* la biela, del perno a la cola del balancín */}
      <line
        x1={perno[0]}
        y1={perno[1]}
        x2={cola[0]}
        y2={cola[1]}
        stroke={t(ACERO.sombra)}
        strokeWidth={0.04}
        strokeLinecap="round"
      />
      <line
        x1={perno[0]}
        y1={perno[1]}
        x2={cola[0]}
        y2={cola[1]}
        stroke={t(ACERO.luz)}
        strokeWidth={0.01}
        strokeLinecap="round"
      />
      <circle cx={perno[0]} cy={perno[1]} r={0.028} fill={t(ACERO.luz)} />
      <circle cx={perno[0]} cy={perno[1]} r={0.011} fill={t(ACERO.oscuro)} />
      {/* el poste en A: la pata de adelante y los travesaños */}
      <polygon
        points={`1.16,-0.095 1.22,-0.095 ${B[0] + 0.04},${B[1] + 0.03} ${B[0] - 0.005},${B[1] + 0.03}`}
        fill={t(ACERO.base)}
      />
      <polygon
        points={`1.16,-0.095 1.175,-0.095 ${B[0] + 0.004},${B[1] + 0.03} ${B[0] - 0.005},${B[1] + 0.03}`}
        fill={t(ACERO.luz)}
      />
      {[-0.32, -0.55, -0.75].map((yy) => {
        const k = (yy + 0.095) / (B[1] + 0.03 + 0.095);
        const x0 = 0.63 + (B[0] - 0.012 - 0.63) * k;
        const x1 = 1.19 + (B[0] + 0.018 - 1.19) * k;
        return (
          <rect
            key={yy}
            x={x0}
            y={yy - 0.012}
            width={x1 - x0}
            height={0.024}
            fill={t(ACERO.sombra)}
          />
        );
      })}
      {/* el balancín (viga doble te) con la cabeza de caballo, que se inclina sobre el eje */}
      <g transform={`translate(${B[0]},${B[1]}) rotate(${grados(psi)})`}>
        <rect
          x={-COLA - 0.04}
          y={-0.042}
          width={COLA + FRENTE + 0.02}
          height={0.084}
          fill={t(ACERO.base)}
        />
        <rect
          x={-COLA - 0.04}
          y={-0.042}
          width={COLA + FRENTE + 0.02}
          height={0.014}
          fill={t(ACERO.luz)}
        />
        <rect
          x={-COLA - 0.04}
          y={0.028}
          width={COLA + FRENTE + 0.02}
          height={0.014}
          fill={t(ACERO.sombra)}
        />
        {[-0.42, -0.28, -0.14, 0.14, 0.28, 0.42].map((xx) => (
          <rect
            key={xx}
            x={xx}
            y={-0.028}
            width={0.01}
            height={0.056}
            fill={t(ACERO.sombra)}
          />
        ))}
        {/* el igualador, en la cola, donde engancha la biela */}
        <rect
          x={-COLA - 0.045}
          y={0.02}
          width={0.09}
          height={0.06}
          rx={0.012}
          fill={t(ACERO.oscuro)}
        />
        <path d={cabeza} fill={t(AMARILLO.base)} />
        <path
          d={`M${s(b1)} L${s(a1)} A${R},${R} 0 0 1 ${s(ext(-ARCO / 3, R))} L${s(ext(-ARCO / 3, R - 0.075))} Z`}
          fill={t(AMARILLO.luz)}
        />
        {[-ARCO / 3, ARCO / 3].map((a) => (
          <line
            key={a}
            x1={FRENTE - 0.07}
            y1={0.55 * Math.tan(a)}
            x2={(R - 0.075) * Math.cos(a)}
            y2={(R - 0.075) * Math.sin(a)}
            stroke={t(AMARILLO.sombra)}
            strokeWidth={0.01}
          />
        ))}
        <path
          d={cara}
          fill="none"
          stroke={t(AMARILLO.sombra)}
          strokeWidth={0.018}
        />
      </g>
      {/* el cojinete del eje, arriba del poste */}
      <rect
        x={B[0] - 0.055}
        y={B[1] - 0.005}
        width={0.11}
        height={0.05}
        rx={0.01}
        fill={t(ACERO.oscuro)}
      />
      <circle cx={B[0]} cy={B[1]} r={0.032} fill={t(ACERO.luz)} />
      <circle cx={B[0]} cy={B[1]} r={0.013} fill={t(ACERO.oscuro)} />
      {/* el cable: se apoya en la cara de la cabeza y cuelga vertical hasta la barra */}
      <path
        d={`M${s(ataque)} A${r1},${r1} 0 0 1 ${s([B[0] + r1, B[1]])} L${s([BOCA + 0.008, yBarra])}`}
        fill="none"
        stroke={t(ACERO.oscuro)}
        strokeWidth={0.011}
      />
      <rect
        x={BOCA - 0.055}
        y={yBarra - 0.004}
        width={0.11}
        height={0.022}
        rx={0.005}
        fill={t(ACERO.oscuro)}
      />
      <rect
        x={BOCA - 0.012}
        y={yBarra - 0.04}
        width={0.024}
        height={0.036}
        fill={t(ACERO.sombra)}
      />
      {/* el vástago pulido, que entra y sale del prensaestopas */}
      <rect
        x={BOCA - 0.009}
        y={yBarra + 0.018}
        width={0.018}
        height={Math.max(0, prensa - yBarra - 0.018)}
        fill={t(BRILLO)}
      />
      <rect
        x={BOCA + 0.003}
        y={yBarra + 0.018}
        width={0.006}
        height={Math.max(0, prensa - yBarra - 0.018)}
        fill={t(ACERO.luz)}
      />
      {/* la boca del pozo: el prensaestopas, la te con su válvula y su manómetro, y la cabeza del pozo */}
      <rect
        x={BOCA - 0.028}
        y={prensa}
        width={0.056}
        height={0.09}
        rx={0.008}
        fill={t(ACERO.luz)}
      />
      <rect
        x={BOCA - 0.04}
        y={-0.125}
        width={0.08}
        height={0.06}
        fill={t(ACERO.base)}
      />
      <rect
        x={BOCA - 0.055}
        y={-0.07}
        width={0.11}
        height={0.04}
        fill={t(ACERO.sombra)}
      />
      <line
        x1={BOCA + 0.1}
        y1={-0.095}
        x2={BOCA + 0.1}
        y2={-0.15}
        stroke={t(ACERO.oscuro)}
        strokeWidth={0.01}
      />
      <ellipse
        cx={BOCA + 0.1}
        cy={-0.155}
        rx={0.035}
        ry={0.009}
        fill="none"
        stroke={t(AMARILLO.base)}
        strokeWidth={0.01}
      />
      <circle
        cx={BOCA - 0.06}
        cy={-0.105}
        r={0.017}
        fill={t(BRILLO)}
        stroke={t(ACERO.oscuro)}
        strokeWidth={0.006}
      />
    </g>
  );
};

// ─── El equipo de perforación ────────────────────────────────────────────────────────────────────────────────
// De costado: las piletas de lodo y la casa de motores a la izquierda, la subestructura con el piso de trabajo, la
// casilla del perforador, el mástil en celeste fuerte con su encuadre, el piso del enganchador y los tiros parados, la
// corona con su luz, el aparejo con el top drive y la columna que baja perforando, y la rampa y la planchada de caños a
// la derecha. Unidades: `u` px es el alto hasta la corona. El piso en y = 0. (x, y) es el centro del mástil en el piso.
// `izada` (0 a 1): el mástil gira sobre su pie desde acostado sobre la planchada hasta parado, como se iza de verdad.
export const Torre: React.FC<{
  x: number;
  y: number;
  u: number;
  f: number;
  izada?: number;
  niebla?: number;
  sombra?: boolean;
  periodo?: number;
}> = ({ x, y, u, f, izada = 1, niebla = 0, sombra = true, periodo = 96 }) => {
  const t = conNiebla(niebla);
  const piso = -0.15;
  const tope = -0.95;
  const patas = (lado: 1 | -1, k: number): P => [
    lado * (0.085 + (0.035 - 0.085) * k),
    piso + (tope - piso) * k,
  ];
  const niveles = Array.from({ length: 12 }, (_, i) => i / 11);
  // el aparejo: baja perforando (lento) y sube a buscar otro tiro (rápido)
  const fase = ((f % periodo) + periodo) % periodo;
  const baja = 0.78 * periodo;
  const k =
    fase < baja
      ? interpolate(fase, [0, baja], [0, 1], {
          easing: Easing.inOut(Easing.sin),
        })
      : interpolate(fase, [baja, periodo], [1, 0], {
          easing: Easing.inOut(Easing.quad),
        });
  const yAparejo = -0.84 + (-0.36 + 0.84) * (izada < 1 ? 0 : k);
  const luz = Math.floor(f / 15) % 2 === 0;
  const s = (p: P) => `${p[0].toFixed(4)},${p[1].toFixed(4)}`;
  const giro = 90 * (1 - izada);
  const bisagra: P = [0.085, piso];
  return (
    <g transform={`translate(${x},${y}) scale(${u})`}>
      {sombra ? (
        <>
          <ellipse
            cx={0}
            cy={0.006}
            rx={0.72}
            ry={0.028}
            fill="#000"
            opacity={0.12}
          />
          <ellipse
            cx={0}
            cy={0.004}
            rx={0.4}
            ry={0.016}
            fill="#000"
            opacity={0.14}
          />
        </>
      ) : null}
      {/* las piletas de lodo y la casa de motores con su escape */}
      <rect
        x={-0.62}
        y={-0.085}
        width={0.34}
        height={0.085}
        fill={t(ACERO.base)}
      />
      <rect
        x={-0.62}
        y={-0.085}
        width={0.34}
        height={0.012}
        fill={t(ACERO.luz)}
      />
      {[-0.55, -0.45, -0.35].map((xx) => (
        <rect
          key={xx}
          x={xx}
          y={-0.073}
          width={0.006}
          height={0.073}
          fill={t(ACERO.sombra)}
        />
      ))}
      <rect
        x={-0.6}
        y={-0.16}
        width={0.15}
        height={0.075}
        fill={t(ACERO.luz)}
      />
      <rect x={-0.6} y={-0.16} width={0.15} height={0.012} fill={t(BRILLO)} />
      <rect
        x={-0.48}
        y={-0.21}
        width={0.014}
        height={0.06}
        fill={t(ACERO.oscuro)}
      />
      {/* la subestructura: una caja de reticulado con cruces */}
      <g stroke={t(AZUL.sombra)} strokeWidth={0.014} fill="none">
        <rect
          x={-0.17}
          y={piso}
          width={0.34}
          height={-piso}
          fill={t(AZUL.sombra)}
          fillOpacity={0.35}
        />
        <path
          d={`M-0.17,0 L0,${piso} L0.17,0 M-0.17,${piso} L0,0 L0.17,${piso} M0,${piso} V0`}
        />
      </g>
      <rect
        x={-0.17}
        y={piso}
        width={0.012}
        height={-piso}
        fill={t(AZUL.base)}
      />
      <rect
        x={0.158}
        y={piso}
        width={0.012}
        height={-piso}
        fill={t(AZUL.base)}
      />
      {/* la rampa y la planchada con los caños */}
      <polygon
        points={`0.17,${piso} 0.2,${piso} 0.56,-0.045 0.52,-0.045`}
        fill={t(ACERO.base)}
      />
      <rect
        x={0.42}
        y={-0.05}
        width={0.4}
        height={0.05}
        fill={t(ACERO.sombra)}
      />
      <rect x={0.42} y={-0.05} width={0.4} height={0.01} fill={t(ACERO.base)} />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={0.46 + 0.02 * i}
          y={-0.072 - 0.011 * i}
          width={0.34 - 0.04 * i}
          height={0.011}
          rx={0.005}
          fill={t(i === 1 ? ACERO.luz : ACERO.base)}
        />
      ))}
      {/* la escalera al piso */}
      <line
        x1={-0.3}
        y1={0}
        x2={-0.17}
        y2={piso + 0.01}
        stroke={t(ACERO.oscuro)}
        strokeWidth={0.008}
      />
      {[0.2, 0.4, 0.6, 0.8].map((q) => (
        <line
          key={q}
          x1={-0.3 + 0.13 * q - 0.012}
          y1={(piso + 0.01) * q}
          x2={-0.3 + 0.13 * q + 0.012}
          y2={(piso + 0.01) * q}
          stroke={t(ACERO.oscuro)}
          strokeWidth={0.006}
        />
      ))}
      {/* el mástil, que gira sobre su pie: tiros parados, encuadre, patas, piso del enganchador, corona y aparejo */}
      <g transform={`rotate(${giro} ${bisagra[0]} ${bisagra[1]})`}>
        {[0.3, 0.33, 0.36, 0.39].map((q) => (
          <line
            key={q}
            x1={-0.06 + 0.012 * q}
            y1={piso}
            x2={-0.095 + 0.03 * q}
            y2={-0.63}
            stroke={t(ACERO.base)}
            strokeWidth={0.01}
          />
        ))}
        {niveles.slice(1).map((q, i) => {
          const [l0, l1] = [patas(-1, niveles[i]), patas(1, niveles[i])];
          const [m0, m1] = [patas(-1, q), patas(1, q)];
          return (
            <g key={q} stroke={t(AZUL.base)} strokeLinecap="round">
              <line
                x1={m0[0]}
                y1={m0[1]}
                x2={m1[0]}
                y2={m1[1]}
                strokeWidth={0.008}
              />
              <line
                x1={i % 2 ? l0[0] : l1[0]}
                y1={l0[1]}
                x2={i % 2 ? m1[0] : m0[0]}
                y2={m0[1]}
                strokeWidth={0.006}
              />
            </g>
          );
        })}
        <polygon
          points={`${s(patas(-1, 0))} ${s([patas(-1, 0)[0] + 0.022, piso])} ${s([patas(-1, 1)[0] + 0.016, tope])} ${s(patas(-1, 1))}`}
          fill={t(AZUL.luz)}
        />
        <polygon
          points={`${s(patas(1, 0))} ${s([patas(1, 0)[0] - 0.022, piso])} ${s([patas(1, 1)[0] - 0.016, tope])} ${s(patas(1, 1))}`}
          fill={t(AZUL.sombra)}
        />
        {/* el piso del enganchador */}
        <rect
          x={-0.15}
          y={-0.64}
          width={0.085}
          height={0.014}
          fill={t(ACERO.oscuro)}
        />
        <line
          x1={-0.15}
          y1={-0.64}
          x2={-0.15}
          y2={-0.675}
          stroke={t(AMARILLO.base)}
          strokeWidth={0.006}
        />
        <line
          x1={-0.15}
          y1={-0.675}
          x2={-0.07}
          y2={-0.675}
          stroke={t(AMARILLO.base)}
          strokeWidth={0.006}
        />
        {/* la corona con sus poleas, el caballete y la luz de balizamiento */}
        <rect
          x={-0.07}
          y={tope - 0.045}
          width={0.14}
          height={0.05}
          rx={0.008}
          fill={t(ACERO.oscuro)}
        />
        {[-0.035, 0, 0.035].map((xx) => (
          <circle
            key={xx}
            cx={xx}
            cy={tope - 0.02}
            r={0.013}
            fill={t(ACERO.luz)}
          />
        ))}
        <path
          d={`M-0.05,${tope - 0.045} L0,${tope - 0.1} L0.05,${tope - 0.045}`}
          fill="none"
          stroke={t(AZUL.base)}
          strokeWidth={0.008}
        />
        <circle
          cx={0}
          cy={tope - 0.105}
          r={0.012}
          fill={luz && izada >= 1 ? t(AMARILLO.luz) : t(ACERO.oscuro)}
        />
        {/* los cables, el aparejo amarillo, el top drive y la columna que entra al pozo */}
        <line
          x1={-0.012}
          y1={tope}
          x2={-0.012}
          y2={yAparejo}
          stroke={t(ACERO.oscuro)}
          strokeWidth={0.004}
        />
        <line
          x1={0.012}
          y1={tope}
          x2={0.012}
          y2={yAparejo}
          stroke={t(ACERO.oscuro)}
          strokeWidth={0.004}
        />
        <rect
          x={-0.03}
          y={yAparejo}
          width={0.06}
          height={0.055}
          rx={0.01}
          fill={t(AMARILLO.base)}
        />
        <rect
          x={-0.03}
          y={yAparejo}
          width={0.02}
          height={0.055}
          rx={0.008}
          fill={t(AMARILLO.luz)}
        />
        <rect
          x={-0.024}
          y={yAparejo + 0.055}
          width={0.048}
          height={0.07}
          rx={0.006}
          fill={t(ACERO.oscuro)}
        />
        <rect
          x={-0.006}
          y={yAparejo + 0.125}
          width={0.012}
          height={Math.max(0, piso - yAparejo - 0.125)}
          fill={t(ACERO.luz)}
        />
      </g>
      {/* el piso de trabajo y la casilla del perforador, adelante del pie del mástil */}
      <rect
        x={-0.21}
        y={piso - 0.012}
        width={0.43}
        height={0.016}
        fill={t(ACERO.oscuro)}
      />
      <rect
        x={-0.205}
        y={piso - 0.085}
        width={0.12}
        height={0.073}
        fill={t(AMARILLO.base)}
      />
      <rect
        x={-0.205}
        y={piso - 0.085}
        width={0.12}
        height={0.012}
        fill={t(AMARILLO.luz)}
      />
      <rect
        x={-0.19}
        y={piso - 0.065}
        width={0.045}
        height={0.025}
        fill={t(AZUL.sombra)}
      />
      <rect
        x={-0.13}
        y={piso - 0.068}
        width={0.03}
        height={0.054}
        fill={t(AMARILLO.sombra)}
      />
      {/* la baranda del piso */}
      <path
        d={`M-0.08,${piso - 0.012} V${piso - 0.05} H0.21 V${piso - 0.012}`}
        fill="none"
        stroke={t(AMARILLO.base)}
        strokeWidth={0.005}
      />
    </g>
  );
};

// ─── El barril ───────────────────────────────────────────────────────────────────────────────────────────────

// Un barril visto de frente: un rectángulo de esquinas redondeadas (para recortar el relleno) y sus aros
export const barril = (x: number, y: number, ancho: number, alto: number) => {
  const r = 0.16 * ancho;
  return `M${x + r},${y} H${x + ancho - r} Q${x + ancho},${y} ${x + ancho},${y + r} V${y + alto - r} Q${x + ancho},${y + alto} ${x + ancho - r},${y + alto} H${x + r} Q${x},${y + alto} ${x},${y + alto - r} V${y + r} Q${x},${y} ${x + r},${y} Z`;
};
// Los dos aros y el borde de arriba, en el color del papel, sobre el relleno
export const Aros: React.FC<{
  x: number;
  y: number;
  ancho: number;
  alto: number;
  color?: string;
  grueso: number;
}> = ({ x, y, ancho, alto, color = PAPEL, grueso }) => (
  <g stroke={color} strokeWidth={grueso} fill="none">
    <line x1={x} y1={y + alto / 3} x2={x + ancho} y2={y + alto / 3} />
    <line
      x1={x}
      y1={y + (2 * alto) / 3}
      x2={x + ancho}
      y2={y + (2 * alto) / 3}
    />
    <line
      x1={x + 0.25 * ancho}
      y1={y + 0.1 * alto}
      x2={x + 0.75 * ancho}
      y2={y + 0.1 * alto}
      strokeLinecap="round"
    />
  </g>
);

// ─── El petrolero ────────────────────────────────────────────────────────────────────────────────────────────
// Visto desde arriba, con la proa hacia +x: el casco oscuro con su sombra en el agua, la cubierta, las cañerías
// amarillas y el múltiple de carga en el medio, las tapas de los tanques, el castillo de proa y, a popa, el puente
// blanco con sus alerones, la chimenea celeste y el bote salvavidas. `rumbo` en radianes (0 = hacia la derecha).
export const Barco: React.FC<{
  x: number;
  y: number;
  eslora: number;
  rumbo: number;
}> = ({ x, y, eslora, rumbo }) => {
  const l = eslora;
  const m = 0.085 * l; // media manga
  const casco = `M${-0.5 * l},${-m} L${0.3 * l},${-m} Q${0.47 * l},${-m} ${0.52 * l},0 Q${0.47 * l},${m} ${0.3 * l},${m} L${-0.5 * l},${m} Q${-0.535 * l},0 ${-0.5 * l},${-m} Z`;
  const i = 0.013 * l;
  const cubierta = `M${-0.49 * l},${-m + i} L${0.3 * l},${-m + i} Q${0.455 * l},${-m + i} ${0.5 * l},0 Q${0.455 * l},${m - i} ${0.3 * l},${m - i} L${-0.49 * l},${m - i} Q${-0.52 * l},0 ${-0.49 * l},${-m + i} Z`;
  const r = grados(rumbo);
  // la sombra cae siempre abajo a la derecha de la pantalla, gire como gire el barco
  const [sx, sy] = [0.014 * l, 0.02 * l];
  return (
    <g>
      <g transform={`translate(${x + sx},${y + sy}) rotate(${r})`}>
        <path d={casco} fill="#000" opacity={0.2} />
      </g>
      <g transform={`translate(${x},${y}) rotate(${r})`}>
        <path d={casco} fill={TINTA} />
        <path d={cubierta} fill={ACERO.base} />
        <path
          d={`M${0.36 * l},${-m + i} Q${0.455 * l},${-m + i} ${0.5 * l},0 Q${0.455 * l},${m - i} ${0.36 * l},${m - i} Z`}
          fill={ACERO.luz}
        />
        {/* la pasarela del medio y las cañerías */}
        <rect
          x={-0.28 * l}
          y={-0.004 * l}
          width={0.62 * l}
          height={0.008 * l}
          fill={ACERO.sombra}
        />
        {[-0.022, 0.022].map((yy) => (
          <rect
            key={yy}
            x={-0.28 * l}
            y={(yy - 0.003) * l}
            width={0.6 * l}
            height={0.006 * l}
            fill={AMARILLO.base}
          />
        ))}
        {/* el múltiple de carga, de banda a banda, y sus grúas */}
        {[0, 0.025].map((xx) => (
          <rect
            key={xx}
            x={(xx - 0.004) * l}
            y={-m + i}
            width={0.008 * l}
            height={2 * (m - i)}
            fill={AMARILLO.base}
          />
        ))}
        <circle cx={0.012 * l} cy={-0.055 * l} r={0.008 * l} fill={BRILLO} />
        <circle cx={0.012 * l} cy={0.055 * l} r={0.008 * l} fill={BRILLO} />
        {/* las tapas de los tanques */}
        {[-0.22, -0.14, -0.06, 0.08, 0.16, 0.24, 0.32].map((xx) => (
          <g key={xx}>
            <circle
              cx={xx * l}
              cy={-0.046 * l}
              r={0.007 * l}
              fill={ACERO.oscuro}
            />
            <circle
              cx={xx * l}
              cy={0.046 * l}
              r={0.007 * l}
              fill={ACERO.oscuro}
            />
          </g>
        ))}
        {/* a popa: el puente con su sombra, sus alerones, la chimenea y el bote salvavidas */}
        <rect
          x={-0.42 * l}
          y={-0.058 * l}
          width={0.12 * l}
          height={0.14 * l}
          fill="#000"
          opacity={0.25}
        />
        <rect
          x={-0.43 * l}
          y={-0.07 * l}
          width={0.12 * l}
          height={0.14 * l}
          rx={0.006 * l}
          fill={PAPEL}
        />
        <rect
          x={-0.325 * l}
          y={-0.09 * l}
          width={0.022 * l}
          height={0.18 * l}
          fill={PAPEL}
        />
        <rect
          x={-0.33 * l}
          y={-0.07 * l}
          width={0.008 * l}
          height={0.14 * l}
          fill={ACERO.luz}
        />
        <rect
          x={-0.415 * l}
          y={-0.028 * l}
          width={0.045 * l}
          height={0.056 * l}
          rx={0.012 * l}
          fill={AZUL.base}
        />
        <rect
          x={-0.415 * l}
          y={-0.012 * l}
          width={0.045 * l}
          height={0.024 * l}
          fill={TINTA}
        />
        <rect
          x={-0.475 * l}
          y={0.045 * l}
          width={0.045 * l}
          height={0.03 * l}
          rx={0.012 * l}
          fill={AMARILLO.base}
        />
      </g>
    </g>
  );
};
