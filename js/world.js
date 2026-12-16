"use strict";
/* ================= 세계: 리그·클럽·선수 데이터, 일정, 순위, 저장 =================
   모든 선수(내 선수 포함)는 같은 구조. 경기 엔진에는 club → 엔진 팀 설정으로 넘긴다. */
const W_SAVE_KEY="mfc-save-1",W_LV0=45,W_ROOKIE=58;
const W_SUR=["김","이","박","최","정","강","조","윤","장","임","한","오","서","신","권","황","안","송","전","홍","유","고","문","양","손","배","백","허","남","심","노","하","곽","성","차","주","우","구","민","진"];
const W_GIV1=["민","서","도","하","지","준","현","시","우","주","유","예","건","태","승","재","동","정","성","영","진","상","원","경","한","석","규","호","윤","찬"];
const W_GIV2=["준","우","현","호","민","진","훈","수","혁","빈","영","석","원","규","찬","율","환","성","철","재","람","결","겸","택","후","균","온","별","솔","담"];
/* the league as it is now: our club and the six from the friendlies, plus three more */
const W_CLUBS=[
 {name:"말랑 FC",short:"말랑",color:"#ffd23f",phil:"pulse",shape:"2-1-2-1",rep:42},
 {name:"번개 유나이티드",short:"번개",color:"#3d8bff",phil:"counter",shape:"3-2-1",rep:58},
 {name:"모래성 FC",short:"모래성",color:"#f4f4f8",phil:"counter",shape:"3-2-1",rep:50,pi:[{},{},{},{},{},{tb:1}],tac:{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2}},
 {name:"달팽이 시티",short:"달팽이",color:"#8b5cf6",phil:"carousel",shape:"제로톱 2-1-3",rep:66,tac:{thru:1,shoot:1}},
 {name:"벽돌 로버스",short:"벽돌",color:"#e8384f",phil:"pulse",shape:"2-2-2",rep:54,tac:{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1}},
 {name:"솜사탕 SC",short:"솜사탕",color:"#ff6fc8",phil:"pivo",shape:"다이아 2-1-1-2",rep:47},
 {name:"먹물 원더러스",short:"먹물",color:"#2b2b3a",phil:"pulse",shape:"2-1-2-1",rep:62,tac:{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1}},
 {name:"고등어 애슬레틱",short:"고등어",color:"#2fb7c9",phil:"carousel",shape:"박스 2-2-1-1",rep:56},
 {name:"철가방 FC",short:"철가방",color:"#9aa3ad",phil:"counter",shape:"3-1-2",rep:45},
 {name:"호랑나비 시티",short:"호랑나비",color:"#ff8a1f",phil:"pulse",shape:"1-2-2-1",rep:52}];
/* a 16-man squad by position: two keepers, then outfield cover for every shape */
const W_SQUAD=["gk","gk","df","df","df","df","cm","cm","cm","wg","wg","wg","am","fw","fw","fw"];
const W_PERS=["prof","amb","temp","loy","conf"];/* 프로의식 · 야망 · 기분 기복 · 충성심 · 자존심 */
function wRng(seed){let x=(seed>>>0)||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function wPick(r,a){return a[Math.floor(r()*a.length)]}
function wName(r,used){for(let i=0;i<40;i++){const n=wPick(r,W_SUR)+wPick(r,W_GIV1)+wPick(r,W_GIV2);if(!used||!used.has(n)){used&&used.add(n);return n}}return wPick(r,W_SUR)+wPick(r,W_GIV1)+wPick(r,W_GIV2)}
/* ability by age: rises to a peak at 26–29, falls after 31 (pace first) */
function wAgeK(a){return a<=17?.8:a<=21?.8+(a-17)*.04:a<=26?.96+(a-21)*.008:a<=30?1:1-(a-30)*.025}
function wGenPlayer(r,W,club,pos,lv,age){const id="p"+(W.nextId++),vr=pos==="gk"?"":CPOS[pos].vars[Math.floor(r()*2)].k,st=pos==="gk"?cGen("cm","metro",lv,r):cGen(pos,vr,lv*wAgeK(age)/wAgeK(27),r);
  if(pos==="gk"){/* keepers: the engine reads hands (ctl), reactions and reading (com) and pace off the line (pac) */for(const k of ["ctl","com","pac"])st[k]=Math.round(clamp(lv*wAgeK(age)/wAgeK(27)+4+(r()-.5)*10,25,95))}
  const pot=Math.round(clamp((pos==="gk"?lv:cOVR(st,pos))+Math.max(0,27-age)*(1+r()*2.2),30,97));
  const pers={};for(const k of W_PERS)pers[k]=Math.round(20+r()*60);
  const rr=r(),P={id,name:wName(r,W.usedNames),age,pos,var:vr,foot:r()<.24?"L":"R",wf:rr<.04?1:rr<.36?2:rr<.8?3:rr<.96?4:5,st,pot,look:avGen(r),num:0,club:club?club.id:null,
    contract:{until:W.season+1+Math.floor(r()*3),wage:Math.round(lv*lv/40)},pers,morale:.65+r()*.2,fit:1,inj:0,form:[],
    s:{apps:0,goals:0,ast:0,rsum:0,min:0},car:[]};
  W.players[id]=P;return P}
/* a club's overall level from its squad: the best 7 by position */
function wClubLv(W,c){const ps=c.squad.map(id=>W.players[id]).filter(p=>p.pos!=="gk").map(p=>cOVR(p.st,p.pos)).sort((a,b)=>b-a);return ps.length?ps.slice(0,6).reduce((a,b)=>a+b,0)/Math.min(6,ps.length):50}
function wNewWorld(seed,opt){opt=opt||{};const r=wRng(seed),W={v:2,seed,season:1,week:1,nextId:1,usedNames:new Set(),players:{},clubs:{},leagues:[],fixtures:[],news:[],quotes:[],cards:[],me:null,mode:opt.mode||"player",created:Date.now()};
  W_CLUBS.forEach((d,i)=>{const c={id:"c"+i,name:d.name,short:d.short,color:d.color,phil:d.phil,shape:d.shape,tac:d.tac||null,pi:d.pi||null,rep:d.rep,squad:[],budget:d.rep*1000};W.clubs[c.id]=c;
    const lv=W_LV0+d.rep*.4;/* rep 42 → 62, rep 66 → 71: the league plays at a level where keepers are beatable (engine: goals fall steeply below ~60) */
    W_SQUAD.forEach((pos,j)=>{const age=17+Math.floor(r()*16);const p=wGenPlayer(r,W,c,pos,lv+(j<9?2:-2)+(r()-.5)*6,age);c.squad.push(p.id)});
    wNumbers(W,c)});
  W.leagues.push({id:"L1",name:"말랑 리그",clubs:Object.keys(W.clubs)});
  W.fixtures=wSchedule(r,W.leagues[0].clubs,1);
  delete W.usedNames;return W}
function wNumbers(W,c){const used=new Set();const ps=c.squad.map(id=>W.players[id]);for(const p of ps)if(p.num)used.add(p.num);
  const pref={gk:[1,12,21],df:[2,3,4,5,6,15],cm:[6,8,14,16,18],wg:[7,11,17,19],am:[10,20,22],fw:[9,19,23,29]};
  for(const p of ps){if(p.num)continue;for(const n of (pref[p.pos]||[]).concat(Array.from({length:60},(_,i)=>i+2)))if(!used.has(n)){p.num=n;used.add(n);break}}}
/* double round robin, circle method: each club plays every other home and away */
function wSchedule(r,ids,season){const n=ids.length,a=ids.slice().sort(()=>r()-.5),rounds=[];const L=a.slice();
  for(let k=0;k<n-1;k++){const rd=[];for(let i=0;i<n/2;i++){const h=L[i],w=L[n-1-i];rd.push(k%2?[w,h]:[h,w])}rounds.push(rd);L.splice(1,0,L.pop())}
  const fx=[];rounds.forEach((rd,k)=>rd.forEach(([h,w])=>fx.push({wk:k+1,h,a:w,comp:"L1",g:null})));rounds.forEach((rd,k)=>rd.forEach(([h,w])=>fx.push({wk:k+n,h:w,a:h,comp:"L1",g:null})));return fx}
function wTable(W,lid){const L=W.leagues.find(l=>l.id===lid)||W.leagues[0],T={};for(const id of L.clubs)T[id]={id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0,last:[]};
  for(const f of W.fixtures){if(f.comp!==L.id||!f.g)continue;const h=T[f.h],a=T[f.a],[x,y]=f.g;h.p++;a.p++;h.gf+=x;h.ga+=y;a.gf+=y;a.ga+=x;
    if(x>y){h.w++;a.l++;h.pts+=3;h.last.push("W");a.last.push("L")}else if(x<y){a.w++;h.l++;a.pts+=3;h.last.push("L");a.last.push("W")}else{h.d++;a.d++;h.pts++;a.pts++;h.last.push("D");a.last.push("D")}}
  return Object.values(T).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id))}
function wMyClub(W){const p=W.me&&W.players[W.me.pid];return W.clubs[W.me&&W.me.club||p&&p.club]}
function wNextFixture(W,cid){return W.fixtures.filter(f=>!f.g&&(f.h===cid||f.a===cid)).sort((a,b)=>a.wk-b.wk)[0]||null}
function wOvr(p){return p.pos==="gk"?Math.round(p.st.ctl*.4+p.st.com*.4+p.st.pac*.2):cOVR(p.st,p.pos)}
/* ---- save ---- */
function wSave(W){try{localStorage.setItem(W_SAVE_KEY,JSON.stringify(W));return true}catch(e){return false}}
function wLoad(){try{const W=JSON.parse(localStorage.getItem(W_SAVE_KEY)||"null");return W&&W.v===2?W:null}catch(e){return null}}
function wExport(W){return JSON.stringify(W)}
/* the old single-player save (kk-career v1) becomes a world with that player in it */
function wFromOld(old,seed){const W=wNewWorld(seed||Date.now()%1e9),c=W.clubs.c0,r=wRng(seed||7);
  const p=wGenPlayer(r,W,c,old.pos,50,18);Object.assign(p,{name:old.name||"신인",var:old.var,foot:old.foot||"R",wf:old.wf||2,st:Object.assign({},old.stats),pot:Math.max(70,cOVR(old.stats,old.pos)+14),look:avNorm(old.look,7),morale:.75});
  c.squad.push(p.id);p.num=0;wNumbers(W,c);W.me={pid:p.id,club:c.id,trust:.5,fame:.1,ups:[]};W.oldGames=(old.games||[]).slice(-15);return W}
