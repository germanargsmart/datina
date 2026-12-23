# Matrimonios y divorcios

Pedido del autor del 23 de diciembre de 2026: "con todos los datos de divorcio, lo subas como una parte de sección, fijate donde, y pone todos los datos por provincia, evolución y demás que trabajamos en la página de datina". Es un capítulo de Población, "Matrimonios y divorcios" (`#g-divorcios`), con siete fichas. Las que ya estaban quedaron en el primer capítulo, "Nacimientos y edades".

## Por qué no hay un número del país

Las estadísticas vitales de la DEIS no cuentan divorcios y no se encontró un total nacional. Lo que hay son registros de cada provincia, y cuentan dos cosas distintas:

- **Registro Civil**: divorcios que se anotan en el acta del matrimonio, a veces años después de la sentencia.
- **Justicia**: causas que entran en los juzgados. No todas terminan en una sentencia.

Regla del capítulo: nunca van en una misma lista, no se suman, y no se publica un total ni un puesto del país.

## Las fichas

| Ficha | Qué muestra | Tabla |
|---|---|---|
| `f-divorcios` | Matrimonios y divorcios por año, CABA desde 1987 y Buenos Aires (matrimonios desde 1996, divorcios oficiales desde 2020) | `divorcios_matrimonios` |
| `f-divorcios-provincias` | Divorcios cada 1.000 habitantes, una vista por organismo. "Ver tabla", las 24 | `divorcios_jurisdicciones` |
| `f-divorcios-evolucion` | Causas por año en la Justicia, provincias con tres años o más. "Ver tabla", todas las cifras | `divorcios_provincias` |
| `f-divorcios-duracion` | Años que duró el matrimonio, CABA | `divorcios_duracion` |
| `f-estado-conyugal` | Casadas, conviven, separadas, viudas y solteras, 31 aglomerados, cada segundo trimestre desde 2016 | `estado_conyugal_serie` |
| `f-separados-aglomerados` | Lo mismo por aglomerado, cuatro trimestres juntos, con su margen de error | `estado_conyugal_aglomerados` |
| `f-hijos-separados` | Con quién viven los chicos de padres separados, por edad | `hijos_padres_separados` |

## Qué entra en los gráficos

Solo lo "comparable" de `divorcios_provincias`: fuente oficial, cotejada con el documento, de toda la provincia, de un año completo, y que cuente inscripciones (Registro Civil) o causas o trámites (Justicia). Lo demás queda en la tabla, dicho como es: lo que un organismo solo dio a la prensa, los juzgados de la capital solamente, las partes de un año. Quedan afuera a propósito:

- **Santa Fe 2025**: ese año subieron 29% todas las causas de familia del cuadro. Cambió lo que se cuenta. Sigue hasta 2024.
- **San Juan y Santa Fe, Registro Civil**: sus cifras se contradicen entre sí. En la tabla de las 24 van sin número.
- **Chaco**: junta divorcios y separaciones.
- **Entre Ríos**: la serie judicial no tiene los años completos.
- **Buenos Aires, 2007 a 2019**: cifras de la prensa, solo en la tabla.
- **Neuquén** entra, con la aclaración de que es un piso (de Zapala solo están los bilaterales).

Tampoco se publicaron la comparación con otros países ni las afirmaciones que en la investigación no se pudieron sostener.

## De dónde sale cada cosa

- `datos/crudo/`, con `01_descargar.py`: `idecba_divorcios_matrimonios.xlsx`, `pba_divorcios.csv`, `pba_matrimonios.csv`, `pba_matrimonios_1996_2019.csv` (2018 incompleto en la fuente: va sin dato) y `eph_estado_conyugal.csv` (`scripts/eph_conyugal.py`, con las mismas bases de la EPH que ya se bajaban). Se actualizan solos.
- `datos/manual/divorcios/`, a mano, el 23 de diciembre de 2026: `provincias.csv` (cada cifra con su dirección, qué cuenta y si se cotejó), `quien_registra.csv` (qué informa cada organismo), `caba_duracion.csv` (informes del IDECBA) y `eph_historia.csv` (se rehace con `scripts/eph_conyugal.py`). **No se actualizan solos**: las cifras judiciales y la duración se revisan una vez por año, desde marzo.
- La cuenta está en `02_procesar.py`, prefijo `dvc_`. Un año de Buenos Aires entra completo desde abril del siguiente, y solo si el nombre del archivo del catálogo no dice que llega hasta un mes anterior a diciembre.

Córdoba (2023 a 2025) y La Pampa (2021 a 2025) se cotejaron con los tableros oficiales el 23 de diciembre de 2026 y dan lo mismo. En La Pampa no se suma la conversión en divorcio vincular (una causa en 2021 y otra en 2024).

## Encuesta de hogares

- La EPH junta separados y divorciados y pregunta la situación actual: quien vive con otra pareja no figura como separado.
- El segundo trimestre de 2020 no va (relevamiento telefónico): se saca en 02 y el gráfico deja un hueco.
- Los hijos: menores de 18 de un jefe o jefa separado o divorciado y sin pareja en la casa. Cada chico figura en una sola casa.
- Las cifras son de los cuatro últimos trimestres y pueden diferir en décimas de las de los videos, que usaron el promedio de 2025.
