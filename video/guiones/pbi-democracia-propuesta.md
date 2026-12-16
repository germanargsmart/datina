# Propuesta: el PBI por persona desde la vuelta de la democracia

16 de diciembre de 2026. Pedido del autor: "como con el guion de inflación, pensá un video de evolución del PBI en la Argentina y en la región, y tratar de exponer datos de si somos un país más pobre desde 1983".

Es el paso 1 del método (`RECORRIDO.md`, punto 7): premisas para elegir y un borrador de la recomendada.

**Decidido el mismo día:** la premisa A, el FMI (con Maddison de control), Sudamérica entera y el título "¿Es la Argentina un país más pobre que cuando volvió la democracia?". Con Sudamérica, la Argentina iba segunda en 1983, detrás de Venezuela, y no primera, como entre los vecinos. El borrador de abajo quedó viejo: el guion vigente es `pbi-democracia-voz.md`, que escribe `scripts/guion-voz-pbi-democracia.mjs`.

## Qué dicen los datos

**Medida:** PBI por persona a precios constantes, lo que produce el país en un año dividido por sus habitantes. No mide pobreza: no hay una serie de pobreza comparable desde 1983. La voz nombra la medida y no da un veredicto sobre la pobreza.

**Dos fuentes, guardadas en `datos/pbi/`** (`bajado.json` tiene el origen y la fecha):

- **Maddison Project Database 2023:** la del sitio (artículo `a-paises-ricos`, excepción declarada para comparar países). Está en dólares de 2011 y llega a 2022.
- **FMI, World Economic Outlook de octubre de 2026:** llega a 2025. El DataMapper no publica el PBI por persona a precios constantes. Se arma con el crecimiento real (`NGDP_RPCH`) y la población (`LP`). Para comparar el nivel de los países en un mismo año, `PPPPC`.

**Lo que vale con las dos fuentes** (solo esto entra en la voz):

| Dato | Maddison (1983 a 2022) | FMI (1983 a 2025) |
|---|---|---|
| La Argentina produce más por persona que en 1983 | ×1,55 | ×1,35 |
| Años con caída del PBI por persona desde 1984 | 16 de 39 (41%) | 18 de 42 (43%) |
| Chile, años con caída | 5 (un tercio de los argentinos) | 6 (un tercio) |
| En 1983, la Argentina era la primera entre sus vecinos (Chile, Bolivia, Paraguay, Brasil, Uruguay) | sí | sí |
| Hoy, Chile y Uruguay están adelante | sí (2022) | sí (2025) |
| El nivel de hoy es casi el de 2007 | 2022: 2% más que 2007 | 2025: 1,5% menos que 2007 |
| El máximo fue en 2011 y hoy está por debajo | 8,6% menos (2022) | 9,7% menos (2025) |

**Lo que cambia según la fuente** (va solo en pantalla, con la fuente elegida, o no va):

- **Cuánto creció la Argentina:** un tercio o la mitad. Las dos fuentes se separan un poco cada año. No se comprobó por qué. Entre 2004 y 2007, Maddison da de 0,3 a 0,6 puntos más de crecimiento por año que el FMI.
- **Cuánto se multiplicaron los vecinos:** Chile, ×3 (Maddison) o ×3,6 (FMI). Uruguay, ×2,3 o ×2,4.
- **1983 es un piso:** la crisis de la deuda de 1982 y 1983 golpeó fuerte en Chile y Uruguay, y eso agranda sus multiplicadores. Desde 1980, Uruguay da ×1,9 (Maddison) o ×2,1 (FMI). Si los multiplicadores van en pantalla, va también esa nota.
- **Cuándo nos pasaron:** con Maddison, Chile pasa a la Argentina en los años 90 y Uruguay en 2016 (antes, solo en 1990). Con el FMI (`PPPPC`), Chile en 2014 y Uruguay en 2019. La voz no dice el año.
- **Brasil:** ×2 (Maddison) o ×1,55 (FMI) de 1983 a 2022. Sigue abajo de la Argentina en las dos.
- **Quién va primero hoy:** Chile según Maddison (2022) y Uruguay según el FMI (2025). La voz no lo dice.
- **México** crece menos que la Argentina según el FMI y más según Maddison. **Venezuela** cayó a menos de la mitad, pero sus cifras recientes son estimaciones. Ninguno es vecino: quedan afuera de la voz.

**Sin contradecir al sitio:** `a-paises-ricos` dice que la Argentina está en el puesto 6 de América Latina y el Caribe (Maddison, 2022). El video habla de "nuestros vecinos", no de la región entera: Guyana, con el petróleo, puede quedar arriba en el FMI de 2025.

## Tres premisas (Y, Pero, Entonces)

**A. "Más que en 1983, pero nos pasaron" (la recomendada)**
- Y: por persona, la Argentina produce más que cuando volvió la democracia.
- Pero: en 4 de cada 10 años esa cifra retrocedió, y los vecinos que estaban atrás quedaron adelante.
- Entonces: por persona, el país genera casi lo mismo que en 2007.
- Cifra que manda: **4 de cada 10 años**. De apoyo: Chile, tres veces menos, Chile más que duplicó lo suyo, y 2007.

**B. "El país de las caídas"**
- Y: en 1983 la Argentina era la primera entre sus vecinos.
- Pero: retrocedió en 4 de cada 10 años, y en cuatro de ellos perdió más de 7% en un solo año (1985, 1989, 2002 y 2020).
- Entonces: hoy está tercera, detrás de Chile y Uruguay.
- Sostiene peor el título: contesta "¿cuánto cayó?", no "¿somos más pobres?".

**C. "La cima de 2011"**
- Y: después de 2002, el PBI por persona tuvo el crecimiento más largo de la democracia y en 2011 llegó al máximo.
- Pero: desde entonces retrocedió en 8 de 14 años (FMI. Con Maddison, 6 de 11, hasta 2022).
- Entonces: hoy está cerca de 10% por debajo de esa cima.
- Riesgo: el tramo coincide con gobiernos que se pueden nombrar, y el video se lee como un juicio político aunque solo describa.

## Borrador de la A

Título: **¿Es la Argentina un país más pobre que cuando volvió la democracia?** (sin años ni cifras). La respuesta, "no", abre la segunda frase: suena cerca de los 4 s. Unas 112 palabras: unos 39 s de voz, y cerca de 45 s con las pausas. `variedad.mjs` no marca ningún problema, con "producir" como tema.

| # | Parte | Voz | Qué se ve | Pausa |
|---|---|---|---|---|
| 1 | Gancho | ¿Es la Argentina un país más pobre que cuando volvió la democracia? | La pregunta sobre una foto de archivo del 10/12/1983 (libre, sin elegir) | 0,3 s |
| 2 | Gancho | No, si lo medimos por lo que produce cada habitante. | "PBI por persona" se escribe, con su definición en una línea | 0,3 s |
| 3 | Prueba | Hoy esa cifra supera a la de 1983. | Dos puntos, 1983 y el último año, con el aumento de la fuente elegida y su nombre abajo | 0,5 s |
| 4 | Las caídas | Pero el camino no fue en línea recta. | Entre los dos puntos se dibuja la línea real, con sus pozos | 0,3 s |
| 5 | Las caídas | En 4 de cada 10 años, lo producido por persona retrocedió. | Una grilla de un cuadrito por año desde 1984: se pintan los años con caída, y los cuatro peores llevan su año (1985, 1989, 2002 y 2020) | 0,8 s |
| 6 | Las caídas | A Chile le pasó tres veces menos. | Debajo, la grilla de Chile, con sus pocos cuadritos pintados | 0,5 s |
| 7 | Los vecinos | Al volver la democracia, íbamos primeros entre nuestros vecinos. | El mapa con los cinco vecinos y un podio de 1983: la Argentina arriba | 0,3 s |
| 8 | Los vecinos | Hoy, Uruguay y Chile quedaron adelante. | El podio se reordena. Brasil, Paraguay y Bolivia siguen abajo | 0,5 s |
| 9 | Los vecinos | Del otro lado de la cordillera, lo producido se duplicó con creces. | Sobre Chile, lo que se multiplicó desde 1983, con la nota de la crisis de 1982 | 0,8 s |
| 10 | Entonces | Entonces, por persona, el país genera casi lo mismo que en 2007. | La línea: una regla horizontal une el último año con 2007, y entre los dos queda marcado el tramo | 0,8 s |
| 11 | Cierre | ¿Por qué creés que dos vecinos nos pasaron? | La pregunta para los comentarios, con el Himno que entra | 0,3 s |
| 12 | Cierre | Te leemos en los comentarios. | Se escribe debajo de la pregunta | 0,3 s |
| 13 | Cierre | Más datos, en Datina. | Datina y el sol | |

**Las tres pruebas del método:**
1. **Un dato nuevo en cada frase:** sí, del 2 al 9.
2. **El "pero" es un giro:** después de "más que en 1983" vienen las caídas y los vecinos que nos pasaron.
3. **El "Entonces" trae una consecuencia:** "lo mismo que en 2007" no se dijo antes.

**Cifras en la voz:** 1983, 4 de cada 10, tres veces menos, "se duplicó con creces" y 2007. "Se duplicó con creces" vale también desde 1980 (Chile ×2,5 con Maddison y ×3 con el FMI). "Uruguay duplicó" no valdría desde 1980: Maddison da ×1,9. Los multiplicadores, los peores años y las fuentes van en pantalla.

## Para decidir

1. **Premisa:** A, B o C.
2. **Fuente, y una excepción a declarar:** "4 de cada 10" y "lo mismo que en 2007" son cifras de la Argentina sola, y no salen del INDEC (el sitio tiene solo el PBI a precios corrientes y el EMAE). Como San Luis en inflación, hace falta tu decisión. El FMI (llega a 2025, "el dato más reciente", es la misma que usa la región en el video de inflación) o Maddison (la del sitio, llega a 2022). Recomiendo el FMI para el video, con Maddison solo para controlar. El programa frenaría si una frase deja de valer con alguna de las dos.
3. **La región:** los cinco vecinos (recomendado) o sumar México, con la nota de que las fuentes no coinciden.
4. **El título:** "¿Es la Argentina un país más pobre que cuando volvió la democracia?" (recomendado, sobre el país, como el petróleo), "¿Somos más pobres que cuando volvió la democracia?" (más corto) o "¿Cuánto creció la Argentina desde la vuelta de la democracia?" (más neutro, con menos gancho).

Cuando el autor elija, siguen `scripts/preparar-pbi.mjs` (de `datos/pbi/` a `src/datos/pbi.json`), `scripts/guion-voz-pbi-democracia.mjs`, con los controles de cada frase en las dos fuentes, y la voz, solo con su sí.
