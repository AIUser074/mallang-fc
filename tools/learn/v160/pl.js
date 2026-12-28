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
function perMatch(i){const ST=mST(),mk=(s,col)=>({name:s,color:col,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75,flat:75});const P=[];const opp=(typeof OPP!=="undefined"?OPP:"중립");cmNew({seed:731000+i*53,rec:true,me:null,teams:[mk("점유","#fff"),mk(opp,"#000")]});const m=CM;let n=0,op=[];
 while(m.phase!=="end"){const pl=m.phase==="play";cmStep(1/60);
  for(;n<m.log.length;n++){const e=m.log[n];if(e.type!=="kick"||e.tm!==0||e.k!=="g"||e.rs||e.tx==null||!pl)continue;const f={x:e.x,y:e.y},p=m.ps.find(q=>q.id===e.p);if(!p)continue;const near=Math.min(...m.ps.filter(q=>q.t===1&&!q.gk&&!q.red).map(q=>cDist(q,f)))/40;
   const [ps,o,l]=psOf(0,f,{x:e.tx,y:e.ty});let out=[],sup=0;for(const q of cmField(0)){if(q===p||cmIsOff(q))continue;const [a,b,d]=psOf(0,f,q);if(d<110||d>900)continue;out.push([a,d/40,(q.x-f.x)*cSg(0)/40])}
   op.push({e,t:m.clock,r:{ps,o:o/40,l:l/40,near,u:cU(0,f.x),dx:(e.tx-e.x)*cSg(0)/40,gk:p.gk?1:0,ot:e.ot?1:0,n9:out.filter(x=>x[0]>.88).length,n8:out.filter(x=>x[0]>.75).length,b:Math.max(0,...out.map(x=>x[0])),nf:out.length}})}
  for(let k=op.length-1;k>=0;k--){const q=op[k],w=m.ball.own||m.ball.held;if(w&&(w.id!==q.e.p||m.clock-q.t>1)&&m.clock-q.t>.05||m.phase!=="play"||m.clock-q.t>4){q.r.ok=w&&m.phase==="play"?(w.t===0?1:0):(m.phase!=="play"?(m.rs&&m.rs.t===0?1:0):0);if(w&&m.phase==="play"&&w.t===0){q.w=w;}q.r.out=m.phase!=="play"?1:0;q.r.res=q.e.res||"";P.push(q.r);op.splice(k,1)}}}
 return P}
function reduce(R){const a=[].concat(...R),N=R.length,o=[],F=a.filter(x=>!x.ok),pc=(b)=>b.length?((1-b.reduce((s,x)=>s+x.ok,0)/b.length)*100).toFixed(0):"-",av=(b,k)=>(b.reduce((s,x)=>s+x[k],0)/(b.length||1)).toFixed(2);
 o.push(`땅볼 ${(a.length/N).toFixed(1)} 실패 ${(F.length/N).toFixed(1)} (${pc(a)}%) 예상실패 ${((1-+av(a,"ps"))*100).toFixed(0)}%`);
 const T=(nm,f)=>{const b=a.filter(f),g=b.filter(x=>!x.ok);o.push(`${nm}: ${(b.length/N).toFixed(1)}/경기 실패율 ${pc(b)}% 예상 ${((1-+av(b,"ps"))*100).toFixed(0)}% 전체 실패의 ${(g.length/F.length*100).toFixed(0)}%`)};
 T("압박 <1.5m",x=>x.near<1.5);T("1.5-3",x=>x.near>=1.5&&x.near<3);T("3+",x=>x.near>=3);T("자기3rd",x=>x.u<.333);T("중원",x=>x.u>=.333&&x.u<.667);T("상대3rd",x=>x.u>=.667);T("원터치",x=>x.ot);T("앞",x=>x.dx>x.l*.5);T("옆",x=>Math.abs(x.dx)<=x.l*.5);T("뒤",x=>x.dx<-x.l*.5);T("<8m",x=>x.l<8);T("8-14",x=>x.l>=8&&x.l<14);T("14+",x=>x.l>=14);
 T("A 위험선택(ps<.75, 안전한 곳 있음)",x=>x.ps<.75&&x.n9>0);T("A2 (.75-.88, 안전 있음)",x=>x.ps>=.75&&x.ps<.88&&x.n9>0);T("B 줄 곳 없음(n9=0)",x=>x.n9===0&&x.ps<.88);T("C 안전한데 실패(ps>=.88)",x=>x.ps>=.88);
 for(const k of [0,1,2,3,4])T("안전한 동료 "+k,x=>x.n9===k);
 const r={};for(const x of F)r[x.res+(x.out?"/out":"")]=(r[x.res+(x.out?"/out":"")]||0)+1;o.push(JSON.stringify(r));return o.join("\n")}