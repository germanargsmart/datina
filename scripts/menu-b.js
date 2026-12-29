/* Datina · Menú B (29 de diciembre de 2026)
   La ficha de la derecha de cada desplegable muestra el enlace que se apoya con el mouse o se enfoca con el teclado.
   No abre ni cierra los paneles: eso lo sigue haciendo menuBarra, en datina.js. Sin este archivo el menú funciona igual
   y la ficha queda fija en la inicial. No depende de ninguna biblioteca. */
(() => {
  "use strict";

  /* Provincias: una sola ficha, con el buscador adentro. Al apoyar una provincia muestra su bandera, su región y su nombre,
     y el botón lleva a esa provincia. Con una búsqueda escrita manda el filtro de datina.js, que cambia el título y el botón;
     acá solo se lo acompaña con la bandera y la región cuando queda una sola. */
  const fichaProvincia = (lado) => {
    const caja = lado.querySelector(".mn-ficha"), ent = caja.querySelector("input");
    const lista = document.getElementById(ent.getAttribute("aria-controls"));
    const tit = caja.querySelector(".mx-tarj-t"), btn = caja.querySelector(".mx-pill");
    const band = caja.querySelector(".mn-ficha__band"), etq = caja.querySelector(".mn-etq");
    if (!lista || !tit || !btn || !band || !etq) return null;
    const base = tit.textContent;
    const datos = a => {
      band.hidden = etq.hidden = !a;
      if (a) { band.src = a.querySelector(".bandera").src; etq.textContent = a.dataset.etq || ""; }
    };
    const pintar = a => {
      if (ent.value.trim()) return;
      datos(a);
      tit.textContent = a ? a.querySelector("b").textContent : base;
      btn.setAttribute("href", a ? a.getAttribute("href") : btn.dataset.ir);
    };
    ent.addEventListener("input", () => setTimeout(() => {
      const quedan = [...lista.querySelectorAll("li:not(.mx-fuera) a[data-cod]")];
      datos(ent.value.trim() && quedan.length === 1 ? quedan[0] : null);
    }, 0));
    return { pintar };
  };

  document.querySelectorAll(".grupo-panel").forEach(panel => {
    const lado = panel.querySelector(".mn-lado");
    if (!lado) return;
    const inicial = lado.querySelector(".mn-ficha[data-inicial]") || lado.querySelector(".mn-ficha");
    const molde = lado.querySelector(".mn-ficha--molde");
    const prov = lado.querySelector(".prov-filtro") ? fichaProvincia(lado) : null;
    let actual = inicial, vista = null, espera, listo = !panel.hidden;

    const mostrar = f => {
      if (!f || f === actual) return;
      actual.classList.remove("es-actual"); f.classList.add("es-actual"); actual = f;
    };
    /* la fila cuya ficha se está viendo queda marcada aunque el mouse ya no esté encima */
    const marcar = a => {
      if (vista) vista.classList.remove("es-vista");
      vista = a;
      if (a) a.classList.add("es-vista");
    };
    /* ficha genérica: se rellena con lo que trae la fila (ícono, etiqueta, título, texto y destino) */
    const rellenar = a => {
      const ico = a.querySelector(".iso");
      molde.querySelector(".mn-ficha__ico").replaceChildren(...(ico ? [ico.cloneNode(true)] : []));
      molde.querySelector(".mn-etq").textContent = a.dataset.etq || "";
      molde.querySelector(".mn-ficha__tit").textContent = a.querySelector("b").textContent;
      molde.querySelector(".mn-ficha__txt").textContent = a.dataset.txt || a.querySelector(".mn-item__txt span")?.textContent || "";
      molde.querySelector(".mn-boton").textContent = a.dataset.ver || lado.dataset.ver || "";
      molde.setAttribute("href", a.getAttribute("href"));
    };
    const ver = a => {
      if (prov) { prov.pintar(a); marcar(a); return; }
      const hecha = a.dataset.ficha && document.getElementById(a.dataset.ficha);
      if (!hecha && !molde) return;
      if (!hecha) rellenar(a);
      mostrar(hecha || molde); marcar(a);
    };
    const volver = () => {
      clearTimeout(espera); marcar(null);
      if (prov) prov.pintar(null); else mostrar(inicial);
    };

    /* con el mouse espera 90 ms, para que la ficha no parpadee al cruzar varias filas; con el teclado cambia en el acto */
    panel.addEventListener("pointerover", ev => {
      if (ev.pointerType !== "mouse") return;
      const a = ev.target.closest(".mn-item");
      if (!a || a === vista) return;
      clearTimeout(espera); espera = setTimeout(() => ver(a), 90);
    });
    panel.addEventListener("pointerout", ev => { if (ev.target.closest(".mn-item")) clearTimeout(espera); });
    panel.addEventListener("focusin", ev => {
      /* al abrir, menuBarra enfoca el primer enlace: ese foco no cuenta, se ve la ficha inicial */
      if (!listo) return;
      const a = ev.target.closest(".mn-item");
      if (a) { clearTimeout(espera); ver(a); }
    });
    /* cuando el panel se cierra (menuBarra le pone hidden) vuelve la ficha inicial */
    new MutationObserver(() => { listo = !panel.hidden; if (panel.hidden) volver(); }).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  });
})();
