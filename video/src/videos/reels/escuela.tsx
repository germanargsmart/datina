// Las piezas del formato de los últimos reels del autor (exportaciones, socio comercial, el voto, Neuquén y separados),
// sacadas de los videos publicados, cuadro por cuadro (24 de diciembre de 2026):
// - un color lleno por escena, con rayones de plástico encima de todo,
// - la palabra que importa en la letra de molde, estirada al ancho y con la tinta saltada, y el resto en cursiva, con
//   las mismas palabras de la voz, cada renglón cuando se dice,
// - un objeto de verdad que mide el dato (acá, el lápiz: su largo es el sueldo, contra una regla de madera),
// - papel rasgado entre dos fondos y etiquetas pegadas un poco torcidas.
// Los materiales salen de scripts/texturas-escuela.py (public/collage/escuela/).
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile } from "remotion";
import { LogoDatina } from "../../estilo/datina";
import { SolDeMayo } from "../../estilo/sol";
import { CREMA, mono, piazzolla, saira } from "../salarios-collage/afiche";

const tope = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const mat = (n: string) => staticFile(`collage/escuela/${n}`);
export const X = 72; // el margen de todo lo escrito
export const ANCHO = 850; // el ancho de los renglones de molde
const TINTA = "#15171b";

// Los materiales que van como máscara: escondidos en el cuadro para que Remotion los espere (no espera a los del CSS)
export const Materiales: React.FC = () => (
  <div style={{ position: "absolute", opacity: 0, width: 1, height: 1, overflow: "hidden" }}>
    <Img src={mat("gastado.png")} />
  </div>
);
export const Rayones: React.FC = () => <Img src={mat("rayones.png")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />;
export const Pizarron: React.FC = () => <Img src={mat("pizarron.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />;

// ---------- movimiento
const rebote = Easing.out(Easing.back(1.3));
// Cae de más cerca y se clava en su lugar, en 8 cuadros
export const Clava: React.FC<{ t: number; en: number; origen?: string; desde?: number; children: React.ReactNode }> = ({ t, en, origen = "40% 40%", desde = 1.7, children }) => {
  if (en > 0 && t < en) return null;
  const p = en <= 0 ? 1 : Math.min(1, (t - en) / 0.25);
  return <AbsoluteFill style={{ transform: `scale(${desde + (1 - desde) * rebote(p)})`, transformOrigin: origen, opacity: Math.min(1, 0.35 + p * 1.6) }}>{children}</AbsoluteFill>;
};
// Entra deslizándose desde un borde y frena con un pasito de más
export const Desliza: React.FC<{ t: number; en: number; dx?: number; dy?: number; dur?: number; giro?: number; origen?: string; children: React.ReactNode }> = ({ t, en, dx = 0, dy = 0, dur = 0.42, giro = 0, origen, children }) => {
  if (en > 0 && t < en) return null;
  const q = en <= 0 ? 0 : 1 - Easing.out(Easing.back(0.9))(Math.min(1, (t - en) / dur));
  return <AbsoluteFill style={{ transform: `translate(${dx * q}px, ${dy * q}px) rotate(${giro * q}deg)`, transformOrigin: origen }}>{children}</AbsoluteFill>;
};

// ---------- la letra
export type Renglon = { en: number; txt: string; tam: number; color: string; molde?: boolean; ancho?: number; x?: number; junto?: boolean; late?: number };
const conTilde = /[ÁÉÍÓÚ]/;
// Los renglones se apilan solos desde `y`: cada uno entra cuando se dice. `junto`: comparte el renglón con el anterior.
// `late`: ya está desde el comienzo (la portada) y pega un salto cuando se dice
export const Titulo: React.FC<{ t: number; y: number; renglones: Renglon[] }> = ({ t, y, renglones }) => {
  let arriba = y;
  let base = y;
  return (
    <>
      {renglones.map((r, i) => {
        if (!r.junto) {
          // el alto del renglón es el del más alto de los que lo comparten
          let hasta = i + 1;
          while (renglones[hasta]?.junto) hasta++;
          const alto = Math.max(...renglones.slice(i, hasta).map((q) => (q.molde ? (conTilde.test(q.txt) ? 0.95 : 0.73) : 0.8) * q.tam));
          base = arriba + alto;
          arriba = base + (r.molde ? (r.txt.includes(",") ? 0.17 : 0.09) : 0.24) * r.tam;
        }
        const yBase = base;
        const pulso = r.late !== undefined && t >= r.late ? Math.sin(Math.PI * Math.min(1, (t - r.late) / 0.3)) * 0.05 : 0;
        const letra = (
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <text
              x={r.x ?? X}
              y={yBase}
              fontFamily={r.molde ? saira : piazzolla}
              fontStyle={r.molde ? undefined : "italic"}
              fontWeight={r.molde ? 900 : 800}
              fontSize={r.tam}
              fill={r.color}
              letterSpacing={-0.01 * r.tam}
              textLength={r.molde ? (r.ancho ?? ANCHO) : undefined}
              lengthAdjust={r.molde ? "spacingAndGlyphs" : undefined}
            >
              {r.txt}
            </text>
          </svg>
        );
        const origen = `${(r.x ?? X) + 330}px ${yBase - 0.35 * r.tam}px`;
        return (
          <AbsoluteFill key={i} style={{ transform: `scale(${1 + pulso})`, transformOrigin: origen, filter: "drop-shadow(0 7px 9px rgba(0,0,0,.33))" }}>
            {r.molde ? (
              <Clava t={t} en={r.en} origen={origen}>
                <AbsoluteFill style={{ maskImage: `url(${mat("gastado.png")})`, maskSize: "1400px 1400px", maskPosition: `${-Math.floor(random(r.txt) * 1400)}px ${-Math.floor(random(`${r.txt}y`) * 1400)}px` }}>{letra}</AbsoluteFill>
              </Clava>
            ) : (
              <Desliza t={t} en={r.en} dx={-60} dur={0.25}>
                {letra}
              </Desliza>
            )}
          </AbsoluteFill>
        );
      })}
    </>
  );
};
export const Firma: React.FC<{ color: string; t: number }> = ({ color, t }) => (
  <div style={{ position: "absolute", left: X - 8, top: 190, display: "flex", alignItems: "center", gap: 12 }}>
    <SolDeMayo t={t} tamano={74} />
    <LogoDatina alto={38} color={color} />
  </div>
);
// La nota (qué mide, unidad, fecha) y la fuente, a máquina, abajo
export const Pie: React.FC<{ nota?: string; fuente: string; color?: string; chapa?: boolean; arriba?: number }> = ({ nota, fuente, color = CREMA, chapa, arriba }) => (
  <div style={{ position: "absolute", left: X, width: 850, ...(arriba ? { top: arriba } : { bottom: 334 }), fontFamily: mono, fontSize: 24, lineHeight: 1.32, color: chapa ? TINTA : color }}>
    <span style={chapa ? { backgroundColor: CREMA, padding: "3px 10px 5px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" } : undefined}>
      {nota ? <b style={{ fontWeight: 700 }}>{nota}. </b> : null}
      <span style={{ fontWeight: 500 }}>Fuente: {fuente}</span>
    </span>
  </div>
);

// Una etiqueta pegada, un poco torcida. `ancla`: qué punto va en x
export const Etiqueta: React.FC<{ t: number; en: number; x: number; y: number; tam?: number; giro?: number; fondo?: string; color?: string; ancla?: "izq" | "medio" | "der"; children: React.ReactNode }> = ({
  t,
  en,
  x,
  y,
  tam = 52,
  giro = -2,
  fondo = CREMA,
  color = TINTA,
  ancla = "izq",
  children,
}) => (
  <Clava t={t} en={en} origen={`${x}px ${y + tam / 2}px`} desde={1.5}>
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translateX(${{ izq: 0, medio: -50, der: -100 }[ancla]}%) rotate(${giro}deg)`,
        backgroundColor: fondo,
        color,
        fontFamily: saira,
        fontWeight: 900,
        fontSize: tam,
        lineHeight: 1,
        padding: `${0.17 * tam}px ${0.32 * tam}px ${0.21 * tam}px`,
        whiteSpace: "nowrap",
        boxShadow: "0 9px 15px rgba(0,0,0,.36), 0 2px 3px rgba(0,0,0,.3)",
      }}
    >
      {children}
    </div>
  </Clava>
);

// ---------- el lápiz: el cero está en la goma y el valor en la punta
export type ColorLapiz = "amarillo" | "celeste" | "rojo" | "verde";
export const Lapiz: React.FC<{ x: number; y: number; largo: number; grosor: number; color: ColorLapiz; parado?: boolean; sombra?: boolean }> = ({ x, y, largo, grosor, color, parado, sombra = true }) => {
  const k = grosor / 260;
  const goma = 262 * k - 12 * k; // el PNG de la goma trae 12 px de borde de papel a la izquierda
  const punta = 442 * k;
  const cuerpo = largo - goma - (punta - 12 * k);
  if (cuerpo < 0) throw new Error(`El lápiz de ${largo.toFixed(0)} px es más corto que su goma y su punta: menos grosor`);
  const pieza = { position: "absolute", top: 0, height: grosor, maxWidth: "none" } as const;
  return (
    <div style={{ position: "absolute", left: x, top: y - grosor / 2, width: largo, height: grosor, transformOrigin: "0 50%", transform: parado ? "rotate(-90deg)" : undefined, filter: sombra ? `drop-shadow(${parado ? "-6px" : "0"} ${parado ? "6px" : "11px"} 9px rgba(0,0,0,.38))` : undefined }}>
      <Img src={mat("lapiz-goma.png")} style={{ ...pieza, left: -12 * k, width: goma + 12 * k + 1 }} />
      <Img src={mat(`lapiz-cuerpo-${color}.png`)} style={{ ...pieza, left: goma, width: cuerpo + 1 }} />
      <Img src={mat(`lapiz-punta-${color}.png`)} style={{ ...pieza, left: goma + cuerpo, width: punta }} />
    </div>
  );
};
// La regla de madera: el cero alineado con la goma de los lápices, en millones de pesos
export const Regla: React.FC<{ x: number; y: number; u: number; hasta: number; alto?: number }> = ({ x, y, u, hasta, alto = 84 }) => {
  const marcas = Array.from({ length: Math.round(hasta * 10) + 1 }, (_, i) => i);
  return (
    <div style={{ position: "absolute", left: x - 22, top: y, width: u * hasta + 44, height: alto, borderRadius: 5, overflow: "hidden", boxShadow: "0 11px 14px rgba(0,0,0,.38), inset 0 0 0 1px rgba(60,30,0,.35)" }}>
      <Img src={mat("madera.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 1500, height: alto, maxWidth: "none" }} />
      <svg width={u * hasta + 44} height={alto} style={{ position: "absolute", left: 0, top: 0 }}>
        {marcas.map((i) => (
          <line key={i} x1={22 + (i / 10) * u} x2={22 + (i / 10) * u} y1={0} y2={i % 10 === 0 ? 34 : i % 5 === 0 ? 25 : 15} stroke="#3a2410" strokeWidth={i % 10 === 0 ? 4 : 2} />
        ))}
        {marcas
          .filter((i) => i % 10 === 0)
          .map((i) => (
            <text key={i} x={22 + (i / 10) * u + (i === 0 ? -8 : 0)} y={alto - 14} fontFamily={saira} fontWeight={800} fontSize={33} fill="#3a2410" textAnchor={i === 0 ? "start" : "middle"}>
              {i === 0 ? "0" : i === 10 ? "1 millón" : `${i / 10} millones`}
            </text>
          ))}
      </svg>
    </div>
  );
};
// El pedazo que se perdió: el contorno punteado entre la punta de hoy y la de antes
export const Perdido: React.FC<{ x1: number; x2: number; y: number; grosor: number; color?: string }> = ({ x1, x2, y, grosor, color = CREMA }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <path d={`M${x1 + 8} ${y}H${x2}M${x2} ${y - grosor / 2 - 16}V${y + grosor / 2 + 16}`} stroke={color} strokeWidth={6} strokeDasharray="17 12" fill="none" />
  </svg>
);
// Las virutas: saltan de la punta mientras el lápiz se gasta, y caen sobre el piso
export const Virutas: React.FC<{ t: number; desde: number; hasta: number; x: (t: number) => number; y: number; piso: number; n?: number }> = ({ t, desde, hasta, x, y, piso, n = 9 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const sale = desde + ((hasta - desde) * i) / n;
      if (t < sale) return null;
      const r = (k: string) => random(`viruta-${k}-${i}`);
      const d = t - sale;
      const lado = 84 + 50 * r("l");
      const caida = Math.min(y + (-330 * r("v") - 130) * d + 1500 * d * d, piso - lado * 0.36 - 26 * r("p"));
      const quieto = Math.min(d, 0.75);
      return (
        <Img
          key={i}
          src={mat(`viruta-${1 + (i % 3 === 2 ? 1 : 0)}.png`)}
          style={{ position: "absolute", left: x(sale) + (r("x") * 300 - 60) * quieto - lado / 2, top: caida - lado / 2, width: lado, transform: `rotate(${(r("g") - 0.5) * 700 * quieto + 40 * r("h")}deg)`, filter: "drop-shadow(0 6px 5px rgba(0,0,0,.35))" }}
        />
      );
    })}
  </>
);

// ---------- papel rasgado: lo de adentro, desde el borde `y` para abajo, con el canto blanco del papel
const canto = (semilla: string, y: number, alto: number) => {
  const p: string[] = [];
  let dy = 0;
  for (let x = -20, i = 0; x <= 1110; x += 13 + 15 * random(`${semilla}-x${i}`), i++) {
    dy = dy * 0.72 + (random(`${semilla}-y${i}`) - 0.5) * 20;
    p.push(`${x.toFixed(0)}px ${(y + dy + 7 * Math.sin(x / 130)).toFixed(1)}px`);
  }
  return `polygon(${p.join(",")}, 1110px ${alto}px, -20px ${alto}px)`;
};
export const Rasgado: React.FC<{ y: number; semilla: string; children: React.ReactNode }> = ({ y, semilla, children }) => (
  <AbsoluteFill style={{ filter: "drop-shadow(0 -7px 8px rgba(0,0,0,.35))" }}>
    <AbsoluteFill style={{ backgroundColor: "#fdfaf0", clipPath: canto(semilla, y - 15, 2400) }} />
    <AbsoluteFill style={{ clipPath: canto(`${semilla}-b`, y, 2400) }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);
export const Foto: React.FC<{ archivo: string; arriba: number; alto: number; foco?: string; oscuro?: number }> = ({ archivo, arriba, alto, foco = "50% 50%", oscuro = 0.15 }) => (
  <div style={{ position: "absolute", left: -30, top: arriba, width: 1140, height: alto, overflow: "hidden" }}>
    <Img src={staticFile(`imagenes/${archivo}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: foco, filter: "contrast(1.15) saturate(1.25)" }} />
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(8,12,16,${oscuro}) 0%, rgba(8,12,16,${oscuro}) 45%, rgba(8,12,16,.72) 100%)` }} />
  </div>
);
// La mesa de madera, de `y` para abajo
export const Mesa: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: "absolute", left: -30, top: y, width: 1140, height: 2000 - y, overflow: "hidden", boxShadow: "0 -8px 16px rgba(0,0,0,.4)" }}>
    <Img src={mat("madera-oscura.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 2300, height: 2000 - y, maxWidth: "none" }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,220,170,.20) 0, rgba(0,0,0,0) 26px, rgba(0,0,0,.45) 100%)" }} />
  </div>
);
export const Cosa: React.FC<{ archivo: string; x: number; y: number; ancho: number; giro?: number; corte?: number }> = ({ archivo, x, y, ancho, giro = 0, corte }) => (
  <div style={{ position: "absolute", left: x, top: y, width: ancho, transform: `rotate(${giro}deg)`, filter: "drop-shadow(0 12px 11px rgba(0,0,0,.4))" }}>
    <Img src={mat(archivo)} style={{ width: ancho, display: "block", clipPath: corte === undefined ? undefined : `inset(0 ${((1 - corte) * 100).toFixed(2)}% 0 0)` }} />
  </div>
);
// La etiqueta de envío "Te leemos, en los comentarios", con su código de barras
export const TeLeemos: React.FC<{ t: number; en: number; y: number }> = ({ t, en, y }) => (
  <Desliza t={t} en={en} dy={900} giro={9} origen={`450px ${y}px`}>
    <div style={{ position: "absolute", left: 94, top: y, width: 800, transform: "rotate(-3deg)", backgroundColor: "#efe9da", borderRadius: 10, boxShadow: "0 20px 30px rgba(0,0,0,.42), 0 3px 5px rgba(0,0,0,.3)", color: TINTA }}>
      <div style={{ padding: "18px 28px 12px" }}>
        <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 25, letterSpacing: "0.04em" }}>TE LEEMOS</div>
        <div style={{ fontFamily: saira, fontWeight: 800, fontSize: 96, lineHeight: 1 }}>En los comentarios</div>
      </div>
      <div style={{ borderTop: `3px solid ${TINTA}`, padding: "12px 28px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <svg width={390} height={42}>
          {Array.from({ length: 46 }, (_, i) => (
            <rect key={i} x={i * 8.4} y={0} width={2 + 4.5 * random(`barra-${i}`)} height={42} fill={TINTA} />
          ))}
        </svg>
        <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 23 }}>DATINA.COM.AR</span>
      </div>
    </div>
  </Desliza>
);

// ---------- los cortes: con golpe (la escena entra un poco más grande) o con una hoja rasgada que sube y tapa la anterior
export type Escena = { id: string; desde: number; entra: "golpe" | "hoja"; ver: (t: number) => React.ReactNode };
const HOJA = 0.3; // lo que tarda la hoja en subir
export const Cortes: React.FC<{ f: number; escenas: Escena[]; fin: number; sacudida: string }> = ({ f, escenas, fin, sacudida }) => {
  const t = Math.floor(f / 2.5) * 2.5 / 30;
  const s = f / 30;
  if (s >= fin) return null;
  const i = escenas.reduce((k, e, j) => (s >= e.desde ? j : k), 0);
  const pinta = (j: number, golpe: number) => {
    const e = escenas[j];
    const hasta = j + 1 < escenas.length ? escenas[j + 1].desde : fin;
    // la cámara se acerca despacio durante toda la escena
    const zoom = interpolate(t, [e.desde, hasta], [1, 1.018], tope) * golpe;
    return <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 45%" }}>{e.ver(t)}</AbsoluteFill>;
  };
  const e = escenas[i];
  const d = t - e.desde;
  const conHoja = i > 0 && e.entra === "hoja" && d < HOJA;
  return (
    <AbsoluteFill style={{ overflow: "hidden", transform: sacudida }}>
      {conHoja ? pinta(i - 1, 1) : null}
      {conHoja ? (
        <Rasgado y={interpolate(d, [0, HOJA], [1900, -90], { ...tope, easing: Easing.inOut(Easing.quad) })} semilla={`hoja-${i}`}>
          {pinta(i, 1)}
        </Rasgado>
      ) : (
        pinta(i, i > 0 && e.entra === "golpe" ? interpolate(d, [0, 0.17], [1.07, 1], { ...tope, easing: Easing.out(Easing.cubic) }) : 1)
      )}
      <Rayones />
    </AbsoluteFill>
  );
};
