"use strict";
/* ================= 세계: 리그·클럽·선수 데이터, 일정, 순위, 저장 =================
   모든 선수(내 선수 포함)는 같은 구조. 경기 엔진에는 club → 엔진 팀 설정으로 넘긴다. */
const W_SAVE_KEY="mfc-save-3",W_ROOKIE=58;
const W_SUR=["김","이","박","최","정","강","조","윤","장","임","한","오","서","신","권","황","안","송","전","홍","유","고","문","양","손","배","백","허","남","심","노","하","곽","성","차","주","우","구","민","진"];
const W_GIV1=["민","서","도","하","지","준","현","시","우","주","유","예","건","태","승","재","동","정","성","영","진","상","원","경","한","석","규","호","윤","찬"];
const W_GIV2=["준","우","현","호","민","진","훈","수","혁","빈","영","석","원","규","찬","율","환","성","철","재","람","결","겸","택","후","균","온","별","솔","담"];
/* famous clubs (위닝-style motifs) sit at the top of their country's first division; 말랑 FC is a Korean second-division club */
const W_CLUBS=[
 {nat:"ES",tier:1,top:1,name:"카탈루냐 FC",short:"카탈루냐",color:"#a50044",phil:"carousel",shape:"제로톱 2-1-3",tac:{thru:1,shoot:1}},
 {nat:"ES",tier:1,top:2,name:"마드리드 화이트",short:"마드리드",color:"#f2f2f6",phil:"counter",shape:"3-2-1"},
 {nat:"ES",tier:1,top:3,name:"마드리드 스트라이프",short:"스트라이프",color:"#d8263b",phil:"counter",shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2}},
 {nat:"EN",tier:1,top:1,name:"머지사이드 레드",short:"머지사이드",color:"#e31b23",phil:"pulse",shape:"2-2-2",tac:{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1}},
 {nat:"EN",tier:1,top:2,name:"맨체스터 블루",short:"맨체스터",color:"#6cabdd",phil:"pivo",shape:"다이아 2-1-1-2"},
 {nat:"EN",tier:1,top:3,name:"노스런던 레드",short:"노스런던",color:"#ef0107",phil:"carousel",shape:"박스 2-2-1-1"},
 {nat:"IT",tier:1,top:1,name:"베르가모 블루블랙",short:"베르가모",color:"#1e2b5a",phil:"pulse",shape:"2-1-2-1",tac:{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1}},
 {nat:"IT",tier:1,top:2,name:"토리노 블랙앤화이트",short:"토리노",color:"#9aa3ad",phil:"counter",shape:"3-1-2"},
 {nat:"NL",tier:1,top:1,name:"암스테르담 오렌지",short:"암스테르담",color:"#ff8a1f",phil:"pulse",shape:"1-2-2-1"},
 {nat:"KR",tier:2,top:4,name:"말랑 FC",short:"말랑",color:"#ffd23f",phil:"pulse",shape:"2-1-2-1"}];
const W_SHAPES=["2-1-2-1","3-2-1","3-1-2","2-2-2","다이아 2-1-1-2","박스 2-2-1-1","1-2-2-1","제로톱 2-1-3"],W_PHIL=["pulse","carousel","counter","pivo"];
const W_COLORS=["#e31b23","#1d4ed8","#f2f2f6","#111827","#16a34a","#f59e0b","#7c3aed","#0ea5e9","#dc2626","#facc15","#065f46","#9a3412","#be185d","#0f766e","#4b5563","#ea580c","#1e3a8a","#84cc16"];
/* how good a country's best players are: its youth development (infra) sets where its talent tops out */
function wNatTop(n){const N=NM_NATS[n];return 52+(N?N.infra:.5)*26}
/* a club's level from its league's money and its country's football: the first division of a rich, well-run country is far above a poor one's */
/* a club's level from its place in the league (v129): bottom to top is +5..-4 around the league level, and in the richest leagues the top few clubs stand well clear of the rest - the elite (EN1/ES1 top club about +9 more, Serie A/Bundesliga/Ligue 1 a little less, nothing below level 68) */
function wElite(base,k){const E=clamp((base-64)/9,0,1.15)*7;return k<5?E*Math.pow((5-k)/5,1.2):0}
function wTierLv(base,k){return base+5-k/9*9+wElite(base,k)}
function wLeagueLv(n,tier){const N=NM_NATS[n];return 50+14*N.econ+12*N.infra-(tier-1)*5}
/* a 16-man squad by position: two keepers, then outfield cover for every shape */
const W_SQUAD=["gk","gk","df","df","df","df","cm","cm","cm","wg","wg","wg","am","fw","fw","fw"];
/* a squad is built for the way its manager plays: a keeper and a man for every slot of the shape, then a second keeper, a cover for every slot and one more defender and midfielder. A club playing without wingers does not keep three of them on the bench */
function wSquadFor(shape){const sh=((typeof CSHAPES!=="undefined"&&CSHAPES[shape])||(typeof CSHAPE!=="undefined"?CSHAPE:null));if(!sh)return W_SQUAD;const o=sh.map(s=>s.pos).filter(p=>p!=="gk");return["gk",...o,"gk",...o,"df","cm"].slice(0,16)}
function wRng(seed){let x=(seed>>>0)||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function wPick(r,a){return a[Math.floor(r()*a.length)]}
function wName(r,used,nat){if(typeof nmGen==="function")return nmGen(r,nat||"KR",used);for(let i=0;i<40;i++){const n=wPick(r,W_SUR)+wPick(r,W_GIV1)+wPick(r,W_GIV2);if(!used||!used.has(n)){used&&used.add(n);return n}}return wPick(r,W_SUR)+wPick(r,W_GIV1)+wPick(r,W_GIV2)}
/* ability by age: rises to a peak at 26–29, falls after 31 (pace first) */
function wAgeK(a){return a<=17?.8:a<=21?.8+(a-17)*.04:a<=26?.96+(a-21)*.008:a<=30?1:1-(a-30)*.025}
/* talent is not spread evenly: most players top out about where their club is, a few are far better. t = 0 for 92%, otherwise 4 + an exponential tail (mean 5): about 1 in 40 is +10 or more */
function wTalent(r){return r()<.08?Math.min(22,4-5*Math.log(1-r()*.999)):0}
/* playing styles: what makes one player unlike another of the same position and level. Stat spikes and weaknesses, and the habits that go with them (the engine's per-player instructions, used unless the manager sets his own) */
const W_ARCH={
  speed:{n:"스피드스터",i:"⚡",pos:["wg","fw","df","am"],up:{pac:10,acc:9},dn:{ctl:-5,vis:-5,hea:-4},pi:{ru:3}},
  drib:{n:"드리블러",i:"🪄",pos:["wg","am","fw","cm"],up:{dri:9,ctl:8,acc:5},dn:{str:-7,hea:-6,tac:-4},pi:{dr:3}},
  pm:{n:"플레이메이커",i:"🎯",pos:["cm","am","df"],up:{vis:9,spa:8,lpa:8},dn:{tac:-6,pac:-5,str:-4},pi:{th:3,rk:2}},
  poach:{n:"골잡이",i:"🥅",pos:["fw","wg","am"],up:{sho:10,com:9},dn:{spa:-5,tac:-7,sta:-4},pi:{sh:3}},
  longs:{n:"중거리 슈터",i:"💥",pos:["cm","am","wg","fw"],up:{sho:8,lpa:6,str:3},dn:{dri:-4,int:-4},pi:{sh:3}},
  cross:{n:"크로스 장인",i:"🌀",pos:["wg","df","cm"],up:{cro:12,lpa:5,sta:3},dn:{sho:-5,dri:-3},pi:{cx:3}},
  target:{n:"타깃맨",i:"🗼",pos:["fw"],up:{str:11,hea:11},dn:{acc:-7,dri:-6,pac:-4},pi:{hu:1}},
  fighter:{n:"파이터",i:"🛡️",pos:["cm","df","am"],up:{tac:8,int:7,str:6,sta:5},dn:{ctl:-5,vis:-6,dri:-4},pi:{tk:3,cd:2}},
  engine:{n:"엔진",i:"🔋",pos:["cm","wg","df","am"],up:{sta:14,acc:4},dn:{sho:-5,hea:-3},pi:{tb:3}},
  brain:{n:"수비 지휘자",i:"🧠",pos:["df","cm"],up:{int:9,com:7,vis:5},dn:{pac:-6,acc:-5},pi:{}},
  air:{n:"공중 지배",i:"☁️",pos:["df","fw"],up:{hea:12,str:8},dn:{acc:-6,dri:-6},pi:{}},
  wingback:{n:"공격형 풀백",i:"🏃",pos:["df"],up:{sta:8,cro:8,pac:5},dn:{tac:-4,hea:-4},pi:{ov:1}},
  sweepk:{n:"스위퍼 키퍼",i:"🧤",pos:["gk"],up:{pac:8,spa:8},dn:{},pi:{}},
  wallk:{n:"선방 머신",i:"🧱",pos:["gk"],up:{ctl:5,com:5},dn:{pac:-6},pi:{}}};
function wArchPick(r,pos){if(r()>.72)return null;const a=Object.keys(W_ARCH).filter(k=>W_ARCH[k].pos.includes(pos));return a.length?wPick(r,a):null}
/* raise or lower every stat together until the overall is the target: spikes stay spikes */
function wFitOvr(st,pos,target){const ov=()=>pos==="gk"?Math.round(st.ctl*.4+st.com*.4+st.pac*.2):cOVR(st,pos);for(let g=0;g<45;g++){const d=target-ov();if(!d)break;const s=d>0?1:-1;for(const k in st)if(typeof st[k]==="number")st[k]=clamp(st[k]+s,20,99)}return st}
/* hidden personality (never shown as numbers; a label and habits show once the club knows him) and the odd quirk */
const W_PERS=["prof","amb","temp","loy","conf","big","injp","adpt"];/* 프로의식 · 야망 · 기복 · 충성심 · 자존심 · 큰 경기 · 부상 경향 · 적응력 */
const W_QUIRK={party:{n:"파티광",i:"🎉"},sns:{n:"SNS 논란꾼",i:"📱"},homesick:{n:"향수병",i:"🏠"},iron:{n:"철인",i:"💪"},glass:{n:"유리몸",i:"🩹"},jinx:{n:"징크스 신봉",i:"🍀"},student:{n:"축구 박사",i:"📚"},leader:{n:"라커룸 리더",i:"📣"},diva:{n:"디바",i:"👑"},joker:{n:"분위기 메이커",i:"🤡"}};
function wPersGen(r){const pers={};for(const k of W_PERS)pers[k]=Math.round(clamp(50+(r()+r()+r()-1.5)*45,5,95));return pers}
function wQuirkGen(r,pers){if(r()>.28)return null;const k=wPick(r,Object.keys(W_QUIRK));if(k==="iron")pers.injp=Math.min(pers.injp,30);if(k==="glass")pers.injp=Math.max(pers.injp,72);if(k==="leader")pers.prof=Math.max(pers.prof,60);if(k==="diva")pers.conf=Math.max(pers.conf,75);return k}
function wGenPlayer(r,W,club,pos,lv,age,nat){const id="p"+(W.nextId++),vr=pos==="gk"?"":CPOS[pos].vars[Math.floor(r()*2)].k;
  nat=nat||(typeof nmNatPick==="function"?nmNatPick(r):"KR");const NI=NM_NATS[nat]?NM_NATS[nat].infra:.6;
  /* ability now: the club's level by age, plus his own talent. A young talent shows only part of it yet; how much more is still to come grows with how young he is and how good his country's youth development is */
  const t=wTalent(r),aged=clamp((age-17)/7,0,1),ca=Math.round(clamp(lv*wAgeK(age)/wAgeK(27)+t*aged,25,97));
  const arch=wArchPick(r,pos);let st=pos==="gk"?cGen("cm","metro",ca,r):cGen(pos,vr,ca,r);
  if(pos==="gk")for(const k of ["ctl","com","pac"])st[k]=Math.round(clamp(ca+4+(r()-.5)*10,25,95));
  if(arch){const A=W_ARCH[arch];for(const k in A.up)st[k]=clamp(st[k]+A.up[k]+Math.round((r()-.5)*4),20,99);for(const k in A.dn)st[k]=clamp(st[k]+A.dn[k],20,99)}
  wFitOvr(st,pos,pos==="gk"?Math.round(clamp(ca+4,25,97)):ca);
  const ovr=pos==="gk"?Math.round(st.ctl*.4+st.com*.4+st.pac*.2):cOVR(st,pos);
  const pot=Math.round(clamp(ovr+Math.max(0,lv*(1-wAgeK(age)/wAgeK(27)))*(.4+Math.pow(r(),2)*1.8)*(.75+.5*NI)+t*(1-aged),30,99));/* v129: what is left to grow is what his age still lacks of the club's level - on average a boy grows into the level he was signed at, some well past it, some never; his country's youth system and his talent move that */
  const pers=wPersGen(r),quirk=wQuirkGen(r,pers);
  const rr=r(),P={id,name:wName(r,W.usedNames,nat),nat,age,pos,var:vr,foot:r()<.24?"L":"R",wf:rr<.04?1:rr<.36?2:rr<.8?3:rr<.96?4:5,st,pot,arch,quirk,look:avGen(r),num:0,club:club?club.id:null,
    contract:{until:W.season+1+Math.floor(r()*3),wage:Math.round(lv*lv/40)},pers,morale:.65+r()*.2,fit:1,inj:0,form:[],
    s:{apps:0,goals:0,ast:0,rsum:0,min:0},car:[]};
  P.ppm=wPpmGen(r,P);W.players[id]=P;return P}
/* old saves: players made before hidden personality and styles get theirs the first time the world is opened */
function wPersFill(W){let r=null;for(const p of Object.values(W.players)){if(p.pers&&p.pers.big!=null){if(!p.ppm){r=r||wRng((W.seed|0)^0x5a5a);p.ppm=wPpmGen(r,p)}continue}r=r||wRng((W.seed|0)^0x5a5a);p.pers=p.pers||{};const g=wPersGen(r);for(const k of W_PERS)if(p.pers[k]==null)p.pers[k]=g[k];if(p.quirk===undefined)p.quirk=wQuirkGen(r,p.pers);if(p.arch===undefined)p.arch=null;if(!p.ppm)p.ppm=wPpmGen(r,p)}}
/* a club's overall level from its squad: the best 7 by position */
function wClubLv(W,c){const ps=c.squad.map(id=>W.players[id]).filter(p=>p.pos!=="gk").map(p=>cOVR(p.st,p.pos)).sort((a,b)=>b-a);return ps.length?ps.slice(0,6).reduce((a,b)=>a+b,0)/Math.min(6,ps.length):50}
/* who a club at this level signs from abroad: every country weighted by how many footballers it has and how likely one of them is this good */
/* where clubs look for players: their own region first. A European club's scouts watch Europe and South America closely, Africa through the French-speaking clubs, Asia hardly at all; Asian and Gulf clubs buy from everywhere. This is why a player from a smaller football region is seen less */
const W_REG={EN:"eu",ES:"eu",DE:"eu",IT:"eu",FR:"eu",PT:"eu",NL:"eu",BE:"eu",TR:"eu",SC:"eu",HR:"eu",RS:"eu",PL:"eu",UA:"eu",DK:"eu",SE:"eu",NO:"eu",IS:"eu",AT:"eu",CH:"eu",GR:"eu",BR:"sa",AR:"sa",UY:"sa",CO:"sa",MX:"na",US:"na",NG:"af",GH:"af",SN:"af",CI:"af",CM:"af",MA:"af",EG:"af",SA:"me",IR:"me",JP:"as",KR:"as",CN:"as",AU:"as",VN:"as",TH:"as",IN:"as"};
const W_PROX={eu:{eu:1,sa:.6,af:.45,na:.25,as:.08,me:.08},sa:{sa:1,eu:.2,na:.2,af:.05,as:.03,me:.03},na:{na:1,sa:.7,eu:.4,af:.3,as:.1,me:.05},af:{af:1,eu:.15,sa:.05,na:.05,as:.03,me:.1},as:{as:1,sa:.55,eu:.35,af:.3,na:.15,me:.2},me:{me:1,sa:.6,eu:.6,af:.6,as:.3,na:.2}};
function wProx(host,n){const a=W_REG[host]||"eu",b=W_REG[n]||"eu";let x=(W_PROX[a]||{})[b]??.1;/* French-speaking Africa feeds France and Belgium */if((host==="FR"||host==="BE")&&(n==="SN"||n==="CI"||n==="CM"||n==="MA"))x=.8;return x}
function wForeign(r,host,lv){let t=0;const w=[];for(const k in NM_NATS){const N=NM_NATS[k];if(N.hide||k===host)continue;const x=N.pop*wProx(host,k)/(1+Math.exp(-(wNatTop(k)-lv)/3));w.push([k,x]);t+=x}let u=r()*t;for(const [k,x] of w){u-=x;if(u<=0)return k}return w[0][0]}
function wNewWorld(seed,opt){opt=opt||{};const r=wRng(seed),W={v:3,seed,season:1,week:1,nextId:1,usedNames:new Set(),players:{},clubs:{},leagues:[],fixtures:[],news:[],quotes:[],cards:[],me:null,mode:opt.mode||"player",created:Date.now()};
  let ci=0;
  for(const n in NM_NATS){const N=NM_NATS[n];if(N.hide)continue;const cities=N.cities.slice().sort(()=>r()-.5);let cj=0;
    for(let tier=1;tier<=N.tiers;tier++){const lid=n+tier,L={id:lid,nat:n,tier,name:`${N.n} ${tier}부`,clubs:[]};W.leagues.push(L);const base=wLeagueLv(n,tier);
      const fixed=W_CLUBS.filter(d=>d.nat===n&&d.tier===tier);
      for(let k=0;k<10;k++){const d=fixed.find(x=>x.top===k+1);let c;/* the top of a league is a few points above its bottom */const lv=wTierLv(base,k)+(r()-.5)*2;
        if(d)c={name:d.name,short:d.short,color:d.color,phil:d.phil,shape:d.shape,tac:d.tac||null,pi:d.pi||null};
        else{const city=N.cities.length?cities[cj++%cities.length]:"클럽"+ci;let nm=wPick(r,NM_SUFFIX[N.style]||NM_SUFFIX.gen).replace("{c}",city);for(let g=0;g<8&&Object.values(W.clubs).some(x=>x.name===nm);g++)nm=wPick(r,NM_SUFFIX.gen).replace("{c}",city);c={name:nm,short:city,color:wPick(r,W_COLORS),phil:wPick(r,W_PHIL),shape:wPick(r,W_SHAPES),tac:null,pi:null}}
        Object.assign(c,{id:"c"+(ci++),nat:n,league:lid,lv:Math.round(lv*10)/10,fac:clamp((lv-50)/28,0,1),squad:[],budget:Math.round(Math.pow(Math.max(1,lv-40),2)*20)});W.clubs[c.id]=c;L.clubs.push(c.id);
        /* how many of the squad are from the country itself: the first division's share, lower divisions mostly local */
        const dom=N.dom+(1-N.dom)*.5*(tier-1);
        wSquadFor(c.shape).forEach((pos,j)=>{const age=17+Math.floor(r()*16),pn=r()<dom?n:wForeign(r,n,lv);const p=wGenPlayer(r,W,c,pos,lv+(j<7?2:-2)+(r()-.5)*6,age,pn);c.squad.push(p.id)});
        wNumbers(W,c)}
      W.fixtures.push(...wSchedule(r,L.clubs,1,lid))}}
  wPreMarket(W,r);if(typeof cbInit==="function")cbInit(W);delete W.usedNames;return W}
/* the world did not start today: the market has already moved most of the talent up. A player far better than his club (+6) has usually been bought by a stronger club his region scouts - he swaps places with that club's weakest man in his position. About a quarter are still hidden gems */
function wPreMarket(W,r){const ps=Object.values(W.players).filter(p=>p.club&&wOvr(p)>=W.clubs[p.club].lv+(p.pos==="gk"?10:6)).sort((a,b)=>wOvr(b)-wOvr(a));const cl=Object.values(W.clubs);
  /* v129: the better he is, the less likely he stays hidden (a quarter of good players stay at their small club, hardly any world-class one) - and he goes to one of the three strongest clubs he would actually improve, however far above his club they are */
  const weak=(c,pos)=>c.squad.map(id=>W.players[id]).filter(x=>x&&x.pos===pos).sort((a,b)=>wOvr(a)-wOvr(b))[0];
  for(const p of ps){const o=wOvr(p);if(r()<.25*clamp((96-o)/8,.15,1))continue;const from=W.clubs[p.club],reg=W_REG[p.nat]||"eu";
    const tg=cl.filter(c=>{if(c===from||c.lv<=from.lv+3||!((W_PROX[W_REG[c.nat]||"eu"]||{})[reg]>=.25))return false;const q=weak(c,p.pos);return q&&wOvr(q)<o-2}).sort((a,b)=>b.lv-a.lv).slice(0,3);if(!tg.length)continue;const to=wPick(r,tg);
    const q=weak(to,p.pos);if(!q||wOvr(q)>=o)continue;
    from.squad.splice(from.squad.indexOf(p.id),1,q.id);to.squad.splice(to.squad.indexOf(q.id),1,p.id);p.club=to.id;q.club=from.id}
  for(const c of cl)wNumbers(W,c)}
function wLeague(W,lid){return W.leagues.find(l=>l.id===lid)}
function wClubLeague(W,c){return wLeague(W,c.league)}
function wNumbers(W,c){const used=new Set();const ps=c.squad.map(id=>W.players[id]);for(const p of ps)if(p.num)used.add(p.num);
  const pref={gk:[1,12,21],df:[2,3,4,5,6,15],cm:[6,8,14,16,18],wg:[7,11,17,19],am:[10,20,22],fw:[9,19,23,29]};
  for(const p of ps){if(p.num)continue;for(const n of (pref[p.pos]||[]).concat(Array.from({length:60},(_,i)=>i+2)))if(!used.has(n)){p.num=n;used.add(n);break}}}
/* double round robin, circle method: each club plays every other home and away */
function wSchedule(r,ids,season,comp){comp=comp||"L1";const n=ids.length,a=ids.slice().sort(()=>r()-.5),rounds=[];const L=a.slice();
  for(let k=0;k<n-1;k++){const rd=[];for(let i=0;i<n/2;i++){const h=L[i],w=L[n-1-i];rd.push(k%2?[w,h]:[h,w])}rounds.push(rd);L.splice(1,0,L.pop())}
  const fx=[];rounds.forEach((rd,k)=>rd.forEach(([h,w])=>fx.push({wk:k+1,h,a:w,comp,g:null})));rounds.forEach((rd,k)=>rd.forEach(([h,w])=>fx.push({wk:k+n,h:w,a:h,comp,g:null})));return fx}
function wTable(W,lid){const L=W.leagues.find(l=>l.id===lid)||W.leagues[0],T={};for(const id of L.clubs)T[id]={id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0,last:[]};
  for(const f of W.fixtures){if(f.comp!==L.id||!f.g)continue;const h=T[f.h],a=T[f.a],[x,y]=f.g;h.p++;a.p++;h.gf+=x;h.ga+=y;a.gf+=y;a.ga+=x;
    if(x>y){h.w++;a.l++;h.pts+=3;h.last.push("W");a.last.push("L")}else if(x<y){a.w++;h.l++;a.pts+=3;h.last.push("L");a.last.push("W")}else{h.d++;a.d++;h.pts++;a.pts++;h.last.push("D");a.last.push("D")}}
  return Object.values(T).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id))}
function wMyClub(W){const p=W.me&&W.players[W.me.pid];return W.clubs[W.me&&W.me.club||p&&p.club]}
function wNextFixture(W,cid){return W.fixtures.filter(f=>!f.g&&(f.h===cid||f.a===cid)).sort((a,b)=>a.wk-b.wk)[0]||null}
function wOvr(p){return p.pos==="gk"?Math.round(p.st.ctl*.4+p.st.com*.4+p.st.pac*.2):cOVR(p.st,p.pos)}
/* ---- save: the whole world (thousands of players) lives in IndexedDB; a copy in memory is the one the game reads ---- */
let W_CACHE=null,W_DB=null,W_SAVEQ=null;
function wDB(){return W_DB||(W_DB=new Promise((ok,no)=>{try{const q=indexedDB.open("mallang-fc",1);q.onupgradeneeded=()=>q.result.createObjectStore("saves");q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}catch(e){no(e)}}))}
function wSave(W){W_CACHE=W;if(W_SAVEQ)return true;W_SAVEQ=setTimeout(()=>{W_SAVEQ=null;const txt=JSON.stringify(W_CACHE);wDB().then(db=>{db.transaction("saves","readwrite").objectStore("saves").put(txt,W_SAVE_KEY)}).catch(()=>{try{localStorage.setItem(W_SAVE_KEY,txt)}catch(e){}})},50);return true}
function wLoad(){return W_CACHE&&W_CACHE.v===3?W_CACHE:null}
function wReset(){W_CACHE=null;wDB().then(db=>db.transaction("saves","readwrite").objectStore("saves").delete(W_SAVE_KEY)).catch(()=>{});try{localStorage.removeItem(W_SAVE_KEY)}catch(e){}}
/* read the save once at start-up (an older one-league save, v2, is not carried over - the world changed shape) */
function wBoot(){if(typeof indexedDB==="undefined")return Promise.resolve(null);return wDB().then(db=>new Promise(ok=>{const q=db.transaction("saves").objectStore("saves").get(W_SAVE_KEY);q.onsuccess=()=>{try{const W=q.result?JSON.parse(q.result):null;W_CACHE=W&&W.v===3?W:null}catch(e){}ok(W_CACHE)};q.onerror=()=>ok(null)})).catch(()=>null)}
function wExport(W){return JSON.stringify(W)}
/* the old single-player save (kk-career v1) becomes a world with that player in it */
function wFromOld(old,seed){const W=wNewWorld(seed||Date.now()%1e9),c=Object.values(W.clubs).find(x=>x.name==="말랑 FC")||Object.values(W.clubs)[0],r=wRng(seed||7);
  const p=wGenPlayer(r,W,c,old.pos,50,18,"KR");Object.assign(p,{name:old.name||"신인",var:old.var,foot:old.foot||"R",wf:old.wf||2,st:Object.assign({},old.stats),pot:Math.max(70,cOVR(old.stats,old.pos)+14),look:avNorm(old.look,7),morale:.75});
  c.squad.push(p.id);p.num=0;wNumbers(W,c);W.me={pid:p.id,club:c.id,trust:.5,fame:.1,ups:[]};W.oldGames=(old.games||[]).slice(-15);return W}
/* a save from the one-league world (v2): the same player (stats, look, history) goes into the new world, at a club in his own country at his level */
function wFromV2(o,seed){const W=wNewWorld(seed),q=o.players[o.me.pid];if(!q)return W;const r=wRng(seed^0x77),nat=NM_NATS[q.nat]&&!NM_NATS[q.nat].hide?q.nat:"KR";
  const p=wGenPlayer(r,W,null,q.pos,50,q.age||18,nat);const keep=["name","var","foot","wf","st","pot","look","num","age","pers","morale","form","s","car","conf"];for(const k of keep)if(q[k]!=null)p[k]=JSON.parse(JSON.stringify(q[k]));p.nat=nat;p.car=[];
  const ovr=wOvr(p),c=Object.values(W.clubs).filter(x=>x.nat===nat).sort((a,b)=>Math.abs(a.lv-ovr+1)-Math.abs(b.lv-ovr+1))[0];
  c.squad.push(p.id);p.club=c.id;wNumbers(W,c);W.me={pid:p.id,club:c.id,trust:o.me.trust??.5,fame:o.me.fame??.1,ups:[]};W.oldGames=(o.games||[]).slice(-15);return W}

/* what a club learns about a man's character once he is theirs (or scouted): a label or two and his quirk, never the numbers */
function wPersLabel(p){const P=p.pers||{},L=[],v=k=>P[k]??50;
  if(v("prof")>=75&&v("temp")<=45)L.push(["🎖️","모범 프로",v("prof")]);else if(v("prof")<=28)L.push(["😴","게으름",100-v("prof")]);
  if(v("amb")>=75)L.push(["🚀","야심가",v("amb")]);if(v("loy")>=76)L.push(["❤️","원클럽맨 기질",v("loy")]);else if(v("loy")<=24)L.push(["🧳","떠돌이",100-v("loy")]);
  if(v("temp")>=72)L.push(["🎢","기복형",v("temp")]);else if(v("temp")<=22)L.push(["📏","꾸준함",100-v("temp")]);
  if(v("big")>=74)L.push(["🏟️","큰 경기 체질",v("big")]);else if(v("big")<=26)L.push(["😰","큰 경기 약함",100-v("big")]);
  if(v("conf")>=76)L.push(["🦁","자존심 강함",v("conf")]);if(v("adpt")>=76)L.push(["🌍","적응 빠름",v("adpt")]);
  L.sort((a,b)=>b[2]-a[2]);return L.slice(0,2).map(x=>({i:x[0],n:x[1]}))}

/* player traits (FM's preferred moves): habits anyone can see on the pitch. Some change what the engine does in a moment (curl, power, tries killer balls), others are his own standing instruction (cuts inside, gets forward). Eligibility by position and a stat, more likely with the matching playing style */
const W_PPM={
  curl:{n:"감아차기 선호",i:"🌀",pos:["fw","wg","am","cm"],req:{sho:55}},lshot:{n:"중거리 슛 시도",i:"💥",pos:["cm","am","wg","fw"],req:{sho:55},x:"unsel"},
  power:{n:"강슛",i:"🚀",pos:["fw","wg","am","cm"],req:{str:50},x:"place"},place:{n:"구석으로 밀어넣기",i:"🎯",pos:["fw","wg","am"],req:{com:55},x:"power"},
  chip:{n:"칩슛 선호",i:"🥄",pos:["fw","wg","am"],req:{ctl:58}},unsel:{n:"이타적 플레이",i:"🤝",pos:["fw","wg","am","cm"],req:{vis:55},x:"lshot"},
  trick:{n:"개인기로 제치기",i:"🪄",pos:["wg","am","fw","cm"],req:{dri:58}},knock:{n:"치고 달리기",i:"💨",pos:["wg","fw","df","am"],req:{pac:62},pi:{dr:3}},
  give:{n:"원투 선호",i:"🔁",pos:["cm","am","fw","wg"],req:{spa:55}},killer:{n:"킬패스 시도",i:"🗡️",pos:["cm","am","df"],req:{vis:60},x:"short"},
  setp:{n:"세트피스 키커",i:"⚽",pos:["cm","am","wg","fw","df"],req:{sho:60}},
  noweak:{n:"약발 회피",i:"🙅",pos:["fw","wg","am","cm","df"],wfmax:3},trivela:{n:"아웃프런트 선호",i:"🔪",pos:["wg","am","cm","fw"],req:{ctl:65}},
  run:{n:"침투 선호",i:"⬆️",pos:["fw","wg","am","cm"],pi:{ru:3},x:"stay"},stay:{n:"뒤에 머물기",i:"🔒",pos:["df","cm"],pi:{ru:1},x:"run"},
  cutin:{n:"안쪽으로 파고들기",i:"↩️",pos:["wg","df","am"],pi:{ci:1},x:"byline"},byline:{n:"측면 돌파",i:"➡️",pos:["wg","df"],pi:{ci:2},x:"cutin"},
  roam:{n:"자유롭게 움직임",i:"🧭",pos:["am","fw","cm","wg"],pi:{fr:3}},short:{n:"짧은 패스 선호",i:"👣",pos:["cm","am","df"],pi:{ps:1},x:"long"},long:{n:"롱패스 선호",i:"📡",pos:["cm","df"],req:{lpa:58},pi:{ps:3},x:"short"},
  tackle:{n:"과감한 태클",i:"🦵",pos:["df","cm"],pi:{tk:3},x:"stand"},stand:{n:"서서 수비",i:"🧍",pos:["df","cm"],pi:{tk:1},x:"tackle"},
  press:{n:"적극 압박",i:"🐺",pos:["fw","cm","am","wg"],req:{sta:55},pi:{cd:2}},overlap:{n:"오버래핑",i:"🏃",pos:["df"],req:{sta:55},pi:{ov:1}},fwd:{n:"전방 대기",i:"🎣",pos:["fw"],pi:{tb:1}}};
const W_ARCH_PPM={speed:["knock","run","noweak"],drib:["trick","cutin","knock","trivela"],pm:["killer","give","long"],poach:["place","run","chip"],longs:["lshot","power","curl"],cross:["byline","long","setp"],target:["power","fwd"],
  fighter:["tackle","press"],engine:["press","overlap"],brain:["stand","short","stay"],air:["stand","stay"],wingback:["overlap","byline"]};
function wPpmGen(r,p){if(p.pos==="gk")return[];const n=(r()<.33?0:r()<.5?1:r()<.7?2:3)+(p.age>=27&&r()<.3?1:0),pref=W_ARCH_PPM[p.arch]||[],out=[];
  const ok=k=>{const T=W_PPM[k];if(!T.pos.includes(p.pos)||out.includes(k)||(T.x&&out.includes(T.x)))return false;for(const s in T.req||{})if((p.st[s]||0)<T.req[s])return false;if(T.wfmax&&(p.wf||3)>T.wfmax)return false;return true};
  for(let g=0;g<Math.min(3,n);g++){const c=Object.keys(W_PPM).filter(ok);if(!c.length)break;const w=c.map(k=>pref.includes(k)?5:1);let x=r()*w.reduce((a,b)=>a+b,0),k=c[0];for(let j=0;j<c.length;j++){x-=w[j];if(x<=0){k=c[j];break}}out.push(k)}return out}
function wPpmFlags(p){if(!p.ppm||!p.ppm.length)return null;const o={};for(const k of p.ppm)o[k]=1;return o}
