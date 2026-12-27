/* 선수·공이 실제로 얼마나 미끄러지나: 급방향전환 때 옛 방향으로 밀린 거리, 땅볼 감속 */
function perMatch(i){const mk=(c)=>({name:c,color:c,phil:"pulse",tac:Object.assign({},CTAC_DEF),shape:CSHAPES["2-2-2"],lv:75,flat:75});cmNew({seed:812000+i*41,rec:true,me:null,teams:[mk("#fff"),mk("#000")]});
 const o={side:0,mvt:0,turn:[],stop:[],kick:[],gsp:[]},st={};let cur=null;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,B=M.ball;if(M.phase!=="play"){cur=null;continue}
  for(const p of M.ps){if(p.gk||p.red||p.s!=="ok")continue;const v=cHyp(p.vx,p.vy),l=cHyp(p.ix,p.iy);
   if(v>80){o.mvt++;const c=(p.vx*p.dir.x+p.vy*p.dir.y)/v;if(c<.7)o.side++}
   const s=st[p.id];if(s){const q=s;const al=(p.vx*q.ux+p.vy*q.uy);q.d=Math.max(q.d,(p.x-q.x)*q.ux+(p.y-q.y)*q.uy);if(al<=q.v*.1||M.clock-q.t>1.5){(q.k?o.turn:o.stop).push([q.v/40,q.d/40,M.clock-q.t]);st[p.id]=null}}
   else if(v>180&&l>0){const c=(p.vx*p.ix+p.vy*p.iy)/v/l;if(l>.5&&c<.2)st[p.id]={k:1,t:M.clock,v,ux:p.vx/v,uy:p.vy/v,x:p.x,y:p.y,d:0}}
   else if(v>180&&l<.1)st[p.id]={k:0,t:M.clock,v,ux:p.vx/v,uy:p.vy/v,x:p.x,y:p.y,d:0}}
  const K=M.kick;if(K&&K!==cur&&!B.own&&B.z<=0&&B.vz<=0&&(K.kind==="g"||K.kind==="t")){cur=K;K._v=cHyp(B.vx,B.vy);K._t=M.clock;K._x=B.x;K._y=B.y}
  if(cur&&B.own&&cur===K){if(M.clock-cur._t>.3)o.kick.push([cur._v/40,(cur._vl||0)/40,M.clock-cur._t,cHyp(B.x-cur._x,B.y-cur._y)/40]);cur=null}else if(cur&&cur===K&&!B.own)K._vl=cHyp(B.vx,B.vy)}
 return o}
function reduce(R){const cat=k=>[].concat(...R.map(r=>r[k])),md=(a,j)=>{const s=a.map(x=>x[j]).sort((x,y)=>x-y);return s.length?s[s.length>>1].toFixed(2)+"("+s[Math.floor(s.length*.9)].toFixed(2)+")":"-"};const T=cat("turn"),S=cat("stop"),K=cat("kick"),n=R.length;
 return [`90도+ 방향전환 ${T.length/n|0}/경기: 속도 ${md(T,0)} 밀림 ${md(T,1)}m 시간 ${md(T,2)}`,`멈춤 ${S.length/n|0}: 속도 ${md(S,0)} 밀림 ${md(S,1)} 시간 ${md(S,2)}`,`몸 방향과 45도+ 어긋나 이동 ${(R.reduce((a,r)=>a+r.side,0)/R.reduce((a,r)=>a+r.mvt,0)*100).toFixed(1)}%`,`땅볼 ${K.length/n|0}: 찬 속도 ${md(K,0)} 받는 속도 ${md(K,1)} 시간 ${md(K,2)} 거리 ${md(K,3)}`].join("\n")}
