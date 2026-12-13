// Video "¿En qué jurisdicciones bajó más la natalidad?", vertical y con voz (pedido del autor del 12 de diciembre de
// 2026: el video nuevo con el mapa gris con degradé como primera versión). Es un solo mapa de punta a punta: la pieza
// MapaGrisAnimado (src/videos/lugares/piezas.tsx), con cada parte entrando con su palabra de la voz, y encima el
// detalle de la jurisdicción donde más bajó. Ninguna cifra a mano: todo sale de src/datos/natalidad.json (que arma
// scripts/preparar-natalidad.mjs con los datos del sitio) con src/estilo/textos.ts.
//
// La voz: node scripts/guion-voz-natalidad-provincias.mjs escribe el texto con los datos, y después
// node scripts/voz-elevenlabs.mjs natalidad-provincias claudio --velocidad 1.12 y
// node scripts/editar-voz.mjs natalidad-provincias-40s-claudio. Si el texto que lee la voz ya no es el que darían
// los datos, el video no se arma.
//
// El sonido (voz, música, efectos e Himno) repite a propósito el de Natalidad40.tsx, sin tocar ese archivo.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import datos from "../../datos/natalidad.json";
import guion from "../../datos/natalidad-provincias-voz.json";
import vozClaudio from "../../datos/natalidad-provincias-40s-claudio-palabras-editadas.json";
import { CierreSol, DURACION_CIERRE_SOL } from "../../estilo/datina";
import { enPoses } from "../../estilo/reloj";
import { MUSICAS, type IdMusica } from "../../estilo/musicas";
import { tramosDeVoz, volumenMusica } from "../../estilo/musica-curva";
import { n0, pct, tasa, variacion } from "../../estilo/textos";
import { duracionVoz, FPS, hacerCue, type VozEditada } from "../natalidad40/tiempos";
import type { Marcas } from "../natalidad40/Natalidad40";
import { ANTON, COURIER, GRIS, TINTA } from "../natalidad40/piezas";
import { fuenteGris, notaTodas, PREGUNTA } from "../lugares/Maquetas";
import { enDegrade, GRIS_MAPA } from "../lugares/mapas";
import { Bajada, barraQueCrece, clamp, type Fila, MapaGrisAnimado, tramo, useMapaGris } from "../lugares/piezas";

const VELOCIDAD_CIERRE = 1.5; // como en los videos de 40 segundos
// La frase final del Himno, como en Natalidad40: entra 3 s antes de que termine la voz y sube cuando termina
const HIMNO = { archivo: "sonidos/himno-frase-final.wav", segundos: 7.14, bajoVoz: 3 };
const VOZ = { archivo: "voz/natalidad-provincias-40s-claudio-editada.wav", palabras: vozClaudio as VozEditada, volumen: 0.56 };

// ─── Los datos y el texto de la voz ──────────────────────────────────────────────────────────────────────────

const FILAS: Fila[] = datos.provincias.map((p) => ({ codigo: p.codigo, nombre: p.nombre, valor: p.variacion }));
const fila = (codigo: string) => {
  const p = datos.provincias.find((x) => x.codigo === codigo);
  if (!p) throw new Error(`Falta la natalidad de ${codigo}`);
  return p;
};
// La voz se leyó con un texto: si los datos ya darían otro, hay que volver a escribirlo y leerlo
const MAYOR = datos.provincias[0];
const MENOR = datos.provincias[datos.provincias.length - 1];
const CUATRO = datos.provincias
  .slice(0, 4)
  .reverse()
  .map((p) => p.codigo);
if (
  guion.frases[0].texto !== PREGUNTA ||
  guion.anioIni !== datos.anioPico ||
  guion.anioFin !== datos.anioUlt ||
  guion.mayor !== MAYOR.codigo ||
  guion.menor !== MENOR.codigo ||
  guion.cuatro.join(",") !== CUATRO.join(",")
) {
  throw new Error("La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-natalidad-provincias.mjs y volver a leer la voz");
}

// ─── Los momentos: cada parte entra con su palabra ───────────────────────────────────────────────────────────

const cue = hacerCue(VOZ.palabras, "natalidad-provincias");
// Las palabras de la pregunta, en orden (todas son su primera aparición en la voz)
const PALABRAS = PREGUNTA.split(" ");
// El nombre de una jurisdicción, por su primera palabra ("Tierra" del Fuego), en su `vez`-ésima aparición
const enNombre = (codigo: string, vez = 1) => cue(fila(codigo).nombre.split(" ")[0], { vez });
// "En todas, más de 40%": la decena de abajo de la menor baja, como en el guion
const PISO = Math.floor(Math.abs(MENOR.variacion) / 10) * 10;
const C = {
  palabras: PALABRAS.map((p) => cue(p)),
  // Las cifras que dice la voz y que no marcan ningún momento: se buscan igual, para que una voz leída con otros datos
  // no arme el video
  dichas: [cue(String(datos.anioPico)), cue(String(datos.anioUlt)), cue(pct(PISO)), cue(pct(Math.abs(MENOR.variacion)))],
  color: cue("entre"), // "entre 2014 y 2024 bajó en las 24": el mapa se pinta mientras lo dice
  todas: cue("todas"),
  menor: enNombre(MENOR.codigo),
  dondeMas: cue("Donde", { vez: 2 }),
  rotulos: CUATRO.map((c) => enNombre(c)),
  // el foco espera a "pasó" ("En Tierra del Fuego, la natalidad pasó de..."): así los cuatro rótulos se ven enteros
  // y sin apagar más de 1,2 s
  foco: cue("pasó"),
  ini: cue(tasa(MAYOR.ini)),
  fin: cue(tasa(MAYOR.fin)),
  caida: cue(pct(Math.abs(MAYOR.variacion))),
  datina: cue("Datina"),
};
// Y en el orden en que las dice el texto: un nombre que empieza con una palabra común ("Entre Ríos", "La Pampa")
// encontraría otra palabra antes
const ORDEN = [C.todas, C.menor, C.dondeMas, ...C.rotulos, C.foco, C.ini, C.fin, C.caida, C.datina];
if (ORDEN.some((t, i) => i > 0 && t <= ORDEN[i - 1])) throw new Error("Los momentos de la voz no están en el orden del texto: revisar cue()");
const himnoDesde = duracionVoz(VOZ.palabras) - Math.round(HIMNO.bajoVoz * FPS);
export const DURACION_NATALIDAD_PROVINCIAS = Math.max(
  duracionVoz(VOZ.palabras),
  C.datina + Math.ceil(DURACION_CIERRE_SOL / VELOCIDAD_CIERRE),
  himnoDesde + Math.ceil(HIMNO.segundos * FPS),
);
// Para la hoja de contacto: la portada, el color, los rótulos, el detalle y el cierre
export const marcasNatalidadProvincias: Marcas = { escenas: [0, C.color, C.dondeMas, C.foco], cierre: C.datina };

type Efecto = { archivo: "papel" | "sello" | "lapiz" | "tick-dato"; desde: number; volumen: number };
const rotulo = (t0: number): Efecto[] => [
  { archivo: "lapiz", desde: t0, volumen: 0.2 }, // el borde de la provincia
  { archivo: "tick-dato", desde: t0 + 16, volumen: 0.35 }, // la caja con la cifra
];
const EFECTOS: Efecto[] = [
  { archivo: "papel", desde: C.color, volumen: 0.3 },
  { archivo: "papel", desde: C.todas, volumen: 0.25 },
  ...rotulo(C.menor),
  ...C.rotulos.flatMap(rotulo),
  { archivo: "papel", desde: C.foco, volumen: 0.3 },
  { archivo: "tick-dato", desde: C.ini, volumen: 0.4 },
  { archivo: "tick-dato", desde: C.fin, volumen: 0.4 },
];

// ─── El detalle de la que más bajó: su tasa al comienzo y al final ───────────────────────────────────────────

// Va en el lugar de la referencia, que se va con el foco, y no puede llegar al rótulo de abajo
const Detalle: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const { W, H, L, z, rotulos, referencia } = useMapaGris(CUATRO);
  const abajo = Math.min(...rotulos.filter((r) => r.y > referencia.y).map((r) => r.y)) - 0.045 * H;
  const alto = 0.13 * H; // el nombre, la unidad en dos renglones y las dos filas
  if (referencia.y + alto > abajo) throw new Error("El detalle no entra entre la referencia y el rótulo de abajo");
  const ancho = W - z.right - referencia.x; // hasta el margen derecho de la zona segura
  const anioAncho = 0.085 * W;
  const cifraAncho = 0.1 * W;
  const largo = (v: number) => ((ancho - anioAncho - cifraAncho) * v) / Math.max(MAYOR.ini, MAYOR.fin);
  const filas = [
    { anio: datos.anioPico, valor: MAYOR.ini, desde: C.ini, color: GRIS_MAPA },
    { anio: datos.anioUlt, valor: MAYOR.fin, desde: C.fin, color: enDegrade(1) },
  ];
  return (
    <div style={{ position: "absolute", left: referencia.x, top: referencia.y, width: ancho }}>
      <Bajada f={f} desde={C.foco + 12} L={L} H={H} style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, lineHeight: 1.2, color: TINTA }}>
        {MAYOR.nombre}
      </Bajada>
      <Bajada f={f} desde={C.foco + 15} L={L} H={H} style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: 0.019 * L, lineHeight: 1.25, color: GRIS }}>
        {datos.natalidadUnidad}
      </Bajada>
      {filas.map(({ anio, valor, desde, color }) => {
        const barra = barraQueCrece(f, desde, fps);
        const cifra = tramo(f, desde + 10, 5, Easing.out(Easing.cubic));
        return (
          <div key={anio} style={{ display: "flex", alignItems: "center", height: 0.034 * H, marginTop: 0.008 * H, opacity: f < desde ? 0 : interpolate(f, [desde, desde + 3], [0.4, 1], clamp) }}>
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
              {tasa(valor)}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─── El video ────────────────────────────────────────────────────────────────────────────────────────────────

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const NatalidadProvincias: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps);
  const pieza = musica ? MUSICAS[musica] : null;
  const tramos = useMemo(() => tramosDeVoz(VOZ.palabras.palabras), []);
  const finVoz = duracionVoz(VOZ.palabras);
  return (
    <AbsoluteFill>
      <MapaGrisAnimado
        filas={FILAS}
        rotulos={CUATRO}
        cifra={variacion}
        leyenda={{ titulo: "Cuánto bajó", formato: pct }}
        // la segunda parte entra cuando la voz dice "Donde más": mientras está Chaco, anunciaría lo que no se ve
        nota={[
          { texto: `${notaTodas}.`, desde: C.color + 4 },
          { texto: `Con su cifra, las ${n0(CUATRO.length)} donde más bajó`, desde: C.dondeMas },
        ]}
        pregunta={PREGUNTA}
        fuente={fuenteGris}
        momentos={{ mapa: 0, titulo: C.palabras[0], palabras: C.palabras, color: C.color, leyenda: C.todas, rotulos: C.rotulos }}
        pasajero={{ codigo: MENOR.codigo, desde: C.menor, hasta: C.dondeMas, aclaracion: "la que menos bajó" }}
        foco={{ codigo: MAYOR.codigo, desde: C.foco, referencia: 0 }}
      />
      <Detalle f={f} />
      <Sequence from={C.datina} durationInFrames={durationInFrames - C.datina} layout="none">
        <CierreSol velocidad={VELOCIDAD_CIERRE} />
      </Sequence>
      <Audio src={staticFile(VOZ.archivo)} volume={VOZ.volumen} />
      {pieza ? (
        // un décimo del volumen de la voz, más baja mientras habla y apagada cuando entra el Himno
        <Audio src={staticFile(pieza.archivo)} volume={(c) => VOZ.volumen * volumenMusica((c / fps) * 1000, { tramos, apagarEnMs: (himnoDesde / fps) * 1000 })} />
      ) : null}
      {EFECTOS.map((e, i) => (
        <Sequence key={i} from={e.desde} layout="none">
          <Audio src={staticFile(`sonidos/${e.archivo}.wav`)} volume={e.volumen} />
        </Sequence>
      ))}
      <Sequence from={himnoDesde} layout="none">
        <Audio
          src={staticFile(HIMNO.archivo)}
          volume={(c) => interpolate(c + himnoDesde, [himnoDesde, himnoDesde + 6, Math.max(himnoDesde + 7, finVoz), Math.max(himnoDesde + 8, finVoz + 9)], [0, 0.22, 0.22, 0.6], clamp)}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
