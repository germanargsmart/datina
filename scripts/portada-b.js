/* Datina · Portada, opción B (28 de diciembre de 2026)
   Pestañas del bloque "Explorá la Argentina por tema". La pide solo la portada, con defer. 03 la copia a sitio/portada-b.js.
   Sin JavaScript se ven los cinco temas uno debajo del otro, con todos sus enlaces. */
(function () {
  'use strict';
  document.querySelectorAll('[data-pb-temas]').forEach(function (bloque) {
    var riel = bloque.querySelector('[role="tablist"]');
    var tabs = Array.prototype.slice.call(bloque.querySelectorAll('[role="tab"]'));
    var paneles = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    if (!tabs.length) return;

    function activar(i, enfocar) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (paneles[k]) paneles[k].hidden = !on;
      });
      if (enfocar) tabs[i].focus();
    }

    // en la tableta y en el celular el riel es una fila que se desliza: la pestaña elegida queda entera a la vista
    function mostrarTab(i) {
      riel.scrollLeft += Math.min(0, tabs[i].getBoundingClientRect().left - riel.getBoundingClientRect().left - 12) +
        Math.max(0, tabs[i].getBoundingClientRect().right - riel.getBoundingClientRect().right + 12);
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activar(i, false); mostrarTab(i); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, j = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (i + 1) % n;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (i - 1 + n) % n;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); activar(j, true); mostrarTab(j); }
      });
    });

    // los menús y las migas llevan a un grupo ("./#tg-economia"): se abre su pestaña y se baja hasta el bloque
    function desdeEnlace() {
      var destino = location.hash.length > 1 && document.getElementById(location.hash.slice(1).split('?')[0]);
      var i = destino ? paneles.findIndex(function (p) { return p && p.contains(destino); }) : -1;
      if (i < 0) return;
      activar(i, false); mostrarTab(i);
      bloque.closest('section').scrollIntoView();
    }

    var angosto = matchMedia('(max-width: 1099px)');
    function orientar() { riel.setAttribute('aria-orientation', angosto.matches ? 'horizontal' : 'vertical'); }
    orientar();
    angosto.addEventListener('change', orientar);

    activar(0, false);
    bloque.classList.add('pb-listo');
    desdeEnlace();
    addEventListener('hashchange', desdeEnlace);
  });
})();
