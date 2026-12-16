import sys,json,subprocess,re
sys.path.insert(0,sys.argv[1]+'/pylib'); S=sys.argv[1]; R='C:/Users/GCBA/Aplicación desarrollo/argentina-en-datos/'
from docx import Document
from docx.shared import Pt,Cm,RGBColor,Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH as AL, WD_TAB_ALIGNMENT as TA
from docx.enum.section import WD_ORIENT,WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement as OE, parse_xml
FU='Montserrat'; AZ='1F5E97'; FUERTE='2C74B5'; TINTA='1B2430'; GRIS='5B6573'
def el(tag,**k):
    e=OE(tag)
    for a,v in k.items(): e.set(qn('w:'+a),str(v))
    return e
def rgb(h): return RGBColor.from_string(h)
class Doc:
    def __init__(s,titulo):
        s.ult=s.antes=None; s.d=d=Document(); s.titulo=titulo; s.bm=0; s.espacio=False
        d.core_properties.title=titulo; d.core_properties.author='Datina'; d.core_properties.language='es-AR'
        for n in ('Normal','Heading 1','Heading 2','Heading 3','Heading 4','Title'):
            st=d.styles[n]; st.font.name=FU; st.font.size=Pt(11)
            rp=st.element.get_or_add_rPr(); rf=rp.find(qn('w:rFonts'))
            for a in list(rf.attrib): del rf.attrib[a]
            for a in ('ascii','hAnsi','cs','eastAsia'): rf.set(qn('w:'+a),FU)
            for x in rp.findall(qn('w:szCs')): rp.remove(x)
            rp.append(el('w:szCs',val=22))
        n=d.styles['Normal']; n.font.color.rgb=rgb(TINTA); pf=n.paragraph_format
        pf.space_after=Pt(8); pf.space_before=Pt(0); pf.line_spacing=1.25; pf.alignment=AL.JUSTIFY
        n.element.get_or_add_rPr().append(el('w:lang',val='es-AR'))
        for nom,c,b,a in (('Heading 1',AZ,0,12),('Heading 2',AZ,20,8),('Heading 3',TINTA,14,5),('Heading 4',GRIS,10,4)):
            h=d.styles[nom]; h.font.bold=True; h.font.italic=False; h.font.color.rgb=rgb(c)
            f=h.paragraph_format; f.space_before=Pt(b); f.space_after=Pt(a); f.keep_with_next=True; f.line_spacing=1.25; f.alignment=AL.JUSTIFY
        d.styles['Heading 1'].paragraph_format.page_break_before=True
        # listas
        num=d.part.numbering_part.element; s.num=num
        for i,(fmt,t0,t1) in enumerate((('bullet','●','○'),('decimal','%1.','%2.'))):
            lv=''
            for l in range(4):
                t=(t0 if l==0 else t1) if fmt=='bullet' else f'%{l+1}.'
                lv+=f'<w:lvl w:ilvl="{l}"><w:start w:val="1"/><w:numFmt w:val="{fmt}"/><w:lvlText w:val="{t}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="{397*(l+1)}" w:hanging="397"/></w:pPr><w:rPr><w:rFonts w:ascii="{FU}" w:hAnsi="{FU}" w:cs="{FU}"/><w:b/><w:color w:val="{FUERTE}"/><w:sz w:val="22"/></w:rPr></w:lvl>'
            a=parse_xml(f'<w:abstractNum xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" w:abstractNumId="{90+i}"><w:multiLevelType w:val="multilevel"/>{lv}</w:abstractNum>')
            num.insert(i,a)
        s.sig=500
        sec=d.sections[0]; s.pagina(sec)
    def pagina(s,sec,ap=False):
        w,h=Cm(21),Cm(29.7)
        sec.orientation=WD_ORIENT.LANDSCAPE if ap else WD_ORIENT.PORTRAIT
        sec.page_width,sec.page_height=(h,w) if ap else (w,h)
        sec.left_margin=sec.right_margin=Cm(1.6 if ap else 2.2)
        sec.top_margin=Cm(1.3 if ap else 2.2); sec.bottom_margin=Cm(1.6 if ap else 2.2)
        sec.header_distance=Cm(.6); sec.footer_distance=Cm(.6 if ap else 1)
    def pie(s,sec,ancho):
        sec.footer.is_linked_to_previous=False; p=sec.footer.paragraphs[0]; p.style=s.d.styles['Normal']
        p.paragraph_format.space_after=Pt(0); p.paragraph_format.alignment=AL.LEFT
        p.paragraph_format.tab_stops.add_tab_stop(ancho,TA.RIGHT)
        r=p.add_run('Datina · '+s.titulo+'\t'); r.font.color.rgb=rgb(GRIS)
        for t,x in (('begin',None),(None,'PAGE'),('separate',None),('txt','1'),('end',None)):
            r=p.add_run(); r.font.color.rgb=rgb(GRIS); r.font.name=FU; r.font.size=Pt(11)
            if t=='txt': r.text=x
            elif t: r._r.append(el('w:fldChar',fldCharType=t))
            else:
                i=OE('w:instrText'); i.set(qn('xml:space'),'preserve'); i.text=' PAGE '; r._r.append(i)
    def lista(s,ord,ini=1):
        s.sig+=1; n=el('w:num',numId=s.sig); n.append(el('w:abstractNumId',val=91 if ord else 90))
        o=el('w:lvlOverride',ilvl=0); o.append(el('w:startOverride',val=ini)); n.append(o); s.num.append(n); return s.sig
    def inl(s,p,xs,b=False,i=False,col=None,link=None):
        for x in xs:
            t=x['t'];c=x.get('c')
            if t=='Str': s.run(p,c,b,i,col,link)
            elif t in('Space','SoftBreak'): s.run(p,' ',b,i,col,link)
            elif t=='LineBreak': p.add_run().add_break()
            elif t=='Strong': s.inl(p,c,True,i,col,link)
            elif t=='Emph': s.inl(p,c,b,True,col,link)
            elif t=='Code': s.run(p,c[1],b,i,AZ,link)
            elif t=='Link': s.inl(p,c[1],b,i,FUERTE,c[2][0])
            elif t=='Quoted': s.run(p,'“',b,i,col,link); s.inl(p,c[1],b,i,col,link); s.run(p,'”',b,i,col,link)
            elif t in('Strikeout','Span','Superscript'): s.inl(p,c[1] if t=='Span' else c,b,i,col,link)
            elif t=='RawInline': s.run(p,c[1],b,i,col,link)
            else: raise SystemExit('inline '+t)
    def run(s,p,t,b,i,col,link):
        k=(b,i,col,link); u=getattr(p,'_ult',None)
        if u and u[0]==k: u[1].text+=t; return
        r=p.add_run(t); r.bold=b or None; r.italic=i or None
        if col: r.font.color.rgb=rgb(col)
        if link:
            r.underline=True
            h=OE('w:hyperlink')
            if link.startswith('#'): h.set(qn('w:anchor'),link[1:])
            else: h.set(qn('r:id'),p.part.relate_to(link,'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink',is_external=True))
            p._p.append(h); h.append(r._r)
        p._ult=(k,r)
    def par(s,xs=None,estilo=None,cont=None):
        p=(cont or s.d).add_paragraph(style=estilo)
        if xs: s.inl(p,xs)
        if s.espacio and not cont and not (estilo or '').startswith('Head'): p.paragraph_format.space_before=Pt(12)
        if not cont: s.espacio=False
        return p
    def sombra(s,p,fondo,borde=None,lado=('left',),ind=0):
        pp=p._p.get_or_add_pPr()
        if borde:
            b=OE('w:pBdr')
            for l in ('top','left','bottom','right'):
                if l in lado: b.append(el('w:'+l,val='single',sz=borde[1],space=borde[2],color=borde[0]))
            pp.insert_element_before(b,'w:shd','w:tabs','w:suppressAutoHyphens','w:spacing','w:ind','w:jc','w:outlineLvl','w:rPr')
        if fondo: pp.insert_element_before(el('w:shd',val='clear',color='auto',fill=fondo),'w:tabs','w:suppressAutoHyphens','w:spacing','w:ind','w:jc','w:outlineLvl','w:rPr')
    def tit(s,niv,xs,marca=None,salto=True):
        p=s.par(xs,f'Heading {min(niv,4)}')
        if niv==1:
            s.sombra(p,None,(FUERTE,'48','9'),('top',)); p.paragraph_format.space_after=Pt(14)
            for r in p._p.iter(qn('w:t')): r.text=r.text.upper()
            for r in p.runs: r._r.get_or_add_rPr().append(el('w:spacing',val=30))
            if not salto: p.paragraph_format.page_break_before=False
        if niv==2: s.sombra(p,None,('74ACDF','8','4'),('bottom',))
        if marca:
            s.bm+=1; a=el('w:bookmarkStart',id=s.bm,name=marca); z=el('w:bookmarkEnd',id=s.bm)
            p._p.insert(1,a); p._p.append(z)
        return p
    def tabla(s,cab,filas,ancho=470,anchos=None):
        txt=lambda c:''.join(plano(b) for b in c)
        n=len(cab); T=[[txt(c) for c in f] for f in ([cab]+filas)]
        anchos=anchos or FIJOS.get('|'.join(T[0]))
        largo=sum(len(f[0]) for f in T[1:])/max(1,len(T)-1)
        if not anchos:
            mn=[]; peso=[]
            for j in range(n):
                pal=[w for f in T for w in re.split(r'[\s/]',f[j])]
                mn.append(max(max(med(w) for w in pal)+15,50))
                L=[len(f[j]) for f in T]; peso.append((sum(L)/len(L))**.75*1+max(L)**.6)
            if sum(mn)>ancho:
                mn=[m*ancho/sum(mn) for m in mn]
            anchos=list(mn); resto=ancho-sum(mn); obj=[ancho*p/sum(peso) for p in peso]
            fal=[max(0,o-m) for o,m in zip(obj,mn)]
            anchos=[m+resto*f/(sum(fal) or 1) for m,f in zip(mn,fal)] if sum(fal) else anchos
        t=s.d.add_table(rows=len(T),cols=n); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False
        pr=t._tbl.tblPr
        b=OE('w:tblBorders')
        for l in ('top','bottom','insideH'): b.append(el('w:'+l,val='single',sz=6,space=0,color='B9D3EC'))
        for l in ('left','right','insideV'): b.append(el('w:'+l,val='nil'))
        pr.append(b); m=OE('w:tblCellMar')
        for l,v in (('top',70),('left',120),('bottom',70),('right',120)): m.append(el('w:'+l,w=v,type='dxa'))
        pr.append(m)
        for j,g in enumerate(t._tbl.tblGrid.findall(qn('w:gridCol'))): g.set(qn('w:w'),str(int(anchos[j]*20)))
        for i,f in enumerate([cab]+filas):
            tr=t.rows[i]._tr.get_or_add_trPr(); tr.append(el('w:cantSplit'))
            if i==0: tr.append(el('w:tblHeader'))
            for j,c in enumerate(f):
                ce=t.cell(i,j); ce.width=Pt(anchos[j]); p=ce.paragraphs[0]
                fo=FUERTE if i==0 else ('F3F8FD' if i%2==0 else None)
                if fo: ce._tc.get_or_add_tcPr().append(el('w:shd',val='clear',color='auto',fill=fo))
                ce._tc.get_or_add_tcPr().append(el('w:vAlign',val='center'))
                for k,bl in enumerate(c):
                    if k: p=ce.add_paragraph()
                    s.inl(p,bl['c'],b=(i==0) or (j==0 and n>1 and largo<32),col='FFFFFF' if i==0 else None)
                q=p.paragraph_format; q.space_after=Pt(0); q.line_spacing=1.1; q.alignment=AL.JUSTIFY if anchos[j]>=262 and i and '"Link"' not in json.dumps(c) and '-' not in T[i][j] else AL.LEFT
        if s.antes is not None: s.antes.paragraph_format.keep_with_next=True
        for f in t.rows[0].cells:
            for q in f.paragraphs: q.paragraph_format.keep_with_next=True
        s.espacio=True; return t
    def bloques(s,bs,base=0,niv=None,num=None):
        """niv/num: dentro de una lista"""
        pri=True
        for ix,b in enumerate(bs):
            t=b['t'];c=b.get('c')
            s.antes=None
            if t in('Table','BulletList','OrderedList') and s.ult is not None: s.antes=s.ult; s.ult.paragraph_format.keep_with_next=True
            s.ult=None
            if t=='Header': s.tit(c[0]+base,c[2])
            elif t in('Para','Plain'):
                p=s.par(c)
                if niv is None: s.ult=p
                if niv is not None:
                    if pri:
                        pp=p._p.get_or_add_pPr(); np=OE('w:numPr'); np.append(el('w:ilvl',val=niv)); np.append(el('w:numId',val=num))
                        pp.insert_element_before(np,'w:suppressLineNumbers','w:pBdr','w:shd','w:tabs','w:spacing','w:ind','w:jc','w:rPr')
                    p.paragraph_format.left_indent=Pt(19.85*(niv+1)); 
                    if pri: p.paragraph_format.first_line_indent=Pt(-19.85)
                    p.paragraph_format.space_after=Pt(5)
            elif t in('BulletList','OrderedList'):
                it=c if t=='BulletList' else c[1]; k=s.lista(t!='BulletList',1 if t=='BulletList' else c[0][0]); l=0 if niv is None else niv+1
                for x in it: s.bloques(x,base,l,k)
                if niv is None: s.d.paragraphs[-1].paragraph_format.space_after=Pt(10)
            elif t=='CodeBlock':
                ls=c[1].split('\n')
                for i,x in enumerate(ls):
                    p=s.par(); s.run(p,x or ' ',False,False,AZ,None); s.sombra(p,'EEF5FC'); q=p.paragraph_format
                    q.alignment=AL.LEFT; q.space_after=Pt(10 if i==len(ls)-1 else 0)
                    if niv is not None: q.left_indent=Pt(19.85*(niv+1))
            elif t=='Table':
                cab=[x[4] for x in c[3][1][0][1]]; fi=[[x[4] for x in f[1]] for tb in c[4] for f in tb[3]]
                fi=[f+[[{'t':'Plain','c':[]}]]*(len(cab)-len(f)) for f in fi]
                s.tabla([x or [{'t':'Plain','c':[]}] for x in cab],[[x if x and plano(x).strip() else [{'t':'Plain','c':[{'t':'Str','c':'-'}]}] for x in f] for f in fi])
            elif t=='HorizontalRule': pass
            elif t=='BlockQuote': s.bloques(c,base,niv,num)
            else: raise SystemExit('bloque '+t)
            pri=False
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as _iv
_f=_iv(TTFont(S+'/fuentes/package/files/montserrat-latin-wght-normal.woff2'),{'wght':700}); _c=_f.getBestCmap(); _h=_f['hmtx']; _u=_f['head'].unitsPerEm
def med(w): return sum(_h[_c[ord(x)]][0] if ord(x) in _c else 700 for x in w)*11/_u
FIJOS={'Qué|Dónde|Quién lo ve|Límite o cuidado':[108,140,50,172],'Paso|Vos|Claude|Está bien cuando':[84,112,146,128],'Etapa|Pieza|Qué hace':[108,166,196],'Regla|Desde|Quién la controla':[266,92,112],'Reel|Salió|De dónde salen los datos':[150,54,266],'Reel|Sale|De dónde salen los datos':[150,66,254]}
def plano(x):
    if isinstance(x,list): return ''.join(plano(y) for y in x)
    t=x.get('t');c=x.get('c')
    if t=='Str': return c
    if t in('Space','SoftBreak'): return ' '
    if t=='Code': return c[1]
    if t in('Link','Quoted','Span'): return plano(c[1])
    if c is None: return ''
    return plano(c) if isinstance(c,list) else ''
def leer(md): return json.loads(subprocess.run(['C:/Users/GCBA/AppData/Local/Pandoc/pandoc.exe','-f','gfm','-t','json'],input=md.encode(),capture_output=True,check=True).stdout)['blocks']
def T(t): return leer(t)[0]['c']
def caja_intro(D,xs):
    p=D.par(xs); D.sombra(p,'EEF5FC',('F6B40E','36','8'),('left',)); p.paragraph_format.left_indent=Pt(12); p.paragraph_format.space_after=Pt(14); return p
def portada(D,titulo,sub,bajada,partes,imagen=True):
    d=D.d; sec=d.sections[0]; sec.different_first_page_header_footer=True
    p=d.paragraphs[0] if d.paragraphs else d.add_paragraph()
    p.paragraph_format.space_before=Pt(20); p.paragraph_format.space_after=Pt(26); p.paragraph_format.alignment=AL.LEFT
    q=p.add_run().add_picture(R+'capturas/kit-redes/5-logo/logo-azul.png',width=Cm(6)); q._inline.docPr.set('descr','Logo de Datina')
    p=d.add_paragraph(style='Title'); p.paragraph_format.space_before=Pt(0); p.paragraph_format.space_after=Pt(4); p.paragraph_format.alignment=AL.LEFT
    pb=p.style.element.pPr.find(qn('w:pBdr'))
    if pb is not None: p.style.element.pPr.remove(pb)
    r=p.add_run(titulo.upper()); r.bold=True; r.font.color.rgb=rgb(AZ); r._r.get_or_add_rPr().append(el('w:spacing',val=30))
    p=d.add_paragraph(); r=p.add_run(sub); r.font.color.rgb=rgb(GRIS); p.paragraph_format.space_after=Pt(20)
    caja_intro(D,T(bajada))
    D.tabla([[{'t':'Plain','c':T('Qué hay en este documento')}],[{'t':'Plain','c':T('Para qué sirve')}]],[[[{'t':'Plain','c':T(f'[{a}](#{m})')}],[{'t':'Plain','c':T(b)}]] for a,m,b in partes],anchos=[175,295])
    if imagen:
        p=d.add_paragraph(); p.paragraph_format.space_before=Pt(100); p.paragraph_format.space_after=Pt(0); p.paragraph_format.alignment=AL.CENTER
        q=p.add_run().add_picture(S+'/llanura.jpg',width=Cm(16.6)); q._inline.docPr.set('descr','La llanura pampeana: un ombú, un molino, vacas, el sol y un jinete')
    D.espacio=False
