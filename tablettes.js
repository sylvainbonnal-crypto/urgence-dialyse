/* tablettes.js — côté PC : commande des deux tablettes d'équipe (23/12/2026)
   Un seul QR code (tablette.html?s=PIN), scanné une fois par session ; ensuite tout se lance depuis le PC.
   Rouge = équipe rouge + poste examens · Bleue = équipe bleue + scope.
   À charger après relais.js et qr.js (et après appareils.js sur les portails : c'est lui qui choisit le PIN, atir-im60-pin).
   - Portails, accueil : <div id="tablettes"></div> → QR code, état des tablettes, boutons.
   - Écran d'un jeu : la page définit window.TAB_JEU = { j:"chocs"|"equipe", url:()=>adresse du QR code }
     → le jeu part tout seul sur les tablettes à l'ouverture, à « Nouvelle partie », et « Terminer » les remet en attente.
     Exception : si les tablettes sont sur le simulateur, il faut toucher « Envoyer ce jeu » (on ne coupe pas un scénario).
   Messages (sujet tab-dialyse-<PIN>) : PC → {k:"cmd",n,j,s,h,f} ou {k:"qui"} ; tablette → {k:"tab",id,c,j}. */
(function () {
  "use strict";
  var R = window.RELAIS; if (!R) return;
  var NOM = { chocs: "Quel traitement pour quel choc ?", equipe: "Du fauteuil au choc", simu: "Simulateur", att: "en attente" };
  var PIN = "", es = null, T = {}, CMD = { j: "att", n: 0 }, direct = false, DER = "";
  var bloc = document.getElementById("tablettes"), J = window.TAB_JEU || null, pil = null;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  function pin() { var p = ""; try { p = localStorage.getItem("atir-im60-pin") || ""; } catch (e) {} return /^\d{4}$/.test(p) ? p : "0000"; }
  var sujet = function () { return "tab-dialyse-" + PIN; };
  function envoie(o, force) {
    o.k = "cmd"; o.n = Math.max(Date.now(), CMD.n + 1); if (force) o.f = 1;
    CMD = o; garde(); rendu(); R.envoie(sujet(), o).catch(function () { DER = "Envoi impossible : vérifiez le Wi-Fi."; rendu(); });
  }
  /* dernier ordre gardé sur ce PC : le courtier public ne garde pas toujours les messages */
  function garde() { try { localStorage.setItem("atir-tab-cmd", JSON.stringify({ p: PIN, c: CMD })); } catch (e) {} }
  function reprend() { try { var o = JSON.parse(localStorage.getItem("atir-tab-cmd")); if (o && o.p === PIN && o.c && o.c.n > Date.now() - 432e5) return o.c; } catch (e) {} return { j: "att", n: 0 }; }
  function simuEnCours() { return (CMD.j === "simu" && Date.now() - CMD.n < 108e5) || etat("R").j === "simu" || etat("B").j === "simu"; }
  function session() { try { return new URL(J.url()).searchParams.get("s") || ""; } catch (e) { return ""; } }
  function lanceJeu(force) { if (!J) return; var u = new URL(J.url()); envoie({ j: J.j, s: u.searchParams.get("s"), h: u.hash }, force); }
  function relie() {
    var p = pin(); if (p === PIN) return; PIN = p; if (es) es.close();
    T = {}; CMD = reprend(); direct = false; DER = "";
    var moi = es = R.ecoute(sujet());
    es.onopen = function () {
      setTimeout(function () {
        if (es !== moi) return; direct = true; R.envoie(sujet(), { k: "qui" }).catch(function () {});
        /* ouverture d'un jeu : envoyé tout seul, sauf si un scénario est en cours */
        if (J) setTimeout(function () { if (es === moi && !fini && !simuEnCours() && !(CMD.j === J.j && CMD.s === session())) lanceJeu(); }, 1500);
        rendu();
      }, 50);
    };
    es.onmessage = function (e) {
      var m; try { m = JSON.parse(JSON.parse(e.data).message); } catch (x) { return; } if (!m) return;
      if (m.k === "cmd" && m.n > CMD.n && m.n > Date.now() - 432e5) { CMD = m; garde(); rendu(); }
      if (m.k === "tab" && direct && (m.c === "R" || m.c === "B")) {
        /* une tablette qui change de couleur quitte l'ancienne */
        ["R", "B"].forEach(function (c) { if (T[c]) { delete T[c][m.id]; } });
        (T[m.c] = T[m.c] || {})[m.id] = { t: Date.now(), j: m.j }; rendu();
      }
    };
    rendu();
  }
  function etat(c) { var l = Object.keys(T[c] || {}).map(function (i) { return T[c][i]; }).filter(function (x) { return Date.now() - x.t < 26000; }); return { n: l.length, j: l.length ? l[l.length - 1].j : "" }; }
  var css = document.createElement("style");
  css.textContent = ".tbx{background:#fff;color:#11202d;border-radius:16px;border-top:6px solid #1d7a4c;box-shadow:0 10px 30px rgba(0,0,0,.2);padding:16px 20px;margin-top:18px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 22px;align-items:center}" +
    ".tbx .q{border:0;background:none;padding:0;cursor:zoom-in;line-height:0}.tbx .q svg{width:150px;height:150px}.tbx h3{font:800 21px/1.15 Archivo,sans-serif;margin:0 0 4px}.tbx p{margin:0 0 8px;font-size:15px;line-height:1.4;color:#4f6070}" +
    ".tbe{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.tbe span{border-radius:99px;padding:4px 14px;font-weight:700;font-size:15px;color:#fff}.tbe .R{background:#c22822}.tbe .B{background:#22659d}.tbe .off{background:#e6ecf1;color:#4f6070}" +
    ".tbb{display:flex;flex-wrap:wrap;gap:8px}.tbb a,.tbb button,.tbp button{font:inherit;font-size:16px;font-weight:700;line-height:1.2;min-height:46px;display:inline-flex;align-items:center;border-radius:11px;border:2px solid #cfdae3;background:#fff;color:#0e3d61;padding:6px 16px;cursor:pointer;text-decoration:none}.tbb button.go{background:#1d7a4c;border-color:#1d7a4c;color:#fff}" +
    ".tbo{position:fixed;inset:0;z-index:2147483100;background:rgba(5,15,25,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;text-align:center;padding:20px}.tbo div{background:#fff;border-radius:16px;padding:14px;line-height:0}.tbo svg{width:min(66vmin,600px);height:min(66vmin,600px)}.tbo b{font:800 28px Archivo,sans-serif}.tbo button{font:inherit;font-weight:700;min-height:48px;border-radius:11px;border:0;background:#fff;color:#0e3d61;padding:8px 22px;cursor:pointer}" +
    ".tbp{position:fixed;left:12px;bottom:12px;z-index:2147481000;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;background:#fff;color:#11202d;border-radius:14px;padding:6px 12px;box-shadow:0 4px 16px rgba(0,0,0,.3);font:700 14px/1.2 'Atkinson Hyperlegible',system-ui,sans-serif;max-width:calc(100vw - 230px)}.tbp i{width:12px;height:12px;border-radius:50%;display:inline-block;margin-right:4px;border:2px solid var(--c)}.tbp i.on{background:var(--c)}.tbp button{font-size:14px;min-height:36px;padding:4px 12px}" +
    /* place réservée en bas de l'écran du jeu, pour ne rien cacher */
    "body.tbj main{padding-bottom:68px!important}body.tbj #toast{bottom:74px}" +
    "@media(max-width:620px){.tbx{grid-template-columns:1fr}}@media print{.tbp,.tbx{display:none}}";
  document.head.appendChild(css);
  var lien = function () { return new URL("tablette.html", location.href.split("#")[0].split("?")[0]).href + "?s=" + PIN; };
  function qrGrand() {
    var o = document.createElement("div"); o.className = "tbo"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
    o.innerHTML = "<b>Les deux tablettes</b><div>" + makeQR(lien(), 600) + "</div><span>Le même QR code pour les deux. Puis touchez la couleur : rouge ou bleue.</span><button type='button'>Fermer</button>";
    o.onclick = function (e) { if (e.target === o || e.target.tagName === "BUTTON") o.remove(); };
    o.onkeydown = function (e) { if (e.key === "Escape") o.remove(); };
    document.body.appendChild(o); o.querySelector("button").focus();
  }
  var cle = "";
  function rendu() {
    var r = etat("R"), b = etat("B"), k = JSON.stringify([PIN, r, b, CMD.j, CMD.s, DER, direct]); if (k === cle) return; cle = k;
    if (bloc) {
      var p = function (c, e, n, s) { return "<span class='" + (e.n ? c : "off") + "'>" + (e.n ? "✓ " : "○ ") + n + (e.n > 1 ? " (" + e.n + " appareils !)" : "") + " · " + (e.n ? esc(e.j === "simu" ? s : NOM[e.j] || "") : "pas reliée") + "</span>"; };
      bloc.innerHTML = "<div class='tbx'><button type='button' class='q' aria-label='Agrandir le QR code des tablettes'>" + makeQR(lien(), 150) + "</button><div><h3>Les deux tablettes : un seul QR code</h3>" +
        "<p>À scanner une fois par session avec chaque tablette, puis toucher sa couleur. Ensuite, ouvrez un jeu sur ce PC : il s’affiche tout seul sur les tablettes.</p>" +
        "<div class='tbe'>" + p("R", r, "Rouge", "poste examens") + p("B", b, "Bleue", "scope") + "</div>" +
        "<div class='tbb'><a href='jeu-chocs.html'>Quel traitement pour quel choc ?</a><a href='jeu-equipe.html'>Du fauteuil au choc</a><button type='button' class='go' data-a='simu'>Simulateur : examens + scope</button><button type='button' data-a='att'>Mettre en attente</button></div>" + (DER ? "<p style='margin-top:8px;color:#9b1c14'>" + esc(DER) + "</p>" : "") + "</div></div>";
      bloc.querySelector(".q").onclick = qrGrand;
      bloc.querySelectorAll("[data-a]").forEach(function (x) { x.onclick = function () { DER = ""; envoie({ j: x.dataset.a }); }; });
    }
    if (J) {
      if (!pil) { pil = document.createElement("div"); pil.className = "tbp"; document.body.classList.add("tbj"); document.body.appendChild(pil); }
      var ici = CMD.j === J.j && CMD.s === session(), pt = function (e, c, n) { return "<span><i class='" + (e.n ? "on" : "") + "' style='--c:" + c + "'></i>" + n + "</span>"; };
      pil.innerHTML = "<span>Tablettes</span>" + pt(r, "#c22822", "rouge" + (r.n ? " ✓" : " –")) + pt(b, "#22659d", "bleue" + (b.n ? " ✓" : " –")) +
        "<button type='button' data-a='jeu'>" + (ici ? "Renvoyer" : simuEnCours() ? "Quitter le simulateur, envoyer ce jeu" : "Envoyer ce jeu") + "</button><button type='button' data-a='qr'>QR tablettes</button>";
      pil.querySelector("[data-a=jeu]").onclick = function () { DER = ""; lanceJeu(true); };
      pil.querySelector("[data-a=qr]").onclick = qrGrand;
    }
  }
  setInterval(function () {
    relie();
    /* « Nouvelle partie » : le code du jeu a changé → les tablettes suivent */
    if (J && direct && !fini && CMD.j === J.j && CMD.s !== session()) lanceJeu();
    rendu();
  }, 1000);
  var fini = false;
  /* « Terminer le jeu » (terminer.js) : les tablettes reviennent en attente */
  if (J) {
    var avant = window.TERMINER_AVANT;
    window.TERMINER_AVANT = function () { try { if (avant) avant(); } finally { fini = true; if (CMD.j === J.j) envoie({ j: "att" }); } };
  }
  relie();
})();
