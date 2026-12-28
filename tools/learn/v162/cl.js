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


/* 점유 vs 중립: 소유가 끝나는 방식 */
const PR2=[["점유","중립"],["점유","버스"],["중립","게겐프레스"],["롱볼","피보"]];
function perMatch(i){const [a,c]=PR2[i%4],k=i>>2,ST=mST(),mk=(s,col)=>({name:s,color:col,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75,flat:75});cmNew({seed:831000+k*53,rec:true,me:null,teams:[mk(a,"#fff"),mk(c,"#000")]});const m=CM,o={i:i%4,cl:0,clS:0,ctx:{},scr:0,hit:0,st:0,ep:0};let r5=0,ls=-9,n=0,r=0;
 while(m.phase!=="end"){cmStep(1/60);for(;n<m.log.length;n++){const e=m.log[n];if(e.type==="combo"&&e.kind==="screen"&&e.res==="try")o.scr++;if(e.type==="combo"&&e.kind==="pick")o.hit++}if(m.screen){ls=m.clock;o.st+=1/60}if(m.phase!=="play"){r5=0;continue}
  const C=m.ps.filter(q=>!q.gk&&!q.red&&cDist(q,m.ball)<120);if(C.length>=5){r5+=1/60;if(r5>.5&&r5-1/60<=.5){o.cl++;if(m.clock-ls<1.5)o.clS++;const u=cU(m.ball.lastT??0,m.ball.x),z=(m.ball.own?"소유":"루즈")+(u>.8||u<.2?" 박스앞":" 중원");o.ctx[z]=(o.ctx[z]||0)+1;for(const q of C){const w=(q.t===(m.possTeam??0)?"공격":"수비")+":"+(q===m.ball.own?"★":q.br.run?"run":q.br.mode);o.ctx[w]=(o.ctx[w]||0)+1}}}else r5=0;
  const w=m.ball.own;if(w&&!w.gk&&m.ps.some(q=>q!==w&&q.t===w.t&&!q.gk&&!q.red&&cDist(q,w)<120)){r+=1/60;if(r>1&&r-1/60<=1)o.ep++}else if(w)r=0}
 o.g=m.score;return o}
function reduce(R){const n=R.length,S=k=>R.reduce((a,x)=>a+x[k],0)/n,c={};for(const r of R)for(const k in r.ctx)c[k]=(c[k]||0)+r.ctx[k]/n;return "5명+ 뭉침 "+S("cl").toFixed(2)+" (스크린 중/직후 "+S("clS").toFixed(2)+") · 1초+ 붙음 "+S("ep").toFixed(2)+" · 스크린 시도 "+S("scr").toFixed(1)+" 실제 막음 "+S("hit").toFixed(1)+" 시간 "+S("st").toFixed(1)+"초 · 골 "+(R.reduce((a,x)=>a+x.g[0]+x.g[1],0)/n).toFixed(2)+"\n"+Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,18).map(([k,v])=>k+" "+v.toFixed(2)).join(" · ")}