/* v129: the pause screen in a player-mode match shows the match so far: possession, shots, on target, xG, passing, tackles as two-colour bars, and my rating. Numbers and icons only */
{const _sp=carSetPause;carSetPause=function(on){_sp(on);const box=carPause.querySelector(".box");let el=box&&box.querySelector(".pst");if(!on||!CM||!CM.teams||CM.teams[0].manual){if(el)el.remove();return}
  if(!el){el=document.createElement("div");el.className="pst";box.insertBefore(el,box.querySelector("button"))}
  const M=CM,{L,S}=mgLive(M),A=M.teams[0],B=M.teams[1],me=L.find(x=>x.me);
  const dk=c=>{const m=/^#?([0-9a-f]{6})$/i.exec(c||"");if(!m)return c;const v=parseInt(m[1],16),r=v>>16,g=v>>8&255,bl=v&255;return r*.3+g*.59+bl*.11>200?"#9a9a9a":c},ca=dk(A.color),cb=dk(B.color);
  const bar=(ico,a,b,fmt)=>{const t=a+b,pa=t?Math.round(a/t*100):50;return`<div class="pr"><b>${fmt(a)}</b><div class="pb"><span>${ico}</span><div${t?"":" class=\"z\""}><i style="width:${pa}%;background:${ca}"></i><i style="width:${100-pa}%;background:${cb}"></i></div></div><b>${fmt(b)}</b></div>`};
  const n=x=>Math.round(x),pc=x=>Math.round(x*100)+"%",f2=x=>x.toFixed(2);
  el.innerHTML=`<div class="psc"><span>${esc(A.short||A.name)}</span><b>${M.score[0]} : ${M.score[1]}</b><span>${esc(B.short||B.name)}</span></div>`
   +bar("⏱️",S[0].poss,S[1].poss,pc)+bar("🎯",S[0].sh,S[1].sh,n)+bar("🥅",S[0].on,S[1].on,n)+bar("📈",S[0].xg,S[1].xg,f2)
   +bar("🔁",S[0].pass?S[0].ok/S[0].pass:0,S[1].pass?S[1].ok/S[1].pass:0,pc)+bar("🦵",S[0].tk,S[1].tk,n)
   +(me?`<div class="pme">⭐ <b style="color:${me.r>=7?"#3fcf6e":me.r>=6?"#ffd23f":"#ff7b7b"}">${me.r.toFixed(1)}</b>${me.s.goal?` ⚽${me.s.goal}`:""}${me.s.ast?` 🅰️${me.s.ast}`:""}${me.s.shot?` 🎯${me.s.shot}`:""}${me.s.key?` 🔑${me.s.key}`:""}</div>`:"")}}
{const st=document.createElement("style");st.textContent=`#carPause .pst{min-width:min(340px,80vw);margin:0 0 12px;font:600 13px 'IBM Plex Sans KR',sans-serif;color:#222}
#carPause .psc{display:flex;justify-content:center;align-items:center;gap:12px;margin-bottom:8px}#carPause .psc b{font:700 26px Oswald,sans-serif}#carPause .psc span{max-width:110px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#carPause .pr{display:grid;grid-template-columns:44px 1fr 44px;gap:6px;align-items:center;margin:3px 0}#carPause .pr b{font:600 14px Oswald,sans-serif}
#carPause .pb{display:flex;align-items:center;gap:6px}#carPause .pb span{width:20px}#carPause .pb>div{flex:1;display:flex;height:9px;border-radius:5px;overflow:hidden;border:1px solid #0003}#carPause .pb i{display:block;height:100%}#carPause .pb .z{opacity:.25}
#carPause .pme{margin-top:8px;font-size:16px}#carPause .pme b{font:700 20px Oswald,sans-serif}`;document.head.appendChild(st)}
