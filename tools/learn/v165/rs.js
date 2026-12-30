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


/* 코너·스로인·프리킥: 첫 터치가 상대인 비율(짧은/띄운), 10초 안 득점·실점 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1241000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const E=[];let c=null;
 while(CM.phase!=="end"){const M=CM,k=M.log.length;cmStep(1/60);for(let j=k;j<M.log.length;j++){const e=M.log[j];if(e.type==="kick"&&e.rs&&e.rs!=="ko"&&e.rs!=="gk"&&e.k!=="s"){c={rs:e.rs,k:e.k==="g"?"짧게":"띄워",tm:e.tm,t:e.t,f:null,g:0,p:e.p};E.push(c)}if(e.type==="goal"&&c&&e.t-c.t<10)c.g=e.tm===c.tm?1:-1}
  const w=M.ball.own;if(c&&c.f==null&&M.clock>c.t+.05){if(M.phase!=="play"&&M.phase!=="goal")c.f="out";else if(w&&w.id!==c.p)c.f=w.t===c.tm?"us":"opp"}}return E}
function reduce(R){const A=[].concat(...R),o=[];for(const s of ["ck","ki","fk"])for(const k of ["전체","짧게","띄워"]){const q=A.filter(e=>e.rs===s&&(k==="전체"||e.k===k)),pc=f=>(q.filter(f).length/q.length*100).toFixed(1)+"%";if(q.length<20)continue;o.push(`${{ck:"코너",ki:"스로인",fk:"프리킥"}[s]} ${k} ${(q.length/R.length).toFixed(1)}/경기: 상대가 먼저 ${pc(e=>e.f==="opp")} 우리 ${pc(e=>e.f==="us")} 나감 ${pc(e=>e.f==="out")} · 10초 득점 ${pc(e=>e.g>0)} 실점 ${pc(e=>e.g<0)}`)}return o.join("\n")}
