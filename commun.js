/* Habillage commun à toutes les pages (12/12/2026)
   1 · Bouton plein écran : toujours en haut à gauche, même place sur toutes les pages.
       ⛶ = passer en plein écran · ✕ = quitter. Caché si l'appareil ne sait pas faire (iPhone).
       En plein écran, <body> reçoit la classe "fs".
   1 bis · Logo ATIR (logo-atir.png) : toujours en haut à droite, sur une pastille blanche.
   2 · Fond ECG animé (comme le bandeau des quiz), derrière tout le contenu :
       trait fin et pâle, ne passe jamais devant un texte ni une carte.
   Pour une nouvelle page : <script src="commun.js?v=1"></script> juste avant </body>. */
(function () {
  var d = document, el = d.documentElement;

  /* ---------- tracé ECG (même dessin que le bandeau des quiz) ---------- */
  function trace() {
    var p = "M0 50";
    for (var i = 0; i < 8; i++) {
      var o = i * 200, y = 50;
      p += " L" + (o + 30) + " " + y + " Q" + (o + 42) + " " + (y - 8) + " " + (o + 54) + " " + y +
        " L" + (o + 70) + " " + y + " L" + (o + 74) + " " + (y + 5) + " L" + (o + 80) + " " + (y - 40) +
        " L" + (o + 86) + " " + (y + 12) + " L" + (o + 92) + " " + y + " L" + (o + 118) + " " + y +
        " Q" + (o + 138) + " " + (y - 14) + " " + (o + 158) + " " + y + " L" + (o + 200) + " " + y;
    }
    return p;
  }
  /* fond clair ou foncé ? → couleur du trait */
  function fonce() {
    var c = getComputedStyle(d.body).backgroundColor;
    if (!c || c === "transparent" || /rgba\(.*,\s*0\)$/.test(c)) c = getComputedStyle(el).backgroundColor;
    var m = (c || "").match(/\d+(\.\d+)?/g);
    if (!m) return false;
    return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 128;
  }

  var peut = !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
  var actif = function () { return !!(d.fullscreenElement || d.webkitFullscreenElement); };
  function entrer() {
    try {
      if (el.requestFullscreen) { var p = el.requestFullscreen({ navigationUI: "hide" }); if (p && p.catch) p.catch(function () {}); }
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } catch (e) {}
  }
  function sortir() { try { (d.exitFullscreen || d.webkitExitFullscreen).call(d); } catch (e) {} }

  function poser() {
    if (!d.body || d.getElementById("fondEcg")) return;
    var st = d.createElement("style");
    st.textContent =
      /* le fond passe sous le contenu de la page, au-dessus de sa couleur */
      "body{isolation:isolate}" +
      "#fondEcg{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}" +
      "#fondEcg div{position:absolute;left:0;width:100%;height:clamp(90px,16vh,170px)}" +
      "#fondEcg svg{display:block;width:200%;height:100%;animation:fondEcg 12s linear infinite}" +
      "#fondEcg div+div svg{animation-duration:16s;animation-delay:-5s}" +
      "@keyframes fondEcg{to{transform:translateX(-50%)}}" +
      "@media(prefers-reduced-motion:reduce){#fondEcg svg{animation:none}}" +
      "@media print{#fondEcg,#bFs.pe{display:none}}" +
      /* bouton plein écran : en haut à gauche, partout */
      "#bFs.pe{position:fixed;left:8px;top:8px;z-index:2147483000;width:44px;height:44px;padding:0;display:grid;place-items:center;" +
      "font:700 20px/1 system-ui,sans-serif;border-radius:10px;border:2px solid rgba(255,255,255,.9);background:rgba(14,61,97,.78);color:#fff;" +
      "cursor:pointer;opacity:.7;box-shadow:0 3px 10px rgba(0,0,0,.25);transition:opacity .2s}" +
      "#bFs.pe:hover,#bFs.pe:focus-visible{opacity:1}#bFs.pe:focus-visible{outline:3px solid #ffd27a;outline-offset:2px}" +
      /* logo ATIR : en haut à droite, partout */
      "#logoAtir{position:fixed;right:8px;top:8px;z-index:2147482999;height:44px;width:auto;box-sizing:border-box;padding:3px 6px;" +
      "background:rgba(255,255,255,.9);border-radius:10px;box-shadow:0 3px 10px rgba(0,0,0,.2);opacity:.9;pointer-events:none}" +
      ".pe-dec{margin-left:56px!important}.pe-decd{margin-right:56px!important}" +
      "@media print{#logoAtir{display:none}}";
    d.head.appendChild(st);

    /* fond ECG : deux tracés, à 30 % et 72 % de la hauteur */
    var f = d.createElement("div");
    f.id = "fondEcg"; f.setAttribute("aria-hidden", "true");
    var sombre = fonce(), coul = sombre ? "#7fd0ff" : "#0e3d61", op = sombre ? ".17" : ".07";
    var path = trace();
    f.innerHTML = ["30%", "72%"].map(function (t) {
      return '<div style="top:' + t + ';transform:translateY(-50%);opacity:' + op + '"><svg viewBox="0 0 1600 100" preserveAspectRatio="none">' +
        '<path d="' + path + '" fill="none" stroke="' + coul + '" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div>';
    }).join("");
    d.body.insertBefore(f, d.body.firstChild);

    /* logo ATIR : en haut à droite, partout (pastille blanche, ne capte pas les clics) */
    var lg = d.createElement("img");
    lg.id = "logoAtir"; lg.src = "logo-atir.png"; lg.alt = "ATIR";
    d.body.appendChild(lg);

    /* bouton plein écran */
    var b = null;
    if (peut && !d.getElementById("bFs")) {
    b = d.createElement("button");
    b.id = "bFs"; b.className = "pe"; b.type = "button";
    d.body.appendChild(b);
    d.body.classList.add("pe-on");
    var maj = function () {
      var on = actif();
      d.body.classList.toggle("fs", on);
      b.textContent = on ? "✕" : "⛶";
      b.title = on ? "Quitter le plein écran" : "Plein écran";
      b.setAttribute("aria-label", b.title);
    };
    b.onclick = function () { if (actif()) sortir(); else entrer(); };
    d.addEventListener("fullscreenchange", maj);
    d.addEventListener("webkitfullscreenchange", maj);
    maj();
    }

    /* aucun texte ni bouton de la page ne doit passer sous le bouton (à gauche) ou sous le logo (à droite) :
       on le décale vers l'intérieur de la page */
    var CIBLE = "a,button,h1,h2,h3,h4,p,label,input,select,textarea,summary,li,.brand";
    function zone(x0, cls, moi) {
      for (var x = x0; x <= x0 + 50; x += 10) for (var y = 4; y <= 54; y += 10) {
        var e = d.elementFromPoint(x, y);
        e = e && e.closest && e.closest(CIBLE);
        if (e && e !== moi && !e.classList.contains(cls) && !e.closest("#fondEcg")) e.classList.add(cls);
      }
    }
    function degager() {
      if (b) { b.style.visibility = "hidden"; zone(4, "pe-dec", b); b.style.visibility = ""; }
      lg.style.visibility = "hidden"; zone(innerWidth - 58, "pe-decd", lg); lg.style.visibility = "";
    }
    function refaire() {
      var l = d.querySelectorAll(".pe-dec,.pe-decd");
      for (var i = 0; i < l.length; i++) l[i].classList.remove("pe-dec", "pe-decd");
      degager();
    }
    var tr;
    var plusTard = function () { clearTimeout(tr); tr = setTimeout(refaire, 250); };
    addEventListener("resize", plusTard);
    addEventListener("hashchange", plusTard);
    d.addEventListener("fullscreenchange", plusTard);
    addEventListener("load", refaire);
    degager();
    setInterval(degager, 1200); /* les pages changent d'écran sans recharger (quiz, jeux) */
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", poser); else poser();
})();
