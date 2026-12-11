"use strict";
// ---------- 말랑 FC: no lobby world underneath — outside a match there is nothing to update, and the canvas is just pitch-green ----------
update=function(){};
render=function(){ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle="#2f7a3a";ctx.fillRect(0,0,cv.width,cv.height)};
