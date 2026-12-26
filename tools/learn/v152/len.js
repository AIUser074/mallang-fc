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


const LT=["점유","중립","게겐프레스","버스"];
function perMatch(i){const ST=mST(),k=LT[i%4],j=Math.floor(i/4),sw=j%2,mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:72,flat:72}),A=mk(k,"#fff"),B=mk("중립","#000");cmNew({seed:251000+j*41,rec:true,me:null,teams:sw?[B,A]:[A,B]});const w=sw?1:0;let ot=-1,t0=0,L=[],pass=0;const S=[0,0];
 while(CM.phase!=="end"){cmStep(1/60);const M=CM;if(M.phase!=="play"){if(ot===w)L.push(M.clock-t0);ot=-1;continue}const o=M.ball.own||M.ball.held;if(o){S[o.t]+=1/60;if(o.t!==ot){if(ot===w)L.push(M.clock-t0);ot=o.t;t0=M.clock}}}
 const T=id=>{const p=CM.ps.find(q=>q.id===id);return p?p.t:-1};return{k,L,clr:CM.log.filter(e=>e.type==="kick"&&e.clr&&T(e.p)===w).length,ps:CM.log.filter(e=>e.type==="kick"&&e.k==="g"&&T(e.p)===w).length,sh:S[w]/(S[0]+S[1]),f:CM.score[w],a:CM.score[1-w]}}
function reduce(R){return LT.map(k=>{const x=R.filter(r=>r.k===k),L=[].concat(...x.map(r=>r.L)),m=f=>x.reduce((s,r)=>s+f(r),0)/x.length;return `${k} 소유횟수 ${(L.length/x.length).toFixed(1)} 점유 ${(m(r=>r.sh)*100).toFixed(0)}% 평균 ${(L.reduce((a,b)=>a+b,0)/L.length).toFixed(1)}초 3초미만 ${(L.filter(z=>z<3).length/L.length*100).toFixed(0)}% 10초+ ${(L.filter(z=>z>=10).length/x.length).toFixed(1)}회 걷어내기 ${m(r=>r.clr).toFixed(1)} 땅볼패스 ${m(r=>r.ps).toFixed(1)} 승점 ${m(r=>r.f>r.a?3:r.f===r.a?1:0).toFixed(2)} 득 ${m(r=>r.f).toFixed(2)} 실 ${m(r=>r.a).toFixed(2)}`}).join("\n")}
