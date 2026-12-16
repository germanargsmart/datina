from base_geo import *
import csv
D=pickle.load(open('geo/capas.pkl','rb')); en=provs(D)
OUT=sys.argv[1]
S={'Ciudad Autónoma de Buenos Aires':'CABA'}
s=lambda n:S.get(n,(n or 'fuera').split(',')[0])
F=json.load(open('geo/rn.json',encoding='utf8'))['features']
A=[f for f in F if f['properties']['Sentido']=='A' and f['properties']['RTN'].isdigit()]
r=por_prov(A,en,lambda p:p['RTN']); T=defaultdict(dict)
for (n,c),k in r.items(): T[c][s(n)]=T[c].get(s(n),0)+k
# orden de las provincias a lo largo de la ruta: progresiva media
pos=defaultdict(lambda:[0,0])
for f in A:
    p=f['properties']; m=((p.get('Progresiva_Inicial') or 0)+(p['Progresiva_Final'] or 0))/2
    for l in lineas(f):
        a=l[len(l)//2]; q=pos[(p['RTN'],s(en(*a[:2])))]; q[0]+=m*L(f); q[1]+=L(f)
fs=[]
for c in sorted(T,key=lambda c:-sum(T[c].values())):
    o=sorted([n for n in T[c] if T[c][n]>=1 and n!='fuera'],key=lambda n:(pos[(c,n)][0]/pos[(c,n)][1]) if pos[(c,n)][1] else 1e9)
    for n in o: fs.append((c.lstrip('0'),n,round(T[c][n],1)))
    if c.lstrip('0') in '40 3 9 12 34 7 14 188 11 38 33 5 8 22 95'.split(): print(c,round(sum(T[c].values())),[(n,round(T[c][n])) for n in o], 'fuera',round(T[c].get('fuera',0)))
with open(OUT+'/rutas_nacionales_por_provincia.csv','w',encoding='utf8',newline='') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['ruta','provincia','km_medidos_en_la_capa']); w.writerows(fs)
G=json.load(open('geo/ffcc.json',encoding='utf8'))['features']; print(len(F),len(A),list(F[0]['properties']))
r=por_prov(G,en,lambda p:p['nam'].encode('latin1','ignore').decode('utf8','ignore') if 'Ã' in p['nam'] else p['nam']); T=defaultdict(dict)
for (n,c),k in r.items(): T[c][s(n)]=T[c].get(s(n),0)+k
for c in T: print(c,round(sum(T[c].values())),[(n,round(k)) for n,k in sorted(T[c].items(),key=lambda t:-t[1]) if k>=5])
