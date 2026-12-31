/* 지시 23개를 두 팀 다 무작위로(2-2-2끼리) — 지시 값마다 득실·xG 효과. 분석 allfac.py */
const AK={tempo:3,pas:3,chan:3,runs:3,cross:3,thru:3,shoot:3,press:3,line:3,width:3,mark:3,trans:3,combo:3,dbl:3,cpress:3,compact:3,rest:3,foul:2,state:3,setp:3,pivot:2,trap:2,gkplay:3},AN=Object.keys(AK);
function perMatch(i){let a=(i*2654435761+991)>>>0;const r=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const pk=[0,1].map(()=>AN.map(k=>Math.floor(r()*AK[k]))),mk=(p,c)=>{const tac=Object.assign({},CTAC_DEF);AN.forEach((k,j)=>tac[k]=p[j]);return{name:"T"+c,color:c?"#000":"#fff",phil:"pulse",tac,shape:CSHAPES["2-2-2"],lv:75,flat:75}};
 cmNew({seed:6100011+i*43,rec:true,me:null,teams:[mk(pk[0],0),mk(pk[1],1)]});while(CM.phase!=="end")cmStep(1/60);const xg=[0,0];for(const e of CM.log)if(e.type==="kick"&&e.k==="s")xg[e.tm]+=e.xg||0;return{p:pk,g:[CM.score[0],CM.score[1]],xg}}
function reduce(R){return R.length+""}
