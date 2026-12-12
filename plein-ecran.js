/* Bouton « Plein écran » commun à toutes les pages (12/12/2026)
   - Même bouton que le jeu « Quel traitement pour quel choc ? » : ⛶ Plein écran / ✕ Quitter le plein écran
   - Si la page a déjà son propre bouton (id="bFs"), ce fichier ne fait rien.
   - Caché si l'appareil ne sait pas passer en plein écran (iPhone par exemple).
   - Ajoute la classe "fs" sur <body> en plein écran (pour cacher des éléments si besoin). */
(function () {
  var d = document, el = d.documentElement;
  var peut = !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
  var actif = function () { return !!(d.fullscreenElement || d.webkitFullscreenElement); };
  function entrer() {
    try {
      if (el.requestFullscreen) { var p = el.requestFullscreen(); if (p && p.catch) p.catch(function () {}); }
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } catch (e) {}
  }
  function sortir() { try { (d.exitFullscreen || d.webkitExitFullscreen).call(d); } catch (e) {} }

  function poser() {
    if (!peut || d.getElementById("bFs") || !d.body) return;
    var st = d.createElement("style");
    st.textContent =
      "#bFs.pe{position:fixed;right:12px;bottom:12px;z-index:2147483000;font:700 16px/1 system-ui,sans-serif;" +
      "min-height:44px;padding:8px 14px;border-radius:11px;border:2px solid #fff;background:rgba(14,61,97,.82);color:#fff;" +
      "cursor:pointer;opacity:.6;box-shadow:0 4px 14px rgba(0,0,0,.25);transition:opacity .2s}" +
      "#bFs.pe:hover,#bFs.pe:focus-visible{opacity:1}#bFs.pe:focus-visible{outline:3px solid #ffd27a;outline-offset:2px}" +
      "@media(max-width:600px){#bFs.pe .t{display:none}#bFs.pe{padding:8px 12px;font-size:20px}}" +
      "@media print{#bFs.pe{display:none}}";
    d.head.appendChild(st);
    var b = d.createElement("button");
    b.id = "bFs"; b.className = "pe"; b.type = "button";
    d.body.appendChild(b);
    var maj = function () {
      var on = actif();
      d.body.classList.toggle("fs", on);
      b.innerHTML = on ? "✕<span class=\"t\"> Quitter le plein écran</span>" : "⛶<span class=\"t\"> Plein écran</span>";
      b.title = on ? "Quitter le plein écran" : "Plein écran";
      b.setAttribute("aria-label", b.title);
    };
    b.onclick = function () { if (actif()) sortir(); else entrer(); };
    d.addEventListener("fullscreenchange", maj);
    d.addEventListener("webkitfullscreenchange", maj);
    maj();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", poser); else poser();
})();
