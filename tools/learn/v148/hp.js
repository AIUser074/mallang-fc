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


const OPP=MS.filter(k=>k!=="대인HP");
function perMatch(idx){const c=OPP[idx%7],i=Math.floor(idx/7),ST=mST(),mk=(k,col)=>({name:k,color:col,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75});const sw=i%2,A=mk("대인HP","#fff"),B=mk(c,"#000");
 const m=cmNew({seed:51200+idx*17,rec:true,me:null,teams:sw?[B,A]:[A,B]});let n=0,own=null,L=0;const h=sw?1:0,K=[],LS=[];while(m.phase!=="end"&&n++<40000){cmStep(1/60);
  for(;L<m.log.length;L++){const e=m.log[L];if(e.type==="kick"&&!e.rs&&e.k==="g")K.push(e)}
  const o=m.ball.own;if(o&&own&&o.t!==own.t&&m.phase==="play")LS.push({t:own.t===h?1:0,u:cU(own.t,m.ball.x),c:m.clock});if(o)own={t:o.t}}
 const G=m.log.filter(e=>e.type==="goal"),af=LS.filter(l=>l.t===0&&G.some(g=>g.tm===h&&g.t>l.c&&g.t<l.c+8));
 return{c,gf:m.score[h],ga:m.score[1-h],K:K.map(e=>[e.tm===h?1:0,e.ps||0,e.res==="ok"?1:0,cU(e.tm,e.x)]),lo:[0,1,2].map(z=>LS.filter(l=>l.t===0&&Math.min(2,Math.floor(l.u*3))===z).length),lg:[0,1,2].map(z=>af.filter(l=>Math.min(2,Math.floor(l.u*3))===z).length)}}
function reduce(R){const n=R.length,av=f=>(R.reduce((s,r)=>s+f(r),0)/n),pt=r=>r.gf>r.ga?3:r.gf===r.ga?1:0,K=[].concat(...R.map(r=>r.K)),o=[];o.push(`대인HP 승점 ${av(pt).toFixed(2)} 득 ${av(r=>r.gf).toFixed(2)} 실 ${av(r=>r.ga).toFixed(2)} | `+OPP.map(c=>{const x=R.filter(r=>r.c===c);return c+" "+(x.reduce((s,r)=>s+pt(r),0)/x.length).toFixed(2)}).join(" "));
 o.push("상대가 잃음(자기/중원/공격) "+[0,1,2].map(z=>av(r=>r.lo[z]).toFixed(1)).join("/")+" 그 뒤 8초 안 실점 "+[0,1,2].map(z=>av(r=>r.lg[z]).toFixed(2)).join("/"));
 for(const [nm,h] of [["상대 패스",0],["HP 패스",1]])o.push(nm+" "+(K.filter(k=>k[0]===h).length/n).toFixed(0)+" 성공 "+(100*K.filter(k=>k[0]===h&&k[2]).length/K.filter(k=>k[0]===h).length).toFixed(0)+"% | "+[[.35,.55],[.55,.75],[.75,.9],[.9,1]].map(([a,b])=>{const x=K.filter(k=>k[0]===h&&k[1]>=a&&k[1]<b);return x.length?(100*x.reduce((s,k)=>s+k[1],0)/x.length).toFixed(0)+"/"+(100*x.filter(k=>k[2]).length/x.length).toFixed(0)+"("+(x.length/n).toFixed(1)+")":"-"}).join(" "));return o.join("\n")}
