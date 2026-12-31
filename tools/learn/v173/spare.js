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


/* 맡은 사람을 제친 상대가 몰고 갈 때(골문까지 20m 안) 남는 한 명의 자리와 행동 — 0.1초마다 */
function perMatch(i){const ST=mST(),op=["중립","롱볼"][i%2],mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),h=(i>>1)%2;
 cmNew({seed:620011+i*37,rec:true,me:null,teams:h?[mk("대인HP","#fff"),mk(op,"#000")]:[mk(op,"#fff"),mk("대인HP","#000")]});const t=h?0:1,E=[];let cur=null;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,o=M.ball.own,S=(M._mm||{})[t];if(cur&&(!o||o.id!==cur.o||M.phase!=="play")){cur.end=M.clock;E.push(cur);cur=null}
  if(M.phase!=="play"||!o||o.t===t||o.gk||!S)continue;const G={x:cOX(t),y:CFD.GC},gl=cDist(o,G),gx=(G.x-o.x)/gl,gy=(G.y-o.y)/gl;if(gl>800)continue;let m=null;for(const k in S.map)if(S.map[k]===o.id)m=M.ps.find(q=>q.id==k);const c=M.ps.find(q=>q.id===S.cover);if(!m||!c||c.red)continue;
  const al=q=>(q.x-o.x)*gx+(q.y-o.y)*gy,la=q=>Math.abs((q.x-o.x)*-gy+(q.y-o.y)*gx);if(!cur){if(al(m)>0||(o.vx*gx+o.vy*gy)<80)continue;cur={o:o.id,t0:M.clock,mt:+cmMT(M).toFixed(1),i,F:[],gl0:gl/40}}
  if(Math.round((M.clock-cur.t0)*60)%6===0)cur.F.push({a:+(al(c)/40).toFixed(1),l:+(la(c)/40).toFixed(1),md:c.br.mode,s:c.s,sp:+(cHyp(c.vx,c.vy)/40).toFixed(1),g:+(gl/40).toFixed(1),v:+((o.vx*gx+o.vy*gy)/40).toFixed(1),oth:M.ps.filter(q=>q.t===t&&!q.gk&&!q.red&&q!==c&&al(q)>0&&la(q)<100).map(q=>q.br.mode).join("+")})}
 for(const e of E){const k=CM.log.find(q=>q.type==="kick"&&q.p===e.o&&Math.abs(q.t-e.end)<.12);e.r=k?(k.k==="s"?(k.res==="goal"?"골":"슛"):"패스"):"뺏김";delete e.o}return E}
function reduce(R){const A=R.flat(),n=R.length,out=[A.length/n+" 장면/경기"];const c={};for(const e of A){const x=e.F.slice(0,6),q=x[x.length-1];if(!q)continue;const k=(q.a>0&&q.l<Math.max(1,q.a*.45)?"길 위("+(q.a<6.5?"6.5m 안":"멀리")+")":q.a>0?"앞이지만 옆":"이미 뒤")+" "+q.md;(c[k]=c[k]||[]).push(e)}
 for(const [k,v] of Object.entries(c).sort((a,b)=>b[1].length-a[1].length).slice(0,14))out.push(`${k}: ${(v.length/n).toFixed(2)} · 슛 ${(v.filter(e=>e.r==="슛"||e.r==="골").length/v.length*100).toFixed(0)}% 골 ${(v.filter(e=>e.r==="골").length/v.length*100).toFixed(0)}% · 앞 거리 ${(v.reduce((s,e)=>s+e.F[Math.min(5,e.F.length-1)].a,0)/v.length).toFixed(1)}m 옆 ${(v.reduce((s,e)=>s+e.F[Math.min(5,e.F.length-1)].l,0)/v.length).toFixed(1)}m`);
 for(const e of A.filter(e=>e.r==="골"&&e.F.length>10).slice(0,6))out.push(`\n경기${e.i} ${e.mt}초 골`+e.F.filter((_,j)=>j%3===0).slice(0,10).map(f=>`\n   골까지 ${f.g} 속도 ${f.v} | 남는 한 명 앞 ${f.a} 옆 ${f.l} ${f.md} ${f.s} ${f.sp}m/s | 길 위 다른 수비 ${f.oth||"-"}`).join(""));return out.join("\n")}
