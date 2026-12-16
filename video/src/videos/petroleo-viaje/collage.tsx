// Las máquinas del video del petróleo en collage (pedido del autor del 14 de diciembre de 2026: "en formato bricolaje o
// collage con textura de imágenes reales que pueden ser antiguas", con dos referencias de animación en papel recortado).
// Cada máquina es un recorte de una foto de dominio público (src/estilo/licencias.ts), en una sola tinta con grano y
// con su borde de papel: lo prepara scripts/preparar-collage-petroleo.py, que escribe las medidas en collage.json (en
// px de cada hoja). Acá solo se mueven los recortes, como títeres de papel: a 12 poses por segundo (`f` ya viene con
// enPoses), con un temblor de papel con semilla, pegados de golpe al entrar y con su sombra sobre el fondo.
//
// La v2 dibujada (maquinas.tsx) queda para lo que sigue dibujado (los barriles) y como respaldo.
import React from "react";
import { random, staticFile, useVideoConfig } from "remotion";
import { IMAGENES } from "../../estilo/licencias";
import medidas from "./collage.json";

type P = [number, number];
type Caja = [number, number, number, number];

const CIG = medidas.ciguena;
const TOR = medidas.torre;
const BAR = medidas.barco;

const rotar = (p: P, centro: P, a: number): P => {
  const [dx, dy] = [p[0] - centro[0], p[1] - centro[1]];
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return [centro[0] + c * dx - s * dy, centro[1] + s * dx + c * dy];
};
const distancia = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const grados = (a: number) => (a * 180) / Math.PI;
const puntos = (ps: number[][]) => ps.map((p) => p.join(",")).join(" ");

// La tinta y el borde de papel de los recortes (los mismos de preparar-collage-petroleo.py)
const TINTA_PAPEL = "rgb(30,26,23)";
const BORDE_PAPEL = "rgb(250,247,238)";

// El temblor del papel movido a mano: cambia 6 veces por segundo (cada dos poses). `px` en las unidades del recorte.
const temblor = (
  clave: string,
  f: number,
  fps: number,
  px: number,
  gr: number,
  centro: P,
) => {
  const n = Math.floor((f * 6) / fps);
  const dx = (random(`${clave}-x-${n}`) - 0.5) * 2 * px;
  const dy = (random(`${clave}-y-${n}`) - 0.5) * 2 * px;
  const r = (random(`${clave}-r-${n}`) - 0.5) * 2 * gr;
  return `translate(${dx} ${dy}) rotate(${r} ${centro[0]} ${centro[1]})`;
};

// Pegado de golpe: por pose desde que entra, [corrimiento hacia arriba (fracción del alto), giro en grados, escala].
// Llega torcido y un poco grande, se pasa apenas y se asienta: cuatro poses, un tercio de segundo.
const PEGADO: [number, number, number][] = [
  [-0.1, -5, 1.07],
  [-0.025, -1.4, 1.02],
  [0.006, 0.5, 0.996],
  [0, 0, 1],
];
const pegado = (f: number, entra: number, fps: number) => {
  const k = Math.floor(((f - entra) * 12) / fps);
  if (k < 0) return null;
  return PEGADO[Math.min(k, PEGADO.length - 1)];
};

// Un pedazo de la hoja de piezas (x, y, ancho, alto en la hoja) puesto en (x, y)
const Pedazo: React.FC<{ href: string; hoja: number[]; caja: Caja | number[]; en: P | number[] }> = ({
  href,
  hoja,
  caja,
  en,
}) => (
  <svg
    x={en[0]}
    y={en[1]}
    width={caja[2]}
    height={caja[3]}
    viewBox={caja.join(" ")}
    overflow="hidden"
  >
    <image href={href} width={hoja[0]} height={hoja[1]} />
  </svg>
);

const Sombra: React.FC<{ id: string; dx: number; dy: number; desenfoque: number }> = ({
  id,
  dx,
  dy,
  desenfoque,
}) => (
  <filter id={id} x="-15%" y="-15%" width="135%" height="140%">
    <feDropShadow
      dx={dx}
      dy={dy}
      stdDeviation={desenfoque}
      floodColor="#000"
      floodOpacity={0.38}
    />
  </filter>
);

// Avance del giro: arranca quieta y llega a su velocidad en `arranque` cuadros (como la cigüeña dibujada)
const avanceConArranque = (f: number, arranque: number) =>
  arranque > 0 && f < arranque ? (f * f) / (2 * arranque) : f - arranque / 2;

// ─── La cigüeña de Electra, Texas (Carol M. Highsmith, 2014) ──────────────────────────────────────────────────────
// Cuatro piezas: la máquina quieta (base, poste, caja de engranajes, motor), el balancín con la cabeza (gira alrededor
// del eje de la silla), la biela (de la cola del balancín a la manivela) y el puente del cable (sube y baja con la
// cabeza). La manivela queda detrás de la caja: su muñequilla da vueltas en un círculo de MANIVELA px y la biela, de
// largo fijo, tira de la cola (el ángulo del balancín sale de buscar dónde la biela cierra). El cable y el vástago se
// dibujan: dos cables de la cabeza al puente y el vástago del puente al pozo.
const MANIVELA = 50; // px de la hoja: el balancín sube y baja unos 6 grados
const LARGO_BIELA = distancia(CIG.cola as P, CIG.munequilla as P);
const CENTRO_MANIVELA: P = [CIG.munequilla[0] + MANIVELA, CIG.munequilla[1]];

const anguloBalancin = (muneca: P) => {
  // la distancia de la cola a la muñequilla crece con el ángulo: bisección
  const g = (psi: number) =>
    distancia(rotar(CIG.cola as P, CIG.eje as P, psi), muneca) - LARGO_BIELA;
  let [lo, hi] = [-0.45, 0.45];
  for (let i = 0; i < 40; i++) {
    const medio = (lo + hi) / 2;
    if (g(medio) > 0) hi = medio;
    else lo = medio;
  }
  return (lo + hi) / 2;
};

export const CiguenaCollage: React.FC<{
  id: string;
  x: number; // el medio de la base, en la pantalla
  y: number; // el piso, en la pantalla
  ancho: number; // ancho de la máquina en la pantalla
  f: number;
  periodo?: number;
  fase?: number;
  arranque?: number;
  entra?: number;
}> = ({ id, x, y, ancho, f, periodo = 84, fase = 0, arranque = 0, entra = 0 }) => {
  const { fps } = useVideoConfig();
  const lugar = pegado(f, entra, fps);
  if (!lugar) return null;
  const href = staticFile(`imagenes/${IMAGENES["collage-ciguena-texas"].archivo}`);
  const [mw, mh] = [CIG.maquina[2], CIG.maquina[3]];
  const esc = ancho / mw;
  const ancla: P = [mw / 2, CIG.piso];
  const giro = fase + (2 * Math.PI * avanceConArranque(f, arranque)) / periodo;
  const muneca: P = [
    CENTRO_MANIVELA[0] + MANIVELA * Math.cos(Math.PI + giro),
    CENTRO_MANIVELA[1] + MANIVELA * Math.sin(Math.PI + giro),
  ];
  const psi = anguloBalancin(muneca);
  const cola = rotar(CIG.cola as P, CIG.eje as P, psi);
  const cabeza = rotar(CIG.cabeza as P, CIG.eje as P, psi);
  const sube = cabeza[1] - CIG.cabeza[1];
  const a0 = Math.atan2(CIG.cola[1] - CIG.munequilla[1], CIG.cola[0] - CIG.munequilla[0]);
  const a1 = Math.atan2(cola[1] - muneca[1], cola[0] - muneca[0]);
  const [dy, giroPegado, escPegado] = lugar;
  const puenteY = CIG.puenteY + sube;
  return (
    <g
      transform={`translate(${x} ${y + dy * mh * esc}) rotate(${giroPegado}) scale(${esc * escPegado}) translate(${-ancla[0]} ${-ancla[1]})`}
    >
      <defs>
        <clipPath id={`${id}-balancin`}>
          <polygon points={puntos(CIG.balancin)} />
        </clipPath>
        <mask id={`${id}-base`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={mw + 40} height={mh + 40}>
          <rect x={-20} y={-20} width={mw + 40} height={mh + 40} fill="#fff" />
          <polygon points={puntos(CIG.balancin)} fill="#000" />
        </mask>
        <Sombra id={`${id}-sombra`} dx={9} dy={12} desenfoque={6} />
      </defs>
      <g
        filter={`url(#${id}-sombra)`}
        transform={temblor(id, f, fps, 1.2, 0.25, ancla)}
      >
        {/* el vástago y los cables, detrás del puente */}
        <line
          x1={CIG.pozo[0]}
          y1={puenteY - 4}
          x2={CIG.pozo[0]}
          y2={CIG.pozo[1]}
          stroke={BORDE_PAPEL}
          strokeWidth={9}
        />
        {CIG.cables.map((cx) => (
          <line
            key={cx}
            x1={cx}
            y1={cabeza[1] - 6}
            x2={cx}
            y2={puenteY + 6}
            stroke={BORDE_PAPEL}
            strokeWidth={8}
          />
        ))}
        <line
          x1={CIG.pozo[0]}
          y1={puenteY - 4}
          x2={CIG.pozo[0]}
          y2={CIG.pozo[1]}
          stroke={TINTA_PAPEL}
          strokeWidth={4}
        />
        {CIG.cables.map((cx) => (
          <line
            key={cx}
            x1={cx}
            y1={cabeza[1] - 6}
            x2={cx}
            y2={puenteY + 6}
            stroke={TINTA_PAPEL}
            strokeWidth={2.8}
          />
        ))}
        <g mask={`url(#${id}-base)`}>
          <Pedazo href={href} hoja={CIG.hoja} caja={CIG.maquina} en={[0, 0]} />
        </g>
        <g transform={`rotate(${grados(psi)} ${CIG.eje[0]} ${CIG.eje[1]})`}>
          <g clipPath={`url(#${id}-balancin)`}>
            <Pedazo href={href} hoja={CIG.hoja} caja={CIG.maquina} en={[0, 0]} />
          </g>
        </g>
        <g
          transform={`translate(${muneca[0]} ${muneca[1]}) rotate(${grados(a1 - a0)}) translate(${-CIG.munequilla[0]} ${-CIG.munequilla[1]})`}
        >
          <Pedazo href={href} hoja={CIG.hoja} caja={CIG.biela.hoja} en={CIG.biela.lugar} />
        </g>
        <g transform={`translate(0 ${sube})`}>
          <Pedazo href={href} hoja={CIG.hoja} caja={CIG.puente.hoja} en={CIG.puente.lugar} />
        </g>
      </g>
    </g>
  );
};

// ─── La torre del primer pozo de Comodoro Rivadavia (Archivo General de la Nación, 1907) ─────────────────────────
// Se despliega desde la barda como una tarjeta que se abre: cinco poses de alto creciente, con un poco de más en la
// cuarta. Después queda con el temblor del papel.
const DESPLIEGUE = [0.18, 0.5, 0.86, 1.05, 1];

export const TorreCollage: React.FC<{
  id: string;
  x: number; // el pie de la torre, en la pantalla
  y: number;
  alto: number; // alto de la hoja en la pantalla
  f: number;
  entra?: number;
}> = ({ id, x, y, alto, f, entra = 0 }) => {
  const { fps } = useVideoConfig();
  const k = Math.floor(((f - entra) * 12) / fps);
  if (k < 0) return null;
  const sy = DESPLIEGUE[Math.min(k, DESPLIEGUE.length - 1)];
  const href = staticFile(`imagenes/${IMAGENES["collage-torre-comodoro-1907"].archivo}`);
  const esc = alto / TOR.hoja[1];
  const pie = TOR.pie as P;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${esc} ${esc * sy}) translate(${-pie[0]} ${-pie[1]})`}
    >
      <defs>
        <Sombra id={`${id}-sombra`} dx={8} dy={8} desenfoque={5} />
      </defs>
      <g filter={`url(#${id}-sombra)`} transform={temblor(id, f, fps, 1.2, 0.3, pie)}>
        <image href={href} width={TOR.hoja[0]} height={TOR.hoja[1]} />
      </g>
    </g>
  );
};

// ─── El petrolero Standard Arrow (1916-1917, dominio público) ──────────────────────────────────────────────────────
// De perfil y derecho, como un barquito de papel sobre el mapa: no gira con el rumbo. `lado` lo da vuelta (1 mira a la
// derecha, -1 a la izquierda, y lo de en medio es la vuelta de la tarjeta, que la calcula la escena). Se mece despacio
// (un vaivén de 1,5 s) con el temblor del papel encima. `x`, `y`: el medio de la línea de flotación en la pantalla.
export const BarcoCollage: React.FC<{
  id: string;
  x: number;
  y: number;
  ancho: number; // de la popa a la proa, en la pantalla
  f: number;
  lado: number;
}> = ({ id, x, y, ancho, f, lado }) => {
  const { fps } = useVideoConfig();
  const href = staticFile(`imagenes/${IMAGENES["collage-barco-standard-arrow"].archivo}`);
  const esc = ancho / (BAR.proa[0] - BAR.popa[0]);
  const ancla: P = [(BAR.popa[0] + BAR.proa[0]) / 2, BAR.popa[1]];
  const vaiven = 1.4 * Math.sin((2 * Math.PI * f) / (1.5 * fps));
  const sube = 3 * Math.sin((2 * Math.PI * f) / (1.5 * fps) + 1.2);
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${vaiven}) scale(${esc * lado} ${esc}) translate(${-ancla[0]} ${-ancla[1] + sube})`}
    >
      <defs>
        <Sombra id={`${id}-sombra`} dx={7 * Math.sign(lado || 1)} dy={10} desenfoque={6} />
      </defs>
      <g filter={`url(#${id}-sombra)`} transform={temblor(id, f, fps, 1.5, 0.3, ancla)}>
        <image href={href} width={BAR.hoja[0]} height={BAR.hoja[1]} />
      </g>
    </g>
  );
};

// ─── Papel rasgado ─────────────────────────────────────────────────────────────────────────────────────────────
// Un rectángulo con los bordes de arriba y de abajo rasgados a mano (con semilla) y los costados cortados casi derechos.
// Con `children`, lo de adentro se ve por el recorte (una foto). Sin `children`, se pinta de `relleno` (un papel de
// color liso). Alrededor, un margen de papel blanco que asoma desparejo y la sombra sobre el fondo.
const rasgado = (clave: string, x0: number, y0: number, x1: number, y1: number, amp: number, paso: number) => {
  const p: P[] = [];
  const tramo = (n: number) => Math.max(2, Math.round(n / paso));
  const nx = tramo(x1 - x0);
  const ny = tramo(y1 - y0);
  const azar = (k: string) => random(`${clave}-${k}`) - 0.5;
  // arriba y abajo rasgados: un vaivén chico en cada paso y, cada tanto, un mordisco más grande
  // el filo sigue una onda lenta (las fibras del papel) más un vaivén fino en cada paso
  const onda = (k: string, i: number) =>
    0.9 * Math.sin(i * 0.21 + 6 * random(`${clave}-f${k}`)) + 0.5 * Math.sin(i * 0.07 + 6 * random(`${clave}-g${k}`));
  const filo = (k: string, i: number) => amp * (0.55 * onda(k, i) + 0.45 * azar(`${k}${i}`));
  for (let i = 0; i <= nx; i++) p.push([x0 + ((x1 - x0) * i) / nx, y0 + filo("a", i)]);
  for (let i = 1; i < ny; i++) p.push([x1 + 0.2 * amp * azar(`d${i}`), y0 + ((y1 - y0) * i) / ny]);
  for (let i = nx; i >= 0; i--) p.push([x0 + ((x1 - x0) * i) / nx, y1 + filo("b", i)]);
  for (let i = ny - 1; i > 0; i--) p.push([x0 + 0.2 * amp * azar(`i${i}`), y0 + ((y1 - y0) * i) / ny]);
  return puntos(p);
};

export const PapelRasgado: React.FC<{
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  giro?: number; // grados
  margen?: number; // px del papel blanco que asoma
  relleno?: string;
  children?: React.ReactNode;
}> = ({ id, x0, y0, x1, y1, giro = 0, margen = 10, relleno, children }) => {
  const amp = 9;
  const paso = 6;
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
  return (
    <g transform={`rotate(${giro} ${cx} ${cy})`}>
      <defs>
        <clipPath id={`${id}-recorte`}>
          <polygon points={rasgado(`${id}-in`, x0, y0, x1, y1, amp, paso)} />
        </clipPath>
        <Sombra id={`${id}-sombra`} dx={6} dy={9} desenfoque={7} />
      </defs>
      {margen > 0 ? (
        <polygon
          points={rasgado(`${id}-out`, x0 - 0.4 * margen, y0 - margen, x1 + 0.4 * margen, y1 + margen, amp, paso)}
          fill={BORDE_PAPEL}
          filter={`url(#${id}-sombra)`}
        />
      ) : null}
      <g clipPath={`url(#${id}-recorte)`}>
        {children ?? <rect x={x0 - amp * 2} y={y0 - amp * 2} width={x1 - x0 + amp * 4} height={y1 - y0 + amp * 4} fill={relleno} />}
      </g>
    </g>
  );
};

// Una trama de puntos de imprenta, en un parche (como las retículas de las referencias del autor)
export const Puntos: React.FC<{ id: string; x: number; y: number; ancho: number; alto: number; paso: number; color: string }> = ({
  id,
  x,
  y,
  ancho,
  alto,
  paso,
  color,
}) => (
  <>
    <defs>
      <pattern id={id} x={x} y={y} width={paso} height={paso} patternUnits="userSpaceOnUse">
        <circle cx={paso / 2} cy={paso / 2} r={paso * 0.2} fill={color} />
      </pattern>
    </defs>
    <rect x={x} y={y} width={ancho} height={alto} fill={`url(#${id})`} />
  </>
);
