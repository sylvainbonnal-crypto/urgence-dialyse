/* Envoi d'un message à la télécommande du simulateur iM60, par le relais MQTT
   (le même que l'éditeur de scénarios et l'espace formateur).
   Le code de salon est celui gardé par l'espace formateur sur ce PC (atir-im60-pin).
   relaisIm60(msg, ackType, onStatus) : msg doit avoir type et xid ; onStatus(texte, etat) avec etat = "wait" | "ok" | "err". */
(function () {
  const BR = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"], te = new TextEncoder();
  const cat = (a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; a.forEach((x) => { o.set(x, i); i += x.length; }); return o; };
  const ms = (s) => { const b = te.encode(s); return cat([new Uint8Array([(b.length >> 8) & 255, b.length & 255]), b]); };
  const rl = (n) => { const o = []; do { let e = n % 128; n = Math.floor(n / 128); if (n > 0) e |= 128; o.push(e); } while (n > 0); return new Uint8Array(o); };
  const pk = (h, b) => cat([new Uint8Array([h]), rl(b.length), b]);
  const rid = () => Math.random().toString(36).slice(2, 9);

  function pin() {
    let p = "";
    try { p = localStorage.getItem("atir-im60-pin") || ""; } catch (e) {}
    if (!/^\d{4}$/.test(p)) {
      p = String(prompt("Code de salon du simulateur (PIN à 4 chiffres affiché sur la tablette) :", "") || "").replace(/\D/g, "");
      if (!/^\d{4}$/.test(p)) return "";
      try { localStorage.setItem("atir-im60-pin", p); } catch (e) {}
    }
    return p;
  }

  function envoi(p, msg, ackType, st, bi) {
    st("Connexion au relais…", "wait");
    const topic = "im60dialysesim/v1/" + p;
    let ws, buf = new Uint8Array(0), co = false, ok = false;
    try { ws = new WebSocket(BR[bi], ["mqtt"]); ws.binaryType = "arraybuffer"; } catch (e) { return st("Pas de connexion internet.", "err"); }
    const fin = setTimeout(() => { if (!co) { try { ws.close(); } catch (e) {} if (bi + 1 < BR.length) envoi(p, msg, ackType, st, bi + 1); else st("Relais injoignable. Vérifiez internet.", "err"); } }, 8000);
    ws.onopen = () => ws.send(pk(16, cat([ms("MQTT"), new Uint8Array([4, 2, 0, 30]), ms("atir_" + rid())])));
    ws.onerror = () => {};
    ws.onmessage = (ev) => {
      buf = cat([buf, new Uint8Array(ev.data)]);
      while (buf.length >= 2) {
        let m = 1, len = 0, i = 1, bon = true;
        for (;;) { if (i >= buf.length) { bon = false; break; } const b = buf[i++]; len += (b & 127) * m; if (!(b & 128)) break; m *= 128; }
        if (!bon || buf.length < i + len) break;
        const ty = buf[0] & 240, pl = buf.slice(i, i + len); buf = buf.slice(i + len);
        if (ty === 32) {
          co = true; clearTimeout(fin);
          ws.send(pk(130, cat([new Uint8Array([0, 1]), ms(topic + "/#"), new Uint8Array([0])])));
          setTimeout(() => { try { ws.send(pk(48, cat([ms(topic + "/bus"), te.encode(JSON.stringify(msg))]))); } catch (e) {} st("Envoyé, en attente de la télécommande…", "wait"); }, 300);
          setTimeout(() => { if (!ok) st("Pas de réponse : la télécommande est-elle ouverte, avec le code " + p + " ?", "err"); }, 8000);
          setTimeout(() => { try { ws.close(); } catch (e) {} }, 20000);
        } else if (ty === 48 && pl.length > 2) {
          const tl = (pl[0] << 8) | pl[1];
          try {
            const r = JSON.parse(new TextDecoder().decode(pl.slice(2 + tl)));
            if (r && r.type === ackType && r.xid === msg.xid && !ok) { ok = true; st("✓ Reçu par la télécommande", "ok", r); try { ws.close(); } catch (e) {} }
          } catch (e) {}
        }
      }
    };
  }

  window.relaisIm60 = function (msg, ackType, onStatus) {
    const st = onStatus || function () {};
    const p = pin();
    if (!p) return st("Code de salon manquant (4 chiffres).", "err");
    msg.xid = msg.xid || "x" + rid();
    msg.sender = "atir_" + rid();
    msg.ts = Date.now();
    envoi(p, msg, ackType, st, 0);
  };
})();
