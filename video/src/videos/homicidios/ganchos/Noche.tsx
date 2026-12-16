// Gancho 4: la noche. Pedido del autor (21 de diciembre de 2026): "más crudas, medio batman, color fijate vos". Fotos de Buenos
// Aires en blanco y negro duro, lluvia y un solo color, el amarillo de Datina: un reflector que proyecta la cifra en las nubes.
// El área del círculo de luz es la tasa. Sin el murciélago ni nada de la película: solo el clima.
// Las fotos y la luz las prepara scripts/fotos-noche-homicidios.py.
import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { DATINA } from "../../../estilo/datina";
import { Afiche, CREMA, Cursiva, Firma, foto, Fuente, Lienzo, mono, textura } from "../../comercio-afiches/materiales";
import { A0, A1, azar, C0, C1, FUENTE, Golpe, M, ROMPE, sacudida, T0, T1, tope, tramo } from "./comun";

export const NEGRO = "#050608";
export const [CX, CY] = [505, 860];
export const R0 = 432;
const R1 = R0 * Math.sqrt(T1 / T0); // áreas proporcionales a las tasas
const PIE = [1010, 2060]; // desde dónde sale el haz

export const Foto: React.FC<{ id: Parameters<typeof foto>[0]; f: number; en: number; desde: number; origen?: string }> = ({ id, f, en, desde, origen = "50% 50%" }) => {
  const t = Math.max(0, f - en);
  const escala = 1.05 + (desde - 1.05) * (1 - tramo(t, 0, 9)) + 0.0008 * t;
  return <Img src={foto(id)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${escala})`, transformOrigin: origen }} />;
};
// Dos cortinas de agua, con semilla: la de adelante cae más rápido y más larga
const GOTAS = [70, 110].map((n, c) => Array.from({ length: n }, (_, i) => ({ x: azar(`gx${c}${i}`, -60, 1300), y: azar(`gy${c}${i}`, 0, 2300), l: azar(`gl${c}${i}`, 0.6, 1.3) })));
export const Lluvia: React.FC<{ f: number }> = ({ f }) => (
  <Lienzo>
    {GOTAS.map((gs, c) => {
      const [vel, largo] = c ? [92, 62] : [150, 150];
      return <path key={c} d={gs.map((g) => { const y = ((g.y + f * vel) % 2300) - 200; const x = g.x - 0.16 * y; return `M${x.toFixed(0)} ${y.toFixed(0)}l${(-0.16 * largo * g.l).toFixed(0)} ${(largo * g.l).toFixed(0)}`; }).join("")} stroke="#cfe0f2" strokeWidth={c ? 1.6 : 3} strokeOpacity={c ? 0.3 : 0.2} />;
    })}
  </Lienzo>
);
const Luz: React.FC<{ r: number; brillo: number }> = ({ r, brillo }) => {
  // El haz toca el círculo por los dos costados: las tangentes desde el pie
  const [dx, dy] = [CX - PIE[0], CY - PIE[1]];
  const d = Math.hypot(dx, dy);
  const base = Math.atan2(dy, dx);
  const a = Math.asin(r / d);
  const l = Math.sqrt(d * d - r * r);
  const [p, q] = [base - a, base + a].map((t) => `${PIE[0] + l * Math.cos(t)} ${PIE[1] + l * Math.sin(t)}`);
  return (
    <AbsoluteFill style={{ opacity: brillo }}>
      <Lienzo>
        <defs>
          <radialGradient id="haz" gradientUnits="userSpaceOnUse" cx={PIE[0]} cy={PIE[1]} r={d}>
            <stop offset="0" stopColor={DATINA.sol} stopOpacity={0.5} />
            <stop offset="1" stopColor={DATINA.sol} stopOpacity={0.1} />
          </radialGradient>
        </defs>
        <path d={`M${PIE[0]} ${PIE[1]}L${p}L${q}Z`} fill="url(#haz)" />
        <image href={textura("reflector.webp")} x={CX - (600 * r) / 440} y={CY - (600 * r) / 440} width={(1200 * r) / 440} height={(1200 * r) / 440} />
      </Lienzo>
    </AbsoluteFill>
  );
};

const Pregunta: React.FC<{ f: number }> = ({ f }) => {
  const rayo = f < M.seguro ? 0 : 0.8 * Math.exp(-(f - M.seguro) / 2.6);
  return (
    <AbsoluteFill>
      {f < M.mas ? <Foto id="gotica-callao" f={f} en={0} desde={1.9} origen="56% 38%" /> : f < M.seguro ? <Foto id="gotica-corrientes" f={f} en={M.mas} desde={1.5} origen="50% 80%" /> : <Foto id="gotica-cuba" f={f} en={M.seguro} desde={1.45} origen="45% 62%" />}
      <AbsoluteFill style={{ background: "#dfeaf6", opacity: rayo, mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: "#dfeaf6", opacity: rayo * 0.4 }} />
      <Lluvia f={f} />
      <Lienzo>
        <Cursiva x={62} y={410} t={124} color={CREMA}>¿Somos un país</Cursiva>
        <Golpe f={f} en={M.mas} cx={480} cy={640}><Afiche x={64} y={836} t={420} ancho={838} color={CREMA}>MÁS</Afiche></Golpe>
        <Golpe f={f} en={M.seguro} cx={480} cy={1040}><Afiche x={64} y={1262} t={560} ancho={838} color={DATINA.sol}>SEGURO</Afiche></Golpe>
        <Golpe f={f} en={M.que} cx={480} cy={1380} desde={1.4}><Cursiva x={62} y={1412} t={112} color={CREMA}>{`que hace ${A1 - A0} años?`}</Cursiva></Golpe>
      </Lienzo>
    </AbsoluteFill>
  );
};
export const Rotulo: React.FC<{ y: number; op: number; children: string; t?: number }> = ({ y, op, children, t = 38 }) => (
  <text x={64} y={y} fontFamily={mono} fontWeight={700} fontSize={t} fill={CREMA} opacity={op}>{children}</text>
);
const Dato: React.FC<{ f: number }> = ({ f }) => {
  // Apagón, se enciende con "sí", y antes de la última cifra se corta y vuelve mucho más chico
  const corte = M.tres - 9;
  const [prende, vuelve] = [M.si, M.tres];
  const late = 1 + 0.025 * Math.sin(f * 0.9) + 0.02 * Math.sin(f * 2.3);
  const prendida = (f >= prende && f < corte) || f >= vuelve;
  const arranque = f >= vuelve ? tramo(f, vuelve - 1, vuelve + 3) : tramo(f, prende - 1, prende + 3);
  const r = f >= vuelve ? R1 * (1 + 0.45 * Math.exp(-(f - vuelve) / 2.5)) : R0;
  const ciudad = f < prende ? 0.16 : prendida ? 0.85 : 0.22;
  const nueva = f >= vuelve;
  const k = tramo(f, M.siete + 14, M.siete + 22);
  return (
    <AbsoluteFill style={{ background: NEGRO }}>
      <AbsoluteFill style={{ opacity: ciudad }}><Foto id="gotica-cuba" f={f} en={ROMPE - 60} desde={1.05} origen="45% 62%" /></AbsoluteFill>
      {prendida ? <Luz r={r} brillo={arranque * late} /> : null}
      <Lluvia f={f} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,8,0) 62%, rgba(5,6,8,.72) 74%, rgba(5,6,8,.9) 100%)" }} />
      <Lienzo>
        {f < M.a2000 - 2 ? (
          <>
            <Golpe f={f} en={M.homicidios} cx={480} cy={400} desde={1.5}><Cursiva x={62} y={390} t={134} color={CREMA}>En homicidios,</Cursiva></Golpe>
            <Golpe f={f} en={M.si} cx={CX} cy={CY} desde={1.5}><Afiche x={CX - 205} y={1100} t={600} ancho={410} color={NEGRO}>SÍ</Afiche></Golpe>
          </>
        ) : (
          <>
            <Cursiva x={62} y={390} t={132} color={CREMA}>{`En ${f < M.a2025 ? A0 : A1}`}</Cursiva>
            {f < corte ? <Golpe f={f} en={M.siete} cx={CX} cy={CY}><Afiche x={CX - 330} y={1070} t={620} ancho={660} color={NEGRO}>{C0}</Afiche></Golpe> : null}
            {nueva ? (
              <>
                <g opacity={tramo(f, vuelve + 4, vuelve + 12)}>
                  <circle cx={CX} cy={CY} r={R0} fill="none" stroke={CREMA} strokeWidth={5} strokeDasharray="20 16" />
                  <text x={940} y={446} textAnchor="end" fontFamily={mono} fontWeight={700} fontSize={40} fill={CREMA}>{`${A0}: ${C0}`}</text>
                </g>
                <Golpe f={f} en={vuelve} cx={CX} cy={CY} desde={1.6}><Afiche x={CX - 225} y={1003} t={422} ancho={450} color={NEGRO}>{C1}</Afiche></Golpe>
                <Golpe f={f} en={M.menos} cx={480} cy={1400}><Afiche x={64} y={1482} t={214} ancho={838} color={CREMA}>MENOS DE LA MITAD</Afiche></Golpe>
              </>
            ) : null}
            <Rotulo y={nueva ? 1536 : 1400} op={nueva ? tramo(f, vuelve + 4, vuelve + 12) : f < corte ? k : 0} t={nueva ? 31 : 40}>{nueva ? "víctimas cada 100.000 habitantes" : "víctimas de homicidios"}</Rotulo>
            {nueva ? null : <Rotulo y={1456} op={f < corte ? k : 0} t={40}>cada 100.000 habitantes</Rotulo>}
          </>
        )}
      </Lienzo>
      {f >= M.a2000 - 2 ? <Fuente texto={FUENTE.replace("Fuente: ", "")} /> : null}
    </AbsoluteFill>
  );
};
export const Noche: React.FC = () => {
  const f = useCurrentFrame();
  const cam = sacudida(f, [[M.mas, 0.7], [M.seguro, 1.2], [M.que, 0.3], [ROMPE, 0.9], [M.homicidios, 0.35], [M.si, 0.7], [M.siete, 0.8], [M.tres, 1.2], [M.menos, 0.8]]);
  const respira = interpolate(f, [0, 336], [1.03, 1.05], tope);
  return (
    <AbsoluteFill style={{ background: NEGRO }}>
      <AbsoluteFill style={{ transform: cam }}>
        <AbsoluteFill style={{ transform: `scale(${respira})` }}>{f < ROMPE ? <Pregunta f={f} /> : <Dato f={f} />}</AbsoluteFill>
      </AbsoluteFill>
      <Firma color={CREMA} />
    </AbsoluteFill>
  );
};
