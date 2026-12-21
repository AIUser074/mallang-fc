"use strict";
/* ================= 경기 분위기: 관중 소리·더비·비 (v116) =================
   Only the rain reaches the engine, as physics (a wet pitch: the ball skids on). The crowd and the derby badge are what you see and hear. */
const ATM={next:null,node:null,gain:null,lastScore:"",swell:0};
function atmFor(W,f){if(!W||!f)return null;const h=W.clubs[f.h]||(typeof cuClub==="function"?cuClub(W,f.h):null),a=W.clubs[f.a]||(typeof cuClub==="function"?cuClub(W,f.a):null);
  const wet=pfHash(f.h+f.a+W.season+"|"+W.week)<.15,derby=!!(h&&a&&h.short&&a.short&&(h.short===a.short||(typeof sBigMatch==="function"&&!f.nt&&sBigMatch(W,f)))),
    fans=f.nt?1:clamp(((h&&h.fans)||.5)*(h&&h.lv?(h.lv-40)/35:.6),.15,1.2),cup=!!f.cup;return{wet,derby,crowd:clamp(fans*(derby||cup?1.25:1),.1,1.3),home:f.h}}
{const _cn=cmNew;cmNew=function(o){const A=ATM.next;ATM.next=null;if(A&&o&&o.wet==null)o.wet=A.wet;const r=_cn.apply(this,arguments);if(CM)CM.atm=A||null;ATM.lastScore="";return r}}
function atmArm(f){try{ATM.next=atmFor(APP.W,f)}catch(e){ATM.next=null}}
if(typeof appPlay==="function"){const _ap=appPlay;appPlay=function(){const W=APP.W;atmArm(sMyFixture(W)||(typeof cuMyNT==="function"?cuMyNT(W):null));return _ap.apply(this,arguments)}}
if(typeof cuPlayNT==="function"){const _np=cuPlayNT;cuPlayNT=function(){atmArm(cuMyNT(APP.W));return _np.apply(this,arguments)}}
if(typeof mgrPlay==="function"){const _mp=mgrPlay;mgrPlay=function(quick){if(!quick)atmArm(sMyFixture(APP.W));return _mp.apply(this,arguments)}}
/* the crowd: brown noise through a band-pass, level by how many come (fans, club size, a derby or a cup tie), a roar when the home side scores, a groan for the away goal */
function atmCrowd(on){if(typeof AC==="undefined"||!AC||typeof busS==="undefined")return;if(!ATM.node&&on){const n=AC.sampleRate*2,buf=AC.createBuffer(1,n,AC.sampleRate),d=buf.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.2}
    const src=AC.createBufferSource();src.buffer=buf;src.loop=true;const bp=AC.createBiquadFilter();bp.type="bandpass";bp.frequency.value=520;bp.Q.value=.6;const g=AC.createGain();g.gain.value=0;src.connect(bp);bp.connect(g);g.connect(busS);src.start();ATM.node=src;ATM.gain=g;ATM.bp=bp}
  if(!ATM.gain)return;const M=CM,A=M&&M.atm,live=on&&A&&!(typeof CAR!=="undefined"&&CAR.paused);const base=live?.05+.09*A.crowd:0,t=AC.currentTime;
  ATM.swell=Math.max(0,ATM.swell-.012);ATM.gain.gain.setTargetAtTime(base*(1+ATM.swell*3),t,.25);if(ATM.bp)ATM.bp.frequency.setTargetAtTime(480+ATM.swell*500,t,.3)}
function atmTick(){const M=CM,on=!!(M&&typeof CAR!=="undefined"&&CAR.match&&M.atm);if(on){const sc=M.score.join(":");if(ATM.lastScore&&sc!==ATM.lastScore){ATM.swell=1}ATM.lastScore=sc}atmCrowd(on)}
setInterval(atmTick,100);
/* rain on the glass and a darker, glossier pitch; the derby badge under the scoreboard */
{const _r=cmRender;cmRender=function(t){_r.apply(this,arguments);const M=CM,A=M&&M.atm;if(!A)return;ctx.save();ctx.setTransform(typeof RS!=="undefined"?RS:1,0,0,typeof RS!=="undefined"?RS:1,0,0);
  if(A.wet){ctx.fillStyle="rgba(20,30,50,.16)";ctx.fillRect(0,0,W,H);ctx.strokeStyle="rgba(210,228,255,.5)";ctx.lineWidth=2;ctx.beginPath();const ph=performance.now()/1000;for(let i=0;i<140;i++){const x=((i*137.5+ph*420*(1+(i%3)*.2))%(W+200))-100,y=((i*71.3+ph*900*(1+(i%5)*.1))%(H+60))-30;ctx.moveTo(x,y);ctx.lineTo(x-7,y+20)}ctx.stroke()}
  if(A.derby){ctx.textAlign="center";if(typeof outlined==="function")outlined(ctx,"🔥",W/2+232,44,"#ff7a3d",24,typeof FONT_D!=="undefined"?FONT_D:"sans-serif",4)}
  ctx.restore()}}
/* the home board: a cloud for the forecast, a flame for a derby */
function atmChips(W,f){const A=atmFor(W,f);if(!A)return"";return(A.wet?`<span class="pill" data-tip="비">🌧️</span>`:"")+(A.derby?`<span class="pill" data-tip="더비">🔥</span>`:"")}
if(typeof appHome==="function"){const _ah=appHome;appHome=function(){_ah.apply(this,arguments);try{const W=APP.W;if(!W||W.mode==="manager"||APP.tab!=="home"||W.seasonOver)return;const f=sMyFixture(W)||(typeof cuMyNT==="function"?cuMyNT(W):null);const c=appRoot.querySelector(".board .comp span:last-child");if(c&&f)c.insertAdjacentHTML("afterbegin",atmChips(W,f)+" ")}catch(e){}}}
if(typeof mgrHome==="function"){const _mh=mgrHome;mgrHome=function(){_mh.apply(this,arguments);try{const W=APP.W;if(!W||W.seasonOver||APP.tab!=="home")return;const f=sMyFixture(W);const c=appRoot.querySelector(".board .comp span:last-child");if(c&&f)c.insertAdjacentHTML("afterbegin",atmChips(W,f)+" ")}catch(e){}}}
