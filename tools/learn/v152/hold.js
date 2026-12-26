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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:60+(i%4)*6,flat:60+(i%4)*6}),PP=MP[i%28];cmNew({seed:301000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const D=[];let nx=0;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,o=M.ball.own;if(o&&!o.gk&&M.phase==="play"&&M.clock>nx){nx=M.clock+.5;D.push({t:M.clock,tm:o.t,u:cU(o.t,o.x),pr:cPressure(o),h:cHoldV2(o,o),v:cPosV(o.t,o)+cOpenV(o.t,o),l:cLossV(o.t,o),g:0,lo:0})}
  const w=M.ball.own||M.ball.held;if(w)for(let k=D.length-1;k>=0&&M.clock-D[k].t<1.5;k--)if(w.t!==D[k].tm)D[k].lo=1}
 for(const e of CM.log)if(e.type==="goal")for(const d of D)if(e.t>d.t&&e.t<d.t+12)d.g+=e.tm===d.tm?1:-1;return D.map(d=>[d.u,d.pr,d.h,d.v,d.l,d.g,d.lo].map(z=>+z.toFixed(3)))}
function reduce(R){const D=[].concat(...R),o=["n"+D.length],m=(x,i)=>x.reduce((s,d)=>s+d[i],0)/x.length;for(const [a,b] of [[0,.35],[.35,.6],[.6,1.01]])for(const [c,e] of [[0,.05],[.05,.5],[.5,1],[1,9]]){const x=D.filter(d=>d[0]>=a&&d[0]<b&&d[1]>=c&&d[1]<e);if(x.length>200){const g=m(x,5);o.push(`위치${a} 압박${c}~${e} n${x.length} 1.5초안 뺏김 ${(m(x,6)*100).toFixed(0)}% 버티기예상 ${m(x,2).toFixed(3)} 실제 ${g.toFixed(3)}±${(Math.sqrt(m(x.map(d=>[(d[5]-g)**2]),0)/x.length)*3).toFixed(3)} (자리 ${m(x,3).toFixed(3)} 손해 ${m(x,4).toFixed(3)})`)}}return o.join("\n")}
