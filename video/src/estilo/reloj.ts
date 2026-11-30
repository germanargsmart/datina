// Reloj a saltos de la guía de estilo (video/estilo/05-remotion.md).

// Cuadro "visible" en una grilla de `poses` por segundo. A 30 cuadros y 12 poses da poses de 3, 2, 3, 2...
export const enPoses = (frame: number, fps: number, poses = 12) =>
  (Math.floor((frame * poses) / fps) * fps) / poses;

// Número de pose, para las recetas que cuentan poses (familia D).
export const pose = (frame: number, fps: number, poses = 12) =>
  Math.floor((frame * poses) / fps);

// Semilla del hervido: cambia cada `cada` cuadros (familia A: 15).
export const hervido = (frame: number, cada = 15, desfase = 0) =>
  Math.floor((frame + desfase) / cada);
