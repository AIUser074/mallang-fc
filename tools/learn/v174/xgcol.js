/* 결과 화면 xG 맞추기용 슛 모으기: 지시·포메이션·능력(55~88) 무작위. 특징을 남기는 엔진 사본 필요. 맞추기: xgfit.py */
function mST(){const N1={tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1};return{
  "점유":{shape:"제로톱 2-1-3",tac:Object.assign({},CPHIL.carousel,{thru:1,shoot:1})},"게겐프레스":{shape:"2-1-2-1",tac:Object.assign({},CPHIL.pulse)},
  "카운터":{shape:"3-2-1",tac:Object.assign({},CPHIL.counter)},"피보":{shape:"다이아 2-1-1-2",tac:Object.assign({},CPHIL.pivo)},
  "롱볼":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})},
  "중립":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,N1)},"대인HP":{shape:"2-1-2-1",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})},
  "버스":{shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:Object.assign({},CTAC_DEF,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})}}}
const XT=["점유","게겐프레스","카운터","피보","롱볼","버스","중립","대인HP"],XS=["제로톱 2-1-3","2-1-2-1","3-2-1","다이아 2-1-1-2","2-2-2","3-1-2","박스 2-2-1-1","1-2-2-1"];
function perMatch(i){let a=(i*2654435761+313)>>>0;const r=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ST=mST(),lv=55+Math.floor(r()*34),
 mk=c=>({name:"T"+c,color:c?"#000":"#fff",phil:"pulse",tac:Object.assign({},ST[XT[Math.floor(r()*8)]].tac),shape:CSHAPES[XS[Math.floor(r()*8)]],lv:lv+Math.round(r()*8-4)});
 cmNew({seed:9500011+i*31,rec:true,me:null,teams:[mk(0),mk(1)]});while(CM.phase!=="end")cmStep(1/60);const S=[],L=CM.log;let last=[null,null];
 for(const e of L){if(e.type==="kick"&&e.k==="s"){const s={f:e.xf,x:e.xg,rs:e.rs||0,g:0};S.push(s);last[e.tm]=[e.t,s]}if(e.type==="goal"){const l=last[e.tm];if(l&&e.t-l[0]<3)l[1].g=1}}return{lv,S}}
function reduce(R){return R.length+""}
