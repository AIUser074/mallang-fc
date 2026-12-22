/* v128: AI managers read the match. Engine inputs only (team instructions); nothing touches results.
   - in the match: the engine's own "경기 운영" (state) — lock a lead late, chase when behind — set from the manager's temperament
   - before the match: a clearly stronger opponent (club level +5) → plan B for the underdog (AI_PLANB, measured in the lever runs) */
let AI_FIX=null;
const AI_PLANB={press:0,line:0,cpress:0,trans:2,tempo:2,pas:2,thru:2,rest:2};/* 65 vs 70, 120 games: 0.63 → 0.78 pts */
function aiTemper(c){const h=pfHash((c.mgr&&c.mgr.name||c.name)+"temper");return h<.15?null:h<.3?1:h<.45?2:3}
{const _ctx=sCtx;sCtx=function(W,f){AI_FIX=f||null;return _ctx.apply(this,arguments)}}
{const _cfg=sTeamCfg;sTeamCfg=function(W,cid,L,meId){const o=_cfg.apply(this,arguments),c=W.clubs[cid];
  try{if(!c||c.nt||(c.mgr&&c.mgr.me)||(typeof ntmId==="function"&&W.mode==="manager"&&cid===ntmId(W)))return o;const add={};const st=aiTemper(c);if(st!=null)add.state=st;
    const f=AI_FIX,opp=f&&(f.h===cid?W.clubs[f.a]:f.h===cid||f.a===cid?W.clubs[f.h]:null);
    if(opp&&opp.lv>=c.lv+5&&AI_PLANB)Object.assign(add,AI_PLANB),o.planB=1;
    if(Object.keys(add).length)o.tac=Object.assign({},o.tac||{},add)}catch(e){}
  return o}}
