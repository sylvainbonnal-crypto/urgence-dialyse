/* QR codes des appareils du simulateur (Simu-im60) pour une session de formation.
   À mettre dans une page : <div id="appareils" data-module="1"></div> puis <script src="qr.js"></script><script src="appareils.js"></script>
   - data-module="1" ou "2" (portails) : la session du module en cours (celle choisie dans « La session du jour »),
     avec le choix entre les sessions du jour de ce module (matin / après-midi) et la session test.
   - data-module="" (accueil) : choix libre parmi toutes les sessions, plus la session test.
   Chaque session a son propre code de salon (PIN), calculé à partir de la session : tous les appareils
   qui scannent ses QR codes se retrouvent ensemble, et deux sessions le même jour ne se mélangent pas.
   La liste des sessions est celle de l'espace formateur (atir-equipe sur cet appareil). */
(() => {
  const R = document.getElementById("appareils"); if (!R || typeof makeQR !== "function") return;
  const MOD = R.dataset.module || "", SIM = "https://sylvainbonnal-crypto.github.io/Simu-im60/", TEST = "test";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const pad = (n) => String(n).padStart(2, "0"), iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const fr = (s) => { const [a, b, c] = s.split("-"); return new Date(+a, b - 1, +c).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }); };
  const pinOf = (id) => { if (id === TEST) return "0000"; let h = 5381; for (const ch of "atir:" + id) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0; return String(1000 + (h % 9000)); };
  const DEV = [
    ["monitor", "Scope", "Tablette du scope (moniteur EDAN iM60)", "📟"],
    ["remote", "Télécommande", "Téléphone du formateur", "🎛️"],
    ["exam", "Poste examens", "Tablette des apprenants : ECG EDAN SE-301 + EDAN i15", "🧪"],
    ["phone", "Téléphone d'appel", "Le téléphone posé pour « appeler le médecin »", "📞"],
    ["doctor", "Poste médecin", "Formateur qui joue le médecin (si besoin)", "🩺"]
  ];
  document.head.insertAdjacentHTML("beforeend", `<style>
  .apx{background:#fff;color:#11202d;border-radius:16px;border-top:6px solid #d2302a;box-shadow:0 10px 30px rgba(0,0,0,.2);padding:16px 20px;margin-top:14px}
  .apx-h{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}
  .apx-h b{font:800 21px/1.15 Archivo,sans-serif}.apx-pin{font:800 20px Archivo,sans-serif;letter-spacing:.12em;background:#11202d;color:#fff;border-radius:8px;padding:2px 10px}
  .apx select{font:inherit;min-height:46px;border:2px solid #cfdae3;border-radius:10px;padding:6px 10px;background:#fff;color:#11202d;max-width:100%}
  .apx-m{color:#4f6070;font-size:15px;margin:6px 0 0}.apx-w{color:#9b1c14;font-weight:700}
  .apx-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-top:12px}
  .apx-d{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;border:2px solid #e1e8ee;border-radius:14px;padding:10px}
  .apx-d button{border:0;background:none;padding:0;cursor:zoom-in;line-height:0}.apx-d svg{width:150px;height:150px}
  .apx-d b{font:800 17px Archivo,sans-serif}.apx-d small{color:#4f6070;font-size:13px;line-height:1.3}.apx-d a{font-size:14px;font-weight:700;color:#0e3d61}
  .apx-ov{position:fixed;inset:0;z-index:99;background:rgba(5,15,25,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;text-align:center;padding:20px}
  .apx-ov div{background:#fff;border-radius:16px;padding:14px;line-height:0}.apx-ov svg{width:min(78vmin,620px);height:min(78vmin,620px)}
  .apx-ov b{font:800 28px Archivo,sans-serif}.apx-ov button{font:inherit;font-weight:700;min-height:48px;border-radius:11px;border:0;background:#fff;color:#0e3d61;padding:8px 22px;cursor:pointer}
  </style>`);
  const lire = () => { try { const o = JSON.parse(localStorage.getItem("atir-equipe")); if (o && Array.isArray(o.l)) return o; } catch (e) {} return { cur: "", l: [] }; };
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
    const k = JSON.stringify([id, L.map((x) => x.id + x.t + x.d)]);
    if (!force && k === cle) return; cle = k;
    try { localStorage.setItem("atir-im60-pin", P); } catch (e) {}
    const url = (r) => SIM + "?role=" + r + "&pin=" + P + (r === "remote" && (f.m || MOD) ? "&m=" + (f.m || MOD) : "");
    const vide = L.length === 1 ? `<p class="apx-m apx-w">${MOD ? `Aucune session du module ${esc(MOD)} aujourd'hui sur cet appareil : choisissez-la dans « La session du jour » (en haut), ou utilisez la session test.` : `Aucune session enregistrée sur cet appareil : créez-les dans l'espace formateur, ou utilisez la session test.`}</p>` : ``;
    R.innerHTML = `<div class="apx"><div class="apx-h"><b>QR codes des appareils</b>
      <select aria-label="Session">${L.map((x) => `<option value="${esc(x.id)}"${x.id === id ? " selected" : ""}>${esc(nom(x))}</option>`).join("")}</select>
      <span class="apx-pin" title="Code de salon">PIN ${P}</span></div>
      <p class="apx-m">Scannez avec l'appareil photo de chaque appareil : il s'ouvre déjà connecté à la session « <b>${esc(nom(f))}</b> ». Chaque session a son propre code : le matin et l'après-midi ne se mélangent pas.${id === TEST ? " La session test sert aux essais (même code pour tous)." : ""}</p>${vide}
      <div class="apx-g">${DEV.map(([r, t, s, ic]) => `<div class="apx-d"><button type="button" data-r="${r}" aria-label="Agrandir le QR code ${esc(t)}">${makeQR(url(r), 150)}</button><b>${ic} ${esc(t)}</b><small>${esc(s)}</small><a href="${esc(url(r))}" target="_blank" rel="noopener">Ouvrir sur cet appareil</a></div>`).join("")}</div></div>`;
    R.querySelector("select").onchange = (e) => { choix = e.target.value; rendu(true); };
    R.querySelectorAll(".apx-d button").forEach((b) => b.onclick = () => {
      const r = b.dataset.r, d = DEV.find((x) => x[0] === r);
      const ov = document.createElement("div"); ov.className = "apx-ov";
      ov.innerHTML = `<b>${d[3]} ${esc(d[1])} · PIN ${P}</b><div>${makeQR(url(r), 620)}</div><span>${esc(nom(f))}</span><button type="button">Fermer</button>`;
      ov.onclick = (e) => { if (e.target === ov || e.target.tagName === "BUTTON") ov.remove(); };
      document.body.appendChild(ov); ov.querySelector("button").focus();
    });
  }
  rendu(true);
  setInterval(() => rendu(false), 2000);
  addEventListener("storage", (e) => { if (e.key === "atir-equipe") rendu(false); });
})();
