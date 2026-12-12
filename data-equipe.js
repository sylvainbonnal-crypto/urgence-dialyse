/* Jeu d'équipe « Du fauteuil au choc » — données ET moteur, partagés par jeu-equipe.html (écran), jeu-equipe-tel.html (téléphones) et le test.
   Version du 13/12/2026 (demandes de Sylvain) :
   - 7 niveaux ; le titre d'un niveau n'est dévoilé qu'une fois réussi ; « Niveau suivant ▶ ».
   - Une carte n'apparaît que si ce qu'il faut est là (need) : ex. « Écartez-vous » seulement quand le DSA est posé et analyse.
     after = bon ordre : si ce n'est pas fait, le jeu dit « D'abord : … » sans enlever de points (sauf afterPen : choquer sans écarter).
   - Les annonces des équipiers ne sont pas des cartes : ce sont des retours (ret) qui arrivent tout seuls après n actions.
   - 8 cartes au maximum (bonnes actions visibles + pièges pour compléter).
   - ECG et ticket i-STAT : l'équipe touche la valeur qui pose problème, puis l'explication s'affiche (sans pénalité si elle se trompe).
   - Médicaments (insuline, aérosol, calcium) : 4 choix ; aide TAZAR ; ⭐ + 5 % si c'est juste du premier coup sans l'aide.
   - Score en % : 100 − 10 (à éviter) − 3 (inutile) ; « possible » = 0 ; massage trop tard = − 10.
   - Protocole TAZAR (livret ATIR, page Hyperkaliémie) : Apidra 20 UI dans 500 mL de G5 % IVL sur 30 min ; salbutamol 20 mg (4 amp.) en aérosol sur 20 min ;
     calcium 1 g/10 mL IVL sur 10 min. Le néphrologue NE prescrit PAS le calcium avant l'arrêt (choix de Sylvain) : on en parle au débriefing.
   Textes : {P} leader ; {I2} {I3} infirmiers ; {A1} {A2} agents ; {e:I2} = « e » si le prénom est féminin.
   Répliques : [qui, texte] ; qui = L, I2, I3, A1, A2, E (l'équipe), M (néphrologue), S (SAMU), D (DSA), N (narration) ; ["X", dessin, légende] ; ["DOC","ecg"|"gds"]. */
const NOMS_DEF={I2:"Léa",I3:"Hugo",A1:"Moana",A2:"Tino"};
const WHO={L:"{P}, leader",I2:"{I2}, IDE",I3:"{I3}, IDE",A1:"{A1}, agent",A2:"{A2}, agent",E:"L’équipe",M:"Le néphrologue",S:"Le SAMU",D:"Le DSA"};
const V_MES={src:"Scope",r:"Sinusal lent",fc:50,spo2:"98 %",pa:"124/54",fr:15};
const V_REL=Object.assign({},V_MES,{src:"Dernière prise · 10 h 01"});
const V_ARRET={src:"Scope",r:"Fibrillation ventriculaire",fc:"—",spo2:"—",pa:"—",fr:0,fv:1};
const V_REP={src:"Scope",r:"Sinusal",fc:90,spo2:"94 %",pa:"108/66",fr:16};
const V_ORG={src:"Scope",r:"Tracé organisé sous les artefacts du massage ?",fc:"?",spo2:"—",pa:"—",fr:0};

/* ===== médicaments : 4 choix, un seul juste ===== */
const MEDS={
 ins:{q:"Quelle prescription donnez-vous à {I3} pour l’insuline ?",o:[
  {t:"Apidra 20 UI dans 500 mL de NaCl 0,9 %, en IV lente sur 30 min",x:"Sans glucose, l’insuline fait chuter la glycémie : hypoglycémie grave. TAZAR : dans 500 mL de G5 %."},
  {t:"Lantus 20 UI dans 500 mL de G5 %, en IV lente sur 30 min",x:"La Lantus est une insuline lente : elle ne fait pas entrer le potassium dans les cellules en urgence. TAZAR : Apidra, insuline rapide."},
  {t:"Apidra 20 UI dans 500 mL de G5 %, en IV lente sur 30 min",ok:1},
  {t:"Apidra 20 UI dans 500 mL de G5 %, en IV sur 5 min",x:"Trop vite : TAZAR dit IV lente sur 30 minutes, sinon risque d’hypoglycémie."}]},
 aer:{q:"Quel aérosol posez-vous à M. K ?",o:[
  {t:"Salbutamol 5 mg (1 ampoule de 5 mg) au masque, sur 20 min",x:"C’est la dose de l’asthme. Pour faire baisser le potassium, TAZAR prévoit 20 mg, soit 4 ampoules de 5 mg."},
  {t:"Salbutamol 10 mg (4 ampoules de 2,5 mg) au masque, sur 20 min",x:"4 ampoules, mais de 2,5 mg : seulement 10 mg. TAZAR : 20 mg, soit 4 ampoules de 5 mg."},
  {t:"Ipratropium (Atrovent) 0,5 mg au masque, sur 20 min",x:"L’ipratropium ne fait pas baisser le potassium. TAZAR : salbutamol 20 mg."},
  {t:"Salbutamol 20 mg (4 ampoules de 5 mg) au masque, sur 20 min",ok:1}]},
 ca:{q:"Le SAMU demande le gluconate de calcium. Que dites-vous à {I3} ?",o:[
  {t:"Gluconate de calcium 10 % : 1 ampoule de 10 mL (1 g) en IV lente sur 10 min",x:"C’est le protocole TAZAR quand il n’y a pas d’arrêt. Ici, M. K est en arrêt et le SAMU demande l’IV directe : on n’attend pas 10 minutes."},
  {t:"Gluconate de calcium 10 % : 1 ampoule de 10 mL (1 g) en IV directe",ok:1},
  {t:"Gluconate de calcium 10 % : 1 mL (0,1 g) en IV directe",x:"Dose 10 fois trop faible : c’est 1 g, soit l’ampoule entière de 10 mL."},
  {t:"Gluconate de calcium 10 % : 1 ampoule dans 500 mL de G5 %, sur 1 heure",x:"Trop lent pour un arrêt cardiaque : le SAMU demande l’IV directe."}]}
};

/* ===== les 7 niveaux ===== */
const NIVEAUX=[
{id:"n1",nom:"Du fauteuil au lit",
 sit:"Lundi, 10 h. M. K, 68 ans, hémodialysé, arrive en fauteuil roulant avec les ambulanciers. Il a manqué sa séance de vendredi. Il dit qu’il est très fatigué ; quand vous voulez le mettre debout pour la pesée, ses jambes lâchent. Vous êtes l’infirmier leader ; votre équipe est dans la salle.",
 vit:null,
 acts:[
 {k:"sec",t:"Mettre les freins du fauteuil et le maintenir assis",c:"Freins mis, M. K maintenu assis",fx:"sec",dia:[["L","« Je mets les freins. Restez assis, Monsieur K, je vous tiens. »"]]},
 {k:"bn",t:"Bilan neuro : il répond ? il est orienté ?",c:"Bilan neuro : conscient, orienté",fx:"bn",dia:[["L","« Monsieur K, vous m’entendez ? Vous savez où vous êtes ? »"],["N","Il répond, il est orienté, mais très fatigué : « Mes jambes ne me portent plus. »"]]},
 {k:"br",t:"Bilan respiratoire : il respire normalement ?",c:"Bilan respi : 15/min, calme",fx:"br",dia:[["L","« Je regarde sa respiration… »"],["N","Il respire calmement, 15 fois par minute, et parle sans s’essouffler."]]},
 {k:"aid",t:"Appeler : « Équipiers, j’ai besoin d’aide ! »",c:"Appel à l’aide",fx:"aid",dia:[["L","« Équipiers, j’ai besoin d’aide ! »"],["E","« On arrive ! »"]],
  ret:{k:"raid",n:1,fx:"eqp",dia:[["N","{I2}, {I3}, {A1} et {A2} arrivent."],["I2","« {I2}, je suis là. Que veux-tu ? »"]]}},
 {k:"lead1",t:"Annoncer à l’équipe : « Je prends le lead »",c:"Je prends le lead",fx:"lead",need:["raid"],dia:[["L","« Je prends le lead. On installe M. K au lit, puis on fait le bilan. »"],["E","« Reçu ! »"]]},
 {k:"plb",t:"Le passer sur le lit avec la planche de transfert, au signal",c:"Transfert sur le lit, à la planche",fx:"plb",need:["raid"],after:["sec","bn","br","lead1"],
  sit:"M. K est allongé sur le lit. Il est conscient, très fatigué. Il a manqué sa séance de vendredi.",
  dia:[["L","« On le passe sur le lit avec la planche. Équipiers, êtes-vous prêts ? »"],["I2","« {I2}, prêt{e:I2} ! »"],["I3","« {I3}, prêt{e:I3} ! »"],["A1","« {A1}, prêt{e:A1} ! »"],["L","« Prêts pour glisser… Glissez ! »"],["X","plan","M. K est sur le lit"]]}],
 pieges:[
 {k:"zpes",t:"Le remettre debout pour finir la pesée",y:"w",qui:"N",rep:"Ses jambes lâchent : il va tomber. La pesée attendra."},
 {k:"seul",t:"Le soulever seul jusqu’au lit",y:"w",qui:"N",rep:"Jamais seul : on s’organise en équipe, avec la planche et au signal."},
 {k:"mas1",t:"Commencer le massage cardiaque",y:"w",qui:"N",rep:"Il est conscient et il respire : on ne masse pas."},
 {k:"zgly",t:"Faire une glycémie capillaire",y:"o",qui:"N",rep:"Possible devant une grande fatigue : 1,10 g/L, ce n’est pas une hypoglycémie."},
 {k:"zfam",t:"Appeler la famille",y:"u",qui:"N",rep:"Plus tard : d’abord le bilan et la sécurité."}]},

{id:"n2",nom:"Le bilan au lit",
 sit:"M. K est allongé sur le lit. Il est conscient, très fatigué. Il a manqué sa séance de vendredi. Toute l’équipe est là.",
 acts:[
 {k:"scp",t:"Consigne à {A1} : « Branche le scope »",c:"{A1} branche le scope",fx:"scp",dia:[["L","« {A1}, branche-lui le scope, s’il te plaît. »"],["A1","« Je branche le scope. »"]],
  ret:{k:"rscp",n:1,fx:"rscp",v:V_MES,dia:[["X","scope","Le scope est branché"],["A1","« {A1} pour {P} : scope branché. FC 50, tension 124/54, saturation 98 %, fréquence respiratoire 15. »"],["L","« Merci. »"]]}},
 {k:"ecg",t:"Consigne à {I3} : « Fais un ECG 12 dérivations »",c:"{I3} fait l’ECG",fx:"ecg",dia:[["L","« {I3}, fais-lui un ECG 12 dérivations. »"],["I3","« Reçu, un ECG 12 dérivations. »"]],
  ret:{k:"recg",n:1,doc:"ecg",dia:[["I3","« {I3} pour {P} : l’ECG est fait. Regarde. »"],["DOC","ecg"]]}},
 {k:"ist",t:"Consigne à {I2} : « Prélève un i-STAT »",c:"{I2} prélève l’i-STAT",fx:"ist",dia:[["L","« {I2}, prélève-lui un i-STAT, s’il te plaît. »"],["I2","« Je prélève et je passe la cartouche à l’i-STAT. »"]],
  ret:{k:"rist",n:1,doc:"gds",dia:[["I2","« {I2} pour {P} : le ticket de l’i-STAT est sorti. »"],["DOC","gds"]]}},
 {k:"saed",t:"Appeler le néphrologue et lui transmettre (SAED)",c:"Néphrologue appelé (SAED)",fx:"saed",after:["rscp","recg","rist"],
  sit:"Le néphrologue a prescrit : branchement tout de suite, insuline et aérosol de salbutamol selon le protocole.",
  dia:[["L","« Docteur, ici {P}, infirmier en dialyse, pour M. K, 68 ans. Il ne tient plus sur ses jambes. Il a manqué sa séance de vendredi. FC 50, tension 124/54. ECG : ondes T amples et pointues, QRS larges. i-STAT : potassium à 7,9. Que faisons-nous ? »"],["M","« C’est une hyperkaliémie menaçante. Branchez-le tout de suite. En attendant l’effet de la dialyse : insuline et aérosol de salbutamol, selon votre protocole. J’arrive. »"],["L","« Je répète : branchement tout de suite, insuline et aérosol de salbutamol selon le protocole. »"],["M","« C’est ça. »"]]}],
 pieges:[
 {k:"attm",t:"Attendre l’avis du médecin avant l’ECG et l’i-STAT",y:"w",qui:"I3",rep:"On ne perd pas de temps : l’ECG et l’i-STAT donnent les éléments de l’appel."},
 {k:"zca0",t:"Injecter du calcium sans prescription",y:"w",qui:"I2",rep:"Pas sans prescription : on transmet d’abord au néphrologue, on peut le lui proposer."},
 {k:"ztmp",t:"Prendre la température",y:"u",qui:"I2",rep:"Pas maintenant, ce n’est pas la priorité."},
 {k:"zdos",t:"Regarder son dossier : traitements, dernière séance",y:"o",qui:"N",rep:"Utile pour l’appel : dernière séance mercredi, celle de vendredi manquée."},
 {k:"zpes2",t:"Le peser au lit",y:"u",qui:"A1",rep:"Plus tard : ce n’est pas l’urgence."}]},

{id:"n3",nom:"Le branchement et le protocole",
 sit:"Le néphrologue a prescrit : branchement tout de suite, insuline et aérosol de salbutamol selon le protocole.",
 acts:[
 {k:"brch",t:"Consigne à {I2} : « Branche M. K tout de suite »",c:"{I2} branche M. K",fx:"brch",dia:[["L","« {I2}, branche M. K tout de suite. »"],["I2","« Je le branche tout de suite. »"],["X","mach","{I2} ponctionne et lance la séance"]],
  ret:{k:"rbr",n:2,fx:"rbr",dia:[["I2","« {I2} pour {P} : M. K est branché, la séance est lancée. »"],["L","« Parfait, merci. »"]]}},
 {k:"ins",t:"Consigne à {I3} : l’insuline du protocole",c:"{I3} passe l’insuline",fx:"ins_",med:"ins",dia:[["L","« {I3}, passe l’Apidra : 20 unités dans 500 mL de G5 %, en IV lente sur 30 minutes. »"],["I3","« Apidra 20 unités dans 500 de G5 %, sur 30 minutes. »"],["X","ser","{I3} prépare la perfusion"]],
  ret:{k:"rins",n:1,fx:"rins",dia:[["I3","« {I3} pour {P} : insuline lancée à 10 h 03, pour 30 minutes. Je contrôlerai la glycémie. »"],["L","« OK, merci. »"]]}},
 {k:"aer",t:"Poser vous-même l’aérosol de salbutamol",c:"Aérosol de salbutamol posé",fx:"aer",med:"aer",dia:[["L","« Monsieur K, je vous pose un masque avec un aérosol : 20 mg de salbutamol, 4 ampoules, pendant 20 minutes. »"],["N","L’aérosol fume. M. K hoche la tête."]]},
 {k:"reste",t:"Consigne à {A1} : « Reste avec M. K, préviens-moi au moindre changement »",c:"{A1} reste près de M. K",fx:"reste",dia:[["L","« {A1}, reste avec M. K et préviens-moi au moindre changement. »"],["A1","« Je reste avec lui et je te préviens. »"]]}],
 pieges:[
 {k:"zatt",t:"Attendre la fin de l’aérosol pour le brancher",y:"w",qui:"I2",rep:"Non : le néphrologue a dit tout de suite. La dialyse est le seul traitement qui retire le potassium."},
 {k:"zca",t:"Injecter du calcium",y:"w",qui:"I3",rep:"Pas sans prescription : le néphrologue ne l’a pas prescrit. Vous pouvez le lui proposer."},
 {k:"pcal",t:"Proposer au néphrologue le gluconate de calcium du protocole TAZAR",y:"b",qui:"M",rep:"« Non, pas maintenant : on branche, insuline et aérosol. »",
  pre:[["L","« Docteur, le protocole TAZAR prévoit aussi le gluconate de calcium quand l’ECG est anormal. On le fait ? »"]],bt:"⭐ Bonne proposition : TAZAR prévoit le calcium dès que l’ECG est anormal. + 5 %"},
 {k:"zkay",t:"Donner du Kayexalate",y:"u",qui:"I3",rep:"Il agit en plusieurs heures, et il n’est pas prescrit."},
 {k:"zgly2",t:"Contrôler la glycémie avant l’insuline",y:"o",qui:"I3",rep:"Bonne idée : 1,10 g/L. On la recontrôlera après."}]},

{id:"n4",nom:"L’arrêt cardiaque",
 intro:[["N","10 h 05. La séance tourne depuis quelques minutes. Vous êtes au poste de soins, vous notez les heures dans le dossier."],["A1","« {P} ! Viens vite ! M. K fait un bruit bizarre, comme un ronflement ! »"]],
 sit:"{A1} vous appelle : M. K fait un bruit bizarre.",vit:V_REL,
 acts:[
 {k:"bil",t:"Aller au lit et faire le bilan : neuro, respi, circulatoire (10 secondes)",c:"Bilan N-R-C : arrêt cardiaque",fx:"bnr",v:V_ARRET,
  sit:"M. K ne répond pas et ne respire pas normalement : des gasps. Au scope : fibrillation ventriculaire.",
  dia:[["L","« Monsieur K, vous m’entendez ? Serrez-moi la main ! Ouvrez les yeux ! »"],["N","Il ne répond pas."],["L","« Je regarde, j’écoute, je sens… »"],["N","Pas de respiration normale : quelques gasps, c’est le bruit. Au scope : fibrillation ventriculaire."]]},
 {k:"lead",t:"Annoncer : « Arrêt cardiaque ! Je garde le lead »",c:"Arrêt annoncé, je garde le lead",fx:"lead",need:["bil"],dia:[["L","« Arrêt cardiaque ! Je garde le lead. »"],["A1","« Reçu. »"]]},
 {k:"aid2",t:"Appeler : « Équipiers, j’ai besoin d’aide ! »",c:"Appel à l’aide",fx:"aid",need:["bil"],dia:[["L","« Équipiers, j’ai besoin d’aide ! »"],["E","« On arrive ! »"]],
  ret:{k:"raid2",n:1,fx:"eqp",dia:[["N","{I2}, {I3} et {A2} accourent au lit."],["I3","« {I3}, je suis là. »"]]}},
 {k:"sec2",t:"Sécuriser : lit à plat, matelas en mode CPR",c:"Lit à plat, matelas en CPR",fx:"lit",need:["bil"],dia:[["L","« Je mets le lit à plat et le matelas en mode CPR. »"]]},
 {k:"mas",t:"Commencer le massage cardiaque",c:"Je masse",fx:"mas",need:["bil"],after:["sec2"],sit:"Vous massez. M. K est en arrêt cardiaque, en fibrillation ventriculaire.",dia:[["L","« Je masse. 1, 2, 3, 4… »"]]},
 {k:"o15",t:"Consigne à {I3} : « Appelle le 15 »",c:"{I3} appelle le 15",fx:"o15",need:["raid2"],dia:[["L","« {I3}, appelle le 15 : arrêt cardiaque en dialyse, potassium à 7,9. Dis-moi quand c’est fait. »"],["I3","« J’appelle le 15 : arrêt cardiaque, potassium à 7,9. »"],["X","tel","{I3} appelle le 15"]],
  ret:{k:"r15",n:2,cross:1,fx:"rsam0",dia:[["I3","« {I3} pour {P} : le 15 est prévenu, le SAMU arrive. Le médecin me garde en ligne pour les consignes. »"],["L","« Reçu. »"]]}},
 {k:"ochar",t:"Consigne à {A1} : « Le chariot, le DSA et le plan dur »",c:"{A1} va chercher le chariot",fx:"ochar",need:["bil"],dia:[["L","« {A1}, apporte le chariot, le DSA et le plan dur. »"],["A1","« Chariot, DSA et plan dur. »"],["X","cart","{A1} part"]],
  ret:{k:"rchar",n:2,cross:1,fx:"agt",dia:[["X","cart","{A1} revient"],["A1","« {A1} pour {P} : le chariot, le DSA et le plan dur sont là. Que veux-tu ? »"]]}},
 {k:"ores",t:"Consigne à {I2} : « Arrête la séance et lance la restitution »",c:"{I2} arrête la séance et restitue",fx:"ores",need:["bil"],dia:[["L","« {I2}, arrête la séance et lance la restitution ! Dis-moi quand c’est fini. »"],["I2","« J’arrête la séance et je restitue. Je te préviens. »"],["X","mach","{I2} restitue"]],
  ret:{k:"rres",n:4,cross:1,fx:"rfin",dia:[["X","mach","Restitution terminée"],["I2","« {I2} pour {P} : restitution terminée. Que veux-tu ? »"]]}},
 {k:"opar",t:"Consigne à {A2} : « Le paravent, et rassure les autres patients »",c:"{A2} : paravent, patients rassurés",fx:"oag2",need:["raid2"],dia:[["L","« {A2}, tire le paravent et rassure les autres patients. »"],["A2","« Reçu : le paravent, puis je rassure les patients. »"],["X","par","{A2} tire le paravent"]],
  ret:{k:"rpar",n:2,cross:1,fx:"rpar",dia:[["A2","« {A2} pour {P} : paravent mis, les patients sont rassurés. Je suis disponible. »"],["L","« Merci. »"]]}}],
 pieges:[
 {k:"finb",t:"Finir le branchement avant de masser",y:"w",qui:"I2",need:["bil"],rep:"Non ! Arrêt cardiaque : on masse tout de suite. On restituera pendant le massage."},
 {k:"pouls",t:"Chercher le pouls pendant 1 minute",y:"w",qui:"N",need:["bil"],rep:"Non : il ne répond pas et ne respire pas normalement. C’est un arrêt : on masse sans attendre."},
 {k:"deb",t:"Débrancher tout de suite, sans restituer",y:"w",qui:"I2",need:["bil"],rep:"Non : on restitue pendant le massage, le sang du circuit revient au patient. TAZAR : je conserve mes 2 voies d’abord."},
 {k:"pls",t:"Le mettre en PLS",y:"w",qui:"N",rep:"Pas de PLS : le bilan d’abord. S’il ne respire pas normalement, c’est un arrêt cardiaque."},
 {k:"zta",t:"Prendre la tension",y:"u",qui:"A1",rep:"Pas maintenant : le bilan d’abord. En arrêt, la tension n’apporte rien."},
 {k:"zaer",t:"Augmenter le débit de l’aérosol",y:"u",qui:"N",until:["bil"],rep:"Le bruit n’a rien à voir avec l’aérosol : il faut d’abord faire le bilan."}]},

{id:"n5",nom:"Le DSA et le premier choc",
 sit:"Vous massez. L’équipe exécute vos consignes.",vit:V_ARRET,
 acts:[
 {k:"dsa",t:"Consigne à {A1} : « Pose le DSA »",c:"{A1} pose le DSA",fx:"dsa",need:["rchar"],dia:[["L","« {A1}, pose le DSA. »"],["A1","« Je pose le DSA. »"]],
  ret:{k:"rdsa",n:1,fx:"rdsa",dia:[["A1","« {A1} pour {P} : électrodes posées, DSA allumé. »"],["D","« Analyse en cours. Ne touchez pas le patient. »"]]}},
 {k:"gli",t:"Glisser le plan dur au signal (pause du massage < 10 s)",c:"Plan dur glissé",fx:"gli",need:["rchar"],dia:[["L","« On glisse le plan dur. Équipiers, êtes-vous prêts ? »"],["A1","« {A1}, prêt{e:A1} ! »"],["A2","« {A2}, prêt{e:A2} ! »"],["L","« Prêts pour tourner… Tournez ! »"],["X","plan","Le plan dur glisse"],["L","« Plan dur en place, je masse ! »"]]},
 {k:"aan",t:"Annoncer : « Analyse en cours, on s’écarte ! Qui peut me relayer ? »",c:"Analyse : on s’écarte, relais prêt",fx:"aan",need:["rdsa"],dia:[["L","« Analyse en cours, on s’écarte ! Qui peut me relayer ? »"],["A1","« {A1} : écarté{e:A1}. Je me prépare pour le relais au massage. »"],["D","« Choc conseillé. »"]]},
 {k:"ecart",t:"Annoncer : « Écartez-vous, je vais choquer ! »",c:"« Écartez-vous, je vais choquer ! »",fx:"ecart",need:["rdsa"],after:["aan"],dia:[["L","« Écartez-vous, je vais choquer ! »"],["E","« Écartés ! »"]]},
 {k:"choc",t:"Appuyer sur le bouton CHOC",c:"1er choc délivré",fx:"choc",need:["rdsa"],after:["ecart"],afterPen:"Danger : personne n’a été écarté. On annonce toujours « Écartez-vous, je vais choquer ! » avant d’appuyer.",
  sit:"1er choc délivré. {A1} a pris le relais du massage : vous avez les mains libres pour diriger.",
  dia:[["L","« Je choque ! »"],["X","zap","J’appuie"],["D","« Choc délivré. Reprenez la réanimation. »"],["A1","« Je masse ! 1, 2, 3… »"]]},
 {k:"lib",t:"Consigne à {I2} : « Débranche en gardant les 2 aiguilles, libère la machine »",c:"{I2} débranche, garde les aiguilles",fx:"lib",need:["rres"],dia:[["L","« {I2}, débranche en gardant les 2 aiguilles, et libère la machine. »"],["I2","« Je débranche, je garde les 2 aiguilles. »"],["X","mach","{I2} débranche"]],
  ret:{k:"rlib",n:1,fx:"rlib",dia:[["I2","« {I2} pour {P} : machine libérée, les 2 aiguilles sont gardées. Je suis libre. »"]]}},
 {k:"bavu",t:"Consigne à {I2} : « Prépare le BAVU, oxygène à 15 litres »",c:"{I2} prépare le BAVU",fx:"bavu",need:["rchar"],
  dia:[["L","« {I2}, prépare le BAVU, oxygène à 15 litres. »"],["I2","« Le BAVU, oxygène à 15 litres. »"],["X","bavu","{I2} prépare le BAVU"]],
  alt:{pas:"rlib",dia:[["L","« {I2}, prépare le BAVU, oxygène à 15 litres. »"],["I2","« Restitution en cours : je termine et j’arrive. »"]]},
  ret:{k:"rbav",n:1,wait:["rlib"],fx:"rbav",dia:[["I2","« {I2} pour {P} : BAVU prêt, oxygène à 15 litres. Je tiens le masque. »"]]}},
 {k:"insu",t:"Ventiler : 30 compressions, 2 insufflations",c:"30 / 2 : insufflations",fx:"ins",need:["rbav","choc"],dia:[["A1","« On se prépare… 25, 26, 27, 28, 29, 30. »"],["X","bavu","Insufflations"],["I2","« Insufflation 1… 2. »"],["A1","« Reprise ! 1, 2, 3… »"]]}],
 pieges:[
 {k:"arr",t:"Arrêter le massage pour poser le DSA et le plan dur",y:"w",qui:"A1",need:["rchar"],rep:"Continue de masser ! On n’arrête que pour l’analyse et le choc ; le plan dur se glisse en moins de 10 secondes."},
 {k:"bav0",t:"Consigne à {A1} : « Laisse le DSA, prépare d’abord le BAVU »",y:"w",qui:"A1",need:["rchar"],until:["dsa"],rep:"Le DSA passe avant la ventilation. Le BAVU, dès qu’un équipier est libre."},
 {k:"zo2",t:"Lui mettre un masque à oxygène",y:"u",qui:"I2",rep:"Il ne respire pas : le masque ne sert à rien. Il faut le BAVU."},
 {k:"ecs",t:"Annoncer seulement : « Écartez-vous, analyse ! »",y:"o",qui:"N",need:["rdsa"],until:["aan"],rep:"C’est juste, mais préparez le relais pendant l’analyse : « Qui peut me relayer ? »"},
 {k:"zpt",t:"Faire le point avec l’équipe",y:"o",qui:"N",need:["choc"],rep:"Bien : vous avez les mains libres, chacun sait où on en est."},
 {k:"adr0",t:"Consigne : « Injecte 1 mg d’adrénaline »",y:"w",qui:"I3",rep:"Pas maintenant : l’adrénaline se discute après le 3e choc, sur consigne du SAMU."}]},

{id:"n6",nom:"La consigne du SAMU",avant:"*",
 intro:[["X","tel","{I3} a le SAMU en ligne"],["I3","« {I3} pour {P} : consigne du médecin du SAMU : gluconate de calcium 10 % en IV directe. Ils arrivent dans 10 minutes. »"],["!","s","📞 Consigne du SAMU : gluconate de calcium 10 % en IV directe"],["L","« Reçu : gluconate de calcium en IV directe. »"]],
 sit:"{A1} masse, {I2} ventile. Le SAMU demande du gluconate de calcium en IV directe. Le DSA analysera de nouveau dans 2 minutes.",vit:V_ARRET,
 acts:[
 {k:"ca",t:"Consigne à {I3} : le calcium demandé par le SAMU",c:"{I3} injecte le calcium",fx:"ca",med:"ca",dia:[["L","« {I3}, gluconate de calcium 10 %, une ampoule de 10 mL en IV directe, sur l’aiguille veineuse. »"],["I3","« Calcium 10 %, une ampoule de 10 mL en IV directe. »"],["X","ser","{I3} injecte"]],
  ret:{k:"rca",n:1,fx:"rca",dia:[["I3","« {I3} pour {P} : calcium injecté à 10 h 14. »"],["L","« Merci, je note l’heure. »"]],
   rets:[{k:"tsamu",n:6,cross:1,fn:"samu"}],
   ret:{k:"rdsa2",n:1,fx:"rdsa",dia:[["D","« Analyse en cours. Ne touchez pas le patient. »"]]}}},
 {k:"acc",t:"Consigne à {I3} : « Va accueillir le SAMU à l’entrée »",c:"{I3} va accueillir le SAMU",fx:"acc",need:["rca"],dia:[["L","« {I3}, va accueillir le SAMU à l’entrée et guide-le jusqu’ici. »"],["I3","« J’y vais, je les guide jusqu’ici. »"],["X","samu","{I3} part à l’entrée"]],
  ret:{k:"racc",n:1,cross:1,wait:["rosc"],fx:"racc",dia:[["X","samu","Le SAMU arrive"],["I3","« {I3} pour {P} : le SAMU est là. »"],["L","« Merci. »"]]}},
 {k:"aan2",t:"Annoncer : « Analyse en cours, on s’écarte ! Qui peut me relayer ? »",c:"2e analyse : relais prêt",fx:"aan2",need:["rdsa2"],dia:[["L","« Analyse en cours, on s’écarte ! Qui peut me relayer ? »"],["A2","« {A2} : écarté{e:A2}. Je me prépare pour le relais au massage. »"],["D","« Choc conseillé. »"]]},
 {k:"ecart2",t:"Annoncer : « Écartez-vous, je vais choquer ! »",c:"« Écartez-vous, je vais choquer ! »",fx:"ecart2",need:["rdsa2"],after:["aan2"],dia:[["L","« Écartez-vous, je vais choquer ! »"],["E","« Écartés ! »"]]},
 {k:"choc2",t:"Appuyer sur le bouton CHOC",c:"2e choc délivré",fx:"choc2",need:["rdsa2"],after:["ecart2"],afterPen:"Danger : personne n’a été écarté. On annonce toujours « Écartez-vous, je vais choquer ! » avant d’appuyer.",
  sit:"2e choc délivré. {A2} masse, {I2} ventile. Vous avez les mains libres.",
  dia:[["L","« Je choque ! »"],["X","zap","J’appuie"],["D","« Choc délivré. Reprenez la réanimation. »"],["A2","« Je masse ! 1, 2, 3… »"]]},
 {k:"pt2",t:"Faire le point avec l’équipe",c:"Point d’équipe",fx:"pt",need:["choc2"],
  dia:[["L","« On fait le point : arrêt en fibrillation ventriculaire, 2 chocs, calcium à 10 h 14. {A2} masse, {I2} ventile, le SAMU arrive. On continue ! »"],["E","« Reçu ! »"]],
  ret:{k:"rtrace",n:1,v:V_ORG,sit:"{A2} masse. Au scope, au milieu des artefacts du massage, un tracé organisé apparaît.",
   dia:[["N","Au scope, au milieu des artefacts du massage, un tracé différent apparaît : plus régulier, organisé. M. K ne bouge pas."],["I2","« {P}, regarde le scope : il y a un drôle de tracé ! »"]]}},
 {k:"sres",t:"Continuer le massage et surveiller : se réveille-t-il ? respire-t-il ?",c:"On masse, on surveille réveil et respiration",fx:"sres",need:["rtrace"],
  dia:[["L","« On n’arrête pas le massage ! On continue et on surveille : s’il se réveille ou s’il respire, on s’arrête. »"],["A2","« Je continue : 1, 2, 3… »"]],
  ret:{k:"rresp",n:1,sit:"M. K fait des mouvements respiratoires, il grimace.",
   dia:[["N","Pendant le massage, M. K fait des mouvements respiratoires. Il grimace."],["A2","« {P}, il respire ! »"]]}},
 {k:"rosc",t:"Il respire : arrêter le massage, regarder le scope, vérifier le pouls",c:"Reprise : il respire, pouls à 90",fx:"rosc",need:["rresp"],v:V_REP,sit:"M. K respire. Pouls à 90. Il est reparti à 10 h 17.",
  dia:[["L","« Stop massage ! Je regarde le scope… je vérifie le pouls… »"],["N","Au scope : rythme sinusal, 90 par minute. Pouls carotidien présent. M. K respire. Il est reparti à 10 h 17."],["L","« Il a un pouls ! Reprise à 10 h 17. »"]]}],
 pieges:[
 {k:"adr",t:"Consigne : « Injecte 1 mg d’adrénaline »",y:"w",qui:"I3",rep:"Pas maintenant : la consigne du SAMU, c’est le calcium. L’adrénaline se discute après le 3e choc."},
 {k:"stp",t:"Arrêter le massage en attendant le SAMU",y:"w",qui:"A1",until:["rresp"],rep:"Non, on continue ! Sans massage, le cerveau ne reçoit plus de sang."},
 {k:"rosc0",t:"Arrêter le massage pour chercher le pouls",y:"w",qui:"A1",until:["rtrace"],rep:"Non : on ne s’arrête pas pour chercher le pouls. Le DSA analyse toutes les 2 minutes."},
 {k:"strc",t:"Arrêter le massage pour bien regarder le tracé",y:"w",qui:"A2",need:["rtrace"],until:["rresp"],rep:"Non, je continue ! On ne s’arrête que s’il se réveille ou s’il respire."},
 {k:"z15",t:"Consigne : « Rappelle le 15 : où sont-ils ? »",y:"u",qui:"I3",rep:"Ils sont en route. Je reste avec toi."},
 {k:"z15b",t:"Consigne : « Prends la tension »",y:"u",qui:"I2",need:["rtrace"],until:["rosc"],rep:"Pas pendant le massage : on regarde d’abord s’il respire."}]},

{id:"n7",nom:"La reprise et le départ avec le SAMU",
 sit:"M. K respire, pouls à 90. Il est reparti à 10 h 17.",vit:V_REP,
 acts:[
 {k:"surv",t:"Surveiller : O₂ selon la saturation, scope, tension ; {A1} reste près de lui",c:"Surveillance rapprochée",fx:"surv",v:Object.assign({},V_REP,{spo2:"96 %"}),dia:[["L","« {A1}, reste près de lui. Oxygène pour garder une saturation d’au moins 94 %. Je reprends la tension. »"],["A1","« Je reste près de lui. »"],["N","Tension 108/66, saturation 96 % sous oxygène."]]},
 {k:"gly",t:"Consigne à {I3} : « Contrôle la glycémie »",c:"{I3} contrôle la glycémie",fx:"gly",dia:[["L","« {I3}, contrôle sa glycémie : l’insuline passe encore. »"],["I3","« Je contrôle la glycémie. »"]],
  ret:{k:"rgly",n:1,fx:"rgly",dia:[["I3","« {I3} pour {P} : glycémie 0,95 g/L. Je la recontrôle dans 30 minutes. »"],["L","« Parfait. »"]]}},
 {k:"neph",t:"Rappeler le néphrologue : arrêt, 2 chocs, calcium, reprise",c:"Néphrologue informé",fx:"neph",dia:[["L","« Docteur, M. K a fait un arrêt en fibrillation ventriculaire à 10 h 05, pendant la séance. 2 chocs, calcium à 10 h 14, reprise à 10 h 17. Le SAMU arrive. »"],["M","« Reçu. Continuez la surveillance, je descends. »"]]},
 {k:"trans",t:"Transmettre au SAMU ce qui s’est passé",c:"Transmission au SAMU",fx:"trans",need:["racc"],diaF:"trans",dia:[]},
 {k:"dep",t:"Remettre l’ECG, le ticket de l’i-STAT et la feuille des heures",c:"Documents remis au SAMU",fx:"dep",need:["trans"],dia:[["L","« Voici l’ECG, le ticket de l’i-STAT et la feuille des heures. »"],["S","« Merci à toute l’équipe. »"],["X","samu","M. K repart vivant avec le SAMU"],["N","M. K est conscient. Il serre la main de {P} en partant."]]}],
 pieges:[
 {k:"stsu",t:"Arrêter la surveillance : il est reparti",y:"w",qui:"A1",rep:"Non : il peut refaire un arrêt. Scope, constantes et quelqu’un près de lui jusqu’au départ."},
 {k:"o15l",t:"Oxygène à 15 litres au masque",y:"u",qui:"I2",rep:"Il respire : l’oxygène se règle sur la saturation visée, pas à un débit fixe."},
 {k:"insn",t:"Arrêter l’insuline sans contrôler la glycémie",y:"w",qui:"I3",rep:"Non : on ne change rien sans prescription, et on surveille la glycémie (risque d’hypoglycémie)."},
 {k:"zdos2",t:"Remplir le dossier : heures et traitements",y:"o",qui:"N",rep:"Oui : les heures et les traitements serviront à la transmission."}]}
];

/* transmission au SAMU : construite à partir de ce que l'équipe a fait (heures fictives, chocs, produits) */
const HEURES={brch:"10 h 03",ins:"10 h 03",aer:"10 h 03",bil:"10 h 05",mas:"10 h 05",choc:"10 h 09",ca:"10 h 14",choc2:"10 h 16",pt2:"10 h 16",rosc:"10 h 17",rgly:"10 h 20"};
const DYN={
 samu(S){if(S.done.includes("acc"))return [];S.pen.push({k:"n6:acc",p:5,t:"Personne n’attendait le SAMU à l’entrée"});
  return [["N","Le SAMU est à l’entrée du service : personne ne les attend. Ils perdent du temps à trouver la salle."],["!","u","Pensez à envoyer quelqu’un accueillir le SAMU avant son arrivée : − 5 %"]]},
 trans(S){const d=k=>S.done.includes(k),h=k=>HEURES[k],ch=["choc","choc2"].filter(d).length,P=[];
 if(d("ins"))P.push("insuline Apidra 20 UI dans 500 mL de G5 % à "+h("ins"));if(d("aer"))P.push("aérosol de salbutamol 20 mg à "+h("aer"));if(d("ca"))P.push("gluconate de calcium 10 %, 1 g en IV directe à "+h("ca")+", sur consigne du SAMU");
 return [["N","Le SAMU écoute. Vous racontez ce qui s’est passé ; le jeu ajoute les heures, les chocs et les produits."],
  ["L","« M. K, 68 ans, hémodialysé. Il a manqué sa séance de vendredi. Ce matin, il était très fatigué, ses jambes lâchaient. FC 50, ECG d’hyperkaliémie, potassium à 7,9 à l’i-STAT. »"],
  ["L","« Sur prescription du néphrologue : branchement à "+h("brch")+(P.length?", puis "+P.slice(0,2).join(" et "):"")+". »"],
  ["L","« À "+h("bil")+", arrêt cardiaque en fibrillation ventriculaire pendant la séance : massage tout de suite, restitution. "+["1er choc à "+h("choc"),d("ca")?"gluconate de calcium 10 %, 1 g en IV directe à "+h("ca")+" sur consigne du SAMU":"","2e choc à "+h("choc2")].filter(x=>x).join(", ")+" : "+ch+" chocs en tout. »"],
  ["L","« Reprise à "+h("rosc")+" : il respire, pouls à 90, tension 108/66."+(d("rgly")?" Glycémie 0,95 g/L à "+h("rgly")+".":"")+" Les 2 aiguilles de la fistule sont en place. »"],
  ["S","« Reçu, merci. On le prend en charge. »"]]}};

/* à dire au débriefing (fin du téléphone et écran) */
const DEBRIEF=[
 "Calcium : le protocole TAZAR prévoit 1 g en IV lente sur 10 minutes dès que l’ECG est anormal. Une injection précoce aurait été recommandée, mais c’est une prescription médicale : ici, le néphrologue ne l’a pas prescrite.",
 "Insuline : glycémie à recontrôler, même après la séance (hypoglycémie parfois retardée).",
 "Arrêt en dialyse (TAZAR) : je restitue, je conserve mes 2 voies d’abord, j’apporte le chariot ; massage immédiat, appel du 15, DSA.",
 "Le bruit bizarre (gasps) n’est pas une respiration : bilan en 10 secondes, puis massage.",
 "La reprise se voit d’abord sur le scope : un tracé organisé au milieu des artefacts du massage. On arrête le massage 10 secondes pour vérifier respiration et pouls."];

/* ===== dessins des bulles ===== */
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

/* ===== documents à lire : l'équipe touche ce qui pose problème ===== */
function ecgHK(fait){/* tracé synthétique : bradycardie 50, P aplatie, QRS large, T ample et pointue ; zones à toucher : p, qrs, t, fc */
 const beat=(x0,amp)=>{const p=[],g=(u,m,s,a)=>a*Math.exp(-((u-m)**2)/(2*s*s));for(let i=0;i<=115;i++){const u=i/115;const y=g(u,.1,.03,.05)-g(u,.27,.018,.12)+g(u,.31,.025,.85)-g(u,.36,.03,.35)+g(u,.62,.045,.95);p.push([x0+i,-y*amp])}return p};
 let zones="";
 const lead=(y0,nom,amp)=>{let pts=[[0,0]];for(let b=0;b<5;b++){const x0=14+b*116;pts=pts.concat(beat(x0,amp));
   const h0=y0-amp-12,hh=amp+30;zones+=`<rect class="z" data-z="p" x="${x0}" y="${h0}" width="22" height="${hh}"/><rect class="z" data-z="qrs" x="${x0+22}" y="${h0}" width="28" height="${hh}"/><rect class="z" data-z="t" x="${x0+50}" y="${h0}" width="62" height="${hh}"/>`}
  pts.push([600,0]);
  return `<text x="4" y="${y0-26}" font-size="11" fill="#7a2d2d" font-family="sans-serif">${nom}</text><path d="M${pts.map(([x,y])=>x.toFixed(1)+" "+(y0+y).toFixed(1)).join(" L")}" fill="none" stroke="#111" stroke-width="1.6"/>`};
 let grid="";for(let x=0;x<=600;x+=10)grid+=`<path d="M${x} 0 V240" stroke="${x%50?"#f7caca":"#ec9a9a"}" stroke-width="${x%50?.5:1}"/>`;for(let y=0;y<=240;y+=10)grid+=`<path d="M0 ${y} H600" stroke="${y%50?"#f7caca":"#ec9a9a"}" stroke-width="${y%50?.5:1}"/>`;
 const traces=lead(70,"DII",34)+lead(150,"V2",46)+lead(225,"V5",30);
 return `<div class="doc ecg${fait?" ok":""}" data-doc="ecg"><b>ECG 12 dérivations · 10 h 02 · 25 mm/s · <span class="z" data-z="fc">FC 50</span></b><svg viewBox="0 0 600 240" role="img" aria-label="ECG : touchez ce qui pose problème"><rect width="600" height="240" fill="#fff4f4"/>${grid}${traces}<g class="zs">${zones}</g></svg>${fait?"":'<i class="dq">👆 Touchez sur le tracé ce qui pose problème</i>'}</div>`}
const GDS=[["ph","pH","7,24","7,35-7,45","↓"],["co2","pCO₂","4,4 kPa","4,7-6,0","↓"],["hco3","HCO₃⁻","14 mmol/L","22-26","↓"],["na","Na⁺","134 mmol/L","135-145",""],["k","K⁺","7,9 mmol/L","3,5-5,0","↑↑"],["ca","Ca²⁺ ionisé","1,02 mmol/L","1,12-1,32","↓"],["glu","Glucose","6,4 mmol/L","3,9-7,8",""],["hb","Hb","9,8 g/dL","12-16","↓"]];
function ticketGDS(fait){
 return `<div class="doc gds${fait?" ok":""}" data-doc="gds"><b>i-STAT</b><span>Cartouche CG8+ · sang veineux · 10 h 03</span><table>${GDS.map(([z,a,v,n,f])=>`<tr class="z${fait&&z==="k"?" crit":""}" data-z="${z}"><td>${a}</td><td>${v} ${f}</td><td>${n}</td></tr>`).join("")}</table>${fait?'<span class="cr">K⁺ : VALEUR CRITIQUE</span>':'<i class="dq">👆 Touchez la valeur qui pose problème</i>'}</div>`}
const DOCS={ecg:ecgHK,gds:ticketGDS};
/* ce qui s'affiche quand on touche une zone ; ok = la bonne réponse */
const DOCZ={
 ecg:{t:{ok:1,x:"Bien vu : ondes T amples et pointues, QRS élargis, bradycardie à 50. C’est l’ECG d’une hyperkaliémie grave. Les QRS larges annoncent le risque d’arrêt cardiaque."},
      qrs:{ok:1,x:"Bien vu : QRS élargis, ondes T amples et pointues, bradycardie à 50. C’est l’ECG d’une hyperkaliémie grave. Les QRS larges annoncent le risque d’arrêt cardiaque."},
      p:{x:"L’onde P est aplatie : c’est un signe, mais regardez surtout les ondes qui suivent : le QRS et l’onde T."},
      fc:{x:"FC 50 : bradycardie. Regardez maintenant la forme des ondes sur le tracé."}},
 gds:{k:{ok:1,x:"Bien vu : K⁺ 7,9 mmol/L, hyperkaliémie sévère (normale 3,5 à 5). Au-dessus de 7, risque d’arrêt cardiaque : appel immédiat du néphrologue et branchement en urgence."},
      ph:{x:"pH 7,24 : acidose, fréquente avant la dialyse ; elle aggrave l’hyperkaliémie. Mais la valeur critique est ailleurs."},
      co2:{x:"La pCO₂ baisse pour compenser l’acidose : ce n’est pas l’urgence."},
      hco3:{x:"Bicarbonates bas : acidose, habituelle avant la dialyse. Cherchez la valeur critique."},
      na:{x:"Sodium presque normal : pas l’urgence."},
      ca:{x:"Calcium un peu bas : à signaler, mais ce n’est pas la valeur critique."},
      glu:{x:"Glycémie normale : bon à savoir avant de donner de l’insuline ! Mais ce n’est pas le problème."},
      hb:{x:"Anémie habituelle du dialysé : pas l’urgence."}}};
const DOC_CSS=`.doc{justify-self:center;width:min(100%,560px);background:#fff;border:1px solid #cfdae3;border-radius:10px;padding:8px;color:#11202d}.doc b{display:block;font-size:13px;color:#7a2d2d;margin-bottom:4px}.doc svg{width:100%;height:auto;display:block}.doc .zs rect{fill:transparent;cursor:pointer}.doc.ok .zs rect{pointer-events:none}.doc .zs rect.vu{fill:rgba(255,200,0,.28)}.doc .zs rect.bon{fill:rgba(29,122,76,.25)}.doc .dq{display:block;font-style:normal;font-weight:700;color:#b35c00;margin-top:4px;font-size:14px}.doc.gds{width:min(100%,340px);font:13px/1.35 ui-monospace,monospace;background:#fdfdf8;border-style:dashed}.doc.gds b{color:#11202d;font:700 14px ui-monospace,monospace}.doc.gds span{display:block;color:#4f6070}.doc.gds table{width:100%;border-collapse:collapse;margin:6px 0}.doc.gds td{padding:5px 4px;border-bottom:1px dotted #cfdae3}.doc.gds td:last-child{color:#4f6070}.doc.gds tr.z{cursor:pointer}.doc.gds tr.vu td{background:#fff3c4}.doc.gds tr.crit td{color:#b3201a;font-weight:700;background:#fde3e0}.doc.gds .cr{color:#b3201a;font-weight:700}.doc.ok tr.z{cursor:default}.doc span.z{cursor:pointer;text-decoration:underline dotted}`;

/* ===== prénoms ===== */
const FEM=/^(léa|lea|moana|marie|julie|sophie|claire|céline|celine|nathalie|isabelle|christine|aurélie|aurelie|émilie|emilie|sandrine|valérie|valerie|stéphanie|stephanie|laure|laura|anne|virginie|élodie|elodie|mélanie|melanie|sylvie|catherine|audrey|caroline|hélène|helene|alice|chloé|chloe|manon|camille|pauline|lucie|charlotte|inès|ines|jade|louise|emma|sarah|océane|oceane|vaimiti|hinano|tiare|heiata|poema|teura|maeva|vanessa|karine|delphine|florence|patricia|martine|nadia|fatima|leila|leïla)$/i;
const fem=n=>FEM.test(String(n||"").trim())||(/a$/i.test(String(n||"").trim())&&!/^(luca|joshua|nicola|andrea|elia|tea)$/i.test(String(n||"").trim()));
/* remplace {P}, {I2}… et {e:I2} */
function remplit(t,P,N){N=Object.assign({},NOMS_DEF,N||{});return String(t).replace(/\{e:(I2|I3|A1|A2)\}/g,(m,k)=>fem(N[k])?"e":"").replace(/\{(P|I2|I3|A1|A2)\}/g,(m,k)=>k==="P"?(P||"Leader"):N[k])}

/* ===================== MOTEUR (sans affichage) =====================
   S = état d'une équipe (sauvegardé sur le téléphone). Chaque fonction modifie S et rend une liste « out » à afficher :
   répliques [qui, texte] / ["X",…] / ["DOC",d] ; ["?", y, texte] = le choix de l'équipe ; ["!", y, texte] = verdict (w, u, o, t = d'abord, b = bonus) ;
   ["MED", m] = afficher le choix du médicament ; ["FIN"] = niveau réussi. */
const Jeu=(()=>{
 const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const melange=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const N=S=>NIVEAUX[S.lv];
 const okv=(S,x)=>(x.need||[]).every(n=>S.done.includes(n))&&!(x.until||[]).some(n=>S.done.includes(n));
 const parent=k=>{for(const n of NIVEAUX)for(const a of n.acts){let r=a.ret;while(r){if(r.k===k)return a;r=r.ret}}return null};
 const nomDe=(S,k)=>{for(const n of NIVEAUX){const a=n.acts.find(x=>x.k===k);if(a)return "« "+a.t+" »"}const p=parent(k);if(!p)return k;
  return S.done.includes(p.k)?"attendre la réponse de l’équipier":"« "+p.t+" »"};
 function neuf(seed){return {lv:0,done:[],tap:{},q:[],pen:[],bon:[],tz:{},essai:{},medX:{},wait:null,seq:[],hist:[],nAct:0,fini:0,fin:0,since:null,vit:NIVEAUX[0].vit,sit:NIVEAUX[0].sit,seed:seed||1}}
 function score(S){return 100-S.pen.reduce((s,x)=>s+x.p,0)+S.bon.reduce((s,x)=>s+x.p,0)}
 const analyse=S=>{const x=[["rdsa","choc",["aan","ecart","choc","!ecs","!arr"]],["rdsa2","choc2",["aan2","ecart2","choc2"]]].find(x=>S.done.includes(x[0])&&!S.done.includes(x[1]));return x?x[2]:null};
 function cartes(S){const n=N(S);if(!n||S.fini||S.fin||S.wait)return [];
  /* pendant l'analyse du DSA, tout s'arrête : seules les cartes de l'analyse et du choc restent */
  const ana=analyse(S),garde=k=>!ana||ana.includes(k);
  const A=n.acts.filter(a=>!S.done.includes(a.k)&&okv(S,a)&&garde(a.k)).map(a=>a.k).slice(0,8);
  const r=rnd(S.seed*977+S.nAct*31+S.lv*7+Object.keys(S.tap).length);
  const P=melange(n.pieges.filter(p=>!S.tap[p.k]&&okv(S,p)&&garde("!"+p.k)).map(p=>"!"+p.k),r).slice(0,Math.max(0,8-A.length));
  return melange(A.concat(P),r)}
 function libelle(S,k){const n=N(S);if(k[0]==="!"){const p=n.pieges.find(x=>"!"+x.k===k);return p?p.t:""}const a=n.acts.find(x=>x.k===k);return a?a.t:""}
 function livre(S,r,out){S.done.push(r.k);S.seq.push(r.fx||r.k);if(r.v)S.vit=r.v;if(r.sit)S.sit=r.sit;out.push(...(r.fn?DYN[r.fn](S):r.dia));if(r.doc)S.wait={doc:r.doc,vu:[]};(r.ret?[r.ret]:[]).concat(r.rets||[]).forEach(x=>S.q.push(Object.assign({lv:S.lv},x)))}
 const pret=(S,r)=>(r.wait||[]).every(w=>S.done.includes(w));
 /* le temps passe d'une action : les retours avancent ; un seul arrive à la fois */
 function temps(S,out,nr,k){
  S.q.forEach(r=>{if(pret(S,r))r.n--});if(nr)S.q.push(Object.assign({lv:S.lv},nr));
  if(S.since!=null&&k!=="mas"&&!S.done.includes("mas")&&k!=="bil"){S.since++;if(S.since>=4&&!S.tap["~mt"]){S.tap["~mt"]=1;S.pen.push({k:"n4:mt",p:10,t:"Massage commencé trop tard"});out.push(["A1","« {P}, il faut masser, vite ! »"],["!","w","Massage commencé trop tard : − 10 %"])}}
  if(!S.wait){const i=S.q.findIndex(r=>r.n<=0&&pret(S,r));if(i>=0)livre(S,S.q.splice(i,1)[0],out)}
  coince(S,out);finNiv(S,out)}
 /* plus rien à faire tant qu'un équipier n'a pas répondu : on avance le temps */
 function coince(S,out){let g=0,dit=0;while(!S.wait&&S.q.length&&g++<20){const n=N(S);if(n.acts.every(a=>S.done.includes(a.k)))return;if(n.acts.some(a=>!S.done.includes(a.k)&&okv(S,a)&&(a.after||[]).every(x=>S.done.includes(x))))return;
   const c=S.q.filter(r=>pret(S,r)).sort((a,b)=>(!!a.fn-!!b.fn)||a.n-b.n)[0];if(!c)return;S.q.splice(S.q.indexOf(c),1);if(!c.fn&&!dit++)out.push(["N","Quelques instants plus tard…"]);livre(S,c,out)}}
 function finNiv(S,out){const n=N(S);if(S.wait||S.fini||!n||!n.acts.every(a=>S.done.includes(a.k)))return;
  let dit=0;for(let g=0;g<20&&!S.wait;g++){const c=S.q.filter(r=>!r.cross&&pret(S,r)).sort((a,b)=>a.n-b.n)[0];if(!c)break;S.q.splice(S.q.indexOf(c),1);if(!dit++)out.push(["N","Pendant ce temps…"]);livre(S,c,out)}
  if(S.wait)return;S.fini=1;out.push(["FIN"])}
 function fait(S,a,out){S.done.push(a.k);S.seq.push(a.fx||a.k);S.hist.push(a.c||a.t);S.nAct++;
  out.push(...(a.diaF?DYN[a.diaF](S):(a.alt&&!S.done.includes(a.alt.pas))?a.alt.dia:a.dia));if(a.v)S.vit=a.v;if(a.sit)S.sit=a.sit;if(a.k==="bil")S.since=0;
  temps(S,out,a.ret,a.k);return out}
 function tap(S,k){const n=N(S),out=[];if(!n||S.fini||S.wait)return out;
  const an=analyse(S);if(an&&!an.includes(k))return out;
  if(k[0]==="!"){const p=n.pieges.find(x=>"!"+x.k===k);if(!p||S.tap[p.k])return out;S.tap[p.k]=1;S.nAct++;
   const pts=p.y==="w"?10:p.y==="u"?3:0;if(pts)S.pen.push({k:n.id+":"+p.k,p:pts,t:p.t});if(p.y==="b")S.bon.push({k:p.k,p:5});
   out.push(["?",p.y==="b"?"o":p.y,p.t],...(p.pre||[]),[p.qui||"N",p.rep],["!",p.y,p.y==="b"?p.bt:p.y==="w"?"À éviter : − 10 %":p.y==="u"?"Pas maintenant : − 3 %":"Possible : 0 %"]);
   temps(S,out,null,k);return out}
  const a=n.acts.find(x=>x.k===k);if(!a||S.done.includes(a.k)||!okv(S,a))return out;
  const man=(a.after||[]).filter(x=>!S.done.includes(x));
  if(man.length){if(a.afterPen&&!S.tap["~"+a.k]){S.tap["~"+a.k]=1;S.pen.push({k:n.id+":"+a.k+"-tot",p:10,t:a.t+" (sans écarter)"});out.push(["?","w",a.t],["!","w",a.afterPen+" − 10 %"])}
   out.push(["!","t","D’abord : "+man.map(m=>nomDe(S,m)).join(" ; ")]);return out}
  if(a.med){S.wait={med:a.med,k:a.k};out.push(["MED",a.med]);return out}
  return fait(S,a,out)}
 function choix(S,i){const w=S.wait,out=[];if(!w||!w.med)return out;const o=MEDS[w.med].o[i];if(!o||S.medX[w.med+i])return out;S.essai[w.med]=(S.essai[w.med]||0)+1;
  if(!o.ok){S.medX[w.med+i]=1;S.pen.push({k:"med:"+w.med+":"+i,p:10,t:"Mauvaise prescription : "+o.t});out.push(["?","w",o.t],["N",o.x],["!","w","À éviter : − 10 %"],["MED",w.med]);return out}
  S.wait=null;if(S.essai[w.med]===1&&!S.tz[w.med]){S.bon.push({k:w.med,p:5});out.push(["!","b","⭐ Bonne prescription sans l’aide TAZAR : + 5 %"])}
  else if(S.essai[w.med]===1)out.push(["!","o","Bonne prescription, trouvée avec TAZAR"]);
  return fait(S,N(S).acts.find(x=>x.k===w.k),out)}
 function tazar(S){if(S.wait&&S.wait.med)S.tz[S.wait.med]=1}
 function clic(S,z){const w=S.wait,out=[];if(!w||!w.doc)return out;const r=(DOCZ[w.doc]||{})[z];if(!r)return out;
  if(!w.vu.includes(z))w.vu.push(z);out.push(["N",r.x]);if(!r.ok)return out;
  S.done.push("lu-"+w.doc);S.wait=null;coince(S,out);finNiv(S,out);return out}
 function suivant(S){const out=[];if(!S.fini)return out;S.fini=0;S.lv++;S.since=null;if(S.lv>=NIVEAUX.length){S.fin=1;return out}
  const n=N(S);if(n.avant==="*"){let g=0;while(S.q.length&&g++<20){const c=S.q.filter(r=>pret(S,r)).sort((a,b)=>a.n-b.n)[0]||S.q[0];S.q.splice(S.q.indexOf(c),1);livre(S,c,out)}}
  S.sit=n.sit;if(n.vit!==undefined)S.vit=n.vit;out.push(...(n.intro||[]));return out}
 /* la bonne séquence (replay de l'écran, test) */
 function resoudre(){const S=neuf(1),steps=[];let g=0;
  while(!S.fin&&g++<400){let out,k,lv=S.lv;const n=N(S);
   if(S.fini){out=suivant(S);steps.push({lv:S.lv,k:"→",out,seq:S.seq.slice(),vit:S.vit,sit:S.sit});continue}
   if(S.wait&&S.wait.doc){k="doc";out=clic(S,Object.keys(DOCZ[S.wait.doc]).find(z=>DOCZ[S.wait.doc][z].ok))}
   else if(S.wait&&S.wait.med){k=S.wait.k;out=choix(S,MEDS[S.wait.med].o.findIndex(o=>o.ok))}
   else{const an=analyse(S),a=n.acts.find(a=>!S.done.includes(a.k)&&okv(S,a)&&(!an||an.includes(a.k))&&(a.after||[]).every(x=>S.done.includes(x)));if(!a)throw new Error("bloqué au niveau "+(S.lv+1)+" : "+n.acts.filter(a=>!S.done.includes(a.k)).map(a=>a.k));k=a.k;out=tap(S,k)}
   steps.push({lv,k,out,seq:S.seq.slice(),vit:S.vit,sit:S.sit})}
  return {S,steps}}
 return {neuf,score,cartes,libelle,tap,choix,tazar,clic,suivant,resoudre}})();
if(typeof module!=="undefined")module.exports={NIVEAUX,MEDS,DOCZ,Jeu,remplit,DEBRIEF};
