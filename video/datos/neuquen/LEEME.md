# De dónde salen estos datos

Los escribe `python scripts/preparar-neuquen.py`, desde `video/`, para el guion "¿Por qué Neuquén es la provincia más rica del país?" (`guiones/neuquen-voz.md`). Primera vez: 21 de diciembre de 2026. No pasan por `01_descargar.py` ni entran al sitio.

- `produccion_por_habitante.csv`: CEPAL y Ministerio de Economía, valor agregado bruto por jurisdicción y rama, 2004 a 2025, en millones de pesos a precios de 2004 (edición del 18 de diciembre de 2026, con 2024 provisorio y 2025 preliminar). https://www.cepal.org/es/publicaciones/47900-desagregacion-provincial-valor-agregado-bruto-la-argentina-base-2004. El índice por habitante (país = 100) es un cálculo propio con las proyecciones de población del INDEC, que empiezan en 2022. CEPAL aclara que su estimación no reemplaza el cálculo de cada provincia.
- `fundar_control.csv`: la misma medida, calculada por Fundar (Argendata), hasta 2023. Se usa para saber quién estaba primera antes de 2022. https://argendata.fund.ar/data/CRECIM/provincia_pib_pc_relativo.csv
- `sueldos_zonas.csv` y `sueldos_ramas_neuquen.csv`: OEDE, Secretaría de Trabajo, remuneración bruta promedio por todo concepto de los asalariados registrados del sector privado, en pesos de cada mes. Junio y diciembre incluyen el aguinaldo. https://www.argentina.gob.ar/trabajo/estadisticas/oede-estadisticas-provinciales
- `puestos_neuquen.csv`: OEDE, asalariados registrados del sector privado en Neuquén, por trimestre, total y rama 11 (petróleo y gas, con sus servicios).

Los sueldos llegan más lejos que los del sitio, que al 21 de diciembre de 2026 terminaban en junio.
