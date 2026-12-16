// Qué imagen de licencias.ts usa cada billete del collage. Sin imagen registrada, la maqueta dibuja uno de respaldo.
import type { IMAGENES } from "../../estilo/licencias";

type Id = keyof typeof IMAGENES;
export const BILLETES: Partial<Record<"mn" | "ley" | "argentino" | "austral" | "australGrande" | "peso92" | "peso2026", Id>> = {};
