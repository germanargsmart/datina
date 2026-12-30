/* Elecciones por mesa (pedido del autor del 4 de noviembre de 2026: "cada circuito electoral y mesa de las votaciones históricas").
   Lo copia 03_construir_sitio.py a sitio/mesas.js y lo pide solo la página mesas.html. Lee las tablas de sitio/datos/mesas/, que arma
   scripts/elecciones_mesas.py (fuentes y límites en docs/roadmap/MESAS.md):
     indice.json                  las elecciones, con su nivel (mesa o provincia)
     {eleccion}/pais.csv          una fila por provincia y lista
     {eleccion}/{provincia}.csv   una fila por mesa, con una columna por lista (se baja al elegir la provincia: la más grande pesa 1,5 MB)
     circuitos/{provincia}.csv    cada sección y circuito en cada elección, con las dos listas más votadas
   Todo se suma en el navegador. Los porcentajes de las listas son sobre los votos positivos, como en la ficha de elecciones de Política.
   La participación cuenta solo las mesas con resultado: en el escrutinio provisorio hay mesas sin cargar, con sus electores y sin votos.
   Va en un archivo aparte de datina.js porque es muy largo para que lo baje cada página. Las tablas no necesitan D3: sus barras son HTML. El mapa sí, y si D3 no llega se oculta solo.
   Los textos no llevan cifras escritas a mano: salen de las tablas. */
(() => {
  "use strict";
  // todos los textos en castellano. El inglés (sitio/en/, docs/roadmap/INGLES.md) son los mismos, con las mismas claves, en
  // scripts/en/herramientas/mesas.js. Cada frase va entera: lo que cambia (el año, la cifra ya escrita, el nombre) llega como dato, y lo que cambia la
  // forma de la frase (el cargo, el lugar, la división del mapa) llega como un código
  const CARGO_EN = {presidente: "presidente", diputados: "diputados nacionales", senadores: "senadores nacionales", gobernador: "gobernador"};
  const EN_LUGAR = {pais: " en el país", mesa: " en esta mesa", circuito: " en este circuito", seccion: " en esta sección", departamento: " en este departamento",
    comuna: " en esta comuna", circunscripcion: " en esta circunscripción", jurisdiccion: " en esta jurisdicción", "": ""};
  const FUENTE_DEPTOS = {hasta2001: "la base de Ernesto Calvo", desde2003: "PolAr, a partir del Atlas Electoral de Andy Tow"};
  const DIVISION = {circuitos: "circuito", secciones: "sección", departamentos: "departamento", jurisdicciones: "jurisdicción", circunscripciones: "circunscripción"};
  const enLista = a => a.join(", ").replace(/, ([^,]*)$/, " y $1");
  const FALTA = "faltan mesas que no se cargaron la noche de la elección, y el provisorio no cuenta el voto en el exterior ni en las cárceles";
  const ES = {
    idioma: "es-AR",
    orden: "es",
    lista: enLista,
    // los nombres de las listas, las fuerzas y las secciones quedan en castellano en los dos idiomas, salvo los que no son un nombre propio ("Otros partidos")
    nombreLista: s => s,
    nombreFuerza: s => s,
    nombreSeccion: s => s,
    cargos: {presidente: "Presidente", diputados: "Diputados nacionales", senadores: "Senadores nacionales", gobernador: "Gobernador"},
    jefe: "Jefe de Gobierno",
    sinFuente: "Votó, pero no se encontró ninguna fuente con su resultado",
    noEligio: cargo => `No eligió ${CARGO_EN[cargo]} en esta elección`,
    soloProvincia: etiqueta => `${etiqueta}, solo por provincia`,
    todoPais: "Todo el país",
    elegi: {provincia: "Elegí una provincia", seccion: "Elegí una sección", circuito: "Elegí un circuito"},
    ejemplo: "Por ejemplo, 1234",
    sinMesas: "Sin mesas en esta elección",
    sinDatos: "Sin datos",
    sinDatosEleccion: "Sin datos en esta elección",
    toda: {provincia: "Toda la provincia", seccion: "Toda la sección", circuito: "Todo el circuito"},
    circuito: c => `Circuito ${c}`,
    mesa: m => `Mesa ${m}`,
    cifras: {mesas: "Mesas", electores: "Electores", votaron: "Votaron", participacion: "Participación"},
    votos: {region: "Votos por lista", titulo: "Votos de cada lista y su porcentaje de los votos positivos", lista: "Lista", votos: "Votos", dePositivos: "de positivos"},
    otros: {
      blancos: (n, p) => `${n} en blanco (${p})`,
      nulos: (n, uno, p) => `${n} ${uno ? "nulo" : "nulos"} (${p})`,
      recurridos: (n, uno, p) => `${n} ${uno ? "recurrido, impugnado" : "recurridos, impugnados"} o de comando (${p})`,
      frase: l => `De quienes votaron: ${l.join(", ")}.`
    },
    tabla: {sinDato: "sin dato", sinResultado: "sin resultado", primera: "Lista más votada", segunda: "Segunda"},
    // la tabla de cada división: su título y el nombre de su columna
    partes: {
      jurisdiccion: ["¿Cómo votó cada jurisdicción?", "Jurisdicción"],
      seccion: ["¿Cómo votó cada sección?", "Sección"],
      departamento: ["¿Cómo votó cada departamento?", "Departamento"],
      comuna: ["¿Cómo votó cada comuna?", "Comuna"],
      circunscripcion: ["¿Cómo votó cada circunscripción?", "Circunscripción"],
      circuito: ["¿Cómo votó cada circuito?", "Circuito"],
      mesa: ["¿Cómo votó cada mesa?", "Mesa"]
    },
    historia: {
      titulo: {circuito: "¿Cómo votó este circuito en cada elección?", seccion: "¿Cómo votó esta sección en cada elección?"},
      sub: cargo => `${cargo}. La lista más votada y la segunda de cada elección, con su porcentaje de los votos positivos. Las listas cambian de nombre y de alianzas entre una elección y otra.`,
      eleccion: "Elección",
      noFigura: "No figura con este código en esa elección",
      falla: {circuito: "No se pudo bajar la historia de este circuito. Los resultados de esta elección están completos. Al elegir otro lugar se vuelve a intentar.",
        seccion: "No se pudo bajar la historia de esta sección. Los resultados de esta elección están completos. Al elegir otro lugar se vuelve a intentar."}
    },
    // qué parte del definitivo reúnen las mesas. prov: el nombre, o vacío si es todo el país
    cobertura: (prov, p) => `${prov ? `En ${prov}, las` : "En todo el país, las"} mesas del escrutinio provisorio reúnen ${p} de los votos positivos del definitivo: ${FALTA}.`,
    sub: (cargo, etiqueta, fecha, recuento) => `${cargo}, ${etiqueta}.${fecha ? ` Se votó el ${fecha}.` : ""}${recuento ? ` Escrutinio ${recuento}.` : ""}`,
    frases: {
      masVotada: (donde, a, pa, b, pb) => `La lista más votada${EN_LUGAR[donde]} fue ${a}, con ${pa} de los votos positivos, y la segunda, ${b}, con ${pb}.`,
      sinTotal: cargo => `Cada jurisdicción vota sus propias listas de ${CARGO_EN[cargo]}, así que no hay un total de listas para el país. Elegí una provincia para ver las suyas.`
    },
    notas: {
      sinDefinitivo: "No se pudo bajar el escrutinio definitivo: se muestra la suma de las mesas del provisorio.",
      defAparte: "Escrutinio definitivo de cada jurisdicción. En esta elección no incluye el voto en el exterior ni en las cárceles: va aparte, más abajo.",
      defCon: "Escrutinio definitivo de cada jurisdicción, con el voto de sus electores en el exterior y en las cárceles.",
      totalAparte: "El total del país suma los escrutinios definitivos de las jurisdicciones. El voto en el exterior y en las cárceles, que la Cámara Nacional Electoral publicó aparte, no está sumado: va más abajo.",
      totalCon: "El total de cada jurisdicción incluye el voto de sus electores en el exterior y en las cárceles.",
      fuente: f => `Estos votos salen de ${f}. No hay un escrutinio oficial publicado como datos.`,
      // uno: un solo departamento elegido
      deptos: (uno, base) => `${uno ? "Este resultado no es" : "Los departamentos no son"} el escrutinio definitivo: ${uno ? "sale" : "salen"} de ${FUENTE_DEPTOS[base]}, y ${uno ? "puede" : "pueden"} no sumar exacto el total de la jurisdicción.`,
      mesaPorMesa: rec => `Escrutinio ${rec} mesa por mesa.`,
      // p: qué parte del definitivo de prov reúnen las mesas, o vacío si no se sabe
      provisorio: (p, prov) => `Escrutinio provisorio, el único publicado mesa por mesa.${p ? ` Las mesas reúnen ${p} de los votos positivos del definitivo de ${prov}: ${FALTA}.` : ""}`,
      masVotos: "Esta mesa registra más votos que electores. Puede ser un error de carga del telegrama, que el escrutinio definitivo corrige.",
      mesaSin: rec => `Esta mesa figura sin resultado en el escrutinio ${rec}.`,
      mesasSin: (n, total, rec) => `${n} de ${total} mesas figuran sin resultado en el escrutinio ${rec}: la participación no las cuenta.`,
      nivel: "Para esta elección no hay datos que se puedan publicar por debajo de la jurisdicción.",
      fuenteDe: (f, noOficial) => `${noOficial ? "No hay un escrutinio oficial publicado en línea. " : ""}Fuente: ${f}.`,
      noOficial: l => `De ${enLista(l)} no hay un escrutinio oficial publicado en línea: ${l.length === 1 ? "su resultado sale" : "sus resultados salen"} de otra fuente, que se nombra al elegir${l.length === 1 ? "la" : " cada una"}.`,
      sinFuente: (l, anio) => `${enLista(l)} también ${l.length === 1 ? "votó" : "votaron"} en ${anio}, pero no se encontró ninguna fuente con su resultado.`
    },
    bajar: {
      definitivo: "Descargar el escrutinio definitivo por jurisdicción (CSV)",
      jurisdicciones: "Descargar tabla por jurisdicción (CSV)",
      mesas: prov => `Descargar las mesas de ${prov} (CSV)`,
      departamentos: prov => `Descargar los departamentos de ${prov} (CSV)`
    },
    resultados: lugar => `Resultados de ${lugar}.`,
    exterior: {
      titulo: "¿Cómo se votó en el exterior y en las cárceles?",
      aparte: 'La Cámara Nacional Electoral publicó aparte el voto de los argentinos que viven en el exterior y el de las personas privadas de libertad, en dos planillas que titula "consulta provisoria de totales". No están sumados en el total del país de arriba: las actas de las jurisdicciones dicen que no los incluyen.',
      afuera: "Argentinos que viven en el exterior",
      carceles: "Personas privadas de libertad",
      sumado: "En esta elección la Cámara Nacional Electoral no publica aparte el voto en el exterior ni el de las personas privadas de libertad: va sumado en el escrutinio definitivo de cada jurisdicción, que es el total de arriba. Las mesas del provisorio no lo cuentan.",
      sinDefinitivo: "El escrutinio provisorio no cuenta el voto en el exterior ni el de las personas privadas de libertad, y el definitivo de esta elección no está publicado como datos.",
      cuantos: "¿Cuántos argentinos pueden votar en cada país?",
      padron: anio => `Padrón de ${anio} de la Cámara Nacional Electoral: cada mesa del exterior, con su país, su consulado y la jurisdicción por la que vota cada elector. Los votos de cada país no se publican: la Cámara suma todo el exterior de una jurisdicción en una sola mesa.`,
      pais: "País",
      cargando: "Cargando el padrón",
      soloPara: anio => `El padrón del exterior país por país está publicado solo para ${anio || "una elección"}.`,
      otras: n => `Otras ${n} jurisdicciones`,
      // mesas y reps: cuántas, ya escritas. cons: sus nombres
      frase: (pais, n, p, total, mesas, reps, cons) => `En ${pais} pueden votar ${n} argentinos (${p} de los ${total} del exterior), en ${mesas} ${mesas === "1" ? "mesa" : "mesas"} de ${cons.length === 1 ? "una representación" : `${reps} representaciones`}: ${enLista(cons)}. Votan por la jurisdicción de su último domicilio en el país.`,
      region: pais => `Electores de ${pais} por jurisdicción`,
      caption: pais => `Electores de ${pais} según la jurisdicción por la que votan`,
      cols: ["Vota por", "Electores"],
      falla: "No se pudo bajar el padrón del exterior. Los resultados de esta elección están completos."
    },
    // el cuadro del mapa
    tip: {
      sinDepartamento: "Sin datos de este departamento en esta elección",
      territorio: "Territorio nacional: no elegía presidente ni diputados",
      sinDato: "Sin dato de este lugar en esta elección",
      zona: "Zona sin circuito en la cartografía",
      zonaPropia: "Zona sin circuito propio",
      sinMesas: "Sin mesas en esta elección",
      sinVotosSeccion: "Sin votos en esta elección, en toda la sección",
      sinCargarSeccion: "Sin votos cargados en el escrutinio provisorio, en toda la sección. El definitivo de la jurisdicción sí los cuenta",
      sinPropias: "Sin mesas propias: quien vive acá vota en otro circuito. Se pinta, rayado, con el resultado de toda la sección:",
      sinDepartamentoDe: prov => `${prov}, sin dato por departamento`,
      circuitos: (l, mas) => `Circuitos ${l.join(", ")}${mas ? " y otros" : ""}`,
      sinVotos: "Sin votos en esta elección",
      sinCargar: "Sin votos cargados en el escrutinio provisorio: se pinta, rayado, con el resultado de toda la sección",
      valor: (nombre, p) => `${nombre}: ${p}`,
      participacion: p => `Participación: ${p}`
    },
    leyenda: {
      gana: noche => `En cuántos lugares fue la más votada. El tono más ${noche ? "claro" : "oscuro"} es un porcentaje más alto de los votos positivos.`,
      desde: c => `menos de ${c}%`,
      hasta: c => `${c}% o más`,
      resto: (n, lugares) => `Otras ${n} fuerzas ganan en ${lugares} lugares.`,
      menos: c => `Menos de ${c}%`,
      entre: (a, b) => `${a} a ${b}%`,
      partCircuito: "Participación: votantes por cada 100 electores de las mesas con resultado",
      part: "Participación: votantes por cada 100 electores",
      fuerza: f => `${f}: porcentaje de los votos positivos`,
      rayas: "Sin mesas propias: el resultado de toda su sección",
      // el gris: por qué un lugar queda sin color
      gris: {territorio: "Sin dato, o territorio nacional que no votaba", sinDato: "Sin dato en esta elección", senadores: "No eligió senadores en esta elección",
        sinMesas: "Sin mesas en esta elección", sinCargar: "Sin mesas o sin votos cargados en el provisorio"}
    },
    mapa: {
      titulo: {gana: clase => `¿Quién ganó en cada ${DIVISION[clase]}?`, part: clase => `¿Cuánta gente votó en cada ${DIVISION[clase]}?`, fuerza: () => "¿Dónde sacó más votos cada fuerza?"},
      sub: (cargo, etiqueta, recuento, lugar) => `${cargo}, ${etiqueta}${recuento ? `, escrutinio ${recuento} mesa por mesa` : ""}. ${lugar}. Tocá un lugar para ver sus resultados.`,
      nombre: (donde, frase) => `Mapa de ${donde}. ${frase} Los mismos resultados están en las tablas de abajo.`,
      // dónde: lo que sigue a "En" y a "Mapa de"
      estaSeccion: "esta sección",
      conDatos: n => `las ${n} jurisdicciones con datos`,
      todoPais: "todo el país",
      ganaUna: (donde, lista, p) => `En ${donde}, la lista más votada fue ${lista}, con ${p} de los votos positivos.`,
      gana: (donde, a, na, total, clase, b, nb) => `En ${donde}, ${a} fue la más votada en ${na} de ${total} ${clase}${b ? `, y ${b} en ${nb}.` : "."}`,
      part: (donde, clase, mediana, min, max) => `En ${donde}, la mitad de ${["secciones", "jurisdicciones", "circunscripciones"].includes(clase) ? "las" : "los"} ${clase} tuvo una participación de ${mediana} o más. La más baja fue de ${min} y la más alta, de ${max}.`,
      partUna: (donde, p) => `En ${donde}, la participación fue de ${p}.`,
      sinPart: "Esta elección no trae los electores de cada lugar: el mapa de participación queda sin color.",
      fuerza: (donde, f, p) => `En ${donde}, ${f} reunió ${p} de los votos positivos.`,
      hastaSeccion: l => `En ${enLista(l)}, en esta elección el mapa llega hasta la sección: los códigos de entonces no coinciden con la cartografía de los circuitos.`,
      hastaDepto: l => `En ${enLista(l)} el mapa llega hasta el departamento, con la cartografía del Instituto Geográfico Nacional: la Cámara Nacional Electoral no permite bajar la de sus circuitos. Las tablas sí llegan a cada circuito y a cada mesa.`,
      sinCircuito: (prov, p) => `En ${prov}, ${p} de quienes votaron no tiene su circuito en el mapa.`,
      fuente: f => `Los votos salen de ${f}. No hay un escrutinio oficial publicado como datos.`,
      deptos: base => `Los departamentos salen de ${FUENTE_DEPTOS[base]}, no del escrutinio definitivo.`,
      reune: (n, p) => `Hay datos de ${n} jurisdicciones, que reúnen ${p} de los votos que publica el resultado nacional de esa elección.`,
      pasa: p => `Estos datos suman ${p} de los votos que publica el resultado nacional de esa elección: las dos fuentes no coinciden exacto.`,
      suma: (prov, p) => `En ${prov}, esta base suma ${p} de los votos positivos del definitivo.`,
      // prov: su nombre si es una sola
      lejos: (n, prov) => `En ${n === 1 ? prov : `${n} jurisdicciones`}, esta base no suma lo mismo que el definitivo: la diferencia pasa de 3%.`,
      enteras: l => `En ${enLista(l)} no hay resultados por departamento en esta elección: se pinta la jurisdicción entera.`,
      caba: "CABA se pinta entera: sus datos son por circunscripción y esos límites no están publicados.",
      verToda: prov => `Ver toda ${prov}`,
      verPais: "Ver todo el país"
    },
    avisos: {
      sinFuente: (prov, cargo, anio) => `${prov} eligió ${CARGO_EN[cargo]} en ${anio}, pero no se encontró ninguna fuente con su resultado: se muestra todo el país.`,
      motivo: (prov, motivo) => `${prov}: ${motivo.charAt(0).toLowerCase()}${motivo.slice(1)}. Se muestra todo el país.`,
      noVoto: (prov, cargo, anio) => `${prov} no eligió ${CARGO_EN[cargo]} en ${anio}: se muestra todo el país.`,
      mesa: m => `La mesa ${m} no existe en ese circuito en esta elección: se muestra el circuito. Los números de mesa cambian en cada elección.`,
      circuito: c => `El circuito ${c} no figura con ese código en esta elección: se muestra la sección.`,
      seccion: "Esa sección no figura en esta elección: se muestra la provincia."
    },
    buscar: {
      nada: (m, prov) => `No hay una mesa ${m} en ${prov} en esta elección.`,
      falla: "No se pudo bajar la tabla de esta provincia. Volvé a intentar."
    },
    cargando: "Cargando los resultados.",
    fallas: {
      resultados: "No se pudieron cargar los resultados.",
      tabla: "No se pudo bajar la tabla de esta elección. Puede ser un problema de conexión.",
      herramienta: "No se pudo cargar la herramienta.",
      indice: "No se pudo cargar la lista de elecciones. Puede ser un problema de conexión.",
      volver: "Volver a intentar"
    }
  };
  // dato() da el inglés de un texto que viene en los datos (una nota, una fuente, una provincia, un país) y RAIZ, el camino hasta datos/. Lo que decide
  // algo adentro (los códigos, startsWith) sigue mirando el castellano. Sin sus textos en inglés, H queda vacío y sale el aviso
  const H = document.documentElement.lang === "en" ? window.DATINA_HERR?.usar("mesas", ES) : {TX: ES, dato: s => s, RAIZ: ""};
  const raiz = document.getElementById("ms");
  if (!raiz) return;
  const $ = id => document.getElementById(id);
  if (!H) { raiz.removeAttribute("aria-busy"); raiz.hidden = true; $("ms-falla").hidden = false; return; }
  const {TX, dato, RAIZ} = H;
  const BASE = RAIZ + "datos/mesas/";
  // Cloudflare guarda los encabezados de la primera vez que sirve un archivo y, si el archivo no cambió, no los actualiza al revalidarlo. Las tablas pedidas antes de
  // que se sirvieran como texto seguían llegando sin comprimir: con otra dirección se piden de nuevo. Subir este número hace lo mismo si vuelve a pasar.
  // Es 5 y no 2 porque del 1 al 4 se pidieron a mano mientras se publicaba y quedaron guardadas igual: una versión nueva no se prueba antes de publicarla
  const VERSION_TABLAS = "5";
  // en CABA el cargo es jefe de Gobierno (scripts/elecciones_jurisdiccion.py, pedido del autor del 7 de noviembre de 2026)
  const cargoNombre = (el, p) => el.cargo === "gobernador" && p === "02" ? TX.jefe : TX.cargos[el.cargo];
  // las elecciones por mesa, y en las de gobernador (elecciones_jurisdiccion.py) las jurisdicciones con su escrutinio mesa por mesa: mesas_en dice cuáles
  // y si es el definitivo o el provisorio. Ahí las secciones son los departamentos (o las comunas) y el mapa sigue por departamento
  const porMesa = (el, p) => el.nivel === "mesa" || !!el.mesas_en?.[p];
  // lo que se dice de una jurisdicción que no está en una elección. Las de elecciones_jurisdiccion.py traen su texto: que votó sin un escrutinio oficial
  // publicado en línea, o por qué no está. Las demás no eligieron ese cargo ese año (los senadores se renuevan por tercios)
  function sinDato(el, p) {
    if (el.sin_fuente?.includes(p)) return TX.sinFuente;
    // antes de 1983: los territorios nacionales y la Capital, que no elegían gobernador (elecciones_jurisdiccion.py, por_que_no)
    if (el.fuera_j?.[p]) return dato(el.fuera_j[p]);
    return el.fuera ? dato(el.fuera) : TX.noEligio(el.cargo);
  }
  const n0 = v => Number(v).toLocaleString(TX.idioma);
  // el mismo redondeo que el resto del sitio: un decimal, mitad hacia arriba
  // sin ",0" si es redondo: "10%", no "10,0%" (pedido del autor del 2 de diciembre de 2026)
  const pct = v => (Math.round(v * 10 + 1e-9) / 10).toLocaleString(TX.idioma, {minimumFractionDigits: 0, maximumFractionDigits: 1}) + "%";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const natural = (a, b) => String(a).localeCompare(String(b), TX.orden, {numeric: true, sensitivity: "base"});
  const ent = t => { const v = t === "" || t == null ? null : +t; return Number.isFinite(v) ? v : null; };

  const FALLO_HISTORIA = Symbol("la historia no llegó");
  let IDX = null, turno = 0;
  const estado = {e: "", p: "", s: "", c: "", m: "", ext: ""};
  const pedidas = new Map();

  /* ---------- las tablas ---------- */
  // un CSV a filas. Las listas pueden llevar comas en el nombre, entre comillas
  function filasCSV(t) {
    const filas = [];
    let fila = [], celda = "", comillas = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (comillas) {
        if (c === '"') { if (t[i + 1] === '"') { celda += '"'; i++; } else comillas = false; }
        else celda += c;
      } else if (c === '"') comillas = true;
      else if (c === ",") { fila.push(celda); celda = ""; }
      else if (c === "\n") { fila.push(celda); filas.push(fila); fila = []; celda = ""; }
      else if (c !== "\r") celda += c;
    }
    if (celda !== "" || fila.length) { fila.push(celda); filas.push(fila); }
    return filas;
  }
  // una tabla cortada o con otra forma es una falla, no una tabla más corta: el aviso es el mismo que si no llega
  const bajar = ruta => {
    if (pedidas.has(ruta)) return pedidas.get(ruta);
    const p = fetch(`${BASE}${ruta}?v=${VERSION_TABLAS}`).then(r => { if (!r.ok) throw new Error(`${ruta}: ${r.status}`); return r.text(); }).then(t => {
      if (!t.endsWith("\n")) throw new Error(`${ruta}: la tabla llegó cortada`);
      const f = filasCSV(t);
      if (f.length < 2 || f.some(x => x.length !== f[0].length)) throw new Error(`${ruta}: la tabla no tiene la forma esperada`);
      return f;
    });
    pedidas.set(ruta, p);
    p.catch(() => pedidas.delete(ruta));   // volver a intentar pide de nuevo
    return p;
  };
  const col = (cab, n) => cab.indexOf(n);

  // pais.csv: la suma de las mesas de cada jurisdicción. definitivo.csv (elecciones_definitivo.py): el escrutinio definitivo de cada jurisdicción, sin mesas. Ahí "EX" es el voto
  // en el exterior y "PL" el de las personas privadas de libertad, cuando la Cámara Nacional Electoral los publica aparte
  async function tablaPais(id, archivo = "pais.csv") {
    const f = await bajar(`${id}/${archivo}`), c = f[0];
    const i = {cod: col(c, "codigo_indec"), lista: col(c, "lista"), votos: col(c, "votos"), mesas: col(c, "mesas"), el: col(c, "electores"),
      vot: col(c, "votantes"), bl: col(c, "blancos"), nu: col(c, "nulos"), re: col(c, "recurridos_impugnados")};
    if (i.cod < 0 || i.lista < 0 || i.votos < 0) throw new Error(`${id}/${archivo}: faltan columnas`);
    const pv = {};
    for (const r of f.slice(1)) {
      const p = pv[r[i.cod]] ||= {cod: r[i.cod], listas: [], mesas: ent(r[i.mesas]), electores: ent(r[i.el]), votantes: ent(r[i.vot]),
        blancos: ent(r[i.bl]), nulos: ent(r[i.nu]), recurridos: ent(r[i.re])};
      p.listas.push([r[i.lista], +r[i.votos]]);
    }
    return pv;
  }
  const FIJAS = 8;   // seccion_id, seccion, circuito, mesa, electores, blancos, nulos, recurridos_impugnados
  async function tablaProvincia(id, cod) {
    const f = await bajar(`${id}/${cod}.csv`), c = f[0];
    if (c[0] !== "seccion_id" || c[3] !== "mesa" || c[7] !== "recurridos_impugnados") throw new Error(`${id}/${cod}.csv: faltan columnas`);
    const listas = c.slice(FIJAS);
    const filas = f.slice(1).map(r => ({s: r[0], sn: r[1], c: r[2], m: r[3], e: +r[4], b: +r[5], n: +r[6], r: +r[7], v: r.slice(FIJAS).map(Number)}));
    return {listas, filas};
  }
  async function tablaHistoria(cod) {
    const f = await bajar(`circuitos/${cod}.csv`), c = f[0];
    const i = Object.fromEntries(c.map((n, k) => [n, k]));
    if (!("eleccion" in i) || !("votos_primera" in i)) throw new Error(`circuitos/${cod}.csv: faltan columnas`);
    const m = new Map();
    for (const r of f.slice(1)) {
      const k = `${r[i.seccion_id]}|${r[i.circuito]}`;
      if (!m.has(k)) m.set(k, new Map());
      m.get(k).set(r[i.eleccion], {mesas: +r[i.mesas], electores: +r[i.electores], votantes: +r[i.votantes], positivos: +r[i.positivos],
        primera: r[i.primera], vp: +r[i.votos_primera], segunda: r[i.segunda], vs: +r[i.votos_segunda]});
    }
    return m;
  }

  /* ---------- las cuentas ---------- */
  // suma mesas: la participación cuenta solo las que tienen resultado
  function sumar(filas, n) {
    const t = {mesas: filas.length, sinVotos: 0, electores: 0, votantes: 0, positivos: 0, blancos: 0, nulos: 0, recurridos: 0, v: new Array(n).fill(0)};
    for (const f of filas) {
      let pos = 0;
      for (let i = 0; i < n; i++) { t.v[i] += f.v[i]; pos += f.v[i]; }
      const vot = pos + f.b + f.n + f.r;
      if (vot > 0) t.electores += f.e; else t.sinVotos++;
      t.votantes += vot; t.positivos += pos; t.blancos += f.b; t.nulos += f.n; t.recurridos += f.r;
    }
    return t;
  }
  const dos = (nombres, votos) => votos.map((v, i) => [nombres[i], v]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  const participacion = t => t.electores > 0 && t.votantes != null ? t.votantes / t.electores * 100 : null;
  const elec = () => IDX.elecciones.find(e => e.id === estado.e);
  const provNombre = cod => dato(IDX.provincias[cod]);

  /* ---------- los controles ---------- */
  const opciones = (sel, lista, valor) => {
    sel.innerHTML = lista.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("");
    sel.value = valor;
  };
  const etiquetaEl = e => e.nivel === "provincia" && e.cargo !== "gobernador" ? TX.soloProvincia(dato(e.etiqueta)) : dato(e.etiqueta);
  function pintarControles(el, D) {
    opciones($("ms-cargo"), Object.entries(TX.cargos), el.cargo);
    const mismas = IDX.elecciones.filter(e => e.cargo === el.cargo).sort((a, b) => b.anio - a.anio || (a.vuelta === "segunda" ? -1 : 1));
    opciones($("ms-eleccion"), mismas.map(e => [e.id, etiquetaEl(e)]), el.id);
    const orden = el.provincias.slice().sort((a, b) => provNombre(a).localeCompare(provNombre(b), TX.orden));
    opciones($("ms-prov"), [["", TX.todoPais], ...orden.map(c => [c, provNombre(c)])], estado.p);
    const secc = $("ms-sec"), circ = $("ms-cir"), mesa = $("ms-mesa"), num = $("ms-num");
    const apagar = (sel, texto) => { opciones(sel, [["", texto]], ""); sel.disabled = true; };
    const conMesas = !!D && porMesa(el, estado.p);
    num.disabled = !conMesas;
    $("ms-num-ir").disabled = !conMesas;
    num.placeholder = conMesas ? TX.ejemplo : el.nivel === "mesa" || (el.mesas_en && !estado.p) ? TX.elegi.provincia : TX.sinMesas;
    if (!D) {
      const t = el.nivel === "mesa" ? TX.elegi.provincia : TX.sinDatos;
      apagar(secc, t); apagar(circ, t); apagar(mesa, t);
      return;
    }
    const nombres = new Map();
    for (const f of D.filas) if (!nombres.has(f.s)) nombres.set(f.s, TX.nombreSeccion(f.sn));
    secc.disabled = false;
    opciones(secc, [["", TX.toda.provincia], ...[...nombres].sort((a, b) => a[1].localeCompare(b[1], TX.orden, {numeric: true}))], estado.s);
    if (!conMesas) { apagar(circ, TX.sinDatosEleccion); apagar(mesa, TX.sinDatosEleccion); return; }
    if (!estado.s) { apagar(circ, TX.elegi.seccion); apagar(mesa, TX.elegi.seccion); return; }
    const deSec = D.filas.filter(f => f.s === estado.s);
    circ.disabled = false;
    opciones(circ, [["", TX.toda.seccion], ...[...new Set(deSec.map(f => f.c))].sort(natural).map(c => [c, TX.circuito(c)])], estado.c);
    if (!estado.c) { apagar(mesa, TX.elegi.circuito); return; }
    mesa.disabled = false;
    opciones(mesa, [["", TX.toda.circuito], ...deSec.filter(f => f.c === estado.c).map(f => f.m).sort(natural).map(m => [m, TX.mesa(m)])], estado.m);
  }

  /* ---------- lo que se ve ---------- */
  function cifras(t, conMesas) {
    const p = participacion(t), items = [];
    if (conMesas && t.mesas != null) items.push([TX.cifras.mesas, n0(t.mesas)]);
    if (t.electores) items.push([TX.cifras.electores, n0(t.electores)]);
    if (t.votantes != null) items.push([TX.cifras.votaron, n0(t.votantes)]);
    if (p != null) items.push([TX.cifras.participacion, pct(p)]);
    return items.length ? `<dl class="ms-cifras">${items.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>` : "";
  }
  function tablaListas(listas, positivos) {
    if (!listas.length) return "";
    const filas = listas.map(([n, v]) => {
      const p = v / positivos * 100;
      return `<tr><td class="ms-lista"><span>${esc(TX.nombreLista(n))}</span><span class="ms-barra" style="--v:${p.toFixed(2)}%" aria-hidden="true"></span></td>` +
        `<td class="n">${n0(v)}</td><td class="n">${pct(p)}</td></tr>`;
    }).join("");
    return `<div class="tabla-desliza ms-tabla-listas" tabindex="0" role="region" aria-label="${esc(TX.votos.region)}"><table class="tabla-areas">` +
      `<caption class="solo-lector">${esc(TX.votos.titulo)}</caption>` +
      `<thead><tr><th scope="col">${TX.votos.lista}</th><th scope="col" class="n">${TX.votos.votos}</th><th scope="col" class="n">%<span class="ms-ancho"> ${TX.votos.dePositivos}</span></th></tr></thead><tbody>${filas}</tbody></table></div>`;
  }
  // lo que no va a ninguna lista, en una línea
  function otrosVotos(t) {
    if (t.votantes == null || !t.votantes) return "";
    const partes = [];
    // en el gobernador, un cero de blancos es casi siempre que la fuente no los da o los suma a los nulos (la nota lo dice): no se muestra
    if (t.blancos != null && !(t.blancos === 0 && elec().origen)) partes.push(TX.otros.blancos(n0(t.blancos), pct(t.blancos / t.votantes * 100)));
    // en singular cuando hay uno solo, como en muchas mesas
    if (t.nulos != null) partes.push(TX.otros.nulos(n0(t.nulos), t.nulos === 1, pct(t.nulos / t.votantes * 100)));
    if (t.recurridos) partes.push(TX.otros.recurridos(n0(t.recurridos), t.recurridos === 1, pct(t.recurridos / t.votantes * 100)));
    return partes.length ? `<p class="ms-otros">${TX.otros.frase(partes)}</p>` : "";
  }
  const celdaLista = (nombre, votos, base) => nombre ? `<span class="ms-c-nom">${esc(TX.nombreLista(nombre))}</span> <span class="ms-c-pct">${pct(votos / base * 100)}</span>` : "";

  // la tabla del nivel de abajo: cada fila lleva a su lugar
  function tablaPartes(division, filas, verMesas, nota = "") {
    const [titulo, nombreCol] = TX.partes[division];
    if (!filas.length) return "";
    const cuerpo = filas.map(f => {
      const orden = dos(f.nombres, f.votos);
      const [a, b] = [orden[0], orden[1]];
      const base = orden.reduce((s, x) => s + x[1], 0);
      const p = f.part;
      return `<tr><th scope="row"><button type="button" class="enlace ms-ir" data-${f.clave}="${esc(f.valor)}">${esc(f.nombre)}</button></th>` +
        (verMesas ? `<td class="n ms-ancho">${f.mesas == null ? "" : n0(f.mesas)}</td>` : `<td class="n ms-ancho">${f.electores == null ? TX.tabla.sinDato : n0(f.electores)}</td>`) +
        `<td class="n">${p == null ? TX.tabla.sinDato : pct(p)}</td>` +
        `<td>${a ? celdaLista(a[0], a[1], base) : TX.tabla.sinResultado}</td><td>${b ? celdaLista(b[0], b[1], base) : ""}</td></tr>`;
    }).join("");
    return `<section class="ms-bloque" aria-labelledby="ms-partes-tit"><h2 class="ms-sub-tit" id="ms-partes-tit">${esc(titulo)}</h2>` + (nota ? `<p class="ms-sub">${esc(nota)}</p>` : "") +
      `<div class="tabla-desliza ms-tabla-partes" tabindex="0" role="region" aria-labelledby="ms-partes-tit"><table class="tabla-areas">` +
      `<thead><tr><th scope="col">${esc(nombreCol)}</th><th scope="col" class="n ms-ancho">${verMesas ? TX.cifras.mesas : TX.cifras.electores}</th><th scope="col" class="n">${TX.cifras.participacion}</th>` +
      `<th scope="col">${TX.tabla.primera}</th><th scope="col">${TX.tabla.segunda}</th></tr></thead><tbody>${cuerpo}</tbody></table></div></section>`;
  }

  function tablaHistorial(el, mapa, nivel) {
    if (!mapa) return "";
    const lista = IDX.elecciones.filter(e => e.nivel === "mesa" && e.cargo === el.cargo && e.provincias.includes(estado.p))
      .sort((a, b) => b.anio - a.anio || (a.vuelta === "segunda" ? -1 : 1));
    if (lista.length < 2) return "";
    const filas = lista.map(e => {
      const h = mapa.get(e.id), yo = e.id === el.id ? ' class="elegida"' : "";
      const boton = `<button type="button" class="enlace ms-ir-el" data-e="${e.id}">${esc(dato(e.etiqueta))}</button>`;
      if (!h) return `<tr${yo}><th scope="row">${boton}</th><td colspan="3" class="ms-sin">${esc(TX.historia.noFigura)}</td></tr>`;
      return `<tr${yo}><th scope="row">${boton}</th><td class="n">${h.electores > 0 ? pct(h.votantes / h.electores * 100) : TX.tabla.sinDato}</td>` +
        `<td>${h.primera ? celdaLista(h.primera, h.vp, h.positivos) : TX.tabla.sinResultado}</td><td>${h.segunda ? celdaLista(h.segunda, h.vs, h.positivos) : ""}</td></tr>`;
    }).join("");
    return `<section class="ms-bloque" aria-labelledby="ms-hist-tit"><h2 class="ms-sub-tit" id="ms-hist-tit">${esc(TX.historia.titulo[nivel])}</h2>` +
      `<p class="ms-sub">${esc(TX.historia.sub(TX.cargos[el.cargo]))}</p>` +
      `<div class="tabla-desliza ms-tabla-partes" tabindex="0" role="region" aria-labelledby="ms-hist-tit"><table class="tabla-areas">` +
      `<thead><tr><th scope="col">${TX.historia.eleccion}</th><th scope="col" class="n">${TX.cifras.participacion}</th><th scope="col">${TX.tabla.primera}</th><th scope="col">${TX.tabla.segunda}</th></tr></thead>` +
      `<tbody>${filas}</tbody></table></div></section>`;
  }

  function lugar(el, D) {
    const partes = [];
    if (estado.m) partes.push(TX.mesa(estado.m));
    if (estado.c) partes.push(TX.circuito(estado.c));
    if (estado.s && D) partes.push(TX.nombreSeccion(D.filas.find(f => f.s === estado.s).sn));
    if (estado.p) partes.push(provNombre(estado.p));
    return partes.length ? partes.join(", ") : TX.todoPais;
  }

  // qué parte del escrutinio definitivo reúne este conteo (elecciones_mesas.py la mide donde el definitivo está publicado como datos). Por debajo de 97% se avisa:
  // en Formosa, la general de 2015 reúne cuatro de cada cinco votos, porque faltan mesas que no llegaron a cargarse
  const COBERTURA_AVISO = 97;
  function avisoCobertura(el) {
    const c = estado.p ? el.cobertura?.[estado.p] : el.cobertura_pais;
    if (c == null || c >= COBERTURA_AVISO) return "";
    return TX.cobertura(estado.p ? provNombre(estado.p) : "", pct(c));
  }

  // P: la suma de las mesas por jurisdicción. DEF: el escrutinio definitivo por jurisdicción, si está publicado (pedido del autor del 5 de noviembre de 2026). El país y cada
  // jurisdicción muestran el definitivo, y las secciones, los circuitos y las mesas, el provisorio: es lo único que se publica mesa por mesa
  function pintar(el, P, D, H, aviso, DEF) {
    const usaDef = !!DEF && !estado.s;
    const T = usaDef ? DEF : P;
    // las elecciones sin escrutinio oficial en línea, publicadas con su fuente real (decisión del autor del 9 de noviembre de 2026), dicen su propio recuento,
    // o ninguno si la fuente no lo dice
    const recuento = el.nivel === "mesa" ? (usaDef ? "definitivo" : "provisorio") : el.mesas_en?.[estado.p] && estado.s ? el.mesas_en[estado.p]
      : estado.p && el.recuentos && estado.p in el.recuentos ? el.recuentos[estado.p] : el.recuento;
    const fecha = estado.p ? el.fechas?.[estado.p] : null;
    const sub = TX.sub(cargoNombre(el, estado.p), dato(el.etiqueta), fecha ? dato(fecha) : "", recuento);
    const cob = usaDef ? "" : avisoCobertura(el);
    let resumen = "", listas = [], t = null, partes = "", frase = "", historia = "";
    const notas = [];
    if (el.definitivo && !DEF && !estado.s) notas.push(TX.notas.sinDefinitivo);
    // el exterior y las cárceles, cuando la Cámara los publica aparte (la segunda vuelta de 2023): van en su bloque, no en el total del país, que es la suma de los
    // escrutinios definitivos de las jurisdicciones. Las actas de esa elección dicen que no los incluyen
    const aparte = usaDef ? ["EX", "PL"].map(c => DEF[c]).filter(Boolean) : [];
    const pv = el.provincias.map(c => T[c]).filter(Boolean);
    if (!estado.p) {
      const todos = pv;
      t = {mesas: todos.every(x => x.mesas != null) ? todos.reduce((s, x) => s + x.mesas, 0) : null,
        // los electores del exterior están en el padrón de su jurisdicción: el exterior y las cárceles suman votos, no electores
        electores: pv.every(x => x.electores != null) ? pv.reduce((s, x) => s + x.electores, 0) : 0,
        votantes: todos.every(x => x.votantes != null) ? todos.reduce((s, x) => s + x.votantes, 0) : null,
        blancos: todos.every(x => x.blancos != null) ? todos.reduce((s, x) => s + x.blancos, 0) : null,
        nulos: todos.every(x => x.nulos != null) ? todos.reduce((s, x) => s + x.nulos, 0) : null,
        recurridos: todos.reduce((s, x) => s + (x.recurridos || 0), 0)};
      if (el.cargo === "presidente") {
        const suma = new Map();
        for (const x of todos) for (const [n, v] of x.listas) suma.set(n, (suma.get(n) || 0) + v);
        listas = [...suma].sort((a, b) => b[1] - a[1]);
      } else {
        frase = TX.frases.sinTotal(el.cargo);
      }
      const filas = pv.slice().sort((a, b) => provNombre(a.cod).localeCompare(provNombre(b.cod), TX.orden)).map(x => ({
        clave: "p", valor: x.cod, nombre: provNombre(x.cod), mesas: x.mesas, electores: x.electores, part: x.electores && x.votantes != null ? x.votantes / x.electores * 100 : null,
        nombres: x.listas.map(l => l[0]), votos: x.listas.map(l => l[1])}));
      partes = tablaPartes("jurisdiccion", filas, el.nivel === "mesa" && !usaDef, !usaDef ? "" : aparte.length ? TX.notas.defAparte : TX.notas.defCon);
      if (usaDef) notas.push(aparte.length ? TX.notas.totalAparte : TX.notas.totalCon);
    } else if (!D) {
      const x = P[estado.p];
      t = {mesas: null, electores: x.electores || 0, votantes: x.votantes, blancos: x.blancos, nulos: x.nulos, recurridos: x.recurridos || 0};
      listas = x.listas.slice().sort((a, b) => b[1] - a[1]);
    } else if (el.nivel === "departamento" && !porMesa(el, estado.p)) {
      // el total de la jurisdicción es el oficial. Los departamentos salen de otra base y pueden no sumar exacto
      const filas = D.filas.filter(f => !estado.s || f.s === estado.s);
      if (estado.s) {
        t = sumar(filas, D.listas.length);
        listas = dos(D.listas, t.v);
      } else {
        const x = P[estado.p];
        t = {mesas: null, electores: x.electores || 0, votantes: x.votantes, blancos: x.blancos, nulos: x.nulos, recurridos: x.recurridos || 0};
        listas = x.listas.slice().sort((a, b) => b[1] - a[1]);
        const circunscripciones = el.rotulo === "circunscripcion" || (estado.p === "02" && filas[0]?.sn.startsWith("Circ"));
        const comunas = estado.p === "02" && filas[0]?.sn.startsWith("Comuna");
        const hijos = filas.map(f => {
          const s = sumar([f], D.listas.length);
          return {clave: "s", valor: f.s, nombre: TX.nombreSeccion(f.sn), mesas: null, electores: s.electores, part: participacion(s), nombres: D.listas, votos: f.v};
        }).sort((a, b) => natural(a.nombre, b.nombre));
        partes = tablaPartes(circunscripciones ? "circunscripcion" : comunas ? "comuna" : "departamento", hijos, false);
      }
      // los gobernadores (elecciones_jurisdiccion.py) traen el departamento del escrutinio oficial: su fuente va en las notas de la jurisdicción
      if (!el.origen) {
        if (el.fuente) notas.push(TX.notas.fuente(dato(el.fuente)));
        else notas.push(TX.notas.deptos(!!estado.s, el.anio <= 2001 ? "hasta2001" : "desde2003"));
      }
    } else {
      const filas = D.filas.filter(f => (!estado.s || f.s === estado.s) && (!estado.c || f.c === estado.c) && (!estado.m || f.m === estado.m));
      t = sumar(filas, D.listas.length);
      listas = dos(D.listas, t.v);
      // el total de la jurisdicción es el definitivo: el de la Cámara en las nacionales, el de pais.csv en los gobernadores
      const x = usaDef ? DEF[estado.p] : el.origen && !estado.s ? P[estado.p] : null;
      const rec = el.mesas_en?.[estado.p] || "provisorio";
      if (x) {
        t = {mesas: null, electores: x.electores || 0, votantes: x.votantes, blancos: x.blancos, nulos: x.nulos, recurridos: x.recurridos || 0};
        listas = x.listas.slice().sort((a, b) => b[1] - a[1]);
      }
      if (!estado.s || !estado.c) {
        const grupo = new Map();
        for (const f of filas) {
          const k = estado.s ? f.c : f.s;
          if (!grupo.has(k)) grupo.set(k, []);
          grupo.get(k).push(f);
        }
        const hijos = [...grupo].map(([k, g]) => {
          const s = sumar(g, D.listas.length);
          return {clave: estado.s ? "c" : "s", valor: k, nombre: estado.s ? TX.circuito(k) : TX.nombreSeccion(g[0].sn), mesas: s.mesas, electores: s.electores, part: participacion(s), nombres: D.listas, votos: s.v};
        }).sort((a, b) => natural(a.nombre, b.nombre));
        const c = el.cobertura?.[estado.p];
        const seccion = !el.origen ? "seccion" : estado.p === "02" ? (D.filas[0]?.sn.startsWith("Circ") ? "circunscripcion" : "comuna") : "departamento";
        partes = tablaPartes(estado.s ? "circuito" : seccion, hijos, true,
          el.origen ? TX.notas.mesaPorMesa(rec) : x ? TX.notas.provisorio(c != null ? pct(c) : "", provNombre(estado.p)) : "");
      } else if (!estado.m) {
        const hijos = filas.slice().sort((a, b) => natural(a.m, b.m)).map(f => {
          const s = sumar([f], D.listas.length);
          return {clave: "m", valor: f.m, nombre: TX.mesa(f.m), mesas: 1, electores: f.e, part: participacion(s), nombres: D.listas, votos: f.v};
        });
        partes = tablaPartes("mesa", hijos, false);
      }
      if (estado.m && t.votantes > t.electores && t.electores > 0)
        notas.push(TX.notas.masVotos);
      if (estado.m && !t.votantes) notas.push(TX.notas.mesaSin(rec));
      if (!estado.m && !x && t.sinVotos) notas.push(TX.notas.mesasSin(n0(t.sinVotos), n0(t.mesas), rec));
      if (estado.s && H === FALLO_HISTORIA) {
        historia = `<section class="ms-bloque ms-falla" role="alert"><p>${esc(TX.historia.falla[estado.c ? "circuito" : "seccion"])}</p></section>`;
      } else if (estado.s && H) {
        const mapa = H.get(`${estado.s}|${estado.c}`);
        historia = tablaHistorial(el, mapa, estado.c ? "circuito" : "seccion");
      }
    }
    const positivos = listas.reduce((s, x) => s + x[1], 0);
    if (!frase && listas.length >= 2) {
      // en los gobernadores la sección es el departamento, o en CABA la comuna o la circunscripción
      const enSeccion = !el.origen ? "seccion" : estado.p !== "02" ? "departamento" : estado.s.startsWith("CABA") ? "circunscripcion" : "comuna";
      const donde = !estado.p ? "pais" : estado.m ? "mesa" : estado.c ? "circuito" : estado.s ? enSeccion : "jurisdiccion";
      frase = TX.frases.masVotada(donde, TX.nombreLista(listas[0][0]), pct(listas[0][1] / positivos * 100), TX.nombreLista(listas[1][0]), pct(listas[1][1] / positivos * 100));
    }
    if (el.nivel === "provincia") notas.push(el.nota_nivel ? dato(el.nota_nivel) : TX.notas.nivel);
    // las notas y la fuente de la jurisdicción van en su vista: más abajo (departamento, circuito, mesa) alargarían cada resultado
    if (estado.p && !estado.s && el.notas?.[estado.p]) notas.push(dato(el.notas[estado.p]));
    if (estado.p && !estado.s && el.fuentes?.[estado.p]) notas.push(TX.notas.fuenteDe(dato(el.fuentes[estado.p]), !!el.no_oficial?.includes(estado.p)));
    if (!estado.p && el.no_oficial?.length) {
      notas.push(TX.notas.noOficial(el.no_oficial.map(provNombre).sort((a, b) => a.localeCompare(b, TX.orden))));
    }
    if (!estado.p && el.sin_fuente?.length) {
      notas.push(TX.notas.sinFuente(el.sin_fuente.map(provNombre).sort((a, b) => a.localeCompare(b, TX.orden)), el.anio));
    }
    frase = [frase, ...notas].filter(Boolean).join(" ");
    resumen = `<section class="ms-bloque ms-resultado" aria-labelledby="ms-titulo"><h2 class="ms-tit" id="ms-titulo" tabindex="-1">${esc(lugar(el, D))}</h2>` +
      `<p class="ms-sub">${esc(sub)}</p>` + (aviso ? `<p class="aviso-serie ms-aviso">${esc(aviso)}</p>` : "") + (cob ? `<p class="aviso-serie ms-aviso">${esc(cob)}</p>` : "") + cifras(t, !estado.m && porMesa(el, estado.p)) +
      (frase ? `<p class="ms-frase">${esc(frase)}</p>` : "") + tablaListas(listas, positivos) + otrosVotos(t) + `</section>`;
    $("ms-resultado").innerHTML = resumen + partes + historia + (!estado.p ? bloqueExterior(el, DEF) : "");
    if (!estado.p) llenarPadron(el);
    const porJur = !estado.p || !D;
    const bajarCSV = porJur ? `${BASE}${el.id}/${DEF ? "definitivo" : "pais"}.csv` : `${BASE}${el.id}/${estado.p}.csv`;
    const a = $("ms-bajar");
    a.href = bajarCSV;
    a.textContent = porJur ? (DEF ? TX.bajar.definitivo : TX.bajar.jurisdicciones) : TX.bajar[porMesa(el, estado.p) ? "mesas" : "departamentos"](provNombre(estado.p));
    const ah = $("ms-bajar-hist");
    ah.hidden = !(estado.p && D && el.nivel === "mesa");
    if (estado.p) ah.href = `${BASE}circuitos/${estado.p}.csv`;
    raiz.setAttribute("aria-busy", "false");
    $("ms-estado").textContent = TX.resultados(lugar(el, D));
  }

  /* ---------- el exterior y las cárceles ----------
     Pedido del autor del 5 de noviembre de 2026: "sumen las actas de voto en el exterior y lo pongas aparte, y en un desplegable pueda ver país por país, y el voto en las cárceles".
     Lo que publica la Cámara Nacional Electoral: en la segunda vuelta de 2023, el total del exterior y el de las cárceles, como dos distritos más (definitivo.csv, "EX" y "PL").
     En las demás elecciones esos votos van dentro del total de cada jurisdicción. Votos país por país no se publican en ningún lado: el sistema de la Cámara suma todo el
     exterior de una jurisdicción en una sola mesa. Sí está el padrón de 2023 de cada mesa del exterior, con su país y su consulado (exterior/padron-2023.csv) */
  function bloqueExterior(el, DEF) {
    if (el.nivel !== "mesa") return "";
    const ap = DEF ? ["EX", "PL"].filter(c => DEF[c]) : [];
    const pad = IDX.exterior?.anio === el.anio ? IDX.exterior : null;
    let cuerpo = "";
    if (ap.length) {
      cuerpo = `<p class="ms-sub">${TX.exterior.aparte}</p>` +
        ap.map(c => {
          const x = DEF[c], l = x.listas.slice().sort((a, b) => b[1] - a[1]), pos = l.reduce((s, y) => s + y[1], 0);
          const frase = l.length >= 2 ? `<p class="ms-frase">${esc(TX.frases.masVotada("", TX.nombreLista(l[0][0]), pct(l[0][1] / pos * 100), TX.nombreLista(l[1][0]), pct(l[1][1] / pos * 100)))}</p>` : "";
          return `<h3 class="ms-sub-tit ms-sub-tit-3">${c === "EX" ? TX.exterior.afuera : TX.exterior.carceles}</h3>` + cifras({votantes: x.votantes}, false) + frase +
            tablaListas(l, pos) + otrosVotos({votantes: x.votantes, blancos: x.blancos, nulos: x.nulos, recurridos: x.recurridos});
        }).join("");
    } else if (DEF) {
      cuerpo = `<p class="ms-sub">${TX.exterior.sumado}</p>`;
    } else {
      cuerpo = `<p class="ms-sub">${TX.exterior.sinDefinitivo}</p>`;
    }
    if (pad) {
      cuerpo += `<h3 class="ms-sub-tit ms-sub-tit-3">${TX.exterior.cuantos}</h3>` +
        `<p class="ms-sub">${TX.exterior.padron(pad.anio)}</p>` +
        `<label class="selector-ficha"><span>${TX.exterior.pais}</span><select id="ms-ext-pais" disabled><option>${TX.exterior.cargando}</option></select></label><div id="ms-ext-res" aria-live="polite"></div>`;
    } else {
      cuerpo += `<p class="ms-otros">${TX.exterior.soloPara(IDX.exterior?.anio)}</p>`;
    }
    return `<section class="ms-bloque" aria-labelledby="ms-ext-tit"><h2 class="ms-sub-tit" id="ms-ext-tit">${TX.exterior.titulo}</h2>${cuerpo}</section>`;
  }

  // el padrón del exterior: una fila por mesa y jurisdicción, con sus electores
  let PADRON = null;
  async function llenarPadron(el) {
    const sel = $("ms-ext-pais");
    if (!sel) return;
    const yo = turno;
    try {
      if (!PADRON) {
        const f = await bajar(IDX.exterior.archivo), c = f[0];
        const i = Object.fromEntries(c.map((n, k) => [n, k]));
        if (!("pais" in i) || !("electores" in i) || !("codigo_indec" in i)) throw new Error("padrón del exterior: faltan columnas");
        const m = new Map();
        for (const r of f.slice(1)) {
          const p = m.get(r[i.pais]) || {pais: r[i.pais], electores: 0, mesas: new Set(), consulados: new Map(), prov: new Map()};
          const e = +r[i.electores];
          p.electores += e;
          p.mesas.add(`${r[i.consulado]}|${r[i.mesa]}`);
          p.consulados.set(r[i.consulado], (p.consulados.get(r[i.consulado]) || 0) + e);
          p.prov.set(r[i.codigo_indec], (p.prov.get(r[i.codigo_indec]) || 0) + e);
          m.set(r[i.pais], p);
        }
        PADRON = [...m.values()].sort((a, b) => dato(a.pais).localeCompare(dato(b.pais), TX.orden));
      }
      if (yo !== turno || !$("ms-ext-pais")) return;
      const mayores = PADRON.slice().sort((a, b) => b.electores - a.electores);
      const total = PADRON.reduce((s, p) => s + p.electores, 0);
      const elegido = estado.ext && PADRON.some(p => p.pais === estado.ext) ? estado.ext : mayores[0].pais;
      opciones(sel, PADRON.map(p => [p.pais, dato(p.pais)]), elegido);
      sel.disabled = false;
      const mostrar = () => {
        const p = PADRON.find(x => x.pais === sel.value);
        estado.ext = p.pais;
        const pais = dato(p.pais);
        const provs = [...p.prov].sort((a, b) => b[1] - a[1]);
        const cons = [...p.consulados].sort((a, b) => b[1] - a[1]);
        // las diez jurisdicciones con más electores, y el resto en una fila
        const fila = (nombre, n) => `<tr><th scope="row">${esc(nombre)}</th><td class="n">${n0(n)}</td><td class="n">${pct(n / p.electores * 100)}</td></tr>`;
        const resto = provs.slice(10);
        const filas = provs.slice(0, 10).map(([c, n]) => fila(provNombre(c), n)).join("") +
          (resto.length ? fila(resto.length === 1 ? provNombre(resto[0][0]) : TX.exterior.otras(resto.length), resto.reduce((s, x) => s + x[1], 0)) : "");
        $("ms-ext-res").innerHTML = `<p class="ms-frase">${esc(TX.exterior.frase(pais, n0(p.electores), pct(p.electores / total * 100), n0(total), n0(p.mesas.size), n0(cons.length), cons.map(x => dato(x[0]))))}</p>` +
          `<div class="tabla-desliza ms-tabla-partes" tabindex="0" role="region" aria-label="${esc(TX.exterior.region(pais))}"><table class="tabla-areas"><caption class="solo-lector">${esc(TX.exterior.caption(pais))}</caption>` +
          `<thead><tr><th scope="col">${TX.exterior.cols[0]}</th><th scope="col" class="n">${TX.exterior.cols[1]}</th><th scope="col" class="n">%</th></tr></thead><tbody>${filas}</tbody></table></div>`;
      };
      sel.onchange = () => { mostrar(); dirección(); };
      mostrar();
    } catch (e) {
      console.warn("Elecciones por mesa, el padrón del exterior:", e);
      if (yo !== turno || !$("ms-ext-res")) return;
      sel.innerHTML = `<option>${TX.sinDatos}</option>`;
      $("ms-ext-res").innerHTML = `<p class="ms-otros" role="alert">${TX.exterior.falla}</p>`;
    }
  }

  function dirección() {
    const q = new URLSearchParams();
    if (estado.e) q.set("e", estado.e);
    for (const k of ["p", "s", "c", "m"]) if (estado[k]) q.set(k, estado[k]);
    if (!estado.p && estado.ext) q.set("pais", estado.ext);
    if (MAPA.ver !== "gana") q.set("ver", MAPA.ver);
    if (MAPA.ver === "fuerza" && MAPA.fuerza) q.set("f", MAPA.fuerza);
    history.replaceState(null, "", `${location.pathname}?${q}${location.hash}`);
  }

  /* ---------- el mapa ----------
     Pedido del autor del 5 de noviembre de 2026: "mapas coropléticos con colores por cada elección para ver los circuitos". Lee lo que arma scripts/elecciones_mapa.py:
       mapa/{eleccion}.json     una fila por lugar del mapa: [sección, circuito o circuitos, electores, votantes, [lista, votos, ...] de mayor a menor, circuitos de las mesas si no son esos]
       geo/pais-{periodo}.topo.json  y  geo/{edicion}/{provincia}.topo.json   los polígonos
     La proyección es plana a propósito: con d3.geoMercator un anillo que quedó con el giro al revés al simplificar pinta el mundo entero, y con miles de polígonos es más lenta.
     Si algo de esto falla, las tablas siguen andando: nada de abajo las toca. */
  const MAPA = {ver: "gana", fuerza: "", ruta: "", doc: null, topo: null, rasgos: null, indice: null, svg: null, capa: null, caminos: null, sel: null, zoom: null, camino: null, W: 0, H: 0, enfoque: "", turno: 0};
  // los colores de noche: tono() de datina.js, que se carga después y por eso se busca al dibujar (si no está, el color de siempre)
  const tono = (c, ...a) => window.tono ? window.tono(c, ...a) : c;
  const sinMesas = () => tono("#EEF1F4", "fondo");
  const TONOS = [.42, .58, .74, .88, 1];
  const CORTES = {gana: [40, 50, 60, 70], part: [60, 70, 80, 90], fuerza: [20, 30, 40, 50]};
  const COLORES_PART = ["#EEF5FC", "#BBD6EF", "#7FB0DD", "#3F86C6", "#1F5E97"];   // los del mapa de departamentos del sitio
  const REDUCIR_MOV = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tramo = (cortes, v) => { const i = cortes.findIndex(x => v < x); return i < 0 ? cortes.length : i; };
  const mezcla = (color, k) => {
    // de noche la escala va al revés: el porcentaje más alto es el más claro
    if (document.documentElement.dataset.tema === "noche") return tono(color, "rampa", (k - TONOS[0]) / (1 - TONOS[0]));
    const n = parseInt(color.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(255 + (v - 255) * k));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  };
  const pedidosJSON = new Map();
  const bajarJSON = ruta => {
    if (pedidosJSON.has(ruta)) return pedidosJSON.get(ruta);
    const p = fetch(BASE + ruta).then(r => { if (!r.ok) throw new Error(`${ruta}: ${r.status}`); return r.json(); });
    pedidosJSON.set(ruta, p);
    p.catch(() => pedidosJSON.delete(ruta));
    return p;
  };
  const positivosDe = f => { let s = 0; for (let i = 1; i < f[4].length; i += 2) s += f[4][i]; return s; };
  const votosFuerza = (doc, f, ix) => { let s = 0; for (let i = 0; i < f[4].length; i += 2) if (doc.fuerza[f[4][i]] === ix) s += f[4][i + 1]; return s; };
  const circuitosMesa = f => f[5] || (Array.isArray(f[1]) ? f[1].map(c => c.includes("|") ? c : `${f[0]}|${c}`) : [`${f[0]}|${f[1]}`]);
  const seccionDe = f => circuitosMesa(f)[0].split("|")[0];
  const claveRasgo = r => `${r.properties.p}|${r.properties.s ?? ""}|${r.properties.c ?? ""}`;
  const nombreLugar = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const UNIDADES = {circuito: "circuitos", departamento: "departamentos", provincia: "jurisdicciones", circunscripcion: "circunscripciones"};
  const unidadDe = doc => doc.unidad || "circuito";
  // hasta 1951 los territorios nacionales no votaban: en esas elecciones su gris no es un dato que falta
  const TERRITORIOS = new Set(["22", "26", "34", "42", "54", "58", "62", "78", "94"]);
  const sinDatoHistorico = (doc, p) => doc.historica && elec().anio < 1951 && TERRITORIOS.has(p) ? TX.tip.territorio : TX.tip.sinDato;

  function indexar(doc) {
    const m = new Map();
    for (const cod of Object.keys(doc.provincias)) {
      for (const f of doc.provincias[cod].filas) {
        f.cod = cod;
        for (const c of Array.isArray(f[1]) ? f[1] : [f[1]]) m.set(`${cod}|${c.includes("|") ? c : `${f[0]}|${c}`}`, f);
      }
    }
    return m;
  }
  // el resultado de cada sección, con la misma forma que una fila del mapa. Pinta, rayado, lo que no tiene mesas propias: el polígono 0 de cada sección en Catamarca o
  // Río Negro, los circuitos rurales sin mesas y, en el fondo del IGN, lo que la cartografía de la Cámara no dibuja (casi toda Formosa). Pedido del autor del 5 de noviembre
  // de 2026: que ninguna provincia quede gris
  function porSeccion(doc) {
    const m = new Map();
    for (const cod of Object.keys(doc.provincias)) {
      for (const f of doc.provincias[cod].filas) {
        const k = `${cod}|${seccionDe(f)}`, x = m.get(k) || {s: seccionDe(f), e: 0, t: 0, v: new Map()};
        x.e += f[2]; x.t += f[3];
        for (let i = 0; i < f[4].length; i += 2) x.v.set(f[4][i], (x.v.get(f[4][i]) || 0) + f[4][i + 1]);
        m.set(k, x);
      }
    }
    const salida = new Map();
    for (const [k, x] of m) {
      const fila = [x.s, null, x.e, x.t, [...x.v].sort((a, b) => b[1] - a[1]).flat()];
      fila.cod = k.split("|")[0];
      fila.seccion = true;
      salida.set(k, fila);
    }
    return salida;
  }
  // en el mapa por circuito del gobernador, los polígonos son los de la elección nacional del mismo año y la tabla va por departamento: sec_tabla une las dos
  const secTabla = r => MAPA.doc?.sec_tabla?.[r.properties.s] ?? r.properties.s;
  const seccionDelRasgo = r => MAPA.doc.secciones?.get(`${r.properties.p}|${secTabla(r)}`);
  // rayas del color de la sección: se distinguen de un circuito con mesas. Se dibujan en el espacio del mapa, así que al acercar se achican para seguir del mismo ancho
  function rayas(color) {
    if (color === sinMesas() || !MAPA.defs) return color;
    const id = `ms-r${color.replace(/[^0-9a-z]/gi, "")}`;
    if (!MAPA.defs.select(`#${id}`).size()) {
      const p = MAPA.defs.append("pattern").attr("id", id).attr("patternUnits", "userSpaceOnUse").attr("width", 5).attr("height", 5)
        .attr("patternTransform", `rotate(45) scale(${1 / (MAPA.k || 1)})`);
      p.append("rect").attr("width", 5).attr("height", 5).attr("fill", tono("#fff", "fondo"));
      p.append("rect").attr("width", 2.4).attr("height", 5).attr("fill", color);
    }
    return `url(#${id})`;
  }
  // un circuito sin mesas, o con mesas que el provisorio no llegó a cargar, se pinta rayado con su sección
  function rellenoDe(doc, r) {
    const f = MAPA.indice.get(claveRasgo(r));
    const propio = f ? colorDe(doc, f) : sinMesas();
    if (propio !== sinMesas() || unidadDe(doc) !== "circuito") return propio;
    const sec = f ? doc.secciones?.get(`${f.cod}|${seccionDe(f)}`) : seccionDelRasgo(r);
    return sec ? rayas(colorDe(doc, sec)) : sinMesas();
  }
  function filasEnVista(doc) {
    if (!estado.p) return Object.values(doc.provincias).flatMap(p => p.filas);
    const filas = doc.provincias[estado.p]?.filas || [];
    return estado.s ? filas.filter(f => seccionDe(f) === estado.s) : filas;
  }
  function colorDe(doc, f) {
    if (!f) return sinMesas();
    if (MAPA.ver === "part") return f[2] > 0 ? tono(COLORES_PART[tramo(CORTES.part, f[3] / f[2] * 100)]) : sinMesas();
    const pos = positivosDe(f);
    if (!pos) return sinMesas();
    if (MAPA.ver === "fuerza") {
      const ix = doc.fuerzas.findIndex(x => x.id === MAPA.fuerza);
      if (ix < 0) return sinMesas();
      return mezcla(doc.fuerzas[ix].c, TONOS[tramo(CORTES.fuerza, votosFuerza(doc, f, ix) / pos * 100)]);
    }
    return mezcla(doc.fuerzas[doc.fuerza[f[4][0]]].c, TONOS[tramo(CORTES.gana, f[4][1] / pos * 100)]);
  }

  // lo que dice el cuadro al pasar: el lugar, las tres listas más votadas y la participación
  function textoTip(doc, r) {
    const f = MAPA.indice.get(claveRasgo(r)), {p, s, c} = r.properties, pv = doc.provincias[p];
    const prov = provNombre(p), unidad = unidadDe(doc);
    // un departamento sin datos en una jurisdicción que sí los tiene (Valle Grande en el provisorio de 2011): no es que no haya votado
    if (!f && unidad !== "circuito" && elec().origen && pv) return `<b>${esc(prov)}</b><br>${TX.tip.sinDepartamento}`;
    if (!f && unidad !== "circuito") return `<b>${esc(prov)}</b><br>${unidad === "provincia" || elec().origen ? sinDato(elec(), p) : sinDatoHistorico(doc, p)}`;
    if (!f && !pv) return `<b>${esc(prov)}</b><br>${TX.noEligio(elec().cargo)}`;
    if (!f) {
      const sec = seccionDelRasgo(r), sn = TX.nombreSeccion(pv.secciones?.[secTabla(r)] || "");
      const lugarSin = `<b>${c == null ? TX.tip.zona : c === "0" ? TX.tip.zonaPropia : esc(TX.circuito(c))}${sn ? `, ${esc(sn)}` : ""}, ${esc(prov)}</b>`;
      if (!sec) return `${lugarSin}<br>${TX.tip.sinMesas}`;
      if (!positivosDe(sec)) return `${lugarSin}<br>${doc.recuento === "definitivo" ? TX.tip.sinVotosSeccion : TX.tip.sinCargarSeccion}`;
      const pos = positivosDe(sec), l = [];
      for (let i = 0; i < Math.min(6, sec[4].length); i += 2) l.push(esc(TX.tip.valor(TX.nombreLista(doc.listas[sec[4][i]]), pct(sec[4][i + 1] / pos * 100))));
      return `${lugarSin}<br>${TX.tip.sinPropias}<br>${l.join("<br>")}`;
    }
    const cs = circuitosMesa(f), sn = pv.secciones[seccionDe(f)] || "", seccion = TX.nombreSeccion(sn);
    let lugar;
    if (pv.nivel === "provincia") lugar = esc(TX.tip.sinDepartamentoDe(prov));
    else if (unidad === "provincia" || sn === "CABA") lugar = esc(prov);
    else if (unidad === "departamento" || pv.nivel === "seccion") lugar = `${esc(seccion)}, ${esc(prov)}`;
    else if (cs.length === 1) lugar = `${esc(TX.circuito(cs[0].split("|")[1]))}, ${esc(seccion)}, ${esc(prov)}`;
    else lugar = `${esc(TX.tip.circuitos(cs.slice(0, 4).map(x => x.split("|")[1]), cs.length > 4))}, ${esc(seccion)}`;
    const pos = positivosDe(f), filas = [];
    for (let i = 0; i < Math.min(6, f[4].length); i += 2) filas.push(esc(TX.tip.valor(TX.nombreLista(doc.listas[f[4][i]]), pct(f[4][i + 1] / pos * 100))));
    if (!pos) {
      const sec = unidad === "circuito" ? doc.secciones?.get(`${f.cod}|${seccionDe(f)}`) : null;
      filas.push(!sec ? TX.tip.sinVotos : positivosDe(sec) ? TX.tip.sinCargar : TX.tip.sinCargarSeccion);
    }
    if (MAPA.ver === "fuerza") {
      const ix = doc.fuerzas.findIndex(x => x.id === MAPA.fuerza);
      if (ix >= 0 && pos) filas.unshift(`<b>${esc(TX.tip.valor(TX.nombreFuerza(doc.fuerzas[ix].n), pct(votosFuerza(doc, f, ix) / pos * 100)))}</b>`);
    }
    if (f[2] > 0) filas.push(TX.tip.participacion(pct(f[3] / f[2] * 100)));
    return `<b>${lugar}</b><br>${filas.join("<br>")}`;
  }

  function armarLienzo(doc, topo, ruta, base) {
    const lienzo = $("ms-lienzo");
    lienzo.querySelector("svg")?.remove();
    const obj = topo.objects[Object.keys(topo.objects)[0]];
    const rasgos = topojson.feature(topo, obj).features;
    // el fondo: los departamentos del IGN con su sección, debajo de los circuitos (elecciones_mapa.py). Solo los de la jurisdicción elegida
    const fondo = base ? topojson.feature(base, base.objects[Object.keys(base.objects)[0]]).features.filter(r => !estado.p || r.properties.p === estado.p) : [];
    const [x0, y0, x1, y1] = topojson.bbox(topo);
    const RAD = Math.PI / 180, my = lat => Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2));
    const dx = (x1 - x0) * RAD, dy = my(y1) - my(y0), W = 720, H = Math.round(Math.min(1160, Math.max(420, W * dy / dx)));
    const k = Math.min((W - 12) / dx, (H - 12) / dy), ox = (W - dx * k) / 2, oy = (H - dy * k) / 2;
    const camino = d3.geoPath(d3.geoTransform({point(lon, lat) { this.stream.point(ox + (lon - x0) * RAD * k, oy + (my(y1) - my(lat)) * k); }}));
    const svg = d3.select(lienzo).insert("svg", ":first-child").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("preserveAspectRatio", "xMidYMid meet");
    const defs = svg.append("defs");
    const capa = svg.append("g");
    const fondoSel = capa.append("g").attr("class", "ms-fondo").selectAll("path").data(fondo).join("path").attr("class", "ms-c ms-cf").attr("d", camino);
    const caminos = capa.append("g").attr("class", estado.p ? "ms-cs" : "ms-cs ms-cs-pais").selectAll("path").data(rasgos).join("path").attr("class", "ms-c").attr("d", camino);
    const llave = estado.p && !ruta.includes("provincias") ? "s" : "p";
    capa.append("path").attr("class", "ms-limite").attr("d", camino(topojson.mesh(topo, obj, (a, b) => a.properties[llave] !== b.properties[llave])));
    const sel = capa.append("path").attr("class", "ms-sel");
    const zoom = d3.zoom().scaleExtent([1, 90]).extent([[0, 0], [W, H]]).translateExtent([[0, 0], [W, H]])
      // la rueda sigue bajando la página y un dedo también: se acerca con los botones, con dos dedos o con Ctrl y la rueda
      .filter(ev => ev.type === "wheel" ? ev.ctrlKey || ev.metaKey : ev.type === "touchstart" ? ev.touches.length > 1 : !ev.button)
      .on("zoom", ev => {
        capa.attr("transform", ev.transform);
        MAPA.k = ev.transform.k;
        defs.selectAll("pattern").attr("patternTransform", `rotate(45) scale(${1 / ev.transform.k})`);
      });
    svg.call(zoom).on("dblclick.zoom", null);
    const delGrupo = ev => { const d = ev.target?.__data__; return d?.properties ? d : null; };
    capa.on("pointermove", ev => {
      const r = delGrupo(ev);
      if (r && typeof mostrarTip === "function") { const [mx, my2] = d3.pointer(ev, lienzo); mostrarTip(lienzo, textoTip(MAPA.doc, r), mx, my2); }
    }).on("pointerleave", ev => { if (ev.pointerType === "mouse" && typeof ocultarTip === "function") ocultarTip(); })
      .on("click", ev => { const r = delGrupo(ev); if (r) elegirRasgo(r); });
    Object.assign(MAPA, {ruta, topo, rasgos, svg, capa, caminos, sel, zoom, camino, W, H, enfoque: "", defs, fondoSel, k: 1, conFondo: !!base});
  }

  // tocar un lugar lo elige en los mismos selectores de arriba. Desde el país se entra a la provincia
  function elegirRasgo(r) {
    const doc = MAPA.doc;
    if (!estado.p) { Object.assign(estado, {p: r.properties.p, s: "", c: "", m: ""}); actualizar(false); return; }
    const f = MAPA.indice.get(claveRasgo(r));
    if (!f && unidadDe(doc) === "circuito" && seccionDelRasgo(r)) { Object.assign(estado, {s: secTabla(r), c: "", m: ""}); actualizar(false); return; }
    if (!f || doc.provincias[estado.p].nivel === "provincia" || unidadDe(doc) === "provincia" || seccionDe(f) === "CABA") return;
    const cs = circuitosMesa(f), [s, c] = cs[0].split("|");
    if (unidadDe(doc) === "departamento" || doc.provincias[estado.p].nivel === "seccion" || cs.length > 1) Object.assign(estado, {s, c: "", m: ""});
    else Object.assign(estado, {s, c, m: ""});
    actualizar(false);
  }

  function enfocar() {
    const clave = `${MAPA.ruta}|${estado.p}|${estado.s}`;
    if (clave === MAPA.enfoque) return;
    MAPA.enfoque = clave;
    let t = d3.zoomIdentity;
    // las elecciones por jurisdicción usan un solo mapa del país: elegir una se acerca a ella
    const delPais = MAPA.ruta.includes("provincias");
    if (estado.s || (estado.p && delPais)) {
      const dentro = MAPA.rasgos.filter(r => {
        if (!estado.s) return r.properties.p === estado.p;
        const f = MAPA.indice.get(claveRasgo(r));
        return f ? seccionDe(f) === estado.s : secTabla(r) === estado.s;
      });
      if (dentro.length) {
        const cajas = dentro.map(r => MAPA.camino.bounds(r));
        const a = Math.min(...cajas.map(b => b[0][0])), b = Math.min(...cajas.map(x => x[0][1])), c = Math.max(...cajas.map(x => x[1][0])), d = Math.max(...cajas.map(x => x[1][1]));
        // un departamento elegido no llena el cuadro: se ve con sus vecinos
        const k = Math.max(1, Math.min(90, (unidadDe(MAPA.doc) === "circuito" ? .92 : .55) / Math.max((c - a) / MAPA.W, (d - b) / MAPA.H)));
        t = d3.zoomIdentity.translate(MAPA.W / 2, MAPA.H / 2).scale(k).translate(-(a + c) / 2, -(b + d) / 2);
      }
    }
    if (REDUCIR_MOV) MAPA.svg.call(MAPA.zoom.transform, t);
    else MAPA.svg.transition().duration(280).call(MAPA.zoom.transform, t);
  }

  function leyendaGana(doc, filas) {
    const cuenta = new Map();
    for (const f of filas) {
      if (!positivosDe(f)) continue;
      const li = f[4][0], ix = doc.fuerza[li], x = cuenta.get(ix) || {n: 0, listas: new Set()};
      x.n++; x.listas.add(li);
      cuenta.set(ix, x);
    }
    const orden = [...cuenta].sort((a, b) => b[1].n - a[1].n);
    // de 1983 a 2009 cada lista es un partido: el nombre del bloque dice más (Raúl Alfonsín, con su partido). La fuerza "Otras" junta listas distintas: nunca lleva el nombre de una
    const nombre = ([ix, x]) => doc.unidad === "departamento" || x.listas.size > 1 || doc.fuerzas[ix].id === "otras" ? TX.nombreFuerza(doc.fuerzas[ix].n) : TX.nombreLista(doc.listas[[...x.listas][0]]);
    const renglon = (color, n, cant) => `<div class="ms-ley-fila"><span class="ms-ley-nom">${esc(n)}</span><span class="ms-ley-n">${n0(cant)}</span>` +
      `<span class="ms-ley-tonos" aria-hidden="true">${TONOS.map(k => `<i style="background:${mezcla(color, k)}"></i>`).join("")}</span></div>`;
    const visibles = orden.slice(0, 9).map(e => renglon(doc.fuerzas[e[0]].c, nombre(e), e[1].n)).join("");
    const resto = orden.slice(9).reduce((s, e) => s + e[1].n, 0);
    return {html: `<p class="ms-ley-tit">${TX.leyenda.gana(document.documentElement.dataset.tema === "noche")}</p><p class="ms-ley-esc" aria-hidden="true"><span>${TX.leyenda.desde(CORTES.gana[0])}</span><span>${TX.leyenda.hasta(CORTES.gana.at(-1))}</span></p>` + visibles +
      (resto ? `<p class="ms-ley-resto">${TX.leyenda.resto(n0(orden.length - 9), n0(resto))}</p>` : ""), orden, nombre};
  }
  function leyendaTramos(titulo, cortes, colores, cuentas) {
    const nombres = cortes.map((c, i) => i === 0 ? TX.leyenda.menos(c) : TX.leyenda.entre(cortes[i - 1], c)).concat(TX.leyenda.hasta(cortes.at(-1)));
    return `<p class="ms-ley-tit">${esc(titulo)}</p>` + nombres.map((n, i) =>
      `<div class="ms-ley-tramo"><i style="background:${colores[i]}" aria-hidden="true"></i><span class="ms-ley-nom">${n}</span><span class="ms-ley-n">${n0(cuentas[i])}</span></div>`).join("");
  }

  function pintarVista(el) {
    const doc = MAPA.doc, filas = filasEnVista(doc), ver = MAPA.ver;
    MAPA.caminos.attr("fill", r => rellenoDe(doc, r));
    MAPA.fondoSel.attr("fill", r => rellenoDe(doc, r));
    const pv = estado.p ? doc.provincias[estado.p] : null, unidad = unidadDe(doc);
    const clase = pv?.nivel === "seccion" || (estado.p === "02" && doc.historica && doc.rotulo === "departamento") ? "secciones" : UNIDADES[doc.rotulo || unidad];
    const lugarMapa = [estado.c ? TX.circuito(estado.c) : "", estado.s ? TX.nombreSeccion(pv.secciones[estado.s] || "") : "", estado.p ? provNombre(estado.p) : TX.todoPais].filter(Boolean).join(", ");
    const conPocas = !estado.p && doc.historica && el.provincias.length < 20;
    const donde = estado.s ? (TX.nombreSeccion(pv.secciones[estado.s] || "") || TX.mapa.estaSeccion) : estado.p ? provNombre(estado.p) : conPocas ? TX.mapa.conDatos(el.provincias.length) : TX.mapa.todoPais;
    let frase = "", leyenda = "";
    const conVotos = filas.filter(f => positivosDe(f));
    if (ver === "gana") {
      const l = leyendaGana(doc, filas);
      leyenda = l.html;
      if (conVotos.length === 1) {
        const f = conVotos[0];
        frase = TX.mapa.ganaUna(donde, TX.nombreLista(doc.listas[f[4][0]]), pct(f[4][1] / positivosDe(f) * 100));
      } else if (l.orden.length) {
        const [a, b] = l.orden;
        frase = TX.mapa.gana(donde, l.nombre(a), n0(a[1].n), n0(conVotos.length), clase, b ? l.nombre(b) : "", b ? n0(b[1].n) : "");
      }
    } else if (ver === "part") {
      const cuentas = [0, 0, 0, 0, 0];
      const vals = [];
      for (const f of filas) if (f[2] > 0) { const v = f[3] / f[2] * 100; cuentas[tramo(CORTES.part, v)]++; vals.push(v); }
      leyenda = leyendaTramos(unidad === "circuito" ? TX.leyenda.partCircuito : TX.leyenda.part, CORTES.part, COLORES_PART.map(c => tono(c)), cuentas);
      if (vals.length > 1) {
        vals.sort((a, b) => a - b);
        frase = TX.mapa.part(donde, clase, pct(vals[Math.floor(vals.length / 2)]), pct(vals[0]), pct(vals.at(-1)));
      } else if (vals.length) {
        frase = TX.mapa.partUna(donde, pct(vals[0]));
      } else {
        frase = TX.mapa.sinPart;
      }
    } else {
      const ix = doc.fuerzas.findIndex(x => x.id === MAPA.fuerza);
      if (ix >= 0) {
        const cuentas = [0, 0, 0, 0, 0];
        let suma = 0, pos = 0;
        for (const f of conVotos) { const p = positivosDe(f), v = votosFuerza(doc, f, ix); cuentas[tramo(CORTES.fuerza, v / p * 100)]++; suma += v; pos += p; }
        leyenda = leyendaTramos(TX.leyenda.fuerza(TX.nombreFuerza(doc.fuerzas[ix].n)), CORTES.fuerza, TONOS.map(k => mezcla(doc.fuerzas[ix].c, k)), cuentas);
        if (pos) frase = TX.mapa.fuerza(donde, TX.nombreFuerza(doc.fuerzas[ix].n), pct(suma / pos * 100));
      }
    }
    // abajo de la leyenda: el rayado de lo que no tiene mesas propias y el gris, solo si queda algo gris, con su motivo
    const G = TX.leyenda.gris;
    const grisTxt = doc.historica ? (el.anio < 1951 ? G.territorio : G.sinDato)
      : unidad === "circuito" ? (!estado.p && el.cargo === "senadores" ? G.senadores : doc.recuento === "definitivo" ? G.sinMesas : G.sinCargar)
      : el.gris ? dato(el.gris) : {departamento: G.sinDato, provincia: G.senadores}[unidad];
    const hayGris = MAPA.rasgos.some(r => rellenoDe(doc, r) === sinMesas()) || MAPA.fondoSel.data().some(r => rellenoDe(doc, r) === sinMesas());
    $("ms-ley").innerHTML = leyenda +
      (unidad === "circuito" ? `<div class="ms-ley-tramo ms-ley-sin"><i class="ms-ley-rayas" aria-hidden="true"></i><span class="ms-ley-nom">${TX.leyenda.rayas}</span></div>` : "") +
      (hayGris ? `<div class="ms-ley-tramo ms-ley-sin"><i style="background:${sinMesas()}" aria-hidden="true"></i><span class="ms-ley-nom">${grisTxt}</span></div>` : "");
    $("ms-mapa-frase").textContent = frase;
    $("ms-mapa-tit").textContent = TX.mapa.titulo[ver](clase);
    $("ms-mapa-sub").textContent = TX.mapa.sub(cargoNombre(el, estado.p), dato(el.etiqueta), unidad === "circuito" ? doc.recuento || "provisorio" : "", lugarMapa);
    MAPA.svg.attr("aria-label", TX.mapa.nombre(donde, frase));
    // lo que el mapa no alcanza a mostrar
    const notas = [];
    const enVista = c => !estado.p || c === estado.p;
    const secciones = el.provincias.filter(c => doc.provincias[c]?.nivel === "seccion" && doc.provincias[c]?.ed !== "ign" && unidad === "circuito" && enVista(c)).map(provNombre);
    if (secciones.length) notas.push(TX.mapa.hastaSeccion(secciones));
    const ign = el.provincias.filter(c => doc.provincias[c]?.ed === "ign" && enVista(c)).map(provNombre);
    if (ign.length) notas.push(TX.mapa.hastaDepto(ign));
    const faltan = el.provincias.filter(c => (doc.provincias[c]?.con ?? 100) < 99.5 && (!estado.p || c === estado.p));
    for (const c of faltan.slice(0, 2)) notas.push(TX.mapa.sinCircuito(provNombre(c), pct(100 - doc.provincias[c].con)));
    if (doc.unidad === "departamento") {
      if (!doc.oficial) notas.push(doc.fuente ? TX.mapa.fuente(dato(doc.fuente)) : TX.mapa.deptos(doc.origen));
      if (doc.aviso) notas.push(dato(doc.aviso));
      if (doc.reune != null && doc.reune < 95) notas.push(TX.mapa.reune(el.provincias.length, pct(doc.reune)));
      else if (doc.reune != null && doc.reune > 102) notas.push(TX.mapa.pasa(pct(doc.reune)));
      const lejos = el.provincias.filter(c => doc.provincias[c]?.suma != null && Math.abs(doc.provincias[c].suma - 100) > 3 && (!estado.p || c === estado.p));
      if (estado.p && lejos.length) notas.push(TX.mapa.suma(provNombre(estado.p), pct(doc.provincias[estado.p].suma)));
      else if (lejos.length) notas.push(TX.mapa.lejos(lejos.length, provNombre(lejos[0])));
      const enteras = el.provincias.filter(c => doc.provincias[c]?.nivel === "provincia" && c !== "02" && (!estado.p || c === estado.p)).map(provNombre);
      if (enteras.length) notas.push(TX.mapa.enteras(enteras));
      if ((doc.caba_entera ?? doc.periodo !== "dep2010") && (!estado.p || estado.p === "02")) notas.push(TX.mapa.caba);
    }
    $("ms-mapa-nota").textContent = notas.join(" ");
    // el lugar elegido, con su borde
    const elegido = estado.c ? MAPA.rasgos.filter(r => { const f = MAPA.indice.get(claveRasgo(r)); return f && circuitosMesa(f).includes(`${estado.s}|${estado.c}`); })
      : estado.s && unidad === "departamento" ? MAPA.rasgos.filter(r => { const f = MAPA.indice.get(claveRasgo(r)); return f && seccionDe(f) === estado.s; }) : [];
    MAPA.sel.attr("d", elegido.length ? elegido.map(r => MAPA.camino(r)).join("") : null);
    const volver = $("ms-mapa-subir");
    volver.hidden = !estado.p;
    volver.textContent = estado.s ? TX.mapa.verToda(provNombre(estado.p)) : TX.mapa.verPais;
    enfocar();
  }

  function pintarControlesMapa(el) {
    const doc = MAPA.doc;
    for (const b of raiz.querySelectorAll("#ms-mapa [data-ver]")) b.setAttribute("aria-pressed", b.dataset.ver === MAPA.ver);
    raiz.querySelector("#ms-mapa .conmutador").style.setProperty("--i", ["gana", "part", "fuerza"].indexOf(MAPA.ver));
    const caja = $("ms-mapa-f");
    caja.hidden = MAPA.ver !== "fuerza";
    if (MAPA.ver === "fuerza") {
      const suma = new Map();
      for (const f of filasEnVista(doc)) for (let i = 0; i < f[4].length; i += 2) { const ix = doc.fuerza[f[4][i]]; suma.set(ix, (suma.get(ix) || 0) + f[4][i + 1]); }
      const orden = [...suma].sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(ix => doc.fuerzas[ix].id !== "otras").slice(0, 15);
      if (!orden.some(ix => doc.fuerzas[ix].id === MAPA.fuerza)) MAPA.fuerza = orden.length ? doc.fuerzas[orden[0]].id : "";
      opciones($("ms-mapa-fuerza"), orden.map(ix => [doc.fuerzas[ix].id, TX.nombreFuerza(doc.fuerzas[ix].n)]), MAPA.fuerza);
    }
    const lista = IDX.elecciones.filter(e => e.cargo === el.cargo).sort((a, b) => a.anio - b.anio || (a.vuelta === "segunda" ? 1 : -1));
    const i = lista.findIndex(e => e.id === el.id);
    const ant = $("ms-el-ant"), sig = $("ms-el-sig");
    ant.disabled = i <= 0; sig.disabled = i < 0 || i >= lista.length - 1;
    ant.dataset.e = i > 0 ? lista[i - 1].id : ""; sig.dataset.e = lista[i + 1]?.id || "";
  }

  async function pintarMapa(el) {
    const yo = ++MAPA.turno, caja = $("ms-mapa"), aviso = $("ms-mapa-falla");
    if (!window.d3 || !window.topojson) { caja.hidden = true; return; }
    caja.hidden = false;
    aviso.hidden = true;
    try {
      let doc = await bajarJSON(`mapa/${el.id}.json`);
      // el gobernador de una jurisdicción con mesas: al entrar a ella, el mapa baja al circuito. Si ese archivo no llega, sigue por departamento
      if (estado.p && doc.provincias[estado.p]?.circuitos)
        doc = await bajarJSON(`mapa/${el.id}/${estado.p}.json`).catch(e => { console.warn("Elecciones por mesa, el mapa por circuito:", e); return doc; });
      const ed = estado.p ? doc.provincias[estado.p]?.ed : "";
      if (estado.p && !ed) throw new Error(`mapa/${el.id}.json: falta ${estado.p}`);
      const ruta = doc.periodo === "provincias" ? "geo/provincias.topo.json" : estado.p ? `geo/${ed}/${estado.p}.topo.json` : `geo/pais-${doc.periodo}.topo.json`;
      const topo = await bajarJSON(ruta);
      // sin el fondo el mapa se dibuja igual, con sus huecos
      const base = unidadDe(doc) === "circuito" && doc.periodo !== "provincias" ? await bajarJSON("geo/base.topo.json").catch(e => { console.warn("Elecciones por mesa, el fondo del mapa:", e); return null; }) : null;
      if (yo !== MAPA.turno) return;
      MAPA.doc = doc;
      if (!doc.indice) doc.indice = indexar(doc);
      if (!doc.secciones && unidadDe(doc) === "circuito") doc.secciones = porSeccion(doc);
      MAPA.indice = doc.indice;
      if (MAPA.ruta !== ruta || !MAPA.svg || MAPA.conFondo !== !!base) armarLienzo(doc, topo, ruta, base);
      pintarControlesMapa(el);
      pintarVista(el);
      if (typeof ocultarTip === "function") ocultarTip();
    } catch (e) {
      if (yo !== MAPA.turno) return;
      console.warn("Elecciones por mesa, el mapa:", e);
      $("ms-lienzo").querySelector("svg")?.remove();
      MAPA.svg = null; MAPA.ruta = "";
      $("ms-ley").innerHTML = "";
      $("ms-mapa-frase").textContent = "";
      $("ms-mapa-nota").textContent = "";
      aviso.hidden = false;
    }
  }

  function escucharMapa() {
    const caja = $("ms-mapa");
    caja.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.ver) {
        MAPA.ver = b.dataset.ver;
        pintarMapa(elec()).then(dirección);   // la primera fuerza se elige al pintar: la dirección va después
      } else if (b.id === "ms-el-ant" || b.id === "ms-el-sig") {
        if (b.dataset.e) { estado.e = b.dataset.e; actualizar(false); }
      } else if (b.id === "ms-mapa-subir") {
        if (estado.s) Object.assign(estado, {s: "", c: "", m: ""});
        else Object.assign(estado, {p: "", s: "", c: "", m: ""});
        actualizar(false);
      } else if (b.id === "ms-mapa-reintentar") {
        pintarMapa(elec());
      } else if (b.dataset.z && MAPA.svg) {
        const z = b.dataset.z;
        if (z === "todo") { MAPA.enfoque = ""; enfocar(); }
        else (REDUCIR_MOV ? MAPA.svg : MAPA.svg.transition().duration(200)).call(MAPA.zoom.scaleBy, z === "mas" ? 2 : .5);
      }
    });
    $("ms-mapa-fuerza").addEventListener("change", e => { MAPA.fuerza = e.target.value; pintarMapa(elec()); dirección(); });
  }

  /* ---------- el recorrido ---------- */
  async function actualizar(enfocar) {
    const yo = ++turno, el = elec();
    let aviso = "";
    raiz.setAttribute("aria-busy", "true");
    $("ms-estado").textContent = TX.cargando;
    $("ms-num-res").textContent = "";
    try {
      const P = await tablaPais(el.id);
      // si el definitivo no llega, se muestra la suma de las mesas y se avisa: el resto de la herramienta no depende de él
      const DEF = el.definitivo ? await tablaPais(el.id, "definitivo.csv").catch(e => { console.warn("Elecciones por mesa, el definitivo:", e); return null; }) : null;
      // la provincia no votó ese cargo en esa elección (los senadores se renuevan por tercios): se sube al país y se avisa
      if (estado.p && !el.provincias.includes(estado.p)) {
        aviso = el.sin_fuente?.includes(estado.p) ? TX.avisos.sinFuente(provNombre(estado.p), el.cargo, el.anio)
          : el.origen ? TX.avisos.motivo(provNombre(estado.p), dato(el.fuera_j?.[estado.p] || el.fuera))
          : TX.avisos.noVoto(provNombre(estado.p), el.cargo, el.anio);
        Object.assign(estado, {p: "", s: "", c: "", m: ""});
      }
      const hayTabla = porMesa(el, estado.p) || (el.nivel === "departamento" && el.departamentos?.includes(estado.p));
      if (!hayTabla && estado.s) Object.assign(estado, {s: "", c: "", m: ""});
      if (!porMesa(el, estado.p)) Object.assign(estado, {c: "", m: ""});
      const D = estado.p && hayTabla ? await tablaProvincia(el.id, estado.p) : null;
      // el lugar elegido puede no existir en otra elección: se sube un nivel y se avisa
      if (D) {
        // las secciones de las mesas y los departamentos tienen otros códigos: entre elecciones, el mismo lugar se busca por su nombre
        if (estado.s && MAPA.seccion && !D.filas.some(f => f.s === estado.s)) {
          const igual = D.filas.find(f => nombreLugar(f.sn) === MAPA.seccion);
          if (igual) estado.s = igual.s;
        }
        const hay = (s, c, m) => D.filas.some(f => f.s === s && (!c || f.c === c) && (!m || f.m === m));
        if (estado.m && !hay(estado.s, estado.c, estado.m)) { aviso = TX.avisos.mesa(estado.m); estado.m = ""; }
        if (estado.c && !hay(estado.s, estado.c)) { aviso = TX.avisos.circuito(estado.c); estado.c = ""; estado.m = ""; }
        if (estado.s && !hay(estado.s)) { aviso = TX.avisos.seccion; Object.assign(estado, {s: "", c: "", m: ""}); }
      }
      let H = null;
      if (D && estado.s && el.nivel === "mesa") H = await tablaHistoria(estado.p).catch(e => { console.warn("Elecciones por mesa:", e); return FALLO_HISTORIA; });
      if (yo !== turno) return;
      MAPA.seccion = D && estado.s ? nombreLugar(D.filas.find(f => f.s === estado.s).sn) : "";
      pintarControles(el, D);
      pintar(el, P, D, H, aviso, DEF);
      pintarMapa(el);
      dirección();
      if (enfocar) {
        const t = $("ms-titulo");
        t.focus({preventScroll: true});
        t.scrollIntoView({block: "start"});
      }
    } catch (e) {
      if (yo !== turno) return;
      console.warn("Elecciones por mesa:", e);
      raiz.setAttribute("aria-busy", "false");
      $("ms-estado").textContent = TX.fallas.resultados;
      $("ms-resultado").innerHTML = `<div class="ms-bloque ms-falla" role="alert"><p>${TX.fallas.tabla}</p>` +
        `<button type="button" class="boton chico" id="ms-reintentar">${TX.fallas.volver}</button></div>`;
      $("ms-reintentar").addEventListener("click", () => actualizar(false));
    }
  }

  // al cambiar de cargo se busca la misma elección, y si ese cargo no votó ese año, la más reciente
  function cambiarCargo(cargo) {
    const ahora = elec();
    const candidatas = IDX.elecciones.filter(e => e.cargo === cargo).sort((a, b) => b.anio - a.anio || (a.vuelta === "segunda" ? -1 : 1));
    // los gobernadores se votan en otros años según la provincia (Corrientes desde 2001): con una elegida, se busca la suya
    const suyas = cargo === "gobernador" && estado.p ? candidatas.filter(e => e.provincias.includes(estado.p)) : [];
    const misma = candidatas.find(e => e.anio === ahora.anio && e.vuelta === "general" && (!suyas.length || e.provincias.includes(estado.p))) || suyas[0] || candidatas[0];
    estado.e = misma.id;
    actualizar(false);
  }

  function buscarMesa() {
    const v = $("ms-num").value.trim().replace(/^0+(?=.)/, "").toUpperCase(), res = $("ms-num-res");
    if (!v || !estado.p) return;
    tablaProvincia(estado.e, estado.p).then(D => {
      const hallada = D.filas.filter(f => f.m === v);
      if (!hallada.length) { res.textContent = TX.buscar.nada(v, provNombre(estado.p)); return; }
      const f = hallada[0];
      Object.assign(estado, {s: f.s, c: f.c, m: f.m});
      actualizar(true);
    }).catch(() => { res.textContent = TX.buscar.falla; });
  }

  function escuchar() {
    $("ms-cargo").addEventListener("change", e => cambiarCargo(e.target.value));
    $("ms-eleccion").addEventListener("change", e => { estado.e = e.target.value; actualizar(false); });
    $("ms-prov").addEventListener("change", e => { Object.assign(estado, {p: e.target.value, s: "", c: "", m: ""}); actualizar(false); });
    $("ms-sec").addEventListener("change", e => { Object.assign(estado, {s: e.target.value, c: "", m: ""}); actualizar(false); });
    $("ms-cir").addEventListener("change", e => { Object.assign(estado, {c: e.target.value, m: ""}); actualizar(false); });
    $("ms-mesa").addEventListener("change", e => { estado.m = e.target.value; actualizar(false); });
    // sin <form>: 03 saca los formularios del sitio
    $("ms-num-ir").addEventListener("click", buscarMesa);
    $("ms-num").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); buscarMesa(); } });
    $("ms-resultado").addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.classList.contains("ms-ir")) {
        const d = b.dataset;
        if (d.p) Object.assign(estado, {p: d.p, s: "", c: "", m: ""});
        else if (d.s) Object.assign(estado, {s: d.s, c: "", m: ""});
        else if (d.c) Object.assign(estado, {c: d.c, m: ""});
        else if (d.m) estado.m = d.m;
        actualizar(true);
      } else if (b.classList.contains("ms-ir-el")) {
        estado.e = b.dataset.e;
        actualizar(true);
      }
    });
  }

  async function arrancar() {
    try {
      const r = await fetch(BASE + "indice.json");
      if (!r.ok) throw new Error(`indice.json: ${r.status}`);
      IDX = await r.json();
      if (!IDX.elecciones?.length) throw new Error("indice.json sin elecciones");
    } catch (e) {
      console.warn("Elecciones por mesa:", e);
      raiz.setAttribute("aria-busy", "false");
      $("ms-estado").textContent = TX.fallas.herramienta;
      $("ms-resultado").innerHTML = `<div class="ms-bloque ms-falla" role="alert"><p>${TX.fallas.indice}</p>` +
        `<a class="boton chico" href="">${TX.fallas.volver}</a></div>`;
      return;
    }
    const q = new URLSearchParams(location.search);
    const pedida = IDX.elecciones.find(e => e.id === q.get("e"));
    // sin pedido, la presidencial más reciente
    const inicial = pedida || IDX.elecciones.filter(e => e.cargo === "presidente").sort((a, b) => b.anio - a.anio || (a.vuelta === "segunda" ? -1 : 1))[0];
    estado.e = inicial.id;
    if (q.get("p") && IDX.provincias[q.get("p")]) {
      estado.p = q.get("p");
      if (q.get("s")) {
        estado.s = q.get("s");
        if (q.get("c")) {
          estado.c = q.get("c").toUpperCase();
          if (q.get("m")) estado.m = q.get("m").toUpperCase();
        }
      }
    }
    if (["part", "fuerza"].includes(q.get("ver"))) MAPA.ver = q.get("ver");
    if (q.get("pais")) estado.ext = q.get("pais");
    if (q.get("f")) MAPA.fuerza = q.get("f");
    escuchar();
    escucharMapa();
    actualizar(false);
  }
  arrancar();
})();
