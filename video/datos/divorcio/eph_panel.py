# Seguimiento de las mismas personas un año después (EPH, INDEC). Uso: python -I eph_panel.py CARPETA, después de eph_hijos.py, que arma CARPETA/chico
import pandas as pd,numpy as np,sys,time,glob,os
sys.stdout.reconfigure(encoding='utf-8'); S=sys.argv[1]; t0=time.time()
k=['CODUSU','NRO_HOGAR','COMPONENTE']; L=[]
for a in sorted(glob.glob(S+'/chico/*.csv')):
    x=pd.read_csv(a); x['p']=os.path.basename(a)[:6]
    hij=x[(x.CH03==3)&(x.CH06<18)].groupby(k[:2]).size().rename('hijos'); x=x.join(hij,on=k[:2]); x['hijos']=x.hijos.fillna(0)
    L.append(x[(x.CH06>=18)&x.CH07.between(1,5)])
d=pd.concat(L,ignore_index=True); print(len(d),round(time.time()-t0),'s')
d['t']=d.p.str[:4].astype(int)*4+d.p.str[5].astype(int)-1
def tasa(x,b):
    W=x.PONDERA.sum(); v=(x.PONDERA*b).sum()/W; e=(x.PONDERA*(b-v)).groupby(x.CODUSU).sum(); return '%.1f±%.1f'%(100*v,196*np.sqrt((e**2).sum())/W)
z=d[(d.p.str[:4]=='2025')&(d.CH07==3)]
for s,n in ((1,'V'),(2,'M')):
    y=z[z.CH04==s]; q=y[y.CH03==1]; print('separados 2025',n,'n',len(y),'jefes',tasa(y,(y.CH03==1)*1),'jefes con hijo menor en casa',tasa(y,((y.CH03==1)&(y.hijos>0))*1))
    y=y[y.CH06.between(30,49)]; print('   de 30 a 49',len(y),'jefes con hijo menor en casa',tasa(y,((y.CH03==1)&(y.hijos>0))*1))
print('repetidas',d.duplicated(k+['t']).sum())
b=d[k+['t','CH04','CH06','CH07']].copy(); b['t']-=4; T=set(b.t)
m=d[d.t.isin(T)].merge(b,on=k+['t'],how='left',suffixes=('','_b'))
m['ok']=(m.CH04==m.CH04_b)&(m.CH06_b-m.CH06).between(-1,3)
E={1:'conviven',2:'casados',3:'separados',4:'viudos',5:'solteros'}
for o in E:
    for s,n in ((1,'V'),(2,'M')):
        y=m[(m.CH07==o)&(m.CH04==s)]; w=y[y.ok]; print('eran',E[o],n,'n',len(y),'reencontrados %.1f%%'%(100*y.ok.mean()),{E[q]:tasa(w,(w.CH07_b==q)*1) for q in E})
m=m[m.ok&(m.CH07==3)]
for per,zz in (('todo',m),('hasta 2019',m[m.p<'2019T3']),('desde 2021',m[m.p>='2021'])):
    for a1,a2 in ((18,120),(30,49),(50,69)):
        for s,n in ((1,'V'),(2,'M')):
            y=zz[(zz.CH04==s)&zz.CH06.between(a1,a2)]; print(per,a1,a2,n,len(y),'un año después en pareja',tasa(y,y.CH07_b.isin([1,2])*1))
print(round(time.time()-t0),'s')
