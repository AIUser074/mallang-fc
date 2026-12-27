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


const PRS=[["점유","버스"],["점유","중립"],["점유","카운터"],["점유","점유"]];
function perMatch(i){const [a,c]=PRS[i%4],k=i>>2,sw=k%2,ST=mST(),mk=(s,col)=>({name:s,color:col,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75,flat:75});
 cmNew({seed:731000+k*53,rec:true,me:null,teams:sw?[mk(c,"#fff"),mk(a,"#000")]:[mk(a,"#fff"),mk(c,"#000")]});const m=CM,A=sw?1:0,o={i:i%4,ps:[0,0],own:[0,0],th:[0,0,0],n:[0,0],sp:[[],[]],dead:0};let cur=null,t0=0;
 while(m.phase!=="end"){cmStep(1/60);const B=m.ball;if(m.phase!=="play")continue;const t=m.possTeam;if(t!=null)o.ps[t===A?0:1]+=1/60;const w=B.own||B.held;if(w)o.own[w.t===A?0:1]+=1/60;
  if(t===A){const u=cU(A,B.x);o.th[u<1/3?0:u<2/3?1:2]+=1/60}
  if(t!==cur){if(cur!=null)o.sp[cur===A?0:1].push(m.clock-t0);cur=t;t0=m.clock}}
 const st=cmMatchStats(m);for(const x of st){const s=x.t===A?0:1;o.pa=o.pa||[0,0];o.ok=o.ok||[0,0];o.sh=o.sh||[0,0];o.pa[s]+=x.s.pass||0;o.ok[s]+=x.s.passOk||0;o.sh[s]+=x.s.shot||0}o.g=[m.score[A],m.score[1-A]];return o}
function reduce(R){return PRS.map((p,j)=>{const r=R.filter(x=>x.i===j),n=r.length,S=(k,s)=>r.reduce((a,x)=>a+x[k][s],0),pc=k=>(S(k,0)/(S(k,0)+S(k,1))*100).toFixed(0),each=r.map(x=>x.ps[0]/(x.ps[0]+x.ps[1])*100).sort((a,b)=>a-b),av=s=>{const a=[].concat(...r.map(x=>x.sp[s]));return (a.reduce((q,v)=>q+v,0)/a.length).toFixed(2)},T=S("th",0)+S("th",1)+S("th",2);
 return `${p[0]} vs ${p[1]} (${n}): 점유율 ${pc("ps")}% (발밑만 ${pc("own")}%) 범위 ${each[0].toFixed(0)}~${each[n-1].toFixed(0)} 평균소유 ${av(0)}/${av(1)}초 패스 ${(S("pa",0)/n).toFixed(0)}/${(S("pa",1)/n).toFixed(0)} 성공 ${(S("ok",0)/S("pa",0)*100).toFixed(0)}/${(S("ok",1)/S("pa",1)*100).toFixed(0)}% 슛 ${(S("sh",0)/n).toFixed(1)}/${(S("sh",1)/n).toFixed(1)} 골 ${(S("g",0)/n).toFixed(2)}/${(S("g",1)/n).toFixed(2)} 소유 위치 자기/중원/상대 ${[0,1,2].map(q=>(S("th",q)/T*100).toFixed(0)).join("/")}`}).join("\n")}
