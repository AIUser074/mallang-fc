/* data for the carry-loss model (cmCarryLoss): every carry the AI starts, its situation and whether the ball was lost within 2 s */
function perMatch(i){const PH=["carousel","pulse","counter","pivo"];const m=cmNew({seed:8100+i*43,me:null,teams:[{name:"a",color:"#fff",phil:PH[i%4],lv:55+(i%5)*10,flat:75},{name:"b",color:"#000",phil:PH[(i+1)%4],lv:75,flat:75}]});
 const pend=[],R=[],last={};
 m._optHook=(p,o)=>{if(!o[0].go||o[0].kk||o[0].bp||o[0].oo||!o[0].carry)return;if(last[p.id]&&m.clock-last[p.id]<1)return;last[p.id]=m.clock;const G=cGX(p.t),gx=G-p.x,gy=CFD.GC-p.y,gl=Math.hypot(gx,gy);let n5=0,cone=0,nd=99;
   for(const q of m.ps){if(q.t===p.t||q.gk||q.red)continue;const d=cDist(q,p);nd=Math.min(nd,d/40);if(d<200)n5++;const c=((q.x-p.x)*gx+(q.y-p.y)*gy)/(d*gl||1);if(d<320&&c>.5)cone++}
   pend.push({p,t:m.clock,k0:m.ball.kickId||0,f:[cU(p.t,p.x),n5,cone,nd,cS(p.st.dri)]})};
 let n=0;while(m.phase!=="end"&&n<40000){cmStep(1/60);n++;for(let j=pend.length-1;j>=0;j--){const e=pend[j],o=m.ball.own;/* ends when he plays it on (a kick) - what happens to the pass is the pass model's business */const kicked=(m.ball.kickId||0)!==e.k0;const lost=!kicked&&o&&o.t!==e.p.t;if(lost||kicked||m.clock-e.t>2||(o&&o!==e.p)||m.phase!=="play"){R.push([...e.f,lost?1:0]);pend.splice(j,1)}}}
 return R}
function reduce(RR){return JSON.stringify(RR.flat())}
