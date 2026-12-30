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


/* 골문 길이 0.6초+ 빈 장면: 그때 막으러 간 사람이 있었나, 없으면 왜(가장 덜 늦는 수비가 몇 초 늦나) */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1441000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});
 const E=[];let run=0,wid=-1;while(CM.phase!=="end"){cmStep(1/60);const M=CM,w=M.ball.own;if(M.phase!=="play"||!w||w.gk){run=0;continue}if(w.id!==wid){wid=w.id;run=0}
  const G={x:cGX(w.t),y:CFD.GC},gl=cDist(w,G)||1,gx=(G.x-w.x)/gl,gy=(G.y-w.y)/gl,v=w.vx*gx+w.vy*gy,D=M.ps.filter(q=>q.t!==w.t&&!q.gk&&!q.red);if(v<100||gl>1080||D.some(q=>{const al=(q.x-w.x)*gx+(q.y-w.y)*gy,la=Math.abs((q.x-w.x)*-gy+(q.y-w.y)*gx);return al>0&&la<100})){run=0;continue}
  const b=run;run+=1/60;if(!(run>=.6&&b<.6))continue;const cut=D.find(q=>q.br.mode==="cut"),L=D.map(q=>{let best=1e9,bd=0;for(let d=60;d<gl-20;d+=40){const x=w.x+gx*d,y=w.y+gy*d,l=cReact(q)+Math.max(0,cHyp(q.x-x,q.y-y)-24)/(cmSpeed(q)*1.2)-d/Math.max(v,200);if(l<best){best=l;bd=d}}return{q,l:best,d:bd}}).sort((a,b)=>a.l-b.l),z=L[0];
  const why=cut?"막으러 감":z.l>0?"아무도 못 닿음":z.q.s!=="ok"?"휘청":cU(w.t,w.x)<.45?"먼 자리":"닿는데 안 감:"+z.q.br.mode;E.push({why,l:+z.l.toFixed(2),gl:+(gl/40).toFixed(0),t:+cmMT(M).toFixed(1),i,tac:M.teams[1-w.t].name,mk:M.teams[1-w.t].tac.mark|0})}
 return E}
function reduce(R){const A=R.flat(),c={};for(const e of A)(c[e.why]=c[e.why]||[]).push(e);return (A.length/R.length).toFixed(2)+"/경기\n"+Object.entries(c).sort((a,b)=>b[1].length-a[1].length).map(([k,v])=>`${k}: ${(v.length/R.length).toFixed(2)} · 늦음 ${(v.reduce((s,e)=>s+e.l,0)/v.length).toFixed(2)}초 · 골까지 ${(v.reduce((s,e)=>s+e.gl,0)/v.length).toFixed(0)}m · 대인 ${(v.filter(e=>e.mk).length/v.length*100).toFixed(0)}% · 예 `+v.slice(0,3).map(e=>e.i+"@"+e.t).join(" ")).join("\n")}
