/* quick-sim fit: real club line-ups from generated worlds, played by the engine. Output: strength gap d vs goals each side */
function perMatch(i){const W=wNewWorld(5000+Math.floor(i/45)*17),ids=Object.keys(W.clubs),r=wRng(9000+i*7);
  const a=ids[Math.floor(r()*ids.length)];let b=a;while(b===a)b=ids[Math.floor(r()*ids.length)];
  /* stretch the gaps a little: age some squads so the fit sees wide differences too */
  const A=sTeamStr(W,a),B=sTeamStr(W,b);const ta=sTeamCfg(W,a,A.L),tb=sTeamCfg(W,b,B.L);if(typeof sRelNorm==="function")sRelNorm([ta,tb],null);
  const m=runMatch({seed:7000+i*13,rec:false,me:null,teams:[ta,tb]});return{d:A.str-B.str,g:[m.score[0],m.score[1]]}}
function reduce(RR){const R=RR.map(r=>Array.isArray(r)&&r.length===2&&typeof r[0]==="number"?r[1]:r).filter(Boolean);const obs=[];for(const r of R){obs.push([r.d,r.g[0]]);obs.push([-r.d,r.g[1]])}
  let a=0,b=0;for(let it=0;it<60;it++){let ga=0,gb=0,haa=0,hab=0,hbb=0;for(const [d,y] of obs){const l=Math.exp(a+b*d);ga+=y-l;gb+=(y-l)*d;haa-=l;hab-=l*d;hbb-=l*d*d}const det=haa*hbb-hab*hab;a-=(hbb*ga-hab*gb)/det;b-=(-hab*ga+haa*gb)/det}
  const bins=[[-99,-4],[-4,-1.5],[-1.5,1.5],[1.5,4],[4,99]].map(([lo,hi])=>{const o=obs.filter(([d])=>d>=lo&&d<hi);const m=o.reduce((s,x)=>s+x[1],0)/Math.max(1,o.length),pr=o.reduce((s,[d])=>s+Math.exp(a+b*d),0)/Math.max(1,o.length);return `d ${lo}~${hi}: n${o.length} 실제 ${m.toFixed(2)} 모델 ${pr.toFixed(2)}`});
  const W=R.filter(r=>(r.d>0&&r.g[0]>r.g[1])||(r.d<0&&r.g[1]>r.g[0])).length,D=R.filter(r=>r.g[0]===r.g[1]).length;
  return `경기 ${R.length}, 경기당 골 ${(obs.reduce((s,x)=>s+x[1],0)/R.length).toFixed(2)}, 강팀 승 ${(W/R.length*100).toFixed(0)}% 무 ${(D/R.length*100).toFixed(0)}%\nQS.a=${a.toFixed(4)} (exp ${Math.exp(a).toFixed(3)}) QS.b=${b.toFixed(4)}\n`+bins.join("\n")+`\n|d| 평균 ${(R.reduce((s,r)=>s+Math.abs(r.d),0)/R.length).toFixed(2)}`}
