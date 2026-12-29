// El recorrido entero de Salud democrática y Mapa de creencias (29 de diciembre de 2026, docs/roadmap/INGLES.md): cada vista, cada pregunta, cada
// encuesta con sus períodos, la tabla, cada punto de cada línea y cada año de V-Dem con las flechas del teclado. Da una lista de estados
// [{k, textos}], en el mismo orden en los dos idiomas, para comparar uno con otro y para controlar que el castellano no cambie.
// Lo usa scripts/prueba_ingles_paginas.mjs. raiz es "sd" (Salud democrática) o "mc" (Mapa de creencias); p es una pestaña de scripts/cdp.mjs con la
// página abierta y sus datos cargados.
export const HERRAMIENTAS_ENCUESTAS = {"salud-democratica": "sd", "mapa-de-creencias": "mc"};

export async function recorrerEncuestas(p, raiz) {
  for (let k = 0; k < 40 && await p.eval(`document.getElementById("${raiz}").getAttribute("aria-busy") !== "false"`); k++) await new Promise(r => setTimeout(r, 250));
  return p.eval(`(async () => {
    const R = "${raiz}", $ = id => document.getElementById(R + "-" + id), caja = document.getElementById(R), estados = [];
    // los textos y los nombres accesibles de una parte, a la vista o no (el detalle del punto para lectores de pantalla no se ve)
    const leer = e => { const t = [], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) { const s = n.nodeValue.trim(); if (s) t.push(s); }
      [e, ...e.querySelectorAll("[aria-label],[title]")].forEach(x => ["aria-label", "title"].forEach(a => x.getAttribute(a) && t.push(x.getAttribute(a)))); return t; };
    const anotar = (k, ...es) => estados.push({k, textos: es.filter(e => e && !e.hidden).flatMap(leer)});
    const cambiar = (s, v) => { s.value = v; s.dispatchEvent(new Event("change", {bubbles: true})); };
    const lado = $("lado-tit").closest("section");
    anotar("inicio", caja);
    $("ver-tabla").click(); anotar("con la tabla abierta", $("ver-tabla"));
    for (const vista of [...caja.querySelectorAll(".sd-vistas button")].map(b => b.dataset.vista)) {
      caja.querySelector('.sd-vistas [data-vista="' + vista + '"]').click();
      for (const ind of [...$("ind").options].map(o => o.value)) {
        if (!$("ind").closest("label").hidden) cambiar($("ind"), ind);
        const k = vista + " " + ind;
        anotar(k, caja);
        for (const f of [...$("fuentes").querySelectorAll("button")].map(b => b.dataset.f)) {
          $("fuentes").querySelector('[data-f="' + f + '"]').click();
          for (const per of [...$("per").options].map(o => o.value)) { cambiar($("per"), per); anotar([k, f, per].join(" "), lado); }
        }
        const cuadro = () => [$("graf").querySelector(".sd-tip"), $("nota-punto")];
        [...$("graf").querySelectorAll(".sd-punto")].forEach((q, i) => { q.focus(); anotar(k + " punto " + i, q, ...cuadro()); q.blur(); });
        const capa = $("graf").querySelector(".sd-capa");
        if (capa) {
          const tecla = t => capa.dispatchEvent(new KeyboardEvent("keydown", {key: t, bubbles: true}));
          capa.focus(); tecla("Home");
          for (let i = 0, antes = ""; ; i++) { const ahora = $("nota-punto").textContent; if (ahora === antes) break; antes = ahora; anotar(k + " año " + i, ...cuadro()); tecla("ArrowRight"); }
          capa.blur();
        }
        if ($("ind").closest("label").hidden) break;
      }
    }
    $("ver-tabla").click(); caja.querySelector(".sd-vistas button").click();
    return estados;
  })()`);
}
