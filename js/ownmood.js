/* v142 — the owner feels every result, weighed against what the gap between the clubs promised.
   Expected goal difference comes from the quick-sim goal model (club levels); the shock is the real
   difference minus that. A heavy, unexpected defeat costs far more than a narrow one (power 1.6),
   a patient owner shrugs off half of it, an upset win lifts him a little. Normal results are ~0,
   so the weekly table-based mood (club.js cbOwnerWeek) is not counted twice.
   A single result that drops him to the floor gets the manager sacked when the week turns over
   (never in the middle of the result screen). National teams are left out. */
const OM_K=.02,OM_P=1.6,OM_UP=.012,OM_DZ=1.5/* a 6-minute game swings about 1.5 goals either way on its own: only what goes past that is a shock */,OM_FLOOR=.08;
function omExpGD(W,c,o){const q=(typeof QS!=="undefined"&&QS)||{a:0,b:.07},d=(c.lv||60)-(o.lv||60);return Math.exp(q.a+q.b*d)-Math.exp(q.a-q.b*d)}
function omShock(W,f,res){if(typeof OM_ON!=="undefined"&&!OM_ON)return;if(!f||f.nt||!res||!res.g)return;
  for(const t of [0,1]){const c=W.clubs[t?f.a:f.h],o=W.clubs[t?f.h:f.a];if(!c||!o||!c.own||!c.mgr)continue;
    const gu=res.g[t],gt=res.g[1-t],s=(gu-gt)-omExpGD(W,c,o),pat=c.own.pat??.5;
    const x=Math.max(0,Math.abs(s)-OM_DZ),d=x<=0?0:s<0?-OM_K*Math.pow(x,OM_P)*(1-pat*.5):OM_UP*Math.pow(x,1.2);
    c.own.mood=clamp((c.own.mood??.55)+d,0,1);
    if(d<=-.1){c.own.shock={sc:`${gu}:${gt}`,s:W.season,wk:W.week,d:Math.round(d*100)/100};if(typeof sNews==="function")sNews(W,`😡 ${c.name} ${gu}:${gt} · 구단주`,c.id)}
    const fresh=(W.season-(c.mgr.since??W.season))*20+(W.week-(c.mgr.sw||1))<4;
    if(d<=-.1&&c.own.mood<OM_FLOOR&&!fresh)c.own.sackNext=`${gu}:${gt} 참패`}}
{const _ap=sApply;sApply=function(W,f,res){const r=_ap.apply(this,arguments);try{omShock(W,f,res)}catch(e){}return r}}
{const _we=sWeekEnd;sWeekEnd=function(W){const r=_we.apply(this,arguments);try{for(const c of Object.values(W.clubs))if(c.own&&c.own.sackNext){const why=c.own.sackNext;c.own.sackNext=null;if(c.mgr&&typeof cbSack==="function")cbSack(W,c,why)}}catch(e){}return r}}
