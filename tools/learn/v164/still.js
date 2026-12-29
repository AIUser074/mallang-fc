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


/* 공 가진 상대가 골문 쪽으로 달려오는데 앞에 있는 수비가 서 있기: 3~7m 앞·길 옆 3m 안, 0.4초 넘게 1m/s 미만 (휘청 제외). 그 뒤 2.5초 안에 그 수비 옆을 지나갔나 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:991000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});
 const st={},E=[],W=[];let run=0;while(CM.phase!=="end"){cmStep(1/60);const M=CM,w=M.ball.own;if(M.phase!=="play"||!w||w.gk){for(const k in st)st[k]=0;continue}const v=cHyp(w.vx,w.vy),G={x:cGX(w.t),y:CFD.GC},gl=cDist(w,G)||1;
  for(let k=W.length-1;k>=0;k--){const z=W[k];if(M.clock>z.t+2.5||w.id!==z.w){W.splice(k,1);continue}const q=z.q;if((q.x-w.x)*z.ux+(q.y-w.y)*z.uy<0){z.e.by=1;W.splice(k,1)}}
  if(v<140||(w.vx*(G.x-w.x)+w.vy*(G.y-w.y))/gl/v<.35){for(const k in st)st[k]=0;continue}run+=1/60;const ux=w.vx/v,uy=w.vy/v;
  for(const q of M.ps){if(q.t===w.t||q.gk||q.red)continue;const al=(q.x-w.x)*ux+(q.y-w.y)*uy,la=Math.abs((q.x-w.x)*-uy+(q.y-w.y)*ux);if(q.s==="ok"&&al>80&&al<280&&la<120&&cHyp(q.vx,q.vy)<40){st[q.id]=(st[q.id]||0)+1/60;if(st[q.id]>.4&&st[q.id]-1/60<=.4){const e={md:q.br.mode,by:0,t:+M.clock.toFixed(1)};E.push(e);W.push({q,w:w.id,ux,uy,t:M.clock,e})}}else st[q.id]=0}}
 return {E,run,g:M_g()}}
function M_g(){return CM.score[0]+CM.score[1]}
function reduce(R){const A=R.flatMap(r=>r.E),c={};for(const e of A){c[e.md]=(c[e.md]||0)+1}return `앞에서 서 있기 경기당 ${(A.length/R.length).toFixed(2)} (그중 옆으로 지나감 ${(A.filter(e=>e.by).length/R.length).toFixed(2)}) · 몰고 달린 시간 ${(R.reduce((s,r)=>s+r.run,0)/R.length).toFixed(0)}초 · 골 ${(R.reduce((s,r)=>s+r.g,0)/R.length).toFixed(2)} · `+Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x.join(" ")).join(" ")}
