/* v122: a word given is a word kept or broken — and the others hear about it.
   Manager: one number, my credibility (W.me.cred, 0..1). A broken promise costs it, ripples through the dressing room (morale), the noise (heat)
   and the next negotiation (a starting place promised by a manager nobody believes is worth less). Kept promises earn some back.
   Player mode: the starting place a club promised me is tracked; three times on the bench while fit and I can go and ask. */
function trCred(W){return W.me.cred??.6}
function trLog(W,ok,label){(W.me.trl=W.me.trl||[]).push({ok,t:label,s:W.season,rd:sRd(W)});if(W.me.trl.length>30)W.me.trl.shift()}
function trBreak(W,amt,label,o={}){W.me.cred=clamp(trCred(W)-amt,0,1);trLog(W,false,label);const c=W.clubs[W.me.club];
  if(c&&o.ripple!==false)for(const p of mzSquad(c))p.morale=clamp((p.morale??.6)-amt*.35,0,1);W.me.heat=clamp((W.me.heat||0)+amt*.8,0,1);if(c&&c.own)c.own.mood=clamp(c.own.mood-amt*.2,0,1);
  (W.cbCards=W.cbCards||[]).push({ico:"💔",k:"약속 깨짐",text:label});if(amt>=.1)sChron(W,`약속을 어김: ${label}`,"💔")}
function trKeep(W,amt,label){W.me.cred=clamp(trCred(W)+amt,0,1);trLog(W,true,label);(W.cbCards=W.cbCards||[]).push({ico:"🤝",k:"약속 지킴",text:label})}
function trInXI(W,c){const L=sPickXI(W,c.id);return new Set([L.gk,...L.slots].filter(Boolean).map(p=>p.id))}
function trNextOpp(W,cid){const f=(W.fixtures||[]).filter(f=>(f.h===cid||f.a===cid)&&!f.g&&f.wk>W.week).sort((a,b)=>a.wk-b.wk)[0];return f?(f.h===cid?f.a:f.h):null}

/* ---- manager: the weekly reckoning (before the week turns, the match of this week is played) ---- */
if(typeof mgrNextWeek==="function"){const _n=mgrNextWeek;mgrNextWeek=function(){const W=APP.W;try{if(W.mode==="manager"&&W.me.club&&!W.me.fired&&!W.seasonOver)trWeek(W)}catch(e){console.error(e)}return _n.apply(this,arguments)}}
function trWeek(W){const c=W.clubs[W.me.club];if(!c)return;const played=!!sMyFixture(W),xi=played?trInXI(W,c):null;
  /* the captain's promise: the lineup back to normal for three rounds */
  const cm=W.me.calm;if(cm&&(cm.s!==W.season||sRd(W)>cm.rd)){W.me.calm=null;if(!cm.broke)trKeep(W,.05,"주장과의 약속 · 정상 라인업")}
  /* a loan with a promise: the parent club counts */
  if(played)for(const id of c.squad){const p=W.players[id];if(!p||!p.loan||!p.loan.prom||p.inj>0)continue;p.loan.n=(p.loan.n||0)+1;if(xi.has(id))p.loan.st=(p.loan.st||0)+1;
    if(p.loan.n>=6&&p.loan.st/p.loan.n<.5&&!p.loan.warned){p.loan.warned=1;(W.cbCards=W.cbCards||[]).push({ico:"📞",k:`${(W.clubs[p.loan.from]||{}).short||""} 단장`,text:`${p.name} 선발 ${p.loan.st}/${p.loan.n}`})}
    else if(p.loan.warned&&p.loan.n>=9&&p.loan.st/p.loan.n<.5)trRecall(W,p,c)}
  /* a starting place promised, broken twice: the second time comes out in the open (mgr.js sets wantOut) */
  for(const id of c.squad){const p=W.players[id];if(p&&p.wantOut&&p.prTalked&&!p.prBroke&&(p.prMiss||0)>=3&&!p.promise){p.prBroke=1;trBreak(W,.12,`${p.name} 주전 약속 · 두 번째`)}}}
/* the parent club takes its man back, and will not lend to me again for two seasons */
function trRecall(W,p,c){const from=W.clubs[p.loan.from];c.squad=c.squad.filter(id=>id!==p.id);if(from){from.squad.push(p.id);p.club=from.id;wNumbers(W,from)}else{p.club=null;p.freeS=W.season;p.freeW=sRd(W)}
  (W.me.loanBan=W.me.loanBan||{})[p.loan.from]=W.season+2;delete p.loan;p.promise=null;wNumbers(W,c);W.me.xi=null;trBreak(W,.08,`${p.name} 임대 · 조기 복귀`);
  sNews(W,`${from?from.short:""}, ${p.name} 임대 조기 복귀 · 약속 위반`,c.id)}
/* a loan that ends with the promise kept: the parent club remembers that too */
{const _ce=cbSeasonEnd;cbSeasonEnd=function(W){try{if(W.mode==="manager"&&W.me&&W.me.club)for(const id of (W.clubs[W.me.club]||{squad:[]}).squad){const p=W.players[id];if(p&&p.loan&&p.loan.prom&&p.loan.n>=4){if(p.loan.st/p.loan.n>=.6)trKeep(W,.04,`${p.name} 임대 · 주전 약속`);else{(W.me.loanBan=W.me.loanBan||{})[p.loan.from]=W.season+2;trBreak(W,.06,`${p.name} 임대 · 주전 약속`)}}}}catch(e){console.error(e)}return _ce.apply(this,arguments)}}
{const _ok=faLoanOK;faLoanOK=function(W,c,p){if(!_ok(W,c,p))return false;const b=W.me&&W.me.loanBan;return !(b&&b[p.club]>=W.season)}}

/* ---- the captain's promise: broken the moment the lineup is odd again ---- */
if(typeof mzLineupFacts==="function"){const _l=mzLineupFacts;mzLineupFacts=function(W,M){const r=_l.apply(this,arguments);const cm=W.me.calm,lu=W.me.lu;
  if(cm&&!cm.broke&&cm.s===W.season&&sRd(W)<=cm.rd&&lu&&lu.weird){cm.broke=1;const c=W.clubs[W.me.club],cap=c&&W.players[c.cap];if(cap){cap.morale=clamp((cap.morale??.6)-.25,0,1);if((cap.pers&&cap.pers.amb||50)>50)cap.sulk=1}
    trBreak(W,.15,"주장과의 약속 · 정상 라인업");W.me.evq=(W.me.evq||[]).filter(e=>e.id!=="trust");W.me.evq.push({id:"trust",s:W.season,rd:sRd(W)})}return r}}

/* ---- the press: a promise of a win, the callback when it fails, the question when nobody believes me ---- */
if(typeof mzPressQ==="function"){const _q=mzPressQ;mzPressQ=function(W,A,x){const qs=_q.apply(this,arguments),c=x.c,sq=mzSquad(c),nx=trNextOpp(W,c.id),no=nx&&W.clubs[nx],nn=no?(no.short||no.name):"다음 상대";
  const vowOpt={tone:"약속",t:`${nn}전은 이깁니다`,go:()=>{W.me.vow={vs:nx,s:W.season,rd:sRd(W),n:nn};return mzEnd("헤드라인이 정해졌습니다.",[mzFans(.02),mzPre("conf",.08),"🗣️ 다음 경기로 평가받음"])}};
  const last=qs[qs.length-1];if(nx&&last&&last.o&&!last.o.some(o=>o.tone==="약속"))last.o.push(vowOpt);if(nx&&qs[0]&&qs[0]!==last&&!qs[0].o.some(o=>o.tone==="약속")&&!W.me.vow)qs[0].o.push(vowOpt);
  const vb=W.me.vowBroke;if(vb&&vb.s===W.season&&sRd(W)-vb.rd<=1&&!vb.asked){vb.asked=1;qs.unshift({id:"vow",t:`지난번 ${vb.n}전은 이긴다고 하셨는데요?`,o:[
    {tone:"사과",t:"말이 앞섰습니다",go:()=>{W.me.cred=clamp(trCred(W)+.03,0,1);return mzEnd("고개를 숙였습니다.",[mzHeat(-.06),"🤝 신뢰 조금 회복"])}},
    {tone:"핑계",t:"판정이 아니었으면 이겼죠",go:()=>mzEnd("말이 또 기사가 됩니다.",[mzHeat(.1),mzFans(-.02)])},
    {tone:"또 약속",t:`${nn}전은 진짜 이깁니다`,go:()=>{W.me.vow={vs:nx,s:W.season,rd:sRd(W),n:nn,x2:1};return mzEnd("기자들이 받아 적었습니다. 이번엔 두 배로 돌아옵니다.",[mzHeat(.06),"🗣️ 판돈 ×2"])}}]})}
  if(trCred(W)<.35&&!(W.me.pq&&W.me.pq.cred&&W.season*100+sRd(W)-W.me.pq.cred<6)){(W.me.pq=W.me.pq||{}).cred=W.season*100+sRd(W);qs.splice(1,0,{id:"cred",t:"선수들이 감독님 말을 안 믿는다는 얘기가 있습니다.",o:[
    {tone:"인정",t:"제가 신뢰를 다시 얻겠습니다",go:()=>mzEnd("솔직했습니다.",[mzMor(sq,.02),mzHeat(-.04)])},
    {tone:"부정",t:"누가 그런 소리를 합니까",go:()=>mzEnd("라커룸에 기사가 붙었다는 소문입니다.",[mzMor(sq,-.03),mzHeat(.08)])},
    {tone:"선수 탓",t:"약속은 결과로 받는 겁니다",go:()=>{for(const p of sq)p.morale=clamp((p.morale??.6)+((p.pers&&p.pers.prof||50)>60?.01:-.04),0,1);return mzEnd("차가운 답이었습니다.",["💪 프로 선수 ±","😠 나머지 ↓"])}}]})}
  return qs}}
/* the promised match is played */
{const _ap=sApply;sApply=function(W,f,res){const r=_ap.apply(this,arguments);try{const v=W.mode==="manager"&&W.me&&W.me.vow,c=v&&W.clubs[W.me.club];
  if(v&&c&&(f.h===c.id||f.a===c.id)&&(f.h===v.vs||f.a===v.vs)&&f.g){W.me.vow=null;const home=f.h===c.id,gf=home?f.g[0]:f.g[1],ga=home?f.g[1]:f.g[0],k=v.x2?2:1;
    if(gf>ga){trKeep(W,.04*k,`${v.n}전 승리 약속`);c.fans=clamp((c.fans||.5)+.02*k,0,1)}else{trBreak(W,.06*k,`${v.n}전 승리 약속`,{ripple:false});W.me.vowBroke={s:W.season,rd:sRd(W),n:v.n}}}}catch(e){console.error(e)}return r}}

/* ---- a word nobody believes: the starting place I promise in a negotiation is worth less ---- */
function trDoubt(W,p){const cr=trCred(W);return cr<.45&&pfHash(p.id+"cred"+W.season+W.week)>cr+.25}

/* ---- the happening when credibility is gone: the captain comes in ---- */
if(typeof MZ_EV!=="undefined"){MZ_EV.push({id:"trust",ico:"🤐",k:"신뢰 위기",w:x=>trCred(APP.W)<.35?6:0,s:(W,x)=>{const c=x.c,cap=W.players[c.cap]||mzSquad(c).sort((a,b)=>wOvr(b)-wOvr(a))[0];if(!cap)return null;const sq=mzSquad(c);
  const brk=(W.me.trl||[]).filter(t=>!t.ok).slice(-3).map(t=>t.t);
  return{bg:"office",L:mgMe(),R:mgPl(cap,c),node:{who:"R",text:"감독님, 선수들이 이제 감독님 말을 안 믿습니다.",chips:brk.map(t=>"💔 "+t),opts:[
    {tone:"사과",t:"내가 틀렸다. 앞으로 보여주겠다",go:()=>{W.me.cred=clamp(trCred(W)+.08,0,1);return mzEnd("주장이 고개를 끄덕였습니다.",[mzMor(sq,.04),"🤝 신뢰 ↑"])}},
    {tone:"단호",t:"결정은 내가 한다",go:()=>{for(const p of sq)p.morale=clamp((p.morale??.6)+((p.pers&&p.pers.prof||50)>60?0:-.06),0,1);return mzEnd("문이 세게 닫혔습니다.",["😠 사기 ↓",mzHeat(.06)])}},
    {tone:"주장 교체",t:"완장 내려놓게",go:()=>{const nc=sq.filter(p=>p!==cap).sort((a,b)=>((b.pers&&b.pers.prof)||50)-((a.pers&&a.pers.prof)||50))[0];if(nc)c.cap=nc.id;cap.morale=clamp((cap.morale??.6)-.3,0,1);if((cap.pers&&cap.pers.amb||50)>45)cap.wantOut=1;
      return mzEnd(`${nc?nc.name+"에게 완장이 갔습니다.":""} ${cap.name}은 이적을 원합니다.`,["©️ 주장 교체","📤 이적 요청",mzMor(sq,-.03)])}}]}}}})}

/* ---- home: the credibility bar beside the noise ---- */
{const _h=mgrHome;mgrHome=function(){_h.apply(this,arguments);const W=APP.W;if(!W||W.mode!=="manager"||W.seasonOver||W.me.fired)return;const page=document.querySelector("#mfc .page");if(!page)return;
  const cr=trCred(W);if(Math.abs(cr-.6)<.04&&!(W.me.trl||[]).length)return;let box=page.querySelector(".mlbox");if(!box){box=document.createElement("div");box.className="panel mlbox";box.innerHTML=`<div class="mlmeta"></div>`;page.insertBefore(box,page.firstChild)}
  const meta=box.querySelector(".mlmeta")||box.appendChild(Object.assign(document.createElement("div"),{className:"mlmeta"}));const col=cr<.35?"#ff5a5a":cr<.55?"#ffb020":"#5ee08a";
  const last=(W.me.trl||[]).slice(-1)[0];meta.insertAdjacentHTML("afterbegin",`<span class="mlheat mlcred" data-tip="신뢰${last?` · ${last.ok?"🤝":"💔"} ${esc(last.t)}`:""}"><i style="width:${Math.round(cr*100)}%;background:${col}"></i>🤝</span>`)}}

/* ======== player mode: the starting place they promised me ======== */
if(typeof appNextWeek==="function"){const _n=appNextWeek;appNextWeek=function(){const W=APP.W;try{if(W.mode!=="manager")trMeWeek(W)}catch(e){console.error(e)}const r=_n.apply(this,arguments);try{if(W.me.trDue&&!(W.cards||[]).some(cd=>cd.type==="trme")){W.cards=W.cards||[];W.cards.unshift({type:"trme",n:W.me.trDue});W.me.trDue=0;wSave(W);if(APP.tab==="home"||!APP.tab)appHome()}}catch(e){console.error(e)}return r}}
function trMeWeek(W){const me=W.players[W.me.pid],c=me&&wMyClub(W);if(!me||!c||!me.promise||me.promise.role!=="starter")return;if(me.promise.club&&me.promise.club!==c.id){me.promise=null;return}me.promise.club=c.id;
  if(!sMyFixture(W)||me.inj>0)return;if(trInXI(W,c).has(me.id)){me.prMiss=0;return}me.prMiss=(me.prMiss||0)+1;me.morale=clamp((me.morale??.6)-.04,0,1);
  if(me.prMiss>=3&&!(W.cards||[]).some(cd=>cd.type==="trme"))W.me.trDue=me.prMiss}
{const _c=appCardHTML;appCardHTML=function(cd,i){if(cd.type==="trme"){const W=APP.W,me=W.players[W.me.pid];return`<div class="card"><div class="k">🎽 주전 약속</div><p style="margin:6px 0 10px">${esc(me.name)} · 벤치 ${cd.n}경기</p><button class="btn main" data-trme="${i}">💬 감독 면담</button></div>`}return _c.apply(this,arguments)}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#mfc [data-trme]");if(!b)return;e.preventDefault();e.stopPropagation();trMeTalk(+b.dataset.trme)},true);
function trMeTalk(i){const W=APP.W,me=W.players[W.me.pid],c=wMyClub(W);if(!me||!c)return;const m=c.mgr||{},boss={name:m.name||"감독",sub:esc(c.short||c.name),look:m.look||scLook(c.id+"mgr"),col:c.color};
  const done=t=>{W.cards.splice(i,1);me.prMiss=0;W.cards.unshift({type:"info",k:"🎽 주전 약속",text:t});wSave(W);return null};
  scShow({bg:"office",L:tkMe(),R:boss,onClose:()=>appHome(),node:{who:"L",text:"계약할 때 주전이라고 하셨잖아요.",chips:[`🪑 벤치 ${me.prMiss}경기`,`🤝 신뢰 ${Math.round((W.me.trust??.5)*100)}`],opts:[
    {tone:"요구",t:"약속 지켜주세요",go:()=>{const ok=pfHash(me.id+"ask"+W.season+W.week)<.35+(W.me.trust??.5)*.5;if(ok){W.me.trust=clamp((W.me.trust??.5)+.04,0,1);W.me.forceStart=1;done("다음 경기 선발");return{who:"R",text:"알았다. 다음 경기 선발이다. 보여줘.",chips:["📌 다음 경기 선발","🤝 신뢰 ↑"],next:null}}
      W.me.trust=clamp((W.me.trust??.5)-.06,0,1);me.morale=clamp(me.morale-.06,0,1);done("감독: 팀 사정이 있다");return{who:"R",text:"팀 사정이 있다. 훈련장에서 증명해.",chips:["🤝 신뢰 ↓","😞 기분 ↓"],next:null}}},
    {tone:"이적",t:"그럼 보내주세요",go:()=>{me.wantOut=1;me.promise=null;W.me.trust=clamp((W.me.trust??.5)-.12,0,1);sNews(W,`${me.name}, 이적 요청 · 주전 약속 갈등`,c.id);done("📤 이적 요청 · 다음 창");return{who:"R",text:"…원하는 대로 해라.",chips:["📤 이적 요청","🤝 신뢰 ↓↓"],next:null}}},
    {tone:"참기",t:"…알겠습니다. 더 노력할게요",go:()=>{me.morale=clamp(me.morale-.03,0,1);W.me.trust=clamp((W.me.trust??.5)+.02,0,1);done("참음");return{who:"R",text:"그래. 기회는 온다.",chips:["🤝 신뢰 조금 ↑"],next:null}}}]}})}
/* the manager keeps his word for one match */
{const _p=sPickXI;sPickXI=function(W,cid){const L=_p.apply(this,arguments);try{if(W.mode!=="manager"&&W.me&&W.me.forceStart&&W.me.pid){const me=W.players[W.me.pid];if(me&&me.club===cid&&!(me.inj>0)&&![L.gk,...L.slots].includes(me)){
  if(me.pos==="gk"){if(L.gk)L.bench.push(L.gk);L.gk=me}else{const sh=sShape(W.clubs[cid]);let bi=-1,bv=-1e9;sh.forEach((s,i)=>{const v=sSlotVal(me,s.pos)-(L.slots[i]?sSlotVal(L.slots[i],s.pos):0);if(v>bv){bv=v;bi=i}});if(bi>=0){const o=L.slots[bi];L.slots[bi]=me;if(o)L.bench.unshift(o)}}L.bench=L.bench.filter(q=>q!==me)}}}catch(e){}return L}}
{const _ap=sApply;sApply=function(W,f,res){const r=_ap.apply(this,arguments);if(W.mode!=="manager"&&W.me&&W.me.forceStart){const c=wMyClub(W);if(c&&(f.h===c.id||f.a===c.id))W.me.forceStart=0}return r}}
/* asking to leave: I would take a sideways move, and every window knows */
{const _e=sExpectRole;sExpectRole=function(W,p){if(W.me&&p.id===W.me.pid&&p.wantOut)return 0;return _e.apply(this,arguments)}}
{const _m=sMove;sMove=function(W,p,buyer){if(W.me&&p.id===W.me.pid){p.wantOut=0;p.prMiss=0}return _m.apply(this,arguments)}}
