// Un billete recortado del collage. Con `id`, el recorte de una imagen registrada en licencias.ts (preparado por
// scripts/preparar-collage-inflacion.py: una sola tinta, grano y borde de papel). Sin imagen, un billete dibujado de
// respaldo, solo para la maqueta. `rasgado`: el lado por donde se rompió ("izq" o "der"), con el filo dentado.
import React from "react";
import { Img, random, staticFile } from "remotion";
import { IMAGENES } from "../../estilo/licencias";
import { COURIER, TINTA } from "../natalidad40/piezas";
import { ANTON } from "../natalidad40/piezas";
import { BORDE_PAPEL } from "./piezas";

type IdImagen = keyof typeof IMAGENES;

const dientes = (semilla: string, lado: "izq" | "der") => {
  const pts: string[] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const y = (i / n) * 100;
    const x = (random(`${semilla}-${i}`) * 7).toFixed(2);
    pts.push(lado === "der" ? `${100 - Number(x)}% ${y}%` : `${x}% ${y}%`);
  }
  return lado === "der"
    ? `polygon(0% 0%, ${pts.join(", ")}, 0% 100%)`
    : `polygon(${pts.join(", ")}, 100% 100%, 100% 0%)`;
};

export const Billete: React.FC<{
  x: number; // centro
  y: number;
  ancho: number;
  giro?: number;
  id?: IdImagen;
  proporcion?: number; // alto / ancho, si no hay imagen
  valor?: string; // para el de respaldo
  rasgado?: "izq" | "der";
  semilla?: string;
  recorte?: [number, number]; // qué parte del ancho del billete se ve, de 0 a 1 (para las mitades rotas)
}> = ({ x, y, ancho, giro = 0, id, proporcion = 0.44, valor = "", rasgado, semilla = "billete", recorte }) => {
  const img = id ? IMAGENES[id] : null;
  const alto = ancho * proporcion;
  const [desde, hasta] = recorte ?? [0, 1];
  const visible = ancho * (hasta - desde);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: visible,
        height: alto,
        translate: "-50% -50%",
        rotate: `${giro}deg`,
        filter: `drop-shadow(${0.006 * ancho}px ${0.02 * ancho}px ${0.012 * ancho}px rgba(0,0,0,0.4))`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", clipPath: rasgado ? dientes(semilla, rasgado) : undefined }}>
        <div style={{ position: "absolute", left: -desde * ancho, top: 0, width: ancho, height: alto }}>
          {img ? (
            <Img src={staticFile(`imagenes/${img.archivo}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <BilleteDibujado ancho={ancho} alto={alto} valor={valor} />
          )}
        </div>
      </div>
    </div>
  );
};

// Respaldo de la maqueta: un billete de grabado en una tinta, con su guarda y su valor
const BilleteDibujado: React.FC<{ ancho: number; alto: number; valor: string }> = ({ ancho, alto, valor }) => {
  const k = ancho / 1000;
  return (
    <svg width={ancho} height={alto} viewBox={`0 0 1000 ${(alto / ancho) * 1000}`}>
      <rect x={0} y={0} width={1000} height={(alto / ancho) * 1000} fill={BORDE_PAPEL} />
      <rect x={14} y={14} width={972} height={(alto / ancho) * 1000 - 28} fill="#d8d2bd" stroke={TINTA} strokeWidth={3} />
      {Array.from({ length: 34 }, (_, i) => (
        <ellipse key={i} cx={720} cy={(alto / ancho) * 500} rx={60 + i * 5} ry={40 + i * 4} fill="none" stroke={TINTA} strokeOpacity={0.18} strokeWidth={1.4} />
      ))}
      <circle cx={260} cy={(alto / ancho) * 500} r={120} fill="#bdb5a0" stroke={TINTA} strokeWidth={3} />
      <text x={960} y={90} textAnchor="end" fontFamily={ANTON} fontSize={78} fill={TINTA}>
        {valor}
      </text>
      <text x={40} y={(alto / ancho) * 1000 - 40} fontFamily={COURIER} fontWeight={700} fontSize={34 / Math.max(k, 0.5)} fill={TINTA} opacity={0.75}>
        BILLETE DE MAQUETA
      </text>
    </svg>
  );
};
