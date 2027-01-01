/* ---- 라이벌 (v172) ----
   The people on the other side I keep meeting: a player who hurts us (player mode), the manager across the line (manager mode).
   Every match against them is remembered; a cup tie, a big match, a one-goal game or a hammering heats it up, a summer cools it down.
   Results are never touched: it moves people (morale, trust, fans, owner) and, when I provoke, the same engine input the interviews use (they press harder). */
const RV_ON=.3,RV_BIG=.65,RV_MAX=12;
const rvW=()=>typeof APP!=="undefined"?APP.W:null;
function rvStore(W){return W.me.rvs||(W.me.rvs=[])}
const rvIsMgr=W=>W.mode==="manager";
const rvMyClub=W=>rvIsMgr(W)?W.me.club:(W.players[W.me.pid]||{}).club;
/* where he is now: a player follows his transfers, a manager his jobs */
function rvClub(W,v){if(v.k==="p"){const p=W.players[v.id];return p&&p.club?W.clubs[p.club]||null:null}const c=W.clubs[v.cid];if(c&&c.mgr&&!c.mgr.me&&c.mgr.name===v.name)return c;const d=Object.values(W.clubs).find(c=>c.mgr&&!c.mgr.me&&c.mgr.name===v.name&&c.mgr.nat===v.nat);if(d)v.cid=d.id;return d||null}
function rvLook(W,v){if(v.k==="p"){const p=W.players[v.id];return p?p.look:v.look}return v.look}
function rvAt(W,cid){return rvStore(W).filter(v=>{const c=rvClub(W,v);return c&&c.id===cid}).sort((a,b)=>b.heat-a.heat)}
/* a quick result has no ratings: who played and who scored is enough */
function rvFrom(res){const o={};for(const id in res.mins||{})o[id]={min:res.mins[id],goal:0};for(const x of res.sc||[])if(o[x.pid])o[x.pid].goal++;return o}
/* one meeting */
function rvMeet(W,f,res){if(!W||!W.me||!f||f.nt||!res||!res.g)return;const my=rvMyClub(W);if(!my||f.h!==my&&f.a!==my)return;const t=f.h===my?0:1,oc=W.clubs[t?f.h:f.a];if(!oc)return;const gf=res.g[t],ga=res.g[1-t],rt=res.rt||rvFrom(res),mine=rvIsMgr(W)?null:rt[W.me.pid];
  if(!rvIsMgr(W)&&!(mine&&mine.min>0))return;const S=rvStore(W),L=wLeague(W,oc.league),cup=!L||f.comp!==oc.league,out=gf>ga?"w":gf<ga?"l":"d";
  let base=.06+(cup?.08:0)+(typeof sBigMatch==="function"&&sBigMatch(W,f)?.1:0)+(out!=="d"&&Math.abs(gf-ga)===1?.05:0)+(Math.abs(gf-ga)>=4?.12:0);
  const said=rvIsMgr(W)?(W.me.grudge||{})[oc.id]===W.season:!!(W.grudge&&W.grudge[oc.id]&&W.grudge[oc.id].s===W.season);if(said)base+=.12;
  const add=(v,h,x)=>{const was=v.heat;v.heat=clamp(v.heat+h,0,1);v[out]++;v.gf+=gf;v.ga+=ga;v.hg+=x&&x.goal||0;v.mg+=mine?mine.goal||0:0;v.log.push({s:W.season,wk:Math.min(sRd(W),18),o:out,g:[gf,ga],hg:x&&x.goal||0,mg:mine?mine.goal||0:0,cup:cup?1:0});if(v.log.length>12)v.log.shift();
    if(was<RV_BIG&&v.heat>=RV_BIG&&!v.big){v.big=1;sChron(W,`숙적 · ${v.name}`,"🆚")}};
  if(rvIsMgr(W)){const m=oc.mgr;if(!m||m.me)return;let v=S.find(v=>v.k==="m"&&v.name===m.name&&v.nat===m.nat);if(!v){v=rvNew("m",oc.id,m.name,m.nat,m.look||scLook(oc.id+"mgr"));S.push(v)}v.cid=oc.id;add(v,base);rvFeel(W,v,out)}
  else{const known=rvAt(W,oc.id).filter(v=>rt[v.id]&&rt[v.id].min>0);let hot=null,hs=0;for(const id of oc.squad){const x=rt[id];if(!x||!(x.min>=20))continue;const s=(x.goal||0)*.12+(x.ast||0)*.05+Math.max(0,(x.r||6)-7)*.06+(out==="l"?.03:0);if(s>hs){hs=s;hot=id}}
    for(const v of known){const x=rt[v.id];add(v,base*.5+(x.goal||0)*.07+(mine.goal||0)*.02,x)}
    /* a new face only if he really did something to us */
    if(hot&&hs>=.14&&!known.some(v=>v.id===hot)){const p=W.players[hot],v=rvNew("p",hot,p.name,p.nat,p.look);v.pos=p.pos;S.push(v);add(v,base*.5+hs*.7,rt[hot])}
    if(known[0])rvFeel(W,known[0],out)}
  S.sort((a,b)=>b.heat-a.heat);if(S.length>RV_MAX)S.length=RV_MAX}
function rvNew(k,id,name,nat,look){return{k,id,cid:k==="m"?id:null,name,nat,look,heat:0,w:0,d:0,l:0,gf:0,ga:0,mg:0,hg:0,log:[]}}
/* beating him is worth more than three points, and losing hurts more */
function rvFeel(W,v,out){if(v.heat<RV_ON||out==="d")return;const s=(out==="w"?1:-1)*v.heat,c=W.clubs[rvMyClub(W)];if(!c)return;c.fans=clamp((c.fans??.5)+s*.03,.05,1);
  if(rvIsMgr(W)){if(c.own)c.own.mood=clamp((c.own.mood??.55)+s*.04,0,1);for(const id of c.squad){const p=W.players[id];if(p)p.morale=clamp((p.morale??.6)+s*.04,0,1)}}
  else{const p=W.players[W.me.pid];p.morale=clamp((p.morale??.6)+s*.06,0,1);W.me.fame=clamp((W.me.fame||0)+s*.03,0,1)}}
{const _ap=sApply;sApply=function(W,f,res){const r=_ap.apply(this,arguments);try{if(W&&W.me)rvMeet(W,f,res)}catch(e){console.error(e)}return r}}
/* a new season: it cools; those who left the game are forgotten; an old enemy in my dressing room */
{const _se=sSeasonEnd;sSeasonEnd=function(W){const ref={};if(W&&W.me)for(const v of rvStore(W))if(v.k==="p")ref[v.id]=W.players[v.id];const r=_se.apply(this,arguments);try{if(W.me&&W.me.rvs){rvWatch(W,ref);W.me.rvs=W.me.rvs.filter(v=>{v.heat*=.65;return v.heat>.06&&(v.k==="m"||W.players[v.id])})}}catch(e){console.error(e)}return r}}
/* ---- where they go (v180): a rival changes clubs, loses his job, hangs up his boots - I hear about it ---- */
function rvTell(W,v,ty,a,b){const Q=W.me.rvn=W.me.rvn||[],o=Q.findIndex(q=>q.name===v.name&&q.nat===v.nat);/* one card a man: sacked and then hired reads as one move */if(o>=0){if(!a&&Q[o].a&&W.clubs[Q[o].a])a=W.clubs[Q[o].a];Q.splice(o,1)}const c=b||a;Q.unshift({ty,k:v.k,id:v.id,name:v.name,nat:v.nat,look:rvLook(W,v)||v.look,col:c?c.color:"#666f7c",a:a?a.id:null,b:b?b.id:null,w:v.w,d:v.d,l:v.l,mg:v.mg,hg:v.hg,n:v.log.length?v.log[v.log.length-1].g:null,s:W.season,slot:W.week,big:v.big||v.heat>=RV_BIG?1:0});if(Q.length>4)Q.length=4;
  if(ty==="end"){sChron(W,`${v.big?"숙적":"라이벌"} ${v.name} 은퇴 · ${v.w}승 ${v.d}무 ${v.l}패`,"🏁");const O=W.me.rvo=W.me.rvo||[];O.unshift(Object.assign({},v,{look:rvLook(W,v)||v.look,end:W.season}));if(O.length>6)O.length=6}
  else if(v.big&&b)sChron(W,`숙적 ${v.name} ➜ ${b.short||b.name}`,"🆚")}
function rvWatch(W,ref){const my=rvMyClub(W);/* only the ones who matter: the hottest few, and every old enemy */const top=rvStore(W).slice().sort((a,b)=>b.heat-a.heat).slice(0,3);for(const v of rvStore(W)){const c=rvClub(W,v),at=c?c.id:null,was=v.at;v.at=at;if(v.k==="m"&&c){v.mo=Object.assign({},c.mgr);v.lv=c.lv;v.cc=(wLeague(W,c.league)||{}).nat||null}const hot=v.big||v.heat>=RV_ON&&top.includes(v);
    if(v.k==="p"&&!c){const p=W.players[v.id]||ref&&ref[v.id];if(p&&p.look)v.look=p.look;if(p&&p.retired!=null){if(hot)rvTell(W,v,"end",was?W.clubs[was]:null,null);v.heat=0;continue}}
    if(was===undefined||was===at||!hot||at&&at===my)continue;rvTell(W,v,at?"move":"out",was?W.clubs[was]:null,c)}
  const Q=W.me.rvn;if(Q)W.me.rvn=Q.filter(q=>q.ty==="end"||q.s===W.season&&W.week-q.slot<=2||q.slot===W.week)}
{const _we=sWeekEnd;sWeekEnd=function(W){const r=_we.apply(this,arguments);try{if(W&&W.me&&W.me.rvs)rvWatch(W)}catch(e){console.error(e)}return r}}
/* a rival out of work is looking for the next job: a club that has just let its manager go may call him - mostly at home, and at his level */
let RV_JOB=null;{const _sk=cbSack;cbSack=function(W,c){RV_JOB=c;try{return _sk.apply(this,arguments)}finally{RV_JOB=null}}}
{const _nm=cbNewMgr;cbNewMgr=function(r,W,c){const m=_nm.apply(this,arguments);if(RV_JOB!==c||!W||!W.me||!W.me.rvs||!rvIsMgr(W))return m;const nat=(wLeague(W,c.league)||{}).nat||null;
  for(const v of W.me.rvs){if(v.k!=="m"||!v.mo||v.heat<RV_ON||rvClub(W,v)||c.mgr&&c.mgr.name===v.name)continue;const gap=Math.abs(c.lv-v.lv);if(gap<=8&&Math.random()<(nat&&nat===v.cc?.7:.05)){v.cid=c.id;return Object.assign({},v.mo,{since:m.since})}}return m}}
/* the last talk */
const rvByeLine=q=>{const A=q.l>q.w?["너 덕분에 편하게 은퇴한다. 농담이야.",`${q.l}번 이겼는데, 한 번도 쉬운 적은 없었어.`]:q.w>q.l?["결국 너를 못 넘고 가네.",`${q.w}번 졌지. 그래도 너랑 할 때가 제일 재밌었다.`]:["끝까지 승부가 안 났네, 우리.","너 없었으면 나도 여기까지 못 왔어."];return A[Math.floor(pfHash("bye"+q.name)*A.length)]};
function rvBye(i){const W=rvW(),q=(W.me.rvn||[])[i];if(!q)return;const mg=rvIsMgr(W),pl=mg?null:W.players[W.me.pid],c=q.a&&W.clubs[q.a],out=()=>{W.me.rvn=W.me.rvn.filter(z=>z!==q);wSave(W)},end=(text,chips)=>{out();return{who:"R",text,chips,next:null}};
  const up=()=>{if(pl)pl.morale=clamp((pl.morale??.6)+.05,0,1);else{const m=W.clubs[rvMyClub(W)];if(m)for(const id of m.squad){const p=W.players[id];if(p)p.morale=clamp((p.morale??.6)+.01,0,1)}}};
  scShow({bg:"mixed",L:mg?mgMe():tkMe(),R:{name:q.name,sub:"🏁",look:q.look,col:c?c.color:"#666f7c"},onClose:()=>mg?mgrHome():appHome(),node:{who:"R",text:rvByeLine(q),chips:[`🆚 ${q.w}승 ${q.d}무 ${q.l}패`],opts:[
    {tone:"악수",t:"고생했다. 진심이야.",go:()=>{up();return end("…고맙다. 오래 뛰어라.",["😊 기분 ↑"])}},
    {tone:"농담",t:"한 판만 더 하고 가지?",go:()=>{up();return end("무릎이 안 돼, 인마.",["😊 기분 ↑"])}},
    {tone:"무시",t:"(손만 흔든다)",go:()=>end("끝까지 너답네.",[])}]}})}
function rvNewsHTML(W){const Q=W.me.rvn||[];return Q.slice(0,2).map((q,i)=>{const a=q.a&&W.clubs[q.a],b=q.b&&W.clubs[q.b],bd=c=>c?`<span class="rvc" data-pc="${c.id}">${appBadge(c,30)}<small>${esc(c.short||c.name)}</small></span>`:"",p=q.k==="p"&&W.players[q.id];
  const mid=q.ty==="end"?`<span class="rvc">${a?appBadge(a,30):""}</span><b class="rva">➜</b><span class="rvbig">🏁</span>`:q.ty==="out"?`${bd(a)}<b class="rva">➜</b><span class="rvbig" data-tip="${q.k==="p"?"자유계약":"무직"}">${q.k==="p"?"🆓":"📵"}</span>`:`${a?bd(a):`<span class="rvbig">📵</span>`}<b class="rva">➜</b>${bd(b)}`;
  return`<div class="panel rvnews${q.big?" hot":""}"><div class="rvw"${p?` data-pp="${q.id}"`:""}><canvas data-rvn="${i}" data-s="52"></canvas><b>${esc(q.k==="p"&&typeof nmShort==="function"?nmShort(q.name,q.nat):q.name)}</b></div><div class="rvmv">${mid}</div>${rvRec(q)}${q.ty==="end"?`<button class="btn main" data-rvbye="${i}" aria-label="마지막 대화">💬</button>`:`<button class="btn" data-rvx="${i}" aria-label="닫기">✕</button>`}</div>`}).join("")}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#mfc [data-rvbye],#mfc [data-rvx]");if(!b)return;e.preventDefault();e.stopPropagation();if(b.dataset.rvbye!=null)return rvBye(+b.dataset.rvbye);const W=rvW();W.me.rvn.splice(+b.dataset.rvx,1);wSave(W);rvIsMgr(W)?mgrHome():appHome()},true);
/* goals against a rival: the newest clip of ours, or of his against us */
const rvClip=v=>typeof GL==="undefined"?null:GL.list.slice().reverse().find(c=>c.rvn===v.name&&!c.old);
function rvMates(W){const my=rvMyClub(W);if(rvIsMgr(W)||!my)return;for(const v of rvStore(W).slice()){const p=W.players[v.id];if(!p||p.club!==my)continue;W.me.rvs.splice(W.me.rvs.indexOf(v),1);if(v.heat<RV_ON)continue;sChron(W,`라이벌 ${v.name}, 이제 동료`,"🤝");(W.cards=W.cards||[]).push({type:"info",k:"🆚 ➜ 🤝",text:`${v.name} · 같은 팀`})}}

/* ---- the tunnel: he remembers how it went last time ---- */
function rvLine(v){const q=v.log[v.log.length-1];if(!q)return"드디어 만나네.";const s=`${q.g[0]}:${q.g[1]}`,r=`${q.g[1]}:${q.g[0]}`,p=v.k==="p",tot=v.w+v.d+v.l;
  const A=q.o==="l"?[p&&q.hg?`지난번에 내가 ${q.hg}골 넣었지? 오늘도 비슷할 거야.`:`지난번 ${r}, 기억하지? 달라진 게 있어야 할 텐데.`,v.l>=3&&v.l>v.w?`${tot}번 만나서 내가 ${v.l}번 이겼어. 슬슬 재미없는데.`:`${r}. 난 아직도 생생해.`]
    :q.o==="w"?[Math.abs(q.g[0]-q.g[1])>=4?`${s}… 그날 이후로 하루도 안 잊었어.`:`지난번 빚, 오늘 갚으러 왔어.`,v.w>=3&&v.w>v.l?`${v.w}번이나 당했어. 오늘은 끝낸다.`:p&&q.mg?`지난번 네 골, 오늘은 없을 거야.`:`${s}, 그건 운이었어.`]
    :[`${s}. 이번엔 끝을 보자.`,tot>=3&&v.d>=2?"너랑은 왜 맨날 비기냐.":"비긴 건 비긴 거고, 오늘은 달라."];
  return A[Math.floor(pfHash("rv"+v.name+tot)*A.length)]}
function rvNext(W){const f=sMyFixture(W);if(!f)return null;const my=rvMyClub(W),oid=f.h===my?f.a:f.h,v=rvAt(W,oid).find(v=>v.heat>=RV_ON);return v?{v,f,o:W.clubs[oid]}:null}
function rvTalk(){const W=rvW(),n=rvNext(W);if(!n||W.me.rvT===W.season+"-"+W.week)return;const{v,o}=n,mg=rvIsMgr(W),done=()=>{W.me.rvT=W.season+"-"+W.week;wSave(W)};
  const me=mg?mgMe():tkMe(),pl=mg?null:W.players[W.me.pid],end=(text,chips)=>({who:"R",text,chips,next:null});
  const provoke=()=>{done();v.heat=clamp(v.heat+.12,0,1);if(mg)(W.me.grudge=W.me.grudge||{})[o.id]=W.season;else{W.grudge=W.grudge||{};W.grudge[o.id]={s:W.season,wk:W.week}}};
  scShow({bg:"mixed",L:me,R:{name:v.name,sub:`${esc(o.short||o.name)}${mg?" 감독":""}`,look:rvLook(W,v),col:o.color,num:v.k==="p"&&W.players[v.id]?W.players[v.id].num:undefined},onClose:()=>mg?mgrHome():appHome(),
   node:{who:"R",text:rvLine(v),chips:[`🆚 ${v.w}승 ${v.d}무 ${v.l}패`],opts:[
    {tone:"도발",t:v.w>v.l?"또 울고 가게 해 줄게.":"오늘은 네가 고개 숙일 차례야.",go:()=>{provoke();const ch=["🆚 ↑","🔥 상대 압박 ↑"];if(mg)ch.push(mzPre("conf",.12),mzHeat(.04));else{pl.conf=clamp((pl.conf||0)+.12,-1,1);ch.push("💪 자신감 ↑")}wSave(W);return end("…그 말, 후회하게 될 거야.",ch)}},
    {tone:"인정",t:"너 때문에 나도 늘었어.",go:()=>{done();v.heat=clamp(v.heat-.1,0,1);if(!mg)W.me.trust=clamp(W.me.trust+.02,0,1);wSave(W);return end("…끝나고 유니폼 바꾸자.",["🆚 ↓",mg?mzRep(.5):"🤝 감독 신뢰 ↑"])}},
    {tone:"무시",t:"(그냥 지나간다)",go:()=>{done();return end("하, 여전하네.",[])}}]}})}

/* ---- screens ---- */
const rvRec=v=>`<span class="rvr"><b class="w">${v.w}</b><b class="d">${v.d}</b><b class="l">${v.l}</b></span>`;
const rvLog=(v,n)=>`<span class="rvl">${v.log.slice(-(n||5)).map(q=>`<i class="${q.o}" data-tip="${q.s}시즌 ${q.wk}R${q.cup?" 컵":""}${q.hg?" · 상대 "+q.hg+"골":""}">${q.g[0]}:${q.g[1]}</i>`).join("")}</span>`;
function rvFace(W){for(const cv of appRoot.querySelectorAll("canvas[data-rvn]")){const q=(W.me.rvn||[])[+cv.dataset.rvn];if(!q)continue;rvPaint(cv,q.look,q.col,q.k==="p"&&W.players[q.id]?W.players[q.id].num:undefined,false)}
  for(const cv of appRoot.querySelectorAll("canvas[data-rvo]")){const q=(W.me.rvo||[])[+cv.dataset.rvo];if(q)rvPaint(cv,q.look,"#666f7c",undefined,false)}
  for(const cv of appRoot.querySelectorAll("canvas[data-rv]")){const i=cv.dataset.rv;let look,col="#ffd23f",num,gk=false;if(i==="me"){const mg=rvIsMgr(W),p=mg?null:W.players[W.me.pid],c=W.clubs[rvMyClub(W)];look=mg?W.me.look:p.look;col=c?c.color:col;num=p?p.num:undefined;gk=p&&p.pos==="gk"}else{const v=rvStore(W)[+i];if(!v)continue;const c=rvClub(W,v),p=v.k==="p"?W.players[v.id]:null;look=rvLook(W,v);col=c?c.color:"#666f7c";num=p?p.num:undefined;gk=p&&p.pos==="gk"}
  rvPaint(cv,look,col,num,gk)}}
function rvPaint(cv,look,col,num,gk){try{const s=+cv.dataset.s||56,d=Math.min(2,devicePixelRatio||1),g=cv.getContext("2d");cv.width=cv.height=s*d;cv.style.width=cv.style.height=s+"px";g.scale(d,d);avPortrait(g,s/2,s/2,s,look,avKit(col,gk?"gk":"fw"),num)}catch(e){}}
function rvHomeHTML(W){const n=rvNext(W);if(!n)return"";const v=n.v,i=rvStore(W).indexOf(v),t=W.me.rvT===W.season+"-"+W.week;
  return`<div class="panel rvbox${v.heat>=RV_BIG?" hot":""}"><canvas data-rv="me" data-s="56"></canvas><div class="rvm"><div class="rvh"><span data-tip="라이벌">🆚</span>${rvRec(v)}</div>${rvLog(v,5)}<span class="rvheat"><i style="width:${Math.round(v.heat*100)}%"></i></span></div><div class="rvw"${v.k==="p"?` data-pp="${v.id}"`:` data-pc="${n.o.id}"`}><canvas data-rv="${i}" data-s="56"></canvas><b>${esc(v.k==="p"&&typeof nmShort==="function"?nmShort(v.name,v.nat):v.name)}</b></div>${t?"":`<button class="btn main" data-rvtalk aria-label="라이벌과 대화">💬</button>`}</div>`}
function rvRecHTML(W){const A=rvStore(W).filter(v=>v.heat>=RV_ON||v.big).slice(0,5),O=W.me.rvo||[];if(!A.length&&!O.length)return"";
  return`<div class="panel"><h2>🆚 라이벌</h2>${A.map(v=>{const c=rvClub(W,v);const cp=rvClip(v);return`<div class="rvrow"${v.k==="p"?` data-pp="${v.id}"`:c?` data-pc="${c.id}"`:""}><canvas data-rv="${rvStore(W).indexOf(v)}" data-s="48"></canvas><div class="rvn"><b>${appFlag(v.nat)} ${esc(v.name)}</b><small>${c?`${appBadge(c,14)} ${esc(c.short||c.name)}`:"📵"}${v.k==="p"&&(v.mg||v.hg)?` · ⚽ ${v.mg}:${v.hg}`:""}</small></div>${rvRec(v)}<span class="rvls">${rvLog(v,4)}${cp?`<button class="rvplay" data-glplay="${cp.id}" aria-label="라이벌전 골 보기">▶</button>`:""}</span><span class="rvheat"><i style="width:${Math.round(v.heat*100)}%"></i></span></div>`}).join("")}${O.length?`<div class="rvold">${O.map((v,i)=>`<div data-tip="${v.end}시즌 은퇴"><canvas data-rvo="${i}" data-s="40"></canvas><small>🏁 ${esc(v.k==="p"&&typeof nmShort==="function"?nmShort(v.name,v.nat):v.name)}</small>${rvRec(v)}</div>`).join("")}</div>`:""}</div>`}
function rvMount(home){const W=rvW();if(!W||!W.me||W.seasonOver||W.me.fired||!rvMyClub(W))return;if(home){if(APP.tab!=="home")return;const b=appRoot.querySelector(".page .board");if(!b)return;const h=rvHomeHTML(W)+rvNewsHTML(W);if(h)b.insertAdjacentHTML("afterend",h)}else{if(APP.tab!=="rec")return;const st=appRoot.querySelector(".page .grid .stack")||appRoot.querySelector(".page .grid");const h=rvRecHTML(W);if(st&&h)st.insertAdjacentHTML("afterbegin",h)}rvFace(W)}
{const _h=appHome;appHome=function(){const W=rvW();try{if(W&&W.me&&!W.seasonOver)rvMates(W)}catch(e){console.error(e)}const r=_h.apply(this,arguments);try{rvMount(true)}catch(e){console.error(e)}return r}}
{const _h=mgrHome;mgrHome=function(){const r=_h.apply(this,arguments);try{rvMount(true)}catch(e){console.error(e)}return r}}
{const _r=appRec;appRec=function(){const r=_r.apply(this,arguments);try{rvMount(false)}catch(e){console.error(e)}return r}}
{const _r=mgrRec;mgrRec=function(){const r=_r.apply(this,arguments);try{rvMount(false)}catch(e){console.error(e)}return r}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#mfc [data-rvtalk]");if(!b)return;e.preventDefault();e.stopPropagation();rvTalk()},true);
{const st=document.createElement("style");st.textContent=`
#mfc .rvbox{display:flex;align-items:center;gap:12px;box-shadow:inset 3px 0 0 #ff7a5c}#mfc .rvbox.hot{background:linear-gradient(90deg,#ff5a3c26,transparent 70%)}
#mfc .rvm{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px}#mfc .rvh{display:flex;align-items:center;gap:8px}
#mfc .rvw{display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;max-width:92px}#mfc .rvw b{font-size:13px;max-width:92px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mfc canvas[data-rv]{border-radius:10px;flex:none}
#mfc .rvr{display:inline-flex;gap:4px}#mfc .rvr b{min-width:24px;padding:1px 6px;border-radius:6px;text-align:center;font-family:Oswald,sans-serif;font-size:15px;color:#10151c}#mfc .rvr .w{background:#5fe08a}#mfc .rvr .d{background:#ffd23f}#mfc .rvr .l{background:#ff7b6b}
#mfc .rvl{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}#mfc .rvl i{font-style:normal;font-family:Oswald,sans-serif;font-size:13px;padding:0 6px;border-radius:5px;background:#ffffff0d}#mfc .rvl .w{color:#5fe08a}#mfc .rvl .d{color:#ffd23f}#mfc .rvl .l{color:#ff7b6b}
#mfc .rvheat{display:block;width:100%;max-width:180px;height:5px;border-radius:3px;background:#ffffff14;overflow:hidden}#mfc .rvheat i{display:block;height:100%;background:linear-gradient(90deg,#f0a43c,#ff4a30)}
#mfc .rvrow{display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);cursor:pointer}#mfc .rvrow:last-child{border-bottom:0}#mfc .rvrow canvas{grid-row:1/3}#mfc .rvrow .rvn{min-width:0}#mfc .rvrow .rvn b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mfc .rvrow .rvls{grid-column:2;display:flex;align-items:center;gap:8px}#mfc .rvrow .rvl{justify-content:flex-start}
#mfc .rvplay{width:28px;height:28px;border-radius:50%;border:0;background:#ffd23f;color:#1a1508;font-size:11px;padding:0 0 0 2px;cursor:pointer;flex:none}
#mfc .rvnews{display:flex;align-items:center;gap:12px;box-shadow:inset 3px 0 0 #8fa3bd}#mfc .rvnews.hot{box-shadow:inset 3px 0 0 #ff7a5c}#mfc .rvmv{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:10px}#mfc .rvc{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;cursor:pointer}#mfc .rvc small{max-width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mfc .rva{opacity:.6}#mfc .rvbig{font-size:28px;line-height:1}
#mfc .rvold{display:flex;flex-wrap:wrap;gap:8px 14px;padding-top:10px;opacity:.75}#mfc .rvold>div{display:flex;flex-direction:column;align-items:center;gap:3px}#mfc .rvold .rvr b{min-width:18px;font-size:12px;padding:0 4px}
@media(max-width:640px){#mfc .rvnews{gap:8px;flex-wrap:wrap}#mfc .rvnews .rvmv{gap:6px}#mfc .rvnews .rvr{order:5;margin:auto}}#mfc .rvrow .rvheat{grid-column:3;width:80px}`;document.head.appendChild(st)}
