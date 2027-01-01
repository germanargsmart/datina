// El zócalo de efemérides de la portada en inglés (31 de diciembre de 2026, docs/roadmap/EFEMERIDES.md): lo que escribe scripts/partes/efemerides.js.
// El inglés de cada efeméride está en datos/manual/efemerides.csv, al lado del castellano
(() => {
EN.anotar("TXP:efemerides", () => EN.textos("efemerides", {
  mes: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  dia: (d, mes) => `${mes} ${d}`,
  hace: n => n < 1 ? "This year" : `${n} ${n > 1 ? "years" : "year"} ago`,
  pista: dia => `On this day, ${dia}. Use the arrow keys to move from one event to the next`,
  pausar: "Pause the events",
  reanudar: "Resume the events",
}));
})();
