/**
 * Liste commune de l'espace formateur — gestes d'urgence en dialyse (ATIR)
 *
 * INSTALLATION (une seule fois) :
 * 1. Dans le tableau Google : Extensions > Apps Script.
 * 2. Effacez tout, collez ce fichier, puis changez la CLÉ ci-dessous (un mot de passe à vous).
 * 3. Enregistrez (disquette), puis Déployer > Nouveau déploiement > type « Application Web » :
 *      Exécuter en tant que : Moi      Qui a accès : Tout le monde
 *    Autorisez l'accès quand Google le demande.
 * 4. Copiez l'adresse « URL de l'application Web » (elle finit par /exec).
 * 5. Espace formateur > Sauvegarde > Liste commune : collez l'adresse et la clé, puis « Connecter ».
 *
 * Sans la clé, personne ne peut lire ni modifier la liste.
 * Les onglets Salariés, Formations et Participants sont refaits à chaque changement : ne les modifiez pas à la main
 * (vos changements seraient effacés). Modifiez la liste depuis l'espace formateur.
 * Onglet « Évaluations » : les évaluations de fin de formation remplies sur téléphone (une ligne par apprenant).
 * Onglet « À faire » : les listes À faire des formateurs (module 1, module 2, générale), refait à chaque changement.
 * Onglet « Scénarios » : les scénarios de l'éditeur du simulateur iM60 (résumé, refait à chaque changement).
 *   Le contenu complet est dans l'onglet caché « _scenarios » (une ligne par scénario).
 * Onglets « Simulateur · Séances » et « Simulateur · Chronologie » : le débriefing des formations jouées sur le
 *   simulateur iM60 (une formation = un module commencé puis terminé sur la télécommande). Notes vocales surlignées en rouge.
 *   Le contenu complet est dans l'onglet caché « _simu » (une ligne par formation).
 * Onglet « Émargement » : la fiche de présence signée sur téléphone (une ligne par personne et par demi-journée ;
 *   la signature est rangée en image, texte « data:image/png… », lue par la page emargement.html pour le PDF).
 * Quiz (module 1 ou 2) fini depuis le lien du mail : la date « Quiz reçu » du participant se remplit seule.
 * Onglet caché « _suivi » : où en est chaque formation (mails envoyés, heure de fin), partagé entre les appareils des formateurs.
 * Version du 31/12/2026 (13, Médecins ; plus de « Formation complète »). Après une modification de ce fichier : Déployer > Gérer les déploiements > crayon > Version : nouvelle version.
 */
const CLE = 'CHANGEZ-MOI';

const uid=()=>Utilities.getUuid().replace(/-/g,'').slice(0,9);
const nrm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[^a-z]/g,"");
const okMail=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const okD=s=>/^\d{4}-\d\d-\d\d$/.test(s||"")?s:"",okI=s=>/^\w{1,12}$/.test(s||"")?s:"";
const same=(a,b)=>nrm(a.p)===nrm(b.p)&&nrm(a.n)===nrm(b.n);
/* ===== COMMUN : identique dans la page et dans le programme Google (Apps Script) ===== */
/* tout ce qui arrive (fichier, lien, Google) est vérifié avant d'entrer dans la liste */
function propre(o){const t=(v,k)=>String(v==null?"":v).slice(0,k),num=v=>Number.isFinite(v)?v:0,pers=x=>({id:okI(x&&x.id)||uid(),p:t(x&&x.p,20).trim(),n:t(x&&x.n,30).trim(),e:okMail(t(x&&x.e,90))?x.e:"",r:x&&["agent","med"].includes(x.r)?x.r:"ide"});
 if(!o||!Array.isArray(o.s)||!Array.isArray(o.l))throw 0;
 return {cur:okI(o.cur),x:(Array.isArray(o.x)?o.x:[]).filter(z=>z&&okI(z.id)&&Number.isFinite(z.t)).slice(0,5000).map(z=>({id:z.id,t:z.t})),
  s:o.s.slice(0,2000).map(x=>Object.assign(pers(x),{u:num(x&&x.u),dep:okD(x&&x.dep)},typeof x.ce==="string"?{ce:t(x.ce,40).replace(/^[=+@-]+/,"").trim()}:{})).filter(x=>x.p),
  l:o.l.slice(0,1000).filter(f=>f&&okI(f.id)&&okD(f.d)&&Array.isArray(f.p)).map(f=>({id:f.id,d:f.d,q:okD(f.q),qs:okD(f.qs),t:/^https?:/i.test(f.t||"")?"":t(f.t,40),fo:/^https?:/i.test(f.fo||"")?"":t(f.fo,60),m:["1","2"].includes(f.m)?f.m:"",u:num(f.u),p:f.p.slice(0,200).map(x=>Object.assign(pers(x),{q1:okD(x&&x.q1),q2:okD(x&&x.q2),qe:okD(x&&x.qe)})).filter(x=>x.p)}))}}
/* fusion de B dans A : la fiche modifiée le plus récemment gagne ; rien n'est effacé, sauf ce qui a été retiré exprès (A.x) */
function fusionner(A,B){A.s=A.s||[];A.l=A.l||[];A.x=A.x||[];const M={};
 (B.x||[]).forEach(z=>{const y=A.x.find(w=>w.id===z.id);if(!y)A.x.push(z);else if(z.t>y.t)y.t=z.t});
 B.s.forEach(b=>{const a=A.s.find(x=>x.id===b.id)||A.s.find(x=>same(x,b));if(!a){A.s.push(b);M[b.id]=b.id;return}M[b.id]=a.id;const e=a.e;if(b.u>(a.u||0))Object.assign(a,b,{id:a.id,e:b.e||e});else if(!a.e)a.e=b.e});
 B.l.forEach(b=>{b.p.forEach(x=>x.id=M[x.id]||x.id);const a=A.l.find(x=>x.id===b.id);if(!a){A.l.push(b);return}const au=a.u||0,bu=b.u||0;
  if(bu>au)Object.assign(a,{d:b.d,q:b.q,qs:b.qs,t:b.t,m:b.m,fo:b.fo,u:b.u,p:b.p});
  else if(bu===au)b.p.forEach(x=>{const y=a.p.find(z=>z.id===x.id);if(!y)a.p.push(x);else["q1","q2","qe"].forEach(k=>{y[k]=y[k]||x[k]||""})})});
 const X={};A.x.forEach(z=>X[z.id]=z.t);
 A.s=A.s.filter(s=>!(X[s.id]>=(s.u||0)));A.l=A.l.filter(f=>!(X[f.id]>=(f.u||0))&&(f.p.length||f.u||f.qs||f.q||f.t));return A}
/* ===== fin COMMUN ===== */


function doGet(e){
  if(!e||!e.parameter||e.parameter.cle!==CLE||CLE==='CHANGEZ-MOI')return rep({ok:false,err:'cle'});
  try{return rep({ok:true,d:lire()})}catch(_){return rep({ok:false,err:'lecture'})}
}
function doPost(e){
  let o;try{o=JSON.parse(e.postData.contents)}catch(_){return rep({ok:false,err:'json'})}
  /* évaluation envoyée par le téléphone d'un apprenant : sans clé, elle ne peut qu'ajouter sa ligne */
  if(o&&o.ev){const L=LockService.getScriptLock();L.waitLock(25000);try{return rep(evaluation(o.ev))}finally{L.releaseLock()}}
  /* signature d'émargement envoyée par un téléphone : sans clé, elle ne peut qu'ajouter (ou refaire) sa ligne */
  if(o&&o.em){const L=LockService.getScriptLock();L.waitLock(25000);try{return rep(emargement(o.em))}finally{L.releaseLock()}}
  /* quiz fini depuis le lien du mail : sans clé, il ne peut que noter la date « reçu » de ce participant */
  if(o&&o.qz){const L=LockService.getScriptLock();L.waitLock(25000);try{return rep(quizRecu(o.qz))}finally{L.releaseLock()}}
  if(!o||o.cle!==CLE||CLE==='CHANGEZ-MOI')return rep({ok:false,err:'cle'});
  if(o.lireEv)return rep({ok:true,ev:lireEv(String(o.lireEv))});
  if(o.lireEm)return rep({ok:true,em:lireEm(String(o.lireEm))});
  if(o.lireSim)return rep({ok:true,sim:lireSim(o.lireSim)});
  if(o.suivi){const L=LockService.getScriptLock();L.waitLock(25000);try{return rep(suivi(o.suivi))}finally{L.releaseLock()}}
  if(o.supEm){const L=LockService.getScriptLock();L.waitLock(25000);try{return rep(supEm(o.supEm))}finally{L.releaseLock()}}
  if(o.deb){const L=LockService.getScriptLock();L.waitLock(25000);try{return rep(debriefings(o.deb))}finally{L.releaseLock()}}
  if(o.sc){const L=LockService.getScriptLock();L.waitLock(25000);try{return rep(scenarios(o.sc))}finally{L.releaseLock()}}
  if(o.af){const L=LockService.getScriptLock();L.waitLock(25000);try{
    let A;try{A=lireAF()}catch(_){return rep({ok:false,err:'lecture'})}
    const avant=JSON.stringify(A);A=fusionAF(A,okAF(o.af));if(JSON.stringify(A)!==avant)ecrireAF(A);
    return rep({ok:true,af:A});
  }finally{L.releaseLock()}}
  const L=LockService.getScriptLock();L.waitLock(25000);
  try{
    let D;try{D=lire()}catch(_){return rep({ok:false,err:'lecture'})}
    const avant=JSON.stringify(D);
    if(o.d)fusionner(D,propre(o.d));
    if(JSON.stringify(D)!==avant)ecrire(D);
    return rep({ok:true,d:D,ce:1,me:1});
  }finally{L.releaseLock()}
}
const rep=o=>ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const feuille=n=>{const ss=SpreadsheetApp.getActiveSpreadsheet();return ss.getSheetByName(n)||ss.insertSheet(n)};
function lire(){
  const sh=SpreadsheetApp.getActiveSpreadsheet().getSheetByName('_donnees');
  if(!sh||sh.getLastRow()<1)return {s:[],l:[],x:[]};
  /* chaque morceau commence par « | » pour que Google ne le prenne jamais pour une formule ou un nombre */
  const v=sh.getRange(1,1,sh.getLastRow(),1).getValues().map(r=>String(r[0])),j=v.map(x=>x.charAt(0)==='|'?x.slice(1):x).join('');
  if(!j.trim())return {s:[],l:[],x:[]};
  /* si la liste ne se relit pas, on s'arrête : on n'écrit jamais par-dessus */
  let D;try{D=propre(JSON.parse(j))}catch(_){throw new Error('lecture')}
  delete D.cur;return D;
}
function ecrire(D){
  const j=JSON.stringify({s:D.s,l:D.l,x:D.x}),parts=[];for(let i=0;i<j.length;i+=40000)parts.push(['|'+j.slice(i,i+40000)]);
  const sh=feuille('_donnees');sh.clear();sh.getRange(1,1,parts.length,1).setNumberFormat('@').setValues(parts);if(!sh.isSheetHidden())sh.hideSheet();
  const fr=d=>d?d.split('-').reverse().join('/'):'',pro=r=>r==='agent'?'Agent':r==='med'?'Médecin':'Infirmier(e)';
  /* même règle que modN dans la page : avant novembre 2026, une formation sans module noté = module 1 */
  const mod=f=>{const z=(f.t||'').match(/module\s*([12])/i);return f.m?'Module '+f.m:z?'Module '+z[1]:f.d<'2026-11-01'?'Module 1':'Modules 1 et 2'};
  const L=D.l.slice().sort((a,b)=>b.d.localeCompare(a.d)),de=s=>L.filter(f=>f.p.some(p=>p.id===s.id));
  tableau('Salariés',['Nom','Prénom','E-mail','Profil','Centre','Statut','Dernière formation','Toutes les formations'],
    D.s.slice().sort((a,b)=>(a.n+a.p).localeCompare(b.n+b.p,'fr')).map(s=>{const F=de(s);return [s.n,s.p,s.e,pro(s.r),s.ce||'',s.dep?'Parti le '+fr(s.dep):'Présent',F[0]?fr(F[0].d)+' · '+mod(F[0]):'',F.map(f=>fr(f.d)+' '+mod(f)).join(' ; ')]}));
  tableau('Formations',['Date','Nom','Module','Formateurs','Participants','Quiz envoyé le','Quiz reçus'],
    L.map(f=>{const M=f.m?[f.m]:['1','2'],ok=f.p.filter(p=>(p.r==='agent'&&!f.m?['2']:M).every(m=>p['q'+m])).length;return [fr(f.d),f.t,mod(f),f.fo,String(f.p.length),fr(f.qs),ok+' / '+f.p.length]}));
  tableau('Participants',['Date','Formation','Formateurs','Nom','Prénom','Profil','Quiz envoyé','Quiz module 1 reçu','Quiz module 2 reçu'],
    [].concat(...L.map(f=>f.p.map(p=>[fr(f.d),f.t||mod(f),f.fo,p.n,p.p,pro((D.s.find(s=>s.id===p.id)||p).r),fr(p.qe||f.qs),fr(p.q1),fr(p.q2)]))));
}
function tableau(n,h,rows){
  const sh=feuille(n),v=[h].concat(rows);sh.clear();
  sh.getRange(1,1,v.length,h.length).setNumberFormat('@').setValues(v);
  sh.setFrozenRows(1);sh.getRange(1,1,1,h.length).setFontWeight('bold').setBackground('#dbe8f2');
  sh.getRange(1,1,v.length,h.length).setWrap(false);
}

/* ===== Évaluations de fin de formation ===== */
const QEV=10,TETE_EV=['Reçue le','Formation','Date de la formation','Module','Formateurs','Nom',
 'Conditions matérielles','Composition du groupe','Transposable à mon poste','Suffisant pour progresser','Supports utiles pour apprendre','Supports remis utiles',
 'Durée adaptée','Progression adaptée','Formateur transmet','Formateur mobilise','Moyenne /5','Points forts','Propositions d’amélioration'];
function evaluation(e){
  /* texte seul : jamais une formule */
  const t=(v,k)=>{const s=String(v==null?'':v).replace(/[\u0000-\u0008\u000b-\u001f]/g,'').slice(0,k).trim();return /^[=+\-@']/.test(s)?"'"+s:s};
  if(!e||!okI(e.f)||!okD(e.d)||!Array.isArray(e.r)||e.r.length!==QEV)return {ok:false,err:'json'};
  const R=e.r.map(Number);if(R.some(x=>!(x>=1&&x<=5&&Math.round(x)===x)))return {ok:false,err:'json'};
  const nom=t(e.nom,60);if(!nom)return {ok:false,err:'json'};
  const moy=(Math.round(R.reduce((a,b)=>a+b,0)/QEV*10)/10).toFixed(1).replace('.',',');
  const ligne=[Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'dd/MM/yyyy HH:mm'),e.f,e.d.split('-').reverse().join('/'),
    e.m==='1'||e.m==='2'?'Module '+e.m:'Modules 1 et 2',t(e.fo,60),nom].concat(R.map(String),[moy,t(e.pf,2000),t(e.am,2000)]);
  const sh=feuille('Évaluations');
  if(sh.getLastRow()<1){sh.getRange(1,1,1,TETE_EV.length).setValues([TETE_EV]).setFontWeight('bold').setBackground('#dbe8f2');sh.setFrozenRows(1)}
  /* la même personne renvoie pour la même formation : on remplace sa ligne */
  let r=sh.getLastRow()+1;
  if(sh.getLastRow()>1){const v=sh.getRange(2,1,sh.getLastRow()-1,6).getValues();const i=v.findIndex(x=>String(x[1])===e.f&&nrm(String(x[5]).replace(/^'/,''))===nrm(nom.replace(/^'/,'')));if(i>=0)r=i+2}
  sh.getRange(r,1,1,ligne.length).setNumberFormat('@').setValues([ligne]);
  return {ok:true};
}
/* { qz:{f, id, p, e, m, s} } : formation, participant (id, sinon e-mail, sinon prénom unique), module, score.
   Ne fait que remplir q1 ou q2 s'il est vide ; rien d'autre n'est modifié. */
function quizRecu(q){
  if(!q||!okI(q.f)||(q.m!=='1'&&q.m!=='2'))return {ok:false,err:'json'};
  let D;try{D=lire()}catch(_){return {ok:false,err:'lecture'}}
  const f=D.l.find(x=>x.id===q.f);if(!f)return {ok:false,err:'formation'};
  const e=String(q.e||'').trim().toLowerCase(),pr=nrm(q.p);
  let x=okI(q.id)&&f.p.find(y=>y.id===q.id);
  if(!x&&e)x=f.p.find(y=>(y.e||'').toLowerCase()===e);
  if(!x&&pr){const L=f.p.filter(y=>nrm(y.p)===pr);if(L.length===1)x=L[0]}
  if(!x)return {ok:false,err:'personne'};
  const k='q'+q.m;if(x[k])return {ok:true,deja:true};
  x[k]=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyy-MM-dd');f.u=Date.now();
  /* on garde la liste telle quelle, sauf cette date */
  ecrire(D);return {ok:true};
}
/* ===== Suivi des formations (12) : { "<formation>": { dir|par|fin: {v, u} } }, la valeur la plus récente gagne.
   Réponse : le suivi réuni, et n = { "<formation>": { em: signatures de participants, ev: évaluations } } ===== */
function okSuivi(o){const R={};if(!o||typeof o!=='object')return R;
  Object.keys(o).slice(0,1000).forEach(f=>{if(!okI(f)||!o[f]||typeof o[f]!=='object')return;['dir','par','fin'].forEach(k=>{const x=o[f][k];if(!x||!Number.isFinite(x.u))return;
    const v=String(x.v||'');if(v&&!/^\d{4}-\d\d-\d\d( \d\d? h \d\d)?$/.test(v))return;(R[f]=R[f]||{})[k]={v:v,u:x.u}})});return R}
function suivi(q){
  const sh=feuille('_suivi');let A={};
  if(sh.getLastRow()>0){const j=sh.getRange(1,1,sh.getLastRow(),1).getValues().map(r=>String(r[0])).map(x=>x.charAt(0)==='|'?x.slice(1):x).join('');
    if(j.trim())try{A=okSuivi(JSON.parse(j))}catch(_){return {ok:false,err:'lecture'}}}
  const avant=JSON.stringify(A),B=okSuivi(q);
  Object.keys(B).forEach(f=>Object.keys(B[f]).forEach(k=>{const a=(A[f]||{})[k];if(!a||B[f][k].u>a.u)(A[f]=A[f]||{})[k]=B[f][k]}));
  const j=JSON.stringify(A);
  if(j!==avant){const P=[];for(let i=0;i<j.length;i+=40000)P.push(['|'+j.slice(i,i+40000)]);sh.clear();sh.getRange(1,1,P.length,1).setNumberFormat('@').setValues(P)}
  if(!sh.isSheetHidden())sh.hideSheet();
  const n={},ss=SpreadsheetApp.getActiveSpreadsheet(),voit={};
  const e=ss.getSheetByName('Émargement');if(e&&e.getLastRow()>1)e.getRange(2,1,e.getLastRow()-1,9).getValues().forEach(x=>{const f=String(x[1]),c=f+'|'+nrm(nuEM(x[8]));if(String(x[7])==='Formateur'||voit[c])return;voit[c]=1;(n[f]=n[f]||{em:0,ev:0}).em++});
  const v=ss.getSheetByName('Évaluations');if(v&&v.getLastRow()>1)v.getRange(2,2,v.getLastRow()-1,1).getValues().forEach(x=>{const f=String(x[0]);(n[f]=n[f]||{em:0,ev:0}).ev++});
  return {ok:true,suivi:A,n:n};
}
function lireEv(fid){
  const sh=SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Évaluations');
  if(!sh||sh.getLastRow()<2)return [];
  return sh.getRange(2,1,sh.getLastRow()-1,TETE_EV.length).getValues().filter(x=>String(x[1])===fid)
    .map(x=>({le:String(x[0]),nom:String(x[5]).replace(/^'/,''),r:x.slice(6,16).map(Number),pf:String(x[17]).replace(/^'/,''),am:String(x[18]).replace(/^'/,'')}));
}

/* ===== Émargement (8) : fiche de présence signée sur téléphone ===== */
const TETE_EM=['Signé le','Formation','Date','Module','Demi-journée','Lieu','Formateurs','Rôle','Nom','Signature'];
const txtEM=(v,k)=>{const s=String(v==null?'':v).replace(/[\u0000-\u001f]/g,' ').slice(0,k).trim();return /^[=+\-@']/.test(s)?"'"+s:s};
const nuEM=v=>String(v).replace(/^'/,'');
function emargement(e){
  if(!e||!okI(e.f)||!okD(e.d))return {ok:false,err:'json'};
  const nom=txtEM(e.nom,60),j=txtEM(e.j,12),sig=String(e.sig||'');
  if(!nom||!/^data:image\/png;base64,[A-Za-z0-9+\/]+=*$/.test(sig)||sig.length>48000)return {ok:false,err:'json'};
  const ligne=[Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'dd/MM/yyyy HH:mm'),e.f,e.d.split('-').reverse().join('/'),
    e.m==='1'||e.m==='2'?'Module '+e.m:'Modules 1 et 2',j,txtEM(e.l,50),txtEM(e.fo,80),e.r==='f'?'Formateur':'Participant',nom,sig];
  const sh=feuille('Émargement');
  if(sh.getLastRow()<1){sh.getRange(1,1,1,TETE_EM.length).setValues([TETE_EM]).setFontWeight('bold').setBackground('#dbe8f2');sh.setFrozenRows(1);sh.setColumnWidth(10,120)}
  /* la même personne signe à nouveau la même demi-journée : on remplace sa ligne */
  let r=sh.getLastRow()+1;
  if(sh.getLastRow()>1){const v=sh.getRange(2,1,sh.getLastRow()-1,9).getValues();const i=v.findIndex(x=>String(x[1])===e.f&&nrm(nuEM(x[4]))===nrm(nuEM(j))&&nrm(nuEM(x[8]))===nrm(nuEM(nom)));if(i>=0)r=i+2}
  sh.getRange(r,1,1,ligne.length).setNumberFormat('@').setValues([ligne]);
  sh.getRange(r,1,1,ligne.length).setWrap(false);
  return {ok:true};
}
function lireEm(fid){
  const sh=SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Émargement');
  if(!sh||sh.getLastRow()<2)return [];
  return sh.getRange(2,1,sh.getLastRow()-1,TETE_EM.length).getValues().filter(x=>String(x[1])===fid)
    .map(x=>({le:String(x[0]),j:nuEM(x[4]),r:String(x[7])==='Formateur'?'f':'p',nom:nuEM(x[8]),sig:String(x[9])}));
}
function supEm(o){
  const sh=SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Émargement');
  if(!o||!okI(o.f)||!sh||sh.getLastRow()<2)return {ok:true};
  const v=sh.getRange(2,1,sh.getLastRow()-1,9).getValues();
  for(let i=v.length-1;i>=0;i--)if(String(v[i][1])===o.f&&nrm(nuEM(v[i][4]))===nrm(o.j)&&nrm(nuEM(v[i][8]))===nrm(o.nom))sh.deleteRow(i+2);
  return {ok:true};
}

/* ===== Listes « À faire » des formateurs (5) : même contrôle et même fusion que a-faire.js ===== */
const CATS_AF={cor:'Corriger',mod:'Modifier',rec:'Rechercher',env:'Envoyer',aut:'Autre'},LISTES_AF={'1':'Module 1','2':'Module 2',g:'Générale'};
const okAF=a=>(Array.isArray(a)?a:[]).slice(0,3000).filter(z=>z&&/^[\w-]{1,40}$/.test(z.id||'')).map(z=>{const n=v=>Number.isFinite(v)?v:0;
  return {id:z.id,l:['1','2','g'].includes(z.l)?z.l:'g',x:z.del?'':String(z.x||'').slice(0,2000),c:CATS_AF[z.c]?z.c:'',t:n(z.t),u:n(z.u)||n(z.t),f:n(z.f),d:!!z.d,del:!!z.del,e:okD(z.e),fid:okI(z.fid)}});
function fusionAF(A,B){const M={};A.forEach(z=>M[z.id]=z);B.forEach(z=>{const a=M[z.id];if(!a||z.u>a.u)M[z.id]=z});const vx=Date.now()-90*864e5;
  return Object.keys(M).map(k=>M[k]).filter(z=>!(z.del&&z.u<vx))}
function lireAF(){
  const sh=SpreadsheetApp.getActiveSpreadsheet().getSheetByName('_afaire');
  if(!sh||sh.getLastRow()<1)return [];
  const j=sh.getRange(1,1,sh.getLastRow(),1).getValues().map(r=>String(r[0])).map(x=>x.charAt(0)==='|'?x.slice(1):x).join('');
  if(!j.trim())return [];
  try{return okAF(JSON.parse(j))}catch(_){throw new Error('lecture')}
}
function ecrireAF(A){
  const j=JSON.stringify(A),parts=[];for(let i=0;i<j.length;i+=40000)parts.push(['|'+j.slice(i,i+40000)]);
  const sh=feuille('_afaire');sh.clear();sh.getRange(1,1,parts.length,1).setNumberFormat('@').setValues(parts);if(!sh.isSheetHidden())sh.hideSheet();
  const t=v=>{const s=String(v||'');return /^[=+\-@']/.test(s)?"'"+s:s},tz=Session.getScriptTimeZone(),dt=v=>v?Utilities.formatDate(new Date(v),tz,'dd/MM/yyyy HH:mm'):'';
  const V=A.filter(z=>!z.del).sort((a,b)=>a.l.localeCompare(b.l)||(a.d-b.d)||(a.e||'9').localeCompare(b.e||'9')||a.t-b.t);
  tableau('À faire',['Liste','Fait','Catégorie','Note','Pour le','Écrite le','Faite le'],
    V.map(z=>[LISTES_AF[z.l],z.d?'✓':'',CATS_AF[z.c]||'',t(z.x),z.e?z.e.split('-').reverse().join('/'):(z.fid?'15 j après la formation':''),dt(z.t),z.d?dt(z.f):'']));
}

/* ===== Scénarios de l'éditeur iM60 (6) =====
   L'éditeur envoie { v:{id:date de la version qu'il a}, m:[{id,u,del,s}] (ce qu'il a changé) }.
   Pour chaque scénario, la version la plus récente (u) gagne ; un scénario supprimé reste noté (del) pour que
   les autres appareils le suppriment aussi. La réponse ne contient que ce que l'appareil n'a pas encore. */
const SC_MAX=1500000,SC_PART=40000;
const okSC=a=>(Array.isArray(a)?a:[]).slice(0,300).filter(z=>z&&/^[\w-]{1,40}$/.test(z.id||'')&&Number.isFinite(z.u)).map(z=>{
  if(z.del)return {id:z.id,u:z.u,del:true};
  if(!z.s||typeof z.s!=='object'||Array.isArray(z.s)||z.s.id!==z.id)return null;
  const j=JSON.stringify(z.s);return j.length>SC_MAX?null:{id:z.id,u:z.u,j:j};
}).filter(Boolean);
function lireSCIndex(sh){
  if(!sh||sh.getLastRow()<1)return [];
  return sh.getRange(1,1,sh.getLastRow(),3).getValues().map((r,i)=>({id:String(r[0]),u:Number(r[1])||0,del:String(r[2])==='1',row:i+1})).filter(z=>z.id);
}
function lireSCLigne(sh,row){
  const n=sh.getLastColumn();if(n<4)return null;
  const v=sh.getRange(row,4,1,n-3).getValues()[0].map(String).filter(x=>x!=='').map(x=>x.charAt(0)==='|'?x.slice(1):x).join('');
  try{return JSON.parse(v)}catch(_){return null}
}
function scenarios(q){
  const ss=SpreadsheetApp.getActiveSpreadsheet();let sh=ss.getSheetByName('_scenarios');
  if(!sh){sh=ss.insertSheet('_scenarios');sh.hideSheet()}
  const I=lireSCIndex(sh),M={};I.forEach(z=>M[z.id]=z);
  const V={};const v=q&&q.v&&typeof q.v==='object'?q.v:{};Object.keys(v).forEach(k=>{if(/^[\w-]{1,40}$/.test(k)&&Number.isFinite(v[k]))V[k]=v[k]});
  let change=false;
  okSC(q&&q.m).forEach(z=>{
    const a=M[z.id];V[z.id]=Math.max(V[z.id]||0,z.u);
    if(a&&a.u>=z.u)return;
    const parts=z.del?[]:(()=>{const P=[];for(let i=0;i<z.j.length;i+=SC_PART)P.push('|'+z.j.slice(i,i+SC_PART));return P})();
    const row=a?a.row:sh.getLastRow()+1,ligne=[z.id,String(z.u),z.del?'1':''].concat(parts);
    if(sh.getMaxColumns()<ligne.length)sh.insertColumnsAfter(sh.getMaxColumns(),ligne.length-sh.getMaxColumns());
    if(a&&sh.getLastColumn()>0)sh.getRange(row,1,1,sh.getLastColumn()).clearContent();
    sh.getRange(row,1,1,ligne.length).setNumberFormat('@').setValues([ligne]);
    M[z.id]={id:z.id,u:z.u,del:!!z.del,row:row};change=true;
  });
  /* ce que l'appareil n'a pas encore */
  const out=[];
  Object.keys(M).forEach(id=>{const a=M[id];if((V[id]||0)>=a.u)return;
    if(a.del){out.push({id:id,u:a.u,del:true});return}
    const s=lireSCLigne(sh,a.row);if(s)out.push({id:id,u:a.u,s:s});
  });
  if(change)resumeSC(sh,M);
  return {ok:true,sc:out,n:Object.keys(M).filter(id=>!M[id].del).length};
}
function resumeSC(sh,M){
  const tz=Session.getScriptTimeZone(),t=v=>{const s=String(v||'');return /^[=+\-@']/.test(s)?"'"+s:s};
  const L=Object.keys(M).map(id=>M[id]).filter(z=>!z.del).map(z=>{const s=lireSCLigne(sh,z.row)||{};
    return {mod:Number(s.module)||0,row:[t(s.short),t(s.title),s.module?'Module '+s.module:'',String(Array.isArray(s.steps)?s.steps.length:0),Utilities.formatDate(new Date(z.u),tz,'dd/MM/yyyy HH:mm')]}});
  L.sort((a,b)=>a.mod-b.mod||String(a.row[0]).localeCompare(String(b.row[0]),'fr',{numeric:true}));
  tableau('Scénarios',['Scénario','Titre','Module','Phases','Dernière modification'],L.map(x=>x.row));
}

/* ===== Débriefings du simulateur iM60 (7) =====
   La télécommande envoie { deb:[ formation, … ] } : une formation = un module commencé puis terminé
   (id, u = date de la dernière modification, sessions = simulations jouées avec leur chronologie).
   La version la plus récente (u) gagne. La réponse dit, pour chaque formation, ce que le tableau contient
   maintenant (u, nombre de simulations, de lignes de chronologie, de notes vocales) : la télécommande
   n'affiche « ✓ enregistré » que si le tableau a bien la dernière version. */
const DEB_MAX=4000000;
function okDEB(a){
  const t=(v,k)=>String(v==null?'':v).replace(/[\u0000-\u0008\u000b-\u001f]/g,'').slice(0,k),n=v=>Number.isFinite(v)?v:0;
  const L=(x,k,m)=>(Array.isArray(x)?x:[]).slice(0,k).map(v=>t(v,m));
  return (Array.isArray(a)?a:[]).slice(0,40).filter(r=>r&&/^[\w-]{1,40}$/.test(r.id||'')&&Number.isFinite(r.u)).map(r=>({
    id:r.id,u:r.u,date:okD(r.date),mod:['1','2'].includes(String(r.mod))?String(r.mod):'',fid:okI(r.fid),title:t(r.title,120),fo:t(r.fo,120),
    start:n(r.start),end:n(r.end),hs:t(r.hs,5),he:t(r.he,5),learners:L(r.learners,120,90),notes:t(r.notes,8000),evo:t(r.evo,4000),
    sessions:(Array.isArray(r.sessions)?r.sessions:[]).slice(0,60).filter(s=>s&&/^[\w-]{1,40}$/.test(s.sid||'')).map(s=>({
      sid:s.sid,at:n(s.at),end:n(s.end),hh:t(s.hh,5),short:t(s.short,80),title:t(s.title,200),dur:t(s.dur,12),done:n(s.done),total:n(s.total),steps:t(s.steps,12),
      staff:t(s.staff,600),learners:L(s.learners,40,160),miss:L(s.miss,80,200),crm:(Array.isArray(s.crm)?s.crm:[]).slice(0,20).map(c=>L(c,3,600)),
      guide:['syn','emo','ana','crm','msg','evo'].reduce((g,k)=>{g[k]=t(s.guide&&s.guide[k],6000);return g},{}),
      ev:(Array.isArray(s.ev)?s.ev:[]).slice(0,2500).map(e=>({hh:t(e&&e.hh,8),tp:t(e&&e.tp,10),c:t(e&&e.c,12),x:t(e&&e.x,1500),d:t(e&&e.d,600),v:e&&e.v?1:0}))
    }))
  }));
}
function lireDEB(sh){
  if(!sh||sh.getLastRow()<1)return [];
  const n=Math.max(sh.getLastColumn(),2);
  return sh.getRange(1,1,sh.getLastRow(),n).getValues().map((r,i)=>{
    const j=r.slice(2).map(String).filter(x=>x!=='').map(x=>x.charAt(0)==='|'?x.slice(1):x).join('');
    let o=null;try{o=JSON.parse(j)}catch(_){}
    return {id:String(r[0]),u:Number(r[1])||0,row:i+1,o:o};
  }).filter(z=>z.id);
}
function compteDEB(o){
  const S=(o&&o.sessions)||[];let e=0,v=0;S.forEach(s=>{e+=s.ev.length;v+=s.ev.filter(x=>x.v).length});
  return {s:S.length,e:e,v:v};
}
function debriefings(a){
  const ss=SpreadsheetApp.getActiveSpreadsheet();let sh=ss.getSheetByName('_simu');
  if(!sh){sh=ss.insertSheet('_simu');sh.hideSheet()}
  const I=lireDEB(sh),M={};I.forEach(z=>M[z.id]=z);let change=false;
  okDEB(a).forEach(r=>{
    const a0=M[r.id];if(a0&&a0.u>=r.u)return;
    const j=JSON.stringify(r);if(j.length>DEB_MAX)return;
    const P=[];for(let i=0;i<j.length;i+=40000)P.push('|'+j.slice(i,i+40000));
    const row=a0?a0.row:sh.getLastRow()+1,ligne=[r.id,String(r.u)].concat(P);
    if(sh.getMaxColumns()<ligne.length)sh.insertColumnsAfter(sh.getMaxColumns(),ligne.length-sh.getMaxColumns());
    if(a0&&sh.getLastColumn()>0)sh.getRange(row,1,1,sh.getLastColumn()).clearContent();
    sh.getRange(row,1,1,ligne.length).setNumberFormat('@').setValues([ligne]);
    M[r.id]={id:r.id,u:r.u,row:row,o:r};change=true;
  });
  if(change)resumeDEB(Object.keys(M).map(k=>M[k].o).filter(Boolean));
  const out={};(Array.isArray(a)?a:[]).forEach(r=>{const z=r&&M[r.id];if(z)out[z.id]=Object.assign({u:z.u},compteDEB(z.o))});
  return {ok:true,deb:out};
}
/* (9) récapitulatif de fin de formation : qui a joué quelle simulation (lecture seule, avec la clé).
   { cle, lireSim:{fid, d} } → les simulations de cette formation (ou de ce jour si la télécommande n'avait pas de formation). */
function lireSim(q){
  const fid=String(q&&q.fid||''),d=String(q&&q.d||''),sh=SpreadsheetApp.getActiveSpreadsheet().getSheetByName('_simu');
  return lireDEB(sh).map(z=>z.o).filter(o=>o&&((fid&&o.fid===fid)||(!o.fid&&d&&o.date===d))).map(o=>({id:o.id,date:o.date,mod:o.mod,fid:o.fid,
    sessions:(o.sessions||[]).map(s=>({sid:s.sid,at:s.at,hh:s.hh,short:s.short,title:s.title,dur:s.dur,learners:s.learners||[]}))}));
}
function resumeDEB(F){
  const t=v=>{const s=String(v==null?'':v);return /^[=+\-@']/.test(s)?"'"+s:s},fr=d=>d?d.split('-').reverse().join('/'):'';
  const RL={ok:'Acquis',mid:'À renforcer',ko:'Non observé'};
  F.sort((a,b)=>(b.date||'').localeCompare(a.date||'')||b.start-a.start);
  const S=[],C=[],rouges=[];
  F.forEach(f=>{
    const mod=f.mod?'Module '+f.mod:'',tete=[fr(f.date),mod,t(f.title),t(f.fo)];
    f.sessions.slice().sort((a,b)=>a.at-b.at).forEach(s=>{
      const g=s.guide||{},nv=s.ev.filter(e=>e.v).length;
      S.push(tete.concat([f.hs,f.end?f.he:'en cours',s.hh,t(s.title||s.short),s.dur,s.done+' / '+s.total,s.steps,t(s.learners.join(' ; ')),
        t(g.syn),t(g.emo),t(g.ana),t(g.crm),t(s.crm.map(c=>c[0]+' : '+(RL[c[1]]||'—')+(c[2]?' ('+c[2]+')':'')).join(' ; ')),t(g.msg),t(s.miss.join(' ; ')),t(g.evo),
        nv?String(nv):'',t(s.ev.filter(e=>e.v).map(e=>e.tp+' '+e.x).join(' ; '))]));
      s.ev.forEach(e=>{
        if(e.v)rouges.push(C.length+2);
        C.push(tete.concat([t(s.short||s.title),e.hh,e.tp,TYPE_DEB[e.c]||t(e.c),t(e.x),t(e.d),e.v?'🎙 OUI':'']));
      });
    });
    if(f.notes||f.evo)S.push(tete.concat([f.hs,f.end?f.he:'en cours','','Topo de la journée','','','','',t(f.notes),'','','','','','',t(f.evo),'','']));
  });
  tableau('Simulateur · Séances',['Date','Module','Formation','Formateurs','Formation commencée','Formation terminée','Simulation à','Scénario','Durée','Attendus cochés','Phases jouées','Apprenants',
    'Synthèse','Réactions','Analyse','CRM (notes)','Grille CRM','À retenir','Non observés','Évolutions','Notes vocales','Contenu des notes vocales'],S);
  const sh=feuille('Simulateur · Chronologie');
  tableau('Simulateur · Chronologie',['Date','Module','Formation','Formateurs','Simulation','Heure','T+','Type','Texte','Détail','Note vocale'],C);
  if(rouges.length){
    const A=[];rouges.forEach(r=>A.push('A'+r+':K'+r));
    for(let i=0;i<A.length;i+=400)sh.getRangeList(A.slice(i,i+400)).setBackground('#ffd6d6').setFontWeight('bold').setFontColor('#9b1c1c');
  }
}
const TYPE_DEB={step:'Étape',action:'Action',sensor:'Pose',nibp:'PNI',alarm:'Alarme',learner:'Scope (apprenant)',note:'Note',system:'Séance',call:'Appel'};
