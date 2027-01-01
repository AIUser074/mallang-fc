/* 실제 세계 라인업으로 엔진 경기 → 빠른 시뮬 보정 자료. all.sh가 world/season 등을 앞에 붙여 cal_gen.js로 만든다. 절반은 같은 리그, 절반은 아무 클럽 */
const CALW={};
function perMatch(i){const k=i/80|0,W=CALW[k]||(CALW[k]=(()=>{const w=wNewWorld(5200+k*19);if(typeof cbInit==="function")cbInit(w);return w})()),ids=Object.keys(W.clubs).filter(x=>!W.clubs[x].nt),r=wRng(91000+i*7),pick=a=>a[Math.floor(r()*a.length)];
  const h=pick(ids),pool=i%2?ids.filter(x=>x!==h):ids.filter(x=>x!==h&&W.clubs[x].league===W.clubs[h].league),a=pick(pool),f={h,a,wk:0};sCtx(W,f);const A=sTeamStr(W,h),B=sTeamStr(W,a),m=cmNew({seed:71000+i*13,rec:true,me:null,teams:[sTeamCfg(W,h,A.L),sTeamCfg(W,a,B.L)]});
  let n=0;while(m.phase!=="end"&&n++<40000)cmStep(1/60);const st=cmMatchStats(m),D=CFD.DUR;
  return{d:A.str-B.str,star:[A.star,B.star],g:[m.score[0],m.score[1]],shape:[h,a].map(c=>sQFKey(sShape(W.clubs[c]).map(s=>s.pos).filter(x=>x!=="gk"))),
    ps:m.ps.map(p=>{const s=(st.find(x=>x.id===p.id)||{s:{}}).s,on=(p.offT??p.redT??D)-(p.subIn||0);return[p.t,p.pos==="dm"?"cm":p.pos,Math.max(0,on/D*90),s.goal||0,s.ast||0,s.key||0,s.shot||0,s.tkOk||0,s.int||0,s.drbOk||0,s.save||0]})}}
function reduce(R){return R.length+"경기 "+(R.reduce((s,r)=>s+r.g[0]+r.g[1],0)/R.length).toFixed(2)+"골"}
