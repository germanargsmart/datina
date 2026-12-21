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
