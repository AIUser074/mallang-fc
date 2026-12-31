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



/* 상대가 하프라인을 넘는 순간 공보다 앞에 남겨진(뚫린) 우리 선수: 3초 동안 모드·우리 골 쪽 속도·전력질주, 넘어온 방법 */
function perMatch(i){const ST=mST(),pr=1+(i%2),h=(i>>1)%2,me={name:"X",color:"#fff",phil:"pulse",tac:Object.assign({},ST["중립"].tac,{press:pr}),shape:CSHAPES["2-2-2"],lv:75,flat:75},op={name:"중립",color:"#000",phil:"pulse",tac:ST["중립"].tac,shape:CSHAPES["2-2-2"],lv:75,flat:75};
 cmNew({seed:4410007+(i>>1)*37,rec:true,me:null,teams:h?[op,me]:[me,op]});const S=[];let inOwn=false,w=null;const how={};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,o=M.ball.own;if(M.phase!=="play"){inOwn=false;w=null;continue}
  if(o&&o.t!==h&&!o.gk){const u=cU(o.t,o.x);if(u<.33)inOwn=true;else if(u>.5&&inOwn){inOwn=false;const D=M.ps.filter(q=>q.t===h&&!q.gk&&!q.red),k=M.kick&&M.kick.by===o.id?"":"";w={t:M.clock,b:D.filter(q=>cU(o.t,q.x)<u).map(q=>q.id),nx:0};const l=M.log.filter(e=>e.type==="kick"&&e.tm===o.t).slice(-1)[0];const m=l&&M.clock-l.t<2.2&&l.to!==undefined?l.k:"몰고";how[m]=(how[m]||0)+1}}else if(o&&o.t===h)inOwn=false,w=null;
  if(w){const dt=M.clock-w.t;if(dt>3){w=null;continue}if(dt>=w.nx){w.nx+=.25;const sg=Math.sign(cOX(h)-CFD.X0-(CFD.X1-CFD.X0)/2);for(const id of w.b){const q=M.ps.find(q=>q.id===id);if(!q||q.red)continue;S.push([w.nx,q.br.mode,q.vx*sg/40,q.spr?1:0,q.sta,cHyp(q.goX-q.x,q.goY-q.y)/40,(cU(o?o.t:1-h,M.ball.x)-cU(1-h,q.x))*55])}}}}
 return{pr,S,how}}
function reduce(R){const out=[];for(const pr of [1,2]){const Z=R.filter(r=>r.pr===pr),A=Z.flatMap(r=>r.S),H={};for(const r of Z)for(const k in r.how)H[k]=(H[k]||0)+r.how[k];out.push(`\n압박 ${pr} 넘어온 방법 `+JSON.stringify(H));for(const [a,b] of [[0,1],[1,2],[2,3.1]]){const B=A.filter(s=>s[0]>a&&s[0]<=b),c={};for(const s of B)(c[s[1]]=c[s[1]]||[]).push(s);const av=(L,j)=>(L.reduce((s,e)=>s+e[j],0)/L.length);out.push(` ${a}~${b}초 (${(B.length/Z.length).toFixed(1)}): 우리 골 쪽 ${av(B,2).toFixed(1)}m/s 질주 ${(av(B,3)*100).toFixed(0)}% 공보다 ${av(B,6).toFixed(1)}m 앞 | `+Object.entries(c).sort((x,y)=>y[1].length-x[1].length).slice(0,7).map(([k,L])=>`${k} ${(L.length/B.length*100).toFixed(0)}%(${av(L,2).toFixed(1)}m/s 질주${(av(L,3)*100).toFixed(0)}% 목표 ${av(L,5).toFixed(0)}m)`).join(" · "))}}return out.join("\n")}
