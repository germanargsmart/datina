import sys; sys.argv=[sys.argv[0],sys.argv[1]]
exec(open(sys.argv[1]+'/armar.py',encoding='utf-8').read())
md=open(R+'video/COMO_TRABAJAMOS.md',encoding='utf-8').read()
md=re.sub(r'\*Dibujo:.*?(?=El sitio funciona casi solo)','',md,flags=re.S)
rec=re.search(r'## El recorrido de un dato\n+(.*?)\n+(?=## )',md,re.S); parrafo=rec.group(1).strip(); md=md.replace(rec.group(0),'')
md=md.replace('las otras pestañas','las otras partes').replace('Las otras pestañas','Las otras partes').replace('pestaña','parte')
md=re.sub(r'^# Cómo trabajamos en Datina\n+30 dic 2026 · Datina\n','# Cómo trabajamos\n',md)
assert 'pestaña' not in md and 'Dibujo' not in md
D=Doc('Cómo trabajamos'); B=leer(md)
marcas={'Cómo trabajamos':'trabajo','Reglas de guion':'guion','Fuentes':'fuentes','Infraestructura, motor y skills':'motor','Para ordenar':'ordenar'}
portada(D,'Cómo trabajamos en Datina','Infraestructura, recorrido de trabajo, reglas y fuentes. 30 de diciembre de 2026',
 'Este documento cuenta cómo se hace Datina, desde el dato oficial hasta el reel publicado: quién hace cada paso, con qué herramienta, qué reglas valen hoy y qué falta ordenar.',
 [('El recorrido de un dato','recorrido','El diagrama completo, en una hoja'),('Cómo trabajamos','trabajo','Dónde vive cada cosa y el paso a paso del sitio, los reels y los carruseles'),
  ('Reglas de guion','guion','Qué se cuenta, cómo se dicen las cifras y qué se prueba antes de grabar'),('Fuentes','fuentes','De dónde salen los datos, las imágenes, la música y las referencias'),
  ('Infraestructura, motor y skills','motor','Las piezas del sitio y de los videos, y con qué trabaja Claude'),('Para ordenar','ordenar','Lo pendiente, las licencias y las decisiones abiertas')])
D.pie(D.d.sections[0],Cm(16.6))
s2=D.d.add_section(WD_SECTION.NEW_PAGE); D.pagina(s2,True); s2.different_first_page_header_footer=False; D.pie(s2,Cm(26.5))
D.tit(1,T('El recorrido de un dato'),'recorrido',salto=False).paragraph_format.space_after=Pt(6)
D.par(T(parrafo+' Los carruseles siguen el mismo camino, sin la voz.')).paragraph_format.space_after=Pt(6)
p=D.d.add_paragraph(); p.paragraph_format.space_after=Pt(0); p.paragraph_format.line_spacing=1; p.paragraph_format.alignment=AL.CENTER
q=p.add_run().add_picture(S+'/diagrama.png',width=Pt(712)); q._inline.docPr.set('descr','Diagrama de flujo. El sitio: fuentes oficiales, bajar, ordenar, control de datos, 372 tablas, armar y publicar en datina.com.ar. Los reels: idea, cifras de las tablas, guion, pruebas, tu aprobación, voz, cuadros fijos, tu elección de estilo, video, texto y fecha, tu sí para publicar, Instagram y X, archivo y métricas, que mejoran el próximo reel.')
s3=D.d.add_section(WD_SECTION.NEW_PAGE); D.pagina(s3); s3.different_first_page_header_footer=False; D.pie(s3,Cm(16.6))
i=0; intro=False
for b in B:
    if b['t']=='Header' and b['c'][0]==1:
        D.tit(1,b['c'][2],marcas[plano(b['c'][2])],salto=i>0); i+=1; intro=True
    elif intro and b['t']=='Para': caja_intro(D,b['c']); intro=False
    else: intro=False; D.bloques([b])
assert i==5
D.d.save(S+'/como-trabajamos.docx')
