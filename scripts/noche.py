"""El modo nocturno (28 de diciembre de 2026, docs/roadmap/NOCHE.md). Lo prende "noche": true en datos/manual/sitio.json.

03_construir_sitio.py lo llama cuando las páginas ya están escritas, en castellano y en inglés, con su texto (texto_en_html.mjs): así ese texto sale
siempre de las páginas de día. Prendido, cada página lleva:
- en el <head>, antes de los estilos, un guion chico que decide el tema (lo guardado en el navegador y, si no hay nada, lo que pide el sistema) y, de
  noche, escribe el enlace a noche.css. Lo escribe con document.write a propósito: así el navegador lo trata como un estilo más de la página y no pinta
  nada hasta tenerlo (sin destello blanco), y quien ve el sitio de día no lo baja,
- el botón de la luna junto a la lupa y otro dentro de "Menú", para el celular.
Apagado, las páginas quedan como estaban y sitio/noche.css no existe.

Uso suelto, para probar los estilos sobre una copia del sitio ya armado: python scripts/noche.py CARPETA [--apagar]"""
import hashlib
import pathlib
import re
import sys

ESTILOS = pathlib.Path(__file__).with_name("noche.css")
CLAVE = "tema"  # en localStorage: "noche" o "dia"
COLOR_BARRA = "#1A1D20"
TEXTOS = {"es": ("Modo nocturno", "Apagado", "Prendido"), "en": ("Dark mode", "Off", "On")}
LUNA = ('<svg class="ico noche-luna" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>'
        '<svg class="ico noche-sol" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.2"/>'
        '<path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/></svg>')
# el guion del <head>. Al tocar un botón guarda la elección, anota el lugar en la página y recarga (los gráficos leen los colores al dibujarse): la dirección,
# con lo elegido, no cambia. Al volver atrás a una página que el navegador había guardado con el otro tema, también recarga
GUION = """(function(d,w){
var K="%(clave)s",L="tema-lugar",r=d.documentElement;
function lee(){var t;try{t=localStorage.getItem(K)}catch(e){}return t==="noche"||t==="dia"?t:w.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"noche":"dia"}
var t=r.dataset.tema=lee();
if(t==="noche")d.write('<meta name="color-scheme" content="dark"><meta name="theme-color" content="%(barra)s"><link rel="stylesheet" href="%(css)s">');
d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-noche]");if(!b)return;
try{localStorage.setItem(K,t==="noche"?"dia":"noche");sessionStorage.setItem(L,JSON.stringify([location.pathname,scrollY,e.detail?0:1]))}catch(x){return}
location.reload()});
d.addEventListener("DOMContentLoaded",function(){d.querySelectorAll("[data-noche]").forEach(function(b){b.setAttribute("aria-pressed",t==="noche")});
var l;try{l=JSON.parse(sessionStorage.getItem(L));sessionStorage.removeItem(L)}catch(e){}
if(!l||l[0]!==location.pathname)return;
if(l[2]){var b=[].find.call(d.querySelectorAll("[data-noche]"),function(b){return b.offsetWidth});b&&b.focus({preventScroll:true})}
var fin=Date.now()+2500,para=function(){fin=0};["wheel","touchstart","keydown","pointerdown"].forEach(function(n){w.addEventListener(n,para,{once:true,passive:true})});
(function va(){if(Date.now()>fin)return;if(Math.abs(scrollY-l[1])>1)w.scrollTo({top:l[1],behavior:"instant"});setTimeout(va,60)})()});
w.addEventListener("pageshow",function(e){if(e.persisted&&lee()!==t)location.reload()})
})(document,window)"""
PUESTO = re.compile(r'<script id="noche">.*?</script>\n|<button type="button" class="(?:noche-btn|noche-btn siempre|menu-noche)" data-noche.*?</button>\n? *', re.S)


class FallaNoche(Exception):
    pass


def poner(h, version):
    """La página con el guion y los dos botones. Las redirecciones, que no tienen barra, quedan igual."""
    if '<header class="barra' not in h:
        return h
    nombre, no, si = TEXTOS["en" if '<html lang="en"' in h else "es"]
    raiz = re.search(r'<link rel="stylesheet" href="([^"]*)datina\.css\?v=', h)
    ancla = re.search(r'<meta name="viewport"[^>]*>\n', h)
    if not raiz or not ancla or h.index('<link rel="stylesheet"') < ancla.end():
        raise FallaNoche("no se encontró dónde poner el guion del modo nocturno, antes de los estilos")
    guion = GUION % {"clave": CLAVE, "barra": COLOR_BARRA, "css": f"{raiz[1]}noche.css?v={version}"}
    h = h[:ancla.end()] + f'<script id="noche">{guion}</script>\n' + h[ancla.end():]
    boton = f'<button type="button" class="noche-btn" data-noche aria-pressed="false" aria-label="{nombre}" title="{nombre}">{LUNA}</button>\n      '
    menu = (f'<button type="button" class="menu-noche" data-noche aria-pressed="false" aria-label="{nombre}">{LUNA}<span>{nombre}</span>'
            f'<span class="noche-es"><span class="noche-no">{no}</span><span class="noche-si">{si}</span></span></button>')
    if 'class="lupa-btn"' not in h:  # el Explorador de relaciones: su barra no tiene lupa ni "Menú", y la luna va siempre a la vista
        # (en las dos ediciones: con el botón del idioma, antes que él, como en las demás páginas)
        antes = '<a class="idioma-btn"' if '<a class="idioma-btn"' in h else '<a class="boton chico" href="./">'
        if antes not in h:
            raise FallaNoche("no se encontró dónde poner el botón del modo nocturno en una página sin lupa")
        return h.replace(antes, boton.replace('class="noche-btn"', 'class="noche-btn siempre"') + antes, 1)
    for antes, nuevo in [('<a class="idioma-btn"' if '<a class="idioma-btn"' in h else '<button type="button" class="lupa-btn"', boton), ('<details class="menu-parte"', menu)]:
        if antes not in h:
            raise FallaNoche(f"no se encontró dónde poner el botón del modo nocturno: {antes}")
        h = h.replace(antes, nuevo + antes, 1)
    return h


def aplicar(sitio, prendido):
    """Pone o saca el modo nocturno en todas las páginas de sitio/ y sitio/en/ (no en sitio/pobreza/, que es siempre claro). Devuelve cuántas lo llevan."""
    sitio, n = pathlib.Path(sitio), 0
    css = ESTILOS.read_bytes().replace(b"\r\n", b"\n")
    if prendido:
        (sitio / "noche.css").write_bytes(css)
    else:
        (sitio / "noche.css").unlink(missing_ok=True)
    version = hashlib.md5(css).hexdigest()[:8]
    for p in sorted([*sitio.glob("*.html"), *(sitio / "en").glob("*.html")]):
        h = p.read_text(encoding="utf-8")
        nuevo = PUESTO.sub("", h)
        if prendido:
            nuevo = poner(nuevo, version)
            n += 'id="noche"' in nuevo
        if nuevo != h:
            p.write_text(nuevo, encoding="utf-8", newline="\n")
    return n


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("Uso: python scripts/noche.py CARPETA [--apagar]")
    print("Modo nocturno en", aplicar(sys.argv[1], "--apagar" not in sys.argv), "páginas")
