/* 전술 리그 — 선수단 보정 없이 전원 같은 능력치(전술만 비교). tacan60sq.js와 같은 짝·시드. */
// league with squads suited to each style (equal total ability), see SQ
const SQ={"점유":[["spa","ctl","vis","com"],["pac","str","hea","lpa"]],"게겐프레스":[["sta","acc","tac","int"],["com","lpa","hea","vis"]],"카운터":[["pac","acc","dri","sho"],["spa","ctl","hea","com"]],
 "피보":[["str","ctl","spa","sho"],["pac","acc","lpa","tac"]],"롱볼":[["lpa","hea","str","sho"],["spa","dri","ctl","vis"]],"버스":[["tac","int","str","hea"],["dri","vis","pac","spa"]],
 "대인HP":[["sta","pac","tac","str"],["vis","com","ctl","lpa"]],"중립":null};
// 8-style round robin, with a full per-team breakdown of where the points come from (rec on): every pair plays MATRIX_N matches (sides swapped every other match). N passed to simnode = 28*MATRIX_N
const MATRIX_NN=60;
const MATRIX_N=(typeof MATRIX_NN!=="undefined"?MATRIX_NN:20),MS=["점유","게겐프레스","카운터","피보","롱볼","버스","중립","대인HP"],MP=[];for(let a=0;a<8;a++)for(let c=a+1;c<8;c++)MP.push([MS[a],MS[c]]);
function mST(){const N1={tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1};return{
  "점유":{shape:"제로톱 2-1-3",tac:Object.assign({},CPHIL.carousel,{thru:1,shoot:1})},"게겐프레스":{shape:"2-1-2-1",tac:Object.assign({},CPHIL.pulse)},
  "카운터":{shape:"3-2-1",tac:Object.assign({},CPHIL.counter)},"피보":{shape:"다이아 2-1-1-2",tac:Object.assign({},CPHIL.pivo)},
  "롱볼":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})},
  "중립":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,N1)},"대인HP":{shape:"2-1-2-1",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})},
  "버스":{shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:Object.assign({},CTAC_DEF,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})}}}


/* 재시작: 받을 사람의 마크 거리별 첫 터치·4초 안 뺏김, 코너는 누가(맡은 수비·다른 수비·키퍼) 먼저 닿나 */
/* 스루(땅볼·띄움): 차는 사람이 본 성공률 대 실제, 실패하면 누가 잡나, 8초 안 우리 골/상대 골 */
const _thf=cmThroughFor;cmThroughFor=function(p,q){const r=_thf(p,q);if(r)(p._th||(p._th={}))[q.id]={k:r.k,ps:r.ps,ev:r.ev,dm:r.dg&&r.dg.dm,tau:r.dg&&r.dg.tau,x:r.x,y:r.y,t:CM.clock};return r};
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1921000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const E=[];let c=null;
 while(CM.phase!=="end"){const M=CM,k0=M.log.length;cmStep(1/60);
  for(let j=k0;j<M.log.length;j++){const e=M.log[j];if(e.type==="goal")for(const z of E)if(M.clock-z.t<8)z[e.tm===z.tm?"g":"ga"]=1;
   if(e.type==="kick"&&!e.rs&&(e.k==="t"||e.k==="l")&&e.to!=null){const p=M.ps.find(z=>z.id===e.p),h=p&&p._th&&p._th[e.to];if(h&&h.k===e.k&&M.clock-h.t<.6&&Math.hypot(h.x-(e.tx??h.x),h.y-(e.ty??h.y))<160){const l=Math.hypot(h.x-e.x,h.y-e.y)/40;c={k:e.k,tm:e.tm,t:M.clock,ps:h.ps,dm:h.dm,tau:h.tau,l,p:e.p,f:null,g:0,ga:0,to:e.to,X:h.x,Y:h.y};E.push(c)}}}
  if(c&&!c.f&&M.clock>c.t+.1){const B=M.ball,o=B.own||B.held;if(o&&o.id!==c.p){c.f=o.t===c.tm?"우리":o.gk?"키퍼":"수비";c.ft=M.clock-c.t;c.e=Math.hypot(o.x-c.X,o.y-c.Y)/40}else if(M.phase!=="play"){c.f=M.phase==="restart"?(M.rs.t===c.tm?"우리볼":"나감"):"우리"}}}
 return E}
function reduce(R){const A=[].concat(...R).filter(e=>e.f),o=[],m=(q,f)=>q.reduce((a,e)=>a+f(e),0)/Math.max(1,q.length),F=(q)=>["우리","수비","키퍼","나감","우리볼"].map(f=>f+" "+(m(q,e=>e.f===f?1:0)*100).toFixed(0)).join(" ");
 for(const k of ["t","l"]){const Q=A.filter(e=>e.k===k);o.push(`== ${k==="t"?"땅볼":"띄운"} 스루 ${(Q.length/R.length).toFixed(2)}/경기 예상 ${(m(Q,e=>e.ps)*100).toFixed(0)} | ${F(Q)} | 8초 골 ${(m(Q,e=>e.g)*100).toFixed(1)} 실점 ${(m(Q,e=>e.ga)*100).toFixed(1)}%`);
  for(const [a,b] of [[0,.45],[.45,.6],[.6,.7],[.7,.8],[.8,1]]){const q=Q.filter(e=>e.ps>=a&&e.ps<b);if(q.length>7)o.push(`  예상 ${(m(q,e=>e.ps)*100).toFixed(0)} → 실제 ${(m(q,e=>e.f==="우리"||e.f==="우리볼"?1:0)*100).toFixed(0)}% n=${q.length}`)}
  for(const [a,b] of [[0,12],[12,18],[18,25],[25,50]]){const q=Q.filter(e=>e.l>=a&&e.l<b);if(q.length>7)o.push(`  거리 ${a}~${b}m n=${q.length} 예상 ${(m(q,e=>e.ps)*100).toFixed(0)} | ${F(q)}`)}}return o.join("\n")}
