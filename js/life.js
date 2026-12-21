"use strict";
/* ================= 경기 전 미션·올해의 선수·주장·동료와 경쟁자 (v114) =================
   None of it touches the engine: missions are read from the match record, awards from the season's numbers,
   the armband and the friendships from who plays with whom. They come back through trust, morale and fame. */
/* ---- the manager's task for me before a match, by position ---- */
const LF_MIS={fw:[["goal",1,"⚽","골"],["sh",3,"🎯","슈팅"]],wg:[["kp",2,"🅰️","기회 창출"],["dr",3,"🪄","드리블 성공"]],am:[["kp",2,"🅰️","기회 창출"],["ast",1,"🤝","도움"]],
  cm:[["kp",1,"🅰️","기회 창출"],["def",3,"🛡️","태클·가로채기"]],df:[["def",4,"🛡️","태클·가로채기"],["cs",1,"🧱","무실점"]],gk:[["sv",3,"🧤","선방"],["cs",1,"🧱","무실점"]]};
function lfMission(W){if(!W.me||W.mode==="manager"||W.seasonOver)return null;const me=W.players[W.me.pid];if(!me)return null;const f=sMyFixture(W)||(typeof cuMyNT==="function"?cuMyNT(W):null);if(!f||f.g)return null;
  const key=W.season+"|"+W.week;if(W.me.mis&&W.me.mis.key===key)return W.me.mis;const r=wRng((W.seed|0)+W.season*331+W.week*17),L=LF_MIS[me.pos]||LF_MIS.cm;
  const o=r()<.2?["rt",7,"⭐","평점"]:L[Math.floor(r()*L.length)];W.me.mis={key,k:o[0],n:o[1],ico:o[2],lab:o[3]};return W.me.mis}
function lfMisVal(k,r,ga){if(!r)return 0;return k==="def"?(r.tk||0)+(r.it||0):k==="cs"?(ga===0&&r.min>=60?1:0):k==="rt"?r.r:(r[k]||0)}
/* ---- who I play with: a team-mate on the pitch with me grows closer, more when one sets the other up ---- */
function lfBond(W,f,res,me){if(!res.rt||!res.rt[me.id]||!res.rt[me.id].min)return;const rel=W.me.rel=W.me.rel||{};const side=(res.played||[]).find(s=>s&&s.has&&s.has(me.id));if(!side)return;
  for(const pid of side){if(pid===me.id)continue;rel[pid]=Math.min(1,(rel[pid]||0)+.04)}
  for(const x of (f.sc||[])){if(x.pid===me.id&&x.ast&&side.has(x.ast))rel[x.ast]=Math.min(1,(rel[x.ast]||0)+.15);if(x.ast===me.id&&x.pid&&side.has(x.pid))rel[x.pid]=Math.min(1,(rel[x.pid]||0)+.15)}}
function lfFriend(W){const me=W.players[W.me&&W.me.pid];if(!me)return null;let best=null,bv=.45;for(const [pid,v] of Object.entries(W.me.rel||{})){const p=W.players[pid];if(!p||p.club!==me.club)continue;if(v>bv){bv=v;best=p}}return best}
function lfRival(W){const me=W.players[W.me&&W.me.pid],c=me&&W.clubs[me.club];if(!c)return null;const same=c.squad.map(id=>W.players[id]).filter(p=>p&&p!==me&&p.pos===me.pos);if(!same.length)return null;
  const o=wOvr(me);return same.sort((a,b)=>Math.abs(wOvr(a)-o)-Math.abs(wOvr(b)-o))[0]}
/* ---- the armband: the most respected man - years at the club, age, professionalism, a leader's nature ---- */
function lfCapScore(W,p,c){const yrs=(p.car||[]).filter(x=>x.club===c.id).length;return (p.pers&&p.pers.prof||50)*.4+Math.min(p.age,32)*1.2+yrs*4+wOvr(p)*.3+(p.quirk==="leader"?15:0)+(p.quirk==="diva"?-10:0)}
function lfCaptains(W){for(const c of Object.values(W.clubs)){const ps=c.squad.map(id=>W.players[id]).filter(Boolean);if(!ps.length)continue;const best=ps.sort((a,b)=>lfCapScore(W,b,c)-lfCapScore(W,a,c))[0];const old=c.cap;c.cap=best.id;
  if(W.me&&best.id===W.me.pid&&old!==best.id&&W.mode!=="manager"){sChron(W,`${c.name} 주장 완장`,"©️");best.morale=clamp(best.morale+.08,0,1);W.me.fame=clamp((W.me.fame||0)+.03,0,1)}}}
/* ---- the year's best: rating, goals and assists weighted by how strong the league is, plus what was won ---- */
function lfAwards(W){W.awards=W.awards||{};if(W.awards[W.season])return W.awards[W.season];const won={},lgK=c=>{const L=wLeague(W,c.league);return clamp((wLeagueLv(L.nat,L.tier)-45)/30,.3,1.25)};
  for(const l of W.leagues){const T=wTable(W,l.id);if(T[0]&&T[0].p)won[T[0].id]=(won[T[0].id]||0)+6*lgK(W.clubs[T[0].id])}
  for(const h of (W.cupHist||[]))if(h.s===W.season){const cup=W.cups&&W.cups[h.id];const v=!cup?2:cup.kind==="con"?8:cup.kind==="nt"?(h.id==="WC"?10:6):2.5;if(cup&&cup.kind==="nt"){(won[h.w]=won[h.w]||0);won[h.w]+=v}else won[h.w]=(won[h.w]||0)+v*(cup&&cup.kind==="dom"?lgK(W.clubs[h.w]||{league:W.leagues[0].id}):1)}
  const out=[];for(const p of Object.values(W.players)){if(!p.club||!p.s||p.s.apps<8)continue;const c=W.clubs[p.club];if(!c)continue;const k=Math.pow(lgK(c),1.6),avg=p.s.rsum/p.s.apps;/* a goal in a big league is worth much more than one in a small league */
    let sc=(avg-6.3)*9*Math.min(1,p.s.apps/14)*(.5+.5*k)+(p.s.goals*.55+p.s.ast*.3)*k+(p.sx?(p.sx.goals||0)*.3*k:0)+(won[c.id]||0)*(p.s.apps/18)+(p.pos==="gk"?(p.s.cs||0)*.35*k:0);
    if(p.nt&&won[cuNTId?cuNTId(p.nat):""])sc+=won[cuNTId(p.nat)]*.8;out.push({pid:p.id,name:p.name,nat:p.nat,club:c.id,pos:p.pos,sc:+sc.toFixed(1),g:p.s.goals,a:p.s.ast,r:+avg.toFixed(2)})}
  out.sort((a,b)=>b.sc-a.sc);const top=out.slice(0,10);const team=[out.find(x=>x.pos==="gk")].concat(out.filter(x=>x.pos==="df").slice(0,2),out.filter(x=>x.pos==="cm"||x.pos==="dm"||x.pos==="am").slice(0,2),out.filter(x=>x.pos==="wg"||x.pos==="fw").slice(0,2)).filter(Boolean);
  const meId=W.me&&W.me.pid,mi=out.findIndex(x=>x.pid===meId);const A={top,team,me:mi>=0?{rank:mi+1,sc:out[mi].sc}:null};W.awards[W.season]=A;
  if(meId&&W.mode!=="manager"&&mi>=0&&mi<10){sChron(W,`올해의 선수 ${mi+1}위`,mi===0?"🥇":"🏅");W.me.fame=clamp((W.me.fame||0)+(mi===0?.15:mi<3?.08:.04),0,1)}
  if(meId&&team.some(x=>x.pid===meId))sChron(W,"올해의 팀 선정","🌟");return A}
function lfAwardsHTML(W){const A=lfAwards(W);if(!A||!A.top.length)return"";const me=W.me&&W.me.pid;
  const row=(x,i)=>{const c=W.clubs[x.club];return`<div class="aw${x.pid===me?" me":""}" data-pp="${x.pid}"><span class="ar num">${i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}</span><canvas data-pv="${x.pid}" width="34" height="34"></canvas><span class="an"><span>${appFlag(x.nat)} <b>${esc(x.name)}</b></span><small>${c?appBadge(c,13)+" "+esc(c.short):""}</small></span><span class="as"><i style="width:${Math.round(clamp(x.sc/A.top[0].sc,0,1)*100)}%"></i></span><span class="num dim">${x.g}⚽ ${x.a}🅰️</span></div>`};
  return`<div class="panel awp"><h2>🏅</h2>${A.top.map(row).join("")}${A.me&&A.me.rank>10?`<div class="aw me"><span class="ar num">${A.me.rank}</span><span class="an"><b>${esc(W.players[me].name)}</b></span></div>`:""}
   <h2 style="margin-top:14px">🌟</h2><div class="awt">${A.team.map(x=>`<div data-pp="${x.pid}" class="${x.pid===me?"me":""}"><canvas data-pv="${x.pid}" width="40" height="40"></canvas><small>${appPosChip?appPosChip(x.pos):x.pos}</small><b>${esc(nmShort?nmShort(x.name,x.nat):x.name)}</b></div>`).join("")}</div></div>`}
/* ---- home: the people around me (armband, friend, rival) and today's task ---- */
function lfPeopleHTML(W){const me=W.players[W.me.pid],c=W.clubs[me.club];if(!c)return"";const cap=W.players[c.cap],fr=lfFriend(W),rv=lfRival(W);
  const chip=(p,ico,tip,extra)=>p?`<div class="pp" data-pp="${p.id}" data-tip="${tip}"><canvas data-pv="${p.id}" width="40" height="40"></canvas><span>${ico}</span><b>${esc(p.id===me.id?"나":nmShort?nmShort(p.name,p.nat):p.name)}</b>${extra||""}</div>`:"";
  return`<div class="panel ppl">${chip(cap,"©️","주장")}${chip(fr,"🤝","친한 동료",`<u style="--v:${Math.round(((W.me.rel||{})[fr&&fr.id]||0)*100)}%"></u>`)}${chip(rv,"⚔️","경쟁자",`<small class="num">${rv?wOvr(rv):""} <span class="dim">vs</span> ${wOvr(me)}</small>`)}</div>`}
function lfMisChip(W){const m=lfMission(W);if(!m)return"";return`<span class="mis" data-tip="감독 주문">${m.ico} ${m.lab} ${m.k==="rt"?m.n.toFixed(1)+"+":m.n}</span>`}
if(typeof document!=="undefined"){const st=document.createElement("style");st.textContent=`#mfc .mis{display:inline-flex;gap:4px;align-items:center;background:#ffd23f22;border:1px solid #ffd23f66;color:#ffd23f;border-radius:999px;padding:2px 10px;font-size:13px;margin-left:6px}
#mfc .ppl{display:flex;gap:10px;flex-wrap:wrap}#mfc .ppl .pp{display:grid;grid-template-columns:40px auto;grid-template-rows:auto auto;column-gap:6px;align-items:center;background:#ffffff08;border-radius:12px;padding:6px 10px;cursor:pointer;position:relative}#mfc .ppl .pp canvas{grid-row:1/3;border-radius:8px}#mfc .ppl .pp b{font-size:13px}#mfc .ppl .pp small{font-size:12px}#mfc .ppl .pp u{display:block;height:4px;border-radius:2px;background:linear-gradient(90deg,#ff7ab6 var(--v),#ffffff22 var(--v));width:60px}
#mfc .awp .aw{display:grid;grid-template-columns:28px 34px 1fr 90px auto;gap:8px;align-items:center;padding:4px 0;cursor:pointer}#mfc .awp .aw canvas{border-radius:6px}#mfc .awp .aw.me{background:#ffd23f18;border-radius:8px}#mfc .awp .an{display:flex;flex-direction:column;min-width:0;overflow:hidden;white-space:nowrap}#mfc .awp .an small{font-size:11px;opacity:.7}#mfc .awp .as{height:6px;background:#ffffff14;border-radius:3px;overflow:hidden}#mfc .awp .as i{display:block;height:100%;background:#ffd23f}
#mfc .awt{display:flex;gap:8px;flex-wrap:wrap}#mfc .awt>div{display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;padding:4px;border-radius:8px}#mfc .awt>div.me{background:#ffd23f22}#mfc .awt b{font-size:12px}`;document.head.appendChild(st)}
/* ---- wiring ---- */
{const _nw=wNewWorld;wNewWorld=function(){const W=_nw.apply(this,arguments);try{lfCaptains(W)}catch(e){}return W}}
{const _se=sSeasonEnd;sSeasonEnd=function(W){try{lfAwards(W)}catch(e){console.error(e)}const out=_se(W);try{lfCaptains(W)}catch(e){}return out}}
if(typeof appAfter==="function"){const _aa=appAfter;appAfter=function(f,M,res){const W=APP.W,me=W.players[W.me.pid],m=W.me.mis;_aa(f,M,res);try{lfBond(W,f,res,me);
  const r=res.rt&&res.rt[me.id],A=APP.after;if(m&&A&&r&&r.min>0){const home=f.nt?f.h===cuNTId(me.nat):f.h===me.club,ga=f.g?(home?f.g[1]:f.g[0]):0,v=lfMisVal(m.k,r,ga),ok=v>=m.n;
    if(ok){W.me.trust=clamp(W.me.trust+.05,0,1);me.morale=clamp(me.morale+.03,0,1)}else W.me.trust=clamp(W.me.trust-.015,0,1);A.notes.unshift(`${ok?"✅":"❌"} ${m.ico} ${m.lab} ${m.k==="rt"?v.toFixed(1):v}/${m.k==="rt"?m.n.toFixed(1):m.n}${ok?" · 감독 신뢰 ↑":""}`);W.me.mis=null;wSave(W);appResult()}}catch(e){console.error(e)}}}
if(typeof appHome==="function"){const _ah=appHome;appHome=function(){const W=APP.W;_ah.apply(this,arguments);try{if(!W||W.mode==="manager"||W.seasonOver||APP.tab!=="home")return;const W2=APP.W;if(!W2.clubs[(W2.players[W2.me.pid]||{}).club])return;if(!W2.clubs[W2.players[W2.me.pid].club].cap)lfCaptains(W2);
  const sel=appRoot.querySelector(".board .sel");if(sel)sel.insertAdjacentHTML("beforeend",lfMisChip(W2));const st=appRoot.querySelector(".grid .stack");if(st&&st.children[1])st.children[1].insertAdjacentHTML("afterend",lfPeopleHTML(W2));appPaint()}catch(e){console.error(e)}}}
if(typeof appSeasonEnd==="function"){const _as=appSeasonEnd;appSeasonEnd=function(){_as.apply(this,arguments);try{const g=appRoot.querySelector(".page");if(g){g.insertAdjacentHTML("beforeend",`<div style="margin-top:16px">${lfAwardsHTML(APP.W)}</div>`);appPaint()}}catch(e){console.error(e)}}}
if(typeof mgrSeasonEnd==="function"){const _ms=mgrSeasonEnd;mgrSeasonEnd=function(){_ms.apply(this,arguments);try{const g=appRoot.querySelector(".page");if(g&&APP.W&&APP.W.seasonOver){g.insertAdjacentHTML("beforeend",`<div style="margin-top:16px">${lfAwardsHTML(APP.W)}</div>`);appPaint()}}catch(e){console.error(e)}}}
