"""Arma la muestra en inglés de trabajo.html en una carpeta aparte, sin tocar sitio/ ni el armado.

Uso: python -I armar_muestra.py RAIZ_DEL_REPO CARPETA_DE_SALIDA
Copia la página y lo que pide, deja solo tres fichas (empleo, salarios y desocupación), pasa a inglés los textos fijos con TEXTOS,
cambia el formato de los números de datina.js (1,234.5) y suma en.js, que escribe los textos que salen de los datos.
"""
import re
import shutil
import sys
from pathlib import Path

raiz, salida = Path(sys.argv[1]), Path(sys.argv[2])
sitio = raiz / "sitio"
salida.mkdir(parents=True, exist_ok=True)
for viejo in salida.iterdir():  # se vacía sin borrar la carpeta, que puede estar sirviéndose
    shutil.rmtree(viejo) if viejo.is_dir() else viejo.unlink()
for d in ["lib", "fuentes", "img", "datos/banderas"]:
    shutil.copytree(sitio / d, salida / d)
(salida / "partes").mkdir()
shutil.copy2(sitio / "partes/trabajo.js", salida / "partes")
for f in (sitio / "datos").iterdir():
    if f.is_file():
        shutil.copy2(f, salida / "datos")
shutil.copy2(sitio / "datina.css", salida)
shutil.copy2(Path(__file__).with_name("en.js"), salida)

js = (sitio / "datina.js").read_bytes().decode("utf8")
viejo = 'const loc = d3.formatLocale({decimal:",", thousands:".", grouping:[3], currency:["$",""]});'
assert viejo in js
js = js.replace(viejo, 'const loc = d3.formatLocale({decimal:".", thousands:",", grouping:[3], currency:["$",""]});')
(salida / "datina.js").write_bytes(js.encode("utf8"))

h = (sitio / "trabajo.html").read_bytes().decode("utf8")
# solo las tres fichas de la muestra, sin "Para entender los datos", "Seguí explorando" ni el aviso que lleva ahí
for fid in ["f-rotacion", "f-informalidad", "f-desempleo", "f-exportaciones"]:
    h, n = re.subn(rf'<article class="ficha" id="{fid}".*?</article>', "", h, flags=re.S)
    assert n == 1, fid
h, n = re.subn(r'<div class="explicador" id="para-entender">.*?(?=<footer)', "</section></main>\n", h, flags=re.S)
assert n == 1
h = re.sub(r'<p class="exp-gancho">.*?</p>', "", h, flags=re.S)
h = h.replace('<script src="datina.js', '<script src="en.js" defer></script>\n<script src="datina.js')
assert 'src="en.js"' in h

TEXTOS = [
    ('<html lang="es">', '<html lang="en">'),
    ("<title>Trabajo | Datina</title>", "<title>Jobs | Datina</title>"),
    (">Saltar al contenido<", ">Skip to content<"),
    ('aria-label="Temas principales"', 'aria-label="Main topics"'),
    (">Temas<", ">Topics<"), ("<summary>Temas", "<summary>Topics"),
    (">Provincias<", ">Provinces<"), ("<summary>Provincias", "<summary>Provinces"),
    (">Historias<", ">Stories<"), ("<summary>Historias", "<summary>Stories"),
    (">Herramientas<", ">Tools<"), ("<summary>Herramientas", "<summary>Tools"),
    (">Menú<", ">Menu<"),
    ('aria-label="Buscar en Datina"', 'aria-label="Search Datina"'), (">Buscar en Datina<", ">Search Datina<"),
    ('title="Buscar (tecla /)"', 'title="Search (press /)"'),
    ('placeholder="Tema, provincia o pregunta"', 'placeholder="Topic, province or question"'),
    ('title="Ver todo el país"', 'title="Show all of Argentina"'), (">Ver todo el país<", ">Show all of Argentina<"),
    # grupos y secciones, en la barra, los menús, la fila de secciones, las migas y el pie
    (">Personas y bienestar<", ">People and well-being<"), (">Trabajo y economía<", ">Jobs and the economy<"),
    (">Estado y sociedad<", ">Government and society<"), (">Territorio y recursos<", ">Land and resources<"),
    (">Población<", ">Population<"), (">Migraciones<", ">Migration<"), (">Salud<", ">Health<"), (">Educación<", ">Education<"),
    (">Diagnóstico educativo<", ">School assessments<"), (">Pobreza y hogares<", ">Poverty and households<"),
    (">Trabajo<", ">Jobs<"), (">Economía<", ">Economy<"), (">Precios y actividad<", ">Prices and output<"),
    (">Sector privado<", ">Private sector<"), (">Construcción y vivienda<", ">Construction and housing<"),
    (">Cuentas públicas<", ">Public finances<"), (">Sector externo<", ">Trade<"), (">Turismo<", ">Tourism<"),
    (">Instituciones políticas<", ">Political institutions<"), (">Justicia<", ">Courts<"), (">Seguridad<", ">Crime and safety<"),
    (">Energía<", ">Energy<"), (">Petróleo y gas<", ">Oil and gas<"), (">Movilidad<", ">Transportation<"),
    (">Naturaleza y ambiente<", ">Nature and environment<"),
    (">Tu provincia<", ">Your province<"), (">Ordenar las 24<", ">Rank the 24<"), (">Departamentos<", ">Departments<"),
    (">Las 24 jurisdicciones<", ">The 24 jurisdictions<"), (">CABA<", ">Buenos Aires City<"),
    (">Artículos<", ">Articles<"), (">Datos destacados<", ">Key figures<"), (">Laboratorio<", ">Lab<"),
    (">La Corte Suprema<", ">The Supreme Court<"), (">Curiosidades<", ">Curiosities<"),
    (">Historias con datos<", ">Data stories<"),
    (">Cruces<", ">Compare indicators<"), (">Elecciones por mesa<", ">Election results by polling station<"),
    (">Rutas comerciales<", ">Trade routes<"), (">Migración interna<", ">Internal migration<"),
    (">Catálogo de datos<", ">Data catalog<"), (">Consultas con IA<", ">Ask the data<"),
    (">Sobre nosotros<", ">About<"), (">Cómo se hace<", ">How it is made<"), (">De dónde salen los datos<", ">Where the data comes from<"),
    (">Usar los datos<", ">Using the data<"), (">Explorador de relaciones<", ">Source map<"), (">Contacto<", ">Contact<"),
    (">Las 24 Argentinas en números<", ">The 24 Argentinas in numbers<"),
    ('aria-label="Secciones"', 'aria-label="Sections"'), ('aria-label="Ubicación"', 'aria-label="You are here"'),
    # la cabecera de la página
    ('<p class="tema-nombre" style="view-transition-name:t-trabajo">Jobs</p>', '<p class="tema-nombre" style="view-transition-name:t-trabajo">Jobs</p>'),
    ('data-corta="¿Cuánto empleo registrado hay?">¿Cuánto empleo registrado hay en cada provincia y cuánto se gana?',
     'data-corta="How many registered jobs?">How many registered jobs does each province have, and what do they pay?'),
    ("La página abre con el empleo asalariado registrado en el sector privado de cada provincia, que se cuenta cada mes con los registros de la "
     "seguridad social. Le siguen el salario promedio, el tiempo que llevan los asalariados en su empleo, las personas que cobran el seguro de "
     "desempleo y lo que exporta cada provincia por habitante. Las finanzas de cada provincia están en",
     "The page opens with registered private-sector employment in each province, counted every month from social security records. Then come "
     "the average salary, how long employees have held their jobs, the number of people on unemployment insurance and each province's exports "
     "per resident. Each province's budget is under"),
    # empleo
    ("¿Cuánto empleo privado registrado hay en cada provincia?", "How many people have a registered private-sector job in each province?"),
    ('aria-label="Medida"', 'aria-label="Measure"'), ('aria-label="Vista"', 'aria-label="View"'),
    (">Cada 100 habitantes<", ">Per 100 residents<"), (">Variación en 12 meses<", ">12-month change<"),
    ('<span class="c-bueno">En verde</span>, donde el empleo creció. <span class="c-malo">En rojo</span>, donde cayó.',
     '<span class="c-bueno">Green</span>: employment grew. <span class="c-malo">Red</span>: it fell.'),
    ("Fuente: SIPA, publicado por la Subsecretaría de Programación Macroeconómica. Se actualiza cada mes.",
     "Source: SIPA, published by the Undersecretariat for Macroeconomic Programming. Updated monthly."),
    (">Descargar tabla (CSV)<", ">Download table (CSV)<"),
    ("<span>Artículos con este dato:</span>", "<span>Articles that use this figure:</span>"),
    ("<span>Artículo con este dato:</span>", "<span>Article that uses this figure:</span>"),
    (">¿Qué es la coparticipación y cuánto recibe cada provincia?<", ">What is federal revenue sharing, and how much does each province get?<"),
    (">¿Las provincias que más exportan por habitante tienen más empleo privado registrado?<",
     ">Do the provinces that export the most per resident have more registered private-sector jobs?<"),
    # salarios
    ("¿Dónde se gana más en un empleo privado registrado?", "Where do registered private-sector jobs pay the most?"),
    (">Por provincia<", ">By province<"), (">Mes a mes<", ">Month by month<"),
    ("Fuente: Observatorio de Empleo y Dinámica Empresarial (OEDE), Secretaría de Trabajo, Ministerio de Capital Humano, con datos del Sistema "
     "Integrado Previsional Argentino (SIPA), e INDEC, índice de precios al consumidor. Se actualiza cada tres meses.",
     "Source: Employment and Business Dynamics Observatory (OEDE), Secretariat of Labor, Ministry of Human Capital, with data from the Integrated "
     "Argentine Pension System (SIPA), and INDEC, consumer price index. Updated every three months."),
    (">¿Cuánto compra hoy un salario comparado con otros años?<", ">How much does a salary buy today compared with other years?<"),
    # desocupación
    ("¿Cuánta gente busca trabajo y no consigue en cada ciudad?", "How many people in each city are looking for work and can't find it?"),
    (">Por ciudad<", ">By city<"), (">Evolución<", ">Over time<"),
    ("Fuente: INDEC, Encuesta Permanente de Hogares, mercado de trabajo, tasas e indicadores socioeconómicos. Se actualiza cada tres meses.",
     "Source: INDEC, Permanent Household Survey (EPH), labor market rates and socioeconomic indicators. Updated every three months."),
    (">Por aglomerado (CSV)<", ">By urban area (CSV)<"), (">Total de los 31, por trimestre (CSV)<", ">All 31 combined, by quarter (CSV)<"),
    (">¿Dónde tienen más empleo las mujeres?<", ">Where are women most likely to have a job?<"),
]
for es, en in TEXTOS:
    if es not in h and en not in h:
        print("no está:", es[:80])
    h = h.replace(es, en)
(salida / "trabajo.html").write_bytes(h.encode("utf8"))
print("muestra en", salida)
