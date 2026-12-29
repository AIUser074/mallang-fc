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
const PRS=[["게겐프레스","중립"],["롱볼","중립"],["중립","버스"]];
function perMatch(i){const [a,c]=PRS[i%3],k=Math.floor(i/3),ST=mST(),mk=(s,col)=>({name:s,color:col,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75,flat:75});cmNew({seed:741000+k*53,rec:true,me:null,teams:[mk(a,"#fff"),mk(c,"#000")]});const m=CM,A=0,o={i:i%3,c:{},cf:[0,0,0],sp:[],hold:[]};let cur=null,s=null,lo=null,h=null;
 while(m.phase!=="end"){cmStep(1/60);const B=m.ball;if(m.phase!=="play"){if(s){s.end="dead";o.sp.push(s);s=null}h=null;lo=null;continue}const t=m.possTeam;
  if(t!==A){if(s){s.end="lost";s.d=m.clock-s.t0;o.sp.push(s);s=null}h=null;lo=null;continue}
  const u=cU(A,B.x);if(!s)s={t0:m.clock,u0:u,mu:u,t3:null,np:0,back:0};if(u>s.mu)s.mu=u;if(u>2/3&&s.t3==null)s.t3=m.clock-s.t0;s.d=m.clock-s.t0;
  const w=B.own;if(w&&w.t===A&&!w.gk){if(!h||h.p!==w)h={p:w,t0:m.clock,u0:cU(A,w.x),x:w.x,pr:9};const near=Math.min(...m.ps.filter(q=>q.t!==A&&!q.red&&!q.gk).map(q=>cDist(q,w)))/40;h.pr0=h.pr0??near;h.pr=near;const v=w.vx*cSg(A);if(cHyp(w.vx,w.vy)>60){const c=v/cHyp(w.vx,w.vy);o.cf[c>.5?0:c<-.5?2:1]+=1/60}else o.cf[3]=(o.cf[3]||0)+1/60;h.dt=m.clock-h.t0;h.du=(cU(A,w.x)-h.u0)*55;h.last=m.clock}
  else if(h){o.hold.push([h.dt,h.du,h.pr0,h.pr,h.u0]);h=null}}
 o.k=m.log.filter(e=>e.type==="kick"&&e.tm===A&&!e.rs).map(e=>[e.k,e.x,e.y,e.tx,e.ty,e.u]);o.ex=m.log.find(e=>e.type==="kick"&&e.tm===A&&e.k==="g");return o}
function reduce(R){return PRS.map((p,j)=>{const r=R.filter(x=>x.i===j),n=r.length,H=[].concat(...r.map(x=>x.hold)),S=[].concat(...r.map(x=>x.sp)),md=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:0},cf=[0,1,2,3].map(q=>r.reduce((s,x)=>s+(x.cf[q]||0),0)),T=cf.reduce((a,b)=>a+b,0);
 const K=[].concat(...r.map(x=>x.k)),g=K.filter(k=>k[0]==="g"&&k[3]!=null),dr=g.map(k=>{const dx=k[3]-k[1],l=Math.hypot(dx,k[4]-k[2])||1;return dx/l});const own=S.filter(s=>s.u0<.5),f3=own.filter(s=>s.t3!=null);
 const lg=S.filter(s=>s.d>=10).length;
 return `${p.join(" vs ")} (${n}): 한 명이 공 갖는 시간 중앙 ${md(H.map(h=>h[0])).toFixed(2)}초 평균 ${(H.reduce((a,h)=>a+h[0],0)/H.length).toFixed(2)} 전진 ${(H.reduce((a,h)=>a+h[1],0)/H.length).toFixed(1)}m · 공 몰 때 앞 ${(cf[0]/T*100).toFixed(0)}% 옆 ${(cf[1]/T*100).toFixed(0)} 뒤 ${(cf[2]/T*100).toFixed(0)} 서있음 ${(cf[3]/T*100).toFixed(0)}`+
 `\n   받을 때 수비 3m+ 비었으면(${H.filter(h=>h[2]>3).length}) 전진 ${(()=>{const q=H.filter(h=>h[2]>3);return (q.reduce((a,h)=>a+h[1],0)/q.length).toFixed(1)+"m 시간 "+(q.reduce((a,h)=>a+h[0],0)/q.length).toFixed(2)})()} · 땅볼패스 ${(g.length/n).toFixed(0)} 앞 ${(dr.filter(d=>d>.5).length/dr.length*100).toFixed(0)}% 옆 ${(dr.filter(d=>Math.abs(d)<=.5).length/dr.length*100).toFixed(0)} 뒤 ${(dr.filter(d=>d<-.5).length/dr.length*100).toFixed(0)}`+
 `\n   킥 ${["g","t","l","x","c","s"].map(q=>q+(K.filter(k=>k[0]===q).length/n).toFixed(1)).join(" ")} · 자기 진영에서 시작한 소유 ${(own.length/n).toFixed(1)} → 상대 1/3 도달 ${(f3.length/own.length*100).toFixed(0)}% 걸린 시간 중앙 ${md(f3.map(s=>s.t3)).toFixed(1)}초 · 10초+ 소유 ${(lg/n).toFixed(1)}`}).join("\n")+"\n"+JSON.stringify(R[0].ex)}