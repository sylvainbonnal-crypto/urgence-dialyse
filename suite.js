/* suite.js — couper le simulateur et le faire passer à la formation suivante, depuis le portail (29/12/2026, demande de Sylvain).
   Chaque formation a son code de salon (PIN, même calcul que appareils.js). Quand on passe à une autre formation, un message FORM_NEXT part sur
   l'ANCIEN code : la télécommande termine et enregistre la simulation et la formation, puis télécommande, scope, poste examens et téléphones
   prennent tout seuls le nouveau code. Un téléphone en veille à ce moment-là est rattrapé à son réveil tant qu'un portail est ouvert (codes quittés
   aujourd'hui gardés dans atir-quitte). SUITE.passe(ancienne, nouvelle, module) · SUITE.fin(formation) · SUITE.etat(). Demande Simu-im60 v25.37 ou plus. */
(function () {
  "use strict";
  var BR = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"], K = "atir-quitte", te = new TextEncoder(), MOI = "atir_" + Math.random().toString(36).slice(2, 9);
  var NOM = { remote: "télécommande", monitor: "scope", exam: "poste examens", phone: "téléphone d’appel", doctor: "poste médecin" };
  var pinOf = function (id) { var h = 5381; Array.from("atir:" + id).forEach(function (c) { h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; }); return String(1000 + h % 9000); };
  var auj = function () { return new Date().toDateString(); };
  var lit = function () { try { var o = JSON.parse(localStorage.getItem(K)); if (o && o.d === auj() && o.p) return o; } catch (e) {} return { d: auj(), p: {} }; }, ecrit = function (o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} };
  var cat = function (a) { var n = a.reduce(function (s, x) { return s + x.length; }, 0), o = new Uint8Array(n), i = 0; a.forEach(function (x) { o.set(x, i); i += x.length; }); return o; };
  var ms = function (s) { var b = te.encode(s); return cat([new Uint8Array([b.length >> 8 & 255, b.length & 255]), b]); };
  var pk = function (h, b) { var l = [], n = b.length; do { var e = n % 128; n = Math.floor(n / 128); if (n) e |= 128; l.push(e); } while (n); return cat([new Uint8Array([h].concat(l)), b]); };
  var topic = function (p) { return "im60dialysesim/v1/" + p + "/bus"; };
  /* finP : codes à arrêter sans en changer (formation terminée) ; vu : appareils qui ont répondu */
  var finP = {}, vu = {}, quoi = "", t0 = 0, dit = {}, L = BR.map(function (u) { return { u: u, w: null, ok: false, buf: new Uint8Array(0), sub: {} }; });
  function cibles() { var o = Object.assign({}, lit().p), t = Date.now(); Object.keys(finP).forEach(function (p) { if (finP[p] > t) { if (!o[p]) o[p] = { pin: "" }; } else delete finP[p]; }); return o; }
  function envoie(p) {
    var c = cibles()[p]; if (!c || Date.now() - (dit[p] || 0) < 3000) return; dit[p] = Date.now();
    var raw = te.encode(JSON.stringify({ type: "FORM_NEXT", xid: "n" + Math.random().toString(36).slice(2, 9), pin: c.pin || "", fid: c.fid || "", m: c.m || "", sender: MOI, ts: Date.now() }));
    L.forEach(function (x) { if (x.ok) try { x.w.send(pk(48, cat([ms(topic(p)), raw]))); } catch (e) {} });
  }
  function abonne(x) { Object.keys(cibles()).forEach(function (p) { if (x.sub[p]) return; x.sub[p] = 1; try { x.w.send(pk(130, cat([new Uint8Array([0, 1]), ms(topic(p)), new Uint8Array([0])]))); } catch (e) {} }); }
  function recoit(p, m) {
    if (!m || m.sender === MOI || !cibles()[p]) return;
    if (m.type === "FORM_ACK") { if (NOM[m.role]) vu[m.role] = 1; return; }
    if (m.type !== "FORM_NEXT" && lit().p[p]) envoie(p);   /* un appareil resté sur l'ancien code se manifeste */
  }
  function ouvre(x) {
    var w; try { w = new WebSocket(x.u, ["mqtt"]); } catch (e) { return; }
    w.binaryType = "arraybuffer"; x.w = w; x.ok = false; x.sub = {}; x.buf = new Uint8Array(0);
    w.onopen = function () { w.send(pk(16, cat([ms("MQTT"), new Uint8Array([4, 2, 0, 30]), ms(MOI + Math.random().toString(36).slice(2, 5))]))); };
    w.onclose = function () { if (x.w === w) { x.w = null; x.ok = false; } };
    w.onmessage = function (ev) {
      x.buf = cat([x.buf, new Uint8Array(ev.data)]);
      while (x.buf.length >= 2) {
        var m = 1, n = 0, i = 1, bon = true;
        for (;;) { if (i >= x.buf.length) { bon = false; break; } var b = x.buf[i++]; n += (b & 127) * m; if (!(b & 128)) break; m *= 128; }
        if (!bon || x.buf.length < i + n) break;
        var ty = x.buf[0] & 240, pl = x.buf.slice(i, i + n); x.buf = x.buf.slice(i + n);
        if (ty === 32) { x.ok = true; abonne(x); Object.keys(cibles()).forEach(function (p) { dit[p] = 0; envoie(p); }); }
        else if (ty === 48 && pl.length > 2) try { var tl = pl[0] << 8 | pl[1], td = new TextDecoder(); recoit((td.decode(pl.slice(2, 2 + tl)).match(/v1\/(\d{4})\//) || [])[1], JSON.parse(td.decode(pl.slice(2 + tl)))); } catch (e) {}
      }
    };
  }
  function tour() {
    var P = Object.keys(cibles());
    L.forEach(function (x) {
      if (!P.length) { if (x.w) { var w = x.w; x.w = null; x.ok = false; w.close(); } return; }
      if (!x.w) ouvre(x); else if (x.ok) { abonne(x); try { x.w.send(new Uint8Array([192, 0])); } catch (e) {} }
    });
    /* juste après l'appui : renvoyé quelques fois, au cas où un appareil se reconnectait */
    if (Date.now() - t0 < 16000) P.forEach(envoie);
  }
  function debut(q) { quoi = q; vu = {}; t0 = Date.now(); dit = {}; tour(); setTimeout(tour, 1500); }
  function passe(a, b, m) {
    var o = lit(), n = pinOf(b.id || b); delete o.p[n]; delete finP[n];
    Object.keys(o.p).forEach(function (p) { o.p[p] = { pin: n, fid: b.id || b, m: m }; });   /* tous les codes déjà quittés mènent à la formation en cours */
    if (a && pinOf(a) !== n) o.p[pinOf(a)] = { pin: n, fid: b.id || b, m: m };
    ecrit(o); if (Object.keys(o.p).length) debut("suite");
  }
  function fin(id) { finP[pinOf(id)] = Date.now() + 16000; debut("fin"); }
  function etat() {
    if (!quoi) return ""; var V = Object.keys(NOM).filter(function (k) { return vu[k]; }).map(function (k) { return NOM[k]; }), s = Date.now() - t0;
    if (V.length) return "✓ Simulateur " + (quoi === "fin" ? "arrêté" : "passé à cette formation") + " : " + V.join(", ") + ".";
    return s < 9000 ? "⟳ Simulateur : on prévient les appareils…" : quoi === "fin" ? "" : "Aucun appareil du simulateur n’a répondu. S’ils sont en veille, ils changeront tout seuls à leur réveil ; sinon, rescannez leur QR code.";
  }
  window.SUITE = { passe: passe, fin: fin, etat: etat, pinOf: pinOf };
  setInterval(tour, 5000); tour();
})();
