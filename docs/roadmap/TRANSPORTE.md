# Rutas y trenes

Pedido del autor del 23 de diciembre de 2026: "primero armá la página de datina y después avanzamos hacia los videos". Eligió el lugar: "Dentro de Movilidad". Son dos capítulos de esa página, "Rutas" (`#g-rutas`) y "Trenes" (`#g-trenes`), con ocho fichas. Las cuatro que ya estaban quedaron en el primero, "Transporte público y vehículos".

## Las fichas

| Ficha | Qué muestra | Tabla |
|---|---|---|
| `f-red-vial` | Red nacional y redes provinciales por superficie, en kilómetros o en porcentaje | `vial_red` |
| `f-red-vial-historia` | La red nacional por superficie, 1940 a 1996 y 2023 | `vial_historia` |
| `f-rutas-nacionales` | El mapa de las rutas numeradas, con una para elegir, y las quince más largas | `vial_rutas` |
| `f-red-vial-provincias` | Kilómetros pavimentados por provincia: total, cada 1.000 km² y como parte de su red | `vial_provincias` |
| `f-vias-historia` | Kilómetros de vías, 1860 a 1998, solos o con las rutas nacionales pavimentadas | `trenes_vias` |
| `f-vias-mapa` | Vías activas, abandonadas y desmanteladas, en el mapa y por provincia | `trenes_vias_provincias` |
| `f-trenes-pasajeros` | Pasajeros pagos por año: área metropolitana, y larga distancia y regionales | `trenes_pasajeros` |
| `f-trenes-cargas` | Toneladas por año, y vías en uso y sin operación de cada empresa | `trenes_cargas`, `trenes_operadores` |

Las tablas se llaman `vial_*` y `trenes_*` porque `rutas_*` es de Rutas comerciales. En `02_procesar.py`, el prefijo del bloque es `tyr_`.

## De dónde sale cada cosa

- **Se actualiza solo** (`cnrt_trenes()` en `01_descargar.py`): las tres planillas de la CNRT, que cambian de nombre cada mes, así que se lee el enlace de su página. Si una cambia de forma o viene incompleta, quedan los archivos anteriores. Un año entra en los gráficos cuando tiene sus doce meses. Lo que va del año en curso sale en el texto.
- **A mano**, en `datos/manual/transporte/`, transcripto el 23 de diciembre de 2026:
  - `red_vial.csv`: los cuadros del Consejo Vial Federal (CVF) al 22 de junio de 2023, https://www.cvf.gov.ar/wp/red-vial-nacional/ y `/red-vial-provincial/`.
  - `red_nacional_historia.csv`: un estudio de la CEPAL, 1940 a 1996.
  - `vias_historia.csv`: Benedetti, Müller y Regalsky, cada cifra con su dirección.
  - `trenes_red_cargas.csv`: el informe de la CNRT de 2025.
- **Medido sobre los mapas**, una sola vez, con `scripts/transporte_mapa.py`: `rutas_nacionales.csv` (capa de Vialidad Nacional), `vias_provincias.csv` (capa del IGN) y `sitio/datos/transporte.topo.json`, el trazado simplificado que dibujan los dos mapas. Se vuelve a correr si cambian las capas. La de Vialidad dice en su resumen que es de 2018 (`anio_mapa` en `02_procesar.py`, y va en la descripción de la ficha). La del IGN no declara fecha.

Qué revisar una vez por año, desde marzo: si el CVF publicó cuadros nuevos (con `TYR_RED` y la fecha del resumen en `02_procesar.py`) y si salió el informe anual de cargas de la CNRT.

## Decisiones

- **Una sola fuente para las dos redes de hoy: el CVF.** Tiene la misma fecha para la nacional y las provinciales y las separa por provincia. La Cámara de la Construcción da 40.950 km para la nacional en 2023 (el CVF, 40.198) y no se mezcla.
- **Los kilómetros de vías nunca se empalman.** Hay cuatro cuentas distintas: los estudios históricos, el trazado del IGN (incluye lo abandonado), la red de cargas de la CNRT y las líneas del área metropolitana. No se suman ni van en una misma línea.
- **Excepción a la regla de la base primaria** (`ARGENDATA.md`): las dos series históricas son recopilaciones de estudios, porque no se encontró una serie oficial de todos los años. Lo dicen la fuente y la nota de cada ficha.
- **La línea de las vías es la de Benedetti**, la única que llega a 1998. Müller y Regalsky van en la tabla, cada uno en su columna.
- **El largo de cada ruta es el del mapa** y puede diferir del oficial. Para la 40, 5.092 km medidos y 5.194 según la Nación: la nota da los dos.
- **Los trenes regionales empiezan en 2008.** Antes la fuente trae como mucho un servicio por año: en Salta de 1998 a 2005, en Entre Ríos en 2006 y ninguno en 2007.
- **Los pasajeros son pasajes pagados**, no personas distintas: la nota lo dice.
- **CABA no está** en los cuadros del CVF, y el gráfico por provincia tiene 23 barras.

## Qué quedó afuera y por qué

- El pavimento nacional año por año desde 1936: son valores leídos de un gráfico, sirven para la forma y no para una cifra.
- El estado de las rutas (bueno, regular, malo): los dos años que se encontraron evaluaron partes distintas de la red y salen de la prensa o de un gremio.
- Cuántos vehículos pasan por cada ruta: lo más nuevo que se encontró es de 2017 y 2018.
- Los caminos rurales: 381.440 km es una estimación de la Cámara de la Construcción. Va solo en la nota.
- Los pueblos que perdieron el tren: solo el total de localidades con servicio (719 en 1980 y 159 en 1998). No dice que un pueblo desapareció por eso.
