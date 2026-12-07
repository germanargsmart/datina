// Parte de datina.js que usa solo salud.html (Salud): los textos y los gráficos de sus fichas. Plan técnico, fase 5 (25 de noviembre
// de 2026): 03_construir_sitio.py la publica en sitio/partes/salud.js, achicada como datina.js, y solo esa página la pide, antes de datina.js.
// Acá solo se anota: datina.js la corre con parte("salud") antes de cambiarVista, después de todos los gráficos del núcleo, así que tiene a
// mano todo lo que datina.js definió antes. Lleva, en el orden en que estaban, las entradas de esta página que estaban en los objetos grandes
// de datina.js (DIB, MED, TABLA_PROPIA, las notas de TX que no lee la lupa y, si hay, las de LEAD que no usa ningún texto del núcleo),
// dentro de un Object.assign, o de textosParte para los textos (los suma a TX y los escribe en su lugar), y los nombres que solo usan
// ellas. Quedan en datina.js los textos que la lupa lee de TX en todas las páginas (los que nombra el índice del sitio, con los de LEAD
// que usan) y lo que leen otras páginas. Lo que se declara acá adentro queda para esta parte.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["salud"] = () => {
// los textos de los gráficos de esta página (rótulos, cuadros al pasar el mouse y los textos que escribe un dibujo): en inglés,
// scripts/en/partes/salud.js los reemplaza por los suyos, con las mismas claves (docs/roadmap/INGLES.md). Los nombres de las provincias se
// comparan en castellano, como vienen en las tablas
const L = TXP.salud = {
  varones: "Varones", mujeres: "Mujeres", total: "Total",
  // en las fichas de suicidio, que cuentan desde los 5 años (en inglés, "Male" y "Female")
  varonesSui: "Varones", mujeresSui: "Mujeres",
  // "2012 a 2014" en la leyenda de las pesas
  tri: t => t,
  ocdeRef: (anio, v) => `Promedio OCDE ${anio}: ${n1(v)}`,
  pais: v => `País ${v}`,
  anios: v => n1(v) + " años",
  // suicidios: el mapa sin ranking (sin nombrar la más alta ni la más baja)
  suiNombre: "Suicidios por cada 100.000 habitantes de 5 años y más",
  suiExtra: r => `<br>${n0(r.casos)} ${r.casos === 1 ? "caso" : "casos"} en ${R.suicidio.anio}`,
  suicidios: "Suicidios", viales: "Viales", homicidios: "Homicidios", femicidios: "Femicidios",
  // la cobertura de salud
  osPrepaga: "Obra social o prepaga", planEstatal: "Plan estatal de salud", ninguna: "Ninguna", todoElPais: "Todo el país",
  coberturaTipo: (P, CT, ft) => `En el Censo 2022, el ${pct(P.obra_social_prepaga)} de las personas tenía obra social o prepaga, incluido el PAMI, ` +
    `el ${pct(P.plan_estatal)} solo un programa o plan estatal de salud y el ${pct(P.sin_cobertura)} ninguna de las dos. La obra social o prepaga ` +
    `iba del ${pct(CT.os_min[1])} en ${CT.os_min[0]} al ${pct(CT.os_max[1])} en ${CT.os_max[0]}, y el plan estatal, del ${pct(CT.plan_min[1])} en ` +
    `${CT.plan_min[0]} al ${pct(CT.plan_max[1])} en ${CT.plan_max[0]}.` + (ft ? ` En ${ft.territorio}, ${pct(ft.obra_social_prepaga)}, ${pct(ft.plan_estatal)} ` +
    `y ${pct(ft.sin_cobertura)}.` : ""),
  coberturaProv: fp => ` En ${fp.territorio}, el ${pct(fp.sin_cobertura)}.`,
  // la distancia de las escuelas rurales al hospital
  dhProv: (fp, k) => ` En ${fp.territorio}, la mitad de sus ${n0(fp.escuelas_rurales)} escuelas rurales queda a más de ${n1(fp[k])} km.`,
  dhCaba: " CABA no tiene escuelas rurales.",
  dhTip: d => `<b>${d.territorio}</b><br>${n0(d.escuelas_rurales)} escuelas rurales<br>La mitad, a más de ${n1(d.mediana_km_hospital)} km de un hospital ` +
    `público con internación (${pct(d.pct_mas_20_km)} a más de 20 km)<br>La mitad, a más de ${n1(d.mediana_km_terapia)} km de uno con terapia ` +
    `intensiva (${pct(d.pct_terapia_mas_100_km)} a más de 100 km)`,
  // los hospitales y los médicos
  hspProv: (fp, k, ti) => ` En ${fp.territorio}, ${n1(fp[k])} cada 100.000 habitantes (${n0(ti ? fp.con_terapia_intensiva : fp.hospitales)}).`,
  hspTip: d => `<b>${d.territorio}</b><br>${n1(d.hospitales_cada_100000)} hospitales públicos con internación cada 100.000 habitantes (${n0(d.hospitales)})<br>` +
    `${n1(d.terapia_cada_100000)} con terapia intensiva cada 100.000 (${n0(d.con_terapia_intensiva)})`,
  mdcProv: (fp, k) => ` En ${fp.territorio}, ${n1(fp[k])} cada 10.000 habitantes.`,
  mdcTip: d => `<b>${d.territorio}</b><br>${n1(d.activos_cada_10000)} médicos activos cada 10.000 habitantes (${n0(d.activos)})<br>` +
    `${n1(d.habilitados_cada_10000)} habilitados cada 10.000 (${n0(d.habilitados)})<br>${pct(d.pct_activos)} de los habilitados, activos`,
  // las causas de muerte y el tránsito
  cmTip: (d, f, k, g, mk) => `<b>${d.territorio}</b><br>${f(d[k])} muertes por año cada 100.000 habitantes, ajustada por edad` +
    (g === "total" ? `<br>${n0(d.tasa_bruta)} sin ajustar` : `<br>${pct(d[mk] / d.muertes * 100)} de las muertes de la provincia`) +
    `<br>${n0(d[mk])} muertes de ${CM.desde} a ${CM.hasta}`,
  trnSerieTip: d => `<b>${d.territorio}</b><br>${n0(d.muertes)} muertes en siniestros viales`,
  trnTip: d => `<b>${d.territorio}</b><br>${n1(d.cada_100000)} muertes por año cada 100.000 habitantes<br>${n0(d.muertes_por_anio)} muertes por año, ` +
    `promedio de ${TRN.desde} a ${TRN.hasta}`,
  // las causas de muerte de los bebés: el texto, con las correlaciones de al menos 0,4, y el nombre de cada grupo
  causaLab: x => x.lab,
  causas: (gk, sumaVida, fuertes) => {
    const causasSentido = (l, s) => l.length ? `la mortalidad por ${listaY(l.map(x => `${x.lab.toLowerCase()} (correlación de ${n2(x.r_cobertura)})`))} tiende a ser más ${s}` : "";
    return `Entre ${MC.anios[0]} y ${MC.anios[1]} murieron en el país ${n0(MC.muertes)} bebés antes de cumplir un año. ` +
      `El ${pct(gk.perinatales.pct)} murió por afecciones perinatales, como la prematurez y las complicaciones del embarazo y el parto, y el ${pct(gk.malformaciones.pct)}, por malformaciones congénitas. ` +
      `Las enfermedades respiratorias, las infecciosas y las causas externas, que suelen estar más ligadas a las condiciones de vida, sumaron el ${pct(sumaVida)}. ` +
      (fuertes.length ? `En las provincias con más población sin obra social, prepaga ni plan estatal de salud, ${listaY([causasSentido(fuertes.filter(x => x.r_cobertura > 0), "alta"), causasSentido(fuertes.filter(x => x.r_cobertura < 0), "baja")].filter(Boolean))}. ${fuertes.length > 1 ? "Esas relaciones no se ven en el gráfico y no prueban" : "Esa relación no se ve en el gráfico y no prueba"} que una cosa cause la otra.` : "");
  },
  // el dengue
  dgSerieTip: d => `<b>Temporada ${d.territorio}</b><br>${n0(d.casos)} casos confirmados` + (d.cada_100000 == null ? "" : `<br>${fDg(d.cada_100000)} cada 100.000 habitantes`),
  dgTemp: (t, pp, top, sin) => `En la temporada ${t} se confirmaron ${n0(pp.casos)} casos de dengue en el país, ${fDg(pp.cada_100000)} cada 100.000 habitantes. ` +
    `La tasa más alta fue la de ${top.territorio}, con ${fDg(top.cada_100000)}.` + (sin ? ` En ${sin === 1 ? "una jurisdicción" : `${sin} jurisdicciones`} no hubo casos confirmados.` : ""),
  dgProv: (fp, t) => `En ${fp.territorio} se confirmaron ${n0(fp.casos)} casos ${t === DG.juntas ? `de la temporada ${DG.prov_desde} a la ${DG.temp}` : `en la ${t}`}, ` +
    `${fDg(fp.cada_100000)} cada 100.000 habitantes. `,
  dgTip: d => `<b>${d.territorio}</b><br>${fDg(d.cada_100000)} casos cada 100.000 habitantes<br>${n0(d.casos)} casos confirmados`,
  // la vacuna triple viral
  ops: "95%, lo que recomienda la OPS", opsCorto: "95%", opsPais: "Lo que recomienda la OPS",
  dosis1: "Primera dosis", dosis2: "Segunda dosis",
  vcProv: fp => `En ${fp.territorio}, la primera dosis llegó al ${pct(fp.dosis1)} de los chicos de un año y la segunda, al ${pct(fp.dosis2)} ` +
    `de los que entraban a la escuela, en ${VC.anio}. `,
  vcTip: d => `<b>${d.territorio}</b><br>Primera dosis: ${pct(d.dosis1)}<br>Segunda dosis: ${pct(d.dosis2)}`,
  // el capítulo "De qué se muere" (7 de diciembre de 2026): las opciones de los selectores, como vienen en la tabla del ranking (en inglés,
  // el texto de cada opción sale de "valores", como el selector de causas de f-causas-muerte, porque se llenan antes de que llegue el inglés)
  crSexos: ["Todos", "Varones", "Mujeres"],
  crEdades: ["Todas las edades", "Menores de 15", "De 15 a 34", "De 35 a 64", "De 65 a 79", "80 y más"],
  // quiénes murieron, para el texto del ranking: "mujeres de 65 a 79 años"
  crQuien: (s, e) => ({"Todos": "personas", "Varones": "varones", "Mujeres": "mujeres"}[s]) +
    (e === "Todas las edades" ? "" : e === "Menores de 15" ? " menores de 15 años" : e === "80 y más" ? " de 80 años y más" : ` ${e.toLowerCase()} años`),
  // el texto del ranking de otro sexo u otra edad (el de todos y todas las edades es TX["causas-ranking"], con la misma función)
  crTexto: (tot, quien, top, poco) => dmRanking(tot, quien, top, poco),
  // los nombres largos de la lista, más cortos en las barras (el completo, en el cuadro y en la tabla)
  crCorto: l => ({"Infarto y otras enfermedades isquémicas del corazón": "Infarto y otras isquémicas",
    "Causas externas: accidentes, agresiones y lesiones intencionales": "Causas externas", "EPOC, asma y otras enfermedades crónicas de los pulmones": "EPOC, asma y otras crónicas",
    "Infecciones urinarias y otras de las vías urinarias": "Infecciones urinarias", "Cirrosis y otras enfermedades del hígado": "Cirrosis y otras del hígado",
    "Enfermedades de las válvulas del corazón": "Válvulas del corazón", "Causas del embarazo, el parto y el puerperio": "Embarazo, parto y puerperio",
    "Afecciones del período perinatal": "Afecciones perinatales", "Cáncer de vesícula y vías biliares": "Cáncer de vesícula",
    "Causas poco precisas": "Poco precisas, sin puesto"})[l] || l,
  crTip: (d, todos) => `<b>${d.causa}</b><br>${pct(d.pct)} de las muertes<br>${n0(d.muertes)} muertes<br>${n1(d.cada_100000)} cada 100.000 ` +
    (todos ? "habitantes" : "personas de ese sexo y esa edad"),
  // las columnas de "Ver tabla" del ranking
  crCols: ["puesto", "causa", "muertes", "% de las muertes", "cada 100.000 habitantes"],
  // los grupos de causas de la serie desde 1979 y de las edades
  grupo: {circulatorias: "Corazón y circulación", tumores: "Tumores", respiratorias: "Respiratorias", infecciosas: "Infecciosas", covid: "COVID-19",
    externas: "Causas externas", mal_definidas: "Mal definidas", perinatales_malformaciones: "Perinatales y malformaciones", otras: "Otras causas"},
  // el nombre que no entra a la derecha del gráfico en el celular
  grupoCorto: {circulatorias: "Corazón"},
  chUnidad: "cada 100.000 habitantes", chCie: "Desde acá, CIE-10", chCieCorto: "CIE-10",
  dsMuertes: "Muertes",
  // "De 20 a 24" en las barras de las edades
  ceEdad: e => e,
  // las causas poco precisas
  // (a la derecha del gráfico va el nombre corto: el completo está en el cuadro de arriba)
  ppTodas: "Todas las poco precisas", ppTodasCorto: "Todas", ppCardiaca: "Insuficiencia cardíaca", ppCardiacaCorto: "Cardíaca", ppMal: "Mal definidas", ppSepsis: "Sepsis",
  ppProv: fp => ` En ${fp.territorio}, el ${pct(fp.pct_poco_precisas)}.`,
  ppTip: d => `<b>${d.territorio}</b><br>${pct(d.pct_poco_precisas)} de las muertes con una causa poco precisa (${n0(d.poco_precisas)} de ` +
    `${n0(d.muertes)})<br>${pct(d.pct_mal_definidas)} con una causa mal definida`,
  ppColsProv: ["codigo_indec", "territorio", "muertes", "con causa poco precisa", "% poco precisas", "% mal definidas"],
  ppColsPais: ["año", "muertes", "con causa poco precisa", "% poco precisas", "% mal definidas", "% insuficiencia cardíaca",
    "% insuficiencia respiratoria", "% sepsis", "% paro cardíaco"],
};
textosParte({
  "causas-nota": `Porcentaje de las muertes de menores de un año de cada provincia según el grupo de causa (capítulos de la CIE-10), sumando ${R.mi_causas.anios[0]} a ${R.mi_causas.anios[1]} porque en las provincias chicas hay pocas muertes por año. Las provincias están ordenadas por su tasa de mortalidad infantil del período, de mayor a menor. ` +
    `Según la DEIS, en ${R.mi_causas.reducibles.anio} el ${pct(R.mi_causas.reducibles.neonatal)} de las muertes de menores de 28 días y el ${pct(R.mi_causas.reducibles.posneonatal)} de las de 28 días a 11 meses del país eran reducibles con prevención, diagnóstico o tratamiento oportunos. Ese dato no se publica por provincia y no se puede calcular con los datos abiertos, que traen solo los tres primeros caracteres del código de cada causa. ` +
    `Las correlaciones comparan la tasa de cada grupo de causas con el porcentaje de población sin obra social, prepaga ni plan estatal de salud del Censo 2022.`,
  "transito-nota": `Personas que murieron en siniestros viales según los registros de las policías y las fuerzas federales (SNIC, Ministerio de ` +
    `Seguridad), por la provincia donde ocurrió el hecho. Cada 100.000 habitantes con la población de ${TRN.anio_pob}, el año del medio. ` +
    `La Agencia Nacional de Seguridad Vial cuenta también a quienes mueren dentro de los 30 días del siniestro y da otros números. Las ` +
    `estadísticas vitales del Ministerio de Salud no sirven para comparar provincias: en CABA y en Buenos Aires la mayoría de las muertes por causas ` +
    `externas se registran sin decir si fueron en el tránsito.`,
  "causas-muerte-nota": `Tasas ajustadas por edad con el método directo: la tasa de cada grupo de edad de la provincia se pondera con la población del país de ${CM.anio_std} por edad, así se comparan provincias más jóvenes y más envejecidas. ` +
    `Promedio anual de ${CM.desde} a ${CM.hasta}, por provincia de residencia, con la causa básica de muerte agrupada por capítulos de la CIE-10. Las causas externas reúnen los accidentes, las agresiones y las lesiones intencionales. ` +
    `El ${pct(CM.mal_def_pais)} de las muertes del país tiene una causa mal definida, desde el ${pct(CM.mal_def_min_v)} en ${CM.mal_def_min} hasta el ${pct(CM.mal_def_max_v)} en ${CM.mal_def_max}: donde hay más causas mal definidas, las demás parecen más bajas de lo que son. ` +
    `Población: proyecciones del INDEC de cada año. Las muertes sin edad registrada (el ${pct(CM.sin_edad_pct)}) se reparten en proporción.`,
  "muertes-nota": `Cantidad de víctimas por año. Homicidios dolosos y muertes en siniestros viales según el mismo registro del SNIC. Femicidios: víctimas directas según el Registro Nacional de Femicidios de la Justicia Argentina. La figura se incorporó al Código Penal en diciembre de 2012 (Ley 26.791) y los datos abiertos del registro empiezan en ${R.femicidios.ini}. Incluye travesticidios y transfemicidios.`,
  "mortalidad-nota": `Defunciones de menores de un año por cada 1.000 nacidos vivos, según la provincia de residencia de la madre. En las provincias con pocos nacimientos la tasa de un solo año varía mucho, por eso se compara el promedio de tres años. El círculo claro marca ${mo.tri_base} y el lleno ${mo.tri_act}. La tabla descargable incluye también el valor de ${mo.anio}. La línea punteada violeta marca el promedio simple de los países de la OCDE en ${OC.mortalidad_infantil.anio}, según el Banco Mundial.`,
  "distancia-hospital-nota": `Distancia en línea recta, no por ruta: el ` +
    `viaje real es más largo. Las escuelas rurales (primarias y secundarias comunes del padrón oficial) sirven de marca de dónde vive la gente en ` +
    `el campo, y cada una cuenta una vez, tenga pocos o muchos alumnos. Los hospitales son los públicos con internación de la ficha de arriba y, ` +
    `en la otra vista, los que el registro clasifica con terapia intensiva. El más cercano puede estar en otra provincia. Las escuelas sin una ` +
    `ubicación confirmada no entran. La mediana es la distancia que deja a la mitad de las escuelas más cerca y a la otra mitad más lejos. CABA no ` +
    `tiene escuelas rurales.`,
  "hospitales-nota": `Hospitales públicos con internación del Registro Federal de ` +
    `Establecimientos de Salud del Ministerio de Salud: nacionales, provinciales, municipales, universitarios y mixtos, sin las residencias para ` +
    `personas mayores. Son los mismos del mapa de escuelas y hospitales de la página de cada provincia. Cuenta establecimientos, no camas: uno de ` +
    `cientos de camas en una ciudad grande vale lo mismo que uno de pocas camas en un pueblo. Las clínicas y los sanatorios privados no están, y ` +
    `en varias provincias tienen buena parte de las camas. Con terapia intensiva: los que el registro clasifica como de alto riesgo con terapia ` +
    `intensiva, una categoría que declara cada provincia. Cada 100.000 habitantes, con la población del INDEC de ${HSP.anio}.`,
  "medicos-nota": `Médicos por provincia de residencia, según el informe "Médicos activos en Argentina" del ` +
    `Observatorio Federal de Talento Humano en Salud del Ministerio de Salud. Habilitados: con matrícula vigente en la Red Federal de Registros de ` +
    `Profesionales de la Salud. Activos: los que alguna de seis fuentes administrativas de empleo, impuestos, jubilaciones y migraciones muestra ` +
    `trabajando. El informe no cuenta a los jubilados sin actividad, a los que emigraron ni a los que no tienen actividad registrada. Cada 10.000 ` +
    `habitantes, con la población del INDEC de ${MDC.anio}. Un médico puede atender en otra provincia que la de su residencia.`,
  "dengue-nota": `Casos confirmados de dengue, incluidos los de embarazadas, según la provincia donde vive cada persona, notificados al Sistema Nacional de ` +
    `Vigilancia de la Salud del Ministerio de Salud. La temporada va de la semana epidemiológica 31 de un año, a fines de julio o principios de agosto, a la 30 del ` +
    `siguiente, como en los boletines epidemiológicos del Ministerio: los casos se concentran entre el verano y el otoño. La tasa usa la población que proyecta el ` +
    `INDEC (base Censo 2022) para el año en que termina cada temporada, por eso empieza en la ${DG.prov_desde}. Los datos llegan hasta la semana ${DG.sem_ult} de ` +
    `${DG.anio_ult} y las semanas más recientes pueden sumar casos en las publicaciones siguientes.`,
  "vacunas-nota": `La triple viral protege contra el sarampión, las paperas y la rubéola. La primera dosis se da al año de vida y la segunda al entrar a la escuela, ` +
    `a los 5 años. Es una cobertura administrativa: las dosis que se aplicaron sobre la población que se estima para esa edad, así que puede pasar de 100% cuando se ` +
    `vacuna a chicos de otras provincias o la población estimada se queda corta. La Organización Panamericana de la Salud recomienda llegar al 95% de los chicos para ` +
    `frenar el sarampión. El archivo no trae el total del país: la evolución muestra la mediana de las 24 jurisdicciones, la que tiene tantas por encima como por debajo.`,
  "esperanza-nota": `Años que viviría en promedio una persona nacida en ${nv.ev_anio} si se mantuvieran las tasas de mortalidad por edad de ese año. El círculo claro marca a los varones y el lleno a las mujeres. El INDEC publica tablas para 2020, 2021 y 2022, y las de 2020 y 2021 reflejan la mortalidad de la pandemia de COVID-19. La línea punteada violeta marca el promedio simple de los países de la OCDE en ${OC.esperanza_vida.anio}, para ambos sexos, según el Banco Mundial.`,
  // el capítulo "De qué se muere" (7 de diciembre de 2026)
  "causas-ranking-nota": `Causa básica de las muertes registradas en el país en ${DM.ult}, agrupada en una lista de causas que no se superponen, adaptada de ` +
    `la que propone la Organización Panamericana de la Salud (Lineamientos básicos para el análisis de la mortalidad, 2017) y del método de Becker y ` +
    `otros (Boletín de la Organización Mundial de la Salud, 2006). No tienen puesto los rubros que juntan enfermedades distintas (otras causas, el ` +
    `${pct(DM.otras_pct)} de las muertes en ${DM.ult}) ni las causas poco precisas: los síntomas y estados mal definidos, incluida la causa ` +
    `desconocida (códigos R00 a R99 de la CIE-10), el paro cardíaco (I46), la insuficiencia cardíaca (I50), las complicaciones y descripciones mal ` +
    `definidas de enfermedad cardíaca (I51), la insuficiencia respiratoria (J96) y la sepsis (A40 y A41). Las causas externas van juntas: accidentes, agresiones, lesiones ` +
    `intencionales y las de intención no determinada. La tabla trae las muertes y la tasa cada 100.000 habitantes de cada sexo y edad, con la ` +
    `población que proyecta el INDEC para ${DM.ult}.`,
  "causas-historia-nota": `Tasa ajustada por edad con el método directo: la tasa de cada grupo de edad de cada año se pondera con la población ` +
    `del país de ${DM.anio_std}, así los años se comparan como si la población tuviera siempre las mismas edades. Los grupos de edad llegan hasta ` +
    `75 años y más, el último que la Argentina informó a la OMS en todos los años, y las tasas de los grupos de causas suman la de todas las ` +
    `causas. De ${DM.desde} a 2004 los datos son de la Base de Mortalidad de la Organización Mundial de la Salud, con lo que la DEIS le informa, ` +
    `y desde ${DM.deis_desde}, de la DEIS: en los años que comparten, el total difiere menos de 1%. Hasta 1996 las causas se clasifican con la ` +
    `CIE-9 y desde ${DM.cie10_desde}, con la CIE-10, y ese año los grupos cambian en parte por el cambio de clasificación: entre 1996 y ` +
    `${DM.cie10_desde}, las enfermedades del corazón y la circulación pasaron del ${pct(DM.corte.circulatorias.antes)} al ` +
    `${pct(DM.corte.circulatorias.despues)} de las muertes, las respiratorias del ${pct(DM.corte.respiratorias.antes)} al ` +
    `${pct(DM.corte.respiratorias.despues)} y las mal definidas del ${pct(DM.corte.mal_definidas.antes)} al ${pct(DM.corte.mal_definidas.despues)}, ` +
    `y los tumores (${pct(DM.corte.tumores.antes)} y ${pct(DM.corte.tumores.despues)}) casi no cambiaron. La COVID-19 tiene código propio desde ` +
    `2020. Otras causas reúne la diabetes y las demás endocrinas, las digestivas y el resto. Población: estimaciones del INDEC con base en el ` +
    `Censo 2001 de ${DM.desde} a 2009 (por sexo y edad cada cinco años, y los años del medio interpolados por Datina), con base en el Censo 2010 ` +
    `de 2010 a 2021 y con base en el Censo 2022 desde 2022: cada cambio de base puede mover un poco la tasa. Parte de la suba de las ` +
    `enfermedades respiratorias viene de cómo se completan los certificados: la neumonía sin especificar es uno de los códigos más registrados.`,
  "defunciones-siglo-nota": `Muertes ocurridas en el país cada año, según la serie histórica de la DEIS hasta ${DM.hist_serie} y, después, ` +
    `según las defunciones por causa de la DEIS, que dan el mismo total en los años que comparten. La serie histórica no trae datos de ` +
    `${DM.hueco[0]} a ${DM.hueco[DM.hueco.length - 1]}, y la línea se corta. No dice de qué se murió: las causas por año empiezan en ${DM.desde}. ` +
    `La historia larga sale de la bibliografía, con la obra y la página de cada cifra en la tabla de la bibliografía: Grushka, C. (2014), "Casi un ` +
    `siglo y medio de mortalidad en la Argentina", Revista Latinoamericana de Población 8(15), cuadros 2 y 6, y Accinelli, M. y Müller, M., "Un ` +
    `hecho inquietante: la evolución reciente de la mortalidad en la Argentina", Notas de Población 17, CELADE, cuadro 2. La mortalidad ajustada ` +
    `de Grushka usa la población de 1960. El Noroeste de Accinelli y Müller reúne a Tucumán, Salta y Jujuy, y Buenos Aires, a la Capital ` +
    `Federal y la provincia.`,
  "causas-edad-nota": `Suma de las muertes de ${DM.tri_desde} a ${DM.ult} por grupo de causa (capítulos de la CIE-10) y edad. Las afecciones del ` +
    `período perinatal y las malformaciones congénitas van juntas y aparte: son la mayor parte de las muertes de los menores de un año. Otras ` +
    `causas reúne la COVID-19, la diabetes y las demás endocrinas, las digestivas y el resto. Las muertes sin edad registrada no entran. El texto ` +
    `nombra la causa más frecuente de cada edad con la lista de la primera ficha del capítulo, que separa causas dentro de cada grupo.`,
  "poco-precisas-nota": `Causas poco precisas: los síntomas y estados mal definidos, incluida la causa desconocida (R00 a R99 de la CIE-10), el ` +
    `paro cardíaco (I46), la insuficiencia cardíaca (I50), las complicaciones y descripciones mal definidas de enfermedad cardíaca (I51), la insuficiencia respiratoria ` +
    `(J96) y la sepsis (A40 y A41). Dicen cómo murió una persona, no la enfermedad que empezó el proceso, que es lo que pide el certificado de ` +
    `defunción. La Organización Panamericana de la Salud las llama causas poco útiles, y el estudio de Carga Mundial de Enfermedad, códigos ` +
    `basura. Esta lista es corta a propósito: con una más amplia, Macchia y González Bernaldo de Quirós (Academia Nacional de Medicina) encuentran ` +
    `que casi la mitad de las muertes del país no tiene una causa suficientemente informativa. Por provincia de residencia, suma de los tres ` +
    `últimos años. La serie del país empieza en ${DM.cie10_desde}, con la CIE-10, y hasta 2004 sale de la Base de Mortalidad de la OMS.`,
  "cobertura-nota": `Personas en viviendas particulares según el Censo 2022 que no tenían obra social (incluido el ` +
    `PAMI), prepaga ni un programa o plan estatal de salud: dependían solo de los hospitales y centros de salud públicos, que atienden a todas las personas. ` +
    `El INDEC no publica estos totales provinciales en un archivo propio: se suman desde los resultados por radio censal, así que pueden diferir levemente de sus cuadros.`,
});
function piramide(el, cfg) {
  const data = cfg.data, fila = 22, angosto = el.clientWidth < 520;
  const C = lienzo(el, data.length * fila + 40, {t:30, r:10, b:10, l:10});
  const {g, iw} = C, centro = iw / 2, gap = angosto ? 34 : 44;
  const mx = d3.max(data, d => Math.max(d.pct_varones, d.pct_mujeres));
  const x = d3.scaleLinear().domain([0, mx]).range([0, centro - gap - 34]);
  const y = d3.scaleBand().domain(data.map(d => d.edad).reverse()).range([0, data.length*fila]).padding(.2);
  g.append("text").attr("x", centro - gap).attr("y", -12).attr("text-anchor","end").attr("class","etq-fuerte").attr("fill",css("--celeste-fuerte")).text(L.varonesSui);
  g.append("text").attr("x", centro + gap).attr("y", -12).attr("class","etq-fuerte").attr("fill",css("--sol-fuerte")).text(L.mujeresSui);
  const f = g.selectAll("g.f").data(data).join("g").attr("transform", d => `translate(0,${y(d.edad)})`);
  const v = f.append("rect").attr("x", d => centro - gap - x(d.pct_varones)).attr("width", d => x(d.pct_varones)).attr("height", y.bandwidth()).attr("rx", rBarra(y.bandwidth())).attr("fill", css("--celeste"));
  const m = f.append("rect").attr("x", centro + gap).attr("width", d => x(d.pct_mujeres)).attr("height", y.bandwidth()).attr("rx", rBarra(y.bandwidth())).attr("fill", css("--sol"));
  f.append("text").attr("x", centro).attr("y", y.bandwidth()/2).attr("dy",".35em").attr("text-anchor","middle").attr("class","etq-suave").text(d => d.edad.replace(" y más","+").replace("Menos de ","<"));
  const tv = f.append("text").attr("x", d => centro - gap - x(d.pct_varones) - 5).attr("y", y.bandwidth()/2).attr("dy",".35em").attr("text-anchor","end").attr("class","etq-suave").text(d => pct(d.pct_varones));
  const tm = f.append("text").attr("x", d => centro + gap + x(d.pct_mujeres) + 5).attr("y", y.bandwidth()/2).attr("dy",".35em").attr("class","etq-suave").text(d => pct(d.pct_mujeres));
  if (cfg.anim) {
    v.attr("x", centro - gap).attr("width", 0).transition().delay(escalon).duration(DUR_G).ease(EASE)
      .attr("x", d => centro - gap - x(d.pct_varones)).attr("width", d => x(d.pct_varones));
    m.attr("width", 0).transition().delay(escalon).duration(DUR_G).ease(EASE).attr("width", d => x(d.pct_mujeres));
    aparecer(tv, 500); aparecer(tm, 500);
  }
}
Object.assign(DIB, {
  mortalidad: a => pesas(G("mortalidad"), {anim:a, data: T.mortalidad_infantil_provincias, a:"tmi_base", b:"tmi_actual", la: L.tri(mo.tri_base), lb: L.tri(mo.tri_act),
    mejor: "baja", pais: [mo.pais_base, mo.pais_act],
    vf: n1, af: v => v, ref: OC.mortalidad_infantil.ocde, refLab: L.ocdeRef(OC.mortalidad_infantil.anio, OC.mortalidad_infantil.ocde)}),
  suicidio: a => lineas(G("suicidio"), {anim:a, data: T.suicidio_serie, x:"anio", y0:0, vf: n1, yf: v => v,
    series:[{k:"tasa_varones", lab:L.varonesSui, c:NAR, w:2}, {k:"tasa", lab:L.total, c:css("--ink"), w:2.6}, {k:"tasa_mujeres", lab:L.mujeresSui, c:FRI, w:2}]}),
  // un mapa en lugar de las barras de mayor a menor (decisión del autor del 24 de noviembre de 2026)
  "suicidio-prov": a => mapaProv(G("suicidio-prov"), {anim: a, filas: T.suicidio_provincias, k: "tasa", nombre: L.suiNombre, vf: n1, extra: L.suiExtra}),
  edad: a => piramide(G("edad"), {anim:a, data: T.suicidio_edad_sexo}),
  muertes: a => lineas(G("muertes"), {anim:a, data: T.muertes_violentas, x:"anio", y0:0,
    series:[{k:"suicidios", lab:L.suicidios, c:NAR, w:3}, {k:"siniestros_viales", lab:L.viales, c:FRI}, {k:"homicidios", lab:L.homicidios, c:GRIS},
      {k:"femicidios", lab:L.femicidios, c:css("--rojo"), w:2.4}]}),
  esperanza: a => pesas(G("esperanza"), {anim:a, data: T.esperanza_vida_provincias, a:"varones", b:"mujeres", la:L.varones, lb:L.mujeres,
    vf: L.anios, af: v => v, x0: 66, ref: OC.esperanza_vida.ocde, refLab: L.ocdeRef(OC.esperanza_vida.anio, OC.esperanza_vida.ocde),
    pais: [nv.ev_v, nv.ev_m]}),
  // la cobertura de salud (plan de mejora, etapa 4): la misma tabla del censo, en su ficha de Salud
  cobertura: a => {
    $("cobertura-ley").hidden = MED.cobertura !== "tipo";
    // por tipo (14 de noviembre de 2026): las tres respuestas del censo, de la provincia con más obra social o prepaga a la que menos
    if (MED.cobertura === "tipo") return conTablas("cobertura", ["cobertura_tipo_provincias"], b => {
      const CT = R.cobertura_tipo, P = CT.pais, ft = T.cobertura_tipo_provincias.find(r => r.codigo_indec === prov);
      const cl = [{k: "obra_social_prepaga", lab: L.osPrepaga, c: css("--celeste-fuerte")},
        {k: "plan_estatal", lab: L.planEstatal, c: css("--sol"), texto: css("--ink")},
        {k: "sin_cobertura", lab: L.ninguna, c: css("--celeste"), texto: css("--ink")}];
      leyenda("cobertura-ley", cl);
      $t("cobertura").textContent = L.coberturaTipo(P, CT, ft);
      apiladasH(G("cobertura"), {anim: b, claves: cl, valF: n1, data: [{...P, codigo_indec: "00", territorio: L.todoElPais}, ...T.cobertura_tipo_provincias]});
      G("cobertura").resaltar = null;
    })(a);
    const fp = T.censo2022_provincias.find(r => r.codigo_indec === prov);
    let txt = TX.cobertura;
    if (fp && fp.territorio !== nv.censo_top.sin_cobertura[0] && fp.territorio !== nv.censo_low.sin_cobertura[0]) txt += L.coberturaProv(fp);
    $t("cobertura").textContent = txt;
    barrasH(G("cobertura"), {anim: a, data: T.censo2022_provincias, k: "sin_cobertura", ref: nv.censo.sin_cobertura, refLab: L.pais(pct(nv.censo.sin_cobertura)),
      vf: pct, af: v => n0(v) + "%"});
  },
});
Object.assign(MED, {
  medicos: "activos",
  hospitales: "hospitales",
  "distancia-hospital": "hospital",
});
Object.assign(DIB, {
  // la distancia de las escuelas rurales al hospital público más cercano (fase 3 de docs/roadmap/ESTABLECIMIENTOS.md, 9 de noviembre de 2026):
  // cada provincia con la línea del país. CABA no tiene escuelas rurales
  "distancia-hospital": a => {
    const v = MED["distancia-hospital"], ti = v === "terapia", k = ti ? "mediana_km_terapia" : "mediana_km_hospital", pais = ti ? DHO.pais_ti : DHO.pais;
    const fp = T.distancia_hospital_provincias.find(r => r.codigo_indec === prov);
    const nombrados = ti ? [DHO.top_ti[0], DHO.top2_ti[0], DHO.bajo_ti[0]] : [DHO.top[0], DHO.top2[0], DHO.bajo[0], ...DHO.pocas.map(x => x[0])];
    let txt = LEAD["distancia-hospital"](v);
    if (fp && !nombrados.includes(fp.territorio))
      txt += L.dhProv(fp, k);
    else if (prov === "02") txt += L.dhCaba;
    $t("distancia-hospital").textContent = txt;
    barrasH(G("distancia-hospital"), {anim: a, data: T.distancia_hospital_provincias, k, vf: n1, af: n0, ref: pais, refLab: L.pais(`${n1(pais)} km`), tip: L.dhTip});
  },
  // los hospitales públicos por provincia (fase 3 de docs/roadmap/ESTABLECIMIENTOS.md, 9 de noviembre de 2026): cada provincia con la línea del país
  hospitales: a => {
    const v = MED.hospitales, ti = v === "terapia", k = `${v}_cada_100000`, pais = ti ? HSP.pais_ti : HSP.pais;
    const fp = T.hospitales_provincias.find(r => r.codigo_indec === prov);
    const nombrados = ti ? [HSP.top_ti[0], HSP.bajo_ti[0]] : [HSP.top[0], HSP.top2[0], HSP.bajo[0], HSP.bajo2[0]];
    let txt = LEAD.hospitales(v);
    if (fp && !nombrados.includes(fp.territorio))
      txt += L.hspProv(fp, k, ti);
    $t("hospitales").textContent = txt;
    barrasH(G("hospitales"), {anim: a, data: T.hospitales_provincias, k, vf: n1, af: ti ? n1 : n0, ref: pais, refLab: L.pais(n1(pais)), tip: L.hspTip});
  },
  medicos: a => {
    const v = MED.medicos, k = `${v}_cada_10000`, pais = v === "habilitados" ? MDC.pais_hab : MDC.pais;
    const fp = T.medicos_provincias.find(r => r.codigo_indec === prov);
    let txt = LEAD.medicos(v);
    if (fp && ![MDC.top[0], MDC.top2[0], MDC.bajo[0], MDC.bajo2[0], MDC.inactivos_max[0]].includes(fp.territorio))
      txt += L.mdcProv(fp, k);
    $t("medicos").textContent = txt;
    barrasH(G("medicos"), {anim: a, data: T.medicos_provincias, k, vf: n1, af: n0, ref: pais, refLab: L.pais(n1(pais)), tip: L.mdcTip});
  },
});
DIB["causas-muerte"] = a => {
  const g = MED["causas-muerte"], k = "tasa_" + g, filas = T.causas_muerte_provincias, pais = filas.find(r => r.codigo_indec === "00");
  const f = v => v >= 100 ? n0(v) : n1(v), mk = g === "total" ? "muertes" : "muertes_" + g;
  barrasH(G("causas-muerte"), {anim: a, data: filas.filter(r => r.codigo_indec !== "00"), k, vf: f, af: n0, ref: pais[k], refLab: L.pais(f(pais[k])),
    tip: d => L.cmTip(d, f, k, g, mk)});
};
// muertes en el tránsito por provincia, con la línea del país, o las del país por año
MED.transito = "prov";
DIB.transito = conTablas("transito", () => MED.transito === "serie" ? ["transito_pais"] : [], a => {
  const el = G("transito");
  $t("transito").textContent = MED.transito === "serie" ? TX["transito-serie"] : TX.transito;
  if (MED.transito === "serie") return barrasH(el, {anim: a, sinOrden: true, vf: n0, af: ejeMil, l: 60, lAngosto: 48, k: "muertes",
    data: T.transito_pais.map(r => ({codigo_indec: "a" + r.anio, territorio: String(r.anio), muertes: r.muertes})),
    tip: L.trnSerieTip});
  const filas = T.transito_provincias, pais = filas.find(r => r.codigo_indec === "00");
  barrasH(el, {anim: a, data: filas.filter(r => r.codigo_indec !== "00"), k: "cada_100000", vf: n1, af: n0, ref: pais.cada_100000,
    refLab: L.pais(n1(pais.cada_100000)), tip: L.trnTip});
});
const CAUSA_COL = {perinatales: "#2C74B5", malformaciones: "#74ACDF", respiratorias: "#F6B40E", infecciosas: "#D9453B", externas: "#7A1F2B", mal_definidas: "#C3CAD2", otras: "#E4E9EF"};
DIB.causas = conTablas("causas", ["mortalidad_infantil_causas"], a => {
  const gr = MC.grupos, gk = Object.fromEntries(gr.map(x => [x.k, x]));
  const vida = ["respiratorias", "infecciosas", "externas"], sumaVida = d3.sum(vida, k => gk[k].pct);
  // las relaciones de al menos 0,4, para un lado o para el otro: con más población sin cobertura, cada causa sube o baja
  const fuertes = gr.filter(x => Math.abs(x.r_cobertura) >= .4).sort((p, q) => Math.abs(q.r_cobertura) - Math.abs(p.r_cobertura));
  document.querySelector('[data-t="causas"]').textContent = L.causas(gk, sumaVida, fuertes);
  const cl = gr.map(x => ({k: x.k, lab: L.causaLab(x), c: CAUSA_COL[x.k], texto: ["#F6B40E", "#74ACDF", "#C3CAD2", "#E4E9EF"].includes(CAUSA_COL[x.k]) ? "#18212B" : "#fff"}));
  document.getElementById("causas-ley").innerHTML = cl.map(k => `<span><i style="background:${k.c}"></i>${k.lab}</span>`).join("");
  const filas = T.mortalidad_infantil_causas, pais = filas.find(d => d.codigo_indec === "00");
  apiladasH(G("causas"), {anim: a, claves: cl, data: [pais, ...filas.filter(d => d.codigo_indec !== "00").sort((p, q) => q.tasa - p.tasa)]});
});
// dengue (plan de mejora, sección 10): la tasa por provincia de las temporadas juntas o de una, y los casos del país por temporada
MED.dengue = "provincias";
const dgFilas = () => T.dengue_provincias.filter(r => r.temporada === MED["dengue-temp"]);
DIB.dengue = conTablas("dengue", ["dengue_provincias"], a => {
  const v = MED.dengue, el = G("dengue");
  $("dg-elige").hidden = v === "serie";
  refrescarTabla("f-dengue");
  if (v === "serie") {
    $t("dengue").textContent = TX["dengue-serie"];
    return barrasH(el, {anim: a, data: T.dengue_pais.map(r => ({codigo_indec: r.temporada, territorio: r.temporada, casos: r.casos, cada_100000: r.cada_100000})),
      k: "casos", sinOrden: true, vf: n0, af: ejeMil, l: 90, lAngosto: 72,
      tip: L.dgSerieTip});
  }
  const t = MED["dengue-temp"], filas = dgFilas(), fp = filas.find(r => r.codigo_indec === prov);
  const pp = T.dengue_pais.find(r => r.temporada === t), pais = t === DG.juntas ? DG.pais_100000_juntas : pp.cada_100000;
  const top = [...filas].sort((x, y) => y.cada_100000 - x.cada_100000)[0], sin = filas.filter(r => r.casos === 0).length;
  const txt = t === DG.juntas ? TX.dengue : L.dgTemp(t, pp, top, sin);
  $t("dengue").textContent = (fp ? L.dgProv(fp, t) : "") + txt;
  barrasH(el, {anim: a, data: filas, k: "cada_100000", vf: fDg, af: n0, ref: pais, refLab: L.pais(fDg(pais)), tip: L.dgTip});
});
// "Ver tabla" del dengue: la temporada elegida por provincia, o el país por temporada
TABLA_PROPIA["f-dengue"] = () => cargarTabla("dengue_provincias").then(() => MED.dengue === "serie"
  ? T.dengue_pais.map(r => ({temporada: r.temporada, casos: r.casos, "casos cada 100.000 habitantes": r.cada_100000}))
  : dgFilas().map(r => ({codigo_indec: r.codigo_indec, territorio: r.territorio, temporada: r.temporada, casos: r.casos, "casos cada 100.000 habitantes": r.cada_100000})));
// vacuna triple viral (plan de mejora, sección 10): cada dosis por provincia, con la línea del 95%, y la mediana de las 24 jurisdicciones por año
MED.vacunas = "dosis1";
DIB.vacunas = a => {
  const v = MED.vacunas, el = G("vacunas"), fp = T.vacunas_provincias.find(r => r.codigo_indec === prov);
  refrescarTabla("f-vacunas");
  if (v === "serie") {
    $t("vacunas").textContent = TX["vacunas-serie"];
    return lineas(el, {anim: a, data: T.vacunas_serie, x: "anio", y0: 0, vf: pct, yf: v => n0(v) + "%", ref: 95, refLab: L.ops, refLabCorto: L.opsCorto,
      series: [{k: "mediana_dosis1", lab: L.dosis1, c: css("--celeste-fuerte"), w: 3}, {k: "mediana_dosis2", lab: L.dosis2, c: FRI, w: 2.4}]});
  }
  $t("vacunas").textContent = (fp ? L.vcProv(fp) : "") + TX[v === "dosis1" ? "vacunas" : "vacunas-2"];
  barrasH(el, {anim: a, data: T.vacunas_provincias, k: v, vf: pct, af: v => n0(v) + "%", ref: 95, refLab: L.ops, paisLab: L.opsPais, tip: L.vcTip});
};
TABLA_PROPIA["f-vacunas"] = () => Promise.resolve(MED.vacunas === "serie"
  ? T.vacunas_serie.map(r => ({año: r.anio, "primera dosis, mediana (%)": r.mediana_dosis1, "segunda dosis, mediana (%)": r.mediana_dosis2,
      "jurisdicciones debajo del 95%, primera dosis": r.bajo_95_dosis1, "jurisdicciones debajo del 95%, segunda dosis": r.bajo_95_dosis2}))
  : T.vacunas_provincias.map(r => ({codigo_indec: r.codigo_indec, territorio: r.territorio, "primera dosis (%)": r.dosis1, "segunda dosis (%)": r.dosis2})));
/* El capítulo "De qué se muere" (7 de diciembre de 2026, docs/roadmap/CAUSAS_MUERTE.md): las cinco fichas nuevas. Sus tablas son diferidas
   (03_construir_sitio.py): se bajan al dibujar. Los textos iniciales están en TX (datina.js), que escribe al elegir otra vista o la misma función */
// el ranking: las causas de la lista de un sexo y una edad, de la más frecuente a la menos, y las poco precisas aparte, sin puesto
const crOpcion = v => `<option value="${v}">${IDIOMA === "en" ? EN.val(v) : v}</option>`;
$("cr-sexo").innerHTML = L.crSexos.map(crOpcion).join("");
$("cr-edad").innerHTML = L.crEdades.map(crOpcion).join("");
["cr-sexo", "cr-edad"].forEach(id => $(id).addEventListener("change", () => cambiarVista("causas-ranking")));
const crFilas = () => (T.causas_muerte_ranking || []).filter(r => r.sexo === ($("cr-sexo").value || "Todos") && r.edad === ($("cr-edad").value || "Todas las edades"));
DIB["causas-ranking"] = conTablas("causas-ranking", ["causas_muerte_ranking"], a => {
  const s = $("cr-sexo").value || "Todos", e = $("cr-edad").value || "Todas las edades", todos = s === "Todos" && e === "Todas las edades";
  const filas = crFilas(), top = filas.filter(r => r.puesto != null).sort((p, q) => p.puesto - q.puesto), poco = filas.find(r => r.puesto == null && /precisas/.test(r.causa));
  $t("causas-ranking").textContent = todos ? TX["causas-ranking"] : L.crTexto(d3.sum(filas, r => r.muertes), L.crQuien(s, e), top.map(r => ({lab: r.causa, pct: r.pct})), poco ? poco.pct : 0);
  refrescarTabla("f-causas-ranking");
  const data = [...top.slice(0, 15), ...(poco ? [poco] : [])].map((r, i) => ({...r, codigo_indec: "c" + i, territorio: (r.puesto != null ? r.puesto + ". " : "") + L.crCorto(r.causa)}));
  barrasH(G("causas-ranking"), {anim: a, data, k: "pct", sinOrden: true, marcar: new Set(), vf: pct, af: v => n0(v) + "%", l: 230, lAngosto: 156, nt: 4,
    color: d => d.puesto == null ? CAUSA_COL.mal_definidas : css("--celeste"), tip: d => L.crTip(d, todos)});
});
TABLA_PROPIA["f-causas-ranking"] = () => cargarTabla("causas_muerte_ranking").then(() => crFilas().sort((p, q) => (p.puesto ?? 99) - (q.puesto ?? 99))
  .map(r => Object.fromEntries(L.crCols.map((c, i) => [c, [r.puesto, r.causa, r.muertes, r.pct, r.cada_100000][i]]))));
// la serie desde 1979: áreas apiladas por grupo de causa, en tasa ajustada por edad (que suma la de todas las causas) o en % de las muertes
MED["causas-historia"] = "tasa";
const CH_JUNTA = {endocrinas: "otras", digestivas: "otras"};
const chSeries = () => [
  {k: "circulatorias", c: css("--celeste-fuerte")}, {k: "tumores", c: css("--celeste"), ct: "--celeste-fuerte"}, {k: "respiratorias", c: css("--sol"), ct: "--sol-texto"},
  {k: "infecciosas", c: css("--sol-fuerte"), ct: "--sol-texto"}, {k: "covid", c: css("--ink")}, {k: "externas", c: CAUSA_COL.externas},
  {k: "mal_definidas", c: CAUSA_COL.mal_definidas, ct: "--muted"}, {k: "otras", c: CAUSA_COL.otras, ct: "--muted"}].map(s => ({...s, lab: L.grupo[s.k], corto: L.grupoCorto[s.k]}));
DIB["causas-historia"] = conTablas("causas-historia", ["causas_muerte_serie"], a => {
  const v = MED["causas-historia"], k = v === "pct" ? "pct" : "tasa_ajustada", series = chSeries();
  $t("causas-historia").textContent = TX[v === "pct" ? "causas-historia-pct" : "causas-historia"];
  leyenda("ch-ley", series);
  const data = [...d3.group(T.causas_muerte_serie.filter(r => r.grupo !== "total"), r => r.anio)].map(([anio, fs]) => {
    const o = {anio}; series.forEach(s => { o[s.k] = 0; });
    fs.forEach(r => { const g = CH_JUNTA[r.grupo] || r.grupo; o[g] += r[k]; });
    return o;
  }).sort((p, q) => p.anio - q.anio);
  areasApiladas(G("causas-historia"), {anim: a, data, x: "anio", series, vf: v === "pct" ? pct : n0, yf: v === "pct" ? (x => n0(x) + "%") : n0,
    unidad: v === "pct" ? "" : L.chUnidad, eventos: [{x: DM.cie10_desde, lab: L.chCie, corto: L.chCieCorto}]});
});
// las muertes por año desde 1914, con el hueco de la fuente
DIB["defunciones-siglo"] = conTablas("defunciones-siglo", ["defunciones_1914"], a => lineas(G("defunciones-siglo"), {anim: a, data: T.defunciones_1914,
  x: "anio", y0: 0, huecos: true, vf: n0, yf: ejeMil, series: [{k: "muertes", lab: L.dsMuertes, c: css("--celeste-fuerte"), w: 3}]}));
// de qué se muere a cada edad: los grupos de causa en cada grupo de edad
DIB["causas-edad"] = conTablas("causas-edad", ["causas_muerte_edades"], a => {
  const cl = [{k: "circulatorias", c: css("--celeste-fuerte")}, {k: "tumores", c: css("--celeste"), texto: css("--ink")}, {k: "respiratorias", c: css("--sol"), texto: css("--ink")},
    {k: "infecciosas", c: css("--sol-fuerte")}, {k: "externas", c: CAUSA_COL.externas}, {k: "perinatales_malformaciones", c: css("--muted")},
    {k: "mal_definidas", c: CAUSA_COL.mal_definidas, texto: css("--ink")}, {k: "otras", c: CAUSA_COL.otras, texto: css("--ink")}].map(x => ({...x, lab: L.grupo[x.k]}));
  leyenda("ce-ley", cl);
  const data = T.causas_muerte_edades.map(r => ({codigo_indec: r.edad, territorio: L.ceEdad(r.edad), circulatorias: r.pct_circulatorias, tumores: r.pct_tumores,
    respiratorias: r.pct_respiratorias, infecciosas: r.pct_infecciosas, externas: r.pct_externas, perinatales_malformaciones: r.pct_perinatales_malformaciones,
    mal_definidas: r.pct_mal_definidas, otras: r.pct_otras + r.pct_covid + r.pct_endocrinas + r.pct_digestivas}));
  apiladasH(G("causas-edad"), {anim: a, claves: cl, data, sinProv: true, fuerte: () => false, izq: angosto => angosto ? 92 : 110});
});
// las causas poco precisas por provincia, con la línea del país, o las del país por año
MED["poco-precisas"] = "prov";
DIB["poco-precisas"] = conTablas("poco-precisas", () => [MED["poco-precisas"] === "serie" ? "causas_poco_precisas_pais" : "causas_poco_precisas_provincias"], a => {
  const el = G("poco-precisas");
  refrescarTabla("f-poco-precisas");
  if (MED["poco-precisas"] === "serie") {
    $t("poco-precisas").textContent = TX["poco-precisas-serie"];
    return lineas(el, {anim: a, data: T.causas_poco_precisas_pais, x: "anio", y0: 0, vf: pct, yf: v => n0(v) + "%",
      series: [{k: "pct_poco_precisas", lab: L.ppTodas, corto: L.ppTodasCorto, c: css("--celeste-fuerte"), w: 3}, {k: "pct_insuficiencia_cardiaca", lab: L.ppCardiaca, corto: L.ppCardiacaCorto, c: FRI},
        {k: "pct_mal_definidas", lab: L.ppMal, c: css("--ink"), w: 2}, {k: "pct_sepsis", lab: L.ppSepsis, c: CAUSA_COL.externas, w: 2}]});
  }
  const filas = T.causas_poco_precisas_provincias, pais = filas.find(r => r.codigo_indec === "00"), fp = filas.find(r => r.codigo_indec === prov);
  $t("poco-precisas").textContent = TX["poco-precisas"] + (fp && ![DM.poco_max, DM.poco_min].includes(fp.territorio) ? L.ppProv(fp) : "");
  barrasH(el, {anim: a, data: filas.filter(r => r.codigo_indec !== "00"), k: "pct_poco_precisas", vf: pct, af: v => n0(v) + "%", ref: pais.pct_poco_precisas,
    refLab: L.pais(pct(pais.pct_poco_precisas)), tip: L.ppTip});
});
TABLA_PROPIA["f-poco-precisas"] = () => cargarTabla(MED["poco-precisas"] === "serie" ? "causas_poco_precisas_pais" : "causas_poco_precisas_provincias").then(() =>
  MED["poco-precisas"] === "serie"
    ? T.causas_poco_precisas_pais.map(r => Object.fromEntries(L.ppColsPais.map((c, i) => [c, [r.anio, r.muertes, r.poco_precisas, r.pct_poco_precisas, r.pct_mal_definidas,
        r.pct_insuficiencia_cardiaca, r.pct_insuficiencia_respiratoria, r.pct_sepsis, r.pct_paro_cardiaco][i]])))
    : T.causas_poco_precisas_provincias.map(r => Object.fromEntries(L.ppColsProv.map((c, i) => [c, [r.codigo_indec, r.territorio, r.muertes, r.poco_precisas,
        r.pct_poco_precisas, r.pct_mal_definidas][i]]))));
};
