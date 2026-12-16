// Gancho 2: el desgarro. Las palabras se pegan a los golpes, como afiches, y la hoja se rompe al medio. La cifra de 2000 es un
// papel tan alto como su tasa: al llegar al último año le arrancan lo que bajó. Dentro de la paleta de Datina, sobre papel claro.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DATINA } from "../../../estilo/datina";
import { Papel } from "../../../estilo/papel";
import { A0, A1, azar, C0, C1, Estirada, FUENTE, Golpe, M, Nota, ROMPE, sacudida, T0, T1, tramo } from "./comun";

const TINTA = "#14181e";
const HOJA = "#f7f1e0";
const FIBRA = "#fffdf6";
type Pt = [number, number];
// Un borde arrancado: puntos cada `paso` px, corridos con semilla
const borde = (a: Pt, b: Pt, id: string, amp = 9, paso = 17): Pt[] => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(2, Math.round(l / paso));
  const [nx, ny] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    const q = (azar(`${id}${i}`) + 1.6 * azar(`${id}g${Math.floor(i / 4)}`)) * amp * (i === 0 || i === n ? 0.3 : 1);
    return [a[0] + k * (b[0] - a[0]) + q * nx, a[1] + k * (b[1] - a[1]) + q * ny];
  });
};
const d = (p: Pt[]) => `M${p.map((v) => `${v[0].toFixed(1)} ${v[1].toFixed(1)}`).join("L")}Z`;
const tira = (x: number, y: number, w: number, h: number, id: string, amp = 5) =>
  d([...borde([x, y], [x + w, y], `${id}1`, amp), ...borde([x + w, y], [x + w, y + h], `${id}2`, amp), ...borde([x + w, y + h], [x, y + h], `${id}3`, amp), ...borde([x, y + h], [x, y], `${id}4`, amp)]);
// Una tira de papel con el borde blanco de la fibra y su sombra
const Tira: React.FC<{ x: number; y: number; w: number; h: number; color: string; id: string }> = ({ x, y, w, h, color, id }) => (
  <>
    <path d={tira(x, y, w, h, id)} transform="translate(9 15)" fill={TINTA} opacity={0.28} />
    <path d={tira(x - 7, y - 7, w + 14, h + 14, `${id}f`, 7)} fill={FIBRA} />
    <path d={tira(x, y, w, h, id)} fill={color} />
  </>
);
const Pregunta: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <Papel />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform="rotate(-2 500 400)">
        <Tira x={50} y={345} w={900} h={195} color={TINTA} id="p" />
        <Estirada x={80} y={510} ancho={840} alto={112} color={HOJA}>¿SOMOS UN PAÍS</Estirada>
      </g>
      <Golpe f={f} en={M.mas} cx={500} cy={730} giro={1.5}>
        <Tira x={50} y={540} w={900} h={365} color={DATINA.celesteFuerte} id="m" />
        <Estirada x={90} y={870} ancho={820} alto={235} color={HOJA}>MÁS</Estirada>
      </Golpe>
      <Golpe f={f} en={M.seguro} cx={500} cy={1090} giro={-2.5}>
        <Tira x={35} y={900} w={925} h={390} color={DATINA.sol} id="s" />
        <Estirada x={70} y={1255} ancho={855} alto={320} color={TINTA}>SEGURO</Estirada>
      </Golpe>
      <Golpe f={f} en={M.que} cx={500} cy={1400} giro={1.5} desde={1.5}>
        <Tira x={60} y={1318} w={885} h={210} color={TINTA} id="q" />
        <Estirada x={90} y={1490} ancho={825} alto={120} color={HOJA}>{`QUE HACE ${A1 - A0} AÑOS?`}</Estirada>
      </Golpe>
    </svg>
  </AbsoluteFill>
);
const RAJA = borde([640, -60], [430, 1980], "raja", 20, 24);
const poli = (p: Pt[]) => `polygon(${p.map((v) => `${v[0]}px ${v[1]}px`).join(",")})`;
const Rota: React.FC<{ f: number }> = ({ f }) => {
  const q = f - ROMPE;
  if (q > 17) return null;
  // Cuatro cuadros de tironeo y después se va de golpe
  const k = q < 4 ? 0.018 * (q + 1) : 0.07 + 0.93 * Math.pow(Math.min(1, (q - 3) / 13), 1.7);
  return (
    <>
      {[-1, 1].map((s) => {
        const lejos: Pt[] = s < 0 ? [[-200, 1980], [-200, -60]] : [[1300, 1980], [1300, -60]];
        const fibra: Pt[] = [...RAJA.map(([x, y], i): Pt => [x - s * (14 + 10 * azar(`fi${i}`)), y]), ...lejos];
        return (
          <AbsoluteFill key={s} style={{ transform: `translate(${s * 1150 * k}px, ${160 * k * k}px) rotate(${s * 16 * k}deg)`, transformOrigin: "50% 100%", filter: `drop-shadow(${-s * 12}px 14px 14px rgba(20,24,30,.45))` }}>
            <AbsoluteFill style={{ clipPath: poli(fibra), background: FIBRA }} />
            <AbsoluteFill style={{ clipPath: poli([...RAJA, ...lejos]) }}>
              <Pregunta f={ROMPE} />
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })}
    </>
  );
};

// ─── El papel de la cifra: 122 px por víctima ───────────────────────────────────────────────────────────────────
const U = 122;
const PISO = 1500;
const [X, W] = [60, 890];
const ALTO0 = T0 * U;
const CORTE = PISO - T1 * U;
const LINEA = borde([X - 14, CORTE], [X + W + 14, CORTE], "corte", 11, 19);
const ARRIBA = d([...LINEA, [X + W + 40, PISO - ALTO0 - 40], [X - 40, PISO - ALTO0 - 40]]);
const ABAJO = d([...LINEA, [X + W + 40, PISO + 5], [X - 40, PISO + 5]]);
// La fibra blanca que queda a la vista en cada lado del corte
const fibraDe = (lado: number) => d([...LINEA, ...LINEA.map(([x, y], i): Pt => [x, y + lado * (13 + 9 * azar(`f${lado}${i}`))]).reverse()]);
const Cifra: React.FC = () => (
  <>
    <rect x={X} y={PISO - ALTO0} width={W} height={ALTO0} fill={HOJA} />
    <Estirada x={X + 45} y={PISO - 90} ancho={W - 90} alto={ALTO0 - 175} color={TINTA}>{C0}</Estirada>
  </>
);
const Dato: React.FC<{ f: number }> = ({ f }) => {
  if (f < M.a2000 - 2)
    return (
      <AbsoluteFill style={{ background: DATINA.celeste }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <Golpe f={f} en={M.homicidios} cx={500} cy={560} giro={-2}>
            <Tira x={55} y={440} w={890} h={240} color={TINTA} id="h" />
            <Estirada x={85} y={635} ancho={830} alto={150} color={HOJA}>EN HOMICIDIOS,</Estirada>
          </Golpe>
          <Golpe f={f} en={M.si} cx={500} cy={1000} giro={2}>
            <Tira x={200} y={700} w={600} h={600} color={DATINA.sol} id="si" />
            <Estirada x={260} y={1240} ancho={480} alto={370} color={TINTA}>SÍ</Estirada>
          </Golpe>
        </svg>
      </AbsoluteFill>
    );
  const raja = tramo(f, M.tres - 10, M.tres - 1, (t) => t);
  const suelta = f >= M.tres;
  const t = Math.max(0, f - M.tres) / 30;
  const sube = tramo(f, M.siete - 3, M.siete + 2);
  return (
    <AbsoluteFill style={{ background: DATINA.celeste }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <clipPath id="arr"><path d={ARRIBA} /></clipPath>
          <clipPath id="aba"><path d={ABAJO} /></clipPath>
        </defs>
        <Estirada x={62} y={405} ancho={290} alto={125} color={TINTA}>{String(f < M.a2025 ? A0 : A1)}</Estirada>
        <Nota x={390} y={330} t={42} color={TINTA}>Víctimas de homicidios</Nota>
        <Nota x={390} y={384} t={42} color={TINTA}>cada 100.000 habitantes</Nota>
        {suelta ? <rect x={X} y={PISO - ALTO0} width={W} height={ALTO0} fill="none" stroke={TINTA} strokeWidth={4} strokeDasharray="16 14" opacity={0.55} /> : null}
        {suelta ? <Nota x={X + 28} y={PISO - ALTO0 + 62} t={42} color={TINTA}>{`${A0}: ${C0}`}</Nota> : null}
        {f >= M.siete - 3 ? (
          <g transform={`translate(0 ${(1 - sube) * 1500})`}>
            {suelta ? <g clipPath="url(#aba)"><Cifra /></g> : <Cifra />}
            {suelta ? <path d={fibraDe(1)} fill={FIBRA} /> : null}
            {suelta && t < 1 ? (
              <g transform={`translate(${900 * t * t + 160 * t} ${-520 * t + 1900 * t * t}) rotate(${6 + 75 * t} ${X + W} ${CORTE})`}>
                <g clipPath="url(#arr)"><Cifra /></g>
                <path d={fibraDe(-1)} fill={FIBRA} />
              </g>
            ) : null}
            {raja > 0 && !suelta ? <path d={`M${LINEA.slice(0, Math.max(2, Math.ceil(raja * LINEA.length))).join("L")}`} fill="none" stroke={DATINA.celeste} strokeWidth={13} strokeLinejoin="round" /> : null}
          </g>
        ) : null}
        <Golpe f={f} en={M.tres + 6} cx={505} cy={1290} giro={-2}>
          <Tira x={170} y={1120} w={670} h={345} color={DATINA.sol} id="t" />
          <Estirada x={220} y={1425} ancho={570} alto={260} color={TINTA}>{C1}</Estirada>
        </Golpe>
        <Golpe f={f} en={M.menos + 2} cx={500} cy={870} giro={2}>
          <Tira x={45} y={765} w={915} h={215} color={TINTA} id="mm" />
          <Estirada x={78} y={940} ancho={850} alto={135} color={HOJA}>MENOS DE LA MITAD</Estirada>
        </Golpe>
        <Nota x={62} y={1580} t={30} color={TINTA}>{FUENTE}</Nota>
      </svg>
    </AbsoluteFill>
  );
};
export const Desgarro: React.FC = () => {
  const f = useCurrentFrame();
  const cam = sacudida(f, [[0, 0.3], [M.mas, 0.6], [M.seguro, 1], [M.que, 0.35], [ROMPE + 3, 0.8], [M.homicidios, 0.4], [M.si, 0.6], [M.siete, 1], [M.tres, 1], [M.menos + 2, 1]]);
  return (
    <AbsoluteFill style={{ background: DATINA.celeste }}>
      <AbsoluteFill style={{ transform: cam }}>
        {f >= ROMPE ? (
          <>
            <Dato f={f} />
            <Rota f={f} />
          </>
        ) : (
          <AbsoluteFill style={{ transform: "scale(1.04)" }}>
            <Pregunta f={f} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
