/* tablettes.js — côté PC : commande des deux tablettes d'équipe (23/12/2026)
   Un seul QR code, scanné UNE FOIS : il porte la clé de ce PC (atir-tab-cle), qui ne change pas d'une session à l'autre.
   Rouge = équipe rouge + poste examens · Bleue = équipe bleue + scope. Émargement : l'une, l'autre ou les deux.
   À charger après relais.js et la fabrique de QR codes (makeQR). Sur les portails, après appareils.js (il choisit le PIN du simulateur, atir-im60-pin).
   - Portails, accueil : <div id="tablettes"></div> → QR code, état des tablettes, boutons.
   - Écran d'un jeu : la page définit window.TAB_JEU = { j:"rvs"|"chocs"|"istat"|"equipe", url:()=>adresse du QR code du jeu }
     → le jeu part tout seul sur les tablettes à l'ouverture, à « Nouvelle partie », et « Terminer » les remet en attente.
     Exception : si les tablettes sont sur le simulateur ou l'émargement, il faut toucher le bouton (on ne coupe ni un scénario ni une signature).
   - Émargement : <div id="tabEm"></div> et window.TAB_EMARG = { lien:(muet)=>adresse #s=… }.
   Messages : PC → {k:"cmd",x} (chiffré : n,j,s,h,p,c,f) ou {k:"qui"} ; tablette → {k:"tab",x} (chiffré : id,c,j,n). */
(function () {
  "use strict";
  var R = window.RELAIS, me = document.currentScript, BASE = (me && me.src ? me.src : location.href).split("?")[0].replace(/[^\/]*$/, "");
  if (!R || !window.crypto || !crypto.subtle) return;
  var NOM = { rvs: "PA = débit × RVS", chocs: "Quel traitement pour quel choc ?", istat: "Gaz du sang", equipe: "Du fauteuil au choc", simu: "Simulateur", emarg: "Émargement", att: "en attente" };
  var SIMU = 108e5, MAX = 432e5, KL = null, es = null, T = {}, CMD = { j: "att", n: 0 }, direct = false, DER = "", fini = false;
  var bloc = document.getElementById("tablettes"), J = window.TAB_JEU || null, pil = null;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var lit = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }, ecrit = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var CLE = lit("atir-tab-cle");
  if (!/^[\w-]{22}$/.test(CLE)) { CLE = btoa(String.fromCharCode.apply(null, crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); ecrit("atir-tab-cle", CLE); }
  function pin() { var p = lit("atir-im60-pin"); return /^\d{4}$/.test(p) ? p : "0000"; }
  function envoie(o, force) {
    if (!KL) { setTimeout(function () { envoie(o, force); }, 300); return; }
    o.k = "cmd"; o.n = Math.max(Date.now(), CMD.n + 1); if (force) o.f = 1;
    CMD = o; DER = ""; garde(); rendu();
    window.TABCLE.ferme(KL.c, o).then(function (m) { return R.envoie(KL.s, m); }).catch(function () { DER = "Envoi impossible : vérifiez le Wi-Fi."; rendu(); });
  }
  /* dernier ordre gardé sur ce PC : le courtier public ne garde pas toujours les messages */
  function garde() { ecrit("atir-tab-cmd", JSON.stringify(CMD)); }
  function reprend() { try { var c = JSON.parse(lit("atir-tab-cmd")); if (c && c.n > Date.now() - MAX) return c; } catch (e) {} return { j: "att", n: 0 }; }
  function etat(c) { var l = Object.keys(T[c] || {}).map(function (i) { return T[c][i]; }).filter(function (x) { return Date.now() - x.t < 26000; }); return { n: l.length, j: l.length ? l[l.length - 1].j : "" }; }
  function occupe(j) { return (CMD.j === j && Date.now() - CMD.n < SIMU) || etat("R").j === j || etat("B").j === j; }
  function session() { try { return new URL(J.url()).searchParams.get("s") || ""; } catch (e) { return ""; } }
  function lanceJeu(force) { if (!J) return; var u = new URL(J.url()); envoie({ j: J.j, s: u.searchParams.get("s"), h: u.hash }, force); }
  function codeEm() { try { return (window.TAB_EMARG.lien(true) || "").split("#s=")[1] || ""; } catch (e) { return ""; } }
  /* feuille d'émargement en cours (code #s=…) et demi-journées terminées */
  function lisEm(s) { try { return JSON.parse(new TextDecoder().decode(u8(String(s).replace(/-/g, "+").replace(/_/g, "/")))); } catch (e) { return null; } }
  var u8 = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  function marque(s, fini) { var e = lisEm(s), o = {}; if (!e) return; try { o = JSON.parse(lit("atir-em-fini")) || {}; } catch (x) {} if (fini) { var h = new Date(); o[e.f + "|" + e.j] = h.getHours() + " h " + String(h.getMinutes()).padStart(2, "0"); } else delete o[e.f + "|" + e.j]; ecrit("atir-em-fini", JSON.stringify(o)); }
  function emargement(s, c) { marque(s, false); envoie({ j: "emarg", c: c || "", s: s }); }
  function finEmargement() { if (CMD.j === "emarg") { marque(CMD.s, true); envoie({ j: "att" }); } }
  function attente() { if (CMD.j !== "att") envoie({ j: "att" }); }
  function recoit(m) {
    if (m.k === "cmd" && m.n > CMD.n && m.n > Date.now() - MAX) { CMD = m; garde(); rendu(); }
    if (m.k === "tab" && (m.c === "R" || m.c === "B")) {
      ["R", "B"].forEach(function (c) { if (T[c]) delete T[c][m.id]; });   /* une tablette qui change de couleur quitte l'ancienne */
      (T[m.c] = T[m.c] || {})[m.id] = { t: Date.now(), j: m.j }; rendu();
    }
  }
  function relie() {
    CMD = reprend(); es = R.ecoute(KL.s);
    es.onopen = function () {
      setTimeout(function () {
        direct = true; R.envoie(KL.s, { k: "qui" }).catch(function () {});
        /* ouverture d'un jeu : envoyé tout seul, sauf si un scénario ou l'émargement est en cours */
        if (J) setTimeout(function () { if (!fini && !occupe("simu") && !occupe("emarg") && !(CMD.j === J.j && CMD.s === session())) lanceJeu(); }, 1500);
        rendu();
      }, 50);
    };
    es.onmessage = function (e) {
      var m; try { m = JSON.parse(JSON.parse(e.data).message); } catch (x) { return; }
      if (!m || !m.x || (m.k === "tab" && !direct)) return;
      window.TABCLE.ouvre(KL.c, m).then(recoit).catch(function () {});
    };
  }
  var css = document.createElement("style");
  css.textContent = ".tbx{background:#fff;color:#11202d;border-radius:16px;border-top:6px solid #1d7a4c;box-shadow:0 10px 30px rgba(0,0,0,.2);padding:16px 20px;margin-top:18px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 22px;align-items:center}" +
    ".tbx .q{border:0;background:none;padding:0;cursor:zoom-in;line-height:0}.tbx .q svg{width:150px;height:150px}.tbx h3{font:800 21px/1.15 Archivo,sans-serif;margin:0 0 4px}.tbx p{margin:0 0 8px;font-size:15px;line-height:1.4;color:#4f6070}" +
    ".tbe{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.tbe span{border-radius:99px;padding:4px 14px;font-weight:700;font-size:15px;color:#fff}.tbe .R{background:#c22822}.tbe .B{background:#22659d}.tbe .off{background:#e6ecf1;color:#4f6070}" +
    ".tbb{display:flex;flex-wrap:wrap;gap:8px}.tbb a,.tbb button,.tbp button{font:inherit;font-size:16px;font-weight:700;line-height:1.2;min-height:46px;display:inline-flex;align-items:center;border-radius:11px;border:2px solid #cfdae3;background:#fff;color:#0e3d61;padding:6px 16px;cursor:pointer;text-decoration:none}.tbb button.go{background:#1d7a4c;border-color:#1d7a4c;color:#fff}" +
    ".tbo{position:fixed;inset:0;z-index:2147483100;background:rgba(5,15,25,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;text-align:center;padding:20px}.tbo div{background:#fff;border-radius:16px;padding:14px;line-height:0}.tbo svg{width:min(66vmin,600px);height:min(66vmin,600px)}.tbo b{font:800 28px Archivo,sans-serif}.tbo button{font:inherit;font-weight:700;min-height:48px;border-radius:11px;border:0;background:#fff;color:#0e3d61;padding:8px 22px;cursor:pointer}" +
    ".tbp{position:fixed;left:12px;bottom:12px;z-index:2147481000;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;background:#fff;color:#11202d;border-radius:14px;padding:6px 12px;box-shadow:0 4px 16px rgba(0,0,0,.3);font:700 14px/1.2 'Atkinson Hyperlegible',system-ui,sans-serif;max-width:calc(100vw - 230px)}.tbp i{width:12px;height:12px;border-radius:50%;display:inline-block;margin-right:4px;border:2px solid var(--c)}.tbp i.on{background:var(--c)}.tbp button{font-size:14px;min-height:36px;padding:4px 12px}" +
    /* place réservée en bas de l'écran du jeu, pour ne rien cacher */
    "body.tbj main{padding-bottom:68px!important}body.tbj #toast{bottom:74px}" +
    ".tbm{border:2px solid #cfdae3;border-radius:12px;padding:12px 14px;margin:12px 0;color:#11202d}.tbm h3{font:800 18px/1.2 Archivo,sans-serif;margin:0 0 6px}.tbm .tbb button{width:auto;margin:0}.tbm p{margin:8px 0 0}" +
    "@media(max-width:620px){.tbx{grid-template-columns:1fr}}@media print{.tbp,.tbx{display:none}}";
  document.head.appendChild(css);
  var lien = function () { return BASE + "tablette.html#k=" + CLE; };
  function qrGrand(u, ti, tx) {
    if (typeof u !== "string") u = "";
    var o = document.createElement("div"); o.className = "tbo"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
    o.innerHTML = "<b>" + (ti || "Les deux tablettes") + "</b><div>" + makeQR(u || lien(), 600) + "</div><span>" + (tx || "Le même QR code pour les deux, une seule fois. Puis touchez la couleur : rouge ou bleue.") + "</span><button type='button'>Fermer</button>";
    o.onclick = function (e) { if (e.target === o || e.target.tagName === "BUTTON") o.remove(); };
    o.onkeydown = function (e) { if (e.key === "Escape") o.remove(); };
    document.body.appendChild(o); o.querySelector("button").focus();
  }
  var cle = "";
  function rendu() {
    var r = etat("R"), b = etat("B"), em = document.getElementById("tabEm"), k = JSON.stringify([r, b, CMD.j, CMD.s, CMD.c, DER, direct, !!window.TAB_EMARG]); if (k === cle) return; cle = k;
    var p = function (c, e, n, s) { return "<span class='" + (e.n ? c : "off") + "'>" + (e.n ? "✓ " : "○ ") + n + (e.n > 1 ? " (" + e.n + " appareils !)" : "") + " · " + (e.n ? esc(e.j === "simu" ? s : NOM[e.j] || "") : "pas reliée") + "</span>"; };
    var puces = "<div class='tbe'>" + p("R", r, "Rouge", "poste examens") + p("B", b, "Bleue", "scope") + "</div>", er = DER ? "<p style='margin-top:8px;color:#9b1c14'>" + esc(DER) + "</p>" : "";
    if (bloc) {
      var mod = document.querySelector("#session[data-module]"), jx = mod && mod.dataset.module === "2" ? [["jeu-equipe.html", NOM.equipe]] : [["rvs.html", NOM.rvs], ["jeu-chocs.html", NOM.chocs], ["../jeux-istat/istat.html", NOM.istat], ["jeu-equipe.html", NOM.equipe]];
      bloc.innerHTML = "<div class='tbx'><button type='button' class='q' aria-label='Agrandir le QR code des tablettes'>" + makeQR(lien(), 150) + "</button><div><h3>Les deux tablettes : un seul QR code</h3>" +
        "<p>À scanner une seule fois avec chaque tablette, puis toucher sa couleur. Ensuite, tout se lance ici : ce que vous ouvrez s’affiche tout seul sur les tablettes.</p>" + puces +
        "<div class='tbb'><a href='emargement.html" + (mod ? "?m=" + mod.dataset.module : "") + "'>Émargement</a>" + jx.map(function (x) { return "<a href='" + BASE + x[0] + "'>" + esc(x[1]) + "</a>"; }).join("") + "<button type='button' class='go' data-a='simu'>Simulateur : examens + scope</button><button type='button' data-a='att'>Mettre en attente</button></div>" + er + "</div></div>";
      bloc.querySelector(".q").onclick = qrGrand;
      bloc.querySelector("[data-a=simu]").onclick = function () { envoie({ j: "simu", p: pin() }); };
      bloc.querySelector("[data-a=att]").onclick = function () { envoie({ j: "att" }); };
    }
    if (em && window.TAB_EMARG) {
      var on = CMD.j === "emarg", bt = function (c, t) { return "<button type='button' data-c='" + c + "'" + (on && (CMD.c || "") === c ? " class='go' aria-pressed='true'>✓ " : ">") + t + "</button>"; };
      em.innerHTML = "<div class='tbm'><h3>Signer sur les tablettes</h3>" + puces + "<div class='tbb'>" + bt("", "Les deux tablettes") + bt("R", "Rouge") + bt("B", "Bleue") + (on ? "<button type='button' data-c='x'>Terminer l’émargement</button>" : "") + "<button type='button' data-c='q'>QR tablettes</button></div><p class='m'>Chacun touche son nom et signe. La tablette revient toute seule à la liste pour la personne suivante.</p>" + er + "</div>";
      em.onclick = function (e) {
        var x = e.target.closest("[data-c]"); if (!x) return; var c = x.dataset.c;
        if (c === "q") return qrGrand(); if (c === "x") return finEmargement();
        if (!window.TAB_EMARG.lien()) return; emargement(codeEm(), c);
      };
    }
    if (J) {
      if (!pil) { pil = document.createElement("div"); pil.className = "tbp"; document.body.classList.add("tbj"); document.body.appendChild(pil); }
      var ici = CMD.j === J.j && CMD.s === session(), pt = function (e, c, n) { return "<span><i class='" + (e.n ? "on" : "") + "' style='--c:" + c + "'></i>" + n + "</span>"; };
      pil.innerHTML = "<span>Tablettes</span>" + pt(r, "#c22822", "rouge" + (r.n ? " ✓" : " –")) + pt(b, "#22659d", "bleue" + (b.n ? " ✓" : " –")) +
        "<button type='button' data-a='jeu'>" + (ici ? "Renvoyer" : occupe("simu") ? "Quitter le simulateur, envoyer ce jeu" : occupe("emarg") ? "Terminer l’émargement, envoyer ce jeu" : "Envoyer ce jeu") + "</button><button type='button' data-a='qr'>QR tablettes</button><button type='button' data-a='tel'>Secours : téléphone</button>";
      pil.querySelector("[data-a=tel]").onclick = function () { qrGrand(J.url(), "Jouer sur un téléphone", "Au cas où : un téléphone par équipe. Il remplace la tablette de la couleur choisie."); };
      pil.querySelector("[data-a=jeu]").onclick = function () { if (CMD.j === "emarg") marque(CMD.s, true); lanceJeu(true); };
      pil.querySelector("[data-a=qr]").onclick = qrGrand;
    }
  }
  var emVu = "", emT = 0;
  setInterval(function () {
    /* « Nouvelle partie » : le code du jeu a changé → les tablettes suivent */
    if (J && direct && !fini && CMD.j === J.j && CMD.s !== session()) lanceJeu();
    /* émargement en cours et demi-journée, lieu ou noms changés sur le PC : la feuille des tablettes suit (après 3 s sans changement) */
    if (window.TAB_EMARG && direct && CMD.j === "emarg") { var c = codeEm(); if (c !== emVu) { emVu = c; emT = Date.now(); } else if (c && c !== CMD.s && Date.now() - emT > 3000 && !document.hidden && (lisEm(c) || {}).f === (lisEm(CMD.s) || {}).f) /* 29/12 : une page d'émargement restée ouverte sur le matin ne remplace plus la feuille de l'après-midi */ envoie({ j: "emarg", c: CMD.c || "", s: c }); }
    rendu();
  }, 1000);
  /* « Terminer le jeu » (terminer.js) : les tablettes reviennent en attente */
  if (J) {
    var avant = window.TERMINER_AVANT;
    window.TERMINER_AVANT = function () { try { if (avant) avant(); } finally { fini = true; if (CMD.j === J.j) envoie({ j: "att" }); } };
  }
  window.TABLETTES = { redessine: rendu, emargement: emargement, finEmargement: finEmargement, attente: attente, enCours: function () { return CMD.j === "emarg" ? lisEm(CMD.s) : null; } };
  function debut() { window.TABCLE.cles(CLE).then(function (k) { KL = k; relie(); rendu(); }); }
  if (window.TABCLE) debut(); else { var x = document.createElement("script"); x.src = BASE + "tablettes-cle.js?v=1"; x.onload = debut; document.head.appendChild(x); }
})();
