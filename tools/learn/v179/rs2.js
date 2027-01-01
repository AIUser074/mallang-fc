/* 중립+압박 강하게: 그대로 / 따라붙기만 보통 / 따라붙기+골킥 블록 보통 (mkrs.py 사본, 분석 rs2.py) */
const SQ={"점유":[["spa","ctl","vis","com"],["pac","str","hea","lpa"]],"게겐프레스":[["sta","acc","tac","int"],["com","lpa","hea","vis"]],"카운터":[["pac","acc","dri","sho"],["spa","ctl","hea","com"]],
 "피보":[["str","ctl","spa","sho"],["pac","acc","lpa","tac"]],"롱볼":[["lpa","hea","str","sho"],["spa","dri","ctl","vis"]],"버스":[["tac","int","str","hea"],["dri","vis","pac","spa"]],
 "대인HP":[["sta","pac","tac","str"],["vis","com","ctl","lpa"]],"중립":null};
// 8-style round robin, with a full per-team breakdown of where the points come from (rec on): every pair plays MATRIX_N matches (sides swapped every other match). N passed to simnode = 28*MATRIX_N
const MATRIX_NN=60;
const MATRIX_N=(typeof MATRIX_NN!=="undefined"?MATRIX_NN:20),MS=["점유","게겐프레스","카운터","피보","롱볼","버스","중립","대인HP"],MP=[];for(let a=0;a<8;a++)for(let c=a+1;c<8;c++)MP.push([MS[a],MS[c]]);
function mST(){const N1={tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1};return{
  "점유":{shape:"제로톱 2-1-3",tac:Object.assign({},CPHIL.carousel,{thru:1,shoot:1})},"게겐프레스":{shape:"2-1-2-1",tac:Object.assign({},CPHIL.pulse)},
  "카운터":{shape:"3-2-1",tac:Object.assign({},CPHIL.counter)},"피보":{shape:"다이아 2-1-1-2",tac:Object.assign({},CPHIL.pivo)},
  "롱볼":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})},
  "중립":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,N1)},"대인HP":{shape:"2-1-2-1",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})},
  "버스":{shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:Object.assign({},CTAC_DEF,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})}}}





function perMatch(i){const ST=mST(),h=i%2,on=((i/24)|0)%3,tac=Object.assign({},ST["중립"].tac,[{press:2},{press:2,pR:1},{press:2,pR:1,pG:1}][on]),ops=["중립","롱볼","점유","피보","카운터","버스"],ok=ops[(i>>1)%6],S=CSHAPES[(i>>2)%2?"2-1-2-1":"2-2-2"],me={name:"X",color:"#fff",phil:"pulse",tac,shape:S,lv:75,flat:75},op={name:ok,color:"#000",phil:"pulse",tac:ST[ok].tac,shape:CSHAPES[ST[ok].shape],pi:ST[ok].pi,lv:75,flat:75};
 cmNew({seed:5510017+((i%24)+24*((i/72)|0))*37,rec:true,me:null,teams:h?[op,me]:[me,op]});while(CM.phase!=="end")cmStep(1/60);let xf=0,xa=0;for(const e of CM.log)if(e.type==="kick"&&e.k==="s"){if(e.tm===h)xf+=e.xg||0;else xa+=e.xg||0}return{on,gf:CM.score[h],ga:CM.score[1-h],xf,xa}}
function reduce(R){return R.length+""}
