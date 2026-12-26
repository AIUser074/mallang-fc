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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:391000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});
 const S=[],A=[];let L=0,cur=null,kid=-1;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,B=M.ball;
  for(;L<M.log.length;L++){const e=M.log[L];if(e.type==="kick"&&e.k==="s"){const p=M.ps.find(q=>q.id===e.p);if(!p)continue;const t=p.t,G={x:cGX(t),y:CFD.GC},K=M.teams[1-t].gk,ah=M.ps.filter(q=>q.t!==t&&!q.gk&&!q.red&&(q.x-p.x)*cSg(t)>0&&cDist(q,G)<cDist(p,G)+20);let nr=1e9;for(const q of M.ps)if(q.t!==t&&!q.gk&&!q.red)nr=Math.min(nr,cDist(q,p));
    /* corridor: defenders who could cut a straight run to 9 m out */const T={x:G.x-cSg(t)*340,y:p.y+(G.y-p.y)*.6},L0=cDist(p,T);let cut=0;for(const q of M.ps)if(q.t!==t&&!q.gk&&!q.red&&(q.x-p.x)*cSg(t)>-20){const dx=T.x-p.x,dy=T.y-p.y,f=clamp(((q.x-p.x)*dx+(q.y-p.y)*dy)/(L0*L0||1),0,1),X={x:p.x+dx*f,y:p.y+dy*f};if(cDist(q,X)-40<f*L0*.95)cut++}
    S.push({u:cU(t,p.x),d:cDist(p,G)/40,pg:e.pg??null,chip:e.chip?1:0,chp:e.chp,ko:cDist(K,G)/40,t:M.clock,ls:M.score[t]<M.score[1-t]?1:0,ah:ah.length,cut,nr:nr/40,g:0,tm:t,pk:e.pk||0})}
   if(e.type==="goal"&&S.length&&M.clock-S[S.length-1].t<4)S[S.length-1].g=1}
  if(M.kick&&B.kickId!==kid){kid=B.kickId;cur=null;if(!B.own&&B.vz>250&&M.kick.kind!=="s"){const P=cmBallPath();cur={k:M.kick.kind,t0:M.clock,pl:{x:P.land.x,y:P.land.y,t:P.land.t},by:M.kick.by.t,ov:0,f:{},mx:0,seen:{}}}}
  if(cur){if(B.own||M.phase!=="play"||B.kickId!==kid){cur=null}else{cur.mx=Math.max(cur.mx,B.z);const el=M.clock-cur.t0;
    if(el>.35)for(const p of M.ps){if(p.red||p.gk)continue;if((p.br&&p.br.mode)==="chase"||(p.br&&p.br.mode)==="run-on"){const s=cur.seen[p.id]||(cur.seen[p.id]={mn:1e9,z:0,n:0});s.n++;const d=cHyp(p.x-B.x,p.y-B.y);if(d<s.mn){s.mn=d;s.z=B.z}}}
    if(B.z<=1&&el>.3||B.bnc){/* landed untouched */const fx=B.x,fy=B.y;let bd=1e9,wh=null;for(const p of M.ps){if(p.red||p.gk)continue;const d=cHyp(p.x-fx,p.y-fy);if(d<bd){bd=d;wh=p}}
      const ch=M.ps.filter(p=>!p.red&&!p.gk&&cur.seen[p.id]&&cur.seen[p.id].n>8);
      A.push({k:cur.k,T:el,mx:cur.mx/40,e:cHyp(fx-cur.pl.x,fy-cur.pl.y)/40,bd:bd/40,cd:ch.length?Math.min(...ch.map(p=>cHyp(p.x-fx,p.y-fy)))/40:null,ov:ch.filter(p=>cur.seen[p.id].mn<50&&cur.seen[p.id].z>85).length,out:fx<CFD.X0||fx>CFD.X1||fy<CFD.Y0||fy>CFD.Y1?1:0});cur=null}}}
 }return{S,A}}
function reduce(R){const n=R.length,S=[].concat(...R.map(r=>r.S)),A=[].concat(...R.map(r=>r.A)),o=[],f=(q,l)=>o.push(`${l}: ${(q.length/n).toFixed(2)}/경기 골 ${q.length?(q.reduce((s,x)=>s+x.g,0)/q.length*100).toFixed(1):"-"}% 예상 ${q.length?(q.reduce((s,x)=>s+(x.chip?x.chp:x.pg||0),0)/q.length*100).toFixed(1):"-"}%`);
 f(S,"슛 전체");f(S.filter(s=>s.u<.5),"자기 진영");f(S.filter(s=>s.u<.5&&s.chip),"  로빙");f(S.filter(s=>s.u<.5&&!s.chip&&s.ls&&s.t>210),"  210초+지는중");f(S.filter(s=>s.u<.5&&!s.chip&&!(s.ls&&s.t>210)),"  그외");
 f(S.filter(s=>s.d>22),"22m+");f(S.filter(s=>s.d>22&&s.chip),"  22+로빙");f(S.filter(s=>s.d>22&&!s.chip&&s.pg<.01),"  22+ 예상1%미만");f(S.filter(s=>s.pg!=null&&s.pg<.01&&!s.chip),"예상1%미만 전체");
 f(S.filter(s=>s.d>11&&s.cut===0),"11m+ 길 비었는데 슛");f(S.filter(s=>s.d>11&&s.cut===0&&s.nr>2),"  수비 2m밖");f(S.filter(s=>s.d>11&&s.ah===0),"11m+ 앞에 수비 0명");
 const a=(q,l)=>o.push(`${l}: ${(q.length/n).toFixed(1)}/경기 체공 ${(q.reduce((s,x)=>s+x.T,0)/q.length).toFixed(2)} 예측오차 ${(q.reduce((s,x)=>s+x.e,0)/q.length).toFixed(2)}m 가장가까운 ${(q.reduce((s,x)=>s+x.bd,0)/q.length).toFixed(1)}m 쫓던선수 ${(()=>{const z=q.filter(x=>x.cd!=null);return (z.reduce((s,x)=>s+x.cd,0)/z.length).toFixed(1)})()}m(${q.filter(x=>x.cd!=null).length}) 머리위로넘김 ${(q.filter(x=>x.ov).length/q.length*100).toFixed(0)}% 밖 ${(q.filter(x=>x.out).length/q.length*100).toFixed(0)}%`);
 for(const k of new Set(A.map(x=>x.k)))a(A.filter(x=>x.k===k),"그냥 떨어진 공 "+k);a(A.filter(x=>x.mx>3),"3m+ 높이");return o.join("\n")}
