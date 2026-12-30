/* parcours.js — le portail d'un module en quatre étapes (30/12/2026, demande de Sylvain : plus simple, sans rien retirer).
   Préparer · Animer · Terminer · Suivre. Les blocs et les tuiles de la page ne sont pas réécrits : ils sont DÉPLACÉS dans l'étape où ils servent.
   Tout ce qui ne sert pas à tous les coups est dans « Plus d'options » (Animer). Chargé en dernier, après depart.js.
   Étape affichée : choisie selon l'état (pas commencée, en cours, terminée) ; on peut toujours toucher une autre étape.
   Ordre des activités : ORDRE ci-dessous (nom du fichier de la tuile). atir-parcours = {"<formation>": {i: activité, f: {fichier: 1}}}.
   Accueil (pas de #depart) : les quiz, jeux et supports sont repliés sous « Tous les contenus ». */
(function () {
  "use strict";
  var d = document, dep = d.getElementById("depart");
  var lj = function (k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, ecrit = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  d.head.insertAdjacentHTML("beforeend", "<style>" +
    ".etp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:6px 0 16px;background:rgba(0,0,0,.22);border-radius:16px;padding:6px}.etp button{font:800 clamp(15px,1.7vw,22px)/1.15 Archivo,sans-serif;min-height:56px;border:0;border-radius:12px;background:none;color:#d3e6f3;cursor:pointer;padding:6px 4px}.etp button[aria-selected=true]{background:#fff;color:#0e3d61}.etp button:focus-visible,.act button:focus-visible,.act a:focus-visible{outline:4px solid #ffd27a;outline-offset:2px}" +
    ".pan-e[hidden]{display:none!important}.pan-e>*{margin-top:0;margin-bottom:16px}" +
    ".act{background:#fff;color:#11202d;border-radius:18px;padding:clamp(18px,2vw,30px)}.act .no{font-weight:700;color:#4f6070;margin:0}.act h3{font:800 clamp(28px,3.4vw,50px)/1.05 Archivo,sans-serif;margin:4px 0 8px;color:#0e3d61}.act p{margin:0 0 14px;font-size:clamp(16px,1.2vw,20px);line-height:1.4;max-width:62ch}.act .bs{display:flex;flex-wrap:wrap;gap:10px;align-items:center}" +
    ".act a.o,.act button{font:inherit;font-size:18px;font-weight:700;min-height:54px;display:inline-flex;align-items:center;border-radius:12px;border:2px solid #0e3d61;background:#fff;color:#0e3d61;padding:8px 20px;cursor:pointer;text-decoration:none}.act .o{background:#1d7a4c!important;border-color:#1d7a4c!important;color:#fff!important}.act .su{margin-left:auto;background:#ffd27a;border-color:#ffd27a;color:#0b1c2b}@media(max-width:620px){.act .su{margin-left:0;width:100%;justify-content:center}}" +
    ".lst{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0 0 16px;padding:0}.lst button{font:inherit;font-weight:700;font-size:16px;min-height:44px;border-radius:99px;border:2px solid rgba(255,255,255,.45);background:none;color:#fff;padding:4px 16px;cursor:pointer}.lst .f button{border-color:rgba(255,255,255,.2);color:#b9d3e4}.lst [aria-current]{background:#fff!important;color:#0e3d61!important;border-color:#fff!important}" +
    ".dia{display:flex;flex-wrap:wrap;gap:8px;align-items:center;color:#fff;margin-bottom:16px}.dia a{color:#fff;font-weight:700;border:2px solid rgba(255,255,255,.45);border-radius:12px;min-height:46px;display:inline-flex;align-items:center;padding:4px 16px;text-decoration:none}" +
    "details.po{border:2px solid rgba(255,255,255,.3);border-radius:16px;padding:0 16px;color:#fff}details.po>summary{cursor:pointer;font:800 19px/1.3 Archivo,sans-serif;padding:14px 0;min-height:52px}details.po[open]{padding-bottom:16px}" +
    ".sv{background:#fff;color:#11202d;border-radius:18px;padding:16px 22px}.sv h3{font:800 24px/1.15 Archivo,sans-serif;margin:0 0 8px;color:#0e3d61}.sv ul{list-style:none;margin:0;padding:0}.sv li{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:4px 10px;align-items:center;border-bottom:1px solid #dbe5ec;padding:8px 0;min-height:52px}.sv li:last-child{border:0}.sv i{font:800 20px Archivo,sans-serif;color:#8aa0b2;text-align:center}.sv .ok i{color:#1d7a4c}.sv small{display:block;color:#4f6070}.sv a{color:#0e3d61;font-weight:700;min-height:44px;display:inline-flex;align-items:center}" +
    "body.et-animer #depart .dfi,body.et-animer #depart .jf,body.et-preparer #depart .dfi,body.et-suivre #depart .dem,body.et-animer:not(.em) #depart .dem{display:none}" +
    "</style>");
  /* ---------- accueil ---------- */
  if (!dep) {
    var S = ["sQ", "sJ", "sP"].map(function (i) { var h = d.getElementById(i); return h && h.closest("section"); }).filter(Boolean);
    if (S.length) { var D0 = d.createElement("details"); D0.className = "po"; D0.style.marginTop = "26px"; D0.innerHTML = "<summary>Tous les contenus : quiz, jeux et supports</summary>"; S[0].before(D0); S.forEach(function (x) { D0.appendChild(x); });
      var fo = d.getElementById("s0"), si = d.getElementById("sS"); if (fo && si) si.closest("section").before(fo.closest("section")); D0.parentNode.insertBefore(D0, d.querySelector("footer")); }
    return;
  }
  /* ---------- portail ---------- */
  var MOD = dep.dataset.module;
  var ORDRE = MOD === "1" ? ["emargement", "quiz-intro", "comment-agir", "rvs", "volemie", "volemie-biais", "jeu-chocs", "istat", "equilibre", "auscultation", "emargement-2", "jeu-equipe", "Simu-im60", "video", "evaluation"] : ["emargement", "quiz-intro-2", "jeu-equipe", "Simu-im60", "video", "evaluation"];
  var tuile = function (k) { k = k.replace(/-2$/, k === "emargement-2" ? "" : "-2"); return k === "video" ? d.querySelector("a.t[data-lien=video]") : k === "Simu-im60" ? d.querySelector("a.t[href*='Simu-im60/?m']") : Array.prototype.find.call(d.querySelectorAll("a.t[href]"), function (a) { return a.getAttribute("href").split("?")[0].split("/").pop() === k + ".html"; }); };
  var A = ORDRE.map(function (k) { var t = tuile(k); return t ? { k: k, t: t, b: k === "emargement-2" ? "Émargement après-midi" : t.querySelector("b").textContent, s: (t.querySelector("small") || {}).textContent || "", n: (t.querySelector(".k span") || {}).textContent || "" } : null; }).filter(Boolean);
  var F = function () { var D = lj("atir-equipe"); return (D.l || []).find(function (f) { return f.id === D.cur; }) || null; };
  var auj = function () { return window.SUIVI ? SUIVI.auj() : ""; };
  var etat = function () { var f = F(), L = lj("atir-lance"), on = f && L.d === auj() && L.m === MOD && L.f === f.id; return !on ? "preparer" : L.fin ? "suivre" : "animer"; };
  var NOM = { preparer: "1 · Préparer", animer: "2 · Animer", terminer: "3 · Terminer", suivre: "4 · Suivre" }, P = {}, ici = "", choix = "", dernier = "", cle = "", CP = null, cpF = "";
  var bar = d.createElement("div"); bar.className = "etp"; bar.setAttribute("role", "tablist"); bar.innerHTML = Object.keys(NOM).map(function (k) { return "<button type='button' role='tab' data-e='" + k + "'>" + NOM[k] + "</button>"; }).join("");
  dep.before(bar);
  var fin = dep; Object.keys(NOM).forEach(function (k) { var x = d.createElement("div"); x.className = "pan-e"; x.id = "e-" + k; x.setAttribute("role", "tabpanel"); fin.after(x); fin = x; P[k] = x; });
  var q = function (i) { return d.getElementById(i); }, sec = function (i) { var h = q(i); return h && h.closest("section"); };
  /* Préparer : la session, puis les appareils */
  var ses = q("session"), tab = q("tablettes"), app = q("appareils");
  P.preparer.appendChild(ses); P.preparer.appendChild(tab); P.preparer.appendChild(app);
  /* Animer */
  P.animer.innerHTML = "<div class='act' id='act'></div><ul class='lst' id='lst'></ul><div class='dia' id='dia'></div><details class='po' id='po'><summary>Plus d’options : tous les supports, jeux et outils</summary></details>";
  Array.prototype.forEach.call(d.querySelectorAll("a.t[data-lien]:not([data-lien=video])"), function (a) { var c = d.createElement("a"); c.href = a.href; c.target = "_blank"; c.rel = "noopener"; c.textContent = a.querySelector("b").textContent.trim(); if (a.getAttribute("href")) q("dia").appendChild(c); });
  if (q("dia").children.length) q("dia").insertAdjacentHTML("afterbegin", "<span>Diaporama :</span>"); else q("dia").remove();
  /* Suivre et « Plus d'options » : les sections d'origine, entières */
  P.suivre.innerHTML = "<div class='sv' id='sv'></div>"; P.terminer.innerHTML = "<div class='sv' id='tv'></div>";
  ["s1", "s2", "s3", "s4", "sS", "sE"].forEach(function (i) { var s = sec(i); if (s) { var h = s.querySelector("h2"); h.textContent = h.textContent.replace(/^\d\s·\s/, ""); q("po").appendChild(s); } });

  function pos() { var f = F(), o = lj("atir-parcours")[f ? f.id : "-"] || {}; return { i: Math.min(o.i || 0, A.length - 1), f: o.f || {} }; }
  function garde(x) { var o = lj("atir-parcours"), f = F(); if (!f) return; o[f.id] = x; var K = Object.keys(o); if (K.length > 40) delete o[K[0]]; ecrit("atir-parcours", o); }
  function dessine() {
    var x = pos(), a = A[x.i], n = A[x.i + 1], em2 = a.k === "emargement-2", em = em2 || a.k === "emargement", simu = a.k === "Simu-im60";
    d.body.classList.toggle("em", em);
    q("act").innerHTML = "<p class='no'>Activité " + (x.i + 1) + " sur " + A.length + (a.n && !em ? " · " + esc(a.n) : "") + "</p><h3>" + (em2 ? "Émargement de l’après-midi" : em ? "Émargement" : simu ? "Simulateur" : esc(a.b)) + "</h3><p>" + (em2 ? "Un appui l’ouvre sur les tablettes. Chacun touche son nom et signe." : em ? "Il est ouvert sur les tablettes. Chacun touche son nom et signe ; les signatures se comptent ci-dessus." : esc(a.s)) + "</p><div class='bs'>" +
      (simu ? "<button type='button' class='o' data-p='simu'>Lancer sur les tablettes</button><a class='o' style='background:#fff!important;color:#0e3d61!important;border-color:#0e3d61!important' href='" + esc(a.t.href) + "'>Ouvrir le simulateur ici</a>" : em ? (em2 ? "<button type='button' class='o' data-p='em2'>Lancer sur les tablettes</button>" : "") + "<a class='o' style='background:#fff!important;color:#0e3d61!important;border-color:#0e3d61!important' href='" + esc(a.t.href) + "'>Écran des signatures et QR code</a>" : "<a class='o' data-p='va' href='" + esc(a.t.href) + "'" + (a.k === "video" ? " data-lien='video'" : "") + ">Ouvrir</a>") +
      (x.i ? "<button type='button' data-p='av'>← Précédente</button>" : "") + "<button type='button' class='su' data-p='ap'>" + (n ? "Suivante : " + esc(n.k === "Simu-im60" ? "Simulateur" : n.b) + " →" : "Terminer la formation →") + "</button></div>";
    q("lst").innerHTML = A.map(function (y, i) { return "<li class='" + (x.f[y.k] ? "f" : "") + "'><button type='button' data-i='" + i + "'" + (i === x.i ? " aria-current='step'" : "") + ">" + (x.f[y.k] ? "✓ " : "") + esc(y.k === "Simu-im60" ? "Simulateur" : y.k === "emargement" ? "Émargement" : y.k === "evaluation" ? "Évaluation" : y.b) + "</button></li>"; }).join("");
  }
  /* lignes « où en est la formation » : mêmes données que la page de fin */
  function lignes(tout) {
    var f = F(); if (!f) return "<p>Choisissez une formation dans « Préparer ».</p>"; var n = (f.p || []).length, c = cpF === f.id ? CP : null, L = [], S = window.SUIVI, fr = function (s) { return s ? s.slice(0, 10).split("-").reverse().join("/") : ""; }, m = "?m=" + MOD, o = "#o=" + f.id;
    var l = function (ok, b, s, t, u) { L.push("<li class='" + (ok ? "ok" : "") + "'><i aria-hidden='true'>" + (ok ? "✓" : "○") + "</i><span><b>" + b + "</b><small>" + esc(s) + "</small></span><a href='" + u + "'>" + t + "</a></li>"); };
    var J = c ? Object.keys(c.em) : [], att = MOD === "1" ? 2 : 1;
    l(c && J.length >= att && J.every(function (j) { return c.em[j] >= n; }), "Émargement", c ? J.map(function (j) { return j + " : " + c.em[j] + " sur " + n; }).join(" · ") || "Aucune signature reçue" : S.relie() ? "Lecture du tableau…" : "Appareil non relié au tableau Google", "Voir", "emargement.html" + m);
    l(c && n && c.ev >= n, "Évaluations", c ? c.ev + " reçue" + (c.ev > 1 ? "s" : "") + " sur " + n : "…", "Afficher le QR code", "evaluation.html" + m);
    if (tout) { var a = S.lit(f.id, "dir"), b = S.lit(f.id, "par"), qr = (f.p || []).filter(function (p) { return p["q" + MOD]; }).length;
      l(!!a, "Mail à la DRH et aux cadres", a ? "Envoyé le " + fr(a) : "Pas encore noté envoyé", "Ouvrir", "fin-formation.html" + o); l(!!b, "Mail aux participants", b ? "Envoyé le " + fr(b) : "Pas encore noté envoyé", "Ouvrir", "fin-formation.html" + o);
      l(!!f.qs, "Mail du quiz", f.qs ? (f.qs > auj() ? "Programmé pour le " : "Envoyé le ") + fr(f.qs) : f.q ? "Prévu le " + fr(f.q) : "Pas encore programmé", "Ouvrir", "formateur.html" + o); l(n && qr >= n, "Quiz reçus", qr + " sur " + n, "Voir", "formateur.html" + o); }
    return "<ul>" + L.join("") + "</ul>";
  }
  function rendu() {
    var e = etat(), f = F(), g = (f ? f.id : "") + e; if (g !== dernier) { dernier = g; choix = ""; CP = null; }
    var v = choix || e, k = JSON.stringify([g, v, pos(), f, CP, lj("atir-suivi"), lj("atir-fin-jour")]); if (k === cle) return; cle = k;
    if (v !== ici) { ici = v; Object.keys(P).forEach(function (x) { P[x].hidden = x !== v; d.body.classList.toggle("et-" + x, x === v); }); Array.prototype.forEach.call(bar.children, function (b) { b.setAttribute("aria-selected", b.dataset.e === v); });
      if (v === "preparer") { var s = ses.querySelector("details.ses"); if (s) s.open = true; } if (v === "terminer" || v === "suivre") compte(); }
    dessine(); q("tv").innerHTML = "<h3>" + (e === "animer" ? "Avant de terminer" : "Émargement et évaluations") + "</h3>" + lignes(false); q("sv").innerHTML = "<h3>" + esc(f ? f.t || "Formation" : "Suivi") + "</h3>" + lignes(true) + "<p style='margin:12px 0 0'><a href='formateur.html#suivi'>Toutes les formations →</a></p>";
  }
  function va(e) { choix = e; rendu(); scrollTo({ top: 0, behavior: "smooth" }); }
  function compte() { var f = F(); if (!f || !window.SUIVI) return; SUIVI.compte(f.id).then(function (r) { if (r) { CP = r; cpF = f.id; rendu(); } }); }
  bar.onclick = function (e) { var b = e.target.closest("[data-e]"); if (b) va(b.dataset.e); };
  P.animer.addEventListener("click", function (e) {
    var b = e.target.closest("[data-p]"), i = e.target.closest("#lst [data-i]"), x = pos();
    if (i) { x.i = +i.dataset.i; garde(x); return rendu(); } if (!b) return; var a = b.dataset.p;
    if (a === "av") { x.i--; garde(x); rendu(); }
    if (a === "va") { x.f[A[x.i].k] = 1; garde(x); setTimeout(rendu, 50); }
    if (a === "em2") { var z = d.querySelector("#depart [data-a=em][data-j='Après-midi']"); if (z) z.click(); b.textContent = "✓ Envoyé aux tablettes"; }
    if (a === "simu") { x.f[A[x.i].k] = 1; garde(x); var g = d.querySelector("#tablettes [data-a=simu]"); if (g) g.click(); b.textContent = "✓ Envoyé aux tablettes"; }
    /* émargement encore ouvert sur les tablettes : fermé en passant à la suite, comme « Terminer l'émargement » */
    if (a === "ap") { var y = A[x.i]; x.f[y.k] = 1; if (/^emargement/.test(y.k) && window.TABLETTES && TABLETTES.enCours()) TABLETTES.finEmargement(); if (x.i < A.length - 1) { x.i++; garde(x); rendu(); scrollTo({ top: 0, behavior: "smooth" }); } else { garde(x); va("terminer"); } }
  });
  if (window.SUIVI) SUIVI.synchro().then(function () { cle = ""; rendu(); });
  rendu(); setInterval(rendu, 700); setInterval(function () { if (!d.hidden && (ici === "terminer" || ici === "suivre")) compte(); }, 20000);
})();
