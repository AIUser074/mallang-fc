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


const OPS=["점유","게겐프레스","카운터","피보","롱볼","버스","중립","대인HP"];
function perMatch(i){const who=["버스","중립","카운터"][i%3],j=Math.floor(i/3),o=OPS[j%8],sw=(j>>3)%2,ST=mST(),mk=(k,l,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:l,flat:l}),A=mk(who,65,"#fff"),B=mk(o,70,"#000");
 cmNew({seed:221000+j*17,rec:true,me:null,teams:sw?[B,A]:[A,B]});const w=sw?1:0,S=[];let L=0,pt=-1,pT=0,pU=0,pRs=0,lastRs=-9;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,ow=M.ball.own||M.ball.held;if(M.phase==="restart")lastRs=M.clock;if(ow&&ow.t!==pt){pt=ow.t;pT=M.clock;pU=cU(ow.t,ow.x);pRs=M.clock-lastRs<1.5?1:0}
  for(;L<M.log.length;L++){const e=M.log[L];if(e.type==="kick"&&e.k==="s"){const p=M.ps.find(q=>q.id===e.p);if(!p)continue;const t=p.t,B0=M.ball,G={x:cGX(t),y:CFD.GC},d=cDist(p,G)/40;
    let how="운반·기타";for(let k=L-1;k>=0&&M.clock-M.log[k].t<3.2;k--){const q=M.log[k];if(q.type==="kick"&&q.p!==e.p){const tq=M.ps.find(z=>z.id===q.p);if(tq&&tq.t!==t){how=q.clr||q.k==="x"?"상대 걷어낸 공":"상대 패스 끊음";break}how=q.k==="s"?"리바운드":q.k==="t"?"스루":q.k==="l"||q.k==="lt"?"롱볼":q.k==="c"?"크로스":"짧은 패스";break}if(q.type==="kick"&&q.p===e.p&&q.k==="s"){how="리바운드";break}if(q.type==="skill"&&q.p===e.p&&q.res==="beat"){how="개인기";break}if(q.type==="turn"&&q.p===e.p&&q.ok){how="개인기";break}}
    const df=M.ps.filter(q=>q.t!==t&&!q.gk&&!q.red),bh=df.filter(q=>Math.abs(q.x-G.x)<Math.abs(p.x-G.x)).length,nr=Math.min(...df.map(q=>cDist(q,p)))/40;S.push({s:t!==w?1:0,d,how,bh,nr,po:M.clock-pT,pu:pU,rs:pRs,pg:e.pg||0,t:M.clock,g:0})}
   if(e.type==="goal"&&S.length){const z=S[S.length-1];if(e.t-z.t<4)z.g=1}}}
 return{who,S}}
function reduce(R){const o=[];for(const w of ["버스","중립","카운터"]){const X=R.filter(r=>r.who===w),n=X.length,S=[].concat(...X.map(r=>r.S)).filter(s=>s.s),c=(k,f)=>{const m={};for(const s of S){const v=f(s);(m[v]||(m[v]=[0,0]));m[v][0]++;m[v][1]+=s.g}o.push("  "+k+": "+Object.entries(m).sort((a,b)=>b[1][1]-a[1][1]).map(([v,a])=>`${v} ${(a[0]/n).toFixed(2)}→${(a[1]/n).toFixed(2)}`).join(" · "))};
  o.push(`${w} n${n} 허용슛 ${(S.length/n).toFixed(1)} 골 ${(S.reduce((s,x)=>s+x.g,0)/n).toFixed(2)}`);c("직전",s=>s.how);c("거리",s=>s.d<8?"0-8":s.d<12?"8-12":s.d<16?"12-16":"16+");c("공뒤 수비",s=>s.bh);c("공격 시작",s=>s.rs?"재시작":s.pu>.6?"높은 탈환":s.pu>.35?"중원":"자기 진영");c("소유시간",s=>s.po<3?"0-3":s.po<7?"3-7":s.po<15?"7-15":"15+");c("가장 가까운 수비",s=>s.nr<1?"<1m":s.nr<2?"1-2":s.nr<3.5?"2-3.5":"3.5+")}return o.join("\n")}
