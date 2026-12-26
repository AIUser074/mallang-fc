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


function perMatch(i){const ST=mST(),mk=(k,col)=>({name:k,color:col,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:60+(i%4)*6,flat:60+(i%4)*6}),PP=MP[i%28];cmNew({seed:241000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});const D=[];let ot=-1,t0=0,lp=null,lu=0,lpr=0,got=0,L=0,np=0,rs=-9,ld=9;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,o=M.ball.own||M.ball.held;if(M.phase==="restart"&&ot>=0){D.push(["정지",M.clock-t0,lu,np,lpr,0]);ot=-1}
  if(o){if(o.t!==ot){if(ot>=0){let k="기타";const K=M.kick;let e=null;for(let z=M.log.length-1;z>=0&&z>M.log.length-14;z--){const q=M.log[z];if(q.type==="kick"&&q.p===lp.id){e=q;break}}
     if(e&&M.clock-e.t<4&&e.t>=got-.01)k=e.k==="s"?"슛":e.clr||e.k==="x"?"걷어냄":e.k==="g"?"땅볼패스":e.k==="t"?"스루":e.k==="l"||e.k==="lt"?"롱볼":e.k==="c"?"크로스":"킥"+e.k;else k="몸에서 뺏김"+(M.clock-got<.6?" 받자마자":M.clock-got<1.5?" 1.5초안":" 1.5초뒤");D.push([k,M.clock-t0,lu,np,lpr,ld])}ot=o.t;t0=M.clock;np=0;lp=null}
   if(o!==lp){lp=o;got=M.clock;np++}lu=cU(o.t,o.x);lpr=cPressure(o);ld=0}}
 return D}
function reduce(R){const D=[].concat(...R),n=R.length*2,o=[];for(const [a,b] of [[0,1.01],[0,.35],[.35,.65],[.65,1.01]]){const X=D.filter(d=>d[2]>=a&&d[2]<b),m={};for(const d of X)m[d[0]]=(m[d[0]]||0)+1;o.push(`위치${a}~${b} 팀당 ${(X.length/n).toFixed(1)}: `+Object.entries(m).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ${(v/n).toFixed(1)}`).join(" · "))}
 for(const [a,b] of [[0,1],[1,3],[3,6],[6,12],[12,99]]){const X=D.filter(d=>d[1]>=a&&d[1]<b),m={};for(const d of X)m[d[0]]=(m[d[0]]||0)+1;o.push(`길이${a}~${b}초 팀당 ${(X.length/n).toFixed(1)}: `+Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>`${k} ${(v/n).toFixed(1)}`).join(" · "))}return o.join("\n")}
