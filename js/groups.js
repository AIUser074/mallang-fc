/* v129: national-team tournaments open with a group stage. World Cup: 4 groups of 4 → quarter-finals; continental cups: 2 groups of 4 → semi-finals.
   Three matchdays (T1-T3), then the knockout on the last slots (T4-T6). Group games are their own competition ("<id>-G") so the knockout code never sees them. */
const GR_N="ABCD";
function grSetup(W){if(!W.tour||!W.cal)return;const nL=W.fixtures.reduce((m,f)=>Math.max(m,f.rd||0),0);if(!W.cal.some(s=>s.t==="T"&&s.n===5))for(const n of [5,6])W.cal.push({t:"T",n,rd:nL});
  for(const cup of Object.values(W.cups||{})){if(!cup.nt||cup.slot!=="T"||cup.grp)continue;const all=cup.alive.slice().sort((a,b)=>cuStr(W,b)-cuStr(W,a)),G=Math.max(1,Math.floor(all.length/4));
    cup.grp=Array.from({length:G},()=>[]);all.forEach((id,i)=>{const pot=Math.floor(i/G),k=pot%2?G-1-i%G:i%G;/* seeded pots, snake */(cup.grp[k]||cup.grp[G-1]).push(id)});
    cup.alive=[];cup.first=99;cup.last=6;cup.gdone=0}}
function grTable(W,cup,g){const ids=cup.grp[g],T={};for(const id of ids)T[id]={id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};
  for(const f of (W.ntfx||[])){if(f.comp!==cup.id+"-G"||f.grp!==g||!f.g||f.void&&!f.g)continue;const h=T[f.h],a=T[f.a];if(!h||!a)continue;const [x,y]=f.g;h.p++;a.p++;h.gf+=x;h.ga+=y;a.gf+=y;a.ga+=x;if(x>y){h.w++;a.l++;h.pts+=3}else if(x<y){a.w++;h.l++;a.pts+=3}else{h.d++;a.d++;h.pts++;a.pts++}}
  return Object.values(T).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||cuStr(W,b.id)-cuStr(W,a.id))}
/* matchday n of a group of four: 1v2 3v4 / 1v3 2v4 / 1v4 2v3 */
const GR_RR=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]];
{const _ss=cuSlotStart;cuSlotStart=function(W){const s=cuSlot(W);if(s&&s.t==="T"&&s.n<=3)for(const cup of Object.values(W.cups||{})){if(!cup.grp||cup.gdrawn===W.week)continue;cup.gdrawn=W.week;
    cup.grp.forEach((ids,g)=>{for(const [i,j] of GR_RR[s.n-1]){if(ids[i]==null||ids[j]==null)continue;W.ntfx.push({wk:W.week,h:(s.n+g)%2?ids[j]:ids[i],a:(s.n+g)%2?ids[i]:ids[j],comp:cup.id+"-G",g:null,nt:1,grp:g,md:s.n})}})}
  return _ss.apply(this,arguments)}}
{const _ad=cuAdvance;cuAdvance=function(W){_ad.apply(this,arguments);const s=cuSlot(W);if(!s||s.t!=="T"||s.n!==3)return;
  for(const cup of Object.values(W.cups||{})){if(!cup.grp||cup.gdone)continue;cup.gdone=1;const tabs=cup.grp.map((_,g)=>grTable(W,cup,g));cup.gtab=tabs.map(t=>t.map(x=>({id:x.id,pts:x.pts,gd:x.gf-x.ga,gf:x.gf})));
    /* winners first, then runners-up - the knockout draw keeps group mates apart where it can */
    const q=tabs.map(t=>t[0].id).concat(tabs.map(t=>t[1].id));cup.alive=q;const R=Math.ceil(Math.log2(q.length));cup.R=R;cup.first=cup.last-R+1;cup.byes=0;
    const my=W.me&&W.players[W.me.pid],mine=my&&cuNTId(my.nat);if(mine&&cup.grp.some(g=>g.includes(mine))){const out=!q.includes(mine);sNews(W,`${cup.ico} ${cup.name} 조별리그 ${out?"탈락":"통과"} · ${NM_NATS[my.nat].n}`,null);if(W.mode!=="manager"&&my.nt&&my.nt.calls)sChron(W,`${cup.ico} ${cup.name} 조별리그 ${out?"탈락":"통과"}`,out?"💧":"✅")}}}}
{const _cs=cuSeason;cuSeason=function(W){const r=_cs.apply(this,arguments);try{grSetup(W)}catch(e){console.error(e)}return r}}
{const _lb=cuLabel;cuLabel=function(W,f){if(f&&f.comp&&/-G$/.test(f.comp)){const cup=W.cups&&W.cups[f.comp.slice(0,-2)];if(cup)return`${cup.ico} ${cup.name} ${GR_N[f.grp]||""}조 ${f.md}차전`}return _lb.apply(this,arguments)}}
/* the cups panel: during the group stage, my nation's group table */
{const _ph=cuPanelHTML;cuPanelHTML=function(W){let h=_ph.apply(this,arguments);try{const me=W.players[W.me&&W.me.pid],my=wMyClub(W);const nat=me?me.nat:W.me&&W.me.nat;const mid=nat&&cuNTId(nat);
  const extra=Object.values(W.cups||{}).filter(c=>c.grp&&(c.id==="WC"||c.reg===cuReg(nat))).map(cup=>{const g=cup.grp.findIndex(x=>x.includes(mid)),gi=g<0?0:g;const t=grTable(W,cup,gi);
    return`<div class="cupb"><div class="ch"><b>${cup.ico} ${esc(cup.name)} ${GR_N[gi]}조</b></div><div class="grt">${t.map((x,i)=>{const c=cuClub(W,x.id);return`<div class="${x.id===mid?"my":""}${i<2?" q":""}"><span>${i+1}</span><span>${appFlag(cuNTNat(x.id))} ${esc(c?c.short||c.name:"")}</span><span class="num">${x.p}</span><span class="num">${x.gf-x.ga>0?"+":""}${x.gf-x.ga}</span><b class="num">${x.pts}</b></div>`}).join("")}</div></div>`}).join("");
  if(extra){if(!h)h=`<div class="panel cupp"><h2>🏆</h2></div>`;h=h.replace(/<\/div>$/,extra+"</div>")}}catch(e){}return h}}
if(typeof document!=="undefined"){const st=document.createElement("style");st.textContent=`#mfc .grt{display:grid;gap:2px;font-size:13px}#mfc .grt>div{display:grid;grid-template-columns:18px 1fr 26px 30px 26px;gap:6px;align-items:center;padding:2px 4px;border-radius:6px}#mfc .grt>div.q span:first-child{color:#5fe08a}#mfc .grt>div.my{background:#ffd23f14}#mfc .grt>div>span:nth-child(2){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`;document.head.appendChild(st)}
