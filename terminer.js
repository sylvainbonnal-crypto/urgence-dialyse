/* terminer.js — bouton « ✓ Terminer » de tous les jeux (13/12/2026)
   À mettre avant </body> :
     écran du formateur : <script src="terminer.js?v=1" data-role="ecran" data-module="1"></script>
     téléphone          : <script src="terminer.js?v=1" data-role="tel"></script>
   (depuis jeux-istat : https://sylvainbonnal-crypto.github.io/urgence-dialyse/terminer.js?v=1)
   data-module : module du jeu (1 ou 2) ; vide = jeu des deux modules.
   data-pos="haut" : bouton en haut à droite (à côté du logo) au lieu d'en bas à droite ; data-lib : autre texte du bouton.

   La page peut définir, AVANT ou APRÈS ce script :
     window.TERMINER_AVANT = function(){ ... }   // enregistrer les scores, prévenir les téléphones, oublier la session
   Écran : 2 touchers → TERMINER_AVANT() → scores envoyés tout de suite (equipes.js) → retour à la page du module.
   Téléphone : 2 touchers → TERMINER_AVANT() → la page se ferme, sinon « Merci, vous pouvez fermer cet onglet ».
   Une page téléphone qui reçoit la fin du jeu depuis l'écran appelle TERMINER.merci(). */
(function(){
"use strict";
var me=document.currentScript,role=(me&&me.dataset.role)||"tel",mod=(me&&me.dataset.module)||"",pos=(me&&me.dataset.pos)||"",libP=(me&&me.dataset.lib)||"";
var base=(me&&me.src?me.src:location.href).split("?")[0].replace(/[^\/]*$/,"");
var css=document.createElement("style");
css.textContent="#bTerm{position:fixed;left:auto;top:auto;right:12px;bottom:12px;width:auto;margin:0;z-index:2147482000;display:inline-flex;align-items:center;gap:6px;min-height:46px;padding:8px 16px;border-radius:99px;border:2px solid #fff;background:#1d7a4c;color:#fff;font:800 16px/1.1 Archivo,'Atkinson Hyperlegible',system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.3);opacity:.92}"+
"#bTerm:hover,#bTerm:focus-visible{opacity:1}#bTerm:focus-visible{outline:3px solid #ffd27a;outline-offset:2px}#bTerm.arm{background:#d2302a}"+
"#bTerm.tel{min-height:40px;padding:6px 12px;font-size:14px;right:8px;bottom:8px}#bTerm.haut{bottom:auto;top:8px;right:60px}"+
".term-ov{position:fixed;inset:0;z-index:2147483600;background:#0e3d61;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;font:18px/1.45 'Atkinson Hyperlegible',system-ui,sans-serif}"+
".term-ov h2{margin:0;font:800 clamp(26px,5vw,44px)/1.1 Archivo,system-ui,sans-serif}.term-ov p{margin:0;max-width:34em;color:#d3e6f3}.term-ov .ok{font-size:64px;line-height:1}"+
".term-ov a{color:#ffd27a;font-weight:700}"+
"@media (orientation:landscape) and (max-height:500px){#bTerm.haut{min-height:30px;padding:3px 10px;top:4px;font-size:13px}}"+
"@media print{#bTerm{display:none}}";
document.head.appendChild(css);

/* page du module où revenir : la page d'où l'on vient (portail ou accueil), sinon le portail du module du jeu, sinon le dernier portail ouvert */
function retour(){
 try{var r=document.referrer||"";if(r&&new URL(r).origin===location.origin&&/\/urgence-dialyse\/(portail-module-[12]\.html|index\.html)?([?#].*)?$/.test(r))return r}catch(e){}
 if(mod==="1"||mod==="2")return base+"portail-module-"+mod+".html";
 try{var m=localStorage.getItem("atir-retour");if(m&&/^portail-module-[12]\.html$/.test(m))return base+m}catch(e){}
 return base+"index.html"}

function ecran(titre,texte,lien){var o=document.createElement("div");o.className="term-ov";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");
 o.innerHTML="<div class='ok' aria-hidden='true'>✓</div><h2></h2><p></p>";o.querySelector("h2").textContent=titre;o.querySelector("p").textContent=texte;
 if(lien){var a=document.createElement("a");a.href=lien;a.textContent="Revenir à la page du module";o.appendChild(a)}
 document.body.appendChild(o);return o}

function merci(){var b=document.getElementById("bTerm");if(b)b.remove();
 if(document.querySelector(".term-ov"))return;
 ecran("Merci !","Le jeu est terminé. Vos réponses ont été envoyées au formateur. Vous pouvez fermer cet onglet.")}

function finir(){
 try{if(typeof window.TERMINER_AVANT==="function")window.TERMINER_AVANT()}catch(e){}
 var EQ=window.EQUIPES_FORMATION;try{if(EQ&&EQ.envoieMaintenant)EQ.envoieMaintenant()}catch(e){}
 if(role==="ecran"){var u=retour();ecran("Scores enregistrés","Retour à la page du module…",u);setTimeout(function(){location.href=u},1200);return}
 setTimeout(function(){try{window.close()}catch(e){}setTimeout(merci,350)},400)}

function bouton(){if(document.getElementById("bTerm"))return;var b=document.createElement("button");b.id="bTerm";b.type="button";
 var lib=libP||(role==="ecran"?"✓ Terminer le jeu":"✓ Terminer et fermer");b.textContent=lib;b.className=(role!=="ecran"?"tel ":"")+(pos==="haut"?"haut":"");
 b.title=role==="ecran"?"Enregistre les scores et revient à la page du module":"Envoie vos réponses et ferme la page";
 var arme=0,t=0;
 b.onclick=function(){if(!arme){arme=1;b.classList.add("arm");b.textContent=role==="ecran"?"Toucher encore : terminer":"Toucher encore";clearTimeout(t);t=setTimeout(function(){arme=0;b.classList.remove("arm");b.textContent=lib},3500);return}
  clearTimeout(t);b.disabled=true;finir()};
 document.body.appendChild(b)}

if(document.body)bouton();else document.addEventListener("DOMContentLoaded",bouton);
window.TERMINER={merci:merci,retour:retour,finir:finir};
})();
