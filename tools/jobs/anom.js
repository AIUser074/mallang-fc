/* 이상 장면 탐지기 (2026-12-15부터 능력치 제각각 선수단 — 실제 커리어 경기 조건) — 화면에서 "왜 저래?" 소리가 나올 만한 장면을 경기당 몇 번 나오는지 센다.
   node tools/simnode.js tools/jobs/anom.js 60 */
function perMatch(i){const P=["carousel","pulse","counter","pivo"];const m=cmNew({seed:9100+i*53,rec:true,me:null,teams:[{name:"a",color:"#fff",phil:P[i%4],lv:75},{name:"b",color:"#000",phil:P[(i+1+((i/4)|0)%3)%4],lv:75}]});
 const C={farClump:0,clump:0,ballIgn:0,jitter:0,openNet:0,badBack:0,pingpong:0,gkOut:0,statue:0,rsSlow:0};const E={};const dt=1/60;let n=0;
 const st={};const on=(k,id,cond,need)=>{const key=k+id;if(cond){st[key]=(st[key]||0)+dt*3;if(st[key]>=need&&!st[key+"_f"]){st[key+"_f"]=1;C[k]++;(E[k]=E[k]||[]).length<4&&E[k].push(Math.round(m.clock*10)/10)}}else{st[key]=0;st[key+"_f"]=0}};
 const hist={};let lastPass=[];let rs0=null;
 while(m.phase!=="end"&&n<40000){const nk=m.log.length;cmStep(dt);n++;
  for(let j=nk;j<m.log.length;j++){const e=m.log[j];if(e.type==="kick"&&e.k==="g"&&e.tx!=null){const to=m.ps.find(q=>Math.hypot(q.x-e.tx,q.y-e.ty)<60&&q.t===e.tm&&q.id!==e.p);lastPass.push({t:e.t,a:e.p,b:to?to.id:-1});lastPass=lastPass.filter(x=>x.t>m.clock-10);
     const pr=e.p+"-"+(to?to.id:-1),rp=(to?to.id:-1)+"-"+e.p;const c=lastPass.filter(x=>(x.a+"-"+x.b)===pr||(x.a+"-"+x.b)===rp).length;if(c===4){C.pingpong++}}
   if(e.type==="kick"&&e.k==="g"&&e.tx!=null){const p=m.ps.find(q=>q.id===e.p);if(p&&!p.gk){const G=cGX(p.t);if(Math.abs(e.x-G)<CFD.BOXD&&Math.abs(e.y-CFD.GC)<CFD.BOXH&&cGeoXG(p.t,{x:e.x,y:e.y})>.4&&cmLane(p.t,{x:e.x,y:e.y},{x:G,y:CFD.GC})>60&&(e.tx-e.x)*cSg(p.t)<-60){C.badBack++}}}}
  if(m.phase==="restart"){if(rs0==null)rs0=m.clock;else if(m.clock-rs0>4&&!st.rsF){st.rsF=1;C.rsSlow++}continue}rs0=null;st.rsF=0;if(m.phase!=="play"||n%3)continue;
  const B=m.ball,o=B.own;
  /* clump */for(const t of [0,1]){const F=m.ps.filter(q=>q.t===t&&!q.gk&&!q.red);let cl=false,far=false;for(const a of F){const nb=F.filter(q=>q!==a&&cDist(q,a)<120);if(nb.length>=2&&cDist(nb[0],nb[1])<120){cl=true;far=cDist(a,m.ball)>320;break}}on("clump",t,cl,1);on("farClump",t,cl&&far,1)}
  /* ball ignored */{const loose=!o&&!B.held&&B.z<30&&Math.hypot(B.vx,B.vy)<150;let mv=false;if(loose)for(const q of m.ps){if(q.red)continue;const d=cDist(q,B)||1;if(((B.x-q.x)*q.vx+(B.y-q.y)*q.vy)/d>100){mv=true;break}}on("ballIgn","",loose&&!mv,1.5)}
  /* jitter */for(const q of m.ps){if(q.red)continue;const h=hist[q.id]=hist[q.id]||[];const sp=Math.hypot(q.vx,q.vy);h.push({t:m.clock,vx:q.vx,vy:q.vy,sp});while(h.length&&h[0].t<m.clock-1.5)h.shift();let flips=0;for(let k=5;k<h.length;k+=5){const a=h[k-5],b=h[k];if(a.sp>100&&b.sp>100&&(a.vx*b.vx+a.vy*b.vy)/(a.sp*b.sp)<-.5)flips++}if(flips>=3&&!st["jit"+q.id]){C.jitter++;st["jit"+q.id]=m.clock}if(st["jit"+q.id]&&m.clock-st["jit"+q.id]>3)st["jit"+q.id]=0}
  /* open net */if(o&&!o.gk){const t=o.t,G=cGX(t),K=m.teams[1-t].gk,kOff=K&&!K.red?Math.hypot(K.x-G,K.y-CFD.GC):999;const near=Math.hypot(G-o.x,CFD.GC-o.y)<480;on("openNet",o.id,near&&kOff>200&&cOpenAng(t,o)>.5,1.2)}else{}
  /* keeper out */for(const t of [0,1]){const K=m.teams[t].gk;if(!K||K.red)continue;const G=cOX(t);const oppHas=o&&o.t!==t;const inHalf=Math.abs(B.x-G)<CFD.W/2;on("gkOut",t,oppHas&&inHalf&&Math.abs(K.x-G)>480&&!B.held,1)}
  /* statue */for(const q of m.ps){if(q.red||q.gk)continue;const defd=o&&o.t!==q.t;on("statue",q.id,defd&&cDist(q,B)<600&&Math.hypot(q.vx,q.vy)<15&&/* only when the play is moving: a block standing still while the man on the ball stands still is waiting, not asleep */Math.hypot(o.vx,o.vy)>60,3)}}
 return {C,E}}
function reduce(R){const K={};for(const r of R)for(const k in r.C)K[k]=(K[k]||0)+r.C[k];const N=R.length;const nm={farClump:"먼 뭉침(공 8m+)",clump:"뭉침",ballIgn:"방치된 공",jitter:"떨림",openNet:"빈 골문 안 쏨",badBack:"좋은 자리 백패스",pingpong:"왕복 패스",gkOut:"키퍼 엉뚱",statue:"멍하니 서기",rsSlow:"재시작 지연"};
 const ex=k=>{const r=R.findIndex(x=>x.E[k]&&x.E[k].length);return r<0?"":` (예: 경기 ${r} ${R[r].E[k][0]}초)`};
 return Object.keys(nm).map(k=>`${nm[k]}: 경기당 ${(K[k]/N).toFixed(2)}${ex(k)}`).join("\n")}
