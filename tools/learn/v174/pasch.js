/* 빌드업 지시(짧게/섞어/직선)가 건드리는 다섯 곳을 따로 섞는다: 걷어내기 pA · 패스 점수 pB · 자리 pC · 받아주기 pE · 키퍼 pG. mkch.py로 만든 엔진 사본 필요. 분석: allfac.py ch */
const AK={pA:3,pB:3,pC:3,pE:3,pG:3},AN=Object.keys(AK);
function perMatch(i){let a=(i*2654435761+991)>>>0;const r=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const pk=[0,1].map(()=>AN.map(k=>Math.floor(r()*AK[k]))),mk=(p,c)=>{const tac=Object.assign({},CTAC_DEF,{tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1});AN.forEach((k,j)=>tac[k]=p[j]);return{name:"T"+c,color:c?"#000":"#fff",phil:"pulse",tac,shape:CSHAPES["2-2-2"],lv:75,flat:75}};
 cmNew({seed:7100011+i*43,rec:true,me:null,teams:[mk(pk[0],0),mk(pk[1],1)]});while(CM.phase!=="end")cmStep(1/60);const xg=[0,0];for(const e of CM.log)if(e.type==="kick"&&e.k==="s")xg[e.tm]+=e.xg||0;return{p:pk,g:[CM.score[0],CM.score[1]],xg}}
function reduce(R){return R.length+""}
