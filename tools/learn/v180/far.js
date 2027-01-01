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


/* 먼 슛(22m+) 하나하나: 예상, 칩인지, 키퍼 위치·속도, 경기 시간·점수, 결과 */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:62,flat:62}),PP=MP[i%28];cmNew({seed:1811000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});const R=[];let s=null;
 while(CM.phase!=="end"){const M=CM,k0=M.log.length,K=M.teams.map(T=>({x:Math.abs(T.gk.x-cOX(T.i))/40,y:(T.gk.y-CFD.GC)/40,mv:(T.gk.mv||0)/40})),b={x:M.ball.x,y:M.ball.y};cmStep(1/60);for(let q=k0;q<M.log.length;q++){const e=M.log[q];if(e.type==="goal"&&s&&s.tm===e.tm&&M.clock-s.t0<4)s.g=1;if(e.type==="kick"&&e.k==="s"&&!e.rs){const h=1-e.tm,d=Math.hypot(b.x-cOX(h),b.y-CFD.GC)/40;if(d>22){const me=M.ps.find(z=>z.id===e.p);s={d,tm:e.tm,t0:M.clock,mt:cmMT(M),pg:e.pg??-1,nb:e.nb??1,chip:e.chip?1:0,chp:e.chp??-1,k:K[h],diff:M.score[e.tm]-M.score[h],g:0,near:Math.min(...M.ps.filter(z=>z.t===h&&!z.red).map(z=>cDist(z,me)))/40,keep:cPosV(e.tm,{x:b.x,y:b.y}),e:Object.keys(e).join()};R.push(s)}}}}return R}
function reduce(R){const A=[].concat(...R),o=[],m=(q,f)=>(q.reduce((a,e)=>a+f(e),0)/Math.max(1,q.length));for(const [a,b] of [[22,30],[30,99]])for(const c of [0,1]){const q=A.filter(e=>e.d>=a&&e.d<b&&e.chip===c);o.push(`${a}~${b} ${c?"칩":"직접"} ${(q.length/R.length).toFixed(2)}/경기 예상 ${(m(q,e=>e.pg)*100).toFixed(1)} 칩예상 ${(m(q,e=>e.chp)*100).toFixed(1)} 실제 ${(m(q,e=>e.g)*100).toFixed(1)}% 소유가치 ${m(q,e=>e.keep).toFixed(3)} 키퍼 ${m(q,e=>e.k.x).toFixed(1)}m 압박 ${m(q,e=>e.near).toFixed(1)}m 지는중 막판 ${(m(q,e=>e.diff<0&&e.mt>250?1:0)*100).toFixed(0)}%`)}
 o.push(A[0]&&A[0].e);A.filter(e=>e.d>30).slice(0,14).forEach(e=>o.push(`${e.d.toFixed(0)}m ${e.mt.toFixed(0)}초 차${e.diff} 칩${e.chip} 예상${(e.pg*100).toFixed(0)} 칩${(e.chp*100).toFixed(0)} 소유${e.keep.toFixed(3)} 키퍼${e.k.x.toFixed(1)}/${e.k.y.toFixed(1)} 붙은${e.near.toFixed(1)} 골${e.g}`));return o.join("\n")}
