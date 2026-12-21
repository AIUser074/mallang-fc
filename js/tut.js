/* v128: the first week, shown not told — one button at a time glows and a finger bobs over it; pressing it moves to the next.
   No text. Old careers (past their first season) skip it. */
const TUT={player:['[data-a=play]',['[data-a=next-week]','[data-talk=iv]'],'nav [data-tab=me]','nav [data-tab=home]'],
  manager:['nav [data-tab=tac]','nav [data-tab=home]','[data-m=play],[data-m=quick]',['[data-m=next]','[data-m=press]'],'nav [data-tab=market]']};
function tutSteps(W){return W.mode==="manager"?TUT.manager:TUT.player}
function tutOn(W){if(!W||!W.me)return false;if(W.me.tut==null)W.me.tut=(W.season>1||(W.me.chron||[]).length>4)?99:0;return W.me.tut<tutSteps(W).length&&!W.seasonOver}
/* a step is one button, or a list: the first is the goal, the rest are the way there (the interview before "next week") */
function tutEl(W,goalOnly){let sel=tutSteps(W)[W.me.tut];if(!sel)return null;const L=Array.isArray(sel)?sel:[sel];for(let i=0;i<(goalOnly?1:L.length);i++){const el=document.querySelector("#mfc "+L[i]);if(!el)continue;const r=el.getBoundingClientRect();if(r.width>0&&r.height>0)return el}return null}
{const st=document.createElement("style");st.textContent=`.tutp{animation:tutg 1.3s ease-in-out infinite;position:relative;z-index:2}
@keyframes tutg{0%,100%{box-shadow:0 0 0 0 rgba(255,210,63,.85)}60%{box-shadow:0 0 0 12px rgba(255,210,63,0)}}
#tutf{position:fixed;z-index:60;pointer-events:none;font-size:34px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5));animation:tutb .9s ease-in-out infinite;transition:left .25s,top .25s}
#tutf[hidden]{display:none}@keyframes tutb{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-10px)}}
@media(prefers-reduced-motion:reduce){.tutp,#tutf{animation:none}}`;document.head.appendChild(st)}
function tutTick(){const W=typeof APP!=="undefined"&&APP.W;let f=document.getElementById("tutf");if(!f){f=document.createElement("div");f.id="tutf";f.textContent="👆";f.hidden=true;document.body.appendChild(f)}
  for(const e of document.querySelectorAll(".tutp"))e.classList.remove("tutp");
  const sc=document.getElementById("scene");if(!W||!tutOn(W)||document.getElementById("mlwait")||(sc&&!sc.hidden)||document.getElementById("pf")&&!document.getElementById("pf").hidden||(typeof CAR!=="undefined"&&CAR.match&&CM&&CM.phase!=="end")){f.hidden=true;return}
  const el=tutEl(W);if(!el){f.hidden=true;return}el.classList.add("tutp");const r=el.getBoundingClientRect(),below=r.bottom+44<innerHeight;
  f.style.left=(r.left+r.width/2)+"px";f.style.top=(below?r.bottom+2:r.top-44)+"px";f.textContent=below?"👆":"👇";f.hidden=false}
setInterval(tutTick,350);
document.addEventListener("click",e=>{const W=typeof APP!=="undefined"&&APP.W;if(!W||!tutOn(W))return;const sel=tutSteps(W)[W.me.tut],goal=Array.isArray(sel)?sel[0]:sel;
  if(e.target.closest&&e.target.closest(goal)){W.me.tut++;try{wSave(W)}catch(x){}setTimeout(tutTick,50)}},true);
