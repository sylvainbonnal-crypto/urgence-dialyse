/* suivi.js — où en est chaque formation (30/12/2026) : émargement, évaluations, mail direction, mail participants, quiz, formation terminée.
   Rangé sur l'appareil (atir-suivi = {"<formation>": {"<étape>": {v: "AAAA-MM-JJ" ou "", u: date de modification}}}) et partagé avec les autres
   appareils par le programme Google (12). Avec un programme plus ancien, tout marche, mais seulement sur cet appareil.
   Étapes : dir = mail DRH et cadres, par = mail participants, fin = heure de fin. Le quiz reste dans la formation (f.qs). */
(function () {
  "use strict";
  var K = "atir-suivi", N = {}, PART = false;
  var lj = function (k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, ecrit = function (o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} };
  var auj = function () { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var nrm = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[^a-z]/g, ""); };
  var SY = function () { var s = lj("atir-sync"); return /^https:\/\/script\.google(usercontent)?\.com\/[\w\/.-]+$/.test(s.u || "") && s.k ? s : null; };
  var poste = function (s, o) { return fetch(s.u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ cle: s.k }, o)) }).then(function (r) { return r.json(); }); };
  function lit(f, k) { var x = (lj(K)[f] || {})[k]; return x ? x.v : ""; }
  function fusion(B) { var A = lj(K); Object.keys(B || {}).forEach(function (f) { Object.keys(B[f] || {}).forEach(function (k) { var b = B[f][k], a = (A[f] || {})[k]; if (b && (!a || b.u > a.u)) (A[f] = A[f] || {})[k] = { v: String(b.v || ""), u: +b.u || 0 }; }); }); ecrit(A); }
  function note(f, k, v) { var A = lj(K); (A[f] = A[f] || {})[k] = { v: v, u: Date.now() }; ecrit(A); return synchro(); }
  /* rend true si le partage entre appareils est actif */
  function synchro() {
    var s = SY(); if (!s) return Promise.resolve(false);
    return poste(s, { suivi: lj(K) }).then(function (j) { if (!j || !j.ok || !j.suivi) return false; PART = true; fusion(j.suivi); N = j.n || {}; return true; }).catch(function () { return false; });
  }
  /* signatures et évaluations d'une formation : {em: {Matin: n, "Après-midi": n}, ev: n, l: liste des évaluations} ; null si on ne sait pas */
  function compte(f) {
    var s = SY(); if (!s) return Promise.resolve(null);
    return Promise.all([poste(s, { lireEm: f }), poste(s, { lireEv: f })]).then(function (r) {
      if (!r[0].ok || !r[1].ok || !Array.isArray(r[0].em) || !Array.isArray(r[1].ev)) return null; var E = {}, V = {};
      r[0].em.forEach(function (x) { if (x.r !== "f") (V[x.j] = V[x.j] || {})[nrm(x.nom)] = 1; }); Object.keys(V).forEach(function (j) { E[j] = Object.keys(V[j]).length; });
      return { em: E, ev: r[1].ev.length, t: r[0].em.length + "-" + r[1].ev.length + "-" + (r[1].ev.map(function (x) { return x.le; }).sort().pop() || "") };
    }).catch(function () { return null; });
  }
  window.SUIVI = { lit: lit, note: note, synchro: synchro, compte: compte, nombres: function (f) { return N[f] || null; }, partage: function () { return PART; }, auj: auj, relie: function () { return !!SY(); } };
})();
