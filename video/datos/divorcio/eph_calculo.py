# Separados y divorciados de la EPH. Necesita CARPETA/eph/manifiesto.csv y las bases del INDEC, que no van al repositorio. python eph_calculo.py CARPETA
import pandas as pd, numpy as np, sys
B=sys.argv[1]+'/eph/'; O=sys.argv[1]+'/'
m=pd.read_csv(B+'manifiesto.csv'); print(list(m.columns))
rc=[c for c in m.columns if 'txt' in c.lower() or 'ruta' in c.lower()][0]
L=[]
for p,r in zip(m.iloc[:,0],m[rc]):
    d=pd.read_csv(r,sep=';',decimal=',',low_memory=False,usecols=['CODUSU','NRO_HOGAR','ANO4','TRIMESTRE','AGLOMERADO','CH04','CH06','CH07','PONDERA'])
    d['p']=f"{d.ANO4[0]}T{d.TRIMESTRE[0]}"; assert d.p[0]==p,(d.p[0],p); L.append(d)
d=pd.concat(L); a=d[(d.CH06>=14)&d.CH07.between(1,5)].copy()
a['ag']=a.AGLOMERADO.replace({32:'GBA',33:'GBA'}) if 0 else a.AGLOMERADO
for k,n in {1:'unido',2:'casado',3:'sepdiv',4:'viudo',5:'soltero'}.items(): a[n]=a.PONDERA*(a.CH07==k)
C=['unido','casado','sepdiv','viudo','soltero']
def pct(g): 
    s=g[C+['PONDERA']].sum(); return s
g=a.groupby('p')[C+['PONDERA']].sum(); q=(100*g[C].div(g.PONDERA,axis=0)).round(2); q['sepdiv_miles']=(g.sepdiv/1e3).round(0); q['pob14_miles']=(g.PONDERA/1e3).round(0)
print(q)
for s in (1,2):
    h=a[a.CH04==s].groupby('p')[C+['PONDERA']].sum(); print('sexo',s,(100*h.sepdiv/h.PONDERA).round(1).to_dict())
def tasa(x):  # razón con error por conglomerado (vivienda)
    W=x.PONDERA.sum(); p=x.sepdiv.sum()/W
    e=(x.sepdiv-p*x.PONDERA).groupby(x.CODUSU).sum(); return 100*p,100*1.96*np.sqrt((e**2).sum())/W
y=a[a.ANO4==2025]
print('2025 total',tasa(y), 'miles prom',y.sepdiv.sum()/4e3)
y=y.assign(ed=pd.cut(y.CH06,[13,29,39,49,59,69,200],labels=['14-29','30-39','40-49','50-59','60-69','70+']))
for (e,s),x in y.groupby(['ed','CH04'],observed=True): print(e,s,[round(v,1) for v in tasa(x)])
R=[]
for k,x in y.groupby('AGLOMERADO'):
    t,me=tasa(x); w=x.PONDERA.sum()
    R.append((k,round(t,2),round(me,2),round(x.sepdiv.sum()/4),round(w/4),int((x.CH07==3).sum()),round(100*x.casado.sum()/w,2),round(100*x.unido.sum()/w,2)))
r=pd.DataFrame(R,columns=['cod','pct','margen','personas','pob14','casos','casado','unido']).sort_values('pct',ascending=False)
print(r.to_string(index=False)); r.to_csv(O+'agl.csv',index=False); q.to_csv(O+'serie.csv')
