/* depart.js — en tête des portails : « Commencer la formation » (23/12/2026, demande de Sylvain)
   <div id="depart" data-module="1|2"></div>, chargé après session.js et tablettes.js.
   Un seul bouton : le module est clairement marqué « sélectionné » (ici et sur l'accueil), la session du jour est validée,
   et l'émargement s'ouvre sur les deux tablettes (même si elles sont scannées après).
   Module 1 : émargement du matin PUIS de l'après-midi. Module 2 : matin OU après-midi.
   atir-lance = {d, m, f} (module lancé aujourd'hui) ; atir-em-fini = {"<formation>|Matin": "08 h 41"} (tablettes.js, emargement.html).
   28/12 : « Terminer la formation » au même endroit → vérification (émargement, évaluations, date du quiz), puis émargement fermé,
   quiz programmé (À faire), liste partagée, et fin-formation.html#o=…&fin=1 qui prépare les deux mails et les PDF. atir-lance.fin = heure.
   Sur l'accueil (pas de #depart) : seulement la tuile du module lancé, mise en évidence. */
(function () {
  "use strict";
  var R = document.getElementById("depart"), MOD = R ? R.dataset.module : "", LK = "atir-lance";
  var lj = function (k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, ecrit = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }, nrm = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[^a-z]/g, ""); };
  var auj = function () { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var formation = function () { var D = lj("atir-equipe"); return (D.l || []).find(function (f) { return f.id === D.cur; }) || null; };
  var lance = function () { var x = lj(LK); return x.d === auj() ? x : null; };
  document.head.insertAdjacentHTML("beforeend", "<style>" +
    ".dep{border-radius:18px;padding:18px 22px;margin:4px 0 16px;border:3px solid #fff;background:rgba(255,255,255,.08);color:#fff}" +
    ".dep h3{font:800 clamp(24px,2.6vw,40px)/1.1 Archivo,sans-serif;margin:0 0 4px}.dep p{margin:0 0 10px;font-size:17px;line-height:1.4}.dep .al{background:#ffd27a;color:#0b1c2b;border-radius:10px;padding:8px 14px;font-weight:700}" +
    ".dep.on{background:var(--c);border-color:#ffd27a;box-shadow:0 0 0 4px rgba(255,210,122,.35)}" +
    ".dep button{font:inherit;font-weight:700;min-height:48px;border-radius:11px;border:2px solid #fff;background:#fff;color:#0e3d61;padding:8px 18px;cursor:pointer}.dep button.l{background:none;color:#fff}.dep button.g{font:800 21px Archivo,sans-serif;min-height:60px;padding:10px 28px;background:#ffd27a;border-color:#ffd27a;color:#0b1c2b}.dep button:disabled{opacity:.5;cursor:default}.dep button:focus-visible{outline:4px solid #ffd27a;outline-offset:3px}" +
    ".dem{display:grid;gap:8px;margin-top:12px}.dem>div{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;background:#fff;color:#11202d;border-radius:12px;padding:10px 14px}.dem b{font:800 18px Archivo,sans-serif}.dem span{flex:1;min-width:180px}.dem button{border-color:#0e3d61}.dem button.g2{background:#1d7a4c;border-color:#1d7a4c;color:#fff}.dem .fait{color:#14603a;font-weight:700}.dem .cours{color:#7a5200;font-weight:700}" +
    ".dfi{margin-top:14px;border-top:2px solid rgba(255,255,255,.35);padding-top:14px}.dfi .pan{background:#fff;color:#11202d;border-radius:12px;padding:14px 18px}.dfi .pan b.h{font:800 20px Archivo,sans-serif}.dfi ul{list-style:none;margin:8px 0;padding:0}.dfi li{padding:4px 0}.dfi li.ko{color:#9b1c14;font-weight:700}.dfi label{display:block;font-weight:700;margin:8px 0 12px}.dfi input{display:block;font:inherit;min-height:46px;border:2px solid #cfdae3;border-radius:10px;padding:6px 10px;margin-top:3px;max-width:100%}.dfi .bts{display:flex;flex-wrap:wrap;gap:8px}.dfi .pan button{border-color:#0e3d61}.dfi .pan button.g{border-color:#ffd27a}.dfi a.g{display:inline-flex;align-items:center;font:800 21px Archivo,sans-serif;min-height:60px;padding:10px 28px;border-radius:11px;background:#ffd27a;color:#0b1c2b;text-decoration:none}" +
    "a.t.lance{outline:6px solid #ffd27a;outline-offset:3px;position:relative}.lance-b{display:inline-block;align-self:flex-start;background:#ffd27a;color:#0b1c2b;font:800 16px Archivo,sans-serif;border-radius:99px;padding:4px 14px;margin-bottom:6px}" +
    "</style>");
  /* ---------- accueil : la tuile du module lancé ---------- */
  function accueil() {
    var L = lance();
    ["1", "2"].forEach(function (m) {
      var a = document.querySelector('.big a[href="portail-module-' + m + '.html"]'); if (!a) return; var on = !!L && L.m === m, b = a.querySelector(".lance-b");
      a.classList.toggle("lance", on); if (on && !b) { a.insertAdjacentHTML("afterbegin", '<span class="lance-b"></span>'); b = a.querySelector(".lance-b"); } if (!on && b) b.remove();
      if (on) b.textContent = L.fin ? "✓ Formation terminée aujourd’hui" : "● En cours : " + ((lj("atir-equipe").l || []).find(function (f) { return f.id === L.f; }) || { t: "module " + L.m }).t;
    });
  }
  if (!R) { accueil(); addEventListener("storage", accueil); addEventListener("pageshow", accueil); return; }

  /* ---------- portail ---------- */
  var b64 = function (o) { return btoa(String.fromCharCode.apply(null, new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  var PAN = false, QD = "", EV = null, ENC = false;
  var SIG = {}, sigT = 0, cle = "", moment = "", SY = function () { var s = lj("atir-sync"); return /^https:\/\/script\.google(usercontent)?\.com\/[\w\/.-]+$/.test(s.u || "") ? s : null; };
  var devine = function (f) { var s = nrm(f && f.t); return /apres|aprem|pm/.test(s) ? "Après-midi" : /matin|am$/.test(s) ? "Matin" : new Date().getHours() < 12 ? "Matin" : "Après-midi"; };
  /* même feuille que emargement.html (mêmes champs, même ordre) ; les réglages y sont repris pour que les deux écrans disent la même chose */
  function feuille(f, j) {
    var O = lj("atir-emarg-opt"), o = O[f.id] || {}, l = String(o.l != null ? o.l : O._l || "").trim().slice(0, 50), fo = String(f.fo || o.fo || "").trim().slice(0, 80);
    O[f.id] = { j: j, m: MOD, fo: fo, l: l }; ecrit("atir-emarg-opt", O);
    return b64({ u: SY().u, f: f.id, d: f.d, m: MOD, j: j, l: l, fo: fo, n: (f.p || []).map(function (p) { return (p.p + " " + (p.n || "")).trim(); }).filter(Boolean) });
  }
  function emarge(f, j) { if (SY() && window.TABLETTES) window.TABLETTES.emargement(feuille(f, j)); }
  /* ---------- terminer la formation ---------- */
  var qDef = function (f) { if (f.q) return f.q; var a = f.d.split("-"), d = new Date(+a[0], a[1] - 1, +a[2] + 15); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  async function evals(f) {
    var s = SY(); EV = null; if (!s) return;
    try { var r = await fetch(s.u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ cle: s.k, lireEv: f.id }) }), o = await r.json(); if (o && o.ok && Array.isArray(o.ev)) { EV = { f: f.id, n: o.ev.length }; rendu(); } } catch (e) {}
  }
  /* 29/12 : les formations du jour, matin puis après-midi : laquelle est en cours, laquelle est finie, et passer de l'une à l'autre (jour.js) */
  var SUR = "";
  function bande(f) {
    var l = lj("atir-equipe").l || [], L = lance(), prise = L && L.m === MOD;
    return window.JOURF.cartes({ l: l, m: MOD, vu: f && f.id, bouton: function (x, z) { return SUR === x.id ? "Toucher encore pour confirmer" : z ? "Rouvrir cette formation…" : prise ? (L.fin ? "▶ Commencer celle-ci" : "▶ Passer à celle-ci") : "Choisir celle-ci"; },
      extra: function (x, z) { return z ? "<a href='fin-formation.html#o=" + esc(x.id) + "'>✉ Mails de fin de formation</a>" : ""; } });
  }
  function passe(id) {
    var J = window.JOURF, x = (lj("atir-equipe").l || []).find(function (y) { return y.id === id; }), L = lance(), sl = document.querySelector("#session .s-fs"); if (!x || !sl) return;
    var z = J.finie(x), quitte = L && L.m === MOD && !L.fin && L.f !== id;
    /* formation terminée, ou formation en cours qu'on quitte : deux appuis */
    if ((z || quitte) && SUR !== id) { SUR = id; rendu(); setTimeout(function () { if (SUR === id) { SUR = ""; rendu(); } }, 4000); return; }
    SUR = ""; if (z) J.rouvre(id);
    sl.value = id; var ev = new Event("change"); ev.jf = 1; sl.dispatchEvent(ev); moment = ""; PAN = false; QD = ""; EV = null;
    var f = formation(); if (!f || f.id !== id) return;
    if (L && L.m === MOD) commence(f, !z); else rendu();
  }
  function commence(f, ouvre) {
    /* 29/12 : autre formation que la précédente → tablettes en attente, simulateur coupé et passé à la nouvelle formation (suite.js) */
    var av = lance(), T = window.TABLETTES;
    if (av && av.f && av.f !== f.id) { if (T) { if (T.enCours()) T.finEmargement(); else T.attente(); } if (window.SUITE) window.SUITE.passe(av.f, f.id, MOD); }
    ecrit(LK, { d: auj(), m: MOD, f: f.id }); var v = document.querySelector("#session .s-ok"); if (v) v.click();
    var E = lj("atir-em-fini"), j = MOD === "1" ? (new Date().getHours() < 12 || !E[f.id + "|Matin"] ? "Matin" : "Après-midi") : moment || devine(f);
    if (ouvre && !E[f.id + "|" + j]) emarge(formation() || f, j);   /* émargement déjà fait : on ne le relance pas */
    scrollTo({ top: 0, behavior: "smooth" }); compte(); rendu();
  }
  function fin(f, J, fini) {
    var L = lance(), n = (f.p || []).length;
    if (ENC) return "<div class='dfi'><p><b>⟳ Enregistrement… les mails s’ouvrent dans un instant.</b></p></div>";
    if (L.fin) return "<div class='dfi'><p><b>✓ Formation terminée à " + esc(L.fin) + ".</b></p><div class='bts'><a class='g' href='fin-formation.html#o=" + esc(f.id) + "'>✉ Les mails de fin de formation</a><button type='button' class='l' data-a='rouvrir'>" + (SUR === f.id ? "Toucher encore pour confirmer" : "Reprendre la formation") + "</button></div></div>";
    if (!PAN) return "<div class='dfi'><button type='button' class='g' data-a='clore'>■ Terminer la formation</button></div>";
    var li = J.map(function (j) { var c = SIG.f === f.id ? Object.keys(SIG[nrm(j)] || {}).length : 0, ok = c > 0 || fini[f.id + "|" + j]; return "<li class='" + (ok ? "" : "ko") + "'>" + (ok ? "✓" : "⚠") + " Émargement " + j.toLowerCase() + " : " + (c ? c + " signature" + (c > 1 ? "s" : "") : ok ? "terminé" : "aucune signature vue") + "</li>"; }).join("");
    var e = EV && EV.f === f.id ? EV.n : -1;
    li += "<li class='" + (e >= 0 && e < n ? "ko" : "") + "'>" + (e < 0 ? "… Évaluations : nombre inconnu pour l’instant" : (e < n ? "⚠" : "✓") + " Évaluations reçues : " + e + " sur " + n) + (e < 0 || e < n ? " · <a href='evaluation.html?m=" + MOD + "'>afficher le QR code</a>" : "") + "</li>";
    return "<div class='dfi'><div class='pan'><b class='h'>Avant de terminer</b><p style='margin:6px 0'>La simulation en cours, la télécommande, le téléphone d’appel et les tablettes seront arrêtés.</p><ul>" + li + "</ul>" +
      (f.qs ? "<p>✓ " + (f.qs > auj() ? "Le quiz est déjà programmé dans Gmail." : "Le quiz est déjà noté envoyé.") + "</p>" : "<label>Quiz à envoyer le<input type='date' data-q min='" + esc(f.d) + "' value='" + esc(QD || qDef(f)) + "'></label>") +
      "<div class='bts'><button type='button' class='g' data-a='clore2'>Terminer et préparer les mails</button><button type='button' data-a='annule'>Annuler</button></div></div></div>";
  }
  function clore(f) {
    var S = document.getElementById("session"), i = S && S.querySelector(".s-qp"), b = S && S.querySelector(".s-pq"), d = QD || qDef(f);
    if (window.TABLETTES) { if (window.TABLETTES.enCours()) window.TABLETTES.finEmargement(); else window.TABLETTES.attente(); }
    if (window.SUITE) window.SUITE.fin(f.id);
    if (!f.qs) { if (i && /^20\d\d-\d\d-\d\d$/.test(d) && d >= f.d) { i.value = d; i.dispatchEvent(new Event("change")); } if (b) b.click(); }
    var h = new Date(), L = lance(); L.fin = h.getHours() + " h " + String(h.getMinutes()).padStart(2, "0"); ecrit(LK, L); window.JOURF.finit(f.id, L.fin); if (window.SUIVI) window.SUIVI.note(f.id, "fin", auj()); ENC = true; PAN = false; QD = "";
    var ok = !f.qs && window.AFaire && window.AFaire.aQuiz(f.id), t0 = Date.now(), tx = function (q) { var e = document.querySelector(q); return e ? e.textContent : ""; };
    /* on laisse partir la liste commune et la note du quiz (1,5 s après le changement) avant de changer de page ; 8 s au plus */
    var iv = setInterval(function () { var t = Date.now() - t0; if (t < 3500 || (t < 8000 && /⟳/.test(tx("#session .s-sy")))) return; clearInterval(iv); ENC = false; location.href = "fin-formation.html#o=" + f.id + "&fin=" + (ok ? "q" : "1"); }, 250);
  }
  async function compte() {
    clearTimeout(sigT); var f = formation(), s = SY(), L = lance();
    if (f && s && L && L.f === f.id && !document.hidden) try { var r = await fetch(s.u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ cle: s.k, lireEm: f.id }) }), o = await r.json(); if (o && o.ok && Array.isArray(o.em)) { SIG = { f: f.id }; o.em.forEach(function (x) { var k = nrm(x.j); (SIG[k] = SIG[k] || {})[nrm(x.nom)] = 1; }); rendu(); } } catch (e) {}
    sigT = setTimeout(compte, 15000);
  }
  function rendu() {
    var f = formation(), L = lance(), on = !!(f && L && L.m === MOD && L.f === f.id), t = auj(), T = window.TABLETTES, em = T ? T.enCours() : null, fini = lj("atir-em-fini"), s = SY();
    var j0 = moment || devine(f), k = JSON.stringify([f, L, em, fini, !!s, SIG, moment, j0, !!T, PAN, EV, ENC, SUR, window.SUITE ? window.SUITE.etat() : "", lj("atir-fin-jour"), (lj("atir-equipe").l || []).filter(function (x) { return x.d === t; })]); if (k === cle) return; cle = k;
    var coul = MOD === "1" ? "#1d7a4c" : "#7b3fb3", h = "";
    if (!on) {
      var pb = !f ? "Choisissez ou créez la session du jour, juste en dessous." : f.d !== t ? "La session choisie n’est pas datée d’aujourd’hui : choisissez la bonne, juste en dessous." : f.m && f.m !== MOD ? "La session choisie est un module " + f.m + " : choisissez une session du module " + MOD + ", juste en dessous." : "";
      h = "<h3>Module " + MOD + "</h3>" + (L && L.m !== MOD ? "<p class='al'>Le module " + esc(L.m) + " est sélectionné aujourd’hui. Commencer ici le remplacera.</p>" : L && !L.fin && L.f && f && L.f !== f.id ? "<p class='al'>⚠ Une autre formation est en cours (carte verte au-dessus). Commencer ici la remplacera.</p>" : "") +
        (pb ? "<p class='al'>" + pb + "</p>" : "<p>" + esc(f.t || "Session du jour") + " · " + (f.p || []).length + " participants" + (f.fo ? " · Formateurs : " + esc(f.fo) : "") + ". Le bouton ouvre aussi l’émargement sur les deux tablettes.</p>") +
        "<button type='button' class='g' data-a='go'" + (pb ? " disabled" : "") + ">▶ Commencer la formation</button>";
    } else {
      var J = MOD === "1" ? ["Matin", "Après-midi"] : [j0], tot = (f.p || []).length + String(f.fo || "").split(/\s*(?:,|;|&|\bet\b|\/)\s*/).filter(Boolean).length;
      h = "<h3>" + (L.fin ? "✓ Terminée" : "● En cours") + " : " + esc(f.t || "Module " + MOD) + "</h3><p>Module " + MOD + " · " + (f.p || []).length + " participants" + (f.fo ? " · Formateurs : " + esc(f.fo) : "") + "</p>" + (window.SUITE && window.SUITE.etat() ? "<p><b>" + esc(window.SUITE.etat()) + "</b></p>" : "") + (s ? "" : "<p class='al'>Cet appareil n’est pas relié au tableau Google : l’émargement ne peut pas être reçu. Reliez-le dans l’espace formateur, onglet Sauvegarde.</p>") +
        "<div class='dem'>" + J.map(function (j) {
          var cours = em && em.f === f.id && em.j === j, ok = fini[f.id + "|" + j], n = SIG.f === f.id ? Object.keys(SIG[nrm(j)] || {}).length : 0, nb = n ? " · " + n + " signature" + (n > 1 ? "s" : "") + " sur " + tot : "";
          return "<div><b>Émargement · " + j + "</b><span class='" + (cours ? "cours" : ok ? "fait" : "") + "'>" + (cours ? "● En cours sur les tablettes" : ok ? "✓ Terminé à " + esc(ok) : "À faire") + nb + "</span>" +
            (MOD === "2" && !cours ? "<button type='button' data-a='demi'>Plutôt " + (j === "Matin" ? "l’après-midi" : "le matin") + "</button>" : "") +
            (cours ? "<button type='button' class='g2' data-a='fin'>Terminer l’émargement</button>" : "<button type='button' data-a='em' data-j='" + j + "'" + (s ? "" : " disabled") + ">" + (ok ? "Rouvrir" : "Lancer sur les tablettes") + "</button>") + "</div>";
        }).join("") + "</div>" + fin(f, J, fini);
    }
    R.innerHTML = bande(f) + "<div class='dep" + (on ? " on" : "") + "' style='--c:" + coul + "'>" + h + "</div>";
  }
  R.addEventListener("input", function (e) { if (e.target.matches("[data-q]")) QD = e.target.value; });
  R.addEventListener("click", function (e) {
    var jb = e.target.closest("[data-jf]"); if (jb) { passe(jb.dataset.jf); return; } var b = e.target.closest("[data-a]"), f = formation(); if (!b || !f) return; var a = b.dataset.a;
    if (a === "go") { window.JOURF.rouvre(f.id); commence(f, true); }
    if (a === "em") emarge(f, b.dataset.j);
    if (a === "clore") { PAN = true; QD = ""; evals(f); compte(); }
    if (a === "annule") { PAN = false; QD = ""; }
    if (a === "clore2") clore(f);
    if (a === "rouvrir") { if (SUR !== f.id) { SUR = f.id; setTimeout(function () { SUR = ""; rendu(); }, 4000); } else { SUR = ""; window.JOURF.rouvre(f.id); } }
    if (a === "fin") window.TABLETTES.finEmargement();
    if (a === "demi") moment = (moment || devine(f)) === "Matin" ? "Après-midi" : "Matin";
    rendu();
  });
  rendu(); setInterval(rendu, 700); compte(); document.addEventListener("visibilitychange", function () { if (!document.hidden) compte(); });
})();
