"""Café o yerba (29/12/2026): arma las tablas de la maqueta, las fichas y el guion desde crudo/. Uso: python -I armar.py RAIZ_DEL_REPO"""
import json,sys,csv,collections,re,html,os
from pathlib import Path
R=Path(sys.argv[1]); D=R/'video/datos/cafe-yerba'; C=D/'crudo'
VERDE=["09011110","09011190","09011200"];TOST=["09012100","09012200"];SOL=["21011110","21011190"];PREP=["21011200"];YER=["09030010","09030090"]
CAFE=VERDE+TOST+SOL; ANIOS=range(2002,2026)
pob=collections.Counter()
for r in csv.DictReader(open(C/'indec_poblacion_edad_1979_2021.csv',encoding='utf-8-sig')): pob[int(r['anio'])]+=int(float(r['pob']))
pob.update({2022:46135579,2023:46214462,2024:46301743,2025:46387098})   # INDEC, proyecciones base Censo 2022 (las del sitio)
yer=collections.Counter(); mes=collections.Counter(); hoja=[]
for r in csv.DictReader(open(R/'datos/crudo/sspmi_yerba_mate.csv',encoding='latin-1')):
    a=int(r['indice_tiempo'][:4])
    if r['variable_id']=='242': yer[a]+=float(r['valor'] or 0); mes[a]+=1
    if r['variable_id']=='237' and a==2025 and float(r['valor'] or 0)>0: hoja.append(dict(codigo=r['alcance_id'],departamento=r['alcance_nombre'],toneladas=float(r['valor'])))
def leer(t,a,q): return json.load(open(C/f'indec/{t}_{a}_{q}.json',encoding='utf-8'))
def tot(t,a):
    q='totalImported' if t=='import' else 'totalExported'; return {r['product']['id']:r['weight'] for r in leer(t,a,q)}
def esc(n,filas):
    with open(D/n,'w',encoding='utf-8',newline='\n') as f:
        w=csv.DictWriter(f,list(filas[0]),lineterminator='\n'); w.writeheader(); w.writerows(filas)
s=lambda d,k:sum(d.get(c,0) for c in k)
an=[]; pa=[]
for a in ANIOS:
    i,e=tot('import',a),tot('export',a)
    for t in('import','export'):
        for r in leer(t,a,'allCountries'):
            pa.append(dict(anio=a,flujo=t,ncm=r['product']['id'],pais=r['country']['name'].strip(),iso2=r['country'].get('iso2'),kg=round(r['weight'],2),usd=round(r['amount'],2),confidencial=int(bool(r.get('isConfidential')))))
        # lo que suman los países es el total que da el INDEC
        x=sum(p['kg'] for p in pa if p['anio']==a and p['flujo']==t); y=sum(tot(t,a).values())
        assert abs(x-y)<=max(1,y*1e-6),(a,t,x,y)
    c=s(i,CAFE)-s(e,CAFE); cp=c+s(i,PREP)-s(e,PREP); y=yer[a] if mes[a]==12 else None
    an.append(dict(anio=a,poblacion=pob[a],yerba_kg=y and round(y),cafe_kg=round(c),cafe_con_preparaciones_kg=round(cp),yerba_kg_hab=y and round(y/pob[a],4),cafe_kg_hab=round(c/pob[a],4),cafe_con_prep_kg_hab=round(cp/pob[a],4),
      yerba_exportada_kg=round(s(e,YER)),yerba_importada_kg=round(s(i,YER)),cafe_verde_kg=round(s(i,VERDE)-s(e,VERDE)),cafe_tostado_kg=round(s(i,TOST)-s(e,TOST)),cafe_soluble_kg=round(s(i,SOL)-s(e,SOL))))
esc('anual.csv',an); esc('indec_paises.csv',pa); esc('hoja_verde_departamentos_2025.csv',sorted(hoja,key=lambda h:-h['toneladas']))
P={(r['countryiso3code'],int(r['date'])):r['value'] for r in json.load(open(C/'banco_mundial_poblacion.json',encoding='utf-8'))[1]}
def wits(t,c,a):
    o=[]
    for tr in re.findall(r'<tr[^>]*>(.*?)</tr>',(C/f'{t}_{c}_{a}.html').read_text('utf-8','replace'),re.S):
        x=[html.unescape(re.sub('<[^>]+>','',v)).strip() for v in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>',tr,re.S)]
        if len(x)>=9 and x[5]=='World': assert x[4]==str(a) and x[2]=='090300'; o.append(x)
    return float(o[0][7].replace(',','')) if o and o[0][7] else None
mu=[]
for a in(2023,2024,2025):
    y=yer[a]; mu.append(dict(pais='Argentina',anio=a,kg=round(y),poblacion=P['ARG',a],kg_hab=round(y/P['ARG',a],4),metodo='salida de molino al mercado interno (INYM)'))
    for n,c in(('Uruguay','URY'),('Chile','CHL')):
        i,e=wits('imp',c,a),wits('exp',c,a)
        if i: mu.append(dict(pais=n,anio=a,kg=round(i-(e or 0)),poblacion=P[c,a],kg_hab=round((i-(e or 0))/P[c,a],4),metodo='importado menos exportado (ONU, por WITS)'))
    for n,c,i2 in(('Siria','SYR','SY'),):
        k=sum(p['kg'] for p in pa if p['anio']==a and p['flujo']=='export' and p['iso2']==i2 and p['ncm'] in YER)
        mu.append(dict(pais=n,anio=a,kg=round(k),poblacion=P[c,a],kg_hab=round(k/P[c,a],4),metodo='lo que le vendió la Argentina (INDEC): Siria no informa'))
    if a<2025:
        i=wits('imp','LBN',a); mu.append(dict(pais='Líbano',anio=a,kg=round(i),poblacion=P['LBN',a],kg_hab=round(i/P['LBN',a],4),metodo='importado (ONU, por WITS)'))
esc('paises.csv',mu)
u=an[-1]; assert u['anio']==2025 and 0.6<=u['cafe_kg_hab']<=1,'freno del plan'
print(u)
for n in('Argentina','Uruguay','Chile','Siria','Líbano'):
    v=[m['kg_hab'] for m in mu if m['pais']==n]; print(n,round(sum(v)/len(v),2),len(v),'años',round(sum(m['kg'] for m in mu if m['pais']==n)/len(v)/1e6,1),'M kg')
print('departamentos',len(hoja),'nombres',[(h['departamento'],h['codigo'],round(h['toneladas'])) for h in sorted(hoja,key=lambda h:-h['toneladas'])][:8], round(sum(h['toneladas'] for h in hoja)))
