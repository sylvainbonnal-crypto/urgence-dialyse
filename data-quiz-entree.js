/* ===== Quiz d'entrée (façon Kahoot) des modules 1 et 2 — 16/12/2026 =====
   Pour modifier une question : changez le texte entre les guillemets, puis enregistrez.
   q  = la question            r  = les réponses (2 à 6)
   ok = numéro(s) de la ou des bonnes réponses (la 1re réponse = 1)
   t  = secondes pour répondre  ex = l'explication affichée après la réponse
   Plusieurs bonnes réponses : ok:[1,2,3] → les joueurs cochent puis touchent « Valider ».
   Questions rédigées d'après les diaporamas (introduction du module 1, module 2) et la synthèse ACR :
   à relire avec l'équipe pédagogique et le médecin. */
window.QUIZ_ENTREE={
1:{titre:"Quiz d’entrée · Module 1",sous:"Introduction : repérer, alerter, agir",questions:[
 {q:"Comment définiriez-vous une situation d’urgence ?",t:20,ok:[2],
  r:["Une situation qui surprend tout le monde et à laquelle on ne s’attend pas","Une situation qui engage ou risque d’engager, à court terme, le pronostic vital du patient","Une situation qui nécessite l’intervention d’un médecin spécialiste"],
  ex:"L’urgence vitale, c’est le pronostic vital en jeu à court terme : il faut « faire vite et bien »."},
 {q:"Quelles sont les missions du SAMU ?",t:25,ok:[1,2,3],
  r:["Écouter et analyser les appels au Centre 15","Déclencher les moyens d’intervention adaptés","Rechercher des places d’hospitalisation disponibles"],
  ex:"Les trois : le SAMU régule les appels, envoie les moyens et trouve la place d’hospitalisation."},
 {q:"Qu’est-ce qu’un SMUR ?",t:20,ok:[3],
  r:["Service Médical d’Urgence Réanimation","Service Médical Urbain de Réanimation","Service Mobile d’Urgence et de Réanimation","Service Médical d’Urgence Régional"],
  ex:"SMUR = Service Mobile d’Urgence et de Réanimation : l’équipe médicale qui se déplace, envoyée par le SAMU."},
 {q:"Sonde nasale à 4 L/min, obus de 5 L, manomètre à 200 bars. Quelle autonomie d’O₂ ? (calcul de tête !)",t:45,ok:[3],
  r:["1 h 25","3 h 20","4 h 10","5 h"],
  ex:"5 L × 200 bars = 1 000 L d’O₂. 1 000 ÷ 4 L/min = 250 min, soit 4 h 10."},
 {q:"Les urgences vous renvoient Malia M., dyspnéique, pour sa dialyse prévue ce matin : le médecin du SAU évoque un OAP. Que faites-vous ?",t:35,ok:[5],
  r:["Vous refusez : elle doit aller dans un centre lourd","Vous passez le téléphone à un collègue","Vous préparez le dossier, l’O₂ et sa machine","Vous appelez le cadre d’astreinte","Vous demandez aux urgences de contacter le néphrologue d’astreinte, qui vous donnera les consignes"],
  ex:"Pas de décision seul : le néphrologue d’astreinte décide où et comment dialyser la patiente."},
 {q:"Devant une situation aiguë, après avoir repéré les dangers, dans quel ordre agir ?",t:20,ok:[1],
  r:["Protéger → alerter → secourir","Alerter → secourir → protéger","Secourir → alerter → protéger","Alerter → protéger → secourir"],
  ex:"On protège le patient et les soignants, on alerte les secours adaptés, puis on fait les gestes d’urgence."},
 {q:"À partir de quelle pression artérielle systolique parle-t-on d’hypotension ?",t:20,ok:[2],
  r:["PAS < 100 mmHg","PAS < 90 mmHg","PAS < 80 mmHg","PAS < 70 mmHg"],
  ex:"Hypotension : PAS < 90 mmHg. Autres signes à chercher : marbrures, extrémités froides."},
 {q:"Fréquence respiratoire : à partir de combien parle-t-on de tachypnée ?",t:20,ok:[3],
  r:["FR > 12 /min","FR > 16 /min","FR > 20 /min","FR > 30 /min"],
  ex:"Tachypnée : FR > 20 /min. Bradypnée : FR < 10 /min. Cherchez aussi le tirage, la cyanose, les sueurs."},
 {q:"Le DSA et l’oxygène du chariot d’urgence se vérifient…",t:20,ok:[2],
  r:["tous les jours","toutes les semaines","tous les mois","une fois par an"],
  ex:"Chaque semaine : DSA, O₂, localisation, extérieur. Chaque mois : péremptions et TAZAR. Et après chaque utilisation (fiche de traçabilité, scellé)."},
 {q:"Où se trouve la planche de massage ?",t:20,ok:[3],
  r:["Dans le tiroir n°1","Dans la salle de soins","Derrière le chariot d’urgence","Sous le lit du patient"],
  ex:"Planche de massage derrière le chariot, bouteille d’O₂ sur le côté. « Tous le même chariot, tous ATIR »."}
]},
2:{titre:"Quiz d’entrée · Module 2",sous:"Organisation, communication, plan dur, RCP",questions:[
 {q:"Vous découvrez un patient en détresse. Comment appelez-vous l’équipe ?",t:20,ok:[2],
  r:["« À l’aide ! »","« Équipiers, j’ai besoin d’aide ! »","Vous allez chercher quelqu’un","« Quelqu’un ?! »"],
  ex:"Un appel clair et calme : « Équipiers, j’ai besoin d’aide ! ». L’équipe répond « On arrive ! »."},
 {q:"Le leader dit : « Moana, ramène le chariot. » Que fait Moana ? (boucle fermée)",t:25,ok:[3],
  r:["Elle y va sans rien dire","Elle répond « OK »","Elle répète l’ordre, ramène le chariot, puis annonce « Chariot arrivé »","Elle attend qu’on lui redemande"],
  ex:"Boucle fermée : ordre avec le prénom → l’équipier répète → il agit → il annonce ce qui est fait."},
 {q:"Un patient a chuté au sol pendant la séance. Quelle est la bonne attitude ?",t:25,ok:[2],
  r:["Le relever tout de suite au fauteuil","Le laisser au sol le temps de sécuriser, évaluer et stabiliser","Attendre le médecin sans rien faire","Le relever à deux, vite"],
  ex:"Un patient au sol n’est pas en danger. On le relève seulement en sécurité, avec le bon matériel et assez de monde."},
 {q:"Pour soulever en sécurité, l’effort doit passer par…",t:20,ok:[3],
  r:["le dos","les bras","les jambes","les épaules"],
  ex:"3 appuis espacés, prise au plus près du patient, effort transféré sur les membres inférieurs, dos protégé."},
 {q:"Avant de tourner le patient à plusieurs, le leader dit…",t:25,ok:[1],
  r:["« Équipiers, êtes-vous prêts ? » … « Prêts pour tourner… Tournez ! »","« Allez, on y va ! »","« 1, 2, 3… »","Rien : chacun tourne quand il est prêt"],
  ex:"Ordre préparatoire, puis chacun dit son prénom + « prêt », puis l’ordre exécutoire : « Tournez ! »."},
 {q:"Massage cardiaque : à quelle fréquence ?",t:20,ok:[3],
  r:["60 à 80 /min","80 à 100 /min","100 à 120 /min","120 à 140 /min"],
  ex:"100 à 120 compressions par minute, 5 à 6 cm de profondeur, sur un plan dur."},
 {q:"Arrêt cardiaque : combien de compressions pour 2 insufflations ?",t:20,ok:[4],
  r:["5","10","15","30"],
  ex:"30 compressions / 2 insufflations. On réévalue toutes les 2 minutes (environ 5 cycles)."},
 {q:"Le chariot arrive pendant le massage. Que met-on en place en premier ?",t:20,ok:[1],
  r:["Le DSA","Le BAVU","La perfusion","Le scope"],
  ex:"Le DSA passe avant la ventilation : sa mise en place doit être ultra-rapide."},
 {q:"Arrêt cardiaque : le BAVU est branché sur l’oxygène à…",t:20,ok:[4],
  r:["3 L/min","6 L/min","9 L/min","15 L/min"],
  ex:"BAVU en arrêt cardiaque : toujours « oxygène à 15 litres » (débit maximal)."},
 {q:"Le DSA annonce « Choc conseillé ». Que dit-on avant d’appuyer ?",t:25,ok:[2],
  r:["Rien, on appuie tout de suite","« Écartez-vous, je vais choquer ! » … l’équipe : « Écartés ! » … « Je choque ! »","« Attention ! » en continuant de masser","On attend le médecin"],
  ex:"Personne ne touche le patient au moment du choc. Après le choc, on reprend tout de suite le massage."}
]}};
