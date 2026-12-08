# Causas de muerte: sección dentro de Salud

Pedido del autor del 7 de diciembre de 2026: "una sección dentro de salud para entender cuáles son las causas de muerte más frecuentes de los argentinos, desde el primer año que esté disponible, investigá en libros, académicos, bases de datos públicas".

Estado: hecho y unido a `main` con el PR #216 el 7 de diciembre de 2026 (rama `claude/causas-muerte`, desde `main`).

## Decisiones del autor (7 de diciembre de 2026, las cuatro recomendadas)

1. Un capítulo nuevo en Salud, "De qué se muere" (desde el 8 de diciembre de 2026, "Mortalidad y sus causas": al autor el primer nombre le pareció "muy fuerte", y eligió este entre tres), con las fichas nuevas, las de causas que ya estaban y, al final, las muertes violentas con las líneas de ayuda. El resto de Salud queda en "Vida y atención". Es la primera vez que Salud tiene capítulos.
2. La Base de Mortalidad de la OMS para 1979 a 2004, como excepción declarada: solo el país, citando a la OMS, y fuera de la API, los Dataset y `llms.txt` (`TABLAS_SIN_LICENCIA_DATINA` en 03), porque sus condiciones piden uso no comercial.
3. Antes de 1979, una tabla transcripta con la obra y la página de cada cifra (`datos/manual/mortalidad_historica.csv`: Grushka 2014 y Accinelli y Müller), y el total de muertes desde 1914 de la DEIS.
4. La población por sexo y edad antes de 2022: las estimaciones del INDEC anteriores (base Censo 2001 interpolada por Datina de 1979 a 2009, base Censo 2010 de 2010 a 2021), como excepción declarada, con los empalmes dichos en la nota.

## Qué se hizo

- `scripts/oms_mortalidad.py` (una sola vez) deja `datos/manual/oms_mortalidad_argentina.csv`, y `scripts/poblacion_historica.py` (una sola vez) deja `datos/manual/indec_poblacion_edad_1979_2021.csv`. Los dos frenan si una suma no cierra o cambia una cifra conocida.
- `02_procesar.py` arma `causas_muerte_ranking` (la lista de causas por sexo y edad del último año, con las poco precisas aparte y sin puesto), `causas_muerte_serie` (grupos de causas desde 1979, tasa ajustada por edad con la población del país de 2022 y % de las muertes), `causas_muerte_edades`, `causas_poco_precisas_provincias`, `causas_poco_precisas_pais`, `defunciones_1914` (la serie histórica de la DEIS, que llega a 2023, completada con el total de las defunciones por causa: el armado frena si los años que comparten no dan igual) y `mortalidad_historica`. El resumen va en `causas_muerte.dm`.
- Cinco fichas nuevas en Salud (`f-causas-ranking`, `f-causas-historia`, `f-defunciones-siglo`, `f-causas-edad` y `f-poco-precisas`), con sus textos en `TX` (`datina.js`: `dmRanking` y `dmEdades` los escriben también al elegir otro sexo, edad o vista), su código en `scripts/partes/salud.js` y su inglés. Tres temas nuevos en "Para entender los datos": la transición epidemiológica, la tasa ajustada por edad y las causas poco precisas, con citas textuales de la OPS (2017), Grushka (2014) y la Academia Nacional de Medicina.
- `areasApiladas` admite `cfg.eventos` (una línea punteada con su nombre, como en las líneas): marca el paso a la CIE-10 en 1997.
- Las tasas de suicidio no entran: las causas externas van siempre juntas, sin ranking propio ni cifra destacada.


## Fuentes de datos (verificadas el 7 de diciembre de 2026)

| Tramo | Fuente | Desagregación | Notas |
|---|---|---|---|
| 1914 a 2023 | DEIS, serie histórica de defunciones por jurisdicción (datos.salud.gob.ar, CC BY 4.0) | Total de muertes, país y 24 jurisdicciones, sin causa | 1971 a 1974 vienen en cero: faltan, no son cero |
| 1979 a 1996 | Base de Mortalidad de la OMS, `morticd09`, país 2020, lista `09A` (Basic Tabulation List de la CIE-9) | País, sexo, edad | La lista cierra exacta (1985: las partes suman las 239.181 del total `B00`). Términos de la OMS: uso no comercial y citar a la OMS |
| 1997 a 2004 | OMS, `morticd10_part1` y `part2`, lista `104` (CIE-10 a 4 caracteres) | País, sexo, edad | Lo que la DEIS informa a la OMS |
| 2005 a 2024 | DEIS, `defwebAA.csv` (2005 a 2019), `defwebAA_0.csv` (2020 a 2022), `defweb23.csv`, `datos_sobre_defunciones_2024.csv` | CIE-10 a 3 caracteres, provincia de residencia, sexo, grupo de edad | 2005 a 2014 con coma y Latin-1, después punto y coma. Grupos de edad nuevos en 2024 (24 tramos) |

OMS contra DEIS en los años que comparten: 2006 da exactamente 292.313 en las dos, 2005 y 2007 difieren menos de 1%.

No hay base descargable por causa antes de 1979. La OMS no tiene a la Argentina con la CIE-7 ni la CIE-8 (planilla de disponibilidad de febrero de 2026).

### El corte de 1997 (CIE-9 a CIE-10), porcentaje de las muertes del país

| Grupo | 1996 (CIE-9) | 1997 (CIE-10) |
|---|---|---|
| Corazón y circulación | 39,3 | 34,5 |
| Tumores | 19,9 | 19,9 |
| Respiratorias | 8,6 | 10,7 |
| Mal definidas | 3,5 | 6,4 |
| Causas externas | 6,9 | 7,2 |
| Infecciosas | 3,7 | 4,7 |

Tumores y causas externas pasan el corte casi sin cambio. Corazón, respiratorias y mal definidas no se pueden leer de un lado al otro.

## Bibliografía leída

- Grushka, C. (2014), "Casi un siglo y medio de mortalidad en la Argentina", Revista Latinoamericana de Población 8(15): 93-118. Esperanza de vida 32,9 años en 1869-95 y 75,3 en 2008-10 (cuadro 2). Infecciosas 18,1% de las defunciones en 1911 y 3,7% en 1960 (gráfico 6). Tasas estandarizadas 1960 a 2010 (cuadro 6): todas las causas de 860 a 465 cada 100.000 (-45,9%), infecciosas -76,2%, tumores -45,3%, cardiovasculares -43,8%, externas -39,1%.
- Accinelli, M. y Müller, M., Notas de Población 17, CELADE. Esperanza de vida del Noroeste 37,9 años en 1913-15 y 59,5 en 1969-71, Buenos Aires 51,4 y 66,2 (cuadro 2).
- OPS (2017), Lineamientos básicos para el análisis de la mortalidad (copia en https://argentina.gob.ar/sites/default/files/lineamientos_esp-web.pdf). Rankings (pp. 56-62), causas poco útiles (pp. 39-40), redistribución de mal definidas (pp. 65-66), estandarización (pp. 69-72), revisiones de la CIE (pp. 34-38). Lista de causas seleccionadas de la DEIS en su anexo 3.
- Macchia, A. y González Bernaldo de Quirós, F. (2026), Tendencia de la mortalidad en Argentina durante el período 2005 a 2024, Observatorio Académico de Salud Pública y Epidemiología, IIE-Academia Nacional de Medicina, reporte técnico 5 (https://anm.edu.ar/wp-content/uploads/2026/09/IIE-Reporte-tendencias-de-mortalidad-en-Argentina-final.pdf). En 2024 solo 52,9% de las muertes con una causa suficientemente informativa. R00-R99 alrededor de 7,7%.
- Mariani, J. y Macchia, A. (2024), exceso de mortalidad 2020-2022, MEDICINA 84: 708-716.
- Becker, R. y otros (2006), "A method for deriving leading causes of death", Bulletin of the WHO 84(4): 297-304 (solo el resumen y lo que resume OPS 2017).
- NCHS, ranking de causas de muerte (lista de 113 causas, no rankea los rubros residuales ni los síntomas).

Lo que no se encontró: el año en que el corazón y los tumores superaron a las infecciosas con cifras de época, series anuales por causa antes de 1960 y la publicación de la DEIS que fecha el paso a la CIE-10.

"Códigos basura" es el término del estudio de Carga Mundial de Enfermedad (IHME). La OPS habla de "causas poco útiles". En 2024 los códigos más registrados son neumonía sin especificar (J18, 39.185), insuficiencia cardíaca (I50, 26.404), causa desconocida (R99, 20.641), insuficiencia respiratoria (J96, 18.589) y sepsis (A41, 17.465).

## Reglas que ya rigen

- Causas externas juntas, sin separar ninguna (regla del autor de la etapa 39, `GRUPOS_CM`). El suicidio no entra en rankings ni en cifras destacadas. Ninguna tabla por código a 3 caracteres se publica (tendría X60-X84).
- Salud tiene edición en inglés: cada texto nuevo lleva su inglés.

## Lo que queda

- Las citas de Naghavi y otros (2010) y de la página de la Base de Mortalidad de la OMS no se verificaron contra el texto completo: no se usan en "Para entender los datos".
- Cuando la DEIS publique 2025: `01_descargar.py` baja el archivo nuevo (agregarlo a `FUENTES`), y 02 corre el último año solo. Si la DEIS extiende su serie histórica de 1914, el control de 02 compara los años que comparten.
