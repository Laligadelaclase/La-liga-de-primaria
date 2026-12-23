import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,doc,collection,getDoc,getDocs,setDoc,updateDoc,deleteDoc,onSnapshot} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {firebaseConfig,ADMIN_EMAIL,DOMINIO} from './config.js';

const app=initializeApp(firebaseConfig),auth=getAuth(app),fdb=getFirestore(app);
const provider=new GoogleAuthProvider();provider.setCustomParameters({hd:DOMINIO,prompt:'select_account'});
const $=id=>document.getElementById(id);
const ADMIN=ADMIN_EMAIL.toLowerCase();
const okEmail=e=>typeof e==='string'&&e.toLowerCase().endsWith('@'+DOMINIO);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let USER=null,PROFES=[],started=false;

/* La app usa la misma forma de base de datos que en Claude: aquí se traduce a Firestore. */
const wrapDoc=s=>({id:s.id,exists:s.exists(),data:()=>s.data(),metadata:s.metadata});
const wrapCol=s=>({docs:s.docs.map(wrapDoc),size:s.size,empty:s.empty,metadata:s.metadata});
const db={
  doc(p){const r=doc(fdb,p);return{
    get:async()=>wrapDoc(await getDoc(r)),
    set:d=>setDoc(r,d),
    // Solo cambia los alumnos tocados (m.<id>) para no pisar a otro profe que registre a la vez
    update:d=>{const f={};for(const[k,v]of Object.entries(d)){if(k==='m'&&v&&typeof v==='object')for(const[k2,v2]of Object.entries(v))f['m.'+k2]=v2;else f[k]=v}return updateDoc(r,f)},
    delete:()=>deleteDoc(r),
    onSnapshot:(cb,err)=>onSnapshot(r,s=>cb(wrapDoc(s)),e=>{console.warn(e);err?.(e)})}},
  collection(p){const r=collection(fdb,p);return{
    get:async()=>wrapCol(await getDocs(r)),
    onSnapshot:(cb,err)=>onSnapshot(r,s=>cb(wrapCol(s)),e=>{console.warn(e);err?.(e)})}}
};

function msg(t){$('fbMsg').textContent=t}
function showLogin(out){$('fbLogin').hidden=false;$('fbIn').hidden=!!out;$('fbOut').hidden=!out}
async function salir(){try{await signOut(auth)}catch{}location.reload()}
$('fbIn').onclick=async()=>{msg('');try{await signInWithPopup(auth,provider)}catch(e){if(!['auth/popup-closed-by-user','auth/cancelled-popup-request'].includes(e.code))msg('No se pudo entrar ('+(e.code||'error')+').')}};
$('fbOut').onclick=salir;

onAuthStateChanged(auth,async u=>{
  USER=u;
  if(!u){if(started)location.reload();showLogin(false);return}
  const email=(u.email||'').toLowerCase();
  if(!okEmail(email)||!u.emailVerified){showLogin(true);msg('Solo pueden entrar cuentas @'+DOMINIO+'. Has entrado con '+email+'.');return}
  msg('Comprobando acceso…');
  let lista=[];
  try{const s=await getDoc(doc(fdb,'config','acceso'));lista=s.exists()?(s.data().profes||[]):[]}
  catch(e){showLogin(true);msg('La cuenta '+email+' no tiene acceso. Pide a '+ADMIN+' que te añada.');return}
  PROFES=lista.filter(okEmail);msg('');$('fbLogin').hidden=true;
  if(!started){started=true;window.__fbUid=u.uid;window.__fbResolve(db)}
  if(email===ADMIN)onSnapshot(doc(fdb,'config','acceso'),s=>{PROFES=(s.exists()?s.data().profes||[]:[]).filter(okEmail);drawAcc()},()=>{});
  drawAcc();
});

/* ---------- Ajustes → Cuenta y acceso de profesores ---------- */
function drawAcc(){const box=$('fbAcc');if(!box||!USER)return;const adm=USER.email.toLowerCase()===ADMIN;
  box.innerHTML=`<h3>Cuenta y acceso de profesores</h3>
  <p class="note" style="margin:0 0 10px">Has entrado como <b>${esc(USER.email)}</b>. <button class="btn" id="fbLogout" style="min-height:34px">Salir</button></p>
  ${adm?`<p class="note" style="margin:0 0 6px">Solo entran tú y los correos de esta lista. Si quitas a alguien, deja de tener acceso al momento.</p>
  <div>${PROFES.length?PROFES.map(p=>`<div class="pr"><span>${esc(p)}</span><button class="btn dan" data-fbdel="${esc(p)}" style="min-height:34px">Quitar</button></div>`).join(''):'<p class="note">Todavía no has dado acceso a nadie.</p>'}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><input type="email" id="fbNew" placeholder="correo@${esc(DOMINIO)}" aria-label="Correo del profe" style="flex:1;min-width:200px;min-height:44px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 10px"><button class="btn pri" id="fbAdd">Dar acceso</button></div>
  <p class="note" id="fbAccMsg"></p>`:`<p class="note" style="margin:0">La lista de profes con acceso la gestiona ${esc(ADMIN)}.</p>`}`;
  $('fbLogout').onclick=salir;
  if(!adm)return;
  const save=async l=>{try{await setDoc(doc(fdb,'config','acceso'),{profes:l});$('fbAccMsg').textContent='Lista guardada.'}catch{$('fbAccMsg').textContent='No se pudo guardar la lista.'}};
  $('fbAdd').onclick=()=>{const v=$('fbNew').value.trim().toLowerCase();
    if(!okEmail(v)||!/^[^@\s]+@[^@\s]+$/.test(v)){$('fbAccMsg').textContent='Escribe un correo @'+DOMINIO+'.';return}
    if(v===ADMIN||PROFES.includes(v)){$('fbAccMsg').textContent='Ese correo ya tiene acceso.';return}
    if(PROFES.length>=50){$('fbAccMsg').textContent='Máximo 50 profes.';return}
    save([...PROFES,v])};
  box.querySelectorAll('[data-fbdel]').forEach(b=>b.onclick=()=>save(PROFES.filter(p=>p!==b.dataset.fbdel)));
}
// Ajustes se vuelve a dibujar a menudo: si desaparece el bloque, se rellena otra vez
new MutationObserver(()=>{const b=$('fbAcc');if(b&&USER&&!b.firstChild)drawAcc()}).observe(document.body,{childList:true,subtree:true});

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
