/* quiz-resultats.js — résultats du quiz d'entrée du module 2, à partir de l'état gardé par l'écran (30/12/2026)
   Chargé après quiz-intro-2-data.js par quiz-intro-2.html (enregistrement à chaque correction) et fin-formation.html
   (reprise d'une partie dont les résultats n'ont pas été transmis : état « quiz-intro-2-etat-<code> » encore sur cet appareil). */
(function(){
"use strict";
var D=window.QI2;if(!D)return;
function calcule(S){var J=Object.keys(S.P||{}).map(function(k){return S.P[k]}).filter(function(p){return (p.rep||[]).some(Boolean)});if(!J.length)return null;
 var nq=Math.max(0,Math.min(D.QS.length,(S.ph==="q"?S.i:S.i+1)||0));if(!nq)return null;
 var I=[];for(var i=0;i<nq;i++)I.push(i);
 var tot=function(p){return I.reduce(function(s,i){return s+(p.pts[i]||0)},0)},tps=function(p){return I.reduce(function(s,i){return s+(p.t[i]||0)},0)},pct=function(p){return Math.round(I.reduce(function(s,i){return s+D.part(i,p.rep[i])},0)/nq*100)};
 J.sort(function(a,b){return tot(b)-tot(a)||tps(a)-tps(b)||a.n.localeCompare(b.n)});
 var bas=I.map(function(i){return [D.QS[i].t||"Question "+(i+1),Math.round(J.reduce(function(s,p){return s+D.part(i,p.rep[i])},0)/J.length*100)]}).filter(function(x){return x[1]<70}).sort(function(a,b){return a[1]-b[1]}).slice(0,3);
 return {m:"2",nq:nq,max:nq*1000,n:J.length,moy:Math.round(J.reduce(function(s,p){return s+pct(p)},0)/J.length),cl:J.map(function(p){return [p.n,tot(p),pct(p)]}),bas:bas}}
/* partie gardée sur cet appareil pour cette formation : même jour, et la moitié des joueurs au moins dans la liste des participants */
function retrouve(f){if(!f)return null;var bas=function(s){return String(s||"").trim().toLowerCase().split(/\s+/)[0]},P=(f.p||[]).map(function(p){return bas(p.p)}),R=null,t=0;
 try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(!/^quiz-intro-2-etat-\d{6}$/.test(k))continue;var S=JSON.parse(localStorage.getItem(k)||"null");if(!S||!S.t0)continue;
  var d=new Date(S.t0),j=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");if(S.f?S.f!==f.id:j!==f.d)continue;
  var q=calcule(S);if(!q)continue;var n=q.cl.filter(function(x){return P.indexOf(bas(x[0]))>=0}).length;if(!S.f&&(!P.length||n*2<q.cl.length))continue;if(S.t0>t){t=S.t0;R=q}}}catch(e){}
 return R}
window.QUIZ_RES={calcule:calcule,retrouve:retrouve};
})();
