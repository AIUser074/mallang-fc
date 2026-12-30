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


/* 압박받을 때 실제로 고르는 행동 비율, 압박 속에 한 선수가 공을 끄는 시간, 점유율(점유 팀) */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1187000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const nm=i%2?PP:[PP[1],PP[0]];
 const c={},H=[],pos=[0,0];let w=null,t0=0,pt=0;CM._optHook=(p,o)=>{if(p.gk||CM.phase!=="play"||!o.length)return;const near=CM.ps.some(q=>q.t!==p.t&&!q.gk&&!q.red&&cDist(q,p)<110);if(!near)return;const x=o[0],k=x.carry||x.drv?"몰기":x.bp?"패스":x.sh?"지키기":x.kk==="s"?"슛":x.clr||x.cl?"걷어내기":"기타";c[k]=(c[k]||0)+1};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,o=M.phase==="play"?M.ball.own:null;if(o)pos[o.t]+=1/60;if(o!==w){if(w&&!w.gk&&pt>.3)H.push([M.clock-t0,pt]);w=o;t0=M.clock;pt=0}if(o&&M.ps.some(q=>q.t!==o.t&&!q.red&&cDist(q,o)<110))pt+=1/60}
 return {c,H,pos,nm,s:CM.score,k:CM.log.filter(e=>e.type==="kick"&&(e.k==="g"||e.k==="t")).length}}
function reduce(R){const c={},H=R.flatMap(r=>r.H).sort((a,b)=>a[1]-b[1]);for(const r of R)for(const k in r.c)c[k]=(c[k]||0)+r.c[k];const n=Object.values(c).reduce((a,b)=>a+b,0),q=R.filter(r=>r.nm.includes("점유")).map(r=>{const j=r.nm.indexOf("점유");return r.pos[j]/(r.pos[0]+r.pos[1])});return "압박 속 선택 "+Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x[0]+" "+(x[1]/n*100).toFixed(0)+"%").join(" · ")+` | 압박 속 끄는 시간 중앙 ${H[H.length>>1][1].toFixed(2)} 상위10% ${H[Math.floor(H.length*.9)][1].toFixed(2)}초 · 3초+ 경기당 ${(H.filter(h=>h[1]>3).length/R.length).toFixed(1)} | 점유 팀 점유율 ${(q.reduce((a,b)=>a+b,0)/q.length*100).toFixed(1)}% | 패스 경기당 ${(R.reduce((s,r)=>s+r.k,0)/R.length).toFixed(0)}`}
