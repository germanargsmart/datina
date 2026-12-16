# Prepara las fotos de noche y la luz del reflector del reel de homicidios. Los originales se bajan a mano de las direcciones que
# están en src/estilo/licencias.ts (gotica-callao, gotica-corrientes y gotica-cuba) y se guardan como callao.jpg, corrientes.jpg y
# cuba.jpg. Uso, desde video/: python scripts/fotos-noche-homicidios.py CARPETA_DE_LOS_ORIGINALES
import sys
from pathlib import Path
import numpy as np
from PIL import Image
V=Path(".");G=Path(sys.argv[1])
rng=np.random.default_rng(7);W,A=1188,2112
def ruido(w,h,oct=6):
    r=np.zeros((h,w))
    for k in range(oct):
        n=2**(k+2);g=Image.fromarray((rng.random((max(2,n*h//w),n))*255).astype("uint8")).resize((w,h),Image.BICUBIC);r+=np.asarray(g)/255/2**k
    return (r-r.min())/(r.max()-r.min())
def noche(im,neg,bla,gam,dst,vin=.75,techo=1):
    a=np.asarray(im.convert("L").resize((W,A),Image.LANCZOS)).astype(float)/255
    lo,hi=np.quantile(a,[neg,bla]);a=np.clip((a-lo)/(hi-lo),0,1)**gam
    y,x=np.mgrid[0:A,0:W];d=np.hypot((x/W-.5)*1.25,(y/A-.5));a*=1-vin*np.clip(d-.18,0,1)**1.1*1.6
    a*=np.clip(techo+(1-techo)*(y/A)/.55,0,1)
    a=np.clip(a+rng.normal(0,.03,a.shape),0,1)
    rgb=np.stack([a*.93,a*.98,a*1.04],-1)
    Image.fromarray((np.clip(rgb,0,1)*255).astype("uint8")).save(V/f"public/imagenes/{dst}.webp",quality=86,method=5)
def corta(im,cx,y0,y1):
    w=(y1-y0)*W/A;return im.crop((round(cx-w/2),y0,round(cx+w/2),y1))
c=Image.open(G/"callao.jpg").convert("RGB");print(c.size)
noche(corta(c,1152,0,c.size[1]),.2,.995,2.1,"gotica-callao",.75,.3)
k=Image.open(G/"corrientes.jpg").convert("RGB");noche(corta(k,k.size[0]*.476,0,k.size[1]),.35,.995,1.25,"gotica-corrientes")
u=Image.open(G/"cuba.jpg").convert("RGB");x0,x1=780,2180
cielo=u.crop((x0,0,x1,640)).resize((W,1330),Image.BICUBIC);ciu=u.crop((x0,560,x1,1560)).resize((W,round(1000*W/1400)),Image.LANCZOS)
L=Image.new("RGB",(W,A));L.paste(cielo,(0,0));y=A-ciu.size[1];ms=Image.new("L",ciu.size,255);mm=np.full((ciu.size[1],W),255.);mm[:70]=np.linspace(0,255,70)[:,None];L.paste(ciu,(0,y),Image.fromarray(mm.astype("uint8")))
noche(L,.12,.997,1.35,"gotica-cuba",.6)
# el disco de luz sobre las nubes: 1200 px, radio 440
n=ruido(1200,1200);yy,xx=np.mgrid[0:1200,0:1200];r=np.hypot(xx-600,yy-600)
b=r+(n-.5)*3;den=1/(1+np.exp((b-440)/3));halo=.7*np.exp(-np.clip(r-440,0,None)/38)*(r>=430)
luz=.72+.42*(n-.35)-.16*(r/440)**2;col=np.stack([255*np.clip(luz+.06,0,1),190*np.clip(luz+.02,0,1),28*np.clip(luz,0,1)],-1)
al=np.clip(np.maximum(den,halo*(1-den)),0,1)*np.clip((600-r)/60,0,1)
Image.fromarray(np.dstack([col,al*255]).clip(0,255).astype("uint8"),"RGBA").save(V/"public/texturas/reflector.webp",quality=88)
