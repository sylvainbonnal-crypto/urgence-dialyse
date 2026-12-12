/* ===== Données communes (page formateur rvs.html + jeu téléphone jeu-rvs.html) =====
   13/12/2026 : simplifié = les 4 cas de la diapo 8 « À vous de jouer » (partie 1 du module 1).
   L'équation : PA = débit cardiaque × RVS. Le débit et les RVS sont donnés, on cherche la PA (le « ? »).
   Une fois la PA trouvée : la cause (comme dans la diapo), l'explication, puis le cas clinique. */
/* N : patient normal. d = débit, r = RVS ; v (volémie) et f (fréquence cardiaque) servent seulement au dessin */
const N={d:1,r:1,v:1,f:1};
/* ar : les flèches de la diapo ; vol : précision sous le débit ; val : valeurs de l'animation (fin du cas) */
const CASES=[
{id:"uf",t:"UF / hémorragie",sit:"Le débit cardiaque baisse, parce que la volémie baisse. Les vaisseaux ne changent pas.",ask:"Que devient la PA ?",
 ar:{d:"↓",r:"=",pa:"↓"},vol:"↓ volémie",val:{d:.65,r:1,v:.6,f:1},
 ans:"<p><b>Débit ↓ × RVS = → PA ↓.</b> Il y a moins de sang dans les vaisseaux : le cœur se remplit moins, le débit baisse, et rien ne compense.</p><p>Causes : <b>UF trop importante</b> (le refilling ne suit pas) ou <b>hémorragie</b>.</p>"},
{id:"comp",t:"UF / hémorragie compensée",sit:"Le débit cardiaque baisse, parce que la volémie baisse. Mais les vaisseaux se resserrent.",ask:"Que devient la PA ?",
 ar:{d:"↓",r:"↗",pa:"="},vol:"↓ volémie",val:{d:.72,r:1.39,v:.6,f:1.3},
 ans:"<p><b>Débit ↓ × RVS ↗ → PA stable.</b> Le corps se défend : les vaisseaux se resserrent (vasoconstriction) et le cœur accélère.</p><p><b>Piège</b> : la PA est normale, mais le patient est en danger. Les signes sont ailleurs : pâleur, extrémités froides, marbrures, tachycardie, bâillements, crampes. Quand la compensation lâche, la PA chute d’un coup.</p>"},
{id:"vaso",t:"Digestion / anaphylaxie",sit:"Le débit cardiaque ne change pas. Les vaisseaux se dilatent.",ask:"Que devient la PA ?",
 ar:{d:"=",r:"↓",pa:"↓"},vol:"",val:{d:1,r:.65,v:1,f:1.1},
 ans:"<p><b>Débit = × RVS ↓ → PA ↓.</b> Le sang « s’étale » dans des vaisseaux trop larges.</p><p>Causes : <b>repas pendant la séance</b> (le sang part vers l’intestin), dialysat trop chaud, antihypertenseurs, réaction au dialyseur, <b>anaphylaxie</b>. Dans l’anaphylaxie grave, une fuite de plasma s’ajoute : on se rapproche du sepsis.</p>"},
{id:"sep",t:"Sepsis",sit:"Le débit cardiaque baisse, parce que la volémie baisse. Et les vaisseaux se dilatent.",ask:"Que devient la PA ?",
 ar:{d:"↓",r:"↓",pa:"↓↓"},vol:"↓ volémie",val:{d:.65,r:.55,v:.7,f:1.4},
 ans:"<p><b>Débit ↓ × RVS ↓ → PA ↓↓.</b> Deux facteurs baissent en même temps : la PA s’effondre, et le cœur qui accélère ne suffit pas.</p><p>L’infection dilate les vaisseaux et les rend poreux (fuite capillaire). Traitement : <b>remplissage</b> + <b>noradrénaline</b> + <b>antibiotiques</b>.</p>"}
];
CASES.forEach(c=>c.hide=["pa"]);
const CLIN=[
{who:"Mme G, 80 ans",txt:"Diabétique, hypertendue. 2e heure de séance : PA 80/60, malaise sans perte de connaissance.",mech:"<b>UF trop importante</b> : le refilling ne suit pas, la volémie baisse.",cases:["uf"]},
{who:"Mr B, sous Coumadine",txt:"Fin de séance : le point de ponction de sa FAV saigne encore après 20 min de compression. PA normale, mais il est pâle et son cœur bat vite.",mech:"<b>Hémorragie compensée</b> : vasoconstriction et tachycardie maintiennent la PA… pour l’instant.",cases:["comp"]},
{who:"Un patient qui mange",txt:"Plateau-repas pendant la séance, puis bâillements et hypotension.",mech:"<b>Digestion</b> : les vaisseaux de l’intestin se dilatent (RVS ↓).",cases:["vaso"]},
{who:"Mme M, 28 ans",txt:"1re heure : démangeaisons, visage rouge, angoisse, PA 60/40.",mech:"<b>Anaphylaxie</b> : vasodilatation massive. Adrénaline et remplissage.",cases:["vaso"]},
{who:"Mme B, 72 ans",txt:"1re heure de séance : frissons, PA 70/40.",mech:"<b>Sepsis</b> : vasodilatation (RVS ↓) et fuite capillaire (volémie ↓) en même temps.",cases:["sep"]}
];
/* Les termes de l'équation, dans l'ordre */
const TERMS=[["d","Débit cardiaque"],["r","RVS"],["pa","PA"]];
const TNAME={d:"Débit cardiaque",r:"RVS (calibre des vaisseaux)",pa:"La PA"};
/* PA pour l'animation (mmHg) */
function calc(p){const pam=Math.max(20,Math.min(180,93*p.d*p.r));return{d:p.d,pam,pas:Math.round(pam*1.3),pad:Math.round(pam*.85),fc:Math.round(75*p.f)}}
/* flèche affichée pendant l'animation : « = » au début, la flèche du cas une fois la situation installée */
const arrowAt=(c,k,e)=>e<.5?"=":c.ar[k];
const sens=a=>a[0]==="↓"?"d":a[0]==="↗"?"u":"n";
/* réponses possibles pour la PA et bonne réponse */
const DIRL={u:"↗ monte",n:"= stable",d:"↓ baisse",dd:"↓↓ s’effondre"};
const SENS={"↗":"u","=":"n","↓":"d","↓↓":"dd"};
const dirOf=(c,k)=>SENS[c.ar[k]];
const clinOf=id=>CLIN.filter(x=>x.cases.includes(id));
