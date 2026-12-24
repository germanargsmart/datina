// Las piezas de papel recortado de los videos en collage, para PISA y Sueldo docente (22 de diciembre de 2026). Son las
// de SalariosCollage, copiadas sin cambios de aspecto: tiras de papel que caen y se asientan, hojas rasgadas que cruzan
// el cuadro entre escenas, el mapa de papel con la imagen satelital y el final con el sitio. SalariosCollage conserva
// su copia para no tocar un video terminado: unificarlas es una tarea aparte.
// Todo a 12 poses por segundo: cada componente recibe `t`, el tiempo ya pasado por enPoses.
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, Img, interpolate, random, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { geoPath, geoTransverseMercator } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import provinciasGeo from "../../datos/provincias.json";
import { DATINA } from "../../estilo/datina";
import { IMAGENES } from "../../estilo/licencias";
import { LIMITES } from "../../estilo/satelital";
import { avance, CREMA, mono, saira } from "../salarios-collage/afiche";

export const FPS = 30;
export const cuadro = (seg: number) => Math.round(seg * FPS);
export const TINTA = DATINA.tinta;
export const BAJADA = "#2b3440";
export const OCDE = "#7a4fa0"; // --ocde de scripts/datina.css: el violeta es solo para la OCDE

// ---------- curvas
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const P = (t: number, a: number, d: number) => cl((t - a) / d);
export const io = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const back = (p: number, s = 1.2) => (p <= 0 ? 0 : 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2));
export const vaiven = (t: number, k: number, a = 0.5, f = 0.45) => a * Math.sin(2 * Math.PI * f * t + k * 1.7);

// renglones de hasta `max` letras
export const partir = (txt: string, max: number) => {
  const out: string[] = [];
  let l = "";
  for (const w of txt.split(" ")) {
    if (l && (l + " " + w).length > max) {
      out.push(l);
      l = w;
    } else l = l ? `${l} ${w}` : w;
  }
  if (l) out.push(l);
  return out;
};
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const mesTexto = (iso: string) => `${MESES[+iso.slice(5, 7) - 1]} de ${iso.slice(0, 4)}`;

// ---------- la voz: un solo archivo, y cada frase suena en su lugar con los tiempos que anota scripts/usar-voz.mjs
export type FrasesVoz = { archivo: string; frases: { id: string; desde: number; hasta: number; marcas?: number[] }[] };
// `textos` son las frases del guion (src/datos/<tema>-voz.json): `pal` busca una palabra por lo que dice, no por su
// lugar, así un cambio del guion no deja una escena entrando con otra palabra (y si la palabra ya no está, frena).
export const crearVoz = (voz: FrasesVoz, textos: { id: string; texto: string }[]) => {
  const fr = (id: string) => {
    const f = voz.frases.find((x) => x.id === id);
    if (!f) throw new Error(`La voz no tiene la frase ${id}`);
    return f;
  };
  const dura = (id: string) => fr(id).hasta - fr(id).desde;
  // cuándo empieza la palabra k de una frase, desde el comienzo de la frase
  const marca = (id: string, k: number) => {
    const m = fr(id).marcas?.[k];
    if (m === undefined) throw new Error(`La frase ${id} no tiene la palabra ${k}`);
    return m;
  };
  // cuándo empieza la palabra `palabra` (la n-ésima vez que aparece), sin contar los signos
  const pal = (id: string, palabra: string, n = 1) => {
    const t = textos.find((x) => x.id === id);
    if (!t) throw new Error(`El guion no tiene la frase ${id}`);
    const limpio = (w: string) => w.replace(/^[¿¡]+/, "").replace(/[.,:?!]+$/, "");
    let k = -1;
    const ws = t.texto.split(/\s+/);
    for (let i = 0, vistas = 0; i < ws.length; i++) if (limpio(ws[i]) === palabra && ++vistas === n) k = i;
    if (k < 0) throw new Error(`La frase ${id} ya no dice "${palabra}"`);
    return marca(id, k);
  };
  const en: Record<string, number> = {};
  // pone la frase en `seg` y devuelve dónde termina
  const v = (id: string, seg: number) => {
    en[id] = seg;
    return seg + dura(id);
  };
  return { fr, dura, marca, pal, en, v };
};

// ---------- papel recortado
// Grano del papel dibujado con un filtro (sin imagen: Remotion no espera a las imágenes de fondo del CSS)
export const Grano: React.FC = () => (
  <svg width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
    <rect width="100%" height="100%" filter="url(#collage-grano)" />
  </svg>
);
// Corte rasgado en porcentajes y px: dientes chicos arriba y abajo, más gruesos a los costados
export const corte = (semilla: string, n = 26, m = 5) => {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) pts.push(`${((i / n) * 100).toFixed(2)}% ${(random(`${semilla}a${i}`) * 6).toFixed(1)}px`);
  for (let i = 0; i < m; i++) pts.push(`calc(100% - ${(random(`${semilla}b${i}`) * 10).toFixed(1)}px) ${((i / m) * 100).toFixed(2)}%`);
  for (let i = 0; i < n; i++) pts.push(`${(100 - (i / n) * 100).toFixed(2)}% calc(100% - ${(random(`${semilla}c${i}`) * 6).toFixed(1)}px)`);
  for (let i = 0; i < m; i++) pts.push(`${(random(`${semilla}d${i}`) * 10).toFixed(1)}px ${(100 - (i / m) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(",")})`;
};

type Caida = { t: number; desde: number; x: number; y: number; giro?: number; k?: number; dy?: number; dg?: number; dur?: number; sale?: number; escala?: number };
// Una tira de papel tirada sobre la hoja: entra desde abajo con un giro y se asienta con un rebote chico.
// Con `sale`, se va hacia abajo más rápido de lo que entró.
export const Tira: React.FC<
  Caida & { semilla: string; fondo?: string; style?: React.CSSProperties; children: React.ReactNode; ancla?: "centro" | "izquierda" }
> = ({ t, desde, x, y, giro = 0, k = 0, dy = 560, dg = 12, dur = 0.55, sale, escala = 1, semilla, fondo = "#ffffff", style, children, ancla = "centro" }) => {
  const clip = useMemo(() => corte(semilla), [semilla]);
  const p = P(t, desde, dur);
  const b = back(p);
  const q = sale === undefined ? 0 : io(P(t, sale, 0.32));
  if (p <= 0 || q >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${ancla === "centro" ? "-50%" : "0"},-50%) translate(0px,${(dy * (1 - b) + q * 900).toFixed(1)}px) rotate(${(giro + dg * (1 - b) + vaiven(t, k)).toFixed(2)}deg) scale(${escala})`,
        filter: "drop-shadow(0 12px 10px rgba(24,33,43,.20)) drop-shadow(0 2px 2px rgba(24,33,43,.16))",
      }}
    >
      <div
        style={{
          clipPath: clip,
          backgroundColor: fondo,
          position: "relative",
          padding: "14px 34px 18px",
          whiteSpace: "nowrap",
          fontFamily: saira,
          color: TINTA,
          ...style,
        }}
      >
        {children}
        <Grano />
      </div>
    </div>
  );
};

// Ruido suave con semilla, para los bordes de las hojas
const ruido = (w: number, paso: number, semilla: string) => {
  const n = Math.ceil(w / paso) + 3;
  const v = Array.from({ length: n }, (_, i) => random(`${semilla}-${paso}-${i}`) - 0.5);
  return (x: number) => {
    const u = x / paso;
    const i = Math.floor(u);
    const f = u - i;
    const s = (1 - Math.cos(Math.PI * f)) / 2;
    return v[i] * (1 - s) + v[i + 1] * s;
  };
};
const borde = (w: number, semilla: string) => {
  const a = ruido(w, 260, semilla), b = ruido(w, 80, semilla), c = ruido(w, 24, semilla), d = ruido(w, 7, semilla);
  return (x: number) => a(x) * 70 + b(x) * 28 + c(x) * 12 + d(x) * 5;
};
// Hoja rasgada (arriba, abajo o los dos bordes), con su fibra blanca y grano
const Hoja: React.FC<{ ancho: number; alto: number; color: string; arriba: boolean; abajo: boolean; semilla: string; style?: React.CSSProperties }> = ({
  ancho,
  alto,
  color,
  arriba,
  abajo,
  semilla,
  style,
}) => {
  const [fibra, papel] = useMemo(() => {
    const M = 70;
    const sup = arriba ? borde(ancho, `${semilla}-s`) : null;
    const inf = abajo ? borde(ancho, `${semilla}-i`) : null;
    const f1 = ruido(ancho, 36, `${semilla}-f`), f2 = ruido(ancho, 9, `${semilla}-g`);
    const fib = (x: number) => Math.max(5, 15 + f1(x) * 24 + f2(x) * 9);
    const xs: number[] = [];
    for (let x = 0; x <= ancho; x += 8) xs.push(x);
    const ruta = (desp: (x: number) => number) => {
      const a = xs.map((x) => [x, sup ? M + sup(x) - desp(x) : 0]);
      const b = [...xs].reverse().map((x) => [x, inf ? alto - M + inf(x) + desp(x) : alto]);
      return "M" + [...a, ...b].map((p) => `${p[0]} ${p[1].toFixed(1)}`).join("L") + "Z";
    };
    return [ruta(fib), ruta(() => 0)];
  }, [ancho, alto, arriba, abajo, semilla]);
  return (
    <svg width={ancho} height={alto} style={{ position: "absolute", overflow: "visible", filter: "drop-shadow(0 18px 22px rgba(24,33,43,.28))", ...style }}>
      <path d={fibra} fill="#f4f1ea" />
      <path d={papel} fill={color} />
      <path d={papel} fill="#000" filter="url(#collage-grano)" />
    </svg>
  );
};
// Cortina entre escenas: una hoja rasgada cruza el cuadro de abajo hacia arriba y la escena cambia cuando lo tapa
const ALTO_CORTINA = 2700;
export const Cortina: React.FC<{ t: number; medio: number; color: string; semilla: string }> = ({ t, medio, color, semilla }) => {
  const p = io(P(t, medio - 0.55, 1.1));
  if (p <= 0 || p >= 1) return null;
  const y = lerp(1960, -ALTO_CORTINA - 40, p);
  return <Hoja ancho={1300} alto={ALTO_CORTINA} color={color} arriba abajo semilla={semilla} style={{ left: -110, top: y, rotate: `${lerp(-4, 3, p)}deg` }} />;
};

export const Filtros: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="collage-pegote" x="-20%" y="-20%" width="140%" height="140%">
        <feMorphology in="SourceAlpha" operator="dilate" radius={11} result="d" />
        <feTurbulence type="fractalNoise" baseFrequency={0.045} numOctaves={2} seed={5} result="n" />
        <feDisplacementMap in="d" in2="n" scale={12} xChannelSelector="R" yChannelSelector="G" result="dd" />
        <feFlood floodColor="#ffffff" result="w" />
        <feComposite in="w" in2="dd" operator="in" result="borde" />
        <feGaussianBlur in="dd" stdDeviation={9} result="b" />
        <feOffset in="b" dy={12} result="ob" />
        <feFlood floodColor={TINTA} floodOpacity={0.26} />
        <feComposite in2="ob" operator="in" result="sombra" />
        <feMerge>
          <feMergeNode in="sombra" />
          <feMergeNode in="borde" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="collage-grano" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={3} result="fino" />
        <feColorMatrix in="fino" type="matrix" values="0 0 0 0 0.30  0 0 0 0 0.28  0 0 0 0 0.22  0.22 0 0 0 -0.06" result="g" />
        <feComposite in="g" in2="SourceAlpha" operator="in" />
      </filter>
    </defs>
  </svg>
);

// Un recorte pegado con borde blanco (los billetes de la portada de SalariosCollage)
export const Pegote: React.FC<{ t: number; desde: number; x: number; y: number; giro: number; escala?: number; archivo?: string }> = ({
  t,
  desde,
  x,
  y,
  giro,
  escala = 1,
  archivo = "collage/billetes.svg",
}) => {
  const p = P(t, desde, 0.5);
  if (p <= 0) return null;
  const b = back(p, 1.6);
  return (
    <Img
      src={staticFile(archivo)}
      style={{ position: "absolute", left: x - 150 * escala, top: y - 150 * escala, width: 300 * escala, height: 300 * escala, filter: "url(#collage-pegote)", transform: `scale(${b}) rotate(${giro + 20 * (1 - b) + vaiven(t, 7)}deg)` }}
    />
  );
};

// ---------- estilos de letra: la familia de los afiches de comercio exterior (Saira Condensed, Piazzolla y Chivo Mono)
export const TITULO: React.CSSProperties = { fontFamily: saira, fontSize: 62, fontWeight: 800, letterSpacing: -0.3, lineHeight: 1.05 };
export const MONO: React.CSSProperties = { fontFamily: mono, fontWeight: 500, fontSize: 30, letterSpacing: 0.3 };
export const ROTULO: React.CSSProperties = { fontFamily: saira, fontSize: 56, fontWeight: 900, letterSpacing: 1.5, textTransform: "uppercase", padding: "8px 30px 12px" };
export const CIFRA: React.CSSProperties = { padding: "18px 40px 22px" };
export const TARJETA: React.CSSProperties = { fontFamily: saira, whiteSpace: "normal", width: 860, textAlign: "center", fontSize: 44, fontWeight: 600, lineHeight: 1.2, color: BAJADA, padding: "24px 40px 28px" };

// ---------- el mapa de papel
type Props = { codigo_indec: string; nombre: string };
const geo = provinciasGeo as unknown as FeatureCollection<Geometry, Props>;
export const MAPA = { ancho: 480, alto: 860 };
const proyeccion = geoTransverseMercator().rotate([65, 0]).fitExtent([[0, 0], [MAPA.ancho, MAPA.alto]], geo);
const camino = geoPath(proyeccion);
// Borde rasgado dibujado en la geometría y no con un filtro: los filtros de SVG con la cámara cerca rompían el cuadro
// en Chrome. Cada tramo largo se parte en pedacitos y cada punto se corre un poco, siempre igual para la misma provincia.
const rasgar = (d: string, semilla: string) => {
  let k = 0;
  return d.replace(/M([^MZ]+)Z/g, (_, cuerpo: string) => {
    const pts = cuerpo.split("L").map((xy) => xy.split(",").map(Number) as [number, number]);
    const out: string[] = [];
    pts.forEach(([x, y], i) => {
      const [nx, ny] = pts[(i + 1) % pts.length];
      const largo = Math.hypot(nx - x, ny - y);
      const n = Math.max(1, Math.ceil(largo / 2.2));
      for (let j = 0; j < n; j++) {
        const f = j / n;
        const r = (random(`${semilla}-${k++}`) - 0.5) * 1.3;
        const px = x + (nx - x) * f - ((ny - y) / (largo || 1)) * r;
        const py = y + (ny - y) * f + ((nx - x) / (largo || 1)) * r;
        out.push(`${px.toFixed(2)},${py.toFixed(2)}`);
      }
    });
    return `M${out.join("L")}Z`;
  });
};
const PAPELES = ["#dcebf8", "#e6eff8", "#d1e4f5", "#eef3f8", "#e3ecf3", "#d8e6f2"];
const PIEZAS_BASE = (() => {
  const p = geo.features.map((f) => ({ cod: f.properties.codigo_indec, d: rasgar(camino(f) ?? "", `borde-${f.properties.codigo_indec}`), c: camino.centroid(f), caja: camino.bounds(f) }));
  const orden = [...p].sort((a, b) => a.c[1] - b.c[1]).map((x) => x.cod);
  return p.map((x) => ({ ...x, i: orden.indexOf(x.cod), base: PAPELES[Math.floor(random(`papel-${x.cod}`) * PAPELES.length)] }));
})();
export const piezaMapa = (cod: string) => {
  const p = PIEZAS_BASE.find((x) => x.cod === cod);
  if (!p) throw new Error(`Falta la jurisdicción ${cod} en el mapa`);
  return p;
};
export type Cam = { fx: number; fy: number; s: number; sx: number; sy: number };
export const CAM_ENTERO: Cam = { fx: MAPA.ancho / 2, fy: MAPA.alto / 2, s: 1.3, sx: 540, sy: 1030 };
// la cámara sobre una jurisdicción
export const camEn = (cod: string, s: number, sy: number): Cam => ({ fx: piezaMapa(cod).c[0], fy: piezaMapa(cod).c[1], s, sx: 540, sy });
// la cámara sobre varias jurisdicciones (Tierra del Fuego cuenta solo la Isla Grande: su pieza llega a la Antártida)
export const camSobre = (cods: string[], alto: number, ancho: number, sy: number): Cam => {
  const cajas = cods.filter((c) => c !== "94").map((c) => piezaMapa(c).caja);
  const x0 = Math.min(...cajas.map((c) => c[0][0])), x1 = Math.max(...cajas.map((c) => c[1][0]));
  const y0 = Math.min(...cajas.map((c) => c[0][1])), y1 = Math.max(...cajas.map((c) => c[1][1])) * (cods.includes("94") ? 1.06 : 1);
  return { fx: (x0 + x1) / 2, fy: (y0 + y1) / 2, s: Math.min(alto / (y1 - y0), ancho / (x1 - x0)), sx: 540, sy };
};
const mezclar = (a: Cam, b: Cam, p: number): Cam => ({
  fx: lerp(a.fx, b.fx, p),
  fy: lerp(a.fy, b.fy, p),
  s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), p)),
  sx: lerp(a.sx, b.sx, p),
  sy: lerp(a.sy, b.sy, p),
});
// la cámara en el tiempo t: cada tramo es [desde, a, b], y viaja de a hasta b en 0,75 s
export const camara = (t: number, tramos: [number, Cam, Cam][]): Cam => {
  let c = tramos.length ? tramos[0][1] : CAM_ENTERO;
  for (const [desde, a, b] of tramos) if (t >= desde) c = mezclar(a, b, io(P(t, desde, 0.75)));
  return c;
};
// Cada pieza del mapa es un recorte de la imagen satelital de la NASA, reproyectada una vez con la misma proyección
// que dibuja las provincias, así los límites coinciden.
const SAT = "satelite-argentina" as const;
const NITIDEZ = 2;
let satCache: string | null = null; // se calcula una vez por pestaña del navegador
const useSatelite = (usar: boolean) => {
  const [url, setUrl] = useState<string | null>(satCache);
  const [espera] = useState(() => (satCache || !usar ? null : delayRender("Satélite del mapa")));
  useEffect(() => {
    if (satCache || espera === null) return;
    const lim = LIMITES[SAT];
    if (!lim) throw new Error("Faltan los límites del satélite");
    const W = MAPA.ancho * NITIDEZ;
    const H = MAPA.alto * NITIDEZ;
    const proy = geoTransverseMercator().rotate([65, 0]).fitExtent([[0, 0], [W, H]], geo);
    const img = new Image();
    img.onload = () => {
      const f = document.createElement("canvas");
      f.width = img.width;
      f.height = img.height;
      const cf = f.getContext("2d", { willReadFrequently: true });
      const d = document.createElement("canvas");
      d.width = W;
      d.height = H;
      const cd = d.getContext("2d");
      if (!cf || !cd) throw new Error("Sin lienzo para el satélite");
      cf.drawImage(img, 0, 0);
      const o = cf.getImageData(0, 0, img.width, img.height).data;
      const sal = cd.createImageData(W, H);
      const gx = img.width / (lim.este - lim.oeste);
      const gy = img.height / (lim.norte - lim.sur);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const ll = proy.invert?.([x + 0.5, y + 0.5]);
          if (!ll) continue;
          const sx = Math.min(img.width - 1, Math.max(0, Math.round((ll[0] - lim.oeste) * gx)));
          const sy = Math.min(img.height - 1, Math.max(0, Math.round((lim.norte - ll[1]) * gy)));
          const a = (sy * img.width + sx) * 4;
          const b = (y * W + x) * 4;
          sal.data[b] = o[a];
          sal.data[b + 1] = o[a + 1];
          sal.data[b + 2] = o[a + 2];
          sal.data[b + 3] = 255;
        }
      }
      cd.putImageData(sal, 0, 0);
      satCache = d.toDataURL("image/jpeg", 0.92);
      setUrl(satCache);
      continueRender(espera);
    };
    img.onerror = () => {
      throw new Error("No se pudo cargar la imagen satelital");
    };
    img.src = staticFile(`imagenes/${IMAGENES[SAT].archivo}`);
  }, [espera]);
  return usar ? url : null;
};
// Cómo se ve cada pieza en el tiempo t: el color que la cubre y cuánto, cuánto se levanta (0 a 1), el borde de tinta
// (0 a 1) y, si se nombra, una foto del lugar desde un momento (solo imágenes del registro de licencias)
export type Pieza = { color: string; op: number; levanta?: number; tinta?: number; foto?: { imagen: keyof typeof IMAGENES; desde: number; borde: string } };
export const MapaPapel: React.FC<{ t: number; entra: number; cam: Cam; pieza: (cod: string, t: number) => Pieza; arriba: string[]; satelite?: boolean }> = ({
  t,
  entra,
  cam: c,
  pieza,
  arriba,
  satelite = false,
}) => {
  const sat = useSatelite(satelite);
  const px = (n: number) => n / c.s; // n píxeles del cuadro, en unidades del mapa
  const piezas = useMemo(() => [...PIEZAS_BASE].sort((a, b) => arriba.indexOf(a.cod) - arriba.indexOf(b.cod)), [arriba]);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", filter: "drop-shadow(0 5px 4px rgba(24,33,43,.22))" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          {sat ? <image id="collage-sat" href={sat} x={0} y={0} width={MAPA.ancho} height={MAPA.alto} preserveAspectRatio="none" /> : null}
          {piezas.map((o) => (
            <clipPath key={o.cod} id={`collage-recorte-${o.cod}`}>
              <path d={o.d} />
            </clipPath>
          ))}
        </defs>
        <g transform={`translate(${c.sx - c.fx * c.s} ${c.sy - c.fy * c.s}) scale(${c.s})`}>
          {piezas.map((o) => {
            const p = P(t, entra + o.i * 0.05, 0.55);
            if (p <= 0) return null;
            const b = back(p, 1.3);
            const est = pieza(o.cod, t);
            const lev = est.levanta ?? 0;
            const sg = o.i % 2 ? 1 : -1;
            const dy = (1100 / c.s) * (1 - b) - lev * 6;
            const r = sg * (12 + ((o.i * 7) % 11)) * (1 - b) + vaiven(t, o.i, 0.3);
            const e = 1 + lev * 0.12;
            const ubica = `translate(${o.c[0]} ${o.c[1] + dy}) rotate(${r.toFixed(2)}) scale(${e.toFixed(4)}) translate(${-o.c[0]} ${-o.c[1]})`;
            const foto = est.foto && t >= est.foto.desde ? est.foto : null;
            return (
              <g key={o.cod} transform={ubica}>
                {lev > 0.01 ? <path d={o.d} fill={TINTA} opacity={0.2 * Math.min(1, lev)} transform={`translate(${px(3)} ${px(4 + 10 * lev)})`} /> : null}
                <path d={o.d} fill={o.base} stroke="#ffffff" strokeWidth={px(5)} strokeLinejoin="round" paintOrder="stroke" />
                {sat ? <use href="#collage-sat" clipPath={`url(#collage-recorte-${o.cod})`} /> : null}
                <path d={o.d} fill={est.color} opacity={est.op} />
                {foto ? (
                  <g opacity={avance(t, foto.desde + 0.1, 0.45)}>
                    <image
                      href={staticFile(`imagenes/${IMAGENES[foto.imagen].archivo}`)}
                      x={o.caja[0][0]}
                      y={o.caja[0][1]}
                      width={o.caja[1][0] - o.caja[0][0]}
                      height={o.caja[1][1] - o.caja[0][1]}
                      preserveAspectRatio="xMidYMid slice"
                      clipPath={`url(#collage-recorte-${o.cod})`}
                    />
                    <path d={o.d} fill="none" stroke={foto.borde} strokeWidth={px(6)} strokeLinejoin="round" />
                  </g>
                ) : null}
                {est.tinta ? <path d={o.d} fill="none" stroke={TINTA} strokeWidth={px(3.2) * est.tinta} strokeLinejoin="round" /> : null}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

// ---------- el final: la pregunta al público y el sitio
export const Final: React.FC<{ t: number; publico: number; sitio: number; enSitio: number; pregunta: string; busca: string }> = ({ t, publico, sitio, enSitio, pregunta, busca }) => (
  <>
    <Tira t={t} desde={publico} x={540} y={760} giro={-1.2} k={8} semilla="publico" fondo={TINTA} style={{ ...TARJETA, color: CREMA, fontSize: 76, fontWeight: 800, width: 760, padding: "30px 44px 36px" }}>
      {pregunta}
    </Tira>
    <Tira t={t} desde={sitio} x={540} y={1000} giro={1} k={9} semilla="buscala" fondo="#ffffff" style={{ ...TITULO, fontSize: 50 }}>
      {busca}
    </Tira>
    <Tira t={t} desde={enSitio} x={540} y={1120} giro={-0.8} k={10} semilla="sitio" fondo={DATINA.celesteFuerte} style={{ ...TITULO, fontSize: 84, fontWeight: 900, color: "#ffffff", padding: "12px 40px 18px" }}>
      datina.com.ar
    </Tira>
  </>
);

// ---------- el sonido: la música baja, la voz frase por frase, los efectos y la frase final del Himno
export type Efecto = { archivo: string; desde: number; volumen: number };
export const HIMNO = { archivo: "sonidos/himno-frase-final.wav", segundos: 7.14 };
export const Sonido: React.FC<{ voz: FrasesVoz; en: Record<string, number>; efectos: Efecto[]; musica: { archivo: string; desde: number }; himno: number; cierre: number }> = ({
  voz,
  en,
  efectos,
  musica,
  himno,
  cierre,
}) => {
  const { durationInFrames } = useVideoConfig();
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const himnoDesde = cuadro(himno);
  const musicaDesde = cuadro(musica.desde);
  const musicaFin = himnoDesde + 12;
  return (
    <>
      <Sequence from={musicaDesde} durationInFrames={musicaFin - musicaDesde} layout="none">
        <Audio
          src={staticFile(musica.archivo)}
          loop
          volume={(c) => interpolate(c + musicaDesde, [musicaDesde, musicaDesde + 30, himnoDesde - 60, himnoDesde + 10], [0, 0.13, 0.13, 0], clamp)}
        />
      </Sequence>
      {voz.frases.map((f) => (
        <Sequence key={f.id} from={cuadro(en[f.id])} durationInFrames={cuadro(f.hasta - f.desde) + 6} layout="none">
          <Audio src={staticFile(`voz/${voz.archivo}`)} trimBefore={cuadro(f.desde)} trimAfter={cuadro(f.hasta)} />
        </Sequence>
      ))}
      {efectos.map((e, i) => (
        <Sequence key={i} from={e.desde} layout="none">
          <Audio src={staticFile(`sonidos/${e.archivo}.wav`)} volume={e.volumen} />
        </Sequence>
      ))}
      <Sequence from={himnoDesde} durationInFrames={durationInFrames - himnoDesde} layout="none">
        <Audio src={staticFile(HIMNO.archivo)} volume={(c) => interpolate(c, [0, 30, cuadro(cierre) - himnoDesde, cuadro(cierre) - himnoDesde + 30], [0, 0.3, 0.3, 0.6], clamp)} />
      </Sequence>
    </>
  );
};
// los efectos, con su momento en segundos
export const efectos = () => {
  const e: Efecto[] = [];
  const pon = (archivo: string, seg: number, volumen: number) => e.push({ archivo, desde: Math.max(0, cuadro(seg)), volumen });
  const papel = (seg: number, v = 0.32) => pon("papel", seg + 0.22, v);
  return { e, pon, papel };
};
