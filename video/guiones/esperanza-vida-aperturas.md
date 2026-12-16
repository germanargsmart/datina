# Las dos aperturas del reel de la esperanza de vida (27 de diciembre de 2026)

Sin aprobar. Es la primera prueba con reels de prueba de Instagram (informe v13). El autor pidió "Prepare both openings".

**Lo único que cambia:** el texto de la primera escena, de 0 a 4,7 s. La voz (la tercera toma, 46 s), el mundo y todo lo que sigue son iguales. Los dos textos están enteros desde el cuadro 0, sin entrada.

| | A. La frase | B. La cifra |
|---|---|---|
| En grande | cuántos años vivís | más de 7 años |
| Arriba | El lugar donde nacés puede definir | El lugar donde nacés puede definir cuántos años vivís. La diferencia llega a |
| Fuente en esa escena | no | sí, porque muestra una cifra |

**Qué se quiere saber:** si la cifra a la vista desde el comienzo hace que siga mirando más gente que la frase sola.

**La excepción que tiene que aprobar el autor:** en B la pantalla dice "más de 7 años" al comienzo y la voz llega a esa cifra a los 9,3 s. Va contra "la voz dice lo que se ve" (20/12/2026). `ATENCION.md`, punto 6, recomienda probarlo.

**Lo que falta:** la imagen del reel está sin elegir. El pastizal es provisorio. Cuando se elija, el mundo se cambia en un solo lugar (`mundo`, en `src/videos/esperanza-vida/aperturas/index.tsx`), se anima el reel y se exportan los dos.

**Cómo se arma:** `node scripts/aperturas-esperanza.mjs`, a `out/esperanza-vida/aperturas/`.
