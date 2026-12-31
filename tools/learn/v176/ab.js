/* 카운터·버스·중립+뺏긴 뒤 내려가기 대 나머지 전술 6개 — 엔진 전후 비교. ../v175/ab.py로 읽음 */
function mST(){const N1={tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1};return{
  "점유":{shape:"제로톱 2-1-3",tac:Object.assign({},CPHIL.carousel,{thru:1,shoot:1})},"게겐프레스":{shape:"2-1-2-1",tac:Object.assign({},CPHIL.pulse)},
  "카운터":{shape:"3-2-1",tac:Object.assign({},CPHIL.counter)},"피보":{shape:"다이아 2-1-1-2",tac:Object.assign({},CPHIL.pivo)},
  "롱볼":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})},
  "중립":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,N1)},"대인HP":{shape:"2-1-2-1",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})},
  "버스":{shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:Object.assign({},CTAC_DEF,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})}}}
function perMatch(i){const ST=mST();ST["중립+내려가기"]={shape:"2-2-2",tac:Object.assign({},ST["중립"].tac,{cpress:0})};const k=["카운터","버스","중립+내려가기"][i%3],j=(i/3)|0,op=["중립","롱볼","게겐프레스","점유","피보","대인HP"][j%6],h=(j/6|0)%2,mk=(n,c)=>({name:n,color:c,phil:"pulse",tac:ST[n].tac,pi:ST[n].pi,shape:CSHAPES[ST[n].shape],lv:75,flat:75}),me=mk(k,"#fff"),o=mk(op,"#000");
 cmNew({seed:9960011+(j/12|0)*37+(j%6)*7919,rec:true,me:null,teams:h?[o,me]:[me,o]});while(CM.phase!=="end")cmStep(1/60);const xg=[0,0],far=[0,0];for(const e of CM.log)if(e.type==="kick"&&e.k==="s"){xg[e.tm]+=e.xg||0;const d=Math.hypot(e.x-cGX(e.tm),e.y-CFD.GC)/40;if(d>=9&&d<16)far[e.tm]++}
 return{k,op,gf:CM.score[h],ga:CM.score[1-h],xf:xg[h],xa:xg[1-h],far:far[1-h]}}
function reduce(R){return R.length+""}
