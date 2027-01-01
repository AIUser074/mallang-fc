/* ---- 골 보관함 · 이 주의 골 · 올해의 골 ----
   Goals are kept as small replays (goalrec.js) outside the save, so they can be watched again any time. The engine is not touched. */
const GL={key:"mfc-goals-3",seed:null,list:[],n:0,ready:false,f:"all"};
function glW(){return typeof APP!=="undefined"?APP.W:null}
function glStore(){const W=glW();if(!W)return;const txt=JSON.stringify({seed:GL.seed,n:GL.n,list:GL.list});wDB().then(db=>db.transaction("saves","readwrite").objectStore("saves").put(txt,GL.key)).catch(()=>{})}
function glLoad(){if(typeof indexedDB==="undefined"){GL.ready=true;return Promise.resolve()}return wDB().then(db=>new Promise(ok=>{const q=db.transaction("saves").objectStore("saves").get(GL.key);q.onsuccess=()=>{try{const d=q.result?JSON.parse(q.result):null;if(d&&Array.isArray(d.list)&&!GL.list.length){GL.seed=d.seed;GL.n=d.n||0;GL.list=d.list}}catch(e){}GL.ready=true;ok()};q.onerror=()=>{GL.ready=true;ok()}})).catch(()=>{GL.ready=true})}
/* a new world starts with an empty shelf (starred goals stay) */
function glSync(){const W=glW();if(!W)return;if(GL.seed!==W.seed){GL.list=GL.seed==null?GL.list:GL.list.filter(c=>c.star).map(c=>Object.assign(c,{old:1}));GL.seed=W.seed}}
const glMine=c=>{const W=glW();if(!W||c.old||!W.me)return false;return W.mode==="manager"?!!(c.cl&&c.club&&c.club===c.cl[c.tm]):c.pid!=null&&c.pid===W.me.pid};
function glAdd(c,cl,extra){const W=glW();glSync();c.id=++GL.n;c.s=W.season;c.wk=sRd(W);c.slot=W.week;c.cl=cl;Object.assign(c,extra||{});GL.list.push(c);return c}
/* what is kept: everything starred, this season's goals of the week, every season's goal of the year, my newest 24; the rest of a week's candidates go once it is decided */
function glTrim(){const W=glW();let my=0,ow=0,rv=0;GL.list=GL.list.slice().reverse().filter(c=>{if(c.star||c.goy||c.cand)return true;if(c.gow&&c.s>=W.season-1)return true;if(glMine(c)&&!c.old&&my<24){my++;return true}if(c.rv&&!c.old&&rv<12){rv++;return true}if(c.own&&!c.old&&ow<30){/* the goals of my last matches stay for the match page (archive.js) */ow++;return true}return false}).reverse()}

/* my own match: every goal, out of the replay buffer */
function glFromMatch(M,f,home){try{const W=glW();if(!M||!W||!f||RP.M!==M||!RP.buf||!RP.buf.length)return;const my=W.mode==="manager"?W.me.club:(W.players[W.me.pid]||{}).club,ids=home?[f.h,f.a]:[f.a,f.h];
  for(const g of M.log)if(g.type==="goal"&&g.p!=null){const c=glPack(M,RP.buf,g);if(!c)continue;const lg=!f.nt&&!f.cup;glAdd(c,ids,{club:my,cand:1,own:1,cup:lg?0:1,nt:f.nt?1:0});if(!f.nt&&typeof rvAt==="function"){/* against a rival: my goal, or his */const V=rvAt(W,f.h===my?f.a:f.h).filter(v=>v.heat>=RV_ON),him=V.find(v=>v.k==="p"&&v.id===c.pid),v=him||V[0];if(v&&(him||glMine(c))){c.rv=him?2:1;c.rvn=v.name}}}glStore()}catch(e){console.error(e)}}
{const _oe=window.careerOnEnd;window.careerOnEnd=function(M){const L=typeof APP!=="undefined"&&APP.live,w=CAR.watching,f=L&&L.f,h=L&&L.home;const r=_oe.apply(this,arguments);if(!w&&f)glFromMatch(M,f,h);return r}}
/* the league's other matches: the best goal of each, from the background engine */
{const _ma=mlApplyReady;mlApplyReady=function(W){try{for(const j of ML.jobs)if(j.res&&j.res.clip&&!j.f.g&&!j.glDone){j.glDone=1;glAdd(j.res.clip,[j.f.h,j.f.a],{cand:1})}}catch(e){console.error(e)}return _ma.apply(this,arguments)}}
/* the week turns: one goal is picked */
{const _we=sWeekEnd;sWeekEnd=function(W){const slot=W.week,s=W.season,r=_we.apply(this,arguments);try{if(typeof APP!=="undefined"&&APP.W===W){const C=GL.list.filter(c=>c.cand&&!c.old);if(C.length){let b=null;for(const c of C)if(!b||c.F.sc>b.F.sc)b=c;for(const c of C)delete c.cand;b.gow=1;W.gow={id:b.id,s,slot,rd:b.wk};
    if(glMine(b)&&W.mode!=="manager"){const me=W.players[W.me.pid];W.me.fame=clamp((W.me.fame||0)+.02,0,1);if(me)me.morale=clamp(me.morale+.04,0,1);sChron(W,`이 주의 골 · ${b.tn[1-b.tm]}전 ${b.F.min}′`,"🎬")}
    glTrim();glStore()}else if(W.gow&&(W.gow.s!==W.season||W.gow.rd<sRd(W)-1))W.gow=null}}catch(e){console.error(e)}return r}}
function glYear(W){const L=GL.list.filter(c=>c.gow&&!c.old&&c.s===W.season);let b=null;for(const c of L)if(!b||c.F.sc>b.F.sc)b=c;if(b&&!b.goy){for(const c of GL.list)if(c.goy&&!c.old&&c.s===W.season)delete c.goy;b.goy=1;
    if(glMine(b)&&W.mode!=="manager"){W.me.fame=clamp((W.me.fame||0)+.05,0,1);sChron(W,`${W.season}시즌 올해의 골`,"🏆")}glStore()}return b}

/* what made it special, as chips */
function glTags(c){const F=c.F,o=[];if(F.d>=12)o.push(["📏",Math.round(F.d)+"m","슛 거리"]);if(F.curl)o.push(["🌀","감아차기",""]);if(F.chip)o.push(["🥄","칩슛",""]);if(F.head)o.push(["🗣️","헤더",""]);if(F.beat)o.push(["🪄",F.beat+"명","제친 수비"]);if(F.run>=12)o.push(["🏃",Math.round(F.run)+"m","몰고 간 거리"]);if(F.pas>=5)o.push(["🔁",F.pas+"패스","이어진 패스"]);if(F.ot)o.push(["⚡","원터치",""]);if(F.post)o.push(["🥅","골대",""]);if(F.min>=85)o.push(["⏱️","막판",""]);if(F.pg<.12)o.push(["💎",Math.max(1,Math.round(F.pg*100))+"%","골 확률"]);if(!o.length)o.push(["⚽",Math.round(F.d)+"m","슛 거리"]);return o.slice(0,4).map(([i,t,h])=>`<span class="gltag"${h?` data-tip="${h}"`:""}>${i} ${t}</span>`).join("")}
/* the card's picture: the attacking half, the ball's path up to the shot, the shot, who was there */
function glDraw(cv){const c=GL.list.find(x=>x.id===+cv.dataset.gl);if(!c)return;const g=cv.getContext("2d"),w=cv.width,h=cv.height,right=c.tm===0,X=x=>right?x:CFD.WW-x,Y=y=>right?y:CFD.WH-y,x1=CFD.X1!=null?CFD.X1:cGX(0),y0=CFD.Y0,y1=CFD.Y1;
  const gx=X(cGX(c.tm)),k=h/(y1-y0+90),vw=w/k,ox=gx+50-vw,oy=y0-45,P=(x,y)=>[(X(x)-ox)*k,(Y(y)-oy)*k];g.fillStyle="#1f6b37";g.fillRect(0,0,w,h);for(let i=0;i<8;i+=2){g.fillStyle="#ffffff0c";g.fillRect(i*w/8,0,w/8,h)}
  const L=(a,b,cc,d)=>{g.beginPath();g.moveTo((a-ox)*k,(b-oy)*k);g.lineTo((cc-ox)*k,(d-oy)*k);g.stroke()};g.strokeStyle="#ffffff88";g.lineWidth=2;L(ox,y0,gx,y0);L(ox,y1,gx,y1);L(gx,y0,gx,y1);g.strokeRect((gx-CFD.BOXD-ox)*k,(CFD.GC-CFD.BOXH-oy)*k,CFD.BOXD*k,CFD.BOXH*2*k);g.fillStyle="#fff";g.fillRect((gx-ox)*k-1,(CFD.GC-CFD.GH/2-oy)*k,6,CFD.GH*k);
  let gi=c.t.findIndex(t=>t>=0);if(gi<0)gi=c.t.length-1;/* the shot: the last moment the scorer had the ball */let si=gi;for(let n=gi;n>=0;n--)if(c.b[n][3]===c.who){si=n;break}
  const row=c.xy[si];c.p.forEach((p,j)=>{if(j===c.who)return;const q=P(row[j*4],row[j*4+1]);g.beginPath();g.arc(q[0],q[1],h*.028,0,7);g.fillStyle=c.tc[p.t];g.fill();g.lineWidth=1.5;g.strokeStyle="#000a";g.stroke()});
  g.lineJoin=g.lineCap="round";g.setLineDash([6,6]);g.strokeStyle="#ffffffcc";g.lineWidth=2.5;g.beginPath();for(let n=0;n<=si;n++){const q=P(c.b[n][0],c.b[n][1]);n?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke();g.setLineDash([]);
  g.strokeStyle="#000a";g.lineWidth=7;const shot=()=>{g.beginPath();for(let n=si;n<=gi;n++){const q=P(c.b[n][0],c.b[n][1]);n>si?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke()};shot();g.strokeStyle="#ffd23f";g.lineWidth=4;shot();
  if(c.who>=0){const q=P(row[c.who*4],row[c.who*4+1]),s=h*.34;q[0]=Math.max(s*.55,Math.min(w-s*.55,q[0]));q[1]=Math.max(s*.62,Math.min(h-s*.5,q[1]));try{avPortrait(g,q[0],q[1]-s*.12,s,c.look,avKit(c.tc[c.tm],c.p[c.who].gk),c.p[c.who].num)}catch(e){}}}
function glPaint(root){(root||document).querySelectorAll("canvas[data-gl]").forEach(cv=>{try{glDraw(cv)}catch(e){console.error(e)}})}
function glCard(c,big){const W=glW(),cl=c.old?null:c.cl&&W.clubs[c.cl[c.tm]],nm=typeof nmShort==="function"?nmShort(c.name):c.name;
  return`<div class="glcard${big?" big":""}${glMine(c)?" mine":""}"><button class="glpic" data-glplay="${c.id}"><canvas data-gl="${c.id}" width="${big?640:400}" height="${big?300:210}"></canvas><i class="glpl">▶</i>${c.goy?`<em class="glb">🏆</em>`:c.gow?`<em class="glb">🎬</em>`:""}${c.rv?`<em class="glrv${c.rv===2?" him":""}" data-tip="${esc(c.rvn||"")}">🆚</em>`:""}</button>
   <div class="glinfo"><div class="glnm">${cl?appBadge(cl,20):`<u style="background:${c.tc[c.tm]}"></u>`}<b>${esc(nm)}</b><span class="dim">${c.F.min}′</span><span class="num">${c.sc[0]}:${c.sc[1]}</span><button class="glst${c.star?" on":""}" data-glstar="${c.id}" aria-label="보관">${c.star?"★":"☆"}</button></div>
   <div class="dim glvs">${esc(c.tn[0])} · ${esc(c.tn[1])}${c.old?"":` · ${c.s}-${c.wk}`}</div><div class="gltags">${glTags(c)}</div></div></div>`}
/* watch one: a stand-in match is built, the frames go in, the ordinary renderer draws it; everything is put back after */
function glPlay(id){const c=GL.list.find(x=>x.id===id);if(!c||CAR.match)return;const keep={CM,buf:RP.buf,M:RP.M,last:RP.last,sy:window.scrollY,ry:appRoot.scrollTop};const mk=t=>({name:c.tn[t],color:c.tc[t],band:c.tb[t]||undefined,phil:"pulse",tac:Object.assign({},CTAC_DEF),shape:CSHAPES["2-2-2"],lv:60,flat:60});
  cmNew({seed:1,rec:false,me:null,teams:[mk(0),mk(1)]});const M=CM;M.teams.forEach((T,t)=>{T.color=c.tc[t];T.name=c.tn[t];T.band=c.tb[t]||undefined});
  M.ps=c.p.map((d,k)=>{const b=M.ps.find(p=>p.t===d.t&&!!p.gk===!!d.gk)||M.ps[0];return Object.assign({},b,{id:k,t:d.t,gk:!!d.gk,pos:d.pos,ab:d.ab||undefined,name:d.n,num:d.num,look:d.look,kit:null,yc:0,red:0,s:"ok",dir:{x:1,y:0},br:{}})});
  M.dead=c.mt!=null?c.gt-c.mt:0;M.dl=null;RP.M=M;RP.buf=glFrames(c);RP.last=1e9;const T0=RP.buf[0].t,T1=RP.buf[RP.buf.length-1].t;fx.length=0;CAR.on=true;CAR.match=true;CAR.paused=false;appRoot.hidden=true;carRoot.hidden=true;carHud.hidden=true;try{carPause.hidden=true}catch(e){}
  rpStart(M,[{a:T0,b:T1-.02,slow:c.gt,lab:`⚽ ${c.F.min}′ ${typeof nmShort==="function"?nmShort(c.name):c.name}`}],1,()=>{CM=keep.CM;RP.buf=keep.buf;RP.M=keep.M;RP.last=keep.last;CAR.match=false;appRoot.hidden=false;window.scrollTo(0,keep.sy);appRoot.scrollTop=keep.ry})}
addEventListener("click",e=>{const p=e.target.closest&&e.target.closest("[data-glplay],[data-glstar],[data-glf]");if(!p)return;e.preventDefault();e.stopImmediatePropagation();
  if(p.dataset.glplay)return glPlay(+p.dataset.glplay);if(p.dataset.glf){GL.f=p.dataset.glf;return glShelf()}
  const c=GL.list.find(x=>x.id===+p.dataset.glstar);if(c){if(c.star)delete c.star;else if(GL.list.filter(x=>x.star).length<30)c.star=1;document.querySelectorAll(`[data-glstar="${c.id}"]`).forEach(b=>{b.classList.toggle("on",!!c.star);b.textContent=c.star?"★":"☆"});glStore();if(APP.tab==="rec"&&appRoot.querySelector(".glshelf"))glShelf()}},true);

/* home: the goal of the week */
function glHome(){const W=glW();if(!W||!W.gow||W.seasonOver||APP.tab!=="home"||(W.me&&W.me.fired))return;const c=GL.list.find(x=>x.id===W.gow.id&&!x.old),st=appRoot.querySelector(".page .grid > .stack");if(!c||!st||appRoot.querySelector(".glgow"))return;
  const d=document.createElement("div");d.className="panel glgow";d.innerHTML=`<h2>🎬 이 주의 골</h2>${glCard(c,true)}`;st.insertBefore(d,st.children[1]||null);glPaint(d)}
{const _h=appHome;appHome=function(){const r=_h.apply(this,arguments);try{glHome()}catch(e){console.error(e)}return r}}
{const _h=mgrHome;mgrHome=function(){const r=_h.apply(this,arguments);try{glHome()}catch(e){console.error(e)}return r}}
/* records tab: the shelf */
function glShelf(){const W=glW(),pg=appRoot.querySelector(".page");if(!W||!pg||APP.tab!=="rec")return;let d=pg.querySelector(".glshelf");if(!d){d=document.createElement("div");d.className="panel glshelf";const g=pg.querySelector(".grid");pg.insertBefore(d,g||null)}
  const A=GL.list.filter(c=>c.star||c.goy||c.gow||c.rv||glMine(c)).reverse(),S={all:["🎞️","전체",A],mine:[W.mode==="manager"?"👕":"🙋",W.mode==="manager"?"우리 팀":"내 골",A.filter(glMine)],gow:["🎬","이 주의 골",A.filter(c=>c.gow)],rv:["🆚","라이벌전",A.filter(c=>c.rv)],star:["★","보관",A.filter(c=>c.star)]},cur=S[GL.f]||S.all;
  d.innerHTML=`<div class="row glhd"><h2>🎬 골 보관함</h2><div class="glfs">${Object.entries(S).filter(([k,x])=>k!=="rv"||x[2].length||cur===x).map(([k,[i,n,l]])=>`<button class="glf${cur===S[k]?" on":""}" data-glf="${k}" data-tip="${n}">${i} <b>${l.length}</b></button>`).join("")}</div></div><div class="glgrid">${cur[2].slice(0,24).map(c=>glCard(c)).join("")||`<div class="dim glno">⚽</div>`}</div>`;glPaint(d)}
{const _r=appRec;appRec=function(){const r=_r.apply(this,arguments);try{glShelf()}catch(e){console.error(e)}return r}}
{const _r=mgrRec;mgrRec=function(){const r=_r.apply(this,arguments);try{glShelf()}catch(e){console.error(e)}return r}}
/* season's end: the goal of the year */
function glSeason(){const W=glW();if(!W||!W.seasonOver)return;const b=glYear(W),st=appRoot.querySelector(".page .grid > .stack");if(!b||!st||appRoot.querySelector(".glgoy"))return;const d=document.createElement("div");d.className="panel glgoy";d.innerHTML=`<h2>🏆 올해의 골</h2>${glCard(b,true)}`;st.insertBefore(d,st.firstChild);glPaint(d)}
{const _s=appSeasonEnd;appSeasonEnd=function(){const r=_s.apply(this,arguments);try{glSeason()}catch(e){console.error(e)}return r}}
{const _s=mgrSeasonEnd;mgrSeasonEnd=function(){const r=_s.apply(this,arguments);try{glSeason()}catch(e){console.error(e)}return r}}
glLoad().then(()=>{try{if(glW()&&APP.tab==="home")glHome()}catch(e){}});
{const st=document.createElement("style");st.textContent=`
#mfc .glcard{background:#0003;border-radius:14px;overflow:hidden;border:2px solid transparent;min-width:0}#mfc .glcard.mine{border-color:#ffd23f88}
#mfc .glpic{display:block;position:relative;width:100%;padding:0;border:0;background:none;cursor:pointer;line-height:0}#mfc .glpic canvas{width:100%;height:auto;display:block}
#mfc .glpl{position:absolute;left:10px;bottom:10px;width:40px;height:40px;border-radius:50%;background:#ffd23f;color:#1a1508;font:700 17px/40px sans-serif;font-style:normal;text-align:center;padding-left:3px;box-shadow:0 3px 10px #0007;transition:transform .15s}#mfc .glpic:hover .glpl,#mfc .glpic:focus-visible .glpl{transform:scale(1.14)}
#mfc .glb{position:absolute;left:8px;top:8px;font-style:normal;font-size:20px;line-height:1;filter:drop-shadow(0 2px 3px #000a)}
#mfc .glrv{position:absolute;left:58px;bottom:14px;font-style:normal;font-size:17px;line-height:1;padding:5px 7px;border-radius:9px;background:#2fa862}#mfc .glrv.him{background:#d8452f}
#mfc .glinfo{padding:9px 11px 11px}#mfc .glnm{display:flex;align-items:center;gap:7px;min-width:0}#mfc .glnm b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mfc .glnm u{width:14px;height:14px;border-radius:4px;flex:none}#mfc .glnm .num{margin-left:auto}#mfc .glvs{font-size:12px;margin:3px 0 7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mfc .glst{background:none;border:0;color:#ffffff88;font-size:22px;line-height:1;cursor:pointer;padding:4px;margin:-4px}#mfc .glst.on{color:#ffd23f}
#mfc .gltags{display:flex;flex-wrap:wrap;gap:5px}#mfc .gltag{background:#ffffff14;border-radius:20px;padding:3px 9px;font-size:12px;white-space:nowrap}
#mfc .glgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}#mfc .glshelf{margin-bottom:14px}#mfc .glhd{justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}#mfc .glhd h2{margin:0}#mfc .glfs{display:flex;flex-wrap:wrap;gap:6px}
#mfc .glf{background:#ffffff10;border:1px solid #ffffff1c;color:inherit;border-radius:20px;padding:6px 12px;cursor:pointer;font:inherit;font-size:13px}#mfc .glf.on{background:#ffd23f;color:#1a1508;border-color:#ffd23f}#mfc .glno{font-size:34px;opacity:.3;padding:14px}
@media(max-width:640px){#mfc .glgrid{grid-template-columns:repeat(2,1fr);gap:8px}#mfc .glgrid .glvs{display:none}#mfc .glgrid .glnm{flex-wrap:wrap;row-gap:3px;margin-bottom:6px}#mfc .glgrid .glnm b{flex:1 0 calc(100% - 34px);max-width:calc(100% - 28px)}#mfc .glgrid .glpl{width:32px;height:32px;line-height:32px;font-size:13px;left:7px;bottom:7px}#mfc .glgrid .glrv{left:45px;bottom:9px;font-size:14px}#mfc .glgrid .glb{font-size:16px;left:auto;right:7px}}`;document.head.appendChild(st)}
