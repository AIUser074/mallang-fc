/* 빌드업 점수를 지금처럼 / '어떤 패스를 고를지'에만 — 팀마다 다섯 방식 중 하나. mkch.py → mksel.py 엔진 사본. 분석: allfac.py sel */
const V=[[0,0],[0,1],[1,0],[2,0],[2,1]];
function perMatch(i){const n=i%20,a=Math.floor(n/4),b0=n%4,b=b0>=a?b0+1:b0,N={tempo:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1},mk=(v,c)=>({name:"T"+c,color:c?"#000":"#fff",phil:"pulse",tac:Object.assign({},CTAC_DEF,N,{pas:V[v][0],pS:V[v][1]}),shape:CSHAPES["2-2-2"],lv:75,flat:75});
 cmNew({seed:8100011+Math.floor(i/20)*43,rec:true,me:null,teams:[mk(a,0),mk(b,1)]});while(CM.phase!=="end")cmStep(1/60);const xg=[0,0],pa=[0,0],lg=[0,0],cr=[0,0];let own=[0,0];for(const e of CM.log){if(e.type!=="kick")continue;if(e.k==="s")xg[e.tm]+=e.xg||0;if(!e.rs&&e.k==="g")pa[e.tm]++;if(!e.rs&&(e.k==="l"))lg[e.tm]++;if(e.clr)cr[e.tm]++}
 for(const r of CM.smp)if(r[5]&&r[4]>=0)own[Math.floor(r[4]/10)%10]++;
 return{p:[[a],[b]],g:[CM.score[0],CM.score[1]],xg,pa,lg,cr,own}}
function reduce(R){return R.length+""}
