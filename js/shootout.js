/* penalty shootout, played on the match pitch. A knockout tie that ends level goes to five kicks each, then sudden death.
   The kicks are the engine's own penalties (cmRestart "pk": taker, keeper guess, save chance) - nothing is rolled here.
   Everyone else waits on the halfway line. If I'm the taker I aim with the sweeping marker; if I'm the keeper I pick the dive (↑ ↓, or stay).
   The shootout lives outside the match record: its shots and goals never reach the stats, the score or the ratings. */
const SO_DUR=CFD.DUR,SO_INTRO=2.2,SO_RES=1.6,SO_FIN=3.2;
{const _n=cmNew;cmNew=function(o){CFD.DUR=SO_DUR;const ko=!!(o&&o.ko)||!!(typeof APP!=="undefined"&&APP.live&&APP.live.f&&APP.live.f.cup&&!CAR.watching);_n(o);if(CM)CM.ko=ko}}
{const _s=cmSubs;cmSubs=function(){if(CM&&CM.so)return;return _s.apply(this,arguments)}}
{const _e=cmEnd;cmEnd=function(){const M=CM;if(M&&M.so&&!M.so.done)return;if(M&&M.ko&&!M.so&&M.score[0]===M.score[1]){soStart(M);return}_e()}}
{const _st=cmStep;cmStep=function(dt){const M=CM;if(M&&M.so&&!M.so.done&&M.phase!=="end")return soTick(M,dt,_st);return _st(dt)}}
/* a human keeper picks the dive; the save itself is the engine's (right side + reflexes vs the placement) */
{const _sh=cmShoot;cmShoot=function(p,d,pw,pf,ex,ha){_sh.apply(this,arguments);const M=CM,S=M&&M.so;if(S&&S.hk&&M.pkg&&M.pkg.k===S.hk){M.pkg.side=S.dive|0}}}
function soStart(M){M.phase="so";const ord=t=>{const ps=M.ps.filter(p=>p.t===t&&!p.red&&!p.off&&!p.gk).sort((a,b)=>(b.st.sho+b.st.com+(b.ppm&&b.ppm.setp?30:0))-(a.st.sho+a.st.com+(a.ppm&&a.ppm.setp?30:0)));
    const i=ps.indexOf(M.me);if(i>2){ps.splice(i,1);ps.splice(2,0,M.me)}/* my man takes one of the first three */const k=M.teams[t].gk;if(k&&!k.red&&!k.off)ps.push(k);return ps};
  M.so={st:"intro",T:0,g:[[],[]],o:[ord(0),ord(1)],n:[0,0],t:M_r()<.5?0:1,L0:M.log.length,E0:M.ev.length,st0:JSON.parse(JSON.stringify(M.stats||{})),sc0:M.score.slice(),pin:new Map(),D0:CFD.DUR};CFD.DUR=1e9;/* the clock is past full time: lift it so the engine keeps stepping the kicks */
  const all=M.ps.filter(p=>!p.red&&!p.off);all.sort((a,b)=>a.t-b.t||(a.gk?1:0)-(b.gk?1:0));const n=all.length;all.forEach((p,i)=>M.so.pin.set(p,{x:CFD.MX+(p.t?26:-26),y:CFD.GC+(i-(n-1)/2)*Math.min(64,1200/n)}));
  M.camF={x:CFD.MX,y:CFD.GC,w:CFD.WW+80,h:CFD.WH+80};M.msg=null;Object.assign(M.ball,{x:CFD.MX,y:CFD.GC,z:0,vx:0,vy:0,vz:0,own:null,held:null});
  if(typeof CAR!=="undefined"&&CAR.ff&&typeof carFF==="function")carFF(false);if(typeof sfx==="function")sfx("whistle")}
function soPinAll(M,skip){for(const [p,q] of M.so.pin){if(skip&&skip.includes(p))continue;p.x=q.x;p.y=q.y;p.vx=p.vy=0;p.ix=p.iy=0;p.spr=false;const S=M.so,t=S.cur?S.cur.t:S.t;p.dir={x:cSg(t),y:0}}}
function soTotals(S){return[S.g[0].reduce((a,b)=>a+b,0),S.g[1].reduce((a,b)=>a+b,0)]}
function soOver(S){const [a,b]=soTotals(S),na=S.g[0].length,nb=S.g[1].length;if(na<=5&&nb<=5){if(a+(5-na)<b||b+(5-nb)<a)return true;if(na===5&&nb===5)return a!==b;return false}return na===nb&&a!==b||na>=30}
function soSet(M){const S=M.so,t=S.t,list=S.o[t];if(!list.length){S.g[t].push(0);return soNext(M)}const tk=list[S.n[t]%list.length];S.n[t]++;const k=M.teams[1-t].gk,gx=cGX(t),sx=gx-cSg(t)*200;
  soPinAll(M);tk.x=sx-cSg(t)*130;tk.y=CFD.GC+30;if(k&&!k.red){k.x=gx-cSg(t)*14;k.y=CFD.GC;k.vx=k.vy=0;k.dir={x:-cSg(t),y:0};k.kst=0}
  S.hk=k&&k.human?k:null;if(S.hk)k.human=false;/* the engine keeper makes the save, I make the guess */S.dive=0;
  S.cur={t,tk,k,kicked:false,T:0,sx};cmRestart("pk",t,sx,CFD.GC,tk);M.msg=null;S.st="kick";S.T=0;
  M.camF={x:gx-cSg(t)*300,y:CFD.GC,w:980,h:640}}
function soNext(M){const S=M.so;if(soOver(S)){S.st="fin";S.T=0;S.done=false;const [a,b]=soTotals(S);S.win=a>b?0:1;M.camF={x:CFD.MX,y:CFD.GC,w:CFD.WW+80,h:CFD.WH+80};if(typeof sfx==="function")sfx("whistle");return}
  S.t=1-S.t;soSet(M)}
function soTick(M,dt,step){const S=M.so;S.T+=dt;if(S.st!=="kick")M.t+=dt;
  if(S.st==="intro"){soPinAll(M);if(S.T>SO_INTRO)soSet(M);return}
  if(S.st==="res"){const B=M.ball;B.x+=B.vx*dt;B.y+=B.vy*dt;const f=Math.exp(-2.2*dt);B.vx*=f;B.vy*=f;if(B.z>0||B.vz>0){B.vz-=392*dt;B.z=Math.max(0,B.z+B.vz*dt);if(B.z===0)B.vz=0}
    B.x=clamp(B.x,CFD.X0-CFD.GD+8,CFD.X1+CFD.GD-8);B.y=clamp(B.y,CFD.Y0-30,CFD.Y1+30);if(S.T>SO_RES)soNext(M);return}
  if(S.st==="fin"){soPinAll(M);if(S.T>SO_FIN){S.done=true;soFinish(M)}return}
  /* kick: the engine runs the penalty; everyone else stays put */
  const C=S.cur;C.T+=dt;if(S.hk&&!C.kicked){/* my guess: ↑ ↓ or nothing */const up=CK.up||CK.jy<-.35,dn=CK.down||CK.jy>.35;S.dive=up&&!dn?-1:dn&&!up?1:0}
  step(dt);const B=M.ball,keep=[C.tk,C.k];
  if(!C.kicked){if(M.phase==="play"&&Math.hypot(B.vx,B.vy)>250){C.kicked=true;C.kT=0;C.px=C.tk.x;C.py=C.tk.y}else{if(M.phase==="play"){C.pT=(C.pT||0)+dt;if(C.pT>3){C.kicked=true;C.kT=9}}if(C.k&&!C.k.red){C.k.x=cGX(C.t)-cSg(C.t)*14;C.k.y=CFD.GC;C.k.vx=C.k.vy=0}soPinAll(M,keep);return}}
  C.kT+=dt;soPinAll(M,keep);C.tk.x=C.px;C.tk.y=C.py;C.tk.vx=C.tk.vy=0;
  let r=null;if(M.phase==="goal")r=1;else if(M.phase==="restart"||M.phase==="end")r=0;else if(B.own||B.held)r=0;else if(C.kT>2.6)r=0;else if(C.kT>.25&&B.vx*cSg(C.t)<-20)r=0;else if(C.kT>.6&&Math.hypot(B.vx,B.vy)<40)r=0;
  if(r==null)return;
  if(r===1){M.score=S.sc0.slice()}S.g[C.t].push(r);S.last={r,t:C.t,T:M.t,who:C.tk,saved:!r&&C.k&&(B.own===C.k||B.held===C.k||C.kT<1.2&&cDist(B,C.k)<90)};
  if(S.hk){S.hk.human=true;S.hk=null}M.phase="so";M.pkg=null;M.rs=null;M.msg=null;B.own=null;B.held=null;if(r===1){B.vx*=.15;B.vy*=.15}S.st="res";S.T=0}
function soFinish(M){const S=M.so;M.log.length=S.L0;M.ev.length=S.E0;M.stats=S.st0;M.score=S.sc0.slice();M.pen=soTotals(S);M.camF=null;CFD.DUR=S.D0;M.phase="play";cmEnd()}
/* the board: one row of kicks per side, the side about to kick marked; a banner for the start, each kick and the end */
function soDraw(M){const S=M.so;if(!S)return;const g=ctx,w=W,h=H,sc=clamp(Math.min(w/900,h/560),.7,1.25);g.save();g.setTransform(RS,0,0,RS,0,0);
  const n=Math.max(5,S.g[0].length,S.g[1].length),r=10*sc,gap=26*sc,bw=(118+n*gap+46)*sc/sc,x0=w/2-bw/2,y0=118*sc+34*sc;
  const tot=soTotals(S),cur=S.st==="kick"?S.cur.t:S.st==="res"?null:null;
  g.fillStyle="rgba(10,14,24,.78)";roundRect(g,x0-10*sc,y0-34*sc,bw+20*sc,76*sc,14*sc);g.fill();
  for(let t=0;t<2;t++){const y=y0+(t?20:-14)*sc,T=M.teams[t];g.fillStyle=T.color;roundRect(g,x0,y-9*sc,8*sc,18*sc,3*sc);g.fill();
    g.textAlign="left";g.textBaseline="middle";g.fillStyle=cur===t?"#fff":"#c9cfdc";g.font=`600 ${13*sc}px ${FONT_B}`;let nm=T.name||"";while(g.measureText(nm).width>90*sc&&nm.length>2)nm=nm.slice(0,-1);g.fillText(nm,x0+16*sc,y);
    for(let i=0;i<n;i++){const cx=x0+118*sc+i*gap,v=S.g[t][i];g.beginPath();g.arc(cx,y,r,0,7);if(v===1){g.fillStyle="#3ccf7a";g.fill();g.strokeStyle="#fff";g.lineWidth=2*sc;g.beginPath();g.moveTo(cx-4*sc,y);g.lineTo(cx-1*sc,y+4*sc);g.lineTo(cx+5*sc,y-4*sc);g.stroke()}
      else if(v===0){g.strokeStyle="#ff5a5a";g.lineWidth=2.2*sc;g.stroke();g.beginPath();g.moveTo(cx-4*sc,y-4*sc);g.lineTo(cx+4*sc,y+4*sc);g.moveTo(cx+4*sc,y-4*sc);g.lineTo(cx-4*sc,y+4*sc);g.stroke()}
      else{const nx=cur===t&&i===S.g[t].length;g.strokeStyle=nx?"#ffd23f":"rgba(255,255,255,.28)";g.lineWidth=(nx?2.4:1.5)*sc;g.stroke();if(nx){g.globalAlpha=.35+.3*Math.sin(M.t*7);g.fillStyle="#ffd23f";g.fill();g.globalAlpha=1}}}
    g.textAlign="right";g.font=`700 ${24*sc}px ${FONT_D}`;g.fillStyle=S.st==="fin"&&S.win===t?"#ffd23f":"#fff";g.fillText(tot[t],x0+bw,y+1*sc)}
  const big=(txt,col,a,sub)=>{g.globalAlpha=a;g.textAlign="center";g.textBaseline="middle";g.font=`700 ${Math.round(56*sc)}px ${FONT_D}`;const tw=g.measureText(txt).width+70*sc;g.fillStyle="rgba(10,14,24,.72)";roundRect(g,w/2-tw/2,h*.3-40*sc,tw,80*sc+(sub?44*sc:0),18*sc);g.fill();g.fillStyle=col;g.fillRect(w/2-tw/2+18*sc,h*.3+34*sc,tw-36*sc,3*sc);outlined(g,txt,w/2,h*.3,col,Math.round(56*sc),FONT_D,3*sc);if(sub)outlined(g,sub,w/2,h*.3+60*sc,"#fff",Math.round(20*sc),FONT_B,3*sc);g.globalAlpha=1};
  if(S.st==="intro")big("승부차기","#ffd23f",Math.min(1,S.T*3,(SO_INTRO-S.T)*3+.4));
  if(S.st==="res"&&S.last){const L=S.last,a=Math.min(1,S.T*5,(SO_RES-S.T)*3);big(L.r?"골":L.saved?"선방":"실축",L.r?"#3ccf7a":L.saved?"#5ab8ff":"#ff5a5a",a,L.who===M.me?"나":null)}
  if(S.st==="fin"){const T=M.teams[S.win];big(`${tot[0]} : ${tot[1]}`,"#fff",Math.min(1,S.T*3),T.name+" 🏆")}
  /* my dive: two chevrons over and under my keeper, the picked one lit */
  if(S.st==="kick"&&S.hk&&!S.cur.kicked&&typeof cmW2S==="function"){const k=S.cur.k,p=cmW2S(k.x,k.y);for(const s of [-1,1]){const on=S.dive===s,yy=p.y+s*52*sc;g.fillStyle=on?"#ffd23f":"rgba(255,255,255,.45)";g.beginPath();g.moveTo(p.x-12*sc,yy-s*6*sc);g.lineTo(p.x+12*sc,yy-s*6*sc);g.lineTo(p.x,yy+s*8*sc);g.closePath();g.fill()}}
  g.restore()}
{const _r=cmRender;cmRender=function(t){_r(t);const M=CM;if(M&&M.so&&!M.so.done)soDraw(M)}}
/* the kicks decide the tie: the fixture keeps them (cuDecide uses them instead of rolling its own) */
{const _oe=window.careerOnEnd;window.careerOnEnd=function(M){if(M&&M.pen&&typeof APP!=="undefined"&&APP.live&&APP.live.f&&APP.live.f.cup&&!CAR.watching){const L=APP.live;L.f.pen=L.home?[M.pen[0],M.pen[1]]:[M.pen[1],M.pen[0]]}return _oe(M)}}
