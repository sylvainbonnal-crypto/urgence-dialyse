/* ===== Liens partagés par l'accueil et les portails =====
   Collez l'adresse (commençant par https://) entre les guillemets, puis enregistrez.
   Tant que c'est vide, la tuile est grisée avec « Lien à venir ». */
window.LIENS_COMMUNS = {
 kahoot: "https://kahoot.it/challenge/06696111?challenge-id=48a3db19-9604-4872-856a-cabf60d04948_1797049044870"   // défi Kahoot du module 2 (accueil + portail du module 2)
};

/* Tuile Kahoot : au lieu d'ouvrir le lien, affiche un grand QR code à projeter.
   Les participants le scannent et jouent le défi sur leur téléphone, à leur rythme. */
(function(){
 function ouvrir(u){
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
  ov.querySelector("a").href=u;
  ov.querySelector(".kb").innerHTML=window.makeQR(u,700);
  ov.hidden=false;ov.querySelector("button").focus();
 }
 document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest('a[data-lien="kahoot"]');
  if(!a||!/^https:\/\//.test(a.getAttribute("href")||""))return;
  e.preventDefault();var u=a.href;
  if(window.makeQR)return ouvrir(u);
  var s=document.createElement("script");s.src="qr.js";
  s.onload=function(){ouvrir(u)};s.onerror=function(){window.open(u,"_blank")};
  document.head.appendChild(s);
 });
})();
