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


/* 키퍼가 골라인에서 얼마나 나와 있나(공 거리별), 뒷공간 공의 첫 소유·골, 머리 위로 넘긴 슛 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1811000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});
 const R={dep:{},beh:[],sh:[],sweep:0,mv:0,t:0,g:0};let c=[null,null],s=null,n=0;
 while(CM.phase!=="end"){const M=CM,k0=M.log.length,kp=M.teams.map(T=>Math.abs(T.gk.x-cOX(T.gk.t))),b={x:M.ball.x,y:M.ball.y},mv0=M.teams.map(T=>T.gk.mv||0);cmStep(1/60);n++;
  if(M.phase==="play"&&n%12===0)for(const t of [0,1]){const d=Math.hypot(b.x-cOX(t),b.y-CFD.GC)/40,z=d<14?0:d<20?1:d<30?2:d<40?3:4,ds=M.ps.filter(q=>q.t===t&&!q.gk&&!q.red).map(q=>Math.abs(q.x-cOX(t))).sort((a,b)=>a-b)[0],D=R.dep[z]||(R.dep[z]=[0,0,0]);D[0]++;D[1]+=kp[t]/40;D[2]+=ds/40}
  for(let q=k0;q<M.log.length;q++){const e=M.log[q];if(e.type==="goal"){R.g++;if(c[e.tm]&&M.clock-c[e.tm].t<8)c[e.tm].g=1;if(s&&s.tm===e.tm&&M.clock-s.t<3)s.g=1}
   if(e.type==="clear"&&(e.how==="sweep"||e.how==="claim"))R.sweep++;
   if(e.type==="kick"){const h=1-e.tm,G=cOX(h);if(e.k==="s"&&!e.rs){s={tm:e.tm,t:M.clock,d:Math.hypot(b.x-G,b.y-CFD.GC)/40,o:kp[h]/40,g:0,mv:mv0[h],pg:(e.pg??0)*(e.nb??1)};R.sh.push(s)}
    if((e.k==="l"||e.k==="t")&&!e.rs&&e.tx!=null){const ds=M.ps.filter(z=>z.t===h&&!z.gk&&!z.red).map(z=>Math.abs(z.x-G)).sort((a,b)=>a-b)[0];if(Math.abs(e.tx-G)<ds-20)R.beh.push(c[e.tm]={k:e.k,o:kp[h]/40,ds:ds/40,t:M.clock,f:null,g:0,p:e.p,h})}}}
  for(const x of c)if(x&&!x.f&&M.clock>x.t+.1){const o=M.ball.own||M.ball.held;if(o&&o.id!==x.p)x.f=o===M.teams[x.h].gk?"키퍼":o.t===x.h?"수비":"공격";else if(M.phase!=="play")x.f="정지"}}
 R.mv=(CM.teams[0].gk.dist+CM.teams[1].gk.dist)/80;return R}
function reduce(R){const S=[].concat(...R.map(r=>r.sh)),o=[],m=(q,f)=>q.reduce((a,e)=>a+f(e),0)/Math.max(1,q.length);for(const [a,b] of [[6,10],[10,14],[14,18],[18,22]])for(const [c,d] of [[0,60],[60,150],[150,999]]){const q=S.filter(e=>e.d>=a&&e.d<b&&e.mv>=c&&e.mv<d);o.push(`${a}~${b}m 키퍼 ${(c/40).toFixed(1)}m/s+ : ${(q.length/R.length).toFixed(2)}/경기 예상 ${(m(q,e=>e.pg)*100).toFixed(0)} 실제 ${(m(q,e=>e.g)*100).toFixed(0)}% (${q.length})`)}return o.join("\n")}