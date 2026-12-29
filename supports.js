/* supports.js — les supports pédagogiques et leurs miniatures, pour le mail de fin de formation et le mail du quiz (29/12/2026, demande de Sylvain).
   Chargé par fin-formation.html et formateur.html, après liens.js.
   Images du dossier vignettes/ : adresse publique obligatoire (une messagerie n'affiche pas une image de l'appareil).
   Nouveau support du site : l'ajouter dans SUP, mettre vignettes/<nom de la page>.jpg et son nom dans VIGN. */
(function () {
  "use strict";
  var SITE = /github\.io$/.test(location.hostname) ? new URL(".", location.href.split("#")[0]).href : "https://sylvainbonnal-crypto.github.io/urgence-dialyse/";
  var IST = "https://sylvainbonnal-crypto.github.io/jeux-istat/", G = "https://docs.google.com/presentation/d/", LC = window.LIENS_COMMUNS || {};
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var SUP = {
    "1": [["Diaporama · partie 1", G + "1bHCrGkoHbjA3s176kXn3armOxrhK8nF4_bV8NJ1Ok3M/edit?usp=drive_link"], ["Diaporama · partie 2", G + "10TSskpZaNP7xmnVM4qKXQGxM2c6dOYdAQBvb4HaeJa8/edit?usp=drive_link"], ["Diaporama · partie 3", G + "1BVGwZ4_MzWLuunJ2aOvcm65eWXC_A2dWpF6YSzlaqUM/edit?usp=drive_link"],
      ["Comment agir ?", SITE + "comment-agir.html?p=1"], ["PA = débit × RVS", SITE + "rvs.html?p=1"], ["Volémie, natrémie, kaliémie", IST + "volemie.html?p=1"], ["Volémie : biais et limites", IST + "volemie-biais.html?p=1"], ["Équilibre acido-basique", IST + "equilibre.html?p=1"], ["Auscultation pulmonaire", SITE + "auscultation.html?p=1"]],
    "2": [["Présentation du module 2", G + "1r03HhetY2RRyjVc4WdhjYdAN_OLMHmXPhNZdUlK_Y30/edit?usp=drive_link"]]
  };
  var VID = { t: LC.videoTitre || "Vidéo de la formation", u: LC.video || "https://youtu.be/go5c1RRuMTQ" };
  var VIGN = ["equilibre", "volemie", "volemie-biais", "rvs", "auscultation", "comment-agir"];
  var ytId = function (u) { return (String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] || ""; };
  function vign(a, u, vid) {
    var y = ytId(u); if (y && /youtu/.test(u)) return "https://i.ytimg.com/vi/" + y + "/mqdefault.jpg";
    var pg = (u.match(/github\.io\/.*?([\w-]+)\.html/) || [])[1], pt = (a.match(/partie\s*([123])/i) || [])[1];
    return SITE + "vignettes/" + (vid ? "video" : VIGN.indexOf(pg) >= 0 ? pg : /docs\.google\.com\/presentation/.test(u) ? (pt ? "dia-" + pt : /module\s*2/i.test(a) ? "dia-m2" : "dia") : "lien") + ".jpg";
  }
  /* l = [[titre, adresse, image]] ; image bloquée par la messagerie : le titre, cliquable aussi, reste dessous */
  function vignettes(l) {
    var h = '<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;max-width:660px;table-layout:fixed">';
    for (var i = 0; i < l.length; i += 2) h += "<tr>" + [l[i], l[i + 1]].map(function (x) { return x ? '<td width="50%" valign="top" style="width:50%;padding:0 8px 16px 0;vertical-align:top"><a href="' + esc(x[1]) + '" target="_blank" style="color:#1f5f94;text-decoration:none;font:bold 15px/1.35 Arial,sans-serif"><img src="' + esc(x[2]) + '" alt="" width="310" style="display:block;width:100%;max-width:310px;height:auto;border:1px solid #c5d2dc;border-radius:8px;margin-bottom:6px">' + esc(x[0]) + "</a></td>" : '<td width="50%"></td>'; }).join("") + "</tr>";
    return h + "</table>";
  }
  /* supports des modules demandés + la vidéo : [[titre, adresse, image]] */
  function liste(mods) {
    var l = []; mods.forEach(function (m) { (SUP[m] || []).forEach(function (x) { l.push([x[0], x[1], vign(x[0], x[1])]); }); });
    if (VID.u) l.push(["▶ " + VID.t, VID.u, vign(VID.t, VID.u, 1)]);
    return l;
  }
  window.SUPPORTS = { SUP: SUP, VID: VID, ytId: ytId, vign: vign, vignettes: vignettes, liste: liste };
})();
