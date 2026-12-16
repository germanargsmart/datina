import base64,sys,html
S=sys.argv[1]
f=base64.b64encode(open(S+'/fuentes/package/files/montserrat-latin-wght-normal.woff2','rb').read()).decode()
W,H=757,452
CW,G,X0=91,15,15   # ancho de caja, separación, margen izquierdo
BH=78
def cx(i): return X0+i*(CW+G)
Y=[34,184,334]       # comienzo de cada fila de cajas
o=[]
def flecha(d,col='#2C74B5',dash=False):
    o.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="1.6" stroke-linejoin="round" marker-end="url(#{"p" if col=="#2C74B5" else "n"})"{" stroke-dasharray=\"4 3\"" if dash else ""}/>')
def caja(i,r,t,ls,k='c'):
    x,y=cx(i),Y[r]; fo,bo={'c':('#fff','#74ACDF'),'v':('#FDF0CC','#F6B40E'),'f':('#2C74B5','#2C74B5')}[k]
    col='#fff' if k=='f' else '#1B2430'
    o.append(f'<rect x="{x}" y="{y}" width="{CW}" height="{BH}" rx="7" fill="{fo}" stroke="{bo}" stroke-width="1.4"/>')
    n=1+len(ls); y0=y+BH/2-(n-1)*14/2+4
    o.append(f'<text x="{x+CW/2}" y="{y0}" font-weight="700" fill="{col}">{t}</text>')
    for j,l in enumerate(ls): o.append(f'<text x="{x+CW/2}" y="{y0+14*(j+1)}" fill="{col}">{l}</text>')
def rombo(i,r,a,b,k):
    x,y=cx(i),Y[r]; m=5
    fo,bo=('#F6B40E','#B27A00') if k=='vos' else ('#DCEBF8','#2C74B5')
    o.append(f'<path d="M{x-m} {y+BH/2} L{x+CW/2} {y-m} L{x+CW+m} {y+BH/2} L{x+CW/2} {y+BH+m} Z" fill="{fo}" stroke="{bo}" stroke-width="1.4" stroke-linejoin="round"/>')
    o.append(f'<text x="{x+CW/2}" y="{y+BH/2-3}" font-weight="700">{a}</text><text x="{x+CW/2}" y="{y+BH/2+11}" font-weight="700">{b}</text>')
def der(i,r,ri=False,rf=False):
    a=cx(i)+CW+(5 if ri else 0); b=cx(i+1)-(5 if rf else 0); y=Y[r]+BH/2; flecha(f'M{a} {y} H{b-1}')
def izq(i,r,ri=False,rf=False):
    a=cx(i)-(5 if ri else 0); b=cx(i-1)+CW+(5 if rf else 0); y=Y[r]+BH/2; flecha(f'M{a} {y} H{b+1}')
def rot(x,y,t,a='middle',c='#1B2430',w=600): o.append(f'<text x="{x}" y="{y}" text-anchor="{a}" fill="{c}" font-weight="{w}">{t}</text>')
# bandas
o.append(f'<rect x="2" y="2" width="{W-4}" height="140" rx="10" fill="#EEF5FC"/><rect x="2" y="150" width="{W-4}" height="300" rx="10" fill="#F6F7F9"/>')
rot(cx(0),21,'EL SITIO: corre casi solo','start','#1F5E97',700)
rot(cx(0),171,'LOS REELS','start','#1F5E97',700);rot(cx(1)+CW/2+12,171,'Tres paradas donde decidís vos','start','#1F5E97',700)
# fila 1
caja(0,0,'Fuentes',['oficiales:','INDEC, Salud','y 79 más'])
caja(1,0,'Bajar',['Los días 5, 15','y 23, solo'])
caja(2,0,'Ordenar',['Todo con el','mismo formato'])
rombo(3,0,'¿Datos','bien?','auto')
caja(4,0,'Tablas',['372 tablas','controladas'],'f')
caja(5,0,'Armar',['Páginas,','gráficos y','pruebas'])
caja(6,0,'El sitio',['datina.com.ar'],'f')
der(0,0);der(1,0);der(2,0,rf=True);der(3,0,ri=True);der(4,0);der(5,0)
rot(cx(3)+CW/2,136,'No: se frena todo',c='#7F5500')
# tablas -> cifras
ym=157
flecha(f'M{cx(4)+CW/2} {Y[0]+BH} V{ym} H{cx(1)+CW/2} V{Y[1]-1}'.replace(f'V{ym} H',f'V{ym-11} H'))
# fila 2
caja(0,1,'1. Idea',['Elegís una o','traés la tuya'],'v')
caja(1,1,'2. Cifras',['Salen de','las tablas'])
caja(2,1,'3. Guion',['Una pregunta','y un hilo'])
caja(3,1,'4. Pruebas',['Lectores en','frío y un','economista'])
rombo(4,1,'¿Va el','guion?','vos')
caja(5,1,'5. Voz',['Se graba en','ElevenLabs'])
caja(6,1,'6. Cuadros',['fijos, en dos','o tres estilos'])
der(0,1);der(1,1);der(2,1);der(3,1,rf=True);der(4,1,ri=True);der(5,1)
yb=Y[1]+BH
flecha(f'M{cx(4)+CW/2} {yb+5} V{yb+24} H{cx(2)+CW/2} V{yb+1}','#B27A00',True)
rot((cx(2)+cx(4)+CW)/2,yb+19,'No: se reescribe',c='#7F5500')
# baja a fila 3
xa=cx(6)+CW/2
flecha(f'M{xa-14} {yb} V{Y[2]+3}')
flecha(f'M{xa+14} {Y[2]+3} V{yb+1}','#B27A00',True)
rot(xa+20,yb+42,'No','start','#7F5500')
# fila 3, de derecha a izquierda
rombo(6,2,'¿Qué','estilo?','vos')
caja(5,2,'7. Video',['Animación','y sonido'])
caja(4,2,'8. Texto',['y fecha de','publicación'])
rombo(3,2,'¿Se','publica?','vos')
caja(2,2,'Sale',['en Instagram','y en X'],'f')
caja(1,2,'9. Archivo',['Drive y copia','privada'])
caja(0,2,'10. Métricas',['Envíos y','guardados'])
izq(6,2,ri=True);izq(5,2);izq(4,2,rf=True);izq(3,2,ri=True);izq(2,2);izq(1,2)
yt=Y[2]-5
flecha(f'M{cx(3)+CW/2} {yt} V{yt-15} H{cx(5)+CW/2} V{Y[2]-1}','#B27A00',True)
rot((cx(3)+cx(5)+CW)/2,yt-20,'No: se corrige',c='#7F5500')
flecha(f'M{cx(0)+CW/2} {Y[2]} V{yb+1}')
rot(cx(0)+CW/2+8,Y[2]-37,'Lo aprendido','start'); rot(cx(0)+CW/2+8,Y[2]-23,'mejora el próximo','start')
# leyenda
ly=437
def ley(x,fo,bo,t,ro=False):
    o.append(f'<path d="M{x} {ly-4} l8 -8 l8 8 l-8 8 Z" fill="{fo}" stroke="{bo}"/>' if ro else f'<rect x="{x}" y="{ly-11}" width="16" height="13" rx="3" fill="{fo}" stroke="{bo}"/>')
    o.append(f'<text x="{x+22}" y="{ly}" text-anchor="start">{t}</text>')
ley(16,'#F6B40E','#B27A00','Decidís vos',True);ley(135,'#DCEBF8','#2C74B5','Controla un programa',True)
ley(312,'#fff','#74ACDF','Lo hace Claude o un programa');ley(545,'#2C74B5','#2C74B5','Queda guardado o publicado')
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="M" font-size="11" text-anchor="middle" fill="#1B2430"><defs>
<marker id="p" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#2C74B5"/></marker>
<marker id="n" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#B27A00"/></marker></defs>{"".join(o)}</svg>'''
open(S+'/diagrama.html','w',encoding='utf-8').write(f'<!doctype html><meta charset=utf-8><style>@font-face{{font-family:M;src:url(data:font/woff2;base64,{f});font-weight:100 900}}body{{margin:0;background:#fff}}svg{{display:block}}</style>{svg}')
