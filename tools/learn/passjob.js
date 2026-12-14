/* data for the pass-success model (cPassP): every ground pass / through ball the AI chooses, its features at the moment of choice and whether it reached a team-mate */
function perMatch(i){const P=["carousel","pulse","counter","pivo"];const m=cmNew({seed:7300+i*41,rec:true,me:null,teams:[{name:"a",color:"#fff",phil:P[i%4],lv:55+(i%5)*10,flat:75},{name:"b",color:"#000",phil:P[(i+1)%4],lv:75,flat:75}]});
 const pend=[];m._optHook=(p,o)=>{const b=o[0].bp;if(!b||!b.q||!b.dg||(b.k!=="g"&&b.k!=="t"))return;const l=Math.hypot(b.x-p.x,b.y-p.y);pend.push({li:m.log.length,p:p.id,f:[b.k==="t"?1:0,l/40,(b.dg.ln||0)/40,(b.dg.op||0)/40,cPressure(p),cS(p.st.pas),cS(b.q.st.ctl),cU(p.t,b.x)]})};
 let n=0;while(m.phase!=="end"&&n<40000){cmStep(1/60);n++}const R=[];
 for(const e of pend){const k=m.log.slice(e.li,e.li+6).find(x=>x.type==="kick"&&x.p===e.p);if(!k||(k.k!=="g"&&k.k!=="t")||!k.res)continue;R.push([...e.f,k.res==="ok"?1:0])}return R}
function reduce(RR){return JSON.stringify(RR.flat())}
