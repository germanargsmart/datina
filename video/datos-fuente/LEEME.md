# Datos de fuente del proyecto de video

`ipc-empalme.csv`: tres índices de precios al consumidor, nivel general, por mes desde enero de 1995, tal como los publica la
API de Series de Tiempo de datos.gob.ar (Subsecretaría de Programación Macroeconómica). Solo se cambió el encabezado y el día
de cada mes. Lo baja `node scripts/preparar-salarios.mjs --bajar-ipc`.

| Columna | Serie de la API | Organismo |
|---|---|---|
| `ipc_gba_indec` | `178.1_NL_GENERAL_0_0_13` | INDEC, IPC-GBA histórico (serie discontinuada en abril de 2008) |
| `ipc_san_luis` | `197.1_NIVEL_GENERAL_2014_0_13` | Dirección Provincial de Estadística y Censos de San Luis |
| `ipc_caba` | `193.1_NIVEL_GENERAL_JULI_0_13` | Instituto de Estadística y Censos de la Ciudad de Buenos Aires (base julio 2011 a junio 2012) |

Sirven solo para la serie larga del salario del video de salarios: el empalme y sus controles están en
`scripts/preparar-salarios.mjs`. El sitio de Datina usa solo el IPC del INDEC.

`pobreza-region.csv`: qué parte de la población de 16 países de América Latina vive con menos que la línea argentina, llevada a dólares
por persona por día a paridad de poder adquisitivo de 2021. Sale de la Poverty and Inequality Platform del Banco Mundial. Lo baja
`node scripts/preparar-pobreza.mjs --bajar` y lo usa `scripts/guion-voz-pobreza.mjs`. En `tipo`, `encuesta` es un dato medido ese año,
`interpolacion` está calculado entre dos encuestas y `extrapolacion`, llevado desde la última: todo 2026 es extrapolación. Es un cálculo
para el video: el sitio de Datina no tiene estos datos.

`pobreza-medio-siglo.csv`: las cifras del video de la pobreza en medio siglo (personas en millones, tasas en % de las personas), con su
fuente. Las calcula `python scripts/pobreza-pais-region.py CARPETA` y las usa `scripts/guion-voz-pobreza-medio-siglo.mjs`. El total de 1974
es una estimación de Datina: ese año solo se medía el Gran Buenos Aires.
