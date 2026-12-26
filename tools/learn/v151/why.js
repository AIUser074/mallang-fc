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


function perMatch(i){const ST=mST(),mk=(k,col)=>({name:k,color:col,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:60+(i%4)*6,flat:60+(i%4)*6}),PP=MP[i%28];cmNew({seed:191000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});const r={};const a=(k,v=1)=>r[k]=(r[k]||0)+v;const last={};
 CM._optHook=(p,o)=>{const M=CM,t=p.t;if(!cInCrossZone(t,p.x,p.y))return;a("크로스 지역 판단");if(M.clock-(last[p.id]??-9)<1.5)return;last[p.id]=M.clock;a("지역 진입");const cr=cmCrossPlan(p);if(!cr){a("계획없음");return}a("계획있음");const x=o.find(z=>z.kk==="c"&&Math.abs(z.tx-cr.x)<99&&!z.gx);const box=M.ps.filter(q=>q.t===t&&!q.red&&q!==p&&Math.abs(q.x-cGX(t))<CFD.BOXD+40&&Math.abs(q.y-CFD.GC)<CFD.BOXH).length;a("박스동료"+Math.min(3,box));a("박스상대",M.ps.filter(q=>q.t!==t&&!q.gk&&!q.red&&Math.abs(q.x-cGX(t))<CFD.BOXD+40&&Math.abs(q.y-CFD.GC)<CFD.BOXH).length);if(x){a("점수합",x.sc);a("1위점수합",o[0].sc);if(cr.pw!=null)a("승률합",cr.pw);a("후보n");const pw=cmCrossSimP(p,cr,cr.q);a("승률",pw);a("헤더xG",cGeoXG(t,cr)*.5);a("손해",cLossV(t,cr));a("버티기",cHoldV2(p,p))}a("뭐함:"+(o[0].bp?o[0].bp.k:o[0].kk||(o[0].carry?"운반":o[0].sk?"개인기":"기타")))};
 while(CM.phase!=="end")cmStep(1/60);return r}
function reduce(R){const m={};for(const r of R)for(const k in r)m[k]=(m[k]||0)+r[k];const n=m["후보n"];for(const k of ["점수합","1위점수합","승률","헤더xG","손해","버티기"])m["평균"+k]=+(m[k]/n).toFixed(3),delete m[k];return JSON.stringify(m,null,0)}
