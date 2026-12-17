/* ---- 감독 모드 ----
   The same world, season, owners and engine as the player mode. I am a club's manager: I pick the shape, the eleven and the way
   we play, I buy and sell inside the owner's budget, I watch the match from the touchline and change it (instructions, substitutions),
   and the owner judges me on the table like any other manager. */
const MG_TAC=[["press","압박",-1,3,["내려서","낮게","보통","높게","전방"]],["tempo","템포",0,2,["느리게","보통","빠르게"]],["line","라인",0,1,["낮게","중간"]],
  ["width","폭",0,2,["좁게","보통","넓게"]],["thru","스루",-1,3,["아주 적게","적게","보통","자주","아주 자주"]],["shoot","슈팅",-1,3,["아주 적게","적게","보통","자주","아주 자주"]]];
const MG_POS=["all","gk","df","cm","wg","am","fw"];
function mgOn(){return APP.W&&APP.W.mode==="manager"}
function mgClub(){const W=APP.W;return W&&W.me&&W.me.club?W.clubs[W.me.club]:null}
function mgTacNow(c){return Object.assign({},CTAC_DEF,CPHIL[c.phil]||CPHIL.pulse,c.tac||{})}
function mgWin(W){return !W.seasonOver&&(W.week<=2||(W.week>=10&&W.week<=11))}
function mgPos(p){return p.pos==="gk"?"GK":CPOS[p.pos].ab}

/* ---------- my eleven: what I set, checked against who is fit; anything missing filled the way any manager would ---------- */
function mgrXI(W,cid){const c=W.clubs[cid];let X=W.me&&W.me.xi;const base=sPickXI(W,cid,{noMgr:1});if(!X||X.shape!==c.shape){if(!(W.me&&W.me.rot))return base;X={shape:c.shape,gk:base.gk&&base.gk.id,slots:base.slots.map(p=>p?p.id:null)}}
  const rot=W.me.rot||0,ok0=id=>{const p=W.players[id];return p&&p.club===cid&&!(p.inj>0)&&!p.susp},ok=id=>ok0(id)&&!(rot&&W.players[id].fit<rot&&W.players[id].pos!=="gk");const sh=sShape(c),used=new Set();
  const gk=ok(X.gk)?W.players[X.gk]:base.gk;used.add(gk.id);const slots=sh.map((s,i)=>{const id=X.slots[i];if(id&&ok(id)&&!used.has(id)){used.add(id);return W.players[id]}return null});
  const pool=c.squad.map(id=>W.players[id]).filter(p=>ok(p.id)&&!used.has(p.id)&&p.pos!=="gk");
  slots.forEach((p,i)=>{if(p)return;let best=null,bv=-1e9;for(const q of pool){if(used.has(q.id))continue;const v=sSlotVal(q,sh[i].pos)*sCond(q);if(v>bv){bv=v;best=q}}if(best){used.add(best.id);slots[i]=best}});
  const rest=c.squad.map(id=>W.players[id]).filter(p=>ok0(p.id)&&!used.has(p.id));const bench=rest.filter(p=>p.pos!=="gk").sort((a,b)=>wOvr(b)-wOvr(a)).slice(0,4);const g2=rest.find(p=>p.pos==="gk");if(g2)bench.push(g2);else{const q=rest.find(p=>!bench.includes(p)&&p.pos!=="gk");if(q)bench.push(q)}
  const why={};for(const p of c.squad.map(id=>W.players[id]))if(!used.has(p.id)&&!bench.includes(p))why[p.id]=p.inj>0?`부상 · ${p.inj}주`:"명단 제외";
  return{gk,slots,bench,why}}

/* ---------- start: who I am ---------- */
function mgrCreate(){const r=wRng((Date.now()%1e9)|0);APP.md=APP.md||{name:nmGen(r,"KR"),nat:"KR",look:avGen(r)};const d=APP.md;appSetClub(null);
  appRoot.innerHTML=`<div class="top"><div class="club">감독 만들기</div><div class="when"><button class="btn" data-a="back-start">◀</button></div></div>
  <div class="page" style="max-width:760px"><div class="panel"><div class="row" style="gap:18px;align-items:center;flex-wrap:wrap"><canvas data-mpv="draft" width="120" height="120" style="border-radius:14px"></canvas>
   <div style="flex:1;min-width:220px"><div class="namerow"><input class="tx" maxlength="14" value="${esc(d.name)}" data-m="mname"><button class="btn dice" data-m="mrname">🎲</button></div>
   <div class="row" style="gap:8px;margin-top:10px"><button class="btn" data-m="mface">🎲 얼굴</button></div></div></div>
   <div class="natrow" style="margin-top:14px">${Object.entries(NM_NATS).filter(([k,N])=>!N.hide).map(([k,N])=>`<button class="nat ${d.nat===k?"on":""}" data-mnat="${k}" title="${N.n}">${N.f}</button>`).join("")}</div>
   <div class="row" style="padding-top:16px"><button class="btn main" data-m="mstart">감독 데뷔</button></div></div></div>`;mgPaint()}
function mgPaint(){for(const cv of appRoot.querySelectorAll("canvas[data-mpv]")){const k=cv.dataset.mpv,W=APP.W;let look,col="#ffd23f";if(k==="draft")look=APP.md.look;else if(k==="me")look=W.me.look,col=(mgClub()||{}).color||col;else{const p=W.players[k];if(!p)continue;look=p.look;col=W.clubs[p.club]?W.clubs[p.club].color:"#888"}
    if(!cv.dataset.w){cv.dataset.w=cv.getAttribute("width");cv.dataset.h=cv.getAttribute("height")}const g=cv.getContext("2d"),dpr=Math.min(2,window.devicePixelRatio||1),w=+cv.dataset.w,h=+cv.dataset.h;if(!cv.dataset.sized){cv.width=w*dpr;cv.height=h*dpr;cv.style.width=w+"px";cv.style.height=h+"px";cv.dataset.sized=1}
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);if(!cv.dataset.nobg){g.fillStyle="#184330";g.fillRect(0,0,w,h)}avPortrait(g,w/2,h*.5,w*.9,look,avKit(col,false))}}

/* jobs: clubs at the bottom of my country's football at first; later, clubs as big as my name */
function mgrJobs(W,nat,rep,excl){const cl=Object.values(W.clubs).filter(c=>c.id!==excl&&!(c.mgr&&c.mgr.me));const ceil=50+(rep||0)*.32;
  let pool=cl.filter(c=>(c.nat===nat||wProx(c.nat,nat)>=.9&&rep>25)&&c.lv<=ceil+2);if(pool.length<3)pool=cl.filter(c=>c.nat===nat).sort((a,b)=>a.lv-b.lv).slice(0,8);
  pool.sort((a,b)=>b.lv-a.lv);const out=[],seen=new Set();for(const c of pool){if(out.length>=3)break;if(seen.has(c.own.type)&&pool.length>6)continue;seen.add(c.own.type);out.push(c.id)}return out}
function mgrDebut(){const d=APP.md;if(!d.name.trim())return;const seed=(Date.now()%1e9)|0,W=wNewWorld(seed);W.mode="manager";W.me={mgr:1,name:d.name.trim(),nat:d.nat,look:d.look,rep:0,club:null,chron:[],hist:[],trust:.5};
  W.week=1;APP.W=W;APP.mjobs=mgrJobs(W,d.nat,0);mgrJobsScreen()}
function mgrJobsScreen(){const W=APP.W;appSetClub(null);if(!APP.mjobs)APP.mjobs=mgrJobs(W,W.me.nat,W.me.rep||0,W.me.fired&&W.me.fired.cid);const fired=W.me.fired;
  appRoot.innerHTML=`<div class="top"><div class="club">${fired?"🚪 새 일자리":"부임 제안"}</div></div><div class="page" style="max-width:900px"><h1>${appFlag(W.me.nat)} ${esc(W.me.name)}</h1>
  <div class="stack">${APP.mjobs.map(id=>{const c=W.clubs[id],L=wLeague(W,c.league),O=CB_OWN[c.own.type];const T=wTable(W,c.league),rank=L.clubs.slice().sort((a,b)=>W.clubs[b].lv-W.clubs[a].lv).indexOf(c.id)+1;
    return`<div class="panel offer"><div class="ohead">${appBadge(c,40)}<div style="flex:1;min-width:0"><div class="oname">${esc(c.name)}</div><div class="muted">${NM_NATS[c.nat].f} ${esc(L.name)}</div></div><span class="rchip st">🎯 ${c.own.target}위</span></div>
     <div class="obody">${appMiniShape(c.shape,true)}<div class="oright"><div class="row" style="gap:14px;flex-wrap:wrap"><span>${O.ico} ${O.n}</span><span>💰 ${sMoney(c.budget||0)}</span><span>📊 ${Math.round(c.lv)} <span class="dim">(${rank}/${L.clubs.length})</span></span><span>🏋️ ${appFacStars(c.fac)}</span></div>
     <div class="row" style="gap:8px;margin-top:6px"><span class="dim">인내심</span><div class="meter" style="width:120px"><i style="width:${Math.round(c.own.pat*100)}%"></i></div></div></div><button class="btn main" data-mjob="${id}">부임</button></div></div>`}).join("")}</div></div>`}
function mgrTake(cid){const W=APP.W,c=W.clubs[cid],old=c.mgr;const alt=W_SHAPES.find(s=>s!==c.shape&&sShape({shape:s}).length===sShape(c).length)||c.shape;
  c.mgr={me:1,name:W.me.name,nat:W.me.nat,age:38,shapes:[c.shape,alt],phil:c.phil,youth:.5,form:.5,q:Math.round(45+(W.me.rep||0)*.4),since:W.season,sw:W.week};
  if(!W.me.tac)W.me.tac={};c.tac=Object.assign({},c.tac||{});c.own.mood=.6;W.me.club=cid;W.me.xi=null;W.me.fired=null;
  if(old)sNews(W,`${c.name}, ${old.name} 감독 후임으로 ${W.me.name} 선임`,c.id);sChron(W,`${c.name}(${wLeague(W,c.league).name}) 감독 부임`,"✍️");APP.mjobs=null;wSave(W);appSetClub(c);APP.tab="home";mgrHome()}

/* ---------- the hub ---------- */
function mgrTop(){const W=APP.W,c=mgClub(),T=wTable(W,c.league),pos=T.findIndex(t=>t.id===c.id)+1;const tabs=[["home","홈"],["tac","전술"],["squad","선수단"],["market","이적"],["league","리그"],["rec","기록"]];
  return`<div class="top"><div class="club">${appBadge(c)}<span>${esc(c.name)}</span></div><nav>${tabs.map(([k,n])=>`<button class="${APP.tab===k?"on":""}" data-tab="${k}">${n}${k==="market"&&mgWin(W)?" 🟢":""}</button>`).join("")}</nav><div class="when">시즌 ${W.season} · ${W.seasonOver?"시즌 종료":W.week+"주차"} · <span class="num">${pos}</span>위</div></div>`}
function mgrRender(){const t=APP.tab;if(t==="tac")mgrTac();else if(t==="squad")mgrSquad();else if(t==="market")mgrMarket();else if(t==="league")appLeague();else if(t==="rec")mgrRec();else mgrHome()}
function mgrHome(){APP.tab="home";const W=APP.W;if(W.me.fired)return mgrFired();const c=mgClub();if(W.seasonOver)return mgrSeasonEnd();if(!APP.noTalk&&W.week<=1&&mgrOwnerTalk())return;
  const f=sMyFixture(W),T=wTable(W,c.league),tr=id=>T.find(t=>t.id===id),rank=T.findIndex(t=>t.id===c.id)+1;let board="";
  if(f){const home=f.h===c.id,opp=W.clubs[home?f.a:f.h];const side=cl=>{const t=tr(cl.id),pos=T.indexOf(t)+1;return`<div class="side">${appBadge(cl,46)}<b>${esc(cl.name)}</b><small>${pos}위 · ${t.pts}점</small><span class="form">${t.last.slice(-5).map(x=>`<i class="${x}">${{W:"승",D:"무",L:"패"}[x]}</i>`).join("")}</span></div>`};
    board=`<div class="board"><div class="comp"><span>${esc(wLeague(W,c.league).name)} ${W.week}라운드</span><span>${home?"홈":"원정"} · ${esc(opp.shape)}</span></div><div class="vs">${side(home?c:opp)}<div class="mid">VS</div>${side(home?opp:c)}</div>
     <div class="foot"><div class="sel">${appMiniShape(c.shape,true)}</div><div class="row" style="gap:8px"><button class="btn" data-m="quick">⏩</button><button class="btn main" data-m="play">▶ 경기</button></div></div></div>`}
  const sec=clamp(c.own.mood,0,1),secC=sec>.5?"var(--win)":sec>.3?"var(--draw)":"var(--loss)",O=CB_OWN[c.own.type];
  const bids=(W.mgrBids||[]).filter(b=>W.players[b.pid]&&W.players[b.pid].club===c.id&&W.clubs[b.cid]);
  const cards=[...bids.map((b,i)=>{const p=W.players[b.pid],bc=W.clubs[b.cid];return`<div class="card"><div class="row" style="gap:10px;align-items:center"><canvas data-mpv="${p.id}" width="44" height="44" style="border-radius:8px"></canvas><div style="flex:1;min-width:0"><b data-pp="${p.id}">${esc(p.name)}</b> ${appPosChip(p.pos)} <span class="num">${wOvr(p)}</span><div class="muted">${appBadge(bc,16)} ${esc(bc.name)} · 💰 ${sMoney(b.fee)}</div></div><button class="btn main" data-mbid="${i}" data-ok="t">💬</button></div></div>`}),
    ...(W.cards||[]).filter(x=>x.type==="info").map(x=>`<div class="card"><div class="k">${esc(x.k)}</div><p style="margin:0">${esc(x.text)}</p></div>`)].join("");
  appRoot.innerHTML=mgrTop()+`<div class="page"><div class="grid"><div class="stack">${board}
   <div class="panel"><div class="row" style="gap:14px;align-items:center"><canvas data-mpv="me" width="64" height="64" style="border-radius:10px"></canvas><div style="flex:1"><b style="font-size:17px">${esc(W.me.name)}</b> <span class="muted">감독</span>
    <div class="row" style="gap:8px;margin-top:4px"><span>${O.ico} 🎯 ${c.own.target}위</span><span class="dim">지금 ${rank}위</span></div><div class="row" style="gap:8px;margin-top:4px"><span class="dim">입지</span><div class="meter" style="width:140px"><i style="width:${Math.round(sec*100)}%;background:${secC}"></i></div></div></div>
    <div style="text-align:right"><div class="num" style="font-size:22px">${c.cash<0?"-":""}${sMoney(Math.abs(c.cash))}</div><small class="dim">💰 ${sMoney(c.budget||0)}</small></div></div></div>
   <div class="panel"><h2>리그 소식</h2><div class="news">${W.news.slice(0,6).map(n=>`<div><span class="dim">${n.s}시즌 ${n.wk}주</span> ${esc(n.text)}</div>`).join("")||`<div class="dim">—</div>`}</div></div></div>
   <div class="stack"><h2 style="margin:0">이번 주</h2>${cards||`<div class="card dim">—</div>`}<div class="panel"><h2>순위</h2>${appTable(T,6)}</div></div></div></div>`;APP.note=null;mgPaint()}

/* ---------- tactics: 라인업 · 배치 · 팀 지시 · 개인 지시 ---------- */
const MG_TG=[["⚽","공격 시",["tempo","pas","chan","side","width","runs","thru","cross","crt","crp","shoot","combo","screen","pivot","overload","rotate","crea"]],
  ["🛡️","수비 시",["press","line","mark","dbl","tkl","trap","fin","xdef","foul","rest"]],["🔄","전환",["trans","cpress","gkd"]],["🧤","키퍼·세트피스·운영",["gkplay","setp","state"]]];
function mgTacVal(k,j){return CTAC_5[k]?j-1:j}
function mgTC(c){const W=APP.W;W.me.tc=W.me.tc||{};const S=sShape(c);if(!W.me.tc[c.shape]||W.me.tc[c.shape].def.length!==S.length)W.me.tc[c.shape]={def:S.map(s=>({u:s.u,v:s.v})),atk:S.map(s=>({u:s.au??s.u,v:s.av??s.v}))};return W.me.tc[c.shape]}
function mgSlotFit(p,pos){const v=sSlotVal(p,pos),o=wOvr(p);return v>=o-1?"g":v>=o-6?"y":"r"}
function mgrTac(){APP.tab="tac";const W=APP.W,c=mgClub(),sub=APP.tsub||"line";
  const tabs=[["line","🧩 라인업"],["board","📐 배치"],["team","🎛️ 팀 지시"],["pi","👤 개인 지시"]];
  const head=`<div class="tsubs">${tabs.map(([k,n])=>`<button class="tbtn wide ${sub===k?"on":""}" data-tsub="${k}"><small style="font-size:14px">${n}</small></button>`).join("")}</div>`;
  let body=sub==="board"?mgBoardHTML(W,c):sub==="team"?mgTeamHTML(W,c):sub==="pi"?mgPiHTML(W,c):mgLineHTML(W,c);
  appRoot.innerHTML=mgrTop()+`<div class="page">${head}${body}</div>`;mgPaint();if(sub==="board")mgBoardWire(c)}
function mgPitchSlots(W,c,L,opt){const sh=sShape(c),T=mgTC(c),sel=APP.mslot,pos=opt&&opt.atk?T.atk:T.def;
  const slot=(p,u,v,key,ab)=>{const fit=p?(key==="gk"?"g":mgSlotFit(p,sh[+key].pos)):"r",piN=key!=="gk"&&W.me.pi&&W.me.pi[+key]?Object.values(W.me.pi[+key]).filter(x=>x).length:0;
    return`<button class="mslot ${sel===key?"on":""}" data-mslot="${key}" style="left:${u}%;top:${v}%">${p?`<canvas data-mpv="${p.id}" data-nobg="1" width="40" height="40" class="f-${fit}"></canvas><i class="fitbar"><i style="width:${Math.round(p.fit*100)}%;background:${p.fit>.8?"#5fe08a":p.fit>.6?"#ffd23f":"#ff6b6b"}"></i></i><b>${esc(p.nat!=="KR"&&typeof nmShort==="function"?nmShort(p.name):p.name)}</b><small>${ab} <span class="num">${Math.round(key==="gk"?wOvr(p):sSlotVal(p,sh[+key].pos))}</span>${piN?` · 👤${piN}`:""}</small>`:`<b>?</b>`}</button>`};
  return`<div class="mpitch">${slot(L.gk,5,50,"gk","GK")}${sh.map((s,i)=>slot(L.slots[i],5+pos[i].u*90,50+pos[i].v*42,String(i),s.ab||CPOS[s.pos].ab)).join("")}</div>`}
function mgLineHTML(W,c){const L=sPickXI(W,c.id),sh=sShape(c),sel=APP.mslot;let pick="";
  if(sel!=null){const pos=sel==="gk"?"gk":sh[+sel].pos,cur=sel==="gk"?L.gk:L.slots[+sel];const cand=c.squad.map(id=>W.players[id]).filter(p=>(pos==="gk")===(p.pos==="gk")).sort((a,b)=>sSlotVal(b,pos)*sCond(b)-sSlotVal(a,pos)*sCond(a));
    pick=`<div class="panel"><h2>${pos==="gk"?"GK":CPOS[pos].ab}</h2>${cand.map(p=>`<button class="mcand ${cur&&cur.id===p.id?"on":""}" data-mput="${p.id}" ${p.inj>0?"disabled":""}><canvas data-mpv="${p.id}" width="34" height="34" style="border-radius:6px"></canvas><span class="nm">${esc(p.name)}</span>${appPosChip(p.pos)}<span class="fitdot f-${pos==="gk"?"g":mgSlotFit(p,pos)}"></span><span class="num">${Math.round(sSlotVal(p,pos))}</span><div class="meter" style="width:46px"><i style="width:${Math.round(p.fit*100)}%;background:${p.fit>.8?"var(--win)":p.fit>.6?"var(--draw)":"var(--loss)"}"></i></div>${p.inj>0?"🩹":appMood(p)}</button>`).join("")}</div>`}
  const rt=W.me.rot??0;
  return`<div class="grid"><div class="stack"><div class="panel"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">${esc(c.shape)}</h2><div class="row" style="gap:6px"><button class="btn" data-m="autoxi">🎲 자동</button></div></div>${mgPitchSlots(W,c,L)}
   <div class="bench">${L.bench.map(p=>`<span class="bch" data-pp="${p.id}"><canvas data-mpv="${p.id}" width="30" height="30" style="border-radius:6px"></canvas>${appPosChip(p.pos)}<span class="num">${wOvr(p)}</span></span>`).join("")}</div></div>
   <div class="panel"><h2>포메이션</h2><div class="trow">${W_SHAPES.map(s=>`<button class="tbtn ${s===c.shape?"on":""}" data-mshape="${esc(s)}">${appMiniShape(s,s===c.shape)}<small>${esc(s)}</small></button>`).join("")}</div></div></div>
   <div class="stack">${pick}<div class="panel"><h2>🔄 로테이션</h2><div class="mtac"><span>휴식</span><div class="seg">${[["끔",0],["😴 70%↓",.7],["😴 80%↓",.8],["😴 90%↓",.9]].map(([n,v])=>`<button class="${rt===v?"on":""}" data-mrot="${v}">${n}</button>`).join("")}</div></div>
    <div class="rotlist">${c.squad.map(id=>W.players[id]).filter(p=>p.pos!=="gk").sort((a,b)=>a.fit-b.fit).slice(0,6).map(p=>`<div class="row" style="gap:8px;align-items:center" data-pp="${p.id}">${appPosChip(p.pos)}<span style="flex:1">${esc(p.name)}</span><div class="meter" style="width:70px"><i style="width:${Math.round(p.fit*100)}%;background:${p.fit>.8?"var(--win)":p.fit>.6?"var(--draw)":"var(--loss)"}"></i></div>${rt&&p.fit<rt?"😴":""}</div>`).join("")}</div></div>
   <div class="panel"><h2>스타일</h2><div class="trow">${Object.keys(CPHIL).map(k=>`<button class="tbtn ${c.phil===k?"on":""}" data-mphil="${k}"><small>${esc(CPHIL[k].n||k)}</small></button>`).join("")}</div></div></div></div>`}
/* the board: drag each man where he stands without the ball and with it */
function mgBoardHTML(W,c){const mode=APP.bmode||"def";return`<div class="grid"><div class="panel"><div class="row" style="gap:8px;margin-bottom:8px"><button class="tbtn wide ${mode==="def"?"on":""}" data-bmode="def"><small>🛡️ 수비 시</small></button><button class="tbtn wide ${mode==="atk"?"on":""}" data-bmode="atk"><small>⚽ 공격 시</small></button><button class="btn" data-m="breset">↺</button></div>
   <svg viewBox="0 0 340 220" class="tboard" id="tboard"></svg></div><div class="panel"><h2>${esc(c.shape)}</h2>${mgPitchSlots(W,c,sPickXI(W,c.id),{atk:mode==="atk"})}</div></div>`}
function mgBoardWire(c){const W=APP.W,T=mgTC(c),sh=sShape(c),mode=APP.bmode||"def",sv=document.getElementById("tboard"),col=c.color;if(!sv)return;
  const BX=u=>14+u*312,BY=v=>110+v*92,BU=x=>(x-14)/312,BV=y=>(y-110)/92;
  const draw=()=>{const L=mode==="atk"?T.atk:T.def;let g=`<rect x="14" y="18" width="312" height="184" rx="6" fill="#2f7a3a" stroke="#fff9"/><line x1="170" y1="18" x2="170" y2="202" stroke="#fff6"/><circle cx="170" cy="110" r="22" fill="none" stroke="#fff6"/><rect x="14" y="70" width="40" height="80" fill="none" stroke="#fff6"/><rect x="286" y="70" width="40" height="80" fill="none" stroke="#fff6"/><text x="322" y="32" font-size="11" fill="#fff" text-anchor="end">→</text>`;
    if(mode==="atk")T.def.forEach((d,i)=>{g+=`<circle cx="${BX(d.u)}" cy="${BY(d.v)}" r="8" fill="${col}" opacity=".3"/><line x1="${BX(d.u)}" y1="${BY(d.v)}" x2="${BX(T.atk[i].u)}" y2="${BY(T.atk[i].v)}" stroke="#fff" stroke-dasharray="3 3" opacity=".7"/>`});
    L.forEach((d,i)=>{g+=`<g data-i="${i}" style="cursor:grab"><circle cx="${BX(d.u)}" cy="${BY(d.v)}" r="13" fill="${col}" stroke="#000" stroke-width="2"/><text x="${BX(d.u)}" y="${BY(d.v)+4}" font-size="10" font-weight="700" text-anchor="middle" fill="${appInk(col)}" pointer-events="none">${sh[i].ab||CPOS[sh[i].pos].ab}</text></g>`});sv.innerHTML=g};draw();let drag=null;
  sv.onpointerdown=e=>{const gE=e.target.closest("g[data-i]");if(!gE)return;drag=+gE.dataset.i;sv.setPointerCapture(e.pointerId);e.preventDefault()};
  sv.onpointermove=e=>{if(drag==null)return;const r=sv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*340,y=(e.clientY-r.top)/r.height*220,d=(mode==="atk"?T.atk:T.def)[drag];d.u=Math.round(clamp(BU(x),.06,mode==="atk"?.92:.85)*100)/100;d.v=Math.round(clamp(BV(y),-.92,.92)*100)/100;draw()};
  sv.onpointerup=sv.onpointercancel=()=>{if(drag!=null){drag=null;wSave(W);mgrTac()}}}
function mgTeamHTML(W,c){const tac=mgTacNow(c);return`<div class="panel" style="margin-bottom:12px"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><b>스타일</b>${Object.keys(CPHIL).map(k=>`<button class="tbtn ${c.phil===k?"on":""}" data-mphil="${k}"><small>${esc(CPHIL[k].n||k)}</small></button>`).join("")}</div></div>
  <div class="tgrid">${MG_TG.map(([ico,n,keys])=>`<div class="panel"><h2>${ico} ${n}</h2>${keys.filter(k=>CTAC_KEYS[k]).map(k=>{const [kn,opts]=CTAC_KEYS[k],cur=tac[k]??(CTAC_5[k]?1:0),changed=c.tac&&c.tac[k]!=null;return`<div class="mtac2"><span class="${changed?"chg":""}">${kn}</span><div class="seg">${opts.map((t,j)=>`<button class="${cur===mgTacVal(k,j)?"on":""}" data-mtac="${k}" data-v="${mgTacVal(k,j)}">${t}</button>`).join("")}</div></div>`}).join("")}</div>`).join("")}</div>`}
function mgPiHTML(W,c){const L=sPickXI(W,c.id),sel=APP.mslot!=null&&APP.mslot!=="gk"?+APP.mslot:null,sh=sShape(c);W.me.pi=W.me.pi||[];
  const ed=sel!=null?`<div class="panel"><h2>${sh[sel].ab||CPOS[sh[sel].pos].ab} · ${L.slots[sel]?esc(L.slots[sel].name):""}</h2>${Object.entries(CPI_KEYS).map(([k,[n,opts]])=>{const cur=(W.me.pi[sel]||{})[k]||0;return`<div class="mtac2"><span class="${cur?"chg":""}">${n}</span><div class="seg">${opts.map((t,j)=>`<button class="${cur===j?"on":""}" data-mpi="${k}" data-v="${j}">${t}</button>`).join("")}</div></div>`}).join("")}<button class="btn" data-m="piclr" style="margin-top:8px">↺</button></div>`:`<div class="panel dim">👆</div>`;
  return`<div class="grid"><div class="panel">${mgPitchSlots(W,c,L)}</div><div class="stack">${ed}</div></div>`}
function mgSetXI(fn){const W=APP.W,c=mgClub(),L=sPickXI(W,c.id);const X={shape:c.shape,gk:L.gk&&L.gk.id,slots:L.slots.map(p=>p?p.id:null)};fn(X);W.me.xi=X;wSave(W)}

/* ---------- squad ---------- */
function mgrSquad(){APP.tab="squad";const W=APP.W,c=mgClub(),L=sPickXI(W,c.id),xi=new Set([L.gk,...L.slots].filter(Boolean).map(p=>p.id)),bn=new Set(L.bench.map(p=>p.id)),ord={gk:0,df:1,cm:2,wg:3,am:4,fw:5};
  const ps=c.squad.map(id=>W.players[id]).sort((a,b)=>ord[a.pos]-ord[b.pos]||wOvr(b)-wOvr(a)),win=mgWin(W);
  appRoot.innerHTML=mgrTop()+`<div class="page"><div class="panel" style="overflow:auto"><table><tr><th></th><th>이름</th><th></th><th class="n">나이</th><th class="n">능력</th><th>잠재</th><th>컨디션</th><th></th><th class="n">연봉</th><th class="n">몸값</th><th></th></tr>
   ${ps.map(p=>{const pot=clamp(Math.round((p.pot-wOvr(p))/4),0,5);return`<tr><td><canvas data-mpv="${p.id}" width="32" height="32" style="border-radius:6px"></canvas></td><td data-pp="${p.id}">${appFlag(p.nat)} <b>${esc(p.name)}</b> ${appMood(p)}</td><td>${appPosChip(p.pos)}</td><td class="n">${p.age}</td><td class="n num">${wOvr(p)}</td><td style="color:var(--club)">${"★".repeat(pot)}<span class="dim">${"★".repeat(5-pot)}</span></td>
    <td><div class="meter" style="width:56px"><i style="width:${Math.round(p.fit*100)}%;background:${p.fit>.8?"var(--win)":p.fit>.6?"var(--draw)":"var(--loss)"}"></i></div></td><td>${p.inj>0?"🩹"+p.inj:xi.has(p.id)?"🟢":bn.has(p.id)?"🟡":"⚪"}</td><td class="n">${sMoney(p.contract&&p.contract.wage||cbSal(p))}</td><td class="n">${sMoney(sValue(p))}</td><td>${win?`<button class="btn" data-msell="${p.id}">💸</button>`:""}</td></tr>`}).join("")}</table></div></div>`;mgPaint()}

/* ---------- market: open in the windows (first two weeks, weeks 10-11) ---------- */
function mgrMarket(){APP.tab="market";const W=APP.W,c=mgClub(),win=mgWin(W),fp=APP.mpos||"all";
  let rows="";if(win){const t0=performance.now();const cand=[];for(const p of Object.values(W.players)){if(!p.club||p.club===c.id||(fp!=="all"&&p.pos!==fp))continue;if(W.me.pid===p.id)continue;const conf=sScoutConf(W,c,p);if(conf<.12)continue;const per=sPerceived(W,c,p);if(per<c.lv-10)continue;const from=W.clubs[p.club],fee=cbAsk(W,from,p,sExpectRole(W,p)===2);if(fee+cbSal(p)*.5>(c.budget||0))continue;cand.push({p,per,conf})}
    cand.sort((a,b)=>b.per-a.per);const top=cand.slice(0,40);
    rows=top.map(({p,per,conf})=>{const from=W.clubs[p.club],fee=cbAsk(W,from,p,sExpectRole(W,p)===2),wage=cbSal(p),can=fee+wage*.5<=(c.budget||0);return`<tr class="${can?"":"dimrow"}"><td><canvas data-mpv="${p.id}" width="32" height="32" style="border-radius:6px"></canvas></td><td data-pp="${p.id}">${appFlag(p.nat)} <b>${esc(p.name)}</b><div class="muted" style="font-size:12px">${appBadge(from,14)} ${esc(from.short)}</div></td><td>${appPosChip(p.pos)}</td><td class="n">${p.age}</td><td class="n num">${pfRangeTxt(pfRange(W,p,"ovr",wOvr(p)))}</td><td class="n">${sMoney(fee)}</td><td class="n">${sMoney(wage)}</td><td>${can?`<button class="btn main" data-mbuy="${p.id}">💬</button>`:""}</td></tr>`}).join("")}
  appRoot.innerHTML=mgrTop()+`<div class="page">${APP.note?`<div class="card" style="margin-bottom:12px">${esc(APP.note)}</div>`:""}<div class="row" style="gap:16px;align-items:center;margin-bottom:12px"><span class="pill ${win?"on":"off"}">${win?"이적 시장 열림":"이적 시장 닫힘"}</span><span>💰 ${sMoney(c.budget||0)}</span><span class="dim">${win?"":`다음: ${W.week<10?"10주차":"다음 시즌"}`}</span></div>
   ${win?`<div class="trow" style="margin-bottom:10px">${MG_POS.map(k=>`<button class="tbtn sm ${fp===k?"on":""}" data-mpos="${k}"><small>${k==="all"?"전체":k==="gk"?"GK":CPOS[k].ab}</small></button>`).join("")}</div><div class="panel" style="overflow:auto"><table><tr><th></th><th>이름</th><th></th><th class="n">나이</th><th class="n">능력</th><th class="n">이적료</th><th class="n">연봉</th><th></th></tr>${rows}</table></div>`:""}</div>`;APP.note=null;mgPaint()}
function mgrBuy(pid){const W=APP.W,c=mgClub(),p=W.players[pid],from=W.clubs[p.club];if(!p||!from)return;const fee=cbAsk(W,from,p,sExpectRole(W,p)===2);if(fee+cbSal(p)*.5>(c.budget||0)){APP.note="💰 부족";return mgrMarket()}
  const ad=sAdaptStart(p,c),step=from.nat===c.nat?-1:ad>0?2:3,role=sRoleAt(W,c,p).role,wants=c.lv>=from.lv+step||sExpectRole(W,p)===0||p.sulk||(role==="starter"&&c.lv>=from.lv-1);
  if(!wants){APP.note=`✖ ${p.name}: 거절`;return mgrMarket()}c.budget-=fee;sMove(W,p,c,fee,wRng(W.week*31+W.season));W.me.xi=null;APP.note=`✍️ ${p.name} 영입 · ${sMoney(fee)}`;wSave(W);mgrMarket()}
function mgrSell(pid){const W=APP.W,c=mgClub(),p=W.players[pid];if(!p||p.club!==c.id)return;if(c.squad.filter(id=>W.players[id].pos===p.pos).length<=(p.pos==="gk"?1:2)){APP.note="✖ 대체 선수 없음";return mgrSquad()}
  const fee=sValue(p);let best=null,bs=-1;for(const b of Object.values(W.clubs)){if(b===c||(b.budget||0)<fee+cbSal(p)*.5)continue;const nd=sNeed(W,b);if(!nd||nd.pos!==p.pos)continue;const per=sPerceived(W,b,p);if(per<nd.cur+2||per>b.lv+8)continue;const sc=per-nd.cur+(b.nat===c.nat?1:0);if(sc>bs){bs=sc;best=b}}
  if(!best){APP.note=`✖ ${p.name}: 원하는 클럽 없음`;return mgrSquad()}sMove(W,p,best,fee,wRng(W.week*37+W.season));c.budget=cbBudget(c);W.me.xi=null;APP.note=`💸 ${p.name} → ${best.name} · ${sMoney(fee)}`;wSave(W);mgrSquad()}

/* ---------- match: watch from the touchline, change it at the stoppages ---------- */
function mgrPlay(quick){const W=APP.W,f=sMyFixture(W);if(!f)return;const c=mgClub(),oppId=f.h===c.id?f.a:f.h,opp=W.clubs[oppId];
  if(quick){const q=sQuick(W,f,wRng(W.week*977+W.season));sApply(W,f,q);APP.after={f,M:null,res:q};return mgrResult()}
  const Lm=sPickXI(W,c.id),Lo=sPickXI(W,oppId),tm=sTeamCfg(W,c.id,Lm),to=sTeamCfg(W,oppId,Lo);if(f.h===c.id)to.color=sAwayKit(tm.color,to.color);else tm.color=sAwayKit(to.color,tm.color);
  APP.live={f,Lm,Lo,home:f.h===c.id,oppId,mgr:1};sRelNorm([tm,to],null);cmNew({seed:(Math.random()*1e9)|0,rec:true,me:null,teams:[tm,to]});CAR.op={name:opp.name};
  CM.teams[0].manual=true;CM.meOff=3;CM.watch={pad:160};CM.mgrQ=[];
  if(typeof fx!=="undefined")fx.length=0;CAR.on=true;CAR.match=true;CAR.paused=false;CAR.acc=1/240;CAR.watching=false;appRoot.hidden=true;carRoot.hidden=true;carHud.hidden=false;carFF(false);
  mgHudBtn(true);if(typeof sfx==="function")sfx("whistle",.7)}
function mgHudBtn(on){let b=carHud.querySelector("[data-mgrbtn]");if(!b){b=document.createElement("button");b.dataset.mgrbtn=1;b.textContent="📋";b.style.cssText="position:absolute;right:16px;bottom:78px;font-size:22px;width:52px;height:52px;border-radius:14px;border:2px solid #ffffff55;background:#141a2ae6;color:#fff;cursor:pointer;pointer-events:auto;z-index:5";b.onclick=e=>{e.stopPropagation();mgPanel(true)};carHud.appendChild(b)}b.hidden=!on}
/* the touchline panel: who is tired, who is on the bench, and the instructions */
function mgPanel(open){let P=document.getElementById("mgpanel");if(!open){if(P)P.remove();CAR.paused=false;return}CAR.paused=true;if(!P){P=document.createElement("div");P.id="mgpanel";document.body.appendChild(P)}
  const M=CM,T=M.teams[0],on=M.ps.filter(p=>p.t===0&&!p.red&&!p.gk),q=M.mgrQ||[],tac=T.tac,sel=APP.mout;
  P.innerHTML=`<div class="mgp"><div class="mgh"><b>📋</b><span>🔁 ${T.subsLeft}</span><button data-mg="close">▶</button></div>
   <div class="mgc"><div><div class="mgl">${on.map(p=>`<button class="mgrow ${sel===p.id?"on":""} ${q.some(x=>x.out===p.id)?"q":""}" data-mgout="${p.id}"><span class="ab">${p.ab||CPOS[p.pos].ab}</span><span class="nm">${esc(p.name)}</span><span class="bar"><i style="width:${Math.round(p.sta*100)}%;background:${p.sta>.5?"#5fe08a":p.sta>.3?"#ffd23f":"#ff6b6b"}"></i></span>${p.inj?"🩹":""}</button>`).join("")}</div></div>
   <div><div class="mgl">${(T.bench||[]).map((b,i)=>`<button class="mgrow ${sel!=null?"pk":""} ${q.some(x=>x.b===b)?"q":""}" data-mgin="${i}" ${sel==null||T.subsLeft-q.length<=0?"disabled":""}><span class="ab">${CPOS[b.pos]?CPOS[b.pos].ab:"GK"}</span><span class="nm">${esc(b.name)}</span><span class="num">${Math.round(cPosOvr(b.st,b.pos))}</span></button>`).join("")}</div>
   ${q.length?`<div class="mgqq">${q.map(x=>`🔁 ${esc((M.ps.find(p=>p.id===x.out)||{}).name||"")} → ${esc(x.b.name)}`).join("<br>")}</div>`:""}</div></div>
   <div class="mgt">${MG_TAC.slice(0,4).map(([k,n,lo,hi,lab])=>`<div class="mtac"><span>${n}</span><div class="seg">${lab.map((t,j)=>`<button class="${(tac[k]??1)===lo+j?"on":""}" data-mgt="${k}" data-v="${lo+j}">${t}</button>`).join("")}</div></div>`).join("")}</div></div>`;
  P.onclick=e=>{const b=e.target.closest("button");if(!b)return;e.stopPropagation();const d=b.dataset;if(d.mg==="close"){APP.mout=null;return mgPanel(false)}
    if(d.mgout){APP.mout=+d.mgout===APP.mout?null:+d.mgout;return mgPanel(true)}if(d.mgin!=null&&APP.mout!=null){M.mgrQ.push({out:APP.mout,b:T.bench[+d.mgin]});APP.mout=null;return mgPanel(true)}
    if(d.mgt){T.tac[d.mgt]=+d.v;if(typeof cTacFix==="function")T.tac=cTacFix(T.tac);return mgPanel(true)}}}
/* queued changes go on at the next stoppage */
{const _u=update;update=function(dt,now){_u(dt,now);const M=CM;if(!CAR.match||!M||!M.mgrQ||!M.mgrQ.length||M.phase==="play")return;const T=M.teams[0];
  for(const x of M.mgrQ.splice(0)){const out=M.ps.find(p=>p.id===x.out&&!p.red);if(!out||T.subsLeft<=0||!T.bench.includes(x.b))continue;cmSub(T,out,x.b,"감독")}}}

function mgrOnEnd(M){const W=APP.W,L=APP.live;mgHudBtn(false);mgPanel(false);const f=L.f,g=L.home?[M.score[0],M.score[1]]:[M.score[1],M.score[0]];const rt={},played=[new Set(),new Set()],inj=[],D=CFD.DUR;
  for(const p of M.ps){if(!p.pid)continue;const side=L.home?p.t:1-p.t;played[side].add(p.pid);const ps=M.pstats&&M.pstats.find(x=>x.id===p.id);const on=(p.offT??p.redT??D)-(p.subIn||0);rt[p.pid]={r:ps?ps.r:6.5,goal:ps?ps.s.goal||0:0,ast:ps?ps.s.ast||0:0,min:Math.round(clamp(on/D,0,1)*90),sta:p.sta,sub:!!p.subIn}}
  for(const e of M.log)if(e.type==="injury"){const q=M.ps.find(p=>p.id===e.p);if(q&&q.pid)inj.push([q.pid,1+Math.floor(Math.random()*3)])}
  const sc=[];for(const e of M.log)if(e.type==="goal"){const q=M.ps.find(p=>p.id===e.p);sc.push({t:L.home?e.tm:1-e.tm,pid:q&&q.pid,min:Math.round(e.t/D*90),name:q?q.name:""})}
  const res={g,lineups:L.home?[L.Lm,L.Lo]:[L.Lo,L.Lm],played,rt,inj,sc:[]};sApply(W,f,res);f.sc=sc;APP.after={f,M,res};setTimeout(()=>{CAR.match=false;carHud.hidden=true;carPause.hidden=true;mgrResult()},1600)}
function mgrResult(){const A=APP.after,W=APP.W,c=mgClub(),f=A.f,home=f.h===c.id,hc=W.clubs[f.h],ac=W.clubs[f.a],gf=home?f.g[0]:f.g[1],ga=home?f.g[1]:f.g[0],out=gf>ga?"w":gf<ga?"l":"d";
  if(!A.logged){A.logged=1;W.me.rec=W.me.rec||{};const k=W.season;const R=W.me.rec[k]=W.me.rec[k]||{w:0,d:0,l:0,gf:0,ga:0};R[out]++;R.gf+=gf;R.ga+=ga}
  const sc=(f.sc||[]).map(x=>`<div class="${x.t===(home?0:1)?"":"muted"}">${x.min}′ ${esc(x.name)}</div>`).join("");
  appRoot.hidden=false;appRoot.innerHTML=mgrTop()+`<div class="page" style="max-width:860px"><div class="board"><div class="comp"><span>${esc(wLeague(W,f.comp).name)} ${f.wk}라운드</span><span class="${out}">${{w:"승리",d:"무승부",l:"패배"}[out]}</span></div>
   <div class="vs"><div class="side">${appBadge(hc,46)}<b>${esc(hc.name)}</b></div><div class="mid score">${f.g[0]} : ${f.g[1]}</div><div class="side">${appBadge(ac,46)}<b>${esc(ac.name)}</b></div></div>${sc?`<div class="foot" style="display:block;font-size:14px">${sc}</div>`:""}</div>${appHLHTML(A.M)}
   <div class="row" style="margin:14px 0;gap:8px">${A.pressed?"":`<button class="btn" data-m="press">🎤 기자회견</button>`}<button class="btn main" data-m="next">다음 주 ▶</button></div>
   ${A.M&&A.M.pstats&&typeof cstTable==="function"?`<div class="panel" style="overflow:auto"><h2>선수 평점</h2>${cstTable(A.M.pstats,A.M.teams)}</div>`:""}</div>`;if(A.M&&A.M.pstats&&typeof cstEnsureCSS==="function")cstEnsureCSS()}
function mgrNextWeek(){const W=APP.W;sWeekEnd(W);const sr=(W.me.scoutQ||[]).splice(0);W.known=W.known||{};for(const id of sr){if(!W.players[id])continue;W.known[id]=1;(W.cbCards=W.cbCards||[]).push({ico:"🔍",k:"스카우트 보고",text:W.players[id].name})}APP.after=null;APP.live=null;W.cards=(W.cbCards||[]).map(x=>({type:"info",k:`${x.ico} ${x.k}`,text:x.text}));W.cbCards=[];
  W.mgrBids=(W.mgrBids||[]).filter(b=>W.players[b.pid]&&W.clubs[b.cid]);if(W.me.fired){APP.mjobs=mgrJobs(W,W.me.nat,Math.max(0,(W.me.rep||0)-10),W.me.fired.cid);wSave(W);return mgrFired()}
  wSave(W);appSetClub(mgClub());APP.tab="home";mgrHome()}
function mgrFired(){const W=APP.W;if(!APP.mjobs)APP.mjobs=mgrJobs(W,W.me.nat,Math.max(0,(W.me.rep||0)-10),W.me.fired.cid);mgrJobsScreen()}
function mgrSeasonEnd(){const W=APP.W,c=mgClub(),T=wTable(W,c.league),pos=T.findIndex(t=>t.id===c.id)+1,R=(W.me.rec||{})[W.season]||{w:0,d:0,l:0};
  if(!W.me.scored||W.me.scored!==W.season){W.me.scored=W.season;const d=c.own.target-pos;W.me.rep=clamp((W.me.rep||0)+d*3+(pos===1?10:0)+3,0,100);(W.me.hist=W.me.hist||[]).push({s:W.season,cid:c.id,lg:c.league,pos,target:c.own.target,...R});sChron(W,`${W.season}시즌 · ${c.name} ${pos}위 (목표 ${c.own.target}위) · ${R.w}승 ${R.d}무 ${R.l}패`,pos===1?"🥇":"📅");
    W.me.offers=mgrJobs(W,W.me.nat,W.me.rep,c.id).filter(id=>W.clubs[id].lv>c.lv+1).slice(0,2);c.mgr.q=Math.round(45+W.me.rep*.4)}
  appRoot.innerHTML=mgrTop()+`<div class="page" style="max-width:860px"><h1>시즌 ${W.season} 종료</h1><div class="grid"><div class="panel">${appTable(T)}</div><div class="stack">
   <div class="panel"><div class="kv"><div><b>${pos}위</b><small>🎯 ${c.own.target}위</small></div><div><b>${R.w}-${R.d}-${R.l}</b><small>승무패</small></div><div><b>${Math.round(W.me.rep)}</b><small>명성</small></div></div></div>
   ${(W.me.offers||[]).map(id=>{const b=W.clubs[id],L=wLeague(W,b.league);return`<div class="card"><div class="row" style="gap:10px;align-items:center">${appBadge(b,30)}<div style="flex:1"><b>${esc(b.name)}</b><div class="muted">${NM_NATS[b.nat].f} ${esc(L.name)} · 📊 ${Math.round(b.lv)} · 💰 ${sMoney(b.budget||0)}</div></div><button class="btn main" data-mmove="${id}">부임</button></div></div>`}).join("")}
   <button class="btn main" data-m="newseason">다음 시즌 ▶</button></div></div></div>`}
function mgrRec(){APP.tab="rec";const W=APP.W;const H=(W.me.hist||[]).slice().reverse(),ch=(W.me.chron||[]).slice().reverse();
  appRoot.innerHTML=mgrTop()+`<div class="page"><div class="grid"><div class="panel"><h2>시즌</h2><table><tr><th>시즌</th><th>클럽</th><th class="n">순위</th><th class="n">🎯</th><th class="n">승무패</th></tr>${H.filter(h=>!h.fired).map(h=>`<tr><td>${h.s}</td><td>${esc(W.clubs[h.cid].name)}</td><td class="n">${h.pos}</td><td class="n">${h.target}</td><td class="n">${h.w}-${h.d}-${h.l}</td></tr>`).join("")||`<tr><td class="dim">—</td></tr>`}</table></div>
   <div class="panel"><h2>연대기</h2>${ch.map(x=>`<div style="padding:5px 0;border-bottom:1px solid var(--line)"><span class="dim">${x.s}시즌 ${x.wk}주</span> ${x.ico||""} ${esc(x.text)}</div>`).join("")||`<div class="dim">—</div>`}
   <div class="row" style="margin-top:12px"><button class="btn" data-a="export">💾</button><button class="btn" data-a="reset">새 커리어</button></div></div></div></div>`}

/* ---------- wiring: the player-mode screens hand over when the save is a manager's ---------- */
{const _top=appTop;appTop=function(){return mgOn()?mgrTop():_top()}}
{const _r=appRender;appRender=function(){return mgOn()?mgrRender():_r()}}
{const _h=appHome;appHome=function(){return mgOn()?(mgClub()||APP.W.me.fired?mgrHome():mgrJobsScreen()):_h()}}
{const _res=appResult;appResult=function(){return mgOn()?mgrResult():_res()}}
{const _end=window.careerOnEnd;window.careerOnEnd=function(M){if(mgOn()&&APP.live&&APP.live.mgr&&!CAR.watching)return mgrOnEnd(M);return _end(M)}}
{const _s=appStart;appStart=function(){_s();const box=appRoot.querySelector(".stack");if(box){const old=[...box.querySelectorAll(".panel")].find(x=>x.textContent.includes("감독 모드"));if(old)old.outerHTML=`<button class="btn main" data-m="newmgr" style="justify-self:start">감독으로 시작</button>`}}}
appRoot.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset,W=APP.W;
  if(d.m==="newmgr"){APP.md=null;return mgrCreate()}if(d.m==="mrname"){APP.md.name=nmGen(Math.random,APP.md.nat);return mgrCreate()}if(d.m==="mface"){APP.md.look=avGen(Math.random);return mgrCreate()}if(d.mnat){APP.md.nat=d.mnat;APP.md.name=nmGen(Math.random,d.mnat);return mgrCreate()}if(d.m==="mstart")return mgrDebut();
  if(d.mjob)return mgrTake(d.mjob);if(!mgOn())return;
  if(d.m==="play")return mgrPlay(false);if(d.m==="quick")return mgrPlay(true);if(d.m==="next")return mgrNextWeek();if(d.m==="press"){const A=APP.after,f=A.f,c=mgClub(),h=f.h===c.id,gf=h?f.g[0]:f.g[1],ga=h?f.g[1]:f.g[0];A.pressed=1;return mgrPress(gf>ga?"w":gf<ga?"l":"d")}
  if(d.m==="newseason"){sSeasonEnd(W);W.me.offers=null;W.me.xi=null;W.cards=(W.cbCards||[]).map(x=>({type:"info",k:`${x.ico} ${x.k}`,text:x.text}));W.cbCards=[];wSave(W);return mgrHome()}
  if(d.mmove){const c=mgClub();if(c){c.mgr=cbNewMgr(wRng(W.season*7),W,c);sNews(W,`${W.me.name} 감독, ${W.clubs[d.mmove].name}(으)로`,c.id)}W.me.offers=null;return mgrTake(d.mmove)}
  if(d.tsub){APP.tsub=d.tsub;APP.mslot=null;return mgrTac()}if(d.bmode){APP.bmode=d.bmode;return mgrTac()}if(d.m==="breset"){const c=mgClub();delete W.me.tc[c.shape];wSave(W);return mgrTac()}
  if(d.mrot!=null){W.me.rot=+d.mrot;wSave(W);return mgrTac()}if(d.mpi){const i=+APP.mslot;W.me.pi=W.me.pi||[];W.me.pi[i]=Object.assign({},W.me.pi[i]||{},{[d.mpi]:+d.v});wSave(W);return mgrTac()}if(d.m==="piclr"){W.me.pi[+APP.mslot]={};wSave(W);return mgrTac()}
  if(d.mslot!=null){APP.mslot=APP.mslot===d.mslot?null:d.mslot;return mgrTac()}
  if(d.mput){const id=d.mput,k=APP.mslot;mgSetXI(X=>{const i=k==="gk"?-1:+k;const prevGk=X.gk;if(i<0){X.gk=id;return}const j=X.slots.indexOf(id),cur=X.slots[i];X.slots[i]=id;if(j>=0&&j!==i)X.slots[j]=cur});APP.mslot=null;return mgrTac()}
  if(d.m==="autoxi"){W.me.xi=null;APP.mslot=null;wSave(W);return mgrTac()}
  if(d.mshape){const c=mgClub();c.shape=d.mshape;c.mgr.shapes=[d.mshape,c.mgr.shapes[0]===d.mshape?c.mgr.shapes[1]:c.mgr.shapes[0]];W.me.xi=null;W.me.pi=[];APP.mslot=null;wSave(W);return mgrTac()}
  if(d.mphil){const c=mgClub();c.phil=d.mphil;c.mgr.phil=d.mphil;c.tac={};c.pi=null;wSave(W);return mgrTac()}
  if(d.mtac){const c=mgClub();c.tac=Object.assign({},c.tac||{},{[d.mtac]:+d.v});wSave(W);return mgrTac()}
  if(d.mpos){APP.mpos=d.mpos;return mgrMarket()}if(d.mbuy)return mgrBidScene(d.mbuy);if(d.msell)return mgrSell(d.msell);
  if(d.mbid!=null&&d.ok==="t")return mgrBidTalk(+d.mbid);
  if(d.mbid!=null){const bid=(W.mgrBids||[])[+d.mbid];if(bid){if(d.ok==="1"){const p=W.players[bid.pid];sMove(W,p,W.clubs[bid.cid],bid.fee,wRng(W.week*41));const c=mgClub();c.budget=cbBudget(c);W.me.xi=null}W.mgrBids.splice(+d.mbid,1);wSave(W)}return mgrHome()}});
appRoot.addEventListener("input",e=>{if(e.target.dataset.m==="mname"&&APP.md)APP.md.name=e.target.value.slice(0,14)});
(function(){const st=document.createElement("style");st.textContent=`
#mfc .mpitch{position:relative;height:330px;border-radius:12px;background:repeating-linear-gradient(90deg,#2f7a3a 0 10%,#2b7136 10% 20%);border:2px solid #ffffff44;margin-top:10px}
#mfc .mslot{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:0;background:none;border:0;color:#fff;cursor:pointer;font:inherit}
#mfc .mslot canvas{border-radius:50%;background:#0b1a1288}#mfc .mslot b{font-size:12px;text-shadow:0 1px 2px #000;white-space:nowrap}#mfc .mslot small{font-size:11px;color:#ffd23f;text-shadow:0 1px 2px #000}
#mfc .mslot.on canvas{box-shadow:0 0 0 3px #ffd23f}
#mfc .mcand{display:flex;align-items:center;gap:8px;width:100%;padding:5px 6px;border:0;border-bottom:1px solid var(--line);background:none;color:var(--chalk);font:inherit;cursor:pointer;text-align:left}#mfc .mcand .nm{flex:1;min-width:0}#mfc .mcand.on{background:var(--turf3)}#mfc .mcand:disabled{opacity:.4}
#mfc .mtac{display:grid;grid-template-columns:44px 1fr;gap:8px;align-items:center;margin:6px 0;font-size:13px}#mfc .seg,#mgpanel .seg{display:flex;flex-wrap:wrap;gap:3px}
#mfc .seg button,#mgpanel .seg button{padding:5px 8px;border-radius:7px;border:1px solid var(--line,#ffffff33);background:var(--turf3,#223);color:inherit;font:inherit;font-size:12px;cursor:pointer}#mfc .seg button.on,#mgpanel .seg button.on{background:#ffd23f;color:#1a1a14;border-color:#ffd23f}
#mfc tr.dimrow{opacity:.45}
#mgpanel{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0008;font-family:"IBM Plex Sans KR",sans-serif;color:#f4eefc}
#mgpanel .mgp{width:min(720px,94vw);max-height:90vh;overflow:auto;background:#141a2a;border:2px solid #ffffff33;border-radius:16px;padding:14px}
#mgpanel .mgh{display:flex;gap:14px;align-items:center;margin-bottom:10px;font-size:18px}#mgpanel .mgh button{margin-left:auto;font-size:18px;padding:6px 16px;border-radius:10px;border:0;background:#ffd23f;color:#1a1a14;cursor:pointer}
#mgpanel .mgc{display:grid;grid-template-columns:1fr 1fr;gap:10px}#mgpanel .mgl{display:flex;flex-direction:column;gap:4px}
#mgpanel .mgrow{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:9px;border:1px solid #ffffff22;background:#1d2438;color:#fff;font:inherit;font-size:13px;cursor:pointer;text-align:left}#mgpanel .mgrow .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mgpanel .mgrow .ab{font-size:11px;color:#9fb0c8;width:24px}#mgpanel .mgrow .bar{width:54px;height:6px;border-radius:3px;background:#ffffff22;overflow:hidden}#mgpanel .mgrow .bar i{display:block;height:100%}
#mgpanel .mgrow.on{border-color:#ffd23f;background:#3a3420}#mgpanel .mgrow.q{opacity:.5}#mgpanel .mgrow.pk{border-color:#5fe08a88}#mgpanel .mgrow:disabled{opacity:.35;cursor:default}
#mgpanel .mgqq{margin-top:8px;font-size:13px;color:#ffd23f}#mgpanel .mgt{margin-top:12px;border-top:1px solid #ffffff22;padding-top:8px}#mgpanel .mtac{display:grid;grid-template-columns:44px 1fr;gap:8px;align-items:center;margin:6px 0;font-size:13px}
@media (max-width:640px){#mfc .mpitch{height:260px}#mfc .mslot b{font-size:10px}#mgpanel .mgc{grid-template-columns:1fr}}`;document.head.appendChild(st)})();

/* ---------- 이적 절차: 스카우트 → 구단과 이적료 협상 → 선수 대리인과 개인 조건 → 메디컬 ---------- */
function mgDir(c){return{name:`${c.short} 단장`,sub:esc(c.name),look:scLook(c.id+"dir"),col:c.color}}
function mgMe(){const W=APP.W,c=mgClub();return{name:W.me.name,sub:"감독",look:W.me.look,col:c?c.color:"#ffd23f"}}
function mgAgent(p){return{name:"에이전트",sub:esc(p.name),look:scLook(p.id+"ag"),col:"#3a3a48"}}
function pfAction(a,id){const W=APP.W;if(a==="scout"){W.me.scoutQ=W.me.scoutQ||[];if(!W.me.scoutQ.includes(id)&&W.me.scoutQ.length<3)W.me.scoutQ.push(id);wSave(W);return pfRender()}if(a==="bid"){pfClose();return mgrBidScene(id)}}
function mgrBidScene(pid){const W=APP.W,c=mgClub(),p=W.players[pid],from=W.clubs[p.club];if(!p||!from||!mgWin(W))return;const nb=W.me.noBid||{};if(nb[pid]===W.season*100+(W.week<=2?1:10)){APP.note=`✖ ${p.name}: 협상 결렬`;return mgrMarket()}
  const role=sExpectRole(W,p),key=role===2&&from.squad.map(id=>W.players[id]).filter(q=>q.pos!=="gk").sort((a,b)=>wOvr(b)-wOvr(a)).indexOf(p)<2,A=Math.round(cbAsk(W,from,p,role===2)*(key?1.3:1)),bud=(c.budget||0)-cbSal(p)*.5;let round=0;
  const fail=()=>{nb[pid]=W.season*100+(W.week<=2?1:10);W.me.noBid=nb;wSave(W);return{who:"R",text:"이 정도면 더 얘기할 게 없네요.",chips:["❌ 협상 결렬"],next:null}};
  const offer=()=>({who:"L",html:`<b>${esc(p.name)}</b> ${appPosChip(p.pos)} · ${esc(from.short)}<br>이적료로 얼마를 제안할까요?`,chips:[`💰 예산 ${sMoney(Math.max(0,bud))}`,`📋 몸값 ${sMoney(sValue(p))}`],
    opts:[.75,.9,1.05,1.25].map(k=>{const f=Math.round(A*k/100)*100;return{tone:k<.9?"낮게":k<1?"조금 낮게":k<1.2?"요구액 근처":"과감하게",t:sMoney(f),dis:f>bud,go:()=>reply(f)}}).concat([{tone:"포기",t:"그만두기",go:()=>null}])});
  const reply=f=>{round++;if(f>=A*.98)return{who:"R",text:`${sMoney(f)}. 좋습니다, 받아들이죠. 선수 쪽과 얘기해 보세요.`,chips:["✅ 이적료 합의"],next:()=>terms(f)};
    if(f>=A*.8&&round<3){const ask=Math.round((f+A)/2/100)*100;return{who:"R",text:`${sMoney(f)}은 부족합니다. ${sMoney(ask)}이면 생각해 보죠.`,opts:[{tone:"수락",t:sMoney(ask),dis:ask>bud,go:()=>reply(ask)},{tone:"다시",t:"다른 금액",go:()=>offer()},{tone:"포기",t:"그만두기",go:()=>null}]}}
    if(round>=3)return fail();return{who:"R",text:key?`${p.name}은 우리 핵심이에요. 그 돈엔 안 됩니다.`:`그 금액은 얘기가 안 돼요.`,opts:[{tone:"다시",t:"다른 금액",go:()=>offer()},{tone:"포기",t:"그만두기",go:()=>null}]}};
  /* personal terms: what he wants follows the step up or down and whether he would play */
  const terms=fee=>{const ad=sAdaptStart(p,c),step=from.nat===c.nat?-1:ad>0?2:3,R=sRoleAt(W,c,p).role,up=c.lv-from.lv,want=Math.round(cbSal(p)*(1.1+Math.max(0,-up)*.05+(R==="starter"?0:.15))/10)*10,keen=up>=step||role===0||p.sulk;
    scShow({bg:"office",L:mgMe(),R:mgAgent(p),onClose:SCN.cur&&SCN.cur.onClose,node:{who:"R",html:`${keen?"선수가 관심 있어요.":"솔직히 선수는 망설이고 있어요."} 연봉하고 역할이 중요하죠.`,chips:[`💵 지금 ${sMoney(p.contract&&p.contract.wage||cbSal(p))}`,`🎽 ${R==="starter"?"주전 경쟁 가능":"후보 위치"}`],
      opts:[[.9,"짜게"],[1,"맞춰서"],[1.25,"넉넉히"]].flatMap(([k,tn])=>[["starter","주전 약속"],["rot","로테이션"]].map(([rk,rn])=>{const w=Math.round(want*k/10)*10;return{tone:`${tn} · ${rn}`,t:`💵 ${sMoney(w)} · ${rn}`,go:()=>decide(fee,w,rk,keen,want,R)}}))}});return SCN.cur.node};
  const decide=(fee,w,rk,keen,want,R)=>{const need=want*(rk==="starter"?.92:1)*(keen?1:1.3);if(rk==="starter"&&R!=="starter"&&w<want*1.2)return{who:"R",text:"주전 약속이요? 지금 선수 구성으론 믿기 어렵네요.",opts:[{tone:"다시",t:"조건 바꾸기",go:()=>terms(fee)},{tone:"포기",t:"그만두기",go:()=>null}]};
    if(w<need)return{who:"R",text:`${sMoney(w)}로는 안 움직입니다.`,opts:[{tone:"다시",t:"조건 바꾸기",go:()=>terms(fee)},{tone:"포기",t:"그만두기",go:()=>null}]};
    return{who:"R",text:"좋아요, 사인하죠.",chips:["🩺 메디컬 통과","✍️ 계약"],next:()=>{if(c.budget<fee){return{who:"L",text:"예산이 모자라요.",next:null}}c.budget-=fee;sMove(W,p,c,fee,wRng(W.week*31+W.season));p.contract.wage=w;p.promise={role:rk,s:W.season};W.me.xi=null;sChron(W,`영입: ${p.name} · ${sMoney(fee)}`,"✍️");wSave(W);return{who:"L",html:`${esc(p.name)}, 환영합니다!`,chips:[`💰 ${sMoney(fee)}`,`💵 ${sMoney(w)}`],next:null}}}};
  scShow({bg:"office",L:mgMe(),R:mgDir(from),node:offer(),onClose:()=>{APP.tab==="market"?mgrMarket():mgrRender()}})}
/* someone wants one of mine: their director comes to me */
function mgrBidTalk(i){const W=APP.W,bid=(W.mgrBids||[])[i];if(!bid)return;const p=W.players[bid.pid],b=W.clubs[bid.cid],c=mgClub();
  const done=ok=>{W.mgrBids.splice(W.mgrBids.indexOf(bid),1);if(ok){sMove(W,p,b,bid.fee,wRng(W.week*41));c.budget=cbBudget(c);W.me.xi=null;sChron(W,`판매: ${p.name} → ${b.name} · ${sMoney(bid.fee)}`,"💸")}wSave(W)};
  scShow({bg:"office",L:mgMe(),R:mgDir(b),onClose:()=>mgrHome(),node:{who:"R",html:`<b>${esc(p.name)}</b> ${appPosChip(p.pos)}을 데려가고 싶습니다. ${sMoney(bid.fee)} 드리죠.`,chips:[`📋 몸값 ${sMoney(sValue(p))}`],
    opts:[{tone:"수락",t:`💰 ${sMoney(bid.fee)}`,go:()=>{done(true);return{who:"R",text:"좋은 거래였어요.",chips:["✅ 이적 완료"],next:null}}},
      {tone:"더 받기",t:`💰 ${sMoney(Math.round(bid.fee*1.25/100)*100)} 요구`,go:()=>{const f=Math.round(bid.fee*1.25/100)*100;if((b.budget||0)>=f&&pfHash(p.id+W.week)<.55){bid.fee=f;done(true);return{who:"R",text:`${sMoney(f)}… 알겠습니다.`,chips:["✅ 이적 완료"],next:null}}done(false);return{who:"R",text:"그 금액은 무리예요. 없던 일로 하죠.",chips:["❌ 결렬"],next:null}}},
      {tone:"거절",t:"안 팝니다",go:()=>{done(false);p.morale=clamp(p.morale-(p.pers&&p.pers.amb>60?.08:.02),0,1);return{who:"R",text:"아쉽네요.",next:null}}}]}})}
/* the owner at the start of a season: the target, and what I promise */
function mgrOwnerTalk(){const W=APP.W,c=mgClub();if(!c||W.me.met===W.season)return false;W.me.met=W.season;const O=CB_OWN[c.own.type];
  scShow({bg:"office",L:mgMe(),R:{name:c.own.name,sub:`${O.ico} ${O.n}`,look:scLook(c.id+"own"),col:"#2b2b35"},onClose:()=>{wSave(W);mgrHome()},
    node:{who:"R",html:`이번 시즌 목표는 <b>${c.own.target}위</b>입니다.`,chips:[`💰 예산 ${sMoney(c.budget||0)}`],opts:[
      {tone:"자신감",t:`${Math.max(1,c.own.target-1)}위 안에 들겠습니다`,go:()=>{c.own.target=Math.max(1,c.own.target-1);c.own.mood=clamp(c.own.mood+.1,0,1);return{who:"R",text:"기대하겠습니다.",chips:["🎯 목표 ↑","입지 ↑"],next:null}}},
      {tone:"현실적",t:"그 목표면 충분합니다",go:()=>({who:"R",text:"좋습니다.",next:null})},
      {tone:"협상",t:"예산을 더 주십시오",go:()=>{const rich=c.own.type==="tycoon"||c.cash>c.budget*2.5;if(rich){c.budget=Math.round(c.budget*1.25);return{who:"R",text:"좋아요, 조금 더 쓰세요.",chips:[`💰 ${sMoney(c.budget)}`],next:null}}c.own.mood=clamp(c.own.mood-.05,0,1);return{who:"R",text:"지금 있는 걸로 해보세요.",chips:["입지 ↓"],next:null}}}]}});return true}
/* after the match: the press */
function mgrPress(out){const W=APP.W,c=mgClub();scShow({bg:"press",L:{name:"기자",sub:"기자회견",look:scLook("press"+W.week),col:"#555"},R:mgMe(),onClose:()=>{wSave(W);mgrResult()},
  node:{who:"L",text:out==="w"?"좋은 승리였습니다. 비결이 뭔가요?":out==="l"?"오늘 패배, 어떻게 보세요?":"무승부, 만족하세요?",opts:[
    {tone:"선수 칭찬",t:"선수들이 다 했습니다",go:()=>{for(const id of c.squad)W.players[id].morale=clamp(W.players[id].morale+.03,0,1);return{who:"L",text:"선수단 분위기가 좋아 보이네요.",chips:["😊 선수단 사기 ↑"],next:null}}},
    {tone:"책임",t:out==="l"?"제 책임입니다":"아직 갈 길이 멉니다",go:()=>{c.own.mood=clamp(c.own.mood+.03,0,1);return{who:"L",text:"냉정하시네요.",chips:["🏛️ 구단주 신뢰 ↑"],next:null}}},
    {tone:"쓴소리",t:"몇몇은 정신 차려야 합니다",go:()=>{for(const id of c.squad){const p=W.players[id];p.morale=clamp(p.morale+(p.pers&&p.pers.prof>60?.02:-.04),0,1)}return{who:"L",text:"선수들 반응이 궁금하네요.",chips:["💪 프로 선수 ↑","😠 나머지 ↓"],next:null}}}]}})}

/* my club's match setup: my board positions, my player instructions */
{const _tc=sTeamCfg;sTeamCfg=function(W,cid,L,meId){const o=_tc(W,cid,L,meId),c=W.clubs[cid];if(c&&c.mgr&&c.mgr.me&&W.me){if(W.me.tc&&W.me.tc[c.shape]){const T=W.me.tc[c.shape];o.shape=sShape(c).map((s2,i)=>Object.assign({},s2,T.def[i]||{}));o.shapeA=T.atk.map(a=>({u:a.u,v:a.v}))}o.pi=(W.me.pi||[]).map(x=>Object.assign({},x||{}))}return o}}
(function(){const st=document.createElement("style");st.textContent=`
#mfc .tbtn.wide{flex-direction:row;padding:8px 14px}
#mfc .mslot canvas.f-g{box-shadow:0 0 0 2px #5fe08a}#mfc .mslot canvas.f-y{box-shadow:0 0 0 2px #ffd23f}#mfc .mslot canvas.f-r{box-shadow:0 0 0 2px #ff6b6b}#mfc .mslot.on canvas{box-shadow:0 0 0 4px #fff}
#mfc .mslot .fitbar{display:block;width:34px;height:4px;border-radius:2px;background:#0006;overflow:hidden;margin-top:1px}#mfc .mslot .fitbar i{display:block;height:100%}
#mfc .fitdot{width:10px;height:10px;border-radius:50%}#mfc .fitdot.f-g{background:#5fe08a}#mfc .fitdot.f-y{background:#ffd23f}#mfc .fitdot.f-r{background:#ff6b6b}
#mfc .bench{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#mfc .bch{display:flex;align-items:center;gap:4px;background:var(--turf3);border-radius:8px;padding:3px 8px 3px 3px}
#mfc .rotlist{display:flex;flex-direction:column;gap:6px;margin-top:8px;font-size:13px}
#mfc .tsubs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:12px;max-width:560px}#mfc .tsubs .tbtn{justify-content:center;padding:8px 4px}@media(max-width:600px){#mfc .tsubs small{font-size:12px!important}}
#mfc .tboard{width:100%;touch-action:none;user-select:none}
#mfc .tgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px}
#mfc .mtac2{display:grid;grid-template-columns:96px 1fr;gap:8px;align-items:center;margin:7px 0;font-size:13px}#mfc .mtac2 .chg{color:#ffd23f}`;document.head.appendChild(st)})();
