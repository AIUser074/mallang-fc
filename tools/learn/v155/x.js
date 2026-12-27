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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:241000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});const D=[];let L=0,c=null,pz=0,W=null;CM._optHook=(p,o)=>{W={c:CM.clock,p:p.id,o:o.slice(0,4).map(x=>x.sc.toFixed(2)+(x.kk||x.bp&&("bp"+x.bp.k)||(x.cl||x.clr?"clr":x.carry?"carry":x.drv?"drv":"?"))).join(" ")}};
 while(CM.phase!=="end"){const pb=CM.ball.z;cmStep(1/60);const M=CM,B=M.ball;
  if(c){const w=B.own||B.held;if(w&&M.clock>c.t+.05){c.r=w.t===c.tm?"우리":"상대";c.dt=M.clock-c.t;D.push(c);c=null}else if(M.phase!=="play"){c.r="아웃";D.push(c);c=null}}
  for(;L<M.log.length;L++){const e=M.log[L];if(e.type!=="kick"&&e.type!=="clear"&&e.type!=="aerial")continue;const p=M.ps.find(q=>q.id===e.p);if(!p)continue;if(e.type==="kick"&&e.k!=="x"&&!e.clr){if(c){c.r=p.t===c.tm?"우리":"상대";D.push(c);c=null}continue}
   if(e.type==="kick"&&!p.gk){let near=1e9,n2=0;for(const q of M.ps)if(q.t!==p.t&&!q.red){const d=cDist(p,q)/40;near=Math.min(near,d);if(d<3)n2++}if(c)D.push(c);c={t:M.clock,tm:p.t,u:cU(p.t,p.x),z:pb/40,near,n2,clr:e.clr||0,how:null,v:e.v/40,vz:(e.vz||0)/40,w:e.clr&&W&&W.p===p.id?W.o:null}}
   if(e.type==="clear"&&c)c.how=e.how}}
 return D}
function reduce(R){const A=[].concat(...R),n=R.length*2,o=[],g={};A.forEach(d=>{const k=(d.clr?"발 걷어내기":d.z>.7?"머리":"발 낮은공")+(d.how?"/"+d.how:"")+(d.vz<1?" 떨굼":"")+" | "+(d.near<1.5?"붙음":d.near<3?"3m안":"혼자");(g[k]=g[k]||[]).push(d)});o.push("팀당 "+(A.length/n).toFixed(1));Object.entries(g).sort((a,b)=>b[1].length-a[1].length).slice(0,22).forEach(([k,q])=>{const f=r=>(q.filter(x=>x.r===r).length/q.length*100).toFixed(0);o.push(`${k}: ${(q.length/n).toFixed(2)} 우리${f("우리")} 상대${f("상대")} 아웃${f("아웃")} u ${(q.reduce((s,x)=>s+x.u,0)/q.length).toFixed(2)} 진영>0.5 ${(q.filter(x=>x.u>.5).length/q.length*100).toFixed(0)}%`)});A.filter(d=>d.w&&d.u>.35).slice(0,14).forEach(d=>o.push(`u${d.u.toFixed(2)} near${d.near.toFixed(1)} ${d.r} | ${d.w}`));return o.join("\n")}
