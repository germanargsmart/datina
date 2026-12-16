# Cartón contado

La dirección visual del reel del voto, versión de afiches (20 de diciembre de 2026). Es la "filosofía visual" que pide la habilidad canvas-design, en corto y aplicada a estas escenas.

**Todo pesa.** Nada es un ícono: cada cosa es un pedazo de papel o de cartón que alguien cortó, plegó y apoyó. Tiene canto, sombra y un poco de desprolijidad medida. Si algo no podría existir sobre una mesa, no va.

**Un color, un lugar.** El azul pregunta, el celeste es Buenos Aires y el amarillo es Tierra del Fuego, de punta a punta. El naranja es solo la gente. Cuando dos colores se tocan, el borde es papel rasgado, nunca una línea recta.

**La cantidad se ve antes de leerse.** La gente se repite figura por figura, siempre del mismo tamaño, hasta que la forma se llena. Ningún número aparece sin su montón al lado. La acumulación paciente es el dibujo.

**Dos voces en la letra.** La cursiva dice la frase y la angosta gastada grita la palabra que importa, una por frase. La de máquina solo anota: fuente, unidad, aclaración. Las palabras son las mismas que se oyen.

**El movimiento explica.** Un sobre entra en la urna y la cámara lo sigue. El contador de Tierra del Fuego corre como el de Buenos Aires y se frena antes de lo esperado. El cartel que sostenía una multitud pasa a ser cinco, y la multitud se reparte. Lo que no explica nada se queda quieto.

## Las curvas

| Uso | Curva |
|---|---|
| Lo que entra | `cubic-bezier(0.23, 1, 0.32, 1)` |
| Lo que ya está y cambia de lugar | `cubic-bezier(0.77, 0, 0.175, 1)` |
| La palabra que golpea | la de `Cae` (`comercio-afiches/materiales.tsx`), con su rebote |

Todo a 12 poses por segundo, salvo la entrada de la cámara en la urna, que va continua. Nada nace desde el tamaño cero.
