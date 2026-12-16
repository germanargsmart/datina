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

// Las dos primeras, aprobadas por el autor para probar el 11 de diciembre de 2026. Grabaciones acústicas de la guardia
// vieja del tango: las únicas de música argentina que se encontraron con la obra y la grabación libres (motor-v2.md).
// Ninguna licencia pide nombrarlas: el crédito va igual, como el del Himno.
export const MUSICAS = {
  adiosBuenosAires: {
    archivo: "sonidos/musica-adios-buenos-aires.wav",
    obra: "Adiós Buenos Aires, tango",
    compositor: "Eduardo Arolas (murió en 1924)",
    interprete: "Orquesta Típica Eduardo Arolas, Victor 72607, 1917",
    licencia: "Dominio público",
    origen: "https://commons.wikimedia.org/wiki/File:Arolas-AdiosBsAs-(1917).ogg",
    bajado: "2026-12-11",
    credito: "Música: Adiós Buenos Aires (Eduardo Arolas), por su orquesta, 1917, dominio público.",
  },
  donJuan: {
    archivo: "sonidos/musica-don-juan.wav",
    obra: "Don Juan, tango",
    compositor: "Ernesto Ponzio (murió en 1934)",
    interprete: "Orquesta Típica Criolla de Vicente Greco, Columbia, 1910",
    licencia: "Dominio público",
    origen: "https://commons.wikimedia.org/wiki/File:Vicente_Greco%26OrqT%C3%ADpica-Don_Juan_(1910).ogg",
    bajado: "2026-12-11",
    credito: "Música: Don Juan (Ernesto Ponzio), por la Orquesta Típica Criolla de Vicente Greco, 1910, dominio público.",
  },
  // Elegida por el autor el 12 de diciembre de 2026, después de rechazar las dos anteriores ("no me gusta para nada"):
  // ninguna grabación moderna de música argentina tenía licencia que sirviera (las que hay son CC BY-SA). Grabación
  // moderna y limpia, sin `--limpiar`. CC BY: el crédito es obligatorio. En Natalidad40 va en la descripción de la
  // publicación, no en el video (decisión del autor del mismo día). Commons la declara CC BY 3.0 y la página de preguntas
  // de incompetech.com pide hoy este texto, con la 4.0.
  tangoDeManzana: {
    archivo: "sonidos/musica-tango-de-manzana.wav",
    obra: "Tango de Manzana",
    compositor: "Kevin MacLeod (vive)",
    interprete: "Kevin MacLeod, 2008",
    licencia: "CC BY 3.0",
    origen: "https://commons.wikimedia.org/wiki/File:Tango_de_Manzana_(ISRC_USUAN1100404).mp3",
    bajado: "2026-12-12",
    credito:
      "Tango de Manzana Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 https://creativecommons.org/licenses/by/4.0/",
  },
  // "Evil Plan": piano solo, rápido y oscuro (172 pulsos por minuto en la ficha de incompetech). El autor la eligió el 16
  // de diciembre de 2026 para el video del PBI, entre tres, porque pidió una música "mucho más movida" y con congoja.
  // Dura menos de un minuto: no alcanza para un video de más de 55 segundos
  evilPlan: {
    archivo: "sonidos/musica-evil-plan.wav",
    obra: "Evil Plan",
    compositor: "Kevin MacLeod (vive)",
    interprete: "Kevin MacLeod, 2006",
    licencia: "CC BY 3.0",
    origen: "https://commons.wikimedia.org/wiki/File:Evil_Plan_(ISRC_USUAN1100234).mp3",
    bajado: "2026-12-16",
    credito:
      "Evil Plan Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 https://creativecommons.org/licenses/by/4.0/",
  },
  // Para el reel de Messi: el autor pidió "algo más alegre" y el 21 de diciembre de 2026 la eligió entre tres
  upbeatForever: {
    archivo: "sonidos/musica-upbeat-forever.wav",
    obra: "Upbeat Forever",
    compositor: "Kevin MacLeod (vive)",
    interprete: "Kevin MacLeod, 2015",
    licencia: "CC BY 3.0",
    origen: "https://commons.wikimedia.org/wiki/File:Upbeat_Forever_(ISRC_USUAN1500063).mp3",
    bajado: "2026-12-21",
    credito:
      "Upbeat Forever Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 https://creativecommons.org/licenses/by/4.0/",
  },
} satisfies Record<string, Musica>;

export type IdMusica = keyof typeof MUSICAS;
