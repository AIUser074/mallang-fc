/* v121: free agents and loans — what a club with no money can still do.
   Free agents: men let go (contract run out, or pushed out by a signing) stay in the world for one season, signable any week for a wage and a signing bonus.
   AI clubs pick them up in the windows too. Loans: a young man a bigger club does not use, for the season, for a small fee and half his wage. */
function faPool(W){return Object.values(W.players).filter(p=>!p.club&&p.freeS!=null&&p.retired==null&&!(W.me&&p.id===W.me.pid))}
function faWeeks(W,p){return Math.max(0,(W.season-p.freeS)*18+sRd(W)-(p.freeW||18))}
function faWage(W,p,c){return Math.round(cbSal(p,c,W)*1.1)}
function faBonus(W,p,c){return Math.round(faWage(W,p,c)*.3)}
/* would he come? a free man still has his pride; it wears off the longer nobody calls */
function faWants(W,p,c){return wOvr(p)<=c.lv+(p.age>=30?6:p.age>=27?3:0)+Math.min(4,faWeeks(W,p)/4)}
/* loans: he is young, his club is bigger and does not count on him */
function faLoanOK(W,c,p){const from=W.clubs[p.club];if(!from||from===c||p.loan||p.age>23)return false;if(from.lv<c.lv+2)return false;
  const top=from.squad.map(id=>W.players[id]).filter(Boolean).sort((a,b)=>wOvr(b)-wOvr(a)).slice(0,9);return !top.includes(p)}
function faLoanFee(p){return Math.round(sValue(p)*.08)}
function faLoanCost(W,p,c){return faLoanFee(p)+Math.round(cbSal(p,c,W)*.5)}

/* ---- the world: keep free men one season, release some old men at season end, AI clubs sign from the pool ---- */
{const _sm=sMove;sMove=function(W,p,buyer,fee,r){const wasFree=!p.club,before=buyer.squad.slice();_sm(W,p,buyer,fee,r);if(wasFree){delete p.freeS;delete p.freeW}
  for(const id of before){const q=W.players[id];if(q&&!q.club&&q.freeS!=null&&q.freeW==null)q.freeW=sRd(W)}}}
{const _ce=cbSeasonEnd;cbSeasonEnd=function(W){
  /* loans end first: the men go home before the books are closed */
  for(const p of Object.values(W.players))if(p.loan&&p.loan.s<=W.season){const c=W.clubs[p.club],from=W.clubs[p.loan.from];if(c)c.squad=c.squad.filter(id=>id!==p.id);if(from){from.squad.push(p.id);p.club=from.id;wNumbers(W,from)}else{p.club=null;p.freeS=W.season;p.freeW=18}
    if(c&&c.mgr&&c.mgr.me)(W.cbCards=W.cbCards||[]).push({ico:"🔁",k:"임대 복귀",text:`${p.name} → ${from?from.short:""}`});delete p.loan;if(c)wNumbers(W,c)}
  /* my club's expiring men leave in the original; mark them free */
  const before=new Set(Object.values(W.players).filter(p=>p.club).map(p=>p.id));const out=_ce(W);
  for(const id of before){const p=W.players[id];if(p&&!p.club&&p.retired==null&&p.freeS==null){p.freeS=W.season;p.freeW=18}}
  /* AI clubs let some old men go instead of renewing them: past 31, outside the best ten */
  const r=wRng((W.seed|0)+W.season*977);for(const c of Object.values(W.clubs)){if(c.mgr&&c.mgr.me&&W.mode==="manager")continue;const top=new Set(c.squad.map(id=>W.players[id]).filter(Boolean).sort((a,b)=>wOvr(b)-wOvr(a)).slice(0,10).map(p=>p.id));
    for(const id of c.squad.slice()){const p=W.players[id];if(!p||p.age<31||top.has(id)||(W.me&&p.id===W.me.pid)||r()>.5)continue;c.squad.splice(c.squad.indexOf(id),1);p.club=null;p.freeS=W.season;p.freeW=18}}
  return out}}
{const _sw=sWindow;sWindow=function(W,tag){const out=_sw.apply(this,arguments);const r=wRng((W.seed|0)+W.season*613+W.week*29);
  const pool=faPool(W).filter(p=>p.age<=33).sort((a,b)=>wOvr(b)-wOvr(a)),byPos={};for(const p of pool)(byPos[p.pos]=byPos[p.pos]||[]).length<30&&byPos[p.pos].push(p);
  const clubs=Object.values(W.clubs).filter(c=>!(c.mgr&&c.mgr.me&&W.mode==="manager"));let n=0;
  for(const c of clubs){if(r()>.6)continue;const nd=sNeed(W,c);if(!nd)continue;const L=byPos[nd.pos];if(!L)continue;const i=L.findIndex(p=>!p.club&&wOvr(p)>=nd.cur+3&&wOvr(p)<=c.lv+6);if(i<0)continue;const p=L[i];L.splice(i,1);
    p.contract={until:W.season+1+(p.age<30?1:0),wage:cbSal(p,c,W)};sMove(W,p,c,0,r);n++}
  return out}}

/* ---- manager: no selling a man on loan, nor offering him to anyone ---- */
{const _s=mgrSell;mgrSell=function(pid){const W=APP.W,p=W.players[pid];if(p&&p.loan){APP.note="🔁 임대 선수";return mgrSquad()}return _s(pid)}}
{const _q=mzSquad;mzSquad=function(c){return _q(c).filter(p=>!p.loan)}}
{const _e=mgExpiring;mgExpiring=function(W,c){return _e(W,c).filter(p=>!p.loan)}}

/* ---- manager: the market gets a free-agent view and a loan button ---- */
function faSign(pid){const W=APP.W,c=mgClub(),p=W.players[pid];if(!p||p.club||!c)return;const wage=faWage(W,p,c),bonus=faBonus(W,p,c);
  if(c.squad.length>=20){APP.note="✖ 선수단 20명";return mgrMarket()}
  if(bonus>(c.budget||0)){APP.note="💰 부족";return mgrMarket()}
  if(!faWants(W,p,c)){APP.note=`✖ ${p.name}: 거절`;return mgrMarket()}
  if(faPayAfter(W,c,p,wage)>faPayCap(W,c)){APP.note="💰 연봉 한도";return mgrMarket()}
  const done=(w,yrs)=>{p.contract={until:W.season+yrs,wage:w};sMove(W,p,c,0,wRng(W.week*53+W.season));c.budget=Math.max(0,(c.budget||0)-bonus);if(c.cash!=null)c.cash-=bonus;W.me.xi=null;sChron(W,`자유계약 영입: ${p.name}`,"🆓");return{who:"R",text:"계약서 주세요.",chips:[`🆓 ${p.name}`,`💵 ${sMoney(w)}`,`✍️ ${sMoney(bonus)}`],next:null}};
  scShow({bg:"office",L:mgMe(),R:mgAgent(p),onClose:()=>{wSave(W);mgrMarket()},node:{who:"R",text:`${p.age}살, 몸 상태 좋습니다. 이 정도는 받아야죠.`,chips:[`💵 ${sMoney(wage)}`,`✍️ ${sMoney(bonus)}`,`📅 ${p.age<30?2:1}년`],opts:[
    {tone:"수락",t:"그 조건으로 하죠",go:()=>done(wage,p.age<30?2:1)},
    {tone:"깎기",t:"15% 낮춰서 1년",go:()=>{const ok=faWeeks(W,p)>=4||pfHash(p.id+"fa"+W.week)<.5;return ok?done(Math.round(wage*.85),1):{who:"R",text:"다른 데 알아보겠습니다.",chips:["✖ 결렬"],next:null}}},
    {tone:"취소",t:"다시 생각해보죠",go:()=>null}]}})}
function faLoan(pid){const W=APP.W,c=mgClub(),p=W.players[pid];if(!p||!c)return;const from=W.clubs[p.club];if(!faLoanOK(W,c,p)||!mgWin(W))return;const cost=faLoanCost(W,p,c);
  if(c.squad.length>=20){APP.note="✖ 선수단 20명";return mgrMarket()}if(cost>(c.budget||0)){APP.note="💰 부족";return mgrMarket()}if(faPayAfter(W,c,p,Math.round(cbSal(p,c,W)*.5))>faPayCap(W,c)){APP.note="💰 연봉 한도";return mgrMarket()}
  const go=promise=>{from.squad=from.squad.filter(id=>id!==p.id);c.squad.push(p.id);p.club=c.id;p.loan={from:from.id,s:W.season,prom:promise?1:0};p.adapt=sAdaptStart(p,c);if(promise)p.promise={role:"starter",s:W.season};
    c.budget=Math.max(0,(c.budget||0)-cost);if(c.cash!=null)c.cash-=cost;from.cash=(from.cash||0)+faLoanFee(p);wNumbers(W,c);wNumbers(W,from);if(from.squad.length<16){const q=wGenPlayer(wRng(W.week*7+W.season),W,from,p.pos,from.lv-4,17,from.nat);from.squad.push(q.id);wNumbers(W,from)}
    W.me.xi=null;sChron(W,`임대 영입: ${p.name} (${from.name})`,"🔁");sNews(W,`${p.name} ${from.short} → ${c.name} 임대`,c.id);return{who:"R",text:"잘 키워서 돌려보내 주세요.",chips:[`🔁 ${p.name}`,`🏷️ ${sMoney(faLoanFee(p))}`,`💵 ½`],next:null}};
  scShow({bg:"office",L:mgMe(),R:mgDir(from),onClose:()=>{wSave(W);mgrMarket()},node:{who:"R",text:`${p.name}요? 경기만 뛰게 해준다면 보내드리죠.`,chips:[`🏷️ ${sMoney(faLoanFee(p))}`,`💵 ${sMoney(Math.round(cbSal(p,c,W)*.5))}`,`📅 시즌 끝까지`],opts:[
    {tone:"약속",t:"주전으로 쓰겠습니다",go:()=>typeof trDoubt==="function"&&trDoubt(W,p)?{who:"R",text:"감독님 약속은 좀… 소문이 있어서요.",chips:["💔 신뢰 부족"],next:null}:go(true)},
    {tone:"로테이션",t:"기회는 주겠습니다",go:()=>pfHash(p.id+"ln"+W.season)<.55?go(false):{who:"R",text:"그럼 곤란합니다.",chips:["✖ 결렬"],next:null}},
    {tone:"취소",t:"다음에 하죠",go:()=>null}]}})}
/* the wage bill a club can carry: what the league's TV money and the gate bring in (the same 0.8 the wages were set from, with a little room) */
function faPayCap(W,c){const L=wLeague(W,c.league);return L?Math.round((cbTV(L)*1.15+cbGate(c))*.95):1e12}
function faPayAfter(W,c,p,wage){let out=0;if(c.squad.length>=16){const q=c.squad.map(id=>W.players[id]).filter(x=>x&&x.pos===p.pos&&!(W.me&&x.id===W.me.pid)).sort((a,b)=>wOvr(a)-wOvr(b))[0];if(q)out=(q.contract&&q.contract.wage)||cbSal(q)}return cbWages(W,c)-out+wage}
function faRange(W,p){const o=wOvr(p);return W.known&&W.known[p.id]?String(o):`${o-3}~${o+3}`}
function faMarketFree(){APP.tab="market";const W=APP.W,c=mgClub(),fp=APP.mpos||"all";
  const list=faPool(W).filter(p=>(fp==="all"||p.pos===fp)&&wOvr(p)>=c.lv-12).sort((a,b)=>faWants(W,b,c)-faWants(W,a,c)||wOvr(b)-wOvr(a)).slice(0,40);
  const card=p=>{const wage=faWage(W,p,c),bonus=faBonus(W,p,c),pay=faPayAfter(W,c,p,wage)<=faPayCap(W,c),can=bonus<=(c.budget||0)&&faWants(W,p,c)&&pay,wk=faWeeks(W,p),o=wOvr(p);
    return`<div class="mkc ${can?"":"poor"}"><div class="sqtop"><canvas data-mpv="${p.id}" width="46" height="46"></canvas><div class="sqn"><b>${appFlag(p.nat)} ${esc(p.name)}</b><span>${appPosChip(p.pos)} <i class="age">${p.age}</i> <span class="from">🆓 ${wk}주</span></span></div><span class="sqo num" style="color:${appStatCol(o)}">${faRange(W,p)}</span></div>
     <div class="sqbot"><span data-tip="계약금">✍️${sMoney(bonus)}</span><span data-tip="연봉">💵${sMoney(wage)}</span><span class="acts">${faWants(W,p,c)?"":`<span data-tip="관심 없음">🙅</span>`}${pay?"":`<span data-tip="연봉 한도">💰</span>`}${can?`<button class="ib main" data-mfree="${p.id}" data-tip="계약">🖊️</button>`:""}</span></div></div>`};
  appRoot.innerHTML=mgrTop()+`<div class="page">${APP.note?`<div class="card" style="margin-bottom:12px">${esc(APP.note)}</div>`:""}
   <div class="mkhead"><span class="pill on">🆓</span><span class="dim">${faPool(W).length}</span><span class="mkb">💰 ${sMoney(c.budget||0)}</span><span class="mkb" data-tip="연봉 총액 / 한도">💵 ${sMoney(cbWages(W,c))} / ${sMoney(faPayCap(W,c))}</span></div>
   <div class="sqsorts"><button data-mview="find">🔎<span>찾기</span></button><button data-mview="short">⭐<span>관심 ${(W.me.short||[]).length}</span></button><button class="on" data-mview="free">🆓<span>자유계약</span></button>${MG_POS.map(k=>`<button class="${fp===k?"on":""}" data-mpos="${k}">${k==="all"?"전체":k==="gk"?"GK":CPOS[k].ab}</button>`).join("")}</div>
   <div class="sqgrid">${list.map(card).join("")||`<div class="dim" style="padding:24px;font-size:30px;text-align:center">🆓</div>`}</div></div>`;APP.note=null;mgPaint()}
{const _m=mgrMarket;mgrMarket=function(){const W=APP.W;if(APP.mview==="free")return faMarketFree();_m();const c=mgClub();if(!c)return;
  const so=document.querySelector("#mfc .sqsorts");if(so){const b=document.createElement("button");b.dataset.mview="free";b.innerHTML="🆓<span>자유계약</span>";const fav=so.querySelector('[data-mview="short"]');fav?fav.after(b):so.prepend(b)}
  if(!mgWin(W))return;for(const el of document.querySelectorAll("#mfc .mkc[data-pp]")){const p=W.players[el.dataset.pp];if(!p||!faLoanOK(W,c,p))continue;const acts=el.querySelector(".acts");if(!acts)continue;const can=faLoanCost(W,p,c)<=(c.budget||0)&&c.squad.length<20;
    const b=document.createElement("button");b.className="ib"+(can?" on":"");b.dataset.mloan=p.id;b.dataset.tip=`임대 · ${sMoney(faLoanCost(W,p,c))}`;b.textContent="🔁";if(!can)b.disabled=true;acts.prepend(b)}}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#mfc [data-mfree],#mfc [data-mloan]");if(!t||!APP.W)return;e.stopPropagation();e.preventDefault();
  if(t.dataset.mfree)return faSign(t.dataset.mfree);if(t.dataset.mloan)return faLoan(t.dataset.mloan)},true);
/* squad cards: a man on loan wears a 🔁 */
{const st=document.createElement("style");st.textContent=`#mfc .sqsorts [data-mview="free"]{white-space:nowrap}`;document.head.appendChild(st)}
/* a new world starts with some men already out of contract, so the poorest club has someone to call from week one */
{const _nw=wNewWorld;wNewWorld=function(seed,opt){const W=_nw(seed,opt),r=wRng((seed|0)+4242);W.usedNames=new Set(Object.values(W.players).map(p=>p.name));const P=["gk","df","df","cm","cm","wg","am","fw"];
  for(const c of Object.values(W.clubs)){if(r()>.4)continue;const p=wGenPlayer(r,W,c,P[Math.floor(r()*P.length)],c.lv-4+r()*6,23+Math.floor(r()*10),r()<.8?c.nat:undefined);p.club=null;p.freeS=0;p.freeW=17;delete p.contract}
  delete W.usedNames;return W}}

/* free men do not wait for the window: every week a few clubs with a hole call the best one that fits */
{const _we=sWeekEnd;sWeekEnd=function(W){const out=_we.apply(this,arguments);try{const r=wRng((W.seed|0)+W.season*733+W.week*41),pool=faPool(W).filter(p=>p.age<=34).sort((a,b)=>wOvr(b)-wOvr(a));if(!pool.length)return out;
  for(const c of Object.values(W.clubs)){if(c.mgr&&c.mgr.me&&W.mode==="manager")continue;if(r()>.07)continue;const nd=sNeed(W,c);if(!nd)continue;const p=pool.find(q=>!q.club&&q.pos===nd.pos&&wOvr(q)>=nd.cur+3&&wOvr(q)<=c.lv+6);if(!p)continue;
    p.contract={until:W.season+1+(p.age<30?1:0),wage:cbSal(p,c,W)};sMove(W,p,c,0,r)}}catch(e){console.error(e)}return out}}
