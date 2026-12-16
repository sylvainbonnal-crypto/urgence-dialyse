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
      get co() { return !!(c && c.connected); }
    };
  }
  window.RELAIS = { relie: relie, brokers: brokers };
})();
