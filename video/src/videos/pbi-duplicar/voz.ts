// Con qué tiempos se arma: los de la voz grave grabada el 23 de diciembre de 2026, con las pausas del guion (pausar-voz.py).
import tiempos from "../../datos/pbi-duplicar-40s-grave-palabras-final.json";
export const ARCHIVO_VOZ: string | null = "voz/pbi-duplicar-40s-grave-final.wav";
export const TIEMPOS: { borrador?: boolean; duracionMs: number; palabras: { texto: string; inicioMs: number; finMs: number }[] } = tiempos;
