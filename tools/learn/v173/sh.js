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



/* 시험: 2-1-2-1 자리와, 중립 지시에서 압박만 바꾼 득실 */
function perMatch(i){const ST=mST(),pr=1+(i%2),h=(i>>1)%2,S=CSHAPES["2-1-2-1"],me={name:"X",color:"#fff",phil:"pulse",tac:Object.assign({},ST["중립"].tac,{press:pr}),shape:S,lv:75,flat:75},op={name:"중립",color:"#000",phil:"pulse",tac:ST["중립"].tac,shape:CSHAPES["2-2-2"],lv:75,flat:75};
 cmNew({seed:7710007+(i>>1)*37,rec:true,me:null,teams:h?[op,me]:[me,op]});let n=0,gap=0,mid=0,bk=0;while(CM.phase!=="end"){cmStep(1/60);const M=CM,o=M.ball.own;if(M.phase==="play"&&o&&o.t!==h&&!o.gk&&cU(o.t,o.x)<.4){const D=M.ps.filter(q=>q.t===h&&!q.gk&&!q.red),a=D.filter(q=>q.pos==="df").map(q=>cU(h,q.x)),m=D.filter(q=>q.pos!=="df"&&q.pos!=="fw").map(q=>cU(h,q.x));if(a.length&&m.length){n++;bk+=a.reduce((s,x)=>s+x,0)/a.length;mid+=m.reduce((s,x)=>s+x,0)/m.length}}}
 let xf=0,xa=0;for(const e of CM.log)if(e.type==="kick"&&e.k==="s"){if(e.tm===h)xf+=e.xg||0;else xa+=e.xg||0}return{pr,pos:S.map(s=>s.pos+":"+(s.u*55).toFixed(0)).join(" "),gf:CM.score[h],ga:CM.score[1-h],xf,xa,bk:bk/n*55,mid:mid/n*55}}
function reduce(R){return R[0].pos+"\n"+[1,2].map(p=>{const Z=R.filter(r=>r.pr===p),a=k=>(Z.reduce((s,r)=>s+r[k],0)/Z.length).toFixed(2);return`압박 ${p}: 득 ${a("gf")} 실 ${a("ga")} xG ${a("xf")}/${a("xa")} 뒷줄 ${a("bk")}m 가운데 ${a("mid")}m`}).join("\n")}
