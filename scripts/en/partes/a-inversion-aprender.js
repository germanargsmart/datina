// El artículo de la inversión por alumno y Aprender, en inglés (docs/roadmap/INGLES.md): los textos de a-inversion-aprender en ART
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js)
EN.articulo("a-inversion-aprender", () => ({
  contexto: "Most education spending goes to teachers' salaries, and the cost of running schools differs from place to place. This article looks at whether the provinces that spend the most per student are also the ones with the best results in math.",
  medimos: ["Spending per student, called education investment in the charts, is what each province spends on education, including money from the national government, for each student in its public schools.",
    "Aprender is Argentina's national learning assessment. In math, it measures what share of 6th graders reach a satisfactory or advanced level, the two highest of four."],
  preg: {gasto_alumno: "How much does each province spend per student?", aprender_mat: "What share of children reach a satisfactory or advanced level in math in each province?"},
  txtVar: {gasto_alumno: "Provinces with small, scattered schools or with higher teacher salaries spend more per student.",
    aprender_mat: () => "Aprender tests children in public and private schools, with the same exam across the country. " + TXP.cuentas.aprPais()},
  serie: {gasto_alumno: {preg: "How has spending per student changed over the years?", dato: "Spending per student", unidad: "pesos per student, adjusted for inflation", u: "# pesos per student",
    txt: "Spending mostly follows teachers' salaries, which account for most of it: when salaries lose ground to inflation, spending per student falls."}},
  txt: c => { const r = TXP.cuentas.aprEstatal(c, "gasto_alumno");
    return r == null ? "" : "Because the spending figure covers only public schools, it is worth looking at their results as well. The correlation between spending and the share of public school children who reach a satisfactory " +
      `or advanced level is ${TXP.cuentas.rTxt(r)}, a ${EN.fuerza(r)} relationship.`; },
  notas: ["Spending: Coordination Office for Education System Cost Studies (CGECSE), education spending per public school student.",
    "Aprender: Datina's own calculations from the assessment's aggregated data, % of 6th graders."],
  limites: ["Spending is in pesos of the year of the data, not adjusted for the cost of living in each province or for the size of its schools: where there are few students per school or salaries are higher, each student costs more.",
    "Aprender tests 6th graders in public and private schools, and the spending figure covers only public school students.",
    "The spending figure leaves out what families pay to private schools, whose students also take the Aprender test.",
    "The Aprender results are Datina's own calculations from the aggregated data and differ slightly from those in the official report."],
}));
