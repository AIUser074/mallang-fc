"use strict";
/* ================= 시즌: 선발 고르기, 엔진 팀 설정, 빠른 시뮬, 주간 진행 ================= */
/* how good a man is in a slot: his rating there, less if it is not his position, times today's condition */
function sSlotVal(p,pos){if(p.pos==="gk"||pos==="gk")return p.pos===pos?wOvr(p):10;const base=cOVR(p.st,pos),fam=p.pos===pos?0:(p.pos==="cm"&&pos==="am")||(p.pos==="am"&&pos==="cm")||(p.pos==="wg"&&pos==="fw")||(p.pos==="fw"&&pos==="wg")?4:9;return base-fam}
function sCond(p){return (.86+.14*clamp(p.fit,0,1))*(.96+.08*clamp(p.morale,0,1))}
function sShape(c){return (typeof CSHAPES!=="undefined"&&CSHAPES[c.shape])||CSHAPE}
/* the manager picks: keeper, then the slots in order of how much they matter to the shape, then a bench of everyone else fit (up to nine) that covers the back and the front */
function sPickXI(W,cid,opt){opt=opt||{};if(!opt.noMgr&&!opt.lite&&W.clubs[cid]&&W.clubs[cid].mgr&&W.clubs[cid].mgr.me&&typeof mgrXI==="function"){const L=mgrXI(W,cid);if(L)return L}const c=W.clubs[cid],shape=sShape(c),pool=c.squad.map(id=>W.players[id]).filter(p=>!(p.inj>0)&&!p.susp);
  const taken=new Set(),xi=[],why={};const val=(p,pos)=>sSlotVal(p,pos)*sCond(p)+(p.form.length?(avgArr(p.form.slice(-3))-6.5)*(typeof cbFormK==="function"?cbFormK(c):1.2):0)+(typeof cbPickAdj==="function"?cbPickAdj(c,p):0)+(opt.jit?opt.jit(p):0)+(opt.me&&p.id===opt.me.pid?((opt.me.trust??.5)-.5)*8:0);
  const gks=pool.filter(p=>p.pos==="gk").sort((a,b)=>val(b,"gk")-val(a,"gk"));const gk=gks[0]||pool[0];taken.add(gk.id);
  const order=shape.map((s,i)=>i).sort((a,b)=>({fw:0,df:1,cm:2,am:3,wg:4}[shape[a].pos]??5)-({fw:0,df:1,cm:2,am:3,wg:4}[shape[b].pos]??5));const slots=new Array(shape.length);
  /* each man where he is best (v129): the strongest player-and-place pair first, then the next. Filling the slots in a fixed order put a 97 attacking midfielder in a back line because the back line was filled first */
  {const C=[];for(const i of order)for(const p of pool){if(p.pos==="gk")continue;C.push([val(p,shape[i].pos)+(p.pos===shape[i].pos?.5:0)-order.indexOf(i)*.01,i,p])}C.sort((a,b)=>b[0]-a[0]);
   for(const [v,i,p] of C){if(slots[i]||taken.has(p.id))continue;taken.add(p.id);slots[i]=p}}
  /* bench: best of the rest, at least one defender and one attacker if there are any */
  const rest=pool.filter(p=>!taken.has(p.id)&&p.pos!=="gk").sort((a,b)=>val(b,b.pos)-val(a,a.pos));const bench=[];
  const need=["df","fw"];for(const n of need){const q=rest.find(p=>p.pos===n&&!bench.includes(p));if(q)bench.push(q)}for(const p of rest){if(bench.length>=8)break;if(!bench.includes(p))bench.push(p)}
  const g2=gks[1];if(g2&&bench.length<9)bench.push(g2);/* everyone fit who is not starting sits on the bench (up to 9); only five may come on */
  /* why a man is not starting: the one who took his place */
  if(!opt.lite)for(const p of c.squad.map(id=>W.players[id])){if(p.inj>0){why[p.id]=`부상 · ${p.inj}주`;continue}if(taken.has(p.id))continue;let rival=null;
    for(let i=0;i<shape.length;i++){const s=slots[i];if(s&&(shape[i].pos===p.pos||!rival)&&shape[i].pos===p.pos)rival=s}
    if(p.pos==="gk")rival=gk;
    if(rival){const a=Math.round(val(p,p.pos)),b=Math.round(val(rival,p.pos));why[p.id]=p.fit<.75?`체력 회복 중 · ${rival.name} 선발`:a>=b-1?`${rival.name}와 경쟁 · 이번엔 ${rival.name}`:`${rival.name}에게 밀림 · 평가 ${a} vs ${b}`}else why[p.id]=`${c.shape}에는 ${CPOS[p.pos]?CPOS[p.pos].ab:"GK"} 자리가 없음 · 다른 자리 경쟁에서 밀림`}
  return {gk,slots,bench,why}}
function avgArr(a){return a.length?a.reduce((x,y)=>x+y,0)/a.length:0}
/* the engine's team spec from a club and a line-up. The human (if any) must sit in the first slot of his position: the engine puts him there */
/* kit clash: the away side changes into its second kit when the shirts look alike */
function sRGB(h){const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]}
function sKitDist(a,b){const A=sRGB(a),B=sRGB(b);return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])}
function sAwayKit(home,away){if(sKitDist(home,away)>=190)return away;for(const k of ["#f2f2f6","#1b1f2a","#e31b23","#2f6fdc","#facc15"])if(sKitDist(home,k)>=190)return k;return away}
function sTeamCfg(W,cid,L,meId){const c=W.clubs[cid],shape=sShape(c).map(s=>Object.assign({},s));let slots=L.slots.slice();
  if(meId){const j=slots.findIndex(p=>p&&p.id===meId);if(j>=0){const pos=shape[j].pos,i=shape.findIndex(s=>s.pos===pos);if(i!==j){[slots[i],slots[j]]=[slots[j],slots[i]]}}}
  const mk=p=>({pid:p.id,var:p.var||(CPOS[p.pos]?CPOS[p.pos].vars[0].k:"metro"),st:sStatsToday(p),name:p.name,look:p.look,num:p.num,foot:p.foot,wf:p.wf,conf:p.conf||0,will:sWill(p),injK:sInjK(p),ppm:wPpmFlags(p)});
  const lv=avgArr(slots.filter(Boolean).map(p=>cOVR(p.st,p.pos)));
  /* a player's habits (his playing style) are his own instructions unless the manager sets one */
  const tpi=slots.map(p=>{if(!p)return{};const o=p.arch&&W_ARCH[p.arch]?Object.assign({},W_ARCH[p.arch].pi):{};for(const k of p.ppm||[])if(W_PPM[k]&&W_PPM[k].pi)Object.assign(o,W_PPM[k].pi);return o}),pi=tpi.map((x,i)=>Object.assign({},x,(c.pi&&c.pi[i])||{}));
  return {name:c.name,color:c.color,phil:c.phil,tac:c.tac||undefined,pi,tpi,shape:sShape(c),lv,
    roster:{gk:Object.assign(mk(L.gk),{st:sStatsToday(L.gk)}),slots:slots.map((p,i)=>p?mk(p):null)},
    bench:L.bench.map(p=>Object.assign(mk(p),{pos:p.pos,me:p.id===meId})),benchN:L.bench.length,subs:5,slotsP:slots}}
/* a tired or unhappy man plays below his numbers: fitness takes the engine's own stamina, morale shows as composure */
function sStatsToday(p){const st=Object.assign({},p.st);const m=clamp(p.morale,0,1);st.com=Math.round(clamp(st.com+(m-.6)*10+(p.conf||0)*6-(1-(p.adapt??1))*10,20,99));
  const f=sDayForm(p);if(f)for(const k in st)if(typeof st[k]==="number")st[k]=Math.round(clamp(st[k]+f,20,99));return st}
/* the day's form from his hidden character: an inconsistent player swings up to +-6 from week to week, a big-game player rises in a big match (and a small-game one shrinks), a superstitious one plays better at home. S_CTX is set for the match being built */
let S_CTX={big:0,home:-1,W:null};
function sHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return((h>>>0)%100000)/100000}
function sDayForm(p){const P=p.pers||{},W=S_CTX.W;let f=0;if(P.temp!=null&&W)f+=(sHash(p.id+"|"+W.season+"|"+W.week)-.5)*2*(P.temp/100)*6;
  if(S_CTX.big&&P.big!=null)f+=(P.big-50)/50*4;if(p.quirk==="jinx"&&S_CTX.home>=0)f+=(p.club&&S_CTX.home===p.club)?3:-2;return Math.round(f)}
/* injury proneness: x0.5 for the iron men, x2 for the glass ones */
function sInjK(p){const v=p.pers&&p.pers.injp!=null?p.pers.injp:50;return clamp(.5+v/66,.5,2)*(p.quirk==="iron"?.6:p.quirk==="glass"?1.4:1)}
/* a big match: both sides in their league's top three, or the same city */
function sBigMatch(W,f){const a=W.clubs[f.h],b=W.clubs[f.a];if(!a||!b)return 0;if(a.short&&a.short===b.short)return 1;if(!a.league||a.league!==b.league||(typeof sRd==='function'?sRd(W):W.week)<4)return 0;const T=wTable(W,a.league),ia=T.findIndex(x=>x.id===a.id),ib=T.findIndex(x=>x.id===b.id);return ia>=0&&ib>=0&&ia<3&&ib<3?1:0}
function sCtx(W,f){S_CTX={big:f?sBigMatch(W,f):0,home:f?f.h:-1,W}}
/* ---- quick result for a match nobody watches: goals from the two sides' strength, fitted to the engine (see tools/jobs/qsfit.js) ---- */
/* fitted on 450 engine matches between generated clubs (tools/jobs/qsfit.js, 2026-12-17): goals 1.29/match, draws 40% */
const QS={a:-0.054,b:0.060,home:0};/* fitted on 640 engine matches with real world line-ups (v175): 2.07 goals a game, 30% draws */
function sTeamStr(W,cid){const L=sPickXI(W,cid);const ps=L.slots.filter(Boolean),xs=ps.map(p=>sSlotVal(p,p.pos)*sCond(p)+sDayForm(p));const g=L.gk?wOvr(L.gk)*sCond(L.gk):50,avg=avgArr(xs);
  /* a man far better than his team-mates makes chances on his own. star = each player's share of the scoring times how far above the team he is */
  const sw=ps.map(p=>S_QW.g[p.pos]||.12),swt=sw.reduce((a,b)=>a+b,0)||1;let star=0;ps.forEach((p,i)=>{star+=sw[i]/swt*Math.max(0,xs[i]-avg)});
  return{str:avg*.85+g*.15,star,avg,xs,L}}
/* the quick sim, fitted to the engine (v108, /home/claude/work/cal: 640 engine matches with real line-ups + the one-star test):
   who does what = position weight x exp(slope x skill) x exp(kappa x how far above the team); team totals = engine means and how they move with the strength gap */
const S_QW={g:{df:0.026,cm:0.053,dm:0.053,wg:0.441,am:0.537,fw:1}/* v175: engine goals per 90 by slot (fw 0.542), 6-minute matches, starters and subs alike */,sh:{df:.20,cm:.34,dm:.34,wg:.88,am:.64,fw:1},a:{df:.25,cm:.5,dm:.5,wg:1,am:.8,fw:.9},kp:{df:.33,cm:.51,dm:.51,wg:1,am:.82,fw:.99},
  tk:{df:.53,cm:1,dm:1,wg:.7,am:.99,fw:.67},it:{df:.76,cm:.97,dm:.97,wg:.8,am:1,fw:.94},dr:{df:.36,cm:.55,dm:.55,wg:.89,am:.85,fw:1}};
const S_QSK={g:["sho",0],sh:["sho",.001],a:["pas",.024],kp:["pas",.026],tk:["tac",.02],it:["int",0],dr:["dri",.04]};
/* one forward +10 over his side scores 3x, +20 7x (engine); the same slope fits the forwards of real squads */
const S_SCK=.07,S_STAR=.06,S_STAR0=.96/* the typical side already has some spread: QS was fitted on those */;
/* team totals a game (engine): exp(a + b x strength gap) */
/* engine goals per 90 by slot within each shape (v129, 640 calibration matches): with one striker and no wide men the midfielders score far more (3-2-1: cm .069 vs .006 in 1-2-2-1) */
const S_QF={"df2-cm1-wg2-fw1": {"df": 0.023, "cm": 0.023, "wg": 0.158, "fw": 0.705}, "df3-cm1-fw2": {"df": 0.006, "cm": 0.063, "fw": 0.415}, "df2-cm2-fw2": {"df": 0.026, "cm": 0.022, "fw": 0.499}, "df1-cm2-wg2-fw1": {"df": 0.005, "cm": 0.005, "wg": 0.197, "fw": 0.529}, "df2-cm1-am1-fw2": {"df": 0.003, "cm": 0.021, "am": 0.104, "fw": 0.502}, "df2-cm2-am1-fw1": {"df": 0.012, "cm": 0.018, "am": 0.256, "fw": 0.707}, "df3-cm2-fw1": {"df": 0.02, "cm": 0.048, "fw": 0.639}, "df2-cm1-am1-wg2": {"df": 0.017, "cm": 0.049, "am": 0.455, "wg": 0.332}, "df2-cm1-am2-fw2": {"df": 0.0, "cm": 0.0, "am": 0.0, "fw": 0.5}};
function sQFKey(xs){const n={};for(const x of xs){const k=x==="dm"?"cm":x;n[k]=(n[k]||0)+1}return ["df","cm","am","wg","fw"].filter(k=>n[k]).map(k=>k+n[k]).join("-")}
const S_QMIN={df:85,cm:64,dm:64,am:45,fw:57,wg:53},S_QGRP={fw:['fw','wg','am'],wg:['wg','fw','am'],am:['am','wg','cm','fw'],cm:['cm','dm','am'],dm:['dm','cm'],df:['df']};/* engine (v128 calibration line-ups): a starter's average minutes by slot, and who comes on for him */
const S_QT={sh:[1.582,0.0664],kp:[1.043,0.0708],tk:[2.547,0.0226],it:[2.062,0.0126],dr:[1.680,0.0202],sv:[0.146,-0.0655]},S_QAST=0.53;
function sPois(r,l){let k=0,p=Math.exp(-l),s=p,u=r();while(u>s&&k<12){k++;p*=l/k;s+=p}return k}
function sQPas(p){return(p.st.vis+p.st.spa+(p.st.cro||p.st.lpa||60))/3}
function sQW(k,p,rel,pos){const [sk,sl]=S_QSK[k],v=sk==="pas"?sQPas(p):(p.st[sk]||60);return(S_QW[k][pos||p.pos]||.3)/* the slot he plays, not the position on his card: the engine's rates go with the slot (v129 check: a 97 AM played deep scored 3% of his team's goals, not 54%) */*Math.exp(sl*(v-70))*(k==="g"||k==="sh"?Math.exp(S_SCK*rel):1)}
function sQuick(W,f,r){sCtx(W,f);const A=sTeamStr(W,f.h),B=sTeamStr(W,f.a),d=A.str-B.str;const lh=Math.exp(QS.a+QS.b*d+QS.home+S_STAR*(A.star-S_STAR0)),la=Math.exp(QS.a-QS.b*d+S_STAR*(B.star-S_STAR0));
  const g=[sPois(r,lh),sPois(r,la)];
  const pick=(ps,w)=>{let x=r()*w.reduce((a,b)=>a+b,0);for(let j=0;j<ps.length;j++){x-=w[j];if(x<=0)return ps[j]}return ps[ps.length-1]};
  const st={},S=id=>st[id]||(st[id]={sh:0,kp:0,tk:0,it:0,sv:0,dr:0}),sc=[];
  const mins={},subIn={},played=[new Set(),new Set()];
  [[0,A],[1,B]].forEach(([k,T])=>{const cid=k?f.a:f.h,sh=W.clubs[cid]?sShape(W.clubs[cid]):[],xi=T.L.slots.map((p,j)=>p?{p,pos:(sh[j]||{}).pos||p.pos,rv:(T.xs[j]||T.avg)-T.avg}:null).filter(Boolean);if(!xi.length)return;
    /* minutes (v129): in the engine a starter plays his slot's usual minutes and the bench plays the rest, and goals per 90 are the same for both - so the bench gets its share */
    const used=new Set(),bench=(T.L.bench||[]).filter(p=>p&&p.pos!=="gk"),ent=[];let nsub=0;
    const order=xi.map((x,j)=>j).sort((a,b)=>(S_QMIN[xi[a].pos]||70)-(S_QMIN[xi[b].pos]||70));
    for(const x of xi){x.m=90}
    for(const j of order){const x=xi[j],m=S_QMIN[x.pos]||70;if(m>=80||nsub>=5)continue;const grp=S_QGRP[x.pos]||[x.pos];let b=null;for(const g of grp){b=bench.filter(q=>!used.has(q.id)&&q.pos===g).sort((a,c)=>sSlotVal(c,x.pos)-sSlotVal(a,x.pos))[0];if(b)break}if(!b)b=bench.filter(q=>!used.has(q.id)).sort((a,c)=>sSlotVal(c,x.pos)-sSlotVal(a,x.pos))[0];/* no one of that kind on the bench: the engine still sends someone on into the slot, and the slot's chances go to him */
      if(!b)continue;used.add(b.id);nsub++;x.m=m;ent.push({p:b,pos:x.pos,rv:sSlotVal(b,x.pos)-T.avg,m:90-m,sub:1})}
    const all=xi.concat(ent),ps=all.map(x=>x.p);for(const x of all){mins[x.p.id]=x.m;if(x.sub)subIn[x.p.id]=1;played[k].add(x.p.id)}if(T.L.gk){played[k].add(T.L.gk.id);mins[T.L.gk.id]=90}
    const rel=j=>all[j].rv,dd=k?-d:d,QF=S_QF[sQFKey(xi.map(x=>x.pos))],W_=key=>all.map((x,j)=>sQW(key,x.p,rel(j),x.pos)*x.m/90*(key==="g"&&QF&&QF[x.pos==='dm'?'cm':x.pos]!=null?QF[x.pos==='dm'?'cm':x.pos]/0.542/(S_QW.g[x.pos]||.3):1));
    const wG=W_("g"),wSh=W_("sh"),wA=W_("a"),wKp=W_("kp"),wTk=W_("tk"),wIt=W_("it"),wDr=W_("dr");
    for(let i=0;i<g[k];i++){const s1=pick(ps,wG),x={t:k,pid:s1.id};if(r()<S_QAST){let a=pick(ps,wA);if(a.id===s1.id)a=pick(ps,wA);if(a.id!==s1.id)x.ast=a.id}sc.push(x);S(s1.id).sh++;if(x.ast)S(x.ast).kp++}
    const T_=key=>sPois(r,Math.exp(S_QT[key][0]+S_QT[key][1]*dd));
    const nSh=Math.max(0,T_("sh")-g[k]);for(let i=0;i<nSh;i++)S(pick(ps,wSh).id).sh++;
    const nKp=Math.max(0,T_("kp")-sc.filter(x=>x.t===k&&x.ast).length);for(let i=0;i<nKp;i++)S(pick(ps,wKp).id).kp++;
    for(let i=T_("tk");i>0;i--)S(pick(ps,wTk).id).tk++;for(let i=T_("it");i>0;i--)S(pick(ps,wIt).id).it++;for(let i=T_("dr");i>0;i--)S(pick(ps,wDr).id).dr++;
    if(T.L.gk)S(T.L.gk.id).sv+=T_("sv")});
  return{g,sc,st,lineups:[A.L,B.L],played,mins,subIn}}
/* ---- the week ---- */
function sMaxWeek(W){if(W.cal)return W.cal.length;let m=0;for(const f of W.fixtures)if(f.wk>m)m=f.wk;return m}
function sMyLeague(W){const c=W.me&&wMyClub(W);return c?c.league:W.leagues[0].id}
function sMyFixture(W){const c=wMyClub(W);return W.fixtures.find(f=>f.wk===W.week&&(f.h===c.id||f.a===c.id))||null}
/* a finished match goes into the books: result, appearances, goals, ratings, form, fitness, morale, knocks */
function sApply(W,f,res){f.g=res.g.slice();f.sc=res.sc||[];f.rt=res.rt||null;const r=wRng((W.seed|0)+W.season*1000+f.wk*31+(f.h.charCodeAt(1)|0));
  const won=t=>res.g[t]>res.g[1-t],drew=res.g[0]===res.g[1];
  [f.h,f.a].forEach((cid,t)=>{const L=res.lineups[t],xi=new Set([L.gk,...L.slots.filter(Boolean)].map(p=>p.id)),played=res.played&&res.played[t]||xi;
    for(const pid of W.clubs[cid].squad){const p=W.players[pid];if(!p)continue;
      if(played.has(pid)){const pr=res.rt&&res.rt[pid],q=pr||(res.st&&res.st[pid])||{},gl=pr?(pr.goal||0):(res.sc||[]).filter(x=>x.pid===pid).length,as=pr?(pr.ast||0):(res.sc||[]).filter(x=>x.ast===pid).length,conc=res.g[1-t];
        const rating=pr?pr.r:clamp(5.94+(won(t)?.22:drew?0:-.22)+(r()+r()+r()-1.5)*.88/* engine rating regression (v108): same weights, same spread */+gl*.92+as*.45+(q.kp||0)*.25+((q.tk||0)+(q.it||0))*.107+(q.dr||0)*.079+(q.sv||0)*.27+(p.pos==="gk"||p.pos==="df"?(conc===0?.42:-.23*conc):0)+(p.pos==="gk"?.09:p.pos==="fw"?-.26:p.pos==="wg"||p.pos==="am"?-.12:0),4,10);
        p.s.kp=(p.s.kp||0)+(q.kp||0);p.s.sh=(p.s.sh||0)+(q.sh||0);p.s.tk=(p.s.tk||0)+(q.tk||0);p.s.it=(p.s.it||0)+(q.it||0);p.s.sv=(p.s.sv||0)+(q.sv||0);p.s.dr=(p.s.dr||0)+(q.dr||0);if(conc===0&&(p.pos==="gk"||p.pos==="df"))p.s.cs=(p.s.cs||0)+1;
        if(!f.pomR||rating>f.pomR){f.pomR=rating;f.pom=pid}
        const mn=pr&&pr.min!=null?pr.min:res.mins&&res.mins[pid]!=null?res.mins[pid]:90;p.s.apps++;p.s.rsum+=rating;p.s.min+=mn;p.wkMin=(p.wkMin||0)+mn;if(pr){p.s.goals+=pr.goal||0;p.s.ast+=pr.ast||0}p.form.push(+rating.toFixed(1));if(p.form.length>6)p.form.shift();
        p.fit=clamp(p.fit-(pr&&pr.sta!=null?(1-pr.sta)*.8:.32*(res.subIn&&res.subIn[pid]?mn/90:1)),.2,1);
        p.morale=clamp(p.morale+(won(t)?.03:drew?0:-.03)+(rating-6.5)*.025,0,1);p.cfG=(p.cfG||0)+(pr&&pr.goal||0);p.cfR=rating;
        if(!pr&&r()<.012*sInjK(p)){p.inj=1+Math.floor(r()*4);sNews(W,`${p.name}(${W.clubs[cid].short}) 부상 · ${p.inj}주`,cid)}}
      else{/* not playing hurts a man who expects to */const exp=sExpectRole(W,p);p.morale=clamp(p.morale-(exp>=2?.04:exp===1?.015:0)+.005,0,1)}}
  });
  /* confidence: last game's rating and goals on top of what was there; a run of good games builds it, a run of poor ones is a slump */
  [f.h,f.a].forEach(cid=>{for(const pid of W.clubs[cid].squad){const p=W.players[pid];if(!p||p.cfR==null)continue;const g=(p.cfG||0)+f.sc.filter(x=>x.pid===pid).length;const base=p.s.apps>=4?(p.s.rsum-p.cfR)/(p.s.apps-1):6.45;/* measured against his own usual level, not a fixed mark */p.conf=clamp((p.conf||0)*.7+(p.cfR-base)*.22+g*.15,-1,1);p.cfR=null;p.cfG=0}});
  if(f.pom&&W.players[f.pom]){const mp=W.players[f.pom];mp.s.pom=(mp.s.pom||0)+1}
  for(const x of f.sc){const p=W.players[x.pid];if(p)p.s.goals++;if(x.ast&&W.players[x.ast])W.players[x.ast].s.ast++}
  if(res.inj)for(const [pid,wk] of res.inj){const p=W.players[pid];if(p){p.inj=Math.max(p.inj||0,wk);sNews(W,`${p.name} 부상 · ${wk}주 결장`,p.club)}}}
/* how much a man expects to play: 2 key man, 1 regular, 0 squad player (his rank at his position in the club) */
function sExpectRole(W,p){const c=W.clubs[p.club];if(!c)return 0;const same=c.squad.map(id=>W.players[id]).filter(q=>q.pos===p.pos).sort((a,b)=>wOvr(b)-wOvr(a));const k=same.indexOf(p);const slots=sShape(c).filter(s=>s.pos===p.pos).length+(p.pos==="gk"?1:0);return k<Math.max(1,slots-1)?2:k<slots?1:0}
function sNews(W,text,cid){/* the news that reaches us: our league and our own club (the rest of the world is quiet unless it is about us) */const my=W.me&&wMyClub(W);if(cid&&my&&W.clubs[cid]&&W.clubs[cid].league!==my.league&&!(W.me&&W.players[W.me.pid]&&text.includes(W.players[W.me.pid].name)))return;W.news.unshift({s:W.season,wk:(typeof sRd==="function"?Math.min(sRd(W),18):W.week),text,cid:cid||null});if(W.news.length>80)W.news.length=80}
function sPlayOthers(W){if(typeof mlApplyReady==="function")mlApplyReady(W);const r=wRng((W.seed|0)+W.season*7919+W.week*131);for(const f of W.fixtures)if(f.wk===W.week&&!f.g){/* our own match is normally played by now; if it somehow was not, it still gets a result */const q=sQuick(W,f,r);sApply(W,f,q)}}
/* growth, once a week, the same rule for everyone: age, playing time, character, distance to his ceiling */
/* how far a player's overall moves for one unit of growth spread over his position's stats, scaled to an average outfielder (0.9 overall per unit) */
const S_GEFF={};function sGrowEff(p,w){const key=p.pos+"|"+(p.var||"");if(S_GEFF[key]==null){const tot=Object.values(w).reduce((x,y)=>x+y,0),q={pos:p.pos,var:p.var,st:{}};for(const k of Object.keys(p.st))q.st[k]=60;for(const k in w)q.st[k]=60;const b=wOvr(q);for(const k in w)q.st[k]+=w[k]/tot*60;S_GEFF[key]=clamp(.9/Math.max(.2,(wOvr(q)-b)/10),.3,2)}return S_GEFF[key]}
function sGrow(W){const r=wRng((W.seed|0)+W.season*104729+W.week*977);for(const p of Object.values(W.players)){if(!p.club)continue;
  const a=p.age,ovr=wOvr(p),k=a<=18?7:a<=21?5:a<=24?3:a<=28?1.2:a<=30?0:-(a-30)*1.1,gap=clamp((p.pot-ovr)/8,0,1)*(1+clamp((p.pot-ovr-8)/20,0,.6))/* far below what he can be: the gains come quicker (a 17-year-old with a lot in him) */,play=clamp(p.wkMin!=null?p.wkMin/90:0,0,1);
  const cf=p.club&&W.clubs[p.club]?W.clubs[p.club].fac||0:.3;/* the club's training ground and coaches: a big club's academy brings a young player on faster */let d=k>0?k*gap*(.55+.45*play)/* training and the reserves bring a young player on too; first-team minutes bring him on faster */*(.7+.6*p.pers.prof/100)*(.8+.4*cf)*(typeof cbCoach==="function"?cbCoach(W.clubs[p.club]):1)*(p.quirk==="student"?1.15:1)/18:k/18;if(d>0&&ovr>75)d/=1+Math.pow((ovr-75)/10,2);/* v129: near the top each step is dearer - 80 grows at 0.8, 85 at 0.5, 90 at 0.3 of the pace below 75 (the elite have less left to improve) */const fr=p.form.length?p.form[p.form.length-1]:6.5;if(p.wkMin>0&&fr>=7.5&&k>0)d+=.12*gap;/* a great run speeds up the growth that is still in him, it does not add talent he never had */
  p.gx=p.gx||{};const w=p.pos==="gk"?{ctl:2,com:2,pac:1}:Object.assign({},CW[p.pos]);if(p.pos!=="gk"&&CVAR[p.var])for(const k2 in CVAR[p.var])w[k2]=(w[k2]||0)+CVAR[p.var][k2];
  const ek=sGrowEff(p,w);/* the same week of growth moves every position's overall by the same amount: a keeper's three stats would otherwise make up his whole overall and he would grow more than twice as fast */
  if(W.me&&p.id===W.me.pid&&d>0){const F=S_TRAIN[W.me.focus||"bal"],I=S_INT[W.me.int??1];d*=I.g;if(F&&F.k.length&&p.pos!=="gk"){for(const k2 in w)w[k2]*=.5;for(const k2 of F.k)w[k2]=(w[k2]||0)+2.5}}
  if(d<0){/* decline: legs first */for(const k2 of ["pac","acc","sta"])w[k2]=(w[k2]||0)+3}
  const tot=Object.values(w).reduce((x,y)=>x+y,0);for(const k2 in w){p.gx[k2]=(p.gx[k2]||0)+d*w[k2]/tot*6*ek*(.6+r()*.8);while(p.gx[k2]>=1){p.gx[k2]--;if(p.st[k2]<99){p.st[k2]++;if(W.me&&p.id===W.me.pid)(W.me.ups=W.me.ups||[]).push(k2)}}while(p.gx[k2]<=-1){p.gx[k2]++;if(p.st[k2]>20)p.st[k2]--}}
  p.wkMin=0}}
/* how much he puts in when he does play: a sulking man (sulk) gives what his professionalism makes him give */
function sWill(p){return p.sulk?clamp(.45+(p.pers&&p.pers.prof||50)/100*.4,.45,.85):1}
/* sulking: a man who expects to play, isn't, and is unhappy about it - unless he is professional enough to keep his head down. It ends when he is happy again */
function sSulk(W){for(const p of Object.values(W.players)){if(!(p.wkMin>0))p.conf=(p.conf||0)*.85;/* a week out: the feeling fades */if(!p.club||p.id===(W.me&&W.me.pid))continue;const exp=sExpectRole(W,p),c=W.clubs[p.club];
  if(!p.sulk&&p.morale<.36+((p.pers&&p.pers.conf||50)-50)/300+(p.quirk==="diva"?.06:0)&&(exp>=2||exp>=1&&(p.pers&&p.pers.amb||50)>55)&&(p.wkMin||0)<30&&(p.pers&&p.pers.prof||50)<52){p.sulk=1;p.sulkWk=W.week;sNews(W,`${p.name}(${c.short}) 출전 시간 불만 · 훈련 태도 논란`,c.id)}
  else if(p.sulk&&p.morale>.52){p.sulk=0;sNews(W,`${p.name}(${c.short}) 다시 웃음 되찾아`,c.id)}}}
/* quirks happen: the party animal turns up tired, the social-media one starts a row, the leader and the joker lift the dressing room, the iron man recovers faster */
function sQuirks(W){const r=wRng((W.seed|0)+W.season*6007+W.week*331),lift={};for(const p of Object.values(W.players)){if(!p.quirk||!p.club)continue;const c=W.clubs[p.club];
  if(p.quirk==="party"&&r()<.03){p.fit=clamp(p.fit-.25,0,1);p.morale=clamp(p.morale+.05,0,1);sNews(W,`🎉 ${p.name}(${c.short}) 새벽 클럽 목격`,c.id)}
  else if(p.quirk==="sns"&&r()<.02){p.morale=clamp(p.morale-.12,0,1);sNews(W,`📱 ${p.name}(${c.short}) SNS 글 논란`,c.id)}
  else if(p.quirk==="iron")p.fit=clamp(p.fit+.05,0,1);
  else if(p.quirk==="leader"||p.quirk==="joker")lift[c.id]=(lift[c.id]||0)+(p.quirk==="leader"?.012:.008)}
  for(const cid in lift)for(const id of W.clubs[cid].squad){const q=W.players[id];if(q)q.morale=clamp(q.morale+lift[cid],0,1)}}
/* learning a trait with the coaches: 6-9 weeks, faster for a professional; a clashing habit is dropped when the new one sticks */
function sPpmLearn(W){const L=W.me&&W.me.learn;if(!L||!W.me.pid)return;const p=W.players[W.me.pid];if(!p)return;L.p=Math.min(1,L.p+.11+((p.pers&&p.pers.prof||50)/100)*.06);if(L.p>=1){const T=W_PPM[L.k];p.ppm=(p.ppm||[]).filter(k=>k!==T.x);if(!p.ppm.includes(L.k))p.ppm.push(L.k);W.me.learn=null;if(typeof sChron==="function")sChron(W,`${T.i} 특성 습득: ${T.n}`,"🧠")}}
function sWeekEnd(W){if(typeof cuWt==="function"&&!cuWt(W)){/* a midweek slot: the matches and a short recovery; the week itself goes on */sPlayOthers(W);if(typeof cuPlayNTs==="function")cuPlayNTs(W);if(typeof cuAdvance==="function")cuAdvance(W);for(const p of Object.values(W.players))p.fit=clamp(p.fit+.2,0,1);sNextSlot(W);return}
  sPlayOthers(W);if(typeof cuAdvance==="function")cuAdvance(W);sSulk(W);sQuirks(W);sGrow(W);sPpmLearn(W);for(const p of Object.values(W.players)){p.fit=clamp(p.fit+.42+(W.me&&p.id===W.me.pid?S_INT[W.me.int??1].fit:0),0,1);if(W.me&&p.id===W.me.pid&&S_INT[W.me.int??1].inj&&!p.inj&&Math.random()<S_INT[W.me.int??1].inj*sInjK(p)){p.inj=1+Math.floor(Math.random()*2);sNews(W,`${p.name} 훈련 중 부상 · ${p.inj}주`,p.club)}if(p.inj>0)p.inj--;p.morale=clamp(p.morale+(.62-p.morale)*.05,0,1);if(p.adapt!=null&&p.adapt<1){/* settling in: a new language and a new life take a few months; while he is still finding his feet he is a little down */p.adapt=Math.min(1,p.adapt+(.06+.05*((p.pers&&p.pers.prof||50)/100))*(.5+((p.pers&&p.pers.adpt)??50)/100)*(p.quirk==="homesick"?.5:1));p.morale=clamp(p.morale-(1-p.adapt)*(p.quirk==="homesick"?.05:.02),0,1)}}
  if(typeof cbWeek==="function")cbWeek(W);sNextSlot(W)}
function sNextSlot(W){W.week++;if(W.week>sMaxWeek(W)){W.seasonOver=true;return}const s=typeof cuSlot==="function"?cuSlot(W):null;if(s?(s.t==="L"&&s.rd===10):W.week===10)sWindow(W,"겨울");if(W.me&&W.week%3===0)W.me.watch=sWatchers(W);if(typeof cuSlotStart==="function")cuSlotStart(W)}
/* season over: awards, everyone a year older, the old leave, the young arrive, a new fixture list */
function sSeasonEnd(W){const r=wRng((W.seed|0)+W.season*31337),lid=sMyLeague(W),T=wTable(W,lid),L=wLeague(W,lid),mine=new Set(L.clubs),ps=Object.values(W.players).filter(p=>p.club),lp=ps.filter(p=>mine.has(p.club));
  const top=lp.slice().sort((a,b)=>b.s.goals-a.s.goals||b.s.ast-a.s.ast)[0],mvp=lp.filter(p=>p.s.apps>=8).sort((a,b)=>b.s.rsum/b.s.apps-a.s.rsum/a.s.apps)[0],young=lp.filter(p=>p.age<=21&&p.s.apps>=6).sort((a,b)=>b.s.rsum/b.s.apps-a.s.rsum/a.s.apps)[0];
  const sum={season:W.season,league:lid,champ:T[0].id,table:T.map(t=>({id:t.id,pts:t.pts,gf:t.gf,ga:t.ga})),top:top&&{pid:top.id,n:top.s.goals},mvp:mvp&&{pid:mvp.id,r:+(mvp.s.rsum/mvp.s.apps).toFixed(2)},young:young&&{pid:young.id},champs:{}};
  for(const l of W.leagues)sum.champs[l.id]=wTable(W,l.id)[0].id;
  (W.history=W.history||[]).push(sum);if(typeof cbSeasonEnd==="function")cbSeasonEnd(W);
  if(W.me){const me=W.players[W.me.pid],mc=wMyClub(W);if(me&&mc){const pos=wTable(W,mc.league).findIndex(x=>x.id===mc.id)+1,ml=wLeague(W,mc.league);sChron(W,`${W.season}시즌 · ${mc.name}(${ml.name} ${pos}위) · ${me.s.apps}경기 ${me.s.goals}골 ${me.s.ast}도움${me.s.apps?` · 평점 ${(me.s.rsum/me.s.apps).toFixed(2)}`:""}`,"📅");
    if(mc.league===lid){if(sum.top&&sum.top.pid===me.id)sChron(W,`${ml.name} 득점왕 (${sum.top.n}골)`,"👟");if(sum.mvp&&sum.mvp.pid===me.id)sChron(W,`${ml.name} MVP`,"🏆");if(sum.young&&sum.young.pid===me.id)sChron(W,`${ml.name} 영플레이어`,"🌱");if(T[0].id===mc.id)sChron(W,`${mc.name} ${ml.name} 우승`,"🥇")}
    const nk=sNickname(W,me,W.me.st||{});if(nk&&nk!==W.me.nick){W.me.nick=nk;sChron(W,`별명이 생겼다: '${nk}'`,"🏷️");sNews(W,`${me.name}, 팬들이 부르는 이름 '${nk}'`,mc.id)}W.me.st={}}}
  for(const p of ps){if(p.s.apps)p.car.push({s:W.season,club:p.club,apps:p.s.apps,goals:p.s.goals,ast:p.s.ast,r:+(p.s.rsum/p.s.apps).toFixed(2)});p.s={apps:0,goals:0,ast:0,rsum:0,min:0};p.age++;p.form=[]}
  /* retirements (never me) and youth intake, so squads hold their size. The academy's boys are mostly local, and how good they can become is their country's youth development plus the club's own facilities */
  W.usedNames=new Set(ps.map(q=>q.name));
  for(const c of Object.values(W.clubs)){for(const id of c.squad.slice()){const p=W.players[id];if(W.me&&p.id===W.me.pid)continue;if(p.age>=33&&r()<(p.age-32)*.28){c.squad.splice(c.squad.indexOf(id),1);p.club=null;p.retired=W.season;sNews(W,`${p.name}(${c.short}) 은퇴`,c.id)}}
    while(c.squad.length<16){const want=wSquadFor(c.shape),cnt={};for(const pos of want)cnt[pos]=(cnt[pos]||0)+1;/* the academy fills the position the manager's shape is shortest of */const need=Object.keys(cnt).map(pos=>[pos,cnt[pos]-c.squad.filter(i=>W.players[i]&&W.players[i].pos===pos).length]).sort((a,b)=>b[1]-a[1])[0][0];
      const nat=c.nat;const p=wGenPlayer(r,W,c,need,c.lv-8,16+Math.floor(r()*2),nat);p.pot=Math.round(clamp(p.pot+(r()-.5)*3+(c.fac||0)*2,40,97));/* v129: a good academy adds a little; the rest is the boy */c.squad.push(p.id);sNews(W,`${c.short} 유스 ${p.name}(${p.age}) 1군 합류`,c.id)}
    wNumbers(W,c)}
  delete W.usedNames;
  /* promotion and relegation: the bottom two of each division swap with the top two below. A club's level drifts toward what its division pays */
  const rank={};for(const l of W.leagues)wTable(W,l.id).forEach((x,i)=>rank[x.id]=i);
  const moves=[];
  for(const n in NM_NATS){const N=NM_NATS[n];for(let t=1;t<N.tiers;t++){const A=wLeague(W,n+t),B=wLeague(W,n+(t+1));if(!A||!B)continue;const down=A.clubs.slice().sort((a,b)=>rank[b]-rank[a]).slice(0,2),up=B.clubs.slice().sort((a,b)=>rank[a]-rank[b]).slice(0,2);moves.push([A,B,down,up])}}
  for(const [A,B,down,up] of moves){A.clubs=A.clubs.filter(id=>!down.includes(id)).concat(up);B.clubs=B.clubs.filter(id=>!up.includes(id)).concat(down);
    for(const id of up){W.clubs[id].league=A.id;sNews(W,`${W.clubs[id].name} ${A.name} 승격`,id);if(W.me&&W.me.club===id)sChron(W,`${W.clubs[id].name} ${A.name} 승격`,"⬆️")}for(const id of down){W.clubs[id].league=B.id;sNews(W,`${W.clubs[id].name} ${B.name} 강등`,id);if(W.me&&W.me.club===id)sChron(W,`${W.clubs[id].name} ${B.name} 강등`,"⬇️")}}
  for(const l of W.leagues)for(const id of l.clubs){const c=W.clubs[id];c.lv=Math.round((c.lv*.85+(wLeagueLv(l.nat,l.tier)+(5-rank[id])*.5+wElite(wLeagueLv(l.nat,l.tier),rank[id]))*.15)*10)/10;c.fac=clamp((c.lv-50)/28,0,1)}
  if(typeof cbSeasonStart!=="function")for(const c of Object.values(W.clubs))c.budget=Math.round((c.budget||0)*.5+Math.pow(Math.max(1,c.lv-40),2)*20);
  /* men without a club at the end of a season (retired, or let go and not picked up) leave the game's world */
  for(const id in W.players){const p=W.players[id];if(!p.club&&!(W.me&&id===W.me.pid)&&!(p.freeS>=W.season&&p.retired==null))delete W.players[id]}/* a man let go this season stays one more, a free agent */
  W.season++;W.week=1;W.seasonOver=false;W.fixtures=[];for(const l of W.leagues)W.fixtures.push(...wSchedule(r,l.clubs,W.season,l.id));if(typeof cbSeasonStart==="function")cbSeasonStart(W);sWindow(W,"여름");if(W.me)W.me.watch=sWatchers(W);return sum}
/* ---- the first contract: clubs in his own country at his level offer a first-team place; the biggest club there that would take him offers its academy. A country with no club near his level: the nearest ones in his region */
/* where a player would stand at a club: how many places his position has in its shape, and how many there are better than him */
/* the same pick the manager will make on matchday (form, his view of youth, my standing), with me in the squad */
function sWouldStart(W,c,p,trust){const had=c.squad.includes(p.id);if(!had)c.squad.push(p.id);let r=false;try{const L=sPickXI(W,c.id,{lite:1,me:{pid:p.id,trust}});r=[L.gk,...L.slots].some(q=>q&&q.id===p.id)}finally{if(!had)c.squad.splice(c.squad.indexOf(p.id),1)}return r}
function sRoleAt(W,c,p){const sl=p.pos==="gk"?1:sShape(c).filter(x=>x.pos===p.pos).length;if(!sl)return{slots:0,rank:99,role:"none"};const o=wOvr(p),rank=c.squad.map(id=>W.players[id]).filter(q=>q!==p&&q.pos===p.pos&&wOvr(q)>o).length;return{slots:sl,rank,role:rank<sl?"starter":rank<sl+1?"backup":"reserve"}}
function sStartOffers(W,p){const ovr=wOvr(p),home=NM_NATS[p.nat]&&!NM_NATS[p.nat].hide?p.nat:"KR",cl=Object.values(W.clubs),out=[];
  /* a first-team offer only comes from a club whose shape has his position and where he would start or be the first man in: no club offers a place it cannot use */
  const fits=c=>sRoleAt(W,c,p).role==="starter"&&sWouldStart(W,c,p,.45);
  let first=cl.filter(c=>c.nat===home&&Math.abs(ovr-c.lv)<=8&&fits(c));if(first.length<2)first=first.concat(cl.filter(c=>c.nat!==home&&Math.abs(ovr-c.lv)<=8&&wProx(c.nat,home)>=.5&&fits(c)));
  first.sort((a,b)=>b.lv-a.lv);const pick=[];if(first.length){pick.push(first[0]);if(first.length>2)pick.push(first[Math.floor(first.length/2)]);if(first.length>1)pick.push(first[first.length-1])}
  for(const c of pick)out.push({cid:c.id,kind:"first",role:sRoleAt(W,c,p).role});
  const big=cl.filter(c=>c.nat===home&&c.lv-ovr>8&&sRoleAt(W,c,p).slots>0).sort((a,b)=>b.lv-a.lv)[0];if(big)out.unshift({cid:big.id,kind:"academy",role:"reserve"});
  if(!out.length){const c=cl.filter(x=>sRoleAt(W,x,p).slots>0).sort((a,b)=>Math.abs(a.lv-ovr)-Math.abs(b.lv-ovr))[0];out.push({cid:c.id,kind:"first",role:sRoleAt(W,c,p).role})}
  return out}
/* ================= 이적·스카우트·적응 (v75) =================
   스카우트가 아는 만큼만 본다: 선수의 실력은 '그 리그 수준'에서 출발해, 그 리그를 얼마나 잘 지켜보는지(지역 근접도 × 리그 노출도 × 출전 기록)만큼만 실제 실력 쪽으로 보인다.
   그래서 약한 리그·먼 지역의 좋은 선수는 덜 보이고, 가까운 지역의 한 단계 위 리그를 거쳐 올라가게 된다. 국적 자체는 보지 않는다. */
function sLeagueVis(W,lid){const L=wLeague(W,lid);if(!L)return .1;W._vis=W._vis||{};if(W._vis[lid]&&W._vis[lid].s===W.season)return W._vis[lid].v;const v=clamp((avgArr(L.clubs.map(id=>W.clubs[id].lv))-50)/25,.08,1);W._vis[lid]={s:W.season,v};return v}
function sScoutConf(W,buyer,p){const c=W.clubs[p.club];if(!c)return .5;if(c.league===buyer.league)return .9;const L=wLeague(W,c.league),ev=clamp(((p.s.apps||0)+((p.car[p.car.length-1]||{}).apps||0))/12,0,1);
  /* a club knows its own country's football best */const px=L.nat===buyer.nat?1.5:wProx(buyer.nat,L.nat);
  const base=clamp(px*(.3+.7*sLeagueVis(W,c.league))*(.35+.65*ev),.03,.95);
  /* numbers are public: a man who scores or rates far above his league gets talked about, and everyone looks closer */
  const ap=p.s.apps||0;if(ap<4)return base;const avg=p.s.rsum/ap,gpg=p.s.goals/ap,perf=clamp(Math.max((avg-6.9)/1.1,(gpg-.45)/.9),0,1)*clamp(ap/10,0,1);
  return clamp(base+(.9-base)*perf*.8,.03,.95)}
function sPerceived(W,buyer,p){const c=W.clubs[p.club],prior=c?c.lv:wOvr(p)-4;return prior+(wOvr(p)-prior)*sScoutConf(W,buyer,p)}
function sValue(p){const o=wOvr(p),a=p.age;let v=Math.pow(Math.max(0,o-45),2)*12;if(a<=23)v*=1+Math.max(0,(p.pot||o)-o)/30;else if(a>=30)v*=Math.max(.25,1-(a-29)*.15);return Math.round(v)}
/* adjusting to a new country: a different language starts from nothing, the same one from most of the way */
function sAdaptStart(p,c){const a=NM_LANG[p.nat]||"x",b=NM_LANG[c.nat]||"y";return p.nat===c.nat?1:a===b?.75:0}
function sMove(W,p,buyer,fee,r){const from=W.clubs[p.club];if(from){from.squad.splice(from.squad.indexOf(p.id),1);if(from.cash!=null){from.cash+=fee;from.fin=from.fin||{};from.fin.inF=(from.fin.inF||0)+fee;from.budget=typeof cbBudget==="function"?cbBudget(from):(from.budget||0)+fee}else from.budget=(from.budget||0)+fee}
  buyer.squad.push(p.id);buyer.budget=(buyer.budget||0)-fee;if(buyer.cash!=null){buyer.cash-=fee;buyer.fin=buyer.fin||{};buyer.fin.outF=(buyer.fin.outF||0)+fee}p.club=buyer.id;p.adapt=sAdaptStart(p,buyer);p.contract={until:W.season+2+Math.floor(r()*3),wage:typeof cbSal==="function"?cbSal(p,buyer,W):Math.round(buyer.lv*buyer.lv/40),v2:1};p.academy=false;p.sulk=0;p.morale=clamp(p.morale+.12,0,1);p.num=0;
  (p.moves=p.moves||[]).push({s:W.season,wk:W.week,from:from?from.id:null,to:buyer.id,fee});
  /* the buyer's squad stays at 16: its weakest man in that position is let go. The seller fills the hole from its academy */
  if(buyer.squad.length>16){const out=buyer.squad.map(id=>W.players[id]).filter(q=>q.pos===p.pos&&q!==p&&!(W.me&&q.id===W.me.pid)).sort((a,b)=>wOvr(a)-wOvr(b))[0];if(out){buyer.squad.splice(buyer.squad.indexOf(out.id),1);out.club=null;out.freeS=W.season}}
  if(from&&from.squad.length<16){const q=wGenPlayer(r,W,from,p.pos,from.lv-4,17+Math.floor(r()*3),from.nat);from.squad.push(q.id);wNumbers(W,from)}
  if(W.me&&p.id===W.me.pid)sChron(W,`이적: ${from?from.name:"자유 계약"} → ${buyer.name}(${(wLeague(W,buyer.league)||{}).name||""})${fee?` · 이적료 ${sMoney(fee)}`:""}`,"✈️");
  wNumbers(W,buyer);const N=NM_NATS[buyer.nat];sNews(W,`${p.name}(${NM_NATS[p.nat]?NM_NATS[p.nat].f:""}) ${from?from.short:"자유 계약"} → ${buyer.name}${N?" "+N.f:""}${fee?` · 이적료 ${sMoney(fee)}`:""}`,buyer.id);if(from&&from.league!==buyer.league)sNews(W,`${p.name} ${buyer.name}(으)로 이적 · 이적료 ${sMoney(fee)}`,from.id)}
function sMoney(v){return v>=10000?(v/10000).toFixed(1)+"억":Math.round(v/100)*100>0?Math.round(v)+"만":"0"}
/* what a club needs: the starter it would most like to replace, and how good a man has to look to be worth it */
function sNeed(W,c){const L=sPickXI(W,c.id),sh=sShape(c);let worst=null,wv=1e9,pos=null;L.slots.forEach((p,i)=>{if(!p)return;const v=sSlotVal(p,sh[i].pos);if(v<wv){wv=v;worst=p;pos=sh[i].pos}});const g=L.gk?wOvr(L.gk):0;if(L.gk&&g<wv-2){worst=L.gk;wv=g;pos="gk"}return worst?{pos,cur:wv}:null}
/* a transfer window: every club, in turn, looks for one man better than its weakest starter that its scouts can see, that it can afford, and who would want to come (not a step down unless he is not playing). My own player is never moved - his offers come to him as cards */
/* a man who changed clubs this season stays put until the next one: his new club did not buy him to sell him weeks later */
function sJustMoved(W,p){const m=p.moves&&p.moves[p.moves.length-1];return!!(m&&m.s===W.season&&m.from)}
function sWindow(W,tag){const r=wRng((W.seed|0)+W.season*7177+W.week*31),byPos={},byPN={};for(const p of Object.values(W.players))if(p.club){(byPos[p.pos]=byPos[p.pos]||[]).push(p);const k=p.pos+W.clubs[p.club].nat;(byPN[k]=byPN[k]||[]).push(p)}
  const clubs=Object.values(W.clubs).sort(()=>r()-.5),sold={},offers=[],my=W.me&&W.players[W.me.pid];let n=0;
  for(const c of clubs){if(c.mgr&&c.mgr.me)continue;/* my club buys only when I say so */const nd=sNeed(W,c);if(!nd)continue;const pool=byPos[nd.pos]||[],home=byPN[nd.pos+c.nat]||pool;let best=null,bs=0;
    /* scouts look at home first: half the shortlist from the club's own country */
    for(let k=0;k<261;k++){const p=k===260?my:(k%2?home:pool)[Math.floor(r()*(k%2?home:pool).length)];if(k===260&&(!my||my.pos!==nd.pos&&!(nd.pos!=="gk"&&my.pos!=="gk")))continue;if(!p||p.club===c.id||sJustMoved(W,p)||(sold[p.club]||0)>=(W.clubs[p.club]&&W.clubs[p.club].cash<0?3:2))continue;const from=W.clubs[p.club];if(!from)continue;
      if(sScoutConf(W,c,p)<.12)continue;/* a man their scouts have barely heard of is not on the list at all */const ad0=sAdaptStart(p,c),per=sPerceived(W,c,p)-(1-ad0)*3/* a man who has to learn a new language and life is a risk the club prices in */;if(per<nd.cur+3||per>c.lv+14)continue;/* v129: +8 kept every new star at the small club that grew him; the fee and the budget are what stop a small club now */const exp=sExpectRole(W,p),fee=typeof cbAsk==="function"?cbAsk(W,from,p,exp===2):sValue(p);if(fee+(typeof cbSal==="function"?cbSal(p)*.5:0)>(c.budget||0))continue;
      const ad=sAdaptStart(p,c),step=from.nat===c.nat?-1:ad>0?2:3,wants=c.lv>=from.lv+step+((p.pers&&p.pers.loy||50)-50)/12/* loyalty: a one-club man needs a much bigger offer */||exp===0||p.sulk;/* moving abroad needs a real step up, more so where he would not speak the language */if(!wants)continue;const sc=(per-nd.cur)/Math.sqrt(fee+500);if(sc>bs){bs=sc;best={p,fee,per}}}
    /* my own player is not one name on a shortlist that loses to a cheaper man: every club that can see him, needs his position, can pay and that he would join puts in an offer of its own */
    if(my&&my.club&&my.club!==c.id&&!sJustMoved(W,my)){const from=W.clubs[my.club],cf=sScoutConf(W,c,my);if(from&&cf>=.12&&(my.pos===nd.pos||nd.pos!=="gk"&&my.pos!=="gk")){const per=sPerceived(W,c,my)-(1-sAdaptStart(my,c))*3,exp=sExpectRole(W,my),fee=typeof cbAsk==="function"?cbAsk(W,from,my,exp===2):sValue(my),step=from.nat===c.nat?-1:sAdaptStart(my,c)>0?2:3;
      if(per>=nd.cur+3&&per<=c.lv+14&&fee+(typeof cbSal==="function"?cbSal(my)*.5:0)<=(c.budget||0)&&(c.lv>=from.lv+step||exp===0))offers.push({cid:c.id,fee,per:Math.round(per)})}}
    if(best&&best.p===my)best=null;
    if(!best)continue;{const sc=W.clubs[best.p.club];if(sc&&sc.mgr&&sc.mgr.me){/* a bid for one of mine comes to me as a card */(W.mgrBids=W.mgrBids||[]).push({pid:best.p.id,cid:c.id,fee:Math.round(best.fee)});continue}}
    sold[best.p.club]=(sold[best.p.club]||0)+1;sMove(W,best.p,c,best.fee,r);n++}
  if(my&&offers.length){W.pendOffers=offers.sort((a,b)=>W.clubs[b.cid].lv-W.clubs[a.cid].lv).slice(0,2);}
  W.lastWindow={s:W.season,wk:W.week,n,tag};return n}
/* who is watching me: the clubs above mine whose scouts see me as better than their weakest man in my position */
function sWatchers(W){const p=W.players[W.me.pid],mine=wMyClub(W);if(!p||!mine)return[];const out=[];for(const c of Object.values(W.clubs)){if(c.lv<=mine.lv+1||c.id===mine.id)continue;const conf=sScoutConf(W,c,p);if(conf<.12)continue;const per=sPerceived(W,c,p);if(per>=c.lv-3)out.push({cid:c.id,per:Math.round(per),conf})}
  return out.sort((a,b)=>W.clubs[b.cid].lv-W.clubs[a.cid].lv).slice(0,5)}

/* ---- 기록실: my career as a chronicle (debut, first goal, moves, seasons, awards, nicknames) ---- */
function sChron(W,text,ico){if(!W.me)return;(W.me.chron=W.me.chron||[]).push({s:W.season,wk:(typeof sRd==="function"?Math.min(sRd(W),18):W.week),text,ico:ico||"•"});if(W.me.chron.length>300)W.me.chron.shift()}
/* a nickname earns itself from the season's pattern, and only the strongest one sticks */
function sNickname(W,me,st){const L=[];const lg=st.late||0,g=me.s.goals,a=me.s.ast,r=me.s.apps?me.s.rsum/me.s.apps:0,c=wMyClub(W);
  if(lg>=3&&lg>=g*.5)L.push(["막판의 사나이",lg*2]);if(g>=10)L.push(["골 기계",g]);if(a>=8)L.push(["도우미",a*1.2]);if(me.s.apps>=8&&r>=7.4)L.push(["에이스",(r-7)*20]);if(c&&c.nat!==me.nat&&me.s.apps>=8)L.push([`${NM_NATS[c.nat].n}의 ${NM_NATS[me.nat].n}인`,6]);if((st.subGoals||0)>=3)L.push(["슈퍼 서브",st.subGoals*2.5]);
  L.sort((x,y)=>y[1]-x[1]);return L[0]?L[0][0]:null}

/* the match is played relative to who is on the pitch (사용자 결정 2026-12-17): both sides are lifted together until their average is 70, so a game between two weak teams is as open as one between two strong teams, while the gap between them stays exactly what it was */
const S_REL=75,S_RELON=false/* v139: off - the engine keeps goals level across abilities on its own now (v138), so every league plays at its real level */;
function sRelNorm(teams,meCfg){if(!S_RELON)return 0;const all=[];for(const T of teams)for(const q of T.roster.slots)if(q)all.push(q);if(!all.length)return 0;
  const pos=T=>T.shape;let sum=0;teams.forEach(T=>T.roster.slots.forEach((q,i)=>{if(q)sum+=cOVR(q.st,(T.shape[i]||{}).pos||"cm")}));const avg=sum/all.length,d=Math.round(S_REL-avg);if(d<=0)return 0;
  const up=st=>{if(!st)return;for(const k in st)if(typeof st[k]==="number")st[k]=clamp(st[k]+d,20,99)};
  for(const T of teams){up(T.roster.gk&&T.roster.gk.st);T.roster.slots.forEach(q=>q&&up(q.st));(T.bench||[]).forEach(b=>up(b.st));if(T.lv)T.lv+=d}
  if(meCfg)up(meCfg.stats);return d}

/* ---- 훈련: focus picks which abilities grow (the rest grow slower), intensity trades growth for freshness and a little injury risk ---- */
const S_TRAIN={bal:{ico:"⚖️",n:"균형",k:[]},pace:{ico:"⚡",n:"스피드",k:["pac","acc","sta"]},ball:{ico:"🪄",n:"볼 기술",k:["ctl","dri"]},pass:{ico:"🎯",n:"패스",k:["spa","lpa","vis"]},fin:{ico:"🥅",n:"마무리",k:["sho","com"]},def:{ico:"🛡️",n:"수비",k:["tac","int"]},phys:{ico:"💪",n:"피지컬",k:["str","hea","sta"]}};
const S_INT=[{ico:"🌙",n:"가볍게",g:.75,fit:.08},{ico:"🏃",n:"보통",g:1,fit:0},{ico:"🔥",n:"강하게",g:1.3,fit:-.14,inj:.035}];
