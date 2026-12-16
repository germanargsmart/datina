// Sistema visual de los reels de la inflación, en oscuro (16 de diciembre de 2026). Es una copia del de los reels del PBI
// (../pbi-reels/sistema.tsx, como estaba ese día a las 19:10) con otra paleta: el autor vio los reels sobre fondo claro
// y pidió "el fondo color negro como en el primer video largo", con el Banco Central nítido atrás y lluvia de billetes.
// Va aparte, y no como una opción del otro archivo, porque aquel es de los reels del PBI (su encabezado dice "nada
// oscuro") y cambia con ellos. Lo que cambia acá: la paleta REEL (fondo casi negro, letra clara, celeste en lugar de
// celeste fuerte, y `sobreSol` para la letra que va sobre amarillo), el fondo, las sombras y las reglas de los ejes.
// La versión clara quedó guardada en video/datos/respaldos/inflacion-reels-claro-2026-12-16.tgz.
//
// Sistema visual de los reels del PBI por persona (16 de diciembre de 2026). Pedido del autor: pasar del video sobre
// papel con grilla, letra de máquina y tarjeta fija arriba a tres piezas "con un salto visual moderno fiel a la
// identidad de Datina". Lo que cambia frente a los videos anteriores, y solo para los que usan este archivo:
//   - Fondo hueso liso con una trama de puntos apenas visible, sin grilla. Nada oscuro.
//   - Una sola familia: Roboto Flex, la del sitio (public/fuentes/). Angosta y negra en titulares y cifras, media en
//     rótulos, con números tabulares.
//   - Colores del sitio: celeste fuerte para la Argentina y la serie principal, sol para acentos (siempre como fondo
//     de un texto en tinta, nunca como color de letra), tinta para titulares y grises fríos para lo secundario.
//   - Zonas seguras de Reels propias: 200 arriba, 320 abajo, 64 a la izquierda y 170 a la derecha (el autor pidió de
//     150 a 170 a la derecha). No tocan estilo/zonas.tsx, que siguen usando los demás videos.
//   - Movimiento a 24 poses por segundo (la excepción de la familia B en estilo/01-base.md): los acercamientos son
//     cambios de escala del gráfico, que a 12 poses se verían a los saltos.
//   - El cierre es el de siempre (pedido del autor del 16/12/2026, que primero había pedido una placa de 1,3 s): la voz
//     lee la pregunta y el pedido de comentarios, entra la frase del Himno y cierra el sol (CierreSol).
//   - Sin tarjeta fija: cada escena lleva su encabezado liviano.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import {
  CierreSol,
  DATINA,
  LogoDatina,
  robotoFlex,
  robotoMono,
} from "../../estilo/datina";
import { MUSICAS, type IdMusica } from "../../estilo/musicas";
import { tramosDeVoz, volumenMusica } from "../../estilo/musica-curva";
import { enPoses } from "../../estilo/reloj";
import { SolDeMayo } from "../../estilo/sol";
import type { VozEditada } from "../natalidad40/tiempos";
import { duracionVoz } from "../natalidad40/tiempos";
import {
  duracionConCierre,
  type Efecto,
  himnoDesde,
  NIVEL_EFECTOS,
  VOLUMEN_VOZ,
} from "../otros-datos/voz";

// ─── Valores ────────────────────────────────────────────────────────────────────────────────────────────────────
export const REEL = {
  // en px de un cuadro de 1080x1920
  zonas: { top: 200, bottom: 320, left: 64, right: 170 },
  fondo: "#12100e", // casi negro, un poco cálido, como la noche del video largo
  papel: "#f4f0e6",
  tinta: "#f7f3ea",
  grafito: "#d9d3c7",
  gris: "#aaa498",
  grisMedio: "#7f796f",
  grisSuave: "#48433c",
  regla: "rgba(255,255,255,0.16)",
  azul: DATINA.celeste, // el celeste fuerte se hunde en el negro
  celeste: DATINA.celeste,
  celesteSuave: "rgba(116,172,223,0.2)",
  sol: DATINA.sol,
  sobreSol: DATINA.tinta, // la letra que va sobre una franja amarilla
  rojo: "#ff3b4e", // el rojo de la guía (#c8102e), aclarado para que se lea sobre negro
} as const;
export const POSES = 24;
export const VELOCIDAD_CIERRE = 1.5; // el cierre del sol, como en los videos de 40 segundos
// La placa corta sin Himno (OutroDatina) y la pregunta sin voz: las siguen usando los reels de la inflación
export const DURACION_OUTRO = 39; // 1,3 s
export const DURACION_PREGUNTA = 90; // 3 s

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const sale = Easing.out(Easing.cubic);
export const suave = Easing.inOut(Easing.cubic);
export const golpe = Easing.out(Easing.back(1.7));
export const tramo = (
  f: number,
  desde: number,
  duracion: number,
  easing: (t: number) => number = sale,
) => interpolate(f, [desde, desde + duracion], [0, 1], { ...clamp, easing });
// De a a b cuando k va de 0 a 1
export const entre = (a: number, b: number, k: number) => a + (b - a) * k;

// El cuadro en poses, las medidas y la caja segura
export const useReel = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const u = W / 1080;
  const z = REEL.zonas;
  return {
    frame,
    f: enPoses(frame, fps, POSES),
    t: enPoses(frame, fps, POSES) / fps,
    W,
    H,
    u, // un px del diseño de 1080
    izq: z.left * u,
    der: W - z.right * u,
    arriba: z.top * u,
    abajo: H - z.bottom * u,
    ancho: W - (z.left + z.right) * u,
    alto: H - (z.top + z.bottom) * u,
  };
};

// Roboto Flex con el peso, el ancho y el tamaño óptico pedidos. `ancho` es el eje "wdth" (25 a 151: 100 es el normal)
export const letra = (
  tamano: number,
  peso = 600,
  ancho = 100,
): React.CSSProperties => ({
  fontFamily: robotoFlex,
  fontWeight: peso,
  fontSize: tamano,
  fontVariationSettings: `"wdth" ${ancho}, "opsz" ${Math.round(Math.min(144, Math.max(8, tamano * 0.6)))}`,
  fontVariantNumeric: "tabular-nums",
  lineHeight: 1.04,
  color: REEL.tinta,
});

// ─── Fondo ──────────────────────────────────────────────────────────────────────────────────────────────────────
// Hueso liso, con una trama de puntos muy tenue y unas motas fijas (con semilla) que le sacan lo plano
export const FondoReel: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const u = W / 1080;
  const motas = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        x: random(`mota-x-${i}`) * 360,
        y: random(`mota-y-${i}`) * 360,
        r: 0.5 + random(`mota-r-${i}`) * 0.9,
        o: 0.03 + random(`mota-o-${i}`) * 0.05,
      })),
    [],
  );
  return (
    <AbsoluteFill style={{ backgroundColor: REEL.fondo }}>
      <svg width={W} height={H}>
        <defs>
          <pattern
            id="reel-trama"
            width={30 * u}
            height={30 * u}
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx={15 * u}
              cy={15 * u}
              r={1.3 * u}
              fill={REEL.tinta}
              opacity={0.045}
            />
          </pattern>
          <pattern
            id="reel-motas"
            width={360 * u}
            height={360 * u}
            patternUnits="userSpaceOnUse"
          >
            {motas.map((m, i) => (
              <circle
                key={i}
                cx={m.x * u}
                cy={m.y * u}
                r={m.r * u}
                fill={REEL.tinta}
                opacity={m.o}
              />
            ))}
          </pattern>
          <radialGradient id="reel-luz" cx="50%" cy="38%" r="75%">
            <stop offset="0" stopColor="#ffffff" stopOpacity={0.05} />
            <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#reel-trama)" />
        <rect width={W} height={H} fill="url(#reel-motas)" />
        <rect width={W} height={H} fill="url(#reel-luz)" />
      </svg>
    </AbsoluteFill>
  );
};

// ─── Piezas de texto ────────────────────────────────────────────────────────────────────────────────────────────
// Entrada: sube, crece un poco y aparece. Con `desde` negativo ya está entera en el cuadro 0
export const Entra: React.FC<{
  f: number;
  desde: number;
  duracion?: number;
  sube?: number; // px
  escala?: number;
  conGolpe?: boolean;
  origen?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  f,
  desde,
  duracion = 9,
  sube = 26,
  escala = 0.97,
  conGolpe = false,
  origen = "0% 60%",
  style,
  children,
}) => {
  const k = tramo(f, desde, duracion, conGolpe ? golpe : sale);
  const o = tramo(f, desde, Math.min(5, duracion), sale);
  return (
    <div
      style={{
        opacity: o,
        translate: `0px ${(1 - k) * sube}px`,
        scale: String(entre(escala, 1, k)),
        transformOrigin: origen,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// El resaltador: una franja en sol que se abre de izquierda a derecha detrás de un texto en tinta
export const Resalte: React.FC<{
  k: number;
  color?: string;
  children: React.ReactNode;
}> = ({ k, color = REEL.sol, children }) => (
  <span
    style={{
      position: "relative",
      display: "inline-block",
      padding: "0 0.14em",
      margin: "0 -0.14em",
    }}
  >
    <span
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: "0.1em",
        bottom: "0.02em",
        backgroundColor: color,
        borderRadius: "0.07em",
        scale: `${k} 1`,
        transformOrigin: "0% 50%",
      }}
    />
    <span
      style={{
        position: "relative",
        color: k > 0.5 ? REEL.sobreSol : undefined,
        textShadow: k > 0.5 ? "none" : undefined,
      }}
    >
      {children}
    </span>
  </span>
);

// Encabezado liviano de una escena: una línea chica en mayúsculas y, si hace falta, un título
export const Encabezado: React.FC<{
  f: number;
  desde: number;
  sobre: string;
  titulo?: string;
  top?: number;
}> = ({ f, desde, sobre, titulo, top }) => {
  const { u, izq, ancho, arriba } = useReel();
  return (
    <div
      style={{
        position: "absolute",
        left: izq,
        top: top ?? arriba + 76 * u,
        width: ancho,
      }}
    >
      <Entra f={f} desde={desde} duracion={8} sube={14 * u}>
        <div
          style={{
            ...letra(30 * u, 700, 100),
            color: REEL.azul,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          {sobre}
        </div>
      </Entra>
      {titulo ? (
        <Entra f={f} desde={desde + 3} duracion={9} sube={18 * u}>
          <div
            style={{
              ...letra(62 * u, 850, 82),
              marginTop: 10 * u,
              textWrap: "balance",
            }}
          >
            {titulo}
          </div>
        </Entra>
      ) : null}
    </div>
  );
};

// La fuente, abajo, dentro de la zona segura
export const FuenteReel: React.FC<{
  f: number;
  desde: number;
  texto: string;
}> = ({ f, desde, texto }) => {
  const { u, izq, ancho, abajo, H } = useReel();
  return (
    <div
      style={{
        position: "absolute",
        left: izq,
        width: ancho,
        bottom: H - abajo,
        opacity: tramo(f, desde, 8),
        ...letra(25 * u, 500),
        color: REEL.gris,
      }}
    >
      {texto}
    </div>
  );
};

// La firma: el sol y DATINA, chicos, arriba a la izquierda de la zona segura
export const FirmaReel: React.FC<{ opacidad?: number }> = ({
  opacidad = 1,
}) => {
  const { u, izq, arriba, t } = useReel();
  return (
    <div
      style={{
        position: "absolute",
        left: izq - 8 * u,
        top: arriba - 6 * u,
        display: "flex",
        alignItems: "center",
        gap: 6 * u,
        opacity: opacidad,
      }}
    >
      <SolDeMayo t={t} tamano={70 * u} />
      <LogoDatina alto={48 * u} color={REEL.grafito} />
    </div>
  );
};

// ─── La bandera en collage ──────────────────────────────────────────────────────────────────────────────────────
// Un recorte pegado sobre el fondo: borde blanco cortado a tijera, sombra de papel y una rotación fija. Adentro, la
// bandera de tela que flamea (BanderaDeTela, más abajo). Con `foto` (un archivo de public/imagenes registrado en
// licencias.ts) muestra una foto quieta en su lugar.
const corte = (semilla: string, n: number, cuanto: number) => {
  const d = (lado: string, i: number) =>
    (random(`${semilla}-${lado}-${i}`) * cuanto).toFixed(2);
  const pts: string[] = [];
  for (let i = 0; i <= n; i++)
    pts.push(`${((i / n) * 100).toFixed(2)}% ${d("a", i)}%`);
  for (let i = 0; i <= n; i++)
    pts.push(
      `${(100 - Number(d("d", i))).toFixed(2)}% ${((i / n) * 100).toFixed(2)}%`,
    );
  for (let i = n; i >= 0; i--)
    pts.push(
      `${((i / n) * 100).toFixed(2)}% ${(100 - Number(d("b", i))).toFixed(2)}%`,
    );
  for (let i = n; i >= 0; i--)
    pts.push(`${d("i", i)}% ${((i / n) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(", ")})`;
};

// La bandera de tela (pedido del autor del 16/12/2026, con una foto de referencia: "la bandera debería ser esta misma
// pero animada"). La referencia es un primer plano de una bandera de raso flameando, con pliegues grandes y brillo. No
// se usa esa imagen (es chica y no se conoce su licencia): se dibuja por código, punto por punto. La tela es una
// superficie con olas que avanzan hacia la punta libre. Cada punto toma su color de la bandera plana (las tres franjas
// y el sol), corrido por la ola, y se aclara u oscurece según para dónde mira el pliegue, con un brillo de raso.
const LIENZO = { w: 600, h: 420 }; // lo que se dibuja, 10:7
const PLANA = { w: 1500, h: 940 }; // la bandera sin pliegues
let plana: Uint8ClampedArray | null = null;
const banderaPlana = () => {
  if (plana) return plana;
  const c = document.createElement("canvas");
  c.width = PLANA.w;
  c.height = PLANA.h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#6aa7e0";
  g.fillRect(0, 0, PLANA.w, PLANA.h);
  g.fillStyle = "#ffffff";
  g.fillRect(0, PLANA.h / 3, PLANA.w, PLANA.h / 3);
  // el sol: 32 rayos, uno recto y uno ondulado, y el disco con la cara
  const R = (PLANA.h / 3) * 0.44;
  g.translate(PLANA.w / 2, PLANA.h / 2);
  for (let i = 0; i < 32; i++) {
    g.save();
    g.rotate((i * Math.PI) / 16);
    g.beginPath();
    if (i % 2) {
      g.moveTo(-R * 0.07, -R * 0.4);
      g.bezierCurveTo(-R * 0.2, -R * 0.6, R * 0.12, -R * 0.75, 0, -R);
      g.bezierCurveTo(
        R * 0.24,
        -R * 0.75,
        -R * 0.06,
        -R * 0.6,
        R * 0.07,
        -R * 0.4,
      );
    } else {
      g.moveTo(-R * 0.07, -R * 0.4);
      g.lineTo(0, -R);
      g.lineTo(R * 0.07, -R * 0.4);
    }
    g.closePath();
    g.fillStyle = i % 2 ? "#e39d08" : "#f6b40e";
    g.fill();
    g.restore();
  }
  g.beginPath();
  g.arc(0, 0, R * 0.41, 0, Math.PI * 2);
  g.fillStyle = "#f6b40e";
  g.fill();
  g.lineWidth = R * 0.035;
  g.strokeStyle = "#85340a";
  g.stroke();
  g.lineCap = "round";
  g.lineWidth = R * 0.03;
  g.beginPath();
  g.moveTo(-R * 0.2, -R * 0.08);
  g.quadraticCurveTo(-R * 0.13, -R * 0.15, -R * 0.06, -R * 0.08);
  g.moveTo(R * 0.06, -R * 0.08);
  g.quadraticCurveTo(R * 0.13, -R * 0.15, R * 0.2, -R * 0.08);
  g.moveTo(0, -R * 0.06);
  g.lineTo(0, R * 0.08);
  g.moveTo(-R * 0.11, R * 0.17);
  g.quadraticCurveTo(0, R * 0.25, R * 0.11, R * 0.17);
  g.stroke();
  plana = g.getImageData(0, 0, PLANA.w, PLANA.h).data;
  return plana;
};

const pintarBandera = (lienzo: HTMLCanvasElement, t: number) => {
  const g = lienzo.getContext("2d")!;
  const tela = banderaPlana();
  const salida = g.createImageData(LIENZO.w, LIENZO.h);
  const px = salida.data;
  // la cámara: un primer plano algo girado, como en la referencia, que deja ver un poco de cielo en los bordes
  const giro = (-7 * Math.PI) / 180;
  const cg = Math.cos(giro);
  const sg = Math.sin(giro);
  const zoom = 0.86;
  // la luz, de arriba a la izquierda
  const lx = -0.42;
  const ly = -0.55;
  const lz = 0.72;
  for (let y = 0; y < LIENZO.h; y++) {
    for (let x = 0; x < LIENZO.w; x++) {
      const qx = (x / LIENZO.w - 0.5) * zoom * (LIENZO.w / LIENZO.h);
      const qy = (y / LIENZO.h - 0.5) * zoom;
      const u = 0.52 + (qx * cg - qy * sg) / 1.6; // 1,6: el ancho de la bandera frente a su alto
      const v = 0.5 + qx * sg + qy * cg;
      // tres olas que avanzan hacia la punta libre, más altas cuanto más lejos del mástil
      const f1 = 8.5 * u + 2.4 * v - 2.6 * t;
      const f2 = 15 * u - 4.2 * v - 3.7 * t + 1.3;
      const f3 = 4.2 * u + 5.6 * v - 1.8 * t + 0.7;
      const amplitud = 0.35 + 0.65 * Math.min(1, Math.max(0, u));
      const alto =
        amplitud * (Math.sin(f1) + 0.42 * Math.sin(f2) + 0.55 * Math.sin(f3));
      const pu =
        amplitud *
        (8.5 * Math.cos(f1) +
          0.42 * 15 * Math.cos(f2) +
          0.55 * 4.2 * Math.cos(f3));
      const pv =
        amplitud *
        (2.4 * Math.cos(f1) -
          0.42 * 4.2 * Math.cos(f2) +
          0.55 * 5.6 * Math.cos(f3));
      // el color de la tela plana, corrido por el pliegue
      const tu = u - 0.0035 * pu;
      const tv = v + 0.028 * alto - 0.004 * pv;
      const i = 4 * (y * LIENZO.w + x);
      if (tu < 0 || tu > 1 || tv < 0 || tv > 1) {
        // el cielo: azul más hondo arriba
        const c = y / LIENZO.h;
        px[i] = 38 + 40 * c;
        px[i + 1] = 104 + 50 * c;
        px[i + 2] = 178 + 40 * c;
        px[i + 3] = 255;
        continue;
      }
      const j =
        4 *
        (Math.min(PLANA.h - 1, Math.floor(tv * PLANA.h)) * PLANA.w +
          Math.min(PLANA.w - 1, Math.floor(tu * PLANA.w)));
      // para dónde mira el pliegue
      const nx = -0.085 * pu;
      const ny = -0.085 * pv;
      const largo = Math.sqrt(nx * nx + ny * ny + 1);
      const difusa = Math.max(0, (nx * lx + ny * ly + lz) / largo);
      const sombra = 0.4 + 0.78 * difusa + 0.045 * alto;
      const brillo =
        70 *
        Math.pow(
          Math.max(0, (nx * lx * 0.6 + ny * ly * 0.6 + 0.93) / largo),
          26,
        );
      // cerca del borde de la tela, un poco más oscuro
      const borde = Math.min(1, Math.min(tv, 1 - tv) * 40);
      px[i] = Math.min(255, tela[j] * sombra * (0.8 + 0.2 * borde) + brillo);
      px[i + 1] = Math.min(
        255,
        tela[j + 1] * sombra * (0.8 + 0.2 * borde) + brillo,
      );
      px[i + 2] = Math.min(
        255,
        tela[j + 2] * (0.1 + 0.9 * sombra) * (0.85 + 0.15 * borde) + brillo,
      );
      px[i + 3] = 255;
    }
  }
  g.putImageData(salida, 0, 0);
};

const BanderaDeTela: React.FC<{ t: number }> = ({ t }) => {
  const lienzo = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (lienzo.current) pintarBandera(lienzo.current, t);
  }, [t]);
  return (
    <canvas
      ref={lienzo}
      width={LIENZO.w}
      height={LIENZO.h}
      style={{ width: "100%", display: "block" }}
    />
  );
};

export const BanderaCollage: React.FC<{
  ancho: number;
  giro?: number;
  foto?: string;
  style?: React.CSSProperties;
}> = ({ ancho, giro = -5, foto, style }) => {
  const { t, u } = useReel();
  return (
    <div
      style={{
        width: ancho,
        rotate: `${giro}deg`,
        filter: `drop-shadow(${5 * u}px ${12 * u}px ${14 * u}px rgba(0,0,0,0.6))`,
        ...style,
      }}
    >
      <div
        style={{
          clipPath: corte("bandera", 22, 1.5),
          backgroundColor: REEL.papel,
          padding: ancho * 0.028,
        }}
      >
        {foto ? (
          <Img
            src={staticFile(foto)}
            style={{
              width: "100%",
              display: "block",
              aspectRatio: "10 / 7",
              objectFit: "cover",
            }}
          />
        ) : (
          <BanderaDeTela t={t} />
        )}
      </div>
    </div>
  );
};

// La portada: el titular gigante ya entero en el cuadro 0, la bandera en collage y una bajada corta. `sale` es el cuadro
// en que deja el lugar a la primera escena. Cada renglón puede ir resaltado en sol o en otro color.
export type Renglon = { texto: string; resalte?: boolean; color?: string };
export const Portada: React.FC<{
  f: number;
  renglones: Renglon[];
  tamano: number; // del titular, en px de 1080
  bajada: string;
  sale: number;
  top?: number; // del titular
  cifra?: string; // una cifra enorme arriba del titular (el reel de 2107)
  bandera: {
    left: number;
    top: number;
    ancho: number;
    giro?: number;
    foto?: string;
  };
}> = ({
  f,
  renglones,
  tamano,
  bajada,
  sale: fin,
  top = 560,
  cifra,
  bandera,
}) => {
  const { u, izq, ancho } = useReel();
  const k = tramo(f, fin, 7, suave);
  if (k >= 1) return null;
  const acerca = 1 + 0.035 * interpolate(f, [0, fin], [0, 1], clamp);
  return (
    <AbsoluteFill
      style={{
        opacity: 1 - k,
        translate: `0px ${-k * 70 * u}px`,
        scale: String(acerca),
        transformOrigin: "40% 45%",
      }}
    >
      <BanderaCollage
        ancho={bandera.ancho * u}
        giro={(bandera.giro ?? 5) + 1.2 * Math.sin(f / 21)}
        foto={bandera.foto}
        style={{
          position: "absolute",
          left: bandera.left * u,
          top: bandera.top * u,
        }}
      />
      <div
        style={{ position: "absolute", left: izq, top: top * u, width: ancho }}
      >
        {cifra ? (
          <div
            style={{
              ...letra(tamano * 3.1 * u, 1000, 70),
              color: REEL.azul,
              lineHeight: 0.84,
              letterSpacing: "-0.02em",
              marginBottom: 22 * u,
              scale: String(entre(1.05, 1, tramo(f, 0, 8, golpe))),
              transformOrigin: "0% 100%",
            }}
          >
            {cifra}
          </div>
        ) : null}
        <div
          style={{
            ...letra(tamano * u, 900, 72),
            lineHeight: 0.97,
            textTransform: "uppercase",
            letterSpacing: "-0.005em",
          }}
        >
          {renglones.map((r, i) => (
            <div
              key={i}
              style={{
                color: r.color ?? REEL.tinta,
                textShadow: `0 0 ${10 * u}px ${REEL.fondo}`,
              }}
            >
              {r.resalte ? (
                <Resalte k={tramo(f, 3, 8, suave)}>{r.texto}</Resalte>
              ) : (
                r.texto
              )}
            </div>
          ))}
        </div>
        <div
          style={{
            ...letra(40 * u, 560),
            color: REEL.grafito,
            marginTop: 34 * u,
            lineHeight: 1.15,
          }}
        >
          {bajada}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Gráficos ───────────────────────────────────────────────────────────────────────────────────────────────────
export type Punto = { a: number; v: number };
export type Dominio = { a0: number; a1: number; v0: number; v1: number };
export type Caja = { x0: number; x1: number; y0: number; y1: number };
export const mezclar = (p: Dominio, q: Dominio, k: number): Dominio => ({
  a0: entre(p.a0, q.a0, k),
  a1: entre(p.a1, q.a1, k),
  v0: entre(p.v0, q.v0, k),
  v1: entre(p.v1, q.v1, k),
});
// Un acercamiento es un cambio de dominio: lo que se agranda es el dato, no la letra, que no se sale de la zona segura
export const escalas = (c: Caja, d: Dominio) => ({
  X: (a: number) => c.x0 + ((a - d.a0) / (d.a1 - d.a0)) * (c.x1 - c.x0),
  Y: (v: number) => c.y1 - ((v - d.v0) / (d.v1 - d.v0)) * (c.y1 - c.y0),
});
export const camino = (pts: { x: number; y: number }[]) =>
  pts
    .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

// La línea de una serie hasta el año `hasta` (con decimales): para dibujarla de izquierda a derecha
export const caminoHasta = (
  serie: Punto[],
  hasta: number,
  X: (a: number) => number,
  Y: (v: number) => number,
) => {
  const pts = serie
    .filter((p) => p.a <= hasta)
    .map((p) => ({ x: X(p.a), y: Y(p.v) }));
  const i = serie.findIndex((p) => p.a > hasta);
  if (i > 0) {
    const k = (hasta - serie[i - 1].a) / (serie[i].a - serie[i - 1].a);
    pts.push({ x: X(hasta), y: Y(entre(serie[i - 1].v, serie[i].v, k)) });
  }
  return camino(pts);
};
// El valor de una serie en un año con decimales
export const valorEn = (serie: Punto[], a: number) => {
  const i = Math.min(serie.length - 2, Math.max(0, Math.floor(a - serie[0].a)));
  return entre(
    serie[i].v,
    serie[i + 1].v,
    Math.min(1, Math.max(0, a - serie[i].a)),
  );
};

// Una cifra enorme con su unidad al lado y una nota debajo: el golpe de cada bloque. Entra de un salto, más grande, y
// se asienta (el "zoom in y zoom out" que pidió el autor para el dato protagonista)
export const CifraGigante: React.FC<{
  f: number;
  desde: number;
  top: number; // px de 1080
  cifra: string;
  unidad?: string;
  nota?: React.ReactNode;
  tamano?: number;
  color?: string;
  sale?: number; // cuadro en que se va
}> = ({
  f,
  desde,
  top,
  cifra,
  unidad,
  nota,
  tamano = 210,
  color = REEL.azul,
  sale: fin,
}) => {
  const { u, izq, ancho } = useReel();
  const k = tramo(f, desde, 12, golpe);
  const o = tramo(f, desde, 4) * (fin === undefined ? 1 : 1 - tramo(f, fin, 6));
  if (o <= 0) return null;
  // llega chico, se pasa y vuelve
  const escala = interpolate(
    f,
    [desde, desde + 5, desde + 12],
    [0.55, 1.14, 1],
    { ...clamp, easing: suave },
  );
  return (
    <div
      style={{
        position: "absolute",
        left: izq,
        top: top * u,
        width: ancho,
        opacity: o,
      }}
    >
      <div
        style={{
          scale: String(escala),
          transformOrigin: "0% 70%",
          display: "flex",
          alignItems: "baseline",
          gap: 18 * u,
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            ...letra(tamano * u, 1000, 72),
            color,
            lineHeight: 0.86,
            letterSpacing: "-0.015em",
            whiteSpace: "nowrap",
          }}
        >
          {cifra}
        </span>
        {unidad ? (
          <span
            style={{
              ...letra(tamano * 0.36 * u, 850, 80),
              whiteSpace: "nowrap",
            }}
          >
            {unidad}
          </span>
        ) : null}
      </div>
      {nota ? (
        <div
          style={{
            ...letra(40 * u, 560),
            color: REEL.grafito,
            lineHeight: 1.16,
            marginTop: 20 * u,
            opacity: k,
            textWrap: "balance",
          }}
        >
          {nota}
        </div>
      ) : null}
    </div>
  );
};

// El eje Y: reglas horizontales muy suaves con su cifra a la izquierda, y la unidad arriba. Las que quedan cerca del
// borde del gráfico se desvanecen, así un acercamiento no las corta de golpe.
export const EjeY: React.FC<{
  caja: Caja;
  d: Dominio;
  paso: number;
  formato: (v: number) => string;
  unidad: string;
  k?: number;
  base?: number;
}> = ({ caja, d, paso, formato, unidad, k = 1, base }) => {
  const { u } = useReel();
  const { Y } = escalas(caja, d);
  const marcas: number[] = [];
  for (let v = Math.ceil(d.v0 / paso) * paso; v <= d.v1 + 1e-9; v += paso)
    marcas.push(v);
  const margen = 0.035 * (caja.y1 - caja.y0);
  return (
    <>
      <svg
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          overflow: "visible",
        }}
      >
        {marcas.map((v) => {
          const y = Y(v);
          const o =
            interpolate(
              Math.min(y - caja.y0, caja.y1 - y),
              [-margen, margen],
              [0, 1],
              clamp,
            ) * k;
          return (
            <line
              key={v}
              x1={caja.x0}
              x2={caja.x1}
              y1={y}
              y2={y}
              stroke={v === base ? "rgba(255,255,255,0.45)" : REEL.regla}
              strokeWidth={(v === base ? 2.5 : 2) * u}
              opacity={o}
            />
          );
        })}
      </svg>
      {marcas.map((v) => {
        const y = Y(v);
        const o =
          interpolate(
            Math.min(y - caja.y0, caja.y1 - y),
            [-margen, margen],
            [0, 1],
            clamp,
          ) * k;
        return (
          <div
            key={v}
            style={{
              position: "absolute",
              right: `calc(100% - ${caja.x0 - 12 * u}px)`,
              top: y - 17 * u,
              ...letra(28 * u, 550),
              color: REEL.gris,
              opacity: o,
              whiteSpace: "nowrap",
            }}
          >
            {formato(v)}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: caja.x0 - 96 * u,
          top: caja.y0 - 62 * u,
          ...letra(26 * u, 600),
          color: REEL.gris,
          opacity: k,
          whiteSpace: "nowrap",
        }}
      >
        {unidad}
      </div>
    </>
  );
};

// El eje X: los años pedidos, debajo del gráfico. Los que quedan fuera del dominio no se dibujan
export const EjeX: React.FC<{
  caja: Caja;
  d: Dominio;
  anios: number[];
  k?: number;
}> = ({ caja, d, anios, k = 1 }) => {
  const { u } = useReel();
  const { X } = escalas(caja, d);
  const margen = 0.03 * (caja.x1 - caja.x0);
  return (
    <>
      <svg
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          overflow: "visible",
        }}
      >
        <line
          x1={caja.x0}
          x2={caja.x1}
          y1={caja.y1}
          y2={caja.y1}
          stroke="rgba(255,255,255,0.45)"
          strokeWidth={2.5 * u}
          opacity={k}
        />
      </svg>
      {anios.map((a) => {
        const x = X(a);
        const o =
          interpolate(
            Math.min(x - caja.x0, caja.x1 - x),
            [-margen, margen * 0.2],
            [0, 1],
            clamp,
          ) * k;
        return (
          <div
            key={a}
            style={{
              position: "absolute",
              left: x - 60 * u,
              width: 120 * u,
              top: caja.y1 + 14 * u,
              textAlign: "center",
              ...letra(28 * u, 550),
              color: REEL.gris,
              opacity: o,
            }}
          >
            {a}
          </div>
        );
      })}
    </>
  );
};

// Una etiqueta sobre el gráfico: texto con un halo del color del fondo para que una línea que pase por detrás no la tape
export const Etiqueta: React.FC<{
  x: number;
  y: number;
  k?: number;
  ancla?: "izquierda" | "derecha" | "centro";
  tamano?: number;
  peso?: number;
  color?: string;
  children: React.ReactNode;
}> = ({
  x,
  y,
  k = 1,
  ancla = "izquierda",
  tamano = 32,
  peso = 700,
  color = REEL.tinta,
  children,
}) => {
  const { u } = useReel();
  const halo = `0 0 ${5 * u}px ${REEL.fondo}, 0 0 ${5 * u}px ${REEL.fondo}, 0 0 ${9 * u}px ${REEL.fondo}, 0 0 ${9 * u}px ${REEL.fondo}`;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: `${ancla === "izquierda" ? "0%" : ancla === "derecha" ? "-100%" : "-50%"} ${-50 + (1 - k) * 35}%`,
        opacity: k,
        ...letra(tamano * u, peso),
        color,
        textShadow: halo,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
};

// ─── Cierre ─────────────────────────────────────────────────────────────────────────────────────────────────────
// La placa de la pregunta para los comentarios: una sola pregunta grande, sin título arriba
// `leemos`: el cuadro en que la voz empieza a pedir los comentarios, y `pedido`, lo que dice. Sin ellos, la placa sin voz
export const CierrePregunta: React.FC<{
  f: number;
  desde: number;
  antes?: string;
  pregunta: string;
  leemos?: number;
  pedido?: string;
  tamano?: number;
}> = ({
  f,
  desde,
  antes,
  pregunta,
  leemos = desde + 14,
  pedido = "Te leemos en comentarios",
  tamano = 112,
}) => {
  const { u, izq, ancho, arriba, alto } = useReel();
  return (
    <div
      style={{
        position: "absolute",
        left: izq,
        top: arriba,
        width: ancho,
        height: alto,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 36 * u,
      }}
    >
      {antes ? (
        <Entra f={f} desde={desde} duracion={8} sube={20 * u}>
          <div
            style={{
              ...letra(50 * u, 560),
              color: REEL.grafito,
              lineHeight: 1.18,
              textWrap: "balance",
            }}
          >
            {antes}
          </div>
        </Entra>
      ) : null}
      <Entra
        f={f}
        desde={desde + (antes ? 4 : 0)}
        duracion={10}
        sube={34 * u}
        conGolpe
      >
        <div
          style={{
            ...letra(tamano * u, 900, 76),
            lineHeight: 0.98,
            textWrap: "balance",
            letterSpacing: "-0.01em",
          }}
        >
          {pregunta}
        </div>
      </Entra>
      <Entra f={f} desde={leemos} duracion={8} sube={16 * u}>
        <span
          style={{
            display: "inline-block",
            backgroundColor: REEL.sol,
            borderRadius: 999,
            padding: `${14 * u}px ${30 * u}px`,
            ...letra(38 * u, 750),
            color: REEL.sobreSol,
          }}
        >
          {pedido}
        </span>
      </Entra>
    </div>
  );
};

// La placa corta de Datina, sin Himno: el celeste entra desde el centro, el sol salta y aparece el nombre. 1,3 s
export const OutroDatina: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const u = W / 1080;
  const f = enPoses(frame, fps, POSES);
  const abre = tramo(f, 0, 7, suave);
  const sol = tramo(f, 2, 9, golpe);
  const nombre = tramo(f, 7, 7, sale);
  const lado = 520 * u;
  const cy = 0.43 * H;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: DATINA.celeste,
        clipPath: `circle(${abre * 75}% at 50% 45%)`,
      }}
    >
      <SolDeMayo
        t={f / fps}
        tamano={lado}
        rafaga="#ffffff"
        style={{
          position: "absolute",
          left: W / 2 - lado / 2,
          top: cy - lado / 2,
          scale: String(entre(0.55, 1, sol)),
          opacity: Math.min(1, sol * 2),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: cy + lado * 0.5,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 22 * u,
          opacity: nombre,
          translate: `0px ${(1 - nombre) * 24 * u}px`,
        }}
      >
        <LogoDatina alto={150 * u} color="#ffffff" />
        <span
          style={{
            fontFamily: robotoMono,
            fontSize: 40 * u,
            color: "rgba(255,255,255,0.94)",
            letterSpacing: "0.02em",
          }}
        >
          datina.com.ar
        </span>
      </div>
    </AbsoluteFill>
  );
};

// El cierre de siempre, encima de la pregunta: el sol se cierra como un iris desde que la voz nombra a Datina
export const CierreReel: React.FC<{ desde: number }> = ({ desde }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <Sequence
      from={desde}
      durationInFrames={Math.max(1, durationInFrames - desde)}
      layout="none"
    >
      <CierreSol velocidad={VELOCIDAD_CIERRE} />
    </Sequence>
  );
};
// Hasta el final de la voz, del cierre del sol y de la frase del Himno
export const duracionReel = (voz: VozEditada, datina: number) =>
  duracionConCierre(voz, datina, VELOCIDAD_CIERRE);

// ─── Sonido ─────────────────────────────────────────────────────────────────────────────────────────────────────
// La voz (cuando esté grabada), la música más baja mientras habla, los efectos y la frase final del Himno, que entra
// 3 s antes de que termine la voz y sube cuando calla (como SonidoVox). `tiempos` son los de la voz, de verdad o de
// borrador: marcan dónde baja la música y dónde entra el Himno.
const HIMNO = "sonidos/himno-frase-final.wav";
export const SonidoReel: React.FC<{
  voz: string | null;
  tiempos: VozEditada;
  musica: IdMusica | null;
  efectos: Efecto[];
}> = ({ voz, tiempos, musica, efectos }) => {
  const { fps } = useVideoConfig();
  const pieza = musica ? MUSICAS[musica] : null;
  const tramos = useMemo(
    () => (voz ? tramosDeVoz(tiempos.palabras) : []),
    [voz, tiempos],
  );
  const desde = himnoDesde(tiempos);
  const finVoz = duracionVoz(tiempos);
  const apagar = (desde / fps) * 1000;
  return (
    <>
      {voz ? <Audio src={staticFile(voz)} volume={VOLUMEN_VOZ} /> : null}
      {pieza ? (
        <Audio
          src={staticFile(pieza.archivo)}
          volume={(c) =>
            VOLUMEN_VOZ *
            volumenMusica((c / fps) * 1000, {
              tramos,
              apagarEnMs: apagar,
              nivel: 0.14,
              entradaMs: 300,
              salidaMs: 500,
            })
          }
        />
      ) : null}
      {efectos.map((e, i) => (
        <Sequence key={i} from={e.desde} layout="none">
          <Audio
            src={staticFile(`sonidos/${e.archivo}.wav`)}
            volume={Math.min(1, e.volumen * NIVEL_EFECTOS)}
          />
        </Sequence>
      ))}
      <Sequence from={desde} layout="none">
        <Audio
          src={staticFile(HIMNO)}
          volume={(c) =>
            interpolate(
              c + desde,
              [
                desde,
                desde + 6,
                Math.max(desde + 7, finVoz),
                Math.max(desde + 8, finVoz + 9),
              ],
              [0, 0.22, 0.22, 0.6],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            )
          }
        />
      </Sequence>
    </>
  );
};

// ─── Guías ──────────────────────────────────────────────────────────────────────────────────────────────────────
// Las franjas que tapa Reels, con las medidas de este sistema, para la hoja de contacto. Nunca en un video publicado.
export function conGuiasReel<P extends Record<string, unknown>>(
  Componente: React.FC<P>,
) {
  const ConGuias: React.FC<P & { mostrarGuias?: boolean }> = (props) => {
    const { mostrarGuias = false, ...resto } = props;
    const { width: W, height: H } = useVideoConfig();
    const u = W / 1080;
    const z = REEL.zonas;
    const relleno = "rgba(200,16,46,0.12)";
    return (
      <>
        <Componente {...(resto as unknown as P)} />
        {mostrarGuias ? (
          <AbsoluteFill style={{ pointerEvents: "none" }}>
            <svg width={W} height={H}>
              <rect x={0} y={0} width={W} height={z.top * u} fill={relleno} />
              <rect
                x={0}
                y={H - z.bottom * u}
                width={W}
                height={z.bottom * u}
                fill={relleno}
              />
              <rect
                x={0}
                y={z.top * u}
                width={z.left * u}
                height={H - (z.top + z.bottom) * u}
                fill={relleno}
              />
              <rect
                x={W - z.right * u}
                y={z.top * u}
                width={z.right * u}
                height={H - (z.top + z.bottom) * u}
                fill={relleno}
              />
              <rect
                x={z.left * u}
                y={z.top * u}
                width={W - (z.left + z.right) * u}
                height={H - (z.top + z.bottom) * u}
                fill="none"
                stroke="#c8102e"
                strokeWidth={3 * u}
                strokeDasharray={`${14 * u} ${10 * u}`}
              />
            </svg>
          </AbsoluteFill>
        ) : null}
      </>
    );
  };
  ConGuias.displayName = `ConGuiasReel(${Componente.displayName ?? Componente.name})`;
  return ConGuias;
}
