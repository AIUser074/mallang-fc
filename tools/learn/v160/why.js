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
function perMatch(i){const ST=mST(),mk=(s,col)=>({name:s,color:col,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75,flat:75});const P=[];cmNew({seed:731000+i*53,rec:true,me:null,teams:[mk("점유","#fff"),mk("중립","#000")]});const m=CM;let n=0,hist=[];let got=0,go=null;
 while(m.phase!=="end"){const pl=m.phase==="play";cmStep(1/60);if(m.ball.own&&m.ball.own!==go){go=m.ball.own;got=m.clock}
  hist.push(m.ps.map(q=>[q.id,q.x,q.y]));if(hist.length>61)hist.shift();
  for(;n<m.log.length;n++){const e=m.log[n];if(e.type!=="kick"||e.tm!==0||e.k!=="g"||e.rs||e.tx==null||!pl)continue;const f={x:e.x,y:e.y},p=m.ps.find(q=>q.id===e.p);if(!p||p.gk)continue;const near=Math.min(...m.ps.filter(q=>q.t===1&&!q.gk&&!q.red).map(q=>cDist(q,f)))/40;
   const Q=[];for(const q of cmField(0)){if(q===p)continue;const off=cmIsOff(q),[a,b,d]=psOf(0,f,q);let why=a>.88?"안전":off?"옵":d<110?"너무가까움":d>900?"너무멈":b<60?"붙음":"길막힘";
     /* could he have been safe a few steps from here? */let bz=0;if(a<=.88)for(const rr of [60,120,180]){let ok=0;for(let k=0;k<8;k++){const g=cIn(q.x+Math.cos(k*.785)*rr,q.y+Math.sin(k*.785)*rr);if(cHyp(g.x-f.x,g.y-f.y)<110)continue;if(psOf(0,f,g)[0]>.88)ok=1}if(ok){bz=rr/40;break}}
     Q.push([why,+(d/40).toFixed(1),bz,q.br.run?"run":q.br.mode||"-",+(cHyp(q.vx,q.vy)/40).toFixed(1),q.pos])}
   const gk=m.teams[0].gk,G=psOf(0,f,gk);P.push({n:Q.filter(x=>x[0]==="안전").length,near,hold:m.clock-got,Q,u:cU(0,f.x),gk:G[0]>.88&&G[2]<1200?1:0,gd:G[2]/40})}}
 return P}
function reduce(R){const a=[].concat(...R),o=[];for(const [nm,f] of [["0명",x=>x.n===0],["1명",x=>x.n===1],["2+",x=>x.n>1]]){const b=a.filter(f),q=[].concat(...b.map(x=>x.Q)),c={},md={};for(const x of q){c[x[0]]=(c[x[0]]||0)+1;if(x[0]==="길막힘"||x[0]==="붙음"){const k=x[3];md[k]=md[k]||[0,0,0];md[k][0]++;if(x[2]&&x[2]<=1.5)md[k][1]++;else if(x[2])md[k][2]++}}
 const m=k=>{const v=b.map(x=>x[k]).sort((x,y)=>x-y);return v[v.length>>1].toFixed(2)};
 o.push(nm+" n"+(b.length/R.length).toFixed(1)+" 수비거리 "+m("near")+"m 쥔시간 "+m("hold")+"s 위치 "+m("u")+" 키퍼안전 "+(b.filter(x=>x.gk).length/b.length*100).toFixed(0)+"% 동료: "+Object.entries(c).map(([k,v])=>k+" "+(v/b.length).toFixed(2)).join(" · "));
 o.push("   못받는 동료 상태별 [명/장면, 1.5m 안이면 됨%, 3~4.5m면 됨%]: "+Object.entries(md).map(([k,v])=>k+" "+(v[0]/b.length).toFixed(2)+" "+(v[1]/v[0]*100).toFixed(0)+"% "+(v[2]/v[0]*100).toFixed(0)+"%").join(" · "));
 o.push("   한 명이라도 1.5m로 됨 "+(b.filter(x=>x.Q.some(q=>q[2]&&q[2]<=1.5)).length/b.length*100).toFixed(0)+"% · 3m "+(b.filter(x=>x.Q.some(q=>q[2]&&q[2]<=3)).length/b.length*100).toFixed(0)+"%")}
 return o.join("\n")}