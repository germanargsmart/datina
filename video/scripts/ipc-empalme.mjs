// El índice de precios empalmado de los videos, para descontar la inflación antes de 2017, cuando empieza el IPC nacional
// del INDEC que usa el sitio. Lo usan la serie larga del salario privado (preparar-salarios.mjs, desde 1996) y la del
// salario docente (guion-voz-docentes.mjs, desde 2003). El empalme:
//   hasta diciembre de 2006   serie histórica del IPC-GBA del INDEC, anterior a la intervención
//   enero 2007 a julio 2012   IPC de la Provincia de San Luis (Dirección Provincial de Estadística y Censos)
//   agosto 2012 a dic. 2016   IPC de la Ciudad de Buenos Aires (IPCBA, Instituto de Estadística y Censos de la Ciudad)
//   desde enero de 2017       IPC nacional del INDEC, el mismo del sitio
// San Luis y la Ciudad son los dos índices que el INDEC difundió como alternativos en noviembre de 2015 y en 2016. Las tres
// primeras series están en datos-fuente/ipc-empalme.csv (las baja preparar-salarios.mjs --bajar-ipc).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
export const IPC_ARCHIVO = join(video, "datos-fuente", "ipc-empalme.csv");
export const IPC_NOTA =
  "Inflación: IPC del INDEC hasta 2006 y desde 2017. De 2007 a 2016, cuando el del INDEC estuvo intervenido, los IPC de San Luis y de la Ciudad de Buenos Aires";
export const IPC_DESCRIPCION =
  "IPC-GBA del INDEC hasta 2006, IPC de San Luis de 2007 a julio de 2012, IPC de la Ciudad de Buenos Aires hasta 2016 e IPC nacional del INDEC desde 2017";

const tabla = (txt) => {
  const l = txt.trim().split(/\r?\n/);
  const cab = l[0].split(",");
  return l.slice(1).map((x) => Object.fromEntries(x.split(",").map((v, i) => [cab[i], v])));
};

// inflacionMensual: el texto de sitio/datos/inflacion_mensual.csv del sitio armado. Devuelve precio(mes), 1 en diciembre de
// 2006, con "AAAA-MM". Frena si el empalme no reproduce la inflación anual que publicó cada organismo.
export const crearPrecio = (inflacionMensual) => {
  const emp = Object.fromEntries(tabla(readFileSync(IPC_ARCHIVO, "utf8")).map((f) => [f.mes, f]));
  const nac = Object.fromEntries(tabla(inflacionMensual).map((f) => [f.periodo, Number(f.indice)]));
  const num = (mes, col) => {
    const v = Number(emp[mes]?.[col]);
    if (!emp[mes]?.[col] || !Number.isFinite(v)) throw new Error(`Falta ${col} de ${mes} en ipc-empalme.csv`);
    return v;
  };
  const precio = (mes) => {
    if (mes <= "2006-12") return num(mes, "ipc_gba_indec") / num("2006-12", "ipc_gba_indec");
    if (mes <= "2012-07") return num(mes, "ipc_san_luis") / num("2006-12", "ipc_san_luis");
    const k12 = num("2012-07", "ipc_san_luis") / num("2006-12", "ipc_san_luis");
    if (mes <= "2016-12") return (k12 * num(mes, "ipc_caba")) / num("2012-07", "ipc_caba");
    const k16 = (k12 * num("2016-12", "ipc_caba")) / num("2012-07", "ipc_caba");
    if (!nac[mes] || !nac["2016-12"]) throw new Error(`Falta el IPC nacional de ${mes}`);
    return (k16 * nac[mes]) / nac["2016-12"];
  };
  // Control del empalme: la inflación de diciembre a diciembre de cada tramo tiene que dar la que publicó su organismo
  // (INDEC 2002: 41,0%. San Luis 2010: 27,0%. Ciudad 2014: 38,0%).
  for (const [anio, esperado] of [["2002", 41.0], ["2010", 27.0], ["2014", 38.0]]) {
    const v = Math.round((precio(`${anio}-12`) / precio(`${Number(anio) - 1}-12`) - 1) * 1000) / 10;
    if (Math.abs(v - esperado) > 0.1) throw new Error(`El índice empalmado da ${v}% en ${anio} y su organismo publicó ${esperado}%`);
  }
  return precio;
};
