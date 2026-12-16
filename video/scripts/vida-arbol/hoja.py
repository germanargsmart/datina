# python hoja.py SALIDA ANCHO img...
import sys; from PIL import Image
a=int(sys.argv[2]); I=[Image.open(p).convert("RGB") for p in sys.argv[3:]]; I=[i.resize((a,i.height*a//i.width),Image.LANCZOS) for i in I]
o=Image.new("RGB",(a*len(I)+8*(len(I)-1),max(i.height for i in I)),"white")
for k,i in enumerate(I): o.paste(i,(k*(a+8),0))
o.save(sys.argv[1])
