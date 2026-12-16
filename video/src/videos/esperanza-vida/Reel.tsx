// El reel de la esperanza de vida según el lugar (27 de diciembre de 2026): el pastizal, la vida que se camina, los dos mapas grabados que
// vuelven a su lugar en el país y otra vez el pastizal, con la pregunta. Los textos dicen las palabras de la voz
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import datos from "../../datos/esperanza-vida.json";
import { enPoses } from "../../estilo/reloj";
import type { IdMusica } from "../../estilo/musicas";
import { camara, dato, tic } from "../comercio/piezas";
import { Firma, mono } from "../comercio-afiches/materiales";
import type { Efecto } from "../otros-datos/voz";
import { CierreSitio } from "../pbi-reels/cierre-sitio";
import { SonidoReel } from "../pbi-reels/sistema";
import { Campo } from "./campo";
import { Capa, textura } from "../comercio-afiches/materiales";
import { CABA, CHACO, Lienzo, MENOS, Texto } from "./cien-vidas";
import { CON, Mapas } from "./grabado";
import { Cielo } from "./cielo";
import { AMARILLO_P, CIELO_ARRIBA, corteHoja, MAPAS_PAPEL, Potrero, suelo, VIDA_PAPEL } from "./papel";
import { ARCHIVO_VOZ, C, DURACION, E, FIN, M, VOZ } from "./tiempos";
import { Caminata, CHACO_C, marco, TINTA } from "./vida";

const FC = datos.fin.caba, PASA = 12; // lo que tarda la cámara de una escena a la otra
const va = (f: number, en: number, dura: number, suave = Easing.out(Easing.cubic)) => interpolate(f, [en, en + dura], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave });
const IDA = Easing.inOut(Easing.cubic);
const Ver: React.FC<{ v: number; children: React.ReactNode }> = ({ v, children }) => (v > 0 ? <div style={{ position: "absolute", inset: 0, opacity: v, transform: `translateY(${(1 - v) * 16}px)` }}>{children}</div> : null);
const Nota: React.FC<{ y: number; color: string; children: React.ReactNode }> = ({ y, color, children }) => <div style={{ position: "absolute", left: 64, width: 880, top: y, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.4, color }}>{children}</div>;

// Los dos mundos del reel: el pastizal y, desde el 27 de diciembre de 2026, el papel de barrilete. Los textos y los tiempos son los mismos
export type Mundo = "pastizal" | "barriletes" | "cielo"; // "cielo": ./cielo.tsx, el que eligió el autor
type Esc = React.FC<{ f: number; papel: boolean }>;
const TINTAS = (papel: boolean) => (papel ? { tinta: "#ffffff", fuerte: AMARILLO_P, nota: "#ffffff" } : { tinta: TINTA, fuerte: CHACO_C, nota: "#f3d9c0" });
const CHICOS: [number, number] = [6, 6], VIEJOS: [number, number] = [CABA, CHACO];
const Comienzo: Esc = ({ f, papel }) => {
  const e = E.campo, sale = 1 - va(f, e.no - 6, 6), sube = va(f, e.no - 12, 60, IDA), { tinta: TINTA, fuerte: CHACO_C, nota } = TINTAS(papel);
  const textos = (
    <>
      {sale > 0 ? <div style={{ opacity: sale }}><Texto y={290} t={92} color={TINTA}>El lugar donde nacés<br />puede definir</Texto><Texto y={492} t={196} w={940} color={TINTA}>cuántos<br />años vivís</Texto></div> : null}
      <Ver v={va(f, e.no, 6)}><Texto y={262} t={78} color={TINTA}>No es una exageración</Texto></Ver>
      <Ver v={va(f, e.segun, 6)}><Texto y={384} t={54} color={TINTA}>Según los datos del INDEC,</Texto></Ver>
      <Ver v={va(f, e.diferencia, 6)}><Texto y={446} t={54} color={TINTA}>la diferencia en la esperanza<br />de vida llega a</Texto></Ver>
      <Ver v={va(f, e.mas, 6)}><Texto y={576} t={196} w={940} color={CHACO_C}>más de<br />{MENOS} años</Texto><Nota y={996} color={nota}>Fuente: INDEC, {datos.fin.periodo}, por jurisdicción de residencia</Nota></Ver>
    </>
  );
  return papel ? <Potrero t={f / 30} sube={sube} edades={CHICOS}>{textos}</Potrero> : <Campo t={f / 30} sube={sube} vuelan={va(f, e.segun - 20, 60)}>{textos}</Campo>;
};
const Camina: Esc = ({ f, papel }) => {
  const ini = C.camina + 8, llega = M.n79 + 2, u = Math.min(1, Math.max(0, (f - ini) / (llega - ini)));
  const s = u < 0.12 ? (u * u) / 0.24 : u - 0.06, p = Math.min(1, s / 0.94); // arranca despacio y camina parejo
  return <Caminata sinMarco tema={papel ? VIDA_PAPEL : undefined} anios={p * FC + (u >= 1 ? Math.min(2.5, (f - llega) / 6) : 0)} resta={va(f, E.camina.resta, 12)} t={f / 30} />;
};
const DosMapas: Esc = ({ f, papel }) => {
  const e = E.cobertura, p = E.pais;
  return (
    <Mapas tema={papel ? MAPAS_PAPEL : undefined} t={f / 30} pregunta={va(f, E.cambia.que, 6)} titulo={va(f, e.titulo, 6)} pie={va(f, e.pie, 8)}
      trazaCA={va(f, E.cambia.un, 26, IDA)} trazaCH={va(f, E.cambia.otro, 26, IDA)}
      caba={CON.caba * va(f, e.laTienen, M.n84 + 20 - e.laTienen, IDA)} chaco={CON.chaco * va(f, e.enChaco, M.n48 + 16 - e.enChaco, IDA)}
      verCA={va(f, e.n84, 5)} verCH={va(f, e.n48, 5)} pais={va(f, p.dos, 34, IDA)} dos={va(f, p.dos, 6)} dentro={va(f, p.dentro, 6)} />
  );
};
const Pregunta: Esc = ({ f, papel }) => {
  const e = E.pregunta, { tinta: TINTA, fuerte: CHACO_C, nota } = TINTAS(papel);
  const textos = (
    <>
      <Ver v={va(f, e.vos, 6)}><Texto y={270} t={92} color={TINTA}>¿Vos qué creés</Texto></Ver><Ver v={va(f, e.pesa, 6)}><Texto y={362} t={92} color={TINTA}>que pesa en esos</Texto></Ver>
      <Ver v={va(f, e.siete, 6)}><Texto y={470} t={236} w={940} color={CHACO_C}>{MENOS} años?</Texto></Ver>
      <Ver v={va(f, e.leemos, 6)}><Texto y={752} t={60} color={TINTA}>Te leemos</Texto><Nota y={840} color={nota}>Estos datos no muestran la causa</Nota></Ver>
    </>
  );
  return papel ? <Potrero t={f / 30} sube={0} edades={VIEJOS}>{textos}</Potrero> : <Campo t={f / 30} sube={1} vuelan={1}>{textos}</Campo>;
};
const ESCENAS = [["campo", Comienzo, 0], ["camina", Camina, 1], ["mapas", DosMapas, -1], ["pregunta", Pregunta, 1]] as const; // 1: la cámara baja, -1: sube

const EFECTOS: Efecto[] = [
  camara(C.camina - 6, 0.2), camara(C.mapas - 6, 0.2), camara(E.pais.dos - 2, 0.2), camara(C.pregunta - 6, 0.2), camara(FIN.desde - 10, 0.22),
  dato(M.siete, 0.3), dato(M.n79, 0.3), dato(M.n72, 0.3), tic(E.camina.resta, 0.24), tic(E.cambia.un, 0.2), tic(E.cambia.otro, 0.2), dato(M.n84, 0.3), dato(M.n48, 0.3), dato(M.siete2, 0.28),
];
export const Reel: React.FC<{ musica?: IdMusica | null; soloSonido?: boolean; mundo?: Mundo }> = ({ musica = "spellbound", soloSonido, mundo = "pastizal" }) => {
  const papel = mundo === "barriletes", f = enPoses(useCurrentFrame(), useVideoConfig().fps), real = useCurrentFrame();
  const sonido = <SonidoReel voz={ARCHIVO_VOZ} tiempos={VOZ} musica={musica} efectos={EFECTOS} />;
  if (soloSonido) return sonido;
  // La cámara va cuadro por cuadro, los dibujos a 12 poses. Las matas de adelante quedan quietas entre la caminata y los mapas
  const pasa = (k: number) => (k < 1 ? 1 : k >= ESCENAS.length ? 0 : va(real, C[ESCENAS[k][0]] - PASA / 2, PASA, IDA));
  const corre = (v: number) => (papel ? Math.max(0, v * 1920 - 60) : v * 1920); // en papel, la hoja que se va queda 60 px atrás: el borde cortado de la que entra siempre pisa papel
  const matasDe = Math.min(pasa(1), 1 - pasa(3));
  return (
    <AbsoluteFill style={{ backgroundColor: papel ? CIELO_ARRIBA : "#1d0c18" }}>
      {mundo === "cielo" && real < FIN.desde + 34 ? <Cielo f={f} real={real} /> : null}
      {mundo !== "cielo" && real < FIN.desde + 34 ? (
        <AbsoluteFill style={{ isolation: "isolate", backgroundColor: papel ? CIELO_ARRIBA : undefined }}>
          {ESCENAS.map(([id, Esc], k) => {
            const entra = pasa(k), sale = pasa(k + 1), dirSale = ESCENAS[k + 1]?.[2] ?? 0;
            return entra > 0 && sale < 1 ? <AbsoluteFill key={id} style={{ transform: `translateY(${(1 - entra) * ESCENAS[k][2] * 1920 - corre(sale) * dirSale}px)`, clipPath: papel && entra < 1 ? corteHoja(1 - entra, ESCENAS[k][2]) : undefined, zIndex: papel && k === 3 ? 2 : undefined }}><Esc f={f} papel={papel} /><Firma color={papel ? "#ffffff" : TINTA} sinSol /></AbsoluteFill> : null;
          })}
          {matasDe > 0 ? <Lienzo dibuja={papel ? suelo : marco} style={{ filter: papel ? undefined : "blur(1.4px) brightness(.8)", transform: `translateY(${pasa(3) > 0 ? -corre(1 - matasDe) : (1 - matasDe) * 1920}px)`, zIndex: papel ? 1 : undefined }} /> : null}
          {papel ? <AbsoluteFill style={{ zIndex: 3, mixBlendMode: "multiply", filter: "brightness(1.13) contrast(2.3)" }}><Capa src={textura("papel.png")} /></AbsoluteFill> : null}
        </AbsoluteFill>
      ) : null}
      <CierreSitio momentos={FIN} />
      {sonido}
    </AbsoluteFill>
  );
};
export const marcas = { escenas: [0, E.campo.no, C.camina, C.mapas, M.cobertura, E.pais.dos, C.pregunta], cierre: FIN.desde, duracion: DURACION };
