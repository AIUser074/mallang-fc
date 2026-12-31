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


/* 땅볼을 받은 뒤 4초: 재시작 대 평소 패스 — 같은 위치에서 얼마나, 어떻게 잃나 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1241000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const E=[];let L=[];
 while(CM.phase!=="end"){const M=CM,k=M.log.length;cmStep(1/60);
  for(let j=k;j<M.log.length;j++){const e=M.log[j];if(e.type==="kick"){for(const c of L)if(c.tm===e.tm){c.n++;c.lk=e.k}if(e.k==="g"&&(!e.rs||e.rs==="ki"||e.rs==="fk")){const c={rs:e.rs||"평소",tm:e.tm,t:M.clock,u:cU(e.tm,e.x),n:0,lk:"",l:null,sec:0};E.push(c);L.push(c)}}if(e.type==="goal"||e.type==="kick"&&e.k==="s")for(const c of L)if(c.tm===e.tm)c.l=c.l||"shot"}
  L=L.filter(c=>{if(c.l||M.clock-c.t>4)return false;const o=M.ball.own||M.ball.held;if(M.clock>c.t+.05){if(o&&o.t!==c.tm){c.l=c.n===0?"첫패스·몸":({g:"다음 땅볼",t:"스루",l:"롱볼",x:"차내기",c:"크로스"}[c.lk]||c.lk);c.sec=M.clock-c.t;return false}if(M.phase==="restart"){c.l=M.rs.t===c.tm?"우리공":"나감";return false}}return true})}return E}
function reduce(R){const A=[].concat(...R),o=[];for(const [a,b] of [[0,.4],[.4,.7],[.7,1]])for(const r of ["평소","ki","fk"]){const q=A.filter(e=>e.rs===r&&e.u>=a&&e.u<b);if(q.length<20)continue;const c={};for(const e of q)c[e.l||"지킴"]=(c[e.l||"지킴"]||0)+1;o.push(`u${a}~${b} ${r} n=${q.length}: 4초 잃음 ${(q.filter(e=>e.l&&e.l!=="shot"&&e.l!=="우리공").length/q.length*100).toFixed(0)}% | `+Object.entries(c).sort((x,y)=>y[1]-x[1]).map(([k,v])=>k+" "+(v/q.length*100).toFixed(0)+"%").join(" · "))}return o.join("\n")}
