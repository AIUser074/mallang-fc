/* background engine: plays one match headless and sends back the box score (my league's other matches) */
var clamp=(v,a,b)=>v<a?a:v>b?b:v,shakeUntil=0,fx=[];function popup(){}function sfx(){}
var V=(self.location.search.match(/v=(\d+)/)||[])[1]||"0";
importScripts("career_match.js?v="+V,"career_stats.js?v="+V,"goalrec.js?v="+V);
onmessage=function(e){const d=e.data;try{const m=cmNew({seed:d.seed,rec:true,me:null,teams:d.teams});let n=0,buf=[],li=0,wait=[],best=null;while(m.phase!=="end"&&n<40000){cmStep(1/60);n++;
    /* the last seconds are kept; the best goal of the match is sent back to be watched */
    if(n%6===0){try{buf.push(glFrame(m));if(buf.length>130)buf.splice(0,40);for(;li<m.log.length;li++)if(m.log[li].type==="goal")wait.push(m.log[li]);
      while(wait.length&&m.clock>wait[0].t+GL_POST){const g=wait.shift(),c=glPack(m,buf,g);if(c&&(!best||c.F.sc>best.F.sc))best=c}}catch(er){}}}
  const st=cmMatchStats(m);
  postMessage({key:d.key,ok:1,clip:best,score:m.score,D:CFD.DUR,
    ps:m.ps.map(p=>({id:p.id,pid:p.pid,t:p.t,offT:p.offT,redT:p.redT,subIn:p.subIn,sta:p.sta})),
    st:st.map(x=>({id:x.id,r:x.r,s:{key:x.s.key,shot:x.s.shot,tkOk:x.s.tkOk,int:x.s.int,save:x.s.save,drbOk:x.s.drbOk,goal:x.s.goal,ast:x.s.ast}})),
    goals:m.log.filter(e=>e.type==="goal").map(e=>({p:e.p,tm:e.tm,t:Math.min(CFD.DUR,cmMT(m,e.t))})),inj:m.log.filter(e=>e.type==="injury").map(e=>e.p)})}
  catch(err){postMessage({key:d.key,ok:0,err:String(err&&err.message||err)})}};
