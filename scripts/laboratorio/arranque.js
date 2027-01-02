// El arranque del laboratorio de problemas (laboratorio.html). Baja los datos y, cuando llegan, pone a andar las pantallas: scripts/laboratorio_sitio.py deja
// el código de temas.js, motor.js y pantallas.js donde dice CODIGO y publica todo junto en sitio/laboratorio.js. La entrada ya viene escrita en la página
// (scripts/texto_en_html.mjs): se ve enseguida y, si los datos no llegan, queda a la vista con un aviso y un botón para probar de nuevo.
(() => {
  const lab = document.getElementById("lab");
  if (!lab) return;
  const de = (id) => document.getElementById(id);
  // D son los datos, de sitio/datos/laboratorio.json
  const correr = (D) => {
    /*CODIGO*/
  };
  // lo que se toca o se elige antes de que lleguen los datos no se pierde: se anota y se hace cuando llegan. Si no habían llegado, se piden otra vez
  let toque = "";
  const anotaToque = (e) => {
    const b = e.target.closest("[data-a],[data-p]");
    if (b) toque = b.id ? "#" + b.id : `[data-p="${b.dataset.p}"]`;
    else if (e.type === "click") return;
    de("avi").textContent = "Un momento, se están cargando los datos.";
    if (!de("fallo").hidden) pide();
  };
  const llegaron = (D) => {
    const pv = de("pv")?.value;
    for (const ev of ["click", "change"]) lab.removeEventListener(ev, anotaToque);
    de("avi").textContent = "";
    correr(D);
    const s = de("pv");
    if (pv && s && !(s.value === pv && lab.classList.contains("una"))) {
      s.value = pv;
      s.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (toque) lab.querySelector(toque)?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  };
  const faltaron = () => {
    lab.classList.remove("espera");
    de("avi").textContent = "";
    de("fallo").hidden = false;
  };
  const pide = () => {
    de("fallo").hidden = true;
    fetch(lab.dataset.datos)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(llegaron, faltaron);
  };
  for (const ev of ["click", "change"]) lab.addEventListener(ev, anotaToque);
  de("reintenta").addEventListener("click", pide);
  pide();
})();
