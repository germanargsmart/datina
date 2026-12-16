import sys
exec(open(sys.argv[1]+'/armar.py',encoding='utf-8').read())
import os,pathlib
D=Doc('Skills y agentes'); H=str(pathlib.Path.home()).replace('\\','/')
L=[('revisar-guion-video','skill',R+'.claude/skills/revisar-guion-video/SKILL.md'),('descripcion-reel','skill',R+'.claude/skills/descripcion-reel/SKILL.md'),('analizar-reel','skill',R+'.claude/skills/analizar-reel/SKILL.md')]
L+=[(n,'agente',R+f'.claude/agents/{n}.md') for n in('auditor-cifras','auditor-repo','editor-ingles','revisor-datos','revisor-visual-a11y')]
L+=[(n,'agente general',H+f'/.claude/agents/{n}.md') for n in('researcher','explorer','worker')]
corto={'revisar-guion-video':'Revisa un guion antes de grabar la voz','descripcion-reel':'Escribe el texto de la publicación','analizar-reel':'Mira un reel de otra cuenta y lo vuelca en un informe','auditor-cifras':'Vuelve a sacar cada número desde su tabla','auditor-repo':'Ubica cada cosa en el código','editor-ingles':'Compara el inglés con su original. Está escrito en inglés','revisor-datos':'Controla de dónde sale cada dato','revisor-visual-a11y':'Revisa que cada página se entienda y la pueda usar cualquiera','researcher':'Investiga en la web','explorer':'Busca en los archivos','worker':'Ejecuta una tarea acotada'}
portada(D,'Skills y agentes de Datina','Texto completo, tal como lo lee Claude. 30 de diciembre de 2026',
 'Una skill es un instructivo que Claude abre cuando la tarea lo pide. Un agente es un ayudante con un encargo cerrado. Acá están las tres skills y los cinco agentes escritos para Datina, más tres agentes generales. Cambiar este documento no cambia cómo trabaja Claude: para eso hay que pedírselo.',
 [(n,n,('Skill. ' if t=='skill' else 'Agente. ' if t=='agente' else 'Agente general. ')+corto[n]) for n,t,_ in L],imagen=False)
D.pie(D.d.sections[0],Cm(16.6))
for n,t,f in L:
    x=open(f,encoding='utf-8').read().replace('\r\n','\n'); m=re.match(r'---\n(.*?)\n---\n',x,re.S); desc=re.search(r'^description: (.*)$',m.group(1),re.M).group(1); cu=x[m.end():]
    D.tit(1,T(('Skill: ' if t=='skill' else 'Agente: ')+n),n)
    caja_intro(D,[{'t':'Strong','c':[{'t':'Str','c':'Cuándo se usa. '}]}]+T(desc.replace('<','\\<')))
    bs=leer(cu)
    if bs[0]['t']=='Header' and bs[0]['c'][0]==1: bs=bs[1:]
    mn=min([b['c'][0] for b in bs if b['t']=='Header'] or [2]); D.bloques(bs,base=2-mn)
D.d.save(S+'/skills-agentes.docx')
