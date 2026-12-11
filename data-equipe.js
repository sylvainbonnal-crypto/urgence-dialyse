/* Jeu d'équipe « Du fauteuil au choc » — données partagées par jeu-equipe.html (écran) et jeu-equipe-tel.html (téléphones).
   Scénario validé par Sylvain (11/12/2026) : patient conscient qui ne tient plus sur ses jambes → planche, lit → ECG, bilan, gaz du sang : hyperkaliémie
   → branchement rapide → arrêt pendant le branchement → massage, 15, chariot, DSA, BAVU → consigne du SAMU : calcium → reprise au choc suivant
   → insuline dans du G30 % selon le protocole, aérosol → départ avec le SAMU. Données cliniques reprises du cas 5 du module 1.
   {P} = prénom du leader ; {I2} {I3} = infirmiers ; {A1} {A2} = agents (prénoms des participants, sinon Léa, Hugo, Moana, Tino).
   Chaque phase : items (bonnes actions ; after = ce qui doit être fait avant ; v = constantes affichées après cette action)
   et pieges (w = à éviter, u = inutile maintenant, o = possible, sans pénalité).
   Répliques : [qui, texte]. Qui : L leader, I2, I3, A1, A2, E l'équipe, M le médecin, S le SAMU, D le DSA, N narration ; ["X", dessin, légende] ; ["DOC","ecg"|"gds"]. */
const NOMS_DEF={I2:"Léa",I3:"Hugo",A1:"Moana",A2:"Tino"};
const WHO={L:"{P}, leader",I2:"{I2}, IDE",I3:"{I3}, IDE",A1:"{A1}, agent",A2:"{A2}, agent",E:"L’équipe",M:"Le néphrologue",S:"Le SAMU",D:"Le DSA"};
const ARRET={r:"Fibrillation ventriculaire",fc:0,spo2:"—",pa:"—",fr:0,etat:"Arrêt cardiaque",fv:1};
const PHASES=[
{id:"p1",titre:"Il ne tient plus sur ses jambes",court:"Fauteuil",
 situation:"Lundi, 10 h. M. K arrive en fauteuil roulant avec les ambulanciers. Il a manqué sa séance de vendredi. Il dit qu’il est très fatigué ; quand vous voulez le mettre debout pour la pesée, ses jambes lâchent. Votre équipe : {I2} et {I3} (infirmiers), {A1} et {A2} (agents). Vous êtes l’infirmier leader.",
 vit:{r:"—",fc:"—",spo2:"—",pa:"—",fr:"—",etat:"Conscient, épuisé"},
 items:[
  {k:"bn",t:"Bilan neuro : il répond ? il est orienté ?",after:[],dia:[["L","« Monsieur K, vous m’entendez ? Vous savez où vous êtes ? »"],["N","Il répond, il est orienté, mais très fatigué : « Mes jambes ne me portent plus. »"]]},
  {k:"br",t:"Bilan respi : il respire normalement ?",after:["bn"],dia:[["L","« Je regarde sa respiration… »"],["N","Il respire calmement : 15 par minute."]]},
  {k:"sec",t:"Sécuriser : freins du fauteuil, il ne doit pas tomber",after:["bn"],dia:[["L","« Je mets les freins : il ne peut plus glisser du fauteuil. »"]]},
  {k:"aid",t:"Appeler les équipiers à l’aide, sans quitter le patient",after:[],dia:[["L","« Équipiers, j’ai besoin d’aide ! »"],["E","« On arrive ! »"]]},
  {k:"plb",t:"Le transférer sur le lit avec la planche de transfert, en équipe, au signal",after:["aid","sec","br"],dia:[["L","« On le passe sur le lit avec la planche. Équipiers, êtes-vous prêts ? »"],["E","« Prêts ! »"],["L","« Prêts pour glisser… Glissez ! »"],["X","plan","M. K est sur le lit"]]}],
 pieges:[
  {k:"zpes",t:"Le remettre debout pour finir la pesée",y:"w",rep:"Non : ses jambes lâchent, il risque de tomber. La pesée attendra."},
  {k:"seul",t:"Le soulever seul pour le mettre au lit",y:"w",rep:"Jamais seul : on s’organise, avec la planche et au signal."},
  {k:"mas",t:"Commencer le massage cardiaque",y:"w",rep:"Il est conscient et il respire : on ne masse pas."},
  {k:"zgly",t:"Faire une glycémie capillaire",y:"o",rep:"Bonne idée devant une grande fatigue : 1,10 g/L, ce n’est pas une hypoglycémie."},
  {k:"zfam",t:"Appeler la famille",y:"u",rep:"Plus tard : d’abord le bilan."}]},
{id:"p2",titre:"Au lit : le bilan fait penser à l’hyperkaliémie",court:"Bilan",
 situation:"M. K est au lit. Il est conscient, très fatigué. Il a manqué sa séance de vendredi.",
 vit:{r:"—",fc:"—",spo2:"—",pa:"—",fr:"—",etat:"Conscient, épuisé"},
 items:[
  {k:"scp",t:"Brancher le scope et prendre les constantes",after:[],v:{r:"Sinusal lent",fc:50,spo2:"98 %",pa:"124/54",fr:15},dia:[["L","« {A1}, branche le scope s’il te plaît. Je prends la tension. »"],["X","scope","Le scope est branché"],["N","FC 50, TA 124/54, SpO₂ 98 %, FR 15."]]},
  {k:"ecg",t:"Faire un ECG 12 dérivations",after:["scp"],dia:[["L","« Je fais un ECG 12 dérivations. »"],["DOC","ecg"],["N","Bradycardie à 50, ondes T amples et pointues, QRS élargis : on pense à une hyperkaliémie."]]},
  {k:"ist",t:"Consigne à {I2} (IDE) : « Prélève un gaz du sang pour l’analyseur »",after:[],dia:[["L","« {I2}, prélève un gaz du sang et passe-le à l’analyseur, s’il te plaît. »"],["I2","« Reçu, je prélève et je le passe. »"],["N","Résultat dans 2 minutes."]]},
  {k:"rist",t:"Lire le ticket de l’analyseur de gaz du sang",after:["ist"],dia:[["I2","« {P}, le ticket est sorti. »"],["DOC","gds"],["L","« Potassium à 7,9 : hyperkaliémie sévère. »"]]},
  {k:"omed",t:"Consigne à {I3} (IDE) : « Appelle le néphrologue »",after:[],dia:[["L","« {I3}, appelle le néphrologue et dis-moi quand tu l’as. »"],["I3","« Reçu, j’appelle le néphrologue. »"],["X","tel","{I3} agit"]]},
  {k:"rmed",t:"{I3} annonce : « Le néphrologue est en ligne »",after:["omed"],dia:[["I3","« {I3} pour {P} : le néphrologue est en ligne. »"],["L","« Reçu, je le prends. »"]]},
  {k:"saed",t:"Transmettre au néphrologue (SAED) : fatigue, ECG, potassium",after:["rmed","ecg","rist"],dia:[["L","« Docteur, M. K, conscient mais épuisé, ses jambes lâchent. Il a manqué sa séance de vendredi. FC 50, TA 124/54. ECG : T pointues, QRS larges. Potassium à 7,9. »"],["M","« Hyperkaliémie sévère : branchez-le tout de suite. Je vous rappelle pour le traitement. »"],["L","« Reçu : on le branche tout de suite. »"]]}],
 pieges:[
  {k:"attm",t:"Attendre l’avis du médecin avant de faire l’ECG ou le gaz du sang",y:"w",rep:"Non : l’ECG et le gaz du sang se font tout de suite, ils donnent les éléments de l’appel."},
  {k:"zca0",t:"Injecter du calcium sans prescription",y:"w",rep:"Non : on transmet au médecin et on suit sa prescription."},
  {k:"seul2",t:"Le laisser seul le temps d’aller chercher l’ECG",y:"w",rep:"On ne le laisse pas seul : un équipier va chercher l’ECG."},
  {k:"ztmp",t:"Prendre la température",y:"u",rep:"Pas maintenant, ce n’est pas la priorité."}]},
{id:"p3",titre:"Branchement rapide… et arrêt cardiaque",court:"Arrêt",
 situation:"Le néphrologue a dit : branchez-le tout de suite.",
 vit:{r:"Sinusal lent",fc:50,spo2:"98 %",pa:"124/54",fr:15,etat:"Conscient, épuisé"},
 items:[
  {k:"brch",t:"Consigne à {I2} (IDE) : « Branche-le tout de suite »",after:[],dia:[["L","« {I2}, branche M. K tout de suite. »"],["I2","« Reçu, je le branche. »"],["X","mach","{I2} ponctionne et lance la séance"]]},
  {k:"bnr",t:"Il ne répond plus : vérifier conscience et respiration (10 secondes maximum)",after:["brch"],v:ARRET,dia:[["N","Pendant le branchement, M. K ne répond plus. L’alarme du scope sonne."],["L","« Monsieur K ! … »"],["N","Il ne répond pas. Il ne respire plus : quelques gasps. Au scope : fibrillation ventriculaire."]]},
  {k:"aid",t:"Appeler les équipiers à l’aide, sans quitter le patient",after:["brch"],dia:[["L","« Équipiers, j’ai besoin d’aide ! »"],["E","« On arrive ! »"]]},
  {k:"lead",t:"J’annonce : « Arrêt cardiaque ! Je prends le lead »",after:["bnr","aid"],dia:[["L","« Arrêt cardiaque ! Je prends le lead. »"],["E","« Reçu, on t’écoute. »"]]},
  {k:"sec",t:"Sécuriser : lit à plat, matelas en mode CPR, lignes protégées",after:["lead"],dia:[["L","« Je sécurise : lit à plat, matelas en mode CPR, lignes protégées. »"]]},
  {k:"mas",t:"Commencer le massage cardiaque tout de suite",after:["lead"],dia:[["L","« Je masse. Relais dans 2 minutes ! »"],["E","« Reçu, relais dans 2 minutes. »"]]},
  {k:"o15",t:"Consigne à {I3} (IDE) : « Appelle le 15 »",after:["mas"],dia:[["L","« {I3}, appelle le 15 : arrêt cardiaque, potassium à 7,9. Dis-moi quand c’est fait. »"],["I3","« Reçu, j’appelle le 15 pour un arrêt cardiaque. »"],["X","tel","{I3} agit"]]},
  {k:"oagt",t:"Consigne à {A1} (agent) : « Le chariot, le DSA et le plan dur »",after:["mas"],dia:[["L","« {A1}, apporte le chariot, le DSA et le plan dur. »"],["A1","« Reçu, chariot, DSA et plan dur. »"],["X","cart","{A1} agit"]]},
  {k:"ores",t:"Consigne à {I2} (IDE) : « Lance la restitution »",after:["mas"],dia:[["L","« {I2}, lance la restitution et dis-moi quand c’est fini. »"],["I2","« Reçu, je lance la restitution et je te préviens. »"],["X","mach","{I2} agit"]]},
  {k:"oag2",t:"Consigne à {A2} (agent) : « Tire le paravent et rassure les autres patients »",after:["mas"],dia:[["L","« {A2}, tire le paravent et rassure les autres patients. »"],["A2","« Reçu, paravent, puis je rassure les patients. »"],["X","par","{A2} agit"]]}],
 pieges:[
  {k:"finb",t:"Finir le branchement avant de masser",y:"w",rep:"Non : arrêt cardiaque = massage tout de suite. Le branchement s’arrête, on restitue."},
  {k:"pouls1",t:"Chercher le pouls pendant 1 minute avant de décider",y:"w",rep:"Non : il ne respire pas, c’est un arrêt cardiaque. On masse, on ne cherche pas le pouls."},
  {k:"deb",t:"Débrancher tout de suite, sans restituer",y:"w",rep:"Non : on lance la restitution pendant le massage, le sang du circuit revient au patient. Si elle est impossible : pompe arrêtée, lignes clampées."},
  {k:"zta",t:"Consigne : « Prends la tension »",y:"u",rep:"Pas de circulation, pas de tension. On continue le massage."}]},
{id:"p4",titre:"Le chariot, le DSA, puis le BAVU",court:"DSA",
 situation:"Vous massez. {A1} revient avec le chariot. {I2} restitue. {I3} est au téléphone avec le 15.",
 vit:ARRET,
 items:[
  {k:"agt",t:"{A1} annonce : « Le chariot est là, que veux-tu ? »",after:[],dia:[["X","cart","{A1} revient"],["A1","« {A1} pour {P} : le chariot, le DSA et le plan dur sont là. Que veux-tu ? »"]]},
  {k:"dsa",t:"Consigne à {A1} (agent) : « Pose le DSA »",after:["agt"],dia:[["L","« {A1}, pose le DSA. »"],["A1","« Reçu, je pose le DSA. »"]]},
  {k:"gli",t:"Glisser le plan dur en bloc, au signal, et reprendre aussitôt le massage (pause < 10 s)",after:["agt"],dia:[["L","« On glisse le plan dur. Équipiers, êtes-vous prêts ? »"],["E","« Prêts ! »"],["L","« Prêts pour tourner… Tournez ! »"],["X","plan","Le plan dur glisse"],["L","« Plan dur en place, je masse ! »"]]},
  {k:"rdsa",t:"{A1} annonce : « Électrodes posées ». Le DSA : « Analyse en cours »",after:["dsa"],dia:[["A1","« {A1} pour {P} : électrodes posées, je l’allume. »"],["D","« Analyse en cours. Ne touchez pas la victime. »"]]},
  {k:"aan",t:"Annoncer : « Analyse en cours, on s’écarte ! Qui peut me relayer ? »",after:["rdsa"],dia:[["L","« Analyse en cours, on s’écarte ! Qui peut me relayer ? »"],["A1","« {A1}, prêt pour le relais ! »"]]},
  {k:"ecart",t:"Annoncer : « Écartez-vous, je vais choquer »",after:["aan"],dia:[["D","« Choc recommandé. »"],["L","« Écartez-vous, je vais choquer ! »"],["E","« Écartés ! »"]]},
  {k:"choc",t:"Appuyer sur le bouton CHOC",after:["ecart"],dia:[["L","« Je choque ! »"],["X","zap","J’appuie"],["D","« Choc délivré. Reprenez la réanimation. »"],["A1","« Je masse ! 1, 2, 3… »"]]},
  {k:"rfin",t:"{I2} annonce : « Restitution terminée, que veux-tu ? »",after:[],dia:[["X","mach","{I2} a terminé"],["I2","« {I2} pour {P} : restitution terminée. Que veux-tu ? »"]]},
  {k:"lib",t:"Consigne à {I2} (IDE) : « Débranche et libère la machine »",after:["rfin"],dia:[["L","« {I2}, débranche et libère la machine. »"],["I2","« Reçu, je débranche et je libère la machine. »"],["X","mach","{I2} agit"]]},
  {k:"bavu",t:"Consigne à {I2} (IDE), libre : « Prépare le BAVU, O₂ à 15 L/min »",after:["lib","agt"],dia:[["L","« {I2}, tu es libre : prépare le BAVU, oxygène à 15 litres. Je tiens le masque avec toi. »"],["I2","« Reçu, je prépare le BAVU. »"],["X","bavu","{I2} agit"]]},
  {k:"ins",t:"Annoncer : « On se prépare pour l’insufflation »",after:["bavu","gli","choc"],dia:[["A1","« On se prépare pour l’insufflation : 25, 26, 27, 28, 29, 30. »"],["X","bavu","Insufflations"],["L","« Insufflation : 1… 2. »"],["A1","« Reprise du massage : 1, 2, 3… »"]]},
  {k:"rpar",t:"{A2} annonce : « Paravent mis, rappelle-moi si besoin »",after:[],dia:[["X","par","Le paravent est mis"],["A2","« {A2} pour {P} : paravent mis, les patients sont rassurés. Je suis disponible. »"],["L","« Reçu. »"]]}],
 pieges:[
  {k:"bav0",t:"Consigne à {A1} : « Laisse le DSA, prépare d’abord le BAVU »",y:"w",rep:"Non : le DSA passe avant la ventilation. Le BAVU, dès que quelqu’un est libre."},
  {k:"arr",t:"Arrêter le massage le temps de glisser le plan dur et de poser le DSA",y:"w",rep:"Non : le massage ne s’arrête que pour l’analyse et le choc. Le plan dur se glisse en moins de 10 secondes."},
  {k:"zo2",t:"Consigne : « Mets-lui un masque à O₂ »",y:"u",rep:"Sans respiration, le masque ne sert à rien. Il faut le BAVU."},
  {k:"ecs",t:"Annoncer seulement : « Écartez-vous, analyse ! »",y:"o",rep:"C’est juste, mais pensez à préparer le relais pendant l’analyse : « Qui peut me relayer ? »"}]},
{id:"p5",titre:"La consigne du SAMU : le calcium",court:"Calcium",
 situation:"{A1} masse. {I2} et vous ventilez. {I3} raccroche avec le 15. Dans deux minutes, le DSA relancera une analyse.",
 vit:ARRET,
 items:[
  {k:"rsam",t:"{I3} annonce la consigne du SAMU",after:[],dia:[["X","tel","{I3} a raccroché"],["I3","« {I3} pour {P} : le SAMU arrive. Je leur ai donné le potassium à 7,9. »"],["I3","« Consigne : gluconate de calcium 10 % en flash. »"],["L","« Reçu : calcium en flash. »"]]},
  {k:"ca",t:"Consigne à {I3} (IDE) : « Injecte le gluconate de calcium en flash »",after:["rsam"],dia:[["L","« {I3}, injecte le gluconate de calcium en flash. »"],["I3","« Reçu, j’injecte le gluconate de calcium en flash. »"],["X","ser","{I3} agit"],["I3","« {P}, calcium fait à 10 h 14. »"],["L","« Reçu, je note l’heure. »"]]},
  {k:"drel",t:"Consigne à {A2} (agent) : « Relais au massage au prochain choc »",after:[],dia:[["L","« {A2}, tu prends le relais du massage au prochain choc. »"],["A2","« Reçu, je me prépare. »"]]},
  {k:"dsa2",t:"2e analyse du DSA : « Analyse en cours »",after:["ca"],dia:[["D","« Analyse en cours. Ne touchez pas la victime. »"]]},
  {k:"ecart2",t:"2e choc : annoncer « Écartez-vous, je vais choquer »",after:["dsa2"],dia:[["D","« Choc recommandé. »"],["L","« Écartez-vous, je vais choquer ! »"],["E","« Écartés ! »"]]},
  {k:"choc2",t:"2e choc : appuyer sur le bouton CHOC",after:["ecart2"],dia:[["L","« Je choque ! »"],["X","zap","J’appuie"],["D","« Choc délivré. Reprenez la réanimation. »"]]},
  {k:"relm",t:"Relais au massage, tout de suite après le choc",after:["choc2","drel"],dia:[["L","« Relais dans 3, 2, 1… relais ! »"],["A2","« Je masse ! 1, 2, 3… »"],["N","Après quelques compressions, M. K tousse et bouge un bras."]]}],
 pieges:[
  {k:"adr",t:"Consigne : « Injecte 1 mg d’adrénaline »",y:"w",rep:"Pas maintenant : la consigne du SAMU, c’est le calcium. L’adrénaline se discute après le 3e choc."},
  {k:"stp",t:"Arrêter le massage en attendant le SAMU",y:"w",rep:"Non, on continue ! Sans massage, le cerveau ne reçoit plus de sang."},
  {k:"z15",t:"Consigne : « Rappelle le 15, qu’est-ce qu’ils font ? »",y:"u",rep:"Ils sont déjà en route. Je reste avec toi."}]},
{id:"p6",titre:"Il repart : insuline, aérosol, départ avec le SAMU",court:"Reprise",
 situation:"M. K tousse et bouge un bras pendant le massage.",
 vit:ARRET,
 items:[
  {k:"rosc",t:"Il bouge, il tousse : arrêter le massage, vérifier respiration et pouls",after:[],v:{r:"Sinusal",fc:90,spo2:"94 %",pa:"108/66",fr:16,etat:"Reprise"},dia:[["L","« Stop ! Il bouge. Je vérifie : il respire, il a un pouls. »"],["N","Il respire. Pouls à 90. Il est reparti, 1 minute après le 2e choc."]]},
  {k:"surv",t:"O₂, scope, constantes ; noter l’heure de la reprise",after:["rosc"],dia:[["L","« Reprise à 10 h 17. Oxygène, scope, je reprends la tension. »"],["E","« Reçu. »"]]},
  {k:"rmed2",t:"Rappeler le néphrologue : reprise après calcium et 2e choc",after:["rosc"],dia:[["L","« Docteur, M. K a fait un arrêt en FV au branchement. Calcium en flash, 2 chocs : il est reparti à 10 h 17. »"],["M","« Insuline dans du G30 % selon le protocole, et un aérosol de salbutamol. »"],["L","« Reçu : insuline et G30 % selon le protocole, aérosol de salbutamol. »"]]},
  {k:"prot",t:"Chercher le protocole hyperkaliémie du service",after:["rmed2"],dia:[["L","« {I2}, sors le protocole hyperkaliémie, s’il te plaît. »"],["I2","« Le voilà : insuline rapide dans du G30 %, selon les doses du protocole. »"]]},
  {k:"insg",t:"Consigne à {I2} (IDE) : « Insuline dans du G30 %, selon le protocole »",after:["prot"],dia:[["L","« {I2}, passe l’insuline dans le G30 %, selon le protocole. »"],["I2","« Reçu, insuline dans le G30 % selon le protocole. »"],["X","ser","{I2} agit"]]},
  {k:"aero",t:"Consigne à {I3} (IDE) : « Aérosol de salbutamol au masque »",after:["rmed2"],dia:[["L","« {I3}, aérosol de salbutamol au masque. »"],["I3","« Reçu, aérosol de salbutamol. »"]]},
  {k:"acc",t:"Consigne à {A2} (agent) : « Va accueillir le SAMU »",after:["rosc"],dia:[["L","« {A2}, va accueillir le SAMU et guide-le jusqu’ici. »"],["A2","« Reçu, j’accueille le SAMU. »"],["X","samu","{A2} agit"]]},
  {k:"racc",t:"{A2} annonce : « Le SAMU est là »",after:["acc"],dia:[["A2","« {A2} pour {P} : le SAMU est là. »"],["L","« Reçu, je leur transmets. »"]]},
  {k:"trans",t:"Transmettre au SAMU : heures, potassium, chocs, calcium, insuline, aérosol",after:["racc","insg","aero"],dia:[["L","« M. K, hémodialysé, a manqué sa séance de vendredi. Épuisé, potassium à 7,9. Arrêt en FV au branchement à 10 h 05. 2 chocs, calcium en flash à 10 h 14, reprise à 10 h 17. Insuline dans le G30 % et aérosol en cours. »"],["S","« Reçu. On l’emmène. »"]]},
  {k:"dep",t:"Départ avec le SAMU : ECG, ticket du gaz du sang et heures remis",after:["trans"],dia:[["L","« Voici l’ECG, le ticket du gaz du sang et la feuille des heures. »"],["X","samu","Le SAMU part avec M. K"],["S","« Merci à toute l’équipe. »"]]}],
 pieges:[
  {k:"insn",t:"Injecter l’insuline seule, sans glucose",y:"w",rep:"Jamais : l’insuline se donne avec le glucose (G30 %) selon le protocole, sinon hypoglycémie."},
  {k:"stsu",t:"Arrêter la surveillance : il est reparti",y:"w",rep:"Non : il peut refaire un arrêt. Scope, constantes et une personne près de lui jusqu’au départ."},
  {k:"zdos",t:"Remplir le dossier de soins",y:"o",rep:"Oui, maintenant : les heures et les traitements, pour la transmission."}]}
];
const G=x=>`<g stroke="#111" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="#fff">${x}</g>`;
const DES={
scope:["BIP… BIP…",G('<rect x="46" y="12" width="108" height="70" rx="7" fill="#dfe5ea"/><rect x="53" y="18" width="94" height="54" fill="#0b1c2b"/><path d="M57 34 h14 l4 -11 l5 19 l4 -8 h16 l4 -11 l5 19 l4 -8 h14" fill="none" stroke="#53e08a"/><path d="M57 52 q9 -12 16 0 t16 0 t16 0" fill="none" stroke="#5fd0ff"/><path d="M57 64 h40" stroke="#ffd84a"/>')],
ser:["HOP !",G('<g transform="rotate(-28 100 46)"><rect x="60" y="36" width="78" height="20" rx="4"/><rect x="64" y="40" width="46" height="12" fill="#ffd166" stroke="none"/><path d="M138 46 h34 M60 46 h-22 M38 34 v24 M80 36 v8 M95 36 v8 M110 36 v8"/></g>')],
zap:["ZAP !",G('<path d="M112 0 L70 50 H98 L86 92 L140 36 H108 L124 0Z" fill="#ffd21f"/>')],
tel:["DRIIING !",G('<rect x="80" y="12" width="40" height="72" rx="7" fill="#22384a"/><rect x="85" y="20" width="30" height="50" fill="#bfe6ff"/><text x="100" y="53" text-anchor="middle" font-size="22" font-weight="800" fill="#d2302a" stroke="none">15</text><path d="M66 30 q-10 18 0 36 M134 30 q10 18 0 36" fill="none"/>')],
cart:["VROUM !",G('<rect x="70" y="30" width="66" height="46" rx="4" fill="#d2302a"/><path d="M70 45 h66 M70 60 h66"/><rect x="76" y="14" width="30" height="16" rx="3" fill="#53c78f"/><rect x="138" y="8" width="8" height="68" fill="#c98a45"/><circle cx="80" cy="83" r="6" fill="#444"/><circle cx="126" cy="83" r="6" fill="#444"/><path d="M30 36 h28 M22 52 h36 M34 68 h24" fill="none"/>')],
mach:["C’EST PARTI !",G('<rect x="74" y="6" width="52" height="82" rx="5" fill="#cfd8e0"/><rect x="81" y="13" width="38" height="20" fill="#0b1c2b"/><circle cx="100" cy="55" r="14" fill="#8fa6b8"/><path d="M100 44 v22 M89 55 h22"/><path d="M74 66 Q44 60 30 84 M74 76 Q50 76 42 90" fill="none" stroke="#d2302a" stroke-width="4"/>')],
par:["CLAC !",G('<rect x="52" y="10" width="32" height="76" fill="#9fd3c7"/><rect x="84" y="10" width="32" height="76" fill="#c4e8df"/><rect x="116" y="10" width="32" height="76" fill="#9fd3c7"/>')],
dsa:["BIP !",G('<rect x="62" y="22" width="76" height="54" rx="8" fill="#53c78f"/><path d="M100 64 C78 50 82 32 92 34 Q98 35 100 41 Q102 35 108 34 C118 32 122 50 100 64Z" fill="#fff"/><path d="M103 36 l-8 12 h8 l-5 11" fill="none" stroke="#d2302a"/><path d="M138 50 Q160 40 168 80" fill="none"/>')],
bavu:["PSCHIT !",G('<ellipse cx="112" cy="44" rx="38" ry="22" fill="#ffd27a"/><path d="M74 36 L50 28 L34 66 L58 70 L78 54Z" fill="#bfe6ff"/><path d="M150 44 Q172 44 176 76" fill="none"/>')],
plan:["HOP !",G('<rect x="40" y="62" width="120" height="10" rx="4" fill="#c98a45"/><rect x="72" y="40" width="88" height="20" rx="9" fill="#8fbf9f"/><circle cx="58" cy="49" r="12" fill="#f0c9a5"/><path d="M20 67 h14 m-6 -6 l7 6 l-7 6" fill="none"/>')],
samu:["PIN-PON !",G('<rect x="46" y="28" width="72" height="46" rx="4"/><path d="M118 40 h22 l14 18 v16 h-36z"/><path d="M82 38 v22 M71 49 h22" stroke="#d2302a" stroke-width="5"/><circle cx="68" cy="77" r="8" fill="#444"/><circle cx="134" cy="77" r="8" fill="#444"/><circle cx="104" cy="22" r="6" fill="#4aa3ff"/>')]
};

/* ===== documents montrés dans les dialogues : ["DOC","ecg"] ou ["DOC","gds"] ===== */
function ecgHK(){/* tracé synthétique : bradycardie 50, P aplatie, QRS large, T ample et pointue */
 const beat=(x0,amp)=>{const p=[],g=(u,m,s,a)=>a*Math.exp(-((u-m)**2)/(2*s*s));for(let i=0;i<=115;i++){const u=i/115;const y=g(u,.1,.03,.05)-g(u,.27,.018,.12)+g(u,.31,.025,.85)-g(u,.36,.03,.35)+g(u,.62,.045,.95);p.push([x0+i,-y*amp])}return p};
 const lead=(y0,nom,amp)=>{let pts=[[0,0]];for(let b=0;b<5;b++)pts=pts.concat(beat(14+b*116,amp));pts.push([600,0]);
  return `<text x="4" y="${y0-26}" font-size="11" fill="#7a2d2d" font-family="sans-serif">${nom}</text><path d="M${pts.map(([x,y])=>x.toFixed(1)+" "+(y0+y).toFixed(1)).join(" L")}" fill="none" stroke="#111" stroke-width="1.6"/>`};
 let grid="";for(let x=0;x<=600;x+=10)grid+=`<path d="M${x} 0 V240" stroke="${x%50?"#f7caca":"#ec9a9a"}" stroke-width="${x%50?.5:1}"/>`;for(let y=0;y<=240;y+=10)grid+=`<path d="M0 ${y} H600" stroke="${y%50?"#f7caca":"#ec9a9a"}" stroke-width="${y%50?.5:1}"/>`;
 return `<div class="doc ecg"><b>ECG 12 dérivations · 10 h 02 · 25 mm/s · FC 50</b><svg viewBox="0 0 600 240" role="img" aria-label="ECG : ondes T amples et pointues, QRS élargis"><rect width="600" height="240" fill="#fff4f4"/>${grid}${lead(70,"DII",34)}${lead(150,"V2",46)}${lead(225,"V5",30)}</svg></div>`}
function ticketGDS(){const L=[["pH","7,24","7,35-7,45","↓"],["pCO₂","4,4 kPa","4,7-6,0","↓"],["HCO₃⁻","14 mmol/L","22-26","↓"],["Na⁺","134 mmol/L","135-145",""],["K⁺","7,9 mmol/L","3,5-5,0","↑↑"],["Ca²⁺ ionisé","1,02 mmol/L","1,12-1,32","↓"],["Glucose","6,4 mmol/L","3,9-7,8",""],["Hb","9,8 g/dL","12-16","↓"]];
 return `<div class="doc gds"><b>Analyseur de gaz du sang</b><span>Cartouche BG8 · sang veineux · 10 h 03</span><table>${L.map(([a,v,n,f])=>`<tr class="${f==="↑↑"?"crit":""}"><td>${a}</td><td>${v} ${f}</td><td>${n}</td></tr>`).join("")}</table><span>K⁺ : VALEUR CRITIQUE</span></div>`}
const DOCS={ecg:ecgHK,gds:ticketGDS};
const DOC_CSS=`.doc{justify-self:center;width:min(100%,560px);background:#fff;border:1px solid #cfdae3;border-radius:10px;padding:8px;opacity:0;transform:translateY(8px);animation:in .4s forwards}.doc b{display:block;font-size:13px;color:#7a2d2d;margin-bottom:4px}.doc svg{width:100%;height:auto;display:block}.doc.gds{width:min(100%,320px);font:13px/1.35 ui-monospace,monospace;background:#fdfdf8;border-style:dashed}.doc.gds b{color:#11202d;font:700 14px ui-monospace,monospace}.doc.gds span{display:block;color:#4f6070}.doc.gds table{width:100%;border-collapse:collapse;margin:6px 0}.doc.gds td{padding:2px 4px;border-bottom:1px dotted #cfdae3}.doc.gds td:last-child{color:#4f6070}.doc.gds tr.crit td{color:#b3201a;font-weight:700}.doc.gds span:last-child{color:#b3201a;font-weight:700}`;

/* remplace {P}, {I2}, {I3}, {A1}, {A2} par les prénoms */
function remplit(t,P,N){N=Object.assign({},NOMS_DEF,N||{});return String(t).replace(/\{(P|I2|I3|A1|A2)\}/g,(m,k)=>k==="P"?(P||"Leader"):N[k])}
