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
 while(CM.phase!=="end"){const M=CM,k0=M.log.length,kp=M.teams.map(T=>Math.abs(T.gk.x-cOX(T.gk.t))),b={x:M.ball.x,y:M.ball.y};cmStep(1/60);n++;
  if(M.phase==="play"&&n%12===0)for(const t of [0,1]){const d=Math.hypot(b.x-cOX(t),b.y-CFD.GC)/40,z=d<14?0:d<20?1:d<30?2:d<40?3:4,ds=M.ps.filter(q=>q.t===t&&!q.gk&&!q.red).map(q=>Math.abs(q.x-cOX(t))).sort((a,b)=>a-b)[0],D=R.dep[z]||(R.dep[z]=[0,0,0]);D[0]++;D[1]+=kp[t]/40;D[2]+=ds/40}
  for(let q=k0;q<M.log.length;q++){const e=M.log[q];if(e.type==="goal"){R.g++;if(c[e.tm]&&M.clock-c[e.tm].t<8)c[e.tm].g=1;if(s&&s.tm===e.tm&&M.clock-s.t<3)s.g=1}
   if(e.type==="clear"&&(e.how==="sweep"||e.how==="claim"))R.sweep++;
   if(e.type==="kick"){const h=1-e.tm,G=cOX(h);if(e.k==="s"&&!e.rs){s={tm:e.tm,t:M.clock,d:Math.hypot(b.x-G,b.y-CFD.GC)/40,o:kp[h]/40,g:0};R.sh.push(s)}
    if((e.k==="l"||e.k==="t")&&!e.rs&&e.tx!=null){const ds=M.ps.filter(z=>z.t===h&&!z.gk&&!z.red).map(z=>Math.abs(z.x-G)).sort((a,b)=>a-b)[0];if(Math.abs(e.tx-G)<ds-20)R.beh.push(c[e.tm]={k:e.k,o:kp[h]/40,ds:ds/40,t:M.clock,f:null,g:0,p:e.p,h})}}}
  for(const x of c)if(x&&!x.f&&M.clock>x.t+.1){const o=M.ball.own||M.ball.held;if(o&&o.id!==x.p)x.f=o===M.teams[x.h].gk?"키퍼":o.t===x.h?"수비":"공격";else if(M.phase!=="play")x.f="정지"}}
 R.mv=(CM.teams[0].gk.dist+CM.teams[1].gk.dist)/80;return R}
function reduce(R){const o=[],m=(q,f)=>q.reduce((a,e)=>a+f(e),0)/Math.max(1,q.length),N=R.length,z=["14m 안","14~20","20~30","30~40","40+"];o.push(`경기 ${N} 골 ${m(R,r=>r.g).toFixed(2)} 키퍼 나와서 처리 ${m(R,r=>r.sweep).toFixed(2)}/경기 이동 ${m(R,r=>r.mv).toFixed(0)}m`);
 for(let i=0;i<5;i++){let a=0,b=0,c=0;for(const r of R){const d=r.dep[i];if(d){a+=d[0];b+=d[1];c+=d[2]}}o.push(`공 ${z[i]}: 키퍼 ${(b/a).toFixed(1)}m 마지막 수비 ${(c/a).toFixed(1)}m`)}
 const B=[].concat(...R.map(r=>r.beh)),S=[].concat(...R.map(r=>r.sh));for(const k of ["l","t"]){const q=B.filter(e=>e.k===k);o.push(`${k==="l"?"띄운 뒷공간":"땅볼 뒷공간"} ${(q.length/N).toFixed(1)}/경기 키퍼 ${m(q,e=>e.o).toFixed(1)}m 수비 ${m(q,e=>e.ds).toFixed(1)}m | `+["키퍼","수비","공격","정지"].map(f=>f+" "+(m(q,e=>e.f===f?1:0)*100).toFixed(0)+"%").join(" ")+` | 8초 골 ${(m(q,e=>e.g)*100).toFixed(1)}%`)}
 for(const [a,b] of [[0,10],[10,14],[14,18],[18,22],[22,30],[30,99]]){const q=S.filter(e=>e.d>=a&&e.d<b);o.push(`슛 ${a}~${b}m ${(q.length/N).toFixed(2)}/경기 득점 ${(m(q,e=>e.g)*100).toFixed(1)}% (골 ${q.filter(e=>e.g).length}) 키퍼 ${m(q,e=>e.o).toFixed(1)}m`)}return o.join("\n")}
