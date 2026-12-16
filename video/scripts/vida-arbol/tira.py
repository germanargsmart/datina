import sys; from PIL import Image
# python tira.py SALIDA COLUMNAS ANCHO img...
o, c, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); F = sys.argv[4:]; h = w*16//9; B = Image.new('RGB', (c*(w+5), -(-len(F)//c)*(h+5)), 'white')
for i, f in enumerate(F): B.paste(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS), ((i % c)*(w+5), (i//c)*(h+5)))
B.save(o)
