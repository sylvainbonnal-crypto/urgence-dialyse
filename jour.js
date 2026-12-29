/* jour.js — les formations du jour (29/12/2026, demande de Sylvain) : ordre matin puis après-midi, formation en cours bien visible,
   formation terminée protégée (il faut confirmer pour la rouvrir), passage de l'une à l'autre en un appui.
   Chargé avant session.js, depart.js, emargement.html, evaluation.html, fin-formation.html et formateur.html.
   atir-lance = {d, m, f, fin} (formation commencée, écrit par depart.js) ; atir-fin-jour = {"<formation>": {d, h}} (formations terminées sur ce PC). */
(function () {
  "use strict";
  var FK = "atir-fin-jour", lj = function (k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, ecrit = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var nrm = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[^a-z]/g, ""); }, esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var auj = function () { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  /* 0 = matin, 1 = journée ou non précisé, 2 = après-midi */
  var rang = function (f) { var s = nrm(f && f.t); return /apres|aprem|pm$/.test(s) ? 2 : /matin|am$/.test(s) ? 0 : 1; };
  /* listes : date la plus récente en haut ; le même jour, matin puis après-midi */
  var cmp = function (a, b) { return b.d.localeCompare(a.d) || rang(a) - rang(b) || String(a.t || "").localeCompare(String(b.t || ""), "fr"); };
  var lance = function () { var x = lj("atir-lance"); return x.d === auj() ? x : null; };
  var finie = function (f) { var L = lance(), x = f && lj(FK)[f.id]; return x ? x.h || "✓" : f && L && L.f === f.id && L.fin ? L.fin : ""; };
  function finit(id, h) { var o = lj(FK), t = Date.now(); Object.keys(o).forEach(function (k) { if (!(new Date(o[k].d) > t - 60 * 864e5)) delete o[k]; }); o[id] = { d: auj(), h: h }; ecrit(FK, o); }
  function rouvre(id) { var o = lj(FK); delete o[id]; ecrit(FK, o); var L = lance(); if (L && L.f === id && L.fin) { delete L.fin; ecrit("atir-lance", L); } }
  var enCours = function () { var L = lance(); return L && !L.fin && L.f ? L.f : ""; };
  var derniere = function () { var L = lance(); return L ? L.f || "" : ""; };
  var duJour = function (l, m) { return (l || []).filter(function (f) { return f && f.d === auj() && (!m || !f.m || f.m === m); }).sort(cmp); };
  /* la formation à proposer : celle en cours, sinon celle du jour non terminée qui correspond à l'heure */
  function choix(l, m) {
    var A = duJour(l, m); if (!A.length) A = duJour(l); if (!A.length) return null;
    var c = enCours(), e = A.find(function (f) { return f.id === c; }); if (e) return e;
    var N = A.filter(function (f) { return !finie(f); }); if (!N.length) return A[A.length - 1];
    var r = new Date().getHours() < 12 ? 0 : 2; return N.find(function (f) { return rang(f) === r; }) || N[0];
  }
  var nom = function (f) { return f.t || (f.m ? "Module " + f.m : "Formation"); };
  /* texte ajouté dans les listes déroulantes */
  var marque = function (f) { return f.id === enCours() ? "● EN COURS · " : finie(f) && f.d === auj() ? "✓ terminée · " : ""; };
  /* formation du jour terminée : jamais choisie sans le dire */
  function permis(f) { return !f || f.d !== auj() || !finie(f) || confirm("« " + nom(f) + " » est TERMINÉE (" + finie(f) + ").\n\nL’ouvrir quand même ?"); }
  var css = document.createElement("style");
  css.textContent = ".jf{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:10px;margin:0 0 14px}.jf>div{background:#fff;color:#11202d;border-radius:14px;padding:12px 16px;border:3px solid #cfdae3;display:flex;flex-direction:column;gap:4px}" +
    ".jf b{font:800 20px/1.15 Archivo,sans-serif}.jf small{font-size:15px;color:#4f6070}.jf .e{align-self:flex-start;font:800 14px Archivo,sans-serif;border-radius:99px;padding:4px 12px;background:#e6ecf1;color:#33475a}" +
    ".jf .c{border-color:#1d7a4c;box-shadow:0 0 0 4px rgba(120,230,170,.55)}.jf .c .e{background:#1d7a4c;color:#fff}.jf .t{background:#e9eef2;border-style:dashed}.jf .t b{color:#4f6070}.jf .v{outline:4px solid #ffd27a;outline-offset:2px}" +
    ".jf button{font:inherit;font-weight:700;min-height:46px;width:auto;margin:6px 0 0;border-radius:11px;border:2px solid #0e3d61;background:#0e3d61;color:#fff;padding:6px 14px;cursor:pointer}.jf .t button{background:none;border-color:#8aa3b8;color:#33475a;font-weight:400;min-height:40px}.jf .w{font-weight:700;color:#7a4a00;margin-top:6px}.jf a{color:#0e3d61;font-weight:700;margin-top:4px}" +
    ".jfal{background:#ffd27a;color:#0b1c2b;border-radius:12px;padding:12px 16px;margin:0 0 14px;font-weight:700;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center}.jfal button{font:inherit;font-weight:700;width:auto;margin:0;min-height:46px;border-radius:11px;border:2px solid #0b1c2b;background:#0b1c2b;color:#fff;padding:6px 16px;cursor:pointer}";
  document.head.appendChild(css);
  /* bandeau : une carte par formation du jour, matin à gauche, après-midi à droite.
     o = {l, m, vu:id affiché, bouton:(f, terminée) => texte, extra:(f) => html} ; rend "" s'il n'y a rien aujourd'hui */
  function cartes(o) {
    var A = duJour(o.l, o.m), c = enCours(); if (!A.length) return "";
    return "<div class='jf'>" + A.map(function (f) {
      var z = finie(f), k = f.id === c, v = f.id === o.vu, n = (f.p || []).length;
      return "<div class='" + (k ? "c" : z ? "t" : "") + (v ? " v" : "") + "'><span class='e'>" + (k ? "● EN COURS" : z ? "✓ Terminée" + (z === "✓" ? "" : " à " + esc(z)) : "Pas en cours") + "</span><b>" + esc(nom(f)) + "</b><small>" + n + " participant" + (n > 1 ? "s" : "") + (f.fo ? " · " + esc(f.fo) : "") + "</small>" +
        (v ? "<span class='w'>▲ Affichée sur cette page</span>" : "<button type='button' data-jf='" + esc(f.id) + "'>" + esc(o.bouton ? o.bouton(f, !!z) : z ? "Rouvrir…" : "Passer à cette formation") + "</button>") + (o.extra ? o.extra(f, !!z) : "") + "</div>";
    }).join("") + "</div>";
  }
  window.JOURF = { cmp: cmp, rang: rang, finie: finie, finit: finit, rouvre: rouvre, enCours: enCours, derniere: derniere, duJour: duJour, choix: choix, permis: permis, marque: marque, cartes: cartes, nom: nom };
})();
