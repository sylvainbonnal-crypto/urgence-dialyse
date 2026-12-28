/* Liste « À faire » des formateurs (comme Google Keep) : une liste par module et une liste générale.
   Bouton flottant en bas à droite. Notes tapées ou dictées (micro), catégories, date « pour le », coches, copie et mail.
   Envoi du quiz programmé : une note par formation (id « q-<formation> »), avec le lien qui ouvre l'envoi dans l'espace formateur ;
   elle se coche toute seule quand le quiz est noté envoyé. Rappel possible dans l'agenda du téléphone.
   Utilisation : <script src="a-faire.js" data-liste="1"></script>  (1, 2 ou g = générale) ; data-cote="gauche" : bouton et panneau à gauche (accueil)
   Stockage : atir-a-faire sur l'appareil ; partagé entre formateurs par la liste commune Google (programme version 5 et plus).
   Une note supprimée devient une « tombe » (del) pour que la suppression parte aussi chez les autres. */
(()=>{
const ME=document.currentScript,DEF=(ME&&ME.dataset.liste)||"g",KEY="atir-a-faire",GA=!!(ME&&ME.dataset.cote==="gauche"),TOUT=!!(ME&&ME.dataset.tout==="1"),PAGE=!!(ME&&ME.dataset.page==="1");
const LISTES={"1":"Module 1","2":"Module 2",g:"Générale"},ORDRE=TOUT?["t","1","2","g"]:DEF==="g"?["g","1","2"]:[DEF,"g",DEF==="1"?"2":"1"],NOMS=Object.assign({t:"Tout"},LISTES);
const CATS={cor:["Corriger","#b3261e","#fbe0dd"],mod:["Modifier","#7a4a00","#fdeccb"],rec:["Rechercher","#0e5a8a","#dcecf8"],env:["Envoyer","#14603a","#d9f2e3"],aut:["Autre","#4f6070","#e8eef3"]};
const SITE=/github\.io$/.test(location.hostname)?new URL(".",location.href.split("#")[0]).href:"https://sylvainbonnal-crypto.github.io/urgence-dialyse/";
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"),jour=s=>{const[a,b,c]=s.split("-");return new Date(+a,b-1,+c)};
const okD=s=>/^\d{4}-\d\d-\d\d$/.test(s||"")?s:"",okI=s=>/^\w{1,12}$/.test(s||"")?s:"",num=v=>Number.isFinite(v)?v:0;
/* même contrôle que le programme Google */
const okAF=a=>(Array.isArray(a)?a:[]).slice(0,3000).filter(z=>z&&/^[\w-]{1,40}$/.test(z.id||"")).map(z=>({id:z.id,l:["1","2","g"].includes(z.l)?z.l:"g",x:z.del?"":String(z.x||"").slice(0,2000),c:CATS[z.c]?z.c:"",t:num(z.t),u:num(z.u)||num(z.t),f:num(z.f),d:!!z.d,del:!!z.del,e:okD(z.e),fid:okI(z.fid)}));
const fusionAF=(A,B)=>{const M={};A.forEach(z=>M[z.id]=z);B.forEach(z=>{const a=M[z.id];if(!a||z.u>a.u)M[z.id]=z});const vx=Date.now()-90*864e5;return Object.values(M).filter(z=>!(z.del&&z.u<vx))};
let L=[],cur=(PAGE&&(()=>{try{return localStorage.getItem("atir-notes-liste")}catch(e){}})())||(TOUT?"t":DEF),cat="",edit="";
const lit=()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||"null");L=okAF(o&&o.i)}catch(e){L=[]}};
const ecrit=quiet=>{try{localStorage.setItem(KEY,JSON.stringify({v:2,i:L}))}catch(e){}if(!quiet)planSync()};
const vis=()=>L.filter(x=>!x.del);
lit();
/* formations de l'espace formateur (pour les notes « envoyer le quiz ») */
const forms=()=>{try{const D=JSON.parse(localStorage.getItem("atir-equipe")||"null");return D&&Array.isArray(D.l)?D.l:[]}catch(e){return []}};
const j15=f=>{const d=jour(f.d);d.setDate(d.getDate()+15);return iso(d)};
const echeance=x=>{if(x.fid){const f=forms().find(y=>y.id===x.fid);if(f)return okD(f.q)||j15(f)}return x.e};
/* le quiz est noté envoyé dans l'espace formateur : la note se coche toute seule */
function auto(){const F=forms();let k=0;L.forEach(x=>{if(x.del||x.d||!x.fid)return;const f=F.find(y=>y.id===x.fid);if(f&&(f.qs||f.p.length&&f.p.every(p=>p.qe))){x.d=true;x.f=Date.now();x.u=Date.now();k++}});if(k)ecrit()}
document.head.insertAdjacentHTML("beforeend",`<style>
.af-fab{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:8;display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:10px 18px;border-radius:999px;border:0;background:#ffd27a;color:#11202d;font:700 17px "Atkinson Hyperlegible",system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);cursor:pointer}
.af-fab b{background:#11202d;color:#fff;border-radius:999px;min-width:26px;padding:0 7px;font-size:14px;line-height:24px;text-align:center}.af-fab b.r{background:#b3261e}
.af-p{position:fixed;top:0;right:0;bottom:0;z-index:9;width:min(460px,100vw);background:#f4f7fa;color:#11202d;box-shadow:-10px 0 40px rgba(0,0,0,.35);display:flex;flex-direction:column;font:16px/1.45 "Atkinson Hyperlegible",system-ui,sans-serif}
.af-p[hidden],.af-fab[hidden]{display:none}
.af-hd{display:flex;align-items:center;gap:8px;padding:12px 14px;background:#0e3d61;color:#fff}
.af-hd h2{flex:1;display:block;margin:0;font:800 22px Archivo,sans-serif;letter-spacing:0;text-transform:none;color:#fff}.af-hd h2::before{display:none}
.af-hd small{display:block;font:400 13px "Atkinson Hyperlegible",sans-serif;color:#cfe2f0}
.af-x{font:inherit;font-size:22px;min-width:48px;min-height:48px;border:0;border-radius:10px;background:rgba(255,255,255,.12);color:#fff;cursor:pointer}
.af-tb{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:10px 14px 0}
.af-tb button{font:inherit;font-weight:700;font-size:15px;min-height:44px;border-radius:10px;border:2px solid #cfdae3;background:#fff;color:#0e3d61;cursor:pointer;padding:4px}
.af-tb.af-4{grid-template-columns:repeat(4,1fr)}.af-tg.af-tl{background:#0e3d61;color:#fff}
.af-tb button[aria-selected=true]{background:#0e3d61;border-color:#0e3d61;color:#fff}
.af-ad{margin:10px 14px 0;background:#fff;border-radius:14px;padding:10px;box-shadow:0 2px 8px rgba(0,0,0,.08)}
.af-ad textarea{display:block;width:100%;box-sizing:border-box;font:inherit;min-height:64px;max-height:40vh;resize:vertical;border:0;outline:0;padding:4px;margin:0;color:#11202d;background:transparent}
.af-ct{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0;align-items:center}
.af-ct button{font:inherit;font-size:14px;font-weight:700;min-height:36px;padding:2px 11px;border-radius:999px;border:2px solid var(--b);background:#fff;color:var(--f);cursor:pointer}
.af-ct button[aria-pressed=true]{background:var(--b)}
.af-dt{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:700;color:#0e3d61;margin:0 0 8px}
.af-dt input{font:inherit;font-size:15px;min-height:38px;width:auto;display:inline-block;margin:0;padding:2px 8px;border:2px solid #cfdae3;border-radius:8px;background:#fff;color:#11202d}
.af-ac{display:grid;grid-template-columns:1fr 1.4fr;gap:8px}
.af-ac button,.af-ft button{font:inherit;font-weight:700;min-height:48px;border-radius:11px;border:2px solid #0e3d61;background:#fff;color:#0e3d61;cursor:pointer;padding:6px 10px}
.af-ac .af-go{background:#0e3d61;color:#fff}
.af-mic[aria-pressed=true]{background:#b3261e!important;border-color:#b3261e!important;color:#fff!important}
.af-st{font-size:14px;color:#4f6070;margin:6px 2px 0;min-height:1em}
.af-ls{flex:1;overflow:auto;padding:10px 14px}
.af-ls ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.af-it{background:#fff;border-radius:12px;padding:8px 8px 8px 4px;display:flex;gap:4px;align-items:flex-start;box-shadow:0 1px 4px rgba(0,0,0,.08);border:0;border-left:5px solid var(--b,#cfdae3)}
.af-it input[type=checkbox]{width:26px;height:26px;min-height:0;padding:0;display:block;margin:9px 8px 0 8px;flex:none;accent-color:#1d7a4c;cursor:pointer}
.af-bd{flex:1;min-width:0}
.af-tx{overflow-wrap:anywhere;white-space:pre-wrap;padding:8px 0 2px;cursor:text}
.af-tx small{display:block;white-space:normal;color:#4f6070;font-size:13px;margin-top:3px}
.af-tg{display:inline-block;font-size:12px;font-weight:700;border-radius:6px;padding:0 6px;margin-right:6px;background:var(--b);color:var(--f)}
.af-ec{display:inline-block;font-size:13px;font-weight:700;border-radius:6px;padding:1px 7px;margin:4px 0 0;background:#e8f0f6;color:#0e3d61}.af-ec.r{background:#b3261e;color:#fff}.af-ec.j{background:#ffd27a;color:#11202d}
.af-lk{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:4px}
.af-lk a,.af-lk button{font:inherit;font-size:14px;font-weight:700;color:#0e3d61;background:none;border:0;padding:6px 0;min-height:36px;cursor:pointer;text-decoration:underline}
.af-it.ok .af-tx{text-decoration:line-through;color:#6b7c8a}
.af-it textarea{display:block;width:100%;box-sizing:border-box;margin:0;font:inherit;min-height:70px;border:2px solid #cfdae3;border-radius:8px;padding:6px}
.af-dl{font:inherit;font-size:14px;border:0;background:none;color:#b3261e;min-width:44px;min-height:44px;cursor:pointer;border-radius:8px;padding:0}
.af-ls details{margin-top:14px}.af-ls summary{cursor:pointer;font-weight:700;color:#0e3d61;padding:8px 0}
.af-vd{color:#4f6070;text-align:center;padding:20px 6px}
.af-ft{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 14px max(12px,env(safe-area-inset-bottom));background:#fff;border-top:1px solid #dfe6ec}
.af-ln{font:inherit;border:0;background:none;color:#b3261e;text-decoration:underline;min-height:44px;cursor:pointer}
.af-p :focus-visible,.af-fab:focus-visible{outline:3px solid #e09a1a;outline-offset:2px}
.af-g.af-fab{right:auto;left:max(16px,env(safe-area-inset-left))}.af-g.af-p{right:auto;left:0;box-shadow:10px 0 40px rgba(0,0,0,.35)}
.af-pg.af-fab,.af-pg .af-x{display:none}.af-pg.af-p{left:0;right:0;width:auto;box-shadow:none}.af-pg .af-tb,.af-pg .af-ad,.af-pg .af-ls{width:100%;max-width:760px;box-sizing:border-box;margin-left:auto;margin-right:auto}.af-pg .af-ad{width:calc(100% - 28px)}
.af-qr{position:fixed;inset:0;z-index:60;background:rgba(10,20,30,.95);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:18px;text-align:center;font:18px/1.4 "Atkinson Hyperlegible",system-ui,sans-serif}.af-qr svg{width:min(52vh,80vw);height:auto;background:#fff;border-radius:12px}.af-qr p{margin:0;max-width:34em}.af-qr button{font:inherit;font-weight:700;min-height:50px;padding:8px 22px;border-radius:11px;border:0;background:#ffd27a;color:#11202d;cursor:pointer}
</style>`);
document.body.insertAdjacentHTML("beforeend",`<button type="button" class="af-fab${GA?" af-g":""}${PAGE?" af-pg":""}" aria-haspopup="dialog" aria-controls="af-p">📝 À faire <b class="af-n"></b></button>
<div class="af-p${GA?" af-g":""}${PAGE?" af-pg":""}" id="af-p" role="dialog" aria-modal="false" aria-labelledby="af-t" hidden>
<div class="af-hd"><h2 id="af-t">À faire<small class="af-sy"></small></h2><button type="button" class="af-x" aria-label="Fermer">✕</button></div>
<div class="af-tb${TOUT?" af-4":""}" role="tablist">${ORDRE.map(k=>`<button type="button" role="tab" data-l="${k}"></button>`).join("")}</div>
<div class="af-ad"><textarea class="af-in" rows="2" placeholder="Une correction, une recherche, un envoi…" aria-label="Nouvelle note"></textarea>
<div class="af-ct" aria-label="Catégorie">${Object.entries(CATS).map(([k,c])=>`<button type="button" data-c="${k}" aria-pressed="false" style="--f:${c[1]};--b:${c[2]}">${c[0]}</button>`).join("")}</div>
<label class="af-dt">📅 Pour le <input type="date" class="af-de" aria-label="Pour le (facultatif)"></label>
<div class="af-ac"><button type="button" class="af-mic" aria-pressed="false">🎤 Dicter</button><button type="button" class="af-go">Ajouter</button></div>
<p class="af-st" role="status"></p></div>
<div class="af-ls"></div>
<div class="af-ft"><button type="button" class="af-cp">Copier la liste</button><button type="button" class="af-ml">Envoyer par mail</button>${PAGE?"":`<button type="button" class="af-tl2" style="grid-column:1/-1">📱 Noter depuis mon téléphone</button>`}</div>
</div>`);
const P=document.getElementById("af-p"),q=s=>P.querySelector(s),fab=document.querySelector(".af-fab"),IN=q(".af-in");
const quand=t=>{const d=new Date(t);return d.toLocaleDateString("fr-FR",{day:"numeric",month:"short"})+" · "+d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}).replace(":"," h ")};
const de=k=>vis().filter(x=>k==="t"||x.l===k),dest=()=>cur==="t"?"g":cur;
const retard=x=>{const e=echeance(x);return !x.d&&e&&e<=iso(new Date())};
function ecTag(x){const e=echeance(x);if(!e||x.d)return "";const t=iso(new Date()),n=Math.round((jour(e)-jour(t))/864e5),d=jour(e).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"});
 return `<span class="af-ec${n<0?" r":n===0?" j":""}">📅 ${n<0?"en retard : prévu le "+d:n===0?"aujourd’hui":n===1?"demain":"le "+d}</span>`}
function draw(){const A=de(cur),aF=A.filter(x=>!x.d).sort((a,b)=>(echeance(a)||"9").localeCompare(echeance(b)||"9")||b.t-a.t),F=A.filter(x=>x.d).sort((a,b)=>(b.f||0)-(a.f||0));
 const mine=de(TOUT?"t":DEF).filter(x=>!x.d),rt=vis().filter(retard).length,nb=fab.querySelector(".af-n");nb.textContent=mine.length+(rt?" · "+rt+" ⚠":"");nb.classList.toggle("r",!!rt);
 P.querySelectorAll(".af-tb button").forEach(b=>{const k=b.dataset.l,n=de(k).filter(x=>!x.d).length;b.textContent=NOMS[k]+(n?" ("+n+")":"");b.setAttribute("aria-selected",String(k===cur))});
 const it=x=>{const c=CATS[x.c];return `<li class="af-it${x.d?" ok":""}" style="${c?`--b:${c[2]};--f:${c[1]}`:""}"><input type="checkbox" data-k="${x.id}"${x.d?" checked":""} aria-label="Fait"><div class="af-bd">`+
  (edit===x.id?`<textarea data-e="${x.id}" aria-label="Modifier la note">${esc(x.x)}</textarea>`:`<div class="af-tx" data-m="${x.id}" tabindex="0" role="button" aria-label="Modifier : ${esc(x.x)}">${cur==="t"?`<span class="af-tg af-tl">${LISTES[x.l]}</span>`:""}${c?`<span class="af-tg">${c[0]}</span>`:""}${esc(x.x)}<small>${quand(x.t)}${x.d&&x.f?" · fait le "+quand(x.f):""}</small></div>`)+
  ecTag(x)+(x.fid||echeance(x)&&!x.d?`<div class="af-lk">${x.fid?`<a href="${SITE}formateur.html#o=${x.fid}">Ouvrir l’envoi du quiz →</a>`:""}${echeance(x)&&!x.d?`<button type="button" data-ag="${x.id}">🔔 Rappel dans l’agenda</button>`:""}</div>`:"")+
  `</div><button type="button" class="af-dl" data-s="${x.id}" aria-label="Supprimer">✕</button></li>`};
 q(".af-ls").innerHTML=(aF.length?`<ul>${aF.map(it).join("")}</ul>`:`<p class="af-vd">${cur==="t"?"Rien à faire.":"Rien à faire dans la liste "+esc(LISTES[cur].toLowerCase())+"."}</p>`)+
  (F.length?`<details${q(".af-ls details[open]")?" open":""}><summary>Faites (${F.length})</summary><ul>${F.map(it).join("")}</ul><button type="button" class="af-ln af-vf">Effacer les tâches faites</button></details>`:"");
 const e=q("[data-e]");if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}}
const ouvre=()=>{if(cur==="t")IN.placeholder="Nouvelle note (liste générale)…";else IN.placeholder="Une correction, une recherche, un envoi…";P.hidden=false;fab.hidden=true;auto();draw();IN.focus();sync()},ferme=()=>{stopMic();finEdit();P.hidden=true;fab.hidden=false;fab.focus()};
fab.onclick=ouvre;q(".af-x").onclick=ferme;
addEventListener("keydown",e=>{if(e.key==="Escape"&&!P.hidden){if(edit){edit="";draw()}else if(!PAGE)ferme()}});
q(".af-tb").onclick=e=>{const b=e.target.closest("[data-l]");if(!b)return;finEdit();cur=b.dataset.l;if(PAGE)try{localStorage.setItem("atir-notes-liste",cur)}catch(e){}IN.placeholder=cur==="t"?"Nouvelle note (liste générale)…":"Une correction, une recherche, un envoi…";draw()};
const setCat=c=>{cat=c;q(".af-ct").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.c===cat)))};
q(".af-ct").onclick=e=>{const b=e.target.closest("[data-c]");if(b)setCat(cat===b.dataset.c?"":b.dataset.c)};
const st=t=>q(".af-st").textContent=t;
function ajoute(){stopMic();const x=IN.value.trim();if(!x){IN.focus();return}lit();const t=Date.now();L.push({id:uid(),l:dest(),x:x.slice(0,2000),c:cat,t,u:t,f:0,d:false,del:false,e:okD(q(".af-de").value),fid:""});ecrit();
 IN.value="";q(".af-de").value="";setCat("");st("Ajouté dans la liste "+LISTES[dest()].toLowerCase()+".");draw();IN.focus()}
q(".af-go").onclick=ajoute;
IN.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();ajoute()}});
const maj=(id,fn)=>{lit();const y=L.find(z=>z.id===id);if(y){fn(y);y.u=Date.now();ecrit()}};
function finEdit(){const e=q("[data-e]");if(!e)return;const id=e.dataset.e,v=e.value.trim();edit="";const x=L.find(y=>y.id===id);if(x&&v&&v!==x.x)maj(id,y=>y.x=v.slice(0,2000))}
q(".af-ls").addEventListener("change",e=>{const id=e.target.dataset.k;if(!id)return;const c=e.target.checked;maj(id,y=>{y.d=c;y.f=c?Date.now():0});draw()});
q(".af-ls").addEventListener("click",e=>{const m=e.target.closest("[data-m]"),s=e.target.closest("[data-s]"),ag=e.target.closest("[data-ag]");
 if(m){finEdit();edit=m.dataset.m;draw();return}
 if(ag){const x=L.find(y=>y.id===ag.dataset.ag);if(x)agenda(x);return}
 if(s){if(!s.dataset.ok){s.dataset.ok=1;s.textContent="Supprimer ?";setTimeout(()=>{if(s.isConnected){s.dataset.ok="";s.textContent="✕"}},3000);return}maj(s.dataset.s,y=>{y.del=true;y.x=""});draw();return}
 const v=e.target.closest(".af-vf");if(v){if(!v.dataset.ok){v.dataset.ok=1;v.textContent="Toucher encore pour effacer";return}lit();const t=Date.now();L.forEach(y=>{if((cur==="t"||y.l===cur)&&y.d&&!y.del){y.del=true;y.x="";y.u=t}});ecrit();draw()}});
q(".af-ls").addEventListener("keydown",e=>{const m=e.target.closest("[data-m]");if(m&&(e.key==="Enter"||e.key===" ")){e.preventDefault();edit=m.dataset.m;draw();return}
 const t=e.target.closest("[data-e]");if(t&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();finEdit();draw()}});
q(".af-ls").addEventListener("focusout",e=>{const t=e.target.closest("[data-e]");if(t)setTimeout(()=>{if(edit===t.dataset.e&&document.activeElement!==t){finEdit();draw()}},150)});
/* rappel dans l'agenda du téléphone ou de l'ordinateur (fichier .ics, alarme le jour même à 8 h) */
function agenda(x){const e=echeance(x);if(!e)return;const d=jour(e),f=new Date(d);f.setDate(f.getDate()+1);const z=v=>iso(v).replace(/-/g,""),u=x.fid?SITE+"formateur.html#o="+x.fid:SITE;
 const pli=s=>s.replace(/(.{60})(?=.)/gu,"$1\r\n "),ic=s=>String(s).replace(/[\\;,]/g,m=>"\\"+m).replace(/\n/g,"\\n");
 const t=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//ATIR//Formation urgence//FR","BEGIN:VEVENT","UID:"+x.id+"@formation-urgence","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),"DTSTART;VALUE=DATE:"+z(d),"DTEND;VALUE=DATE:"+z(f),pli("SUMMARY:"+ic(x.x)),pli("DESCRIPTION:"+ic((x.fid?"Ouvrir l’envoi du quiz : ":"Formation urgence : ")+u)),pli("URL:"+u),"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+ic(x.x.slice(0,60)),"TRIGGER:PT8H","END:VALARM","END:VEVENT","END:VCALENDAR",""].join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/calendar"}));a.download="rappel-"+(x.fid?"quiz":"a-faire")+".ics";a.click();st("Ouvrez le fichier téléchargé pour ajouter le rappel à l’agenda.")}
/* texte de la liste (copie, mail) */
const texte=()=>{const A=de(cur).filter(x=>!x.d).sort((a,b)=>a.t-b.t);return (cur==="t"?"À faire · toutes les listes":"À faire · liste "+LISTES[cur].toLowerCase())+" · formation gestes d’urgence en dialyse\n\n"+(A.map(x=>{const e=echeance(x);return "☐ "+(cur==="t"?LISTES[x.l]+" · ":"")+(CATS[x.c]?"["+CATS[x.c][0]+"] ":"")+x.x+(e?" (pour le "+jour(e).toLocaleDateString("fr-FR")+")":"")+(x.fid?"\n   "+SITE+"formateur.html#o="+x.fid:"")}).join("\n")||"(rien)")};
q(".af-cp").onclick=()=>{const t=texte(),ok=()=>st("Liste copiée : collez-la où vous voulez.");(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(ok).catch(()=>{const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");ok()}catch(e){st("Copie impossible.")}a.remove()})};
q(".af-ml").onclick=()=>{location.href="mailto:?subject="+encodeURIComponent("À faire · formation urgence · "+NOMS[cur])+"&body="+encodeURIComponent(texte().replace(/\n/g,"\r\n"))};
/* dictée : reconnaissance vocale du navigateur (Chrome, Edge, Safari) */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,base="";
function stopMic(){if(rec){try{rec.stop()}catch(e){}}}
q(".af-mic").onclick=()=>{if(!SR){st("Dictée impossible dans ce navigateur : touchez la zone de texte puis le micro du clavier.");IN.focus();return}
 if(rec){stopMic();return}
 rec=new SR();rec.lang="fr-FR";rec.interimResults=true;rec.continuous=true;base=IN.value.trim();base=base?base+" ":"";
 const b=q(".af-mic");b.setAttribute("aria-pressed","true");b.textContent="⏹ Arrêter";st("Je vous écoute… parlez, puis touchez « Arrêter ».");
 rec.onresult=e=>{let fin="",prov="";for(let i=0;i<e.results.length;i++){const r=e.results[i];(r.isFinal?(fin+=r[0].transcript):(prov+=r[0].transcript))}
  let t=(fin+prov).trim();if(t)t=t[0].toUpperCase()+t.slice(1);IN.value=base+t};
 rec.onerror=e=>st(e.error==="not-allowed"||e.error==="service-not-allowed"?"Micro refusé : autorisez le micro pour ce site dans le navigateur.":e.error==="no-speech"?"Je n’ai rien entendu. Réessayez.":"Dictée interrompue ("+e.error+").");
 rec.onend=()=>{rec=null;b.setAttribute("aria-pressed","false");b.textContent="🎤 Dicter";if(/écoute/.test(q(".af-st").textContent))st(IN.value.trim()?"Relisez, puis touchez « Ajouter ».":"");IN.focus()};
 try{rec.start()}catch(e){rec=null;st("La dictée n’a pas pu démarrer.")}};
/* ---------- partage entre formateurs : liste commune Google (même adresse et même clé que l'espace formateur) ---------- */
let syT=0,syEn=false,syRe=false;
const SYc=()=>{try{return JSON.parse(localStorage.getItem("atir-sync")||"{}")}catch(e){return {}}};
const etat=t=>q(".af-sy").textContent=t;
function planSync(){clearTimeout(syT);syT=setTimeout(sync,1500)}
async function sync(){const S=SYc();if(!S.u){etat("Sur cet appareil seulement");return}if(syEn){syRe=true;return}syEn=true;
 try{const r=await fetch(S.u,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({cle:S.k,af:L})}),j=await r.json();
  if(!j||!j.ok)throw j&&j.err==="cle"?"cle":"x";
  if(!Array.isArray(j.af)){etat("Sur cet appareil seulement : programme Google à mettre à jour");return}
  lit();L=fusionAF(L,okAF(j.af));ecrit(true);if(!edit)draw();etat("✓ Partagée · "+new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}))}
 catch(e){etat(e==="cle"?"⚠ Clé refusée (espace formateur, Sauvegarde)":"⚠ Hors ligne : partage à la prochaine connexion")}
 finally{syEn=false;if(syRe){syRe=false;planSync()}}}
setInterval(()=>{if(!document.hidden)sync()},60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden){auto();draw();sync()}});addEventListener("online",sync);
addEventListener("storage",e=>{if(e.key===KEY){lit();if(!edit)draw()}else if(e.key==="atir-equipe"){auto();if(!edit)draw()}});
/* ---------- pour les autres scripts (session du jour) ---------- */
window.AFaire={
 /* programme l'envoi du quiz d'une formation : une seule note par formation */
 quiz(f){if(!f||!f.id)return null;lit();const id="q-"+f.id,m=f.m||"",dt=jour(f.d).toLocaleDateString("fr-FR"),n=f.p?f.p.length:0;
  const x="Envoyer le quiz · "+(f.t||(m?"Module "+m:"Modules 1 et 2"))+" du "+dt+" ("+n+" participant"+(n>1?"s":"")+")",o=L.find(y=>y.id===id),t=Date.now();
  if(o&&!o.del){if(!o.d&&o.x!==x){o.x=x;o.l=m||"g";o.u=t;ecrit()}draw();return o}
  const z={id,l:m||"g",x,c:"env",t,u:t,f:0,d:!!f.qs,del:false,e:okD(f.q)||j15(f),fid:f.id};
  if(o)Object.assign(o,z);else L.push(z);ecrit();draw();return z},
 aQuiz(fid){return vis().some(y=>y.id==="q-"+fid)},
 echeance:fid=>{const f=forms().find(y=>y.id===fid);return f?okD(f.q)||j15(f):""},
 ouvre(l){if(l&&LISTES[l])cur=l;ouvre()}
};
/* 28/12 : noter ailleurs que sur le PC projeté. QR code vers notes.html ; il porte la liaison à la liste commune (adresse + clé),
   donc seulement après une confirmation, et il se ferme tout seul au bout d'une minute. */
if(!PAGE)q(".af-tl2").onclick=()=>{const S=SYc();if(!S.u||!S.k){st("Reliez d’abord ce PC à la liste commune (espace formateur, onglet Sauvegarde).");return}
 const o=document.createElement("div");o.className="af-qr";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");let t=0;
 const fin=()=>{clearTimeout(t);o.remove()};
 o.innerHTML='<p><b>Les apprenants voient-ils cet écran ?</b></p><p>Ce QR code donne accès aux listes des formateurs. Affichez-le seulement quand vous êtes entre formateurs. À faire une seule fois par téléphone.</p><button type="button" class="ok">Afficher le QR code</button><button type="button" class="no">Annuler</button>';
 o.querySelector(".no").onclick=fin;o.querySelector(".ok").onclick=()=>{const u=SITE+"notes.html#c="+btoa(JSON.stringify({u:S.u,k:S.k}).replace(/[\u0080-\uffff]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0"))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  const va=()=>{o.innerHTML='<p><b>Scannez avec votre téléphone</b></p><div class="z"></div><p>La page « Notes » s’ouvre : gardez-la en favori. Ce QR code se ferme dans une minute.</p><button type="button">Fermer</button>';o.querySelector(".z").innerHTML=window.makeQR(u,600);o.querySelector("button").onclick=fin;t=setTimeout(fin,60000)};
  if(window.makeQR)va();else{const s=document.createElement("script");s.src="qr.js";s.onload=va;s.onerror=()=>{fin();st("Le QR code n’a pas pu s’afficher.")};document.head.appendChild(s)}};
 document.body.appendChild(o);o.querySelector(".no").focus()};
auto();draw();sync();
if(PAGE){P.hidden=false;fab.hidden=true;setInterval(()=>{if(!document.hidden&&!edit)sync()},20000)}
})();
