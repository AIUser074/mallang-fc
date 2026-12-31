/* 내려앉은 팀이 xG보다 많이 먹는 이유: 허용한 골을 슛 종류로 나눔. 한 팀은 카운터 지시(짝수) / 중립(홀수), 상대는 중립 — 전부 2-2-2 */
function perMatch(i){const ST=mST(),D=i%2,me={name:"X",color:"#fff",phil:"pulse",tac:ST[D?"중립":"카운터"].tac,shape:CSHAPES["2-2-2"],lv:75,flat:75},o={name:"O",color:"#000",phil:"pulse",tac:ST["중립"].tac,shape:CSHAPES["2-2-2"],lv:75,flat:75},h=(i>>1)%2;
 cmNew({seed:9100011+(i>>2)*37,rec:true,me:null,teams:h?[o,me]:[me,o]});while(CM.phase!=="end")cmStep(1/60);const sh=[],L=CM.log;let last=[null,null],rs=[-99,-99];
 for(const e of L){if(e.type==="restart")rs=[e.t,e.rs,e.tm];if(e.type==="kick"&&e.k==="s"){const s={me:e.tm===h?1:0,d:Math.hypot(e.x-cGX(e.tm),e.y-CFD.GC)/40,xg:e.xg||0,res:e.res,rs:e.rs||0,g:0,set:e.t-rs[0]<8&&rs[2]===e.tm?rs[1]:0};sh.push(s);last[e.tm]=[e.t,s]}
  if(e.type==="goal"){const l=last[e.tm];if(l&&e.t-l[0]<3)l[1].g++;else sh.push({me:e.tm===h?1:0,d:0,xg:0,res:"none",g:1,own:e.og||e.own||0,set:0})}}
 return{D,sh,g:[CM.score[h],CM.score[1-h]]}}
function reduce(R){return R.length+""}
function mST(){const N1={tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1};return{
  "점유":{shape:"제로톱 2-1-3",tac:Object.assign({},CPHIL.carousel,{thru:1,shoot:1})},"게겐프레스":{shape:"2-1-2-1",tac:Object.assign({},CPHIL.pulse)},
  "카운터":{shape:"3-2-1",tac:Object.assign({},CPHIL.counter)},"피보":{shape:"다이아 2-1-1-2",tac:Object.assign({},CPHIL.pivo)},
  "롱볼":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})},
  "중립":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,N1)},"대인HP":{shape:"2-1-2-1",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})},
  "버스":{shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:Object.assign({},CTAC_DEF,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})}}}
