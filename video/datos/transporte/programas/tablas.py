import fitz,re,csv,os,pickle,sys
sys.path.insert(0,'.')
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
def w(n,cab,fs):
    with open(f'{OUT}/{n}','w',encoding='utf8',newline='') as f:
        c=csv.writer(f,lineterminator='\n'); c.writerow(cab); c.writerows(fs)
p=fitz.open('vial/plan.pdf')[26]; pts=[]
ej=[d['rect'] for d in p.get_drawings() if d['type']=='s' and d['rect'].width>300]
y0=max(r.y0 for r in ej); y1=min(r.y0 for r in ej); x0=min(r.x0 for r in ej); x1=max(r.x1 for r in ej)
for d in p.get_drawings():
    r=d['rect']
    if d['type']=='f' and 2<r.width<6: pts.append((1935+((r.x0+r.x1)/2-x0)/(x1-x0)*75,((r.y0+r.y1)/2-y0)/(y1-y0)*35000))
pav={round(a):round(k,-1) for a,k in pts}; print(len(pts),len(pav)); print([ (round(a,2)) for a,_ in pts][:8]); print(pav)
CAM='https://biblioteca.camarco.org.ar/wp-content/uploads/2016/02/PLAN-DE-INFRAESTRUCTURA-DE-TRANSPORTE-TERRESTRE.pdf'
fie=[]
for l in open('u8/webfetch-1797998200659-evjrud.txt',encoding='utf8'):
    m=re.match(r'\s*(19[4-8]\d)\s+(\d\d\.\d{3})\s',l)
    if m and int(m[1])!=1976: fie.append((int(m[1]),int(m[2].replace('.',''))))
via=dict(fie); via[1948]=42838; via[1976]=39779
for a in sorted(set(pav)&set(via)): print(a,int(pav[a]),via[a],end=' | ')
pickle.dump((pav,via),open('series.pkl','wb'))
