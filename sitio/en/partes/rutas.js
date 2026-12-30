window.DATINA_HERR = (() => {
const DATOS = {"Afganistán": "Afghanistan", "Albania": "Albania", "Alemania": "Germany", "Alimentos": "Food", "Alimentos básicos para el hogar": "Primary foods for households", "Alimentos básicos para la industria": "Primary foods for industry", "Alimentos elaborados para la industria": "Processed foods for industry", "Alimentos y bebidas elaborados para el hogar": "Processed foods and beverages for households", "Ambarlı (Estambul)": "Ambarlı (Istanbul)", "Andorra": "Andorra", "Angola": "Angola", "Animales vivos": "Live animals", "Antigua y Barbuda": "Antigua and Barbuda", "Antillas Holandesas (territorio vinculado a Países Bajos)": "Netherlands Antilles (Dutch territory)", "Antillas Neerlandesas": "Netherlands Antilles", "Arabia Saudita": "Saudi Arabia", "Argel": "Algiers", "Argelia": "Algeria", "Argentina": "Argentina", "Armenia": "Armenia", "Aruba": "Aruba", "Ashdod": "Ashdod", "Australia": "Australia", "Austria": "Austria", "Autos": "Passenger cars", "Azerbaiyán": "Azerbaijan", "Azúcar, cacao y artículos de confitería": "Sugar, cocoa and confectionery", "Bahamas": "Bahamas", "Bahrein": "Bahrain", "Bahía de Algeciras": "Algeciras", "Bangladesh": "Bangladesh", "Barbados": "Barbados", "Bebidas, líquidos alcohólicos y vinagre": "Beverages, spirits and vinegar", "Belarús": "Belarus", "Belice": "Belize", "Benin": "Benin", "Bermudas": "Bermuda", "Bienes de capital": "Capital goods", "Bienes de consumo duraderos": "Durable consumer goods", "Bienes de consumo no duraderos": "Nondurable consumer goods", "Bienes de consumo semiduraderos": "Semidurable consumer goods", "Bolivia": "Bolivia", "Bonaire, San Eustaquio y Saba": "Bonaire, Sint Eustatius and Saba", "Bosnia y Herzegovina": "Bosnia and Herzegovina", "Botswana": "Botswana", "Brasil": "Brazil", "Brunei": "Brunei", "Brunei Darussalam": "Brunei", "Buenos Aires": "Buenos Aires Province", "Bulgaria": "Bulgaria", "Burkina Faso": "Burkina Faso", "Burundi": "Burundi", "Busan": "Busan", "Bélgica": "Belgium", "Cabo Verde": "Cape Verde", "Café, té, yerba mate y especias": "Coffee, tea, yerba mate and spices", "Callao": "Callao", "Calzado y sus partes componentes": "Footwear and footwear parts", "Camboya": "Cambodia", "Camerún": "Cameroon", "Canadá": "Canada", "Carburantes": "Refined fuels", "Carnes y sus preparados": "Meat and meat preparations", "Cartagena": "Cartagena", "Catamarca": "Catamarca", "Caucho y sus manufacturas": "Rubber and rubber products", "Cereales": "Cereals", "Chaco": "Chaco", "Chad": "Chad", "Chile": "Chile", "China": "China", "Chipre": "Cyprus", "Chittagong": "Chittagong", "Ciudad Ho Chi Minh": "Ho Chi Minh City", "Colombia": "Colombia", "Combustibles básicos": "Primary fuels", "Combustibles elaborados": "Processed fuels", "Combustibles y energía": "Fuels and energy", "Comoras": "Comoros", "Congo": "Republic of the Congo", "Conocimiento": "Knowledge-based services", "Construcción": "Construction", "Consumo": "Consumer goods", "Corea del Norte": "North Korea", "Corea del Sur": "South Korea", "Corrientes": "Corrientes", "Costa Rica": "Costa Rica", "Costa de Marfil": "Ivory Coast", "Croacia": "Croatia", "Cuba": "Cuba", "Curazao": "Curaçao", "Curaçao": "Curaçao", "Córdoba": "Córdoba", "Dinamarca": "Denmark", "Djibouti": "Djibouti", "Dominica": "Dominica", "Dublín": "Dublin", "Ecuador": "Ecuador", "Egipto": "Egypt", "El Salvador": "El Salvador", "Emiratos Árabes Unidos": "United Arab Emirates", "Energía": "Energy", "Energía eléctrica": "Electricity", "Entre Ríos": "Entre Ríos", "Eritrea": "Eritrea", "Eslovaquia": "Slovakia", "Eslovenia": "Slovenia", "España": "Spain", "Estados Unidos": "United States", "Estonia": "Estonia", "Eswatini (ex Swazilandia hasta abril de 2018)": "Eswatini (Swaziland until April 2018)", "Etiopia": "Ethiopia", "Etiopía": "Ethiopia", "Exportaciones e Importaciones Simplificadas": "Simplified exports and imports", "Extractos curtientes y tintóreos": "Tanning and dyeing extracts", "Fibras de algodón": "Cotton fibers", "Fiji": "Fiji", "Filipinas": "Philippines", "Finlandia": "Finland", "Formosa": "Formosa", "Francia": "France", "Frutas frescas": "Fresh fruit", "Frutas secas o procesadas": "Dried or processed fruit", "Gabón": "Gabon", "Gambia": "Gambia", "Gas de petróleo y otros hidrocarburos gaseosos": "Petroleum gas and other gaseous hydrocarbons", "Gdańsk": "Gdańsk", "Georgia": "Georgia", "Ghana": "Ghana", "Gibraltar": "Gibraltar", "Granada": "Grenada", "Grasas y aceites": "Fats and oils", "Grasas y aceites lubricantes": "Lubricating oils and greases", "Grecia": "Greece", "Guatemala": "Guatemala", "Guayana Francesa": "French Guiana", "Guayaquil": "Guayaquil", "Guernsey": "Guernsey", "Guinea": "Guinea", "Guinea Bissau": "Guinea-Bissau", "Guinea Ecuatorial": "Equatorial Guinea", "Guyana": "Guyana", "Génova": "Genoa", "Haití": "Haiti", "Hamburgo": "Hamburg", "Honduras": "Honduras", "Hong Kong": "Hong Kong", "Hortalizas y legumbres sin elaborar": "Unprocessed vegetables and legumes", "Houston": "Houston", "Hungría": "Hungary", "India": "India", "Indonesia": "Indonesia", "Insumos": "Industrial supplies", "Insumos industriales básicos": "Primary industrial supplies", "Insumos industriales elaborados": "Processed industrial supplies", "Iraq": "Iraq", "Irlanda": "Ireland", "Irán": "Iran", "Isla Bouvet": "Bouvet Island", "Isla de Man": "Isle of Man", "Islandia": "Iceland", "Islas Caimán": "Cayman Islands", "Islas Malvinas": "Malvinas Islands", "Islas Marianas del Norte": "Northern Mariana Islands", "Islas Marshall": "Marshall Islands", "Islas Salomón": "Solomon Islands", "Islas Vírgenes Británicas": "British Virgin Islands", "Islas Vírgenes de Estados Unidos": "US Virgin Islands", "Israel": "Israel", "Italia": "Italy", "Jamaica": "Jamaica", "Japón": "Japan", "Jersey": "Jersey", "Jordania": "Jordan", "Jujuy": "Jujuy", "Kazajstán": "Kazakhstan", "Kenia": "Kenya", "Kenya": "Kenya", "Kirguistán": "Kyrgyzstan", "Kuwait": "Kuwait", "La Pampa": "La Pampa", "Laem Chabang": "Laem Chabang", "Lanas elaboradas": "Processed wool", "Lanas sucias": "Greasy wool", "Laos": "Laos", "Le Havre (HAROPA)": "Le Havre (HAROPA)", "Lesotho": "Lesotho", "Letonia": "Latvia", "Liberia": "Liberia", "Libia": "Libya", "Liechtenstein": "Liechtenstein", "Lituania": "Lithuania", "Londres": "London", "Luxemburgo": "Luxembourg", "Líbano": "Lebanon", "Macao": "Macau", "Macedonia del Norte": "North Macedonia", "Madagascar": "Madagascar", "Malasia": "Malaysia", "Malawi": "Malawi", "Maldivas": "Maldives", "Malta": "Malta", "Malí": "Mali", "Manila": "Manila", "Mantenimiento y reparación": "Maintenance and repair", "Manufactura sobre insumos de otros": "Manufacturing on inputs owned by others", "Manufacturas de cuero, marroquinería": "Leather goods", "Manufacturas de origen agropecuario": "Manufactures of agricultural origin", "Manufacturas de origen industrial": "Manufactures of industrial origin", "Manufacturas de piedra, yeso, vidrio": "Stone, plaster and glass products", "Manzanillo": "Manzanillo", "Maquinaria": "Machinery", "Marruecos": "Morocco", "Material de transporte terrestre": "Land transportation equipment", "Materias plásticas y sus manufacturas": "Plastics and plastic products", "Mauricio": "Mauritius", "Mauritania": "Mauritania", "Melbourne": "Melbourne", "Metales comunes y sus manufacturas": "Base metals and base metal products", "Miel": "Honey", "Minerales metalíferos, escorias y cenizas": "Metal ores, slag and ash", "Misiones": "Misiones", "Moldavia": "Moldova", "Mongolia": "Mongolia", "Montenegro": "Montenegro", "Montevideo": "Montevideo", "Mozambique": "Mozambique", "Mundra": "Mundra", "Myanmar": "Myanmar", "Máquinas y aparatos, material eléctrico": "Machinery, appliances and electrical equipment", "México": "Mexico", "Mónaco": "Monaco", "Namibia": "Namibia", "Nepal": "Nepal", "Nicaragua": "Nicaragua", "Nigeria": "Nigeria", "Ningbo-Zhoushan": "Ningbo-Zhoushan", "Noruega": "Norway", "Novorossiysk": "Novorossiysk", "Nueva Caledonia": "New Caledonia", "Nueva Zelanda": "New Zealand", "Nueva Zelandia": "New Zealand", "Níger": "Niger", "Omán": "Oman", "Otros": "Other", "Otros productos de origen animal": "Other products of animal origin", "Otros servicios (confidencial)": "Other services (confidential)", "Otros vehículos": "Other vehicles", "Pakistán": "Pakistan", "Palau": "Palau", "Palestina": "Palestine", "Panamá": "Panama", "Papel, cartón, impresos y publicaciones": "Paper, cardboard, printed matter and publications", "Papua Nueva Guinea": "Papua New Guinea", "Paquistán": "Pakistan", "Paraguay": "Paraguay", "Países Bajos": "Netherlands", "Perú": "Peru", "Pescados y mariscos elaborados": "Processed fish and seafood", "Pescados y mariscos sin elaborar": "Unprocessed fish and seafood", "Petróleo crudo": "Crude oil", "Piedras, metales preciosos y sus manufacturas": "Precious stones and metals and their products", "Pieles y cueros": "Hides and skins", "Piezas para bienes de capital": "Parts for capital goods", "Piezas para vehículos": "Vehicle parts", "Pitcairn": "Pitcairn", "Polonia": "Poland", "Port Klang": "Port Klang", "Port Said": "Port Said", "Portugal": "Portugal", "Preparados de hortalizas, legumbres y frutas": "Vegetable, legume and fruit preparations", "Productos de molinería y sus preparaciones": "Milling products and preparations", "Productos lácteos": "Dairy products", "Productos primarios": "Primary products", "Productos químicos y conexos": "Chemicals and related products", "Propiedad intelectual (licencias y marcas)": "Intellectual property (licenses and trademarks)", "Puerto Cabello": "Puerto Cabello", "Puerto Rico": "Puerto Rico", "Puerto Rico (Estado Asociado)": "Puerto Rico (US commonwealth)", "Qatar": "Qatar", "Reino Unido": "United Kingdom", "República Centroafricana": "Central African Republic", "República Checa": "Czech Republic", "República Democrática del Congo": "Democratic Republic of the Congo", "República Dominicana": "Dominican Republic", "República del Congo": "Republic of the Congo", "Residuos y desperdicios de la industria alimentaria": "Residues and waste from the food industry", "Resto de MOA": "Other manufactures of agricultural origin", "Resto de MOI": "Other manufactures of industrial origin", "Resto de combustibles": "Other fuels", "Resto de productos primarios": "Other primary products", "Rotterdam": "Rotterdam", "Rumania": "Romania", "Rusia": "Russia", "Rwanda": "Rwanda", "Río Haina": "Río Haina", "Salta": "Salta", "Samoa Americana": "American Samoa", "San Antonio": "San Antonio", "San Cristóbal y Nieves": "Saint Kitts and Nevis", "San Luis": "San Luis", "San Marino": "San Marino", "San Martin (Parte holandesa)": "Sint Maarten (Dutch part)", "San Martín (FR)": "Saint Martin (French part)", "San Martín (PB)": "Sint Maarten (Dutch part)", "San Vicente y Las Granadinas": "Saint Vincent and the Grenadines", "San Vicente y las Granadinas": "Saint Vincent and the Grenadines", "Santa Elena, Ascensión y Tristán de Acuña": "Saint Helena, Ascension and Tristan da Cunha", "Santa Fe": "Santa Fe", "Santa Lucía": "Saint Lucia", "Santa Sede (Vaticano)": "Holy See (Vatican City)", "Santiago del Estero": "Santiago del Estero", "Santo Tomé y Príncipe": "São Tomé and Príncipe", "Santos": "Santos", "Seguros y pensiones": "Insurance and pensions", "Semillas y frutos oleaginosos": "Oilseeds and oleaginous fruits", "Senegal": "Senegal", "Serbia": "Serbia", "Servicios empresariales y profesionales": "Business and professional services", "Servicios financieros": "Financial services", "Servicios personales, culturales y recreativos": "Personal, cultural and recreational services", "Seychelles": "Seychelles", "Sierra Leona": "Sierra Leone", "Sin país informado": "No country reported", "Singapur": "Singapore", "Siria": "Syria", "Somalia": "Somalia", "Sri Lanka": "Sri Lanka", "Sudan del Sur": "South Sudan", "Sudáfrica": "South Africa", "Sudán": "Sudan", "Suecia": "Sweden", "Suiza": "Switzerland", "Surinam": "Suriname", "Suriname": "Suriname", "Swazilandia": "Eswatini", "Tabaco sin elaborar": "Unprocessed tobacco", "Tailandia": "Thailand", "Taiwan": "Taiwan", "Taiwán": "Taiwan", "Tanger Med": "Tanger Med", "Tanjung Priok (Yakarta)": "Tanjung Priok (Jakarta)", "Tanzania": "Tanzania", "Tanzania, República Unida de": "Tanzania", "Tayikistán": "Tajikistan", "Telecomunicaciones, informática e información": "Telecommunications, computer and information services", "Territorios Vinculados a España": "Spanish territories", "Territorios vinculados a Estados Unidos": "US territories", "Territorios vinculados a Francia (América)": "French territories (Americas)", "Territorios vinculados a Francia (Oceanía)": "French territories (Oceania)", "Territorios vinculados a Francia (África)": "French territories (Africa)", "Territorios vinculados al Reino Unido (América)": "British territories (Americas)", "Territorios vinculados al Reino Unido (Europa)": "British territories (Europe)", "Textiles y confecciones": "Textiles and clothing", "Togo": "Togo", "Tonga": "Tonga", "Transporte": "Transportation", "Trinidad y Tobago": "Trinidad and Tobago", "Tucumán": "Tucumán", "Turkmenistán": "Turkmenistan", "Turquía": "Turkey", "Tuvalu": "Tuvalu", "Túnez": "Tunisia", "Ucrania": "Ukraine", "Uganda": "Uganda", "Uruguay": "Uruguay", "Uzbekistán": "Uzbekistan", "Vancouver": "Vancouver", "Vanuatu": "Vanuatu", "Vehículos": "Vehicles", "Vehículos de carga": "Freight vehicles", "Vehículos de navegación aérea, marítima y fluvial": "Aircraft, ships and boats", "Venezuela": "Venezuela", "Viajes": "Travel", "Viajes (turismo)": "Travel (tourism)", "Vietnam": "Vietnam", "Yeda": "Jeddah", "Yemen": "Yemen", "Zambia": "Zambia", "Zimbabwe": "Zimbabwe", "Áqaba": "Aqaba"}, TEXTOS = {}, avisados = new Set();
const tipo = v => Array.isArray(v) ? "list" : v instanceof RegExp ? "regexp" : typeof v;
function comparar(es, en, ruta, malos) {
const t = tipo(es);
if (tipo(en) !== t) { malos.push(`${ruta}: ${en === undefined ? "sin inglés" : `es ${tipo(en)} y no ${t}`}`); return; }
if (t === "function" && en.length > es.length) malos.push(`${ruta}: pide ${en.length} datos y le llegan ${es.length}`);
if (t === "list" && en.length !== es.length) malos.push(`${ruta}: tiene ${en.length} y no ${es.length}`);
if (t !== "list" && t !== "object") return;
Object.keys(es).forEach(k => comparar(es[k], en[k], `${ruta}.${k}`, malos));
Object.keys(en).filter(k => !(k in es)).forEach(k => malos.push(`${ruta}.${k}: el castellano no la tiene`));
}
function dato(s) {
if (typeof s !== "string" || !/\p{L}/u.test(s)) return s;
if (Object.hasOwn(DATOS, s)) return DATOS[s];
if (!avisados.has(s)) { avisados.add(s); console.error(`Sin inglés en "datos" de textos.json: ${s}`); }
return s;
}
return {
en(programa, textos) { TEXTOS[programa] = textos; },
usar(programa, es) {
const malos = [];
comparar(es, TEXTOS[programa], programa, malos);
if (malos.length) { console.error(`El inglés de la herramienta no coincide: ${malos.join(", ")}`); return null; }
return {TX: TEXTOS[programa], dato, RAIZ: "../"};
},
};
})();
(() => {
const lista = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const LOS = /^(United (States|Kingdom|Arab)|Netherlands|Philippines|Dominican Republic|Czech Republic|Bahamas|Maldives|Gambia|Comoros|Seychelles|Republic of|Democratic Republic|Central African|Marshall|Solomon|Cayman|Malvinas|British |French (?!Guiana)|Spanish |US |Northern Mariana|Isle of|Holy See)/;
const el = pais => LOS.test(pais) ? "the " + pais : pais;
const flujo = (t, mas) => ({
todo: t.todo, grupo: t.grupo, mapa: t.mapa, socios: t.socios, prods: t.prods, Socio: t.Socio, Prod: t.Prod, pais: t.pais, que: t.que, buscar: t.buscar, prod: t.prod,
hecho: (anio, vias) => `${t.hecho} in ${anio}${vias}`,
parte: (p, nombre) => `${p} of ${nombre ? `${t.lo} of ${nombre}` : "the total"}`,
compro: anio => `${t.compro} in ${anio}`,
elegido: n => `${t.prod}: ${n}`,
nada: anio => `No ${t.lo} match these filters in ${anio}.`,
total: (anio, monto, nombre, vias) => `In ${anio}, Argentina ${t.verbo} ${monto}${nombre ? " in " + nombre : ""}${vias}. `,
primero: (pais, p) => `The ${t.primero} was ${el(pais)}, with ${p} of the total. `,
tabla: (nombre, anio) => `${t.tabla}${nombre ? " of " + nombre : ""} ${t.porPais}, ${anio}`,
...mas
});
DATINA_HERR.en("rutas", {
idioma: "en-US",
lista,
mayuscula: s => s.charAt(0).toUpperCase() + s.slice(1),
minuscula: s => s.toLowerCase(),
plata: {miles: n => `US$${n} billion`, millones: n => `US$${n} million`},
corto: {miles: n => `US$${n} billion`, millones: n => `US$${n} million`},
toneladas: {millones: n => `${n} million metric tons`, miles: n => `${n},000 metric tons`, una: n => `${n} metric tons`, corto: n => `${n}${n === "0" ? "" : ",000"} metric tons`},
km: n => `${n} km`,
via: {mar: "By sea", tierra: "By land", "avión": "By air"},
viaMedio: {mar: "by sea", tierra: "by land", "avión": "by air"},
ruta: {mar: "Sea route", tierra: "Land route", "avión": "Air route", "": "Route"},
soloVias: (l, suyas) => suyas.length ? ` (${suyas.join(" and ")} only)` : "",
salida: {"Ducto a Chile y Uruguay": "Gas pipeline", "Línea a Brasil y Uruguay": "Power line", "Por sus propios medios": "Under their own power"},
flujos: {
exp: flujo({todo: "All exports", verbo: "exported", hecho: "Exported", lo: "exports", primero: "top destination", Socio: "Top destination", Prod: "Top product", prods: "Top products",
socios: "Top destinations", pais: "Destination country", compro: "Bought", que: "What it buys", buscar: "Search for a product", prod: "Product", tabla: "Exports",
porPais: "by destination country", grupo: "Category", mapa: "Map of the routes"}, {
via: (nombre, p, si) => `${nombre}: ${p} of exports. ${si ? "On" : "Off"}`,
porDonde: "Where it leaves from", nodo: "Exit port", salio: anio => `Shipped in ${anio}`, adonde: "Where it goes", queAca: "What leaves from here", toca: "Select to see what leaves from here", llega: "Arrives at",
sinPais: (p, sp) => `The map shows ${p} of the total. Another ${sp} has no destination country reported (INDEC, the national statistics institute, publishes it as confidential). The rest either went to countries outside the table of destinations or has no route that can be drawn.`}),
imp: flujo({todo: "All imports", verbo: "imported", hecho: "Imported", lo: "imports", primero: "top country of origin", Socio: "Top country of origin", Prod: "Top category", prods: "Top categories",
socios: "Top countries of origin", pais: "Country of origin", compro: "Sold to Argentina", que: "What it sells", buscar: "Search for a category", prod: "Category", tabla: "Imports",
porPais: "by country of origin", grupo: "Group", mapa: "Map of the routes"}, {
via: (nombre, p, si) => `${nombre}: ${p} of imports. ${si ? "On" : "Off"}`,
porDonde: "Where it enters", nodo: "Entry port", salio: anio => `Arrived in ${anio}`, adonde: "Where it comes from", queAca: "What enters here", toca: "Select to see what enters here", llega: "Leaves from",
total: (anio, monto, nombre, vias) => `In ${anio}, Argentina imported ${monto}${nombre ? " in " + nombre : ""}${vias}, including freight and insurance. `,
sinPais: (p, sp) => `The map shows ${p} of the total. Another ${sp} has no country of origin reported. The rest either came from countries outside the table of destinations (such as Japan or Taiwan) or has no category.`}),
ser: flujo({todo: "All services", verbo: "sold", hecho: "Services sold", lo: "service exports", primero: "top buyer", Socio: "Top buyer", Prod: "Top service", prods: "Top services",
socios: "Top buyers", pais: "Buyer country", compro: "Bought", que: "What it buys", buscar: "Search for a service", prod: "Service", tabla: "Service exports",
porPais: "by country", grupo: "Type of service", mapa: "Map of the buyer countries"}, {
parte: (p, nombre) => `${p} of ${nombre ? `service exports under “${nombre}”` : "the total"}`,
total: (anio, monto, nombre) => `In ${anio}, Argentina sold ${monto} in services${nombre ? ` under “${nombre}.”` : "."} `,
tabla: (nombre, anio) => `Service exports by country${nombre ? `: ${nombre}` : ""}, ${anio}`,
sinPais: (p, sp) => `Another ${sp} has no country reported (confidential or undetermined countries, regions and international organizations).`})
},
dibuja: p => `The map shows ${p} of the total.`,
todoRubro: "All",
cortoRubro: {pp: "Primary", moa: "Agro-industry", moi: "Industry", ce: "Energy"},
cortoGrupo: {ins: "Supplies", con: "Consumer"},
sinCategoria: "No category reported",
sinRubro: "No product reported",
sinPaisInformado: "No country reported",
sub: (que, anio, hay) => `${que}, ${anio}. ${hay ? "The routes are simulated" : "No routes: services are not shipped"}`,
sinDatos: "No data",
primerAnio: "First year of the series",
frente: (v, anio) => `${v} compared with ${anio}`,
porVia: "By mode of transport",
sinCaminoEn: p => `${p} with no route on the map`,
compraron: "Countries that bought services",
compraronSub: "Countries with their own figure: the others are confidential",
nadaFiltros: "Nothing matches these filters.",
cols: ["Country", "Millions of dollars", "% of total", "Main route"],
sinCamino: "No route drawn",
enAvion: s => `By air from ${s}`,
porTierra: d => `By land, through ${d}`,
porMar: (a, b) => `By sea, from ${a} to ${b}`,
deA: (a, b) => `${a} to ${b}`,
parteTotal: "Share of total",
puesto: "Rank",
puestoDe: (i, n) => `${i} of ${n}`,
paso: "Border crossing",
aeropuerto: "Departure airport",
pasoEn: anio => `Carried in ${anio}`,
cruza: "Crosses at",
saleDe: "Leaves from",
llegaA: "Arrives at",
distancia: "Simulated distance",
lleva: "What it carries",
cosecha: {
nombre: {106: "cereals", 107: "oilseeds"},
sub: (que, camp, anio) => `${que.charAt(0).toUpperCase() + que.slice(1)}, ${camp} season, the one that ends in ${anio}. This is what was harvested, not what was exported`,
cargando: "Loading the harvest by department.",
falla: "The harvest by department could not be loaded. The table can be downloaded below.",
sinCampania: anio => `There is no harvested season for ${anio}.`,
frase: (camp, ton, que, n, provs, mitad, deProvs) => `In the ${camp} season, ${ton} of ${que} were harvested in ${n} departments. `
+ (provs.length < 2 ? "" : `By province, ${lista(provs.map(([p, v], i) => i ? `${p} for ${v}` : `${p} accounted for ${v} of the country's harvest`))}. `)
+ `Half was harvested in ${mitad} departments, in ${lista(deProvs)}.`,
caption: (que, camp) => `Harvest of ${que} by department, ${camp} season`,
cols: ["Department", "Province", "Metric tons", "% of the country"],
sinDep: "Department not reported",
sinDepDe: prov => `${prov}, department not reported`,
dep: (d, prov) => `${d} (${prov})`,
leyenda: "Share of the country's harvest:",
tramos: ["Less than 0.25%", "0.25% to 0.5%", "0.5% to 1%", "1% to 2%", "2% or more"],
deProv: prov => `${prov === "Buenos Aires Province" ? "Partido (department)" : "Department"} in ${prov}`,
en: camp => `Harvested in ${camp}`,
parte: "Share of the country",
nota: (que, puerto) => `This is what was harvested, not what was exported.${puerto ? ` By sea, ${que} mostly leave from ${puerto}.` : ""} No one publishes which port each department's harvest leaves from.`,
tip: (ton, que) => `${ton} of ${que}`,
tipParte: (p, camp) => `${p} of the country's harvest, ${camp}`
},
verTabla: "View table",
ocultarTabla: "Hide table",
reproducir: "Play",
pausa: "Pause",
mover: "Start the animation",
quieto: "Pause the animation",
oceanos: ["Atlantic Ocean", "Pacific Ocean", "Indian Ocean"],
gestos: {windows: "To zoom in, use Ctrl and the mouse wheel", mac: "To zoom in, use ⌘ and the mouse wheel", celular: "Use two fingers to move the map"},
cargando: "Loading the data.",
falla: "The data could not be loaded."
});
})();
