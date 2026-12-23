// Liga de primaria (versión Firebase). El acceso y la base de datos están en fb.js.
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const DIASPL=["","los lunes","los martes","los miércoles","los jueves","los viernes"];
const CLASES=["3","4","5","6"];
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const parse=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const monthName=m=>{const[y,mm]=m.split("-");return`${MESES[+mm-1]} ${y}`};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const hue=n=>{let h=0;for(const c of String(n))h=(h*31+c.charCodeAt(0))%360;return h};
const ini=n=>String(n).trim().split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();
const av=n=>"";
const AG=day=>({id:"a",name:"Agenda",plus:2,minus:1,day,just:false});
const DE={id:"d",name:"Deberes",plus:2,minus:2,day:0,just:true};
const CO={id:"c",name:"Comportamiento",plus:2,minus:2,day:0,just:false};
const V2={a:[1,1],d:[3,3],c:[1,1],e:[3,3],o:[1,1]},V4={a:[3,3],d:[2,2],c:[2,2],e:[2,2],o:[1,1]};
const OL=()=>({id:"o",name:"Orden y limpieza",plus:1,minus:1,day:0,just:false});
const LV=[{ic:"⚽",name:"Cantera"},{ic:"🥉",name:"Bronce"},{ic:"🥈",name:"Plata"},{ic:"🥇",name:"Oro"},{ic:"🏆",name:"Objetivo cumplido"}];
const OBJ=[30,55,80,95];
const objs=()=>Array.isArray(cfg.obj)&&cfg.obj.length===4?cfg.obj.map(Number):OBJ;
const mOn=()=>objs().some(x=>x>0);
function level(p,f=1){const o=objs().map(x=>Math.max(1,Math.round(x*f)));let i=0;while(i<4&&p>=o[i])i++;return i}
/* Días que el alumno puede puntuar en un mes: los días con clase en que tiene marcas, más los días que aún quedan.
   No cuentan festivos, días sin clase, ausencias, viajes ni días pasados que nadie registró. */
function monthFactor(s,ym){if(!s)return 1;const today=iso(new Date()),[y,mm]=ym.split("-").map(Number),d=new Date(y,mm-1,1);let av=0;
  while(d.getMonth()===mm-1){const wd=d.getDay(),k=iso(d);if(wd>0&&wd<6&&!offOf(k)){const m=days[k]?.m?.[s.id]||{};
    if(!(m.ab||isAway(s,k))){if(k>=today)av++;else if(counts(k)&&Object.values(m).some(Boolean))av++}}d.setDate(d.getDate()+1)}
  return Math.min(1,av/20)}
const PREM={
  "3":{ch:"Una sesión de juegos de mesa solo para los 4",eu:"Encargados del material una semana",co:"Primero de la fila una semana",mes:""},
  "4":{ch:"Una sesión de juegos de mesa solo para los 4",eu:"Encargados del material una semana",co:"Primero de la fila una semana",mes:""},
  "5":{ch:"Una sesión de juegos de mesa o de ingenio solo para los 4",eu:"Encargados del material una semana",co:"Encargado de la pizarra digital una sesión",mes:""},
  "6":{ch:"Una sesión de juegos de mesa o de ingenio solo para los 4",eu:"Encargados del material una semana",co:"Encargado de la pizarra digital una sesión",mes:""}};
const MES_OLD=["Juegos de mesa el primer viernes del mes siguiente", "Juegos de mesa o de ingenio el primer viernes del mes siguiente"];
const PREM_OLD=["Ayudante del profe una semana cada uno (repartir, recados, pasar lista)","Elegir el cuento de la hora de lectura","Elegir la lectura en voz alta de un día","Ir a leer un cuento a los de infantil","Ayudante del profe una semana", "Ayudante del profe una semana (repartir, recados, pasar lista)", "Capitán de la clase una semana (encargado y primero de la fila)", "Capitán de la clase una semana (encargado y primero de la fila) y foto en el mural de campeones", "Capitán de la clase una semana y elegir el juego de repaso de una sesión", "Capitán de la clase una semana y elegir la dinámica de repaso de una sesión", "Delegado de la clase una semana y foto en el mural de campeones", "Diploma de la liga", "Diploma y nota positiva a casa", "Diploma, nota positiva a casa y elegir el cuento de la hora de lectura", "Diploma, nota positiva a casa y elegir la lectura en voz alta de un día", "Elegir el juego de clase del viernes", "Elegir el juego de repaso de una sesión", "Elegir el juego o la dinámica de repaso de una sesión", "Elegir la actividad de la última sesión del viernes", "Elegir la dinámica de repaso de una sesión", "Elegir la música de trabajo una sesión", "Elegir la música de una sesión de trabajo", "Elegir sitio una semana y 15 min de juego libre", "Elegir sitio una semana y ser el DJ de la clase", "Elegir sitio una semana y ser el ayudante del profe", "Elegir sitio una semana y ser el encargado de la clase", "Elegir sitio y compañero una semana", "Elegir sitio y compañero una semana y ser el DJ de la clase", "Encargado de la pizarra digital un día y diploma del mes", "Encargado de la pizarra una semana", "Encargado del material una semana", "Juegos de mesa el último viernes del mes", "Juegos de mesa o de ingenio el último viernes del mes", "Llevarse el trofeo de la liga a casa un fin de semana y ser el ayudante del profe una semana", "Pegatina especial y salir destacado en la pantalla", "Ser el primero de la fila una semana", "Vale de «un día sin deberes»"];
const premOf=()=>{const P={...PREM[clase],...(cfg.prem||{})};if(!mOn())P.mes="";return cfg.noPrem?{mes:P.mes}:P};
const DEFAULTS={
  "3":{cats:[AG(5),DE,CO,OL()],falta:3,weekObj:20,weekPrize:"",obj:[30,52,70,80]},
  "4":{cats:[{...AG(1),plus:5,minus:5},{...DE,plus:10,minus:10},{id:"e",name:"Estudio",plus:15,minus:15,day:0,just:false},{id:"o",name:"Orden y limpieza",plus:5,minus:5,day:0,just:false}],falta:10,extra:5,extraNo:5,weekObj:115,weekPrize:"Chromebooks",obj:[180,300,400,460]},
  "5":{cats:[AG(1),DE,CO,OL()],falta:3,weekObj:20,weekPrize:"",obj:[30,52,70,80]},
  "6":{cats:[AG(1),DE,CO,OL()],falta:3,weekObj:20,weekPrize:"",obj:[30,52,70,80]}
};
const TEST="Pau Laia Biel Ona Arnau Jana Nil Abril Gerard Paula Eric Irene Oriol Clara Adrià Marta Jan Aina Martí Mireia Roc Berta Àlvar Lara Enzo Gael Vera Thiago Chloe Liam Zoe Lucas Mía Adam Sofía Aleix Elsa Ian Nora Ismael Ariadna Samuel Inés Nicolás Carmen Rayan Lola Teo Daniela Omar Anna Jordi Gala Iván Candela Max Alma Sergi Olivia Rubén Judit Pablo África Víctor Lia Aarón Ainhoa Hèctor Kevin Elena Leo Martina Hugo Lucía Aitana Iker Noa Marc Valeria Unai Carla Dani Emma Izan Julia Àlex Sara Bruno Nerea Joel Alba Mateo Marcel".split(" ");

let db=null, students=[], days={}, cfg=structuredClone(DEFAULTS["6"]), dirty=new Set(), subs=[], draft=null;
let genPer="all",evoPer="all",evoStu="",awayEdit="";
let tab="reg", clase="6", date=iso(new Date()), month=iso(new Date()).slice(0,7), period="all";
const hot=window.claude?.hot;
const base=()=>"clases/c"+clase;

/* ---------- cálculo ---------- */
const val=(cat,x)=>x===1?Number(cat.plus)||0:x===-1?-(Number(cat.minus)||0):0;
function dayPts(m){if(!m||m.ab)return 0;let p=0;for(const c of cfg.cats)p+=val(c,m[c.id]);return p+(m.x===-1?-(Number(cfg.extraNo)||0):m.x?(cfg.extra??1):0)-(m.f||0)*(Number(cfg.falta)||0)}
const monday=k=>{const d=parse(k);d.setDate(d.getDate()-((d.getDay()+6)%7));return iso(d)};
const weekCards=(id,k)=>{const w=monday(k);let n=0;for(const x in days)if(monday(x)===w&&!days[x].m?.[id]?.ab&&!isAway(stuById(id),x))n+=days[x].m?.[id]?.t||0;return n};
let tri=[{ini:"2026-09-08",fin:"2026-12-22"},{ini:"2027-01-08",fin:"2027-03-19"},{ini:"2027-03-30",fin:"2027-06-22"}];
const TRN=["1.er trimestre","2.º trimestre","3.er trimestre"];
/* ===== Idioma: castellano / català =====
   La app está escrita en castellano. En catalán se traduce lo que se ve en pantalla
   (textos, placeholder, title, aria-label). Los datos guardados no se tocan. */
const LANG_KEY="liga-idioma";
let LANG=(()=>{try{return localStorage.getItem(LANG_KEY)==="ca"?"ca":"es"}catch{return"es"}})();
const ES_ARR={MESES:[...MESES],DIAS:[...DIAS],DIASPL:[...DIASPL],TRN:[...TRN]};
const CA_ARR={MESES:["gener","febrer","març","abril","maig","juny","juliol","agost","setembre","octubre","novembre","desembre"],
  DIAS:["diumenge","dilluns","dimarts","dimecres","dijous","divendres","dissabte"],
  DIASPL:["","els dilluns","els dimarts","els dimecres","els dijous","els divendres"],
  TRN:["1r trimestre","2n trimestre","3r trimestre"]};
function setArrays(){const S=LANG==="ca"?CA_ARR:ES_ARR;for(const k of["MESES","DIAS","DIASPL","TRN"]){const a={MESES,DIAS,DIASPL,TRN}[k];a.splice(0,a.length,...S[k])}}
setArrays();
const CAT={"agenda":"agenda","deberes":"deures","comportamiento":"comportament","orden y limpieza":"ordre i neteja","estudio":"estudi","nueva categoría":"nova categoria","lectura":"lectura","sin nombre":"sense nom"};
const DAYAB={Lun:"Dl.",Mar:"Dt.",Mié:"Dc.",Jue:"Dj.",Vie:"Dv."},dTr=d=>DAYAB[d]||d;
const catTr=s=>{s=String(s??"");const l=s.toLowerCase();if(!s||!hasK(CAT,l))return s;const r=CAT[l];return s[0]===s[0].toUpperCase()&&s[0]!==s[0].toLowerCase()?r[0].toUpperCase()+r.slice(1):r};
/* Frases exactas. "#" = cualquier número. */
const CA_EX={
"Liga":"Lliga","Liga de #º":"Lliga de #º","Clase":"Classe","Sonido: sí":"So: sí","Sonido: no":"So: no","Pantalla de clase":"Pantalla de classe",
"Registrar día":"Registrar dia","Clasificación general":"Classificació general","Clasificación del mes":"Classificació del mes","Trofeos":"Trofeus","Evolución":"Evolució","Ajustes":"Configuració",
"Esta clase tiene alumnos de prueba con nombres inventados.":"Aquesta classe té alumnes de prova amb noms inventats.","Borrar datos de prueba":"Esborrar dades de prova",
"Los cambios no se están guardando en esta vista. Abre la liga desde tu cuenta de Claude para que se guarden.":"Els canvis no es desen en aquesta vista. Obre la lliga des del teu compte de Claude perquè es desin.",
"Cada categoría suma o resta. Los extras suman, las faltas de respeto restan.":"Cada categoria suma o resta. Els extres sumen, les faltes de respecte resten.",
"Toda la semana":"Tota la setmana","tabla L–V":"taula Dl–Dv","Hoy":"Avui","◀ Anterior":"◀ Anterior","Siguiente ▶":"Següent ▶","Día anterior":"Dia anterior","Día siguiente":"Dia següent","Semana anterior":"Setmana anterior","Semana siguiente":"Setmana següent","Mes anterior":"Mes anterior","Mes siguiente":"Mes següent",
"Lunes":"Dilluns","Martes":"Dimarts","Miércoles":"Dimecres","Jueves":"Dijous","Viernes":"Divendres","Todos los días":"Tots els dies",
"Lun #/#":"Dl. #/#","Mar #/#":"Dt. #/#","Mié #/#":"Dc. #/#","Jue #/#":"Dj. #/#","Vie #/#":"Dv. #/#","Lun #/# ×#":"Dl. #/# ×#","Mar #/# ×#":"Dt. #/# ×#","Mié #/# ×#":"Dc. #/# ×#","Jue #/# ×#":"Dj. #/# ×#","Vie #/# ×#":"Dv. #/# ×#",
"Leyenda:":"Llegenda:","Leyenda":"Llegenda","justificado (#)":"justificat (#)","Ausente":"Absent","no cuenta ese día para nada":"no compta aquell dia per a res","Día sin clase…":"Dia sense classe…","Borrar día entero":"Esborrar el dia sencer",
"Marcar este día como día sin clase":"Marcar aquest dia com a dia sense classe","Motivo":"Motiu","Fiesta":"Festa","Excursión":"Excursió","Salida o actividad":"Sortida o activitat","Jornada sin clase":"Jornada sense classe","En los # cursos (por ejemplo, un festivo)":"En els # cursos (per exemple, un festiu)","Marcar":"Marcar","Cancelar":"Cancel·lar","Confirmar":"Confirmar",
"Alumno":"Alumne","Asistencia":"Assistència","Todos Sí":"Tots Sí","Quitar Sí":"Treure Sí","Faltas de respeto":"Faltes de respecte","Faltas":"Faltes","de":"de","respeto":"respecte","Extra":"Extra","Extras":"Extres","Amarillas":"Grogues","amarillas":"grogues","Tarjetas":"Targetes","Tarjetas amarillas":"Targetes grogues","Puntos del día":"Punts del dia","Puntos":"Punts","puntos":"punts","del día":"del dia","Día":"Dia","Total":"Total","semana":"setmana","Aus.":"Abs.","Age.":"Age.","Deb.":"Deu.","Com.":"Com.","Ord.":"Ord.","Est.":"Est.","Just.":"Just.",
"Agenda":"Agenda","Deberes":"Deures","Comportamiento":"Comportament","Orden y limpieza":"Ordre i neteja","Estudio":"Estudi","Nueva categoría":"Nova categoria",
"Suma":"Suma","Resta":"Resta","Sí":"Sí","No":"No","sí":"sí","no":"no","Hecho":"Fet","Cerrar":"Tancar","Guardar":"Desar","Quitar":"Treure",
"Día registrado.":"Dia registrat.","Este día aún no está registrado; se guarda al marcar algo.":"Aquest dia encara no està registrat; es desa en marcar alguna cosa.",
"A una amarilla del castigo:":"A una groga del càstig:","Sin patio":"Sense pati","Sin patio:":"Sense pati:","sin patio":"sense pati","⚠ a #":"⚠ a #","Sin límite de amarillas":"Sense límit de grogues","sin límite":"sense límit",
"Qué ha pasado (opcional)":"Què ha passat (opcional)","Añadir nota":"Afegir nota","Quitar falta":"Treure falta","Añadir falta de respeto":"Afegir falta de respecte","Quitar amarilla":"Treure groga","Sacar amarilla":"Treure targeta groga","Extra suma":"Extra suma","Extra resta":"Extra resta",
"Marcar extras por día":"Marcar extres per dia","Marcar faltas de respeto por día":"Marcar faltes de respecte per dia","Marcar amarillas por día":"Marcar grogues per dia","Extras de la semana":"Extres de la setmana","Faltas de respeto de la semana":"Faltes de respecte de la setmana","Tarjetas amarillas de la semana":"Targetes grogues de la setmana",
"ausente":"absent","aus.":"abs.","sin días":"sense dies","¡Conseguido!":"Aconseguit!","nadie todavía":"ningú encara","Chromebooks":"Chromebooks",
"Clasificación":"Classificació","Toca un nombre para ver su ficha":"Toca un nom per veure'n la fitxa","Copiar para Excel":"Copiar per a Excel","Copiar clasificación del periodo para Excel":"Copiar la classificació del període per a Excel","Periodo":"Període","Toda la temporada":"Tota la temporada","toda la temporada":"tota la temporada",
"PJ":"PJ","Días jugados":"Dies jugats","Últimos #":"Últims #","Objetivo del mes":"Objectiu del mes","Nivel":"Nivell","Media de la clase":"Mitjana de la classe","media de la clase":"mitjana de la classe",
"Zonas":"Zones","Premios":"Premis","#.º–#.º Champions League":"#.º–#.º Champions League","#.º–#.º Europa League":"#.º–#.º Europa League","#.º Conference League":"#.º Conference League","# últimos Descenso":"# últims Descens",
"Las zonas se premian al acabar cada trimestre; el del mes, cuando el mes ya ha terminado.":"Les zones es premien en acabar cada trimestre; el del mes, quan el mes ja s'ha acabat.",
"Últimos # días: ✓ positivo, – cero, ✕ negativo. El último, subrayado.":"Últims # dies: ✓ positiu, – zero, ✕ negatiu. L'últim, subratllat.","día en positivo":"dia en positiu","día en #":"dia en #","día en negativo":"dia en negatiu","la raya marca el más reciente":"la ratlla marca el més recent",
"PJ: días registrados (sin contar los días ausente)":"PJ: dies registrats (sense comptar els dies absent)","veces que ha tenido No":"vegades que ha tingut No","fuera temporalmente: no ocupa puesto mientras no está":"fora temporalment: no ocupa lloc mentre no hi és",
"Cantera":"Planter","Bronce":"Bronze","Plata":"Plata","Oro":"Or","Objetivo cumplido":"Objectiu assolit","🥉 Bronce":"🥉 Bronze","🥈 Plata":"🥈 Plata","🥇 Oro":"🥇 Or","🏆 Objetivo cumplido":"🏆 Objectiu assolit",
"menos de # pts":"menys de # pts","# o más pts":"# o més pts","# – # pts":"# – # pts","# pts":"# pts","Este mes hay":"Aquest mes hi ha","# días de clase":"# dies de classe",
"Objetivos para un mes completo. Si un alumno falta algún día, se le ajustan a sus días: lo ves en su barra.":"Objectius per a un mes complet. Si un alumne falta algun dia, se li ajusten als seus dies: ho veus a la seva barra.",
"Trofeos individuales":"Trofeus individuals","Palmarés":"Palmarès","Campeones de cada mes terminado":"Campions de cada mes acabat","Cuando termine el primer mes, aquí quedarán guardados sus campeones.":"Quan acabi el primer mes, aquí quedaran desats els seus campions.",
"Líder de la liga":"Líder de la lliga","Más puntos en total":"Més punts en total","Trofeo Juego Limpio":"Trofeu Joc Net","Menos faltas de respeto y tarjetas":"Menys faltes de respecte i targetes","Premio al Esfuerzo":"Premi a l'Esforç","Todavía nadie":"Encara ningú","# empatados":"# empatats",
"Evolución de #º":"Evolució de #º","Toda la clase":"Tota la classe","Días en positivo":"Dies en positiu","Media de puntos al día":"Mitjana de punts al dia","Media pts/día":"Mitjana pts/dia","Puesto en la clasificación":"Lloc a la classificació","Cuándo":"Quan","No se ha podido conectar con la base de datos. Recarga la página.":"No s'ha pogut connectar amb la base de dades. Torna a carregar la pàgina.","Cuenta y acceso de profesores":"Compte i accés del professorat","Dar acceso":"Donar accés","Todavía no has dado acceso a nadie.":"Encara no has donat accés a ningú.","Solo entran tú y los correos de esta lista. Si quitas a alguien, deja de tener acceso al momento.":"Només hi entres tu i els correus d'aquesta llista. Si treus algú, deixa de tenir-hi accés a l'instant.","Lista guardada.":"Llista desada.","No se pudo guardar la lista.":"No s'ha pogut desar la llista.","Ese correo ya tiene acceso.":"Aquest correu ja té accés.","Máximo 50 profes.":"Màxim 50 mestres.","Correo del profe":"Correu del mestre","Has entrado como":"Has entrat com a","Copia de seguridad":"Còpia de seguretat","Pegar copia de seguridad":"Enganxar còpia de seguretat","Preparar copia":"Preparar còpia","Copiar":"Copiar","Restaurar una copia":"Restaurar una còpia","Restaurar":"Restaurar","Restaurar copia":"Restaurar còpia","Guarda los alumnos, días registrados y ajustes de los # cursos, los trimestres y los festivos. Pulsa «Preparar copia», luego «Copiar» y pégala en un documento o un correo. Hazlo de vez en cuando, por ejemplo al acabar cada mes.":"Desa els alumnes, els dies registrats i la configuració dels # cursos, els trimestres i els festius. Prem «Preparar còpia», després «Copiar» i enganxa-la en un document o un correu. Fes-ho de tant en tant, per exemple en acabar cada mes.","Pega aquí una copia o elige el archivo. Se sustituyen todos los datos actuales de los # cursos.":"Enganxa aquí una còpia o tria l'arxiu. Se substitueixen totes les dades actuals dels # cursos.","Copia restaurada.":"Còpia restaurada.","Copia restaurada":"Còpia restaurada","El texto no es una copia válida.":"El text no és una còpia vàlida.","No es una copia de la Liga de primaria.":"No és una còpia de la Lliga de primària.","No se puede restaurar en esta vista: abre la liga desde tu cuenta.":"No es pot restaurar en aquesta vista: obre la lliga des del teu compte.","Preparando…":"Preparant…","Restaurando…":"Restaurant…","Restaurando… #":"Restaurant… #","Se ha cortado a medias (# datos). Vuelve a pulsar «Restaurar».":"S'ha tallat a mitges (# dades). Torna a prémer «Restaurar».","Archivo demasiado grande":"Arxiu massa gran","Copia copiada. Pégala en un documento o un correo":"Còpia copiada. Enganxa-la en un document o un correu","No se ha podido preparar la copia":"No s'ha pogut preparar la còpia","Selecciona el texto y cópialo con Ctrl+C":"Selecciona el text i copia'l amb Ctrl+C","Copia lista: # alumnos y # días":"Còpia preparada: # alumnes i # dies","📊 Recuento":"📊 Recompte","de la semana":"de la setmana","¿Cómo funciona?":"Com funciona?","Añade alumnos en Ajustes.":"Afegeix alumnes a Configuració.","nadie llegó al objetivo":"ningú no va arribar a l'objectiu","Aún no hay días registrados en este periodo. Ve a «Registrar día» para empezar.":"Encara no hi ha dies registrats en aquest període. Ves a «Registrar dia» per començar.","Cargando #º…":"Carregant #º…","+# / −# · máx. # al día":"+# / −# · màx. # al dia","semana completa · se ajusta a los días de cada alumno":"setmana completa · s'ajusta als dies de cada alumne","+# · máx. # al día":"+# · màx. # al dia","Cómo le han ido los días":"Com li han anat els dies",
"Puntos por semana":"Punts per setmana","Puesto por semana":"Lloc per setmana","Puesto acumulado al final de cada semana (arriba = mejor)":"Lloc acumulat al final de cada setmana (amunt = millor)","Penalizaciones":"Penalitzacions","Faltas · Amarillas · Extras":"Faltes · Grogues · Extres",
"Mes a mes":"Mes a mes","Por trimestres":"Per trimestres","Trimestre":"Trimestre","Mes":"Mes","Tendencia":"Tendència","Pocos días para ver tendencia":"Pocs dies per veure la tendència","▲ Va mejorando":"▲ Va millorant","▼ Va empeorando":"▼ Va empitjorant","= Se mantiene":"= Es manté","▲ mejora":"▲ millora","▼ empeora":"▼ empitjora","= estable":"= estable",
"Ver su evolución":"Veure la seva evolució","Detalle del mes":"Detall del mes","puntos del mes":"punts del mes","puntos temporada":"punts temporada","faltas de respeto":"faltes de respecte","extras":"extres","días ausente":"dies absent","Ningún No, falta ni amarilla este mes.":"Cap No, falta ni groga aquest mes.",
"Faltas de respeto:":"Faltes de respecte:","Amarillas:":"Grogues:","Extras:":"Extres:","Días ausente":"Dies absent",
"General":"General","Este mes":"Aquest mes","Ver iniciales":"Veure inicials","Pantalla completa":"Pantalla completa","Salir":"Sortir","Este navegador no deja poner pantalla completa aquí":"Aquest navegador no permet posar la pantalla completa aquí",
"Trimestres":"Trimestres","Iguales para todos los cursos. Pon las fechas de tu calendario escolar.":"Iguals per a tots els cursos. Posa les dates del teu calendari escolar.","Guardar trimestres":"Desar trimestres","Empieza":"Comença","Acaba":"Acaba","Trimestres guardados.":"Trimestres desats.","Revisa las fechas: cada trimestre tiene que acabar después de empezar.":"Revisa les dates: cada trimestre ha d'acabar després de començar.",
"Días festivos y vacaciones":"Dies festius i vacances","Para los # cursos. Esos días no cuentan para nadie y no se pueden registrar.":"Per als # cursos. Aquests dies no compten per a ningú i no es poden registrar.","Desde":"Des de","Hasta":"Fins a","(solo si son varios días)":"(només si són diversos dies)","Ej.: Vacaciones de Navidad":"Ex.: Vacances de Nadal","Añadir festivo":"Afegir festiu","Todavía no hay festivos.":"Encara no hi ha festius.","Festivo añadido":"Festiu afegit","La fecha «hasta» es anterior":"La data «fins a» és anterior","Elige la fecha":"Tria la data","No se han podido guardar los festivos":"No s'han pogut desar els festius",
"Qué se puntúa en":"Què es puntua a","+ Añadir categoría":"+ Afegir categoria","Nombre de la categoría":"Nom de la categoria","Nombre":"Nom","todos los días":"tots els dies","se puntúa":"es puntua",
"Extra (máx. # al día)":"Extra (màx. # al dia)","Si «Extra resta» es #, el extra solo suma.":"Si «Extra resta» és #, l'extra només suma.","Falta de respeto (cada una)":"Falta de respecte (cadascuna)","Falta de respeto resta":"Falta de respecte resta",
"Objetivo semanal":"Objectiu setmanal","Puntos a la semana":"Punts a la setmana","Premio":"Premi",
"Déjalo en blanco para no usarlo. Quien llegue a los puntos una semana tiene el premio la semana siguiente. Si un alumno falta algún día, o hay fiesta, su objetivo se ajusta a los días que ha tenido clase.":"Deixa-ho en blanc per no fer-lo servir. Qui arribi als punts una setmana té el premi la setmana següent. Si un alumne falta algun dia, o hi ha festa, el seu objectiu s'ajusta als dies que ha tingut classe.",
"Objetivo del mes en":"Objectiu del mes a","Puntos para…":"Punts per a…","Puntos para Bronce":"Punts per a Bronze","Puntos para Plata":"Punts per a Plata","Puntos para Oro":"Punts per a Or","Puntos para Objetivo cumplido":"Punts per a Objectiu assolit",
"Déjalo todo en blanco para no usar el objetivo del mes: desaparecen las medallas y la columna «Objetivo del mes». El premio es para quien llegue a 🏆.":"Deixa-ho tot en blanc per no fer servir l'objectiu del mes: desapareixen les medalles i la columna «Objectiu del mes». El premi és per a qui arribi a 🏆.",
"Amarillas en un mismo día":"Grogues en un mateix dia","Amarillas en una semana":"Grogues en una setmana","Amarillas en un mismo día para el castigo":"Grogues en un mateix dia per al càstig","Amarillas en una semana para el castigo":"Grogues en una setmana per al càstig","Castigo":"Càstig",
"El castigo sale en Registrar día, en las clasificaciones y en la ficha de cada alumno cuando un alumno llega a ese número de amarillas. Pon # en un límite para no usarlo.":"El càstig surt a Registrar dia, a les classificacions i a la fitxa de cada alumne quan un alumne arriba a aquest nombre de grogues. Posa # en un límit per no fer-lo servir.",
"Premios por clasificación":"Premis per classificació","Los puntos vienen puestos de serie, pero cada profe puede cambiarlos como quiera: subir o bajar los puntos, elegir qué día cuenta, quitar categorías o añadir otras. Al acabar, pulsa «Guardar ajustes».":"Els punts venen posats de sèrie, però cada mestre els pot canviar com vulgui: pujar o baixar els punts, triar quin dia compta, treure categories o afegir-ne d'altres. En acabar, prem «Desar la configuració».","Con premios":"Amb premis","Sin premios":"Sense premis","🟢 Champions (#.º–#.º, al acabar el trimestre)":"🟢 Champions (#.º–#.º, en acabar el trimestre)","🔵 Europa (#.º–#.º)":"🔵 Europa (#.º–#.º)","🟠 Conference (#.º)":"🟠 Conference (#.º)",
"Salen en la leyenda, en la clasificación del mes y en la Pantalla de clase. Déjalo en blanco si no quieres premio en esa zona.":"Surten a la llegenda, a la classificació del mes i a la Pantalla de classe. Deixa-ho en blanc si no vols premi en aquesta zona.",
"Este curso no tiene premios por clasificación (Champions, Europa, Conference). Pulsa «Con premios» para activarlos.":"Aquest curs no té premis per classificació (Champions, Europa, Conference). Prem «Amb premis» per activar-los.",
"«Just.» añade un botón de justificado, que no suma ni resta. Si quitas una categoría, sus puntos dejan de contar.":"«Just.» afegeix un botó de justificat, que no suma ni resta. Si treus una categoria, els seus punts deixen de comptar.","Guardar ajustes":"Desar la configuració",
"Datos de prueba":"Dades de prova","Crea # alumnos inventados en cada clase vacía, sin ningún punto marcado, para probar la liga. Si ya había puntos de prueba, los borra.":"Crea # alumnes inventats a cada classe buida, sense cap punt marcat, per provar la lliga. Si ja hi havia punts de prova, els esborra.","Cargar alumnos de prueba":"Carregar alumnes de prova",
"Reiniciar temporada de esta clase (borra todos los días)":"Reiniciar la temporada d'aquesta classe (esborra tots els dies)","Reiniciar temporada":"Reiniciar la temporada",
"Alumnos de":"Alumnes de","Nombre del alumno nuevo":"Nom de l'alumne nou","Añadir":"Afegir","Añadir varios alumnos de golpe":"Afegir diversos alumnes de cop","Lista de alumnos, uno por línea":"Llista d'alumnes, un per línia","Añadir todos":"Afegir-los tots",
"Pega o escribe un nombre por línea, en el orden en que quieres que salgan (por ejemplo, copiando la lista de clase). Se añadirán al final de la lista, en ese mismo orden.":"Enganxa o escriu un nom per línia, en l'ordre en què vols que surtin (per exemple, copiant la llista de classe). S'afegiran al final de la llista, en el mateix ordre.",
"Usa las flechas ▲▼ para cambiar el orden de un alumno en la lista.":"Fes servir les fletxes ▲▼ per canviar l'ordre d'un alumne a la llista.","Subir":"Pujar","Bajar":"Baixar","Fuera temporalmente":"Fora temporalment","De viaje":"De viatge","(vacío si no lo sabes)":"(buit si no ho saps)","Ha vuelto":"Ha tornat","Se cambia en Ajustes":"Es canvia a Configuració","Escribe al menos un nombre":"Escriu almenys un nom","1 alumno añadido":"1 alumne afegit","# alumnos añadidos":"# alumnes afegits",
"Eliminar alumno":"Eliminar alumne","Borrar este día":"Esborrar aquest dia","Revisa las fechas":"Revisa les dates","Marcado como día sin clase":"Marcat com a dia sense classe","Marcado como día sin clase en los # cursos":"Marcat com a dia sense classe en els # cursos","Día marcado otra vez como día con clase":"Dia marcat una altra vegada com a dia amb classe","Quitar: sí hubo clase":"Treure: sí que hi va haver classe",
"Copiado. Abre Excel y pega con Ctrl+V":"Copiat. Obre l'Excel i enganxa amb Ctrl+V","No se ha podido copiar en este navegador":"No s'ha pogut copiar en aquest navegador",
"Cargando alumnos de prueba…":"Carregant alumnes de prova…","Listo: alumnos de prueba cargados, sin ningún punto marcado.":"Fet: alumnes de prova carregats, sense cap punt marcat.","Las cuatro clases ya tienen alumnos.":"Les quatre classes ja tenen alumnes.","Datos de prueba borrados. Ya puedes añadir a tus alumnos.":"Dades de prova esborrades. Ja pots afegir els teus alumnes.","Puntos de prueba borrados: los alumnos están sin nada marcado.":"Punts de prova esborrats: els alumnes no tenen res marcat.","No se ha podido borrar todo. Vuelve a pulsar.":"No s'ha pogut esborrar tot. Torna a prémer.",
"Se borrarán los alumnos inventados y sus días en las cuatro clases. Lo que hayas añadido tú se mantiene.":"S'esborraran els alumnes inventats i els seus dies a les quatre classes. El que hagis afegit tu es manté.",
"No se pudieron guardar los ajustes.":"No s'ha pogut desar la configuració.","No se pudo eliminar.":"No s'ha pogut eliminar.","No se pudo guardar el alumno.":"No s'ha pogut desar l'alumne.","No se pudo guardar el nombre.":"No s'ha pogut desar el nom.","No se pudo guardar el orden.":"No s'ha pogut desar l'ordre.","No se pudo guardar el último cambio. Revisa la conexión.":"No s'ha pogut desar l'últim canvi. Revisa la connexió.","No se pudo guardar.":"No s'ha pogut desar.","No se han podido guardar.":"No s'han pogut desar.",
"No se puede conectar todavía. Lo que veas puede no estar actualizado.":"Encara no es pot connectar. El que vegis pot no estar actualitzat.","No se puede guardar en esta vista.":"No es pot desar en aquesta vista.","Se ha perdido la conexión con los datos. Recarga la página más tarde.":"S'ha perdut la connexió amb les dades. Torna a carregar la pàgina més tard.",
"Este día no cuenta para nadie":"Aquest dia no compta per a ningú","Sin nombre":"Sense nom","Otros":"Altres","Idioma":"Idioma","Cada profe elige el idioma en su dispositivo. Los nombres, las notas y los premios que hayáis escrito no se traducen.":"Cada mestre tria l'idioma al seu dispositiu. Els noms, les notes i els premis que hàgiu escrit no es tradueixen.","Castellano":"Castellano","Català":"Català",
"Una sesión de juegos de mesa solo para los #":"Una sessió de jocs de taula només per als #","Una sesión de juegos de mesa o de ingenio solo para los #":"Una sessió de jocs de taula o d'enginy només per als #","Encargados del material una semana":"Encarregats del material una setmana","Primero de la fila una semana":"Primer de la fila una setmana","Encargado de la pizarra digital una sesión":"Encarregat de la pissarra digital una sessió",
"Champions: Una sesión de juegos de mesa solo para los #":"Champions: Una sessió de jocs de taula només per als #","Champions: Una sesión de juegos de mesa o de ingenio solo para los #":"Champions: Una sessió de jocs de taula o d'enginy només per als #","Europa: Encargados del material una semana":"Europa: Encarregats del material una setmana","Conference: Primero de la fila una semana":"Conference: Primer de la fila una setmana","Conference: Encargado de la pizarra digital una sesión":"Conference: Encarregat de la pissarra digital una sessió",
"Puesto":"Lloc","Días":"Dies","Extras ":"Extres"
};
/* Reglas con partes variables (nombres, números, categorías). */
const CA_RX=[
[/^La lista de profes con acceso la gestiona (.+)\.$/,(m,a)=>`La llista de mestres amb accés la gestiona ${a}.`],
[/^Escribe un correo @(.+)\.$/,(m,a)=>`Escriu un correu @${a}.`],
[/^Se sustituirán todos los datos actuales de los 4 cursos por la copia del (.+)\. No se puede deshacer\.$/,(m,a)=>`Se substituiran totes les dades actuals dels 4 cursos per la còpia del ${a}. No es pot desfer.`],
[/^(Añadir|Quitar) una el (\S+) (.+)$/,(m,a,d,f)=>`${a==="Añadir"?"Afegir-ne una":"Treure'n una"} el ${dTr(d)} ${f}`],
[/^Liga de (\d+)º · Clasificación general$/,(m,a)=>`Lliga de ${a}º · Classificació general`],
[/^Liga de (\d+)º · (.+)$/,(m,a,b)=>`Lliga de ${a}º · ${b}`],
[/^(.+) lidera el mes$/,(m,a)=>`${a} lidera el mes`],[/^(.+) lidera la liga$/,(m,a)=>`${a} lidera la lliga`],[/^(.+) lidera el (.+)$/,(m,a,b)=>`${a} lidera el ${b}`],
[/^Clasificación de (.+)$/,(m,a)=>`Classificació ${dE(a)}`],[/^Clasificación del (.+)$/,(m,a)=>`Classificació del ${a}`],
[/^(\d+)º · Semana del (\d+) al (\d+) de (.+)$/,(m,c,a,b,mes)=>`${c}º · Setmana del ${a} al ${b} ${dE(mes)}`],
[/^(\d+)º · Semana del (\d+) de (.+) al (\d+) de (.+)$/,(m,c,a,m1,b,m2)=>`${c}º · Setmana del ${a} ${dE(m1)} al ${b} ${dE(m2)}`],
[/^(.+) · puesto (\d+) de (\d+)$/,(m,a,b,c)=>`${a} · lloc ${b} de ${c}`],
[/^(.+) \((\d+) amarillas? hoy\)$/,(m,a,n)=>`${a} (${n} ${n==1?"groga":"grogues"} avui)`],
[/^(.+) \((\d+) amarillas? esta semana\)$/,(m,a,n)=>`${a} (${n} ${n==1?"groga":"grogues"} aquesta setmana)`],
[/^(Extras|Faltas de respeto|Tarjetas amarillas) · (.+)$/,(m,a,b)=>`${tr0(a)} · ${b}`],
[/^Evolución de (.+)$/,(m,a)=>`Evolució de ${a}`],
[/^Pichichi de (.+)$/,(m,a)=>`Pichichi ${dE(catTr(a))}`],
[/^Más «Sí» en (.+)$/,(m,a)=>`Més «Sí» en ${catTr(a)}`],[/^Más «Extra \+(\d+)» recibidos$/,(m,a)=>`Més «Extra +${a}» rebuts`],
[/^(.+) \(Sí \/ No\)$/,(m,a)=>`${catTr(a)} (Sí / No)`],
[/^(.+) \+(\d+) \/ −(\d+)$/,(m,a,b,c)=>`${catTr(a)} +${b} / −${c}`],
[/^= (.+)$/,(m,a)=>`= ${hasK(CA_EX,a)?CA_EX[a]:catTr(a)}`],
[/^Quitar (.+)$/,(m,a)=>`Treure ${catTr(a)}`],
[/^Subir a (.+)$/,(m,a)=>`Pujar ${a}`],[/^Bajar a (.+)$/,(m,a)=>`Baixar ${a}`],[/^Eliminar (.+)$/,(m,a)=>`Eliminar ${a}`],[/^Fuera temporalmente: (.+)$/,(m,a)=>`Fora temporalment: ${a}`],
[/^(.+) ausente el (\S+)$/,(m,a,d)=>`${a} absent el ${dTr(d)}`],[/^(.+) ausente$/,(m,a)=>`${a} absent`],
[/^Extra (suma|resta) el (\S+) (.+)$/,(m,a,d,f)=>`Extra ${a} el ${dTr(d)} ${f}`],
[/^Nota del (\S+) (.+)$/,(m,d,f)=>`Nota del ${dTr(d)} ${f}`],
[/^Nota de la (amarilla|falta) de (.+)$/,(m,a,b)=>`Nota de la ${a==="amarilla"?"groga":"falta"} de ${b}`],
[/^(Amarillas|Extras|Faltas de respeto) de (.+) esta semana: (\d+)(, restan (\d+))?\. Marcar$/,(m,a,b,n,_,r)=>`${tr0(a)} de ${b} aquesta setmana: ${n}${r?`, en resten ${r}`:""}. Marcar`],
[/^(.+) de (.+): (sí|no|justificado|suma|resta)$/,(m,a,b,c)=>`${catTr(a)} de ${b}: ${c==="justificado"?"justificat":c}`],
[/^(.+), (Lun|Mar|Mié|Jue|Vie), (.+): (.+)$/,(m,a,d,c,v)=>`${a}, ${dTr(d)}, ${catTr(c)}: ${v}`],
[/^Extra de (.+): (suma|resta)$/,(m,a,b)=>`Extra de ${a}: ${b}`],
[/^Le falta (\d+) amarilla para el castigo$/,(m,a)=>`Li falta ${a} groga per al càstig`],
[/^(.+) · Marcar amarillas por día$/,(m,a)=>`${tr0(a)} · Marcar grogues per dia`],
[/^A 1 amarilla del castigo · Marcar amarillas por día$/,()=>`A 1 groga del càstig · Marcar grogues per dia`],
[/^¿Quitar a (.+) de la liga de (\d+)º\? Sus puntos dejarán de contar\.$/,(m,a,b)=>`Vols treure ${a} de la lliga de ${b}º? Els seus punts deixaran de comptar.`],
[/^Se borrarán todos los días registrados de (\d+)º\. Los alumnos se mantienen\.$/,(m,a)=>`S'esborraran tots els dies registrats de ${a}º. Els alumnes es mantenen.`],
[/^Se quitarán todas las marcas de (\d+)º de este día y dejará de contar en la liga\.$/,(m,a)=>`Es trauran totes les marques de ${a}º d'aquest dia i deixarà de comptar a la lliga.`],
[/^Añade los alumnos de (\d+)º en Ajustes\.$/,(m,a)=>`Afegeix els alumnes de ${a}º a Configuració.`],
[/^Todavía no hay alumnos en (\d+)º\. Añádelos en Ajustes\.$/,(m,a)=>`Encara no hi ha alumnes a ${a}º. Afegeix-los a Configuració.`],
[/^Este día no cuenta para nadie en (\d+)º\.$/,(m,a)=>`Aquest dia no compta per a ningú a ${a}º.`],
[/^📅 Día sin clase: (.+)$/,(m,a)=>`📅 Dia sense classe: ${tr0(a)}`],
[/^(\d+\/\d+) · (.+)$/,(m,a,b)=>`${a} · ${tr0(b)}`],
[/^(.+) vuelve a la liga desde hoy$/,(m,a)=>`${a} torna a la lliga des d'avui`],
[/^Quitados los Sí de (.+)$/,(m,a)=>`Trets els Sí ${dE(catTr(a))}`],
[/^Cada falta resta (\d+) puntos\.$/,(m,a)=>`Cada falta resta ${a} punts.`],
[/^Máximo uno al día\. Suma (\d+)(; también puedes marcar que reste (\d+))?\.$/,(m,a,_,b)=>`Màxim un al dia. Suma ${a}${b?`; també pots marcar que resti ${b}`:""}.`],
[/^(\d+) amarillas? en un día( o (\d+) en una semana)?: (.+?)(\.?)$/,(m,a,_,b,p,dot)=>`${a} ${a==1?"groga":"grogues"} en un dia${b?` o ${b} en una setmana`:""}: ${tr0(p)}${dot}`],
[/^(\d+) en una semana: (.+?)(\.?)$/,(m,b,p,dot)=>`${b} en una setmana: ${tr0(p)}${dot}`],
[/^(.+) \((\d+) amarillas? en un día( o (\d+) en una semana)?\)$/,(m,p,a,_,b)=>`${tr0(p)} (${a} ${a==1?"groga":"grogues"} en un dia${b?` o ${b} en una setmana`:""})`],
[/^(\d+) en un día( o (\d+) en una semana)? =$/,(m,a,_,b)=>`${a} en un dia${b?` o ${b} en una setmana`:""} =`],
[/^amarillas · (\d+) (.+)$/,(m,a,b)=>`grogues · ${a} ${tr0(b)}`],
[/^Sí (\d+) · No (\d+)( · media clase (\d+) %)?$/,(m,a,b,_,c)=>`Sí ${a} · No ${b}${c!=null?` · mitjana classe ${c} %`:""}`],
[/^media clase (.+) · total (.+) pts$/,(m,a,b)=>`mitjana classe ${a} · total ${b} pts`],
[/^(\d+) de (\d+) días · media clase (.+)$/,(m,a,b,c)=>`${a} de ${b} dies · mitjana classe ${c}`],
[/^Verde: en positivo \((\d+)\) · gris: en 0 \((\d+)\) · rojo: en negativo \((\d+)\)$/,(m,a,b,c)=>`Verd: en positiu (${a}) · gris: en 0 (${b}) · vermell: en negatiu (${c})`],
[/^(\d+) para (.+)$/,(m,a,b)=>`${a} per a ${b}`],
[/^(\d+) TA sem\.$/,(m,a)=>`${a} TG set.`],
[/^(\d+) alumnos sin faltas ni tarjetas$/,(m,a)=>`${a} alumnes sense faltes ni targetes`],
[/^sube (\d+) puestos?$/,(m,a)=>`puja ${a} ${a==1?"lloc":"llocs"}`],[/^baja (\d+) puestos?$/,(m,a)=>`baixa ${a} ${a==1?"lloc":"llocs"}`],
[/^solo (.+)$/,(m,a)=>`només ${a}`],
[/^(.+) – No \((\d+)\):$/,(m,a,b)=>`${catTr(a)} – No (${b}):`],[/^(.+) – Justificado \((\d+)\):$/,(m,a,b)=>`${catTr(a)} – Justificat (${b}):`],
[/^Objetivo: (\d+) pts con la semana completa → (.+?) la semana siguiente\. .*?ha podido puntuar\.( Toca un día para registrarlo\.)?$/,(m,a,pr,tail)=>`Objectiu: ${a} pts amb la setmana completa → ${pr==="premio"?"premi":pr} la setmana següent. Si un alumne falta, o hi ha festiu o dia sense classe, el seu objectiu s'ajusta als dies que ha pogut puntuar.${tail?" Toca un dia per registrar-lo.":""}`],
[/^Esta semana tienen (.+)$/,(m,a)=>`Aquesta setmana tenen ${a==="premio"?"premi":a}`],
[/^\(por la semana pasada\): (.+)$/,(m,a)=>`(per la setmana passada): ${a==="nadie llegó al objetivo"?"ningú no va arribar a l'objectiu":a}`],
[/^Cargando alumnos de prueba… (\d+) de (\d+)$/,(m,a,b)=>`Carregant alumnes de prova… ${a} de ${b}`],
[/^Se han cargado (\d+) de (\d+)\. Vuelve a pulsar para seguir\.$/,(m,a,b)=>`S'han carregat ${a} de ${b}. Torna a prémer per continuar.`],
[/^Recuento de la semana · del (.+) al (.+)$/,(m,a,b)=>`Recompte de la setmana · del ${a} al ${b}`],
[/^Si la semana acabara hoy, la semana que viene tendrían (.+):$/,(m,a)=>`Si la setmana acabés avui, la setmana que ve tindrien ${a==="premio"?"premi":a}:`],
[/^Se han cargado (.+)$/,(m,a)=>`S'han carregat ${a}`],
[/^Marcado\. En (.+) ya había marcas y no se ha tocado\.$/,(m,a)=>`Marcat. A ${a} ja hi havia marques i no s'ha tocat.`],
[/^Este día ya tiene marcas en (.+)\. Pulsa Marcar otra vez para borrarlas\.$/,(m,a)=>`Aquest dia ja té marques a ${a}. Prem Marcar una altra vegada per esborrar-les.`],
[/^No hay días registrados en (.+)$/,(m,a)=>`No hi ha dies registrats a ${a}`],
[/^Los trofeos de (.+) aparecerán cuando haya días registrados\.$/,(m,a)=>`Els trofeus de ${a} apareixeran quan hi hagi dies registrats.`],
[/^Quitar (.+)$/,(m,a)=>`Treure ${a}`],
[/^(.+) días registrados · el % cuenta los días con Sí sobre los días con Sí o No \(los justificados no cuentan\)\. Toca un alumno para ver su evolución\.$/,(m,a)=>`${a} dies registrats · el % compta els dies amb Sí sobre els dies amb Sí o No (els justificats no compten). Toca un alumne per veure'n l'evolució.`],
[/^(.+) · (\d+) días registrados ·$/,(m,a,b)=>`${a} · ${b} dies registrats ·`],
[/^🏆 Objetivo del mes: (.+)$/,(m,a)=>`🏆 Objectiu del mes: ${tr0(a)}`],
[/^(Champions|Europa|Conference): (.+)$/,(m,a,b)=>`${a}: ${tr0(b)}`],
];
/* Trozos dentro de frases compuestas. */
const CA_FR=[
[/ se puntúa (los lunes|los martes|los miércoles|los jueves|los viernes|els dilluns|els dimarts|els dimecres|els dijous|els divendres)\./g,(m,d)=>` es puntua ${{"los lunes":"els dilluns","los martes":"els dimarts","los miércoles":"els dimecres","los jueves":"els dijous","los viernes":"els divendres"}[d]||d}.`],
[/^(Agenda|Deberes|Comportamiento|Orden y limpieza|Estudio)(?= es puntua)/g,(m,a)=>catTr(a)],
[/Toca una casilla para cambiarla: vacío → Sí → No → J → vacío\./g,()=>"Toca una casella per canviar-la: buit → Sí → No → J → buit."],
[/Toca una casilla para cambiarla: vacío → Sí → No → vacío\./g,()=>"Toca una casella per canviar-la: buit → Sí → No → buit."],
[/«A» marca ausente ese día\./g,()=>"«A» marca absent aquell dia."],
[/Los extras, las faltas de respeto y las amarillas se marcan en las columnas del final: toca el número o el \+ y elige el día\./g,()=>"Els extres, les faltes de respecte i les grogues es marquen a les columnes del final: toca el número o el + i tria el dia."],
[/Día registrado\./g,()=>"Dia registrat."],[/Este día aún no está registrado; se guarda al marcar algo\./g,()=>"Aquest dia encara no està registrat; es desa en marcar alguna cosa."],
[/, así que los objetivos se han rebajado \(con un mes completo serían ([^)]*)\)\. A quien haya faltado algún día se le ajustan un poco más: lo ves en su barra\./g,(m,a)=>`, així que els objectius s'han rebaixat (amb un mes complet serien ${a}). A qui hagi faltat algun dia se li ajusten una mica més: ho veus a la seva barra.`],
[/ · (\d+) d\.$/g,(m,a)=>` · ${a} d.`],
];
const ordCA=n=>{n=+n;return n===1?"1r":n===2?"2n":n===3?"3r":n===4?"4t":n+"è"};
const ordFix=s=>s.replace(/(\d+)(?:\.?º|\.er)/g,(m,n)=>ordCA(n));
const dE=s=>/^[aeiouàèéíòóú]/i.test(s)?"d'"+s:"de "+s;
const elide=s=>s.replace(/\b([Dd])e ([aeiouàèéíòóúAEIOUÀÈÉÍÒÓÚ])/g,"$1'$2");
const hasK=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function tr0(s){return hasK(CA_EX,s)?CA_EX[s]:s}
function trCore(s){
  if(hasK(CA_EX,s))return CA_EX[s];
  const nums=[];const k=s.replace(/\d+/g,m=>{nums.push(m);return"#"});
  if(nums.length&&hasK(CA_EX,k)){let i=0;return CA_EX[k].replace(/#/g,()=>nums[i++]??"#")}
  for(const[re,fn]of CA_RX){const m=s.match(re);if(m)return fn(...m)}
  let o=s;for(const[re,fn]of CA_FR)o=o.replace(re,fn);
  return o;
}
function tr(s){if(LANG!=="ca"||!s||typeof s!=="string")return s;try{const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/);if(!m[2]||!/[A-Za-zÀ-ú]/.test(m[2])&&!/º/.test(m[2]))return s;return m[1]+ordFix(String(trCore(m[2])))+m[3]}catch(e){return s}}
const I18N_ORIG=new WeakMap(),I18N_OUT=new WeakMap(),I18N_ATTR=new WeakMap();
const I18N_SKIP="script,style,textarea,[data-noi18n]";
function i18nText(n){const p=n.parentElement;if(!p||p.closest(I18N_SKIP))return;const v=n.nodeValue;
  if(LANG!=="ca"){if(I18N_ORIG.has(n)){const o=I18N_ORIG.get(n),out=I18N_OUT.get(n);I18N_ORIG.delete(n);I18N_OUT.delete(n);if(v===out&&v!==o)n.nodeValue=o}return}
  if(I18N_OUT.get(n)===v)return;
  const t=tr(v);I18N_ORIG.set(n,v);I18N_OUT.set(n,t);if(t!==v)n.nodeValue=t}
function i18nEl(el){if(el.closest&&el.closest("script,style,[data-noi18n]"))return;let st=I18N_ATTR.get(el);
  for(const a of["placeholder","title","aria-label"]){if(!el.hasAttribute(a))continue;const v=el.getAttribute(a);
    if(st&&st[a]&&st[a].out===v){if(LANG!=="ca"){el.setAttribute(a,st[a].orig);delete st[a]}continue}
    if(LANG!=="ca")continue;const t=tr(v);if(!st){st={};I18N_ATTR.set(el,st)}st[a]={orig:v,out:t};if(t!==v)el.setAttribute(a,t)}}
function i18nOne(n){try{if(n.nodeType===3)i18nText(n);else if(n.nodeType===1)i18nEl(n)}catch(e){}}
function i18nTree(root){if(!root)return;i18nOne(root);if(root.nodeType!==1)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;while(n=w.nextNode())i18nOne(n)}
let i18nRaf=0;const i18nSweep=()=>{if(i18nRaf)return;const f=()=>{i18nRaf=0;if(LANG!=="ca")return;i18nBusy=true;try{i18nTree(document.body);const t=tr(document.title);if(t!==document.title)document.title=t}finally{i18nBusy=false}};i18nRaf=(window.requestAnimationFrame||setTimeout)(f)};
let i18nBusy=false;
const i18nObs=new MutationObserver(recs=>{if(i18nBusy||LANG!=="ca")return;i18nBusy=true;try{for(const r of recs){if(r.type==="characterData"||r.type==="attributes")i18nOne(r.target);else for(const n of r.addedNodes)i18nTree(n)}
  if(LANG==="ca"){const t=tr(document.title);if(t!==document.title)document.title=t}}finally{i18nBusy=false}i18nSweep()});

/* Traducción síncrona: se traduce justo al escribir en la página, sin esperar a nadie. */
function i18nNow(n){if(LANG!=="ca"||i18nBusy||!n)return;i18nBusy=true;try{i18nTree(n)}catch(e){}finally{i18nBusy=false}}
(()=>{try{
  const EP=Element.prototype,NP=Node.prototype;
  const ih=Object.getOwnPropertyDescriptor(EP,"innerHTML");
  if(ih&&ih.set)Object.defineProperty(EP,"innerHTML",{configurable:true,enumerable:ih.enumerable,get(){return ih.get.call(this)},set(v){ih.set.call(this,v);i18nNow(this)}});
  const tc=Object.getOwnPropertyDescriptor(NP,"textContent");
  if(tc&&tc.set)Object.defineProperty(NP,"textContent",{configurable:true,enumerable:tc.enumerable,get(){return tc.get.call(this)},set(v){tc.set.call(this,v);i18nNow(this)}});
  const iah=EP.insertAdjacentHTML;if(iah)EP.insertAdjacentHTML=function(pos,html){const r=iah.call(this,pos,html);i18nNow(pos==="beforebegin"||pos==="afterend"?this.parentNode:this);return r};
  const sa=EP.setAttribute;EP.setAttribute=function(a,v){sa.call(this,a,v);if(a==="title"||a==="placeholder"||a==="aria-label")i18nNow(this)};
  const dt=Object.getOwnPropertyDescriptor(Document.prototype,"title");
  if(dt&&dt.set)Object.defineProperty(document,"title",{configurable:true,get(){return dt.get.call(document)},set(v){dt.set.call(document,LANG==="ca"?tr(v):v)}});
}catch(e){}})();
function i18nStart(){try{i18nTree(document.body)}catch(e){}i18nObs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["placeholder","title","aria-label"]});document.documentElement.lang=LANG==="ca"?"ca":"es"}
let LANG_DOC=null,LANG_PICKED=false,CLS_PICKED=false;
const savePrefs=()=>{LANG_DOC?.set({lang:LANG,clase}).catch(()=>{})};
function setLang(l,fromSaved){LANG=l==="ca"?"ca":"es";try{localStorage.setItem(LANG_KEY,LANG)}catch{}if(!fromSaved){LANG_PICKED=true;savePrefs()}snap?.();setArrays();document.documentElement.lang=LANG;i18nBusy=true;try{i18nTree(document.body)}catch(e){}finally{i18nBusy=false}
  for(const b of document.querySelectorAll("[data-lang]"))b.setAttribute("aria-pressed",b.dataset.lang===LANG);try{render()}finally{i18nSweep()}}

function inPer(k,p){if(p==="all")return true;if(/^T[123]$/.test(p)){const t=tri[+p[1]-1];return!!t&&k>=t.ini&&k<=t.fin}return k.startsWith(p)}
const hasMarks=d=>!!d&&Object.values(d.m||{}).some(x=>x&&Object.values(x).some(Boolean));
let fest=[];
const festOf=k=>{const f=fest.find(x=>k>=x.from&&k<=(x.to||x.from));return f?(f.why||"Festivo"):""};
const offOf=k=>days[k]?.off||festOf(k);
const counts=k=>!offOf(k)&&hasMarks(days[k]);
function periodDays(p){return Object.keys(days).filter(k=>counts(k)&&inPer(k,p)).sort()}
function perLabel(p){return p==="all"?"toda la temporada":/^T[123]$/.test(p)?TRN[+p[1]-1]:monthName(p)}
function curTri(){const t=iso(new Date());const i=tri.findIndex(x=>t>=x.ini&&t<=x.fin);return i<0?"all":"T"+(i+1)}
function perOpts(withMonths){return`<option value="all">Toda la temporada</option>${TRN.map((n,i)=>`<option value="T${i+1}">${n}</option>`).join("")}${withMonths?months().map(m=>`<option value="${m}">${monthName(m)}</option>`).join(""):""}`}
const isAway=(s,k)=>{const a=s?.away;return!!(a&&a.from&&k>=a.from&&(!a.to||k<=a.to))};
const stuById=id=>students.find(x=>x.id===id);
const awayTxt=s=>{const a=s.away,f=d=>{const x=parse(d);return`${x.getDate()}/${x.getMonth()+1}`};return`${a.why||"Fuera"}${a.to?` hasta el ${f(a.to)}`:` desde el ${f(a.from)}`}`};
const tcDay=()=>cfg.tDay??2,tcWeek=()=>cfg.tWeek??5,tcPen=()=>(cfg.tPen||"").trim()||"Sin patio",tcLow=()=>{const s=tcPen();return s.charAt(0).toLowerCase()+s.slice(1)};
const tcHit=(t,w)=>(tcDay()>0&&t>=tcDay())||(tcWeek()>0&&w>=tcWeek());
function tcNear(t,w){if(tcHit(t,w))return"";if(tcDay()>0&&t>0&&tcDay()-t===1)return`${t} amarilla${t>1?"s":""} hoy`;if(tcWeek()>0&&w>0&&tcWeek()-w===1)return`${w} amarilla${w>1?"s":""} esta semana`;return""}
function tcRuleTxt(){const d=tcDay(),w=tcWeek(),a=[];if(d)a.push(`${d} amarilla${d>1?"s":""} en un día`);if(w)a.push(`${w} en una semana`);return a.join(" o ")}
const stuDoc=s=>({name:s.name,order:s.order,...(s.away?{away:s.away}:{})});
function standings(keys){
  const today=iso(new Date()),ref=keys.length&&keys.at(-1)<today?keys.at(-1):today;
  const rows=students.map(s=>{
    const r={id:s.id,name:s.name,pj:0,y:{},n:{},f:0,t:0,s:0,x:0,pts:0,form:[],away:isAway(s,ref)?awayTxt(s):""},wk={};
    for(const c of cfg.cats){r.y[c.id]=0;r.n[c.id]=0}
    for(const k of keys){const m=days[k]?.m?.[s.id]||{};if(m.ab||isAway(s,k)){r.ab=(r.ab||0)+1;continue}if(!Object.values(m).some(Boolean))continue;r.pj++;for(const c of cfg.cats){if(m[c.id]===1)r.y[c.id]++;else if(m[c.id]===-1)r.n[c.id]++}r.f+=m.f||0;if(m.x===-1)r.xn=(r.xn||0)+1;else r.x+=m.x?1:0;const t=m.t||0;r.t+=t;if(tcDay()>0&&t>=tcDay())r.s++;const w=monday(k);wk[w]=(wk[w]||0)+t;const p=dayPts(m);r.pts+=p;r.form.push([p,k])}
    for(const w in wk)if(tcWeek()>0&&wk[w]>=tcWeek())r.s++;
    r.form=r.form.slice(-5);return r});
  rows.sort((x,y)=>(!!x.away-!!y.away)||y.pts-x.pts||x.f-y.f||x.name.localeCompare(y.name,"es"));
  return rows;
}
function zone(i,n){if(i<4)return"ucl";if(i<6)return"uel";if(i<7)return"uecl";if(n>=10&&i>=n-3)return"rel";return""}

/* ---------- render ---------- */
function months(){const cur=iso(new Date()).slice(0,7);return[...new Set([cur,month,...Object.keys(days).map(k=>k.slice(0,7))])].sort().reverse()}
function fillPeriods(){
  const ms=months();
  $("month").innerHTML=ms.map(m=>`<option value="${m}">${monthName(m)}</option>`).join("");$("month").value=month;
  const set=(id,v,wm)=>{const el=$(id);el.innerHTML=perOpts(wm);el.value=[...el.options].some(o=>o.value===v)?v:"all";return el.value};
  period=set("period2",period,true);genPer=set("genPer",genPer,false);evoPer=set("evoPer",evoPer,true);
}
function objCell(p,f=1){const o=objs().map(x=>Math.max(1,Math.round(x*f))),l=level(p,f);
  if(l>=4)return`<td><span class="obj"><span class="ic">🏆</span><span class="bar2"><i style="width:100%"></i></span><small>¡Conseguido!${f<1?` · ${Math.round(f*20)} d.`:""}</small></span></td>`;
  const lo=l?o[l-1]:0,hi=o[l],pc=Math.max(0,Math.min(100,Math.round((p-lo)/(hi-lo)*100)));
  return`<td><span class="obj"><span class="ic">${LV[l].ic}</span><span class="bar2"><i style="width:${pc}%"></i></span><small>${Math.max(0,hi-p)} para ${LV[l+1].ic}${f<1?` · ${Math.round(f*20)} d.`:""}</small></span></td>`}
function classDays(ym){const today=iso(new Date()),[y,mm]=ym.split("-").map(Number),d=new Date(y,mm-1,1);let av=0;
  while(d.getMonth()===mm-1){const wd=d.getDay(),k=iso(d);if(wd>0&&wd<6&&!offOf(k)&&(k>=today||counts(k)))av++;d.setDate(d.getDate()+1)}return av}
function levelsHTML(ym){const n=classDays(ym),f=Math.min(1,n/20),o=objs().map(x=>Math.max(1,Math.round(x*f)));
  return`<p class="note" style="grid-column:1/-1;margin:0">${f<1?`Este mes hay <b>${n} días de clase</b>, así que los objetivos se han rebajado (con un mes completo serían ${objs().join(" · ")}). A quien haya faltado algún día se le ajustan un poco más: lo ves en su barra.`:`Objetivos para un mes completo. Si un alumno falta algún día, se le ajustan a sus días: lo ves en su barra.`}</p>`+LV.map((v,i)=>`<div class="lv ${i===4?"top":""}"><span class="ic">${v.ic}</span><div><b>${v.name}</b>${i===4&&premOf().mes?`<span class="lvpr">🎁 ${esc(premOf().mes)}</span>`:""}<span>${i===0?`menos de ${o[0]}`:i===4?`${o[3]} o más`:`${o[i-1]} – ${o[i]-1}`} pts</span></div></div>`).join("")}
function renderLevels(){$("lvls").hidden=!mOn();$("lvls").innerHTML=mOn()?levelsHTML(month):""}
function tableHTML(keys,leaderEl,label,general){
  if(!students.length){leaderEl.textContent=label;return`<div class="empty">Todavía no hay alumnos en ${clase}º. Añádelos en Ajustes.</div>`}
  const now=standings(keys), before=keys.length>1?standings(keys.slice(0,-1)):null;
  const prev={};before?.forEach((r,i)=>prev[r.id]=i);
  const ranked=now.filter(r=>!r.away),ymT=tab==="pan"?iso(new Date()).slice(0,7):month,mf=r=>monthFactor(stuById(r.id),ymT);
  leaderEl.textContent=keys.length&&ranked[0]?.pts>0?`${ranked[0].name} lidera ${general?(tab==="tabla"&&genPer!=="all"?"el "+perLabel(genPer):"la liga"):"el mes"}`:label;
  const n=ranked.length;
  const pod=keys.length&&n>=3?`<div class="podium">${[1,0,2].map(i=>{const r=now[i];return`<div class="pd g${i+1}"><span class="pl">${i+1}º</span>${av(r.name)}<div class="nmb">${esc(r.name)}</div><div class="pt">${r.pts}<small style="font-size:.45em"> pts</small></div></div>`}).join("")}</div>`:"";
  return`<table><thead><tr><th class="hc-al">#</th><th class="nm hc-al">Alumno</th><th title="Días jugados" class="hc-al">PJ</th>${cfg.cats.map((c,ci)=>`<th class="hc${ci%5}">${esc(c.name)}</th>`).join("")}<th class="hc-fa">Faltas de respeto</th><th class="hc-ex">Extra</th><th class="hc-am">Tarjetas</th><th class="hc-di" title="Últimos 5 días: ✓ positivo, – cero, ✕ negativo. El último, subrayado.">Últimos 5</th>${general||!mOn()?"":"<th class=\"hc-ob\">Objetivo del mes</th>"}<th class="hc-pt">Puntos</th></tr></thead><tbody>${
    now.map((r,i)=>{let mv="";if(before){const d=prev[r.id]-i;if(d>0)mv=`<span class="mv up" title="Sube ${d}">▲${d}</span>`;else if(d<0)mv=`<span class="mv dn" title="Baja ${-d}">▼${-d}</span>`}
      if(r.away)return`<tr class="awayrow"><td class="pos">–</td><td class="nm" ${tab==="pan"?"":`data-stu="${esc(r.id)}"`}>${esc(dn(r.name))} <span class="awt">${esc(r.away)}</span></td><td>${r.pj}</td>${cfg.cats.map(c=>`<td>${r.y[c.id]}</td>`).join("")}<td>${r.f}</td><td>${r.x}</td><td>${r.t||"–"}</td><td></td>${general?"":"<td></td>"}<td class="pts">${r.pts}</td></tr>`;
      return`<tr class="${zone(i,n)}"><td class="pos">${i+1}</td><td class="nm" ${tab==="pan"?"":`data-stu="${esc(r.id)}"`}>${esc(dn(r.name))}${general||!mOn()?"":` <span title="${LV[level(r.pts,mf(r))].name}">${LV[level(r.pts,mf(r))].ic}</span>`}${mv}</td><td>${r.pj}</td>${cfg.cats.map(c=>`<td>${r.y[c.id]}${r.n[c.id]?`<span class="yn" title="Penalizaciones">−${r.n[c.id]}</span>`:""}</td>`).join("")}<td class="${r.f?"neg":""}">${r.f?"−"+r.f:0}</td><td>${r.x?`<b style="color:#16a34a">+${r.x}</b>`:r.xn?"":0}${r.xn?`<span class="yn" title="Extras en negativo">−${r.xn}</span>`:""}</td><td>${r.t?`<i class="yc"></i>${r.t}`:"–"}${r.s?` <i class="rc" title="${esc(tcPen())}"></i>${r.s}`:""}</td><td><span class="form">${r.form.map(([p,k],i,a)=>{const dd=parse(k),t=`${dd.getDate()}/${dd.getMonth()+1}: ${p>0?"+":""}${p} pts`;return`<i class="${p>0?"w":p<0?"l":"d"}${i===a.length-1?" last":""}" title="${t}">${p>0?"✓":p<0?"✕":"–"}</i>`}).join("")}</span></td>${general||!mOn()?"":objCell(r.pts,mf(r))}<td class="pts">${r.pts}</td></tr>`}).join("")
  }</tbody></table>${keys.length?"":`<p class="note">Aún no hay días registrados en este periodo. Ve a «Registrar día» para empezar.</p>`}`;
}
const active=(c,wd)=>!c.day||Number(c.day)===wd;
function weekInfo(mon){const ds=[0,1,2,3,4].map(i=>{const d=parse(mon);d.setDate(d.getDate()+i);return iso(d)});
  const cls=ds.filter(k=>counts(k));
  const today=iso(new Date()),offN=ds.filter(k=>offOf(k)).length;
  return{ds,cls,rows:students.map((s,i)=>{let tot=0,absN=0;const per=ds.map(k=>{if(offOf(k))return{k,na:offOf(k)};const m=days[k]?.m?.[s.id]||{};
      if(m.ab||isAway(s,k)){absN++;return{k,ab:1}}const has=Object.values(m).some(Boolean);if(k<today&&(!counts(k)||!has))absN++;if(!counts(k))return{k,na:""};const p=dayPts(m);tot+=p;return{k,p,empty:!has}});
    const present=5-offN-absN,target=cfg.weekObj?Math.round(cfg.weekObj*present/5):0;return{s,i,per,tot,present,target,ok:!!cfg.weekObj&&present>0&&tot>=target}})}}
let regView="day";
const presentStu=k=>students.filter(s=>!days[k]?.m?.[s.id]?.ab&&!isAway(s,k));
function allSi(k,cs){const ps=presentStu(k);return ps.length>0&&ps.every(s=>cs.every(c=>days[k]?.m?.[s.id]?.[c.id]===1))}
function toggleAll(k,cs){const undo=allSi(k,cs);if(!days[k])days[k]={m:{}};const m=days[k].m,ids=[];
  for(const s of presentStu(k)){const x={...(m[s.id]||{})};let ch=0;for(const c of cs){if(undo){if(x[c.id]===1){x[c.id]=0;ch=1}}else if(!x[c.id]){x[c.id]=1;ch=1}}if(ch){m[s.id]=x;ids.push(s.id)}}
  if(ids.length)saveDay(k,ids);render();sound(undo?"off":"yes");if(undo)toast("Quitados los Sí de "+(cs.length===1?cs[0].name:"ese día"))}
function renderWeekGrid(){
  if(!students.length){$("rows").innerHTML=`<div class="empty">Añade los alumnos de ${clase}º en Ajustes.</div>`;return}
  const W=weekInfo(monday(date)),DN=["Lun","Mar","Mié","Jue","Vie"],f=k=>{const d=parse(k);return`${d.getDate()}/${d.getMonth()+1}`};
  const cols=W.ds.map((k,j)=>({k,j,off:offOf(k),cats:cfg.cats.filter(c=>active(c,parse(k).getDay()))}));
  const ab=c=>c.name.length>5?c.name.slice(0,3)+".":c.name;
  {const seen=new Set(),it=[`<span><b>Aus.</b> = Ausente</span>`];for(const c of cols)for(const q of c.cats)if(!seen.has(q.id)){seen.add(q.id);if(ab(q)!==q.name)it.push(`<span><b>${esc(ab(q))}</b> = ${esc(q.name)}</span>`)}
   $("wkLeg").innerHTML=it.join("");$("wkLeg").hidden=false}
  const h1=`<tr><th class="nm hc-al" rowspan="2">Alumno</th>${cols.map(c=>`<th class="wgday hc-di" colspan="${c.off?1:c.cats.length+1}"><button class="wgd" data-gopill="${c.k}">${DN[c.j]} ${f(c.k)}</button>${c.off?"":`<button class="all" data-wall="${c.k}">${allSi(c.k,c.cats)?"Quitar Sí":"Todos Sí"}</button>`}</th>`).join("")}<th class="hc-ex wend" rowspan="2" title="Extras de la semana">Extras<br><small style="font-weight:500">semana</small></th><th rowspan="2" title="Faltas de respeto de la semana" class="hc-fa wend">Faltas<br>de<br>respeto<br><small style="font-weight:500">semana</small></th><th class="hc-am wend" rowspan="2" title="Tarjetas amarillas de la semana">🟨<br><small style="font-weight:500">semana</small></th><th class="hc-pt wend wtot" rowspan="2">Total<br><small style="font-weight:500">puntos</small></th>${cfg.weekObj?`<th class="hc-ob wend" rowspan="2">Objetivo ${cfg.weekObj}<br><small style="font-weight:500">semana completa · se ajusta a los días de cada alumno</small></th>`:""}</tr>`;
  const h2=`<tr>${cols.map(c=>c.off?`<th class="wgsub">${esc(c.off)}</th>`:`<th class="wgsub dstart" title="Ausente">Aus.</th>`+c.cats.map(q=>`<th class="wgsub" title="${esc(q.name)} +${q.plus} / −${q.minus}">${esc(ab(q))}</th>`).join("")).join("")}</tr>`;
  const body=W.rows.map(r=>{const s=r.s;const pc=r.target?Math.max(0,Math.min(100,Math.round(r.tot/r.target*100))):0;
    return`<tr data-id="${esc(s.id)}"><td class="nm"><span class="ln">${r.i+1}</span>${esc(s.name)}</td>${cols.map(c=>{
      if(c.off)return`<td class="wgoff">–</td>`;
      const m=days[c.k]?.m?.[s.id]||{},aw=isAway(s,c.k),absent=m.ab||aw;
      const abCell=`<td class="dstart">${aw?`<span class="wgaw" title="${esc(awayTxt(s))}">✈</span>`:`<button class="wab" data-wab="${c.k}" aria-pressed="${!!m.ab}" aria-label="${esc(s.name)} ausente el ${DN[c.j]}">A</button>`}</td>`;
      if(absent)return abCell+c.cats.map(()=>`<td class="wgab"></td>`).join("");
      const flags=[(m.f?`F${m.f>1?m.f:""}`:""),(m.t?"🟨"+(m.t>1?m.t:""):""),(m.x===1?"+X":m.x===-1?"−X":"")].filter(Boolean).join(" ");
      return abCell+c.cats.map((q,qi)=>{const v=m[q.id]||0;const cls=v===1?"y":v===-1?"n":v===2?"j":"";const tx=v===1?"+"+q.plus:v===-1?"−"+q.minus:v===2?"J":"·";
        return`<td><button class="wc ${cls}" data-wk="${c.k}" data-wq="${esc(q.id)}" aria-label="${esc(s.name)}, ${DN[c.j]}, ${esc(q.name)}: ${tx}">${tx}</button>${qi===c.cats.length-1&&flags?`<span class="wgfl">${flags}</span>`:""}</td>`}).join("")}).join("")}
      ${(()=>{let F=0,T=0,X=0,XN=0,fd=null,td=null,t2=false;for(const c of cols){const m=days[c.k]?.m?.[s.id];if(!m)continue;if(m.x===1)X++;else if(m.x===-1)XN++;if(m.f){F+=m.f;fd=fd||c.k}if(m.t){T+=m.t;td=td||c.k;if(tcDay()>0&&m.t>=tcDay())t2=true}}
        const sp=(tcWeek()>0&&T>=tcWeek())||t2,nr=!sp&&tcWeek()>0&&T>0&&tcWeek()-T===1;
        const xl=X||XN?[X?"+"+X:"",XN?"−"+XN:""].filter(Boolean).join(" "):"+";
        return`<td class="wsum"><button class="wsb ex ${X||XN?"":"z"}" data-wpick="x" title="Marcar extras por día" aria-label="Extras de ${esc(s.name)} esta semana: ${X}${XN?", restan "+XN:""}. Marcar">${xl}</button></td><td class="wsum"><button class="wsb ${F?"":"z"}" data-wpick="f" title="Marcar faltas de respeto por día" aria-label="Faltas de respeto de ${esc(s.name)} esta semana: ${F}. Marcar">${F||"+"}</button></td><td class="wsum"><button class="wsb ${T?"":"z"} ${sp?"sp":nr?"nr":""}" data-wpick="t" title="${sp?esc(tcPen())+" · ":nr?"A 1 amarilla del castigo · ":""}Marcar amarillas por día" aria-label="Amarillas de ${esc(s.name)} esta semana: ${T}. Marcar">${T||"+"}${sp?`<small>${esc(tcLow())}</small>`:""}</button></td>`})()}
      <td class="pts">${r.tot}</td>${cfg.weekObj?`<td><span class="obj">${r.ok?`<span class="ic">💻</span>`:""}<span class="bar2"><i style="width:${pc}%;${r.ok?"background:#16a34a":""}"></i></span><small>${r.present?(r.ok?"¡Conseguido!":`${r.target-r.tot} para ${r.target}`):"sin días"}${r.present&&r.present<5?` (${r.present} d.)`:""}</small></span></td>`:""}</tr>`}).join("");
  $("rows").innerHTML=`<table class="wgrid"><thead>${h1}${h2}</thead><tbody>${body}</tbody></table>`;
}
let WKOPEN=false;
$("wkTog").onclick=()=>{WKOPEN=!WKOPEN;renderWeek()};
function renderWeek(hideTable){
  const tg=$("wkTog");tg.hidden=!!hideTable||!cfg.weekObj;tg.setAttribute("aria-expanded",String(WKOPEN));
  if(!cfg.weekObj){$("weekBox").innerHTML="";return}
  const mon=monday(date),W=weekInfo(mon),pm=parse(mon);pm.setDate(pm.getDate()-7);const P=weekInfo(iso(pm));
  const f=k=>{const d=parse(k);return`${d.getDate()}/${d.getMonth()+1}`},prize=esc(cfg.weekPrize||"premio");
  const prevOk=P.cls.length?P.rows.filter(r=>r.ok).map(r=>esc(r.s.name)):[];
  if(!hideTable&&!WKOPEN){$("weekBox").innerHTML=P.cls.length?`<div class="wkprize wkmini">💻 <b>Esta semana tienen ${prize}</b> (por la semana pasada): ${prevOk.length?prevOk.join(", "):"nadie llegó al objetivo"}</div>`:"";return}
  $("weekBox").innerHTML=`<div class="wk">
    <div class="wkhd"><b>${hideTable?"Chromebooks":`Recuento de la semana · del ${f(W.ds[0])} al ${f(W.ds[4])}`}</b>${hideTable?"":`<button class="btn" data-wk="-7" aria-label="Semana anterior">◀</button><button class="btn" data-wk="7" aria-label="Semana siguiente">▶</button>`}<span class="note" style="margin:0">Objetivo: ${cfg.weekObj} pts con la semana completa → ${prize} la semana siguiente. Si un alumno falta, o hay festivo o día sin clase, su objetivo se ajusta a los días que ha podido puntuar.${hideTable?"":" Toca un día para registrarlo."}</span></div>
    ${P.cls.length?`<div class="wkprize">💻 <b>Esta semana tienen ${prize}</b> (por la semana pasada): ${prevOk.length?prevOk.join(", "):"nadie llegó al objetivo"}</div>`:""}
    ${W.cls.length?`<p class="note">Si la semana acabara hoy, la semana que viene tendrían ${prize}: <b>${W.rows.filter(r=>r.ok).map(r=>esc(r.s.name)).join(", ")||"nadie todavía"}</b></p>`:""}
    ${hideTable?"":`<div class="scroll"><table class="wkt"><thead><tr><th class="hc-al">#</th><th class="nm hc-al">Alumno</th>${W.ds.map((k,j)=>`<th class="hc-di ${k===date?"sel":""}" data-goday="${k}" role="button" tabindex="0">${["Lun","Mar","Mié","Jue","Vie"][j]} ${f(k)}</th>`).join("")}<th class="hc-pt">Total</th><th class="hc-ob">Objetivo</th></tr></thead><tbody>
    ${W.rows.map(r=>{const pc=r.target?Math.max(0,Math.min(100,Math.round(r.tot/r.target*100))):0;
      return`<tr><td>${r.i+1}</td><td class="nm">${esc(r.s.name)}</td>${r.per.map(c=>`<td class="${c.k===date?"sel":""}" data-goday="${c.k}">${c.na!==undefined?`<span class="wkna">${c.na?esc(c.na):"·"}</span>`:c.ab?`<span class="wkna">aus.</span>`:c.empty?`<span class="wkna">·</span>`:`<b class="${c.p<0?"neg":c.p>0?"pos":""}">${c.p>0?"+":""}${c.p}</b>`}</td>`).join("")}
      <td class="pts">${r.tot}</td><td><span class="obj">${r.ok?`<span class="ic">💻</span>`:""}<span class="bar2"><i style="width:${pc}%;${r.ok?"background:#16a34a":""}"></i></span><small>${r.present?(r.ok?"¡Conseguido!":`${r.target-r.tot} para ${r.target}`):"sin días"}${r.present&&r.present<5?` (${r.present} d.)`:""}</small></span></td></tr>`}).join("")}
    </tbody></table></div>`}
  </div>`;
}
function renderDay(){
  const d=parse(date), wd=d.getDay();
  $("date").value=date;
  const wkm=true;
  if(wkm&&(wd===0||wd===6)){const fx=parse(date);fx.setDate(fx.getDate()-(wd===6?1:2));date=iso(fx);return renderDay()}
  if(wkm){const mo=parse(monday(date)),fr=new Date(mo);fr.setDate(fr.getDate()+4);
    $("dayTitle").textContent=`${clase}º · Semana del ${mo.getDate()}${mo.getMonth()!==fr.getMonth()?" de "+MESES[mo.getMonth()]:""} al ${fr.getDate()} de ${MESES[fr.getMonth()]}`;
    {const M3=m=>MESES[m].slice(0,3);$("wkLbl").textContent=mo.getMonth()===fr.getMonth()?`${mo.getDate()} – ${fr.getDate()} ${M3(fr.getMonth())}`:`${mo.getDate()} ${M3(mo.getMonth())} – ${fr.getDate()} ${M3(fr.getMonth())}`}
    const ds=[0,1,2,3,4].map(i=>{const x=new Date(mo);x.setDate(x.getDate()+i);return iso(x)});
    $("dayPills").innerHTML=`<button data-pill="week" aria-pressed="${regView==="week"}">Toda la semana<small>tabla L–V</small></button>`+ds.map((k,i)=>{const x=parse(k),off=offOf(k),done=counts(k);return`<button data-pill="${k}" aria-pressed="${regView!=="week"&&k===date}" class="${done?"done":""} ${off?"offd":""}">${["Lunes","Martes","Miércoles","Jueves","Viernes"][i]}<small>${x.getDate()}/${x.getMonth()+1}${off?" · "+esc(off):done?" · ✓":""}</small></button>`}).join("")}
  else $("dayTitle").textContent=`${clase}º · ${cap(DIAS[wd])} ${d.getDate()} de ${MESES[d.getMonth()]}`;
  $("dayPills").hidden=!wkm;$("date").hidden=wkm;$("wkLbl").hidden=!wkm;
  $("prevDay").setAttribute("aria-label",wkm?"Semana anterior":"Día anterior");$("nextDay").setAttribute("aria-label",wkm?"Semana siguiente":"Día siguiente");
  const fixed=cfg.cats.filter(c=>c.day).map(c=>`${c.name} se puntúa ${DIASPL[c.day]}`);
  $("dayNote").textContent=(fixed.length?fixed.join(". ")+". ":"")+(days[date]?.off?"":counts(date)?"Día registrado.":"Este día aún no está registrado; se guarda al marcar algo.");
  const inWeek=wkm&&regView==="week";
  $("offOpen").parentElement.hidden=inWeek;$("offForm").hidden=$("offForm").hidden||inWeek;
  if(inWeek){$("dayNote").textContent=fixed.length?fixed.join(". ")+". Toca una casilla para cambiarla: vacío → Sí → No"+(cfg.cats.some(c=>c.just)?" → J":"")+" → vacío. «A» marca ausente ese día. Los extras, las faltas de respeto y las amarillas se marcan en las columnas del final: toca el número o el + y elige el día.":"";
    $("offBox").innerHTML="";$("rows").hidden=false;$("legend").hidden=false;$("sinPatio").hidden=true;$("casiPatio").hidden=true;renderWeek();renderWeekGrid();return}
  $("wkLeg").hidden=true;
  renderWeek();
  const m=days[date]?.m||{}, sp=[], np=[], off=offOf(date), isFest=!days[date]?.off&&!!festOf(date);
  $("offBox").innerHTML=off?`<div class="offday"><b>📅 ${isFest?"Festivo":"Día sin clase"}: ${esc(off)}</b><span>Este día no cuenta para nadie${isFest?"":" en "+clase+"º"}.</span>${isFest?`<span class="note" style="margin:0">Se cambia en Ajustes → Días festivos.</span>`:`<button class="btn" id="offUndo">Quitar: sí hubo clase</button>`}</div>`:"";
  $("offOpen").hidden=!!off;$("clearDay").hidden=!!off;if(off)$("offForm").hidden=true;$("rows").hidden=!!off;$("legend").hidden=!!off;
  if(off){$("sinPatio").hidden=true;$("casiPatio").hidden=true;if(isFest)return;$("offUndo").onclick=()=>{delete days[date];saveDay(date);render();toast("Día marcado otra vez como día con clase")};return}
  if(!students.length){$("rows").innerHTML=`<div class="empty">Añade los alumnos de ${clase}º en Ajustes.</div>`;$("sinPatio").hidden=true;$("casiPatio").hidden=true;return}
  const head=`<tr><th class="nm hc-al">Alumno</th><th class="hc-al">Asistencia</th>${cfg.cats.map((c,ci)=>{const off=!active(c,wd);return`<th class="${off?"off":""} hc${ci%5}">${esc(c.name)}<br><small>+${c.plus} / −${c.minus}</small>${off?`<small style="display:block">${c.day?"solo "+DIASPL[c.day]:""}</small>`:`<button class="all" data-all="${esc(c.id)}">${allSi(date,[c])?"Quitar Sí":"Todos Sí"}</button>`}</th>`}).join("")}<th class="hc-fa" title="Faltas de respeto">Faltas<br>de<br>respeto<br><small>−${cfg.falta} c/u</small></th><th class="hc-ex">Extra<br><small>+${cfg.extra??1}${cfg.extraNo?" / −"+cfg.extraNo:""} · máx. 1 al día</small></th><th class="hc-am" title="Tarjetas amarillas"><i class="yc" style="width:16px;height:22px;margin:0"></i></th><th class="hc-di dph">Puntos<br>del día</th></tr>`;
  const body=students.map((s,i)=>{const x=m[s.id]||{},f=x.f||0,t=x.t||0,p=dayPts(x),wc=weekCards(s.id,date);
    const why=tcDay()>0&&t>=tcDay()?t+" amarillas hoy":tcWeek()>0&&wc>=tcWeek()?wc+" amarillas esta semana":"";if(why)sp.push(`${s.name} (${why})`);
    const aw=isAway(s,date),ab=!!x.ab||aw,dis=ab?"disabled":"";const nr=!why&&!ab?tcNear(t,wc):"";if(nr)np.push(`${s.name} (${nr})`);
    return`<tr data-id="${esc(s.id)}" class="${why?"spr":""} ${ab?"abs":""}" style="--h:${(i*47)%360}"><td class="nm"><span class="ln">${i+1}</span>${esc(s.name)}${why?`<span class="susp"><i class="rc"></i>${esc(tcPen())}</span>`:nr?`<span class="near" title="Le falta 1 amarilla para el castigo">⚠ a 1</span>`:wc?`<span class="note" style="margin:0 0 0 6px;font-size:12px">${wc} TA sem.</span>`:""}</td><td>${aw?`<span class="awt" title="Se cambia en Ajustes">${esc(awayTxt(s))}</span>`:`<button class="absb" data-ab="1" aria-pressed="${ab}" aria-label="${esc(s.name)} ausente">Ausente</button>`}</td>${
      cfg.cats.map(c=>{const v=x[c.id]||0,off=!active(c,wd);const b=(val,cls,tx,lab)=>`<button class="${cls}" data-k="${esc(c.id)}" data-v="${val}" aria-pressed="${v===val}" ${off||ab?"disabled":""} aria-label="${esc(c.name)} de ${esc(s.name)}: ${lab}">${tx}</button>`;
        return`<td><span class="bt3">${b(1,"y","+"+c.plus,"sí")}${b(-1,"n","−"+c.minus,"no")}${c.just?b(2,"j","J","justificado"):""}</span></td>`}).join("")
    }<td><span class="cnt2 ${f?"on":""}"><button data-f="-1" ${dis} aria-label="Quitar falta">−</button><span>${f}</span><button data-f="1" ${dis} aria-label="Añadir falta de respeto">+</button></span>${f&&!ab?`<button class="nb ${x.fn?"on":""}" data-note="f" title="${x.fn?esc(x.fn):"Añadir nota"}" aria-label="Nota de la falta de ${esc(s.name)}">📝</button>`:""}</td>
    <td><span class="bt3"><button class="y" data-x="1" ${dis} aria-pressed="${x.x===1}" aria-label="Extra de ${esc(s.name)}: suma">+${cfg.extra??1}</button>${cfg.extraNo?`<button class="n" data-x="-1" ${dis} aria-pressed="${x.x===-1}" aria-label="Extra de ${esc(s.name)}: resta">−${cfg.extraNo}</button>`:""}</span></td>
    <td><span class="cnt2 yel ${t?"on":""}"><button data-t="-1" ${dis} aria-label="Quitar amarilla">−</button><span>${t}</span><button data-t="1" ${dis} aria-label="Sacar amarilla">+</button></span>${t&&!ab?`<button class="nb ${x.tn?"on":""}" data-note="t" title="${x.tn?esc(x.tn):"Añadir nota"}" aria-label="Nota de la amarilla de ${esc(s.name)}">📝</button>`:""}</td>
    <td class="dp ${p<0?"neg":""}">${ab?"–":(p>0?"+":"")+p}</td></tr>`}).join("");
  $("rows").innerHTML=`<table><thead>${head}</thead><tbody>${body}</tbody></table>`;
  $("sinPatio").hidden=!sp.length;$("sinPatio").innerHTML=sp.length?`<i class="rc"></i><b>${esc(tcPen())}:</b> ${sp.map(esc).join(", ")}`:"";
  $("casiPatio").hidden=!np.length;$("casiPatio").innerHTML=np.length?`<i class="yc"></i><b>A una amarilla del castigo:</b> ${np.map(esc).join(", ")}`:"";
}
function renderTrophies(){
  const keys=periodDays(period), rows=standings(keys).filter(r=>!r.away);
  const COLS=["var(--ucl)","var(--pitch)","#b8860b","#0e7490","#be185d"];
  const T=[...cfg.cats.map((c,i)=>({t:`Pichichi de ${c.name}`,s:`Más «Sí» en ${c.name.toLowerCase()}`,get:r=>r.y[c.id],c:COLS[i%COLS.length]})),
    {t:"Premio al Esfuerzo",s:"Más «Extra +1» recibidos",get:r=>r.x,c:"#0d9488"},
    {t:"Trofeo Juego Limpio",s:"Menos faltas de respeto y tarjetas",get:r=>r.f+r.t,c:"var(--uel)",low:1},
    {t:"Líder de la liga",s:"Más puntos en total",get:r=>r.pts,c:"#6d28d9"}];
  if(!rows.length||!keys.length){$("trophies").innerHTML=`<div class="empty" style="grid-column:1/-1">Los trofeos de ${clase}º aparecerán cuando haya días registrados.</div>`;return}
  $("trophies").innerHTML=T.map(t=>{
    const sorted=[...rows].sort((x,y)=>(t.low?t.get(x)-t.get(y):t.get(y)-t.get(x))||x.name.localeCompare(y.name,"es"));
    let list;
    if(t.low&&t.get(sorted[0])===0){const z=sorted.filter(r=>t.get(r)===0);list=`<li class="first"><span><span class="medal">1</span>${z.length===1?esc(z[0].name):z.length+" alumnos sin faltas ni tarjetas"}</span><b>0</b></li>`+(z.length>1?`<li><span style="color:var(--mut);font-size:14px;white-space:normal">${z.map(r=>esc(r.name)).join(", ")}</span></li>`:"")}
    else{const groups=[];for(const r of sorted){const v=t.get(r),g=groups.at(-1);if(g&&g.v===v)g.n.push(r.name);else groups.push({v,n:[r.name]})}
      let pos=1;list=groups.filter(g=>t.low||g.v>0).slice(0,3).map((g,gi)=>{const html=`<li class="${gi===0?"first":""}"><span style="white-space:normal"><span class="medal">${gi+1}</span>${g.n.length>1?`<small style="display:block;color:var(--mut);font-size:12px">${g.n.length} empatados</small>`:""}${g.n.map(esc).join(", ")}</span><b>${g.v}</b></li>`;pos+=g.n.length;return html}).join("")||`<li><span style="color:var(--mut)">Todavía nadie</span></li>`}
    return`<div class="card" style="--tc:${t.c}"><h3>${esc(t.t)}<small>${esc(t.s)}</small></h3><ol>${list}</ol></div>`}).join("");
}
function renderCats(){
  if(document.activeElement?.closest?.("#cats"))return;
  if(!draft)draft=structuredClone(cfg);
  $("cats").innerHTML=draft.cats.map((c,i)=>`<div class="cat" data-i="${i}">
    <input class="nm2" type="text" data-f="name" value="${esc(c.name)}" aria-label="Nombre de la categoría">
    <button class="rm" data-rm="${i}" aria-label="Quitar ${esc(c.name)}">✕</button>
    <label>Suma <input type="number" data-f="plus" value="${Number(c.plus)||0}"></label>
    <label>Resta <input type="number" data-f="minus" value="${Number(c.minus)||0}"></label>
    <label>Cuándo <select data-f="day">${["Todos los días","Lunes","Martes","Miércoles","Jueves","Viernes"].map((t,d)=>`<option value="${d}" ${Number(c.day)===d?"selected":""}>${t}</option>`).join("")}</select></label>
    <label><input type="checkbox" data-f="just" ${c.just?"checked":""} style="width:22px;height:22px"> Just.</label>
  </div>`).join("");
  if(document.activeElement!==$("p-f"))$("p-f").value=draft.falta;
  if(document.activeElement!==$("p-x"))$("p-x").value=draft.extra??1;if(document.activeElement!==$("n-x"))$("n-x").value=draft.extraNo||0;if(document.activeElement!==$("w-obj"))$("w-obj").value=draft.weekObj||"";if(document.activeElement!==$("w-prize"))$("w-prize").value=draft.weekPrize||"";if(document.activeElement!==$("t-day"))$("t-day").value=draft.tDay??2;if(document.activeElement!==$("t-wk"))$("t-wk").value=draft.tWeek??5;if(document.activeElement!==$("t-pen"))$("t-pen").value=draft.tPen||"";{const P={...PREM[clase],...(draft.prem||{})};for(const z of["ch","eu","co","mes"])if(document.activeElement!==$("z-"+z))$("z-"+z).value=P[z]??"";$("noPrem").setAttribute("aria-pressed",!!draft.noPrem);$("yesPrem").setAttribute("aria-pressed",!draft.noPrem);$("premF").hidden=!!draft.noPrem;$("noPremTxt").hidden=!draft.noPrem;}
  const o=Array.isArray(draft.obj)&&draft.obj.length===4?draft.obj:OBJ;for(let i=0;i<4;i++)if(document.activeElement!==$("o-"+i))$("o-"+i).value=Number(o[i])||"";$("clsName3").textContent=clase+"º";
}
function renderAj(){
  $("nStu").textContent=students.length;$("clsName").textContent=clase+"º";$("clsName2").textContent=clase+"º";
  renderCats();
  if(document.activeElement?.closest?.("#stuList"))return;
  const today=iso(new Date());
  $("stuList").innerHTML=students.map((s,i)=>{const on=s.away&&(!s.away.to||s.away.to>=today);
    return`<div class="st" data-id="${esc(s.id)}"><span class="ln">${i+1}</span><input class="nmin" type="text" value="${esc(s.name)}" aria-label="Nombre"><span class="mvg"><button class="mvb" data-mv="-1" ${i?"":"disabled"} aria-label="Subir a ${esc(s.name)}" title="Subir">▲</button><button class="mvb" data-mv="1" ${i<students.length-1?"":"disabled"} aria-label="Bajar a ${esc(s.name)}" title="Bajar">▼</button></span><button class="awb ${on?"on":""}" data-awe="1" aria-label="Fuera temporalmente: ${esc(s.name)}" title="Fuera temporalmente">✈</button><button class="del" aria-label="Eliminar ${esc(s.name)}">✕</button></div>
    ${on&&awayEdit!==s.id?`<div class="awinfo">${esc(awayTxt(s))} <button class="btn" data-back="${esc(s.id)}" style="min-height:32px">Ha vuelto</button></div>`:""}
    ${awayEdit===s.id?`<div class="awed" data-id="${esc(s.id)}"><b>Fuera temporalmente</b>
      <label>Motivo <input type="text" class="aw-why" value="${esc(s.away?.why||"De viaje")}"></label>
      <label>Desde <input type="date" class="aw-from" value="${s.away?.from||today}"></label>
      <label>Hasta <input type="date" class="aw-to" value="${s.away?.to||""}"> <small>(vacío si no lo sabes)</small></label>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" data-awsave="1">Guardar</button>${s.away?`<button class="btn dan" data-awdel="1">Quitar</button>`:""}<button class="btn" data-awcancel="1">Cancelar</button></div></div>`:""}`}).join("");
}
function render(){
  const t=`Liga de ${clase}º`;$("title").textContent=t;document.title=t;document.querySelector("header").dataset.c=clase;
  $("sample").hidden=!students.some(s=>s.id.startsWith("x"));
  {const r=tcRuleTxt(),pen=esc(tcPen()),low=esc(tcLow());
   for(const e of document.querySelectorAll(".tcRule"))e.textContent=r?`${r}: ${tcLow()}`:"Sin límite de amarillas";
   for(const e of document.querySelectorAll(".tcLeg"))e.textContent=r?`${tcLow()} (${r})`:tcLow();
   for(const e of document.querySelectorAll(".tcShort"))e.innerHTML=r?`${esc(r.replace(" amarillas","").replace(" amarilla",""))} = <i class="rc"></i> ${low}`:`sin límite`;}
  for(const b of document.querySelectorAll(".cls button"))b.setAttribute("aria-pressed",b.dataset.c===clase);
  fillPeriods();
  for(const v of["mes","tabla","reg","tro","evo","aj"]){$("v-"+v).hidden=v!==tab;$("t-"+v).setAttribute("aria-selected",v===tab)}
  $("v-pan").hidden=tab!=="pan";document.body.classList.toggle("pan",tab==="pan");
  $("v-zones").hidden=!(tab==="mes"||tab==="tabla"||tab==="pan");
  {const P=premOf(),it=[["ucl","Champions",P.ch],["uel","Europa",P.eu],["uecl","Conference",P.co]].filter(x=>x[2]);
    $("lgPrem").hidden=!(it.length||P.mes);
    $("lgPrem").innerHTML=`<b>Premios</b>`+it.map(([v,n,p])=>`<span class="zn" style="--c:var(--${v})">${n}: ${esc(p)}</span>`).join("")+(P.mes?`<span>🏆 Objetivo del mes: ${esc(P.mes)}</span>`:"")+(it.length?`<span class="note" style="margin:0">Las zonas se premian al acabar cada trimestre; el del mes, cuando el mes ya ha terminado.</span>`:"");}
  if(tab==="pan"){renderPan();return}
  if(tab==="mes"){renderLevels();$("tableM").innerHTML=tableHTML(periodDays(month),$("leaderM"),"Clasificación de "+monthName(month))}
  else if(tab==="tabla")$("tableWrap").innerHTML=tableHTML(periodDays(genPer),$("leader"),genPer==="all"?"Clasificación general":"Clasificación del "+perLabel(genPer),true);
  else if(tab==="evo")renderEvo();
  else if(tab==="reg")renderDay();else if(tab==="tro"){renderTrophies();renderPalmares()}else renderAj();
}

/* ---------- pantalla de clase ---------- */
let pv="all",iniOn=false;
function dn(n){if(tab!=="pan"||!iniOn)return n;const w=String(n).trim().split(/\s+/);return w.length>1?w.map(x=>x[0]).join("").toUpperCase():w[0].slice(0,2).toUpperCase()+"."}
function renderPan(){
  const cur=iso(new Date()).slice(0,7);
  $("panTitle").textContent=`Liga de ${clase}º · ${pv==="all"?"Clasificación general":monthName(cur)}`;
  for(const b of document.querySelectorAll("[data-pv]"))b.setAttribute("aria-pressed",b.dataset.pv===pv);
  $("panIni").setAttribute("aria-pressed",iniOn);
  const h=document.createElement("h2"),keys=periodDays(pv==="all"?"all":cur);
  $("tableP").innerHTML=tableHTML(keys,h,"",pv==="all");
  $("lvlsP").innerHTML=pv==="all"?"":levelsHTML(cur);
  const rows=standings(keys).filter(r=>!r.away),groups=[];
  if(keys.length)for(const r of rows){const g=groups.at(-1);if(g&&g.v===r.pts)g.n.push(r.name);else if(groups.length<3)groups.push({v:r.pts,n:[r.name]});else break}
  $("olymp").innerHTML=groups.length?[1,0,2].map(i=>{const g=groups[i];if(!g)return"<div></div>";return`<div class="oc o${i+1}">${i===0?'<div class="crown">🏆</div>':""}<div class="who2" ${g.n.length>3?'style="font-size:17px"':""}>${g.n.length>3?`<small style="display:block;font:600 13px Barlow;color:var(--mut)">${g.n.length} empatados</small>`:""}${g.n.map(n=>esc(dn(n))).join(", ")}</div><div class="pp">${g.v} pts</div><div class="stp"><span class="md">${["🥇","🥈","🥉"][i]}</span><span class="nn">${i+1}º</span></div></div>`}).join(""):"";
}
$("openPan").onclick=()=>{tab="pan";render();snap()};
$("panExit").onclick=()=>{try{document.fullscreenElement&&document.exitFullscreen()}catch{}tab="tabla";render();snap()};
$("panFull").onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()?.catch?.(()=>toast("Este navegador no deja poner pantalla completa aquí"))}catch{toast("Este navegador no deja poner pantalla completa aquí")}};
for(const b of document.querySelectorAll("[data-pv]"))b.onclick=()=>{pv=b.dataset.pv;render()};
$("panIni").onclick=()=>{iniOn=!iniOn;render()};
function toast(t){$("toast").textContent=t;$("toast").classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>$("toast").classList.remove("on"),2500)}

/* ---------- ficha de alumno ---------- */
function openFicha(id){
  const s=students.find(x=>x.id===id);if(!s)return;
  const mk=periodDays(month),r=standings(mk).find(x=>x.id===id),all=standings(periodDays("all")).find(x=>x.id===id);
  const fmt=k=>{const d=parse(k);return`${cap(DIAS[d.getDay()]).slice(0,3)} ${d.getDate()}/${d.getMonth()+1}`};
  const det=[];
  for(const c of cfg.cats){const no=mk.filter(k=>days[k]?.m?.[id]?.[c.id]===-1).map(fmt),j=mk.filter(k=>days[k]?.m?.[id]?.[c.id]===2).map(fmt);
    if(no.length)det.push(`<li><b>${esc(c.name)} – No (${no.length}):</b> ${no.join(", ")}</li>`);if(j.length)det.push(`<li><b>${esc(c.name)} – Justificado (${j.length}):</b> ${j.join(", ")}</li>`)}
  const fd=mk.filter(k=>days[k]?.m?.[id]?.f).map(k=>`${fmt(k)}${days[k].m[id].f>1?" ×"+days[k].m[id].f:""}${days[k].m[id].fn?` <i>(${esc(days[k].m[id].fn)})</i>`:""}`);if(fd.length)det.push(`<li><b>Faltas de respeto:</b> ${fd.join(", ")}</li>`);
  const td=mk.filter(k=>days[k]?.m?.[id]?.t).map(k=>`${fmt(k)}${days[k].m[id].t>1?" ×"+days[k].m[id].t:""}${days[k].m[id].tn?` <i>(${esc(days[k].m[id].tn)})</i>`:""}`);if(td.length)det.push(`<li><b>Amarillas:</b> ${td.join(", ")}</li>`);
  const xd=mk.filter(k=>days[k]?.m?.[id]?.x).map(fmt);if(xd.length)det.push(`<li><b>Extras:</b> ${xd.join(", ")}</li>`);
  const pos=standings(mk).findIndex(x=>x.id===id)+1,l=level(r.pts,monthFactor(s,month));
  $("fT").textContent=s.name;
  $("fBody").innerHTML=`<p class="note" style="margin:0">${cap(monthName(month))} · ${clase}º · puesto ${pos} de ${students.length}</p>
  <div class="fgrid">
    <div class="fbox"><b>${r.pts}</b><span>puntos del mes</span></div>
    ${mOn()?`<div class="fbox"><b>${LV[l].ic}</b><span>${LV[l].name}</span></div>`:""}
    <div class="fbox"><b>${all.pts}</b><span>puntos temporada</span></div>
    ${cfg.cats.map(c=>`<div class="fbox"><b>${r.y[c.id]}<small style="font-size:15px;color:var(--rel)"> ${r.n[c.id]?"−"+r.n[c.id]:""}</small></b><span>${esc(c.name)} (Sí / No)</span></div>`).join("")}
    <div class="fbox"><b>${r.f}</b><span>faltas de respeto</span></div>
    <div class="fbox"><b>${r.t}</b><span>amarillas${r.s?` · ${r.s} ${esc(tcLow())}`:""}</span></div>
    <div class="fbox"><b>${r.x}</b><span>extras</span></div>
    <div class="fbox"><b>${r.ab||0}</b><span>días ausente</span></div>
  </div>
  ${det.length?`<h4 style="margin:10px 0 0">Detalle del mes</h4><ul class="flist">${det.join("")}</ul>`:`<p class="note">Ningún No, falta ni amarilla este mes.</p>`}`;
  $("fBody").insertAdjacentHTML("beforeend",`<button class="btn pri" id="fEvo" style="margin-top:12px">Ver su evolución</button>`);
  $("fEvo").onclick=()=>{evoStu=id;evoPer=curTri();tab="evo";$("ficha").classList.remove("open");render();snap()};
  $("ficha").classList.add("open");$("fClose").focus();
}
$("fClose").onclick=()=>$("ficha").classList.remove("open");
$("ficha").onclick=e=>{if(e.target.id==="ficha")$("ficha").classList.remove("open")};
for(const id of["tableWrap","tableM"])$(id).addEventListener("click",e=>{const td=e.target.closest("[data-stu]");if(td)openFicha(td.dataset.stu)});

/* ---------- trimestres (ajustes) ---------- */
function triDraw(){if(document.activeElement?.closest?.("#triList"))return;
  $("triList").innerHTML=`<div class="tri hd" style="font-size:13px;color:var(--mut)"><span>Empieza</span><span>Acaba</span></div>`+tri.map((t,i)=>`<div class="tri"><b>${TRN[i]}</b><input type="date" data-ti="${i}" data-tk="ini" value="${t.ini}" aria-label="${TRN[i]}: empieza"><input type="date" data-ti="${i}" data-tk="fin" value="${t.fin}" aria-label="${TRN[i]}: acaba"></div>`).join("")}
triDraw();
$("saveTri").onclick=async()=>{const nt=tri.map(t=>({...t}));for(const el of $("triList").querySelectorAll("input"))nt[+el.dataset.ti][el.dataset.tk]=el.value;
  for(const t of nt)if(!t.ini||!t.fin||t.fin<t.ini){$("triMsg").textContent="Revisa las fechas: cada trimestre tiene que acabar después de empezar.";return}
  tri=nt;document.activeElement.blur();render();$("triMsg").textContent="Trimestres guardados.";
  if(db)try{await db.doc("ajustes/general").set({tri,fest})}catch{$("triMsg").textContent="No se han podido guardar."}};
function festDraw(){const f=d=>{const x=parse(d);return`${x.getDate()}/${x.getMonth()+1}/${x.getFullYear()}`};
  $("festList").innerHTML=fest.length?[...fest].sort((a,b)=>a.from.localeCompare(b.from)).map(x=>`<div class="fi"><span><b>${esc(x.why||"Festivo")}</b> · ${f(x.from)}${x.to&&x.to!==x.from?" – "+f(x.to):""}</span><button data-fdel="${x.from}|${x.to}" aria-label="Quitar ${esc(x.why||"festivo")}">✕</button></div>`).join(""):`<p class="note" style="margin:0">Todavía no hay festivos.</p>`}
festDraw();
async function saveFest(){render();festDraw();if(db)try{await db.doc("ajustes/general").set({tri,fest})}catch{toast("No se han podido guardar los festivos")}}
$("fAdd").onclick=()=>{const from=$("fFrom").value,to=$("fTo").value,why=$("fWhy").value.trim()||"Festivo";if(!from){toast("Elige la fecha");return}if(to&&to<from){toast("La fecha «hasta» es anterior");return}
  fest.push({from,to:to&&to!==from?to:"",why});$("fFrom").value="";$("fTo").value="";$("fWhy").value="";toast("Festivo añadido");saveFest()};
$("festList").addEventListener("click",e=>{const b=e.target.closest("[data-fdel]");if(!b)return;const[f,t]=b.dataset.fdel.split("|");fest=fest.filter(x=>!(x.from===f&&x.to===t));saveFest()});

/* ---------- evolución ---------- */
const pct=(a,b)=>b?Math.round(a/b*100):null;
const pcol=p=>p==null?"var(--soft)":`hsl(${Math.round(p*1.2)} 70% ${p>=50?42:48}%)`;
const pbg=p=>p==null?"transparent":`light-dark(hsl(${Math.round(p*1.2)} 75% 92%),hsl(${Math.round(p*1.2)} 40% 18%))`;
function evoStats(id,keys){const r={ab:0,days:0,pos:0,zero:0,neg:0,pts:0,f:0,t:0,x:0,c:{}};
  for(const c of cfg.cats)r.c[c.id]={y:0,n:0,j:0};
  const st=stuById(id);for(const k of keys){const m=days[k]?.m?.[id]||{};if(m.ab||isAway(st,k)){r.ab++;continue}if(!Object.values(m).some(Boolean))continue;r.days++;const p=dayPts(m);r.pts+=p;if(p>0)r.pos++;else if(p<0)r.neg++;else r.zero++;r.f+=m.f||0;r.t+=m.t||0;r.x+=m.x===1?1:0;
    for(const c of cfg.cats){const v=m[c.id];if(v===1)r.c[c.id].y++;else if(v===-1)r.c[c.id].n++;else if(v===2)r.c[c.id].j++}}
  for(const c of cfg.cats){const q=r.c[c.id];q.p=pct(q.y,q.y+q.n)}
  r.ppos=pct(r.pos,r.days);r.avg=r.days?Math.round(r.pts/r.days*10)/10:0;
  const h=Math.floor(keys.length/2);if(h>=2){const a=keys.slice(0,h),b=keys.slice(h),m=(ks)=>ks.reduce((s,k)=>s+dayPts(days[k]?.m?.[id]||{}),0)/ks.length;const d=m(b)-m(a);r.trend=d>.3?"up":d<-.3?"dn":"eq"}
  return r}
function classAvg(keys){const all=students.map(s=>evoStats(s.id,keys)),o={c:{}};
  for(const c of cfg.cats){const v=all.map(r=>r.c[c.id].p).filter(x=>x!=null);o.c[c.id]=v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null}
  const v=all.map(r=>r.ppos).filter(x=>x!=null);o.ppos=v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null;
  o.avg=all.length?Math.round(all.reduce((a,r)=>a+r.avg,0)/all.length*10)/10:0;return o}
function weeksOf(keys){const w=[];for(const k of keys){const m=monday(k);if(!w.length||w.at(-1).m!==m)w.push({m,ks:[]});w.at(-1).ks.push(k)}return w}
function lineSVG(series,labels,opt={}){
  const W=640,H=220,L=36,R=12,T=14,B=30,all=series.flatMap(s=>s.v.filter(x=>x!=null));
  let lo=opt.min??Math.min(0,...all),hi=opt.max??Math.max(1,...all);if(hi===lo)hi=lo+1;
  const n=labels.length,X=i=>L+(n<=1?(W-L-R)/2:i*(W-L-R)/(n-1)),Y=v=>opt.invert?T+(v-lo)/(hi-lo)*(H-T-B):H-B-(v-lo)/(hi-lo)*(H-T-B);
  let ticks=[];const step=Math.max(1,Math.ceil((hi-lo)/4));for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step)ticks.push(v);if(opt.invert)ticks=[...new Set([lo,...ticks.filter(v=>v>lo&&v<hi),hi])];
  let g=ticks.map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity="${v===0&&!opt.invert?.35:.12}"/><text x="${L-6}" y="${Y(v)+4}" font-size="11" text-anchor="end" fill="currentColor" opacity=".6">${opt.invert?v+"º":v}</text>`).join("");
  const every=Math.ceil(n/8);g+=labels.map((l,i)=>i%every?"":`<text x="${X(i)}" y="${H-10}" font-size="11" text-anchor="middle" fill="currentColor" opacity=".6">${esc(l)}</text>`).join("");
  for(const s of series){const pts=s.v.map((v,i)=>v==null?null:[X(i),Y(v)]).filter(Boolean);
    g+=`<polyline fill="none" stroke="${s.c}" stroke-width="${s.w||3}" ${s.d?'stroke-dasharray="6 5"':""} stroke-linejoin="round" stroke-linecap="round" points="${pts.map(p=>p.join(",")).join(" ")}"/>`;
    if(!s.d)g+=pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${s.c}"/>`).join("")}
  return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.aria||"Gráfica")}" style="color:var(--ink)">${g}</svg>`}
function renderEvo(){
  $("evoStu").innerHTML=`<option value="">Toda la clase</option>`+students.map((s,i)=>`<option value="${esc(s.id)}">${i+1}. ${esc(s.name)}</option>`).join("");
  if(evoStu&&!students.some(s=>s.id===evoStu))evoStu="";$("evoStu").value=evoStu;
  const keys=periodDays(evoPer);
  if(!students.length){$("evoBody").innerHTML=`<div class="empty">Añade alumnos en Ajustes.</div>`;$("evoTitle").textContent="Evolución";return}
  if(!keys.length){$("evoBody").innerHTML=`<div class="empty">No hay días registrados en ${perLabel(evoPer)}.</div>`;$("evoTitle").textContent="Evolución";return}
  const av=classAvg(keys);
  if(!evoStu){ /* toda la clase */
    $("evoTitle").textContent=`Evolución de ${clase}º`;
    const rows=students.map((s,i)=>({s,i,r:evoStats(s.id,keys)}));
    const cell=p=>`<td class="pc" style="background:${pbg(p)};color:${p==null?"var(--mut)":pcol(p)}">${p==null?"–":p+" %"}</td>`;
    $("evoBody").innerHTML=`<p class="note" style="margin:0 0 10px">${cap(perLabel(evoPer))} · ${keys.length} días registrados · el % cuenta los días con Sí sobre los días con Sí o No (los justificados no cuentan). Toca un alumno para ver su evolución.</p>
    <div class="scroll"><table class="evcls"><thead><tr><th class="hc-al">#</th><th class="nm hc-al">Alumno</th>${cfg.cats.map((c,ci)=>`<th class="hc${ci%5}">${esc(c.name)}</th>`).join("")}<th class="hc-di">Días en positivo</th><th class="hc-pt">Media pts/día</th><th class="hc-al">Ausente</th><th class="hc-fa">Faltas</th><th class="hc-am">Amarillas</th><th class="hc-ex">Extras</th><th class="hc-ob">Tendencia</th></tr></thead><tbody>
    <tr style="font-weight:700"><td></td><td class="nm">Media de la clase</td>${cfg.cats.map(c=>cell(av.c[c.id])).join("")}${cell(av.ppos)}<td>${av.avg}</td><td></td><td></td><td></td><td></td><td></td></tr>
    ${rows.map(({s,i,r})=>`<tr data-evo="${esc(s.id)}"><td>${i+1}</td><td class="nm">${esc(s.name)}</td>${cfg.cats.map(c=>cell(r.c[c.id].p)).join("")}${cell(r.ppos)}<td>${r.avg}</td><td>${r.ab||""}</td><td class="${r.f?"neg":""}">${r.f}</td><td>${r.t}</td><td>${r.x}</td><td class="trend ${r.trend||"eq"}">${r.trend==="up"?"▲ mejora":r.trend==="dn"?"▼ empeora":r.trend?"= estable":"–"}</td></tr>`).join("")}
    </tbody></table></div>
    <div style="margin:12px 0 28px"><button class="btn" data-copy="evo">Copiar clasificación del periodo para Excel</button></div>`;
    return}
  /* un alumno */
  const s=students.find(x=>x.id===evoStu),r=evoStats(evoStu,keys),idx=students.indexOf(s);
  $("evoTitle").textContent=`Evolución de ${s.name}`;
  const card=(t,p,avg,sub)=>`<div class="ev"><h4>${t}</h4><div class="big" style="color:${pcol(p)}">${p==null?"–":p+" %"}</div><div class="pbar"><i style="width:${p||0}%;background:${pcol(p)}"></i>${avg!=null?`<b style="left:calc(${avg}% - 1px)" title="Media de la clase"></b>`:""}</div><div class="sub">${sub}${avg!=null?` · media clase ${avg} %`:""}</div></div>`;
  const ws=weeksOf(keys),wl=ws.map(w=>{const d=parse(w.m);return`${d.getDate()}/${d.getMonth()+1}`});
  const mine=ws.map(w=>w.ks.reduce((a,k)=>a+dayPts(days[k]?.m?.[evoStu]||{}),0));
  const cls=ws.map(w=>Math.round(students.reduce((a,st)=>a+w.ks.reduce((b,k)=>b+dayPts(days[k]?.m?.[st.id]||{}),0),0)/students.length*10)/10);
  const rank=ws.map((w,i)=>{const upto=ws.slice(0,i+1).flatMap(x=>x.ks);return standings(upto).findIndex(x=>x.id===evoStu)+1});
  const mk=[...new Set(keys.map(k=>k.slice(0,7)))];
  const triRows=tri.map((t,i)=>({p:"T"+(i+1),k:periodDays("T"+(i+1))})).filter(x=>x.k.length);
  const tot=r.pos+r.zero+r.neg||1;
  $("evoBody").innerHTML=`<p class="note" style="margin:0 0 10px">${cap(perLabel(evoPer))} · ${r.days} días registrados · <button class="btn" id="evoPrev" style="min-height:34px">◀ Anterior</button> <button class="btn" id="evoNext" style="min-height:34px">Siguiente ▶</button> <button class="btn" id="evoAll" style="min-height:34px">Toda la clase</button></p>
  <div class="evgrid">
    ${cfg.cats.map(c=>{const q=r.c[c.id];return card(esc(c.name),q.p,av.c[c.id],`Sí ${q.y} · No ${q.n}${q.j?" · J "+q.j:""}`)}).join("")}
    ${card("Días en positivo",r.ppos,av.ppos,`${r.pos} de ${r.days} días`)}
    <div class="ev"><h4>Media de puntos al día</h4><div class="big">${r.avg}</div><div class="sub">media clase ${av.avg} · total ${r.pts} pts${r.ab?` · ${r.ab} día${r.ab>1?"s":""} ausente`:""}</div></div>
    <div class="ev"><h4>Faltas · Amarillas · Extras</h4><div class="big"><span class="neg">${r.f}</span> · <span style="color:#ca8a04">${r.t}</span> · <span style="color:#16a34a">${r.x}</span></div><div class="sub">${r.trend==="up"?"▲ Va mejorando":r.trend==="dn"?"▼ Ha ido a peor":r.trend?"= Se mantiene estable":"Pocos días para ver tendencia"}</div></div>
  </div>
  <div class="ev" style="margin-bottom:16px"><h4>Cómo le han ido los días</h4>
    <div class="stack"><span style="width:${r.pos/tot*100}%;background:#16a34a">${r.pos?Math.round(r.pos/tot*100)+" %":""}</span><span style="width:${r.zero/tot*100}%;background:#9aa5a0">${r.zero?Math.round(r.zero/tot*100)+" %":""}</span><span style="width:${r.neg/tot*100}%;background:#dc2626">${r.neg?Math.round(r.neg/tot*100)+" %":""}</span></div>
    <div class="sub" style="font-size:13px;color:var(--mut);margin-top:6px">Verde: en positivo (${r.pos}) · gris: en 0 (${r.zero}) · rojo: en negativo (${r.neg})</div></div>
  <div class="chart"><h4>Puntos por semana</h4><div class="lgd"><span><i style="background:var(--pitch)"></i>${esc(s.name)}</span><span><i style="background:#94a3b8"></i>media de la clase</span></div>
    ${lineSVG([{v:cls,c:"#94a3b8",d:1,w:2},{v:mine,c:"#0f5a3a"}],wl,{aria:"Puntos por semana"})}</div>
  <div class="chart"><h4>Puesto en la clasificación</h4><div class="lgd"><span>Puesto acumulado al final de cada semana (arriba = mejor)</span></div>
    ${lineSVG([{v:rank,c:"#2563eb"}],wl,{invert:1,min:1,max:Math.max(students.length,2),aria:"Puesto por semana"})}</div>
  <div class="ev" style="margin-bottom:16px"><h4>Mes a mes</h4><div class="scroll"><table><thead><tr><th class="hc-al">Mes</th><th class="hc-pt">Puntos</th><th class="hc-ob">Nivel</th>${cfg.cats.map((c,ci)=>`<th class="hc${ci%5}">${esc(c.name)}</th>`).join("")}<th class="hc-fa">Faltas</th><th class="hc-am">Amarillas</th><th class="hc-ex">Extras</th></tr></thead><tbody>
    ${mk.map(m=>{const q=evoStats(evoStu,periodDays(m).filter(k=>keys.includes(k)));const l=level(q.pts,monthFactor(s,m));return`<tr><td style="text-transform:capitalize">${monthName(m)}</td><td class="pts">${q.pts}</td><td>${mOn()?LV[l].ic:"–"}</td>${cfg.cats.map(c=>`<td>${q.c[c.id].p==null?"–":q.c[c.id].p+" %"}</td>`).join("")}<td>${q.f}</td><td>${q.t}</td><td>${q.x}</td></tr>`}).join("")}
  </tbody></table></div></div>
  ${triRows.length?`<div class="ev" style="margin-bottom:28px"><h4>Por trimestres</h4><div class="scroll"><table><thead><tr><th class="hc-al">Trimestre</th><th class="hc-pt">Puntos</th>${cfg.cats.map((c,ci)=>`<th class="hc${ci%5}">${esc(c.name)}</th>`).join("")}<th class="hc-di">Días en positivo</th><th class="hc-fa">Faltas</th><th class="hc-am">Amarillas</th></tr></thead><tbody>
    ${triRows.map(x=>{const q=evoStats(evoStu,x.k);return`<tr><td>${TRN[+x.p[1]-1]}</td><td class="pts">${q.pts}</td>${cfg.cats.map(c=>`<td style="color:${pcol(q.c[c.id].p)};font-weight:700">${q.c[c.id].p==null?"–":q.c[c.id].p+" %"}</td>`).join("")}<td>${q.ppos==null?"–":q.ppos+" %"}</td><td>${q.f}</td><td>${q.t}</td></tr>`}).join("")}
  </tbody></table></div></div>`:""}`;
  $("evoPrev").onclick=()=>{evoStu=students[(idx-1+students.length)%students.length].id;render();snap()};
  $("evoNext").onclick=()=>{evoStu=students[(idx+1)%students.length].id;render();snap()};
  $("evoAll").onclick=()=>{evoStu="";render();snap()};
}
$("evoStu").onchange=e=>{evoStu=e.target.value;render();snap()};
$("evoPer").onchange=e=>{evoPer=e.target.value;render();snap()};
$("genPer").onchange=e=>{genPer=e.target.value;render();snap()};
$("evoBody").addEventListener("click",e=>{const tr=e.target.closest("tr[data-evo]");if(tr){evoStu=tr.dataset.evo;render();snap();scrollTo({top:0})}});

/* ---------- palmarés ---------- */
function renderPalmares(){
  const cur=iso(new Date()).slice(0,7);
  const ms=[...new Set(Object.keys(days).map(k=>k.slice(0,7)))].filter(m=>m<cur).sort().reverse();
  if(!ms.length&&!tri.some(t=>t.fin<iso(new Date()))||!students.length){$("palmares").innerHTML=`<div class="empty">Cuando termine el primer mes, aquí quedarán guardados sus campeones.</div>`;return}
  const win=(rows,get,low)=>{if(!rows.length)return"—";const v=low?Math.min(...rows.map(get)):Math.max(...rows.map(get));if(!low&&v<=0)return"—";return rows.filter(r=>get(r)===v).map(r=>esc(r.name)).join(", ")+` (${v})`};
  const today=iso(new Date()),tdone=tri.map((t,i)=>({p:"T"+(i+1),t})).filter(x=>x.t.fin<today&&periodDays(x.p).length).map(x=>x.p).reverse();
  $("palmares").innerHTML=`<div class="palm">${[...tdone,...ms].map(m=>{const rows=standings(periodDays(m)).filter(r=>!r.away);
    return`<div class="pm"><h3 ${/^T/.test(m)?'style="background:#b8860b"':""}>${/^T/.test(m)?"🏆 "+TRN[+m[1]-1]:monthName(m)}</h3><ul>
      <li><span>Campeón</span><b>${win(rows,r=>r.pts)}</b></li>
      ${cfg.cats.map(c=>`<li><span>Pichichi de ${esc(c.name)}</span><b>${win(rows,r=>r.y[c.id])}</b></li>`).join("")}
      <li><span>Premio al Esfuerzo</span><b>${win(rows,r=>r.x)}</b></li>
      <li><span>Juego Limpio</span><b>${(()=>{const z=rows.filter(r=>r.f+r.t===0);return z.length>3?z.length+" alumnos sin faltas ni tarjetas":win(rows,r=>r.f+r.t,true)})()}</b></li>
    </ul></div>`}).join("")}</div>`;
}

/* ---------- copiar para Excel ---------- */
document.addEventListener("click",async e=>{const b=e.target.closest("[data-copy]");if(!b)return;
  const keys=periodDays(b.dataset.copy==="gen"?genPer:b.dataset.copy==="evo"?evoPer:month),rows=standings(keys);
  const head=["Puesto","Alumno","Días",...cfg.cats.flatMap(c=>[c.name+" Sí",c.name+" No"]),"Faltas de respeto","Extras","Amarillas",tcPen(),"Días ausente","Puntos"].map(x=>tr(x));
  const lines=[head.join("\t"),...rows.map((r,i)=>[i+1,r.name,r.pj,...cfg.cats.flatMap(c=>[r.y[c.id],r.n[c.id]]),r.f,r.x,r.t,r.s,r.ab||0,r.pts].join("\t"))];
  try{await navigator.clipboard.writeText(lines.join("\n"));toast("Copiado. Abre Excel y pega con Ctrl+V")}catch{toast("No se ha podido copiar en este navegador")}});

/* ---------- sonido ---------- */
let soundOn=true;try{soundOn=localStorage.getItem("liga-sonido")!=="0"}catch{}
/* Los sonidos se generan como archivos de audio (WAV) y se reproducen con <audio>:
   así suenan también en móviles, incluido el iPhone con el interruptor de silencio. */
const SR=22050,SND={};
function wav(f){const n=f.length,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  w(0,"RIFF");v.setUint32(4,36+n*2,true);w(8,"WAVE");w(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,f[i]))*32767,true);return URL.createObjectURL(new Blob([b],{type:"audio/wav"}))}
function synth(kind){
  const len={yes:.24,no:.26,card:.4,red:1.4,off:.07}[kind],f=new Float32Array(Math.ceil(SR*len));
  const add=(at,dur,fn)=>{const s0=Math.floor(at*SR),n=Math.floor(dur*SR);let ph=0;for(let i=0;i<n&&s0+i<f.length;i++){const t=i/SR,r=fn(t,dur);ph+=2*Math.PI*r.f/SR;f[s0+i]+=r.wave(ph)*r.a}};
  const sine=p=>Math.sin(p),tri=p=>2/Math.PI*Math.asin(Math.sin(p)),sq=p=>Math.sin(p)>0?.6:-.6;
  const dec=(t,d)=>Math.exp(-4*t/d),env=(t,d)=>Math.min(1,t/.01,(d-t)/.03);
  if(kind==="yes"){add(0,.1,(t,d)=>({f:660,a:.45*dec(t,d),wave:sine}));add(.08,.16,(t,d)=>({f:990,a:.45*dec(t,d),wave:sine}))}
  else if(kind==="no"){add(0,.26,(t,d)=>({f:330*Math.pow(200/330,t/d),a:.6*dec(t,d*1.5),wave:tri}))}
  else if(kind==="card"){add(0,.38,(t,d)=>({f:2300+160*Math.sin(2*Math.PI*38*t),a:.28*env(t,d),wave:sq}))}
  else if(kind==="red"){for(const[at,d]of[[0,.25],[.32,.25],[.64,.72]])add(at,d,(t,dd)=>({f:2300+160*Math.sin(2*Math.PI*38*t),a:.28*env(t,dd),wave:sq}))}
  else add(0,.06,(t,d)=>({f:500-100*t/d,a:.3*dec(t,d),wave:sine}));
  return wav(f)}
function sound(kind){if(!soundOn)return;try{
  if(!SND[kind])SND[kind]=synth(kind);
  const a=new Audio(SND[kind]);a.volume=1;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch{}}
function sndUI(){$("snd").setAttribute("aria-pressed",soundOn);$("snd").textContent="Sonido: "+(soundOn?"sí":"no")}
$("snd").onclick=()=>{soundOn=!soundOn;try{localStorage.setItem("liga-sonido",soundOn?"1":"0")}catch{}sndUI();sound("yes")};sndUI();

/* ---------- guardado ---------- */
const timers={},busy={};
const known=new Set(),pend={};
async function writeDay(k){
  if(!db){dirty.delete(k);delete pend[k];return}
  while(busy[k])await new Promise(r=>setTimeout(r,100));
  busy[k]=1;const ids=pend[k];delete pend[k];
  try{const d=days[k],ref=db.doc(base()+"/dias/"+k);
    if(d&&!d.off&&!hasMarks(d)){delete days[k];await ref.delete();known.delete(k)}
    else if(!d){await ref.delete();known.delete(k)}
    else if(ids&&ids!=="all"&&known.has(k)&&!d.off){const part={};for(const id of ids)part[id]=d.m[id]||{};await ref.update({m:part})}
    else{await ref.set({m:d.m,...(d.p?{p:1}:{}),...(d.off?{off:d.off}:{})});known.add(k)}}
  catch(e){status("No se pudo guardar el último cambio. Revisa la conexión.")}
  busy[k]=0;if(!pend[k])dirty.delete(k);
}
function saveDay(k,ids){dirty.add(k);if(!ids||pend[k]==="all")pend[k]="all";else{pend[k]=pend[k]||new Set();for(const i of[].concat(ids))pend[k].add(i)}
  clearTimeout(timers[k]);timers[k]=setTimeout(()=>{delete timers[k];writeDay(k)},500)}
async function flush(){const ks=Object.keys(timers);for(const k of ks){clearTimeout(timers[k]);delete timers[k]}await Promise.all(ks.map(writeDay))}
function mark(id,fn){
  if(!days[date])days[date]={m:{}};
  const m=days[date].m;m[id]={...(m[id]||{})};fn(m[id]);
  saveDay(date,id);render();
}
function status(t){$("status").textContent=t;$("status").hidden=!t}
function ask(t,d,yes){$("dlgT").textContent=t;$("dlgD").textContent=d;$("dlg").classList.add("open");$("dlgYes").onclick=()=>{$("dlg").classList.remove("open");yes()};$("dlgYes").focus()}
$("dlgNo").onclick=()=>$("dlg").classList.remove("open");

/* ---------- datos por clase ---------- */
let loadTimer=null;
function subscribe(){
  subs.forEach(u=>u());subs=[];students=[];days={};dirty.clear();cfg=structuredClone(DEFAULTS[clase]);draft=null;render();
  if(!db)return;
  status("Cargando "+clase+"º…");clearTimeout(loadTimer);
  loadTimer=setTimeout(()=>status("No se puede conectar todavía. Lo que veas puede no estar actualizado."),10000);
  const ok=s=>{if(!s.metadata.fromCache){clearTimeout(loadTimer);status("")}};
  const err=()=>{clearTimeout(loadTimer);status("Se ha perdido la conexión con los datos. Recarga la página más tarde.")};
  const c=clase;
  subs.push(db.collection(base()+"/alumnos").onSnapshot(s=>{if(c!==clase)return;students=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.order||0)-(b.order||0)||String(a.name).localeCompare(b.name,"es"));ok(s);render()},err));
  subs.push(db.collection(base()+"/dias").onSnapshot(s=>{if(c!==clase)return;const nd={};known.clear();for(const d of s.docs){known.add(d.id);const x=d.data();nd[d.id]={m:{...(x.m||{})},...(x.p?{p:1}:{}),...(x.off?{off:String(x.off)}:{})}}for(const k of dirty){if(days[k])nd[k]=days[k];else delete nd[k]}days=nd;ok(s);render()},err));
  subs.push(db.doc("ajustes/c"+c).onSnapshot(s=>{if(c!==clase)return;const x=s.exists?s.data():null;cfg=x&&Array.isArray(x.cats)?{cats:x.cats.map(q=>({...q})),falta:x.falta??2,v:x.v,obj:x.obj,extra:x.extra??1,extraNo:x.extraNo||0,weekObj:x.weekObj||0,weekPrize:x.weekPrize||"",prem:x.prem,noPrem:!!x.noPrem,...(x.tDay!=null?{tDay:x.tDay}:{}),...(x.tWeek!=null?{tWeek:x.tWeek}:{}),...(x.tPen?{tPen:x.tPen}:{})}:structuredClone(DEFAULTS[c]);if(!cfg.prem)cfg.prem={...PREM[c]};if(!(cfg.v>=17)){for(const z of["ch","eu","co","mes"])if(PREM_OLD.includes(cfg.prem[z]))cfg.prem[z]=PREM[c][z]}if(c==="4"&&!(cfg.v>=6)){const P={d:[10,10],e:[15,15],o:[5,5]};for(const q of cfg.cats)if(P[q.id])[q.plus,q.minus]=P[q.id];cfg.extra=5;cfg.extraNo=5}if(c==="4"&&!(cfg.v>=7)){if(!cfg.cats.some(q=>q.id==="a"))cfg.cats.unshift({...AG(1),plus:5,minus:5});if(!cfg.weekObj){cfg.weekObj=130}if(!cfg.obj)cfg.obj=[180,300,400,460]}if(c==="4"&&!(cfg.v>=8)&&cfg.weekObj===130)cfg.weekObj=115;if(c==="4"&&!(cfg.v>=9)&&JSON.stringify(cfg.obj)===JSON.stringify([200,350,450,520]))cfg.obj=[180,300,400,460];if(c==="4"&&!(cfg.v>=10)&&cfg.falta===3)cfg.falta=10;if(!(cfg.v>=18)&&MES_OLD.includes(cfg.prem.mes))cfg.prem.mes="";cfg.v=18;draft=null;render()},()=>{}));
}
async function switchClass(c){if(c===clase)return;await flush();clase=c;if(tab==="aj"){tab="reg";awayEdit=""}try{localStorage.setItem("liga-clase",c)}catch{}CLS_PICKED=true;savePrefs();subscribe();snap()}

/* ---------- eventos ---------- */
for(const b of document.querySelectorAll(".cls button"))b.onclick=()=>switchClass(b.dataset.c);
for(const v of["mes","tabla","reg","tro","evo","aj"])$("t-"+v).onclick=()=>{tab=v;draft=null;render();snap()};
$("month").onchange=e=>{month=e.target.value;render();snap()};
const shiftM=n=>{const[y,m]=month.split("-").map(Number);month=iso(new Date(y,m-1+n,1)).slice(0,7);render();snap()};
$("prevM").onclick=()=>shiftM(-1);$("nextM").onclick=()=>shiftM(1);
$("period2").onchange=e=>{period=e.target.value;render();snap()};
const shift=n=>{if(true){const d=parse(date);d.setDate(d.getDate()+7*n);date=iso(d);render();snap();return}const d=parse(date);do{d.setDate(d.getDate()+n)}while(d.getDay()===0||d.getDay()===6);date=iso(d);render();snap()};
$("dayPills").onclick=e=>{const b=e.target.closest("[data-pill]");if(!b)return;if(b.dataset.pill==="week")regView="week";else{regView="day";date=b.dataset.pill}render();snap()};
$("prevDay").onclick=()=>shift(-1);$("nextDay").onclick=()=>shift(1);
$("today").onclick=()=>{date=iso(new Date());render();snap()};
$("date").onchange=e=>{if(e.target.value){date=e.target.value;render();snap()}};
function markOn(k,id,fn){if(!days[k])days[k]={m:{}};const m=days[k].m;m[id]={...(m[id]||{})};fn(m[id]);saveDay(k,id);render()}
let pick=null;
function renderPick(){if(!pick)return;const s=stuById(pick.id);if(!s){closePick();return}
  const DN=["Lun","Mar","Mié","Jue","Vie"],ds=weekInfo(monday(date)).ds,F=pick.k==="f",X=pick.k==="x";
  $("wpkT").textContent=(X?"Extras":F?"Faltas de respeto":"Tarjetas amarillas")+" · "+s.name;
  $("wpkD").textContent=X?`Máximo uno al día. Suma ${cfg.extra??1}${cfg.extraNo?`; también puedes marcar que reste ${cfg.extraNo}`:""}.`:F?`Cada falta resta ${cfg.falta??0} puntos.`:(tcRuleTxt()?`${tcRuleTxt()}: ${tcLow()}.`:"");
  $("wpkL").innerHTML=ds.map((k,j)=>{const d=parse(k),lab=`${DN[j]} ${d.getDate()}/${d.getMonth()+1}`,off=offOf(k),m=days[k]?.m?.[s.id]||{};
    if(off)return`<div class="wpr"><b>${lab}</b><span class="na">${esc(off)}</span></div>`;
    if(m.ab||isAway(s,k))return`<div class="wpr"><b>${lab}</b><span class="na">ausente</span></div>`;
    if(X){const v=m.x||0;return`<div class="wpr"><b>${lab}</b><span class="bt3"><button class="y" data-px="${k}" data-pv="1" aria-pressed="${v===1}" aria-label="Extra suma el ${lab}">+${cfg.extra??1}</button>${cfg.extraNo?`<button class="n" data-px="${k}" data-pv="-1" aria-pressed="${v===-1}" aria-label="Extra resta el ${lab}">−${cfg.extraNo}</button>`:""}</span></div>`}
    const v=m[pick.k]||0;return`<div class="wpr"><b>${lab}</b><span class="cnt2 ${F?"":"yel"} ${v?"on":""}"><button data-pd="${k}" data-pn="-1" ${v?"":"disabled"} aria-label="Quitar una el ${lab}">−</button><span>${v}</span><button data-pd="${k}" data-pn="1" aria-label="Añadir una el ${lab}">+</button></span></div>${v?`<input type="text" class="pnote" data-pnd="${k}" value="${esc(m[pick.k+"n"]||"")}" placeholder="Qué ha pasado (opcional)" aria-label="Nota del ${lab}" maxlength="200">`:""}`}).join("");
}
function openPick(id,k,from){pick={id,k,from};renderPick();$("wpk").classList.add("open");$("wpkL").querySelector('[data-pn="1"]')?.focus()}
function closePick(){const f=pick?.from;pick=null;$("wpk").classList.remove("open");const id=f?.closest?.("tr")?.dataset.id;render();}
$("wpkOk").onclick=closePick;
$("wpk").addEventListener("click",e=>{if(e.target===$("wpk")){closePick();return}
  const xb=e.target.closest("[data-px]");if(xb&&pick){const k=xb.dataset.px,v=Number(xb.dataset.pv);let nv;markOn(k,pick.id,x=>{nv=x.x===v?0:v;x.x=nv});sound(nv===1?"yes":nv===-1?"no":"off");renderPick();$("wpkL").querySelector(`[data-px="${k}"][data-pv="${v}"]`)?.focus();return}
  const b=e.target.closest("[data-pd]");if(!b||!pick)return;const k=b.dataset.pd,n=Number(b.dataset.pn),id=pick.id,key=pick.k;
  if(key==="t"){const wb=weekCards(id,k);let before=0,after=0;markOn(k,id,x=>{before=x.t||0;x.t=Math.max(0,before+n);after=x.t;if(!x.t)delete x.tn});const wa=weekCards(id,k);if(after>before)sound((!tcHit(before,wb)&&tcHit(after,wa))?"red":"card");else sound("off")}
  else{markOn(k,id,x=>{x.f=Math.max(0,(x.f||0)+n);if(!x.f)delete x.fn});sound(n>0?"no":"off")}
  renderPick();$("wpkL").querySelector(`[data-pd="${k}"][data-pn="${n}"]:not(:disabled)`)?.focus()||$("wpkL").querySelector(`[data-pd="${k}"][data-pn="1"]`)?.focus()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&pick)closePick()});
$("wpk").addEventListener("change",e=>{const i=e.target.closest("[data-pnd]");if(!i||!pick)return;const k=i.dataset.pnd,f=pick.k+"n",v=i.value.trim();markOn(k,pick.id,x=>{if(v)x[f]=v;else delete x[f]})});
$("wpk").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.closest("[data-pnd]"))e.target.blur()});
$("noPrem").onclick=()=>{if(!draft)return;draft.noPrem=true;renderCats()};$("yesPrem").onclick=()=>{if(!draft)return;draft.noPrem=false;renderCats()};
$("rows").addEventListener("click",e=>{
  const pk=e.target.closest("[data-wpick]");if(pk){openPick(pk.closest("tr").dataset.id,pk.dataset.wpick,pk);return}
  const gp=e.target.closest("[data-gopill]");if(gp){regView="day";date=gp.dataset.gopill;render();snap();return}
  const wa=e.target.closest("[data-wall]");if(wa){const k=wa.dataset.wall;toggleAll(k,cfg.cats.filter(c=>active(c,parse(k).getDay())));return}
  const wb=e.target.closest("[data-wab]");if(wb){const id=wb.closest("tr").dataset.id,k=wb.dataset.wab;let on;markOn(k,id,x=>{on=!x.ab;if(on){for(const q of Object.keys(x))x[q]=0;x.ab=1}else x.ab=0});sound("off");return}
  const wc=e.target.closest("[data-wq]");if(wc){const id=wc.closest("tr").dataset.id,k=wc.dataset.wk,q=cfg.cats.find(c=>c.id===wc.dataset.wq);if(!q)return;
    const order=q.just?[0,1,-1,2]:[0,1,-1];let nv;markOn(k,id,x=>{nv=order[(order.indexOf(x[q.id]||0)+1)%order.length];x[q.id]=nv});sound(nv===1?"yes":nv===-1?"no":"off")}
},true);
$("rows").onclick=e=>{if(e.target.closest(".wgrid"))return;
  const all=e.target.closest("[data-all]")?.dataset.all;
  if(all){const c=cfg.cats.find(q=>q.id===all);if(c)toggleAll(date,[c]);return}
  const tr=e.target.closest("tr[data-id]");if(!tr)return;const id=tr.dataset.id;
  const nb=e.target.closest("[data-note]");if(nb){openPick(nb.closest("tr").dataset.id,nb.dataset.note,nb);return}
  const kb=e.target.closest("[data-k]"),fb=e.target.closest("[data-f]"),tb=e.target.closest("[data-t]"),xb=e.target.closest("[data-x]"),abb=e.target.closest("[data-ab]");
  if(abb){let on;mark(id,x=>{on=!x.ab;if(on){for(const k of Object.keys(x))x[k]=0;x.ab=1}else x.ab=0});sound("off");return}
  if(kb){const k=kb.dataset.k,v=Number(kb.dataset.v);let nv;mark(id,x=>{nv=x[k]===v?0:v;x[k]=nv});sound(nv===1?"yes":nv===-1?"no":"off")}
  else if(xb){const v=Number(xb.dataset.x);let nv;mark(id,x=>{nv=x.x===v?0:v;x.x=nv});sound(nv===1?"yes":nv===-1?"no":"off")}
  else if(fb){const n=Number(fb.dataset.f);mark(id,x=>{x.f=Math.max(0,(x.f||0)+n);if(!x.f)delete x.fn});sound(n>0?"no":"off")}
  else if(tb){const n=Number(tb.dataset.t),wb=weekCards(id,date);let before=0,after=0;mark(id,x=>{before=x.t||0;x.t=Math.max(0,before+n);after=x.t;if(!x.t)delete x.tn});
    const wa=weekCards(id,date);if(after>before)sound((!tcHit(before,wb)&&tcHit(after,wa))?"red":"card");else sound("off")}};
$("weekBox").addEventListener("click",e=>{const w=e.target.closest("[data-wk]");if(w){const d=parse(date);d.setDate(d.getDate()+Number(w.dataset.wk));date=iso(d);render();snap();return}
  const g=e.target.closest("[data-goday]");if(g){date=g.dataset.goday;render();snap();$("dayTitle").scrollIntoView({behavior:"smooth",block:"start"})}});
$("offOpen").onclick=()=>{$("offForm").hidden=!$("offForm").hidden};
$("offCancel").onclick=()=>{$("offForm").hidden=true};
$("offSave").onclick=async()=>{const why=$("offWhy").value,all=$("offAll").checked;
  if(hasMarks(days[date])&&!confirmOff){confirmOff=1;toast("Este día ya tiene marcas en "+clase+"º. Pulsa Marcar otra vez para borrarlas.");return}
  confirmOff=0;days[date]={m:{},off:why};saveDay(date);$("offForm").hidden=true;$("offAll").checked=false;render();
  if(all&&db){let skip=[];for(const c of CLASES){if(c===clase)continue;try{const ref=db.doc("clases/c"+c+"/dias/"+date),g=await ref.get();const x=g.exists?g.data():null;
      if(x&&Object.values(x.m||{}).some(v=>v&&Object.values(v).some(Boolean))){skip.push(c+"º");continue}await ref.set({m:{},off:why})}catch{skip.push(c+"º")}}
    toast(skip.length?`Marcado. En ${skip.join(", ")} ya había marcas y no se ha tocado.`:"Marcado como día sin clase en los 4 cursos")}
  else toast("Marcado como día sin clase")};
let confirmOff=0;
$("clearDay").onclick=()=>{if(!days[date])return;ask("Borrar este día",`Se quitarán todas las marcas de ${clase}º de este día y dejará de contar en la liga.`,()=>{delete days[date];saveDay(date);render()})};
/* ajustes de categorías */
$("cats").addEventListener("input",e=>{const row=e.target.closest(".cat");if(!row)return;const c=draft.cats[row.dataset.i],f=e.target.dataset.f;
  c[f]=f==="just"?e.target.checked:f==="name"?e.target.value:f==="day"?Number(e.target.value):Math.abs(Number(e.target.value)||0)});
$("cats").addEventListener("click",e=>{const i=e.target.closest("[data-rm]")?.dataset.rm;if(i==null)return;draft.cats.splice(Number(i),1);document.activeElement.blur();renderCats()});
$("addCat").onclick=()=>{if(!draft)draft=structuredClone(cfg);draft.cats.push({id:"k"+Date.now().toString(36),name:"Nueva categoría",plus:2,minus:2,day:0,just:false});document.activeElement.blur();renderCats();const ins=$("cats").querySelectorAll(".nm2");ins[ins.length-1]?.focus();ins[ins.length-1]?.select()};
$("saveCfg").onclick=async()=>{
  for(const row of $("cats").querySelectorAll(".cat")){const c=draft.cats[row.dataset.i];for(const el of row.querySelectorAll("[data-f]")){const f=el.dataset.f;c[f]=f==="just"?el.checked:f==="name"?el.value.trim()||"Sin nombre":f==="day"?Number(el.value):Math.abs(Number(el.value)||0)}}
  draft.falta=Math.abs(Number($("p-f").value)||0);draft.extra=Math.abs(Number($("p-x").value)||0);draft.extraNo=Math.abs(Number($("n-x").value)||0);draft.weekObj=Math.abs(Number($("w-obj").value)||0);draft.weekPrize=$("w-prize").value.trim();draft.tDay=Math.abs(Math.round(Number($("t-day").value)||0));draft.tWeek=Math.abs(Math.round(Number($("t-wk").value)||0));draft.tPen=$("t-pen").value.trim();draft.prem={};for(const z of["ch","eu","co","mes"])draft.prem[z]=$("z-"+z).value.trim();
  draft.obj=[0,1,2,3].map(i=>Math.abs(Number($("o-"+i).value)||0));if(draft.obj.some(x=>x>0)){if(!draft.obj[0])draft.obj[0]=1;for(let i=1;i<4;i++)if(draft.obj[i]<=draft.obj[i-1])draft.obj[i]=draft.obj[i-1]+1}
  cfg={...structuredClone(draft),v:18};document.activeElement.blur();draft=null;render();
  if(db)try{await db.doc("ajustes/c"+clase).set(cfg);status("")}catch{status("No se pudieron guardar los ajustes.")}};
$("addStu").onclick=async()=>{const n=$("newStu").value.trim();if(!n)return;const s={id:"s"+Date.now().toString(36),name:n,order:(students.at(-1)?.order||0)+1};students.push(s);$("newStu").value="";render();if(db)try{await db.doc(base()+"/alumnos/"+s.id).set(stuDoc(s))}catch{status("No se pudo guardar el alumno.")}};
for(const b of document.querySelectorAll("[data-savecfg]"))b.onclick=()=>$("saveCfg").click();
function openHelp(){for(const d of document.querySelectorAll("#help details"))d.open=false;for(const d of document.querySelectorAll("[data-hl]"))d.hidden=d.dataset.hl!==LANG;$("help").classList.add("open");$("helpX").focus()}
function closeHelp(){$("help").classList.remove("open");$("openHelp").focus()}
$("openHelp").onclick=openHelp;$("helpX").onclick=closeHelp;$("help").addEventListener("click",e=>{if(e.target===$("help"))closeHelp()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("help").classList.contains("open"))closeHelp()});
/* ---------- copia de seguridad ---------- */
async function makeBackup(){
  const out={app:"liga-primaria",v:1,fecha:iso(new Date()),general:{tri,fest},clases:{}};
  if(!db){out.clases[clase]={alumnos:students.map(s=>({id:s.id,...stuDoc(s)})),dias:Object.fromEntries(Object.entries(days).map(([k,d])=>[k,{m:d.m,...(d.p?{p:1}:{}),...(d.off?{off:d.off}:{})}])),ajustes:cfg};return out}
  await flush();
  for(const c of CLASES){
    const al=await db.collection("clases/c"+c+"/alumnos").get(),di=await db.collection("clases/c"+c+"/dias").get(),aj=await db.doc("ajustes/c"+c).get();
    out.clases[c]={alumnos:al.docs.map(d=>({id:d.id,...d.data()})),dias:Object.fromEntries(di.docs.map(d=>[d.id,d.data()])),ajustes:aj.exists?aj.data():null};
  }
  return out;
}
$("bkMake").onclick=async()=>{$("bkMake").disabled=true;$("bkMake").textContent="Preparando…";
  try{const o=await makeBackup();const n=Object.values(o.clases).reduce((a,c)=>a+c.alumnos.length,0),d=Object.values(o.clases).reduce((a,c)=>a+Object.keys(c.dias).length,0);
    $("bkOut").value=JSON.stringify(o);$("bkOut").hidden=false;$("bkCopy").hidden=false;toast(`Copia lista: ${n} alumnos y ${d} días`)}
  catch{toast("No se ha podido preparar la copia")}
  $("bkMake").disabled=false;$("bkMake").textContent="Preparar copia"};
$("bkCopy").onclick=async()=>{try{await navigator.clipboard.writeText($("bkOut").value);toast("Copia copiada. Pégala en un documento o un correo")}catch{$("bkOut").select();toast("Selecciona el texto y cópialo con Ctrl+C")}};
$("bkFile").onchange=async e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>5e6){toast("Archivo demasiado grande");return}$("bkIn").value=await f.text()};
const okId=x=>typeof x==="string"&&/^[\w-]{1,60}$/.test(x),okDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x);
$("bkRestore").onclick=()=>{let o;try{o=JSON.parse($("bkIn").value)}catch{$("bkMsg").textContent="El texto no es una copia válida.";return}
  if(!o||o.app!=="liga-primaria"||!o.clases||typeof o.clases!=="object"){$("bkMsg").textContent="No es una copia de la Liga de primaria.";return}
  ask("Restaurar copia",`Se sustituirán todos los datos actuales de los 4 cursos por la copia del ${String(o.fecha||"").slice(0,10)}. No se puede deshacer.`,async()=>{
    if(!db){$("bkMsg").textContent="No se puede restaurar en esta vista: abre la liga desde tu cuenta.";return}
    $("bkMsg").textContent="Restaurando…";let n=0;
    try{
      const g=o.general||{};const nt=Array.isArray(g.tri)&&g.tri.length===3?g.tri.map(t=>({ini:String(t.ini||""),fin:String(t.fin||"")})):tri;
      const nf=Array.isArray(g.fest)?g.fest.filter(f=>f&&okDate(String(f.from||""))).map(f=>({from:String(f.from),to:String(f.to||""),why:String(f.why||"").slice(0,80)})):[];
      await db.doc("ajustes/general").set({tri:nt,fest:nf});
      for(const c of CLASES){const C=o.clases[c];if(!C)continue;
        for(const d of (await db.collection("clases/c"+c+"/alumnos").get()).docs)await db.doc("clases/c"+c+"/alumnos/"+d.id).delete();
        for(const d of (await db.collection("clases/c"+c+"/dias").get()).docs)await db.doc("clases/c"+c+"/dias/"+d.id).delete();
        for(const s of (Array.isArray(C.alumnos)?C.alumnos:[])){if(!okId(s?.id))continue;const{id,...rest}=s;await db.doc("clases/c"+c+"/alumnos/"+id).set({...rest,name:String(rest.name||"").slice(0,60)});n++;if(n%5===0)$("bkMsg").textContent=`Restaurando… ${n}`}
        for(const[k,d]of Object.entries(C.dias||{})){if(!okDate(k)||!d||typeof d!=="object")continue;await db.doc("clases/c"+c+"/dias/"+k).set({m:d.m||{},...(d.p?{p:1}:{}),...(d.off?{off:d.off}:{})});n++;if(n%5===0)$("bkMsg").textContent=`Restaurando… ${n}`}
        if(C.ajustes&&typeof C.ajustes==="object")await db.doc("ajustes/c"+c).set(C.ajustes);
      }
      $("bkMsg").textContent="Copia restaurada.";$("bkIn").value="";toast("Copia restaurada");
    }catch{$("bkMsg").textContent=`Se ha cortado a medias (${n} datos). Vuelve a pulsar «Restaurar».`}
  })};
$("newStu").onkeydown=e=>{if(e.key==="Enter")$("addStu").click()};
$("stuList").addEventListener("change",async e=>{const row=e.target.closest(".st");if(!row)return;if(!e.target.classList.contains("nmin"))return;const s=students.find(x=>x.id===row.dataset.id);const n=e.target.value.trim();if(!s||!n)return;s.name=n;if(db)try{await db.doc(base()+"/alumnos/"+s.id).set(stuDoc(s))}catch{status("No se pudo guardar el nombre.")}});
async function saveStu(s){document.activeElement?.blur?.();render();if(db)try{await db.doc(base()+"/alumnos/"+s.id).set(stuDoc(s))}catch{status("No se pudo guardar.")}}
$("bulkAdd").onclick=async()=>{
  const names=$("bulkStu").value.split(/\r?\n/).map(x=>x.replace(/^\s*\d+[.)\-]?\s+/,"").replace(/\t+/g," ").trim()).filter(Boolean);
  if(!names.length){toast("Escribe al menos un nombre");return}
  let o=students.reduce((m,s)=>Math.max(m,s.order||0),0);const base36=Date.now().toString(36);
  const nuevos=names.map((n,i)=>({id:"s"+base36+"_"+i,name:n,order:++o}));
  students.push(...nuevos);$("bulkStu").value="";$("bulkBox").open=false;document.activeElement?.blur?.();render();
  toast(nuevos.length===1?"1 alumno añadido":`${nuevos.length} alumnos añadidos`);
  if(db){let fail=0;for(const s of nuevos){try{await db.doc(base()+"/alumnos/"+s.id).set(stuDoc(s))}catch{fail++}}if(fail)status(`No se pudieron guardar ${fail} alumnos.`)}
};
async function moveStu(id,d){
  const i=students.findIndex(x=>x.id===id),j=i+d;if(i<0||j<0||j>=students.length)return;
  [students[i],students[j]]=[students[j],students[i]];
  const changed=[];students.forEach((s,k)=>{if(s.order!==k+1){s.order=k+1;changed.push(s)}});
  document.activeElement?.blur?.();render();
  const btn=document.querySelector(`#stuList .st[data-id="${CSS.escape(id)}"] [data-mv="${d}"]`)||document.querySelector(`#stuList .st[data-id="${CSS.escape(id)}"] .mvb:not(:disabled)`);btn?.focus();
  if(db)for(const s of changed){try{await db.doc(base()+"/alumnos/"+s.id).set(stuDoc(s))}catch{status("No se pudo guardar el orden.")}}
}
$("stuList").addEventListener("click",e=>{
  const mv=e.target.closest("[data-mv]");if(mv){moveStu(mv.closest(".st").dataset.id,+mv.dataset.mv);return}
  const ed=e.target.closest("[data-awe]");if(ed){const id=ed.closest(".st").dataset.id;awayEdit=awayEdit===id?"":id;document.activeElement.blur();render();return}
  const bk=e.target.closest("[data-back]");if(bk){const s=stuById(bk.dataset.back);const y=new Date();y.setDate(y.getDate()-1);const yd=iso(y);if(s.away.from>yd)delete s.away;else s.away={...s.away,to:yd};if(!s.away)delete s.away;toast(`${s.name} vuelve a la liga desde hoy`);saveStu(s);return}
  const box=e.target.closest(".awed");if(box){const s=stuById(box.dataset.id);
    if(e.target.closest("[data-awcancel]")){awayEdit="";document.activeElement.blur();render();return}
    if(e.target.closest("[data-awdel]")){delete s.away;awayEdit="";document.activeElement.blur();saveStu(s);return}
    if(e.target.closest("[data-awsave]")){const from=box.querySelector(".aw-from").value,to=box.querySelector(".aw-to").value,why=box.querySelector(".aw-why").value.trim()||"Fuera";
      if(!from||(to&&to<from)){toast("Revisa las fechas");return}
      s.away={from,why,...(to?{to}:{})};awayEdit="";document.activeElement.blur();saveStu(s);return}
    return}
  const b=e.target.closest(".del");if(!b)return;const id=b.closest(".st").dataset.id;const s=students.find(x=>x.id===id);
  ask("Eliminar alumno",`¿Quitar a ${s.name} de la liga de ${clase}º? Sus puntos dejarán de contar.`,async()=>{students=students.filter(x=>x.id!==id);render();if(db)try{await db.doc(base()+"/alumnos/"+id).delete()}catch{status("No se pudo eliminar.")}})});
const wipe=async()=>{const ks=Object.keys(days);days={};render();for(const k of ks)saveDay(k)};
$("resetSeason").onclick=()=>ask("Reiniciar temporada",`Se borrarán todos los días registrados de ${clase}º. Los alumnos se mantienen.`,wipe);
$("startReal").onclick=()=>$("clearTest").click();
async function seedTest(){
  if(!db){$("testMsg").textContent="No se puede guardar en esta vista.";return}
  $("loadTest").disabled=true;
  const jobs=[],dels=[];let skipped=[];
  for(const[ci,c]of CLASES.entries()){
    const di=await db.collection("clases/c"+c+"/dias").get();
    for(const d of di.docs)if(d.data()?.p)dels.push("clases/c"+c+"/dias/"+d.id);
    const ex=await db.collection("clases/c"+c+"/alumnos").get();
    if(ex.size){skipped.push(c+"º");continue}
    TEST.slice(ci*23,ci*23+23).forEach((n,i)=>jobs.push(["clases/c"+c+"/alumnos/x"+String(i+1).padStart(2,"0"),{name:n,order:i+1}]));
  }
  try{for(const p of dels)await db.doc(p).delete()}catch{}
  let n=0;
  try{for(const[p,d]of jobs){await db.doc(p).set(d);n++;if(n%5===0)$("testMsg").textContent=`Cargando alumnos de prueba… ${n} de ${jobs.length}`}}
  catch{$("testMsg").textContent=`Se han cargado ${n} de ${jobs.length}. Vuelve a pulsar para seguir.`;$("loadTest").disabled=false;return}
  $("testMsg").textContent=jobs.length?"Listo: alumnos de prueba cargados, sin ningún punto marcado.":dels.length?"Puntos de prueba borrados: los alumnos están sin nada marcado.":"Las cuatro clases ya tienen alumnos.";
  $("loadTest").disabled=false;
}
async function clearTest(){
  if(!db)return;$("clearTest").disabled=true;let n=0;
  try{for(const c of CLASES){
    const al=await db.collection("clases/c"+c+"/alumnos").get();
    for(const d of al.docs)if(d.id.startsWith("x")){await db.doc("clases/c"+c+"/alumnos/"+d.id).delete();n++}
    const di=await db.collection("clases/c"+c+"/dias").get();
    for(const d of di.docs)if(d.data()?.p){await db.doc("clases/c"+c+"/dias/"+d.id).delete();n++}
    $("testMsg").textContent=`Borrando… ${n}`}
    $("testMsg").textContent="Datos de prueba borrados. Ya puedes añadir a tus alumnos.";}
  catch{$("testMsg").textContent="No se ha podido borrar todo. Vuelve a pulsar."}
  $("clearTest").disabled=false;
}
$("loadTest").onclick=seedTest;
$("clearTest").onclick=()=>ask("Borrar datos de prueba","Se borrarán los alumnos inventados y sus días en las cuatro clases. Lo que hayas añadido tú se mantiene.",()=>{tab="aj";render();clearTest()});

/* ---------- estado de vista ---------- */
function snap(){hot?.snapshot?.(()=>({tab,clase,date,month,period,genPer,evoPer,evoStu,lang:LANG}))}
function start(d){tab="reg";try{const lc=localStorage.getItem("liga-clase");if(CLASES.includes(lc))clase=lc}catch{}if(CLASES.includes(d?.clase))clase=d.clase;if(d?.date)date=d.date;if(d?.month)month=d.month;if(d?.period)period=d.period;if(d?.genPer)genPer=d.genPer;if(d?.evoPer)evoPer=d.evoPer;if(d?.evoStu!=null)evoStu=d.evoStu;if(!d?.evoPer)evoPer=curTri();cfg=structuredClone(DEFAULTS[clase]);render();snap()}
const langBtns=()=>{for(const b of document.querySelectorAll("[data-lang]"))b.setAttribute("aria-pressed",b.dataset.lang===LANG)};
const langFrom=d=>{if((d?.lang==="ca"||d?.lang==="es")&&d.lang!==LANG){LANG=d.lang;setArrays();document.documentElement.lang=LANG}};
langFrom(hot?.data);
i18nStart();
for(const b of document.querySelectorAll("[data-lang]"))b.onclick=()=>setLang(b.dataset.lang);
langBtns();
hot?.ready?hot.ready(d=>{const was=LANG;langFrom(d);if(LANG!==was){i18nBusy=true;try{i18nTree(document.body)}catch(e){}finally{i18nBusy=false}}langBtns();start(d)}):start(hot?.data??{});

(async()=>{
  try{db=await window.claude?.use?.("db")}catch{db=null}
  if(!db){status("No se ha podido conectar con la base de datos. Recarga la página.");return}
  db.doc("ajustes/general").onSnapshot(s=>{const x=s.exists?s.data():null;if(x&&Array.isArray(x.tri)&&x.tri.length===3)tri=x.tri.map(t=>({ini:String(t.ini||""),fin:String(t.fin||"")}));fest=x&&Array.isArray(x.fest)?x.fest.map(f=>({from:String(f.from||""),to:String(f.to||""),why:String(f.why||"")})).filter(f=>f.from):[];triDraw();festDraw();render()},()=>{});
  subscribe();
  /* Idioma guardado con la cuenta de cada persona (privado de cada una). */
  try{const u=await window.claude?.use?.("user");const id=await u?.id?.();
    if(id){LANG_DOC=db.doc("data/users/"+id+"/prefs");const s=await LANG_DOC.get();const x=s.exists?s.data():null,l=x?.lang,c=x?.clase;
      if((l==="ca"||l==="es")&&l!==LANG)setLang(l,true);
      if(CLASES.includes(c)&&c!==clase&&!CLS_PICKED)switchClass(c);
      if(LANG_PICKED||CLS_PICKED)savePrefs()}}catch(e){}
})();
}
