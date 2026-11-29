# V-Dem y otros índices de democracia codificados por expertos como fuentes longitudinales para la Argentina

Notas de investigación del 28 de noviembre de 2026. Los valores de la Argentina salen de V-Dem v16 a través de la API pública de Our World in Data (OWID), que publica la estimación central y los límites inferior y superior de cada índice. Al final de la primera sección va la lista de identificadores de OWID para repetir la bajada con un script. Todo lo que no se pudo verificar está en "Gaps".

## 1. V-Dem: versión vigente, años de la Argentina, índices principales, componentes y valores en años clave

### Takeaway
La versión vigente es V-Dem v16 (marzo de 2026, datos hasta 2025, DOI 10.23696/vdemds26). La Argentina tiene datos anuales de 1789 a 2025 sin imputar, con intervalos de confianza para cada índice. La serie muestra el pico democrático de la historia argentina en 2023 (LDI 0,695) y una caída fuerte en 2024 y 2025 (LDI 0,524, EDI 0,690). El país sigue clasificado como "democracia electoral".

### Cited Findings

**Versión y cobertura**
- V-Dem v16 se publicó en marzo de 2026. El conjunto país-año "Full+Others" trae 531 indicadores de V-Dem, 251 índices y 62 indicadores de otras fuentes. — [V-Dem, Download the data](https://v-dem.net/data/the-v-dem-dataset/)
- La declaración de lanzamiento de v16 dice que el conjunto tiene puntajes de 179 países para 2025. — [V-Dem Steering Committee, release statement v16](https://v-dem.net/release-statement-for-v16-of-the-v-dem-dataset/)
- El Democracy Report 2026 habla de más de 32 millones de datos para 202 países y territorios entre 1789 y 2025, y se basa en el dataset v16. — [V-Dem Democracy Report 2026](https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf)
- OWID procesa "V-Dem (2026)", es decir v16, con lastUpdated 2026-03-17, próxima actualización 2027-03-17 y cobertura de 1789 a 2025. — [OWID, metadatos del indicador 1209753](https://api.ourworldindata.org/v1/indicators/1209753.metadata.json)
- La Argentina tiene 237 filas anuales (1789 a 2025) en el índice de democracia electoral, el liberal y el participativo, y en Regimes of the World. El deliberativo, el igualitario y la libertad académica empiezan en 1900, y las restricciones legislativas en 1811. — [OWID, CSV de electoral-democracy-index](https://ourworldindata.org/grapher/electoral-democracy-index), [OWID, indicador 1209740 (delibdem)](https://api.ourworldindata.org/v1/indicators/1209740.metadata.json)
- La marca "regime_imputed" de OWID ("si imputamos información de régimen de otro país del que este fue parte") vale False para la Argentina en los 237 años. La serie de 1789 a 1899 viene de la codificación histórica de V-Dem y no de una imputación. — [OWID, indicador 1209708](https://api.ourworldindata.org/v1/indicators/1209708.metadata.json)

**Índices y escalas (nombres de V-Dem y su equivalente en OWID)**

La correspondencia entre nombres es inferencia mía a partir de las descripciones de OWID. Hay que verificarla contra el codebook v16 antes de programar.

| Concepto | Variable V-Dem | Nombre en OWID (id central / bajo / alto) | Escala |
|---|---|---|---|
| Democracia electoral (EDI, poliarquía) | v2x_polyarchy | electdem_vdem (1209753 / 1209754 / 1209752) | 0 a 1 |
| Democracia liberal (LDI) | v2x_libdem | libdem_vdem (1209797 / 1209799 / 1209798) | 0 a 1 |
| Democracia participativa | v2x_partipdem | participdem_vdem (1209806 / 1209808 / 1209807) | 0 a 1 |
| Democracia deliberativa | v2x_delibdem | delibdem_vdem (1209740 / 1209741 / 1209742) | 0 a 1 |
| Democracia igualitaria | v2x_egaldem | egaldem_vdem (1209749 / 1209751 / 1209750) | 0 a 1 |
| Libertad de expresión y fuentes alternativas | v2x_freexp_altinf | freeexpr_vdem (1209774 / 1209775 / 1209773) | 0 a 1 |
| Elecciones limpias | v2xel_frefair | electfreefair_vdem (1209755 / 1209757 / 1209756) | 0 a 1 |
| Restricciones judiciales al Ejecutivo | v2x_jucon | judicial_constr_vdem (1209781 / 1209785 / 1209783) | 0 a 1 |
| Restricciones legislativas al Ejecutivo | v2xlg_legcon | legis_constr_vdem (1209791 / 1209793 / 1209792) | 0 a 1, sin dato en años sin Congreso |
| Libertades civiles | v2x_civlib | civ_libs_vdem (1209710 / 1209712 / 1209711) | 0 a 1 |
| Censura del gobierno a los medios | v2mecenefm | v2mecenefm (1209862 / 1209865 / 1209864) | escala del modelo de medición, aprox. de -4 a +4, más alto = menos censura |
| Libertad académica | v2xca_academ | v2xca_academ (1209878 / 1209880 / 1209879) | 0 a 1 |
| Empoderamiento político de las mujeres | v2x_gender | wom_emp_vdem (1209893 / 1209896 / 1209894) | 0 a 1 |
| Corrupción política | v2x_corr | corruption_vdem (1209730 / 1209734 / 1209732) | 0 a 1, más alto = más corrupción |
| Libertad de asociación | v2x_frassoc_thick | freeassoc_vdem (1209771 / 1209772 / 1209770) | 0 a 1 |
| Compra de votos | v2elvotbuy | v2elvotbuy (1209857 / 1209859 / 1209858) | escala del modelo, más alto = menos compra |
| Regimes of the World | v2x_regime | regime_row_owid (gráfico political-regime) | 0 autocracia cerrada, 1 autocracia electoral, 2 democracia electoral, 3 democracia liberal |

Fuentes de la tabla: los ids y nombres salen de la API de OWID (por ejemplo [1209753](https://api.ourworldindata.org/v1/indicators/1209753.metadata.json) y [1209862](https://api.ourworldindata.org/v1/indicators/1209862.metadata.json)). La catalogPath de todos es `grapher/democracy/2026-03-17/vdem/vdem_multi_with_regions`. Las descripciones de escala salen de las descripciones de OWID ([gráfico EDI](https://ourworldindata.org/grapher/electoral-democracy-index)). OWID incluye en la descripción del EDI sus cinco subíndices: funcionarios electos, elecciones libres y limpias, libertad de expresión, libertad de asociación y sufragio. — [OWID](https://ourworldindata.org/grapher/electoral-democracy-index)

**Los cinco índices principales, Argentina, estimación central [límite bajo a límite alto]** (V-Dem v16 vía API de OWID, ids de la tabla anterior)

| Año | EDI (v2x_polyarchy) | LDI (v2x_libdem) | Participativa | Deliberativa | Igualitaria |
|---|---|---|---|---|---|
| 1810 | 0,089 [0,064 a 0,106] | 0,067 [0,050 a 0,081] | 0,052 [0,038 a 0,072] | sin dato | sin dato |
| 1853 | 0,160 [0,140 a 0,185] | 0,140 [0,112 a 0,164] | 0,105 [0,087 a 0,116] | sin dato | sin dato |
| 1900 | 0,341 [0,300 a 0,379] | 0,272 [0,245 a 0,303] | 0,234 [0,207 a 0,259] | 0,229 [0,174 a 0,264] | 0,164 [0,133 a 0,192] |
| 1912 | 0,419 [0,369 a 0,458] | 0,314 [0,277 a 0,346] | 0,269 [0,236 a 0,298] | 0,280 [0,233 a 0,332] | 0,197 [0,161 a 0,228] |
| 1916 | 0,443 [0,400 a 0,488] | 0,353 [0,320 a 0,391] | 0,277 [0,245 a 0,308] | 0,306 [0,252 a 0,360] | 0,217 [0,178 a 0,252] |
| 1928 | 0,486 [0,439 a 0,525] | 0,377 [0,343 a 0,415] | 0,299 [0,268 a 0,333] | 0,378 [0,333 a 0,434] | 0,277 [0,231 a 0,318] |
| 1930 | 0,284 [0,249 a 0,311] | 0,249 [0,224 a 0,273] | 0,210 [0,190 a 0,236] | 0,213 [0,173 a 0,259] | 0,189 [0,161 a 0,225] |
| 1931 | 0,118 [0,101 a 0,135] | 0,121 [0,107 a 0,137] | 0,151 [0,135 a 0,169] | 0,102 [0,068 a 0,128] | 0,121 [0,094 a 0,143] |
| 1946 | 0,317 [0,288 a 0,350] | 0,227 [0,200 a 0,251] | 0,218 [0,192 a 0,241] | 0,161 [0,121 a 0,196] | 0,276 [0,242 a 0,307] |
| 1955 | 0,286 [0,260 a 0,322] | 0,150 [0,123 a 0,173] | 0,221 [0,202 a 0,244] | 0,136 [0,095 a 0,170] | 0,233 [0,197 a 0,263] |
| 1956 | 0,150 [0,134 a 0,168] | 0,103 [0,086 a 0,120] | 0,144 [0,123 a 0,162] | 0,102 [0,070 a 0,129] | 0,152 [0,130 a 0,181] |
| 1958 | 0,383 [0,337 a 0,425] | 0,241 [0,205 a 0,273] | 0,258 [0,227 a 0,288] | 0,321 [0,270 a 0,366] | 0,282 [0,241 a 0,321] |
| 1966 | 0,228 [0,204 a 0,250] | 0,201 [0,178 a 0,220] | 0,196 [0,180 a 0,218] | 0,256 [0,228 a 0,295] | 0,196 [0,166 a 0,226] |
| 1967 | 0,102 [0,092 a 0,114] | 0,089 [0,074 a 0,105] | 0,151 [0,136 a 0,166] | 0,116 [0,082 a 0,150] | 0,126 [0,102 a 0,151] |
| 1973 | 0,456 [0,401 a 0,503] | 0,277 [0,234 a 0,316] | 0,301 [0,265 a 0,338] | 0,309 [0,252 a 0,367] | 0,293 [0,245 a 0,341] |
| 1974 | 0,557 | 0,322 | sin consultar | sin consultar | sin consultar |
| 1976 | 0,133 [0,119 a 0,145] | 0,066 [0,050 a 0,081] | 0,126 [0,107 a 0,139] | 0,068 [0,035 a 0,087] | 0,132 [0,103 a 0,155] |
| 1977 | 0,071 [0,067 a 0,074] | 0,047 [0,035 a 0,060] | 0,111 [0,094 a 0,124] | 0,049 [0,022 a 0,065] | 0,113 [0,087 a 0,135] |
| 1983 | 0,267 [0,241 a 0,289] | 0,206 [0,178 a 0,231] | 0,169 [0,147 a 0,189] | 0,251 [0,215 a 0,293] | 0,189 [0,159 a 0,223] |
| 1984 | 0,830 [0,781 a 0,876] | 0,674 [0,617 a 0,729] | 0,585 [0,544 a 0,634] | 0,772 [0,716 a 0,827] | 0,681 [0,621 a 0,744] |
| 1989 | 0,828 [0,787 a 0,888] | 0,670 [0,617 a 0,735] | 0,563 [0,519 a 0,613] | 0,730 [0,670 a 0,799] | 0,679 [0,608 a 0,738] |
| 2001 | 0,833 [0,790 a 0,896] | 0,674 [0,608 a 0,731] | 0,575 [0,530 a 0,622] | 0,778 [0,720 a 0,841] | 0,652 [0,596 a 0,727] |
| 2003 | 0,807 [0,763 a 0,866] | 0,638 [0,584 a 0,706] | 0,555 [0,510 a 0,601] | 0,636 [0,564 a 0,712] | 0,636 [0,572 a 0,698] |
| 2011 | 0,749 [0,699 a 0,810] | 0,573 [0,510 a 0,625] | 0,502 [0,457 a 0,551] | 0,544 [0,465 a 0,614] | 0,597 [0,538 a 0,659] |
| 2015 | 0,765 [0,720 a 0,827] | 0,590 [0,534 a 0,645] | 0,513 [0,472 a 0,562] | 0,559 [0,491 a 0,640] | 0,603 [0,544 a 0,664] |
| 2019 | 0,779 [0,733 a 0,836] | 0,618 [0,562 a 0,672] | 0,517 [0,477 a 0,567] | 0,599 [0,533 a 0,678] | 0,612 [0,554 a 0,671] |
| 2023 | 0,838 [0,800 a 0,889] | 0,695 [0,647 a 0,752] | 0,569 [0,529 a 0,615] | 0,626 [0,543 a 0,708] | 0,661 [0,598 a 0,720] |
| 2024 | 0,721 [0,670 a 0,780] | 0,558 [0,506 a 0,613] | 0,462 [0,412 a 0,507] | 0,443 [0,359 a 0,512] | 0,544 [0,489 a 0,610] |
| 2025 | 0,690 [0,625 a 0,743] | 0,524 [0,465 a 0,576] | 0,429 [0,386 a 0,480] | 0,410 [0,337 a 0,486] | 0,500 [0,434 a 0,555] |

Fuente de la tabla: [OWID API, V-Dem v16](https://api.ourworldindata.org/v1/indicators/1209753.data.json) (y los demás ids). El máximo del LDI después de 1983 es 0,695 en 2023.

**Componentes, Argentina, estimación central [límite bajo a límite alto]** (V-Dem v16 vía API de OWID)

| Año | Libertad de expresión | Elecciones limpias | Restr. judiciales | Restr. legislativas | Libertades civiles | Censura a medios (v2mecenefm) | Libertad académica | Empoderamiento de mujeres | Corrupción (más = peor) |
|---|---|---|---|---|---|---|---|---|---|
| 1916 | 0,80 [0,73 a 0,87] | 0,64 [0,52 a 0,76] | 0,87 [0,82 a 0,96] | 0,70 [0,59 a 0,84] | 0,72 [0,68 a 0,77] | 1,28 [0,68 a 1,81] | 0,50 [0,39 a 0,63] | 0,33 [0,27 a 0,41] | 0,26 [0,20 a 0,31] |
| 1930 | 0,61 [0,51 a 0,70] | 0,49 [0,43 a 0,57] | 0,82 [0,74 a 0,93] | 0,67 [0,55 a 0,81] | 0,63 [0,58 a 0,68] | 1,54 [0,85 a 2,20] | 0,60 [0,50 a 0,72] | 0,39 [0,33 a 0,45] | 0,27 [0,20 a 0,32] |
| 1931 | 0,32 [0,22 a 0,40] | 0,06 [0,04 a 0,07] | 0,73 [0,62 a 0,85] | 0,66 [0,54 a 0,81] | 0,43 [0,38 a 0,48] | -1,50 [-2,15 a -0,76] | 0,40 [0,28 a 0,50] | 0,34 [0,27 a 0,40] | 0,30 [0,24 a 0,36] |
| 1946 | 0,32 [0,22 a 0,40] | 0,58 [0,49 a 0,68] | 0,74 [0,65 a 0,88] | 0,40 [0,23 a 0,51] | 0,55 [0,50 a 0,61] | -0,09 [-0,56 a 0,43] | 0,59 [0,48 a 0,70] | 0,48 [0,41 a 0,55] | 0,46 [0,39 a 0,51] |
| 1951 | 0,16 [0,10 a 0,21] | 0,68 [0,58 a 0,80] | 0,34 [0,18 a 0,45] | 0,36 [0,21 a 0,49] | 0,56 [0,50 a 0,61] | -1,72 [-2,30 a -1,03] | 0,57 [0,46 a 0,69] | 0,57 [0,52 a 0,65] | 0,46 [0,39 a 0,51] |
| 1955 | 0,22 [0,15 a 0,29] | 0,46 [0,38 a 0,54] | 0,34 [0,18 a 0,45] | 0,36 [0,21 a 0,48] | 0,51 [0,47 a 0,57] | -1,65 [-2,25 a -0,99] | 0,57 [0,46 a 0,69] | 0,42 [0,35 a 0,50] | 0,46 [0,39 a 0,51] |
| 1956 | 0,37 [0,26 a 0,45] | 0,00 | 0,55 [0,42 a 0,71] | sin dato (sin Congreso) | 0,48 [0,43 a 0,53] | -1,74 [-2,36 a -1,07] | 0,35 [0,24 a 0,45] | 0,40 [0,32 a 0,47] | 0,41 [0,35 a 0,48] |
| 1966 | 0,52 [0,43 a 0,62] | 0,33 [0,28 a 0,38] | 0,60 [0,48 a 0,75] | 0,76 [0,65 a 0,89] | 0,57 [0,52 a 0,61] | 0,06 [-0,46 a 0,56] | 0,54 [0,43 a 0,65] | 0,47 [0,40 a 0,54] | 0,20 [0,14 a 0,24] |
| 1967 | 0,24 [0,16 a 0,31] | 0,00 | 0,50 [0,35 a 0,64] | sin dato | 0,40 [0,35 a 0,44] | -0,24 [-0,71 a 0,32] | 0,29 [0,18 a 0,38] | 0,41 [0,34 a 0,48] | 0,43 [0,36 a 0,50] |
| 1976 | 0,09 [0,04 a 0,12] | 0,15 [0,13 a 0,18] | 0,35 [0,20 a 0,48] | 0,51 [0,35 a 0,65] | 0,26 [0,21 a 0,30] | -1,40 [-1,91 a -0,70] | 0,10 [0,05 a 0,14] | 0,33 [0,25 a 0,41] | 0,44 [0,38 a 0,50] |
| 1977 | 0,03 [0,01 a 0,04] | 0,00 | 0,39 [0,24 a 0,52] | sin dato | 0,23 [0,19 a 0,28] | -2,58 [-3,42 a -1,84] | 0,10 [0,05 a 0,14] | 0,33 [0,25 a 0,41] | 0,52 [0,46 a 0,59] |
| 1983 | 0,35 [0,26 a 0,45] | 0,15 [0,14 a 0,17] | 0,60 [0,48 a 0,77] | 0,61 [0,49 a 0,77] | 0,46 [0,40 a 0,51] | -0,26 [-0,77 a 0,24] | 0,51 [0,41 a 0,62] | 0,55 [0,49 a 0,64] | 0,25 [0,18 a 0,31] |
| 1984 | 0,94 [0,91 a 0,97] | 0,88 [0,82 a 0,95] | 0,77 [0,67 a 0,89] | 0,68 [0,56 a 0,83] | 0,93 [0,90 a 0,95] | 2,28 [1,60 a 2,97] | 0,89 [0,84 a 0,95] | 0,70 [0,64 a 0,76] | 0,33 [0,27 a 0,40] |
| 1989 | 0,93 [0,91 a 0,97] | 0,87 [0,82 a 0,95] | 0,77 [0,67 a 0,89] | 0,71 [0,60 a 0,87] | 0,91 [0,89 a 0,94] | 1,35 [0,81 a 1,84] | 0,91 [0,87 a 0,97] | 0,73 [0,68 a 0,80] | 0,51 [0,44 a 0,59] |
| 1995 | 0,94 [0,92 a 0,98] | 0,87 [0,82 a 0,95] | 0,59 [0,48 a 0,75] | 0,73 [0,63 a 0,87] | 0,92 [0,90 a 0,95] | 2,01 [1,45 a 2,69] | 0,91 [0,87 a 0,96] | 0,83 [0,79 a 0,90] | 0,61 [0,55 a 0,67] |
| 2001 | 0,95 [0,93 a 0,98] | 0,87 [0,81 a 0,95] | 0,71 [0,60 a 0,83] | 0,76 [0,67 a 0,90] | 0,93 [0,91 a 0,96] | 1,81 [1,20 a 2,43] | 0,92 [0,88 a 0,97] | 0,86 [0,82 a 0,92] | 0,46 [0,40 a 0,51] |
| 2003 | 0,90 [0,86 a 0,95] | 0,87 [0,81 a 0,95] | 0,71 [0,62 a 0,86] | 0,76 [0,65 a 0,88] | 0,91 [0,89 a 0,94] | 0,26 [-0,18 a 0,74] | 0,95 [0,93 a 0,99] | 0,84 [0,80 a 0,91] | 0,55 [0,51 a 0,60] |
| 2015 | 0,87 [0,84 a 0,93] | 0,85 [0,79 a 0,93] | 0,65 [0,54 a 0,78] | 0,75 [0,64 a 0,87] | 0,88 [0,85 a 0,90] | 0,99 [0,64 a 1,28] | 0,94 [0,92 a 0,98] | 0,84 [0,79 a 0,91] | 0,53 [0,48 a 0,57] |
| 2019 | 0,86 [0,81 a 0,91] | 0,88 [0,83 a 0,95] | 0,73 [0,64 a 0,86] | 0,77 [0,68 a 0,89] | 0,87 [0,85 a 0,90] | 1,41 [1,01 a 1,77] | 0,87 [0,82 a 0,94] | 0,86 [0,81 a 0,92] | 0,41 [0,36 a 0,45] |
| 2023 | 0,94 [0,91 a 0,97] | 0,91 [0,87 a 0,97] | 0,78 [0,70 a 0,89] | 0,81 [0,73 a 0,93] | 0,91 [0,89 a 0,94] | 1,82 [1,38 a 2,29] | 0,96 [0,95 a 0,99] | 0,86 [0,81 a 0,92] | 0,40 [0,35 a 0,46] |
| 2024 | 0,77 [0,69 a 0,83] | 0,88 [0,83 a 0,95] | 0,63 [0,51 a 0,77] | 0,80 [0,72 a 0,92] | 0,86 [0,83 a 0,90] | 1,01 [0,61 a 1,32] | 0,70 [0,62 a 0,80] | 0,84 [0,79 a 0,91] | 0,39 [0,32 a 0,45] |
| 2025 | 0,74 [0,67 a 0,82] | 0,88 [0,83 a 0,95] | 0,64 [0,52 a 0,78] | 0,80 [0,72 a 0,92] | 0,82 [0,78 a 0,86] | 0,55 [0,24 a 0,83] | 0,62 [0,53 a 0,72] | 0,83 [0,78 a 0,90] | 0,41 [0,35 a 0,48] |

Fuente: [OWID API, V-Dem v16](https://api.ourworldindata.org/v1/indicators/1209774.data.json) y los ids de la tabla de nombres. Otros dos componentes bajados: libertad de asociación (1966: 0,117, 1976: 0,179, 1984 en adelante alrededor de 0,91, 2023: 0,897, 2025: 0,839) y compra de votos v2elvotbuy (1900: -1,91, 1983: 0,76, 2023: -0,42, 2025: 0,17). — [OWID API 1209771](https://api.ourworldindata.org/v1/indicators/1209771.data.json), [OWID API 1209857](https://api.ourworldindata.org/v1/indicators/1209857.data.json)

**Regimes of the World (RoW) para la Argentina, según la versión de OWID**
- Autocracia cerrada de 1789 a 1858. Autocracia electoral de 1859 a 1943. Autocracia cerrada en 1944 y 1945. Autocracia electoral de 1946 a 1955. Autocracia cerrada en 1956. Autocracia electoral de 1957 a 1963. Democracia electoral en 1964 y 1965. Autocracia electoral en 1966. Autocracia cerrada de 1967 a 1972. Autocracia electoral en 1973. Democracia electoral en 1974 y 1975. Autocracia electoral en 1976. Autocracia cerrada de 1977 a 1982. Autocracia electoral en 1983. Democracia electoral de 1984 a 2025, sin ningún año como democracia liberal. — [OWID, political-regime](https://ourworldindata.org/grapher/political-regime)
- En el Democracy Report 2026 la Argentina figura como "ED" (democracia electoral) en 2025. — [V-Dem Democracy Report 2026](https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf)
- Es la clasificación de Lührmann, Tannenberg y Lindberg (2018), que V-Dem publica como v2x_regime. No es un índice aparte de "Lührmann". — [Lührmann, Tannenberg y Lindberg 2018, Politics and Governance 6(1): 60-77](https://doi.org/10.17645/pag.v6i1.1214)

**Puesto de la Argentina en 2025**
- En LDI 2025 la Argentina está en el puesto 56 de 179 y es "democracia electoral", según la compilación del Congressional Research Service con datos del Democracy Report 2026. — [CRS R46016, actualizado el 11 de agosto de 2026](https://www.everycrsreport.com/files/2026-08-11_R46016_29adb9a7d5871b600a941208441560658b71cda7.html)
- La tabla A2 del Democracy Report pone a la Argentina entre Islas Salomón y Guatemala en LDI 2025. — [V-Dem Democracy Report 2026, tabla A2](https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf)
- Con los datos de OWID (174 países y territorios con dato en 2025) calculé el puesto 56 en LDI y el 55 en EDI. En Sudamérica, en LDI 2025 la Argentina (0,524) queda detrás de Uruguay (0,790), Chile (0,781), Brasil (0,704), Surinam (0,626) y Colombia (0,555), y delante de Perú (0,506). — cálculo propio sobre [OWID, liberal-democracy-index](https://ourworldindata.org/grapher/liberal-democracy-index)

### Inferences
- **Años de transición.** El dato país-año no refleja el régimen nuevo en el año en que cambia. 1983 da EDI 0,267 y 1984 da 0,830, porque Alfonsín asumió el 10 de diciembre. 1930 da 0,284 y 1931 da 0,118. 1955 da 0,286 y 1956 da 0,150. 1966 da 0,228 y 1967 da 0,102. 1976 da 0,133 y 1977 da 0,071. Parece una ponderación por la parte del año bajo cada régimen o el valor que rigió la mayor parte del año. La herramienta tendría que mostrar siempre el año de transición junto al siguiente, o usar el dataset país-fecha. Hay que confirmar la regla en el codebook v16.
- **2023 contra 2025.** La caída del LDI de 0,695 a 0,524 (-0,171, la que cita el informe) se concentra en la libertad de expresión (0,94 a 0,74), la censura a medios (1,82 a 0,55), la libertad académica (0,96 a 0,62), el componente deliberativo (0,626 a 0,410) y las restricciones judiciales (0,78 a 0,64). Las elecciones limpias (0,91 a 0,88) y las restricciones legislativas (0,81 a 0,80) casi no cambian, y sus intervalos se superponen. El retroceso que codifica V-Dem no es electoral.
- **Intervalos.** Los intervalos de 2025 y 2023 no se superponen en EDI (0,625 a 0,743 contra 0,800 a 0,889) ni en LDI (0,465 a 0,576 contra 0,647 a 0,752). La caída supera la incertidumbre de la medición.
- **Datos ausentes.** Las restricciones legislativas no tienen dato en los años sin Congreso (1956, 1967 a 1972, 1977 a 1982), y las elecciones limpias valen 0 en años sin elecciones. Un gráfico continuo tiene que dejar ese hueco a la vista y no interpolarlo.
- **Etiqueta de la escala.** En v2x_corr un valor más alto significa más corrupción, así que la etiqueta del gráfico tiene que decirlo.

### Gaps
- No verifiqué en el codebook v16 que los nombres de OWID correspondan uno a uno a v2x_polyarchy, v2x_libdem y los demás, ni que los límites de OWID sean exactamente `_codelow` y `_codehigh` (intervalo de 68% en V-Dem, según recuerdo, sin verificar). El codebook v16 está en la página de documentos de referencia ([V-Dem, reference documents](https://www.v-dem.net/data/reference-documents/)), pero no bajé el PDF.
- **Libertad religiosa (v2clrelig).** OWID no la publica. Hacen falta el CSV de V-Dem o vdemdata. No tengo valores de la Argentina, y es central para la carpeta "Democracia y religión".
- **v2x_regime en bruto.** Uso la versión de OWID (regime_row_owid), que puede diferir en algún año de la variable original.
- No miré la regla exacta de agregación país-año para los años con varios regímenes.

## 2. Descarga de V-Dem: formatos, licencia, cita, tamaño y bajada reproducible

### Takeaway
V-Dem v16 se baja libremente en CSV, Stata, R y SPSS, y existe el paquete R vdemdata. La licencia es CC BY-SA 4.0, que obliga a citar y a publicar las tablas derivadas con la misma licencia. Para un sitio estático, la vía más liviana y reproducible es la API de OWID (JSON por indicador, con límites), aunque conviene validar contra el archivo original de V-Dem.

### Cited Findings
- Archivos de v16: país-año "Full+Others" (531 indicadores, 251 índices, 62 de otras fuentes), país-año "Core" (5 índices principales, 93 subíndices, 179 indicadores), país-fecha (531 indicadores, 95 índices) y por codificador (273 indicadores). Formatos: Stata, CSV, R y SPSS (por codificador, solo CSV y R). Cada ZIP trae el dataset, el codebook, "What's New", las advertencias y las citas sugeridas. La página no dice el tamaño de los archivos. — [V-Dem, Download the data](https://v-dem.net/data/the-v-dem-dataset/)
- Licencia: "Creative Commons Attribution-ShareAlike (CC BY-SA) 4.0". Permite usar, adaptar y compartir, también con fines comerciales, con atribución y con las obras derivadas bajo la misma licencia. — [V-Dem, Download the data](https://v-dem.net/data/the-v-dem-dataset/)
- Cita del dataset: Coppedge, Michael, John Gerring, Carl Henrik Knutsen, Staffan I. Lindberg y otros (unos 40 coautores). 2026. "V-Dem [Country-Year/Country-Date] Dataset v16". Varieties of Democracy (V-Dem) Project. https://doi.org/10.23696/vdemds26 — [V-Dem, Download the data](https://v-dem.net/data/the-v-dem-dataset/)
- Cita del codebook: Coppedge et al. 2026. "V-Dem Codebook v16". Varieties of Democracy (V-Dem) Project. — [V-Dem FAQ](https://www.v-dem.net/about/faq)
- Documentos de método v16: methodology, country units, structure of aggregation y organization and management. — [methodology_v16.pdf](https://v-dem.net/documents/71/methodology_v16.pdf), [countryunit_v16.pdf](https://v-dem.net/documents/72/countryunit_v16.pdf), [structureofaggregation_v16.pdf](https://v-dem.net/documents/73/structureofaggregation_v16.pdf)
- El paquete R `vdemdata` trae el dataset país-año Full+Others v16 (archivo vdemdata_16.0.tar.gz en el repositorio) y V-Party. Funciones: `vdem`, `vparty`, `var_info`, `find_var`, `fill_vars` y `plot_indicator`. Se instala con `devtools::install_github("vdeminstitute/vdemdata")`. La página no dice el tamaño ni la licencia del paquete. — [GitHub vdeminstitute/vdemdata](https://github.com/vdeminstitute/vdemdata)
- OWID publica cada indicador de V-Dem v16 en `https://api.ourworldindata.org/v1/indicators/{id}.data.json` (listas paralelas de valores, años y entidades) y `{id}.metadata.json`, con la estimación central y los límites. En los metadatos la licencia figura como "CC BY 4.0" y la cita como "V-Dem (2026) – processed by Our World in Data". — [OWID, metadatos 1209753](https://api.ourworldindata.org/v1/indicators/1209753.metadata.json)
- OWID también ofrece CSV por gráfico: `https://ourworldindata.org/grapher/{slug}.csv?csvType=full&useColumnShortNames=true` (solo la estimación central). Para la Argentina sirven electoral-democracy-index, liberal-democracy-index, participatory-democracy-index, deliberative-democracy-index-vdem, egalitarian-democracy-index-vdem, freedom-of-expression-index, free-and-fair-elections-index, judicial-constraints-on-the-executive-index, legislative-constraints-on-the-executive-index, civil-liberties-index-vdem, academic-freedom-index, women-political-empowerment-index, political-corruption-index, political-regime y political-regime-ert. — [OWID, electoral-democracy-index](https://ourworldindata.org/grapher/electoral-democracy-index)

### Inferences
- **Licencia.** Hay que resolver el choque entre la CC BY 4.0 que declara OWID y la CC BY-SA 4.0 de V-Dem. Lo prudente es tratar toda tabla derivada de V-Dem como CC BY-SA 4.0, con atribución a V-Dem (Coppedge et al. 2026, DOI) y a OWID si se usa su procesamiento, y aclararlo en el .metadata.json de la tabla. Si Datina publica sus tablas con otra licencia, la de V-Dem tiene que ir como excepción declarada.
- **Script reproducible.** Una opción es un script en Python que pida los JSON de la API de OWID por id (lista de ids en la sección 1), filtre la Argentina y escriba un CSV largo `variable, anio, bajo, central, alto`. Lo probé en esta investigación: tarda segundos y no necesita clave. La versión robusta es bajar el ZIP país-año Core o Full+Others de v-dem.net una vez por año (marzo), filtrar `country_text_id == "ARG"` y guardar solo las columnas usadas con sus `_codelow` y `_codehigh`. Esa vía es la única que da v2clrelig y las variables subnacionales.
- **Calendario.** La actualización es anual. La v17 se esperaría para marzo de 2027, según la próxima actualización que anuncia OWID.

### Gaps
- No hay tamaño publicado de los ZIP de v16 y no los bajé (el conjunto Full+Others suele pesar cientos de MB, según mi experiencia, sin verificar).
- No confirmé si las URL de los ZIP de V-Dem son estables o piden un formulario, ni la licencia del paquete vdemdata.

## 3. Democracy Report 2024 a 2026 sobre la Argentina, Milei y episodios de transformación de régimen (ERT)

### Takeaway
El Democracy Report 2026 ("10th edition", basado en v16) cuenta a la Argentina entre los diez mayores autocratizadores "stand-alone" del mundo. El episodio empieza en 2023, con una caída del LDI de -0,171, y el informe lo atribuye a la presidencia de Javier Milei. Según ERT, la Argentina está "Autocratizing" en 2024 y 2025 y sigue siendo democracia electoral.

### Cited Findings
- Tabla 4 del Democracy Report 2026, "Magnitude of decline": 1. Hungría (inicio 2009, -0,451), 2. Serbia (2009, -0,313), 3. India (2008, -0,309), 4. EE. UU. (2023, -0,218), 5. México (2019, -0,207), 6. Perú (2020, -0,200), 7. Grecia (2019, -0,195), 8. Eslovaquia (2022, -0,187), **9. Argentina (2023, -0,171)**, 10. Kuwait (2023, -0,167). — [V-Dem Democracy Report 2026](https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf)
- El informe dice, en inglés, que la autocratización en la Argentina empezó con la presidencia de Javier Milei y que bajo su gobierno, que describe como "libertarian far-right populist", fueron atacadas la libertad de expresión, la libertad de los medios y las organizaciones de la sociedad civil. Agrega que Milei sigue siendo popular y que La Libertad Avanza ganó las legislativas de 2025. — [V-Dem Democracy Report 2026](https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf)
- Siempre según el informe, en América Latina y el Caribe la autocratización sigue en seis países: Argentina, El Salvador, Haití, México, Nicaragua y Perú. El promedio regional ponderado por población, que había repuntado con el "U-Turn" de Brasil en 2023, vuelve a bajar por la Argentina y México. — [V-Dem Democracy Report 2026](https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf)
- El informe incluye a la Argentina entre los "most recent autocratizers" con deterioro de la libertad académica y cultural, junto con Eslovaquia, el Reino Unido y EE. UU. También la incluye entre los 18 países que empeoran en "transparent laws with predictable enforcement". — [V-Dem Democracy Report 2026](https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf)
- La Argentina figura entre los diez países más poblados que vivieron autocratización en las últimas dos décadas (con India, Rusia, EE. UU. y Brasil hasta hace poco). — [V-Dem Democracy Report 2026](https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf)
- Hay versión en castellano del informe 2026, con una sección nueva sobre proyectos de extrema derecha en América Latina. — [V-Dem, Democracy Report 2026 en español](https://v-dem.net/news/out-now-democracy-report-2026-in-spanish/), [PDF en español](https://www.v-dem.net/documents/76/V-Dem_Institute_Democracy_Report_2026_Spanish_lowres.pdf)
- La prensa argentina lo cubrió así: El Economista (12 de mayo de 2026) cita que el informe "ubica a la Argentina entre los diez procesos de autocratización más significativos del mundo". — [El Economista](https://eleconomista.com.ar/politica/argentina-una-democracia-retroceso-n94854)
- Serie ERT de la Argentina en OWID (regime_trich_ert): "Democratizing" en 1910-1917, 1932-1933, 1946-1948, 1957-1959, 1963-1964, 1971-1974 y 1983-1984. "Autocratizing" en 1930-1931, 1943-1945, 1949-1956, 1962, 1966-1967, 1975-1977 y **2024-2025**. De 1985 a 2023, ninguna de las dos cosas. — [OWID, political-regime-ert](https://ourworldindata.org/grapher/political-regime-ert)
- Cita de ERT: Maerz, S. F., A. B. Edgell, M. C. Wilson, S. Hellmeier y S. I. Lindberg. 2024 (en línea en 2023). "Episodes of regime transformation". Journal of Peace Research 61(6): 967-984. — [doi:10.1177/00223433231168192](https://doi.org/10.1177/00223433231168192)
- Marco de la "tercera ola de autocratización": Lührmann, A. y S. I. Lindberg. 2019. "A third wave of autocratization is here: what is new about it?". Democratization 26(7): 1095-1113. — [doi:10.1080/13510347.2019.1582029](https://doi.org/10.1080/13510347.2019.1582029)

### Inferences
- **Fecha del episodio.** El informe fecha el inicio en 2023, que es el último año previo a la caída y coincide con el pico de 2023, aunque Milei asumió el 10 de diciembre de 2023. La herramienta tendría que explicar que la caída medida está en 2024 y 2025.
- **Lectura de la serie larga.** Leída con ERT, la historia argentina alterna episodios cortos de democratización y autocratización hasta 1983, y después tiene casi cuatro décadas sin episodios. Las bajas graduales del LDI de 2003 a 2015 (de 0,638 a 0,590) no alcanzaron el umbral de episodio. El de 2024 y 2025 es el primer episodio de autocratización desde 1977.
- **Tono.** Por la regla de tono neutro del sitio, conviene citar la clasificación de V-Dem ("autocratizing", "democracia electoral") y los indicadores que bajan, sin trasladar adjetivos del informe al texto propio.

### Gaps
- No leí los informes 2024 y 2025 ni la tabla A1 del 2026 (régimen al inicio del episodio y en 2025, según la nota de la figura 14).
- No bajé el dataset ERT en sí (versión, variables de inicio y fin de episodio, umbrales). Solo uso la serie tricotómica de OWID.
- En la figura 14 extraída del PDF aparece un "2008" junto a "Argentina", pero es un desfase del diseño de la página: la tabla 4 da 2023 y no lo cito.

## 4. Datos subnacionales: variables de V-Dem y bases de democracia provincial para la Argentina

### Takeaway
V-Dem tiene pocas variables subnacionales y son de dispersión, no un índice por provincia: desigualdad territorial de elecciones y de libertades civiles, elecciones subnacionales libres, y existencia de gobiernos regionales y locales electos. Las bases por provincia son académicas: Gervasoni (encuesta a expertos 2003-2007 e índice 1983-2015), Giraudy (régimenes subnacionales no democráticos, 1983-2009), Pérez Sandoval (ISED, Américas e India) y, la más nueva y abierta, el Subnational Politics Project de Giraudy y González (Argentina, Brasil y México, 1983-2024, con tablero público y codebook en OSF).

### Cited Findings

**Variables subnacionales de V-Dem**
- v2elsnlsff, desigualdad de las elecciones subnacionales: si las elecciones subnacionales son más o menos libres y limpias en unas zonas del país que en otras. Escala 0 (no), 1 (algo), 2 (sí). — [McMann, Gerring, Maguire, Coppedge y Lindberg 2016, V-Dem Working Paper 2016:28](https://www.v-dem.net/media/publications/v-dem_working_paper_2016_28.pdf)
- v2clrgunev, desigualdad de las libertades civiles: si el respeto del gobierno por las libertades civiles varía entre zonas del país. Escala 0, 1, 2. — [V-Dem WP 2016:28](https://www.v-dem.net/media/publications/v-dem_working_paper_2016_28.pdf)
- v2elffelr, elecciones subnacionales libres y limpias, en escala de cinco puntos, comparable con v2elfrfair para las nacionales. — [V-Dem WP 2016:28](https://www.v-dem.net/media/publications/v-dem_working_paper_2016_28.pdf)
- El mismo trabajo cita a la Argentina entre los casos subnacionales más estudiados y apoya su revisión en Gervasoni 2010, Gibson 2013, Giraudy 2013 y 2015 y Behrend 2011. — [V-Dem WP 2016:28](https://www.v-dem.net/media/publications/v-dem_working_paper_2016_28.pdf)
- OWID publica dos índices de gobierno subnacional de V-Dem v16 para la Argentina. Gobierno regional electo (regelect_vdem, id 1209823, "en qué medida existen gobiernos regionales electos y operan sin interferencia de órganos regionales no electos"): 1900: 0,971, 1976: 0,872, 1983: 0,898, 1984: 0,988, 2001: 0,990, 2015 a 2025: 0,955. Gobierno local electo (locelect_vdem, id 1209801): 1976: 0,936, 2015 a 2025: 0,918. — [OWID, indicador 1209823](https://api.ourworldindata.org/v1/indicators/1209823.metadata.json), [OWID, indicador 1209801](https://api.ourworldindata.org/v1/indicators/1209801.data.json)

**Gervasoni**
- Gervasoni, C. 2010. "Measuring Variance in Subnational Regimes: Results from an Expert-Based Operationalization of Democracy in the Argentine Provinces". Journal of Politics in Latin America 2(2): 13-52. Acceso abierto. Presenta la Encuesta a Expertos en Política Provincial (SEPP): 155 expertos de todas las provincias, período 2003-2007, 17 índices de aspectos de la democracia. — [doi:10.1177/1866802X1000200202](https://doi.org/10.1177/1866802X1000200202), [JPLA](https://journals.sub.uni-hamburg.de/giga/jpla/article/view/274), [repositorio UTDT](https://repositorio.utdt.edu/handle/20.500.13098/13497)
- Según el resumen, la inclusión es la dimensión con puntajes más altos y los límites al Ejecutivo la de puntajes más bajos. Las elecciones casi no tienen fraude tradicional, pero los oficialismos tienen más recursos de campaña y más medios. Los regímenes van de básicamente democráticos a claramente híbridos, sin casos claros de autoritarismo subnacional. — [JPLA](https://journals.sub.uni-hamburg.de/giga/jpla/article/view/274)
- Gervasoni, C. 2010. "A Rentier Theory of Subnational Regimes: Fiscal Federalism, Democracy, and Authoritarianism in the Argentine Provinces". World Politics 62(2): 302-340. — [doi:10.1017/S0043887110000067](https://doi.org/10.1017/S0043887110000067)
- Gervasoni, C. 2018. Hybrid Regimes within Democracies: Fiscal Federalism and Subnational Rentier States. Cambridge University Press. Tiene un capítulo "Subnational Democracy Index" con tendencias de los regímenes provinciales de 1983 a 2015 y menciona un Comparative Subnational Democracy Index. — [doi:10.1017/9781108590679](https://doi.org/10.1017/9781108590679), [Cambridge, capítulo SDI](https://cambridge.org/core/books/hybrid-regimes-within-democracies/subnational-democracy-index/D7D6D0EDB948DB2A92F62895EB9EB204)
- La tesis doctoral de Gervasoni en Notre Dame armó además un índice objetivo electoral e institucional para todas las provincias y todos los mandatos de gobernador desde 1983. — [CurateND, tesis](https://curate.nd.edu/articles/thesis/A_Rentier_Theory_of_Subnational_Democracy_The_Politically_Regressive_Effects_of_Fiscal_Federalism_in_Argentina/24725085)
- El Subnational Politics Project (2026) dice que los datos de Gervasoni (2018) están en el apéndice del libro ("Book appendix") y que cubren desde 1983. — [Giraudy y González 2026, SPP Working Paper No. 28](https://egobiernoytp.tec.mx/sites/default/files/2026-03/the_subnational_politics_project_addressing_subnational.pdf)

**Giraudy y el Subnational Politics Project (SPP)**
- Giraudy, A. 2015. Democrats and Autocrats: Pathways of Subnational Undemocratic Regime Continuity within Democratic Countries. Oxford University Press. Tiene un capítulo "Subnational Undemocratic Regime Continuity in Argentina". — [doi del capítulo:10.1093/acprof:oso/9780198706861.003.0006](https://doi.org/10.1093/acprof:oso/9780198706861.003.0006)
- Giraudy, A. 2013. "Varieties of Subnational Undemocratic Regimes: Evidence from Argentina and Mexico". Studies in Comparative International Development 48(1): 51-80. — [doi:10.1007/s12116-012-9117-4](https://doi.org/10.1007/s12116-012-9117-4)
- Giraudy, A. y G. González. 2026. "The Subnational Politics Project: Addressing Subnational Data Challenges in Comparative Politics". Working Paper No. 28, Escuela de Gobierno y Transformación Pública, Tecnológico de Monterrey (actualizado en marzo de 2026, sin revisión de pares). Armoniza datos de Argentina, Brasil y México de 1983 a 2024: bases de ejecutivos nacionales y subnacionales, elecciones de gobernador y de legislaturas provinciales (con Tierra del Fuego y la Capital Federal antes de ser provincias) e índices de democracia subnacional por país, provincia y año. — [SPP Working Paper](https://egobiernoytp.tec.mx/sites/default/files/2026-03/the_subnational_politics_project_addressing_subnational.pdf)
- El índice SUR del SPP combina alternancia en el Ejecutivo, alternancia de partido, número efectivo de partidos y margen de victoria (método de Giraudy 2015). Se correlaciona con el índice original de Giraudy (2015) con r = 0,83 en la Argentina, con el de Fidalgo (2021) con r = 0,76 y con el de Pérez Sandoval con r = 0,58. — [SPP Working Paper](https://egobiernoytp.tec.mx/sites/default/files/2026-03/the_subnational_politics_project_addressing_subnational.pdf)
- En la Argentina, según el SPP, la democracia provincial promedio fue más alta en 1983-1989. Desde los años noventa la dispersión crece con la reelección de gobernadores y la ventaja de los oficialismos, y la tendencia se intensifica en los 2000 y los 2010 y sigue hasta 2024. — [SPP Working Paper](https://egobiernoytp.tec.mx/sites/default/files/2026-03/the_subnational_politics_project_addressing_subnational.pdf)
- Las fuentes del SPP para la Argentina son la Dirección Nacional Electoral, la Cámara Nacional Electoral, algunos tribunales electorales provinciales y el repositorio electoral de Andy Tow. El codebook está en OSF (https://doi.org/10.17605/OSF.IO/H96FD) y el tablero en https://subnationalpolitics.com/. El trabajo dice que el acceso es "Public (open) / Public Dashboard". — [SPP Working Paper](https://egobiernoytp.tec.mx/sites/default/files/2026-03/the_subnational_politics_project_addressing_subnational.pdf)

**Otras bases y autores**
- Pérez Sandoval, J. 2023. "Measuring and assessing subnational electoral democracy: a new dataset for the Americas and India". Democratization 30(4): 715-740. El Index of Subnational Electoral Democracy (ISED) mide la dimensión electoral en provincias de nueve países de América Latina, EE. UU., Canadá e India durante unos 40 años, y la Argentina es uno de los cuatro casos que analiza en detalle. — [doi:10.1080/13510347.2023.2183195](https://doi.org/10.1080/13510347.2023.2183195)
- Behrend, J. 2011. "The Unevenness of Democracy at the Subnational Level: Provincial Closed Games in Argentina". Latin American Research Review 46(1): 150-176. — [cita en V-Dem WP 2016:28](https://www.v-dem.net/media/publications/v-dem_working_paper_2016_28.pdf)
- Gibson, E. L. 2013. Boundary Control: Subnational Authoritarianism in Federal Democracies. Cambridge University Press. — [doi:10.1017/CBO9781139017992](https://doi.org/10.1017/CBO9781139017992)

### Inferences
- **Qué no mide V-Dem.** V-Dem no da un valor por provincia: v2elsnlsff y v2clrgunev dicen cuán desigual es el país, no qué provincia está arriba o abajo. regelect y locelect miden si existen gobiernos subnacionales electos, no la calidad democrática provincial. Que regelect dé 0,872 en 1976 lo confirma: no sirve para leer la dictadura en las provincias.
- **Base para el mapa.** Para un mapa o ranking provincial, la base más prometedora es el SPP: abierta, con 1983 a 2024 y fuentes oficiales argentinas que Datina ya usa (DINE, CNE, Andy Tow). Mide competencia y alternancia, no libertades civiles. Llamarlo "democracia provincial" sin aclararlo sería engañoso. Conviene decir "competencia y alternancia en las provincias".
- **Validar con lo propio.** Datina ya tiene gobernadores y elecciones provinciales desde 1983 (`elecciones_jurisdiccion.py`). Se podría recalcular un índice tipo SUR (alternancia, número efectivo de partidos, margen) con fuentes oficiales propias y compararlo con el SPP.

### Gaps
- No obtuve valores de la Argentina para v2elsnlsff, v2clrgunev ni v2elffelr: OWID no los publica. Hacen falta el CSV de V-Dem o vdemdata (`vdem[vdem$country_text_id=="ARG", c("year","v2elsnlsff","v2clrgunev","v2elffelr")]`).
- No verifiqué la licencia del SPP en OSF ni en el tablero. No confirmé si los datos del libro de Gervasoni 2018 se pueden bajar fuera del apéndice impreso o de un repositorio, y no encontré un Dataverse de Gervasoni ni del ISED.
- **Loxton.** No encontré un índice de democracia subnacional de Loxton para la Argentina: su trabajo conocido trata los partidos sucesores de regímenes autoritarios. Que esté en la lista del encargo parece una confusión, pero no lo verifiqué.
- La tabla 4 del SPP (comparación de bases) salió desordenada del PDF y no la transcribo.

## 5. Otros índices para una línea de comparación: años, licencia y valores de la Argentina

### Takeaway
Para comparar se pueden republicar Polity5 (1825-2018, OWID lo distribuye), el Índice Léxico (1789-2025 en OWID), Freedom House (puntajes 0 a 100 desde la edición 2003 en OWID, con calificaciones 1-7 desde 1972) y BTI (CC BY 4.0). EIU no se puede redistribuir: OWID bloquea su descarga. RSF cambió de método en 2022 y sus series no empalman.

### Cited Findings

**Freedom House, Freedom in the World**
- Edición 2026 (cubre 2025): Argentina 85/100, "Free". El puntaje es igual al de 2025: derechos políticos 35/40 y libertades civiles 50/60. En 2026 baja la libertad de reunión (de 4 a 3) y sube la libertad académica (de 3 a 4, por la ley que restituyó fondos a las universidades). — [Freedom House, Argentina 2026](https://freedomhouse.org/country/argentina/freedom-world/2026), [CRS R46016](https://www.everycrsreport.com/files/2026-08-11_R46016_29adb9a7d5871b600a941208441560658b71cda7.html)
- Serie en OWID (año de cobertura). Derechos políticos (0 a 40): 2002: 24, 2003: 35, 2007: 32, 2012-2015: 31, 2016: 33, 2018: 34, 2019-2025: 35. Libertades civiles (0 a 60): 2003: 46, 2005: 50, 2010: 48, 2015: 48, 2017-2019: 50, 2020-2021: 49, 2022-2025: 50. — [OWID, political-rights-score-fh](https://ourworldindata.org/grapher/political-rights-score-fh), [OWID, civil-liberties-score-fh](https://ourworldindata.org/grapher/civil-liberties-score-fh)
- Freedom on the Net 2026: los resultados se contradicen entre 70/100 y 71/100, "Free". — [Freedom House, Freedom on the Net Argentina 2026](https://freedomhouse.org/country/argentina/freedom-net/2026)
- Según el CRS, Freedom House no tiene en línea los datos de base de sus informes y hay que pedírselos. — [CRS R46016](https://www.everycrsreport.com/files/2026-08-11_R46016_29adb9a7d5871b600a941208441560658b71cda7.html)

**EIU Democracy Index (desde 2006)**
- Edición 2025: Argentina en el puesto 49 de 167, "Flawed democracy". El CRS dice que estuvo entre los cinco países con más mejora de 2024 a 2025, con Bolivia. — [CRS R46016](https://www.everycrsreport.com/files/2026-08-11_R46016_29adb9a7d5871b600a941208441560658b71cda7.html)
- Un medio argentino da 6,51 sobre 10 para la Argentina, sin aclarar la edición. — [Mercado](https://mercado.com.ar/informes-especiales/eiu-democracy-index-el-promedio-que-nivela-lo-que-no-deberia-nivelarse)
- OWID responde 403 al pedir el CSV porque el gráfico "contains non-redistributable data that we are not allowed to re-share". — [OWID, democracy-index-eiu](https://ourworldindata.org/grapher/democracy-index-eiu)

**Bertelsmann BTI**
- BTI 2026 (período del 1 de febrero de 2023 al 31 de enero de 2025, 137 países): Argentina en el puesto 25 de 137 en transformación política, "Defective democracy". — [CRS R46016](https://www.everycrsreport.com/files/2026-08-11_R46016_29adb9a7d5871b600a941208441560658b71cda7.html), [BTI 2026 Country Report Argentina](https://bti-project.org/content/en/downloads/reports/country_report_2026_ARG.pdf)
- El informe de país tiene licencia "Creative Commons Attribution 4.0 International" y se cita "Bertelsmann Stiftung, BTI 2026 Country Report — Argentina. Gütersloh: Bertelsmann Stiftung, 2026". — [BTI 2026 Country Report Argentina](https://bti-project.org/content/en/downloads/reports/country_report_2026_ARG.pdf)
- Tipo de régimen BTI de la Argentina en OWID: "Defective democracy" en 2005-2015, "Consolidating democracy" en 2017 y 2019, y "Defective democracy" en 2021, 2023 y 2025. OWID fecha cada edición en el año anterior a su número: 2025 es BTI 2026. — [OWID, political-regime-bti](https://ourworldindata.org/grapher/political-regime-bti)

**Polity5 (termina en 2018)**
- Puntaje polity2 de la Argentina (de -10 a +10) en OWID: 1825-1851: -5, 1880-1911: 1, 1912-1929: 2, 1930-1936: -8, 1937-1942: 5, 1943-1946: -8, 1947-1954: -9, 1958-1962: 5, 1963-1965: 6, 1966-1972: -9, 1973-1975: 6, 1976-1980: -9, 1983-1988: 8, 1989-1998: 7, 1999-2014: 8, 2015-2018: 9. OWID categoriza 1983-2018 como "Democracy". — [OWID, democracy-polity](https://ourworldindata.org/grapher/democracy-polity), [OWID, political-regime-polity](https://ourworldindata.org/grapher/political-regime-polity)

**Lexical Index of Electoral Democracy (LIED)**
- La Argentina en OWID (1789-2025): "Multi-party autocracy" en 1868-1911, "Male democracy" en 1912-1929 y 1946, "One-party autocracy" en 1931, "Multi-party autocracy" en 1932-1942 y 1951-1954, "Non-electoral autocracy" en 1930, 1943-1945, 1955-1957, 1962, 1966-1972 y 1976-1982. "Electoral democracy" en 1947-1950, 1958-1961, 1963-1965, 1973-1975 y 1983-1985. "Full democracy" de 1986 a 2025. — [OWID, political-regime-lexical](https://ourworldindata.org/grapher/political-regime-lexical)
- Cita: Skaaning, S.-E., J. Gerring y H. Bartusevičius. 2015. "A Lexical Index of Electoral Democracy". Comparative Political Studies. Crossref confirma el título, pero el volumen y las páginas (48(12): 1491-1525) son de memoria y faltan verificar. — [OWID, political-regime-lexical](https://ourworldindata.org/grapher/political-regime-lexical)

**Boix, Miller y Rosato (BMR)**
- Cita: Boix, C., M. Miller y S. Rosato. 2013. "A Complete Data Set of Political Regimes, 1800–2007". Comparative Political Studies 46(12): 1523-1554. — [doi:10.1177/0010414012463905](https://doi.org/10.1177/0010414012463905)

**RSF, Clasificación Mundial de la Libertad de Prensa**
- 2026: puesto 98 de 180, 52,44 puntos. 2025: puesto 87, 56,14. Indicadores 2026 (y 2025): político 34,90 (38,91), económico 31,85 (35,49), legal 66,23 (71,81), social 54,12 (55,85), seguridad 75,09 (78,64). — [RSF, Argentina](https://rsf.org/en/country/argentina)
- Serie vieja en OWID (2013-2021, escala anterior a 2022, donde menos es mejor): 2013: 25,67, 2016: 25,09, 2019: 28,30, 2021: 28,99. — [OWID, press-freedom-index-rsf](https://ourworldindata.org/grapher/press-freedom-index-rsf)
- El informe BTI 2026 dice que la Argentina estaba en el puesto 66 de 180 en el índice de RSF de 2024, 26 lugares por debajo de 2023. — [BTI 2026 Country Report Argentina](https://bti-project.org/content/en/downloads/reports/country_report_2026_ARG.pdf)
- La página de RSF no tiene una declaración de licencia de datos. — [RSF, Argentina](https://rsf.org/en/country/argentina)

### Inferences
- **Lo que dicen los índices sobre 2024-2025.** Divergen. V-Dem y RSF registran una caída fuerte, Freedom House queda estable en 85, EIU mejora y LIED sigue en "Full democracy". La diferencia sale de qué mide cada uno: V-Dem pesa la libertad de expresión y la deliberación, y LIED solo reglas electorales. Una línea de comparación tiene que explicar esto, o el lector pensará que alguna fuente "se equivoca".
- **Para la serie larga.** Polity5 (hasta 2018) y LIED (hasta 2025) son las comparaciones más útiles con V-Dem: cubren desde el siglo XIX y OWID los redistribuye. Freedom House solo sirve desde 1972 (calificaciones 1-7) o desde 2002-2003 (puntajes 0 a 100).
- **Lo que no se republica.** EIU no se puede incluir como tabla descargable. A lo sumo se cita el dato en el texto, con enlace.
- **RSF.** Las dos escalas de RSF (antes y después de 2022) no se pueden unir en una línea.

### Gaps
- **BMR.** No tengo datos de la Argentina: el archivo "political-regime-bmr" que bajé de OWID tiene la columna regime_lied y es idéntico al Léxico, así que es otra serie con el mismo nombre. Hay que bajar BMR de su repositorio (versión extendida hasta 2020, según recuerdo, sin verificar).
- No tengo las calificaciones 1-7 de Freedom House de 1972 a 2001 de la Argentina ni sus términos de reutilización. Tampoco Freedom of the Press (descontinuado en 2017).
- No tengo la serie de puntajes de EIU (2006-2025) ni confirmé el 6,51. No tengo el puntaje numérico de BTI (Democracy Status). El PDF del informe de país los trae en gráficos que no se extraen como texto.
- No revisé los términos de uso de Polity5 (Center for Systemic Peace) ni los de RSF.
- No miré el Global State of Democracy de IDEA (el CRS no da valores de la Argentina), que existe en [IDEA Democracy Tracker](https://www.idea.int/democracytracker/country/argentina).

## 6. Bibliografía académica para interpretar la trayectoria democrática argentina con estas medidas

### Takeaway
Hay un núcleo corto de obras citables, verificadas con Crossref: O'Donnell (1994) sobre la democracia delegativa, Levitsky y Murillo (2005) sobre la debilidad institucional, Mainwaring y Pérez-Liñán (2013 y 2014) sobre la supervivencia y caída de democracias con su propia clasificación de regímenes latinoamericanos, el libro de método de V-Dem (Coppedge et al. 2020) y el modelo de medición de Pemstein et al. Para lo subnacional: Gibson (2013), Giraudy (2013 y 2015) y Gervasoni (2010 y 2018).

### Cited Findings
- O'Donnell, G. 1994. "Delegative Democracy". Journal of Democracy 5(1): 55-69. — [doi:10.1353/jod.1994.0010](https://doi.org/10.1353/jod.1994.0010)
- Levitsky, S. y M. V. Murillo (comps.). 2005. Argentine Democracy: The Politics of Institutional Weakness. Penn State University Press. Crossref devuelve la reseña de Foreign Affairs 85(6), 2006, que confirma el título y los compiladores. La editorial y el año son de memoria. — [reseña en Foreign Affairs, doi:10.2307/20032180](https://doi.org/10.2307/20032180)
- Mainwaring, S. y A. Pérez-Liñán. 2013 (Crossref da 2014 para la versión en línea). Democracies and Dictatorships in Latin America: Emergence, Survival, and Fall. Cambridge University Press. — [doi:10.1017/CBO9781139047845](https://doi.org/10.1017/CBO9781139047845)
- Coppedge, M., J. Gerring, A. Glynn, C. H. Knutsen, S. I. Lindberg, D. Pemstein, B. Seim, S.-E. Skaaning y J. Teorell. 2020. Varieties of Democracy: Measuring Two Centuries of Political Change. Cambridge University Press. Crossref confirma el libro y la editorial. La lista de autores es de memoria. — [doi:10.1017/9781108347860](https://doi.org/10.1017/9781108347860)
- Pemstein, D., K. L. Marquardt, E. Tzelgov, Y. Wang y otros. "The V-Dem Measurement Model: Latent Variable Analysis for Cross-National and Cross-Temporal Expert-Coded Data". V-Dem Working Paper 21 (versión de 2015 en SSRN y actualizaciones anuales). Explica el origen de las estimaciones y los intervalos. — [doi:10.2139/ssrn.2704787](https://doi.org/10.2139/ssrn.2704787)
- Lührmann, A., M. Tannenberg y S. I. Lindberg. 2018. "Regimes of the World (RoW)". Politics and Governance 6(1): 60-77. — [doi:10.17645/pag.v6i1.1214](https://doi.org/10.17645/pag.v6i1.1214)
- Lührmann y Lindberg 2019 (tercera ola de autocratización) y Maerz et al. 2024 (ERT): citas completas en la sección 3. — [doi:10.1080/13510347.2019.1582029](https://doi.org/10.1080/13510347.2019.1582029), [doi:10.1177/00223433231168192](https://doi.org/10.1177/00223433231168192)
- Lo subnacional (Gibson 2013, Giraudy 2013 y 2015, Gervasoni 2010 y 2018, Behrend 2011, Pérez Sandoval 2023, Giraudy y González 2026): citas completas con DOI en la sección 4. — [doi Gibson](https://doi.org/10.1017/CBO9781139017992), [doi Gervasoni 2018](https://doi.org/10.1017/9781108590679)
- El BTI 2026 describe la llegada de Milei en 2023 como uno de los cambios políticos más drásticos de la historia argentina reciente. Señala que LLA tenía 37 de 257 diputados, 6 de 72 senadores y ningún gobernador. — [BTI 2026 Country Report Argentina](https://bti-project.org/content/en/downloads/reports/country_report_2026_ARG.pdf)

### Inferences
- **Lectura de la serie larga.** La trayectoria de V-Dem se lee bien con esta bibliografía. La democracia delegativa (O'Donnell) y la debilidad institucional (Levitsky y Murillo) anticipan lo que la serie muestra después de 1983: elecciones limpias muy altas y estables, y restricciones judiciales más bajas y variables (0,59 en 1995 y 0,64 en 2025, frente a 0,78 en 2023). La inestabilidad de 1930 a 1983 coincide con el caso argentino que Mainwaring y Pérez-Liñán usan como ejemplo de quiebres repetidos (inferencia mía, no cita).
- **Modelo de medición.** Para explicar las bandas de incertidumbre en la herramienta, la fuente de método es el modelo de Pemstein et al. Los intervalos más anchos antes de 1900 y en las variables de medios reflejan menos codificadores y más desacuerdo.

### Gaps
- No verifiqué en la fuente primaria el año y la editorial del libro de Levitsky y Murillo (solo la reseña), ni la lista completa de autores de Coppedge et al. 2020.
- No busqué trabajos recientes (2024-2026) que lean el gobierno de Milei con datos de V-Dem, más allá del Democracy Report. Hay una columna de opinión en La Nación del 13 de junio de 2026 sobre el "gobierno iliberal de Milei" que no leí ([La Nación](https://www.lanacion.com.ar/opinion/el-gobierno-iliberal-de-milei-y-sus-incomodos-aliados-nid13062026/)).
- No consulté Google Scholar ni el texto de los libros: los hallazgos atribuidos a cada obra se limitan a los resúmenes y a las citas en otros trabajos.
