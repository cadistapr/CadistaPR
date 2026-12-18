(()=>{
"use strict";
const K="cadista-pr-data-v1";
const firebaseConfig={
 apiKey:"AIzaSyD6NQeKDiNjccaBVrpCFFQjjNHYTi3K2gI",
 authDomain:"escuela-cadista-pr.firebaseapp.com",
 projectId:"escuela-cadista-pr",
 storageBucket:"escuela-cadista-pr.firebasestorage.app",
 messagingSenderId:"301893780122",
 appId:"1:301893780122:web:f3ccd082de699855829523",
 measurementId:"G-VBQPDB7P0V"
};
const blank=()=>({players:[],active:{attendance:[],callup:[]},archived:{attendance:[],callup:[]},answers:{attendance:{},callup:{}}});
const normalize=x=>{
 const d=blank(),v=x&&typeof x==="object"?x:{};
 return {
  players:Array.isArray(v.players)?v.players:[],
  active:{attendance:Array.isArray(v.active?.attendance)?v.active.attendance:[],callup:Array.isArray(v.active?.callup)?v.active.callup:[]},
  archived:{attendance:Array.isArray(v.archived?.attendance)?v.archived.attendance:[],callup:Array.isArray(v.archived?.callup)?v.archived.callup:[]},
  answers:{attendance:v.answers?.attendance&&typeof v.answers.attendance==="object"?v.answers.attendance:{},callup:v.answers?.callup&&typeof v.answers.callup==="object"?v.answers.callup:{}}
 };
};
let s;
try{s=normalize(JSON.parse(localStorage.getItem(K)))}catch{s=blank()}
let main="admin",tab="players",ben="attendance",editPlayer=null,editEvent=null,benEvent=null;
const root=document.getElementById("content"),pos=["Portero","Defensa","Mediocentro","Delantero"];
const statusEl=document.getElementById("firebaseStatus");
let db=null,cloudReady=false,applyingRemote=false,dirtyBeforeSync=false,saveQueue=Promise.resolve();
const setStatus=(msg,ok=false)=>{if(statusEl){statusEl.textContent=msg;statusEl.classList.toggle("connected",ok)}};
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sorted=a=>[...a].sort((x,y)=>String(x.name||"").localeCompare(String(y.name||""),"es"));
const answer=(t,e,p)=>s.answers[t]?.[e]?.[p]||"";
const label=t=>t==="attendance"?"Asistencia":"Convocatoria";
function save(){
 localStorage.setItem(K,JSON.stringify(s));
 if(applyingRemote)return;
 if(db&&!cloudReady){dirtyBeforeSync=true;return;}
 if(db&&cloudReady){
  const payload=JSON.parse(JSON.stringify(s));
  saveQueue=saveQueue.then(()=>db.collection("app").doc("estado").set(payload)).catch(err=>{
   console.error(err);setStatus("Error al guardar en Firebase: "+(err.code||err.message),false);
  });
 }
}
function group(title,arr){
 return `<div class="group">${title} (${arr.length})</div>${arr.length?`<div class="names">${arr.map(n=>`<div class="name">${esc(n)}</div>`).join("")}</div>`:'<div class="muted">Ninguno</div>'}`;
}
function results(e,t,arch){
 const a=arch?e.snapshot:(s.players||[]).map(p=>({name:p.name,status:answer(t,e.id,p.id)}));
 return group(t==="attendance"?"ASISTEN":"HAN RESPONDIDO SÍ",a.filter(x=>x.status==="yes").map(x=>x.name).sort())
 +group(t==="attendance"?"NO ASISTEN":"HAN RESPONDIDO NO",a.filter(x=>x.status==="no").map(x=>x.name).sort())
 +group("PENDIENTES",a.filter(x=>!x.status).map(x=>x.name).sort());
}
function whatsapp(e){
 const names=sorted(s.players.filter(p=>answer("callup",e.id,p.id)==="yes")).map(p=>p.name);
 if(!names.length){alert("Todavía no hay jugadores que hayan respondido Sí en Benjamines → Convocatoria.");return}
 const msg=`CONVOCATORIA${e.title?" - "+e.title:""}\nFecha: ${e.date||""}\nHora: ${e.time||""}\nCampo: ${e.field||""}\n\nJugadores convocados:\n${names.map((n,i)=>`${i+1}. ${n}`).join("\n")}`;
 window.location.href="https://wa.me/?text="+encodeURIComponent(msg);
}
function card(e,t,arch=false){
 const a=arch?e.snapshot:(s.players||[]).map(p=>({status:answer(t,e.id,p.id)}));
 const y=a.filter(x=>x.status==="yes").length,n=a.filter(x=>x.status==="no").length,p=a.length-y-n;
 return `<article class="event"><div class="eventhead"><div><b>${esc(e.title||label(t))}</b><div class="muted">${esc(e.date)} · ${esc(e.time)} · ${esc(e.place||e.field)}</div></div><small>${arch?"CERRADO":"PUBLICADO"}</small></div>
 <div class="stats"><div class="stat"><b>${y}</b><small>${t==="attendance"?"Asisten":"Sí"}</small></div><div class="stat"><b>${n}</b><small>No</small></div><div class="stat"><b>${p}</b><small>Pendientes</small></div></div>
 ${results(e,t,arch)}${arch?"":`<div class="actions">${t==="callup"?`<button data-whatsapp="${e.id}" data-type="callup">Compartir por WhatsApp</button>`:""}<button data-edit-event="${e.id}" data-type="${t}">Editar</button><button class="danger" data-close="${e.id}" data-type="${t}">Cerrar y archivar</button></div>`}</article>`;
}
function playerView(){
 const p=s.players.find(x=>x.id===editPlayer);
 return `<section class="panel"><h3>${p?"Editar jugador":"Añadir jugador"}</h3><form id="pf"><div class="field"><label>Nombre y apellidos</label><input name="name" required value="${esc(p?.name||"")}"></div><div class="field"><label>Posiciones (puedes elegir varias)</label><div class="checks">${pos.map(x=>`<label><input type="checkbox" name="positions" value="${x}" ${p?.positions?.includes(x)?"checked":""}> ${x}</label>`).join("")}</div></div><button class="primary">${p?"Guardar cambios":"Añadir jugador"}</button>${p?'<button type="button" id="cancelp">Cancelar</button>':""}</form></section>
 <section class="panel"><h3>Jugadores por posición</h3>${pos.map(x=>`<div class="position">${x.toUpperCase()}</div>${sorted(s.players.filter(p=>p.positions?.includes(x))).map(p=>`<div class="person"><span>${esc(p.name)}</span><span><button data-editp="${p.id}">Editar</button> <button class="danger" data-del="${p.id}">Borrar</button></span></div>`).join("")||'<div class="muted">Sin jugadores</div>'}`).join("")}</section>`;
}
function eventView(t){
 let e=s.active[t].find(x=>x.id===editEvent);
 return `<section class="panel"><h3>${e?"Editar":"Publicar"} ${label(t).toLowerCase()}</h3><form id="ef" data-type="${t}" class="grid"><input type="hidden" name="id" value="${e?.id||""}">
 <div class="field" style="grid-column:1/-1"><label>Título (opcional)</label><input name="title" value="${esc(e?.title||"")}"></div>
 <div class="field"><label>Fecha</label><input type="date" name="date" required value="${e?.date||""}"></div>
 <div class="field"><label>Hora</label><input type="time" name="time" required value="${e?.time||""}"></div>
 <div class="field" style="grid-column:1/-1"><label>${t==="attendance"?"Lugar":"Campo"}</label><input name="${t==="attendance"?"place":"field"}" required value="${esc(e?.[t==="attendance"?"place":"field"]||"")}"></div>
 <div class="actions"><button class="primary">${e?"Guardar cambios":"Publicar para Benjamines"}</button>${e?'<button type="button" id="cancele">Cancelar</button>':""}</div></form></section>
 <h3>Publicaciones activas</h3>${s.active[t].length?s.active[t].slice().reverse().map(e=>card(e,t)).join(""):'<div class="empty">No hay publicaciones activas.</div>'}`;
}
function history(t){return s.archived[t].length?s.archived[t].slice().reverse().map(e=>card(e,t,true)).join(""):'<div class="empty">Todavía no hay eventos cerrados.</div>'}
function benView(t){
 // Solo se muestran aquí los eventos que el administrador ha publicado.
 const es=(Array.isArray(s.active?.[t])?s.active[t]:[]).filter(e=>e && e.id && e.published!==false);
 if(!es.length)return `<section class="panel"><div class="empty">El administrador todavía no ha publicado ninguna ${t==="attendance"?"asistencia":"convocatoria"}.</div><p class="muted">Cuando se publique desde Administrador → ${label(t)}, aparecerá aquí automáticamente.</p></section>`;
 const e=es.find(x=>x.id===benEvent)||es[0];benEvent=e.id;
 const published=`<section class="panel"><h3>${t==="attendance"?"Asistencia publicada":"Convocatoria publicada"}</h3><p class="muted">Publicada por el administrador. Todos los jugadores pueden indicar Sí o No.</p></section>`;
 return `${published}<section class="panel"><b>${esc(e.title||label(t))}</b><div class="muted">${esc(e.date)} · ${esc(e.time)} · ${esc(e.place||e.field)}</div>
 ${es.length>1?`<div class="field"><label>Seleccionar publicación</label><select id="choose">${es.map(x=>`<option value="${x.id}" ${x.id===e.id?"selected":""}>${esc(x.title||label(t))} · ${x.date||""}</option>`).join("")}</select></div>`:""}
 <p class="muted">Todos los jugadores aparecen aquí. Marca Sí o No.</p>
 ${sorted(s.players).map(p=>{const v=answer(t,e.id,p.id);return `<div class="person"><b>${esc(p.name)}</b><span><button class="yes ${v==="yes"?"selected":""}" data-answer="yes" data-type="${t}" data-event="${e.id}" data-player="${p.id}">Sí</button> <button class="no ${v==="no"?"selected":""}" data-answer="no" data-type="${t}" data-event="${e.id}" data-player="${p.id}">No</button></span></div>`}).join("")||'<div class="empty">El administrador todavía no ha añadido jugadores.</div>'}</section>`;
}
function render(){
 document.querySelectorAll("[data-main]").forEach(b=>b.classList.toggle("active",b.dataset.main===main));
 if(main==="admin"){
  root.innerHTML=`<div class="tabs"><button class="sub ${tab==="players"?"active":""}" data-tab="players">Jugadores</button><button class="sub ${tab==="attendance"?"active":""}" data-tab="attendance">Asistencia</button><button class="sub ${tab==="callup"?"active":""}" data-tab="callup">Convocatoria</button><button class="sub ${tab==="history"?"active":""}" data-tab="history">Históricos</button></div>${tab==="players"?playerView():tab==="attendance"||tab==="callup"?eventView(tab):`<div class="tabs"><button class="sub active" data-hist="attendance">Asistencia</button><button class="sub" data-hist="callup">Convocatoria</button></div><div id="histlist">${history("attendance")}</div>`}`;
 }else{
  root.innerHTML=`<div class="tabs"><button class="sub ${ben==="attendance"?"active":""}" data-ben="attendance">Asistencia a entrenamientos</button><button class="sub ${ben==="callup"?"active":""}" data-ben="callup">Convocatoria</button></div>${benView(ben)}`;
 }
}
document.addEventListener("click",ev=>{
 const b=ev.target.closest("button");if(!b)return;
 if(b.dataset.main){main=b.dataset.main;render()}
 else if(b.dataset.tab){tab=b.dataset.tab;editPlayer=editEvent=null;render()}
 else if(b.dataset.ben){ben=b.dataset.ben;benEvent=null;render()}
 else if(b.dataset.hist){document.querySelectorAll("[data-hist]").forEach(x=>x.classList.toggle("active",x===b));document.getElementById("histlist").innerHTML=history(b.dataset.hist)}
 else if(b.dataset.editp){editPlayer=b.dataset.editp;render()}
 else if(b.dataset.del){if(confirm("¿Eliminar jugador?")){s.players=s.players.filter(p=>p.id!==b.dataset.del);save();render()}}
 else if(b.dataset.editEvent){editEvent=b.dataset.editEvent;render()}
 else if(b.dataset.answer){s.answers[b.dataset.type][b.dataset.event]||={};s.answers[b.dataset.type][b.dataset.event][b.dataset.player]=b.dataset.answer;save();render()}
 else if(b.dataset.whatsapp){const e=s.active.callup.find(x=>x.id===b.dataset.whatsapp);if(e)whatsapp(e)}
 else if(b.dataset.close){const t=b.dataset.type,e=s.active[t].find(x=>x.id===b.dataset.close);if(e&&confirm("¿Cerrar y archivar? Se conservarán nombres y respuestas.")){e.snapshot=s.players.map(p=>({id:p.id,name:p.name,status:answer(t,e.id,p.id)}));s.archived[t].push(e);s.active[t]=s.active[t].filter(x=>x.id!==e.id);delete s.answers[t][e.id];save();render()}}
 else if(b.id==="cancelp"){editPlayer=null;render()}
 else if(b.id==="cancele"){editEvent=null;render()}
});
document.addEventListener("change",ev=>{if(ev.target.id==="choose"){benEvent=ev.target.value;render()}});
document.addEventListener("submit",ev=>{
 if(ev.target.id==="pf"){
  ev.preventDefault();const f=new FormData(ev.target),name=f.get("name").trim(),positions=f.getAll("positions");
  if(!positions.length){alert("Selecciona al menos una posición.");return}
  if(editPlayer){const p=s.players.find(x=>x.id===editPlayer);p.name=name;p.positions=positions}
  else s.players.push({id:crypto.randomUUID(),name,positions});
  editPlayer=null;save();render();
 }
 if(ev.target.id==="ef"){
  ev.preventDefault();const f=new FormData(ev.target),t=ev.target.dataset.type,id=f.get("id");
  const e={id:id||crypto.randomUUID(),title:f.get("title").trim(),date:f.get("date"),time:f.get("time"),published:true,publishedAt:Date.now(),[t==="attendance"?"place":"field"]:f.get(t==="attendance"?"place":"field").trim()};
  if(id){const i=s.active[t].findIndex(x=>x.id===id);s.active[t][i]={...s.active[t][i],...e}}
  else{s.active[t].push(e);s.answers[t][e.id]={}}
  editEvent=null;benEvent=e.id;save();render();
 }
});
render();
try{
 if(!window.firebase){setStatus("No se pudo cargar Firebase. Comprueba la conexión a Internet.");}
 else{
  if(!firebase.apps.length)firebase.initializeApp(firebaseConfig);
  db=firebase.firestore();
  setStatus("Conectando con Firebase…");
  db.collection("app").doc("estado").onSnapshot(doc=>{
   if(doc.exists){
    if(dirtyBeforeSync){
     const local=normalize(s);cloudReady=true;dirtyBeforeSync=false;
     db.collection("app").doc("estado").set(local).then(()=>{setStatus("✓ Firebase conectado · publicaciones sincronizadas",true);render()}).catch(err=>{cloudReady=false;setStatus("Error Firebase: "+(err.code||err.message))});
    }else{
     applyingRemote=true;s=normalize(doc.data());localStorage.setItem(K,JSON.stringify(s));applyingRemote=false;cloudReady=true;
     setStatus("✓ Firebase conectado · datos compartidos en tiempo real",true);render();
    }
   }else if(!cloudReady){
    const legacy=normalize(s);cloudReady=true;dirtyBeforeSync=false;
    db.collection("app").doc("estado").set(legacy).then(()=>setStatus("✓ Firebase conectado · datos compartidos",true)).catch(err=>{cloudReady=false;setStatus("Error Firebase: "+(err.code||err.message));});
   }
  },err=>{cloudReady=false;setStatus("Error de Firebase: "+(err.code||err.message));console.error(err)});
 }
}catch(err){setStatus("Error iniciando Firebase: "+err.message);console.error(err)}
})();