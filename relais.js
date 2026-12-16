/* Relais temps réel commun aux jeux (16/12/2026) : courtier MQTT public, sans compte.
   Remplace ntfy.sh, dont le quota quotidien est atteint quand tout le monde est sur le même Wi-Fi.
   Nécessite mqtt.min.js chargé avant.
   RELAIS.relie(onCo, onMsg, onEtat) :
     onCo(client)       à chaque (re)connexion : s'abonner ici
     onMsg(sujet, objet) message JSON reçu
     onEtat(texte, cl)  cl = "" | "ok" | "bad"
   renvoie { pub(sujet, objet, retenu), sub(sujet), unsub(sujet), fin(), co }
   ?broker=ws://localhost:PORT sert seulement aux tests. */
(function () {
  "use strict";
  function brokers() {
    var r = new URLSearchParams(location.search).get("broker");
    if (r && /^ws:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/.*)?$/.test(r)) return [r];
    return ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
  }
  function relie(onCo, onMsg, onEtat) {
    var L = brokers(), k = 0, c = null, ok = false, file = [];
    var etat = function (t, cl) { if (onEtat) onEtat(t, cl || ""); };
    function essai() {
      if (c) try { c.end(true); } catch (e) {}
      etat("connexion…", "");
      c = window.mqtt.connect(L[k % L.length], { connectTimeout: 7000, reconnectPeriod: 3000, clean: true, clientId: "atir" + Math.random().toString(36).slice(2, 12) });
      var t = setTimeout(function () { if (!ok && L.length > 1) { k++; essai(); } }, 8000);
      c.on("connect", function () {
        ok = true; clearTimeout(t); etat("connecté", "ok"); onCo(c);
        /* messages envoyés pendant la coupure : partis maintenant */
        var f = file; file = []; f.forEach(function (x) { c.publish(x[0], x[1], { qos: 1, retain: x[2] }); });
      });
      c.on("reconnect", function () { etat("reconnexion…", ""); });
      c.on("offline", function () { etat("hors ligne : vérifiez le Wi-Fi", "bad"); });
      c.on("message", function (tp, b) { var m; try { m = JSON.parse(b.toString() || "null"); } catch (e) { return; } onMsg(tp, m); });
    }
    if (!window.mqtt) { etat("module de connexion absent (mqtt.min.js)", "bad"); return { pub: function () { return false; }, sub: function () {}, unsub: function () {}, fin: function () {}, get co() { return false; } }; }
    essai();
    return {
      pub: function (tp, o, ret) {
        var s = o == null ? "" : JSON.stringify(o);
        if (c && c.connected) { c.publish(tp, s, { qos: 1, retain: !!ret }); return true; }
        if (ret) file = file.filter(function (x) { return x[0] !== tp; });
        file.push([tp, s, !!ret]); return false;
      },
      sub: function (tp) { if (c && c.connected) c.subscribe(tp, { qos: 1 }); },
      unsub: function (tp) { if (c && c.connected) c.unsubscribe(tp); },
      fin: function () { try { c.end(true); } catch (e) {} },
      _c: function () { return c; },
      get co() { return !!(c && c.connected); }
    };
  }
  /* ---------- remplaçant de ntfy.sh pour les jeux déjà écrits avec ntfy ----------
     RELAIS.envoie(sujet, objet[, cle])  ≈ fetch("https://ntfy.sh/"+sujet,{method:"POST",…}) : rend une promesse {ok:true}
     RELAIS.ecoute(sujet)                ≈ new EventSource("https://ntfy.sh/"+sujet+"/sse?since=all") : onopen, onmessage(e.data), onerror, close()
     RELAIS.historique(sujet)            ≈ fetch(".../json?poll=1&since=all") : promesse du tableau des messages {time, message}
     L'historique de ntfy est remplacé par des messages retenus : chaque appareil garde, pour chaque sorte de message
     (k + cas/question/équipe/jeu), son dernier message ; à l'abonnement on les reçoit tous, remis dans l'ordre du temps. */
  var RAC = "atir-urgence-dialyse/n/", CO = null, FILE = [], ATT = [], ABO = {}, AUTO = null;
  var moi = (function () { var k = "atir-relais-id", v = ""; try { v = localStorage.getItem(k) || ""; } catch (e) {} if (!v) { v = Math.random().toString(36).slice(2, 12); try { localStorage.setItem(k, v); } catch (e) {} } return v; })();
  var propre = function (s) { return String(s == null ? "" : s).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40); };
  function cleDe(o) { return propre(o && o.k) + "-" + ["c", "i", "e", "jeu"].map(function (f) { return o && o[f] != null ? propre(o[f]) : ""; }).join("-"); }
  function charge(cb) {
    if (window.mqtt) return cb();
    ATT.push(cb); if (AUTO) return;
    var me = document.querySelector('script[src*="relais.js"]'), b = (me && me.src ? me.src : location.href).split("?")[0].replace(/[^\/]*$/, "");
    AUTO = document.createElement("script"); AUTO.src = b + "mqtt.min.js";
    AUTO.onload = function () { var a = ATT; ATT = []; a.forEach(function (f) { f(); }); };
    document.head.appendChild(AUTO);
  }
  function client() {
    if (CO) return CO;
    var o = { co: false, r: null };
    charge(function () {
      o.r = relie(function (c) {
        o.co = true;
        for (var s in ABO) ABO[s].forEach(function (x) { x._co(c); });
        var f = FILE; FILE = []; f.forEach(function (x) { c.publish(x[0], x[1], { qos: 1, retain: true }, x[2]); });
      }, function (tp, m) {
        for (var s in ABO) if (tp.indexOf(RAC + s + "/") === 0) ABO[s].forEach(function (x) { x._msg(m); });
      }, function (t, cl) {
        if (cl !== "ok") { o.co = false; for (var s in ABO) ABO[s].forEach(function (x) { if (x.onerror) try { x.onerror({}); } catch (e) {} }); }
      });
    });
    CO = o; return o;
  }
  function envoie(sujet, objet, cle) {
    var o = client(), tp = RAC + propre(sujet) + "/" + moi + "/" + propre(cle || cleDe(objet)),
        s = JSON.stringify({ t: Date.now() / 1000, m: objet });
    return new Promise(function (res, rej) {
      var fini = function (e) { if (e) rej(e); else res({ ok: true, status: 200 }); };
      if (o.r && o.co && o.r.co) { try { o.r._c().publish(tp, s, { qos: 1, retain: true }, function (e) { fini(e); }); } catch (e) { rej(e); } return; }
      FILE = FILE.filter(function (x) { return x[0] !== tp; });
      var tm = setTimeout(function () { rej(new Error("hors ligne")); }, 8000);
      FILE.push([tp, s, function (e) { clearTimeout(tm); fini(e); }]);
    });
  }
  function ecoute(sujet) {
    var s = propre(sujet), o = client(), ferme = false, tampon = null;
    var es = { onopen: null, onmessage: null, onerror: null, readyState: 0,
      close: function () { ferme = true; es.readyState = 2; ABO[s] = (ABO[s] || []).filter(function (x) { return x !== es; }); if (o.r && o.r.co && !ABO[s].length) o.r.unsub(RAC + s + "/#"); } };
    var donne = function (m, t) { if (ferme || !es.onmessage) return; try { es.onmessage({ data: JSON.stringify({ event: "message", time: t, message: JSON.stringify(m) }) }); } catch (e) { if (window.console) console.error(e); } };
    es._msg = function (x) {
      if (ferme || !x || typeof x !== "object" || !("m" in x)) return;
      if (tampon) tampon.push(x); else donne(x.m, Date.now() / 1000);
    };
    es._co = function (c) {
      if (ferme) return;
      /* les messages retenus arrivent d'un coup : on les remet dans l'ordre du temps, puis le direct */
      tampon = [];
      c.subscribe(RAC + s + "/#", { qos: 1 }, function () {
        setTimeout(function () {
          var a = tampon || []; tampon = null; a.sort(function (x, y) { return (x.t || 0) - (y.t || 0); });
          es.readyState = 1; if (es.onopen) try { es.onopen({}); } catch (e) {}
          a.forEach(function (x) { donne(x.m, x.t || Date.now() / 1000); });
        }, 700);
      });
    };
    (ABO[s] = ABO[s] || []).push(es);
    if (o.r && o.co && o.r.co) es._co(o.r._c());
    return es;
  }
  function historique(sujet) {
    return new Promise(function (res) {
      var l = [], es = ecoute(sujet), t = setTimeout(function () { es.close(); res(l); }, 9000);
      es.onmessage = function (e) { try { l.push(JSON.parse(e.data)); } catch (x) {} };
      es.onopen = function () { setTimeout(function () { clearTimeout(t); es.close(); res(l); }, 300); };
    });
  }
  window.RELAIS = { relie: relie, brokers: brokers, envoie: envoie, ecoute: ecoute, historique: historique };
})();
