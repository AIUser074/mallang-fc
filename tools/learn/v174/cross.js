/* 포메이션 힘 vs 지시 힘: 두 팀 다 (포메이션 8 × 지시 8)에서 무작위로 뽑아 붙인다. 분석은 cross.py */
function mST(){const N1={tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1};return{
  "점유":{shape:"제로톱 2-1-3",tac:Object.assign({},CPHIL.carousel,{thru:1,shoot:1})},"게겐프레스":{shape:"2-1-2-1",tac:Object.assign({},CPHIL.pulse)},
  "카운터":{shape:"3-2-1",tac:Object.assign({},CPHIL.counter)},"피보":{shape:"다이아 2-1-1-2",tac:Object.assign({},CPHIL.pivo)},
  "롱볼":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})},
  "중립":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,N1)},"대인HP":{shape:"2-1-2-1",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})},
  "버스":{shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:Object.assign({},CTAC_DEF,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})}}}
const XT=["점유","게겐프레스","카운터","피보","롱볼","버스","중립","대인HP"],XS=["제로톱 2-1-3","2-1-2-1","3-2-1","다이아 2-1-1-2","2-2-2","3-1-2","박스 2-2-1-1","1-2-2-1"];
function perMatch(i){let a=(i*2654435761+77)>>>0;const r=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ST=mST();
 const pk=[0,1].map(()=>[Math.floor(r()*8),Math.floor(r()*8)]),mk=(p,c)=>({name:"T"+c,color:c?"#000":"#fff",phil:"pulse",tac:Object.assign({},ST[XT[p[1]]].tac),shape:CSHAPES[XS[p[0]]],lv:75,flat:75});
 cmNew({seed:5100011+i*41,rec:true,me:null,teams:[mk(pk[0],0),mk(pk[1],1)]});while(CM.phase!=="end")cmStep(1/60);const xg=[0,0];for(const e of CM.log)if(e.type==="kick"&&e.k==="s")xg[e.tm]+=e.xg||0;return{p:pk,g:[CM.score[0],CM.score[1]],xg}}
function reduce(R){return R.length+""}
