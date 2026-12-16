// Las piezas nuevas de NatalidadGanchos (pedidos del autor del 15 de diciembre de 2026): las nubes de papel recortado
// sobre el satélite y la flecha de baja. Sin imágenes de afuera: el papel y el rasgado se dibujan acá, con azar con
// semilla, como PapelRasgado del petróleo.
import React from "react";
import { random } from "remotion";

type P = [number, number];

// El borde de una nube: bultos (círculos) separados sobre una base plana, como una nube recortada a tijera. Se recorre
// desde el centro con un rayo por ángulo hasta salir de la nube. Cuatro moldes, para que no haya dos iguales: la altura
// de cada bulto, de izquierda a derecha, en proporción del alto
const MOLDES = {
  festones: [0.45, 0.72, 0.95, 0.8, 0.6, 0.4],
  copete: [0.5, 1, 0.62],
  larga: [0.35, 0.55, 0.78, 0.92, 0.7, 0.5, 0.32],
  chica: [0.6, 0.95, 0.55],
};
export type Molde = keyof typeof MOLDES;
// Ruido suave con semilla, que da la vuelta: un valor cada `paso` puntos, unidos con coseno
const ruidoSuave = (semilla: string, n: number, paso: number) => {
  const k = Math.ceil(n / paso);
  const v = Array.from({ length: k }, (_, i) => random(`${semilla}-${i}`) - 0.5);
  return (i: number) => {
    const u = i / paso;
    const a = Math.floor(u) % k;
    const b = (a + 1) % k;
    const m = (1 - Math.cos((u - Math.floor(u)) * Math.PI)) / 2;
    return v[a] * (1 - m) + v[b] * m;
  };
};
const PASOS = 260;
const contornoNube = (semilla: string, ancho: number, alto: number, molde: Molde): P[] => {
  const az = (k: string) => random(`${semilla}-${k}`);
  const forma = MOLDES[molde];
  const n = forma.length;
  const base = alto * 0.96;
  const entre = (0.72 * ancho) / (n - 1);
  const lobulos = forma.map((h, i) => {
    const r = Math.min(entre * (0.68 + 0.24 * az(`r${i}`)), alto * h * 0.75);
    return { x: ancho * 0.14 + i * entre + (az(`x${i}`) - 0.5) * 0.2 * entre, y: base - alto * h * (0.92 + 0.08 * az(`h${i}`)) + r, r };
  });
  // adentro: un bulto, o debajo de la línea que une sus centros (así se llena el cuerpo hasta la base)
  const dentro = (x: number, y: number) => {
    if (y > base) return false;
    if (lobulos.some((l) => (x - l.x) ** 2 + (y - l.y) ** 2 <= l.r * l.r)) return true;
    for (let i = 0; i < n - 1; i++) {
      const [a, b] = [lobulos[i], lobulos[i + 1]];
      if (x >= a.x && x <= b.x) return y >= a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
    }
    return false;
  };
  const [cx, cy] = [ancho / 2, alto * 0.7];
  // el rasgado: una ondulación suave y, encima, la fibra del papel, menuda
  const onda = ruidoSuave(`${semilla}-onda`, PASOS, 9);
  return Array.from({ length: PASOS }, (_, i) => {
    const a = (i / PASOS) * 2 * Math.PI;
    let d = 0;
    while (dentro(cx + Math.cos(a) * (d + 1.5), cy + Math.sin(a) * (d + 1.5)) && d < ancho) d += 1.5;
    const j = onda(i) * 5 + (az(`j${i}`) - 0.5) * 1.6;
    return [cx + Math.cos(a) * (d + j), cy + Math.sin(a) * (d + j)] as P;
  });
};

const puntos = (ps: P[]) => ps.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

// Los papeles: el claro de arriba y el oscuro de abajo, que asoma como sombra debajo de los bultos. El borde rasgado deja
// ver la fibra blanca del papel en todos, también en los grises (pedido del autor del 16/12/2026: "más lindas, full
// collage, algunas blancas otras grises")
const TONOS = {
  blanca: { claro: "#fbf9f2", oscuro: "#d6dadb", fibra: "#ffffff" },
  "gris-clara": { claro: "#dcdfdf", oscuro: "#b3b9bc", fibra: "#f7f5ee" },
  gris: { claro: "#aeb3b6", oscuro: "#878e93", fibra: "#eeece4" },
  "gris-celeste": { claro: "#cfd9de", oscuro: "#9fb0b9", fibra: "#f7f5ee" },
};
export type Tono = keyof typeof TONOS;
// Lo impreso en el papel: trama de puntos, renglones de cuaderno, grano o nada
export type Textura = "puntos" | "renglones" | "grano" | "lisa";

const Textura: React.FC<{ id: string; textura: Textura; ancho: number; alto: number }> = ({ id, textura, ancho, alto }) => {
  if (textura === "lisa") return null;
  if (textura === "grano") {
    return (
      <>
        <filter id={`${id}-grano`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={Math.floor(random(id) * 1000)} />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.33  0 0 0 0 0.28  0 0 0 0.55 0" />
        </filter>
        <rect x={-0.1 * ancho} y={-0.2 * alto} width={1.2 * ancho} height={1.4 * alto} filter={`url(#${id}-grano)`} opacity={0.35} />
      </>
    );
  }
  return (
    <>
      <pattern id={`${id}-trama`} width={textura === "puntos" ? 9 : 400} height={textura === "puntos" ? 9 : 17} patternUnits="userSpaceOnUse" patternTransform={`rotate(${textura === "puntos" ? 18 : -4})`}>
        {textura === "puntos" ? <circle cx={4.5} cy={4.5} r={1.5} fill="#8f8a72" opacity={0.35} /> : <line x1={0} x2={400} y1={16} y2={16} stroke="#6f8fa6" strokeWidth={1.2} opacity={0.4} />}
      </pattern>
      <rect x={-0.1 * ancho} y={-0.2 * alto} width={1.2 * ancho} height={1.4 * alto} fill={`url(#${id}-trama)`} />
    </>
  );
};

type Pieza = { id: string; ancho: number; alto: number; tono: Tono; textura: Textura; molde: Molde };
// Un recorte: la fibra blanca del rasgado, los dos papeles y lo impreso
const Recorte: React.FC<Pieza> = ({ id, ancho, alto, tono, textura, molde }) => {
  const c = TONOS[tono];
  const afuera = contornoNube(id, ancho, alto, molde);
  // la fibra blanca que asoma del rasgado: de ancho desparejo, entre 2 y 8 px, hacia el centro
  const fibra = ruidoSuave(`${id}-fibra`, PASOS, 13);
  const [cx, cy] = [ancho / 2, alto * 0.7];
  const adentro = afuera.map(([px, py], i) => {
    const d = Math.hypot(px - cx, py - cy) || 1;
    const m = 5 + fibra(i) * 6;
    return [px - ((px - cx) / d) * m, py - ((py - cy) / d) * m] as P;
  });
  return (
    <g>
      <clipPath id={`${id}-cuerpo`}>
        <polygon points={puntos(adentro)} />
      </clipPath>
      <polygon points={puntos(afuera)} fill={c.fibra} filter={`url(#${id}-sombra)`} />
      <polygon points={puntos(adentro)} fill={c.oscuro} />
      <g clipPath={`url(#${id}-cuerpo)`}>
        <polygon points={puntos(adentro)} fill={c.claro} transform={`translate(${-0.035 * ancho} ${-0.13 * alto})`} />
        <Textura id={id} textura={textura} ancho={ancho} alto={alto} />
      </g>
    </g>
  );
};

// Una nube de papel recortado sobre la foto, con su sombra. `pegote`: un recorte más chico de otro papel pegado encima,
// corrido y girado, como en un collage
export const NubeCollage: React.FC<
  Pieza & { x: number; y: number; giro?: number; pegote?: { tono: Tono; textura: Textura; molde: Molde; escala: number; dx: number; dy: number; giro: number } }
> = ({ id, x, y, ancho, alto, giro = 0, tono, textura, molde, pegote }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro} ${ancho / 2} ${alto / 2})`}>
    <defs>
      <filter id={`${id}-sombra`} x="-20%" y="-30%" width="140%" height="170%">
        <feDropShadow dx={7} dy={11} stdDeviation={8} floodColor="#000" floodOpacity={0.42} />
      </filter>
      <filter id={`${id}-p-sombra`} x="-20%" y="-30%" width="140%" height="170%">
        <feDropShadow dx={3} dy={5} stdDeviation={4} floodColor="#000" floodOpacity={0.3} />
      </filter>
    </defs>
    <Recorte id={id} ancho={ancho} alto={alto} tono={tono} textura={textura} molde={molde} />
    {pegote ? (
      <g transform={`translate(${pegote.dx * ancho} ${pegote.dy * alto}) rotate(${pegote.giro})`}>
        <Recorte id={`${id}-p`} ancho={ancho * pegote.escala} alto={alto * pegote.escala} tono={pegote.tono} textura={pegote.textura} molde={pegote.molde} />
      </g>
    ) : null}
  </g>
);

// La flecha de la guía (04-texturas.md): trazo de 0,01 H y punta en "V" abierta, dos segmentos de 0,03 H a ±30°.
// `k`, de 0 a 1: se dibuja de la cola a la punta y la punta aparece en el último 20% ("Flecha que se dibuja (A y C)",
// 02-movimiento.md)
export const Flecha: React.FC<{ d: string; punta: P; angulo: number; H: number; color: string; k?: number }> = ({ d, punta, angulo, H, color, k = 1 }) => {
  const largo = 0.03 * H;
  const ala = (s: number) => {
    const a = angulo + Math.PI + (s * Math.PI) / 6;
    return [punta[0] + Math.cos(a) * largo, punta[1] + Math.sin(a) * largo];
  };
  const [a1, a2] = [ala(1), ala(-1)];
  const trazo = { fill: "none", stroke: color, strokeWidth: 0.01 * H, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (k <= 0) return null;
  const cabeza = Math.min(1, Math.max(0, (k - 0.8) / 0.2));
  return (
    <g>
      <path d={d} {...trazo} pathLength={1} strokeDasharray={k < 1 ? "1 1" : undefined} strokeDashoffset={k < 1 ? 1 - k : undefined} />
      {cabeza > 0 ? <path d={`M ${a1[0]} ${a1[1]} L ${punta[0]} ${punta[1]} L ${a2[0]} ${a2[1]}`} {...trazo} opacity={cabeza} /> : null}
    </g>
  );
};

// La flecha de baja, de papel recortado como las nubes (pedido del autor del 16/12/2026: "mejorar ux ui de la flecha").
// Una cinta que engorda hacia la punta, con la punta llena, el borde blanco del rasgado y su sombra. Va por una curva
// cúbica de `c[0]` a `c[3]`, y la punta sigue en la dirección de llegada. `k`, de 0 a 1: la cinta crece de la cola a la
// punta y la punta se asienta en el último 20%, en dos poses ("Flecha que se dibuja (A y C)", 02-movimiento.md)
export const FlechaPapel: React.FC<{ id: string; c: [P, P, P, P]; grosor: number; color: string; k: number }> = ({ id, c, grosor, color, k }) => {
  if (k <= 0) return null;
  const en = (t: number): P => {
    const u = 1 - t;
    return [0, 1].map((e) => u * u * u * c[0][e] + 3 * u * u * t * c[1][e] + 3 * u * t * t * c[2][e] + t * t * t * c[3][e]) as P;
  };
  const tangente = (t: number): P => {
    const [a, b] = [en(Math.max(0, t - 0.01)), en(Math.min(1, t + 0.01))];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  // la cinta llega hasta donde empieza la punta: el 80% del avance
  const hasta = Math.min(1, k / 0.8);
  const N = 48;
  const izq: P[] = [];
  const der: P[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * hasta;
    const [x, y] = en(t);
    const [tx, ty] = tangente(t);
    // de un tercio del grosor en la cola al grosor entero, y un temblor de tijera
    const m = (grosor / 2) * (0.35 + 0.65 * t) + (random(`${id}-${i}`) - 0.5) * 0.08 * grosor;
    izq.push([x - ty * m, y + tx * m]);
    der.push([x + ty * m, y - tx * m]);
  }
  const cinta = [...izq, ...der.reverse()];
  const cabeza = k < 0.8 ? 0 : k < 0.9 ? 0.6 : 1;
  const [bx, by] = en(1);
  const [tx, ty] = tangente(1);
  const largo = 2.3 * grosor;
  const media = 1.35 * grosor;
  const punta: P[] = [
    [bx - ty * media, by + tx * media],
    [bx + tx * largo, by + ty * largo],
    [bx + ty * media, by - tx * media],
  ].map(([x, y]) => [bx + (x - bx) * cabeza, by + (y - by) * cabeza] as P);
  const borde = 0.28 * grosor;
  return (
    <g>
      <defs>
        <filter id={`${id}-sombra`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx={3} dy={6} stdDeviation={4} floodColor="#000" floodOpacity={0.32} />
        </filter>
      </defs>
      <g filter={`url(#${id}-sombra)`}>
        <polygon points={puntos(cinta)} fill="#fffdf6" stroke="#fffdf6" strokeWidth={borde * 2} strokeLinejoin="round" />
        {cabeza > 0 ? <polygon points={puntos(punta)} fill="#fffdf6" stroke="#fffdf6" strokeWidth={borde * 2} strokeLinejoin="round" /> : null}
      </g>
      <polygon points={puntos(cinta)} fill={color} />
      {cabeza > 0 ? <polygon points={puntos(punta)} fill={color} /> : null}
    </g>
  );
};

// Las nubes, donde quedan cuando la cámara terminó de alejarse: sobre el mar y el Brasil, sin tapar el país, el título,
// la respuesta ni la hoja de la Argentina (cuadro de 1080 x 1920). Blancas y grises, de cuatro formas, con lo impreso
// distinto en cada una. `px`: cuánto se corren por cuadro (el reloj de 12 poses las mueve de a saltos iguales, como
// "Desliza en diagonal (B)", lineal con paso fijo por pose)
const NUBES: (React.ComponentProps<typeof NubeCollage> & { px: number })[] = [
  {
    id: "nube-a", x: 600, y: 600, ancho: 420, alto: 185, giro: -3, px: 0.22, tono: "blanca", textura: "puntos", molde: "festones",
    pegote: { tono: "gris-clara", textura: "renglones", molde: "chica", escala: 0.42, dx: 0.5, dy: 0.42, giro: 5 },
  },
  { id: "nube-e", x: 850, y: 845, ancho: 210, alto: 92, giro: 3, px: 0.12, tono: "gris", textura: "grano", molde: "copete" },
  { id: "nube-b", x: -170, y: 1290, ancho: 330, alto: 150, giro: 4, px: -0.15, tono: "gris-celeste", textura: "renglones", molde: "larga" }, // hacia afuera: no tapa la Patagonia
  {
    id: "nube-c", x: 640, y: 1640, ancho: 380, alto: 165, giro: -2, px: 0.18, tono: "blanca", textura: "grano", molde: "larga",
    pegote: { tono: "gris-celeste", textura: "lisa", molde: "copete", escala: 0.4, dx: 0.12, dy: 0.38, giro: -6 },
  },
  { id: "nube-d", x: 30, y: 1705, ancho: 250, alto: 110, giro: -4, px: -0.1, tono: "gris", textura: "puntos", molde: "chica" },
];
export const NUBES_MAQUETA = NUBES;
// Están más cerca que la Tierra: cuando la cámara se aleja, se achican más rápido que el satélite (escala^1,35)
const PARALAJE = 1.35;
export const NubesSatelite: React.FC<{ f: number; escala: number; cx: number; cy: number; W: number; H: number }> = ({ f, escala, cx, cy, W, H }) => {
  const s = escala ** PARALAJE;
  const [ex, ey] = [W / 1080, H / 1920];
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform={`translate(${cx * (1 - s)} ${cy * (1 - s)}) scale(${s})`}>
        <g transform={`scale(${ex} ${ey})`}>
          {NUBES.map((n) => (
            <NubeCollage key={n.id} {...n} x={n.x + n.px * f} />
          ))}
        </g>
      </g>
    </svg>
  );
};
