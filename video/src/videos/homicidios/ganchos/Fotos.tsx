// Gancho 3: fotos de noche y un bloque rojo. Es el lenguaje de los reels aprobados (comercio-afiches y voto-reel): foto a pantalla
// completa, letra de afiche gastada, cursiva y papel rasgado. El bloque mide de alto lo que vale la tasa, desde el pie de la
// pantalla, y al llegar al último año se desploma.
import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { DATINA } from "../../../estilo/datina";
import { Afiche, Capa, CREMA, Cursiva, Firma, foto, Fuente, Lienzo, mono, textura } from "../../comercio-afiches/materiales";
import { Rasgado } from "../../voto-reel/papeles";
import { A0, A1, azar, C0, C1, FUENTE, Golpe, M, ROMPE, sacudida, T0, T1, tope, tramo } from "./comun";

const ROJO = "#c4161f";
const U = 190; // píxeles por víctima cada 100.000 habitantes
const [ALTO0, ALTO1] = [T0 * U, T1 * U];
const cae = (t: number) => t * t * t;

// Una foto a pantalla completa. `foco`: qué parte queda en el medio. Entra de golpe, muy de cerca, y después avanza despacio
const Foto: React.FC<{ id: Parameters<typeof foto>[0]; f: number; en: number; foco: string; desde?: number; oscuro?: number; luz?: number }> = ({ id, f, en, foco, desde = 1.35, oscuro = 0.45, luz = 1 }) => {
  const t = f - en;
  const escala = 1.06 + (desde - 1.06) * (1 - tramo(t, 0, 9)) + 0.0007 * Math.max(0, t);
  return (
    <AbsoluteFill>
      <Img src={foto(id)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: foco, transform: `scale(${escala})`, filter: `contrast(1.12) brightness(${luz})` }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(6,6,10,${oscuro + 0.2}) 0%, rgba(6,6,10,${oscuro}) 45%, rgba(6,6,10,${oscuro + 0.15}) 100%)` }} />
    </AbsoluteFill>
  );
};
const SOMBRA = { filter: "drop-shadow(0 10px 16px rgba(0,0,0,.6))" };

const Pregunta: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    {f < M.mas ? (
      <Foto id="noche-buenos-aires-desde-la-ees" f={f} en={0} foco="46% 50%" desde={2.6} oscuro={0.05} luz={1.9} />
    ) : f < M.seguro ? (
      <Foto id="noche-calle-cuba" f={f} en={M.mas} foco="42% 50%" oscuro={0.2} luz={1.25} />
    ) : (
      <Foto id="noche-avenida-rivadavia" f={f} en={M.seguro} foco="38% 50%" desde={1.6} oscuro={0.34} />
    )}
    <Lienzo style={SOMBRA}>
      <Cursiva x={62} y={410} t={124} color={CREMA}>¿Somos un país</Cursiva>
      <Golpe f={f} en={M.mas} cx={480} cy={640}><Afiche x={64} y={836} t={420} ancho={838} color={CREMA}>MÁS</Afiche></Golpe>
      <Golpe f={f} en={M.seguro} cx={480} cy={1040}><Afiche x={64} y={1262} t={560} ancho={838} color={DATINA.sol}>SEGURO</Afiche></Golpe>
      <Golpe f={f} en={M.que} cx={480} cy={1380} desde={1.4}><Cursiva x={62} y={1412} t={112} color={CREMA}>{`que hace ${A1 - A0} años?`}</Cursiva></Golpe>
    </Lienzo>
  </AbsoluteFill>
);

// Pedacitos de papel rojo que saltan cuando el bloque golpea
const Astillas: React.FC<{ f: number; en: number; y: number }> = ({ f, en, y }) => {
  const t = (f - en) / 30;
  if (t < 0 || t > 1) return null;
  return (
    <Lienzo>
      {Array.from({ length: 26 }, (_, i) => {
        const x = 1080 * azar(`ax${i}`, 0, 1) + azar(`av${i}`) * 420 * t;
        const r = azar(`ar${i}`, 9, 30);
        const puntas = [0, 1, 2, 3].map((k) => { const a = (k + azar(`ap${i}${k}`, -0.3, 0.3)) * 1.57; return `${r * Math.cos(a)} ${0.6 * r * Math.sin(a)}`; });
        return <path key={i} d={`M${puntas.join("L")}Z`} fill={i % 4 ? ROJO : "#fffaf0"} transform={`translate(${x} ${y - azar(`ah${i}`, 350, 1150) * t + 1900 * t * t}) rotate(${azar(`ag${i}`) * 700 * t})`} />;
      })}
    </Lienzo>
  );
};
const Dato: React.FC<{ f: number }> = ({ f }) => {
  // El bloque baja de arriba y tapa todo, se rasga hasta la altura del primer año y se desploma a la del último
  const lleno = f < M.a2000 - 2;
  const baja = interpolate(f, [M.a2000 - 2, M.a2000 + 8], [1990, ALTO0], { ...tope, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const rebota = f > M.tres + 1 ? 34 * Math.exp(-(f - M.tres - 1) / 3) * Math.abs(Math.sin((f - M.tres - 1) * 0.9)) : 0;
  const alto = f < M.tres - 7 ? baja : interpolate(f, [M.tres - 7, M.tres + 1], [ALTO0, ALTO1], { ...tope, easing: cae }) + rebota;
  const borde = 1920 - alto;
  const cayendo = f >= M.tres - 7;
  const hundido = borde - (1920 - ALTO0);
  return (
    <AbsoluteFill>
      <Foto id="noche-avenida-corrientes" f={f} en={M.a2000 - 2} foco="47.6% 50%" desde={1.25} oscuro={0.12} luz={1.05} />
      <Rasgado borde={lleno ? -80 : borde} tapa="abajo" color={ROJO} semilla="homicidios" />
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(${lleno ? 0 : Math.max(0, borde)}px 0 0 0)` }}><Capa src={textura("plastico.png")} opacidad={0.45} /></div>
      {lleno ? (
        <Lienzo style={SOMBRA}>
          <Golpe f={f} en={M.homicidios} cx={480} cy={480} desde={1.5}><Cursiva x={62} y={540} t={134} color={CREMA}>En homicidios,</Cursiva></Golpe>
          <Golpe f={f} en={M.si} cx={480} cy={960}><Afiche x={64} y={1400} t={820} ancho={660} color={CREMA}>SÍ</Afiche></Golpe>
        </Lienzo>
      ) : (
        <>
          <Lienzo style={SOMBRA}>
            <Cursiva x={62} y={400} t={132} color={CREMA}>{`En ${f < M.a2025 ? A0 : A1}`}</Cursiva>
            {/* la cifra del primer año va pegada al bloque y se hunde con él */}
            <g transform={`translate(0 ${cayendo ? hundido * 1.75 : 0}) rotate(${cayendo ? 5 * tramo(f, M.tres - 7, M.tres + 1, cae) : 0} 480 1000)`}>
              <Golpe f={f} en={M.siete} cx={480} cy={860}><Afiche x={64} y={1180} t={800} ancho={838} color={CREMA}>{C0}</Afiche></Golpe>
              {cayendo ? null : (
                <g fontFamily={mono} fontWeight={700} fontSize={43} fill={CREMA} transform={`translate(0 ${20 * (1 - tramo(f, M.siete + 14, M.siete + 22))})`} opacity={tramo(f, M.siete + 14, M.siete + 22)}>
                  <text x={64} y={1410}>víctimas de homicidios</text>
                  <text x={64} y={1464}>cada 100.000 habitantes</text>
                </g>
              )}
            </g>
            {f >= M.tres ? (
              <g opacity={tramo(f, M.tres + 2, M.tres + 8)}>
                <path d={`M64 ${1920 - ALTO0}H902`} stroke={CREMA} strokeWidth={6} strokeDasharray="20 16" />
                <text x={902} y={1920 - ALTO0 - 22} textAnchor="end" fontFamily={mono} fontWeight={700} fontSize={40} fill={CREMA}>{`${A0}: ${C0}`}</text>
              </g>
            ) : null}
            <Golpe f={f} en={M.tres + 1} cx={480} cy={860}><Afiche x={64} y={1106} t={780} ancho={838} color={DATINA.sol}>{C1}</Afiche></Golpe>
            <Golpe f={f} en={M.menos} cx={480} cy={1390}><Afiche x={64} y={1462} t={236} ancho={838} color={CREMA}>MENOS DE LA MITAD</Afiche></Golpe>
            {f >= M.tres + 4 ? <text x={64} y={1524} fontFamily={mono} fontWeight={700} fontSize={31} fill={CREMA} opacity={tramo(f, M.tres + 4, M.tres + 12)}>víctimas cada 100.000 habitantes</text> : null}
          </Lienzo>
          <Fuente texto={FUENTE.replace("Fuente: ", "")} />
          <Astillas f={f} en={M.tres + 1} y={1920 - ALTO1} />
        </>
      )}
    </AbsoluteFill>
  );
};
export const Fotos: React.FC = () => {
  const f = useCurrentFrame();
  const cam = sacudida(f, [[M.mas, 0.7], [M.seguro, 1.1], [M.que, 0.3], [ROMPE + 3, 1], [M.homicidios, 0.35], [M.si, 0.8], [M.siete, 0.8], [M.tres + 1, 1.3], [M.menos, 0.8]]);
  const tapa = interpolate(f, [ROMPE - 5, ROMPE + 3], [-60, 2000], { ...tope, easing: cae });
  return (
    <AbsoluteFill style={{ background: "#08080c" }}>
      <AbsoluteFill style={{ transform: cam }}>
        <AbsoluteFill style={{ transform: "scale(1.03)" }}>
          {f < ROMPE + 3 ? (
            <>
              <Pregunta f={f} />
              {f >= ROMPE - 5 ? <Rasgado borde={tapa} tapa="arriba" color={ROJO} semilla="cae" /> : null}
            </>
          ) : <Dato f={f} />}
        </AbsoluteFill>
      </AbsoluteFill>
      <Firma color={CREMA} />
    </AbsoluteFill>
  );
};
