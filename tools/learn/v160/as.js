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


/* 점유 vs 중립: 소유가 끝나는 방식 */
function psOf(t,f,g,q){const l=cHyp(g.x-f.x,g.y-f.y),v0=gPassV(l,clamp(l*(CFK+.68),560,1150)),op=cmOpenAt(t,f,g,v0);return [cmPassP(t,f,g,cmSafeFar(t,f,g,v0),op,0,0),op,l]}
function perMatch(i){const ST=mST(),mk=(s,col)=>({name:s,color:col,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75,flat:75});cmNew({seed:731000+i*53,rec:true,me:null,teams:[mk("점유","#fff"),mk("중립","#000")]});const m=CM;let n=0;const c={};const add=k=>c[k]=(c[k]||0)+1;
 while(m.phase!=="end"){const pl=m.phase==="play";const pre=m.supC&&m.supC[0]?m.supC[0]:null;const own=m.ball.own;const S={};for(const q of m.ps)S[q.id]=[q.br.mode,q.br.run?1:0,q.br.supT0>m.clock?1:0,cmRest(0).has(q)?1:0,q.br.supOwn];cmStep(1/60);
  for(;n<m.log.length;n++){const e=m.log[n];if(e.type!=="kick"||e.tm!==0||e.k!=="g"||e.rs||e.tx==null||!pl)continue;const f={x:e.x,y:e.y},p=m.ps.find(q=>q.id===e.p);if(!p||p.gk)continue;const near=Math.min(...m.ps.filter(q=>q.t===1&&!q.gk&&!q.red).map(q=>cDist(q,f)));if(near>170)continue;let k=0;for(const q of cmField(0))if(q!==p&&psOf(0,f,q)[0]>.88)k++;const z=k===0?"0:":"1+:";add(z+"n");
   if(!pre||(pre.own??pre.ow)!==p.id){add(z+"배정 없음/딴사람");continue}add(z+"배정"+pre.ids.length);for(const id of pre.ids){const s=S[id];add(z+" 배정된 "+(s[0]==="show"?"show":s[1]?"run":s[0]==="support"?(s[2]?"반응대기":"support딴일"):s[0]))}
   for(const q of cmField(0))if(q!==p&&!pre.ids.includes(q.id))add(z+" 미배정 "+(S[q.id][3]?"rest ":"")+(S[q.id][1]?"run":S[q.id][0]))}}
 return c}
function reduce(R){const c={};for(const r of R)for(const k in r)c[k]=(c[k]||0)+r[k];return ["0:","1+:"].map(z=>z+Object.entries(c).filter(x=>x[0].startsWith(z)).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k.slice(z.length)+" "+(v/c[z+"n"]).toFixed(2)).join(" · ")).join("\n")}