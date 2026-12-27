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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:691000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});
 const S=[];let c=null;const cs=[];let L=0,lastK=[null,null];
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,B=M.ball;
  if(c){const el=M.clock-c.t0;if(el>=c.nx&&el<1.6){c.nx+=.15;c.tr.push(`${el.toFixed(2)}:공${((c.gx-B.x)*c.sg/40).toFixed(0)},${((B.y-CFD.GC)/40).toFixed(1)},z${(B.z/40).toFixed(1)} 키${((c.gx-c.K.x)*c.sg/40).toFixed(1)},${((c.K.y-CFD.GC)/40).toFixed(1)}s${c.K.kst}${c.K.ksv?"*":""}${c.K.leave===B.kickId?"보냄":""}`)}if(el>1.6||M.phase!=="play"){c.end=M.phase;c=null}}
  for(;L<M.log.length;L++){const e=M.log[L];if(e.type==="goal"&&S.length&&M.clock-S[S.length-1].t0<3)S[S.length-1].goal=1;
   if(e.type==="kick"){const p=M.ps.find(q=>q.id===e.p);if(!p)continue;if(p.gk)lastK[p.t]={t:M.clock,k:e.k,u:cU(p.t,p.x)};if(e.k==="s"){const gx=cGX(p.t),d=cHyp(p.x-gx,p.y-CFD.GC)/40;if(d<18)continue;const K=M.teams[1-p.t].gk;const l=lastK[1-p.t];if(c)c=null;c={t0:M.clock,nx:0,gx,sg:cSg(p.t),K,d:+d.toFixed(1),pg:e.pg0,ky:+((K.y-CFD.GC)/40).toFixed(1),mv:K.mv,lk:l?+(M.clock-l.t).toFixed(1)+l.k:"-",tr:[]};S.push(c)}}}}
 return S.map(s=>{delete s.K;return s})}
function reduce(R){const A=[].concat(...R),o=[],n=A.length;o.push(`18m+ ${n} |ky|>3m ${A.filter(s=>Math.abs(s.ky)>3).length} 예상 ${(A.filter(s=>Math.abs(s.ky)>3).reduce((s,x)=>s+(x.pg||0),0)).toFixed(1)}골 실제 ${A.filter(s=>Math.abs(s.ky)>3&&s.goal).length} · 나머지 예상 ${(A.filter(s=>Math.abs(s.ky)<=3).reduce((s,x)=>s+(x.pg||0),0)).toFixed(1)} 실제 ${A.filter(s=>Math.abs(s.ky)<=3&&s.goal).length}`);
 const lk={};A.filter(s=>Math.abs(s.ky)>3).forEach(s=>{const k=s.lk==="-"?"-":parseFloat(s.lk)<3?"키퍼 킥 3초 안":"그외";lk[k]=(lk[k]||0)+1});o.push(JSON.stringify(lk));
 A.filter(s=>Math.abs(s.ky)>3).slice(0,14).forEach(s=>o.push(`d${s.d} pg${s.pg} 킥후${s.lk} mv${s.mv} ${s.goal?"골":""} `+s.tr.join(" | ")));return o.join("\n")}
