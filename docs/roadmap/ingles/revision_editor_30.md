# Trigésima revisión del editor: Rutas comerciales (29 de diciembre de 2026)

Unos 600 textos: lo que escribe el programa (`scripts/en/herramientas/rutas.js`), los fijos de la página y los nombres de los datos (productos, categorías, servicios, puertos y países). El editor marcó 26 puntos, y en una segunda lectura de lo que cambió, uno más.

## De dónde salen los nombres

Ninguna lista de los subrubros en inglés del INDEC apareció: esos nombres son traducción nuestra, con las palabras de las fuentes que siguen.

- **Los cuatro grandes rubros** (Primary products, Manufactures of agricultural origin, Manufactures of industrial origin, Fuels and energy): la [presentación bilingüe del ICA](https://cancilleria.gob.ar/userfiles/ut/2026-06_presentacion_ica_datos_a_mayo_bilingue.pdf) del Ministerio de Relaciones Exteriores.
- **Los subrubros de lo exportado** ("Oilseeds and oleaginous fruits", "Residues and waste from the food industry"): traducción nuestra, con dos guías. Los títulos de los capítulos en los [informes en inglés del INDEC](https://www.indec.gob.ar/uploads/informesdeprensa/i_argent_02_265E3E313643.pdf) y la [lista de un documento del Estado argentino ante la SEC](https://www.sec.gov/Archives/edgar/data/914021/000090342316001278/ex99-d.htm) (2016).
- **Las categorías y los usos de lo importado**: la clasificación por grandes categorías económicas de las Naciones Unidas ([BEC, cuarta revisión](https://unstats.un.org/unsd/publication/SeriesM/SeriesM_53rev4e.pdf)), con nombres más cortos, como en el castellano ("Primary foods for industry"). El nombre corto es nuestro, y en los botones van "Supplies" y "Consumer", para que entren en una línea como en castellano.
- **Los servicios**: la clasificación ampliada de la balanza de pagos (EBOPS 2010) del [manual de las Naciones Unidas](https://unstats.un.org/unsd/classifications/Econ/Download/In%20Text/EBOPS2010_english.pdf), que sigue el sexto manual del FMI. El manual del FMI no se abrió. Los nombres cortos y los grupos ("Knowledge-based services") son nuestros.
- **Los países**: los que ya usaba el sitio. Los 28 que faltaban, con su nombre usual.
- **Los puertos de otros países**: con su nombre en inglés (Hamburg, Genoa, Jeddah, Algeciras). Los argentinos, los pasos y los departamentos quedan como son.

## Aplicadas

1. **Las salidas que no son un puerto** ("Ducto a Chile y Uruguay", "Línea a Brasil y Uruguay", "Por sus propios medios") quedaban en castellano en el corredor del gas. Van "Gas", "Power line" y "Under their own power". No dice "Gas pipeline" porque esa salida lleva también lo que va a Brasil y a Paraguay, y la tabla solo documenta gasoductos a Chile y Uruguay.
2. **La parte de un servicio**: "26% of service exports: travel" se leía como si los viajes fueran el 26% de los servicios. Ahora dice "26% of service exports under “travel (tourism)”".
3. **Lo que no tiene país**, en oraciones separadas y con el INDEC explicado la primera vez.
4. **La firmeza de cada salida y de cada entrada** está en la tabla que se descarga y no en "View table": "the downloadable table shows how solid the evidence is".
5. **"Sold to Argentina in 2025"** en la ficha de un país de origen, y no "Sold in 2025".
6. **Las palabras sueltas**: "Where the crops are harvested", "Routes for the other countries", "Close and show everything", "Departure airport", "Start the animation", "which are counted as other products", "not which way it went", "Semidurable", "INDEC groups imports by economic use or by economic category", y "Partido (department) in Buenos Aires Province".
7. **Los años y la cantidad de países** de dos textos van por patrón (`"comun_patrones"`), para que un año nuevo no frene el armado.

## Aplicadas con cambios

- **Las vías apagadas**: el editor propuso no decir nada con las tres vías apagadas. Además, con una sola apagada el inglés nombra solo las vías que tiene lo que se mira: lo importado no tiene avión.
- **"Remove the product"**: el inglés dice "Clear the selection", porque el mismo botón quita una categoría o un servicio.

## El inglés dice lo que muestran los datos, y el castellano no

- **Los 40 países con camino**: el castellano dice que son "los que más compran". En 2025 no es exacto: Bélgica (puesto 34), Angola (36), Sudáfrica (38) y Emiratos Árabes Unidos (40) no tienen camino, y Filipinas, Tailandia, Australia y Jordania, que compran menos, sí. El inglés dice "most of them among the largest buyers".
- **El puerto de cada país**: el castellano dice que es "el de más carga". La nota de `datos/manual/rutas_destinos.csv` dice que en Brasil, Arabia Saudita, Turquía, Italia, Ecuador y Australia el de más toneladas es otro, y que Argelia y Venezuela no tienen fuente. El inglés dice "in most cases".
- **Quién tiene camino en Importaciones**: el castellano dice que solo los países que ya tienen un puerto en la tabla. Paraguay y Bolivia no lo tienen y se dibujan por tierra. El inglés los exceptúa.
- **La parte del primer producto**: con un rubro elegido, el castellano dice "de lo exportado" y la cuenta es sobre lo elegido. El inglés dice "of the total".
- **La bajada** nombra "el puerto o el paso". El oro y otros productos salen por aeropuerto, y el inglés suma "airport".

## Para el autor

- **Los nombres de los subrubros** son traducción nuestra: si aparece la lista del INDEC en inglés, conviene cambiarlos.
- **"Knowledge-based services"** para "Conocimiento": en el panel de filtros del celular ocupa dos líneas. "Knowledge" entra en una, y se entiende menos.
- **El título y la descripción para Google** dicen en inglés más que en castellano: el castellano nombra solo las exportaciones, y la página muestra también importaciones y servicios.
- **Los errores del castellano** de esta página y de la lista de arriba: si se corrigen, hay que poner al día el inglés en el mismo cambio.
- **En `scripts/rutas.js`** se sumaron tres textos que en castellano dan lo mismo que antes: `salida`, `cortoGrupo` y las vías que tiene lo que se mira, en `soloVias`.

## Del castellano, sin tocar

Además de los cinco de arriba:

- **El corredor del gas** se lee en castellano "Ducto a Chile y Uruguay a Brasil" (US$ 380 millones en 2025) y "a Paraguay" (US$ 39 millones): el nombre de la salida no coincide con el destino.
- **"(solo )"** con las tres vías apagadas, y en Importaciones "solo por tierra y en avión" cuando no hay importaciones dibujadas en avión.
- **"resto de moa" y "resto de moi"**: el programa pasa la sigla a minúsculas dentro de una oración.
- **"Quitar el producto"** dice lo mismo en Importaciones y en Servicios, donde se elige una categoría o un servicio.
- **"Exportaciones e Importaciones Simplificadas"** aparece como un país en la tabla de destinos (código XP del INDEC).
- **Los controles del mapa** que escribe MapLibre: el botón de los créditos tiene su nombre accesible en inglés ("Toggle attribution") también en la página castellana.
- **"Listadas una por una en la tabla de salidas"**: los archivos que se descargan traen la firmeza de cada salida y no sus fuentes.
- **El mapa en el celular, de día**: al elegir un país y acercarse, la tierra desaparece en parte o entera y queda el color del mar. Pasa en las dos ediciones y en el sitio publicado (visto el 29 de diciembre de 2026 en https://datina.com.ar/rutas?flujo=ser, a 390 píxeles, con Estados Unidos elegido). En las capturas de noche y de 1440 píxeles no se vio. No se buscó la causa.
