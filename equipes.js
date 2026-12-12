/* equipes.js — équipes rouge / bleue gardées toute la formation + scores des jeux (13/12/2026)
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
function fid(){try{var D=JSON.parse(localStorage.getItem("atir-equipe")||"null");if(D&&D.cur&&D.l&&D.l.some(function(f){return f.id===D.cur}))return D.cur}catch(e){}
 return "jour-"+new Date().toISOString().slice(0,10)}
function formation(id){try{var D=JSON.parse(localStorage.getItem("atir-equipe")||"null");return D&&D.l?D.l.find(function(f){return f.id===(id||fid())})||null:null}catch(e){return null}}
function equipes(f){var A=rd(KE)[f||fid()]||{};return {R:(A.R||[]).slice(),B:(A.B||[]).slice()}}
function propres(l){var v=[];(l||[]).forEach(function(s){s=String(s||"").trim().slice(0,20);if(s&&!v.some(function(x){return bas(x)===bas(s)}))v.push(s)});return v}
/* toute l'équipe d'un coup (jeux à un téléphone par équipe) */
function setEquipe(e,noms,f){if(e!=="R"&&e!=="B")return;var n=propres(noms);if(!n.length)return;var A=rd(KE),id=f||fid(),x=A[id]||{R:[],B:[]},o=e==="R"?"B":"R";
 x[e]=propres((x[e]||[]).concat(n));x[o]=(x[o]||[]).filter(function(p){return !n.some(function(q){return bas(q)===bas(p)})});x.u=Date.now();A[id]=x;wr(KE,A)}
/* une personne (jeux où chacun joue sur son téléphone) */
function ajoute(e,nom,f){setEquipe(e,[nom],f)}
function equipeDe(nom,f){var q=equipes(f);return q.R.some(function(x){return bas(x)===bas(nom)})?"R":q.B.some(function(x){return bas(x)===bas(nom)})?"B":""}
function videEquipes(f){var A=rd(KE);delete A[f||fid()];wr(KE,A)}
/* score d'un jeu : jeu = "chocs" | "rvs" | "istat" | "equipe" | "kahoot" */
function score(jeu,o,f){var A=rd(KS),id=f||fid();A[id]=A[id]||{};A[id][jeu]=Object.assign({},A[id][jeu]||{},o,{t:Date.now()});wr(KS,A)}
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
function pastille(e,surChange){css();var s=document.createElement("span");s.className="eqf-pill";if(!COUL[e])return s;s.style.background=COUL[e].c;s.textContent=COUL[e].n+" ";
 if(surChange){var b=document.createElement("button");b.type="button";b.textContent="changer";b.onclick=surChange;s.appendChild(b)}return s}

window.EQUIPES_FORMATION={COUL:COUL,fid:fid,formation:formation,equipes:equipes,setEquipe:setEquipe,ajoute:ajoute,equipeDe:equipeDe,videEquipes:videEquipes,
 score:score,scores:scores,setScores:setScores,hashEquipes:hashEquipes,listeHash:listeHash,choisirTel:choisirTel,pastille:pastille};
})();
