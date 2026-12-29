// Parte de datina.js que usa solo diagnostico.html (el Diagnóstico educativo). Plan técnico, fase 5 (24 de noviembre de 2026): 03_construir_sitio.py la publica
// en sitio/partes/diagnostico.html.js, achicada como datina.js, y solo esa página la pide, antes de datina.js. Acá solo se anota: datina.js la corre
// con parte("diagnostico.html") en el mismo lugar donde estaba este código, así que tiene a mano todo lo que datina.js definió antes y corre en el
// mismo orden que cuando era un solo archivo. Lo que se declara acá adentro queda para esta parte.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["diagnostico"] = () => {
/* ---------- diagnóstico educativo (etapa 10, octubre de 2026) ----------
   Describe posiciones y diferencias, sin recomendar (decisión 19 de la ronda de iteración). Reutiliza la tabla de cruces
   (Censo 2022) y suma la base de Aprender por sector, ámbito y departamento (aprender_diagnostico, y aparte aprender_departamentos).
   El tema y las provincias quedan en el enlace (?dx=mat&dp=22,34) y nunca cambian la provincia elegida del sitio. */
(() => {
  const selTema = document.getElementById("dx-tema");
  if (!selTema) return;
  const RD = R.diagnostico, DX = Object.fromEntries(T.aprender_diagnostico.map(f => [f.codigo_indec, f]));
  const CR = Object.fromEntries(T.cruces_provincias.map(f => [f.codigo_indec, f]));
  const P24 = PROV.map(([c]) => c), MAX = 6, MIN = RD.min;
  const r1 = x => +x.toFixed(1);   // el mismo redondeo que muestra pct(): las diferencias salen de los valores que se ven
  // Los textos, todos juntos (28 de diciembre de 2026): la edición en inglés reemplaza los mismos (scripts/en/partes/diagnostico.js). Con textosDe y no
  // solo en TXP, porque esta parte escribe la página apenas corre
  const L = textosDe("diagnostico", {
    // el nombre de una jurisdicción, por su código, y el orden de la lista para sumar una
    nom: c => NOMBRES[c],
    orden: (a, b) => a.localeCompare(b, "es"),
    pais: "Todo el país",
    // cada indicador: el nombre, cómo se nombra dentro de una oración y qué mide, después de su porcentaje
    ind: {
      mat: ["Aprender, matemática", "matemática en Aprender", "de los estudiantes de 6° grado alcanzó el nivel satisfactorio o avanzado en matemática"],
      len: ["Aprender, lengua", "lengua en Aprender", "de los estudiantes de 6° grado alcanzó el nivel satisfactorio o avanzado en lengua"],
      sob: ["Sobreedad en 6° grado", "sobreedad en 6° grado", "de los estudiantes de 6° grado tiene al menos un año más que la edad teórica, que es de 11 años"],
      esc: ["Escolarización secundaria", "escolarización secundaria", "de los adolescentes en edad de ir a la secundaria está matriculado en ese nivel (tasa neta)"],
      int: ["Internet en el hogar", "internet en el hogar", "de los hogares tiene internet"],
      com: ["Computadora en el hogar", "computadora en el hogar", "de los hogares tiene computadora, notebook o tableta"],
      adu: ["Adultos con secundario completo", "adultos con secundario completo", "de las personas de 25 años o más terminó la secundaria"],
    },
    temas: {mat: "Matemática en 6° grado", len: "Lengua en 6° grado", sob: "Sobreedad en 6° grado", esc: "Adolescentes en la secundaria",
      con: "Internet y computadora en casa", adu: "Adultos con secundario completo"},
    citas: {aprender: `Aprender ${RD.anio}, Secretaría de Educación`, anual: `Relevamiento Anual, Secretaría de Educación, ${RD.esc_hasta}`, censo: "INDEC, Censo 2022"},
    verFicha: "Ver la ficha",
    igual: v => `Igual al total del país (${v}).`,
    dif: (d, mas, v) => `${d} puntos ${mas ? "más" : "menos"} que el total del país (${v}).`,
    // la aclaración de una provincia con un dato distorsionado (datos/manual/distorsiones.json)
    aviso: (c, motivo) => `${NOMBRES[c]}: ${motivo}.`,
    // dentro de la provincia
    sector: (est, pri, q1e, q1p) => `Escuelas estatales ${est} y privadas ${pri}. En las estatales, el ${q1e} de los estudiantes pertenece al 20% del país con menor nivel socioeconómico, y en las privadas el ${q1p}.`,
    pocasPrivadas: min => `Las escuelas privadas tienen menos de ${min} estudiantes de 6° grado: no se muestra su porcentaje.`,
    ambito: (urb, rur) => `Escuelas urbanas ${urb} y rurales ${rur}.`,
    pocasRurales: min => `Las escuelas rurales tienen menos de ${min} estudiantes de 6° grado: no se muestra su porcentaje.`,
    deptos: (c, n, min, va, a, vb, b, chicos) => `Entre sus ${n} ${c === "02" ? "comunas" : c === "06" ? "partidos" : "departamentos"} con ${min} estudiantes o más, el valor va de ${va} en ${a} a ${vb} en ${b}.` +
      (chicos ? ` ${chicos === 1 ? "Otro tiene" : `Otros ${chicos} tienen`} menos estudiantes y no se ${chicos === 1 ? "muestra" : "muestran"}.` : ""),
    debajo: (n, v) => `Unos ${n} estudiantes de 6° grado quedaron por debajo del nivel básico, el ${v}.`,
    // el resumen de la provincia
    altos: xs => `Está entre las cinco provincias con valores más altos en ${lista(xs)}.`,
    bajos: xs => `Está entre las cinco con valores más bajos en ${lista(xs)}.`,
    lejos: (x, arriba) => `Su mayor distancia con el total del país, en relación con cuánto varían las provincias en cada indicador, está en ${x}, ${arriba ? "por encima" : "por debajo"}.`,
    // la tabla de cada provincia
    tabla: c => `Indicadores de educación de ${NOMBRES[c]}`,
    cab: ["Indicador", "Valor", "Puesto", "Todo el país"],
    de: (p, n) => `${p} de ${n}`,
    pieTabla: "Puesto entre las 24 jurisdicciones, ordenadas de mayor a menor valor.",
    puesto: (p, n) => `Puesto ${p} de ${n}, de mayor a menor.`,
    escDesde: (a, b, va, vb) => `Entre ${a} y ${b}, con la misma población de referencia, pasó de ${va} a ${vb}.`,
    escAlto: " Un valor cercano a 100 o mayor refleja diferencias entre la matrícula y la proyección de población.",
    dentroProv: "Dentro de la provincia",
    dentroPais: "Dentro del país",
    indicadores: "Sus indicadores de educación",
    rango: (va, a, vb, b, afuera) => `Las provincias van de ${va} en ${a} a ${vb} en ${b}` +
      (afuera.length ? `, sin contar ${lista(afuera)}, con valores de 100 o cercanos por diferencias entre la matrícula y la proyección de población` : "") + ".",
    suma: "Sumá una o más provincias arriba para ver su diagnóstico.",
    // con dos provincias o más: estudiantes y, en matemática y lengua, los que quedaron debajo del básico
    conjunto: (n, est, pc, area, deb, pcDeb) => `Las ${n} provincias elegidas reúnen unos ${est} estudiantes de 6° grado, el ${pc} del país` +
      (area === "sob" ? "" : `, y unos ${deb} de los que quedaron por debajo del nivel básico en ${area === "mat" ? "matemática" : "lengua"}, el ${pcDeb} de los de todo el país`) + ".",
    pisa: (area, arg, ocde) => `<b>Contexto del país.</b> En PISA ${R.pisa.anio}, que evalúa a estudiantes de 15 años y no tiene resultados por provincia, la Argentina obtuvo ${arg} puntos en ${area === "mat" ? "matemática" : "lectura"} y el promedio de los países de la OCDE, ${ocde}. <cite>OCDE, PISA</cite>`,
    // los límites
    limites: "Describe posiciones y diferencias. No dice qué hacer ni por qué cada provincia está donde está.",
    limitesAprender: (min, ocultos) => ["La diferencia entre escuelas estatales y privadas refleja también quiénes asisten a cada una: por eso va junto al nivel socioeconómico de sus estudiantes.",
      `Aprender mide 6° grado de primaria en ${RD.anio}: no habla de toda la trayectoria escolar.`,
      `Los grupos de menos de ${min} estudiantes no muestran porcentajes. La fuente oculta los departamentos más chicos, con unos ${ocultos} estudiantes en total, que cuentan en su provincia pero no en la lista.`],
    limitesEsc: `La escolarización se compara desde ${RD.esc_desde}, porque ese año cambió la población de referencia.`,
    limitesCenso: "El Censo 2022 es el último dato por provincia: no muestra lo que cambió después.",
    limitesAnios: hasta => `Los indicadores de la tabla son de años distintos, entre 2022 y ${hasta}.`,
    // los controles
    hasta: max => `Hasta ${max} provincias`,
    elegi: "Elegí una provincia",
    elegidas: "Provincias elegidas",
    quitar: c => `Quitar ${NOMBRES[c]}`,
    quitarTodas: "Quitar todas",
    vacio: "Sin provincias elegidas: abajo se ve todo el país.",
    // el gráfico y lo que oyen los lectores de pantalla al cambiar
    grafico: (ind, anio) => `${ind}, ${anio}. Las 24 jurisdicciones, de mayor a menor`,
    estado: (tema, cods) => `Diagnóstico de ${tema.toLowerCase()} para ${cods.length ? lista(cods.map(c => NOMBRES[c])) : "todo el país"}.`,
    refPais: v => `País ${v}`,
  });
  const IND = Object.fromEntries(Object.entries({
    mat: {v: c => DX[c]?.mat_logra, pais: DX["00"].mat_logra, anio: RD.anio, cita: L.citas.aprender, ficha: "#f-aprender", dist: "aprender_provincias.mat_logra"},
    len: {v: c => DX[c]?.len_logra, pais: DX["00"].len_logra, anio: RD.anio, cita: L.citas.aprender, ficha: "#f-aprender", dist: "aprender_provincias.len_logra"},
    sob: {v: c => DX[c]?.sobreedad, pais: DX["00"].sobreedad, anio: RD.anio, cita: L.citas.aprender},
    esc: {v: c => DX[c]?.esc_hasta, pais: DX["00"].esc_hasta, anio: RD.esc_hasta, cita: L.citas.anual, ficha: "#f-escolarizacion"},
    int: {v: c => CR[c]?.internet, pais: nv.censo.internet, anio: 2022, cita: L.citas.censo, ficha: "#f-censo"},
    com: {v: c => CR[c]?.computadora, pais: nv.censo.computadora, anio: 2022, cita: L.citas.censo, ficha: "#f-censo"},
    adu: {v: c => CR[c]?.pct_25mas_secundario_completo_o_mas, pais: RD.adultos_pais, anio: 2022, cita: L.citas.censo, ficha: "#f-adolescentes-nse"},
  }).map(([k, x]) => [k, {...x, nombre: L.ind[k][0], corto: L.ind[k][1], que: L.ind[k][2]}]));
  const TEMAS = [
    {id: "mat", ind: ["mat"], area: "mat"},
    {id: "len", ind: ["len"], area: "len"},
    {id: "sob", ind: ["sob"], area: "sob"},
    {id: "esc", ind: ["esc"]},
    {id: "con", ind: ["int", "com"]},
    {id: "adu", ind: ["adu"]},
  ].map(t => ({...t, nombre: L.temas[t.id]}));
  // puesto entre las 24 (de mayor a menor) y cuánto se separan las provincias entre sí en cada indicador (desvío estándar)
  const ST = Object.fromEntries(Object.entries(IND).map(([k, ind]) => {
    const vals = P24.map(ind.v).filter(v => v != null), m = d3.mean(vals);
    return [k, {vals, sd: Math.sqrt(d3.sum(vals, v => (v - m) ** 2) / (vals.length - 1))}];
  }));
  const puesto = (k, c) => { const v = IND[k].v(c); return v == null ? null : 1 + ST[k].vals.filter(x => x > v).length; };
  const dif = (k, c) => r1(IND[k].v(c)) - r1(IND[k].pais);
  const vsPais = (k, c) => {
    const d = dif(k, c);
    return Math.abs(d) < .05 ? L.igual(pct(IND[k].pais)) : L.dif(n1(Math.abs(d)), d > 0, pct(IND[k].pais));
  };
  const unos = x => n0(x < 1000 ? Math.round(x / 10) * 10 : Math.round(x / 100) * 100);
  const cita = k => ` <cite>${IND[k].cita}</cite>` + (IND[k].ficha ? ` <a class="enlace" href="${destinoDe(IND[k].ficha) || IND[k].ficha}">${L.verFicha}</a>` : "");
  const motivo = (k, c) => IND[k].dist && DIST[IND[k].dist]?.[NOMBRES[c]]?.motivo;
  let DEP = null, tema = "mat", sel = [];
  const q = new URLSearchParams(location.search);
  if (TEMAS.some(t => t.id === q.get("dx"))) tema = q.get("dx");
  sel = (q.get("dp") || "").split(",").filter((c, i, a) => NOMBRES[c] && a.indexOf(c) === i).slice(0, MAX);
  if (!q.has("dp") && prov && NOMBRES[prov]) sel = [prov];
  const tm = () => TEMAS.find(t => t.id === tema);

  // dentro de la provincia (Aprender): sector con su composición socioeconómica, ámbito, departamentos y cuántos quedaron debajo del básico
  function dentro(c, area) {
    const f = DX[c], col = area === "sob" ? "sobreedad" : area + "_logra", out = [];
    const v = s => f[`${col}_${s}`];
    if (v("estatal") != null && v("privado") != null)
      out.push(L.sector(pct(v("estatal")), pct(v("privado")), pct(f.nse_q1_estatal), pct(f.nse_q1_privado)));
    else if (v("estatal") != null) out.push(L.pocasPrivadas(MIN));
    if (v("urbano") != null && v("rural") != null) out.push(L.ambito(pct(v("urbano")), pct(v("rural"))));
    else if (f.n_rural > 0) out.push(L.pocasRurales(MIN));
    if (c !== "00" && area !== "sob" && DEP) {
      const deps = DEP.filter(d => d.codigo_indec === c), con = deps.filter(d => d[col] != null).sort((a, b) => b[col] - a[col]);
      const chicos = deps.length - con.length;
      if (con.length > 1) {
        const alto = con[0], bajo = con[con.length - 1];
        out.push(L.deptos(c, con.length, MIN, pct(alto[col]), alto.departamento, pct(bajo[col]), bajo.departamento, chicos));
      }
    }
    if (area !== "sob") out.push(L.debajo(unos(f[area + "_debajo_n"]), pct(f[area + "_debajo"])));
    return out;
  }
  // los valores más altos y más bajos entre las 24, y dónde se aleja más del país en relación con cuánto se separan las provincias
  function resumenProv(c) {
    const ks = Object.keys(IND).filter(k => IND[k].v(c) != null), altos = [], bajos = [];
    ks.forEach(k => { const p = puesto(k, c), n = ST[k].vals.length; if (p <= 5) altos.push(IND[k].corto); else if (p > n - 5) bajos.push(IND[k].corto); });
    const lejos = ks.map(k => ({k, z: dif(k, c) / ST[k].sd})).sort((a, b) => Math.abs(b.z) - Math.abs(a.z))[0];
    const t = [];
    if (altos.length) t.push(L.altos(altos));
    if (bajos.length) t.push(L.bajos(bajos));
    if (lejos && Math.abs(lejos.z) >= .1) t.push(L.lejos(IND[lejos.k].corto, lejos.z > 0));
    return t.join(" ");
  }
  const tabla = c => `<div class="tabla-desliza"><table class="tabla-areas dx-tabla"><caption class="solo-lector">${L.tabla(c)}</caption>` +
    `<thead><tr><th>${L.cab[0]}</th><th class="n">${L.cab[1]}</th><th class="n">${L.cab[2]}</th><th class="n">${L.cab[3]}</th></tr></thead><tbody>` +
    Object.keys(IND).filter(k => IND[k].v(c) != null).map(k => `<tr${tm().ind.includes(k) ? ' class="elegida"' : ""}><td>${IND[k].nombre}<small>${IND[k].cita}</small></td>` +
      `<td class="n" data-l="${L.cab[1]}">${pct(IND[k].v(c))}</td><td class="n" data-l="${L.cab[2]}">${L.de(puesto(k, c), ST[k].vals.length)}</td><td class="n" data-l="${L.cab[3]}">${pct(IND[k].pais)}</td></tr>`).join("") +
    `</tbody></table></div><p class="dx-pie-tabla">${L.pieTabla}</p>`;
  function tarjeta(c) {
    const t = tm(), avisos = new Set(t.ind.filter(k => motivo(k, c)).map(k => L.aviso(c, motivo(k, c), IND[k].dist)));
    let h = `<article class="dx-prov"><h3>${conBandera(c, L.nom(c))}</h3>`;
    avisos.forEach(m => { h += `<p class="dx-aviso">${m}</p>`; });
    t.ind.forEach(k => {
      h += `<p class="dx-cifra"><b>${pct(IND[k].v(c))}</b> ${IND[k].que}.</p>` +
        `<p class="dx-pos">${L.puesto(puesto(k, c), ST[k].vals.length)} ${vsPais(k, c)}${cita(k)}</p>`;
    });
    if (t.id === "esc") {
      const f = DX[c];
      h += `<p class="dx-linea">${L.escDesde(RD.esc_desde, RD.esc_hasta, pct(f.esc_desde), pct(f.esc_hasta))}${f.esc_hasta >= 99.5 ? L.escAlto : ""}</p>`;
    }
    if (t.area) h += `<h4>${L.dentroProv}</h4><ul class="dx-lista">${dentro(c, t.area).map(x => `<li>${x}</li>`).join("")}</ul>`;
    h += `<h4>${L.indicadores}</h4>${tabla(c)}<p class="dx-linea">${resumenProv(c)}</p></article>`;
    return h;
  }
  function tarjetaPais() {
    const t = tm();
    let h = `<article class="dx-prov dx-pais"><h3>${conBandera("00", L.pais)}</h3>`;
    t.ind.forEach(k => {
      const orden = P24.filter(c => IND[k].v(c) != null).sort((a, b) => IND[k].v(b) - IND[k].v(a));
      const arriba = orden.filter(c => k !== "esc" || IND[k].v(c) < 99.5), afuera = orden.filter(c => !arriba.includes(c));
      const ult = orden[orden.length - 1];
      h += `<p class="dx-cifra"><b>${pct(IND[k].pais)}</b> ${IND[k].que}.</p><p class="dx-pos">` +
        `${L.rango(pct(IND[k].v(arriba[0])), L.nom(arriba[0]), pct(IND[k].v(ult)), L.nom(ult), afuera.map(L.nom))}${cita(k)}</p>`;
    });
    if (t.area) h += `<h4>${L.dentroPais}</h4><ul class="dx-lista">${dentro("00", t.area).map(x => `<li>${x}</li>`).join("")}</ul>`;
    return h + `<p class="dx-ayuda">${L.suma}</p></article>`;
  }
  function conjunto() {
    const t = tm();
    if (sel.length < 2 || !t.area) return "";
    const n = d3.sum(sel, c => DX[c].n), tot = DX["00"].n, deb = t.area + "_debajo_n", d = t.area === "sob" ? 0 : d3.sum(sel, c => DX[c][deb]);
    return `<p class="dx-conjunto">${L.conjunto(sel.length, unos(n), pct(n / tot * 100), t.area, unos(d), pct(d / DX["00"][deb] * 100))} <cite>${L.citas.aprender}</cite></p>`;
  }
  function contexto() {
    const t = tm(), pz = R.pisa;
    if (!["mat", "len"].includes(t.id)) return "";
    return `<p class="dx-contexto">${t.id === "mat" ? L.pisa("mat", n0(pz.mat), n0(pz.ocde_mat)) : L.pisa("len", n0(pz.lec), n0(pz.ocde_lec))}</p>`;
  }
  function noDice() {
    const t = tm(), x = [L.limites];
    if (t.area) x.push(...L.limitesAprender(MIN, unos(RD.enmascarados.alumnos)));
    if (t.id === "esc") x.push(L.limitesEsc);
    if (["con", "adu"].includes(t.id)) x.push(L.limitesCenso);
    if (sel.length) x.push(L.limitesAnios(Math.max(RD.anio, RD.esc_hasta)));
    return x.map(y => `<li>${y}</li>`).join("");
  }

  const salida = document.getElementById("dx-salida"), eleg = document.getElementById("dx-elegidas"), sumar = document.getElementById("dx-sumar");
  selTema.innerHTML = TEMAS.map(t => `<option value="${t.id}">${t.nombre}</option>`).join("");
  const OPCIONES = P24.map(c => [c, L.nom(c)]).sort((a, b) => L.orden(a[1], b[1]));
  function pintarControles() {
    selTema.value = tema;
    const lleno = sel.length >= MAX;
    sumar.innerHTML = `<option value="">${lleno ? L.hasta(MAX) : L.elegi}</option>` +
      OPCIONES.map(([c, n]) => `<option value="${c}"${sel.includes(c) ? " disabled" : ""}>${n}</option>`).join("");
    sumar.disabled = lleno;
    eleg.innerHTML = sel.length
      ? `<ul class="dx-chips" aria-label="${L.elegidas}">${sel.map(c => `<li>${conBandera(c, L.nom(c))}<button type="button" class="dx-quitar" data-c="${c}" aria-label="${L.quitar(c)}">` +
          `<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 3l6 6M9 3l-6 6"/></svg></button></li>`).join("")}</ul>` +
        (sel.length > 1 ? `<button type="button" class="enlace dx-limpiar">${L.quitarTodas}</button>` : "")
      : `<p class="dx-vacio">${L.vacio}</p>`;
  }
  function pintar(cambio) {
    pintarControles();
    salida.innerHTML = conjunto() + (sel.length ? sel.map(tarjeta).join("") : tarjetaPais()) + contexto();
    document.getElementById("dx-no-dice").innerHTML = noDice();
    const k = tm().ind[0];
    document.getElementById("dx-grafico-tit").textContent = L.grafico(IND[k].nombre, IND[k].anio);
    document.getElementById("dx-estado").textContent = L.estado(tm().nombre, sel);
    if (cambio) {
      salida.animate([{opacity: 0}, {opacity: 1}], {duration: 200, easing: "cubic-bezier(.23,1,.32,1)"});
      const el = G("diagnostico");
      if (el && el.closest(".visto")) cambiarVista("diagnostico");
    }
  }
  const guardar = () => { const u = new URL(location.href); u.searchParams.set("dx", tema); u.searchParams.set("dp", sel.join(",")); history.replaceState(history.state, "", u); };
  selTema.addEventListener("change", () => { tema = selTema.value; guardar(); pintar(true); });
  sumar.addEventListener("change", () => {
    const c = sumar.value;
    if (c && !sel.includes(c) && sel.length < MAX) { sel.push(c); guardar(); pintar(true); }
    sumar.focus({preventScroll: true});
  });
  eleg.addEventListener("click", ev => {
    const b = ev.target.closest(".dx-quitar"), todas = ev.target.closest(".dx-limpiar");
    if (!b && !todas) return;
    const i = b ? sel.indexOf(b.dataset.c) : -1;
    sel = todas ? [] : sel.filter(c => c !== b.dataset.c);
    guardar(); pintar(true);
    // el foco pasa a la provincia que quedó en ese lugar, o a la lista para sumar
    const sig = eleg.querySelectorAll(".dx-quitar")[Math.min(Math.max(i, 0), sel.length - 1)];
    (todas || !sig ? sumar : sig).focus({preventScroll: true});
  });
  DIB.diagnostico = a => {
    const el = G("diagnostico"); if (!el) return;
    const k = tm().ind[0];
    barrasH(el, {anim: a, data: P24.map(c => ({codigo_indec: c, territorio: NOMBRES[c], v: IND[k].v(c)})).filter(d => d.v != null), k: "v",
      vf: pct, af: v => v + "%", ref: IND[k].pais, refLab: L.refPais(pct(IND[k].pais)), marcar: new Set(sel)});
  };
  pintar(false);
  cargarTabla("aprender_departamentos").then(t => { DEP = t; pintar(false); });
})();
};
