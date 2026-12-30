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


/* 필드 선수 패스 중 '뻔히 막힌 길': 차는 순간 수비가 공 길 0.8m 안·받을 사람보다 앞. 공이 그 사람에게 닿기까지 시간, 선수가 예상한 성공률, 본 지 얼마나 됐나 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1327000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const E=[],P=[];
 while(CM.phase!=="end"){const M=CM,k=M.log.length;const pre=M.ball.own;const pos={};for(const q of M.ps)pos[q.id]=[q.x,q.y];cmStep(1/60);
  for(let j=k;j<M.log.length;j++){const e=M.log[j];if(e.type!=="kick"||e.rs||e.tx==null||!(e.k==="g"||e.k==="t"))continue;const p=M.ps.find(q=>q.id===e.p);if(!p||p.gk)continue;const L=cHyp(e.tx-e.x,e.ty-e.y)||1,ux=(e.tx-e.x)/L,uy=(e.ty-e.y)/L;let b=null;for(const q of M.ps){if(q.t===p.t||q.red)continue;const [x,y]=pos[q.id],al=(x-e.x)*ux+(y-e.y)*uy,la=Math.abs((x-e.x)*-uy+(y-e.y)*ux);if(al>10&&al<L-30&&la<32&&(!b||al<b.al))b={al,la,id:q.id,gk:q.gk?1:0}}
   const sp=cHyp(M.ball.vx,M.ball.vy)||1,off=Math.atan2(ux*M.ball.vy-uy*M.ball.vx,ux*M.ball.vx+uy*M.ball.vy);
   const r={i,t:M.clock,mt:+cmMT(M).toFixed(1),tm:p.t,id:p.id,k:e.k,L:+(L/40).toFixed(1),bk:(e.tx-e.x)*cSg(p.t)<-40?1:0,ps:e.ps??null,b:b?{al:+(b.al/40).toFixed(1),la:+(b.la/40).toFixed(2),id:b.id,gk:b.gk}:null,near:+(Math.min(...M.ps.filter(q=>q.t!==p.t&&!q.red&&!q.gk).map(q=>cHyp(pos[q.id][0]-e.x,pos[q.id][1]-e.y)))/40).toFixed(1),tp:+cmPassP(p.t,{x:e.x,y:e.y},{x:e.tx,y:e.ty},cmSafeFar(p.t,{x:e.x,y:e.y},{x:e.tx,y:e.ty},sp),cmOpenAt(p.t,{x:e.x,y:e.y},{x:e.tx,y:e.ty},sp),0,cPressure(p)).toFixed(2),fc:b?+(((pos[b.id][0]-e.x)*p.dir.x+(pos[b.id][1]-e.y)*p.dir.y)/(cHyp(pos[b.id][0]-e.x,pos[b.id][1]-e.y)||1)).toFixed(2):null,ot:e.ot||0,off:+(off*57.3).toFixed(0),u:+cU(p.t,e.x).toFixed(2),f:null};E.push(r);P.push(r)}
  const w=M.ball.own;for(let j=P.length-1;j>=0;j--){const r=P[j];if(M.clock-r.t<.05)continue;if(M.phase!=="play"){r.f="나감";P.splice(j,1);continue}if(w&&!(w.id===r.id)){r.f=w.t===r.tm?"우리":"상대";r.by=w.id;r.ft=+(M.clock-r.t).toFixed(2);P.splice(j,1)}}}
 return E}
function reduce(R){const A=[].concat(...R).filter(r=>r.f),o=[],pc=(q,f)=>q.length?(q.filter(f).length/q.length*100).toFixed(0)+"%":"-",N=R.length;const row=(n,q)=>o.push(`${n}: ${(q.length/N).toFixed(1)}/경기 상대에게 ${pc(q,r=>r.f==="상대")} · 예상 성공 ${(q.filter(r=>r.ps!=null).reduce((s,r)=>s+r.ps,0)/Math.max(1,q.filter(r=>r.ps!=null).length)).toFixed(2)} · 실제 자리로 계산 ${(q.reduce((s,r)=>s+r.tp,0)/Math.max(1,q.length)).toFixed(2)} · 원터치 ${pc(q,r=>r.ot)} · 막은 수비가 시야 밖 ${pc(q,r=>r.fc!=null&&r.fc<-.15)} · 차고 6도+ 빗나감 ${pc(q,r=>Math.abs(r.off)>6)} · 붙은 수비 2m 안 ${pc(q,r=>r.near<2)}`);
 row("전체 땅볼·스루",A);const B=A.filter(r=>r.b);row("찰 때 길 막힘(0.8m)",B);for(const [a,b] of [[0,1.2],[1.2,2.5],[2.5,5],[5,40]])row(`  막은 수비가 ${a}~${b}m 앞`,B.filter(r=>r.b.al>=a&&r.b.al<b));for(const k of ["g","t"])row("  종류 "+k,B.filter(r=>r.k===k));row("  원터치",B.filter(r=>r.ot));row("  뒤로",B.filter(r=>r.bk));row("  0.4m 안 정통",B.filter(r=>r.b.la<.4));
 const D=B.filter(r=>r.f==="상대"&&r.by===r.b.id);row("막고 있던 바로 그 수비가 잡음",D);const pt={};return o.join("\n")}
