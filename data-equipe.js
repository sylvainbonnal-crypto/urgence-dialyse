/* Jeu d'équipe « Du fauteuil au 4e choc » — données partagées par jeu-equipe.html (écran) et jeu-equipe-tel.html (téléphones).
   Textes et dialogues repris des quiz (module 2). {P} = prénom du leader de l'équipe.
   Chaque phase : items (bonnes actions ; after = ce qui doit être fait avant) et pieges (w = à éviter, u = inutile maintenant, o = possible, sans pénalité).
   Répliques : [qui, texte]. Qui : L leader, I2 Léa, I3 Hugo, A1 Moana, A2 Tino, E l'équipe, M le médecin, S le SAMU, D le DSA, N narration ; ["X", dessin, légende]. */
const WHO={L:"{P}, leader",I2:"Léa, IDE",I3:"Hugo, IDE",A1:"Moana, agent",A2:"Tino, agent",E:"L’équipe",M:"Le médecin",S:"Le SAMU",D:"Le DSA"};
const EQUIPE="Votre équipe : Léa et Hugo (infirmiers), Moana et Tino (agents). Vous êtes l’infirmier leader.";
const PHASES=[
{id:"p1",titre:"Au fauteuil : il ne répond plus",court:"Fauteuil",
 situation:"Lundi matin. M. K arrive en fauteuil roulant pour sa séance. Il a manqué sa séance de vendredi. Au moment de l’installer, vous le trouvez avachi, la tête penchée. "+EQUIPE,
 vit:{r:"Sinusal lent",fc:52,spo2:"—",pa:"—",fr:14,etat:"Inconscient, respire"},
 items:[
  {k:"bn",t:"Bilan neuro : il répond ? (je l’appelle, je lui demande de serrer ma main)",after:[],dia:[["L","« Monsieur K ! Vous m’entendez ? Serrez-moi la main ! »"],["N","Il ne répond pas."]]},
  {k:"aid",t:"Appeler à l’aide (les équipiers), sans quitter le patient",after:[],dia:[["L","« Équipiers, j’ai besoin d’aide ! »"],["E","« On arrive ! »"]]},
  {k:"br",t:"Bilan respi : il respire ? (regarder, écouter, sentir : 10 secondes)",after:["bn"],dia:[["L","« Je regarde, j’écoute, je sens… »"],["N","Il respire : 14 par minute."]]},
  {k:"eqp",t:"Les équipiers arrivent et s’annoncent : « On est là, que veux-tu ? »",after:["aid"],dia:[["I2","« Léa et Hugo pour {P} : on est là. Que veux-tu ? »"],["A1","« Moana et Tino pour {P} : on est là aussi. »"],["L","« Reçu. »"]]},
  {k:"sec",t:"Sécuriser le patient",after:["bn"],dia:[["L","« Je sécurise : il ne peut plus glisser du fauteuil. »"]]},
  {k:"lead",t:"J’annonce : « Je prends le lead »",after:["br","eqp"],dia:[["L","« Je prends le lead. Il est inconscient, il respire. »"],["E","« Reçu, on t’écoute. »"]]},
  {k:"ochar",t:"Consigne à Moana (agent) : « Va chercher le chariot, l’O₂ et le scope »",after:["lead"],dia:[["L","« Moana, va chercher le chariot, l’O₂ et le scope. »"],["A1","« Reçu, chariot, O₂ et scope. »"],["X","cart","Moana agit"]]},
  {k:"omed",t:"Consigne à Hugo (IDE) : « Appelle le médecin »",after:["lead"],dia:[["L","« Hugo, appelle le médecin et dis-moi quand tu l’as. »"],["I3","« Reçu, j’appelle le médecin. »"],["X","tel","Hugo agit"]]}],
 pieges:[
  {k:"mas",t:"Commencer le massage cardiaque tout de suite",y:"w",rep:"Stop ! La respiration est là, on ne masse pas."},
  {k:"keep",t:"Le laisser assis dans le fauteuil roulant en attendant le médecin",y:"w",rep:"Avachi, sa tête tombe en avant et peut gêner la respiration : il faut l’allonger."},
  {k:"eat",t:"Lui donner à boire ou du sucre par la bouche",y:"w",rep:"Jamais par la bouche chez un patient inconscient : risque de fausse route."},
  {k:"solg",t:"Le glisser au sol, en équipe, au signal",y:"w",rep:"Il respire : on a le temps d’un transfert organisé sur le lit, avec la planche."},
  {k:"ztmp",t:"Consigne : « Prends la température »",y:"u",rep:"Pas maintenant, ce n’est pas la priorité."},
  {k:"zfam",t:"Appeler la famille",y:"u",rep:"Plus tard. Là, on a besoin de tout le monde."}]},
{id:"p2",titre:"L’installer au lit et le surveiller",court:"Au lit",
 situation:"Le chariot arrive. M. K est toujours inconscient, il respire. Il faut l’installer sur le lit et le surveiller. Il a manqué sa séance de vendredi. Hugo cherche le médecin au téléphone.",
 vit:{r:"Sinusal lent",fc:52,spo2:"91 %",pa:"100/60",fr:14,etat:"Inconscient, respire"},
 items:[
  {k:"agt",t:"Moana annonce : « Le chariot est là, que veux-tu ? »",after:[],dia:[["X","cart","Moana revient"],["A1","« Moana pour {P} : le chariot est là. Que veux-tu ? »"]]},
  {k:"plb",t:"Transférer sur le lit avec la planche de brancardage, en équipe, au signal",after:[],dia:[["L","« On le transfère sur le lit. Équipiers, êtes-vous prêts ? »"],["E","« Léa prête ! Hugo prêt ! Moana prête ! Tino prêt ! »"],["L","« Prêts pour lever… Levez ! »"]]},
  {k:"pls",t:"Se poser la question de la PLS (vomit ? encombré ? voies aériennes libres ?) et la faire si besoin",after:["plb"],dia:[["L","« Il ronfle et il est encombré : je le mets en PLS. »"]]},
  {k:"o2",t:"O₂ selon l’objectif de saturation, scope, glycémie, surveiller la respiration",after:["plb","agt"],dia:[["L","« Oxygène selon l’objectif de saturation, scope, glycémie. Je surveille la respiration. »"],["X","scope","Moana branche le scope"]]},
  {k:"ecg",t:"Faire un ECG 12 dérivations",after:["o2"],dia:[["L","« Je fais un ECG 12 dérivations. »"],["DOC","ecg"],["N","Bradycardie à 52, ondes T amples et pointues, QRS élargis : on pense à une hyperkaliémie."]]},
  {k:"bc",t:"Bilan cardio : pouls, PA, couleur, sueurs",after:["o2"],dia:[["L","« Pouls, tension, couleur… »"],["N","Pouls 52, PA 100/60, il est gris et en sueur. HGT 1,10 g/L."]]},
  {k:"rmed",t:"Hugo annonce : « Le médecin est en ligne »",after:[],dia:[["X","tel","Hugo a joint le médecin"],["I3","« Hugo pour {P} : le médecin est en ligne. »"],["L","« Reçu, je le prends. »"]]},
  {k:"saed",t:"Transmettre le bilan au médecin (SAED)",after:["rmed","bc","ecg"],dia:[["L","« Docteur, M. K est inconscient, il respire. Pouls 52, PA 100/60. Il a manqué sa séance de vendredi. ECG : T pointues et QRS larges. »"],["M","« Il faut penser à une hyperkaliémie. Faites un i-STAT et branchez-le tout de suite, j’arrive. »"],["L","« Reçu : i-STAT et branchement. »"]]},
  {k:"brch",t:"Consigne à Léa (IDE) : « Branche-le en urgence »",after:["saed"],dia:[["L","« Léa, branche M. K en urgence. »"],["I2","« Reçu, je le branche. »"],["X","mach","Léa ponctionne et lance la séance"],["I2","« Léa pour {P} : il est branché. »"]]},
  {k:"ist",t:"Consigne à Hugo (IDE) : « Fais un i-STAT au branchement »",after:["saed"],dia:[["L","« Hugo, fais un i-STAT au branchement : je veux la kaliémie. »"],["I3","« Reçu, i-STAT au branchement. »"],["N","Hugo lance l’analyse : résultat dans 2 minutes."]]}],
 pieges:[
  {k:"zbav",t:"Consigne : « Ventile au BAVU »",y:"w",rep:"Non : la respiration est là, on ne ballonne pas."},
  {k:"mas2",t:"Commencer le massage cardiaque",y:"w",rep:"Stop ! Il respire : on ne masse pas."},
  {k:"zdsa",t:"Consigne : « Pose le DSA »",y:"u",rep:"Le cœur bat : je le garde à côté, au cas où."},
  {k:"zpes",t:"Peser le patient avant de le brancher",y:"u",rep:"Pas maintenant, on ne le déplace pas : le poids attendra."},
  {k:"zca0",t:"Injecter du calcium sans attendre le médecin ni la kaliémie",y:"w",rep:"Non : on transmet au médecin, on fait l’i-STAT, puis on suit la prescription."},
  {k:"zta2",t:"Consigne : « Reprends la tension »",y:"o",rep:"D’accord, je la reprends."},
  {k:"zdos",t:"Remplir le dossier de soins",y:"u",rep:"Je note juste les heures. Le dossier, après."}]},
{id:"p3",titre:"Il ne respire plus : arrêt cardiaque",court:"ACR",
 situation:"M. K est en PLS, sous O₂, au lit, branché : la séance tourne. Soudain, vous ne voyez plus sa poitrine se soulever. L’alarme du scope sonne.",
 vit:{r:"Fibrillation ventriculaire",fc:0,spo2:"—",pa:"—",fr:0,etat:"Arrêt cardiaque",fv:1},
 items:[
  {k:"bnr",t:"Vérifier conscience et respiration (10 secondes maximum)",after:[],dia:[["L","« Monsieur K ! … »"],["N","Il ne répond pas. Il ne respire plus : quelques gasps."]]},
  {k:"lead",t:"J’annonce : « Arrêt cardiaque ! Je prends le lead »",after:["bnr"],dia:[["L","« Arrêt cardiaque ! Je prends le lead. »"],["E","« Reçu, on t’écoute. »"]]},
  {k:"dos",t:"Le remettre sur le dos, en équipe, au signal : on ne masse pas en PLS",after:["lead"],dia:[["L","« Il est en PLS : on le remet sur le dos pour masser. Équipiers, êtes-vous prêts ? »"],["E","« Prêts ! »"],["L","« Prêts pour tourner… Tournez ! »"]]},
  {k:"sec",t:"Sécuriser : lit à plat, matelas en mode CPR, lignes protégées",after:["lead"],dia:[["L","« Je sécurise : lit à plat, matelas en mode CPR, lignes protégées. »"]]},
  {k:"mas",t:"Commencer le massage cardiaque tout de suite",after:["dos"],dia:[["L","« Je masse. Relais dans 2 minutes ! »"],["E","« Reçu, relais dans 2 minutes. »"]]},
  {k:"ores",t:"Consigne à Léa (IDE) : « Lance la restitution »",after:["mas"],dia:[["L","« Léa, lance la restitution et dis-moi quand c’est fini. »"],["I2","« Reçu, je lance la restitution et je te préviens. »"],["X","mach","Léa agit"]]},
  {k:"oagt",t:"Consigne à Moana (agent) : « Apporte le DSA et le plan dur »",after:["mas"],dia:[["L","« Moana, apporte le DSA et le plan dur. »"],["A1","« Reçu, le DSA et le plan dur. »"],["X","cart","Moana agit"]]},
  {k:"o15",t:"Consigne à Hugo (IDE) : « Appelle le SAMU (15) »",after:["mas"],dia:[["L","« Hugo, appelle le 15 : arrêt cardiaque. Dis-moi quand c’est fait. »"],["I3","« Reçu, j’appelle le 15 pour un arrêt cardiaque. »"],["X","tel","Hugo agit"]]},
  {k:"oag2",t:"Consigne à Tino (agent) : « Tire le paravent et rassure les autres patients »",after:["mas"],dia:[["L","« Tino, tire le paravent et rassure les autres patients. »"],["A2","« Reçu, paravent, puis je rassure les patients. »"],["X","par","Tino agit"]]}],
 pieges:[
  {k:"pouls1",t:"Chercher le pouls pendant 1 minute avant de décider",y:"w",rep:"Non : il ne respire pas, c’est un arrêt cardiaque. On masse, on ne cherche pas le pouls."},
  {k:"solg",t:"Le glisser au sol pour masser",y:"w",rep:"Au lit : lit à plat, matelas en mode CPR, plan dur. Pas besoin de descendre au sol."},
  {k:"zpls",t:"Le laisser en PLS",y:"w",rep:"Non : pas de respiration, donc on le remet sur le dos et on masse."},
  {k:"zo2",t:"Consigne : « Mets-lui un masque à O₂ »",y:"u",rep:"Sans respiration, le masque ne sert à rien. Il faut le BAVU."},
  {k:"zta",t:"Consigne : « Prends la tension »",y:"u",rep:"Pas de circulation, pas de tension. On continue le massage."},
  {k:"deb",t:"Débrancher le patient tout de suite, sans restituer",y:"w",rep:"Non : on lance la restitution pendant le massage, le sang du circuit revient au patient. Si elle est impossible : pompe arrêtée, lignes clampées."},
  {k:"zecg",t:"Consigne : « Pose un ECG 12 dérivations »",y:"u",rep:"Impossible pendant le massage. Le DSA analysera le rythme."}]},
{id:"p4",titre:"DSA, plan dur et ventilation",court:"DSA",
 situation:"Vous massez. Moana revient avec le DSA et le plan dur. Léa restitue. Hugo est au téléphone avec le 15.",
 vit:{r:"Fibrillation ventriculaire",fc:0,spo2:"—",pa:"—",fr:0,etat:"Arrêt cardiaque",fv:1},
 items:[
  {k:"agt",t:"Moana annonce : « Le DSA et le plan dur sont là, que veux-tu ? »",after:[],dia:[["X","cart","Moana revient"],["A1","« Moana pour {P} : le DSA et le plan dur sont là. Que veux-tu ? »"]]},
  {k:"dsa",t:"Consigne à Moana (agent) : « Pose le DSA »",after:["agt"],dia:[["L","« Moana, pose le DSA. »"],["A1","« Reçu, je pose le DSA. »"]]},
  {k:"gli",t:"Glisser le plan dur en bloc, au signal, et reprendre aussitôt le massage (pause < 10 s)",after:["agt"],dia:[["L","« On glisse le plan dur. Équipiers, êtes-vous prêts ? »"],["E","« Prêts ! »"],["L","« Prêts pour tourner… Tournez ! »"],["X","plan","Le plan dur glisse"],["L","« Plan dur en place, je masse ! »"]]},
  {k:"rpar",t:"Tino annonce : « Paravent mis, je vais voir les autres patients, rappelle-moi »",after:[],dia:[["X","par","Le paravent est mis"],["A2","« Tino pour {P} : paravent mis. Je vais voir les autres patients, rappelle-moi. »"],["L","« Reçu. »"]]},
  {k:"rdsa",t:"Moana annonce : « Électrodes posées, je l’allume ». Le DSA : « Analyse en cours »",after:["dsa"],dia:[["A1","« Moana pour {P} : électrodes posées, je l’allume. »"],["D","« Analyse en cours. Ne touchez pas la victime. »"]]},
  {k:"aan",t:"Annoncer : « Analyse en cours, on s’écarte ! Qui peut me relayer ? »",after:["rdsa"],dia:[["L","« Analyse en cours, on s’écarte ! Qui peut me relayer ? »"],["I2","« Léa, prête pour le relais ! »"]]},
  {k:"ecart",t:"Annoncer : « Écartez-vous, je vais choquer »",after:["aan"],dia:[["D","« Choc recommandé. »"],["L","« Écartez-vous, je vais choquer ! »"],["E","« Écartés ! »"]]},
  {k:"choc",t:"Appuyer sur le bouton CHOC",after:["ecart"],dia:[["L","« Je choque ! »"],["X","zap","J’appuie"],["D","« Choc délivré. Reprenez la réanimation. »"],["I2","« Je masse ! 1, 2, 3… »"]]},
  {k:"rfin",t:"Léa annonce : « Restitution terminée, que veux-tu ? »",after:[],dia:[["X","mach","Léa a terminé"],["I2","« Léa pour {P} : restitution terminée. Que veux-tu ? »"]]},
  {k:"lib",t:"Consigne à Léa (IDE) : « Débranche et libère la machine »",after:["rfin"],dia:[["L","« Léa, débranche et libère la machine. »"],["I2","« Reçu, je débranche et je libère la machine. »"],["X","mach","Léa agit"]]},
  {k:"rsam",t:"Hugo annonce : « SAMU joint. Adrénaline 1 mg si 3 chocs inefficaces »",after:[],dia:[["X","tel","Hugo a raccroché"],["I3","« Hugo pour {P} : SAMU joint, ils arrivent. »"],["I3","« Consigne : adrénaline 1 mg si 3 chocs inefficaces. »"],["L","« Reçu, 1 mg si 3 chocs inefficaces. »"]]},
  {k:"adr",t:"Consigne à Hugo (IDE) : « Prépare 1 mg d’adrénaline »",after:["rsam"],dia:[["L","« Hugo, prépare 1 mg d’adrénaline. »"],["I3","« Reçu, je prépare 1 mg d’adrénaline. »"],["X","ser","Hugo agit"]]},
  {k:"radr",t:"Hugo annonce : « Seringue d’adrénaline prête »",after:["adr"],dia:[["X","ser","La seringue est prête"],["I3","« Hugo pour {P} : seringue d’adrénaline prête. Je suis disponible. »"],["L","« Reçu. On attend 3 chocs inefficaces. »"]]},
  {k:"bavu",t:"Consigne à Moana et vous : « Prépare le BAVU, O₂ à 15 L/min »",after:["dsa"],dia:[["L","« Moana, prépare le BAVU, oxygène à 15 litres. Tu presses, je tiens le masque. »"],["A1","« Reçu, je prépare le BAVU. »"],["X","bavu","Moana agit"]]},
  {k:"ins",t:"Annoncer : « On se prépare pour l’insufflation »",after:["bavu","gli","choc","lib"],dia:[["I2","« On se prépare pour l’insufflation : 25, 26, 27, 28, 29, 30. »"],["X","bavu","Insufflations"],["L","« Insufflation : 1… 2. »"],["I2","« Reprise du massage : 1, 2, 3… »"]]}],
 pieges:[
  {k:"arr",t:"Arrêter le massage le temps de glisser le plan dur et de poser le DSA",y:"w",rep:"Non : le massage ne s’arrête que pour l’analyse et le choc. Le plan dur se glisse en moins de 10 secondes."},
  {k:"inj0",t:"Consigne : « Injecte l’adrénaline tout de suite »",y:"w",rep:"Pas encore : consigne du SAMU, 1 mg si 3 chocs sont inefficaces."},
  {k:"zgly",t:"Consigne : « Fais une glycémie »",y:"u",rep:"Plus tard : d’abord le massage et le choc."},
  {k:"zfam",t:"Appeler la famille",y:"u",rep:"Plus tard. Là, on a besoin de tout le monde."},
  {k:"ecs",t:"Annoncer seulement : « Écartez-vous, analyse ! »",y:"o",rep:"C’est juste, mais pensez à préparer le relais pendant l’analyse : « Qui peut me relayer ? »"}]},
{id:"p5",titre:"2e et 3e chocs, adrénaline",court:"Chocs 2-3",
 situation:"Léa masse, Moana et vous ventilez. Deux minutes ont passé : le DSA va relancer une analyse.",
 vit:{r:"Fibrillation ventriculaire",fc:0,spo2:"—",pa:"—",fr:0,etat:"Arrêt cardiaque",fv:1},
 items:[
  {k:"drel",t:"Consigne à Hugo (IDE) : « Relais au prochain choc »",after:[],dia:[["L","« Hugo, relais au prochain choc. »"],["I3","« Reçu, je me prépare. »"]]},
  {k:"rrel",t:"Hugo annonce : « Prêt pour le relais »",after:["drel"],dia:[["I3","« Hugo pour {P} : prêt pour le relais. »"],["L","« Reçu. »"]]},
  {k:"dsa2",t:"2e analyse du DSA : « Analyse en cours »",after:[],dia:[["D","« Analyse en cours. Ne touchez pas la victime. »"]]},
  {k:"aan2",t:"2e analyse : « On s’écarte ! Qui peut prendre le relais ? »",after:["dsa2"],dia:[["L","« On s’écarte ! Hugo, tu prends le relais après le choc. »"],["I3","« Reçu ! »"]]},
  {k:"ecart2",t:"2e choc : annoncer « Écartez-vous, je vais choquer »",after:["aan2"],dia:[["L","« Écartez-vous, je vais choquer ! »"],["E","« Écartés ! »"]]},
  {k:"choc2",t:"2e choc : appuyer sur le bouton CHOC",after:["ecart2"],dia:[["L","« Je choque ! »"],["X","zap","J’appuie"],["D","« Choc délivré. Reprenez la réanimation. »"]]},
  {k:"relm",t:"Relais au massage, tout de suite après le choc",after:["choc2","rrel"],dia:[["L","« Relais dans 3, 2, 1… relais ! »"],["I3","« Je masse ! 1, 2, 3… »"]]},
  {k:"rist",t:"Hugo annonce le résultat de l’analyseur de gaz du sang",after:[],dia:[["I3","« Hugo pour {P} : le ticket de l’analyseur est sorti. »"],["DOC","gds"],["I3","« Potassium à 7,9 ! Et une acidose. »"],["L","« Reçu : hyperkaliémie. Je le dirai au SAMU. »"]]},
  {k:"acc",t:"Consigne à Tino (agent) : « Va accueillir le SAMU »",after:[],dia:[["L","« Tino, le SAMU arrive. Va l’accueillir. »"],["A2","« Reçu, j’accueille le SAMU et je le guide. »"],["X","samu","Tino agit"]]},
  {k:"ins2",t:"Nouveau cycle : 30 compressions, 2 insufflations",after:["relm"],dia:[["I3","« On se prépare pour l’insufflation : 25, 26, 27, 28, 29, 30. »"],["X","bavu","Insufflations"],["I3","« Reprise du massage : 1, 2, 3… »"]]},
  {k:"dsa3",t:"3e analyse du DSA : « Analyse en cours »",after:["ins2"],dia:[["D","« Analyse en cours. Ne touchez pas la victime. »"]]},
  {k:"ecart3",t:"3e choc : annoncer « Écartez-vous, je vais choquer »",after:["dsa3"],dia:[["L","« Écartez-vous, je vais choquer ! »"],["E","« Écartés ! »"]]},
  {k:"choc3",t:"3e choc : appuyer sur le bouton CHOC",after:["ecart3"],dia:[["L","« Je choque ! »"],["X","zap","J’appuie"],["D","« Choc délivré. Reprenez la réanimation. »"],["I2","« {P}, toujours aucun signe de vie. »"]]},
  {k:"inj",t:"Consigne à Léa (IDE) : « Choc inefficace, injecte 1 mg d’adrénaline »",after:["choc3"],dia:[["L","« Choc inefficace. Léa, injecte 1 mg d’adrénaline. »"],["I2","« Reçu, j’injecte 1 mg d’adrénaline. »"],["X","ser","Léa agit"],["I2","« {P}, adrénaline 1 mg faite à 10 h 12. »"],["L","« Reçu, je note l’heure. »"]]}],
 pieges:[
  {k:"inj2",t:"Consigne : « Injecte l’adrénaline maintenant » (après le 2e choc)",y:"w",rep:"Trop tôt : la consigne du SAMU, c’est 1 mg si 3 chocs sont inefficaces."},
  {k:"stp",t:"Arrêter le massage en attendant le SAMU",y:"w",rep:"Non, on continue ! Sans massage, le cerveau ne reçoit plus de sang."},
  {k:"z15",t:"Consigne : « Rappelle le 15, qu’est-ce qu’ils font ? »",y:"u",rep:"Ils sont déjà en route. Je reste avec toi."},
  {k:"zca1",t:"Consigne : « Refais un i-STAT pour vérifier »",y:"u",rep:"Pas maintenant : le résultat est là, on agit. On contrôlera après."},
  {k:"zqual",t:"Corriger le massage : « 5 à 6 cm, relâche bien »",y:"o",rep:"Bien vu : la qualité du massage se surveille en continu."}]},
{id:"p6",titre:"Le point du leader, puis le SAMU",court:"Le point",
 situation:"Hugo masse, Léa et Moana ventilent. Vous avez les mains libres. Le SAMU n’est pas encore là.",
 vit:{r:"Fibrillation ventriculaire",fc:0,spo2:"—",pa:"—",fr:0,etat:"Arrêt cardiaque",fv:1},
 items:[
  {k:"pt",t:"Faire le point : « Où en sommes-nous ? »",after:[],dia:[["L","« On fait le point. Combien de chocs ? »"],["A1","« 3 chocs délivrés. »"],["L","« L’adrénaline ? »"],["I2","« 1 mg à 10 h 12. »"],["L","« Et l’i-STAT ? »"],["I3","« Potassium à 7,9. »"],["L","« Prochaine analyse dans 2 minutes : je prendrai le relais du massage. »"],["E","« Reçu. »"]]},
  {k:"racc",t:"Tino annonce : « Le SAMU est là »",after:["pt"],dia:[["X","samu","Le SAMU arrive"],["A2","« Tino pour {P} : le SAMU est là. »"],["L","« Reçu, je leur transmets. »"]]},
  {k:"trans",t:"Transmettre au SAMU : heure de l’arrêt, chocs, adrénaline, potassium (SAED)",after:["racc"],dia:[["L","« M. K, hémodialysé, a manqué sa séance de vendredi. Inconscient au fauteuil, il respirait. Branché en urgence. Arrêt au lit à 10 h 05, en FV : 3 chocs, adrénaline 1 mg à 10 h 12, massage continu. i-STAT : potassium à 7,9. »"],["S","« Hyperkaliémie : gluconate de calcium 10 % en flash, tout de suite. On continue la réanimation. »"],["L","« Reçu : gluconate de calcium en flash. »"]]},
  {k:"ca",t:"Consigne à Léa (IDE) : « Injecte le gluconate de calcium en flash »",after:["trans"],dia:[["L","« Léa, injecte le gluconate de calcium en flash. »"],["I2","« Reçu, j’injecte le gluconate de calcium en flash. »"],["X","ser","Léa agit"],["I2","« {P}, calcium fait à 10 h 16. »"],["L","« Reçu, je note l’heure. »"]]}],
 pieges:[
  {k:"stp",t:"Arrêter le massage : le SAMU arrive",y:"w",rep:"Non, on continue ! Le massage ne s’arrête pas à l’arrivée du SAMU."},
  {k:"adr2",t:"Consigne : « Refais 1 mg d’adrénaline tout de suite »",y:"w",rep:"Non : l’adrénaline vient d’être faite à 10 h 12. La cause ici, c’est le potassium : c’est le calcium qu’il faut."},
  {k:"zdos",t:"Remplir le dossier de soins",y:"u",rep:"Je note juste les heures. Le dossier, après."},
  {k:"zta",t:"Consigne : « Prends la tension »",y:"u",rep:"Pas de circulation, pas de tension. On continue le massage."}]},
{id:"p7",titre:"4e choc : il repart",court:"4e choc",
 situation:"Le SAMU est avec vous. Le calcium est passé. Deux minutes ont passé : le DSA relance une analyse.",
 vit:{r:"Fibrillation ventriculaire",fc:0,spo2:"—",pa:"—",fr:0,etat:"Arrêt cardiaque",fv:1},
 items:[
  {k:"dsa4",t:"4e analyse du DSA : « Analyse en cours »",after:[],dia:[["D","« Analyse en cours. Ne touchez pas la victime. »"]]},
  {k:"aan4",t:"4e analyse : « On s’écarte ! Je prends le relais après le choc »",after:["dsa4"],dia:[["L","« On s’écarte ! Je prends le relais après le choc. »"],["E","« Reçu ! »"]]},
  {k:"ecart4",t:"4e choc : annoncer « Écartez-vous, je vais choquer »",after:["aan4"],dia:[["L","« Écartez-vous, je vais choquer ! »"],["E","« Écartés ! »"]]},
  {k:"choc4",t:"4e choc : appuyer sur le bouton CHOC",after:["ecart4"],dia:[["L","« Je choque ! »"],["X","zap","J’appuie"],["D","« Choc délivré. Reprenez la réanimation. »"]]},
  {k:"rep4",t:"Reprendre le massage aussitôt après le choc",after:["choc4"],dia:[["L","« Je masse ! 1, 2, 3… »"],["N","Après quelques compressions, M. K tousse et bouge un bras."]]},
  {k:"rosc",t:"Il bouge, il tousse : arrêter le massage, vérifier respiration et pouls",after:["rep4"],dia:[["L","« Stop ! Il bouge. Je vérifie : il respire, il a un pouls. »"],["N","Il respire. Pouls à 90. Il est reparti."],["S","« Le calcium a protégé son cœur du potassium : ce choc a marché. Bravo. On prend le relais. »"]]},
  {k:"surv",t:"O₂, scope, surveillance rapprochée ; transmettre au SAMU l’heure de la reprise",after:["rosc"],dia:[["L","« Reprise à 10 h 19. Oxygène, scope, je reprends la tension. »"],["S","« Reçu. Il faudra baisser le potassium : on organise la suite avec le néphrologue. »"]]}],
 pieges:[
  {k:"pouls4",t:"Après le choc, arrêter le massage pour chercher le pouls",y:"w",rep:"Non : après le choc, on reprend le massage tout de suite. C’est le patient qui montre qu’il repart : il bouge, tousse, respire."},
  {k:"stp",t:"Arrêter le massage : le SAMU est là",y:"w",rep:"Non : l’arrivée du SAMU n’arrête pas le massage."},
  {k:"zta2",t:"Consigne : « Reprends la tension »",y:"u",rep:"Pas tant qu’il est en arrêt. Après la reprise, oui."}]}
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
function ecgHK(){/* tracé synthétique : bradycardie 52, P aplatie, QRS large, T ample et pointue */
 const beat=(x0,amp)=>{const p=[],g=(u,m,s,a)=>a*Math.exp(-((u-m)**2)/(2*s*s));for(let i=0;i<=115;i++){const u=i/115;const y=g(u,.1,.03,.05)-g(u,.27,.018,.12)+g(u,.31,.025,.85)-g(u,.36,.03,.35)+g(u,.62,.045,.95);p.push([x0+i,-y*amp])}return p};
 const lead=(y0,nom,amp)=>{let pts=[[0,0]];for(let b=0;b<5;b++)pts=pts.concat(beat(14+b*116,amp));pts.push([600,0]);
  return `<text x="4" y="${y0-26}" font-size="11" fill="#7a2d2d" font-family="sans-serif">${nom}</text><path d="M${pts.map(([x,y])=>x.toFixed(1)+" "+(y0+y).toFixed(1)).join(" L")}" fill="none" stroke="#111" stroke-width="1.6"/>`};
 let grid="";for(let x=0;x<=600;x+=10)grid+=`<path d="M${x} 0 V240" stroke="${x%50?"#f7caca":"#ec9a9a"}" stroke-width="${x%50?.5:1}"/>`;for(let y=0;y<=240;y+=10)grid+=`<path d="M0 ${y} H600" stroke="${y%50?"#f7caca":"#ec9a9a"}" stroke-width="${y%50?.5:1}"/>`;
 return `<div class="doc ecg"><b>ECG 12 dérivations · 10 h 01 · 25 mm/s · FC 52</b><svg viewBox="0 0 600 240" role="img" aria-label="ECG : ondes T amples et pointues, QRS élargis"><rect width="600" height="240" fill="#fff4f4"/>${grid}${lead(70,"DII",34)}${lead(150,"V2",46)}${lead(225,"V5",30)}</svg></div>`}
function ticketGDS(){const L=[["pH","7,24","7,35-7,45","↓"],["pCO₂","4,4 kPa","4,7-6,0","↓"],["HCO₃⁻","14 mmol/L","22-26","↓"],["Na⁺","134 mmol/L","135-145",""],["K⁺","7,9 mmol/L","3,5-5,0","↑↑"],["Ca²⁺ ionisé","1,02 mmol/L","1,12-1,32","↓"],["Glucose","6,4 mmol/L","3,9-7,8",""],["Hb","9,8 g/dL","12-16","↓"]];
 return `<div class="doc gds"><b>Analyseur de gaz du sang</b><span>Cartouche BG8 · sang veineux · 10 h 09</span><table>${L.map(([a,v,n,f])=>`<tr class="${f==="↑↑"?"crit":""}"><td>${a}</td><td>${v} ${f}</td><td>${n}</td></tr>`).join("")}</table><span>K⁺ : VALEUR CRITIQUE</span></div>`}
const DOCS={ecg:ecgHK,gds:ticketGDS};
const DOC_CSS=`.doc{justify-self:center;width:min(100%,560px);background:#fff;border:1px solid #cfdae3;border-radius:10px;padding:8px;opacity:0;transform:translateY(8px);animation:in .4s forwards}.doc b{display:block;font-size:13px;color:#7a2d2d;margin-bottom:4px}.doc svg{width:100%;height:auto;display:block}.doc.gds{width:min(100%,320px);font:13px/1.35 ui-monospace,monospace;background:#fdfdf8;border-style:dashed}.doc.gds b{color:#11202d;font:700 14px ui-monospace,monospace}.doc.gds span{display:block;color:#4f6070}.doc.gds table{width:100%;border-collapse:collapse;margin:6px 0}.doc.gds td{padding:2px 4px;border-bottom:1px dotted #cfdae3}.doc.gds td:last-child{color:#4f6070}.doc.gds tr.crit td{color:#b3201a;font-weight:700}.doc.gds span:last-child{color:#b3201a;font-weight:700}`;
