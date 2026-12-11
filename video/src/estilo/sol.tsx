// El Sol de Mayo de la portada del sitio (scripts/plantilla.html, datina.css y datina.js, "Sol de Mayo"), rehecho
// con el cuadro en vez de animaciones de CSS: 16 rayos rectos y 16 flamígeros que giran, las flamas que laten,
// la ráfaga de líneas finas, el pestañeo y la boca. Coordenadas en el viewBox del sitio (-100 a 100).
import React from "react";

export const SOL = { relleno: "#f6b40e", borde: "#85340a" };

const pt = ([x, y]: [number, number]) => `${x.toFixed(2)},${y.toFixed(2)}`;
const RECTO = "M-4.4,-27 L0,-95 L4.4,-27 Z";
const FLAMA = (() => {
  const izq: [number, number][] = [];
  const der: [number, number][] = [];
  for (let k = 0; k <= 30; k++) {
    const t = k / 30;
    const yy = -(27 + t * 60);
    const c = 5.4 * Math.sin(t * Math.PI * 2.4) * (0.3 + 0.7 * t);
    const hw = 4.3 * Math.pow(1 - t, 0.9) + 0.2;
    izq.push([c - hw, yy]);
    der.push([c + hw, yy]);
  }
  return "M" + izq.map(pt).join("L") + "L" + der.reverse().map(pt).join("L") + "Z";
})();
// Ráfaga: 144 líneas con largos irregulares pero fijos, como en el sitio.
const RAFAGA = Array.from({ length: 144 }, (_, i) => {
  const a = (i * 2.5 * Math.PI) / 180;
  const largo = 104 + 22 * Math.abs((Math.sin(i * 12.9898) * 1.7) % 1);
  return [Math.cos(a) * 36, Math.sin(a) * 36, Math.cos(a) * largo, Math.sin(a) * largo];
});

// Pestañeo del sitio: ciclo de 6,4 s que empieza a los 1,6 s, a veces doble.
const pestaneo = (t: number) => {
  if (t < 1.6) return 1;
  const fase = (((t - 1.6) % 6.4) + 6.4) % 6.4 / 6.4;
  const cerrados = [0.45, 0.918, 0.953];
  for (const c of cerrados) {
    const d = Math.abs(fase - c);
    if (d < 0.02) return 0.08 + (1 - 0.08) * (d / 0.02);
  }
  return 1;
};

export type PropsSol = {
  t: number; // segundos (ya cuantizados si se quiere el aspecto a saltos)
  tamano: number; // px del lado del viewBox de 200 unidades
  cara?: boolean;
  rafaga?: string | null; // color de la ráfaga, o null para no dibujarla
  caraEscala?: number; // 0 a 1: la cara "nace" desde 0,55
  caraOpacidad?: number;
  guino?: number; // 0 a 1: cierra el ojo derecho del sol (a la izquierda de quien mira)
  sonrisa?: number; // 0 a 1: la boca se abre en una sonrisa
  giroExtra?: number; // grados que se suman al giro de los rayos
  inclinacion?: number; // grados de toda la cara
  discoOpacidad?: number; // 0 deja el disco hueco (solo su borde): sirve para el cierre en iris
  bordeDisco?: number; // grosor del borde del disco, en unidades del sol
  style?: React.CSSProperties;
};

export const SolDeMayo: React.FC<PropsSol> = ({
  t,
  tamano,
  cara = true,
  rafaga = null,
  caraEscala = 1,
  caraOpacidad = 1,
  guino = 0,
  sonrisa = 0,
  giroExtra = 0,
  inclinacion = 0,
  discoOpacidad = 1,
  bordeDisco = 0.9,
  style,
}) => {
  const giro = (t * 360) / 90 + giroExtra; // una vuelta cada 90 s
  const giroRafaga = -(t * 360) / 240;
  const ojo = pestaneo(t);
  const ojoGuino = Math.min(ojo, 1 - 0.92 * guino);
  // boca: va y vuelve en 4,2 s, como "hablar" del sitio
  const b = 0.5 - 0.5 * Math.cos((Math.PI * t) / 4.2);
  const bocaX = 1 + 0.04 * b + 0.08 * sonrisa;
  const bocaY = 1 - 0.14 * b + 0.25 * sonrisa;
  const escalaCara = 0.55 + 0.45 * caraEscala;
  return (
    <svg viewBox="-100 -100 200 200" width={tamano} height={tamano} style={{ overflow: "visible", ...style }}>
      {rafaga ? (
        <g transform={`rotate(${giroRafaga})`} opacity={0.55}>
          {RAFAGA.map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={rafaga} strokeWidth={0.32} strokeLinecap="round" />
          ))}
        </g>
      ) : null}
      <g transform={`rotate(${giro})`}>
        {Array.from({ length: 32 }, (_, i) => {
          const flama = i % 2 === 1;
          // latido de las flamas: entre 0,95 y 1,05, ida y vuelta en 6,8 s, cada una desfasada
          const s = flama ? 1 - 0.05 * Math.cos((2 * Math.PI * (t + 0.21 * i)) / 6.8) : 1;
          return (
            <g key={i} transform={`rotate(${i * 11.25}) scale(${s})`}>
              <path d={flama ? FLAMA : RECTO} fill={SOL.relleno} stroke={SOL.borde} strokeWidth={0.7} strokeLinejoin="round" />
            </g>
          );
        })}
      </g>
      <circle r={30} fill={SOL.relleno} fillOpacity={discoOpacidad} stroke={SOL.borde} strokeWidth={bordeDisco} />
      {cara ? (
        <g transform={`rotate(${inclinacion}) scale(${escalaCara})`} opacity={caraOpacidad}>
          <path
            d="M-17,-9 Q-10.5,-15.5 -3.5,-10 M17,-9 Q10.5,-15.5 3.5,-10"
            fill="none"
            stroke={SOL.borde}
            strokeWidth={1.15}
            strokeLinecap="round"
          />
          {[
            { lado: -1, cierre: ojo },
            { lado: 1, cierre: ojoGuino },
          ].map(({ lado, cierre }) => (
            <g key={lado} transform={`translate(${10.5 * lado} -4.2) scale(1 ${cierre}) translate(${-10.5 * lado} 4.2)`}>
              <path
                d={lado < 0 ? "M-16,-4 Q-10.5,-8.5 -5,-4 Q-10.5,-1 -16,-4 Z" : "M16,-4 Q10.5,-8.5 5,-4 Q10.5,-1 16,-4 Z"}
                fill="none"
                stroke={SOL.borde}
                strokeWidth={1.15}
                strokeLinejoin="round"
              />
              <circle cx={10.5 * lado} cy={-4.2} r={1.8} fill={SOL.borde} />
            </g>
          ))}
          <path d="M-1.5,-9 Q-3.5,2 -1,6 Q1.5,8 4,5.5" fill="none" stroke={SOL.borde} strokeWidth={1.15} strokeLinecap="round" />
          <g transform={`translate(0 13) scale(${bocaX} ${bocaY}) translate(0 -13)`}>
            <path
              d="M-8,14 Q-3,11.5 0,13 Q3,11.5 8,14 M-6.5,14.8 Q0,19.5 6.5,14.8"
              fill="none"
              stroke={SOL.borde}
              strokeWidth={1.15}
              strokeLinecap="round"
            />
          </g>
        </g>
      ) : null}
    </svg>
  );
};
