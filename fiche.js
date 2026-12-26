/* Commun à l'atelier (Claude) et à la page des stagiaires (GitHub) : formats, affichage, texte et PDF d'une fiche. */
const FORMATS={
 court:{nom:'Courte',exp:'Aide-mémoire au poste : l\'essentiel, les gestes, quand appeler. Pas de théorie.',ch:['pratique','alerter','verifier','limites'],qz:0,style:'très courte, 3 à 5 éléments par liste, phrases de moins de 15 mots, aucune théorie.'},
 detail:{nom:'Détaillée',exp:'Pour comprendre à fond : mécanisme, conduite pas à pas, pièges, limites des études.',ch:['comprendre','pratique','alerter','pieges','retenir','verifier','limites'],qz:1,style:'complète, pour un infirmier de dialyse : mécanisme, conduite pas à pas, nuances et niveau de preuve.'},
 former:{nom:'Pour former',exp:'Pour le formateur : objectifs, comparaison simple, questions à poser au groupe, mini-cas, quiz.',ch:['objectifs','comprendre','comparaison','pratique','pieges','animer','cas','retenir','verifier','limites'],qz:3,style:'support d\'animation pour un formateur : ce qu\'il doit faire comprendre, comment l\'expliquer, erreurs fréquentes des apprenants.'},
 stag:{nom:'Pour un stagiaire',exp:'À donner : mots expliqués, phrases simples, quoi surveiller, quand appeler l\'infirmier, quiz.',ch:['lexique','comprendre','comparaison','pratique','alerter','pieges','retenir','verifier','limites'],qz:3,style:'pour un étudiant infirmier qui découvre la dialyse : mots simples, chaque terme technique expliqué, ce qu\'il peut observer et transmettre. Il n\'agit jamais seul sur le générateur ni sur les traitements.'}
};
const SECT={
 objectifs:['Objectifs','ul','objectif : à la fin, l\'apprenant sait…'],lexique:['Les mots à connaître','ul','mot : explication simple'],
 comprendre:['Comprendre','p','paragraphe'],comparaison:['Pour se le représenter','p','comparaison de la vie courante, avec sa limite'],
 pratique:['En pratique','ol','étape'],alerter:['Quand appeler','ul','signe : qui prévenir'],pieges:['Pièges','ul','erreur fréquente et pourquoi'],
 animer:['Questions à poser au groupe','ul','question ? Réponse attendue : …'],cas:['Mini-cas','p','cas court (patient fictif), puis question, puis réponse attendue'],
 retenir:['À retenir','ul','point clé'],verifier:['À vérifier avec le protocole du service','w','dose, seuil ou protocole'],limites:['Ce qui reste incertain','ul','point non sourcé ou débattu']
};
const THEMES=['Générateur et circuit','Abord vasculaire','Urgences','Médicaments','Biologie','Surveillance','Autre'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arr=x=>Array.isArray(x)?x:x?[x]:[];
const jour=t=>new Date(t).toLocaleDateString('fr-FR');
const fix=f=>{const o={...f,niveau:FORMATS[f.niveau]?f.niveau:'detail',sources:arr(f.sources),autres:arr(f.autres),quiz:arr(f.quiz),discussion:arr(f.discussion)};for(const k in SECT)o[k]=arr(f[k]).map(String);return o};
const etat=f=>f.relue?'relue le '+jour(f.relue):'à relire';
function ficheHTML(f){
 const T=s=>esc(s).replace(/\[(\d+(?:\s*,\s*\d+)*)\]/g,(m,l)=>l.split(',').map(n=>{const s=f.sources.find(x=>x.n===+n);return s?.ok&&/^https?:/.test(s.url)?`<a class="ref" target="_blank" rel="noopener" href="${esc(s.url)}" aria-label="Source ${+n}">[${+n}]</a>`:`<span class="ref">[${+n}]</span>`}).join(''));
 const li=l=>l.map(x=>`<li>${T(x)}</li>`).join('');
 return`<h2>${esc(f.titre)}</h2><p class="meta">${esc(FORMATS[f.niveau].nom)}, ${esc(f.theme)}, ${etat(f)}</p><p class="bref">${T(f.bref)}</p>`
 +(f.sources.some(s=>s.ok)?'':`<div class="warn"><b>Aucune source confirmée.</b> N'utilise pas cette fiche sans vérifier ailleurs.</div>`)
 +Object.entries(SECT).map(([k,[t,g]])=>!f[k].length?'':`<h3>${t}</h3>`+(g==='p'?f[k].map(x=>`<p>${T(x)}</p>`).join(''):g==='w'?`<div class="warn"><ul>${li(f[k])}</ul></div>`:`<${g}>${li(f[k])}</${g}>`)).join('')
 +(f.sources.length?`<h3>Sources</h3><ul class="src">${f.sources.map(s=>`<li>[${esc(s.n)}] ${s.ok&&/^https?:/.test(s.url)?`<a target="_blank" rel="noopener" href="${esc(s.url)}">${esc(s.titre)}</a>`:esc(s.titre)}<small>${esc([s.organisme,s.annee||'année non indiquée'].filter(Boolean).join(', '))}${s.ok?'':'. Citée par l\'IA mais absente de sa recherche : à ne pas utiliser sans la retrouver.'}</small></li>`).join('')}</ul>`:'')
 +(f.autres.length?`<h3>Autres pages consultées</h3><ul>${f.autres.filter(s=>/^https?:/.test(s.url)).map(s=>`<li><a target="_blank" rel="noopener" href="${esc(s.url)}">${esc(s.titre)}</a></li>`).join('')}</ul>`:'')
 +(f.quiz.length?`<h3>Vérifie-toi</h3>${f.quiz.map((q,j)=>`<div class="qz"><p>${esc(q.question)}</p><div class="opts">${arr(q.choix).map((c,i)=>`<button type="button" data-q="${j}" data-o="${i}">${esc(c)}</button>`).join('')}</div><p class="exp" role="status"></p></div>`).join('')}`:'');
}
function ficheQuiz(el,f){el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const q=f.quiz[+b.dataset.q],i=+b.dataset.o,g=q.bonne,z=b.closest('.qz');z.querySelectorAll('[data-o]').forEach((x,j)=>x.className=j===g?'ok':j===i?'ko':'');z.querySelector('.exp').textContent=(i===g?'Exact. ':'Non, la bonne réponse est « '+q.choix[g]+' ». ')+q.explication})}
const pied=f=>'Fiche rédigée avec une IA, '+etat(f)+'. Le protocole du service et la prescription médicale priment.';
const srcTxt=s=>`[${s.n}] ${[s.titre,s.organisme,s.annee].filter(Boolean).join(', ')} ${s.ok?s.url:'(non confirmée)'}`;
function ficheTexte(f){return`${f.titre}\n${FORMATS[f.niveau].nom}, ${etat(f)}\n\n${f.bref}\n`+Object.entries(SECT).map(([k,[t]])=>f[k].length?`\n${t.toUpperCase()}\n${f[k].map(x=>'- '+x).join('\n')}\n`:'').join('')+(f.sources.length?`\nSOURCES\n${f.sources.map(srcTxt).join('\n')}\n`:'')+'\n'+pied(f)}
/* Les polices du PDF ne connaissent que l'alphabet latin : on écrit les autres signes en toutes lettres, jamais en silence. */
const latin=s=>String(s).replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/œ/g,'oe').replace(/Œ/g,'Oe').replace(/[–—−‑]/g,'-').replace(/⁻/g,'-').replace(/⁺/g,'+').replace(/≥/g,'>= ').replace(/≤/g,'<= ').replace(/≈/g,'environ ').replace(/→/g,'->').replace(/↑/g,'hausse ').replace(/↓/g,'baisse ').replace(/Δ/g,'delta ').replace(/α/g,'alpha').replace(/β/g,'bêta').replace(/[µμ]/g,'\u0001').normalize('NFKC').replace(/⁄/g,'/').replace(/\u0001/g,'µ').replace(/•/g,'-').replace(/[^\n\x20-\x7e\u00a0-\u00ff]/g,'[?]');
async function fichePDF(f){
 if(!window.jspdf)await new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=ok;s.onerror=()=>{s.remove();ko(Error('pdf'))};document.head.append(s)});
 const d=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),L=18,W=174;let y=20;
 const w=(t,{s=11,b=0,c=[38,10,16],x=0,ap=2}={})=>{d.setFont('helvetica',b?'bold':'normal');d.setFontSize(s);const h=s*.46;for(const l of d.splitTextToSize(latin(t),W-x)){if(y+h>278){d.addPage();y=20;d.setFont('helvetica',b?'bold':'normal');d.setFontSize(s)}d.setTextColor(...c);d.text(l,L+x,y);y+=h}y+=ap};
 const H=t=>{if(y>262){d.addPage();y=20}y+=3;w(t,{s:13,b:1,c:[163,20,43],ap:1})};
 w(f.titre,{s:20,b:1,ap:2});w(`${FORMATS[f.niveau].nom} - ${f.theme} - ${etat(f)}`,{s:10,c:[109,74,81],ap:3});
 if(!f.relue)w('À RELIRE : cette fiche n\'a pas encore été relue par un formateur.',{b:1,c:[163,20,43],ap:3});
 w(f.bref,{s:12.5,b:1,ap:2});
 for(const[k,[t,g]]of Object.entries(SECT))if(f[k].length){H(t);f[k].forEach((x,i)=>{if(g==='p')w(x);else{const p=y+5>278;if(p){d.addPage();y=20}d.setFont('helvetica','bold');d.setFontSize(11);d.setTextColor(163,20,43);d.text(g==='ol'?i+1+'.':'-',L,y);w(x,{x:7,ap:1.4})}})}
 if(f.quiz.length){H('Vérifie-toi');f.quiz.forEach((q,i)=>{w(`${i+1}. ${q.question}`,{b:1,ap:1});arr(q.choix).forEach((c,j)=>w(`${'ABCDEF'[j]}. ${c}`,{x:7,ap:.6}));y+=2})}
 if(f.sources.length){H('Sources');f.sources.forEach(s=>w(srcTxt(s),{s:9,ap:1.2}))}
 if(f.quiz.length){H('Réponses');f.quiz.forEach((q,i)=>w(`${i+1}. ${'ABCDEF'[q.bonne]} : ${q.choix[q.bonne]} ${q.explication}`,{s:10}))}
 const n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);d.setFont('helvetica','normal');d.setFontSize(8.5);d.setTextColor(109,74,81);d.text(latin(pied(f)),L,289);d.text(`${i}/${n}`,L+W,289,{align:'right'})}
 return d.output('blob');
}
const fichier=f=>'Fiche '+f.titre.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,' ').trim().slice(0,60)+'.pdf';
