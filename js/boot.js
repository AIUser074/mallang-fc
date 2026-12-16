"use strict";
// ---------- 말랑 FC: boot + frame loop (the career on its own, no lobby room, no network) ----------
if(navigator.maxTouchPoints>0||matchMedia("(pointer:coarse)").matches)document.documentElement.classList.add("touch");
{const T=document.getElementById("title");if(T)T.hidden=true}
document.documentElement.classList.add("fb-only");
// "close" in the career means back to its own hub (there is no lobby to go back to)
window.carClose=function(){CAR.match=false;carOpen()};
let fbLast=performance.now();
function fbFrame(now){requestAnimationFrame(fbFrame);let dt=Math.min(.033,(now-fbLast)/1000);fbLast=now;try{update(dt,now)}catch(e){console.warn(e)}try{render(now/1000,now)}catch(e){console.warn(e)}}
cv.tabIndex=0;requestAnimationFrame(fbFrame);
(typeof wBoot==="function"?wBoot():Promise.resolve()).then(()=>carOpen());
