// El carrusel "¿Qué nombre se elige más en tu provincia?": siete láminas (el autor, 22 de diciembre de 2026: "Armá las de
// nombres"), aprobadas el 23, con otro cierre. Las cifras salen de datos/carrusel-nombres.json, que arma scripts/preparar-carrusel-nombres.py
import React from "react";
import { AbsoluteFill } from "remotion";
import datos from "../../datos/carrusel-nombres.json";
import { LogoDatina } from "../../estilo/datina";
import { SolDeMayo } from "../../estilo/sol";
import { n0 } from "../../estilo/textos";
import { mono, saira, TINTA } from "../comercio-afiches/materiales";
import { SITIO } from "../pbi-reels/cierre-sitio";
import { Afiche, Asoma, C, Cartulina, Cursiva, Hoja, M, mapaEn, MapaRecortado, Nota, Papel, Pie, W } from "../carrusel-sueldos/piezas";
import { AMano, Etiqueta, PapelArania, Rayada, T } from "./cuaderno";

// la regla del sitio: "y" pasa a "e" delante del sonido de la i
const yE = (s: string) => (/^h?[ií](?![aeiouáéíóú])/i.test(s) ? "e " : "y ") + s;
const FUENTE = `RENAPER (${datos.anio})`;
type Puesto = (typeof datos.nenas)[number];
const provincia = (c: string) => datos.filas.find((f) => f.codigo === c)!.nombre;
const EMPATES = datos.filas.flatMap((f) => [f.nena, f.varon].filter((x) => x.nombres.length > 1).map((x) => ({ ...x, donde: f.nombre, codigo: f.codigo })));
if (datos.filas.length !== 24 || EMPATES.length !== 1 || EMPATES[0].donde !== "Tucumán" || datos.nenas[0].nombre !== datos.pais.nena.nombres[0] || datos.varones[0].nombre !== datos.pais.varon.nombres[0])
  throw new Error("Los nombres ya no dicen lo que dicen las láminas");

// ─── 1. La tapa del cuaderno ────────────────────────────────────────────────────────────────────────────────────
export const Lamina1: React.FC = () => (
  <AbsoluteFill>
    <PapelArania color={C.sol} />
    <Etiqueta x={70} y={170} w={920} h={940} giro={-1.6}>
      <Cursiva x={84} y={208} t={132} color={TINTA}>¿Qué</Cursiva>
      <Afiche x={80} y={452} t={300} ancho={752} color={T.tinta}>NOMBRE</Afiche>
      <Cursiva x={84} y={574} t={104} color={TINTA}>se elige más</Cursiva>
      <Cursiva x={84} y={682} t={104} color={TINTA}>en tu provincia?</Cursiva>
      {["Nena", "Varón"].map((r, i) => (
        <g key={r}>
          <text x={86} y={786 + i * 82} fontFamily={mono} fontWeight={700} fontSize={36} fill={TINTA}>{r}:</text>
          <path d={`M${230} ${790 + i * 82}H834`} stroke={TINTA} strokeWidth={4} strokeDasharray="2 11" strokeLinecap="round" />
        </g>
      ))}
    </Etiqueta>
    <Papel x={840} y={1218} w={184} h={96} semilla="firma" />
    <Pie color={TINTA} />
    <Asoma color={T.hoja} semilla="nombres" />
  </AbsoluteFill>
);

// ─── 2 y 3. Quién gana en cada lugar ────────────────────────────────────────────────────────────────────────────
const TINTAS = [C.azul, C.sol, C.celeste, TINTA, "#bdb7a6"];
const MAPA = mapaEn(560, 356, 430, 850);
const Ganadores: React.FC<{ para: string; puestos: Puesto[] }> = ({ para, puestos }) => {
  const [gana] = puestos;
  const color = Object.fromEntries(puestos.map((p, i) => [p.nombre, TINTAS[i]]));
  const resalta: Record<string, string> = {};
  for (const p of puestos) for (const c of p.codigos) resalta[c] = resalta[c] ? "url(#empate)" : color[p.nombre];
  const empate = EMPATES.find((e) => e.nombres.every((n) => n in color));
  const alto = 102;
  const y0 = 470;
  return (
    <AbsoluteFill>
      <Rayada desde={58} paso={58} />
      <Hoja>
        <defs>{empate ? <pattern id="empate" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={14} height={14} fill={color[empate.nombres[0]]} /><rect width={7} height={14} fill={color[empate.nombres[1]]} /></pattern> : null}</defs>
        <Cursiva x={M + 8} y={116} t={70} color={TINTA}>{para}</Cursiva>
        <Afiche x={M + 6} y={306} t={186} color={TINTAS[0]}>{gana.nombre.toUpperCase()}</Afiche>
        <Cursiva x={M + 8} y={394} t={50} color={TINTA}>fue el más elegido del país</Cursiva>
      </Hoja>
      <MapaRecortado mapa={MAPA} papel="#cfc6b2" resalta={resalta} />
      {puestos.map((p, i) => {
        const oscuro = TINTAS[i] !== C.azul && TINTAS[i] !== TINTA;
        const solo = p.codigos.length === 1;
        return (
          <Papel key={p.nombre} x={M} y={y0 + i * (alto + 14)} w={420} h={alto} giro={i % 2 ? 0.7 : -0.7} semilla={`${p.nombre}`} color={TINTAS[i]} style={{ color: oscuro ? TINTA : "#fffaf0" }}>
            <span style={{ position: "absolute", left: 24, top: solo ? 4 : 16, fontSize: 62, lineHeight: 1.1 }}>{p.nombre}</span>
            {solo ? <span style={{ position: "absolute", left: 25, top: 64, fontSize: 30, lineHeight: 1 }}>{provincia(p.codigos[0])}</span> : null}
            <span style={{ position: "absolute", right: 28, top: 6, fontSize: 82, lineHeight: 1.05, fontWeight: 900 }}>{p.codigos.length}</span>
          </Papel>
        );
      })}
      <Nota x={M + 6} y={y0 + 5 * (alto + 14) + 8} ancho={490} t={28} color={TINTA}>
        {`Jurisdicciones donde fue el más inscripto.${empate ? ` En ${empate.donde} empatan ${empate.nombres[0]} ${yE(empate.nombres[1])}.` : ""}`}
      </Nota>
      <Pie color={TINTA} fuente={FUENTE} />
    </AbsoluteFill>
  );
};
export const Lamina2: React.FC = () => <Ganadores para={`Entre las nenas de ${datos.anio}`} puestos={datos.nenas} />;
export const Lamina3: React.FC = () => <Ganadores para={`Entre los varones de ${datos.anio}`} puestos={datos.varones} />;

// ─── 4 y 5. Las 24, por orden alfabético ────────────────────────────────────────────────────────────────────────
const PASO = 70;
const XN = 452;
const XV = 760;
const Lista: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const filas = datos.filas.slice(desde, hasta);
  const y = 432;
  const celda = (x: number, p: { nombres: string[]; cantidad: number }, comun: string) => {
    const doble = p.nombres.length > 1;
    const t = doble ? 32 : 46;
    const texto = p.nombres.map((n, i) => (i ? yE(n) : n)).join(" ");
    const w = texto.length * t * 0.54 + (texto.length < 5 ? 38 : 26);
    return (
      <>
        {p.nombres.includes(comun) ? null : <path d={`M${x - 12} -36L${x + w - 18} -41L${x + w - 12} 9L${x - 8} 13Z`} fill={T.resaltador} style={{ mixBlendMode: "multiply" }} />}
        <AMano x={x} t={t} y={0}>{texto}</AMano>
      </>
    );
  };
  return (
    <AbsoluteFill>
      <Rayada desde={y - PASO * 5} paso={PASO} />
      <Hoja>
        <Cursiva x={M + 8} y={112} t={72} color={TINTA}>¿Y en tu provincia?</Cursiva>
        <Afiche x={M + 6} y={222} t={128} color={T.tinta}>{`DE LA ${filas[0].nombre[0]} A LA ${filas[filas.length - 1].nombre[0]}`}</Afiche>
        {[["Nena", XN], ["Varón", XV]].map(([r, x]) => <text key={r} x={x} y={y - PASO - 14} fontFamily={mono} fontWeight={700} fontSize={32} fill={TINTA}>{r}</text>)}
        {filas.map((f, i) => (
          <g key={f.codigo} transform={`translate(0 ${y + i * PASO - 14})`}>
            <text x={M + 8} y={0} fontFamily={saira} fontWeight={800} fontSize={46} fill={TINTA}>{f.nombre}</text>
            {celda(XN, f.nena, datos.pais.nena.nombres[0])}
            {celda(XV, f.varon, datos.pais.varon.nombres[0])}
          </g>
        ))}
      </Hoja>
      <Nota x={M + 8} y={240} ancho={920} t={27} color={TINTA}>El nombre más inscripto en {datos.anio}. Resaltado, donde no ganó el mismo que en todo el país.</Nota>
      <Pie color={TINTA} fuente={FUENTE} />
    </AbsoluteFill>
  );
};
export const Lamina4: React.FC = () => <Lista desde={0} hasta={12} />;
export const Lamina5: React.FC = () => <Lista desde={12} hasta={24} />;

// ─── 6. Cómo leerlo ─────────────────────────────────────────────────────────────────────────────────────────────
const JUSTA = [...datos.filas].sort((a, b) => a.varon.cantidad - b.varon.cantidad)[0];
if (JUSTA.varon.cantidad - JUSTA.varon.sigueCantidad > 3) throw new Error("En la jurisdicción de menos inscripciones ya no se gana por poco");
const Renglones: React.FC<{ y: number; titulo: string; lineas: string[] }> = ({ y, titulo, lineas }) => (
  <>
    <text x={92} y={y} fontFamily={saira} fontWeight={900} fontSize={68} fill={T.tinta}>{titulo}</text>
    {lineas.map((l, i) => <text key={l} x={92} y={y + 64 + i * 58} fontFamily={saira} fontWeight={800} fontSize={54} fill={TINTA}>{l}</text>)}
  </>
);
export const Lamina6: React.FC = () => (
  <AbsoluteFill>
    <PapelArania color="#1f5a99" semilla={11} />
    <Etiqueta x={66} y={70} w={948} h={1110}>
      <Cursiva x={90} y={148} t={76} color={TINTA}>¿Qué cuenta</Cursiva>
      <Afiche x={88} y={272} t={138} color={T.tinta}>ESTE DATO?</Afiche>
      <Renglones y={384} titulo="Cuenta" lineas={["Las veces que se inscribió cada nombre", `de pila en el RENAPER en ${datos.anio}.`]} />
      <Renglones y={612} titulo="No cuenta" lineas={["A todas las personas que se llaman así,", "de cualquier edad."]} />
      <Renglones y={840} titulo="Puede ganar por poco" lineas={[`En ${JUSTA.nombre}, ${JUSTA.varon.nombres[0]} fue primero`, `con ${n0(JUSTA.varon.cantidad)} inscripciones ${yE(JUSTA.varon.sigue)} quedó`, `segundo con ${n0(JUSTA.varon.sigueCantidad)}.`]} />
    </Etiqueta>
    <Papel x={50} y={1218} w={980} h={96} semilla="pie" />
    <Pie color={TINTA} fuente={`Registro Nacional de las Personas (${datos.anio})`} />
  </AbsoluteFill>
);

// ─── 7. El cierre ───────────────────────────────────────────────────────────────────────────────────────────────
// El autor, 23 de diciembre de 2026: "sacá toda la inscripción en negro", quedan el logo y la página debajo, en blanco
export const Lamina7: React.FC = () => (
  <AbsoluteFill>
    <Cartulina color={C.celeste} />
    <div style={{ position: "absolute", left: W / 2 - 360, top: 150 }}><SolDeMayo t={0} tamano={720} rafaga="#ffffff" sonrisa={0.6} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 920, display: "flex", justifyContent: "center" }}><LogoDatina alto={150} color="#ffffff" /></div>
    <Hoja><text x={W / 2} y={1190} textAnchor="middle" fontFamily={saira} fontWeight={800} fontSize={84} fill="#ffffff">{SITIO}</text></Hoja>
  </AbsoluteFill>
);
