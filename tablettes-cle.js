/* tablettes-cle.js — chiffrement commun à tablettes.js (PC) et tablette.html (tablettes) (23/12/2026) */
(function () {
  "use strict";
  /* Tout ce qui part vers les tablettes est chiffré avec la clé du QR code : le relais est public, et les messages portent des noms. */
  var te = new TextEncoder(), hache = function (s) { return crypto.subtle.digest("SHA-256", te.encode(s)); };
  function cles(k) { return Promise.all([hache("sujet:" + k), hache("cle:" + k)]).then(function (r) { return crypto.subtle.importKey("raw", r[1], "AES-GCM", false, ["encrypt", "decrypt"]).then(function (c) { return { s: "tab-" + Array.from(new Uint8Array(r[0]).slice(0, 12), function (x) { return x.toString(16).padStart(2, "0"); }).join(""), c: c }; }); }); }
  var b64 = function (u) { var s = ""; u.forEach(function (x) { s += String.fromCharCode(x); }); return btoa(s); }, u8 = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  function ferme(c, o) { var iv = crypto.getRandomValues(new Uint8Array(12)); return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, c, te.encode(JSON.stringify(o))).then(function (d) { return { k: o.k, x: b64(iv) + "." + b64(new Uint8Array(d)) }; }); }
  function ouvre(c, m) { var p = String(m.x || "").split("."); return crypto.subtle.decrypt({ name: "AES-GCM", iv: u8(p[0]) }, c, u8(p[1] || "")).then(function (d) { return JSON.parse(new TextDecoder().decode(d)); }); }
  window.TABCLE = { cles: cles, ferme: ferme, ouvre: ouvre };
})();
