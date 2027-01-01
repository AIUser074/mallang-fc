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


/* 재시작: 받을 사람의 마크 거리별 첫 터치·4초 안 뺏김, 코너는 누가(맡은 수비·다른 수비·키퍼) 먼저 닿나 */
/* 코너를 차는 순간: 우리 선수가 어디 있나(박스·받으러·뒤), 상대가 위에 몇 명 남았나, 첫 터치, 10초 안 우리/상대 슛·골 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1881000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const E=[];let c=null;const S=[0,0];
 while(CM.phase!=="end"){const M=CM,k=M.log.length;cmStep(1/60);
  for(let j=k;j<M.log.length;j++){const e=M.log[j];if(c&&M.clock-c.t<10){if(e.type==="goal")c[e.tm===c.tm?"g":"ga"]=1;if(e.type==="kick"&&e.k==="s"&&!e.rs)c[e.tm===c.tm?"s":"sa"]++}if(e.type==="goal")S[e.tm]++;
   if(e.type==="kick"&&e.rs==="ck"){const G=cGX(e.tm),inb=q=>Math.abs(q.x-G)<CFD.BOXD&&Math.abs(q.y-CFD.GC)<CFD.BOXH,us=cmField(e.tm).filter(q=>!q.red&&q.id!==e.p),th=cmField(1-e.tm).filter(q=>!q.red),d=q=>Math.abs(q.x-G)/40;
    c={tm:e.tm,t:M.clock,k:e.k,p:e.p,sp:M.teams[e.tm].tac.setp??1,rs:M.teams[e.tm].tac.rest??1,nb:us.filter(inb).length,db:th.filter(inb).length,sh:us.filter(q=>!inb(q)&&d(q)<22).length,bk:us.filter(q=>d(q)>=22).length,up:th.filter(q=>d(q)>=22).length,upb:us.map(d).sort((a,b)=>a-b).map(x=>x.toFixed(0)).join("/"),thd:th.map(d).sort((a,b)=>a-b).map(x=>x.toFixed(0)).join("/"),f:null,s:0,sa:0,g:0,ga:0,gk:M.teams[1-e.tm].gk.id};E.push(c)}}
  if(c&&!c.f&&M.clock>c.t+.05){const B=M.ball,l=B.own||B.held||(B.last&&B.last.id!==c.p?B.last:null);if(M.phase==="restart")c.f="out";else if(l&&l.id!==c.p)c.f=l.t===c.tm?"us":l.id===c.gk?"gk":"def"}}
 return{E,S}}
function reduce(R){const A=[].concat(...R.map(r=>r.E)),o=[],m=(q,f)=>q.reduce((a,e)=>a+f(e),0)/Math.max(1,q.length);o.push(`${R.length}경기 골 ${m(R,r=>r.S[0]+r.S[1]).toFixed(2)} 코너 ${(A.length/R.length).toFixed(1)}/경기`);
 const row=(n,q)=>q.length>9&&o.push(`${n} n=${q.length} | 박스 우리 ${m(q,e=>e.nb).toFixed(2)} 상대 ${m(q,e=>e.db).toFixed(2)} · 주변 ${m(q,e=>e.sh).toFixed(2)} · 뒤에 우리 ${m(q,e=>e.bk).toFixed(2)} 상대 남김 ${m(q,e=>e.up).toFixed(2)} | 첫터치 `+["us","def","gk","out"].map(f=>(m(q,e=>e.f===f?1:0)*100).toFixed(0)).join("/")+` | 10초 슛 ${m(q,e=>e.s).toFixed(2)} 골 ${(m(q,e=>e.g)*100).toFixed(1)}% 피슛 ${m(q,e=>e.sa).toFixed(2)} 실점 ${(m(q,e=>e.ga)*100).toFixed(1)}%`);
 row("전체",A);row("띄움",A.filter(e=>e.k!=="g"));row("짧게",A.filter(e=>e.k==="g"));for(const v of [0,1,2])row("코너 지시"+v,A.filter(e=>e.sp===v));for(const v of [0,1,2])row("남기기"+v,A.filter(e=>e.rs===v));for(const n of [0,1,2,3])row("상대가 위에 "+n+"명",A.filter(e=>e.up===n));A.slice(0,8).forEach(e=>o.push(`  골라인에서 우리 ${e.upb} 상대 ${e.thd}`));return o.join("\n")}
