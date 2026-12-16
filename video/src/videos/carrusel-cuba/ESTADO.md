# Carrusel de la deuda de Cuba

30 de diciembre de 2026. Pedido del autor: un carrusel con el material de Cuba y la Argentina, con fotos históricas de los presidentes, divertido, "hasta memes". **Aprobado ("me encanta") y programado para el 30 de diciembre de 2026 a las 18** en Instagram (Buffer 6b356c71066df54c82b3e0b6, las diez láminas) y X (6b356c72066df54c82b3e0b9, las láminas 1, 5, 6 y 8).

- **Idea:** las etapas de prestarle plata a un amigo, con el presidente de cada época como sticker. Diez láminas de 1080x1350 en `out/carrusel-cuba/`.
- **Cifras:** `src/datos/carrusel-cuba.json`, con sus fuentes. Son registros del BICE citados por La Nación: el registro original no se pudo leer. El ticket de la lámina 8 está a escala.
- **Fotos:** nueve de Wikimedia Commons, de dominio público o CC BY, en `src/estilo/licencias.ts`. Solo se les saca el fondo y se pasan a blanco y negro, con la banda presidencial en su color.
- **Armar, desde `video/`:** `python scripts/bajar-fotos-cuba.py`, `python scripts/preparar-fotos-cuba.py` y `node scripts/laminas-carrusel-cuba.mjs`.
- **Afuera a propósito:** el huracán de 2017 (hubo daños en Cuba y un lector lo marcó), la quita del 75% (las fuentes no coinciden en quién la propuso), "lamer la bota" y "deuda impagable" (no hablaban de esta deuda) y las cantidades de autos (son contratos, no entregas).
- **Texto para publicar:** `guiones/cuba-carrusel-descripcion.md`.
- **Cambios del autor, 30/12/2026 ("me gusta bastante"):** sin la nota sobre los gobiernos que no aparecen, la cuenta con los colores de Cuba, las tres opciones como la bandera argentina con la O amarilla, la banda presidencial en su color y fotos nuevas de Macri, Fernández y Fidel (la de la lámina 6: la tapa quedó igual). La foto de Fidel es de cuando recibió a Lula en La Habana, el 26/9/2003.

## Qué le dio Cuba a la Argentina (30 de diciembre de 2026)

Pedido del autor, para que la pieza no quede de un solo lado. Ninguna cifra sale de un registro oficial argentino.

- **Operaciones de la vista gratis (Operación Milagro).** 44.000 argentinos operados en Bolivia hasta noviembre de 2016, en un programa "financiado por Cuba y Venezuela": El Ancasti, 1 de marzo de 2018. El programa da 43.150 en Bolivia (operacionmilagro.org.ar). La Arena (2014) da unos 45.000 en total y La Nueva Mañana (2017), más de 50.000. Lo que se puede afirmar: más de 40.000.
- **Becas de medicina (ELAM).** Más de 600 argentinos recibidos: Granma, 6 de enero de 2016, diario oficial cubano. Otras notas dan entre 1.000 y 1.500. Sin fuente argentina.
- **Malvinas.** Castro apoyó el reclamo argentino en foros internacionales: MercoPress, 28 de noviembre de 2016.
- **Sin encontrar:** una donación de Cuba en dinero o en bienes. Las vacunas contra la meningitis de Santa Fe fueron una compra. Al revés, la Argentina donó insumos a Cuba (Cancillería, 2022).

**Decisión del autor (30/12/2026):** se le propuso sumar las operaciones de la vista al texto y dijo "Dejalo como está". Sale sin esa frase.
