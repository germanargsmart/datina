# De dónde sale la esperanza de vida de CABA y Chaco (revisado el 26 de diciembre de 2026)

Esperanza de vida al nacer, en años, ambos sexos, por jurisdicción de residencia. 2022 no está acá: sale de `sitio/datos/esperanza_vida_provincias.csv`.

- 1980-1981 y 1990-1992: INDEC, "Tablas provinciales de mortalidad, por sexo y edad 1990-1992" (14/9/1995), cuadro 1. https://biblioteca.indec.gob.ar/bases/minde/4si20_4.pdf
- 2000-2001: Grushka (2014), cuadro 7, pág. 112, con datos del INDEC. https://www.redalyc.org/pdf/3238/323835583005.pdf
- 2008-2010: INDEC, Serie Análisis Demográfico 37, cuadros 2 y 5. https://www.indec.gob.ar/ftp/cuadros/publicaciones/tablas_mortalidad_20082010.pdf
- 2019 a 2021: INDEC, tablas abreviadas de mortalidad 2019 y 2020-2022 (15/10/2025).

## Las cien vidas (27 de diciembre de 2026)

`src/datos/cien-vidas.json` sale de `datos/crudo/indec_tablas_mortalidad.csv` (sobrevivientes por edad, 2022, ambos sexos) con `scripts/preparar-cien-vidas.mjs`. Adentro de cada grupo de cinco años las vidas se reparten parejo, y el último se cierra en 106 años: son supuestos propios, por eso no se rotula ninguna edad suelta. El programa frena si el promedio de las cien no da la esperanza de vida publicada (tolerancia 0,1).
