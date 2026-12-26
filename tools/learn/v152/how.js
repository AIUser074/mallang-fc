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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:60+(i%4)*6,flat:60+(i%4)*6}),PP=MP[i%28];cmNew({seed:281000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});
 const D=[],P=[];let car=null,got=0,L=0,n0=0,held=0,tm=0;while(CM.phase!=="end"){const po=CM.ball.own;cmStep(1/60);const M=CM,o=M.ball.own;if(o&&!o.gk&&M.phase==="play"){tm+=1/60;const near=M.ps.filter(q=>q.t!==o.t&&!q.gk&&!q.red&&cDist(q,o)<60).length;if(near)held+=1/60;if(near>1)n0+=1/60}
  if(o!==car){if(o){got=M.clock}car=o||car}
  for(;L<M.log.length;L++){const e=M.log[L];if(e.type==="poke"||e.type==="tackle"&&(e.res==="try"||e.res==="won")||e.type==="miscontrol"||e.type==="overrun"){const v=M.ps.find(q=>q.id===(e.vs??e.p));if(!v)continue;const nx=M.ps.filter(q=>q.t!==v.t&&!q.gk&&!q.red&&cDist(q,v)<80).length;P.push({k:e.type==="tackle"?"태클("+e.ang+")":e.type,ok:e.ok?1:0,t:M.clock,vt:v.t,vid:v.id,g:M.clock-(v.br&&v.br.got||got),n:nx,md:v.br&&v.br.mode||"",u:cU(v.t,v.x),sp:cHyp(v.vx,v.vy)/40,lost:0})}}
  if(o)for(let z=P.length-1;z>=0&&M.clock-P[z].t<1;z--)if(o.t!==P[z].vt)P[z].lost=1}
 return{P,held,n0,tm}}
function reduce(R){const n=R.length*2,P=[].concat(...R.map(r=>r.P)),o=[],m=f=>R.reduce((s,r)=>s+r[f],0)/R.length;o.push(`공 쥔 시간 ${m("tm").toFixed(0)}초 중 1.5m 안 수비 ${(m("held")/m("tm")*100).toFixed(0)}% · 2명+ ${(m("n0")/m("tm")*100).toFixed(0)}%`);
 const g=(t,f)=>{const q={};for(const p of P){const k=f(p);(q[k]||(q[k]=[0,0,0]));q[k][0]++;q[k][1]+=p.lost;q[k][2]+=p.ok}o.push(t+": "+Object.entries(q).sort((a,b)=>b[1][1]-a[1][1]).map(([k,v])=>`${k} ${(v[0]/n).toFixed(1)}번→뺏김 ${(v[1]/n).toFixed(1)} (${(v[1]/v[0]*100).toFixed(0)}%)`).join(" · "))};
 g("동작",p=>p.k);const Q=P;for(const k of ["poke"]){const S=P.filter(p=>p.k===k),h=(t,f)=>{const q={};for(const p of S){const z=f(p);(q[z]||(q[z]=[0,0]));q[z][0]++;q[z][1]+=p.ok}o.push(k+" "+t+": "+Object.entries(q).map(([a,v])=>`${a} ${(v[0]/n).toFixed(1)}→${(v[1]/n).toFixed(1)} (${(v[1]/v[0]*100).toFixed(0)}%)`).join(" · "))};h("받은 뒤",p=>p.g<.4?"0.4초안":p.g<1?"1초안":p.g<2?"2초안":"2초+");h("수비 수",p=>Math.min(3,p.n));h("속도",p=>p.sp<2?"서있음":p.sp<4?"조깅":"달림");h("위치",p=>p.u<.35?"자기":p.u<.65?"중원":"공격")}return o.join("\n")}
