import csv
D='datos/transporte/'
def w(n,cab,fs):
    with open(D+n,'w',encoding='utf8',newline='') as f:
        c=csv.writer(f,lineterminator='\n'); c.writerow(cab); c.writerows(fs)
s={}
for r in csv.reader(open('../datos/crudo/ciam_superficie_provincias.csv',encoding='utf8'),delimiter=';'):
    if len(r)>1 and r[1].isdigit(): s[r[0].strip().split(',')[0]]=int(r[1])
s['CABA']=s['Ciudad Autónoma de Buenos Aires']; s['Tierra del Fuego']=21571
R=list(csv.reader(open(D+'provincias.csv',encoding='utf8'))); c=R[0]
if 'km2' not in c:
    i=c.index('pavimento_nac_mas_prov')
    w('provincias.csv',c+['km2','pavimento_cada_1000_km2'],[r+[s[r[1]],round(int(r[i])/s[r[1]]*1000,1) if r[i] else ''] for r in R[1:]])
    for d,n in sorted([(round(int(r[i])/s[r[1]]*1000,1),r[1]) for r in R[1:] if r[i]],reverse=True): print(n,d,end=' | ')
ops=[('Ferrosur Roca',2231,880),('FEPSA',2339,2780),('NCA',2356,2394),('Belgrano (Trenes Argentinos Cargas)',4233,3329),('Urquiza (Trenes Argentinos Cargas)',1108,1633),('San Martín (Trenes Argentinos Cargas)',2230,2984),('Tren Patagónico',1303,466)]
print(sum(o[1] for o in ops),sum(o[2] for o in ops))
w('vias_por_operador_2025.csv',['operador','km_en_explotacion','km_sin_operacion','total','fuente'],[(*o,o[1]+o[2],'CNRT, datos generales de cargas 2025') for o in ops])
cr=[(1940,4566,'CEPAL','',''),(1950,7322,'CEPAL',42865,'Müller'),(1960,9699,'CEPAL',43923,'Müller'),(1970,20778,'CEPAL',39905,'Müller'),(1980,26475,'CEPAL',34011,'Müller'),(1990,28309,'CEPAL',31793,'Benedetti'),(1996,29327,'CEPAL','',''),(1998,'','',29478,'Benedetti'),(2023,37269,'CAMARCO','',''),(2025,'','',15799,'CNRT, solo vías de carga en explotación: otra definición')]
w('rutas_y_vias_cruce.csv',['anio','pavimento_nacional_km','fuente_rutas','vias_km','fuente_vias'],cr)
nac=[(1989,27700,33200,'Vialidad, libro historiográfico, p. 186','no'),(1996,29327,33557,'CEPAL','sí el nacional'),(2002,31081,38797,'UTN, cuadro 3.1, año aproximado','no'),(2009,34192,42041,'CAMARCO, plan, p. 23','no'),(2012,35214,42003,'Revista Vial','no'),(2014,36556,43551,'Ministerio de Agricultura, con Vialidad y CVF','no'),(2023,37269,48457,'CAMARCO y Consejo Vial Federal','sí')]
w('rutas_pavimento_nacional_y_provincial.csv',['anio','nacional_km','provincial_km','suma_propia_km','fuente','cotejado_con_el_original'],[(a,b,c,b+c,f,k) for a,b,c,f,k in nac])
