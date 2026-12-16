// Gancho 1: el vidrio. La pregunta está pintada en un vidrio que recibe tres golpes y estalla. Atrás, la Argentina detrás de otro
// vidrio, con diez golpes por cada víctima cada 100.000 habitantes: los de 2000 contra los del último año.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DATINA } from "../../../estilo/datina";
import { ANCHO_MAPA, CONTORNO } from "../muestras/Muestras";
import { A0, A1, azar, C0, C1, Estirada, FUENTE, Golpe, M, Nota, ROMPE, sacudida, tramo } from "./comun";
import golpes from "./golpes.json";

const NEGRO = "#0c1016";
const BLANCO = "#f4f8fc";
const FRIO = "#9cc7ec";
type Pt = [number, number];

// ─── El estallido: anillos y rayos desde el golpe, corridos con semilla. Las grietas y los pedazos usan los mismos bordes ───
const CENTRO: Pt = [600, 1010];
const ANILLOS = [0, 95, 215, 390, 620, 930, 1500];
const RAYOS = 15;
const V: Pt[][] = ANILLOS.map((r, i) =>
  Array.from({ length: RAYOS }, (_, s) => {
    const a = ((s + azar(`a${s}`, -0.32, 0.32) + azar(`b${i}-${s}`, -0.13, 0.13)) / RAYOS) * 2 * Math.PI;
    const q = r * (1 + azar(`r${i}-${s}`, -0.2, 0.2));
    return [CENTRO[0] + q * Math.cos(a), CENTRO[1] + q * Math.sin(a)];
  }),
);
const PEDAZOS: Pt[][] = ANILLOS.slice(1).flatMap((_, i) =>
  Array.from({ length: RAYOS }, (__, s) => {
    const n = (s + 1) % RAYOS;
    return i === 0 ? [CENTRO, V[1][s], V[1][n]] : [V[i][s], V[i + 1][s], V[i + 1][n], V[i][n]];
  }),
);
const Grietas: React.FC<{ f: number }> = ({ f }) => {
  // Tres golpes: cada uno lleva la rotura más lejos, casi toda en 2 cuadros
  const llega = 1.4 * tramo(f, 2, 5) + 1.5 * tramo(f, M.mas, M.mas + 3) + 3.2 * tramo(f, M.seguro, M.seguro + 4);
  return (
    <g fill="none" stroke="#fff" strokeLinejoin="round">
      {Array.from({ length: RAYOS }, (_, s) =>
        ANILLOS.slice(1).map((__, i) => {
          const k = Math.max(0, Math.min(1, llega - i));
          if (!k) return null;
          const [a, b] = [V[i][s], V[i + 1][s]];
          const p = [a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])];
          return (
            <g key={`${s}-${i}`}>
              <path d={`M${a[0] + 5} ${a[1] + 5}L${p[0] + 5} ${p[1] + 5}`} stroke="#0b2f55" strokeWidth={5} opacity={0.45} />
              <path d={`M${a}L${p}`} strokeWidth={6 - 0.6 * i} opacity={0.95} />
              {k === 1 && azar(`c${i}-${s}`, 0, 1) < 0.72 ? <path d={`M${b}L${V[i + 1][(s + 1) % RAYOS]}`} strokeWidth={3.5} opacity={0.85} /> : null}
            </g>
          );
        }),
      )}
      {f >= 3 ? <circle cx={CENTRO[0]} cy={CENTRO[1]} r={16 + 12 * tramo(f, M.seguro, M.seguro + 3)} fill={NEGRO} strokeWidth={7} /> : null}
    </g>
  );
};
const Cartel: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
    <defs>
      <linearGradient id="vidrio" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3f8bcd" />
        <stop offset="0.45" stopColor={DATINA.celesteFuerte} />
        <stop offset="1" stopColor="#1f5c96" />
      </linearGradient>
    </defs>
    <rect x={-60} y={-60} width={1200} height={2040} fill="url(#vidrio)" />
    <path d="M-100 700L700 -100H930L-100 930ZM-100 1500L1180 220V300L-100 1580Z" fill="#fff" opacity={0.08} />
    <Estirada x={64} y={478} ancho={880} alto={130} color={BLANCO}>¿SOMOS UN PAÍS</Estirada>
    <Golpe f={f} en={M.mas} cx={500} cy={700}>
      <Estirada x={62} y={860} ancho={890} alto={290} color={BLANCO}>MÁS</Estirada>
    </Golpe>
    <Golpe f={f} en={M.seguro} cx={500} cy={1080}>
      <Estirada x={62} y={1270} ancho={890} alto={370} color={DATINA.sol}>SEGURO</Estirada>
    </Golpe>
    <Golpe f={f} en={M.que} cx={500} cy={1400} desde={1.4}>
      <Estirada x={62} y={1475} ancho={890} alto={150} color={BLANCO}>{`QUE HACE ${A1 - A0} AÑOS?`}</Estirada>
    </Golpe>
    <Grietas f={f} />
  </svg>
);
const Estallido: React.FC<{ f: number }> = ({ f }) => {
  // El golpe con pausa: cuatro cuadros abierto apenas, y recién ahí vuela
  const q = f - ROMPE;
  const t = q < 4 ? 0.012 * (q + 1) : 0.05 + (q - 3) / 30;
  if (t > 1.1) return null;
  return (
    <AbsoluteFill style={{ perspective: 1100, perspectiveOrigin: "55% 52%" }}>
      {PEDAZOS.map((p, i) => {
        const c = [p.reduce((s, v) => s + v[0], 0) / p.length, p.reduce((s, v) => s + v[1], 0) / p.length];
        const [dx, dy] = [c[0] - CENTRO[0], c[1] - CENTRO[1]];
        const d = Math.hypot(dx, dy);
        const cerca = Math.exp(-d / 600);
        const vel = 500 + 900 * cerca;
        const x = (dx / d) * vel * t + azar(`px${i}`) * 160 * t;
        const y = (dy / d) * vel * t + 1500 * t * t;
        const z = (500 + 1500 * cerca + azar(`pz${i}`) * 500) * t;
        const [rx, ry, rz] = [azar(`rx${i}`) * 420 * t, azar(`ry${i}`) * 420 * t, azar(`rz${i}`) * 160 * t];
        const luz = Math.cos((rx * Math.PI) / 180) * Math.cos((ry * Math.PI) / 180);
        if (z > 1050 || c[0] + x < -900 || c[0] + x > 2000 || c[1] + y > 3200) return null;
        return (
          <AbsoluteFill
            key={i}
            style={{
              clipPath: `polygon(${p.map((v) => `${v[0]}px ${v[1]}px`).join(",")})`,
              transformOrigin: `${c[0]}px ${c[1]}px`,
              transform: `translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
              filter: `brightness(${0.45 + 0.75 * Math.abs(luz)})`,
            }}
          >
            <Cartel f={ROMPE} />
            <svg width={1080} height={1920} style={{ position: "absolute" }}>
              <path d={`M${p.join("L")}Z`} fill={luz < 0 ? "#bfe0fb" : "#fff"} fillOpacity={luz < 0 ? 0.55 : 0.05} stroke="#fff" strokeWidth={6} strokeOpacity={0.9} />
            </svg>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

// ─── El vidrio de los golpes, de 890 x 860 ──────────────────────────────────────────────────────────────────────
type G = { x: number; y: number; f: number };
const formaDe = (id: string) => {
  const n = 7 + Math.floor(azar(`n${id}`, 0, 4));
  const pts = Array.from({ length: n }, (_, i) => {
    const a = ((i + azar(`g${id}${i}`, -0.35, 0.35)) / n) * 2 * Math.PI;
    const l = 38 + 85 * Math.pow(azar(`l${id}${i}`, 0, 1), 1.6);
    const q = a + azar(`q${id}${i}`, -0.22, 0.22);
    return [
      [0.3 * l * Math.cos(a), 0.3 * l * Math.sin(a)],
      [l * Math.cos(q), l * Math.sin(q)],
    ];
  });
  const lejos = (p: number[]) => p.map((k) => k * 1.4);
  return {
    rayos: pts.map(([a, b]) => `M0 0L${a}L${b}`).join(""),
    red: pts.map(([a], i) => (azar(`w${id}${i}`, 0, 1) < 0.75 ? `M${lejos(a)}L${lejos(pts[(i + 1) % n][0])}` : "")).join(""),
  };
};
const FORMAS_A = golpes.antes.map((_, i) => formaDe(`a${i}`));
const FORMAS_B = golpes.ahora.map((_, i) => formaDe(`b${i}`));
const Vidriera: React.FC<{ f: number; gs: G[]; formas: typeof FORMAS_A; id: string; mapa: string }> = ({ f, gs, formas, id, mapa }) => {
  const e = 0.8;
  return (
    <g>
      <clipPath id={`v${id}`}>
        <rect width={890} height={860} />
      </clipPath>
      <rect width={890} height={860} fill="#13263a" />
      <g clipPath={`url(#v${id})`}>
        <path d={CONTORNO} transform={`translate(${(890 - ANCHO_MAPA * e) / 2} 30) scale(${e})`} fill={mapa} stroke={mapa} strokeWidth={1.5} />
        <path d="M-50 520L520 -50H700L-50 700ZM300 900L950 250V330L380 900Z" fill="#fff" opacity={0.07} />
        {gs.map((g, i) => {
          const t = f - g.f;
          if (t < 0) return null;
          return (
            <g key={i} transform={`translate(${g.x} ${g.y}) scale(${t === 0 ? 0.6 : 1})`} fill="none" stroke="#fff" strokeLinejoin="round">
              {t < 3 ? <circle r={46 + 26 * t} fill="#fff" stroke="none" opacity={0.5 - 0.16 * t} /> : null}
              <path d={formas[i].rayos} strokeWidth={3.6} opacity={0.95} />
              <path d={formas[i].red} strokeWidth={2.4} opacity={0.8} />
              <circle r={9} fill={NEGRO} strokeWidth={5} />
            </g>
          );
        })}
      </g>
      <rect width={890} height={860} fill="none" stroke={FRIO} strokeWidth={5} />
    </g>
  );
};
const Cuenta: React.FC<{ f: number }> = ({ f }) => {
  const k = tramo(f, M.en2025 - 2, M.en2025 + 9);
  const mix = (a: number, b: number) => a + (b - a) * k;
  const e = mix(1, 0.485);
  if (f < M.a2000 - 2)
    return (
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Golpe f={f} en={M.homicidios} cx={500} cy={420}>
          <Estirada x={58} y={560} ancho={890} alto={190} color={BLANCO}>EN HOMICIDIOS,</Estirada>
        </Golpe>
        <Golpe f={f} en={M.si} cx={500} cy={800}>
          <Estirada x={62} y={1300} ancho={760} alto={480} color={DATINA.sol}>SÍ</Estirada>
        </Golpe>
      </svg>
    );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Nota x={62} y={mix(410, 480)} t={mix(76, 64)} color={FRIO} mono>{A0}</Nota>
      <Golpe f={f} en={M.siete} cx={mix(620, 270)} cy={mix(400, 640)}>
        <Estirada x={mix(330, 60)} y={mix(600, 800)} ancho={mix(616, 430)} alto={mix(290, 270)} color={BLANCO}>{C0}</Estirada>
      </Golpe>
      <g transform={`translate(60 ${mix(645, 850)}) scale(${e})`}>
        <Vidriera f={f} gs={golpes.antes} formas={FORMAS_A} id="a" mapa="#4f93cf" />
      </g>
      {k > 0 ? (
        <>
          <g opacity={k}>
            <Nota x={62} y={330} t={42} color={BLANCO}>Víctimas de homicidios</Nota>
            <Nota x={62} y={384} t={42} color={BLANCO}>cada 100.000 habitantes</Nota>
          </g>
          <g transform={`translate(${(1 - k) * 700} 0)`}>
            <Nota x={522} y={480} t={64} color={DATINA.sol} mono>{A1}</Nota>
            <Golpe f={f} en={M.tres} cx={735} cy={660}>
              <Estirada x={520} y={800} ancho={430} alto={270} color={DATINA.sol}>{C1}</Estirada>
            </Golpe>
            <g transform="translate(518 850) scale(0.485)">
              <Vidriera f={f} gs={golpes.ahora} formas={FORMAS_B} id="b" mapa={DATINA.sol} />
            </g>
          </g>
        </>
      ) : null}
      <Golpe f={f} en={M.menos} cx={500} cy={1400}>
        <Estirada x={58} y={1470} ancho={890} alto={165} color={BLANCO}>MENOS DE LA MITAD</Estirada>
      </Golpe>
      <Nota x={62} y={1537} t={32} color="#c9d6e3">10 golpes = 1 víctima cada 100.000 habitantes</Nota>
      <Nota x={62} y={1586} t={28} color="#9fb0c0">{FUENTE}</Nota>
    </svg>
  );
};
export const Vidrio: React.FC = () => {
  const f = useCurrentFrame();
  const lluvia = [...golpes.antes, ...golpes.ahora].map((g) => [g.f, 0.09] as [number, number]);
  const cam = sacudida(f, [[3, 0.35], [M.mas, 0.6], [M.seguro, 1], [ROMPE + 3, 1], [M.homicidios, 0.4], [M.si, 0.6], [M.siete, 0.7], [M.tres, 0.7], [M.menos, 1], ...lluvia]);
  return (
    <AbsoluteFill style={{ background: NEGRO }}>
      <AbsoluteFill style={{ transform: cam }}>
        {f >= ROMPE ? (
          <>
            <Cuenta f={f} />
            <Estallido f={f} />
          </>
        ) : (
          <Cartel f={f} />
        )}
      </AbsoluteFill>
      {/* Un solo destello en todo el gancho */}
      {f === ROMPE ? <AbsoluteFill style={{ background: "#fff", opacity: 0.75 }} /> : null}
    </AbsoluteFill>
  );
};
