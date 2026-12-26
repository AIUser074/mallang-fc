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


function perMatch(i){const ST=mST(),mk=(k,col)=>({name:k,color:col,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:60+(i%4)*6,flat:60+(i%4)*6}),PP=MP[i%28];cmNew({seed:131000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const D=[];let L=0;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM;for(;L<M.log.length;L++){const e=M.log[L];if((e.type==="skill"&&(e.res==="beat"||e.res==="read"||e.kind==="knock"))||e.type==="turn"){const p=M.ps.find(q=>q.id===e.p);if(!p)continue;const x=e.x,sg=cSg(e.tm),f={x:e.x,y:e.y},n={x:e.x+sg*180,y:e.y+(CFD.GC-e.y)*.15};D.push({k:e.type==="turn"?(e.ok?"턴 성공":"턴 실패"):e.kind==="knock"?"치고달리기":e.res==="beat"?"제침":"읽힘",t:M.clock,tm:e.tm,u:cU(e.tm,e.x),h:cHoldV2(p,f),v:cPosV(e.tm,f)+cOpenV(e.tm,f),v2:cPosV(e.tm,n)+cOpenV(e.tm,n),lv:cLossV(e.tm,f),lo:0,g:0})}}
  const o=M.ball.own||M.ball.held;for(let k=D.length-1;k>=0&&M.clock-D[k].t<2;k--)if(o&&o.t!==D[k].tm)D[k].lo=1}
 const G=CM.log.filter(e=>e.type==="goal");for(const d of D)for(const g of G)if(g.t>d.t&&g.t<d.t+12)d.g+=g.tm===d.tm?1:-1;return D}
function reduce(R){const D=[].concat(...R),o=["n "+D.length+" 경기당 "+(D.length/R.length).toFixed(1)];for(const k of ["제침","읽힘","치고달리기","턴 성공","턴 실패"])for(const [a,b] of [[0,.35],[.35,.6],[.6,.8],[.8,1.01]]){const x=D.filter(d=>d.k===k&&d.u>=a&&d.u<b),m=f=>x.reduce((s,d)=>s+d[f],0)/x.length;if(x.length>25)o.push(`${k} ${a}~${b} n${x.length} 2초안 뺏김 ${(m("lo")*100).toFixed(0)}% 순득점 ${m("g").toFixed(3)}±${Math.sqrt(m("g")*(1-m("g"))/x.length||0).toFixed(3)} | 버티기 ${m("h").toFixed(3)} 그자리 ${m("v").toFixed(3)} 4.5m앞 ${m("v2").toFixed(3)} 손해 ${m("lv").toFixed(3)}`)}return o.join("\n")}
