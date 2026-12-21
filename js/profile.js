/* ---- 선수·클럽 개인 화면 ----
   Any name or crest opens its page. What I know of a player is what my club's scouts know: my own players and anyone scouted
   exactly, everyone else as a range that is wider the less visible he is (the same confidence the transfer market uses). */
function pfMyClub(W){return W.me&&W.me.club?W.clubs[W.me.club]:null}
function pfKnown(W,p){if(!p)return true;const mc=pfMyClub(W);return (W.me&&p.id===W.me.pid)||(mc&&p.club===mc.id)||!!(W.known&&W.known[p.id])}
function pfHash(s){let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return ((h>>>0)%1000)/1000}
function pfConf(W,p){const mc=pfMyClub(W);return mc?sScoutConf(W,mc,p):.3}
/* a range that always holds the truth: width from how little we know, where the truth sits inside it fixed per player and attribute */
function pfRange(W,p,k,v){if(pfKnown(W,p))return[v,v];const hw=Math.max(2,Math.round((1-clamp(pfConf(W,p),0,1))*14)),a=Math.round(2*hw*pfHash(p.id+k));return[clamp(v-a,20,99),clamp(v+(2*hw-a),20,99)]}
function pfRangeTxt(r){return r[0]===r[1]?`${r[0]}`:`${r[0]}–${r[1]}`}
function pfOpen(kind,id){APP.pf=APP.pf||[];APP.pf.push([kind,id]);pfRender()}
function pfBack(){APP.pf.pop();if(APP.pf.length)pfRender();else pfClose()}
function pfClose(){APP.pf=[];const E=document.getElementById("pf");if(E)E.hidden=true}
function pfRender(){const W=APP.W,[kind,id]=APP.pf[APP.pf.length-1];let E=document.getElementById("pf");if(!E){E=document.createElement("div");E.id="pf";document.body.appendChild(E);
    E.addEventListener("click",e=>{if(e.target===E)return pfClose();const b=e.target.closest("[data-pp],[data-pc],[data-pfa]");if(!b)return;e.stopPropagation();if(b.dataset.pp)return pfOpen("p",b.dataset.pp);if(b.dataset.pc)return pfOpen("c",b.dataset.pc);const a=b.dataset.pfa;if(a==="back")return pfBack();if(a==="close")return pfClose();if(typeof pfAction==="function")pfAction(a,APP.pf[APP.pf.length-1][1])})}
  E.hidden=false;E.innerHTML=`<div class="pf-card">${kind==="p"?pfPlayer(W,W.players[id]):pfClub(W,W.clubs[id])}</div>`;pfPaint()}
function pfPaint(){for(const cv of document.querySelectorAll("#pf canvas[data-pfp]")){const p=APP.W.players[cv.dataset.pfp];if(!p)continue;const c=APP.W.clubs[p.club],g=cv.getContext("2d"),w=+cv.getAttribute("width"),dpr=Math.min(2,window.devicePixelRatio||1);if(!cv.dataset.s){cv.dataset.s=1;cv.width=w*dpr;cv.height=w*dpr;cv.style.width=w+"px";cv.style.height=w+"px"}g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,w);g.fillStyle="#184330";g.fillRect(0,0,w,w);avPortrait(g,w/2,w*.5,w*.9,p.look,avKit(c?c.color:"#888",p.pos==="gk"),p.num)}}
function pfHead(back){return`<div class="pf-top">${APP.pf.length>1?`<button class="btn" data-pfa="back">◀</button>`:"<span></span>"}<button class="btn" data-pfa="close">✕</button></div>`}
function pfPlayer(W,p){if(!p)return pfHead()+`<div class="dim">—</div>`;const c=W.clubs[p.club],known=pfKnown(W,p),ovr=wOvr(p),orr=pfRange(W,p,"ovr",ovr),pr=pfRange(W,p,"pot",p.pot);
  const potS=r=>clamp(Math.round((r-ovr)/4),0,5);const mine=pfMyClub(W)&&p.club===pfMyClub(W).id,scouting=W.me&&W.me.scoutQ&&W.me.scoutQ.includes(p.id);
  const attrs=CSTATS.map(([k,n])=>{const v=p.pos==="gk"&&!["ctl","com","pac"].includes(k)?p.st[k]:p.st[k],r=pfRange(W,p,k,v),key=p.pos!=="gk"&&(CW[p.pos][k]||0)>=2;
    return`<div class="pf-at"><span class="${key?"":"muted"}">${n}</span><div class="pf-bar">${r[0]===r[1]?`<i style="width:${v}%;background:${appStatCol(v)}"></i>`:`<b style="left:${r[0]}%;width:${r[1]-r[0]}%;background:linear-gradient(90deg,${appStatCol(r[0])},${appStatCol(r[1])});opacity:.75"></b>`}</div><span class="num" style="color:${appStatCol((r[0]+r[1])/2)}">${pfRangeTxt(r)}</span></div>`}).join("");
  const car=(p.car||[]).slice(-6).reverse();
  const acts=W.mode==="manager"&&!mine&&p.club?`<div class="row" style="gap:8px;margin-top:10px">${known?"":`<button class="btn" data-pfa="scout" ${scouting?"disabled":""}>🔍 ${scouting?"보고 대기":"스카우트"}</button>`}<button class="btn main" data-pfa="bid" ${typeof mgWin==="function"&&mgWin(W)?"":"disabled"}>💬 영입 제안</button></div>`:"";
  return pfHead()+`<div class="pf-h"><canvas data-pfp="${p.id}" width="120" height="120" style="border-radius:14px"></canvas><div style="flex:1;min-width:0"><h1 style="margin:0">${appFlag(p.nat)} ${esc(p.name)}</h1>
    <div class="row" style="gap:8px;margin:6px 0;flex-wrap:wrap">${appPosChip(p.pos)}${p.pos!=="gk"&&CPOS[p.pos]?`<span class="muted">${(CPOS[p.pos].vars.find(v=>v.k===p.var)||{}).n||""}</span>`:""}${appFeet(p.foot,p.wf,20)}<span class="num">#${p.num||"-"}</span><span>${p.age}살</span>${appMood(p)}</div>
    ${c?`<button class="pf-club" data-pc="${c.id}">${appBadge(c,22)} ${esc(c.name)} <span class="muted">${esc(wLeague(W,c.league).name)}</span></button>`:`<span class="dim">무소속</span>`}</div>
    <div class="pf-ovr"><div class="num">${pfRangeTxt(orr)}</div><div class="pf-st"><small>능력</small>${pfStars(W,(orr[0]+orr[1])/2,orr[0]!==orr[1])}</div><div class="pf-st"><small>잠재</small>${pfStars(W,(pr[0]+pr[1])/2,pr[0]!==pr[1])}</div>${known?"":`<small class="dim">🔍 ${Math.round(pfConf(W,p)*100)}%</small>`}</div></div>
   ${pfTraits(W,p,known)}
   ${acts}
   <div class="kv" style="margin:12px 0"><div><b>${sMoney(sValue(p))}</b><small>몸값</small></div><div><b>${sMoney(p.contract&&p.contract.wage||cbSal(p))}</b><small>연봉</small></div><div><b>${p.contract?p.contract.until:"-"}</b><small>계약</small></div><div><b>${p.s.apps}·${p.s.goals}·${p.s.ast}</b><small>경기·골·도움</small></div>${p.sx&&p.sx.apps?`<div><b>${p.sx.apps}·${p.sx.goals}</b><small>🏆 컵</small></div>`:""}${p.nt&&p.nt.caps?`<div><b>${p.nt.caps}·${p.nt.g}</b><small>🎽 A매치</small></div>`:""}</div>
   <div class="pf-ats">${attrs}</div>
   ${car.length?`<h2 style="margin-top:14px">경력</h2><table><tr><th>시즌</th><th>클럽</th><th class="n">경기</th><th class="n">골</th><th class="n">평점</th></tr>${car.map(x=>`<tr><td>${x.s}</td><td>${W.clubs[x.club]?`<span class="lnk" data-pc="${x.club}">${esc(W.clubs[x.club].name)}</span>`:"—"}</td><td class="n">${x.apps}</td><td class="n">${x.goals}</td><td class="n">${x.r}</td></tr>`).join("")}</table>`:""}`}
function pfClub(W,c){if(!c)return pfHead();const L=wLeague(W,c.league),T=wTable(W,c.league),rank=T.findIndex(t=>t.id===c.id)+1,t=T[rank-1],O=CB_OWN[c.own?c.own.type:"local"],ord={gk:0,df:1,cm:2,wg:3,am:4,fw:5};
  const ps=c.squad.map(id=>W.players[id]).filter(Boolean).sort((a,b)=>ord[a.pos]-ord[b.pos]||wOvr(b)-wOvr(a));
  const res=W.fixtures.filter(f=>f.g&&(f.h===c.id||f.a===c.id)).slice(-5).map(f=>{const h=f.h===c.id,gf=h?f.g[0]:f.g[1],ga=h?f.g[1]:f.g[0],o=W.clubs[h?f.a:f.h];return`<div class="row" style="gap:8px"><i class="pf-r ${gf>ga?"w":gf<ga?"l":"d"}">${gf}:${ga}</i><span class="lnk" data-pc="${o.id}">${esc(o.short)}</span></div>`}).join("");
  return pfHead()+`<div class="pf-h">${appBadge(c,72)}<div style="flex:1;min-width:0"><h1 style="margin:0">${esc(c.name)}</h1><div class="muted">${NM_NATS[c.nat].f} ${esc(L.name)} · ${rank}위 · ${t?t.pts:0}점</div>
    <div class="row" style="gap:12px;margin-top:6px;flex-wrap:wrap"><span>${O.ico} ${O.n}</span>${c.mgr?`<span>🧢 ${esc(c.mgr.name)}${c.mgr.me?" (나)":""}</span>`:""}<span>📊 ${Math.round(c.lv)}</span><span>🏋️ ${appFacStars(c.fac)}</span><span>💰 ${sMoney(c.budget||0)}</span></div></div>${typeof appMiniShape==="function"?appMiniShape(c.shape,true):""}</div>
   ${res?`<div class="row" style="gap:14px;flex-wrap:wrap;margin:10px 0">${res}</div>`:""}
   <table><tr><th></th><th>이름</th><th></th><th class="n">나이</th><th class="n">능력</th></tr>${ps.map(p=>`<tr data-pp="${p.id}" class="lnkrow"><td>${appFlag(p.nat)}</td><td><b>${esc(p.name)}</b></td><td>${appPosChip(p.pos)}</td><td class="n">${p.age}</td><td class="n num">${pfRangeTxt(pfRange(W,p,"ovr",wOvr(p)))}</td></tr>`).join("")}</table>`}
/* names and crests anywhere in the app open these pages */
document.addEventListener("click",e=>{if(!APP.W)return;const b=e.target.closest("#mfc [data-pp],#mfc [data-pc]");if(!b||b.closest("#pf"))return;if(e.target.closest("[data-mput],[data-mbuy],[data-msell],[data-mbid],[data-mscout],[data-mfav],[data-mview],button"))return;e.preventDefault();e.stopPropagation();APP.pf=[];pfOpen(b.dataset.pp?"p":"c",b.dataset.pp||b.dataset.pc)},true);
(function(){const st=document.createElement("style");st.textContent=`
#pf{position:fixed;inset:0;z-index:70;background:#000a;display:flex;justify-content:center;align-items:flex-start;overflow:auto;padding:24px 12px;font-family:"IBM Plex Sans KR",sans-serif;color:#f4eefc}#pf[hidden]{display:none}
#pf .pf-card{width:min(860px,100%);background:#10261a;border:1px solid #ffffff22;border-radius:16px;padding:16px}
#pf .pf-top{display:flex;justify-content:space-between;margin-bottom:8px}#pf .btn{padding:6px 12px;border-radius:9px;border:1px solid #ffffff33;background:#1c3a29;color:#fff;font:inherit;cursor:pointer}#pf .btn.main{background:#ffd23f;color:#1a1a14;border-color:#ffd23f}#pf .btn:disabled{opacity:.4}
#pf .pf-h{display:flex;gap:16px;align-items:center;flex-wrap:wrap}#pf .pf-ovr{text-align:center}#pf .pf-ovr .num{font-size:38px;font-family:Oswald,sans-serif;line-height:1}
#pf .pf-club{display:inline-flex;gap:6px;align-items:center;background:none;border:0;color:#fff;font:inherit;cursor:pointer;padding:0}
#pf .pf-ats{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px 18px}#pf .pf-at{display:grid;grid-template-columns:62px 1fr 56px;gap:8px;align-items:center;font-size:13px}
#pf .pf-bar{position:relative;height:8px;border-radius:4px;background:#ffffff1a;overflow:hidden}#pf .pf-bar i{position:absolute;left:0;top:0;bottom:0;background:#ffd23f}#pf .pf-bar b{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,#ffd23f99 0 4px,#ffd23f44 4px 8px)}
#pf .kv{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center}#pf .kv b{display:block;font-size:16px}#pf .kv small{color:#9fb0a6;font-size:12px}
#pf table{width:100%;border-collapse:collapse;font-size:14px}#pf td,#pf th{padding:5px 6px;border-bottom:1px solid #ffffff14;text-align:left}#pf .n{text-align:right}#pf .lnk,#pf .lnkrow{cursor:pointer}#pf .lnkrow:hover{background:#ffffff0d}
#pf .pf-r{font-style:normal;font-family:Oswald,sans-serif;padding:2px 6px;border-radius:5px}#pf .pf-r.w{background:#3fd16a;color:#08240f}#pf .pf-r.d{background:#e2cd6b;color:#2a2205}#pf .pf-r.l{background:#ff7d6e;color:#2a0b07}
#pf .mshape rect{fill:#2f7a3a;stroke:#fff9}#pf .mshape line{stroke:#fff6}#pf .mshape circle{fill:#fff}
#pf .muted{color:#9fb0a6}#pf .dim{color:#7d8f85}
#mfc [data-pp],#mfc [data-pc]{cursor:pointer}`;document.head.appendChild(st)})();

/* FM-style stars: ability and potential against my own club's level (or his league's when I have none), half stars */
function pfStars(W,v,fuzzy){const mc=pfMyClub(W),ref=mc?mc.lv:70,x=clamp(Math.round((v-(ref-14))/5*2)/2,.5,5);return`<span class="pf-stars${fuzzy?" fz":""}" data-tip="${x}"><i>★★★★★</i><b style="width:${x/5*100}%">★★★★★</b></span>`}
/* style (seen on the pitch by anyone), character and quirk (only once known) */
function pfTraits(W,p,known){const A=p.arch&&W_ARCH[p.arch],Q=p.quirk&&W_QUIRK[p.quirk];const ch=(i,n,cls)=>`<span class="pf-tr ${cls||""}">${i} ${n}</span>`;
  const out=[];if(A)out.push(ch(A.i,A.n,"st"));if(known){for(const l of wPersLabel(p))out.push(ch(l.i,l.n));if(Q)out.push(ch(Q.i,Q.n,"q"))}else out.push(ch("🔒","성격 ?","dim"));
  const pp=(p.ppm||[]).filter(k=>W_PPM[k]).map(k=>ch(W_PPM[k].i,W_PPM[k].n,"pp"));
  return(out.length?`<div class="pf-trs">${out.join("")}</div>`:"")+(pp.length?`<div class="pf-trs">${pp.join("")}</div>`:"")}
(function(){const st=document.createElement("style");st.textContent=`.pf-st{display:flex;align-items:center;gap:6px;justify-content:flex-end}.pf-stars{position:relative;display:inline-block;font-size:15px;letter-spacing:1px;line-height:1}.pf-stars i{font-style:normal;color:#3a4458}.pf-stars b{position:absolute;left:0;top:0;overflow:hidden;white-space:nowrap;color:var(--club,#f5c542);font-weight:400}.pf-stars.fz b{opacity:.6}
.pf-trs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px}.pf-tr{background:#253049;border-radius:999px;padding:3px 10px;font-size:13px}.pf-tr.st{background:#2b3f5c}.pf-tr.q{background:#4a3050}.pf-tr.dim{opacity:.6}.pf-tr.pp{background:#1f3a35}`;document.head.appendChild(st)})();
