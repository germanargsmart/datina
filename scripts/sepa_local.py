"""
La captura de SEPA desde la computadora del autor (30 de noviembre de 2026). El portal de SEPA contesta 403 a las máquinas de GitHub
Actions (la página genérica "403 | Forbidden", con cualquier encabezado) y deja pasar a una conexión de la Argentina, así que el autor
eligió que la captura corra en su computadora. La tarea programada de Windows (scripts/sepa_tarea.ps1) corre este programa todos los días.

Qué hace:
1. Pregunta a GitHub (con gh, la sesión del autor) qué días ya están en las releases sepa-AAAA-Www: los que tienen su cobertura_<fecha>.json.
2. Corre scripts/sepa_captura.py, que baja del portal solo los días que faltan, a la carpeta local (CARPETA/captura). Esa carpeta queda
   como copia de todo lo capturado.
   Guarda además, solo ahí, la tabla por sucursal (por_sucursal_<fecha>.parquet, unos 45 MB por día) y lo que contestó Georef de cada
   sucursal (ubicaciones.json), para no volver a preguntarlo.
3. Sube a la release de su semana cada día de la carpeta local que todavía no esté en GitHub (la cobertura al final).
4. Con --registro, anota todo en CARPETA/registros/<fecha>_<hora>.log (la tarea corre con pythonw, sin consola).

Con --actualizar, antes de todo pone al día CARPETA/repo, la copia mínima del repositorio que usa la tarea (solo estos programas y el
mapa de departamentos), con la rama de CARPETA/rama.txt (main si no hay o si la rama ya no existe), y corre el sepa_local.py de esa copia.

Uso: python scripts/sepa_local.py [--carpeta C:/Users/<usuario>/datina-sepa] [--sin-subir] [--actualizar] [--registro]
Termina con 1 si la captura o la subida fallaron: la próxima corrida vuelve a intentar lo que falte.
"""
import argparse, datetime, json, os, pathlib, subprocess, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import sepa_captura as sc

REPO = "germanargsmart/datina"
NOTA = ("Resumen diario de los precios de SEPA (Precios Claros - Base SEPA, Secretaría de Comercio Interior, "
        "datos.produccion.gob.ar/dataset/sepa-precios, licencia CC BY 4.0), reducido por Datina a un precio por producto, cadena, "
        "jurisdicción y zona. Cómo se arma: docs/roadmap/SEPA.md.")


def gh(*args, salida=True):
    r = subprocess.run(["gh", *args], capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        raise RuntimeError(f"gh {' '.join(args)}: {r.stderr.strip()}")
    return r.stdout if salida else None


def semana(fecha):
    a, s, _ = datetime.date.fromisoformat(fecha).isocalendar()
    return f"{a}-W{s:02d}"


def en_github():
    """Las fechas que ya tienen su cobertura en alguna release sepa-*, y las releases que existen."""
    tags = [t for t in json.loads(gh("release", "list", "--repo", REPO, "--limit", "1000", "--json", "tagName"))
            if t["tagName"].startswith("sepa-")]
    fechas = set()
    for t in tags:
        for a in json.loads(gh("release", "view", t["tagName"], "--repo", REPO, "--json", "assets"))["assets"]:
            n = a["name"]
            if n.startswith("cobertura_") and n.endswith(".json"):
                fechas.add(n.removeprefix("cobertura_").removesuffix(".json"))
    return fechas, {t["tagName"] for t in tags}


def subir(fecha, carpeta, releases):
    tag = f"sepa-{semana(fecha)}"
    if tag not in releases:
        gh("release", "create", tag, "--repo", REPO, "--latest=false", "--title", f"SEPA, semana {semana(fecha)}", "--notes", NOTA,
           salida=False)
        releases.add(tag)
    archivos = [str(carpeta / f"{n}_{fecha}.parquet") for n in sc.ARCHIVOS] + [str(carpeta / f"cobertura_{fecha}.json")]
    gh("release", "upload", tag, "--repo", REPO, "--clobber", *archivos, salida=False)
    return tag


def git(repo, *args):
    r = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True, encoding="utf-8")
    print(f"git {' '.join(args)}: {r.returncode}" + (f" {r.stderr.strip()}" if r.returncode else ""), flush=True)
    return r.returncode == 0


def actualizar(carpeta):
    """Pone al día CARPETA/repo con la rama de rama.txt (o main) y devuelve la ruta de su sepa_local.py."""
    repo = carpeta / "repo"
    rama_txt = carpeta / "rama.txt"
    rama = rama_txt.read_text(encoding="utf-8").strip() if rama_txt.exists() else "main"
    if not (git(repo, "fetch", "--depth", "1", "origin", rama) or (rama != "main" and git(repo, "fetch", "--depth", "1", "origin", "main"))):
        print("No se pudo poner al día la copia: se usa la que hay", flush=True)
    else:
        git(repo, "checkout", "--force", "FETCH_HEAD")
    return repo / "scripts" / "sepa_local.py"


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--carpeta", type=pathlib.Path, default=pathlib.Path.home() / "datina-sepa")
    ap.add_argument("--sin-subir", action="store_true", help="capturar sin subir a GitHub")
    ap.add_argument("--actualizar", action="store_true", help="poner al día CARPETA/repo y correr su copia de este programa")
    ap.add_argument("--registro", action="store_true", help="escribir la salida en CARPETA/registros")
    a = ap.parse_args(argv)
    if a.registro:
        registros = a.carpeta / "registros"
        registros.mkdir(parents=True, exist_ok=True)
        sys.stdout = sys.stderr = open(registros / f"{datetime.datetime.now():%Y-%m-%d_%H%M}.log", "a", encoding="utf-8", buffering=1)
    if a.actualizar:
        programa = actualizar(a.carpeta)
        resto = ["--carpeta", str(a.carpeta)] + (["--sin-subir"] if a.sin_subir else [])
        r = subprocess.run([sys.executable, str(programa), *resto], stdout=sys.stdout, stderr=sys.stdout, text=True,
                           encoding="utf-8", env={**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"})
        print(f"Terminó con {r.returncode}", flush=True)
        return r.returncode
    captura = a.carpeta / "captura"
    captura.mkdir(parents=True, exist_ok=True)
    print(f"Captura de SEPA, {datetime.datetime.now():%Y-%m-%d %H:%M}", flush=True)
    codigo = 0
    try:
        subidas, releases = en_github()
    except Exception as e:  # noqa: BLE001 (sin GitHub se captura igual, y se sube en la próxima)
        print(f"No se pudo preguntar a GitHub qué días ya están: {e}")
        subidas, releases, codigo = None, set(), 1
    locales = {f.stem.removeprefix("cobertura_") for f in captura.glob("cobertura_*.json")}
    ya = a.carpeta / "ya.txt"
    ya.write_text("\n".join(sorted(locales | (subidas or set()))) + "\n", encoding="utf-8")
    # la tabla por sucursal queda solo acá (no se sube): sirve para rehacer el resumen si cambia cómo se ubican las sucursales
    # si el portal no responde, lo ya guardado se sube igual (1 de enero de 2027: con el portal caído, el error cortaba el programa antes de
    # subir nada)
    try:
        codigo |= sc.main(["--salida", str(captura), "--ya", str(ya), "--referencia", str(captura), "--por-sucursal",
                           "--ubicaciones", str(a.carpeta / "ubicaciones.json")])
    except Exception as e:  # noqa: BLE001 (la próxima corrida vuelve a intentar los días que falten)
        print(f"No se pudo capturar del portal: {type(e).__name__}: {e}", flush=True)
        codigo = 1
    if subidas is None or a.sin_subir:
        return codigo
    faltan = sorted({f.stem.removeprefix("cobertura_") for f in captura.glob("cobertura_*.json")} - subidas)
    for fecha in faltan:
        try:
            print(f"Subiendo {fecha} a {subir(fecha, captura, releases)}", flush=True)
        except Exception as e:  # noqa: BLE001
            print(f"No se pudo subir {fecha}: {e}")
            codigo = 1
    print("Nada nuevo para subir" if not faltan else f"Subidos: {', '.join(faltan)}")
    return codigo


if __name__ == "__main__":
    sys.exit(main())
