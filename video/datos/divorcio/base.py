# Arma divorcios_por_provincia.csv y divorcio_quien_registra.csv. Se corre a mano desde la raíz: python video/datos/divorcio/base.py
import csv,sys,re
sys.stdout.reconfigure(encoding='utf-8')
D='video/datos/divorcio/'
P={'02':'CABA','06':'Buenos Aires','10':'Catamarca','14':'Córdoba','18':'Corrientes','22':'Chaco','26':'Chubut','30':'Entre Ríos','34':'Formosa','38':'Jujuy','42':'La Pampa','46':'La Rioja','50':'Mendoza','54':'Misiones','58':'Neuquén','62':'Río Negro','66':'Salta','70':'San Juan','74':'San Luis','78':'Santa Cruz','82':'Santa Fe','86':'Santiago del Estero','90':'Tucumán','94':'Tierra del Fuego'}
U={'sf':'https://www.justiciasantafe.gov.ar/index.php/poder-judicial/institucional/estadisticas-poder-judicial-santa-fe/',
'cba':'https://cgee.justiciacordoba.gob.ar/tableros-dinamicos/3/','er':'https://tablero.jusentrerios.gov.ar/','lp':'https://datos.justicialapampa.gob.ar/',
'mi':'https://www.jusmisiones.gov.ar/images/Archivos/Oficina-Estadisticas/Boletin-Estadistico-%d.pdf','ch':'https://www.justiciachaco.gov.ar/archivos/biblioteca/memorias/MEMORIA_ANUAL_%d.pdf',
'fo25':'https://jusformosa.gob.ar/fx/estadisticas/InformeAnual2025.pdf','fo23':'https://www.jusformosa.gob.ar/fx/estadisticas/historico/2023/InformeEstadisticoAnual2023.pdf',
'sj':'https://www.jussanjuan.gov.ar/control-de-gestion-y-calidad-judicial/indicadores-de-gestion-jurisdiccional-publicos/',
'sjr1':'https://www.0264noticias.com.ar/noticias/2025/01/02/71066-en-2024-hubo-mas-divorcios-que-matrimonios-en-san-juan-y-las-parejas-siguen-apostando-por-las-uniones-convivenciales',
'sjr2':'https://www.canal13sanjuan.com/san-juan/en-lo-que-va-del-2026--los-matrimonios-crecieron-un-70--en-san-juan_a6ad0cd6f7c6277e88ccc16a1',
'se25':'https://www.jussantiago.gov.ar/web/files/estadisticas/2025/JUZGADOS%20DE%20FAMILIA%202025.pdf','se19':'https://www.jussantiago.gov.ar/web/files/estadisticas/2019/5.3%20Juzgados%20de%20Familia%20Capital%20y%20Banda.pdf',
'ct':'https://juscatamarca.gob.ar/wp-content/uploads/2025/09/MEMORIA-2024-CORTE-DE-JUSTICIA-1.pdf','ctr':'https://www.elancasti.com.ar/informacion-general/este-ano-se-casaron-475-parejas-y-se-disolvieron-445-matrimonios-catamarca-n567179',
'ju':'https://www.todojujuy.com/jujuy/en-jujuy-crecieron-73-los-divorcios-hubo-300-separaciones-mas-un-ano-n281178','lr':'https://luzriojananoticias.com.ar/nota/2502/principal.php',
'mz':'https://www.elsol.com.ar/?p=2172616','mz2':'https://diariondi.com/mas-divorcios-menos-bodas-y-menos-nacimientos-el-nuevo-mapa-social-que-dejo-mendoza-en-2025/','mir':'https://www.elterritorio.com.ar/noticias/2025/03/12/849930-el-ano-pasado-la-cifra-de-casamientos-duplico-a-la-de-divorcios-en-misiones',
'rn':'https://justicia.ar/novedades/3998/2026/04/subieron-los-divorcios-en-rio-negro-durante-2025-se-registraron-1277-tramites','rn23':'https://www.noticiasnqn.com.ar/noticias/2024/04/12/294781-cada-vez-mas-divorcios-en-rio-negro-el-ultimo-ano-hubo-1529-sentencias-para-ponerle-fin-al-matrimonio',
'sa':'https://www.salta.gob.ar/prensa/noticias/hasta-mayo-de-este-anio-se-inscribieron-alrededor-de-700-divorcios-en-el-registro-civil-96719',
'sfr':'https://www.lacapital.com.ar/la-ciudad/hasta-aca-llegamos-rosario-hay-un-divorcio-cada-cuatro-horas-n10165453.html','sfr2':'https://www.santafe.gob.ar/noticias/noticia/282051/',
'nq':'https://www.garanon.net/informes/reporte_aj_no_penal_nqn_%d.pdf','nqr':'https://www.lmneuquen.com/los-casamientos-logran-triplicar-los-divorcios-neuquen-n714448','nq03':'https://www.neuqueninforma.gob.ar/noticias/2013/05/14/28959-evolucion-de-divorcios-y-matrimonios-en-la-ultima-decada-en-neuquen',
'pba':'https://catalogo.datos.gba.gob.ar/dataset/matrimonios','caba':'https://www.estadisticaciudad.gob.ar/eyc/wp-content/uploads/2024/12/DivMat.xlsx','uni':'https://www.unidiversidad.com.ar/menos-casamientos-mas-uniones-civiles-y-una-cantidad-estable-de-divorcios',
'tu':'https://www.lagaceta.com.ar/nota/927642/actualidad/pandemia-trajo-mas-bodas-divorcios-tucuman.html','lp13':'https://www.laarena.com.ar/la-ciudad/2014-2-2-7-18-0-los-concubinatos-en-2013-cuadruplicaron-a-los-casamientos'}
E,J='Ejecutivo','Justicia'; R=[]
def a(c,y,per,pod,cu,amb,v,tipo,comp,url,nota=''): R.append([c,P[c],y,per,pod,cu,amb,v,tipo,comp,url,nota])
an='año completo'; pr='provincia'; ci='causas ingresadas'; ins='inscripciones en el Registro Civil'; of='oficial'; ps='prensa'
for l in csv.DictReader(open(D+'divorcios_argentina.csv',encoding='utf-8')):
    if l['territorio'].startswith('Ciudad'): a('02',int(l['anio']),an,E,ins,'ciudad',int(l['divorcios']),of,'sí',U['caba'])
    elif 'Provincia' in l['territorio'] or l['territorio']=='Buenos Aires':
        n=int(l['anio']); a('06',n,'enero a noviembre' if n==2026 else an,E,ins,pr,int(l['divorcios']),of if n>=2020 else ps,'sí',U['pba'] if n>=2020 else 'https://www.lanacion.com.ar/sociedad/efecto-pandemia-en-2021-hubo-una-separacion-cada-21-minutos-en-provincia-de-buenos-aires-nid07062022/')
for y,v in {2020:4758,2021:6909,2022:7169,2023:6815,2024:6656,2025:8679}.items(): a('82',y,an,J,ci,pr,v,of,'sí',U['sf'],'Cuadro IV-1-5. Suma de las filas de divorcio de todos los fueros, sin conversiones ni anotaciones.'+(' No se compara con los años anteriores: todas las causas de familia del cuadro subieron 29% ese año (de 58.457 a 75.205), señal de que cambió lo que se cuenta.' if y==2025 else ''))
for y,v in {2022:5796,2023:5950}.items(): a('82',y,an,E,ins,pr,v,ps,'sí',U['sfr'],'Otra nota da 5.915 para 2023.' if y==2023 else '')
a('82',2024,'hasta noviembre',E,ins,pr,5973,ps,'sí',U['sfr'],'No coincide con los 3.999 trámites que informó el gobierno.'); a('82',2024,'hasta el 30 de diciembre',E,'trámites en el Registro Civil',pr,3999,of,'sí',U['sfr2'],'El gobierno aclara que no es el total de parejas que se divorciaron.')
for y,v in {2023:6681,2024:5962,2025:5632,2026:4850}.items(): a('14',y,'hasta el 18 de diciembre' if y==2026 else an,J,ci,pr,v,of,'sí' if y>=2025 else 'no',U['cba'],'Tablero interactivo. Juzgados y oficinas de familia de todas las sedes. Falta confirmar si entran los juzgados del interior que atienden varias materias.')
for y,v in {2020:2035,2021:2218,2022:2341,2023:2447,2024:2036,2025:1713,2026:1466}.items(): a('30',y,'febrero a noviembre' if y==2026 else 'año sin enero',J,ci,pr,v,of,'no',U['er'],'Tablero interactivo, suma propia por mes. A algunos juzgados les faltan meses: puede quedar corta.')
a('30','2017 a 2019','promedio anual',E,'iniciados e inscriptos',pr,2364,ps,'sí',U['uni'])
for y,v in {2021:715,2022:700,2023:636,2024:596,2025:561,2026:372}.items(): a('42',y,'hasta el 22 de diciembre' if y==2026 else an,J,ci,pr,v,of,'no',U['lp'],'Tablero interactivo, suma propia de los juzgados de familia.'+(' Calculado por diferencia.' if y==2021 else ''))
a('42',2013,an,J,'sentencias firmes',pr,532,ps,'no',U['lp13'])
for y,v in {2016:2135,2017:2358,2018:2438,2019:2188,2020:2073,2021:2736,2022:2744,2023:2170,2024:1907,2025:1919}.items(): a('54',y,an,J,ci,pr,v,of,'sí' if y in(2016,2023,2024,2025) else 'no',U['mi']%y)
a('54',2023,an,E,ins,pr,2230,ps,'sí',U['mir']); a('54',2024,an,E,ins,pr,1855,ps,'sí',U['mir'])
a('58',2025,an,J,ci,pr,1355,of,'sí',U['nq']%2025,'Suma propia: 894 de la ciudad de Neuquén y 461 del interior. En Zapala solo figura el divorcio bilateral: es un piso.')
a('58',2024,an,J,ci,'ciudad de Neuquén',906,of,'sí',U['nq']%2024)
for y,v in {2017:623,2018:665,2019:622}.items(): a('58',y,an,E,ins,pr,v,ps,'sí',U['nqr'])
for y,v in zip(range(2003,2013),(398,443,611,733,610,698,588,540,501,390)): a('58',y,an,E,ins,pr,v,of,'no',U['nq03'],'Dirección Provincial de Estadística con datos del Registro Civil.')
for y,v in {2022:1140,2023:1474,2024:1286,2025:1270,2026:1070}.items(): a('70',y,'hasta el 22 de diciembre' if y==2026 else an,J,ci,'juzgados de familia de la capital',v,of,'no',U['sj'],'Tablero interactivo. No se confirmó si falta Jáchal.')
a('70',2024,an,E,ins,pr,1375,ps,'sí',U['sjr1'],'Contradice los 571 de otra nota, del mismo Registro.'); a('70',2024,an,E,'no aclara',pr,571,ps,'sí',U['sjr2'],'Contradice las 1.375 inscripciones de otra nota, del mismo Registro.'); a('70',2025,an,E,'no aclara',pr,462,ps,'sí',U['sjr2'])
for y,v in {2022:1696,2023:1957,2024:2020,2025:2023}.items(): a('22',y,an,J,'causas ingresadas de separación o divorcio con acuerdo',pr,v,of,'sí' if y>=2024 else 'no',U['ch']%y,'No es divorcio puro: incluye separaciones y deja afuera los que no tienen acuerdo, que van en otra fila junto con filiación.')
a('34',2023,an,J,ci,pr,891,of,'sí',U['fo23'],'Suma propia: 641 del Tribunal de Familia y 250 de los juzgados del interior.'); a('34',2025,an,J,ci,pr,776,of,'sí',U['fo25'],'Suma propia: 568 del Tribunal de Familia y 208 de los juzgados del interior.')
a('86',2019,an,J,ci,'Capital y La Banda',969,of,'sí',U['se19'],'Suma propia: 752 unilaterales y 217 bilaterales.'); a('86',2025,an,J,ci,'Capital y La Banda',981,of,'sí',U['se25']); a('86',2025,an,J,'resoluciones definitivas','Capital y La Banda',995,of,'sí',U['se25'])
a('10',2024,an,J,ci,'juzgados de familia de la capital',373,of,'sí',U['ct'],'Mesa de entradas de los tres juzgados. El interior va en cuadros aparte y no se sumó.'); a('10',2024,'hasta octubre',E,'no aclara',pr,445,ps,'sí',U['ctr'])
a('38',2019,an,E,'trámites',pr,327,ps,'sí',U['uni']); a('38',2023,an,E,'no aclara',pr,438,ps,'sí',U['ju']); a('38',2024,an,E,'no aclara',pr,760,ps,'sí',U['ju'])
a('46',2025,'hasta el 22 de diciembre',E,'no aclara',pr,248,ps,'sí',U['lr'])
a('50',2024,an,E,ins,pr,3949,ps,'sí',U['mz2']); a('50',2025,'hasta el 19 de diciembre',E,ins,pr,4592,ps,'sí',U['mz'],'Anotaciones que ordena la Justicia.')
a('62',2014,an,J,'sentencias',pr,1078,ps,'sí',U['rn23']); a('62',2023,an,J,'sentencias',pr,1529,ps,'sí',U['rn23']); a('62',2024,an,J,ci,pr,1240,of,'sí',U['rn']); a('62',2025,an,J,'trámites',pr,1277,of,'sí',U['rn'],'No aclara si son causas iniciadas.')
a('66',2023,an,E,ins,pr,1977,of,'sí',U['sa']); a('66',2024,'enero a mayo',E,ins,pr,764,of,'sí',U['sa'])
a('90',2021,'aproximado',E,'no aclara','San Miguel de Tucumán',900,ps,'sí',U['tu'])
R.sort(key=lambda r:(r[0],r[4],r[5],str(r[2])))
k=[tuple(r[:6])+(r[6],r[3]) for r in R]; assert len(k)==len(set(k)),[x for x in k if k.count(x)>1]
assert not any(';' in str(x) for r in R for x in r)
H=['codigo_indec','territorio','anio','periodo','poder','que_cuenta','ambito','divorcios','tipo_de_fuente','cotejado_con_la_fuente','direccion','nota']
with open(D+'divorcios_por_provincia.csv','w',newline='',encoding='utf-8') as f: w=csv.writer(f,lineterminator='\n'); w.writerow(H); w.writerows(R)
# 24 filas
S={ # registro civil: situación / justicia: situación / más nuevo / observación
'02':('publica','no encontrado',E,'La justicia nacional en lo civil publica causas de familia sin separar divorcios.'),
'06':('publica','no encontrado',E,'La Suprema Corte publica causas de familia sin separar divorcios.'),
'10':('informa a la prensa','publica, parte de la provincia','los dos','La Memoria de la Corte trae los divorcios por juzgado.'),
'14':('no encontrado','publica',J,'El informe del Registro Civil de 2022 no se pudo abrir.'),
'18':('no encontrado','solo un porcentaje',J,'14,8% de las causas de familia, de marzo de 2022 a marzo de 2023, por prensa. Las memorias dieron error o están en imagen.'),
'22':('no encontrado','publica, mezclado con separaciones',J,'El Registro Civil solo dio un porcentaje de sus trámites.'),
'26':('dice que no lleva la cuenta','no encontrado','ninguno','Solo 192 causas en Comodoro Rivadavia, primer semestre de 2015, por prensa.'),
'30':('informa a la prensa','publica',J,''),
'34':('no encontrado','publica',J,''),
'38':('informa a la prensa','no encontrado',E,'La Justicia publica estadística penal y de audiencias.'),
'42':('no encontrado','publica',J,'Del Registro Civil solo hay cifras de la ciudad de Santa Rosa.'),
'46':('informa a la prensa','no encontrado',E,'El sitio judicial no tiene sección de estadísticas.'),
'50':('informa a la prensa','no encontrado',E,'La Memoria judicial 2024 no trae divorcios.'),
'54':('informa a la prensa','publica',J,'Es de las pocas con cifra de los dos poderes para el mismo año: 1.907 causas y 1.855 inscripciones en 2024.'),
'58':('publicó hasta 2012, después por prensa','publica',J,''),
'62':('informa a la prensa, aproximado','publica',J,'El Registro habló de unos 1.000 por año en 2020.'),
'66':('informa en el sitio del gobierno','no encontrado',E,'La Justicia publica ingresos por juzgado, sin materia.'),
'70':('informa a la prensa, con cifras que se contradicen','publica, la capital','los dos',''),
'74':('no encontrado','no encontrado','ninguno',''),
'78':('no encontrado','no encontrado','ninguno','El portal de estadística judicial pide usuario y clave.'),
'82':('informa, con cifras que se contradicen','publica',J,'La Justicia tiene la serie más completa. 2025 no se compara con 2024: el cuadro entero de familia subió 29%.'),
'86':('no encontrado','publica, Capital y La Banda',J,''),
'90':('informa a la prensa, solo la capital','no encontrado','ninguno','La Dirección de Estadística publica matrimonios y no divorcios. La cifra que hay es de la ciudad.'),
'94':('no encontrado','no encontrado','ninguno','')}
W=[]
for c,(rc,ju,q,o) in S.items():
    def ult(p):
        x=[r for r in R if r[0]==c and r[4]==p and r[2]!=2026 and r[3]!='enero a mayo']
        if not x: return ['','','','','']
        m=max((r[2] for r in x),key=lambda v:int(str(v)[-4:])); y=[r for r in x if r[2]==m]; y.sort(key=lambda r:(r[3]!=an,)); y=y[0]; return [y[2],y[7],y[5],y[6] if y[3]==an else y[6]+', '+y[3],y[10]]
    W.append([c,P[c],rc]+ult(E)+[ju]+ult(J)+[q,o])
assert len(W)==24 and [w[0] for w in W]==list(P)
for w in W: # coherencia entre las dos tablas
    if w[8]=='no encontrado': assert w[9]=='',w
    if w[2]=='no encontrado': assert w[3]=='',w
HH=['codigo_indec','territorio','registro_civil']+['registro_'+x for x in('anio','divorcios','que_cuenta','ambito','direccion')]+['justicia']+['justicia_'+x for x in('anio','divorcios','que_cuenta','ambito','direccion')]+['quien_da_el_dato_mas_nuevo','observacion']
with open(D+'divorcio_quien_registra.csv','w',newline='',encoding='utf-8') as f: w=csv.writer(f,lineterminator='\n'); w.writerow(HH); w.writerows(W)
for w in W: print(w[1],'|',w[2],w[3],w[4],'|',w[8],w[9],w[10],'|',w[14])
import collections; print(len(R),collections.Counter(w[14] for w in W),collections.Counter(r[9] for r in R))
