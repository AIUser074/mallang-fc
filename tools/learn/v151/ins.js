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


function perMatch(i){const ST=mST(),k=i%4,j=Math.floor(i/4),b=ST["중립"],tac=Object.assign({},b.tac,k?{cross:3}:{},k>=2?{crp:2}:{});const A={name:"L",color:"#fff",phil:"pulse",tac,shape:CSHAPES["2-1-2-1"]||CSHAPES[b.shape],lv:70,flat:70},B={name:"S",color:"#000",phil:"pulse",tac:b.tac,shape:CSHAPES[b.shape],lv:70,flat:70},sw=j%2;
 cmNew({seed:231000+j*17,rec:true,me:null,teams:sw?[B,A]:[A,B]});const w=sw?1:0;if(k===3)for(const p of CM.ps)if(p.t===w&&["fw","am","wg"].includes(p.pos)){p.st.hea=95;p.st.str=90}
 while(CM.phase!=="end")cmStep(1/60);let c=0,g=0,cg=0,lc=-9,hd=0;for(const e of CM.log){const p=CM.ps.find(q=>q.id===e.p);if(e.type==="kick"&&e.k==="c"&&!e.gc&&p&&p.t===w){c++;lc=e.t}if(e.type==="kick"&&e.gc&&p&&p.t===w)g++;if(e.type==="goal"&&e.tm===w&&e.t-lc<4)cg++}return{k,c,g,cg,f:CM.score[w],a:CM.score[1-w]}}
function reduce(R){return["중립","크로스 최대","크로스 최대+얼리","최대+얼리+헤딩95"].map((n,k)=>{const x=R.filter(r=>r.k===k),m=f=>(x.reduce((s,r)=>s+f(r),0)/x.length).toFixed(2);return `${n} 띄운크로스 ${m(r=>r.c)} 땅볼 ${m(r=>r.g)} 크로스골 ${m(r=>r.cg)} 득 ${m(r=>r.f)} 실 ${m(r=>r.a)} 승점 ${m(r=>r.f>r.a?3:r.f===r.a?1:0)}`}).join("\n")}
