# Los dos reels de comercio exterior, rehechos con afiches

Al 20 de diciembre de 2026, sin commit. El primero está publicado en Instagram y en X. El segundo está terminado con voz, sin publicar.

| Reel | Composición | Guion | Voz | Archivo |
|---|---|---|---|---|
| ¿Qué vendemos los argentinos al mundo? | `VentasReel` | `guiones/exportaciones-canasta-voz.md` | Voz grave, una toma del 20/12 | `out/comercio-reels/que-vendemos-al-mundo-afiches-master.mp4` |
| ¿Quién es el mayor socio comercial de la Argentina? | `QuienReel` | `guiones/socio-comercial-voz.md` | Voz grave, una toma del 20/12 | `out/comercio-reels/mayor-socio-comercial-master.mp4` |

- **La idea:** cada producto y cada país es un afiche de un solo material (porotos, petróleo, papel, film, tela), y los datos van en una etiqueta de embarque.
- **Archivos:** `materiales.tsx` (las piezas), `ReelVentas.tsx`, `ReelQuien.tsx` y `Afiches.tsx` (los ocho cuadros de muestra).
- **Recortes:** `scripts/preparar-recortes-comercio.py` y, para el camión y las camionetas del segundo, `scripts/preparar-vehiculos-socio.py`. **Texturas:** `scripts/preparar-texturas-comercio.py`. **De qué provincias sale:** `scripts/preparar-origen-comercio.py`.
- **Exportar:** `node scripts/exportar-comercio-reels.mjs VentasReel QuienReel` y después `scripts/masterizar.mjs`.

## La voz del segundo

Una toma del 20 de diciembre de 2026, voz grave (`voz-elevenlabs.mjs socio-comercial grave --velocidad 1.12 --estabilidad 0.3`, 447 caracteres), con las pausas de `pausar-voz.py`. Whisper oye "Subemos" donde dice "Sumemos" (segundo 3,4), también en la toma sin acelerar: lo tiene que oír el autor. Cambiar esa "m" por la otra de la misma palabra no lo corrigió, y no se usó. Otra toma, solo con su sí.

## Lo que se sumó después de la voz

El 20 de diciembre de 2026 el autor pidió la plata de cada socio, cuatro países y otra portada: carteles de precio en dólares (ida y vuelta, en millones) en China, Estados Unidos y Brasil, Chile como cuarto candidato en la portada y en el cierre, y la portada naranja. Después, una segunda toma de la voz para que diga lo mismo que la pantalla: "lo que vendemos y lo que compramos" y los dólares de Brasil.

## Las fotos

Ninguna de las fotos que pasó el autor tiene licencia comprobada. Usadas: camioneta, torre, cigüeña, buque, cosechadora, autos en el camión, vacas y lingotes. El puerto salió del segundo (al autor no le gustó). No usadas, porque tienen marca de agua: soja (Dreamstime), bifes (Pngtree) y aceite (123RF). No se les borró la marca.

- Las fotos y los recortes están fuera de git (`.gitignore`).
- Sin licencia comprobada no van a `licencias.ts`. El autor lo sabe y pidió publicar el primero así (20/12/2026).
- Se taparon los nombres de marca de la camioneta y de la cosechadora. En el segundo el camión va entero, con la marca, el número interno y la patente tapados.
- La cosechadora de la foto trabaja en trigo: va como máquina de cosecha, sin decir que es soja.
- La música pide su crédito en la descripción (`musicas.ts`): "Tango de Manzana" en el primero y "Evil Plan" en el segundo.
