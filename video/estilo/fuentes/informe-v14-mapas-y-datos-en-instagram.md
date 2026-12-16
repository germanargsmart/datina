# Informe v14: reels de datos con producción alta (27 de diciembre de 2026)

El autor rechazó la versión "cielo" del reel de la esperanza de vida ("es horrible") y pidió buscar en Instagram, redes, repositorios y herramientas para subir el nivel de producción.

**Es investigación, no reglas.** Nada de esto pasó a `REGLAS.md`. Los niveles A, B y C son los de `../../ATENCION.md`.

## 1. En corto

1. **El caso más cercano es argentino:** @matiasalegim, de Tucumán. Usa mapas en relieve con datos y dos de sus reels de esta semana pasaron las 270 mil vistas.
2. **Lo que se repite en los que funcionan es un solo mundo:** la cámara se mueve por un lugar y el dato ocurre ahí adentro. Los nuestros de barriletes cambiaban de dibujo en cada escena.
3. **Para acercarnos no hizo falta instalar nada:** la imagen satelital de la NASA que ya teníamos, levantada como maqueta, sale con Remotion en unos 13 segundos por cuadro.

## 2. Cómo se miró y sus límites

- En el Chrome del autor, sin bajar nada ni tocar su cuenta. Sin sonido.
- De @matiasalegim, cinco cuadros en total, de tres reels. De los demás, un solo cuadro.
- Son pocos reels, elegidos por las búsquedas de Instagram, y con temas distintos: que tengan muchas vistas no prueba que sea por la imagen. Nivel C.
- No se sabe con qué programas los hacen.
- Quedaron unos 18 reels de la búsqueda "data visualization animation" sin abrir.

## 3. Los reels

| Cuenta | Reel | Qué se ve | Números al mirarlo |
|---|---|---|---|
| @matiasalegim | [La lluvia del 24 en Tucumán](https://www.instagram.com/p/DhRJjixJGUp/), 41 s | La provincia en relieve, con sus luces y la nube encima. La cifra, grande y con volumen, apoyada en el mapa | 296 mil vistas, 14,5 mil "me gusta", 5.222 envíos |
| @matiasalegim | [La Navidad da la vuelta al mundo](https://www.instagram.com/p/DhVItz1xRcy/), 53 s | La Tierra de noche. Cada lugar se prende cuando llega el 25 | 274 mil vistas, 16,3 mil "me gusta", 4.959 envíos |
| @matiasalegim | [Todas las escuelas de Tucumán](https://www.instagram.com/p/DhK-GYIxy3-/) | Mapa oscuro con 1.571 puntos, un recorrido y un contador | 3.901 "me gusta", 381 envíos |
| @histo.viz | [Los trenes de Polonia](https://www.instagram.com/p/DeM0_n3sA4h/) | Un mapa plano que se dibuja año por año | 16 mil "me gusta", 5.360 envíos |
| @thecuriospark | [La India en doce mapas](https://www.instagram.com/p/DhZnodstalF/) | El mismo mapa en relieve, con doce datos | Publicado el día anterior |
| @monachalabi | [Un gráfico como tobogán](https://www.instagram.com/p/DdrROJcumho/), 16 s | La línea del gráfico es un tobogán y alguien se tira | 995 mil vistas, 24,5 mil "me gusta", 6.907 envíos |
| @zackdfilms | [Reel en 3D](https://www.instagram.com/p/DhWHmtOMmgE/), 53 s | Planos muy cerca, cambia cada 3 s. No es de datos | 3,6 millones de vistas |
| @buck_design | [Títulos de una serie](https://www.instagram.com/p/DfSRDbKSvZ2/), 64 s | Sombras rojas y negras con grano. No es de datos | 638 mil vistas |
| @besiminst | [100 personas, 100 partes de la riqueza](https://www.instagram.com/p/De6f9KwNnRD/) | Figuritas sobre fondo oscuro, parecido a lo que ya hicimos | 3 "me gusta" |

## 4. Contra nuestros reels aprobados

Se miraron siete cuadros del reel del voto, siete del empleo, siete del 2094 y siete del de homicidios (una copia de trabajo, `out/homicidios/cinta/`). Tienen letra de afiche gastada, papel o foto de verdad y dos o tres colores fuertes. El de barriletes no tenía nada de eso: dibujo liso, una sola letra y personas planas. Faltaba dirección de arte antes que un programa nuevo.

## 5. Repositorios y herramientas

Las estrellas y las licencias son las que mostraba cada página el 27 de diciembre de 2026. No se probó ninguno.

| Herramienta | Qué daría | Estado |
|---|---|---|
| [`@remotion/three`](https://www.remotion.dev/docs/three) y [`three`](https://github.com/mrdoob/three.js) | 3D completo dentro de Remotion. `three` es MIT y pesa unos 19 MB | No está instalado: pide el sí del autor |
| [`postprocessing`](https://github.com/pmndrs/postprocessing) | Desenfoque, luz y grano para 3D. Licencia Zlib | Pide un `three` anterior al 0.188 |
| [`video-short-animation`](https://github.com/DuongVuIT/video-short-animation) | Personajes planos en un mundo 3D, con Remotion y three.js. 42 estrellas, dice MIT | Lo renderiza en una placa alquilada |
| [`amo-animation-engine-optimizer`](https://github.com/copa30/amo-animation-engine-optimizer) | Consejos para renderizar 3D en computadoras con placa integrada. 9 estrellas, MIT | Sirve de guía |
| [`three-volumetric-clouds`](https://github.com/FarazzShaikh/three-volumetric-clouds) | Nubes con volumen. 124 estrellas | Experimental y sin licencia: no se puede usar |
| [`motion-canvas`](https://github.com/motion-canvas/motion-canvas) | Otro motor de animación por código. 21.730 estrellas, MIT | Habría que dejar Remotion |
| [Blender](https://www.blender.org) | Lo más realista. Gratis | Muy lento en esta computadora |
| Relieve calculado en un lienzo | El país como maqueta, con sombras | Hecho: `src/videos/esperanza-vida/maqueta.tsx` |

La computadora tiene una placa de video integrada (Intel UHD), un procesador i7-1355U y 16 GB de memoria.

En YouTube se vieron solo por fuera Neil Halloran (documentales con datos) y MetaBallStudios (comparaciones en 3D).

## 6. Qué le sirve a Datina

- **Confirma:** un solo mundo por video, la cifra grande y las texturas de los reels aprobados.
- **Suma:** el mapa como lugar por donde se mueve la cámara, no como dibujo.
- **Choca, lo decide el autor:** el 27 de diciembre pidió menos relieve y degradés en los mapas ("parece muy IA") y dijo que los gráficos con muchos barriletes "eran feos". La maqueta tiene relieve y 24 barriletes. A favor: la superficie es una imagen satelital real.

## 7. Lo que queda por medir

- Si el público de Datina se queda más con un mapa en relieve que con un afiche. No hay ningún reel nuestro publicado así.
- Cuánto tarda un reel entero: cada cuadro en movimiento lleva unos 13 segundos. Si la cámara queda quieta, el fondo se calcula una sola vez.
