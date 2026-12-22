"use strict";
/* ===== 감독의 삶 (v120): 일자리 시장, 기자회견, 주중 사건, 내 선수에게 오는 제안 =====
   원칙: 결과 숫자를 만지지 않는다. 사람의 반응(구단주 기분·팬·선수 사기·자신감·논란·명성·돈)만 움직이고,
   경기에는 엔진 입력(자신감·압박 지시)으로만 닿는다. 상황은 내가 실제로 한 일(라인업·이적·결과)에서 읽는다. */

/* ---------- small effect helpers: each returns a short chip ---------- */
function mzC(){return typeof mgClub==="function"?mgClub():null}
function mzSquad(c){return c?c.squad.map(id=>APP.W.players[id]).filter(Boolean):[]}
function mzMor(ps,d){for(const p of ps)p.morale=clamp((p.morale??.6)+d,0,1);return d>0?"😊 사기 ↑":"😞 사기 ↓"}
function mzOwn(d){const c=mzC();if(c&&c.own)c.own.mood=clamp(c.own.mood+d,0,1);return d>0?"🏛️ 입지 ↑":"🏛️ 입지 ↓"}
function mzFans(d){const c=mzC();if(c)c.fans=clamp((c.fans??.5)+d,.05,1);return d>0?"🧣 팬 ↑":"🧣 팬 ↓"}
function mzHeat(d){const W=APP.W;W.me.heat=clamp((W.me.heat||0)+d,0,1);return d>0?"🔥 논란 ↑":"🧊 논란 ↓"}
function mzRep(d){const W=APP.W;W.me.rep=clamp((W.me.rep||0)+d,0,100);return d>0?"⭐ 명성 ↑":"⭐ 명성 ↓"}
function mzCash(d){const c=mzC();if(c){c.cash=Math.round((c.cash||0)+d);if(typeof cbBudget==="function")c.budget=Math.min(c.budget||0,cbBudget(c))}return d>0?`💰 +${sMoney(d)}`:`💸 ${sMoney(-d)}`}
/* the next match: my side's nerve, theirs, how hard they come at us (engine inputs) */
function mzPre(k,v){const W=APP.W;W.me.pre=W.me.pre||{};W.me.pre[k]=(W.me.pre[k]||0)+v;return{conf:v>0?"💪 다음 경기 자신감 ↑":"😰 다음 경기 자신감 ↓",oconf:v<0?"🧠 상대 흔들림":"😤 상대 자신감 ↑",opress:"🔥 상대 압박 ↑"}[k]}
function mzEnd(text,chips){return{who:"L",text,chips,next:null}}

/* ---------- what happened: read from my lineup and results, kept for the press and the week's events ---------- */
function mzCtx(W){const c=mzC();if(!c)return null;const L=wLeague(W,c.league),T=wTable(W,c.league),row=T.find(t=>t.id===c.id)||{last:[]},pos=T.findIndex(t=>t.id===c.id)+1;
  const fx=W.fixtures.filter(f=>f.comp===c.league&&f.g&&(f.h===c.id||f.a===c.id)).sort((a,b)=>a.wk-b.wk),last=fx.map(f=>{const gf=f.h===c.id?f.g[0]:f.g[1],ga=f.h===c.id?f.g[1]:f.g[0];return gf>ga?"W":gf<ga?"L":"D"}),streak=(ch)=>{let n=0;for(let i=last.length-1;i>=0&&last[i]===ch;i--)n++;return n};
  const safe=typeof cbSafe==="function"?cbSafe(W,L):T.length-2,drop=typeof cbDrop==="function"?cbDrop(W,L)>0:true;
  return{c,L,T,pos,n:T.length,safe,dz:drop&&pos>safe&&(row.w+row.d+row.l)>=3,played:row.w+row.d+row.l,wS:streak("W"),lS:streak("L"),unb:(()=>{let n=0;for(let i=last.length-1;i>=0&&last[i]!=="L";i--)n++;return n})(),
    target:c.own.target,mood:c.own.mood,heat:W.me.heat||0,rep:W.me.rep||0,lu:W.me.lu||{},sold:W.me.soldStar,fans:c.fans??.5}}
/* my lineup in the match just played: keeper out of goal, an outfielder in it, kids */
function mzLineupFacts(W,M){const c=mzC();if(!c||!M)return;const mine=M.ps.filter(p=>p.t===0&&p.pid&&!p.subIn),gk=mine.find(p=>p.gk),wp=id=>W.players[id];
  const gkOut=gk&&wp(gk.pid)&&wp(gk.pid).pos!=="gk",kUp=mine.some(p=>!p.gk&&wp(p.pid)&&wp(p.pid).pos==="gk"),kids=mine.filter(p=>wp(p.pid)&&wp(p.pid).age<=19).length,age=mine.reduce((a,p)=>a+((wp(p.pid)||{}).age||25),0)/Math.max(1,mine.length);
  const lu={gkOut,kUp,kids,age:Math.round(age*10)/10,weird:(gkOut||kUp)};W.me.lu=lu;if(lu.weird){W.me.weirdN=(W.me.weirdN||0)+1;mzHeat(.08)}}

/* ---------- the press conference after a match: one question from what happened, then maybe a follow-up ---------- */
function mzPressQ(W,A,x){const f=A.f,c=x.c,home=f.h===c.id,gf=home?f.g[0]:f.g[1],ga=home?f.g[1]:f.g[0],opp=cuClub(W,home?f.a:f.h),on=opp?opp.short||opp.name:"상대",lu=W.me.lu||{},sq=mzSquad(c),kids=sq.filter(p=>p.age<=19);
  const Q=[],PQ=W.me.pq||(W.me.pq={}),now=W.season*100+sRd(W);const add=(w,q,id)=>{if(w<=0)return;if(id&&PQ[id]&&now-PQ[id]<5)w*=.08;q.id=id;Q.push([w,q])};
  /* the lineup itself is the story */
  add(lu.gkOut?9:0,{t:`골문에 필드 선수를 세운 이유가 뭡니까?`,o:[
    {tone:"전술",t:"빌드업 실험입니다",go:()=>mzEnd("전술 실험… 기사 제목이 벌써 보이네요.",[mzRep(-2),mzHeat(.08)])},
    {tone:"농담",t:"키퍼보다 발밑이 좋아서요",go:()=>mzEnd("기자석에서 웃음이 터졌습니다.",[mzHeat(.12),mzFans(.02)])},
    {tone:"사과",t:"제 판단 실수였습니다",go:()=>{W.me.weirdN=Math.max(0,(W.me.weirdN||0)-1);return mzEnd("짧게 고개를 숙였습니다.",[mzHeat(-.1),mzOwn(.03)])}},
    {tone:"침묵",t:"노코멘트",go:()=>mzEnd("질문이 쏟아졌지만 일어섰습니다.",[mzHeat(.05)])}]},"gk");
  add(lu.kUp&&!lu.gkOut?6:0,{t:`키퍼가 최전방에 섰는데요?`,o:[
    {tone:"자신감",t:"키도 크고 손도 쓰잖아요",go:()=>mzEnd("…손은 박스 안에서만 됩니다만.",[mzHeat(.1)])},
    {tone:"전술",t:"타깃맨이 필요했습니다",go:()=>mzEnd("다음 경기도 그렇게 갑니까?",[mzRep(-1),mzHeat(.05)])},
    {tone:"사과",t:"다신 안 그러겠습니다",go:()=>mzEnd("구단주 표정이 풀렸다는 소문입니다.",[mzOwn(.04),mzHeat(-.06)])}]},"kup");
  add(lu.kids>=3?5:0,{t:`선발 평균 ${lu.age}살, 유스를 ${lu.kids}명이나 썼습니다.`,o:[
    {tone:"철학",t:"이 클럽의 미래에 투자합니다",go:()=>mzEnd("팬들 반응이 좋습니다.",[mzFans(.03),mzMor(kids,.05),mzOwn(gf>=ga?.02:-.02)])},
    {tone:"현실",t:"쓸 선수가 이것뿐입니다",go:()=>mzEnd("구단주 저격으로 들리는데요?",[mzOwn(-.05),mzHeat(.05),mzMor(kids,-.03)])},
    {tone:"칭찬",t:`오늘 아이들 ${gf>=ga?"최고였습니다":"배운 게 많을 겁니다"}`,go:()=>{for(const p of kids)p.conf=clamp((p.conf||0)+.2,-1,1);return mzEnd("유스 선수들 얼굴이 밝아졌습니다.",["💪 유스 자신감 ↑"])}}]},"kids");
  /* the result */
  add(ga-gf>=4?8:0,{t:`${gf}:${ga} 대패입니다. 사퇴할 생각은 없나요?`,o:[
    {tone:"버팀",t:"이 팀을 포기하지 않습니다",go:()=>mzEnd("단호했습니다.",[mzMor(sq,.02)])},
    {tone:"책임",t:"전부 제 책임입니다",go:()=>mzEnd("선수들을 감쌌습니다.",[mzOwn(.03),mzMor(sq,.03)])},
    {tone:"선수 탓",t:"뛰는 건 선수들입니다",go:()=>mzEnd("라커룸 분위기가 차가워졌습니다.",[mzMor(sq,-.06),mzHeat(.08)])},
    {tone:"심판 탓",t:"오늘 판정 보셨죠?",go:()=>mzEnd("연맹이 발언을 들여다본다고 합니다.",[mzHeat(.12),mzCash(-Math.round(Math.max(30,(c.cash||0)*.01)))])},
    {tone:"농담",t:"공이 둥근 게 문제죠",go:()=>mzEnd("팬들은 웃지 않았습니다.",[mzFans(-.03),mzHeat(.06)])}]},"rout");
  add(gf-ga>=3?5:0,{t:`${gf}:${ga} 완승입니다. ${on} 상대로 뭐가 통했나요?`,o:[
    {tone:"겸손",t:"선수들이 준비한 대로 했습니다",go:()=>mzEnd("담백한 답이었습니다.",[mzMor(sq,.03)])},
    {tone:"도발",t:`${on}은 생각보다 약했어요`,go:()=>{(W.me.grudge=W.me.grudge||{})[opp?opp.id:""]=W.season;return mzEnd(`${on} 쪽이 발끈했습니다. 다음 맞대결이 뜨겁겠네요.`,[mzHeat(.1),mzFans(.02),"⚔️ 다음 맞대결 상대 압박 ↑"])}},
    {tone:"전술가",t:"하프타임 수정이 먹혔죠",go:()=>mzEnd("감독 능력에 대한 기사가 나옵니다.",[mzRep(1)])}]},"win");
  add(f.pen?7:0,{t:`승부차기 끝에 ${(f.win===c.id)?"이겼습니다":"졌습니다"}. 키커 순서는 누가 정했죠?`,o:[
    {tone:"책임",t:"제가 정했습니다",go:()=>mzEnd(f.win===c.id?"신의 한 수라는 평입니다.":"비판은 감독 몫이 됐습니다.",[f.win===c.id?mzRep(1):mzOwn(-.02)])},
    {tone:"운",t:"승부차기는 복권이에요",go:()=>mzEnd("고개를 끄덕이는 기자도 있었습니다.",[])},
    {tone:"감싸기",t:"실축한 선수 탓 아닙니다",go:()=>mzEnd("선수단이 감독 편이 됐습니다.",[mzMor(sq,.04)])}]},"pen");
  add(x.lS>=3?6:0,{t:`${x.lS}연패입니다. 라커룸에서 무슨 말을 했나요?`,o:[
    {tone:"분노",t:"테이블 하나 날아갔습니다",go:()=>{for(const p of sq)p.morale=clamp(p.morale+((p.pers&&p.pers.prof||50)>60?.03:-.05),0,1);return mzEnd("헤어드라이어 소문이 돌기 시작했습니다.",["💪 프로 선수 ↑","😠 나머지 ↓",mzHeat(.06)])}},
    {tone:"차분",t:"하나만 이기면 됩니다",go:()=>mzEnd("담담했습니다.",[mzPre("conf",.1)])},
    {tone:"팬에게",t:"팬들께 죄송합니다",go:()=>mzEnd("팬 게시판이 조금 누그러졌습니다.",[mzFans(.03),mzHeat(-.04)])}]},"ls");
  add(x.wS>=3?5:0,{t:`${x.wS}연승! 우승 얘기 해도 됩니까?`,o:[
    {tone:"겸손",t:"한 경기씩 갑니다",go:()=>mzEnd("뻔하지만 안전한 답이었습니다.",[])},
    {tone:"야망",t:"우승 못 할 이유가 없죠",go:()=>{c.own.target=Math.max(1,c.own.target-1);return mzEnd("구단주가 기사를 스크랩했다고 합니다.",[mzFans(.04),"🎯 목표 ↑",mzPre("conf",.1)])}},
    {tone:"견제",t:"진짜 상대는 따로 있어요",go:()=>mzEnd("라이벌 감독이 답변을 준비한다는 소식입니다.",[mzHeat(.05)])}]},"ws");
  add(x.sold&&x.sold.s===W.season&&sRd(W)-x.sold.rd<=4&&ga>gf?6:0,{t:`${(x.sold||{}).name}를 팔고 나서 졌습니다. 후회 없나요?`,o:[
    {tone:"확신",t:"그 돈으로 더 큰 그림을 그립니다",go:()=>mzEnd("구단주는 흡족했습니다.",[mzOwn(.03),mzFans(-.03)])},
    {tone:"인정",t:"솔직히 아쉽습니다",go:()=>mzEnd("구단 프런트가 불편해합니다.",[mzOwn(-.04),mzFans(.02)])},
    {tone:"농담",t:"걔 없이도 지는 건 잘해요",go:()=>mzEnd("팬들이 머리를 감쌌습니다.",[mzHeat(.1),mzFans(-.04)])}]},"sold");
  add(x.dz?4:0,{t:`강등권입니다. 구단주와 얘기는 나눴나요?`,o:[
    {tone:"신뢰",t:"구단주님은 저를 믿습니다",go:()=>mzEnd(c.own.mood>.4?"구단주 측도 부인하지 않았습니다.":"구단주 측은 답하지 않았습니다.",[c.own.mood>.4?mzOwn(.02):mzHeat(.06)])},
    {tone:"압박",t:"선수 보강이 필요합니다",go:()=>mzEnd("공개적인 보강 요구입니다.",[mzOwn(-.04),c.own.type==="tycoon"?(c.budget=Math.round((c.budget||0)*1.15),"💰 예산 ↑"):mzHeat(.04)])},
    {tone:"생존",t:"끝까지 살아남겠습니다",go:()=>mzEnd("짧고 단단했습니다.",[mzPre("conf",.08)])}]},"dz");
  /* nothing special: the ordinary question */
  const out=gf>ga?"w":gf<ga?"l":"d";
  add(1,{t:out==="w"?`${on}전 승리, 비결이 뭔가요?`:out==="l"?`${on}전 패배, 어떻게 보세요?`:`${on}과 무승부, 만족하세요?`,o:[
    {tone:"선수 칭찬",t:"선수들이 다 했습니다",go:()=>mzEnd("선수단 분위기가 좋아 보이네요.",[mzMor(sq,.03)])},
    {tone:"책임",t:out==="l"?"제 책임입니다":"아직 갈 길이 멉니다",go:()=>mzEnd("냉정하시네요.",[mzOwn(.03)])},
    {tone:"쓴소리",t:"몇몇은 정신 차려야 합니다",go:()=>{for(const p of sq)p.morale=clamp(p.morale+((p.pers&&p.pers.prof||50)>60?.02:-.04),0,1);return mzEnd("선수들 반응이 궁금하네요.",["💪 프로 선수 ↑","😠 나머지 ↓"])}},
    {tone:"다음 상대",t:"다음 경기만 생각합니다",go:()=>mzEnd("벌써 다음 상대 분석 얘기가 나옵니다.",[mzPre("conf",.05)])}]});
  Q.sort((a,b)=>b[0]-a[0]);if(Q[0]&&Q[0][1].id)PQ[Q[0][1].id]=now;return Q.map(q=>q[1])}
if(typeof mgrPress==="function")mgrPress=function(out){const W=APP.W,A=APP.after,x=mzCtx(W);if(!A||!x)return;const qs=mzPressQ(W,A,x);let i=0;
  const ask=q=>({who:"L",text:q.t,opts:q.o.map(o=>({tone:o.tone,t:o.t,go:()=>{const r=o.go();i++;const nx=qs[i];if(nx&&i<2&&nx!==q&&qs[0]!==nx&&(W.me.heat||0)+Math.random()*.6>.45){r.next=()=>ask(nx)}return r}}))});
  scShow({bg:"press",L:{name:["스포츠 일보","풋볼 TV","리그 매거진","지역 신문"][(W.week+W.season)%4],sub:"기자회견",look:scLook("press"+W.week),col:"#555"},R:mgMe(),onClose:()=>{wSave(W);mgrResult()},node:ask(qs[0])})};

/* ---------- the week's happenings: at most one new each week, from what is going on ---------- */
const MZ_EV=[
 {id:"owner",ico:"🏛️",k:"구단주 호출",w:x=>x.mood<.3&&x.played>=4?5+(x.dz?3:0):0,s:(W,x)=>{const c=x.c,O=CB_OWN[c.own.type];return{L:mgMe(),R:{name:c.own.name,sub:`${O.ico} ${O.n}`,look:scLook(c.id+"own"),col:"#2b2b35"},node:{who:"R",text:`${x.pos}위. 내가 기다려줄 이유를 하나만 대보세요.`,opts:[
   {tone:"약속",t:"다음 3경기 승점 5점",go:()=>{W.me.ult={rd:sRd(W)+3,need:5,pts0:mzPts(W),s:W.season};return{who:"R",text:"좋습니다. 못 하면 그날로 끝입니다.",chips:["⏳ 최후통첩 · 3경기 5점"],next:null}}},
   {tone:"보강 요구",t:"선수가 없습니다",go:()=>{const rich=c.own.type==="tycoon"||(c.cash||0)>2*(c.budget||1);if(rich){c.budget=Math.round((c.budget||0)*1.3+500);return{who:"R",text:"마지막 투자입니다.",chips:["💰 예산 ↑",mzOwn(-.03)],next:null}}return{who:"R",text:"있는 선수로 하세요.",chips:[mzOwn(-.08)],next:null}}},
   {tone:"신념",t:"제 방식을 믿어주십시오",go:()=>x.rep>=30?{who:"R",text:"당신 이력이니 한 번 더 믿겠습니다.",chips:[mzOwn(.08)],next:null}:{who:"R",text:"믿음은 결과에서 나옵니다.",chips:[mzOwn(-.05)],next:null}},
   {tone:"배짱",t:"자르실 거면 지금 자르시죠",go:()=>{if(pfHash(c.id+"dare"+W.season+sRd(W))<.45){cbSack(W,c,"구단주와 충돌");return{who:"R",text:"원하는 대로 해드리죠.",chips:["🚪 경질"],next:null}}return{who:"R",text:"…배짱은 마음에 드는군요.",chips:[mzOwn(.15),mzHeat(.05)],next:null}}}]}}}},
 {id:"protest",ico:"📣",k:"팬 시위",w:x=>(x.lS>=3||x.dz)&&x.played>=5?3+x.lS:0,s:(W,x)=>({L:mgMe(),R:{name:"서포터즈 대표",sub:"🧣 팬",look:scLook(x.c.id+"fans"),col:x.c.color},node:{who:"R",text:"경기장 밖에 현수막이 걸렸습니다. 나와서 한 말씀 하시죠.",opts:[
   {tone:"정면",t:"확성기 들고 나갑니다",go:()=>pfHash("pr"+W.week+W.season)<.6?mzEnd("박수가 조금씩 나왔습니다.",[mzFans(.05),mzHeat(-.05)]):mzEnd("물병이 날아왔습니다.",[mzFans(-.02),mzHeat(.08)])},
   {tone:"초대",t:"대표단을 훈련장에 초대합니다",go:()=>mzEnd("훈련을 지켜본 대표단이 성명을 냈습니다. '조금만 더 기다린다.'",[mzFans(.04),mzOwn(.02)])},
   {tone:"무시",t:"팬은 경기 결과로 설득합니다",go:()=>mzEnd("다음 홈경기 관중석이 비었습니다.",[mzFans(-.04),mzHeat(.05)])},
   {tone:"도발",t:"이기면 다들 돌아올 겁니다",go:()=>mzEnd("SNS가 불탔습니다.",[mzHeat(.15),mzFans(-.03)])}]}})},
 {id:"cheer",ico:"🎉",k:"연승 축제",w:x=>x.wS>=3?3+x.wS:0,s:(W,x)=>({L:mgMe(),R:{name:"서포터즈",sub:"🧣 팬",look:scLook(x.c.id+"fans2"),col:x.c.color},node:{who:"R",text:`${x.wS}연승! 감독님 응원가를 만들었는데 들어보실래요?`,opts:[
   {tone:"동참",t:"같이 부릅니다",go:()=>mzEnd("영상이 퍼지면서 감독 이름이 실검에 올랐습니다.",[mzFans(.05),mzRep(1),mzHeat(.03)])},
   {tone:"선수에게",t:"응원가는 선수들 몫이에요",go:()=>mzEnd("선수단 단체 사진이 올라왔습니다.",[mzMor(mzSquad(x.c),.04)])},
   {tone:"냉정",t:"아직 아무것도 안 했습니다",go:()=>mzEnd("팬들이 조금 서운해했습니다.",[mzPre("conf",.05)])}]}})},
 {id:"rumor",ico:"📰",k:"경질설 기사",w:x=>x.mood<.4&&x.played>=5?2+(x.heat>.4?2:0):0,s:(W,x)=>({L:mgMe(),R:{name:"기자",sub:"📰 단독",look:scLook("rum"+W.week),col:"#444"},node:{who:"R",text:`'${x.c.name} 수뇌부, 후임 감독 물색' 단독 기사가 떴습니다. 한마디?`,opts:[
   {tone:"반박",t:"소설입니다",go:()=>mzEnd("구단이 공식 부인을 하지 않았습니다.",[mzHeat(.04)])},
   {tone:"농담",t:"후임 명단에 저도 넣어주세요",go:()=>mzEnd("기사가 하루 만에 묻혔습니다.",[mzHeat(-.05),mzFans(.02)])},
   {tone:"폭로",t:"출처는 구단 내부일 겁니다",go:()=>mzEnd("구단주 측이 격분했습니다.",[mzOwn(-.08),mzHeat(.12)])},
   {tone:"침묵",t:"(답하지 않는다)",go:()=>mzEnd("침묵이 더 많은 기사를 불렀습니다.",[mzHeat(.03)])}]}})},
 {id:"big",ico:"📞",k:"빅클럽 접촉",w:x=>x.rep>=25&&x.pos<=Math.max(1,x.target-1)&&x.played>=6?3:0,s:(W,x)=>{const b=mzBigClub(W,x);if(!b)return null;return{L:mgMe(),R:{name:`${b.name} 단장`,sub:"📞 비밀 접촉",look:scLook(b.id+"dir"),col:b.color},node:{who:"R",html:`${appBadge(b,20)} <b>${esc(b.name)}</b>입니다. 시즌 끝나면 우리와 함께할 생각 없습니까?`,opts:[
   {tone:"관심",t:"시즌 끝나고 얘기하죠",go:()=>{(W.me.offers2=W.me.offers2||[]).push(b.id);const leak=pfHash(b.id+"lk"+W.season)<.35;return mzEnd(leak?"며칠 뒤 기사가 났습니다. 구단주가 알아버렸습니다.":"조용히 연락처를 주고받았습니다.",leak?[mzOwn(-.12),mzHeat(.08),"📞 시즌 끝 제안 예약"]:["📞 시즌 끝 제안 예약"])}},
   {tone:"이용",t:"구단주에게 알리고 조건을 올린다",go:()=>{const c=x.c;if(c.own.type==="tycoon"||c.own.type==="local"){c.budget=Math.round((c.budget||0)*1.25+300);return mzEnd("구단주가 지갑을 열었습니다.",["💰 예산 ↑",mzOwn(.04)])}return mzEnd("구단주가 '가고 싶으면 가라'고 했습니다.",[mzOwn(-.08)])}},
   {tone:"충성",t:"저는 여기 사람입니다",go:()=>mzEnd("통화 내용이 알려지자 팬들이 환호했습니다.",[mzFans(.05),mzOwn(.06)])}]}}}},
 {id:"revolt",ico:"😤",k:"선수단 반발",w:x=>(x.lu.weird&&(W=>W.me.weirdN>=2)(APP.W))||(x.lS>=4)?5:0,s:(W,x)=>{const c=x.c,cap=W.players[c.cap]||mzSquad(c).sort((a,b)=>wOvr(b)-wOvr(a))[0];if(!cap)return null;return{L:mgMe(),R:{name:cap.name,sub:"©️ 주장",look:cap.look,col:c.color},node:{who:"R",text:x.lu.weird?"감독님, 키퍼가 공격수로 뛰는 걸 선수들이 이해 못 합니다.":"라커룸이 무너지고 있습니다. 뭐라도 바꿔주세요.",opts:[
   {tone:"약속",t:"정상으로 돌아가겠다",go:()=>{W.me.weirdN=0;W.me.calm={rd:sRd(W)+3,s:W.season};return mzEnd("주장이 악수를 청했습니다.",[mzMor(mzSquad(c),.05),mzHeat(-.05)])}},
   {tone:"권위",t:"주장 완장을 내놔",go:()=>{const alt=mzSquad(c).filter(p=>p!==cap).sort((a,b)=>(b.pers&&b.pers.prof||50)-(a.pers&&a.pers.prof||50))[0];if(alt)c.cap=alt.id;cap.morale=clamp(cap.morale-.2,0,1);return mzEnd(`${alt?alt.name:"새 주장"}이 완장을 찼습니다. 라커룸이 조용해졌습니다.`,["©️ 주장 교체",mzMor(mzSquad(c),-.04),mzHeat(.08)])}},
   {tone:"설득",t:"내 계획을 설명하겠다",go:()=>pfHash(cap.id+"conv"+W.week)<(x.rep/100+.3)?mzEnd("주장이 고개를 끄덕였습니다.",[mzMor(mzSquad(c),.03)]):mzEnd("주장은 끝까지 납득하지 못했습니다.",[mzMor([cap],-.1)])},
   {tone:"무시",t:"나가봐",go:()=>{for(const p of mzSquad(c))if((p.pers&&p.pers.prof||50)<55)p.sulk=Math.max(p.sulk||0,1);return mzEnd("훈련장 분위기가 싸늘합니다. 몇몇이 태업을 시작했습니다.",[mzMor(mzSquad(c),-.08),"🐌 태업"])}}]}}}},
 {id:"probe",ico:"🔍",k:"연맹 조사",w:x=>(APP.W.me.weirdN||0)>=2&&x.heat>.35?6:0,s:(W,x)=>({L:mgMe(),R:{name:"연맹 조사관",sub:"⚖️ 경기 공정성",look:scLook("fed"+W.season),col:"#223"},node:{who:"R",text:"비정상적인 선수 기용과 대패가 반복돼 경위서를 받으러 왔습니다.",opts:[
   {tone:"해명",t:"전술 노트를 보여드리죠",go:()=>mzEnd("조사관이 노트를 오래 들여다봤습니다. 혐의 없음.",[mzHeat(-.15),mzRep(-1)])},
   {tone:"협조",t:"앞으로 정상 기용하겠습니다",go:()=>{W.me.weirdN=0;return mzEnd("경고로 끝났습니다.",[mzHeat(-.2),mzCash(-Math.round(Math.max(50,(x.c.cash||0)*.02)))])}},
   {tone:"농담",t:"감독이 창의적이면 죄입니까?",go:()=>mzEnd("벌금과 함께 2경기 벤치 출입 금지.",[mzHeat(.15),mzRep(-4),mzCash(-Math.round(Math.max(150,(x.c.cash||0)*.05))),mzOwn(-.1)])}]}})},
 {id:"doc",ico:"🎬",k:"유스 다큐 섭외",w:x=>(x.lu.kids>=3||mzSquad(x.c).filter(p=>p.age<=19).length>=6)?3:0,s:(W,x)=>({L:mgMe(),R:{name:"방송국 PD",sub:"🎬 다큐",look:scLook("pd"+W.season),col:"#335"},node:{who:"R",text:"'아이들의 클럽' 다큐를 찍고 싶습니다. 라커룸까지요.",opts:[
   {tone:"허락",t:"다 찍으세요",go:()=>{const k=mzSquad(x.c).filter(p=>p.age<=19);for(const p of k)p.conf=clamp((p.conf||0)+.15,-1,1);return mzEnd("방송 후 유스 지원자가 늘었다는 소식입니다.",[mzFans(.05),mzHeat(.05),"💪 유스 자신감 ↑",mzCash(200)])}},
   {tone:"조건부",t:"훈련장만 됩니다",go:()=>mzEnd("담백한 다큐가 나왔습니다.",[mzFans(.02),mzCash(100)])},
   {tone:"거절",t:"아이들은 축구만 합니다",go:()=>mzEnd("PD가 아쉬워하며 돌아갔습니다.",[mzMor(mzSquad(x.c).filter(p=>p.age<=19),.03)])}]}})},
 {id:"poach",ico:"🕵️",k:"유망주 빼가기",w:x=>mzGem(APP.W,x.c)?2:0,s:(W,x)=>{const p=mzGem(W,x.c),b=mzBigClub(W,x,1);if(!p||!b)return null;const fee=Math.round(sValue(p)*1.4);return{L:mgMe(),R:{name:mzAg(p).name,sub:esc(p.name),look:mzAg(p).look,col:"#3a3a48"},node:{who:"R",html:`${appBadge(b,18)} <b>${esc(b.name)}</b>가 ${esc(p.name)}에게 관심이 있습니다. 💰 ${sMoney(fee)}`,opts:[
   {tone:"판매",t:"좋은 값이면 보내죠",go:()=>{sMove(W,p,b,fee,wRng(W.week*53));x.c.budget=cbBudget(x.c);W.me.xi=null;sChron(W,`판매: ${p.name} → ${b.name} · ${sMoney(fee)}`,"💸");return mzEnd("구단 역대 유스 최고 이적료입니다.",[`💰 ${sMoney(fee)}`,mzFans(-.04),mzOwn(.05)])}},
   {tone:"재계약",t:"장기 계약으로 묶는다",go:()=>{p.contract.until=W.season+5;p.contract.wage=Math.round(cbSal(p,x.c,W)*1.3);p.morale=clamp(p.morale+.1,0,1);return mzEnd("5년 계약. 연봉이 크게 올랐습니다.",["✍️ 5년",`💵 ${sMoney(p.contract.wage)}`])}},
   {tone:"거절",t:"절대 안 팝니다",go:()=>{p.morale=clamp(p.morale-((p.pers&&p.pers.amb||50)>60?.12:0),0,1);return mzEnd((p.pers&&p.pers.amb||50)>60?"선수가 서운해합니다.":"선수는 남는 걸 반겼습니다.",[(p.pers&&p.pers.amb||50)>60?"😞 그 선수 사기 ↓":"😊 그 선수 사기 ↑"])}}]}}}},
 {id:"rival",ico:"🎤",k:"상대 감독 도발",w:x=>{const W=APP.W,f=sMyFixture(W);if(!f)return 0;const o=W.clubs[f.h===x.c.id?f.a:f.h];return o&&(o.short&&o.short===x.c.short||mzTop3(W,x,o.id))?3:0},s:(W,x)=>{const f=sMyFixture(W),o=W.clubs[f.h===x.c.id?f.a:f.h];return{L:mgMe(),R:{name:o.mgr?o.mgr.name:"상대 감독",sub:`${o.name} 감독`,look:scLook(o.id+"mgr"),col:o.color},node:{who:"R",text:`(기자회견에서) "${x.c.name}? 이번 주는 쉬어가는 경기죠."`,opts:[
   {tone:"응수",t:"그 말 경기장에서 갚아주죠",go:()=>mzEnd("선수들이 기사를 라커룸에 붙였습니다.",[mzPre("conf",.15),mzPre("opress",1),mzHeat(.06)])},
   {tone:"심리전",t:"그쪽 키퍼가 요즘 불안하던데요",go:()=>mzEnd("상대 키퍼가 SNS를 닫았습니다.",[mzPre("oconf",-.15),mzHeat(.05)])},
   {tone:"무시",t:"(대꾸하지 않는다)",go:()=>mzEnd("조용한 한 주였습니다.",[])},
   {tone:"칭찬",t:"좋은 팀이라 긴장됩니다",go:()=>mzEnd("상대가 방심할지도 모릅니다.",[mzPre("oconf",.1),mzPre("conf",-.05)])}]}}}},
 {id:"party",ico:"🍻",k:"새벽 클럽 목격",w:x=>mzSquad(x.c).some(p=>p.quirk==="party"||p.quirk==="sns")?2:0,s:(W,x)=>{const p=mzSquad(x.c).find(p=>p.quirk==="party"||p.quirk==="sns");return{L:mgMe(),R:{name:p.name,sub:`${W_QUIRK[p.quirk].i} ${W_QUIRK[p.quirk].n}`,look:p.look,col:x.c.color},node:{who:"R",text:p.quirk==="party"?"어제 새벽 3시에 클럽에서 찍힌 사진… 제가 맞습니다.":"제 SNS 글이 기사로 났습니다. 죄송합니다.",opts:[
   {tone:"벌금",t:"주급 2주치 벌금",go:()=>{p.morale=clamp(p.morale-.1,0,1);if(p.pers)p.pers.prof=Math.min(99,p.pers.prof+3);return mzEnd("선수단 규율이 바로 섰습니다.",["💸 벌금","📏 프로의식 ↑",mzOwn(.02)])}},
   {tone:"감싸기",t:"사생활은 사생활이다",go:()=>{p.morale=clamp(p.morale+.08,0,1);return mzEnd("선수는 고마워했지만 기사가 이어졌습니다.",[mzHeat(.06),mzOwn(-.03)])}},
   {tone:"공개 비판",t:"기자들 앞에서 혼낸다",go:()=>{p.morale=clamp(p.morale-.15,0,1);return mzEnd("팬들은 박수를, 선수는 얼굴을 붉혔습니다.",[mzFans(.03),mzHeat(.06)])}},
   {tone:"벤치",t:"다음 경기 명단 제외",go:()=>{W.me.dropNext=p.id;return mzEnd("메시지는 확실히 전달됐습니다.",["🪑 다음 경기 제외",mzMor(mzSquad(x.c).filter(q=>q!==p),.02)])}}]}}}},
 {id:"motm",ico:"🏆",k:"이달의 감독",w:x=>x.wS>=3&&x.pos<=3?3:x.unb>=5?2:0,s:(W,x)=>({L:mgMe(),R:{name:"리그 사무국",sub:"🏆 시상",look:scLook("lg"+W.season),col:"#5a4a1a"},node:{who:"R",text:"이달의 감독상 수상을 축하드립니다. 수상 소감 부탁드립니다.",opts:[
   {tone:"겸손",t:"코칭스태프와 선수들 덕입니다",go:()=>mzEnd("박수가 길었습니다.",[mzRep(3),mzMor(mzSquad(x.c),.03)])},
   {tone:"자랑",t:"제 전술이 통한 겁니다",go:()=>mzEnd("자신감이냐 오만이냐, 기사가 갈렸습니다.",[mzRep(4),mzHeat(.06)])},
   {tone:"구단주에게",t:"믿어준 구단주님께",go:()=>mzEnd("구단주가 트로피를 사무실에 두고 싶어 합니다.",[mzRep(3),mzOwn(.06)])}]}})},
 {id:"injury",ico:"🏥",k:"부상 위기",w:x=>mzSquad(x.c).filter(p=>p.inj>0).length>=3?4:0,s:(W,x)=>{const inj=mzSquad(x.c).filter(p=>p.inj>0);return{L:mgMe(),R:{name:"팀 닥터",sub:"🏥 의무팀",look:scLook(x.c.id+"doc"),col:"#2f4f4f"},node:{who:"R",text:`부상자가 ${inj.length}명입니다. 재활 장비를 들이면 빨라집니다.`,opts:[
   {tone:"투자",t:"장비를 들인다",go:()=>{for(const p of inj)p.inj=Math.max(0,p.inj-1);return mzEnd("복귀 일정이 앞당겨졌습니다.",[mzCash(-Math.round(Math.max(150,(x.c.cash||0)*.03))),"🏥 회복 −1주"])}},
   {tone:"유스",t:"유스로 버틴다",go:()=>{const k=mzSquad(x.c).filter(p=>p.age<=19);for(const p of k)p.conf=clamp((p.conf||0)+.1,-1,1);return mzEnd("아이들이 기회를 잡을 차례입니다.",["🌱 유스 자신감 ↑"])}},
   {tone:"강행",t:"진통제 맞고 뛴다",go:()=>{for(const p of inj)if(p.inj<=1){p.inj=0;p.fit=clamp((p.fit||1)-.25,0,1);p.injK2=(p.injK2||0)+1}return mzEnd("몇 명이 돌아왔지만 컨디션이 바닥입니다.",["🩹 복귀 · 🔋 ↓"])}}]}}}},
 {id:"renew",ico:"💼",k:"감독 재계약 제안",w:x=>x.mood>.75&&x.pos<=Math.max(1,x.target-2)&&x.played>=10&&!(APP.W.me.mgrUntil>APP.W.season+1)?3:0,s:(W,x)=>({L:mgMe(),R:{name:x.c.own.name,sub:"🏛️ 구단주",look:scLook(x.c.id+"own"),col:"#2b2b35"},node:{who:"R",text:"3년 더 함께합시다. 조건은 맞춰드리죠.",opts:[
   {tone:"수락",t:"사인하겠습니다",go:()=>{W.me.mgrUntil=W.season+3;return mzEnd("장기 집권의 시작입니다.",[mzOwn(.1),mzFans(.03),"✍️ 3년"])}},
   {tone:"예산",t:"예산을 늘려주시면",go:()=>{W.me.mgrUntil=W.season+2;x.c.budget=Math.round((x.c.budget||0)*1.2+300);return mzEnd("2년 계약에 예산 증액.",["✍️ 2년","💰 예산 ↑"])}},
   {tone:"보류",t:"시즌 끝나고 얘기하죠",go:()=>mzEnd("구단주가 다른 생각을 하는 눈치입니다.",[mzOwn(-.06),mzRep(1)])}]}})},
 {id:"tv",ico:"📺",k:"예능 섭외",w:x=>x.heat>.5||x.rep>=50?2:0,s:(W,x)=>({L:mgMe(),R:{name:"예능 작가",sub:"📺 토크쇼",look:scLook("tv"+W.season),col:"#533"},node:{who:"R",text:x.heat>.5?"요즘 제일 핫한 감독님! 토크쇼 한 번만 나와주세요.":"국민 감독님, 토크쇼 출연 어떠세요?",opts:[
   {tone:"출연",t:"나가서 다 털어놓는다",go:()=>mzEnd("시청률이 대박이었습니다. 구단주는 시큰둥합니다.",[mzFans(.04),mzHeat(.1),mzOwn(-.04),mzRep(2)])},
   {tone:"축구 얘기만",t:"축구 얘기만 하겠다",go:()=>mzEnd("전술 칠판 코너가 화제가 됐습니다.",[mzRep(2),mzFans(.02)])},
   {tone:"거절",t:"시즌 중엔 안 합니다",go:()=>mzEnd("작가가 다음 시즌을 기약했습니다.",[mzOwn(.02),mzHeat(-.04)])}]}})},
 {id:"vet",ico:"🧓",k:"베테랑의 고민",w:x=>mzSquad(x.c).some(p=>p.age>=33&&!p.vetAsked)?2:0,s:(W,x)=>{const p=mzSquad(x.c).find(p=>p.age>=33&&!p.vetAsked);p.vetAsked=1;return{L:mgMe(),R:{name:p.name,sub:`🧓 ${p.age}살`,look:p.look,col:x.c.color},node:{who:"R",text:"감독님, 몸이 예전 같지 않습니다. 이번 시즌이 마지막일까요?",opts:[
   {tone:"격려",t:"넌 아직 할 수 있어",go:()=>{p.morale=clamp(p.morale+.12,0,1);p.conf=clamp((p.conf||0)+.15,-1,1);return mzEnd("눈빛이 달라졌습니다.",["😊 그 선수 사기 ↑","💪 자신감 ↑"])}},
   {tone:"코치",t:"은퇴하고 코치로 와라",go:()=>{x.c.squad=x.c.squad.filter(id=>id!==p.id);p.club=null;W.me.coach=(W.me.coach||0)+1;sChron(W,`${p.name} 은퇴 · 코치 합류`,"🧓");return mzEnd("코치가 된 그가 유스를 맡았습니다.",["🎓 유스 성장 ↑",mzMor(mzSquad(x.c),.04)])}},
   {tone:"솔직",t:"역할이 줄어들 거다",go:()=>{p.morale=clamp(p.morale-.06,0,1);return mzEnd("고개를 끄덕였지만 쓸쓸해 보였습니다.",[mzOwn(.02)])}}]}}}}];
function mzPts(W){const c=mzC(),T=wTable(W,c.league),r=T.find(t=>t.id===c.id);return r?r.pts:0}
function mzTop3(W,x,id){return x.T.slice(0,3).some(t=>t.id===id)&&x.pos<=3}
function mzAg(p){return typeof mgAgent==="function"?mgAgent(p):{name:"에이전트",look:scLook(p.id+"ag")}}
/* a bigger club in reach: one of the same country or region, a level or two above, that might want me (or my best kid) */
function mzBigClub(W,x,forPlayer){const c=x.c;const cl=Object.values(W.clubs).filter(b=>b.id!==c.id&&!(b.mgr&&b.mgr.me)&&(b.nat===c.nat||wProx(b.nat,c.nat)>=.9)&&b.lv>c.lv+(forPlayer?4:2)&&b.lv<=c.lv+14);cl.sort((a,b)=>pfHash(a.id+W.season)-pfHash(b.id+W.season));return cl[0]||null}
function mzGem(W,c){return mzSquad(c).filter(p=>p.age<=20&&p.pot>=c.lv+10&&(p.s&&p.s.apps||0)>=3).sort((a,b)=>b.pot-a.pot)[0]||null}

const MZ_REP={owner:1,protest:1,cheer:1,rumor:1,rival:1};
/* the weekly roll: a new happening at most once a week, more often when the noise is up */
function mzRoll(W){const x=mzCtx(W);if(!x)return;W.me.evq=(W.me.evq||[]).filter(e=>e.s===W.season&&sRd(W)-e.rd<4);if(W.me.evq.length>=2)return;
  const r=pfHash("ev"+W.season+"-"+W.week+(W.me.name||""));if(r>.38+x.heat*.3)return;
  const done=W.me.evDone||{},cand=MZ_EV.map(e=>[e,(e.w(x)||0)*(done[e.id]===W.season?(MZ_REP[e.id]?.4:0):1)]).filter(a=>a[1]>0&&!W.me.evq.some(q=>q.id===a[0].id));if(!cand.length)return;
  let tot=cand.reduce((s,a)=>s+a[1],0),u=pfHash("evp"+W.week+W.season)*tot;for(const [e,w] of cand){u-=w;if(u<=0){W.me.evq.push({id:e.id,s:W.season,rd:sRd(W)});return}}}
function mzOpen(id){const W=APP.W,e=MZ_EV.find(q=>q.id===id),x=mzCtx(W);W.me.evq=(W.me.evq||[]).filter(q=>q.id!==id);if(!e||!x){wSave(W);return mgrHome()}
  (W.me.evDone=W.me.evDone||{})[id]=W.season;const S=e.s(W,x);if(!S){wSave(W);return mgrHome()}
  scShow({bg:S.bg||(id==="owner"||id==="renew"?"office":"mixed"),L:S.L,R:S.R,onClose:()=>{wSave(W);if(W.me.fired)return mgrFired();mgrHome()},node:S.node})}

/* the ultimatum, checked every week; the heat cools a little each week */
function mzWeekly(W){const c=mzC();W.me.heat=clamp((W.me.heat||0)-.03,0,1);if(!c)return;const u=W.me.ult;
  if(u&&u.s===W.season&&sRd(W)>=u.rd){W.me.ult=null;const got=mzPts(W)-u.pts0;if(got>=u.need){c.own.mood=clamp(c.own.mood+.25,0,1);(W.cbCards=W.cbCards||[]).push({ico:"✅",k:"최후통첩 통과",text:`승점 +${got}`})}else{cbSack(W,c,`최후통첩 실패 · 3경기 승점 ${got}`)}}}

/* ---------- my players in the window: the other clubs make offers (they would buy any man, mine too) ---------- */
function mzBids(W){const c=mzC();if(!c||W.mode!=="manager")return;const r=wRng((W.seed|0)+W.season*331+W.week*17);const out=[];
  const NC={},need=b=>NC[b.id]!==undefined?NC[b.id]:(NC[b.id]=sNeed(W,b));const clubs=Object.values(W.clubs).filter(b=>b!==c&&!(b.mgr&&b.mgr.me)&&(b.budget||0)>0&&b.lv>=c.lv-3);
  for(const p of mzSquad(c)){if(typeof sJustMoved==="function"&&sJustMoved(W,p))continue;if((W.mgrBids||[]).some(b=>b.pid===p.id))continue;let best=null,bs=0;
    for(const b of clubs){if(sScoutConf(W,b,p)<.2)continue;if(sValue(p)*.85>b.budget)continue;const nd=need(b);if(!nd||nd.pos!==p.pos)continue;const per=sPerceived(W,b,p);if(per<nd.cur+3||per>b.lv+10)continue;
      const fee=Math.round(sValue(p)*(.85+r()*.45));if(fee<80)continue;if(fee+cbSal(p,b,W)*.5>b.budget)continue;const sc=per-nd.cur+(b.lv-c.lv)*.3;if(sc>bs){bs=sc;best={pid:p.id,cid:b.id,fee}}}
    if(best)out.push([bs+wOvr(p)*.05,best])}
  out.sort((a,b)=>b[0]-a[0]);for(const [,b] of out.slice(0,2+Math.floor(r()*2))){(W.mgrBids=W.mgrBids||[]).push(b);(W.cbCards=W.cbCards||[]).push({ico:"📨",k:"영입 제안",text:`${W.players[b.pid].name} ← ${W.clubs[b.cid].name} · ${sMoney(b.fee)}`})}}
if(typeof sWindow==="function"){const _w=sWindow;sWindow=function(W){const r=_w.apply(this,arguments);try{if(W.mode==="manager"&&W.me&&W.me.club)mzBids(W)}catch(e){console.error(e)}return r}}
/* a star sold: remembered for the press */
if(typeof sMove==="function"){const _m=sMove;sMove=function(W,p,buyer,fee,r){const from=W.clubs[p.club],mine=W.mode==="manager"&&W.me&&from&&from.id===W.me.club;let top=false;if(mine){top=from.squad.map(id=>W.players[id]).filter(Boolean).sort((a,b)=>wOvr(b)-wOvr(a)).slice(0,3).includes(p)}
  const res=_m.apply(this,arguments);if(mine&&top)W.me.soldStar={name:p.name,s:W.season,rd:sRd(W)};return res}}

/* ---------- the match: what was said this week reaches the pitch (nerve, their pressing), the lineup is read afterwards ---------- */
if(typeof mgrPlay==="function"){const _p=mgrPlay;mgrPlay=function(quick){const W=APP.W;if(W.me.dropNext){const id=W.me.dropNext;W.me.dropNext=null;const p=W.players[id];if(p){const keep=p.inj;p.inj=Math.max(p.inj||0,1);const r=_p.apply(this,arguments);p.inj=keep;mzPreApply(W,quick);return r}}
  const r=_p.apply(this,arguments);mzPreApply(W,quick);return r}}
function mzPreApply(W,quick){const pre=W.me.pre;W.me.pre=null;const c=mzC();if(!c)return;
  if(!quick&&typeof CM!=="undefined"&&CM){const g=W.me.grudge||{},f=APP.live&&APP.live.f,oppId=f?(f.h===c.id?f.a:f.h):null;
    if(pre){for(const p of CM.ps){if(p.t===0&&pre.conf)p.conf=clamp((p.conf||0)+pre.conf,-1,1);if(p.t===1&&pre.oconf)p.conf=clamp((p.conf||0)+pre.oconf,-1,1)}if(pre.opress)CM.teams[1].tac.press=Math.min(3,(CM.teams[1].tac.press||1)+pre.opress)}
    if(oppId&&g[oppId]===W.season){CM.teams[1].tac.press=Math.min(3,(CM.teams[1].tac.press||1)+1);CM.teams[1].tac.foul=2;delete g[oppId]}}}
if(typeof mgrOnEnd==="function"){const _e=mgrOnEnd;mgrOnEnd=function(M){try{mzLineupFacts(APP.W,M)}catch(e){console.error(e)}return _e.apply(this,arguments)}}
/* quick results carry no lineup facts: the lineup was the game's own */
/* every week: roll a happening, check the ultimatum */
if(typeof mgrNextWeek==="function"){const _n=mgrNextWeek;mgrNextWeek=function(){const W=APP.W;const r=_n.apply(this,arguments);try{if(W.mode==="manager"&&W.me.club&&!W.me.fired&&!W.seasonOver){mzWeekly(W);if(!W.me.fired)mzRoll(W);if(W.me.fired){APP.mjobs=null;return mgrFired()}}}catch(e){console.error(e)}return r}}

/* ---------- home: the happenings waiting, the heat ---------- */
{const _h=mgrHome;mgrHome=function(){_h.apply(this,arguments);const W=APP.W;if(!W||W.mode!=="manager"||W.seasonOver||W.me.fired)return;const page=document.querySelector("#mfc .page");if(!page)return;
  const q=(W.me.evq||[]).map(e=>MZ_EV.find(x=>x.id===e.id)).filter(Boolean),heat=W.me.heat||0,u=W.me.ult;
  if(!q.length&&heat<.15&&!u)return;const box=document.createElement("div");box.className="panel mlbox";
  box.innerHTML=`${q.map(e=>`<button class="mlev" data-mlev="${e.id}"><i>${e.ico}</i><b>${e.k}</b><span>💬</span></button>`).join("")}
   <div class="mlmeta">${heat>=.15?`<span class="mlheat" data-tip="논란"><i style="width:${Math.round(heat*100)}%"></i>🔥</span>`:""}${u?`<span class="mlult">⏳ ${Math.max(0,u.rd-sRd(W))}경기 · 승점 ${Math.max(0,mzPts(W)-u.pts0)}/${u.need}</span>`:""}</div>`;
  page.insertBefore(box,page.firstChild)}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#mfc [data-mlev]");if(!t)return;e.stopPropagation();mzOpen(t.dataset.mlev)},true);
{const st=document.createElement("style");st.textContent=`#mfc .mlbox{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
#mfc .mlev{display:flex;align-items:center;gap:8px;border:0;border-radius:12px;padding:8px 12px;background:rgba(255,210,63,.12);box-shadow:inset 0 0 0 1px rgba(255,210,63,.35);color:var(--chalk);font:inherit;cursor:pointer;animation:mlpop .4s ease-out}
#mfc .mlev i{font-style:normal;font-size:20px}#mfc .mlev b{font-size:14px}#mfc .mlev span{opacity:.8}#mfc .mlev:hover{background:rgba(255,210,63,.22)}
#mfc .mlmeta{display:flex;gap:10px;align-items:center;margin-left:auto}
#mfc .mlheat{position:relative;display:inline-flex;align-items:center;gap:6px;width:90px;height:10px;border-radius:5px;background:rgba(255,255,255,.08)}#mfc .mlheat i{position:absolute;left:0;top:0;bottom:0;border-radius:5px;background:linear-gradient(90deg,#f0a43c,#ff5a3c)}#mfc .mlheat{padding-left:96px;width:auto;background:none}#mfc .mlheat::before{content:"";position:absolute;left:0;top:0;width:90px;height:10px;border-radius:5px;background:rgba(255,255,255,.08)}
#mfc .mlult{font-size:13px;color:#ffb35a;font-weight:700}
@keyframes mlpop{from{transform:scale(.9);opacity:0}to{transform:none;opacity:1}}`;document.head.appendChild(st)}

/* ---------- the job market: sacked, a manager waits; offers come from clubs that just lost theirs, at his level ---------- */
if(typeof cbSack==="function"){const _s=cbSack;cbSack=function(W,c,why){const me=c.mgr&&c.mgr.me&&W.me&&W.mode==="manager";const r=_s.apply(this,arguments);
  if(me){const L=wLeague(W,c.league),T=wTable(W,c.league),pos=T.findIndex(t=>t.id===c.id)+1,gap=Math.max(0,pos-c.own.target);W.me.rep=clamp((W.me.rep||0)-6-gap*2-(W.me.weirdN||0)*3,0,100);
    W.me.unemp={s:W.season,wk:W.week,n:0};(W.me.burned=W.me.burned||{})[c.id]=W.season;/* a club that sacked me won't call again for a few seasons */W.me.joboff=[];W.me.ult=null;W.me.evq=[];sChron(W,`명성 ${Math.round(W.me.rep)}로 하락`,"📉")}
  else if(W.mode==="manager"&&W.me&&W.me.unemp){(W.vac=W.vac||[]).push({cid:c.id,s:W.season,wk:W.week})}return r}}
/* how big a club will call: reputation sets it, but there is always the bottom of one's own country */
function mzCeil(W){let lo=99;for(const c of Object.values(W.clubs))if(c.nat===W.me.nat&&c.lv<lo)lo=c.lv;return Math.max(50+(W.me.rep||0)*.32,lo+7)}/* v129: an unknown can still get a third-division job when one comes free, not only the very bottom club */
/* one week out of work: the world goes on; a club with a fresh vacancy at my level may call */
function mzJobWeek(W){const u=W.me.unemp;u.n++;W.vac=(W.vac||[]).filter(v=>v.s===W.season&&W.week-v.wk<=6);const ceil=mzCeil(W);const ok=c=>c&&!(c.mgr&&c.mgr.me)&&c.id!==(W.me.fired&&W.me.fired.cid)&&(c.nat===W.me.nat||wProx(c.nat,W.me.nat)>=.9&&(W.me.rep||0)>20)&&c.lv<=ceil+2&&!(W.me.joboff||[]).includes(c.id)&&!(W.me.burned&&W.me.burned[c.id]!=null&&W.season-W.me.burned[c.id]<3);
  const cand=W.vac.map(v=>W.clubs[v.cid]).filter(ok);const r=pfHash("job"+W.season+"-"+W.week+W.me.name);
  if(cand.length&&r<.6)W.me.joboff.push(cand[Math.floor(r*10)%cand.length].id);
  /* long out of work: a club at the bottom calls, a step down to start again */
  if(!W.me.joboff.length&&u.n>=5){const low=Object.values(W.clubs).filter(c=>c.nat===W.me.nat&&!(c.mgr&&c.mgr.me)&&!(W.me.burned&&W.me.burned[c.id]!=null&&W.season-W.me.burned[c.id]<3)).sort((a,b)=>a.lv-b.lv||a.own.mood-b.own.mood)[0];if(low)W.me.joboff.push(low.id)}}
function mzWait(){const W=APP.W;if(W.seasonOver){sSeasonEnd(W);W.vac=[]}else{sWeekEnd(W)}mzJobWeek(W);wSave(W);mgrFired()}
mgrFired=function(){const W=APP.W;if(typeof uiTitleStop==="function")uiTitleStop();appSetClub(null);const u=W.me.unemp||(W.me.unemp={s:W.season,wk:W.week,n:0});W.me.joboff=W.me.joboff||[];const offers=W.me.joboff.filter(id=>W.clubs[id]&&!(W.clubs[id].mgr&&W.clubs[id].mgr.me));
  const f=W.me.fired||{},weeks=u.n||0;
  appRoot.innerHTML=`<div class="top"><div class="club">🚪</div></div><div class="page" style="max-width:900px"><div class="mlfired"><canvas data-mpv="me" width="96" height="96"></canvas><div><h1>${appFlag(W.me.nat)} ${esc(W.me.name)}</h1>
     <div class="row" style="gap:10px;flex-wrap:wrap"><span class="pill hurt">🚪 ${esc(f.why||"무직")}</span><span>⭐ ${Math.round(W.me.rep||0)}</span><span>🗓️ ${weeks}주</span><span class="dim">📊 ≤ ${Math.round(mzCeil(W)+2)}</span></div></div></div>
   <div class="stack" style="margin-top:14px">${offers.length?offers.map(id=>{const c=W.clubs[id],L=wLeague(W,c.league),O=CB_OWN[c.own.type],T=wTable(W,c.league),pos=T.findIndex(t=>t.id===c.id)+1;
     return`<div class="panel offer"><div class="ohead">${appBadge(c,40)}<div style="flex:1;min-width:0"><div class="oname">${esc(c.name)}</div><div class="muted">${NM_NATS[c.nat].f} ${esc(L.name)} · ${pos}위</div></div><span class="rchip st">🎯 ${c.own.target}위</span></div>
     <div class="obody">${appMiniShape(c.shape,true)}<div class="oright"><div class="row" style="gap:14px;flex-wrap:wrap"><span>${O.ico} ${O.n}</span><span>💰 ${sMoney(c.budget||0)}</span><span>📊 ${Math.round(c.lv)}</span></div></div><button class="btn main" data-mjob="${id}">부임</button></div></div>`}).join(""):`<div class="panel mlwait"><span class="phone">📵</span><b>${weeks<2?"연락 없음":weeks<5?"조용한 전화기":"아직…"}</b></div>`}
   <div class="row" style="gap:8px"><button class="btn main" data-mlwait="1">⏭ ${W.seasonOver?"다음 시즌까지":"한 주 기다리기"}</button></div></div></div>`;if(typeof mgPaint==="function")mgPaint()};
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#mfc [data-mlwait]");if(!t)return;e.stopPropagation();mzWait()},true);
/* taking a job: the new stint starts now (its record and the chronicle count from here) */
if(typeof mgrTake==="function"){const _t=mgrTake;mgrTake=function(cid){const W=APP.W;W.me.stint={cid,s:W.season,rd:sRd(W)};W.me.unemp=null;W.me.joboff=[];W.me.weirdN=0;W.me.ult=null;W.me.evq=[];return _t.apply(this,arguments)}}
{const st=document.createElement("style");st.textContent=`#mfc .mlfired{display:flex;gap:16px;align-items:center;margin-top:10px}#mfc .mlfired canvas{border-radius:16px;background:rgba(255,255,255,.05)}
#mfc .mlwait{display:flex;align-items:center;gap:12px;font-size:16px}#mfc .mlwait .phone{font-size:34px;animation:mlring 2.4s ease-in-out infinite}
@keyframes mlring{0%,80%,100%{transform:rotate(0)}85%{transform:rotate(-12deg)}90%{transform:rotate(12deg)}95%{transform:rotate(-8deg)}}`;document.head.appendChild(st)}
/* offers from a secret approach turn up at the season's end */
if(typeof mgrSeasonEnd==="function"){const _se=mgrSeasonEnd;mgrSeasonEnd=function(){const W=APP.W;const was=W.me.scored===W.season;const r=_se.apply(this,arguments);if(!was&&W.me.offers2&&W.me.offers2.length){W.me.offers=[...new Set([...(W.me.offers2||[]),...(W.me.offers||[])])].slice(0,3);W.me.offers2=[];return _se.apply(this,arguments)}return r}}
/* an old pro who became a coach: the kids come on a little faster */
if(typeof cbCoach==="function"){const _cc=cbCoach;cbCoach=function(c){const v=_cc.apply(this,arguments),W=APP&&APP.W;return W&&W.me&&W.mode==="manager"&&c&&c.id===W.me.club&&W.me.coach?v*(1+Math.min(.15,.05*W.me.coach)):v}}
