/* v124: one way to haggle, everywhere money changes hands.
   The other side has a number in mind (secret) and opens with another. Inside their number: done. A little outside: they move part of the way,
   and their patience runs down; at the end comes a last offer, take it or leave it. Far outside: they get up and leave.
   Their number comes from the situation (how much they need the deal, who owns the club, the player's pride), never from a dice roll on the answer. */
const NG_FACE=g=>g<=0?"😊":g<.07?"🙂":g<.14?"😐":"😠";
/* o: {mode:"pay"|"get" (I pay them / they pay me), ask (their opening), lim (their secret limit), tol, pat, rnd, unit, title, done(v)->node, fail(kind)->node, extra opts} */
function ngRun0(o){const R=v=>Math.max(o.rnd,Math.round(v/o.rnd)*o.rnd);let cur=o.cur0!=null?R(o.cur0):R(o.ask),pat=o.pat0??o.pat??3;const P0=o.pat??3;const lim=o.lim,tol=o.tol??.18,pay=o.mode==="pay";
  const gap=v=>pay?(lim-v)/lim:(v-lim)/lim;/* >0: outside their number */
  const unit=o.unit||"💰";
  const ask=(text,face)=>{const lo=pay?R(cur*.6):cur,hi0=pay?cur:R(cur*1.5),hi=pay&&o.cap?Math.max(lo,Math.min(hi0,R(o.cap))):hi0,v0=Math.min(hi,R(pay?cur*.9:cur*1.1));
    return{who:"R",html:`${text}${o.card||""}<div class="ngsl"><input type="range" id="ngsl" min="${lo}" max="${hi}" step="${o.rnd}" value="${v0}" data-base="${cur}" data-u="${unit}" style="--f:${(v0-lo)/(hi-lo||1)*100}%" oninput="ngSl(this)"><div class="ngv"><b id="ngv">${unit} ${sMoney(v0)}</b><small id="ngp">${Math.round(v0/cur*100)}%</small></div></div>`,
      chips:[`${unit} ${sMoney(cur)}`,face?face:"",`⏳ ${"●".repeat(Math.max(0,pat))}${"○".repeat(Math.max(0,P0-pat))}`,...(o.chips||[])].filter(Boolean),
      opts:[{tone:"제안",t:"💬 이 금액으로",go:()=>{const el=document.getElementById("ngsl");return offer(R(el?+el.value:v0))}},{tone:pay?"그대로":"수락",t:`${unit} ${sMoney(cur)}`,dis:o.cap&&pay&&cur>o.cap,go:()=>offer(cur)}].concat(o.extra||[],[{tone:"포기",t:"그만두기",go:()=>o.fail("quit",null,{cur,pat})}])}};
  const lastOffer=()=>{o.onState&&o.onState({cur,pat:0});const last=R(lim+(pay?o.rnd*.5:-o.rnd*.5));return{who:"R",html:`더는 ${pay?"못 내립니다":"못 올립니다"}. <b>${sMoney(last)}</b>, 마지막입니다.`,chips:[`${unit} ${sMoney(last)}`,"⏳ 마지막 제안"],opts:[
      {tone:"수락",t:`${unit} ${sMoney(last)}`,dis:o.cap&&pay&&last>o.cap,go:()=>o.done(last)},{tone:"거절",t:"그럼 됐습니다",go:()=>o.fail("last")}]}};
  const offer=v=>{const g=gap(v);
    if(g<=0||(pay?v>=cur:v<=cur))return o.done(pay?Math.min(v,cur):Math.max(v,cur));
    if(g>tol)return o.fail("insult",NG_FACE(g));
    pat--;if(pat<=0)return lastOffer();
    cur=R(pay?Math.max(lim,cur-(cur-v)*.45):Math.min(lim,cur+(v-cur)*.45));o.onState&&o.onState({cur,pat});
    return ask(pay?(g<.07?`조금만 더 올려 주시죠. <b>${sMoney(cur)}</b>.`:`그건 좀… <b>${sMoney(cur)}</b>은 돼야 합니다.`):(g<.07?`조금 많네요. <b>${sMoney(cur)}</b>까지는 드리죠.`:`그건 무리예요. <b>${sMoney(cur)}</b>까지만 됩니다.`),NG_FACE(g))};
  if(pat<=0)return lastOffer();
  return ask(o.title||`<b>${sMoney(cur)}</b>을 생각하고 있습니다.`,null)}

/* memory: an unfinished talk picks up where it stopped (and they are a little shorter with me); a broken one sours the relationship,
   a done deal warms it. Relationship m in -1..1 fades by 15% a week; it moves their number: sour -> up to 12% tighter, warm -> up to 5% softer */
function ngRelGet(W,k){const r=k&&(W.ngRel||{})[k];if(!r)return 0;return r.m*Math.pow(.85,Math.max(0,(W.season-r.s)*30+W.week-r.w))}
function ngRelAdd(W,k,d){if(!k)return;const R=W.ngRel||(W.ngRel={});R[k]={m:clamp(ngRelGet(W,k)+d,-1,1),s:W.season,w:W.week}}
function ngRun(o){const W=APP.W,S=W.ngSes||(W.ngSes={}),key=o.key,pay=o.mode==="pay";let ses=key&&S[key];if(ses&&(ses.s!==W.season||W.week-ses.w>3)){delete S[key];ses=null}
  const rel=ngRelGet(W,o.rel),k=pay?1+Math.max(0,-rel)*.12-Math.max(0,rel)*.05:1-Math.max(0,-rel)*.12+Math.max(0,rel)*.05;
  const relChip=rel<-.15?"😒 관계":rel>.15?"🤝 단골":"";
  const save=st=>{if(key)S[key]={cur:st.cur,pat:st.pat,s:W.season,w:W.week}};
  const q=Object.assign({},o,{lim:o.lim*k,onState:save,chips:[relChip,...(o.chips||[])].filter(Boolean),
    done:v=>{if(key)delete S[key];ngRelAdd(W,o.rel,.15);return o.done(v)},
    fail:(kind,face,st)=>{if(kind==="quit"){if(key&&st)S[key]={cur:st.cur,pat:st.pat,s:W.season,w:W.week};return o.fail("quit")}if(key)delete S[key];ngRelAdd(W,o.rel,kind==="insult"?-.4:-.2);return o.fail(kind,face)}});
  if(ses){q.cur0=ses.cur;q.pat0=ses.pat-1;save({cur:ses.cur,pat:ses.pat-1});q.title=`또 오셨네요. <b>${sMoney(ses.cur)}</b>에서 얘기하던 중이었죠.`;q.chips=["🔁",...q.chips]}
  return ngRun0(q)}

/* ===== manager: buying — the fee with their director, then the wage with his agent ===== */
mgrBidScene=function(pid){const W=APP.W,c=mgClub(),p=W.players[pid],from=W.clubs[p.club];if(!p||!from||!mgWin(W))return;const nb=W.me.noBid||{},wk=W.season*100+(sRd(W)<=2?1:10);if(nb[pid]===wk){APP.note=`✖ ${p.name}: 협상 결렬`;return mgrMarket()}
  const role=sExpectRole(W,p),key=role===2&&from.squad.map(id=>W.players[id]).filter(q=>q.pos!=="gk").sort((a,b)=>wOvr(b)-wOvr(a)).indexOf(p)<2,A=Math.round(cbAsk(W,from,p,role===2)*(key?1.3:1)),bud=Math.max(0,(c.budget||0)-cbSal(p)*.5);
  /* what they would really take: a fund sells, a rich owner holds, a club in debt or a man who wants out goes cheap */
  const ot=from.own&&from.own.type,lim=Math.round(A*clamp(.82+(ot==="fund"?-.08:ot==="tycoon"?.08:ot==="frugal"?-.03:0)+(key?.08:0)-(p.age>=30?.05:0)-((from.cash||0)<0?.12:0)-(p.wantOut?.14:0)+(pfHash(p.id+from.id+W.season)-.5)*.16,.62,1));
  const fail=kind=>{if(kind==="quit")return null;nb[pid]=wk;W.me.noBid=nb;wSave(W);return{who:"R",text:kind==="insult"?"그 금액이면 더 얘기할 게 없네요.":"아쉽지만 여기까지 하죠.",chips:["❌ 협상 결렬"],next:null}};
  scShow({bg:"office",L:mgMe(),R:mgDir(from),onClose:()=>{APP.tab==="market"?mgrMarket():mgrRender()},node:ngRun({mode:"pay",ask:A,lim,tol:.18,pat:3,rnd:100,unit:"💰",cap:bud,card:ngCard(W,p),key:"buy:"+p.id,rel:"c:"+from.id,
    title:`<b>${esc(p.name)}</b> ${appPosChip(p.pos)} · 이적료 <b>${sMoney(A)}</b>입니다.`,chips:[`💼 예산 ${sMoney(bud)}`,`📋 몸값 ${sMoney(sValue(p))}`],
    done:fee=>({who:"R",text:`${sMoney(fee)}. 합의했습니다. 선수 쪽과 얘기해 보세요.`,chips:["✅ 이적료 합의"],next:()=>{const oc=SCN.cur&&SCN.cur.onClose;scShow({bg:"office",L:mgMe(),R:mgAgent(p),onClose:oc,node:ngTerms(W,c,p,from,fee,role)});return SCN.cur.node}}),fail})})};
function ngTerms(W,c,p,from,fee,role){const ad=sAdaptStart(p,c),step=from.nat===c.nat?-1:ad>0?2:3,R=sRoleAt(W,c,p).role,up=c.lv-from.lv,want=cbSal(p,c,W)*(1.1+Math.max(0,-up)*.05+(R==="starter"?0:.15)),keen=up>=step||role===0||p.sulk,amb=(p.pers&&p.pers.amb)||50;
  const go=rk=>{if(rk==="starter"&&typeof trDoubt==="function"&&trDoubt(W,p))return{who:"R",text:"감독님 약속은 유명하던데요. 주전 보장은 못 믿겠습니다.",chips:["💔 신뢰 부족"],opts:[{tone:"로테이션",t:"그럼 로테이션으로",go:()=>go("rot")},{tone:"포기",t:"그만두기",go:()=>null}]};
    /* his number: a starting place is worth money to him, a step down costs, a proud or ambitious man wants more */
    const lim=want*(keen?1:1.3)*(rk==="starter"?(R==="starter"?.92:1.1):1)*(.9+amb/500),ask=lim*1.14;
    return ngRun({mode:"pay",ask,lim,tol:.15,pat:3,rnd:10,unit:"💵",card:ngCard(W,p),key:"terms:"+p.id,rel:"p:"+p.id,title:`${keen?"선수가 관심 있어요.":"솔직히 선수는 망설이고 있어요."} 연봉 <b>${sMoney(Math.round(ask/10)*10)}</b> 원합니다.`,chips:[`🎽 ${rk==="starter"?"주전 약속":"로테이션"}`,`💵 지금 ${sMoney(p.contract&&p.contract.wage||cbSal(p))}`],
      done:w=>({who:"R",text:"좋아요, 사인하죠.",chips:["🩺 메디컬 통과","✍️ 계약"],next:()=>{if(c.budget<fee)return{who:"L",text:"예산이 모자라요.",next:null};sMove(W,p,c,fee,wRng(W.week*31+W.season));p.contract.wage=w;p.promise={role:rk,s:W.season};W.me.xi=null;sChron(W,`영입: ${p.name} · ${sMoney(fee)}`,"✍️");wSave(W);return{who:"L",html:`${esc(p.name)}, 환영합니다!`,chips:[`💰 ${sMoney(fee)}`,`💵 ${sMoney(w)}`],next:null}}}),
      fail:k=>({who:"R",text:k==="insult"?"그 돈으로는 안 움직입니다.":"다른 데 알아보겠습니다.",chips:["❌ 결렬"],next:null})})};
  return{who:"R",html:`에이전트입니다. 역할부터 정하죠.`,chips:[`🎽 ${R==="starter"?"주전 경쟁 가능":"후보 위치"}`],opts:[{tone:"주전 약속",t:"🎽 주전으로 쓰겠습니다",go:()=>go("starter")},{tone:"로테이션",t:"🔄 기회는 주겠습니다",go:()=>go("rot")},{tone:"포기",t:"그만두기",go:()=>null}]}}

/* ===== manager: selling — they open, I ask; their ceiling is what they need and can pay ===== */
mgrBidTalk=function(i){const W=APP.W,bid=(W.mgrBids||[])[i];if(!bid)return;const p=W.players[bid.pid],b=W.clubs[bid.cid],c=mgClub();
  const end=()=>{W.mgrBids.splice(W.mgrBids.indexOf(bid),1);wSave(W)};
  const lim=Math.min(Math.max(bid.fee,(b.budget||0)-cbSal(p,b,W)*.5),Math.round(bid.fee*(1.12+pfHash(b.id+p.id+W.season)*.3+(p.age<=23?.08:0))));
  scShow({bg:"office",L:mgMe(),R:mgDir(b),onClose:()=>mgrHome(),node:ngRun({mode:"get",ask:bid.fee,lim,tol:.2,pat:3,rnd:100,unit:"💰",card:ngCard(W,p),key:"sell:"+p.id+b.id,rel:"c:"+b.id,
    title:`<b>${esc(p.name)}</b> ${appPosChip(p.pos)}을 데려가고 싶습니다. <b>${sMoney(bid.fee)}</b> 드리죠.`,chips:[`📋 몸값 ${sMoney(sValue(p))}`],
    extra:[{tone:"거절",t:"안 팝니다",go:()=>{end();p.morale=clamp(p.morale-(p.pers&&p.pers.amb>60?.08:.02),0,1);return{who:"R",text:"아쉽네요.",next:null}}}],
    done:fee=>{end();sMove(W,p,b,fee,wRng(W.week*41));c.budget=cbBudget(c);W.me.xi=null;sChron(W,`판매: ${p.name} → ${b.name} · ${sMoney(fee)}`,"💸");wSave(W);return{who:"R",text:"좋은 거래였어요.",chips:["✅ 이적 완료",`💰 ${sMoney(fee)}`],next:null}},
    fail:k=>{if(k==="quit")return null;end();if(p.pers&&p.pers.amb>60)p.morale=clamp(p.morale-.05,0,1);return{who:"R",text:k==="insult"?"그 금액은 말이 안 되네요. 없던 일로 하죠.":"그럼 여기까지 하죠.",chips:["❌ 결렬"],next:null}}})})};

/* ===== manager: keeping one of mine ===== */
mgrRenewTalk=function(pid){const W=APP.W,c=mgClub(),p=W.players[pid];if(!p)return;const base=cbSal(p,c,W),amb=(p.pers&&p.pers.amb)||50,loy=(p.pers&&p.pers.loy)||50,old=p.contract.wage||base,
  ask=Math.max(base,old)*(1+(amb-50)/250-(loy-50)/350+(wOvr(p)>c.lv?.1:0)),yrs=p.age<29?3:p.age<32?2:1,
  lim=ask*clamp(.84+(amb-50)/300-(loy-50)/400+((p.morale??.6)<.4?.06:0)+(p.rnUp||0),.72,1);
  const sign=w=>{p.contract.wage=w;p.contract.until=W.season+yrs;p.leaving=0;p.rnUp=0;wSave(W);return{who:"R",text:"좋습니다, 계약하죠.",chips:[`✍️ ${yrs}년 · 💵${sMoney(w)}`],next:null}};
  scShow({bg:"office",L:mgMe(),R:mgAgent(p),onClose:()=>{wSave(W);mgrHome()},node:ngRun({mode:"pay",ask,lim,tol:.15,pat:3,rnd:10,unit:"💵",card:ngCard(W,p),key:"rn:"+p.id,rel:"p:"+p.id,
    title:`<b>${esc(p.name)}</b> ${appPosChip(p.pos)} 재계약 원하면 연봉 <b>${sMoney(Math.round(ask/10)*10)}</b>, ${yrs}년입니다.`,chips:[`💵 지금 ${sMoney(old)}`,`💪 ${wOvr(p)}`,`🎂 ${p.age}`],
    extra:[{tone:"작별",t:"재계약 안 함",go:()=>{p.leaving=1;wSave(W);return{who:"R",text:"시즌 끝나면 떠나겠습니다.",chips:["👋 시즌 끝 자유계약"],next:null}}}],
    done:sign,fail:k=>{if(k==="quit")return null;p.morale=clamp((p.morale??.6)-.06,0,1);p.rnUp=(p.rnUp||0)+.05;return{who:"R",text:"그 금액이면 다른 데 알아보겠습니다.",chips:["❌ 결렬 · 다음 주 다시","📈 요구 ↑"],next:null}}})})};

/* ===== manager: a free agent — the longer nobody called, the lower his number ===== */
faSign=function(pid){const W=APP.W,c=mgClub(),p=W.players[pid];if(!p||p.club||!c)return;const ask=faWage(W,p,c),yrs=p.age<30?2:1;
  if(W.ngBan&&W.ngBan["fa:"+p.id]>W.week){APP.note=`📵 ${p.name}: 연락 안 받음`;return mgrMarket()}if(c.squad.length>=20){APP.note="✖ 선수단 20명";return mgrMarket()}if(!faWants(W,p,c)){APP.note=`✖ ${p.name}: 거절`;return mgrMarket()}
  const lim=ask*clamp(.93-Math.min(.2,faWeeks(W,p)/40)+(pfHash(p.id+"fa")-.5)*.06,.7,1);
  const room=faPayCap(W,c)-(faPayAfter(W,c,p,0));if(room<lim*.98){APP.note="💰 연봉 한도";return mgrMarket()}
  scShow({bg:"office",L:mgMe(),R:mgAgent(p),onClose:()=>{wSave(W);mgrMarket()},node:ngRun({mode:"pay",ask,lim,tol:.18,pat:3,rnd:10,unit:"💵",card:ngCard(W,p),key:"fa:"+p.id,rel:"p:"+p.id,cap:Math.min(room,(c.budget||0)/.3),
    title:`${p.age}살, 몸 상태 좋습니다. 연봉 <b>${sMoney(ask)}</b>, ${yrs}년이요.`,chips:[`🆓 ${faWeeks(W,p)}주`,`💵 한도 ${sMoney(Math.max(0,room))}`],
    done:w=>{const bonus=Math.round(w*.3);if(bonus>(c.budget||0))return{who:"L",text:"계약금이 모자라요.",next:null};p.contract={until:W.season+yrs,wage:w};sMove(W,p,c,0,wRng(W.week*53+W.season));c.budget=Math.max(0,(c.budget||0)-bonus);if(c.cash!=null)c.cash-=bonus;W.me.xi=null;sChron(W,`자유계약 영입: ${p.name}`,"🆓");
      return{who:"R",text:"계약서 주세요.",chips:[`🆓 ${p.name}`,`💵 ${sMoney(w)}`,`✍️ ${sMoney(bonus)}`],next:null}},
    fail:k=>{if(k==="quit")return null;(W.ngBan=W.ngBan||{})["fa:"+p.id]=W.week+2;return{who:"R",text:"다른 데 알아보겠습니다.",chips:["❌ 결렬","📵 다음 주까지"],next:null}}})})};

/* ===== player mode: a transfer — first what I ask for (a starting place or not), then the wage ===== */
tkNego=function(i,b,o){const W=APP.W,me=W.players[W.me.pid],base=cbSal(me,b,W),per=(W.pendWant&&W.pendWant[b.id])||sPerceived(W,b,me),want=clamp((per-(sNeed(W,b)||{cur:per-3}).cur)/8,.1,1);
  const dir={name:`${b.short} 단장`,sub:esc(b.name),look:scLook(b.id+"dir"),col:b.color};
  const go=st=>{const lim=base*(1+want*.5)*(st?.9:1);return ngRun({mode:"get",key:"metr:"+b.id+(st?"s":""),rel:"c:"+b.id,ask:base,lim,tol:.15,pat:3,rnd:10,unit:"💵",title:`연봉 <b>${sMoney(base)}</b>을 생각하고 있어요.`,chips:[`💰 이적료 ${sMoney(o.fee)}`,st?"🎽 주전 요구":"🔄 경쟁"],
    done:w=>{appCardAnswer(i,0);const p=W.players[W.me.pid];p.contract.wage=w;if(st)p.promise={role:"starter",s:W.season};wSave(W);return{who:"R",text:"좋습니다. 환영해요!",chips:[`✍️ 💵 ${sMoney(w)}`,st?"🎽 주전 약속":""].filter(Boolean),next:null}},
    fail:k=>{if(k==="quit")return null;W.cards[i]={type:"info",k:"이적 제안",text:"협상 결렬 · 제안 철회"};wSave(W);return{who:"R",text:k==="insult"?"그 조건은 말이 안 되네요. 없던 일로 하죠.":"여기까지 하죠.",chips:["❌ 결렬"],next:null}}})};
  scShow({bg:"office",L:tkMe(),R:dir,onClose:()=>appHome(),node:{who:"R",html:`${appBadge(b,22)} 우리 팀에 오면 어떤 자리를 원해요?`,chips:[`🔍 ${Math.round(per)}`],opts:[{tone:"주전 요구",t:"🎽 주전 보장해 주세요",go:()=>go(true)},{tone:"경쟁",t:"🔄 경쟁하겠습니다",go:()=>go(false)}]}});return SCN.cur.node};

/* ===== player mode: my own renewal — the club's ceiling is what I'm worth to them ===== */
lgContractScene=function(){const W=APP.W,me=W.players[W.me.pid],c=wMyClub(W),off=lgMyOffer(W),yrs=me.age<=27?3:me.age<=31?2:1;
  const want=clamp(.25+(wOvr(me)-c.lv)/20+(W.me.fame||0)*.5+(W.me.trust||.5)*.3,.05,.95),lim=off*(1+want*.35);
  const market=()=>{W.me.renew="no";wSave(W);return{who:"R",text:"아쉽네. 시즌 끝까지는 우리 선수야.",chips:["🚪 시즌 끝 자유계약"],next:null}};
  scShow({bg:"office",L:lgMe(W),R:lgDirector(W),onClose:()=>appHome(),node:ngRun({mode:"get",ask:off,lim,tol:.15,pat:3,rnd:10,unit:"💵",key:"mern",rel:"c:"+c.id,title:`계약이 이번 시즌까지지. 연봉 <b>${sMoney(off)}</b>, ${yrs}년.`,chips:[`📅 ${yrs}년`],
    extra:[{tone:"시장",t:"다른 팀도 알아볼게요",go:market}],done:w=>lgSign(W,w,yrs,w>off?"…알았어. 그만큼 해줘야 해.":null),
    fail:k=>{if(k==="quit")return null;W.me.trust=clamp((W.me.trust||.5)-.04,0,1);return{who:"R",text:"그건 어려워. 원래 조건이 최선이야.",chips:["🤝 감독 신뢰 ↓"],opts:[{tone:"수락",t:`원래 조건 💵 ${sMoney(off)}`,go:()=>lgSign(W,off,yrs)},{tone:"시장",t:"밖에서 알아볼게요",go:market}]}}})})};

function ngSl(el){const v=+el.value,b=+el.dataset.base,u=el.dataset.u;const V=document.getElementById("ngv"),P=document.getElementById("ngp");if(V)V.textContent=`${u} ${sMoney(v)}`;if(P)P.textContent=`${Math.round(v/b*100)}%`;el.style.setProperty("--f",`${(v-el.min)/(el.max-el.min||1)*100}%`)}
{const st=document.createElement("style");st.textContent=`#scene .ngsl{margin-top:14px;display:flex;align-items:center;gap:14px}
#scene .ngsl input{flex:1;-webkit-appearance:none;appearance:none;height:10px;border-radius:6px;background:linear-gradient(90deg,#ffd23f var(--f,50%),#d8d2e4 var(--f,50%));outline:none;cursor:pointer}
#scene .ngsl input::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;border-radius:50%;background:#ffd23f;border:3px solid #2a2340;box-shadow:0 2px 6px rgba(0,0,0,.35)}
#scene .ngsl input::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:#ffd23f;border:3px solid #2a2340}
#scene .ngv{display:flex;flex-direction:column;align-items:flex-end;min-width:96px;line-height:1.1}#scene .ngv b{font-size:18px;color:#2a2340}#scene .ngv small{color:#7a7090;font-size:12px}`;document.head.appendChild(st)}

/* the man on the table: who he is, how good (as far as my scouts can tell), what he did this season */
function ngCard(W,p){if(!p)return"";const kn=pfKnown(W,p),o=pfRange(W,p,"ovr",wOvr(p)),pot=pfRange(W,p,"pot",p.pot||wOvr(p)),s=p.s||{},nm=Object.fromEntries(CSTATS);
  const w=p.pos==="gk"?{ctl:3,com:2,pac:1,str:1}:Object.assign({},CW[p.pos]||{});const keys=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,6).map(e=>e[0]).filter(k=>p.st[k]!=null);
  const bar=k=>{const r=pfRange(W,p,k,p.st[k]),m=(r[0]+r[1])/2;return`<div class="ngst"><span>${esc(nm[k]||k)}</span><i><b style="width:${r[0]}%;background:${appStatCol(m)}"></b>${r[1]>r[0]?`<b class="rg" style="left:${r[0]}%;width:${r[1]-r[0]}%;background:${appStatCol(m)}"></b>`:""}</i><em style="color:${appStatCol(m)}">${pfRangeTxt(r)}</em></div>`};
  const arch=p.arch&&W_ARCH[p.arch]?`<span class="ngch">${W_ARCH[p.arch].i} ${esc(W_ARCH[p.arch].n)}</span>`:"";
  return`<div class="ngcard"><div class="ngtop">${appPosChip(p.pos)}<b>${appFlag(p.nat)} ${esc(p.name)}</b><span class="ngage">${p.age}살</span><span class="ngovr" style="color:${appStatCol((o[0]+o[1])/2)}">${pfRangeTxt(o)}</span><small class="ngpot">잠재</small>${pfStars(W,(pot[0]+pot[1])/2,!kn)}</div>
   <div class="ngrow">${arch}<span class="ngch">🏟️ ${s.apps||0}</span><span class="ngch">⚽ ${s.goals||0}</span><span class="ngch">🅰️ ${s.ast||0}</span><span class="ngch">⭐ ${s.apps?(s.rsum/s.apps).toFixed(1):"-"}</span>${kn?"":`<span class="ngch dim">🔍 ${Math.round(pfConf(W,p)*100)}%</span>`}<button class="ngpf" onclick="document.body.classList.add('ngpfo');pfOpen('p','${p.id}')">📋</button></div>
   <div class="ngsts">${keys.map(bar).join("")}</div></div>`}
{const st=document.createElement("style");st.textContent=`#pf{z-index:90}#scene .ngcard{margin-top:12px;padding:10px 12px;border-radius:12px;background:#f3eff9;color:#2a2340;text-align:left}
#scene .ngtop{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#scene .ngtop b{font-size:15px}#scene .ngage{color:#7a7090;font-size:13px}#scene .ngovr{margin-left:auto;font:700 22px Oswald,sans-serif}
#scene .ngrow{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0;align-items:center}#scene .ngch{font-size:12px;background:#fff;border-radius:8px;padding:2px 7px}#scene .ngch.dim{color:#8a8098}
#scene .ngpf{margin-left:auto;border:0;background:#2a2340;color:#fff;border-radius:8px;padding:3px 9px;cursor:pointer;font-size:13px}
#scene .ngsts{display:grid;grid-template-columns:1fr 1fr;gap:4px 14px}#scene .ngst{display:grid;grid-template-columns:62px 1fr 42px;align-items:center;gap:6px;font-size:12px}
#scene .ngst i{position:relative;height:6px;border-radius:4px;background:#ddd6e8}#scene .ngst i b{position:absolute;top:0;bottom:0;left:0;border-radius:4px}#scene .ngst i b.rg{opacity:.35}#scene .ngpot{color:#7a7090;font-size:11px}body.ngpfo #pf [data-pfa="bid"],body.ngpfo #pf [data-pfa="scout"]{display:none}#scene .ngst em{font-style:normal;font-weight:700;text-align:right;font-family:Oswald,sans-serif}
@media(max-width:600px){#scene .ngsts{grid-template-columns:1fr}}`;document.head.appendChild(st)}
{const _c=pfClose;pfClose=function(){document.body.classList.remove("ngpfo");return _c.apply(this,arguments)}}
