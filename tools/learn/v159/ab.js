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


/* 점유 팀(또는 중립)이 공을 잡고 고르는 것: 종류·방향, 압박별, 소유가 공격 1/3까지 가는 시간 */
const PRS=[["점유","버스"],["점유","중립"],["중립","버스"]];
function perMatch(i){const k=i>>1,o=["버스","중립"][i%2],sw=k%2,ST=mST(),mk=(s,col)=>({name:s,color:col,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75,flat:75});cmNew({seed:912000+k*53,rec:true,me:null,teams:sw?[mk(o,"#fff"),mk("점유","#000")]:[mk("점유","#fff"),mk(o,"#000")]});let a=0,b=0;while(CM.phase!=="end"){cmStep(1/60);if(CM.phase==="play"&&CM.possTeam!=null){if(CM.possTeam===(sw?1:0))a++;else b++}}return [i%2,CM.score[sw?1:0],CM.score[sw?0:1],a/(a+b)]}
function reduce(R){return [0,1].map(j=>{const r=R.filter(x=>x[0]===j),n=r.length,m=k=>r.reduce((a,x)=>a+x[k],0)/n,sd=k=>Math.sqrt(r.reduce((a,x)=>a+(x[k]-m(k))**2,0)/n/n);return ["버스","중립"][j]+" n"+n+" 득 "+m(1).toFixed(2)+"±"+sd(1).toFixed(2)+" 실 "+m(2).toFixed(2)+"±"+sd(2).toFixed(2)+" 점유 "+(m(3)*100).toFixed(1)+"% 승점 "+(r.reduce((a,x)=>a+(x[1]>x[2]?3:x[1]===x[2]?1:0),0)/n).toFixed(2)}).join("\n")}