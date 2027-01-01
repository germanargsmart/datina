// Consultas con IA en inglés (docs/roadmap/INGLES.md, 29 de diciembre de 2026): los textos de scripts/consulta_ia.js, con las mismas claves. Ese archivo corre
// antes que datina.js y no lo necesita: por eso esta parte no usa EN y scripts/ingles.py la pide justo antes que él. La función busca las tablas por las
// palabras de la pregunta en castellano y contesta en castellano (functions/_ia/, que esta edición no cambia): la página lo dice, y la respuesta queda en
// castellano. Los avisos fijos de la función pasan al inglés por su texto exacto: scripts/prueba_ingles.py controla que estén todos los de
// functions/_ia/consulta.mjs. Uno que no esté se ve en castellano, marcado con su idioma. __FICHAS__ (la pregunta de cada ficha), __TITULOS__ (las tablas que
// no salen de una ficha, por su castellano) y __PAGINAS__ (las que ya están en inglés) los pone ingles.py desde textos.json.
window.DATINA_IA_EN = (() => {
  const FICHAS = "__FICHAS__", TITULOS = "__TITULOS__", PAGINAS = "__PAGINAS__";
  const SERVIDOR = {
    "Las consultas con IA no están activadas.": "“Ask the data with AI” is turned off.",
    "Las consultas con IA no están disponibles en este momento. Probá más tarde.": "“Ask the data with AI” is not available right now. Try again later.",
    "Hay muchas consultas en este momento. Probá de nuevo en unos minutos.": "There are too many questions right now. Try again in a few minutes.",
    "No puedo contestar esa pregunta con los datos de Datina.": "That question cannot be answered with Datina's data.",
    "Por hoy se terminaron las consultas gratis de Datina. Se renuevan a las 21, hora de Argentina. Mientras, podés buscar el dato en el Catálogo de datos.":
      "The site has reached its daily limit of free questions. The limit resets at 9 p.m., Argentina time. In the meantime, you can look for the figure in the Data catalog.",
    "No encontré tablas de Datina sobre eso. Probá con otras palabras o buscá en el Catálogo de datos.":
      "No Datina tables were found on that. Check that the question is in Spanish and try other words, or search the Data catalog in English.",
    "Escribí una pregunta.": "Type a question.",
    "La pregunta puede tener hasta 400 caracteres.": "The question can be up to 400 characters long.",
    // las líneas de ayuda, como en el recuadro de Salud en inglés
    "Datina trata ese tema al final de la sección Salud. Si estás atravesando un momento difícil, o alguien cercano lo está, podés pedir ayuda. El Centro de Asistencia al Suicida atiende gratis en el 135 desde CABA y el Gran Buenos Aires, y en el (011) 5275-1135 desde todo el país. En una emergencia, llamá al 107.":
      "Datina covers that topic at the end of the Health page. If you or someone close to you is going through a difficult time, you can ask for help. The Centro de Asistencia al Suicida, a free suicide prevention helpline, answers at 135 from Buenos Aires City and the Greater Buenos Aires suburbs, and at (011) 5275-1135 from anywhere in Argentina. In an emergency, call 107, the medical emergency number. All three numbers are answered in Spanish.",
  };
  const PASOS = {"Revisando los datos…": "Checking the data…", "Escribiendo la respuesta…": "Writing the answer…"};
  const tx = {
    disponible: "“Ask the data with AI” is not available right now. Try again later.",
    cortada: "The answer was cut off before it was finished. Do not use the part that was written: try again.",
    tarda: "The question took too long. Try again, or ask something more specific.",
    detenida: "You stopped it before it finished.", detenidaTit: "Question stopped",
    escrita: "Your question is in the box. If it is in English, write it in Spanish first. Then select Ask to send it.", corta: "Type a question of at least three letters.",
    buscando: "Searching Datina's data…", buscandoMas: "Looking for more data…", escribiendo: "Writing the answer…",
    respuesta: "Answer", lista: "The answer is ready.", error: "The question could not be answered",
    // "Leyendo «¿Dónde se gana más?»…": el título llega en castellano, y el aviso es para seguir el avance
    paso: t => PASOS[t] || (/^Leyendo «/.test(t) ? "Reading a Datina table…" : "Working…"),
    ficha: f => {
      const [pagina, id] = String(f.url).split("#"), tit = FICHAS[id] || TITULOS[f.titulo], p = pagina.replace(/^\.\//, "") || "inicio", hay = PAGINAS.includes(p);
      return [(tit || String(f.titulo || f.url)) + (hay ? "" : " (in Spanish)"), hay ? f.url : "../" + f.url, tit ? "en" : "es"];
    },
  };
  const PROPIOS = new Set(Object.values(tx).filter(x => typeof x === "string"));
  tx.servidor = t => SERVIDOR[t] ? [SERVIDOR[t], "en"] : [t, PROPIOS.has(t) ? "en" : "es"];
  return tx;
})();
