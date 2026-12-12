/* ===== Jeu « Quel traitement pour quel choc ? » (module 1, partie 1, diapo 13) =====
   CHOCS : les 4 colonnes de la diapo, dans l'ordre. ok = les cartes attendues (celles de la diapo).
   CARTES : t = texte de la carte, d = petite précision.
     non = explication si la carte est posée sous un choc où elle n'a rien à faire (−1 point)
     bof = { choc: explication } : pas sur la diapo mais pas faux non plus (0 point)
   Score : +1 par bonne carte, −1 par carte fausse, 0 si « bof ». Maximum = 19, + 1 point de vitesse (écran, à la révélation finale) pour l’équipe qui termine la première. */
window.CHOCS=[
 {id:"hyp",t:"Choc hypovolémique",s:"hémorragique",ic:"🩸",
  ok:["remp","transf","hemo","nora","o2"],
  piste:"Il manque du sang : que faut-il remettre dans les vaisseaux, et comment arrêter la perte ?"},
 {id:"sep",t:"Choc septique",s:"infection",ic:"🦠",
  ok:["remp","foyer","atb","nora","o2"],
  piste:"Une infection et des vaisseaux trop dilatés (RVS ↓) : trouver la cause, la traiter, resserrer les vaisseaux."},
 {id:"car",t:"Choc cardiogénique",s:"la pompe",ic:"🫀",
  ok:["dobu","spec","prud","nora","o2"],
  piste:"Le cœur pompe mal : le renforcer, traiter ce qui l’a abîmé, et ne pas le noyer."},
 {id:"ana",t:"Choc anaphylactique",s:"allergie",ic:"🐝",
  ok:["remp","allerg","adre","o2"],
  piste:"Une allergie grave : supprimer la cause, et donner le médicament qui sauve."}
];
window.CARTES=[
 {id:"remp",t:"Remplissage",d:"NaCl 0,9 % ou soluté on-line",
  non:"Le cœur est en panne : trop remplir peut provoquer un OAP. Sur la diapo : « prudence sur le remplissage »."},
 {id:"transf",t:"Transfusion",d:"culots globulaires",
  non:"La transfusion remplace le sang perdu : elle est pour le choc hémorragique."},
 {id:"hemo",t:"Contrôle de l’hémorragie",d:"compression, restitution",
  non:"Seulement s’il y a un saignement : c’est le choc hémorragique."},
 {id:"nora",t:"Noradrénaline",d:"resserre les vaisseaux",
  bof:{ana:"Possible en réanimation si l’adrénaline ne suffit pas, mais ce qui sauve dans l’anaphylaxie, c’est l’adrénaline."}},
 {id:"o2",t:"O₂ (si besoin)",d:"lunettes ou masque"},
 {id:"foyer",t:"Recherche du foyer",d:"d’où vient l’infection ?",
  non:"On cherche un foyer quand on pense à une infection : c’est le choc septique."},
 {id:"atb",t:"Antibiothérapie",d:"après les prélèvements",
  non:"Les antibiotiques traitent une infection : c’est le choc septique."},
 {id:"dobu",t:"Dobutamine",d:"renforce la contraction",
  non:"La dobutamine fait surtout mieux battre le cœur (contractilité ➚➚➚, diapo 14) : elle est pour le choc cardiogénique.",
  bof:{sep:"Parfois ajoutée en réanimation si le cœur faiblit aussi, mais elle n’est pas sur la diapo pour le choc septique."}},
 {id:"spec",t:"Coronarographie",d:"déboucher l’artère du cœur",
  non:"La coronarographie traite la cause du choc cardiogénique quand c’est un infarctus : on débouche l’artère coronaire."},
 {id:"prud",t:"Prudence sur le remplissage",d:"ne pas noyer le cœur",
  non:"Ici il faut au contraire remplir : le problème n’est pas le cœur."},
 {id:"allerg",t:"Arrêt de l’allergène",d:"en dialyse : stop dialyse sans restituer",
  non:"Seulement si une allergie est en cause : c’est le choc anaphylactique."},
 {id:"adre",t:"Adrénaline",d:"Anapen 300 µg IM",
  non:"Sur la diapo, l’adrénaline est le traitement du choc anaphylactique. Pour remonter la pression dans les autres chocs, on utilise la noradrénaline."},
 /* cartes pièges (aucune n'est sur la diapo 13) */
 {id:"hea",t:"Macromolécules",d:"Voluven, Plasmion",
  non:"Pas en première intention (diapo 15) : on remplit avec du sérum physiologique ou le soluté on-line."},
 {id:"nati",t:"Natispray",d:"trinitrine",
  non:"La trinitrine fait baisser la pression artérielle : dangereuse en état de choc."},
 {id:"isu",t:"Isuprel",d:"isoprénaline",
  non:"L’isoprénaline fait chuter les résistances vasculaires (RVS ⬊⬊⬊, diapo 14) : la PA baisse encore.",
  bof:{car:"Utilisé pour certaines bradycardies, mais ce n’est pas le traitement du choc cardiogénique de la diapo."}},
 {id:"gluca",t:"Gluconate de calcium",d:"stabilise la membrane",
  non:"Le calcium, c’est pour l’hyperkaliémie menaçante (diapo 42), pas pour le choc."}
];
window.CARTE=Object.fromEntries(CARTES.map(c=>[c.id,c]));
window.MAXSCORE=CHOCS.reduce((n,c)=>n+c.ok.length,0);
/* verdict d'une carte posée sous un choc : "ok" | "bof" | "non" */
window.verdict=(ch,id)=>{const c=CHOCS.find(x=>x.id===ch),k=CARTE[id];if(!c||!k)return "non";if(c.ok.includes(id))return "ok";if(k.bof&&k.bof[ch])return "bof";return "non"};
window.pourquoi=(ch,id)=>{const k=CARTE[id]||{},v=verdict(ch,id);return v==="bof"?k.bof[ch]:v==="non"?(k.non||""):""};
/* P = {hyp:[ids],sep:[…],car:[…],ana:[…]} ; n = nombre de colonnes révélées (4 = tout) */
window.score=(P,n)=>{let s=0,ok=0,non=0;CHOCS.slice(0,n==null?4:n).forEach(c=>(P[c.id]||[]).forEach(id=>{const v=verdict(c.id,id);if(v==="ok"){s++;ok++}else if(v==="non"){s--;non++}}));return {s,ok,non}};
window.EQUIPES={R:{n:"Équipe rouge",c:"#d2302a"},B:{n:"Équipe bleue",c:"#2b7bbb"}};
