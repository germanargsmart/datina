"""El texto del carrusel de los nombres y la descripción de cada lámina para quien no ve la imagen.

Sale de src/datos/carrusel-nombres.json (lo escribe preparar-carrusel-nombres.py): ninguna cifra a mano.
Uso, desde video/: python scripts/texto-carrusel-nombres.py
"""
import json
from pathlib import Path

d = json.loads(Path("src/datos/carrusel-nombres.json").read_text(encoding="utf-8"))
filas, pais = d["filas"], d["pais"]
nombre = {f["codigo"]: f["nombre"] for f in filas}


def y(palabra):
    return ("e " if palabra.lower().startswith(("i", "hi")) else "y ") + palabra


def lista(xs):
    return xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + " " + y(xs[-1])


empates = [f for f in filas if len(f["nena"]["nombres"]) > 1 or len(f["varon"]["nombres"]) > 1]
assert len(filas) == 24 and [f["codigo"] for f in empates] == ["90"], "cambiaron los empates: revisar el texto"
tuc = empates[0]
assert len(tuc["nena"]["nombres"]) == 2 and pais["nena"]["nombres"][0] in tuc["nena"]["nombres"]
N, V = d["nenas"], d["varones"]
assert N[0]["nombre"] == pais["nena"]["nombres"][0] and V[0]["nombre"] == pais["varon"]["nombres"][0]
otra = next(n for n in tuc["nena"]["nombres"] if n != N[0]["nombre"])
justa = min(filas, key=lambda f: f["varon"]["cantidad"])
j = justa["varon"]
assert 0 < j["cantidad"] - j["sigueCantidad"] <= 3

texto = f"""¿Qué nombre se elige más en tu provincia?

En {d['anio']}, {N[0]['nombre']} fue el nombre de nena más inscripto del país. Quedó primero en {len(N[0]['codigos'])} de las 24 jurisdicciones, contando {nombre['90']}, donde empató con {otra}. {N[1]['nombre']} ganó en {len(N[1]['codigos'])}.

Entre los varones, el más inscripto fue {V[0]['nombre']}, primero en {len(V[0]['codigos'])}. Lo sigue {V[1]['nombre']}, en {len(V[1]['codigos'])}.

A veces se gana por muy poco. En {justa['nombre']}, {j['nombres'][0]} tuvo {j['cantidad']} inscripciones y {j['sigue']}, {j['sigueCantidad']}.

Deslizá y buscá tu provincia.

Estos y otros datos, encontralos en la página de datina.com.ar."""

equis = f"""¿Qué nombre se elige más en tu provincia?

Los más inscriptos del país en {d['anio']}: {N[0]['nombre']} y {V[0]['nombre']}.

Pero no ganan en todos lados. Buscá tu provincia."""


def mapa(grupos, quienes):
    partes = [f"{g['nombre']} en {lista([nombre[c] for c in g['codigos']])}" for g in grupos]
    return f"Mapa de la Argentina con el nombre más inscripto entre {quienes} de {d['anio']} en cada jurisdicción. " + ". ".join(partes) + "."


def tabla(fs):
    return f"Lista del nombre más inscripto en {d['anio']}, nena y varón. " + ". ".join(
        f"{f['nombre']}: {' y '.join(f['nena']['nombres'])}, {' y '.join(f['varon']['nombres'])}" for f in fs) + "."


orden = filas
alt = [
    "Tapa de un cuaderno amarillo con una etiqueta: ¿Qué nombre se elige más en tu provincia? Debajo, dos renglones en blanco para completar, nena y varón.",
    mapa(N, "las nenas") + f" En {nombre['90']} empatan {lista(tuc['nena']['nombres'])}.",
    mapa(V, "los varones"),
    tabla(orden[:12]),
    tabla(orden[12:]),
    f"¿Qué cuenta este dato? Las veces que se inscribió cada nombre de pila en el RENAPER en {d['anio']}. No cuenta a todas las personas que se llaman así, de cualquier edad. Puede ganar por poco: en {justa['nombre']}, {j['nombres'][0]} fue primero con {j['cantidad']} inscripciones y {j['sigue']} quedó segundo con {j['sigueCantidad']}.",
    "El Sol de Mayo, el logo de Datina y la dirección del sitio: datina.com.ar.",
]
todo = "\n".join([texto, equis, *alt])
assert ";" not in todo and len(texto) <= 2200 and len(equis) <= 280
assert "Buenos Aires" in alt[3] and "La Rioja" in alt[3] and "Mendoza" in alt[4] and "Tucumán" in alt[4]

salida = f"""# El carrusel de los nombres: texto para publicar

Lo escribe `scripts/texto-carrusel-nombres.py` con los datos de las láminas. No se edita a mano. Láminas aprobadas por el autor el 23 de diciembre de 2026 ("Las apruebo"). El texto y la fecha, aprobados ese día ("Sí, programalo"): sábado 26 de diciembre de 2026 a las 21, en Instagram (Buffer 6b2b3e6ce4cc67a486e122de, las siete láminas) y X (6b2b3e6de4cc67a486e12326, las láminas 2 a 5). Sin créditos: no hay fotos.

## Instagram, las siete láminas

```
{texto}
```

## X, las láminas 2 a 5 (admite cuatro imágenes)

```
{equis}
```

## Texto alternativo de cada lámina

""" + "\n".join(f"{i}. {a}" for i, a in enumerate(alt, 1)) + "\n"
Path("guiones/nombres-descripcion.md").write_bytes(salida.encode("utf-8"))
print(len(texto), len(equis), [len(a) for a in alt])
