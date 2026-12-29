/* QR codes des appareils du simulateur (Simu-im60) pour une session de formation.
   À mettre dans une page : <div id="appareils" data-module="1"></div> puis <script src="qr.js"></script><script src="appareils.js"></script>
   - data-module="1" ou "2" (portails) : la session du module en cours (celle choisie dans « La session du jour »),
     avec le choix entre les sessions du jour de ce module (matin / après-midi) et la session test.
   - data-module="" (accueil) : choix libre parmi toutes les sessions, plus la session test.
   Chaque session a son propre code de salon (PIN), calculé à partir de la session : tous les appareils
   qui scannent ses QR codes se retrouvent ensemble, et deux sessions le même jour ne se mélangent pas.
   Le QR code du Wi-Fi est en tête : nom du réseau et mot de passe sont saisis par le formateur et gardés
   sur cet appareil seulement (atir-wifi). Ne JAMAIS les écrire dans ce fichier : le dépôt est public.
   Clés (23/12/2026, choix de Sylvain) : si CET appareil est déjà relié (atir-sync, im60_ia), le QR du téléphone d'appel porte la clé IA et
   celui de la télécommande la clé IA + le tableau Google. Seule la télécommande a besoin du tableau (données des collègues) : son QR
   reste masqué tant qu'on ne le touche pas. Scope, poste examens et poste médecin marchent sans clé. Même format que linkHash (Simu-im60).
   La liste des sessions est celle de l'espace formateur (atir-equipe sur cet appareil). */
(() => {
  const R = document.getElementById("appareils"); if (!R || typeof makeQR !== "function") return;
  const MOD = R.dataset.module || "", SIM = "https://sylvainbonnal-crypto.github.io/Simu-im60/", TEST = "test";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const pad = (n) => String(n).padStart(2, "0"), iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const fr = (s) => { const [a, b, c] = s.split("-"); return new Date(+a, b - 1, +c).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }); };
  const pinOf = (id) => { if (id === TEST) return "0000"; let h = 5381; for (const ch of "atir:" + id) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0; return String(1000 + (h % 9000)); };
  const DEV = [
    ["monitor", "Scope", "Secours : déjà fait par la tablette bleue", "📟"],
    ["remote", "Télécommande", "Téléphone du formateur", "🎛️"],
    ["exam", "Poste examens", "Secours : déjà fait par la tablette rouge (ECG + i15)", "🧪"],
    ["phone", "Téléphone d'appel", "Le téléphone posé pour « appeler le médecin »", "📞"],
    ["doctor", "Poste médecin", "Formateur qui joue le médecin (si besoin)", "🩺"]
  ];
  document.head.insertAdjacentHTML("beforeend", `<style>
  .apx{background:#fff;color:#11202d;border-radius:16px;border-top:6px solid #d2302a;box-shadow:0 10px 30px rgba(0,0,0,.2);padding:16px 20px;margin-top:14px}
  .apx-h{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}
  .apx-h b{font:800 21px/1.15 Archivo,sans-serif}.apx-pin{font:800 20px Archivo,sans-serif;letter-spacing:.12em;background:#11202d;color:#fff;border-radius:8px;padding:2px 10px}
  .apx select{font:inherit;min-height:46px;border:2px solid #cfdae3;border-radius:10px;padding:6px 10px;background:#fff;color:#11202d;max-width:100%}
  .apx-m{color:#4f6070;font-size:15px;margin:6px 0 0}.apx-w{color:#9b1c14;font-weight:700}
  .apx-p{border:2px solid #cfdae3;border-radius:14px;padding:4px 16px;margin-top:12px;font-size:16px;line-height:1.45}.apx-p summary{font:800 18px/1.3 Archivo,sans-serif;cursor:pointer;padding:10px 0;color:#0e3d61}
  .apx-p ol{margin:0 0 10px;padding-left:26px}.apx-p li{margin:0 0 6px}.apx-p p{margin:0 0 10px;padding-top:8px;border-top:1px solid #e1e8ee}
  .apx-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-top:12px}
  .apx-d{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;border:2px solid #e1e8ee;border-radius:14px;padding:10px}
  .apx-d button{border:0;background:none;padding:0;cursor:zoom-in;line-height:0}.apx-d svg{width:150px;height:150px}
  .apx-d b{font:800 17px Archivo,sans-serif}.apx-d small{color:#4f6070;font-size:13px;line-height:1.3}.apx-d a{font-size:14px;font-weight:700;color:#0e3d61}
  .apx-d.wf{border-color:#1f7a4d;background:#f1faf5}.apx-d.wf .vide{width:150px;height:150px;border:2px dashed #1f7a4d;border-radius:12px;font-family:inherit;font-size:16px;font-weight:700;line-height:1.3;color:#1f7a4d;cursor:pointer;padding:10px}
  .apx-d button.cache{width:150px;height:150px;border:2px dashed #0e3d61;border-radius:12px;font-family:inherit;font-size:16px;font-weight:700;line-height:1.3;color:#0e3d61;cursor:pointer;padding:10px}
  .apx-d .lien{font:inherit;font-size:14px;font-weight:700;color:#0e3d61;text-decoration:underline;cursor:pointer;line-height:1.3;min-height:32px;padding:4px 8px}
  .apx-d small,.apx-ov span{overflow-wrap:anywhere;max-width:100%}
  .apx-ov form{background:#fff;color:#11202d;border-radius:16px;padding:20px;width:min(94vw,440px);max-height:94vh;overflow:auto;text-align:left;display:grid;gap:12px}
  .apx-ov form b{font-size:22px}.apx-ov form p{margin:0;font-size:14px;line-height:1.4;color:#4f6070}.apx-ov form p.apx-w{color:#9b1c14}.apx-ov form p:empty{display:none}
  .apx-ov label{font-weight:700;font-size:15px}.apx-ov input[type=text]{display:block;box-sizing:border-box;width:100%;font:inherit;font-weight:400;font-size:17px;min-height:48px;border:2px solid #cfdae3;border-radius:10px;padding:6px 12px;margin-top:4px;background:#fff;color:#11202d}
  .apx-ov .ck{display:flex;gap:10px;align-items:center;font-weight:400;min-height:32px}.apx-ov .ck input{width:22px;height:22px}
  .apx-ov .bt{display:flex;flex-wrap:wrap;gap:8px;background:none;padding:0;border-radius:0;line-height:1.3}.apx-ov form button{border:2px solid #cfdae3;padding:8px 16px}.apx-ov form button.ok{background:#1f7a4d;border-color:#1f7a4d;color:#fff}
  .apx-ov{position:fixed;inset:0;z-index:99;background:rgba(5,15,25,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;text-align:center;padding:20px}
  .apx-ov div{background:#fff;border-radius:16px;padding:14px;line-height:0}.apx-ov svg{width:min(78vmin,620px);height:min(78vmin,620px)}
  .apx-ov b{font:800 28px Archivo,sans-serif}.apx-ov button{font:inherit;font-weight:700;min-height:48px;border-radius:11px;border:0;background:#fff;color:#0e3d61;padding:8px 22px;cursor:pointer}
  </style>`);
  const lire = () => { try { const o = JSON.parse(localStorage.getItem("atir-equipe")); if (o && Array.isArray(o.l)) return o; } catch (e) {} return { cur: "", l: [] }; };
  /* ---------- Wi-Fi ---------- */
  const WK = "atir-wifi";
  const wifi = () => { try { const w = JSON.parse(localStorage.getItem(WK)); if (w && typeof w.s === "string" && w.s) return { s: w.s, p: String(w.p || ""), h: !!w.h }; } catch (e) {} return null; };
  const wEsc = (t) => t.replace(/([\\;,:"])/g, "\\$1");
  /* format reconnu par l'appareil photo des iPhone et des Android ; accents en UTF-8 */
  const wQR = (w, px) => makeQR(unescape(encodeURIComponent("WIFI:T:" + (w.p ? "WPA" : "nopass") + ";S:" + wEsc(w.s) + ";" + (w.p ? "P:" + wEsc(w.p) + ";" : "") + (w.h ? "H:true;" : "") + ";")), px);
  const wTuile = (w) => `<div class="apx-d wf">` + (w
    ? `<button type="button" data-w="voir" aria-label="Agrandir le QR code du Wi-Fi">${wQR(w, 150)}</button><b>📶 1. Wi-Fi</b><small>À scanner en premier : réseau « ${esc(w.s)} »</small><button type="button" class="lien" data-w="regler">Modifier</button>`
    : `<button type="button" class="vide" data-w="regler">＋ Entrer le Wi-Fi de la salle</button><b>📶 1. Wi-Fi</b><small>Nom du réseau et mot de passe, à entrer une fois sur cet appareil</small>`) + `</div>`;
  /* lecture d'une image de QR code Wi-Fi (celle du partage Wi-Fi d'un téléphone) : tout se fait sur l'appareil, rien n'est envoyé */
  const wLire = (t) => {
    if (!/^WIFI:/i.test(t)) return null; const o = {}; let k = "", v = "", enK = true;
    for (let i = 5; i < t.length; i++) { const c = t[i];
      if (enK) { if (c === ":") enK = false; else if (c !== ";") k += c; }
      else if (c === "\\" && i + 1 < t.length) v += t[++i];
      else if (c === ";") { o[k.toUpperCase()] = v; k = v = ""; enK = true; } else v += c; }
    return o.S ? { s: o.S, p: o.P || "", h: /^true$/i.test(o.H || ""), t: (o.T || "").toUpperCase(), eap: !!(o.E || o.I) } : null;
  };
  const jsqr = () => window.jsQR ? Promise.resolve() : new Promise((ok, ko) => { const x = document.createElement("script"); x.src = "jsqr.js"; x.onload = ok; x.onerror = ko; document.head.appendChild(x); });
  async function wImage(fichier) {
    const u = URL.createObjectURL(fichier);
    try {
      const im = new Image(); im.src = u; await im.decode(); await jsqr();
      /* les QR codes à points ronds ne sont lus qu'un peu floutés : on essaie plusieurs tailles et flous */
      for (const l of [500, 400, 700, 300, 1000]) for (const flou of [0, 1, 2, 3]) {
        const e = l / Math.max(im.naturalWidth, im.naturalHeight), W = Math.max(1, Math.round(im.naturalWidth * e)), H = Math.max(1, Math.round(im.naturalHeight * e));
        const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, W, H);
        const d = x.getImageData(0, 0, W, H); let g = new Float32Array(W * H);
        for (let i = 0; i < g.length; i++) g[i] = .3 * d.data[4 * i] + .59 * d.data[4 * i + 1] + .11 * d.data[4 * i + 2];
        for (let n = 0; n < flou * 2; n++) for (const pas of [1, W]) { const b = g.slice(); for (let i = pas; i < g.length - pas; i++) b[i] = (g[i - pas] + g[i] + g[i + pas]) / 3; g = b; }
        for (let i = 0; i < g.length; i++) d.data[4 * i] = d.data[4 * i + 1] = d.data[4 * i + 2] = g[i];
        const q = window.jsQR(d.data, W, H); if (q && q.data) return q.data;
      }
      return "";
    } finally { URL.revokeObjectURL(u); }
  }
  function voile(html) {
    const ov = document.createElement("div"); ov.className = "apx-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.innerHTML = html;
    ov.addEventListener("keydown", (e) => { if (e.key === "Escape") ov.remove(); });
    document.body.appendChild(ov); return ov;
  }
  function wVoir() {
    const w = wifi(); if (!w) return wRegler();
    const ov = voile(`<b>📶 Wi-Fi · ${esc(w.s)}</b><div>${wQR(w, 620)}</div><span>Scannez avec l'appareil photo, puis touchez « Rejoindre » ou « Se connecter ».</span>${w.p ? `<button type="button" data-p>Afficher le mot de passe</button>` : ``}<button type="button" data-f>Fermer</button>`);
    ov.onclick = (e) => {
      if (e.target === ov || e.target.closest("[data-f]")) return ov.remove();
      const b = e.target.closest("[data-p]"); if (b) b.textContent = b.textContent.startsWith("Afficher") ? "Mot de passe : " + w.p : "Afficher le mot de passe";
    };
    ov.querySelector("[data-f]").focus();
  }
  function wRegler() {
    const w = wifi() || { s: "", p: "", h: false };
    const ov = voile(`<form autocomplete="off"><b>📶 Wi-Fi de la salle</b>
      <input type="file" accept="image/*" hidden><button type="button" data-i>🖼️ Choisir l'image du QR code Wi-Fi</button><p data-m>Ou tapez les informations :</p>
      <label>Nom du réseau<input type="text" name="reseau" maxlength="32" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(w.s)}"></label>
      <label>Mot de passe<input type="text" name="cle-wifi" maxlength="63" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(w.p)}" placeholder="vide si réseau ouvert"></label>
      <label class="ck"><input type="checkbox" name="cache"${w.h ? " checked" : ""}>Réseau masqué (son nom n'apparaît pas dans la liste)</label>
      <p>Respectez les majuscules et les espaces. Ces informations restent sur cet appareil, elles ne sont pas mises en ligne. Toute personne qui scanne le QR code obtient le mot de passe.</p><p class="apx-w" role="alert"></p>
      <div class="bt"><button class="ok">Enregistrer</button><button type="button" data-f>Annuler</button>${w.s ? `<button type="button" data-x>Effacer</button>` : ``}</div></form>`);
    const F = ov.querySelector("form"), er = (t) => { F.querySelector(".apx-w").textContent = t; };
    const fi = F.querySelector("[type=file]"), me = F.querySelector("[data-m]");
    F.querySelector("[data-i]").onclick = () => fi.click();
    fi.onchange = async () => {
      const f = fi.files[0]; fi.value = ""; if (!f) return; er(""); me.textContent = "Lecture de l'image…";
      let t = "", w2 = null; try { t = await wImage(f); w2 = wLire(t); } catch (e) {}
      me.textContent = "Ou tapez les informations :";
      if (!w2) return er(t ? "Ce QR code n'est pas celui d'un réseau Wi-Fi." : "QR code illisible : essayez une capture d'écran nette, ou tapez les informations.");
      if (w2.eap || w2.t === "WEP") return er("Ce type de réseau n'est pas pris en charge.");
      F.elements.reseau.value = w2.s; F.elements["cle-wifi"].value = w2.p; F.elements.cache.checked = w2.h;
      me.textContent = "✓ QR code lu : vérifiez, puis touchez « Enregistrer ».";
    };
    F.onsubmit = (e) => {
      e.preventDefault(); const s = F.elements.reseau.value.trim(), p = F.elements["cle-wifi"].value.trim();
      if (!s) return er("Entrez le nom du réseau.");
      if (p && p.length < 8) return er("Un mot de passe Wi-Fi a au moins 8 caractères.");
      try { localStorage.setItem(WK, JSON.stringify({ s, p, h: F.elements.cache.checked })); } catch (x) { return er("Cet appareil n'enregistre pas (navigation privée ?)."); }
      ov.remove(); rendu(true);
    };
    F.querySelector("[data-f]").onclick = () => ov.remove();
    const x = F.querySelector("[data-x]"); if (x) x.onclick = () => { try { localStorage.removeItem(WK); } catch (e) {} ov.remove(); rendu(true); };
    F.elements.reseau.focus();
  }
  /* ---------- clés mises dans les QR codes (lues sur cet appareil, jamais écrites ici) ---------- */
  const lj = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const cles = () => { const g = lj("atir-sync"), i = lj("im60_ia"); return { ia: String(i.key || ""), g: /^https:\/\/script\.google(usercontent)?\.com\/[\w\/.-]+$/.test(g.u || "") && g.k ? g : null }; };
  const GB = "https://script.google.com/", E = encodeURIComponent;
  const suite = (r) => {
    const c = cles(), p = [];
    if (c.ia && (r === "phone" || r === "remote")) p.push("ia=" + E(c.ia));
    if (c.g && r === "remote") p.push("gs=" + E(c.g.u.startsWith(GB) ? c.g.u.slice(GB.length) : c.g.u), "gk=" + E(c.g.k));
    return p.length ? "#" + p.join("&") : "";
  };
  /* ---------- procédure de connexion (30/12/2026, demande de Sylvain) : ouverte d'office, son état est gardé sur l'appareil ---------- */
  const PK = "atir-proc", ferme = () => { try { return localStorage.getItem(PK) === "0"; } catch (e) { return false; } };
  const PROC = `<ol>
    <li><b>Ce PC</b> : ouvrez le portail du module et touchez « ▶ Commencer la formation ». Gardez cette page ouverte toute la journée.</li>
    <li><b>📶 Wi-Fi</b> : chaque appareil scanne la tuile « Wi-Fi ».</li>
    <li><b>Les deux tablettes</b> : elles scannent le <b>même</b> QR code, « Les deux tablettes ». Sur chacune, touchez sa couleur : <b>bleue = scope</b>, <b>rouge = poste examens</b>.</li>
    <li><b>🎛️ Télécommande</b> (votre téléphone) : sur la tuile, « 🔒 Toucher pour afficher », puis scannez.</li>
    <li><b>📞 Téléphone d'appel</b> : scannez, touchez l'écran une fois, acceptez le micro.</li>
    <li><b>🩺 Poste médecin</b> : seulement si un formateur joue le médecin.</li>
    <li><b>Simulateur</b> : sur ce PC, touchez « Simulateur : examens + scope ». Sur la télécommande, onglet Préparation, vérifiez les appareils connectés, puis « 📞 Tester l'appel ».</li></ol>
    <p><b>Faut-il rescanner ?</b> Non, ni entre deux simulations, ni entre le matin et l'après-midi : au changement de formation sur ce PC, les appareils suivent tout seuls. Écran éteint : rallumez-le, rouvrez la page.</p>
    <p><b>Un appareil ne répond plus ?</b> 1. Vérifiez son Wi-Fi. 2. Rechargez sa page. 3. Rescannez son QR code. Le PIN doit être le même partout.</p>
    <p><b>Après une mise à jour du simulateur</b>, hors simulation : rechargez la page des téléphones. Pour les tablettes, touchez « Mettre en attente », puis « Simulateur : examens + scope ». Pas besoin de rescanner.</p>`;
  let choix = "", cle = "", curVu = null;
  const nom = (f) => (f.id === TEST ? "Session test" : (f.t || (f.m ? "Module " + f.m : "Session")) + " · " + fr(f.d));
  function sessions(D) {
    const auj = iso(new Date());
    const rg = (f) => (/matin/i.test(f.t) ? 0 : /apr/i.test(f.t) ? 1 : 2);
    let L = D.l.slice().sort((a, b) => b.d.localeCompare(a.d) || rg(a) - rg(b) || String(a.t).localeCompare(String(b.t)));
    if (MOD) L = L.filter((f) => f.d === auj && (!f.m || f.m === MOD));
    else L = L.slice(0, 40);
    return L.concat([{ id: TEST, d: auj, t: "Session test" }]);
  }
  function defaut(D, L) {
    if (choix && L.some((f) => f.id === choix)) return choix;
    if (D.cur && L.some((f) => f.id === D.cur)) return D.cur;
    const auj = iso(new Date()), a = L.find((f) => f.id !== TEST && f.d === auj);
    return a ? a.id : L[0].id;
  }
  function rendu(force) {
    const D0 = lire(); if (curVu !== null && D0.cur !== curVu) choix = ""; curVu = D0.cur;
    const D = D0, L = sessions(D), id = defaut(D, L), f = L.find((x) => x.id === id), P = pinOf(id);
    const C = cles(), k = JSON.stringify([id, L.map((x) => x.id + x.t + x.d), C.ia, C.g]);
    if (!force && k === cle) return; cle = k;
    try { localStorage.setItem("atir-im60-pin", P); } catch (e) {}
    const url = (r) => SIM + "?role=" + r + "&pin=" + P + (r === "remote" && (f.m || MOD) ? "&m=" + (f.m || MOD) : "");
    const vide = L.length === 1 ? `<p class="apx-m apx-w">${MOD ? `Aucune session du module ${esc(MOD)} aujourd'hui sur cet appareil : choisissez-la dans « La session du jour » (en haut), ou utilisez la session test.` : `Aucune session enregistrée sur cet appareil : créez-les dans l'espace formateur, ou utilisez la session test.`}</p>` : ``;
    R.innerHTML = `<div class="apx"><div class="apx-h"><b>QR codes des appareils</b>
      <select aria-label="Session">${L.map((x) => `<option value="${esc(x.id)}"${x.id === id ? " selected" : ""}>${esc(nom(x))}</option>`).join("")}</select>
      <span class="apx-pin" title="Code de salon">PIN ${P}</span></div>
      <p class="apx-m">Scannez avec l'appareil photo de chaque appareil : il s'ouvre déjà connecté à la session « <b>${esc(nom(f))}</b> ». Chaque session a son propre code : le matin et l'après-midi ne se mélangent pas.${id === TEST ? " La session test sert aux essais (même code pour tous)." : ""}</p>
      <p class="apx-m">${C.ia ? "✓ Clé IA" : "✗ Clé IA"} · ${C.g ? "✓ Tableau Google" : "✗ Tableau Google"}${C.ia && C.g ? " : un appareil neuf est relié tout seul en scannant." : " : ces QR codes ne relient pas tout. Sur cet appareil, ouvrez la télécommande, touchez « 🔗 Relier un appareil » et complétez les lignes ✗."}</p>${vide}
      <details class="apx-p"${ferme() ? "" : " open"}><summary>📋 Connecter tous les appareils : la procédure</summary>${PROC}</details>
      <div class="apx-g">${wTuile(wifi())}${DEV.map(([r, t, s, ic]) => `<div class="apx-d"><button type="button" data-r="${r}" aria-label="Agrandir le QR code ${esc(t)}"${r === "remote" && C.g ? ` class="cache">🔒 Toucher pour afficher (formateurs)` : `>${makeQR(url(r) + suite(r), 150)}`}</button><b>${ic} ${esc(t)}</b><small>${esc(s)}</small><a href="${esc(url(r))}" target="_blank" rel="noopener">Ouvrir sur cet appareil</a></div>`).join("")}</div></div>`;
    R.querySelector("select").onchange = (e) => { choix = e.target.value; rendu(true); };
    const pr = R.querySelector(".apx-p"); pr.ontoggle = () => { try { localStorage.setItem(PK, pr.open ? "1" : "0"); } catch (e) {} };
    R.querySelectorAll("[data-w]").forEach((b) => b.onclick = () => (b.dataset.w === "voir" ? wVoir() : wRegler()));
    R.querySelectorAll(".apx-d button[data-r]").forEach((b) => b.onclick = () => {
      const r = b.dataset.r, d = DEV.find((x) => x[0] === r);
      const ov = document.createElement("div"); ov.className = "apx-ov";
      ov.innerHTML = `<b>${d[3]} ${esc(d[1])} · PIN ${P}</b><div>${makeQR(url(r) + suite(r), 620)}</div><span>${esc(nom(f))}${r === "remote" && C.g ? "<br>Réservé aux formateurs : ce QR code donne accès au tableau Google." : ""}</span><button type="button">Fermer</button>`;
      ov.onclick = (e) => { if (e.target === ov || e.target.tagName === "BUTTON") ov.remove(); };
      document.body.appendChild(ov); ov.querySelector("button").focus();
    });
  }
  rendu(true);
  setInterval(() => rendu(false), 2000);
  addEventListener("storage", (e) => { if (e.key === "atir-equipe") rendu(false); if (e.key === "atir-sync" || e.key === "im60_ia") rendu(false); if (e.key === WK) rendu(true); });
})();
