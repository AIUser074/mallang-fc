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


/* 대인HP의 지시를 경기마다 절반씩 중립 값으로 바꿔 어느 지시가 득실을 깎나(요인 실험). 상대는 중립·롱볼 */
const FK=["tempo","press","line","mark","trans","dbl","cpress","foul","compact","shape"];
function perMatch(i){const ST=mST(),r=(()=>{let a=(i>>1)*2654435761>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})(),on=FK.map(()=>r()<.5?1:0),op=(i>>1)%2?"중립":"롱볼",D=ST["대인HP"],N=ST["중립"],tac=Object.assign({},D.tac);
 FK.forEach((k,j)=>{if(k!=="shape"&&!on[j]){const v=N.tac[k];if(v===undefined)delete tac[k];else tac[k]=v}});const me={name:"X",color:"#fff",phil:"pulse",tac,shape:CSHAPES[on[9]?D.shape:N.shape],lv:75,flat:75},o={name:op,color:"#000",phil:"pulse",tac:ST[op].tac,shape:CSHAPES[ST[op].shape],lv:75,flat:75},h=i%2;
 cmNew({seed:3300011+i*37,rec:true,me:null,teams:h?[o,me]:[me,o]});while(CM.phase!=="end")cmStep(1/60);let xf=0,xa=0;for(const e of CM.log)if(e.type==="kick"&&e.k==="s"){if(e.tm===h)xf+=e.xg||0;else xa+=e.xg||0}return{on,op,gf:CM.score[h],ga:CM.score[1-h],xf,xa}}
function reduce(R){return R.length+""}
