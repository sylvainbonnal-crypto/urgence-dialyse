/* Session du jour : choix de la formation et des participants, en tête des portails module 1 et module 2.
   Même liste que l'espace formateur (atir-equipe sur cet appareil, et liste commune Google si l'appareil est relié).
   La formation choisie ici est celle que lisent les jeux (prénoms au QR code), l'évaluation et le simulateur.
   Le bloc COMMUN est recopié tel quel de formateur.html : si on le change là-bas, le recopier ici. */
(()=>{
const R=document.getElementById("session");if(!R)return;
document.head.insertAdjacentHTML("beforeend",`<style>
.ses{background:#fff;color:#11202d;border-radius:16px;border-top:6px solid #e09a1a;box-shadow:0 10px 30px rgba(0,0,0,.22);margin-top:8px}
.ses>summary{list-style:none;cursor:pointer;display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;padding:14px 20px;min-height:56px}
.ses>summary::-webkit-details-marker{display:none}
.s-h{font:800 15px Archivo,sans-serif;letter-spacing:.09em;text-transform:uppercase;color:#0e3d61}
.s-r{flex:1;font-size:16px;color:#2c3e4d}.s-r.s-wa{color:#9b1c14}
.s-o::after{content:"Modifier ▾";font-weight:700;color:#0e3d61;font-size:15px}.ses[open] .s-o::after{content:"Replier ▴"}
.s-b{padding:0 20px 18px}
.s-l{display:block;font-weight:700;font-size:15px;margin-bottom:8px}
.ses input,.ses select{display:block;width:100%;font:inherit;min-height:46px;border:2px solid #cfdae3;border-radius:10px;padding:8px 10px;background:#fff;color:#11202d;margin-top:3px}
.ses input:disabled{background:#eef3f7}
.s-2{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:end}
.s-bt{font:inherit;font-weight:700;min-height:48px;border-radius:11px;border:2px solid #0e3d61;background:#fff;color:#0e3d61;padding:8px 14px;cursor:pointer;width:100%;margin:6px 0}
.s-bt:disabled{opacity:.45;cursor:default}.s-pri{background:#0e3d61;color:#fff}
.s-ln{font:inherit;border:0;background:none;color:#0e3d61;text-decoration:underline;padding:4px 0;min-height:44px;cursor:pointer;margin-bottom:6px}
.s-pt{margin:8px 0 6px}.s-qz{border-top:1px solid #e1e8ee;margin-top:10px;padding-top:10px}.s-qi b{color:#14603a}.s-qi button{font:inherit;font-weight:700;color:#0e3d61;background:none;border:0;text-decoration:underline;cursor:pointer;padding:4px;min-height:40px}.s-al{color:#9b1c14;font-weight:700}
.s-pp{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}
.s-c{display:inline-flex;align-items:center;gap:2px;background:#e8f0f6;border-radius:999px;padding:2px 4px 2px 12px;font-size:15px}.s-c.a{background:#dceafa}
.s-c button{font:inherit;font-size:13px;border:0;background:none;color:#9b1c14;min-width:34px;min-height:34px;cursor:pointer;border-radius:999px}
.s-ad{border:2px solid #e1e8ee;border-radius:12px;padding:10px;margin:4px 0 8px}
.s-lc{list-style:none;margin:8px 0;padding:0;max-height:min(46vh,420px);overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));column-gap:16px}
.s-lc li{border-bottom:1px solid #e1e8ee}.s-lc label{display:flex;gap:10px;align-items:center;min-height:44px;cursor:pointer}.s-lc input{width:24px;min-height:24px;margin:0;flex:none}.s-lc small{color:#4f6070}
.s-np>summary{cursor:pointer;font-weight:700;color:#0e3d61;padding:8px 0}
.s-m{color:#4f6070;font-size:15px;margin:6px 0 0}.s-m a{color:#0e3d61;font-weight:700}.s-sy.ko{color:#9b1c14;font-weight:700}
.ses :focus-visible{outline:3px solid #e09a1a;outline-offset:2px}
@media(max-width:520px){.s-2{grid-template-columns:1fr}}
</style>`);
const MOD=R.dataset.module||"",KEY="atir-equipe",JK="portail-session-jour";
const $=s=>R.querySelector(s);
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),uid=()=>Math.random().toString(36).slice(2,9),nrm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[^a-z]/g,"");
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"),jour=s=>{const[a,b,c]=s.split("-");return new Date(+a,b-1,+c)},fr=d=>d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
const okMail=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s),cap=s=>s.trim().replace(/\s+/g," ").replace(/(^|[\s-])(\p{L})(\p{L}*)/gu,(m,a,b,c)=>a+b.toUpperCase()+c.toLowerCase());
const same=(a,b)=>nrm(a.p)===nrm(b.p)&&nrm(a.n)===nrm(b.n),okD=s=>/^\d{4}-\d\d-\d\d$/.test(s||"")?s:"",okI=s=>/^\w{1,12}$/.test(s||"")?s:"";
const auj=()=>iso(new Date());
/* formateurs prévus (Sylvain, 23/12) : mis sur les sessions de ces dates si le champ est vide ou n'a pas été modifié depuis ; un changement fait après reste */
const FOP={"2026-12-28":"Emmanuel Marteau, Sylvain Bonnal","2026-12-29":"Emmanuel Marteau, Sylvain Bonnal","2026-12-30":"Emmanuel Marteau, Sylvain Bonnal"},FOT=Date.UTC(2026,11,23,7);
const formateursPrevus=()=>{let n=0;D.l.forEach(f=>{const v=FOP[f.d];if(v&&f.fo!==v&&(!f.fo||(f.u||0)<FOT)){f.fo=v;f.u=Date.now();n++}});return n};
/* ===== COMMUN : identique dans la page et dans le programme Google (Apps Script) ===== */
/* tout ce qui arrive (fichier, lien, Google) est vérifié avant d'entrer dans la liste */
function propre(o){const t=(v,k)=>String(v==null?"":v).slice(0,k),num=v=>Number.isFinite(v)?v:0,pers=x=>({id:okI(x&&x.id)||uid(),p:t(x&&x.p,20).trim(),n:t(x&&x.n,30).trim(),e:okMail(t(x&&x.e,90))?x.e:"",r:x&&["agent","med"].includes(x.r)?x.r:"ide"});
 if(!o||!Array.isArray(o.s)||!Array.isArray(o.l))throw 0;
 return {cur:okI(o.cur),x:(Array.isArray(o.x)?o.x:[]).filter(z=>z&&okI(z.id)&&Number.isFinite(z.t)).slice(0,5000).map(z=>({id:z.id,t:z.t})),
  s:o.s.slice(0,2000).map(x=>Object.assign(pers(x),{u:num(x&&x.u),dep:okD(x&&x.dep)})).filter(x=>x.p),
  l:o.l.slice(0,1000).filter(f=>f&&okI(f.id)&&okD(f.d)&&Array.isArray(f.p)).map(f=>({id:f.id,d:f.d,q:okD(f.q),qs:okD(f.qs),t:/^https?:/i.test(f.t||"")?"":t(f.t,40),fo:/^https?:/i.test(f.fo||"")?"":t(f.fo,60),m:["1","2"].includes(f.m)?f.m:"",u:num(f.u),p:f.p.slice(0,200).map(x=>Object.assign(pers(x),{q1:okD(x&&x.q1),q2:okD(x&&x.q2),qe:okD(x&&x.qe)})).filter(x=>x.p)}))}}
/* fusion de B dans A : la fiche modifiée le plus récemment gagne ; rien n'est effacé, sauf ce qui a été retiré exprès (A.x) */
function fusionner(A,B){A.s=A.s||[];A.l=A.l||[];A.x=A.x||[];const M={};
 (B.x||[]).forEach(z=>{const y=A.x.find(w=>w.id===z.id);if(!y)A.x.push(z);else if(z.t>y.t)y.t=z.t});
 B.s.forEach(b=>{const a=A.s.find(x=>x.id===b.id)||A.s.find(x=>same(x,b));if(!a){A.s.push(b);M[b.id]=b.id;return}M[b.id]=a.id;const e=a.e;if(b.u>(a.u||0))Object.assign(a,b,{id:a.id,e:b.e||e});else if(!a.e)a.e=b.e});
 B.l.forEach(b=>{b.p.forEach(x=>x.id=M[x.id]||x.id);const a=A.l.find(x=>x.id===b.id);if(!a){A.l.push(b);return}const au=a.u||0,bu=b.u||0;
  if(bu>au)Object.assign(a,{d:b.d,q:b.q,qs:b.qs,t:b.t,m:b.m,fo:b.fo,u:b.u,p:b.p});
  else if(bu===au)b.p.forEach(x=>{const y=a.p.find(z=>z.id===x.id);if(!y)a.p.push(x);else["q1","q2","qe"].forEach(k=>{y[k]=y[k]||x[k]||""})})});
 const X={};A.x.forEach(z=>X[z.id]=z.t);
 A.s=A.s.filter(s=>!(X[s.id]>=(s.u||0)));A.l=A.l.filter(f=>!(X[f.id]>=(f.u||0))&&(f.p.length||f.u||f.qs||f.q||f.t));return A}
/* ===== fin COMMUN ===== */
let D={cur:"",l:[],s:[]};
const lit=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.l)){D=s;if(!Array.isArray(D.s))D.s=[]}}catch(e){}};lit();
const fusion=B=>fusionner(D,B);
const modN=f=>f.m?"Module "+f.m:/module\s*([12])/i.test(f.t||"")?"Module "+f.t.match(/module\s*([12])/i)[1]:"Modules 1 et 2";
const nomF=f=>jour(f.d).toLocaleDateString("fr-FR")+" · "+(f.t||modN(f));
const F=()=>D.l.find(x=>x.id===D.cur)||null;
const j15=f=>{const d=jour(f.d);d.setDate(d.getDate()+15);return iso(d)},qp=f=>okD(f.q)||j15(f),AF=()=>window.AFaire;
const bouge=f=>{f.u=Date.now()};
const alpha=(a,b)=>(a.n||a.p).localeCompare(b.n||b.p,"fr")||a.p.localeCompare(b.p,"fr");
function miroir(){D.l.forEach(f=>f.p.forEach(x=>{const s=D.s.find(y=>y.id===x.id);if(s)Object.assign(x,{p:s.p,n:s.n,e:s.e,r:s.r})}))}
/* simulateur iM60 : liste « Présents aujourd'hui » (comme l'espace formateur) */
function simu(){try{const f=F();if(!f)return;const day=Object.assign({date:"",title:"",learners:[],sessions:[],notes:"",evo:""},JSON.parse(localStorage.getItem("im60_day")||"null")||{}),L=f.p.map(p=>({name:(p.p+" "+(p.n||"")).trim(),pro:p.r==="agent"?"AS":"IDE"})),old=D.im||[];
 const reste=day.learners.filter(x=>!old.includes(x.name)&&!L.some(y=>nrm(y.name)===nrm(x.name)));
 day.learners=L.map(y=>({id:(day.learners.find(x=>nrm(x.name)===nrm(y.name))||{}).id||uid(),...y})).concat(reste);if(!day.sessions.length)day.date=f.d;
 D.im=L.map(x=>x.name);localStorage.setItem("im60_day",JSON.stringify(day))}catch(e){}}
/* avant d'écrire, on reprend ce qu'un autre onglet (espace formateur) a enregistré */
function save(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.s)&&o.maj!==D.maj){const c=D.cur;fusion(propre(o));D.cur=c}}catch(e){}
 miroir();simu();D.maj=Date.now();try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){etat("Cet appareil n’enregistre pas la liste (navigation privée ?).","ko")}draw();if(!SYNC_EN)planSync()}
/* ---------- liste commune Google (même programme que l'espace formateur) ---------- */
let SY={u:"",k:""},SYNC_EN=false,syT=0,syEn=false,syRe=false;try{SY=Object.assign(SY,JSON.parse(localStorage.getItem("atir-sync")||"{}"))}catch(e){}
const etat=(t,c)=>{const e=$(".s-sy");if(e){e.textContent=t;e.className="s-sy"+(c?" "+c:"")}};
function planSync(){if(!SY.u)return;clearTimeout(syT);syT=setTimeout(sync,1500)}
async function sync(){if(!SY.u)return;if(syEn){syRe=true;return}syEn=true;etat("⟳ Liste commune : synchronisation…");
 try{const r=await fetch(SY.u,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({cle:SY.k,d:{s:D.s,l:D.l,x:D.x||[]}})}),j=await r.json();
  if(!j||!j.ok)throw j&&(j.err==="cle"||j.err==="lecture")?j.err:"x";const c=D.cur;fusion(propre(j.d));D.cur=D.l.some(f=>f.id===c)?c:D.cur;const nf=formateursPrevus();SYNC_EN=true;save();SYNC_EN=false;if(nf)syRe=true;
  etat("✓ Liste commune à jour à "+new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}))}
 catch(e){etat(e==="cle"?"⚠ Liste commune : clé refusée (espace formateur, onglet Sauvegarde).":e==="lecture"?"⚠ Le tableau Google n’a pas pu être relu : rien n’y a été écrit.":"⚠ Liste commune injoignable : les changements partiront à la prochaine connexion.","ko")}
 syEn=false;if(syRe){syRe=false;planSync()}}
/* ---------- choix par défaut en début de journée : la formation d'aujourd'hui (du bon module si possible) ---------- */
const valide=()=>{try{return localStorage.getItem(JK)===auj()}catch(e){return false}};
function choixDuJour(){const t=auj(),A=D.l.filter(f=>f.d===t),f=F();if(f&&f.d===t)return;
 const b=JOURF.choix(A,MOD);if(b)D.cur=b.id}
/* 29/12 : à l'ouverture, une formation en cours passe devant ; une formation terminée laisse la place à la suivante du jour */
function apresFin(){const f=F(),A=JOURF.duJour(D.l,MOD),c=A.find(x=>x.id===JOURF.enCours());if(c){D.cur=c.id;return}if(f&&f.d===auj()&&JOURF.finie(f)&&A.some(x=>!JOURF.finie(x)))D.cur=JOURF.choix(A,MOD).id}
/* ---------- affichage ---------- */
R.innerHTML=`<details class="ses"><summary><span class="s-h">1 · La session du jour</span><span class="s-r"></span><span class="s-o" aria-hidden="true"></span></summary>
<div class="s-b">
<label class="s-l">Formation<select class="s-fs"></select></label>
<button type="button" class="s-ln s-nf">+ Nouvelle formation aujourd’hui (module ${esc(MOD||"1 et 2")})</button>
<div class="s-2"><label class="s-l">Formateurs<input class="s-fa" maxlength="60" placeholder="Laure, Emmanuel" autocomplete="off"></label><label class="s-l">Nom<input class="s-ft" maxlength="40" placeholder="Module ${esc(MOD||"1")} matin" autocomplete="off"></label></div>
<p class="s-pt"></p><div class="s-pp"></div>
<button type="button" class="s-bt s-ch" aria-expanded="false">Ajouter ou retirer des participants</button>
<div class="s-ad" hidden><input class="s-rc" type="search" autocomplete="off" placeholder="Rechercher un salarié" aria-label="Rechercher un salarié"><ul class="s-lc"></ul>
<details class="s-np"><summary>Personne absente de la liste</summary><div class="s-2"><label class="s-l">Prénom<input class="s-ip" maxlength="20" autocomplete="off" autocapitalize="words"></label><label class="s-l">Nom<input class="s-in" maxlength="30" autocomplete="off" autocapitalize="words"></label></div>
<div class="s-2"><label class="s-l">Profil<select class="s-ro"><option value="ide">Infirmier(e)</option><option value="agent">Agent</option></select></label><button type="button" class="s-bt s-na">Ajouter</button></div><p class="s-m">L’e-mail se complète ensuite dans l’espace formateur.</p></details></div>
<div class="s-qz"><div class="s-2"><label class="s-l">Quiz à envoyer le<input type="date" class="s-qp"></label><button type="button" class="s-bt s-pq">📅 Programmer l’envoi du quiz</button></div><p class="s-qi s-m"></p></div>
<button type="button" class="s-bt s-pri s-ok">C’est bon pour aujourd’hui</button>
<p class="s-m"><span class="s-sy"></span> <a href="formateur.html">Espace formateur</a> : e-mails, quiz, historique.</p>
</div></details>`;
const ses=$(".ses");
function draw(){const f=F(),T=D.l.slice().sort(JOURF.cmp),t=auj();
 $(".s-fs").innerHTML=(f?"":'<option value="">— Choisir la formation —</option>')+T.map(x=>`<option value="${x.id}"${x===f?" selected":""}>${JOURF.marque(x)}${esc(nomF(x))}${x.d===t?" (aujourd’hui)":""}${x.fo?" · "+esc(x.fo):""} · ${x.p.length} pers.</option>`).join("");
 const n=f?f.p.length:0;
 $(".s-r").innerHTML=f?`<b>${esc(f.t||modN(f))}</b> · ${f.d===t?"aujourd’hui":esc(jour(f.d).toLocaleDateString("fr-FR"))} · ${n} participant${n>1?"s":""}${f.fo?" · "+esc(f.fo):""}`:"Aucune formation choisie";
 $(".s-r").classList.toggle("s-wa",!!f&&f.d!==t);
 if(document.activeElement!==$(".s-fa"))$(".s-fa").value=f?f.fo||"":"";if(document.activeElement!==$(".s-ft"))$(".s-ft").value=f?f.t||"":"";
 [".s-fa",".s-ft",".s-ch"].forEach(s=>$(s).disabled=!f);
 $(".s-pt").innerHTML=f?(f.d!==t?`<span class="s-al">Cette formation est datée du ${esc(fr(jour(f.d)))}, pas d’aujourd’hui.</span> `:"")+`<b>${n} participant${n>1?"s":""}</b>`:'<span class="s-m">Choisissez la formation du jour, ou créez-la.</span>';
 $(".s-pp").innerHTML=f?f.p.slice().sort(alpha).map(p=>`<span class="s-c${p.r==="agent"?" a":""}">${esc(p.p)} ${esc(p.n)}<button type="button" data-de="${p.id}" aria-label="Retirer ${esc(p.p)} ${esc(p.n)}">✕</button></span>`).join(""):"";
 drawQ();drawL()}
function drawQ(){const f=F(),z=$(".s-qz");z.hidden=!f;if(!f)return;const d=qp(f),dd=jour(d).toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
 if(document.activeElement!==$(".s-qp"))$(".s-qp").value=d;$(".s-qp").disabled=!!f.qs;
 const prog=AF()&&AF().aQuiz(f.id);$(".s-pq").hidden=!!f.qs||!!prog;$(".s-pq").disabled=!AF();
 $(".s-qi").innerHTML=f.qs?`<b>✓ Quiz ${f.qs>auj()?"programmé dans Gmail pour le":"envoyé le"} ${esc(jour(f.qs).toLocaleDateString("fr-FR"))}.</b>`:prog?`<b>✓ Envoi programmé</b> pour le ${esc(dd)}, dans la liste À faire. <button type="button" class="s-va">Voir la liste</button>`:`Pas encore programmé. Il le sera aussi en touchant « C’est bon pour aujourd’hui ».`}
function drawL(){const f=F();if(!f||$(".s-ad").hidden)return;const q=nrm($(".s-rc").value);
 const A=D.s.filter(x=>(!x.dep||f.p.some(y=>y.id===x.id))&&(!q||nrm(x.p+x.n).includes(q)||nrm(x.n+x.p).includes(q))).sort(alpha);
 $(".s-lc").innerHTML=A.map(x=>`<li><label><input type="checkbox" data-c="${x.id}"${f.p.some(y=>y.id===x.id)?" checked":""}><span>${esc(x.p)} ${esc(x.n)} <small>${x.r==="agent"?"Agent":x.r==="med"?"Médecin":"Infirmier(e)"}</small></span></label></li>`).join("")||`<li class="s-m">${D.s.length?"Aucun nom trouvé.":"La liste des salariés est vide sur cet appareil."}</li>`}
/* ---------- actions ---------- */
$(".s-fs").onchange=e=>{if(!e.target.value)return;const x=D.l.find(y=>y.id===e.target.value);if(!e.jf&&!JOURF.permis(x)){draw();return}D.cur=e.target.value;save()};
$(".s-nf").onclick=()=>{const t=auj(),z=D.l.slice().sort((a,b)=>b.d.localeCompare(a.d))[0],f={id:uid(),d:t,fo:FOP[t]||z&&z.fo||"",t:MOD?"Module "+MOD:"",m:MOD,q:"",qs:"",p:[],u:Date.now()};D.l.push(f);D.cur=f.id;save();$(".s-ad").hidden=false;$(".s-ch").setAttribute("aria-expanded","true");drawL();$(".s-rc").focus()};
$(".s-fa").onchange=e=>{const f=F();if(!f)return;f.fo=e.target.value.trim().slice(0,60);bouge(f);save()};
$(".s-ft").onchange=e=>{const f=F();if(!f)return;f.t=e.target.value.trim().slice(0,40);bouge(f);save()};
$(".s-ch").onclick=()=>{const h=!$(".s-ad").hidden;$(".s-ad").hidden=h;$(".s-ch").setAttribute("aria-expanded",String(!h));if(!h){$(".s-rc").value="";drawL();$(".s-rc").focus()}};
$(".s-rc").oninput=drawL;
$(".s-lc").onchange=e=>{const id=e.target.dataset.c,f=F();if(!id||!f)return;if(e.target.checked){const s=D.s.find(x=>x.id===id);if(s&&!f.p.some(x=>x.id===id))f.p.push({id:s.id,p:s.p,n:s.n,e:s.e,r:s.r})}else f.p=f.p.filter(x=>x.id!==id);bouge(f);save();const c=R.querySelector('.s-lc [data-c="'+id+'"]');if(c)c.focus({preventScroll:true})};
$(".s-pp").onclick=e=>{const b=e.target.closest("[data-de]"),f=F();if(!b||!f)return;if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Retirer ?";setTimeout(()=>{if(b.isConnected){b.dataset.ok="";b.textContent="✕"}},3000);return}f.p=f.p.filter(x=>x.id!==b.dataset.de);bouge(f);save()};
$(".s-na").onclick=()=>{const f=F();if(!f)return;const p=cap($(".s-ip").value).slice(0,20),n=cap($(".s-in").value).slice(0,30),r=$(".s-ro").value;if(!p){$(".s-ip").focus();return}
 let o=D.s.find(x=>same(x,{p,n}));if(!o){o={id:uid(),p,n,e:"",r,u:Date.now()};D.s.push(o)}
 if(!f.p.some(x=>x.id===o.id)){f.p.push({id:o.id,p:o.p,n:o.n,e:o.e,r:o.r});bouge(f)}$(".s-ip").value=$(".s-in").value="";save();$(".s-ip").focus()};
$(".s-qp").onchange=e=>{const f=F(),v=okD(e.target.value);if(!f||!v)return;f.q=v;bouge(f);save()};
const programme=()=>{const f=F();if(!f||f.qs||!AF())return false;AF().quiz(f);drawQ();return true};
$(".s-pq").onclick=programme;
$(".s-qi").onclick=e=>{if(e.target.closest(".s-va")&&AF()){const f=F();AF().ouvre(f&&f.m||MOD)}};
$(".s-ok").onclick=()=>{if(!F()){$(".s-fs").focus();return}if(F().p.length)programme();try{localStorage.setItem(JK,auj())}catch(e){}$(".s-ad").hidden=true;$(".s-ch").setAttribute("aria-expanded","false");ses.open=false;ses.querySelector("summary").focus()};
addEventListener("storage",e=>{if(e.key!==KEY||!e.newValue)return;try{const o=JSON.parse(e.newValue);if(o&&Array.isArray(o.s)){const c=D.cur;fusion(propre(o));D.maj=o.maj;D.im=o.im;D.cur=D.l.some(f=>f.id===c)?c:o.cur;draw()}}catch(x){}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});
/* ouverte tant que la session n'est pas validée aujourd'hui, repliée ensuite */
const c0=D.cur,nf0=formateursPrevus();if(!valide())choixDuJour();apresFin();
if(D.cur!==c0||nf0)try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}
ses.open=!valide();draw();addEventListener("load",drawQ);
etat(SY.u?"":"Cet appareil n’est pas relié à la liste commune.");sync();
})();
