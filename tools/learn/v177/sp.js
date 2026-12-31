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


/* 재시작: 받을 사람의 마크 거리별 첫 터치·4초 안 뺏김, 코너는 누가(맡은 수비·다른 수비·키퍼) 먼저 닿나 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1241000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const E=[];let c=null;
 while(CM.phase!=="end"){const M=CM,k=M.log.length;const near=(t,g)=>{let b=null,d=1e9;for(const o of M.ps){if(o.t===t||o.red)continue;const e=cDist(o,g);if(e<d){d=e;b=o}}return[b,d/40]};
  const pre=M.phase==="restart"?M.ps.map(q=>[q.id,q.x,q.y]):null;const T0=M.rs&&M.rs.readyT;const lt=M.ball.last;
  cmStep(1/60);
  for(let j=k;j<M.log.length;j++){const e=M.log[j];if(e.type==="kick"&&e.rs&&e.rs!=="ko"&&e.k!=="s"){const to=M.ball.to,[mo,md]=to?near(e.tm,to):[null,99];
     c={rs:e.rs,k:e.k==="g"?"짧게":"띄워",tm:e.tm,t:M.clock,p:e.p,sp:M.teams[e.tm].tac.setp??1,pw:e.ckp,md,mk:mo&&mo.id,gk:M.teams[1-e.tm].gk&&M.teams[1-e.tm].gk.id,tx:e.tx,ty:e.ty,to:to&&to.id,w:T0?M.clock-T0:0,nb:cmField(e.tm).filter(q=>!q.red&&Math.abs(q.x-cGX(e.tm))<CFD.BOXD&&Math.abs(q.y-CFD.GC)<CFD.BOXH).length,db:cmField(1-e.tm).filter(q=>!q.red&&Math.abs(q.x-cGX(e.tm))<CFD.BOXD&&Math.abs(q.y-CFD.GC)<CFD.BOXH).length,safe:Math.max(0,...cmField(e.tm).filter(q=>q.id!==e.p&&!q.red).map(q=>cmPassAt(e.tm,{x:e.x,y:e.y},q))),f:null,l4:0,g:0};E.push(c)}
     if(c&&c.rs&&e.type==="goal"&&M.clock-c.t<10)c.g=e.tm===c.tm?1:-1}
  const B=M.ball;if(c&&c.f==null&&M.clock>c.t+.05){const l=B.own||B.held||(B.last&&B.last.id!==c.p?B.last:null);if(M.phase==="restart"){c.f=M.rs.t===c.tm?"outus":"out"}else if(l&&l.id!==c.p){c.f=l.t===c.tm?"us":l.id===c.gk?"gk":l.id===c.mk?"marker":"other";c.ft=M.clock-c.t;c.fd=Math.hypot(B.x-c.tx,B.y-c.ty)/40;c.z=B.z/40}}
  if(c&&!c.l4&&M.clock-c.t<4&&M.clock>c.t+.05){const o=B.own||B.held;if(o&&o.t!==c.tm)c.l4=1;else if(M.phase==="restart"&&M.rs.t!==c.tm)c.l4=2}
 }return E}
function reduce(R){const A=[].concat(...R),o=[],P=(q,f)=>(q.filter(f).length/Math.max(1,q.length)*100).toFixed(0)+"%";for(const s of ["ck","ki","fk","gk"])for(const k of ["짧게","띄워"]){const q=A.filter(e=>e.rs===s&&e.k===k);if(q.length<15)continue;o.push(`== ${s} ${k} ${(q.length/R.length).toFixed(2)}/경기 득점 ${P(q,e=>e.g>0)} 실점 ${P(q,e=>e.g<0)}`);
 const row=(n,z)=>z.length>9&&o.push(`  ${n} n=${z.length}: 첫터치 우리 ${P(z,e=>e.f==="us")} 맡은 ${P(z,e=>e.f==="marker")} 딴수비 ${P(z,e=>e.f==="other")} GK ${P(z,e=>e.f==="gk")} 나감 ${P(z,e=>e.f==="out")} | 4초안 뺏김 ${P(z,e=>e.l4>0)} | 제일 안전한 패스 .8+ 있었음 ${P(z,e=>e.safe>.8)}`);
 row("전체",q);for(const [a,b] of [[0,1],[1,1.5],[1.5,2.5],[2.5,4],[4,99]])row(`마크 ${a}~${b}m`,q.filter(e=>e.md>=a&&e.md<b));if(s==="ck"){for(const v of [0,1,2])row("지시"+v,q.filter(e=>e.sp===v));const m=f=>(q.reduce((a,e)=>a+(f(e)||0),0)/q.length).toFixed(2);o.push(`  박스 우리 ${m(e=>e.nb)} 상대 ${m(e=>e.db)} 첫터치 시각 ${m(e=>e.ft)}s 목표에서 ${m(e=>e.fd)}m 높이 ${m(e=>e.z)}m 기다림 ${m(e=>e.w)}s`);for(const [a,b] of [[0,.2],[.2,.35],[.35,.5],[.5,.7],[.7,1.01]]){const z=q.filter(e=>e.pw>=a&&e.pw<b);if(z.length>9)o.push(`  예상 ${(z.reduce((x,e)=>x+e.pw,0)/z.length*100).toFixed(0)}% → 실제 첫터치 우리 ${P(z,e=>e.f==='us')} (n=${z.length})`)}}}{const q=A.filter(e=>(e.rs==="ki"||e.rs==="fk")&&e.k==="짧게"&&e.md<99);for(const [a,b] of [[0,1],[1,2.5],[2.5,99]]){const z=q.filter(e=>e.md>=a&&e.md<b);o.push(`스로인·프리킥 마크 ${a}~${b}m (${P(q,e=>e.md>=a&&e.md<b)}): 기다림 ${(z.reduce((x,e)=>x+e.w,0)/z.length).toFixed(2)}초, 1.5초+ ${P(z,e=>e.w>1.5)}, 4초 뺏김 ${P(z,e=>e.l4>0)}`)}const n=q.length;o.push(`스로인·프리킥 짧게 전체 4초 뺏김 ${(q.filter(e=>e.l4>0).length/n*100).toFixed(1)}% (n=${n}) 득 ${(q.filter(e=>e.g>0).length/n*100).toFixed(1)} 실 ${(q.filter(e=>e.g<0).length/n*100).toFixed(1)}`)}return o.join("\n")}
