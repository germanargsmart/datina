"""Lee el guion del video con la voz sintética rioplatense alpa-es (la masculina, elegida por el autor el 11/12/2026).

Uso (con el Python del entorno de las voces, fuera del repositorio):
    C:/Users/GCBA/tts-datina/venv/Scripts/python.exe scripts/voz-sintetica.py natalidad
    ... natalidad --numeros 1.25 --tono 1.3 --objetivo 38 --solo cifras,baja --nombre muestra-c

Lee src/datos/<tema>-voz.json (las frases que escribe scripts/guion-voz-<tema>.mjs con las cifras de los datos),
pasa los números a palabras (la voz no lee cifras) y genera cada frase de una sola vez, para que la entonación
siga de una oración a la otra (generar oración por oración y pegarlas sonaba cortado). Escribe
public/voz/<tema>-40s-<nombre>.wav (48 kHz, un canal), que no va a git como ninguna voz.

Lo que se puede ajustar:
  --velocidad  la de toda la lectura (1 = la del modelo, que es lenta). Con --objetivo, se busca sola.
  --numeros    cuánto más despacio van las palabras de una cifra ("setecientos setenta y siete mil"), y una
               pausa muy corta antes de cada cifra larga, para que se entienda.
  --tono       cuánto sube y baja la voz (1 = lo que predice el modelo, que es plano por cómo se entrenó).
  --objetivo   segundos que tiene que durar toda la lectura: ajusta --velocidad hasta llegar.

La voz (https://huggingface.co/FranciscoCarlosErra/alpa-es) se instala aparte, en C:/Users/GCBA/tts-datina (ver
video/BITACORA.md). Se entrenó con OpenSLR 61 (Google, grabaciones de voluntarios porteños,
CC BY-SA 4.0): el video que la usa lo nombra en el cierre. TTSLibre, la otra que se probó, cambiaba las cifras.
"""
import argparse
import os
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from num2words import num2words

VIDEO = Path(__file__).resolve().parent.parent
VOCES = Path(os.environ.get("TTS_DATINA", "C:/Users/GCBA/tts-datina"))  # donde está instalada la voz
TASA = 48000
PAUSA_FRASE = 0.45  # silencio entre frases del guion
# Pausas mínimas dentro de una frase, en cuadros del modelo (256 muestras a 24 kHz: 10,7 ms)
MINIMO = {",": 12, ".": 26, "?": 26, "!": 26}
RESPIRO_CIFRA = 5  # antes de una cifra de tres palabras o más
# Retoques de lectura que no cambian las palabras del guion (la voz no sabe dónde respirar)
RETOQUES = [
    (r"^En (\d{4}) se ", r"En \1, se "),  # "En 2014, se registraron..."
]


def letras(n: int) -> str:
    return num2words(n, lang="es")


def en_palabras(texto: str) -> str:
    """'46,8%' -> 'cuarenta y seis coma ocho por ciento', '777 mil' -> 'setecientos setenta y siete mil', 'OCDE' -> 'o ce de e'."""
    texto = re.sub(r"(\d+),(\d+)%", lambda m: f"{letras(int(m.group(1)))} coma {letras(int(m.group(2)))} por ciento", texto)
    texto = re.sub(r"(\d+)%", lambda m: f"{letras(int(m.group(1)))} por ciento", texto)
    texto = re.sub(r"\d+", lambda m: letras(int(m.group(0))), texto)
    texto = texto.replace("OCDE", "o ce de e")
    if re.search(r"\d", texto):
        raise ValueError(f"Quedó una cifra sin pasar a palabras: {texto}")
    return texto


LEXICO_CIFRAS = {w for n in range(1000) for w in letras(n).split()} | {"mil", "coma", "ciento", "cien", "millones", "millón"}


def marcar_cifras(palabras: list[str]) -> list[bool]:
    """Qué palabras son parte de una cifra dicha en letras ("y" solo entre dos de ellas, "por" solo antes de "ciento")."""
    base = [p in LEXICO_CIFRAS and p != "y" for p in palabras]
    marca = list(base)
    for i, p in enumerate(palabras):
        if p == "y" and 0 < i < len(palabras) - 1 and base[i - 1] and base[i + 1]:
            marca[i] = True
        if p == "por" and i + 1 < len(palabras) and palabras[i + 1] == "ciento":
            marca[i] = True
    return marca


def motor_alpa(voz: str):
    sys.path.insert(0, str(VOCES / "alpa-es"))
    import torch
    from alpa import text as T
    from alpa.infer import load_model
    from alpa.model import Polish

    modelo = load_model(VOCES / "alpa-es" / "alpa-es.pt")
    hablante = torch.tensor([modelo.config.speakers.index({"femenina": "female", "masculina": "male"}[voz])])
    original = modelo.predict_durations
    estado = {}

    def duraciones(hidden, mask, tokens, speed=1.0):
        d = original(hidden, mask, tokens, speed)
        d = torch.round(d.float() * estado["factor"]).long()
        return torch.maximum(d, estado["minimo"]) * mask

    modelo.predict_durations = duraciones

    def fonemas(texto: str, lento: float):
        """Lo mismo que alpa.text.phonemize, anotando para cada fonema si es de una cifra y la pausa mínima."""
        ph = T.phonemize(texto)
        piezas = [p for p in T._PIECE.split(T.normalize_text(texto)) if p]
        palabras = [p for p in piezas if p not in T._MARKS_TO_TOKEN]
        cifra = marcar_cifras(palabras)
        largo = [0] * len(palabras)  # palabras seguidas de la cifra que empieza en cada una
        for i in range(len(palabras) - 1, -1, -1):
            largo[i] = (largo[i + 1] + 1 if i + 1 < len(palabras) else 1) if cifra[i] else 0
        simbolos, factor, minimo = [T.BOS], [1.0], [0]
        k = -1
        for pieza in piezas:
            if pieza in T._MARKS_TO_TOKEN:
                signo = T._MARKS_TO_TOKEN[pieza]
                if simbolos[-1] != signo:
                    simbolos.append(signo)
                    factor.append(1.0)
                    minimo.append(MINIMO[signo])
                continue
            k += 1
            limpia = "".join(ch for ch in pieza if ch in T._LETTERS)
            fon, _ = T._word(limpia) if limpia else ([T.UNK], [0])
            if not fon:
                continue
            if simbolos[-1] in T.PHONE_SET or simbolos[-1] == T.UNK:
                simbolos.append(T.SP)
                empieza = cifra[k] and (k == 0 or not cifra[k - 1]) and largo[k] >= 3
                factor.append(lento if cifra[k] and k > 0 and cifra[k - 1] else 1.0)
                minimo.append(RESPIRO_CIFRA if empieza else 0)
            simbolos.extend(fon)
            factor.extend([lento if cifra[k] else 1.0] * len(fon))
            minimo.extend([0] * len(fon))
        simbolos.append(T.EOS)
        factor.append(1.0)
        minimo.append(0)
        if tuple(simbolos) != ph.symbols:
            raise RuntimeError(f"La lectura anotada no coincide con la de alpa: {texto}")
        return ph, torch.tensor([factor]), torch.tensor([minimo])

    def decir(texto: str, velocidad: float, lento: float, tono: float):
        ph, estado["factor"], estado["minimo"] = fonemas(texto, lento)
        if len(ph) > modelo.config.max_tokens:
            raise ValueError(f"Frase demasiado larga para la voz: {texto}")
        with torch.no_grad():
            onda, largos, _ = modelo.synthesize(
                torch.tensor([ph.ids]), torch.tensor([ph.weight]), torch.tensor([len(ph)]), hablante,
                velocidad, 0.0, 0, tono, polish=Polish(),
            )
        return onda[0, : int(largos[0])].numpy(), modelo.config.sample_rate

    return decir


def motor_piper(voz: str):
    """Piper (https://github.com/OHF-Voice/piper1-gpl), la voz es_AR "daniela" de calidad alta: femenina, rioplatense, entrenada
    con OpenSLR 61 como alpa-es (CC BY-SA 4.0, el mismo crédito). Se instala con `pip install piper-tts` y el modelo
    (es_AR-daniela-high.onnx y su .json, de huggingface.co/rhasspy/piper-voices) va en <TTS_DATINA>/piper/. No tiene
    ajuste de tono ni de las cifras: --tono y --numeros no hacen nada con esta voz."""
    try:
        from piper_tts import PiperVoice, SynthesisConfig
    except ImportError:  # las versiones anteriores a 1.4
        from piper import PiperVoice, SynthesisConfig

    modelo = PiperVoice.load(str(VOCES / "piper" / f"es_AR-{voz}-high.onnx"))

    def decir(texto: str, velocidad: float, lento: float, tono: float):
        cfg = SynthesisConfig(length_scale=1 / velocidad, sentence_silence=0.0)
        partes = [c.audio_float_array for c in modelo.synthesize(texto, cfg)]
        return np.concatenate(partes), modelo.config.sample_rate

    return decir


def recortar(onda: np.ndarray, tasa: int, margen: float = 0.06) -> np.ndarray:
    """Saca el silencio que el modelo deja antes y después (casi un segundo de cada lado). Mide el volumen en
    ventanas de 20 ms y busca la primera y la última racha de al menos 60 ms a menos de 30 dB del pico."""
    w = int(0.02 * tasa)
    n = len(onda) // w
    rms = np.sqrt(np.mean(onda[: n * w].reshape(n, w) ** 2, axis=1) + 1e-12)
    arriba = rms > rms.max() * 10 ** (-30 / 20)
    racha = np.convolve(arriba.astype(int), np.ones(3, dtype=int), mode="valid") == 3
    lugares = np.where(racha)[0]
    if len(lugares) == 0:
        raise ValueError("Una frase salió en silencio")
    m = int(margen * tasa)
    return onda[max(0, lugares[0] * w - m) : (lugares[-1] + 3) * w + m]


def remuestrear(onda: np.ndarray, tasa: int) -> np.ndarray:
    if tasa == TASA:
        return onda
    with tempfile.TemporaryDirectory() as tmp:
        a, b = Path(tmp) / "a.wav", Path(tmp) / "b.wav"
        sf.write(a, onda, tasa, subtype="FLOAT")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(a), "-ar", str(TASA), "-ac", "1", str(b)], check=True)
        return sf.read(b, dtype="float32")[0]


def leer(decir, frases, velocidad, lento, tono, tiempos=None):
    """Lee todas las frases. Si recibe una lista en `tiempos`, anota ahí dónde empieza y termina cada frase (en segundos)."""
    partes = []
    largo = 0
    for frase in frases:
        texto = frase["texto"]
        for patron, cambio in RETOQUES:
            texto = re.sub(patron, cambio, texto)
        onda, tasa = decir(en_palabras(texto), velocidad, lento, tono)
        pieza = remuestrear(recortar(np.asarray(onda, dtype="float32"), tasa), tasa)
        if tiempos is not None:
            tiempos.append({"id": frase["id"], "desde": round(largo / TASA, 3), "hasta": round((largo + len(pieza)) / TASA, 3)})
        partes.append(pieza)
        partes.append(np.zeros(int(TASA * PAUSA_FRASE), dtype="float32"))
        largo += len(pieza) + int(TASA * PAUSA_FRASE)
    return np.concatenate(partes[:-1])


def nombre_voz(voz: str) -> str:
    return "piper-daniela" if voz == "daniela" else f"alpa-{voz}"


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("tema")
    a.add_argument("--voz", default="masculina", choices=["masculina", "femenina", "daniela"])
    a.add_argument("--velocidad", type=float, default=1.14)
    a.add_argument("--numeros", type=float, default=1.0)
    a.add_argument("--tono", type=float, default=1.0)
    a.add_argument("--objetivo", type=float, help="segundos de toda la lectura")
    a.add_argument("--solo", help="ids de frases, separados por comas (para muestras)")
    a.add_argument("--nombre", help="nombre del archivo (por defecto alpa-<voz>)")
    o = a.parse_args()
    frases = json.loads((VIDEO / "src" / "datos" / f"{o.tema}-voz.json").read_text(encoding="utf-8"))["frases"]
    decir = motor_piper(o.voz) if o.voz == "daniela" else motor_alpa(o.voz)
    velocidad = o.velocidad
    if o.objetivo:
        # la duración baja con la velocidad casi en proporción inversa: pocas vueltas alcanzan
        for _ in range(4):
            largo = len(leer(decir, frases, velocidad, o.numeros, o.tono)) / TASA
            if abs(largo - o.objetivo) < 0.15:
                break
            velocidad *= largo / o.objetivo
        print(f"velocidad {velocidad:.3f} para {o.objetivo} s")
    if o.solo:
        ids = o.solo.split(",")
        frases = [f for f in frases if f["id"] in ids]
    tiempos = []
    todo = leer(decir, frases, velocidad, o.numeros, o.tono, tiempos)
    todo = todo / max(1e-6, float(np.abs(todo).max())) * 0.89  # pico en -1 dB
    salida = VIDEO / "public" / "voz" / f"{o.tema}-40s-{o.nombre or nombre_voz(o.voz)}.wav"
    salida.parent.mkdir(parents=True, exist_ok=True)
    sf.write(salida, todo, TASA, subtype="PCM_16")
    # dónde empieza cada frase, para que cada escena entre con la suya
    (VIDEO / "src" / "datos" / f"{o.tema}-{o.nombre or nombre_voz(o.voz)}-frases.json").write_text(
        json.dumps({"archivo": salida.name, "duracion": round(len(todo) / TASA, 3), "frases": tiempos}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(todo) / TASA:.1f} s: {salida.name} (velocidad {velocidad:.3f}, números {o.numeros}, tono {o.tono})")


if __name__ == "__main__":
    main()
