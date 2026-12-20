"use strict";
// ---------- 말랑 FC: the few lobby UI helpers the shared drawing/sound code expects (the lobby UI itself is not here) ----------
const $=id=>document.getElementById(id);
function el(tag,props,...kids){const e=document.createElement(tag);if(props)for(const k in props){if(k==="class")e.className=props[k];else if(k==="text")e.textContent=props[k];else if(k.startsWith("on"))e.addEventListener(k.slice(2),props[k]);else if(props[k]!==false&&props[k]!=null)e.setAttribute(k,props[k]===true?"":props[k])}for(const c of kids)if(c!=null)e.append(c);return e}
function uiDirty(){}
function tutEvent(){}
function toast(){}
function charEditor(){return document.createElement("div")}
function hostAddBot(){}
function renderSettings(){}
/* Esc outside a match: step back out of the profile screen (the lobby's own Esc handler is not here) */
function uiEscape(){const E=typeof document!=="undefined"&&document.getElementById("pf");if(E&&!E.hidden&&typeof pfBack==="function"){pfBack();return true}return false}
