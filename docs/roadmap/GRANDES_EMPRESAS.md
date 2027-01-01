# Las grandes empresas de cada provincia

Pedido del autor del 27 de diciembre de 2026 (`MICRODATOS_PROVINCIAS.md`). Eligió el mapa con nombres el 28 de diciembre y aprobó preparar esta primera parte ("Sí, preparala"). Ficha `f-grandes-empresas` en Sector privado y sección "Grandes empresas" en la página de cada provincia.

## Qué dice y qué no

Dice qué grandes empresas producen en cada provincia. No dice cuál vende más: ningún organismo publica las ventas de una empresa por provincia (lo que declara es secreto por la Ley 11.683, artículo 101). Por eso no hay puestos, y los nombres van en orden alfabético.

## La lista

`datos/manual/grandes_empresas.csv`, una fila por empresa y provincia, armada a mano. Una empresa entra si cumple las dos cosas:

1. Está en la lista de empresas grandes de ARCA (se usó la de septiembre de 2026, `GEM_ARCA` en `02_procesar.py`).
2. Tiene en la provincia un establecimiento que produce (fábrica, yacimiento, mina, campo, central o parque eléctrico, puerto), con una fuente pública (`fuente`) y una señal del año de la revisión de que sigue en marcha (`senal_fuente`, `senal_fecha`).

No entran bancos, comercios ni servicios. Nunca un CUIT de persona: el armado frena.

**El mapa** (`mapa` = 1): hasta tres por provincia, elegidas por Datina. El armado frena si no son tres pudiendo, si se repite un grupo, si una tuvo una parada o un cierre, o si hay fábricas y ninguna va. Se probaron tres reglas automáticas (alfabética, la que está en más provincias, la primera de su actividad) y daban un mapa peor que el que aprobó el autor: San Juan sin su mina, Chubut sin Pan American Energy.

**El grupo** (`grupo`): las empresas de un mismo dueño cuentan una vez. Mastellone es de Arcor y Danone por partes iguales y cuenta aparte.

**La marca amarilla** ("primera en"): en petróleo y gas la calcula `02_procesar.py` con lo que declaró cada empresa en la provincia en los últimos doce meses, la misma cuenta que la segunda parte. Hasta el 29 de diciembre de 2026 salía de la producción por área, que le asigna toda el área a una sola empresa y a una sola provincia: cargaba a Tierra del Fuego gas del mar nacional. En las demás va a mano con su fuente: Toyota (ADEFA) y Ledesma (IPAAT).

## Paradas, recortes y cierres

La misma regla para todas. Una empresa sale del mapa y figura aparte, con el hecho y su fuente, si en el año de la revisión y en esa provincia:

1. paró cuatro semanas o más por ventas, insumos o conflicto (no cuentan vacaciones ni mantenimiento),
2. redujo o suspendió al menos el 10% de su personal, o
3. cerró una de sus plantas y sigue con otra.

Hace falta la empresa, un organismo o un medio con la cifra: lo que dice solo el gremio no alcanza. Si cerró del todo, sale de la lista. En la ficha va el hecho con su fuente, nunca una etiqueta como "en crisis".

A diciembre de 2026 cumplen cuatro: Arcor en Buenos Aires (cierre de La Campagnola en Mar del Plata), General Motors en Santa Fe, Puma en La Rioja y BGH en Tierra del Fuego. Quedaron cerca, por falta de una cifra firme: Newsan y Mirgor en Tierra del Fuego, Stellantis en Córdoba, y Volkswagen, Ford, Quilmes y Loma Negra en Buenos Aires.

Quedaron afuera, por no encontrar una señal de 2026 (de ninguna se encontró el cierre): Bunge en Tancacha, Swift en Villa Gobernador Gálvez, Bagó en La Rioja, Louis Dreyfus en Quimilí, Lipsa en Roversi (vendió campos y no se sabe cuáles) y Molinos en Pilar (falta abrir su memoria 2025).

## Cómo se revisa (cada seis meses: la próxima, junio de 2027)

1. Bajar la lista de ARCA y cambiar `GEM_ARCA` y `GEM_REVISADO` en `02_procesar.py`. El armado frena mientras alguna fila tenga su señal de otro año.
2. Buscar una señal nueva de cada establecimiento y aplicar la regla de paradas. Varios diarios muestran la fecha de hoy en notas viejas: mirar la fecha de la nota.
3. Ya se sabe: Ilolay anunció que cierra El Trébol (Santa Fe) el 31 de marzo de 2027.
4. Un texto nuevo en la lista (actividad, lugar, hecho) necesita su inglés en `"valores"` de `scripts/en/textos.json`: el armado dice cuál falta.
5. Cambiar `armado` en `datos/manual/relaciones.json` y correr `python scripts/correr_02_con_fecha.py`, el armado y las pruebas.

## Segunda parte: quién lidera en cada provincia (29 de diciembre de 2026)

Pedido del autor: "Avanzá con la segunda parte: petróleo, gas, nafta, bancos y autos". Ficha `f-empresas-lideres`, debajo de la primera, y "Quién lidera, rubro por rubro" en la página de cada provincia. Es una ficha aparte: en la maqueta las grandes empresas eran un botón más, pero la lista se revisa a mano cada seis meses y esto se actualiza solo. Abre en Autos nuevos, que cubre las 24.

| Rubro | Fuente | Qué se cuenta | Período |
|---|---|---|---|
| Petróleo y gas | Secretaría de Energía, Capítulo IV por pozo (`se_produccion_provincia_empresa.csv`) | lo que declara la empresa que opera el área, sin el mar nacional | los doce meses de las fichas de Energía (`VENTANA`) |
| Nafta y gasoil | Secretaría de Energía, ventas por petrolera (`se_ventas_combustibles_empresas.csv`) | metros cúbicos vendidos al público | doce meses hasta el último completo |
| Bancos | Banco Central (`bcra_sucursales.csv`) | sucursales de bancos y compañías financieras | el último mes publicado |
| Autos nuevos | DNRPA (`dnrpa_marcas.csv`) | inscripciones iniciales, con camiones y acoplados, en la provincia del registro | doce meses |

Bloque `lid_` de `02_procesar.py`, tabla `empresas_lideres.csv`: las diez primeras de cada provincia y el resto como "Otras", así cada una suma 100.

**Controles que frenan el armado**: petróleo y gas suman lo mismo que la producción por empresa del sitio (hasta 0,5%), los vehículos de cada provincia coinciden con la serie oficial (hasta 2%), están las 24 y cada una suma 100.

**El último mes de nafta** es el más reciente en el que informaron todas las petroleras que venden al menos el 0,5% del país, con la mitad o más de su mes normal: las que se demoran harían crecer a las otras.

**Empresas que se cuentan juntas** (`LID_PETROLERA`), porque son la misma: CGC y CGC Energía (fusión aprobada en noviembre de 2024 y oficializada después en Mendoza), Petrolera Aconcagua Energía y Tango Energy (cambió de nombre) y Petrolera El Trébol, Kilwer y Phoenix (el mismo grupo). Sin sumarlas, la primera en petróleo de Río Negro era otra. Las ventas de áreas entre empresas distintas no se suman.

**Descargas**: unos 78 MB la primera vez. Los archivos grandes de Energía se piden por el final (`leer(..., ultimos=)`), y en `datos/crudo/` queda solo el resumen.
