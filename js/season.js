"use strict";
/* ================= 시즌: 선발 고르기, 엔진 팀 설정, 빠른 시뮬, 주간 진행 ================= */
/* how good a man is in a slot: his rating there, less if it is not his position, times today's condition */
function sSlotVal(p,pos){if(p.pos==="gk"||pos==="gk")return p.pos===pos?wOvr(p):10;const base=cOVR(p.st,pos),fam=p.pos===pos?0:(p.pos==="cm"&&pos==="am")||(p.pos==="am"&&pos==="cm")||(p.pos==="wg"&&pos==="fw")||(p.pos==="fw"&&pos==="wg")?4:9;return base-fam}
function sCond(p){return (.86+.14*clamp(p.fit,0,1))*(.96+.08*clamp(p.morale,0,1))}
function sShape(c){return (typeof CSHAPES!=="undefined"&&CSHAPES[c.shape])||CSHAPE}
/* the manager picks: keeper, then the slots in order of how much they matter to the shape, then a bench of five that covers the back and the front */
function sPickXI(W,cid,opt){opt=opt||{};const c=W.clubs[cid],shape=sShape(c),pool=c.squad.map(id=>W.players[id]).filter(p=>!(p.inj>0)&&!p.susp);
  const taken=new Set(),xi=[],why={};const val=(p,pos)=>sSlotVal(p,pos)*sCond(p)+(p.form.length?(avgArr(p.form.slice(-3))-6.5)*1.2:0)+(opt.jit?opt.jit(p):0)+(opt.me&&p.id===opt.me.pid?((opt.me.trust??.5)-.5)*8:0);
  const gks=pool.filter(p=>p.pos==="gk").sort((a,b)=>val(b,"gk")-val(a,"gk"));const gk=gks[0]||pool[0];taken.add(gk.id);
  const order=shape.map((s,i)=>i).sort((a,b)=>({fw:0,df:1,cm:2,am:3,wg:4}[shape[a].pos]??5)-({fw:0,df:1,cm:2,am:3,wg:4}[shape[b].pos]??5));const slots=new Array(shape.length);
  for(const i of order){const pos=shape[i].pos;let best=null,bv=-1e9;for(const p of pool){if(taken.has(p.id)||p.pos==="gk")continue;const v=val(p,pos);if(v>bv){bv=v;best=p}}if(best){taken.add(best.id);slots[i]=best}}
  /* bench: best of the rest, at least one defender and one attacker if there are any */
  const rest=pool.filter(p=>!taken.has(p.id)&&p.pos!=="gk").sort((a,b)=>val(b,b.pos)-val(a,a.pos));const bench=[];
  const need=["df","fw"];for(const n of need){const q=rest.find(p=>p.pos===n&&!bench.includes(p));if(q)bench.push(q)}for(const p of rest){if(bench.length>=5)break;if(!bench.includes(p))bench.push(p)}
  const g2=gks[1];if(g2&&bench.length<5)bench.push(g2);
  /* why a man is not starting: the one who took his place */
  for(const p of c.squad.map(id=>W.players[id])){if(p.inj>0){why[p.id]=`부상 · ${p.inj}주`;continue}if(taken.has(p.id))continue;let rival=null;
    for(let i=0;i<shape.length;i++){const s=slots[i];if(s&&(shape[i].pos===p.pos||!rival)&&shape[i].pos===p.pos)rival=s}
    if(p.pos==="gk")rival=gk;
    if(rival){const a=Math.round(val(p,p.pos)),b=Math.round(val(rival,p.pos));why[p.id]=p.fit<.75?`체력 회복 중 · ${rival.name} 선발`:a>=b-1?`${rival.name}와 경쟁 · 이번엔 ${rival.name}`:`${rival.name}에게 밀림 · 평가 ${a} vs ${b}`}else why[p.id]=`${c.shape}에는 ${CPOS[p.pos]?CPOS[p.pos].ab:"GK"} 자리가 없음 · 다른 자리 경쟁에서 밀림`}
  return {gk,slots,bench,why}}
function avgArr(a){return a.length?a.reduce((x,y)=>x+y,0)/a.length:0}
/* the engine's team spec from a club and a line-up. The human (if any) must sit in the first slot of his position: the engine puts him there */
/* kit clash: the away side changes into its second kit when the shirts look alike */
function sRGB(h){const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]}
function sKitDist(a,b){const A=sRGB(a),B=sRGB(b);return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])}
function sAwayKit(home,away){if(sKitDist(home,away)>=130)return away;for(const k of ["#f2f2f6","#1b1f2a","#2f6fdc","#7a3ff0"])if(sKitDist(home,k)>=130)return k;return away}
function sTeamCfg(W,cid,L,meId){const c=W.clubs[cid],shape=sShape(c).map(s=>Object.assign({},s));let slots=L.slots.slice();
  if(meId){const j=slots.findIndex(p=>p&&p.id===meId);if(j>=0){const pos=shape[j].pos,i=shape.findIndex(s=>s.pos===pos);if(i!==j){[slots[i],slots[j]]=[slots[j],slots[i]]}}}
  const mk=p=>({pid:p.id,var:p.var||(CPOS[p.pos]?CPOS[p.pos].vars[0].k:"metro"),st:sStatsToday(p),name:p.name,look:p.look,num:p.num,foot:p.foot,wf:p.wf,conf:p.conf||0,will:sWill(p)});
  const lv=avgArr(slots.filter(Boolean).map(p=>cOVR(p.st,p.pos)));
  return {name:c.name,color:c.color,phil:c.phil,tac:c.tac||undefined,pi:c.pi||undefined,shape:sShape(c),lv,
    roster:{gk:Object.assign(mk(L.gk),{st:sStatsToday(L.gk)}),slots:slots.map((p,i)=>p?mk(p):null)},
    bench:L.bench.map(p=>Object.assign(mk(p),{pos:p.pos,me:p.id===meId})),slotsP:slots}}
/* a tired or unhappy man plays below his numbers: fitness takes the engine's own stamina, morale shows as composure */
function sStatsToday(p){const st=Object.assign({},p.st);const m=clamp(p.morale,0,1);st.com=Math.round(clamp(st.com+(m-.6)*10+(p.conf||0)*6,20,99));return st}
/* ---- quick result for a match nobody watches: goals from the two sides' strength, fitted to the engine (see tools/jobs/qsfit.js) ---- */
/* fitted on 450 engine matches between generated clubs (tools/jobs/qsfit.js, 2026-12-17): goals 1.29/match, draws 40% */
const QS={a:-.364,b:.105,home:0};/* fitted on 450 engine matches at league level (lv 62~71): 1.56 goals a game, 32% draws */
function sTeamStr(W,cid){const L=sPickXI(W,cid);const xs=L.slots.filter(Boolean).map(p=>sSlotVal(p,p.pos)*sCond(p));const g=L.gk?wOvr(L.gk)*sCond(L.gk):50;return{str:avgArr(xs)*.85+g*.15,L}}
function sPois(r,l){let k=0,p=Math.exp(-l),s=p,u=r();while(u>s&&k<12){k++;p*=l/k;s+=p}return k}
function sQuick(W,f,r){const A=sTeamStr(W,f.h),B=sTeamStr(W,f.a),d=A.str-B.str;const lh=Math.exp(QS.a+QS.b*d+QS.home),la=Math.exp(QS.a-QS.b*d);
  const g=[sPois(r,lh),sPois(r,la)];/* scorers for the record: forwards most likely */
  const sc=[];for(const [k,L,n] of [[0,A.L,g[0]],[1,B.L,g[1]]])for(let i=0;i<n;i++){const ps=L.slots.filter(Boolean),w=ps.map(p=>({fw:5,am:3.5,wg:3,cm:1.5,df:.6}[p.pos]||1)*(p.st.sho/60));let x=r()*w.reduce((a,b)=>a+b,0),pick=ps[0];for(let j=0;j<ps.length;j++){x-=w[j];if(x<=0){pick=ps[j];break}}sc.push({t:k,pid:pick.id})}
  return{g,sc,lineups:[A.L,B.L]}}
/* ---- the week ---- */
function sMaxWeek(W){let m=0;for(const f of W.fixtures)if(f.wk>m)m=f.wk;return m}
function sMyLeague(W){const c=W.me&&wMyClub(W);return c?c.league:W.leagues[0].id}
function sMyFixture(W){const c=wMyClub(W);return W.fixtures.find(f=>f.wk===W.week&&(f.h===c.id||f.a===c.id))||null}
/* a finished match goes into the books: result, appearances, goals, ratings, form, fitness, morale, knocks */
function sApply(W,f,res){f.g=res.g.slice();f.sc=res.sc||[];f.rt=res.rt||null;const r=wRng((W.seed|0)+W.season*1000+f.wk*31+(f.h.charCodeAt(1)|0));
  const won=t=>res.g[t]>res.g[1-t],drew=res.g[0]===res.g[1];
  [f.h,f.a].forEach((cid,t)=>{const L=res.lineups[t],xi=new Set([L.gk,...L.slots.filter(Boolean)].map(p=>p.id)),played=res.played&&res.played[t]||xi;
    for(const pid of W.clubs[cid].squad){const p=W.players[pid];if(!p)continue;
      if(played.has(pid)){const pr=res.rt&&res.rt[pid];const rating=pr?pr.r:clamp(6.4+(won(t)?.35:drew?0:-.3)+(r()-.5)*1.4,4,9.5);
        p.s.apps++;p.s.rsum+=rating;p.s.min+=pr&&pr.min!=null?pr.min:90;p.wkMin=(p.wkMin||0)+(pr&&pr.min!=null?pr.min:90);if(pr){p.s.goals+=pr.goal||0;p.s.ast+=pr.ast||0}p.form.push(+rating.toFixed(1));if(p.form.length>6)p.form.shift();
        p.fit=clamp(p.fit-(pr&&pr.sta!=null?(1-pr.sta)*.8:.32),.2,1);
        p.morale=clamp(p.morale+(won(t)?.03:drew?0:-.03)+(rating-6.5)*.025,0,1);p.cfG=(p.cfG||0)+(pr&&pr.goal||0);p.cfR=rating;
        if(!pr&&r()<.012){p.inj=1+Math.floor(r()*4);sNews(W,`${p.name}(${W.clubs[cid].short}) 부상 · ${p.inj}주`,cid)}}
      else{/* not playing hurts a man who expects to */const exp=sExpectRole(W,p);p.morale=clamp(p.morale-(exp>=2?.04:exp===1?.015:0)+.005,0,1)}}
  });
  /* confidence: last game's rating and goals on top of what was there; a run of good games builds it, a run of poor ones is a slump */
  [f.h,f.a].forEach(cid=>{for(const pid of W.clubs[cid].squad){const p=W.players[pid];if(!p||p.cfR==null)continue;const g=(p.cfG||0)+f.sc.filter(x=>x.pid===pid).length;const base=p.s.apps>=4?(p.s.rsum-p.cfR)/(p.s.apps-1):6.45;/* measured against his own usual level, not a fixed mark */p.conf=clamp((p.conf||0)*.7+(p.cfR-base)*.22+g*.15,-1,1);p.cfR=null;p.cfG=0}});
  for(const x of f.sc){const p=W.players[x.pid];if(p)p.s.goals++;if(x.ast&&W.players[x.ast])W.players[x.ast].s.ast++}
  if(res.inj)for(const [pid,wk] of res.inj){const p=W.players[pid];if(p){p.inj=Math.max(p.inj||0,wk);sNews(W,`${p.name} 부상 · ${wk}주 결장`,p.club)}}}
/* how much a man expects to play: 2 key man, 1 regular, 0 squad player (his rank at his position in the club) */
function sExpectRole(W,p){const c=W.clubs[p.club];if(!c)return 0;const same=c.squad.map(id=>W.players[id]).filter(q=>q.pos===p.pos).sort((a,b)=>wOvr(b)-wOvr(a));const k=same.indexOf(p);const slots=sShape(c).filter(s=>s.pos===p.pos).length+(p.pos==="gk"?1:0);return k<Math.max(1,slots-1)?2:k<slots?1:0}
function sNews(W,text,cid){/* the news that reaches us: our league and our own club (the rest of the world is quiet unless it is about us) */const my=W.me&&wMyClub(W);if(cid&&my&&W.clubs[cid]&&W.clubs[cid].league!==my.league&&!(W.me&&W.players[W.me.pid]&&text.includes(W.players[W.me.pid].name)))return;W.news.unshift({s:W.season,wk:W.week,text,cid:cid||null});if(W.news.length>80)W.news.length=80}
function sPlayOthers(W){const r=wRng((W.seed|0)+W.season*7919+W.week*131);for(const f of W.fixtures)if(f.wk===W.week&&!f.g){const my=W.me&&wMyClub(W);if(my&&(f.h===my.id||f.a===my.id))continue;const q=sQuick(W,f,r);sApply(W,f,q)}}
/* growth, once a week, the same rule for everyone: age, playing time, character, distance to his ceiling */
function sGrow(W){const r=wRng((W.seed|0)+W.season*104729+W.week*977);for(const p of Object.values(W.players)){if(!p.club)continue;
  const a=p.age,ovr=wOvr(p),k=a<=18?7:a<=21?5:a<=24?3:a<=28?1.2:a<=30?0:-(a-30)*1.1,gap=clamp((p.pot-ovr)/8,0,1),play=clamp(p.wkMin!=null?p.wkMin/90:0,0,1);
  const cf=p.club&&W.clubs[p.club]?W.clubs[p.club].fac||0:.3;/* the club's training ground and coaches: a big club's academy brings a young player on faster */let d=k>0?k*gap*(.35+.65*play)*(.7+.6*p.pers.prof/100)*(.8+.4*cf)/18:k/18;const fr=p.form.length?p.form[p.form.length-1]:6.5;if(p.wkMin>0&&fr>=7.5)d+=.12;
  p.gx=p.gx||{};const w=p.pos==="gk"?{ctl:2,com:2,pac:1}:Object.assign({},CW[p.pos]);if(p.pos!=="gk"&&CVAR[p.var])for(const k2 in CVAR[p.var])w[k2]=(w[k2]||0)+CVAR[p.var][k2];
  if(d<0){/* decline: legs first */for(const k2 of ["pac","acc","sta"])w[k2]=(w[k2]||0)+3}
  const tot=Object.values(w).reduce((x,y)=>x+y,0);for(const k2 in w){p.gx[k2]=(p.gx[k2]||0)+d*w[k2]/tot*6*(.6+r()*.8);while(p.gx[k2]>=1){p.gx[k2]--;if(p.st[k2]<99){p.st[k2]++;if(W.me&&p.id===W.me.pid)(W.me.ups=W.me.ups||[]).push(k2)}}while(p.gx[k2]<=-1){p.gx[k2]++;if(p.st[k2]>20)p.st[k2]--}}
  p.wkMin=0}}
/* how much he puts in when he does play: a sulking man (sulk) gives what his professionalism makes him give */
function sWill(p){return p.sulk?clamp(.45+(p.pers&&p.pers.prof||50)/100*.4,.45,.85):1}
/* sulking: a man who expects to play, isn't, and is unhappy about it - unless he is professional enough to keep his head down. It ends when he is happy again */
function sSulk(W){for(const p of Object.values(W.players)){if(!(p.wkMin>0))p.conf=(p.conf||0)*.85;/* a week out: the feeling fades */if(!p.club||p.id===(W.me&&W.me.pid))continue;const exp=sExpectRole(W,p),c=W.clubs[p.club];
  if(!p.sulk&&p.morale<.36&&(exp>=2||exp>=1&&(p.pers&&p.pers.amb||50)>55)&&(p.wkMin||0)<30&&(p.pers&&p.pers.prof||50)<52){p.sulk=1;p.sulkWk=W.week;sNews(W,`${p.name}(${c.short}) 출전 시간 불만 · 훈련 태도 논란`,c.id)}
  else if(p.sulk&&p.morale>.52){p.sulk=0;sNews(W,`${p.name}(${c.short}) 다시 웃음 되찾아`,c.id)}}}
function sWeekEnd(W){sPlayOthers(W);sSulk(W);sGrow(W);for(const p of Object.values(W.players)){p.fit=clamp(p.fit+.42,0,1);if(p.inj>0)p.inj--;p.morale=clamp(p.morale+(.62-p.morale)*.05,0,1)}
  W.week++;if(W.week>sMaxWeek(W))W.seasonOver=true}
/* season over: awards, everyone a year older, the old leave, the young arrive, a new fixture list */
function sSeasonEnd(W){const r=wRng((W.seed|0)+W.season*31337),lid=sMyLeague(W),T=wTable(W,lid),L=wLeague(W,lid),mine=new Set(L.clubs),ps=Object.values(W.players).filter(p=>p.club),lp=ps.filter(p=>mine.has(p.club));
  const top=lp.slice().sort((a,b)=>b.s.goals-a.s.goals||b.s.ast-a.s.ast)[0],mvp=lp.filter(p=>p.s.apps>=8).sort((a,b)=>b.s.rsum/b.s.apps-a.s.rsum/a.s.apps)[0],young=lp.filter(p=>p.age<=21&&p.s.apps>=6).sort((a,b)=>b.s.rsum/b.s.apps-a.s.rsum/a.s.apps)[0];
  const sum={season:W.season,league:lid,champ:T[0].id,table:T.map(t=>({id:t.id,pts:t.pts,gf:t.gf,ga:t.ga})),top:top&&{pid:top.id,n:top.s.goals},mvp:mvp&&{pid:mvp.id,r:+(mvp.s.rsum/mvp.s.apps).toFixed(2)},young:young&&{pid:young.id},champs:{}};
  for(const l of W.leagues)sum.champs[l.id]=wTable(W,l.id)[0].id;
  (W.history=W.history||[]).push(sum);
  for(const p of ps){if(p.s.apps)p.car.push({s:W.season,club:p.club,apps:p.s.apps,goals:p.s.goals,ast:p.s.ast,r:+(p.s.rsum/p.s.apps).toFixed(2)});p.s={apps:0,goals:0,ast:0,rsum:0,min:0};p.age++;p.form=[]}
  /* retirements (never me) and youth intake, so squads hold their size. The academy's boys are mostly local, and how good they can become is their country's youth development plus the club's own facilities */
  W.usedNames=new Set(ps.map(q=>q.name));
  for(const c of Object.values(W.clubs)){for(const id of c.squad.slice()){const p=W.players[id];if(W.me&&p.id===W.me.pid)continue;if(p.age>=33&&r()<(p.age-32)*.28){c.squad.splice(c.squad.indexOf(id),1);p.club=null;p.retired=W.season;sNews(W,`${p.name}(${c.short}) 은퇴`,c.id)}}
    while(c.squad.length<16){const need=["gk","df","cm","wg","fw","df","cm","am"].find(pos=>c.squad.map(i=>W.players[i]).filter(q=>q.pos===pos).length<(pos==="gk"?2:pos==="df"?4:2))||wPick(r,["df","cm","wg","fw"]);
      const nat=r()<.9?c.nat:wForeign(r,c.nat,c.lv-6);const p=wGenPlayer(r,W,c,need,c.lv-8,16+Math.floor(r()*2),nat);p.pot=Math.round(clamp(p.pot+r()*6+(c.fac||0)*6,40,97));c.squad.push(p.id);sNews(W,`${c.short} 유스 ${p.name}(${p.age}) 1군 합류`,c.id)}
    wNumbers(W,c)}
  delete W.usedNames;
  /* promotion and relegation: the bottom two of each division swap with the top two below. A club's level drifts toward what its division pays */
  const rank={};for(const l of W.leagues)wTable(W,l.id).forEach((x,i)=>rank[x.id]=i);
  const moves=[];
  for(const n in NM_NATS){const N=NM_NATS[n];for(let t=1;t<N.tiers;t++){const A=wLeague(W,n+t),B=wLeague(W,n+(t+1));if(!A||!B)continue;const down=A.clubs.slice().sort((a,b)=>rank[b]-rank[a]).slice(0,2),up=B.clubs.slice().sort((a,b)=>rank[a]-rank[b]).slice(0,2);moves.push([A,B,down,up])}}
  for(const [A,B,down,up] of moves){A.clubs=A.clubs.filter(id=>!down.includes(id)).concat(up);B.clubs=B.clubs.filter(id=>!up.includes(id)).concat(down);
    for(const id of up){W.clubs[id].league=A.id;sNews(W,`${W.clubs[id].name} ${A.name} 승격`,id)}for(const id of down){W.clubs[id].league=B.id;sNews(W,`${W.clubs[id].name} ${B.name} 강등`,id)}}
  for(const l of W.leagues)for(const id of l.clubs){const c=W.clubs[id];c.lv=Math.round((c.lv*.85+(wLeagueLv(l.nat,l.tier)+(5-rank[id]))*.15)*10)/10;c.fac=clamp((c.lv-50)/28,0,1)}
  W.season++;W.week=1;W.seasonOver=false;W.fixtures=[];for(const l of W.leagues)W.fixtures.push(...wSchedule(r,l.clubs,W.season,l.id));return sum}
/* ---- the first contract: clubs in his own country at his level offer a first-team place; the biggest club there that would take him offers its academy. A country with no club near his level: the nearest ones in his region */
function sStartOffers(W,p){const ovr=wOvr(p),home=NM_NATS[p.nat]&&!NM_NATS[p.nat].hide?p.nat:"KR",cl=Object.values(W.clubs),out=[];
  const near=x=>{const d=ovr-x.lv;return d>=-6&&d<=4};
  let first=cl.filter(c=>c.nat===home&&near(c));if(first.length<2)first=first.concat(cl.filter(c=>c.nat!==home&&near(c)&&wProx(c.nat,home)>=.5));
  first.sort((a,b)=>b.lv-a.lv);const pick=[];if(first.length){pick.push(first[0]);if(first.length>2)pick.push(first[Math.floor(first.length/2)]);if(first.length>1)pick.push(first[first.length-1])}
  for(const c of pick)out.push({cid:c.id,kind:"first"});
  const big=cl.filter(c=>c.nat===home&&c.lv-ovr>8).sort((a,b)=>b.lv-a.lv)[0];if(big)out.unshift({cid:big.id,kind:"academy"});
  if(!out.length){const c=cl.slice().sort((a,b)=>Math.abs(a.lv-ovr)-Math.abs(b.lv-ovr))[0];out.push({cid:c.id,kind:"first"})}
  return out}
