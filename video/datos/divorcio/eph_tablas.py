# Pasa a las dos tablas publicables lo que calcula eph_calculo.py. Desde la raíz: python video/datos/divorcio/eph_tablas.py CARPETA
import pandas as pd,re,sys
S=sys.argv[1]+'/'; t=open('scripts/02_procesar.py',encoding='utf-8').read()
i=t.index('EPH_CAP = {'); j=t.index('EPH_OTROS = {')
A={}
for blk in (t[i:t.index('\n}',i)],t[j:t.index('}',j)]):
    for c,p,n in re.findall(r'(\d+): \("([\d,]+)", "([^"]+)"',blk): A[int(c)]=(p,n)
assert len(A)==32
r=pd.read_csv(S+'agl.csv'); assert set(r.cod)==set(A)
r['provincia_indec']=r.cod.map(lambda c:A[c][0]); r['aglomerado']=r.cod.map(lambda c:A[c][1])
F='INDEC, EPH, promedio de los cuatro trimestres de 2025, personas de 14 años o más, cálculo propio'
o=r[['cod','provincia_indec','aglomerado','pct','margen','personas','pob14','casos','casado','unido']].copy()
o.columns=['codigo_aglomerado','provincia_indec','aglomerado','separados_divorciados_pct','margen_95_puntos','separados_divorciados_personas','poblacion_14_o_mas','respuestas_sin_ponderar','casados_pct','unidos_pct']
o['fuente']=F
o.to_csv('video/datos/divorcio/eph_separados_aglomerados_2025.csv',index=False,encoding='utf-8',lineterminator='\n')
q=pd.read_csv(S+'serie.csv').rename(columns={'p':'trimestre','unido':'unidos_pct','casado':'casados_pct','sepdiv':'separados_divorciados_pct','viudo':'viudos_pct','soltero':'solteros_pct','sepdiv_miles':'separados_divorciados_miles','pob14_miles':'poblacion_14_o_mas_miles'})
q['fuente']='INDEC, EPH, 31 aglomerados, personas de 14 años o más, cálculo propio'
q.to_csv('video/datos/divorcio/eph_estado_conyugal_serie.csv',index=False,encoding='utf-8',lineterminator='\n')
print(o.iloc[:,1:8].to_string(index=False))
