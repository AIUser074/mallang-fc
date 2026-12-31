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


/* 대인HP가 내준 슛(중립·롱볼·게겐·피보 상대): 슈터를 맡은 사람이 얼마나 떨어져 있었고 왜 떨어졌나, 남는 한 명은 뭘 했나 */
function perMatch(i){const ST=mST(),OP=["중립","롱볼","게겐프레스","피보"],op=OP[i%4],ms=(typeof MMK!=="undefined"?MMK:"대인HP"),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),h=(i>>2)%2;
 cmNew({seed:620011+i*37,rec:true,me:null,teams:h?[mk(ms,"#fff"),mk(op,"#000")]:[mk(op,"#fff"),mk(ms,"#000")]});const t=h?0:1,H=[],E=[];let ln=0;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,G={x:cOX(t),y:CFD.GC};
  if(M.phase==="play"&&Math.round(M.clock*60)%6===0){const S=(M._mm||{})[t],A=M.ps.filter(q=>q.t!==t&&!q.gk&&!q.red),D=M.ps.filter(q=>q.t===t&&!q.gk&&!q.red);H.push({c:M.clock,own:M.ball.own?M.ball.own.id:-1,A:A.map(a=>{let m=null;if(S)for(const k in S.map)if(S.map[k]===a.id)m=D.find(d=>d.id==k);return{id:a.id,m:m?m.id:-1,d:m?cDist(m,a)/40:99,md:m?m.br.mode:"-",s:m?m.s:"-",gs:m?cDist(m,G)<cDist(a,G):false,nr:Math.min(...D.map(d=>cDist(d,a)))/40}}),cv:S?(d=>d?{md:d.br.mode,x:d.x,y:d.y,id:d.id}:null)(D.find(d=>d.id===S.cover)):null});if(H.length>60)H.shift()}
  for(;ln<M.log.length;ln++){const e=M.log[ln];if(e.type!=="kick"||e.k!=="s"||e.rs||e.tm===t)continue;const g=k=>{const f=H.find(q=>q.c>=e.t-k)||H[H.length-1];return f&&f.A.find(a=>a.id===e.p)},n=g(0),b=g(1),b2=g(2),f0=H[H.length-1];let got=0;for(let j=H.length-1;j>=0&&(H[j].own===e.p||H[j].own===-1&&got<.3);j--)got=e.t-H[j].c;if(!n)continue;
   E.push({e,op,n,b,b2,cv:f0.cv,got:+got.toFixed(1),d:Math.hypot(e.x-G.x,e.y-G.y)/40})}}
 return E.map(q=>({op:q.op,g:q.e.res==="goal"?1:0,xg:q.e.xg||0,n:q.n,b:q.b,b2:q.b2,cv:q.cv&&q.cv.md,got:q.got,d:q.d,t:+cmMT(CM,q.e.t).toFixed(1),i}))}
function reduce(R){const A=R.flat(),out=[];for(const op of ["중립","롱볼","게겐프레스","피보"]){const Z=A.filter(e=>e.op===op),N=R.length/4;const c={};for(const e of Z){const k=e.n.m<0?"맡은 사람 없음(남겨 둔 상대)":e.n.s!=="ok"?"맡은 사람 휘청":e.n.d>3&&e.b2&&e.b2.d>3?"2초 전부터 3m+ 떨어짐("+e.n.md+")":e.n.d>1.5&&!e.n.gs?"뒤에 처짐":e.n.d>1.5?"골문 쪽이지만 떨어짐":e.n.gs?"앞을 막고 있음":"붙었지만 뒤";(c[k]=c[k]||[]).push(e)}
  out.push(`\n== vs ${op} 슛 ${(Z.length/N).toFixed(1)} 골 ${(Z.reduce((s,e)=>s+e.g,0)/N).toFixed(2)}/경기 · 남는 한 명: `+Object.entries(Z.reduce((o,e)=>(o[e.cv]=(o[e.cv]||0)+1,o),{})).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>k+" "+Math.round(v/Z.length*100)+"%").join(" "));
  for(const [k,v] of Object.entries(c).sort((a,b)=>b[1].reduce((s,e)=>s+e.g,0)-a[1].reduce((s,e)=>s+e.g,0)))out.push(`  ${k}: 슛 ${(v.length/N).toFixed(2)} 골 ${(v.reduce((s,e)=>s+e.g,0)/N).toFixed(2)} 거리 ${(v.reduce((s,e)=>s+e.d,0)/v.length).toFixed(0)}m 공 잡은 뒤 ${(v.reduce((s,e)=>s+e.got,0)/v.length).toFixed(1)}초 · 예 `+v.filter(e=>e.g).slice(0,3).map(e=>e.i+"@"+e.t).join(" "))}return out.join("\n")}
