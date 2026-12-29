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


/* 공 가진 선수가 수비 둘 사이를 몰고 지나간 순간: 두 수비가 그때·직전 1초에 뭘 하고 있었나 (모드, 상태, 속도, 태클·찌르기) */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:991000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});
 const E=[],H=[],last={};let car=null,t0=0;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,w=M.ball.own;if(M.phase!=="play"||!w||w.gk){H.length=0;car=null;continue}if(w!==car){car=w;t0=M.clock;H.length=0}
  const sp={};for(const q of M.ps)sp[q.id]=[q.x,q.y,cHyp(q.vx,q.vy)/40,q.br.mode,q.s,q.tkW?1:0,q.clCd>M.clock?1:0,q.tkCd>M.clock?1:0,q.ix*q.ix+q.iy*q.iy];H.push(sp);if(H.length>61)H.shift();
  if(cHyp(w.vx,w.vy)<80||M.clock-t0<.4||H.length<30)continue;const ux=w.vx/cHyp(w.vx,w.vy),uy=w.vy/cHyp(w.vx,w.vy);
  const side=M.ps.filter(q=>q.t!==w.t&&!q.gk&&!q.red).map(q=>{const dx=q.x-w.x,dy=q.y-w.y;return {q,al:dx*ux+dy*uy,la:dx*-uy+dy*ux}}).filter(o=>Math.abs(o.la)<120&&Math.abs(o.al)<60);
  const L=side.filter(o=>o.la<0).sort((a,b)=>b.la-a.la)[0],R=side.filter(o=>o.la>0).sort((a,b)=>a.la-b.la)[0];if(!L||!R)continue;const key=w.id;if(last[key]&&M.clock-last[key]<2)continue;last[key]=M.clock;
  const h0=H[0],k=o=>{const a=H.map(h=>h[o.q.id]).filter(Boolean),v=a.reduce((s,x)=>s+x[2],0)/a.length,mn=a.filter(x=>x[2]<1).length/a.length,lg=M.log.filter(e=>e.t>M.clock-1&&e.p===o.q.id&&(e.type==="poke"||e.type==="tackle")).length;return {id:o.q.id,md:o.q.br.mode,m0:a[0][3],s:o.q.s,s0:a.filter(x=>x[4]!=="ok").length/a.length,v,still:mn,la:Math.abs(o.la)/40,act:lg,cc:a[a.length-1][6],rk:0,in0:(()=>{/* 0.7초 전부터 지금까지, 공 가진 선수가 지나온 길 쪽으로 다가온 거리(m) */const h=H[Math.max(0,H.length-43)][o.q.id];if(!h)return 0;const w2=w,l0=Math.abs((h[0]-w2.x)*-uy+(h[1]-w2.y)*ux);return (l0-Math.abs(o.la))/40})(),stop:a.filter(x=>x[8]<.02).length/a.length}};
  E.push({t:+M.clock.toFixed(1),mt:+cmMT(M).toFixed(1),u:+cU(w.t,w.x).toFixed(2),cv:+(cHyp(w.vx,w.vy)/40).toFixed(1),n:H.length,a:k(L),b:k(R),id:w.id})}
 return E}
function reduce(R){const A=[].concat(...R),D=A.flatMap(e=>[e.a,e.b]),o=[],pc=(q,f)=>q.length?(q.filter(f).length/q.length*100).toFixed(0)+"%":"-";
 const sl=d=>d.still>.4,both=A.filter(e=>sl(e.a)&&sl(e.b)),one=A.filter(e=>sl(e.a)!==sl(e.b));o.push(`두 수비 사이 통과 경기당 ${(A.length/R.length).toFixed(1)} · 한 명 멈춤 ${pc(A,e=>one.includes(e))} · 둘 다 멈춤 ${pc(A,e=>both.includes(e))} (${(both.length/R.length).toFixed(2)}/경기)`);
 const nar=A.filter(e=>e.a.la+e.b.la<4),idle=d=>!d.act&&d.s0<=.2&&d.in0<.3,act=d=>d.act>0,stg=d=>d.s0>.2;
 o.push(`좁은 틈(두 명 합 4m 미만) ${(nar.length/R.length).toFixed(1)}/경기: 둘 중 하나라도 태클·찌르기 ${pc(nar,e=>act(e.a)||act(e.b))} · 아무도 안 덤빔 ${pc(nar,e=>!act(e.a)&&!act(e.b))} · 둘 다 다가오지도 않음 ${pc(nar,e=>idle(e.a)&&idle(e.b))} (${(nar.filter(e=>idle(e.a)&&idle(e.b)).length/R.length).toFixed(2)}/경기) · 한 명 휘청 ${pc(nar,e=>stg(e.a)||stg(e.b))}`);
 {const c={};for(const e of nar)for(const d of [e.a,e.b])if(d.la<2){const k=d.md;c[k]=c[k]||[0,0,0];c[k][0]++;if(idle(d))c[k][1]++;if(sl(d))c[k][2]++}o.push("좁은 틈 옆 수비 모드별 [수, 안 다가옴, 멈춤] "+Object.entries(c).sort((a,b)=>b[1][0]-a[1][0]).map(x=>x[0]+" "+x[1].join("/")).join(" · "))}
 o.push("예(둘 다 가만): "+R.map((r,i)=>r.filter(e=>e.a.la+e.b.la<4&&idle(e.a)&&idle(e.b)).map(e=>i+"@"+e.t+"("+e.a.md+" "+e.a.v.toFixed(1)+","+e.b.md+" "+e.b.v.toFixed(1)+")")).flat().slice(0,16).join(" "));
 const M={};for(const d of D){const k=d.md;(M[k]=M[k]||[]).push(d)}for(const k in M){const q=M[k];o.push(`${k} ${q.length}: 멈춰 있음(1초의 40%+) ${pc(q,sl)} · 평균속도 ${(q.reduce((s,d)=>s+d.v,0)/q.length).toFixed(1)}m/s · 옆거리 ${(q.reduce((s,d)=>s+d.la,0)/q.length).toFixed(1)}m · 태클/찌르기 함 ${pc(q,d=>d.act)} · 휘청 ${pc(q,d=>d.s0>.2)}`)}
 const S=D.filter(sl);const c={};for(const d of S){const k=d.md+(d.s0>.2?"/휘청":d.stop>.3?"/이동명령없음":"/움직이려함")+(d.act?"/시도함":"");c[k]=(c[k]||0)+1}o.push("멈춘 수비 "+S.length+": "+Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x.join(" ")).join(" · "));
 o.push("예: "+R.map((r,i)=>r.filter(e=>sl(e.a)&&sl(e.b)).map(e=>i+"@"+e.t+"("+e.a.md+","+e.b.md+")")).flat().slice(0,14).join(" "));return o.join("\n")}
