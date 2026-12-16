// Maquetas de la portada de "¿En qué creemos los argentinos?" (tercera vuelta, 22/12/2026). El autor rechazó los templos
// recortados y sueltos: acá el marco hace el recorte y una grilla ordena. rosa = rosetón, arcos = vitral de arcos,
// dibujo = afiche ilustrado. Se ven con scripts/portadas-en-que-creemos.mjs. La elegida pasa a ReelCreemos.tsx.
import React from "react";
import { AbsoluteFill, Composition, random, registerRoot, staticFile } from "remotion";
import { Afiche, Capa, CREMA, Cursiva, Firma, Lienzo, Reloj, textura, TINTA } from "../comercio-afiches/materiales";
import { REEL } from "../pbi-reels/sistema";

const CELESTE = "#4fa9de";
const NOCHE = "#143a6b";
const ORO = "#f2c14e";
// Cada templo: su vidrio (el color de su credo) y el encuadre. w = ancho de la foto sobre el del marco, x e y = qué punto
// de la foto (en fracción) va al centro del marco
type Encuadre = { w: number; x: number; y: number };
const T: Record<string, { vidrio: string; alto: number; rosa: Encuadre; arco: Encuadre }> = {
  laplata: { vidrio: "#3f8ad0", alto: 1300 / 857, rosa: { w: 0.8, x: 0.5, y: 0.37 }, arco: { w: 0.86, x: 0.5, y: 0.44 } },
  evangelica: { vidrio: "#d8693a", alto: 1092 / 1000, rosa: { w: 1.02, x: 0.5, y: 0.36 }, arco: { w: 1.14, x: 0.5, y: 0.47 } },
  mezquita: { vidrio: "#2f9468", alto: 948 / 1000, rosa: { w: 1.75, x: 0.22, y: 0.25 }, arco: { w: 2.1, x: 0.21, y: 0.25 } },
  budista: { vidrio: "#e9a21f", alto: 937 / 969, rosa: { w: 0.94, x: 0.5, y: 0.35 }, arco: { w: 1.04, x: 0.5, y: 0.35 } },
  ortodoxa: { vidrio: "#1e8c9c", alto: 1300 / 908, rosa: { w: 1.02, x: 0.5, y: 0.27 }, arco: { w: 1.06, x: 0.5, y: 0.42 } },
  lujan: { vidrio: "#3f8ad0", alto: 1125 / 1000, rosa: { w: 1, x: 0.5, y: 0.4 }, arco: { w: 1, x: 0.5, y: 0.4 } },
  salta: { vidrio: "#3f8ad0", alto: 1026 / 1000, rosa: { w: 1, x: 0.5, y: 0.4 }, arco: { w: 1, x: 0.5, y: 0.4 } },
  capuchinos: { vidrio: "#3f8ad0", alto: 1300 / 982, rosa: { w: 1, x: 0.5, y: 0.4 }, arco: { w: 1, x: 0.5, y: 0.4 } },
  ortorah: { vidrio: "#b03a4c", alto: 1281 / 1000, rosa: { w: 1, x: 0.5, y: 0.4 }, arco: { w: 1, x: 0.5, y: 0.4 } },
  libertad: { vidrio: "#b03a4c", alto: 1300 / 653, rosa: { w: 1.22, x: 0.47, y: 0.38 }, arco: { w: 0.98, x: 0.48, y: 0.37 } },
};
const Foto: React.FC<{ id: string; e: Encuadre; ancho: number; cx: number; cy: number; v?: string }> = ({ id, e, ancho, cx, cy, v = "v" }) => {
  const w = e.w * ancho;
  const h = w * T[id].alto;
  return <image href={staticFile(`comercio-fotos/portada/${id}-${v}.png`)} x={cx - e.x * w} y={cy - e.y * h} width={w} height={h} preserveAspectRatio="none" />;
};
const Haz: React.FC<{ cx: number; cy: number; n: number; o: number; largo?: number }> = ({ cx, cy, n, o, largo = 2300 }) => {
  const a = (Math.PI / n) * 0.5;
  return <g opacity={o}>{Array.from({ length: n }, (_, i) => <path key={i} d={`M0 0L${-largo * Math.tan(a)} ${-largo}L${largo * Math.tan(a)} ${-largo}Z`} fill="#fff6dc" transform={`translate(${cx} ${cy}) rotate(${(i * 360) / n})`} />)}</g>;
};
const Sol: React.FC<{ r: number }> = ({ r }) => (
  <g>
    <circle r={r} fill="#fffdf6" />
    {Array.from({ length: 32 }, (_, i) => <path key={i} d={i % 2 ? `M-6 ${-r * 0.56}C-14 ${-r * 0.68} 8 ${-r * 0.74} 0 ${-r * 0.9}C16 ${-r * 0.76} -2 ${-r * 0.68} 6 ${-r * 0.56}Z` : `M-7 ${-r * 0.56}L0 ${-r * 0.92}L7 ${-r * 0.56}Z`} fill={ORO} transform={`rotate(${i * 11.25})`} />)}
    <circle r={r * 0.5} fill={REEL.sol} />
  </g>
);
// Cuadrifolio: el calado de los vitrales, para los huecos entre marcos
const Trebol: React.FC<{ x: number; y: number; s: number; g?: number }> = ({ x, y, s, g = 0 }) => <g transform={`translate(${x} ${y}) rotate(${g}) scale(${s})`} fill={ORO}>{[0, 90, 180, 270].map((a) => <circle key={a} cy={-0.42} r={0.44} transform={`rotate(${a})`} />)}<rect x={-0.24} y={-0.24} width={0.48} height={0.48} fill={NOCHE} transform="rotate(45)" /></g>;
const polar = (cx: number, cy: number, d: number, g: number) => [cx + d * Math.sin((g * Math.PI) / 180), cy - d * Math.cos((g * Math.PI) / 180)];

const Rosa: React.FC = () => {
  const [cx, cy, r, d, R] = [540, 1312, 147, 306, 468];
  const orden = [["laplata", -30], ["evangelica", 30], ["mezquita", 90], ["budista", 150], ["ortodoxa", 210], ["libertad", 270]] as const;
  return (
    <Lienzo>
      <Haz cx={cx} cy={cy} n={24} o={0.2} />
      <circle cx={cx} cy={cy} r={R + 8} fill={CREMA} />
      <circle cx={cx} cy={cy} r={R - 6} fill={NOCHE} />
      <clipPath id="disco"><circle cx={cx} cy={cy} r={R - 6} /></clipPath>
      <g clipPath="url(#disco)">
        {Array.from({ length: 12 }, (_, i) => { const [a, b] = [polar(cx, cy, 700, i * 30), polar(cx, cy, 700, i * 30 + 30)]; return <path key={i} d={`M${cx} ${cy}L${a}L${b}Z`} fill={i % 2 ? "#1d5595" : "#2467a6"} stroke={CREMA} strokeWidth={5} />; })}
      </g>
      {Array.from({ length: 6 }, (_, i) => { const [x, y] = polar(cx, cy, 401, i * 60); return <g key={i} transform={`translate(${x} ${y})`}><circle r={47} fill={NOCHE} stroke={CREMA} strokeWidth={6} /><Trebol x={0} y={0} s={34} g={i * 60} /></g>; })}
      {orden.map(([id, g]) => {
        const [x, y] = polar(cx, cy, d, g);
        return (
          <g key={id}>
            <clipPath id={`p-${id}`}><circle cx={x} cy={y} r={r} /></clipPath>
            <circle cx={x} cy={y} r={r} fill={T[id].vidrio} />
            <g clipPath={`url(#p-${id})`}><Haz cx={cx} cy={cy} n={24} o={0.16} /><Foto id={id} e={T[id].rosa} ancho={2 * r} cx={x} cy={y} /></g>
            <circle cx={x} cy={y} r={r - 1} fill="none" stroke={CREMA} strokeWidth={8} />
          </g>
        );
      })}
      <g transform={`translate(${cx} ${cy})`}><Sol r={r - 4} /><circle r={r - 1} fill="none" stroke={CREMA} strokeWidth={8} /></g>
      {Array.from({ length: 72 }, (_, i) => { const [x, y] = polar(cx, cy, R + 1, i * 5); return <circle key={i} cx={x} cy={y} r={3.4} fill={NOCHE} />; })}
    </Lienzo>
  );
};

const Arcos: React.FC = () => {
  const [x0, y0, w, h, g] = [64, 866, 304, 424, 20];
  const orden = ["evangelica", "laplata", "mezquita", "libertad", "ortodoxa", "budista"];
  const arco = (x: number, y: number) => { const s = y + w * 0.74; return `M${x} ${y + h}V${s}C${x} ${s - 118} ${x + w * 0.3} ${y + 34} ${x + w / 2} ${y}C${x + w * 0.7} ${y + 34} ${x + w} ${s - 118} ${x + w} ${s}V${y + h}Z`; };
  return (
    <Lienzo>
      <Haz cx={540} cy={1300} n={24} o={0.2} />
      <rect x={x0 - 20} y={y0 - 20} width={3 * w + 2 * g + 40} height={2 * h + g + 40} fill={CREMA} />
      {orden.map((id, i) => {
        const [x, y] = [x0 + (i % 3) * (w + g), y0 + Math.floor(i / 3) * (h + g)];
        return (
          <g key={id}>
            <clipPath id={`a-${id}`}><path d={arco(x, y)} /></clipPath>
            <rect x={x} y={y} width={w} height={h} fill={NOCHE} />
            {[x + 40, x + w - 40].map((q) => <Trebol key={q} x={q} y={y + 42} s={27} />)}
            <path d={arco(x, y)} fill={T[id].vidrio} />
            <g clipPath={`url(#a-${id})`}><Haz cx={540} cy={1300} n={24} o={0.16} /><Foto id={id} e={T[id].arco} ancho={w} cx={x + w / 2} cy={y + h * 0.55} /></g>
            <path d={arco(x, y)} fill="none" stroke={CREMA} strokeWidth={9} />
          </g>
        );
      })}
    </Lienzo>
  );
};
// Caleidoscopio en medialuna: sale del borde de abajo y ocupa todo el ancho. Los pétalos apuntan hacia afuera, así que
// todos los templos quedan parados. Cada foto se parte por su eje y se espeja
const Caleidoscopio: React.FC = () => {
  const [cx, cy, R, N, Z] = [540, 1796, 872, 16, 1.083];
  const coronas = [
    { r0: 500, r1: 856, hw: 143, medio: 0, c: 0.56, t: [["laplata", 0.86, 0.5, 0.36], ["evangelica", 1.08, 0.5, 0.38], ["lujan", 1.06, 0.5, 0.38], ["ortorah", 1.5, 0.545, 0.24], ["salta", 1.5, 0.45, 0.4]] },
    { r0: 318, r1: 640, hw: 100, medio: 0.5, c: 0.57, t: [["mezquita", 2.3, 0.128, 0.24], ["libertad", 1.16, 0.47, 0.36], ["capuchinos", 1.3, 0.48, 0.4], ["mezquita", 2.3, 0.128, 0.24]] },
    { r0: 160, r1: 418, hw: 64, medio: 0, c: 0.6, t: [["ortodoxa", 1.1, 0.475, 0.22], ["budista", 1.1, 0.5, 0.32], ["ortodoxa", 1.1, 0.475, 0.22], ["budista", 1.1, 0.5, 0.32], ["ortodoxa", 1.1, 0.475, 0.22]] },
  ] as const;
  const paso = 360 / N;
  return (
    <Lienzo>
      <Haz cx={cx} cy={cy} n={24} o={0.2} />
      <circle cx={cx} cy={cy} r={(R + 8) * Z} fill={CREMA} /><circle cx={cx} cy={cy} r={(R - 4) * Z} fill={NOCHE} />
      <g transform={`translate(${cx} ${cy}) scale(${Z})`}>
        {Array.from({ length: N }, (_, i) => <g key={i} transform={`rotate(${(i + 0.5) * paso})`}><path d={`M0 -560L-74 ${-R + 8}A${R} ${R} 0 0 1 74 ${-R + 8}Z`} fill={ORO} /><path d={`M0 -640L-46 ${-R + 5}A${R} ${R} 0 0 1 46 ${-R + 5}Z`} fill="#d8693a" /><circle cy={-R + 38} r={13} fill={CREMA} /></g>)}
        {coronas.map(({ r0, r1, hw, medio, c, t }, k) => {
          const L = r1 - r0;
          const petalo = `M0 ${-r1}C${hw * 0.5} ${-(r1 - L * 0.13)} ${hw} ${-(r0 + L * 0.72)} ${hw} ${-(r0 + L * 0.46)}C${hw} ${-(r0 + L * 0.2)} ${hw * 0.62} ${-r0} ${hw * 0.5} ${-r0}H${-hw * 0.5}C${-hw * 0.62} ${-r0} ${-hw} ${-(r0 + L * 0.2)} ${-hw} ${-(r0 + L * 0.46)}C${-hw} ${-(r0 + L * 0.72)} ${-hw * 0.5} ${-(r1 - L * 0.13)} 0 ${-r1}Z`;
          // De los costados hacia el centro, para que las dos mitades queden iguales
          const puestos = t.flatMap((_, n) => (n + medio ? [n + medio, -n - medio] : [0])).sort((a, b) => Math.abs(b) - Math.abs(a));
          return (
            <g key={k}>
              <clipPath id={`k${k}`}><path d={petalo} /></clipPath><clipPath id={`m${k}`}><rect x={-0.5} y={-r1} width={hw + 2} height={L} /></clipPath>
              {puestos.map((q) => {
                const [id, w, x, y] = t[Math.abs(q) - medio];
                const media = <g clipPath={`url(#m${k})`}><Foto id={id} e={{ w, x, y }} ancho={2 * hw} cx={0} cy={-(r0 + L * c)} /></g>;
                return (
                  <g key={q} transform={`rotate(${q * paso})`}>
                    <path d={petalo} fill={T[id].vidrio} />
                    <g clipPath={`url(#k${k})`}>{[-14, 0, 14].map((g) => <path key={g} d={`M0 ${-r0 + 40}L-22 ${-r1 - 60}H22Z`} fill="#fff6dc" opacity={0.2} transform={`rotate(${g} 0 ${-r0 + 40})`} />)}{media}<g transform="scale(-1 1)">{media}</g></g>
                    <path d={petalo} fill="none" stroke={CREMA} strokeWidth={8 - k} />
                  </g>
                );
              })}
            </g>
          );
        })}
        <Sol r={196} /><circle r={196} fill="none" stroke={CREMA} strokeWidth={8} />
      </g>
    </Lienzo>
  );
};

// Sol de vitral: el disco del sol es un ventanal de seis paños con los templos de verdad, sobre un cielo de vidrio dorado
const SolVitral: React.FC = () => {
  const [cx, cy, R, D] = [540, 1500, 654, 396];
  const azules = ["#2467a6", "#2f7cc0", "#1d5595", "#3f93d6", "#1b4b86"];
  const p = (d: number, g: number) => polar(0, 0, d, g).map((v) => v.toFixed(1)).join(" ");
  const gajo = (a: number, b: number, g1: number, g2: number) => `M${p(a, g1)}L${p(b, g1)}A${b} ${b} 0 0 1 ${p(b, g2)}L${p(a, g2)}A${a} ${a} 0 0 0 ${p(a, g1)}Z`;
  const paso = 360 / 32;
  const B = D + 26;
  const rayos = Array.from({ length: 32 }, (_, i) => {
    const g = i * paso;
    return i % 2
      ? `M${p(B - 6, g - 4.6)}C${p(B + 52, g - 5.4)} ${p(B + 90, g - 0.6)} ${p(B + 134, g - 1.8)}C${p(B + 160, g - 2.6)} ${p(B + 180, g - 1.6)} ${p(B + 208, g + 1.4)}C${p(B + 172, g + 1)} ${p(B + 153, g + 0.6)} ${p(B + 134, g + 1.2)}C${p(B + 90, g + 3.4)} ${p(B + 60, g + 2.6)} ${p(B - 6, g + 4.6)}Z`
      : `M${p(B - 6, g - 4.4)}L${p(B + 222, g)}L${p(B - 6, g + 4.4)}Z`;
  }).join("");
  const [M, H] = [128, 14];
  const panos: [string, number, number, number, number, Encuadre, number, number, number][] = [
    ["libertad", -D, -D, D - M, D + H, { w: 1.02, x: 0.47, y: 0.33 }, 262, -248, -158],
    ["laplata", -M, -D, 2 * M, D + H, { w: 0.9, x: 0.5, y: 0.47 }, 262, 0, -166],
    ["mezquita", M, -D, D - M, D + H, { w: 2, x: 0.24, y: 0.28 }, 262, 246, -152],
    ["evangelica", -D, H, D - M, D, { w: 1.06, x: 0.53, y: 0.42 }, 262, -246, 170],
    ["ortodoxa", -M, H, 2 * M, D, { w: 1.02, x: 0.5, y: 0.42 }, 262, 0, 206],
    ["budista", M, H, D - M, D, { w: 1.14, x: 0.5, y: 0.4 }, 262, 256, 170],
  ];
  return (
    <Lienzo>
      <Haz cx={cx} cy={cy} n={32} o={0.2} />
      <g transform={`translate(${cx} ${cy})`} strokeLinejoin="round">
        <circle r={R + 10} fill={CREMA} /><circle r={R} fill={NOCHE} />
        <g stroke={NOCHE} strokeWidth={6}>
          {Array.from({ length: 32 }, (_, i) => [[B, 500], [500, 576], [576, R - 6]].map(([a, b], k) => <path key={`${i}-${k}`} d={gajo(a, b, i * paso, (i + 1) * paso)} fill={azules[(i * 3 + k * 2 + (i % 3)) % 5]} />))}
          <clipPath id="rayos"><path d={rayos} /></clipPath>
          <g clipPath="url(#rayos)"><circle r={720} fill="#fff3cf" /><circle r={B + 148} fill="#fcd766" /><circle r={B + 72} fill={REEL.sol} /></g>
          <path d={rayos} fill="none" />
          {Array.from({ length: 32 }, (_, i) => <path key={i} d={gajo(D, B, i * paso - paso / 2, i * paso + paso / 2)} fill={i % 2 ? "#fcd766" : REEL.sol} strokeWidth={5} />)}
        </g>
        <clipPath id="disco-sol"><circle r={D} /></clipPath>
        <g clipPath="url(#disco-sol)">
          {Array.from({ length: 24 }, (_, i) => <path key={i} d={gajo(0.1, D, i * 15 - 7.5, i * 15 + 7.5)} fill={["#fbd05c", "#fde4a0", "#f8bf36"][i % 3]} stroke={NOCHE} strokeOpacity={0.55} strokeWidth={3} />)}
          <circle r={250} fill="none" stroke={NOCHE} strokeOpacity={0.55} strokeWidth={3} />
          {panos.map(([id, x, y, w, h, e, ancho, fx, fy]) => <g key={id}><clipPath id={`s-${id}`}><rect x={x} y={y} width={w} height={h} /></clipPath><g clipPath={`url(#s-${id})`}><Foto id={id} e={e} ancho={ancho} cx={fx} cy={fy} v="r" /></g></g>)}
        </g>
        <path d={`M${-M} ${-D}V${D}M${M} ${-D}V${D}M${-D} ${H}H${D}`} stroke={NOCHE} strokeWidth={15} clipPath="url(#disco-sol)" /><path d={`M${-M} ${-D}V${D}M${M} ${-D}V${D}M${-D} ${H}H${D}`} stroke={CREMA} strokeWidth={5} clipPath="url(#disco-sol)" />
        <circle r={D} fill="none" stroke={NOCHE} strokeWidth={13} /><circle r={D} fill="none" stroke={CREMA} strokeWidth={5} />
      </g>
    </Lienzo>
  );
};

// Horizonte: los templos de verdad, de frente y sobre una misma línea, con el sol atrás y su reflejo en el agua
// Con `vitral`, el sol es la rueda de vidrio de la portada anterior, con el aro más angosto para que los templos se lean
const Rueda: React.FC<{ D: number; R: number }> = ({ D, R }) => {
  const azules = ["#2467a6", "#2f7cc0", "#1d5595", "#3f93d6", "#1b4b86"];
  const k = (R - D) / 258;
  const p = (d: number, g: number) => polar(0, 0, d, g).map((v) => v.toFixed(1)).join(" ");
  const gajo = (a: number, b: number, g1: number, g2: number) => `M${p(a, g1)}L${p(b, g1)}A${b} ${b} 0 0 1 ${p(b, g2)}L${p(a, g2)}A${a} ${a} 0 0 0 ${p(a, g1)}Z`;
  const paso = 360 / 32;
  const B = D + 26 * k;
  const q = (d: number, g: number) => p(B + d * k, g);
  const rayos = Array.from({ length: 32 }, (_, i) => {
    const g = i * paso;
    return i % 2
      ? `M${q(-6, g - 4.6)}C${q(52, g - 5.4)} ${q(90, g - 0.6)} ${q(134, g - 1.8)}C${q(160, g - 2.6)} ${q(180, g - 1.6)} ${q(208, g + 1.4)}C${q(172, g + 1)} ${q(153, g + 0.6)} ${q(134, g + 1.2)}C${q(90, g + 3.4)} ${q(60, g + 2.6)} ${q(-6, g + 4.6)}Z`
      : `M${q(-6, g - 4.4)}L${q(222, g)}L${q(-6, g + 4.4)}Z`;
  }).join("");
  return (
    <g strokeLinejoin="round">
      <circle r={R + 8} fill={CREMA} /><circle r={R} fill={NOCHE} />
      <g stroke={NOCHE} strokeWidth={4}>
        {Array.from({ length: 32 }, (_, i) => [[B, B + 78 * k], [B + 78 * k, B + 154 * k], [B + 154 * k, R - 5]].map(([a, b], j) => <path key={`${i}-${j}`} d={gajo(a, b, i * paso, (i + 1) * paso)} fill={azules[(i * 3 + j * 2 + (i % 3)) % 5]} />))}
        <clipPath id="rueda-rayos"><path d={rayos} /></clipPath>
        <g clipPath="url(#rueda-rayos)"><circle r={R + 60} fill="#fff3cf" /><circle r={B + 148 * k} fill="#fcd766" /><circle r={B + 72 * k} fill={REEL.sol} /></g>
        <path d={rayos} fill="none" />
        {Array.from({ length: 32 }, (_, i) => <path key={i} d={gajo(D, B, i * paso - paso / 2, i * paso + paso / 2)} fill={i % 2 ? "#fcd766" : REEL.sol} />)}
      </g>
      {Array.from({ length: 24 }, (_, i) => [[0.1, D * 0.62], [D * 0.62, D]].map(([a, b], j) => <path key={`${i}-${j}`} d={gajo(a, b, i * 15 - 7.5, i * 15 + 7.5)} fill={["#f9c23c", "#fcd362", "#f6b414"][(i + j) % 3]} stroke="#b9780a" strokeOpacity={0.55} strokeWidth={3} />))}
      <circle r={D} fill="none" stroke={NOCHE} strokeWidth={11} /><circle r={D} fill="none" stroke={CREMA} strokeWidth={4} />
    </g>
  );
};
// La llanura: surcos celestes y blancos que se abren desde el sol, con una hilera de monte bajo al pie de los templos
const Llanura: React.FC<{ y: number }> = ({ y }) => {
  const az = (n: string) => random(`llanura-${n}`);
  const [FUGA, ALTO] = [y - 34, 1920 - y];
  const borde = (i: number, yy: number) => 540 + (i * 27 * (yy - FUGA)) / 34;
  return (
    <g>
      <defs>
        <clipPath id="tierra"><rect y={y} width={1080} height={ALTO} /></clipPath>
        <linearGradient id="lejos" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={NOCHE} stopOpacity={0.5} /><stop offset="0.16" stopColor={NOCHE} stopOpacity={0.08} /><stop offset="0.5" stopColor={NOCHE} stopOpacity={0} /><stop offset="1" stopColor={NOCHE} stopOpacity={0.42} /></linearGradient>
      </defs>
      <g clipPath="url(#tierra)">
        <rect y={y} width={1080} height={ALTO} fill="#e6eee9" />
        {Array.from({ length: 43 }, (_, k) => k - 21).map((i) => (
          <g key={i}>
            {i % 2 ? <path d={`M${borde(i - 0.5, y)} ${y}L${borde(i - 0.5, 1920)} 1920H${borde(i + 0.5, 1920)}L${borde(i + 0.5, y)} ${y}Z`} fill="#5aa9dc" /> : null}
            {i % 2 ? <path d={`M${borde(i + 0.24, y)} ${y}L${borde(i + 0.24, 1920)} 1920H${borde(i + 0.5, 1920)}L${borde(i + 0.5, y)} ${y}Z`} fill="#3a86c4" /> : null}
          </g>
        ))}
        <rect y={y} width={1080} height={ALTO} fill="url(#lejos)" />
      </g>
      <clipPath id="monte"><rect y={y - 60} width={1080} height={64} /></clipPath>
      <g clipPath="url(#monte)" fill={NOCHE}>{Array.from({ length: 260 }, (_, i) => { const x = (i / 259) * 1090 - 5; const h = 7 + 6 * az(`h${i}`) + 7 * Math.sin(i * 0.11 + 1) ** 2; return <ellipse key={i} cx={x} cy={y + 2} rx={5 + az(`r${i}`) * 4} ry={h} />; })}</g>
      <rect y={y + 2} width={1080} height={5} fill={NOCHE} />
    </g>
  );
};
const Horizonte: React.FC<{ vitral?: boolean; campo?: boolean }> = ({ vitral, campo }) => {
  const CY = vitral ? 1378 : 1270;
  const Astro = () => vitral ? <g transform={`translate(540 ${CY})`}><Rueda D={412} R={526} /></g> : <circle cx={540} cy={CY} r={404} fill={REEL.sol} />;
  const SUELO = 1628;
  // id, centro x, ancho, qué fracción de la foto apoya en el suelo
  const fila: [string, number, number, number][] = [["laplata", 540, 480, 0.985], vitral ? ["budista", 86, 176, 0.92] : ["budista", 40, 290, 0.92], ["mezquita", 1108, 560, 0.61], vitral ? ["evangelica", 233, 184, 0.9] : ["evangelica", 214, 268, 0.9], ["libertad", vitral ? 414 : 384, 214, 0.77], ["ortodoxa", 734, 256, 0.92]];
  const Fila = () => <g clipPath="url(#suelo)">{fila.map(([id, x, w, b]) => { const h = w * T[id].alto; return <image key={id} href={staticFile(`comercio-fotos/portada/${id}-r.png`)} x={x - w / 2} y={SUELO - h * b} width={w} height={h} style={id === "libertad" ? { clipPath: "inset(0 7% 0 0)" } : undefined} />; })}</g>;
  return (
    <Lienzo>
      <defs>
        <clipPath id="suelo"><rect y={0} width={1080} height={SUELO} /></clipPath>
        <clipPath id="orilla"><rect y={SUELO} width={1080} height={300} /></clipPath>
        <linearGradient id="bruma" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={NOCHE} stopOpacity={0} /><stop offset="1" stopColor={NOCHE} stopOpacity={0.6} /></linearGradient>
        <linearGradient id="mar" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#2f7cc0" /><stop offset="1" stopColor={NOCHE} /></linearGradient>
        <linearGradient id="hondo" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={NOCHE} stopOpacity={0} /><stop offset="1" stopColor={NOCHE} stopOpacity={0.95} /></linearGradient>
        <filter id="olas" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.07" numOctaves={2} seed={7} /><feDisplacementMap in="SourceGraphic" scale={34} xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation="1.2 0.6" /></filter>
      </defs>
      <Haz cx={540} cy={CY} n={24} o={0.2} />
      <Astro />{vitral ? null : <circle cx={540} cy={CY} r={420} fill="none" stroke={ORO} strokeWidth={5} />}
      <Fila />
      {campo ? <Llanura y={SUELO} /> : <>
      <rect y={SUELO - 130} width={1080} height={130} fill="url(#bruma)" />
      <rect y={SUELO} width={1080} height={300} fill="url(#mar)" />
      <g clipPath="url(#orilla)"><g filter="url(#olas)" opacity={0.62}><g transform={`translate(0 ${2 * SUELO}) scale(1 -1)`}><Astro /><Fila /></g></g></g>
      <rect y={SUELO} width={1080} height={300} fill="url(#hondo)" />
      </>}
    </Lienzo>
  );
};

// Bruma: la catedral al medio y tres templos por lado, en pirámide, que salen de una niebla de luz en vez de un suelo
const Bruma: React.FC = () => {
  const [CY, R, SUELO] = [1330, 470, 1752];
  // id, borde izquierdo, ancho, qué fracción de la foto apoya en el suelo, recorte derecho
  const fila: [string, number, number, number, string?][] = [
    ["laplata", 254, 572, 0.985], ["mezquita", -30, 800, 0.61, "77%"], ["capuchinos", 780, 344, 0.93],
    ["evangelica", 20, 262, 0.93], ["budista", 812, 262, 0.95], ["libertad", 248, 262, 0.8, "7%"], ["ortodoxa", 566, 292, 0.94],
  ];
  return (
    <Lienzo>
      <defs>
        <radialGradient id="aureola"><stop offset="0.68" stopColor="#fff6d8" stopOpacity={0.75} /><stop offset="1" stopColor="#fff6d8" stopOpacity={0} /></radialGradient>
        <linearGradient id="sube" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.42" stopColor="#fff" stopOpacity={0.75} /><stop offset="0.62" stopColor="#fff" /></linearGradient>
        <linearGradient id="piso-luz" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#fff8e6" stopOpacity={0} /><stop offset="0.42" stopColor="#fff8e6" stopOpacity={0.88} /><stop offset="0.6" stopColor="#fdf6e6" /><stop offset="1" stopColor="#9fd0ea" /></linearGradient>
        <mask id="m-sube"><rect y={1560} width={1080} height={360} fill="url(#sube)" /></mask><mask id="m-baja"><rect y={1740} width={1080} height={300} fill="url(#sube)" /></mask>
        <filter id="niebla" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0035 0.011" numOctaves={5} seed={11} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 0.985  0 0 0 0 0.94  3.6 0 0 0 -1.35" /></filter>
        <filter id="niebla-azul" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.016" numOctaves={4} seed={23} /><feColorMatrix values="0 0 0 0 0.36  0 0 0 0 0.67  0 0 0 0 0.86  0 3.4 0 0 -1.5" /></filter>
      </defs>
      <Haz cx={540} cy={CY} n={24} o={0.2} />
      <circle cx={540} cy={CY} r={R + 110} fill="url(#aureola)" />
      <circle cx={540} cy={CY} r={R} fill={REEL.sol} /><circle cx={540} cy={CY} r={R - 18} fill="none" stroke="#fff3cf" strokeWidth={4} />
      {fila.map(([id, x, w, b, corte]) => { const h = w * T[id].alto; return <image key={id} href={staticFile(`comercio-fotos/portada/${id}-r.png`)} x={x} y={SUELO - h * b} width={w} height={h} style={corte ? { clipPath: `inset(0 ${corte} 0 0)` } : undefined} />; })}
      <rect y={1636} width={1080} height={284} fill="url(#piso-luz)" />
      <g mask="url(#m-sube)"><rect y={1560} width={1080} height={360} filter="url(#niebla)" /></g>
      <g mask="url(#m-baja)" opacity={0.7}><rect y={1740} width={1080} height={180} filter="url(#niebla-azul)" /></g>
    </Lienzo>
  );
};

// Rompecabezas de 4 x 4: el sol en las cuatro piezas del medio y los templos alrededor. La pieza lisa es de quienes no
// tienen religión: también es parte del dibujo
const PIEZAS: (readonly [string, string, Encuadre] | null)[] = [
  ["evangelica", "#d8693a", { w: 0.92, x: 0.5, y: 0.42 }], ["laplata", "#3f8ad0", { w: 0.72, x: 0.5, y: 0.36 }], ["ortorah", "#b03a4c", { w: 1.1, x: 0.52, y: 0.32 }], ["", "#f7eed9", { w: 1, x: 0, y: 0 }],
  ["ortodoxa", "#1e8c9c", { w: 0.92, x: 0.5, y: 0.29 }], null, null, ["salta", "#3f8ad0", { w: 1.02, x: 0.5, y: 0.45 }],
  ["capuchinos", "#3f8ad0", { w: 0.96, x: 0.5, y: 0.34 }], null, null, ["budista", "#e9a21f", { w: 0.96, x: 0.5, y: 0.4 }],
  ["mezquita", "#2f9468", { w: 2.1, x: 0.77, y: 0.56 }], ["libertad", "#b03a4c", { w: 1.12, x: 0.47, y: 0.38 }], ["lujan", "#3f8ad0", { w: 1, x: 0.5, y: 0.36 }], ["mezquita", "#2f9468", { w: 1.7, x: 0.22, y: 0.25 }],
];
const Rompecabezas: React.FC = () => {
  const [x0, y0, L] = [-12, 854, 276];
  // Lado de una pieza, de (0,0) a (L,0): recto en el borde, con lengüeta hacia un lado (s = 1 o -1) adentro
  const lado = (s: number, g: number, x: number, y: number) => {
    const [c, n] = [Math.round(Math.cos((g * Math.PI) / 180)), Math.round(Math.sin((g * Math.PI) / 180))];
    const q = (u: number, v: number) => `${(x + (u * c - v * s * n) * L).toFixed(1)} ${(y + (u * n + v * s * c) * L).toFixed(1)}`;
    return s ? `L${q(0.36, 0)}C${q(0.44, 0)} ${q(0.41, -0.06)} ${q(0.39, -0.1)}C${q(0.34, -0.21)} ${q(0.66, -0.21)} ${q(0.61, -0.1)}C${q(0.59, -0.06)} ${q(0.56, 0)} ${q(0.64, 0)}L${q(1, 0)}` : `L${q(1, 0)}`;
  };
  const signo = (a: number, b: number) => ((a + b) % 2 ? 1 : -1);
  const pieza = (f: number, c: number) => `M0 0${lado(f ? signo(f, c) : 0, 0, 0, 0)}${lado(c < 3 ? signo(f, c) : 0, 90, L, 0)}${lado(f < 3 ? -signo(f + 1, c) : 0, 180, L, L)}${lado(c ? -signo(f, c - 1) : 0, 270, 0, L)}Z`;
  const [sx, sy] = [x0 + 2 * L, y0 + 2 * L];
  return (
    <Lienzo>
      <Haz cx={sx} cy={sy} n={24} o={0.2} />
      <defs><filter id="sombra" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx={0} dy={5} stdDeviation={6} floodColor="#0b2444" floodOpacity={0.45} /></filter></defs>
      {PIEZAS.map((z, i) => {
        const [f, c] = [Math.floor(i / 4), i % 4];
        const suelta = i === 3;
        const d = pieza(f, c);
        return (
          <g key={i} filter="url(#sombra)" transform={`translate(${x0 + c * L} ${y0 + f * L})${suelta ? ` translate(-6 -4) rotate(6 ${L / 2} ${L / 2})` : ""}`}>
            <clipPath id={`z${i}`}><path d={d} /></clipPath>
            <path d={d} fill={z ? z[1] : "#fffaf0"} />
            <g clipPath={`url(#z${i})`}>
              {z ? <g transform={`translate(${-x0 - c * L} ${-y0 - f * L})`}><Haz cx={sx} cy={sy} n={24} o={suelta ? 0.7 : 0.18} /></g> : <g transform={`translate(${sx - x0 - c * L} ${sy - y0 - f * L})`}><g transform="scale(1.2)"><SolGrande /></g></g>}
              {z && z[0] ? <Foto id={z[0]} e={z[2]} ancho={L * 1.36} cx={L / 2} cy={L / 2} /> : null}
            </g>
            <path d={d} fill="none" stroke={CREMA} strokeWidth={6} strokeLinejoin="round" />
            <path d={d} fill="none" stroke={NOCHE} strokeOpacity={0.55} strokeWidth={1.6} strokeLinejoin="round" />
          </g>
        );
      })}
    </Lienzo>
  );
};
const SolGrande: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <g transform={`scale(${k})`}>
    {Array.from({ length: 32 }, (_, i) => <path key={i} d={i % 2 ? "M-10 -128C-24 -158 14 -176 0 -214C28 -178 -4 -158 10 -128Z" : "M-11 -128L0 -226L11 -128Z"} fill={i % 2 ? "#e99a12" : ORO} transform={`rotate(${i * 11.25})`} />)}
    <circle r={122} fill={REEL.sol} /><circle r={104} fill="none" stroke="#fffaf0" strokeWidth={4} />
  </g>
);

// Símbolos: el signo de cada credo es la ventana por la que se ve su templo. Van en ronda alrededor del sol, a la misma
// distancia: las dos cruces en el eje y los signos anchos a los costados. Medidas desde el centro de cada signo
const cruz = (b: number, a: number, arriba: number, abajo: number, yb: number) => `M${-b} ${-arriba}H${b}V${yb - b}H${a}V${yb + b}H${b}V${abajo}H${-b}V${yb + b}H${-a}V${yb - b}H${-b}Z`;
const estrella = (n: number, R: number, r: number, x = 0, y = 0) => `M${Array.from({ length: 2 * n }, (_, i) => { const g = (i * Math.PI) / n; const q = i % 2 ? r : R; return `${(x + q * Math.sin(g)).toFixed(1)} ${(y - q * Math.cos(g)).toFixed(1)}`; }).join("L")}Z`;
const SIGNOS: { id: string; x: number; y: number; d: string; e: Encuadre; ancho: number; fy: number; fx?: number; color?: string; encima?: React.ReactNode }[] = [
  { id: "libertad", x: 190, y: 1130, d: estrella(6, 186, 107.4), e: { w: 1, x: 0.47, y: 0.39 }, ancho: 330, fy: 0, encima: <path d="M0 -186L161 93H-161ZM0 186L161 -93H-161Z" fill="none" stroke={CREMA} strokeWidth={9} /> },
  { id: "laplata", x: 540, y: 1024, d: cruz(60, 142, 168, 168, -46), e: { w: 1, x: 0.5, y: 0.45 }, ancho: 272, fy: 0 },
  { id: "mezquita", x: 890, y: 1130, d: `M70 -157A172 172 0 1 0 70 157A158.6 158.6 0 0 1 70 -157Z${estrella(5, 66, 27, 74, 0)}`, e: { w: 1, x: 0.128, y: 0.24 }, ancho: 450, fx: -112, fy: 0 },
  { id: "evangelica", x: 190, y: 1520, d: "M0 -92C-46 -128 -112 -134 -170 -116V112C-112 94 -46 100 0 136C46 100 112 94 170 112V-116C112 -134 46 -128 0 -92Z", e: { w: 1, x: 0.5, y: 0.4 }, ancho: 350, fy: 6, encima: <path d="M0 -92V136" stroke={CREMA} strokeWidth={8} /> },
  { id: "ortodoxa", x: 540, y: 1628, d: `${cruz(46, 142, 172, 172, -44)}M-80 -146H80V-112H-80ZM-84 42L84 92V136L-84 86Z`, e: { w: 1, x: 0.475, y: 0.19 }, ancho: 290, fy: -42 },
  { id: "budista", x: 890, y: 1520, d: "M-168 0A168 168 0 1 0 168 0A168 168 0 1 0 -168 0Z", e: { w: 1, x: 0.5, y: 0.42 }, ancho: 330, fy: 0, color: "#e08a1a", encima: <g stroke={CREMA}><circle r={140} fill="none" strokeWidth={9} /><circle r={154} fill="none" stroke="#b5600c" strokeWidth={20} />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -28V-140" strokeWidth={11} transform={`rotate(${i * 45})`} />)}<circle r={30} fill="#b5600c" strokeWidth={9} /><circle r={9} fill={CREMA} /></g> },
];
const Signos: React.FC = () => {
  const [cx, cy] = [540, 1326];
  return (
    <Lienzo>
      <defs>
        <radialGradient id="halo"><stop offset="0" stopColor="#fffdf6" /><stop offset="0.62" stopColor="#fff8e6" stopOpacity={0.95} /><stop offset="1" stopColor="#fff3cf" stopOpacity={0} /></radialGradient>
        <filter id="alto" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx={0} dy={6} stdDeviation={8} floodColor="#0b2444" floodOpacity={0.4} /></filter>
      </defs>
      <Haz cx={cx} cy={cy} n={24} o={0.2} />
      <circle cx={cx} cy={cy} r={640} fill="url(#halo)" />
      <circle cx={cx} cy={cy} r={404} fill="none" stroke={ORO} strokeWidth={6} /><circle cx={cx} cy={cy} r={386} fill="none" stroke={ORO} strokeWidth={2.5} />
      <g transform={`translate(${cx} ${cy})`}><SolGrande k={0.5} /></g>
      {SIGNOS.map(({ id, x, y, d, e, ancho, fx = 0, fy, color, encima }) => (
        <g key={id} transform={`translate(${x} ${y}) scale(${x === cx ? 1 : 0.93})`}>
          <g filter="url(#alto)"><path d={d} fill={CREMA} stroke={CREMA} strokeWidth={24} strokeLinejoin="round" /></g>
          <clipPath id={`g-${id}`}><path d={d} /></clipPath>
          <path d={d} fill={color ?? T[id].vidrio} />
          <g clipPath={`url(#g-${id})`}><g transform={`translate(${-x} ${-y})`}><Haz cx={cx} cy={cy} n={24} o={0.16} /></g><Foto id={id} e={e} ancho={ancho} cx={fx} cy={fy} /></g>
          {encima}
        </g>
      ))}
    </Lienzo>
  );
};
// El portal: seis arcos en perspectiva, cada uno con la forma y la piedra de su credo, y la misma luz al fondo. El orden es
// solo de formas: la más alta adelante y la redonda (la puerta de luna de los templos chinos) enmarcando el sol
type Arco = (w: number, t: number, b: number) => string;
const ojiva: Arco = (w, t, b) => { const y = t + w * 1.12; return `M${-w} ${b}V${y}C${-w} ${y - w * 0.62} ${-w * 0.5} ${t + w * 0.24} 0 ${t}C${w * 0.5} ${t + w * 0.24} ${w} ${y - w * 0.62} ${w} ${y}V${b}Z`; };
const medioPunto: Arco = (w, t, b) => `M${-w} ${b}V${t + w}A${w} ${w} 0 0 1 ${w} ${t + w}V${b}Z`;
const herradura: Arco = (w, t, b) => { const [y, q] = [t + w * 1.42, w * 0.84]; return `M${-q} ${b}V${y}C${-w * 1.16} ${t + w * 1.06} ${-w * 1.02} ${t + w * 0.5} ${-w * 0.5} ${t + w * 0.2}C${-w * 0.28} ${t + w * 0.09} ${-w * 0.1} ${t + w * 0.05} 0 ${t - w * 0.05}C${w * 0.1} ${t + w * 0.05} ${w * 0.28} ${t + w * 0.09} ${w * 0.5} ${t + w * 0.2}C${w * 1.02} ${t + w * 0.5} ${w * 1.16} ${t + w * 1.06} ${q} ${y}V${b}Z`; };
const conopial: Arco = (w, t, b) => { const y = t + w * 1.2; return `M${-w} ${b}V${y}C${-w} ${t + w * 0.62} ${-w * 0.62} ${t + w * 0.46} ${-w * 0.3} ${t + w * 0.28}C${-w * 0.12} ${t + w * 0.18} ${-w * 0.04} ${t + w * 0.08} 0 ${t - w * 0.08}C${w * 0.04} ${t + w * 0.08} ${w * 0.12} ${t + w * 0.18} ${w * 0.3} ${t + w * 0.28}C${w * 0.62} ${t + w * 0.46} ${w} ${t + w * 0.62} ${w} ${y}V${b}Z`; };
const gablete: Arco = (w, t, b) => `M${-w} ${b}V${t + w * 0.86}L0 ${t}L${w} ${t + w * 0.86}V${b}Z`;
const luna: Arco = (w, _, b) => `M${-w * 0.55} ${b}A${w} ${w} 0 1 1 ${w * 0.55} ${b}Z`;
const Portal: React.FC = () => {
  const VY = 1446;
  const muros: { id: string; f: Arco; w: number; tinta: string; foto: Encuadre; ancho: number }[] = [
    { id: "laplata", f: ojiva, w: 452, tinta: "#0f3a73", foto: { w: 1, x: 0.5, y: 0.46 }, ancho: 1660 },
    { id: "mezquita", f: herradura, w: 366, tinta: "#0c4a33", foto: { w: 1, x: 0.24, y: 0.3 }, ancho: 1900 },
    { id: "libertad", f: medioPunto, w: 288, tinta: "#5a1220", foto: { w: 1, x: 0.47, y: 0.42 }, ancho: 800 },
    { id: "ortodoxa", f: conopial, w: 222, tinta: "#064a55", foto: { w: 1, x: 0.475, y: 0.42 }, ancho: 640 },
    { id: "evangelica", f: gablete, w: 164, tinta: "#7a2c10", foto: { w: 1, x: 0.5, y: 0.45 }, ancho: 480 },
    { id: "budista", f: luna, w: 112, tinta: "#7a4700", foto: { w: 1, x: 0.5, y: 0.45 }, ancho: 380 },
  ];
  const plano = "M-900 -200H900V2400H-900Z";
  const datos = muros.map((m) => { const k = m.w / 452; return { ...m, k, t: VY - k * 514, b: VY + k * 440 }; });
  return (
    <Lienzo>
      <defs>
        <radialGradient id="luz-fondo" gradientUnits="userSpaceOnUse" cx={0} cy={VY} r={640}><stop offset="0" stopColor="#fff3c8" stopOpacity={0.12} /><stop offset="0.2" stopColor="#fff3c8" stopOpacity={0.42} /><stop offset="0.55" stopColor="#ffd873" stopOpacity={0.2} /><stop offset="1" stopColor="#ffd873" stopOpacity={0} /></radialGradient>
        <linearGradient id="piso" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={VY} y2={1920}><stop offset="0" stopColor="#fff6d8" /><stop offset="0.3" stopColor="#e9b95a" /><stop offset="0.7" stopColor="#2a5a92" /><stop offset="1" stopColor={NOCHE} /></linearGradient>
        <clipPath id="fachada"><path d={ojiva(664, 846, 2100)} /></clipPath>
      </defs>
      <Haz cx={540} cy={VY} n={24} o={0.22} />
      <g transform="translate(540 0)">
        <path d={ojiva(676, 832, 2100)} fill={CREMA} />
        <g clipPath="url(#fachada)">
          <rect x={-560} y={800} width={1120} height={1200} fill="#fff8e2" />
          <rect x={-560} y={VY} width={1120} height={500} fill="url(#piso)" />
          <g stroke={CREMA} strokeOpacity={0.42} strokeWidth={2.5}>{Array.from({ length: 19 }, (_, i) => <path key={i} d={`M0 ${VY}L${(i - 9) * 190} ${VY + 480}`} />)}{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M-560 ${VY + 474 / (1 + i * 0.36)}H560`} />)}</g>
          <path d={`M-8 ${VY}L-150 1930H150L8 ${VY}Z`} fill="#fff1b8" opacity={0.55} />
          <g transform={`translate(0 ${VY - 2})`}><circle r={150} fill="#fffdf2" /><SolGrande k={0.4} /></g>
          {[...datos].reverse().map(({ id, f, w, t, b, k, tinta, foto, ancho }) => {
            const hueco = f(w, t, b);
            const q = 0.93;
            return (
              <g key={id}>
                <clipPath id={`muro-${id}`}><path d={`${plano}${hueco}`} clipRule="evenodd" /></clipPath><clipPath id={`alto-${id}`}><rect x={-900} y={0} width={1800} height={b} /></clipPath><clipPath id={`fondo-${id}`}><rect x={-900} y={0} width={1800} height={VY + (b - VY) * q} /></clipPath>
                <g clipPath={`url(#fondo-${id})`}><path d={`${plano}${f(w * q, VY + (t - VY) * q, VY + (b - VY) * q)}`} fillRule="evenodd" fill={tinta} /></g>
                <path d={`M${-w} ${b}L${-w * q} ${VY + (b - VY) * q}L${-w * 0.4} ${VY + (b - VY) * q}L${-w * 0.4} ${VY}L${-w} ${VY}Z`} fill="none" />
                <g clipPath={`url(#alto-${id})`}><g clipPath={`url(#muro-${id})`}>
                  <path d={plano} fill={T[id].vidrio} />
                  {ancho < 900 ? <Foto id={id} e={foto} ancho={ancho} cx={0} cy={VY - 120 * k} /> : null}
                  <path d={hueco} fill="none" stroke={tinta} strokeWidth={112 * k} />
                  <path d={hueco} fill="none" stroke={CREMA} strokeWidth={98 * k} strokeDasharray={`${34 * k} ${5 * k}`} />
                  <path d={hueco} fill="none" stroke={T[id].vidrio} strokeWidth={98 * k} strokeDasharray={`${34 * k} ${44 * k}`} />
                  <path d={hueco} fill="none" stroke={tinta} strokeWidth={34 * k} /><path d={hueco} fill="none" stroke={ORO} strokeWidth={20 * k} />
                </g></g>
              </g>
            );
          })}
          <g style={{ mixBlendMode: "screen" }}><circle cy={VY} r={640} fill="url(#luz-fondo)" /></g>
          <g style={{ mixBlendMode: "soft-light" }}><Haz cx={0} cy={VY} n={16} o={0.4} /></g>
        </g>
      </g>
    </Lienzo>
  );
};

// Bajo el mismo cielo: la llanura, los seis templos sobre el horizonte y el giro de las estrellas de una noche entera
const Cielo: React.FC = () => {
  const [PX, PY, SUELO] = [540, 1235, 1650];
  const az = (n: string) => random(`cielo-${n}`);
  const fila: [string, number, number, number][] = [["laplata", 540, 262, 0.985], ["budista", 118, 158, 0.92], ["evangelica", 252, 146, 0.9], ["libertad", 372, 112, 0.77], ["ortodoxa", 704, 136, 0.92], ["mezquita", 978, 400, 0.61]];
  return (
    <Lienzo>
      <defs>
        <linearGradient id="noche" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#0a1c3a" /><stop offset="0.45" stopColor="#123a70" /><stop offset="0.68" stopColor="#2f7cc0" /><stop offset="0.8" stopColor="#8fcbeb" /><stop offset="0.86" stopColor="#ffd98a" /></linearGradient>
        <radialGradient id="alba"><stop offset="0" stopColor="#fff3cf" /><stop offset="0.35" stopColor="#ffcf5c" stopOpacity={0.75} /><stop offset="1" stopColor="#ffcf5c" stopOpacity={0} /></radialGradient>
        <linearGradient id="llano" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#1c4a7e" /><stop offset="0.25" stopColor="#10305a" /><stop offset="1" stopColor="#081730" /></linearGradient>
        <linearGradient id="tarde" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#0a1c3a" stopOpacity={0.15} /><stop offset="1" stopColor="#0a1c3a" stopOpacity={0.55} /></linearGradient>
        <clipPath id="sobre"><rect width={1080} height={SUELO} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill="url(#noche)" />
      <g fill="none" strokeLinecap="round" clipPath="url(#sobre)">
        {Array.from({ length: 330 }, (_, i) => {
          const rad = 26 + 1290 * Math.sqrt((i + az(`r${i}`)) / 330);
          const [a, l] = [az(`a${i}`) * Math.PI * 2, 0.5 + az(`l${i}`) * 0.9];
          const [x1, y1, x2, y2] = [PX + rad * Math.cos(a), PY + rad * Math.sin(a), PX + rad * Math.cos(a + l), PY + rad * Math.sin(a + l)];
          const titulo = Math.min(y1, y2) < 840 && Math.max(y1, y2) > 260;
          return <path key={i} d={`M${x1.toFixed(1)} ${y1.toFixed(1)}A${rad.toFixed(1)} ${rad.toFixed(1)} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`} stroke={["#fff6dc", "#bfe3f7", "#fff6dc", "#f6c95a", "#8fcbeb"][Math.floor(az(`c${i}`) * 5)]} strokeWidth={1.2 + az(`w${i}`) ** 3 * 4} opacity={(0.35 + az(`o${i}`) * 0.6) * (titulo ? 0.5 : 1)} />;
        })}
      </g>
      <ellipse cx={540} cy={SUELO} rx={760} ry={330} fill="url(#alba)" />
      <g clipPath="url(#sobre)">
        {fila.map(([id, x, w, b]) => { const h = w * T[id].alto; return <image key={id} href={staticFile(`comercio-fotos/portada/${id}-r.png`)} x={x - w / 2} y={SUELO - h * b} width={w} height={h} style={{ filter: "brightness(.78) saturate(.9) drop-shadow(0 0 5px rgba(255,214,120,.9))", ...(id === "libertad" ? { clipPath: "inset(0 7% 0 0)" } : id === "mezquita" ? { clipPath: "inset(0 37% 0 0)" } : {}) }} />; })}
      </g>
      <rect y={SUELO} width={1080} height={270} fill="url(#llano)" />
      <clipPath id="campo"><rect y={SUELO} width={1080} height={270} /></clipPath>
      <g clipPath="url(#campo)">{Array.from({ length: 41 }, (_, i) => { const a = i - 20; return <path key={i} d={`M${540 + a * 34} ${SUELO}L${540 + a * 190 - 42} 1920H${540 + a * 190 + 42}Z`} fill={i % 2 ? "#3d78b3" : "#f2c14e"} opacity={i % 2 ? 0.42 : 0.3} />; })}</g>
      <rect y={SUELO - 3} width={1080} height={5} fill="#ffe3a0" opacity={0.85} />
    </Lienzo>
  );
};

const Titulo: React.FC<{ noche?: boolean }> = ({ noche }) => (
  <Lienzo>
    <Cursiva x={60} y={366} t={100} color={noche ? ORO : TINTA}>¿En qué</Cursiva>
    <Afiche x={62} y={566} t={236} ancho={846} color={CREMA}>CREEMOS</Afiche>
    <Cursiva x={60} y={644} t={80} color={noche ? ORO : TINTA}>los</Cursiva>
    <Afiche x={62} y={806} t={196} ancho={846} color={noche ? ORO : TINTA}>ARGENTINOS?</Afiche>
  </Lienzo>
);
const Portada: React.FC<{ v: string }> = ({ v }) => (
  <Reloj.Provider value={30}>
    <AbsoluteFill style={{ background: CELESTE }}>
      <Capa src={textura("papel.png")} modo="multiply" />
      {v === "bruma" ? <Bruma /> : v === "campo" ? <Horizonte campo /> : v === "fusion" ? <Horizonte vitral /> : v === "portal" ? <Portal /> : v === "cielo" ? <Cielo /> : v === "signos" ? <Signos /> : v === "caleidoscopio" ? <Caleidoscopio /> : v === "sol" ? <SolVitral /> : v === "rompecabezas" ? <Rompecabezas /> : v === "rosa" ? <Rosa /> : v === "arcos" ? <Arcos /> : <Horizonte />}
      <Titulo noche={v === "cielo"} />
      <Capa src={textura("plastico.png")} opacidad={0.12} />
      <Firma color={v === "cielo" ? CREMA : TINTA} />
    </AbsoluteFill>
  </Reloj.Provider>
);
registerRoot(() => <Composition id="Portadas" component={Portada} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ v: "rosa" }} />);
