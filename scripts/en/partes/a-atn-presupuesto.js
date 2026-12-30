// El artículo de los ATN y los votos del presupuesto, en inglés (docs/roadmap/INGLES.md): los textos de a-atn-presupuesto en ART
// (scripts/partes/articulos.js), con su misma forma. Lo controla EN.articulo (articulo.js)
EN.articulo("a-atn-presupuesto", () => ({
  contexto: "National Treasury Contributions (ATN, by their Spanish initials) are a fund meant to cover emergencies and financial imbalances in the provinces. The budget is the law that sets the national " +
    "government's spending and revenue each year. This article compares, province by province, how much each one received in ATN per resident with how often its legislators outside the governing bloc " +
    "voted for the budget. If the two go together, several readings are possible: that ATN are distributed according to legislators' support, that legislators vote according to the ATN their province " +
    "receives, or that both depend on something else, such as the size of each province or its governor's relationship with the national government.",
  medimos: ["ATN are funded with part of the taxes shared between the national government and the provinces. The Ministry of the Interior allocates them, without a fixed rule.",
    "Support for the budget is based on the general vote on each budget law, the vote on the bill as a whole. It adds up the votes of each province's deputies and senators who are not in the governing bloc: it is the share of those votes that were in favor.",
    `Because ATN vary widely from one year to the next, each province's figure is the yearly average for ${R.transferencias.desde} through ${R.transferencias.ult}, in ${R.transferencias.ult} pesos.`],
  preg: {atn_hab: "How much has each province received in ATN per resident?",
    apoyo_presupuesto: "How often did legislators outside the governing bloc vote for the budget?"},
  txtVar: {atn_hab: "The same amount comes to more per resident where fewer people live, which is why small provinces tend to rank high.",
    apoyo_presupuesto: "High support can come from legislators allied with the government in office, from each year's agreements or from the governor's relationship with the national government."},
  serie: {atn_hab: {preg: "How have ATN changed over the years?", dato: "The amount received per resident",
    unidad: "pesos per resident, adjusted for inflation", u: "# pesos per resident"}},
  notas: ["ATN: Presupuesto Abierto (open budget portal), Secretariat of the Treasury, accrued spending by destination province, adjusted for inflation with the GDP deflator.",
    "Votes: general votes (on the bill as a whole) on the budget laws in both chambers, with the bloc each legislator belonged to at the time."],
  limites: ["Provinces with fewer residents have more legislators per resident, because of how seats are allocated, and the same amount of ATN comes to more per resident where there are fewer people. This comparison does not adjust for the size of each province.",
    "These are few people who vote many times, and absences count as votes that were not in favor.",
    "The governing bloc is the largest bloc in the president's political group. Allied legislators in other blocs count as outside it, so provinces whose legislators usually side with the government in office show more support."],
}));
