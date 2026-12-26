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


function perMatch(i){const ST=mST(),mk=(k,col)=>({name:k,color:col,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:72,flat:72}),PP=MP[i%28];cmNew({seed:71000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const D=[];let nx=0,ow=-1,L=0;const G=[];
 const nbk=(t,f)=>{const g=cGX(t);let n=0;for(const q of CM.ps)if(q.t!==t&&!q.gk&&!q.red&&Math.abs(q.x-g)<Math.abs(f.x-g)-20)n++;return Math.min(n,4)};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,o=M.ball.own;for(;L<M.log.length;L++)if(M.log[L].type==="goal")G.push({t:M.log[L].t,tm:M.log[L].tm});
  if(o&&M.phase==="play"){const gain=ow!==-1&&ow!==o.t;if(gain||M.clock>nx){nx=M.clock+1.5;const f={x:o.x,y:o.y};D.push({t:M.clock,tm:o.t,u:cU(o.t,f.x),c:Math.abs(f.y-CFD.GC)/CFD.HH,nb:nbk(o.t,f),gn:gain?1:0,pv:cPosV(o.t,f),ov:cOpenV(o.t,f),lv:cLossV(1-o.t,f),gk:o.gk?1:0,pr:cPressure(o)})}ow=o.t}}
 for(const d of D){d.g=0;d.a=0;for(const g of G)if(g.t>d.t&&g.t<d.t+12){if(g.tm===d.tm)d.g=1;else d.a=1}}return D.map(d=>[+d.u.toFixed(2),+d.c.toFixed(2),d.nb,d.gn,+d.pv.toFixed(4),+d.ov.toFixed(3),+d.lv.toFixed(4),d.gk,d.g,d.a,+d.pr.toFixed(2)])}
function reduce(R){return "n"+[].concat(...R).length}
