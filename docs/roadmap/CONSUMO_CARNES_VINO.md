# Consumo de carnes y de vino por habitante

Pedido del autor del 2 de enero de 2027, para `f-carne` y `f-vino` de Curiosidades: sumar el pollo y el cerdo a la carne vacuna, y el vino por habitante desde 1963.

## De dónde sale cada cifra

| Dato | Fuente | Dónde está |
|---|---|---|
| Carne vacuna, 1990 en adelante | Ministerio de Economía (SSPMI), con datos de la Secretaría de Agricultura. Promedio de los doce meses | `sspmi_carne_vacuna.csv`, se baja sola |
| Carne aviar (1991 en adelante) y porcina (1998 en adelante) | Secretaría de Agricultura, Ganadería y Pesca, ["Consumo per cápita de carnes, año 2025"](https://www.argentina.gob.ar/sites/default/files/anual_2025_consumo_per_capita_carnes_vf.pdf) | `datos/manual/consumo_carnes.csv`, a mano, una vez por año |
| Vino, despachos totales, 1991 en adelante | SSPMI, con datos del INV | `sspmi_vitivinicultura.csv`, se baja sola |
| Vino por habitante, 1963 a 1990 | INV, ["Consumo per cápita de vinos 1963-2024"](https://www.argentina.gob.ar/sites/default/files/2018/10/consumo_per_capita_1963-2024.pdf), y el [informe anual de 2025](https://www.argentina.gob.ar/sites/default/files/2018/10/informe_anual_mercado_interno_2025.pdf) | `datos/manual/inv_vino_por_habitante.csv`, a mano |
| Vino por habitante, 1991 en adelante | Despachos divididos por la población del INDEC de cada año (`_dmp`, la misma de `f-yerba`) | Lo calcula `02_procesar.py` |

Consumo aparente es producción más importación menos exportación, dividido por la población del INDEC.

## Las cifras leídas de un gráfico

El documento de Agricultura trae en una tabla los años 2015 a 2025. Los anteriores están solo en gráficos, que en el PDF son dibujos con coordenadas: se midió la altura de cada punto contra la escala del eje. Las columnas `aviar_origen` y `porcina_origen` dicen de dónde sale cada una:

- `tabla`: escrita en el documento (2015 a 2025).
- `gráfico anual`: página 6 (1999 a 2014).
- `gráfico mensual`: páginas 4 y 5, promedio de los doce meses (pollo de 1991 a 1998, cerdo de 1998).

Controles: en los once años con las dos cosas, la lectura del gráfico anual se aparta como mucho 0,05 kilos de la cifra escrita. Los promedios por década que da el documento para el pollo y el cerdo dan lo mismo con diferencia de una centésima.

## Lo que hay que saber

- **El pollo no superó a la carne vacuna en ningún año completo de estas fuentes.** En 2025 fueron 47,7 kilos contra 49,9. El cruce que circuló en 2026 es de un cálculo privado (IERAL, doce meses a julio de 2026). Si un año el pollo pasa a la vaca, el texto de la ficha lo dice solo, con el año.
- El total de las tres puede diferir algo del de la Secretaría (en 2024, 111,5 contra 112,2): la vacuna del SSPMI no es idéntica a la del documento en 2023 y 2024. La diferencia máxima es de 1,4%, y `02_procesar.py` frena si pasa de 3%.
- El vino por habitante que calcula Datina da lo mismo que el del INV de 2014 en adelante, salvo 2024 (16,6 contra 16,3). Entre 1991 y 2013 es menor, hasta 10,8% en 2001, porque el INV usó otra población. Por eso la serie tiene un empalme: 54,2 litros en 1990 (INV) y 51,7 en 1991 (calculado).
- La serie de Agricultura en `apis.datos.gob.ar` (AGRO_0028) es una versión vieja, con otras cifras. No se usa.

## Cómo se suma un año

1. Buscar el documento nuevo en [la página de ganadería](https://www.argentina.gob.ar/economia/agricultura/ganaderia) (suele salir en mayo). Sumar la fila con `tabla` como origen y corregir los años que el documento haya revisado, también en `vacuna_kg`, que es solo para el control.
2. Sumar el año del INV en `inv_vino_por_habitante.csv`, que también es solo para el control desde 1991.
3. Cambiar `armado` de los dos archivos en `datos/manual/relaciones.json` y las direcciones si cambiaron (también en `explicadores.json`).
4. `python scripts/correr_02_con_fecha.py`, el armado y las pruebas.

Mientras no se suma, la ficha sigue andando: la carne vacuna y el vino avanzan solos, y el total de las tres queda en el último año con las tres.
