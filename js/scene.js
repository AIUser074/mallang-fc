/* ---- 대화 장면: 두 사람이 마주 보고, 가운데 말풍선, 아래 선택지 ----
   scShow({bg, L:{name,sub,look,col}, R:{...}, node}) — a node is {who:"L"|"R", text, opts:[{t,tone,go}]} or {who,text,next}.
   go()/next return the next node, or null to close (then onClose). Used for interviews, negotiations, meetings. */
const SCN={cur:null};
function scLook(seed){const r=wRng((typeof seed==="string"?[...seed].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7):seed)>>>0||1);return avGen(r)}
function scShow(o){SCN.cur=o;let E=document.getElementById("scene");if(!E){E=document.createElement("div");E.id="scene";document.body.appendChild(E)}E.className="bg-"+(o.bg||"office");E.hidden=false;scNode(o.node)}
function scClose(){const E=document.getElementById("scene");if(E){E.hidden=true;E.innerHTML=""}const o=SCN.cur;SCN.cur=null;if(o&&o.onClose)o.onClose()}
function scNode(n){const o=SCN.cur;if(!n){return scClose()}o.n=n;const E=document.getElementById("scene"),who=n.who||"L";
  const side=(k)=>{const P=o[k];return`<div class="sc-ch ${k} ${who===k?"talk":"idle"}"><canvas width="170" height="170" data-sc="${k}"></canvas><div class="sc-nm"><b>${esc(P.name)}</b>${P.sub?`<small>${P.sub}</small>`:""}</div></div>`};
  E.innerHTML=`<div class="sc-stage">${side("L")}<div class="sc-mid"><div class="sc-bub ${who}">${n.html||esc(n.text||"")}</div>${n.chips?`<div class="sc-chips">${n.chips.map(c=>`<span>${c}</span>`).join("")}</div>`:""}</div>${side("R")}</div>
   <div class="sc-opts">${n.opts?n.opts.map((p,i)=>`<button class="sc-opt" data-sco="${i}" ${p.dis?"disabled":""}>${p.tone?`<span class="t">${esc(p.tone)}</span>`:""}<span class="q">${p.html||esc(p.t)}</span></button>`).join(""):`<button class="sc-opt next" data-sco="-1"><span class="q">▶</span></button>`}</div>`;
  for(const cv of E.querySelectorAll("canvas[data-sc]")){const P=o[cv.dataset.sc],g=cv.getContext("2d"),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=170*dpr;cv.height=170*dpr;cv.style.width="170px";cv.style.height="170px";g.setTransform(dpr,0,0,dpr,0,0);
    g.save();avPortrait(g,85,92,160,P.look||scLook(P.name),avKit(P.col||"#8a93a6",false),P.num);g.restore()}
  E.onclick=e=>{const b=e.target.closest("[data-sco]");if(!b)return;const i=+b.dataset.sco;if(i<0)return scNode(typeof n.next==="function"?n.next():n.next||null);const p=n.opts[i];if(p.dis)return;scNode(p.go?p.go():null)}}
(function(){const st=document.createElement("style");st.textContent=`
#scene{position:fixed;inset:0;z-index:80;display:flex;flex-direction:column;justify-content:center;gap:18px;padding:16px;font-family:"IBM Plex Sans KR",sans-serif;color:#f4eefc}
#scene[hidden]{display:none}
#scene.bg-office{background:linear-gradient(#0000 72%,#6b4a30 72%,#5a3d27 74%,#4a3220),repeating-linear-gradient(90deg,#2a2238 0 160px,#2f2740 160px 170px)}
#scene.bg-mixed{background:repeating-linear-gradient(90deg,#1d2b52 0 120px,#22336a 120px 240px),#1d2b52}
#scene.bg-press{background:radial-gradient(circle at 50% 10%,#3a4a7a,#141a2a 70%)}
#scene.bg-pitch{background:repeating-linear-gradient(90deg,#2f7a3a 0 80px,#2b7136 80px 160px)}
#scene .sc-stage{display:grid;grid-template-columns:auto 1fr auto;align-items:end;gap:12px;max-width:980px;width:100%;margin:0 auto}
#scene .sc-ch{display:flex;flex-direction:column;align-items:center;gap:6px;transition:transform .25s,opacity .25s}
#scene .sc-ch.idle{opacity:.6;transform:scale(.92)}#scene .sc-ch.talk canvas{animation:scbob .5s ease-in-out infinite alternate}
@keyframes scbob{from{transform:translateY(0)}to{transform:translateY(-6px)}}
#scene .sc-nm{display:flex;flex-direction:column;align-items:center;background:#0009;border-radius:10px;padding:4px 12px}#scene .sc-nm small{font-size:12px;color:#c9c2d8}
#scene .sc-mid{display:flex;flex-direction:column;align-items:center;gap:8px;align-self:center}
#scene .sc-bub{position:relative;background:#fff;color:#1b1b22;border-radius:18px;padding:16px 20px;font-size:18px;line-height:1.5;max-width:520px;box-shadow:0 6px 0 #0004;min-height:56px}
#scene .sc-bub.L::after,#scene .sc-bub.R::after{content:"";position:absolute;bottom:18px;border:12px solid transparent}
#scene .sc-bub.L::after{left:-22px;border-right-color:#fff}#scene .sc-bub.R::after{right:-22px;border-left-color:#fff}
#scene .sc-chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}#scene .sc-chips span{background:#0008;border-radius:999px;padding:4px 10px;font-size:13px}
#scene .sc-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;max-width:980px;width:100%;margin:0 auto}
#scene .sc-opt{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:12px 14px;border-radius:12px;border:2px solid #ffffff33;background:#141a2ae6;color:#fff;font:inherit;font-size:15px;cursor:pointer}
#scene .sc-opt:hover{border-color:#ffd23f}#scene .sc-opt .t{font-size:12px;color:#ffd23f}#scene .sc-opt:disabled{opacity:.4;cursor:default}#scene .sc-opt.next{align-items:center}
@media (max-width:640px){#scene .sc-stage{grid-template-columns:1fr 1fr;grid-template-areas:"l r" "m m"}#scene .sc-ch.L{grid-area:l}#scene .sc-ch.R{grid-area:r}#scene .sc-mid{grid-area:m}
 #scene canvas{width:110px!important;height:110px!important}#scene .sc-bub{font-size:16px}#scene .sc-bub::after{display:none}}`;document.head.appendChild(st)})();
