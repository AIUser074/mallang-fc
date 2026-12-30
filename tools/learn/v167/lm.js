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


/* 최종수비: 상대 필드 선수가 공을 몰고 골문 쪽으로 오는데(3m/s+) 공보다 골문 쪽 우리 필드 수비가 1명뿐 = 장면 시작. 그 수비의 모드·거리·속도, 제쳐짐(3초), 골(6초), 슛. 0명이 되는 횟수도 */
function perMatch(i){const OPM={};const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1441000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});
 const E=[],W=[];let op=0,op2=0,last=-9,z0=0,was0=0,n=0,sc=0;while(CM.phase!=="end"){cmStep(1/60);const M=CM,w=M.ball.own;
  for(;n<M.log.length;n++){const e=M.log[n];for(const z of W)if(e.type==="tackle"&&e.p===z.q.id&&M.clock-z.t<3)z.e.tk=1;for(const z of W)if(e.type==="kick"&&e.k==="s"&&e.p===z.w.id&&M.clock-z.t<4)z.e.sh=1;for(const z of W)if(e.type==="poke"&&e.p===z.q.id&&M.clock-z.t<3)z.e.pk=1}
  const s=M.score[0]+M.score[1];if(s>sc){for(const z of W)if(M.clock-z.t<6)z.e.goal=1;sc=s}
  for(let k=W.length-1;k>=0;k--){const z=W[k],q=z.q,c=z.w,dt=M.clock-z.t;if(dt>6){W.splice(k,1);continue}if(M.phase!=="play")continue;if(dt<3&&M.ball.own===c){const G={x:cGX(c.t),y:CFD.GC},gl=cDist(c,G)||1;if(!z.e.bt&&((q.x-c.x)*(G.x-c.x)+(q.y-c.y)*(G.y-c.y))/gl<-10){z.e.bt=1;z.e.btd=cDist(q,c)/40}const md=q.br.mode;z.e.m[md]=(z.e.m[md]||0)+1;z.e.md=Math.min(z.e.md,cDist(q,c)/40)}if(M.ball.own&&M.ball.own.t!==c.t)z.e.won=z.e.won||(dt<4?1:0)}
  if(M.phase!=="play"||!w||w.gk){was0=0;continue}const G={x:cGX(w.t),y:CFD.GC},gl=cDist(w,G)||1,gs=M.ps.filter(q=>q.t!==w.t&&!q.gk&&!q.red&&cDist(q,G)<gl-20);
  if(!gs.length&&cU(w.t,w.x)>.45){if(!was0)z0++;was0=1}else was0=0;
  {const gx=(G.x-w.x)/gl,gy=(G.y-w.y)/gl,vv=w.vx*gx+w.vy*gy;if(vv>100&&gl<1080){op2+=1/60;if(!M.ps.some(q=>{if(q.t===w.t||q.gk||q.red)return false;const al=(q.x-w.x)*gx+(q.y-w.y)*gy,la=Math.abs((q.x-w.x)*-gy+(q.y-w.y)*gx);return al>0&&la<100})){op+=1/60;const L=M.ps.filter(q=>q.t!==w.t&&!q.gk&&!q.red).map(q=>({q,s:cDist(q,G)-gl})).sort((a,b)=>cDist(a.q,w)-cDist(b.q,w)),gsd=L.filter(z=>z.s<0)[0];const k=!gsd?"골문쪽0명":gsd.q.br.mode+(gsd.q.s!=="ok"?"!":"");OPM[k]=(OPM[k]||0)+1/60}}}
  const v=(w.vx*(G.x-w.x)+w.vy*(G.y-w.y))/gl;if(gs.length!==1||v<120||cU(w.t,w.x)<.35||M.clock-last<3)continue;last=M.clock;const q=gs[0],mt=M.ps.filter(o=>o.t===w.t&&o!==w&&!o.gk&&!o.red&&cDist(o,G)<gl+120).length;const e={d:cDist(q,w)/40,gd:gl/40,at:mt,m:{},md:99,m0:q.br.mode};E.push(e);W.push({t:M.clock,q,w,e})}
 return {OPM,E,z0,op,op2,g:CM.score[0]+CM.score[1]}}
function reduce(R){const A=R.flatMap(r=>r.E),N=R.length,p=f=>(A.filter(f).length/A.length*100).toFixed(0)+"%",m={};let mt=0;for(const e of A)for(const k in e.m){m[k]=(m[k]||0)+e.m[k];mt+=e.m[k]}return `마지막 1명 장면 ${(A.length/N).toFixed(2)}/경기 · 공 가진 채 제침 ${p(e=>e.bt)} · 태클 ${p(e=>e.tk)} 찌르기 ${p(e=>e.pk)} · 뺏음 ${p(e=>e.won)} · 슛 ${p(e=>e.sh)} · 골 ${p(e=>e.goal)} · 골문 길 빔 ${(R.reduce((s,r)=>s+r.op,0)/N).toFixed(1)}초/경기(몰고 온 시간의 ${(R.reduce((s,r)=>s+r.op,0)/R.reduce((s,r)=>s+r.op2,0)*100).toFixed(0)}%) · 뒤에 0명 ${(R.reduce((s,r)=>s+r.z0,0)/N).toFixed(2)}/경기 · 골 ${(R.reduce((s,r)=>s+r.g,0)/N).toFixed(2)}\n   길 빌 때 가까운 수비: `+(()=>{const c={};for(const r of R)for(const k in r.OPM)c[k]=(c[k]||0)+r.OPM[k]/N;return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,9).map(x=>x[0]+" "+x[1].toFixed(1)+"초").join(" · ")})()+`\n   모드 `+Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,7).map(x=>x[0]+" "+(x[1]/mt*100).toFixed(0)+"%").join(" · ")}
