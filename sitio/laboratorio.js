(() => {
const lab = document.getElementById("lab");
if (!lab) return;
const de = (id) => document.getElementById(id);
const correr = (D) => {
const GR = ["Qué hay", "Qué lo rodea", "Cómo se conecta", "Dónde se traba"];
const anios = (k) => D.A[k].join(" a ");
const TEMAS = {
hospital: {
n: "Lejos del hospital",
q: "¿Por qué hay escuelas tan lejos de un hospital?",
mal: 1,
f: "km",
d: "Distancia mediana de las escuelas rurales al hospital público con internación más cercano, en línea recta",
a: anios("hospital"),
fu: "Padrón de establecimientos educativos y registro federal de salud, cálculo de Datina",
fi: "salud#f-distancia-hospital",
frase: (v) => `la mitad de las escuelas rurales está a más de ${v} km en línea recta de un hospital público con internación`,
no: [
"Cuánto se tarda por el camino de verdad",
"Si hay una salita o un puesto de salud más cerca",
"Cuántos chicos van a cada escuela",
"Si hay ambulancia, y cuánto tarda",
],
voz: ["Alguien que viva lejos del hospital", "Una enfermera o un agente sanitario", "Quien maneja la ambulancia o el transporte"],
pre: [
"¿Cómo se llega desde acá a un hospital? ¿Qué cambia si llueve o es de noche?",
"¿Qué se hace hoy cuando hay una urgencia?",
"¿Qué se intentó o se prometió para mejorarlo? ¿Qué pasó?",
],
ca: [
[0, "La población está muy repartida"],
[0, "Hay salitas, pero no atienden urgencias"],
[1, "El camino está en mal estado"],
[1, "No hay señal para pedir ayuda"],
[2, "Nadie sabe a quién llamar primero"],
[2, "Pasa poco transporte"],
[3, "Faltan médicos que quieran quedarse"],
[3, "Se anunció una obra y no se hizo"],
],
id: ["Un cartel con los pasos y los teléfonos", "Un turno fijo de un profesional que viaja", "Un acuerdo entre la escuela y la salita sobre quién avisa"],
ban: ["mapa", "personas"],
},
internet: {
n: "Internet en casa",
q: "¿Por qué hay hogares sin internet?",
f: "%",
d: "Hogares con internet en la vivienda",
a: "2022",
fu: "INDEC, Censo 2022",
fi: "pobreza#f-censo",
frase: (v) => `${v} de cada 100 hogares tienen internet`,
no: ["Si la conexión es buena o se corta", "Si es fija o solo por el celular", "Cuánto cuesta por mes", "Qué partes de la provincia no tienen"],
voz: ["Una familia que no tiene conexión", "Alguien de la cooperativa o la empresa que da el servicio", "Una docente que manda tarea por internet"],
pre: [
"¿Para qué les hace falta internet, y cómo se arreglan hoy?",
"¿Qué probaron para conectarse? ¿Qué pasó?",
"¿Qué es lo más difícil: el precio, la señal o el aparato?",
],
ca: [
[0, "No llega el cable ni la antena"],
[0, "El servicio llega, pero es caro"],
[1, "Las casas están lejos unas de otras"],
[1, "En la casa no hay computadora"],
[2, "Se arreglan con los datos del celular"],
[2, "No saben que existe un plan más barato"],
[3, "A la empresa no le conviene llegar ahí"],
[3, "Hubo un plan de conexión que no se terminó"],
],
id: [
"Un punto con wifi y enchufes que funcione a la tarde",
"Un turno de ayuda para hacer trámites y tareas",
"Que la tarea no dependa de tener internet en casa",
],
ban: ["numeros", "personas"],
u: ["hogares", "hogares"],
falta: "sin internet",
tiene: "con internet",
},
cloaca: {
n: "Cloacas",
q: "¿Por qué las cloacas no llegan a todos?",
f: "%",
d: "Hogares con desagüe a la red cloacal",
a: "2022",
fu: "INDEC, Censo 2022",
fi: "pobreza#f-censo",
frase: (v) => `${v} de cada 100 hogares están conectados a la red de cloacas`,
no: ["Qué barrios no tienen", "Si el pozo de la casa funciona bien", "Si el agua de pozo está contaminada", "Si la planta de tratamiento alcanza"],
voz: ["Alguien que vive en una cuadra sin cloacas", "Quien trabaja en la empresa de agua o la cooperativa", "Alguien de obras públicas del municipio"],
pre: ["¿Qué hacen hoy con el desagüe, y qué problemas trae?", "¿Quién decide qué barrio se conecta primero?", "¿Hubo un anuncio de obra? ¿En qué quedó?"],
ca: [
[0, "La red no pasa por el barrio"],
[0, "La red pasa, pero la casa no está conectada"],
[1, "El barrio creció más rápido que las obras"],
[1, "El suelo o la napa complican la obra"],
[2, "Conectarse cuesta plata que la familia no tiene"],
[2, "La planta de tratamiento no da más"],
[3, "No está claro a quién le toca la obra"],
[3, "La obra empezó y quedó parada"],
],
id: [
"Un plano del barrio con qué cuadras tienen red",
"Una jornada para ayudar con el trámite de conexión",
"Un pedido para que el orden de las obras sea público",
],
ban: ["numeros", "personas"],
u: ["hogares", "hogares"],
falta: "sin cloacas",
tiene: "con cloacas",
},
abandono: {
n: "Dejar la secundaria",
q: "¿Por qué hay chicos que dejan la secundaria?",
mal: 1,
f: "%",
d: "Estudiantes de secundaria que no se volvieron a matricular al año siguiente",
a: anios("abandono"),
fu: "Secretaría de Educación, Relevamientos Anuales",
fi: "educacion#f-abandono",
cui: "Puede haber alguien en el curso que está por dejar o que dejó un hermano. Se habla de la escuela y de lo que la rodea, nunca de un compañero.",
frase: (v) => `${v} de cada 100 estudiantes de secundaria no se volvieron a anotar al año siguiente`,
no: ["Por qué dejó cada uno", "Si volvió a estudiar más adelante", "En qué año de la secundaria pasa más", "Qué escuelas logran que vuelvan"],
voz: ["Alguien que dejó y volvió, si quiere contarlo", "Una preceptora", "Alguien de una escuela para adultos"],
pre: ["¿En qué momento del año se empieza a faltar más?", "¿Qué hace hoy la escuela cuando alguien deja de venir?", "¿Qué ayudó a alguien a volver?"],
ca: [
[0, "La escuela queda lejos"],
[0, "Los horarios chocan con un trabajo"],
[1, "Hay que cuidar a hermanos o familiares"],
[1, "Cuesta pagar el viaje o los materiales"],
[2, "Nadie llama cuando alguien falta varios días"],
[2, "Repetir aleja del grupo"],
[3, "Volver a anotarse es un trámite difícil"],
[3, "Falta gente para acompañar cada caso"],
],
id: [
"Un espacio para ponerse al día antes de las mesas",
"Alguien que llame a la casa a la tercera falta",
"Cambiar cómo se vuelve después de faltar mucho",
],
ban: ["numeros", "personas"],
u: ["estudiantes", "estudiantes de cada 1.000"],
mil: 1,
falta: "no se volvieron a anotar",
tiene: "siguieron",
},
leer: {
n: "Entender lo que se lee",
q: "¿Por qué hay chicos que terminan la primaria sin leer bien?",
f: "%",
d: "Estudiantes de 6.º grado con nivel satisfactorio o avanzado en Lengua",
a: anios("leer"),
fu: "Secretaría de Educación, prueba Aprender",
fi: "educacion#f-aprender",
frase: (v) => `${v} de cada 100 estudiantes de 6.º grado tienen un nivel satisfactorio o avanzado en Lengua`,
no: [
"Qué les cuesta: las palabras, las ideas o el largo",
"Cuánto leen fuera de la escuela",
"Cómo les fue a los que no rindieron la prueba",
"Qué hicieron las escuelas que mejoraron",
],
voz: ["Una maestra de grado", "Una bibliotecaria", "Un chico de primaria, con permiso de su familia"],
pre: ["¿Qué textos les cuestan más? ¿Por qué?", "¿En qué momento del día leen algo largo?", "¿Qué probaron que haya funcionado?"],
ca: [
[0, "Hay pocos libros a mano"],
[0, "Se lee poco en voz alta"],
[1, "Nadie puede ayudar en casa con la tarea"],
[1, "Faltaron muchos días de clase"],
[2, "Los textos no tienen que ver con lo que les interesa"],
[2, "Nadie detecta a tiempo quién se atrasó"],
[3, "Un solo docente para muchos chicos"],
[3, "Los libros llegan tarde o no llegan"],
],
id: [
"Una caja de libros elegidos por los chicos",
"Estudiantes de secundaria que leen con los de primaria",
"Diez minutos de lectura por día, con horario fijo",
],
ban: ["numeros", "personas"],
u: ["estudiantes", "estudiantes de cada 1.000"],
mil: 1,
falta: "sin nivel satisfactorio",
tiene: "con nivel satisfactorio",
},
transito: {
n: "Muertes en el tránsito",
q: "¿Por qué muere más gente en el tránsito en unos lugares que en otros?",
mal: 1,
f: "",
d: `Muertes en siniestros viales por año cada 100.000 habitantes, promedio de ${D.CU.transito} años`,
a: anios("transito"),
fu: "Ministerio de Seguridad, SNIC, e INDEC",
fi: "salud#f-transito",
cui: "Alguien del curso puede haber perdido a una persona querida. Avisen el tema antes de empezar. No se cuenta tránsito parado en la calle sin un adulto.",
frase: (v) => `hay ${v} muertes por año en siniestros viales cada 100.000 habitantes`,
no: ["Cuántas personas quedaron heridas", "En qué esquinas o rutas pasó", "Si iban en moto, en auto o a pie", "Si había casco, cinturón o alcohol"],
voz: ["Quien cruza esa calle todos los días", "Alguien de tránsito del municipio", "Una persona que maneja moto para trabajar"],
pre: ["¿Qué lugar evitan, y por qué?", "¿Qué se cambió en los últimos años? ¿Sirvió?", "¿Hay una ordenanza o un pedido anterior?"],
ca: [
[0, "Muchas motos y poco casco"],
[0, "Rutas de un solo carril por mano"],
[1, "La ruta cruza el pueblo"],
[1, "Falta luz de noche"],
[2, "No hay senda ni semáforo donde la gente cruza"],
[2, "Se maneja rápido a la salida de la escuela"],
[3, "No está claro si la calle es del municipio o de vialidad"],
[3, "Se aprobaron carteles y no se pusieron"],
],
id: ["Una senda bien visible frente a la escuela", "Un horario con adultos que ayudan a cruzar", "Cambiar el horario o el lugar de salida"],
ban: ["numeros", "personas"],
u: ["muertes", "muertes por año"],
falta: "",
tiene: "",
},
dengue: {
n: "Dengue",
q: "¿Por qué hay lugares con tanto dengue?",
mal: 1,
f: "n",
d: `Casos confirmados cada 100.000 habitantes, sumando ${D.CU.dengue} temporadas`,
a: anios("dengue"),
fu: "Ministerio de Salud, vigilancia, e INDEC",
fi: "salud#f-dengue",
cui: "Nadie tiene que contar si tuvo dengue. Revisar recipientes con agua se hace con un adulto y con repelente.",
frase: (v) => `hubo ${v} casos confirmados de dengue cada 100.000 habitantes en ${D.CU.dengue} temporadas`,
no: [
"Cuántas personas se enfermaron y no consultaron",
"En qué barrios hubo más",
"Cuántos recipientes con agua hay en la escuela",
"Si alguien limpió el barrio antes del verano",
],
voz: ["Un agente sanitario", "Quien cuida el patio o el tanque de la escuela", "Una vecina de una cuadra con muchos casos"],
pre: ["¿Dónde se junta agua acá, y quién la saca?", "¿Cuándo empiezan las tareas de prevención?", "¿Qué recomendación no se cumple, y por qué?"],
ca: [
[0, "Hay recipientes con agua en patios y techos"],
[0, "El clima es cálido y húmedo muchos meses"],
[1, "Se guarda agua porque el servicio se corta"],
[1, "Hay terrenos con basura acumulada"],
[2, "La prevención empieza cuando ya hay casos"],
[2, "Nadie tiene la tarea de revisar la escuela"],
[3, "Los avisos no dicen qué hacer, paso a paso"],
[3, "La recolección de chatarra no es regular"],
],
id: ["Tapas o arena para los recipientes de la escuela", "Una recorrida semanal con una lista corta", "Una persona a cargo, con día fijo"],
ban: ["personas"],
},
monte: {
n: "Monte que se pierde",
q: "¿Por qué se pierde la vegetación natural?",
mal: 1,
f: "%",
d: `Parte de la vegetación natural de ${D.A.monte[0]} que ya no estaba en ${D.A.monte[1]}`,
a: anios("monte"),
fu: "MapBiomas Argentina, Colección 3",
fi: "naturaleza#f-cobertura-suelo",
cui: "No se investiga un desmonte en el lugar ni se señala a una persona o a un campo. Se trabaja con mapas, normas y la escuela.",
frase: (v, x) => (x > 0 ? `se perdió el ${v}% de la vegetación natural que había en ${D.A.monte[0]}` : `la vegetación natural creció ${v}% desde ${D.A.monte[0]}`),
no: ["Qué hay ahora en ese lugar", "Si el desmonte estaba permitido", "Qué animales y plantas vivían ahí", "Cuánto se perdió en los últimos años"],
voz: ["Alguien que vive del monte", "Una productora o un productor", "Alguien del área de ambiente"],
pre: ["¿Qué cambió en el paisaje desde que era chico o chica?", "¿Qué se usa del monte y qué se perdió?", "¿Quién da los permisos y cómo se controlan?"],
ca: [
[0, "Se abrió campo para cultivos"],
[0, "Se abrió campo para ganado"],
[1, "Crecieron los pueblos y los caminos"],
[1, "Hubo incendios"],
[2, "Desmontar deja más plata que conservar"],
[2, "La gente del lugar no participa de la decisión"],
[3, "Hay normas, pero faltan controles"],
[3, "Los mapas de lo protegido no se conocen"],
],
id: ["Un vivero de plantas nativas en la escuela", "Una visita de alguien que conoce el monte", "Un pedido para que los permisos se puedan consultar"],
ban: ["numeros", "personas"],
u: ["hectáreas", "hectáreas en diez años"],
falta: "",
tiene: "",
},
vacian: {
n: "Lugares que se vacían",
q: "¿Por qué hay lugares que pierden gente?",
mal: 1,
f: "%",
d: "Departamentos que tenían menos población en 2022 que en 2010",
a: "2010 a 2022",
fu: "INDEC, censos 2010 y 2022",
fi: "migracion-interna",
frase: (v, x) => (x ? `${v} de cada 100 departamentos perdieron población entre 2010 y 2022` : "ningún departamento perdió población entre 2010 y 2022"),
no: ["Quiénes se fueron: jóvenes, familias o todos", "Si se fueron o nacieron menos chicos", "Adónde se fueron", "Quiénes llegaron en ese tiempo"],
voz: ["Alguien que se fue y vuelve de visita", "Alguien que decidió quedarse", "Una persona que tiene un comercio en el pueblo"],
pre: ["¿Qué cerró en los últimos años?", "¿Qué haría falta para que alguien de 18 años se quede?", "¿Qué tiene este lugar que otros no?"],
ca: [
[0, "Hay poco trabajo"],
[0, "No se puede seguir estudiando ahí"],
[1, "Cerró una fábrica, un tren o una ruta"],
[1, "Quedan pocos comercios y servicios"],
[2, "Cuesta conseguir dónde vivir"],
[2, "El transporte a otra ciudad es escaso"],
[3, "Los proyectos no duran cuando cambia la gestión"],
[3, "Nadie les pregunta a los jóvenes"],
],
id: ["Un lugar de encuentro con horario para jóvenes", "Una feria de estudio y trabajo que viaje al pueblo", "Un asiento para jóvenes donde se decide"],
ban: ["personas"],
},
propio: {
n: "Otro problema, el tuyo",
q: "¿Qué problema querés trabajar?",
no: ["A cuántas personas les pasa", "Desde cuándo pasa", "En qué lugares es peor", "Quién lo mide, y cómo"],
voz: ["Alguien a quien le pasa", "Alguien que trabaja en esto", "Alguien que ya intentó cambiarlo"],
pre: ["¿Cómo es un día en que esto pasa?", "¿Qué hacen hoy para arreglarse?", "¿Qué se intentó antes? ¿Qué pasó?"],
ca: [
[0, "Falta algo: un lugar, un equipo, un servicio"],
[0, "Existe, pero no alcanza"],
[1, "El lugar o el clima lo complican"],
[1, "Cuesta plata que la gente no tiene"],
[2, "La información no llega a quien la necesita"],
[2, "Nadie tiene la tarea de ocuparse"],
[3, "No está claro a quién le toca"],
[3, "Se prometió y no se hizo"],
],
id: ["Algo que se pueda construir o poner", "Un servicio que se acerque", "Una regla o un horario que cambie"],
ban: ["personas"],
},
};
const PASOS = [
[
"Ver",
"¿Qué muestra el dato y qué no?",
15,
"Que lean la oración en voz alta y digan de qué total habla.",
"Confunden el puesto en la lista con el problema. Volvé a la pregunta: ¿cuántas personas son?",
"La pregunta medible viene de la investigación estadística (PPDAC).",
],
[
"Escuchar",
"¿Quién lo vive y quién trabaja en esto?",
40,
"Acordá las charlas antes. ¿Qué dijeron que el dato no dice?",
"Van a confirmar lo que ya creían. Pediles una sorpresa, aunque sea chica.",
"Viene del diseño centrado en las personas, de IDEO.",
],
[
"Desarmar",
"¿Por qué pasa?",
25,
"¿Eso es un dato, un testimonio o una sospecha?",
'Dicen la causa como si fuera la falta de la solución: "falta un hospital". Preguntá por qué falta.',
"Las cuatro preguntas salen de Mario Bunge. Mirar quién decide, del método PDIA, de Harvard.",
],
[
"Elegir",
"¿Por dónde se puede entrar?",
25,
"Primero cada uno piensa solo. Después comparten.",
"Las tres ideas son la misma: un afiche, una campaña y una app. Por eso van de tipos distintos.",
"Abrir y cerrar ideas viene del Doble Diamante. Los tipos distintos son una regla nuestra.",
],
[
"Probar",
"¿Qué esperás, y qué te haría cambiar de idea?",
40,
"Que escriban lo que esperan antes de ver el resultado.",
"Cambian dos cosas a la vez y no saben cuál influyó. Una por vez.",
"Predecir y contrastar viene del método científico, como lo explica Mario Bunge. Probar en chico, del prototipado.",
],
[
"Mover",
"¿A quién se lo llevás?",
20,
'Buscá al destinatario antes de empezar. "No, por este motivo" vale como respuesta.',
"Les piden a los chicos lo que le toca al Estado. Separá qué hacen, qué piden y a quién le corresponde.",
"Viene del aprendizaje-servicio y de OmaStadi, de Helsinki.",
],
[
"Dejar",
"¿Qué necesita saber quien siga?",
15,
"¿Otro equipo podría repetir esto leyendo solo la ficha?",
"Borran lo que salió mal. Es lo más útil para quien sigue.",
"Viene de los laboratorios ciudadanos, que documentan para que otro siga.",
],
];
const BAJADA = [
"",
"Un dato muestra dónde mirar. Las personas cuentan lo que el dato no dice.",
"Estas son causas posibles. Vos decís cuáles pasan en tu lugar.",
"No hace falta resolver todo.",
"Primero escribís lo que esperás. Después probás.",
"Una propuesta sin destinatario se queda en el cuaderno.",
"Otra persona tendría que poder seguir leyendo solo esta ficha.",
];
const CONSEJOS = {
lugar: { 0: ["Que digan qué ven en la foto antes de leer el dato.", "Creen que con el dato alcanza. Preguntá qué falta saber."] },
pais: {
0: [
"Que lean la oración en voz alta y digan qué cuenta, de dónde y de qué año.",
"Creen que en su lugar pasa lo mismo que en el país. Preguntá cómo podrían saberlo.",
],
},
nada: {
0: ["Que cuenten dónde y cuándo lo vieron, sin dar nombres.", "Hablan del problema en general. Pediles que elijan un solo lugar."],
1: ["Acordá las charlas antes. Que pregunten por la última vez que pasó.", PASOS[1][4]],
},
};
const consejo = (t, i) => CONSEJOS[t.nat ? "lugar" : t.d ? "" : t.hecho ? "pais" : "nada"]?.[i] || PASOS[i].slice(3, 5);
const nf = (x, d = 0) => {
const r = Math.floor(Math.abs(x) * 10 ** d + 0.5) / 10 ** d;
return r.toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: r >= 1000 ? "always" : false });
};
const r1 = (x) => nf(x, 1).replace(/,0$/, "");
Object.assign(TEMAS.leer, { dep: 1 });
const MAS = {
compu: {
n: "Computadora en casa",
q: "¿Por qué hay hogares que se arreglan sin computadora?",
f: "%",
d: "Hogares con computadora en la vivienda",
a: "2022",
fu: "INDEC, Censo 2022",
fi: "pobreza#f-censo",
frase: (v) => `${v} de cada 100 hogares tienen computadora`,
no: [
"Cuántas personas comparten una misma máquina",
"Si funciona o está rota",
"Qué se puede hacer con el celular y qué no",
"Si en la escuela o el barrio hay una para usar",
],
voz: ["Alguien que hace trámites por otros", "Un estudiante que escribe trabajos en el celular", "Quien cuida las computadoras de la escuela"],
pre: ["¿Qué no pudiste hacer desde el celular?", "¿A dónde van cuando necesitan una computadora?", "¿Qué pasó con las que se repartieron antes?"],
ca: [
[0, "Comprar una cuesta mucho"],
[0, "Hay una, pero está rota"],
[1, "Casi todo se pide hacer por el celular"],
[1, "La casa no tiene buena conexión"],
[2, "Nadie enseña a usarla para trabajar"],
[2, "La de la escuela queda bajo llave"],
[3, "Repararlas no le toca a nadie"],
[3, "Un programa de entrega se cortó"],
],
id: ["Un rincón con dos máquinas reparadas", "Un turno de ayuda para trámites, con día fijo", "Que los trabajos se puedan entregar también en papel"],
ban: ["numeros", "personas"],
u: ["hogares", "hogares"],
falta: "sin computadora",
tiene: "con computadora",
},
cocina: {
dep: 1,
n: "Cocinar con garrafa o leña",
q: "¿Por qué hay hogares que dependen de la garrafa o la leña?",
mal: 1,
f: "%",
d: "Hogares que cocinan sobre todo con garrafa, leña o carbón",
a: "2022",
fu: "INDEC, Censo 2022",
fi: "energia#f-gas-hogares",
cui: "Nadie tiene que contar cómo cocina o se calienta su casa. Nada de prender fuego ni de tocar garrafas.",
frase: (v) => `${v} de cada 100 hogares cocinan con garrafa, leña o carbón`,
no: [
"Con qué se calienta la casa en invierno",
"Cuánto dura y cuánto cuesta una garrafa",
"Si el gas de red pasa cerca",
"Si la leña se compra o se junta",
],
voz: ["Quien reparte garrafas", "Una familia que cocina con leña porque lo prefiere", "Alguien de la distribuidora o la cooperativa"],
pre: ["¿Cómo cambia el gasto entre verano e invierno?", "¿Qué pasa el día que se termina?", "¿Qué se dijo sobre una red de gas acá?"],
ca: [
[0, "La red de gas no llega"],
[0, "La red llega, pero conectarse es caro"],
[1, "Las casas están muy separadas"],
[1, "La leña está a mano y es costumbre"],
[2, "El precio sube cuando hace más frío"],
[2, "La cocina o el horno son viejos y gastan más"],
[3, "Hacer la red para pocas casas no cierra"],
[3, "La obra se anunció y no empezó"],
],
id: ["Una olla térmica para gastar menos gas", "Un día de reparto fijo y avisado", "Una compra conjunta entre vecinos"],
ban: ["numeros", "personas"],
u: ["hogares", "hogares"],
falta: "con garrafa, leña o carbón",
tiene: "con otra energía",
},
hacin: {
dep: 1,
n: "Casas donde falta lugar",
q: "¿Por qué hay hogares donde no alcanza el lugar?",
mal: 1,
f: "%",
d: "Hogares con más de tres personas por cuarto",
a: "2022",
fu: "INDEC, Censo 2022",
fi: "departamentos#f-mapa",
cui: "Nadie cuenta cómo es su casa. Se trabaja con los datos, el barrio y los lugares públicos.",
frase: (v) => `${v} de cada 100 hogares tienen más de tres personas por cuarto`,
no: ["Si viven varias familias juntas", "Si es por un tiempo o desde siempre", "Dónde estudian o descansan", "Si hay terrenos o casas vacías cerca"],
voz: ["Alguien del área de vivienda del municipio", "Una persona que construyó su casa de a poco", "Quien abre la biblioteca o el club"],
pre: [
"¿Qué lugares del barrio se usan para lo que en casa no entra?",
"¿Qué pasó con los planes de vivienda anteriores?",
"¿Qué es lo más difícil: el terreno, la obra o los papeles?",
],
ca: [
[0, "Los alquileres son altos para los sueldos"],
[0, "Las casas se agrandan de a poco"],
[1, "Falta suelo con servicios"],
[1, "Los hijos se quedan cerca de la familia"],
[2, "No hay dónde estudiar fuera de casa"],
[2, "Conseguir un crédito es muy difícil"],
[3, "Los terrenos no tienen los papeles al día"],
[3, "Un plan de viviendas quedó sin terminar"],
],
id: ["Mesas y luz para estudiar en un lugar del barrio", "Una ayuda con los papeles, una vez por mes", "Que la biblioteca abra dos tardes más"],
ban: ["numeros", "personas"],
u: ["hogares", "hogares"],
falta: "con más de tres personas por cuarto",
tiene: "con más lugar",
},
medicos: {
n: "Conseguir un médico",
q: "¿Por qué en unos lugares hay tantos médicos y en otros tan pocos?",
f: "",
d: "Médicos activos cada 10.000 habitantes",
a: anios("medicos"),
fu: "Ministerio de Salud, OFETHuS, e INDEC",
fi: "salud#f-medicos",
frase: (v) => `hay ${v} médicos activos cada 10.000 habitantes`,
no: ["En qué ciudades están", "Qué especialidades faltan", "Cuánto se espera un turno", "Cuántos atienden en lo público"],
voz: ["Quien da los turnos en la salita", "Una médica que se mudó al interior, o que se fue", "Alguien que viaja para atenderse"],
pre: ["¿Para qué especialidad hay que viajar?", "¿Qué haría que un médico se quede?", "¿Cómo se consiguen los turnos, y quién queda afuera?"],
ca: [
[0, "Se quedan donde estudiaron"],
[0, "Faltan algunas especialidades"],
[1, "Los equipos están en la capital"],
[1, "La familia no encuentra trabajo en el pueblo"],
[2, "Los turnos se dan solo a la mañana"],
[2, "Muchos turnos se pierden sin aviso"],
[3, "Los contratos son cortos"],
[3, "Hay cargos que nadie toma"],
],
id: ["Un cartel que explique cómo pedir turno", "Un recordatorio el día anterior", "Que un turno que se libera se ofrezca a otro"],
ban: ["personas"],
},
aulas: {
n: "Cada vez menos chicos",
q: "¿Qué hacemos cuando hay menos chicos en la escuela?",
mal: 1,
f: "%",
esc: ["Baja menos", "Baja más"],
d: "Caída proyectada de la población de 5 a 14 años",
a: anios("aulas"),
fu: "INDEC, proyecciones, y DEIS",
fi: "poblacion#f-chicos-escuela",
frase: (v, x) => `en ${D.A.aulas[1]} habría ${v}% ${x > 0 ? "menos" : "más"} chicos de 5 a 14 años que en ${D.A.aulas[0]}`,
no: [
"Qué escuelas lo van a notar primero",
"Si van a llegar familias de otros lugares",
"Por qué se tienen menos hijos",
"Qué se hará con los lugares que sobren",
],
voz: ["La directora de un jardín", "Una maestra de un grado con pocos chicos", "Alguien que piensa los presupuestos de educación"],
pre: [
"¿Cuántos chicos entraron este año y cuántos hace diez?",
"¿Qué se podría hacer mejor con grupos más chicos?",
"¿Qué pasa en un pueblo si cierra la escuela?",
],
ca: [
[0, "Nacen menos chicos que hace diez años"],
[0, "Las familias se mudan a otros barrios"],
[1, "Criar un hijo cuesta mucho"],
[1, "Se elige tenerlos más tarde, o no tenerlos"],
[2, "Las vacantes sobran en un barrio y faltan en otro"],
[2, "El edificio queda grande para los que son"],
[3, "Nadie planifica a más de un año"],
[3, "Cerrar un grado se decide sin consultar"],
],
id: ["Un aula vacía convertida en otra cosa", "Un grupo de apoyo con docentes que tienen horas", "Que dos escuelas cercanas compartan un espacio"],
ban: ["personas"],
},
mayores: {
n: "Una población que envejece",
q: "¿Está pensado este lugar para quienes son mayores?",
mal: 1,
f: "n",
esc: ["Menos mayores", "Más mayores"],
d: "Personas de 65 años o más por cada 100 de 15 a 64",
a: String(D.A.mayores[0]),
fu: "INDEC, proyecciones de población",
fi: "poblacion#f-envejecimiento",
frase: (v, x, p) => `hay ${v} personas de 65 años o más por cada 100 de 15 a 64, y en ${D.A.mayores[1]} habría ${nf(D.fut[p], 0)}`,
no: ["Cuántas viven solas", "Cuántas cuidan a otros", "Qué lugares evitan y por qué", "Qué saben hacer que nadie les pregunta"],
voz: ["Una persona mayor que sale todos los días", "Una que casi no sale", "Quien cuida a un familiar"],
pre: ["¿Qué te cuesta hacer hoy que antes no?", "¿Con quién hablás en un día común?", "¿Qué te gustaría enseñar?"],
ca: [
[0, "Se vive más años y nacen menos chicos"],
[0, "Los jóvenes se van a otra ciudad"],
[1, "Las veredas y los colectivos no ayudan"],
[1, "Casi todo trámite es por el celular"],
[2, "Quien cuida no tiene reemplazo"],
[2, "Las actividades son en horarios difíciles"],
[3, "No se les pregunta antes de decidir"],
[3, "Cada oficina ve una parte sola"],
],
id: [
"Un banco a mitad de camino entre la parada y la salita",
"Una tarde en que estudiantes ayudan con el celular",
"Un horario tranquilo en los comercios",
],
ban: ["personas"],
},
cuidar: {
dep: 1,
n: "Cuidar y trabajar",
q: "¿Por qué trabajan menos mujeres que varones fuera de casa?",
mal: 1,
f: "n",
esc: ["Menos distancia", "Más distancia"],
d: "Distancia entre varones y mujeres de 25 a 54 años con empleo, en puntos",
a: "2022",
fu: "INDEC, Censo 2022",
fi: "a-empleo-mujeres",
cui: "Nadie cuenta cómo se organiza su familia. Se habla de horarios, servicios y costumbres, no de la casa de un compañero.",
frase: (v) => `de cada 100 varones y 100 mujeres de 25 a 54 años, hay ${v} varones más con empleo`,
no: [
"Cuántas horas de cuidado hace cada uno",
"Si es una elección o no queda otra",
"Qué jardines hay y a qué hora abren",
"Si el empleo que hay es en negro",
],
voz: ["Una mujer que dejó un trabajo para cuidar", "Un varón que cuida", "Quien dirige un jardín maternal"],
pre: ["¿Cómo se reparte un día entre trabajo y cuidado?", "¿Qué horario resolvería más cosas?", "¿Qué se probó en el barrio o en un trabajo?"],
ca: [
[0, "Cuidar a chicos y mayores recae más en ellas"],
[0, "Hay pocos jardines para los más chicos"],
[1, "Los empleos del lugar se piensan para varones"],
[1, "Los horarios de la escuela y del trabajo chocan"],
[2, "Lo que ganaría se va en pagar quién cuide"],
[2, "Volver después de años afuera es difícil"],
[3, "El cuidado no se cuenta como trabajo"],
[3, "Los jardines no cubren las vacaciones"],
],
id: ["Un espacio con juegos donde se hacen trámites", "Una hora más de cuidado a la salida", "Que las reuniones sean en un horario que todos puedan"],
ban: ["personas"],
},
calor: {
n: "Días de más calor",
q: "¿Cómo se pasa el calor en la escuela y en el barrio?",
hecho: `En ${D.NAC.calor[0]} la temperatura media del país fue ${r1(D.NAC.calor[1])} grados más alta que el promedio de 1991 a 2020.`,
cifra: `${r1(D.NAC.calor[1])} grados`,
fu: "Servicio Meteorológico Nacional",
url: "naturaleza#f-clima",
cui: "Se mide a la sombra, con agua a mano. Con alerta por calor no se sale a medir.",
no: ["Cuánto calor hace en tu aula", "Qué lugares del barrio tienen sombra", "Quién la pasa peor", "Cuántas clases se cortaron por calor"],
voz: ["Quien trabaja al aire libre", "Una portera o un portero de la escuela", "Alguien que cuida bebés o personas mayores"],
pre: ["¿A qué hora se vuelve insoportable, y qué hacen?", "¿Dónde se juntan cuando hace mucho calor?", "¿Qué se cortó o se suspendió el verano pasado?"],
ca: [
[0, "El techo de chapa junta calor"],
[0, "Hay poca sombra en el patio"],
[1, "Hay más asfalto que árboles"],
[1, "La luz se corta los días de calor"],
[2, "Nadie avisa qué hacer cuando sube"],
[2, "El agua fresca queda lejos del aula"],
[3, "El horario no cambia aunque haya alerta"],
[3, "Plantar árboles no le toca a nadie"],
],
id: ["Una sombra de tela en el patio", "Un punto de agua fresca en cada piso", "Un plan de horario para días de alerta"],
med: { que: "La temperatura del aula a la misma hora, con un termómetro lejos del sol", u: "grados", mejor: "baja" },
},
joven: {
n: "El primer trabajo",
q: "¿Por qué cuesta tanto que el primer trabajo sea en blanco?",
hecho: `En las ciudades que releva el INDEC, ${r1(D.NAC.joven)} de cada 100 personas de hasta 24 años que trabajan tienen un empleo informal.`,
cifra: `${r1(D.NAC.joven)} de cada 100`,
fu: `INDEC, Encuesta Permanente de Hogares, ${D.A.joven[0]}`,
url: "trabajo#f-informalidad",
cui: "Puede haber compañeros que ya trabajan. Nadie lo cuenta si no quiere, ni da nombres de lugares.",
no: ["Qué pasa en tu ciudad", "Cuántos buscan y no encuentran", "Si lo combinan con estudiar", "Qué aprendieron en ese trabajo"],
voz: ["Alguien de 20 años que trabaja", "Alguien que tiene un comercio chico", "Una docente de la orientación de la escuela"],
pre: ["¿Cómo conseguiste tu primer trabajo?", "¿Qué te pidieron y no tenías?", "¿Qué haría que alguien tome a un joven en blanco?"],
ca: [
[0, "Piden experiencia para el primer empleo"],
[0, "Hay más changas que puestos"],
[1, "Se consigue por conocidos"],
[1, "Los trabajos quedan lejos de donde viven"],
[2, "El horario choca con la escuela"],
[2, "No saben qué derechos tienen"],
[3, "Para un comercio chico, registrar es caro"],
[3, "La escuela y los trabajos no se hablan"],
],
id: ["Una cartelera con avisos revisados", "Una tarde de práctica de entrevistas", "Un acuerdo de prácticas con comercios de la zona"],
med: { que: "Avisos de trabajo de la zona que aceptan a alguien sin experiencia", u: "avisos", mejor: "sube", parte: 1 },
},
pantallas: {
n: "El celular en clase",
q: "¿El celular ayuda o molesta para aprender?",
no: [
"Si se distraen por el celular o por otra cosa",
"Si es propio o del compañero",
"En qué clases se usa bien",
"Qué pasó en las escuelas que lo prohibieron",
],
voz: ["Un docente que lo usa en clase", "Un docente que lo prohíbe", "Un compañero de otro curso"],
pre: ["¿En qué momento lo agarrás sin darte cuenta?", "¿Cuándo te sirvió de verdad para aprender?", "¿Qué regla te parecería justa?"],
ca: [
[0, "Las notificaciones llegan todo el tiempo"],
[0, "Hay momentos muertos en la clase"],
[1, "Las familias escriben en horario de escuela"],
[1, "Las aplicaciones están hechas para no soltarlas"],
[2, "Cada docente tiene una regla distinta"],
[2, "Se usa para copiar y también para buscar"],
[3, "La regla la escribieron sin los estudiantes"],
[3, "No hay dónde guardarlos"],
],
id: ["Una caja en la entrada del aula", "Un recreo con algo mejor para hacer", "Una regla escrita entre estudiantes y docentes"],
med: { que: "Veces que cada uno miró el celular en una hora de clase, anotadas por uno mismo y sin nombre", u: "veces", mejor: "baja" },
},
ia: {
n: "Hacer la tarea con IA",
q: "¿Qué se aprende cuando la tarea la hace una máquina?",
no: ["Para qué la usan", "Si controlan lo que les contesta", "Si aprendieron más o menos", "Qué piensan sus docentes"],
voz: ["Alguien que la usa siempre", "Alguien que no quiere usarla", "Una docente que corrige trabajos hechos con IA"],
pre: ["Contame la última vez que la usaste, paso a paso.", "¿Cómo te das cuenta de que se equivocó?", "¿Qué tarea no le darías nunca?"],
ca: [
[0, "La tarea pide copiar, no pensar"],
[0, "Está a mano y es rápida"],
[1, "Hay mucha tarea junta"],
[1, "Todos la usan y nadie lo dice"],
[2, "No se enseña a controlar la respuesta"],
[2, "No se sabe cuándo vale y cuándo no"],
[3, "La escuela no tiene una regla escrita"],
[3, "Los docentes tampoco tuvieron formación"],
],
id: [
"Una hoja para anotar qué se le preguntó y qué se cambió",
"Una hora de práctica para encontrarle errores",
"Una regla: cuándo sí, cuándo no y cómo se avisa",
],
med: { que: "Respuestas de una IA que tienen un error, en las que alguien del curso lo encuentra", u: "respuestas", mejor: "sube", parte: 1 },
},
falsa: {
n: "Lo que circula y no es cierto",
q: "¿Por qué compartimos cosas que no son ciertas?",
cui: "No se usan cadenas sobre compañeros ni vecinos, y nadie muestra sus mensajes.",
no: ["Qué hacen en la práctica, y no lo que dicen", "Qué temas engañan más", "Qué pasa con las personas adultas", "Cuántas veces se corrige algo falso"],
voz: ["Una persona mayor que recibe cadenas", "Alguien que maneja un grupo del barrio", "Una periodista o un periodista local"],
pre: ["¿Qué fue lo último que creíste y era falso?", "¿Qué te hace reenviar algo?", "¿Cómo corregís a alguien sin pelearte?"],
ca: [
[0, "Las imágenes falsas cada vez parecen más reales"],
[0, "El título asusta o enoja"],
[1, "Llega de alguien de confianza"],
[1, "Se lee apurado y en una pantalla chica"],
[2, "Nadie muestra de dónde sale"],
[2, "Corregir en público da vergüenza"],
[3, "No hay dónde preguntar si algo es cierto"],
[3, "Lo que corrige llega tarde y a menos gente"],
],
id: ["Una tarjeta con tres preguntas antes de compartir", "Una cartelera que revisa un rumor por semana", "Una regla en el grupo: nada sin la fuente"],
med: { que: "Noticias preparadas para la prueba que otra persona clasifica bien como ciertas o falsas", u: "noticias", mejor: "sube", parte: 1 },
},
ewaste: {
n: "Aparatos que se tiran",
q: "¿Adónde van a parar los aparatos que ya no usamos?",
cui: "No se desarman aparatos ni baterías. Solo se cuentan y se guardan en un lugar seco.",
no: ["Cuántos están guardados en un cajón", "Cuántos se podían arreglar", "Quién los junta en tu ciudad", "Qué pasa con las pilas y baterías"],
voz: ["Quien arregla celulares", "Quien junta y vende materiales", "Alguien de higiene urbana del municipio"],
pre: ["¿Qué se puede arreglar y la gente tira igual?", "¿Qué partes tienen valor y cuáles son un problema?", "¿Dónde se llevan hoy?"],
ca: [
[0, "Arreglarlo cuesta casi como uno nuevo"],
[0, "No hay dónde dejarlos"],
[1, "Los repuestos no se consiguen"],
[1, "Los modelos cambian todos los años"],
[2, "Se guardan por si acaso"],
[2, "Da miedo entregar fotos y datos"],
[3, "No está claro quién se hace cargo"],
[3, "La campaña de recolección fue una sola vez"],
],
id: ["Una caja de recolección en la escuela", "Una tarde de arreglos con alguien que sabe", "Un acuerdo con quien los retire cada mes"],
med: { que: "Aparatos en desuso que llegan en el día a la caja de la escuela", u: "aparatos", mejor: "sube" },
},
apuestas: {
n: "Apostar desde el celular",
q: "¿Por qué apostar se volvió tan fácil para los adolescentes?",
cui: "Nadie cuenta si él o un compañero apuesta. Avisá antes al equipo de orientación de la escuela, y si alguien pide ayuda, se acompaña y no se trabaja en clase. No se entra a sitios de apuestas.",
no: ["Cuánta plata y cada cuánto", "Cómo empezaron", "Qué hizo la familia o la escuela", "Si los sitios son legales"],
voz: ["Alguien del equipo de orientación", "Una madre o un padre que se ocupa del tema", "Un entrenador o una entrenadora del club"],
pre: [
"¿Dónde aparecen las propagandas en un día común?",
"¿Qué se dice entre amigos de ganar y de perder?",
"¿Con quién se podría hablar sin que te reten?",
],
ca: [
[0, "Está en el celular a toda hora"],
[0, "Hay propaganda en camisetas y redes"],
[1, "Los amigos muestran cuando ganan"],
[1, "Parece una forma rápida de tener plata"],
[2, "Perder se cuenta poco"],
[2, "Las familias no saben cómo funciona"],
[3, "Es fácil entrar siendo menor"],
[3, "No está claro a quién avisarle"],
],
id: ["Un cartel con dónde pedir ayuda", "Una charla de estudiantes más grandes", "Un acuerdo del club: sin propaganda de apuestas"],
med: {
que: "Personas de la escuela que saben a quién pedirle ayuda si alguien tiene un problema con las apuestas",
u: "personas",
mejor: "sube",
parte: 1,
},
},
inunda: {
b: 1,
n: "La calle se inunda",
q: "¿Por qué se junta agua siempre en el mismo lugar?",
cui: "Se mide desde la vereda o con fotos, cuando ya paró de llover. Nadie se mete en el agua ni se acerca a cables.",
no: ["Desde cuándo pasa", "Cuánto tarda en irse el agua", "Adónde tendría que ir", "Qué pasa en la cuadra de al lado"],
voz: ["Quien vive en esa esquina hace años", "Alguien de obras del municipio", "Quien tiene un comercio en la cuadra"],
pre: ["¿Qué lluvia alcanza para que se inunde?", "¿Qué cambió en el barrio desde que empezó?", "¿A quién le reclamaron, y qué contestó?"],
ca: [
[0, "La boca de tormenta está tapada"],
[0, "La calle quedó más baja que las otras"],
[1, "Se construyó donde antes absorbía la tierra"],
[1, "Llueve más fuerte en menos tiempo"],
[2, "La basura sale antes de la lluvia"],
[2, "El agua de otras cuadras baja hasta acá"],
[3, "Limpiar el desagüe no tiene fecha"],
[3, "El reclamo se hizo y no tiene número"],
],
id: ["Una reja que frene las hojas", "Un aviso a los vecinos antes de la lluvia", "Que la basura no se saque con alerta"],
med: { que: "Minutos que tarda en irse el agua después de que para de llover", u: "minutos", mejor: "baja", dia: "Lluvia" },
},
basura: {
b: 1,
n: "Basura fuera del tacho",
q: "¿Por qué la basura termina en el piso?",
cui: "Se cuenta mirando. Si se levanta, con guantes y con un adulto.",
no: ["Quién la tira", "A qué hora aparece", "Qué tipo de basura es", "Si los tachos están llenos"],
voz: ["Quien limpia el lugar", "Alguien que la tira, sin retarlo", "Quien maneja el kiosco"],
pre: ["¿En qué momento del día se ensucia más?", "¿Por qué no llega al tacho?", "¿Qué se probó, y cuánto duró?"],
ca: [
[0, "Los tachos están lejos de donde se come"],
[0, "Hay pocos tachos o se llenan rápido"],
[1, "El viento o los perros la desparraman"],
[1, "Casi todo viene en envoltorio"],
[2, "Como ya está sucio, se ensucia más"],
[2, "Separar es confuso"],
[3, "Nadie vacía los tachos al mediodía"],
[3, "La campaña duró una semana"],
],
id: ["Mover un tacho a donde se come", "Un grupo que lo vacía en el recreo largo", "Un acuerdo con el kiosco sobre los envases"],
med: { que: "Cosas tiradas en el piso de un mismo sector, a la misma hora", u: "cosas en el piso", mejor: "baja" },
},
colectivo: {
b: 1,
n: "El colectivo que no llega",
q: "¿Por qué no se sabe cuándo pasa el colectivo?",
cui: "Se mide en la parada de siempre, de a dos y de día.",
no: ["Si pasa menos o pasa irregular", "Cuántos pasan llenos y no paran", "Quién deja de viajar", "Qué horario tendría que cumplir"],
voz: ["Un chofer", "Alguien que lo toma a la madrugada", "Quien llega tarde a la escuela por esto"],
pre: ["¿Qué hacés cuando no viene?", "¿Qué parte del recorrido lo demora?", "¿Dónde está escrito el horario?"],
ca: [
[0, "Hay menos coches que antes"],
[0, "El recorrido es muy largo"],
[1, "Una calle cortada lo desvía"],
[1, "Todos salen a la misma hora"],
[2, "El horario no está en la parada"],
[2, "La aplicación no funciona acá"],
[3, "No se sabe a quién reclamar"],
[3, "El recorrido no se revisa hace años"],
],
id: ["Un cartel en la parada con los horarios medidos", "Un grupo que avisa cuando sale", "Correr diez minutos la entrada a la escuela"],
med: { que: "Minutos de espera en la misma parada y a la misma hora", u: "minutos", mejor: "baja" },
},
plaza: {
b: 1,
n: "La plaza que no se usa",
q: "¿Por qué hay un lugar lindo al que nadie va?",
cui: "Se cuenta desde un solo lugar, con un adulto, sin fotos de personas.",
no: ["Quiénes no van, y por qué", "Cómo es de noche", "Qué había antes", "Quién la cuida"],
voz: ["Quien vive enfrente", "Una persona mayor que pasa y no se queda", "Chicos que juegan en otro lado"],
pre: ["¿Qué tendría que haber para que te quedes media hora?", "¿En qué momento no irías, y por qué?", "¿Quién decidió cómo es?"],
ca: [
[0, "No hay sombra ni dónde sentarse"],
[0, "Los juegos están rotos"],
[1, "Cruzar hasta ahí es difícil"],
[1, "De noche está oscura"],
[2, "No hay nada para hacer en grupo"],
[2, "Unos la ocupan y otros se van"],
[3, "Nadie sabe a quién pedir un arreglo"],
[3, "Se arregló una vez y no se mantuvo"],
],
id: ["Dos bancos corridos a la sombra", "Una actividad con día y hora fijos", "Un permiso para que el barrio la use y la cuide"],
med: { que: "Personas que se quedan más de diez minutos, a la misma hora", u: "personas", mejor: "sube" },
},
comida: {
b: 1,
n: "Comida que se tira",
q: "¿Por qué se tira comida donde a otros les falta?",
cui: "Se cuenta por bandeja, nunca por persona. Nadie comenta qué come o deja un compañero.",
no: ["Qué se deja y qué no", "Si es mucho, está frío o no gusta", "Adónde va lo que sobra", "Cuánto se cocina cada día"],
voz: ["Quien cocina", "Quien sirve y lava", "Alguien que repite plato"],
pre: ["¿Cómo se calcula cuánto cocinar?", "¿Qué vuelve siempre en la bandeja?", "¿Qué se podría hacer con lo que no se sirvió?"],
ca: [
[0, "Las porciones son todas iguales"],
[0, "La comida llega fría"],
[1, "Hay poco tiempo para comer"],
[1, "El menú se repite"],
[2, "No se avisa cuántos faltan ese día"],
[2, "No se puede elegir"],
[3, "Las reglas no dejan llevar lo que sobra"],
[3, "Nadie anota cuánto se tira"],
],
id: ["Una bandeja para dejar lo que no se tocó", "Avisar los ausentes a la cocina temprano", "Poder pedir media porción"],
med: { que: "Bandejas que vuelven con más de la mitad de la comida", u: "bandejas", mejor: "baja" },
},
canilla: {
b: 1,
n: "Agua que se pierde",
q: "¿Por qué una canilla rota sigue goteando meses?",
no: ["Cuántas pierden en total", "Desde cuándo", "Cuánto cuesta arreglarla", "Si en el barrio falta agua"],
voz: ["Quien hace el mantenimiento", "Quien paga la cuenta del agua", "Alguien del barrio con poca presión"],
pre: ["¿Qué hace falta para arreglarla?", "¿A quién se le avisa, y cómo?", "¿Por qué se vuelve a romper?"],
ca: [
[0, "El cuerito está gastado"],
[0, "La canilla es mala y se usa mucho"],
[1, "La presión cambia durante el día"],
[1, "Está en un baño que nadie mira"],
[2, "Cada uno cree que ya avisó otro"],
[2, "No se ve cuánta agua es"],
[3, "No hay plata chica para repuestos"],
[3, "El pedido va por un trámite largo"],
],
id: ["Un balde que junte el agua para las plantas", "Una ronda de control cada lunes", "Una planilla con fecha de aviso y de arreglo"],
med: { que: "Vasos de agua que junta una canilla en diez minutos", u: "vasos", mejor: "baja" },
},
};
Object.assign(TEMAS, MAS);
Object.assign(TEMAS.propio, { med: { que: "", u: "veces", mejor: "baja" } });
for (const [k, t] of Object.entries(TEMAS)) {
if (D.HE[k]) Object.assign(t, D.HE[k], { id: t.id });
if (t.med) t.ban = ["medir", "personas"];
}
for (const t of D.NV) TEMAS[t.id] = { ...t, nat: 1, id: t.id3, ban: ["medir", "personas"] };
const deAca = (p) => D.NV.filter((t) => t.p === p).map((t) => t.id);
const INDICE = [
["La escuela", ["abandono", "leer", "comida", "canilla"]],
["Las pantallas", ["pantallas", "ia", "falsa", "apuestas"]],
["El trabajo", ["joven", "cuidar"]],
["La casa", ["internet", "compu", "cloaca", "cocina", "hacin"]],
["La calle", ["inunda", "basura", "colectivo", "plaza", "transito"]],
["La salud", ["hospital", "medicos", "dengue"]],
["El ambiente", ["calor", "monte", "ewaste"]],
["La población", ["aulas", "mayores", "vacian"]],
];
const $ = (i) => document.getElementById(i),
esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"),
mi = (t) => (/^(Clorinda|Chilecito|La Nación|Nación)\b/.test(t) ? t : t[0].toLowerCase() + t.slice(1));
const une = (L) => (L.length < 2 ? L.join("") : `${L.slice(0, -1).join(", ")} ${/^"?h?i(?!e)/i.test(L[L.length - 1]) ? "e" : "y"} ${L[L.length - 1]}`);
const km = (a, b) => {
const r = Math.PI / 180,
h = Math.sin(((b[0] - a[0]) * r) / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2;
return 12742 * Math.asin(Math.sqrt(h));
};
const nuevo = (pr = deAca("38")[0], pv = "38") => ({
v: -1,
sb: 0,
u: 0,
doc: 0,
pr,
pv,
el: 0,
mia: "",
cmp: "",
dp: "",
no: [],
ini: "",
tit: "",
dat: "",
con: -1,
ya: 0,
pen: 0,
voz: [
{ q: "", t: "" },
{ q: "", t: "" },
],
sor: "",
vis: [],
cau: [],
otra: "",
prom: "",
foco: -1,
como: "",
para: "",
ideas: ["", "", "", ""],
id: -1,
afu: "",
ban: "",
corte: 0,
map: [
{ n: "", r: -1, ok: 0 },
{ n: "", r: -1, ok: 0 },
],
num: [
{ g: "", r: -1, ok: 0 },
{ g: "", r: -1, ok: 0 },
],
per: { que: "", n: 5, m: 4, r1: "", cam: "", r2: "" },
med: { que: "", a: ["", "", "", "", ""], esp: "", cam: "", meta: "", b: ["", "", "", "", ""], modo: "", pa: ["", ""], pb: ["", ""], otra: "" },
hac: "",
ped: "",
qui: "",
fec: "",
ah: "",
est: "",
fal: "",
ej: 0,
});
const completa = (s) => {
if (!s || !TEMAS[s.pr] || !D.P[s.pv]) return null;
const n = nuevo(s.pr, s.pv),
o = Object.assign({}, n, s, { med: Object.assign(n.med, s.med), per: Object.assign(n.per, s.per) });
o.ideas = [0, 1, 2, 3].map((i) => (s.ideas || [])[i] || "");
if (s.el === undefined) o.el = 1;
if (!s.vis) o.vis = TEMAS[s.pr].ca.map((c) => (o.cau.some((x) => x.t === c[1]) ? "s" : ""));
return o;
};
let S = nuevo(),
OT = {},
LOC = 0;
const lee = (donde, k) => {
try {
return JSON.parse(donde().getItem(k));
} catch {
return null;
}
};
const pestana = () => sessionStorage,
aparato = () => localStorage;
const carga = () => {
const guardado = completa(lee(aparato, "lab2")),
s = completa(lee(pestana, "lab2")),
o = lee(s ? pestana : aparato, "lab2-otros") || {};
LOC = guardado ? 1 : 0;
S = s || guardado || nuevo();
OT = Object.fromEntries(
Object.entries(o)
.map(([k, x]) => [k, completa(x)])
.filter((x) => x[1]),
);
return !!(s || guardado);
};
const guarda = () => {
const t = [
["lab2", JSON.stringify(S)],
["lab2-otros", JSON.stringify(OT)],
],
algo = S.v >= 0 || S.el || !vacio(S) || Object.keys(OT).length;
try {
for (const [k, x] of t) algo ? sessionStorage.setItem(k, x) : sessionStorage.removeItem(k);
if (LOC) for (const [k, x] of t) localStorage.setItem(k, x);
} catch {}
};
const adopta = () => {
const q = new URLSearchParams(location.search).get("prov");
let p = q;
try {
p = q || localStorage.getItem("prov");
} catch {}
p = D.P[p] ? p : "";
const vista = lee(pestana, "lab2-prov") || "";
try {
if (p !== vista) sessionStorage.setItem("lab2-prov", JSON.stringify(p));
} catch {}
if ((q ? !p : p === vista) || S.mia === p) return;
if (p) enProvincia(p);
else enTodas();
};
const clave = (s) => s.pr + (TEMAS[s.pr].d ? "-" + s.pv : ""),
vacio = (s) => {
const n = nuevo(s.pr, s.pv);
return Object.keys(n).every((k) => /^(v|sb|u|doc|pr|pv|el|mia|cmp|ban|dp|ej)$/.test(k) || JSON.stringify(n[k]) === JSON.stringify(s[k]));
};
const cambia = (pr, pv) => {
if (!S.ej && !vacio(S)) OT[clave(S)] = S;
const n = nuevo(pr, pv),
k = clave(n);
S = Object.assign(OT[k] || n, { v: S.v, sb: 0, doc: S.doc, el: S.el, mia: S.mia });
delete OT[k];
};
const enProvincia = (p) => {
cambia(deAca(p)[0], p);
S.el = 1;
S.mia = p;
};
const enTodas = () => {
S.el = 0;
S.mia = "";
};
const enCasa = () => {
if (S.mia === (S.el ? S.pv : "")) return;
if (S.mia) enProvincia(S.mia);
else enTodas();
};
const mudar = (pv) => {
const n = nuevo();
Object.assign(S, { pv, el: 1, mia: pv, dp: "", map: n.map, num: n.num, corte: 0, cmp: S.cmp === pv ? "" : S.cmp });
};
const ruta = (k, v) => {
const p = k.split("-");
let o = S;
while (p.length > 1) o = o[p.shift()];
if (v !== undefined) o[p[0]] = v;
return o[p[0]];
};
const T = () => TEMAS[S.pr],
val = (p = S.pv, k = S.pr) => D.V[k]?.[p],
lugar = () => D.P[S.pv];
const fmt = (x, k = S.pr) => {
const f = TEMAS[k].f;
return x === undefined ? "sin dato" : (x < -0.05 ? "−" : "") + (f === "n" ? nf(x) : r1(x)) + (f === "km" ? " km" : f === "%" ? "%" : "");
};
const numero = (v) => (T().f === "n" ? nf(v) : r1(v)),
frase = (p = S.pv) => (val(p) === undefined ? "" : T().frase(numero(val(p)), val(p), p)),
fraseDe = (v) => T().frase(numero(v), v, S.pv);
const hayDep = () => T().dep && D.DP[S.pv].some((d) => D.DV[S.pr][d[0]] !== undefined),
dep = () => (hayDep() && S.dp ? D.DP[S.pv].find((d) => d[0] === S.dp) : null);
const cur = () => (dep() ? D.DV[S.pr][S.dp] : val()),
sitio = () => (dep() ? `${dep()[1]}, ${lugar()}` : T().lugar || (S.el ? lugar() : ""));
const sinLugar = () => !!T().d && !S.el;
const nombre = (s) => (s.pr === "propio" ? s.tit.trim() || "Mi problema" : TEMAS[s.pr].n),
titulo = () => nombre(S);
const hojas = (k = S.pr) =>
`hojas/${k === "propio" ? "en-blanco" : TEMAS[k].n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.pdf`;
const PV = Object.keys(D.P).sort((a, b) => D.P[a].localeCompare(D.P[b], "es"));
const pesan = (p) =>
INDICE.flatMap((x) => x[1])
.filter((k) => val(p, k) !== undefined)
.map((k) => {
const s = TEMAS[k].mal ? 1 : -1,
v = val(p, k) * s,
L = PV.map((q) => val(q, k) * s).filter((x) => !isNaN(x)),
medio = (a) => a.sort((x, y) => x - y)[a.length >> 1],
m = medio([...L]);
return [k, v > val("00", k) * s ? L.filter((x) => x > v).length : L.length, (v - m) / medio(L.map((x) => Math.abs(x - m)))];
})
.filter((x) => x[1] < 6)
.sort((a, b) => a[1] - b[1] || b[2] - a[2])
.slice(0, 3)
.map((x) => x[0]);
const AP = ["Dato", "Testimonio", "Sospecha"],
DE = ["La escuela", "El municipio", "La provincia", "La Nación", "Una empresa o cooperativa", "No sabemos"],
TI = ["Construir o poner algo", "Acercar un servicio", "Cambiar una regla"],
ES = ["Se sostuvo", "No se sostuvo", "No alcanza para saber"];
const num = (x) => {
const v = parseFloat(String(x ?? "").replace(",", "."));
return v >= 0 ? v : null;
};
const nums = (a) => a.map(num).filter((x) => x !== null),
prom = (a) => {
const n = nums(a);
return n.length ? n.reduce((x, y) => x + y, 0) / n.length : null;
};
const esP = () => (S.med.modo ? S.med.modo === "p" : !!T().med?.parte),
mal2 = (k) => {
const [n, s] = S.med["p" + k].map(num);
return n !== null && s !== null && s > n;
};
const medido = (k) => {
if (!T().med) return null;
if (!esP()) return prom(S.med[k]);
const [n, s] = S.med["p" + k].map(num);
return n > 0 && s !== null && s <= n ? (10 * s) / n : null;
};
const unidad = () => (S.pr === "propio" || esP() !== !!T().med.parte || (S.med.que.trim() && S.med.que.trim() !== T().med.que) ? "" : T().med.u);
const uni = () => (esP() ? "de cada 10" : `${unidad()} en promedio`.trim());
const dice = (k) => {
const u = unidad();
if (!esP()) return `${r1(prom(S.med[k]))} ${u ? u + " " : ""}en promedio`;
const [n, s] = S.med["p" + k].map(num);
return `${r1(s)} de ${r1(n)}${u ? " " + u : ""}${n === 10 ? "" : `, o ${r1((10 * s) / n)} de cada 10`}`;
};
const juicio = () => {
const b = medido("b"),
g = num(S.med.meta);
return b === null || g === null ? null : T().med.mejor === "baja" ? b <= g : b >= g;
};
const esc_ = (p) => D.S[p] || [];
const CU = [
["Ninguna", 0, 0],
["Menos de una de cada cuatro", 0.0001, 0.25],
["Entre una de cada cuatro y la mitad", 0.25, 0.5],
["Más de la mitad", 0.5, 1.01],
];
const corte = () => S.corte || [50, 30, 20, 10].find((c) => esc_(S.pv).filter((s) => s[2] > c).length >= 8) || 10;
const mide = (n) => {
const e = esc_(S.pv),
q = n && e.find((s) => s[3] === n && !s[4]),
k = e.map((s) => (q ? Math.min(s[2], km(s, q)) : s[2])),
m = Math.max(...k);
return { k, q, l: k.filter((x) => x > corte()).length, m, w: e[k.indexOf(m)][3] };
};
const acer = (b, m) => {
const d = b.l - m.l;
return d === 1 ? "1 escuela deja de quedar lejos" : d ? `${d} escuelas dejan de quedar lejos` : "Ninguna escuela deja de quedar lejos";
};
const pruebas = () => T().ban.filter((b) => (b !== "mapa" || esc_(S.pv).length > 2) && (b !== "numeros" || metas().length));
const metas = () => {
const k = S.pr,
v = cur();
if (!T().u || v === undefined) return [];
const pv = Object.keys(D.P).filter((p) => p !== S.pv),
n0 = val("00"),
mal = T().mal,
M = [];
if (k === "monte") {
const r = D.pier[S.pv];
return r > 0
? [
{ k: "mit", t: "Perder a la mitad del ritmo", n: r * 5, x: `Entre ${une(D.A.monte)} se perdieron, en promedio, ${nf(r)} hectáreas por año.` },
{
k: "nada",
t: "No perder más",
n: r * 10,
x: `Entre ${une(D.A.monte)} se perdieron, en promedio, ${nf(r)} hectáreas por año. El ritmo de los últimos años puede ser otro.`,
},
]
: [];
}
const dp = dep(),
ld = dp ? D.DP[S.pv].filter((d) => d[0] !== S.dp && D.DV[k][d[0]] !== undefined) : [];
const me = pv.reduce((a, b) => ((mal ? val(b) < val(a) : val(b) > val(a)) ? b : a)),
base = k === "transito" ? D.muer[S.pv] / v : T().mil ? 10 : (dp ? dp[2] : D.hog[S.pv]) / 100,
f = (x) => (mal ? v - x : x - v),
lack = mal ? v : 100 - v,
anios = (b) =>
k === "cloaca" && b > 0
? D.ritmo[S.pv] > 0.02
? `Al ritmo de 2010 a 2022, llevaría unos ${nf(b / D.ritmo[S.pv])} años.`
: "Entre 2010 y 2022 esa parte casi no creció o bajó."
: "",
ad = (kk, t, b) => {
if (b > 0.05)
M.push({
k: kk,
t,
b,
n: b * base,
x: (k === "transito" ? `Hoy son ${nf(D.muer[S.pv])} por año. ` : T().mil ? "" : `Es ${r1(b)} de cada 100 hogares del lugar. `) + anios(b),
});
};
if (dp) ad("prov", `Llegar al nivel de ${D.P[S.pv]}`, f(val()));
ad("pais", "Llegar al nivel del país", f(n0));
if (!dp) ad("mejor", `Llegar al nivel de ${D.P[me]}`, f(val(me)));
else if (ld.length) {
const z = ld.reduce((a, b) => ((mal ? D.DV[k][b[0]] < D.DV[k][a[0]] : D.DV[k][b[0]] > D.DV[k][a[0]]) ? b : a));
ad("mejor", `Llegar al nivel de ${z[1]}`, f(D.DV[k][z[0]]));
}
ad(
"mit",
k === "transito" ? "Bajar a la mitad" : k === "abandono" ? "Que dejen la mitad" : mal ? "Que les pase a la mitad" : "Que les falte a la mitad",
lack / 2,
);
return M;
};
const cubos = () =>
S.pr === "monte"
? [
["Menos de 10.000", 0, 1e4],
["De 10.000 a 100.000", 1e4, 1e5],
["De 100.000 a 500.000", 1e5, 5e5],
["Más de 500.000", 5e5, 1e12],
]
: S.pr === "transito"
? [
["Menos de 10", 0, 10],
["De 10 a 50", 10, 50],
["De 50 a 200", 50, 200],
["Más de 200", 200, 1e9],
]
: T().mil
? [
["Menos de 20", 0, 20],
["De 20 a 50", 20, 50],
["De 50 a 100", 50, 100],
["Más de 100", 100, 1e9],
]
: dep()
? [
["Menos de 100", 0, 100],
["De 100 a 1.000", 100, 1e3],
["De 1.000 a 10.000", 1e3, 1e4],
["Más de 10.000", 1e4, 1e12],
]
: [
["Menos de 10.000", 0, 1e4],
["De 10.000 a 50.000", 1e4, 5e4],
["De 50.000 a 200.000", 5e4, 2e5],
["Más de 200.000", 2e5, 1e12],
];
const dia = (f) => f.split("-").reverse().join("/"),
largo = (f) => new Date(f + "T12:00").toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" }),
a_ = (x) => (/^el /i.test(x) ? "al " + x.slice(3) : /^(la|las|los|un|una|unos|unas) /i.test(x) ? "a " + mi(x) : "a " + x),
limpia = (x) => x.replace(/([.?!]"?)\. /g, "$1 ").replace(/\.\.+/g, ".");
const partida = () => {
const t = T();
if (S.pr === "propio") return S.dat.trim();
if (!t.d) return t.hecho ? `${t.hecho} ${t.fu}.` : t.q;
return val() === undefined
? ""
: `${dep() ? `En ${dep()[1]}, ${fraseDe(cur())}. ` : ""}En ${lugar()}, ${frase()}.${S.cmp ? ` En ${D.P[S.cmp]}, ${frase(S.cmp)}.` : ""} ${t.d}, ${t.a}. ${t.fu}.`;
};
const ficha = () => {
const t = T(),
o = [],
ad = (h, ...x) => o.push([h, x.filter(Boolean).map(limpia)]),
p = S.per;
ad("El problema", partida());
if (medido("a") !== null) {
const n = nums(S.med.a).length;
ad(
"Lo que medimos",
`${S.med.que || t.med.que || "Nuestra medición"}: ${dice("a")}${esP() ? "" : `, con ${n} ${n === 1 ? "medición" : "mediciones"}`}.${S.med.esp.trim() ? ` Esperábamos ${S.med.esp.trim()}.` : ""}`,
);
}
ad("Lo que queremos averiguar", ...S.no.map((i) => t.no[i]));
ad(
"A quién escuchamos",
...S.voz.filter((v) => v.t.trim()).map((v) => `${v.q.trim() || "Una persona"}: "${v.t.trim()}"`),
S.sor.trim() && "No esperábamos: " + S.sor.trim(),
);
ad("Por qué pasa", ...S.cau.map((c) => `${c.t}${c.m ? " (" + c.m.toLowerCase() + ")" : ""}`));
ad("Lo que acá no pasa", ...t.ca.filter((_, i) => S.vis[i] === "n").map((c) => c[1]));
ad("Lo que ya se prometió", S.prom.trim());
ad("La pregunta", S.como.trim() ? `¿Cómo podríamos ${S.como.trim()}${S.para.trim() ? " para " + S.para.trim() : ""}?` : "");
ad("La idea", S.id >= 0 ? S.ideas[S.id].trim() : "");
ad("A quién deja afuera", S.afu.trim());
const e = [];
if (S.pr === "hospital" && S.map[0].ok) {
const b = mide();
S.map.forEach((a, i) => {
if (a.ok)
e.push(
`Mapa, prueba ${i + 1}, un hospital más en ${a.n}: esperábamos que se acercaran ${CU[a.r][0].toLowerCase()} y ${acer(b, mide(a.n)).toLowerCase()} (de ${b.l} a más de ${corte()} km)`,
);
});
}
if (S.num[0].ok && metas().length)
S.num.forEach((a, i) => {
const g = metas().find((m) => m.k === a.g);
if (a.ok && g) e.push(`Números, prueba ${i + 1}, ${mi(g.t)}: esperábamos ${cubos()[a.r][0].toLowerCase()} y dio ${nf(g.n)} ${t.u[1]}`);
});
if (p.que.trim() || p.r1 !== "")
e.push(
`Con personas: ${p.que.trim() || "mostramos la idea"}. Funciona si lo logran ${p.m} de ${p.n}. ${p.r1 === "" ? "Falta probarlo" : `Primera versión, ${p.r1} de ${p.n}`}${p.cam.trim() ? `. Cambiamos: ${p.cam.trim()}` : ""}${p.r2 !== "" ? `. Segunda versión, ${p.r2} de ${p.n}` : ""}`,
);
if (juicio() !== null && medido("a") !== null)
e.unshift(
`Antes y después: ${S.med.cam.trim()}. Íbamos a decir que funcionó con ${S.med.meta} ${esP() ? "de cada 10 " : unidad() && unidad() + " "}${t.med.mejor === "baja" ? "o menos" : "o más"}. Pasó de ${r1(medido("a"))} a ${r1(medido("b"))} ${esP() ? "de cada 10" : "en promedio"}, así que ${juicio() ? "llegó" : "no llegó"}${S.med.otra.trim() ? `. También cambió: ${S.med.otra.trim()}` : ""}`,
);
ad("Las pruebas", ...e);
ad(
"A quién se lo llevamos",
S.qui.trim(),
S.ped.trim() && "Pedimos: " + S.ped.trim(),
S.hac.trim() && "Hacemos: " + S.hac.trim(),
S.fec && "Volvemos a preguntar el " + dia(S.fec),
);
ad(
"Qué cambió en nosotros",
S.ini.trim() && `Creíamos: "${S.ini.trim()}"`,
S.ah.trim() && `Ahora creemos: "${S.ah.trim()}"`,
S.est && "Lo que esperábamos: " + S.est.toLowerCase(),
);
ad("Lo que queda para quien siga", S.fal.trim());
return o.filter((x) => x[1].length);
};
const tareas = () => {
const t = T(),
o = [],
dudas = t.ca.filter((_, i) => S.vis[i] === "d").map((c) => `"${c[1]}"`);
if (S.ej) return o;
if (!S.voz.some((v) => v.t.trim()) && (S.con >= 0 || S.pen))
o.push(S.con >= 0 ? `Hablar con ${mi(t.voz[S.con])}` : "Hablar con alguien que lo viva o que trabaje en esto");
if (dudas.length) o.push(`Averiguar si acá pasa esto: ${une(dudas)}`);
if (S.ban === "medir" && t.med) {
const que = S.med.que.trim() || t.med.que;
if (medido("a") === null)
o.push(`${esP() ? "Preguntar o mirar" : `Contar ${t.med.dia ? "durante cinco lluvias" : "durante cinco días"}`}${que ? ": " + mi(que) : ""}`);
else if (medido("b") === null)
o.push(S.med.cam.trim() ? `Cambiar una sola cosa (${mi(S.med.cam.trim())}) y volver a medir` : "Cambiar una sola cosa y volver a medir");
}
if (S.ban === "personas" && S.per.r1 === "") o.push(`Probar la idea con ${S.per.n} personas`);
if (S.qui.trim() && S.ped.trim()) o.push(`Mandarle la nota ${a_(S.qui.trim())}`);
if (S.fec) o.push(`Volver a preguntar el ${dia(S.fec)}`);
return o.map((x) => x.replace(/\.$/, ""));
};
const nota = () => {
const t = T(),
c = S.cau[S.foco],
donde = sitio() ? ` (${sitio()})` : "",
idea = S.id >= 0 ? S.ideas[S.id].trim() : "",
punto = (x) => (/[.?!]$/.test(x) ? x : x + "."),
sale = { Dato: "Hay un dato que la apoya.", Testimonio: "Nos la contó gente del lugar.", Sospecha: "Todavía es una sospecha nuestra." };
return [
S.qui.trim() ? `Para: ${mi(S.qui.trim())}` : "A quien corresponda:",
S.pr === "propio" ? `Estamos trabajando sobre este problema${donde}: ${punto(titulo())}` : `Estamos trabajando sobre esta pregunta${donde}: ${t.q}`,
!t.b && partida() && `Partimos de este dato. ${punto(partida())}`,
medido("a") !== null && `También lo medimos. ${S.med.que || t.med.que || "Lo que contamos"}: ${dice("a")}.`,
c && `Una de las causas que encontramos: ${punto(mi(c.t))} ${sale[c.m] || ""}`.trim(),
idea && `Queremos probar una idea chica: ${punto(mi(idea))}`,
S.hac.trim() && `De nuestra parte, vamos a hacer esto: ${punto(mi(S.hac.trim()))}`,
S.ped.trim() && `Les pedimos: ${punto(mi(S.ped.trim()))}`,
S.fec && `Les volvemos a escribir el ${largo(S.fec)}.`,
"Gracias por leernos.",
]
.filter(Boolean)
.map(limpia)
.join("\n\n");
};
const hecho = (i) =>
!![
S.ini.trim() || S.no.length,
S.pen || S.voz.some((v) => v.t.trim()),
S.cau.some((c) => c.m) && (S.cau.length > 2 || T().ca.every((_, j) => S.vis[j])),
S.id >= 0 && S.ideas[S.id].trim(),
S.map[0].ok || S.num[0].ok || S.per.r1 !== "" || medido("b") !== null,
S.ped.trim() && S.qui.trim(),
S.est,
][i];
const EJEMPLO = {
ej: 1,
el: 1,
cmp: "66",
no: [0, 3],
ini: "Falta un hospital más cerca.",
con: 0,
ya: 1,
voz: [
{ q: "Una preceptora", t: "La última vez estuvimos diez minutos buscando a quién llamar" },
{ q: "Un enfermero de la salita", t: "Muchas veces nos avisan tarde, y nosotros tenemos la radio" },
],
sor: "La salita puede pedir la ambulancia más rápido que la escuela",
cau: [
{ t: "La población está muy repartida", m: "Dato", d: "No sabemos" },
{ t: "Nadie sabe a quién llamar primero", m: "Testimonio", d: "La escuela" },
{ t: "Pasa poco transporte", m: "Sospecha", d: "La provincia" },
],
prom: "Un anuncio viejo de arreglo del camino. No encontramos en qué quedó",
foco: 1,
como: "lograr que cualquiera sepa qué hacer en los primeros cinco minutos",
para: "quienes están en la escuela",
ideas: ["Un cartel con los pasos y los teléfonos", "Un turno fijo de la enfermera en la escuela", "Un acuerdo con la salita sobre quién avisa", ""],
id: 0,
afu: "Quienes no pasan por la escuela y quienes todavía no leen",
ban: "personas",
corte: 30,
map: [
{ n: "Casa Colorada", r: 1, ok: 1 },
{ n: "Valle Grande", r: 1, ok: 1 },
],
per: {
que: "Un cartel en papel. Cada persona tiene que decir a quién llamaría primero, sin llamar",
n: 5,
m: 4,
r1: "2",
cam: "La salita va primera, con letra grande",
r2: "5",
},
hac: "Dejar el cartel corregido en la dirección y en el patio",
ped: "Saber en qué estado está el arreglo del camino",
qui: "El municipio",
fec: "2027-06-15",
ah: "También era que nadie sabía qué hacer.",
est: "No alcanza para saber",
fal: "Si el cartel se entiende en una urgencia de verdad, y cuánto tarda la ambulancia",
};
let LE = null,
LC = {},
ENVIA = -1,
SALE = 0,
FALLO = 0,
LLEGO = 0,
PASADO = 0;
const ABIERTA = Date.now();
const leidas = () => (LC[LE] ||= { co: {}, ve: {}, fal: "", cor: "" });
const guardaLectura = () => {
const hay = Object.values(LC).some((x) => x.fal || x.cor || Object.keys({ ...x.co, ...x.ve }).length);
try {
hay ? sessionStorage.setItem("lab2-lee", JSON.stringify(LC)) : sessionStorage.removeItem("lab2-lee");
} catch {}
};
const provDe = (x) => PV.find((p) => p === x || ANCLA(D.P[p]) === ANCLA(x)) || "";
const dirLectura = (p = LE) => "laboratorio?leer" + (p ? "=" + ANCLA(D.P[p]) : "");
const dichos = (k) => {
const t = TEMAS[k],
con = (c, L) => L.map((x, i) => [c + i, x]);
return [
["El dato", [["h", t.hecho]]],
[
"Por qué pasa",
con(
"c",
t.ca.map((c) => c[1]),
),
],
["Con quién hablar", con("v", t.voz)],
["Qué preguntar", con("p", t.pre)],
["Qué probar", con("i", t.id3)],
["Qué contar", [["m", t.med.que]]],
["Dónde más pasa", [["o", t.tam]]],
...(t.cui ? [["Qué cuidar", [["u", t.cui]]]] : []),
];
};
const fila = (k, [c, x], dice = `<p>${esc(x)}</p>`) => {
const i = `${k}-${c}`,
y = leidas().co[i],
t = y?.si ? "Deshacer" : "Corregir",
cual = esc(x.replace(/^(.{50,70}) .+$/, "$1"));
return `<li${y?.si ? ' class="si"' : ""}>${dice}${bt("corrige", i, t, "texto", ` aria-label="${t}: ${cual}"`)}${
y?.si ? campo("le-" + i, `¿Qué cambiarías?<span class="sr"> ${cual}</span>`, y.t, { n: 400 }) : ""
}</li>`;
};
const CONOCE = [
["Vivo ahí", "Vive ahí."],
["Lo conozco", "Conoce el lugar."],
["No lo conozco", "No conoce el lugar."],
];
const frases = (k) => {
const t = TEMAS[k],
[dato, causas, ...resto] = dichos(k),
lista = ([h, L]) => `<h3>${h}</h3><ul class="frases">${L.map((x) => fila(k, x)).join("")}</ul>`;
return `<ul class="frases">${fila(k, dato[1][0], `<p class="dato-g">${marca(t.hecho, t.cifra)}</p>${fuente(t.fu, t.url)}`)}</ul>${lista(causas)}${det(
"resto-" + k,
"Ver el resto: con quién hablar, qué probar y qué contar",
resto.map(lista).join(""),
)}<h3>¿Conocés este lugar?</h3><div class="ops trio" role="group" aria-label="¿Conocés este lugar? ${esc(t.lugar)}">${CONOCE.map(([x], i) => bt("conoce", `${k}-${i}`, x, "op", pulsado(leidas().ve[k] === i))).join("")}</div>`;
};
const corregidas = (k) =>
dichos(k)
.flatMap((x) => x[1])
.map(([c, x]) => [x, leidas().co[`${k}-${c}`]])
.filter((x) => x[1]?.si);
const parrafos = () => {
const L = leidas(),
f = new Date();
return [
`Lectura de los dos problemas de ${D.P[LE]}, en Datina`,
...deAca(LE).flatMap((k) => {
const [uno = L.ve[k] === 2 ? "" : "Nada para corregir.", ...mas] = corregidas(k).map(([x, y]) => `No es así: «${x}»${y.t.trim() ? `\nCambiaría: ${y.t.trim()}` : ""}`);
return [[TEMAS[k].n, CONOCE[L.ve[k]]?.[1], uno].filter(Boolean).join("\n"), ...mas];
}),
L.fal.trim() && `Qué falta: ${L.fal.trim()}`,
`Leída el ${f.toLocaleDateString("es-AR", { day: "numeric", month: "long" })} a las ${f.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })}`,
].filter(Boolean);
};
const mensaje = () => parrafos().join("\n\n");
const enTandas = (P) => {
const R = [""];
for (const p of P) {
if (R[R.length - 1].length + p.length > 3800) R.push("");
R[R.length - 1] += (R[R.length - 1] && "\n\n") + p;
}
return R.map((x, i) => (R.length > 1 ? `Parte ${i + 1} de ${R.length}\n\n${x}` : x));
};
const tope = () => (/Windows/.test(navigator.userAgent) ? 1900 : 6000),
CORREO = [...(D.co || "")].reverse().join(""),
porWhatsapp = () => "https://wa.me/?text=" + encodeURIComponent(mensaje()),
paraCorreo = () => mensaje() + (leidas().cor.trim() ? `\n\nCorreo: ${leidas().cor.trim()}` : ""),
correoCon = (t) => `mailto:${CORREO}?subject=${encodeURIComponent(`Lectura de ${D.P[LE]}`)}&body=${encodeURIComponent(t)}`;
const cuenta = () => {
const K = deAca(LE),
n = K.reduce((s, k) => s + corregidas(k).length, 0),
sin = K.filter((k) => leidas().ve[k] === 2).length;
return n
? `Marcaste ${n === 1 ? "una frase" : `${n} frases`} para corregir.`
: `No marcaste nada para corregir.${sin === K.length ? "" : ` Si lo ${ENVIA ? "enviás" : "mandás"} así, entendemos que ${sin ? "el que conocés " : ""}está bien contado.`}`;
};
const correoMal = () => leidas().cor.trim() && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(leidas().cor.trim());
let MAL = 0;
const cierre = () => {
const L = leidas(),
aMano = !ENVIA || FALLO;
return `<h2 tabindex="-1" id="q-cierre">Para terminar</h2>${campo("le-fal", "¿Qué problema falta?", L.fal, {
n: 900,
ay: `Uno que en ${esc(D.P[LE])} pese más que estos dos, o lo que quieras decirnos.`,
})}<div class="juntos">${campo("le-cor", "Tu correo", L.cor, { l: 1, m: "email", au: "email", ay: "Solo si querés que te contestemos." })}</div>${MAL && correoMal() ? '<p class="aviso mal" role="alert">Revisá el correo: no parece una dirección.</p>' : ""}<div class="manda">${
FALLO
? `<p class="aviso" role="alert" id="nosale" tabindex="-1">No se pudo enviar. Lo que escribiste no se perdió: ${ENVIA ? "probá de nuevo o " : ""}mandalo de otra forma.</p>`
: ""
}<p id="cuenta"></p>${ENVIA ? `<p class="botones">${bt("envia", 1, SALE ? "Enviando" : FALLO ? "Probar de nuevo" : "Enviar", "lleno")}</p>` : ""}${
aMano
? `<p class="botones">${PASADO ? `<a class="${ENVIA ? "borde" : "lleno"}" id="b-whatsapp" href="https://wa.me/" target="_blank" rel="noopener">Mandar por WhatsApp</a>` : ""}<a class="${ENVIA || PASADO ? "borde" : "lleno"}" id="b-correo" href="mailto:${CORREO}">Mandar por correo</a>${bt("copialo", 1, ic("copiar") + "Copiar", "borde")}</p>`
: ""
}<p class="ay">${
aMano ? `${PASADO ? "Por WhatsApp, a quien te pasó este enlace. " : ""}Por correo, a ${CORREO}.` : "Nos llega solo lo que marcaste y escribiste en esta pantalla."
} No hace falta que digas quién sos.</p>${det("mensaje", "Ver el mensaje", '<p id="mensaje"></p>')}</div>`;
};
const alDia = () => {
if (!LE || LLEGO) return;
$("cuenta").textContent = cuenta();
$("mensaje").textContent = mensaje();
if ($("b-whatsapp")) $("b-whatsapp").href = porWhatsapp();
const b = $("b-correo");
if (!b) return;
const todo = paraCorreo(),
entra = correoCon(todo).length <= tope();
b.href = correoCon(entra ? todo : "Pegá acá tu lectura: ya está copiada.\n\n");
b.onclick = entra
? null
: () => {
$("d-mensaje").open = true;
copia(todo, "No entra entera en el correo. Quedó copiada: pegala en el que se abre.", $("mensaje"));
};
};
const pregunta = () =>
LLEGO ? `Nos llegó tu lectura de ${D.P[LE]}` : LE ? `¿Contamos bien estos dos problemas de ${D.P[LE]}?` : "¿Contamos bien los problemas de tu provincia?";
const marcoLectura = () => {
const p = LE || "00";
return `<div id="ent" class="lee"><div id="cab" class="agua"><h1 id="h1" tabindex="-1">${esc(pregunta())}</h1><p class="bajada">${
LLEGO
? "Gracias. La leemos entera, y lo que haya que cambiar lo controlamos antes con una fuente."
: LE
? "Los buscamos desde lejos, en documentos. Si vivís ahí, leelos y corregí lo que no sea así. Son unos cinco minutos."
: "Elegimos dos de cada una y los buscamos desde lejos, en documentos. Elegí la tuya y corregí lo que no sea así."
}</p></div><div id="donde" class="agua">${
LLEGO
? `<p>Si conocés a alguien más que viva ahí, pasale el enlace.</p><p class="botones">${bt("pasala", 1, ic("copiar") + "Copiar el enlace", "lleno")}${bt("acasa", 1, "Trabajar un problema", "borde")}</p>`
: `<label for="pv">Tu provincia</label>${sel(
"pv",
PV.map((q) => [q, D.P[q]]),
LE,
LE ? "" : "Elegir",
)}`
}</div><div id="atlas" class="agua">${recorte(
p,
(m) =>
(LE ? deAca(LE) : Object.keys(D.F))
.map((k) => `<circle data-k="${k}" cx="${m.X([D.F[k].lat, D.F[k].lon]).toFixed(1)}" cy="${m.Y([D.F[k].lat, D.F[k].lon]).toFixed(1)}" r="${(m.W * 0.0175).toFixed(1)}"/>`)
.join(""),
LE ? `Relieve de ${D.P[LE]}, con sus dos lugares marcados` : `Relieve de la Argentina, con los ${CUANTOS} lugares marcados`,
)}</div><div id="cred" class="agua">${EOX}</div>${
LE && !LLEGO
? `<div id="leer">${deAca(LE)
.map(
(k, i) =>
`<section aria-labelledby="q-${k}"><div class="toma">${foto(k, TEMAS[k].lugar, "corre-" + k).replace(/<img /g, i ? '<img loading="lazy" ' : "<img ")}</div><div class="texto-l"><div><h2 id="q-${k}" tabindex="-1">${esc(TEMAS[k].q)}</h2><p class="ay">${esc(TEMAS[k].lugar)}</p></div><div id="fr-${k}"></div></div></section>`,
)
.join("")}<section aria-labelledby="q-cierre"><div class="texto-l" id="cierre"></div></section></div>`
: ""
}</div>`;
};
const dibLectura = () => {
const f = document.activeElement?.id,
forma = `lectura${LE}${LLEGO ? " ya" : ""}`;
document.title = `${pregunta()}${LLEGO ? "." : ""} Laboratorio | Datina`;
document.documentElement.dataset.lab = "entrada";
lab.className = `entrada${LE ? " una" : ""}`;
if (lab.dataset.forma !== forma) {
lab.dataset.forma = forma;
for (const k in M_) delete M_[k];
$("app").innerHTML = marcoLectura();
}
if (LE && !LLEGO) {
for (const k of deAca(LE)) pinta("fr-" + k, frases(k));
pinta("cierre", cierre());
alDia();
}
if (f && document.activeElement?.id !== f) $(f)?.focus({ preventScroll: true });
guardaLectura();
};
const pregunto = () => {
if (ENVIA >= 0) return;
fetch("/api/contacto")
.then((r) => r.json())
.then((j) => (ENVIA = j.envia ? 1 : 0))
.catch(() => (ENVIA = 0))
.then(() => LE !== null && dib());
};
const leeDe = (p, nueva) => {
if (LE === null && S.v < 0) YE = scrollY;
LE = p;
LLEGO = FALLO = MAL = 0;
anota(nueva);
if (nueva) llega();
else dib();
pregunto();
};
const escribeLectura = (t) => {
const i = t.id.slice(3),
L = leidas();
if (L.co[i]) L.co[i].t = t.value;
else L[i] = t.value;
guardaLectura();
alDia();
};
const enviaLectura = async () => {
if (SALE) return;
if (correoMal()) {
MAL = 1;
dib();
return $("le-cor").focus();
}
SALE = 1;
MAL = 0;
dib();
const p = LE,
correo = leidas().cor.trim();
let bien = 0;
try {
for (const [i, m] of enTandas(parrafos()).entries()) {
if (i) await new Promise((r) => setTimeout(r, 600));
const r = await fetch("/api/contacto", {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ mensaje: m, correo, ficha: "lectura-" + p, pregunta: D.P[p], web: "", t: Math.max(ABIERTA, Date.now() - 36e5) }),
});
if (r.status === 503) ENVIA = 0;
if (!r.ok || !(await r.json()).ok) throw 0;
}
bien = 1;
} catch {}
SALE = 0;
if (bien) delete LC[p];
if (LE !== p) return guardaLectura();
LLEGO = bien;
FALLO = 1 - bien;
if (bien) return llega();
dib();
$("nosale").focus();
};
const IC = {
atras: "M228,128a12,12,0,0,1-12,12H69l51.52,51.51a12,12,0,0,1-17,17l-72-72a12,12,0,0,1,0-17l72-72a12,12,0,0,1,17,17L69,116H216A12,12,0,0,1,228,128Z",
abajo: "M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z",
listo: "M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z",
mover:
"M240.49,136.49l-32,32a12,12,0,0,1-17-17L203,140H53l11.52,11.51a12,12,0,0,1-17,17l-32-32a12,12,0,0,1,0-17l32-32a12,12,0,1,1,17,17L53,116H203l-11.52-11.51a12,12,0,0,1,17-17l32,32A12,12,0,0,1,240.49,136.49Z",
cerrar:
"M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z",
copiar:
"M216,28H88A12,12,0,0,0,76,40V76H40A12,12,0,0,0,28,88V216a12,12,0,0,0,12,12H168a12,12,0,0,0,12-12V180h36a12,12,0,0,0,12-12V40A12,12,0,0,0,216,28ZM156,204H52V100H156Zm48-48H180V88a12,12,0,0,0-12-12H100V52H204Z",
bajar:
"M228,144v64a12,12,0,0,1-12,12H40a12,12,0,0,1-12-12V144a12,12,0,0,1,24,0v52H204V144a12,12,0,0,1,24,0Zm-108.49,8.49a12,12,0,0,0,17,0l40-40a12,12,0,0,0-17-17L140,115V32a12,12,0,0,0-24,0v83L96.49,95.51a12,12,0,0,0-17,17Z",
ficha:
"M84,108A12,12,0,0,1,96,96h64a12,12,0,0,1,0,24H96A12,12,0,0,1,84,108Zm32,28H96a12,12,0,0,0,0,24h20a12,12,0,0,0,0-24ZM228,48V156.69a19.86,19.86,0,0,1-5.86,14.14l-51.31,51.31A19.86,19.86,0,0,1,156.69,228H48a20,20,0,0,1-20-20V48A20,20,0,0,1,48,28H208A20,20,0,0,1,228,48ZM52,204h92V156a12,12,0,0,1,12-12h48V52H52Zm139-36H168v23Z",
cruz: "M232,108v40a16,16,0,0,1-16,16H164v52a16,16,0,0,1-16,16H108a16,16,0,0,1-16-16V164H40a16,16,0,0,1-16-16V108A16,16,0,0,1,40,92H92V40a16,16,0,0,1,16-16h40a16,16,0,0,1,16,16V92h52A16,16,0,0,1,232,108Z",
};
const ic = (n) => `<svg class="ic" viewBox="0 0 256 256" aria-hidden="true"><path d="${IC[n]}"/></svg>`,
bt = (a, x, t, c = "", mas = "") => `<button type="button" id="b-${a}-${x}" data-a="${a}" data-x="${x}" class="${c}"${mas}>${t}</button>`,
pulsado = (si) => ` aria-pressed="${!!si}"`,
enlace = (u, t) => `<a href="${esc(u)}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`,
img = (n) => `img/laboratorio/${n}.webp?v=${D.iv}`,
May = (t) => t && t[0].toUpperCase() + t.slice(1);
const sel = (id, ops, v, vac = "", mas = "") =>
`<span class="sel"><select id="${id}" autocomplete="off"${mas}>${vac ? `<option value="">${vac}</option>` : ""}${ops.map(([a, b]) => `<option value="${esc(a)}"${a === v ? " selected" : ""}>${esc(b)}</option>`).join("")}</select>${ic("abajo")}</span>`;
const campo = (k, et, v, { ay = "", l = 0, m = "", n = l ? 120 : 500, au = "off" } = {}) =>
`<div class="campo"><label for="${k}">${et}</label>${ay ? `<p class="ay" id="ay-${k}">${ay}</p>` : ""}${
l
? `<input id="${k}" data-k="${k}" maxlength="${n}" value="${esc(v)}"${m ? ` inputmode="${m}"` : ""}${ay ? ` aria-describedby="ay-${k}"` : ""} autocomplete="${au}">`
: `<textarea id="${k}" data-k="${k}" maxlength="${n}" rows="3"${ay ? ` aria-describedby="ay-${k}"` : ""}>${esc(v)}</textarea>`
}</div>`;
const AB = new Set();
const det = (k, t, x, c = "") => `<details id="d-${k}" class="${c}"${AB.has(k) ? " open" : ""}><summary>${t}${ic("abajo")}</summary><div>${x}</div></details>`;
let ED = "";
const preg = (k, t, r, x, ay = "") =>
r && ED !== k
? `<section class="preg lista"><h2 id="q-${k}" tabindex="-1">${t}</h2><p class="resp">${r}</p>${bt("ed", k, "Cambiar", "texto", ` aria-label="Cambiar: ${esc(t)}"`)}</section>`
: `<section class="preg"><h2 id="q-${k}" tabindex="-1">${t}</h2>${ay ? `<p class="ay">${ay}</p>` : ""}${x}</section>`;
const opciones = (a, L, e, c = "") => `<div class="ops ${c}">${L.map((x, i) => (x ? bt(a, i, x, "op", pulsado(e === i)) : "")).join("")}</div>`;
const fuente = (x, u) => `<p class="fuente">Fuente: ${enlace(u, esc(x))}</p>`;
const papel = (k, t, c) => `<a class="${c}" href="${hojas(k)}" target="_blank">${ic("bajar")}<span>${t}<span class="sr">, ${/PDF/.test(t) ? "" : "PDF que "}se abre aparte</span></span></a>`,
BAJAR = "Bajar las hojas en PDF";
const marca = (t, c) => esc(t).replace(esc(c), `<mark>${esc(c)}</mark>`),
marcada = (p = S.pv, v = val(p)) => (v === undefined ? "" : T().frase(`<mark>${numero(v)}</mark>`, v, p));
const foto = (q = S.pr, donde = sitio(), id = "corre") => {
const f = D.F[q],
par = f.antes || f.otra,
[i, d] = f.antes
? [
["-2", f.antes],
["", f.dia],
]
: [
["", f.dia],
["-2", f.otra],
],
k = [1, 2, 5, 10].filter((x) => x <= f.km * 0.4).pop(),
im = (s, alt) => `<img src="${img(q + s)}" width="1000" height="1000" alt="${alt}" decoding="async">`;
return `<figure${par ? ' class="par" style="--x:50"' : ""}><div class="cuad">${im(i[0], `Foto de satélite. ${esc(donde)}`)}${
par
? `${im(d[0], "")}<i>${ic("mover")}</i><input type="range" id="${id}" min="0" max="100" value="50" data-r="${q}" aria-label="Comparar las dos fechas" aria-valuetext="${mitad(50, i[1], d[1])}">`
: ""
}</div>${par ? `<p class="fechas"><b>${largo(i[1])}</b><b>${largo(d[1])}</b></p>` : ""}<figcaption><span class="esc" style="--k:${((100 * k) / f.km).toFixed(2)}%">${k} km</span><p>${esc(f.pie)}</p><p class="cred">Satélite Sentinel-2${par ? "" : `, ${largo(f.dia)}`}. Contiene datos modificados de Copernicus Sentinel (${[...new Set([i[1], d[1]].filter(Boolean).map((x) => x.slice(0, 4)))].join(" y ")}).</p></figcaption></figure>`;
};
const mitad = (v, a, b) => (v < 2 ? `Solo ${largo(b)}` : v > 98 ? `Solo ${largo(a)}` : `${v}% de ${largo(a)} y el resto de ${largo(b)}`);
const marco = (p, K = 1) => {
const [o, s, e, n, w, h] = D.M[p];
return { W: w * K, H: h * K, X: (z) => ((z[1] - o) / (e - o)) * w * K, Y: (z) => ((n - z[0]) / (n - s)) * h * K, km: (h * K) / ((n - s) * 111.195) };
};
const trazo = (p, m) => D.G[p].map((r) => "M" + r.map((z) => m.X(z).toFixed(1) + " " + m.Y(z).toFixed(1)).join("L") + "Z").join("");
const recorte = (p, adentro, et) => {
const m = marco(p);
return `<div class="mapa" style="--ra:${(m.W / m.H).toFixed(4)}"><img src="${img(p === "00" ? "pais" : "r" + p)}" width="${m.W}" height="${m.H}" alt="" decoding="async"><svg viewBox="0 0 ${m.W} ${m.H}" style="--w:${m.W}" role="img" aria-label="${esc(et)}">${adentro(m)}</svg></div>`;
};
const EOX = `<p class="cred">Mapa: ${enlace("https://cloudless.eox.at", "EOxCloudless")}, de EOX IT Services GmbH. Contiene datos modificados de Copernicus Sentinel 2016 y 2017.</p>`;
const pintado = () => {
const m = marco("00"),
v = D.V[S.pr],
L = Object.keys(D.P).filter((p) => v[p] !== undefined),
x = L.map((p) => v[p]).sort((a, b) => a - b),
a = x[0],
b = x[x.length - 2],
de = (z) => {
const t = Math.max(0, Math.min(1, (z - a) / (b - a)));
return Math.round(100 * (T().mal ? t : 1 - t));
},
tope = fmt(b) + " o más",
o = T().mal ? [fmt(a), tope] : [tope, fmt(a)];
return `<div class="dato"><div class="mapa" style="--ra:${(m.W / m.H).toFixed(4)}"><svg viewBox="-6 -6 ${m.W + 12} ${m.H + 12}" role="img" aria-label="Mapa de las 24 jurisdicciones pintado con este dato. Los mismos valores están en la tabla">${Object.keys(
D.G,
)
.sort((p, q) => (S.el && p === S.pv) - (S.el && q === S.pv))
.map(
(p) =>
`<path data-p="${p}" class="${S.el && p === S.pv ? "yo" : ""}" d="${trazo(p, m)}"${v[p] === undefined ? ' fill="none"' : ` style="--p:${de(v[p])}%"`}><title>${esc(D.P[p])}, ${fmt(v[p])}</title></path>`,
)
.join("")}</svg></div><p class="leyenda"><span>${o[0]}</span><i></i><span>${o[1]}</span></p></div>`;
};
const imagen = () => {
const t = T();
if (t.nat) return foto();
if (t.d) return pintado();
if (t.cifra) return `<div class="agua cifra" style="--n:${t.cifra.length}"><p>${esc(t.cifra)}</p></div>`;
if (S.pr === "propio") return `<div class="agua libre">${recorte(S.el ? S.pv : "00", () => "", `Relieve de ${S.el ? lugar() : "la Argentina"}`)}${EOX}</div>`;
return `<div class="agua lema"><p>${esc(t.med.que)}</p><small>Es lo que te proponemos contar. También podés elegir otra cosa.</small></div>`;
};
const estampa = () => {
const t = T();
if (t.nat) return `<img class="tira-foto" src="${img(S.pr)}" width="1000" height="1000" alt="" decoding="async">`;
if (t.d)
return `<div class="agua relieve">${S.pr === "hospital" && S.map[0].ok && S.v !== 4 ? dibujo(S.map[1].ok ? 1 : 0, 340, 250) : recorte(S.pv, () => "", `Relieve de ${lugar()}`)}${EOX}</div>`;
return t.cifra ? `<div class="agua cifra chica" style="--n:${t.cifra.length}"><p>${esc(t.cifra)}</p></div>` : "";
};
const MUESTRA = ["p38a", "p14b", "p66a", "p26b", "p30b", "p50a", "p02b", "p94a", "p54a", "p62b", "p58b", "p34b"];
const CUANTOS = D.NV.length;
let TODOS = 0,
YE = 0;
const tarjeta = (k, g, i = 1) => {
const t = TEMAS[k],
gr = g || !i || i === 11;
return bt(
"tema",
k,
`<img src="${img(k + "-c")}"${gr ? ` srcset="${img(k + "-c")} 360w, ${img(k)} 1000w" sizes="(max-width:599px) 100vw, 480px"` : ""}${g || !i ? "" : ' loading="lazy"'} width="360" height="360" alt="" decoding="async"><b>${esc(t.n)}</b><span>${esc(g ? t.q : D.P[t.p])}</span>${g ? `<small>${esc(t.lugar)}</small>` : ""}`,
"lugar",
);
};
const muro = () => {
const L = TODOS ? D.NV.map((t) => t.id).sort((a, b) => D.F[b].lat - D.F[a].lat) : MUESTRA;
return `<section class="muro${TODOS ? " todo" : ""}"><h2 id="q-muro" tabindex="-1">${TODOS ? `Los ${CUANTOS} lugares, de norte a sur` : `Algunos de los ${CUANTOS} lugares`}</h2><div>${L.map((k, i) => tarjeta(k, 0, TODOS || i)).join("")}</div>${TODOS ? "" : bt("todos", 1, `Ver los ${CUANTOS} lugares`, "borde")}</section>`;
};
const ANCLA = (n) => n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ /g, "-");
const indice = () => {
const P = S.el ? pesan(S.pv) : [],
uno = (k) => {
const t = TEMAS[k];
if (S.el && t.d && val(S.pv, k) === undefined) return `<p class="sin">${esc(t.n)}<small>Sin dato de ${esc(lugar())}</small></p>`;
return bt("tema", k, P.includes(k) ? `<mark>${esc(t.n)}</mark><span class="sr">, resaltado</span>` : esc(t.n));
};
return `<section class="temas"><h2 id="q-temas" tabindex="-1">O empezá por un tema</h2><p>${
P.length
? `Resaltamos ${["", "uno", "dos", "tres"][P.length]} que en ${esc(lugar())} pesa${P.length > 1 ? "n" : ""} más que en la mayoría de las provincias.`
: "Con tu provincia elegida, resaltamos los que más pesan ahí."
}</p><div>${INDICE.map(([n, L]) => `<div><h3 id="${ANCLA(n)}" tabindex="-1">${n}</h3><ul>${L.map((k) => `<li>${uno(k)}</li>`).join("")}</ul></div>`).join("")}</div></section>`;
};
const mini = (k) => (TEMAS[k].nat ? `<img src="${img(k + "-c")}" width="360" height="360" alt="" decoding="async">` : "");
const empezados = () => {
const L = [...(S.ej || vacio(S) ? [] : [S]), ...Object.values(OT)];
return L.length
? `<section class="sigue"><h2>Lo que empezaste</h2><div>${L.map((s) => bt("sigue", clave(s), `${mini(s.pr)}<span><b>${esc(nombre(s))}</b><small>${TEMAS[s.pr].d ? esc(D.P[s.pv]) + ". " : ""}Ibas por ${PASOS[s.u][0]}</small></span>`)).join("")}</div></section>`
: "";
};
const entrada = () => {
const p = S.el ? S.pv : "00",
L = S.el ? deAca(S.pv) : [],
K = S.el ? L : Object.keys(D.F);
return `<div id="ent"><div id="cab" class="agua"><h1 id="h1" tabindex="-1">¿Qué problema${S.el ? ` de ${esc(lugar())}` : ""} querés trabajar?</h1><p class="bajada">${
S.el
? "Los buscamos desde lejos, en documentos. Si en tu lugar importa otro, empezá por ese."
: "Elegí un lugar o un tema. Averiguás por qué pasa, probás una idea y dejás una ficha para quien siga."
}</p></div><div id="donde" class="agua"><label for="pv">Tu provincia</label>${sel(
"pv",
PV.map((q) => [q, D.P[q]]),
S.el ? S.pv : "",
"Todo el país",
)}${S.el ? "" : `<p>${bt("temas", 1, "Empezar por un tema", "texto")}${bt("ejemplo", 1, "Ver un ejemplo terminado", "texto")}</p>`}</div><div id="atlas" class="agua">${recorte(
p,
(m) =>
(S.el
? ""
: Object.keys(D.G)
.map((q) => `<path data-p="${q}" d="${trazo(q, m)}"><title>${esc(D.P[q])}</title></path>`)
.join("")) +
K.map(
(k) => `<circle data-k="${k}" cx="${m.X([D.F[k].lat, D.F[k].lon]).toFixed(1)}" cy="${m.Y([D.F[k].lat, D.F[k].lon]).toFixed(1)}" r="${(m.W * 0.0175).toFixed(1)}"/>`,
).join(""),
S.el ? `Relieve de ${lugar()}, con sus dos lugares marcados` : `Relieve de la Argentina, con los ${CUANTOS} lugares marcados`,
)}</div><div id="cred" class="agua">${EOX}</div><div id="resto">${empezados()}${
S.el
? `<section class="dos">${L.map((k) => tarjeta(k, 1)).join("")}<p class="fuente">¿Vivís en ${esc(lugar())} y algo no es así? ${avisanos(S.pv, "Avisanos")}.</p></section>`
: muro()
}${indice()}<section class="mio"><div><h2>¿No está el tuyo?</h2><p>Si ya sabés qué te preocupa, empezá por ahí. El recorrido es el mismo.</p>${bt("tema", "propio", "Escribir mi problema", "borde")}</div><div><h2>¿Lo vas a usar en clase?</h2><p>Abrí un problema y bajá su guía docente y siete hojas para cada equipo. Si el problema lo elige el curso, usá las hojas en blanco.</p>${papel("propio", "Bajar las hojas en blanco", "borde")}</div></section></div>${final()}</div>`;
};
const DE_FOTOS = Object.values(D.F).flatMap((f) => [f.dia, f.antes, f.otra].filter(Boolean).map((x) => +x.slice(0, 4)));
const final = () =>
`<div id="fin"><p>Sin registrarse. Lo que escribís en un problema queda en esta pestaña y no se envía a ningún lado.${LOC ? " También quedó guardado en este aparato, porque lo pediste." : ""}</p>${
vacio(S) && !Object.keys(OT).length && !Object.keys(LC).length ? "" : `<p>${bt("borra", BO ? 2 : 1, BO ? "Sí, borrar todo" : "Borrar todo lo que escribí", "texto")}</p>`
}${S.el ? "" : `<p>Los problemas de cada lugar los buscamos desde lejos, en documentos. Si vivís ahí y algo no es así, o falta uno más importante, ${avisanos("", "avisanos")}.</p>`}<p>Las fotos de los lugares contienen datos modificados de Copernicus Sentinel, de ${Math.min(...DE_FOTOS)} a ${Math.max(...DE_FOTOS)}. Íconos de Phosphor. ${enlace("img/laboratorio/licencias.txt", "Licencias")}</p></div>`;
let BO = 0;
const tira = (L, at, yo, et) => {
const v = L.map((x) => x[2]),
a = Math.min(...v),
b = Math.max(...v),
X = (z) => (b > a ? ((z - a) / (b - a)) * 100 : 50).toFixed(2),
de = (id) => L.find((x) => x[0] === id),
rot = (x, c) => (x ? `<span class="${c}" style="--x:${X(x[2])}">${esc(x[1])}, ${fmt(x[2])}</span>` : ""),
pa = at === "c" ? ["00", "El país", val("00")] : null,
ot = at === "c" && S.cmp ? de(S.cmp) : null;
return `<div class="tira" role="img" aria-label="${esc(et)}">${rot(de(yo), "yo")}<div>${pa ? `<u style="--x:${X(Math.max(a, Math.min(b, pa[2])))}"></u>` : ""}${L.map(([id, n, z]) => `<i data-${at}="${id}"${id === yo ? ' class="yo"' : ot && id === S.cmp ? ' class="ot"' : ""} style="--x:${X(z)}" title="${esc(n)}, ${fmt(z)}"></i>`).join("")}</div>${pa ? rot(["", pa[1], Math.max(a, Math.min(b, pa[2]))], "pa").replace(/, [^,<]*</, `, ${fmt(pa[2])}<`) : ""}${ot ? rot(ot, "ot") : ""}</div>`;
};
const cerca = () => {
if (!hayDep()) return "";
const L = D.DP[S.pv].filter((d) => D.DV[S.pr][d[0]] !== undefined).map((d) => [d[0], d[1], D.DV[S.pr][d[0]]]),
y = dep();
return `<div class="campo"><label for="dp">Más cerca: tu ${S.pv === "02" ? "comuna" : S.pv === "06" ? "partido" : "departamento"}</label>${sel("dp", L, S.dp, S.pv === "02" ? "Toda CABA" : "Toda la provincia")}</div>${y ? `${tira(L, "dp", S.dp, `${L.length} lugares de ${lugar()}, de menor a mayor. ${y[1]}: ${fmt(cur())}`)}<p class="aviso">En ${esc(y[1])}, ${fraseDe(cur())}. De acá en adelante trabajás con este lugar.</p>` : ""}`;
};
const conDato = () => {
const t = T(),
L = PV.filter((p) => val(p) !== undefined),
todas = PV.filter((p) => val(p) !== undefined || p === S.pv).map((p) => [p, D.P[p]]);
if (!S.el)
return `<p class="dato-g">En el país, ${marcada("00")}.</p><div class="campo"><label for="pv">¿Y en tu provincia?</label><p class="ay" id="ay-pv">Para seguir, elegila de la lista o tocala en el mapa.</p>${sel(
"pv",
L.map((p) => [p, D.P[p]]),
"",
"Elegir",
' aria-describedby="ay-pv"',
)}</div>`;
return `<p class="dato-g">${val() === undefined ? `No hay dato de ${esc(lugar())} para este problema. Elegí otra provincia.` : `En ${esc(lugar())}, ${marcada()}.`}</p>${tira(
L.map((p) => [p, D.P[p], val(p)]),
"c",
S.pv,
`Las jurisdicciones de menor a mayor. ${lugar()}: ${fmt(val())}. El país: ${fmt(val("00"))}`,
)}<div class="juntos"><div class="campo"><label for="pv">Provincia</label>${sel("pv", todas, S.pv)}</div><div class="campo"><label for="cmp">Comparar con</label>${sel(
"cmp",
L.filter((p) => p !== S.pv).map((p) => [p, D.P[p]]),
S.cmp,
"Elegir",
)}</div></div>${S.cmp ? `<p class="aviso">En ${esc(D.P[S.cmp])}, ${frase(S.cmp)}. ¿En qué se parecen los dos lugares, y en qué no?</p>` : ""}${cerca()}${
S.pr === "vacian" && D.mas[S.pv].length
? `<p>Los que más perdieron en ${esc(lugar())}: ${D.mas[S.pv].map((m) => `${esc(m[0])} (${r1(m[1])}% menos)`).join(", ")}.</p>`
: ""
}<p class="fuente">${esc(t.d)}, ${t.a}. Fuente: ${esc(t.fu)}. ${enlace(t.fi, "Ver la ficha en Datina")}</p>${det(
"tabla",
`Ver las ${L.length} en una tabla`,
`<table><thead><tr><th scope="col">Jurisdicción</th><th scope="col">Valor</th></tr></thead><tbody>${[...L]
.sort((a, b) => val(b) - val(a))
.map((p) => `<tr><td>${esc(D.P[p])}</td><td>${fmt(val(p))}</td></tr>`)
.join("")}</tbody></table>`,
)}`;
};
const avisanos = (p, t) => `<a href="${dirLectura(p)}" data-a="leer" data-x="${p}">${t}</a>`;
const avisar = () => `<p class="fuente">Lo buscamos desde lejos, en documentos. ¿En tu lugar no es así? ${avisanos(T().p, "Avisanos")}.</p>`;
const enPapel = () => `<div class="papel">${papel(S.pr, BAJAR, "borde")}<p class="ay">8 carillas para imprimir: la guía docente y siete hojas para cada equipo.</p></div>`;
const Ver = () => (S.sb ? pensar() : mirar() + enPapel());
const mirar = () => {
const t = T();
return S.pr === "propio"
? campo("tit", "Ponele un nombre corto", S.tit, { l: 1, n: 60, ay: "Por ejemplo, el patio se inunda." }) +
campo("dat", "¿Qué muestra que pasa?", S.dat, { ay: "Cuántas veces, a cuántas personas, desde cuándo. Si no hay un dato, contalo." })
: t.d
? conDato()
: t.hecho
? `<p class="dato-g">${marca(t.hecho, t.cifra)}</p>${fuente(t.fu, t.url)}${t.nat ? avisar() : ""}${t.tam ? det("tam", "¿Pasa en otros lugares?", `<p>${esc(t.tam)}</p><p class="ay">Esta comparación es nuestra y no tiene una fuente detrás.</p>`) : ""}`
: `<p class="dato-g">Nadie midió esto todavía. El primer número lo vas a hacer vos.</p>`;
};
const pensar = () =>
`<section class="preg"><div class="marcas" role="group" aria-labelledby="h1">${T()
.no.map(
(x, i) => `<label><input type="checkbox" id="b-no-${i}" data-a="no" data-x="${i}"${S.no.includes(i) ? " checked" : ""}><span>${esc(x)}</span></label>`,
)
.join(
"",
)}</div></section><section class="preg">${campo("ini", "¿Por qué creés que pasa?", S.ini, { ay: "Tu primera idea, como te salga. Al final la vas a volver a leer." })}</section>`;
const suyas = () => {
const t = T(),
i = S.con;
return t.nat && i >= 0 ? [t.pre[i], ...t.pre.filter((_, j) => j !== i)] : t.pre;
};
const Escuchar = () => {
const t = T(),
hay = S.voz.some((v) => v.t.trim() || v.q.trim()),
dos = S.voz[1].t || S.voz[1].q || AB.has("otra-voz");
return `${preg("con", "¿Con quién vas a hablar?", S.con >= 0 ? esc(t.voz[S.con]) : "", opciones("con", t.voz.map(esc), S.con, "gente"))}<section class="preg"><h2 id="q-pre" tabindex="-1">Qué preguntar</h2><ul class="charla">${suyas()
.map((x) => `<li>${esc(x)}</li>`)
.join(
"",
)}${S.no.length ? `<li class="mias">Y lo que querías averiguar:${S.no.map((i) => `<span>${esc(t.no[i])}</span>`).join("")}</li>` : ""}</ul><p class="ay">No anotes nombres ni preguntes por la salud o los problemas de nadie. ${esc(t.cui || "Si sos menor, acordá la charla con un adulto.")}</p>${bt("copre", 1, ic("copiar") + "Copiar las preguntas", "borde")}</section>${preg(
"ya",
"¿Ya hablaste con alguien?",
S.pen ? "Todavía no. Quedó como tarea en tu ficha." : S.ya || hay ? "Sí" : "",
`<div class="ops par">${bt("ya", 1, "Sí, y quiero anotarlo", "op", pulsado(S.ya))}${bt("pen", 1, "Todavía no", "op", pulsado(S.pen))}</div>`,
)}${
!S.pen && (S.ya || hay)
? `<section class="preg voces">${[0, ...(dos ? [1] : [])]
.map(
(i) =>
`<div>${campo(`voz-${i}-q`, i ? "Otra persona" : "¿Quién es?", S.voz[i].q, { l: 1, ay: i ? "" : "Su relación con el tema, sin el nombre." })}${campo(`voz-${i}-t`, "¿Qué te contó?", S.voz[i].t, { ay: i ? "" : "Con sus palabras." })}</div>`,
)
.join("")}${dos ? "" : bt("otravoz", 1, "Sumar otra persona", "texto")}${campo("sor", "¿Qué no esperabas escuchar?", S.sor)}</section>`
: ""
}`;
};
const carta = () => T().ca.findIndex(([, t], i) => !S.vis[i] || (S.vis[i] === "s" && S.cau.some((c) => c.t === t && !c.m)));
const SABE = ["Hay un dato", "Me lo contaron", "Lo sospecho"];
const Desarmar = () => {
const t = T(),
i = carta(),
quedan = t.ca.filter((_, j) => !S.vis[j]).length,
dice2 = i >= 0 && S.vis[i] === "s",
sin = S.cau.findIndex((c) => !c.m && !t.ca.some((x) => x[1] === c.t));
return `${
i >= 0
? `<section class="mazo" data-q="${quedan + (dice2 ? 1 : 0)}" aria-labelledby="q-carta"><p class="grupo"><span>${GR[t.ca[i][0]]}</span><span>${dice2 ? "Pasa acá" : quedan === 1 ? "Queda una" : `Quedan ${quedan}`}</span></p><h2 id="q-carta" tabindex="-1">${esc(t.ca[i][1])}</h2>${
dice2
? `<p class="como">¿Cómo lo sabés?</p><div class="tres">${SABE.map((x, j) => bt("sabe", j, x, "borde")).join("")}</div>`
: `<p class="como">¿Pasa en tu lugar?</p><div class="tres">${bt("pasa", "s", "Sí, pasa", "borde")}${bt("pasa", "n", "No pasa", "borde")}${bt("pasa", "d", "No sé", "borde")}</div>`
}${i || dice2 ? bt("vuelve", 1, "Volver a la anterior", "texto") : ""}</section>`
: `<section class="mazo fin"><h2 id="q-carta" tabindex="-1">${S.cau.length ? `${S.cau.length === 1 ? "Una causa pasa" : `${S.cau.length} causas pasan`} en tu lugar` : "Ninguna de estas causas pasa en tu lugar"}</h2><p>${S.cau.length ? "En el paso que sigue elegís por cuál empezar." : "Escribí abajo la que sí pasa."}</p>${bt("vuelve", 1, "Volver a la anterior", "texto")}</section>`
}${
S.cau.length
? `<section class="preg"><h2 id="q-cau" tabindex="-1">Por qué pasa, hasta ahora</h2><ul class="causas">${S.cau.map((c, j) => `<li><p>${esc(c.t)}${c.m ? `<small>${SABE[AP.indexOf(c.m)]}</small>` : ""}</p>${bt("saca", j, ic("cerrar"), "redondo", ` aria-label="Sacar: ${esc(c.t)}"`)}${j === sin ? `<div class="tres">${SABE.map((x, h) => bt("marca", j + "-" + h, x, "borde")).join("")}</div>` : ""}</li>`).join("")}</ul></section>`
: ""
}<section class="preg"><div class="suma">${campo("otra", "Otra causa, la tuya", S.otra, { l: 1, n: 90 })}${bt("suma", 1, "Agregar", "borde")}</div></section>${det(
"prom",
"¿Alguien prometió arreglarlo?",
campo("prom", "Un anuncio, una ordenanza o una obra", S.prom, {
ay: "Con su fecha y en qué quedó. Buscá en noticias, actas o en la página del municipio.",
}),
)}<p class="ay">Las causas las escribimos nosotros para empezar. Nadie las comprobó en tu lugar.</p>`;
};
const Elegir = () => {
const t = T(),
c = S.cau[S.foco],
L = S.cau.length ? S.cau.map((x) => `${esc(x.t)}${x.m ? `<small>${SABE[AP.indexOf(x.m)]}</small>` : ""}`) : t.ca.map((x) => esc(x[1])),
id = S.id >= 0 ? S.ideas[S.id] : "";
return `${preg(
"foco",
"¿Con qué causa empezás?",
c ? esc(c.t) : "",
opciones(S.cau.length ? "foco" : "toma", L, S.foco),
S.cau.length ? "Alcanza con una en la que puedas hacer algo, aunque sea chico." : "En el paso anterior no marcaste ninguna. Podés elegir una de acá.",
)}${
c
? preg("dec", "¿Quién puede cambiar eso?", esc(c.d), opciones("dec", DE, DE.indexOf(c.d), "par")) +
(/provincia|Nación/.test(c.d) ? `<p class="aviso">Lo decide ${mi(c.d)}. Igual podés documentarlo, preguntar y pedir.</p>` : "") +
det(
"como",
"Convertirla en una pregunta",
campo("como", "¿Cómo podríamos…", S.como, { l: 1, ay: "Por ejemplo, lograr que cualquiera sepa qué hacer." }) +
campo("para", "¿Para quién?", S.para, { l: 1, ay: "Por ejemplo, quienes están en la escuela a la tarde." }),
) +
`<section class="preg"><h2 id="q-id" tabindex="-1">¿Qué probarías?</h2><p class="ay">Una idea chica, que se pueda probar en una semana. Tocá una para cambiarla, o escribí la tuya.</p><div class="ops ideas">${[
0, 1, 2,
]
.map((i) => bt("id", i, `${esc(S.ideas[i].trim() || t.id[i])}<small>${TI[i]}</small>`, "op", pulsado(S.id === i)))
.join("")}${bt("id", 3, `${esc(S.ideas[3].trim() || "Otra, la mía")}`, "op", pulsado(S.id === 3))}</div>${
S.id >= 0 ? campo("ideas-" + S.id, S.id === 3 ? "Tu idea" : "Escribila con tus palabras", id, { n: 200 }) : ""
}</section>${
S.id >= 0 && id.trim()
? `<section class="preg">${campo("afu", "¿A quién deja afuera?", S.afu, { l: 1, ay: "Toda idea deja a alguien afuera. Por ejemplo, quienes viven lejos o todavía no leen." })}</section>`
: ""
}`
: ""
}`;
};
const PR = {
mapa: ["En el mapa", "Poné un hospital más y mirá qué escuelas quedan más cerca"],
numeros: ["Con números", "Elegí una meta y mirá de qué tamaño es el problema"],
medir: ["Antes y después", "Medí, cambiá una sola cosa y volvé a medir"],
personas: ["Con personas", "Mostrá tu idea en chico a gente de verdad"],
};
const Probar = () => {
const o = pruebas(),
id = S.id >= 0 && S.ideas[S.id].trim();
return `${id ? `<p class="idea">Tu idea: <b>${esc(id)}</b></p>` : ""}${
o.length > 1
? preg(
"ban",
"¿Cómo lo vas a probar?",
S.ban ? PR[S.ban][0] : "",
`<div class="ops">${o.map((b) => bt("ban", b, `${PR[b][0]}<small>${PR[b][1]}</small>`, "op", pulsado(S.ban === b))).join("")}</div>`,
)
: ""
}${S.ban ? BAN[S.ban]() : ""}${/mapa|numeros/.test(S.ban) ? `<p class="ay">Es una simulación: ayuda a pensar y no prueba que tu idea funcione. Para eso hace falta probarla con gente.</p>` : ""}`;
};
const cinco = (k) => {
const a = S.med[k],
n = nums(a),
m = Math.max(1, ...nums(S.med.a), ...nums(S.med.b));
return `<div class="dias">${a
.map(
(_, i) =>
`<div><i style="--h:${num(a[i]) === null ? 0 : Math.max(3, (100 * num(a[i])) / m).toFixed(1)}%"></i><input id="med-${k}-${i}" data-k="med-${k}-${i}" inputmode="decimal" maxlength="6" value="${esc(a[i])}" autocomplete="off"><label for="med-${k}-${i}">${T().med.dia || "Día"} ${i + 1}</label></div>`,
)
.join("")}</div>${n.length ? `<p class="res">${dice(k)}${n.length < 5 ? `, con ${n.length} ${n.length === 1 ? "medición" : "mediciones"}` : ""}</p>` : ""}`;
};
const varias = (k) => {
const a = S.med["p" + k],
v = medido(k);
return `<div class="juntos">${[
`¿Cuánt${/^(avisos|estudiantes)/.test(unidad()) ? "o" : "a"}s ${unidad() || "preguntaste o miraste"}, en total?`,
"¿En cuántos casos se cumple?",
]
.map(
(t, i) =>
`<div class="campo"><label for="med-p${k}-${i}">${t}</label><input id="med-p${k}-${i}" data-k="med-p${k}-${i}" inputmode="numeric" maxlength="5" value="${esc(a[i])}" autocomplete="off"></div>`,
)
.join(
"",
)}</div>${mal2(k) ? `<p class="aviso mal" role="alert">No pueden ser más que el total. Revisá los dos números.</p>` : v === null ? "" : `${cuadros(10, v, 0, `${r1(v)} de cada 10`)}<p class="res">${dice(k)}</p>`}`;
};
const toma = (k) => (esP() ? varias(k) : cinco(k));
const cuadros = (n, a, b, et) => {
const F = n === 10 ? 10 : 20,
c = 10,
pinta = (i, d, h, col) => {
const x = Math.max(0, Math.min(1, d - i)),
y = Math.max(0, Math.min(1, h - i));
return y > x
? `<rect class="${col}" x="${(i % F) * c + 1 + x * 8}" y="${Math.floor(i / F) * c + 1}" width="${((y - x) * 8).toFixed(2)}" height="8"/>`
: "";
};
return `<svg class="cuadros" viewBox="0 0 ${F * c} ${(n / F) * c}" role="img" aria-label="${esc(et)}">${Array.from({ length: n }, (_, i) => `<rect x="${(i % F) * c + 1}" y="${Math.floor(i / F) * c + 1}" width="8" height="8"/>${pinta(i, 0, a, "hoy")}${pinta(i, a, a + b, "mas")}`).join("")}</svg>`;
};
let MB = null;
const ancho = () => {
const z = $("zona"),
c = z && getComputedStyle(z);
return Math.max(240, Math.min(640, c ? z.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) : innerWidth - 40));
};
const dibujo = (t, an, al) => {
const e = esc_(S.pv),
[, , , , w, h] = D.M[S.pv],
m = marco(S.pv, Math.min(an / w, al / h)),
c = corte(),
a = S.map[t],
ver = a.ok ? mide(a.n) : t && !a.n ? mide(S.map[0].n) : mide(),
chica = al < 300 ? 0.7 : 1,
p = (x) => x.toFixed(1),
cruz = (q, l) => `<use href="#cruz" x="${p(m.X(q) - l / 2)}" y="${p(m.Y(q) - l / 2)}" width="${l}" height="${l}"/>`,
n = a.n || (t ? S.map[0].n : ""),
q = n && e.find((s) => s[3] === n && !s[4]),
der = q && m.X(q) > m.W * 0.6;
if (al > 300) MB = { e, X: m.X, Y: m.Y, t };
return `<svg${al > 300 ? ' id="mb"' : ""} class="esc-mapa" viewBox="0 0 ${p(m.W)} ${p(m.H)}" style="max-width:${p(m.W)}px" role="img" aria-label="${esc(`${lugar()}, con sus ${e.length} secundarias rurales y los hospitales públicos. ${ver.l} escuelas están a más de ${c} kilómetros`)}"><defs><symbol id="cruz" viewBox="0 0 256 256"><rect width="256" height="256" rx="48" fill="#fff" stroke="#18212b" stroke-width="20"/><path d="${IC.cruz}" fill="#18212b" transform="translate(51 51) scale(.6)"/></symbol></defs><image href="${img("r" + S.pv)}" width="${p(m.W)}" height="${p(m.H)}"/>${q ? `<circle class="alcance" cx="${p(m.X(q))}" cy="${p(m.Y(q))}" r="${p(c * m.km)}"/>` : ""}${D.H.filter(
(z) => m.X(z) > 2 && m.X(z) < m.W - 2 && m.Y(z) > 2 && m.Y(z) < m.H - 2,
)
.map((z) => cruz(z, 13 * chica))
.join("")}${e
.map((s, i) => [s, ver.k[i] > c])
.sort((x, y) => x[1] - y[1])
.map(([s, l]) => `<circle class="${l ? "lejos" : "cerca"}" cx="${p(m.X(s))}" cy="${p(m.Y(s))}" r="${p((l ? 5 : 3.6) * chica)}"/>`)
.join(
"",
)}${q ? `${cruz(q, 24 * chica)}<text x="${p(m.X(q) + (der ? -17 : 17) * chica)}" y="${p(m.Y(q) + 5)}" text-anchor="${der ? "end" : "start"}">${esc(n)}</text>` : ""}</svg>`;
};
const MEM = (r, n, m) => (r === "" ? "" : +r >= m ? "Funcionó según lo que fijaste antes." : "No llegó a lo que fijaste antes. Es información, no un fracaso.");
const BAN = {
mapa: () => {
const e = esc_(S.pv),
c = corte(),
b = mide(),
ap = e.filter((s) => s[4]).length,
t = S.map[0].ok ? 1 : 0,
a = S.map[t],
L = [...new Set(e.filter((s) => !s[4]).map((s) => s[3]))].sort((x, y) => x.localeCompare(y, "es"));
const res = (i) => {
const m = mide(S.map[i].n),
p = CU[S.map[i].r],
f = (b.l - m.l) / b.l;
return `<p class="res">${acer(b, m)}</p><p>Eran ${b.l} a más de ${c} km y quedan ${m.l}. ${f >= p[1] && f <= p[2] ? "Es lo que esperabas." : `Esperabas "${p[0].toLowerCase()}". ¿Qué no habías tenido en cuenta?`} La más lejana ${m.m < b.m - 0.05 || m.w !== b.w ? `pasa a ser la de ${esc(m.w)}, a ${r1(m.m)} km` : `sigue siendo la de ${esc(b.w)}, a ${r1(b.m)} km`}.</p>`;
};
return `<section class="preg"><h2 id="q-mapa" tabindex="-1">¿Dónde pondrías un hospital más?</h2>${
b.l
? `<p>Hoy son ${b.l} de ${e.length} las secundarias rurales a más de ${c} km de un hospital público con internación.</p>`
: `<p>Ninguna está a más de ${c} km. Probá con una distancia menor.</p>`
}<div class="tramo" role="group" aria-label="Desde qué distancia es lejos">${[10, 20, 30, 50].map((x) => bt("corte", x, x + "\u00a0km", "", pulsado(x === c) + (S.map[0].ok ? " disabled" : ""))).join("")}</div><div class="agua sobre">${dibujo(t, ancho(), 480)}</div><ul class="clave"><li><i class="lejos"></i>A más de ${c} km</li><li><i class="cerca"></i>Más cerca</li><li><i class="hosp">${ic("cruz")}</i>Hospital</li></ul>${
S.map[0].ok ? `<div class="prueba"><h3>Primera prueba: ${esc(S.map[0].n)}</h3>${res(0)}</div>` : ""
}${
b.l
? `<div class="prueba"><h3>${t ? "Segunda prueba: cambiá solo el lugar" : "Elegí el lugar"}</h3>${
a.ok
? `<p><b>${esc(a.n)}</b></p>${res(t)}${bt("remapa", 1, "Cambiar la segunda", "borde")}`
: `<div class="campo"><label for="lug">Tocá el mapa o elegí de la lista</label>${sel(
"lug",
L.filter((n) => !t || n !== S.map[0].n).map((n) => [n, n]),
a.n,
"Elegir",
)}</div>${
a.n
? `<h3 id="q-rmapa" tabindex="-1">De las ${b.l} que están lejos, ¿cuántas se acercarían?</h3>${opciones(
"rmapa",
CU.map((x) => x[0]),
a.r,
"par",
)}<button type="button" class="lleno" id="b-vmapa" data-a="vmapa" data-x="1"${a.r < 0 ? " disabled" : ""}>Ver qué pasa</button>`
: ""
}`
}${t ? bt("remapa", 0, "Empezar de nuevo", "texto") : ""}</div>`
: ""
}<p class="ay">Distancia en línea recta, no por camino, y sin contar salitas.${ap ? ` ${ap} de las ${e.length} escuelas están ubicadas de forma aproximada.` : ""}</p>${EOX}</section>`;
},
numeros: () => {
const M = metas(),
t = S.num[0].ok ? 1 : 0,
u = T().u,
tr = S.pr === "transito",
mo = S.pr === "monte",
q = cubos(),
a = S.num[t];
const res = (i) => {
const g = M.find((m) => m.k === S.num[i].g),
p = q[S.num[i].r],
hoy = T().mal ? 100 - cur() : cur();
return `<p class="res">${g.n < 1 ? "Menos de 1" : nf(g.n)} ${u[1]}${tr ? " menos" : mo ? " que no se perderían" : ""}</p><p>${g.n >= p[1] && g.n < p[2] ? "Es lo que esperabas." : `Esperabas ${p[0].toLowerCase()}. ¿Te sorprende el tamaño?`} ${g.x || ""}</p>${
tr || mo
? ""
: `${cuadros(100, hoy, g.b, `De cada 100: ${r1(hoy)} hoy, ${r1(g.b)} más con la meta`)}<ul class="clave"><li><i class="hoy"></i>${r1(hoy)} de cada 100, hoy ${T().tiene}</li><li><i class="mas"></i>${r1(g.b)} más, con la meta</li><li><i class="nada"></i>${r1(Math.max(0, 100 - hoy - g.b))}, ${T().falta} todavía</li></ul>`
}`;
};
return `<section class="preg"><h2 id="q-numeros" tabindex="-1">¿De qué tamaño es?</h2><p>En ${esc(sitio())}, ${fraseDe(cur())}.</p>${t ? `<div class="prueba"><h3>Primera prueba: ${mi(M.find((m) => m.k === S.num[0].g).t)}</h3>${res(0)}</div>` : ""}<div class="prueba"><h3>${t ? "Segunda prueba: cambiá solo la meta" : "Elegí una meta"}</h3>${
a.ok
? `<p><b>${M.find((m) => m.k === a.g).t}</b></p>${res(t)}${bt("renum", 1, "Cambiar la segunda", "borde")}`
: `<div class="ops">${M.filter((m) => !t || m.k !== S.num[0].g)
.map((m) => bt("gnum", m.k, m.t, "op", pulsado(a.g === m.k)))
.join("")}</div>${
a.g
? `<h3 id="q-rnum" tabindex="-1">¿Cuánt${/^(hogares|estudiantes)/.test(u[1]) ? "o" : "a"}s ${u[1]} serían?</h3>${opciones(
"rnum",
q.map((x) => x[0]),
a.r,
"par",
)}<button type="button" class="lleno" id="b-vnum" data-a="vnum" data-x="1"${a.r < 0 ? " disabled" : ""}>Ver qué pasa</button>`
: ""
}`
}${t ? bt("renum", 0, "Empezar de nuevo", "texto") : ""}</div>${S.num[1].ok ? `<p class="aviso">¿Cuál de las dos metas les pedirías a quienes deciden? ¿Qué parte de eso cambia tu idea?</p>` : ""}</section>`;
},
medir: () => {
const m = T().med,
P = esP(),
a = medido("a"),
b = medido("b"),
j = juicio(),
listo = S.med.cam.trim() && num(S.med.meta) !== null && a !== null,
solo = T().b || S.pr === "propio";
return `<section class="preg"><h2 id="q-medir" tabindex="-1">Primero, cómo está hoy</h2>${solo ? "" : "<p>El dato del principio no dice qué pasa donde estás. Contá algo que sí puedas contar.</p>"}${campo("med-que", "¿Qué vas a contar?", S.med.que || m.que, { ay: "Siempre lo mismo y de la misma manera." })}<div class="tramo" role="group" aria-label="Cómo lo vas a contar">${bt("modo", "d", m.dia ? "Cinco lluvias" : "Cinco días", "", pulsado(!P))}${bt("modo", "p", "A varias personas o cosas", "", pulsado(P))}</div>${campo("med-esp", "¿Cuánto esperás que dé?", S.med.esp, { l: 1, ay: `${May(uni())}. Escribilo antes de medir.` })}${det(
"toma-a",
"Anotar lo que medí",
`${toma("a")}<p class="ay">${P ? "Anotá solo cuántas, sin nombres." : "Anotalas también en papel, y volvé cuando tengas las cinco."}</p>${a !== null && S.med.esp.trim() ? `<p>Esperabas ${esc(S.med.esp)}. ¿Qué no habías tenido en cuenta?</p>` : ""}`,
"abre",
)}</section><section class="preg"><h2 id="q-cambio" tabindex="-1">Después, un solo cambio</h2>${campo("med-cam", "¿Qué vas a cambiar?", S.med.cam, { l: 1, ay: S.id >= 0 && S.ideas[S.id].trim() ? `Puede ser tu idea: ${esc(mi(S.ideas[S.id].trim()))}.` : "Una sola cosa, para saber qué influyó." })}${campo("med-meta", `${P ? "¿Con cuántas de cada 10" : "¿Con cuánto"} dirías que funcionó?`, S.med.meta, { l: 1, m: "decimal", n: 6, ay: `${m.mejor === "baja" ? "Ese número o menos" : "Ese número o más"}. Se decide antes de ver el resultado.` })}${det(
"toma-b",
"Anotar la segunda medición",
listo
? `${toma("b")}${
j === null
? ""
: `<p class="res">De ${r1(a)} a ${r1(b)} ${uni()}.</p><p>${P && num(S.med.pa[0]) !== num(S.med.pb[0]) ? "El total no es el mismo las dos veces: si cambió a quiénes les preguntaste, la diferencia puede venir de ahí. " : ""}${j ? "Llegó a lo que fijaste antes." : "No llegó a lo que fijaste antes. Es información, no un fracaso."}</p>${campo("med-otra", `¿Qué más cambió entre una ${P ? "vez" : "semana"} y la otra?`, S.med.otra, { l: 1, ay: "Si cambió algo más, no se sabe cuál de las dos cosas influyó. Repetirlo ayuda." })}`
}`
: "<p>Se completa cuando estén la primera medición, el cambio y el número que buscás.</p>",
"abre",
)}</section>`;
},
personas: () => {
const p = S.per,
n = (d, h) => Array.from({ length: h - d + 1 }, (_, i) => [String(i + d), String(i + d)]),
id = S.id >= 0 && S.ideas[S.id].trim();
return `<section class="preg"><h2 id="q-personas" tabindex="-1">Prepará la prueba</h2>${campo("per-que", "¿Qué le vas a mostrar o pedir a la gente?", p.que, { ay: id ? `Una versión barata de tu idea: un papel, una lista, un aviso.` : "Una versión barata: un cartel en papel, una lista, un aviso." })}<div class="juntos"><div class="campo"><label for="pn">¿Con cuántas personas?</label>${sel(
"pn",
[3, 4, 5, 6, 8, 10].map((x) => [String(x), String(x)]),
String(p.n),
)}</div><div class="campo"><label for="pm">¿Cuántas tienen que lograrlo?</label>${sel("pm", n(1, p.n), String(p.m))}</div></div><p class="ay">Fijalo antes de probar. Elegí personas que no sepan de qué se trata, y no hagas llamadas de emergencia ni pruebas riesgosas.</p></section><section class="preg"><h2 id="q-r1" tabindex="-1">Cuando la pruebes</h2><div class="campo"><label for="r1">¿Cuántas lo lograron?</label>${sel("r1", n(0, p.n), p.r1, "Todavía no la probé")}</div>${
p.r1 === ""
? ""
: `<p class="res">${p.r1} de ${p.n}</p><p>${MEM(p.r1, p.n, p.m)}</p>${campo("per-cam", "¿Qué vas a cambiar?", p.cam, { l: 1, ay: "Una sola cosa." })}<div class="campo"><label for="r2">Con el cambio, ¿cuántas lo lograron?</label>${sel("r2", n(0, p.n), p.r2, "Todavía no la probé")}</div>${p.r2 === "" ? "" : `<p class="res">${p.r1} de ${p.n}, y después ${p.r2} de ${p.n}</p><p>${MEM(p.r2, p.n, p.m)} Con tan pocas personas es una pista, no una prueba definitiva.</p>`}`
}</section>`;
},
};
const Mover = () =>
`<section class="preg">${campo("qui", "¿Quién puede resolverlo?", S.qui, { l: 1, ay: "También sirve quien pueda autorizarlo o dar el dato." })}${campo(
"ped",
"¿Qué le pedís?",
S.ped,
{
ay: S.prom.trim() ? "Por ejemplo, en qué estado está lo que se prometió." : "Un dato, una respuesta, un permiso o una decisión.",
},
)}${campo("hac", "¿Qué vas a hacer vos?", S.hac, { ay: "Algo que no necesite permiso de nadie." })}<div class="campo"><label for="fec">¿Cuándo volvés a preguntar?</label><input type="date" id="fec" data-k="fec" value="${esc(S.fec)}"></div></section><section class="preg"><h2 id="q-nota">La nota, lista para mandar</h2><div id="nota" class="carta" tabindex="0" role="region" aria-labelledby="q-nota">${esc(nota())}</div>${bt("conota", 1, ic("copiar") + "Copiar la nota", "borde")}<p class="ay">Si sos menor, la firma la escuela o un adulto. Anotá cuándo la mandaste, cuándo contestaron y cuándo se hizo: que la aprueben no quiere decir que se haga.</p></section>`;
const Dejar = () =>
S.ej
? `<p class="aviso">El curso y lo que averiguó son inventados. Los datos de Jujuy son reales.</p><p>Así queda una ficha cuando alguien hizo los siete pasos: la idea no funcionó de entrada, cambió una sola cosa y volvió a probar.</p>`
: `<section class="preg">${S.ini.trim() ? `<blockquote>${esc(S.ini.trim())}</blockquote>` : ""}${campo("ah", S.ini.trim() ? "Eso creías al principio. ¿Y ahora?" : "¿Por qué creés ahora que pasa?", S.ah, { ay: "Cambiar de idea es un buen resultado." })}</section>${preg("est", "Lo que esperabas, ¿se sostuvo?", S.est, opciones("est", ES, ES.indexOf(S.est)))}<section class="preg">${campo("fal", "¿Qué queda sin averiguar?", S.fal)}</section>`;
const firma = () => (S.ej ? "" : `<p class="firma"><span>Quién la hizo</span><i></i><span>${largo(new Date().toLocaleDateString("sv"))}</span></p>`),
direccion = () => `<p class="dir">${location.host}${location.pathname}?problema=${cual(S)}</p>`;
const hoja = () =>
`<h2>${esc(titulo())}</h2>${sitio() || S.ej ? `<p class="lug">${esc(sitio())}${S.ej ? ". Ejemplo inventado, con datos reales" : ""}</p>` : ""}${firma()}${ficha()
.map(([h, x]) => `<h3>${h}</h3>${x.map((y) => `<p>${esc(y)}</p>`).join("")}`)
.join("")}${
tareas().length
? `<h3>Lo que falta hacer</h3><ul>${tareas()
.map((x) => `<li>${esc(x)}</li>`)
.join("")}</ul>`
: ""
}${direccion()}`;
const V = [Ver, Escuchar, Desarmar, Elegir, Probar, Mover, Dejar];
const M_ = {},
TITULO = document.title;
const pinta = (id, h) => {
if ($(id) && M_[id] !== h) (($(id).innerHTML = h), (M_[id] = h));
};
const encabezado = () =>
`<div id="rot">${bt("paso", -1, ic("atras") + "<span>Problemas</span>", "atras", ' aria-label="Volver a los problemas"')}<div class="quien">${mini(S.pr)}<p><b>${esc(titulo())}</b><small>${esc(sitio())}</small></p></div>${bt("ficha", 1, `${ic("ficha")}<span>Mi ficha</span><span>Ficha</span>`, "borde", ' aria-label="Mi ficha"')}</div>${S.ej ? "" : `<nav id="pasos" aria-label="Los siete pasos">${PASOS.map((p, i) => `<button type="button" id="p-${i}" data-a="paso" data-x="${i}"${i === S.v ? ' aria-current="step"' : ""}>${p[0]}${hecho(i) ? ic("listo") + '<span class="sr">, hecho</span>' : ""}</button>`).join("")}</nav>`}`;
const pie = () => {
if (sinLugar()) return "";
const va = (v, sb, t, c, id) => `<button type="button" id="${id}" class="${c}" data-a="paso" data-x="${v}${sb ? "_1" : ""}">${t}</button>`,
atras = S.v === 0 ? S.sb && va(0, 0, "Volver", "borde", "b-ant") : va(S.v - 1, S.v === 1, "Volver", "borde", "b-ant");
return `${S.ej ? "" : atras || ""}${
S.ej
? va(-1, 0, "Elegir un problema", "lleno", "b-sig")
: S.v === 6
? bt("copiar", 1, ic("copiar") + "Copiar la ficha", "lleno")
: S.v === 0 && !S.sb
? va(0, 1, "Seguir", "lleno", "b-sig")
: va(S.v + 1, 0, `Seguir a ${PASOS[S.v + 1][0]}`, "lleno", "b-sig")
}`;
};
const IMPRIME = typeof print === "function" && !/Instagram|FBA[NV]|FB_IAB|; wv\)/.test(navigator.userAgent);
const otras = () => {
if (S.v !== 6) return "";
const suyas = () =>
`${LOC ? bt("olvida", 1, "Dejar de guardarla en este aparato", "texto") : bt("guarda", 1, "Guardarla en este aparato", "texto")}${T().d ? bt("seguir", 1, "Probar lo mismo en otra provincia", "texto") : ""}<button type="button" id="b-otro" class="texto" data-a="paso" data-x="-1">Trabajar otro problema</button>`,
b = (IMPRIME ? bt("imprime", 1, "Imprimir la ficha", "texto") : "") + (S.ej ? "" : suyas());
return b && `<div class="otras">${b}</div>`;
};
const clase = () => {
const P = PASOS[S.v],
[decir, traban] = consejo(T(), S.v);
return `<details id="d-clase" class="clase"${S.doc ? " open" : ""}><summary>Para usarlo en clase, unos ${P[2]} minutos${ic("abajo")}</summary><div><p><b>Qué conviene decir.</b> ${decir}</p><p><b>Dónde se traban.</b> ${traban}</p>${T().cui ? `<p><b>Cuidado con este tema.</b> ${esc(T().cui)}</p>` : ""}<p><b>De dónde sale este paso.</b> ${P[5]}</p>${S.v || S.sb ? papel(S.pr, BAJAR, "texto") : ""}</div></details>`;
};
const cabeza = () =>
S.ej
? ["Un ejemplo terminado", ""]
: S.v === 0
? S.sb
? [
"¿Qué te falta saber?",
T().b || S.pr === "propio" ? "Marcá lo que más te importe averiguar." : "El dato no dice todo. Marcá lo que más te importe averiguar.",
]
: [T().q, ""]
: [PASOS[S.v][1], BAJADA[S.v]];
const dib = () => {
if (LE !== null) return dibLectura();
if (S.v < 0) enCasa();
const f = document.activeElement?.id,
paso = S.v >= 0,
forma = paso ? "paso" : "entrada",
mira = S.v === 0 && !S.sb,
w = $("hoja")?.scrollTop;
document.title = paso ? `${S.ej ? "Un ejemplo" : PASOS[S.v][0]}: ${titulo()}. Laboratorio | Datina` : TITULO;
document.documentElement.dataset.lab = paso && S.ej ? "paso ej" : forma;
lab.className = paso ? `paso v${S.v}${mira ? " mira" : ""}${S.ej ? " ej" : ""}` : `entrada${S.el ? " una" : ""}`;
if (lab.dataset.forma !== forma) {
lab.dataset.forma = forma;
for (const k in M_) delete M_[k];
$("app").innerHTML = paso
? `<div id="enc"></div><div id="tra"><div id="tit0"></div><aside id="lado"></aside><div id="zona"></div><div id="pie"></div><div id="cola"></div></div>`
: "";
}
if (!paso) pinta("app", entrada());
else {
if (S.v === 4 && !pruebas().includes(S.ban)) S.ban = pruebas().length === 1 ? pruebas()[0] : "";
const [t, x] = cabeza(),
l = $("lado");
pinta("enc", encabezado());
pinta("tit0", `<h1 id="h1" tabindex="-1">${esc(t)}</h1>${x ? `<p class="bajada">${x}</p>` : ""}`);
if (l.dataset.hay !== (mira ? "foto" : "ficha")) {
l.dataset.hay = mira ? "foto" : "ficha";
l.setAttribute("aria-label", mira ? "El lugar" : "Tu ficha");
l.innerHTML = mira ? `<div id="foto"></div>` : `<div id="est"></div><div id="hoja" tabindex="0" role="region" aria-label="Lo que ya escribiste"></div>`;
for (const k of ["foto", "est", "hoja"]) delete M_[k];
}
if (S.v === 6 && !S.ej) $("pie").before(l);
else $("zona").before(l);
if (mira) pinta("foto", imagen());
else (pinta("est", estampa()), pinta("hoja", hoja()));
pinta("zona", V[S.v]());
pinta("pie", pie());
pinta("cola", otras() + (S.ej || !pie() ? "" : clase()));
}
if (w && $("hoja")) $("hoja").scrollTop = w;
if (f && document.activeElement?.id !== f) $(f)?.focus({ preventScroll: true });
guarda();
};
let AV = 0;
const avisa = (t) => {
clearTimeout(AV);
$("avi").textContent = t;
AV = setTimeout(() => ($("avi").textContent = ""), 6000);
};
const RU = ["ver", "escuchar", "desarmar", "elegir", "probar", "mover", "dejar"],
ruta0 = () => (S.v === 0 && S.sb ? "averiguar" : RU[S.v]),
cual = (s) => (s.ej ? "ejemplo" : s.pr + (TEMAS[s.pr].d && s.el ? "-" + s.pv : "")),
dire = () => (LE !== null ? location.pathname + dirLectura().slice(11) : location.pathname + (S.v < 0 ? "" : `?problema=${cual(S)}#${ruta0()}`)),
aca = () => [new URLSearchParams(location.search).get("problema"), location.hash.slice(1), new URLSearchParams(location.search).get("leer")];
const anota = (nueva) => {
if (dire() !== location.pathname + location.search + location.hash) history[nueva ? "pushState" : "replaceState"]({ ...history.state }, "", dire());
};
const pon = (h) => {
S.sb = h === "averiguar" ? 1 : 0;
S.v = S.sb ? 0 : Math.max(0, RU.indexOf(h));
if (sinLugar()) S.v = S.sb = 0;
S.u = S.v;
};
const abre = (q, h) => {
if (q === "ejemplo") {
if (!S.ej) alEjemplo();
pon("dejar");
return true;
}
const [pr, pv = ""] = q.split("-"),
t = TEMAS[pr];
if (!t || (pv && !D.P[pv])) return false;
if (S.ej) sale();
if (pr !== S.pr || (t.d && pv && pv !== S.pv)) cambia(pr, t.p || pv || S.mia || S.pv);
if (t.d) S.el = pv || S.mia ? 1 : 0;
pon(h);
return true;
};
const arriba = () => Math.round(lab.getBoundingClientRect().top + scrollY);
const llega = () => {
const de = LE !== null ? ["h1"] : ["b-tema-" + S.pr, "b-sigue-" + clave(S), "h1"];
ED = "";
AB.clear();
dib();
const va = () => scrollTo(0, LE !== null ? 0 : S.v < 0 ? YE : arriba());
va();
requestAnimationFrame(va);
if (S.v < 0 || LE !== null) de.map($).find(Boolean)?.focus({ preventScroll: true });
else {
$("h1")?.focus({ preventScroll: true });
const n = $("pasos"),
c = n?.querySelector("[aria-current]");
if (c && n.scrollWidth > n.clientWidth) n.scrollLeft = c.offsetLeft - n.offsetLeft - (n.clientWidth - c.offsetWidth) / 2;
anima("zona", "llega");
}
};
const anima = (q, c) => {
const e = $(q) || lab.querySelector(q);
if (!e) return;
e.classList.remove(c);
void e.offsetWidth;
e.classList.add(c);
};
const ir = (v, sb = 0) => {
if (S.v < 0) YE = scrollY;
if (v >= 0 && sinLugar()) v = sb = 0;
S.v = v;
S.sb = sb;
if (v >= 0) S.u = v;
const d = S.cau[S.foco]?.d;
if (v === 5 && !S.qui && d && d !== DE[5]) S.qui = d;
anota(1);
llega();
};
addEventListener("popstate", () => {
const [q, h, l] = aca(),
leia = LE !== null;
if (l !== null) {
if (leia && LE === provDe(l)) return;
return leeDe(provDe(l), 1);
}
LE = null;
if (!q) {
if (S.v < 0) return leia ? llega() : 0;
if (S.ej) sale();
S.v = -1;
S.sb = 0;
return llega();
}
if (!leia && S.v >= 0 && q === cual(S) && (h === ruta0() || (h !== "averiguar" && !RU.includes(h)))) return;
if (S.v < 0) YE = scrollY;
if (!abre(q, h)) S.v = -1;
llega();
});
const sale = () => {
const { pv = "38", el = 0, mia = "" } = S.de || {};
S = Object.assign(nuevo(deAca(pv)[0], pv), { el, mia });
};
const alEjemplo = () => {
const de = { pv: S.pv, el: S.el, mia: S.mia };
if (!vacio(S)) OT[clave(S)] = S;
S = Object.assign(nuevo("hospital", "38"), structuredClone(EJEMPLO), { v: S.v, de });
};
const suave = () => (matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth");
const sigue = (k) => {
ED = "";
dib();
const s = $("q-" + k)?.closest("section"),
q = s?.nextElementSibling?.matches(".preg,.mazo") ? s.nextElementSibling.querySelector("h2") : null;
if (!q) $("q-" + k)?.focus({ preventScroll: true });
else {
q.focus({ preventScroll: true });
q.scrollIntoView({ block: "center", behavior: suave() });
}
};
const copia = (t, bien, nodo) =>
(navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject())
.then(() => avisa(bien))
.catch(() => {
const r = document.createRange();
r.selectNodeContents(nodo);
getSelection().removeAllRanges();
getSelection().addRange(r);
avisa("No se pudo copiar sola. Quedó seleccionada: copiala con el teclado.");
});
const textoFicha = () =>
[
[titulo(), sitio()].filter(Boolean).join(", "),
...ficha().map(([h, x]) => [h, ...x].join("\n")),
...(tareas().length ? ["Lo que falta hacer\n" + tareas().join("\n")] : []),
].join("\n\n");
const abreFicha = () => {
const d = $("dlg");
d.innerHTML = `<div><header><h2 id="dlg-t">Mi ficha</h2><button type="button" class="redondo" data-cierra="1" aria-label="Cerrar">${ic("cerrar")}</button></header><div class="hoja" tabindex="0" role="region" aria-label="Lo que ya escribiste">${hoja()}</div><button type="button" class="borde" data-cierra="1">Seguir trabajando</button></div>`;
d.showModal();
};
const quita = (i) => {
const k = T().ca.findIndex((c) => c[1] === S.cau[i].t);
if (k >= 0) S.vis[k] = "n";
S.cau.splice(i, 1);
S.foco = S.foco === i ? -1 : S.foco > i ? S.foco - 1 : S.foco;
};
const otra = (nueva) => {
dib();
$("q-carta").focus({ preventScroll: true });
if (nueva) anima(".mazo", "entra");
};
const pone = (n) => {
if (S.map[MB.t].ok) return;
S.map[MB.t] = { n, r: -1, ok: 0 };
dib();
};
const A = {
paso: (x) => {
const [v, sb] = x.split("_");
if (S.ej) sale();
if (+v > 0 && sinLugar()) {
avisa("Primero elegí una provincia.");
return $("pv").focus();
}
ir(+v, sb ? 1 : 0);
},
tema: (x) => {
cambia(x, TEMAS[x].p || S.pv);
ir(S.u);
},
sigue: (x) => {
if (clave(S) !== x) {
const o = OT[x];
cambia(o.pr, o.pv);
}
if (T().d) S.el = 1;
ir(S.u);
},
temas: () => {
$("q-temas").focus({ preventScroll: true });
$("q-temas").scrollIntoView({ behavior: suave() });
},
todos: () => {
TODOS = 1;
dib();
$("q-muro").focus({ preventScroll: true });
},
ejemplo: () => {
alEjemplo();
ir(6);
},
ed: (x) => {
ED = x;
dib();
$("q-" + x).focus({ preventScroll: true });
},
no: (x) => {
x = +x;
S.no = S.no.includes(x) ? S.no.filter((i) => i !== x) : [...S.no, x].sort();
dib();
},
con: (x) => {
S.con = +x;
sigue("con");
},
copre: () =>
copia(
[S.con >= 0 ? `Preguntas para ${mi(T().voz[S.con])}` : "Preguntas", ...suyas(), ...S.no.map((i) => T().no[i])].join("\n"),
"Copiadas. Pegalas en una nota o en un mensaje.",
lab.querySelector(".charla"),
),
ya: () => {
S.ya = 1;
S.pen = 0;
sigue("ya");
$("voz-0-q")?.focus();
},
pen: () => {
S.pen = 1;
S.ya = 0;
sigue("ya");
},
otravoz: () => {
AB.add("otra-voz");
dib();
$("voz-1-q").focus();
},
pasa: (x) => {
const i = carta(),
t = T().ca[i][1];
S.vis[i] = x;
if (x === "s" && !S.cau.some((c) => c.t === t)) S.cau.push({ t, m: "", d: "" });
if (x !== "s" && S.cau.some((c) => c.t === t)) S.cau = S.cau.filter((c) => c.t !== t);
otra(x !== "s");
},
sabe: (x) => {
S.cau.find((c) => c.t === T().ca[carta()][1]).m = AP[x];
otra(1);
},
vuelve: () => {
const i = carta(),
j = i >= 0 && S.vis[i] === "s" ? i : (i < 0 ? T().ca.length : i) - 1,
t = T().ca[j][1],
k = S.cau.findIndex((c) => c.t === t);
if (k >= 0) quita(k);
S.vis[j] = "";
otra(1);
},
saca: (x) => {
quita(+x);
dib();
($("q-cau") || $("q-carta")).focus({ preventScroll: true });
},
suma: () => {
const t = S.otra.trim();
if (!t) return $("otra").focus();
if (!S.cau.some((c) => c.t === t)) S.cau.push({ t, m: "", d: "" });
S.otra = "";
dib();
$(`b-marca-${S.cau.length - 1}-0`)?.focus({ preventScroll: true });
},
marca: (x) => {
const [i, j] = x.split("-");
S.cau[i].m = AP[j];
dib();
(lab.querySelector('[data-a="marca"]') || $("q-cau")).focus({ preventScroll: true });
},
foco: (x) => {
if (S.foco !== +x) S.foco = +x;
sigue("foco");
},
toma: (x) => {
const t = T().ca[+x][1];
S.vis[x] = "s";
S.cau.push({ t, m: "Sospecha", d: "" });
S.foco = S.cau.length - 1;
sigue("foco");
},
dec: (x) => {
S.cau[S.foco].d = DE[x];
sigue("dec");
},
id: (x) => {
x = +x;
if (x < 3 && !S.ideas[x].trim()) S.ideas[x] = T().id[x];
S.id = x;
dib();
if (x === 3) $("ideas-3").focus();
},
ban: (x) => {
S.ban = x;
sigue("ban");
},
modo: (x) => {
S.med.modo = x;
dib();
},
corte: (x) => {
S.corte = +x;
S.map = nuevo().map;
dib();
},
rmapa: (x) => {
S.map[MB.t].r = +x;
dib();
},
vmapa: () => {
S.map[MB.t].ok = 1;
dib();
$("q-mapa").focus({ preventScroll: true });
},
remapa: (x) => {
if (+x) S.map[1] = { n: "", r: -1, ok: 0 };
else S.map = nuevo().map;
dib();
$("q-mapa").focus({ preventScroll: true });
},
gnum: (x) => {
S.num[S.num[0].ok ? 1 : 0] = { g: x, r: -1, ok: 0 };
dib();
},
rnum: (x) => {
S.num[S.num[0].ok ? 1 : 0].r = +x;
dib();
},
vnum: () => {
S.num[S.num[0].ok ? 1 : 0].ok = 1;
dib();
$("q-numeros").focus({ preventScroll: true });
},
renum: (x) => {
if (+x) S.num[1] = { g: "", r: -1, ok: 0 };
else S.num = nuevo().num;
dib();
$("q-numeros").focus({ preventScroll: true });
},
conota: () => copia(nota(), "Copiada. Pegala en un correo o en un mensaje.", $("nota")),
est: (x) => {
S.est = ES[x];
sigue("est");
},
ficha: abreFicha,
imprime: () => print(),
copiar: () => copia(textoFicha(), "Copiada. Pegala en un documento o en un mensaje.", $("hoja")),
guarda: () => {
try {
localStorage.setItem("lab2", JSON.stringify(S));
LOC = 1;
avisa("Guardada. Cuando vuelvas a esta página desde este aparato, va a estar.");
} catch {
avisa("Este navegador no deja guardar. Copiá la ficha y pegala en un documento.");
}
dib();
$("b-olvida-1")?.focus({ preventScroll: true });
},
olvida: () => {
LOC = 0;
try {
localStorage.removeItem("lab2");
localStorage.removeItem("lab2-otros");
} catch {}
avisa("Ya no se guarda en este aparato. Sigue en esta pestaña hasta que la cierres.");
dib();
$("b-guarda-1").focus({ preventScroll: true });
},
borra: (x) => {
if (+x === 1) BO = 1;
else {
BO = LOC = 0;
OT = {};
LC = {};
guardaLectura();
S = Object.assign(nuevo(S.pr, S.pv), { el: S.el, mia: S.mia });
try {
localStorage.removeItem("lab2");
localStorage.removeItem("lab2-otros");
} catch {}
avisa("Borrado.");
}
dib();
($("b-borra-2") || $("h1")).focus({ preventScroll: true });
},
leer: (x) => leeDe(x, 1),
corrige: (x) => {
const c = (leidas().co[x] ||= { si: 0, t: "" });
c.si = c.si ? 0 : 1;
dib();
$((c.si ? "le-" : "b-corrige-") + x).focus();
},
conoce: (x) => {
const k = x.slice(0, -2),
i = +x.slice(-1),
v = leidas().ve;
v[k] === i ? delete v[k] : (v[k] = i);
dib();
},
envia: enviaLectura,
copialo: () => {
$("d-mensaje").open = true;
copia(mensaje(), "Copiado. Pegalo en un correo o en un mensaje.", $("mensaje"));
},
pasala: () => copia(new URL(dirLectura(), location.href).href, "Copiado. Pegalo en un mensaje para alguien que viva ahí.", $("h1")),
acasa: () => {
const p = LE;
LE = null;
S.v = -1;
enProvincia(p);
YE = 0;
anota(1);
llega();
},
seguir: () => {
const a = S,
n = nuevo(
a.pr,
PV.find((p) => p !== a.pv && val(p) !== undefined),
);
OT[clave(a)] = a;
S = Object.assign(n, {
v: a.v,
vis: [...a.vis],
cau: a.cau.map((c) => ({ ...c, m: "Sospecha" })),
foco: a.foco,
como: a.como,
para: a.para,
ideas: [...a.ideas],
id: a.id,
afu: a.afu,
per: { ...a.per, r1: "", r2: "", cam: "" },
});
ir(0);
},
};
$("app").addEventListener("click", (e) => {
const b = e.target.closest("[data-a]");
if (b?.matches("a")) {
if (e.ctrlKey || e.metaKey || e.shiftKey) return;
e.preventDefault();
}
if (b) return A[b.dataset.a](b.dataset.x);
if (LE !== null) return;
const p = e.target.closest("[data-p]");
if (p) return provincia(p.dataset.p);
const c = e.target.closest("[data-c]");
if (c && c.dataset.c !== S.pv) return ((S.cmp = c.dataset.c), dib());
const q0 = e.target.closest("[data-dp]");
if (q0) return departamento(q0.dataset.dp);
const m = e.target.closest("#mb");
if (m) {
const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.getScreenCTM().inverse()),
d = (s) => (MB.X(s) - q.x) ** 2 + (MB.Y(s) - q.y) ** 2,
z = MB.e.filter((s) => !s[4] && !(MB.t && s[3] === S.map[0].n));
if (z.length) pone(z.reduce((x, y) => (d(y) < d(x) ? y : x))[3]);
}
});
const provincia = (p) => {
if (S.v >= 0) {
if (D.V[S.pr]?.[p] === undefined) return;
mudar(p);
} else {
if (p) enProvincia(p);
else enTodas();
scrollTo(0, 0);
}
anota();
dib();
};
$("chip-borrar")?.addEventListener("click", () => {
if (LE !== null) enTodas();
else if (S.v < 0) provincia("");
else S.mia = "";
});
const departamento = (x) => {
S.dp = x;
S.num = nuevo().num;
dib();
};
$("dlg").addEventListener("click", (e) => {
if (e.target === $("dlg") || e.target.closest("[data-cierra]")) $("dlg").close();
});
for (const [ev, on] of [
["pointerover", 1],
["pointerout", 0],
["focusin", 1],
["focusout", 0],
])
$("app").addEventListener(ev, (e) => {
const k = e.target.closest?.(".lugar")?.dataset.x;
if (k) lab.querySelector(`circle[data-k="${k}"]`)?.classList.toggle("on", !!on);
});
$("app").addEventListener("input", (e) => {
const t = e.target;
if (t.dataset.r) {
const f = t.closest("figure"),
d = D.F[t.dataset.r],
[a, b] = d.antes ? [d.antes, d.dia] : [d.dia, d.otra];
f.style.setProperty("--x", t.value);
return t.setAttribute("aria-valuetext", mitad(+t.value, a, b));
}
const k = t.dataset.k;
if (!k) return;
if (LE !== null) return escribeLectura(t);
ruta(k, t.value);
guarda();
if (k === "otra") return;
pinta("hoja", hoja());
if ($("nota")) $("nota").textContent = nota();
});
let ABAJO = 0,
PEND = 0;
const luego = () => (ABAJO ? (PEND = 1) : setTimeout(dib));
addEventListener("pointerdown", () => (ABAJO = 1), true);
for (const ev of ["pointerup", "pointercancel"])
addEventListener(
ev,
() => {
ABAJO = 0;
if (PEND) ((PEND = 0), setTimeout(dib));
},
true,
);
$("app").addEventListener("change", (e) => {
const t = e.target,
v = t.value;
if (LE !== null) {
if (t.id === "pv") leeDe(v);
else if (MAL) luego();
return;
}
if (t.id === "pv") {
if (v || S.v < 0) provincia(v);
return;
}
if (t.id === "dp") return departamento(v);
if (t.id === "lug") return v && pone(v);
if (t.id === "cmp") S.cmp = v;
else if (t.id === "pn") {
S.per.n = +v;
S.per.m = Math.min(S.per.m, +v);
S.per.r1 = S.per.r2 = "";
} else if (t.id === "pm") S.per.m = +v;
else if (t.id === "r1") {
S.per.r1 = v;
if (v === "") S.per.r2 = "";
} else if (t.id === "r2") S.per.r2 = v;
else if (!/^(med-|ideas-|tit|voz-|ini)/.test(t.id)) return;
luego();
});
$("app").addEventListener(
"toggle",
(e) => {
const k = e.target.id.slice(2);
if (k === "clase") {
S.doc = e.target.open ? 1 : 0;
guarda();
} else if (e.target.open) AB.add(k);
else AB.delete(k);
},
true,
);
$("app").addEventListener("keydown", (e) => {
if (e.key === "Enter" && e.target.id === "otra") {
e.preventDefault();
A.suma();
}
});
let AN = innerWidth;
addEventListener("resize", () => {
if (innerWidth !== AN && S.v >= 0) {
AN = innerWidth;
clearTimeout(PEND_R);
PEND_R = setTimeout(dib, 150);
}
});
let PEND_R = 0;
const arranca = () => {
const [q, h, l] = aca(),
habia = carga(),
mio = habia && [S, ...Object.values(OT)].some((s) => cual(s) === q);
S.v = -1;
S.sb = 0;
if (!q && S.ej) sale();
adopta();
LC = lee(pestana, "lab2-lee") || {};
if (l !== null) {
PASADO = 1;
leeDe(l ? provDe(l) : S.mia);
if (l && !LE) avisa("No encontramos esa provincia. Elegila de la lista.");
return;
}
const no = q && !abre(q, mio ? h : "");
const escrita = $("ent") && S.v < 0 && !S.el && vacio(S) && !Object.keys(OT).length && !LOC;
if (escrita) {
lab.dataset.forma = "entrada";
M_.app = entrada();
}
dib();
if (S.v >= 0) {
anota();
if (scrollY < arriba()) scrollTo(0, arriba());
} else if (no) {
anota();
avisa("No encontramos ese problema. Elegí otro.");
} else if (h && !escrita) $(h)?.scrollIntoView();
};
arranca();
};
let toque = "";
const anotaToque = (e) => {
const b = e.target.closest("[data-a],[data-p]");
if (b) toque = b.id ? "#" + b.id : `[data-p="${b.dataset.p}"]`;
else if (e.type === "click") return;
de("avi").textContent = "Un momento, se están cargando los datos.";
if (!de("fallo").hidden) pide();
};
const llegaron = (D) => {
const pv = de("pv")?.value;
for (const ev of ["click", "change"]) lab.removeEventListener(ev, anotaToque);
de("avi").textContent = "";
correr(D);
const s = de("pv");
if (pv && s && !(s.value === pv && lab.classList.contains("una"))) {
s.value = pv;
s.dispatchEvent(new Event("change", { bubbles: true }));
} else if (toque) lab.querySelector(toque)?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
};
const faltaron = () => {
lab.classList.remove("espera");
de("avi").textContent = "";
de("fallo").hidden = false;
};
const pide = () => {
de("fallo").hidden = true;
fetch(lab.dataset.datos)
.then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
.then(llegaron, faltaron);
};
for (const ev of ["click", "change"]) lab.addEventListener(ev, anotaToque);
de("reintenta").addEventListener("click", pide);
pide();
})();
