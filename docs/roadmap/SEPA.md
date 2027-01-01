# Precios de supermercados con SEPA (Precios Claros)

Plan aprobado por el autor el 29 de noviembre de 2026. **Estado**: la fase 0 (la captura) está en la rama `claude/sepa-captura` (PR #203) y corre desde la computadora del autor. Las demás fases esperan a que haya semanas guardadas y a que se una el PR #200.

## Contexto

El autor mandó el tuit de @Marangus77 ("Nowcast IPC Noviembre: fuerte desaceleración en supermercados (< 1% m/m). Estimado 1.7% m/m", del que solo se pudo leer el título) y el conjunto [Precios Claros - Base SEPA](https://datos.produccion.gob.ar/dataset/sepa-precios). Pidió las tres cosas que se le propusieron:

1. Un índice de precios de supermercado por provincia (semanal y mensual).
2. Un comparador: cuánto cuesta una canasta fija en cada provincia y cadena.
3. Una estimación anticipada del IPC, como la del tuit.

Respuestas del autor del 29 de noviembre de 2026: empezar a guardar ya, aunque esté abierto el PR #200; guardar en Releases de GitHub; usar solo la fuente oficial, sin historia de terceros.

### Lo que se averiguó

- **Quién lo publica.** La Secretaría de Comercio Interior (Dirección de Evaluación y Monitoreo de Precios), con licencia CC BY 4.0. Los comercios están obligados a informar por la Res. 12/2016 y su Anexo II (Res. 678/2020).
- **Qué se publica.** Siete ZIP, uno por día de la semana: `sepa_lunes.zip` a `sepa_domingo.zip`, de unos 310 a 320 MB cada uno. Cada archivo se pisa a los siete días, así que solo existe la última semana y **la historia que no se guarda se pierde**.
- **El servidor no acepta pedidos por rangos** (siempre responde 200 con el archivo entero). Para leer un archivo hay que bajarlo completo.
- **Cómo está armado cada ZIP.** Adentro hay una carpeta con la fecha y un ZIP por comercio (`sepa_<n>_comercio-sepa-<id>_<fecha>_<hora>.zip`). Algunos vienen vacíos. Cada uno trae tres CSV separados por `|`, con BOM y una última línea "Última actualización: ...":
  - `comercio.csv`: id_comercio, id_bandera, cuit, razón social, nombre de la bandera.
  - `sucursales.csv`: id_sucursal, tipo, dirección, latitud y longitud, localidad, `sucursales_provincia` en código ISO (`AR-C` es CABA, `AR-Y` es Jujuy) y horarios.
  - `productos.csv`: id_producto, `productos_ean` (1 si id_producto es un EAN o UPC, 0 si es un código propio del comercio), descripción, cantidad, unidad, marca, `precio_lista`, `precio_referencia` (por kg o por litro) y dos promociones.
- **Qué significa cada precio, según el Anexo II.**
  - `precio_lista` es el precio sin ningún descuento.
  - `promo1` es una promoción de alcance general (por producto, categoría, marca o cantidad).
  - `promo2` incluye descuentos por tarjeta, medio de pago o tipo de cliente.
- **Lo que falta en los datos.** No hay columna de categoría ni cantidades vendidas.
- **Suciedad vista en la muestra.**
  - Saltos de línea dentro de los campos de latitud y longitud.
  - Unidades mezcladas: "GR", "unidad", "UN".
  - Marcas vacías.
  - ZIP internos vacíos.
- **Antecedentes que no se duplican.**
  - El CECN de la Universidad de San Andrés publica cada semana con SEPA un Índice de Competencia de Precios y precios por región. Advierte que en septiembre de 2026 se sumaron cadenas, lo que mete un efecto de composición.
  - Consultoras privadas publican estimaciones semanales.
  - Lo propio de Datina: las 24 jurisdicciones, la ficha con su tabla y el cruce con el IPC del INDEC, que Datina ya baja (`indec_ipc_divisiones.csv`, `indec_ipc_aperturas.csv` e `indec_ipc_precios_promedio.xls` en `scripts/01_descargar.py`).

## Orden de trabajo

La captura va primero y sola: es lo único urgente. Lo demás espera a que haya semanas guardadas, y cada fase es su propio PR, después de que se una el #200 y siguiendo la regla de un solo frente.

### Fase 0: captura (ya, un PR chico de infraestructura, revisado por el autor)

- **`scripts/sepa_captura.py` (nuevo).**
  - Baja de a uno los siete ZIP a una carpeta temporal y los borra al terminar. Usa las URL de la API CKAN (`package_show?id=sepa-precios`), no URL fijas, por si cambian los recursos.
  - Recorre los ZIP internos.
  - Limpia el BOM, la línea final y los saltos de línea dentro de los campos.
  - Pasa el código ISO de provincia al código INDEC de dos dígitos con una tabla fija. Se comparó el 29 de noviembre de 2026 con `maestro-provincias.xlsx` del mismo conjunto: coinciden las 24.
  - Escribe por cada día:
    - `precios_<fecha>.parquet`: id_comercio, id_bandera, codigo_indec, zona, id_producto y es_ean, más la mediana, el mínimo y el máximo de `precio_lista` entre las sucursales, la mediana de `promo1` y la cantidad de sucursales.
    - `codigo_indec` es la provincia de la ubicación de la sucursal, según Georef (`apis.datos.gob.ar/georef/api/ubicacion`, con los límites completos del IGN). Si falta, vale la que informa la cadena. Las cadenas a veces informan otra: Carrefour informa con el código de CABA unas 55 sucursales que están en Córdoba. Otras veces no informan ninguna, o la escriben con su nombre. Lo que contesta Georef se guarda en `datina-sepa\ubicaciones.json`, así que solo se pregunta por las sucursales nuevas. Sin Georef, se usa el mapa del sitio, y un punto que no cae en ningún departamento (en la costa) va al más cercano a menos de 10 km. La cobertura cuenta las provincias corregidas y las que no se informaron.
    - `zona` parte Buenos Aires en `gba` (los 24 partidos del Gran Buenos Aires, los mismos de `PARTIDOS_GBA` en 02) y `resto`, porque el IPC del INDEC los pone en regiones distintas: el Gran Buenos Aires va con CABA y el resto de la provincia, en Pampeana. Sin esa división no se podría comparar con el IPC por región. Sale del departamento de Georef de cada sucursal. El mapa del sitio (`sitio/datos/departamentos.topo.json`) no alcanza: está tan simplificado que Vicente López tiene 4 puntos y la costa del río queda afuera. Con ese mapa, 86 sucursales de Buenos Aires quedaban sin zona, y con Georef queda 1. Una sucursal de Buenos Aires sin ubicación queda con la zona vacía y se cuenta.
    - `productos_<fecha>.parquet`: id_producto, descripción, marca, cantidad, unidad, precio_referencia y unidad de referencia.
    - `sucursales_<fecha>.parquet` y `comercios_<fecha>.parquet`: las sucursales, con su jurisdicción, su departamento, su zona y su ubicación, y las banderas.
    - `cobertura_<fecha>.json`: comercios, banderas, sucursales y filas por provincia, las filas leídas y las que quedaron de cada archivo de comercio, lo que se descartó y los comercios que vinieron en dos archivos (vale el de hora más tarde).
  - Cada día se lee y se escribe por separado: un día que no se puede bajar o leer no frena a los demás.
  - Un comercio con 1000 filas o más que conserva menos de la mitad deja la corrida en rojo. El día se guarda igual, con la alerta en la cobertura.
  - Frena si un día trae menos del 70% de las filas de la mediana de la semana. Ese día no se guarda y el flujo queda en rojo con aviso.
  - Una fila con un `|` de más o de menos (por ejemplo, una descripción con una barra) no entra, porque correría las columnas. Lo descartado queda contado en la cobertura.
- **Dónde corre: en la computadora del autor (decisión del 30 de noviembre de 2026).** El primer plan era un flujo de GitHub Actions (`sepa.yml`), pero en el ensayo del PR #203 el portal le contestó 403 a la máquina de GitHub, con la página genérica "403 | Forbidden" y con cualquier encabezado, mientras que a la conexión del autor le contesta bien: frena por la dirección de la máquina (un centro de datos fuera del país). El flujo se sacó. Se le presentaron al autor otras opciones (un servidor alquilado en la Argentina, un Worker de Cloudflare con R2, la computadora como máquina de GitHub) y eligió la suya. No quiso, por ahora, escribirle a soportesepa@comercio.gob.ar.
- **La subida falló del 1 al 31 de diciembre de 2026, sin perder ningún día.** La tarea de Windows pedía iniciar sesión en GitHub: la app de Claude guarda su propia copia de `%APPDATA%`, y la configuración de `gh` estaba solo ahí, donde un programa de afuera no la ve. El 1 de enero de 2027 se copió a la carpeta real y se subieron los 30 días que faltaban (30 de noviembre al 29 de diciembre, semanas W49 a W53). Además, con el portal caído el programa se cortaba antes de subir: ahora sube igual lo que ya tiene y termina con 1. El registro de cada corrida está en `datina-sepa/registros/`.
  - `scripts/sepa_local.py`: pregunta a GitHub (con `gh`) qué días ya tienen su `cobertura_<fecha>.json` en una release, corre la captura con los días que faltan y sube cada día nuevo a la release de su semana (`sepa-AAAA-Www`). Como la fecha de cada archivo viene en la descripción del portal, solo baja lo que falta: unos 320 MB por día nuevo. La carpeta `C:\Users\<usuario>\datina-sepa\captura` queda como copia de todo lo capturado, y el control de filas compara cada día nuevo con los últimos 14 guardados ahí.
  - `scripts/sepa_tarea.ps1`: se corre una vez y crea la tarea programada "Datina - captura de SEPA". Corre todos los días a las 21 y, si la computadora estaba apagada, apenas se prende. Cada archivo dura siete días en el portal, así que alcanza con que la computadora esté prendida alguna vez por semana. Usa `pythonw` (sin ventana) desde una copia mínima del repositorio en `datina-sepa\repo`, que se pone al día sola con la rama de `datina-sepa\rama.txt` (o `main`), y anota cada corrida en `datina-sepa\registros`. No pide permisos de administrador.
  - No hace commit en ninguna rama, así que no choca con los PR abiertos ni con `actualizar.yml`.
- **`scripts/prueba_sepa_captura.py` (nuevo, sin red).** Usa un ZIP de juguete con la misma forma: ZIP adentro de ZIP, uno vacío, BOM, línea final, salto de línea en la latitud, un `es_ean=0` y una provincia ISO. Controla:
  - las medianas;
  - el paso de ISO a INDEC;
  - que un día corto frene;
  - que un día ya subido no se repita.

  La corre `pruebas.yml`.
- **Al cierre de la fase.** Anotar el peso real de cada día (ver "Primera captura").

### Fase 1: método (documento, sin cambios en el sitio, mientras se juntan semanas)

En `docs/roadmap/SEPA.md`:

- **Leer la metodología del CECN.** Ver qué hacen y qué no, para no duplicarlo.
- **Unidad de precio.** Mediana de `precio_lista` por producto, cadena y provincia, solo con EAN válido. `promo1` va como variante. `promo2` no se usa, porque depende de tarjetas y tipos de cliente.
- **Índice.** Modelo emparejado y encadenado: el mismo producto, en la misma cadena y la misma provincia, de una semana a la otra. Se calcula con la media geométrica de las relaciones (Jevons) dentro de cada categoría. Cuando una cadena entra o sale, no mueve el índice.
- **Agregación.** Se pondera con los pesos regionales del IPC del INDEC por división y grupo. Cada provincia toma los de su región del IPC.
- **Clasificador de productos.** Como no hay categoría, se arma `datos/manual/sepa_categorias.csv`, que lleva cada EAN a una clase del IPC. Se hace a mano para los productos con más cobertura, ayudado por reglas sobre la descripción. Se mide qué parte de las filas queda clasificada y se pone un mínimo para publicar.
- **Criterio para aceptar el índice.** Cuando el INDEC publique el IPC de diciembre de 2026 y el de enero de 2027, comparar "Alimentos y bebidas no alcohólicas" de cada región con el índice SEPA de la misma región. La diferencia y la correlación se anotan. Si no se parecen, no se publica y se revisa el método. Se consulta al asesor antes de cerrar el método.

**Hecho el 1 de enero de 2027** (`scripts/sepa_indice.py`, con su prueba `scripts/prueba_sepa_indice.py`). Falta la comparación con el INDEC, que necesita dos meses enteros.

- **Dónde corre.** En la computadora del autor, donde está la captura. No lo corre 02 ni GitHub: son unos 20 MB por día que crecen. Deja dos tablas en `datos/manual/`: `sepa_categorias.csv` (1,4 MB, un producto por fila con su clase y su descripción, para poder revisarla) y `sepa_indice.csv` (una fila por semana, lugar y clase).
- **Clasificación.** 24.799 de 89.491 productos tienen clase. El resto son limpieza, perfumería, ropa, bazar, mascotas y alimentos sin una regla clara. Manda la primera palabra de la descripción que coincide con una regla, y en carnes, aceites, frutas y verduras tiene que ser la primera de todas. Un producto queda afuera si una sola cadena lo describe como algo que no es un alimento, o si las cadenas empatan.
- **Aciertos.** El 1 de enero de 2027 un lector aparte, que no vio las reglas, leyó 540 descripciones al azar, 60 de cada clase: 502 bien (93%), 23 mal (4%) y 15 dudosas. La clase más floja es la de lácteos (53 de 60) y la mejor, la de verduras (59 de 60). Los errores más claros (barras de sonido, platos, juegos de cartas, aceite de motor, protector solar, pasta de maní) se corrigieron después con reglas, sin volver a contar.
- **Pesos.** El INDEC no publica por región cuánto pesa cada clase. Como su índice es una suma con pesos fijos, se despejan de la propia serie. Ajustados con los datos hasta diciembre de 2023, rehacen la división de 2024 a 2026 con un error máximo de 0,38%. Se usan a precios del último mes publicado.
- **Índice.** Semanas de lunes a domingo con al menos cinco días guardados. Mismo producto, misma cadena y mismo lugar en las dos semanas. Entre cadenas se promedia por cantidad de sucursales. Un precio que se multiplica o se divide por más de 2,5 en una semana se descarta. Hacen falta cinco productos por cadena y clase, y tres cadenas por jurisdicción: por eso Santa Cruz y Tierra del Fuego, con dos, no entran y quedan 22.
- **Un artículo cargado con muchos códigos cuenta una sola vez** (la misma descripción y los mismos precios en una cadena). En la primera versión, una cadena tenía la misma cubeta de arándanos con unos cien códigos: ella sola subía 12% las frutas del Noroeste y llevaba el total de la región de 1,6% a 2,0%. Las dos mitades al azar no lo detectaban, porque los códigos repetidos caían en las dos. Lo mostró la tabla por clase y región, que hay que mirar en cada corrida.
- **Primer resultado** (semana del 21 de diciembre contra la del 23 de noviembre de 2026): entre 1,3% en Pampeana y 1,6% en el Noroeste. Casi no cambia con los pesos de 2016 ni usando solo códigos de barras (salvo la Patagonia, de 1,4% a 1,7%).
- **Ruido.** Con los productos partidos en dos mitades al azar, las jurisdicciones difieren 0,15 puntos en promedio, entre la primera y la última hay 0,72 puntos y el orden de una mitad se parece poco al de la otra (correlación de 0,52). **Con un mes de datos no alcanza para ordenar las provincias**: las grandes cadenas suben casi lo mismo en todo el país. La ficha tendría que mostrar las seis regiones, o las provincias sin ponerlas en orden, hasta que haya más meses y las diferencias se acumulen o no.
- **Lo que no se puede hacer todavía.** Noviembre tiene una sola semana guardada (del 23 al 29). Comparar diciembre entero contra esa semana no es comparar un mes contra otro, y daría menos que el INDEC por construcción. La primera comparación pareja es **enero contra diciembre**, cuando salga el IPC de enero, a mediados de febrero de 2027. `--medir` la hace sola: compara las 9 clases en las 6 regiones y la división. Se publica solo lo que siga bien al INDEC. Carnes, frutas y verduras son las dudosas: en SEPA pesan mucho los envasados y los fiambres, y en el INDEC, la carnicería y la verdulería.

### Fase 2: índice por provincia (ficha en Economía, desde enero de 2027, con unas cinco semanas guardadas)

- **`02_procesar.py`.** Un bloque con prefijo propio (`_sepa_`) baja las releases que falten a `datos/crudo/sepa/`, fuera de git, y calcula `sepa_indice.csv`: semana, codigo_indec, categoria, indice, variación semanal y variación de cuatro semanas, con cuatro decimales. Usa `pob_anio()` solo si hace falta.
- **La ficha.**
  - Pregunta: "¿Cuánto suben los precios del supermercado en cada provincia?".
  - Descripción con su período por `{{ruta}}`.
  - La cifra destacada sale de `CLAVE`.
  - La interpretación se genera desde `resumen`.
  - "Límites de estos datos": no son cantidades vendidas, solo grandes cadenas, no es el IPC, y la cobertura cambia.
- **Lo que pide toda ficha nueva.**
  - Su origen en `datos/manual/relaciones.json`.
  - Su tabla en el Catálogo.
  - El par en `mismo_dato.json`, si corresponde.
  - `DEMORA_HABITUAL` para el aviso de dato atrasado, en `03_construir_sitio.py`.
  - El inglés en `scripts/en/` (`textos.json` y la parte de Economía).
- **Publicación.** Sale con las actualizaciones de los días 5, 15 y 23, siempre con semanas cerradas. Nada de "hoy": el armado tiene que dar los mismos archivos dos veces seguidas.

### Fase 3: comparador de canasta (herramienta nueva, con maquetas aprobadas antes)

- **La canasta.** Una canasta fija de productos con EAN, de entre 40 y 80, elegidos por el autor entre los que están en las 24 jurisdicciones. Sigue lo más cerca posible los rubros de la canasta básica alimentaria del INDEC. Se guarda en `datos/manual/sepa_canasta.csv`.
- **Lo que muestra.** El costo de la canasta por provincia y por cadena, su dispersión y cómo cambió. Con tono neutro: describir, no adjetivar ("la canasta cuesta X en ...").
- **Cómo se arma.** Igual que Rutas comerciales y Migración interna:
  - `scripts/precios.js` aparte de `datina.js`;
  - `scripts/precios_sitio.py`, que escribe `sitio/datos/precios.json`, cada archivo por debajo de 25 MB;
  - entrada en `GRUPOS` y `MENUS` de 03 (Herramientas), con `prueba_navegacion.py`.
- **Pruebas.** Las de una página nueva:
  - `prueba_paginas.mjs`, con teclado, movimiento reducido y "Ver tabla";
  - `prueba_fallas.mjs`: sin datos y sin D3;
  - `prueba_320.mjs`;
  - `peso_paginas.mjs --guardar-nuevas`;
  - la edición en inglés.

### Fase 4: estimación anticipada del IPC (desde unos tres meses de datos)

- **Una decisión del autor que hay que anotar.** Es un pronóstico de Datina, no un dato oficial, y va contra "una fuente por indicador, la nacional". Se anota en `DECISIONES.md` con la fecha, y la página lo dice a la vista.
- **4a.** Estimar la división "Alimentos y bebidas no alcohólicas" de cada región del IPC con la variación SEPA del mes, calibrada contra los meses ya publicados por el INDEC. Al lado, una tabla con cada estimación pasada y el dato del INDEC que salió después.
- **4b, solo si el autor lo pide después de ver 4a.** El IPC entero, sumando lo que Datina ya tiene de otras divisiones (combustibles, tarifas) con los pesos del INDEC. SEPA no cubre alquileres, servicios ni educación, y eso se dice.

## Primera captura (29 y 30 de noviembre de 2026, desde la computadora del autor)

La semana del 23 al 29 de noviembre está entera en la release `sepa-2026-W48`.

| | Cada día |
|---|---|
| Filas leídas | De 13,4 a 15,0 millones |
| Descartadas | 0,38% (precio vacío o 0, una fila con un campo de más o de menos) |
| Precios guardados | Unos 2,3 millones (producto, bandera, jurisdicción y zona) |
| Comercios y sucursales | De 15 a 17 comercios, de 2.400 a 3.000 sucursales, en las 24 jurisdicciones |
| Sucursales de Buenos Aires | Unas 560 en el Gran Buenos Aires, unas 400 en el resto y 1 sin ubicar |
| Peso de lo que se sube | Unos 19,5 MB por día (137 MB por semana, unos 7 GB por año) |
| Tabla por sucursal, solo en la computadora | Unos 45 MB por día (unos 16 GB por año) |
| Tiempo | De 2 a 7 minutos por día, más la descarga (unos 320 MB por minuto) |

Los comercios con más filas son DIA, Carrefour, Changomás, Disco, Jumbo y Vea, Coto, La Anónima, la Cooperativa Obrera y Farmacity. Ninguno perdió más de la mitad de sus filas y ninguno vino en dos archivos el mismo día.

Una sucursal de Carrefour que dice estar en Córdoba tiene coordenadas en Mendoza: con esta regla queda en Mendoza.

Una primera versión, con el mapa del sitio en lugar de Georef, quedó en `datina-sepa\captura_primera_version` y no se subió.

## Riesgos

- **El portal.** Puede cambiar los nombres o la forma de los archivos, o caerse. La captura usa la API CKAN y frena con aviso, sin guardar un día malo. Con dos corridas por semana, un día perdido se rescata.
- **La cobertura.** Cambia (entran cadenas), igual que advierte el CECN. El índice emparejado lo aísla, y `cobertura_<fecha>.json` lo documenta.
- **Lo que se baja.** Unos 320 MB por día nuevo, en la conexión del autor. Si la computadora queda apagada más de siete días seguidos, esos días se pierden.
- **Las releases son públicas.** La licencia CC BY 4.0 lo permite, citando la fuente en la descripción de cada release.
- **Sin verificar.** La cantidad de cadenas y sucursales (se sabrá con la primera corrida) y si Preciazo o el dataset de Kaggle guardan historia (no se usan, por decisión del autor).

## Verificación

- **Fase 0.**
  - `python scripts/prueba_sepa_captura.py`.
  - `python scripts/sepa_captura.py --salida CARPETA_TEMPORAL --solo domingo` en la computadora: un solo día, unos 320 MB que se borran al terminar. Esta descarga necesita la aprobación del autor.
  - La primera captura, desde la computadora del autor: mirar en su registro y en su cobertura las filas leídas y las que quedan de cada comercio, `provincias_sin_codigo`, las sucursales sin ubicar, el peso de cada día y el de la tabla por sucursal.
  - Que la release de la semana tenga sus días, y que la tarea programada deje su registro.
  - Comparar las medianas de un producto conocido (por ejemplo, Coca Cola de 3 litros en Jujuy) con lo que muestra preciosclaros.gob.ar.
- **Fases 2 y 3.** Lo de `.claude/rules/pruebas.md` para datos, para plantilla, CSS y JS, y para una página o herramienta nueva, más capturas en 390 y 1440 píxeles.
- **Fase 4.** Antes de publicar, la tabla de estimaciones contra el INDEC tiene que existir con al menos dos meses.
