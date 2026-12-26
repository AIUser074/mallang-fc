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


function perMatch(i){const ST=mST(),mk=(k,col)=>({name:k,color:col,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:72,flat:72}),PP=[["대인HP","중립"],["대인HP","점유"],["게겐프레스","롱볼"],["중립","카운터"]][i%4];cmNew({seed:61000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});const D=[];
 CM._optHook=(p,o)=>{const x=o[0];if(!x.bp||x.bp.k!=="g"||x.bp.ps==null)return;const g=x.go,M=CM,q=x.bp.q,f=M.ball,dx=x.bp.x-p.x,dy=x.bp.y-p.y,l=Math.hypot(dx,dy)||1,v0=gPassV(l,clamp(l*(CFK+.68),560,1150)),tg={x:x.bp.x,y:x.bp.y},tl=cmSafeFar(p.t,f,tg,v0),r={ps:x.bp.ps,ln:x.bp.dg.ln,tl,true:cmPassP(p.t,f,tg,tl,cmOpenAt(p.t,f,tg,v0)),pr:cPressure(p),dot:(dx*p.dir.x+dy*p.dir.y)/l,vis:p.st.vis,mm:M.teams[1-p.t].tac.mark|0};x.go=()=>{const n=M.log.length;g();for(let k=n;k<M.log.length;k++)if(M.log[k].type==="kick"&&M.log[k].p===p.id){r.e=M.log[k];D.push(r);break}}};
 while(CM.phase!=="end")cmStep(1/60);return D.map(r=>{const e=r.e;delete r.e;r.ok=e.res==="ok"?1:0;return r})}
function reduce(R){const D=[].concat(...R),o=["n "+D.length],s=(n,F)=>{const x=D.filter(F),m=k=>(x.reduce((q,r)=>q+r[k],0)/x.length*100).toFixed(0);if(x.length>15)o.push(`${n} n${x.length} 선수예상 ${m("ps")} 실제위치식 ${m("true")} 실제 ${m("ok")} | 길여유 본것 ${(+m("ln")/100).toFixed(0)} 실제 ${(+m("tl")/100).toFixed(0)}`)};
 s("전체",r=>1);for(const [a,b] of [[0,.2],[.2,.5],[.5,1],[1,4]]){s(`압박 ${a}~${b}`,r=>r.pr>=a&&r.pr<b);s(`  시야 안(점곱>.3)`,r=>r.pr>=a&&r.pr<b&&r.dot>.3);s(`  시야 밖`,r=>r.pr>=a&&r.pr<b&&r.dot<=.3)}for(const [a,b] of [[.35,.55],[.55,.75],[.75,.9],[.9,1]])s(`예상 ${a}~${b}`,r=>r.ps>=a&&r.ps<b);s("대인 상대",r=>r.mm===2);return o.join("\n")}
