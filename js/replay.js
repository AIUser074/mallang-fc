/* ---- 다시보기 · 하이라이트 ----
   The match is recorded as it is played (20 frames a second: every player's position, pose and the ball), and played back by putting
   that state onto the live objects and drawing them with the ordinary renderer. Nothing in the engine is stepped while it plays. */
const RP_KEYS=["x","y","vx","vy","s","red","kst","jmp","jmpH","mv","dist","dz","dt0","dT","kdv","bt","offs","tkAnim","tkDir","pkAnim","pkDir","dt"];
const RP={buf:null,M:null,last:-9,play:null};
function rpReset(M){RP.M=M;RP.buf=[];RP.last=-9}
function rpRec(){const M=CM;if(!M||!M.ball)return;if(RP.M!==M)rpReset(M);if(M.clock-RP.last<.05)return;RP.last=M.clock;
  const B=M.ball,ps=M.ps.map(p=>{const a=RP_KEYS.map(k=>p[k]);a.push(p.dir.x,p.dir.y);return a});
  RP.buf.push({t:M.clock,h:M.half,ph:M.phase,sc:M.score.slice(),n:M.ps.length,ps,b:[B.x,B.y,B.z||0,B.vx,B.vy,B.own?M.ps.indexOf(B.own):-1]})}

/* put the recorded moment t on the live objects (positions blended between the two frames around it) */
function rpApply(M,t){const F=RP.buf;if(!F||!F.length)return;let i=0,j=F.length-1;while(j-i>1){const m=(i+j)>>1;if(F[m].t<=t)i=m;else j=m}
  const a=F[i],b=F[Math.min(j,F.length-1)],u=b.t>a.t?clamp((t-a.t)/(b.t-a.t),0,1):0;
  M.ps.forEach((p,k)=>{const A=a.ps[k],Bq=b.ps[k];if(!A){p.red=2;return}RP_KEYS.forEach((key,n)=>{p[key]=A[n]});if(Bq&&!A[5]&&!Bq[5]&&Math.abs(Bq[0]-A[0])+Math.abs(Bq[1]-A[1])<90/* not across a cut */){p.x=A[0]+(Bq[0]-A[0])*u;p.y=A[1]+(Bq[1]-A[1])*u}const L=RP_KEYS.length;p.dir={x:A[L],y:A[L+1]}});
  const B=M.ball;B.x=a.b[0]+(b.b[0]-a.b[0])*u;B.y=a.b[1]+(b.b[1]-a.b[1])*u;B.z=a.b[2]+(b.b[2]-a.b[2])*u;B.vx=a.b[3];B.vy=a.b[4];B.own=a.b[5]>=0?M.ps[a.b[5]]:null;
  M.clock=t;M.half=a.h||M.half;M.phase=a.ph==="goal"?"goal":"play";M.score=a.sc.slice()}

/* keep the live match exactly as it was, to put back when the replay ends */
function rpSave(M){const B=M.ball;return{ps:M.ps.map(p=>{const o={};for(const k of RP_KEYS)o[k]=p[k];o.dir={x:p.dir.x,y:p.dir.y};return o}),b:{x:B.x,y:B.y,z:B.z,vx:B.vx,vy:B.vy,own:B.own},
  M:{clock:M.clock,half:M.half,phase:M.phase,score:M.score.slice(),me:M.me,watch:M.watch,cam:M.cam,zoom:M.zoom,msg:M.msg,trail:M.trail,subQ:M.subQ}}}
function rpRestore(M,S){M.ps.forEach((p,k)=>{const o=S.ps[k];if(o)Object.assign(p,o)});Object.assign(M.ball,S.b);Object.assign(M,S.M)}

/* clips: goals first, then the big moments that nearly were (post, a save from a good chance) */
function rpClips(M){const out=[];if(!M||!M.log)return out;const name=id=>{const p=M.ps.find(q=>q.id===id);return p?p.name:""};
  const sh={};for(const e of M.log)if(e.type==="kick"&&e.k==="s")sh[e.t]=e;
  for(const e of M.log){if(e.type==="goal")out.push({t:e.t,k:"goal",tm:e.tm,who:name(e.p)});
    else if(e.type==="post")out.push({t:e.t,k:"post",tm:e.tm,who:name(e.p)});
    else if(e.type==="kick"&&e.k==="s"&&(e.res==="save"||e.res==="catch")&&(e.xg||0)>=.3)out.push({t:e.t+.6,k:"save",tm:e.tm,who:name(e.p)})}
  out.sort((a,b)=>a.t-b.t);const keep=[];for(const c of out){if(keep.length&&c.t-keep[keep.length-1].t<4){if(c.k==="goal")keep[keep.length-1]=c;continue}keep.push(c)}return keep}
function rpMin(t){return Math.min(90,Math.round((CM?cmMT(CM,t):t)/CFD.DUR*90))}

/* start a playback: a list of [from,to] windows, at a speed; when it ends the live state comes back and done() runs */
function rpStart(M,clips,spd,done,opt){opt=opt||{};if(!RP.buf||RP.M!==M||!clips.length){done&&done();return}
  if(typeof fx!=="undefined")fx.length=0;RP.play={M,clips,i:0,t:clips[0].a,spd,done,save:opt.keep?rpSave(M):null,label:opt.label};M.me=null;M.watch=null;M.msg=null;M.trail=null;M.subQ=[];M.cam=null;M.zoom=1;rpApply(M,clips[0].a)}
function rpStop(){const P=RP.play;if(!P)return;RP.play=null;if(P.save)rpRestore(P.M,P.save);P.done&&P.done()}
function rpNext(){const P=RP.play;if(!P)return;P.i++;if(P.i>=P.clips.length)return rpStop();P.t=P.clips[P.i].a;P.M.cam=null;rpApply(P.M,P.t)}
function rpTick(dt){const P=RP.play;if(!P)return;const c=P.clips[P.i];P.t+=dt*P.spd*(c.slow&&P.t>c.slow-1.2&&P.t<c.slow+.3?.5:1);if(P.t>=c.b){rpNext();return}rpApply(P.M,P.t)}

/* the badge on top while it plays */
function rpOverlay(){const P=RP.play;if(!P)return;const c=P.clips[P.i],cw=ctx.canvas&&ctx.canvas.clientWidth||W,k=clamp(W/cw*.8,1,1.8);ctx.save();ctx.translate(16,16);ctx.scale(k,k);
  ctx.fillStyle="rgba(14,12,26,.86)";roundRect(ctx,0,0,250,44,10);ctx.fill();ctx.fillStyle="#ff4d5e";ctx.beginPath();ctx.arc(20,22,7,0,7);ctx.fill();ctx.textAlign="left";
  outlined(ctx,"REPLAY",34,28,"#fff",16,FONT_D,3);if(c.lab)outlined(ctx,c.lab,108,28,"#ffd23f",14,FONT_B,3);
  if(P.clips.length>1){for(let n=0;n<P.clips.length;n++){ctx.fillStyle=n<P.i?"#ffd23f":n===P.i?"#fff":"#ffffff44";ctx.beginPath();ctx.arc(12+n*12,58,4,0,7);ctx.fill()}}ctx.restore();
  ctx.save();ctx.textAlign="right";const k2=clamp(W/cw*.8,1,1.8);outlined(ctx,"▶▶",W-24*k2,H-24*k2,"#ffffffcc",22*k2,FONT_D,4);ctx.restore();ctx.textAlign="center"}

/* hooks: record every frame, play instead of stepping, the goal's instant replay */
{const _u=update;update=function(dt,now){if(CAR.match&&CM&&RP.play&&RP.play.M===CM){if(!CAR.paused)rpTick(dt);return}
  if(CAR.match&&CM&&!CAR.paused&&!CAR.watching&&CM.phase==="goal"&&CM.clock-CM.goalT>2.2&&CM.rpG!==CM.goalT&&!(CM.meOff&&CAR.ff)&&RP.M===CM){const g=CM.goalT;CM.rpG=g;const sc=CM.goalBy;
    rpStart(CM,[{a:Math.max(0,g-5.5),b:g+.3,slow:g,lab:`⚽ ${sc?sc.name:"자책골"}`}],1,null,{keep:true});return}
  _u(dt,now);if(CAR.match&&CM&&!RP.play)rpRec()}}
{const _r=render;render=function(t,now){_r(t,now);if(CAR.match&&RP.play)rpOverlay()}}
/* any key or tap skips the clip (Esc ends the whole reel) */
{const _k=cmKey;cmKey=function(code,down){if(RP.play){if(down){if(code==="Escape")RP.play.clips.length=RP.play.i+1;rpNext()}return true}return _k(code,down)}}
addEventListener("keydown",e=>{if(RP.play&&!CAR.match)return;if(RP.play&&e.code==="Escape"){e.preventDefault();e.stopImmediatePropagation();RP.play.clips.length=RP.play.i+1;rpNext()}},true);
addEventListener("pointerdown",e=>{if(RP.play&&CAR.match&&e.target&&e.target.tagName==="CANVAS"){e.preventDefault();rpNext()}},true);
