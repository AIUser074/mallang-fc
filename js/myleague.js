/* my league's other matches are played by the real engine in background workers (like FM's playable leagues); the rest of the world uses the quick sim fitted to the engine */
const ML={key:null,jobs:[],q:[],workers:[],onProg:null};
function mlVer(){const s=document.querySelector('script[src*="career_match.js"]');return s&&(s.src.match(/v=(\d+)/)||[])[1]||"0"}
function mlPool(){if(ML.workers.length||typeof Worker==="undefined")return ML.workers;const hc=navigator.hardwareConcurrency||2,n=Math.max(1,Math.min(2,hc-2));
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
  const draw=()=>{const done=n-mlPending();ov.innerHTML=`<div style="background:#1b2233;border-radius:14px;padding:16px 20px;min-width:220px;color:#fff;font:600 15px 'IBM Plex Sans KR',sans-serif;text-align:center"><div style="font-size:22px">⚽ ${done}/${n}</div><div style="height:10px;border-radius:5px;background:#33405a;margin-top:10px;overflow:hidden"><div style="height:100%;width:${done/n*100}%;background:#4ad991;transition:width .3s"></div></div></div>`};
  draw();const t0=Date.now();const fin=()=>{ML.onProg=null;clearInterval(iv);ov.remove();go()};ML.onProg=()=>{draw();if(!mlPending())fin()};const iv=setInterval(()=>{if(!mlPending()||Date.now()-t0>40000||!ML.workers.some(w=>!w.dead))fin()},500)}
