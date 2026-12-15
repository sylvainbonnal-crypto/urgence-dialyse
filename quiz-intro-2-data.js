/* Quiz d'entrée · Module 2 (16/12/2026) — questions, corrigés, image du matériel et barème.
   Fichier PARTAGÉ par l'écran du formateur (quiz-intro-2.html) et le téléphone (quiz-intro-module-2.html).
   Les 9 questions et leurs corrigés viennent du cahier des charges des formateurs (Emmanuel MARTEAU et Sylvain BONNAL) :
   ne rien inventer, ne rien changer sans leur accord.
   {P} = prénom d'un participant tiré au sort (le même sur tous les écrans). */
window.QI2 = (function () {
  "use strict";
  var QS = [
    { t: "Reconnaissance de l’arrêt cardiaque", q: "Un patient ne répond pas. Que faites-vous ?",
      r: ["L’installer sur le côté et appeler le médecin.",
          "Alerter, contrôler sa respiration et commencer les compressions thoraciques si elle est absente ou anormale.",
          "Mesurer sa tension et sa saturation avant de décider.",
          "Mettre le lit en déclive."], ok: [1],
      ex: "Patient qui ne répond pas + respiration absente ou anormale (gasps) = arrêt cardiaque : on alerte et on masse tout de suite. Prendre la tension ou la saturation fait perdre un temps précieux. La position latérale de sécurité est réservée au patient qui respire normalement." },
    { t: "Qualité des compressions thoraciques", q: "Chez l’adulte, quelle fréquence et quelle profondeur vise-t-on pour les compressions thoraciques ?",
      r: ["30 à 40/min, 1 à 2 cm.", "50 à 60/min, 10 à 12 cm.", "100 à 120/min, 5 à 6 cm.", "140 à 160/min, plus de 20 cm."], ok: [2],
      ex: "Recommandations européennes (ERC) : 100 à 120 compressions par minute, 5 à 6 cm de profondeur, au centre du thorax, en laissant le thorax revenir complètement entre deux compressions et en limitant les interruptions." },
    { t: "Réanimation cardiopulmonaire", q: "Quelle alternance de compressions et d’insufflations doit-on respecter lors d’une RCP chez l’adulte, sans dispositif avancé de contrôle des voies aériennes ?",
      r: ["60 compressions et 5 insufflations.", "120 compressions et 2 insufflations.", "30 compressions et 2 insufflations.", "Compressions et insufflations simultanées jusqu’à ce que le DSA demande l’arrêt."], ok: [2],
      ex: "Chez l’adulte : 30 compressions puis 2 insufflations, en reprenant les compressions le plus vite possible. Les compressions continues avec insufflations en parallèle ne se font qu’une fois les voies aériennes protégées (intubation…)." },
    { t: "Leadership et gestion de l’alerte", q: "Tu es leader lors d’une RCP. Comment t’assurer que l’alerte a bien été prise en charge ?",
      r: ["Tu appelles {P} par son prénom, lui confies l’alerte et lui demandes de confirmer sa réalisation.",
          "Tu dis : « Quelqu’un appelle les secours ! »",
          "Tu demandes : « {P}, tu peux appeler ? » et tu considères que c’est fait.",
          "Tu demandes en fin de cycle si quelqu’un a pensé à appeler."], ok: [0], noms: 1,
      ex: "Un ordre efficace : une personne nommée, une tâche claire, et un retour quand c’est fait. « Quelqu’un… » dilue la responsabilité : souvent, personne n’appelle. Sans confirmation, le leader ne sait pas si l’alerte est partie." },
    { t: "Rôle des agents de service", q: "Lors d’une urgence, quels rôles un agent de service formé peut-il assurer ?",
      r: ["Prescrire un médicament.", "Alerter, apporter le matériel et participer aux gestes appris.", "Rester systématiquement en dehors de la salle.", "S’assurer de la sécurité des autres patients."], ok: [1, 3], multi: true,
      ex: "L’agent formé est un vrai équipier : il alerte, apporte le chariot et le DSA, aide aux gestes appris (massage, manutention) et veille sur les autres patients. La prescription reste médicale." },
    { t: "Communication en boucle fermée", q: "{P} dit : « Apporte le DSA ! » Quelle réponse illustre une communication en boucle fermée ?",
      r: ["Faire un signe de tête.", "Dire « Oui », puis partir.", "Dire « Je prends le DSA », puis « DSA apporté ».", "Ne rien répondre pour gagner du temps."], ok: [2], noms: 1,
      ex: "Boucle fermée : on répète l’ordre (« Je prends le DSA ») pour montrer qu’il est compris, puis on annonce quand c’est fait (« DSA apporté »). Le leader sait où en est chaque tâche, sans avoir à redemander." },
    { t: "Fatigue et passage de relais", q: "Tu assures les compressions thoraciques et tu sens qu’elles deviennent moins profondes. Que fais-tu ?",
      r: ["Tu accélères pour compenser.", "Tu continues jusqu’à la prochaine analyse du DSA.", "Tu t’arrêtes, fais de la place, puis désignes la personne qui te remplace.", "Tu annonces le relais et continues jusqu’à ce que ton collègue soit prêt."], ok: [3],
      ex: "La qualité du massage baisse vite avec la fatigue : on change de masseur environ toutes les 2 minutes, ou plus tôt si besoin. On annonce le relais et on continue à masser jusqu’à ce que le collègue soit en place, pour réduire au maximum l’interruption." },
    { t: "Coordination de l’équipe", q: "Après évaluation du patient au sol, son relevage est jugé possible. Quelle organisation est la plus sûre ?",
      r: ["Chacun soulève dès qu’il est prêt.", "Une personne coordonne, répartit les rôles et donne un signal commun.", "{P}, qui est la personne la plus forte de l’ATIR, décide seul.", "Toujours déplacer le patient avant de l’évaluer."], ok: [1], noms: 1,
      ex: "Une seule personne coordonne : elle place chacun, vérifie que tout le monde est prêt, puis donne un signal commun. On évalue toujours le patient avant de le déplacer. La force ne remplace pas l’organisation." },
    { t: "Reconnaissance interactive du matériel", q: "Identifiez les différents équipements médicaux en déplaçant chaque étiquette sur l’appareil correspondant.", dd: true,
      ex: "Chaque appareil a sa place dans la prise en charge : voir la fonction de chacun." }
  ];
  /* image fournie par les formateurs ; centres des zones en % de la largeur / hauteur */
  var DD = { img: "materiel-urgence.jpg", w: 1672, h: 941, items: [
    { id: "DSA", x: 19, y: 36, f: "Défibrillateur : analyse le rythme et délivre un choc si le rythme est choquable (FV, TV sans pouls). On le pose dès qu’il arrive." },
    { id: "SCOPE", x: 42, y: 29, f: "Moniteur multiparamétrique : surveillance continue du rythme et de la fréquence cardiaque, de la SpO₂, de la pression artérielle." },
    { id: "O₂", x: 61, y: 24, f: "Bouteille d’oxygène avec manodétendeur-débitmètre. En arrêt cardiaque : reliée au BAVU, à 15 litres par minute." },
    { id: "BAVU", x: 83, y: 32, f: "Ballon autoremplisseur à valve unidirectionnelle, avec masque : ventilation manuelle (2 insufflations après 30 compressions)." },
    { id: "BCM", x: 17, y: 68, f: "Moniteur de composition corporelle (bio-impédance) : estime l’état d’hydratation pour aider à fixer le poids sec. Ce n’est pas un appareil d’urgence." },
    { id: "ECG", x: 49, y: 71, f: "Électrocardiographe : tracé 12 dérivations pour rechercher un trouble du rythme, une ischémie ou des signes d’hyperkaliémie." },
    { id: "ANALYSEUR DE GAZ DU SANG", x: 82, y: 71, f: "Analyseur de gaz du sang : en quelques minutes, pH, gaz du sang et ionogramme, dont la kaliémie." }
  ] };
  var FICTIFS = ["Léa", "Hugo", "Moana", "Tino"];
  var DUREE = 60, GRACE = 2;
  /* barème : bonne réponse = 1000 au plus tôt, 500 à la dernière seconde ; mauvaise = 0.
     Q5 : toutes les bonnes et aucune mauvaise. Q9 : points × (étiquettes justes / 7). Temps mesuré par le serveur. */
  function base(t) { t = Math.max(0, Math.min(DUREE, t)); return Math.round(1000 - 500 * t / DUREE); }
  function juste(i, a) { var q = QS[i]; if (!a || !a.length) return false; return a.length === q.ok.length && q.ok.every(function (k) { return a.indexOf(k) >= 0; }); }
  function nbOk9(p) { var n = 0; if (!p) return 0; for (var z = 0; z < DD.items.length; z++) if (p[z] === z) n++; return n; }
  /* part de bonne réponse, sans la rapidité : 0 ou 1 ; Q9 = étiquettes justes / 7 */
  function part(i, rep) { if (!rep) return 0; return QS[i].dd ? nbOk9(rep.p) / DD.items.length : (juste(i, rep.a) ? 1 : 0); }
  function points(i, rep, t) { var p = part(i, rep); return p ? Math.round(base(t) * p) : 0; }
  function texte(s, noms) { return String(s).replace(/\{P\}/g, (noms && noms[0]) || FICTIFS[0]); }
  return { QS: QS, DD: DD, FICTIFS: FICTIFS, DUREE: DUREE, GRACE: GRACE, base: base, juste: juste, nbOk9: nbOk9, part: part, points: points, texte: texte,
    FORMES: [ { c: "#d63a35", n: "triangle", s: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 37 34H3z" fill="#fff"/></svg>' },
              { c: "#1f6fc4", n: "losange", s: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 37 20 20 37 3 20z" fill="#fff"/></svg>' },
              { c: "#e0a100", n: "cercle", s: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="#fff"/></svg>' },
              { c: "#25904f", n: "carré", s: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="5" width="30" height="30" rx="3" fill="#fff"/></svg>' } ],
    /* relais temps réel (16/12) : courtier MQTT public, sans compte. ntfy.sh abandonné (quota quotidien atteint sur le réseau).
       L'écran du formateur fait foi : il garde l'état de la partie, mesure le temps de réponse à la réception et le diffuse.
       ?broker=ws://localhost:PORT sert seulement aux tests. */
    brokers: function () { var r = new URLSearchParams(location.search).get("broker"); if (r && /^ws:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/.*)?$/.test(r)) return [r];
      return ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"]; },
    base: function (pin) { return "atir-urgence-dialyse/quiz-entree-m2/" + pin; },
    /* connexion au premier courtier qui répond ; rappelle cb(client) à chaque (re)connexion */
    relie: function (onCo, onMsg, onEtat) {
      var L = this.brokers(), k = 0, c = null, ok = false;
      function essai() {
        if (c) try { c.end(true); } catch (e) {}
        var u = L[k % L.length]; onEtat && onEtat("connexion…", "");
        c = window.mqtt.connect(u, { connectTimeout: 7000, reconnectPeriod: 3000, clean: true, clientId: "atir" + Math.random().toString(36).slice(2, 12) });
        var t = setTimeout(function () { if (!ok && L.length > 1) { k++; essai(); } }, 8000);
        c.on("connect", function () { ok = true; clearTimeout(t); onEtat && onEtat("connecté", "ok"); onCo(c); });
        c.on("reconnect", function () { onEtat && onEtat("reconnexion…", ""); });
        c.on("offline", function () { onEtat && onEtat("hors ligne : vérifiez le Wi-Fi", "bad"); });
        c.on("message", function (tp, b) { var m; try { m = JSON.parse(b.toString() || "null"); } catch (e) { return; } onMsg(tp, m); });
      }
      essai();
      return { pub: function (tp, o, ret) { if (c && c.connected) { c.publish(tp, o == null ? "" : JSON.stringify(o), { qos: 1, retain: !!ret }); return true; } return false; },
               fin: function () { try { c.end(true); } catch (e) {} },
               get co() { return !!(c && c.connected); } };
    }
  };
})();
