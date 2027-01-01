// El mapa de los departamentos en inglés (docs/roadmap/INGLES.md, 29 de diciembre de 2026): los textos de L en scripts/partes/departamentos.js, con las
// mismas claves, y el título y el texto de la ficha (TX). El nombre, la unidad y la fuente de cada indicador llegan en castellano en los datos
// (R.departamentos.meta): el nombre, la fuente y la unidad sin su período salen de "valores" de textos.json, y el período, de EN.per.
(() => {
const {per, nom, val} = EN;
const prov = c => nom(NOMBRES[c]);
const minus = s => s.charAt(0).toLowerCase() + s.slice(1);
// "víctimas cada 100.000 habitantes, promedio 2023 a 2025": la medida y su período. Uno con otra forma es un error al cargar, que frena el armado
const unidad = u => {
  let m;
  if ((m = u.match(/^% de cambio entre (\d{4}) y (\d{4}), estimación$/))) return `% change from ${m[1]} to ${m[2]}, estimate`;
  if ((m = u.match(/^(.+), promedio (\d{4} a \d{4})$/))) return `${val(m[1])}, average for ${EN.anios(m[2])}`;
  if ((m = u.match(/^(.+), Censo (\d{4})$/))) return `${val(m[1])}, ${m[2]} census`;
  if ((m = u.match(/^(.+), promedio de 12 meses a precios de (.+)$/))) return `${val(m[1])}, 12-month average in ${per(m[2])} pesos`;
  if ((m = u.match(/^(.+), promedio de los 12 meses hasta (.+)$/))) return `${val(m[1])}, average for the 12 months through ${per(m[2])}`;
  if ((m = u.match(/^(.+), padrón de (.+)$/))) return `${val(m[1])}, registry as of ${per(m[2])}`;
  if ((m = u.match(/^(.+), ([^,]+)$/))) return `${val(m[1])}, ${per(m[2])}`;
  throw new Error(`datina, inglés: la unidad "${u}" de Departamentos no se entiende (scripts/en/partes/departamentos.js)`);
};
const QUINTO = ["lowest", "second-lowest", "middle", "second-highest", "highest"];
EN.anotar("TX", () => ({
  "mapa-dep-titulo": "How much does each indicator vary from one department to another?",
  "mapa-dep": `Each province is divided into departments, similar to counties. They are called partidos in Buenos Aires Province and comunas in Buenos Aires City, ` +
    `and there are ${n0(R.departamentos.n)} in the whole country. The map brings together data from several sources. Homicides, robberies and traffic deaths come from ` +
    `the National Criminal Information System (SNIC), and the age of the population from the National Registry of Persons (RENAPER). Place of birth, housing and ` +
    `households come from the 2022 census by INDEC, the national statistics institute, which also estimates population growth through ${R.departamentos.pob_fin}. ` +
    `Schools come from the Education Secretariat's official registry, and private-sector jobs and salaries from the Secretariat of Labor. Click or tap a province to zoom in.`,
}));
EN.anotar("TXP:departamentos", () => {
  // todos los indicadores al cargar, no solo el que se ve: uno sin inglés frena el armado
  const TXT = Object.fromEntries(Object.entries(R.departamentos.meta).map(([k, m]) => [k, [val(m.nombre), unidad(m.unidad), val(m.fuente)]]));
  return EN.textos("departamentos", {
    nombre: k => TXT[k][0],
    unidad: k => TXT[k][1],
    fuente: k => TXT[k][2],
    columna: k => EN.colYa(`${TXT[k][0]}, ${TXT[k][1]}`),
    ordenTabla: (p, q) => nom(p.territorio).localeCompare(nom(q.territorio), "en") || p.departamento.localeCompare(q.departamento, "es"),
    prov,
    orden: (p, q) => p.localeCompare(q, "es"),
    noEsta: "That department was not found. Choose one from the list, with its province.",
    sinMapa: tr("No se pudo cargar el mapa."),
    mapa: nombre => `Map by department: ${minus(nombre)}`,
    sinDato: tr("sin dato"),
    escuelas: n => `${n} regular primary and secondary schools`,
    habitantes: (a, b) => `${a} residents in ${R.departamentos.pob_ini} and an estimated ${b} in ${R.departamentos.pob_fin}`,
    hogares: n => `${n} households in the 2022 census`,
    empleos: n => `${n} registered private-sector jobs`,
    personas: n => `${n} people registered with RENAPER`,
    pais: "Argentina",
    lugar: (lugar, nombre) => `${lugar}: ${minus(nombre)}`,
    elegidoSinDato: "no data.",
    elegido: (v, u, quinto) => `${v} (${u}). It is in the ${QUINTO[quinto]} fifth of the country's departments.`,
    pocasEscuelas: " It has few schools, so a single one moves this figure a lot.",
    pocaPoblacion: " It has few people, so a handful of cases moves this figure a lot.",
    pocosEmpleos: " It has few jobs, so a single company moves this figure a lot.",
    circulo: " On the map, it is circled.",
    altos: "Highest figures",
    bajos: "Lowest figures",
    nota: (nombre, u, fuente) => `${nombre}: ${u}. Source: ${fuente}. The colors divide the country's departments into five groups of the same size, from the lowest figures to the highest. `,
    notaEscuelas: min => `The figure counts the sites with regular primary or secondary education in the registry (each school and each annex), not the students. Community or cooperative-run ` +
      `schools do not count as private. Buenos Aires City's 15 comunas, or districts, are shown separately. The lists include only departments with at least ${min} schools.`,
    notaEmpleo: (min, salario) => `The figure counts registered jobs at private companies by the place where people work, not where they live. In oil and mining areas, many workers commute from elsewhere. ` +
      (salario ? `The salary is the gross pay reported by the employer, adjusted to the prices of the latest month with INDEC's consumer price index. ` : `The population is INDEC's estimate for ${R.departamentos.emp_pob}. `) +
      `Public-sector jobs, informal work and self-employment are not included. Buenos Aires City is reported as a single unit, so its 15 comunas, or districts, all show the same figure. ` +
      `The agency publishes these data as experimental and may revise them. The lists include only departments with at least ${min} jobs.`,
    notaEstim: min => `These are estimates that INDEC made from the 2022 census. They rest on assumptions about future births, deaths and moves in each department, so they are not ` +
      `measured data. Buenos Aires City's 15 comunas, or districts, are shown separately. The lists include only departments with at least ${min} households.`,
    notaCenso: min => `The census counts each person in the home where they usually live, and each percentage is calculated out of all the people, households or homes in the department, ` +
      `depending on the indicator. Unlike RENAPER, it separates Buenos Aires City's 15 comunas, or districts. The lists include only departments with at least ${min} households.`,
    notaSnic: (min, promedio) => `The SNIC counts the incidents and victims recorded by police and security forces, by the place where they occurred. In departments with few people, a ` +
      `handful of cases moves a rate a lot. That is why ${promedio ? "this rate is a three-year average and " : ""}the lists include only departments with at least ${min} people registered with RENAPER, the National Registry of Persons.`,
    notaRenaper: min => `RENAPER counts people with a national identity document (DNI) by the address they declared, which may not be where they live today. It is a registry of ` +
      `addresses, not a count of residents. It publishes a single figure for Buenos Aires City, so the city's 15 comunas, or districts, all show the same one. The lists include only departments with at least ${min} registered people.`,
  });
});
})();
