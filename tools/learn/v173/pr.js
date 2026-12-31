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


/* 압박 보통/강하게(중립 팀이 압박만 바꿈): 상대가 자기 1/3에서 공을 잡고 있을 때 어떻게 끝나나, 붙은 수비 수, 뚫렸을 때 남은 수비 */
function perMatch(i){const ST=mST(),pr=1+(i%2),h=(i>>1)%2,me={name:"X",color:"#fff",phil:"pulse",tac:Object.assign({},ST["중립"].tac,{press:pr}),shape:CSHAPES["2-2-2"],lv:75,flat:75},op={name:"중립",color:"#000",phil:"pulse",tac:ST["중립"].tac,shape:CSHAPES["2-2-2"],lv:75,flat:75};
 cmNew({seed:4410007+(i>>1)*37,rec:true,me:null,teams:h?[op,me]:[me,op]});const E=[];let c=null,lastOwn=null;const P=[];
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,o=M.ball.own;if(M.phase!=="play"){if(c){c.r="아웃";c.end=M.clock;E.push(c);c=null}continue}
  if(o){const u=cU(o.t,o.x);if(o.t!==h){if(!c&&u<.33&&!o.gk)c={t0:M.clock,n:0,n4:0,n2:0,ps:0,x0:u,gk:0};if(c){if(lastOwn!==o.id)c.ps++;if(o.gk)c.gk=1;const D=M.ps.filter(q=>q.t===h&&!q.gk&&!q.red);c.n++;c.n4+=D.filter(q=>cDist(q,o)<160).length;c.n2+=D.some(q=>cDist(q,o)<80)?1:0;if(u>.5){c.r="넘어옴";c.beh=D.filter(q=>cU(o.t,q.x)>u).length;c.end=M.clock;E.push(c);c=null}}}
   else if(c){c.r=cU(h,o.x)>.62?"높이 뺏음":"뺏음(중원·뒤)";c.end=M.clock;E.push(c);c=null}lastOwn=o.id}}
 const g=CM.log.filter(e=>e.type==="kick"&&e.k==="s"&&!e.rs);for(const e of E){e.xf=e.xa=0;for(const k of g)if(k.t>e.end-.1&&k.t<e.end+12){if(k.tm===h)e.xf+=k.xg||0;else e.xa+=k.xg||0}}return{pr,E,gf:CM.score[h],ga:CM.score[1-h],sta:CM.ps.filter(p=>p.t===h).reduce((s,p)=>s+p.sta,0)/7}}
function reduce(R){const out=[];for(const pr of [1,2]){const Z=R.filter(r=>r.pr===pr),n=Z.length,A=Z.flatMap(r=>r.E),m=f=>A.reduce((s,e)=>s+f(e),0),T=m(e=>e.n);out.push(`\n압박 ${pr}: 득 ${(Z.reduce((s,r)=>s+r.gf,0)/n).toFixed(2)} 실 ${(Z.reduce((s,r)=>s+r.ga,0)/n).toFixed(2)} 끝체력 ${(Z.reduce((s,r)=>s+r.sta,0)/n).toFixed(2)} · 상대 자기진영 소유 ${(A.length/n).toFixed(1)}/경기 · 평균 ${(m(e=>e.end-e.t0)/A.length).toFixed(1)}초 패스 ${(m(e=>e.ps)/A.length).toFixed(1)} · 4m 안 수비 ${(m(e=>e.n4)/T).toFixed(2)}명 · 2m 안 있음 ${(m(e=>e.n2)/T*100).toFixed(0)}%`);
  for(const k of ["높이 뺏음","뺏음(중원·뒤)","넘어옴","아웃"]){const B=A.filter(e=>e.r===k);if(B.length)out.push(`   ${k}: ${(B.length/A.length*100).toFixed(0)}% (${(B.length/n).toFixed(1)}/경기) · 12초 우리 xG ${(B.reduce((s,e)=>s+e.xf,0)/B.length).toFixed(3)} 상대 xG ${(B.reduce((s,e)=>s+e.xa,0)/B.length).toFixed(3)}`+(k==="넘어옴"?` · 그때 공 뒤 수비 ${(B.reduce((s,e)=>s+e.beh,0)/B.length).toFixed(2)}명`:""))}}return out.join("\n")}
