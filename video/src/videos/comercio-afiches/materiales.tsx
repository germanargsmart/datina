// Las piezas de los afiches de los dos reels de comercio exterior (20 de diciembre de 2026): materiales, letras, recortes, la
// etiqueta de embarque y las siluetas. Salieron de Afiches.tsx, los ocho cuadros de muestra que aprobó el autor.
// Letras hechas en la Argentina y de uso libre (SIL Open Font License): Saira (Omnibus-Type), Piazzolla (Huerta Tipográfica) y
// Chivo Mono (Omnibus-Type). Texturas propias: scripts/preparar-texturas-comercio.py.
import React, { createContext, useContext, useId } from "react";
import { geoMercator, geoPath } from "d3-geo";
import type { Feature, MultiPolygon, Polygon, Position } from "geojson";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { loadFont as cargarChivoMono } from "@remotion/google-fonts/ChivoMono";
import { loadFont as cargarPiazzolla } from "@remotion/google-fonts/Piazzolla";
import { loadFont as cargarSaira } from "@remotion/google-fonts/SairaExtraCondensed";
import mundo from "../../datos/mundo.json";
import provinciasGeo from "../../datos/provincias.json";
import { LogoDatina } from "../../estilo/datina";
import { IMAGENES } from "../../estilo/licencias";
import { SolDeMayo } from "../../estilo/sol";
import { PAIS } from "../voto-reel/siluetas";

const sub = { subsets: ["latin" as const] };
export const saira = cargarSaira("normal", { weights: ["800", "900"], ...sub }).fontFamily;
export const piazzolla = cargarPiazzolla("normal", { weights: ["800"], ...sub }).fontFamily;
cargarPiazzolla("italic", { weights: ["700", "800"], ...sub });
export const mono = cargarChivoMono("normal", { weights: ["500", "700"], ...sub }).fontFamily;

export const TINTA = "#15171b";
export const CREMA = "#f6eedb";
export const textura = (n: string) => staticFile(`texturas/${n}`);
export const foto = (id: keyof typeof IMAGENES) => staticFile(`imagenes/${IMAGENES[id].archivo}`);

// ─── Movimiento ─────────────────────────────────────────────────────────────────────────────────────────────────
// En las fotos fijas no hay reloj (null) y todo está en su lugar. En la prueba, cada pieza cae con su golpe a 12 poses por segundo
export const Reloj = createContext<number | null>(null);
export const useF = () => useContext(Reloj);
export const tope = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const Cae: React.FC<{ en: number; desde?: "cerca" | "abajo" | "izquierda" | "derecha"; giro?: number; centro?: string; children: React.ReactNode }> = ({ en, desde = "cerca", giro = 0, centro = "45% 45%", children }) => {
  const f = useF();
  if (f === null) return <>{children}</>;
  const k = interpolate(Math.floor(f / 2.5) * 2.5, [en, en + 12], [0, 1], { ...tope, easing: Easing.out(Easing.back(1.5)) });
  const q = 1 - k;
  const t = { cerca: `scale(${1 + q * 0.5})`, abajo: `translateY(${q * 1100}px)`, izquierda: `translateX(${-q * 1100}px)`, derecha: `translateX(${q * 1100}px)` }[desde];
  return <AbsoluteFill style={{ transform: `${t} rotate(${q * giro}deg)`, transformOrigin: centro, opacity: f < en ? 0 : 1 }}>{children}</AbsoluteFill>;
};
// Cámara que avanza despacio, continua
export const Avanza: React.FC<{ hasta?: number; desde?: number; dura?: number; children: React.ReactNode }> = ({ hasta = 1.1, desde = 0, dura = 100, children }) => {
  const f = useF();
  return <AbsoluteFill style={{ transform: f === null ? undefined : `scale(${interpolate(f, [desde, desde + dura], [1, hasta], tope)})` }}>{children}</AbsoluteFill>;
};

// ─── Piezas ─────────────────────────────────────────────────────────────────────────────────────────────────────
export const Lienzo: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "hidden", ...style }}>
    {children}
  </svg>
);
export const Capa: React.FC<{ src: string; modo?: React.CSSProperties["mixBlendMode"]; opacidad?: number; giro?: string }> = ({ src, modo = "normal", opacidad = 1, giro }) => (
  <Img src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: modo, opacity: opacidad, transform: giro }} />
);
export const Firma: React.FC<{ color: string; sinSol?: boolean }> = ({ color, sinSol }) => (
  <div style={{ position: "absolute", left: 56, top: 196, display: "flex", alignItems: "center", gap: 8 }}>
    {sinSol ? null : <SolDeMayo t={0} tamano={70} />}
    <LogoDatina alto={48} color={color} />
  </div>
);
export const Fuente: React.FC<{ texto: string; color?: string; caja?: boolean }> = ({ texto, color = CREMA, caja }) => (
  <div style={{ position: "absolute", left: 64, width: 846, bottom: 326, fontFamily: mono, fontWeight: 500, fontSize: 24, color }}><span style={caja ? { backgroundColor: CREMA, color: TINTA, padding: "5px 12px", borderRadius: 5 } : undefined}>Fuente: {texto}</span></div>
);
type LetraP = { x: number; y: number; t: number; color: string; children: React.ReactNode; ancho?: number; ancla?: "start" | "middle"; gastada?: boolean; sombra?: boolean };
// La letra de afiche: angosta y pesada. `ancho` la ajusta justo a esa medida y `gastada` le saca tinta
export const Afiche: React.FC<LetraP> = ({ x, y, t, color, children, ancho, ancla = "start", gastada = true }) => {
  const id = useId().replace(/:/g, "");
  return (
    <>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          <image href={textura("gasto.png")} width={1080} height={1920} preserveAspectRatio="none" />
        </mask>
      </defs>
      <text x={x} y={y} fontFamily={saira} fontWeight={900} fontSize={t} fill={color} textAnchor={ancla} textLength={ancho} lengthAdjust="spacingAndGlyphs" mask={gastada ? `url(#${id})` : undefined}>
        {children}
      </text>
    </>
  );
};
export const Cursiva: React.FC<LetraP> = ({ x, y, t, color, children, ancla = "start" }) => (
  <text x={x} y={y} fontFamily={piazzolla} fontStyle="italic" fontWeight={800} fontSize={t} fill={color} textAnchor={ancla} letterSpacing="-0.02em">
    {children}
  </text>
);

// Una forma rellena con una textura, con borde de papel recortado y sombra. `caja`: dónde va la foto de adentro, en píxeles
// del video desde la esquina de la forma
export const Recorte: React.FC<{ d: string; relleno: string; x: number; y: number; escala: number; borde?: number; colorBorde?: string; zoom?: number; caja?: { x: number; y: number; w: number; h: number } }> = ({ d, relleno, x, y, escala, borde = 16, colorBorde = CREMA, zoom = 1, caja }) => {
  const id = useId().replace(/:/g, "");
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <defs>
        <clipPath id={id}><path d={d} /></clipPath>
        <filter id={`s${id}`} x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx={10 / escala} dy={18 / escala} stdDeviation={14 / escala} floodColor="#000" floodOpacity={0.45} /></filter>
      </defs>
      <path d={d} fill={colorBorde} stroke={colorBorde} strokeWidth={borde / escala} strokeLinejoin="round" filter={`url(#s${id})`} />
      {relleno.startsWith("#") ? <path d={d} fill={relleno} /> : (
        <g clipPath={`url(#${id})`}><image href={relleno} x={(caja?.x ?? 0) / escala} y={(caja?.y ?? 0) / escala} width={(caja?.w ?? 1080 * zoom) / escala} height={(caja?.h ?? 1920 * zoom) / escala} preserveAspectRatio="xMidYMid slice" /></g>
      )}
    </g>
  );
};

// La etiqueta de embarque: la pieza que se repite en los dos videos
export const Barras: React.FC<{ semilla: number; w: number; h: number }> = ({ semilla, w, h }) => {
  const r: React.ReactNode[] = [];
  let x = 0;
  for (let i = 0; x < w; i++) {
    const a = 3 + ((semilla * (i + 3) * 7919) % 4) * 2.4;
    if (i % 2 === 0) r.push(<rect key={i} x={x} y={0} width={Math.min(a, w - x)} height={h} fill={TINTA} />);
    x += a;
  }
  return <svg width={w} height={h} style={{ display: "block" }}>{r}</svg>;
};
export const Etiqueta: React.FC<{ x: number; y: number; w: number; giro?: number; filas: { rotulo: string; valor: React.ReactNode; grande?: boolean }[]; semilla: number; lado?: React.ReactNode; color?: string }> = ({ x, y, w, giro = -2, filas, semilla, lado, color = CREMA }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, transform: `rotate(${giro}deg)`, backgroundColor: color, borderRadius: 10, boxShadow: "0 22px 34px rgba(0,0,0,.42), 0 3px 5px rgba(0,0,0,.35)", color: TINTA, overflow: "hidden" }}>
    <div style={{ display: "flex" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        {filas.map((f, i) => (
          <div key={i} style={{ padding: "14px 24px 15px", borderTop: i ? `3px solid ${TINTA}` : undefined }}>
            <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 23, letterSpacing: "0.04em", textTransform: "uppercase" }}>{f.rotulo}</div>
            <div style={{ fontFamily: saira, fontWeight: f.grande ? 900 : 800, fontSize: f.grande ? 92 : 50, lineHeight: f.grande ? 0.95 : 1.04, marginTop: 4 }}>{f.valor}</div>
          </div>
        ))}
      </div>
      {lado ? <div style={{ borderLeft: `3px solid ${TINTA}`, padding: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>{lado}</div> : null}
    </div>
    <div style={{ borderTop: `3px solid ${TINTA}`, padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <Barras semilla={semilla} w={Math.round(w * 0.46)} h={34} />
      <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 22 }}>DATINA.COM.AR</span>
    </div>
    <Img src={textura("papel.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.75 }} />
  </div>
);
// El país con sus provincias marcadas, para la etiqueta
export const MapaOrigen: React.FC<{ codigos: string[]; alto: number; color: string }> = ({ codigos, alto, color }) => {
  const geo = PROVINCIAS;
  return (
    <svg viewBox={`0 0 ${PAIS.w} ${PAIS.h}`} height={alto} width={(alto * PAIS.w) / PAIS.h} style={{ overflow: "visible" }}>
      {geo.map((p) => <path key={p.codigo} d={p.d} fill={codigos.includes(p.codigo) ? color : "#cfc6b2"} stroke={CREMA} strokeWidth={5} strokeLinejoin="round" />)}
    </svg>
  );
};

// ─── Formas ─────────────────────────────────────────────────────────────────────────────────────────────────────
type F = Feature<MultiPolygon | Polygon, { codigo_indec: string }>;
const partes = (f: Feature<MultiPolygon | Polygon>) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates);
const cerca = (a: Position[]) => a.every(([lon, lat]) => (lon < -55 || lat > -50) && lat > -56);
const sinLejanas = (f: F): F => ({ ...f, geometry: { type: "MultiPolygon", coordinates: partes(f).filter((p) => cerca(p[0])) } });
const TODAS = (provinciasGeo as unknown as { features: F[] }).features.map(sinLejanas);
const proy = geoMercator().fitExtent([[0, 0], [PAIS.w, PAIS.h]], { type: "FeatureCollection", features: TODAS } as never);
// Unas provincias ajustadas a una caja, con el lugar de su nombre
export const mapaDe = (codigos: string[], w: number, h: number) => {
  const features = TODAS.filter((f) => codigos.includes(f.properties.codigo_indec));
  const camino = geoPath(geoMercator().fitExtent([[0, 0], [w, h]], { type: "FeatureCollection", features } as never));
  return TODAS.map((f) => ({ codigo: f.properties.codigo_indec, d: camino(f as never) ?? "", centro: camino.centroid(f as never) }));
};
export const PROVINCIAS = TODAS.map((f) => ({ codigo: f.properties.codigo_indec, d: geoPath(proy)(f as never) ?? "" }));

const paisDe = (id: string, w: number, h: number, dentro?: (p: Position[]) => boolean) => {
  const f = (mundo as unknown as (Feature<MultiPolygon | Polygon> & { id: string })[]).find((x) => x.id === id);
  if (!f) throw new Error(`Falta el país ${id} en mundo.json`);
  const g = { ...f, geometry: { type: "MultiPolygon", coordinates: partes(f).filter((p) => !dentro || dentro(p[0])) } };
  return geoPath(geoMercator().fitExtent([[0, 0], [w, h]], g as never))(g as never) ?? "";
};
export const CHINA = paisDe("156", 800, 640);
export const EEUU = paisDe("840", 846, 540, (p) => p.every(([lon, lat]) => lon > -130 && lon < -60 && lat > 24 && lat < 50));
export const SUIZA = paisDe("756", 700, 450);
export const BRASIL = paisDe("076", 700, 700);
export const CHILE = paisDe("152", 200, 1000, (p) => p.every(([lon]) => lon > -76)); // sin las islas del Pacífico
export const estrella = (cx: number, cy: number, r: number, giro = 0) =>
  `M${Array.from({ length: 10 }, (_, i) => { const a = ((i * 36 - 90 + giro) * Math.PI) / 180; const R = i % 2 ? r * 0.382 : r; return `${(cx + R * Math.cos(a)).toFixed(1)} ${(cy + R * Math.sin(a)).toFixed(1)}`; }).join("L")}Z`;

// Los pliegues corren despacio, como una bandera con poco viento
export const Tela: React.FC = () => {
  const f = posado(useF() ?? 0);
  return <AbsoluteFill style={{ mixBlendMode: "multiply", opacity: 0.9, transform: `translate(${-5 + Math.sin(f / 16) * 5}%, ${Math.sin(f / 23) * 4}%) scale(1.5) skewX(${Math.sin(f / 19) * 5}deg)` }}><Capa src={textura("tela.png")} /></AbsoluteFill>;
};

// ─── Las fotos recortadas y las escenas ─────────────────────────────────────────────────────────────────────────
// scripts/preparar-recortes-comercio.py. Sin licencia verificada: no se suben, y publicarlas lo decide el autor
export const recorte = (n: string) => staticFile(`comercio-fotos/${n}`);
export const posado = (f: number) => Math.floor(f / 2.5) * 2.5; // 12 poses por segundo
export const tramo = (f: number, desde: number, dura: number, easing: (t: number) => number = Easing.out(Easing.cubic)) => interpolate(posado(f), [desde, desde + dura], [0, 1], { ...tope, easing });
const rebote = Easing.out(Easing.back(1.5));
type Lado = "cerca" | "abajo" | "izquierda" | "derecha";
// Un recorte que entra por un lado, queda respirando y puede irse. `x`, `y` y `w`, en píxeles del video
export const Pieza: React.FC<{ src: string; x: number; y: number; w: number; en: number; desde?: Lado; sale?: number; giro?: number; dura?: number }> = ({ src, x, y, w, en, desde = "cerca", sale, giro = 0, dura = 13 }) => {
  const f = useF() ?? 1e4;
  if (f < en || (sale !== undefined && f > sale + 12)) return null;
  const q = 1 - tramo(f, en, dura, rebote);
  const s = sale === undefined ? 0 : tramo(f, sale, 10, Easing.in(Easing.cubic));
  const dx = (desde === "izquierda" ? -q * 1250 : desde === "derecha" ? q * 1250 : 0) + s * (desde === "derecha" ? -1300 : 1300);
  const transform = `translate(${dx}px, ${desde === "abajo" ? q * 1200 : 0}px) rotate(${giro + q * 7 + 0.5 * Math.sin(posado(f) * 0.11 + x)}deg) scale(${desde === "cerca" ? 1 + q * 0.55 : 1})`;
  return <Img src={src} style={{ position: "absolute", left: x, top: y, width: w, transform, filter: "drop-shadow(0 16px 14px rgba(0,0,0,.42))" }} />;
};
// Una foto impresa en papel, con su margen
export const Estampa: React.FC<{ x: number; y: number; w: number; h: number; giro?: number; children: React.ReactNode }> = ({ x, y, w, h, giro = 0, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${giro}deg)`, border: `14px solid ${CREMA}`, backgroundColor: CREMA, boxShadow: "0 20px 34px rgba(0,0,0,.45)", overflow: "hidden" }}>{children}</div>
);
// Cada afiche entra como una hoja que tapa al anterior, que sigue abajo hasta que termina de entrar
export const Escena: React.FC<{ desde: number; hasta: number; lado?: "derecha" | "izquierda" | "abajo"; children: React.ReactNode }> = ({ desde, hasta, lado = "derecha", children }) => {
  const f = useF() ?? 0;
  if (f < desde || f >= hasta + 12) return null;
  const q = desde === 0 ? 0 : 1 - tramo(f, desde, 9);
  const transform = lado === "abajo" ? `translateY(${q * 1920}px)` : `translateX(${(lado === "derecha" ? 1 : -1) * q * 1080}px)`;
  return <AbsoluteFill style={{ overflow: "hidden", transform, boxShadow: q ? "0 0 60px rgba(0,0,0,.6)" : undefined }}>{children}</AbsoluteFill>;
};
// El río de papel, con el buque que pasa por atrás
const ola = (y: number, corre: number) => `M-60 ${y} ${Array.from({ length: 62 }, (_, i) => `L${i * 20 - 60} ${(y + Math.sin(i * 0.62 + corre) * 11 + ((i * 37) % 9)).toFixed(1)}`).join(" ")} L1180 2400 L-60 2400Z`;
export const Rio: React.FC<{ y: number; desfase: number; color: string }> = ({ y, desfase, color }) => {
  const f = Math.floor((useF() ?? 0) / 2.5);
  return <Lienzo style={{ filter: "drop-shadow(0 -8px 10px rgba(0,0,0,.28))" }}><path d={ola(y, f * 0.22 + desfase)} fill={color} stroke={CREMA} strokeWidth={9} /></Lienzo>;
};
export const Buque: React.FC<{ desde: number; x0: number; x1: number; dura: number; y: number; w: number }> = ({ desde, x0, x1, dura, y, w }) => {
  const f = posado(useF() ?? 0);
  return <Img src={recorte("buque.png")} style={{ position: "absolute", width: w, top: y + 5 * Math.sin(f * 0.13), left: interpolate(f, [desde, desde + dura], [x0, x1], tope), transform: `rotate(${0.9 * Math.sin(f * 0.09)}deg)`, filter: "drop-shadow(0 10px 10px rgba(0,0,0,.35))" }} />;
};
// El cierre de los dos: la pregunta para los comentarios, en grande
export const PreguntaFinal: React.FC<{ arriba: string; grande: string; abajo?: string; leemos: number; desde: number }> = ({ arriba, grande, abajo, leemos, desde }) => (
  <>
    <Lienzo><Cursiva x={60} y={500} t={arriba.length > 8 ? 180 : 210} color={TINTA}>{arriba}</Cursiva></Lienzo>
    <Cae en={desde + 6}><Lienzo><Afiche x={62} y={820} t={340} ancho={840} color={TINTA}>{grande}</Afiche>{abajo ? <Cursiva x={60} y={990} t={150} color={TINTA}>{abajo}</Cursiva> : null}</Lienzo></Cae>
    <Cae en={leemos} desde="abajo" giro={8}><Etiqueta x={84} y={1100} w={800} giro={-3} semilla={21} filas={[{ rotulo: "Te leemos", valor: <span style={{ fontSize: 104, lineHeight: 0.95 }}>En los comentarios</span> }]} /></Cae>
  </>
);
