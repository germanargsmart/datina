// Registro de la música de fondo (motor v2, prompt B; decisión del autor del 11 de diciembre de 2026). Cada pieza
// se baja solo con el sí del autor, se recorta con `node scripts/preparar-musica.mjs` y se anota acá y en
// public/sonidos/ORIGEN.md, como el Himno. Un video solo puede pedir una pieza de esta lista: si no está, no compila.
//
// Solo dominio público, CC0 o CC BY, y libres las dos cosas: la obra (en la Argentina, 70 años desde la muerte del
// autor) y la grabación (70 años desde que se publicó, salvo licencia libre de quien la grabó). Nada con NC ni ND.
// Una CC BY se nombra en el cierre del video (`credito`).

export type Musica = {
  archivo: string; // en public/sonidos/, ya recortada y pareja a −14 LUFS
  obra: string;
  compositor: string; // con su año de muerte
  interprete: string; // y el año de la grabación
  licencia: "Dominio público" | "CC0 1.0" | `CC BY ${string}`;
  origen: string; // la página de origen
  bajado: string; // AAAA-MM-DD
  credito?: string; // lo que va en el cierre si la licencia pide nombrarla
};

export const MUSICAS = {} satisfies Record<string, Musica>;

export type IdMusica = keyof typeof MUSICAS;
