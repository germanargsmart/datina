# Presión tributaria provincial

Pedido del autor de diciembre de 2026 ("un plan de presión fiscal de cada provincia en la argentina"), con estas decisiones suyas:
estimar el producto con la CEPAL, contar los impuestos provinciales (ingresos brutos y el total) y dejar un apartado para los municipios,
hacerlo como una ficha de Gobierno, llegar hasta octubre de 2026 ("por las dudas, si es posible"), la vista de los últimos 12 meses con sus
aclaraciones, pasar a precios corrientes rama por rama ("Sí, por rama") y encabezar con 2025 sin La Pampa.

La primera versión se hizo en la computadora del autor y no llegó a subirse. El 23 de diciembre de 2026 el autor pidió rehacerla en la nube con
la planilla de la CEPAL que había conseguido ("rehacelo acá con este archivo"). Da las mismas cifras que la primera versión, salvo los últimos
12 meses (5,1% contra 4,9%), que ahora usan el PIB trimestral del INDEC hasta septiembre de 2026.

## La ficha

`f-presion-tributaria` en Gobierno, después de `f-impuestos-provinciales`: "¿Cuánto pesan los impuestos de cada provincia?". Cuatro vistas:

- **Todos los impuestos**: recursos tributarios de origen provincial en % del producto bruto geográfico, por provincia, el último año.
- **Ingresos brutos**: lo mismo, solo ese impuesto.
- **Desde 2004**: la serie del país (la suma de las provincias con dato) y la de la provincia elegida.
- **Últimos 12 meses**: la recaudación mensual hasta el último mes que informaron las 24, sobre el PIB de los últimos cuatro trimestres.

No entra en el perfil de cada provincia ni en Ordenar las 24: el puesto de cada provincia depende de una estimación del producto, y no es firme.

## Cómo se calcula (02_procesar.py, bloque "presión tributaria provincial")

1. **Recaudación**: la serie anual de la DNAP (`dnap_recaudacion_provincial.csv`, ya la usaba `f-impuestos-provinciales`) y, para los 12
   meses, las planillas mensuales del año en curso y del anterior (`dnap_recaudacion_mensual.csv`, nuevo en 01).
2. **Producto a precios de 2004**: la desagregación provincial del valor agregado bruto de la CEPAL, 52 ramas y 24 jurisdicciones más lo no
   distribuido, de 2004 a 2025 (`datos/manual/cepal_vab_provincias.csv`, que arma `scripts/cepal_vab.py` desde la planilla
   `Jurisdiccion_52sectores.xlsx`, "Actualización preliminar 2025"). Por cada rama, la suma de las provincias da exacto el valor agregado del
   INDEC a precios de 2004: 02 lo controla.
3. **A precios corrientes, rama por rama**: el precio implícito de cada rama del INDEC (cuadros 3 y 4 de `sh_VBP_VAB_MM_AA.xls`,
   `indec_vab_ramas.csv`, nuevo en 01). Qué ramas del INDEC le dan el precio a cada rama de la CEPAL: `datos/manual/cepal_ramas.csv` (todas por
   nombre, salvo la A1, que suma las cinco ramas agropecuarias del INDEC). La suma de las provincias da el valor agregado corriente del INDEC.
4. **A precios de mercado**: la relación entre el PIB y el valor agregado del país de cada año (`pib_corriente.csv`). Los impuestos sobre los
   productos no se publican por provincia: se reparten como el valor agregado. Así la presión se compara con la recaudación nacional en % del PIB.
5. **Últimos 12 meses**: el PIB de los últimos cuatro trimestres del INDEC (vienen anualizados: se promedian), repartido entre las provincias
   como en el último año de la CEPAL.

Cifras del 23 de diciembre de 2026: 5% en 2025 (23 jurisdicciones, sin La Pampa), de 2,1% en Santiago del Estero a 9,6% en Misiones.
Ingresos brutos solo, 3,9%. En 2004, 3,7%, y el máximo, 5,5% en 2017. Los 12 meses de noviembre de 2025 a octubre de 2026, 5,1%, las 24.

## Lo que hay que saber

- **La Pampa** no tiene 2025 completo en la serie anual de la DNAP ("//"). Las planillas mensuales sí traen sus 12 meses de 2025: si la
  serie anual no se pone al día, se podría completar con la mensual. Por ahora queda sin dato, como en `f-impuestos-provinciales`.
- **Los datos de la CEPAL de 2025 son preliminares**, y los de 2024, provisorios: la nota lo dice.
- **Misiones y Río Negro** quedan altos. Una investigación de la sesión anterior encontró causas parciales para Río Negro (en 2025 terminó un
  descuento de ingresos brutos a las pymes, y el oleoducto VMOS) y ninguna confirmada para Misiones (su pago a cuenta sobre lo que entra a la
  provincia es una causa probable). No se verificó: la ficha solo describe.
- **Municipios**: no están. Donde un impuesto lo cobran los municipios (el automotor en algunas provincias), la provincia recauda menos sin que
  se pague menos: la nota lo dice.
- **Condiciones de la CEPAL**: las del sitio de la CEPAL permiten copiar para uso personal y sin fines comerciales, y para reproducir sus
  publicaciones piden autorización a publicaciones.cepal@un.org. La licencia de Datina deja reutilizar todo, también con fines comerciales. Por
  eso las tablas publicadas (`presion_tributaria` y `presion_tributaria_serie`) llevan la recaudación y el porcentaje, pero no el producto de
  cada provincia, y `datos/manual/cepal_vab_provincias.csv` queda en el repositorio. **Decisión del autor del
  1 de enero de 2027: publicarla citando a la CEPAL**, así como está: el porcentaje sí, el producto de cada provincia no.

## Lo que sigue

- La tabla de alícuotas de ingresos brutos por provincia: buscar primero una de la Comisión Arbitral, y si no, transcribir de las leyes impositivas.
- El apartado de los municipios, si la DNAP publica la recaudación municipal por provincia.
- Cada edición nueva de la CEPAL: `python scripts/cepal_vab.py RUTA/Jurisdiccion_52sectores.xlsx`, `correr_02_con_fecha.py` y cambiar
  `armado` de `ds:manual/cepal_vab_provincias.csv` en `datos/manual/relaciones.json`. Si la CEPAL llega a un año que la DNAP no tiene, o al
  revés, 02 frena y hay que decidir qué año va en la ficha.
