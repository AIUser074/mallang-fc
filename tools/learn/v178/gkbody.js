/* 키퍼 이동 측정 (v178) */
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


/* 키퍼가 사람들 사이를 어떻게 지나가나: 앞에 사람이 붙어 있을 때(1.1m 안, 진행 방향)와 없을 때 속도, 얼마나 밀고 밀리나 — 코너 뒤 3초 / 그 밖의 경기 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1241000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const R=[];let ck=null;
 while(CM.phase!=="end"){const M=CM,n=M.log.length,P=M.teams.map(T=>({k:T.gk,x:T.gk.x,y:T.gk.y})),ph=M.phase;cmStep(1/60);for(let j=n;j<M.log.length;j++){const e=M.log[j];if(e.type==="kick"&&e.rs==="ck"&&e.k==="l")ck={t:M.clock,tm:1-e.tm}}
  if(ph!=="play"||M.phase!=="play")continue;for(let t=0;t<2;t++){const o=P[t],k=M.teams[t].gk;if(o.k!==k||k.kst)continue;const dx=k.x-o.x,dy=k.y-o.y,d=Math.hypot(dx,dy),v=d*60/40;if(v<1||v>12)continue;let nd=99;for(const q of M.ps){if(q===k||q.red)continue;const ox=q.x-o.x,oy=q.y-o.y,od=Math.hypot(ox,oy);if(od<44&&(ox*dx+oy*dy)>.5*od*d)nd=Math.min(nd,od)}
    R.push([ck&&ck.tm===t&&M.clock-ck.t<3?1:0,k.runT!=null&&M.clock-k.runT<.03?1:0,nd<44?1:0,v])}}return R}
function reduce(R){const A=[].concat(...R),o=[];for(const c of [1,0])for(const r of [1,0])for(const b of [0,1]){const q=A.filter(e=>e[0]===c&&e[1]===r&&e[2]===b).map(e=>e[3]).sort((x,y)=>x-y);if(q.length)o.push(`${c?"코너 3초":"그 밖  "} ${r?"공중볼 뛰어나감":"다른 이동    "} 앞에 사람 ${b?"있음":"없음"}: ${(q.length/60/R.length).toFixed(2)}초/경기 속도 중앙 ${q[q.length>>1].toFixed(1)} 상위10% ${q[Math.floor(q.length*.9)].toFixed(1)} m/s`)}return o.join("\n")}
