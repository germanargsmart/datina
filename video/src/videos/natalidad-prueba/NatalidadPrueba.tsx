// La prueba de atención con Natalidad (pedido del autor del 15 de diciembre de 2026, después de ATENCION.md): el
// comienzo de NatalidadPreguntas, hasta que el mapa se pinta, con lo que eligió el autor. No se publica.
//
// - "Cifra a los 3 s": el primer cuadro ya tiene el satélite claro con el borde del país, la pregunta escrita entera, el
//   nombre de la parte con su fuente y la hoja de la Argentina con 2014 y su cifra. La voz dice la pregunta y enseguida
//   "casi la mitad que hace 10 años": con "Casi" la cámara se acerca a la hoja y entra 2024 con su barra, y con "mitad",
//   la caja de cuánto bajó.
// - Sin la frase de las cifras (elegido después de la primera prueba, el mismo día): la voz ya no lee 777 mil, 413 mil
//   ni 46,8%, que quedan escritos en la hoja, y el mapa llega antes. Se corta al mapa gris con "todo el país" y no con
//   "Y": la caja tiene que verse entera 1,2 s antes de que la hoja se funda.
// - "Un cambio por frase": con "contando" se dibujan los límites, con "bajó" se pinta y con "todas" entra la
//   referencia. Ningún tramo de más de 5 o 6 s sin un cambio grande (el umbral es nuestro, sin estudios: BITACORA.md).
//
// La voz es la toma A (la que eligió el autor a ciegas) sin la frase de las cifras, recortada con
// scripts/recortar-voz.mjs. La primera versión de la prueba, con la frase y dos focos ("Foco (E)") en 2024 y en la caja,
// quedó en out/natalidad-prueba/natalidad-prueba-v1.mp4. Las piezas son las de NatalidadPreguntas, que no se toca: la
// hoja del país y el encabezado van copiados con sus momentos nuevos. Ninguna cifra a mano: todo sale de
// src/datos/natalidad.json con src/estilo/textos.ts.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import datos from "../../datos/natalidad.json";
import guion from "../../datos/natalidad-prueba-corta-voz.json";
import vozCorta from "../../datos/natalidad-prueba-corta-40s-claudio-palabras-editadas.json";
import { Cuadricula, Papel } from "../../estilo/papel";
import { DATINA, FirmaDatina } from "../../estilo/datina";
import { enPoses } from "../../estilo/reloj";
import { MUSICAS, type IdMusica } from "../../estilo/musicas";
import { tramosDeVoz, volumenMusica } from "../../estilo/musica-curva";
import { n0, pct, variacion } from "../../estilo/textos";
import { duracionVoz, FPS, type VozEditada } from "../natalidad40/tiempos";
import type { Marcas } from "../natalidad40/Natalidad40";
import { ANTON, COURIER, GRIS, TINTA } from "../natalidad40/piezas";
import { zona } from "../lugares/Bocetos";
import { fuenteGris } from "../lugares/Maquetas";
import { enDegrade, GRIS_MAPA } from "../lugares/mapas";
import { Bajada, barraQueCrece, clamp, EncabezadoAnimado, entradaRotulo, type Fila, MapaGrisAnimado, tramo, useMapaGris } from "../lugares/piezas";
import { ArranqueSatelite, DURACION_ALEJA, FUNDIDO } from "../natalidad-completo/ArranqueSatelite";
import { renglones } from "../otros-datos/letra";
import { finPregunta } from "../otros-datos/fuente";

const VOZ = { archivo: "voz/natalidad-prueba-corta-40s-claudio-editada.wav", palabras: vozCorta as VozEditada, volumen: 0.56 };
const ANTES = GRIS_MAPA;
const AHORA = enDegrade(1);
const FILAS: Fila[] = datos.provincias.map((p) => ({ codigo: p.codigo, nombre: p.nombre, valor: p.variacion }));
const CUATRO = datos.provincias
  .slice(0, 4)
  .reverse()
  .map((p) => p.codigo);
const PISO = Math.floor(Math.abs(datos.provincias[datos.provincias.length - 1].variacion) / 10) * 10;
const PREGUNTA = guion.pregunta;
const RENGLONES_PREGUNTA = 2;
if (guion.pregunta !== datos.pregunta || guion.anioIni !== datos.anioPico || guion.anioFin !== datos.anioUlt || guion.piso !== PISO) {
  throw new Error("La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-natalidad-prueba.mjs y volver a leer la voz");
}

// ─── Los momentos: cada cosa entra con su palabra, buscada dentro de su frase (como en NatalidadPreguntas) ─────────
const normal = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/^[¿¡"]+|[.,;:?!"]+$/g, "");
const PALABRAS_VOZ = VOZ.palabras.palabras;
const ESCRITAS = guion.frases.flatMap((fr) => fr.texto.split(/\s+/));
if (ESCRITAS.length !== PALABRAS_VOZ.length || ESCRITAS.some((p, i) => normal(p) !== normal(PALABRAS_VOZ[i].texto))) {
  throw new Error("La voz no es la lectura de guiones/natalidad-prueba-voz.md: volver a leerla");
}
const RANGOS = new Map<string, [number, number]>();
guion.frases.reduce((desde, fr) => {
  const hasta = desde + fr.texto.split(/\s+/).length;
  RANGOS.set(`${fr.parte}.${fr.id}`, [desde, hasta]);
  return hasta;
}, 0);
const cue = (frase: string, palabra: string) => {
  const rango = RANGOS.get(frase);
  if (!rango) throw new Error(`No hay frase ${frase}`);
  for (let i = rango[0]; i < rango[1]; i++) if (normal(PALABRAS_VOZ[i].texto) === normal(palabra)) return Math.round((PALABRAS_VOZ[i].inicioMs / 1000) * FPS);
  throw new Error(`"${palabra}" no está en la frase ${frase} de la voz`);
};
const C = {
  casi: cue("pais.pregunta", "Casi"), // la respuesta: la cámara va a la hoja y entra 2024
  mitad: cue("pais.pregunta", "mitad"), // la caja de cuánto bajó
  corte: cue("provincias.todas", "país"), // "todo el país": el mapa gris
  bordes: cue("provincias.todas", "contando"),
  color: cue("provincias.todas", "bajó"),
  todas: cue("provincias.todas", "todas"),
};
const ORDEN = [0, C.casi, C.mitad, C.corte, C.bordes, C.color, C.todas];
if (ORDEN.some((t, i) => i > 0 && t <= ORDEN[i - 1])) throw new Error("Los momentos de la voz no están en el orden del texto");
// La cámara tarda 18 cuadros en ir a la hoja
const MOVIMIENTO = 18;
// La caja se barre en 18 cuadros desde "mitad" y se ve entera 1,2 s antes de que la hoja empiece a fundirse con el
// satélite. Por eso el corte va con "país" y no con "Y": con "Y" no llegaba
const CAJA_ENTERA = C.mitad + 18;
if (CAJA_ENTERA + 36 > C.corte - FUNDIDO.antes) throw new Error("La caja no se ve entera 1,2 s antes del corte al mapa");

// El satélite arranca quieto, claro y con el borde del país: se le pasa el reloj adelantado lo que dura su alejamiento,
// y sus momentos en ese reloj (el borde ya dibujado, y el fundido antes del corte, como siempre)
const ADELANTO = DURACION_ALEJA;
const M_PAIS = { argentina: 0, fin: C.corte + ADELANTO };

export const DURACION_NATALIDAD_PRUEBA = duracionVoz(VOZ.palabras) + 30; // un segundo para ver la referencia entera
export const marcasNatalidadPrueba: Marcas = { escenas: [0, C.casi, C.mitad, C.corte, C.bordes, C.color], cierre: C.todas };

// ─── El encabezado: la pregunta entera desde el primer cuadro, el nombre de la parte y su fuente ─────────────────
const FUENTES = {
  pais: `Nacimientos registrados en la Argentina, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.fuente}`,
  provincias: fuenteGris,
};
const ETAPAS = { pais: "El país", provincias: "Las jurisdicciones" };
type Parte = keyof typeof ETAPAS;
const LETRA_ETAPA = 0.032;
const LETRA_FUENTE = 0.025;
const anchoEncabezado = (W: number, H: number) => {
  const z = zona(W, H);
  return W - z.left - z.right - 0.17 * W;
};
const bajoPregunta = (W: number, H: number) => finPregunta(RENGLONES_PREGUNTA, false, W, H) + 0.012 * Math.min(W, H);
const finEncabezado = (parte: Parte, W: number, H: number) => {
  const L = Math.min(W, H);
  return bajoPregunta(W, H) + LETRA_ETAPA * L * 1.2 + 0.008 * L + renglones(FUENTES[parte], LETRA_FUENTE * L, anchoEncabezado(W, H)) * LETRA_FUENTE * L * 1.3;
};
const TOPE_ENCABEZADO = { pais: 0.3, provincias: 0.27 };
const Subtitulo: React.FC<{ f: number; parte: Parte; desde: number }> = ({ f, parte, desde }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  if (finEncabezado(parte, W, H) > TOPE_ENCABEZADO[parte] * H) throw new Error(`El encabezado de ${parte} baja demasiado: tapa lo de abajo`);
  return (
    <div style={{ position: "absolute", left: z.left, top: bajoPregunta(W, H), width: anchoEncabezado(W, H) }}>
      <Bajada f={f} desde={desde} L={L} H={H} style={{ fontFamily: COURIER, fontWeight: 700, fontSize: LETRA_ETAPA * L, lineHeight: 1.2, color: TINTA }}>
        {ETAPAS[parte]}
      </Bajada>
      <Bajada f={f} desde={desde + 3} L={L} H={H} style={{ marginTop: 0.008 * L, fontFamily: COURIER, fontStyle: "italic", fontSize: LETRA_FUENTE * L, lineHeight: 1.3, color: GRIS }}>
        {FUENTES[parte]}
      </Bajada>
    </div>
  );
};
const altoHojaTitulo = (W: number, H: number) => {
  const L = Math.min(W, H);
  const z = zona(W, H);
  return (finEncabezado("pais", W, H) + 0.025 * L - (z.top - 0.025 * L)) / L;
};
// "Ya está": lo que se ve desde el primer cuadro entra en un momento muy anterior
const YA = -60;

// ─── La hoja del país (la de NatalidadPreguntas, con sus momentos nuevos) ─────────────────────────────────────────
const LETRA_DETALLE = { nombre: 0.036, unidad: 0.026, anio: 0.033, cifra: 0.063, caja: 1.4 };
// El ancho del texto de la hoja y la hoja de papel, como la pone ArranqueSatelite: la cámara la centra
const disposicionHoja = (W: number, H: number, referencia: { x: number; y: number }, derecha: number) => {
  const ancho = W - derecha - referencia.x;
  return { ancho, hoja: { x: referencia.x - 0.025 * W, y: referencia.y - 0.018 * H, ancho: ancho + 0.052 * W, alto: 0.31 * H } };
};

const CifraEnCaja: React.FC<{ L: number; t0: number; f: number; nombre: React.ReactNode; renglones: number; cifra: string; escala: number }> = ({ L, t0, f, nombre, renglones: r, cifra, escala }) => {
  const e = entradaRotulo(f, t0);
  return (
    <div>
      <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L * escala, lineHeight: 1.15, color: TINTA, whiteSpace: "nowrap", clipPath: e.nombre < 1 ? "inset(0 -20% 0 -20%)" : undefined }}>
        <span style={{ position: "relative", top: `${(1 - e.nombre) * 1.3 * r}em` }}>{nombre}</span>
      </div>
      <div
        style={{
          fontFamily: ANTON,
          fontSize: 0.05 * L * escala,
          lineHeight: 1.05,
          color: TINTA,
          background: DATINA.sol,
          padding: `0 ${0.008 * L}px`,
          display: "inline-block",
          marginTop: 0.003 * L,
          clipPath: e.caja < 1 ? `inset(0 ${(1 - Math.max(0, e.caja)) * 100}% 0 0)` : undefined,
        }}
      >
        <span style={{ opacity: e.texto }}>{cifra}</span>
      </div>
    </div>
  );
};

const DetallePais: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, z, referencia } = useMapaGris(CUATRO);
  const { fps } = useVideoConfig();
  // se funde con el satélite, antes del corte: acercada por la cámara, no puede quedar encima del mapa
  const sale = tramo(f, C.corte - FUNDIDO.antes, FUNDIDO.dura, Easing.inOut(Easing.quad));
  if (sale >= 1) return null;
  const { ancho } = disposicionHoja(W, H, referencia, z.right);
  const filas = [
    { anio: datos.anioPico, valor: datos.pico, texto: n0(datos.pico), desde: YA, cifraDesde: YA, color: ANTES },
    { anio: datos.anioUlt, valor: datos.nUlt, texto: n0(datos.nUlt), desde: C.casi, cifraDesde: C.casi + 4, color: AHORA },
  ];
  const mayor = Math.max(...filas.map((fila) => fila.valor));
  return (
    <div style={{ position: "absolute", left: referencia.x, top: referencia.y, width: ancho, opacity: 1 - sale }}>
      <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: LETRA_DETALLE.nombre * L, lineHeight: 1.2, color: TINTA }}>Argentina</div>
      <div style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: LETRA_DETALLE.unidad * L, lineHeight: 1.25, color: GRIS }}>nacimientos registrados</div>
      {filas.map(({ anio, valor, texto, desde, cifraDesde, color }) => {
        const barra = barraQueCrece(f, desde, fps);
        const cifra = tramo(f, cifraDesde, 5, Easing.out(Easing.cubic));
        return (
          <div key={anio} style={{ marginTop: 0.01 * H, opacity: f < desde ? 0 : interpolate(f, [desde, desde + 3], [0.4, 1], clamp) }}>
            <div style={{ display: "flex", alignItems: "baseline", height: LETRA_DETALLE.cifra * L * 1.05 }}>
              <div style={{ width: 0.1 * W, fontFamily: COURIER, fontWeight: 700, fontSize: LETRA_DETALLE.anio * L, lineHeight: 1, color: TINTA }}>{anio}</div>
              <div
                style={{
                  fontFamily: ANTON,
                  fontSize: LETRA_DETALLE.cifra * L,
                  lineHeight: 1.05,
                  color: TINTA,
                  opacity: cifra,
                  translate: cifra < 1 ? `0px ${(1 - cifra) * 0.01 * H}px` : undefined,
                }}
              >
                {texto}
              </div>
            </div>
            <div style={{ width: ((ancho * valor) / mayor) * barra, height: 0.016 * H, marginTop: 0.003 * H, background: color }} />
          </div>
        );
      })}
      <div style={{ marginTop: 0.016 * L }}>
        <CifraEnCaja
          L={L}
          f={f}
          t0={C.mitad - 16}
          nombre={
            <>
              Cuánto bajó
              <br />
              en {datos.anioUlt - datos.anioPico} años
            </>
          }
          renglones={2}
          cifra={variacion(datos.caida)}
          escala={LETRA_DETALLE.caja}
        />
      </div>
    </div>
  );
};

// ─── La cámara sobre el satélite y la hoja ─────────────────────────────────────────────────────────────────────
// Cada destino: desde qué cuadro, cuánto acerca y a qué punto (en el cuadro sin acercar). El punto queda en el medio
// de lo que se ve debajo del encabezado. Un acercamiento lento mientras se dice la pregunta ("Acercamiento lento en la
// espera"), y con "Casi", en 18 cuadros, con la curva de CamaraTierra de NatalidadPreguntas, tan cerca como deja la hoja
// entera entre el encabezado y el borde de abajo. Más cerca, la hoja quedaba debajo de la pregunta y sus letras
// asomaban al costado (hoja de contacto del 15/12/2026).
const CURVA = Easing.bezier(0.6, 0, 0.3, 1);
const useCamara = (f: number) => {
  const { W, H, L, z, referencia } = useMapaGris(CUATRO);
  const d = disposicionHoja(W, H, referencia, z.right);
  const arriba = finEncabezado("pais", W, H) + 0.03 * L;
  const abajo = H - z.bottom;
  const medio = { x: W / 2, y: (arriba + abajo) / 2 };
  const centroHoja = { x: d.hoja.x + d.hoja.ancho / 2, y: d.hoja.y + d.hoja.alto / 2 };
  const cerca = Math.min((0.94 * W) / d.hoja.ancho, (abajo - arriba) / d.hoja.alto);
  if (cerca < 1.3) throw new Error("La hoja no entra más grande debajo del encabezado");
  const destinos = [
    { desde: 0, dura: C.casi, curva: Easing.inOut(Easing.quad), s: 1.05, ...centroHoja },
    { desde: C.casi, dura: MOVIMIENTO, curva: CURVA, s: cerca, ...centroHoja },
  ];
  let c = { s: 1, ...medio };
  for (const t of destinos) {
    const k = tramo(f, t.desde, t.dura, t.curva);
    if (k <= 0) break;
    c = { s: c.s + (t.s - c.s) * k, x: c.x + (t.x - c.x) * k, y: c.y + (t.y - c.y) * k };
  }
  // el punto al medio, sin que se vea el borde del cuadro
  const tx = Math.min(0, Math.max(W - W * c.s, medio.x - c.x * c.s));
  const ty = Math.min(0, Math.max(H - H * c.s, medio.y - c.y * c.s));
  return { transform: `translate(${tx}px, ${ty}px) scale(${c.s})`, transformOrigin: "0 0" } satisfies React.CSSProperties;
};
const Camara: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => <AbsoluteFill style={useCamara(f)}>{children}</AbsoluteFill>;

// ─── El sonido ────────────────────────────────────────────────────────────────────────────────────────────────
// Los de NatalidadPreguntas, al mismo nivel (2,5): el barrido de la cámara, el pulso cuando entra la cifra de 2024, el
// golpe de sello en la caja, el lápiz de los límites y el papel de los colores y la referencia. Sin la tecla: la
// pregunta ya no se escribe.
const NIVEL_EFECTOS = 2.5;
const EFECTOS = [
  { archivo: "whoosh-camara", desde: C.casi, volumen: 0.3 },
  { archivo: "tick-dato", desde: C.casi + 4, volumen: 0.35 },
  { archivo: "caja-golpe", desde: C.mitad, volumen: 0.3 },
  { archivo: "lapiz", desde: C.bordes, volumen: 0.2 },
  { archivo: "papel", desde: C.color, volumen: 0.3 },
  { archivo: "papel", desde: C.todas, volumen: 0.25 },
];

export const NatalidadPrueba: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps);
  const pieza = musica ? MUSICAS[musica] : null;
  const tramos = useMemo(() => tramosDeVoz(VOZ.palabras.palabras), []);
  const parte: Parte = frame < C.corte ? "pais" : "provincias";
  const fSatelite = f + ADELANTO;
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <MapaGrisAnimado
        marco={false}
        bordes={C.bordes}
        filas={FILAS}
        rotulos={CUATRO}
        cifra={variacion}
        leyenda={{ titulo: "Cuánto bajó", formato: pct }}
        nota={[]}
        pregunta={PREGUNTA}
        fuente={FUENTES.provincias}
        // los rótulos de las cuatro que más bajaron quedan para después de la prueba
        momentos={{ mapa: 0, titulo: C.corte, color: C.color, leyenda: C.todas, rotulos: CUATRO.map(() => durationInFrames + 100) }}
      />
      {/* el satélite y la hoja se funden antes del corte (y ya no se dibujan): queda el mapa gris */}
      <Camara f={f}>
        <ArranqueSatelite f={fSatelite} m={M_PAIS} rotulos={CUATRO} altoTitulo={altoHojaTitulo(W, H)} capa="fondo" />
        <DetallePais f={f} />
      </Camara>
      <ArranqueSatelite f={fSatelite} m={M_PAIS} rotulos={CUATRO} altoTitulo={altoHojaTitulo(W, H)} capa="hoja" />
      <EncabezadoAnimado f={f} desde={YA} pregunta={PREGUNTA} papel={false} tiempos={PREGUNTA.split(" ").map(() => YA)} />
      <Subtitulo key={parte} f={f} parte={parte} desde={parte === "pais" ? YA : C.corte + 4} />
      <FirmaDatina zonaSegura />
      <Audio src={staticFile(VOZ.archivo)} volume={VOZ.volumen} />
      {pieza ? (
        // como en NatalidadPreguntas, sin el Himno: se apaga en el último medio segundo
        <Audio
          src={staticFile(pieza.archivo)}
          volume={(c) =>
            VOZ.volumen *
            volumenMusica((c / fps) * 1000, { tramos, apagarEnMs: (durationInFrames / fps) * 1000 + 10000 }) *
            interpolate(c, [durationInFrames - 15, durationInFrames - 1], [1, 0], clamp)
          }
        />
      ) : null}
      {EFECTOS.map((e, i) => (
        <Sequence key={i} from={e.desde} layout="none">
          <Audio src={staticFile(`sonidos/${e.archivo}.wav`)} volume={e.volumen * NIVEL_EFECTOS} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
