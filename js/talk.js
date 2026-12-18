/* ---- 선수 모드 대화 장면: 경기 뒤 인터뷰, 경기 전 질문, 이적 제안과 연봉 협상 ---- */
function tkMe(){const W=APP.W,p=W.players[W.me.pid],c=wMyClub(W);return{name:p.name,sub:c?esc(c.short):"",look:p.look,col:c?c.color:"#ffd23f",num:p.num}}
function tkReporter(who){return{name:who||"기자",sub:"🎤",look:scLook("rep"+(who||"")),col:"#5a5f6e"}}
/* post-match: the reporter's question, my answer, the headline */
function tkIV(){const A=APP.after;if(!A||!A.iv||A.ivDone)return;scShow({bg:"mixed",L:tkReporter(A.iv.who),R:tkMe(),
  node:{who:"L",text:A.iv.q,opts:A.iv.opts.map((o,j)=>({tone:o.tone,t:o.text,go:()=>{appAnswer(j);const d=APP.after.ivDone;return{who:"L",html:`<b>${esc(d.hl)}</b><br><span style="font-size:15px">${esc(d.body)}</span>`,chips:d.fx.map(esc),next:null}}}))}})}
/* a card with a question: same scene; a transfer offer goes on to the money talk */
function tkCard(i){const W=APP.W,cd=W.cards[i];if(!cd||cd.type!=="iv")return;const me=W.players[W.me.pid];
  if(cd.opts[0]&&cd.opts[0].k==="tr_yes"){const o=cd.opts[0],b=W.clubs[o.cid];return scShow({bg:"office",L:{name:"에이전트",sub:"내 편",look:scLook("agent"+me.id),col:"#3a3a48"},R:tkMe(),onClose:()=>appHome(),
    node:{who:"L",html:`${appBadge(b,22)} <b>${esc(b.name)}</b>에서 제안이 왔어.<br><span style="font-size:15px">${esc(cd.q)}</span>`,opts:[{tone:"관심",t:"만나서 얘기해 보자",go:()=>tkNego(i,b,o)},{tone:"거절",t:"지금 팀에 남을래",go:()=>{appCardAnswer(i,1);return{who:"L",text:"알겠어. 다음 기회를 보자.",next:null}}}]}})}
  scShow({bg:cd.where&&cd.where.includes("인터뷰")?"mixed":"office",L:tkReporter(cd.who),R:tkMe(),onClose:()=>appHome(),
    node:{who:"L",text:cd.q,opts:cd.opts.map((o,j)=>({tone:o.tone,t:o.text,go:()=>{appCardAnswer(i,j);const r=W.cards[i];return{who:"L",text:r&&r.text||"…",next:null}}}))}})}
/* the money: their director, me, and how hard I push. Pushing more risks them walking away; they walk less the more they want me */
function tkNego(i,b,o){const W=APP.W,me=W.players[W.me.pid],base=cbSal(me,b,W),per=(W.pendWant&&W.pendWant[b.id])||sPerceived(W,b,me),want=clamp((per-(sNeed(W,b)||{cur:per-3}).cur)/8,.1,1);
  const dir={name:`${b.short} 단장`,sub:esc(b.name),look:scLook(b.id+"dir"),col:b.color};const ask=(k,starter)=>{const risk=(k-1)*1.6+(starter?.25:0)-want*.6;
    if(pfHash(me.id+b.id+k+(starter?"s":""))>clamp(risk,0,.95)){appCardAnswer(i,0);const p=W.players[W.me.pid];p.contract.wage=Math.round(base*k/10)*10;if(starter)p.promise={role:"starter",s:W.season};wSave(W);return{who:"R",text:"좋습니다. 환영해요!",chips:[`💵 ${sMoney(p.contract.wage)}`,starter?"🎽 주전 약속":"✍️ 계약"],next:null}}
    W.cards[i]={type:"info",k:"이적 제안",text:"협상 결렬 · 제안 철회"};wSave(W);return{who:"R",text:"그 조건은 어렵겠네요. 없던 일로 하죠.",chips:["❌ 결렬"],next:null}};
  scShow({bg:"office",L:tkMe(),R:dir,onClose:()=>appHome(),node:{who:"R",html:`연봉 <b>${sMoney(base)}</b>을 생각하고 있어요.`,chips:[`💰 이적료 ${sMoney(o.fee)}`,`🔍 ${Math.round(per)}`],
    opts:[[1,"그대로"],[1.2,"조금 더"],[1.45,"크게"]].flatMap(([k,n])=>[false,true].map(s=>({tone:`${n}${s?" · 주전 요구":""}`,t:`💵 ${sMoney(Math.round(base*k/10)*10)}${s?" + 🎽":""}`,go:()=>ask(k,s)})))}});return SCN.cur.node}
/* hooks into the player-mode screens */
{const _iv=appIVHTML;appIVHTML=function(){const A=APP.after;if(A&&A.iv&&!A.ivDone)return`<div class="card"><div class="k">🎤 ${esc(A.iv.who)}</div><p style="margin:6px 0 10px">“${esc(A.iv.q)}”</p><button class="btn main" data-talk="iv">🎤 인터뷰</button></div><button class="btn" data-a="skip-iv">건너뛰기</button>`;return _iv()}}
{const _c=appCardHTML;appCardHTML=function(cd,i){if(cd.type==="iv")return`<div class="card"><div class="k">${esc(cd.who)} · ${esc(cd.where)}</div><p style="margin:6px 0 10px">“${esc(cd.q)}”</p><button class="btn main" data-talk="card" data-i="${i}">💬 대화</button></div>`;return _c(cd,i)}}
document.addEventListener("click",e=>{const b=e.target.closest("#mfc [data-talk]");if(!b)return;e.preventDefault();e.stopPropagation();if(b.dataset.talk==="iv")tkIV();else tkCard(+b.dataset.i)},true);
