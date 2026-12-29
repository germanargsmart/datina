(() => {
"use strict";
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
const marcar = a => {
if (vista) vista.classList.remove("es-vista");
vista = a;
if (a) a.classList.add("es-vista");
};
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
panel.addEventListener("pointerover", ev => {
if (ev.pointerType !== "mouse") return;
const a = ev.target.closest(".mn-item");
if (!a || a === vista) return;
clearTimeout(espera); espera = setTimeout(() => ver(a), 90);
});
panel.addEventListener("pointerout", ev => { if (ev.target.closest(".mn-item")) clearTimeout(espera); });
panel.addEventListener("focusin", ev => {
if (!listo) return;
const a = ev.target.closest(".mn-item");
if (a) { clearTimeout(espera); ver(a); }
});
new MutationObserver(() => { listo = !panel.hidden; if (panel.hidden) volver(); }).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
});
})();
