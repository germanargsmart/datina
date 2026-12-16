"""La canasta de supermercado de PobrezaCanasta (public/collage/canasta/canasta.png), modelada e iluminada en Blender.
Sin fotos ni marcas de nadie: todo se dibuja acá. Se corre una sola vez, con azar de semilla fija.
Uso, desde video/, con un Python que tenga bpy y pillow (pip install bpy pillow, fuera del repositorio):
  python scripts/canasta-3d.py [lado en píxeles, 1500] [muestras, 160]"""
import math
import random
import sys
import tempfile
from pathlib import Path

import bpy
from mathutils import Vector, noise
from PIL import Image, ImageDraw, ImageFont

VIDEO = Path(__file__).resolve().parent.parent
SALE = VIDEO / "public/collage/canasta/canasta.png"
LETRA = next((VIDEO.parent / "scripts/fuentes").glob("*.ttf"))
LADO = int(sys.argv[1]) if len(sys.argv) > 1 else 1500
MUESTRAS = int(sys.argv[2]) if len(sys.argv) > 2 else 160
random.seed(7)
TMP = Path(tempfile.mkdtemp())

bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene


def rgb(h):
    v = [int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v], 1)


def material(nombre, color, rug=0.45, brillo=0.0, trans=0.0, grano=0.0, escala=6.0, color2=None, imagen=None, metal=0.0, sub=0.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = rgb(color)
    b.inputs["Roughness"].default_value = rug
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = brillo
    b.inputs["Transmission Weight"].default_value = trans
    b.inputs["Subsurface Weight"].default_value = sub
    if color2 or grano:
        co = n.new("ShaderNodeTexCoord")
        ru = n.new("ShaderNodeTexNoise")
        ru.inputs["Scale"].default_value = escala
        ru.inputs["Detail"].default_value = 8
        l.new(co.outputs["Object"], ru.inputs["Vector"])
        if color2:
            r = n.new("ShaderNodeValToRGB")
            r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.36, 0.64
            r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = rgb(color), rgb(color2)
            l.new(ru.outputs["Fac"], r.inputs["Fac"])
            l.new(r.outputs["Color"], b.inputs["Base Color"])
        if grano:
            bu = n.new("ShaderNodeBump")
            bu.inputs["Strength"].default_value = grano
            bu.inputs["Distance"].default_value = 0.05
            l.new(ru.outputs["Fac"], bu.inputs["Height"])
            l.new(bu.outputs["Normal"], b.inputs["Normal"])
    if imagen:
        t = n.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(str(imagen))
        l.new(t.outputs["Color"], b.inputs["Base Color"])
    return m


def objeto(nombre, malla, mat, lugar=(0, 0, 0), giro=(0, 0, 0), escala=(1, 1, 1), suave=True, redondeo=0.0):
    o = bpy.data.objects.new(nombre, malla)
    esc.collection.objects.link(o)
    o.location, o.rotation_euler, o.scale = lugar, [math.radians(g) for g in giro], escala
    if mat:
        o.data.materials.append(mat)
    if redondeo:
        d = o.modifiers.new("r", "BEVEL")
        d.width, d.segments, d.limit_method = redondeo, 4, "ANGLE"
    if suave and hasattr(malla, "polygons"):
        for p in malla.polygons:
            p.use_smooth = True
    return o


def tubo(nombre, puntos, radio, mat, cerrado=False, radios=None):
    c = bpy.data.curves.new(nombre, "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", radio, 6, True
    s = c.splines.new("NURBS" if not cerrado else "POLY")
    s.points.add(len(puntos) - 1)
    for i, p in enumerate(puntos):
        s.points[i].co = (*p, 1)
        s.points[i].radius = radios[i] if radios else 1
    s.use_cyclic_u = cerrado
    if not cerrado:
        s.use_endpoint_u, s.order_u = True, 4
    return objeto(nombre, c, mat, suave=False)


def caja(x, y, z):  # centrada en x e y, apoyada en z = 0, con la etiqueta en la cara de adelante (-y)
    m = bpy.data.meshes.new("caja")
    v = [(sx * x / 2, sy * y / 2, sz) for sz in (0, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    m.from_pydata(v, [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    uv = m.uv_layers.new()
    for p in m.polygons:
        for k, li in enumerate(p.loop_indices):
            u = [(0, 0), (1, 0), (1, 1), (0, 1)][k]
            uv.data[li].uv = u if p.index in (2, 3, 4, 5) else (0.02 + 0.02 * u[0], 0.5 + 0.02 * u[1])
    return m


def torno(perfil, n=64):
    v, f = [], []
    for r, z in perfil:
        v += [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n), z) for k in range(n)]
    for i in range(len(perfil) - 1):
        f += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
    m = bpy.data.meshes.new("torno")
    m.from_pydata(v, [], f)
    return m


def bulto(rx, ry, rz, deforma=0.05, fr=1.4, sem=0.0, n=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=1)
    o = bpy.context.object
    m = o.data.copy()
    bpy.data.objects.remove(o)
    for v in m.vertices:
        k = 1 + deforma * noise.noise(v.co * fr + Vector((sem, sem * 2, 0)))
        v.co = Vector((v.co.x * rx * k, v.co.y * ry * k, v.co.z * rz * k))
    return m


def etiqueta(nombre, ancho, alto, fondo, dibuja):
    im = Image.new("RGB", (ancho, alto), fondo)
    dibuja(ImageDraw.Draw(im), lambda t: letra(t), ancho, alto)
    p = TMP / f"{nombre}.png"
    im.save(p)
    return p


def letra(t):
    f = ImageFont.truetype(str(LETRA), t)
    try:
        f.set_variation_by_axes([{b"Weight": 900, b"Width": 75}.get(e["name"], e["default"]) for e in f.get_variation_axes()])
    except Exception:
        pass
    return f


# ---------- la canasta: plástico rojo, con rejas, borde ancho y dos manijas de alambre
AB, AT, FB, FT, H = 1.72, 2.12, 1.08, 1.42, 1.62  # medio ancho y medio fondo, abajo y arriba, y alto


def anillo(z, radio=0.34, n=10, afuera=0.0):
    k = z / H
    a, b = AB + (AT - AB) * k + afuera, FB + (FT - FB) * k + afuera
    p = []
    for cx, cy, a0 in ((a - radio, b - radio, 0), (-a + radio, b - radio, 90), (-a + radio, -b + radio, 180), (a - radio, -b + radio, 270)):
        p += [(cx + radio * math.cos(math.radians(a0 + 90 * i / n)), cy + radio * math.sin(math.radians(a0 + 90 * i / n)), z) for i in range(n + 1)]
    return p


ROJO = material("plástico", "#c3171f", rug=0.32, brillo=0.25, sub=0.03)


def pared(z0, z1, grosor=0.05, afuera=0.0):
    a, b = anillo(z0, afuera=afuera), anillo(z1, afuera=afuera)
    n = len(a)
    m = bpy.data.meshes.new("pared")
    m.from_pydata(a + b, [], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    o = objeto("pared", m, ROJO)
    s = o.modifiers.new("g", "SOLIDIFY")
    s.thickness = grosor
    d = o.modifiers.new("r", "BEVEL")
    d.width, d.segments, d.limit_method = 0.012, 3, "ANGLE"


pared(0.0, 0.26, 0.07)
pared(0.82, 0.96, 0.06)
pared(1.34, H, 0.07)
tubo("borde", anillo(H, afuera=0.045), 0.062, ROJO, cerrado=True)
tubo("borde2", anillo(1.36, afuera=0.02), 0.03, ROJO, cerrado=True)
m = bpy.data.meshes.new("fondo")
m.from_pydata(anillo(0.02), [], [tuple(range(len(anillo(0.02))))])
objeto("fondo", m, ROJO, suave=False)
# las rejas: varillas chatas entre las franjas
abajo, arriba = anillo(0.2, n=12), anillo(1.4, n=12)


def recorrer(p, paso):
    largo, q = 0, []
    falta = paso / 2
    for i in range(len(p)):
        a, b = Vector(p[i]), Vector(p[(i + 1) % len(p)])
        d = (b - a).length
        while falta <= d:
            q.append((i, falta / d, a.lerp(b, falta / d), (b - a).normalized()))
            falta += paso
        falta -= d
    return q


for i, k, pa, tg in recorrer(abajo, 0.155):
    pb = Vector(arriba[i]).lerp(Vector(arriba[(i + 1) % len(arriba)]), k)
    nor = Vector((tg.y, -tg.x, 0)) * -0.03
    w = tg * 0.034
    v = [pa - w, pa + w, pb + w, pb - w, pa - w + nor, pa + w + nor, pb + w + nor, pb - w + nor]
    m = bpy.data.meshes.new("varilla")
    m.from_pydata(v, [], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)])
    objeto("varilla", m, ROJO, suave=False, redondeo=0.008)
METAL = material("alambre", "#c9ccd1", rug=0.2, metal=1.0)
AGARRE = material("agarre", "#1c1d21", rug=0.5)
for lado, alza in ((-1, 0.62), (1, 0.95)):  # la de adelante, recostada sobre el borde, y la de atrás, levantada
    xs, zt = AT - 0.36, H + alza
    yb = lado * (FT - 0.02)
    yt = lado * (FT + 0.42) if lado < 0 else FT - 0.42
    if lado < 0:
        zt = H - 0.62
        yt = -(FT + 0.16)
    pts = [(-xs, yb, H - 0.02), (-xs, yb, H), (-xs, (yb + yt) / 2 - (0.06 if lado < 0 else 0), (H + zt) / 2), (-xs + 0.05, yt, zt), (-xs + 0.32, yt, zt), (0, yt, zt), (xs - 0.32, yt, zt), (xs - 0.05, yt, zt), (xs, (yb + yt) / 2 - (0.06 if lado < 0 else 0), (H + zt) / 2), (xs, yb, H), (xs, yb, H - 0.02)]
    tubo("manija", pts, 0.033, METAL)
    tubo("agarre", [(-0.62, yt, zt), (-0.3, yt, zt), (0.3, yt, zt), (0.62, yt, zt)], 0.085, AGARRE)


# ---------- lo que lleva
def leche(d, f, w, h):
    d.rectangle((0, int(h * 0.62), w, h), fill="#2f7fc1")
    d.polygon([(0, int(h * 0.62)), (w * 0.35, h * 0.54), (w * 0.7, h * 0.66), (w, h * 0.57), (w, h * 0.75), (0, h * 0.75)], fill="#2f7fc1")
    d.text((w / 2, h * 0.3), "LECHE", font=f(int(w * 0.3)), fill="#1d4f86", anchor="mm")
    d.text((w / 2, h * 0.43), "ENTERA", font=f(int(w * 0.13)), fill="#1d4f86", anchor="mm")
    d.text((w / 2, h * 0.85), "1 litro", font=f(int(w * 0.17)), fill="#ffffff", anchor="mm")


def yerba(d, f, w, h):
    d.rectangle((0, int(h * 0.2), w, int(h * 0.72)), fill="#f3e6b8")
    d.rectangle((0, int(h * 0.22), w, int(h * 0.235)), fill="#12502f")
    d.rectangle((0, int(h * 0.685), w, int(h * 0.7)), fill="#12502f")
    d.text((w / 2, h * 0.38), "YERBA", font=f(int(w * 0.29)), fill="#12502f", anchor="mm")
    d.text((w / 2, h * 0.55), "MATE", font=f(int(w * 0.29)), fill="#12502f", anchor="mm")
    d.text((w / 2, h * 0.84), "1 kilo", font=f(int(w * 0.16)), fill="#f3e6b8", anchor="mm")


def fideos(d, f, w, h):
    d.rectangle((0, int(h * 0.1), w, int(h * 0.46)), fill="#c5281c")
    d.text((w / 2, h * 0.28), "FIDEOS", font=f(int(w * 0.25)), fill="#fff3cf", anchor="mm")
    for i in range(26):
        d.line((w * (0.06 + 0.035 * i), h * 0.52, w * (0.06 + 0.035 * i), h), fill="#b87a1a", width=3)


L = material("leche", "#ffffff", rug=0.4, imagen=etiqueta("leche", 600, 1100, "#f7f7f4", leche))
objeto("leche", caja(0.72, 0.62, 1.55), L, (-1.22, 0.36, 1.12), (4, 3, 14), redondeo=0.03)
CARTON = material("cartón", "#f4f4f0", rug=0.45)
m = bpy.data.meshes.new("techo")
m.from_pydata([(-0.36, -0.31, 0), (0.36, -0.31, 0), (0.36, 0.31, 0), (-0.36, 0.31, 0), (-0.36, 0, 0.36), (0.36, 0, 0.36), (-0.36, 0, 0.5), (0.36, 0, 0.5)], [], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (4, 5, 7, 6)])
o = objeto("techo", m, CARTON, suave=False)
s = o.modifiers.new("g", "SOLIDIFY")
s.thickness = 0.03
o.parent = bpy.data.objects["leche"]
o.location = (0, 0, 1.545)
Y = material("yerba", "#1b6b3f", rug=0.42, imagen=etiqueta("yerba", 700, 1000, "#1b6b3f", yerba))
objeto("yerba", caja(0.92, 0.5, 1.3), Y, (0.02, 0.16, 1.32), (6, -4, -5), redondeo=0.06)
F = material("fideos", "#e9b449", rug=0.35, brillo=0.3, imagen=etiqueta("fideos", 600, 900, "#e9b449", fideos))
objeto("fideos", caja(0.74, 0.34, 1.15), F, (1.34, 0.46, 1.2), (4, 9, -16), redondeo=0.05)
# el aceite
ACEITE = material("aceite", "#ffc61a", rug=0.08, trans=0.12, brillo=0.8, sub=0.15)
objeto("aceite", torno([(0, 0), (0.27, 0), (0.3, 0.05), (0.3, 0.8), (0.27, 1.0), (0.15, 1.2), (0.11, 1.32), (0.11, 1.46), (0, 1.46)]), ACEITE, (0.78, 0.66, 1.1), (0, 3, 0))
objeto("tapa", torno([(0, 1.42), (0.14, 1.42), (0.14, 1.62), (0.125, 1.65), (0, 1.65)]), material("tapa", "#c3171f", rug=0.4), (0.78, 0.66, 1.1), (0, 3, 0))
# los panes: tres flautas con sus cortes
PAN = material("pan", "#a35716", rug=0.72, grano=0.5, escala=4, color2="#dc9a45")
MIGA = material("corte", "#f0d29a", rug=0.85, grano=0.5, escala=9)
for i, (lx, gy, gz) in enumerate(((-0.62, -20, 4), (-0.4, -8, -8), (-0.72, -32, 16))):
    m = bulto(0.235, 0.215, 1.35, 0.13, 1.6, i * 3.1)
    p = objeto("pan", m, PAN, (lx, 0.72 - 0.08 * i, 1.95 + 0.06 * i), (-4, gy, gz))
    for k in range(5):
        c = objeto("corte", bulto(0.13, 0.035, 0.035, 0.1, 2, k), MIGA)
        c.parent = p
        z = -0.1 + k * 0.29
        r = 0.215 * math.sqrt(max(0, 1 - (z / 1.35) ** 2))
        c.location, c.rotation_euler = (0, -r * 0.99, z), (0, math.radians(38), 0)
# las bananas y lo redondo de adelante
BANANA = material("banana", "#e9bd22", rug=0.5, brillo=0.1, escala=3, color2="#f3cf3f", grano=0.08)
PUNTA = material("punta", "#4c3a16", rug=0.8)
for i in range(4):
    a = math.radians(-26 + i * 15)
    pts = []
    for k in range(9):
        q = math.radians(20 + k * 16)
        x, z = 0.62 * math.cos(q), 0.62 * math.sin(q)
        pts.append((1.02 + x * math.cos(a) * 0.95, -0.62 + 0.62 * math.sin(a) * (k / 8 + 0.35) - 0.12, 1.42 + z * 0.75))
    tubo("banana", pts, 0.115, BANANA, radios=[0.25, 0.72, 0.95, 1, 1, 1, 0.9, 0.55, 0.3])
objeto("cabo", bulto(0.1, 0.12, 0.1, 0.2, 2, 1), PUNTA, (0.47, -0.72, 1.6))
TOMATE = material("tomate", "#c9200f", rug=0.16, brillo=0.7, sub=0.05, escala=1.6, color2="#df3a17")
MANZANA = material("manzana", "#4f9a24", rug=0.2, brillo=0.5, escala=3, color2="#84bd3a")
PAPA = material("papa", "#a97b45", rug=0.85, grano=0.35, escala=7, color2="#c79a5f")
VERDE = material("cabito", "#2d6420", rug=0.7)
for x, y, z, r, mat in ((-0.36, -0.82, 1.6, 0.31, TOMATE), (0.2, -0.86, 1.62, 0.29, TOMATE), (-0.08, -0.5, 1.92, 0.29, TOMATE), (-0.98, -0.8, 1.58, 0.33, MANZANA), (-1.5, -0.62, 1.55, 0.31, MANZANA), (-1.2, -0.5, 1.95, 0.3, MANZANA)):
    objeto("fruta", bulto(r, r, r * 0.87, 0.07, 1.5, x * 5), mat, (x, y, z), (random.uniform(-20, 5), random.uniform(-14, 14), 0))
    for k in range(5 if mat is TOMATE else 1):
        g = math.radians(72 * k)
        if mat is TOMATE:
            tubo("hoja", [(x, y - 0.03, z + r * 0.84), (x + 0.07 * math.cos(g), y - 0.03 + 0.07 * math.sin(g), z + r * 0.9), (x + 0.14 * math.cos(g), y - 0.03 + 0.14 * math.sin(g), z + r * 0.85), (x + 0.18 * math.cos(g), y - 0.03 + 0.18 * math.sin(g), z + r * 0.8)], 0.02, VERDE, radios=[1, 1, 0.8, 0.2])
        else:
            tubo("cabo", [(x, y, z + r * 0.75), (x, y, z + r * 0.85), (x + 0.02, y, z + r), (x + 0.04, y, z + r * 1.12)], 0.016, PUNTA)
for i in range(16):  # las papas: lo de abajo, que se ve por las rejas
    objeto("papa", bulto(0.36, 0.28, 0.26, 0.16, 1.4, i), PAPA, (random.uniform(-1.4, 1.4), random.uniform(-0.75, 0.75), 0.3 + (i % 4) * 0.3), (random.uniform(0, 90), 0, random.uniform(0, 180)))

# ---------- la luz y la cámara: un estudio, de adelante y un poco de arriba
esc.world = bpy.data.worlds.new("m")
esc.world.use_nodes = True
esc.world.node_tree.nodes["Background"].inputs[0].default_value = (0.9, 0.95, 1, 1)
esc.world.node_tree.nodes["Background"].inputs[1].default_value = 0.42
for lugar, tam, pot, col in (((-4.5, -4.5, 7), 3.2, 620, (1, 0.95, 0.88)), ((5, -3.5, 3.2), 4, 170, (0.88, 0.94, 1)), ((1, 5, 5.5), 3, 420, (1, 1, 1))):
    d = bpy.data.lights.new("l", "AREA")
    d.size, d.energy, d.color = tam, pot, col
    o = objeto("l", d, None, lugar)
    o.rotation_euler = (Vector((0, 0, 1.1)) - Vector(lugar)).to_track_quat("-Z", "Y").to_euler()
c = bpy.data.cameras.new("c")
c.lens = 70
co = objeto("c", c, None, (-1.7, -11.2, 4.7))
co.rotation_euler = (Vector((-0.02, 0, 1.52)) - co.location).to_track_quat("-Z", "Y").to_euler()
esc.camera = co
esc.render.engine = "CYCLES"
esc.cycles.device, esc.cycles.samples, esc.cycles.use_denoising, esc.cycles.seed = "CPU", MUESTRAS, True, 7
esc.cycles.use_adaptive_sampling, esc.cycles.adaptive_threshold = True, 0.03
esc.render.film_transparent = True
esc.render.resolution_x, esc.render.resolution_y = LADO, LADO
esc.view_settings.view_transform = "AgX"
esc.view_settings.look = "AgX - Medium High Contrast"
esc.view_settings.exposure = 0.35
esc.render.image_settings.file_format, esc.render.image_settings.color_mode = "PNG", "RGBA"
esc.render.filepath = str(TMP / "sale.png")
bpy.ops.render.render(write_still=True)
im = Image.open(TMP / "sale.png")
im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 3 else 0).getbbox())
SALE.parent.mkdir(parents=True, exist_ok=True)
im.save(SALE, optimize=True)
print("canasta", im.size)
