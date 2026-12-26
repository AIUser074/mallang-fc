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
 const A=[];let cur=null,kid=-1;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,B=M.ball;
  if(cur){const el=M.clock-cur.t0;if(el>=cur.nx){cur.nx+=.2;cur.tr.push(M.ps.map(p=>[p.id,p.br&&p.br.mode,+(cHyp(p.x-cur.pl.x,p.y-cur.pl.y)/40).toFixed(1),+(cHyp(p.x-B.x,p.y-B.y)/40).toFixed(1),+(B.z/40).toFixed(1),p.t]))}const f=M.ps.map(p=>cHyp(p.x-cur.pl.x,p.y-cur.pl.y));f.forEach((d,ii)=>{if(el>.3&&d<cur.mn[ii])cur.mn[ii]=d});
   const end=B.own||M.phase!=="play"||B.kickId!==kid,land=B.kickId===kid&&!B.own&&!B.held&&M.phase==="play"&&(B.z<=1&&el>.3);if(end||land){const T=cur.pl.t;let best=null;M.ps.forEach((p,ii)=>{if(p.red||p.gk||!cur.p0[ii])return;const need=Math.max(0,cHyp(cur.p0[ii][0]-cur.pl.x,cur.p0[ii][1]-cur.pl.y)-20);if(need<cmSpeed(p)*1.25*Math.max(0,T-.55)){if(!best||need<best.need)best={ii,need,d:f[ii]/40,mn:cur.mn[ii]/40,same:p.t===cur.by}}});
    const near=M.ps.filter(p=>!p.red&&!p.gk).reduce((s,p)=>Math.min(s,cHyp(p.x-B.x,p.y-B.y)),1e9)/40;
    A.push({k:cur.k,T,land:land&&!B.own?1:0,can:best?1:0,d:best&&best.d,tr:best&&land&&!B.own&&f[best.ii]>80&&cur.k==='l'?(best.same?'우리 ':'상대 ')+cur.tr.map(t=>t[best.ii]?'z'+t[best.ii][4]+' '+t[best.ii][1]+' 낙'+t[best.ii][2]+' 공'+t[best.ii][3]:'').join(' | '):null,back:best&&best.d-best.mn>1.5?1:0,same:best&&best.same?1:0,near});cur=null}}
  if(M.kick&&B.kickId!==kid){kid=B.kickId;cur=null;if(!B.own&&B.vz>250&&M.kick.kind!=="s"){const Q=cmBallPath();cur={k:M.kick.kind,by:M.kick.by.t,t0:M.clock,pl:{x:Q.land.x,y:Q.land.y,t:Q.land.t},p0:M.ps.map(p=>[p.x,p.y]),mn:M.ps.map(()=>1e9),tr:[],nx:0}}}
 }return A}
function reduce(R){const n=R.length,A=[].concat(...R),o=[];for(const k of ["x","l"]){const q=A.filter(a=>a.k===k),z=q.filter(a=>a.can),l=z.filter(a=>a.land);o.push(`${k}: 뜬 공 ${(q.length/n).toFixed(1)}/경기 · 제때 갈 수 있던 선수 있음 ${(z.length/n).toFixed(1)} · 그냥 떨어짐 ${(l.length/z.length*100).toFixed(0)}% · 떨어질 때 그 선수 ${(l.reduce((s,x)=>s+x.d,0)/l.length).toFixed(1)}m, 2m+ ${(l.filter(x=>x.d>2).length/z.length*100).toFixed(0)}% · 갔다가 벗어남 ${(l.filter(x=>x.back).length/z.length*100).toFixed(0)}% · 가장 가까운 누구든 ${(q.filter(a=>a.land).reduce((s,x)=>s+x.near,0)/q.filter(a=>a.land).length).toFixed(1)}m`)}o.push(...A.filter(a=>a.tr).slice(0,5).map(a=>a.tr));return o.join("\n")}
