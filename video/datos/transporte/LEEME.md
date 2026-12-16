# Tablas de la investigación de rutas y trenes (23 de diciembre de 2026)

El texto, los límites y las direcciones de las fuentes están en `../../guiones/transporte-datos.md`.

| Archivo | Qué tiene | Fuente | Cotejado con el original |
|---|---|---|---|
| `rutas_nacionales_superficie.csv` | Red nacional por superficie, 1940 a 1996 y 2023 | CEPAL y Cámara de la Construcción | sí |
| `rutas_nacionales_pavimento_anual_aprox.csv` | Pavimento nacional, 1936 a 2009, aproximado: solo para la forma de la curva | Gráfico de la Cámara de la Construcción, con Memorias de Vialidad | leído de los puntos del gráfico |
| `rutas_pavimento_nacional_y_provincial.csv` | Pavimento nacional y provincial, 1989 a 2023 | Varias, una por fila | lo dice cada fila |
| `rutas_nacionales_largo.csv` | Las 136 rutas, accesos y variantes, con su largo y su tránsito máximo de 2017 | Capas de Vialidad | medición propia |
| `rutas_nacionales_por_provincia.csv` | Km de cada ruta en cada provincia. El orden de las filas no es el recorrido | Capas de Vialidad y del IGN | medición propia |
| `provincias.csv` | Rutas de 2023, vías y pavimento cada 1.000 km² | Cámara de la Construcción, Consejo Vial Federal e IGN | totales y varias filas nacionales, y el cuadro provincial entero. Las vías son medición propia |
| `vias_serie.csv` | Vías de tren, 1860 a 2025. Varias series, no unirlas | Regalsky, Benedetti, Müller y CNRT | sí |
| `vias_por_operador_2025.csv` | Vías de carga en explotación y sin operación | CNRT | sí |
| `trenes_pasajeros_y_cargas.csv` | Pasajeros y cargas por año, 1993 a noviembre de 2026 | Planillas de la CNRT | sumas propias |
| `trenes_servicios_2025_2026.csv` | Pasajeros de cada servicio interurbano, regional y turístico | Planillas de la CNRT | sumas propias |
| `rutas_y_vias_cruce.csv` | Pavimento nacional contra vías | Las de arriba | sí |

- **Diferencias de 1 o 2 km:** sumar las filas da 37.271 y no 37.269 de pavimento nacional, 15.800 y no 15.799 de vías en explotación, y 21.106 y no 21.108 de vías activas. Es redondeo.
- **Toneladas por kilómetro:** algunos años quedan apenas cortos, porque a unas 84 filas de la planilla les falta ese dato.
- **`programas/`** guarda cómo se midió. Leen mapas y planillas bajados a una carpeta temporal, que no se guardaron: para volver a correrlos hay que bajarlos otra vez.
