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
function mgWin(W){const w=sRd(W);return !W.seasonOver&&(w<=2||(w>=10&&w<=11))}
function mgPos(p){return p.pos==="gk"?"GK":CPOS[p.pos].ab}

/* ---------- my eleven: what I set, checked against who is fit; anything missing filled the way any manager would ---------- */
function mgrXI(W,cid){const c=W.clubs[cid];let X=W.me&&W.me.xi;const base=sPickXI(W,cid,{noMgr:1});if(!X||X.shape!==c.shape){if(!(W.me&&W.me.rot))return base;X={shape:c.shape,gk:base.gk&&base.gk.id,slots:base.slots.map(p=>p?p.id:null)}}
  const rot=W.me.rot||0,ok0=id=>{const p=W.players[id];return p&&p.club===cid&&!(p.inj>0)&&!p.susp},ok=id=>ok0(id)&&!(rot&&W.players[id].fit<rot&&W.players[id].pos!=="gk");const sh=sShape(c),used=new Set();
  const gk=ok(X.gk)?W.players[X.gk]:base.gk;used.add(gk.id);const slots=sh.map((s,i)=>{const id=X.slots[i];if(id&&ok(id)&&!used.has(id)){used.add(id);return W.players[id]}return null});
  const pool=c.squad.map(id=>W.players[id]).filter(p=>ok(p.id)&&!used.has(p.id)&&p.pos!=="gk");
  slots.forEach((p,i)=>{if(p)return;let best=null,bv=-1e9;for(const q of pool){if(used.has(q.id))continue;const v=sSlotVal(q,sh[i].pos)*sCond(q);if(v>bv){bv=v;best=q}}if(best){used.add(best.id);slots[i]=best}});
  const rest=c.squad.map(id=>W.players[id]).filter(p=>ok0(p.id)&&!used.has(p.id));const bench=rest.filter(p=>p.pos!=="gk").sort((a,b)=>wOvr(b)-wOvr(a)).slice(0,8);const g2=rest.find(p=>p.pos==="gk");if(g2)bench.push(g2);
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
  return`<div class="top"><div class="club">${appBadge(c)}<span>${esc(c.name)}</span></div><nav>${tabs.map(([k,n])=>`<button class="${APP.tab===k?"on":""}" data-tab="${k}">${n}${k==="market"&&mgWin(W)?" 🟢":""}</button>`).join("")}</nav><div class="when">시즌 ${W.season} · ${W.seasonOver?"시즌 종료":sRd(W)+"주차"} · <span class="num">${pos}</span>위</div></div>`}
function mgrRender(){const t=APP.tab;if(t==="tac")mgrTac();else if(t==="squad")mgrSquad();else if(t==="market")mgrMarket();else if(t==="league")appLeague();else if(t==="rec")mgrRec();else mgrHome()}
function mgrHome(){APP.tab="home";const W=APP.W;if(W.me.fired)return mgrFired();const c=mgClub();if(W.seasonOver)return mgrSeasonEnd();if(typeof mlStart==="function")mlStart(W);if(!APP.noTalk&&W.week<=1&&mgrOwnerTalk())return;
  const f=sMyFixture(W),T=wTable(W,c.league),tr=id=>T.find(t=>t.id===id),rank=T.findIndex(t=>t.id===c.id)+1;let board="";
  if(f){const home=f.h===c.id,opp=W.clubs[home?f.a:f.h];const side=cl=>{const t=tr(cl.id),pos=T.indexOf(t)+1;if(!t){const ol=wLeague(W,cl.league);return`<div class="side">${appBadge(cl,46)}<b>${esc(cl.name)}</b><small>${NM_NATS[cl.nat]?NM_NATS[cl.nat].f:""} ${ol?esc(ol.name):""}</small></div>`}return`<div class="side">${appBadge(cl,46)}<b>${esc(cl.name)}</b><small>${pos}위 · ${t.pts}점</small><span class="form">${t.last.slice(-5).map(x=>`<i class="${x}">${{W:"승",D:"무",L:"패"}[x]}</i>`).join("")}</span></div>`};
    board=`<div class="board"><div class="comp"><span>${esc(cuLabel(W,f))}</span><span>${home?"홈":"원정"} · ${esc(opp.shape)}</span></div><div class="vs">${side(home?c:opp)}<div class="mid">VS</div>${side(home?opp:c)}</div>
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
   <div class="stack">${cards?`<h2 style="margin:0">이번 주</h2>${cards}`:""}<div class="panel"><h2>순위</h2>${appTable(T,6)}</div></div></div></div>`;APP.note=null;mgPaint()}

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
    return`<button class="mslot ${sel===key?"on":""}" data-mslot="${key}" style="left:${u}%;top:${v}%">${p?`<span class="face ${APP.popSlot===key?"pop":""}"><i class="ring r-${fit}"></i><canvas data-mpv="${p.id}" data-nobg="1" width="48" height="48"></canvas></span><i class="fitbar"><i style="width:${Math.round(p.fit*100)}%;background:${p.fit>.8?"#5fe08a":p.fit>.6?"#ffd23f":"#ff6b6b"}"></i></i><b>${esc(p.nat!=="KR"&&typeof nmShort==="function"?nmShort(p.name):p.name)}</b><small>${ab} <span class="num">${Math.round(key==="gk"?wOvr(p):sSlotVal(p,sh[+key].pos))}</span>${piN?` · 👤${piN}`:""}</small>`:`<b>?</b>`}</button>`};
  const at=opt&&opt.atk,ghost=T.def.map((d,i)=>`<i class="mghost" style="left:${5+d.u*90}%;top:${50+d.v*42}%;${at?"":"opacity:0"}"></i>`).join("")+`<svg class="mgline" viewBox="0 0 100 100" preserveAspectRatio="none" style="${at?"":"opacity:0"}">${T.def.map((d,i)=>`<line x1="${5+d.u*90}" y1="${50+d.v*42}" x2="${5+T.atk[i].u*90}" y2="${50+T.atk[i].v*42}"/>`).join("")}</svg>`;
  return`<div class="mpitch ${at?"atk":"def"}"><i class="mhalf"></i><i class="mcirc"></i>${ghost}${slot(L.gk,5,50,"gk","GK")}${sh.map((s,i)=>slot(L.slots[i],5+pos[i].u*90,50+pos[i].v*42,String(i),s.ab||CPOS[s.pos].ab)).join("")}</div>`}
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
    rows=top.map(({p,per,conf})=>{const from=W.clubs[p.club],fee=cbAsk(W,from,p,sExpectRole(W,p)===2),wage=cbSal(p,c,W),can=fee+wage*.5<=(c.budget||0);return`<tr class="${can?"":"dimrow"}"><td><canvas data-mpv="${p.id}" width="32" height="32" style="border-radius:6px"></canvas></td><td data-pp="${p.id}">${appFlag(p.nat)} <b>${esc(p.name)}</b><div class="muted" style="font-size:12px">${appBadge(from,14)} ${esc(from.short)}</div></td><td>${appPosChip(p.pos)}</td><td class="n">${p.age}</td><td class="n num">${pfRangeTxt(pfRange(W,p,"ovr",wOvr(p)))}</td><td class="n">${sMoney(fee)}</td><td class="n">${sMoney(wage)}</td><td>${can?`<button class="btn main" data-mbuy="${p.id}">💬</button>`:""}</td></tr>`}).join("")}
  appRoot.innerHTML=mgrTop()+`<div class="page">${APP.note?`<div class="card" style="margin-bottom:12px">${esc(APP.note)}</div>`:""}<div class="row" style="gap:16px;align-items:center;margin-bottom:12px"><span class="pill ${win?"on":"off"}">${win?"이적 시장 열림":"이적 시장 닫힘"}</span><span>💰 ${sMoney(c.budget||0)}</span><span class="dim">${win?"":`다음: ${sRd(W)<10?"10주차":"다음 시즌"}`}</span></div>
   ${win?`<div class="trow" style="margin-bottom:10px">${MG_POS.map(k=>`<button class="tbtn sm ${fp===k?"on":""}" data-mpos="${k}"><small>${k==="all"?"전체":k==="gk"?"GK":CPOS[k].ab}</small></button>`).join("")}</div><div class="panel" style="overflow:auto"><table><tr><th></th><th>이름</th><th></th><th class="n">나이</th><th class="n">능력</th><th class="n">이적료</th><th class="n">연봉</th><th></th></tr>${rows}</table></div>`:""}</div>`;APP.note=null;mgPaint()}
function mgrBuy(pid){const W=APP.W,c=mgClub(),p=W.players[pid],from=W.clubs[p.club];if(!p||!from)return;const fee=cbAsk(W,from,p,sExpectRole(W,p)===2);if(fee+cbSal(p)*.5>(c.budget||0)){APP.note="💰 부족";return mgrMarket()}
  const ad=sAdaptStart(p,c),step=from.nat===c.nat?-1:ad>0?2:3,role=sRoleAt(W,c,p).role,wants=c.lv>=from.lv+step||sExpectRole(W,p)===0||p.sulk||(role==="starter"&&c.lv>=from.lv-1);
  if(!wants){APP.note=`✖ ${p.name}: 거절`;return mgrMarket()}sMove(W,p,c,fee,wRng(W.week*31+W.season));W.me.xi=null;APP.note=`✍️ ${p.name} 영입 · ${sMoney(fee)}`;wSave(W);mgrMarket()}
function mgrSell(pid){const W=APP.W,c=mgClub(),p=W.players[pid];if(!p||p.club!==c.id)return;if(c.squad.filter(id=>W.players[id].pos===p.pos).length<=(p.pos==="gk"?1:2)){APP.note="✖ 대체 선수 없음";return mgrSquad()}
  const fee=sValue(p);let best=null,bs=-1;for(const b of Object.values(W.clubs)){if(b===c||(b.budget||0)<fee+cbSal(p)*.5)continue;const nd=sNeed(W,b);if(!nd||nd.pos!==p.pos)continue;const per=sPerceived(W,b,p);if(per<nd.cur+2||per>b.lv+8)continue;const sc=per-nd.cur+(b.nat===c.nat?1:0);if(sc>bs){bs=sc;best=b}}
  if(!best){APP.note=`✖ ${p.name}: 원하는 클럽 없음`;return mgrSquad()}sMove(W,p,best,fee,wRng(W.week*37+W.season));c.budget=cbBudget(c);W.me.xi=null;APP.note=`💸 ${p.name} → ${best.name} · ${sMoney(fee)}`;wSave(W);mgrSquad()}

/* ---------- match: watch from the touchline, change it at the stoppages ---------- */
function mgrPlay(quick){const W=APP.W,f=sMyFixture(W);if(!f)return;const c=mgClub(),oppId=f.h===c.id?f.a:f.h,opp=W.clubs[oppId];
  if(quick){const q=sQuick(W,f,wRng(W.week*977+W.season));sApply(W,f,q);APP.after={f,M:null,res:q};return mgrResult()}
  sCtx(W,f);const Lm=sPickXI(W,c.id),Lo=sPickXI(W,oppId),tm=sTeamCfg(W,c.id,Lm),to=sTeamCfg(W,oppId,Lo);if(f.h===c.id)to.color=sAwayKit(tm.color,to.color);else tm.color=sAwayKit(to.color,tm.color);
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

function mgrOnEnd(M){carSaveLast(M);const W=APP.W,L=APP.live;mgHudBtn(false);mgPanel(false);const f=L.f,g=L.home?[M.score[0],M.score[1]]:[M.score[1],M.score[0]];const rt={},played=[new Set(),new Set()],inj=[],D=CFD.DUR;
  for(const p of M.ps){if(!p.pid)continue;const side=L.home?p.t:1-p.t;played[side].add(p.pid);const ps=M.pstats&&M.pstats.find(x=>x.id===p.id);const on=(p.offT??p.redT??D)-(p.subIn||0);rt[p.pid]={r:ps?ps.r:6.5,kp:ps?ps.s.key||0:0,sh:ps?ps.s.shot||0:0,tk:ps?ps.s.tkOk||0:0,it:ps?ps.s.int||0:0,sv:ps?ps.s.save||0:0,dr:ps?ps.s.drbOk||0:0,goal:ps?ps.s.goal||0:0,ast:ps?ps.s.ast||0:0,min:Math.round(clamp(on/D,0,1)*90),sta:p.sta,sub:!!p.subIn}}
  for(const e of M.log)if(e.type==="injury"){const q=M.ps.find(p=>p.id===e.p);if(q&&q.pid)inj.push([q.pid,1+Math.floor(Math.random()*3)])}
  const sc=[];for(const e of M.log)if(e.type==="goal"){const q=M.ps.find(p=>p.id===e.p);sc.push({t:L.home?e.tm:1-e.tm,pid:q&&q.pid,min:Math.round(Math.min(1,cmMT(M,e.t)/D)*90),name:q?q.name:""})}
  const res={g,lineups:L.home?[L.Lm,L.Lo]:[L.Lo,L.Lm],played,rt,inj,sc:[]};sApply(W,f,res);f.sc=sc;APP.after={f,M,res};setTimeout(()=>{CAR.match=false;carHud.hidden=true;carPause.hidden=true;mgrResult()},1600)}
function mgrResult(){const A=APP.after,W=APP.W,c=mgClub(),f=A.f,home=f.h===c.id,hc=W.clubs[f.h],ac=W.clubs[f.a],gf=home?f.g[0]:f.g[1],ga=home?f.g[1]:f.g[0],out=gf>ga?"w":gf<ga?"l":"d";
  if(!A.logged){A.logged=1;W.me.rec=W.me.rec||{};const k=W.season;const R=W.me.rec[k]=W.me.rec[k]||{w:0,d:0,l:0,gf:0,ga:0};R[out]++;R.gf+=gf;R.ga+=ga;if(!f.cup&&!f.nt){W.me.recC=W.me.recC||{};const RC=W.me.recC[k+":"+c.id]=W.me.recC[k+":"+c.id]||{w:0,d:0,l:0,gf:0,ga:0};RC[out]++;RC.gf+=gf;RC.ga+=ga}}
  const sc=(f.sc||[]).map(x=>`<div class="${x.t===(home?0:1)?"":"muted"}">${x.min!=null?x.min+"′ ":"⚽ "}${esc(x.name||(W.players[x.pid]||{}).name||"")}</div>`).join("");
  appRoot.hidden=false;appRoot.innerHTML=mgrTop()+`<div class="page" style="max-width:860px"><div class="board"><div class="comp"><span>${esc(cuLabel(W,f))}${f.pen?` · 승부차기 ${f.pen[0]}:${f.pen[1]}`:""}</span>${out==="d"&&f.pen&&f.win?(((f.win===f.h)===home)?`<span class="w">승부차기 승</span>`:`<span class="l">승부차기 패</span>`):`<span class="${out}">${{w:"승리",d:"무승부",l:"패배"}[out]}</span>`}</div>
   <div class="vs"><div class="side">${appBadge(hc,46)}<b>${esc(hc.name)}</b></div><div class="mid score">${f.g[0]} : ${f.g[1]}</div><div class="side">${appBadge(ac,46)}<b>${esc(ac.name)}</b></div></div>${sc?`<div class="foot" style="display:block;font-size:14px">${sc}</div>`:""}</div>${appHLHTML(A.M)}
   <div class="row" style="margin:14px 0;gap:8px">${A.pressed?"":`<button class="btn" data-m="press">🎤 기자회견</button>`}<button class="btn main" data-m="next">다음 주 ▶</button></div>
   ${A.M&&A.M.pstats&&typeof cstTable==="function"?`<div class="panel" style="overflow:auto"><h2>선수 평점</h2>${cstTable(A.M.pstats,A.M.teams)}</div>`:""}</div>`;if(A.M&&A.M.pstats&&typeof cstEnsureCSS==="function")cstEnsureCSS()}
function mgrNextWeek(){const W=APP.W;sWeekEnd(W);{let g=0;while(!W.seasonOver&&!W.me.fired&&mgClub()&&!sMyFixture(W)&&g++<15)sWeekEnd(W)}const sr=(W.me.scoutQ||[]).splice(0);W.known=W.known||{};for(const id of sr){if(!W.players[id])continue;W.known[id]=1;(W.cbCards=W.cbCards||[]).push({ico:"🔍",k:"스카우트 보고",text:W.players[id].name})}APP.after=null;APP.live=null;W.cards=(W.cbCards||[]).map(x=>({type:"info",k:`${x.ico} ${x.k}`,text:x.text}));W.cbCards=[];
  W.mgrBids=(W.mgrBids||[]).filter(b=>W.players[b.pid]&&W.clubs[b.cid]);if(W.me.fired){APP.mjobs=mgrJobs(W,W.me.nat,Math.max(0,(W.me.rep||0)-10),W.me.fired.cid);wSave(W);return mgrFired()}
  wSave(W);appSetClub(mgClub());APP.tab="home";mgrHome()}
function mgrFired(){const W=APP.W;if(!APP.mjobs)APP.mjobs=mgrJobs(W,W.me.nat,Math.max(0,(W.me.rep||0)-10),W.me.fired.cid);mgrJobsScreen()}
function mgrSeasonEnd(){const W=APP.W,c=mgClub(),T=wTable(W,c.league),pos=T.findIndex(t=>t.id===c.id)+1,R=(W.me.recC||{})[W.season+":"+c.id]||(W.me.rec||{})[W.season]||{w:0,d:0,l:0},st=W.me.stint,mid=st&&st.s===W.season&&st.cid===c.id&&st.rd>2?st.rd:0,frac=mid?clamp((R.w+R.d+R.l)/18,.15,1):1;
  if(!W.me.scored||W.me.scored!==W.season){W.me.scored=W.season;const d=c.own.target-pos;/* a manager who came in mid-season is judged on his share of it */W.me.rep=clamp((W.me.rep||0)+(d*3+(pos===1?10:0)+3)*frac,0,100);(W.me.hist=W.me.hist||[]).push({s:W.season,cid:c.id,lg:c.league,pos,target:c.own.target,mid,...R});sChron(W,`${W.season}시즌 · ${c.name} ${pos}위 (목표 ${c.own.target}위) · ${mid?`${mid}라운드 부임 · `:""}${R.w}승 ${R.d}무 ${R.l}패`,pos===1?"🥇":"📅");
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
  if(d.m==="play")return mgrPlay(false);if(d.m==="quick")return mgrPlay(true);if(d.m==="next")return mlWait(mgrNextWeek);if(d.m==="press"){const A=APP.after,f=A.f,c=mgClub(),h=f.h===c.id,gf=h?f.g[0]:f.g[1],ga=h?f.g[1]:f.g[0];A.pressed=1;return mgrPress(gf>ga?"w":gf<ga?"l":"d")}
  if(d.m==="newseason"){sSeasonEnd(W);W.me.offers=null;W.me.xi=null;W.cards=(W.cbCards||[]).map(x=>({type:"info",k:`${x.ico} ${x.k}`,text:x.text}));W.cbCards=[];wSave(W);return mgrHome()}
  if(d.mmove){const c=mgClub();if(c){c.mgr=cbNewMgr(wRng(W.season*7),W,c);sNews(W,`${W.me.name} 감독, ${W.clubs[d.mmove].name}(으)로`,c.id)}W.me.offers=null;return mgrTake(d.mmove)}
  if(d.tsub){APP.tsub=d.tsub;APP.mslot=null;return mgrTac()}if(d.bmode){APP.bmode=d.bmode;return mgrTac()}if(d.m==="breset"){const c=mgClub();delete W.me.tc[c.shape];wSave(W);return mgrTac()}
  if(d.mrot!=null){W.me.rot=+d.mrot;wSave(W);return mgrTac()}if(d.mpi){const i=+APP.mslot;W.me.pi=W.me.pi||[];W.me.pi[i]=Object.assign({},W.me.pi[i]||{},{[d.mpi]:+d.v});wSave(W);return mgrTac()}if(d.m==="piclr"){W.me.pi[+APP.mslot]={};wSave(W);return mgrTac()}
  if(d.mslot!=null){APP.mslot=APP.mslot===d.mslot?null:d.mslot;return mgrTac()}
  if(d.mput){mgPut(APP.mslot,d.mput);APP.popSlot=APP.mslot;setTimeout(()=>{APP.popSlot=null},600);return mgrTac()}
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
function mgrBidScene(pid){const W=APP.W,c=mgClub(),p=W.players[pid],from=W.clubs[p.club];if(!p||!from||!mgWin(W))return;const nb=W.me.noBid||{};if(nb[pid]===W.season*100+(sRd(W)<=2?1:10)){APP.note=`✖ ${p.name}: 협상 결렬`;return mgrMarket()}
  const role=sExpectRole(W,p),key=role===2&&from.squad.map(id=>W.players[id]).filter(q=>q.pos!=="gk").sort((a,b)=>wOvr(b)-wOvr(a)).indexOf(p)<2,A=Math.round(cbAsk(W,from,p,role===2)*(key?1.3:1)),bud=(c.budget||0)-cbSal(p)*.5;let round=0;
  const fail=()=>{nb[pid]=W.season*100+(sRd(W)<=2?1:10);W.me.noBid=nb;wSave(W);return{who:"R",text:"이 정도면 더 얘기할 게 없네요.",chips:["❌ 협상 결렬"],next:null}};
  const offer=()=>({who:"L",html:`<b>${esc(p.name)}</b> ${appPosChip(p.pos)} · ${esc(from.short)}<br>이적료로 얼마를 제안할까요?`,chips:[`💰 예산 ${sMoney(Math.max(0,bud))}`,`📋 몸값 ${sMoney(sValue(p))}`],
    opts:[.75,.9,1.05,1.25].map(k=>{const f=Math.round(A*k/100)*100;return{tone:k<.9?"낮게":k<1?"조금 낮게":k<1.2?"요구액 근처":"과감하게",t:sMoney(f),dis:f>bud,go:()=>reply(f)}}).concat([{tone:"포기",t:"그만두기",go:()=>null}])});
  const reply=f=>{round++;if(f>=A*.98)return{who:"R",text:`${sMoney(f)}. 좋습니다, 받아들이죠. 선수 쪽과 얘기해 보세요.`,chips:["✅ 이적료 합의"],next:()=>terms(f)};
    if(f>=A*.8&&round<3){const ask=Math.round((f+A)/2/100)*100;return{who:"R",text:`${sMoney(f)}은 부족합니다. ${sMoney(ask)}이면 생각해 보죠.`,opts:[{tone:"수락",t:sMoney(ask),dis:ask>bud,go:()=>reply(ask)},{tone:"다시",t:"다른 금액",go:()=>offer()},{tone:"포기",t:"그만두기",go:()=>null}]}}
    if(round>=3)return fail();return{who:"R",text:key?`${p.name}은 우리 핵심이에요. 그 돈엔 안 됩니다.`:`그 금액은 얘기가 안 돼요.`,opts:[{tone:"다시",t:"다른 금액",go:()=>offer()},{tone:"포기",t:"그만두기",go:()=>null}]}};
  /* personal terms: what he wants follows the step up or down and whether he would play */
  const terms=fee=>{const ad=sAdaptStart(p,c),step=from.nat===c.nat?-1:ad>0?2:3,R=sRoleAt(W,c,p).role,up=c.lv-from.lv,want=Math.round(cbSal(p,c,W)*(1.1+Math.max(0,-up)*.05+(R==="starter"?0:.15))/10)*10,keen=up>=step||role===0||p.sulk;
    scShow({bg:"office",L:mgMe(),R:mgAgent(p),onClose:SCN.cur&&SCN.cur.onClose,node:{who:"R",html:`${keen?"선수가 관심 있어요.":"솔직히 선수는 망설이고 있어요."} 연봉하고 역할이 중요하죠.`,chips:[`💵 지금 ${sMoney(p.contract&&p.contract.wage||cbSal(p))}`,`🎽 ${R==="starter"?"주전 경쟁 가능":"후보 위치"}`],
      opts:[[.9,"짜게"],[1,"맞춰서"],[1.25,"넉넉히"]].flatMap(([k,tn])=>[["starter","주전 약속"],["rot","로테이션"]].map(([rk,rn])=>{const w=Math.round(want*k/10)*10;return{tone:`${tn} · ${rn}`,t:`💵 ${sMoney(w)} · ${rn}`,go:()=>decide(fee,w,rk,keen,want,R)}}))}});return SCN.cur.node};
  const decide=(fee,w,rk,keen,want,R)=>{if(rk==="starter"&&typeof trDoubt==="function"&&trDoubt(W,p))return{who:"R",text:"감독님 약속은 유명하던데요. 주전 보장은 못 믿겠습니다.",chips:["💔 신뢰 부족"],opts:[{tone:"다시",t:"조건 바꾸기",go:()=>terms(fee)}]};const need=want*(rk==="starter"?.92:1)*(keen?1:1.3);if(rk==="starter"&&R!=="starter"&&w<want*1.2)return{who:"R",text:"주전 약속이요? 지금 선수 구성으론 믿기 어렵네요.",opts:[{tone:"다시",t:"조건 바꾸기",go:()=>terms(fee)},{tone:"포기",t:"그만두기",go:()=>null}]};
    if(w<need)return{who:"R",text:`${sMoney(w)}로는 안 움직입니다.`,opts:[{tone:"다시",t:"조건 바꾸기",go:()=>terms(fee)},{tone:"포기",t:"그만두기",go:()=>null}]};
    return{who:"R",text:"좋아요, 사인하죠.",chips:["🩺 메디컬 통과","✍️ 계약"],next:()=>{if(c.budget<fee){return{who:"L",text:"예산이 모자라요.",next:null}}sMove(W,p,c,fee,wRng(W.week*31+W.season));p.contract.wage=w;p.promise={role:rk,s:W.season};W.me.xi=null;sChron(W,`영입: ${p.name} · ${sMoney(fee)}`,"✍️");wSave(W);return{who:"L",html:`${esc(p.name)}, 환영합니다!`,chips:[`💰 ${sMoney(fee)}`,`💵 ${sMoney(w)}`],next:null}}}};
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
{const _tc=sTeamCfg;sTeamCfg=function(W,cid,L,meId){const o=_tc(W,cid,L,meId),c=W.clubs[cid];if(c&&c.mgr&&c.mgr.me&&W.me){if(W.me.tc&&W.me.tc[c.shape]){const T=W.me.tc[c.shape];o.shape=sShape(c).map((s2,i)=>Object.assign({},s2,T.def[i]||{}));o.shapeA=T.atk.map(a=>({u:a.u,v:a.v}))}o.pi=(o.slotsP||[]).map((_,i)=>Object.assign({},(o.tpi&&o.tpi[i])||{},(W.me.pi||[])[i]||{}))}return o}}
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

/* ===== v91: tactics made easy — one pitch you drag, a team board you can see ===== */
let MG_LOOP=null;
function mgPut(k,id){mgSetXI(X=>{const i=k==="gk"?-1:+k;if(i<0){X.gk=id;return}const j=X.slots.indexOf(id),cur=X.slots[i];X.slots[i]=id;if(j>=0&&j!==i)X.slots[j]=cur})}
function mgFitCol(f){return f>.8?"#5fe08a":f>.6?"#ffd23f":"#ff6b6b"}
function mgrTac(){if(MG_LOOP){clearInterval(MG_LOOP);MG_LOOP=null}APP.tab="tac";const W=APP.W,c=mgClub();let sub=APP.tsub;if(sub!=="team")sub="pl";
  const head=`<div class="tsubs2"><button class="${sub==="pl"?"on":""}" data-tsub="pl">🧩<b>선수</b></button><button class="${sub==="team"?"on":""}" data-tsub="team">🎛️<b>팀</b></button></div>`;
  appRoot.innerHTML=mgrTop()+`<div class="page">${head}${sub==="team"?mgTeam2HTML(W,c):mgPlHTML(W,c)}</div>`;mgPaint();
  if(sub==="team")mgPrev(c,1);else{mgPitchDrag();if(APP.mslot!=null&&innerWidth<900){const sh=document.querySelector("#mfc .sheet");if(sh&&!APP.piOpen)sh.scrollIntoView({behavior:"smooth",block:"start"})}}}
function mgPlHTML(W,c){const L=sPickXI(W,c.id),sh=sShape(c),sel=APP.mslot,mode=APP.bmode==="atk"?"atk":"def";
  const left=`<div class="panel"><div class="pbar"><div class="mseg"><button class="${mode==="def"?"on":""}" data-bm="def" data-tip="수비 시">🛡️</button><button class="${mode==="atk"?"on":""}" data-bm="atk" data-tip="공격 시">⚽</button><button data-bm="loop" class="loopb" data-tip="움직임 보기">▶</button></div><span style="flex:1"></span><button class="ibtn" data-m="breset" data-tip="위치 초기화">↺</button><button class="ibtn" data-m="autoxi" data-tip="자동 선발">🎲</button></div>
   <div class="pwrap">${mgPitchSlots(W,c,L,{atk:mode==="atk"})}${W.me.seenDrag?"":`<i class="hand">👆</i>`}</div>
   <div class="bench">${L.bench.map(p=>`<span class="bch" data-bid="${p.id}" data-tip="끌어서 교체"><canvas data-mpv="${p.id}" width="30" height="30" style="border-radius:6px"></canvas>${appPosChip(p.pos)}<span class="num">${wOvr(p)}</span><i class="fb" style="background:${mgFitCol(p.fit)};width:${Math.round(p.fit*100)}%"></i></span>`).join("")}</div></div>`;
  let right;
  if(sel!=null){const pos=sel==="gk"?"gk":sh[+sel].pos,cur=sel==="gk"?L.gk:L.slots[+sel];
    const cand=c.squad.map(id=>W.players[id]).filter(p=>(pos==="gk")===(p.pos==="gk")&&(!cur||p.id!==cur.id)).sort((a,b)=>sSlotVal(b,pos)*sCond(b)-sSlotVal(a,pos)*sCond(a)).slice(0,8);
    const pi=sel!=="gk"?((W.me.pi=W.me.pi||[])[+sel]||{}):null,piN=pi?Object.values(pi).filter(x=>x).length:0;
    right=`<div class="panel sheet"><div class="shead">${cur?`<canvas data-mpv="${cur.id}" width="56" height="56" style="border-radius:10px"></canvas><div style="flex:1"><b data-pp="${cur.id}">${esc(cur.name)}</b><div class="row" style="gap:6px;align-items:center">${pos==="gk"?appPosChip("gk"):`<span class="pchip">${sh[+sel].ab||CPOS[pos].ab}</span>`}<span class="num big">${Math.round(pos==="gk"?wOvr(cur):sSlotVal(cur,pos))}</span><div class="meter" style="width:60px"><i style="width:${Math.round(cur.fit*100)}%;background:${mgFitCol(cur.fit)}"></i></div></div></div>`:`<div style="flex:1"></div>`}<button class="ibtn" data-mslot="${sel}" data-tip="닫기">✕</button></div>
     <div class="cands">${cand.map(p=>`<button class="cand" data-mput="${p.id}" ${p.inj>0?"disabled":""}><canvas data-mpv="${p.id}" width="40" height="40" style="border-radius:8px"></canvas><span class="fitdot f-${pos==="gk"?"g":mgSlotFit(p,pos)}" data-tip="${pos==="gk"||mgSlotFit(p,pos)==="g"?"잘 맞음":mgSlotFit(p,pos)==="y"?"애매함":"안 맞음"}"></span><b>${esc(p.nat!=="KR"&&typeof nmShort==="function"?nmShort(p.name):p.name)}</b><span class="num">${Math.round(sSlotVal(p,pos))}</span><i class="fb" style="background:${mgFitCol(p.fit)};width:${Math.round(p.fit*100)}%"></i>${p.inj>0?"<em>🩹</em>":""}</button>`).join("")}</div>
     ${pi?`<button class="fold ${APP.piOpen?"on":""}" data-m="piopen" data-tip="개인 지시">👤 ${piN?`<span class="cnt">${piN}</span>`:""}<span style="flex:1"></span>${APP.piOpen?"▴":"▾"}</button>${APP.piOpen?`<div class="pilist">${Object.entries(CPI_KEYS).map(([k,[n,opts]])=>{const v=pi[k]||0;return`<div class="mtac2"><span class="${v?"chg":""}">${n}</span><div class="seg">${opts.map((t,j)=>`<button class="${v===j?"on":""}" data-mpi="${k}" data-v="${j}">${j===0?"·":t}</button>`).join("")}</div></div>`}).join("")}<button class="ibtn" data-m="piclr" data-tip="개인 지시 초기화">↺</button></div>`:""}`:""}</div>`}
  else{const rt=W.me.rot??0;
    right=`<div class="panel"><div class="trow">${W_SHAPES.map(s2=>`<button class="tbtn ${s2===c.shape?"on":""}" data-mshape="${esc(s2)}">${appMiniShape(s2,s2===c.shape)}<small>${esc(s2)}</small></button>`).join("")}</div></div>
     <div class="panel"><div class="rothead"><span data-tip="체력 낮으면 휴식">😴</span><div class="mseg">${[["✕",0],["70",.7],["80",.8],["90",.9]].map(([n,v])=>`<button class="${rt===v?"on":""}" data-mrot="${v}" data-tip="${v?`체력 ${n}% 아래면 쉬게`:"끄기"}">${v?n+"%":n}</button>`).join("")}</div></div>
     <div class="rotbars">${c.squad.map(id=>W.players[id]).filter(p=>p.pos!=="gk").sort((a,b)=>a.fit-b.fit).slice(0,7).map(p=>`<div class="rb ${rt&&p.fit<rt?"rest":""}" data-pp="${p.id}"><canvas data-mpv="${p.id}" width="28" height="28" style="border-radius:6px"></canvas><div class="rbar"><i style="width:${Math.round(p.fit*100)}%;background:${mgFitCol(p.fit)}"></i>${rt?`<u style="left:${rt*100}%"></u>`:""}</div>${rt&&p.fit<rt?"😴":""}</div>`).join("")}</div></div>`}
  return`<div class="grid">${left}<div class="stack">${right}</div></div>`}
/* move the men between the two shapes without redrawing, so they slide */
function mgPitchMode(mode){const c=mgClub(),T=mgTC(c),L=mode==="atk"?T.atk:T.def;APP.bmode=mode;
  document.querySelectorAll("#mfc .mpitch").forEach(pt=>{pt.classList.toggle("atk",mode==="atk");pt.classList.toggle("def",mode!=="atk");pt.querySelectorAll(".mghost,.mgline").forEach(x=>x.style.opacity=mode==="atk"?"":"0");
    pt.querySelectorAll(".mslot").forEach(el=>{const k=el.dataset.mslot;if(k==="gk")return;const d=L[+k];el.style.left=(5+d.u*90)+"%";el.style.top=(50+d.v*42)+"%"})});
  document.querySelectorAll("#mfc [data-bm]").forEach(b=>b.classList.toggle("on",b.dataset.bm==="loop"?!!MG_LOOP:b.dataset.bm===mode))}
function mgPitchDrag(){const W=APP.W,c=mgClub();if(!c)return;const T=mgTC(c);let st=null;
  const swallow=()=>{const f=e=>{e.stopPropagation();e.preventDefault()};window.addEventListener("click",f,{capture:true,once:true});setTimeout(()=>window.removeEventListener("click",f,{capture:true}),60)};
  const stopLoop=()=>{if(MG_LOOP){clearInterval(MG_LOOP);MG_LOOP=null;mgPitchMode(APP.bmode)}};
  document.querySelectorAll("#mfc .mpitch").forEach(pt=>{
    pt.querySelectorAll(".mslot").forEach(el=>{const k=el.dataset.mslot;if(k==="gk")return;
      el.addEventListener("pointerdown",e=>{stopLoop();st={el,pt,i:+k,x:e.clientX,y:e.clientY,mv:0,atk:pt.classList.contains("atk")};el.setPointerCapture(e.pointerId)});
      el.addEventListener("pointermove",e=>{if(!st||st.el!==el)return;if(!st.mv&&Math.hypot(e.clientX-st.x,e.clientY-st.y)<7)return;st.mv=1;el.classList.add("drag");
        const r=pt.getBoundingClientRect(),u=clamp(((e.clientX-r.left)/r.width*100-5)/90,.06,st.atk?.92:.85),v=clamp(((e.clientY-r.top)/r.height*100-50)/42,-.92,.92);st.u=u;st.v=v;el.style.left=(5+u*90)+"%";el.style.top=(50+v*42)+"%"});
      const up=()=>{if(!st||st.el!==el)return;const s2=st;st=null;el.classList.remove("drag");if(!s2.mv)return;swallow();const L=s2.atk?T.atk:T.def;L[s2.i]={u:Math.round(s2.u*100)/100,v:Math.round(s2.v*100)/100};W.me.seenDrag=1;wSave(W);const h=document.querySelector("#mfc .hand");if(h)h.remove();if(s2.atk){const g=pt.querySelectorAll(".mgline line")[s2.i];if(g){g.setAttribute("x2",5+s2.u*90);g.setAttribute("y2",50+s2.v*42)}}};
      el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up)})});
  document.querySelectorAll("#mfc .bch[data-bid]").forEach(ch=>{let b=null,gh=null;
    ch.addEventListener("pointerdown",e=>{b={x:e.clientX,y:e.clientY,mv:0};ch.setPointerCapture(e.pointerId)});
    ch.addEventListener("pointermove",e=>{if(!b)return;if(!b.mv&&Math.hypot(e.clientX-b.x,e.clientY-b.y)<7)return;if(!b.mv){b.mv=1;document.body.classList.add("mgdrag");const sel=getSelection&&getSelection();if(sel)sel.removeAllRanges();gh=document.createElement("div");gh.className="bghost";const cv=document.createElement("canvas"),dpr=Math.min(2,devicePixelRatio||1),p=W.players[ch.dataset.bid];cv.width=cv.height=64*dpr;cv.style.width=cv.style.height="64px";const g=cv.getContext("2d");g.scale(dpr,dpr);avPortrait(g,32,33,58,p.look,avKit(c.color,false));gh.appendChild(cv);document.body.appendChild(gh)}gh.style.left=e.clientX+"px";gh.style.top=e.clientY+"px";
      document.querySelectorAll("#mfc .mslot.hov").forEach(x=>x.classList.remove("hov"));gh.style.display="none";const t=document.elementFromPoint(e.clientX,e.clientY);gh.style.display="";const sl=t&&t.closest&&t.closest(".mslot");if(sl)sl.classList.add("hov")});
    const up=()=>{if(!b)return;const was=b.mv;b=null;if(gh){gh.remove();gh=null}const sl=document.querySelector("#mfc .mslot.hov");if(!was){if(typeof pfOpen==="function")pfOpen("p",ch.dataset.bid);return}swallow();if(sl){const p=W.players[ch.dataset.bid],k=sl.dataset.mslot;if((k==="gk")===(p.pos==="gk")){mgPut(k,p.id);wSave(W);APP.popSlot=k;setTimeout(()=>{APP.popSlot=null},600)}}document.body.classList.remove("mgdrag");mgrTac()};
    ch.addEventListener("pointerup",up);ch.addEventListener("pointercancel",()=>{document.body.classList.remove("mgdrag");up()})})}
/* the team board: six big dials and a live picture of what they do */
const MG_TIP={press:"압박 높이",line:"수비 라인",width:"폭",tempo:"템포",pas:"빌드업",chan:"공격 방향"},MG_TIPV={tempo:["느리게","보통","빠르게"]};
const MG_BASIC=[["press","🔥",["최저","낮게","중간","높게","최고"]],["line","📏",["깊게","보통"]],["width","↔️",["좁게","보통","넓게"]],["tempo","⏱️",["🐢","🚶","🐇"]],["pas","⚽",["짧게","섞어","길게"]],["chan","🎯",["중앙","골고루","측면"]]];
function mgTeam2HTML(W,c){const tac=mgTacNow(c),PH={pulse:"⚡",carousel:"🔄",counter:"🏹",pivo:"🎯"};
  const styles=`<div class="stylecards">${Object.keys(CPHIL).map(k=>`<button class="scard ${c.phil===k?"on":""}" data-mphil="${k}"><i>${PH[k]||"⚽"}</i><b>${esc(CPHIL[k].n||k)}</b></button>`).join("")}</div>`;
  const dials=MG_BASIC.map(([k,ico,lab])=>{const cur=tac[k]??(CTAC_5[k]?1:0);return`<div class="dial"><i data-tip="${MG_TIP[k]}">${ico}</i><div class="mseg wide">${lab.map((t,j)=>`<button class="${cur===mgTacVal(k,j)?"on":""}" data-mtq="${k}" data-v="${mgTacVal(k,j)}"${MG_TIPV[k]?` data-tip="${MG_TIPV[k][j]}"`:""}>${t}</button>`).join("")}</div></div>`}).join("");
  const more=APP.tmore?`<div class="tgrid">${MG_TG.map(([ico,n,keys])=>`<div class="panel"><h2>${ico} ${n}</h2>${keys.filter(k=>CTAC_KEYS[k]&&!MG_BASIC.some(b=>b[0]===k)).map(k=>{const [kn,opts]=CTAC_KEYS[k],cur=tac[k]??(CTAC_5[k]?1:0),changed=c.tac&&c.tac[k]!=null;return`<div class="mtac2"><span class="${changed?"chg":""}">${kn}</span><div class="seg">${opts.map((t,j)=>`<button class="${cur===mgTacVal(k,j)?"on":""}" data-mtac="${k}" data-v="${mgTacVal(k,j)}">${t}</button>`).join("")}</div></div>`}).join("")}</div>`).join("")}</div>`:"";
  return`${styles}<div class="grid"><div class="panel prevp"><svg viewBox="0 0 340 220" class="tprev" id="tprev"></svg></div><div class="panel">${dials}</div></div><button class="fold ${APP.tmore?"on":""}" data-m="tmore" data-tip="세부 지시">⚙️<span style="flex:1"></span>${APP.tmore?"▴":"▾"}</button>${more}`}
function mgPrev(c,fresh){const sv=document.getElementById("tprev");if(!sv)return;const tac=mgTacNow(c),T=mgTC(c),sh=sShape(c),col=c.color,ink=appInk(col);
  const X=u=>14+u*312,Y=v=>110+v*92,pr=tac.press??1,ln=tac.line??0,wd=tac.width??1,tp=tac.tempo??1,ps=tac.pas??1,ch=tac.chan??1;
  const shift=[-.1,-.05,0,.05,.1][clamp(pr+1,0,4)]+(ln?.03:-.03),ws=[.72,1,1.22][wd];
  const pts=T.def.map(d=>({x:X(clamp(d.u+shift*(1-d.u*.4),.08,.9)),y:Y(clamp(d.v*ws,-.95,.95))}));
  const band=X([.62,.5,.4,.3,.2][clamp(pr+1,0,4)]);
  if(fresh){let g=`<defs><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffd23f"/></marker></defs><rect x="14" y="18" width="312" height="184" rx="6" fill="#2f7a3a" stroke="#fff9"/><line x1="170" y1="18" x2="170" y2="202" stroke="#fff6"/><circle cx="170" cy="110" r="22" fill="none" stroke="#fff6"/><rect x="14" y="70" width="40" height="80" fill="none" stroke="#fff6"/><rect x="286" y="70" width="40" height="80" fill="none" stroke="#fff6"/>
      <rect id="pband" x="${band}" y="18" width="${326-band}" height="184" fill="#ff5a4a" opacity=".22"/><line id="pline" x1="0" y1="18" x2="0" y2="202" stroke="#fff" stroke-dasharray="5 4" opacity=".8"/><g id="parr"></g><path id="ppath" fill="none" stroke="#ffffff55" stroke-width="1.5" stroke-dasharray="3 4"/>
      <g class="pdot" style="transform:translate(${X(.03)}px,110px)"><circle r="11" fill="${col}" stroke="#000" stroke-width="2"/><text y="4" font-size="9" font-weight="700" text-anchor="middle" fill="${ink}">GK</text></g>`;
    pts.forEach((p,i)=>{g+=`<g class="pdot" data-i="${i}" style="transform:translate(${p.x}px,${p.y}px)"><circle r="12" fill="${col}" stroke="#000" stroke-width="2"/><text y="4" font-size="9" font-weight="700" text-anchor="middle" fill="${ink}">${sh[i].ab||CPOS[sh[i].pos].ab}</text></g>`});
    g+=`<circle id="pball" r="4.5" fill="#fff" stroke="#000"/>`;sv.innerHTML=g}
  sv.querySelectorAll(".pdot[data-i]").forEach(el=>{const p=pts[+el.dataset.i];el.style.transform=`translate(${p.x}px,${p.y}px)`});
  const b=sv.querySelector("#pband");b.style.x=band+"px";b.style.width=(326-band)+"px";
  const dl=Math.min(...pts.map(p=>p.x))-10,pl=sv.querySelector("#pline");pl.style.transform=`translateX(${dl}px)`;
  const yr=[[110],[60,110,160],[40,180]][ch];sv.querySelector("#parr").innerHTML=yr.map(y=>`<line x1="200" y1="${y}" x2="300" y2="${y}" stroke="#ffd23f" stroke-width="${ch===1?2:3.5}" marker-end="url(#ah)" opacity=".85"/>`).join("");
  const ord=pts.map((p,i)=>i).sort((a,b2)=>pts[a].x-pts[b2].x);let path=[{x:X(.03),y:110}];
  if(ps===2)path.push(pts[ord[ord.length-1]]);else if(ps===0)ord.forEach(i=>path.push(pts[i]));else path.push(pts[ord[1]],pts[ord[Math.floor(ord.length/2)]],pts[ord[ord.length-1]]);
  path.push({x:322,y:110});const d="M"+path.map(p=>`${p.x.toFixed(0)} ${p.y.toFixed(0)}`).join(" L");sv.querySelector("#ppath").setAttribute("d",d);
  const old=sv.querySelector("#pball"),nb=old.cloneNode(false);nb.innerHTML=`<animateMotion dur="${[3.4,2.2,1.3][tp]}s" repeatCount="indefinite" path="${d}"/>`;old.replaceWith(nb)}
{const sty=document.createElement("style");sty.textContent=`
#mfc .tsubs2{display:flex;gap:8px;margin-bottom:12px}#mfc .tsubs2 button{display:flex;align-items:center;gap:8px;font:inherit;font-size:18px;padding:10px 22px;border-radius:14px;border:2px solid #ffffff22;background:#0003;color:#fff;cursor:pointer;transition:transform .15s}#mfc .tsubs2 button b{font-size:15px}#mfc .tsubs2 button.on{border-color:#ffd23f;background:#ffd23f;color:#1a1a1a;transform:translateY(-2px)}
#mfc .pbar{display:flex;align-items:center;gap:8px}#mfc .mseg{display:inline-flex;background:#0005;border-radius:12px;padding:3px;gap:3px}#mfc .mseg button{font:inherit;border:0;background:none;color:#fff;padding:7px 13px;border-radius:9px;cursor:pointer;font-size:16px;transition:background .2s,transform .15s}#mfc .mseg button.on{background:#ffd23f;color:#1a1a1a}#mfc .mseg button:active{transform:scale(.92)}
#mfc .mseg.wide{display:flex;flex:1}#mfc .mseg.wide button{flex:1;font-size:13px;padding:9px 4px}#mfc .dial:nth-child(4) .mseg button{font-size:20px;padding:5px 4px}
#mfc .ibtn{font:inherit;font-size:17px;border:0;background:#0004;color:#fff;border-radius:10px;width:38px;height:38px;cursor:pointer;flex:none}#mfc .ibtn:active{transform:scale(.9)}
#mfc .pwrap{position:relative}#mfc .mslot{transition:left .55s cubic-bezier(.3,1.25,.5,1),top .55s cubic-bezier(.3,1.25,.5,1)}#mfc .mslot.drag{transition:none!important}
#mfc .mslot:not([data-mslot=gk]){touch-action:none;cursor:grab}#mfc .mslot.drag{cursor:grabbing;z-index:5;transform:translate(-50%,-50%) scale(1.18);filter:drop-shadow(0 6px 6px #0008)}#mfc .mslot.hov canvas{box-shadow:0 0 0 4px #ffd23f!important}
#mfc .mpitch{transition:background .5s}#mfc .mpitch.atk{background:repeating-linear-gradient(90deg,#3d8a33 0 10%,#378030 10% 20%)}#mfc .mghost,#mfc .mgline{transition:opacity .4s}
#mfc .mpitch .mhalf{position:absolute;left:50%;top:0;bottom:0;border-left:2px solid #ffffff44}#mfc .mpitch .mcirc{position:absolute;left:50%;top:50%;width:70px;height:70px;border:2px solid #ffffff44;border-radius:50%;transform:translate(-50%,-50%)}
#mfc .mghost{position:absolute;width:14px;height:14px;border-radius:50%;background:#ffffff40;transform:translate(-50%,-50%)}#mfc .mgline{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#mfc .mgline line{stroke:#fff;stroke-width:1.5;stroke-dasharray:4 4;opacity:.7;vector-effect:non-scaling-stroke}
#mfc .hand{position:absolute;left:40%;top:38%;font-size:34px;pointer-events:none;animation:mghand 2.4s ease-in-out infinite;font-style:normal;filter:drop-shadow(0 3px 3px #0008);z-index:6}@keyframes mghand{0%{transform:translate(0,0);opacity:0}15%{opacity:1}55%{transform:translate(70px,-30px)}75%{transform:translate(70px,-30px);opacity:1}100%{transform:translate(70px,-30px);opacity:0}}
#mfc .bench{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#mfc .bch{position:relative;display:flex;align-items:center;gap:4px;background:#0004;border-radius:10px;padding:4px 10px 8px 4px;cursor:grab;touch-action:none;user-select:none}#mfc .bch .fb,#mfc .cand .fb{position:absolute;left:4px;bottom:3px;height:3px;border-radius:2px;max-width:calc(100% - 8px)}
.bghost{position:fixed;z-index:99;pointer-events:none;transform:translate(-50%,-50%) scale(1.15) rotate(-4deg);display:flex;align-items:center;gap:4px;background:#ffd23f;color:#1a1a1a;border-radius:10px;padding:4px 10px 4px 4px;box-shadow:0 8px 16px #0008}.bghost .fb{display:none}
#mfc .sheet{animation:mgsheet .25s ease-out}@keyframes mgsheet{from{transform:translateX(24px);opacity:0}}#mfc .shead{display:flex;gap:12px;align-items:center;margin-bottom:10px}#mfc .shead b{font-size:17px;cursor:pointer}#mfc .num.big{font-size:22px}#mfc .pchip{background:#fff2;border-radius:6px;padding:1px 7px;font-weight:700;font-size:12px}
#mfc .cands{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px}#mfc .cand{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;font:inherit;background:#0004;color:#fff;border:2px solid transparent;border-radius:12px;padding:8px 4px 10px;cursor:pointer;transition:transform .15s,border-color .15s;min-width:0}#mfc .cand:hover{transform:translateY(-3px);border-color:#ffd23f}#mfc .cand b{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}#mfc .cand .fitdot{position:absolute;top:6px;right:8px}#mfc .cand em{position:absolute;top:4px;left:6px;font-style:normal}#mfc .cand:disabled{opacity:.4}
#mfc .fitdot{width:10px;height:10px;border-radius:50%}#mfc .fitdot.f-g{background:#5fe08a}#mfc .fitdot.f-y{background:#ffd23f}#mfc .fitdot.f-r{background:#ff6b6b}
#mfc .fold{display:flex;align-items:center;gap:8px;width:100%;font:inherit;font-size:16px;background:#0004;color:#fff;border:0;border-radius:12px;padding:10px 14px;margin-top:12px;cursor:pointer}#mfc .fold .cnt{background:#ffd23f;color:#1a1a1a;border-radius:10px;padding:0 8px;font-size:13px;font-weight:700}
#mfc .pilist{animation:mgsheet .2s ease-out;margin-top:6px}
#mfc .rothead{display:flex;align-items:center;gap:10px;font-size:22px}#mfc .rotbars{display:flex;flex-direction:column;gap:6px;margin-top:10px}#mfc .rb{display:flex;align-items:center;gap:8px;transition:opacity .3s;cursor:pointer}#mfc .rb.rest{opacity:.55}#mfc .rb .rbar{position:relative;flex:1;height:10px;background:#0005;border-radius:5px}#mfc .rb .rbar i{display:block;height:100%;border-radius:5px;transition:width .4s}#mfc .rb .rbar u{position:absolute;top:-3px;bottom:-3px;width:2px;background:#fff}
#mfc .stylecards{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:12px}#mfc .scard{display:flex;flex-direction:column;align-items:center;gap:4px;font:inherit;background:#0004;color:#fff;border:2px solid transparent;border-radius:14px;padding:12px 6px;cursor:pointer;transition:transform .15s,border-color .2s}#mfc .scard i{font-style:normal;font-size:28px}#mfc .scard:hover{transform:translateY(-3px)}#mfc .scard.on{border-color:#ffd23f;background:#ffd23f22}
#mfc .tprev{width:100%;display:block}#mfc .tprev .pdot{transition:transform .55s cubic-bezier(.3,1.25,.5,1)}#mfc .tprev #pband{transition:x .5s,width .5s}#mfc .tprev #pline{transition:transform .5s}
#mfc .dial{display:flex;align-items:center;gap:12px;margin:10px 0}#mfc .dial>i{font-style:normal;font-size:24px;width:32px;text-align:center}
@media(max-width:640px){#mfc .prevp{position:sticky;top:58px;z-index:3;padding:6px;box-shadow:0 8px 16px #0006}#mfc .tsubs2 button{flex:1;justify-content:center}#mfc .cands{grid-template-columns:repeat(4,1fr)}#mfc .stylecards{grid-template-columns:repeat(4,1fr)}#mfc .scard b{font-size:11px}}`;document.head.appendChild(sty)}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#mfc [data-bm],#mfc [data-mtq],#mfc [data-m=piopen],#mfc [data-m=tmore]");if(!t||!APP.W||APP.W.mode!=="manager")return;e.stopPropagation();const d=t.dataset,W=APP.W,c=mgClub();
  if(d.bm==="loop"){if(MG_LOOP){clearInterval(MG_LOOP);MG_LOOP=null;mgPitchMode(APP.bmode||"def");return}let m=APP.bmode==="atk"?"def":"atk";MG_LOOP=setInterval(()=>{m=m==="atk"?"def":"atk";mgPitchMode(m)},1300);mgPitchMode(m);return}
  if(d.bm){if(MG_LOOP){clearInterval(MG_LOOP);MG_LOOP=null}mgPitchMode(d.bm);return}
  if(d.mtq){c.tac=Object.assign({},c.tac||{},{[d.mtq]:+d.v});wSave(W);t.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===t));mgPrev(c,0);return}
  if(d.m==="piopen"){APP.piOpen=!APP.piOpen;return mgrTac()}if(d.m==="tmore"){APP.tmore=!APP.tmore;return mgrTac()}},true);

{const st=document.createElement("style");st.textContent=`
#mfc [data-tip]{position:relative}
#mfc [data-tip]:hover::after{content:attr(data-tip);position:absolute;left:50%;bottom:calc(100% + 8px);transform:translateX(-50%);background:#111c;backdrop-filter:blur(4px);color:#fff;font-size:12px;font-weight:600;line-height:1;white-space:nowrap;padding:6px 9px;border-radius:7px;pointer-events:none;z-index:50;animation:mgtip .15s ease-out;font-style:normal}
#mfc [data-tip]:hover::before{content:"";position:absolute;left:50%;bottom:calc(100% + 3px);transform:translateX(-50%);border:5px solid transparent;border-top-color:#111c;border-bottom:0;pointer-events:none;z-index:50}
@keyframes mgtip{from{opacity:0;transform:translate(-50%,3px)}}
@media(hover:none){#mfc [data-tip]:hover::after,#mfc [data-tip]:hover::before{display:none}}`;document.head.appendChild(st)}

{const st=document.createElement("style");st.textContent=`
#mfc .mslot canvas,#mfc .mslot canvas.f-g,#mfc .mslot canvas.f-y,#mfc .mslot canvas.f-r,#mfc .mslot.on canvas,#mfc .mslot.hov canvas{border-radius:0!important;background:none!important;box-shadow:none!important}
#mfc .mslot .face{position:relative;display:block;width:48px;height:48px;transition:transform .2s}
#mfc .mslot .face canvas{position:relative;z-index:1;display:block}
#mfc .mslot .ring{position:absolute;left:50%;bottom:1px;width:40px;height:13px;transform:translateX(-50%);border-radius:50%;border:3px solid #5fe08a;background:#0004;transition:border-color .2s,box-shadow .2s}
#mfc .mslot .ring.r-y{border-color:#ffd23f}#mfc .mslot .ring.r-r{border-color:#ff6b6b}
#mfc .mslot.on .ring{border-color:#fff;box-shadow:0 0 10px 3px #fff9}#mfc .mslot.on .face{transform:scale(1.12)}
#mfc .mslot.hov .ring{border-color:#ffd23f;box-shadow:0 0 12px 4px #ffd23fcc}#mfc .mslot.hov .face{transform:scale(1.15)}
#mfc .mslot .face.pop{animation:mgpop .5s cubic-bezier(.3,1.6,.5,1)}@keyframes mgpop{0%{transform:scale(.3) translateY(-14px);opacity:0}100%{transform:none;opacity:1}}
.bghost{position:fixed;z-index:99;pointer-events:none;transform:translate(-50%,-115%) scale(1);background:none!important;box-shadow:none!important;padding:0!important;filter:drop-shadow(0 10px 8px #0009);animation:mglift .15s ease-out}
@keyframes mglift{from{transform:translate(-50%,-80%) scale(.7)}}
body.mgdrag [data-tip]::after,body.mgdrag [data-tip]::before{display:none!important}body.mgdrag,body.mgdrag *{user-select:none!important;-webkit-user-select:none!important}
#mfc .bch,#mfc .mslot{user-select:none;-webkit-user-select:none}`;document.head.appendChild(st)}

/* ===== v96: the touchline board — faces on a pitch, bench by fit ===== */
function mgPanel(open){let P=document.getElementById("mgpanel");if(!open){if(P)P.remove();CAR.paused=false;return}CAR.paused=true;if(!P){P=document.createElement("div");P.id="mgpanel";document.body.appendChild(P)}
  const M=CM,T=M.teams[0],q=M.mgrQ||(M.mgrQ=[]),tac=T.tac,on=M.ps.filter(p=>p.t===0&&!p.red&&!p.off),sel=on.find(p=>p.id===APP.mout)||null,left=T.subsLeft-q.length;
  const ab=pos=>pos==="gk"?"GK":(CPOS[pos]?CPOS[pos].ab:"?"),staC=s=>s>.6?"#5fe08a":s>.35?"#ffd23f":"#ff6b6b",nm=n=>typeof nmShort==="function"?nmShort(n):n;
  const own=b=>b.pos==="gk"?(b.st.han||60):Math.round(cPosOvr(b.st,b.pos)),at=(b,pos)=>pos==="gk"?(b.pos==="gk"?own(b):0):b.pos==="gk"?0:Math.round(cPosOvr(b.st,pos));
  const fit=(b,pos)=>{if((pos==="gk")!==(b.pos==="gk"))return"r";const d=at(b,pos)-own(b);return d>=-1?"g":d>=-6?"y":"r"};
  const pitch=on.map(p=>{const u=p.gk?.04:(p.bu??.5),v=p.gk?0:(p.bv??0),qd=q.some(x=>x.out===p.id);
    return`<button class="mgpl ${sel&&sel.id===p.id?"on":""} ${qd?"qd":""} ${p.gk?"gk":""}" ${p.gk?"disabled":`data-mgout="${p.id}"`} style="left:${5+u*90}%;top:${50+v*40}%"><span class="ring" style="--s:${Math.round(p.sta*100)};--c:${staC(p.sta)}"><canvas data-mgf="p${p.id}" width="40" height="40"></canvas></span><span class="pc">${appPosChip(p.gk?"gk":p.pos)}</span><small class="pn">${esc(nm(p.name))}</small>${qd?`<em>🔁</em>`:""}${p.inj?`<em class="inj">🩹</em>`:""}</button>`}).join("");
  const bench=(T.bench||[]).map((b,i)=>({b,i})).filter(x=>!x.b.used&&!on.includes(x.b));
  if(sel)bench.sort((x,y)=>{const o={g:0,y:1,r:2};return o[fit(x.b,sel.gk?"gk":sel.pos)]-o[fit(y.b,sel.gk?"gk":sel.pos)]||at(y.b,sel.gk?"gk":sel.pos)-at(x.b,sel.gk?"gk":sel.pos)});
  const bcards=bench.map(({b,i})=>{const pos=sel?(sel.gk?"gk":sel.pos):null,f=pos?fit(b,pos):null,qd=q.some(x=>x.b===b);
    return`<button class="mgb ${f?"f-"+f:""} ${qd?"qd":""}" data-mgin="${i}" ${!sel||left<=0||qd||b.pos==="gk"?"disabled":""}><canvas data-mgf="b${i}" width="44" height="44"></canvas>${appPosChip(b.pos)}<b>${esc(nm(b.name))}</b><span class="num">${pos?(at(b,pos)||"–"):own(b)}</span>${f?`<i class="fd"></i>`:""}</button>`}).join("");
  const qrow=q.map((x,k)=>{const o=M.ps.find(p=>p.id===x.out);return`<div class="mgq"><canvas data-mgf="p${x.out}" width="30" height="30"></canvas>${o?appPosChip(o.gk?"gk":o.pos):""}<span class="ar">➜</span><canvas data-mgf="q${k}" width="30" height="30"></canvas>${appPosChip(x.b.pos)}<button data-mgun="${k}">✕</button></div>`}).join("");
  P.innerHTML=`<div class="mgp2"><div class="mgh"><b>📋</b><span class="sl">${"🔁".repeat(Math.max(0,left))}<span class="dim">${"🔁".repeat(Math.max(0,T.subsLeft-Math.max(0,left)))}</span></span><button data-mg="close">▶</button></div>
   <div class="mgmain"><div class="mgpitch"><i class="mh"></i><i class="mc"></i>${pitch}</div>
    <div class="mgside">${sel?`<div class="mgsel"><canvas data-mgf="p${sel.id}" width="34" height="34"></canvas>${appPosChip(sel.gk?"gk":sel.pos)}<b>${esc(nm(sel.name))}</b><span class="sbar"><i style="width:${Math.round(sel.sta*100)}%;background:${staC(sel.sta)}"></i></span><span class="ar">⬇</span></div>`:`<div class="mghint">👆</div>`}
     <div class="mgbl ${sel?"":"dim0"}">${bcards}</div>${qrow?`<div class="mgql">${qrow}</div>`:""}</div></div>
   <div class="mgt">${MG_TAC.slice(0,4).map(([k,n,lo,hi,lab])=>`<div class="mtac"><span>${n}</span><div class="seg">${lab.map((t,j)=>`<button class="${(tac[k]??1)===lo+j?"on":""}" data-mgt="${k}" data-v="${lo+j}">${t}</button>`).join("")}</div></div>`).join("")}</div></div>`;
  const kit=typeof avKit==="function"?avKit(T.color,false):null,dpr=Math.min(2,devicePixelRatio||1);
  P.querySelectorAll("canvas[data-mgf]").forEach(cv=>{const k=cv.dataset.mgf,w=+cv.getAttribute("width");let look=null;if(k[0]==="p"){const p=M.ps.find(x=>x.id===+k.slice(1));look=p&&p.look}else if(k[0]==="b"){const b=T.bench[+k.slice(1)];look=b&&b.look}else{const x=q[+k.slice(1)];look=x&&x.b.look}
    cv.width=cv.height=w*dpr;cv.style.width=cv.style.height=w+"px";const g=cv.getContext("2d");g.scale(dpr,dpr);if(look&&typeof avPortrait==="function")avPortrait(g,w/2,w*.53,w*.92,look,kit)});
  P.onclick=e=>{const b=e.target.closest("button");if(!b)return;e.stopPropagation();const d=b.dataset;if(d.mg==="close"){APP.mout=null;return mgPanel(false)}
    if(d.mgout){const id=+d.mgout,ix=q.findIndex(x=>x.out===id);if(ix>=0){q.splice(ix,1);APP.mout=null}else APP.mout=id===APP.mout?null:id;return mgPanel(true)}
    if(d.mgin!=null&&APP.mout!=null){q.push({out:APP.mout,b:T.bench[+d.mgin]});APP.mout=null;return mgPanel(true)}
    if(d.mgun!=null){q.splice(+d.mgun,1);return mgPanel(true)}
    if(d.mgt){T.tac[d.mgt]=+d.v;if(typeof cTacFix==="function")T.tac=cTacFix(T.tac);return mgPanel(true)}}}
{const st=document.createElement("style");st.textContent=`
#mgpanel .pchip{display:inline-block;min-width:30px;text-align:center;padding:1px 6px;border-radius:6px;color:#0b1a12;font:600 12px/1.5 Oswald,sans-serif;letter-spacing:.03em}
#mgpanel .mgp2{width:min(960px,96vw);max-height:94vh;overflow:auto;background:#10261b;border:2px solid #ffffff22;border-radius:18px;padding:14px;box-shadow:0 20px 50px #000a;animation:mgsheet .2s ease-out}
#mgpanel .mgh{display:flex;align-items:center;gap:12px;margin-bottom:10px;font-size:18px}#mgpanel .mgh .sl{flex:1;font-size:15px;letter-spacing:1px}#mgpanel .mgh .dim{opacity:.25}#mgpanel .mgh button{font:inherit;font-size:18px;border:0;border-radius:10px;background:#ffd23f;color:#1a1a1a;padding:6px 16px;cursor:pointer}
#mgpanel .mgmain{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:12px}
#mgpanel .mgpitch{position:relative;height:300px;border-radius:12px;background:repeating-linear-gradient(90deg,#2f7a3a 0 10%,#2b7136 10% 20%);border:2px solid #ffffff44}
#mgpanel .mgpitch .mh{position:absolute;left:50%;top:0;bottom:0;border-left:2px solid #ffffff44}#mgpanel .mgpitch .mc{position:absolute;left:50%;top:50%;width:60px;height:60px;border:2px solid #ffffff44;border-radius:50%;transform:translate(-50%,-50%)}
#mgpanel .mgpl{position:absolute;transform:translate(-50%,-50%);background:none;border:0;padding:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;color:#fff;font:inherit;transition:transform .15s}
#mgpanel .mgpl .ring{display:block;width:48px;height:48px;border-radius:50%;padding:4px;background:conic-gradient(var(--c) calc(var(--s)*1%),#0006 0)}#mgpanel .mgpl canvas{display:block;border-radius:50%;background:#173a28}
#mgpanel .mgpl.on{transform:translate(-50%,-50%) scale(1.18)}#mgpanel .mgpl.on .ring{box-shadow:0 0 0 3px #fff,0 0 16px 4px #ffffffaa}#mgpanel .mgpl.qd{opacity:.5}#mgpanel .mgpl.gk{cursor:default}
#mgpanel .mgpl em{position:absolute;top:-6px;right:-8px;font-style:normal;font-size:16px}#mgpanel .mgpl em.inj{right:auto;left:-8px}#mgpanel .mgpl .pc{transform:scale(.9)}#mgpanel .mgpl .pn{font-size:10px;text-shadow:0 1px 2px #000;white-space:nowrap;max-width:70px;overflow:hidden;text-overflow:ellipsis}
#mgpanel .mgside{display:flex;flex-direction:column;gap:8px;min-width:0}
#mgpanel .mgsel{display:flex;align-items:center;gap:8px;background:#ffffff14;border-radius:12px;padding:6px 10px;animation:mgsheet .2s ease-out}#mgpanel .mgsel b{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#mgpanel .mgsel canvas{border-radius:8px}#mgpanel .mgsel .sbar{width:50px;height:7px;border-radius:4px;background:#0006;overflow:hidden}#mgpanel .mgsel .sbar i{display:block;height:100%}#mgpanel .ar{font-size:16px;opacity:.8}
#mgpanel .mghint{font-size:30px;text-align:center;padding:4px;animation:mghint 1.2s ease-in-out infinite}@keyframes mghint{50%{transform:translateX(-10px)}}
#mgpanel .mgbl{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:7px}#mgpanel .mgbl.dim0 .mgb{opacity:.55}
#mgpanel .mgb{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;font:inherit;color:#fff;background:#0004;border:2px solid transparent;border-radius:12px;padding:7px 4px;cursor:pointer;transition:transform .15s,border-color .15s}#mgpanel .mgb:not(:disabled):hover{transform:translateY(-3px);border-color:#ffd23f}
#mgpanel .mgb b{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}#mgpanel .mgb .num{font-size:17px}#mgpanel .mgb canvas{border-radius:8px}
#mgpanel .mgb .fd{position:absolute;top:6px;right:7px;width:11px;height:11px;border-radius:50%}#mgpanel .mgb.f-g .fd{background:#5fe08a}#mgpanel .mgb.f-y .fd{background:#ffd23f}#mgpanel .mgb.f-r .fd{background:#ff6b6b}
#mgpanel .mgb.f-g{border-color:#5fe08a66}#mgpanel .mgb.f-r{opacity:.55}#mgpanel .mgb.qd{opacity:.35}#mgpanel .mgb:disabled{cursor:default}
#mgpanel .mgql{display:flex;flex-direction:column;gap:5px}#mgpanel .mgq{display:flex;align-items:center;gap:6px;background:#ffd23f22;border:1px solid #ffd23f66;border-radius:10px;padding:4px 8px;animation:mgsheet .2s ease-out}#mgpanel .mgq canvas{border-radius:6px}#mgpanel .mgq button{margin-left:auto;font:inherit;border:0;background:#0005;color:#fff;border-radius:8px;width:28px;height:28px;cursor:pointer}
#mgpanel .mgt{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:4px 14px;margin-top:10px;border-top:1px solid #ffffff1a;padding-top:8px}
@media(max-width:700px){#mgpanel .mgmain{grid-template-columns:1fr}#mgpanel .mgpitch{height:210px}#mgpanel .mgpl .ring{width:40px;height:40px;padding:3px}#mgpanel .mgpl canvas{width:34px!important;height:34px!important}#mgpanel .mgbl{grid-template-columns:repeat(3,1fr)}}`;document.head.appendChild(st)}

/* ===== v98: touchline panel — live stats, player instructions, shouts ===== */
const MG_SHOUTS=[
  ["praise","👏","잘하고 있어",{conf:.3}],
  ["demand","🔥","더 몰아붙여",{tac:{press:1,tempo:1},will:1}],
  ["calm","🧊","침착하게",{tac:{tempo:-1,shoot:-1},conf:.15}],
  ["fire","😤","정신 차려",{conf:-.15,will:1,tac:{press:1}}],
  ["attack","⚔️","공격 앞으로",{tac:{runs:1,shoot:1,line:1}}],
  ["hold","🛡️","지켜",{tac:{press:-1,line:-1,shoot:-1,runs:-1}}]];
const MG_SHOUT_T=CFD.DUR/6;/* about 15 minutes of match time */
function mgShoutOff(M){const S=M.shout;if(!S)return;const T=M.teams[0];for(const k in S.prevTac)T.tac[k]=S.prevTac[k];if(typeof cTacFix==="function")T.tac=cTacFix(T.tac);for(const p of M.ps)if(p.t===0&&S.prevP[p.id]){p.conf=S.prevP[p.id].conf;p.will=S.prevP[p.id].will}M.shout=null}
function mgShout(M,key){mgShoutOff(M);const def=MG_SHOUTS.find(s=>s[0]===key);if(!def)return;const e=def[3],T=M.teams[0],prevTac={},prevP={};
  if(e.tac)for(const k in e.tac){prevTac[k]=T.tac[k];const lo=CTAC_5[k]?-1:0,hi=CTAC_KEYS[k]?CTAC_KEYS[k][1].length-1+lo:2;T.tac[k]=clamp((T.tac[k]??(CTAC_5[k]?1:1))+e.tac[k],lo,hi)}
  if(typeof cTacFix==="function")T.tac=cTacFix(T.tac);
  for(const p of M.ps)if(p.t===0&&!p.red){prevP[p.id]={conf:p.conf||0,will:p.will??1};if(e.conf)p.conf=clamp((p.conf||0)+e.conf,-1,1);if(e.will)p.will=Math.max(p.will??1,e.will)}
  M.shout={k:key,until:M.clock+MG_SHOUT_T,prevTac,prevP}}
/* possession and shout timers ride on the frame */
{const _u=update;update=function(dt,now){_u(dt,now);const M=CM;if(!CAR.match||!M||!M.teams)return;M.uiPoss=M.uiPoss||[0,0];const dc=M.clock-(M.uiLC??M.clock);M.uiLC=M.clock;if(M.phase==="play"&&dc>0&&dc<1&&M.possTeam!=null)M.uiPoss[M.possTeam]+=dc;if(M.shout&&M.clock>M.shout.until)mgShoutOff(M)}}
function mgLive(M){let L=[];try{L=cmMatchStats(M)}catch(e){}const S=[0,1].map(t=>{const a=L.filter(x=>x.t===t),sum=k=>a.reduce((s,x)=>s+(x.s[k]||0),0);return{sh:sum("shot"),on:sum("onT"),xg:sum("xg"),pass:sum("pass"),ok:sum("passOk"),tk:sum("tkOk"),it:sum("int"),sv:sum("save"),kp:sum("key")}});const P=M.uiPoss||[1,1],pt=P[0]+P[1]||1;S[0].poss=P[0]/pt;S[1].poss=P[1]/pt;return{L,S}}
function mgPanel(open){let P=document.getElementById("mgpanel");if(!open){if(P)P.remove();CAR.paused=false;return}CAR.paused=true;if(!P){P=document.createElement("div");P.id="mgpanel";document.body.appendChild(P)}
  const M=CM,T=M.teams[0],O=M.teams[1],q=M.mgrQ||(M.mgrQ=[]),on=M.ps.filter(p=>p.t===0&&!p.red&&!p.off),tab=APP.mgTab||"sub",sel=on.find(p=>p.id===APP.mout)||null,left=T.subsLeft-q.length,live=mgLive(M),rt={};for(const x of live.L)rt[x.id]=x;
  const staC=s=>s>.6?"#5fe08a":s>.35?"#ffd23f":"#ff6b6b",rC=r=>r>=7.5?"#3fd16a":r>=6.5?"#b5e05a":r>=5.5?"#ffcf3d":"#ff5a6e",nm=n=>typeof nmShort==="function"?nmShort(n):n;
  const own=b=>b.pos==="gk"?(b.st.han||60):Math.round(cPosOvr(b.st,b.pos)),at=(b,pos)=>pos==="gk"?(b.pos==="gk"?own(b):0):b.pos==="gk"?0:Math.round(cPosOvr(b.st,pos)),fit=(b,pos)=>{if((pos==="gk")!==(b.pos==="gk"))return"r";const d=at(b,pos)-own(b);return d>=-1?"g":d>=-6?"y":"r"};
  const pickable=p=>!p.gk||tab==="pi"&&false;
  const pitch=on.map(p=>{const u=p.gk?.04:(p.bu??.5),v=p.gk?0:(p.bv??0),qd=q.some(x=>x.out===p.id),r=rt[p.id],piN=p.pi?Object.values(p.pi).filter(x=>x).length:0,can=tab==="sub"||(tab==="pi"&&!p.gk);
    return`<button class="mgpl ${sel&&sel.id===p.id&&can?"on":""} ${qd?"qd":""} ${can?"":"gk"}" ${can?`data-mgout="${p.id}"`:"disabled"} style="left:${5+u*90}%;top:${50+v*40}%"><span class="ring" style="--s:${Math.round(p.sta*100)};--c:${staC(p.sta)}"><canvas data-mgf="p${p.id}" width="40" height="40"></canvas></span>${r?`<i class="rtb" style="background:${rC(r.r)}">${r.r.toFixed(1)}</i>`:""}<span class="pc">${appPosChip(p.gk?"gk":p.pos)}</span><small class="pn">${esc(nm(p.name))}</small>${qd?`<em>🔁</em>`:""}${p.inj?`<em class="inj">🩹</em>`:""}${piN&&tab==="pi"?`<em class="pib">👤${piN}</em>`:""}${r&&r.s.goal?`<em class="gl">${"⚽".repeat(Math.min(3,r.s.goal))}</em>`:""}</button>`}).join("");
  let side="";
  if(tab==="sub"){const bench=(T.bench||[]).map((b,i)=>({b,i}));const pos=sel?(sel.gk?"gk":sel.pos):null;if(sel)bench.sort((x,y)=>{const o={g:0,y:1,r:2};return o[fit(x.b,pos)]-o[fit(y.b,pos)]||at(y.b,pos)-at(x.b,pos)});
    const bcards=bench.map(({b,i})=>{const f=pos?fit(b,pos):null,qd=q.some(x=>x.b===b);return`<button class="mgb ${f?"f-"+f:""} ${qd?"qd":""}" data-mgin="${i}" ${!sel||left<=0||qd||(pos==="gk")!==(b.pos==="gk")?"disabled":""}><canvas data-mgf="b${i}" width="44" height="44"></canvas>${appPosChip(b.pos)}<b>${esc(nm(b.name))}</b><span class="num">${pos?(at(b,pos)||"–"):own(b)}</span>${f?`<i class="fd"></i>`:""}</button>`}).join("");
    const qrow=q.map((x,k)=>{const o=M.ps.find(p=>p.id===x.out);return`<div class="mgq"><canvas data-mgf="p${x.out}" width="30" height="30"></canvas>${o?appPosChip(o.gk?"gk":o.pos):""}<span class="ar">➜</span><canvas data-mgf="q${k}" width="30" height="30"></canvas>${appPosChip(x.b.pos)}<button data-mgun="${k}">✕</button></div>`}).join("");
    side=`${sel?`<div class="mgsel"><canvas data-mgf="p${sel.id}" width="34" height="34"></canvas>${appPosChip(sel.gk?"gk":sel.pos)}<b>${esc(nm(sel.name))}</b><span class="sbar"><i style="width:${Math.round(sel.sta*100)}%;background:${staC(sel.sta)}"></i></span><span class="ar">⬇</span></div>`:`<div class="mghint">👆</div>`}<div class="mgbl ${sel?"":"dim0"}">${bcards}</div>${qrow?`<div class="mgql">${qrow}</div>`:""}`}
  else if(tab==="pi"){if(sel){sel.pi=sel.pi||{};side=`<div class="mgsel"><canvas data-mgf="p${sel.id}" width="34" height="34"></canvas>${appPosChip(sel.pos)}<b>${esc(nm(sel.name))}</b><button class="mgx" data-mgpiclr="1" data-tip="초기화">↺</button></div><div class="mgpis">${Object.entries(CPI_KEYS).map(([k,[n,opts]])=>{const v=sel.pi[k]||0;return`<div class="mtac2"><span class="${v?"chg":""}">${n}</span><div class="seg">${opts.map((t,j)=>`<button class="${v===j?"on":""}" data-mgpi="${k}" data-v="${j}">${j===0?"·":t}</button>`).join("")}</div></div>`}).join("")}</div>`}else side=`<div class="mghint">👆</div>`}
  else if(tab==="stat"){const S=live.S,bar=(lab,a,b,fmt,ico)=>{const tot=(a+b)||1,pa=Math.round(a/tot*100);return`<div class="stb"><span class="v">${fmt(a)}</span><div class="sbx"><div class="lab">${ico} ${lab}</div><div class="two"><i style="width:${pa}%;background:${T.color}"></i><i style="width:${100-pa}%;background:${O.color}"></i></div></div><span class="v">${fmt(b)}</span></div>`},n=x=>Math.round(x),f2=x=>x.toFixed(2),pc=x=>Math.round(x*100)+"%";
    const mine=live.L.filter(x=>x.t===0).sort((a,b)=>b.r-a.r);
    side=`<div class="sthead"><span style="color:${T.color}">■</span> <b>${esc(T.name)}</b><span class="sc num">${M.score[0]} : ${M.score[1]}</span><b>${esc(O.name)}</b> <span style="color:${O.color}">■</span></div>
     ${bar("점유",S[0].poss,S[1].poss,pc,"⏱️")}${bar("슈팅",S[0].sh,S[1].sh,n,"🔫")}${bar("유효슛",S[0].on,S[1].on,n,"🎯")}${bar("xG",S[0].xg,S[1].xg,f2,"✨")}${bar("기회 창출",S[0].kp,S[1].kp,n,"🗝️")}${bar("패스 성공",S[0].ok,S[1].ok,n,"🎯")}${bar("태클",S[0].tk,S[1].tk,n,"🛡️")}${bar("가로채기",S[0].it,S[1].it,n,"✋")}${bar("선방",S[0].sv,S[1].sv,n,"🧤")}
     <div class="strt">${mine.map(x=>`<div class="strow"><canvas data-mgf="p${x.id}" width="26" height="26"></canvas>${appPosChip(x.pos)}<span class="nm">${esc(nm(x.name))}</span><span class="ev">${"⚽".repeat(x.s.goal||0)}${"🅰️".repeat(x.s.ast||0)}</span><i class="rtb" style="background:${rC(x.r)}">${x.r.toFixed(1)}</i></div>`).join("")}</div>`}
  else if(tab==="shout"){const S=M.shout,remain=S?Math.max(0,S.until-M.clock)/MG_SHOUT_T:0;side=`<div class="shgrid">${MG_SHOUTS.map(([k,ico,t])=>`<button class="shb ${S&&S.k===k?"on":""}" data-mgsh="${k}"><i>${ico}</i><b>${t}</b>${S&&S.k===k?`<span class="shbar"><u style="width:${Math.round(remain*100)}%"></u></span>`:""}</button>`).join("")}</div>`}
  else if(tab==="team"){const tac=T.tac;side=`<div class="mgtd">${MG_BASIC.map(([k,ico,lab])=>{const cur=tac[k]??(CTAC_5[k]?1:0);return`<div class="dial"><i data-tip="${MG_TIP[k]}">${ico}</i><div class="mseg wide">${lab.map((t,j)=>`<button class="${cur===mgTacVal(k,j)?"on":""}" data-mgt="${k}" data-v="${mgTacVal(k,j)}">${t}</button>`).join("")}</div></div>`}).join("")}</div>`}
  const tabs=[["sub","🔁","교체"],["stat","📊","기록"],["pi","👤","개인 지시"],["shout","📢","외침"],["team","🎛️","팀 지시"]];
  P.innerHTML=`<div class="mgp2"><div class="mgh"><div class="mgtabs">${tabs.map(([k,i,t])=>`<button class="${tab===k?"on":""}" data-mgtab="${k}" data-tip="${t}"><i>${i}</i><span>${t}</span></button>`).join("")}</div><span class="sl">${"🔁".repeat(Math.max(0,left))}</span><button data-mg="close">▶</button></div>
   <div class="mgmain"><div class="mgpitch"><i class="mh"></i><i class="mc"></i>${pitch}</div><div class="mgside">${side}</div></div></div>`;
  const kit=typeof avKit==="function"?avKit(T.color,false):null,dpr=Math.min(2,devicePixelRatio||1);
  P.querySelectorAll("canvas[data-mgf]").forEach(cv=>{const k=cv.dataset.mgf,w=+cv.getAttribute("width");let look=null;if(k[0]==="p"){const p=M.ps.find(x=>x.id===+k.slice(1));look=p&&p.look}else if(k[0]==="b"){const b=T.bench[+k.slice(1)];look=b&&b.look}else{const x=q[+k.slice(1)];look=x&&x.b.look}
    cv.width=cv.height=w*dpr;cv.style.width=cv.style.height=w+"px";const g=cv.getContext("2d");g.scale(dpr,dpr);if(look&&typeof avPortrait==="function")avPortrait(g,w/2,w*.53,w*.92,look,kit)});
  P.onclick=e=>{const b=e.target.closest("button");if(!b)return;e.stopPropagation();const d=b.dataset;if(d.mg==="close"){APP.mout=null;return mgPanel(false)}
    if(d.mgtab){APP.mgTab=d.mgtab;if(d.mgtab!=="sub"&&d.mgtab!=="pi")APP.mout=null;return mgPanel(true)}
    if(d.mgout){const id=+d.mgout;if(tab==="sub"){const ix=q.findIndex(x=>x.out===id);if(ix>=0){q.splice(ix,1);APP.mout=null;return mgPanel(true)}}APP.mout=id===APP.mout?null:id;return mgPanel(true)}
    if(d.mgin!=null&&APP.mout!=null){q.push({out:APP.mout,b:T.bench[+d.mgin]});APP.mout=null;return mgPanel(true)}
    if(d.mgun!=null){q.splice(+d.mgun,1);return mgPanel(true)}
    if(d.mgpi&&sel){sel.pi=sel.pi||{};sel.pi[d.mgpi]=+d.v;return mgPanel(true)}if(d.mgpiclr&&sel){sel.pi={};return mgPanel(true)}
    if(d.mgsh){if(M.shout&&M.shout.k===d.mgsh)mgShoutOff(M);else mgShout(M,d.mgsh);return mgPanel(true)}
    if(d.mgt){T.tac[d.mgt]=+d.v;if(M.shout&&d.mgt in M.shout.prevTac)delete M.shout.prevTac[d.mgt];if(typeof cTacFix==="function")T.tac=cTacFix(T.tac);return mgPanel(true)}}}
{const st=document.createElement("style");st.textContent=`
#mgpanel .mgtabs{display:flex;gap:4px;flex:none}#mgpanel .mgtabs button{display:flex;align-items:center;gap:5px;font:inherit;font-size:13px;border:0;border-radius:10px;padding:7px 11px;background:#0005;color:#fff;cursor:pointer;transition:background .2s}#mgpanel .mgtabs button i{font-style:normal;font-size:17px}#mgpanel .mgtabs button.on{background:#ffd23f;color:#1a1a1a}
#mgpanel .mgh .sl{text-align:right;font-size:13px}
#mgpanel .rtb{position:absolute;top:-4px;left:-12px;font-style:normal;font:700 11px/1 Oswald,sans-serif;color:#10261b;padding:3px 4px;border-radius:5px;z-index:2}
#mgpanel .mgpl em.gl{top:auto;bottom:30px;right:-14px;font-size:11px}#mgpanel .mgpl em.pib{top:-6px;right:-14px;font-size:11px;background:#ffd23f;color:#1a1a1a;border-radius:8px;padding:1px 4px}
#mgpanel .mgx{margin-left:auto;font:inherit;border:0;background:#0005;color:#fff;border-radius:8px;width:30px;height:30px;cursor:pointer}
#mgpanel .mgpis{max-height:250px;overflow:auto;padding-right:4px}#mgpanel .mtac2{display:grid;grid-template-columns:92px 1fr;gap:6px;align-items:center;margin:5px 0;font-size:12px}#mgpanel .mtac2 .chg{color:#ffd23f}
#mgpanel .sthead{display:flex;align-items:center;gap:6px;justify-content:center;font-size:13px}#mgpanel .sthead .sc{font-size:22px;margin:0 8px}
#mgpanel .stb{display:grid;grid-template-columns:42px 1fr 42px;gap:6px;align-items:center;margin:4px 0}#mgpanel .stb .v{text-align:center;font:600 14px Oswald,sans-serif}#mgpanel .stb .lab{text-align:center;font-size:11px;opacity:.8}
#mgpanel .two{box-shadow:0 0 0 1px #ffffff33;display:flex;height:8px;border-radius:4px;overflow:hidden;background:#0005;gap:2px}#mgpanel .two i{display:block;height:100%;transition:width .5s;animation:sbgrow2 .5s ease-out}@keyframes sbgrow2{from{width:50%}}
#mgpanel .strt{display:flex;flex-direction:column;gap:3px;margin-top:8px;max-height:170px;overflow:auto}#mgpanel .strow{display:flex;align-items:center;gap:6px;font-size:12px}#mgpanel .strow .nm{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#mgpanel .strow .rtb{position:static}#mgpanel .strow canvas{border-radius:6px}
#mgpanel .shgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}#mgpanel .shb{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;font:inherit;color:#fff;background:#0004;border:2px solid transparent;border-radius:14px;padding:12px 6px;cursor:pointer;transition:transform .15s,border-color .2s}#mgpanel .shb i{font-style:normal;font-size:30px}#mgpanel .shb b{font-size:13px}#mgpanel .shb:hover{transform:translateY(-3px)}
#mgpanel .shb.on{border-color:#ffd23f;background:#ffd23f22;animation:shpulse 1s ease-in-out infinite}@keyframes shpulse{50%{box-shadow:0 0 14px 2px #ffd23f88}}#mgpanel .shbar{width:80%;height:5px;border-radius:3px;background:#0006;overflow:hidden}#mgpanel .shbar u{display:block;height:100%;background:#ffd23f}
#mgpanel .mgtd .dial{display:flex;align-items:center;gap:10px;margin:8px 0}#mgpanel .mgtd .dial>i{font-style:normal;font-size:22px;width:30px;text-align:center}
#mgpanel .mseg{display:inline-flex;background:#0005;border-radius:12px;padding:3px;gap:3px}#mgpanel .mseg.wide{display:flex;flex:1}#mgpanel .mseg button{flex:1;font:inherit;font-size:12px;border:0;background:none;color:#fff;padding:8px 3px;border-radius:9px;cursor:pointer}#mgpanel .mseg button.on{background:#ffd23f;color:#1a1a1a}
#mgpanel [data-tip]{position:relative}#mgpanel [data-tip]:hover::after{content:attr(data-tip);position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%);background:#111d;color:#fff;font-size:12px;white-space:nowrap;padding:5px 8px;border-radius:7px;pointer-events:none;z-index:50}
@media(hover:none){#mgpanel [data-tip]:hover::after{display:none}}
@media(max-width:700px){#mgpanel .mgtabs button span{display:none}#mgpanel .mgtabs button{padding:7px 8px}#mgpanel .mgh .sl{display:none}#mgpanel .mgh{gap:6px}#mgpanel .mgh>button{flex:none;margin-left:auto}#mgpanel .mgp2{padding:10px}}
@media(min-width:701px){#mgpanel .mgtabs button span{display:inline}}`;document.head.appendChild(st)}
/* a shout and possession reset with each new match */
{const _np=typeof mgrPlay==="function"?mgrPlay:null;if(_np)mgrPlay=function(){APP.mgTab="sub";APP.mout=null;return _np.apply(this,arguments)}}

/* ===== v99: squad as cards, grouped by line, sortable ===== */
function mgrSquad(){APP.tab="squad";const W=APP.W,c=mgClub(),L=sPickXI(W,c.id),xi=new Set([L.gk,...L.slots].filter(Boolean).map(p=>p.id)),bn=new Set(L.bench.map(p=>p.id)),ord={gk:0,df:1,cm:2,wg:3,am:4,fw:5},win=mgWin(W),srt=APP.sqSort||"pos";
  const key={pos:(a,b)=>ord[a.pos]-ord[b.pos]||wOvr(b)-wOvr(a),ovr:(a,b)=>wOvr(b)-wOvr(a),age:(a,b)=>a.age-b.age,fit:(a,b)=>a.fit-b.fit,val:(a,b)=>sValue(b)-sValue(a),rt:(a,b)=>(b.s.apps?b.s.rsum/b.s.apps:0)-(a.s.apps?a.s.rsum/a.s.apps:0)}[srt];
  const ps=c.squad.map(id=>W.players[id]).filter(Boolean).sort(key);
  const grp=srt==="pos"?[["🧤",["gk"]],["🛡️",["df"]],["⚙️",["cm","am"]],["⚡",["wg","fw"]]].map(([i,k])=>[i,ps.filter(p=>k.includes(p.pos))]):[["",ps]];
  const card=p=>{const pot=clamp(Math.round((p.pot-wOvr(p))/4),0,5),o=wOvr(p),st=p.inj>0?["inj","🩹"+p.inj]:xi.has(p.id)?["xi",""]:bn.has(p.id)?["bn",""]:["out",""],rt=p.s.apps?(p.s.rsum/p.s.apps).toFixed(1):"–";
    return`<div class="sqc st-${st[0]}" data-pp="${p.id}"><div class="sqtop"><canvas data-mpv="${p.id}" width="46" height="46"></canvas><div class="sqn"><b>${appFlag(p.nat)} ${esc(p.name)}</b><span>${appPosChip(p.pos)} <i class="age">${p.age}</i> ${p.arch&&W_ARCH[p.arch]?`<i data-tip="${W_ARCH[p.arch].n}" style="font-style:normal">${W_ARCH[p.arch].i}</i>`:""}${p.quirk&&W_QUIRK[p.quirk]?`<i data-tip="${W_QUIRK[p.quirk].n}" style="font-style:normal">${W_QUIRK[p.quirk].i}</i>`:""} ${appMood(p)} ${st[1]}</span></div><span class="sqo num" style="color:${appStatCol(o)}">${o}</span></div>
     <div class="sqmid"><span class="pot">${"★".repeat(pot)}<span class="dim">${"★".repeat(5-pot)}</span></span><span class="sqrt" data-tip="평점">⭐${rt}</span><span class="sqga" data-tip="골·도움">⚽${p.s.goals} 🅰️${p.s.ast}</span></div>
     <div class="sqbar" data-tip="체력"><i style="width:${Math.round(p.fit*100)}%;background:${mgFitCol(p.fit)}"></i></div>
     <div class="sqbot"><span data-tip="연봉">💵${sMoney(p.contract&&p.contract.wage||cbSal(p))}</span><span data-tip="몸값">🏷️${sMoney(sValue(p))}</span>${win?`<button class="btn sm" data-msell="${p.id}">💸</button>`:""}</div></div>`};
  const sorts=[["pos","🧩","포지션"],["ovr","💪","능력"],["rt","⭐","평점"],["age","🎂","나이"],["fit","🔋","체력"],["val","🏷️","몸값"]];
  appRoot.innerHTML=mgrTop()+`<div class="page"><div class="sqsorts">${sorts.map(([k,i,t])=>`<button class="${srt===k?"on":""}" data-sqs="${k}" data-tip="${t}">${i}<span>${t}</span></button>`).join("")}<span class="sqleg"><i class="d xi"></i>선발 <i class="d bn"></i>벤치</span></div>
   ${grp.filter(g=>g[1].length).map(([i,arr])=>`${i?`<div class="sqh">${i}<span>${arr.length}</span></div>`:""}<div class="sqgrid">${arr.map(card).join("")}</div>`).join("")}</div>`;mgPaint()}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#mfc [data-sqs]");if(!t)return;e.stopPropagation();APP.sqSort=t.dataset.sqs;mgrSquad()},true);
{const st=document.createElement("style");st.textContent=`
#mfc .sqsorts{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px}#mfc .sqsorts button{display:flex;gap:5px;align-items:center;font:inherit;font-size:13px;border:0;border-radius:20px;padding:7px 12px;background:#0004;color:#fff;cursor:pointer}#mfc .sqsorts button.on{background:#ffd23f;color:#1a1a1a}
#mfc .sqleg{margin-left:auto;font-size:12px;opacity:.75;display:flex;gap:6px;align-items:center}#mfc .sqleg .d{display:inline-block;width:9px;height:9px;border-radius:50%}#mfc .d.xi{background:#5fe08a}#mfc .d.bn{background:#ffd23f}
#mfc .sqh{display:flex;align-items:center;gap:8px;font-size:20px;margin:14px 2px 6px}#mfc .sqh span{font-size:12px;opacity:.6}
#mfc .sqgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}
#mfc .sqc{background:#ffffff0d;border:1px solid #ffffff14;border-left:4px solid #ffffff22;border-radius:12px;padding:8px 10px;cursor:pointer;transition:transform .15s,background .15s;min-width:0}#mfc .sqc:hover{transform:translateY(-2px);background:#ffffff16}
#mfc .sqc.st-xi{border-left-color:#5fe08a}#mfc .sqc.st-bn{border-left-color:#ffd23f}#mfc .sqc.st-inj{border-left-color:#ff6b6b;opacity:.8}#mfc .sqc.st-out{opacity:.75}
#mfc .sqtop{display:flex;align-items:center;gap:8px}#mfc .sqtop canvas{border-radius:8px;flex:none}#mfc .sqn{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}#mfc .sqn b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}#mfc .sqn span{display:flex;align-items:center;gap:6px;font-size:12px}#mfc .sqn .age{font-style:normal;opacity:.7}#mfc .sqn b>*{display:inline-block!important;vertical-align:-2px;margin:0 3px 0 0}
#mfc .sqo{font-size:26px;flex:none}
#mfc .sqmid{display:flex;align-items:center;gap:10px;font-size:12px;margin:6px 0 4px}#mfc .sqmid .pot{color:#ffd23f;letter-spacing:-1px}#mfc .sqmid .sqga{margin-left:auto}
#mfc .sqbar{height:5px;border-radius:3px;background:#0005;overflow:hidden}#mfc .sqbar i{display:block;height:100%}
#mfc .sqbot{display:flex;gap:10px;align-items:center;font-size:12px;margin-top:6px;opacity:.85}#mfc .sqbot>span[data-tip]{white-space:nowrap}#mfc .sqbot .btn.sm{margin-left:auto;padding:2px 10px}
@media(max-width:640px){#mfc .sqsorts button span{display:none}#mfc .sqgrid{grid-template-columns:1fr}}`;document.head.appendChild(st)}

/* ===== v99: market — scouting all season, shortlist, window clock ===== */
function mgMarketCand(W,c,fp,win){const cand=[];for(const p of Object.values(W.players)){if(!p.club||p.club===c.id||(fp!=="all"&&p.pos!==fp))continue;if(W.me.pid===p.id)continue;const conf=sScoutConf(W,c,p);if(conf<.12)continue;const per=sPerceived(W,c,p);if(per<c.lv-10)continue;const from=W.clubs[p.club],fee=cbAsk(W,from,p,sExpectRole(W,p)===2),cost=fee+cbSal(p,c,W)*.5,bud=Math.max(1,c.budget||0);if(cost>bud*2.5)continue;cand.push({p,per,ok:cost<=bud,sure:per-(1-Math.min(1,conf))*8-(1-sAdaptStart(p,c))*3})}cand.sort((a,b)=>(b.ok-a.ok)||b.sure-a.sure);return cand.slice(0,40)}
function mgrMarket(){APP.tab="market";const W=APP.W,c=mgClub(),win=mgWin(W),fp=APP.mpos||"all",view=APP.mview||"find";W.me.short=W.me.short||[];const sq=W.me.scoutQ||[];
  const weeks=18,track=Array.from({length:weeks},(_,i)=>{const w=i+1,open=w<=2||w===10||w===11;return`<i class="${open?"op":""} ${w===sRd(W)?"now":""}" data-tip="${w}주"></i>`}).join("");
  const nextOpen=sRd(W)<10?10-sRd(W):weeks+1-sRd(W);
  let list=view==="short"?W.me.short.map(id=>W.players[id]).filter(p=>p&&p.club&&p.club!==c.id).map(p=>({p,per:sPerceived(W,c,p)})):mgMarketCand(W,c,fp,win);
  const card=({p,per})=>{const from=W.clubs[p.club],fee=cbAsk(W,from,p,sExpectRole(W,p)===2),wage=cbSal(p,c,W),can=fee+wage*.5<=(c.budget||0),known=W.known&&W.known[p.id],inQ=sq.includes(p.id),fav=W.me.short.includes(p.id),r=pfRange(W,p,"ovr",wOvr(p)),mid=(r[0]+r[1])/2;
    return`<div class="mkc ${can?"":"poor"}" data-pp="${p.id}"><div class="sqtop"><canvas data-mpv="${p.id}" width="46" height="46"></canvas><div class="sqn"><b>${appFlag(p.nat)} ${esc(p.name)}</b><span>${appPosChip(p.pos)} <i class="age">${p.age}</i> <span class="from">${appBadge(from,14)} ${esc(from.short)}</span></span></div><span class="sqo num" style="color:${appStatCol(mid)}">${known?wOvr(p):pfRangeTxt(r)}</span></div>
     <div class="sqbot"><span data-tip="이적료">🏷️${sMoney(fee)}</span><span data-tip="연봉">💵${sMoney(wage)}</span><span class="acts"><button class="ib ${fav?"on":""}" data-mfav="${p.id}" data-tip="관심">⭐</button>${known?`<span class="kn" data-tip="스카우트 완료">✔</span>`:`<button class="ib ${inQ?"on":""}" data-mscout="${p.id}" data-tip="스카우트" ${!inQ&&sq.length>=3?"disabled":""}>🔍</button>`}${win&&can?`<button class="ib main" data-mbuy="${p.id}" data-tip="영입 제안">💬</button>`:""}</span></div></div>`};
  appRoot.innerHTML=mgrTop()+`<div class="page">${APP.note?`<div class="card" style="margin-bottom:12px">${esc(APP.note)}</div>`:""}
   <div class="mkhead"><span class="pill ${win?"on":"off"}">${win?"🟢":"🔒"}</span><div class="wtrack">${track}</div><span class="dim">${win?"":`⏳${nextOpen}주`}</span><span class="mkb">💰 ${sMoney(c.budget||0)}</span><span class="mksq" data-tip="이번 주 스카우트">🔍 ${sq.length}/3</span></div>
   <div class="sqsorts"><button class="${view==="find"?"on":""}" data-mview="find">🔎<span>찾기</span></button><button class="${view==="short"?"on":""}" data-mview="short">⭐<span>관심 ${W.me.short.length}</span></button>${view==="find"?MG_POS.map(k=>`<button class="${fp===k?"on":""}" data-mpos="${k}">${k==="all"?"전체":k==="gk"?"GK":CPOS[k].ab}</button>`).join(""):""}</div>
   <div class="sqgrid">${list.map(card).join("")||`<div class="dim" style="padding:24px;font-size:30px;text-align:center">⭐</div>`}</div></div>`;APP.note=null;mgPaint()}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#mfc [data-mfav],#mfc [data-mscout],#mfc [data-mview]");if(!t||!APP.W)return;e.stopPropagation();e.preventDefault();const W=APP.W,d=t.dataset;
  if(d.mview){APP.mview=d.mview;return mgrMarket()}
  if(d.mfav){W.me.short=W.me.short||[];const i=W.me.short.indexOf(d.mfav);if(i>=0)W.me.short.splice(i,1);else W.me.short.push(d.mfav);wSave(W);return mgrMarket()}
  if(d.mscout){W.me.scoutQ=W.me.scoutQ||[];const id=d.mscout,i=W.me.scoutQ.indexOf(id);if(i>=0)W.me.scoutQ.splice(i,1);else if(W.me.scoutQ.length<3)W.me.scoutQ.push(id);wSave(W);return mgrMarket()}},true);
{const st=document.createElement("style");st.textContent=`
#mfc .mkhead{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}#mfc .mkb{margin-left:auto}
#mfc .wtrack{display:flex;gap:3px}#mfc .wtrack i{width:12px;height:16px;border-radius:3px;background:#ffffff1a;position:relative}#mfc .wtrack i.op{background:#5fe08a88}#mfc .wtrack i.now{outline:2px solid #ffd23f;outline-offset:1px}
#mfc .mkc{background:#ffffff0d;border:1px solid #ffffff14;border-radius:12px;padding:8px 10px;cursor:pointer;min-width:0;transition:transform .15s}#mfc .mkc:hover{transform:translateY(-2px)}#mfc .mkc.poor{opacity:.6}
#mfc .mkc .from{display:inline-flex;align-items:center;gap:3px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:110px}
#mfc .mkc .acts{margin-left:auto;display:flex;gap:5px;align-items:center}#mfc .ib{font:inherit;font-size:15px;border:0;border-radius:9px;width:34px;height:30px;background:#0005;cursor:pointer;filter:grayscale(1);opacity:.7}#mfc .ib.on{filter:none;opacity:1;background:#ffd23f44}#mfc .ib.main{filter:none;opacity:1;background:#ffd23f}#mfc .ib:disabled{opacity:.25}#mfc .kn{color:#5fe08a;font-weight:700;padding:0 6px}
@media(max-width:640px){#mfc .wtrack i{width:8px}}`;document.head.appendChild(st)}

/* ===== v100: eight full styles to start from (the same sets the AI clubs and the tactics league use) ===== */
function mgStyles(){const D=CTAC_DEF;return[
 ["press","⚡","게겐프레스","pulse",Object.assign({},CPHIL.pulse)],
 ["poss","🔄","점유","carousel",Object.assign({},CPHIL.carousel,{thru:1,shoot:1})],
 ["counter","🏹","카운터","counter",Object.assign({},CPHIL.counter)],
 ["pivo","🎯","피보","pivo",Object.assign({},CPHIL.pivo)],
 ["long","🚀","롱볼","pulse",Object.assign({},D,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})],
 ["bus","🧱","버스","counter",Object.assign({},D,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})],
 ["man","🐺","대인 압박","pulse",Object.assign({},D,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})],
 ["bal","⚖️","균형","pulse",Object.assign({},D,{tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1})]]}
{const _t=mgTeam2HTML;mgTeam2HTML=function(W,c){let h=_t(W,c);const cur=c.mstyle;const cards=`<div class="stylecards">${mgStyles().map(([k,i,n])=>`<button class="scard ${cur===k?"on":""}" data-mstyle="${k}"><i>${i}</i><b>${n}</b></button>`).join("")}${cur?"":`<button class="scard on" disabled><i>✏️</i><b>직접</b></button>`}</div>`;return h.replace(/<div class="stylecards">[\s\S]*?<\/div>/,cards)}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#mfc [data-mstyle],#mfc [data-mtq],#mfc [data-mtac]");if(!t||!APP.W||APP.W.mode!=="manager")return;const c=mgClub();
  if(t.dataset.mstyle){e.stopPropagation();const s=mgStyles().find(x=>x[0]===t.dataset.mstyle);c.phil=s[3];if(c.mgr)c.mgr.phil=s[3];c.tac=typeof cTacFix==="function"?cTacFix(Object.assign({},s[4])):Object.assign({},s[4]);c.mstyle=s[0];wSave(APP.W);return mgrTac()}
  c.mstyle=null;document.querySelectorAll("#mfc .scard.on").forEach(x=>x.classList.remove("on"))},true);

/* ===== v101: promises kept or broken, contracts that run out ===== */
function mgPl(p,c){return{name:p.name,sub:(p.pos==="gk"?"GK":CPOS[p.pos].ab),look:p.look,col:c?c.color:"#888"}}
/* after each week: a man promised a starting place who did not start, while fit, counts it */
{const _nw=mgrNextWeek;mgrNextWeek=function(){const W=APP.W,c=mgClub();try{if(c&&sMyFixture(W)){const L=sPickXI(W,c.id),xi=new Set([L.gk,...L.slots].filter(Boolean).map(p=>p.id));W.me.talks=W.me.talks||[];
  for(const id of c.squad){const p=W.players[id];if(!p||!p.promise||p.promise.role!=="starter")continue;if(p.inj>0)continue;if(xi.has(p.id)){p.prMiss=0;continue}p.prMiss=(p.prMiss||0)+1;p.morale=clamp((p.morale??.6)-.05,0,1);
    if(p.prMiss===3){if(p.prTalked){p.wantOut=1;p.promise=null;p.morale=clamp(p.morale-.1,0,1);(W.cbCards=W.cbCards||[]).push({ico:"📤",k:"이적 요청",text:p.name})}else if(!W.me.talks.some(t=>t.pid===p.id))W.me.talks.push({type:"promise",pid:p.id})}}}}catch(e){}return _nw.apply(this,arguments)}}
function mgrPromiseTalk(pid){const W=APP.W,c=mgClub(),p=W.players[pid];W.me.talks=(W.me.talks||[]).filter(t=>t.pid!==pid);if(!p||p.club!==c.id){wSave(W);return mgrHome()}p.prTalked=1;const prof=(p.pers&&p.pers.prof)||50,amb=(p.pers&&p.pers.amb)||50;
  scShow({bg:"office",L:mgMe(),R:mgPl(p,c),onClose:()=>{wSave(W);mgrHome()},node:{who:"R",text:"주전으로 뛰게 해주신다고 하셨잖아요. 3경기째 벤치예요.",chips:[`😞 사기 ${Math.round((p.morale??.5)*100)}`,`⭐ 약속: 주전`],
    opts:[{tone:"약속",t:"다음 경기 선발이다",go:()=>{p.prMiss=0;p.prLast=1;W.me.xi=null;W.me.mustStart=p.id;p.morale=clamp(p.morale+.12,0,1);return{who:"R",text:"믿을게요.",chips:["📌 다음 경기 선발 고정","😊 사기 ↑"],next:null}}},
      {tone:"경쟁",t:"자리는 실력으로 따내",go:()=>{const ok=prof>60;if(typeof trBreak==="function")trBreak(W,.06,`${p.name} 주전 약속 번복`);p.morale=clamp(p.morale+(ok?.03:-.12),0,1);if(!ok&&amb>55)p.sulk=1;p.promise.role="rotation";return{who:"R",text:ok?"…알겠습니다. 보여드릴게요.":"약속이랑 다르잖아요.",chips:[ok?"💪 받아들임":"😠 사기 ↓",!ok&&amb>55?"🌧 태업":""].filter(Boolean),next:null}}},
      {tone:"이적",t:"원하면 보내주겠다",go:()=>{p.wantOut=1;p.promise=null;if(typeof trBreak==="function")trBreak(W,.03,`${p.name} 주전 약속 · 이적 허락`,{ripple:false});p.morale=clamp(p.morale+.05,0,1);return{who:"R",text:"그게 서로 낫겠네요.",chips:["📤 이적 요청 — 다음 창에서 제안이 들어옴"],next:null}}}]}})}
/* my pick for the next match must include the man I promised */
{const _x=mgrXI;mgrXI=function(W,cid){const L=_x(W,cid);const id=W.me&&W.me.mustStart,p=id&&W.players[id];if(!L||!p||p.club!==cid||p.inj>0)return L;if([L.gk,...L.slots].some(q=>q&&q.id===id))return L;
  if(p.pos==="gk"){L.bench=L.bench.filter(q=>q.id!==id);if(L.gk)L.bench.push(L.gk);L.gk=p;return L}const sh=sShape(W.clubs[cid]);let best=-1,bv=-1e9;sh.forEach((s,i)=>{const v=sSlotVal(p,s.pos)-(L.slots[i]?sSlotVal(L.slots[i],s.pos):0);if(v>bv){bv=v;best=i}});
  if(best>=0){const o=L.slots[best];L.slots[best]=p;L.bench=L.bench.filter(q=>q.id!==id);if(o)L.bench.unshift(o)}return L}}
{const _ap=typeof sApply==="function"?sApply:null;if(_ap)sApply=function(W,f,res){const r=_ap.apply(this,arguments);if(W.mode==="manager"&&W.me&&W.me.mustStart){const c=W.clubs[W.me.club];if(c&&(f.h===c.id||f.a===c.id))W.me.mustStart=null}return r}}
/* a man who asked to leave is offered to the clubs that can use him, in the next window */
{const _w=sWindow;sWindow=function(W){const r=_w.apply(this,arguments);try{if(W.mode==="manager"){const c=W.clubs[W.me.club];for(const id of c.squad){const p=W.players[id];if(!p||!p.wantOut)continue;if((W.mgrBids||[]).some(b=>b.pid===id))continue;
  const L=W.leagues.find(l=>l.id===c.league)||null;let best=null;for(const o of Object.values(W.clubs)){if(o.id===c.id||o.nat!==c.nat&&pfHash(o.id+id)>.3)continue;if(Math.abs(o.lv-wOvr(p))>8)continue;const fee=Math.round(sValue(p)*.85/100)*100;if((o.budget||0)<fee)continue;if(!best||pfHash(o.id+p.id)>pfHash(best.id+p.id))best=o}
  if(best)(W.mgrBids=W.mgrBids||[]).push({pid:id,cid:best.id,fee:Math.round(sValue(p)*.85/100)*100})}}}catch(e){}return r}}
/* contracts: from week 10 the men whose deals end this season are up for talks; the ones I leave go free */
function mgExpiring(W,c){return c.squad.map(id=>W.players[id]).filter(p=>p&&p.contract&&p.contract.until<=W.season&&!p.leaving)}
function mgrRenewTalk(pid){const W=APP.W,c=mgClub(),p=W.players[pid];if(!p)return;const base=cbSal(p,c,W),amb=(p.pers&&p.pers.amb)||50,old=p.contract.wage||base,ask=Math.round(Math.max(base,old)*(1+(amb-50)/250-((p.pers&&p.pers.loy||50)-50)/350/* a loyal man asks less to stay */+(wOvr(p)>c.lv?.1:0))/10)*10,yrs=p.age<29?3:p.age<32?2:1;
  const sign=(w,y)=>{p.contract.wage=w;p.contract.until=W.season+y;p.leaving=0;wSave(W);return{who:"R",text:"좋습니다, 계약하죠.",chips:[`✍️ ${y}년 · 💵${sMoney(w)}`],next:null}};
  scShow({bg:"office",L:mgMe(),R:mgAgent(p),onClose:()=>{wSave(W);mgrHome()},node:{who:"R",html:`<b>${esc(p.name)}</b> ${appPosChip(p.pos)} 재계약 원하면 연봉 ${sMoney(ask)}, ${yrs}년입니다.`,chips:[`💵 지금 ${sMoney(old)}`,`💪 ${wOvr(p)}`,`🎂 ${p.age}`],
    opts:[{tone:"수락",t:`💵 ${sMoney(ask)} · ${yrs}년`,go:()=>sign(ask,yrs)},
      {tone:"깎기",t:`💵 ${sMoney(Math.round(ask*.85/10)*10)}`,go:()=>{const ok=pfHash(p.id+"rn"+W.season)<(.75-(amb-50)/100)*(p.morale??.6)/.6;if(ok)return sign(Math.round(ask*.85/10)*10,yrs);p.morale=clamp((p.morale??.6)-.06,0,1);return{who:"R",text:"그 금액이면 다른 데 알아보겠습니다.",chips:["❌ 결렬 — 다시 제안 가능"],next:null}}},
      {tone:"작별",t:"재계약 안 함",go:()=>{p.leaving=1;wSave(W);return{who:"R",text:"시즌 끝나면 떠나겠습니다.",chips:["👋 시즌 끝 자유계약"],next:null}}}]}})}
/* home: cards for talks waiting and contracts to settle */
{const _h=mgrHome;mgrHome=function(){_h.apply(this,arguments);const W=APP.W;if(!W||W.mode!=="manager"||W.seasonOver||W.me.fired)return;const c=mgClub();if(!c)return;const page=document.querySelector("#mfc .page");if(!page)return;
  const talks=(W.me.talks||[]).filter(t=>W.players[t.pid]&&W.players[t.pid].club===c.id),exp=sRd(W)>=10?mgExpiring(W,c):[],gone=c.squad.map(id=>W.players[id]).filter(p=>p&&p.leaving);
  if(!talks.length&&!exp.length&&!gone.length)return;
  const box=document.createElement("div");box.className="panel mgtodo";box.innerHTML=`${talks.map(t=>{const p=W.players[t.pid];return`<div class="todo"><canvas data-mpv="${p.id}" width="36" height="36"></canvas><b>${esc(p.name)}</b>${appPosChip(p.pos)}<span class="tg">😠 약속</span><button class="btn main" data-mtalk="${p.id}">💬</button></div>`}).join("")}
   ${exp.map(p=>`<div class="todo"><canvas data-mpv="${p.id}" width="36" height="36"></canvas><b>${esc(p.name)}</b>${appPosChip(p.pos)}<span class="num">${wOvr(p)}</span><span class="tg">📝 ${p.contract.until}시즌 만료</span><button class="btn main" data-mrenew="${p.id}">📝</button></div>`).join("")}
   ${gone.map(p=>`<div class="todo dim"><canvas data-mpv="${p.id}" width="36" height="36"></canvas><b>${esc(p.name)}</b>${appPosChip(p.pos)}<span class="tg">👋 시즌 끝 떠남</span></div>`).join("")}`;page.insertBefore(box,page.firstChild);mgPaint()}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#mfc [data-mtalk],#mfc [data-mrenew]");if(!t)return;e.stopPropagation();if(t.dataset.mtalk)return mgrPromiseTalk(t.dataset.mtalk);mgrRenewTalk(t.dataset.mrenew)},true);
{const st=document.createElement("style");st.textContent=`#mfc .mgtodo{display:flex;flex-direction:column;gap:6px;margin-bottom:12px;animation:mgsheet .3s ease-out}#mfc .todo{display:flex;align-items:center;gap:8px}#mfc .todo canvas{border-radius:8px}#mfc .todo b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px}#mfc .todo .tg{margin-left:auto;font-size:12px;opacity:.85}#mfc .todo.dim{opacity:.6}`;document.head.appendChild(st)}

/* ===== v102: record room — tiles, weekly position line, trophies, season best seven ===== */
{const _nw=mgrNextWeek;mgrNextWeek=function(){const W=APP.W,c=mgClub();try{if(c&&!W.seasonOver){const T=wTable(W,c.league),pos=T.findIndex(t=>t.id===c.id)+1;W.me.posLog=W.me.posLog||{};const k=W.season+"";(W.me.posLog[k]=W.me.posLog[k]||[])[sRd(W)-1]=pos}}catch(e){}return _nw.apply(this,arguments)}}
function mgPosChart(arr,n,target){const N=Math.max(arr.length,18),w=600,h=190,X=i=>20+i*(w-30)/(N-1),Y=p=>12+(p-1)*(h-28)/(n-1);const pts=arr.map((p,i)=>p?[X(i),Y(p)]:null).filter(Boolean);
  const path=pts.map((q,i)=>(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)).join(" ");
  return`<svg viewBox="0 0 ${w} ${h}" class="poschart">${[1,Math.ceil(n/2),n].map(p=>`<text x="2" y="${Y(p)+4}" class="ax">${p}</text><line x1="18" x2="${w}" y1="${Y(p)}" y2="${Y(p)}" class="gl"/>`).join("")}
   ${target?`<rect x="18" y="${Y(1)-6}" width="${w-18}" height="${Y(target)-Y(1)+6}" class="tz"/><text x="${w-4}" y="${Y(target)+12}" class="ax" text-anchor="end">🎯${target}</text>`:""}
   <path d="${path}" class="pl"/>${pts.map((q,i)=>`<circle cx="${q[0]}" cy="${q[1]}" r="${i===pts.length-1?4.5:2.5}" class="${i===pts.length-1?"pd now":"pd"}"/>`).join("")}</svg>`}
function mgrRec(){APP.tab="rec";const W=APP.W,c=mgClub(),H=(W.me.hist||[]).filter(h=>!h.fired),ch=(W.me.chron||[]).slice().reverse();
  const tot=H.reduce((a,h)=>(a.w+=h.w||0,a.d+=h.d||0,a.l+=h.l||0,a),{w:0,d:0,l:0}),cur=(W.me.rec||{})[W.season];if(cur&&!W.seasonOver){tot.w+=cur.w;tot.d+=cur.d;tot.l+=cur.l}const games=tot.w+tot.d+tot.l,wr=games?Math.round(tot.w/games*100):0;
  const titles=H.filter(h=>h.pos===1),met=H.filter(h=>h.pos<=h.target).length;
  const tiles=[["📅",H.length+(W.seasonOver?0:1),"시즌"],["🏆",titles.length,"우승"],["🎯",`${met}/${H.length}`,"목표 달성"],["⚽",`${tot.w}-${tot.d}-${tot.l}`,"승무패"],["📈",wr+"%","승률"],["⭐",Math.round(W.me.rep||0),"명성"]];
  const T=wTable(W,c.league),n=T.length,log=((W.me.posLog||{})[W.season]||[]).slice();if(!W.seasonOver){const pos=T.findIndex(t=>t.id===c.id)+1;log[Math.max(0,sRd(W)-2)]=log[Math.max(0,sRd(W)-2)]||pos}
  const ps=c.squad.map(id=>W.players[id]).filter(p=>p&&p.s.apps>=2),rt=p=>p.s.rsum/p.s.apps,gk=ps.filter(p=>p.pos==="gk").sort((a,b)=>rt(b)-rt(a))[0],field=ps.filter(p=>p.pos!=="gk").sort((a,b)=>rt(b)-rt(a)).slice(0,6),best=[gk,...field].filter(Boolean);
  const shelf=H.map(h=>`<div class="tro ${h.pos===1?"gold":h.pos<=h.target?"ok":"miss"}" data-tip="${h.s}시즌 · ${esc(W.clubs[h.cid].short||W.clubs[h.cid].name)}"><i>${h.pos===1?"🏆":h.pos<=3?"🥉":h.pos<=h.target?"✅":"❌"}</i><b>${h.pos}위</b><small>${h.s}</small></div>`).join("");
  appRoot.innerHTML=mgrTop()+`<div class="page"><div class="rtiles">${tiles.map(([i,v,t])=>`<div class="rt"><i>${i}</i><b class="num">${v}</b><small>${t}</small></div>`).join("")}</div>
   <div class="grid"><div class="stack"><div class="panel"><h2>📉 ${W.season}시즌 순위</h2>${mgPosChart(log,n,c.own&&c.own.target)}</div>
     <div class="panel"><h2>🏅 시즌 베스트</h2><div class="best7">${best.map(p=>`<div class="b7" data-pp="${p.id}"><canvas data-mpv="${p.id}" width="44" height="44"></canvas>${appPosChip(p.pos)}<b>${esc(typeof nmShort==="function"?nmShort(p.name):p.name)}</b><i class="rtb" style="background:${rt(p)>=7?"#3fd16a":rt(p)>=6.5?"#b5e05a":"#ffcf3d"}">${rt(p).toFixed(2)}</i></div>`).join("")||`<div class="dim">—</div>`}</div></div>
     ${shelf?`<div class="panel"><h2>🗄️ 시즌별</h2><div class="shelf">${shelf}</div></div>`:""}</div>
    <div class="panel"><h2>📜 연대기</h2><div class="chron">${ch.map(x=>`<div class="cr"><span class="dim">${x.s}·${x.wk}주</span> ${x.ico||""} ${esc(x.text)}</div>`).join("")||`<div class="dim">—</div>`}</div>
     <div class="row" style="margin-top:12px"><button class="btn" data-a="export">💾</button><button class="btn" data-a="reset">새 커리어</button></div></div></div></div>`;mgPaint()}
{const st=document.createElement("style");st.textContent=`
#mfc .rtiles{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-bottom:12px}#mfc .rt{display:flex;flex-direction:column;align-items:center;gap:2px;background:#ffffff0d;border:1px solid #ffffff14;border-radius:12px;padding:10px 4px}#mfc .rt i{font-style:normal;font-size:20px}#mfc .rt b{font-size:22px}#mfc .rt small{font-size:11px;opacity:.7}
#mfc .poschart{width:100%;display:block}#mfc .poschart .ax{font:10px Oswald,sans-serif;fill:#ffffff88}#mfc .poschart .gl{stroke:#ffffff14}#mfc .poschart .tz{fill:#5fe08a14}#mfc .poschart .pl{fill:none;stroke:#ffd23f;stroke-width:2.5;stroke-linejoin:round;stroke-dasharray:1000;animation:pldraw 1.2s ease-out forwards}@keyframes pldraw{from{stroke-dashoffset:1000}to{stroke-dashoffset:0}}#mfc .poschart .pd{fill:#ffd23f}#mfc .poschart .pd.now{fill:#fff;stroke:#ffd23f;stroke-width:2}
#mfc .best7{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px}#mfc .b7{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;background:#0003;border-radius:12px;padding:8px 4px;cursor:pointer}#mfc .b7 b{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}#mfc .b7 canvas{border-radius:8px}#mfc .b7 .rtb{font-style:normal;font:700 12px Oswald,sans-serif;color:#10261b;padding:2px 6px;border-radius:6px}
#mfc .shelf{display:flex;gap:8px;flex-wrap:wrap}#mfc .tro{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:60px;padding:8px 6px;border-radius:12px;background:#0003;border:2px solid transparent}#mfc .tro i{font-style:normal;font-size:24px}#mfc .tro small{opacity:.6;font-size:11px}#mfc .tro.gold{border-color:#ffd23f;background:#ffd23f1c}#mfc .tro.ok{border-color:#5fe08a55}#mfc .tro.miss{opacity:.7}
#mfc .chron{max-height:520px;overflow:auto}#mfc .cr{padding:6px 0;border-bottom:1px solid var(--line);font-size:13px}
@media(max-width:640px){#mfc .rtiles{grid-template-columns:repeat(3,1fr)}}`;document.head.appendChild(st)}
