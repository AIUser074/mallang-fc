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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:241000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});const D=[],LO=[];let H=[],lo=null,got=0,fs=null,pk=0,L=0,nd=0;const nm=x=>x.kk==="s"?"슛":x.kk==="c"?"크로스":x.bp?"패스"+x.bp.k:x.clr?"차내기":x.drv?"골대로":x.carry?"몰기":x.oo?"1대1":(/cmSkill/.test(x.go.toString())?"개인기":/shield|sho/.test(x.go.toString())?"지키기":"?");
 CM._optHook=(p,o)=>{if(!o.length)return;let bp=null;for(const x of o)if(x.bp&&(x.bp.k==="g")&&(!bp||x.sc>bp.sc))bp=x;let nr=1e9,n2=0;for(const q of CM.ps)if(q.t!==p.t&&!q.red&&!q.gk){const d=cDist(q,p)/40;nr=Math.min(nr,d);if(d<2.5)n2++}
   let mg=0,av=0;H.push({t:CM.clock,p:p.id,ch:nm(o[0]),sc:o[0].sc,ps:bp?bp.bp.ps??-1:-1,gap:bp?o[0].sc-bp.sc:9,nr,n2,u:cU(p.t,p.x),dc:p.br.dc-CM.clock});if(H.length>12)H.shift()};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,o=M.ball.own;if(M.phase!=="play"){lo=null;continue}
  for(;L<M.log.length;L++){const e=M.log[L];if((e.type==="poke"&&e.ok)||(e.type==="tackle"&&e.res==="won")||(e.type==="slide"&&e.res==="won")){const v=lo;if(!v)continue;const h=H.filter(x=>x.p===v.id&&x.t>=got-.01);const l=h[h.length-1],f=h.find(x=>x.ps>=.75),A=[];D.push({k:e.type,held:M.clock-got,n:h.length,last:l?l.ch:"판단없음",ago:l?M.clock-l.t:9,ps:l?l.ps:-1,gap:l?l.gap:9,any:f?1:0,anygap:f?f.gap:9,nr:l?l.nr:9,n2:l?l.n2:0,u:cU(v.t,v.x)})}}
  if(o&&o!==lo){lo=o;got=M.clock}}
 return D}
function reduce(R){const A=[].concat(...R),n=R.length*2,o=[],m=(q,k)=>(q.reduce((s,x)=>s+x[k],0)/q.length).toFixed(2);o.push(`몸에서 뺏김 팀당 ${(A.length/n).toFixed(1)} · 잡은 시간 ${m(A,"held")}초 · 마지막 판단 뒤 ${m(A,"ago")}초`);const c=(k)=>{const r={};A.forEach(x=>r[x[k]]=(r[x[k]]||0)+1);return Object.entries(r).sort((a,b)=>b[1]-a[1]).map(([a,b])=>a+" "+(b/A.length*100).toFixed(0)+"%").join(" · ")};o.push("종류 "+c("k"));o.push("마지막 선택 "+c("last"));o.push("붙은 수비 수 "+c("n2"));const P=A.filter(x=>x.ps>=0);o.push(`마지막 판단 때 땅볼패스 후보 있음 ${(P.length/A.length*100).toFixed(0)}% (성공확률 .75+ ${(A.filter(x=>x.ps>=.75).length/A.length*100).toFixed(0)}%, 점수차 ${m(P,"gap")}) · 잡고 있는 동안 .75+ 패스가 한 번이라도 있었음 ${(A.filter(x=>x.any).length/A.length*100).toFixed(0)}%`);for(const [a,b] of [[0,.35],[.35,.65],[.65,1.1]]){const q=A.filter(x=>x.u>=a&&x.u<b);o.push(`u${a}~${b}: 팀당 ${(q.length/n).toFixed(1)} · .75+패스 있었음 ${(q.filter(x=>x.any).length/q.length*100).toFixed(0)}%`)}for(const [a,b] of [[0,.4],[.4,.8],[.8,1.5],[1.5,3],[3,99]]){const q=A.filter(x=>x.held>=a&&x.held<b);o.push(`잡은 지 ${a}~${b}초: ${(q.length/n).toFixed(1)}`)}return o.join("\n")}
