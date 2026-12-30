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


/* 강제 비교: 1등 후보가 14m+ 슛일 때 소유마다 동전 — 쏜다 / 그 소유 동안 슛 금지. 그 뒤 12초 득점−실점. LV로 능력 */
const LV=typeof FS_LV==="undefined"?57:FS_LV;
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:LV,flat:LV}),PP=MP[i%28];cmNew({seed:3317000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});
 const E=[];let sd=(i*7919+13)>>>0;const rn=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296};const ban={};let open=null;
 CM._optHook=(p,o)=>{const k=p.id+"|"+(p.br.got??0);const isS=x=>x.kk==="s";if(ban[k]===1){for(let j=o.length-1;j>=0;j--)if(isS(o[j])&&o.length>1)o.splice(j,1);return}if(ban[k]===0||!isS(o[0]))return;const d=cDist(p,{x:cGX(p.t),y:CFD.GC})/40;if(d<14||o.every(isS))return;if(E.length&&CM.clock-E[E.length-1].t<12)return;const c=rn()<.5?1:0;ban[k]=c;E.push({t:CM.clock,tm:p.t,d,c,pg:p.br._pg,hv:cHoldV2(p,p),u:cU(p.t,p.x),n:0});if(c)for(let j=o.length-1;j>=0;j--)if(isS(o[j]))o.splice(j,1)};
 let s0=[0,0];while(CM.phase!=="end"){cmStep(1/60);const S=CM.score;for(const t of [0,1])if(S[t]>s0[t]){for(const e of E)if(CM.clock-e.t<12)e.n+=e.tm===t?1:-1;s0[t]=S[t]}}return E}
function reduce(R){const A=R.flat(),o=[];const f=(l,q)=>{const a=q.filter(e=>!e.c),b=q.filter(e=>e.c),m=(z,k)=>z.reduce((s,e)=>s+k(e),0)/Math.max(1,z.length),sd=z=>{const u=m(z,e=>e.n);return Math.sqrt(m(z,e=>(e.n-u)**2)/Math.max(1,z.length))};o.push(`${l}: ${q.length}번 · 쏨 ${m(a,e=>e.n).toFixed(3)} · 안 쏨 ${m(b,e=>e.n).toFixed(3)} · 차 ${(m(a,e=>e.n)-m(b,e=>e.n)).toFixed(3)}±${Math.hypot(sd(a),sd(b)).toFixed(3)} · 예상 골 ${m(q,e=>e.pg).toFixed(3)} 소유 가치 ${m(q,e=>e.hv).toFixed(3)}`)};
 for(const [a,b] of [[14,18],[18,22],[22,60],[18,60]])f(`${a}~${b}m`,A.filter(e=>e.d>=a&&e.d<b));return o.join("\n")}
