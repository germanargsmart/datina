# Capa de datos única (fase 2 del plan técnico)

Preparado el 11 de noviembre de 2026, antes de cambiar ninguna cifra. El plan (`PLAN_TECNICO.md`) pide buscar la historia de las decisiones 1 a 4 del autor de ese día y, para la 4, una tabla con cada ficha por habitante. Lo revisó un agente de solo lectura y se controlaron a mano la regla de población (`02_procesar.py`, líneas 98 a 104, y `docs/historico/etapas-previas.md`, línea 54) y el conteo de filas de los aglomerados.

## Historia de cada decisión

**1. Cuatro decimales en `tabla_larga.csv`: la historia la confirma.** Es la regla del paquete de datos del autor del 2 de octubre de 2026 (commit `e0c9cc1c`, `etapas-previas.md` y `.claude/rules/pipeline-datos.md`). No hay excepción en `ACEPTADAS`. Son 15.751 valores de 101 variables. Dos cuidados:
- Redondear al escribir el archivo, no en `agregar()`: "Cómo cambió su puesto" lee la tabla en memoria antes de escribirla, y redondear antes puede mover un empate.
- Con cuatro decimales, 11 valores redondeados después a un decimal dan otra cifra que la que muestra el sitio (Misiones 2022, esperanza de vida 73,549957: el sitio muestra 73,5, y 73,55 redondeado da 73,6). Afecta a quien redondee el CSV por su cuenta. `esperanza_vida_provincias.csv` ya guarda 73.55.
- Un valor en notación científica (regalías de Jujuy 2019, 8,5e-20, un resto de cálculo) pasa a 0.

**2. Código propio para los 31 aglomerados: nada la contradice, pero son 81 filas, no 40.** El "00" viene del primer commit, sin una decisión anotada. Además de pobreza e indigencia (20 filas cada una) está `tasa_desocupacion_31_aglomerados` (41 filas, territorio "Argentina"). Ninguna ficha lee esas filas de la tabla larga, así que no se rompe nada a la vista. Cuidados: "99" ya se usa para "sin dato" (dengue), y un código de dos dígitos numéricos haría que `relaciones.py` y `catalogo.py` lo cuenten como una jurisdicción más.

**3. "CABA" como único nombre: la regla la confirma.** R5 (`.claude/rules/redaccion.md`) pone "Ciudad Autónoma de Buenos Aires" entre las formas que no se usan. Las 833 filas salen de usar el nombre del SNIC (`NOMBRE`) en lugar del corto (`CORTO`) en siete lugares de `02_procesar.py`. `CORTO` solo cambia el "02". Nada indica que fuera a propósito y ninguna prueba compara por nombre.

**4. Población del mismo año que el dato: choca con una regla escrita del autor.** El paquete de datos del 2 de octubre de 2026 dice que toda tasa por habitante usa la proyección del INDEC "del año 2025" (`ANIO_POB = 2025`). Desde el 27 de octubre varias fichas ya pasaron a la población del año del dato (coparticipación, dengue, médicos, deuda, sociedades y hospitales) sin que la regla cambiara ni conste una aprobación del autor de ese criterio. Por eso se le vuelve a preguntar antes de cambiar nada.

## Fichas que dividen por población

"Sí" en la última columna: el año de la población no es el del dato y ese año tiene proyección del INDEC (hay de 2022 a 2040). La población implícita en el SNIC es igual a la proyección del INDEC de 2022 a 2025 en las 24 jurisdicciones, así que las fichas que la usan del mismo año ya cumplen.

| Sección | Ficha | Período del dato | Población que usa | ¿Lo declara? | ¿Cambia al pasar al mismo año? |
|---|---|---|---|---|---|
| Trabajo | f-empleo (también Cruces, el perfil y la imagen al compartir) | junio de 2026 | 2025 | Sí | Sí, a 2026 |
| Trabajo | f-desempleo, cada 1.000 habitantes | mayo de 2026 | 2025 | Sí | Sí, a 2026 |
| Trabajo | f-exportaciones | 2025 | 2025 | Sí | No |
| Sector privado | f-empresas | septiembre de 2026 (SRT, desde el 27 de diciembre de 2026) | 2026 | Sí | Sí, mensual |
| Sector privado | f-sociedades | 2025 | 2025 | Sí | No |
| Pobreza y hogares | f-pensiones-invalidez | mayo de 2026 | 2025 | Sí | Sí, a 2026 |
| Pobreza y hogares | f-auh, cada 100 menores | mayo de 2026 | 2025 | Sí | Sí, a 2026 |
| Salud | f-dengue | temporadas 2022/23 a 2025/26 | la del año en que termina cada temporada | Sí | No (regla propia) |
| Salud | f-medicos | 2025 | 2025 | Sí | No |
| Salud | f-hospitales | noviembre de 2026 | 2026 | Sí | No |
| Salud | f-causas-muerte | 2022 a 2024 | la de cada año | Sí | No |
| Educación | f-escuelas-primarias | junio de 2026 | 2026 | Sí | No |
| Seguridad | f-delitos | 2000 a 2025 | la de cada año | Sí | No |
| Seguridad | f-homicidios | 2023 a 2025 | la de esos años | Sí | No |
| Seguridad | f-carceles | 2024 | 2024 | En parte, sin el año | No |
| Migraciones | f-extranjeros | junio de 2026 | 2025 | Sí | Sí, a 2026 |
| Instituciones políticas | f-representacion | sin año (bancas por ley) | 2025 | Sí | A decidir |
| Instituciones políticas | f-ministros, por millón | desde 1983 | 2025 | No | A decidir |
| Instituciones políticas | f-atn | 2000 a 2025 | la de cada año | Sí (la nota dice INDEC también antes de 2022, cuando es la implícita en el SNIC) | No |
| Justicia | f-jueces-federales | junio de 2026 | 2025 | Sí | Sí, a 2026 |
| Justicia | f-fiscalias-federales | abril de 2024 | 2025 | Sí | Sí, a 2024 |
| Justicia | f-justicia-provincial | octubre de 2025 (tres filas de 2024) | 2025 | Sí | Solo esas tres filas, a 2024 |
| Cuentas públicas | f-empleo-publico | 2025 | 2025 | Sí | No |
| Cuentas públicas | f-impuestos-provinciales | 2025 | 2025 | En parte, sin el año | No |
| Cuentas públicas | f-coparticipacion | 2025 (La Pampa, 2024) | la del año de cada provincia | Sí | No |
| Cuentas públicas | f-deuda-provincias | junio de 2026 | 2026 | Sí | No |
| Movilidad | f-patentes-prov | 2025 | 2025 | Sí | No |
| Construcción | f-empleo-construccion | primer trimestre de 2026 | 2025 | Sí | Sí, a 2026 |
| Construcción | f-obra-publica | 2000 a 2025 | la de cada año | Sí | No |
| Energía | f-electricidad-provincias | 2014 a 2025 | la de cada año | Sí | No |
| Energía | f-electricidad-sectores | 2025 | 2025 | Sí | No |
| Petróleo y gas | f-regalias | 2025 | 2025 | Sí | No |
| Petróleo y gas | f-empleo-hidro | primer trimestre de 2026 | 2025 | **No** | Sí, a 2026 |
| Turismo | f-eti | 2025 | 2025 | Sí | No |
| Naturaleza | f-protegida | 2025 | 2025 | Sí | No |
| Cruces y perfil | población y densidad | 2025 | 2025 | Sí, en la etiqueta | A decidir. Las demás columnas cambian con sus fichas |

Fuera de la regla, como ya estaba declarado: las tasas que publica la fuente (SNIC, DEIS, ENACOM, la vacuna triple viral, la escolarización y Aprender), el consumo de carne por habitante, las series `bm_*`, las capitales y los departamentos.

**Lo que se mueve con la decisión 4:** 10 fichas y 3 filas de una más. A 2026: empleo, desempleo, pensiones por invalidez, AUH, extranjeros, jueces federales, empleo en la construcción y empleo en petróleo y gas. A 2024: empresas y fiscalías y defensorías federales. Con ellas cambian las cifras del país del resumen, Cruces, el perfil, "En cifras" y la imagen al compartir de Trabajo.

Si se cambia la regla, también se actualizan el comentario de `02_procesar.py` (líneas 98 a 104), `etapas-previas.md`, el comentario de la AUH y el control de la planilla de la DNAP, que hoy exige la población de 2025.

## Respuestas del autor (12 de noviembre de 2026)

1. **Población: el mismo año que el dato.** Reemplaza la regla del 2 de octubre de 2026 ("del año 2025"). Cambian las 10 fichas de la tabla, las cifras del país, Cruces y el perfil, y cada ficha dice el año de su población.
2. **Fichas sin año propio** (bancas por ley, ministros por millón, población y densidad de Cruces): **la población del año en curso**, que es el año de la última actualización de los datos (`RESUMEN["actualizado"]`), no el del día del armado, para que armar otro día dé los mismos archivos.
3. **Aglomerados: el código "AGLO"**, de letras, para las 81 filas (pobreza, indigencia y desocupación de los 31 aglomerados). La regla de los códigos suma esta excepción en el mismo commit.

Las decisiones 1 (cuatro decimales) y 3 (CABA) no necesitaban otra respuesta: la historia las confirma.

## Hecho

- **12 de noviembre de 2026, decisiones 1 a 3** (rama `claude/fase2-datos`), cada una en su commit, con 02 corrido con la fecha del resumen: cuatro decimales (15.751 valores, ninguno movido en más de 0,0001), "CABA" (833 filas) y "AGLO" (81 filas). `fichas.json` no cambió: el sitio muestra las mismas cifras y solo cambia la tabla descargable. `pruebas_datos.py` suma "Formato de la tabla larga". Queda para el MCP: las tablas de las fichas de pobreza y desocupación por aglomerado (`pobreza_aglomerados.csv`, `desocupacion_aglomerados.csv`) todavía tienen una columna `provincias` con "00" para el total de los aglomerados.
- **13 de noviembre de 2026, decisión 4** (rama `claude/beautiful-albattani-ux74m1`), con 02 corrido con la fecha del resumen y comparado contra el mismo código sin el cambio, corrido en el mismo entorno (dio los mismos archivos que había en el repositorio). `02_procesar.py`: `pob_anio(año, tabla)` da la población del año del dato y lo anota en `resumen["anio_pob_ficha"]`. `ANIO_POB` y `POB` pasan a ser el año en curso, el de la fecha de la actualización. Cambiaron 13 tablas: las 10 fichas de la tabla de arriba (8 a 2026, 2 a 2024), las tres celdas de 2024 de la justicia provincial (Santa Fe fiscales y defensores, Tucumán fiscales, cada una con la población de su año) y, sin año propio, a 2026: representación, ministros por millón y Cruces (población y densidad). Las demás tablas por habitante ya eran de 2025 con datos de 2025 y quedaron iguales. En la tabla larga cambiaron 146 valores de 8 variables. En el resumen: la AUH del país pasa de 34,7 a 35,6 cada 100 menores (hay menos chicos en 2026), la más alta de 50,1 a 51,4 y la más baja de 15,6 a 16,1, pensiones por invalidez 77,0 a 76,6 y 7,2 a 7,1, desempleo 1,5 a 1,4, empleo privado 48,0 a 48,2, empresas 43,9 a 43,7, construcción 35,0 a 34,8, extranjeros 19,4 a 19,5, y habitantes por diputado de 36.401 a 36.549 y de 249.191 a 249.329. Las cifras del país de empleo, empresas y extranjeros no cambian al redondear. Cada nota dice el año de su población (también empleo en petróleo y gas, que no lo decía, cárceles, empleo público e impuestos provinciales: "del mismo año"), y las páginas de provincia muestran los habitantes de 2026, de Cruces. `pruebas_datos.py` suma "Población del mismo año que el dato": el año de cada tabla contra el año del dato del resumen, la columna `poblacion` y 20 tasas recalculadas con la proyección del INDEC de ese año (con los datos de antes marca 314 hallazgos). Los ministros por millón solo están en la tabla descargable: la ficha no los muestra.

- **13 de noviembre de 2026, el resto de la fase 2** (misma rama y mismo PR, #131, que seguía abierto): `sitio/datos/catalogo.json`, una entrada por tabla del Catálogo con sus organismos, sus años y la fecha de cada archivo del que sale (la última descarga buena, del registro de descargas, que suma la columna `ultima_ok`, o el día en que se armó a mano, `armado` en `relaciones.json`), y de ahí el `.metadata.json` de cada tabla, los Dataset y `llms.txt`. Los 20 archivos que fallaron el 5 de noviembre no tienen todavía la fecha de su última descarga buena: la tienen desde la próxima actualización. La frecuencia de 19 tablas con aviso de dato atrasado pasó a su campo. La prueba entre tablas (`datos/manual/mismo_dato.json`): 254 pares de 142 variables y 113 tablas, todos iguales con la precisión de cada lado (las diferencias que aparecieron eran de redondeo: tasas del SNIC con dos decimales, tablas con uno). `docs/ia/CONSULTAS.md` dice 264 tablas. Con esto la fase 2 queda hecha.

## Orden de trabajo

Un PR para las decisiones 1 a 3 (limpieza de la tabla larga, sin cambiar ninguna cifra visible), otro para la 4 (cambian cifras: se compara el resumen antes y después) y otro para `sitio/datos/catalogo.json`, la prueba entre tablas y `docs/ia/CONSULTAS.md`. Cada decisión en su commit, con su control en `pruebas_datos.py`, corriendo 02 con `scripts/correr_02_con_fecha.py`.
