/* v129: manager mode - the national team. A well-known manager may be asked to take his country's team on as well as his club (FA call, a weekday event).
   His club's team instructions go with him into national games (engine input only); results move his reputation; a bad tournament or a long losing run ends it. */
function ntmId(W){return W.me&&W.me.ntm&&cuNTId(W.me.ntm.nat)}
MZ_EV.push({id:"ntjob",ico:"🎽",k:"대표팀 감독 제안",w:x=>{const W=APP.W;return W&&W.mode==="manager"&&!W.me.ntm&&(W.me.rep||0)>=35&&!(W.me.ntNo>=W.season)&&typeof cuNTStr==="function"&&cuNTStr(W,W.me.nat)>0?2.5:0},
  s:(W,x)=>{const N=NM_NATS[W.me.nat];return{L:mgMe(),R:{name:`${N.n} 축구협회장`,sub:`${N.f} 협회`,look:scLook(W.me.nat+"fa"),col:"#1f2a44"},node:{who:"R",text:`${N.f} 대표팀을 맡아주십시오. 클럽 일과 같이 하셔도 됩니다.`,opts:[
    {tone:"수락",t:"맡겠습니다",go:()=>{W.me.ntm={nat:W.me.nat,s:W.season,w:0,d:0,l:0,run:0};sChron(W,`${N.f} 국가대표팀 감독 부임`,"🎽");sNews(W,`${N.f} 대표팀 새 감독: ${W.me.name}`,null);return{who:"R",text:"나라가 기대하고 있습니다.",chips:["🎽 대표팀 감독"],next:null}}},
    {tone:"거절",t:"지금은 클럽에 집중하겠습니다",go:()=>{W.me.ntNo=W.season;return{who:"R",text:"언제든 문은 열려 있습니다.",next:null}}}]}}}});
/* my instructions go into national games too */
{const _cfg=sTeamCfg;sTeamCfg=function(W,cid,L,meId){const o=_cfg.apply(this,arguments);try{if(W.mode==="manager"&&cid===ntmId(W)){const c=wMyClub(W);if(c&&c.tac)o.tac=Object.assign({},o.tac||{},c.tac);o.tac=Object.assign({},o.tac||{},{state:3})}}catch(e){}return o}}
/* results */
{const _ap=cuApplyNT;cuApplyNT=function(W,f,res){const r=_ap.apply(this,arguments);try{const id=ntmId(W);if(W.mode==="manager"&&id&&(f.h===id||f.a===id)&&f.g){const t=f.h===id?0:1,gf=f.g[t],ga=f.g[1-t],m=W.me.ntm,fr=f.comp==="FR";
    if(gf>ga){m.w++;m.run=0;W.me.rep=(W.me.rep||0)+(fr?.5:1.5)}else if(gf<ga){m.l++;m.run++;W.me.rep=Math.max(0,(W.me.rep||0)-(fr?.3:1))}else{m.d++;m.run=0}
    (W.cbCards=W.cbCards||[]).push({ico:NM_NATS[m.nat].f,k:"대표팀",text:`${gf}:${ga} · ${cuClub(W,t?f.h:f.a).name}`});
    if(m.run>=5)ntmEnd(W,`${m.run}연패`)}}catch(e){}return r}}
function ntmEnd(W,why){const m=W.me.ntm;if(!m)return;const N=NM_NATS[m.nat];sChron(W,`${N.f} 대표팀 감독 경질 · ${why} (${m.w}승 ${m.d}무 ${m.l}패)`,"🚪");sNews(W,`${N.f} 대표팀 ${W.me.name} 감독 경질 · ${why}`,null);W.me.rep=Math.max(0,(W.me.rep||0)-4);W.me.ntm=null;W.me.ntNo=W.season+1}
/* a tournament: winning it makes a name, going out in the groups as one of the stronger sides ends the job */
{const _ad=cuAdvance;cuAdvance=function(W){_ad.apply(this,arguments);try{const id=ntmId(W);if(W.mode!=="manager"||!id)return;for(const cup of Object.values(W.cups||{})){if(!cup.nt)continue;
    if(cup.winner===id&&!cup.ntmDone){cup.ntmDone=1;W.me.rep=(W.me.rep||0)+(cup.id==="WC"?25:12);sChron(W,`${cup.ico} ${cup.name} 우승 · 대표팀 감독`,cup.ico)}
    if(cup.gdone&&!cup.ntmChk&&cup.grp&&cup.grp.some(g=>g.includes(id))){cup.ntmChk=1;const seeds=cup.grp.map(g=>g[0]);if(!cup.alive.includes(id)&&seeds.includes(id))ntmEnd(W,`${cup.name} 조별리그 탈락`)}}}catch(e){}}}
/* home: a small strip for the national job */
{const _h=mgrHome;mgrHome=function(){const r=_h.apply(this,arguments);try{const W=APP.W,m=W&&W.me&&W.me.ntm;if(m&&W.mode==="manager"){const host=document.querySelector("#mfc .page");if(host&&!host.querySelector(".ntmstrip")){const d=document.createElement("div");d.className="panel ntmstrip";
    d.innerHTML=`<span style="font-size:28px">${NM_NATS[m.nat].f}</span><b>🎽</b><span class="num">${m.w}</span><small>승</small><span class="num">${m.d}</span><small>무</small><span class="num">${m.l}</span><small>패</small>`;host.insertBefore(d,host.children[1]||null)}}}catch(e){}return r}}
if(typeof document!=="undefined"){const st=document.createElement("style");st.textContent=`#mfc .ntmstrip{display:flex;align-items:center;gap:8px;padding:8px 14px}#mfc .ntmstrip .num{font:700 20px Oswald,sans-serif}#mfc .ntmstrip small{opacity:.7;margin-right:6px}`;document.head.appendChild(st)}
