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


/* 앞을 막은 수비가 혼자인데 1초 넘게 안 붙고(2.2m+) 물러나기만 한 장면: 골문 18m 안, 상대가 몰고 올 때 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:881000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});
 const E=[];let run=0,key="",c=null;while(CM.phase!=="end"){cmStep(1/60);const M=CM,o=M.ball.own;const fin=()=>{if(c){const e=M.log.slice(-6).find(e=>e.type==="kick"&&e.k==="s"&&e.p===c.o&&M.clock-e.t<.2);c.shot=e?1:0;E.push(c);c=null}run=0;key=""};
  if(M.phase!=="play"||!o||o.gk){fin();continue}const t=1-o.t,G={x:cOX(t),y:CFD.GC},gl=cDist(o,G),v=(o.vx*(G.x-o.x)+o.vy*(G.y-o.y))/gl;if(gl>720||v<60){fin();continue}
  const W=M.ps.filter(q=>q.t===t&&(()=>{if(q.gk||q.red||q.s!=="ok")return false;const gx=(G.x-o.x)/gl,gy=(G.y-o.y)/gl,al=(q.x-o.x)*gx+(q.y-o.y)*gy,la=Math.abs((q.x-o.x)*-gy+(q.y-o.y)*gx);return al>0&&al<260&&la<Math.max(40,al*.45)})());
  if(W.length!==1||cDist(W[0],o)<88){fin();continue}const k=o.id+"-"+W[0].id;if(k!==key){fin();key=k}run+=1/60;if(run>=1&&!c)c={o:o.id,md:W[0].br.mode,t:+cmMT(M).toFixed(1),i,mm:M.teams[t].tac.mark|0}}return E}
function reduce(R){const A=R.flat(),n=R.length,c={};for(const e of A)c[e.md]=(c[e.md]||0)+1;return `혼자 물러나기만 1초+ ${(A.length/n).toFixed(2)}/경기 · 바로 슛 ${(A.filter(e=>e.shot).length/n).toFixed(2)} · `+Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+" "+(v/n).toFixed(2)).join(" · ")+" · 예 "+A.filter(e=>e.shot).slice(0,4).map(e=>e.i+"@"+e.t+e.md).join(" ")}
