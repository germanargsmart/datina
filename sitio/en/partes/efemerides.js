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
