/* ---- 구단 사정: 재정 · 구단주 · 감독 · 포메이션 ----
   None of this touches the match engine directly. A club's situation reaches the pitch only through what people decide:
   the owner sets the money and the patience, the manager picks the shape and the men, and the shape decides who plays. */

/* owners: how much of the club's money they let the manager spend, what they put in themselves, how they sell, how long they wait */
const CB_OWN={
  tycoon:{n:"재벌 구단주",ico:"💰",spend:.9,inj:.35,sell:1.5,pat:.25,amb:-2,desc:"돈은 아낌없이, 인내심은 없음"},
  local:{n:"지역 유지",ico:"🏛️",spend:.6,inj:.06,sell:1.3,pat:.6,amb:0,desc:"무난하게 · 꾸준히"},
  fund:{n:"투자 펀드",ico:"📈",spend:.5,inj:0,sell:1,pat:.45,amb:0,desc:"좋은 값이면 누구든 판다"},
  frugal:{n:"짠돌이 구단주",ico:"🧮",spend:.3,inj:0,sell:1.2,pat:.75,amb:2,desc:"흑자가 먼저"},
  fans:{n:"시민 구단",ico:"🧣",spend:.55,inj:0,sell:1.4,pat:.85,amb:1,desc:"유스와 팬이 먼저 · 오래 기다림"}};
const CB_OWNW={tycoon:.12,local:.36,fund:.16,frugal:.18,fans:.18};

/* salary for a season, from how good he is: a club's wage bill is most of what it spends */
function cbSal(p,c,W){const b=Math.round(Math.pow(Math.max(6,wOvr(p)-35),2)*.95);return c&&W?Math.round(b*cbPayK(W,c)):b}
/* what a club can pay: wages follow the money a club takes in (about 80% of TV, gate and an average prize), so the same player earns less in a small league and a relegated club's new contracts shrink */
function cbPayK(W,c){const L=wLeague(W,c.league);if(!L)return 1;const rev=cbTV(L)*1.15+cbGate(c);let base=0;for(const id of c.squad){const p=W.players[id];if(p)base+=Math.pow(Math.max(6,wOvr(p)-35),2)*.95}return clamp(.8*rev/Math.max(1,base),.35,1.6)}
/* what a club earns in a season: the league's TV money, the gate (how good the club is and how many follow it) and prize money by place */
function cbTV(L){return Math.round(Math.pow(Math.max(5,wLeagueLv(L.nat,L.tier)-35),2)*8)}
function cbGate(c){return Math.round(Math.pow(Math.max(5,c.lv-35),2)*4*(.6+.8*(c.fans??.5)))}
function cbPrize(L,rank){return Math.round(cbTV(L)*.3*(9-rank)/9)}
function cbWages(W,c){let s=0;for(const id of c.squad){const p=W.players[id];if(p)s+=(p.contract&&p.contract.wage)||cbSal(p)}return s}

function cbPickOwn(r){let u=r();for(const k in CB_OWNW){u-=CB_OWNW[k];if(u<=0)return k}return "local"}
function cbNewOwner(r,W,c){const t=cbPickOwn(r),O=CB_OWN[t];return{type:t,name:wName(r,W.usedNames||new Set(),r()<.85?c.nat:wPick(r,["EN","US","SA","CN","QA","DE"].filter(n=>NM_NATS[n]))),pat:clamp(O.pat+(r()-.5)*.2,.1,.95),mood:.6}}

/* managers: two shapes they know, a way of playing, how much they trust youth and how much they pick on form, and how good a coach they are */
function cbNewMgr(r,W,c,q){const s1=wPick(r,W_SHAPES);let s2=wPick(r,W_SHAPES);for(let k=0;k<6&&s2===s1;k++)s2=wPick(r,W_SHAPES);
  const nat=r()<.75?c.nat:wForeign(r,c.nat,c.lv);return{name:wName(r,W.usedNames||new Set(),nat),nat,age:36+Math.floor(r()*28),shapes:[s1,s2],phil:wPick(r,W_PHIL),
    youth:Math.round(r()*100)/100,form:Math.round(r()*100)/100,q:Math.round(clamp((q??c.lv)+(r()-.5)*14,35,95)),since:W.season,sw:W.week}}

/* every club gets an owner, a manager and books. Safe to call on an old save: only what is missing is made */
function cbInit(W){if(typeof wPersFill==="function")wPersFill(W);const r=wRng((W.seed|0)^0x3c3c+(W.season|0));let made=0;
  for(const c of Object.values(W.clubs)){
    if(!c.own){c.own=cbNewOwner(r,W,c);made++}
    if(!c.mgr){c.mgr=cbNewMgr(r,W,c);/* a club that already has its own way of playing keeps it: the manager is the one who brought it */c.mgr.shapes[0]=c.shape;c.mgr.phil=c.phil;c.mgr.since=W.season-Math.floor(r()*4);c.mgr.keepTac=!!(c.tac||c.pi)}
    if(c.fans==null)c.fans=Math.round(clamp(.5+(c.lv-wLeagueLv(c.nat,(wLeague(W,c.league)||{tier:1}).tier))/12+(r()-.5)*.3,.1,.95)*100)/100;
    if(c.cash==null){c.cash=Math.round(Math.pow(Math.max(1,c.lv-40),2)*20);c.fin={s:W.season,inF:0,outF:0}}
    for(const id of c.squad){const p=W.players[id];if(p&&p.contract&&!p.contract.v3){p.contract.wage=cbSal(p,c,W);p.contract.v2=p.contract.v3=1}}}
  if(made)for(const L of W.leagues)cbTargets(W,L);
  for(const c of Object.values(W.clubs))if(c.budget==null||made)c.budget=cbBudget(c);
  return made}

/* the owner's target: where the club's level says it should finish, moved by how ambitious he is */
/* the places that go down: the bottom two, when there is a division below */
function cbDrop(W,L){return W.leagues.some(x=>x.nat===L.nat&&x.tier===L.tier+1)?2:0}
function cbSafe(W,L){return L.clubs.length-cbDrop(W,L)}
/* the target: where the club's money puts it, nudged by the owner's ambition, and never worse than staying up - no owner signs off on relegation */
function cbTargets(W,L){const ord=L.clubs.slice().sort((a,b)=>W.clubs[b].lv-W.clubs[a].lv),safe=cbSafe(W,L);ord.forEach((id,i)=>{const c=W.clubs[id];c.own.target=clamp(i+1+CB_OWN[c.own.type].amb,1,Math.min(safe,L.clubs.length-2));c.own.exp=i+1})}
function cbGoalName(W,c){const L=wLeague(W,c.league),t=c.own.target,n=L?L.clubs.length:10;return t===1?"우승":t<=3?"상위권":L&&t>=cbSafe(W,L)?"잔류":t<=Math.ceil(n/2)?"중상위":"중위권"}
/* what the manager may spend this window: the share of the club's cash its owner lets go, and nothing when the books are in the red */
function cbBudget(c){const O=CB_OWN[c.own?c.own.type:"local"];return c.cash>0?Math.round(c.cash*O.spend):0}
function cbCrisis(c){return c.cash<0}

/* the manager's shape this week: of the two he knows, the one his fit men play best in. A first choice has to be clearly worse before he leaves it */
function cbShapeScore(W,c,sh){const keep=c.shape;c.shape=sh;const L=sPickXI(W,c.id,{lite:1});c.shape=keep;const S=sShape({shape:sh});let s=0;L.slots.forEach((p,i)=>{if(p)s+=sSlotVal(p,S[i].pos)*sCond(p)});return s}
function cbPickShape(W,c){const m=c.mgr;if(!m||m.me)return false;const a=cbShapeScore(W,c,m.shapes[0]),b=cbShapeScore(W,c,m.shapes[1]),want=b>a+6?m.shapes[1]:m.shapes[0];if(want!==c.shape){const from=c.shape;c.shape=want;return from}return false}

/* how the owner feels about the manager, each week from mid-season: where they stand against the target, weighed by his patience */
/* the owner's week: where we stand against the target, the drop zone (it hurts whatever the target), the last five games.
   He sacks when his patience runs out: mood on the floor and clearly short of the target, or stuck in the drop zone, or a team that has stopped winning */
function cbOwnerWeek(W,L,T){const n=T.length,safe=cbSafe(W,L),dz=cbDrop(W,L)>0;T.forEach((x,i)=>{const c=W.clubs[x.id];if(!c.own||!c.mgr)return;const pos=i+1,gap=pos-c.own.target,played=x.w+x.d+x.l,pat=c.own.pat;
  const l5=(x.last||[]).slice(-5),p5=l5.reduce((a,r)=>a+(r==="W"?3:r==="D"?1:0),0),ppg=played?(x.pts/played):1.5;
  let d=gap<=0?.03:-.025*gap*(1-pat);
  if(played>=4&&pos>n-2)d-=(dz&&pos>safe?.04:.025)*(1-pat*.5);/* the bottom two: the drop zone, or the foot of a league with nowhere to fall - no owner likes it */
  if(played>=8&&ppg<.6)d-=.02*(1-pat*.3);
  if(l5.length>=5)d+=p5>=10?.02:p5<=1?-.035*(1-pat*.4):0;
  if(c.own.type==="fans"&&played>=3){/* a fans' club loves its own: two or more regulars aged 21 or under keep the stands patient */const yg=c.squad.map(id=>W.players[id]).filter(p=>p&&p.age<=21&&p.s.apps>=played*.6).length;if(yg>=2)d+=.012*Math.min(3,yg-1)}
  c.own.mood=clamp(c.own.mood+d,0,1);c.own.p5=p5;
  const fresh=(W.season-c.mgr.since)*20+(W.week-(c.mgr.sw||1))<8;if(played<6||fresh)return;
  const why=gap>=2+Math.round(pat*4)&&c.own.mood<.18?`리그 ${pos}위 · 목표 ${c.own.target}위`:dz&&pos>safe&&c.own.mood<.12?`리그 ${pos}위 · 강등권`:played>=8&&ppg<.45&&c.own.mood<.15||played>=10&&ppg<.3&&c.own.mood<.35?`${x.w}승 ${x.d}무 ${x.l}패`:null;
  if(why)cbSack(W,c,why)})}

/* a manager sacked: the owner brings in another of about the club's level (a tycoon pays for a better one), who brings his own shapes */
function cbSack(W,c,why){const r=wRng((W.seed|0)+W.season*733+W.week*97+(parseInt(c.id.slice(1))||0));const old=c.mgr,O=CB_OWN[c.own.type];if(old&&old.me&&W.me){/* it is me who is sacked */W.me.fired={cid:c.id,why,s:W.season,wk:W.week};W.me.club=null;(W.me.hist=W.me.hist||[]).push({s:W.season,cid:c.id,fired:why});sChron(W,`${c.name} 경질 · ${why}`,"🚪")}
  const nm=cbNewMgr(r,W,c,c.lv+(c.own.type==="tycoon"?6:c.own.type==="frugal"?-4:0));c.mgr=nm;c.tac=null;c.pi=null;c.phil=nm.phil;c.own.mood=.55;
  const from=c.shape;cbPickShape(W,c);if(c.shape===from&&nm.shapes[0]!==from)c.shape=nm.shapes[0];
  (c.mgrHist=c.mgrHist||[]).push({name:old.name,from:old.since,to:W.season,why});if(c.mgrHist.length>6)c.mgrHist.shift();
  sNews(W,`${c.name}, ${old.name} 감독 경질 (${why}) · 후임 ${nm.name}`,c.id);
  if(W.me&&W.me.club===c.id&&!old.me){W.me.trust=.45;(W.cbCards=W.cbCards||[]).push({k:"감독 교체",ico:"🔄",text:`${old.name} ➜ ${nm.name} ${NM_NATS[nm.nat]?NM_NATS[nm.nat].f:""} · ${nm.shapes[0]} / ${nm.shapes[1]}`});sChron(W,`감독 교체: ${old.name} → ${nm.name}`,"🔄")}}

function cbMgrTraits(m){const t=[];if(m.youth>=.7)t.push("유망주 기용");else if(m.youth<=.25)t.push("베테랑 선호");if(m.form>=.7)t.push("폼 중시");else if(m.form<=.25)t.push("이름값 중시");t.push(CPHIL[m.phil]?CPHIL[m.phil].n:m.phil);return t}

/* the manager's eye when he picks: young men get a little more (or less) of his trust, and how much the last few games count is his own */
function cbPickAdj(c,p){const m=c&&c.mgr;if(!m)return 0;let v=0;if(p.age<=21)v+=(m.youth-.5)*6;else if(p.age>=31)v-=(m.youth-.5)*3;return v}
function cbFormK(c){const m=c&&c.mgr;return m?.4+1.6*m.form:1.2}
/* coaching: a better coach brings players on a little faster */
function cbCoach(c){const m=c&&c.mgr;return m?.9+.2*clamp((m.q-40)/50,0,1):1}

/* a week: each manager settles his shape for the coming game; from the sixth week the owners start counting */
function cbWeek(W){for(const c of Object.values(W.clubs)){const from=cbPickShape(W,c);if(from&&W.me&&W.me.club===c.id){(W.cbCards=W.cbCards||[]).push({k:"포메이션",ico:"📋",text:`${from} ➜ ${c.shape}`})}}
  if(sRd(W)>=6)for(const L of W.leagues)cbOwnerWeek(W,L,wTable(W,L.id))}

/* the books at the end of a season: TV, gate, prize money and the owner's money in; wages out (fees were counted when they were paid).
   The crowd follows results against what was expected, and the owner gives his verdict on the manager */
function cbSeasonEnd(W){const out={};for(const L of W.leagues){const T=wTable(W,L.id);T.forEach((x,i)=>{const c=W.clubs[x.id];if(!c.own)return;const O=CB_OWN[c.own.type],tv=cbTV(L),gate=cbGate(c),prize=cbPrize(L,i),wages=cbWages(W,c),inj=Math.round((tv+gate)*O.inj),f=c.fin||{};
    c.cash=Math.round(c.cash+tv+gate+prize+inj-wages);c.finLast={s:W.season,tv,gate,prize,inj,wages,inF:f.inF||0,outF:f.outF||0,cash:c.cash};c.fin={s:W.season+1,inF:0,outF:0};
    c.fans=Math.round(clamp(c.fans+((c.own.exp||5)-(i+1))*.015+(i===0?.05:0),.05,1)*100)/100;
    if(c.cash<0)sNews(W,`${c.name} 재정 적자 · 다음 이적 시장에서 선수 판매 압박`,c.id);
    const gap=(i+1)-c.own.target,fresh=(W.season-c.mgr.since)*20+(W.week-(c.mgr.sw||1))<10;out[c.id]=gap;
    const down=cbDrop(W,L)>0&&i+1>cbSafe(W,L);/* relegation: most owners change the manager, the patient ones sometimes keep him */
    if(!fresh&&gap>=2+Math.round(c.own.pat*3))cbSack(W,c,`시즌 ${i+1}위 · 목표 ${c.own.target}위`);
    else if(!fresh&&down&&pfHash(c.id+"rel"+W.season)>c.own.pat*.6+c.own.mood*.3)cbSack(W,c,`강등 · 시즌 ${i+1}위`);
    else if(!fresh&&!down&&i+1===T.length&&pfHash(c.id+"last"+W.season)>c.own.pat*.5+c.own.mood*.4)cbSack(W,c,`시즌 꼴찌`);/* the foot of the table, even with nowhere to fall */
    else if(gap<=-2){c.own.mood=clamp(c.own.mood+.2,0,1)}
    /* contracts that run out are renewed at what he is worth now */
    const mine=c.mgr&&c.mgr.me&&W.mode==="manager";for(const id of c.squad.slice()){const p=W.players[id];if(!p||!p.contract)continue;if(mine&&(p.leaving||p.contract.until<=W.season)){c.squad=c.squad.filter(x=>x!==id);p.club=null;p.leaving=0;(W.cbCards=W.cbCards||[]).push({ico:"👋",k:"자유계약",text:p.name});if(typeof sChron==="function")sChron(W,`자유계약으로 떠남: ${p.name}`,"👋");continue}if(p.contract.until<=W.season){p.contract.until=W.season+(p.age<30?3:1);p.contract.wage=cbSal(p,c,W)}}})}
  return out}
/* a new season: targets from the new pecking order, the window's money, each manager's shape */
function cbSeasonStart(W){for(const L of W.leagues)cbTargets(W,L);for(const c of Object.values(W.clubs))if(c.own)c.own.mood=Math.round((.55+(c.own.mood-.55)*.4)*100)/100;/* a new season, new expectations: last year's credit (or blame) carries over only in part */for(const c of Object.values(W.clubs)){c.budget=cbBudget(c);cbPickShape(W,c)}
  if(W.me){const c=wMyClub(W);if(c&&c.own)(W.cbCards=W.cbCards||[]).push({k:"구단주",ico:CB_OWN[c.own.type].ico,text:`🎯 ${c.own.target}위 이내 · ${c.cash<0?"🔻 적자":`💰 ${sMoney(c.budget)}`}`})}}

/* what a selling club asks: a fund sells anyone at his value, others want more for a man who starts; a club in the red takes what it can get */
function cbAsk(W,from,p,isStarter){const v=sValue(p);if(!from||!from.own)return v;if(cbCrisis(from))return Math.round(v*.85);return Math.round(v*(isStarter?CB_OWN[from.own.type].sell:1))}
