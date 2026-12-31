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



/* 상대가 자기 진영에서 찬 킥(스루·땅볼·롱볼) 순간 우리 진형: 앞줄-뒷줄 간격, 뒷줄 높이, 받는 선수와 수비 거리, 결과 */
function perMatch(i){const ST=mST(),pr=1+(i%2),h=(i>>1)%2,me={name:"X",color:"#fff",phil:"pulse",tac:Object.assign({},ST["중립"].tac,{press:pr}),shape:CSHAPES["2-2-2"],lv:75,flat:75},op={name:"중립",color:"#000",phil:"pulse",tac:ST["중립"].tac,shape:CSHAPES["2-2-2"],lv:75,flat:75};
 cmNew({seed:5120007+(i>>1)*37,rec:true,me:null,teams:h?[op,me]:[me,op]});const E=[];let n=0;const T=[0,0,0,0,0,0];
 while(CM.phase!=="end"){const pre=CM.ps.map(q=>({id:q.id,t:q.t,gk:q.gk,red:q.red,x:q.x,y:q.y,vx:q.vx,md:q.br&&q.br.mode,pos:q.pos}));cmStep(1/60);const M=CM;
  const o=M.ball.own;if(M.phase==="play"&&o&&o.t!==h&&!o.gk&&cU(o.t,o.x)<.4){const D=M.ps.filter(q=>q.t===h&&!q.gk&&!q.red).map(q=>cU(h,q.x)).sort((a,b)=>a-b);if(D.length>=5){const b=cU(h,o.x);T[0]++;T[1]+=(D[D.length-1]+D[D.length-2])/2-(D[0]+D[1])/2;T[2]+=b-(D[0]+D[1])/2;T[3]+=(D[0]+D[1])/2;T[4]+=(D[2]+D[3])/2;
    const A=M.ps.filter(q=>q.t!==h&&!q.gk&&!q.red&&q!==o&&cU(h,q.x)<b-.05);T[5]+=A.filter(a=>!M.ps.some(q=>q.t===h&&!q.gk&&!q.red&&cDist(q,a)<160)).length}}
  for(;n<M.log.length;n++){const e=M.log[n];if(e.type!=="kick"||e.rs||e.tm===h||!/[tgl]/.test(e.k)||cU(e.tm,e.x)>.5||cU(e.tm,e.tx??e.x)<cU(e.tm,e.x)+.1)continue;const D=pre.filter(q=>q.t===h&&!q.gk&&!q.red),r=pre.find(q=>q.id===e.to),us=D.map(q=>cU(h,q.x)).sort((a,b)=>a-b),bu=cU(h,e.x);E.push({e,k:e.k,bu,line:(us[0]+us[1])/2,beh:D.filter(q=>cU(h,q.x)<bu-.02).length,rd:r?Math.min(...D.map(q=>Math.hypot(q.x-r.x,q.y-r.y)))/40:null,ru:r?cU(h,r.x):null,td:e.tx!=null?Math.min(...D.map(q=>Math.hypot(q.x-e.tx,q.y-e.ty)))/40:null,tu:e.tx!=null?cU(h,e.tx):null})}}
 const g=CM.log.filter(e=>e.type==="kick"&&e.k==="s"&&!e.rs&&e.tm!==h);return{pr,T,E:E.map(q=>({k:q.k,ok:q.e.res==="ok"?1:0,bu:q.bu,line:q.line,beh:q.beh,rd:q.rd,ru:q.ru,td:q.td,tu:q.tu,xa:g.filter(k=>k.t>q.e.t&&k.t<q.e.t+10).reduce((s,k)=>s+(k.xg||0),0)}))}}
function reduce(R){const o=[];for(const pr of [1,2]){const Z=R.filter(r=>r.pr===pr),t=Z[0].T.map((_,j)=>Z.reduce((s,r)=>s+r.T[j],0)),f=j=>(t[j]/t[0]*55).toFixed(1);o.push(`\n압박 ${pr}: 상대가 자기 40%에서 공 가질 때 — 앞뒤 간격 ${f(1)}m · 공~뒷줄 ${f(2)}m · 뒷줄 높이 ${f(3)}m · 가운데 줄 ${f(4)}m · 4m 안에 아무도 없는 앞쪽 상대 ${(t[5]/t[0]).toFixed(2)}명`);
 const A=Z.flatMap(r=>r.E);for(const k of ["t","g","l"]){const B=A.filter(e=>e.k===k),a=(L,f)=>{const Q=L.map(f).filter(x=>x!=null);return Q.length?Q.reduce((s,x)=>s+x,0)/Q.length:0};if(!B.length)continue;for(const [nm,C] of [["전체",B],["성공",B.filter(e=>e.ok)]])o.push(`  ${({t:"스루",g:"땅볼",l:"롱볼"})[k]} ${nm} ${(C.length/Z.length).toFixed(1)}/경기 ${nm==="전체"?"성공 "+(a(B,e=>e.ok)*100).toFixed(0)+"%":""} · 공 ${(a(C,e=>e.bu)*55).toFixed(0)}m 뒷줄 ${(a(C,e=>e.line)*55).toFixed(0)}m · 받는 선수 ${(a(C,e=>e.ru)*55).toFixed(0)}m(수비 ${a(C,e=>e.rd).toFixed(1)}m) · 도착점 ${(a(C,e=>e.tu)*55).toFixed(0)}m(수비 ${a(C,e=>e.td).toFixed(1)}m) · 공 뒤 수비 ${a(C,e=>e.beh).toFixed(2)} · 10초 상대 xG ${a(C,e=>e.xa).toFixed(3)}`)}}return o.join("\n")}
