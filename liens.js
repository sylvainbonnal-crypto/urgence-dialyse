/* ===== Liens partagés par l'accueil et les portails =====
   Collez l'adresse (commençant par https://) entre les guillemets, puis enregistrez.
   Tant que c'est vide, la tuile est grisée avec « Lien à venir ». */
window.LIENS_COMMUNS = {
 video: "https://youtu.be/go5c1RRuMTQ",   // vidéo de la formation (support pédagogique, fin de formation, mail et PDF de conclusion)
 videoTitre: "Vidéo de la formation",     // titre affiché sur les tuiles et dans le mail
 kahoot: "https://kahoot.it/challenge/06696111?challenge-id=48a3db19-9604-4872-856a-cabf60d04948_1797049044870"   // défi Kahoot du module 2 (accueil + portail du module 2)
};

/* Tuile Kahoot : au lieu d'ouvrir le lien, affiche un grand QR code à projeter.
   Les participants le scannent et jouent le défi sur leur téléphone, à leur rythme. */
(function(){
 function ouvrir(u,titre,aide){
  var ov=document.getElementById("kqov");
  if(!ov){
   var st=document.createElement("style");
   st.textContent="#kqov{position:fixed;inset:0;z-index:99;background:rgba(10,20,30,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2vh;color:#fff;font-family:inherit;text-align:center;padding:2vh}#kqov[hidden]{display:none}#kqov h2{margin:0;font-size:min(6vh,40px)}#kqov p{margin:0;font-size:min(3vh,20px);max-width:40em}#kqov .kb svg{width:min(62vh,85vw);height:auto;border-radius:12px}#kqov .kr{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}#kqov a,#kqov button{font:inherit;font-weight:700;font-size:17px;padding:10px 18px;border-radius:10px;border:0;cursor:pointer;text-decoration:none}#kqov a{background:#7b3fb3;color:#fff}#kqov button{background:#fff;color:#11202d}";
   document.head.appendChild(st);
   ov=document.createElement("div");ov.id="kqov";ov.hidden=true;
   ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","QR code du Kahoot");
   ov.innerHTML='<h2>Kahoot · scannez pour jouer</h2><p>Chacun joue sur son téléphone, à son rythme. Entrez votre prénom quand Kahoot le demande.</p><div class="kb"></div><div class="kr"><a target="_blank" rel="noopener">Ouvrir sur cet appareil</a><button type="button">Fermer (Échap)</button></div>';
   document.body.appendChild(ov);
   ov.querySelector("button").onclick=function(){ov.hidden=true};
   ov.addEventListener("click",function(e){if(e.target===ov)ov.hidden=true});
   document.addEventListener("keydown",function(e){if(e.key==="Escape")ov.hidden=true});
  }
  ov.querySelector("h2").textContent=titre||"Kahoot · scannez pour jouer";
  ov.querySelector("p").textContent=aide||"Chacun joue sur son téléphone, à son rythme. Entrez votre prénom quand Kahoot le demande.";
  ov.querySelector("a").href=u;
  ov.querySelector(".kb").innerHTML=window.makeQR(u,700);
  ov.hidden=false;ov.querySelector("button").focus();
 }
 document.addEventListener("click",function(e){
  /* 16/12 : une tuile avec data-qr="Titre" (lien vers une page du site) projette aussi son QR code */
  var a=e.target.closest&&e.target.closest('a[data-lien="kahoot"],a[data-qr]');
  if(!a||!(a.hasAttribute("data-qr")||/^https:\/\//.test(a.getAttribute("href")||"")))return;
  e.preventDefault();var u=a.href,ti=a.getAttribute("data-qr")||"",ai=ti?"Chacun scanne et répond sur son téléphone, à son rythme.":"";
  if(window.makeQR)return ouvrir(u,ti,ai);
  var s=document.createElement("script");s.src="qr.js";
  s.onload=function(){ouvrir(u,ti,ai)};s.onerror=function(){window.open(u,"_blank")};
  document.head.appendChild(s);
 });
})();

/* Tuile vidéo (13/12/2026) : la vidéo YouTube s'ouvre en grand sur la page, avec son QR code pour la revoir sur le téléphone. */
(function(){
 function id(u){return (String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)||[])[1]||""}
 function ouvrir(u,t){
  var ov=document.getElementById("vdov");
  if(!ov){
   var st=document.createElement("style");
   st.textContent="#vdov{position:fixed;inset:0;z-index:99;background:rgba(10,20,30,.94);display:flex;align-items:center;justify-content:center;gap:2vw;padding:2vh 2vw;color:#fff;font-family:inherit}#vdov[hidden]{display:none}#vdov .vv{flex:1;max-width:min(1500px,calc((100vh - 4vh)*16/9));aspect-ratio:16/9;background:#000;border-radius:12px;overflow:hidden}#vdov iframe{width:100%;height:100%;border:0}#vdov .vs{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;width:min(240px,22vw)}#vdov .vs svg{width:100%;height:auto;border-radius:10px}#vdov h2{margin:0;font:800 22px/1.15 Archivo,system-ui,sans-serif;text-transform:none;letter-spacing:0;color:#fff;display:block}#vdov h2::before{display:none}#vdov a,#vdov button{font:inherit;font-weight:700;font-size:16px;padding:10px 16px;border-radius:10px;border:0;cursor:pointer;text-decoration:none;width:100%}#vdov a{background:#d2302a;color:#fff}#vdov button{background:#fff;color:#11202d}@media(max-width:800px){#vdov{flex-direction:column}#vdov .vs{width:min(260px,70vw)}#vdov .vs .q{display:none}}";
   document.head.appendChild(st);
   ov=document.createElement("div");ov.id="vdov";ov.hidden=true;ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Vidéo");
   ov.innerHTML='<div class="vv"></div><div class="vs"><h2></h2><div class="q"></div><p style="margin:0;font-size:14px;color:#d3e6f3" class="q">Scannez pour la revoir sur votre téléphone</p><a target="_blank" rel="noopener">Ouvrir sur YouTube</a><button type="button">Fermer (Échap)</button></div>';
   document.body.appendChild(ov);
   var ferme=function(){ov.hidden=true;ov.querySelector(".vv").innerHTML=""};
   ov.querySelector("button").onclick=ferme;
   document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!ov.hidden)ferme()});
  }
  var i=id(u);
  ov.querySelector(".vv").innerHTML=i?'<iframe src="https://www.youtube-nocookie.com/embed/'+i+'?autoplay=1&rel=0" title="Vidéo" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>':"";
  ov.querySelector("h2").textContent=t||"Vidéo";ov.querySelector("a").href=u;
  var q=ov.querySelector("div.q");q.innerHTML=window.makeQR?window.makeQR(u,300):"";
  ov.hidden=false;ov.querySelector("button").focus();
 }
 document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest('a[data-lien="video"]');
  if(!a)return;var L=window.LIENS_COMMUNS||{},u=L.video||"";if(!/^https:\/\//.test(u))return;
  e.preventDefault();var t=L.videoTitre;
  if(window.makeQR)return ouvrir(u,t);
  var s=document.createElement("script");s.src="qr.js";s.onload=function(){ouvrir(u,t)};s.onerror=function(){ouvrir(u,t)};document.head.appendChild(s);
 });
 /* titres et liens des tuiles vidéo */
 document.addEventListener("DOMContentLoaded",function(){var L=window.LIENS_COMMUNS||{};document.querySelectorAll('a[data-lien="video"]').forEach(function(a){if(L.video)a.href=L.video;var b=a.querySelector("[data-vt]");if(b&&L.videoTitre)b.textContent=L.videoTitre})});
})();
