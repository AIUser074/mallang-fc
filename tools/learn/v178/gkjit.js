/* 키퍼 떨림·급가속 검사 */
/* 전술 리그 — 선수단 보정 없이 전원 같은 능력치(전술만 비교). tacan60sq.js와 같은 짝·시드. */
// league with squads suited to each style (equal total ability), see SQ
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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1241000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});let rev=0,jmp=0,d=0,T=0;const L=[null,null];
 while(CM.phase!=="end"){const M=CM;cmStep(1/60);for(let t=0;t<2;t++){const k=M.teams[t].gk;if(M.phase!=="play"||k.kst){L[t]=null;continue}const p=L[t];T+=1/60;if(p&&p.k===k){const vx=(k.x-p.x)*1.5,vy=(k.y-p.y)*1.5,v=Math.hypot(vx,vy);if(v<12)d+=v/60;if(p.v!=null){if(Math.hypot(vx-p.vx,vy-p.vy)>2)jmp++;if(v>.6){if(p.lx!=null&&M.clock-p.lt<.5&&vx*p.lx+vy*p.ly<-.5*v*Math.hypot(p.lx,p.ly)&&M.clock-(p.rt||-9)<.6)rev++;if(p.lx!=null&&vx*p.lx+vy*p.ly<0)p.rt=M.clock;p.lx=vx;p.ly=vy;p.lt=M.clock}}Object.assign(p,{x:k.x,y:k.y,vx,vy,v})}else L[t]={k,x:k.x,y:k.y}}}return[rev,jmp,d,T/60]}
function reduce(R){const s=j=>R.reduce((a,r)=>a+r[j],0),m=s(3);return `키퍼 1분당: 0.6초 안 두 번 꺾기 ${(s(0)/m).toFixed(2)} · 한 프레임에 속도 2m/s+ 튐 ${(s(1)/m).toFixed(1)} · 이동 ${(s(2)/m).toFixed(0)}m`}
