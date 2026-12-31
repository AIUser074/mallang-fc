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


/* 슛 순간 키퍼가 서야 할 각도 자리에서 옆으로 얼마나 벗어났나, 거리별 득점률 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1241000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const E=[];let c=null;
 while(CM.phase!=="end"){const M=CM,n=M.log.length,q=M.teams.map(T=>[T.gk.x,T.gk.y]),b={x:M.ball.x,y:M.ball.y},ph=M.phase,was=M.kick&&M.kick.t;cmStep(1/60);for(let j=n;j<M.log.length;j++){const e=M.log[j];if(e.type==="kick"&&e.k==="s"&&!e.rs){const t=1-e.tm,g=cOX(t),o=Math.abs(q[t][0]-g);c={tm:e.tm,t:M.clock,d:Math.hypot(b.x-g,b.y-CFD.GC)/40,off:Math.abs(q[t][1]-cKSpotY(t,b,o))/40,o:o/40,g:0,lt:M.clock-(was||0)};E.push(c)}if(e.type==="goal"&&c&&M.clock-c.t<2.5&&e.tm===c.tm)c.g=1}}return E}
function reduce(R){const A=[].concat(...R),o=[],m=(q,f)=>q.reduce((a,e)=>a+f(e),0)/Math.max(1,q.length);for(const [a,b] of [[0,6],[6,10],[10,14],[14,99],[0,99]]){const q=A.filter(e=>e.d>=a&&e.d<b);o.push(`${a}~${b}m 슛 ${(q.length/R.length).toFixed(1)} 득점 ${(m(q,e=>e.g)*100).toFixed(0)}% 옆으로 벗어남 ${m(q,e=>e.off).toFixed(2)}m .6m+ ${(m(q,e=>e.off>.6?1:0)*100).toFixed(0)}% 앞으로 ${m(q,e=>e.o).toFixed(1)}m`)}return o.join("\n")}
