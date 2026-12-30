/* ---- 골 장면 기록 (경기 화면·백그라운드 엔진 공용) ----
   The last seconds before a goal are kept as frames (same shape as replay.js) and packed small: positions ten times a second,
   everything else only when it changes. Also what kind of goal it was, read from the match log. */
const GL_KEYS=["x","y","vx","vy","s","red","kst","jmp","jmpH","mv","dist","dz","dt0","dT","kdv","bt","offs","tkAnim","tkDir","pkAnim","pkDir","dt"];
const GL_PRE=6,GL_POST=1.3;
function glFrame(M){const B=M.ball;return{t:M.clock,h:M.half,ph:M.phase,sc:M.score.slice(),n:M.ps.length,ps:M.ps.map(p=>{const a=GL_KEYS.map(k=>p[k]);a.push(p.dir.x,p.dir.y);return a}),b:[B.x,B.y,B.z||0,B.vx,B.vy,B.own?M.ps.indexOf(B.own):-1]}}
const glR=(v,k)=>typeof v==="number"?Math.round(v*k)/k:v&&typeof v==="object"?{x:Math.round((v.x||0)*100)/100,y:Math.round((v.y||0)*100)/100}:v===undefined?null:v;

/* how the goal came about: the shot, the men he went past, how far he carried it, the passes before it */
function glFacts(M,g){const L=M.log,who=id=>M.ps.find(p=>p.id===id),G={x:cGX(g.tm),y:CFD.GC},gi=L.indexOf(g);let shot=null;const F={d:0,curl:0,chip:0,head:0,post:0,v:0,beat:0,run:0,pas:0,ast:null,ot:0,pg:.3,min:Math.min(90,Math.round(cmMT(M,g.t)/CFD.DUR*90))};
  let from=null,passing=true;for(let i=gi-1;i>=0;i--){const e=L[i];if(g.t-e.t>30)break;const p=e.p!=null?who(e.p):null,mine=p&&p.t===g.tm;
    if(e.type==="post"&&g.t-e.t<1.5)F.post=1;
    if(!shot){if(e.type==="kick"&&e.p===g.p&&(e.k==="s"||e.k==="x")&&g.t-e.t<4){shot=e;F.d=Math.hypot(G.x-e.x,G.y-e.y)/40;F.curl=e.curl?1:0;F.chip=e.chip?1:0;F.head=e.hd?1:0;F.v=Math.hypot(e.v||0,0)/40;if(e.pg!=null)F.pg=e.pg*(e.nb!=null?e.nb:1);F.rs=e.rs||null}continue}
    if(!passing)break;
    if(e.type==="skill"&&e.p===g.p&&e.res==="beat")F.beat++;
    else if(e.type==="turn"&&e.p===g.p&&e.ok)F.beat++;
    else if(e.type==="kick"){if(mine&&(e.k==="g"||e.k==="t"||e.k==="l"||e.k==="c")){if(!from){from=e;F.ast=e.p!==g.p?e.p:null;const rx=e.rx!=null?e.rx:e.tx,ry=e.ry!=null?e.ry:e.ty;if(rx!=null)F.run=Math.hypot(shot.x-rx,shot.y-ry)/40;F.ot=shot.t-(e.t+(e.dur||0))<.3?1:0}F.pas++}else if(!mine)passing=false}
    else if(e.type==="recov"||e.type==="restart"){if(!from&&mine&&e.x!=null)F.run=Math.hypot(shot.x-e.x,shot.y-e.y)/40;passing=false}}
  if(!shot)return null;
  /* rarity: how unlikely the shot was, how far out, and what he did to get there */
  F.sc=(1-Math.min(1,F.pg))*2+Math.max(0,F.d-9)/3+F.curl*.7+F.chip*1.3+F.head*.3+F.beat*.9+Math.max(0,F.run-10)/7+Math.max(0,F.pas-4)*.18+F.post*.4;return F}
/* pack one goal: frames from the buffer around it */
function glPack(M,buf,g){const F=glFacts(M,g);if(!F)return null;const a=g.t-GL_PRE,b=g.t+GL_POST;let last=-9;const fr=buf.filter(f=>{if(f.t<a||f.t>b||f.t-last<.095)return false;last=f.t;return true});if(fr.length<12)return null;
  let gf=fr[0];for(const f of fr)if(f.t<=g.t)gf=f;const idx=[];gf.ps.forEach((q,k)=>{if(!q[5])idx.push(k)});const T=M.teams,sp=M.ps.find(p=>p.id===g.p);if(!sp)return null;
  const c={v:1,gt:glR(g.t,100),mt:glR(cmMT(M,g.t),100),tm:g.tm,who:idx.indexOf(M.ps.indexOf(sp)),pid:sp.pid||null,name:sp.name,look:sp.look,F:{},sc:gf.sc.slice(),h:gf.h,
    tn:T.map(x=>x.name),tc:T.map(x=>x.color),tb:T.map(x=>x.band||null),p:idx.map(k=>{const p=M.ps[k];return{t:p.t,gk:p.gk?1:0,pos:p.pos,ab:p.ab||null,n:p.name,num:p.num,look:p.look,pid:p.pid||null}}),t:[],xy:[],b:[],ch:[],ph:[]};
  for(const k in F)c.F[k]=glR(F[k],100);c.sc[g.tm]=Math.max(c.sc[g.tm],0);{const af=buf.find(f=>f.t>g.t+.02);if(af)c.sc=af.sc.slice()}
  const prev=idx.map(()=>({}));fr.forEach((f,n)=>{c.t.push(glR(f.t-g.t,100));c.ph.push(f.ph==="goal"?1:0);const row=[];idx.forEach((k,j)=>{const q=f.ps[k];if(!q){row.push(0,0,0,0);return}row.push(Math.round(q[0]),Math.round(q[1]),Math.round(Math.atan2(q[GL_KEYS.length+1],q[GL_KEYS.length])*57.3),Math.round(q[10]||0));
      for(let m=4;m<GL_KEYS.length;m++){if(m===10)continue;const v=glR(q[m],100),s=JSON.stringify(v);if(prev[j][m]!==s){prev[j][m]=s;if(!(n===0&&v==null))c.ch.push([n,j,m,v])}}});c.xy.push(row);
    c.b.push([Math.round(f.b[0]),Math.round(f.b[1]),Math.round(f.b[2]),idx.indexOf(f.b[5])])});
  c.a1=F.ast!=null?(M.ps.find(p=>p.id===F.ast)||{}).name||null:null;return c}
/* back to replay frames */
function glFrames(c){const np=c.p.length,st=c.p.map(()=>GL_KEYS.map(()=>undefined)),by={};for(const x of c.ch)(by[x[0]]=by[x[0]]||[]).push(x);const out=[];
  c.t.forEach((t,n)=>{for(const x of by[n]||[])st[x[1]][x[2]]=x[3]===null?undefined:x[3];const row=c.xy[n],nx=c.xy[Math.min(n+1,c.t.length-1)],pv=c.xy[Math.max(0,n-1)],dt=Math.max(.05,c.t[Math.min(n+1,c.t.length-1)]-c.t[Math.max(0,n-1)]);
    const ps=[];for(let j=0;j<np;j++){const a=st[j].slice(),o=j*4;a[0]=row[o];a[1]=row[o+1];a[2]=(nx[o]-pv[o])/dt;a[3]=(nx[o+1]-pv[o+1])/dt;a[10]=row[o+3];a[5]=a[5]||0;const an=row[o+2]/57.3;a.push(Math.cos(an),Math.sin(an));ps.push(a)}
    const b=c.b[n],bn=c.b[Math.min(n+1,c.t.length-1)],bp=c.b[Math.max(0,n-1)];const sc=c.sc.slice();if(t<0)sc[c.tm]=Math.max(0,sc[c.tm]-1);
    out.push({t:c.gt+t,h:c.h,ph:c.ph[n]?"goal":"play",sc,n:np,ps,b:[b[0],b[1],b[2],(bn[0]-bp[0])/dt,(bn[1]-bp[1])/dt,b[3]]})});return out}
