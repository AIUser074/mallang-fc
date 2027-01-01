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


/* 뒷공간 공이 떠난 직후: 키퍼가 공격수보다 먼저 닿을 수 있었나, 실제로 누가 잡았나 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1811000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const R=[];let c=null;
 while(CM.phase!=="end"){const M=CM,k0=M.log.length;cmStep(1/60);
  for(let q=k0;q<M.log.length;q++){const e=M.log[q];if(e.type==="kick"&&(e.k==="l"||e.k==="t")&&!e.rs&&e.tx!=null){const h=1-e.tm,G=cOX(h),K=M.teams[h].gk,ds=Math.min(...M.ps.filter(z=>z.t===h&&!z.gk&&!z.red).map(z=>Math.abs(z.x-G)));if(Math.abs(e.tx-G)<ds-20){let ak=9,aa=9,ad=9;for(const b of cmBallPath()){if(b.t<.25)continue;if(b.z<90&&Math.abs(b.x-G)<600&&ak===9&&cKRunT(K,Math.max(0,cDist(K,b)-20))+.2<=b.t)ak=b.t;for(const z of M.ps){if(z.gk||z.red||z.id===e.p)continue;const s=cmSpeed(z)*1.25;if(b.z>cHeadZ(z))continue;const T=Math.max(b.t,Math.max(0,cDist(z,b)-24)/s+cLag(z,b,s));if(z.t===h)ad=Math.min(ad,T);else aa=Math.min(aa,T)}}c={k:e.k,ak,aa,ad,f:null,t:M.clock,p:e.p,h,x:null};R.push(c)}}}
  if(c&&!c.f&&M.clock>c.t+.1){const o=M.ball.own||M.ball.held;if(o&&o.id!==c.p){c.f=o===M.teams[c.h].gk?"키퍼":o.t===c.h?"수비":"공격";c.x=Math.abs(o.x-cOX(c.h))/40}else if(M.phase!=="play")c.f="정지"}}return R}
function reduce(R){const A=[].concat(...R),o=[],m=(q,f)=>(q.reduce((a,e)=>a+(f(e)?1:0),0)/Math.max(1,q.length)*100).toFixed(0)+"%";for(const k of ["l","t"]){const q=A.filter(e=>e.k===k);o.push(`${k} ${q.length} 키퍼가 공격수보다 .15초+ 먼저 가능 ${m(q,e=>e.ak<e.aa-.15)} (수비보다도 먼저 ${m(q,e=>e.ak<e.aa-.15&&e.ak<e.ad)})`);const w=q.filter(e=>e.ak<e.aa-.15);o.push("   그때 실제: "+["키퍼","수비","공격","정지"].map(f=>f+" "+m(w,e=>e.f===f)).join(" "));const g=q.filter(e=>e.f==="공격").map(e=>e.x).sort((a,b)=>a-b);o.push("   공격수가 받은 곳 골라인에서 "+[.1,.25,.5,.75].map(p=>g[g.length*p|0].toFixed(1)).join("/")+"m")}return o.join("\n")}
