// La mezcla (el autor, 26 de diciembre de 2026: "seguí con la mezcla"): la ruta de noche de base y la gente de papel cuando la voz habla de personas o de
// puestos. Los demás cuadros son los de luces.tsx
import React from "react";
import { random } from "remotion";
import { Afiche, CREMA, Cursiva, Firma, Lienzo } from "../comercio-afiches/materiales";
import { Gente, LuzGente, NARANJA } from "../voto-reel/papeles";
import { Chica, CIEN, D, FIN, INI, Letras, millones, MILLONES, Pie, UNA_DE } from "./comun";
import { AMARILLO, Cifra, LetrasDesempleo, LetrasDonde, LetrasPoblacion, Noche, NOTA_DESEMPLEO } from "./luces";
import { Bloque } from "./papel";

const UNA = 50; // miles de trabajadores por figura
const POR_FILA = 11; // 11 filas de 11: a la vista, los dos bloques son iguales
const cuantas = (miles: number) => Math.round(miles / UNA);
export const MismosGente: React.FC = () => (
  <Noche ruta={1500} oscuro={0.35}>
    <Firma color={CREMA} />
    <Letras>
      <Cursiva x={60} y={350} t={72} color={CREMA}>{`En septiembre de ${FIN.anio}`}</Cursiva>
      <Cursiva x={60} y={432} t={72} color={CREMA}>había algo más de</Cursiva>
      <Afiche x={56} y={650} t={250} ancho={800} color={AMARILLO}>{`${MILLONES} MILLONES`}</Afiche>
      <Cursiva x={60} y={742} t={72} color={CREMA}>{`casi los mismos que en ${INI.anio}`}</Cursiva>
    </Letras>
    {[INI, FIN].map((d, k) => (
      <React.Fragment key={d.anio}>
        <Cifra x={62 + k * 440} y={852} t={80}>{`${d.anio}: ${millones(d.privado)}`}</Cifra>
        <Lienzo><Bloque n={cuantas(d.privado)} porFila={POR_FILA} x={60 + k * 440} base={1420} ancho={33} alto={50} color={NARANJA} semilla={2} /></Lienzo>
      </React.Fragment>
    ))}
    <Pie caja nota={`Millones de asalariados privados en blanco. Cada figura: ${UNA} mil`} fuente={D.fuentes.sipa} />
  </Noche>
);
const Multitud: React.FC<{ filas: number; desde: number }> = ({ filas, desde }) => (
  <Lienzo>
    <LuzGente />
    {Array.from({ length: filas }, (_, f) => Array.from({ length: 8 }, (_, i) => <Gente key={`${f}-${i}`} x={i * 152 + (f % 2) * 76 - 20} y={desde + f * 132 + random(`y${f}${i}`) * 26} ancho={158} semilla={f * 20 + i + 3} filo={0.055} />))}
  </Lienzo>
);
const Foto: React.FC<{ children: React.ReactNode }> = ({ children }) => <Noche ruta={1390} alto={1960} x={-180} oscuro={0.04} entera><Firma color={CREMA} />{children}</Noche>;
export const PoblacionGente: React.FC = () => <Foto><LetrasPoblacion /><Multitud filas={3} desde={1640} /></Foto>;
export const DondeGente: React.FC = () => <Foto><LetrasDonde /><Multitud filas={6} desde={1262} /></Foto>;
const GRUPOS = [
  { y: 600, n: CIEN.blanco, color: CREMA, letra: CREMA, dice: "en blanco, entre empresas y Estado", semilla: 11 },
  { y: 905, n: CIEN.negro, color: "#0b1238", letra: "#aab2d6", filo: "#aab2d6", dice: "en negro", semilla: 12 },
  { y: 1180, n: CIEN.cuenta, color: AMARILLO, letra: AMARILLO, dice: "gente que trabaja por su cuenta", semilla: 13 },
];
export const CienGente: React.FC = () => (
  <Noche ruta={1660} oscuro={0.45}>
    <Firma color={CREMA} />
    <Letras>
      <Cursiva x={60} y={350} t={76} color={CREMA}>Hoy, de cada</Cursiva>
      <Afiche x={56} y={540} t={200} ancho={852} color={AMARILLO}>100 PUESTOS DE TRABAJO</Afiche>
    </Letras>
    {GRUPOS.map((g) => (
      <React.Fragment key={g.dice}>
        <Cifra x={56} y={g.y + 170} t={200} color={g.letra}>{String(g.n)}</Cifra>
        <Chica x={62} y={g.y + 186} w={300} t={29}>{g.dice}</Chica>
        <Lienzo><Bloque n={g.n} porFila={12} x={372} base={g.y - 6} ancho={40} alto={64} color={g.color} filo={g.filo} semilla={g.semilla} arriba /></Lienzo>
      </React.Fragment>
    ))}
    <Pie caja nota="Cada figura, un puesto. Se puede tener más de uno" fuente={D.fuentes.puestos} />
  </Noche>
);
export const DesempleoGente: React.FC = () => (
  <Noche ruta={1500} oscuro={0.35}>
    <Firma color={CREMA} />
    <LetrasDesempleo />
    <Lienzo><Bloque n={UNA_DE} porFila={6} x={62} base={870} ancho={126} alto={215} color={NARANJA} semilla={31} arriba apagada={UNA_DE - 1} /></Lienzo>
    <Pie caja nota={NOTA_DESEMPLEO} fuente={D.fuentes.desempleo} />
  </Noche>
);
