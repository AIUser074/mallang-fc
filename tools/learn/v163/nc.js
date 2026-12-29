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


/* 붙은 수비 없이 몰고 나갈 때: 계산한 '수비보다 먼저 갈 확률'(nq) vs 5m 가는 동안·1초 뒤까지 실제로 뺏긴 비율. 그동안 계속 몰게 시킴 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:977000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const E=[];let f=null;
 CM._optHook=(p,o)=>{const M=CM;if(p.gk||M.phase!=="play")return;if(f&&f.p===p){const j=o.findIndex(x=>x.carry);if(j>0)o.unshift(o.splice(j,1)[0]);return}if(f||!o[0].carry||o[0].np)return;f={p,t:M.clock,tm:o[0].tm,nq:o[0].nq,x:p.x,y:p.y,Q:o[0].Q}};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM;if(!f)continue;const w=M.ball.own;let r=null;if(M.phase!=="play")r=2;else if(w&&w.t!==f.p.t)r=1;else if(M.clock-f.t>f.tm+.3)r=w===f.p?0:3;if(r!=null){E.push([+f.nq.toFixed(3),r,+(M.clock-f.t).toFixed(2),+(cDist(f.p,f)/40).toFixed(1)]);f=null}}return E}
function reduce(R){const A=[].concat(...R),o=["n"+A.length];for(const [a,b] of [[0,.05],[.05,.2],[.2,.5],[.5,.8],[.8,.95],[.95,1.01]]){const q=A.filter(e=>e[0]>=a&&e[0]<b);if(q.length<20)continue;const c=k=>(q.filter(e=>e[1]===k).length/q.length*100).toFixed(0);o.push(`먼저 갈 확률 ${a}~${b} n${q.length}: 그대로 ${c(0)}% 뺏김 ${c(1)} 정지 ${c(2)} 흘림 ${c(3)} · 간 거리 ${(q.reduce((s,e)=>s+e[3],0)/q.length).toFixed(1)}m`)}return o.join("\n")}
