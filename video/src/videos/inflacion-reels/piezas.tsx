// Piezas de los dos reels de la inflación (16 de diciembre de 2026), sobre su sistema visual oscuro (./sistema.tsx):
// el Banco Central de fondo, los billetes en collage, las banderas, la lluvia de billetes en tres planos, el hueco
// para una imagen que falta, el eje que cambia de escala y el golpe de una cifra.
//
// Imágenes: el edificio y los billetes son los que pasó el autor (public/local/, que git ignora: no se publican sin
// resolver su licencia, BITACORA.md, "Inflación: los ceros de la moneda", punto 15). Una imagen que falta deja su
// hueco con la ruta donde va, así se ve dónde entra.
import React from "react";
import {
  AbsoluteFill,
  getStaticFiles,
  Img,
  interpolate,
  random,
  staticFile,
} from "remotion";
import { DATINA } from "../../estilo/datina";
import { IMAGENES } from "../../estilo/licencias";
import { pct } from "../../estilo/textos";
import { Recorte } from "../inflacion-ceros/Serio";
import {
  type Caja,
  clamp,
  golpe,
  letra,
  REEL,
  suave,
  tramo,
  useReel,
} from "./sistema";

// ─── Archivos ───────────────────────────────────────────────────────────────────────────────────────────────────
let archivos: Set<string> | null = null;
const hay = (ruta: string) => {
  archivos ??= new Set(getStaticFiles().map((a) => a.name));
  return archivos.has(ruta);
};
export const hayLocal = (archivo: string) => hay(`local/${archivo}`);
const local = (archivo: string) => staticFile(`local/${archivo}`);

// ─── Papel pegado ───────────────────────────────────────────────────────────────────────────────────────────────
// El borde cortado a tijera: unos puntos por lado, corridos hacia adentro con semilla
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

export const Pegado: React.FC<{
  ancho: number;
  giro?: number;
  semilla: string;
  borde?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ ancho, giro = 0, semilla, borde = 0.028, style, children }) => {
  const { u } = useReel();
  return (
    <div
      style={{
        width: ancho,
        rotate: `${giro}deg`,
        filter: `drop-shadow(${5 * u}px ${12 * u}px ${16 * u}px rgba(0,0,0,0.7))`,
        ...style,
      }}
    >
      <div
        style={{
          clipPath: corte(semilla, 18, 1.3),
          backgroundColor: REEL.papel,
          padding: ancho * borde,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// La trama de imprenta sobre una foto: la une al papel y disimula una imagen chica agrandada
const Trama: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundImage:
        "radial-gradient(rgba(24,33,43,0.2) 0.8px, transparent 1.1px)",
      backgroundSize: "4px 4px",
      mixBlendMode: "multiply",
      opacity: 0.5,
    }}
  />
);

// El Banco Central, de fondo en todo el reel: la foto en dominio público de licencias.ts (la entrada de la calle
// Reconquista, con la bandera arriba), nítida y a cuadro entero sobre el negro. `luz` es cuánto se ve (1 en la portada,
// menos detrás de los gráficos) y `piso`, desde qué altura del cuadro (0 a 1) ya es todo negro, para el texto. La
// vereda con gente queda siempre debajo del piso. Se acerca muy despacio, como una foto filmada.
export const FondoBanco: React.FC<{ luz: number; piso: number }> = ({
  luz,
  piso,
}) => {
  const { t } = useReel();
  const a = Math.max(0, piso - 0.2) * 100;
  const b = Math.min(100, piso * 100);
  return (
    <AbsoluteFill style={{ backgroundColor: REEL.fondo }}>
      <Img
        src={staticFile(
          `imagenes/${IMAGENES["banco-central-reconquista"].archivo}`,
        )}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "56% 0%",
          opacity: luz,
          filter: "saturate(0.62) contrast(1.2) brightness(0.86)",
          scale: String(1.02 + 0.0016 * t),
          transformOrigin: "50% 28%",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, rgba(18,16,14,0.72) 0%, rgba(18,16,14,0.2) 13%, rgba(18,16,14,0) 24%, rgba(18,16,14,0) ${a.toFixed(1)}%, ${REEL.fondo} ${b.toFixed(1)}%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// Un velo negro entre la lluvia y el texto: una franja horizontal (de `desde` a `hasta`, en partes del alto) con los
// bordes fundidos, para que los billetes pasen por detrás de las cifras sin pisarlas
export const Velo: React.FC<{
  desde: number;
  hasta: number;
  k?: number;
  borde?: number;
}> = ({ desde, hasta, k = 1, borde = 0.09 }) =>
  k <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: k,
        background: `linear-gradient(180deg, rgba(18,16,14,0) ${((desde - borde) * 100).toFixed(1)}%, rgba(18,16,14,0.9) ${(desde * 100).toFixed(1)}%, rgba(18,16,14,0.9) ${(hasta * 100).toFixed(1)}%, rgba(18,16,14,0) ${((hasta + borde) * 100).toFixed(1)}%)`,
      }}
    />
  );

// El hueco de una imagen que falta: dice qué va y dónde se guarda
export const Hueco: React.FC<{
  ancho: number;
  proporcion: string;
  que: string;
  ruta: string;
}> = ({ ancho, proporcion, que, ruta }) => {
  const { u } = useReel();
  return (
    <div
      style={{
        width: ancho,
        aspectRatio: proporcion,
        boxSizing: "border-box",
        border: `${3 * u}px dashed ${REEL.grisMedio}`,
        borderRadius: 10 * u,
        backgroundImage: `repeating-linear-gradient(45deg, rgba(255,255,255,0.06) 0 ${10 * u}px, transparent ${10 * u}px ${20 * u}px)`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 4 * u,
        padding: 8 * u,
        textAlign: "center",
      }}
    >
      <div style={{ ...letra(24 * u, 750), color: REEL.grafito }}>{que}</div>
      <div
        style={{
          ...letra(17 * u, 500),
          color: REEL.gris,
          overflowWrap: "anywhere",
        }}
      >
        {ruta}
      </div>
    </div>
  );
};

// Un billete recortado. Si el archivo no está en public/local/, su hueco
export const Billete: React.FC<{
  archivo: string;
  ancho: number;
  semilla: string;
  que: string;
}> = ({ archivo, ancho, semilla, que }) =>
  hayLocal(archivo) ? (
    <Recorte src={archivo} ancho={ancho} semilla={semilla} sombra={0.55} />
  ) : (
    <Hueco
      ancho={ancho}
      proporcion="2.2 / 1"
      que={que}
      ruta={`public/local/${archivo}`}
    />
  );

// Una foto de archivo en collage: borde de papel, sombra, trama y su etiqueta. `id` es el de licencias.ts (lo único
// que se puede publicar). Mientras no esté, sirve un archivo del autor en public/local/ (solo para las maquetas) y, si
// tampoco está, queda el hueco.
export const FotoArchivo: React.FC<{
  id: string;
  etiqueta: string;
  ancho: number;
  giro?: number;
  style?: React.CSSProperties;
}> = ({ id, etiqueta, ancho, giro = -4, style }) => {
  const { u } = useReel();
  const registrada = (
    IMAGENES as Record<
      string,
      { archivo: string; autor: string; fecha: string; licencia: string }
    >
  )[id];
  const src = registrada
    ? staticFile(`imagenes/${registrada.archivo}`)
    : hayLocal(`${id}.jpg`)
      ? local(`${id}.jpg`)
      : null;
  return (
    <div style={{ width: ancho, rotate: `${giro}deg`, ...style }}>
      {src ? (
        <Pegado ancho={ancho} semilla={id} borde={0.04}>
          <div style={{ position: "relative" }}>
            <Img
              src={src}
              style={{
                display: "block",
                width: "100%",
                aspectRatio: "16 / 10",
                objectFit: "cover",
                filter: "grayscale(1) contrast(1.1)",
              }}
            />
            <Trama />
          </div>
          <div
            style={{
              ...letra(25 * u, 800, 88),
              color: REEL.sobreSol,
              paddingTop: 8 * u,
              textAlign: "center",
            }}
          >
            {etiqueta}
          </div>
          {registrada ? (
            <div
              style={{
                ...letra(15 * u, 500),
                color: REEL.grisSuave,
                textAlign: "center",
              }}
            >{`${registrada.autor}, ${registrada.fecha}. ${registrada.licencia}`}</div>
          ) : null}
        </Pegado>
      ) : (
        <>
          <Hueco
            ancho={ancho}
            proporcion="4 / 3"
            que="Foto de archivo"
            ruta={`licencias.ts: "${id}"`}
          />
          <div
            style={{
              ...letra(25 * u, 800, 88),
              paddingTop: 8 * u,
              textAlign: "center",
            }}
          >
            {etiqueta}
          </div>
        </>
      )}
    </div>
  );
};

// ─── Banderas ───────────────────────────────────────────────────────────────────────────────────────────────────
export type Pais = "ARG" | "PER" | "URY";
const AZUL_URUGUAY = "#0038a8";
const ROJO_PERU = "#d91023";
const Sol: React.FC<{ cx: number; cy: number; r: number }> = ({
  cx,
  cy,
  r,
}) => (
  <g>
    {Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8;
      return (
        <line
          key={i}
          x1={cx + Math.cos(a) * r * 0.9}
          y1={cy + Math.sin(a) * r * 0.9}
          x2={cx + Math.cos(a) * r * 1.75}
          y2={cy + Math.sin(a) * r * 1.75}
          stroke={DATINA.sol}
          strokeWidth={r * 0.2}
          strokeLinecap="round"
        />
      );
    })}
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill={DATINA.sol}
      stroke="#85340a"
      strokeWidth={r * 0.08}
    />
  </g>
);
// La bandera en un lienzo de 300 x 200
const Tela: React.FC<{ pais: Pais }> = ({ pais }) =>
  pais === "ARG" ? (
    <>
      <rect width={300} height={200} fill="#ffffff" />
      <rect width={300} height={66.7} fill={DATINA.celeste} />
      <rect y={133.3} width={300} height={66.7} fill={DATINA.celeste} />
      <Sol cx={150} cy={100} r={15} />
    </>
  ) : pais === "PER" ? (
    <>
      <rect width={300} height={200} fill="#ffffff" />
      <rect width={100} height={200} fill={ROJO_PERU} />
      <rect x={200} width={100} height={200} fill={ROJO_PERU} />
    </>
  ) : (
    <>
      <rect width={300} height={200} fill="#ffffff" />
      {[1, 3, 5, 7].map((i) => (
        <rect
          key={i}
          y={(i * 200) / 9}
          width={300}
          height={200 / 9}
          fill={AZUL_URUGUAY}
        />
      ))}
      <rect width={111} height={111.1} fill="#ffffff" />
      <Sol cx={55.5} cy={55.5} r={21} />
    </>
  );

// La bandera como un recorte pegado, con un brillo que la recorre
export const BanderaPapel: React.FC<{
  pais: Pais;
  ancho: number;
  giro?: number;
  style?: React.CSSProperties;
}> = ({ pais, ancho, giro = 0, style }) => {
  const { t } = useReel();
  const fase = (t * 34 + (pais === "ARG" ? 0 : pais === "PER" ? 40 : 80)) % 160;
  return (
    <Pegado
      ancho={ancho}
      giro={giro + 1.3 * Math.sin(t * 1.4 + ancho)}
      semilla={`bandera-${pais}`}
      borde={0.04}
      style={style}
    >
      <div style={{ position: "relative" }}>
        <svg viewBox="0 0 300 200" style={{ display: "block", width: "100%" }}>
          <Tela pais={pais} />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(105deg, rgba(24,33,43,0.1) ${fase - 60}%, rgba(255,255,255,0.3) ${fase - 30}%, rgba(24,33,43,0.12) ${fase}%, rgba(255,255,255,0.22) ${fase + 30}%, rgba(24,33,43,0.1) ${fase + 60}%)`,
          }}
        />
      </div>
    </Pegado>
  );
};

// La insignia redonda de cada país, para la punta de su línea
export const Insignia: React.FC<{
  pais: Pais;
  tamano: number;
  style?: React.CSSProperties;
}> = ({ pais, tamano, style }) => {
  const { u } = useReel();
  return (
    <div
      style={{
        width: tamano,
        height: tamano,
        borderRadius: "50%",
        overflow: "hidden",
        boxSizing: "border-box",
        border: `${3 * u}px solid ${REEL.papel}`,
        boxShadow: `0 ${2 * u}px ${8 * u}px rgba(0,0,0,0.6)`,
        backgroundColor: REEL.papel,
        flexShrink: 0,
        ...style,
      }}
    >
      {/* Uruguay se reconoce por el sol del cantón: el recorte va sobre la izquierda */}
      <svg
        viewBox={pais === "URY" ? "0 0 170 170" : "50 0 200 200"}
        style={{ display: "block", width: "100%", height: "100%" }}
      >
        <Tela pais={pais} />
      </svg>
    </div>
  );
};

// ─── La lluvia de billetes ────────────────────────────────────────────────────────────────────────────────────
// Elegida por el autor el 16/12/2026 entre las tres aperturas ("tomá la lluvia") y pedida otra vez sobre el fondo
// negro. Tres planos, como en el video largo: atrás, billetes chicos, oscuros y fuera de foco. En el medio, los
// nítidos. Adelante, unos pocos grandes por los costados. Cae sin parar (cada billete vuelve a entrar por arriba), así
// sigue de una escena a la otra. La capa "fondo" son los dos planos de atrás y la capa "frente", el de adelante: entre
// las dos van el velo y las cifras. `atras`, `medio` y `adelante` (0 a 1) son cuánto se ve cada plano.
const GRANDES = [
  "peso-ley-1.png",
  "peso-argentino.png",
  "austral-10000.png",
  "peso-hoy-10000.png",
  "austral-50000-lamina.png",
  "peso-argentino-1000.png",
  "austral-100000-lamina.png",
  "austral-500000-lamina.png",
];
const CHICOS = [
  "serie-100-frente.png",
  "serie-500-frente.png",
  "peso-argentino-1000.png",
  "serie-1000-frente.png",
  "serie-50-dorso.png",
  "serie-10-frente.png",
];
const PLANOS = [
  {
    id: "atras",
    n: 18,
    ancho: [84, 150],
    vel: [0.09, 0.15],
    foco: 2.4,
    brillo: 0.5,
    lista: CHICOS,
  },
  {
    id: "medio",
    n: 13,
    ancho: [176, 270],
    vel: [0.19, 0.3],
    foco: 0,
    brillo: 0.9,
    lista: GRANDES,
  },
  {
    id: "adelante",
    n: 5,
    ancho: [300, 400],
    vel: [0.36, 0.5],
    foco: 1.8,
    brillo: 1,
    lista: GRANDES,
  },
] as const;
export const LluviaBilletes: React.FC<{
  f: number;
  capa: "fondo" | "frente";
  atras?: number;
  medio?: number;
  adelante?: number;
}> = ({ f, capa, atras = 1, medio = 1, adelante = 1 }) => {
  const { W, H, u } = useReel();
  const t = f / 30 + 4;
  const cuanto = { atras, medio, adelante };
  return (
    <>
      {PLANOS.filter((P) => (P.id === "adelante") === (capa === "frente")).map(
        (P) => {
          const ver = cuanto[P.id];
          if (ver <= 0) return null;
          return Array.from({ length: P.n }, (_, i) => {
            const k = `${P.id}-${i}`;
            if (!hayLocal(P.lista[i % P.lista.length])) return null;
            const ancho =
              (P.ancho[0] + (P.ancho[1] - P.ancho[0]) * random(`a-${k}`)) * u;
            const vel =
              (P.vel[0] + (P.vel[1] - P.vel[0]) * random(`v-${k}`)) * H;
            const largo = H + 2 * ancho;
            const y = ((vel * t + random(`y-${k}`) * largo) % largo) - ancho;
            const w = 1.5 + 1.5 * random(`w-${k}`);
            const fase = random(`f-${k}`) * 6.28;
            const lado = (i + 0.7 * random(`x-${k}`)) / P.n;
            // los de adelante asoman por el borde derecho, sobre el margen de los botones: no tapan las cifras
            const x0 =
              P.id === "adelante"
                ? (1.07 + 0.06 * lado) * W
                : (0.02 + 0.96 * lado) * W;
            const x =
              x0 + (P.id === "atras" ? 26 : 46) * u * Math.sin(w * t + fase);
            // ninguno nítido pasa por detrás de la firma de Datina (arriba a la izquierda)
            const lejos =
              P.id === "atras"
                ? 1
                : Math.max(
                    (x - ancho / 2 - 330 * u) / (120 * u),
                    (150 * u - y) / (90 * u),
                    (y - ancho * 0.25 - 330 * u) / (90 * u),
                  );
            const o = ver * interpolate(lejos, [0, 1], [0, 1], clamp);
            if (o <= 0) return null;
            const rx = 58 * Math.sin(w * 1.5 * t + fase * 1.3);
            const luz =
              P.brillo * (0.8 + 0.2 * Math.abs(Math.cos((rx * Math.PI) / 180)));
            return (
              <div
                key={k}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  translate: "-50% -50%",
                  opacity: o,
                  filter: `brightness(${luz.toFixed(2)})${P.foco ? ` blur(${(P.foco * u).toFixed(1)}px)` : ""}`,
                  transform: `perspective(${900 * u}px) rotate(${((random(`g-${k}`) - 0.5) * 70 + 22 * Math.cos(w * t + fase)).toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg)`,
                }}
              >
                <Recorte
                  src={P.lista[i % P.lista.length]}
                  ancho={ancho}
                  semilla={k}
                  sombra={P.id === "adelante" ? 1.5 : 0.8}
                />
              </div>
            );
          });
        },
      )}
    </>
  );
};

// ─── El eje que cambia de escala ────────────────────────────────────────────────────────────────────────────────
// Reglas horizontales con su porcentaje. `techo` es el valor del borde de arriba: cuando sube, las marcas que quedan
// pegadas a la base se apagan y entran las más altas. La de `umbral` (10%) va punteada, con su zona sombreada debajo.
export const EjeVivo: React.FC<{
  caja: Caja;
  techo: number;
  marcas: number[];
  umbral: number;
  k?: number;
  zona?: string;
}> = ({ caja, techo, marcas, umbral, k = 1, zona }) => {
  const { u } = useReel();
  const Y = (v: number) => caja.y1 - (v / techo) * (caja.y1 - caja.y0);
  const visible = (v: number) =>
    interpolate(v / techo, [0.1, 0.16, 0.93, 0.99], [0, 1, 1, 0], clamp) * k;
  const oUmbral = interpolate(umbral / techo, [0.02, 0.035], [0, 1], clamp) * k;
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
        <rect
          x={caja.x0}
          y={Y(umbral)}
          width={caja.x1 - caja.x0}
          height={caja.y1 - Y(umbral)}
          fill={REEL.celesteSuave}
          opacity={0.75 * k}
        />
        {marcas.map((v) => (
          <line
            key={v}
            x1={caja.x0}
            x2={caja.x1}
            y1={Y(v)}
            y2={Y(v)}
            stroke={REEL.regla}
            strokeWidth={2 * u}
            opacity={visible(v)}
          />
        ))}
        <line
          x1={caja.x0}
          x2={caja.x1}
          y1={Y(umbral)}
          y2={Y(umbral)}
          stroke={REEL.grafito}
          strokeWidth={2.5 * u}
          strokeDasharray={`${3 * u} ${9 * u}`}
          strokeLinecap="round"
          opacity={oUmbral}
        />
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
      {marcas.map((v) => (
        <div
          key={v}
          style={{
            position: "absolute",
            right: `calc(100% - ${caja.x0 - 12 * u}px)`,
            top: Y(v) - 17 * u,
            ...letra(28 * u, 550),
            color: REEL.gris,
            opacity: visible(v),
            whiteSpace: "nowrap",
          }}
        >
          {pct(v)}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          right: `calc(100% - ${caja.x0 - 12 * u}px)`,
          top: Y(umbral) - 17 * u,
          ...letra(28 * u, 800),
          color: REEL.grafito,
          opacity: oUmbral,
          whiteSpace: "nowrap",
        }}
      >
        {pct(umbral)}
      </div>
      {zona ? (
        <div
          style={{
            position: "absolute",
            left: caja.x0 + 14 * u,
            top: Y(umbral) - 44 * u,
            ...letra(25 * u, 700),
            color: REEL.grafito,
            opacity: oUmbral,
            whiteSpace: "nowrap",
            textShadow: `0 0 ${6 * u}px ${REEL.fondo}, 0 0 ${6 * u}px ${REEL.fondo}`,
          }}
        >
          {zona}
        </div>
      ) : null}
    </>
  );
};

// ─── El golpe ───────────────────────────────────────────────────────────────────────────────────────────────────
// Lo que va adentro llega chico, se pasa y vuelve a su tamaño (el "zoom in y zoom out" del dato protagonista), y se va
// en `sale`
export const Golpe: React.FC<{
  f: number;
  desde: number;
  sale?: number;
  origen?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ f, desde, sale, origen = "0% 70%", style, children }) => {
  const o =
    tramo(f, desde, 4) * (sale === undefined ? 1 : 1 - tramo(f, sale, 6));
  if (o <= 0) return null;
  const escala = interpolate(
    f,
    [desde, desde + 5, desde + 12],
    [0.55, 1.14, 1],
    { ...clamp, easing: suave },
  );
  return (
    <div
      style={{
        opacity: o,
        scale: String(escala),
        transformOrigin: origen,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
// Un latido de algo que ya está en pantalla cuando la voz lo nombra
export const latido = (f: number, t0: number) =>
  interpolate(f, [t0, t0 + 4, t0 + 13], [0, 1, 0], clamp);
export { golpe };
