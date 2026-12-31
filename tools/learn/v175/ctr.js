/* 카운터 지시를 경기마다 절반씩 중립 값으로(요인 실험) + 자기 진영(u<.5)에서 뺏은 뒤 12초 추적. 상대는 중립·롱볼·게겐·점유. 분석 ctr.py */
const FK=["tempo","pas","chan","runs","cross","thru","press","line","width","trans","combo","cpress","rest","state","setp","foul"];
function mST(){const N1={tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1};return{
  "점유":{shape:"제로톱 2-1-3",tac:Object.assign({},CPHIL.carousel,{thru:1,shoot:1})},"게겐프레스":{shape:"2-1-2-1",tac:Object.assign({},CPHIL.pulse)},
  "카운터":{shape:"3-2-1",tac:Object.assign({},CPHIL.counter)},"피보":{shape:"다이아 2-1-1-2",tac:Object.assign({},CPHIL.pivo)},
  "롱볼":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})},
  "중립":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,N1)},"대인HP":{shape:"2-1-2-1",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})},
  "버스":{shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:Object.assign({},CTAC_DEF,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})}}}
function perMatch(i){let a=(i*2654435761+55)>>>0;const r=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ST=mST(),C=ST["카운터"].tac,N=ST["중립"].tac,on=FK.map(()=>r()<.5?1:0);if(i%6===0)on.fill(1);if(i%6===1)on.fill(0);
 const tac=Object.assign({},C);FK.forEach((k,j)=>{if(!on[j])tac[k]=N[k]??CTAC_DEF[k]});const op=["중립","롱볼","게겐프레스","점유"][(i/6|0)%4],h=(i/24|0)%2,me={name:"X",color:"#fff",phil:"pulse",tac,shape:CSHAPES["3-2-1"],lv:75,flat:75},o={name:"O",color:"#000",phil:"pulse",tac:ST[op].tac,shape:CSHAPES[ST[op].shape],lv:75,flat:75};
 cmNew({seed:9900011+(i/6|0)*37,rec:true,me:null,teams:h?[o,me]:[me,o]});const M=CM,W=[];let cur=null,hold=null,ht=0;
 while(M.phase!=="end"){cmStep(1/60);const w=M.ball.own;if(M.phase!=="play"){if(cur){cur.end=cur.end||"stop";cur=null}hold=null;continue}
  if(w&&w.t===h){if(!hold){hold=w;ht=M.clock;const u=cU(h,w.x);if(!cur&&u<.5&&M.lostBy!==h){const f=M.ps.filter(q=>q.t===h&&!q.gk&&!q.red),e=M.ps.filter(q=>q.t!==h&&!q.gk&&!q.red);cur={t:M.clock,u,gk:w.gk?1:0,ah:f.filter(q=>cU(h,q.x)>u+.05).length,db:e.filter(q=>cU(h,q.x)>u).length,mx:u,n:0};W.push(cur)}}M.lostBy=h}
  else if(w){hold=null;if(cur){cur.end="lost";cur.lt=+(M.clock-cur.t).toFixed(1);cur.lu=+cU(h,M.ball.x).toFixed(2);cur.lk=M.kick&&M.kick.by.t===h&&M.clock-M.kick.t<3?M.kick.kind||"k":"body";cur=null}M.lostBy=1-h}else hold=null;
  if(cur){cur.mx=Math.max(cur.mx,cU(h,M.ball.x));for(const s of [3,6])if(!cur["u"+s]&&M.clock-cur.t>=s){cur["u"+s]=+cU(h,M.ball.x).toFixed(2);cur["d"+s]=M.ps.filter(q=>q.t!==h&&!q.gk&&!q.red&&cU(h,q.x)>cU(h,M.ball.x)).length;cur["a"+s]=M.ps.filter(q=>q.t===h&&!q.gk&&!q.red&&cU(h,q.x)>cU(h,M.ball.x)).length}if(M.clock-cur.t>12)  {cur.end="kept";cur=null}}}
 const L=M.log;for(const c of W){const s=L.find(e=>e.type==="kick"&&e.k==="s"&&e.tm===h&&e.t>=c.t&&e.t<=c.t+12);if(s&&!(c.lt&&s.t>c.t+c.lt+.1)){c.s=1;c.xg=s.xg;c.g=s.res==="goal"?1:0}const k=L.find(e=>e.type==="kick"&&e.tm===h&&e.t>=c.t&&e.t<c.t+3);if(k)c.k=k.clr?"clr":k.k}
 const xg=[0,0];for(const e of L)if(e.type==="kick"&&e.k==="s")xg[e.tm]+=e.xg||0;return{on,op,all:i%6<2?1-i%6:-1,gf:M.score[h],ga:M.score[1-h],xf:xg[h],xa:xg[1-h],W}}
function reduce(R){return R.length+""}
