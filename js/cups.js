"use strict";
/* ================= 달력·컵 대회·국가대표 (v113) =================
   A season is a calendar of slots. A league slot is a week (growth, morale, owner, injuries count down);
   a midweek slot (cup C, continental K, international I, summer tournament T) sits inside a week: only the match and a short recovery.
   W.week is the slot number; sRd(W) is the league round (what the screens call the week). */
const CU_TPL={3:["C1"],5:["I1"],6:["K1"],8:["C2"],10:["K2"],12:["C3"],13:["I2"],14:["K3"],15:["C4"],16:["K4"],17:["C5"]};
const CU_RN=["결승","4강","8강","16강","32강"];
const CU_REGN={eu:"유럽",as:"아시아",am:"아메리카",af:"아프리카"},CU_NCN={eu:"유로",as:"아시안컵",am:"코파 아메리카",af:"네이션스컵"};
const CU_NTC={EN:"#f4f4f6",ES:"#c8102e",DE:"#e8e8ee",IT:"#1f5fbf",FR:"#1c2a6b",PT:"#a8102a",NL:"#ff7a00",BE:"#d4122a",TR:"#e30a17",SC:"#1d3a8a",BR:"#ffd23f",AR:"#7fc4ef",UY:"#5fa8e0",CO:"#ffd23f",MX:"#0a7a3e",US:"#1c2a6b",HR:"#e05a5a",RS:"#c8102e",PL:"#f4f4f6",UA:"#ffd23f",DK:"#c8102e",SE:"#ffd23f",NO:"#c8102e",IS:"#1d3a8a",AT:"#e8e8ee",CH:"#d4122a",GR:"#1f5fbf",NG:"#0a8a4a",GH:"#f4f4f6",SN:"#e8e8ee",CI:"#ff7a00",CM:"#0a7a3e",MA:"#c8102e",EG:"#c8102e",SA:"#0a7a3e",JP:"#1c2f8a",KR:"#d4122a",CN:"#d4122a",AU:"#ffd23f",IR:"#e8e8ee",VN:"#d4122a",TH:"#1c2a6b",IN:"#1f5fbf"};
function cuReg(n){const r=W_REG[n]||"eu";return r==="me"?"as":r==="sa"||r==="na"?"am":r}
function cuNats(){return Object.keys(NM_NATS).filter(n=>!NM_NATS[n].hide)}
function sRd(W){return W.cal?((W.cal[W.week-1]||{}).rd||99):W.week}
function cuSlot(W){return W.cal?W.cal[W.week-1]||null:{t:"L",rd:W.week}}
function cuWt(W){const s=cuSlot(W);return !s||s.t==="L"?1:0}
function cuLastRd(W){return W.cal?W.cal.filter(s=>s.t==="L").length:sMaxWeek(W)}
/* ---- national sides: a squad called from the country's players; a pseudo-club only while a match is being set up ---- */
function cuNTId(n){return"N:"+n}
function cuNTNat(id){return id&&id.slice(0,2)==="N:"?id.slice(2):null}
function cuNTObj(W,n,sq){const N=NM_NATS[n]||{n:n};const ps=(sq||[]).map(id=>W.players[id]).filter(Boolean);const lv=ps.length?avgArr(ps.slice(0,7).map(wOvr)):50;
  return{id:cuNTId(n),name:N.n,short:N.n,color:CU_NTC[n]||"#888",nat:n,shape:"2-1-2-1",squad:sq||[],mgr:{youth:.5,form:.5,q:60},lv,nt:1}}
function cuClub(W,id){return W.clubs[id]||(cuNTNat(id)?cuNTObj(W,cuNTNat(id),cuSquad(W,id)):null)}
function cuSquad(W,id){const f=(W.ntfx||[]).find(x=>x.wk===W.week&&x.sq&&x.sq[id]);return f?f.sq[id]:cuCall(W,cuNTNat(id))}
/* run fn with the national sides of these ids sitting in W.clubs (synchronously - nothing saves in between) */
function cuWith(W,ids,fn){const put=[];for(const id of ids){if(W.clubs[id]||!cuNTNat(id))continue;W.clubs[id]=cuNTObj(W,cuNTNat(id),cuSquad(W,id));put.push(id)}try{return fn()}finally{for(const id of put)delete W.clubs[id]}}
/* the national coach: best keeper and back-up, then the best man for each place in his shape, then the best of the rest; form counts a little */
const CU_BYNAT={};function cuByNat(W){const k=W.seed+"|"+W.season+"|"+W.week;if(CU_BYNAT.k===k)return CU_BYNAT.m;const m={};for(const p of Object.values(W.players)){if(!p.club||p.retired)continue;(m[p.nat]=m[p.nat]||[]).push(p)}CU_BYNAT.k=k;CU_BYNAT.m=m;return m}
function cuCall(W,n){const all=(cuByNat(W)[n]||[]).filter(p=>!(p.inj>0));const v=p=>wOvr(p)+(p.form&&p.form.length?(avgArr(p.form.slice(-4))-6.5)*2:0);
  const gks=all.filter(p=>p.pos==="gk").sort((a,b)=>v(b)-v(a)),out=all.filter(p=>p.pos!=="gk").sort((a,b)=>v(b)-v(a));if(!gks.length||out.length<7)return null;
  const sq=gks.slice(0,2).map(p=>p.id),sh=(CSHAPES["2-1-2-1"]||CSHAPE).map(s=>s.pos),taken=new Set();
  for(const pos of sh){const p=out.find(q=>!taken.has(q.id)&&q.pos===pos)||out.find(q=>!taken.has(q.id));if(p){taken.add(p.id);sq.push(p.id)}}
  for(const p of out){if(sq.length>=13)break;if(!taken.has(p.id)){taken.add(p.id);sq.push(p.id)}}return sq}
function cuNTStr(W,n){const sq=cuCall(W,n);if(!sq)return 0;return avgArr(sq.slice(2,9).map(id=>wOvr(W.players[id])))}
/* ---- the season's calendar and draws ---- */
function cuPrev(W,cid){const r=W.lastRank&&W.lastRank[cid];return r!=null?r:100-(W.clubs[cid]?W.clubs[cid].lv:50)}
function cuStr(W,id){return cuNTNat(id)?cuNTStr(W,cuNTNat(id)):(W.clubs[id]?W.clubs[id].lv:0)}
function cuMake(W,o){const N=o.alive.length;if(N<2)return;const R=Math.ceil(Math.log2(N));o.R=R;o.first=o.last-R+1;if(o.first<1){o.first=1}
  o.alive=o.alive.slice().sort((a,b)=>cuStr(W,b)-cuStr(W,a));o.byes=Math.pow(2,R)-N;o.hist=[];W.cups[o.id]=o}
function cuSeason(W){const nL=W.fixtures.reduce((m,f)=>Math.max(m,f.wk),0);if(!nL)return;const tour=W.season%4===2?"wc":W.season%4===0?"cc":null;
  const cal=[],at={};for(let k=1;k<=nL;k++){cal.push({t:"L",rd:k});at[k]=cal.length;for(const x of CU_TPL[k]||[])cal.push({t:x[0],n:+x.slice(1),rd:Math.min(nL,k+1)})}
  if(tour)for(let i=1;i<=4;i++)cal.push({t:"T",n:i,rd:nL});
  for(const f of W.fixtures){f.rd=f.wk;f.wk=at[f.wk]}
  W.cal=cal;W.cups={};W.ntfx=[];W.tour=tour;
  for(const n of cuNats()){const ids=W.leagues.filter(l=>l.nat===n).flatMap(l=>l.clubs);if(ids.length>=4)cuMake(W,{id:"CUP-"+n,ico:"🏆",name:NM_NATS[n].n+" 컵",kind:"dom",nat:n,slot:"C",alive:ids,last:5})}
  for(const reg of Object.keys(CU_REGN)){const ns=cuNats().filter(n=>cuReg(n)===reg&&wLeague(W,n+"1")).sort((a,b)=>wLeagueLv(b,1)-wLeagueLv(a,1));if(ns.length<2)continue;const S=ns.length>=8?16:8,q={};let left=S;ns.splice(S);for(const n of ns){q[n]=1;left--}let i=0;while(left>0&&i<300){const n=ns[i%ns.length];if(q[n]<3){q[n]++;left--}i++}
    const ids=[];for(const n of ns){const L=wLeague(W,n+"1");ids.push(...L.clubs.slice().sort((a,b)=>cuPrev(W,a)-cuPrev(W,b)).slice(0,q[n]))}
    cuMake(W,{id:"CON-"+reg,ico:"⭐",name:CU_REGN[reg]+" 챔피언스컵",kind:"con",reg,slot:"K",alive:ids,last:4})}
  if(tour==="wc"){const quota={eu:7,am:4,as:3,af:2},nts=[];for(const reg in quota)nts.push(...cuNats().filter(n=>cuReg(n)===reg).map(n=>[n,cuNTStr(W,n)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,quota[reg]).map(x=>cuNTId(x[0])));cuMake(W,{id:"WC",ico:"🌍",name:"월드컵",kind:"nt",slot:"T",alive:nts,last:4,nt:1})}
  if(tour==="cc")for(const reg in CU_REGN){const nts=cuNats().filter(n=>cuReg(n)===reg).map(n=>[n,cuNTStr(W,n)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>cuNTId(x[0]));if(nts.length>=4)cuMake(W,{id:"NC-"+reg,ico:"🏅",name:CU_NCN[reg],kind:"nt",reg,slot:"T",alive:nts,last:4,nt:1})}}
/* a new slot: draw the cup round, pick the national squads */
function cuSlotStart(W){const s=cuSlot(W);if(!s||s.t==="L")return;const r=wRng((W.seed|0)+W.season*911+W.week*53);
  const mk=(h,a,comp,extra)=>Object.assign({wk:W.week,h,a,comp,g:null},extra||{});
  if(s.t==="C"||s.t==="K"||s.t==="T")for(const cup of Object.values(W.cups||{})){if(cup.slot!==s.t||cup.winner||s.n<cup.first||cup.drawn===W.week)continue;cup.drawn=W.week;const k=s.n-cup.first;
    let play=cup.alive.slice(),wait=[];if(k===0&&cup.byes){wait=play.slice(0,cup.byes);play=play.slice(cup.byes)}cup.wait=wait;
    for(let i=play.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[play[i],play[j]]=[play[j],play[i]]}
    const rn=cup.R-k-1;for(let i=0;i+1<play.length;i+=2){let h=play[i],a=play[i+1];if(cup.kind==="dom"&&cuStr(W,h)>cuStr(W,a))[h,a]=[a,h];/* the smaller club is at home */
      const f=mk(h,a,cup.id,{cup:1,rn});if(cup.nt){f.nt=1;W.ntfx.push(f)}else W.fixtures.push(f)}
    if(play.length%2)cup.wait.push(play[play.length-1])}
  if(s.t==="I"){/* friendlies: neighbours first */const ns=cuNats().filter(n=>cuNTStr(W,n)>0);for(let i=ns.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ns[i],ns[j]]=[ns[j],ns[i]]}ns.sort((a,b)=>cuReg(a).localeCompare(cuReg(b)));
    for(let i=0;i+1<ns.length;i+=2)W.ntfx.push(mk(cuNTId(ns[i]),cuNTId(ns[i+1]),"FR",{nt:1}))}
  /* call-ups */const me=W.me&&W.players[W.me.pid];
  for(const f of (W.ntfx||[]))if(f.wk===W.week&&!f.sq){f.sq={};for(const id of [f.h,f.a])f.sq[id]=cuCall(W,cuNTNat(id))||[];
    if(me&&W.mode!=="manager"&&(f.sq[f.h].includes(me.id)||f.sq[f.a].includes(me.id))){const first=!(me.nt&&me.nt.calls);me.nt=me.nt||{caps:0,g:0,a:0,calls:0};me.nt.calls++;if(first)sChron(W,`${NM_NATS[me.nat].f} 국가대표 첫 소집`,"📨");(W.cbCards=W.cbCards||[]).push({ico:NM_NATS[me.nat].f,k:"대표팀 소집",text:f.comp==="FR"?"친선전":(W.cups[f.comp]||{}).name||""})}
    if(W.mode==="manager"&&W.me&&W.me.club){const mine=[...f.sq[f.h],...f.sq[f.a]].filter(id=>W.players[id]&&W.players[id].club===W.me.club);if(mine.length)sNews(W,`🎽 대표팀 차출: ${mine.map(id=>W.players[id].name).join(", ")}`,W.me.club)}}}
function cuMyNT(W){const id=W.me&&W.me.pid;if(!id||!W.ntfx||W.mode==="manager")return null;return W.ntfx.find(f=>f.wk===W.week&&!f.g&&f.sq&&(f.sq[f.h].includes(id)||f.sq[f.a].includes(id)))||null}
/* knockout: a draw goes to penalties - the five best strikers against the keeper */
function cuPens(W,f){const r=wRng((W.seed|0)+W.season*77+W.week*13+(f.h.charCodeAt(2)|0));const side=id=>{const ids=cuNTNat(id)?(f.sq&&f.sq[id])||[]:(W.clubs[id]?W.clubs[id].squad:[]);const ps=ids.map(x=>W.players[x]).filter(p=>p&&!(p.inj>0));const gk=ps.filter(p=>p.pos==="gk").sort((a,b)=>wOvr(b)-wOvr(a))[0];return{sh:ps.filter(p=>p.pos!=="gk").sort((a,b)=>(b.st.sho+b.st.com)-(a.st.sho+a.st.com)).slice(0,5),gk}};
  const A=side(f.h),B=side(f.a),pk=(S,O,i)=>{const p=S.sh[i%Math.max(1,S.sh.length)],sk=p?(p.st.sho+p.st.com)/2:60,g=O.gk?wOvr(O.gk):60;return r()<clamp(.76+(sk-70)*.004-(g-70)*.004,.55,.92)};
  let a=0,b=0;for(let i=0;i<5;i++){a+=pk(A,B,i);b+=pk(B,A,i)}let i=5;while(a===b&&i<30){const x=pk(A,B,i),y=pk(B,A,i);a+=x;b+=y;i++}if(a===b)a++;return[a,b]}
function cuDecide(W,f){if(!f.cup||!f.g)return;if(f.g[0]!==f.g[1]){f.win=f.g[0]>f.g[1]?f.h:f.a;return}f.pen=f.pen||cuPens(W,f);f.win=f.pen[0]>f.pen[1]?f.h:f.a}
/* national matches go into the caps book, not the club season */
function cuApplyNT(W,f,res){f.g=res.g.slice();f.sc=res.sc||[];f.rt=res.rt||null;const me=W.me&&W.me.pid;
  [f.h,f.a].forEach((id,t)=>{const L=res.lineups[t];if(!L)return;const xi=new Set([L.gk,...L.slots.filter(Boolean)].filter(Boolean).map(p=>p.id)),played=res.played&&res.played[t]||xi;
    for(const pid of played){const p=W.players[pid];if(!p)continue;p.nt=p.nt||{caps:0,g:0,a:0,calls:0};p.nt.caps++;const pr=res.rt&&res.rt[pid],gl=pr?(pr.goal||0):f.sc.filter(x=>x.pid===pid).length,as=pr?(pr.ast||0):f.sc.filter(x=>x.ast===pid).length;p.nt.g+=gl;p.nt.a+=as;
      p.fit=clamp(p.fit-(pr&&pr.sta!=null?(1-pr.sta)*.8:.3),.2,1);p.morale=clamp(p.morale+(res.g[t]>res.g[1-t]?.04:res.g[t]<res.g[1-t]?-.02:.01),0,1);
      if(pid===me&&W.mode!=="manager"){const vs=cuClub(W,t?f.h:f.a);if(p.nt.caps===1)sChron(W,`A매치 데뷔 · vs ${vs.name}`,"🎽");if(gl&&p.nt.g===gl)sChron(W,`A매치 첫 골 · vs ${vs.name}`,"⚽")}}});
  if(f.cup)cuDecide(W,f)}
{const _ap=sApply;sApply=function(W,f,res){if(f.nt)return cuApplyNT(W,f,res);if(!f.cup)return _ap(W,f,res);
  /* cup games count in their own book: the league's top-scorer race stays the league's */
  const ids=[...(W.clubs[f.h]?W.clubs[f.h].squad:[]),...(W.clubs[f.a]?W.clubs[f.a].squad:[])],sw=()=>{for(const id of ids){const p=W.players[id];if(!p)continue;p.sx=p.sx||{apps:0,goals:0,ast:0,rsum:0,min:0};const t=p.s;p.s=p.sx;p.sx=t}};
  sw();try{_ap(W,f,res)}finally{sw()}cuDecide(W,f)}}
function cuPlayNTs(W){const r=wRng((W.seed|0)+W.season*5003+W.week*71);for(const f of (W.ntfx||[]))if(f.wk===W.week&&!f.g){if(!f.sq||!f.sq[f.h]||!f.sq[f.a]||!f.sq[f.h].length||!f.sq[f.a].length){f.g=[0,0];f.void=1;if(f.cup){f.win=f.sq&&f.sq[f.h]&&f.sq[f.h].length?f.h:f.a}continue}
  const q=cuWith(W,[f.h,f.a],()=>sQuick(W,f,r));cuApplyNT(W,f,q)}}
/* the round is over: winners go through, a final crowns someone */
function cuAdvance(W){for(const cup of Object.values(W.cups||{})){if(cup.winner)continue;const fx=(cup.nt?W.ntfx:W.fixtures).filter(f=>f.comp===cup.id&&f.wk===W.week);if(!fx.length)continue;
  for(const f of fx)if(!f.win)cuDecide(W,f);cup.hist.push(fx.map(f=>({h:f.h,a:f.a,g:f.g,pen:f.pen,win:f.win,rn:f.rn})));
  cup.alive=(cup.wait||[]).concat(fx.map(f=>f.win).filter(Boolean)).sort((a,b)=>cuStr(W,b)-cuStr(W,a));cup.wait=[];
  if(cup.alive.length===1){const w=cup.alive[0];cup.winner=w;const wc=cuClub(W,w);(W.cupHist=W.cupHist||[]).push({s:W.season,id:cup.id,name:cup.name,ico:cup.ico,w,wn:wc?wc.name:w});
    const me=W.me&&W.players[W.me.pid],my=W.me&&wMyClub(W);if(my&&(cup.nat===my.nat||cup.reg===cuReg(my.nat)||cup.nt))sNews(W,`${cup.ico} ${cup.name} 우승: ${wc?wc.name:w}`,cup.nt?null:w);
    if(W.mode==="manager"){if(my&&w===my.id){W.me.rep=(W.me.rep||0)+(cup.kind==="con"?12:6);sChron(W,`${cup.ico} ${cup.name} 우승`,cup.ico)}}
    else if(me){const last=fx.find(f=>f.win===w),inSq=cup.nt?last&&last.sq&&(last.sq[w]||[]).includes(me.id):w===me.club;if(inSq){sChron(W,`${cup.ico} ${cup.name} 우승 · ${wc.name}`,cup.ico);W.me.fame=clamp((W.me.fame||0)+(cup.kind==="dom"?.04:.08),0,1)}}}}}
/* ---- labels ---- */
function cuRoundName(cup,f){const k=f.rn!=null?f.rn:0;return CU_RN[k]||`${Math.pow(2,k+1)}강`}
function cuLabel(W,f){if(!f)return"";if(f.comp==="FR")return"🎽 A매치 친선전";const cup=W.cups&&W.cups[f.comp];if(cup)return`${cup.ico} ${cup.name} ${cuRoundName(cup,f)}`;const L=wLeague(W,f.comp);return`${L?L.name:""} ${f.rd||f.wk}라운드`}
/* ---- the cups panel (league tab): each competition that matters to me, its last round as a little bracket ---- */
function cuPanelHTML(W){if(!W.cups)return"";const my=wMyClub(W),me=W.players[W.me&&W.me.pid];if(!my)return"";const mine=Object.values(W.cups).filter(c=>c.nat===my.nat||c.reg===cuReg(my.nat)||c.id==="WC"||(c.kind==="nt"&&me&&c.reg===cuReg(me.nat)));if(!mine.length)return"";
  const nm=id=>{const c=cuClub(W,id);return c?`${cuNTNat(id)?appFlag(cuNTNat(id)):appBadge(c,14)}<span>${esc(c.short||c.name)}</span>`:""};
  return`<div class="panel cupp"><h2>🏆</h2>${mine.map(cup=>{const last=cup.hist[cup.hist.length-1],isMe=id=>id===my.id||(me&&id===cuNTId(me.nat));
    const st=cup.winner?`<span class="cw">👑 ${nm(cup.winner)}</span>`:last?`<span class="dim">${CU_RN[last[0].rn]||""}</span>`:`<span class="dim">${cup.first>1?"":""}</span>`;
    const alive=!cup.winner&&cup.alive.includes(my.id);
    return`<div class="cupb"><div class="ch"><b>${cup.ico} ${esc(cup.name)}</b>${st}${alive?`<span class="pill on">✔</span>`:""}</div>${last?`<div class="ties">${last.map(t=>`<div class="tie${isMe(t.h)||isMe(t.a)?" my":""}"><span class="${t.win===t.h?"w":""}">${nm(t.h)}</span><b class="num">${t.g?t.g[0]+":"+t.g[1]:"-"}${t.pen?`<small>(${t.pen[0]}:${t.pen[1]})</small>`:""}</b><span class="${t.win===t.a?"w":""}">${nm(t.a)}</span></div>`).join("")}</div>`:""}</div>`}).join("")}</div>`}
if(typeof document!=="undefined"){const st=document.createElement("style");st.textContent=`#mfc .cupp h2{margin-bottom:6px}#mfc .cupb{padding:8px 0;border-top:1px solid var(--line)}#mfc .cupb .ch{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px}#mfc .cupb .cw{display:inline-flex;gap:4px;align-items:center;color:#ffd23f}
#mfc .ties{display:grid;gap:3px}#mfc .tie{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:center;font-size:13px}#mfc .tie>span{display:flex;gap:4px;align-items:center;min-width:0;overflow:hidden;white-space:nowrap}#mfc .tie>span:last-child{justify-content:flex-end}#mfc .tie .w{font-weight:700;color:#fff}#mfc .tie>span:not(.w){opacity:.6}#mfc .tie.my{background:#ffd23f14;border-radius:6px}#mfc .tie b small{font-size:10px;opacity:.7;margin-left:2px}`;document.head.appendChild(st)}
/* ---- wiring into the season ---- */
{const _nw=wNewWorld;wNewWorld=function(){const W=_nw.apply(this,arguments);try{cuSeason(W)}catch(e){console.error(e)}return W}}
{const _se=sSeasonEnd;sSeasonEnd=function(W){W.lastRank={};for(const l of W.leagues)wTable(W,l.id).forEach((x,i)=>W.lastRank[x.id]=i);for(const p of Object.values(W.players))p.sx=null;const out=_se(W);try{cuSeason(W)}catch(e){console.error(e)}return out}}
/* ---- player mode: my national-team match ---- */
function cuNTLineups(W,f,me){const mid=cuNTId(me.nat),oid=f.h===mid?f.a:f.h;return cuWith(W,[mid,oid],()=>({mid,oid,Lm:sPickXI(W,mid,{me:{pid:me.id,trust:.5}}),Lo:sPickXI(W,oid)}))}
function cuBoardNT(W,f){const me=W.players[W.me.pid],X=cuNTLineups(W,f,me),inXI=X.Lm.slots.some(p=>p&&p.id===me.id),onB=X.Lm.bench.some(p=>p.id===me.id),home=f.h===X.mid;
  const side=id=>{const n=cuNTNat(id),c=cuClub(W,id);return`<div class="side"><span style="font-size:46px;line-height:1">${NM_NATS[n].f}</span><b>${esc(c.name)}</b><small>🎽 ${Math.round(c.lv)}</small></div>`};
  const sel=inXI?`<span class="pill on">선발</span> ${appSlotName(X.Lm,me)}`:`<span class="pill off">${onB?"벤치":"명단 제외"}</span>`;
  return`<div class="board"><div class="comp"><span>${esc(cuLabel(W,f))}</span><span>${home?"홈":"원정"}</span></div><div class="vs">${side(home?X.mid:X.oid)}<div class="mid">VS</div>${side(home?X.oid:X.mid)}</div>
    <div class="foot"><div class="sel">${sel}</div><button class="btn main" data-a="play">${inXI?"경기 시작":"벤치에서 경기 보기"}</button></div></div>`}
function cuPlayNT(){const W=APP.W,f=cuMyNT(W),me=W.players[W.me.pid];if(!f)return;const X=cuNTLineups(W,f,me),inXI=X.Lm.slots.some(p=>p&&p.id===me.id),onB=X.Lm.bench.some(p=>p.id===me.id);
  if(!inXI&&!onB){const q=cuWith(W,[X.mid,X.oid],()=>sQuick(W,f,wRng(W.week*977+W.season)));q.lineups=f.h===X.mid?[X.Lm,X.Lo]:[X.Lo,X.Lm];sApply(W,f,q);appAfter(f,null,q);return}
  let tm,to,meCfg=null;cuWith(W,[X.mid,X.oid],()=>{sCtx(W,f);tm=sTeamCfg(W,X.mid,X.Lm,inXI?me.id:null);to=sTeamCfg(W,X.oid,X.Lo);const c=W.clubs[X.mid];
    if(inXI)meCfg={pid:me.id,name:me.name,look:me.look,pos:sShape(c)[tm.slotsP.findIndex(p=>p&&p.id===me.id)].pos,var:me.var,foot:me.foot,wf:me.wf,stats:sStatsToday(me),num:me.num,conf:me.conf||0,injK:sInjK(me),ppm:wPpmFlags(me)}});
  if(f.h===X.mid)to.color=sAwayKit(tm.color,to.color);else tm.color=sAwayKit(to.color,tm.color);
  APP.live={f,Lm:X.Lm,Lo:X.Lo,home:f.h===X.mid,oppId:X.oid,nt:1};sRelNorm([tm,to],meCfg);
  cmNew({seed:(Math.random()*1e9)|0,rec:true,me:meCfg,teams:[tm,to]});CAR.op={name:cuClub(W,X.oid).name};if(!inXI)CM.meOff=3;
  fx.length=0;for(const k in CK.hold)CK.hold[k]=0;CK.up=CK.down=CK.left=CK.right=CK.spr=false;CK.jx=CK.jy=CK.jm=0;if(typeof keys!=="undefined")for(const k in keys)keys[k]=false;
  CAR.on=true;CAR.match=true;CAR.paused=false;CAR.acc=1/240;CAR.watching=false;appRoot.hidden=true;carRoot.hidden=true;carHud.hidden=false;CAR.ff=false;carHud.classList.remove("bench");carHud.querySelector("[data-ff]").hidden=true;CAR_TOUCH=document.documentElement.classList.contains("touch");
  if(typeof sfx==="function")sfx("whistle",.7);try{cv.focus()}catch(e){}}
