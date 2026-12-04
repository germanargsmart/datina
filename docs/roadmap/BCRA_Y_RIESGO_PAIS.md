# APIs del BCRA y riesgo país (EMBI): qué hay y qué falta

Investigación del 4 de diciembre de 2026, a pedido del autor ("investigá todas las APIs del banco central, de EMBI riesgo país histórico de Argentina, para ir alimentando las secciones correspondientes"). Solo lectura: no se cambió ningún dato ni ninguna ficha. Este archivo está sin commit en `claude/remotion`, al lado del trabajo de video de otra sesión: conviene subirlo desde una rama propia.

## 1. Lo que Datina ya baja del BCRA

- API de Estadísticas Monetarias v4.0 (`bcra_monetarias()` en `01_descargar.py`): hoy el catálogo tiene 4.037 variables (el archivo guardado, 4.022) y Datina baja **70 series** (`bcra_series.csv`, 91.768 filas). El selector `BCR_SEL` (32 variables) vive en Precios y actividad.
- Planilla de reservas y liquidez (PDF mensual, desde 2007), tipo de cambio real multilateral, créditos hipotecarios UVA.

## 2. APIs públicas del BCRA probadas el 4/12/2026 (sin clave)

La página oficial del catálogo (`bcra.gob.ar/catalogo-de-apis-banco-central/`) no lista direcciones en el HTML, así que **no pude enumerar "todas" desde la fuente**. Probé las que conocía:

| API | Estado | Qué da | Sirve a Datina |
|---|---|---|---|
| `estadisticas/v4.0/Monetarias` | 200 | 4.037 variables, diarias y mensuales | Sí, se usa menos del 2% |
| `estadisticascambiarias/v1.0/Cotizaciones/{moneda}` | 200 | cotización diaria por moneda, desde 2002 como mínimo | Poco: el dólar de referencia ya está |
| `estadisticascambiarias/v1.0/Maestros/Divisas` | 200 | lista de monedas | No |
| `centraldedeudores/v1.0/Deudas/{CUIT}` | 404 sin CUIT | deuda de una persona | No (dato personal) |
| `cheques/v1.0/entidades` | 200 | entidades y cheques por número | No |
| `transparencia/v1.0/...` (Régimen de Transparencia, tasas y comisiones por banco) | 404 en las dos rutas que probé | Sin confirmar si existe | Pendiente: buscar la ruta exacta en el portal de desarrolladores |

Tiempos medidos: una serie de 26 años tarda 0,1 a 0,3 segundos. Bajar 549 series nuevas serían 1 a 3 minutos de pedidos. La demora de más de una hora que registra ESTADO vino de pedir desde 1940 y de los reintentos año por año, no de la velocidad de la API. Cualquier descarga nueva necesita la aprobación del autor y respetar el tope de 25 minutos de `bcra_monetarias()`.

## 3. El hallazgo más útil: dato por provincia

"Depósitos por tipo de titular" (593 variables) y "Préstamos por tipo de titular" (321) traen, **mensual de diciembre de 1999 a septiembre de 2026, en miles de pesos corrientes**, para el sector público de cada provincia:

- Total de depósitos y de préstamos de la provincia, de sus municipios y de sus empresas provinciales y municipales.
- Depósitos por tipo de cuenta (corriente, caja de ahorros, plazo fijo) y utilización de fondos unificados.
- Ejemplos de id: 320 y 321 (CABA), 323 y 324 (provincia de Buenos Aires).

No todas las jurisdicciones tienen todas las series (hay 45, 44, 43 y 23 según la medida): **falta armar la matriz jurisdicción por medida** antes de prometer las 24. La variable 499 (San Luis) devolvió ceros en agosto y septiembre de 2026, y habría que ver cuántas series quedan en cero. Los valores son pesos corrientes: para comparar en el tiempo hay que deflactar (Datina ya tiene el IPC del INDEC para eso) o dividir por habitante.

Es el sector público provincial frente al sistema bancario, **no** los depósitos de las personas de cada provincia. Hoy no se usa ninguna de estas series.

## 4. Otras series sin usar

2.412 **tasas de préstamos** por línea y plazo (mensuales desde 1993), 10 tasas de depósitos desde 1990, 74 préstamos por tipo de titular y destino (hipotecarios para construcción, refacción y compra), 99 préstamos por línea y 234 depósitos por cuenta (se usan 10).

## 5. Riesgo país (EMBI)

- **El BCRA no lo publica** (ninguna de las variables) y **datos.gob.ar tampoco** (la búsqueda "EMBI" da cero; los bonos del IAMC terminan en 2020).
- El índice es de **JP Morgan** y propietario. Hay dos republicadores que andan hoy:

| Fuente | Qué es | Cobertura | Estado |
|---|---|---|---|
| **BCRP, Banco Central de Reserva del Perú** (`estadisticas.bcrp.gob.pe/estadisticas/series/api/`) | Banco central, API oficial, sin clave. Diaria `PD04710XD` ("Spread EMBIG Argentina, pbs"), mensual `PN01130XM` | Diaria del 2/1/1998 al **3/9/2026** (7.480 datos), mensual desde agosto de 2006 | Oficial, pero **atrasa unos tres meses** y es de un banco extranjero |
| **ArgentinaDatos** (`api.argentinadatos.com/v1/finanzas/indices/riesgo-pais`) | API comunitaria, sin clave | Diaria del 22/1/1999 al **3/12/2026**, 7.759 datos, sin duplicados | Fresca, pero intermediario y sin licencia verificada. **641 datos caen en fin de semana** (el 2020 tiene los 366 días): es la serie rellenada, hay que quedarse con los días hábiles |

- Chequeos: 7.053 fechas en común, y en la mitad coinciden exacto. La diferencia media es de unos 26 puntos y hay días con diferencias grandes (máxima 1.294): **no son la misma serie día por día** (distinto índice o distinta alineación). El 3/9/2026 dan 496 el BCRP y 494 ArgentinaDatos. El máximo de ArgentinaDatos es 7.222 el 7/8/2002, y el 31/12/2001 da 4.404: razonable. No revisé la serie de República Dominicana ni la de Finanzas.
- Cambió mucho hace poco: 494 (3/9/2026), 607, 787, 985 (30/11/2026) y 984 (3/12/2026). Si se publica, hay que decir fecha y fuente en cada cifra.

Caminos, para que el autor elija:

1. **BCRP (Perú) para la historia y ArgentinaDatos para lo reciente**, con la fuente dicha tal cual ("JP Morgan, vía BCRP") y empalmando en una fecha fija. Es lo más oficial que existe hoy, pero tiene el problema de las dos series distintas.
2. **Solo el BCRP**: una sola fuente institucional, con tres meses de atraso (avisado en la ficha, como ya hace el aviso de dato atrasado de 03).
3. Spread propio (rendimiento de los bonos soberanos menos el bono del Tesoro de los Estados Unidos): no verificado que haya serie histórica abierta, y no sería el EMBI.
4. No publicarlo.

## 6. Dónde entraría (páginas que existen)

Las secciones salen de `GRUPOS` en `03_construir_sitio.py`: Economía (`economia`, `empresas`, `construccion`, `gobierno`) y Sector externo (`externo`). Ya hay una ficha de **deuda de las provincias** (`deuda_provincias`, por acreedor, un solo corte): lo nuevo no la repite, la complementa.

| Dato | Página | Cuidado |
|---|---|---|
| Depósitos y préstamos del sector público provincial, por jurisdicción | Gobierno (junto a la deuda provincial) y perfil provincial | Que no se lea como depósitos de las personas. Ceros a revisar. |
| Tasas de préstamos | Precios y actividad (selector del BCRA) y Construcción (hipotecarios) | La inflación del BCRA no se repite: toda sale del INDEC. |
| Riesgo país | Sector externo, junto a reservas | Fuente y fecha en cada cifra. Es un índice privado. |

Nada de esto se implementó. Cada ficha nueva necesita su origen en `relaciones.json`, su par en `mismo_dato.json` si repite una variable, y las pruebas de `.claude/rules/pruebas.md`. Antes de abrir un PR hay que mirar los PR abiertos (regla de un solo frente).
