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


/* 키퍼가 찬 공 전부: 상황(골킥/손/발) · 종류 · 첫 터치 누구 · 받을 사람 주변 수비 · 10초 안 실점 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1301000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const nm=i%2?PP:[PP[1],PP[0]];
 const E=[],P=[],nd=(t,x)=>Math.min(30,...CM.ps.filter(q=>q.t!==t&&!q.gk&&!q.red).map(q=>cDist(q,x)/40));let held={};
 while(CM.phase!=="end"){const M=CM,k=M.log.length;const hs={};for(const T of M.teams)hs[T.gk.id]=T.gk.kst;const ow=M.ball.own,ot=ow;cmStep(1/60);
  for(let j=k;j<M.log.length;j++){const e=M.log[j];if(e.type==="goal")for(const r of E)if(e.t-r.t<10&&!r.g)r.g=e.tm===r.tm?1:-1;if(e.type!=="kick")continue;const p=M.ps.find(q=>q.id===e.p);if(!p||!p.gk)continue;let to=null,bd=1e9;if(e.tx!=null)for(const q of M.ps)if(q.t===p.t&&q!==p&&!q.red){const d=cHyp(q.x-e.tx,q.y-e.ty);if(d<bd){bd=d;to=q}}
   const r={i,t:e.t,mt:+cmMT(M).toFixed(1),tm:p.t,tac:nm[p.t],id:p.id,rs:e.rs||(hs[p.id]?"손":"발"),k:e.k,n0:+nd(p.t,p).toFixed(1),L:e.tx==null?null:+(cHyp(e.tx-e.x,e.ty-e.y)/40).toFixed(1),dx:e.tx==null?null:+((e.tx-e.x)*cSg(p.t)/40).toFixed(1),r0:e.tx==null?null:+nd(p.t,{x:e.tx,y:e.ty}).toFixed(1),bd:e.tx==null?null:+(bd/40).toFixed(1),ps:e.ps??null,x:e.x,y:e.y,tx:e.tx,ty:e.ty,f:null,g:0,v:e.v,vz:e.vz};E.push(r);P.push(r)}
  const w=M.ball.own;for(let j=P.length-1;j>=0;j--){const r=P[j];if(M.clock-r.t<.06)continue;if(M.phase!=="play"){r.f=M.phase==="goal"?"골":"나감";P.splice(j,1);continue}if(w&&!(w.id===r.id&&M.clock-r.t<.4)){r.f=w.id===r.id?"자기":w.t===r.tm?"우리":"상대";r.ft=+(M.clock-r.t).toFixed(1);r.fd=+(cHyp(w.x-r.x,w.y-r.y)/40).toFixed(1);P.splice(j,1)}}}
 return E}
function reduce(R){const A=[].concat(...R),o=["키퍼 킥 "+(A.length/R.length).toFixed(1)+"/경기"],g={};for(const r of A){const k=r.rs+" "+r.k;(g[k]=g[k]||[]).push(r)}for(const k of Object.keys(g).sort((a,b)=>g[b].length-g[a].length)){const q=g[k],pc=f=>(q.filter(f).length/q.length*100).toFixed(0)+"%",av=x=>{const z=q.map(r=>r[x]).filter(v=>v!=null);return z.length?(z.reduce((a,b)=>a+b,0)/z.length).toFixed(1):"-"};o.push(`${k}: ${(q.length/R.length).toFixed(2)}/경기 우리 ${pc(r=>r.f==="우리")} 상대 ${pc(r=>r.f==="상대")} 나감 ${pc(r=>r.f==="나감")} · 길이 ${av("L")} 받을 자리 수비 ${av("r0")}m · 키퍼 옆 수비 ${av("n0")}m · 10초 실점 ${pc(r=>r.g<0)}`)}return o.join("\n")}
