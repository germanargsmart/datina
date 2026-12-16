import json,pickle,math,sys,bisect
from collections import defaultdict,Counter
sys.stdout.reconfigure(encoding='utf8')
def h(a,b):
    p1,p2=math.radians(a[1]),math.radians(b[1]);x=math.sin((p2-p1)/2)**2+math.cos(p1)*math.cos(p2)*math.sin(math.radians(b[0]-a[0])/2)**2
    return 12742.018*math.asin(math.sqrt(x))
def lineas(f):
    g=f['geometry']; return g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]
def L(f): return sum(h(a,b) for l in lineas(f) for a,b in zip(l,l[1:]))
def provs(D):
    B=100; idx={}
    for f in D['provincia']:
        g=f['geometry']; ps=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        d=defaultdict(list)
        for p in ps:
            for r in p:
                for a,b in zip(r,r[1:]):
                    y0,y1=sorted((a[1],b[1]))
                    if y1<-56 or y0==y1: continue
                    for k in range(math.ceil(y0*B-.5),math.ceil(y1*B-.5)):
                        y=(k+.5)/B; d[k].append(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))
        for k in d: d[k].sort()
        idx[f['properties']['nam']]=d
    def en(x,y):
        k=math.floor(y*B)
        for n,d in idx.items():
            if k in d and bisect.bisect(d[k],x)%2: return n
        return None
    return en
def por_prov(fs,en,clave):
    r=defaultdict(float)
    for f in fs:
        c=clave(f['properties'])
        for l in lineas(f):
            for a,b in zip(l,l[1:]): r[(en((a[0]+b[0])/2,(a[1]+b[1])/2),c)]+=h(a,b)
    return r
