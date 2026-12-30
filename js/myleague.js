/* my league's other matches are played by the real engine in background workers (like FM's playable leagues); the rest of the world uses the quick sim fitted to the engine */
const ML={key:null,jobs:[],q:[],workers:[],onProg:null};
function mlVer(){const s=document.querySelector('script[src*="career_match.js"]');return s&&(s.src.match(/v=(\d+)/)||[])[1]||"0"}
function mlPool(){if(ML.workers.length||typeof Worker==="undefined")return ML.workers;const hc=navigator.hardwareConcurrency||2,tch=typeof matchMedia==="function"&&matchMedia("(pointer:coarse)").matches,n=Math.max(1,Math.min(tch?2:4,hc>=6?Math.ceil(hc/2):hc-2))/* four matches a week: a desktop with cores to spare plays them side by side, a phone stays at two (heat) */;
  for(let i=0;i<n;i++){try{const w=new Worker("js/engwork.js?v="+mlVer());w.onerror=()=>{w.dead=true;w.busy=false;if(w.job){w.job.fail=1;w.job=null}mlPump()};ML.workers.push(w)}catch(e){}}return ML.workers}
function mlStart(W){try{if(!W||!W.me||W.seasonOver)return;const k=W.seed+"|"+W.season+"|"+W.week;if(ML.key===k)return;const my=wMyClub(W);if(!my)return;
  const pool=mlPool();ML.key=k;ML.jobs=[];ML.q=[];if(!pool.length)return;
  W.fixtures.filter(f=>f.wk===W.week&&!f.g&&W.clubs[f.h]&&W.clubs[f.h].league===my.league&&f.h!==my.id&&f.a!==my.id).forEach((f,i)=>{
    sCtx(W,f);const Lh=sPickXI(W,f.h),La=sPickXI(W,f.a),th=sTeamCfg(W,f.h,Lh),ta=sTeamCfg(W,f.a,La);ta.color=sAwayKit(th.color,ta.color);sRelNorm([th,ta],null);
    const j={f,Lh,La,res:null,fail:0,msg:{key:i,seed:((W.seed|0)+W.season*100003+W.week*1009+i*7)>>>0,teams:JSON.parse(JSON.stringify([th,ta]))}};ML.jobs.push(j);ML.q.push(j)});
  mlPump()}catch(e){ML.jobs=[];ML.q=[]}}
function mlPump(){for(const w of ML.workers){if(w.busy||w.dead)continue;const j=ML.q.shift();if(!j)return;const key=ML.key;w.busy=true;w.job=j;
  w.onmessage=e=>{w.busy=false;w.job=null;if(ML.key===key){if(e.data&&e.data.ok)j.res=e.data;else j.fail=1}mlPump();if(ML.onProg)ML.onProg()};w.postMessage(j.msg)}}
function mlPending(){return ML.jobs.filter(j=>!j.res&&!j.fail&&!j.f.g).length}
/* an engine result into the books, the same way my own match goes in */
function mlRes(j){const E=j.res,D=E.D,rt={},played=[new Set(),new Set()],inj=[];
  for(const p of E.ps){if(!p.pid)continue;played[p.t].add(p.pid);const ps=E.st.find(x=>x.id===p.id),on=(p.offT??p.redT??D)-(p.subIn||0);
    rt[p.pid]={r:ps?ps.r:6.5,kp:ps?ps.s.key||0:0,sh:ps?ps.s.shot||0:0,tk:ps?ps.s.tkOk||0:0,it:ps?ps.s.int||0:0,sv:ps?ps.s.save||0:0,dr:ps?ps.s.drbOk||0:0,goal:ps?ps.s.goal||0:0,ast:ps?ps.s.ast||0:0,min:Math.round(clamp(on/D,0,1)*90),sta:p.sta,sub:!!p.subIn}}
  for(const id of E.inj){const q=E.ps.find(p=>p.id===id);if(q&&q.pid)inj.push([q.pid,1+Math.floor(Math.random()*3)])}
  const sc=[];for(const e of E.goals){const q=E.ps.find(p=>p.id===e.p);sc.push({t:e.tm,pid:q&&q.pid,min:Math.round(e.t/D*90)})}
  return{res:{g:[E.score[0],E.score[1]],lineups:[j.Lh,j.La],played,rt,inj,sc:[]},sc}}
/* called at the start of the week's results: every finished engine match goes in; the rest fall back to the quick sim */
function mlApplyReady(W){const k=W.seed+"|"+W.season+"|"+W.week;if(ML.key!==k)return;let n=0;for(const j of ML.jobs){if(!j.res||j.f.g)continue;try{const o=mlRes(j);sApply(W,j.f,o.res);j.f.sc=o.sc;j.f.eng=1;n++}catch(e){}}ML.key=null;ML.jobs=[];ML.q=[];return n}
/* before the week moves on: wait for the engine (bar), at most 40 s, then go */
function mlWait(go){const n=ML.jobs.length,left=mlPending();if(!n||!left||!ML.workers.some(w=>!w.dead))return go();
  let ov=document.getElementById("mlwait");if(!ov){ov=document.createElement("div");ov.id="mlwait";ov.style.cssText="position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(10,14,24,.55)";document.body.appendChild(ov)}
  /* while the engine plays the other matches of my league: the four fixtures filling in, the table's top, the week's news turning over */
  const W=APP.W;let tick=0;const news=(W.news||[]).slice(0,6).map(x=>x.t||x.text||"").filter(Boolean),my=wMyClub(W)||(W.me&&W.clubs[W.me.club]);
  const draw=()=>{const done=n-mlPending();const rows=ML.jobs.map(j=>{const h=W.clubs[j.f.h],a=W.clubs[j.f.a];if(!h||!a)return"";let sc=`<i class="mlsp"></i>`;if(j.res){try{const g=mlRes(j).res.g;sc=`${g[0]} : ${g[1]}`}catch(e){}}
      return`<div class="mlr${j.res?" done":""}">${appBadge(h,24)}<span>${esc(h.short||h.name)}</span><b>${sc}</b><span>${esc(a.short||a.name)}</span>${appBadge(a,24)}</div>`}).join("");
    let tb="";try{const T=wTable(W,my.league).slice(0,4);tb=`<div class="mltb">${T.map((r,i)=>{const c=W.clubs[r.id];return`<div class="${c===my?"me":""}"><em>${i+1}</em>${appBadge(c,18)}<span>${esc(c.short||c.name)}</span><b>${r.pts}</b></div>`}).join("")}</div>`}catch(e){}
    ov.innerHTML=`<div class="mlbox2"><div class="mlhd">⚽ ${done}/${n}<div class="mlbar"><i style="width:${done/n*100}%"></i></div></div>${rows}${tb}${news.length?`<div class="mlnews">📰 ${esc(news[tick%news.length])}</div>`:""}</div>`};
  const nt=setInterval(()=>{tick++;const el=ov.querySelector(".mlnews");if(el&&news.length)el.textContent="📰 "+news[tick%news.length]},2600);
  if(!document.getElementById("mlwcss")){const st=document.createElement("style");st.id="mlwcss";st.textContent=`#mlwait .mlbox2{background:#13201a;border:1px solid #2f4a3a;border-radius:16px;padding:16px 18px;width:min(420px,92vw);color:#f4eefc;font:600 14px 'IBM Plex Sans KR',sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#mlwait .mlhd{font:700 20px Oswald,sans-serif;text-align:center}#mlwait .mlbar{height:8px;border-radius:5px;background:#2b3a30;margin:8px 0 12px;overflow:hidden}#mlwait .mlbar i{display:block;height:100%;background:#4ad991;transition:width .3s}
#mlwait .mlr{display:grid;grid-template-columns:24px 1fr 64px 1fr 24px;align-items:center;gap:8px;padding:6px 4px;border-radius:10px;opacity:.6}#mlwait .mlr.done{opacity:1;animation:mlpop .35s}#mlwait .mlr span:nth-of-type(1){text-align:right}#mlwait .mlr b{text-align:center;font:700 18px Oswald,sans-serif;color:#ffd23f}
#mlwait .mlsp{display:inline-block;width:14px;height:14px;border:2px solid #4ad991;border-top-color:transparent;border-radius:50%;animation:mlrot .8s linear infinite}@keyframes mlrot{to{transform:rotate(360deg)}}@keyframes mlpop{0%{transform:scale(.96)}60%{transform:scale(1.03)}100%{transform:none}}
#mlwait .mltb{margin-top:10px;border-top:1px solid #2f4a3a;padding-top:8px;display:grid;gap:3px}#mlwait .mltb div{display:grid;grid-template-columns:18px 20px 1fr 30px;align-items:center;gap:6px;font-size:13px;opacity:.85}#mlwait .mltb .me{color:#ffd23f;opacity:1}#mlwait .mltb b{text-align:right;font-family:Oswald,sans-serif}#mlwait .mltb em{font-style:normal;color:#8aa;font-family:Oswald,sans-serif}
#mlwait .mlnews{margin-top:10px;font-size:13px;color:#cfe;min-height:36px;line-height:1.35}`;document.head.appendChild(st)}
  draw();const t0=Date.now();const fin=()=>{ML.onProg=null;clearInterval(iv);clearInterval(nt);ov.remove();go()};ML.onProg=()=>{draw();if(!mlPending())fin()};const iv=setInterval(()=>{if(!mlPending()||Date.now()-t0>40000||!ML.workers.some(w=>!w.dead))fin()},500)}
