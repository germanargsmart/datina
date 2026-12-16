import csv,json,re,os,pickle,sys
sys.path.insert(0,'.')
sys.stdout.reconfigure(encoding='utf8')
from base_geo import L
from collections import defaultdict
OUT=sys.argv[1]; REPO=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
def w(n,cab,fs):
    with open(f'{OUT}/{n}','w',encoding='utf8',newline='') as f:
        c=csv.writer(f,lineterminator='\n'); c.writerow(cab); c.writerows(fs)
    print(n,len(fs))
pav,via=pickle.load(open('series.pkl','rb'))
REG='https://www.docutren.com/HistoriaFerroviaria/Alicante1998/pdf/10.pdf'; BEN='https://www.iade.org.ar/system/files/2850-6089-1-sm.pdf'
CES='https://www.economicas.uba.ar/wp-content/uploads/2016/03/N%C2%BA-42-ANTE-UN-NUEVO-CICLO-final.pdf'; CN='https://www.argentina.gob.ar/sites/default/files/datos_generales_de_cargas_-_2025.pdf'
CN23='https://www.argentina.gob.ar/sites/default/files/informe_estadistico_2023_ffcc_cargas_if-2024-34514484-apn-sfgsldcnrt.pdf'
v=[(a,k,'longitud de vía, total de compañías','Regalsky, con Dirección General de Ferrocarriles (1914)',REG) for a,k in [(1863,61),(1875,1956),(1881,2516),(1891,12475),(1900,16563),(1907,22126),(1914,33586)]]
v+=[(a,k,'longitud de la red','Benedetti, con Roccatagliata y Secretaría de Transporte',BEN) for a,k in [(1860,39),(1880,2516),(1890,9432),(1914,33710),(1952,43958),(1960,43923),(1970,41596),(1980,35659),(1990,31793),(1998,29478)]]
v+=[(a,via[a],'extensión de la red de la empresa estatal (desde los ochenta incluye ramales sin servicio)','Müller, CESPA-UBA, tablas 1 a 4',CES) for a in sorted(via)]
v+=[(2023,14332,'red de cargas, vías en explotación, sin Tren Patagónico','CNRT, informe 2023',CN23),(2023,28675,'red de cargas, total, sin Tren Patagónico','CNRT, informe 2023',CN23),(2025,15799,'red de cargas, vías en explotación, con Tren Patagónico (1.303)','CNRT, datos generales 2025',CN),(2025,14467,'red de cargas, vías sin operación, con Tren Patagónico (466)','CNRT, datos generales 2025',CN)]
w('vias_serie.csv',['anio','km','que_cuenta','fuente','direccion'],sorted(v,key=lambda x:(x[3],x[0])))
CEP='https://repositorio.cepal.org/server/api/core/bitstreams/e2c7aee1-dc38-41c2-9237-a6eec4af0c58/content'
CAMP='https://biblioteca.camarco.org.ar/wp-content/uploads/2016/02/PLAN-DE-INFRAESTRUCTURA-DE-TRANSPORTE-TERRESTRE.pdf'
CAM='https://www.camarco.org.ar/wp-content/uploads/2025/04/06-RED-VIAL-Bernardino-Capra-2.pdf'
ce=[(1940,4566,8321,27627,40514),(1950,7322,7401,45921,60643),(1960,9699,14264,33093,57056),(1970,20778,8773,16622,46173),(1980,26475,6808,4538,37821),(1990,28309,6196,3238,37743),(1996,29327,6277,3197,38801),(2023,37269,2918,762,40950)]
for r in ce: assert abs(sum(r[1:4])-r[4])<=2,r
w('rutas_nacionales_superficie.csv',['anio','pavimento_km','ripio_km','tierra_km','total_km','fuente','direccion'],[r+(('CEPAL, cuadro 4, con FIEL y Vialidad',CEP) if r[0]<2000 else ('CAMARCO, con SIG de Vialidad 2023',CAM)) for r in ce])
w('rutas_nacionales_pavimento_anual_aprox.csv',['anio','pavimento_km_aprox','nota','direccion'],[(a,int(k),'leído de la posición de cada punto en el gráfico 1, página 25, con fuente Memorias de Vialidad: aproximado',CAMP) for a,k in sorted(pav.items())])
nac={}; 
for l in '''06 Buenos Aires|4722|0|0|4722
10 Catamarca|1114|46|0|1160
22 Chaco|986|0|0|986
26 Chubut|1927|288|0|2215
14 Córdoba|2729|0|0|2729
18 Corrientes|1754|0|0|1754
30 Entre Ríos|1609|0|0|1609
34 Formosa|1269|39|0|1308
38 Jujuy|749|423|16|1189
42 La Pampa|1448|0|198|1646
46 La Rioja|1904|0|0|1904
50 Mendoza|1865|335|191|2391
54 Misiones|784|0|77|861
58 Neuquén|1466|0|0|1466
62 Río Negro|2043|479|0|2522
66 Salta|1428|282|169|1879
70 San Juan|1193|66|66|1326
74 San Luis|960|0|0|960
78 Santa Cruz|2515|444|0|2959
82 Santa Fe|2505|104|0|2609
86 Santiago del Estero|1435|0|44|1479
94 Tierra del Fuego|302|369|0|670
90 Tucumán|564|42|0|606'''.split('\n'):
    p=l.split('|'); nac[p[0][3:]]=(p[0][:2],)+tuple(map(int,p[1:]))
prov={}
for l in '''Buenos Aires|10346|0|25780|36126
Catamarca|1294|1994|450|3738
Córdoba|5319|2690|8935|16944
Corrientes|865|2869|1462|5196
Chaco|968|456|4710|6134
Chubut|731|1814|2785|5330
Entre Ríos|2029|2830|8757|13616
Formosa|2499|229|1377|4105
Jujuy|469|275|3106|3850
La Pampa|2179|386|5231|7796
La Rioja|1376|2930|1655|5961
Mendoza|2858|3617|5971|12446
Misiones|1395|47|1337|2779
Neuquén|1008|3679|2330|7017
Río Negro|812|3017|1659|5488
Salta|963|2620|2621|6204
San Juan|1706|1978|2388|6072
San Luis|3389|667|4408|8464
Santa Cruz|696|3245|2697|6638
Santa Fe|3911|651|8405|12967
Santiago del Estero|2520|3500|13036|19056
Tierra del Fuego|5|0|718|723
Tucumán|1119|875|147|2141'''.split('\n'):
    p=l.split('|'); prov[p[0]]=tuple(map(int,p[1:])); assert sum(prov[p[0]][:3])==prov[p[0]][3],p
print('nac',[sum(x[i] for x in nac.values()) for i in range(1,5)],'prov',[sum(x[i] for x in prov.values()) for i in range(4)])
ign={}
for l in open('o_tr.txt',encoding='utf8'):
    m=re.match(r'(.+?) \[(\d+), (\d+), (\d+)\]$',l.strip())
    if m: ign[m[1].split(',')[0]]=tuple(int(m[i]) for i in (2,3,4))
sup={}
import glob
for f in glob.glob(REPO+'/datos/**/*superfic*.csv',recursive=True)[:9]: print(f,open(f,encoding='utf8',errors='replace').read(160).replace('\n',' / '))
T=[]
for n in sorted(nac):
    a=nac[n]; b=prov[n]; i=ign[n]; T.append((a[0],n,*a[1:],*b,a[1]+b[0],i[2],i[0],i[1]))
c=ign['Ciudad Autónoma de Buenos Aires']; T.append(('02','CABA','','','','','','','','','',c[2],c[0],c[1]))
w('provincias.csv',['codigo_indec','territorio','nac_pavimento','nac_ripio','nac_tierra','nac_total','prov_pavimento','prov_ripio','prov_tierra','prov_total','pavimento_nac_mas_prov','vias_activas_ign','vias_abandonadas_ign','vias_desmanteladas_ign'],T)
print(sorted([(t[10],t[1]) for t in T if t[10]!=''],reverse=True)); print(sorted([(t[11],t[1],t[12]+t[13]) for t in T],reverse=True))
F=json.load(open('geo/rn.json',encoding='utf8'))['features']; r=defaultdict(float); pf=defaultdict(float)
for f in F:
    p=f['properties']; pf[p['RTN']]=max(pf[p['RTN']],p['Progresiva_Final'] or 0)
    if p['Sentido']=='A': r[p['RTN']]+=L(f)
TM=defaultdict(int)
for l in csv.reader(open('tm.csv',encoding='utf8')): TM[l[0]]=max(TM[l[0]],int(l[1]))
tipo=lambda x:'numerada' if x.isdigit() else ('acceso' if x[0]=='A' else 'variante o tramo con letra')
w('rutas_nacionales_largo.csv',['ruta','tipo','km_medidos_en_la_capa','progresiva_final_km','transito_diario_maximo_2017'],[(k.lstrip('0') if k.isdigit() else k,tipo(k),round(x,1),pf[k],TM.get(k,'')) for k,x in sorted(r.items(),key=lambda t:-t[1])])
rd=lambda f:[l.split() for l in open(f,encoding='utf8') if re.match(r'\d{4} \d',l)]
C={int(x[0]):x for x in rd('w_c.txt')}; P={int(x[0]):x for x in rd('w_p.txt')}; Q=defaultdict(dict)
for l in open('w_l.txt',encoding='utf8'):
    m=re.match(r"\((\d{4}), '(.+?)'\) (\d+) (\d+)$",l.strip())
    if m: Q[int(m[1])][m[2]]=int(m[3])
w('trenes_pasajeros_y_cargas.csv',['anio','meses','cargas_toneladas','cargas_millones_ton_km','pasajeros_pagos_amba','pasajeros_larga_distancia','pasajeros_regionales','pasajeros_turisticos'],[(a,'enero a noviembre' if a==2026 else 'año completo',C.get(a,['','','',''])[1],C.get(a,['','','',''])[2],P.get(a,['',''])[1],*[Q[a].get(k,'') if a in Q else '' for k in ('Larga Distancia','Regional','Turístico')]) for a in range(1993,2027)])
S=[]
for l in open('w_l.txt',encoding='utf8'):
    m=re.match(r"\('(.+?)', '(.+?)', '(.+?)'\) 2025: (\d+) 2026: (\d+) \| ult: \[(.*)\]",l.strip())
    if m and int(m[4])+int(m[5])>0:
        u=re.findall(r"\((\d{4}), '(\w+)', \d+\)",m[6]); S.append((m[1],m[2],m[3].strip(),m[4],m[5],'sí' if u and u[-1]==('2026','Nov') else 'no',' '.join(reversed(u[-1])) if u else ''))
w('trenes_servicios_2025_2026.csv',['tipo','linea','servicio','pasajeros_2025','pasajeros_2026_ene_nov','con_pasajeros_en_noviembre_2026','ultimo_mes_con_pasajeros'],S)
for s in S: print(s)
