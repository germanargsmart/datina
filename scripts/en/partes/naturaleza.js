// La página Naturaleza en inglés (docs/roadmap/INGLES.md, etapa 4): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/naturaleza.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/naturaleza.js y lo pide sitio/en/naturaleza.html después de nucleo.js y comun.js, antes de datina.js. Los
// textos fijos de las fichas y de la página van en scripts/en/textos.json. Solo textos: los gráficos son los del castellano, que leen sus
// rótulos de TXP.naturaleza. Los lugares de la Antártida van con el nombre argentino primero y el internacional entre paréntesis la primera
// vez (decisión del autor del 9 de diciembre de 2026: "25 de Mayo Island (King George Island)")
(() => {
const {per, nom, mes, lista, frente, val, Mayus, art} = EN;
// un país dentro de una oración, con su artículo ("the United States")
const pais = s => art(val(s));
// "21st", "15th"
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ({1: "st", 2: "nd", 3: "rd"})[n % 10] || "th");
// "Calilegua (Jujuy)": el área con su provincia en inglés ("Nahuel Huapi (Neuquén and Río Negro)")
const area = s => String(s).replace(/^(.*) \((.+)\)$/, (m, a, p) => `${a} (${lista(p.split(" y ").map(nom))})`);
// "Iguazú y Nahuel Huapi" (los dos primeros parques)
const yLista = s => lista(String(s).split(" y "));
// lo que va del año de las visitas, con las dos formas que arma 02: "En enero de 2026" o "Entre enero y abril de 2026"
const entre = s => { const m = String(s).match(/^(?:En (\S+)|Entre enero y (\S+)) de (\d{4})$/), i = m && MESES.indexOf(m[1] || m[2]);
  if (!m || i < 0) throw new Error(`datina, inglés: "${s}" no es "En mes de año" ni "Entre enero y mes de año" (naturaleza)`);
  return m[1] ? `In ${mes(i + 1)} ${m[3]}` : `From January through ${mes(i + 1)} ${m[3]}`; };
// las especies de la pesca dentro de una oración: en minúscula salvo el gentilicio ("Argentine hake", "red shrimp")
const especie = s => { const e = val(s); return /^Argentine /.test(e) ? e : e[0].toLowerCase() + e.slice(1); };
// los sectores del inventario de gases dentro de una oración (GEI_FRASE y GEI_SEC4 en castellano)
const FRASE = {energia: "energy", agro: "agriculture and livestock", tierra: "land use", procesos: "industrial processes", residuos: "waste",
  ind: "emissions from industrial processes and waste"};
// las especies en las líneas del gráfico de la pesca, cortas ("Merluza" en castellano)
const ESPECIE_CORTA = {"Merluza argentina": "Hake", "Calamar argentino": "Squid", "Langostino": "Red shrimp"};
// "1991–2020" en las oraciones
const ref = "1991–2020";
// los cinco sectores del inventario, en el orden de GEI_SEC de la parte castellana (que no se ve desde acá)
const SEC = ["energia", "agro", "tierra", "procesos", "residuos"];

// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => ({
  protegida: `In ${nt.anio}, there were ${n0(nt.areas)} national, provincial and internationally designated protected areas. They covered ` +
    `${n1(nt.ha_millones)} million hectares of land, about ${n0(nt.m2_pais)} square meters (m²) per resident. ${nom(nt.top)} had ${pct(nt.top_v)} ` +
    `of its land protected${frente(nt.top_v, nt.pct)}, and ${nom(nt.low)}, ${pct(nt.low_v)}${frente(nt.low_v, nt.pct)}. Per resident, protected land ` +
    `ranges from ${n0(nt.m2_top_v)} m² in ${nom(nt.m2_top)} to ${n1(nt.m2_low_v)} m² in ${nom(nt.m2_low)}. The source adds up the area of each ` +
    `designation, so the same place can be counted more than once.`,
  parques: `The first national parks, ${yLista(nt.pn_primeras)}, were created in ${nt.pn_primera_anio}. Today the protected areas of the National ` +
    `Parks Administration total ${n1(nt.pn_total_millones)} million hectares: ${n1(nt.pn_terr_millones)} million on land and ` +
    `${n1(nt.pn_mar_millones)} million at sea. The largest on land is ${nt.pn_mayor}, created in ${nt.pn_mayor_anio}, with ${n0(nt.pn_mayor_ha)} ` +
    `hectares. The newest is ${nt.pn_ultima}, from ${nt.pn_ultima_anio}.`,
  especies: `The national protected area with the second-most animal species recorded is ${area(nt.esp_2)}, with ${n0(nt.esp_2_v)}. The number ` +
    `also depends on how much each area has been studied: the oldest and most researched accumulate more records, so it does not measure on its ` +
    `own how many species live there.`,
  visitas: `In ${nt.vis_anio}, ${pct(nt.vis_nr_pct)} of visits to national parks were by people who do not live in Argentina. The series peaked in ` +
    `${nt.vis_max_anio}, with ${n0(nt.vis_max)} visits, and hit its low in ${nt.vis_min_anio}, with ${n0(nt.vis_min)}. ${entre(nt.ytd_frase)}, ` +
    `according to this source, visits ${nt.ytd_var < 0 ? "fell" : "rose"} ${pct(Math.abs(nt.ytd_var))} from the same months a year earlier. The tab for each park uses another source, the ` +
    `Secretariat of Tourism and Environment's dashboard, and its year-to-date comparison can give a different result.`,
  cumbres: `Next is ${nt.cu_2}, in ${nom(nt.cu_2_prov)}, at ${n0(nt.cu_2_v)} meters: ${n0(nt.cu_dif)} lower. Of the ${nt.cu_n} peaks on the IGN's table, ` +
    `${nt.cu_prov_top_n} are in ${nom(nt.cu_prov_top)}, and the rest in ${nt.cu_provs - 1} other provinces. All are higher than ` +
    `${n0(Math.floor(nt.cu_ult_v / 100) * 100)} meters: the lowest on the table, ${nt.cu_ult}, is ${n0(nt.cu_ult_v)}.`,
  glaciares: `${nom(cu.gl_top)} has ${n0(cu.gl_top_v)} inventoried glaciers and ${nom(cu.gl_2)}, ${n0(cu.gl_2_v)}, according to the National ` +
    `Glacier Inventory. Together they account for ${pct((cu.gl_top_v + cu.gl_2_v) / cu.gl_total * 100)} of the country's inventoried glaciers. ` +
    `The figure counts glaciers, not their area: a province with many small glaciers can have less ice than one with a few large ones.`,
  "ant-mapa": `The Council of Managers of National Antarctic Programs (COMNAP) lists ${ANT.n} facilities of ${ANT.paises} countries: ` +
    `${ANT.estaciones} stations, and the rest are camps, shelters, airstrips, laboratories and depots. Of these, ${ANT.anual} operate year-round and ` +
    `${ANT.verano} only in summer. The Antarctic Peninsula and nearby islands have ${ANT.peninsula}, belonging to ${ANT.peninsula_paises} ` +
    `countries: that is why the area has its own view on the map.`,
  "ant-bases": `Argentina has ${ANT.arg} bases: ${ANT.arg_anual} operate year-round and ${ANT.arg_verano} only in summer. ` +
    `${ANT.anual_top === "Argentina" ? "According to COMNAP, no other country has as many open year-round. " : ""}The oldest is Orcadas, from ` +
    `${ANT.bases_ini}, and the newest, Belgrano II, from ${ANT.bases_fin}. The 2022 census counted ${ANT.censo} people at the permanent bases: ` +
    `${ANT.censo_mujeres} women and ${ANT.censo_varones} men. The largest maximum capacity is at ${ANT.base_cap}: ${ANT.base_cap_v} people at peak activity.`,
  "ant-paises": `${Mayus(pais(ANT.top))} lists ${ANT.top_v} facilities, Argentina ${ANT.arg} and ${pais(ANT.tercero)} ${ANT.tercero_v}. Counting only those ` +
    `that operate year-round, ${pais(ANT.anual_top)} ranks first, with ${ANT.anual_top_v}. In capacity, ${pais(ANT.cap_top)} is far ahead: ` +
    `${n0(ANT.cap_top_v)} people, ${n0(ANT.cap_max_v)} of them at ${ANT.cap_max_base}.`,
  "ant-reclamos": `In all, ${ANT.reclaman} countries claim sectors of Antarctica. Argentine law places the sector between meridians 25° and 74° West, ` +
    `south of latitude 60°, within the province of Tierra del Fuego. Those ${ANT.arg_grados} degrees of longitude all lie within the sector ` +
    `claimed by the United Kingdom, and ${ANT.arg_con_chile} also within the one claimed by Chile. No country claims the area between meridians ` +
    `90° and 150° West. The Antarctic Treaty neither recognizes nor rejects these claims and allows no new claims while it is in force. According ` +
    `to the National Geographic Institute (IGN), the Argentine Antarctic Sector measures ${n0(ANT.sector_km2)} km², ${pct(ANT.sector_pct)} of the ` +
    `country's area counting that sector and the South Atlantic islands. There are ${ANT.sector_n} facilities of ${ANT.sector_paises} countries within those meridians.`,
  "ant-tratado": `The Antarctic Treaty was signed by ${ANT.originales} countries in 1959 and entered into force in ${ANT.tr_ini}. Today it has ${ANT.partes} parties: ` +
    `${ANT.consultivas} consultative parties, the only ones that take part in decisions at Treaty meetings, and ${ANT.no_consultivas} that can ` +
    `attend without a say in decisions. Argentina and Chile are among the original signatories. The most recent country to join was ` +
    `${pais(ANT.tr_ult)}, in ${ANT.tr_ult_anio}. The Treaty Secretariat has been based in Buenos Aires since 2004.`,
  "ant-zonas": `There are ${ANT.zaep} Antarctic Specially Protected Areas, ${ANT.zaea} Antarctic Specially Managed Areas and ${ANT.smh} Historic ` +
    `Sites and Monuments. ${Mayus(pais(ANT.zaep_top))} proposed the most protected areas, ${ANT.zaep_top_v}, and ${pais(ANT.smh_top)} the most historic ` +
    `sites, ${ANT.smh_top_v}. Argentina proposed ${ANT.arg_zaep} protected areas and ${ANT.arg_smh} historic sites, among them the observatories ` +
    `on Laurie Island, in the Orcadas del Sur Islands (South Orkney Islands), and the flagpole left at the South Pole by Operation 90. It also ` +
    `takes part in managing the specially managed area on Decepción Island (Deception Island).`,
  "ant-temperatura": `Orcadas has the longest series of any Argentine base, starting in ${ANT.temp.orcadas.ini}: its last 10 years on record were ` +
    `${n1(ANT.temp.orcadas.dif)} °C warmer than its first 10. The difference is ${n1(ANT.temp.esperanza.dif)} °C at Esperanza, starting in ` +
    `${ANT.temp.esperanza.ini}, and ${n1(ANT.temp.marambio.dif)} °C at Marambio, starting in ${ANT.temp.marambio.ini}. At Belgrano II, much ` +
    `farther south and with fewer years, it is ${n1(ANT.temp.belgrano_ii.dif)} °C.`,
  "ant-hielo": `In September ${ANT.hielo_fin}, when ice is at its peak, sea ice around Antarctica covered ${n2(ANT.hielo_sep)} million km², ` +
    `${n2(ANT.hielo_sep_base - ANT.hielo_sep)} million less than the 1981–2010 average. The lowest September on record was in ` +
    `${ANT.hielo_sep_min_anio}: ${n2(ANT.hielo_sep_min)} million. In February, when ice is at its lowest, it covered ${n2(ANT.hielo_feb)} million ` +
    `in ${ANT.hielo_fin}, and the lowest on record was in ${ANT.hielo_feb_min_anio}: ${n2(ANT.hielo_feb_min)} million.`,
  "ant-turismo": `In the ${ANT.tu_fin} season, ${n0(ANT.tu)} people traveled with companies in IAATO, the association of Antarctic tour ` +
    `operators: ${n0(ANT.tu_desembarcan)} went ashore, ${n0(ANT.tu_crucero)} stayed aboard their cruise ship and ${n0(ANT.tu_campo)} went to the ` +
    `interior of the continent. The peak was in ${ANT.tu_max_temp}, with ${n0(ANT.tu_max)}. In ${ANT.tu_ini} there were ${n0(ANT.tu_ini_v)}, and ` +
    `in the pandemic season, ${ANT.tu_pandemia}.`,
  "ant-presupuesto": `In ${ANT.gasto_anio}, the national government spent ${n1(ANT.gasto)} billion pesos on Antarctic programs, ` +
    `${ANT.gasto_pct.toLocaleString("en-US")}% of all its spending. ${pct(ANT.gasto_sosten_pct)} went to Antarctic Logistics Support, run by ` +
    `the Armed Forces Joint Staff, which pays for the Antarctic campaign and the bases. In ${ANT.gasto_anio} pesos, spending peaked in ${ANT.gasto_max_anio}, at ` +
    `${n1(ANT.gasto_max)} billion, when the repair of the icebreaker Almirante Irízar was also being paid for.`,
  clima: (cu.cl_fin === cu.cl_max_anio ? "" : `In ${cu.cl_fin}, the country's mean temperature was ${n2(Math.abs(cu.cl_ult))} °C ` +
    `${cu.cl_ult < 0 ? "below" : "above"} the ${ref} average. `) + `Of the ${cu.cl_n_desde2000} years since 2000, ${cu.cl_pos_desde2000} were ` +
    `warmer than the ${ref} average. The coldest year on record was ${cu.cl_min_anio} (${grados(cu.cl_min)}).`,
  emisiones: `Per resident, the highest emitters in ${GEI.anio} were ${nom(GEI.top[0][0])} (${n1(GEI.top[0][1])} metric tons), ${nom(GEI.top[1][0])} ` +
    `(${n1(GEI.top[1][1])}) and ${nom(GEI.top[2][0])} (${n1(GEI.top[2][1])}). Each emission counts where it occurs: oil and gas where they are ` +
    `extracted, and electricity where it is generated. The national line includes the ${pct(GEI.sin_pct)} not assigned to any province.`,
  pesca: `In ${pe.anio}, the species landed most at the country's ports were ${especie(pe.top[0])} (${n0(pe.top_t[0])} metric tons), ` +
    `${especie(pe.top[1])} (${n0(pe.top_t[1])}) and ${especie(pe.top[2])} (${n0(pe.top_t[2])}). The first accounted for ${pct(pe.top_pct)} of the total.`,
  "pesca-rio": `In ${pe.rio_anio}, commercial catches in rivers and lakes totaled ${n0(pe.rio_total)} metric tons. Catches were concentrated in ` +
    `${lista(pe.rio_provs.map(nom))}, above all in ${nom(pe.rio_prov_top)} (${pct(pe.rio_prov_top_pct)}). Only the provinces that report data ` +
    `are counted, and recreational and subsistence fishing are not included.`,
  soja: `In the ${SJ.campania} season, soybeans were planted in ${n0(SJ.n_dep)} departments (the subdivisions of provinces, similar to counties) of ${SJ.n_prov} provinces. ` +
    `${lista(SJ.top.slice(0, 3).map(nom))} accounted for ${pct(SJ.top3_pct)} of the country's soybean area. The department with the most ` +
    `soybeans was ${SJ.dep}, in ${nom(SJ.dep_prov)}, with ${n0(SJ.dep_ha)} hectares, and the top 10 accounted for ${pct(SJ.dep10_pct)}.`,
}));
// la interpretación de la cobertura del suelo, con sus dos vistas (LEAD del núcleo)
EN.anotar("LEAD", () => ({
  "cobertura-suelo": v => v === "bosque"
    ? `In ${MBS.ini}, forests covered ${pct(MBS.bos_ini)} of the country's land, according to MapBiomas, and in ${MBS.fin}, ${pct(MBS.bos)}: ` +
      `${n1(MBS.bos_perdida_mha)} million fewer hectares. The province that lost the most was ${nom(MBS.bos_top[0])}: ${n1(MBS.bos_top[1])} ` +
      `million hectares, ${pct(MBS.bos_top[2])} of the forests it had in ${MBS.ini}.`
    : `In ${MBS.ini}, natural vegetation (forests, shrublands, grasslands and peatlands) covered ${pct(MBS.nat_ini)} of the country's land, ` +
      `according to MapBiomas, and in ${MBS.fin}, ${pct(MBS.nat)}: ${n1(MBS.nat_perdida_mha)} million fewer hectares. The provinces that lost the ` +
      `most were ${nom(MBS.top[0][0])}, from ${pct(MBS.top[0][1])} to ${pct(MBS.top[0][2])} of their land, and ${nom(MBS.top[1][0])}, from ` +
      `${pct(MBS.top[1][1])} to ${pct(MBS.top[1][2])}.` + (MBS.ganaron.length ? ` In ${lista(MBS.ganaron.map(nom))}, the share with natural vegetation grew.` : ""),
}));

// las notas y los rótulos de los gráficos de la parte
EN.anotar("naturaleza", () => {
  EN.notas({
    "protegida-nota": `Land within protected areas under national or provincial jurisdiction and sites with an international designation, such as ` +
      `biosphere reserves and Ramsar sites. The source adds up the area of each designation, so the same place can be counted more than once. ` +
      `Marine areas are not included. Square meters per resident use the population projected by INDEC (National Institute of Statistics and ` +
      `Censuses) for ${R.anio_pob_ficha.areas_protegidas_provincias}, the same year. The dashed purple line marks the simple average of OECD ` +
      `countries in ${OC.protegida.anio}, according to the World Bank, which uses another source (the World Database on Protected Areas) and does ` +
      `not count overlapping areas twice.`,
    "parques-nota": `Cumulative area by the year each area was created, using its current area. Later expansions and changes of category are not reflected.`,
    "especies-nota": `Animal species, vertebrate and invertebrate, recorded in each national protected area on land, according to the Biodiversity ` +
      `Information System. The number also reflects how much each place has been studied: the oldest and most researched areas accumulate more ` +
      `records, so it does not measure on its own how rich their wildlife is.`,
    "visitas-nota": `Visits recorded at national parks with entry control. A person who enters twice counts as two visits. Only full years are ` +
      `shown. This source does not publish open data by park: the tab for each park uses the dashboard of the Secretariat of Tourism and Environment.`,
    "mapa-areas-nota": `Color: share of each province's area within protected areas of any jurisdiction, ${nt.anio}. Circles: national protected ` +
      `areas on land, sized by their area. Hover or tap to see the values.`,
    "lista-areas-nota": `The ${nt.pn_n} protected areas of the National Parks Administration, in the order they were created. Current area in ` +
      `hectares, according to the Biodiversity Information System.`,
    "cobertura-suelo-nota": `MapBiomas Argentina, Collection 3: a network of institutions and organizations that classifies land cover for ` +
      `every year since ${MBS.ini} using Landsat satellite images. It is not an official statistic, and the classification can contain errors. ` +
      `Natural vegetation means forests, shrublands, grasslands and peatlands. The rest is farmland and pasture, urban areas, bare ground or ` +
      `water. The government's registry of native forests uses another method and can give other figures. License CC BY 4.0.`,
    "cumbres-nota": `Heights are those on the “Highest elevations” table of the National Geographic Institute (IGN), which does not say what ` +
      `year each measurement is from or whether it includes every peak of that height. The terrain is a 12 km square around each peak, with a ` +
      `contour line every ${CU.PASO} meters, and comes from a satellite elevation model (SRTM, with a point every 30 meters) that does not ` +
      `reproduce any peak exactly: depending on the place, it gives a few meters more or less than the official height. So that the peaks can be ` +
      `compared, all share the same scale, with height exaggerated ${n1(CU.EXAG)} times and the base of the block at ${n0(CU.BASE)} meters. The ` +
      `glaciers are those of the National Glacier Inventory, which also counts debris-covered glaciers and rock glaciers and reaches only as far ` +
      `as the border with Chile.`,
    "ant-mapa-nota": `Each facility counts for the country that is its main operator, and each national program reports its own. COMNAP ` +
      `lists ${ANT.cerradas} facilities as closed for now. Macquarie (Australia), north of the 60th parallel, falls outside the map and is in the table. In yellow, the ` +
      `Antarctic Specially Protected Areas and Antarctic Specially Managed Areas in force, with the polygons published by the Antarctic Treaty ` +
      `Secretariat: those too small to see on the map are shown as a diamond. Areas created after that publication are not yet included. We ` +
      `corrected one coordinate in the source: Zhongshan Skiway (China) is listed with a northern latitude, though it sits next to Zhongshan ` +
      `Station, which has a southern latitude.`,
    "ant-bases-nota": `The line shows how long each base has existed, not that it has operated without a break: San Martín, for example, ` +
      `reopened in 1976. Official sources disagree on Petrel: the Joint Antarctic Command, the Antarctica page of the Foreign Ministry and ` +
      `COMNAP count it as permanent, and the bases page of the National Antarctic Directorate, as seasonal. COMNAP lists ` +
      `${lista(ANT.base_cerradas)} as closed for now. Carlini and Brown are listed as run by the Foreign Ministry and the rest by the Joint ` +
      `Antarctic Command (Ministry of Defense). In 2024 the transfer of those two to Defense was announced, and we found no published regulation ` +
      `confirming it. The 2010 census counted ${ANT.censo10} people in the department of Antártida Argentina, plus ${ANT.censo10_orcadas} at ` +
      `Orcadas, which was then counted in Islas del Atlántico Sur. We found no published explanation of the difference with ${ANT.censo}.`,
    "ant-paises-nota": `Every facility counts the same, whether a large station or a shelter. Capacity is the maximum number of people each ` +
      `program reports for its busiest time, not how many people are there on an ordinary day. ${ANT.sin_cap} facilities do not report it, ` +
      `among them Belgrano II: that is why a country's total can fall short.`,
    "ant-reclamos-nota": `We describe what each country's law says, without taking a position on the sovereignty dispute. The IGN's measure ` +
      `leaves out about ${n0(ANT.barreras_km2)} km² of ice shelves. The Foreign Ministry gives another: ${n0(ANT.cancilleria_km2)} km² in all, with ` +
      `${n0(ANT.cancilleria_tierra_km2)} km² of land. Degrees of longitude measure how much of the circle around the pole each sector ` +
      `spans, not its land area. Each country's law and its source are in the table: the year is that of the law, not necessarily that of the ` +
      `country's first claim.`,
    "ant-tratado-nota": `A country that joined after the original signatories is a consultative party only if it conducts substantial scientific ` +
      `research in Antarctica. The 1991 Protocol on Environmental Protection, which bans mining except for scientific research, is also in ` +
      `force for ${ANT.protocolo} countries. Each country's date is that of its accession and, for the original signatories, that of the entry into force.`,
    "ant-zonas-nota": `A proposal by several countries counts for each of them. Areas in force as of ${per(ANT.ats_fecha)} are counted, excluding ` +
      `those that were revoked. A protected area limits entry and activities to protect environmental, scientific or historic values.`,
    "ant-temperatura-nota": `Each line is a single base and says nothing about the continent as a whole, and the series start in different ` +
      `years. A year is included if it has at least 10 months of data: the source has gaps, above all since 2020. So as not to mix cold and ` +
      `warm months, each month is compared with its own ${ref} average, the same period as the country's temperature chart. Carlini appears in ` +
      `the source under its former name, Jubany. The highest temperature on the continent verified by the World Meteorological Organization was ` +
      `recorded at Esperanza: 18.3 °C, on February 6, 2020.`,
    "ant-hielo-nota": `It measures extent: the area of sea with at least 15% ice, averaged over each month. It is the sea ice around the whole ` +
      `continent, not just the Argentine sector, and it is not the ice of glaciers or ice shelves. The table has the values for every month.`,
    "ant-turismo-nota": `It counts people who travel with companies in IAATO, which says its members carry 98% of Antarctic tourists. ` +
      `Scientists and officials are not included. Until 1998–99 there are no data on those who stay aboard, and data on travelers to the interior ` +
      `are complete only from 2014–15: totals for earlier years fall short. IAATO revised old years: the most recent document for each season is used. For ${ANT.tu_max_temp} ` +
      `and the following season it published totals of ${n0(ANT.tu_pub_a)} and ${n0(ANT.tu_pub_b)}, which do not match the sum of its own ` +
      `breakdown, the figure shown here. According to IAATO, most trips leave from Ushuaia, but it does not say what share. At that port, ` +
      `Antarctic cruises carried ${pct(ANT.ush_pct)} of the ${n0(ANT.ush_n)} cruise passengers in the ${ANT.ush_temp} season, according to the Tierra del Fuego ` +
      `Tourism Institute.`,
    "ant-presupuesto-nota": `It adds up accrued spending on the programs and activities that the budget labels as Antarctic, plus the repair of ` +
      `the Irízar, which was fully paid for in ${ANT.irizar_ult}. What the armed forces spend in Antarctica without that label is left out. Since ` +
      `${ANT.fuerzas_desde}, each force's Antarctic Readiness appears under its own name: that jump is partly one of labels, not of spending. ` +
      `Logistics Support appears under that name since ${ANT.sosten_desde}. Amounts are in ${ANT.gasto_anio} pesos, adjusted with the GDP ` +
      `deflator, like public works by province.`,
    "glaciares-nota": `Number of glaciers and ice bodies inventoried by the Argentine Institute of Snow, Ice and Environmental Research (IANIGLA). ` +
      `Provinces not shown have no inventoried glaciers. The figure for Tierra del Fuego adds up its main island ` +
      `(Isla Grande) and the South Georgia and South Sandwich Islands.`,
    "emisiones-nota": `National Greenhouse Gas Inventory. It adds up carbon dioxide, methane, nitrous oxide and fluorinated gases, each converted ` +
      `to CO₂ equivalent with its 100-year global warming potential (IPCC Fifth Assessment Report). These are net emissions: land use adds ` +
      `what is emitted by clearing land and subtracts what forests and soils absorb` +
      (GEI.absorben.length ? `, and in ${lista(GEI.absorben.map(nom))} it absorbed more than it emitted` : "") + `. Each emission counts in ` +
      `the province where it occurs: a power plant where it stands, even if the electricity is used elsewhere, and oil and gas where they are ` +
      `extracted. Of the country's emissions, ${pct(GEI.sin_pct)} (${n1(GEI.sin_mt)} million metric tons) are not assigned to any province, ` +
      `because they cannot be located or belong to the national government, so the provinces add up to less than the country. The national line ` +
      `includes that share. Population: INDEC projections for ${GEI.anio}.`,
    "clima-nota": `Difference between the country's mean annual temperature and the ${ref} average, the reference period the National ` +
      `Meteorological Service (SMN) uses today. Each stripe is a year: light blue, colder than the reference, and red, warmer. Hover or tap to see ` +
      `the value.`,
    // la cifra destacada ya dice las visitas al parque más visitado: el texto empieza por su parte del total
    "visitas-parque": `In ${vpq.ult}, ${area(vpq.top)} (${nom(vpq.top_lugar)}) accounted for ${pct(vpq.pct_top)} of visits to national parks. Next ` +
      `was ${area(vpq.dos)}, with ${n0(vpq.dos_v)} visits. In 2019, before the pandemic, ${area(vpq.top)} had received ${n0(vpq.top_2019)}.` +
      (vpq.par ? ` From January through ${mes(vpq.par_mes)} ${vpq.par}, according to this dashboard, national parks received ` +
        `${pct(Math.abs(vpq.par_var))} ${vpq.par_var >= 0 ? "more" : "fewer"} visits than in the same months of ${vpq.par - 1}.` : ""),
    "vp-b1": String(vpq.ult),
    "vp-b2": vpq.par ? `Jan.–${["Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."][vpq.par_mes - 1]} ${vpq.par}` : "",
    "visitas-parque-nota": `Visits recorded at ${vpq.n} national protected areas with entry control, according to the protected areas dashboard ` +
      `of the Secretariat of Tourism and Environment. The dashboard has no fixed download link: Datina keeps a copy of the full export, month by ` +
      `month since 2008, and updates it by hand, so it may lag behind the source.`,
    "pesca-nota": `Catches by the commercial fleet landed at Argentine ports, in metric tons, according to the Undersecretariat of Fisheries and ` +
      `Aquaculture. The downloadable table includes the total for all species.`,
    "pesca-rio-nota": `Commercial catches recorded in rivers and lakes in the provinces that report data, in metric tons. Recreational and ` +
      `subsistence fishing are not included. The downloadable table shows each species by province.`,
    "soja-nota": `Area planted with first- and second-crop soybeans (the second crop is planted after harvesting wheat or another winter crop), in ` +
      `hectares, according to the Agricultural Estimates Directorate of the Secretariat of Agriculture, Livestock and Fisheries. Soybeans for the ` +
      `${SJ.campania} season were planted in the Southern Hemisphere spring and summer of ${SJ.campania.slice(0, 4)} and harvested the following fall. The map divides ` +
      `the departments that grow soybeans into five groups of equal size, and those that grow none are in gray. A large department can plant ` +
      `more hectares without soybeans taking up a larger share of its land. Figures for the latest season may be revised in later releases.`,
  });
  const cap = d => d.capacidad != null ? `<br>Maximum capacity: ${n0(d.capacidad)} people` : "<br>Capacity not reported";
  EN.textos("naturaleza", {
    v: val, prov: nom, area,
    sec: {energia: "Energy", agro: "Agriculture and livestock", tierra: "Land use", procesos: "Industrial processes", residuos: "Waste",
      ind: "Industrial processes and waste"},
    secCorto: {energia: "Energy", agro: "Agriculture", tierra: "Land use", ind: "Industry and waste"},
    textoGeiProv: (fp, filas) => {
      const orden = [...filas].sort((p, q) => q.t_hab - p.t_hab), pu = orden.indexOf(fp) + 1;
      const sp = SEC.reduce((m, k) => fp[k + "_mt"] > fp[m + "_mt"] ? k : m);
      const comp = n1(fp.t_hab) === n1(GEI.pais_t_hab) ? "the same as" : fp.t_hab > GEI.pais_t_hab ? "more than" : "less than";
      return `In ${GEI.anio}, ${nom(fp.territorio)} emitted ${n1(fp.t_hab)} metric tons per resident, ${comp} the country as a whole ` +
        `(${n1(GEI.pais_t_hab)}), ranking ${ord(pu)} among the 24 jurisdictions. Each emission counts where it occurs: oil and gas where they are extracted, and ` +
        `electricity where it is generated. Its largest sector was ${FRASE[sp]}` + (fp.tierra_mt < 0 ? `, and land use absorbed more than it emitted` : "") + `.`;
    },
    ariaAreas: "Map of Argentina showing the share of each province's land that is protected",
    tipAreaProv: (v, d) => `<b>${nom(v ? v.territorio : d.properties.nombre)}</b><br>${v ? pct(v.pct_territorio) : "No data"} of its land protected` +
      (v ? `<br>${n0(v.ha_terrestres)} hectares` : ""),
    tipParque: d => `<b>${d.nombre}</b><br>${val(d.caracter)}, ${d.anio}<br>${n0(d.hectareas)} hectares`,
    leyAreas: "% of land protected",
    ariaAnt: (pen, pais) => `Map of ${pen ? "the Antarctic Peninsula" : "Antarctica"} showing the facilities of national Antarctic programs, ` +
      `with those of ${art(pais)} highlighted, and the protected areas. The facility data are in “Show table,” below`,
    lugar: {shetland: "South Shetland Islands", peninsula: "Antarctic Peninsula", weddell: "Weddell Sea", ushuaia: "Ushuaia", polo: "South Pole",
      ross: "Ross Sea", p60: "60th parallel south"},
    zonaProtegida: "Protected area", todoElAnio: "Year-round", soloVerano: "Summer only", otrosPaises: "Other countries",
    tipInst: d => `<b>${d.nombre}</b><br>${val(d.pais)}${d.otro_pais ? ` and ${val(d.otro_pais)}` : ""}<br>${val(d.tipo)}, ` +
      `${val(d.temporada).toLowerCase()}` + (d.anio ? `<br>Since ${d.anio}` : "") + cap(d) + (d.estado === "Abierta" ? "" : `<br>${val(d.estado)}`),
    tipZona: q => `<b>${q.nombre}</b><br>Antarctic Specially ${q.tipo === "ZAEP" ? "Protected" : "Managed"} Area ${q.numero}${q.marina ? ", marine" : ""}` +
      `<br>Proposed by ${lista(q.paises.map(pais))}<br>Area: ${q.km2 < 10 ? n1(q.km2) : n0(q.km2)} km²`,
    ariaReclamos: "Map of Antarctica showing the sectors claimed by seven countries, and where they overlap. The data are in “Show table,” below",
    tipMeridiano: (lon, l) => `<b>${Math.abs(Math.round(lon))}° ${lon < 0 ? "West" : "East"}</b><br>` +
      (l.length ? `Claimed by ${lista(l.map(pais))}` : "Claimed by no country"),
    tipBase: d => {
      const [a, m, dd] = d.fundacion.split("-");
      return `<b>${d.base}</b><br>${val(d.lugar)}<br>Since ${mes(+m)} ${+dd}, ${a}<br>${d.condicion === "permanente" ? "Operates year-round" : "Operates only in summer"}` +
        `<br>Run by: ${val(d.administra)}` + cap(d) + (d.estado === "Abierta" ? "" : `<br>${val(d.estado)} (COMNAP)`);
    },
    paisRef: x => `Argentina ${x}`, ocdeRef: (anio, x) => `OECD average ${anio}: ${x}`,
    terrestres: "On land", marinas: "At sea", total: "Total", residentes: "Residents", noResidentes: "Nonresidents",
    milEje: v => n0(v / 1000) + "K", milT: v => n0(v / 1000) + "K t", toneladas: v => n0(v) + " t",
    especieCorta: k => ESPECIE_CORTA[k] || val(k),
    sojaTipP: r => `<br>${pct(r.pct_pais)} of the country's total<br>${n0(r.produccion_t)} metric tons produced` +
      (r.rendimiento_kg_ha ? `<br>${n0(r.rendimiento_kg_ha)} kilograms per harvested hectare` : ""),
    sojaSerie: ult => `The area planted with soybeans went from ${n0(SJ.ini_ha)} hectares in the ${SJ.ini} season to ${n1(SJ.millones_ha)} million ` +
      `in ${SJ.campania}. The largest was in ${SJ.max_campania}, with ${n1(SJ.max_millones_ha)} million. In ${SJ.campania}, ` +
      `${n1(SJ.cosechada_millones_ha)} million hectares were harvested and ${n1(SJ.produccion_millones_t)} million metric tons were produced, ` +
      `${n0(ult.rendimiento_kg_ha)} kilograms per harvested hectare.`,
    campania: r => `${r.campania} season`, sembrada: "Planted", cosechada: "Harvested",
    sojaProv: fp => fp ? `In the ${SJ.campania} season, ${n0(fp.sembrada_ha)} hectares of soybeans were planted in ${nom(fp.territorio)}, ` +
      `${pct(fp.pct_pais)} of the country's soybean area. ` : `No soybean planting was recorded in ${nom(NOMBRES[prov])} in the ${SJ.campania} season. `,
    ejeMapa: v => v >= 1e6 ? EN.f.ejeMil(v) : v >= 1000 ? n0(v / 1000) + "K" : n0(v),
    millonesMil: v => v >= 1e6 ? n1(v / 1e6) + "M" : n0(v / 1e3) + "K",
    sojaTip: d => `<b>${nom(d.territorio)}</b><br>${n0(d.sembrada_ha)} hectares planted in ${SJ.campania}`,
    sojaMapa: {nombre: "Hectares planted with soybeans", sin: "grows no soybeans", cero: "no soybeans"},
    tipPaisAnt: d => `<b>${val(d.pais)}</b><br>${d.instalaciones} ${d.instalaciones === 1 ? "facility" : "facilities"}: ${d.todo_el_anio} ` +
      `year-round and ${d.solo_en_verano} summer only<br>Maximum capacity: ${n0(d.capacidad)} people` +
      (d.sin_capacidad_informada ? ` (${d.sin_capacidad_informada} not reported)` : ""),
    partes: "All parties", partesCorto: "Parties", consultivas: "Consultative parties", consultivasCorto: "Consultative",
    tipZonasPais: d => `<b>${val(d.pais)}</b><br>${d.zonas_protegidas} protected areas, ${d.zonas_administradas} managed areas and ` +
      `${d.sitios_historicos} historic sites`,
    cadaAnio: "Each year", diezAnios: "10-year average", diezAniosCorto: "10 years", septiembre: "September", febrero: "February",
    enTotal: "Total", desembarcan: "Go ashore", soloCrucero: "Cruise only", sosten: "Logistics Support", sostenCorto: "Logistics",
    plan: "Antarctic Plan", planCorto: "Plan",
    emiTip: d => `<b>${nom(d.territorio)}</b><br>${n1(d.t_hab)} metric tons per resident<br>${n1(d.total_mt)} million metric tons, ` +
      `${pct(d.pct_pais)} of the country's total` + SEC.map(k => `<br>${TXP.naturaleza.sec[k]}: ${n1(d[k + "_mt"])}`).join(""),
    emiSerie: (p0, pu, fp, cambio) => `From ${p0.anio} to ${pu.anio}, emissions ${fp ? `in ${nom(fp.territorio)}` : "nationwide"} went from ` +
      `${n1(p0.total)} to ${n1(pu.total)} million metric tons of CO₂ equivalent.` + (fp ? "" : ` The peak was in ${GEI.max_anio}, at ` +
      `${n1(GEI.max_mt)}.`) + ` The largest change was in ${FRASE[cambio.k]}, from ${n1(p0[cambio.k])} to ${n1(pu[cambio.k])} million.` +
      (fp ? "" : ` With a province selected, the chart shows its own series from ${GEI.ini_prov}.`),
    emiTotal: (fp, top) => (fp ? `In ${GEI.anio}, ${nom(fp.territorio)} emitted ${n1(fp.total_mt)} million metric tons of CO₂ equivalent, ` +
        `${pct(fp.pct_pais)} of the country's total. ` : `In ${GEI.anio}, the country emitted ${n1(GEI.pais_mt)} million metric tons of CO₂ equivalent. `) +
      `The provinces that emitted the most were ${nom(top[0].territorio)} (${n1(top[0].total_mt)} million, ${pct(top[0].pct_pais)} of the ` +
      `country's total), ${nom(top[1].territorio)} (${n1(top[1].total_mt)}) and ${nom(top[2].territorio)} (${n1(top[2].total_mt)}). ` +
      `Of the country's total, ${pct(GEI.sin_pct)}, or ${n1(GEI.sin_mt)} million, is not assigned to any province.`,
    emiMapa: "Metric tons of CO₂ equivalent per resident",
    emiExtra: r => `<br>${n1(r.total_mt)} million metric tons, ${pct(r.pct_pais)} of the country's total`,
    coberturaProv: (fp, v) => ` In ${nom(fp.territorio)}, from ${pct(fp[`pct_${v}_inicio`])} to ${pct(fp[`pct_${v}_final`])}.`, puntos: " percentage points",
    cuAyuda: "Drag the terrain sideways or use the arrow keys to rotate it.",
    cuListaAria: n => `The ${n} peaks on the IGN's table, from highest to lowest`,
    cuAria: (f, M, st) => `Terrain around ${f.nombre} (${nom(f.provincia)}), ${n0(f.altura_m)} meters according to the IGN, in a ` +
      `${M ? n0(M.lado) : 12} km square` + (st.obj === 1 ? ", seen from the side" : ", seen from above as a map"),
    cuDetalle: (f, M) => {
      const inv = M.inventarios.includes("ING2") ? "from the update of the National Glacier Inventory" : "from the National Glacier Inventory";
      return (f.altura_m === M.crudo[M.cima] ? `At the summit, the elevation model gives the same height as the IGN, ${n0(f.altura_m)} meters. `
        : `At the summit, the elevation model gives ${n0(M.crudo[M.cima])} meters and the IGN, ${n0(f.altura_m)}. `) +
        (M.glaciares ? `In light blue, glaciers ${inv}, with images from ${lista(M.anios.map(String))}.` : "There are no inventoried glaciers in the square.");
    },
    cuError: f => `The terrain around ${f.nombre} could not be loaded. Choose it again from the list to try again.`,
    cuTip: v => `<b>${n0(v)} m</b> according to the elevation model`,
  });
});
})();
