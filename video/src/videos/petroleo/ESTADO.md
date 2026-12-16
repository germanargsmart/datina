# ¿Es la Argentina un país petrolero?

Video vertical con voz, de alrededor de un minuto (`Petroleo` en el Studio, carpeta "Otros-datos"; la maqueta sin voz es
`MaquetaPetroleo`). Pedido del autor del 13 de diciembre de 2026: "videos de otros datos: petróleo, discapacidad, etc".
Sobre el primer texto (solo las provincias) pidió empezar preguntando si la Argentina es un país petrolero, cuánto pesa
en el mundo y cómo cambió en los últimos seis años con Vaca Muerta. Aprobó el texto nuevo ("Grabala así").

## Cómo está hecho

- **La voz:** `node scripts/guion-voz-petroleo.mjs` escribe el texto con `src/datos/petroleo.json` (lo arma
  `scripts/preparar-petroleo.mjs` desde el sitio: la producción mensual, la serie por formación y el puesto de la EIA) y
  frena si una frase deja de ser cierta: menos del 1% del mundo, que todo el aumento vino de Vaca Muerta y el resto bajó,
  el mes más alto, 7 de cada 10 en Neuquén, su puesto como país, el puesto de hace diez años, las veces y que las demás
  bajaron. Lo lee Claudio Antoci a 1,12 (56,4 s, sin pausas para acortar). Lo que se lee está en
  `guiones/petroleo-voz.md`.
- **Tres partes** (`Escena.tsx`, que usan la maqueta y el video):
  1. "¿Es la Argentina un país petrolero?": cien cuadrados, cada uno el 1% del petróleo del mundo, que entran con la
     pregunta, el puesto 21 y el cuadrado de la Argentina que se llena hasta su parte. Después, una barra por año de
     2019 a 2025, Vaca Muerta y el resto, y el mes más alto.
  2. "¿De qué provincias sale el petróleo?" (corte): el mapa gris con degradé, Neuquén con su parte del país y, en foco,
     su puesto si fuera un país.
  3. "¿Qué provincias producen más que hace diez años?" (corte): las cinco que más producían, cada una con la barra de
     hace diez años y la del último año. Neuquén, marcada como tercera, con sus veces.
- **Cada momento en su palabra:** `Petroleo.tsx`, con `src/videos/otros-datos/voz.tsx` (lo mismo que pensiones).
  Créditos para la publicación: `guiones/petroleo-descripcion.md`.

- **Efectos:** con el nivel provisorio de NatalidadCompleto (`NIVEL_EFECTOS`, 2,5, a elegir por el autor) y la tecla en
  cada palabra de los títulos.
- **Pendiente del autor:** si queda con este formato o se rehace con uno propio (`BITACORA.md`, "Otros datos", punto 6).

## Controles del 13 de diciembre de 2026

- Hojas de contacto con y sin guías: todo dentro de la zona segura, salvo el borde derecho de la referencia del mapa,
  igual que en NatalidadProvincias.
- Cada rótulo entero al menos 1,2 s antes de su corte: el cuadrado de la Argentina se llena con "menos del 1%" y las
  barras de las demás crecen con "lo de entonces", para quedar enteras antes del cierre.
- Video: `out/otros-datos/petroleo-master.mp4` (−14 LUFS).
