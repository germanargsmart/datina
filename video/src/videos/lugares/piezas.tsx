// Piezas animadas de los mapas de lugares (pedido del autor del 12/12/2026, después de elegir el mapa gris con degradé
// G y el satélite sin cuadro C de Maquetas.tsx): el mismo dibujo de mapas.tsx, con su entrada. El último cuadro de cada
// pieza es la maqueta aprobada.
//
// Reciben los datos (una fila por jurisdicción) y, si se quiere, los momentos en cuadros (`momentos`), para que un
// video con voz las haga entrar con cue(). Todo con un solo reloj a 12 poses por segundo (enPoses) y los movimientos
// de estilo/02-movimiento.md:
// - el mapa se asienta (15 cuadros, sube 0,03 H y aparece) y cada provincia se pinta con su color, de norte a sur,
// - cada rótulo: el borde de su provincia se dibuja, el punto crece, la línea va del punto al rótulo, el nombre sube
//   desde su máscara y la caja amarilla se barre (18 cuadros, lineal como se midió) con la cifra que se enciende,
// - la referencia: el título sube desde su máscara y la barra crece por máscara en 12 poses,
// - el satélite se aclara, los límites se dibujan y la cámara se acerca despacio (+0,5% por segundo) hasta quedar
//   como la maqueta en el último cuadro. El mapa gris va quieto: cada video lleva al menos una escena sin cámara.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { Cuadricula, Papel, PAPEL } from "../../estilo/papel";
import { DATINA, FirmaDatina } from "../../estilo/datina";
import { enPoses } from "../../estilo/reloj";
import { ANTON, COURIER, GRIS, Palabra, PLAYFAIR, TINTA } from "../natalidad40/piezas";
import { geo, zona } from "./Bocetos";
import { Codo, Dato, disposicionGris, disposicionSatelite, enDegrade, GRIS_MAPA, LeyendaDegrade, MapaGris, OSCURO, Satelite, useMapa } from "./mapas";

export type Fila = { codigo: string; nombre: string; valor: number };

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const tramo = (f: number, desde: number, duracion: number, easing: (t: number) => number) => interpolate(f, [desde, desde + duracion], [0, 1], { ...clamp, easing });

// Lo que tarda un rótulo en quedar entero desde su momento
export const DURACION_ROTULO = 34;

// La entrada de un rótulo desde su momento `t0`, de 0 a 1 cada parte
export const entradaRotulo = (f: number, t0: number) => ({
  provincia: tramo(f, t0, 10, Easing.inOut(Easing.cubic)),
  punto: tramo(f, t0 + 2, 9, Easing.out(Easing.exp)),
  trazo: tramo(f, t0 + 6, 10, Easing.out(Easing.quad)),
  nombre: tramo(f, t0 + 14, 5, Easing.out(Easing.cubic)),
  caja: tramo(f, t0 + 16, 18, (t) => t), // "Caja de color que se barre (C)": 18 cuadros, lineal como se midió
  texto: f < t0 + 20 ? 0.4 : interpolate(f, [t0 + 20, t0 + 23], [0.4, 1], clamp),
});

// "Barra que crece (D)": 12 poses desde `desde`, con la curva medida evaluada en (k + 1) / 12
const curvaBarra = Easing.bezier(0.1, 0.05, 0.65, 1);
export const barraQueCrece = (f: number, desde: number, fps: number) => {
  if (f < desde) return 0;
  const k = Math.floor(((f - desde) * 12) / fps);
  return k >= 11 ? 1 : curvaBarra((k + 1) / 12);
};

// "Bajada que sube enfocándose (D)": sube un poco, se enfoca y pasa de 0,3 a 1 de opacidad en 4 poses
export const Bajada: React.FC<{ f: number; desde: number; L: number; H: number; style: React.CSSProperties; children: React.ReactNode }> = ({ f, desde, L, H, style, children }) => {
  const k = tramo(f, desde, 10, Easing.out(Easing.quad));
  return (
    <div
      style={{
        ...style,
        opacity: f < desde ? 0 : 0.3 + 0.7 * k,
        translate: k < 1 ? `0px ${(1 - k) * 0.02 * H}px` : undefined,
        filter: k < 1 ? `blur(${(1 - k) * 0.011 * L}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

// "Escala al entrar (A, tarjeta)": la hoja del título, con las claves medidas por pose
const TARJETA = [0.64, 0.81, 0.9, 0.94, 0.97, 0.99, 1];

// La pregunta, palabra por palabra (5 cuadros entre una y otra), y la fuente debajo, que sube enfocándose cuando la
// pregunta está casi entera. Con `papel`, la hoja entra antes, creciendo. Termina igual que Encabezado (Bocetos.tsx).
// `tiempos`: el cuadro de cada palabra, para que entre cuando la dice la voz (uno por palabra de la pregunta).
// Sin `fuente`, solo la pregunta (los videos de otros datos la ponen abajo del todo: otros-datos/fuente.tsx)
// `tamano`: la letra de la pregunta, en partes del lado corto (0,075 si no se dice; una pregunta larga puede ir más chica
// para entrar en dos renglones, y entonces finPregunta lleva el mismo tamaño)
export const EncabezadoAnimado: React.FC<{
  f: number;
  desde: number;
  pregunta: string;
  fuente?: string;
  papel?: boolean;
  tiempos?: number[];
  tamano?: number;
}> = ({ f, desde, pregunta, fuente, papel = true, tiempos, tamano = 0.075 }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const pose = Math.floor(((f - desde) * 12) / fps);
  const palabras = pregunta.split(" ");
  const primera = desde + (papel ? 4 : 0);
  if (tiempos && tiempos.length !== palabras.length) throw new Error("La pregunta necesita un momento por palabra");
  const enPalabra = (i: number) => (tiempos ? tiempos[i] : primera + 5 * i);
  const fuenteDesde = tiempos ? tiempos[tiempos.length - 1] + 5 : primera + 5 * Math.max(0, palabras.length - 2) + 5;
  return (
    <div
      style={{
        position: "absolute",
        left: z.left,
        top: z.top,
        width: W - z.left - z.right - 0.17 * W,
        padding: papel ? `${0.025 * L}px ${0.035 * L}px` : 0,
        background: papel ? PAPEL : "transparent",
        boxShadow: papel ? "0 6px 18px rgba(0,0,0,0.25)" : "none",
        rotate: papel ? "-0.6deg" : "0deg",
        scale: papel && pose < TARJETA.length - 1 ? String(TARJETA[Math.max(0, pose)]) : undefined,
        opacity: papel ? (pose < 0 ? 0 : Math.min(1, (pose + 1) / 2)) : undefined,
      }}
    >
      <div style={{ fontFamily: PLAYFAIR, fontStyle: "italic", fontWeight: 800, fontSize: tamano * L, lineHeight: 1.08, color: TINTA }}>
        {palabras.map((p, i) => (
          <React.Fragment key={i}>
            {i ? " " : null}
            <Palabra f={f} desde={enPalabra(i)} L={L}>
              {p}
            </Palabra>
          </React.Fragment>
        ))}
      </div>
      {fuente ? (
        <Bajada f={f} desde={fuenteDesde} L={L} H={H} style={{ marginTop: 0.012 * L, fontFamily: COURIER, fontStyle: "italic", fontSize: 0.025 * L, lineHeight: 1.3, color: GRIS }}>
          {fuente}
        </Bajada>
      ) : null}
    </div>
  );
};

const porCodigo = (filas: Fila[]) => {
  const mapa = new Map(filas.map((p) => [p.codigo, p]));
  return (codigo: string) => {
    const p = mapa.get(codigo);
    if (!p) throw new Error(`Falta el dato de ${codigo}`);
    return p;
  };
};

// ─── Mapa gris con degradé (G) ───────────────────────────────────────────────────────────────────────────────

// `palabras` (opcional): el cuadro de cada palabra de la pregunta, para que entre con la voz
export type MomentosGris = { mapa: number; titulo: number; color: number; leyenda: number; rotulos: number[]; palabras?: number[] };

// La geometría del mapa gris y dónde van los rótulos y la referencia. La usan la pieza y un video que agrega algo
// encima (como el detalle de una jurisdicción), para saber dónde queda lugar.
export const useMapaGris = (rotulos: string[], alCostado = false, alturaReferencia?: number) => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const mapa = useMapa(z.left + 0.04 * W0, 0.36 * H0, W0 - z.right - 0.26 * W0, H0 - z.bottom - 0.02 * H0);
  const { W, H, proyeccion, camino } = mapa;
  const clave = rotulos.join(",");
  const disposicion = useMemo(() => disposicionGris(clave ? clave.split(",") : [], proyeccion, camino, W, H, alCostado, alturaReferencia), [clave, proyeccion, camino, W, H, alCostado, alturaReferencia]);
  return { ...mapa, z, ...disposicion };
};

// Lo que tarda en irse un rótulo pasajero: más rápido que su entrada (34 cuadros)
const SALIDA_ROTULO = 6;
// Los momentos de siempre, desde `desde`: los rótulos entran cada 15 cuadros, cuando el mapa ya tiene sus colores
export const momentosGris = (rotulos: number, desde = 0): MomentosGris => ({
  mapa: desde,
  titulo: desde + 2,
  color: desde + 22,
  leyenda: desde + 40,
  rotulos: Array.from({ length: rotulos }, (_, i) => desde + 70 + 15 * i),
});

export const MapaGrisAnimado: React.FC<{
  filas: Fila[]; // las 24 jurisdicciones
  rotulos: string[]; // las que llevan su cifra, en el orden en que entran
  cifra: (valor: number) => string; // de src/estilo/textos.ts
  intensidad?: (valor: number) => number; // cuánto pesa cada valor en el degradé (sin signo, si no se dice otra cosa)
  leyenda: { titulo: string; formato: (intensidad: number) => string };
  // la nota sobre el mapa. En partes, cada una en su renglón y en su momento (con la voz, para que no anuncie algo que
  // todavía no está en pantalla)
  nota: string | { texto: string; desde: number }[];
  pregunta: string;
  fuente: string;
  momentos?: MomentosGris;
  // Un rótulo que entra en `desde` y se va en `hasta`, antes que los demás (en el video, la que menos bajó). Va donde
  // iría solo, así que no puede estar a la vez que otro rótulo.
  pasajero?: { codigo: string; desde: number; hasta: number; aclaracion?: string };
  // Desde `desde`, todo lo que no es `codigo` (provincias, rótulos, referencia y nota) baja al 35%: "Foco (E)", 12
  // cuadros, lineal como se midió. El título y la firma no cambian. `referencia`: a cuánto baja la referencia (0 la
  // saca, para dejarle su lugar a otra cosa).
  foco?: { codigo: string; desde: number; referencia?: number };
  // `marco` false: sin el papel, la cuadrícula, el título ni la firma, para un video que los pone él (y cambia el
  // título en cada parte). `bordes`: el cuadro en que aparecen los límites entre provincias. Antes, el país es una
  // sola pieza (12 cuadros, con la curva de la provincia que se pinta). Sin esto, los límites están desde el comienzo.
  marco?: boolean;
  bordes?: number;
  // todos los rótulos en la columna del costado y la referencia debajo (disposicionGris)
  alCostado?: boolean;
  // cuánto se ven los rótulos con sus líneas, de 0 a 1 (NatalidadCompleto los apaga mientras la cámara se acerca a una
  // jurisdicción, porque se agrandarían con el mapa)
  luzRotulos?: number;
  // una aclaración debajo de la cifra de un rótulo, que entra en `desde` (DocentesMapa: "sin el pago extraordinario")
  aclaraciones?: Record<string, { texto: string; desde: number }>;
  // dónde va la referencia, en fracción de H (DocentesMapa la baja, porque un rótulo cae a su altura)
  alturaReferencia?: number;
}> = ({ filas, rotulos, cifra, intensidad = Math.abs, leyenda, nota, pregunta, fuente, momentos, pasajero, foco, marco = true, bordes, alCostado = false, luzRotulos = 1, aclaraciones, alturaReferencia }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = enPoses(frame, fps);
  const { W, H, L, camino, proyeccion, z, rotulos: lugares, referencia } = useMapaGris(rotulos, alCostado, alturaReferencia);
  const m = momentos ?? momentosGris(rotulos.length);
  if (m.rotulos.length !== rotulos.length) throw new Error("Cada rótulo necesita su momento");
  if (pasajero && m.rotulos.some((t) => t < pasajero.hasta + SALIDA_ROTULO)) throw new Error("El rótulo pasajero tiene que irse antes de que entren los demás");
  const codigoPasajero = pasajero?.codigo;
  const lugarPasajero = useMemo(() => (codigoPasajero ? disposicionGris([codigoPasajero], proyeccion, camino, W, H).rotulos[0] : null), [codigoPasajero, proyeccion, camino, W, H]);
  const enFoco = foco ? tramo(f, foco.desde, 12, (t) => t) : 0;
  const apagado = 1 - 0.65 * enFoco;
  const luzReferencia = 1 - (1 - (foco?.referencia ?? 0.35)) * enFoco;
  const luz = (c: string) => (foco && c !== foco.codigo ? apagado : 1);
  // de norte a sur, para pintarlas de a una
  const orden = useMemo(() => [...geo.features].sort((a, b) => camino.centroid(a)[1] - camino.centroid(b)[1]).map((g) => g.properties.codigo_indec), [camino]);
  const fila = porCodigo(filas);
  const pesos = filas.map((p) => intensidad(p.valor));
  const menor = Math.min(...pesos);
  const mayor = Math.max(...pesos);
  const relleno = (c: string) => {
    if (!filas.some((p) => p.codigo === c)) return GRIS_MAPA;
    const final = enDegrade((intensidad(fila(c).valor) - menor) / (mayor - menor || 1));
    const i = orden.indexOf(c);
    const k = tramo(f, m.color + i * 0.6, 5, Easing.out(Easing.quad));
    return k >= 1 ? final : interpolateColors(k, [0, 1], [GRIS_MAPA, final]);
  };
  const entradas = new Map(rotulos.map((c, i) => [c, entradaRotulo(f, m.rotulos[i])]));
  // el pasajero entra como los demás y se va subiendo apenas y desapareciendo, con el borde de su provincia
  const sale = pasajero ? tramo(f, pasajero.hasta, SALIDA_ROTULO, Easing.in(Easing.quad)) : 0;
  const vivo = pasajero && sale < 1 ? pasajero : null;
  if (pasajero) entradas.set(pasajero.codigo, entradaRotulo(f, pasajero.desde));
  const entrada = (c: string) => {
    const e = entradas.get(c);
    if (!e) throw new Error(`${c} no tiene momento`);
    return e;
  };
  const asienta = tramo(f, m.mapa, 15, Easing.out(Easing.cubic));
  const inicioBarra = m.leyenda + 4;
  return (
    <AbsoluteFill>
      {marco ? (
        <>
          <Papel />
          <Cuadricula W={W} H={H} />
        </>
      ) : null}
      <AbsoluteFill style={asienta < 1 ? { opacity: asienta, translate: `0px ${(1 - asienta) * 0.03 * H}px` } : undefined}>
        <MapaGris
          W={W}
          H={H}
          L={L}
          camino={camino}
          resaltadas={new Set(rotulos)}
          relleno={relleno}
          contorno={new Set(vivo ? [...rotulos, vivo.codigo] : rotulos)}
          dibujado={(c) => (vivo && c === vivo.codigo ? entrada(c).provincia * (1 - sale) : entrada(c).provincia)}
          opacidad={foco ? luz : undefined}
          bordes={bordes === undefined ? undefined : tramo(f, bordes, 12, Easing.out(Easing.quad))}
        />
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {[...lugares, ...(vivo && lugarPasajero ? [lugarPasajero] : [])].map(({ codigo, punto, x, y, vertical }) => (
          <g key={codigo} opacity={(vivo && codigo === vivo.codigo ? 1 - sale : foco ? luz(codigo) : 1) * luzRotulos}>
          <Codo
            desde={punto}
            x={x - 0.008 * W}
            y={y}
            codo={x - 0.03 * W}
            color={TINTA}
            grosor={0.0022 * L}
            radio={0.007 * L}
            relleno={TINTA}
            vertical={vertical}
            anillo={PAPEL}
            punto={entrada(codigo).punto}
            trazo={entrada(codigo).trazo}
          />
          </g>
        ))}
      </svg>
      {lugares.map(({ codigo, x, y }) => (
        <div key={codigo} style={{ opacity: (foco && codigo !== foco.codigo ? apagado : 1) * luzRotulos }}>
          <Dato L={L} x={x} y={y} nombre={fila(codigo).nombre} cifra={cifra(fila(codigo).valor)} escala={0.9} entrada={entrada(codigo)}>
            {aclaraciones?.[codigo] ? (
              <div style={{ width: W - z.right - x, fontFamily: COURIER, fontStyle: "italic", fontSize: 0.022 * L, lineHeight: 1.25, color: GRIS, marginTop: 0.004 * L, opacity: tramo(f, aclaraciones[codigo].desde, 5, Easing.out(Easing.cubic)) }}>
                {aclaraciones[codigo].texto}
              </div>
            ) : null}
          </Dato>
        </div>
      ))}
      {vivo && lugarPasajero ? (
        <div style={sale > 0 ? { opacity: 1 - sale, translate: `0px ${-sale * 0.012 * H}px` } : undefined}>
          <Dato L={L} x={lugarPasajero.x} y={lugarPasajero.y} nombre={fila(vivo.codigo).nombre} cifra={cifra(fila(vivo.codigo).valor)} escala={0.9} entrada={entrada(vivo.codigo)}>
            {vivo.aclaracion ? (
              // debajo de la cifra, cuando la caja ya se barrió
              <div style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: 0.02 * L, color: GRIS, marginTop: 0.004 * L, opacity: tramo(f, vivo.desde + 30, 5, Easing.out(Easing.cubic)) }}>
                {vivo.aclaracion}
              </div>
            ) : null}
          </Dato>
        </div>
      ) : null}
      <div style={foco ? { opacity: luzReferencia } : undefined}>
      <LeyendaDegrade
        L={L}
        x={referencia.x}
        y={referencia.y}
        ancho={referencia.ancho}
        titulo={leyenda.titulo}
        menor={leyenda.formato(menor)}
        mayor={leyenda.formato(mayor)}
        entrada={{
          titulo: tramo(f, m.leyenda, 5, Easing.out(Easing.cubic)),
          barra: barraQueCrece(f, inicioBarra, fps),
          menor: tramo(f, inicioBarra, 5, Easing.out(Easing.cubic)),
          mayor: tramo(f, inicioBarra + 25, 5, Easing.out(Easing.cubic)),
        }}
      />
      </div>
      <div style={foco ? { opacity: apagado } : undefined}>
      {typeof nota === "string" ? (
        <Bajada f={f} desde={m.color + 4} L={L} H={H} style={{ position: "absolute", left: z.left, top: 0.29 * H, width: W - z.left - z.right, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA }}>
          {nota}
        </Bajada>
      ) : (
        <div style={{ position: "absolute", left: z.left, top: 0.29 * H, width: W - z.left - z.right, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA }}>
          {nota.map((parte) => (
            <Bajada key={parte.texto} f={f} desde={parte.desde} L={L} H={H} style={{}}>
              {parte.texto}
            </Bajada>
          ))}
        </div>
      )}
      </div>
      {marco ? (
        <>
          <EncabezadoAnimado f={f} desde={m.titulo} pregunta={pregunta} fuente={fuente} papel={false} tiempos={m.palabras} />
          <FirmaDatina zonaSegura />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ─── El detalle de un lugar en dos años ──────────────────────────────────────────────────────────────────────

// Su nombre, la unidad y una fila por año con su barra y su cifra. Cada fila entra en su `desde` (la barra crece y la
// cifra sube 10 cuadros después, o en `cifraDesde`), para que la voz la diga. Va en el lugar de la referencia del mapa
// gris (useMapaGris), o donde diga quien la usa.
export const DetalleAnios: React.FC<{
  f: number;
  x: number;
  y: number;
  ancho: number;
  nombre: string;
  unidad: string;
  desde: number; // el nombre
  desdeUnidad: number;
  // `anio`: el rótulo de la fila, un año o un nombre corto ("País")
  filas: { anio: number | string; valor: number; texto: string; desde: number; cifraDesde?: number; color: string }[];
  cifraAncho: number;
  children?: React.ReactNode; // debajo de las filas
}> = ({ f, x, y, ancho, nombre, unidad, desde, desdeUnidad, filas, cifraAncho, children }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const L = Math.min(W, H);
  const anioAncho = 0.085 * W;
  const largo = (v: number) => ((ancho - anioAncho - cifraAncho) * v) / Math.max(...filas.map((fila) => fila.valor));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho }}>
      <Bajada f={f} desde={desde} L={L} H={H} style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, lineHeight: 1.2, color: TINTA }}>
        {nombre}
      </Bajada>
      <Bajada f={f} desde={desdeUnidad} L={L} H={H} style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: 0.019 * L, lineHeight: 1.25, color: GRIS }}>
        {unidad}
      </Bajada>
      {filas.map(({ anio, valor, texto, desde: inicio, cifraDesde, color }) => {
        const barra = barraQueCrece(f, inicio, fps);
        const cifra = tramo(f, cifraDesde ?? inicio + 10, 5, Easing.out(Easing.cubic));
        return (
          <div key={anio} style={{ display: "flex", alignItems: "center", height: 0.034 * H, marginTop: 0.008 * H, opacity: f < inicio ? 0 : interpolate(f, [inicio, inicio + 3], [0.4, 1], clamp) }}>
            <div style={{ width: anioAncho, fontFamily: COURIER, fontWeight: 700, fontSize: 0.022 * L, color: TINTA }}>{anio}</div>
            <div style={{ width: largo(valor) * barra, height: 0.02 * H, background: color }} />
            <div
              style={{
                marginLeft: 0.012 * L,
                fontFamily: ANTON,
                fontSize: 0.042 * L,
                color: TINTA,
                opacity: cifra,
                translate: cifra < 1 ? `0px ${(1 - cifra) * 0.01 * H}px` : undefined,
              }}
            >
              {texto}
            </div>
          </div>
        );
      })}
      {children}
    </div>
  );
};

// ─── Satélite sin cuadro (C) ─────────────────────────────────────────────────────────────────────────────────

// `hasta` es el cuadro en que la cámara llega a la maqueta (el último de la escena): sin eso, el último del video o de
// su Sequence. En un video de varias escenas va el corte de la escena, o la cámara no llega.
export type MomentosSatelite = { titulo: number; bordes: number; rotulos: number[]; hasta?: number };
export const momentosSatelite = (rotulos: number, desde = 0): MomentosSatelite => ({
  titulo: desde,
  bordes: desde + 4,
  rotulos: Array.from({ length: rotulos }, (_, i) => desde + 40 + 15 * i),
});

// Acercamiento lento de espera (02-movimiento.md, "Cámara"): +0,5% por segundo, parejo y a 12 poses. Termina en 1, el
// tamaño de la maqueta, y nunca arranca por debajo de 0,95, lo que cubre el margen de la imagen (MARGEN)
const POR_SEGUNDO = 0.005;
const MARGEN = 0.03;

export const SateliteAnimado: React.FC<{
  filas: Fila[];
  rotulos: string[]; // las que se marcan, en el orden en que entran
  cifra: (valor: number) => string;
  pregunta: string;
  fuente: string;
  momentos?: MomentosSatelite;
}> = ({ filas, rotulos, cifra, pregunta, fuente, momentos }) => {
  const frame = useCurrentFrame();
  const { fps, width: W0, height: H0, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps);
  const z = zona(W0, H0);
  // el mapa termina un poco antes del borde de abajo, para que el rótulo de Tierra del Fuego entre debajo de las Malvinas
  const { W, H, L, proyeccion, camino } = useMapa(z.left + 0.06 * W0, 0.37 * H0, W0 - z.right - 0.12 * W0, H0 - z.bottom - 0.05 * H0);
  const m = momentos ?? momentosSatelite(rotulos.length);
  if (m.rotulos.length !== rotulos.length) throw new Error("Cada rótulo necesita su momento");
  const clave = rotulos.join(",");
  const lugares = useMemo(() => disposicionSatelite(clave ? clave.split(",") : [], proyeccion, camino, W, H), [clave, proyeccion, camino, W, H]);
  const fila = porCodigo(filas);
  const entradas = new Map(rotulos.map((c, i) => [c, entradaRotulo(f, m.rotulos[i])]));
  const entrada = (c: string) => {
    const e = entradas.get(c);
    if (!e) throw new Error(`${c} no tiene momento`);
    return e;
  };
  const escala = Math.max(0.95, 1 - (POR_SEGUNDO * Math.max(0, enPoses(m.hasta ?? durationInFrames - 1, fps) - f)) / fps);
  const aclara = tramo(f, m.titulo, 15, Easing.out(Easing.cubic)); // la imagen se aclara al empezar
  return (
    <AbsoluteFill style={{ background: OSCURO }}>
      <AbsoluteFill style={escala < 1 ? { scale: String(escala) } : undefined}>
        <Satelite
          W={W}
          H={H}
          L={L}
          proyeccion={proyeccion}
          camino={camino}
          resaltadas={new Set(rotulos)}
          margen={MARGEN}
          velo={0.22 + 0.38 * (1 - aclara)}
          bordes={tramo(f, m.bordes, 14, Easing.inOut(Easing.cubic))}
          resaltar={(c) => entrada(c).provincia}
        />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {lugares.map(({ codigo, punto, y }) => (
            <Codo
              key={codigo}
              desde={punto}
              x={punto[0] + 0.09 * W}
              y={y}
              codo={punto[0] + 0.05 * W}
              color="#ffffff"
              grosor={0.002 * L}
              radio={0.006 * L}
              relleno={DATINA.sol}
              punto={entrada(codigo).punto}
              trazo={entrada(codigo).trazo}
            />
          ))}
        </svg>
        {lugares.map(({ codigo, x, y }) => (
          <Dato key={codigo} L={L} x={x} y={y} nombre={fila(codigo).nombre} cifra={cifra(fila(codigo).valor)} claro escala={0.9} entrada={entrada(codigo)} />
        ))}
      </AbsoluteFill>
      <EncabezadoAnimado f={f} desde={m.titulo} pregunta={pregunta} fuente={fuente} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};
