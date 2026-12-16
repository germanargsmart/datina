# El laberinto de los impuestos: auditoría y propuesta

29 de diciembre de 2026. Sale del guion del autor "El Pacman impositivo". Sin aprobar, sin voz y sin animar. Todo lo de Pac-Man: `video/estilo/fuentes/pacman-relevamiento.md`.

**La versión vigente es `impuestos-dias-propuesta.md`** (el autor pidió más colores y contar días). Acá quedan la auditoría y la primera propuesta.

## Auditoría del guion original

Fuente leída entera: IARAF, informe del 1 de julio de 2026 (https://iaraf.org/index.php/informes-economicos/area-fiscal/735-informe-economico-2026-07-01) y su Vademécum del 14 de junio (https://iaraf.org/index.php/informes-economicos/carga-tributaria-provincial-y-municipal/730-informe-economico-2026-06-14). El IARAF es un centro de estudios privado, no un organismo oficial.

| Lo que dice el guion | Veredicto | Por qué |
|---|---|---|
| "47% a 50% del ingreso total" | Correcto, con su base | Son cuatro familias tipo: 49,2%, 47,2%, 47,7% y 49,9%. El "ingreso total" es el sueldo bruto más las contribuciones del empleador, no lo que se cobra |
| "Casi treinta minutos de cada hora" | Correcto | De 28:18 a 29:55 según el caso |
| "Se van directo a pagar impuestos" | Impreciso | Dos de cada tres pesos son aportes y contribuciones a la seguridad social, y casi 16 de cada 100 están adentro de los precios |
| "172 a 182 días" y "hasta fines de junio" | Casi | Los días van de 172 a 182, pero las fechas van del 21 de junio al 1 de julio |
| "150 tributos" | Correcto, y confunde | Son 150 tipos en todo el país (40 nacionales, 28 provinciales y 82 municipales). Ninguna persona paga los 150 |
| "De cada 100 pesos, 23 al Tesoro, 28 a la ANSES y 49 a provincias y municipios" | **Error de fondo** | Ese reparto es de toda la recaudación del país, con lo que pagan empresas y exportadores. El de este trabajador, según el mismo informe, es 38,0 para la Nación, 7,3 para las provincias y 3,8 para los municipios |
| "49, provincias 35 y municipios 13" | No suma | 35 más 13 da 48. Con decimales, 35,3 y 13,3 |
| "Tres ventanillas" | No coincide | El guion nombra cuatro destinos |
| "10 tributos juntan el 94%" y "26,6% del PBI" | Correctos | Son del Vademécum. El informe de julio dice 26,7% |

Contra las reglas de los videos: hay una segunda pregunta en el medio, falta el "Entonces", falta el cierre fijo y el copy lleva notas de método.

## Voz

¿Cuánto de tu trabajo en blanco se va en impuestos y aportes?
Imaginá que tu empleador gasta 100 pesos en vos, entre el sueldo bruto y lo que paga aparte.
Son los 100 puntos de este laberinto.
Primero se van 33, antes de que cobres.
Son aportes y contribuciones, sobre todo para jubilaciones y salud.
Después, al gastar, dejás otros 16.
Esos casi no los ves: están adentro de los precios.
Con esa plata se sostienen, entre otras cosas, escuelas, hospitales y jubilaciones.
La Nación, la ANSES, el PAMI y las obras sociales reciben 38.
Las provincias, 7, y los municipios, 4.
Entonces: de cada 100 pesos, 49 se van en tributos y 51 son para vos.
Es una estimación para un sueldo bruto de dos millones.
¿Dónde notás más lo que pagás: Nación, provincia o municipio?
Te leemos.
Estos y otros datos, encontralos en la página de datina.com.ar.

**Grupo de chat:** "Miren esto, de 100 que cuesta nuestro sueldo nos quedan 51" (docente, a la sala de profes). Pasa: los cuatro lo mandarían. A vigilar: dos de esos mensajes ya son una queja.

## En pantalla

- Desde el segundo 2: "Fuente: IARAF, julio de 2026. Estimación. Familia tipo con un sueldo bruto de $2.058.400".
- Con los 100 puntos, en plata: "100 puntos = $2.551.155", que es el sueldo bruto más las contribuciones por mes, con aguinaldo. Dos lectores pidieron verlo en pesos.
- Con el 33: "Aportes 14, contribuciones del empleador 19".
- Con el 16: "IVA, Ingresos Brutos, tasas y otros. Incluye menos de un punto de impuestos sobre la vivienda".
- Con el 38: "Incluye obras sociales, que no son del Estado".
- Con el 51: "Lo que podés comprar, sin impuestos".
- Nota del final: "Supone que todos los impuestos se trasladan a los precios y que la familia gasta todo lo que cobra".

## Imagen

Cuadros fijos: `video/out/impuestos-laberinto/` (los arma `node scripts/cuadros-de.mjs impuestos-laberinto`).

- El laberinto tiene un solo camino que pasa una vez por cada uno de los 100 puntos. Lo que come el comilón es el dato: 33, después 16, y quedan 51.
- **Quién es el comilón, a decidir por el autor.** En los cuadros son los tributos, como en su guion, sin escribir Estado, gobierno ni partido. Los lectores sintieron un poco de queja, y la imagen de algo que se come tu plata suma. La versión más neutra: el comilón es el recorrido de los 100 pesos, y va dejando cada peso en su destino.
- Al final, los 49 se reparten en tres corrales con el mismo tamaño de moneda: 38, 7 y 4.
- Dos versiones de portada: comilón moneda (propio) y círculo amarillo (más cerca del juego y con más riesgo de derechos).

## Copy

¿Cuánto de tu trabajo en blanco se va en impuestos y aportes?

De cada 100 pesos que le costás a tu empleador, 33 se van antes de que cobres y 16 más cuando gastás. Es una estimación para una familia tipo con un sueldo bruto de dos millones, en 2026.

¿Dónde notás más lo que pagás: Nación, provincia o municipio? Te leemos.

## Qué encontraron las revisiones

- **Economista (tres vueltas):** "con un sueldo de dos millones, casi la mitad son tributos" usaba mal la base, porque los 49 son sobre el costo total. Las obras sociales no son del Estado. Corregidos. En la última vuelta no quedaron errores.
- **Cuatro lectores sin contexto:** los dos primeros no entendieron "100 puntos" y pidieron ver pesos. La tercera dijo que "38, 7 y 4" llegan cuando ya escuchó muchos números: si hay que acortar, ese bloque queda solo en imagen. La cuarta se trabó con "cargas", y se cambió la segunda frase. Es lo único que nadie volvió a leer.
- **Tono:** los cuatro sintieron un poco de queja contra los impuestos, sobre todo por el comilón. La frase de escuelas y jubilaciones subió a la mitad.

## Otras dos formas de contarlo

- **La hora de trabajo:** "¿Cuántos minutos de cada hora trabajás para pagar impuestos y aportes?" Un laberinto de 60 puntos y el comilón se come 29 y medio. Es el gancho original del autor. Tiene menos números y pierde el reparto.
- **Todo el país:** "¿Quién se queda con los impuestos que se pagan en la Argentina?" Ahí sí van los 28,3 de la ANSES, 23,1 del Tesoro, 35,3 de las provincias y 13,3 de los municipios. No se puede mezclar con el sueldo.

## Pendiente

- El cierre dice "Estos y otros datos, encontralos en la página", y el sitio todavía no tiene esta cuenta.
- No se comprobó si PAC-MAN está registrada en la Argentina: se consulta a mano en https://portaltramites.inpi.gob.ar/marcasconsultas/busqueda
