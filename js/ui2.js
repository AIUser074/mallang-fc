"use strict";
/* 화면 다듬기 v117: 밤 경기장 · 분필 선 · 유니폼 노랑.
   - 표면: 테두리 상자 대신 잔디 색 단계(위쪽에 빛 한 줄), 경계선은 분필처럼 옅게
   - 큰 글자(클럽·제목)는 Black Han Sans, 숫자는 Oswald, 본문은 IBM Plex Sans KR
   - 탭은 아이콘+짧은 이름, 휴대폰은 아래 막대
   - 시작 화면: 밤 경기장 위에서 젤리 선수들이 공을 돌리는 타이틀 */
(function(){const st=document.createElement("style");st.textContent=`
#mfc{--pitch:#0a2219;--turf:#10301f;--turf2:#163b28;--turf3:#1d4732;--line:rgba(238,243,236,.08);--line2:rgba(238,243,236,.16);
  background:radial-gradient(140% 70% at 50% -20%,#1c5a3b 0%,rgba(28,90,59,0) 60%),repeating-linear-gradient(90deg,#0a2219 0 140px,#0c261c 140px 280px);background-color:#0a2219}
#mfc .panel,#mfc .card{border:0;border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,0) 60%),var(--turf);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 10px 24px -18px rgba(0,0,0,.8)}
#mfc .panel h2{font-size:15px;letter-spacing:.01em;display:flex;align-items:center;gap:8px}
#mfc .panel>h2:first-child::before{content:"";width:3px;height:14px;border-radius:2px;background:var(--chalk3);flex:none}
#mfc h1{font-family:"Black Han Sans","IBM Plex Sans KR",sans-serif;font-weight:400;font-size:30px;letter-spacing:0}
#mfc .btn{border:0;background:rgba(238,243,236,.07);box-shadow:inset 0 0 0 1px rgba(238,243,236,.1)}
#mfc .btn:hover{background:rgba(238,243,236,.12)}
#mfc .btn.main{box-shadow:0 10px 22px -10px var(--club),inset 0 -2px 0 rgba(0,0,0,.18);border-radius:12px}
#mfc .opt{border:0;background:rgba(238,243,236,.05);box-shadow:inset 0 0 0 1px rgba(238,243,236,.08)}
#mfc .opt:hover{background:rgba(238,243,236,.09)}
#mfc table th{border-bottom-color:var(--line2)}
/* the top bar: glass over the pitch */
#mfc .top{background:rgba(8,26,19,.8);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:0;box-shadow:0 1px 0 var(--line),0 8px 20px -16px #000}
#mfc .top .club span{font-family:"Black Han Sans","IBM Plex Sans KR",sans-serif;font-weight:400;font-size:18px;letter-spacing:.01em}
#mfc nav button{display:flex;align-items:center;gap:7px;padding:8px 13px;border-radius:10px;transition:background .15s,color .15s}
#mfc nav button svg{width:19px;height:19px;flex:none;opacity:.75}
#mfc nav button:hover{color:var(--chalk);background:rgba(238,243,236,.05)}
#mfc nav button.on{background:rgba(255,210,63,.12);color:#ffe27a;box-shadow:none}
#mfc nav button.on svg{opacity:1}
/* the scoreboard: floodlights over it */
#mfc .board{border:0;border-radius:18px;background:radial-gradient(90% 120% at 50% -30%,rgba(255,255,255,.08),rgba(255,255,255,0) 60%),#061810;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 18px 36px -24px #000}
#mfc .board .comp{border-bottom:0;background:rgba(0,0,0,.18)}
#mfc .board .side b{font-family:"Black Han Sans","IBM Plex Sans KR",sans-serif;font-weight:400;font-size:20px;letter-spacing:.01em}
#mfc .board .mid{font-style:italic;color:rgba(238,243,236,.35)}
#mfc .board .foot{border-top:0;background:rgba(255,255,255,.03)}
#mfc .tbtn{border:0;background:rgba(238,243,236,.06);transition:background .15s,transform .15s}
#mfc .tbtn:hover{background:rgba(238,243,236,.11)}
 #mfc .trn .tfx{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
#mfc .trn .tfx.int{margin-top:8px}
#mfc .trn .tchip{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;padding:4px 10px;border-radius:999px;background:rgba(238,243,236,.06);color:var(--chalk2)}
#mfc .trn .tchip i{width:7px;height:7px;border-radius:50%}
#mfc .trn .tchip.up{background:rgba(255,210,63,.12);color:#f4f7ef}#mfc .trn .tchip.up b:last-child{color:#ffd23f;font-size:10px;letter-spacing:-2px}
#mfc .trn .tchip.all b,#mfc .trn .tchip.rest{color:var(--chalk3)}#mfc .trn .tchip.all{color:#f4f7ef}
#mfc .trn .tchip.good{color:var(--win)}#mfc .trn .tchip.bad{color:var(--loss)}
 /* training: seven focus tiles in one row, the load as one segmented bar */
#mfc .trn .tfoc{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
#mfc .trn .tfoc .tbtn{min-width:0;padding:10px 2px 8px;border-radius:12px}
#mfc .trn .tfoc .tbtn small{font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#mfc .trn .tbtn.on{background:rgba(255,210,63,.16);box-shadow:inset 0 0 0 1.5px #ffd23f;color:#ffe27a}
#mfc .trn .tint{display:grid;grid-template-columns:repeat(3,1fr);margin-top:10px;border-radius:12px;overflow:hidden;background:rgba(0,0,0,.2);box-shadow:inset 0 0 0 1px var(--line)}
#mfc .trn .tint .tbtn{flex-direction:row;justify-content:center;gap:6px;border-radius:0;background:none;padding:9px 4px}
#mfc .trn .tint .tbtn span{font-size:16px}#mfc .trn .tint .tbtn small{font-size:12.5px}
#mfc .trn .tint .tbtn.on{background:rgba(255,210,63,.16);box-shadow:none}
@media (max-width:860px){
  #mfc nav{background:rgba(8,26,19,.94);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-top:0;box-shadow:0 -1px 0 var(--line),0 -10px 24px -18px #000;padding:5px 4px calc(5px + env(safe-area-inset-bottom,0px))}
  #mfc nav button{flex-direction:column;gap:2px;font-size:10.5px;padding:6px 2px;border-radius:12px}
  #mfc nav button svg{width:22px;height:22px}
  #mfc nav button.on{background:none}
  #mfc nav button.on svg{filter:drop-shadow(0 0 8px rgba(255,210,63,.45))}
  #mfc .top .club span{font-size:16px}
  #mfc .top{backdrop-filter:none;-webkit-backdrop-filter:none;background:#0a2219}/* a filter here would pin the bottom bar to the header */
}
/* ---------- title screen ---------- */
#mfc .ttl{position:relative;min-height:100%;display:flex;flex-direction:column;overflow:hidden}
#mfc .ttl canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#mfc .ttl .fade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,22,15,.2) 0%,rgba(6,22,15,.15) 40%,rgba(6,22,15,.92) 78%,#06160f 100%);pointer-events:none}
#mfc .ttl .in{position:relative;margin-top:auto;padding:0 max(20px,6vw) max(28px,5vh);display:grid;gap:22px;max-width:1080px;width:100%;align-self:center}
#mfc .ttl .mark{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap}
#mfc .ttl .mark b{font:400 clamp(56px,11vw,128px)/.9 "Black Han Sans","IBM Plex Sans KR",sans-serif;color:#f4f7ef;text-shadow:0 6px 0 rgba(0,0,0,.25);letter-spacing:-.01em}
#mfc .ttl .mark b i{font-style:normal;color:#ffd23f}
#mfc .ttl .mark small{font:600 clamp(16px,2.2vw,22px)/1 Oswald,sans-serif;color:#0a2219;background:#eef3ec;border-radius:8px;padding:6px 10px 5px;margin-bottom:clamp(6px,1.4vw,16px)}
#mfc .ttl .modes{display:grid;grid-template-columns:1fr 1fr;gap:14px}
#mfc .ttl .mode{position:relative;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:6px 16px;text-align:left;border:0;border-radius:20px;padding:16px 22px 16px 12px;color:#f4f7ef;cursor:pointer;
  background:linear-gradient(135deg,rgba(255,255,255,.09),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.12),inset 0 0 0 1px rgba(255,255,255,.06),0 20px 40px -26px #000;transition:transform .18s,box-shadow .18s,background .18s}
#mfc .ttl .mode:hover{transform:translateY(-3px);background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.04))}
#mfc .ttl .mode.pl{background:linear-gradient(135deg,#ffd23f,#ffb72e);color:#1c1806;box-shadow:0 22px 40px -22px rgba(255,190,40,.7),inset 0 -3px 0 rgba(0,0,0,.12)}
#mfc .ttl .mode.pl:hover{background:linear-gradient(135deg,#ffdc5c,#ffc240)}
#mfc .ttl .mode canvas{position:static;width:92px;height:92px;grid-row:span 2}
#mfc .ttl .mode b{font:400 30px/1 "Black Han Sans","IBM Plex Sans KR",sans-serif;align-self:end}
#mfc .ttl .mode span{display:flex;gap:6px;flex-wrap:wrap;align-self:start}
#mfc .ttl .mode em{font-style:normal;color:inherit;font-size:12.5px;font-weight:700;border-radius:999px;padding:3px 10px;background:rgba(0,0,0,.14)}
#mfc .ttl .mode.mg em{background:rgba(255,255,255,.1)}
#mfc .ttl .mode:focus-visible{outline:3px solid #fff;outline-offset:3px}
#mfc .ttl .low{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
#mfc .ttl .low .btn{display:inline-flex;align-items:center;gap:8px;font-size:14px;background:rgba(0,0,0,.25)}
#mfc .ttl .hof{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}
#mfc .ttl .hof button{flex:none;display:flex;align-items:center;gap:8px;border:0;border-radius:12px;padding:8px 12px;background:rgba(0,0,0,.28);color:#eef3ec;box-shadow:inset 0 0 0 1px rgba(255,210,63,.25);font-size:13px}
#mfc .ttl .hof button b{font-weight:700}#mfc .ttl .hof .num{color:#ffd23f}
@media (max-width:640px){#mfc .ttl .modes{grid-template-columns:1fr}#mfc .ttl .mode{padding:10px 18px 10px 8px}#mfc .ttl .mode canvas{width:72px;height:72px}#mfc .ttl .mode b{font-size:26px}}
@media (prefers-reduced-motion:reduce){#mfc .ttl .mode{transition:none}}
`;document.head.appendChild(st)})();

/* ---------- tab icons: one stroke family, drawn for this game ---------- */
const UI_ICO={
  home:'<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>',
  team:'<path d="M8.5 4 4 6.5l1.6 4 2.2-.9V20h8.4V9.6l2.2.9 1.6-4L15.5 4c-.6 1.6-1.9 2.5-3.5 2.5S9.1 5.6 8.5 4z"/>',
  league:'<path d="M5 20V12h4v8M10 20V6h4v14M15 20v-5h4v5M3.5 20h17"/>',
  me:'<path d="M6.2 19.5c-1.4-1.3-2-3.4-2-5.9C4.2 8 7.6 4.5 12 4.5s7.8 3.5 7.8 9.1c0 2.5-.6 4.6-2 5.9z"/><circle cx="9.6" cy="12" r=".9" fill="currentColor"/><circle cx="14.4" cy="12" r=".9" fill="currentColor"/>',
  rec:'<path d="M6 4.5h10.5L19 7v12.5H6z"/><path d="M9 10h7M9 13.5h7M9 17h4"/>',
  tac:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M12 4.5v15"/><circle cx="7.5" cy="9" r="1.2"/><path d="m15.2 13.3 2.6 2.6m0-2.6-2.6 2.6"/><path d="M8.5 15c1.8 0 3-1.2 3.5-3"/>',
  squad:'<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8"/><path d="M15 6.4a3 3 0 0 1 0 5.2M17 14.6c1.8.6 3 2.2 3.5 4.4"/>',
  market:'<path d="M4 8.5h13l-3.5-3.5M20 15.5H7l3.5 3.5"/>'};
function uiIcon(k){const p=UI_ICO[k];return p?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`:""}
function uiNavIcons(h){return h.replace(/(<button class="[^"]*" data-tab="(\w+)">)([\s\S]*?)(<\/button>)/g,(m,a,k,t,z)=>a+uiIcon(k)+`<span>${t}</span>`+z)}
if(typeof appTop==="function"){const _t=appTop;appTop=function(){return uiNavIcons(_t.apply(this,arguments))}}
if(typeof mgrTop==="function"){const _t=mgrTop;mgrTop=function(){return uiNavIcons(_t.apply(this,arguments))}}

/* ---------- title screen ---------- */
const UI_T={raf:0};
function uiTitleStop(){if(UI_T.raf)cancelAnimationFrame(UI_T.raf);UI_T.raf=0}
appStart=function(){uiTitleStop();appSetClub(null);const H=typeof lgHof==="function"?lgHof():[];
  appRoot.innerHTML=`<div class="ttl"><canvas id="ttlcv"></canvas><div class="fade"></div><div class="in">
    <div class="mark"><b>말랑 <i>FC</i></b><small>7 vs 7</small></div>
    <div class="modes"><button class="mode pl" data-a="new-player"><canvas width="184" height="184" data-mv="pl"></canvas><b>선수</b><span><em>⚽ 직접 뛰기</em><em>📈 성장</em></span></button>
      <button class="mode mg" data-m="newmgr"><canvas width="184" height="184" data-mv="mg"></canvas><b>감독</b><span><em>🧩 전술</em><em>💸 이적</em></span></button></div>
    ${H.length?`<div class="hof">${H.slice().reverse().map((C,i)=>`<button data-lg="hof" data-i="${H.length-1-i}">🏛️ ${appFlag(C.nat)} <b>${esc(C.name)}</b><span class="num">${C.apps}·${C.goals}⚽</span>${(C.tro||[]).slice(0,4).join("")}</button>`).join("")}</div>`:""}
    <div class="low"><label class="btn">📂 불러오기<input type="file" accept=".json" data-a="import" hidden></label></div></div></div>`;
  uiTitleRun()};
/* the backdrop: a night pitch from the stand, two little sides knocking a ball about */
function uiTitleRun(){const cv=document.getElementById("ttlcv");if(!cv)return;const g=cv.getContext("2d"),r=wRng(20261221),looks=[];for(let i=0;i<10;i++)looks.push(avGen(r));
  const kits=[avKit("#ffd23f"),avKit("#3b6fd8")],still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P=looks.map((lk,i)=>({lk,num:[1,4,6,8,10,3,5,7,9,11][i],t:i%2,x:.12+(i%5)*.19+(i>4?.07:0),y:.22+Math.floor(i/5)*.22+(i%2)*.05,tx:0,ty:0,ph:i}));P.forEach(p=>{p.tx=p.x;p.ty=p.y});
  const B={x:.5,y:.33,fx:.5,fy:.33,tx:.5,ty:.33,T:0,dur:1,z:0,to:0};let last=performance.now(),own=0;
  const pass=()=>{let j=own;while(j===own)j=Math.floor(Math.random()*P.length);const a=P[own],b=P[j];B.fx=a.x+.012;B.fy=a.y;B.tx=b.x;B.ty=b.y;B.T=0;B.dur=.7+Math.hypot(b.x-a.x,b.y-a.y)*2.2;B.lob=Math.random()<.3;own=j};
  const mini=[...document.querySelectorAll("#mfc .ttl canvas[data-mv]")];
  const frame=now=>{if(!document.body.contains(cv)){uiTitleStop();return}const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
    const w=cv.clientWidth,h=cv.clientHeight,dp=Math.min(2,window.devicePixelRatio||1);if(cv.width!==Math.round(w*dp)||cv.height!==Math.round(h*dp)){cv.width=Math.round(w*dp);cv.height=Math.round(h*dp)}
    g.setTransform(dp,0,0,dp,0,0);
    /* turf: mowing stripes, chalk, floodlit pools */
    const pw=Math.max(w,Math.min(h*1.5,w*1.5)),px0=(w-pw)/2,ph=h*.78,py0=-h*.02;g.fillStyle="#123a26";g.fillRect(0,0,w,h);
    for(let i=0;i<14;i++){g.fillStyle=i%2?"#15422b":"#123a26";g.fillRect(px0+pw*i/14,0,pw/14+1,h)}
    const glow=(x,y,rr,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,`rgba(255,255,230,${a})`);gr.addColorStop(1,"rgba(255,255,230,0)");g.fillStyle=gr;g.fillRect(0,0,w,h)};glow(w*.18,-h*.1,h*.9,.13);glow(w*.82,-h*.1,h*.9,.13);
    g.strokeStyle="rgba(240,246,236,.55)";g.lineWidth=2;const X=u=>px0+u*pw,Y=v=>py0+v*ph;g.strokeRect(X(.04),Y(.06),pw*.92,ph*.86);g.beginPath();g.moveTo(X(.5),Y(.06));g.lineTo(X(.5),Y(.92));g.stroke();g.beginPath();g.arc(X(.5),Y(.49),ph*.13,0,7);g.stroke();
    g.strokeRect(X(.04),Y(.3),pw*.1,ph*.38);g.strokeRect(X(.86),Y(.3),pw*.1,ph*.38);
    /* players drift to new spots now and then; the ball goes man to man */
    if(!still){B.T+=dt;if(B.T>=B.dur+.35)pass();for(const p of P){if(Math.random()<dt*.25){p.tx=clamp(p.x+(Math.random()-.5)*.12,.08,.92);p.ty=clamp(p.y+(Math.random()-.5)*.1,.12,.62)}const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);p.mv=d>.004?1:0;if(d>.002){const s=Math.min(d,dt*.07);p.x+=dx/d*s;p.y+=dy/d*s;p.f=dx>=0?1:-1}p.ph+=dt*11*p.mv}}
    const k=clamp(B.T/B.dur,0,1),bx=X(B.fx+(B.tx-B.fx)*k),by=Y(B.fy+(B.ty-B.fy)*k)-(B.lob?Math.sin(k*Math.PI)*ph*.08:0);
    const sc=clamp(Math.min(w/1000,h/640),.62,1.35),order=P.slice().sort((a,b)=>a.y-b.y);
    for(const p of order){const x=X(p.x),y=Y(p.y);g.fillStyle="rgba(0,0,0,.22)";g.beginPath();g.ellipse(x,y+2,20*sc,6*sc,0,0,7);g.fill();g.save();g.translate(x,y);g.scale(sc,sc);avJelly(g,0,0,p.f||(p.t?-1:1),p.lk,kits[p.t],{t:t+p.ph*.1,mv:p.mv||0,phase:p.ph,num:p.num});g.restore()}
    g.fillStyle="rgba(0,0,0,.25)";g.beginPath();g.ellipse(bx,Y(B.fy+(B.ty-B.fy)*k)+2,6*sc,2.5*sc,0,0,7);g.fill();g.fillStyle="#fff";g.strokeStyle="#1b1530";g.lineWidth=1.5;g.beginPath();g.arc(bx,by-5*sc,5.5*sc,0,7);g.fill();g.stroke();
    /* the two mode portraits */
    for(const c of mini){const m=c.getContext("2d");m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,c.width,c.height);const pl=c.dataset.mv==="pl";m.save();m.translate(c.width/2,c.height*.86);m.scale(2.4,2.4);
      m.fillStyle="rgba(0,0,0,.16)";m.beginPath();m.ellipse(0,1,22,6,0,0,7);m.fill();
      if(pl){avJelly(m,-4,0,1,looks[0],kits[0],{t,mv:.6,phase:t*8,num:10});const bb=Math.abs(Math.sin(t*4))*10;m.fillStyle="#fff";m.strokeStyle="#1b1530";m.lineWidth=1.6;m.beginPath();m.arc(22,-7-bb,7,0,7);m.fill();m.stroke();m.fillStyle="#1b1530";m.beginPath();m.arc(22,-7-bb,2.6,0,7);m.fill()}
      else{avJelly(m,0,0,1,looks[3],avKit("#2b3242"),{t,mv:0,phase:0});m.fillStyle="#c99a5b";m.strokeStyle="#1b1530";m.lineWidth=1.5;m.beginPath();m.rect(10,-30,15,20);m.fill();m.stroke();m.fillStyle="#f4f1e6";m.fillRect(12,-27,11,15);m.strokeStyle="#3b6fd8";m.lineWidth=1.2;m.beginPath();m.moveTo(14,-23);m.lineTo(21,-23);m.moveTo(14,-19);m.lineTo(19,-19);m.moveTo(14,-15);m.lineTo(21,-15);m.stroke()}
      m.restore()}
    if(!still)UI_T.raf=requestAnimationFrame(frame)};
  UI_T.raf=requestAnimationFrame(frame)}
/* leaving the title: stop drawing it */
{const _h=window.appHome;if(typeof _h==="function"){appHome=function(){uiTitleStop();return _h.apply(this,arguments)}}}

/* training panel: same buttons, same data attributes, laid out as a strip and a segmented bar */
if(typeof appTrainHTML==="function")appTrainHTML=function(W){const f=W.me.focus||"bal",n=W.me.int??1;return`<div class="panel trn"><h2>훈련</h2><div class="tfoc">${Object.entries(S_TRAIN).map(([k,t])=>`<button class="tbtn ${f===k?"on":""}" data-train="${k}" data-tip="${esc(t.k.length?t.k.map(x=>UI_SN[x]||x).join(" · "):"전 능력치")}"><span>${t.ico}</span><small>${esc(t.n)}</small></button>`).join("")}</div>
  ${uiTrainFx(W,f)}<div class="tint">${S_INT.map((t,i)=>`<button class="tbtn sm ${n===i?"on":""}" data-tint="${i}"><span>${t.ico}</span><small>${esc(t.n)}</small></button>`).join("")}</div>${uiIntFx(S_INT[n])}${appPpmHTML(W)}</div>`};
/* what the pick does: the abilities it grows, with where they are now; the rest grow at half speed */
const UI_SN=Object.fromEntries(CSTATS);
function uiTrainFx(W,f){const p=W.players[W.me.pid],F=S_TRAIN[f];if(!p)return"";
  if(p.pos==="gk")return`<div class="tfx"><span class="tchip">🧤 GK</span></div>`;
  if(!F||!F.k.length)return`<div class="tfx"><span class="tchip all">⚖️ 전 능력치 <b>▲</b></span></div>`;
  return`<div class="tfx">${F.k.map(k=>{const v=Math.round(p.st[k]||0);return`<span class="tchip up"><i style="background:${appStatCol(v)}"></i>${esc(UI_SN[k]||k)} <b class="num">${v}</b><b>▲▲</b></span>`}).join("")}<span class="tchip rest">나머지 ▲</span></div>`}
function uiIntFx(I){return`<div class="tfx int"><span class="tchip">📈 ×${I.g}</span><span class="tchip ${I.fit<0?"bad":I.fit>0?"good":""}">🔋 ${I.fit>0?"+":""}${Math.round(I.fit*100)}</span>${I.inj?`<span class="tchip bad">🩹 ${(I.inj*100).toFixed(1)}%</span>`:""}</div>`}
/* traits: four slots under the training — what I have, what I'm learning (weeks left), and empty ＋ slots to start one */
if(typeof appPpmHTML==="function")appPpmHTML=function(W){const me=W.players[W.me.pid];if(!me||me.pos==="gk")return"";const L=W.me.learn,has=me.ppm||[],T=k=>W_PPM[k];
  const can=!L&&has.length<4?Object.keys(W_PPM).filter(k=>{const t=T(k);if(!t.pos.includes(me.pos)||has.includes(k))return false;for(const s in t.req||{})if((me.st[s]||0)<t.req[s])return false;if(t.wfmax&&(me.wf||3)>t.wfmax)return false;return true}):[];
  const rate=.11+((me.pers&&me.pers.prof||50)/100)*.06,wk=L?Math.ceil((1-L.p)/rate):0;
  const sl=[];for(const k of has)sl.push(`<span class="pslot own" data-tip="${esc(T(k).n)}"><em>${T(k).i}</em><small>${esc(T(k).n)}</small><button class="ppmx" data-ppmd="${k}" aria-label="버리기">✕</button></span>`);
  if(L)sl.push(`<span class="pslot lrn" data-tip="${esc(T(L.k).n)}"><em>${T(L.k).i}</em><small>${esc(T(L.k).n)}</small><i class="pbar"><b style="width:${Math.round(L.p*100)}%"></b></i><small class="wk">⏳${wk}주</small><button class="ppmx" data-ppmc="1" aria-label="그만두기">✕</button></span>`);
  while(sl.length<4){const first=sl.length===has.length+(L?1:0)&&!L&&can.length;sl.push(first?`<button class="pslot add ${APP.ppmPick?"on":""}" data-ppmp="1"><em>＋</em><small>배우기</small></button>`:`<span class="pslot empty"></span>`)}
  const pick=APP.ppmPick&&can.length?`<div class="ppick2">${can.map(k=>`<button class="tpk" data-ppml="${k}"><em>${T(k).i}</em>${esc(T(k).n)}</button>`).join("")}</div>`:"";
  return`<div class="psec"><div class="psh">🧠 특성 <span class="num">${has.length}/4</span></div><div class="pslots">${sl.join("")}</div>${pick}</div>`};
(function(){const st=document.createElement("style");st.textContent=`
#mfc .trn .psec{margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}
#mfc .trn .psh{font-size:13px;font-weight:700;color:var(--chalk2);margin-bottom:8px}#mfc .trn .psh .num{color:var(--chalk3);font-weight:500;margin-left:4px}
#mfc .trn .pslots{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
#mfc .trn .pslot{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;min-height:76px;padding:9px 4px 7px;border-radius:12px;background:rgba(238,243,236,.06);border:0;color:var(--chalk);font:inherit;text-align:center}
#mfc .trn .pslot em{font-style:normal;font-size:22px;line-height:1.1}
#mfc .trn .pslot small{font-size:11px;line-height:1.25;max-width:100%;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#mfc .trn .pslot .ppmx{position:absolute;top:3px;right:5px;opacity:.5}#mfc .trn .pslot .ppmx:hover{opacity:1}
#mfc .trn .pslot.lrn{background:rgba(169,139,255,.14);box-shadow:inset 0 0 0 1px rgba(169,139,255,.4)}
#mfc .trn .pslot.lrn .pbar{width:80%;margin-top:2px}#mfc .trn .pslot .wk{color:#c9b8ff;font-size:10.5px}
#mfc .trn .pslot.add{cursor:pointer;background:none;box-shadow:inset 0 0 0 1.5px rgba(255,210,63,.5);border:0;color:#ffe27a;border-radius:12px;outline-offset:2px}
#mfc .trn .pslot.add:hover,#mfc .trn .pslot.add.on{background:rgba(255,210,63,.12)}
#mfc .trn .pslot.empty{background:none;box-shadow:inset 0 0 0 1px rgba(238,243,236,.1)}
#mfc .trn .ppick2{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#mfc .trn .tpk{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;border:0;border-radius:999px;padding:6px 12px 6px 8px;font:inherit;font-size:13px;color:var(--chalk);background:rgba(169,139,255,.14);box-shadow:inset 0 0 0 1px rgba(169,139,255,.3);cursor:pointer}#mfc .trn .tpk:hover{background:rgba(169,139,255,.26)}#mfc .trn .tpk em{font-style:normal;font-size:16px}`;document.head.appendChild(st)})();
