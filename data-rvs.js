/* ===== Données communes (page formateur + jeu téléphone) ===== */
const N={v:1,c:1,f:1,r:1};
/* Cas : valeurs (1 = normal) et données cachées (le « ? » de l'équation)
   Étape 1 : sit et ask ne décrivent QUE les données hémodynamiques, sans indice clinique (pas de cause, pas de symptôme).
   Étape 2 : une fois le « ? » trouvé, on affiche le mécanisme (t, ans) puis les cas cliniques (CLIN). */
const CASES=[
{id:"uf",t:"UF trop importante, sans compensation",sit:"Une seule donnée a changé : la volémie a baissé. Le cœur ne peut pas accélérer, les vaisseaux ne réagissent pas.",ask:"Que devient la PA ?",val:{v:.6,c:1,f:1,r:1},hide:["pa"],
 ans:"<p><b>La PA baisse.</b> Le cœur se remplit moins, le débit baisse, et rien ne compense : <b>débit ↓ × RVS = → PA ↓</b>.</p><p>Les bêtabloquants empêchent la tachycardie de compensation : la chute arrive plus tôt et sans signe d’alerte.</p>"},
{id:"comp",t:"Hémorragie compensée",sit:"La volémie a baissé, le cœur accélère… et pourtant la PA reste normale.",ask:"Que cache le « ? » ?",val:{v:.6,c:1.05,f:1.3,r:1.3},hide:["r"],
 ans:"<p><b>La vasoconstriction</b> : les vaisseaux se resserrent (RVS ↗) et le cœur accélère. <b>Débit ↓ × RVS ↗ = PA stable.</b></p><p>C’est un piège : la PA est normale mais le patient est en danger. On cherche la vasoconstriction ailleurs : <b>pâleur, extrémités froides, marbrures, tachycardie, bâillements, crampes</b>. Quand elle s’épuise, la PA s’effondre d’un coup.</p>"},
{id:"vaso",t:"Vasodilatation : repas, dialysat chaud, antihypertenseurs",sit:"Volémie et contractilité normales, le cœur accélère un peu. Pourtant la PA baisse.",ask:"Que cache le « ? » ?",val:{v:1,c:1,f:1.15,r:.65},hide:["r"],
 ans:"<p><b>Les vaisseaux se dilatent</b> (RVS ↓) : le sang part vers l’intestin (repas) ou la peau (chaleur). <b>Débit = × RVS ↓ = PA ↓</b>.</p><p>Prévention : pas de repas pendant la séance chez les patients qui font des hypotensions, dialysat moins chaud, antihypertenseurs adaptés.</p>"},
{id:"ana",t:"Choc anaphylactique",sit:"Les vaisseaux sont très dilatés, le cœur bat vite. Mais la PA chute plus que la dilatation seule ne l’explique.",ask:"Que cache le « ? » ?",val:{v:.7,c:1.1,f:1.6,r:.45},hide:["v"],
 ans:"<p><b>La volémie efficace</b> : les vaisseaux deviennent poreux, le plasma fuit dans les tissus (œdème, Quincke). Il y a donc <b>moins de sang dans les tuyaux</b>, même sans saignement.</p><p>D’où les deux traitements : <b>adrénaline</b> (resserre les vaisseaux, soutient le cœur) et <b>remplissage</b> au NaCl 0,9 %.</p>"},
{id:"sep",t:"Sepsis",sit:"Le cœur bat vite, mais la PA s’effondre. Deux données sont cachées.",ask:"Dans quel sens va chacune d’elles ?",val:{v:.7,c:.9,f:1.5,r:.55},hide:["v","r"],
 ans:"<p><b>Volémie ↓ ET RVS ↓</b> : l’infection dilate les vaisseaux et les rend poreux (fuite capillaire). Deux facteurs baissent : <b>PA ↓↓</b>, et la tachycardie ne suffit pas.</p><p>Choc septique : <b>remplissage</b> (volémie) + <b>noradrénaline</b> (RVS) + <b>antibiotiques</b> (la cause).</p>"},
{id:"card",t:"La pompe défaille",sit:"Volume conservé, vaisseaux serrés, cœur rapide… et pourtant la PA baisse.",ask:"Que cache le « ? » ?",val:{v:1.15,c:.4,f:1.45,r:1.15},hide:["c"],
 ans:"<p><b>La contractilité</b> : le cœur ne pompe plus (infarctus, trouble du rythme, tamponnade). Le sang reste en amont et reflue vers les poumons : <b>crépitants, OAP</b>. Remplir aggrave.</p><p>Si le choc cardiogénique est confirmé : la dobutamine renforce la contraction. Elle n’est plus dans le chariot ATIR : elle sera débutée par le SMUR ou en réanimation.</p>"},
{id:"brady",t:"Bradycardie",sit:"Volume, vaisseaux et contractilité presque normaux. Pourtant le débit et la PA chutent.",ask:"Que cache le « ? » ?",val:{v:1,c:.9,f:.47,r:1.15},hide:["f"],
 ans:"<p><b>La fréquence cardiaque</b> : à 35/min, même un cœur qui se remplit bien éjecte trop peu de sang par minute. <b>Débit = volume éjecté × FC</b>.</p><p>Chez le dialysé : penser <b>hyperkaliémie</b> → ECG, calcium, dialyse. Atropine sur prescription (seul médicament de la bradycardie dans le chariot ATIR).</p>"}
];
const CLIN=[
{who:"Mme G, 80 ans",txt:"Diabétique, hypertendue. 2e heure de séance : PA 80/60, malaise sans perte de connaissance.",mech:"Hypovolémie par <b>UF trop importante</b> (refilling insuffisant). Souvent la vasoconstriction compense d’abord, puis lâche.",cases:["comp","uf"]},
{who:"Mr B, sous Coumadine",txt:"Fin de séance : le point veineux de sa FAV saigne encore après 20 min de compression.",mech:"<b>Hémorragie</b> : volémie ↓. Au début, vasoconstriction et tachycardie maintiennent la PA. Si le saignement continue, la PA chute.",cases:["comp","uf"]},
{who:"Mme B, 72 ans",txt:"1re heure de séance : frissons, PA 70/40.",mech:"<b>Sepsis</b> : vasodilatation (RVS ↓) et fuite capillaire (volémie ↓) en même temps.",cases:["sep"]},
{who:"Mme M, 28 ans",txt:"1re heure : démangeaisons, visage rouge, angoisse, PA 60/40.",mech:"<b>Anaphylaxie</b> : vasodilatation massive + fuite capillaire. Adrénaline et remplissage.",cases:["ana"]},
{who:"Mr P, 55 ans",txt:"Gêne au milieu du thorax. S’il se dégrade : sueurs, essoufflement, crépitants, PA basse.",mech:"<b>Défaillance de la pompe</b> (contractilité ↓) : penser infarctus, choc cardiogénique. Remplir aggrave.",cases:["card"]},
{who:"Mr P, un lundi",txt:"Malaise, jambes faibles, séance manquée. ECG : T amples et pointues.",mech:"<b>Bradycardie hyperkaliémique</b> : la FC s’effondre, donc le débit aussi.",cases:["brady"]},
{who:"Un patient qui mange",txt:"Plateau-repas pendant la séance, puis bâillements et hypotension.",mech:"<b>Vasodilatation digestive</b> (RVS ↓) : le sang part vers l’intestin.",cases:["vaso"]},
{who:"Un patient sous bêtabloquant",txt:"Grosse prise de poids entre deux séances, UF horaire élevée. 3e heure : PA 75/45, FC 68, aucun signe d’alerte avant.",mech:"<b>UF trop rapide</b> : la volémie baisse, et le bêtabloquant empêche le cœur d’accélérer. Rien ne compense : la PA chute.",cases:["uf"]}
];
/* Les termes de l'équation, dans l'ordre des dessins */
const TERMS=[["v","Volémie"],["c","Contractilité"],["f","Fréq. cardiaque"],["r","RVS"],["pa","PA"]];
const TNAME={v:"Volémie",c:"Contractilité",f:"Fréquence cardiaque",r:"RVS (calibre des vaisseaux)",pa:"PA"};
function calc(p){let ves=p.v*p.c;if(p.f>1.5)ves*=Math.max(.55,1-(p.f-1.5)*.6);const d=ves*p.f;const pam=Math.max(20,Math.min(180,93*d*p.r));return{d,pam,pas:Math.round(pam*1.3),pad:Math.round(pam*.85),fc:Math.round(75*p.f)}}
const arr=x=>x<.6?"↓↓":x<.9?"↓":x>1.4?"↗↗":x>1.1?"↗":"=";
/* flèche affichée pour un terme : v, c, f, r, d (débit) ou pa */
function arrowOf(p,k){if(k==="pa"){const m=calc(p).pam;return m<60?"↓↓":m<85?"↓":m>120?"↗↗":m>105?"↗":"="}if(k==="d")return arr(calc(p).d);return arr(p[k])}
const sens=a=>a[0]==="↓"?"d":a[0]==="↗"?"u":"n";
/* bonne réponse (d = baisse, n = normale, u = monte) pour un terme caché */
const dirOf=(c,k)=>sens(arrowOf(c.val,k));
const DIRL={d:"↓ baisse",n:"= normale",u:"↗ monte"};
const clinOf=id=>CLIN.filter(x=>x.cases.includes(id));
