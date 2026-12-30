/* equipes.js — équipes rouge / bleue gardées toute la formation + scores des jeux (13/12/2026, + envoieMaintenant pour le bouton Terminer)
   Rangé sur l'appareil qui projette (localStorage, même site pour urgence-dialyse et jeux-istat) :
   - atir-equipes : { <id formation> : { R:[prénoms], B:[prénoms], u } }
   - atir-scores  : { <id formation> : { <jeu> : { R, B, max, lib, det, t } } }
   La page « fin-formation.html » relit ces scores pour le mail de conclusion.
   Côté téléphone : choisirTel() demande « Équipe rouge ou bleue ? » (ou la retrouve toute seule). */
(function(){
"use strict";
var KE="atir-equipes",KS="atir-scores";
var COUL={R:{n:"Équipe rouge",c:"#d2302a"},B:{n:"Équipe bleue",c:"#2b7bbb"}};
function rd(k){try{return JSON.parse(localStorage.getItem(k)||"{}")||{}}catch(e){return {}}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var bas=function(s){return String(s||"").trim().toLowerCase()};
/* formation du jour : celle choisie dans l'espace formateur / la session du jour */
function jour(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function fid(){try{var D=JSON.parse(localStorage.getItem("atir-equipe")||"null");if(D&&D.cur&&D.l&&D.l.some(function(f){return f.id===D.cur}))return D.cur}catch(e){}
 return "jour-"+jour()}
function formation(id){try{var D=JSON.parse(localStorage.getItem("atir-equipe")||"null");return D&&D.l?D.l.find(function(f){return f.id===(id||fid())})||null:null}catch(e){return null}}
function equipes(f){var A=rd(KE)[f||fid()]||{};return {R:(A.R||[]).slice(),B:(A.B||[]).slice()}}
function propres(l){var v=[];(l||[]).forEach(function(s){s=String(s||"").trim().slice(0,20);if(s&&!v.some(function(x){return bas(x)===bas(s)}))v.push(s)});return v}
/* toute l'équipe d'un coup (jeux à un téléphone par équipe) */
function setEquipe(e,noms,f){if(e!=="R"&&e!=="B")return;var n=propres(noms);if(!n.length)return;var A=rd(KE),id=f||fid(),x=A[id]||{R:[],B:[]},o=e==="R"?"B":"R";var av=JSON.stringify([x.R,x.B]);
 x[e]=propres((x[e]||[]).concat(n));x[o]=(x[o]||[]).filter(function(p){return !n.some(function(q){return bas(q)===bas(p)})});x.u=Date.now();A[id]=x;wr(KE,A);if(av!==JSON.stringify([x.R,x.B]))envoi({k:"eq",e:e,n:n})}
/* l'équipe telle qu'elle est sur sa tablette : remplace l'ancienne liste (un prénom retiré ne revient pas au jeu suivant) */
function remplaceEquipe(e,noms,f){var n=propres(noms);if((e!=="R"&&e!=="B")||!n.length)return;var A=rd(KE),id=f||fid(),x=A[id];if(x&&x[e]){x[e]=x[e].filter(function(p){return n.some(function(q){return bas(q)===bas(p)})});wr(KE,A)}setEquipe(e,n,f)}
/* une personne (jeux où chacun joue sur son téléphone) */
function ajoute(e,nom,f){setEquipe(e,[nom],f)}
function equipeDe(nom,f){var q=equipes(f);return q.R.some(function(x){return bas(x)===bas(nom)})?"R":q.B.some(function(x){return bas(x)===bas(nom)})?"B":""}
function videEquipes(f){var A=rd(KE);delete A[f||fid()];wr(KE,A)}
/* score d'un jeu : jeu = "chocs" | "rvs" | "istat" | "equipe" | "kahoot" */
function score(jeu,o,f,local){var A=rd(KS),id=f||fid();A[id]=A[id]||{};var av=JSON.stringify([A[id][jeu]&&A[id][jeu].R,A[id][jeu]&&A[id][jeu].B]);A[id][jeu]=Object.assign({},A[id][jeu]||{},o,{t:Date.now()});wr(KS,A);
 if(!local&&av!==JSON.stringify([o.R,o.B])){clearTimeout(attente[jeu]);enAttente[jeu]={k:"sc",jeu:jeu,o:o};attente[jeu]=setTimeout(function(){delete enAttente[jeu];envoi({k:"sc",jeu:jeu,o:o})},2500)}}
/* ---------- partage entre appareils (relais MQTT, messages retenus) : la page de fin de formation retrouve équipes et scores
   même si elle est ouverte sur un autre appareil que celui qui a projeté les jeux ---------- */
var attente={};
function sujet(d){return "atir-dialyse-recap-z8k3-"+String(d||jour()).replace(/[^0-9]/g,"")}
/* relais MQTT (relais.js, chargé tout seul si la page ne l'a pas) ; ntfy.sh abandonné le 16/12 (quota quotidien) */
var me=document.currentScript,RB=(me&&me.src?me.src:location.href).split("?")[0].replace(/[^\/]*$/,""),RP=null;
function relais(){if(window.RELAIS)return Promise.resolve(window.RELAIS);if(!RP)RP=new Promise(function(ok){var x=document.createElement("script");x.src=RB+"relais.js?v=3";x.onload=function(){ok(window.RELAIS)};document.head.appendChild(x)});return RP}
/* cet appareil renvoie ses scores du jour à la page de fin de formation qui les demande (si la page du jeu est ouverte) */
if(/jeu|rvs|istat|quiz/i.test(location.pathname))setTimeout(function(){relais().then(function(R){R.repondre(sujet())})},1500);
function envoi(m){try{m.d=jour();var cle=m.k==="sc"?"sc-"+m.jeu:m.k==="qz"?"qz-"+m.jeu:m.k==="eq"?"eq-"+m.e+"-"+(m.n||[]).join("_"):m.k;relais().then(function(R){return R.envoie(sujet(),m,cle)}).catch(function(){})}catch(e){}}
/* bouton « Terminer » : envoie tout de suite les scores en attente (au lieu d'attendre 2,5 s) */
var enAttente={};
function envoieMaintenant(){Object.keys(enAttente).forEach(function(j){clearTimeout(attente[j]);envoi(enAttente[j]);delete enAttente[j]})}
/* d = date AAAA-MM-JJ de la formation ; rend {R:[],B:[]} et {jeu:{R,B,…}} */
function recupere(d){return relais().then(function(R){return R.historique(sujet(d))}).then(function(L){
 var q={R:[],B:[]},sc={},simu=[],qz=[];L.forEach(function(l){var m;try{m=JSON.parse(l.message)}catch(e){return}if(!m)return;
  if(m.k==="eq"&&(m.e==="R"||m.e==="B")&&Array.isArray(m.n)){var o=m.e==="R"?"B":"R",n=propres(m.n);q[m.e]=propres(q[m.e].concat(n));q[o]=q[o].filter(function(p){return !n.some(function(x){return bas(x)===bas(p)})})}
  else if(m.k==="sc"&&m.jeu&&m.o)sc[m.jeu]=m.o
  else if(m.k==="qz"&&m.x)qz.push(m)
  /* 16/12 : simulations jouées sur le simulateur iM60 (envoyées par la télécommande) */
  else if(m.k==="simu"&&Array.isArray(m.s))m.s.forEach(function(x){if(x&&x.sid)simu.push(x)})});return ouvreQ(qz).then(function(o){return {equipes:q,scores:sc,simu:simu,quiz:o}})})}
/* ---------- 30/12 : résultats complets du quiz d'entrée (modules 1 et 2) ----------
   q = {m, n, moy, cl:[[prénom, score, %]], bas:[[question, %]]} rangé avec le gagnant (jeu « kahoot »).
   Envoyé aussi aux autres appareils des formateurs, CHIFFRÉ avec la clé de la liste commune : le relais est public et le message porte
   des prénoms et des notes. Appareil non relié à la liste commune : les résultats restent dessus. */
function b6(u){var s="";u.forEach(function(x){s+=String.fromCharCode(x)});return btoa(s)}function u8(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
function cleQ(){var k="";try{k=JSON.parse(localStorage.getItem("atir-sync")||"{}").k||""}catch(e){}if(!k||!window.crypto||!crypto.subtle)return Promise.resolve(null);
 return crypto.subtle.digest("SHA-256",new TextEncoder().encode("quiz:"+k)).then(function(h){return crypto.subtle.importKey("raw",h,"AES-GCM",false,["encrypt","decrypt"])})}
function quiz(q,f){if(!q||!q.cl||!q.cl.length)return;var id=f||fid(),p=q.cl[0][0],av=(rd(KS)[id]||{}).kahoot||{};if(JSON.stringify(av.quiz)===JSON.stringify(q))return;
 score("kahoot",{lib:"Quiz d’entrée",premier:p,e:equipeDe(p,id)||(av.premier===p?av.e:"")||"",quiz:q},id,true);
 clearTimeout(attente.qz);attente.qz=setTimeout(function(){cleQ().then(function(c){if(!c)return;var iv=crypto.getRandomValues(new Uint8Array(12));
  return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},c,new TextEncoder().encode(JSON.stringify({f:id,q:q}))).then(function(d){envoi({k:"qz",jeu:id,x:b6(iv)+"."+b6(new Uint8Array(d))})})}).catch(function(){})},250)}
function ouvreQ(L){return cleQ().then(function(c){if(!c)return {};var o={};return Promise.all(L.map(function(m){var p=String(m.x||"").split(".");
 return crypto.subtle.decrypt({name:"AES-GCM",iv:u8(p[0])},c,u8(p[1]||"")).then(function(d){var r=JSON.parse(new TextDecoder().decode(d));if(r&&r.f&&r.q&&Array.isArray(r.q.cl))o[r.f]=r.q}).catch(function(){})})).then(function(){return o})}).catch(function(){return {}})}
function scores(f){return rd(KS)[f||fid()]||{}}
function setScores(o,f){var A=rd(KS);A[f||fid()]=o;wr(KS,A)}
/* à ajouter après le #p=… du lien du QR code : composition des équipes déjà connue */
function enc(s){return encodeURIComponent(s).replace(/['()]/g,function(c){return "%"+c.charCodeAt(0).toString(16)})}
function hashEquipes(){var q=equipes();return (q.R.length?"&r="+q.R.map(enc).join(","):"")+(q.B.length?"&b="+q.B.map(enc).join(","):"")}

/* ---------- téléphone ---------- */
function listeHash(k){var m=location.hash.match(new RegExp("[#&]"+k+"=([^&]*)"));if(!m)return [];try{return m[1].split(",").map(function(x){return decodeURIComponent(x).trim().slice(0,20)}).filter(Boolean).slice(0,40)}catch(e){return []}}
function css(){if(document.getElementById("eqf-css"))return;var s=document.createElement("style");s.id="eqf-css";
 s.textContent=".eqf-ov{position:fixed;inset:0;z-index:300;background:rgba(8,24,38,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;color:#fff;font:18px/1.4 'Atkinson Hyperlegible',system-ui,sans-serif;text-align:center}"+
 ".eqf-ov h2{margin:0;font:800 26px/1.15 Archivo,system-ui,sans-serif}.eqf-ov p{margin:0;color:#d3e6f3}"+
 ".eqf-b{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(440px,100%)}.eqf-b button{font:800 21px Archivo,system-ui,sans-serif;min-height:96px;border-radius:16px;border:3px solid transparent;color:#fff;cursor:pointer}"+
 ".eqf-b [data-e=R]{background:#d2302a}.eqf-b [data-e=B]{background:#2b7bbb}.eqf-b button:focus-visible{border-color:#ffd27a;outline:none}"+
 ".eqf-rj{overflow:auto;justify-content:flex-start}.eqf-w{margin:auto;width:min(720px,100%);display:grid;gap:12px;justify-items:center}.eqf-rj .eqf-b{width:100%}.eqf-rj .eqf-b button{min-height:72px}.eqf-rj .eqf-b button[aria-pressed=true]{border-color:#ffd27a;box-shadow:0 0 0 3px #ffd27a}"+
 ".eqf-n{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.eqf-n button,.eqf-rj form button{font:700 18px/1.2 inherit;font-family:inherit;min-height:48px;padding:6px 18px;border-radius:99px;border:2px solid #fff;background:none;color:#fff;cursor:pointer}.eqf-n button[aria-pressed=true]{background:#ffd27a;border-color:#ffd27a;color:#0b1c2b}"+
 ".eqf-rj form{display:flex;gap:8px;width:min(440px,100%)}.eqf-rj input{flex:1;min-width:0;font:inherit;min-height:48px;border-radius:10px;border:0;padding:6px 14px;color:#11202d;background:#fff}.eqf-ok{font:800 21px Archivo,system-ui,sans-serif;min-height:60px;width:min(440px,100%);border:0;border-radius:14px;background:#1d7a4c;color:#fff;cursor:pointer}.eqf-ok:disabled{background:#4f6070}.eqf-rj button:focus-visible{outline:3px solid #ffd27a;outline-offset:2px}"+
 ".eqf-pill{display:inline-flex;align-items:center;gap:6px;border-radius:99px;padding:2px 10px;color:#fff;font-weight:700;font-size:14px;vertical-align:middle}"+
 ".eqf-pill button{font:inherit;font-size:13px;background:none;border:0;color:#fff;text-decoration:underline;cursor:pointer;padding:0 2px;min-height:28px}";
 document.head.appendChild(s)}
/* cle : propre au jeu et à la session ; nom : prénom choisi ; fin(e) appelé avec "R" ou "B" */
function choisirTel(cle,nom,fin,forcer){var K="eqf-"+cle,mem={};try{mem=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){}
 var b=bas(nom);if(!forcer&&mem[b]){fin(mem[b]);return}
 var auto=listeHash("r").some(function(x){return bas(x)===b})?"R":listeHash("b").some(function(x){return bas(x)===b})?"B":"";
 var garde=function(e){mem[b]=e;try{localStorage.setItem(K,JSON.stringify(mem))}catch(x){}fin(e)};
 if(auto&&!forcer){garde(auto);return}
 css();var ov=document.createElement("div");ov.className="eqf-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");
 ov.innerHTML="<h2>Votre équipe ?</h2><p>Les équipes restent les mêmes toute la formation.</p><div class='eqf-b'><button type='button' data-e='R'>Équipe<br>rouge</button><button type='button' data-e='B'>Équipe<br>bleue</button></div>";
 ov.onclick=function(ev){var t=ev.target.closest("[data-e]");if(!t)return;ov.remove();garde(t.dataset.e)};
 document.body.appendChild(ov);ov.querySelector("button").focus()}
/* jeux à un appareil par équipe (PA = débit × RVS, gaz du sang) : 1 · couleur, 2 · prénoms (23/12/2026).
   o = {tab: tablette d'équipe, e: couleur déjà connue, noms, fin(e, noms)}. Tablette + équipe déjà connue : on entre sans rien demander. */
function rejoindre(o){var E=COUL[o.e]?o.e:"",N=(o.noms||[]).slice(),P=listeHash("p");
 if(!N.length&&E)N=listeHash(E.toLowerCase());
 if(o.tab&&E&&N.length&&!o.changer){o.fin(E,propres(N).slice(0,10));return}
 css();var ov=document.createElement("div");ov.className="eqf-ov eqf-rj";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");
 ov.innerHTML="<div class='eqf-w'><h2>1 · Votre couleur</h2><div class='eqf-b'><button type='button' data-e='R'>Équipe rouge</button><button type='button' data-e='B'>Équipe bleue</button></div><h2>2 · Vos prénoms</h2><p>Touchez les prénoms de votre équipe. Une seule fois : elle est gardée pour les jeux suivants.</p><div class='eqf-n'></div><form><input maxlength='20' autocomplete='off' autocapitalize='words' placeholder='Ajouter un prénom' aria-label='Ajouter un prénom'><button>Ajouter</button></form><button type='button' class='eqf-ok'>Rejoindre</button></div>";
 var q=function(s){return ov.querySelector(s)};
 function dessine(){ov.querySelectorAll("[data-e]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.e===E)});var L=q(".eqf-n");L.textContent="";
  propres(P.concat(N)).forEach(function(n){var b=document.createElement("button");b.type="button";b.textContent=n;b.setAttribute("aria-pressed",N.indexOf(n)>=0);b.onclick=function(){N=N.indexOf(n)>=0?N.filter(function(x){return x!==n}):N.concat([n]).slice(0,10);dessine()};L.appendChild(b)});
  q(".eqf-ok").disabled=!E||!N.length;q(".eqf-ok").textContent=!E?"Touchez votre couleur":!N.length?"Touchez au moins un prénom":"Rejoindre : "+COUL[E].n+" ("+N.length+")"}
 q(".eqf-b").onclick=function(ev){var b=ev.target.closest("[data-e]");if(!b)return;E=b.dataset.e;if(!N.length)N=listeHash(E.toLowerCase());dessine()};
 q("form").onsubmit=function(ev){ev.preventDefault();var i=q("input"),v=i.value.trim();if(v)N=propres(N.concat([v])).slice(0,10);i.value="";dessine()};
 q(".eqf-ok").onclick=function(){ov.remove();o.fin(E,N)};
 dessine();document.body.appendChild(ov)}
function pastille(e,surChange){css();var s=document.createElement("span");s.className="eqf-pill";if(!COUL[e])return s;s.style.background=COUL[e].c;s.textContent=COUL[e].n+" ";
 if(surChange){var b=document.createElement("button");b.type="button";b.textContent="changer";b.onclick=surChange;s.appendChild(b)}return s}

/* bouton « QR » à côté du plein écran : montrer / cacher le QR code (caché tout seul une fois le jeu lancé) */
function boutonQR(clic){if(document.getElementById("bQr"))return document.getElementById("bQr");var st=document.createElement("style");
 st.textContent="#bQr{position:fixed;left:60px;top:8px;z-index:2147483000;width:44px;height:44px;padding:0;display:grid;place-items:center;font:800 13px/1 system-ui,sans-serif;border-radius:10px;border:2px solid rgba(255,255,255,.9);background:rgba(14,61,97,.78);color:#fff;cursor:pointer;opacity:.8;box-shadow:0 3px 10px rgba(0,0,0,.25)}#bQr:hover,#bQr:focus-visible{opacity:1}#bQr[aria-pressed=true]{background:#ffd27a;color:#0b1c2b;border-color:#ffd27a}#bQr svg{width:24px;height:24px}@media print{#bQr{display:none}}";
 document.head.appendChild(st);var b=document.createElement("button");b.id="bQr";b.type="button";
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M3 3h8v8H3zm2 2v4h4V5zm8-2h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zm8-2h3v3h-3zm3 3h3v3h-3zm-3 3h3v2h-3zm5-6h3v3h-3zm0 5h3v3h-3z"/></svg>';
 b.onclick=clic;document.body.appendChild(b);return b}
function etatBoutonQR(vis){var b=document.getElementById("bQr");if(!b)return;b.setAttribute("aria-pressed",vis?"true":"false");b.title=vis?"Cacher le QR code":"Afficher le QR code";b.setAttribute("aria-label",b.title)}
window.EQUIPES_FORMATION={etatBoutonQR:etatBoutonQR,COUL:COUL,fid:fid,formation:formation,equipes:equipes,setEquipe:setEquipe,remplaceEquipe:remplaceEquipe,ajoute:ajoute,equipeDe:equipeDe,videEquipes:videEquipes,
 score:score,scores:scores,quiz:quiz,envoieMaintenant:envoieMaintenant,recupere:recupere,jour:jour,boutonQR:boutonQR,setScores:setScores,hashEquipes:hashEquipes,listeHash:listeHash,choisirTel:choisirTel,rejoindre:rejoindre,pastille:pastille};
})();
