# Reel del peso del voto (VotoReel)

Armado el 18 de diciembre de 2026, después de que el autor eligiera el guion ("Seguimos con este"). Contesta "¿Un voto vale lo mismo en toda la Argentina?".

## Cuarta versión, con afiches (20 y 21 de diciembre de 2026)

El autor: "que mejoremos un poco todo con /animate y lo que venimos trabajando con la calidad y profesionalismo y la skill canvas-design". Composición `VotoAfichesReel`, en `ReelVotoAfiches.tsx` y `papeles.tsx`. Misma voz y mismo guion, sin grabar nada. La dirección visual está en `DIRECCION.md`. El video para mirar es `out/voto-reel/voto-afiches-master.mp4` (40 s, −13,9 LUFS). **Aprobado el 21 de diciembre de 2026** ("aprobada") y programado en Buffer para ese día a las 21, en Instagram (6b295f2b2afdec9490b947d7) y en X (6b295f2c4dfb42af070f764c, un hilo de dos), sin créditos. `VotoReel` (abajo) es la versión anterior.

- **Materiales:** la urna es una foto (ver abajo) y los sobres entran por la ranura. La gente está cortada en papel, con distintos peinados. Los bordes entre colores son papel rasgado. Todo lo demás, con las texturas de `public/texturas/`.
- **Letras:** las de los afiches de comercio exterior (Saira, Piazzolla y Chivo Mono), que en `BITACORA.md` figuraban como excepción de esos dos reels.
- **Lo que dice la pantalla es lo que dice la voz** (regla del 20/12/2026). Salieron "Cada provincia elige al menos 5 diputados nacionales" y el "?" de Tierra del Fuego. Quedan, en letra chica y sin voz, los 183 mil habitantes, la unidad de cada cifra y "Para presidente, cada voto cuenta igual". En el cierre, dos sobres dicen "La dejo" y "La cambio".
- **Los movimientos:** la cámara entra por la ranura de la urna, la cuenta de Tierra del Fuego arranca durante el silencio de la voz y se frena en 37, los sobres salen de abajo del papel azul y el cartel "Diputado" pasa de uno a cinco.
- **La urna de verdad (21/12/2026):** el autor pidió bajar "Urna elecciones generales Argentina 2019 Gonnet" (Wikimedia Commons, CC0), registrada como `urna-2019` en `licencias.ts`. La recorta `scripts/preparar-urna-voto.py`. La foto está sacada casi a la altura de la tapa y la ranura no se ve: el programa inclina las caras, arma la tapa con el cartón de la misma foto y borra el número de mesa y la localidad, donde el video imprime el mapa del país. No queda nadie de los que salen en la foto. La versión con la urna armada por código está en `out/voto-reel/urna-armada/` (el video y los dos archivos), que no se sube.
- **Exportar:** `node scripts/exportar-voto.mjs` (arma con `entrada.tsx`, este reel solo, así no lo frena otro video a medio hacer) y después `node scripts/masterizar.mjs out/voto-reel/voto-afiches.mp4`.

## Voz grabada (18/12/2026)

Con el sí del autor ("Grabá la voz") se grabó una toma con "Datina - voz grave", velocidad 1,12, y las pausas del guion: 35,8 s de voz y 40 s de reel. Whisper transcribió lo mismo que dice el guion. El sobre fueguino cae ahora con "Entonces", porque la pantalla quedaba vacía casi dos segundos mientras la voz dice "para elegir diputados". El video para mirar es `out/voto-reel/voto-reel-con-voz-master.mp4`, con el sonido a −14 LUFS.

## Tercera versión (18/12/2026)

El autor no entendió el paso de la conclusión a "cada provincia tiene al menos 5 diputados" y pidió mejorar el guion ahí. Faltaba decir cuántos le tocarían sin ese mínimo. Ahora la razón va en dos pasos:

- **"¿Por qué? Por su población, a Tierra del Fuego le tocaría un solo diputado."** Una sola banca sobre sus 183 figuras juntas.
- **"Pero tiene 5, el mínimo que la ley les da a todas las provincias."** Caen otras cuatro bancas y la misma gente se separa en cinco grupos.

La conclusión dice "para elegir diputados" también en la voz, y la pregunta del cierre pasó a "¿Vos dejarías esa regla o la cambiarías?". Un lector a ciegas leyó la versión anterior a estos últimos retoques, entendió la razón y pidió los dos: aclarar para qué elección vale y no decir "ese mínimo" antes de nombrarlo. "Le tocaría un solo diputado" es una cuenta propia, explicada en el guion.

## Segunda versión (18/12/2026)

El autor vio la primera y pidió tres cambios: sacar la balanza ("parece más de la justicia que de algo electoral"), que aparezca la silueta de la provincia "que se llena de los cosos naranjas" y fondos de color, "no siempre blanco".

- **Portada (azul):** una urna con el mapa de la Argentina recibe sobres, cada uno con la silueta de una provincia.
- **Buenos Aires (celeste):** la silueta se llena con 249 figuras, una cada mil habitantes por diputado.
- **Tierra del Fuego (amarillo):** entra desde abajo, con el "?" y después con 37 figuras. Buenos Aires sigue a la vista.
- **La respuesta:** un sobre fueguino y seis bonaerenses apilados. El ancho es el mismo, así que el alto es el peso (6,8 a 1, la división de las dos cifras anteriores). La línea punteada marca dónde llegan los seis.
- **La razón (amarillo):** ver la tercera versión. Abajo, "Para presidente, cada voto cuenta igual".
- **Cierre (celeste):** "¿Vos dejarías esa regla o la cambiarías?", el pedido de comentarios y el sol con el Himno.

Cada provincia conserva su color: celeste, Buenos Aires, y amarillo, Tierra del Fuego.

## Cómo están hechas las siluetas

`siluetas.ts`, con las formas de `src/datos/provincias.json` (las del mapa del sitio). Las figuras miden lo mismo en las dos provincias y cada silueta se agranda hasta que entran justo las suyas: el tamaño compara habitantes por diputado, no territorio. La de Tierra del Fuego lleva la Isla Grande, la de los Estados y las Malvinas, con su nombre. La gente va en la Isla Grande. No se dibujan el Sector Antártico ni las islas más lejanas, que a esa escala no se ven.

## Archivos

- `ReelVoto.tsx`: el video. Usa el sistema de los reels del PBI (`../pbi-reels/sistema.tsx`) sin cambiarlo, salvo el fondo, la firma y la fuente, que acá cambian de color.
- `scripts/guion-voz-voto-incognita.mjs`: escribe el guion (`guiones/voto-incognita-voz.md`), los datos y los tiempos de borrador. Frena si una frase deja de ser cierta.
- Para verlo: `npx remotion render VotoReel out/voto-reel/voto-reel-v3-sin-voz.mp4`. Las dos primeras versiones quedaron en la misma carpeta.

## Qué falta

- **La voz está grabada** (ver arriba). Si cambia una palabra del guion hay que grabar de nuevo, que gasta crédito de ElevenLabs: solo con el sí del autor. Los archivos de `public/voz/` no se suben.
- Que el autor mire esta versión. La música, "Tango de Manzana" (la de los reels de la inflación), es una propuesta.
- Lo que el reel y la descripción no dan: el argumento a favor del mínimo (que las provincias chicas tengan voz).

## Límites de los datos

Están en `guiones/voto-incognita-voz.md`. Los dos principales: son habitantes y no votantes (con los electores de 2025 la diferencia es de 6,3 veces, y por eso se dice "más que seis"), y vale para diputados, no para presidente.
