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


/* 압박(2.75m 안 수비) 속 패스가 3초 안에 어떻게 뺏기나: 가는 길에 끊김/나감 · 받는 순간 다툼 · 받고 나서(시간별). 받을 사람 주변 수비 거리는 찰 때와 받을 때 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1213000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});
 const E=[],P=[];const nd=(t,x)=>Math.min(20,...CM.ps.filter(q=>q.t!==t&&!q.gk&&!q.red).map(q=>cDist(q,x)/40));
 while(CM.phase!=="end"){const M=CM,k=M.log.length;cmStep(1/60);for(let j=k;j<M.log.length;j++){const e=M.log[j];if(e.type!=="kick"||e.tx==null||!(e.k==="g"||e.k==="t"))continue;const p=M.ps.find(q=>q.id===e.p);if(!p||p.gk)continue;const n0=nd(p.t,p);let to=null,bd=1e9;for(const q of M.ps)if(q.t===p.t&&q!==p&&!q.red){const d=cHyp(q.x-e.tx,q.y-e.ty);if(d<bd){bd=d;to=q}}
   const r={t:M.clock,tm:p.t,p,pr:n0<2.75?1:0,n0,k:e.k,bk:(e.tx-e.x)*cSg(p.t)<-40?1:0,L:cHyp(e.tx-e.x,e.ty-e.y)/40,r0:nd(p.t,{x:e.tx,y:e.ty}),ps:e.ps,rc:null,r1:null,o:null,lt:null,un:0};E.push(r);P.push(r)}
  const w=M.ball.own;for(let j=P.length-1;j>=0;j--){const r=P[j];if(M.clock-r.t<.05)continue;if(M.phase!=="play"){if(r.rc==null&&M.phase!=="goal")r.o="길:나감";P.splice(j,1);continue}if(w){if(w.t!==r.tm){r.o=r.rc==null?"길:끊김":"받고";r.lt=M.clock-(r.rc??r.t);P.splice(j,1);continue}if(r.rc==null&&w!==r.p){r.rc=M.clock;r.r1=nd(r.tm,w);r.w=w}}if(M.clock-r.t>3){if(!r.o)r.o="지킴";P.splice(j,1)}}}
 return E.map(r=>[r.pr,r.k,r.bk,r.o||"지킴",r.lt==null?null:+r.lt.toFixed(2),+r.r0.toFixed(1),r.r1==null?null:+r.r1.toFixed(1),+r.L.toFixed(1),r.ps??null])}
function reduce(R){const A=[].concat(...R),o=[],pc=(q,f)=>(q.filter(f).length/q.length*100).toFixed(0)+"%",av=(q,k)=>{const z=q.map(e=>e[k]).filter(x=>x!=null);return (z.reduce((a,b)=>a+b,0)/z.length).toFixed(1)};const row=(n,q)=>{if(q.length<30)return;const g=q.filter(e=>e[3]==="받고");o.push(`${n} n${(q.length/R.length).toFixed(1)}/경기 길이 ${av(q,7)}m: 길에서 끊김 ${pc(q,e=>e[3]==="길:끊김")} 나감 ${pc(q,e=>e[3]==="길:나감")} 받고 뺏김 ${pc(q,e=>e[3]==="받고")} (받은 뒤 .5초 안 ${pc(q,e=>e[3]==="받고"&&e[4]<.5)} · 1초 안 ${pc(q,e=>e[3]==="받고"&&e[4]<1)}) · 받을 자리 수비 거리 찰 때 ${av(q,5)} → 받을 때 ${av(q,6)}m · 예상 성공 ${av(q,8)}`)};
 for(const p of [0,1])for(const [n,f] of [["땅볼 뒤로",e=>e[1]==="g"&&e[2]],["땅볼 앞·옆",e=>e[1]==="g"&&!e[2]],["스루",e=>e[1]==="t"]])row((p?"압박 ":"여유 ")+n,A.filter(e=>e[0]===p&&f(e)));
 const g=A.filter(e=>e[0]===1&&e[1]==="g");for(const [a,b] of [[0,1.5],[1.5,2.5],[2.5,4],[4,20]])row(`압박 땅볼, 받을 자리 수비 ${a}~${b}m`,g.filter(e=>e[5]>=a&&e[5]<b));return o.join("\n")}
